"""Offline RL O1–O9 authoring stage; worksheets are embedded, never run here."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/offline_rl_v5"
LAB_DIR = REPO_ROOT / "labs/offline_rl_v5"
MARKER = "/* Offline RL foundations audit · O1–O9 */"
GROUP = "Giai đoạn 3 · Offline RL"


def curriculum_data():
    metadata = json.loads((DATA_DIR / "lesson_meta.json").read_text(encoding="utf-8"))
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != metadata.keys():
        raise ValueError("Offline RL lesson metadata and prose IDs differ")
    updates = json.loads((DATA_DIR / "teaching_updates.json").read_text(encoding="utf-8"))
    lessons = []
    for key, meta in metadata.items():
        lesson = {field: meta[field] for field in ("num", "short", "title", "lede")}
        lesson.update(id=key, group=GROUP, studioPrompts=meta["studio"])
        lesson["blocks"] = [
            {"t": "meaning", "why": meta["lede"], "learn": meta["learn"], "pre": meta["pre"], "next": meta["next"]},
            *sections[key], _worksheet(meta["lab"], meta["num"]),
            {"t": "summary", "items": meta["summary"]},
            {"t": "reflist", "title": "Nguồn", "items": [{"t": title, "u": url} for title, url in meta["refs"]]},
            {"t": "quiz", "qs": meta["quiz"]},
        ]
        lessons.append(lesson)
    expansions = read_sections("expansions.md", directory=DATA_DIR)
    if set(expansions) != set(updates["labs"]) or set(expansions) != set(updates["quiz_additions"]):
        raise ValueError("Offline RL expansion/assessment scope differs")
    for key, filename in updates["labs"].items():
        expansions[key].append(_worksheet(filename, key))
    return {**updates, "new_lessons": lessons, "expansions": expansions,
            "corrections": json.loads((DATA_DIR / "corrections.json").read_text(encoding="utf-8")),
            "html_corrections": json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))}


def _worksheet(filename, label):
    return {"t": "code", "title": label + " · Worksheet tính tay", "lang": "Python · standard library",
            "prompt": "<p>Tính tay kết quả trước; các constants/laws là ví dụ giả định, không phải benchmark hoặc model được train.</p>",
            "solution": (LAB_DIR / filename).read_text(encoding="utf-8"),
            "explain": "Worksheet minh họa finite algebra theo assumptions của bài; không tạo empirical paper evidence."}


def _index_headings(lesson):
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
            raise ValueError(f"Stale offline RL edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        quizzes = [b for b in lesson["blocks"] if b["t"] == "quiz"]
        if len(quizzes) != 1:
            raise ValueError("Expected one offline RL quiz: " + key)
        summaries = [item for b in lesson["blocks"] if b["t"] == "summary" for item in b["items"]]
        lesson["blocks"] = [b for b in lesson["blocks"] if b["t"] not in {"quiz", "summary", "reflist"}]
        quizzes[0]["qs"].extend(data["quiz_additions"][key])
        lesson["blocks"].extend([*blocks, {"t": "summary", "items": summaries + data["summary_additions"][key]},
                                 {"t": "reflist", "title": "Nguồn và phạm vi đối chiếu",
                                  "items": [{"t": title, "u": url} for title, url in data["refs"][key]]}, quizzes[0]])
        lesson["studioPrompts"] = data["studio_updates"][key]
        _index_headings(lesson)
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError("Duplicate offline RL lesson: " + lesson["id"])
        lookup[lesson["id"]] = lesson
        _index_headings(lesson)
    index = output.index(lookup["orl-data"]) + 1
    output[index:index] = data["new_lessons"]
    return output


def offline_rl_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress-registration anchor")
    data = curriculum_data()
    for correction in data["html_corrections"]:
        if html.count(correction["old"]) != 1:
            raise ValueError("Stale offline RL diagram edit: " + correction["id"])
        html = html.replace(correction["old"], correction["new"], 1)
    payload = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    script = MARKER + '\nconst OFFLINE_RL_V5 = ' + payload + ';\n' + r"""{
  const data = OFFLINE_RL_V5;
  const lookup = new Map(LESSONS.map(lesson => [lesson.id, lesson]));
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ?
      Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
  function indexHeadings(lesson) {
    const headings = lesson.blocks.filter(b => b.t === 'h3');
    const used = new Set(headings.map(b => b.idx));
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
      throw new Error('Stale offline RL edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    const quizzes = lesson.blocks.filter(b => b.t === 'quiz');
    if (quizzes.length !== 1) throw new Error('Expected one offline RL quiz: ' + id);
    const summaries = lesson.blocks.filter(b => b.t === 'summary').flatMap(b => b.items);
    lesson.blocks = lesson.blocks.filter(b => !['summary', 'quiz', 'reflist'].includes(b.t));
    quizzes[0].qs.push(...data.quiz_additions[id]);
    lesson.blocks.push(...blocks, {t: 'summary', items: [...summaries, ...data.summary_additions[id]]},
      {t: 'reflist', title: 'Nguồn và phạm vi đối chiếu', items: data.refs[id].map(([t, u]) => ({t, u}))}, quizzes[0]);
    lesson.studioPrompts = data.studio_updates[id];
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'orl-data');
  if (anchor < 0) throw new Error('Missing offline RL insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate offline RL lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
