"""Chapter 11 Synthesis authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_eleven_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_eleven_v5"
MARKER = "/* Chapter 11 Synthesis foundations audit */"
GROUP = "Chương 11 · Tổng hợp và kiểm chứng evidence"
LESSON_META = {'sy-retention-evidence': {'num': 'SY1',
                           'short': 'Synthesis · Retention Evidence',
                           'title': 'Bằng chứng Cải thiện và Giữ Năng lực: Estimands, Noninferiority, '
                                    'Equivalence, Margins & Uncertainty',
                           'lede': 'Viết claim cần chứng minh trước khi diễn giải một gap hoặc dùng “không '
                                   'significant” như chứng nhận retention.',
                           'pre': 'Chương11, MC1/CS2, MI1 và MR8/MR9.',
                           'next': 'SY2, MR10 và D5.',
                           'learn': ['Phân biệt fixed-benchmark, future-prompt và training-procedure '
                                     'estimands/units.',
                                     'Đọc superiority, practical improvement, noninferiority và equivalence '
                                     'theo margins.',
                                     'Tính simultaneous lower bounds và planning formula trong known-Normal '
                                     'model, giữ assumptions và global-claim scope.'],
                           'lab': 'retention_bounds.py',
                           'refs': [('Lakens · Equivalence tests, TOST and prespecified bounds',
                                     'https://doi.org/10.1177/1948550617697177'),
                                    ('NIST · Bonferroni simultaneous confidence coverage',
                                     'https://itl.nist.gov/div898/handbook/prc/section4/prc473.htm')],
                           'summary': ['Point gain hoặc no significant difference chưa là '
                                       'preservation/equivalence evidence.',
                                       'Margins, uncertainty units và comparator/population phải đặt rõ; '
                                       'failed criterion có thể là inconclusive.',
                                       'Simultaneous bounds và một preplanned all-pass test là different '
                                       'inferential targets; Normal fixtures không tự áp cho mọi benchmark.'],
                           'studio': ['Giải thích small statistically detectable decline có thể noninferior '
                                      'theo tolerance và vì sao estimate0 với wideSE chưa đủ.',
                                      'Tính three-domain lower bounds với z≈2.128, averagegain.6 và '
                                      'independent-unit planning≈99 dưới giả định đã cho.',
                                      'Lập retention card có estimand, paired/cluster units, margins, '
                                      'simultaneous/all-pass scope, selection history và unmeasured '
                                      'capabilities.'],
                           'quiz': [{'q': 'Với higher-is-better và tolerated lossδ>0, lower-bound rule '
                                          'noninferiority là gì?',
                                     'opts': ['L>0 luôn',
                                              'L>−δ theo valid bound protocol',
                                              'Mean>−δ là đủ',
                                              'Không rejectΔ=0 là đủ'],
                                     'a': 1,
                                     'exp': 'Retention threshold khác superiority; lower-bound evidence cần '
                                            'margin và uncertainty đúng design.'},
                                    {'q': 'Estimate0 với wide uncertainty có chứng minh equivalence?',
                                     'opts': ['Có',
                                              'Chỉ cần nhiều tokens',
                                              'Không; có thể inconclusive vì low information/power',
                                              'Có nếu benchmark nhỏ'],
                                     'a': 2,
                                     'exp': 'Fail-to-reject zero chưa loại practical loss/gain; equivalence '
                                            'cần bounds và two-sided question.'},
                                    {'q': 'Estimate−.5,knownSE.2,one-sided95%L≈−.829,δ1: đọc đúng?',
                                     'opts': ['Chắc chắn equality',
                                              'Không thể pass vì meanâm',
                                              'Chứng minh mọi capabilitygiữ',
                                              'Pass noninferiority theo margin, vẫn có thể có statistically '
                                              'detectable small decline'],
                                     'a': 3,
                                     'exp': 'Practical tolerance không là no-harm/equality guarantee; '
                                            'two-sided95%CI ở dưới0 trong toy.'},
                                    {'q': 'Bounds(1.042,−1.677,−2.354),margins2: toàn retentionvector đã '
                                          'pass?',
                                     'opts': ['Chưa; IF inconclusive theo rule này',
                                              'Đã pass vì average+.6',
                                              'IF chắc chắn giảm hơn2',
                                              'Chỉ cần pointmeanspositive'],
                                     'a': 0,
                                     'exp': 'Lower bound chưa vượt−2 không chứng minh true decline vượt2; nó '
                                            'chưa đủ evidence để pass.'},
                                    {'q': 'Trong symmetric continuous Normal TOST setup,α.05 tương ứng '
                                          'centralCI nào nằm trong equivalence bounds?',
                                     'opts': ['95%posterior probability',
                                              '90%two-sidedCI theo matching one-sided tests',
                                              '99%mọitrườnghợp',
                                              'Bất kỳCI'],
                                     'a': 1,
                                     'exp': 'Hai one-sided level.05 tests tương ứng central90% interval '
                                            'trong setup này, không là posterior statement.'},
                                    {'q': '99promptpairs có tự thay99training runs khi claim procedure-level '
                                          'variance?',
                                     'opts': ['Có',
                                              'Chỉ cần cùng model',
                                              'Không; units/variance layers khác',
                                              'Có nếu cùng seed'],
                                     'a': 2,
                                     'exp': 'Prompt sampling và training stochasticity cần design/inference '
                                            'riêng; token counts chưa tạo independent runs.'}]},
 'sy-selection-validity': {'num': 'SY2',
                           'short': 'Synthesis · Selection Validity',
                           'title': 'Đánh giá Sau Lựa chọn: Winner’s Curse, Holdout Reuse, Multiple '
                                    'Comparisons, Stopping & Search Budgets',
                           'lede': 'Giữ nguyên selection history để best score không bị nhầm thành '
                                   'independent confirmation của phương pháp.',
                           'pre': 'Chương11, CS1/CS2, MR9 và NE1; SY1 cho claim/margin scope.',
                           'next': 'MR10/D5 để viết exploratory/confirmatory artifacts.',
                           'learn': ['Dẫn xuất expected selected maximum và all-null false-positive '
                                     'probability trong exact toys.',
                                     'Phân biệt fixed-family error control với adaptive validity, validation '
                                     'với untouched confirmation.',
                                     'Ghi nested-selection/stopping/search-cost contracts theo đúng research '
                                     'question.'],
                           'lab': 'selection_multiplicity.py',
                           'refs': [('NIST · Bonferroni simultaneous confidence coverage',
                                     'https://itl.nist.gov/div898/handbook/prc/section4/prc473.htm'),
                                    ('Dwork et al. · Generalization in adaptive data analysis and holdout '
                                     'reuse',
                                     'https://proceedings.neurips.cc/paper_files/paper/2015/hash/bad5f33780c42f2588878a9d07405083-Abstract.html')],
                           'summary': ['Selection bằng validation hữu ích nhưng selected validation estimate '
                                       'chưa là fresh final evidence.',
                                       'Bonferroni cần valid components/family scope; không sửa wrong SE, '
                                       'contamination hoặc unrestricted adaptivity.',
                                       'Exploration, independent confirmation, repeated peeking và campaign '
                                       'cost phải được report theo actual history.'],
                           'studio': ['Giải thích no gradient qua test chưa làm test independent với recipe '
                                      'decisions.',
                                      'Tính Emax58.75 cho4equal-quality candidates và1−.95^20≈.6415; đọc '
                                      'union-bound scope khi dependence thay đổi.',
                                      'Thiết kế search/confirmation ledger có splits, candidate/metric '
                                      'family, stopping rule, failed runs, independent units và total '
                                      'campaign cost.'],
                           'quiz': [{'q': '4candidates đều truequality50,independent estimates40/60each. '
                                          'Edisplayedmax?',
                                     'opts': ['50', '58.75', '60luôn', '55'],
                                     'a': 1,
                                     'exp': '60−20×2^(−4)=58.75; true candidate quality vẫn50 trong toy.'},
                                    {'q': '20independent all-null tests với exact typeI.05each: P(any '
                                          'rejection)?',
                                     'opts': ['.05', '1', '1−.95^20≈.6415', '.05/20'],
                                     'a': 2,
                                     'exp': 'Product formula cần independence; single-test rate chưa là '
                                            'whole-family rate.'},
                                    {'q': 'Bonferroni union-bound error control cần gì?',
                                     'opts': ['Independentdomainsluôn',
                                              'Chỉ cần pvalue nhỏ',
                                              'Chỉ cần cùngnumbertests',
                                              'Fixed stated family và valid component error bounds; không '
                                              'cần independence'],
                                     'a': 3,
                                     'exp': 'Nếu SE/p-values hoặc adaptive hypotheses invalid, chiaα không '
                                            'tự repair validity.'},
                                    {'q': 'Dùng finaltest lặp để đổi recipe thì tập ấy đóng vai trò nào?',
                                     'opts': ['Development/selection evidence cho vòng ấy',
                                              'Untouched confirmationluôn',
                                              'Không ảnh hưởng vì no gradient',
                                              'Chỉ là cache'],
                                     'a': 0,
                                     'exp': 'Tên file hoặc tắt gradients không loại data-dependent '
                                            'selection.'},
                                    {'q': 'Repeated fixed-sample95%CIs rồi stopfirstpositive có tự giữ '
                                          'advertised coverage?',
                                     'opts': ['Có',
                                              'Chưa; stopping/selection cần inference contract riêng',
                                              'Chỉ cần thêm persistence2hits',
                                              'Có nếu same seed'],
                                     'a': 1,
                                     'exp': 'Fixed-time validity không tự thành sequential validity; '
                                            'validation stopping/fresh confirmation có scopes riêng.'},
                                    {'q': 'Selected run costC có tự là whole search cost?',
                                     'opts': ['Có',
                                              'Chỉ cần winningseed',
                                              'Không; trials, teacher/evaluator work và failures còn tính '
                                              'theo campaign scope',
                                              'Có nếu reportbestscore'],
                                     'a': 2,
                                     'exp': 'Marginal chosen-run/deployment cost khác campaign cost và '
                                            'shared-cost allocation.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("Synthesis lesson metadata differs from the prose IDs")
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
        "Kết chuỗi Chương1–11 bằng [Tổng kết](lesson:summary), rồi đọc "
        "[SY1](lesson:sy-retention-evidence) về improvement/retention claims và "
        "[SY2](lesson:sy-selection-validity) về selection/confirmation. MR10 và D5 là capstone tiếp theo."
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
            raise ValueError(f"Stale Synthesis audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        target = "code" if key == "summary" else ("summary" if any(b["t"] == "summary" for b in lesson["blocks"]) else "quiz")
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == target), len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["summary"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate Synthesis audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_eleven_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale Synthesis diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_ELEVEN_SYNTHESIS = " + payload + ";\n" + r"""{
  const data = CHAPTER_ELEVEN_SYNTHESIS;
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
      throw new Error('Stale Synthesis audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing Synthesis audit lesson: ' + id);
    const target = id === 'summary' ? 'code' : (lesson.blocks.some(block => block.t === 'summary') ? 'summary' : 'quiz');
    const quizIndex = lesson.blocks.findIndex(block => block.t === target);
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'summary');
  if (anchor < 0) throw new Error('Missing Synthesis insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate Synthesis audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
