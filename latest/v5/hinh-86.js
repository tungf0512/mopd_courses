{ const K = ANIM_V5.kit;
/* Học tăng cường: vòng lặp, GAE, máy đánh bạc, critic ngoài dữ liệu, sai số tưởng tượng, MCTS, chia công, hành lang mười ô. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;

/* Vòng lặp mở ra theo thời gian: mỗi vòng đi sâu thêm một bước. Cuối cùng, phần thưởng lan ngược về. */
SPACE.rlloop = {
  view: {at: [0, .1, 1], span: 4.4, yaw: 17, pitch: 27, floor: -.1},
  own: () => ({g: 3}),
  make(v, u) {
    const rw = seq(4, i => +(i === u.g)), G = seq(4, i => sum(rw.slice(i))), R = 1.45, Y = t => -2.1 + t * .52;
    const P = t => { const h = Math.min(7, Math.floor(t + 1e-9)), f = t - h, a = h % 2 === 0; return [mix(a ? -R : R, a ? R : -R, f), Y(t), 1 + (a ? .85 : -.85) * Math.sin(Math.PI * f)]; };
    return {
      caps: ['Agent ở bên trái, môi trường ở bên phải.', ...rw.flatMap((r, i) => [`Bước ${i + 1}: agent gửi hành động sang môi trường.`, `Môi trường trả về trạng thái mới và phần thưởng ${r}.`])],
      draw(w, s, {k, x}) {
        const q = s(k);
        w.rod([-R, Y(-.5), 1], [-R, Y(8.5), 1], .02, 'l'); w.rod([R, Y(-.5), 1], [R, Y(8.5), 1], .02, 'l');
        seq(8, h => { if (h >= x) w.line(seq(13, j => P(h + j / 12 * .9999)), 'l', {r: .009}); else { const e = Math.min(.9999, x - h); w.line(seq(15, j => P(h + e * j / 14)), h % 2 ? 'g' : 'b', {r: .032, tip: h % 2 ? `Lượt về của bước ${(h + 1) / 2}: trạng thái mới và phần thưởng $${rw[(h - 1) / 2]}$` : `Hành động của bước ${h / 2 + 1}`}); } });
        seq(5, i => w.ball([-R, Y(2 * i), 1], i * 2 <= x + 1e-6 ? .17 : .09, i * 2 <= x + 1e-6 ? 'b' : 'l', {tip: i < 4 ? `Agent ở bước ${i + 1}` : 'Agent sau bốn bước'}));
        seq(4, i => { const on = 2 * i + 1 <= x + 1e-6, a = on ? .3 : .14; w.box([R, Y(2 * i + 1), 1], [a, a, a], on ? 'g' : 'l', {tip: `Môi trường nhận hành động của bước ${i + 1}`}); });
        const end = k === 8 && q > .999; // phần thưởng nằm trên đường về
        rw.forEach((r, i) => { const p = P(2 * i + 1.5); if (x < 2 * i + 1.5) return; if (r && end) w.grip('when', p, {r: .17, c: 'o', move: 'y', label: 'Phần thưởng đến ở bước', val: `bước ${i + 1}`}); else w.ball(p, r ? .17 : .07, r ? 'o' : 'd', {tip: `Phần thưởng của bước ${i + 1}: $${r}$`}); w.text(p, r ? '+1' : '0', {c: r ? 'o' : 'd', w: 700, dy: r ? 24 : 17}); });
        if (k === 8) G.forEach((g, i) => { const e = clamp((q - .45) / .55 * 4 - (3 - i), 0, 1), z = .75 * g * e; if (z > .001) w.box([-R, Y(2 * i), 1.17 + z / 2], [.15, .15, z], 'o', {tip: `Tổng thưởng từ bước ${i + 1} trở đi: $${g}$`}); if (e > .95) w.text([-R, Y(2 * i), 1.17 + z], g, {c: 'o', w: 700, dy: -10}); });
        if (k && !end) w.ball(P(Math.min(x, 7.9999)), .12, k % 2 ? 'b' : 'o');
        w.text([-R, Y(0), 1], 'agent', {c: 'b', w: 700, dy: 28}); w.text([R, Y(1), 1], 'môi trường', {c: 'g', w: 700, dx: 4, dy: 34}); w.text([R, Y(8.5), 1], 'về sau', {c: 'd', z: 12, a: 'start', dx: 6, dy: -6});
        const got = rw.slice(0, Math.floor(x / 2 + 1e-9)); w.hud(200, 290, 'thưởng: ' + (got.length ? got.join(' + ') + ' = ' + sum(got) : 'chưa có'), {w: 700});
      }};
  },
  say({k, u}) { return k < 8 ? 'Vòng lặp được kéo dài theo thời gian, nên mỗi vòng nằm xa hơn vòng trước một chút.' : `Cột cam là tổng thưởng từ bước đó về sau. Thưởng đến ở bước ${u.g + 1}, ${u.g ? `nên cả ${u.g + 1} bước tới lúc ấy được ghi công như nhau` : 'nên chỉ bước 1 được ghi công'}. Kéo quả cam để đổi lúc nhận thưởng.`; },
  grab: {when(p, {u}) { u.g = clamp(Math.round(((p[1] + 2.1) / .52 - 1.5) / 2), 0, 3); }}
};

/* Bề sâu là lambda. Mỗi dải là một bất ngờ, dải xanh dương là tổng của các dải đã cộng. */
SPACE.gae = {
  view: {at: [-.24, -.1, .42], span: 4.75, yaw: -19, pitch: 30, floor: -.5},
  make(v) {
    const l = +v.l, d = [.5, -.2, .8, .1, .4], S = 1.1, X = i => (i - 2.75) * .78, Y = a => -1.35 + 2.7 * a, W = .52, pw = (a, i) => i ? a ** i : 1;
    return {draw(w, s, {k}) {
      const on = i => i ? s(i) : 1, tot = a => sum(d.map((q, i) => q * pw(a, i) * on(i)));
      w.sheet([X(-.55), Y(0), 0], [X(6) - X(-.55), 0, 0], [0, 2.7, 0], 's3', {o: .5});
      d.forEach((q, i) => { const o = on(i), h = q * S;
        w.box([X(i), Y(1) + .17, h / 2], [W, .1, Math.abs(h)], 'd', {o: .45, tip: `Bất ngờ gốc $\\delta_{${i}}=${NM(q)}$`});
        if (o > .01) { w.skin((a, b) => [X(i) + (a - .5) * W, Y(b), h * pw(b, i) * o + .008], {n: [1, 24], wire: 0, c: q > 0 ? 'g' : 'r', o: .55}); const z = h * pw(l, i) * o; w.box([X(i), Y(l), z / 2], [W, .13, Math.max(.015, Math.abs(z))], q > 0 ? 'g' : 'r', {tip: `$${NM(pw(l, i), 3)}\\times ${q < 0 ? `(${NM(q)})` : NM(q)}=${NM(q * pw(l, i), 3)}$`}); }
        w.text([X(i), Y(0), 0], 'bước ' + i, {c: i <= k ? 't' : 'd', z: 12, dy: 14}); });
      w.skin((a, b) => [X(5.35) + (a - .5) * W, Y(b), tot(b) * S + .008], {n: [1, 24], wire: 0, c: 'b', o: .5}); const t = tot(l); w.box([X(5.35), Y(l), t * S / 2], [W, .13, Math.abs(t * S)], 'b', {tip: `Tổng lúc này: $${NM(t, 3)}$`});
      w.text([X(5.35), Y(l), t * S], N(t, 3), {c: 'b', w: 700, z: 16, dy: -12}); w.text([X(5.35), Y(0), 0], 'tổng', {c: 'b', w: 700, dy: 14});
      w.rod([X(-.75), Y(0), .01], [X(-.75), Y(1), .01], .02, 'd'); w.rod([X(-.75), Y(l), .012], [X(5.75), Y(l), .012], .012, 'o');
      w.grip('lam', [X(-.75), Y(l), .06], {r: .11, c: 'o', move: 'y', label: 'λ', val: N(l)}); w.text([X(-.75), Y(l), .06], 'λ = ' + N(l), {c: 'o', w: 700, dy: -16, dx: -6});
      if (l > .3) w.text([X(-.75), Y(0), 0], 'λ = 0', {c: 'd', z: 12, dy: 12, dx: -8}); if (l < .75) w.text([X(-.75), Y(1), 0], 'λ = 1', {c: 'd', z: 12, dy: -10, dx: -6});
    }};
  },
  say({v, k}) { const l = +v.l; return !k ? 'Dải đầu tiên phẳng: bất ngờ tại chỗ luôn được tính trọn, dù $\\lambda$ là bao nhiêu.' : l === 0 ? 'Ở mép gần nhất, mọi dải sau dải đầu đều chạm sàn.' : l === 1 ? 'Ở sát vách, mỗi dải cao bằng đúng bất ngờ gốc.' : `Dải càng ở xa bên phải càng lún nhanh khi $\\lambda$ nhỏ. Bước ${k} chỉ còn giữ $${NM(100 * l ** k, 1)}\\%$.`; },
  grab: {lam(p, {set}) { set('l', (p[1] + 1.35) / 2.7); }}
};

/* Ba làn máy, bề sâu là lượt chơi, chiều cao là điểm dùng để chọn. */
SPACE.bandit = {
  view: {at: [.18, -.3, .22], span: 4.9, yaw: -17, pitch: 38, floor: -.02},
  own: () => ({c: 1.2, first: [1, 0, 0]}),
  make(v, u) {
    const p = [.4, .55, .75], r = K.rng(11), c = v.m === 'u' ? (u.c || 1.2) : 0, n = [1, 1, 1], w0 = [...u.first], log = [], T0 = [3, 8, 13, 23, 33, 43];
    for (let i = 0; i < 40; i++) { const sc = n.map((a, j) => w0[j] / a + (c ? Math.sqrt(c * Math.log(i + 4) / a) : 0)), j = sc.indexOf(Math.max(...sc)), win = r() < p[j] ? 1 : 0; log.push({sc, j, win}); n[j]++; w0[j] += win; }
    const cnt = t => seq(3, j => 1 + log.slice(0, Math.max(0, t - 3)).filter(a => a.j === j).length), X = j => (j - 1) * 1.05, Y = t => -2.05 + t * .098, H = .62;
    return {
      caps: T0.map((t, i) => i ? `Sau ${t} lượt, ba máy đã được chọn lần lượt ${cnt(t).join(', ')} lần.` : 'Thử mỗi máy một lần. ' + (u.first[2] ? 'Máy 3 thật ra tốt nhất, và lần này nó thắng ngay ở lần đầu.' : 'Máy 3 thật ra tốt nhất nhưng lại thua ở lần đầu.')),
      draw(w, s, {k}) {
        const T = Math.floor(k ? mix(T0[k - 1], T0[k], s(k)) + 1e-6 : 3), m = cnt(T);
        seq(3, j => { w.box([X(j), Y(21.5), -.01], [.86, 4.35, .02], 's3', {o: .8});
          const f = u.first[j]; w.box([X(j), Y(j + .2), .03 + f * H / 2], [.8, .08, .04 + f * H], j === 2 ? 'g' : 'b', {tip: `Lần thử đầu của máy ${j + 1}: ${f ? 'thắng' : 'thua'}`});
          w.ball([X(j), Y(j + .2), .17 + f * H], .115, f ? 'g' : 'r', {tap: 'f' + j, label: `Lần thử đầu của máy ${j + 1}, đang ${f ? 'thắng' : 'thua'}. Bấm để đổi`, tip: f ? 'Thắng. Chạm lần nữa để đổi thành thua' : 'Thua. Chạm lần nữa để đổi thành thắng'});
          w.text([X(j), Y(-2), 0], 'máy ' + (j + 1), {c: 'd', dy: 6}); w.text([X(j), Y(-2), 0], m[j] + ' lần', {w: 700, c: j === 2 ? 'g' : 'b', dy: 22}); });
        log.slice(0, T - 3).forEach((a, i) => a.sc.forEach((q, j) => { const z = .02 + q * H, me = a.j === j; w.box([X(j), Y(i + 3.5), z / 2], [.8, .08, z], me ? j === 2 ? 'g' : 'b' : 'l', {tip: `Lượt ${i + 4}, máy ${j + 1}: điểm $${NM(q)}$${me ? ', cao nhất nên được chọn' : ''}`}); }));
        w.rod([1.8, Y(0), 0], [1.8, Y(0), 1.3], .02, 'd'); w.grip('bonus', [1.8, Y(0), c / 2.4 * 1.3], {r: .12, c: 'o', move: 'z', label: 'Thưởng cho máy ít thử', val: N(c)}); w.text([1.8, Y(0), 1.3], 'thưởng', {c: 'o', dy: -28, z: 12}); w.text([1.8, Y(0), 1.3], 'máy ít thử', {c: 'o', dy: -14, z: 12});
      }};
  },
  say({k, v}) { return !k ? 'Mỗi làn là một máy, càng vào sâu là càng về sau. Chạm quả bóng đầu làn để đổi thắng thua lần đầu.' : v.m === 'g' ? 'Lát có màu là máy được chọn ở lượt ấy. Làn nào nằm sát sàn thì không bao giờ tới lượt.' : 'Máy lâu không được thử thì lát xám cao dần lên, tới khi cao nhất thì đến lượt nó.'; },
  grab: {bonus(p, {u, set}) { const c = Math.round(clamp(p[2] / 1.3 * 2.4, 0, 2.4) * 10) / 10; u.c = c; set('m', c > 0 ? 'u' : 'g'); }},
  press(id, {u}) { const j = +id[1]; u.first[j] = 1 - u.first[j]; }
};

/* Hai chiều hành động, chiều cao là giá trị: mặt thật và mặt critic tách nhau ở nơi không có dữ liệu. */
SPACE.ood = {
  view: {at: [0, -.05, .5], span: 4.15, yaw: -22, pitch: 25, floor: -.35},
  own: () => ({a: .12, b: 0}),
  make(v, u) {
    const n = v.m === 'n', tr = (a, b) => .75 * Math.exp(-((a - .3) ** 2 + b * b * .55) / .05) + .1, cr = (a, b) => tr(a, b) + (n ? .9 * Math.max(0, a - .5) ** 1.1 * 1.8 : -.35 * Math.max(0, a - .5));
    const ps = [0, .3, .6, .85, 1].map(f => [mix(u.a, n ? 1 : .3, f), mix(u.b, n ? u.b : 0, f)]), X = a => (a - .5) * 4, Y = b => b * 2.6, Z = z => z * 1.55, r = K.rng(5), data = seq(46, () => [.03 + r() * .44, r() * .92 - .46]);
    return {
      caps: ps.map(([a, b], i) => i ? `Bước ${i}: critic chấm $${NM(cr(a, b))}$, còn giá trị thật là $${NM(tr(a, b))}$.` : 'Dữ liệu (chấm xám) chỉ có ở nửa trái. Mặt xanh là giá trị thật, mặt cam là critic.'),
      draw(w, s, {k}) {
        const [a, b] = trail(ps, s).at(-1), c = cr(a, b), t = tr(a, b), dim = {n: [44, 20], wire: 4}, side = a > .85 ? {a: 'end', dx: 14} : {};
        w.sheet([X(.5), Y(-.5), -.34], [2, 0, 0], [0, 2.6, 0], 'r', {o: .16}); w.sheet([X(0), Y(-.5), -.34], [2, 0, 0], [0, 2.6, 0], 's3', {o: .7});
        w.surf((x, y) => Z(tr(x / 4 + .5, y / 2.6)), {x: [-2, 2], y: [-1.3, 1.3], ...dim, c: 'b', o: n ? .92 : .5});
        w.surf((x, y) => Z(cr(x / 4 + .5, y / 2.6)) + (n ? .025 : -.02), {x: [0, 2], y: [-1.3, 1.3], n: [22, 20], wire: 4, c: 'o', o: n ? .62 : .85});
        data.forEach(([p, q]) => w.ball([X(p), Y(q), Z(tr(p, q)) + .04], .035, 't', {tip: 'Một hành động đã có trong dữ liệu'}));
        const way = [ps[0]]; for (let i = 1; i <= k; i++) { const e = s(i); seq(10, j => way.push([mix(ps[i - 1][0], ps[i][0], e * (j + 1) / 10), mix(ps[i - 1][1], ps[i][1], e * (j + 1) / 10)])); }
        const top = (p, q) => [X(p), Y(q), Z(cr(p, q)) + .06]; if (k) w.line(way.map(p => top(...p)), 'o', {r: .025});
        const C = [X(a), Y(b), Z(c) + .13], B = [X(a), Y(b), Z(t)]; if (Math.abs(c - t) > .01) { w.rod(C, B, .03, 'r', {tip: `Critic lệch so với thật: $${NM(c - t)}$`}); w.ball(B, .08, 'b', {tip: `Giá trị thật: $${NM(t)}$`}); }
        if (k) w.ball(C, .12, 'o', {tip: `Critic chấm: $${NM(c)}$`}); else w.grip('start', C, {r: .12, c: 'o', label: 'Policy đang đứng', val: `critic ${N(c)}, thật ${N(t)}`});
        w.text([X(.76), Y(-.5), -.34], 'không có dữ liệu', {c: 'r', dy: 15}); w.text([X(.25), Y(-.5), -.34], 'có dữ liệu', {c: 'd', dy: 15});
        w.text(C, 'critic ' + N(c), {c: 'o', w: 700, dy: -18, ...side}); if (Math.abs(c - t) > .12) w.text(B, 'thật ' + N(t), {c: 'b', w: 700, dy: 18, ...side});
      }};
  },
  say({k, u, v}) { const d = v.m === 'n' ? .9 * Math.max(0, u.a - .5) ** 1.1 * 1.8 : .35 * Math.max(0, u.a - .5); return k ? 'Que hồng nối điểm critic chấm với giá trị thật ngay bên dưới. Que dài là critic đang sai nhiều.' : d < .005 ? 'Chỗ này có dữ liệu nên hai mặt trùng nhau. Kéo quả cam sang vùng hồng xem chúng tách ra.' : `Chỗ này không có dữ liệu, critic lệch $${NM(d)}$ mà không ai sửa.`; },
  grab: {start(p, {u}) { u.a = Math.round(clamp(p[0] / 4 + .5, .02, .98) * 50) / 50; u.b = Math.round(clamp(p[1] / 2.6, -.44, .44) * 50) / 50; }}
};

/* Đường bay thật và đường tưởng tượng. Miệng loa là tầm lệch: trạng thái tưởng tượng có thể nằm đâu đó trên vành. */
SPACE.rollouterr = {
  view: {at: [0, .12, .3], span: 5, yaw: 56, pitch: 20, floor: -1.75},
  own: () => ({d: .05, a: 1.2}),
  make(v, u) {
    const cut = i => v.m === 's' && i % 2 === 1, e = [0]; for (let i = 1; i <= 8; i++) e.push((cut(i) ? 0 : e.at(-1)) * 1.2 + u.d);
    const S = 1.75, Y = t => -2.5 + t * .64, tr = t => [.35 * Math.sin(t * .5), Y(t), .42 + .42 * Math.sin(t * .7)], from = i => cut(i) ? 0 : e[i - 1], rad = t => { const i = Math.min(8, Math.floor(t + 1e-9) + 1); return mix(from(i), e[i], t - i + 1); }, on = (t, r, a) => { const p = tr(t); return [p[0] + r * S * Math.cos(a), p[1], p[2] + r * S * Math.sin(a)]; };
    return {
      caps: e.map((a, i) => i ? `Bước ${i}: đã lệch ${N(a)}${cut(i) ? ', tính từ một trạng thái thật vừa lấy lại.' : '.'}` : 'Đường xanh là diễn biến thật. Đường cam là thứ mô hình tưởng tượng.'),
      draw(w, s, {k, x}) {
        w.line(seq(49, i => tr(i / 6)), 'b', {r: .035}); w.ball(tr(0), .13, 'g', {tip: 'Trạng thái thật lúc bắt đầu'}); w.text(tr(0), 'bắt đầu', {c: 'g', dy: 28});
        if (x > .02) w.skin((a, b) => { const t = b * x * .99999; return on(t, rad(t), a * 2 * Math.PI); }, {n: [32, 48], wire: 0, c: 'r', o: .2});
        for (let i = 1; i <= k; i++) {
          const f = s(i), A = on(i - 1, from(i), u.a), B = on(i, e[i], u.a), M = w.lerp(A, B, f), full = f > .999;
          w.rod(A, M, .035, 'o'); if (cut(i) && i > 1) w.ball(tr(i - 1), .1, 'g', {tip: 'Lấy lại trạng thái thật, độ lệch về 0'});
          if (full) { w.ring(tr(i), e[i] * S, [0, 1, 0], 'r', {r: i === k ? .018 : .009, m: 32}); w.dash(tr(i), B, 'r', {r: .014, gap: .1}); w.ball(tr(i), .055, 'b'); if (i < k) w.ball(B, .075, 'o', {tip: `Bước ${i}: lệch $${NM(e[i], 3)}$`}); else { w.grip('im', B, {r: .13, c: 'o', move: 'wall', label: 'Trạng thái tưởng tượng', val: 'lệch ' + N(e[i])}); w.text(B, 'lệch ' + N(e[i]), {c: 'r', w: 700, dy: Math.sin(u.a) > 0 ? -20 : 26}); } }
          else if (i === k) w.ball(M, .12, 'o');
        }
        w.text(tr(8), 'thật', {c: 'b', w: 700, dy: -16, o: x < 7.5 ? 1 : 0}); w.hud(200, 291, `mỗi bước thêm ${pc(u.d)}, sai số cũ nhân 1,2`, {c: 'd', z: 12});
      }};
  },
  say({k, u}) { return !k ? 'Càng vào sâu là càng về sau. Chạy vài bước rồi nắm quả cam.' : u.d === .05 ? 'Vành tròn là mọi nơi có cùng độ lệch. Kéo quả cam ra xa hay lại gần để đổi sai số mỗi bước.' : `Sai số mỗi bước giờ là $${NM(100 * u.d, 1)}\\%$. Đổi một chút ở đây thì miệng loa cuối đường đổi rất nhiều.`; },
  grab: {im(p, {u, v}) { // điểm cam đang ở bước nào thì suy ngược ra sai số một bước từ đó
    const k = clamp(Math.round((p[1] + 2.5) / .64), 1, 8); let g = 0; for (let i = 1; i <= k; i++) g = (v.m === 's' && i % 2 === 1 ? 0 : g) * 1.2 + 1;
    const x = p[0] - .35 * Math.sin(k * .5), z = p[2] - .42 - .42 * Math.sin(k * .7), r = Math.hypot(x, z) / 1.75; if (r > .01) u.a = Math.atan2(z, x); u.d = clamp(Math.round(r / g * 200) / 200, .01, .06); }}
};

/* Cây tìm kiếm mọc trong không gian: mỗi lượt thử thêm một nút, nhánh hứa hẹn thành bụi rậm. */
SPACE.mcts = {
  view: {at: [0, 0, 1.24], span: 4.5, yaw: -14, pitch: 17, floor: -.45},
  own: () => ({c: .45}),
  make(v, u) {
    const p = [.35, .65, .5], n = [0, 0, 0], w0 = [0, 0, 0], r = K.rng(23), log = [], T0 = [0, 3, 9, 20, 40, 60];
    for (let i = 0; i < 60; i++) { const sc = n.map((a, j) => a ? w0[j] / a + u.c * Math.sqrt(Math.log(i + 1) / a) : 1e9 - j), j = sc.indexOf(Math.max(...sc)), win = r() < p[j] ? 1 : 0; n[j]++; w0[j] += win; log.push({i, j, win}); }
    const cnt = t => seq(3, j => log.slice(0, t).filter(a => a.j === j)), X = j => (j - 1) * 1.95, top = 2.75, rr = [0, .36, .62, .84, 1], jump = [0, 1, 4, 10, 31];
    const at = (j, l, a) => { const th = (a + .5) / 3 ** l * 2 * Math.PI + j; return [X(j) + rr[l] * Math.cos(th), rr[l] * Math.sin(th), 1.85 - l * .49]; }, spot = q => { let l = 0, a = q, m = 1; while (a >= m) { a -= m; m *= 3; l++; } return [l, l ? a * jump[l] % m : 0]; };
    return {
      caps: T0.map((t, i) => i ? `Sau ${t} lượt, ba nước đi được thăm lần lượt ${cnt(t).map(a => a.length).join(', ')} lần.` : 'Có ba nước đi, ta chưa biết nước nào tốt.'),
      draw(w, s, {k}) {
        const T = k ? mix(T0[k - 1], T0[k], s(k)) : 0, t = Math.floor(T + 1e-6), by = cnt(t);
        w.ball([0, 0, top], .19, 'b', {tip: 'Thế cờ hiện tại'});
        by.forEach((a, j) => { const win = sum(a.map(q => q.win)), A = [X(j), 0, 1.85], side = j === 1 ? {a: 'start', dx: 20} : {dx: j ? 16 : -20}; w.rod([0, 0, top], A, .018 + a.length * .0016, a.length ? 'b' : 'l'); w.ball(A, .16, a.length ? 'b' : 'l', {tip: a.length ? `Nước ${j + 1}: thắng ${win} trong ${a.length} lượt, điểm $${NM(win / a.length)}$` : `Nước ${j + 1}: chưa thử lần nào`});
          a.forEach((q, i) => { if (!i) return; const [l, m] = spot(i), g = clamp(T - q.i, .05, 1), up = at(j, l - 1, Math.floor(m / 3)), P = w.lerp(up, at(j, l, m), g); w.rod(up, P, .011, 'd'); w.ball(P, .062, q.win ? 'g' : 'r', {tip: `Lượt thử thứ ${i + 1} của nước ${j + 1}: ${q.win ? 'thắng' : 'thua'}`}); });
          w.text(A, a.length + ' lượt', {w: 700, dy: j === 1 ? -14 : -35, ...side}); w.text(A, a.length ? 'điểm ' + N(win / a.length) : 'nước ' + (j + 1), {c: 'd', z: 12, dy: j === 1 ? 1 : -20, ...side}); });
        const q = log[t], f = T - t; if (q && k && f > .001) w.ball(w.lerp([0, 0, top], [X(q.j), 0, 1.85], f), .1, 'o');
        const c0 = -.9, c1 = .9; w.rod([c0, -.5, 3.15], [c1, -.5, 3.15], .02, 'd'); w.grip('c', [mix(c0, c1, u.c / 1.5), -.5, 3.15], {r: .11, c: 'o', move: 'x', label: 'Độ tò mò', val: N(u.c)}); w.text([c0, -.5, 3.15], 'chắc ăn', {c: 'd', z: 12, a: 'end', dx: -15}); w.text([c1, -.5, 3.15], 'tò mò', {c: 'd', z: 12, a: 'start', dx: 15});
        w.hud(200, 291, 'xanh lá: lượt thắng, hồng: lượt thua', {c: 'd', z: 12});
      }};
  },
  say({k, u}) { return !k ? 'Kéo quả cam phía trên để chọn máy tìm kiếm tò mò tới đâu, rồi cho chạy.' : u.c < .1 ? 'Gần như không tò mò: nhánh nào may lúc đầu sẽ chiếm hết lượt.' : u.c > 1 ? 'Tò mò quá: ba bụi cây lớn gần bằng nhau, lượt thử bị rải mỏng.' : 'Nhánh hứa hẹn mọc rậm và sâu hơn. Các nhánh kia vẫn được ghé lại đôi lần.'; },
  grab: {c(p, {u}) { u.c = Math.round(clamp((p[0] + .9) / 1.8 * 1.5, 0, 1.5) * 20) / 20; }}
};

/* Bề sâu là các lời giải khác của cùng bài toán. Gom đủ nhiều thì bước hỏng lộ ra. */
SPACE.credit = {
  view: ({v, x}) => { const f = v.m === 'p' ? 0 : clamp(x - 2, 0, 1); return {at: [mix(.02, -.06, f), mix(-1.3, -.25, f), mix(0, -.05, f)], span: mix(4.15, 4.9, f), yaw: -14, pitch: mix(26, 38, f), floor: -.62}; },
  own: () => ({n: 0}),
  make(v, u) {
    const st = ['đọc đề', 'lập pt', 'biến đổi', 'thay số', 'kết luận'], ok = [1, 1, 0, 1, 1], p = v.m === 'p', r = K.rng(8);
    const all = seq(12, () => { const same = ok.map((_, i) => r() < (i === 2 ? .35 : .7)), good = same.map((q, i) => q ? ok[i] : +(r() < .9)); return {same, win: +good.every(Boolean)}; }), rows = all.slice(0, u.n);
    const mean = ok.map((_, i) => { const a = [0, ...rows.filter(q => q.same[i]).map(q => q.win)]; return [sum(a) / a.length, a.length]; }), X = i => (i - 2.15) * .95, Y = q => q ? -.95 + q * .24 : -1.35;
    const caps = p ? ['Lời giải có năm bước và đáp án cuối bị sai.', 'Ta chấm lần lượt từng bước.', 'Bước 3 là chỗ hỏng đầu tiên.', 'Chỉ bước 3 bị phạt. Các bước đúng được giữ lại.'] : ['Lời giải có năm bước và đáp án cuối bị sai.', 'Ta chỉ có một điểm duy nhất ở cuối: 0.', 'Điểm đó lan ngược về mọi bước.', u.n ? `Gom thêm ${u.n} lời giải khác. Những lời giải có bước 3 này được trung bình $${NM(mean[2][0])}$ điểm, còn có bước 1 này thì được $${NM(mean[0][0])}$.` : 'Cả bước đúng cũng bị phạt. Phải có nhiều lời giải khác nhau mới phân biệt được.'];
    return {caps, draw(w, s, {k}) {
      const Z = seq(5, i => { const e = p ? clamp(s(1) * 5 - i, 0, 1) : clamp(s(2) * 4 - (4 - i) * .75, 0, 1), to = p ? (ok[i] ? .3 : -.45) : mix(-.45, .75, Math.min(1, mean[i][0] / .8 * s(3))); return [e * to, e]; });
      seq(4, i => w.rod([X(i) + .4, Y(0), Z[i][0]], [X(i + 1) - .4, Y(0), Z[i + 1][0]], .02, 'd'));
      st.forEach((t, i) => { const [z, e] = Z[i], c = e < .5 ? 'b' : z < -.05 ? 'r' : 'g'; w.box([X(i), Y(0), z], [.8, .42, .16], c, {tip: e < .5 ? `Bước ${i + 1}, chưa có tín hiệu nào` : p ? ok[i] ? 'Bước này đúng, được giữ lại' : 'Bước này hỏng, bị phạt' : `Trung bình điểm của ${mean[i][1]} lời giải có bước này: $${NM(mean[i][0])}$`});
        w.text([X(i), Y(0) - .21, z], t, {z: 13, w: 600, dy: 17}); if (e > .5) w.text([X(i), Y(0), z + .08], p ? ok[i] ? '✓' : '✗' : u.n && s(3) > .6 ? N(mean[i][0]) : '−', {c, w: 700, z: 17, dy: -9}); });
      const F = [X(4) + .85, Y(0), 0]; w.rod([X(4) + .4, Y(0), Z[4][0]], F, .02, 'd'); w.ball(F, .15, 'r', {tip: 'Đáp án cuối sai: 0 điểm'}); if (p || s(1) > .5) w.text(F, '0', {c: 'r', w: 700, dy: -18});
      if (p && k === 1 && s(1) < 1) { const q = [mix(X(0), X(4), s(1)), Y(0), 1]; w.ball(q, .1, 'p'); w.rod(q, [q[0], q[1], .1], .015, 'p', {o: .6}); }
      if (p && s(2)) w.ring([X(2), Y(0), Z[2][0]], .62, [0, 0, 1], 'r', {r: .022, o: s(2)});
      if (!p && k === 2 && s(2) < 1) w.ball([mix(F[0], X(0), s(2)), Y(0), .55], .11, 'r');
      if (!p && k === 3) seq(12 - u.n, i => seq(5, j => w.box([X(j), Y(i + u.n + 1), -.43], [.8, .17, .03], 's3', {o: s(3) * .999})));
      if (!p && k === 3 && s(3) > .02) rows.forEach((q, i) => { const o = s(3); q.same.forEach((a, j) => w.box([X(j), Y(i + 1), -.4], [.8, .17, .1], a ? 'b' : 'l', {o, tip: a ? `Lời giải ${i + 2} viết bước ${j + 1} giống lời giải này` : `Lời giải ${i + 2} viết bước ${j + 1} theo cách khác`})); w.ball([F[0], Y(i + 1), -.38], .09, q.win ? 'g' : 'r', {o, tip: `Lời giải ${i + 2}: $${q.win}$ điểm`}); });
      if (!p && k === 3 && s(3) > .99) { const y = Y(Math.max(.6, u.n)); w.rod([X(-.75), Y(.6), -.4], [X(-.75), Y(12), -.4], .02, 'd'); w.grip('more', [X(-.75), y, -.36], {r: .12, c: 'o', move: 'y', label: 'Số lời giải gom thêm', val: String(u.n)}); w.text([X(-.75), y, -.36], u.n ? '+' + u.n + ' bài' : 'thêm bài', {c: 'o', w: 700, a: 'start', dx: -12, dy: -17}); }
    }};
  },
  say({k, u, v}) { return v.m === 'p' ? 'Bậc nổi lên là được giữ, bậc lún xuống là bị phạt.' : k < 3 ? 'Mỗi bậc là một bước giải. Bậc lún xuống là bị phạt.' : !u.n ? 'Kéo quả cam ra xa để gom thêm lời giải khác của cùng bài.' : u.n < 9 ? `Mới gom thêm ${u.n} lời giải, vẫn có bước đúng bị điểm thấp oan. Gom nữa nhé.` : 'Thanh xanh là lời giải khác dùng lại đúng bước ấy. Lời giải nào có bước 3 này cũng sai, nên nó lộ ra dần.'; },
  grab: {more(p, {u}) { u.n = clamp(Math.round((p[1] + .95) / .24), 0, 12); }}
};

/* Mỗi hàng là một mốc, càng xa càng về sau. Cột cao là ô đã ghé nhiều. */
SPACE.chainbonus = {
  view: ({x}) => ({at: [0, mix(-1, -.2, x / 6), .1], span: 4.75, yaw: -13, pitch: 38, floor: -.02}),
  own: () => ({c: 5}),
  make(v, u) {
    const b = v.m === 'b', far = b ? [0, 1, 2, 4, 5, 7, 10] : [0, 1, 2, 1, 1, 2, 1], ep = b ? [0, 1, 2, 3, 4, 5, 7] : [0, 1, 10, 100, 500, 1000, 3000], vis = seq(10, () => 0), snaps = far.map((f, i) => { for (let j = 0; j <= Math.min(f, 9); j++) vis[j] += b ? 1 : (i ? 3 : 1); return vis.slice(); });
    const X = i => (i - 5) * .43, Y = q => -1.05 + q * .44, H = n => .05 + n * (b ? .065 : .035);
    return {draw(w, s, {k}) {
      const f = k ? s(k) : 1, x = mix(far[Math.max(0, k - 1)], far[k], f), pos = [];
      for (let q = 0; q <= k; q++) { const now = q === k ? f : 1; if (now < .02) continue;
        seq(11, i => { const goal = i === 10, n = goal ? 0 : mix(q ? snaps[q - 1][i] : 0, snaps[q][i], now); w.box([X(i), Y(q), H(n) / 2], [.385, .38, H(n)], goal ? 'g' : n > .01 ? 'b' : 's3', {o: Math.min(1, now * 2), tip: goal ? 'Đích, phần thưởng thật nằm ở đây' : n > .01 ? `Ô ${i + 1}: đã ghé, cột càng cao càng quen` : `Ô ${i + 1}: chưa ghé lần nào`}); });
        const a = q === k ? x : far[q], i = Math.round(a), n = i > 9 ? 0 : snaps[q][i]; pos.push([X(a), Y(q), H(n) + .12]); }
      if (pos.length > 1) w.line(pos, 'o', {r: .022}); pos.forEach((p, q) => w.ball(p, q === k ? .14 : .07, 'o', {tip: `Mốc lần ${N(ep[q])}: agent tới ${far[q] === 10 ? 'đích' : 'ô ' + (far[q] + 1)}`}));
      if (b) seq(10, i => { if (snaps[k][i] < 1 && i > x + .4) w.ball([X(i), Y(k), .32 + .03 * Math.sin(w.now * 3 + i)], .07, 'g', {tip: 'Ô lạ, tới là được cộng thưởng'}); });
      else { w.box([X(-1.05), Y(k), .06], [.34, .34, .1], 'r', {tip: 'Nút quay về, cho ngay $0{,}01$ điểm'}); w.text([X(-1.05), Y(k), .1], '0,01', {c: 'r', w: 700, dy: -14}); }
      w.text([X(10), Y(k), .1], 'đích', {c: 'g', w: 700, dy: -16}); w.text([X(10) + .3, Y(0), 0], 'lần 0', {c: 'd', z: 12, a: 'start'}); if (k) w.text([X(10) + .3, Y(k), 0], 'lần ' + N(ep[k]), {c: 'd', z: 12, a: 'start'});
      const c = u.c, fy = -1.85; w.rod([X(0), fy, .02], [X(10), fy, .02], .015, 'd'); seq(c + 1, i => { const z = .5 * 2 ** -i; w.box([X(i), fy, z / 2], [.3, .1, z], 'p', {tip: i ? `Bấm bừa mà tới ${i === 10 ? 'đích' : 'ô ' + (i + 1)}: $1/${NM(2 ** i, 0)}$` : 'Ô xuất phát'}); }); w.grip('to', [X(c), fy - .12, .1], {r: .11, c: 'p', move: 'x', label: 'Muốn tới ô nào', val: c === 10 ? 'đích' : 'ô ' + (c + 1)}); w.text([X(c), fy - .12, .1], `bấm bừa: 1/${N(2 ** c)}`, {c: 'p', w: 700, dy: 18, a: c > 7 ? 'end' : 'middle', dx: c > 7 ? 14 : 0});
    }};
  },
  alive: true,
  say({u}) { const c = u.c; return `Cột tím là cơ hội tới từng ô nếu chỉ bấm bừa. Tới ${c === 10 ? 'đích' : 'ô ' + (c + 1)} thì trung bình cần $${NM(2 ** c, 0)}$ lần thử.`; },
  grab: {to(p, {u}) { u.c = clamp(Math.round(p[0] / .43 + 5), 1, 10); }}
};

}
