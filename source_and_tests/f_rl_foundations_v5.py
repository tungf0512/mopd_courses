"""F1–F8 and RL authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/f_rl_foundations_v5"
LAB_DIR = REPO_ROOT / "labs/f_rl_foundations_v5"
MARKER = "/* F1–F8 and R1–R17 foundations audit */"
GROUP = "Nền tảng · Học tăng cường (RL)"
LESSON_META = json.loads((DATA_DIR / "lesson_meta.json").read_text(encoding="utf-8"))

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("F/RL foundations lesson metadata differs from the prose IDs")
    new_lessons = []
    for lesson_id, meta in LESSON_META.items():
        lesson = {key: meta[key] for key in ("num", "short", "title", "lede")}
        lesson.update(id=lesson_id, group=GROUP, studioPrompts=meta["studio"])
        lesson["blocks"] = [
            {"t": "meaning", "why": meta["lede"], "learn": meta["learn"],
             "pre": meta["pre"], "next": meta["next"]},
            *sections[lesson_id],
            {"t": "code", "title": f"{meta['num']} · Ví dụ tính tay",
             "lang": "Python · standard library",
             "prompt": "<p>Dự đoán output bằng tay. Đổi một giả định rồi giải thích đại lượng nào thay đổi.</p>",
             "solution": (LAB_DIR / meta["lab"]).read_text(encoding="utf-8"),
             "explain": "Ví dụ hữu hạn, có giải thích về assumptions trong bài."},
            {"t": "summary", "items": meta["summary"]},
            {"t": "reflist", "title": "Nguồn", "items": [{"t": label, "u": url} for label, url in meta["refs"]]},
            {"t": "quiz", "qs": meta["quiz"]},
        ]
        new_lessons.append(lesson)
    expansions = read_sections("expansions.md", directory=DATA_DIR)
    for key, filename in {"rl-pg": "discounted_policy_gradient.py", "rl-dqn": "off_policy_td_geometry.py", "rl-evaluation": "one_step_doubly_robust.py"}.items():
        expansions[key].append({"t": "code", "title": "Ví dụ hữu hạn · " + filename,
            "lang": "Python · standard library", "prompt": "<p>Tính tay trước khi đọc code; đây là finite fixture, không tái lập empirical paper.</p>",
            "solution": (LAB_DIR / filename).read_text(encoding="utf-8"),
            "explain": "Giữ objective, normalization và giả định như prose. Lab không được thực thi trong đợt rà này."})
    updates = json.loads((DATA_DIR / "teaching_updates.json").read_text(encoding="utf-8"))
    for key, references in updates.pop("extra_refs").items():
        expansions[key].append({"t": "reflist", "title": "Nguồn bổ sung", "items": references})
    return {
        **updates,
        "new_lessons": new_lessons,
        "expansions": expansions,
        "corrections": json.loads((DATA_DIR / "corrections.json").read_text(encoding="utf-8")),
    }


def _index_added_headings(lesson):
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
    """Construct the metadata catalogue without a browser."""
    output = deepcopy(catalogue)
    lookup = {lesson["id"]: lesson for lesson in output}
    data = curriculum_data()
    for change in data["corrections"]:
        parent = lookup[change["lesson_id"]]
        for part in change["path"][:-1]:
            parent = parent[part]
        key = change["path"][-1]
        if parent[key] != change["old"]:
            raise ValueError(f"Stale F/RL foundations audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        quizzes = [b for b in lesson["blocks"] if b["t"] == "quiz"]
        if len(quizzes) != 1:
            raise ValueError("Expected one foundations quiz: " + key)
        summaries = [item for b in lesson["blocks"] if b["t"] == "summary" for item in b["items"]]
        lesson["blocks"] = [b for b in lesson["blocks"] if b["t"] not in {"quiz", "summary"}]
        quizzes[0]["qs"].extend(data["quiz_additions"][key])
        lesson["blocks"].extend([*blocks, {"t": "summary", "items": summaries + data["summary_additions"][key]}, quizzes[0]])
        lesson["studioPrompts"] = data["studio_updates"][key]
        _index_added_headings(lesson)
    index = output.index(lookup["rl-evaluation"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate F/RL foundations audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def f_rl_foundations_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst F_RL_FOUNDATIONS = " + payload + ";\n" + r"""{
  const data = F_RL_FOUNDATIONS;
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
      throw new Error('Stale F/RL foundations audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing foundations lesson: ' + id);
    const quizzes = lesson.blocks.filter(block => block.t === 'quiz');
    if (quizzes.length !== 1) throw new Error('Expected one foundations quiz: ' + id);
    const summaries = lesson.blocks.filter(block => block.t === 'summary').flatMap(block => block.items);
    lesson.blocks = lesson.blocks.filter(block => !['quiz', 'summary'].includes(block.t));
    quizzes[0].qs.push(...data.quiz_additions[id]);
    lesson.blocks.push(...blocks, {t: 'summary', items: [...summaries, ...data.summary_additions[id]]}, quizzes[0]);
    lesson.studioPrompts = data.studio_updates[id];
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'rl-evaluation');
  if (anchor < 0) throw new Error('Missing RL foundations insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate F/RL foundations audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
