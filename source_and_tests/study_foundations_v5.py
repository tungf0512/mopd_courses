"""Enrich HS/LS; authoring stage only, no educational examples are executed."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/study_foundations_v5"
LAB_DIR = REPO_ROOT / "labs/study_foundations_v5"
MARKER = "/* HS/LS study foundations audit · 2026-12-10 */"


def curriculum_data():
    data = json.loads((DATA_DIR / "teaching_updates.json").read_text(encoding="utf-8"))
    expansions = read_sections("expansions.md", directory=DATA_DIR)
    expansions["learning-science-lab"].append({
        "t": "code", "title": "Calibration worksheet · bốn cases giả định",
        "lang": "Python · standard library",
        "prompt": "<p>Tính tay mean confidence, observed success, binary Brier và bin outcomes trước khi mở code. Đây là forecast arithmetic, không phải phân tích dữ liệu người học.</p>",
        "solution": (LAB_DIR / "confidence_calibration.py").read_text(encoding="utf-8"),
        "explain": "Brier.30/.25/.41 trên cùng outcomes; average gap0 chưa bảo đảm bin calibration. Code chưa được thực thi trong đợt rà này."})
    for lesson_id, references in data.pop("references").items():
        expansions[lesson_id].append({"t": "reflist", "title": "Nguồn bổ sung · đọc cùng phạm vi bằng chứng", "items": references})
    return {**data, "expansions": expansions,
            "corrections": json.loads((DATA_DIR / "corrections.json").read_text(encoding="utf-8"))}


def _finalize(lesson, summary):
    lesson["blocks"] = [b for b in lesson["blocks"] if b["t"] != "summary"]
    index = next(i for i, b in enumerate(lesson["blocks"]) if b["t"] == "quiz")
    lesson["blocks"].insert(index, {"t": "summary", "items": summary})
    used = {b.get("idx") for b in lesson["blocks"] if b["t"] == "h3"}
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
            raise ValueError(f"Stale HS/LS edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for lesson_id, blocks in data["expansions"].items():
        lesson = lookup[lesson_id]
        quizzes = [b for b in lesson["blocks"] if b["t"] == "quiz"]
        if len(quizzes) != 1:
            raise ValueError(f"Expected one HS/LS quiz: {lesson_id}")
        index = lesson["blocks"].index(quizzes[0])
        lesson["blocks"][index:index] = blocks
        quizzes[0]["qs"].extend(data["quiz_additions"][lesson_id])
        lesson["studioPrompts"] = data["studio_updates"][lesson_id]
        _finalize(lesson, data["summary_updates"][lesson_id])
    return output


def study_foundations_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst STUDY_FOUNDATIONS_V5 = " + payload + ";\n" + r"""{
  const data = STUDY_FOUNDATIONS_V5;
  const lookup = new Map(LESSONS.map(lesson => [lesson.id, lesson]));
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ?
      Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
  for (const change of data.corrections) {
    let parent = lookup.get(change.lesson_id);
    for (const part of change.path.slice(0, -1)) parent = parent[part];
    const key = change.path.at(-1);
    if (JSON.stringify(canonical(parent[key])) !== JSON.stringify(canonical(change.old)))
      throw new Error('Stale HS/LS edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing HS/LS lesson: ' + id);
    const quizzes = lesson.blocks.filter(block => block.t === 'quiz');
    if (quizzes.length !== 1) throw new Error('Expected one HS/LS quiz: ' + id);
    lesson.blocks.splice(lesson.blocks.indexOf(quizzes[0]), 0, ...blocks);
    quizzes[0].qs.push(...data.quiz_additions[id]);
    lesson.studioPrompts = data.studio_updates[id];
    lesson.blocks = lesson.blocks.filter(block => block.t !== 'summary');
    lesson.blocks.splice(lesson.blocks.indexOf(quizzes[0]), 0, {t: 'summary', items: data.summary_updates[id]});
    const used = new Set(lesson.blocks.filter(block => block.t === 'h3').map(block => block.idx));
    let number = 1;
    for (const block of lesson.blocks) {
      if (block.t !== 'h3' || Object.hasOwn(block, 'idx')) continue;
      while (used.has(lesson.num + '.' + number)) number++;
      block.idx = lesson.num + '.' + number;
      used.add(block.idx);
    }
  }
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
