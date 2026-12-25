{ const K = ANIM_V5.kit;
/* Dải điểm xoắn theo thời gian, địa hình của mô hình có ngọn giả, ba mái nhà gộp điểm, bậc thang thử lại, mặt phẳng chạm mặt cong, cao nguyên của phép cắt, ba trận đấu trong không gian logit. */
const {N, NM, pc, mix, sum, seq, clamp} = K, FILM = ANIM_V5.scenes;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const along = (list, s) => { let z = list[0]; for (let i = 1; i < list.length; i++) z = mix(z, list[i], ease(s(i))); return z; };
const sgn = z => (z < 0 ? '−' : '+') + N(Math.abs(z));

/* Ngang là cách xuất phát (từ B tới A), sâu là thời gian, cao là tổng điểm. Trừ g mỗi bước thì dải điểm nằm xuống và lộ ra bias. */
SPACE.r16bias = {
  view: ({x = 0}) => { const e = ease(part(x, 3, 4)); return {at: [.05, mix(1.35, 1.7, e), mix(.5, .88, e)], span: mix(5.7, 6.3, e), yaw: -33, pitch: 26, floor: 0}; },
  own: () => ({a: .6}),
  make(v, u) {
    const S = FILM.r16bias, f = S.calc(+v.p), top = f.cum(1, 12), XW = 1.65, X = a => (a * 2 - 1) * XW, Y = t => t * .29;
    return {
      caps: S.caps(f),
      draw(w, s, {k}) {
        const t = along(S.marks, s), e = ease(s(5)), zs = mix(2.3 / top, 1.45 / f.gap, e), lift = e * (f.d1 * f.gap * zs + .25), Z = (a, z) => (f.cum(a, z) - e * f.g * z) * zs + lift, ts = [...seq(13).filter(z => z < t - 1e-6), t];
        w.grid({x: [-XW, XW], y: [0, Y(12)], step: Y(2) * .9999}); w.rod([-XW, 0, .01], [XW, 0, .01], .02, 'd');
        if (t > .02) w.skin((a, b) => [X(a), Y(b * t), Z(a, b * t)], {n: [4, Math.max(1, Math.ceil(t - 1e-6))], c: 'b', c2: 'p', lo: 0, hi: 2.4, o: .66, wire: 4});
        const run = (a, c, r, name) => { if (t > .02) w.line(ts.map(z => [X(a), Y(z), Z(a, z) + .03]), c, {r: r * .28}); const p = [X(a), Y(t), Z(a, t) + r]; return p; };
        if (t > .02) w.line(ts.map(z => [X(f.d1), Y(z), Z(f.d1, z) + .02]), 't', {r: .014, tip: `Xuất phát theo đúng phân phối dừng: mỗi bước được đúng $g=${NM(f.g)}$, không hơn không kém`});
        const A = run(1, 'o', .12), B = run(0, 'b', .12), G = run(u.a, 'g', .1), gn = f.gap * f.off(t), off = (u.a - f.d1) * gn;
        w.ball(A, .12, 'o', {tip: `A nhận hệ ở $s_1$: tới giờ được $${NM(f.cum(1, t))}$ điểm`}); w.ball(B, .12, 'b', {tip: `B nhận hệ ở $s_0$: tới giờ được $${NM(f.cum(0, t))}$ điểm`});
        if (t > .02) { const x = XW + .32, lo = [x, Y(t), Z(0, t)], hi = [x, Y(t), Z(1, t)]; w.dash([X(0), Y(t), Z(0, t)], lo, 'd', {r: .012}); w.rod(lo, hi, .03, 'r', {tip: `Khoảng cách giữa A và B: $${NM(gn)}$, trần là $${NM(f.gap)}$`}); w.rod(hi, [X(1), Y(t), Z(1, t)], .012, 'd'); w.text(w.lerp(lo, hi, .5), N(gn), {c: 'r', w: 700, z: 15, a: 'start', dx: 9}); }
        w.text(A, e > .5 ? 'h = ' + sgn((1 - f.d1) * f.gap) : 'A', {c: 'o', w: 700, z: 14, dy: -19}); w.text(B, e > .5 ? 'h = ' + sgn(-f.d1 * f.gap) : 'B', {c: 'b', w: 700, z: 14, dy: e > .5 ? 28 : -19});
        if (e > .02) { w.rod([-XW - .25, Y(12), lift], [XW + .25, Y(12), lift], .014, 'd', {o: e, tip: 'Mốc 0 của bias: trung bình theo phân phối dừng'}); w.text([-XW - .25, Y(12), lift], 'mốc 0', {c: 'd', a: 'end', dx: -5, o: e}); }
        w.grip('mix', G, {r: .1, c: 'g', move: 'x', label: 'Khả năng xuất phát ở s₁', val: pc(u.a), tip: `Xuất phát ở $s_1$ với xác suất $${NM(u.a)}$: lệch $${NM(off)}$ điểm so với mức trung bình`});
        w.text([-XW, 0, 0], 'nhận ở s₀', {c: 'b', dy: 18}); w.text([XW, 0, 0], 'nhận ở s₁', {c: 'o', dy: 18}); if (k > 0 && k < 5) w.text([-XW, Y(t), 0], 'bước ' + N(t, 0), {c: 'd', a: 'end', dx: -8, dy: 4});
        w.hud(200, 292, k > 3 ? `về lâu dài, ai cũng leo ${N(f.g)} điểm mỗi bước · khoảng cách ${N(gn)}` : k ? `tới giờ A được ${N(f.cum(1, t))} điểm, B được ${N(f.cum(0, t))} điểm` : 'sâu vào trong là thời gian, cao lên là tổng điểm', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const f = FILM.r16bias.calc(+v.p), off = (u.a - f.d1) * f.gap; return !k ? 'Chấm xanh lá là một người thứ ba, xuất phát pha trộn giữa hai trạng thái. Kéo nó sang hai bên.' : Math.abs(u.a - f.d1) < .006 ? `Xuất phát ở $s_1$ với xác suất $${NM(u.a)}$ là đúng phân phối dừng. Người này không hơn không kém: tổng điểm bám đúng $g$ mỗi bước.` : `Chấm xanh lá xuất phát ở $s_1$ với xác suất $${NM(u.a)}$. Về lâu dài nó ${off > 0 ? 'hơn' : 'kém'} mức trung bình $${NM(Math.abs(off))}$ điểm. Tìm chỗ con số ấy bằng 0.`; },
  grab: {mix(p, {u}) { u.a = clamp(Math.round((p[0] / 1.65 + 1) * 50) / 100, 0, 1); }}
};

/* Sàn là không gian trạng thái, độ cao là điểm mà mô hình tin. Ngọn B là giả; phạt điểm làm nó lún, hàng rào thì khoét nó thành hố. */
SPACE.o8fence = {
  view: {at: [-.1, -.05, .72], span: 5.7, yaw: -22, pitch: 34, floor: -.04},
  own: () => ({lam: 1, th: .5}),
  make(v, u) {
    const S = FILM.o8fence, f = S.calc(v.m, v.u, u.lam, u.th), {A, B} = S, H = .2, r = K.rng(41), dots = seq(30, () => { const a = r() * 6.283, d = .1 + r() * .78; return [A[0] + d * Math.cos(a), A[1] + d * Math.sin(a) * .95]; });
    const dth = v.m === 'morel' && f.fenced ? seq(300, i => i * .01).find(d => f.unc(A[0] + d, A[1]) > f.th) : null;
    return {
      caps: S.caps(f, v.m, v.u),
      draw(w, s, {k}) {
        const go = ease(s(1)), tru = ease(s(2)), unc = ease(s(3)), pen = ease(s(4)), back = ease(s(5)), h = (x, y) => mix(f.model(x, y), f.pess(x, y), pen) * H, at = (x, y, up = 0) => [x, y, h(x, y) + up], vA = mix(6, f.vA, pen), vB = mix(9, f.vB, pen);
        w.box([0, 0, -.03], [4.8, 3, .04], 's3');
        if (unc > .02) w.skin((a, b) => [mix(-2.35, 2.35, a), mix(-1.45, 1.45, b), .004], {n: [26, 14], wire: 0, c: 's3', c2: 'r', shade: (a, b) => clamp(f.unc(mix(-2.35, 2.35, a), mix(-1.45, 1.45, b)) / .8, 0, 1), o: .9 * unc});
        w.surf((x, y) => h(x, y) + .02, {x: [-2.35, 2.35], y: [-1.45, 1.45], n: [48, 28], c: 'b', c2: 'p', lo: 0, hi: 1.8, o: .8 - .32 * tru * (1 - pen * (f.vB < 2 ? 1 : 0)), wire: 4});
        dots.forEach(([x, y], i) => w.ball(at(x, y, .04), .035, 't', i ? {} : {tip: 'Một bước chuyển có trong dữ liệu cũ. Quanh B không có chấm nào'}));
        if (dth !== null && pen > .02) { const ring = seq(61, i => { const a = -1.25 + i / 60 * 2.5; return [A[0] + dth * Math.cos(a), A[1] + dth * Math.sin(a)]; }).filter(([x, y]) => Math.abs(y) < 1.45 && x < 2.35); ring.forEach(([x, y], i) => { if (i % 3 === 0) w.rod([x, y, 0], [x, y, .55 * pen], .022, 'r', {tip: `Hàng rào của MOReL: bên kia là nơi độ bất định vượt $${NM(f.th)}$`}); }); w.line(ring.map(([x, y]) => [x, y, .55 * pen]), 'r', {r: .02}); w.line(ring.map(([x, y]) => [x, y, .3 * pen]), 'r', {r: .014}); }
        if (tru > .02) { w.dash([B[0], B[1], H + .05], [B[0], B[1], mix(H, 9 * H, tru)], 'g', {r: .014}); w.ball([B[0], B[1], H + .05], .09, 'g', {o: tru, tip: 'Giá trị thật của B ngoài đời: $1$ điểm'}); if (k < 5 || f.pick === 'B') w.text([B[0], B[1], H + .05], 'ngoài đời: 1', {c: 'g', w: 700, a: 'start', dx: 13, dy: 4, o: tru}); }
        const tgt = f.pick === 'A' ? A : B, xy = w.lerp(w.lerp([.1, -1.05], B, go), tgt, back), pz = h(xy[0], xy[1]) + .12, P = [xy[0], xy[1], k < 2 ? pz : k < 5 ? mix(pz, H + .26, tru) : mix(H + .26, pz, back)];
        w.ball(P, .12, 'r', {tip: 'Planner: leo tới chỗ cao nhất mà nó thấy trong mô hình'}); if (!k) w.text(P, 'planner', {c: 'r', w: 700, dy: -18});
        w.text([A[0], A[1], vA * H + .1], 'A: ' + N(vA), {w: 700, z: 14, dy: -14}); w.text([B[0], B[1], Math.max(vB, 1.9) * H + .1], 'B: ' + N(vB), {w: 700, z: 14, dy: -14, dx: vB < 4 ? -34 : 0});
        w.text([A[0], -1.45, 0], 'dữ liệu cũ phủ tới đây', {c: 'd', dy: 18}); w.text([B[0] + .2, -1.45, 0], 'chưa ai tới', {c: 'd', dy: 18});
        if (k >= 4) { const mop = v.m === 'mopo', z = mop ? f.lam / 2 * 1.5 : (f.th - .1) / .8 * 1.5, gx = -2.62, gy = -1.2; w.rod([gx, gy, 0], [gx, gy, 1.5], .022, 'd'); w.grip('dial', [gx, gy, z], {r: .11, c: 'o', move: 'z', label: mop ? 'Hệ số phạt của MOPO' : 'Ngưỡng "chưa biết" của MOReL', val: N(mop ? f.lam : f.th)}); w.text([gx, gy, 1.5], mop ? 'phạt ×' + N(f.lam, 1) : 'ngưỡng ' + N(f.th), {c: 'o', w: 700, dy: -12, dx: 16}); }
        w.hud(200, 292, !k ? 'cao lên là số điểm mà mô hình tin' : k === 1 ? 'planner tin mình sắp được 9 điểm' : k < 5 ? 'ngoài đời nó nhận 1 điểm, không phải 9' : `ngoài đời nó nhận ${f.got} điểm`, {c: k === 5 ? (f.got > 1 ? 'g' : 'r') : 'd', w: k === 5 ? 700 : 500, z: 12});
      }};
  },
  say({k, u, v}) {
    const f = FILM.o8fence.calc(v.m, v.u, u.lam, u.th), blind = v.u === 'blind';
    return k < 3 ? 'Chỗ nào không có chấm dữ liệu thì mô hình chỉ đang đoán. Chạm vào các vật để xem con số.' : k === 3 ? (blind ? 'Sàn gần như không đổi màu: bộ đo không thấy chỗ nào lạ.' : 'Sàn đỏ dần khi đi xa vùng có dữ liệu. Đó là độ bất định.')
      : v.m === 'mopo' ? (blind ? `Kéo hệ số phạt lên bao nhiêu thì A và B cũng cùng tụt một lượng: A còn $${NM(f.vA)}$, B còn $${NM(f.vB)}$. B vẫn thắng.` : `Hệ số phạt $${NM(f.lam, 1)}$: A còn $${NM(f.vA)}$, B còn $${NM(f.vB)}$. ${f.pick === 'A' ? 'Planner về A. Kéo núm xuống xem tới mức nào thì nó lại bị lừa.' : 'B vẫn cao hơn, planner chưa chịu về.'}`)
      : blind ? 'Bộ đo báo $0{,}05$ ở mọi nơi, thấp hơn mọi ngưỡng bạn chọn được. Không dựng được hàng rào nào.' : `Ngưỡng $${NM(f.th)}$: ${f.fenced ? 'B bị rào lại. Kéo núm lên xem ngưỡng cao tới đâu thì B lọt ra ngoài.' : 'độ bất định $0{,}8$ của B chưa vượt ngưỡng, nên B lọt ra ngoài rào.'}`;
  },
  grab: {dial(p, {u, v}) { const z = clamp(p[2] / 1.5, 0, 1); if (v.m === 'mopo') u.lam = Math.round(z * 20) / 10; else u.th = Math.round((.1 + z * .8) * 20) / 20; }}
};

/* Sàn là mọi cặp điểm của hai bước, độ cao là điểm gộp. Mỗi cách gộp là một mái nhà khác, và đường mức qua B chia sàn thành hai phía. */
SPACE.rm6pool = {
  view: {at: [.05, 0, .62], span: 5.1, yaw: -34, pitch: 31, floor: -.04},
  own: () => ({a1: .99}),
  make(v, u) {
    const S = FILM.rm6pool, f = S.calc(v.m, +v.b, u.a1), W2 = 1.6, X = a => (a * 2 - 1) * W2, H = 1.9, col = {mean: 'b', min: 'o', prod: 'p'}, rule = S.rule[v.m], who = z => z === '=' ? 'hòa' : z;
    return {
      caps: S.caps(f),
      draw(w, s, {k}) {
        const up = ease(s(1)), eA = ease(s(2)), eB = ease(s(3)), e4 = ease(s(4)), e5 = ease(s(5));
        w.box([0, 0, -.03], [3.3, 3.3, .04], 's3'); w.grid({x: [-W2, W2], y: [-W2, W2], step: .64 * .9999, z: .001});
        if (up > .02) w.skin((a, b) => [X(a), X(b), rule(a, b) * H * up + .012], {n: 28, c: col[v.m], c2: v.m === 'min' ? 'r' : 'p', lo: 0, hi: H, o: mix(.62, .2, e5), wire: 4});
        const pole = (a, b, sc, e, c, name) => { const foot = [X(a), X(b), .02], head = [X(a), X(b), Math.max(.02, sc * H * e + .03)]; if (e > .02) w.rod(foot, head, .035, c); w.ball(head, .1, c, {tip: `Lời giải ${name}: bước 1 được $${NM(a)}$, bước 2 được $${NM(b)}$${e >= 1 ? `, gộp lại $${NM(sc, 4)}$` : ''}`}); w.text(head, e > .02 ? `${name}: ${N(sc * e, 4)}` : name, {c, w: 700, z: 14, dy: -18}); return foot; };
        pole(.7, .7, f.sB, eB, 'g', 'B'); const foot = pole(f.a1, f.b, f.sA, eA, 'r', 'A');
        if (e4 > .02 && e5 < .98) w.line(S.level[v.m](f.sB).map(([a, b]) => [X(a), X(b), f.sB * H + .03]), 't', {r: .03, o: e4 * (1 - e5), tip: 'Đường mức qua B: mọi lời giải trên đường này ngang điểm với B'});
        if (e5 > .02) ['mean', 'min', 'prod'].forEach(m => w.line(S.level[m](S.rule[m](.7, .7)).map(([a, b]) => [X(a), X(b), .03]), col[m], {r: m === v.m ? .034 : .024, o: e5, tip: `Đường mức của cách "${S.name[m]}" qua B. Phía xa gốc hơn thì thắng B`}));
        w.grip('a', [foot[0], foot[1], .06], {r: .1, c: 'r', label: 'Điểm hai bước của lời giải A', val: `${N(f.a1)} và ${N(f.b)}`});
        w.text([0, -W2, 0], 'điểm bước 1', {c: 'd', dy: 18}); w.text([-W2, 0, 0], 'điểm bước 2', {c: 'd', a: 'end', dx: -8, dy: 2});
        w.hud(200, 292, k < 1 ? 'sàn là mọi cặp điểm của hai bước' : k < 4 ? `độ cao là điểm gộp theo cách "${S.name[v.m]}"` : k < 5 ? `${S.name[v.m]}: ${f.win === '=' ? 'hai bài hòa' : 'chọn ' + f.win}` : `trung bình: ${who(f.all.mean.win)} · nhỏ nhất: ${who(f.all.min.win)} · tích: ${who(f.all.prod.win)}`, {c: k < 4 ? 'd' : 't', w: k < 4 ? 500 : 700, z: 12});
      }};
  },
  say({k, u, v}) { const f = FILM.rm6pool.calc(v.m, +v.b, u.a1); return k < 2 ? 'Kéo chấm đỏ trên sàn để đổi điểm hai bước của lời giải A.' : k < 5 ? `A đứng ở $[${NM(f.a1)};\\,${NM(f.b)}]$ và được $${NM(f.sA, 4)}$, B được $${NM(f.sB, 4)}$. Kéo A đi chỗ khác xem lúc nào thì đổi ngôi.` : f.split ? 'A đang ở vùng nằm giữa các đường mức, nên ba cách gộp chia phe. Kéo A ra khỏi vùng ấy thì cả ba lại cùng một ý.' : `Cả ba cách gộp cùng chọn ${f.win === '=' ? 'hòa' : f.win}. Kéo A vào khe giữa các đường mức để chúng chia phe.`; },
  grab: {a(p, {u, set}) { const q = z => Math.round((z / 1.6 + 1) * 50) / 100; u.a1 = clamp(q(p[0]), .2, .99); set('b', clamp(q(p[1]), .2, .69)); }}
};

/* Hai làn đề, mỗi lượt thử là một bậc lùi vào trong. Bậc cao bao nhiêu là bấy nhiêu đề còn chờ; phần đậm là câu được giữ. */
const HF5 = {dy: .235, y0: -.1, hs: .016};
SPACE.hf5retry = {
  view: {at: [.12, 1.3, .12], span: 6.4, yaw: -30, pitch: 33, floor: -.03},
  make(v) {
    const S = FILM.hf5retry, f = S.calc(+v.k), n0 = f.K, {dy, y0, hs} = HF5, Yj = j => y0 + (j - .5) * dy, LW = 1.25, lanes = [[-1.15, f.ze, 'g', 'đề dễ'], [1.15, f.zh, 'o', 'đề khó']];
    return {draw(w, s, {k}) {
      const n = ease(s(1)) + (n0 - 1) * s(2), fin = ease(s(3)), bill = ease(s(4)), ke = f.keptAt(f.ze, n), kh = f.keptAt(f.zh, n), tot = ke + kh, ts = hs * .28, D = [-.3, -1.6];
      lanes.forEach(([x, z, c, name], li) => {
        w.box([x, y0 + 10 * dy, -.02], [LW, 20 * dy, .03], 's3');
        for (let j = 1; j <= 20; j++) {
          const wait = f.wait(z, j), live = clamp(n - (j - 1), 0, 1), hgt = wait * hs;
          if (j > n0) { if (s(2) > 0 && hgt > .012) w.box([x, Yj(j), hgt / 2], [LW * .9, dy * .8, hgt], j === n0 + 1 && li && fin > 0 ? 'r' : c, {o: j === n0 + 1 && li ? mix(.16, .9, fin) : .16, tip: j === n0 + 1 && li ? `Hết lượt: ${N(wait, 1)} đề khó trắng tay, rời khỏi dữ liệu` : `Nếu được thử lượt ${j}: còn ${N(wait, 1)} ${name} chờ ở đây`}); continue; }
          if (j > 1 && n <= j - 1) continue;
          const kept = hgt * z * live, rest = hgt - kept;
          if (rest > .004) w.box([x, Yj(j), rest / 2], [LW * .9, dy * .8, rest], c, {o: mix(.42, .7, bill), tip: `Lượt ${j}: ${N(wait, 1)} ${name} còn chờ, mỗi đề sinh một câu`});
          if (kept > .004) w.box([x, Yj(j), rest + kept / 2], [LW * .9, dy * .8, kept], c, {tip: `Lượt ${j}: giữ được ${N(wait * z, 1)} câu của ${name}`});
          if (live > .03 && live < .97) { const from = [x, Yj(j), hgt + .08], to = [...D, tot * ts + .1], m = w.lerp(from, to, ease(live)); w.box([m[0], m[1], m[2] + .7 * Math.sin(Math.PI * live)], [.16, .16, .16], c); }
        }
        w.text([x, Yj(1), 100 * hs], bill > .02 ? `${name}: ${N((li ? f.ch : f.ce) * bill, 0)} lượt` : name, {c, w: 700, dy: -14});
      });
      const gy = y0 + n0 * dy; w.box([0, gy, .82], [3.75, .025, 1.64], 'r', {o: .13}); w.rod([-1.9, gy, .012], [1.9, gy, .012], .022, 'r');
      w.grip('gate', [0, gy, .09], {r: .11, c: 'r', move: 'y', label: 'Số lần thử tối đa', val: n0 + ' lần', tip: `Sau lượt ${n0}, đề nào chưa có câu đạt thì bị bỏ`}); w.text([-1.9, gy, n0 > 8 ? 1.64 : .012], `tối đa ${n0} lượt`, {c: 'r', w: 700, ...(n0 > 8 ? {a: 'start', dx: 2, dy: -8} : {a: 'end', dx: -7, dy: 4})});
      w.box([...D, -.02], [.8, .8, .03], 's3'); if (ke > .01) w.box([...D, ke * ts / 2], [.66, .66, ke * ts], 'g', {tip: `Dữ liệu sau lọc: ${N(ke, 1)} câu của đề dễ`}); if (kh > .01) w.box([...D, ke * ts + kh * ts / 2], [.66, .66, Math.max(.012, kh * ts)], 'o', {tip: `Dữ liệu sau lọc: ${N(kh, 1)} câu của đề khó`});
      w.text([...D, 0], 'dữ liệu sau lọc', {c: 'd', a: 'end', dx: -34, dy: 8}); if (tot > .5) w.text([D[0] + .33, D[1], ke * ts + kh * ts / 2], 'đề khó ' + pc(kh / tot), {c: 'o', w: 700, z: 14, a: 'start', dx: 15, dy: 5});
      w.hud(200, 292, bill > .02 ? 'hóa đơn: cộng chiều cao mọi bậc đã đi qua' : k === 3 ? `bậc đỏ: ${N(f.left, 1)} đề khó trắng tay, rời khỏi dữ liệu` : k ? 'bậc cao: số đề còn chờ · phần đậm: câu được giữ' : 'mỗi bậc lùi vào trong là một lượt thử', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const f = FILM.hf5retry.calc(+v.k); return k < 2 ? `Kéo vạch đỏ để đổi số lần thử tối đa. Bây giờ là ${f.K} lần.` : `Với ${f.K} lần thử, đề khó chiếm ${pc(f.share)} dữ liệu và tốn $${NM(f.ch, 0)}$ lượt sinh. Kéo vạch đỏ ra xa: tỉ lệ nhích lên chậm dần, còn hóa đơn thì cứ tăng.`; },
  grab: {gate(p, {set}) { set('k', String(clamp(Math.round((p[1] - HF5.y0) / HF5.dy), 1, 20))); }}
};

/* Sàn là mọi policy (x, u), độ cao là return. Surrogate là mặt phẳng chạm mặt cong J = xu tại policy cũ. */
SPACE.pg1plane = {
  view: {at: [.05, 0, .42], span: 5.3, yaw: -36, pitch: 26, floor: -.64},
  make(v) {
    const S = FILM.pg1plane, f = S.calc(+v.x, +v.u), W2 = 1.6, X = a => (a * 2 - 1) * W2, H = 2.1, zf = -.6, Lf = (x, u) => (x + u) / 2 - .25, spot = (x, u, z) => [X(x), X(u), z * H];
    return {draw(w, s, {k}) {
      const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = ease(s(4)), e5 = ease(s(5)), grow = (e, fn) => (a, b) => { const x = .5 + (a - .5) * .9 * e, u = .5 + (b - .5) * .9 * e; return spot(x, u, fn(x, u)); };
      w.box([0, 0, zf - .03], [3.3, 3.3, .04], 's3'); w.grid({x: [-W2, W2], y: [-W2, W2], step: .64 * .9999, z: zf}); w.rod([0, -W2, zf + .01], [0, W2, zf + .01], .012, 'd'); w.rod([-W2, 0, zf + .01], [W2, 0, zf + .01], .012, 'd');
      if (e3 > .02) w.skin(grow(e3, (x, u) => x * u), {n: 22, c: 'g', c2: 'b', lo: .1, hi: H * 1.5, o: .8, wire: 4});
      if (e1 > .02) w.skin(grow(e1, Lf), {n: 9, c: 'o', c2: 'o', o: .4, wire: 3});
      if (e5 > .02) { const cut = fn => seq(13, i => fn(.05 + .9 * i / 12)); w.line(cut(a => spot(.5 + (a - .5) * e5, .5, .5 * (.5 + (a - .5) * e5) + .008)), 't', {r: .03, tip: 'Dọc đường $u=0{,}5$, mặt phẳng và mặt cong trùng nhau'}); w.line(cut(a => spot(.5, .5 + (a - .5) * e5, .5 * (.5 + (a - .5) * e5) + .008)), 't', {r: .03, tip: 'Dọc đường $x=0{,}5$, mặt phẳng và mặt cong trùng nhau'}); }
      const old = spot(.5, .5, .25); w.rod([0, 0, zf], old, .016, 'd'); w.ball(old, .08, 't', {tip: 'Policy cũ: $x=u=0{,}5$, return $0{,}25$'}); if (k < 2) w.text(old, 'policy cũ: 0,25', {c: 'd', dy: -14, dx: -30});
      const foot = [X(f.x), X(f.u), zf + .05], zl = f.L * H, zj = f.J * H, far = Math.abs(f.gap) > .004;
      w.dash(foot, [foot[0], foot[1], Math.max(zl, zj, .25 * H)], 'd', {r: .012}); w.dash(old, [foot[0], foot[1], .25 * H], 'd', {r: .01, gap: .12});
      if (e1 > .02) { const m = w.lerp(old, [foot[0], foot[1], zl], e2); if (e2 > .02) w.line([old, m], 'o', {r: .028}); w.ball(m, .1, 'o', {tip: `Surrogate tại policy này: $${NM(.25 + e2 * (f.L - .25), 4)}$`}); }
      const side = f.x < .3 ? {a: 'start', dx: 13, dy: 5} : {a: 'end', dx: -13, dy: 5}, hi = (k < 4 || f.L >= f.J) ? {dy: -17} : side, lo = f.L >= f.J ? side : {dy: -17}; if (e2 >= 1) w.text([foot[0], foot[1], zl], N(f.L, 4), {c: 'o', w: 700, z: 14, ...hi});
      if (e4 > .02) { const z = mix(zl, zj, e4); if (far) w.rod([foot[0], foot[1], zl], [foot[0], foot[1], z], .032, 'r', {tip: `Phần chênh $(x-0{,}5)(u-0{,}5)=${NM(f.gap, 4)}$`}); w.ball([foot[0], foot[1], z], .1, 'g', {tip: `Return thật của policy mới: $${NM(f.J, 4)}$`}); if (far || e4 < 1) w.text([foot[0], foot[1], z], N(f.J * e4 + f.L * (1 - e4), 4), {c: 'g', w: 700, z: 14, ...(e4 < .5 ? {a: 'start', dx: 13, dy: 5} : lo)}); }
      w.grip('pol', foot, {r: .11, c: 'r', label: 'Policy mới', val: `Go ${N(f.x)}, Success ${N(f.u)}`}); if (k < 1) w.text(foot, 'policy mới', {c: 'r', w: 700, a: 'end', dx: -13, dy: 5});
      w.text([.55, -W2, zf], 'x: xác suất Go', {c: 'd', dy: 18}); w.text([-W2, 0, zf], 'u: Success', {c: 'd', a: 'end', dx: -6, dy: 2});
      w.hud(200, 292, k < 1 ? 'mỗi điểm trên sàn là một policy, độ cao là return' : k < 3 ? 'mặt cam: con số mà surrogate báo' : k < 5 ? 'mặt xanh lá: return thật J = x·u' : 'hai mặt chỉ gặp nhau dọc hai đường đậm', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const f = FILM.pg1plane.calc(+v.x, +v.u), l = `Surrogate báo $${NM(f.L, 4)}$`; return k < 2 ? 'Kéo chấm đỏ trên sàn để chọn policy mới.' : k < 4 ? `${l}, ${f.L > .25 ? 'cao hơn' : f.L < .25 ? 'thấp hơn' : 'đúng bằng'} mốc $0{,}25$ của policy cũ.` : `${l}, return thật là $${NM(f.J, 4)}$. ${Math.abs(f.gap) < 1e-9 ? 'Hai con số trùng nhau, vì chỉ một xác suất rời khỏi $0{,}5$.' : f.L > .25 && f.J < .25 ? 'Surrogate tăng mà return thật giảm.' : f.gap > 0 ? 'Return thật còn cao hơn surrogate báo.' : 'Return thật thấp hơn surrogate báo.'} Kéo chấm đỏ đi khắp sàn mà xem.`; },
  grab: {pol(p, {set}) { const q = z => String(clamp(Math.round((z / 1.6 + 1) * 10) / 20, .05, .95)); set('x', q(p[0])); set('u', q(p[1])); }}
};

/* Ngang là p, sâu là biên cắt ε, cao là mục tiêu đã cắt: một con dốc bị cắt thành cao nguyên. Màn đỏ là KL, cứ dựng lên trong khi đất vẫn phẳng. */
SPACE.pg2mesa = {
  view: {at: [.12, -.05, .22], span: 5.7, yaw: -24, pitch: 29, floor: -.93},
  own: () => ({p: null}),
  make(v, u) {
    const S = FILM.pg2mesa, f = S.calc(+v.e), X = p => -2 + (p - .3) / .7 * 4, E = e => -1.3 + (e - .05) / .3 * 2.6, H = 2, KS = .3, zb = -.9;
    return {draw(w, s, {k}) {
      const free = k === 5 && s(5) >= 1, p = free && u.p !== null ? u.p : along(f.stops, s), ye = E(f.e), zo = q => f.obj(q) * H, kl = f.kl(p), flat = p >= f.edge - 1e-9;
      w.box([0, 0, zb - .03], [4.4, 3, .04], 's3');
      w.skin((a, b) => { const q = mix(.3, 1, a), e = mix(.05, .35, b); return [X(q), E(e), Math.min(2 * q - 1, e) * H]; }, {n: [56, 12], shade: (a, b) => 2 * mix(.3, 1, a) - 1 >= mix(.05, .35, b) - 1e-9 ? 1 : 0, c: 'b', c2: 'g', o: .78, wire: 4});
      w.line([[X(.3), ye, zo(.3) + .02], [X(f.edge), ye, zo(f.edge) + .02], [X(1), ye, zo(1) + .02]], 't', {r: .03, tip: `Mục tiêu đã cắt với $\\varepsilon=${NM(f.e)}$: dốc lên tới $p=${NM(f.edge, 3)}$ rồi phẳng`});
      w.ball([X(.5), ye, .04], .06, 't', {tip: 'Policy cũ: $p=0{,}5$, mọi tỉ số bằng 1'}); w.dash([X(.5), ye, zb], [X(.5), ye, 0], 'd', {r: .01});
      if (Math.abs(p - .5) > .02) { const top = a => { const q = mix(.5, p, a); return [X(q), ye, zo(q) + .04 + f.kl(q) * KS]; }; w.skin((a, b) => { const q = mix(.5, p, a); return [X(q), ye, zo(q) + .04 + b * f.kl(q) * KS]; }, {n: [28, 1], wire: 0, c: 'r', o: .26}); w.line(seq(29, i => top(i / 28)), 'r', {r: .02, tip: 'KL so với policy cũ, vẽ dựng lên từ mặt đất'}); }
      const P = [X(p), ye, zo(p) + .13]; if (kl > .01) w.rod(P, [P[0], P[1], zo(p) + .04 + kl * KS], .03, 'r', {tip: `KL so với policy cũ: $${NM(kl, 3)}$ nat`});
      if (!flat && k < 2) w.arrow(w.add(P, [.16, 0, .08]), w.add(P, [.62, 0, .08 + .46 * .7]), 'g', {r: .03, tip: 'Gradient còn đẩy $p$ lên'});
      if (free) w.grip('p', P, {r: .13, c: 'o', move: 'x', label: 'Xác suất của hành động tốt', val: N(p, 4), tip: `Hai tỉ số: $${NM(2 * p)}$ và $${NM(2 * (1 - p), 4)}$`}); else w.ball(P, .12, 'o', {tip: `$p=${NM(p, 4)}$: hai tỉ số là $${NM(2 * p)}$ và $${NM(2 * (1 - p), 4)}$`});
      w.text(P, 'mục tiêu ' + N(f.obj(p)), {c: 'o', w: 700, dy: 26, dx: p > .8 ? -34 : 0}); if (kl > .05) w.text([P[0], P[1], zo(p) + .04 + kl * KS], 'KL ' + N(kl, kl < 1 ? 3 : 2), {c: 'r', w: 700, z: 14, dy: -11, dx: p > .9 ? -26 : 0});
      w.grip('eps', [X(.3) - .2, ye, zo(.3)], {r: .1, c: 'b', move: 'y', label: 'Biên cắt ε', val: N(f.e)}); w.text([X(.3) - .2, ye, zo(.3)], 'ε = ' + N(f.e), {c: 'b', w: 700, a: 'end', dx: -10, dy: 4});
      w.text([0, -1.5, zb], 'p: xác suất của hành động tốt', {c: 'd', dy: 18});
      w.hud(200, 292, k < 1 ? 'sâu vào trong: biên cắt ε lớn dần · đường đậm: ε đang chọn' : k < 2 ? 'phần xanh lá là vùng phẳng: cả hai mẫu đã chạm biên' : flat ? 'đất phẳng: gradient của cả hai mẫu bằng 0' : p > .5 ? 'còn trên dốc: gradient đẩy lên' : 'đi sai hướng: gradient kéo về đủ lực', {c: 'd', z: 12});
    }};
  },
  say({k, u, v}) {
    const f = FILM.pg2mesa.calc(+v.e), p = k === 5 && u.p !== null ? u.p : f.stops[k], kl = f.kl(p);
    return k < 1 ? 'Kéo núm xanh dương để đổi biên cắt. Cao nguyên cao lên và lùi xa dần khi $\\varepsilon$ lớn.' : k < 2 ? 'Tới mép cao nguyên thì cả hai mẫu vừa chạm biên, và gradient tắt.'
      : k < 5 ? `Mục tiêu đứng yên ở $${NM(f.e)}$, còn màn đỏ cứ cao dần: KL đã là $${NM(kl, 3)}$ nat.` : `Tại $p=${NM(p, 4)}$: mục tiêu $${NM(f.obj(p))}$, KL $${NM(kl, 3)}$ nat. ${p >= f.edge ? 'Cả hai mẫu phẳng, không lực nào đẩy tới hay kéo về.' : p > .5 ? 'Chưa vào vùng phẳng, gradient còn đẩy lên.' : p < .5 ? 'Đi sai hướng thì mục tiêu tụt, và gradient kéo về đủ lực.' : 'Đây là policy cũ.'} ${u.p === null ? 'Tự tay đẩy quả bóng dọc cao nguyên xem.' : ''}`;
  },
  grab: {eps(p, {set}) { set('e', String(clamp(Math.round((.05 + (p[1] + 1.3) / 2.6 * .3) * 20) / 20, .05, .35))); }, p(q, {u}) { u.p = clamp(Math.round((.3 + (q[0] + 2) / 4 * .7) * 1000) / 1000, .3, .9999); }}
};

/* Ba trục là ba logit; sàn là nơi logit của hành động giữa đứng yên. Gradient của nhóm là ba trận đấu nối đuôi nhau. */
const PG3 = {vec: g => [g[2], g[0], g[1]], zoom: (v, x) => v.m === 'std' ? ease(part(x, 1.15, 1.9)) * (1 - ease(part(x, 4.1, 4.9))) : 0, lim: f => Math.max(3, Math.ceil(f.best * 1.15))};
SPACE.pg3duel = {
  view: ({x = 0, v}) => { const z = PG3.zoom(v, x), up = +v.r > 5; return {at: [mix(.8, .1, z), mix(-.45, -.1, z), mix(up ? .35 : -.12, .02, z)], span: mix(5.2, .82, z), yaw: -30, pitch: 21, floor: -3}; },
  own: () => ({t: null}),
  make(v, u) {
    const S = FILM.pg3duel, f = S.calc(v.m, +v.r), V = PG3.vec, raw = V(f.raw), tot = V(f.tot), col = ['p', 'o', 'g'], names = [`0 gặp ${f.r}`, `${f.r} gặp 10`, '0 gặp 10'], fr = (z, d) => { const n = Math.round(z * d); return n ? `${n < 0 ? '−' : '+'}${Math.abs(n)}/${d}` : '0'; };
    return {
      caps: S.caps(f),
      draw(w, s, {k, x}) {
        const zm = PG3.zoom(v, x), sc = mix(1, .82 / 5.2, zm), e1 = ease(s(1)), e5 = ease(s(5)), O = [0, 0, 0], mul = (p, t) => p.map(z => z * t), far = zm < .4;
        w.skin((a, b) => [mix(-.9, 2.7, a) * sc, mix(-2, .9, b) * sc, 0], {n: [9, 7], c: 'b', c2: 'b', o: .13, wire: 2});
        [[[2.6, 0, 0], '10 điểm', raw[2] > .05 ? {dy: 18, dx: 6} : {dy: -10, dx: 6}], [[0, -1.9, 0], '0 điểm', {dy: 18}], [[0, 0, 1.15], 'giữa: lên', {dy: -10}], [[0, 0, -1.15], 'giữa: xuống', {dy: 16}]].forEach(([q, name, o], i) => { const tip = mul(q, sc); if (i < 2) w.rod(mul(tip, -.3), tip, .012 * sc, 'd'); else w.arrow(O, tip, 'd', {r: .012 * sc, head: .1 * sc}); w.text(tip, name, {c: 'd', ...o}); });
        if (e1 > .02) { const tip = mul(raw, e1); w.arrow(O, tip, 'b', {r: .04 * Math.max(sc, .2), head: .22 * Math.max(sc, .3), o: mix(1, .35, zm), tip: `Gradient thô: hành động giữa nhận $${S.frac(f.raw[1], 9)}$`}); if (far) { w.dash([tip[0], tip[1], 0], tip, 'b', {r: .012}); w.text(tip, 'gradient thô', {c: 'b', w: 700, dy: raw[2] < 0 ? 20 : -14, dx: -10}); if (Math.abs(raw[2]) > .05 && k < 5) w.text([tip[0], tip[1], tip[2] / 2], 'giữa: ' + fr(f.raw[1] * e1, 9), {c: 'b', a: 'start', dx: 8, dy: 4}); } }
        let at = O; f.duel.forEach((d, i) => { const e = ease(s(i + 2)); if (e < .02) return; const to = w.add(at, mul(V(d), e)); w.arrow(at, to, col[i], {r: .032 * sc, head: .13 * sc, tip: `Trận "${names[i]}": câu thắng được $+${S.frac(f.w[i], f.den)}$, câu thua mất đúng từng ấy`}); if (k === i + 2) w.text(w.lerp(at, to, .5), names[i], {c: col[i], w: 700, ...(i === 2 && far && raw[2] < -.05 ? {dy: -30, dx: 44} : {dy: i === 2 ? 30 : -12, dx: [-34, 34, 0][i]})}); at = to; });
        if (k >= 4 && s(4) > .6) { const o = k > 4 ? 1 : part(s(4), .6, 1), aside = [-.035 * zm, -.035 * zm, 0]; w.arrow(aside, w.add(tot, aside), 'r', {r: .04 * sc, head: .16 * sc, o, tip: `Gradient của nhóm hai câu: hành động giữa nhận $${S.frac(f.tot[1], f.den)}$`}); }
        if (k === 5) { const t = s(5) >= 1 && u.t !== null ? u.t : mix(1, f.best, e5), q = mul(tot, t), miss = f.miss(t), len = Math.hypot(...tot); w.dash(O, mul(tot, 3.1 / len), 'r', {r: .012, gap: .14}); w.dash(q, raw, 'd', {r: .014, gap: .1});
          if (s(5) >= 1) w.grip('lr', q, {r: .11, c: 'r', move: tot, label: 'Kéo dài mũi tên của nhóm', val: N(t, 1) + ' lần'}); else w.ball(q, .09, 'r');
          w.text(q, `×${N(t, 1)}`, {c: 'r', w: 700, z: 14, a: 'end', dx: -14, dy: 5}); if (s(5) < .9) {} else if (miss > .03) w.text(w.lerp(q, raw, .5), 'còn lệch ' + N(miss), {c: 't', w: 700, a: 'start', dx: 10, dy: 4}); else w.text(raw, 'trùng khít', {c: 'g', w: 700, a: 'start', dx: 12, dy: 4}); }
        const mid = sum(f.duel.map((d, i) => d[1] * ease(s(i + 2))));
        w.hud(200, 292, !k ? 'ba trục là ba logit · sàn: hành động giữa đứng yên' : k === 1 ? `gradient thô đẩy hành động giữa: ${fr(f.raw[1], 9)}` : k < 5 ? `nhóm hai câu đẩy hành động giữa: ${fr(mid, f.den)}` : 'learning rate chỉ kéo dài mũi tên, không xoay được nó', {c: k && k < 5 ? 't' : 'd', w: k && k < 5 ? 700 : 500, z: 12});
      }};
  },
  say({k, u, v}) {
    const f = FILM.pg3duel.calc(v.m, +v.r), t = u.t ?? f.best, below = f.raw[1] < -1e-9;
    return k < 2 ? `Xoay hình để thấy mũi tên xanh dương ${below ? 'chui xuống dưới sàn' : f.raw[1] > 1e-9 ? 'ngoi lên khỏi sàn' : 'nằm ngay trên sàn'}: hành động giữa ${below ? 'bị đẩy xuống' : f.raw[1] > 1e-9 ? 'được đẩy lên' : 'đứng yên'}.` : k < 5 ? (v.m === 'std' ? 'Hình đang phóng to khoảng sáu lần để thấy rõ ba mũi tên ngắn. Sau khi chia độ lệch chuẩn, chúng dài bằng nhau: thắng 1 điểm hay 10 điểm cũng tính như nhau.' : 'Mỗi mũi tên dài theo đúng số điểm hơn kém của trận ấy.')
      : `Kéo dài $${NM(t, 1)}$ lần thì còn cách gradient thô $${NM(f.miss(t))}$. ${v.m === 'mean' ? 'Kéo tới đúng 2 lần là trùng khít.' : f.bent ? `Gần nhất cũng còn $${NM(f.miss(f.best))}$, vì mũi tên của nhóm nằm trên sàn còn gradient thô thì không.` : 'Lần này trùng được, vì reward giữa đúng bằng 5.'}`;
  },
  grab: {lr(p, {u, v}) { const f = FILM.pg3duel.calc(v.m, +v.r), d = PG3.vec(f.tot), n = sum(d.map(z => z * z)); u.t = clamp(Math.round(sum(p.map((z, i) => z * d[i])) / n * 10) / 10, .5, PG3.lim(f)); }}
};

}
