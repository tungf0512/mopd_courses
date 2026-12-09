"""Add foundation lessons and expand existing Chapter 1 lessons in place."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_one_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_one_v5"
MARKER = "/* Chapter 1 foundations audit · v5 · 2026-12-09 */"

LESSONS_META = {
    "mc-design": {
        "num": "MC1",
        "group": "Giai đoạn 1 · Thiết kế ước lượng",
        "short": "Monte Carlo · Giảm phương sai",
        "title": "Thiết kế Monte Carlo: Phân tầng, Paired Samples & Control Variates",
        "lede": "Chọn đơn vị lấy mẫu và giảm nhiễu với cùng ngân sách đo.",
        "learn": [
            "Tính weighted mean và variance cho lấy mẫu phân tầng.",
            "Tách prompt, rollout và training seed trong đánh giá paired.",
            "Suy control variate và dùng conditioning để giảm phương sai.",
        ],
        "pre": "F1, PB2: kỳ vọng, phương sai, covariance, LLN và CLT.",
        "next": "F3 và B3: baseline trong gradient và độ tin cậy của đánh giá.",
        "lab": "monte_carlo_design.py",
        "summary": [
            "Đơn vị lấy mẫu và population weights quyết định phép đo.",
            "Pairing đổi variance của hiệu qua covariance.",
            "Control variate và conditional mean cần các giả định riêng.",
        ],
        "refs": [
            ("Art Owen · Monte Carlo theory, methods and examples, chương 8",
             "https://artowen.su.domains/mc/Ch-var-basic.pdf"),
        ],
        "studio": [
            "Giải thích bằng lời vì sao lấy thêm rollouts không tương đương lấy thêm prompts.",
            "Tính lại ví dụ phân tầng và suy hệ số control variate b tối ưu.",
            "Lập một experiment card cho paired decoder evaluation với đúng unit, weights và stopping rule.",
        ],
        "quiz": [
            quiz("Mẫu được cân bằng hai tầng với rates 0,9 và 0,4. Population weights 0,8 và 0,2. Estimate nào đúng?", ["0,65", "0,80", "0,90", "0,50"], 1, "Tính 0,8×0,9+0,2×0,4."),
            quiz("Khi hai models làm cùng prompts, statistic nào giữ pairing?", ["Hiệu score trên từng prompt", "Xáo riêng toàn bộ outputs", "Coi mỗi token là một đề", "Số parameters"], 0, "Tính differences tại cùng đơn vị prompt."),
            quiz("Y=2+3C+noise và biết E[C]. Hệ số control variate để loại variation do C?", ["0", "2", "3", "E[C]"], 2, "Trừ 3(C−E[C]) giữ mean và bỏ biến thiên của C."),
            quiz("Chuyển từ Y sang E[Y|X] chính xác có tác dụng gì?", ["Mean đổi", "Variance luôn tăng", "Support overlap tự đủ", "Mean giữ nguyên và variance không tăng"], 3, "Tower law giữ mean và total variance tách phần nhiễu có điều kiện."),
        ],
    },
    "st-likelihood": {
        "num": "ST1",
        "group": "Giai đoạn 1 · Suy luận thống kê",
        "short": "MLE · MAP · Predictive",
        "title": "Từ Likelihood đến Dự đoán: MLE, MAP & Posterior Predictive",
        "lede": "Đi từ ba lần lật xu đến posterior, regularization và quyết định có chi phí.",
        "learn": [
            "Phân biệt likelihood, MLE, MAP và posterior mean.",
            "Tính predictive cho một và hai observations mới.",
            "Giữ đúng scaling khi diễn giải L2 như một prior.",
        ],
        "pre": "PB1–PB3, F2 và đạo hàm một biến.",
        "next": "IT6 về ELBO và N1 về quyết định theo chi phí.",
        "lab": "beta_prediction.py",
        "summary": [
            "Likelihood giữ dữ liệu cố định, posterior chuẩn hóa theo tham số.",
            "Predictive average qua posterior và có thể tạo phụ thuộc giữa các outcomes.",
            "MAP phụ thuộc parameterization và loss scaling.",
        ],
        "refs": [
            ("MIT 18.05 · Conjugate priors, Beta và normal",
             "https://openlearninglibrary.mit.edu/asset-v1%3AMITx%2B18.05r_10%2B2022_Summer%2Btype%40asset%2Bblock/pdf_mit18_05_s22_1805-statistics.pdf#page=55"),
        ],
        "studio": [
            "Giải thích vì sao MLE bằng 1 sau ba heads mà predictive vẫn cho tails xác suất dương.",
            "Suy posterior Beta từ phép nhân lũy thừa rồi dự đoán hai heads.",
            "Thử prior khác, đổi sum sang mean và nêu điều thay đổi trong kết luận.",
        ],
        "quiz": [
            quiz("Beta(1,1) và ba heads cho posterior nào?", ["Beta(3,0)", "Beta(1,4)", "Beta(4,1)", "Point mass tại 1"], 2, "Cộng số heads và tails vào hai tham số prior."),
            quiz("Với Beta(4,1), xác suất hai lần tiếp đều heads khi dùng chung θ là gì?", ["16/25", "2/3", "4/5", "1"], 1, "Tính E[θ²], không bình phương E[θ]."),
            quiz("Khi đổi summed NLL sang mean NLL mà muốn giữ nguyên MAP, phải làm gì với prior penalty?", ["Nhân n", "Giữ nguyên hệ số", "Bỏ penalty", "Chia penalty cho n"], 3, "Chia toàn bộ objective cũ cho cùng n."),
            quiz("Khi đổi từ θ sang logit một cách nhất quán, đại lượng nào giữ nguyên?", ["Predictive probability của head", "Tọa độ mode của density", "Density value", "Jacobian luôn 1"], 0, "Đổi biến probability measure trong integral giữ predictive."),
        ],
    },
    "lm-corpus": {
        "num": "LM1",
        "group": "Giai đoạn 1 · Tiền huấn luyện LLM",
        "short": "Corpus · Splits · Data Mix",
        "title": "Dữ liệu Pretraining: Corpus, Deduplication, Mixtures & Document Boundaries",
        "lede": "Theo một document từ nguồn dữ liệu tới tokens thực sự nhận loss.",
        "learn": [
            "Theo nguồn, phiên bản, filters và lineage của tài liệu.",
            "Phân biệt trộn theo documents với trộn theo valid targets.",
            "Đọc setup boundary, packing, leakage và token exposure.",
        ],
        "pre": "B2, TK1, F8 và SF3 nếu muốn đối chiếu packing.",
        "next": "LM2: đánh giá held-out likelihood trên chính contract ấy.",
        "lab": "corpus_accounting.py",
        "summary": [
            "Corpus provenance và processing tham gia định nghĩa distribution học.",
            "Document shares khác target-token shares.",
            "Target masking và attention isolation giải hai vấn đề riêng.",
        ],
        "refs": [
            ("Soldaini et al. · Dolma, corpus và pipeline", "https://aclanthology.org/2024.acl-long.840/"),
            ("Lee et al. · Deduplicating Training Data Makes Language Models Better", "https://arxiv.org/abs/2107.06499"),
        ],
        "studio": [
            "Giải thích vì sao hai sources có cùng lượng documents nhưng đóng góp loss khác nhau.",
            "Tính mix 4:1 cho hai nguồn dài 100 và 400 valid targets, rồi đổi giá trị.",
            "Thiết kế manifest cho hai sources, một mirror và một held-out document family.",
        ],
        "quiz": [
            quiz("Mỗi nguồn được chọn với xác suất 1/2. A dài 100, B dài 400 valid targets. Share của B?", ["50%", "25%", "20%", "80%"], 3, "B đóng 400/(100+400) của các targets."),
            quiz("Chọn split để đo transfer tới document families chưa thấy, nên giữ cùng nhóm nào?", ["Bản gốc và mirror gần trùng", "Tất cả documents có cùng độ dài", "Tất cả rows có dấu câu", "Random rows đã xáo riêng"], 0, "Group trước khi split để giảm overlap giữa phiên bản."),
            quiz("Mask target ở ranh giới pack có tự chặn chú ý sang document khác?", ["Có nếu có EOS", "Có nếu tokenizer giống nhau", "Còn cần attention isolation nếu muốn tách context", "Có nếu loss mean"], 2, "Target mask chọn loss, attention mask chọn edges."),
            quiz("Tăng số lần đọc một source có tăng số distinct documents?", ["Có theo số epochs", "Tăng exposure, distinct count giữ nguyên nếu source cố định", "Luôn tăng diversity", "Không ảnh hưởng training law"], 1, "Lặp nguồn thay tần suất xuất hiện theo budget."),
        ],
    },
    "lm-likelihood-eval": {
        "num": "LM2",
        "group": "Giai đoạn 1 · Tiền huấn luyện LLM",
        "short": "Perplexity · Context · Scoring",
        "title": "Đánh giá Base LM: Perplexity, Sliding Windows & Target Accounting",
        "lede": "Tính đúng likelihood của corpus dưới cửa sổ ngữ cảnh và mẫu số đã khai báo.",
        "learn": [
            "Cộng NLL và valid counts trước khi tính corpus perplexity.",
            "Viết scoring mask cho windows chồng lấp.",
            "Diễn giải bits/byte và tách likelihood khỏi generation metrics.",
        ],
        "pre": "F2, F8, IT8 và TK3.",
        "next": "SD8 và B3: protocol decoding, uncertainty và evaluation.",
        "lab": "likelihood_scoring.py",
        "summary": [
            "Perplexity cần cùng targets, context và đơn vị.",
            "Overlap cho context và mỗi target được chấm đúng một lần.",
            "Bits/byte trên token path vẫn cần báo preprocessing và boundaries.",
        ],
        "refs": [
            ("Hugging Face Transformers v5.19.0 · Fixed-length perplexity", "https://huggingface.co/docs/transformers/v5.19.0/perplexity"),
        ],
        "studio": [
            "Tách teacher-forced likelihood và decoded task quality cho cùng checkpoint.",
            "Vẽ hai overlapping windows và chỉ mọi targets sau shift.",
            "Lập một evaluation record đủ để tính lại PPL và diễn giải khác biệt tokenizer.",
        ],
        "quiz": [
            quiz("Hai documents (S,N)=(2,2),(16,8). Corpus PPL?", ["exp(1,5)", "exp(1,8)", "exp(18)", "Trung bình e và e²"], 1, "Cộng NLL và số targets rồi chia."),
            quiz("Sau window [0..3] đã chấm 1,2,3, window [2..5] chấm positions nào?", ["3,4,5", "2,3,4,5", "2,3", "4,5"], 3, "Phần overlap làm context. Targets mới là 4,5."),
            quiz("Tokenizer khác nhau, PPL theo token thấp hơn có tự nghĩa text likelihood tốt hơn?", ["Cần đối chiếu cùng text, đơn vị và protocol", "Có", "Có nếu model lớn hơn", "Có nếu stride bằng nhau"], 0, "Token counts và events có thể thay đổi khi đổi tokenizer."),
            quiz("Log-prob dùng cho base LM likelihood là gì?", ["Log-prob sau top-p dùng để sinh", "Log-prob của selector", "Log-prob model gốc cho target quan sát", "Reward cuối câu"], 2, "Giữ raw model distribution và target/context contract."),
        ],
    },
}

INSERTIONS = {
    "pb-density": ["mc-design"],
    "it-measurement": ["st-likelihood"],
    "sd-protocol": ["lm-corpus", "lm-likelihood-eval"],
}


def _index_headings(lesson):
    headings = [block for block in lesson.get("blocks", []) if block["t"] == "h3"]
    used = {block.get("idx") for block in headings}
    number = 1
    for block in headings:
        if "idx" in block:
            continue
        while f"{lesson['num']}.{number}" in used:
            number += 1
        block["idx"] = f"{lesson['num']}.{number}"
        used.add(block["idx"])



def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSONS_META.keys():
        raise ValueError("Chapter 1 metadata and lesson IDs differ")
    new_lessons = {}
    for lesson_id, meta in LESSONS_META.items():
        lesson = {key: meta[key] for key in ("num", "group", "short", "title", "lede")}
        lesson.update(id=lesson_id, studioPrompts=meta["studio"])
        lesson["blocks"] = [
            {"t": "meaning", "why": meta["lede"], "learn": meta["learn"],
             "pre": meta["pre"], "next": meta["next"]},
            *sections[lesson_id],
            {"t": "code", "title": meta["num"] + " · Bài thực hành tính tay",
             "lang": "Python · standard library",
             "prompt": "<p>Tính các ví dụ trước khi mở code rồi tự đổi một giả định.</p>",
             "solution": (LAB_DIR / meta["lab"]).read_text(encoding="utf-8"),
             "explain": "Ví dụ hữu hạn để kiểm các phép tính trong bài."},
            {"t": "summary", "items": meta["summary"]},
            {"t": "reflist", "title": "Nguồn", "items": [{"t": label, "u": url} for label, url in meta["refs"]]},
            {"t": "quiz", "qs": meta["quiz"]},
        ]
        _index_headings(lesson)
        new_lessons[lesson_id] = lesson
    expansions = read_sections("expansions.md", directory=DATA_DIR)
    expansions["roadmap"] = [{"t": "p", "x": inline(
        "Bắt đầu từ [Chương 1](lesson:foundations). Tiếp theo, [MC1](lesson:mc-design) "
        "và [ST1](lesson:st-likelihood) bổ sung thiết kế ước lượng và suy luận. "
        "Đọc [LM1](lesson:lm-corpus) và [LM2](lesson:lm-likelihood-eval) "
        "để nối F8 với dữ liệu huấn luyện và phép đo likelihood."
    )}]
    return {
        "newLessons": new_lessons,
        "insertions": INSERTIONS,
        "expansions": expansions,
        "corrections": json.loads((DATA_DIR / "corrections.json").read_text(encoding="utf-8")),
    }


def apply_to_catalogue(catalogue):
    """Apply the same authoring transform to the offline lesson inventory."""
    output = deepcopy(catalogue)
    lookup = {lesson["id"]: lesson for lesson in output}
    data = curriculum_data()
    for change in data["corrections"]:
        parent = lookup[change["lesson_id"]]
        for key in change["path"][:-1]:
            parent = parent[key]
        key = change["path"][-1]
        if parent[key] != change["old"]:
            raise ValueError(f"Stale correction: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for lesson_id, blocks in data["expansions"].items():
        lesson = lookup[lesson_id]
        before_quiz = next((i for i, b in enumerate(lesson["blocks"]) if b["t"] == "quiz"),
                           len(lesson["blocks"]))
        lesson["blocks"][before_quiz:before_quiz] = blocks
        _index_headings(lesson)
    for anchor, ids in data["insertions"].items():
        before = output.index(lookup[anchor]) + 1
        additions = [data["newLessons"][lesson_id] for lesson_id in ids]
        for lesson in additions:
            if lesson["id"] in lookup:
                raise ValueError(f"Duplicate ID: {lesson['id']}")
            lookup[lesson["id"]] = lesson
        output[before:before] = additions
    return output


def chapter_one_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one final progress registration anchor")
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_ONE_FOUNDATIONS = " + payload + ";\n" + r"""{
  const data = CHAPTER_ONE_FOUNDATIONS;
  const lookup = new Map(LESSONS.map(lesson => [lesson.id, lesson]));
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ?
      Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;

  for (const change of data.corrections) {
    let parent = lookup.get(change.lesson_id);
    for (const key of change.path.slice(0, -1)) parent = parent[key];
    const key = change.path[change.path.length - 1];
    if (JSON.stringify(canonical(parent[key])) !== JSON.stringify(canonical(change.old)))
      throw new Error('Stale Chapter 1 correction: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }

  for (const [lessonId, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(lessonId);
    if (!lesson) throw new Error('Missing Chapter 1 lesson: ' + lessonId);
    const quizIndex = lesson.blocks.findIndex(block => block.t === 'quiz');
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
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

  for (const [anchor, ids] of Object.entries(data.insertions)) {
    const position = LESSONS.findIndex(lesson => lesson.id === anchor);
    if (position < 0) throw new Error('Missing Chapter 1 insertion anchor: ' + anchor);
    const additions = ids.map(id => {
      if (lookup.has(id)) throw new Error('Duplicate Chapter 1 lesson: ' + id);
      const lesson = data.newLessons[id];
      lookup.set(id, lesson);
      return lesson;
    });
    LESSONS.splice(position + 1, 0, ...additions);
  }
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
