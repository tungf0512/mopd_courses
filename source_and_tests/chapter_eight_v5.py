"""Chapter 8 Nemotron authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_eight_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_eight_v5"
MARKER = "/* Chapter 8 Nemotron foundations audit */"
GROUP = "Chương 8 · Nemotron, hiệu quả và scheduling"
LESSON_META = {'ne-efficiency': {'num': 'NE1',
                   'short': 'Nemotron · Efficiency Accounting',
                   'title': 'Đo Hiệu quả Huấn luyện: Steps, Samples, Compute, Time-to-Target & Teacher Costs',
                   'lede': 'Chọn đúng cost axis và quality target trước khi biến một learning curve thành '
                           'claim tiết kiệm.',
                   'pre': 'Chương8; S1, OP3, PG5 và CS1/CS2 đọc theo phần cần dùng.',
                   'next': 'NE2, MR3/MR8/MR9 và U6.',
                   'learn': ['Lập sổ generated/accepted/retained work và phân biệt updates, device-hours với '
                             'wall-clock.',
                             'Tính first observed hit, persistence confirmation và diễn giải run chưa đạt '
                             'target.',
                             'Phân biệt marginal/end-to-end/amortized teacher costs và recovery/discovery '
                             'contrasts.'],
                   'lab': 'efficiency_accounting.py',
                   'refs': [('Nemotron-Cascade 2 v1 · §4.1–4.5 / Figure3 / Table3',
                             'https://arxiv.org/html/2603.19220v1'),
                            ('MLPerf Training Benchmark · time-to-quality',
                             'https://arxiv.org/abs/1910.01500')],
                   'summary': ['Đơn vị sample/step/token/compute/time phải được định nghĩa riêng.',
                               'Target, timing boundaries và unfinished runs là một phần efficiency '
                               'comparison.',
                               'Teacher creation, selection và serving có các cost scopes khác; recovery cần '
                               'same-start contract.'],
                   'studio': ['Giải thích vì sao 30 updates có thể tốn nhiều hơn 100 updates dù signal dày.',
                              'Tính 3,84 triệu/0,64 triệu tokens, first hit 10 và amortized costs 1.000/200.',
                              'Thiết kế efficiency card cho recovery gồm target vector, timing, teacher '
                              'costs, unfinished runs và held-out confirmation.'],
                   'quiz': [{'q': 'A sinh 30×128×1×1000, B sinh 100×32×1×200 tokens. Tỷ số A/B?',
                             'opts': ['.3', '6', '1', '30'],
                             'a': 1,
                             'exp': '3.840.000/640.000=6; update count chưa là token budget.'},
                            {'q': 'Costs0/10/20/30,scores70/81/79/83,target80. First observed hit?',
                             'opts': ['20', '30', '10', 'Chưa có'],
                             'a': 2,
                             'exp': 'Checkpoint cost10 đạt81; không suy actual crossing time giữa '
                                    'evaluations.'},
                            {'q': 'Với curve trên và rule hai hits liên tiếp, kết luận tới30?',
                             'opts': ['Đã xác nhận ở10',
                                      'Đã xác nhận ở20',
                                      'Đã xác nhận ở30',
                                      'Chưa được xác nhận trong window'],
                             'a': 3,
                             'exp': 'Hits ở10 và30 không liên tiếp; ghi unfinished/right-censored tại cap.'},
                            {'q': 'Teacher creation900, marginal student100, dùng cho9students. '
                                  'Amortized/student?',
                             'opts': ['200', '1000', '900', '111'],
                             'a': 0,
                             'exp': '900/9+100=200 theo declared shared-cost convention.'},
                            {'q': 'Scoring và decode overlap hoàn toàn trên resources riêng. Cộng stage '
                                  'durations cho wall-clock?',
                             'opts': ['Luôn đúng',
                                      'Có thể double count thời gian overlap',
                                      'Chỉ cần same batch',
                                      'Chỉ cần G=1'],
                             'a': 1,
                             'exp': 'Wall-clock theo critical path/timeline; work costs và elapsed time là '
                                    'các axes riêng.'},
                            {'q': 'Math target ởcheckpointA,IF target ởcheckpointB đã chứng minh joint '
                                  'target?',
                             'opts': ['Có',
                                      'Chỉ cần cùng init',
                                      'Chưa; cần cả hai ở cùng checkpoint/protocol',
                                      'Có nếu lấy mean'],
                             'a': 2,
                             'exp': 'Target vector yêu cầu constraints đồng thời; không ghép scores từ '
                                    'models khác.'}]},
 'ne-scheduling': {'num': 'NE2',
                   'short': 'Nemotron · Rollout Scheduling',
                   'title': 'Lập lịch RL Rollouts: Critical Path, Stragglers, Barriers, Async & Completion '
                            'Bias',
                   'lede': 'Dựng execution graph và counts trước khi kết luận batch đang đợi gì hoặc '
                           'throughput đã giữ đúng data law.',
                   'pre': 'Chương8, PG5, TM1/TM2; NE1 cho cost units.',
                   'next': 'VR5, S4, MR9 và Chương9.',
                   'learn': ['Tính hai critical paths và tail amplification dưới explicit '
                             'independence/resource assumptions.',
                             'Đọc duration bucketing với update-order/denominator semantics.',
                             'Phân biệt async staleness, completion selection và evaluation timeout '
                             'estimands.'],
                   'lab': 'rollout_scheduling.py',
                   'refs': [('Nemotron-Cascade 2 v1 · §4.1–4.5 / Figure3 / Table3',
                             'https://arxiv.org/html/2603.19220v1'),
                            ('Dean & Barroso · The Tail at Scale',
                             'https://research.google/pubs/the-tail-at-scale/')],
                   'summary': ['Critical path phụ thuộc dependency graph và resource sharing.',
                               'F(t)^B cần iid assumptions; useful worker-time ratio chưa là measured GPU '
                               'utilization.',
                               'Completion order/drop/timeout có thể đổi population, weights và behavior '
                               'versions; utilization chưa chứng minh estimator đúng.'],
                   'studio': ['Giải thích vì sao max(g+v) khác maxg+maxv trong hai barrier designs.',
                              'Tính10/18giây,1−.99^64 và completion mix8/2 trong các fixtures.',
                              'Thiết kế trace cho async two-domain RL, gồm jobs bị drop, policy versions, '
                              'quotas và evaluation deadlines.'],
                   'quiz': [{'q': 'Hai jobs(g,v)=(9,1),(1,9),đủworkersriêng,verifyngaytừngjob: batch xong?',
                             'opts': ['18', '9', '10', '2'],
                             'a': 2,
                             'exp': 'Cả hai paths dài10; global generation barrier mới cho18.'},
                            {'q': 'B iid jobs có duration CDF F. CDF của maximum?',
                             'opts': ['B×F(t)', 'F(t)^B', 'F(t)/B', 'F(t) luôn'],
                             'a': 1,
                             'exp': 'Event mọi job≤t có probability tích khi độc lập và cùng law.'},
                            {'q': 'Nếu64jobs chung một slow/fast shock có P(slow)=.01, P(batch slow)?',
                             'opts': ['1−.99^64', '.64', '1', '.01'],
                             'a': 3,
                             'exp': 'Perfectly shared shock phá iid multiplication, dù marginal slow '
                                    'probability vẫn.01.'},
                            {'q': '2workers,durations1/1/9/9: mixed batches so duration buckets?',
                             'opts': ['18so10giây dưới toy assumptions',
                                      '10so18giây',
                                      'Luôn18',
                                      'Không đổi schedule'],
                             'a': 0,
                             'exp': 'Sequential batches có times max(1,9)+max(1,9)=18 so1+9=10.'},
                            {'q': 'Dedicated Fast1s và Slow4s workers, trong(0,8],equal completion weights: '
                                  'mix?',
                             'opts': ['50/50', '80/20', '20/80', '100/0'],
                             'a': 1,
                             'exp': '8 và2completed jobs; quotas/shared queue có thể cho counts khác.'},
                            {'q': 'Loại timeout jobs khỏi success denominator đang đo gì?',
                             'opts': ['Success trên mọi submittedjobs',
                                      'Không có population',
                                      'Success conditional on completion theo policy đó',
                                      'Unlimited-time success tự động'],
                             'a': 2,
                             'exp': 'Khác success-within-budget khi timeout tính failure; ghi tên và budget '
                                    'rõ.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("Nemotron lesson metadata differs from the prose IDs")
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
    expansions["nemotron"].append({
        "t": "code", "title": "Teacher gap và bounded-ratio dropping tại fixed prefix",
        "lang": "Python · standard library",
        "prompt": "<p>Tính teacher gap và train/behavior ratio cho hai actions. So full với masked local ascent. Chỉ rõ những quantities được giữ cố định.</p>",
        "solution": (LAB_DIR / "distillation_mask.py").read_text(encoding="utf-8"),
        "explain": "Finite binary fixture cho selected-token surrogate; không phải full-sequence gradient, benchmark measurement hoặc training run."
    })
    expansions["roadmap"] = [{"t": "p", "x": inline(
        "Sau [Chương8 · Nemotron](lesson:nemotron), đọc [NE1](lesson:ne-efficiency) "
        "về steps/tokens/compute/time-to-target và [NE2](lesson:ne-scheduling) về critical path, "
        "barriers và completion selection. Nối MR8/MR9 để đo restoration và giới hạn evidence."
    )}]
    return {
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
            raise ValueError(f"Stale Nemotron audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == ("summary" if key == "nemotron" else "quiz")),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["nemotron"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate Nemotron audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_eight_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale Nemotron diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_EIGHT_NEMOTRON = " + payload + ";\n" + r"""{
  const data = CHAPTER_EIGHT_NEMOTRON;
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
      throw new Error('Stale Nemotron audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing Nemotron audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === (id === 'nemotron' ? 'summary' : 'quiz'));
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'nemotron');
  if (anchor < 0) throw new Error('Missing Nemotron insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate Nemotron audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
