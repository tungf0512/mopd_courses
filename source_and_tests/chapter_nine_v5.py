"""Chapter 9 DeepSeek authoring transform; educational labs are embedded as text."""

from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, read_sections

DATA_DIR = REPO_ROOT / "curriculum_data/chapter_nine_v5"
LAB_DIR = REPO_ROOT / "labs/chapter_nine_v5"
MARKER = "/* Chapter 9 DeepSeek foundations audit */"
GROUP = "Chương 9 · DeepSeek, memory và recovery"
LESSON_META = {'ds-full-vocab': {'num': 'DS1',
                   'short': 'DeepSeek · Full-Vocabulary Memory',
                   'title': 'Full-Vocabulary OPD trong Bộ nhớ Hữu hạn: Hidden Cache, Tiled KL, Recomputation '
                            '& Teacher Locality',
                   'lede': 'Giữ đủ vocabulary expectation trong khi phân tích đúng những tensors, versions '
                           'và chi phí thực sự phải tồn tại.',
                   'pre': 'Chương9, KD2/KD4, KL1/KL3 và S1/S3.',
                   'next': 'DS2, OP3/PG5 và NE1/NE2.',
                   'learn': ['Tách exact local action sum khỏi outer prefix randomness và sparse objective.',
                             'Dẫn xuất stable tiled KL reduction từ logit normalizers.',
                             'Tính hidden/logits/head payload và chỉ ra cache, backward, reorder/update '
                             'contracts.'],
                   'lab': 'tiled_kl_accounting.py',
                   'refs': [('DeepSeek-V4 v1 · §5.1.2 / §5.2', 'https://arxiv.org/html/2606.19348v1'),
                            ('FlashAttention v2 · IO-aware exact computation, background',
                             'https://arxiv.org/abs/2205.14135v2')],
                   'summary': ['Full action sum không đòi persistent full-logit buffer, nhưng vẫn cần mọi '
                               'vocabulary contributions.',
                               'Hidden/head versions, tensor boundary và precision quyết định reconstruction '
                               'có đúng hay không.',
                               'Tiling/recompute/grouping đổi memory/IO; không tự giảm mọi noise, peak '
                               'memory hoặc cost theo cùng tỷ lệ.'],
                   'studio': ['Giải thích vì sao full-vocabulary local KL vẫn có outer sampling noise và '
                              'teacher errors.',
                              'Tính 2GiB/64MiB/1GiB, cache ratio32 và merge hai tiles dùng offsets khác '
                              'nhau.',
                              'Thiết kế memory lifetime/head-dispatch card giữ snapshot, global denominator, '
                              'inverse permutation và backward contract.'],
                   'quiz': [{'q': 'N8192,d4096,V131072,b2: logits/hidden/head payload?',
                             'opts': ['64MiB/2GiB/1GiB', '2GiB/64MiB/1GiB', '2GiB/1GiB/64MiB', 'Tất cả64MiB'],
                             'a': 1,
                             'exp': 'NVb=2GiB,Ndb=64MiB,dVb=1GiB; chưa là total peak memory.'},
                            {'q': 'Hai tiles có offsets m1,m2: merge scaled sums thế nào?',
                             'opts': ['Cộng s1+s2 luôn',
                                      'Chỉ lấy max(s1,s2)',
                                      'Rescale từng sum bằng exp(mj−max(m1,m2)) rồi cộng',
                                      'Bỏ tile có max nhỏ'],
                             'a': 2,
                             'exp': 'Các exponentials đang dùng different reference maxima; weighted '
                                    'numerator cũng cần cùng rescaling.'},
                            {'q': 'Full-vocabulary local sum có xóa prefix sampling noise?',
                             'opts': ['Có',
                                      'Chỉ cần cùng teacher',
                                      'Có nếuV lớn',
                                      'Không; chỉ loại action sampling tầng đã sum'],
                             'a': 3,
                             'exp': 'Exact vocabulary enumeration khác expectation trên mọi '
                                    'prompt/trajectory.'},
                            {'q': 'Teacher hiddenA + headB cùng shape có đủ reconstruction đúng?',
                             'opts': ['Chưa; phải khớp function/version và tensor boundary',
                                      'Có',
                                      'Chỉ cần cùngd',
                                      'Chỉ cần cùng dtype'],
                             'a': 0,
                             'exp': 'Norm/adapters/vocab ordering/scales/conditioning còn là dependencies.'},
                            {'q': 'A/B/A/C/B/C,1residenthead,emptycache: grouped A/A/B/B/C/C đổi loads?',
                             'opts': ['3→6', '6→3 dưới assumptions', '6→0', 'Không thể group'],
                             'a': 1,
                             'exp': 'Đây là transfer count toy; không tự là speedup2 lần.'},
                            {'q': 'Reorder cùng batch có giữ mathematical objective khi nào?',
                             'opts': ['Luôn',
                                      'Chỉ cần cùng teacher IDs',
                                      'Same weights/targets/denominator, accumulate rồi update một lần',
                                      'Update sau mỗi teacher group bất kỳ'],
                             'a': 2,
                             'exp': 'Actual optimizer updates/nonlinear states và floating-point reduction '
                                    'order cần được ghi riêng.'}]},
 'ds-recovery': {'num': 'DS2',
                 'short': 'DeepSeek · Recovery Correctness',
                 'title': 'Phục hồi RL/OPD Đúng Trạng thái: Failure-Conditioned Sampling, Token WAL, RNG, '
                          'Tool Effects & Commit Boundaries',
                 'lede': 'Phân biệt giữ prefix, giữ distribution và exact replay trước khi thiết kế retry '
                         'hoặc gọi một hệ thống fault-tolerant.',
                 'pre': 'Chương9, SD8, KV3, TM1/TM2 và NE2.',
                 'next': 'FW3, OP3, A5/A6 và MR9.',
                 'learn': ['Suy accepted-restart law và constant-acceptance counterexample.',
                           'Chỉ ra state/durability boundaries cần cho prefix và seeded continuation.',
                           'Tách sandbox fast-forward, external idempotency và optimizer/data-consumption '
                           'recovery.'],
                 'lab': 'recovery_state_machine.py',
                 'refs': [('DeepSeek-V4 v1 · §5.1.2 / §5.2', 'https://arxiv.org/html/2606.19348v1'),
                          ('PostgreSQL18 · Write-Ahead Logging',
                           'https://www.postgresql.org/docs/18/wal-intro.html'),
                          ('AWS Builders’ Library · Making retries safe with idempotent APIs',
                           'https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/')],
                 'summary': ['Accepted law phụ thuộc inclusion/acceptance policy, không chỉ việc random '
                             'tokens có đổi hay không.',
                             'WAL/cache/RNG/model/decoder offsets cần consistent recovery point; exact trace '
                             'khác đúng conditional law.',
                             'Token log chưa bảo đảm exactly-once tool effects hoặc optimizer consumption; '
                             'cần explicit server/checkpoint contracts.'],
                 'studio': ['Giải thích vì sao fresh draws có thể đúng law còn same seed chưa bảo đảm same '
                            'trajectory.',
                            'Dẫn xuất short mass1/(1+.8^4), mean3.1623 và phân tích durablelog3/cache5 '
                            'mismatch.',
                            'Thiết kế recovery card cho agent có lost reply sau remote commit, sandbox '
                            'state, consumed update cursor và unfinished jobs.'],
                 'quiz': [{'q': 'Original lengths2/6 mass.5/.5,survival.8^L. Accepted short mass?',
                           'opts': ['.5', '1/(1+.8^4)≈.7094', '.8^6', '1'],
                           'a': 1,
                           'exp': 'Normalize .5×.8^2 và .5×.8^6; selection nghiêng về short trong fixture.'},
                          {'q': 'Nếu acceptance probability cùng constant dương cho mọi trajectory?',
                           'opts': ['Luôn length bias',
                                    'Law thành uniform',
                                    'Accepted law giữP dưới independent-attempt model',
                                    'Không có denominator'],
                           'a': 2,
                           'exp': 'Hằng số triệt tiêu khi normalize; fresh independent resampling chưa tự '
                                  'gây bias.'},
                          {'q': 'Durable log qua3,KV snapshot qua5. Cách nào hợp lệ để tiếp tục?',
                           'opts': ['Append lại4/5 vào samecache',
                                    'Lấy maxoffset5',
                                    'Gán lại cache length3 là đủ',
                                    'Chọn consistent state hoặc rebuild từ durable prefix'],
                           'a': 3,
                           'exp': 'Tensors chứa prefix khác không được sửa chỉ bằng đổi metadata hoặc '
                                  'double-apply suffix.'},
                          {'q': 'Remote increment đã commit,reply mất. Retry cần gì để tránh extra effect?',
                           'opts': ['Idempotency/dedup gắn đúng operationID/effect hoặc reconciliation '
                                    'contract',
                                    'Chỉ token WAL',
                                    'Chỉ đổi client seed',
                                    'Luôn chạy lại lệnh'],
                           'a': 0,
                           'exp': 'Client timeout không tự cho biết remote commit đã xảy ra hay chưa.'},
                          {'q': 'Sandbox mới rỗng nhưng replay text “file created” có tái tạo file?',
                           'opts': ['Có',
                                    'Không; cần state snapshot/rebuild semantics',
                                    'Chỉ cần same teacher',
                                    'Chỉ cần token IDs'],
                           'a': 1,
                           'exp': 'Transcript fast-forward khác reconstruct filesystem/process state.'},
                          {'q': 'Weights sau updatek lưu rồi nhưng data cursor chưa commit. Requeue batch có '
                                'rủi ro?',
                           'opts': ['Không có',
                                    'Chỉ đổi tokenizer',
                                    'Unintended repeated consumption/update nếu recovery point không '
                                    'consistent',
                                    'Tự động đúng nhờ same response'],
                           'a': 2,
                           'exp': 'Trainer/optimizer/scaler/RNG/cursor cần checkpoint manifest và '
                                  'consumption identities theo recipe.'}]}}

def curriculum_data():
    sections = read_sections("lessons.md", directory=DATA_DIR)
    if sections.keys() != LESSON_META.keys():
        raise ValueError("DeepSeek lesson metadata differs from the prose IDs")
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
        "Sau [Chương9 · DeepSeek](lesson:deepseek), đọc [DS1](lesson:ds-full-vocab) "
        "về hidden cache, tiled KL và teacher locality; [DS2](lesson:ds-recovery) về "
        "failure selection, WAL/RNG, sandbox state và tool/trainer commit boundaries."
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
            raise ValueError(f"Stale DeepSeek audit edit: {change['lesson_id']} {change['path']}")
        parent[key] = change["new"]
    for key, blocks in data["expansions"].items():
        lesson = lookup[key]
        index = next((i for i, block in enumerate(lesson["blocks"]) if block["t"] == ("summary" if key == "deepseek" else "quiz")),
                     len(lesson["blocks"]))
        lesson["blocks"][index:index] = blocks
        _index_added_headings(lesson)
    index = output.index(lookup["deepseek"]) + 1
    for lesson in data["new_lessons"]:
        if lesson["id"] in lookup:
            raise ValueError(f"Duplicate DeepSeek audit lesson: {lesson['id']}")
        _index_added_headings(lesson)
    output[index:index] = data["new_lessons"]
    return output


def chapter_nine_html(html):
    if MARKER in html:
        return html
    if html.count(ANCHOR) != 1:
        raise ValueError("Expected one progress registration anchor")
    static_changes = json.loads((DATA_DIR / "html_corrections.json").read_text(encoding="utf-8"))
    for change in static_changes:
        if html.count(change["old"]) != 1:
            raise ValueError("Stale DeepSeek diagram label")
        html = html.replace(change["old"], change["new"], 1)
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace("</", "<\\/")
    script = MARKER + "\nconst CHAPTER_NINE_DEEPSEEK = " + payload + ";\n" + r"""{
  const data = CHAPTER_NINE_DEEPSEEK;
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
      throw new Error('Stale DeepSeek audit edit: ' + change.lesson_id + ' / ' + change.path.join('.'));
    parent[key] = change.new;
  }
  for (const [id, blocks] of Object.entries(data.expansions)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Missing DeepSeek audit lesson: ' + id);
    const quizIndex = lesson.blocks.findIndex(block => block.t === (id === 'deepseek' ? 'summary' : 'quiz'));
    lesson.blocks.splice(quizIndex < 0 ? lesson.blocks.length : quizIndex, 0, ...blocks);
    indexHeadings(lesson);
  }
  const anchor = LESSONS.findIndex(lesson => lesson.id === 'deepseek');
  if (anchor < 0) throw new Error('Missing DeepSeek insertion anchor');
  for (const lesson of data.new_lessons) {
    if (lookup.has(lesson.id)) throw new Error('Duplicate DeepSeek audit lesson: ' + lesson.id);
    lookup.set(lesson.id, lesson);
    indexHeadings(lesson);
  }
  LESSONS.splice(anchor + 1, 0, ...data.new_lessons);
}

"""
    return html.replace(ANCHOR, script + ANCHOR, 1)
