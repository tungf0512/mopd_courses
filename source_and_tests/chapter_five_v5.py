"""Chapter 5 train-inference authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_five_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_five_v5"
MARKER = "/* Chapter 5 train-inference foundations audit */"
GROUP = "Chương 5 · Train–Inference Mismatch từ nền tảng"
LESSON_META = {'tm-policy-laws': {'num': 'TM1',
                    'short': 'Mismatch · Laws & Prefix Ratios',
                    'title': 'Train–Inference Mismatch từ Các Laws: Behavior, Proximal, Current & Prefix '
                             'Correction',
                    'lede': 'Theo đúng nguồn từng probability để biết một correction đang sửa action, prefix '
                            'hay toàn trajectory.',
                    'pre': 'Chương5, F1/PB2, PG1 và SD8.',
                    'next': 'TM2 về selection bias và TM3 về system diagnostics.',
                    'learn': ['Tách behavior, proximal, current và teacher/reference laws.',
                              'Tính factorization trước clipping và chỉ ra thiếu prefix correction.',
                              'Xác định support, sampler và per-chunk version contracts.'],
                    'lab': 'policy_laws.py',
                    'refs': [('Ling Team · Ring-1T, §2.3.2 and Eq.1–3',
                              'https://arxiv.org/html/2510.18855v1#S2.SS3.SSS2'),
                             ('Yao et al. · Rollout/training law mismatch and IS',
                              'https://fengyao.notion.site/off-policy-rl'),
                             ('AReaL · Pinned IcePop/KPop implementation, 13353cc',
                              'https://github.com/areal-project/AReaL/commit/13353cc6767b7e47d45eed5fd87a0a6e669a246c')],
                    'summary': ['k=o/b sửa behavior sang proximal ở một tầng đã chỉ rõ; r=p/o là actor '
                                'movement.',
                                'Action correction tại fixed prefix chưa sửa outer state occupancy.',
                                'Actual behavior sau transforms và per-chunk version mới định nghĩa rollout '
                                'joint law.'],
                    'studio': ['Giải thích vì sao cùng field old_logprobs có thể có semantics khác giữa '
                               'frameworks.',
                               'Tính cây hai bước cho action-only mean .5 và prefix-corrected mean .75.',
                               'Lập ratio card cho một response có hai rollout versions, top-k sampling và '
                               'fixed reference.'],
                    'quiz': [{'q': 'b(A)=.5,o(A)=.6,p(A)=.66. Hai ratios k và r là gì?',
                              'opts': ['1.1 và1.2', '1.32 và1', '1.2 và1.1', '1 và1.32'],
                              'a': 2,
                              'exp': 'k=o/b=1.2,r=p/o=1.1; current/behavior bằng1.32.'},
                             {'q': 'r=1.1,k=1.2,A=1,upper clip1.2. k×clipped-surrogate và surrogate clip(kr) '
                                   'bằng gì?',
                              'opts': ['1.32 và1.2', '1.2 và1.32', '1.1 và1.1', 'Luôn bằng nhau'],
                              'a': 0,
                              'exp': 'Multiplication không giao hoán với clipping; clip argument đã đổi.'},
                             {'q': 'Root b(L)=.5,o(L)=.75, step2 actions cùng law. f=1[L]. Chỉ k2 sửa được '
                                   'mean về.75?',
                              'opts': ['Có',
                                       'Chưa; local mean vẫn.5',
                                       'Chỉ cần teacher logits',
                                       'Chỉ cần β lớn'],
                              'a': 1,
                              'exp': 'State visitation chưa đổi; prefix factor k1 mới đưa mean về.75.'},
                             {'q': 'Full-vocab f(h_t) cần prefix correction product nào để đổi outer '
                                   'expectation?',
                              'opts': ['Luôn không cần',
                                       'Chỉ ratio hiện tại',
                                       'Teacher/student ratio',
                                       'Các ratios trước t, với assumptions về laws/support/dynamics'],
                              'a': 3,
                              'exp': 'Không còn sampled action hiện tại; history law vẫn do các actions '
                                     'trước tạo.'},
                             {'q': 'Target mass .1 ngoài top-k behavior support có khôi phục bằng reweight '
                                   'retained samples không?',
                              'opts': ['Không từ các samples ấy đơn thuần',
                                       'Có nếu giảm clip',
                                       'Có nếu thêm epsilon',
                                       'Có nếu đổi field name'],
                              'a': 0,
                              'exp': 'Missing support là điều kiện nhận dạng, không là numerical gap.'},
                             {'q': 'Response resume qua versions v1,v2 nên ghi behavior nào?',
                              'opts': ['Chỉ version cuối',
                                       'Reference SFT',
                                       'Conditional behavior từng chunk/token theo process thật',
                                       'Teacher mạnh nhất'],
                              'a': 2,
                              'exp': 'Joint law là product của đúng conditional laws đã sinh từng action.'}]},
 'tm-selection-bias': {'num': 'TM2',
                       'short': 'Mismatch · Masks, Bias & Reduction',
                       'title': 'Sau Khi Lọc Token: Selection Bias, Baseline Cancellation, Denominators & '
                                'ESS',
                       'lede': 'Tính chính xác quantity còn lại sau mask và nhận ra khi normalization hoặc '
                               'baseline đã đổi gradient.',
                       'pre': 'TM1, kỳ vọng, score identity và PG5.',
                       'next': 'TM3, OP3 và các protocols ablation/evaluation.',
                       'learn': ['Tính original, mask-only, masked-IS và conditional means trên cùng '
                                 'fixture.',
                                 'Suy discarded-contribution bound và baseline counterexample.',
                                 'Đọc denominator, auxiliary masks và ESS theo đúng population.'],
                       'lab': 'selection_accounting.py',
                       'refs': [('Ling Team · Ring-1T, §2.3.2 and Eq.1–3',
                                 'https://arxiv.org/html/2510.18855v1#S2.SS3.SSS2'),
                                ('AReaL · Pinned IcePop/KPop implementation, 13353cc',
                                 'https://github.com/areal-project/AReaL/commit/13353cc6767b7e47d45eed5fd87a0a6e669a246c')],
                       'summary': ['Masked IS cho E_o[Mf], không phải original full expectation nói chung.',
                                   'Action-dependent mask có thể phá baseline cancellation của unmasked '
                                   'policy gradient.',
                                   'Counts, weighted retained mass, denominator và coverage slices đều cần '
                                   'ghi cạnh ESS.'],
                       'studio': ['Giải thích vì sao giữ50% sampled rows có thể giữ80% target mass.',
                                  'Tính các means của fixture hai outcomes, bias bound và masked score '
                                  'expectation .16.',
                                  'Thiết kế ablation mask/denominator có fixed replay pool, empty-set policy '
                                  'và held-out population chưa qua lọc.'],
                       'quiz': [{'q': 'b=(.5,.5),o=(.8,.2),M=(1,0),f=(1,3). Full mean và masked-IS mean?',
                                 'opts': ['.8 và1.4', '1 và1', '1.4 và.8', '.5 và.8'],
                                 'a': 2,
                                 'exp': 'Target mean .8+ .6=1.4; retained contribution .8.'},
                                {'q': 'Trong fixture ấy, behavior keep fraction và retained target mass?',
                                 'opts': ['.5 và.8', '.8 và.5', '1 và1', '0 và0'],
                                 'a': 0,
                                 'exp': 'E_b[M]=.5; E_b[kM]=.8.'},
                                {'q': 'Chia masked numerator .8 cho kept-count fraction .5 cho gì?',
                                 'opts': ['1', '1.4', '.8', '1.6'],
                                 'a': 3,
                                 'exp': 'Đó khác conditional target mean .8/.8=1.'},
                                {'q': '|f|≤3, discarded target mass .2. Bias bound cho unnormalized masked '
                                      'mean?',
                                 'opts': ['.2', '.6', '3', '0'],
                                 'a': 1,
                                 'exp': '|E_o[(1−M)f]|≤3×.2=.6.'},
                                {'q': 'Old p(A)=.8, score(.2,−.8), chỉ giữ A. Masked score mean?',
                                 'opts': ['0', '.8', '.16', '−.16'],
                                 'a': 2,
                                 'exp': 'E_o[M score]=.8×.2=.16; baseline cancellation không còn tự giữ.'},
                                {'q': 'ESS cao trên kept rows có chứng nhận domain bị lọc vẫn được phủ?',
                                 'opts': ['Không; ESS đo concentration trên observed weights',
                                          'Có',
                                          'Chỉ cần equal weights',
                                          'Chỉ cần nhiều tokens'],
                                 'a': 0,
                                 'exp': 'Missing domain/support và dependence cần diagnostics riêng.'}]},
 'tm-system-audit': {'num': 'TM3',
                     'short': 'Mismatch · Numerics, Router & KPop',
                     'title': 'Chẩn đoán Engine Mismatch: Numerical Parity, Router Replay & Binary-KL '
                              'Filtering',
                     'lede': 'Dùng frozen replay records để cô lập nguồn sai khác rồi diễn giải acceptance '
                             'metrics đúng giới hạn.',
                     'pre': 'TM1/TM2, B5, SD8 và KL1.',
                     'next': 'Chương6, U3 và infrastructure/evaluation projects.',
                     'learn': ['Suy bounded-logit softmax perturbation và router boundary counterexample.',
                               'Thiết kế controls cho versions, batches, caches và replay.',
                               'Tính binary-KL mask, hiểu probability dependence và phần discrepancy bị '
                               'gộp.'],
                     'lab': 'system_metrics.py',
                     'refs': [('Ma et al. · R3, inference-mask replay §4.1',
                               'https://arxiv.org/html/2510.11370v1#S4.SS1'),
                              ('Ling/Ring2.6 · Binary-KL acceptance §3.2.3',
                               'https://arxiv.org/html/2606.15079v1#S3.SS2.SSS3'),
                              ('AReaL · Pinned IcePop/KPop implementation, 13353cc',
                               'https://github.com/areal-project/AReaL/commit/13353cc6767b7e47d45eed5fd87a0a6e669a246c'),
                              ('Thinking Machines · Batch-invariant inference',
                               'https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/')],
                     'summary': ['Numerical parity, repeatability và distributional equivalence là các tiêu '
                                 'chí riêng.',
                                 'Replay selected experts chưa bảo đảm mọi gating values hoặc final logits '
                                 'khớp.',
                                 'Bidirectional binary-KL acceptance không là full-vocab upper certificate '
                                 'hoặc task guarantee.'],
                     'studio': ['Giải thích vì sao tiny router-score perturbation có thể đổi routed output '
                                'nhưng chưa xác định final-logit error.',
                                'Tính hai binary-KL examples có cùng ratio2 và so quyết định ở φ=.01.',
                                'Thiết kế no-update audit tách batch effects, cache state, sampler '
                                'transforms, checkpoint lag và actor update.'],
                     'quiz': [{'q': 'Mọi final logits perturbation ≤δ theo infinity norm. Bound mỗi log-prob '
                                    'shift?',
                               'opts': ['δ²', '2δ', '1/δ', 'Không có dù assumptions đúng'],
                               'a': 1,
                               'exp': 'Log-partition thay đổi tối đaδ, numerator tối đaδ.'},
                              {'q': 'R3 trong paper replay gì?',
                               'opts': ['Mọi activations float',
                                        'Mọi weights teacher',
                                        'Inference expert mask, rồi recompute training gates trên mask ấy',
                                        'Toàn log-probs thay cho backward'],
                               'a': 2,
                               'exp': 'Replaying indices giữ route lựa chọn; numerical gate/expert '
                                      'computations vẫn cần kiểm.'},
                              {'q': 'KPop đối xứng dùng criterion nào?',
                               'opts': ['max hai binary KL≤φ',
                                        'Sum hai KL≤cùngφ luôn tương đương',
                                        'Full-vocab KL≤φ',
                                        '|ratio−1|≤φ'],
                               'a': 0,
                               'exp': 'Cả hai directions phải thỏa threshold; max là cách viết tương đương.'},
                              {'q': 'u=.002,v=.001 và u=.8,v=.4 cùng ratio2. Với φ=.01?',
                               'opts': ['Giữ cả hai',
                                        'Loại cả hai',
                                        'Chỉ giữ common pair',
                                        'Giữ rare pair, loại common pair'],
                               'a': 3,
                               'exp': 'Max binary KL khoảng.000387 và.381909 nat.'},
                              {'q': 'Binary KL nhỏ của sampled token/phần bù có upper-bound full vocab KL?',
                               'opts': ['Có',
                                        'Không; conditional discrepancy trong phần bù còn bị ẩn',
                                        'Chỉ cần cùng vocab',
                                        'Luôn fullKL bằng binaryKL'],
                               'a': 1,
                               'exp': 'KL1 phân rã residual bên trong groups; group divergence là lower '
                                      'bound.'},
                              {'q': 'Keep rate giảm/ít token bị mask có tự chứng minh engine parity tốt hơn?',
                               'opts': ['Có',
                                        'Chỉ khi cùng αβ',
                                        'Không; population và probability regions cũng có thể đổi',
                                        'Chỉ cần N lớn'],
                               'a': 2,
                               'exp': 'Cần fixed replay metrics và đúng numerical/scoring contract.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("Mismatch lesson metadata differs from the prose IDs")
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
        "Sau [Chương5 · IcePop](lesson:icepop), đọc [TM1](lesson:tm-policy-laws) về policy laws và prefix ratios, "
        "[TM2](lesson:tm-selection-bias) về selection/baseline/denominators, rồi [TM3](lesson:tm-system-audit) "
        "về numerical parity, router replay và binary-KL filtering."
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
            raise ValueError(f"Stale Mismatch audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == "quiz"),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["icepop"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate Mismatch audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_five_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale Mismatch diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_FIVE_MISMATCH = " + payload + ";\n" + r"""{
  const data = CHAPTER_FIVE_MISMATCH;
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
      throw new Error('Stale Mismatch audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing Mismatch audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === 'quiz');
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'icepop');
  if (anchor < 0) throw new Error('Missing Mismatch insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate Mismatch audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
