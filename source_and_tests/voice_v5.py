"""Final authoring stage: the reader-facing prose of every lesson, with KaTeX inline math.

Each lesson has one file, `curriculum_data/voice_v5/<lesson-id>.md`. It holds everything a
student reads. Machine blocks (code, animations, laboratories, display formulas, references,
correct answers) stay where earlier stages define them and appear here as numbered anchors.
The format is described in docs/VOICE_V5.md. `voice_tool.py` exports and checks the files.
"""
from html import escape, unescape
import json
import re

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR

DATA_DIR = REPO_ROOT / 'curriculum_data/voice_v5'
MARKER = '/* Course voice · prose and inline math */'
# `slow` re-explains the hardest step for a reader who got lost; `far` ties the idea to another field or lesson.
TEXT = {'h3', 'p', 'ul', 'ol', 'key', 'note', 'warn', 'analogy', 'slow', 'far'}
BOXES = {'key', 'note', 'warn', 'analogy', 'slow', 'far'}
# Editable fields of anchored blocks. Lists are written as `- item` lines.
FIELDS = {
    'meaning': ('why', 'learn', 'pre', 'next'), 'summary': ('items',), 'formula': ('cap',),
    'mathdeep': ('name', 'read', 'whole', 'intuition', 'origin'), 'code': ('title', 'prompt', 'explain'),
    'anim': ('lens',), 'conceptlab': ('lens',), 'gpulab': ('goal', 'expect', 'map'), 'cards2': ('cards',),
    'quiz': ('qs',), 'p': ('title',),  # a kept paragraph (styled pseudocode) may get a new bold title
}
LISTS = {'learn', 'items', 'read', 'map', 'cards'}
PAIRS = {'read': ('s', 'd'), 'map': None, 'cards': ('h', 'p')}
MATH = re.compile(r'\$\$.+?\$\$|\$[^$\n]+?\$')


# ---------- restricted Markdown -> HTML ----------
def inline(text):
    """Escape first, then allow links, code, bold, italics, highlight, line breaks and math."""
    held = []

    def hold(value):
        held.append(value)
        return f'\x00{len(held) - 1}\x00'

    value = re.sub(r'`([^`]+)`', lambda m: hold('<code>' + escape(m[1], quote=False) + '</code>'), text)
    value = MATH.sub(lambda m: hold(escape(m[0], quote=False)), value)
    value = escape(value, quote=False).replace('&lt;br&gt;', '<br>')

    def link(match):
        label, url = match.groups()
        url = unescape(url)
        if url.startswith('lesson:'):
            if not re.fullmatch(r'[a-z0-9-]+', url[7:]):
                raise ValueError('Invalid internal lesson ID: ' + url)
            return hold(f'<a href="#" onclick="goTo(LESSONS.findIndex(l=>l.id===\'{url[7:]}\'));return false">') + label + '</a>'
        if not url.startswith('https://'):
            raise ValueError('Only direct HTTPS and lesson links are supported: ' + url)
        return hold(f'<a href="{escape(url, quote=True)}" target="_blank" rel="noopener">') + label + '</a>'

    value = re.sub(r'\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)', link, value)
    value = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', value)
    value = re.sub(r'(?<![\w*])\*(?=[^\s*])([^*]*[^\s*])\*(?![\w*])', r'<i>\1</i>', value)
    value = re.sub(r'==(\S(?:.*?\S)?)==', r'<mark>\1</mark>', value)
    while '\x00' in value:
        value = re.sub('\x00(\\d+)\x00', lambda m: held[int(m[1])], value)
    return value


def markdown(html):
    """Inverse of `inline` for the markup that existing lessons use."""
    def link(match):
        lesson = re.search(r"l\.id==='([a-z0-9-]+)'", match[1])
        url = re.search(r'href="(https://[^"]+)"', match[1])
        if not lesson and not url:
            raise ValueError('Unsupported link: ' + match[0][:80])
        return f"[{match[2]}]({'lesson:' + lesson[1] if lesson else url[1]})"

    value = re.sub(r'<a ((?:[^>"]|"[^"]*")*)>(.*?)</a>', link, html, flags=re.S)
    for tag, mark in (('b', '**'), ('strong', '**'), ('i', '*'), ('em', '*'), ('code', '`'), ('mark', '==')):
        value = re.sub(rf'<{tag}>(.*?)</{tag}>', lambda m: mark + m[1] + mark, value, flags=re.S)
    value = re.sub(r'\s*\n\s*', ' ', value)
    return unescape(value).strip()


def paragraphs(text):
    return [' '.join(part.split()) for part in re.split(r'\n\s*\n', text.strip()) if part.strip()]


def is_raw(html):
    """Prose with tables or styled markup is kept untouched as an anchor."""
    return bool(re.search(r'<(?!/?(?:b|strong|i|em|code|mark|a|br|p)[ >])[a-zA-Z]|<code [^>]*style', MATH.sub(' ', html)))


# ---------- parsing ----------
def _fields(kind, lines):
    values, name = {}, None
    for line in lines:
        match = re.match(r'\.(\w+)(?:\s+(.*))?$', line)
        if match and match[1] in FIELDS[kind]:
            name = match[1]
            if name in values:
                raise ValueError(f'Repeated field .{name}')
            values[name] = [match[2] or '']
        elif name is None:
            if line.strip():
                raise ValueError(f'Text outside a field: {line[:60]}')
        else:
            values[name].append(line)
    return {key: '\n'.join(value).strip() for key, value in values.items()}


def _items(text):
    output = []
    for line in text.split('\n'):
        if line.startswith('- '):
            output.append(line[2:].strip())
        elif line.strip():
            if not output:
                raise ValueError(f'List item must start with "- ": {line[:60]}')
            output[-1] += ' ' + line.strip()
    return output


def _questions(text):
    output = []
    for chunk in re.split(r'(?m)^Q:', text)[1:]:
        question, *rest = re.split(r'(?m)^(?=[A-H]\)|\*[A-H]\)|>[A-H]\)|E:|S:)', chunk)
        # "S: 2.3" names the section to read again after a wrong answer.
        section = [r[2:].strip() for r in rest if r.startswith('S:')]
        # ">B) ..." answers the reader who picked the wrong option B.
        why = {r[1]: inline(' '.join(r[3:].split())) for r in rest if r.startswith('>')}
        rest = [r for r in rest if not r.startswith(('S:', '>'))]
        options = [(' '.join(r.split()).lstrip('*')) for r in rest if not r.startswith('E:')]
        answers = [i for i, r in enumerate(r for r in rest if not r.startswith('E:')) if r.startswith('*')]
        explain = [r[2:] for r in rest if r.startswith('E:')]
        if len(answers) != 1 or len(explain) != 1 or [o[0] for o in options] != list('ABCDEFGH'[:len(options)]):
            raise ValueError('Quiz item needs lettered options, one "*" answer and one "E:" line: ' + question[:60])
        output.append({'q': inline(' '.join(question.split())), 'opts': [inline(o[2:].strip()) for o in options],
                       'a': answers[0], 'exp': inline(' '.join(explain[0].split())),
                       **({'why': [why.get(letter, '') for letter in 'ABCDEFGH'[:len(options)]]} if why else {}),
                       **({'sec': section[0]} if section else {})})
    return output


def _anchor(index, kind, lines):
    block = {'$': index}
    for name, text in _fields(kind, lines).items() if kind in FIELDS else ():
        if name == 'qs':
            block['qs'] = _questions(text)
        elif name in ('read', 'cards', 'map'):
            pairs = [item.split(' :: ', 1) for item in _items(text)]
            if any(len(pair) != 2 for pair in pairs):
                raise ValueError(f'.{name} items need "left :: right"')
            block[name] = [[inline(a) if name == 'cards' else a, inline(b)] for a, b in pairs]
        elif name in LISTS:
            block[name] = [inline(item) for item in _items(text)]
        elif name in ('prompt',):
            block[name] = ''.join(
                '<ul>' + ''.join(f'<li>{inline(i)}</li>' for i in _items(part)) + '</ul>' if part.startswith('- ')
                else f"<p>{inline(' '.join(part.split()))}</p>" for part in re.split(r'\n\s*\n', text) if part.strip())
        else:
            block[name] = '<br><br>'.join(inline(p) for p in paragraphs(text))
    return block


def parse(source):
    """Return {'title','lede','studio','sig','blocks'}; anchored blocks carry `$`, their original index."""
    lines = [line.rstrip() for line in source.split('\n') if not line.startswith('% ') and line != '%']
    head, output = {}, []
    if '@body' not in lines:
        raise ValueError('Missing @body')
    start, name = lines.index('@body'), None
    for line in lines[:start]:
        if line.startswith('@'):
            name = line[1:].split(' ')[0]
            head[name] = []
            if name == 'lesson':
                head[name].append(line[8:])
        elif name:
            head[name].append(line)
    body, i, buffer, mode = lines[start + 1:], 0, [], None

    def flush():
        nonlocal buffer, mode
        if buffer:
            if mode == 'p':
                output.append({'t': 'p', 'x': inline(' '.join(buffer))})
            else:
                output.append({'t': mode, 'items': [inline(item) for item in buffer]})
        buffer, mode = [], None

    while i < len(body):
        line = body[i]
        anchor = re.fullmatch(r'\[\[(\d+) (\w+).*?\]\]', line)
        item = re.match(r'(- |\d+\. )(.*)', line)
        if not line.strip():
            flush()
        elif anchor:
            flush()
            stop = i + 1
            while stop < len(body) and body[stop] != '[[/]]':
                if body[stop].startswith('[['):
                    raise ValueError(f'Anchor {anchor[0]} is not closed with [[/]]')
                stop += 1
            if stop == len(body):
                raise ValueError(f'Anchor {anchor[0]} is not closed with [[/]]')
            output.append(_anchor(int(anchor[1]), anchor[2], body[i + 1:stop]))
            i = stop
        elif line.startswith('## '):
            flush()
            index, _, title = line[3:].partition(' | ')
            if not title:
                raise ValueError('Heading needs "## index | title": ' + line)
            output.append({'t': 'h3', 'idx': index.strip(), 'x': inline(title.strip())})
        elif line.startswith(':::') and len(line) > 3:
            flush()
            kind, _, title = line[3:].partition(' ')
            stop = body.index(':::', i + 1)
            if kind not in BOXES:
                raise ValueError('Unknown box: ' + kind)
            text = '<br><br>'.join(inline(p) for p in paragraphs('\n'.join(body[i + 1:stop])))
            output.append({'t': kind, 'title': inline(title.strip()), 'x': text})
            i = stop
        elif line.startswith('$$') and line.endswith('$$') and len(line) > 4:
            flush()
            output.append({'t': 'formula', 'tex': line[2:-2].strip(), 'cap': ''})
        elif item:
            kind = 'ul' if item[1] == '- ' else 'ol'
            if mode != kind:
                flush()
                mode = kind
            buffer.append(item[2].strip())
        elif mode in ('ul', 'ol') and line.startswith('  '):
            buffer[-1] += ' ' + line.strip()
        else:
            if mode != 'p':
                flush()
                mode = 'p'
            buffer.append(line.strip())
        i += 1
    flush()
    return {**{k: ' '.join(' '.join(head.get(k, [])).split()) for k in ('title', 'short')},
            'lede': inline(' '.join(' '.join(head.get('lede', [])).split())),
            'studio': [inline(item) for item in _items('\n'.join(head.get('studio', [])))],
            'sig': ' '.join(head.get('sig', [])).strip(), 'blocks': output}


def signature(blocks):
    """Kinds of the original blocks: a changed skeleton means the voice file is stale."""
    return '.'.join(block['t'] for block in blocks)


def curriculum_data():
    return {path.stem: parse(path.read_text(encoding='utf-8')) for path in sorted(DATA_DIR.glob('*.md'))}


def merge(lesson, voice):
    """Python mirror of the embedded script, used by tests and by the checker."""
    original, blocks = lesson['blocks'], []
    if voice['sig'] and voice['sig'] != signature(original):
        raise ValueError('Voice file is stale: ' + lesson['id'])
    for block in voice['blocks']:
        if '$' not in block:
            blocks.append(block)
            continue
        merged = json.loads(json.dumps(original[block['$']]))
        for key, value in block.items():
            if key == '$':
                continue
            if key in ('read', 'map', 'cards'):
                names = list(PAIRS[key] or list(merged[key][0])[:2])
                if len(value) != len(merged[key]):
                    raise ValueError(f"{lesson['id']} block {block['$']}: {key} needs {len(merged[key])} rows")
                for row, (left, right) in zip(merged[key], value):
                    row[names[1]] = right
                    if key == 'cards':
                        row[names[0]] = left
            elif key == 'title' and merged['t'] == 'p':
                merged['x'] = re.sub(r'<b>.*?</b>', lambda _: f'<b>{value}</b>', merged['x'], count=1)
            else:
                merged[key] = value
        blocks.append(merged)
    output = {**lesson, 'blocks': blocks}
    for key in ('title', 'short', 'lede'):
        if voice[key]:
            output[key] = voice[key]
    if voice['studio']:
        output['studioPrompts'] = voice['studio']
    return output


SCRIPT = r"""{
  const lookup = new Map(LESSONS.map(l => [l.id, l]));
  for (const [id, voice] of Object.entries(VOICE_V5)) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Voice file without a lesson: ' + id);
    const original = lesson.blocks;
    if (voice.sig && voice.sig !== original.map(b => b.t).join('.')) throw new Error('Voice file is stale: ' + id);
    lesson.blocks = voice.blocks.map(block => {
      if (!Object.hasOwn(block, '$')) return block;
      const merged = {...original[block.$]};
      for (const [key, value] of Object.entries(block)) {
        if (key === '$') continue;
        if (key === 'read' || key === 'map' || key === 'cards') {
          const [left, right] = key === 'read' ? ['s', 'd'] : key === 'cards' ? ['h', 'p'] : Object.keys(merged[key][0]);
          merged[key] = merged[key].map((row, i) => ({...row, [right]: value[i][1], ...(key === 'cards' ? {[left]: value[i][0]} : {})}));
        } else if (key === 'title' && merged.t === 'p') merged.x = merged.x.replace(/<b>.*?<\/b>/, () => `<b>${value}</b>`);
        else merged[key] = value;
      }
      return merged;
    });
    if (voice.title) lesson.title = voice.title;
    if (voice.short) lesson.short = voice.short;
    if (voice.lede) lesson.lede = voice.lede;
    if (voice.studio.length) lesson.studioPrompts = voice.studio;
  }
}
"""


def _replace_once(html, old, new):
    if html.count(old) != 1:
        raise ValueError('Voice anchor changed: ' + old[:70])
    return html.replace(old, new, 1)


VIZ_WORDING = REPO_ROOT / 'curriculum_data/voice_viz_v5.json'
SHELL = REPO_ROOT / 'curriculum_data/voice_shell_v5.json'
# {"text": {old: new} for source lists, framework maps, the roadmap and tables; "figures": [[old, new]] for drawings}
MISC = REPO_ROOT / 'curriculum_data/voice_misc_v5.json'

# Status lines and labels inside functions that keep their logic.
WORDING = (
    ('0/12 chương</div>', '0/12 bài</div>'),
    ('${LEARNING_IDS.length} chương`', '${LEARNING_IDS.length} bài`'),
    ("?'Đã đánh dấu tiến độ chương này'", "?'Bạn đã hoàn thành bài này'"),
    ("textContent='Đã đánh dấu tiến độ chương này'", "textContent='Bạn đã hoàn thành bài này'"),
    ('Sang chương tiếp theo nhé.', 'Sang bài tiếp theo nhé.'),
    ("'Đã lưu baseline để đối chiếu về sau.'", "'Đã lưu dự đoán. Đọc xong bài, bạn quay lại đây so thử nhé.'"),
    ("'Nên xem worked example trước khi giải bài tương tự.'", "'Trang sẽ đưa ý chính trước, rồi mới tới việc cần làm.'"),
    ("'Hãy thử trước, mở hint khi bị kẹt.'", "'Trang đưa việc cần làm trước, gợi ý để bạn tự mở.'"),
    ("'Hãy thử độc lập và tự phản chứng trước khi mở rubric.'", "'Trang chỉ đưa đề. Làm xong hãy mở phần đối chiếu.'"),
    ("'Hãy thử truy hồi bằng một đoạn ngắn trước khi lưu kết quả.'", "'Bạn viết thử vài câu theo trí nhớ rồi hãy lưu nhé.'"),
    ("'Đã ghi vòng ôn · đề nghị kiểm tra lại sau '+gap+' ngày.'", "'Đã lưu. Hẹn gặp lại bài này sau '+gap+' ngày.'"),
    ("'Chưa có lịch — ghi một vòng ôn cuối bài để bắt đầu.'", "'Chưa hẹn bài nào. Lưu một lần ôn ở cuối bài để bắt đầu.'"),
    ('<h3>◷ Learning Review</h3>', '<h3>◷ Lịch ôn tập</h3>'),
    ('Nhắc ôn là lịch thực hành, không phải chứng nhận mastery.', 'Lịch chỉ lưu trên trình duyệt này.'),
    ('</span>Chương ${l.num} · ${l.group}</div>', '</span>Bài ${l.num} · ${l.group}</div>'),
    ('<div class="htag">Một khối xây dựng mới của post-training</div>', '<div class="htag">Khóa tự học bằng tiếng Việt</div>'),
    ('Khoá học tương tác về <b>Multi-Teacher On-Policy Distillation (MOPD)</b> — đi từ token và KL divergence, tới năm mô hình frontier năm 2026 cùng hội tụ về một kỹ thuật.',
     'Làm sao để một mô hình học được cái hay của nhiều mô hình khác? Kỹ thuật ấy tên là <b>Multi-Teacher On-Policy Distillation (MOPD)</b>. Ta bắt đầu từ những viên gạch đầu tiên như xác suất, token, KL divergence, rồi đi dần tới cách các mô hình lớn năm 2026 đang làm.'),
    ('<div class="sv">12</div><div class="sl">chương từ nền tảng đến nâng cao</div>', '<div class="sv">${LEARNING_SET.size}</div><div class="sl">bài học, từ nền tảng tới nghiên cứu</div>'),
    ('<div class="sl">case study mô hình thật</div>', '<div class="sl">mô hình thật được mổ xẻ</div>'),
    ('<div class="sv">1</div><div class="sl">demo tương tác về KL divergence</div>', '<div class="sv">${Object.keys(COURSE_LABS_V5.models).length}</div><div class="sl">mô hình tính toán để bạn tự thử</div>'),
    ('Mỗi chương có phần giải thích trực quan, công thức được diễn giải từng mảnh, và bài tập trắc nghiệm có phản hồi ngay. Hoàn thành bài tập → mặt trăng lớn dần tới khi tròn đầy.',
     'Mỗi bài có lời dẫn, ví dụ bằng số, hình chuyển động và vài câu hỏi để bạn tự kiểm tra. Trả lời xong câu hỏi cuối bài, mặt trăng ở góc trang sẽ sáng thêm một chút.'),
    ('</div>\n    <p>Đi tuần tự từ Chương 1. Đừng bỏ qua phần "Nền tảng" kể cả khi bạn thấy quen — các công thức phía sau đều dựa vào đúng những ký hiệu được dựng ở đó. Tiến độ tự lưu, nên bạn có thể quay lại bất cứ lúc nào.</p>',
     '</div>\n    <p>Bạn không cần đọc hết theo thứ tự. Mới bắt đầu thì mở bài Lộ trình để chọn đường đi. Đã quen với học máy thì vào thẳng chủ đề mình cần, gặp ký hiệu lạ hãy xem mục "Cần biết trước" ở đầu bài. Khi đọc, bạn nên có giấy bút bên cạnh: tự tính một ví dụ nhỏ nhớ lâu hơn đọc ba lần. Tiến độ được lưu tự động, nghỉ lúc nào cũng được.</p>'),
    ('Mọi thuật ngữ chính, giải thích ngắn gọn. Gõ để lọc.', 'Gặp từ lạ thì tra ở đây. Gõ vài chữ để lọc.'),
    ('<span class="mt">Ý nghĩa toàn bộ công thức</span>', '<span class="mt">Cả công thức nói gì</span>'),
    ('<span class="mt">Trực giác</span>', '<span class="mt">Hình dung cho dễ</span>'),
    ('<span class="mt">Vì sao người ta nghĩ ra được ý này</span>', '<span class="mt">Ý này từ đâu mà có</span>'),
    ('câu hỏi. Bấm vào đáp án bạn chọn — bạn sẽ thấy giải thích ngay.</div>', 'câu hỏi. Chọn một đáp án, lời giải thích sẽ hiện ngay bên dưới.</div>'),
    ("'Quiz đã xem hết · Nên ôn lại để kiểm tra ghi nhớ'", "'Còn các câu hỏi phía trên'"),
    ("'Trả lời quiz chỉ đánh dấu tiến độ đọc; không xác nhận mastery hoặc retention.'", "'Trả lời hết là bài này được đánh dấu đã học.'"),
    ("+'/3 tự xác nhận'", "+'/3 đã xong'"),
    ("'✓ Đã tự kiểm':'◯ Tự xác nhận sau khi kiểm'", "'✓ Đã tự kiểm':'◯ Đánh dấu là đã xong'"),
    ("'Tự xác nhận · không phải chấm điểm':''", "'Đã ghi nhận':''"),
    ("'Hãy viết giải thích/bằng chứng đủ rõ trước khi tự xác nhận (ít nhất khoảng 60 ký tự).'", "'Bạn viết thêm một chút nữa nhé, khoảng 60 ký tự trở lên.'"),
    ("'Đã lưu bản nháp trên trình duyệt này. Mốc tự đánh giá không thay thế quiz hoặc thí nghiệm.'", "'Đã lưu bản nháp trên trình duyệt này.'"),
)


def swap_functions(html, source):
    """Put each function of `source` in place of the page function with the same name."""
    for body in re.findall(r'(?m)^function \w+\(.*?(?:^\}|\}$)(?=\n(?:function|\Z)|\Z)', source, re.S):
        name = re.match(r'function (\w+)\(', body)[1]
        found = re.findall(r'(?m)^function ' + name + r'\((?:[^\n]*\}$|[^\n]*\n.*?^\}$)', html, re.S)
        if len(found) != 1:
            raise ValueError('Page function changed: ' + name)
        html = html.replace(found[0], body, 1)
    return html


def math_runtime(html):
    """Swap the study-panel wording and keep math alive in Studio, preflight and dynamic panels."""
    html = _replace_once(
        html, "function lsClean(x){const d=document.createElement('div');d.innerHTML=String(x||'');return (d.textContent||'').replace(/\\$+/g,'').replace(/\\s+/g,' ').trim();}",
        "function lsClean(x){const d=document.createElement('div');d.innerHTML=String(x||'').replace(/<br>|<\\/p>/g,' ');return (d.textContent||'').replace(/\\$\\$/g,'$').replace(/\\s+/g,' ').trim();}\n"
        "// Shorten without cutting a formula or a word in half.\n"
        "function lsCut(x,n){if(x.length<=n)return x;let s=x.slice(0,n);if((s.match(/\\$/g)||[]).length%2)s=s.slice(0,s.lastIndexOf('$'));else s=s.slice(0,s.lastIndexOf(' '));return s.trim()+'…';}")
    html = swap_functions(html, (REPO_ROOT / 'source_and_tests/voice_ui_v5.js').read_text(encoding='utf-8'))
    # Older drag-and-see widgets: exact text swaps inside their own code region.
    start, end = html.index('const VIZ_META = {'), html.index('function updateDoneBanner(){')
    region = html[start:end]
    for before, after in json.loads(VIZ_WORDING.read_text(encoding='utf-8')):
        region = _replace_once(region, before, after)
    html = html[:start] + region + html[end:]
    start, end = html.index('function diagram(id){'), html.index('function reflistHTML(b){')
    region = html[start:end]
    for before, after in misc()['figures']:
        region = _replace_once(region, before, after)
    html = html[:start] + region + html[end:]
    for before, after in WORDING:
        html = _replace_once(html, before, after)
    old = "window.__rerenderMath = function(){ renderMath(); };"
    new = old + """
// Panels that fill in later (laboratory steps, captions) get their math here.
function renderMathIn(node){
  if(!window.__katexReady||typeof renderMathInElement==='undefined'||!node||!node.textContent.includes('$'))return;
  try{renderMathInElement(node,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],
    throwOnError:false,ignoredTags:['script','noscript','style','textarea','pre','option','code'],ignoredClasses:['katex']});}catch(e){}
}
const mathObserver=new MutationObserver(records=>{
  const seen=new Set();
  for(const r of records)for(const n of r.addedNodes){
    const el=n.nodeType===1?n:n.parentElement;
    if(el&&!el.closest('.katex')&&el.isConnected)seen.add(el);
  }
  seen.forEach(renderMathIn);
  mathObserver.takeRecords(); // our own edits must not call us again
});
mathObserver.observe(document.getElementById('content'),{childList:true,subtree:true});"""
    return _replace_once(html, old, new)


def misc():
    return json.loads(MISC.read_text(encoding='utf-8')) if MISC.exists() else {'text': {}, 'figures': []}


# Blocks no lesson file can edit: source lists, framework maps, the roadmap, two tables.
MISC_SCRIPT = r'''{
  const say = t => { const k = t && t.trim(); return k && Object.hasOwn(VOICE_MISC_V5, k) ? t.replace(k, () => VOICE_MISC_V5[k]) : t; };
  const nodes = html => html.replace(/>([^<]+)</g, (all, t) => '>' + say(t) + '<');
  for (const lesson of LESSONS) for (const b of lesson.blocks || []) {
    if (b.t === 'reflist') { b.title = say(b.title); b.items = b.items.map(i => ({...i, d: say(i.d)})); }
    else if (b.t === 'frameworkmap') b.html = nodes(b.html);
    else if (b.t === 'rlcrtable') b.x = nodes(b.x);
    else if (b.t === 'roadmap') b.items = b.items.map(i => ({...i, h: say(i.h), months: say(i.months), topics: say(i.topics), status: say(i.status)}));
  }
}
'''
SHELL_SCRIPT = '''
LESSONS.forEach(l=>{l.group=VOICE_SHELL_V5.groups[l.group]||l.group;});
GLOSSARY.splice(0,GLOSSARY.length,...VOICE_SHELL_V5.glossary.map(([,term,en,text])=>[term,en,text]));
'''


def voice_html(html, data=None):
    if MARKER in html:
        return html
    data = curriculum_data() if data is None else data
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    script = MARKER + '\nconst VOICE_V5 = ' + payload + ';\n' + SCRIPT + '\n'
    shell = SHELL.read_text(encoding='utf-8').strip().replace('</', '<\\/')
    script += 'const VOICE_SHELL_V5 = ' + shell + ';\n' + SHELL_SCRIPT
    text = json.dumps(misc()['text'], ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    script += 'const VOICE_MISC_V5 = ' + text + ';\n' + MISC_SCRIPT
    return _replace_once(math_runtime(html), ANCHOR, script + ANCHOR)
