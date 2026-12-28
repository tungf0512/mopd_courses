{ const K = ANIM_V5.kit;
/* Hệ thống và agent: gạch 1 GB, vòng tròn GPU, bậc thang phiên bản, nhật ký, bộ nhớ laptop, mặt nạ, nén ngữ cảnh, thế giới ẩn. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* Nền là số tham số, chiều cao là số byte của mỗi tham số, nên mỗi viên gạch đúng 1 GB. */
SPACE.memstack = {
  view({x, v}) { const top = {full: [0, 2, 4, 8, 16], lora: [0, 2, 3, 4], inf: [0, 2, 3]}[v.m], i = Math.min(top.length - 1, Math.floor(x)), q = mix(top[i], top[Math.min(top.length - 1, i + 1)], ease(part(x - i, 0, .45))) / 16; return {at: [mix(.2, .38, q), -.1, mix(.42, 1.08, q)], span: mix(3.05, 4, q), yaw: -24, pitch: 21, floor: -.05}; },
  own: () => ({n: 7}),
  make(v, u) {
    const n = u.n, full = v.m === 'full', P = {full: [['trọng số FP16', 2 * n, 'b', 'trọng số'], ['gradient', 2 * n, 'o', 'gradient'], ['bản FP32', 4 * n, 'p', 'bản FP32'], ['$m$ và $v$ của Adam', 8 * n, 'r', 'm và v']], lora: [['trọng số FP16', 2 * n, 'b', 'trọng số'], ['adapter và optimizer', 1, 'o', 'adapter + Adam'], ['activation (giả định)', 10, 'g', 'activation']], inf: [['trọng số FP16', 2 * n, 'b', 'trọng số'], ['KV cache (giả định)', 6, 'g', 'KV cache']]}[v.m];
    const c = .4, h = .152, X = i => -1.35 + (i % 4) * c, Y = i => (Math.floor(i / 4) - 1) * c, bricks = []; P.forEach(([, g, col, name], q) => seq(g, () => { const i = bricks.length; bricks.push({q, col, i: i % n, z: Math.floor(i / n), name}); }));
    const from = P.map((_, q) => sum(P.slice(0, q).map(a => a[1])));
    return {
      caps: [`Ta bắt đầu với mô hình ${n} tỉ tham số.`, ...P.map((a, i) => `Thêm ${a[0]}: ${a[1]} GB. Tổng cộng đã là ${from[i] + a[1]} GB.`)],
      draw(w, s, {k}) {
        seq(12, i => w.box([X(i), Y(i), -.02], [c * .94, c * .94, .03], i < n ? 'd' : 's3', {tip: i < n ? 'Một ô nền là $1$ tỉ tham số' : 'Ô trống, kéo chấm cam để thêm tham số'}));
        let high = 0; bricks.forEach((b, j) => { const u0 = s(b.q + 1); if (!u0) return; const late = (j - from[b.q]) / P[b.q][1], e = part(u0, late * .55, .45 + late * .55); if (!e) return; const z = h * (b.z + .5) + (1 - e * e) * .5; high = Math.max(high, z + h / 2); w.box([X(b.i), Y(b.i), z], [c * .9, c * .9, h * .88], b.col, {o: e < .25 ? e * 4 : 1, tip: `$1$ GB của ${b.name}`}); });
        let top = 0; P.forEach(([, g, col, name], q) => { const t = part(s(q + 1), .6, 1); if (!t) return; const z0 = Math.max(top, Math.floor(from[q] / n) * h), z1 = Math.ceil((from[q] + g) / n) * h, z = Math.max((z0 + z1) / 2, top + .1); top = z + .2; w.text([X(3) + c * .75, Y(0), z], `${name}: ${g} GB`, {a: 'start', dx: 6, c: col, w: 700, o: t}); });
        const tot = sum(P.map((a, i) => a[1] * s(i + 1))); if (k) w.text([X(1) + c * .5, Y(4), Math.min(high, 16 * h)], N(tot, 0) + ' GB', {w: 700, z: 18, dy: -20});
        w.rod([-1.55, -.85, 0], [-1.55 + 12 * .19, -.85, 0], .014, 'd'); w.grip('n', [-1.55 + n * .19, -.85, .04], {r: .085, c: 'o', move: 'x', label: 'Số tham số', val: n + ' tỉ'}); w.text([-1.55 + 12 * .19, -.85, 0], n + ' tỉ tham số', {a: 'start', dx: 9, c: 'o', w: 700});
        if (full && s(4) > .9) w.text([X(3) + c * .75, Y(0), 14.6 * h], 'gấp 8 lần', {a: 'start', dx: 6, dy: -16, w: 700, z: 16, o: part(s(4), .9, 1)});
        w.hud(386, 292, 'mỗi viên gạch là 1 GB', {a: 'end', c: 'd', z: 12});
      }};
  },
  say({k, v}) { return !k ? 'Mỗi ô nền là một tỉ tham số. Gạch sẽ chồng lên từng ô, mỗi viên là một byte cho mỗi tham số.' : v.m === 'full' ? k < 4 ? 'Nền rộng bằng số tham số. Mỗi thứ giữ thêm sẽ làm tháp cao lên.' : 'Tháp cao 16 viên trên mỗi ô. Đổi số tham số thì nền rộng ra, còn chiều cao vẫn là 16 byte.' : v.m === 'lora' ? 'Hai lớp dưới vẫn còn đủ, nhưng phần phải học chỉ là vài viên lẻ phía trên.' : 'Suy luận chỉ cần trọng số và KV cache. Không có gradient, không có Adam.'; },
  grab: {n(p, {u}) { u.n = clamp(Math.round((p[0] + 1.55) / .19), 1, 12); }}
};

/* Bốn GPU đứng thành vòng. Cột cao bằng tổng đang giữ, mỗi màu là phần góp của một GPU. */
SPACE.allreduce = {
  view: {at: [0, .05, .5], span: 4.15, yaw: -7, pitch: 35, floor: -.02},
  own: () => ({g: [1, 2, 3, 4], all: 0}),
  make(v, u) {
    const g = u.g, S = sum(g), H = 1.5 / Math.max(10, S), XY = [[-1.95, 1], [1.95, 1], [1, -1.05], [-1, -1.05]], col = ['b', 'g', 'o', 'p'], C = u.all ? [0, 1, 2, 3] : [0], wd = u.all ? .3 : .52;
    // hold[k][c][i]: các phần góp có trong mảnh c tại GPU i sau lượt k
    const hold = [C.map(() => seq(4, i => [i]))]; seq(6, k => hold.push(C.map((c, q) => { const a = hold[k][q].map(z => [...z]), i = (c + k) % 4, j = (i + 1) % 4; a[j] = k < 3 ? [...a[j], ...a[i]] : [...a[i]]; return a; })));
    const val = l => sum(l.map(i => g[i])), base = (i, q) => [XY[i][0] + (u.all ? (q % 2 ? .19 : -.19) : 0), XY[i][1] + (u.all ? (q > 1 ? -.19 : .19) : 0), .1], one = hold.map(a => a[0]);
    const line = k => { const i = (k - 1) % 4, j = k % 4, a = val(one[k - 1][i]), b = val(one[k - 1][j]); return `GPU ${i + 1} gửi sang GPU ${j + 1}: $${a}+${b}=${a + b}$.${k === 3 ? ' Thế là đã đủ tổng.' : ''}`; };
    return {
      caps: u.all ? ['Vẫn bốn GPU ấy, nhưng gradient được chia làm bốn mảnh, mỗi mảnh xuất phát từ một GPU khác nhau.', 'Lượt 1: bốn đường cùng chở, mỗi đường một mảnh.', 'Lượt 2: lại bốn đường cùng chở. Không đường nào ngồi chơi.', `Lượt 3: mỗi GPU đã giữ một mảnh đủ tổng ${S}.`, 'Lượt 4: các mảnh đủ tổng đi tiếp để báo cho máy kế bên.', 'Lượt 5: mỗi GPU đã có ba mảnh đủ tổng.', `Lượt 6: cả bốn mảnh ở mọi GPU đều bằng ${S}. Vẫn sáu lượt, nhưng mỗi lượt chỉ chở một phần tư gradient.`]
        : [`Bốn GPU có gradient ${g[0]}, ${g[1]}, ${g[2]} và ${g[3]}. Bản thật chia nhỏ gradient rồi gửi song song.`, line(1), line(2), line(3), `Tổng ${S} lại được gửi đi tiếp một vòng nữa.`, `GPU 2 nhận được ${S}.`, `Cả bốn GPU có cùng tổng ${S}. Chia cho 4, trung bình là ${N(S / 4)}.`],
      draw(w, s, {k}) {
        const q = s(k), move = k && q < 1, st = hold[move ? k - 1 : k];
        XY.forEach((p, i) => { const n = XY[(i + 1) % 4], a = [...p, .05], b = [...n, .05], d = w.unit(w.sub(b, a)), busy = move && C.some(c => (c + k - 1) % 4 === i); w.arrow(w.add(a, d, .5), w.add(b, d, -.5), busy ? 'o' : 'd', {r: busy ? .035 : .02, tip: `Đường từ GPU ${i + 1} sang GPU ${(i + 1) % 4 + 1}`}); w.box([p[0], p[1], .05], [.86, .86, .1], 's3', {tip: `GPU ${i + 1}, gradient riêng là $${g[i]}$`}); });
        const tower = (l, p, o) => { let z = p[2]; l.forEach(i => { const h = g[i] * H; w.box([p[0], p[1], z + h / 2], [wd * .92, wd * .92, h * .96], col[i], {o, tip: `Phần góp $${g[i]}$ của GPU ${i + 1}`}); z += h; }); return z; };
        const tops = XY.map(() => 0);
        C.forEach((c, m) => {
          const from = (c + k + 3) % 4, to = k ? (from + 1) % 4 : -1;
          st[m].forEach((l, i) => { const out = move && k > 3 && i === to ? 1 - ease(part(q, .3, .8)) : 1; if (out > .02) tops[i] = Math.max(tops[i], tower(l, base(i, m), out)); });
          if (move) { const a = base(from, m), b = base(to, m), h = k <= 3 ? val(st[m][to]) * H : 0, p = w.lerp(a, [b[0], b[1], b[2] + h], ease(q)); p[2] += (k > 3 ? .3 : .55) * Math.sin(Math.PI * ease(q)); tower(st[m][from], p, 1); }
        });
        XY.forEach((p, i) => {
          w.text([p[0], p[1] - .43, .02], 'GPU ' + (i + 1), {c: 'd', dy: 13, dx: [-6, 14, 0, 0][i]});
          if (!u.all) { const t = val(st[0][i]); w.text([p[0], p[1], tops[i]], t, {w: 700, z: 18, c: t === S ? 'g' : 't', dy: k ? -14 : -22}); if (!k) w.grip('g' + i, [p[0], p[1], tops[i] + .02], {r: .09, c: 'r', move: 'z', label: 'Gradient của GPU ' + (i + 1), val: g[i]}); }
          else { const d = C.filter((c, m) => st[m][i].length === 4).length; if (d) w.text([p[0], p[1], tops[i]], `${d}/4 đủ`, {w: 700, c: d === 4 ? 'g' : 'd', dy: -14}); }
        });
        seq(4, i => { const e = u.all ? .13 : .078; w.box([(i % 2 ? e : -e), .42 + (i > 1 ? -e : e), .09], [.15, .15, .15], u.all ? 'o' : 'd', {tap: 'cut', label: u.all ? 'Gộp lại thành một mảnh' : 'Chia gradient làm bốn mảnh'}); }); w.text([0, .22, 0], u.all ? 'chạm: gộp lại' : 'chạm: chia 4 mảnh', {c: 'o', z: 12, dy: 13});
      }};
  },
  say({k, u}) { return u.all ? k < 4 ? 'Nhìn các mũi tên: cả bốn đường cùng làm việc trong một lượt. Đó là lý do không có nút thắt.' : 'Cột đủ bốn màu là mảnh đã có phần góp của cả bốn GPU.' : k < 1 ? 'Mỗi màu là phần của một GPU. Nắm chấm đỏ để đổi gradient, rồi xem các màu gom lại.' : k < 4 ? 'Cột chưa đủ bốn màu thì tổng còn thiếu phần của ai đó.' : k < 6 ? 'Giờ không cộng nữa, chỉ chép cột đủ bốn màu sang máy kế bên.' : 'Lượt nào cũng chỉ có một đường bận, ba đường rảnh. Chạm khối ở giữa để chia gradient làm bốn mảnh.'; },
  grab: Object.fromEntries(seq(4, i => ['g' + i, (p, {u}) => { const o = sum(u.g) - u.g[i], z = p[2] - .12, far = x => Math.abs(x * 1.5 / Math.max(10, o + x) - z); u.g[i] = seq(6, x => x + 1).reduce((a, x) => far(x) < far(a) ? x : a, 1); }])),
  press(id, {u}) { u.all = u.all ? 0 : 1; }
};

/* Dọc theo thời gian, hai cụm máy là hai làn, chiều cao là phiên bản trọng số. */
SPACE.gantt = {
  view: {at: [.2, .02, .5], span: 4.5, yaw: -17, pitch: 28, floor: -.02},
  own: () => ({G: 2, T: 2}),
  make(v, u) {
    const a = v.m === 'a', G = u.G, T = u.T, gen = [], tr = []; for (let i = 0; i < 3; i++) { gen.push(i ? (a ? Math.max(gen[i - 1] + G, tr[i - 1]) : tr[i - 1] + T) : 0); tr.push(Math.max(gen[i] + G, i ? tr[i - 1] + T : 0)); }
    const ver = gen.map(t => tr.filter(x => x + T <= t + 1e-9).length), end = tr[2] + T, D = .29, X = t => -1.75 + t * D, V = .4, yg = -.72, yt = .72, c = ['b', 'o', 'g'], j = gen.flatMap((t, i) => [['g', t, G, i], ['t', tr[i], T, i]]);
    return {
      end, ver,
      caps: ['Có hai cụm GPU: một cụm sinh câu, một cụm huấn luyện.', ...j.map(([k, t, d, i]) => `${k === 'g' ? 'Cụm sinh câu làm' : 'Cụm huấn luyện chạy'} vòng ${i + 1}, từ thời điểm ${t} tới ${t + d}.`), a ? `Xong ở thời điểm ${end}. Vòng 2 được sinh bằng trọng số chưa kịp cập nhật.` : `Xong ở thời điểm ${end}. Lúc nào cũng có một cụm ngồi chờ.`],
      draw(w, s, {k}) {
        [yg, yt].forEach(y => w.box([X(7.5), y, .01], [15 * D + .1, .62, .03], 's3')); seq(16, t => w.rod([X(t), yg - .36, .02], [X(t), yt + .36, .02], .005, 'l', {soft: 1}));
        w.text([X(0), yg, 0], 'sinh câu', {a: 'end', dx: -8, w: 700}); w.text([X(0), yt, 0], 'huấn luyện', {a: 'end', dx: -5, w: 700});
        gen.forEach((t, i) => {
          const o = s(2 * i + 1); if (!o) return; const b = ver[i] * V, len = G * D * o; if (b) w.box([X(t) + len / 2, yg, b / 2], [len - .03, .4, b], 's3', {o: .75});
          w.box([X(t) + len / 2, yg, b + .16], [Math.max(.01, len - .04), .5, .28], c[i], {tip: `Vòng ${i + 1}: sinh từ $${t}$ tới $${t + G}$, dùng trọng số v${ver[i]}`}); if (o > .6) w.text([X(t + G / 2), yg, b + .3], 'từ v' + ver[i], {z: 12, dy: -9, o: part(o, .6, 1), c: ver[i] < i ? 'r' : 't', w: ver[i] < i ? 700 : 500});
        });
        tr.forEach((t, i) => {
          const o = s(2 * i + 2); if (!o) return; const len = T * D * o, h = (i + o) * V; w.arrow([X(gen[i] + G) - .05, yg + .28, ver[i] * V + .16], [X(t) + .06, yt - .28, Math.max(.12, i * V + .12)], c[i], {r: .02, o: .8});
          w.box([X(t) + len / 2, yt, h / 2 + .03], [Math.max(.01, len - .04), .5, h], c[i], {tip: `Huấn luyện vòng ${i + 1} từ $${t}$ tới $${t + T}$, xong thì có trọng số v${i + 1}`}); if (o > .6) w.text([X(t + T / 2), yt, (i + 1) * V], 'ra v' + (i + 1), {z: 12, dy: -10, o: part(o, .6, 1)});
        });
        if (s(1) === 1) w.grip('G', [X(G), yg - .27, .16], {r: .075, c: 'r', move: 'x', label: 'Thời gian sinh một vòng', val: G + ' đơn vị'});
        if (s(2) === 1) w.grip('T', [X(tr[0] + T), yt - .27, .2], {r: .075, c: 'r', move: 'x', label: 'Thời gian huấn luyện một vòng', val: T + ' đơn vị'});
        if (s(3) === 1) w.grip('early', [X(gen[1] + G * .35), yg - .27, ver[1] * V + .16], {r: .075, c: 'p', move: 'x', label: 'Lúc bắt đầu sinh vòng 2', val: a ? 'gối đầu' : 'chờ học xong'});
        if (k === 7) { const o = s(7); w.sheet([X(end), yg - .36, 0], [0, yt - yg + .72, 0], [0, 0, 1.35], a ? 'r' : 'g', {o: .22 * o}); w.text([X(end), yg - .36, 0], 'xong: ' + end, {w: 700, z: 16, dy: 15, o}); } else w.text([X(12), yg - .36, 0], 'thời gian', {c: 'd', z: 12, dy: 13});
      }};
  },
  say({k, u, v}) {
    const f = SPACE.gantt.make(v, u), idle = 2 * f.end - 3 * (u.G + u.T);
    return k < 1 ? 'Làn gần sinh câu, làn xa huấn luyện. Bậc thang càng cao thì trọng số càng mới.' : k < 3 ? 'Mỗi lần huấn luyện xong, trọng số lên một bậc.' : k < 7 ? v.m === 'a' ? 'Khối sinh đứng thấp hơn bậc thang phía sau: nó đang dùng trọng số cũ. Kéo chấm tím sang phải để bắt nó chờ.' : 'Khối sinh chỉ bắt đầu khi bậc mới đã xong. Kéo chấm tím sang trái cho nó chạy sớm hơn.' : `Hai cụm ngồi không tổng cộng ${idle} đơn vị thời gian. Kéo chấm đỏ để một cụm chậm hơn cụm kia rồi so hai lịch.`;
  },
  grab: {
    G(p, {u}) { u.G = clamp(Math.round((p[0] + 1.75) / .29), 1, 3); if (u.G + u.T > 5) u.T = 2; },
    T(p, {u}) { u.T = clamp(Math.round((p[0] + 1.75) / .29 - u.G), 1, 3); if (u.G + u.T > 5) u.G = 2; },
    early(p, {u, set}) { const t = (p[0] + 1.75) / .29 - u.G * .35; set('m', t < u.G + u.T / 2 ? 'a' : 's'); }
  }
};

/* Hai tầng là hai phiên bản. Câu nào đang viết dở thì phải leo tầng giữa chừng. */
SPACE.versions = {
  view: {at: [-.05, 0, .42], span: 4.2, yaw: -20, pitch: 28, floor: -.06},
  own: () => ({at: 5}),
  make(v, u) {
    const mx = v.m === 'mix', A = u.at, c = [8, 4, 10], S = .43, X = j => -1.95 + j * S, Y = i => (i - 1) * .78, Z = .82, both = [0, 1, 2].filter(i => c[i] > A).map(i => i + 1), who = both.length === 1 ? 'Câu ' + both[0] : 'Câu ' + both.slice(0, -1).join(', ') + ' và ' + both.at(-1), n0 = Math.min(2, A);
    return {
      caps: ['Ba câu đang được viết bằng phiên bản 7 (xanh).', `Các câu đã viết tới token thứ ${A}.`, mx ? 'Phiên bản 8 (cam) vừa tới. Ta chuyển sang ngay.' : 'Phiên bản 8 đã tới, nhưng ta đợi các câu viết xong.', mx ? `${who} giờ có token của hai phiên bản. Phải lưu log-prob theo từng token và tính lại cache.` : 'Mỗi câu chỉ thuộc một phiên bản. Đổi lại, cụm sinh phải chờ câu dài nhất.'],
      draw(w, s, {k}) {
        const n = mix(mix(n0, A, s(1)), 10, s(3)), o = s(2), x0 = X(A) - S / 2, xe = X(9) + S / 2;
        w.box([X(4.5), 0, -.03], [S * 10 + .1, 2.3, .05], 's3', {tip: 'Tầng của phiên bản 7'}); w.text([X(-.5), Y(0) - .37, 0], 'tầng v7', {c: 'b', w: 700, a: 'start', dy: 14, o: A < 3 && k ? 0 : 1});
        c.forEach((l, i) => { w.text([X(-.5), Y(i), 0], 'câu ' + (i + 1), {a: 'end', dx: -7, c: 'd'});
          seq(l, j => { const e = clamp(n - j, 0, 1); if (!e) { w.box([X(j), Y(i), .01], [S * .8, .34, .02], 'l'); return; } const up = mx && j >= A, z = up ? Z : 0; w.box([X(j), Y(i), z + .16 + (1 - e) * .5], [S * .84, .36, .3], up ? 'o' : 'b', {o: e < .3 ? e / .3 : 1, tip: `Token ${j + 1} của câu ${i + 1}, do v${up ? 8 : 7} sinh ra`}); });
          if (mx && l > A && n > A) { const e = clamp(n - A, 0, 1); w.line([[x0, Y(i), .16], [x0, Y(i), mix(.16, Z + .16, e)]], 'r', {r: .035, tip: `Câu ${i + 1} đổi phiên bản sau token ${A}`}); }
          if (!mx && s(3)) seq(10 - l, j => { const e = clamp(n - l - j, 0, 1); if (e) w.box([X(l + j), Y(i), .16], [S * .8, .34, .28], 'r', {o: .2 * e, tip: `Câu ${i + 1} đã xong, chỗ này ngồi chờ`}); });
        });
        if (o) { const z = Z + (1 - ease(o)) * 1.1; w.sheet([x0, -1.15, z], [xe - x0 + .05, 0, 0], [0, 2.3, 0], 'o', {o: .26 * o}); w.line([[xe + .05, -1.15, z], [x0, -1.15, z], [x0, 1.15, z], [xe + .05, 1.15, z], [xe + .05, -1.15, z]], 'o', {r: .014, o}); w.text([xe, 1.15, z], 'tầng v8', {c: 'o', w: 700, a: 'end', dy: -11, o}); w.dash([x0, -1.15, 0], [x0, -1.15, z], 'o', {r: .014, o}); }
        if (k) { w.grip('at', [x0, -1.15, .02], {r: .09, c: 'o', move: 'x', label: 'Lúc v8 tới', val: 'sau token ' + A}); w.text([x0, -1.15, .02], 'v8 tới', {c: 'o', w: 700, dy: 18, o: part(s(1), .6, 1)}); }
        if (k === 3) w.hud(386, 292, mx ? `${both.length} câu lẫn hai phiên bản` : '8 chỗ trống vì phải chờ', {a: 'end', c: 'r', w: 700, o: s(3)});
      }};
  },
  say({k, u, v}) { const b = [8, 4, 10].filter(l => l > u.at).length; return k < 1 ? 'Mỗi hàng là một câu, mỗi khối là một token. Độ cao cho biết phiên bản nào viết nó.' : k < 2 ? 'Câu 2 chỉ dài 4 token. Kéo chấm cam để đổi lúc phiên bản mới xuất hiện.' : v.m === 'mix' ? `v8 tới sau token ${u.at}, nên ${b} câu còn viết dở phải leo lên tầng trên. Kéo sang phải để ít câu bị lẫn hơn.` : `Tầng v8 để trống thêm ${10 - u.at} lượt token, cho tới khi câu 3 viết xong.`; },
  grab: {at(p, {u}) { u.at = clamp(Math.round((p[0] + 1.95) / .43 + .5), 1, 9); }}
};

/* Bậc thang là các bước đã học. Bề sâu là chỗ trọng số đang đứng: học batch khác thì rẽ sang lối khác. */
SPACE.wal = {
  view: {at: [.02, -.2, .55], span: 4.0, yaw: -20, pitch: 30, floor: -.02},
  own: () => ({ck: 3}),
  make(v, u) {
    const y = v.m === 'y', c = u.ck, redo = seq(6 - c, i => c + 1 + i), list = redo.length === 1 ? 'bước 6' : redo.length > 3 ? `các bước ${c + 1} tới 6` : 'các bước ' + redo.join(', '), X = i => (i - 4.5) * .6, Z = i => .1 + i * .17, off = i => y ? 0 : -Math.max(0, i - c) * .27;
    return {
      caps: [`Ta lưu checkpoint ở bước ${c}.`, 'Huấn luyện chạy tiếp tới bước 6.', 'Rồi máy hỏng.', y ? `Nạp checkpoint ${c}, rồi đọc nhật ký để chạy lại đúng ${list}.` : `Nạp checkpoint ${c}, nhưng không biết trước đó đã đọc tới batch nào.`, y ? 'Trạng thái khớp với lần đầu. Ta đi tiếp sang bước 7.' : `Dữ liệu của bước ${c < 5 ? c + 1 + ' tới 6' : 6} bị thay bằng batch khác, nên kết quả không tái lập được.`],
      draw(w, s, {k}) {
        const a = mix(c, 6, s(1)), fall = s(2), b = mix(mix(c, 6, s(3)), 7, s(4)), dead = part(fall, .3, 1);
        seq(8, q => { const i = q + 1, lit = part(a, i - 1, i), kept = i <= c; w.box([X(i), 0, Z(i) / 2], [.52, .46, Z(i)], lit > .5 && (kept || dead < .5) ? 'b' : 's3', {tip: kept ? `Bước ${i}, đã nằm trong checkpoint` : i <= 6 ? `Bước ${i}, học bằng batch ${i}` : `Bước ${i}, chưa tới`}); w.text([X(i), -.23, 0], i, {c: 'd', z: 12, dy: 12, o: y || i <= c || !s(3) ? 1 : 0}); });
        // Nhật ký ghi lại batch của từng bước
        if (y) { w.box([X(4.5), -1.05, .02], [4.7, .4, .06], 's3', {tip: 'Nhật ký nằm trên đĩa, máy hỏng cũng không mất'}); w.text([X(.7), -1.05, .05], 'nhật ký', {c: 'g', w: 700, a: 'start'});
          redo.forEach(i => { const e = part(a, i - .6, i); if (!e) return; const p = [X(i), -1.05, .17]; w.box(w.lerp([X(i), 0, Z(i) + .15], p, ease(e)), [.24, .24, .24], 'g', {tip: `Nhật ký: bước ${i} dùng batch ${i}`}); w.text([X(i), -1.25, 0], 'batch ' + i, {z: 12, c: 'g', w: 700, dy: 13, o: part(e, .7, 1)}); const r = part(b, i - 1, i); if (r) w.line(seq(9, q => { const m = w.lerp(p, [X(i), -.24, Z(i) * .7], q / 8 * r); m[2] += .25 * Math.sin(Math.PI * q / 8 * r); return m; }), 'g', {r: .018}); }); }
        // Lần chạy lại
        seq(7 - c, q => { const i = c + 1 + q, e = part(b, i - 1, i); if (!e) return; const h = Z(i) + (y ? .012 : 0); w.box([X(i), off(i), h / 2 - (1 - e) * .1], [.5 + (y ? .035 : 0), y ? .48 : .4, h], y ? (i > 6 ? 'b' : 'g') : 'r', {o: e < 1 ? .35 + .6 * e : 1, tip: y ? (i > 6 ? 'Bước 7, đi tiếp như chưa từng hỏng' : `Bước ${i} chạy lại với đúng batch ${i}`) : i > 6 ? 'Bước 7, nhưng xuất phát từ một bộ trọng số khác' : `Bước ${i} chạy lại, không rõ batch nào`}); if (!y && i <= 6 && e > .5) w.text([X(i), off(i), h], '?', {w: 700, z: 15, c: 'r', dy: -9}); });
        // Quả bóng là trọng số hiện tại
        const p = k < 2 ? a : b, f = Math.floor(p), z = mix(Z(f), Z(Math.min(7, f + 1)), ease(p % 1)), side = k > 2 ? mix(off(f), off(f + 1), p % 1) : 0;
        if (k === 2) { const e = fall; w.ball([X(6) + .3 * e, -.62 * e, mix(Z(6) + .14, .13, e * e) + .5 * Math.sin(Math.PI * e)], .13, 'r', {tip: 'Máy hỏng, trọng số trong bộ nhớ mất theo'}); w.text([X(6), 0, Z(6)], 'mất điện', {c: 'r', w: 700, z: 17, dy: -30, o: part(e, .2, .7)}); }
        else w.ball([X(p), side, z + .14 + .22 * Math.abs(Math.sin(Math.PI * p))], .13, 'o', {tip: 'Trọng số hiện tại'});
        if (k === 4 && !y) { w.dash([X(7), 0, Z(7) + .1], [X(7), off(7), Z(7) + .1], 'r', {r: .016, o: s(4)}); w.text([X(7), off(7) / 2, Z(7) + .1], 'lệch', {c: 'r', w: 700, a: 'end', dx: -14, dy: 2, o: s(4)}); }
        w.rod([X(c), .3, Z(c)], [X(c), .3, Z(c) + .75], .016, 'o'); w.grip('ck', [X(c), .3, Z(c) + .78], {r: .09, c: 'o', move: 'x', label: 'Bước lưu checkpoint', val: 'bước ' + c}); w.text([X(c), .3, Z(c) + .78], 'checkpoint', {c: 'o', w: 700, dy: -16});
      }};
  },
  say({k, u, v}) { const d = 6 - u.ck; return k < 2 ? 'Cột cam là chỗ quay về nếu máy hỏng. Kéo nó để lưu sớm hơn hoặc muộn hơn.' : k < 3 ? `Máy hỏng ở bước 6, nên ${d} bước sau checkpoint mất trắng.` : v.m === 'y' ? `Phải học lại ${d} bước, nhưng nhật ký nói rõ bước nào dùng batch nào, nên lối đi trùng khít.` : `Không có nhật ký, ${d} bước học lại rẽ sang lối khác. Lưu muộn hơn thì lệch ít hơn, nhưng vẫn lệch.`; },
  grab: {ck(p, {u}) { u.ck = clamp(Math.round(p[0] / .6 + 4.5), 1, 5); }}
};

/* Mặt bàn là rollout nhân token. KV cache phủ cả bàn, activation chỉ theo chiều dài một rollout. */
const MAC = {a: [8, 4096], b: [32, 8192], c: [8, 4096]}, mac = (u, v) => u.m === v.m ? [u.n, u.L] : MAC[v.m];
SPACE.macmem = {
  view: {at: [0, 0, .92], span: 3.95, yaw: -18, pitch: 28, floor: -.02},
  own: () => ({m: '', n: 32, L: 8192}),
  make(v, u) {
    const [n, L] = mac(u, v), p = [v.m === 'c' ? 1.55 : 6.18, 9.66 / 32 / 8192 * n * L, .15, 9.66 / 8192 * L], nm = ['trọng số', 'KV cache', 'LoRA + Adam', 'activation'], c = ['b', 'g', 'p', 'o'], cu = i => sum(p.slice(0, i)), H = 2.35 / 64, tx = -1.55, ty = .1, x0 = -.35, y0 = -.8, lx = 2.3 / 12288, ny = 2.1 / 64, len = L * lx;
    return {
      tot: cu(4),
      caps: ['Máy có 64 GB bộ nhớ dùng chung, nên ta chỉ lập ngân sách 48 GB.', ...nm.map((q, i) => `Thêm ${q}: ${N(p[i])} GB. Cộng dồn thành ${N(cu(i + 1), 1)} GB.${i === 3 && cu(4) > 48 ? ' Đã vượt ngân sách.' : ''}`)],
      draw(w, s) {
        const e = [0, 1, 2, 3].map(i => ease(s(i + 1))), a = .4, ring = (z, col, r) => w.line([[-a, -a], [a, -a], [a, a], [-a, a], [-a, -a]].map(q => [tx + q[0], ty + q[1], z]), col, {r});
        // Bình bộ nhớ
        ring(0, 'd', .012); ring(64 * H, 'd', .012); [[-a, -a], [a, -a], [a, a], [-a, a]].forEach(q => w.rod([tx + q[0], ty + q[1], 0], [tx + q[0], ty + q[1], 64 * H], .01, 'd')); w.box([tx, ty, 56 * H], [.78, .78, 16 * H], 'r', {o: .16, tip: '16 GB chừa cho hệ thống'}); ring(48 * H, 'r', .02); w.text([tx - a, ty - a, 48 * H], '48 GB', {c: 'r', w: 700, a: 'end', dx: -6}); w.text([tx, ty, 64 * H], '64 GB', {c: 'd', dy: -13, dx: 14});
        let high = -1; p.forEach((q, i) => { if (!e[i]) return; const h = Math.max(.012, q * H * e[i]); w.box([tx, ty, cu(i) * H + h / 2 + (1 - e[i]) * .6], [.76, .76, h * .97], c[i], {tip: `${nm[i][0].toUpperCase() + nm[i].slice(1)}: $${NM(q)}$ GB`}); if (q > 1 && e[i] > .6) w.text([tx + a, ty - a, high = Math.max((cu(i) + q / 2) * H, high + .2)], N(q, 1), {c: c[i], w: 700, a: 'start', dx: 6, o: part(e[i], .6, 1)}); });
        // Bàn rollout × token
        w.box([x0 + 1.15, y0 + 1.05, -.01], [2.36, 2.16, .02], 's3', {tip: 'Bàn trống: chỗ cho nhiều rollout hơn hoặc dài hơn'});
        seq(n, i => { const y = y0 + (i + .5) * ny, g = clamp(e[1] * 1.6 - .6 * i / n, 0, 1); w.box([x0 + len / 2, y, .02], [len, ny * .7, .035], 'd', {tip: `Rollout ${i + 1}, dài $${NM(L)}$ token`}); if (g) w.box([x0 + len * g / 2, y, .13], [len * g, ny * .74, .18], 'g', {tip: `KV cache của rollout ${i + 1}: $${NM(p[1] / n)}$ GB`}); });
        if (e[3]) w.box([x0 + len / 2, y0 - .1, .3 * e[3]], [len, .09, .6 * e[3]], 'o', {tip: `Activation: $${NM(p[3])}$ GB, chỉ theo độ dài`});
        w.text([x0 + 1.15, y0 - .15, 0], N(L) + ' token', {dy: 17, w: 700}); w.text([x0 + 1.5, y0 + 2.12, 0], n + ' rollout', {dy: -10, w: 700});
        const big = n * ny > .9 && len > .9; if (e[1] > .5) w.text([x0 + len * .5, y0 + n * ny * .62, .22], 'KV cache', {w: 700, o: part(e[1], .5, 1) * (big ? 1 : 1 - e[3])}); if (e[3] > .5) w.text([x0 + len / 2, y0 - .15, .3], 'activation', {w: 700, o: part(e[3], .5, 1)});
        w.grip('size', [x0 + len, y0 + n * ny, .06], {r: .09, c: 'r', move: 'floor', label: 'Số rollout và độ dài', val: `${n} rollout, ${N(L)} token`});
        const tot = sum(p.map((q, i) => q * s(i + 1))); w.hud(386, 291, `tổng ${N(tot, 1)} GB`, {a: 'end', w: 700, z: 17, c: tot > 48 ? 'r' : 'g'});
      }};
  },
  say({k, u, v}) { const [n, L] = mac(u, v), f = SPACE.macmem.make(v, u); return k < 1 ? 'Mỗi hàng trên bàn là một rollout, dài theo số token. Kéo góc đỏ để đổi cỡ bàn.' : k < 2 ? 'Trọng số không phụ thuộc cỡ bàn. Nó chỉ phụ thuộc số bit cho mỗi tham số.' : k < 4 ? `KV cache phủ kín bàn, nên tăng theo cả $${n}$ rollout lẫn $${NM(L)}$ token.` : f.tot > 48 ? 'Quá vạch đỏ rồi. Bớt rollout chỉ làm nhỏ KV cache, còn bớt độ dài thì giảm được cả hai.' : 'Kéo góc đỏ vào gần: KV cache teo đi, activation đứng yên. Kéo sang trái thì cả hai cùng giảm.'; },
  grab: {size(p, {u, v}) { u.m = v.m; u.n = clamp(Math.round((p[1] + .8) / 2.1 * 16) * 4, 4, 64); u.L = clamp(Math.round((p[0] + .35) / 2.3 * 12) * 1024, 1024, 12288); }}
};

/* Cả quỹ đạo trải thành trang chữ 540 ô. Ô nào có mặt trong loss thì nhô lên. */
SPACE.maskrow = {
  view: {at: [0, -.12, .5], span: 4.35, yaw: -15, pitch: 40, floor: -.03},
  own: () => ({n: 300}),
  make(v, u) {
    const seg = [[25, 1], [u.n, 0], [15, 1], [180, 0], [20, 1]], on = v.m === '1', tot = 240 + u.n, tool = 180 + u.n, S = .152, X = i => (i % 30 - 14.5) * S, Y = i => 1.3 - Math.floor(i / 30) * S, own = seg.flatMap(([n, a]) => seq(n, () => a)), start = seg.map((_, q) => sum(seg.slice(0, q).map(a => a[0]))), share = tool / tot;
    return {
      share, tool,
      caps: ['Đây là một quỹ đạo: phần xanh do model viết, phần tím do công cụ trả về.', 'Ở bước forward, mọi token đều đi qua model, vì hành động sau cần đọc chúng.', on ? 'Loss chỉ tính trên 60 token của model.' : `Loss bị tính trên cả ${tot} token.`, on ? 'Gradient chỉ tác động tới đúng những gì policy đã chọn.' : `${pc(share)} số token trong loss đang dạy model tự viết ra kết quả tìm kiếm.`],
      draw(w, s, {k}) {
        const read = s(1) * tot, e = s(2), g = s(3);
        own.forEach((a, i) => { const r = clamp(read - i, 0, 1), c = a || !on, up = c ? ease(part(e, i / tot * .5, .5 + i / tot * .5)) : 0, h = (.035 + .06 * r) * (c ? 1 : 1 - .75 * e) + .4 * up; w.box([X(i), Y(i), h / 2], [S * .86, S * .86, h], a ? 'b' : up > .3 ? 'r' : 'p', {tip: `Token ${i + 1}, ${a ? 'model viết' : 'công cụ trả về'}${e === 1 ? c ? ', có trong loss' : ', bị che khỏi loss' : ''}`}); });
        if (k === 1 && s(1) < 1) { const i = Math.min(tot - 1, Math.floor(read)); w.ball([X(i), Y(i), .22], .1, 'o'); }
        if (g) { w.box([0, .35, 1.62], [1.5, .5, .2 * g], 'b', {o: g, tip: 'Policy nhận gradient từ loss'}); w.text([0, .1, 1.62], 'policy', {w: 700, o: g}); seg.forEach(([n, a], q) => { if (!n || (!a && on)) return; const m = start[q] + Math.floor(n / 2), c = a ? m : Math.floor(m / 30) * 30 + 15, z = [X(c), Y(c), .47]; w.arrow(z, w.lerp(z, [mix(X(c), 0, .7), .35, 1.5], g), a ? 'b' : 'r', {r: a ? .022 : .022 + .06 * n / 300, tip: `${n} token của ${a ? 'model' : 'công cụ'} kéo policy`}); }); }
        const i = 24 + u.n; w.grip('n', [X(i), Y(i), .14 + (e && !on ? .4 * e : 0)], {r: .095, c: 'o', move: 'floor', label: 'Độ dài kết quả công cụ đầu tiên', val: u.n + ' token'});
        w.text([X(0), Y(0), .1], 'model viết', {c: 'b', w: 700, a: 'start', dy: -16 - 26 * e, o: 1 - g}); w.text([X(29), Y(0), .1], 'công cụ trả về', {c: 'p', w: 700, a: 'end', dy: -16 - (on ? 14 : 26) * e, o: 1 - g});
        w.hud(200, 291, k > 2 ? on ? 'cả 60 token trong loss đều do policy viết' : `${pc(share)} loss là chữ của công cụ` : k > 1 ? `${on ? 60 : tot} token trong loss` : 'mỗi ô là một token, đọc từ trên xuống', {w: k > 1 ? 700 : 500, c: k > 1 ? on ? 'g' : 'r' : 'd', z: k > 1 ? 16 : 12});
      }};
  },
  say({k, u, v}) { const f = SPACE.maskrow.make(v, u); return k < 2 ? 'Trang này đọc như trang sách. Kéo chấm cam để cắt ngắn kết quả đầu tiên của công cụ.' : v.m === '1' ? 'Token tím vẫn được đọc, nhưng nằm sát sàn: chúng không góp gì vào loss.' : `Công cụ viết ${f.tool} token, chiếm $${NM(100 * f.share, 1)}\\%$ loss. Có cắt hết đoạn đầu thì phần này vẫn là $75\\%$, nên vẫn cần mặt nạ.`; },
  grab: {n(p, {u}) { const row = clamp(Math.round((1.3 - p[1]) / .152), 0, 12), col = clamp(p[0] / .152 + 14.5, 0, 29); u.n = clamp(Math.round((row * 30 + col - 24) / 30) * 30, 0, 300); }}
};

/* Bề sâu là cỡ cửa sổ. Mỗi hàng là cùng một công việc 50 lượt, chạy trên một cửa sổ khác. */
SPACE.compact = {
  view: {at: [.08, .02, .56], span: 4.35, yaw: -24, pitch: 30, floor: -.02},
  own: () => ({r: 2}),
  make(v, u) {
    const on = v.m === '1', W = [16, 24, 32, 40, 48], H = .034, X = t => -2.25 + t * .086, Y = r => (r - 2) * .56;
    const run = W.map(m => { let x = 0, cut = 0; const a = [], cuts = []; for (let t = 1; t <= 50; t++) { if (x + 2 > m) { if (!on) break; x = 5.5; cut = 1; cuts.push(t - 1); } x += 2; a.push([x, cut]); } return {m, a, cuts, end: a.length}; }), R = run[u.r], cs = R.cuts, n = cs.length;
    const ks = on ? n >= 3 ? [0, cs[0], cs[1], cs[2], 50] : [0, cs[0], n > 1 ? cs[1] : 35, n > 1 ? 48 : 42, 50] : [0, R.end / 2, R.end], num = {1: 'một', 2: 'hai', 3: 'ba', 5: 'năm', 9: 'chín'};
    return {
      R,
      caps: ks.map((t, i) => !i ? 'Mỗi lượt lại thêm lệnh, log và phần suy luận.' : on ? t === 50 ? `Xong việc ở lượt 50 sau ${num[n] || n} lần nén.` : cs.includes(t) ? `Lượt ${t}: ngữ cảnh sắp đầy. Ta giữ bản tóm tắt 1.500 token và 4.000 token cuối.` : `Lượt ${t}: đã dùng ${N(R.a[t - 1][0])} nghìn token, chưa cần nén.` : i === 2 ? R.m === 32 ? 'Lượt 16: hết cửa sổ mà việc mới xong chưa tới một phần ba.' : `Lượt ${t}: hết cửa sổ khi việc mới xong ${pc(t / 50)}.` : `Lượt ${t}: đã dùng ${N(t * 2)} nghìn token.`),
      draw(w, s, {k}) {
        const t = k ? mix(ks[k - 1], ks[k], s(k)) : 0, last = k === ks.length - 1, far = last ? mix(ks[k - 1], 50, s(k)) : t;
        run.forEach((q, r) => {
          const me = r === u.r, T = me ? t : far, y = Y(r); w.box([X(25.5), y, .004], [50 * .086 + .05, .4, .012], me ? 'd' : 's3', {o: me ? .5 : 1});
          q.a.forEach(([x, cut], i) => { const e = clamp(T - i, 0, 1); if (!e) return; const h = x * H, d = me ? .36 : .28, b = cut ? 1.5 * H : 0; if (cut) w.box([X(i + 1), y, b * e / 2], [.074, d, b * e], me ? 'g' : 'l', me ? {tip: 'Bản tóm tắt $1{,}5$ nghìn token'} : {}); w.box([X(i + 1), y, b + (h - b) * e / 2], [.074, d, (h - b) * e], me ? 'b' : 'l', {tip: `Cửa sổ ${q.m} nghìn, lượt ${i + 1}: $${NM(x)}$ nghìn token`}); });
          if (me) w.sheet([X(.4), y - .18, q.m * H + .01], [50 * .086 + .05, 0, 0], [0, .36, 0], 'r', {o: .28}); w.rod([X(.4), y - .18, q.m * H + .01], [X(50.6), y - .18, q.m * H + .01], me ? .018 : .006, 'r', {o: me ? 1 : .55});
          if (!on && T >= q.end) w.ball([X(q.end + 1.3), y, q.m * H], me ? .1 : .06, 'r', {tip: `Dừng ở lượt ${q.end} trên 50`});
          if (on && me) q.cuts.forEach((c, i) => { if (T >= c && n < 4) w.text([X(c), y, q.m * H], 'nén ' + (i + 1), {c: 'g', w: 700, dy: -10}); });
        });
        if (!on && last && s(k) > .8) w.text([X(R.end + 1.3), Y(u.r), R.m * H], `dừng ở ${R.end}/50 lượt`, {c: 'r', w: 700, z: 16, a: 'start', dx: 10, dy: -6});
        w.grip('row', [X(50.6) + .2, Y(u.r), .05], {r: .095, c: 'o', move: 'y', label: 'Cỡ cửa sổ', val: R.m + ' nghìn token'}); w.rod([X(50.6) + .2, Y(0), .02], [X(50.6) + .2, Y(4), .02], .012, 'd');
        if (!(on && n < 4 && cs.at(-1) > 38 && t >= cs.at(-1))) w.text([X(50.6), Y(u.r), R.m * H], 'cửa sổ ' + R.m, {c: 'r', w: 700, a: 'end', dy: -10, dx: 4}); w.text([X(1), Y(0) - .22, 0], 'lượt 1', {c: 'd', z: 12, dy: 8, dx: 12}); w.text([X(50), Y(0) - .22, 0], 'lượt 50', {c: 'd', z: 12, dy: 13});
        w.hud(386, 291, 'đang ở lượt ' + Math.round(t), {a: 'end', w: 700});
      }};
  },
  say({k, u, v}) { const f = SPACE.compact.make(v, u); return k < 1 ? 'Năm hàng là năm cỡ cửa sổ. Mái đỏ là mức đầy. Kéo chấm cam để chọn hàng muốn xem kỹ.' : v.m === '1' ? `Cửa sổ ${f.R.m} nghìn cần ${f.R.cuts.length} lần nén cho 50 lượt. Phần xanh lá ở đáy là bản tóm tắt được giữ lại.` : `Cửa sổ ${f.R.m} nghìn hết chỗ ở lượt ${f.R.end}. Cửa sổ to hơn chỉ dời bức tường ra xa, không xóa được nó.`; },
  grab: {row(p, {u}) { u.r = clamp(Math.round(p[1] / .56 + 2), 0, 4); }}
};

/* Sau tấm màn là thế giới thật. Agent ở phía ta, chỉ thấy các thẻ mà công cụ gửi ra. */
SPACE.agentloop = {
  view: {at: [-.12, .05, .62], span: 3.8, yaw: -13, pitch: 26, floor: -.02},
  own: () => ({r: .8, o: ['B', 'A', 'B']}),
  make(v, u) {
    const all = v.m === 'all', r = u.r, b = [.5]; let l = 0; u.o.forEach(z => { const e = (z === 'B' ? 1 : -1) * Math.log(r / (1 - r)); l = all ? l + e : e; b.push(1 / (1 + Math.exp(-l))); });
    const f = b[3], tie = Math.abs(f - .5) < 1e-9, pick = f > .5 - 1e-9 ? 'B' : 'A', FX = {A: -.75, B: .75}, card = i => [-1.85 + i * .5, -1.05, .2], H = 1.3;
    return {
      b,
      caps: ['Lỗi thật nằm ở file B nhưng agent chưa biết. Niềm tin ban đầu là 50%.', ...u.o.map((z, i) => `Lượt ${i + 1}: công cụ báo “${z}”. Niềm tin lỗi nằm ở B thành ${pc(b[i + 1])}.`), tie ? 'Hai bên ngang nhau nên agent đoán bừa. Môi trường chấm điểm trên trạng thái thật.' : `Agent sửa file ${pick}. Môi trường chấm điểm trên trạng thái thật${pick === 'A' ? ', nên lần này nó sai' : ''}.`],
      draw(w, s, {k}) {
        const q = s(k), go = k > 0 && k < 4 ? k - 1 : -1;
        // Thế giới ẩn
        ['A', 'B'].forEach(n => { w.box([FX[n], 1.35, .36], [.62, .42, .72], 's3', {tip: n === 'B' ? 'File B, lỗi thật nằm ở đây' : 'File A, không có lỗi'}); seq(4, i => w.box([FX[n] - (i % 2 ? .06 : 0), 1.135, .58 - i * .13], [i % 2 ? .32 : .44, .01, .035], 'd')); w.text([FX[n], 1.35, .72], 'file ' + n, {w: 700, dy: -9}); });
        w.ball([FX.B + .2, 1.08, .28], .1, 'r', {tip: 'Lỗi thật'}); w.sheet([-1.55, .8, 0], [3.1, 0, 0], [0, 0, 1.45], 'd', {o: .3}); w.line([[-1.55, .8, 0], [-1.55, .8, 1.45], [1.55, .8, 1.45], [1.55, .8, 0]], 'd', {r: .018}); w.text([-1.55, .8, 1.45], 'thế giới ẩn', {c: 'd', a: 'start', dy: -9});
        // Công cụ, với thước đo độ đúng
        const gx = -.92, gz = x => .06 + (x - .5) * 1.7; w.box([0, .1, .25], [.62, .4, .42], 'p', {tip: `Công cụ báo đúng $${NM(100 * r, 0)}\\%$ số lần`}); w.text([0, -.1, .06], 'công cụ', {c: 'p', w: 700, dy: 13}); w.rod([gx, -.3, gz(.5)], [gx, -.3, gz(.95)], .018, 'd'); w.grip('r', [gx, -.3, gz(r)], {r: .09, c: 'p', move: 'z', label: 'Công cụ đúng bao nhiêu phần trăm', val: pc(r)}); w.text([gx, -.3, gz(r)], 'đúng ' + pc(r), {c: 'p', w: 700, a: 'end', dx: -10});
        // Ba thẻ trong trí nhớ
        u.o.forEach((z, i) => { const p = card(i); w.box([p[0], p[1], .02], [.44, .36, .03], 's3'); const u0 = i === go ? q : i < k ? 1 : 0; if (!u0) return; const e = ease(u0), way = e < .5 ? w.lerp([0, 1.2, .5], [0, .1, .6], e * 2) : w.lerp([0, .1, .6], p, e * 2 - 1), old = !all && i < Math.min(k, 3) - 1 ? (k < 4 && i === go - 1 ? q : 1) : 0; way[2] += .35 * Math.sin(Math.PI * clamp(e * 2 - 1, 0, 1)); w.box(way, [.36, .3, .36], z === 'B' ? 'b' : 'o', {o: 1 - .8 * old, tap: 'c' + i, label: `Tín hiệu ${i + 1} báo ${z}, chạm để đổi`, tip: old ? 'Đã quên tín hiệu này' : `Tín hiệu ${i + 1} báo ${z}. Chạm để đổi`}); if (e === 1) w.text([p[0], p[1] - .15, .2], z, {w: 700, z: 16, o: 1 - .6 * old}); });
        w.text([card(1)[0], -1.25, 0], 'agent nhớ', {c: 'd', dy: 15});
        // Niềm tin là hai cột chung 100%
        const B = k === 0 ? .5 : k > 3 ? f : mix(b[k - 1], b[k], ease(part(q, .55, 1))); [['A', .75, 1 - B, 'o'], ['B', 1.45, B, 'b']].forEach(([n, x, y, c]) => { w.box([x, -1.05, H / 2], [.46, .4, H], 's3', {o: .16}); w.box([x, -1.05, y * H / 2], [.44, .38, Math.max(.01, y * H)], c, {tip: `Niềm tin lỗi ở file ${n}: $${NM(100 * y, 1)}\\%$`}); w.text([x, -1.05, y * H], pc(y), {w: 700, dy: -10}); w.text([x, -1.25, 0], 'tin ' + n, {c, w: 700, dy: 15}); });
        if (k === 4) { const e = ease(q), p = w.lerp([pick === 'B' ? 1.45 : .75, -1.05, H * (pick === 'B' ? B : 1 - B) + .2], [FX[pick], .95, .6], e); p[2] += .7 * Math.sin(Math.PI * e); w.ball(p, .13, pick === 'B' ? 'g' : 'r', {tip: `Agent sửa file ${pick}`}); w.hud(200, 24, pick === 'B' ? 'sửa đúng file' : 'sửa nhầm file', {w: 700, z: 17, c: pick === 'B' ? 'g' : 'r', o: part(q, .8, 1)}); }
      }};
  },
  say({k, u, v}) { const f = SPACE.agentloop.make(v, u); return k < 1 ? 'Agent đứng trước tấm màn. Nó không thấy con bọ đỏ, chỉ thấy các thẻ do công cụ đưa ra.' : u.r < .501 ? 'Công cụ đúng 50% thì chẳng khác tung đồng xu, nên niềm tin không nhúc nhích.' : k < 4 ? v.m === 'all' ? 'Chạm vào một thẻ để đổi điều công cụ báo. Hai thẻ trái nhau thì triệt tiêu nhau.' : 'Chỉ thẻ mới nhất còn giá trị. Chạm vào các thẻ mờ thử xem, niềm tin không đổi.' : `Kéo chấm tím để đổi độ đúng của công cụ. Lúc này agent tin B $${NM(100 * f.b[3], 1)}\\%$.`; },
  grab: {r(p, {u}) { u.r = clamp(Math.round(((p[2] - .06) / 1.7 + .5) * 20) / 20, .5, .95); }},
  press(id, {u}) { const i = +id[1]; u.o[i] = u.o[i] === 'B' ? 'A' : 'B'; }
};

}
