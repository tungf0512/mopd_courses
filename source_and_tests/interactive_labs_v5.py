"""Register local, finite concept laboratories after all content authoring stages."""
from copy import deepcopy
import json
from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR

DATA_DIR = REPO_ROOT / 'curriculum_data/interactive_labs_v5'
SOURCE_DIR = REPO_ROOT / 'source_and_tests'
MARKER = '/* Course concept laboratories · predict, change, explain */'


def curriculum_data():
    models = json.loads((DATA_DIR / 'models.json').read_text(encoding='utf-8'))
    assignments = json.loads((DATA_DIR / 'assignments.json').read_text(encoding='utf-8'))
    used = set()
    ids = set()
    for panel in assignments.values():
        if not panel['labs']:
            raise ValueError('Empty course lab assignment')
        for lab in panel['labs']:
            if lab['model'] not in models or lab['id'] in ids:
                raise ValueError('Invalid course lab registration: ' + lab['id'])
            used.add(lab['model'])
            ids.add(lab['id'])
    if used != set(models):
        raise ValueError('Unassigned course lab models')
    return {'models': models, 'assignments': assignments}


def apply_to_catalogue(catalogue):
    output = deepcopy(catalogue)
    data = curriculum_data()
    content = {l['id']: l for l in output if not l.get('hero') and not l.get('glossary')}
    if content.keys() != data['assignments'].keys():
        raise ValueError('Course lab coverage differs from content pages')
    for key, panel in data['assignments'].items():
        lesson = content[key]
        if str(lesson['num']) != panel['chapter_code']:
            raise ValueError('Course lab chapter changed: ' + key)
        original = lesson['blocks']
        if any(b['t'] == 'conceptlab' for b in original):
            raise ValueError('Course labs already registered: ' + key)
        inserts = {}
        for lab in panel['labs']:
            pos = lab['insert_before']
            boundary = original[pos] if pos < len(original) else None
            if not 0 <= pos <= len(original) or boundary != lab['boundary']:
                raise ValueError('Stale course lab placement: ' + lab['id'])
            inserts.setdefault(pos, []).append({k: lab[k] for k in ('id', 'model', 'lens')} | {'t': 'conceptlab'})
        lesson['blocks'] = [item for i in range(len(original)+1)
                            for item in [*inserts.get(i, []), *([original[i]] if i < len(original) else [])]]
    return output


def interactive_labs_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1 or html.count('</head>') != 1:
        raise ValueError('Expected one course registration anchor and document head')
    case = "    case 'frameworkmap': return b.html;"
    hook = '  bindViz(c);'
    if html.count(case) != 1 or html.count(hook) != 1:
        raise ValueError('Course lab rendering/binding anchors changed')
    html = html.replace(case, "    case 'conceptlab': return courseLabHTML(b);\n" + case, 1)
    html = html.replace(hook, hook + '\n  bindCourseLabs(c);', 1)
    entry = "  h+=l.blocks.filter(b=>b.t==='frameworkmap').map(blockHTML).join('');"
    if html.count(entry) != 1:
        raise ValueError('Course interaction entry anchor changed')
    html = html.replace(entry, entry + '\n  h+=courseLabJumpHTML(l);', 1)
    style = (SOURCE_DIR / 'interactive_labs_v5.css').read_text(encoding='utf-8')
    html = html.replace('</head>', '<style>\n' + style + '\n</style>\n</head>', 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace('</', '<\\/')
    runtime = (SOURCE_DIR / 'interactive_labs_v5.js').read_text(encoding='utf-8')
    script = MARKER + '\nconst COURSE_LABS_V5 = ' + payload + ';\n' + r"""{
  const assignments = COURSE_LABS_V5.assignments;
  const content = LESSONS.filter(l => !l.hero && !l.glossary);
  if (content.length !== Object.keys(assignments).length || content.some(l => !assignments[l.id]))
    throw new Error('Course lab coverage differs from content pages');
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(k => [k,canonical(value[k])])) : value;
  for (const lesson of content) {
    const panel = assignments[lesson.id], original = lesson.blocks, inserts = new Map();
    if (String(lesson.num) !== panel.chapter_code || original.some(b => b.t === 'conceptlab'))
      throw new Error('Course lab lesson contract changed: ' + lesson.id);
    for (const lab of panel.labs) {
      const pos = lab.insert_before, boundary = pos < original.length ? original[pos] : null;
      if (!Number.isInteger(pos) || pos < 0 || pos > original.length ||
          JSON.stringify(canonical(boundary)) !== JSON.stringify(canonical(lab.boundary)))
        throw new Error('Stale course lab placement: ' + lab.id);
      if (!inserts.has(pos)) inserts.set(pos, []);
      inserts.get(pos).push({t:'conceptlab',id:lab.id,model:lab.model,lens:lab.lens});
    }
    lesson.blocks = [];
    for (let i=0;i<=original.length;i++) {
      lesson.blocks.push(...(inserts.get(i)||[]));
      if (i<original.length) lesson.blocks.push(original[i]);
    }
  }
}

""" + runtime + '\n'
    return html.replace(ANCHOR, script + ANCHOR, 1)
