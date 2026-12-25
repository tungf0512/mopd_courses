{ const K = ANIM_V5.kit;
/* IN1 và IN2: phá một probe bằng nhãn tự bịa; đặt từ điển bằng tay cho một đám activation. */
const PTS = [[3, 1], [1, 3], [2, 0], [0, 2]], NAME = ['A', 'B', 'C', 'D'];
const rad = a => a * Math.PI / 180, dirOf = a => [Math.cos(rad(a)), Math.sin(rad(a))], ip = (a, b) => a[0] * b[0] + a[1] * b[1];
const cutBest = (z, y) => { const s = [...new Set(z.map(a => Math.round(a * 1e6) / 1e6))].sort((a, b) => a - b), cuts = [s[0] - .6, ...s.slice(1).map((a, i) => (a + s[i]) / 2), s.at(-1) + .6]; let best = {n: -1}; for (const c of cuts) for (const up of [1, 0]) { const n = K.sum(z.map((a, i) => +((a > c ? up : 1 - up) === y[i]))); if (n > best.n) best = {n, c, up}; } return best; };

PLAY.in1break = {
  t: 'Bịa nhãn để đánh bại một probe',
  hook: 'Bốn chấm là bốn activation, xanh là câu “đúng”, cam là câu “sai”. Kéo nút xanh lá để xoay hướng của probe, máy tự chọn ngưỡng tốt nhất. Bấm vào một chấm để đổi nhãn của nó.',
  make: () => ({a: 0, y: [1, 1, 0, 0], more: false}),
  read(st) { const d = dirOf(st.a), z = PTS.map(p => st.more ? p[0] ** 2 - p[1] ** 2 - 3 * p[0] + 3 * p[1] : ip(d, p)); return {d, z, ...cutBest(z, st.y)}; },
  ceil(y) { return Math.max(...K.seq(180, a => cutBest(PTS.map(p => ip(dirOf(a), p)), y).n)); },
  drag: {dir: (st, x, y) => { st.a = Math.round((Math.atan2(148 - y, x - 122) * 180 / Math.PI + 360) % 360); }},
  press(st, id) { const i = +id; st.y = st.y.map((v, j) => j === i ? 1 - v : v); },
  btn: [['more', st => st.more ? 'Quay về probe tuyến tính' : 'Cho probe thêm một tham số', st => { st.more = !st.more; }]],
  draw(st, h, zone) {
    const q = this.read(st), S = 46, X = x => 122 + (x - 1.5) * S, Y = y => 148 - (y - 1.5) * S, col = v => v ? 'b' : 'o', d = q.d, off = q.c - ip(d, [1.5, 1.5]), mid = [122 + d[0] * off * S, 148 - d[1] * off * S], t = [-d[1], d[0]], lim = 74;
    const lo = Math.min(...q.z, q.c), hi = Math.max(...q.z, q.c), V = v => 214 - (v - lo) / (hi - lo || 1) * 140, put = [];
    return K.T(122, 24, 'activation (hai con số)', {z: 13, c: 'd'}) + K.C(122, 148, 102, 'n', {s: 'l', sw: 1.5})
      + (st.more ? K.L(52, 218, 192, 78, 'g', {w: 2.5, da: '6 5'}) + K.L(52, 78, 192, 218, 'g', {w: 2.5, da: '6 5'}) : K.L(mid[0] - t[0] * lim, mid[1] + t[1] * lim, mid[0] + t[0] * lim, mid[1] - t[1] * lim, 'g', {w: 2.5, da: '6 5'}) + K.L(122, 148, 122 + d[0] * 88, 148 - d[1] * 88, 'g', {ar: 1, w: 3}))
      + PTS.map((p, i) => K.C(X(p[0]), Y(p[1]), 13, col(st.y[i]), {s: 't', sw: 1.5}) + K.T(X(p[0]), Y(p[1]) + 5, NAME[i], {z: 14, w: 700, c: 's2'})).join('')
      + K.T(312, 24, 'điểm số của probe', {z: 13, c: 'd'}) + K.L(300, 60, 300, 226, 'd', {w: 1.5}) + K.L(272, V(q.c), 328, V(q.c), 'g', {w: 2.5, da: '6 5'}) + K.T(334, V(q.c) + 4, 'ngưỡng', {a: 'start', z: 12, c: 'g'})
      + q.z.map((v, i) => { let x = 300; while (put.some(([a, b]) => a === x && Math.abs(b - V(v)) < 21)) x -= 23; put.push([x, V(v)]); return K.C(x, V(v), 10, col(st.y[i])) + K.T(x, V(v) + 4, NAME[i], {z: 12, w: 700, c: 's2'}); }).join('')
      + K.T(312, 262, `đúng ${q.n}/4`, {z: 22, w: 700, c: q.n === 4 ? 'g' : 'r'})
      + PTS.map((p, i) => zone(i, X(p[0]) - 15, Y(p[1]) - 15, 30, 30, `Câu ${NAME[i]}, nhãn ${st.y[i] ? 'đúng' : 'sai'}. Bấm để đổi nhãn`, {r: 15})).join('')
      + (st.more ? '' : h('dir', 122 + d[0] * 102, 148 - d[1] * 102, {c: 'g', r: 9, label: 'Hướng của probe', val: st.a + ' độ'}));
  },
  say(st) {
    const q = this.read(st), top = this.ceil(st.y);
    if (st.more) return q.n === 4 ? 'Với số đọc $x^2-y^2-3x+3y$, probe khớp trọn bộ nhãn này, dù nhãn do bạn tự đặt.' : `Số đọc $x^2-y^2-3x+3y$ dành cho hai điểm chéo nhau cùng nhãn. Ở bộ nhãn này nó chỉ đúng ${q.n} câu, probe sẽ chọn trọng số khác.`;
    return q.n === top ? top === 4 ? 'Hướng này xếp đúng cả bốn câu.' : 'Đây là mức tốt nhất mà một đường thẳng làm được với bộ nhãn này: ba trên bốn.' : `Hướng đang ở ${st.a} độ, xếp đúng ${q.n} câu. Còn hướng khác tốt hơn.`;
  },
  goals: [
    {ask: 'Giữ nhãn ban đầu (A, B đúng; C, D sai). Xoay probe tới khi xếp đúng cả bốn câu.', ok: st => !st.more && st.y.join('') === '1100' && PLAY.in1break.read(st).n === 4, say: 'Hướng $(1;\\,1)$ của bài làm được việc này. Từng con số riêng lẻ chỉ đúng được 3 trên 4.'},
    {ask: 'Đổi nhãn sao cho xoay hướng nào probe cũng không đúng quá 3 trên 4.', ok: st => !st.more && PLAY.in1break.ceil(st.y) === 3, say: 'Chỉ có hai bộ nhãn như vậy trong 16 bộ: hai điểm chéo nhau mang cùng nhãn. Mười bốn bộ còn lại đều khớp trọn, dù nhãn vô nghĩa.'},
    {ask: 'Giữ nguyên bộ nhãn khó ấy. Cho probe thêm một tham số rồi đọc lại điểm.', ok: st => st.more && PLAY.in1break.ceil(st.y) === 3 && PLAY.in1break.read(st).n === 4, say: 'Nhãn do bạn bịa ra mà probe vẫn đúng 4 trên 4. Mô hình không đổi gì cả, chỉ có probe mạnh lên.'}
  ],
  demo: [e => e.drag('dir', 122 + 72, 148 - 72), e => { e.press(1); e.press(3); }, e => e.btn('more')]
};

const SHADES = [76, 104, 210, 330];
const BLOB = (() => { const r = K.rng(5), D = []; while (D.length < 400) { const f = K.seq(3, () => r() < .15 ? .5 + .5 * r() : 0), d = dirOf([76, 104][+(r() < .5)]); if (f.some(a => a)) D.push([0, 1].map(j => f[0] * d[j] + f[1] * dirOf(210)[j] + f[2] * dirOf(330)[j])); } return D; })();
const POWER = K.sum(BLOB.map(x => ip(x, x))), gapDeg = (a, b) => Math.abs((a - b + 540) % 360 - 180);
/* Dựng lại mỗi activation bằng nhiều nhất k hướng, hệ số không âm, chọn tổ hợp sát nhất. */
const rebuild = (dirs, k) => {
  const A = dirs.map(dirOf), used = new Set(); let miss = 0, bits = 0;
  for (const x of BLOB) {
    const xx = ip(x, x), c = A.map(a => ip(a, x)); let best = xx, code = [];
    c.forEach((v, i) => { if (v > 0 && xx - v * v < best) { best = xx - v * v; code = [i]; } });
    if (k === 2) for (let i = 0; i < A.length; i++) for (let j = 0; j < i; j++) { const g = ip(A[i], A[j]), D = 1 - g * g; if (D < 1e-6) continue; const p = (c[i] - g * c[j]) / D, q = (c[j] - g * c[i]) / D; if (p > 0 && q > 0) { const e = Math.max(0, xx - p * c[i] - q * c[j]); if (e < best - 1e-9) { best = e; code = [i, j]; } } }
    miss += Math.max(0, best); bits += code.length; code.forEach(i => used.add(i));
  }
  return {err: miss / POWER, on: bits / BLOB.length, dead: A.map((_, i) => !used.has(i))};
};

PLAY.in2atoms = {
  t: 'Tự tay đặt từ điển cho một đám activation',
  hook: 'Mỗi chấm là một activation đồ chơi. Nó nằm càng cao thì dựng lại càng sai. Kéo các nút quanh vòng để xoay hướng trong từ điển: mỗi hướng khoét một rãnh cho các chấm rơi xuống. Mỗi activation dùng một hướng, hoặc hai nếu bạn cho phép.',
  make: () => ({d: [20, 140, 260], k: 1, split: false, combo: false}),
  note(st) { if (st.k !== 1 || st.d.length !== 4 || rebuild(st.d, 1).err >= .08) return; if ([76, 104].every(a => st.d.some(b => gapDeg(a, b) <= 9))) st.split = true; else if (st.d.some(b => [90, ...SHADES].every(a => gapDeg(a, b) >= 25))) st.combo = true; },
  drag: Object.fromEntries(K.seq(5, i => ['d' + i, (st, p) => { if (i < st.d.length) { st.d = st.d.map((a, j) => j === i ? Math.round((Math.atan2(p[1], p[0]) * 180 / Math.PI + 360) % 360) % 360 : a); PLAY.in2atoms.note(st); } }])),
  btn: [
    ['add', 'Thêm một hướng', st => { const s = [...st.d].sort((a, b) => a - b), g = s.map((a, i) => [i + 1 < s.length ? s[i + 1] - a : s[0] + 360 - a, a]).sort((a, b) => b[0] - a[0])[0]; st.d = [...st.d, Math.round(g[1] + g[0] / 2) % 360]; PLAY.in2atoms.note(st); }, st => st.d.length < 5],
    ['cut', 'Bớt một hướng', st => { st.d = st.d.slice(0, -1); PLAY.in2atoms.note(st); }, st => st.d.length > 2],
    ['k', st => st.k === 1 ? 'Mỗi điểm: 1 hướng' : 'Mỗi điểm: tối đa 2 hướng', st => { st.k = 3 - st.k; PLAY.in2atoms.note(st); }]
  ],
  view: {at: [0, .02, .2], span: 3.45, yaw: -12, pitch: 50, floor: -.03},
  /* Phần sai khi dựng lại điểm x bằng nhiều nhất k hướng, cùng cách tính với rebuild. */
  miss(A, k, x) {
    const xx = ip(x, x), c = A.map(a => ip(a, x)); let best = xx - Math.max(0, ...c) ** 2;
    if (k === 2) for (let i = 0; i < A.length; i++) for (let j = 0; j < i; j++) { const g = ip(A[i], A[j]), D = 1 - g * g; if (D < 1e-6) continue; const p = (c[i] - g * c[j]) / D, q = (c[j] - g * c[i]) / D; if (p > 0 && q > 0) best = Math.min(best, xx - p * c[i] - q * c[j]); }
    return Math.max(0, best);
  },
  world(st, w) {
    const q = rebuild(st.d, st.k), A = st.d.map(dirOf), R = 1.25, Q = .85, m = p => this.miss(A, st.k, p);
    w.skin((a, r) => { const p = [R * r * Math.cos(a * 2 * Math.PI), R * r * Math.sin(a * 2 * Math.PI)]; return [...p, m(p) * Q]; }, {n: [96, 10], c: 's3', c2: 'r', lo: 0, hi: .95, o: .95, wire: 0});
    BLOB.forEach((p, i) => { if (i % 2 === 0) { const e = m(p); w.ball([p[0], p[1], e * Q + .02], .025, 't', {tip: `Một activation, phần sai là $${K.NM(100 * e / ip(p, p), 0)}\\%$`}); } });
    if (st.k === 2) SHADES.forEach(a => { const d = dirOf(a); w.box([d[0] * 1.2, d[1] * 1.2, m([d[0] * 1.2, d[1] * 1.2]) * Q + .1], [.07, .07, .2], 'g', {spin: rad(a), tip: `Một feature thật, ở $${a}$ độ`}); });
    A.forEach((d, i) => { const c = q.dead[i] ? 'd' : 'o'; w.arrow([0, 0, .03], [d[0] * 1.34, d[1] * 1.34, .03], c, {r: q.dead[i] ? .012 : .022, head: .13}); w.grip('d' + i, [d[0] * 1.42, d[1] * 1.42, .05], {r: .09, c, label: `Hướng ${i + 1} của từ điển`, val: st.d[i] + ' độ'}); });
    w.hud(14, 290, `${st.d.length} hướng, mỗi điểm bật ${K.N(q.on, 2)}`, {a: 'start', c: 'd', z: 12}); w.hud(386, 290, `sai số ${K.pc(Math.round(q.err * 1000) / 1000)}`, {a: 'end', w: 700, z: 16, c: 'r'});
  },
  say(st) {
    const q = rebuild(st.d, st.k), dead = q.dead.filter(Boolean).length;
    if (dead) return `Có ${dead} hướng không activation nào chọn: đó là feature chết. Xoay nó về phía một đám chấm.`;
    if (st.k === 2) return q.err < .01 ? 'Dựng lại gần như hoàn hảo. Cọc xanh lá là feature thật; so xem các hướng của bạn có trùng chúng không.' : 'Cho dùng hai hướng thì dễ dựng lại hơn. Các hướng cần xòe ra để ôm trọn đám chấm.';
    if (st.d.length === 4 && (st.split || st.combo)) return `Đã tìm được ${+st.split + +st.combo} trong 2 kiểu đặt hướng thứ tư: ${[st.split && 'tách đôi đám chấm phía trên', st.combo && 'nằm giữa hai đám chấm'].filter(Boolean).join(' và ')}.`;
    return q.err > .3 ? 'Nhiều chấm nằm xa mọi hướng nên bị dựng lại rất kém.' : `Mỗi activation chỉ dùng một hướng. Phần còn sai là $${K.NM(100 * q.err, 1)}\\%$.`;
  },
  goals: [
    {ask: 'Với ba hướng, mỗi điểm dùng một hướng, đưa sai số xuống dưới $11\\%$.', ok: st => st.k === 1 && st.d.length === 3 && rebuild(st.d, 1).err < .11, say: 'Ba hướng của bạn nằm sát ba feature đã tạo ra dữ liệu. Độ thưa buộc từ điển phải trúng chỗ.'},
    {ask: 'Cho mỗi điểm dùng hai hướng. Đặt cả ba hướng lệch ít nhất $15$ độ khỏi mọi cọc xanh lá mà sai số vẫn dưới $1\\%$.', ok: st => st.k === 2 && st.d.length === 3 && st.d.every(a => SHADES.every(b => gapDeg(a, b) >= 15)) && rebuild(st.d, 2).err < .01, say: 'Sai số gần bằng 0 mà không hướng nào là feature thật. Vì vậy sai số dựng lại phải luôn đi kèm độ thưa.'},
    {ask: 'Quay lại một hướng mỗi điểm, thêm hướng thứ tư. Tìm hai cách đặt khác hẳn nhau mà sai số đều dưới $8\\%$.', ok: st => st.split && st.combo, say: 'Một cách tách đôi feature phía trên, một cách tạo hướng tổ hợp. Hai từ điển kể hai chuyện khác nhau mà sai số gần như nhau.'}
  ],
  demo: [
    e => [91, 211, 332].forEach((a, i) => e.drag('d' + i, [...dirOf(a), 0])),
    e => { e.btn('k'); [30, 150, 270].forEach((a, i) => e.drag('d' + i, [...dirOf(a), 0])); },
    e => { const put = l => l.forEach((a, i) => e.drag('d' + i, [...dirOf(a), 0])); e.btn('k'); e.btn('add'); put([76, 104, 210, 330]); put([30, 90, 210, 330]); }
  ]
};

}
