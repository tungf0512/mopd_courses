"""Mid-training foundations authoring stage; worksheets are embedded as text."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/mid_training_v5"
LAB_DIR = REPO_ROOT / "labs/mid_training_v5"
MARKER = "/* Mid-training foundations · MT1–MT6 */"
GROUP = "Mid-training · Từ base model tới capability adaptation"


def curriculum_data():
    metadata = json.loads((DATA_DIR / "lesson_meta.json").read_text(encoding="utf-8"))
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != metadata.keys():
        raise ValueError("Mid-training prose and metadata IDs differ")
    lessons = []
    for lesson_id, meta in metadata.items():
        lesson = {key: meta[key] for key in ("num", "short", "title", "lede")}
        lesson.update(id=lesson_id, group=GROUP, studioPrompts=meta["studio"])
        lesson["blocks"] = [
            {"t": "meaning", "why": meta["lede"], "learn": meta["learn"],
             "pre": meta["pre"], "next": meta["next"]},
            *sections[lesson_id],
            {"t": "code", "title": f"{meta['num']} · Worksheet tính tay",
             "lang": "Python · standard library",
             "prompt": "<p>Dự đoán các kết quả bằng tay rồi thay một giả định. Các số là ví dụ giả định, không phải model benchmark.</p>",
             "solution": (LAB_DIR / meta["lab"]).read_text(encoding="utf-8"),
             "explain": "Worksheet minh họa phép tính hữu hạn theo giả định của bài, không đo chất lượng một model thật."},
            {"t": "summary", "items": meta["summary"]},
            {"t": "reflist", "title": "Nguồn và phạm vi đọc",
             "items": [{"t": label, "u": url} for label, url in meta["refs"]]},
            {"t": "quiz", "qs": meta["quiz"]},
        ]
        lessons.append(lesson)
    return {"new_lessons": lessons,
            "expansions": read_sections("expansions.md", directory=DATA_DIR),
            "corrections": json.loads((DATA_DIR / "corrections.json").read_text(encoding="utf-8"))}


def _index_headings(lesson):
    used = {block.get("idx") for block in lesson["blocks"] if block["t"] == "h3"}
    number = 1
    for block in lesson["blocks"]:
        if block["t"] != "h3" or "idx" in block:
            continue
        while f"{lesson['num']}.{number}" in used:
            number += 1
        block["idx"] = f"{lesson['num']}.{number}"
        used.add(block["idx"])


def apply_to_catalogue(catalogue):
    output = deepcopy(catalogue)
    lookup = {lesson["id"]: lesson for lesson in output}
    data = curriculum_data()
    for change in data["corrections"]:
        parent = lookup[change["lesson_id"]]
        for part in change["path"][:-1]:
            parent = parent[part]
        key = change["path"][-1]
        if parent[key] != change["old"]:
            raise ValueError(f"Stale mid-training edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for lesson_id, blocks in data["expansions"].items():
        lesson = lookup[lesson_id]
        index = next((i for i, block in enumerate(lesson["blocks"])
                      if block["t"] in {"summary", "quiz"}), len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_headings(lesson)
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError("Duplicate mid-training lesson: " + lesson["id"])
        lookup[lesson["id"]] = lesson
        _index_headings(lesson)
    index = output.index(lookup["g1-sampling"]) + 1
    output[index:index] = data["new_lessons"]
    return output


def mid_training_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst MID_TRAINING_V5 = " + payload + ";\n" + r"""{
  const data = MID_TRAINING_V5;
  const lookup = new Map(LESSONS.map(lesson => [lesson.id, lesson]));
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ?
      Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
  function indexHeadings(lesson) {
    const headings = lesson.blocks.filter(block => block.t === 'h3');
    const used = new Set(headings.map(block => block.idx));
    let number = 1;
    for (const block of headings) {
      if (Object.hasOwn(block, 'idx')) continue;
      while (used.has(lesson.num + '.' + number)) number++;
      block.idx = lesson.num + '.' + number;
      used.add(block.idx);
    }
  }
  for (const change of data.corrections) {
    let parent = lookup.get(change.lesson_id);
    for (const part of change.path.slice(0, -1)) parent = parent[part];
    const key = change.path.at(-1);
    if (JSON.stringify(canonical(parent[key])) !== JSON.stringify(canonical(change.old)))
      throw new Error('Stale mid-training edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing mid-training bridge: ' + id);
    let index = lesson.blocks.findIndex(block => ['summary', 'quiz'].includes(block.t));
    if (index < 0) index = lesson.blocks.length;
    lesson.blocks.splice(index, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'g1-sampling');
  if (anchor < 0) throw new Error('Missing mid-training insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate mid-training lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
