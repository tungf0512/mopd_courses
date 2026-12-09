"""Chapter 6 MOPD authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_six_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_six_v5"
MARKER = "/* Chapter 6 MOPD foundations audit */"
GROUP = "Chương 6 · MOPD từ nền tảng"
LESSON_META = {'mi-objectives': {'num': 'MI1',
                   'short': 'MOPD · Objectives & Pareto',
                   'title': 'Định nghĩa Capability Integration: Multi-Task Objectives, Pareto & Effective '
                            'Domain Weights',
                   'lede': 'Giải một shared-parameter trade-off trước khi xem mixed loss giảm là tích hợp '
                           'mọi năng lực.',
                   'pre': 'Chương6, gradient/quadratic losses; RM5 và PG5 đọc song song.',
                   'next': 'MI2 về teacher complementarity, MI3 về conditioning/composition và MR5 về update '
                           'geometry.',
                   'learn': ['Giải weighted quadratic optimum và phân biệt Pareto/global/local stationarity.',
                             'Dựng Pareto point không được linear scalarization chọn.',
                             'Tính effective domain weights từ sampler, multipliers và reduction.'],
                   'lab': 'objective_frontier.py',
                   'refs': [('Sener & Koltun · Multi-task learning as multi-objective optimization',
                             'https://proceedings.neurips.cc/paper/2018/hash/432aca3a1e345e339f35a30c8f65edce-Abstract.html'),
                            ('Ma et al. · MOPD, routing/pipeline/objectives',
                             'https://arxiv.org/html/2606.30406v1'),
                            ('Gao et al. · Open-MOPD, domain budget and feedback',
                             'https://arxiv.org/html/2608.19098v1')],
                   'summary': ['Weighted objective định nghĩa một compromise, không tự giữ mọi teacher '
                               'optimum.',
                               'Positive weighted global minima có Pareto scope; local stationarity chưa là '
                               'global guarantee.',
                               'Sampler/reduction/units quyết định effective coefficients, khác actual '
                               'learning progress.'],
                   'studio': ['Giải thích vì sao mixed gradient bằng0 chưa nói mọi task đã được giải.',
                              'Tự giải θ*=2w−1, kiểm loss pairs và finite unsupported Pareto point.',
                              'Lập integration contract có domain populations, scales, coefficients và '
                              'regression constraints trước khi chọn recipe.'],
                   'quiz': [{'q': 'L_A=(θ−1)²,L_B=(θ+1)², weight A=.75. Optimum θ?',
                             'opts': ['0', '−.5', '.5', '1'],
                             'a': 2,
                             'exp': 'Derivative2θ+2−4w=0 cho θ=2w−1=.5.'},
                            {'q': 'Tại θ=0, hai gradients−2/+2 và mixed gradient0. Kết luận?',
                             'opts': ['Một compromise; mỗi loss còn1',
                                      'Cả hai tasks đã đạt minimum0',
                                      'Không cần giữ vector metrics',
                                      'Mọi neural family đều infeasible'],
                             'a': 0,
                             'exp': 'Shared-scalar toy có trade-off; family khác có thể giải cả hai.'},
                            {'q': 'Global minimum của sum losses với mọi weights dương có property nào?',
                             'opts': ['Mọi task minimum riêng',
                                      'Không cần support',
                                      'Mọi neural iterate đều thế',
                                      'Pareto-optimal trong feasible set của bài toán'],
                             'a': 3,
                             'exp': 'Dominating point sẽ làm positive weighted sum nhỏ hơn, mâu thuẫn global '
                                    'minimum.'},
                            {'q': 'Feasible pairs(0,2),(1.2,1.2),(2,0). Pair giữa có được linear-weight '
                                  'sweep chọn làm minimum?',
                             'opts': ['Luôn được', 'Không; một endpoint luôn cost≤1', 'Chỉ w=.5', 'Chỉ w=.1'],
                             'a': 1,
                             'exp': 'Pair giữa nondominated nhưng unsupported bởi positive linear '
                                    'scalarization.'},
                            {'q': 'Domain sampled vớiρ_d, nhân domain-mean loss bởiλ_d. Effective '
                                  'coefficient?',
                             'opts': ['ρ_d/λ_d',
                                      'λ_d/ρ_d luôn',
                                      'ρ_dλ_d trong fixed contract',
                                      'Không phụ thuộc sampler'],
                             'a': 2,
                             'exp': 'Muốn target w_d có thể dùng λ_d=w_d/ρ_d khi positive coverage.'},
                            {'q': 'Fixed batch A1000 tokens,B100, global-token mean cho share A?',
                             'opts': ['10/11', '1/2', '1/11', '1000'],
                             'a': 0,
                             'exp': 'Đó là reduction coefficient; chưa là tỷ lệ gradient norm hoặc '
                                    'progress.'}]},
 'mi-teacher-complementarity': {'num': 'MI2',
                                'short': 'MOPD · Teacher Complementarity',
                                'title': 'Chọn Teacher Pool: Error Overlap, Oracle Coverage, Disagreement '
                                         'Floors & Marginal Cost',
                                'lede': 'Đo teacher bổ sung gì cho pool bằng joint outcomes, rồi tách '
                                        'potential coverage khỏi transfer thật.',
                                'pre': 'Chương6, probability/conditional expectation và KD3.',
                                'next': 'MI3 về novel combinations, MR4 về reliability và OD3 về query '
                                        'design.',
                                'learn': ['Tính union coverage và covariance từ correctness vectors.',
                                          'Phân biệt oracle selection, majority voting và student '
                                          'generation.',
                                          'Tính fixed-prefix disagreement floors và đọc cost/transfer '
                                          'protocol.'],
                                'lab': 'teacher_complementarity.py',
                                'refs': [('Dietterich · Ensemble Methods in Machine Learning, accuracy and '
                                          'error diversity',
                                          'https://web.engr.oregonstate.edu/~tgd/publications/mcs-ensembles.pdf'),
                                         ('Ma et al. · MOPD, routing/pipeline/objectives',
                                          'https://arxiv.org/html/2606.30406v1'),
                                         ('Sun et al. · TrustMOPD, state-dependent reliability allocation',
                                          'https://arxiv.org/html/2609.23697v1')],
                                'summary': ['Marginal accuracy chưa xác định error overlap hay oracle '
                                            'coverage.',
                                            'Oracle trên frozen teacher outputs không là universal student '
                                            'ceiling hoặc deployable router.',
                                            'Positive weighted-KL floor có thể là disagreement constant, '
                                            'không là capacity error.'],
                                'studio': ['Giải thích vì sao một teacher4/8 có thể bổ sung coverage hơn một '
                                           'teacher6/8.',
                                           'Tính A/B/C accuracy, AC covariance và majority result trong bảng '
                                           'tám problems.',
                                           'Thiết kế pool-selection study giữ budget, oracle access, '
                                           'query-audit cost và held-out transfer rõ ràng.'],
                                'quiz': [{'q': 'A/B cùng đúng1–6; C đúng1,2,7,8. Oracle coverage AB vàAC?',
                                          'opts': ['1 và1', '.75 và1', '.75 và.75', '.5 và.75'],
                                          'a': 1,
                                          'exp': 'AB cùng missing7/8, còn C bổ sung đúng hai cases ấy.'},
                                         {'q': 'AC overlap2/8, pA=.75,pC=.5. Correctness covariance?',
                                          'opts': ['0', '.125', '.25', '−.125'],
                                          'a': 3,
                                          'exp': '2/8−(.75×.5)=−.125.'},
                                         {'q': 'Trong binary fixture A vàB predictions giống nhau. Majority '
                                               'ABC đạt?',
                                          'opts': ['6/8', '8/8', '4/8', 'Không phụ thuộc predictions'],
                                          'a': 0,
                                          'exp': 'Hai identical votes A/B lấn C; majority không là oracle.'},
                                         {'q': 'Teacher-output oracle upper-bound gì?',
                                          'opts': ['Mọi student model',
                                                   'Mọi MOPD objective',
                                                   'Chọn among supplied outputs trong đúng fixed '
                                                   'pool/protocol',
                                                   'Mọi future tasks'],
                                          'a': 2,
                                          'exp': 'Student có thể generate outputs khác; oracle rule cũng có '
                                                 'thể dùng unavailable ground truth.'},
                                         {'q': 'q1=(.9,.1),q2=(.1,.9), p=(.5,.5). Positive mean KL floor có '
                                               'tự chứng minh thiếu capacity?',
                                          'opts': ['Có',
                                                   'Không; đây có thể là disagreement constant',
                                                   'Chỉ cần thêm width',
                                                   'Luôn do optimizer'],
                                          'a': 1,
                                          'exp': 'Pooled target biểu diễn được, nhưng mean '
                                                 'individual-teacher losses vẫn positive.'},
                                         {'q': 'Teacher mới tăng oracle coverage có tự chứng minh compute '
                                               'efficiency?',
                                          'opts': ['Có',
                                                   'Chỉ cần nhiều teacher',
                                                   'Chỉ cần logits khác',
                                                   'Không; còn query/forward/verifier cost và transfer'],
                                          'a': 3,
                                          'exp': 'Marginal gain cần đúng budget và actual student '
                                                 'evaluation.'}]},
 'mi-conditioning-composition': {'num': 'MI3',
                                 'short': 'MOPD · Conditioning & Composition',
                                 'title': 'Từ Integration tới Composition: Observable Routing, Hidden '
                                          'Context & Coverage của Kỹ năng Kết hợp',
                                 'lede': 'Biết student nhìn thấy gì và training loss ràng buộc vùng nào '
                                         'trước khi suy khả năng phối hợp nhiều kỹ năng.',
                                 'pre': 'Chương6, KD5, conditional probability và OD2.',
                                 'next': 'MR8/MR9 và các joint-task evaluation projects.',
                                 'learn': ['Phân biệt hidden-route conflict với optimization khi tag đã '
                                           'visible.',
                                           'Tính joint-success bounds trên đúng population.',
                                           'Dựng two-rule fixture có zero training KL nhưng khác novel '
                                           'combinations.'],
                                 'lab': 'conditioning_coverage.py',
                                 'refs': [('Lake & Baroni · Compositional generalization and SCAN',
                                           'https://arxiv.org/abs/1711.00350'),
                                          ('Ma et al. · MOPD, routing/pipeline/objectives',
                                           'https://arxiv.org/html/2606.30406v1'),
                                          ('Sun et al. · TrustMOPD, state-dependent reliability allocation',
                                           'https://arxiv.org/html/2609.23697v1')],
                                 'summary': ['Router/teacher information không tự là student conditioning ở '
                                             'deployment.',
                                             'Single-skill success chưa xác nhận conjunction trên joint-task '
                                             'population.',
                                             'On-policy prefixes trên prompts đã lấy chưa tự phủ mọi novel '
                                             'prompt combination.'],
                                 'studio': ['Giải thích vì sao domain tag dùng chọn teacher chưa chắc giúp '
                                            'student phân biệt targets.',
                                            'Dựng p_first/p_second trên bốn bit contexts và tính training KL '
                                            'cùng held-out predictions.',
                                            'Thiết kế evaluation matrix gồm single skills, familiar/held-out '
                                            'combinations và recovery với đúng deployment information.'],
                                 'quiz': [{'q': 'Cùng visible x, hidden routes qA(Y=1)=.9,qB=.1 equal '
                                                'weights. Untagged forward optimum?',
                                           'opts': ['.9', '.1', '.5', 'Không cần conditioning'],
                                           'a': 2,
                                           'exp': 'Một conditional tại x phải compromise thành arithmetic '
                                                  'mixture.'},
                                          {'q': 'Hai students khớp ở00/11 có bắt buộc khớp ở10/01?',
                                           'opts': ['Không; training support chưa xác định off-diagonal rule',
                                                    'Có',
                                                    'Chỉ cần zero training KL',
                                                    'Chỉ cần nhiều teacher'],
                                           'a': 0,
                                           'exp': 'p_first=.1+.8u và p_second=.1+.8v là counterexample.'},
                                          {'q': 'P(A)=P(B)=.9 trên cùng joint-task population. Joint success '
                                                'bounds?',
                                           'opts': ['[.81,.81]', '[0,1]', '[.9,1]', '[.8,.9]'],
                                           'a': 3,
                                           'exp': 'Fréchet lower max(0,.9+.9−1)=.8, upper min=.9; .81 cần '
                                                  'independence.'},
                                          {'q': 'Hai accuracies .9 từ hai datasets riêng cho phép nhân để '
                                                'suy joint-task score?',
                                           'opts': ['Luôn được',
                                                    'Chưa; không phải marginals trên cùng joint population',
                                                    'Chỉ cần cùng model',
                                                    'Chỉ cần cùng seed'],
                                           'a': 1,
                                           'exp': 'Phải định nghĩa same-example conjunction và protocol '
                                                  'trước.'},
                                          {'q': 'Student rollouts chỉ trên prompts00/11 tự bảo đảm coverage '
                                                'prompts10/01?',
                                           'opts': ['Có',
                                                    'Chỉ cần response dài',
                                                    'Không; prompt và prefix coverage là hai axes',
                                                    'Chỉ cần top-k'],
                                           'a': 2,
                                           'exp': 'New recovery prefixes ở old prompts chưa xác nhận novel '
                                                  'prompt combinations.'},
                                          {'q': 'Oracle route tag chỉ có trong evaluation nhưng deployment '
                                                'thiếu tag. Nên diễn giải thế nào?',
                                           'opts': ['Privileged-information baseline riêng',
                                                    'Actual deployment performance',
                                                    'Proof không cần tag',
                                                    'Proof capacity đủ cho mọi task'],
                                           'a': 0,
                                           'exp': 'Input contract đã đổi; tag không tự có ở actual '
                                                  'deployment.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("MOPD integration lesson metadata differs from the prose IDs")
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
        "Sau [Chương6 · MOPD](lesson:mopd), đọc [MI1](lesson:mi-objectives) về objectives/Pareto, "
        "[MI2](lesson:mi-teacher-complementarity) về teacher complementarity, rồi "
        "[MI3](lesson:mi-conditioning-composition) về conditioning và skill composition."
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
            raise ValueError(f"Stale MOPD integration audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == "quiz"),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["mopd"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate MOPD integration audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_six_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale MOPD integration diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_SIX_MOPD = " + payload + ";\n" + r"""{
  const data = CHAPTER_SIX_MOPD;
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
      throw new Error('Stale MOPD integration audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing MOPD integration audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === 'quiz');
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'mopd');
  if (anchor < 0) throw new Error('Missing MOPD integration insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate MOPD integration audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
