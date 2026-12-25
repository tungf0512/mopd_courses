/* Mỗi bài một cảnh riêng: SF2, MT1, R6, R7, R8, R9, R13, R15. */
const {T, R, C, L, P, N, NM, mix, sum, seq, axes, stage} = K;

/* SF2: một hội thoại tám token, ba cách chấm, một nhát cắt */
SCENE.sf2masks = {
  t: 'Một hội thoại, ba cách chấm',
  q: 'Tám token: ba của người dùng, hai lời gọi công cụ, một kết quả công cụ, hai câu trả lời. Nếu không cắt, ba cách chấm lần lượt chấm mấy token?',
  a: 'Lần lượt 7, 5 và 4. Token đầu tiên không ai phải đoán, còn kết quả công cụ chỉ được bỏ qua ở cách thứ ba.',
  ctl: [['c', 'Độ dài tối đa', [['8', 'không cắt'], ['6', 'còn 6 token'], ['3', 'còn 3 token']]]],
  make(v) {
    const len = +v.c, W = ['Nay', 'nóng', 'không', 'gọi', 'đo()', '38°', 'Nóng', '<hết>'], who = [0, 0, 0, 1, 1, 2, 1, 1], col = ['d', 'b', 'o'];
    const on = [i => i > 0, i => i > 2, i => who[i] === 1], n = on.map(f => W.filter((_, i) => i < len && f(i)).length), name = ['cả chuỗi', 'hoàn thành', 'chỉ trợ lý'];
    const cut = len < 8 ? `Chuỗi bị cắt còn ${len} token, phần sau mất hẳn.` : 'Chuỗi vừa đủ chỗ, không phải cắt.';
    return {
      caps: [`Ba token của người dùng, hai token gọi công cụ, một kết quả công cụ, hai token trả lời. ${cut}`, `Chấm cả chuỗi: ${n[0]} token có nhãn. Token đầu không có gì đứng trước nên không ai phải đoán nó.`,
        n[1] ? `Chấm phần hoàn thành: bỏ câu hỏi, còn ${n[1]} token${len > 5 ? ', trong đó có cả kết quả $38°$ của công cụ' : ''}.` : 'Chấm phần hoàn thành: câu trả lời đã bị cắt mất, không còn token nào.',
        n[2] ? `Chỉ chấm trợ lý: còn ${n[2]} token, gồm cả lời gọi công cụ.` : 'Chỉ chấm trợ lý: trợ lý không còn token nào trong chuỗi.',
        !n[1] ? 'Hai cách sau không còn nhãn nào. Mẫu này không dạy gì nữa, nên bỏ nó hoặc đếm riêng.' : n[1] === n[2] ? 'Kết quả công cụ đã bị cắt, nên hai cách sau lại trùng nhau.' : `Chênh lệch giữa ${n[1]} và ${n[2]} đúng bằng một token: kết quả do công cụ viết.`],
      draw(s) {
        const X = i => 84 + i * 34;
        return W.map((w, i) => R(X(i), 30, 31, 30, col[who[i]], {o: i < len ? .85 : .15}) + T(X(i) + 15.5, i % 2 ? 22 : 76, w, {z: 12, o: i < len ? 1 : .35})).join('')
          + name.map((m, r) => { const y = 100 + r * 44, u = s(r + 1); return T(76, y + 20, m, {a: 'end', z: 12, c: 'd'}) + W.map((_, i) => { const live = i < len && on[r](i), tool = s(4) && i === 5 && live; return R(X(i), y, 31, 30, 's3', {s: 'l', o: i < len ? 1 : .25}) + (live && u ? R(X(i), y, 31, 30, tool ? 'o' : 'g', {o: u}) : ''); }).join('') + (u ? T(376, y + 21, String(n[r]), {w: 700, z: 17, c: n[r] ? 'g' : 'r', o: u}) : ''); }).join('')
          + (len < 8 ? L(X(len) - 1.5, 26, X(len) - 1.5, 222, 'r', {w: 2.5}) : '') + T(212, 250, 'ô được tô: token có nhãn', {z: 12, c: 'd'});
      }
    };
  }
};

/* MT1: loss là một thể tích. Ba nút m, Z, λ đổi bề rộng, chiều cao thì giữ nguyên */
SCENE.mt1volume = {
  t: 'Loss trung bình là mực nước',
  q: 'Bỏ token dễ nhất (loss 0,2) khỏi phần chấm, mô hình giữ nguyên. Loss trung bình đi đâu?',
  a: 'Tăng từ $0{,}525$ lên $0{,}633$. Ta bỏ một câu hỏi dễ, nên trung bình của ba câu còn lại cao hơn.',
  ctl: [['m', 'Token bị bỏ', [['0', '0,2'], ['1', '0,6'], ['2', '1,0'], ['3', '0,3']]], ['l', 'Trọng số y khoa', [['0.5', '0,5'], ['0.8', '0,8'], ['0.2', '0,2']]]],
  make(v) {
    const A = [.2, .6, 1, .3], B = [.1, .3, .2, .2], j = +v.m, lam = +v.l, a4 = sum(A) / 4, a3 = (sum(A) - A[j]) / 3, b = sum(B) / 4, all = lam * a3 + (1 - lam) * b;
    return {
      caps: ['Bốn target của một mẫu y khoa, loss $0{,}2$; $0{,}6$; $1$; $0{,}3$. Mẫu số là 4 nên mỗi cột rộng $1/4$.', `San phẳng bốn cột thì mực chung là $2{,}1/4=${NM(a4, 3)}$.`,
        `Bỏ token có loss $${NM(A[j], 1)}$. Mẫu số còn 3, nên ba cột còn lại nở ra, mỗi cột rộng $1/3$.`, `San lại: $${NM(sum(A) - A[j], 1)}/3\\approx${NM(a3, 3)}$. Mực ${a3 > a4 ? 'dâng lên' : 'hạ xuống'} mà mô hình không đổi tham số nào.`,
        `Thêm một lĩnh vực nữa, loss trung bình $${NM(b)}$ (số minh họa). Y khoa chiếm phần $\\lambda=${NM(lam)}$.`, `Loss của cả giai đoạn: $${NM(lam)}\\times${NM(a3, 3)}+${NM(1 - lam)}\\times${NM(b)}\\approx${NM(all, 3)}$.`],
      draw(s) {
        const x0 = 60, Wd = 290, y0 = 212, H = 156, sp = s(4), wA = Wd * mix(1, lam, sp), d = s(2), l1 = s(1) * (1 - d), l2 = s(3), f = s(5);
        let x = x0, h = axes(48, y0 - H - 14, 316, H + 14, '', 'loss');
        A.forEach((z, i) => { const w = wA * (i === j ? mix(.25, 0, d) : mix(.25, 1 / 3, d)), top = mix(mix(mix(z, a4, l1), a3, l2), all, f) * H; if (w > .5) h += R(x, y0 - top, Math.max(0, w - 2 * (1 - Math.max(l1, l2))), top, i === j ? 'o' : 'b', {r: 1, o: i === j ? 1 - d : .85}) + (!l1 && !l2 && w > 20 && !(i === j && d) ? T(x + w / 2, y0 - top - 6, N(z), {z: 13}) : ''); x += w; });
        if (sp) h += R(x0 + wA, y0 - mix(b, all, f) * H, Wd - wA, mix(b, all, f) * H, 'p', {r: 1, o: .85 * sp});
        const lv = f ? all : l2 ? a3 : a4;
        if (l1 > .9 || l2 > .9) h += T(f > .5 ? 205 : x0 + wA / 2, y0 - lv * H - 8, N(lv, 3), {w: 700, c: 'g', z: 15});
        return h + (sp ? T(x0 + wA / 2, 230, 'y khoa', {z: 12, c: 'b'}) + T(x0 + (wA + Wd) / 2, 248, 'lĩnh vực khác', {z: 12, c: 'p'}) : T(205, 232, d ? 'mỗi cột rộng 1/3' : 'mỗi cột rộng 1/4', {z: 13, c: 'd'}));
      }
    };
  }
};

/* R6: phép cập nhật có max kéo mọi lời đoán vào cùng một chỗ */
SCENE.r6funnel = {
  t: 'Đoán từ đâu cũng tụ về một chỗ',
  q: 'Một người đoán giá trị quá cao, một người đoán quá thấp. Cùng lặp một phép cập nhật, họ về đâu?',
  a: 'Về cùng một đáp án. Mỗi lượt, chỗ lệch lớn nhất chỉ còn tối đa $\\gamma$ lần lúc trước.',
  ctl: [['g', 'Hệ số γ', [['0.9', '0,9'], ['0.5', '0,5'], ['0.2', '0,2']]]],
  make(v) {
    const g = +v.g, best = [Math.max(.4, g), 1], up = ([a, b]) => [Math.max(.4, g * b), Math.max(1, -.1 + g * b)], runs = [2, 1.2, .3, -1, -2].map((d, i) => { const l = [[best[0] + [1, -2, 2, -1, -2][i], best[1] + d]]; for (let k = 0; k < 12; k++) l.push(up(l.at(-1))); return l; });
    const K1 = [0, 1, 2, 4, 7, 12], err = k => Math.max(...runs.map(r => Math.max(Math.abs(r[k][0] - best[0]), Math.abs(r[k][1] - best[1])))), e = k => { const z = err(k); return z < .0005 ? '0' : NM(z, 3); };
    return {
      caps: K1.map((k, i) => i ? `Sau ${k} lượt: chỗ lệch lớn nhất còn $${e(k)}$. Cận bảo đảm là $2\\times${NM(g)}^{${k}}\\approx${NM(2 * g ** k, 3)}$.` : 'Năm lời đoán bừa cho ví dụ ở R6.4, chỗ lệch nhất là $2$. Mỗi lượt, ta cập nhật cả hai trạng thái bằng phép $\\max$.'),
      draw(s) {
        const k = stage(K1.map(z => [z]), s)[0], col = ['r', 'o', 'p', 'b', 't'], H = z => 122 - z * 40, at = (r, j, q) => { const a = Math.floor(q), b = Math.min(12, a + 1); return mix(r[a][j], r[b][j], q - a); };
        return [1, 0].map((j, m) => { const x0 = m ? 226 : 36, X = q => x0 + q * 12.6, Y = z => H(z - best[j]), n = Math.max(2, Math.ceil(k * 4) + 1), qs = seq(n, i => k * i / (n - 1));
          return L(x0, 30, x0, 214, 'd', {w: 1.5}) + L(x0, 214, x0 + 156, 214, 'd', {w: 1.5}) + T(x0 + 78, 20, j ? 'V(u)' : 'V(s)', {z: 13, w: 700}) + T(x0 + 156, 232, 'lượt', {z: 12, a: 'end', c: 'd'})
            + (k > 0 ? [1, -1].map(q => P(qs.map(z => [X(z), H(q * 2 * g ** z)]), 'd', {w: 1.5, da: '5 4'})).join('') : '')
            + (k > 0 ? runs.map((r, i) => P(qs.map(z => [X(z), Y(at(r, j, z))]), col[i], {w: 2})).join('') : '') + runs.map((r, i) => C(X(k), Y(at(r, j, k)), 4.5, col[i])).join('')
            + (s(5) ? L(x0, H(0), x0 + 156, H(0), 'g', {w: 2, o: s(5)}) + T(x0 + 154, 48, 'đáp án ' + N(best[j]), {a: 'end', z: 13, c: 'g', w: 700, o: s(5)}) : ''); }).join('') + T(200, 254, 'nét đứt: độ lệch tối đa được bảo đảm', {z: 12, c: 'd'});
      }
    };
  }
};

/* R7: một bảng số, cộng theo hàng hay theo cột */
SCENE.r7trace = {
  t: 'Nhìn tới trước, nhìn ngược lại',
  q: 'Một bên đợi hết ván rồi mới cộng. Một bên cứ có bất ngờ là gửi về ngay cho những chỗ vừa đi qua. Tổng cập nhật của bên nào lớn hơn?',
  a: 'Bằng đúng nhau, khi bảng value được giữ cố định. Hai bên cộng cùng những con số ấy, chỉ khác thứ tự.',
  ctl: [['d', 'Cách tính', [['lui', 'nhìn ngược lại'], ['toi', 'nhìn tới trước']]], ['l', 'λ', [['0.7', '0,7'], ['0', '0'], ['1', '1']]]],
  make(v) {
    const c = .9 * +v.l, D = [.32, .56, 1.6], M = seq(3, i => seq(3, k => k < i ? 0 : c ** (k - i) * D[k])), S = M.map(sum), back = v.d === 'lui', ord = ['đầu', 'thứ hai', 'thứ ba'];
    return {
      caps: [`Ván ba bước đi qua trạng thái 0, 1, rồi lại 0. Ba bất ngờ (TD error) là $0{,}32$; $0{,}56$; $1{,}6$, và $\\gamma\\lambda=${NM(c)}$.`,
        ...back ? ['Bước 1 vừa xong, bất ngờ $0{,}32$ được gửi ngay về lần ghé đầu.', `Bước 2: bất ngờ $0{,}56$ về lần ghé hai trọn vẹn, về lần ghé đầu còn $${NM(M[0][1], 3)}$.`, `Bước 3: bất ngờ $1{,}6$ về lần ghé ba trọn vẹn, về lần ghé đầu chỉ còn $${NM(M[0][2], 3)}$.`]
          : S.map((z, i) => i === 2 ? 'Lần ghé cuối chỉ còn một bất ngờ phía trước: $1{,}6$.' : `${i ? '' : 'Ván đã xong. '}Lần ghé ${ord[i]} cộng mọi bất ngờ từ nó trở đi: $${NM(z, 3)}$.`),
        `Gom theo từng lần ghé: $${S.map(z => NM(z, 3)).join('$; $')}$.`, `Trạng thái 0 được ghé hai lần nên nhận $${NM(S[0], 3)}+${NM(S[2], 3)}=${NM(S[0] + S[2], 3)}$. Trạng thái 1 nhận $${NM(S[1], 3)}$.`],
      draw(s) {
        const X = k => 122 + k * 58, Y = i => 92 + i * 46;
        return T(208, 18, 'bất ngờ ở bước', {z: 12, c: 'd'}) + seq(3, k => T(X(k) + 25, 40, String(k + 1), {z: 13, w: 700}) + T(X(k) + 25, 58, N(D[k]), {z: 13, c: 'o'})).join('') + T(8, 58, 'ghé trạng thái', {a: 'start', z: 12, c: 'd'})
          + seq(3, i => T(70, Y(i) + 5, i === 1 ? '1' : '0', {z: 15, w: 700, c: i === 1 ? 'p' : 'b'}) + seq(3, k => { const u = k < i ? 0 : s((back ? k : i) + 1); return R(X(k), Y(i) - 20, 50, 38, 's3', {o: k < i ? .3 : 1}) + (u ? R(X(k), Y(i) - 20, 50, 38, i === 1 ? 'p' : 'b', {o: u * (.12 + .5 * Math.min(1, M[i][k] / 1.6))}) + T(X(k) + 25, Y(i) + 4, N(M[i][k], 3), {z: 13, o: u}) : ''); }).join('')
            + (s(4) ? T(306, Y(i) + 5, '= ' + N(S[i], 3), {a: 'start', z: 15, w: 700, c: i === 1 ? 'p' : 'b', o: s(4)}) : '')).join('')
          + (s(5) ? T(200, 236, `trạng thái 0: ${N(S[0] + S[2], 3)}   ·   trạng thái 1: ${N(S[1], 3)}`, {z: 14, w: 700, c: 'g', o: s(5)}) : '');
      }
    };
  }
};

/* R8: hai lần khám phá liên tiếp là một ô cửa vuông, cạnh bằng nửa ε */
const sumTo = (p, n) => { let z = 0; for (let t = 1; t <= n; t++) z += t ** (-2 * p) / 4; return z; }, sumAll = p => p <= .5 ? Infinity : sumTo(p, 4000) + 4000.5 ** (1 - 2 * p) / (2 * p - 1) / 4;
SCENE.r8doors = {
  t: 'Ô cửa nhỏ dần theo từng ván',
  q: 'Mọi ván đều có $\\varepsilon$ dương. Cho chạy mãi, nhánh cần hai lần khám phá trúng liên tiếp có được ghé mãi không?',
  a: v => +v.p > .5 ? `Không. Tổng xác suất ghé chỉ khoảng $${NM(sumAll(+v.p))}$, nên hầu như chắc chắn tới một lúc sẽ thôi hẳn.` : 'Có. Tổng xác suất ghé lớn vô hạn, nên cứ chờ đủ lâu là lại gặp, dù ngày càng thưa.',
  ctl: [['p', 'ε giảm theo 1/tᵖ, với p', [['1', '1'], ['0.5', '0,5'], ['0.3', '0,3']]]],
  make(v) {
    const p = +v.p, ts = [1, 2, 5, 10, 30, 100], eps = t => t ** -p, cum = ts.map(t => sumTo(p, t)), top = Math.max(1, cum[5]) * 1.12, lim = sumAll(p);
    return {
      caps: ts.map((t, i) => i === 0 ? 'Ván 1, $\\varepsilon=1$. Mỗi ngã rẽ trúng hướng với xác suất $1/2$, trúng cả hai là $1/4$: diện tích ô cửa.' : i < 5 ? `Ván ${t}: $\\varepsilon\\approx${NM(eps(t), 3)}$, ô cửa chỉ còn $${NM(eps(t) ** 2 / 4, 4)}$. Cộng dồn được $${NM(cum[i])}$ lần ghé.`
        : `Ván 100: cộng dồn $${NM(cum[5])}$ lần ghé. ${lim < Infinity ? `Cộng tới vô tận cũng chỉ khoảng $${NM(lim)}$.` : 'Càng chạy càng cộng thêm, không có trần nào.'}`),
      draw(s) {
        const u = stage(ts.map((_, i) => [i]), s)[0], a = Math.floor(u), b = Math.min(5, a + 1), t = Math.exp(mix(Math.log(ts[a]), Math.log(ts[b]), u - a)), w = 150 * eps(t) / 2, X = z => 226 + 146 * Math.log(z) / Math.log(100), Y = z => 206 - 156 * z / top;
        const pts = seq(41, i => Math.exp(Math.log(t) * i / 40)).map(z => { const k = Math.floor(z + 1e-9), f = Math.max(0, z - k); return [X(z), Y(sumTo(p, k) + f * (k + 1) ** (-2 * p) / 4)]; });
        return R(24, 56, 150, 150, 's3', {r: 2}) + R(24, 206 - w, w, w, 'g', {r: 1}) + T(99, 226, 'ngã rẽ một', {z: 12, c: 'd'}) + T(99, 46, `ván ${N(t, 0)}: cửa ${N(w * w / 22500, t > 40 ? 6 : 4)}`, {z: 13, w: 700})
          + axes(226, 50, 146, 156, '', '') + T(299, 34, 'số lần ghé cộng dồn', {z: 12, c: 'd'}) + T(230, 226, 'ván 1', {z: 12, c: 'd'}) + T(372, 226, '100', {z: 12, c: 'd'}) + (t > 1.01 ? P(pts, 'b') : '') + C(...pts.at(-1), 5, 'o')
          + (s(5) && lim < top ? L(226, Y(lim), 376, Y(lim), 'r', {da: '5 4', o: s(5)}) + T(376, Y(lim) - 14, 'trần ' + N(lim), {a: 'end', z: 13, c: 'r', o: s(5)}) : '') + T(200, 250, 'cạnh ô xanh là ε/2, diện tích là xác suất ghé', {z: 12, c: 'd'});
      }
    };
  }
};

/* R9: sửa dự đoán ở s thì mục tiêu, vốn tính từ Q(s'), có dời chỗ không */
SCENE.r9cloth = {
  t: 'Kéo một chỗ, cả mạng nhúc nhích',
  q: 'Dự đoán ở $s$ là $0{,}5$, mục tiêu là $0{,}9\\times3=2{,}7$. Kéo dự đoán lên một đoạn rồi tính lại mục tiêu. Nó ở đâu?',
  a: v => v.m === 'net' ? 'Dời lên khoảng $3{,}2$. Kéo $Q(s)$ thì $Q(s\')$ nhích theo, mà mục tiêu tính từ $Q(s\')$.' : v.m === 'tab' ? 'Vẫn ở $2{,}7$. Trong bảng, sửa ô này không đụng tới ô kia.' : 'Vẫn ở $2{,}7$. Mục tiêu tính từ bản sao cũ, nên đứng yên tới lần chép sau.',
  ctl: [['m', 'Q được lưu bằng', [['net', 'một mạng'], ['tab', 'bảng'], ['tgt', 'mạng + target network']]]],
  make(v) {
    const tab = v.m === 'tab', tgt = v.m === 'tgt', kap = tab ? 0 : .5, st = [{q: .5, n: 3, y: 2.7}]; let old = 3;
    for (let i = 1; i < 5; i++) { const z = st.at(-1); if (tgt && i === 4) { old = z.n; st.push({...z, y: .9 * old}); continue; } const d = .5 * (z.y - z.q), n = z.n + kap * d; st.push({q: z.q + d, n, y: .9 * (tgt ? old : n)}); }
    const cells = [.3, .4, 0, .5, .7, 1.4, 2.2, 0, 2.3, 1.5, .8];
    return {
      caps: st.map((z, i) => !i ? 'Dự đoán $Q(s)=0{,}5$. Mục tiêu lấy từ màn hình kế tiếp: $0{,}9\\times Q(s\')=0{,}9\\times3=2{,}7$.' : tgt && i === 4 ? `Giờ mới chép mạng sang bản sao. Mục tiêu nhảy một lần, từ $2{,}7$ lên $${NM(z.y)}$, rồi lại đứng yên.`
        : `Lần ${i}: đi nửa quãng tới mục tiêu, $Q(s)=${NM(z.q)}$. ${tab ? 'Ô $s\'$ không đổi, mục tiêu vẫn là $2{,}7$.' : tgt ? `$Q(s')$ trôi lên $${NM(z.n)}$, nhưng mục tiêu dùng bản sao cũ nên vẫn là $2{,}7$.` : `$Q(s')$ bị kéo theo lên $${NM(z.n)}$, mục tiêu dời tới $${NM(z.y)}$.`}`),
      draw(s) {
        const [q, n, y] = stage(st.map(z => [z.q, z.n, z.y]), s), Y = z => 208 - z * 37, X = x => 60 + x * 280, xn = tab ? .7 : .75, bump = (x, m) => Math.exp(-((x - m) ** 2) / .05), k = bump(.2, .75), f = x => Math.max(0, (q - k * n) / (1 - k * k) * bump(x, .2) + (n - k * q) / (1 - k * k) * bump(x, .75));
        return axes(44, 24, 330, 184, '', 'Q') + T(X(.47), 226, 'các màn hình', {z: 12, c: 'd'})
          + (tab ? cells.map((c, i) => { const z = i === 2 ? q : i === 7 ? n : c; return R(X(i / 10) - 11, Y(z), 22, 208 - Y(z), 'b', {r: 2, o: i === 2 || i === 7 ? .9 : .35}); }).join('') : P(seq(61, i => [X(i / 60), Y(f(i / 60))]), 'b'))
          + C(X(xn), Y(n), 6, 'p') + T(X(xn), Y(n) - 12, `Q(s') = ${N(n)}`, {z: 13, c: 'p', w: 700}) + L(X(.2) - 24, Y(y), X(.2) + 24, Y(y), 'o', {w: 3}) + T(X(.2), Y(y) - 9, `mục tiêu ${N(y)}`, {z: 13, c: 'o', w: 700})
          + (Y(q) - Y(y) > 15 ? L(X(.2), Y(q) - 9, X(.2), Y(y) + 4, 'o', {ar: 1, w: 1.5}) : '') + C(X(.2), Y(q), 6, 'r') + T(X(.2) - 15, Y(q) + (y - q < .8 ? 8 : -6), N(q), {a: 'end', z: 13, c: 'r', w: 700}) + T(X(.2), 226, 's', {z: 14}) + T(X(xn), 226, 's\'', {z: 14}) + T(200, 250, 'số minh họa, mỗi lần đi nửa quãng', {z: 12, c: 'd'});
      }
    };
  }
};

/* R13: leo lên được cộng, tụt xuống phải trả */
SCENE.r13climb = {
  t: 'Leo dốc được cộng, tụt dốc phải trả',
  q: 'Đường thẳng được $1$, đường vòng qua đỉnh được $0{,}9$: kém nhau $0{,}1$. Thưởng thêm theo độ cao rồi thì khoảng cách ấy thành bao nhiêu?',
  a: v => +v.e ? `Rộng ra thành $${NM(.1 + .09 * v.e, 3)}$. Đích có độ cao, và đường ngắn hưởng phần dư ấy nhiều hơn vì tới sớm hơn.` : 'Vẫn đúng $0{,}1$. Cả hai đường cùng bị trừ $0{,}4$, độ cao của chỗ xuất phát.',
  ctl: [['e', 'Độ cao ở đích', [['0', '0'], ['0.5', '0,5'], ['1', '1']]]],
  make(v) {
    const e = +v.e, g = .9, a = g * e - .4, b1 = g * .8 - .4, b2 = g * (g * e - .8), GA = 1 + a, GB = .9 + b1 + b2, sg = z => (z < 0 ? '-' : '+') + NM(Math.abs(z), 3), ns = z => (z < 0 ? '−' : '+') + N(Math.abs(z), 3);
    return {
      caps: [`Chỗ xuất phát cao $0{,}4$, đỉnh giữa đường cao $0{,}8$, đích cao $${NM(e)}$. Return gốc: đường thẳng $1$, đường vòng $0{,}9$.`, `Đường thẳng đi một bước, từ $0{,}4$ tới đích: thưởng thêm $0{,}9\\times${NM(e)}-0{,}4=${sg(a)}$.`,
        'Đường vòng leo lên đỉnh trước: thưởng thêm $0{,}9\\times0{,}8-0{,}4=+0{,}32$. Tạm thời nó có vẻ được ưu ái.', `Bước sau nó phải trả lại: $${sg(b2)}$, đã chiết khấu. Khoản $0{,}72$ vừa ứng cho đỉnh bị đòi lại đủ.`,
        `Return mới: $${NM(GA, 3)}$ và $${NM(GB, 3)}$, kém nhau $${NM(GA - GB, 3)}$. ${e ? 'Phần dư ở đích không chia đều cho hai đường.' : 'Khoảng cách y nguyên.'}`],
      draw(s) {
        const Y = z => 206 - z * 115, X = [34, 104, 174], pt = [[X[0], Y(.4)], [X[1], Y(.8)], [X[2], Y(e)]], bar = (x, from, to, u, t) => { const z = mix(from, to, u), c = to < from ? 'r' : 'g'; return R(x, Math.min(Y(from), Y(z)), 30, Math.abs(Y(from) - Y(z)), c, {r: 2}) + (u > .9 ? T(x + 15, to < from ? Y(to) + 15 : Y(to) - 6, t, {z: 12, w: 700, c}) : ''); };
        return P([[X[0] - 14, Y(.3)], ...seq(41, i => { const u = i / 40, z = u < .5 ? mix(.4, .8, .5 - .5 * Math.cos(u * 2 * Math.PI)) : mix(.8, e, .5 - .5 * Math.cos((u - .5) * 2 * Math.PI)); return [mix(X[0], X[2], u), Y(z)]; }), [X[2] + 14, Y(e)], [X[2] + 14, 206], [X[0] - 14, 206]], 'd', {f: 's3', z: 1, w: 1.5})
          + L(...pt[0], mix(pt[0][0], pt[2][0], s(1)), mix(pt[0][1], pt[2][1], s(1)), 'b', {w: 3}) + L(...pt[0], mix(pt[0][0], pt[1][0], s(2)), mix(pt[0][1], pt[1][1], s(2)), 'p', {w: 3}) + (s(3) ? L(...pt[1], mix(pt[1][0], pt[2][0], s(3)), mix(pt[1][1], pt[2][1], s(3)), 'p', {w: 3}) : '')
          + pt.map((q, i) => C(...q, 5, 't') + T(q[0], 224, ['đầu', 'đỉnh', 'đích'][i], {z: 12, c: 'd'})).join('') + L(206, 206, 394, 206, 'd', {w: 1.5})
          + R(212, Y(1), 30, 115, 'b', {r: 2, o: .8}) + bar(246, 1, GA, s(1), ns(a)) + R(292, Y(.9), 30, 103.5, 'p', {r: 2, o: .8}) + bar(326, .9, .9 + b1, s(2), ns(b1)) + bar(362, .9 + b1, GB, s(3), ns(b2))
          + T(227, Y(1) - 6, '1', {z: 13}) + T(307, Y(.9) - 6, '0,9', {z: 13}) + T(244, 224, 'thẳng', {z: 12, c: 'b'}) + T(342, 224, 'vòng', {z: 12, c: 'p'}) + (s(4) ? T(244, 246, 'còn ' + N(GA, 3), {w: 700, c: 'b', o: s(4)}) + T(342, 246, 'còn ' + N(GB, 3), {w: 700, c: 'p', o: s(4)}) : '');
      }
    };
  }
};

/* R15: tin về phần thưởng lùi dần về đầu đường, bằng chân hay bằng đầu */
SCENE.r15dyna = {
  t: 'Một ván thật, nhiều lần nghĩ lại',
  q: 'Đường có năm ô, ô cuối có thưởng. Đi xong ván đầu, cần thêm bao nhiêu bước thật để ô đầu tiên biết tin?',
  a: v => v.m === 'that' ? 'Thêm 20 bước thật. Mỗi ván chỉ đưa tin lùi được một ô, nên phải đi lại bốn ván.' : v.m === 'nghi' ? 'Không bước nào. Bốn lần hỏi mô hình là đủ đưa tin về tới ô đầu.' : 'Không bước nào, nhưng tin mang về là tin sai, vì mô hình tưởng thưởng gấp đôi.',
  ctl: [['m', 'Sau ván đầu', [['nghi', 'nghĩ lại trong đầu'], ['that', 'đi thật thêm'], ['ao', 'nghĩ, mô hình sai']]]],
  make(v) {
    const real = v.m === 'that', rew = v.m === 'ao' ? 2 : 1, Q = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 1]]; for (let k = 2; k < 6; k++) { const z = [...Q.at(-1)]; z[4] = rew; z[5 - k] = .9 * z[6 - k]; Q.push(z); }
    const steps = k => k ? real ? 5 * k : 5 : 0;
    return {
      caps: Q.map((z, k) => k === 0 ? 'Bảng Q còn trống. Đi hết đường là 5 bước thật, thưởng $1$ nằm sau ô cuối. Ở đây $\\gamma=0{,}9$, $\\alpha=1$.' : k === 1 ? 'Xong ván đầu, chỉ ô 5 được sửa, thành $1$. Lúc đi qua bốn ô trước, phía sau chúng vẫn còn bằng $0$.'
        : real ? `Đi lại cả ván thứ ${k}: ô ${6 - k} thành $${NM(z[5 - k], 3)}$. Tổng cộng ${5 * k} bước thật.` : `${k === 2 && rew === 2 ? 'Nghĩ lại ô 5, mô hình bảo thưởng $2$. Rồi nghĩ' : 'Nghĩ'} lại ô ${6 - k}: thành $0{,}9\\times${NM(z[6 - k], 3)}=${NM(z[5 - k], 3)}$. ${k === 5 ? rew === 2 ? 'Giá trị thật chỉ là $0{,}656$.' : 'Đúng giá trị thật, vẫn chỉ 5 bước thật.' : 'Không thêm bước thật nào.'}`),
      draw(s, k) {
        const z = stage(Q, s), X = i => 40 + i * 62, H = 46, col = v.m === 'ao' ? 'r' : 'g', walk = (real ? k > 0 : k === 1) ? s(k) : k ? 1 : 0, top = 138 - H * (k > 1 ? Q[k][6 - k] : 0);
        return z.map((q, i) => R(X(i) + 8, 166 - q * H, 34, q * H, i === 4 && k < 2 ? 'g' : col, {r: 2}) + T(X(i) + 25, 160 - q * H, N(q, 3), {z: 13, w: 700, c: q ? 't' : 'd'}) + R(X(i), 170, 50, 30, 's3', {s: 'l'}) + T(X(i) + 25, 190, 'ô ' + (i + 1), {z: 12, c: 'd'})).join('')
          + C(372, 185, 13, 'o') + T(372, 190, '1', {w: 700}) + C(mix(X(0) + 25, 352, walk), 211, 5, 'b')
          + (!real && k > 1 ? P(seq(21, i => { const a = X(6 - k) + 25, b = X(5 - k) + 25, u = i / 20 * s(k); return [mix(a, b, u), top - 14 * Math.sin(Math.PI * u)]; }), 'p', {da: '5 4'}) + T(X(5 - k) + 56, top - 22, 'hỏi mô hình', {z: 12, c: 'p'}) : '')
          + T(20, 242, `bước thật: ${steps(k)}`, {a: 'start', w: 700, c: 'b'}) + T(380, 242, `lần nghĩ: ${real || k < 2 ? 0 : k - 1 + (rew === 2 ? 1 : 0)}`, {a: 'end', w: 700, c: 'p'});
      }
    };
  }
};
