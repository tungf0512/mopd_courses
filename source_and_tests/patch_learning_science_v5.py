"""Apply the final v5 fixes; safe to run again on an already patched v5."""

import argparse
from pathlib import Path

from course_paths import V5_SINGLE


def patch_html(s: str) -> str:
    if "const SC_KEY='mopd_learning_science_v5';" not in s:
        raise ValueError("Expected a v5 HTML containing the Learning Science engine")
    if 'function scScaffoldHTML(l){' not in s:
        # create scaffold with actual content in the source lesson
        needle='function scProfileHTML(){return `'
        assert s.count(needle)==1
        insert=r'''function scScaffoldHTML(l){
 const blocks=l.blocks||[],m=scMean(l),math=blocks.find(b=>b.t==='mathdeep'),code=blocks.find(b=>b.t==='code'),meaning=(m.learn||[]);
 const worked=lsClean(code?.explain||math?.whole||blocks.find(x=>x.t==='analogy')?.x||blocks.find(x=>x.t==='summary')?.items?.[0]||meaning[0]||l.title).slice(0,680);
 const target=lsClean(code?.prompt||math?.intuition||meaning[1]||l.title).slice(0,460);
 const independent=lsClean(meaning[2]||blocks.find(x=>x.t==='summary')?.items?.[1]||l.title).slice(0,360);
 return `<details class="sc-pause sc-scaffold"><summary><span>Scaffolding — Chọn mức hỗ trợ phù hợp</span><span class="sc-due">Worked → Faded → Independent</span></summary><div class="sc-inner"><div class="sc-scaffold-guided"><p class="sc-small"><b>Worked example có hướng dẫn (trích kiến thức từ bài):</b> ${scEscape(worked)}</p><p class="sc-q">Bước cần tự làm: ${scEscape(target)}. Thử biến đổi một giả định và giải thích ảnh hưởng.</p></div><div class="sc-scaffold-mixed" hidden><p class="sc-q">Gợi ý bước đầu: ${scEscape(target)}. Chỉ mở phần lời giải sau khi bạn đã thử nêu ít nhất một bước suy luận.</p><details class="sc-rubric"><summary>Mở một điểm đối chiếu</summary><p class="sc-small">${scEscape(worked)}</p></details></div><div class="sc-scaffold-independent" hidden><p class="sc-q">Không nhìn nguồn: tự tái dựng, kiểm tra một phản ví dụ và đo kết quả — ${scEscape(independent)}</p><details class="sc-rubric"><summary>Đối chiếu lại bằng chứng từ bài</summary><p class="sc-small">${scEscape(worked)}</p></details></div><p class="sc-footnote">Các đoạn gợi ý được trích/paraphrase từ chính bài học; không phải lời giải mới do một tutor trực tiếp chấm.</p></div></details>`;
}
'''
        s=s.replace(needle,insert+needle)
        assert s.count('  h+=scProfileHTML();')==1
        s=s.replace('  h+=scProfileHTML();','  h+=scProfileHTML();\n  h+=scScaffoldHTML(l);')
        # swap pause generic with one referencing actual source objective
        s=s.replace("const s=lsClean(summary?.items?.[0]||m.learn?.[1]||l.title);\n const related=scFindRelated(l);", "const s=lsClean(summary?.items?.[0]||m.learn?.[1]||l.title);\n const focus=lsClean(m.learn?.[1]||m.learn?.[0]||l.title);\n const related=scFindRelated(l);")
        s=s.replace('Nếu bạn thay đổi một giả định quan trọng trong <b>${scEscape(l.title)}</b>, điều gì sẽ không còn đúng?', 'Trước khi xem phần còn lại, hãy dự đoán điều kiện/giới hạn của mục tiêu <b>${scEscape(focus)}</b>. Nếu thay đổi một assumption, điều gì sẽ không còn đúng?')
        # when mode updates, affect scaffold content
        old="SC_MODE==='guided'?'Nên xem worked example trước khi giải bài tương tự.':SC_MODE==='mixed'?'Hãy thử trước, mở hint khi bị kẹt.':'Hãy thử độc lập và tự phản chứng trước khi mở rubric.';};"
        new="SC_MODE==='guided'?'Nên xem worked example trước khi giải bài tương tự.':SC_MODE==='mixed'?'Hãy thử trước, mở hint khi bị kẹt.':'Hãy thử độc lập và tự phản chứng trước khi mở rubric.'; c.querySelectorAll('.sc-scaffold-guided').forEach(x=>x.hidden=SC_MODE!=='guided');c.querySelectorAll('.sc-scaffold-mixed').forEach(x=>x.hidden=SC_MODE!=='mixed');c.querySelectorAll('.sc-scaffold-independent').forEach(x=>x.hidden=SC_MODE!=='independent');};"
        assert s.count(old)==1
        s=s.replace(old,new)
        s=s.replace('  const related=scFindRelated(l);\n return `<details class="sc-review"','  const related=scFindRelated(l);\n return `<details class="sc-review"')
        # improve exit question tie back to source lesson rather than only title
        s=s.replace('hãy nhắc lại <b>${scEscape(lsPrompt(l).core)}</b>, rồi chỉ ra điều kiện mà kết luận đó không còn áp dụng.', 'hãy giải thích <b>${scEscape(lsPrompt(l).core)}</b>, rồi chỉ ra một điều kiện khiến cách giải thích đó không còn áp dụng.')

    # Final fixes present in the published v5 but missing from the legacy builder.
    s = s.replace("const pause=c.querySelector('.sc-pause');",
                  "const pause=c.querySelector('.sc-pause[data-sc-pause]');")
    if '.sc-hub-shortcut{' not in s:
        marker = '/* ===== Research Edition v5 · Evidence-based Learning Science ===== */\n'
        assert s.count(marker) == 1
        s = s.replace(marker, marker + '.sc-hub-shortcut{display:flex;align-items:center;justify-content:center;gap:7px;margin:7px auto 12px;padding:7px 15px;border:1px solid var(--line);background:var(--surface-2);border-radius:9px;color:var(--text);font:500 11px var(--f-mono);cursor:pointer}\n.sc-hub-shortcut:hover{border-color:var(--halo)}\n\n')
    if 'id="sc-hub-shortcut"' not in s:
        marker = '      <div class="progress-label" id="progLabel">Trăng non · 0/12 chương</div>\n'
        assert s.count(marker) == 1
        s = s.replace(marker, marker + '      <button type="button" class="sc-hub-shortcut" id="sc-hub-shortcut" aria-label="Đi tới danh sách ôn tập">◷ Ôn tập <span id="sc-due-badge">0</span></button>\n')
    if "const badge=document.getElementById('sc-due-badge')" not in s:
        marker = ' const now=Date.now(), due=arr.filter(x=>x.due<=now);\n'
        assert s.count(marker) == 1
        s = s.replace(marker, marker + " const badge=document.getElementById('sc-due-badge');if(badge)badge.textContent=due.length;\n const sh=document.getElementById('sc-hub-shortcut');if(sh&&!sh.dataset.bound){sh.dataset.bound='1';sh.addEventListener('click',()=>{document.querySelector('.side-scroll').scrollTo({top:document.getElementById('sc-hub').offsetTop,behavior:'smooth'});});}\n")
    return s


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, default=V5_SINGLE, help='HTML to patch')
    parser.add_argument('--output', type=Path, help='Destination; defaults to --input')
    args = parser.parse_args()
    source = args.input.resolve()
    output = (args.output or source).resolve()
    result = patch_html(source.read_text(encoding='utf-8'))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(result, encoding='utf-8')
    print(f'Patched {output} ({output.stat().st_size:,} bytes)')


if __name__ == '__main__':
    main()
