"""Deepen HF1–HF7 after prior authoring stages; build embeds, never runs labs."""
from copy import deepcopy
import json
from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/rlhf_depth_v5'
LAB_DIR = REPO_ROOT / 'labs/rlhf_depth_v5'
MARKER = '/* RLHF depth audit · HF1–HF7 */'


def curriculum_data():
    updates = json.loads((DATA_DIR / 'teaching_updates.json').read_text(encoding='utf-8'))
    expansions = read_sections('expansions.md', directory=DATA_DIR)
    scope = set(expansions)
    if any(set(updates[key]) != scope for key in ['labs', 'quiz_additions', 'studio_updates']):
        raise ValueError('RLHF depth content/assessment scope differs')
    for key, filename in updates['labs'].items():
        expansions[key].append({
            't': 'code', 'title': key + ' · Worksheet nền tảng bổ sung', 'lang': 'Python · standard library',
            'prompt': '<p>Tính tay từ assumptions của bài trước khi đọc code. Đây là finite arithmetic trên dữ liệu giả định; không có LLM, judge API hoặc human study được chạy.</p>',
            'solution': (LAB_DIR / filename).read_text(encoding='utf-8'),
            'explain': 'Các kết quả mô tả supplied laws/protocols, không phải empirical performance hay calibration của model thật.',
        })
    return {**updates, 'expansions': expansions,
            'corrections': json.loads((DATA_DIR / 'corrections.json').read_text(encoding='utf-8'))}


def _index_headings(lesson):
    headings = [b for b in lesson['blocks'] if b['t'] == 'h3']
    used = {b.get('idx') for b in headings}
    number = 1
    for block in headings:
        if 'idx' in block:
            continue
        while f"{lesson['num']}.{number}" in used:
            number += 1
        block['idx'] = f"{lesson['num']}.{number}"
        used.add(block['idx'])


def apply_to_catalogue(catalogue):
    output = deepcopy(catalogue)
    lookup = {lesson['id']: lesson for lesson in output}
    data = curriculum_data()
    for change in data['corrections']:
        parent = lookup[change['lesson_id']]
        for part in change['path'][:-1]:
            parent = parent[part]
        key = change['path'][-1]
        if parent[key] != change['old']:
            raise ValueError(f"Stale RLHF depth edit: {change['lesson_id']} {change['path']}")
        parent[key] = change['new']
    for key, extra in data['expansions'].items():
        lesson = lookup[key]
        summaries = [b for b in lesson['blocks'] if b['t'] == 'summary']
        quizzes = [b for b in lesson['blocks'] if b['t'] == 'quiz']
        main_refs = [b for b in lesson['blocks'] if b['t'] == 'reflist' and b.get('title') == data['main_reference_title']]
        if any(len(items) != 1 for items in [summaries, quizzes, main_refs]):
            raise ValueError('Expected one main summary/reference/quiz in ' + key)
        main_ref = main_refs[0]
        quizzes[0]['qs'].extend(data['quiz_additions'][key])
        # Video/slides reference lists stay in place with their original titles/links.
        lesson['blocks'] = [b for b in lesson['blocks'] if b['t'] not in {'summary', 'quiz'} and b is not main_ref]
        lesson['blocks'].extend([*extra, summaries[0], main_ref, quizzes[0]])
        lesson['studioPrompts'] = data['studio_updates'][key]
        _index_headings(lesson)
    return output


def rlhf_depth_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError('Expected one progress-registration anchor')
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace('</', '<\\/')
    script = MARKER + '\nconst RLHF_DEPTH_V5 = ' + payload + ';\n' + r"""{
  const data = RLHF_DEPTH_V5, lookup = new Map(LESSONS.map(l => [l.id,l]));
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(k => [k,canonical(value[k])])) : value;
  for (const change of data.corrections) {
    let parent = lookup.get(change.lesson_id);
    for (const part of change.path.slice(0,-1)) parent = parent[part];
    const key = change.path.at(-1);
    if (JSON.stringify(canonical(parent[key])) !== JSON.stringify(canonical(change.old)))
      throw new Error('Stale RLHF depth edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id,extra] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id), summaries = lesson.blocks.filter(b => b.t === 'summary'),
      quizzes = lesson.blocks.filter(b => b.t === 'quiz'),
      refs = lesson.blocks.filter(b => b.t === 'reflist' && b.title === data.main_reference_title);
    if ([summaries,quizzes,refs].some(items => items.length !== 1))
      throw new Error('Expected one main summary/reference/quiz in ' + id);
    quizzes[0].qs.push(...data.quiz_additions[id]);
    lesson.blocks = lesson.blocks.filter(b => !['summary','quiz'].includes(b.t) && b !== refs[0]);
    lesson.blocks.push(...extra,summaries[0],refs[0],quizzes[0]);
    lesson.studioPrompts = data.studio_updates[id];
    const headings = lesson.blocks.filter(b => b.t === 'h3'), used = new Set(headings.map(b => b.idx));
    let number = 1;
    for (const block of headings) {
      if (Object.hasOwn(block,'idx')) continue;
      while (used.has(lesson.num + '.' + number)) number++;
      block.idx = lesson.num + '.' + number;
      used.add(block.idx);
    }
  }
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
