"""Chapter 4 KL authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_four_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_four_v5"
MARKER = "/* Chapter 4 KL foundations audit */"
GROUP = "Chương 4 · Forward/Reverse KL từ nền tảng"
LESSON_META = {'kl-partitions': {'num': 'KL1',
                   'short': 'KL · Groups, Tail & Events',
                   'title': 'KL qua Phép Gộp: Partition Chain Rule, Top-k/Tail & Event Bounds',
                   'lede': 'Tính phần KL quan sát được sau khi gộp events và nhận biết phần discrepancy còn '
                           'bị ẩn.',
                   'pre': 'Chương 4, IT4 và xác suất có điều kiện.',
                   'next': 'KL2 về local geometry; OD3/KD2 về teacher access và sparse gradients.',
                   'learn': ['Suy exact group/conditional decomposition và điều kiện equality.',
                             'Phân biệt tail bucket với retained-only renormalization.',
                             'Diễn giải binary event bound và giới hạn của relative-risk claims.'],
                   'lab': 'partition_kl.py',
                   'refs': [('MIT 6.441 · Conditional divergence and data processing',
                             'https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/184197ca5d5418da2415d37e929860b9_MIT6_441S16_chapter_2.pdf'),
                            ('Polyanskiy & Wu · f-divergences, inequalities and local behavior',
                             'https://people.lids.mit.edu/yp/homepage/data/LN_fdiv.pdf')],
                   'summary': ['Group KL chỉ là phần giữa groups; residual là weighted within-group KL.',
                               'Retained-only normalization, bucket KL và full KL là các quantities khác.',
                               'Event bounds cần common laws, cùng map, đúng units và đúng outer '
                               'distribution.'],
                   'studio': ['Giải thích phần thông tin mất đi khi chỉ lưu top-k và một tail bucket.',
                              'Tính hai fixture bốn outcomes rồi đảo chiều KL và so conditional weights.',
                              'Chọn một fixed task event, viết binary KL constraint và nêu điều chưa suy '
                              'được về rare relative risk.'],
                   'quiz': [{'q': 'p=(.4,.4,.1,.1), q=(.1,.1,.4,.4), groups{1,2}/{3,4}. Full KL?',
                             'opts': ['0', '.6 ln4', 'ln2', '.4 ln9'],
                             'a': 1,
                             'exp': 'Within-group laws đều (.5,.5); chỉ còn group KL .6 ln4.'},
                            {'q': 'Group masses khớp có bảo đảm full KL bằng0?',
                             'opts': ['Có',
                                      'Chỉ cần normalize',
                                      'Không; conditional laws bên trong groups có thể khác',
                                      'Chỉ khi có hai groups'],
                             'a': 2,
                             'exp': 'Fixture đảo .45/.05 giữ masses nhưng full KL .4 ln9.'},
                            {'q': 'Top-k bucket KL thiếu term nào để thành full D(p||q)?',
                             'opts': ['P_tail × conditional tail KL',
                                      'Chỉ một constant ln vocab',
                                      'Entropy của token top1',
                                      'Không thiếu gì'],
                             'a': 0,
                             'exp': 'Mỗi retained token là singleton, tail giữ conditional discrepancy chưa '
                                    'biết.'},
                            {'q': 'Pinsker với δ=.02 nat cho absolute event gap tối đa bao nhiêu?',
                             'opts': ['.02', '1', '.2', '.1'],
                             'a': 3,
                             'exp': 'sqrt(.02/2)=.1; không suy same relative-risk guarantee.'},
                            {'q': 'Retained-only KL đã renormalize có tự là bucket KL?',
                             'opts': ['Có',
                                      'Không; thiếu retained/tail mass discrepancy và đúng weighting',
                                      'Chỉ đổi units',
                                      'Luôn bằng full KL'],
                             'a': 1,
                             'exp': 'Full decomposition còn binary mass KL và hai weighted conditional '
                                    'terms.'},
                            {'q': 'Data processing so hai laws cần operation nào?',
                             'opts': ['Cùng map hoặc cùng channel trên chung domain',
                                      'Hai filters tùy ý khác nhau',
                                      'Chỉ cần arrays cùng length',
                                      'Bỏ normalization'],
                             'a': 0,
                             'exp': 'Domain và common transformation là assumptions của theorem.'}]},
 'kl-trust-geometry': {'num': 'KL2',
                       'short': 'KL · Fisher & Natural Step',
                       'title': 'KL và Hình học Tối ưu: Fisher, Natural Gradient, Trust Region & Moving '
                                'Anchors',
                       'lede': 'Suy một bước tối ưu cục bộ và nhận biết ranh giới giữa quadratic '
                               'approximation, finite update và fixed-reference regularization.',
                       'pre': 'Chương 4, IT5/IT6, gradient và quadratic forms.',
                       'next': 'PG1–PG4, HF3 và OP1 về surrogate, anchor và optimizer.',
                       'learn': ['Suy local quadratic KL và categorical Fisher với null direction.',
                                 'Tính Bernoulli natural direction ở probability và logit coordinates.',
                                 'Phân biệt local KL ball, exact tilt, moving-old và fixed-reference '
                                 'objectives.'],
                       'lab': 'bernoulli_geometry.py',
                       'refs': [('Polyanskiy & Wu · f-divergences, inequalities and local behavior',
                                 'https://people.lids.mit.edu/yp/homepage/data/LN_fdiv.pdf'),
                                ('Schulman et al. · TRPO, §4/§7 and Appendix C',
                                 'https://arxiv.org/html/1502.05477v5')],
                       'summary': ['KL quadratic expansion cần interior/common support và local step.',
                                   'Fisher inverse chỉ hợp lệ trong tọa độ nhận dạng được; damping thay '
                                   'direction.',
                                   'Moving anchor và fixed reference có thể chung algebra nhưng khác '
                                   'trajectories.'],
                       'studio': ['Giải thích vì sao cùng probability shift gần rare coordinate có KL cost '
                                  'lớn hơn.',
                                  'Tính Bernoulli Fisher ở u=.25 trong hai tọa độ rồi đổi natural directions '
                                  'về probability.',
                                  'Thiết kế update card phân biệt predicted KL, acceptance rule, old '
                                  'checkpoint và long-term reference.'],
                       'quiz': [{'q': 'Categorical-logit Fisher có null direction nào?',
                                 'opts': ['Mỗi direction đều null',
                                          'Chỉ direction target token',
                                          'Vector toàn1',
                                          'Không có'],
                                 'a': 2,
                                 'exp': 'Cộng constant vào mọi logits không đổi softmax.'},
                                {'q': 'Bernoulli u=1/4, Fisher theo u và một logit z là gì?',
                                 'opts': ['16/3 và3/16', '3/16 và16/3', '1 và1', '4 và4'],
                                 'a': 0,
                                 'exp': 'Theo probability là1/[u(1−u)], theo logit làu(1−u).'},
                                {'q': 'Natural step từ linear objective/quadratic KL giải chính xác điều gì?',
                                 'opts': ['Mọi neural finite-step optimum',
                                          'Guarantee quality trên mọi task',
                                          'Exact original return',
                                          'Bài toán xấp xỉ tại một điểm với các regularity assumptions'],
                                 'a': 3,
                                 'exp': 'Cần kiểm nonlinear constraint và objective cho finite step.'},
                                {'q': 'q=(.5,.5), gap ln3, β=1. Tilt rồi dùng kết quả làm anchor mới cho '
                                      'cùng gap cho p(A) nào?',
                                 'opts': ['.75 rồi.75', '.75 rồi.9', '.9 rồi.75', '.5 rồi1'],
                                 'a': 1,
                                 'exp': 'Odds nhân3 mỗi moving-anchor round; fixed anchor giữ optimum .75.'},
                                {'q': 'Average-state KL nhỏ có suy same bound tại mọi state?',
                                 'opts': ['Có', 'Chỉ cần ít states', 'Không', 'Chỉ cần temperature1'],
                                 'a': 2,
                                 'exp': 'State hiếm có conditional KL lớn mà mean vẫn nhỏ.'},
                                {'q': 'Thêm damping λI vào Fisher làm gì?',
                                 'opts': ['Thay quadratic metric trong parametrization đang dùng',
                                          'Giữ nguyên mọi natural direction',
                                          'Biến PPO clipping thành hard constraint',
                                          'Loại support conditions'],
                                 'a': 0,
                                 'exp': 'Đây là numerical/modeling choice, không là identity giữ bài toán '
                                        'cũ.'}]},
 'kl-estimation-audit': {'num': 'KL3',
                         'short': 'KL · Rare Events & Measurement',
                         'title': 'Kiểm toán Phép Đo KL: Rare Events, Support, k1/k3 & Finite-Sample '
                                  'Uncertainty',
                         'lede': 'Từ known laws tới finite batches: biết estimator thực sự đo gì trước khi '
                                 'dùng dashboard để điều khiển training.',
                         'pre': 'IT4/IT9 và kỳ vọng/variance; PG4 cho phần backward riêng.',
                         'next': 'PG4, OD1, KL1 và evaluation protocols.',
                         'learn': ['Tính một rare-event example có true KL dương nhưng đa số k1 batches âm.',
                                   'Suy support condition của nonnegative k3 và một counterexample.',
                                   'Tách empirical zero, hard zero và underflow; thiết kế measurement card '
                                   'đúng population.'],
                         'lab': 'rare_event_measurement.py',
                         'refs': [('John Schulman · Approximating KL Divergence',
                                   'https://joschu.net/blog/kl-approx.html'),
                                  ('MIT 6.441 · Conditional divergence and data processing',
                                   'https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/184197ca5d5418da2415d37e929860b9_MIT6_441S16_chapter_2.pdf')],
                         'summary': ['Unbiased mean không bảo đảm finite batches gần expectation.',
                                     'Nonnegative k3 cần support coverage; value identity chưa xác nhận '
                                     'gradient graph.',
                                     'Full action sum chỉ bỏ một tầng randomness; masks/reduction/outer '
                                     'sampling vẫn phải ghi.'],
                         'studio': ['Giải thích vì sao sampled k1 âm không mâu thuẫn với KL không âm.',
                                    'Tính rare/common contributions và xác suất bỏ sót rare event trong100 '
                                    'draws.',
                                    'Thiết kế measurement card có clusters, tails, clipping, support và '
                                    'checkpoint versions.'],
                         'quiz': [{'q': 'p(R)=.001, log q(R)=−1000. True KL gần bao nhiêu nat?',
                                   'opts': ['0', '−.001', '1.000', '0.99209'],
                                   'a': 3,
                                   'exp': 'Rare contribution .993092, common contribution −.0009995.'},
                                  {'q': 'Xác suất không thấy R trong100 independent draws?',
                                   'opts': ['.1', 'Khoảng.90479', '.001', '0'],
                                   'a': 1,
                                   'exp': '(.999)^100; nhiều batches bỏ sót contribution lớn.'},
                                  {'q': 'p=(1,0), q=(.5,.5), E_p[k3] bằng gì?',
                                   'opts': ['ln2', '0', 'ln2−.5', '∞'],
                                   'a': 2,
                                   'exp': 'q có mass .5 ngoài support p nên E[q/p]=.5.'},
                                  {'q': 'Full-vocab action sum tại sampled prefixes loại randomness nào?',
                                   'opts': ['Action draw tại những prefixes ấy',
                                            'Mọi prompt/state sampling',
                                            'Mọi model errors',
                                            'Mọi uncertainty của task metrics'],
                                   'a': 0,
                                   'exp': 'Outer prefix và prompt laws vẫn cần coverage.'},
                                  {'q': 'Clip log-ratio để chặn outliers có giữ original KL estimator '
                                        'unbiased nói chung?',
                                   'opts': ['Có',
                                            'Không; cần báo modified statistic và clipping policy',
                                            'Chỉ đổi log base',
                                            'Tự sửa missing support'],
                                   'a': 1,
                                   'exp': 'Clipping thay expectation trừ các special cases phải chứng minh '
                                          'riêng.'},
                                  {'q': 'Batch toàn common có sample variance0. Có chứng minh population KL '
                                        'được đo chính xác?',
                                   'opts': ['Có',
                                            'Có nếu batch100',
                                            'Chỉ cần dùng k1',
                                            'Không; rare contributions vẫn có thể chưa được thấy'],
                                   'a': 3,
                                   'exp': 'Finite observation không nhận dạng arbitrary unseen tails.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("KL lesson metadata differs from the prose IDs")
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
        "Sau [Chương 4 · Forward/Reverse KL](lesson:kl), đọc [KL1](lesson:kl-partitions) "
        "về group/tail discrepancy, [KL2](lesson:kl-trust-geometry) về Fisher và trust geometry, "
        "rồi [KL3](lesson:kl-estimation-audit) để audit rare events và finite-sample measurements."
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
            raise ValueError(f"Stale KL audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == "quiz"),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["kl"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate KL audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_four_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale KL diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_FOUR_KL = " + payload + ";\n" + r"""{
  const data = CHAPTER_FOUR_KL;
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
      throw new Error('Stale KL audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing KL audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === 'quiz');
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'kl');
  if (anchor < 0) throw new Error('Missing KL insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate KL audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
