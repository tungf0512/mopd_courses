{ const K = ANIM_V5.kit;
/* OV7, OV8. Chiều sâu là vị trí trong câu (ov7ceil) và là lượt chơi (ov8pull). Số lấy từ calc của cảnh phẳng. */
const {N, NM, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), calc = (n, v) => ANIM_V5.scenes[n].calc(v), sgn = x => (x > 0 ? '+' : '') + N(x), sgm = x => (x > 0 ? '+' : '') + NM(x), near = (x, d) => Math.round(x / d) * d;

/* Ba hàng cột là ba vị trí trong câu, hàng xa nhất viết sau cùng. Độ cao là phần góp vào loss. Trần là một tấm kính hạ từ trên xuống. */
SPACE.ov7ceil = {
  view: {at: [-.25, .1, .2], span: 5, yaw: -34, pitch: 27, floor: -1.3},
  make(v) {
    const c = calc('ov7ceil', v), {G, tau, term, cut, hit, push, force} = c, X = i => (i - 1) * 1.02, Y = g => (g - 1) * 1.45, HZ = 1.35, lead = force.indexOf(Math.max(...force));
    const frames = [G.map(g => g[2]), G.map(g => g[3]), term, cut, push];
    return {draw(w, s, {k}) {
      const e = seq(5, i => i ? ease(s(i)) : 1), last = e[4], zc = mix(2.35, tau * HZ, e[3]), glass = e[3] * (1 - last);
      w.grid({x: [-1.55, 1.55], y: [-1.95, 1.95], step: .65});
      G.forEach((g, a) => {
        g[1].forEach((name, i) => {
          let z = frames[0][a][i]; for (let j = 1; j < 5; j++) z = mix(z, frames[j][a][i], j === 3 ? clamp((e[3] - .4) / .6, 0, 1) : e[j]);
          const h = z * mix(HZ, 1.45, last), gone = hit[a][i], col = last > .5 ? (z >= 0 ? 'g' : 'r') : gone && e[3] > .5 ? 'o' : 'b', p = [X(i), Y(a)];
          const tip = k < 2 ? `“${name}”: student $${NM(g[2][i])}$, teacher $${NM(g[3][i])}$` : k < 4 ? `“${name}” góp $${NM(term[a][i], 3)}$${gone ? `, bị cắt còn $${NM(tau)}$` : ''}` : `“${name}”: lực lên logit $${sgm(push[a][i])}$`;
          if (last > .5 && Math.abs(h) > .06) w.arrow([...p, 0], [...p, h], col, {r: .08, head: Math.min(.3, Math.abs(h) * .55), tip});
          else w.box([...p, h / 2], [.5, .5, Math.max(.02, Math.abs(h))], col, {tip, r: .03});
          /* Phần bị kính cắt rơi ra rồi mờ đi. */
          if (gone && glass > .4 && term[a][i] - tau > .02) { const q = clamp((glass - .4) / .6, 0, 1), H = (term[a][i] - tau) * HZ; w.box([p[0] + .1 * q, p[1], tau * HZ + H / 2 + .1 + .14 * q], [.5, .5, H], 'o', {o: .24, soft: 1, tip: `Phần bị cắt: $${NM(term[a][i] - tau)}$`}); }
          if (a === 0 || (a === 1 && i < 2 && k >= 2)) w.text([p[0], p[1], Math.max(h, 0)], last > .5 ? sgn(z) : N(z), {z: 13, w: 700, dy: -8, c: last > .5 ? col : 't'});
        });
        w.text([-1.55, Y(a), 0], g[0], {a: 'end', dx: -6, dy: 6, z: 13, c: last > .5 && a === lead ? 'g' : 'd', w: last > .5 && a === lead ? 700 : 400});
      });
      G[0][1].forEach((name, i) => w.text([X(i), Y(0) - .5, 0], name, {dy: 14, z: 13, w: i === 1 ? 700 : 400, c: i === 1 ? 'o' : 't'}));
      if (k >= 2) ['102', '92'].forEach((name, i) => w.text([X(i), Y(1) - .3, 0], name, {dy: 11, z: 12, c: 'd'}));
      if (glass > .03) {
        w.sheet([-1.5, -1.95, zc], [3, 0, 0], [0, 3.9, 0], 'o', {o: .2 * glass});
        w.line([[-1.5, -1.95, zc], [1.5, -1.95, zc], [1.5, 1.95, zc], [-1.5, 1.95, zc], [-1.5, -1.95, zc]], 'o', {r: .015, o: glass});
        if (e[3] === 1) w.grip('tau', [-1.5, -1.95, zc], {r: .11, c: 'o', move: 'z', label: 'Độ cao của trần', val: N(tau)});
      }
      w.hud(200, 290, last > .5 ? 'mũi tên: lực đẩy lên logit' : e[3] > .5 ? 'tấm kính: trần ' + N(tau) : e[2] > .5 ? 'độ cao: phần góp vào loss' : e[1] > .5 ? 'độ cao: xác suất của teacher' : 'độ cao: xác suất của student', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const c = calc('ov7ceil', v); return k < 2 ? 'Ba hàng là ba vị trí trong câu, hàng gần nhất được viết trước.' : `Tổng lực đẩy: mở câu $${NM(c.force[0])}$, phép tính $${NM(c.force[1])}$, dấu câu $${NM(c.force[2])}$.`; },
  grab: {tau(p, {set}) { set('t', clamp(near(p[2] / 1.35, .05), .05, 1.5)); }}
};

/* Mỗi thanh ray là một lượt, đi xa dần. Đi ngang là xác suất dành cho hành động ấy. Dây tím là các đoạn suy nghĩ cũ kéo teacher về phía student. Cột đứng là điểm phạt. */
SPACE.ov8pull = {
  view: {at: [.34, 1.75, .36], span: 5.6, yaw: -13, pitch: 38, floor: -.06},
  make(v) {
    const c = calc('ov8pull', v), {A, p, clean, lam, q, score} = c, X = x => -1.75 + x * 5.6, Y = i => i * 1.2, HZ = .55;
    return {draw(w, s, {k}) {
      seq(4, i => {
        const u = s(i + 1), drag = ease(clamp(u / .55, 0, 1)), grow = ease(clamp((u - .5) / .5, 0, 1)), y = Y(i), t = mix(clean[i], q[i], drag), z = Math.abs(score[i]) * HZ * grow, bad = score[i] < 0, wrong = i === 1 || i === 3;
        w.rod([X(0), y, 0], [X(.68), y, 0], .018, 'l');
        w.text([X(0), y, 0], `lượt ${i + 1}`, {a: 'end', dx: -8, dy: 4, z: 13, c: 'd'}); w.text([X(.68), y, 0], A[i], {a: 'start', dx: 8, dy: 4, z: 13, w: wrong ? 700 : 400, c: wrong ? 'r' : 't'});
        w.ball([X(p[i]), y, .13], .13, 'b', {tip: `Student chọn “${A[i]}” với xác suất $${NM(p[i])}$`});
        if (!u) return;
        if (Math.abs(t - clean[i]) > .02) w.ball([X(clean[i]), y, .07], .07, 'g', {o: .7, tip: `Chỗ teacher đứng nếu không đọc suy nghĩ cũ: $${NM(clean[i])}$`});
        if (v.m === 'h' && c.k > 0) seq(i, j => { const a = [X(t), y, .13], b = [X(p[i]), y, .13], off = (j - (i - 1) / 2) * .13; w.line(seq(9, n => { const m = w.lerp(a, b, n / 8), g = Math.sin(n / 8 * Math.PI); return [m[0], m[1] + off * g, m[2] + .12 * g * (1 - drag * .7)]; }), 'p', {r: .018, o: u, tip: `Đoạn suy nghĩ ở lượt ${j + 1} kéo teacher thêm $${NM(c.k * 100, 0)}\\%$`}); });
        w.ball([X(t), y, .13], .13, 'o', {tip: `Teacher cho hành động này $${NM(q[i], 3)}$`});
        if (z > .02) { w.box([X(t), y, .28 + z / 2], [.24, .24, z], bad ? 'r' : 'g', {tip: `Điểm log-tỉ số $${sgm(score[i])}$`}); w.text([X(t), y, .28 + z], sgn(score[i]), {dy: -9, z: 14, w: 700, c: bad ? 'r' : 'g', o: grow}); }
        else if (grow > .5) w.text([X(t), y, .28], sgn(score[i]), {dy: -9, z: 14, w: 700, c: bad ? 'r' : 'g'});
        if (i === 3 && u === 1 && v.m === 'h') w.grip('pull', [X(t), y, .13], {r: .14, c: 'o', move: 'x', label: 'Mỗi đoạn suy nghĩ kéo bao nhiêu', val: N(c.k * 100, 0) + '%'});
      });
      w.hud(200, 290, s(5) ? `cộng bốn lượt: ${N(sum(score))}` : k ? 'xanh dương: student · cam: teacher · tím: suy nghĩ cũ' : 'càng sang phải, càng hay chọn hành động ấy', s(5) ? {c: 'r', w: 700, z: 14} : {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const c = calc('ov8pull', v); return k < 4 ? 'Mỗi thanh ray là một lượt. Cột mọc trên quả cầu cam cho biết lượt ấy bị chê (đỏ) hay được khen (xanh lá) bao nhiêu.' : `Cùng một lỗi: lượt 2 nhận $${sgm(c.score[1])}$, lượt 4 nhận $${sgm(c.score[3])}$.`; },
  grab: {pull(p, {set}) { set('k', clamp(near(((p[0] + 1.75) / 5.6 - .05) / .55 / 3, .05), 0, .3)); }}
};

}
