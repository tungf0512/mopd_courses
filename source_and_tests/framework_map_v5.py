"""Curated framework/tool maps at chapter and navigation-group entry points."""
from copy import deepcopy
from html import escape
import json
from urllib.parse import urlparse

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR

DATA_DIR = REPO_ROOT / "curriculum_data/framework_map_v5"
MARKER = "/* Framework maps at chapter entry points · v5 */"

STYLE = """<style id="framework-map-v5-style">
.fw-map{margin:24px 0 30px;padding:22px;border:1px solid var(--line);border-radius:var(--radius);background:var(--surface);min-width:0}
.fw-map .fw-eyebrow{font:600 10px var(--f-mono);letter-spacing:.12em;color:var(--halo);margin:0 0 8px}
.fw-map .fw-title{font:600 21px/1.35 var(--f-display);color:var(--text);margin:0 0 10px;overflow-wrap:anywhere}
.fw-map .fw-focus,.fw-map .fw-guide{font:400 13px/1.7 var(--f-body);color:var(--text-dim);margin:8px 0 14px}
.fw-map .fw-label{font:600 12px var(--f-body);color:var(--text);margin:18px 0 10px}
.fw-map .fw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:10px}
.fw-map .fw-card{padding:14px;border:1px solid var(--line-soft);border-radius:10px;background:var(--surface-2);min-width:0;overflow-wrap:anywhere}
.fw-map a{font-weight:600;color:var(--halo);text-decoration:none;overflow-wrap:anywhere}
.fw-map a:hover{text-decoration:underline}
.fw-map a:focus-visible,.fw-map summary:focus-visible{outline:2px solid var(--halo);outline-offset:4px}
.fw-map .fw-kind{display:block;font:500 10px/1.5 var(--f-body);color:var(--text-dim);margin:5px 0}
.fw-map .fw-role{font:400 12px/1.65 var(--f-body);color:var(--text);margin:7px 0 0}
.fw-map .fw-note{font:400 11px/1.65 var(--f-body);color:var(--text-dim);margin:8px 0 0}
.fw-map details{margin-top:16px;border-top:1px solid var(--line-soft);padding-top:14px}
.fw-map summary{cursor:pointer;color:var(--halo);font:600 13px/1.6 var(--f-body);overflow-wrap:anywhere}
.fw-map .fw-section-title{font:600 14px var(--f-body);margin:22px 0 10px;color:var(--text)}
.fw-map .fw-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:10px}
.fw-map .fw-list li{padding:12px 14px;border:1px solid var(--line-soft);border-radius:9px;min-width:0;overflow-wrap:anywhere}
@media(max-width:520px){.fw-map{padding:16px}.fw-map .fw-title{font-size:18px}}
</style>"""


def catalogue_data():
    projects = json.loads((DATA_DIR / "projects.json").read_text(encoding="utf-8"))
    chapters = json.loads((DATA_DIR / "chapters.json").read_text(encoding="utf-8"))
    for key, project in projects.items():
        url = urlparse(project["url"])
        if url.scheme != "https" or url.netloc != "github.com":
            raise ValueError("Expected an official HTTPS repository URL: " + key)
        if not all(project[field] for field in ("name", "kind", "role", "repo")):
            raise ValueError("Incomplete framework entry: " + key)
    for lesson_id, chapter in chapters.items():
        ids = chapter["primary"] + [key for section in chapter["sections"] for key in section["projects"]]
        if not 3 <= len(chapter["primary"]) <= 4:
            raise ValueError("Expected three or four starting points: " + lesson_id)
        if len(ids) != len(set(ids)) or len(ids) != chapter["project_count"]:
            raise ValueError("Duplicate or inconsistent framework count: " + lesson_id)
        if set(ids) - projects.keys():
            raise ValueError("Unknown project in " + lesson_id)
    return projects, chapters


def _entry(key, projects, *, card=False):
    project = projects[key]
    tag = {"reference": " · Mã tham chiếu nghiên cứu", "specialist": " · Chuyên biệt"}.get(project["tier"], "")
    content = (f'<a href="{escape(project["url"], quote=True)}" target="_blank" rel="noopener noreferrer">'
               f'{escape(project["name"])}</a>'
               f'<span class="fw-kind">{escape(project["kind"] + tag)}</span>'
               f'<p class="fw-role">{escape(project["role"])}</p>')
    if project["note"]:
        content += f'<p class="fw-note">{escape(project["note"])}</p>'
    return f'<div class="fw-card">{content}</div>' if card else f'<li>{content}</li>'


def _block(chapter, projects):
    heading = "Frameworks & công cụ cho chương này"
    html = (f'<aside class="fw-map" aria-label="{escape(heading, quote=True)}">'
            f'<p class="fw-eyebrow">BẢN ĐỒ FRAMEWORKS · {chapter["project_count"]} LỰA CHỌN</p>'
            f'<h2 class="fw-title">{heading}</h2>'
            f'<p class="fw-focus">{escape(chapter["focus"])}</p>'
            '<p class="fw-label">Bắt đầu tìm hiểu từ</p><div class="fw-grid">'
            + "".join(_entry(key, projects, card=True) for key in chapter["primary"]) + '</div>')
    extra = chapter["project_count"] - len(chapter["primary"])
    html += (f'<details><summary>Xem thêm {extra} framework & công cụ theo vai trò</summary>'
             '<p class="fw-guide">Dùng nhãn vai trò để ghép model library, trainer, runtime, environment và evaluator thành một stack phù hợp.</p>')
    for section in chapter["sections"]:
        if not section["projects"]:
            continue
        html += (f'<h3 class="fw-section-title">{escape(section["title"])}</h3><ul class="fw-list">'
                 + "".join(_entry(key, projects) for key in section["projects"]) + '</ul>')
    html += '</details></aside>'
    ids = chapter["primary"] + [key for section in chapter["sections"] for key in section["projects"]]
    return {"t": "frameworkmap", "html": html, "project_ids": ids}


def curriculum_data():
    projects, chapters = catalogue_data()
    return {key: {"chapter_code": chapter["chapter_code"], "block": _block(chapter, projects)}
            for key, chapter in chapters.items()}


def apply_to_catalogue(catalogue):
    output = deepcopy(catalogue)
    lookup = {lesson["id"]: lesson for lesson in output}
    data = curriculum_data()
    required = set()
    groups = set()
    for lesson in output:
        if lesson.get("hero") or lesson.get("glossary"):
            continue
        if lesson["group"] not in groups:
            required.add(lesson["id"])
            groups.add(lesson["group"])
        if str(lesson["num"]) in {str(i) for i in range(1, 12)}:
            required.add(lesson["id"])
    if required != data.keys():
        raise ValueError("Framework maps differ from chapter/group entry points")
    for key, panel in data.items():
        lesson = lookup[key]
        if str(lesson["num"]) != panel["chapter_code"]:
            raise ValueError("Framework chapter code changed: " + key)
        if any(block["t"] == "frameworkmap" for block in lesson["blocks"]):
            raise ValueError("Framework map already registered: " + key)
        lesson["blocks"].insert(0, panel["block"])
    return output


def framework_map_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    case = "    case 'meaning': return meaningHTML(b);"
    if html.count(case) != 1:
        raise ValueError("Expected one meaning renderer registration")
    html = html.replace(case, "    case 'frameworkmap': return b.html;\n" + case, 1)
    old = """  h+=scProfileHTML();
  h+=scScaffoldHTML(l);
  h+=scPreflightHTML(l);
  const qpos=l.blocks.findIndex(b=>b.t==='quiz');
  const splitAt=qpos<0?l.blocks.length:qpos;
  const halfway=Math.max(1,Math.min(splitAt,Math.floor(splitAt*0.42)));
  h+=l.blocks.slice(0,halfway).map(blockHTML).join('');
  h+=scPauseHTML(l);
  h+=l.blocks.slice(halfway,splitAt).map(blockHTML).join('');
  h+=learningStudioHTML(l);
  h+=scReviewHTML(l);
  h+=l.blocks.slice(splitAt).map(blockHTML).join('');"""
    new = """  h+=l.blocks.filter(b=>b.t==='frameworkmap').map(blockHTML).join('');
  h+=scProfileHTML();
  h+=scScaffoldHTML(l);
  h+=scPreflightHTML(l);
  const readingBlocks=l.blocks.filter(b=>b.t!=='frameworkmap');
  const qpos=readingBlocks.findIndex(b=>b.t==='quiz');
  const splitAt=qpos<0?readingBlocks.length:qpos;
  const halfway=Math.max(1,Math.min(splitAt,Math.floor(splitAt*0.42)));
  h+=readingBlocks.slice(0,halfway).map(blockHTML).join('');
  h+=scPauseHTML(l);
  h+=readingBlocks.slice(halfway,splitAt).map(blockHTML).join('');
  h+=learningStudioHTML(l);
  h+=scReviewHTML(l);
  h+=readingBlocks.slice(splitAt).map(blockHTML).join('');"""
    if html.count(old) != 1:
        raise ValueError("Expected one learning-science reading renderer")
    html = html.replace(old, new, 1)
    if html.count('</head>') != 1:
        raise ValueError("Expected one document head")
    html = html.replace('</head>', STYLE + '\n</head>', 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace('</', '<\\/')
    script = MARKER + '\nconst FRAMEWORK_MAP_V5 = ' + payload + ';\n' + r"""{
  const lookup = new Map(LESSONS.map(lesson => [lesson.id, lesson]));
  const required = new Set();
  const groups = new Set();
  for (const lesson of LESSONS) {
    if (lesson.hero || lesson.glossary) continue;
    if (!groups.has(lesson.group)) { required.add(lesson.id); groups.add(lesson.group); }
    if (/^(?:[1-9]|10|11)$/.test(String(lesson.num))) required.add(lesson.id);
  }
  const registered = Object.keys(FRAMEWORK_MAP_V5);
  if (required.size !== registered.length || registered.some(id => !required.has(id)))
    throw new Error('Framework maps differ from chapter/group entry points');
  for (const [id, panel] of Object.entries(FRAMEWORK_MAP_V5)) {
    const lesson = lookup.get(id);
    if (String(lesson.num) !== panel.chapter_code)
      throw new Error('Framework chapter code changed: ' + id);
    if (lesson.blocks.some(block => block.t === 'frameworkmap'))
      throw new Error('Framework map already registered: ' + id);
    lesson.blocks.unshift(panel.block);
  }
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
