{ const K = ANIM_V5.kit;
/* Mỗi bài một cảnh riêng, bản không gian: SF2, MT1, R6, R7, R8, R9, R13, R15. */
const {N, NM, mix, sum, seq, clamp, stage} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), hop = u => Math.sin(Math.PI * u);
/* Mặt trơn đi qua đúng vài điểm cho trước. */
const through = (P, V, r) => {
  const g = (a, b) => Math.exp(-((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / (2 * r * r)), M = P.map((a, i) => [...P.map(b => g(a, b)), V[i]]), n = P.length;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; M[j] = M[j].map((x, k) => x - f * M[i][k]); }
  const w = M.map((q, i) => q[n] / q[i]); return (x, y) => sum(P.map((a, i) => w[i] * g(a, [x, y])));
};

/* SF2. Ngang: vị trí trong chuỗi. Sâu: ba cách chấm. Khối nhô lên là token có nhãn. */
SPACE.sf2masks = {
  view: {at: [-.22, .1, .52], span: 5.8, yaw: -9, pitch: 36, floor: -.04},
  make(v) {
    const len = +v.c, W = ['Nay', 'nóng', 'không', 'gọi', 'đo()', '38°', 'Nóng', '<hết>'], who = [0, 0, 0, 1, 1, 2, 1, 1], col = ['d', 'b', 'o'], by = ['người dùng viết', 'trợ lý viết', 'công cụ trả về'];
    const on = [i => i > 0, i => i > 2, i => who[i] === 1], n = on.map(f => W.filter((_, i) => i < len && f(i)).length), name = ['cả chuỗi', 'hoàn thành', 'chỉ trợ lý'], G = .66, X = i => (i - 3.5) * G, Y = r => -1.35 + r * .98, S = [1.75, .72];
    return {n, draw(w, s) {
      const cut = X(len) - G / 2;
      W.forEach((a, i) => { const live = i < len; w.box([X(i), S[0], live ? S[1] : .12], [G * .9, .42, live ? .42 : .2], col[who[i]], {o: live ? 1 : .25, tip: live ? `“${a}”: ${by[who[i]]}` : `“${a}” đã bị cắt mất`}); if (live) w.text([X(i), S[0] - .21, S[1]], a, {z: 12, w: 700, dy: i % 2 ? 19 : -19}); });
      w.box([X((len - 1) / 2), S[0], S[1] - .25], [len * G, .5, .06], 's3');
      name.forEach((m, r) => {
        const u = s(r + 1);
        W.forEach((a, i) => {
          const live = i < len, hit = live && on[r](i), late = i / 8 * .45, q = ease(part(u, late, late + .55)), tool = hit && i === 5 && s(4) > .4;
          w.box([X(i), Y(r), .02], [G * .9, .62, .04], 's3', {o: live ? 1 : .3, tip: !live ? 'Phần đã bị cắt' : u < 1 ? 'Chưa quyết định chấm hay không' : i ? `“${a}”: nhãn $-100$, không chấm` : 'Token đầu tiên, không ai phải đoán nó'});
          if (hit && q > 0) { const h = .5 + (tool ? .28 * hop(Math.min(1, s(4)) * .5) : 0), p = w.lerp([X(i), S[0], S[1]], [X(i), Y(r), .04 + h / 2], q); p[2] += .5 * hop(q); w.box(p, [G * .8, .5, mix(.36, h, q)], tool ? 'o' : 'g', {tip: tool ? 'Bắt mô hình học bịa ra kết quả của công cụ' : `“${a}”: có nhãn, được chấm`}); }
        });
        w.text([X(0) - .36, Y(r), .02], m, {a: 'end', dx: -3, dy: 4, z: 13, c: 'd'}); if (u > .9) w.text([X(7) + .45, Y(r), .1], String(n[r]), {a: 'start', dx: 5, dy: 3, z: 18, w: 700, c: n[r] ? 'g' : 'r'});
      });
      w.sheet([cut, Y(0) - .45, 0], [0, S[0] - Y(0) + .75, 0], [0, 0, 1.05], 'r', {o: len < 8 ? .3 : .14}); w.grip('cut', [cut, Y(0) - .52, .12], {r: .13, c: 'r', move: 'x', label: 'Chỗ cắt chuỗi', val: `giữ ${len} token`});
    }};
  },
  say({k, v}) { const n = SPACE.sf2masks.make(v).n; return k < 1 ? 'Kệ phía sau là chuỗi token, ba dãy phía trước là ba cách chấm. Kéo núm đỏ để cắt ngắn chuỗi.' : `Giữ ${v.c} token đầu: ba cách chấm cho ${n[0]}, ${n[1]} và ${n[2]} nhãn.${n[1] ? '' : ' Hai cách sau không còn gì để học.'}`; },
  grab: {cut(p, {set}) { set('c', clamp(Math.round(p[0] / .66 + 4), 1, 8)); }}
};

/* MT1. Cao: loss của token. Ngang: phần của token trong trung bình. Sâu: trọng số của lĩnh vực. Thể tích là loss. */
SPACE.mt1volume = {
  view: {at: [0, 0, .62], span: 4.5, yaw: -28, pitch: 31, floor: -.06},
  make(v) {
    const A = [.2, .6, 1, .3], B = [.1, .3, .2, .2], j = +v.m, lam = +v.l, a4 = sum(A) / 4, a3 = (sum(A) - A[j]) / 3, b = sum(B) / 4, all = lam * a3 + (1 - lam) * b, S = 2.9, H = 1.75;
    return {a3, all, draw(w, s) {
      const d = ease(s(2)), l1 = ease(s(1)) * (1 - d), l2 = ease(s(3)), sp = ease(s(4)), f = ease(s(5)), dA = S * mix(1, lam, sp), yA = S / 2 - dA / 2, dB = S - dA, yB = -S / 2 + dB / 2, flat = Math.max(l1, l2);
      w.box([0, 0, -.03], [S + .14, S + .14, .05], 's3', {tip: 'Mặt đáy luôn có diện tích $1$'});
      let x = -S / 2; A.forEach((z, i) => {
        const wi = S * (i === j ? mix(.25, 0, d) : mix(.25, 1 / 3, d)), h = Math.max(.02, mix(mix(mix(z, a4, l1), a3, l2), all, f) * H), gap = .05 * (1 - flat);
        if (wi > .03) { const lift = i === j ? d * .9 : 0; w.box([x + wi / 2, yA, h / 2 + lift], [Math.max(.02, wi - gap), dA - .02, h], i === j ? 'o' : 'b', {o: i === j ? 1 - d : 1, tap: 't' + i, label: `Bỏ token có loss ${N(z)}`, tip: `Token có loss $${NM(z)}$, chiếm $1/${d > .5 ? 3 : 4}$ bề ngang. Chạm để bỏ token này`});
          if (flat < .05 && !(i === j && d)) w.text([x + wi / 2, yA - dA / 2 + .1, h], N(z), {w: 700, dy: -7}); }
        x += wi;
      });
      if (sp) { B.forEach((z, i) => { const h = Math.max(.02, mix(z, all, f) * H * sp); w.box([-S / 2 + (i + .5) * S / 4, yB, h / 2], [S / 4 - .05 * (1 - f), Math.max(.02, dB - .04), h], 'p', {tip: `Lĩnh vực khác, token có loss $${NM(z)}$ (minh họa)`}); }); }
      const lv = f > .5 ? all : l2 ? a3 : a4, sh = Math.max(l1, l2) > .9 && !(f > .05 && f < .95);
      if (sh) { const z = lv * H + .012, y0 = f > .5 ? -S / 2 : S / 2 - dA; w.line([[-S / 2, y0, z], [S / 2, y0, z], [S / 2, S / 2, z], [-S / 2, S / 2, z], [-S / 2, y0, z]], 'g', {r: .022}); w.text([0, S / 2 - .1, z], (f > .5 ? 'loss cả giai đoạn ' : 'mực chung ') + N(lv, 3), {w: 700, c: 'g', z: 14, dy: -16}); }
      w.text([-S / 2 + .3, -S / 2, 0], sp > .5 ? 'lĩnh vực khác' : `mỗi cột rộng 1/${d > .5 ? 3 : 4}`, {c: sp > .5 ? 'p' : 'd', dy: 18, dx: 34, z: 13});
      if (sp > .5) { w.text([-S / 2, S / 2 - dA / 2, 0], 'y khoa', {c: 'b', a: 'end', dx: -8, dy: 8}); w.grip('lam', [-S / 2 - .16, S / 2 - dA, .08], {r: .12, c: 'r', move: 'y', label: 'Trọng số của y khoa', val: 'λ = ' + N(lam)}); }
    }};
  },
  say({k, v}) { const m = SPACE.mt1volume.make(v); return k < 1 ? 'Loss trung bình bằng thể tích của cả khối, vì mặt đáy có diện tích $1$. Chạm một cột để chọn token sẽ bị bỏ.' : k < 4 ? `Không cột nào đổi chiều cao vì mô hình giỏi lên. Chỉ bề ngang của chúng đổi, và mực chung sau khi bỏ là $${NM(m.a3, 3)}$.` : `Kéo núm đỏ để chia lại bề sâu cho hai lĩnh vực. Với $\\lambda=${NM(+v.l)}$, loss chung là $${NM(m.all, 3)}$.`; },
  grab: {lam(p, {set}) { set('l', clamp(Math.round((1.45 - p[1]) / 2.9 * 10) / 10, .1, .9)); }},
  press(id, {set}) { set('m', +id.slice(1)); }
};

/* R6. Sàn: mọi cặp lời đoán (V(s), V(u)). Đi xuống: thêm lượt cập nhật. */
const F6 = {rounds: [0, 1, 2, 4, 7, 12], run(g, u) { const best = [Math.max(.4, g), 1], up = ([a, b]) => [Math.max(.4, g * b), Math.max(1, -.1 + g * b)]; return {best, runs: [[u.x, u.y], [-2, 1.2], [2, .3], [-1, -1], [-2, -2]].map(d => { const l = [[best[0] + d[0], best[1] + d[1]]]; for (let k = 0; k < 13; k++) l.push(up(l.at(-1))); return l; })}; }};
SPACE.r6funnel = {
  view: {at: [0, 0, 1.42], span: 5.5, yaw: -32, pitch: 24, floor: -.04},
  own: () => ({x: 1, y: 2}),
  make(v, u) {
    const g = +v.g, {best, runs} = F6.run(g, u), col = ['r', 'o', 'p', 'b', 't'], Z = k => (12 - k) * .235, rel = (r, k) => { const a = Math.floor(k), b = Math.min(12, a + 1); return [0, 1].map(j => mix(r[a][j], r[b][j], k - a) - best[j]); }, off = k => Math.max(...runs.map(r => Math.max(...rel(r, k).map(Math.abs))));
    const sq = q => { const z = q * 4, i = Math.floor(z) % 4, f = z % 1; return [[-1 + 2 * f, -1], [1, -1 + 2 * f], [1 - 2 * f, 1], [-1, 1 - 2 * f]][i]; };
    return {
      runs, best,
      caps: F6.rounds.map((k, i) => { const z = off(k); return i ? `Sau ${k} lượt: chỗ lệch lớn nhất còn $${z < .0005 ? '0' : NM(z, 3)}$. Cận bảo đảm là $2\\times${NM(g)}^{${k}}\\approx${NM(2 * g ** k, 3)}$.` : 'Năm lời đoán bừa cho ví dụ ở R6.4, chỗ lệch nhất là $2$. Mỗi lượt, ta cập nhật cả hai trạng thái bằng phép $\\max$.'; }),
      draw(w, s) {
        const k = stage(F6.rounds.map(z => [z]), s)[0], box = (q, z, c, r) => w.line(seq(5, i => { const [a, b] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4]; return [a * q, b * q, z]; }), c, {r});
        box(2, Z(0), 'd', .02); w.sheet([-2, -2, Z(0)], [4, 0, 0], [0, 4, 0], 'b', {o: .1});
        if (k > 0) {
          w.skin((a, b) => { const c = b * k, q = 2 * g ** c, [x, y] = sq(Math.min(a, .99999)); return [x * q, y * q, Z(c)]; }, {n: [16, 28], c: 'b', c2: 'p', o: .2, wire: 0});
          seq(Math.floor(k + 1e-6), i => { if (2 * g ** (i + 1) > .03) box(2 * g ** (i + 1), Z(i + 1), 'b', .009); }); if (2 * g ** k > .03) box(2 * g ** k, Z(k), 'b', .022);
          runs.forEach((r, i) => w.line([...seq(Math.floor(k + 1e-6) + 1), k].map(q => [...rel(r, q), Z(q)]), col[i], {r: .026}));
        }
        runs.forEach((r, i) => { const p = rel(r, k), z = k > .01 ? rel(r, k) : p; if (i || k > .01) w.ball([...z, Z(k)], .1, col[i], {tip: `$V(s)=${NM(z[0] + best[0])}$, $V(u)=${NM(z[1] + best[1])}$`}); if (i && k > .01) w.ball([...rel(r, 0), Z(0)], .055, col[i], {tip: 'Lời đoán ban đầu'}); });
        w.grip('me', [u.x, u.y, Z(0)], {r: .13, c: 'r', label: 'Lời đoán của bạn', val: `V(s) = ${N(u.x + best[0])}, V(u) = ${N(u.y + best[1])}`});
        w.text([k > .5 ? 1.1 : -.7, -2, Z(0)], 'V(s)', {c: 'd', dy: k > .5 ? -9 : 15}); w.text([-2, 0, Z(0)], 'V(u)', {c: 'd', dx: -16, dy: 6, a: 'end'}); w.text([2, -2, Z(0)], 'lượt 0', {c: 'd', a: 'start', dx: 8, dy: 6});
        if (k > .5) w.text([2 * g ** k, -2 * g ** k, Z(k)], `lượt ${N(k, 0)}`, {w: 700, a: 'start', dx: 10, dy: 4});
        const e = s(5); if (e) { w.rod([0, 0, 0], [0, 0, Z(0) * e], .03, 'g', {tip: `Đáp án $V^*=(${NM(best[0])};\\,1)$`}); w.text([0, 0, 0], `đáp án (${N(best[0])}; 1)`, {c: 'g', w: 700, a: 'end', dx: -22, dy: 4, o: e}); }
      }
    };
  },
  say({k, u, v}) {
    const {runs, best} = F6.run(+v.g, u), r = runs[0], K1 = F6.rounds[k], d = Math.max(...r[K1].map((x, i) => Math.abs(x - best[i]))), n = r.findIndex(z => Math.abs(z[0] - best[0]) < 1e-9 && Math.abs(z[1] - 1) < 1e-9), del = Math.max(...r[K1].map((x, i) => Math.abs(x - r[K1 + 1][i])));
    return k < 1 ? `Kéo núm đỏ để tự đặt lời đoán ban đầu.${n >= 0 ? ` Lời đoán này sẽ tới đáp án sau ${n} lượt.` : ''}` : `Lời đoán của bạn còn lệch $${NM(d, 3)}$. Residual là $${NM(del, 3)}$, nên chưa biết đáp án ta vẫn chắc nó lệch không quá $${NM(del, 3)}/(1-${NM(+v.g)})=${NM(del / (1 - v.g), 3)}$.`;
  },
  grab: {me(p, {u}) { u.x = clamp(Math.round(p[0] * 10) / 10, -2, 2); u.y = clamp(Math.round(p[1] * 10) / 10, -2, 2); }}
};

/* R7. Ngang: lúc bất ngờ xảy ra. Sâu: lần ghé được nhận. Cao: phần nhận được. */
SPACE.r7trace = {
  view: {at: [.5, -.3, .55], span: 5.5, yaw: -24, pitch: 33, floor: -.03},
  own: () => ({d: 1.6}),
  make(v, u) {
    const c = .9 * +v.l, D = [.32, .56, u.d], M = seq(3, i => seq(3, k => k < i ? 0 : c ** (k - i) * D[k])), S = M.map(sum), back = v.d === 'lui', ord = ['đầu', 'thứ hai', 'thứ ba'], G = 1.02, X = k => (k - 1) * G - .55, Y = i => (i - 1) * G, H = .66, XS = 2.2, st = ['0', '1', '0'], col = ['b', 'p', 'b'];
    return {
      S,
      caps: [`Ván ba bước đi qua trạng thái 0, 1, rồi lại 0. Ba bất ngờ (TD error) là $0{,}32$; $0{,}56$; $${NM(u.d)}$, và $\\gamma\\lambda=${NM(c)}$.`,
        ...back ? ['Bước 1 vừa xong, bất ngờ $0{,}32$ được gửi ngay về lần ghé đầu.', `Bước 2: bất ngờ $0{,}56$ về lần ghé hai trọn vẹn, về lần ghé đầu còn $${NM(M[0][1], 3)}$.`, `Bước 3: bất ngờ $${NM(u.d)}$ về lần ghé ba trọn vẹn, về lần ghé đầu chỉ còn $${NM(M[0][2], 3)}$.`]
          : S.map((z, i) => i === 2 ? `Lần ghé cuối chỉ còn một bất ngờ phía trước: $${NM(u.d)}$.` : `${i ? '' : 'Ván đã xong. '}Lần ghé ${ord[i]} cộng mọi bất ngờ từ nó trở đi: $${NM(z, 3)}$.`),
        `Gom theo từng lần ghé: $${S.map(z => NM(z, 3)).join('$; $')}$.`, `Trạng thái 0 được ghé hai lần nên nhận $${NM(S[0], 3)}+${NM(S[2], 3)}=${NM(S[0] + S[2], 3)}$. Trạng thái 1 nhận $${NM(S[1], 3)}$.`],
      draw(w, s) {
        const a4 = ease(s(4)), a5 = ease(s(5));
        seq(3, i => seq(3, k => w.box([X(k), Y(i), -.01], [G * .94, G * .94, .03], 's3', {o: k < i ? .35 : 1, tip: k < i ? 'Bất ngờ này xảy ra trước lần ghé, nên không liên quan' : `Chỗ dành cho phần mà lần ghé ${i + 1} nhận từ bước ${k + 1}`})));
        seq(3, i => { let base = i === 2 ? a5 * S[0] * H : 0; const row = i === 2 ? mix(Y(2), Y(0), a5) : Y(i);
          seq(3, k => { if (k < i) return; const u1 = s((back ? k : i) + 1), h = M[i][k] * H; if (!u1) { return; }
            const wait = back ? (k - i) * .22 : (k - i) * .22, q = ease(part(u1, wait, wait + .5)), x = mix(X(k), XS, a4), z = a4 * base, up = .5 * hop(a4) * (k - i + 1) * .5;
            if (h > .001 && q > 0) w.box([x, row, z + up + Math.max(.012, h * q) / 2], [.6, .6, Math.max(.012, h * q)], col[i], {tip: `Lần ghé ${i + 1} (trạng thái ${st[i]}) nhận $${NM(M[i][k], 3)}$ từ bất ngờ ở bước ${k + 1}`});
            if (a4 > .05 && h > .001) w.box([X(k), Y(i), h / 2], [.6, .6, h], col[i], {o: .16, tip: `Chỗ cũ của $${NM(M[i][k], 3)}$`});
            if (q > .9 && a4 < .05 && h > .001) w.text([x, Y(i), h], N(M[i][k], 3), {dy: -9, z: 12, w: 700});
            if (u1 < 1 && k > i) { const t = part(u1, wait - .15, wait + .3), from = back ? [X(k), Y(i + 1), M[i + 1][k] * H + .25] : [X(k), Y(i), 1.1]; w.ball(w.add(w.lerp(from, [X(k), Y(i), h + .1], t), [0, 0, .35 * hop(t)]), .085, 'o', {tip: back ? 'Bất ngờ đi ngược về quá khứ, mỗi bước nhạt đi' : 'Lần ghé nhìn tới bất ngờ này ở phía trước'}); }
            if (a4 < .05 && u1 === 1 && k > i) { const l = back ? seq(9, j => { const f = j / 8; return [X(k) + .34, mix(Y(i + 1), Y(i), f), .12 + .3 * hop(f)]; }) : seq(9, j => { const f = j / 8; return [mix(X(k - 1), X(k), f), Y(i) - .36, .1 + .25 * hop(f)]; }); w.line(l, 'o', {r: .013}); }
            base += h; }); });
        if (a4 > .9) { const z = [S[0] + a5 * S[2], S[1]]; w.text([XS, Y(0), z[0] * H], N(z[0], 3), {w: 700, c: 'b', dy: -11, z: 14, o: a5 > 0 && a5 < .9 ? 0 : 1}); w.text([XS, Y(1), z[1] * H], N(z[1], 3), {w: 700, c: 'p', dy: -11, dx: a5 ? -14 : 6, z: 14}); if (!a5) w.text([XS, Y(2), S[2] * H], N(S[2], 3), {w: 700, c: 'b', dy: -11, dx: 8, z: 14}); }
        seq(3, i => w.text([X(0) - .55, Y(i), 0], `ghé ${st[i]}`, {a: 'end', dx: -4, c: col[i], w: 700, z: 13})); seq(3, k => w.text([X(k), Y(0) - .55, 0], `bước ${k + 1}`, {c: 'd', z: 12, dy: 10}));
        const L0 = [X(0) - .2, Y(0) - 1, 0], Lx = q => L0[0] + q * 2.2; w.rod([Lx(0), L0[1], 0], [Lx(1), L0[1], 0], .022, 'd'); w.grip('lam', [Lx(+v.l), L0[1], 0], {r: .11, c: 'o', move: 'x', label: 'λ', val: 'λ = ' + N(+v.l)}); w.text([Lx(1), L0[1], 0], `λ = ${N(+v.l)}`, {a: 'start', dx: 14, dy: 4, c: 'o', w: 700});
        if (s(3) === 1 && a4 < .05) w.grip('last', [X(2) + .3, Y(2) - .3, u.d * H], {r: .1, c: 'r', move: 'z', label: 'Bất ngờ ở bước 3', val: N(u.d)});
      }
    };
  },
  say({k, u, v}) { const S = SPACE.r7trace.make(v, u).S; return k < 3 ? (v.d === 'lui' ? 'Mỗi bất ngờ đi về phía bạn, tức là về quá khứ, và thấp dần theo $\\gamma\\lambda$.' : 'Mỗi lần ghé đứng yên và gom những bất ngờ xảy ra sau nó.') : `Đổi cách tính rồi xem lại: trạng thái 0 vẫn nhận $${NM(S[0] + S[2], 3)}$, trạng thái 1 vẫn nhận $${NM(S[1], 3)}$. Kéo $\\lambda$ hoặc bất ngờ cuối thì hai bên cùng đổi như nhau.`; },
  grab: {lam(p, {set}) { set('l', clamp(Math.round((p[0] + 1.77) / 2.2 * 10) / 10, 0, 1)); }, last(p, {u}) { u.d = clamp(Math.round(p[2] / .66 * 10) / 10, .2, 2.2); }}
};

/* R8. Đi ra xa: các ván sau. Trên mỗi bức tường, ngang và cao là hai lần khám phá, nên ô cửa là xác suất ghé. */
const area8 = (p, n) => { let z = 0; for (let t = 1; t <= n; t++) z += t ** (-2 * p) / 4; return z; }, lim8 = p => p <= .5 ? Infinity : area8(p, 4000) + 4000.5 ** (1 - 2 * p) / (2 * p - 1) / 4;
SPACE.r8doors = {
  view: {at: [.95, 1.9, .9], span: 5.4, yaw: -31, pitch: 19, floor: -.02},
  make(v) {
    const p = +v.p, ts = [1, 2, 5, 10, 30, 100], W = 2.1, Y = t => Math.log(t) / Math.log(100) * 5.4, eps = t => t ** -p, side = t => W * eps(t) / 2, cum = ts.map(t => area8(p, t)), lim = lim8(p), top = Math.max(1, cum[5]) * 1.12, HT = 2.3, TK = [3.05, .2], walls = [1, 2, 3, 5, 7, 10, 17, 30, 55, 100];
    return {cum, lim, draw(w, s, {k}) {
      const f = stage(ts.map((_, i) => [i]), s)[0], a = Math.floor(f), b = Math.min(5, a + 1), t = Math.exp(mix(Math.log(ts[a]), Math.log(ts[b]), f - a)), c = mix(cum[a], cum[b], f - a) / top * HT;
      walls.forEach(q => { const y = Y(q), seen = q <= t + 1e-6, me = Math.abs(q - ts[k]) < 1e-6 && seen, z = side(q); w.line([[0, y, 0], [W, y, 0], [W, y, W], [0, y, W], [0, y, 0]], me ? 't' : 'd', {r: me ? .02 : .009, o: seen ? 1 : .35});
        if (me) w.sheet([0, y, 0], [W, 0, 0], [0, 0, W], 's3', {o: .5}); if (seen) w.sheet([0, y - .012, 0], [z, 0, 0], [0, 0, z], 'g', {o: me ? .95 : .6, tip: `Ván ${q}: $\\varepsilon=${NM(eps(q), 3)}$, xác suất ghé $${NM(eps(q) ** 2 / 4, 5)}$`}); });
      w.rod([0, 0, 0], [0, 5.4, 0], .012, 'd');
      // Bể đếm: mực dâng lên đúng bằng tổng diện tích các ô cửa đã qua.
      const R = .34, ring = (z, col, r) => w.line([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([m, n]) => [TK[0] + m * R, TK[1] + n * R, z]), col, {r});
      w.box([TK[0], TK[1], c / 2], [R * 1.9, R * 1.9, c], 'b', {tip: `Cộng dồn tới ván ${N(t, 0)}: $${NM(mix(cum[a], cum[b], f - a))}$ lần ghé`}); ring(HT, 'd', .012); ring(0, 'd', .012); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([m, n]) => w.rod([TK[0] + m * R, TK[1] + n * R, 0], [TK[0] + m * R, TK[1] + n * R, HT], .009, 'd'));
      const g = s(k); if (k && g < 1) { const z = Math.max(.07, side(ts[k])); w.box(w.add(w.lerp([z / 2, Y(ts[k]), z / 2], [TK[0], TK[1], c], ease(g)), [0, 0, 1.1 * hop(g)]), [z, .04, z], 'g'); }
      w.text([TK[0], TK[1], 0], `${N(mix(cum[a], cum[b], f - a))} lần ghé`, {w: 700, c: 'b', dy: 24});
      if (s(5)) { if (lim < top) { const z = lim / top * HT; ring(z, 'r', .024); w.text([TK[0] - R, TK[1], z], `trần ${N(lim)}`, {c: 'r', w: 700, a: 'end', dx: -8, dy: -12, o: s(5)}); } else w.text([TK[0] - R, TK[1], HT * .5], 'không có trần', {c: 'r', w: 700, a: 'end', dx: -10, o: s(5)}); }
      w.text([W / 2, 0, 0], 'ngã rẽ một', {c: 'd', z: 12, dy: 15}); w.text([0, 0, W * .62], 'ngã rẽ hai', {c: 'd', z: 12, a: 'end', dx: -8}); w.text([0, Y(ts[k]), W], `ván ${ts[k]}`, {w: 700, dy: -9, dx: 6});
      w.grip('edge', [side(10), Y(10) - .03, 0], {r: .11, c: 'o', move: 'x', label: 'Mép ô cửa ở ván 10', val: 'p = ' + N(p)});
    }};
  },
  say({k, v}) { const p = +v.p, z = SPACE.r8doors.make(v); return k < 1 ? 'Mỗi khung là một ván. Ngã rẽ một trúng theo chiều ngang, ngã rẽ hai trúng theo chiều cao, nên ô xanh là xác suất trúng cả hai.' : `Kéo núm cam, mép ô cửa ở ván 10, để đổi tốc độ giảm. Với $p=${NM(p)}$, ${z.lim < Infinity ? `cả đời agent trung bình chỉ ghé $${NM(z.lim)}$ lần.` : 'tổng số lần ghé cứ lớn mãi.'}`; },
  grab: {edge(p, {set}) { set('p', clamp(Math.round(-Math.log10(clamp(p[0] / 1.05, .05, .9)) * 10) / 10, .2, 1.2)); }}
};

/* R9. Sàn: các màn hình, gần nhau là giống nhau. Cao: Q. Mục tiêu của s treo theo Q(s'). */
SPACE.r9cloth = {
  view: {at: [.05, 0, .8], span: 5, yaw: -20, pitch: 27, floor: -.04},
  own: () => ({x: .75, y: .3}),
  make(v, u) {
    const tab = v.m === 'tab', tgt = v.m === 'tgt', A = [-.82, -.02], B = [u.x, u.y], d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, R2 = d2(A, [.75, .3]) / Math.LN2, like = q => Math.exp(-d2(A, q) / R2), kap = tab ? 0 : like(B), H = .46, base = through([A, B], [.5, 3], .62);
    const st = [{q: .5, n: 3, y: 2.7, m: 0}]; let old = 3, om = 0; const old2 = [0, 0, 0, 0, 0];
    for (let i = 1; i < 5; i++) { const z = st.at(-1); if (tgt && i === 4) { old = z.n; om = z.m; st.push({...z, y: .9 * old}); continue; } const d = .5 * (z.y - z.q), n = z.n + kap * d; st.push({q: z.q + d, n, y: .9 * (tgt ? old : n), m: z.m + d}); } old2[4] = om;
    const f = (x, y, m) => Math.max(0, .22 + base(x, y) * (1 - .22 / 3) + (tab ? 0 : m * like([x, y])));
    return {
      kap, st,
      caps: st.map((z, i) => !i ? 'Dự đoán $Q(s)=0{,}5$. Mục tiêu lấy từ màn hình kế tiếp: $0{,}9\\times Q(s\')=0{,}9\\times3=2{,}7$.' : tgt && i === 4 ? `Giờ mới chép mạng sang bản sao. Mục tiêu nhảy một lần, từ $2{,}7$ lên $${NM(z.y)}$, rồi lại đứng yên.`
        : `Lần ${i}: đi nửa quãng tới mục tiêu, $Q(s)=${NM(z.q)}$. ${tab ? 'Ô $s\'$ không đổi, mục tiêu vẫn là $2{,}7$.' : tgt ? `$Q(s')$ trôi lên $${NM(z.n)}$, nhưng mục tiêu dùng bản sao cũ nên vẫn là $2{,}7$.` : `$Q(s')$ bị kéo theo lên $${NM(z.n)}$, mục tiêu dời tới $${NM(z.y)}$.`}`),
      draw(w, s) {
        const [q, n, y, m] = stage(st.map((z, i) => [z.q, z.n, z.y, z.m]), i => ease(s(i))), mo = tgt ? om * ease(s(4)) : 0, no = tgt ? y / .9 : n, g = .4;
        if (tab) seq(11, i => seq(9, j => { const x = (i - 5) * g, yy = (j - 4) * g, ia = Math.round(A[0] / g) === i - 5 && Math.round(A[1] / g) === j - 4, ib = Math.round(B[0] / g) === i - 5 && Math.round(B[1] / g) === j - 4, h = Math.max(.03, (ia ? q : ib ? n : f(x, yy, 0)) * H); w.box([x, yy, h / 2], [g * .9, g * .9, h], ia ? 'r' : ib ? 'p' : 'b', {o: ia || ib ? 1 : .9, tip: ia ? `Ô $s$: $${NM(q)}$` : ib ? `Ô $s'$: $${NM(n)}$` : 'Một ô khác, không ai đụng tới'}); }));
        else w.surf((x, yy) => f(x, yy, m) * H, {x: [-2.2, 2.2], y: [-1.8, 1.8], n: [44, 36], c: 'b', c2: 'p', lo: 0, hi: 2, o: tgt ? .5 : 1, wire: 4});
        if (tgt) w.surf((x, yy) => f(x, yy, mo) * H + .015, {x: [-2.2, 2.2], y: [-1.8, 1.8], n: [22, 18], c: 'o', o: .5, wire: 2});
        const P = tab ? [Math.round(A[0] / g) * g, Math.round(A[1] / g) * g] : A, Q = tab ? [Math.round(B[0] / g) * g, Math.round(B[1] / g) * g] : B, a = [...P, q * H], b = [...Q, n * H], t = [...P, y * H + .04], bb = [...Q, no * H];
        w.ball(w.add(a, [0, 0, .09]), .11, 'r', {tip: `Dự đoán $Q(s)=${NM(q)}$`}); w.ring(t, .3, [0, 0, 1], 'o', {r: .035, tip: `Mục tiêu $0{,}9\\times${NM(no)}=${NM(y)}$`}); if (y - q > .5) w.arrow(w.add(a, [0, 0, .17]), w.add(t, [0, 0, -.03]), 'o', {r: .022});
        w.dash(w.add(bb, [0, 0, .1]), w.add(t, [.3, 0, 0]), 'o', {r: .015}); if (tgt && Math.abs(no - n) > .05) w.ball(bb, .08, 'o', {tip: `Bản sao cũ vẫn nhớ $Q(s')=${NM(no)}$`});
        w.grip('next', w.add(b, [0, 0, .06]), {r: .12, c: 'p', label: 'Màn hình kế tiếp s′', val: `giống s ${N(100 * like(B), 0)}%`, tip: `$Q(s')=${NM(n)}$`});
        w.text(t, `mục tiêu ${N(y)}`, {c: 'o', w: 700, dy: -15, dx: -12}); w.text(a, `Q(s) ${N(q)}`, {c: 'r', w: 700, a: 'end', dx: -14, dy: 12}); w.text(b, `Q(s') ${N(n)}`, {c: 'p', w: 700, a: 'start', dx: 13, dy: -9});
      }
    };
  },
  say({k, u, v}) { const {kap, st} = SPACE.r9cloth.make(v, u), z = st[k]; return v.m === 'tab' ? 'Mỗi ô là một cột riêng. Cột đỏ lớn lên, không cột nào khác nhúc nhích.' : `Kéo $s'$ lại gần hay ra xa $s$. Lúc này nâng $Q(s)$ lên $1$ thì $Q(s')$ lên theo $${NM(kap)}$${k ? `, và mục tiêu đã dời ${z.y - 2.7 > .005 ? `$${NM(z.y - 2.7)}$` : 'đúng $0$'}` : ''}.`; },
  grab: {next(p, {u}) { let x = p[0] + .82, y = p[1] + .02; const n = Math.hypot(x, y) || 1, r = Math.max(1, n); x = x / n * r - .82; y = y / n * r - .02; u.x = clamp(Math.round(x * 20) / 20, .2, 1.5); u.y = clamp(Math.round(y * 20) / 20, -1.4, 1.4); }}
};

/* R13. Sàn: nơi agent đứng. Cao: thế năng. Sổ bên cạnh ghi từng khoản cộng, trừ. */
const A13 = [-1.55, -.75], G13 = [1.95, -.6], M13 = [.1, .75], hill = e => { const f = through([A13, M13, G13], [.4, .8, e], .95); return (x, y) => Math.max(0, f(x, y)); };
SPACE.r13climb = {
  view: {at: [-.78, 0, .6], span: 5.65, yaw: 9, pitch: 30, floor: -.03},
  own: () => ({x: M13[0], y: M13[1]}),
  make(v, u) {
    const e = +v.e, g = .9, F = hill(e), pm = F(u.x, u.y), a = g * e - .4, b1 = g * pm - .4, b2 = g * (g * e - pm), GA = 1 + a, GB = .9 + b1 + b2, sg = z => (z < 0 ? '-' : '+') + NM(Math.abs(z), 3), ns = z => (z < 0 ? '−' : '+') + N(Math.abs(z)), H = 1.35, on = (p, up = .07) => [p[0], p[1], F(p[0], p[1]) * H + up], road = (p, q) => seq(17, i => on([mix(p[0], q[0], i / 16), mix(p[1], q[1], i / 16)]));
    const way = (P, t) => { const n = t * (P.length - 1), k = Math.floor(n), l = P.slice(0, k + 1); if (k < P.length - 1) l.push(P[k].map((x, i) => mix(x, P[k + 1][i], n - k))); return l; };
    return {
      pm, b1, b2, GA, GB,
      caps: [`Chỗ xuất phát cao $0{,}4$, chỗ ghé giữa đường cao $${NM(pm)}$, đích cao $${NM(e)}$. Return gốc: đường thẳng $1$, đường vòng $0{,}9$.`, `Đường thẳng đi một bước, từ $0{,}4$ tới đích: thưởng thêm $0{,}9\\times${NM(e)}-0{,}4=${sg(a)}$.`,
        `Đường vòng ghé chỗ giữa trước: thưởng thêm $0{,}9\\times${NM(pm)}-0{,}4=${sg(b1)}$. ${b1 > 0 ? 'Tạm thời nó có vẻ được ưu ái.' : 'Lần này chưa được lợi gì.'}`, `Bước sau nó phải trả lại: $${sg(b2)}$, đã chiết khấu. Khoản $${NM(.9 * pm)}$ vừa ứng cho chỗ giữa bị đòi lại đủ.`,
        `Return mới: $${NM(GA, 3)}$ và $${NM(GB, 3)}$, kém nhau $${NM(GA - GB, 3)}$. ${e ? 'Phần dư ở đích không chia đều cho hai đường.' : 'Khoảng cách y nguyên.'}`],
      draw(w, s) {
        const s1 = ease(s(1)), s2 = ease(s(2)), s3 = ease(s(3)), M = [u.x, u.y], pa = road(A13, G13), p1 = road(A13, M), p2 = road(M, G13);
        w.surf((x, y) => F(x, y) * H, {x: [-2.2, 2.5], y: [-1.5, 1.6], n: [46, 32], c: 's3', c2: 'g', lo: 0, hi: 1.25, o: 1, wire: 4});
        w.line(pa, 'b', {r: .028, o: .4}); w.line([...p1, ...p2.slice(1)], 'p', {r: .028, o: .4});
        if (s1) { const l = way(pa, s1); w.line(l, 'b', {r: .035}); if (s1 < 1) w.ball(w.add(l.at(-1), [0, 0, .1]), .12, 'b'); }
        if (s2) { const l = [...way(p1, s2), ...(s3 ? way(p2, s3).slice(1) : [])]; w.line(l, 'p', {r: .035}); if (s(4) < .5) w.ball(w.add(l.at(-1), [0, 0, .1]), .12, 'p'); }
        // Độ cao của từng nơi là một cây cột mảnh.
        w.ball(on(A13), .1, 't', {tip: 'Xuất phát, độ cao $0{,}4$'}); w.text(on(A13), 'đầu 0,4', {dy: 21, dx: 4, a: 'start', z: 12}); w.grip('mid', on(M, .1), {r: .13, c: 'p', label: 'Chỗ ghé giữa đường', val: `cao ${N(pm)}`, tip: `Chỗ ghé giữa đường, độ cao $${NM(pm)}$`}); w.text(on(M, .1), `cao ${N(pm)}`, {dy: -15, w: 700, c: 'p'});
        w.rod([...G13, 0], on(G13, .08), .02, 'o'); w.grip('goal', on(G13, .1), {r: .12, c: 'o', move: 'z', label: 'Độ cao ở đích', val: N(e)}); w.text(on(G13), `đích ${N(e)}`, {dy: 22, z: 12, c: 'o', w: 700});
        // Sổ.
        const y = -.9, L = -3.95, W = .3, bar = (x, from, to, t, tip, dx = 0) => { const z = mix(from, to, t); w.box([x, y, (from + z) / 2 * H], [W, .3, Math.max(.012, Math.abs(z - from) * H)], to < from ? 'r' : 'g', {tip}); if (t > .9) w.text([x, y - .15, to < from ? to * H : to * H], ns(to - from), {z: 12, w: 700, c: to < from ? 'r' : 'g', dy: to < from ? 13 : -9, dx}); };
        w.box([L + .86, y, -.015], [2.2, .5, .03], 's3'); w.box([L, y, H / 2], [W, .3, H], 'b', {tip: 'Return gốc của đường thẳng: $1$'}); w.box([L + 1, y, .45 * H], [W, .3, .9 * H], 'p', {tip: 'Return gốc của đường vòng: $0{,}9$'});
        if (!s2) w.text([L + 1, y - .15, .9 * H], '0,9', {dy: -9, c: 'p', w: 700}); if (!s1) w.text([L, y - .15, H], '1', {dy: -9, c: 'b', w: 700});
        if (s1) bar(L + .34, 1, GA, s1, 'Thưởng thêm của đường thẳng'); if (s2) bar(L + 1.34, .9, .9 + b1, s2, 'Thưởng thêm khi tới chỗ giữa', -7); if (s3) bar(L + 1.72, .9 + b1, GB, s3, 'Trả lại khi rời chỗ giữa', 9);
        const o = s(4); w.text([L + .1, y - .25, 0], o ? `còn ${N(GA, 3)}` : 'thẳng', {c: 'b', w: 700, dy: 15, z: 13}); w.text([L + 1.35, y - .25, 0], o ? `còn ${N(GB, 3)}` : 'vòng', {c: 'p', w: 700, dy: 15, z: 13});
      }
    };
  },
  say({k, u, v}) { const z = SPACE.r13climb.make(v, u); return k < 2 ? 'Kéo chỗ ghé giữa đường tới bất cứ đâu trên đồi, hoặc nâng độ cao ở đích.' : k < 3 ? `Đứng ở chỗ cao $${NM(z.pm)}$, đường vòng tạm có $${NM(.9 + z.b1, 3)}$. Khoản này chưa chắc giữ được.` : `Chỗ ghé cao $${NM(z.pm)}$ hay bao nhiêu thì tổng của đường vòng vẫn là $${NM(z.GB, 3)}$. Chỉ hai đầu đường là còn dấu vết.`; },
  grab: {mid(p, {u}) { u.x = clamp(Math.round(p[0] * 20) / 20, -1, 1.3); u.y = clamp(Math.round(p[1] * 20) / 20, -.3, 1.3); }, goal(p, {set}) { set('e', clamp(Math.round((p[2] - .1) / 1.35 * 10) / 10, 0, 1)); }}
};

/* R15. Gần: đường thật. Giữa: bảng Q. Xa và cao: bản sao của thế giới trong đầu agent. */
SPACE.r15dyna = {
  view: {at: [.2, 0, .72], span: 5.5, yaw: -14, pitch: 25, floor: -.04},
  own: () => ({r: {}}),
  make(v, u) {
    const real = v.m === 'that', rew = real ? 1 : u.r[v.m] ?? (v.m === 'ao' ? 2 : 1), off = Math.abs(rew - 1) > 1e-9, Q = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 1]]; for (let k = 2; k < 6; k++) { const z = [...Q.at(-1)]; z[4] = rew; z[5 - k] = .9 * z[6 - k]; Q.push(z); }
    const G = 1, X = i => (i - 2.2) * G, H = .72, YR = -1.45, YQ = -.1, YM = 1.5, ZM = 1.15, col = off ? 'r' : 'g';
    return {
      rew, Q,
      caps: Q.map((z, k) => k === 0 ? 'Bảng Q còn trống. Đi hết đường là 5 bước thật, thưởng $1$ nằm sau ô cuối. Ở đây $\\gamma=0{,}9$, $\\alpha=1$.' : k === 1 ? 'Xong ván đầu, chỉ ô 5 được sửa, thành $1$. Lúc đi qua bốn ô trước, phía sau chúng vẫn còn bằng $0$.'
        : real ? `Đi lại cả ván thứ ${k}: ô ${6 - k} thành $${NM(z[5 - k], 3)}$. Tổng cộng ${5 * k} bước thật.` : `${k === 2 && off ? `Nghĩ lại ô 5, mô hình bảo thưởng $${NM(rew, 1)}$. Rồi nghĩ` : 'Nghĩ'} lại ô ${6 - k}: thành $0{,}9\\times${NM(z[6 - k], 3)}=${NM(z[5 - k], 3)}$. ${k === 5 ? off ? 'Giá trị thật là $0{,}656$.' : 'Đúng giá trị thật, vẫn chỉ 5 bước thật.' : 'Không thêm bước thật nào.'}`),
      draw(w, s, {k}) {
        const e = s(k), z = stage(Q, i => i > 1 ? ease(part(s(i), .72, 1)) : i === 1 ? ease(part(s(1), .85, 1)) : 1), moving = (real ? k > 0 : k === 1) && e < 1;
        // Đường thật.
        w.box([.05, YR, -.01], [5.6, .62, .04], 's3'); seq(5, i => { w.box([X(i), YR, .03], [.8, .5, .05], 's3', {tip: `Ô ${i + 1} ngoài đời`}); w.text([X(i), YR - .25, 0], `ô ${i + 1}`, {c: 'd', z: 12, dy: 12}); });
        w.ball([X(5) - .1, YR, .22], .2, 'o', {tip: 'Phần thưởng thật: $1$'}); const at = moving ? mix(0, 4.75, e) : k ? 4.45 : 0; w.ball([X(at), YR, .22 + (moving ? .14 * Math.abs(Math.sin(at * Math.PI)) : 0)], .15, 'b', {tip: 'Agent đi ngoài đời'});
        // Bảng Q.
        seq(5, i => { const h = Math.max(.03, z[i] * H); w.box([X(i), YQ, h / 2], [.6, .5, h], z[i] < .001 ? 's3' : i === 4 && k < 2 ? 'g' : col, {tip: `$Q$ của ô ${i + 1}: $${NM(z[i], 3)}$`}); if (z[i] > .001 || !k) w.text([X(i), YQ - .25, h], N(z[i], 3), {w: 700, dy: -8, c: z[i] ? 't' : 'd'}); if (s(5) === 1 && off) w.ring([X(i), YQ, .9 ** (4 - i) * H], .4, [0, 0, 1], 'g', {r: .02, m: 24, tip: `Giá trị thật: $${NM(.9 ** (4 - i), 3)}$`}); });
        // Bản sao trong đầu, được ghi lại sau ván đầu.
        const know = real ? 0 : ease(part(s(1), .6, 1)); if (!real) { w.box([.05, YM, ZM - .05], [5.6, .7, .04], 'p', {o: .16 + .14 * know, tip: 'Mô hình: điều agent nhớ về thế giới'}); seq(5, i => { const o = .25 + .75 * know; w.box([X(i), YM, ZM + .03], [.7, .5, .06], 'p', {o, tip: `Ô ${i + 1} trong trí nhớ`}); if (i < 4 && know) w.arrow([X(i) + .36, YM, ZM + .1], [X(i) + .66, YM, ZM + .1], 'p', {r: .025, o: know}); });
          if (know > .9) { const p = [X(5) - .1, YM, ZM + rew * .5]; w.rod([p[0], p[1], ZM], p, .025, 'd'); w.grip('rew', p, {r: .17, c: off ? 'r' : 'o', move: 'z', label: 'Phần thưởng mà mô hình tưởng', val: N(rew, 1)}); w.text(p, N(rew, 1), {w: 700, a: 'end', dx: -13, dy: -4, c: off ? 'r' : 'o'}); }
          w.text([X(0) - .35, YM + .35, ZM], 'mô hình trong đầu', {c: 'p', w: 700, a: 'start', dy: -26}); }
        if (!real && k > 1 && e < .8) { const j = 6 - k, a = [X(j), YQ, z[j] * H + .1], b = [X(j - 1), YQ, .12], P = [a, [X(j), YM - .2, ZM + .3], [X(j - 1), YM - .2, ZM + .3], b], t = part(e, 0, .78) * 2.9999, q = Math.floor(t); w.ball(w.lerp(P[q], P[q + 1], t % 1), .12, 'o', {tip: 'Tin về phần thưởng đi qua mô hình'}); w.line([...P.slice(0, q + 1), w.lerp(P[q], P[q + 1], t % 1)], 'o', {r: .014}); }
        const steps = k ? real ? 5 * (k - 1) + Math.round(5 * e) : k === 1 ? Math.round(5 * e) : 5 : 0; w.hud(14, 290, `bước thật: ${steps}`, {a: 'start', w: 700, c: 'b'}); w.hud(386, 290, `lần nghĩ: ${real || k < 2 ? 0 : k - 1 + (off ? 1 : 0)}`, {a: 'end', w: 700, c: 'p'});
      }
    };
  },
  say({k, u, v}) { const {rew, Q} = SPACE.r15dyna.make(v, u); return k < 1 ? 'Phía trước là đường thật, ở giữa là bảng Q. Mỗi bước trên đường thật đều tốn công.' : v.m === 'that' ? 'Không dùng mô hình thì tin chỉ lùi được một ô sau mỗi ván đi lại từ đầu.' : `Kéo quả cầu thưởng trong mô hình lên xuống. Mô hình tưởng $${NM(rew, 1)}$ thì ô đầu cuối cùng sẽ tin $${NM(Q[5][0], 3)}$, còn giá trị thật là $0{,}656$.`; },
  grab: {rew(p, {u, v}) { u.r = {...u.r, [v.m]: clamp(Math.round((p[2] - 1.15) / .5 * 10) / 10, .2, 2.5)}; }}
};

}
