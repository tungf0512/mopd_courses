"""Export lessons to voice files and check edited files. See docs/VOICE_V5.md.

    python source_and_tests/voice_tool.py base                     # snapshot the lessons before the voice stage
    python source_and_tests/voice_tool.py export DIR [ids...]      # write the original text of each lesson
    python source_and_tests/voice_tool.py check [ids...]           # compare voice files with the originals
"""
import json
from pathlib import Path
import re
import sys

from course_paths import REPO_ROOT, V4_HTML
import voice_v5 as voice

BASE = REPO_ROOT / 'build/voice_base.json'
# Characters that must live inside $...$ (or `code`) rather than in plain prose.
RAW_MATH = re.compile(r'(?<! )·|·(?! )|[α-ωΑ-Ωϕϵ∑∏√∂∇∈∉∩∪∞‖∥≤≥≈≠≡±×÷⊙∝⟂⇒⇔²³¹⁰⁴-⁹⁺⁻ⁿᵀᵢ₀-₉ₐₑₒₓₜₙₖ̂̄−∼∫½¼¾]'
                      r'|(?<![\w/])[A-Za-z]{1,4}\([a-zA-Z](?:[,|;][^)]{0,12})?\)|\w ?= ?[\w-]|\w\^\w|\b[A-Za-z]_[a-z0-9]\b|(?<!\w)[<>]')
LINK = re.compile(r'<a (?:[^>"]|"[^"]*")*>')
STOCK = ('contract', 'counterexample', 'claim', 'scope', 'quantity', 'quantities', 'law', 'laws', 'evidence', 'assumption',
         'assumptions', 'expected', 'the', 'of', 'and', 'with', 'is', 'not', 'không tự', 'chưa chứng minh', 'không chứng minh')


def catalogue(html_path):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        page = browser.new_page()
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
        page.goto(Path(html_path).resolve().as_uri(), wait_until='domcontentloaded')
        lessons = page.evaluate('''() => LESSONS.map(l => l.hero || l.glossary ? l :
            ({...l, studioPrompts: lsPrompt(l).questions}))''')
        browser.close()
    return lessons


def make_base():
    import build_learning_science_v5 as builder
    page = REPO_ROOT / 'build/voice_base.html'
    page.parent.mkdir(exist_ok=True)
    page.write_text(builder.build_html(V4_HTML.read_text(encoding='utf-8'), with_voice=False), encoding='utf-8')
    lessons = catalogue(page)
    BASE.write_text(json.dumps(lessons, ensure_ascii=False), encoding='utf-8')
    return lessons


def base():
    return {l['id']: l for l in json.loads(BASE.read_text(encoding='utf-8')) if not l.get('hero') and not l.get('glossary')}


# ---------- export ----------
def _field(kind, block):
    out = []
    for name in voice.FIELDS[kind]:
        value = block.get(name)
        if not value:
            continue
        if name == 'qs':
            out.append('.qs')
            for question in value:
                out.append('Q: ' + voice.markdown(question['q']))
                out += [f"{'*' if i == question['a'] else ''}{'ABCDEFGH'[i]}) {voice.markdown(o)}" for i, o in enumerate(question['opts'])]
                out += ['E: ' + voice.markdown(question['exp']), '']
        elif name in ('read', 'map', 'cards'):
            keys = list(voice.PAIRS[name] or list(value[0])[:2])
            out.append('.' + name)
            for row in value:
                left = row[keys[0]] if name != 'cards' else voice.markdown(row[keys[0]])
                out.append(f"- {left} :: {voice.markdown(row[keys[1]])}")
        elif name in voice.LISTS:
            out += ['.' + name, *('- ' + voice.markdown(item) for item in value)]
        elif name == 'prompt':
            parts = [voice.markdown(a) if a else '\n'.join('- ' + voice.markdown(i) for i in re.findall(r'<li>(.*?)</li>', b, re.S))
                     for a, b in re.findall(r'<p>(.*?)</p>|<ul>(.*?)</ul>', value, re.S)] or [voice.markdown(value)]
            out.append('.prompt ' + '\n\n'.join(parts))
        else:
            out.append(f'.{name} ' + '\n\n'.join(voice.markdown(p) for p in value.split('<br><br>')))
    return out


def editable(block):
    kind = block['t']
    if kind in voice.TEXT:
        return not any(voice.is_raw(x) for x in [block.get('x', ''), *block.get('items', [])])
    return True


def export(lesson):
    out = [f"@lesson {lesson['id']} | {lesson['num']} | {lesson['title']}", '@sig ' + voice.signature(lesson['blocks']),
           '@title', lesson['title'], '@short', lesson['short'], '@lede', voice.markdown(lesson.get('lede', '')), '@studio', *('- ' + voice.markdown(p) for p in lesson['studioPrompts']), '@body']
    for index, block in enumerate(lesson['blocks']):
        kind = block['t']
        out.append('')
        if kind in voice.TEXT and editable(block):
            if kind == 'h3':
                out.append(f"## {block['idx']} | {voice.markdown(block['x'])}")
            elif kind == 'p':
                out.append(voice.markdown(block['x']))
            elif kind in ('ul', 'ol'):
                out += [f"{'-' if kind == 'ul' else str(i + 1) + '.'} {voice.markdown(x)}" for i, x in enumerate(block['items'])]
            else:
                out += [f":::{kind} {voice.markdown(block.get('title', ''))}".rstrip() + ('' if block.get('title') else ' '),
                        '\n\n'.join(voice.markdown(p) for p in block['x'].split('<br><br>')), ':::']
            continue
        out.append(f'[[{index} {kind}]]')
        if kind in ('formula', 'mathdeep'):
            out.append('% công thức (giữ nguyên): ' + block['tex'])
        elif kind == 'code':
            out += ['% code (giữ nguyên, rút gọn):', *('% ' + l for l in block['solution'].split('\n')[:45])]
        elif kind in ('anim', 'viz', 'fig', 'conceptlab'):
            out.append('% ' + ' '.join(f'{k}={block[k]}' for k in ('scene', 'model', 'id') if k in block))
        elif kind not in voice.FIELDS:
            out.append('% khối giữ nguyên, không sửa')
        if kind in voice.FIELDS:
            out += _field(kind, block)
        out.append('[[/]]')
    return '\n'.join(out) + '\n'


# ---------- check ----------
def visible(lesson, only_editable=False):
    parts = [lesson.get('lede', ''), *lesson.get('studioPrompts', [])]
    for block in lesson['blocks']:
        kind = block['t']
        if kind in voice.TEXT:
            parts += [block.get('title', ''), block.get('x', ''), *block.get('items', [])]
        elif kind == 'quiz':
            parts += [s for q in block['qs'] for s in (q['q'], *q['opts'], q['exp'])]
        elif kind in voice.FIELDS:
            for name in voice.FIELDS[kind]:
                value = block.get(name)
                if isinstance(value, str):
                    parts.append(value)
                elif value:
                    parts += [x if isinstance(x, str) else ' '.join(v for k, v in x.items() if k in ('d', 'p', 'h')) for x in value]
        if kind == 'formula' and only_editable:
            parts.append(f"$${block['tex']}$$")
    return [p for p in parts if p]


def numbers(texts):
    found = set()
    for text in texts:
        plain = LINK.sub(' ', text)
        plain = re.sub(r'\{([.,])\}', r'\1', plain)
        plain = re.sub(r'(?<=\d)(?:\\,|\\;|[\u00a0\u202f])(?=\d{3})', '', plain)
        plain = re.sub(r'\b[A-Z]{1,3}\d+(?:\.\d+)*\b', ' ', plain)
        plain = plain.translate(str.maketrans('₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹', '01234567890123456789')).replace('½', '1/2').replace('¼', '1/4').replace('¾', '3/4')
        for match in re.findall(r'\d+(?:[.,]\d+)*', plain):
            found.add(re.sub(r'[.,]', '', match).lstrip('0') or '0')
    return found


def links(texts):
    return {x for t in texts for x in re.findall(r"l\.id==='([a-z0-9-]+)'|href=\"(https://[^\"]+)\"", t) for x in x if x}


def check(lesson, source, ids):
    errors, warnings = [], []
    try:
        merged = voice.merge(lesson, voice.parse(source))
    except (ValueError, KeyError, IndexError) as error:
        return None, [f'{type(error).__name__}: {error}'], []
    anchors = [b['$'] for b in voice.parse(source)['blocks'] if '$' in b]
    needed = [i for i, b in enumerate(lesson['blocks']) if b['t'] not in voice.TEXT or not editable(b)]
    if anchors != needed:
        errors.append(f'Khối neo phải đủ và đúng thứ tự. Thiếu {sorted(set(needed) - set(anchors))}, thừa {sorted(set(anchors) - set(needed))}')
    for item in voice.parse(source)['blocks']:
        if '$' in item and f"[[{item['$']} {lesson['blocks'][item['$']]['t']}" not in source:
            errors.append(f"Khối {item['$']} ghi sai loại")
    old_heads = [b['idx'] for b in lesson['blocks'] if b['t'] == 'h3']
    new_heads = [b['idx'] for b in merged['blocks'] if b['t'] == 'h3']
    def ordered(heads):
        keys = [re.search(r'(\d+)([a-z]?)$', head) for head in heads]
        keys = [(int(key[1]), key[2]) if key else None for key in keys]
        return None not in keys and keys == sorted(set(keys))
    # Section numbers are fixed, except where the original order was broken (…B4.6, B4.10, B4.7…).
    if len(old_heads) != len(new_heads) or not ordered(new_heads) or (ordered(old_heads) and old_heads != new_heads):
        errors.append(f'Số mục phải giữ nguyên và tăng dần: cũ {old_heads}, mới {new_heads}')
    old_quiz = [q for b in lesson['blocks'] if b['t'] == 'quiz' for q in b['qs']]
    new_quiz = [q for b in merged['blocks'] if b['t'] == 'quiz' for q in b['qs']]
    if [(q['a'], len(q['opts'])) for q in old_quiz] != [(q['a'], len(q['opts'])) for q in new_quiz]:
        errors.append('Quiz phải giữ số câu, số lựa chọn và vị trí đáp án đúng')
    if any(c in merged['title'] + merged['short'] for c in '$<') or len(merged['short']) > 40:
        errors.append('@title và @short chỉ dùng chữ thường, không công thức; @short tối đa 40 ký tự')
    if len(merged['studioPrompts']) != 3 or not merged['lede']:
        errors.append('Cần @lede và đúng 3 dòng @studio')
    for index, block in enumerate(lesson['blocks']):
        if block['t'] in ('meaning', 'summary', 'code', 'mathdeep'):
            now = next((b for b in voice.parse(source)['blocks'] if b.get('$') == index), {})
            missing = [f for f in voice.FIELDS[block['t']] if block.get(f) and not now.get(f)]
            if missing:
                errors.append(f"Khối {index} thiếu trường {missing}")
    old, new = visible(lesson), visible(merged, only_editable=True)
    if links(old) - links(new):
        errors.append('Mất liên kết: ' + ', '.join(sorted(links(old) - links(new))))
    if links(new) - links(old) - ids:
        errors.append('Liên kết mới không có trong bản gốc: ' + ', '.join(sorted(links(new) - links(old) - ids)))
    lost, added = numbers(old) - numbers(new), numbers(new) - numbers(old)
    if lost:
        warnings.append('Số có ở bản gốc nhưng không còn: ' + ', '.join(sorted(lost)))
    added = {n for n in added if len(n) > 1}
    if added:
        warnings.append('Số mới, phải tự kiểm lại: ' + ', '.join(sorted(added)))
    raw, plain = [], []
    for text in new:
        if text.count('$') % 2:
            errors.append('Dấu $ lẻ: ' + text[:90])
        bare = re.sub(r'(?s)<code[^>]*>.*?</code>', ' ', voice.MATH.sub(' ', text))
        bare = voice.unescape(re.sub(r'</?\w+>', ' ', LINK.sub(' ', bare)))
        plain.append(bare)
        raw += [bare[max(0, m.start() - 18):m.end() + 14].strip() for m in RAW_MATH.finditer(bare)]
    if raw:
        errors.append(f'{len(raw)} chỗ ký hiệu toán nằm ngoài $...$: ' + ' | '.join(raw[:14]))
    words = ' '.join(plain).lower().split()
    count = sum(words.count(w) for w in STOCK) if words else 0
    if count > 6:
        warnings.append(f'Còn {count} từ tiếng Anh thừa hoặc câu rào đón quen thuộc')
    from content_quality import teaching_words
    before, after = teaching_words(lesson), teaching_words(merged)
    if any(b['t'] == 'quiz' for b in lesson['blocks']) and after < 800:
        errors.append(f'Phần giảng còn {after} từ, cần ít nhất 800')
    if after < before * .75 or after > before * 1.6:
        warnings.append(f'Độ dài phần giảng {before} → {after} từ')
    formulas = [m for t in new for m in voice.MATH.findall(t)] + [
        f"$$${b['tex']}$$" for b in merged['blocks'] if b['t'] == 'formula']
    return [voice.unescape(f).strip('$') for f in formulas], errors, warnings


def katex_errors(formulas):
    """Compile with the same KaTeX release the site loads."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        page = browser.new_page()
        page.set_content('<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>', wait_until='load')
        result = page.evaluate('''items => Object.fromEntries(Object.entries(items).map(([id, list]) => [id, list.map(tex => {
            try { katex.renderToString(tex, {throwOnError: true, strict: (code) => code === 'unicodeTextInMathMode' ? 'error' : 'ignore'}); return null; }
            catch (e) { return tex + ' => ' + e.message; } }).filter(Boolean)]))''', formulas)
        browser.close()
    return result


def main():
    command, args = (sys.argv + ['', ''])[1], sys.argv[2:]
    if command == 'base':
        print(len(make_base()), 'lessons')
        return 0
    lessons = base()
    if command == 'export':
        folder = Path(args[0])
        folder.mkdir(parents=True, exist_ok=True)
        for key in args[1:] or lessons:
            (folder / f'{key}.md').write_text(export(lessons[key]), encoding='utf-8')
        return 0
    if command != 'check':
        print(__doc__)
        return 2
    keys = args or sorted(p.stem for p in voice.DATA_DIR.glob('*.md'))
    results, formulas, bad = {}, {}, 0
    for key in keys:
        path = voice.DATA_DIR / f'{key}.md'
        if key not in lessons or not path.exists():
            results[key] = ([f'Không có bài hoặc file: {key}'], [])
            continue
        found, errors, warnings = check(lessons[key], path.read_text(encoding='utf-8'), set(lessons))
        results[key] = (errors, warnings)
        formulas[key] = found or []
    for key, items in katex_errors(formulas).items():
        if items:
            results[key][0].append('KaTeX lỗi: ' + ' | '.join(items[:6]))
    for key, (errors, warnings) in results.items():
        bad += bool(errors)
        print(('LỖI ' if errors else 'OK  ') + key)
        for text in errors:
            print('   ✗', text)
        for text in warnings:
            print('   ·', text)
    print(f'{len(keys)} bài, {bad} bài có lỗi')
    return 1 if bad else 0


if __name__ == '__main__':
    raise SystemExit(main())
