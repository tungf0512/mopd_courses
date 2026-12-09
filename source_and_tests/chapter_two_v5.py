"""Foundation review for Chapter 2. Lab source is embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_two_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_two_v5"
MARKER = "/* Chapter 2 GRPO foundations audit */"
GROUP = "Chương 2 · GRPO từ lý thuyết tới thực hành"

DEEPSEEK_MATH = ("DeepSeekMath §4 và §5.2", "https://arxiv.org/html/2402.03300v3")
DAPO = ("DAPO §3.2 và §3.3", "https://arxiv.org/html/2503.14476v2")
PPO = ("Schulman et al. · Proximal Policy Optimization", "https://arxiv.org/abs/1707.06347")

LESSON_META = {
    "gr-group-design": {
        "num": "GR1",
        "short": "Group Size · Sampling · Std",
        "title": "Nhóm GRPO từ đầu: Kích thước Nhóm, Tín hiệu Kỳ vọng & Chi phí Lấy mẫu",
        "lede": "Tính xác suất có tương phản và expected update qua cả phân phối nhóm.",
        "pre": "Chương 2, PB2, PG3 và VR5.",
        "next": "GR2 về prefix credit, GR3 về ghi lại group statistics trong một update.",
        "learn": [
            "Suy expected standardized score trong toy Bernoulli hữu hạn.",
            "Đo trade-off giữa group size, số attempts và budget.",
            "Phân biệt sampling đề mới, retry theo quota và draws phụ thuộc.",
        ],
        "lab": "group_sampling.py",
        "refs": [DEEPSEEK_MATH, DAPO],
        "summary": [
            "Mixed rate và expected gradient coefficients là hai đại lượng khác nhau.",
            "Tăng G có thể đổi cả gradient weighting và số prompts tiếp cận.",
            "Retry, correlation và verifier noise đổi law của outcomes trong group.",
        ],
        "studio": [
            "Giải thích bằng lời hai quy trình retry có cùng acceptance rule nhưng khác prompt mix.",
            "Tự suy expected standardized update cho Bernoulli ở G=2 và G=4.",
            "Thiết kế so sánh hai G với cùng token budget, verifier audit và mixed-rate slices.",
        ],
        "quiz": [
            quiz("Với K successes trong G draws và q=K/G, expected-score contribution của mixed group trong toy là gì?",
                 ["q", "p(1−p)", "sqrt(q(1−q))", "1/G"], 2,
                 "Mean A_i bằng 0 và mean A_iR_i=q(1−q)/sqrt(q(1−q))."),
            quiz("p=0,5, G=4 có mixed rate 0,875. Trong 400 draws kỳ vọng bao nhiêu mixed groups?",
                 ["350", "87,5", "100", "400"], 1,
                 "Có 100 groups. Nhân 100 với 0,875."),
            quiz("Cùng marginal p=0,5, nếu mỗi group dùng chung mode p_Z=0,2 hoặc 0,8 thì mixed rate G=4?",
                 ["0,875", "0,5", "1", "0,5888"], 3,
                 "Tính conditional mixed rate rồi lấy average qua hai modes."),
            quiz("Mỗi attempt rút prompt từ D, giữ với probability a(x). Distribution prompt giữ lại?",
                 ["Tỉ lệ D(x)a(x)", "Luôn D(x)", "Uniform", "Tỉ lệ D(x)/a(x)"], 0,
                 "Joint mass của việc rút x và giữ nó là D(x)a(x)."),
        ],
    },
    "gr-credit-design": {
        "num": "GR2",
        "short": "Credit · Prefix Branches · Critic",
        "title": "Credit Assignment trong GRPO: Từ Terminal Reward đến Giá trị tại Prefix",
        "lede": "Đổi một action ở cùng prefix và đo expected return dưới cùng continuation.",
        "pre": "R2–R3, R10, A4 và Chương 2.",
        "next": "GR3 và RM6: chẩn đoán learner update và thiết kế process signals.",
        "learn": [
            "Tính Q, V và A từ hai nhánh của một prefix.",
            "Thiết kế branch comparison và khai báo continuation law.",
            "Tách process labels, baseline và potential shaping.",
        ],
        "lab": "prefix_credit.py",
        "refs": [
            DEEPSEEK_MATH,
            ("Math-Shepherd · Chấm bước bằng continuation rollouts", "https://arxiv.org/abs/2312.08935"),
            ("Schulman et al. · Generalized Advantage Estimation", "https://arxiv.org/abs/1506.02438"),
        ],
        "summary": [
            "Q của action gồm continuation policy và environment sau action ấy.",
            "Một group observed outcomes có thể ngược dấu expected action advantages.",
            "Process reward, V-baseline, Q và causal branch contrast có hợp đồng riêng.",
        ],
        "studio": [
            "Giải thích một trace thắng có thể chứa action có Q thấp hơn tại cùng prefix.",
            "Tính V, hai advantages và gradient theo logit của A khi đổi π(A).",
            "Thiết kế branch audit theo nhóm depth với cùng decoder, verifier và time budget.",
        ],
        "quiz": [
            quiz("π(A)=π(B)=0,5, Q(A)=0,8 và Q(B)=0,2. Advantage của A?",
                 ["0,8", "0,3", "0,6", "0,2"], 1, "V=0,5. Lấy 0,8−0,5."),
            quiz("Trong một group A thất bại, B thành công. Centered signs có thể ngược prefix advantages?",
                 ["Có, do sampled continuation noise", "Chỉ khi reward không phải số", "Không nếu group size là 2", "Luôn giống nhau"], 0,
                 "Việc so hai outcomes đơn lẻ không xác định Q của hai nhánh."),
            quiz("Đổi continuation policy sau A nhưng giữ action A. Q(A) thế nào?",
                 ["Không bao giờ thay đổi", "Luôn về 0", "Có thể đổi", "Luôn bằng V của prefix"], 2,
                 "Q là expected return của action và phần continuation đã khai báo."),
            quiz("Tool observation đi đâu trong actor estimator?",
                 ["Nhân score như action", "Bỏ khỏi history", "Dùng thay reward trong mọi recipe", "Vào history, loại khỏi action score"],
                 3, "Observation là thông tin vào policy tiếp theo. Policy không sample nó."),
        ],
    },
    "gr-update-audit": {
        "num": "GR3",
        "short": "Rollout · Policy Versions · Debug",
        "title": "Kiểm tra Một Update GRPO: Policy Versions, Clip Fraction, ESS & Giảm Loss",
        "lede": "Đối chiếu bốn bảng rollout, reward, group và learner trên cùng một batch.",
        "pre": "Chương 2, PG2, PG4–PG5, R14 và SD8.",
        "next": "U3, IcePop và VR6: mismatch correction, chi phí và đánh giá.",
        "learn": [
            "Tách behavior/old/current/reference và vai trò của từng ratio.",
            "Tính outside-rate, plateau-rate và ESS trên đúng unit.",
            "Khoanh lỗi reward, masks, reductions và policy lag theo từng tầng.",
        ],
        "lab": "update_accounting.py",
        "refs": [
            PPO, DEEPSEEK_MATH,
            ("GSPO · Algorithm và clipping fractions", "https://arxiv.org/html/2507.18071v1"),
            ("MiniMax-M1 · CISPO, clipped detached weights", "https://arxiv.org/html/2506.13585v1"),
        ],
        "summary": [
            "So same action và history trước khi hình thành một ratio.",
            "Clipping theo dấu khác fraction outside bounds và khác dropping.",
            "ESS đo concentration. Validation task cần experiment và đơn vị riêng.",
        ],
        "studio": [
            "Giải thích vì sao một no-update replay vẫn có ratio lệch nếu decoding laws khác.",
            "Tính bốn plateau flags và hai ESS của lab bằng tay.",
            "Tạo record tối thiểu để cô lập reward version, engine mismatch và policy drift.",
        ],
        "quiz": [
            quiz("Behavior 0,20, old 0,25, current 0,30. Tỉ số current/behavior?",
                 ["1,25", "1,20", "1,50", "0,80"], 2, "Cùng action/prefix, tính 0,30/0,20."),
            quiz("Ratio 1,4 với advantage −1 và clip range [0,8;1,2] ở PPO min. Có plateau không?",
                 ["Có vì ngoài interval", "Không, min giữ −1,4", "Có khi ratio dương", "Không thể tính"],
                 1, "Với negative advantage, plateau nằm dưới lower bound."),
            quiz("ESS của weights thay thế [1,1,1,1] bằng [1,1,1,9] nói gì?",
                 ["Weight concentration tăng", "Có đúng 1,71 prompts độc lập",
                  "Target support đã đủ", "Reward accuracy tăng"], 0,
                 "ESS dạng này chỉ mô tả concentration theo đơn vị đã dùng."),
            quiz("Cùng checkpoint mà learner score lệch trước optimizer step đầu. Kiểm gì trước?",
                 ["Tăng G", "Bỏ validator", "Đổi benchmark", "Token alignment, history, scorer và behavior transforms"],
                 3, "Khoanh nguồn lệch bằng một batch đóng băng trước khi thay optimizer."),
        ],
    },
}


def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("GRPO lesson metadata differs from the prose IDs")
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
        "Sau [Chương 2 · GRPO](lesson:grpo), đọc [GR1](lesson:gr-group-design) về group sampling, "
        "[GR2](lesson:gr-credit-design) về prefix credit và [GR3](lesson:gr-update-audit) "
        "để theo rollout qua optimizer. Cụm PG1–PG5 cung cấp objective, clipping, KL và reduction."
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
            raise ValueError(f"Stale GRPO audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == "quiz"),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["grpo"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate GRPO audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_two_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_TWO_GRPO = " + payload + ";\n" + r"""{
  const data = CHAPTER_TWO_GRPO;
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
      throw new Error('Stale GRPO audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing GRPO audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === 'quiz');
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'grpo');
  if (anchor < 0) throw new Error('Missing GRPO insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate GRPO audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
