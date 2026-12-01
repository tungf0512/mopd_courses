"""Apply reviewed lesson corrections and substantive expansions at build time."""

import json

from course_paths import REPO_ROOT

REVIEW_DIR = REPO_ROOT / 'curriculum_data/content_review'
MARKER = '/* Course-wide content review · 2026-12-01 */'


def reviewed_html(text):
    if MARKER in text:
        return text
    corrections = json.loads((REVIEW_DIR / 'corrections.json').read_text(encoding='utf-8'))
    expansions = json.loads((REVIEW_DIR / 'expansions.json').read_text(encoding='utf-8'))
    replacements = json.loads((REVIEW_DIR / 'replacement_lessons.json').read_text(encoding='utf-8'))
    runtime = json.loads((REVIEW_DIR / 'runtime_corrections.json').read_text(encoding='utf-8'))
    glossary = json.loads((REVIEW_DIR / 'glossary_corrections.json').read_text(encoding='utf-8'))
    for change in runtime:
        old, new = change['old'], change['new']
        count = text.count(old)
        expected = change.get('count', 1)
        if count != expected:
            raise ValueError(f"Runtime review anchor changed ({count}!={expected}): {old[:90]}")
        text = text.replace(old, new)
    data = {'corrections': corrections, 'expansions': expansions, 'replacements': replacements,
            'glossary': glossary}
    payload = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    script = MARKER + '\nconst COURSE_REVIEW = ' + payload + ';\n'
    script += """{
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
    ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
  for(const change of COURSE_REVIEW.glossary){
    const entry=GLOSSARY.find(row=>row[0]===change.term);
    if(!entry||entry[2]!==change.old)throw new Error('Stale glossary correction: '+change.term);
    entry[2]=change.new;
  }
  for(const change of COURSE_REVIEW.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Review references missing lesson: '+change.lesson_id);
    const path=change.path;
    for(const key of path.slice(0,-1))target=target[key];
    const key=path[path.length-1];
    if(canonical(target[key])!==canonical(change.old))
      throw new Error('Stale reviewed correction: '+change.lesson_id+' / '+path.join('.'));
    target[key]=change.new;
  }
  for(const [id,replacement] of Object.entries(COURSE_REVIEW.replacements)){
    const target=lookup.get(id);
    if(!target)throw new Error('Review replacement references missing lesson: '+id);
    Object.assign(target,replacement);
  }
  for(const [id,extra] of Object.entries(COURSE_REVIEW.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Expansion references missing lesson: '+id);
    let heading=lesson.blocks.filter(b=>b.t==='h3').length;
    for(const block of extra)if(block.t==='h3')block.idx=lesson.num+'.'+(++heading);
    let index=lesson.blocks.findIndex(b=>b.t==='quiz');
    if(index<0)index=lesson.blocks.length;
    lesson.blocks.splice(index,0,...extra);
  }
}

"""
    anchor = '// Completion counts only quiz-bearing lessons, after HS, LS and R5–R14 registration.'
    if text.count(anchor) != 1:
        raise ValueError('Missing final lesson-registration anchor for content review')
    return text.replace(anchor, script + anchor, 1)
