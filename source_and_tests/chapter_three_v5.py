"""Chapter 3 OPD authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_three_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_three_v5"
MARKER = "/* Chapter 3 OPD foundations audit */"
GROUP = "Chương 3 · On-Policy Distillation từ nền tảng"
GKD = ("Agarwal et al. · GKD, student data and frozen sampling", "https://arxiv.org/html/2306.13649v3")
MINILLM = ("Gu et al. · MiniLLM, sequence gradient and decomposition", "https://arxiv.org/html/2306.08543v6")
DAGGER = ("Ross et al. · DAgger, learner states and dataset aggregation",
          "https://proceedings.mlr.press/v15/ross11a.html")
TML = ("Thinking Machines Lab · On-policy distillation implementation",
       "https://thinkingmachines.ai/blog/on-policy-distillation/")

LESSON_META = {
    "od-sequence-gradients": {
        "num": "OD1",
        "short": "Sequence KL · Local & Full Gradient",
        "title": "Gradient OPD trên Cả Chuỗi: Joint Law, Prefix Occupancy & Reward-to-Go",
        "lede": "Tính giá trị và các vector gradient của cùng cây bốn leaves trước khi chọn estimator.",
        "pre": "Chương 3, KD2, R3, IT8 và MR2.",
        "next": "OD2 về state collection và OD3 về teacher queries.",
        "learn": [
            "Tính sequence KL từ joint probabilities và conditional chain rule.",
            "Đối chiếu exact local gradient với full occupancy derivative.",
            "Suy reward-to-go score estimator và điều kiện của stop-gradient.",
        ],
        "lab": "sequence_gradients.py",
        "refs": [MINILLM, GKD, TML],
        "summary": [
            "Joint KL và conditional sum cần đúng prefix weights.",
            "Local exact conditional derivative có thể thiếu future occupancy contribution.",
            "Full-return score estimator cần đúng sampling law, support, horizon và reduction.",
        ],
        "studio": [
            "Giải thích vì sao root gradient có thể khác 0 khi teacher/student root distributions khớp.",
            "Tự tính KL và cả ba tọa độ gradient theo logits trong cây hai bước.",
            "Đổi stop rule hoặc response weighting rồi viết lại objective và estimator cần đối chiếu.",
        ],
        "quiz": [
            quiz("Ở cây α=β=γ=1/2, D_A=0, D_B=ln1,25 và D_root=0. Sequence KL?",
                 ["ln1,25", "0", "ln1,25/2", "ln4"], 2,
                 "Weight ghé nhánh B bằng 1−α=1/2."),
            quiz("Full descent derivative theo logit α tại điểm ấy?",
                 ["0", "−ln1,25/4", "ln1,25", "−ln4/8"], 1,
                 "Root direct derivative bằng 0, còn α(1−α)(D_A−D_B)."),
            quiz("Local frozen-prefix descent derivative theo root logit là gì trong toy?",
                 ["0", "−ln1,25/4", "−ln4/8", "1"], 0,
                 "Conditional branch distributions không phụ thuộc root logit sau khi giữ prefixes cố định."),
            quiz("Reward-to-go ở root chứa gì khi tối ưu negative sequence KL?",
                 ["Chỉ ℓ_1 trong mọi objective", "Chỉ EOS reward", "Chỉ baseline", "ℓ_1+ℓ_2"], 3,
                 "Full sequence score identity giữ future log-ratios, rồi causal centering bỏ past terms."),
            quiz("Dùng full-vocab direct derivative tại prefix tự bổ sung occupancy term chưa?",
                 ["Luôn bổ sung", "Cần thêm term nếu mục tiêu yêu cầu occupancy derivative",
                  "Chỉ khi teacher lớn", "Chỉ cần tăng temperature"], 1,
                 "Cộng action expectations không tạo derivative của phân phối ghé state."),
            quiz("Đổi sum tokens sang chia actual sequence length có tác động gì?",
                 ["Đổi objective/reduction cần suy lại estimator", "Chỉ đổi tên",
                  "Giữ mọi gradients", "Loại mọi variance"], 0,
                 "Length phụ thuộc output nên weighting theo length có ý nghĩa trong expectation."),
        ],
    },
    "od-state-coverage": {
        "num": "OD2",
        "short": "Learner States · DAgger · Replay",
        "title": "OPD qua Nhiều Vòng: Learner States, Recovery, Dataset Aggregation & Replay",
        "lede": "Theo nguồn states, lịch gán nhãn và distribution của dữ liệu khi student thay đổi.",
        "pre": "Chương 3, MR1, KD4 và xác suất có điều kiện.",
        "next": "OD3, MR8 và MR9 về budget, retention và bằng chứng transfer.",
        "learn": [
            "Tính một bound toy cho error compounding với assumptions cụ thể.",
            "Đọc fresh/replay mixtures và các teacher snapshots.",
            "Tách mixing ở cấp response, action và target.",
        ],
        "lab": "state_coverage.py",
        "refs": [DAGGER, GKD, MINILLM],
        "summary": [
            "Interactive supervision cần teacher chấm đúng state learner đang gặp.",
            "Replay data có mixture weights và label versions cần ghi.",
            "Recovery, privileged information và state coverage đều có giới hạn riêng.",
        ],
        "studio": [
            "Giải thích vì sao teacher demonstrations thiếu một recovery state mà student thường ghé.",
            "Tính fresh/replay shares và hai laws khi trộn whole response hoặc từng action.",
            "Thiết kế fixed recovery-state suite cùng evaluation theo actual rollouts của checkpoint mới.",
        ],
        "quiz": [
            quiz("Batch cũ có40/100 error prefixes, mới có10/100. Equal replay hai batches cho share?",
                 ["10%", "40%", "25%", "50%"], 2, "50 error rows trên tổng200."),
            quiz("Teacher chỉ sinh11, student chỉ00. Chọn whole-response source đều nhau cho outputs?",
                 ["00,01,10,11 đều nhau", "00 và11 mỗi cái1/2", "Chỉ00", "Chỉ11"], 1,
                 "Source được chọn một lần cho cả response."),
            quiz("T=10, ε=.01. Sum tε từ1 tới10 bằng gì?",
                 [".10", ".01", "5.5", ".55"], 3,
                 "Đây là upper bound của toy excess-cost mechanism, không phải measured failure probability."),
            quiz("Teacher có hidden answer nhưng hai samples có cùng visible input. Tăng width student tự phân biệt được?",
                 ["Không có visible signal để nhận dạng hai cases", "Luôn được", "Chỉ cần KL nhỏ", "Chỉ cần replay nhiều hơn"],
                 0, "Forward projection của hai labels cân bằng là một mixture khi student conditioning giống nhau."),
            quiz("Lưu teacher version trong replay cần để làm gì?",
                 ["Đếm vocabulary", "Đổi context length", "Nhận biết target drift giữa các label snapshots", "Tạo reward nhóm"],
                 2, "Cùng prefix có thể nhận targets khác khi teacher/version/context đổi."),
            quiz("Teacher-mixed token sampling và whole-response source mixture có luôn cùng joint law?",
                 ["Có", "Hai laws có thể khác", "Chỉ khi group size>1", "Chỉ cần cùng scalar λ là đủ"], 1,
                 "Conditional source weights và correlations qua steps khác nhau."),
        ],
    },
    "od-query-design": {
        "num": "OD3",
        "short": "Teacher Access · Query Budget",
        "title": "Thiết kế Teacher Queries: Interface, Tail Information & Inverse-Probability Weighting",
        "lede": "Xác định teacher trả gì, query ở đâu và phép đo nào còn nhận dạng được với budget đã có.",
        "pre": "KD1–KD4, MR11, MR13 và PB2.",
        "next": "MR3, MR4 và MR9 về chi phí, reliability và đánh giá transfer.",
        "learn": [
            "Chọn estimator phù hợp với sampled labels hay arbitrary-token log-probs.",
            "Dựng hai teacher tails có cùng top-1 nhưng reverse KL khác nhau.",
            "Suy mean và variance của randomized query selection trên frozen rows.",
        ],
        "lab": "query_selection.py",
        "refs": [GKD, TML, ("Kim & Rush · Sequence-Level Knowledge Distillation",
                                 "https://aclanthology.org/D16-1139/")],
        "summary": [
            "Teacher interface quyết định những probability events có thể chấm.",
            "Retained mass và top-1 information chưa xác định full tail gradient.",
            "Inverse-probability identity cần known positive query probabilities và fixed contributions.",
        ],
        "studio": [
            "Giải thích khác biệt giữa teacher-generated label và log-prob cho arbitrary student token.",
            "Liệt kê selection outcomes với c=(1,3), a=(1,1/4) rồi tính expected mean và variance.",
            "Lập query card giữ cả pilot/audit cost, propensity logs, teacher versions và task metrics.",
        ],
        "quiz": [
            quiz("Teacher sample a~q tại fixed student prefix, dùng CE target a. Expected logit gradient?",
                 ["p−q", "q−p", "0 luôn", "Full sequence KL gradient luôn"], 0,
                 "E onehot(a)=q ở đúng prefix và sampling law."),
            quiz("Hai teachers cùng top-1 probability .8 có thể cho reverse KL khác không?",
                 ["Không", "Chỉ nếu vocab khác", "Có, tail allocations có thể khác", "Chỉ nếu p không normalize"],
                 2, "q1=(.8,.1,.1),q2=(.8,.19,.01) minh họa khi p=(.5,.25,.25)."),
            quiz("c=(1,3), a=(1,1/4). Expected inverse-probability weighted total?",
                 ["1.75", "4", "1.25", "27"], 1,
                 "E[Z_i c_i/a_i]=c_i. Tổng bằng4."),
            quiz("Conditional variance của weighted total trong fixture đó với selection độc lập?",
                 ["0", "4", "9", "27"], 3,
                 "Hạng đầu variance0; hạng sau9(1−.25)/.25=27."),
            quiz("a_i=0 ở cả một state family khiến điều gì xảy ra với full-pool mean?",
                 ["Thiếu dữ liệu để nhận dạng contributions ở family đó", "Variance luôn0 và estimate đúng",
                  "Mọi teacher chắc chắn giống nhau", "Chỉ cần normalize weights"], 0,
                 "Định nghĩa subset objective hoặc thêm positive inclusion/coverage để đo full pool."),
            quiz("Sparse selected log-prob output có tự suy teacher compute giảm cùng tỷ lệ không?",
                 ["Có", "Cần đọc forward, prefix và vocabulary-normalization costs",
                  "Chỉ cần đếm JSON bytes", "Chỉ cần cùng G"], 1,
                 "Output size và backbone/head computation là các thành phần khác nhau của cost."),
        ],
    },
}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("OPD lesson metadata differs from the prose IDs")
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
    expansions["roadmap"] = [{"t": "p", "x": inline(
        "Sau [Chương 3 · OPD](lesson:opd), đọc [OD1](lesson:od-sequence-gradients) "
        "để tính sequence gradient, [OD2](lesson:od-state-coverage) để theo collection/replay "
        "và [OD3](lesson:od-query-design) để thiết kế teacher queries. KD1–KD6 và MR1–MR14 "
        "cung cấp các nhánh distillation liên quan."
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
            raise ValueError(f"Stale OPD audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == "quiz"),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["opd"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate OPD audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_three_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale OPD diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_THREE_OPD = " + payload + ";\n" + r"""{
  const data = CHAPTER_THREE_OPD;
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
      throw new Error('Stale OPD audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing OPD audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === 'quiz');
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'opd');
  if (anchor < 0) throw new Error('Missing OPD insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate OPD audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
