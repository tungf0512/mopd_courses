{ const K = ANIM_V5.kit;
/* Bảng giá trị lùi dần theo lượt học, mái ngưỡng sai số, khối xác suất nhân giá trị, tường tín hiệu theo độ dài câu,
   địa hình giá trị của một chặng, các tầng câu hỏi, thành phố bảng điểm, cái bát loss trên tam giác xác suất. */
const {N, NM, pc, mix, sum, seq, clamp} = K, FILM = ANIM_V5.scenes;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const sg = (z, d = 1) => (z > 1e-9 ? '+' : z < -1e-9 ? '−' : '') + N(Math.abs(z), d), sgm = (z, d = 1) => (z > 1e-9 ? '+' : z < -1e-9 ? '-' : '') + NM(Math.abs(z), d);

/* Mỗi hàng là bảng giá trị của critic sau một lượt học. Hàng mới đứng trước, hàng cũ lùi ra xa. */
SPACE.kc3pause = {
  view: {at: [.14, .95, .78], span: 5.7, yaw: -24, pitch: 31, floor: 0},
  make(v) {
    const S = FILM.kc3pause, f = S.calc(v.f, +v.p), X = i => (i - 1.5) * 1.05, G = .8, Hh = 1.5, wx = (f.p - 2) * 1.05, end = f.end;
    return {draw(w, s, {k}) {
      const live = k >= 2 && k <= 4, e = live ? ease(s(k)) : 1, back = live ? part(e, 0, .35) : 1, grow = live ? part(e, .2, .5) : 1, morph = live ? part(e, .55, 1) : 1, j = clamp(k - 1, 0, 3), c = k >= 2 ? j - 1 + back : 0;
      seq(4, i => w.box([X(i), -.52, .01], [.76, .3, .02], 's3', {tip: i === 3 ? 'Bước 4, bước duy nhất có phần thưởng' : `Bước ${i + 1}, phần thưởng $0$`}));
      w.text([X(0), -.52, 0], 'bước 1', {c: 'd', dy: 15}); w.text([X(3), -.52, 0], 'bước 4', {c: 'd', dy: 15}); w.ball([X(3), -.52, .15], .11, 'o', {tip: 'Phần thưởng $1$ khi xong bước 4'}); w.text([X(3), -.52, .15], 'thưởng 1', {c: 'o', w: 700, a: 'start', dx: 12, dy: 2});
      if (k >= 1) for (let r = 0; r <= j; r++) {
        const newest = r === j, y = newest ? 0 : (c - r) * G, g0 = k === 1 ? ease(s(1)) : newest ? grow : 1;
        seq(4, i => { const fin = f.rows[r][i], val = newest && r ? mix(f.rows[r - 1][i], fin, morph) : fin, bad = Math.abs(fin - f.V[i]) > 1e-6, red = bad && (!newest || morph > .5), h = val * Hh * g0;
          const tip = `Bước ${i + 1}, ${r ? 'sau lượt học ' + r : 'lúc đầu'}: giá trị $${NM(fin, 3)}$${bad ? `, đúng ra là $${NM(f.V[i], 3)}$` : ''}`;
          if (h < .04) { w.box([X(i), y, .02], [.76, .5, .04], red ? 'r' : 'b', {tip}); if (red) w.box([X(i), y, f.V[i] * Hh / 2], [.7, .44, f.V[i] * Hh], 'd', {o: .13}); }
          else w.box([X(i), y, h / 2], [.76, .5, h], red ? 'r' : 'b', {o: newest ? 1 : .62, tip});
          if (newest && g0 > .8) w.text([X(i), y, Math.max(h, .04)], N(val, 3), {w: 700, dy: -9, c: red ? 'r' : 't', o: part(g0, .8, 1)}); });
        const i = f.hit[r]; if (newest && r && i !== null && grow > 0 && k <= 4) { const a = [X(i + 1), back * G, f.rows[r - 1][i + 1] * Hh + .12], b = [X(i), 0, Math.max(.04, f.rows[r][i] * Hh) + .12], cut = r === 1 && end;
          w.arrow(a, w.lerp(a, b, cut ? .46 : 1), cut ? 'r' : 'o', {r: .03, o: grow, tip: cut ? 'Cờ kết thúc chặn số hạng tương lai lại ở đây' : `Mục tiêu của bước ${i + 1} đọc giá trị của bước ${i + 2}`}); }
      }
      const y0 = -.72, y1 = 3 * G + .35; w.sheet([wx, y0, 0], [0, y1 - y0, 0], [0, 0, 2.3], end ? 'r' : 'g', {o: .2}); w.line([[wx, y0, 0], [wx, y0, 2.3], [wx, y1, 2.3], [wx, y1, 0]], end ? 'r' : 'g', {r: .014});
      w.box([wx + .34, y0, 2.15], [.64, .05, .3], end ? 'r' : 'g', {tap: 'flag', label: 'Cách ghi lần dừng. Chạm để đổi', tip: end ? 'Đang ghi là kết thúc: số hạng tương lai bị xóa. Chạm để đổi' : 'Đang ghi là tạm nghỉ: số hạng tương lai được giữ. Chạm để đổi'});
      w.text([wx + .34, y0, 2.3], end ? 'ghi: kết thúc' : 'ghi: tạm nghỉ', {c: end ? 'r' : 'g', w: 700, dy: -9});
      w.grip('wall', [wx, y0, .12], {r: .1, c: 'o', move: 'x', label: 'Chỗ hệ thống tạm dừng', val: 'sau bước ' + f.p});
      w.hud(14, 290, k < 2 ? 'tấm chắn: chỗ hệ thống tạm dừng' : `hàng gần nhất: sau ${j} lượt học · hàng xa nhất: lúc đầu`, {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, v}) { const f = FILM.kc3pause.calc(v.f, +v.p), r = f.rows[clamp(k - 1, 0, 3)], bad = r.filter((z, i) => Math.abs(z - f.V[i]) > 1e-6).length;
    return k < 2 ? 'Kéo tấm chắn sang bước khác để đổi chỗ dừng, hoặc chạm lá cờ để đổi cách ghi lần dừng ấy.' : f.end ? `Hàng gần nhất là bảng giá trị mới nhất của critic: ${bad} bước đã bị dạy thành $0$. Lỗi lan ngược về đầu, mỗi lượt học một bước.` : 'Hàng nào cũng giống hàng trước nó. Tạm nghỉ đúng cách thì mục tiêu không đổi, dù dừng ở đâu.'; },
  grab: {wall(p, {set}) { set('p', clamp(Math.round(p[0] / 1.05 + 2), 1, 3)); }},
  press(id, {v, set}) { set('f', v.f === 'end' ? 'pause' : 'end'); }
};

/* Mái là ngưỡng cho phép trên mọi đáp án (ngang) và mọi rtol (sâu). Câu nào nằm dưới mái thì được nhận. */
SPACE.vr2tol = {
  view: {at: [-.08, -.1, .62], span: 5.5, yaw: -30, pitch: 25, floor: 0},
  own: () => ({t: {}}),
  make(v, u) {
    const S = FILM.vr2tol, [atol, rtol] = u.t[v.m] || S.preset[v.m], f = S.calc(atol, rtol), X = a => a / 200 * 2.1, Y = r => r / .002 * 2.4 - 1.2, Z = d => d * 5, thr = (a, r) => atol + r * Math.abs(a);
    const name = ['Câu lệch $0{,}0000001$ ở đáp án $0$', 'Câu $100{,}1$', 'Câu $100{,}2$'];
    return {caps: S.caps(f), draw(w, s) {
      const up = ease(s(1)), shown = [s(2), s(3), s(3)], y = Y(rtol);
      w.grid({x: [-2.1, 2.1], y: [-1.2, 1.2], step: .6});
      if (up) { w.skin((a, b) => { const A = mix(-200, 200, a), r = b * .002; return [X(A), Y(r), Z(thr(A, r)) * up]; }, {n: [20, 10], c: 'b', c2: 'p', lo: 0, hi: 2.2, o: .5, wire: 4});
        w.line([-200, 0, 200].map(A => [X(A), y, Z(thr(A, rtol)) * up + .015]), 'o', {r: .03}); w.line([[0, -1.2, Z(atol) * up + .01], [0, 1.2, Z(atol) * up + .01]], 'p', {r: .012}); }
      S.tests.forEach(([a, e], i) => { const z = Math.max(.04, Z(e)), on = shown[i] === 1, ok = f.pass[i], x = X(a);
        if (on) seq(20, b => { const r = (b + .5) / 20 * .002, in1 = e <= thr(a, r) * (1 + 1e-9) + 1e-15; w.rod([x, Y(b / 20 * .002), z], [x, Y((b + 1) / 20 * .002), z], .017, in1 ? 'g' : 'r', {o: .85, tip: `${name[i]}: ${in1 ? 'được nhận' : 'bị loại'} ở các mức rtol này`}); });
        w.rod([x, y, 0], [x, y, z], .012, 'd'); w.ball([x, y, z], .09, on ? (ok ? 'g' : 'r') : 'b', {tip: on ? `${name[i]}: ngưỡng tại đây là $${NM(f.thr(a), 7)}$, ${ok ? 'được nhận' : 'bị loại'}` : `${name[i]}, chưa chấm`});
        if (i) w.text([x, y, z], ['', '100,1', '100,2'][i], {a: 'start', dx: 13, dy: 4, w: 700, c: on ? (ok ? 'g' : 'r') : 't'}); });
      w.text([0, -1.2, 0], 'đáp án 0', {c: 'd', dy: 30}); w.text([X(100), -1.2, 0], 'đáp án 100', {c: 'd', a: 'start', dx: -6, dy: 20}); w.text([-2.1, -1.2, 0], 'rtol 0', {c: 'd', a: 'end', dx: -8, z: 12}); w.text([-2.1, 1.2, 0], 'rtol 0,002', {c: 'd', a: 'end', dx: -8, z: 12});
      if (s(1) === 1) { w.rod([0, -1.2, Z(atol)], [0, -1.5, Z(atol)], .01, 'p'); w.grip('atol', [0, -1.5, Z(atol)], {r: .09, c: 'p', move: 'z', label: 'Ngưỡng tuyệt đối atol', val: N(atol)});
        w.grip('rtol', [X(200) + .14, y, Z(thr(200, rtol))], {r: .09, c: 'o', move: 'y', label: 'Ngưỡng tương đối rtol', val: N(rtol, 4)}); }
      w.hud(386, 290, up ? 'mái: ngưỡng cho phép · sâu: rtol' : 'cao: độ lệch so với đáp án', {a: 'end', c: 'd', z: 12});
    }};
  },
  say({k, u, v}) { const S = FILM.vr2tol, f = S.calc(...(u.t[v.m] || S.preset[v.m])); return k < 1 ? 'Ba quả bóng là ba câu trả lời, treo cao bằng đúng độ lệch của chúng so với đáp án.' : `Mái đang che ${f.n} trên 3 câu. Thanh ngang của mỗi câu chui vào dưới mái từ mức rtol mà nó bắt đầu được nhận. Kéo hai núm để đổi atol và rtol.`; },
  grab: {
    atol(p, {u, v}) { const c = u.t[v.m] || FILM.vr2tol.preset[v.m]; u.t[v.m] = [clamp(Math.round(p[2] / 5 * 100) / 100, 0, .1), c[1]]; },
    rtol(p, {u, v}) { const c = u.t[v.m] || FILM.vr2tol.preset[v.m]; u.t[v.m] = [c[0], clamp(Math.round((p[1] + 1.2) / 2.4 * 20) / 10000, 0, .002)]; }
  }
};

/* Ngang là xác suất, cao là giá trị một mẫu, sâu là mốc b. Mỗi lát cắt có cùng diện tích 0,16. */
SPACE.vr4base = {
  view: {at: [.16, 0, .4], span: 4.9, yaw: -34, pitch: 27, floor: 0},
  make(v) {
    const S = FILM.vr4base, f = S.calc(+v.b), X = p => (p - .5) * 3.2, Y = b => (b - .5) * 2.6, Z = g => g * 2.5;
    return {draw(w, s) {
      const up = ease(s(1)), b = f.b * ease(s(2)), z = S.calc(b), fam = s(2), m = s(3), e = s(4), y = Y(b), hR = Math.max(.03, Z(z.gR) * up), hW = Math.max(.03, Z(z.gW) * up);
      w.box([X(.1), 0, -.02], [.64, 2.6, .03], 'g', {o: .4, tip: 'Câu đúng: xác suất $0{,}2$, score $0{,}8$'}); w.box([X(.6), 0, -.02], [2.56, 2.6, .03], 'r', {o: .3, tip: 'Câu sai: xác suất $0{,}8$, score $-0{,}2$'});
      if (fam) { w.skin((a, c) => [X(a * .2), Y(c), Z(.8 * (1 - c))], {n: [1, 8], c: 'g', o: .3 * fam, wire: 2}); w.skin((a, c) => [X(.2 + a * .8), Y(c), Z(.2 * c)], {n: [1, 8], c: 'r', o: .3 * fam, wire: 2}); }
      if (up) { w.box([X(.1), y, hR / 2], [.64, .16, hR], 'g', {tip: `Mỗi mẫu đúng cho $(1-${NM(b)})\\times0{,}8=${NM(z.gR, 3)}$`}); w.box([X(.6), y, hW / 2], [2.56, .16, hW], 'r', {tip: `Mỗi mẫu sai cho $(0-${NM(b)})\\times(-0{,}2)=${NM(z.gW, 3)}$`});
        w.text([X(.1), y, hR], N(z.gR, 3), {w: 700, dy: -10, o: up}); w.text([X(.6), y, hW], N(z.gW, 3), {w: 700, dy: -10, o: up}); }
      if (m) { w.sheet([X(0), Y(0), Z(.16)], [3.2, 0, 0], [0, 2.6, 0], 't', {o: .14 * m, tip: 'Trung bình $0{,}16$, ở mốc nào cũng vậy'}); w.line([[X(0), Y(0), Z(.16)], [X(1), Y(0), Z(.16)], [X(1), Y(1), Z(.16)], [X(0), Y(1), Z(.16)], [X(0), Y(0), Z(.16)]], 't', {r: .01, o: m}); }
      if (e && Math.abs(z.gR - z.gW) > .02) w.rod([X(.2), y - .1, Z(z.gW)], [X(.2), y - .1, Z(z.gR)], .028, 'o', {o: e, tip: `Hai loại mẫu cách nhau $${NM(Math.abs(z.gR - z.gW), 3)}$, độ lệch chuẩn $${NM(z.sd, 3)}$`});
      w.text([X(.1), Y(0), 0], 'đúng 0,2', {c: 'g', w: 700, dy: 18}); w.text([X(.6), Y(0), 0], 'sai 0,8', {c: 'r', w: 700, dy: 18}); w.text([X(1), Y(0), 0], 'mốc 0', {c: 'd', a: 'start', dx: 28, dy: 4, z: 12}); w.text([X(1), Y(1), 0], 'mốc 1', {c: 'd', a: 'start', dx: 28, dy: 4, z: 12});
      if (s(2) === 1) w.grip('b', [X(1) + .22, y, .08], {r: .1, c: 'b', move: 'y', label: 'Mốc b', val: N(f.b)});
      w.hud(14, 290, e ? `trung bình 0,16 · lệch chuẩn ${N(z.sd, 3)}` : m ? `0,2 × ${N(z.gR, 3)} + 0,8 × ${N(z.gW, 3)} = 0,16` : 'ngang: xác suất · cao: một mẫu cho bao nhiêu', {a: 'start', c: e || m ? 't' : 'd', z: 12, w: e || m ? 700 : 500});
    }};
  },
  say({k, v}) { const f = FILM.vr4base.calc(+v.b); return k < 2 ? 'Bề ngang của mỗi khối là xác suất, bề cao là giá trị mà một mẫu loại ấy đem lại. Diện tích mặt trước chính là phần nó góp vào trung bình.' : `Lát cắt đang ở mốc $${NM(f.b)}$: hai khối góp $${NM(f.p * f.gR, 3)}$ và $${NM((1 - f.p) * f.gW, 3)}$. Hai mặt nghiêng gặp nhau tại mốc $0{,}8$. Kéo núm để dời lát cắt.`; },
  grab: {b(p, {set}) { set('b', clamp(p[1] / 2.6 + .5, 0, 1)); }}
};

/* Mỗi sợi là một câu trả lời, câu dài nằm phía sau. Tường cao bằng phần bất ngờ còn nghe được ở từng token. */
SPACE.u14reach = {
  view: {at: [-.35, 0, .42], span: 5.1, yaw: -20, pitch: 33, floor: 0},
  make(v) {
    const S = FILM.u14reach, f = S.calc(+v.a), X = t => -2.3 + t / 2000 * 4.4, Y = r => (r - 1.5) * .82, Hh = 1.5;
    return {draw(w, s) {
      const back = ease(s(1)), m = ease(s(3)), lab = s(2), col = m > .5 ? 'g' : 'r';
      f.Ls.forEach((l, r) => { const from = l * (1 - back), h = t => mix(.99 ** (l - t), f.lam[r] ** (l - t), m), y = Y(r), first = mix(f.fix[r], f.ada[r], m), T0 = a => l - (l - from) * (1 - a) ** 3;
        w.rod([X(0), y, 0], [X(l), y, 0], .02, 'd', {tip: `Câu trả lời dài ${N(l, 0)} token`}); w.ball([X(l), y, .1], .1, 'o', {tip: 'Phần bất ngờ về phần thưởng xuất hiện ở token cuối'});
        if (back > 0) { w.skin((a, b) => { const t = T0(a); return [X(t), y, b * Hh * h(t)]; }, {n: [36, 1], c: col, o: .8, wire: 0, tip: m > .5 ? `Câu ${N(l, 0)} token, $\\lambda=${NM(f.lam[r], 5)}$` : `Câu ${N(l, 0)} token, $\\lambda=0{,}99$`}); w.line(seq(37, i => { const t = T0(i / 36); return [X(t), y, Hh * h(t)]; }), col, {r: .012}); }
        if (lab) { w.ball([X(0), y, Hh * first], .07, first > .01 ? 'g' : 'r', {tip: `Token đầu của câu ${N(l, 0)} token: còn $${NM(100 * first, first < .01 ? 4 : 1)}\\%$`}); w.text([X(0), y, Hh * first], first < .0005 ? '≈ 0%' : N(100 * first, first < .01 ? 2 : 1) + '%', {a: 'end', dx: -11, dy: 3, w: 700, c: first > .01 ? 't' : 'r', o: lab}); }
        if (r === 0 || r === 3) w.text([X(l), y, 0], N(l, 0) + ' token', {a: r ? 'end' : 'start', dx: r ? 10 : 12, dy: r ? 20 : 4, c: 'd', z: 12}); });
      if (s(4)) w.dash([X(0), Y(0) - .3, Hh * f.keep], [X(0), Y(3) + .3, Hh * f.keep], 'g', {r: .014, o: s(4)});
      if (s(3) === 1) w.grip('keep', [X(0), Y(3), Hh * f.ada[3]], {r: .1, c: 'g', move: 'z', label: 'Phần giữ lại ở token đầu, tức α', val: 'α = ' + N(f.a)});
      w.hud(386, 290, m > 0 ? `λ = 1 − 1/(αL), α = ${N(f.a)}` : back > 0 ? 'λ = 0,99 cố định' : 'chấm cam: phần thưởng ở token cuối', {a: 'end', c: m > 0 ? 'g' : back > 0 ? 'r' : 'd', z: 12, w: 700});
    }};
  },
  say({k, v}) { const f = FILM.u14reach.calc(+v.a); return k < 1 ? 'Mỗi sợi là một câu trả lời, câu càng dài nằm càng xa. Token đầu của cả bốn câu xếp thẳng hàng ở bên trái.' : k < 3 ? 'Tường cao bằng phần bất ngờ còn nghe được ở mỗi token. Với $\\lambda$ cố định, nó chỉ là một mẩu ngắn như nhau ở cuối mỗi câu.' : `Với $\\alpha=${NM(f.a)}$, tường trải ra theo độ dài câu, và bốn token đầu cùng giữ khoảng $${NM(100 * f.keep, 0)}\\%$. Kéo núm ở token đầu của câu dài nhất để đổi $\\alpha$.`; },
  grab: {keep(p, {set}) { set('a', -1 / Math.log(clamp(p[2] / 1.5, .008, .6))); }}
};

/* Ngang là số vòng đã chạy, sâu là số vòng tốt hơn mức thường, cao là xác suất thành công từ chỗ đang đứng. */
SPACE.u17halt = {
  view: {at: [.05, .05, .34], span: 5.8, yaw: -32, pitch: 35, floor: 0},
  make(v) {
    const S = FILM.u17halt, f = S.calc(+v.H), H = f.H, X = n => (n - 20) / 20 * 2.3, Y = d => (d - 1) / 8 * 1.55, Zh = 1.4, D = (p, n) => p[n] - n / 2;
    const vAt = (n, d) => { const ni = clamp(Math.round(n), 0, 40), g = d + ni / 2, g0 = Math.floor(g + 1e-9); return mix(f.val(ni, g0), f.val(ni, g0 + 1), g - g0); };
    return {draw(w, s) {
      const n1 = H * s(1), n2 = n1 + (40 - H) * s(3), done = s(3) === 1, seen = s(2), lo = Math.min(...f.at), low = f.at.indexOf(lo);
      w.skin((a, b) => { const n = a * 40, d = mix(-7, 9, b); return [X(n), Y(d), Zh * vAt(n, d)]; }, {n: [40, 32], c: 'b', c2: 'g', lo: 0, hi: Zh, o: .72, wire: 4});
      f.paths.forEach((p, i) => { const k = Math.floor(n2 + 1e-9), at = n => [X(n), Y(D(p, Math.round(n))), Zh * f.val(Math.round(n), p[Math.round(n)]) + .05], pts = seq(k + 1, at); if (k < 40) pts.push(w.lerp(at(k), at(k + 1), n2 - k));
        const c = done ? (f.win[i] ? 'g' : 'd') : 't', g = p[done ? 40 : Math.min(k, H)];
        w.line(pts, c, {r: i === f.lead ? .022 : .012, o: done && !f.win[i] ? .7 : 1}); w.ball(pts.at(-1), .075, done ? (f.win[i] ? 'g' : 'd') : 'r', {tip: done ? `Rollout ${i + 1}: ${g} vòng tốt trên 40, ${f.win[i] ? 'thành công' : 'thất bại'}` : `Rollout ${i + 1}: ${p[k]} vòng tốt sau ${k} vòng`});
        if (seen && s(1) === 1) { const q = at(H); w.rod([q[0], q[1], 0], q, .012, 'o', {o: seen}); if (n2 > H) w.ball(q, .055, 'o', {o: seen, tip: `Rollout ${i + 1} ở vòng ${H}: ${p[H]} vòng tốt, giá trị thật $${NM(f.at[i], 3)}$`});
          if (i === f.lead || i === low) w.text(q, N(f.at[i], 3), {c: 'o', w: 700, dy: i === low ? 20 : -13, o: seen}); } });
      const y0 = Y(-7), y1 = Y(9); w.sheet([X(H), y0, 0], [0, y1 - y0, 0], [0, 0, Zh + .25], 'o', {o: .18}); w.line([[X(H), y0, 0], [X(H), y0, Zh + .25], [X(H), y1, Zh + .25], [X(H), y1, 0]], 'o', {r: .012});
      w.grip('stop', [X(H), y0 - .18, .1], {r: .1, c: 'o', move: 'x', label: 'Chỗ dừng của chặng', val: 'H = ' + H});
      w.text([X(0), y0, 0], 'vòng 0', {c: 'd', a: 'end', dx: -10, dy: 6}); w.text([X(40), y0, 0], 'vòng 40', {c: 'd', dy: 16}); w.text([X(0), y1, Zh * vAt(0, 9)], 'nhiều vòng tốt', {c: 'd', a: 'start', dx: -30, dy: -12, z: 12}); w.text([X(40), Y(6.5), Zh], 'thành công', {c: 'g', w: 700, dy: -10});
      w.hud(386, 291, 'cao: xác suất thành công từ chỗ đang đứng', {a: 'end', c: 'd', z: 12});
    }};
  },
  say({k, v}) { const f = FILM.u17halt.calc(+v.H); return k < 1 ? 'Mặt cong là giá trị thật: đứng ở đâu thì còn bấy nhiêu cơ hội. Càng về cuối, nó càng dựng thành vách giữa thành công và thất bại.' : k < 3 ? 'Tại tấm chắn, độ cao của mỗi rollout là con số critic cần đoán. Kéo tấm chắn để đổi độ dài chặng.' : `Sau vòng ${f.H}, mỗi rollout còn ${40 - f.H} vòng may rủi: ${f.nwin} cái leo lên được vách, ${8 - f.nwin} cái rơi về $0$. Điểm cuối không còn nhớ ai từng đứng cao hơn ai.`; },
  grab: {stop(p, {set}) { set('H', clamp(p[0] / 2.3 * 20 + 20, 5, 30)); }}
};

/* Sàn là 400 lần làm lại cả nghiên cứu, mỗi câu hỏi là một tầng treo phía trên. Cuối cùng các tầng rơi xuống:
   chân các cọc là phép hợp, tổng số khối là phép cộng. */
SPACE.sy2floors = {
  view: ({v, x}) => { const f = FILM.sy2floors.calc(+v.M, v.m), n = f.stops.length, d = ease(clamp(x - n, 0, 1)), top = .75 + f.M * .1; return {at: [.15, 0, mix(top * .46, .2, d)], span: mix(4.8 + top * .5, 5.1, d), yaw: -30, pitch: mix(27, 40, d), floor: 0}; },
  make(v) {
    const S = FILM.sy2floors, f = S.calc(+v.M, v.m), c = .15, X = q => (q % 20 - 9.5) * c, Y = q => (Math.floor(q / 20) - 9.5) * c, Zl = j => .75 + (j - 1) * .1, E = 1.5, h = .1;
    const seen = Array(400).fill(0), rank = f.layers.map(l => l.cells.map(q => seen[q]++));
    return {draw(w, s, {k}) {
      const st = f.stops, n = st.length, i = clamp(k - 1, 0, n - 1), fin = k > n, now = fin ? f.M : k ? st[i] : 0, was = fin ? f.M : k > 1 ? st[i - 1] : 0, u = fin || !k ? 1 : s(k), fall = fin ? s(k) : 0;
      seq(400, q => { const a = f.first[q], on = a && a <= was; w.box([X(q), Y(q), .012], [c * .88, c * .88, .024], on && !fin ? 'r' : 's3', {o: on && !fin ? .55 : 1, tip: on ? `Lần làm lại này dính ${fin ? seen[q] + ' báo động nhầm' : 'báo động nhầm, lần đầu ở câu ' + a}` : 'Lần làm lại này chưa có báo động nhầm nào'}); });
      for (let j = 1; j <= now; j++) { const neu = j > was, d0 = neu ? (j - was - 1) / (now - was) * .6 : 0, t = neu ? part(u, d0, d0 + .4) : 1, z = Zl(j) + (1 - ease(t)) * .9, o = part(t, 0, .4), L0 = f.layers[j - 1], e0 = (j - 1) / f.M * .5, drop = part(fall, e0, e0 + .5);
        if (o > 0 && drop < 1 && (j === 1 || j === now || j % 5 === 0)) w.line([[-E, -E, z], [E, -E, z], [E, E, z], [-E, E, z], [-E, -E, z]], 'd', {r: .007, o: .8 * o * (1 - drop)});
        if (o > 0) L0.cells.forEach((q, m) => { const r = rank[j - 1][m], land = .024 + (r + .5) * h; w.box([X(q), Y(q), mix(z, land, drop * drop)], [c * .84, c * .84, mix(.03, h * .92, drop)], r && fin ? 'o' : 'r', {o, tip: r && fin ? `Báo động của câu ${j}, rơi trùng ô đã có báo động` : `Câu ${j} báo nhầm ở lần làm lại này`}); }); }
      if (k) w.text([-E, E, Zl(1)], 'câu 1', {c: 'd', a: 'end', dx: -9, dy: 4, z: 12, o: 1 - fall}); if (now > 2) w.text([-E, E, Zl(now)], 'câu ' + now, {c: 'd', a: 'end', dx: -9, dy: 4, z: 12, o: 1 - fall});
      if (k < 2) w.text([0, -E, 0], 'mỗi ô: một lần làm lại', {c: 'd', dy: 18, z: 12});
      w.box([E + .5, -E + .3, .12], [.5, .5, .24], f.bonf ? 'g' : 'o', {tap: 'mode', label: 'Mức báo nhầm của mỗi câu. Chạm để đổi', tip: f.bonf ? `Mỗi câu chỉ dùng $0{,}05/${f.M}$. Chạm để trả lại $5\\%$ cho từng câu` : 'Mỗi câu dùng trọn $5\\%$. Chạm để chia đều $5\\%$ cho các câu'});
      w.text([E + .5, -E + .3, .24], f.bonf ? `5%/${f.M} mỗi câu` : '5% mỗi câu', {c: f.bonf ? 'g' : 'o', w: 700, dy: -9, z: 12});
      if (!fin) { const zt = Zl(f.M) + .14; w.rod([-E, E, 0], [-E, E, zt], .012, 'b'); seq(f.M, j => w.ball([-E, E, Zl(j + 1)], .028, 'b')); w.grip('top', [-E, E, zt], {r: .09, c: 'b', move: 'z', label: 'Số câu hỏi', val: f.M + ' câu'}); if (!k) w.text([-E, E, zt], f.M + ' câu hỏi', {c: 'b', w: 700, a: 'start', dx: 14, dy: 4}); }
      const cnt = Math.round(fin ? f.U[f.M] : mix(f.U[was], f.U[now], k ? u : 1)); w.hud(386, 290, fall === 1 ? (f.total > cnt ? `${f.total} báo động, chỉ rơi vào ${cnt} ô` : `${cnt} báo động ở ${cnt} ô khác nhau`) : `${cnt} trên 400 ô có báo động`, {a: 'end', c: cnt ? 'r' : 'd', w: 700, z: 13});
    }};
  },
  say({k, v}) { const f = FILM.sy2floors.calc(+v.M, v.m), U = f.U[f.M]; return k < 1 ? 'Sàn là 400 lần làm lại cả nghiên cứu. Mỗi câu hỏi sẽ là một tầng treo phía trên, tô đỏ những lần nó báo nhầm. Kéo núm ở đỉnh cọc để đổi số câu hỏi.' : k <= f.stops.length ? 'Mỗi tầng chỉ có vài ô đỏ, nhưng các tầng ít khi trùng chỗ, nên bóng của chúng trên sàn cứ loang ra.' : `Các tầng đã rơi xuống sàn. Khối đỏ là báo động đầu tiên của một ô, ${f.total - U ? 'khối cam là báo động rơi trùng ô cũ' : 'và không có báo động nào rơi trùng'}. Số ô dính, ${U}, không bao giờ vượt tổng số khối, ${f.total}. Bonferroni chặn đúng cái tổng ấy.`; },
  grab: {top(p, {set}) { set('M', clamp(Math.round((p[2] - .89) / .1 + 1), 2, 20)); }},
  press(id, {v, set}) { set('m', v.m === 'raw' ? 'bonf' : 'raw'); }
};

/* Mỗi nhiệm vụ là một đường leo núi: sang phải là học thêm việc khác, vào sâu là nhiệm vụ khác, cao là điểm. */
SPACE.mr8table = {
  view: {at: [.28, .05, .64], span: 5.4, yaw: -24, pitch: 30, floor: 0},
  own: () => ({mid: {}}),
  make(v, u) {
    const S = FILM.mr8table, f = S.calc(v.m, u.mid[v.m]), X = t => (t - 1) * 1.4, Y = d => (d - .95) * 1.3, Z = z => (z - 30) / 60 * 1.9, col = ['b', 'o', 'g'], nm = 'ABC';
    return {caps: S.caps(f), draw(w, s, {k}) {
      const bw = s(3), fg = s(4), xb = X(2) + .5, xf = X(2) + .86;
      seq(3, d => { const y = Y(d), pts = []; w.box([X(1), y, .008], [3.5, .5, .016], 's3', {tip: `Hàng của nhiệm vụ ${nm[d]}`}); w.text([X(0) - .42, y, 0], nm[d], {c: col[d], w: 700, z: 15, a: 'end', dx: -4, dy: 4});
        for (let t = d; t < 3; t++) { const on = t ? ease(s(t)) : 1, z = f.R[t][d], h = Math.max(.03, Z(z) * on), diag = t === d, pk = d < 2 && t === f.at[d]; if (!on) continue;
          w.box([X(t), y, h / 2], [.44, .4, h], col[d], {o: d === 2 && k >= 3 ? .35 : 1, tip: `${nm[d]} sau khi học ${nm[t]}: ${z} điểm${diag ? ', điểm ngay sau khi học' : ''}${pk ? ', đỉnh của ' + nm[d] : ''}${t === 2 ? ', điểm cuối' : ''}`});
          pts.push([X(t), y, h]); if (on > .8 && !(d === 2 && k >= 3)) w.text([X(t), y, h], String(z), {w: 700, dy: fg && pk ? -24 : -10, o: part(on, .8, 1)});
          if (fg && pk) w.cone([X(t), y, h + .3], [X(t), y, h + .04], .1, 'p', {o: fg, tip: `Đỉnh của ${nm[d]}: ${f.peak[d]} điểm`}); }
        if (pts.length > 1) w.line(pts, col[d], {r: .035, o: d === 2 && k >= 3 ? .35 : 1}); });
      [0, 1].forEach(d => { const zd = Z(f.R[d][d]), zf = Z(f.R[2][d]), zp = Z(f.peak[d]), y = Y(d);
        if (bw) { w.dash([X(d), y - .21, zd], [xb, y - .21, zd], 't', {r: .013, o: bw}); if (Math.abs(zd - zf) > .02) w.arrow([xb, y - .21, zd], [xb, y - .21, mix(zd, zf, ease(bw))], f.B[d] >= 0 ? 'g' : 'r', {r: .035, tip: `Ảnh hưởng ngược của ${nm[d]}: $${f.R[2][d]}-${f.R[d][d]}=${sgm(f.B[d])}$`}); }
        if (fg) { w.dash([X(f.at[d]), y, zp], [xf, y, zp], 'p', {r: .013, o: fg}); if (Math.abs(zp - zf) > .02) w.arrow([xf, y, zp], [xf, y, mix(zp, zf, ease(fg))], 'p', {r: .035, tip: `Mức quên của ${nm[d]}: $${f.peak[d]}-${f.R[2][d]}=${f.F[d]}$`}); } });
      seq(3, t => w.text([X(t), Y(0) - .3, 0], 'sau ' + nm[t], {c: 'd', dy: 14, z: 12, o: t ? Math.max(.4, s(t)) : 1}));
      if (s(1) === 1) w.grip('mid', [X(1) - .22, Y(0) - .2, Z(f.R[1][0])], {r: .1, c: 't', move: 'z', label: 'Điểm của A sau khi học B', val: f.R[1][0] + ' điểm'});
      if (bw) w.hud(14, 291, `ảnh hưởng ngược: A ${sg(f.B[0])}, B ${sg(f.B[1])}` + (fg ? ` · mức quên: A ${f.F[0]}, B ${f.F[1]}` : ''), {a: 'start', z: 12, w: 700}); else w.hud(14, 291, 'sang phải: học thêm việc khác · cao: điểm', {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, u, v}) { const f = FILM.mr8table.calc(v.m, u.mid[v.m]); return k < 3 ? 'Mỗi hàng là đường điểm của một nhiệm vụ, hàng A ở gần nhất. Càng sang phải là càng học thêm việc khác.' : k < 4 ? `Thước thứ nhất bắt đầu từ độ cao lúc vừa học. Với A, nó đo được $${sgm(f.B[0])}$.` : `Hàng A: ảnh hưởng ngược $${sgm(f.B[0])}$, mức quên $${f.F[0]}$. Kéo núm ở cọc giữa của A lên xuống: cây thước nào đổi, cây thước nào đứng yên?`; },
  grab: {mid(p, {u, v}) { u.mid[v.m] = clamp(Math.round(p[2] / 1.9 * 60 + 30), 40, 95); }}
};

/* Sàn là tam giác xác suất của student, cao là loss trên các nhãn đã nhận. Đáy của cái bát nằm ở trung bình các nhãn. */
SPACE.mr11onehot = {
  view: {at: [0, .45, .55], span: 6, yaw: -14, pitch: 40, floor: -.02},
  own: () => ({p: null}),
  make(v, u) {
    const S = FILM.mr11onehot, f = S.calc(v.m, u.p || S.p0), E = [[-2, -1.1], [2, -1.1], [0, 2.1]], xy = p => [0, 1].map(d => sum(p.map((x, a) => x * E[a][d]))), Zs = .8, top = 1.5, nm = 'ABC';
    const Lz = (p, t) => t ? Zs * Math.min(top, f.loss(p, t)) : 0, at = (p, t, up = 0) => [...xy(p), Lz(p, t) + up], O = E.map(e => [e[0] * 1.13, e[1] * 1.13 + (e[1] > 0 ? .1 : 0)]), api = [0, 3.1, 1.75];
    return {caps: S.caps(f), draw(w, s) {
      const nf = [1, 3, 10].reduce((z, n, i) => mix(z, n, s(i + 1)), 0), n = Math.round(nf), ms = f.means.slice(1), tgt = s(1) > 0 ? ms.reduce((z, q, i) => i ? z.map((x, a) => mix(x, q[a], ease(s(i + 1)))) : q, ms[0]) : null, grow = ease(s(1)), go = s(5) * 80, pn = f.path[Math.floor(go)];
      if (tgt) w.skin((a, b) => { const c = .01 + .98 * b, x = .01 + .98 * a, p = [(1 - c) * (1 - x), (1 - c) * x, c]; return [...xy(p), Lz(p, tgt) * grow]; }, {n: [26, 26], c: 'b', c2: 'p', lo: 0, hi: Zs * top, o: .78, wire: 4});
      else w.skin((a, b) => [...xy([(1 - b) * (1 - a), (1 - b) * a, b]), 0], {n: [1, 1], c: 's3', wire: 0});
      w.line([...E, E[0]].map(e => [...e, 0]), 'd', {r: .014});
      const cnt = [0, 0, 0]; f.seqn.forEach((a, i) => { if (nf <= i) return; const fly = clamp(nf - i, 0, 1), slot = [...O[a], .1 + cnt[a] * .17]; cnt[a]++; const p = fly < 1 ? w.add(w.lerp(api, slot, ease(fly)), [0, 0, .5 * Math.sin(Math.PI * fly)]) : slot; w.ball(p, .08, 'o', {tip: `Lần gọi ${i + 1}: teacher trả về ${nm[a]}`}); });
      E.forEach((e, a) => { const c = f.seqn.slice(0, n).filter(x => x === a).length; w.text([...O[a], 0], nm[a] + (c ? ' ×' + c : ''), {w: 700, c: c ? 'o' : 't', a: ['end', 'start', 'start'][a], dx: [-13, 13, 14][a], dy: 4}); });
      w.box(api, [.9, .3, .44], 'd', {tap: 'api', label: 'API của teacher. Chạm để đổi cách trả lời', tip: v.m === 'greedy' ? 'API luôn trả token mạnh nhất. Chạm để nó lấy mẫu theo $q$' : 'API trả token lấy mẫu theo $q$. Chạm để nó luôn trả token mạnh nhất'}); w.text(w.add(api, [0, 0, .22]), v.m === 'greedy' ? 'API: token mạnh nhất' : 'API: lấy mẫu theo q', {w: 700, dy: -9, z: 12});
      if (tgt) { w.ball(at(tgt, tgt, .07), .085, 'o', {tip: `Trung bình của ${n} nhãn: $(${tgt.map(x => NM(x)).join(';\\,')})$`}); if (s(3) < 1 || v.m === 'greedy') w.text(at(tgt, tgt, .07), 'trung bình nhãn', tgt[0] > .95 ? {c: 'o', a: 'start', dx: 13, dy: 6, z: 12} : {c: 'o', dy: 22, z: 12}); }
      if (s(3) === 1) { const q = xy(f.q); w.rod([...q, 0], [...q, .95], .014, 'g'); w.cone([...q, 1.2], [...q, .95], .1, 'g', {tip: 'Phân phối thật của teacher, $q=(0{,}5;\\,0{,}3;\\,0{,}2)$, mà API không nói ra'}); w.text([...q, 1.2], 'q của teacher', {c: 'g', w: 700, dy: -9, z: 12}); }
      const sp = at(pn, tgt, .11); if (go > 0) w.line(seq(Math.floor(go / 4) + 1, i => at(f.path[i * 4], tgt, .05)), 'b', {r: .014, o: .8});
      if (s(4) > 0 && go === 0) { const e2 = at(f.path[12], tgt, .11); w.arrow(sp, w.lerp(sp, e2, s(4)), 'b', {r: .032, tip: `Hướng student bị kéo đi: gradient là $(${f.grad.map(x => sgm(Math.round(x * 1000) / 1000, 2)).join(';\\,')})$`}); }
      if (go === 0) w.grip('p', sp, {r: .11, c: 'b', move: 'floor', label: 'Phân phối của student', val: `(${f.p.map(x => N(x)).join('; ')})`}); else w.ball(sp, .11, 'b', {tip: `Student đang ở $(${pn.map(x => NM(x)).join(';\\,')})$`});
      w.text(sp, 'student', {c: 'b', w: 700, a: 'start', dx: 15, dy: -6});
      w.hud(14, 290, tgt ? `cao: loss của student trên ${n} nhãn đã nhận` : 'sàn: mọi phân phối trên A, B, C', {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, u, v}) { const S = FILM.mr11onehot, f = S.calc(v.m, u.p || S.p0); return k < 1 ? 'Sàn là tam giác xác suất, quả bóng xanh là student. Kéo nó tới phân phối bạn muốn thử, hoặc chạm hộp API để đổi cách teacher trả lời.' : k < 4 ? 'Mặt cong là loss của student trên các nhãn đã nhận. Đáy của nó luôn nằm đúng ở trung bình các nhãn.' : `Tại chỗ student đứng, loss còn cao hơn đáy $${NM(f.loss(f.p, f.tgt), 3)}$. Lăn xuống đáy là ${v.m === 'greedy' ? 'về đỉnh A, bỏ rơi B và C' : 'về $q$ của teacher'}.`; },
  grab: {p(p, {u}) { const c = clamp(Math.round((p[1] + 1.1) / 3.2 * 100) / 100, .04, .92), b = clamp(Math.round((p[0] + 2 - 2 * c) / 4 * 100) / 100, .04, .96 - c); u.p = [Math.round((1 - b - c) * 100) / 100, b, c]; }},
  press(id, {v, set}) { set('m', v.m === 'greedy' ? 'sample' : 'greedy'); }
};

}
