"""W1–W6 depth audit. Build embeds worksheets as source; never executes them."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/world_models_v5'
LAB_DIR = REPO_ROOT / 'labs/world_models_v5'
MARKER = '/* World Models foundations audit · W1–W6 */'


def curriculum_data():
    updates = json.loads((DATA_DIR / 'teaching_updates.json').read_text(encoding='utf-8'))
    expansions = read_sections('expansions.md', directory=DATA_DIR)
    scope = set(expansions)
    if any(set(updates[key]) != scope for key in ['labs', 'quiz_additions', 'studio_updates', 'refs']):
        raise ValueError('World Models teaching/assessment scope differs')
    for key, filename in updates['labs'].items():
        expansions[key].append({
            't': 'code', 'title': key + ' · Worksheet tính tay', 'lang': 'Python · standard library',
            'prompt': '<p>Tính tay các số từ assumptions trong bài trước. Worksheet chỉ làm finite arithmetic, không train model, gọi simulator hoặc điều khiển robot.</p>',
            'solution': (LAB_DIR / filename).read_text(encoding='utf-8'),
            'explain': 'Các constants và scenarios do bài đặt để hiểu khái niệm; output không tái lập empirical results của paper.',
        })
    return {**updates, 'expansions': expansions,
            'corrections': json.loads((DATA_DIR / 'corrections.json').read_text(encoding='utf-8')),
            'html_corrections': json.loads((DATA_DIR / 'html_corrections.json').read_text(encoding='utf-8'))}


def _index_headings(lesson):
    used = {b.get('idx') for b in lesson['blocks'] if b['t'] == 'h3'}
    number = 1
    for block in lesson['blocks']:
        if block['t'] != 'h3' or 'idx' in block:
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
            raise ValueError(f"Stale World Models edit: {change['lesson_id']} {change['path']}")
        parent[key] = change['new']
    for key, extra in data['expansions'].items():
        lesson = lookup[key]
        endings = {kind: [b for b in lesson['blocks'] if b['t'] == kind]
                   for kind in ['summary', 'reflist', 'quiz']}
        if any(len(items) != 1 for items in endings.values()):
            raise ValueError('Expected one summary/reference/quiz in ' + key)
        endings['quiz'][0]['qs'].extend(data['quiz_additions'][key])
        lesson['blocks'] = [b for b in lesson['blocks'] if b['t'] not in endings]
        lesson['blocks'].extend([*extra, endings['summary'][0], endings['reflist'][0], endings['quiz'][0]])
        lesson['studioPrompts'] = data['studio_updates'][key]
        _index_headings(lesson)
    return output


def world_models_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError('Expected one progress-registration anchor')
    data = curriculum_data()
    for correction in data['html_corrections']:
        if html.count(correction['old']) != 1:
            raise ValueError('Stale World Models visualization edit: ' + correction['id'])
        html = html.replace(correction['old'], correction['new'], 1)
    payload = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    script = MARKER + '\nconst WORLD_MODELS_V5 = ' + payload + ';\n' + r"""{
  const data = WORLD_MODELS_V5;
  const lookup = new Map(LESSONS.map(lesson => [lesson.id, lesson]));
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(k => [k,canonical(value[k])])) : value;
  for (const change of data.corrections) {
    let parent = lookup.get(change.lesson_id);
    for (const part of change.path.slice(0,-1)) parent = parent[part];
    const key = change.path.at(-1);
    if (JSON.stringify(canonical(parent[key])) !== JSON.stringify(canonical(change.old)))
      throw new Error('Stale World Models edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, extra] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id), endings = {};
    for (const kind of ['summary','reflist','quiz']) {
      const items = lesson.blocks.filter(b => b.t === kind);
      if (items.length !== 1) throw new Error('Expected one ' + kind + ' in ' + id);
      endings[kind] = items[0];
    }
    endings.quiz.qs.push(...data.quiz_additions[id]);
    lesson.blocks = lesson.blocks.filter(b => !Object.hasOwn(endings,b.t));
    lesson.blocks.push(...extra,endings.summary,endings.reflist,endings.quiz);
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
