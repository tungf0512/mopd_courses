"""Chapter 10 Kimi authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_ten_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_ten_v5"
MARKER = "/* Chapter 10 Kimi foundations audit */"
GROUP = "Chương 10 · Kimi, effort và partial rollouts"
LESSON_META = {'kc-effort-budgets': {'num': 'KC1',
                       'short': 'Kimi · Effort & Budgets',
                       'title': 'Effort-Conditioned Policies và Phân bổ Compute: Relative Budgets, '
                                'Constraints, Frontiers & Controllers',
                       'lede': 'Tách model nhận effort label khỏi quyết định chọn effort, và định nghĩa '
                               'budget trước khi gọi một behavior tiết kiệm.',
                       'pre': 'Chương10, MI1/MI3, N6 và NE1.',
                       'next': 'KC2/KC3, SD6 và MR9.',
                       'learn': ['Phân biệt relative budget, reward override, linear cost và hard '
                                 'per-request constraint.',
                                 'Tính quality/cost của một known-table allocation và chỉ ra oracle-access '
                                 'assumptions.',
                                 'Thiết kế domain×effort evaluation với actual costs và controller errors.'],
                       'lab': 'effort_allocation.py',
                       'refs': [('Kimi K3 v2 · §4.1 / Eq15 / §5.3', 'https://arxiv.org/pdf/2607.24653v2'),
                                ('Snell et al. · Difficulty-dependent test-time compute, abstract/background',
                                 'https://arxiv.org/abs/2408.03314')],
                       'summary': ['p(y|x,e) chưa là một controller chọn e(x) tối ưu.',
                                   'Expected-cost cap, per-request cap, runtime stopping và reward penalty '
                                   'có feasible sets/objectives khác.',
                                   'Quality–cost frontier cần shared population, metric, units và access; '
                                   'finite optimum chưa là deployed optimality.'],
                       'studio': ['Giải thích vì sao9teachers chưa chứng minh student tự phân bổ compute '
                                  'tốt.',
                                  'Tính always-low quality.65, adaptive quality.8/cost1.5 và override '
                                  'reward.8/.7.',
                                  'Thiết kế effort evaluation card có observable router inputs, per-domain '
                                  'token units, violations, latency và held-out controller quality.'],
                       'quiz': [{'q': 'p(y|x,e) và deployment controller chọn e(x) có phải cùng contract?',
                                 'opts': ['Luôn là một',
                                          'Không; conditioning và allocation cần evidence riêng',
                                          'Chỉ cần9teachers',
                                          'Chỉ cần e=max'],
                                 'a': 1,
                                 'exp': 'Model có thể nhận requested effort mà không có learned/optimal '
                                        'selector.'},
                                {'q': 'b0=100/400,τ=2 cho thresholds nào?',
                                 'opts': ['100/400', '200/400', '200/800', 'Mọi prompt đều200'],
                                 'a': 2,
                                 'exp': 'Relative multiplier không là cùng absolute cap; zero/missing '
                                        'baseline cần policy riêng.'},
                                {'q': 'A within-budget-success.9,overbudget.1; override−1. Expected reward?',
                                 'opts': ['.9', '.7', '1', '.8'],
                                 'a': 3,
                                 'exp': '.9−.1=.8; reward preference chưa bảo đảm no violations.'},
                                {'q': '75%easy/25%hard,costlow1/high3; low choeasy,high chohard: '
                                      'expectedcost?',
                                 'opts': ['1.5', '3', '1', '2.5'],
                                 'a': 0,
                                 'exp': '.75×1+.25×3=1.5; hard requests vẫn dùng3.'},
                                {'q': 'Mapping trên có thỏa cap1.5 trên từng request?',
                                 'opts': ['Có',
                                          'Không; expectedcap khác per-requestcap',
                                          'Chỉ cần quality.8',
                                          'Có nếu route chính xác'],
                                 'a': 1,
                                 'exp': 'Một phần requests dùng3; cả cost axis và scope constraint phải rõ.'},
                                {'q': 'Known-table deterministic optimum có tự chứng minh deployed '
                                      'controller tối ưu?',
                                 'opts': ['Có',
                                          'Chỉ cần cùng effort labels',
                                          'Chưa; type observability, costs/quality estimation và shifts còn '
                                          'cần đo',
                                          'Có nếu cófrontier'],
                                 'a': 2,
                                 'exp': 'Fixture giả định biết type và true table; không học/calibrate '
                                        'router.'}]},
 'kc-clipped-signals': {'num': 'KC2',
                        'short': 'Kimi · Clipped Teacher Signals',
                        'title': 'Clipped OPD từ Giá trị tới Gradient: Bias, Tail Bounds, Shared Parameters '
                                 '& Stability Evidence',
                        'lede': 'Tính hết expectation trên normalized laws để thấy clip thay relative '
                                'pressures, không chỉ giảm độ lớn một con số.',
                        'pre': 'Chương10, KD2, PG4, MR5; OP3 cho optimizer contract.',
                        'next': 'KC1/KC3, KL1 và controlled experiments của MR10.',
                        'learn': ['Tách clipped coefficient mean, local score gradient và optimizer '
                                  'displacement.',
                                  'Suy bias bound có score norm và tính normalized three-action oracle.',
                                  'Giải thích shared-parameter sign flip và thiết kế clipping/tail '
                                  'diagnostics.'],
                        'lab': 'clip_tail_bound.py',
                        'refs': [('Kimi K3 v2 · §4.1 / Eq15 / §5.3', 'https://arxiv.org/pdf/2607.24653v2')],
                        'summary': ['Clipped mean log-gap không còn original−KL identity nói chung.',
                                    'Giữ dấu từng coefficient vẫn có thể đổi total gradient direction.',
                                    'Coefficient bound cần score/Jacobian/other weights để bound gradient; '
                                    'stability cần diagnostic và task evidence.'],
                        'studio': ['Giải thích vì sao reward clamp, importance dropping, PPO surrogate clip '
                                   'và global-norm clip không thay nhau.',
                                   'Tính bias vector(.32565,−.19539,−.13026) và bound từ score norms; đọc '
                                   'shared-parameter sign flip.',
                                   'Thiết kế threshold ablation có raw tail magnitudes, domain×effort '
                                   'slices, masks/ratios và held-out quality dưới fixed budget.'],
                        'quiz': [{'q': 'Với y~p,common support: E_p[clip(logq/p)] có luôn bằng−KL?',
                                  'opts': ['Có',
                                           'Không; clipping đổi expectation nói chung',
                                           'Có nếu clamp đối xứng',
                                           'Có vì detach'],
                                  'a': 1,
                                  'exp': 'Detach đổi backward contract, không làm clipped value expectation '
                                         'thành original identity.'},
                                 {'q': 'Clip giữ dấu từng coefficient nên total gradient luôn cùng hướng?',
                                  'opts': ['Luôn đúng',
                                           'Chỉ cần teacher frozen',
                                           'Sai; relative magnitudes và shared score vectors có thể đổi '
                                           'direction',
                                           'Chỉ cần c>0'],
                                  'a': 2,
                                  'exp': 'Main finite two-prefix example đổi ascent−.12993 thành+.06986.'},
                                 {'q': 'Bias bound cho g_c−g cần factor nào bên cạnh excess magnitude?',
                                  'opts': ['Sốteachers',
                                           'Chỉ response length',
                                           'Chỉ threshold',
                                           'Norm score gradient theo đúng parameterization'],
                                  'a': 3,
                                  'exp': 'Triangle bound là E[(|a|−c)_+||∇logp||] dưới fixed-prefix '
                                         'contracts.'},
                                 {'q': 'Clampc có tự bound optimizer displacement cho mọi network/optimizer?',
                                  'opts': ['Chưa; Jacobian, other weights, reduction, LR/moments còn tham '
                                           'gia',
                                           'Có',
                                           'Chỉ cần Adam',
                                           'Có nếu gradient khác0'],
                                  'a': 0,
                                  'exp': 'Coefficient, parameter gradient và preconditioned update là các '
                                         'quantities khác.'},
                                 {'q': 'Hai recipes cùng clipped fraction1% có cùng gradient-tail effects?',
                                  'opts': ['Có',
                                           'Chưa; excess sizes, signs và score-vector alignment khác',
                                           'Chỉ cần same c',
                                           'Chỉ cần9teachers'],
                                  'a': 1,
                                  'exp': 'Fraction là count diagnostic, chưa đủ contribution/quality '
                                         'evidence.'},
                                 {'q': 'q=0 tại eventp>0; clip−∞ thành finite có là unbiased '
                                       'finite-original-KL claim?',
                                  'opts': ['Có',
                                           'Chỉ cần epsilon',
                                           'Không; original KL vô hạn và signal đã bị sửa',
                                           'Có nếu support teacher thiếuít'],
                                  'a': 2,
                                  'exp': 'Smoothing/clipping support pathologies thay objective; cần ghi '
                                         'interface/numerical cause.'}]},
 'kc-partial-rollouts': {'num': 'KC3',
                         'short': 'Kimi · Partial Rollout Contracts',
                         'title': 'Partial Rollout Đúng Ngữ nghĩa: Completion Groups, Policy Versions, Chunk '
                                  'Weights & Return Boundaries',
                         'lede': 'Đọc scheduling pause, sample eligibility và return estimation như các '
                                 'decisions riêng trước khi tối ưu long-horizon RL.',
                         'pre': 'Chương10, PG3/PG5, TM1, NE2 và DS2.',
                         'next': 'A4/A5, OP3, MR9 và source optimization algorithm được Kimi dẫn.',
                         'learn': ['Tính all-K group eligibility từ completion table và tách với '
                                   'fraction-completed barrier.',
                                   'Viết composite behavior law và giữ numerator/denominator xuyên unequal '
                                   'chunks.',
                                   'Phân biệt artificial pause với true terminal và reward/bootstrap '
                                   'availability.'],
                         'lab': 'partial_rollout_contract.py',
                         'refs': [('Kimi K3 v2 · §4.1 / Eq15 / §5.3', 'https://arxiv.org/pdf/2607.24653v2'),
                                  ('Pardo et al. · Time limits and partial-episode bootstrapping',
                                   'https://proceedings.mlr.press/v80/pardo18a.html')],
                         'summary': ['Partial collection không tự có nghĩa train mọi unfinished prefix.',
                                     'Versions/group/mask/reduction clocks cần provenance xuyên iterations.',
                                     'Boundary do scheduler không tự là task terminal; bootstrap cần '
                                     'objective/value contract và không suy từ teacher gap.'],
                         'studio': ['Giải thích vì sao P-response hoàn tất sớm vẫn có thể chờ all-K group '
                                    'dispatch.',
                                    'Tính Qeligible2/Peligible3, tokenmean.5/equalchunkmean1 và target.9/0.',
                                    'Thiết kế record/experiment cho changingλ có pending inventory, '
                                    'per-chunk versions, group eligibility, terminal flags và '
                                    'cost-to-quality.'],
                         'quiz': [{'q': 'K=2,Pcompleteiterations1/3,Q2/2. All-K eligibility ở đâu?',
                                   'opts': ['P1/Q2', 'P3/Q2', 'P1/Q3', 'P2/Q3'],
                                   'a': 1,
                                   'exp': 'Group phải đủ2responses; early sibling chưa tự là singleton '
                                          'equivalent statistic.'},
                                  {'q': 'Chunks[2] và[0,0,0]: pooledtokenmean so equalchunkmean?',
                                   'opts': ['1so.5', '.5so.5', '.5so1', '2so0'],
                                   'a': 2,
                                   'exp': 'Total numerator2/validtokens4=.5; mean(chunkmeans)=(2+0)/2=1.'},
                                  {'q': 'Artificial pause sau r0=0,γ=.9,Vnext=1: bootstrap target?',
                                   'opts': ['0', '1', '−1', '.9'],
                                   'a': 3,
                                   'exp': 'Nếu pause không là task terminal, continuation target giữγVnext '
                                          'trong toy.'},
                                  {'q': 'Outcome chưa biết ở unfinished chunk thì default gán reward0 đúng '
                                        'mọi objective?',
                                   'opts': ['Không; cần wait/completion hoặc value/target contract riêng',
                                            'Có',
                                            'Chỉ cần dense teacher signal',
                                            'Có nếu pendingqueue'],
                                   'a': 0,
                                   'exp': 'Teacher matching signal chưa là terminal task reward hoặc true '
                                          'future advantage.'},
                                  {'q': 'Prefixv1,suffixv2 có thể gọi toàn response là latestv3 on-policy?',
                                   'opts': ['Có',
                                            'Không; behavior law cần đúng per-segment versions',
                                            'Chỉ cần score lại bằngv3',
                                            'Chỉ cần cacheprefix'],
                                   'a': 1,
                                   'exp': 'Local current/behavior ratio chưa tự sửa occupancy hoặc whole '
                                          'history.'},
                                  {'q': 'Deadline thuộc genuine task horizon khác collection pause thế nào?',
                                   'opts': ['Không khác',
                                            'Cả hai luôn bootstrap',
                                            'Terminal/remaining-time semantics khác; phải theo task '
                                            'objective',
                                            'Cả hai luôn reward0'],
                                   'a': 2,
                                   'exp': 'Time-limit terminal của finite task không tự là artificial '
                                          'truncation của continuing objective.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("Kimi lesson metadata differs from the prose IDs")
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
        "Sau [Chương10 · Kimi](lesson:kimi), đọc [KC1](lesson:kc-effort-budgets) về effort/cost allocation, "
        "[KC2](lesson:kc-clipped-signals) về clipped-gradient bias/tails và "
        "[KC3](lesson:kc-partial-rollouts) về groups, chunks, behavior versions và return boundaries."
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
            raise ValueError(f"Stale Kimi audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == ("summary" if key == "kimi" else "quiz")),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["kimi"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate Kimi audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_ten_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale Kimi diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_TEN_KIMI = " + payload + ";\n" + r"""{
  const data = CHAPTER_TEN_KIMI;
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
      throw new Error('Stale Kimi audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing Kimi audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === (id === 'kimi' ? 'summary' : 'quiz'));
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'kimi');
  if (anchor < 0) throw new Error('Missing Kimi insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate Kimi audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
