"""Chapter 7 case studies authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_seven_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_seven_v5"
MARKER = "/* Chapter 7 case studies foundations audit */"
GROUP = "Chương 7 · MiMo/GLM và phương pháp đọc evidence"
LESSON_META = {'cs-ablation-design': {'num': 'CS1',
                        'short': 'Case Studies · Ablations & Interaction',
                        'title': 'Từ Case Study tới Component Effect: Factorial Ablations, Interaction, '
                                 'Budgets & Replication',
                        'lede': 'Viết rõ comparison đang ước lượng gì trước khi dùng hai recipes khác nhau '
                                'để giải thích tác dụng một component.',
                        'pre': 'Chương7, MR9/MR10; MI1 và MC1 đọc theo phần cần dùng.',
                        'next': 'CS2 về benchmark evidence và MR10 về research design.',
                        'learn': ['Tính conditional effects và interaction của factorial2×2 với coding rõ.',
                                  'Phân biệt three-arm contrasts với missing fourth cell.',
                                  'Chọn budget estimand và tách fixed-replay/local với full on-policy '
                                  'experiment.'],
                        'lab': 'factorial_ablation.py',
                        'refs': [('NIST · Full factorial design definitions',
                                  'https://www.itl.nist.gov/div898/handbook/pri/section3/pri333.htm'),
                                 ('NIST · Effects, coding and replication limits',
                                  'https://www.itl.nist.gov/div898/handbook/pri/section6/pri615.htm'),
                                 ('MiMo-V2-Flash v2 · §4.4, Figure6 and Table7',
                                  'https://arxiv.org/html/2601.02780v2'),
                                 ('GLM-5 v1 · §3.2/§3.5 stage-specific contracts',
                                  'https://arxiv.org/html/2602.15763v1')],
                        'summary': ['Cross-report difference chưa isolate component effect.',
                                    'Interaction phụ thuộc outcome scale và cell definitions, chưa là '
                                    'gradient/mechanism guarantee.',
                                    'Replication unit, budget và adaptive data collection quyết định '
                                    'evidence có nghĩa gì.'],
                        'studio': ['Giải thích vì sao ORM có thể có hai conditional effects trong cùng một '
                                   'factorial.',
                                   'Tính effects4/7 và interaction3 từ four synthetic means50/58/54/65.',
                                   'Thiết kế OPD×ORM ablation có cell00, cost axes, independent runs và một '
                                   'mechanism claim có thể bác bỏ.'],
                        'quiz': [{'q': 'Y00=50,Y10=58,Y01=54,Y11=65. ORM effect khi đã có OPD?',
                                  'opts': ['4', '7', '8', '15'],
                                  'a': 1,
                                  'exp': 'Y11−Y10=7; không OPD thì Y01−Y00=4.'},
                                 {'q': 'Interaction theo convention I=Y11−Y10−Y01+Y00 bằng gì?',
                                  'opts': ['0', '7', '15', '3'],
                                  'a': 3,
                                  'exp': '65−58−54+50=3 điểm trên outcome scale đã chọn.'},
                                 {'q': 'Chỉ có cells01/10/11 có tính đầy đủ interaction đó không?',
                                  'opts': ['Chưa nếu thiếu valid Y00',
                                           'Có từ win count',
                                           'Có nếu dùng cùng tên model',
                                           'Chỉ cần chọn base từ một table khác'],
                                  'a': 0,
                                  'exp': 'Cell00 cần cùng design/budget meaning; không tự mượn một score '
                                         'không comparable.'},
                                 {'q': 'Freeze trajectories để so một update và fresh on-policy training trả '
                                       'lời cùng question?',
                                  'opts': ['Luôn giống nhau',
                                           'Chỉ khác seed',
                                           'Không; local/fixed-replay và total recipe effects khác',
                                           'Chỉ cần same alpha'],
                                  'a': 2,
                                  'exp': 'Policy-dependent collection có thể là một phần của full recipe '
                                         'effect.'},
                                 {'q': 'Một run/cell và saturated four-parameter fit có tự cho run-level '
                                       'noise estimate?',
                                  'opts': ['Có',
                                           'Không; fit không tạo residual degrees of freedom',
                                           'Chỉ cần nhiều tokens',
                                           'Chỉ cần4cells'],
                                  'a': 1,
                                  'exp': 'Evaluation resampling còn là uncertainty tầng khác, không tạo thêm '
                                         'training replications.'},
                                 {'q': 'Same optimizer steps có giữ total compute bằng nhau giữa OPD và '
                                       'combined?',
                                  'opts': ['Có',
                                           'Chỉ cần cùng batchsize',
                                           'Chỉ cần same student',
                                           'Chưa; teacher/scorer/generated-token costs khác'],
                                  'a': 3,
                                  'exp': 'Chọn primary budget, báo các cost axes và data-exposure '
                                         'changes.'}]},
 'cs-benchmark-evidence': {'num': 'CS2',
                           'short': 'Case Studies · Reading Benchmark Tables',
                           'title': 'Đọc Bảng Benchmark Chính Xác: Comparators, Units, Pairing, Rounding & '
                                    'Winner Selection',
                           'lede': 'Tách điều bảng thực sự đo khỏi effect size, uncertainty và mechanism mà '
                                   'bảng chưa nhận dạng.',
                           'pre': 'Chương7, F1/MC1 và MR9.',
                           'next': 'CS1, MR4 và protocols chọn teacher/checkpoint.',
                           'learn': ['Tách before/after gain, best-teacher gap, percentage points và '
                                     'relative error reduction.',
                                     'Tính paired SE từ discordant counts và đọc exact-test scope.',
                                     'Giải thích winner selection, rounding và descriptive win counts.'],
                           'lab': 'benchmark_evidence.py',
                           'refs': [('MiMo-V2-Flash v2 · §4.4, Figure6 and Table7',
                                     'https://arxiv.org/html/2601.02780v2'),
                                    ('Dietterich · Comparing classifiers, abstract and paired-test context',
                                     'https://pubmed.ncbi.nlm.nih.gov/9744903/')],
                           'summary': ['Student gain so before khác gap tới best-teacher comparator.',
                                       'Aggregate rounded means không xác định paired uncertainty hoặc '
                                       'training variance.',
                                       'Best label/win count chưa nhận dạng routing choice, teaching utility '
                                       'hoặc calibration mechanism.'],
                           'studio': ['Giải thích AIME gain4.8 và teacher gap.2 có thể cùng đúng trên một '
                                      'row.',
                                      'Tính SE của hai100-problem tables, exact discordance tail.125 và '
                                      'expected noisy max55.',
                                      'Lập evidence card cho Table7 có source version, comparator, missing '
                                      'data và protocol chọn teacher.'],
                           'quiz': [{'q': 'AIME before89.3,teacher93.9,after94.1. Gain so before và gap tới '
                                          'teacher?',
                                     'opts': ['.2 và4.8', '4.8 và.2', '4.8 và4.8', '1 và1'],
                                     'a': 1,
                                     'exp': '94.1−89.3=4.8;94.1−93.9=.2 điểm.'},
                                    {'q': '93.9%→94.1% là gì?',
                                     'opts': ['.2 percentage points',
                                              '3.28 percentage points',
                                              '.2% relative error reduction',
                                              '21.3% success gain'],
                                     'a': 0,
                                     'exp': 'Relative success gain≈.213%; relative error reduction≈3.28% với '
                                            'đúng denominators.'},
                                    {'q': 'Hai pairs cùng teacher60/100,student64/100 nhưng '
                                          'fixes/regressions4/0 so20/16 có gì?',
                                     'opts': ['Mọi uncertainty giống nhau',
                                              'Không cần pairing',
                                              'Cùng mean gap nhưng paired variance khác',
                                              'Không có sample mean'],
                                     'a': 2,
                                     'exp': 'd_i² đếm discordant pairs, lần lượt4 và36.'},
                                    {'q': 'Two independent noisy estimates40/60, true quality đều50. '
                                          'Expected displayed max?',
                                     'opts': ['50', '60', '40', '55'],
                                     'a': 3,
                                     'exp': 'Bốn pairs equally likely có maxima40,60,60,60.'},
                                    {'q': 'Displayed rounding interval có phải confidence interval?',
                                     'opts': ['Có',
                                              'Không; nó mô tả precision hiển thị',
                                              'Chỉ với one decimal',
                                              'Chỉ khi score cao'],
                                     'a': 1,
                                     'exp': 'CI cần sampling/model assumptions cùng observations thích hợp.'},
                                    {'q': '8/12 benchmark wins có tự chứng minh ORM là causal reason hoặc '
                                          'teacher Self calibrated hơn?',
                                     'opts': ['Có',
                                              'Chỉ cần gains dương',
                                              'Không; descriptive rows chưa identify mechanisms',
                                              'Chỉ cần same report'],
                                     'a': 2,
                                     'exp': 'Cần ablations/calibration measurements và đúng comparison '
                                            'protocol.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("Case study lesson metadata differs from the prose IDs")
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
    expansions["mimo"].append({
        "t": "code", "title": "Hai advantages kéo ngược hướng: local derivative oracle",
        "lang": "Python · standard library",
        "prompt": "<p>Tính riêng matching gradient và raw outcome gradient ở fixed prefix, rồi thay α. Nêu những assumptions phải đổi nếu có group std, clipping hoặc mask.</p>",
        "solution": (LAB_DIR / "advantage_balance.py").read_text(encoding="utf-8"),
        "explain": "Finite analytic fixture có laws/reward đã cho; không phải hyperparameters hoặc measured outputs của MiMo/GLM và không chạy training."
    })
    expansions["roadmap"] = [{"t": "p", "x": inline(
        "Sau [Chương7 · MiMo/GLM](lesson:mimo), đọc [CS1](lesson:cs-ablation-design) "
        "về factorial ablations và [CS2](lesson:cs-benchmark-evidence) về benchmark evidence, "
        "rồi nối MR4/MR8/MR9/MR10 cho teacher transfer, recovery và nghiên cứu."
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
            raise ValueError(f"Stale Case study audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == ("summary" if key == "mimo" else "quiz")),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["mimo"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate Case study audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_seven_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale Case study diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_SEVEN_CASES = " + payload + ";\n" + r"""{
  const data = CHAPTER_SEVEN_CASES;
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
      throw new Error('Stale Case study audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing Case study audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === (id === 'mimo' ? 'summary' : 'quiz'));
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'mimo');
  if (anchor < 0) throw new Error('Missing Case study insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate Case study audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
