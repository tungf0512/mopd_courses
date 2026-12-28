"""Outermost authoring stage: new lessons, deeper sections, animated scenes and sweeps.

The build embeds text only. It never runs the laboratories in labs/enrichment_v5.
"""
from copy import deepcopy
import json
import re

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/enrichment_v5'
LAB_DIR = REPO_ROOT / 'labs/enrichment_v5'
SOURCE_DIR = REPO_ROOT / 'source_and_tests'
# Each pack is a pair of files: prose (`.md`) and metadata (`.json`), keyed by lesson id.
LESSON_PACKS = ('lessons', 'agentic_rl', 'self_improvement', 'rl_extended', 'moe', 'diffusion_flow', 'field_notes',
                'r5_optim', 'r5_vision', 'r5_compress', 'r5_merge', 'r5_reason1', 'r5_reason2', 'r5_tools', 'r5_interp1', 'r5_interp2', 'r5_safety1', 'r5_safety2',
                'r6_map', 'r6_where', 'r6_div', 'r6_teach', 'r6_context', 'r6_reward', 'r6_fail')
# Later scenes live one file per pack in this folder, as `SCENE.name = {...};`, with the drawing kit in `K`.
SCENE_DIR = SOURCE_DIR / 'anim_scenes_v5'
MARKER = '/* Course enrichment · lessons, depth, animation */'


def animation_assignments():
    """Read `lesson | scene[,scene] | lens`; each content page appears exactly once."""
    output = {}
    lines = [line for path in (DATA_DIR / 'animations.txt', *sorted(DATA_DIR.glob('animations_*.txt')))
             for line in path.read_text(encoding='utf-8').splitlines()]
    for line in lines:
        if not line.strip() or line.startswith('#'):
            continue
        lesson_id, scenes, lens = [part.strip() for part in line.split(' | ')]
        if lesson_id in output or not lens:
            raise ValueError('Invalid animation assignment: ' + lesson_id)
        output[lesson_id] = [
            {'t': 'anim', 'id': f'anim-{lesson_id}-{i + 1}', 'scene': scene.strip(), 'lens': lens if i == 0 else ''}
            for i, scene in enumerate(scenes.split(','))
        ]
    return output


def scene_names():
    source = (SOURCE_DIR / 'animation_scenes_v5.js').read_text(encoding='utf-8')
    found = re.findall(r'^  S\.(\w+)=', source, re.M) + re.findall(r'(?m)^SCENE\.(\w+)\s*=', extra_scenes())
    if len(found) != len(set(found)):
        raise ValueError('Repeated scene name: ' + ', '.join(sorted({n for n in found if found.count(n) > 1})))
    return set(found)


def extra_scenes():
    """Scene files written after the first set, each in its own scope with the kit at hand."""
    return '\n'.join('{ const K = ANIM_V5.kit, SCENE = ANIM_V5.scenes;\n' + path.read_text(encoding='utf-8') + '\n}'
                     for path in sorted(SCENE_DIR.glob('*.js')))


def curriculum_data():
    metadata, prose, packs = {}, {}, {}
    for pack in LESSON_PACKS:
        meta = json.loads((DATA_DIR / f'{pack}.json').read_text(encoding='utf-8'))
        sections = read_sections(f'{pack}.md', directory=DATA_DIR)
        if sections.keys() != meta.keys() or metadata.keys() & meta.keys():
            raise ValueError('Enrichment lesson metadata differs from the prose IDs: ' + pack)
        metadata.update(meta)
        prose.update(sections)
        packs[pack] = ', '.join(f"[{item['num']}](lesson:{key})" for key, item in meta.items())
    lessons = []
    for lesson_id, meta in metadata.items():
        lesson = {key: meta[key] for key in ('num', 'short', 'title', 'lede', 'group')}
        lesson.update(id=lesson_id, studioPrompts=meta['studio'], blocks=[
            {'t': 'meaning', 'why': meta['lede'], 'learn': meta['learn'], 'pre': meta['pre'], 'next': meta['next']},
            *prose[lesson_id],
            {'t': 'code', 'title': f"{meta['num']} · Ví dụ chạy được", 'lang': 'Python · standard library',
             'prompt': '<p>Tính tay các số trong bài trước khi mở code. Sau đó đổi một giả định và đoán số nào sẽ đổi.</p>',
             'solution': (LAB_DIR / meta['lab']).read_text(encoding='utf-8'),
             'explain': 'Ví dụ hữu hạn chạy trên CPU. Các số là dữ liệu tự đặt để kiểm tra phép tính, không phải kết quả đo trên mô hình thật.'},
            {'t': 'conceptlab', 'id': f'clab-{lesson_id}', **meta['conceptlab']},
            {'t': 'summary', 'items': meta['summary']},
            {'t': 'reflist', 'title': 'Nguồn', 'items': [{'t': label, 'u': url} for label, url in meta['refs']]},
            {'t': 'quiz', 'qs': [dict(zip(('q', 'opts', 'a', 'exp'), item)) for item in meta['quiz']]},
        ])
        lessons.append({'after': meta['after'], 'lesson': lesson})
    expansions = read_sections('expansions.md', directory=DATA_DIR)
    questions = json.loads((DATA_DIR / 'expansion_quiz.json').read_text(encoding='utf-8'))
    if expansions.keys() != questions.keys():
        raise ValueError('Every deepened lesson needs one new question')
    expansions['roadmap'] = [{'t': 'p', 'x': inline(text)} for text in (
        'Các bài bổ sung cho những chương còn mỏng: ' + packs['lessons'] + '. Mỗi bài nằm ngay sau bài nền của nó trong menu.',
        'Ba chương mới: **RL mở rộng** (' + packs['rl_extended'] + ') nối tiếp phần RL nền tảng, **Agentic RL** ('
        + packs['agentic_rl'] + ') và **RSI, hệ thống tự cải tiến** (' + packs['self_improvement']
        + ') nằm sau Giai đoạn 6. Nếu vội, hãy đọc AG1, AG2, AG8 rồi SI1 và SI7 trước.',
        'Hai chuỗi học từ gốc: **Mixture of Experts** (' + packs['moe'] + ') đi tiếp từ B5, và **Diffusion & Flow Matching** ('
        + packs['diffusion_flow'] + ') đứng ngay trước phần Diffusion LLM. Học theo thứ tự, vì bài sau dùng công thức của bài trước.',
        '**Ghi chép từ các bài viết và mã nguồn 2026**: ' + packs['field_notes']
        + '. Các bài này nằm rải ở chương liên quan. Bản đồ nối khóa này với CS285, CS8803 và hai cuốn sách của Raschka ở cuối [SD9](lesson:sd-refinement).',
        'Tám mảng thêm ngày 25/12/2026: **tối ưu sau AdamW** (' + packs['r5_optim'] + '), **ảnh vào Transformer** (' + packs['r5_vision']
        + '), **nén mô hình** (' + packs['r5_compress'] + '), **gộp trọng số** (' + packs['r5_merge'] + '), **suy luận lúc chạy** ('
        + packs['r5_reason1'] + ', ' + packs['r5_reason2'] + '), **gọi công cụ** (' + packs['r5_tools'] + '), **diễn giải mô hình** ('
        + packs['r5_interp1'] + ', ' + packs['r5_interp2'] + ') và **an toàn sau huấn luyện** (' + packs['r5_safety1'] + ', ' + packs['r5_safety2'] + '). Thêm ngày 28/12/2026: chương **các biến thể của OPD** (từ [OV1](lesson:ov-map) tới [OV11](lesson:ov-recipes)), ngay sau chương Kimi.')]
    animations = animation_assignments()
    unknown = {block['scene'] for blocks in animations.values() for block in blocks} - scene_names()
    if unknown:
        raise ValueError('Unknown animation scenes: ' + ', '.join(sorted(unknown)))
    return {'lessons': lessons, 'expansions': expansions,
            'questions': {key: dict(zip(('q', 'opts', 'a', 'exp'), item)) for key, item in questions.items()},
            'animations': animations}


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


def _place_animations(blocks, scenes):
    """First scene sits before the first laboratory; a second one waits for the next section."""
    first = next((i for i, b in enumerate(blocks) if b['t'] == 'conceptlab'), None)
    headings = [i for i, b in enumerate(blocks) if b['t'] == 'h3']
    if first is None or (len(headings) > 1 and first > headings[-1]):
        first = headings[1] if len(headings) > 1 else (first if first is not None else len(blocks))
    output = [*blocks[:first], scenes[0], *blocks[first:]]
    for scene in scenes[1:]:
        later = [i for i, b in enumerate(output) if i > first + 2 and b['t'] in ('h3', 'conceptlab')]
        end = next((i for i, b in enumerate(output) if i > first and b['t'] in ('summary', 'quiz', 'reflist')), len(output))
        later = [i for i in later if i < end]
        spot = later[len(later) // 2] if later else end
        output.insert(spot, scene)
    return output


def apply_to_catalogue(catalogue):
    """Construct the metadata catalogue without a browser; mirrors the embedded script."""
    output = deepcopy(catalogue)
    lookup = {lesson['id']: lesson for lesson in output}
    data = curriculum_data()
    for key, blocks in data['expansions'].items():
        lesson = lookup[key]
        target = next((kind for kind in ('summary', 'quiz') if any(b['t'] == kind for b in lesson['blocks'])), None)
        index = next((i for i, b in enumerate(lesson['blocks']) if b['t'] == target), len(lesson['blocks']))
        lesson['blocks'][index:index] = blocks
    for key, question in data['questions'].items():
        next(b for b in lookup[key]['blocks'] if b['t'] == 'quiz')['qs'].append(question)
    for item in data['lessons']:
        lesson = item['lesson']
        if lesson['id'] in lookup:
            raise ValueError('Duplicate enrichment lesson: ' + lesson['id'])
        output.insert(output.index(lookup[item['after']]) + 1, lesson)
        lookup[lesson['id']] = lesson
    content = [l for l in output if not l.get('hero') and not l.get('glossary')]
    if {l['id'] for l in content} != data['animations'].keys():
        raise ValueError('Animation coverage differs from content pages')
    for lesson in content:
        _index_headings(lesson)
        lesson['blocks'] = _place_animations(lesson['blocks'], data['animations'][lesson['id']])
    return output


def _replace_once(html, old, new):
    if html.count(old) != 1:
        raise ValueError('Enrichment anchor changed: ' + old[:60])
    return html.replace(old, new, 1)


def enrichment_html(html):
    if MARKER in html:
        return html
    html = _replace_once(html, "    case 'conceptlab': return courseLabHTML(b);",
                         "    case 'conceptlab': return courseLabHTML(b);\n    case 'anim': return animV5HTML(b);")
    html = _replace_once(html, '  bindCourseLabs(c);', '  bindCourseLabs(c);\n  bindAnimV5(c);\n  bindLabSweepV5(c);')
    html = _replace_once(html, '  h+=courseLabJumpHTML(l);', '  h+=animV5Jump(l);\n  h+=courseLabJumpHTML(l);')
    style = (SOURCE_DIR / 'animation_scenes_v5.css').read_text(encoding='utf-8')
    html = _replace_once(html, '</head>', '<style>\n' + style + '\n</style>\n</head>')
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace('</', '<\\/')
    runtime = (SOURCE_DIR / 'animation_scenes_v5.js').read_text(encoding='utf-8')
    script = MARKER + '\n' + runtime + '\n' + extra_scenes() + '\nconst ENRICHMENT_V5 = ' + payload + ';\n' + r"""{
  const data = ENRICHMENT_V5, lookup = new Map(LESSONS.map(l => [l.id, l]));
  const need = id => { const l = lookup.get(id); if (!l) throw new Error('Missing enrichment lesson: ' + id); return l; };
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = need(id), target = ['summary', 'quiz'].find(kind => lesson.blocks.some(b => b.t === kind));
    const index = lesson.blocks.findIndex(b => b.t === target);
    lesson.blocks.splice(index < 0 ? lesson.blocks.length : index, 0, ...blocks);
  }
  for (const [id, question] of Object.entries(data.questions)) need(id).blocks.find(b => b.t === 'quiz').qs.push(question);
  for (const {after, lesson} of data.lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate enrichment lesson: ' + lesson.id);
    LESSONS.splice(LESSONS.indexOf(need(after)) + 1, 0, lesson);
    lookup.set(lesson.id, lesson);
  }
  const content = LESSONS.filter(l => !l.hero && !l.glossary);
  if (content.length !== Object.keys(data.animations).length || content.some(l => !data.animations[l.id]))
    throw new Error('Animation coverage differs from content pages');
  for (const lesson of content) {
    const heads = lesson.blocks.filter(b => b.t === 'h3'), used = new Set(heads.map(b => b.idx));
    let number = 1;
    for (const block of heads) {
      if (Object.hasOwn(block, 'idx')) continue;
      while (used.has(lesson.num + '.' + number)) number++;
      block.idx = lesson.num + '.' + number;
      used.add(block.idx);
    }
    const scenes = data.animations[lesson.id], where = lesson.blocks.map((b, i) => b.t === 'h3' ? i : -1).filter(i => i >= 0);
    let first = lesson.blocks.findIndex(b => b.t === 'conceptlab');
    if (first < 0 || (where.length > 1 && first > where.at(-1))) first = where.length > 1 ? where[1] : first < 0 ? lesson.blocks.length : first;
    const blocks = [...lesson.blocks.slice(0, first), scenes[0], ...lesson.blocks.slice(first)];
    for (const scene of scenes.slice(1)) {
      let end = blocks.findIndex((b, i) => i > first && ['summary', 'quiz', 'reflist'].includes(b.t));
      if (end < 0) end = blocks.length;
      const later = blocks.map((b, i) => i > first + 2 && i < end && ['h3', 'conceptlab'].includes(b.t) ? i : -1).filter(i => i >= 0);
      blocks.splice(later.length ? later[Math.floor(later.length / 2)] : end, 0, scene);
    }
    lesson.blocks = blocks;
  }
}

"""
    return _replace_once(html, ANCHOR, script + ANCHOR)
