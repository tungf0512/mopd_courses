/* Cảnh riêng của bảy bài: đảo thứ hạng SimPO, nhóm hai câu, sàn của student, sửa hay né, cận cho một sự kiện, bước đi trong ngân sách KL, bốn trung bình sau khi lọc. */
const {T, R, C, L, P, N, pc, NM, mix, sum, seq, clamp, curve, axes, rng, sig} = K;
const ease = u => u * u * (3 - 2 * u);

/* SP2: xác suất cả câu và trung bình mỗi token xếp hạng ngược nhau. */
SCENE.sp2flip = {
  t: 'Hai thước đo, hai câu thắng',
  q: 'Câu $L$ dừng ngay với xác suất $0{,}5$. Câu $W$ đi hai bước, $0{,}4$ rồi $0{,}9$. Chấm bằng điểm trung bình mỗi token như SimPO, câu nào đứng trên?',
  a: v => { const c = SCENE.sp2flip.calc(v); return c.flip ? `Câu $W$. Trung bình nhân hai bước của nó là $\\sqrt{${NM(c.pW)}}=${NM(c.gW)}$, cao hơn $0{,}5$, dù cả câu chỉ xuất hiện ${pc(c.pW)} số lần.` : `Câu $L$. Bước hai của $W$ chỉ còn $${NM(c.p2)}$ nên trung bình nhân là $${NM(c.gW)}$, thấp hơn $0{,}5$. Phải trên $0{,}625$ thì $W$ mới vượt lên.`; },
  ctl: [['p', 'Bước hai của W', [['0.9', 'chắc 0,9'], ['0.7', '0,7'], ['0.5', '0,5']]]],
  calc(v) { const p2 = +v.p, pW = .4 * p2, gW = Math.sqrt(pW); return {p2, pW, gW, flip: gW > .5 + 1e-9}; },
  make(v) {
    const c = SCENE.sp2flip.calc(v), {p2, pW, gW, flip} = c;
    return {
      caps: ['Mô hình tí hon ở bước đầu: dừng ngay với xác suất $0{,}5$ (đó là câu $L$), vào nhánh $W$ với $0{,}4$, sang câu khác với $0{,}1$.',
        `Trong nhánh $W$, bước hai kết thúc câu với xác suất $${NM(p2)}$.`,
        `Xác suất cả câu là tích dọc đường đi: $W$ được $0{,}4\\times${NM(p2)}=${NM(pW)}$, còn $L$ được $0{,}5$. Cho sinh tự do thì gặp $L$ nhiều hơn.`,
        `Điểm trung bình mỗi token: $L$ chỉ có một bước nên vẫn là $0{,}5$. $W$ lấy trung bình nhân của hai bước, $\\sqrt{${NM(pW)}}=${NM(gW)}$.`,
        flip ? 'Hai thước đo xếp hạng ngược nhau: theo xác suất cả câu thì $L$ thắng, theo trung bình mỗi token thì $W$ thắng. Không thước nào nói câu nào tốt hơn.' : 'Lần này hai thước đo cùng xếp $L$ trên $W$. Chúng chỉ ngược nhau khi bước hai của $W$ đủ chắc, trên $0{,}625$.'],
      draw(s) {
        const o1 = s(1), o2 = s(2), o3 = s(3), o4 = s(4), B = 216, U = 150, wd = p => 2 + p * 14;
        const bar = (x, z, col, o, win) => R(x, B - U * z * o, 22, U * z * o, col, {r: 3}) + T(x + 11, B - U * z * o - 6, N(z), {z: 12, w: 700, o}) + (win && o4 ? T(x + 11, 247, 'thắng', {z: 12, w: 700, c: 'g', o: o4}) : '');
        return L(30, 124, 106, 68, 'b', {w: wd(.5)}) + L(32, 132, 112, 132, 'o', {w: wd(.4)}) + L(30, 140, 106, 196, 'd', {w: wd(.1)})
          + C(22, 132, 9, 't') + T(58, 84, '0,5', {z: 13, w: 700, c: 'b'}) + T(72, 122, '0,4', {z: 13, w: 700, c: 'o'}) + T(56, 186, '0,1', {z: 13, c: 'd'})
          + C(114, 62, 9, 'b') + T(130, 58, 'L', {a: 'start', w: 700, c: 'b'}) + T(130, 73, 'dừng', {a: 'start', z: 12, c: 'd'}) + C(118, 132, 9, 'o') + T(118, 216, 'câu khác', {z: 12, c: 'd'})
          + (o1 ? L(128, 132, 128 + 74 * o1, 132, 'o', {w: wd(pW)}) + (p2 < .99 ? L(126, 138, 126 + 60 * o1, 138 + 40 * o1, 'd', {w: wd(.4 - pW), o: .7}) : '') + T(166, 120, N(p2), {z: 13, w: 700, c: 'o', o: o1})
            + C(210, 132, 9 * o1, 'o') + T(210, 112, 'W', {w: 700, c: 'o', o: o1}) + T(210, 158, 'dừng', {z: 12, c: 'd', o: o1}) : '')
          + L(254, B, 396, B, 'd', {w: 1.5, o: o2})
          + T(287, 22, 'xác suất', {z: 12, c: 'd', o: o2}) + T(287, 36, 'cả câu', {z: 12, c: 'd', o: o2}) + T(363, 22, 'trung bình', {z: 12, c: 'd', o: o3}) + T(363, 36, 'mỗi token', {z: 12, c: 'd', o: o3})
          + (o2 ? bar(262, .5, 'b', o2, true) + bar(290, pW, 'o', o2, false) + T(273, 232, 'L', {z: 13, c: 'b', w: 700}) + T(301, 232, 'W', {z: 13, c: 'o', w: 700}) : '')
          + (o3 ? bar(338, .5, 'b', o3, !flip) + bar(366, gW, 'o', o3, flip) + T(349, 232, 'L', {z: 13, c: 'b', w: 700}) + T(377, 232, 'W', {z: 13, c: 'o', w: 700}) : '');
      }
    };
  }
};

/* GR2: bốn loại nhóm hai câu. Diện tích là xác suất, con số trong ô là phần A nhận. */
SCENE.gr2pair = {
  t: 'Một nhóm hai câu: khi nào nó nói ngược?',
  q: 'Bước A tốt hơn bước B. Mỗi nhóm lấy một câu qua A, một câu qua B, rồi trừ trung bình nhóm. Có nhóm nào chê A mà khen B không?',
  a: v => { const c = SCENE.gr2pair.calc(v); return c.d >= 1 ? 'Không. Ở đây A luôn về đích còn B luôn trượt, nên nhóm nào cũng khen A.' : c.d <= 0 ? 'Có, và nhiều ngang với nhóm khen A, vì ở đây A với B tốt như nhau. Trung bình lại, không bên nào được gì.' : `Có: khi A trượt mà B gặp may, chiếm $${NM(c.lose)}$ số nhóm. Nhưng gom mọi nhóm lại, A vẫn nhận trung bình $+${NM(c.mean)}$, đúng bằng advantage thật.`; },
  ctl: [['d', 'Tỉ lệ đúng của A và B', [['0.6', '0,8 và 0,2'], ['0.2', '0,6 và 0,4'], ['0', '0,5 và 0,5']]]],
  calc(v) {
    const d = +v.d, qA = .5 + d / 2, qB = .5 - d / 2, win = qA * (1 - qB), lose = (1 - qA) * qB, r = rng(4), pts = seq(50, () => [r(), r()]);
    const kind = ([x, y]) => (x < qA ? 1 : 0) - (y >= 1 - qB ? 1 : 0), n = pts.filter(p => kind(p) < 0).length;
    return {d, qA, qB, win, lose, mean: (win - lose) / 2, pts, kind, n};
  },
  make(v) {
    const c = SCENE.gr2pair.calc(v), {d, qA, qB, win, lose, mean, pts, kind, n} = c, X0 = 62, Y0 = 26, S = 186, xs = X0 + S * qA, ys = Y0 + S * qB;
    return {
      caps: [`Tại chỗ rẽ, đi A thì về đích với xác suất $${NM(qA)}$, đi B thì $${NM(qB)}$. Mỗi nhóm gồm một câu qua A và một câu qua B.`,
        `Câu qua A đúng ${pc(qA)} số lần. Chia mọi nhóm làm hai phần theo đúng tỉ lệ ấy.`,
        `Câu qua B đúng ${pc(qB)} số lần, không dính gì tới câu kia. Chia tiếp theo chiều thứ hai, ta có bốn loại nhóm.`,
        'Trừ trung bình nhóm: A đúng, B trượt thì A nhận $+0{,}5$. A trượt, B đúng thì A nhận $-0{,}5$. Hai câu cùng điểm thì không câu nào được đẩy.',
        `Thả 50 nhóm (minh họa): ${n} nhóm rơi vào ô nói ngược. Ô ấy chiếm $${NM(1 - qA)}\\times${NM(qB)}=${NM(lose)}$` + (lose > 0 ? `, tức khoảng ${N(1 / lose, 0)} nhóm gặp một.` : ', tức không bao giờ gặp.'),
        `Trung bình mọi nhóm, A nhận $${NM(win)}\\times0{,}5-${NM(lose)}\\times0{,}5=${NM(mean)}$` + (d > 0 ? ', đúng bằng advantage thật của A.' : ': A với B như nhau nên không có gì để học.')],
      draw(s) {
        const o1 = s(1), o2 = s(2), o3 = s(3), o4 = s(4), o5 = s(5), tile = (x, y, w, h, col, o) => w > .5 && h > .5 ? R(x, y, w, h, col, {r: 2, o}) : '';
        const lab = (x, y, w, h, t, col) => w > 34 && h > 20 ? T(x + w / 2, y + h / 2 + 5, t, {w: 700, c: col, o: o3}) : '';
        return R(X0, Y0, S, S, 's3', {r: 2})
          + tile(X0, ys, xs - X0, Y0 + S - ys, 'g', .55 * o3) + tile(xs, Y0, X0 + S - xs, ys - Y0, 'r', .6 * o3)
          + (o1 && d < 1 ? L(xs, Y0, xs, Y0 + S * o1, 't', {w: 2}) : '') + (o2 && d < 1 ? L(X0, ys, X0 + S * o2, ys, 't', {w: 2}) : '')
          + lab(X0, ys, xs - X0, Y0 + S - ys, '+0,5', 't') + lab(xs, Y0, X0 + S - xs, ys - Y0, '−0,5', 't') + lab(X0, Y0, xs - X0, ys - Y0, '0', 'd') + lab(xs, ys, X0 + S - xs, Y0 + S - ys, '0', 'd')
          + (o4 ? pts.map((p, i) => { const g = clamp(o4 * 50 - i, 0, 1), k = kind(p); return g ? C(X0 + S * p[0], Y0 + S * (1 - p[1]), 3.2 * g, k > 0 ? 'g' : k < 0 ? 'r' : 'd') : ''; }).join('') : '')
          + (o1 ? T((X0 + xs) / 2, Y0 + S + 16, 'A đúng', {z: 12, c: 'd', o: o1}) + (X0 + S - xs > 30 ? T((xs + X0 + S) / 2, Y0 + S + 16, 'A trượt', {z: 12, c: 'd', o: o1}) : '') : T(X0 + S / 2, Y0 + S + 16, 'mọi nhóm hai câu', {z: 12, c: 'd'}))
          + (o2 ? (ys - Y0 > 16 ? T(X0 - 6, (Y0 + ys) / 2 + 4, 'B đúng', {z: 12, c: 'd', a: 'end', o: o2}) : '') + T(X0 - 6, (ys + Y0 + S) / 2 + 4, 'B trượt', {z: 12, c: 'd', a: 'end', o: o2}) : '')
          + T(326, 44, 'phần A nhận', {z: 13, c: 'd', o: o3}) + T(326, 62, 'ghi trong từng ô', {z: 12, c: 'd', o: o3})
          + T(326, 108, 'nhóm nói ngược', {z: 13, c: 'd', o: o4}) + T(326, 132, `${n} trên 50`, {z: 17, w: 700, c: 'r', o: o4})
          + T(326, 178, 'trung bình của A', {z: 13, c: 'd', o: o5}) + T(326, 204, (mean > 0 ? '+' : '') + N(mean), {z: 20, w: 700, c: 'g', o: o5});
      }
    };
  }
};

/* KD5: mọi phân phối trên A, B, C là một tam giác; họ student chỉ là một đoạn trong đó. */
SCENE.kd5floor = {
  t: 'Cái sàn của một student bị trói tay',
  q: 'Teacher muốn $[0{,}8;\\,0{,}1;\\,0{,}1]$. Student chỉ có một núm vặn và luôn cho A với B cùng một xác suất. Có dữ liệu vô hạn và optimizer lý tưởng, loss có về $0$ không?',
  a: v => { const c = SCENE.kd5floor.calc(v), b = c.best.map(x => NM(x, 4)).join(';\\,'); return c.floor > 1e-6 ? `Không. Student tốt nhất là $[${b}]$ và ${c.fw ? 'forward' : 'reverse'} KL dừng ở $${NM(c.floor, 3)}$ nat. Đó là sàn do họ student tạo ra, optimizer không có lỗi gì.` : 'Có. Teacher này chia đều A và B nên nằm ngay trong họ student, và loss về được $0$.'; },
  ctl: [['m', 'Chiều KL', [['f', 'forward'], ['r', 'reverse']]], ['a', 'Teacher cho A', [['0.8', '0,8'], ['0.6', '0,6'], ['0.45', '0,45']]]],
  calc(v) {
    const a = +v.a, q = [a, .9 - a, .1], fw = v.m !== 'r', Pu = u => [u / 2, u / 2, 1 - u], kl = (x, y) => sum(x.map((z, i) => z > 0 ? z * Math.log(z / y[i]) : 0));
    const loss = u => fw ? kl(q, Pu(u)) : kl(Pu(u), q), g = Math.sqrt(a * (.9 - a)), us = fw ? .9 : 2 * g / (2 * g + .1), floor = Math.max(0, loss(us)), gap = u => fw ? kl(Pu(us), Pu(u)) : kl(Pu(u), Pu(us));
    const klTo = p => fw ? kl(q, p) : kl(p, q), on = floor > 1e-6;
    const caps = [`Mỗi điểm trong tam giác là một cách chia xác suất cho A, B, C. Teacher đứng ở $q=[${NM(a)};\\,${NM(.9 - a)};\\,0{,}1]$.`,
      'Student chỉ có một núm $u$: $p(u)=[u/2;\\,u/2;\\,1-u]$. Mọi student có thể có nằm trên một đoạn thẳng, từ góc C tới giữa cạnh AB.',
      `Loss là ${fw ? 'forward KL, $\\mathrm{KL}(q\\,\\|\\,p)$' : 'reverse KL, $\\mathrm{KL}(p\\,\\|\\,q)$'}. Trong cả tam giác, nó chỉ bằng $0$ ở đúng chỗ teacher đứng.`,
      `Student đi dọc đoạn của mình tới chỗ thấp nhất: $u=${NM(us, 4)}$, tức $[${Pu(us).map(x => NM(x, 4)).join(';\\,')}]$. ` + (!on ? 'Đó cũng chính là teacher.' : fw ? 'Nó giữ đúng tổng $0{,}9$ của A và B rồi chia đều.' : 'Nó rút bớt một phần của A và B sang C.'),
      on ? `Loss ở đó còn $${NM(floor, 3)}$ nat. Thêm dữ liệu hay đổi optimizer cũng không xuống được dưới sàn này.` : 'Teacher này chia đều A và B nên nằm ngay trên đoạn của student. Loss về $0$, không có sàn.',
      `Tại một chỗ khác, $u=0{,}6$, loss là $${NM(loss(.6), 3)}=${NM(floor, 3)}+${NM(gap(.6), 3)}$: sàn do không vẽ được, cộng thêm phần do chưa tối ưu xong.`];
    return {a, q, fw, Pu, kl, loss, klTo, us, best: Pu(us), floor, gap, caps};
  },
  make(v) {
    const c = SCENE.kd5floor.calc(v), {q, loss, us, best, floor, fw} = c, A = [26, 226], B = [206, 226], Cc = [116, 70], at = p => [p[0] * A[0] + p[1] * B[0] + p[2] * Cc[0], p[0] * A[1] + p[1] * B[1] + p[2] * Cc[1]];
    const X = u => 248 + (u - .3) / .7 * 136, Y = z => 214 - Math.min(z, 1.25) * 136, Q = at(q), F = at(best), far = Math.abs(Q[0] - F[0]) > 30;
    return {
      caps: c.caps,
      draw(s) {
        const o1 = s(1), o2 = s(2), o3 = ease(s(3)), o4 = s(4), o5 = s(5), u = mix(mix(.35, us, o3), .6, ease(o5)), now = at(c.Pu(u));
        return P([A, B, Cc], 'd', {z: 1, f: 's3', w: 1.5}) + T(A[0] - 2, 243, 'A', {w: 700}) + T(B[0] + 2, 243, 'B', {w: 700}) + T(Cc[0], 62, 'C', {w: 700})
          + (o1 ? L(Cc[0], Cc[1], Cc[0], mix(Cc[1], 226, o1), 'b', {w: 3}) + T(Cc[0] + 9, 179, 'họ student', {a: 'start', z: 12, c: 'b', o: o1}) : '')
          + (o4 && far ? L(Q[0], Q[1], F[0], F[1], 'r', {w: 2, da: '4 3', o: o4}) : '')
          + C(Q[0], Q[1], 7, 'o') + T(Q[0], Q[1] - 12, 'teacher', {z: 12, c: 'o', w: 700})
          + (o3 || o1 === 1 ? C(now[0], now[1], 6, 'r') : '') + (o3 === 1 ? C(F[0], F[1], 4, 't') : '')
          + axes(248, 44, 140, 170, '', 'loss dọc đoạn student') + T(248, 232, 'u = 0,3', {z: 12, c: 'd', a: 'start'}) + T(388, 232, '1', {z: 12, c: 'd', a: 'end'})
          + (o2 ? P(curve(loss, .3, mix(.3, .985, o2), X, Y), 'b') : '')
          + (o3 ? C(X(u), Y(loss(u)), 6, 'r') : '')
          + (o4 ? L(248, Y(floor), 388, Y(floor), 'r', {w: 1.5, da: '5 4', o: o4}) + T(386, Y(floor) + 17, 'sàn ' + N(floor, 3), {z: 13, w: 700, c: 'r', a: 'end', o: o4}) : '')
          + (o5 ? L(X(.6), Y(floor), X(.6), Y(loss(.6)), 'o', {w: 5, o: o5}) + L(X(.6), 214, X(.6), Y(floor), 'r', {w: 5, o: o5}) + T(X(.6) - 8, (Y(loss(.6)) + Y(floor)) / 2 + 4, '+' + N(c.gap(.6), 3), {z: 12, w: 700, c: 'o', a: 'end', o: o5}) : '');
      }
    };
  }
};

/* OD1: hai núm của student là mặt sàn. Gradient cả câu có thêm phần né, gradient tại chỗ thì không. */
SCENE.od1dodge = {
  t: 'Sửa chỗ sai, hay né chỗ sai?',
  q: 'Ở ngã rẽ đầu, student chia A và B đúng $1/2$ như teacher. Gradient có bảo nó đổi tỉ lệ ấy không?',
  a: v => { const c = SCENE.od1dodge.calc(v); return !c.full ? 'Không. Giữ tiền tố cố định thì núm ở gốc chỉ nhìn sai lệch của chính gốc, mà gốc đã khớp. Cách này chỉ sửa, không né.' : c.tie ? 'Gần như không. Hai nhánh đang sai ngang nhau, né sang bên nào cũng vậy nên phần đường đi biến mất.' : c.DA < c.DB0 ? `Có: rẽ vào A nhiều hơn. Nhánh B đang sai còn nhánh A thì ${c.DA > 1e-9 ? 'sai ít hơn' : 'không'}, nên né B làm KL cả câu giảm ngay. Đạo hàm theo $a$ là $${NM(c.g0[0], 4)}$.` : `Có: rẽ vào B nhiều hơn. Lần này nhánh A sai nặng hơn nhánh B, nên gradient bảo né A. Đạo hàm theo $a$ là $+${NM(c.g0[0], 4)}$.`; },
  ctl: [['m', 'Cách tính gradient', [['full', 'KL của cả câu'], ['local', 'giữ tiền tố cố định']]], ['b', 'Nhánh A chọn X', [['0.5', 'β = 0,5: đã khớp'], ['0.82', 'β = 0,82'], ['0.95', 'β = 0,95']]]],
  calc(v, start = [.5, .5]) {
    const be = +v.b, full = v.m !== 'local', kb = (x, y) => x * Math.log(x / y) + (1 - x) * Math.log((1 - x) / (1 - y)), lg = x => Math.log(x / (1 - x));
    const DA = kb(be, .5), DB = g => kb(g, .8), D = (al, g) => kb(al, .5) + al * DA + (1 - al) * DB(g);
    const grad = (al, g, f) => [al * (1 - al) * (lg(al) + (f ? DA - DB(g) : 0)), (1 - al) * g * (1 - g) * (lg(g) - Math.log(4))];
    const walk = f => { let a = lg(start[0]), cc = lg(start[1]); const p = [[...start]]; for (let i = 0; i < 80; i++) { const [ga, gc] = grad(sig(a), sig(cc), f); a -= ga; cc -= gc; p.push([sig(a), sig(cc)]); } return p; };
    const way = walk(full), other = walk(!full), g0 = grad(start[0], start[1], full), DB0 = DB(start[1]), far = way.reduce((m, p) => Math.abs(p[0] - start[0]) > Math.abs(m - start[0]) ? p[0] : m, start[0]), end = way.at(-1);
    const tie = Math.abs(DA - DB0) < .004, D0 = D(...start), moved = Math.abs(far - start[0]) > .004, back = Math.abs(end[0] - .5) < .004, was = Math.abs(start[0] - .5) < .004, pt = q => `(${NM(q[0], 3)};\\,${NM(q[1], 3)})`;
    const caps = [`Hai núm của student: $\\alpha$ là xác suất rẽ vào A, $\\gamma$ là xác suất chọn X sau khi rẽ B. Nó đang ở $${pt(start)}$, còn teacher muốn $(0{,}5;\\,0{,}8)$.`,
      `KL của cả câu tại đây là $${NM(D0, 3)}$ nat` + (DA > 1e-9 ? `: nhánh A sai $${NM(DA, 3)}$, nhánh B sai $${NM(DB0, 3)}$, mỗi nhánh nhân với tần suất student ghé nó. Trong hình này núm của nhánh A được giữ nguyên.` : was ? ', tất cả đến từ nhánh B, nơi student ghé một nửa số lần.' : ', gồm phần lệch ở gốc và phần của nhánh B.'),
      full ? `Gradient của KL cả câu có hai phần. Phần sửa: tăng $\\gamma$, đạo hàm $${NM(g0[1], 4)}$. Phần ở gốc: ${Math.abs(g0[0]) < .002 ? 'gần như bằng $0$' + (tie ? ', vì hai nhánh sai ngang nhau.' : '.') : `đạo hàm $${NM(g0[0], 4)}$, tức rẽ vào ${g0[0] < 0 ? 'A' : 'B'} nhiều hơn` + (was ? ' để né nhánh kia, dù gốc đang khớp.' : '.')}` : `Giữ tiền tố cố định thì núm ở gốc chỉ nhìn sai lệch của chính gốc: đạo hàm $${NM(g0[0], 4)}$` + (was ? ', vì gốc đã khớp teacher' : '') + `. Phần sửa vẫn bảo tăng $\\gamma$, đạo hàm $${NM(g0[1], 4)}$.`,
      `Đi 8 bước (learning rate 1, minh họa): $\\alpha=${NM(way[8][0], 3)}$, $\\gamma=${NM(way[8][1], 3)}$, KL còn $${NM(D(...way[8]), 3)}$.`,
      `Sau 80 bước: $\\alpha=${NM(end[0], 3)}$, $\\gamma=${NM(end[1], 3)}$, KL còn $${NM(D(...end), 3)}$. ` + (!full ? (was ? '$\\alpha$ không rời $0{,}5$: cách này chỉ sửa, không né.' : 'Núm ở gốc chỉ lo khớp tỉ lệ $1/2$ của teacher, không né nhánh nào.') : !back ? `$\\alpha$ dừng hẳn ở $${NM(end[0], 3)}$: nhánh A còn sai nên student né nó mãi, lệch khỏi tỉ lệ $1/2$ của teacher.` : moved && was ? `Dọc đường $\\alpha$ từng tới $${NM(far, 3)}$ rồi mới quay về $0{,}5$: đó là đoạn né.` : 'Cuối cùng gốc vẫn về tỉ lệ $1/2$ của teacher.')];
    return {be, full, DA, DB, DB0, D, grad, way, other, g0, far, end, start, tie, caps};
  },
  make(v) {
    const c = SCENE.od1dodge.calc(v), {full, D, way, other, g0} = c, X = a => 44 + (a - .34) / .32 * 200, Y = g => 222 - (g - .42) / .46 * 194, at = p => [X(clamp(p[0], .34, .66)), Y(clamp(p[1], .42, .88))];
    return {
      caps: c.caps,
      draw(s) {
        const o1 = s(1), o2 = s(2), n = mix(0, 8, s(3)) + mix(0, 72, s(4)), k = Math.floor(n), q = way[k + 1] ? way[k].map((z, i) => mix(z, way[k + 1][i], n - k)) : way[k], tr = [...way.slice(0, k + 1), q].map(at), now = at(q), S = at(c.start), sc = 420;
        return axes(44, 28, 200, 194, 'α: rẽ vào A', 'γ: chọn X sau B') + L(X(.5), 28, X(.5), 222, 'l', {w: 1, da: '3 4'})
          + C(X(.5), Y(.8), 8, 's2', {s: 'g'}) + T(X(.5) + 13, Y(.8) + 4, 'teacher', {a: 'start', z: 12, c: 'g'})
          + (s(4) === 1 ? P(other.map(at), 'd', {w: 1.5, da: '3 3', o: .8}) : '')
          + (n > 0 ? P(tr, 'p', {w: 2.5}) : '')
          + (o2 && !s(3) ? L(S[0], S[1], S[0], S[1] + g0[1] * sc * o2, 'g', {ar: 1, w: 3}) + (full && Math.abs(g0[0]) > .002 ? L(S[0], S[1], S[0] - g0[0] * sc * 2.2 * o2, S[1], 'o', {ar: 1, w: 3}) + T(S[0] - g0[0] * sc * 2.2 - Math.sign(g0[0]) * 6, S[1] + 18, 'né', {z: 13, w: 700, c: 'o', a: g0[0] < 0 ? 'start' : 'end', o: o2}) : '') + T(S[0] - 8, S[1] + g0[1] * sc / 2, 'sửa', {z: 13, w: 700, c: 'g', a: 'end', o: o2}) : '')
          + C(now[0], now[1], 7, 'p')
          + T(326, 50, 'KL của cả câu', {z: 13, c: 'd', o: o1}) + T(326, 76, N(D(...q), 3), {z: 20, w: 700, c: 'b', o: o1})
          + T(326, 124, 'xác suất rẽ vào A', {z: 13, c: 'd'}) + T(326, 150, N(q[0], 3), {z: 20, w: 700, c: Math.abs(q[0] - .5) > .004 ? 'o' : 't'})
          + T(326, 198, 'chọn X sau B', {z: 13, c: 'd'}) + T(326, 224, N(q[1], 3), {z: 20, w: 700, c: 'g'});
      }
    };
  }
};

/* KL1: mỗi điểm là một cặp xác suất của cùng một sự kiện. Vùng còn được phép là nơi KL hai ngả không quá trần. */
SCENE.kl1bound = {
  t: 'KL nhỏ giữ một sự kiện chặt tới đâu?',
  q: 'Đã biết KL đầy đủ không quá $0{,}02$ nat. Sự kiện nào có thể tăng xác suất lên nhiều lần hơn: sự kiện xảy ra một nửa số lần, hay sự kiện chỉ xảy ra $1\\%$?',
  a: v => { const c = SCENE.kl1bound.calc(v), r = SCENE.kl1bound.calc({...v, b: '0.01'}), h = SCENE.kl1bound.calc({...v, b: '0.5'}); return `Sự kiện hiếm. Với trần $${NM(c.de, 3)}$ nat, xác suất $1\\%$ có thể lên $${NM(100 * r.hi, 1)}\\%$, gấp $${NM(r.ratio, 1)}$ lần, còn xác suất $50\\%$ chỉ lên tới $${NM(100 * h.hi, 0)}\\%$. KL là một trung bình nên chuyện hiếm đổi dữ dội cũng chỉ nhích nó một chút.`; },
  ctl: [['b', 'Xác suất của sự kiện dưới q', [['0.5', 'b = 0,5'], ['0.1', 'b = 0,1'], ['0.01', 'b = 0,01']]], ['d', 'Trần của KL', [['0.02', 'δ = 0,02'], ['0.08', 'δ = 0,08'], ['0.005', 'δ = 0,005']]]],
  calc(v) {
    const b = +v.b, de = +v.d, d2 = (a, x) => (a > 0 ? a * Math.log(a / x) : 0) + (a < 1 ? (1 - a) * Math.log((1 - a) / (1 - x)) : 0);
    const top = x => { let l = x, h = 1; for (let i = 0; i < 40; i++) { const m = (l + h) / 2; d2(m, x) <= de ? l = m : h = m; } return l; }, bot = x => { let l = 0, h = x; for (let i = 0; i < 40; i++) { const m = (l + h) / 2; d2(m, x) <= de ? h = m : l = m; } return h < 1e-6 ? 0 : h; };
    const hi = top(b), lo = bot(b), pin = Math.sqrt(de / 2), ratio = hi / b;
    const caps = ['Mỗi điểm là một cặp số: $b=q(A)$ và $a=p(A)$, xác suất của cùng một sự kiện dưới hai mô hình. Trên đường chéo, hai bên bằng nhau.',
      'KL hai ngả $d(a\\Vert b)$ bằng $0$ trên đường chéo và lớn dần khi $a$ rời xa $b$. Càng gần hai mép, nó lớn càng nhanh.',
      `KL hai ngả không vượt KL đầy đủ, mà KL đầy đủ không quá $\\delta=${NM(de, 3)}$. Vậy mọi cặp có $d(a\\Vert b)>${NM(de, 3)}$ đều bị loại, chỉ còn một dải quanh đường chéo.`,
      `Cắt dải ấy tại $b=${NM(b)}$: $a$ chỉ có thể nằm từ $${NM(lo, 3)}$ tới $${NM(hi, 3)}$.`,
      `Pinsker cho nhanh một cận thẳng: $|a-b|\\le\\sqrt{\\delta/2}=${NM(pin, 3)}$, tức $a\\le${NM(Math.min(1, b + pin), 3)}$. ` + (b + pin - hi > .02 ? 'Ở chỗ này nó rộng hơn hẳn phần thật sự còn được phép.' : 'Ở giữa bảng nó gần như khít với dải.'),
      `Tính theo số lần: $a$ có thể bằng $${NM(ratio, 2)}$ lần $b$. ` + (ratio > 2 ? 'Độ lệch tuyệt đối rất nhỏ, nhưng sự kiện đã xảy ra nhiều gấp mấy lần.' : 'Thử một sự kiện hiếm hơn xem số lần này đi tới đâu.')];
    return {b, de, d2, top, bot, hi, lo, pin, ratio, caps};
  },
  make(v) {
    const c = SCENE.kl1bound.calc(v), {b, hi, lo, pin, ratio, top, bot} = c, X0 = 50, Y0 = 24, S = 196, X = x => X0 + S * x, Y = a => Y0 + S * (1 - a), G = seq(61, i => .002 + .996 * i / 60);
    const band = (f, g) => [...G.map(x => [X(x), Y(f(x))]), ...G.slice().reverse().map(x => [X(x), Y(g(x))])], lake = band(top, bot);
    const lv = de => { const d = SCENE.kl1bound.calc({b: '0.5', d: String(de)}); return [d.top, d.bot]; }, rings = [.005, .02, .08, .2].map(lv);
    return {
      caps: c.caps,
      draw(s) {
        const o1 = s(1), o2 = s(2), o3 = s(3), o4 = s(4), o5 = s(5), e = Math.min(1, 1 / Math.max(ratio, 1e-9)), cut = (x, y) => [X(clamp(x, 0, 1)), Y(clamp(y, 0, 1))];
        return R(X0, Y0, S, S, 's3', {r: 2}) + T(X0 + S, Y0 + S + 17, 'b = q(A)', {z: 12, c: 'd', a: 'end'}) + T(X0 - 4, Y0 + 10, 'a', {z: 13, c: 'd', a: 'end'}) + T(X0, Y0 + S + 17, '0', {z: 12, c: 'd'}) + T(X0 - 8, Y0 + S + 3, '0', {z: 12, c: 'd'})
          + (o1 ? rings.map(([f, g], i) => P(G.map(x => [X(x), Y(f(x))]), 'd', {w: 1, o: .5 * o1 * (1 - o2 * .6)}) + P(G.map(x => [X(x), Y(g(x))]), 'd', {w: 1, o: .5 * o1 * (1 - o2 * .6)})).join('') : '')
          + (o2 ? P(lake, 'b', {z: 1, f: 'b', w: 1, o: .45 * o2}) : '') + L(X(0), Y(0), X(1), Y(1), 't', {w: 1.5})
          + (o4 ? L(...cut(0, pin), ...cut(1 - pin, 1), 'o', {w: 1.5, da: '5 4', o: o4}) + L(...cut(pin, 0), ...cut(1, 1 - pin), 'o', {w: 1.5, da: '5 4', o: o4}) : '')
          + (o5 ? L(X(0), Y(0), X(e), Y(Math.min(1, ratio)), 'r', {w: 2, o: o5}) : '')
          + (o3 ? L(X(b), Y0 + S, X(b), Y0, 'd', {w: 1, da: '2 3', o: o3}) + L(X(b), Y(lo), X(b), Y(mix(lo, hi, o3)), 'g', {w: 5}) : '')
          + T(326, 44, 'a có thể nằm', {z: 13, c: 'd', o: o3}) + T(326, 70, `${N(lo, 3)} tới ${N(hi, 3)}`, {z: 16, w: 700, c: 'g', o: o3})
          + T(326, 112, 'Pinsker cho tới', {z: 13, c: 'd', o: o4}) + T(326, 138, N(Math.min(1, b + pin), 3), {z: 16, w: 700, c: 'o', o: o4})
          + T(326, 180, 'so với b', {z: 13, c: 'd', o: o5}) + T(326, 208, `gấp ${N(ratio, 2)} lần`, {z: 17, w: 700, c: 'r', o: o5});
      }
    };
  }
};

/* KL2: quanh policy đang đứng, ngân sách KL vẽ ra một vòng. Điểm cao nhất của vòng không nằm trên hướng gradient thường. */
SCENE.kl2step = {
  t: 'Cùng ngân sách KL, đi hướng nào?',
  q: 'Token được thưởng cao nhất lại là token hiếm nhất. Với cùng một ngân sách KL, đi thẳng theo gradient thường của reward có phải bước tăng reward nhiều nhất không?',
  a: v => { const c = SCENE.kl2step.calc(v); return c.same ? 'Phải. Ở đây ba token đều nhau nên mọi hướng đắt như nhau, và natural gradient trùng với gradient thường.' : `Không. Gradient thường dồn thẳng sang token hiếm, nơi mỗi chút dịch đều đắt, nên chỉ tăng được $${NM(c.gE, 3)}$. Natural gradient dịch các token hay gặp nhiều hơn và tăng $${NM(c.gN, 3)}$ với cùng ngân sách.`; },
  ctl: [['p', 'Policy đang đứng', [['skew', '[0,6; 0,35; 0,05]'], ['even', 'đều nhau']]], ['d', 'Ngân sách KL', [['0.02', 'δ = 0,02'], ['0.01', 'δ = 0,01'], ['0.005', 'δ = 0,005']]]],
  calc(v) {
    const p = v.p === 'even' ? [1 / 3, 1 / 3, 1 / 3] : [.6, .35, .05], r = [0, .5, 1], de = +v.d, rb = sum(p.map((x, i) => x * r[i])), dot = (x, y) => sum(x.map((z, i) => z * y[i]));
    const cost = d => sum(d.map((z, i) => z * z / p[i])) / 2, reach = d => { const t = Math.sqrt(de / cost(d)); return d.map(z => z * t); }, kl = q => sum(p.map((x, i) => x * Math.log(x / q[i])));
    const dE = reach(r.map(x => x - sum(r) / 3)), dN = reach(p.map((x, i) => x * (r[i] - rb))), gE = dot(dE, r), gN = dot(dN, r), add = d => p.map((x, i) => x + d[i]);
    const E1 = [-1, 1, 0].map(x => x / Math.SQRT2), E2 = [-1, -1, 2].map(x => x / Math.sqrt(6)), ring = th => reach(E1.map((x, i) => x * Math.cos(th) + E2[i] * Math.sin(th))), same = v.p === 'even';
    const f = d => d.map(x => (x < 0 ? '−' : '+') + NM(Math.abs(x), 3)).join(';\\,');
    const caps = [`Ba token A, B, C có reward $0$; $0{,}5$; $1$. Policy đang ở $p=[${p.map(x => NM(x)).join(';\\,')}]$` + (same ? ', ba token nhiều như nhau.' : ': token được thưởng cao nhất lại hiếm nhất.'),
      'Gradient thường của reward chỉ một hướng: rút bớt A, dồn sang C, giữ nguyên B. Nó không hỏi token nào hiếm, token nào hay gặp.',
      `Ngân sách $\\delta=${NM(de, 3)}$ nat vẽ ra một vòng quanh $p$: mọi điểm trên vòng tốn cùng một lượng $\\tfrac12\\sum_i\\Delta_i^2/p_i$. ` + (same ? 'Ba token đều nhau nên vòng tròn đều.' : 'Dịch token hiếm thì đắt, nên vòng bẹp theo hướng của C.'),
      `Đi theo gradient thường tới khi chạm vòng: $\\Delta=[${f(dE)}]$, reward tăng $${NM(gE, 3)}$.`,
      same ? `Điểm cao nhất của vòng nằm đúng chỗ ấy: natural gradient trùng với gradient thường, reward tăng $${NM(gN, 3)}$.` : `Điểm cao nhất của vòng nằm chỗ khác: $\\Delta_i\\propto p_i(r_i-\\bar r)$, tức $[${f(dN)}]$. Đó là natural gradient, và reward tăng $${NM(gN, 3)}$.`,
      `Vòng này tính bằng công thức gần đúng. KL thật của bước natural là $${NM(kl(add(dN)), 4)}$` + (same ? `, gần với $${NM(de, 3)}$ đã định.` : `, của bước theo gradient thường là $${NM(kl(add(dE)), 4)}$: lệch khỏi $${NM(de, 3)}$ nhiều hơn, vì token hiếm đã dịch gần bằng chính nó.`)];
    return {p, r, de, rb, dE, dN, gE, gN, add, ring, kl, same, caps, dot, J: q => dot(q, r)};
  },
  make(v) {
    const c = SCENE.kl2step.calc(v), {p, dE, dN, gE, gN, ring, add, same} = c, pos = q => [-2 * q[0] + 2 * q[1], 3.464 * q[2]], p0 = pos(p), Z = 230, cx = 138, cy = same ? 132 : 150;
    const at = q => { const z = pos(q); return [cx + (z[0] - p0[0]) * Z, cy - (z[1] - p0[1]) * Z]; }, loop = seq(73, i => at(add(ring(i / 72 * 2 * Math.PI)))), E = at(add(dE)), Nn = at(add(dN)), O = at(p);
    const dir = [E[0] - O[0], E[1] - O[1]], dl = Math.hypot(...dir), ud = dir.map(x => x / dl), per = [-ud[1], ud[0]], lines = [-1.2, -.4, .4, 1.2, 2].map(k => { const m = [O[0] + ud[0] * dl * k, O[1] + ud[1] * dl * k]; return [[m[0] - per[0] * 300, m[1] - per[1] * 300], [m[0] + per[0] * 300, m[1] + per[1] * 300]]; });
    const edge = at([.5, .5, 0])[1], clip = (a, b) => { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]]; for (const [pp, qq] of [[-d[0], a[0] - 14], [d[0], 264 - a[0]], [-d[1], a[1] - 20], [d[1], 246 - a[1]]]) { if (Math.abs(pp) < 1e-9) { if (qq < 0) return null; continue; } const r = qq / pp; if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); } return t0 < t1 ? [[a[0] + d[0] * t0, a[1] + d[1] * t0], [a[0] + d[0] * t1, a[1] + d[1] * t1]] : null; };
    return {
      caps: c.caps,
      draw(s) {
        const o1 = s(1), o2 = s(2), o3 = ease(s(3)), o4 = ease(s(4)), o5 = s(5), tip = (a, u) => [mix(O[0], a[0], u), mix(O[1], a[1], u)];
        return R(14, 20, 250, 226, 's3', {r: 4})
          + lines.map(l => { const q = clip(l[0], l[1]); return q ? L(q[0][0], q[0][1], q[1][0], q[1][1], 'l', {w: 1}) : ''; }).join('') + (edge < 246 ? L(14, edge, 264, edge, 'd', {w: 2}) : '')
          + (o2 ? P(loop.slice(0, Math.max(2, Math.round(72 * o2) + 1)), 'b', {w: 2.5}) : '')
          + (edge < 236 ? T(20, edge + 13, 'cạnh AB: C bằng 0', {z: 12, c: 'd', a: 'start'}) : '') + T(258, 34, 'reward cao dần', {z: 12, c: 'd', a: 'end'})
          + (o1 ? L(O[0], O[1], ...tip(E, s(3) ? Math.max(.45, o3) : .45 * o1), 'o', {ar: 1, w: 3}) : '')
          + (o4 && !same ? L(O[0], O[1], ...tip(Nn, o4), 'g', {ar: 1, w: 3}) : '')
          + C(O[0], O[1], 6, 't') + T(O[0] - 10, O[1] + 5, 'p', {z: 14, w: 700, a: 'end'})
          + T(332, 46, 'gradient thường', {z: 13, c: 'o', o: o3}) + T(332, 72, '+' + N(gE, 3), {z: 20, w: 700, c: 'o', o: o3})
          + T(332, 116, 'natural gradient', {z: 13, c: 'g', o: o4}) + T(332, 142, '+' + N(gN, 3), {z: 20, w: 700, c: 'g', o: o4})
          + T(332, 186, 'KL thật của hai bước', {z: 12, c: 'd', o: o5}) + T(332, 210, N(c.kl(add(dE)), 4), {z: 15, w: 700, c: 'o', o: o5}) + T(332, 232, N(c.kl(add(dN)), 4), {z: 15, w: 700, c: 'g', o: o5});
      }
    };
  }
};

/* TM2: cùng một lượng nước, đáy cốc là mẫu số, mực nước là con số báo ra. */
SCENE.tm2glass = {
  t: 'Một ví dụ, bốn con số',
  q: 'Trung bình đúng theo đích là $1{,}4$. Lọc bằng dải $[0{,}5;\\,2]$ rồi tính theo ba cách quen thuộc có nhân tỉ số $k$. Có cách nào còn ra đúng $1{,}4$ không?',
  a: v => { const c = SCENE.tm2glass.calc(v); return c.all ? `Có, cả ba. Dải $[${NM(c.lo)};\\,2]$ giữ lại mọi kết quả nên không có gì bị bỏ. Chỉ cách quên $k$ vẫn sai, ra $2$.` : 'Không. Nhân $k$ với mặt nạ cho $0{,}8$. Chia tiếp cho phần đích được giữ thì ra $1$, chia cho tỉ lệ token được giữ thì ra $1{,}6$. Ba con số trả lời ba câu hỏi khác nhau.'; },
  ctl: [['lo', 'Dải giữ lại', [['0.5', '[0,5; 2]'], ['0.3', '[0,3; 2]']]]],
  calc(v) {
    const lo = +v.lo, b = [.5, .5], o = [.8, .2], f = [1, 3], k = [1.6, .4], M = k.map(x => x >= lo - 1e-9 && x <= 2 ? 1 : 0), S = g => sum(b.map((x, i) => g(i) * x));
    const data = S(i => f[i]), truth = S(i => k[i] * f[i]), km = S(i => k[i] * M[i] * f[i]), mo = S(i => M[i] * f[i]), cc = S(i => k[i] * M[i]), rate = S(i => M[i]), all = M[1] === 1;
    const caps = ['Dữ liệu rút từ $b=(\\tfrac12;\\,\\tfrac12)$: hai kết quả gặp nhiều như nhau, đóng góp của chúng là $f=(1;\\,3)$. Trung bình trên dữ liệu là $2$.',
      'Đích là $o=(0{,}8;\\,0{,}2)$ nên nhân tỉ số $k=o/b=(1{,}6;\\,0{,}4)$: kết quả đầu nặng thêm, kết quả sau nhẹ đi. Tổng là $0{,}8\\times1+0{,}2\\times3=1{,}4$, đúng trung bình theo đích.',
      all ? `Dải $[${NM(lo)};\\,2]$ giữ cả hai kết quả. Không gì bị bỏ, tổng vẫn là $1{,}4$.` : `Dải $[${NM(lo)};\\,2]$ bỏ kết quả có $k=0{,}4$. Tổng chỉ còn $0{,}8$: thiếu đúng phần $0{,}2\\times3=0{,}6$ vừa bị bỏ.`,
      all ? 'Nếu quên $k$ và chỉ nhân mặt nạ: $\\tfrac12\\times1+\\tfrac12\\times3=2$. Đó là trung bình theo dữ liệu, không phải theo đích.' : 'Nếu quên $k$ và chỉ nhân mặt nạ: $\\tfrac12\\times1=0{,}5$.',
      `Nhân đủ $k$ rồi chia cho phần đích được giữ, $c=${NM(cc)}$: được $${NM(km / cc)}$` + (all ? '.' : ', trung bình của đích trên riêng phần còn lại.'),
      `Chia cho tỉ lệ token được giữ, $${NM(rate)}$: được $${NM(km / rate)}$. ` + (all ? 'Ba cách có nhân $k$ đều ra $1{,}4$, chỉ cách quên $k$ ra $2$.' : 'Bốn con số $0{,}5$; $0{,}8$; $1$; $1{,}6$, và không số nào là $1{,}4$.')];
    /* Mỗi bước: bề sâu của hai khối (k hay 1), khối nào còn, đáy cốc và mực nước. */
    const steps = [{k: 0, m: 0, base: 1}, {k: 1, m: 0, base: 1}, {k: 1, m: 1, base: 1}, {k: 0, m: 1, base: 1}, {k: 1, m: 1, base: cc}, {k: 1, m: 1, base: rate}].map(z => { const vol = S(i => (z.k ? k[i] : 1) * (z.m ? M[i] : 1) * f[i]); return {...z, vol, level: vol / z.base}; });
    return {lo, b, o, f, k, M, data, truth, km, mo, cc, rate, all, caps, steps};
  },
  make(v) {
    const c = SCENE.tm2glass.calc(v), {f, k, M, steps} = c, B = 214, U = 46, W = 100;
    return {
      caps: c.caps,
      draw(s, kk) {
        const blend = g => steps.reduce((x, z, i) => i ? mix(x, g(z), ease(s(i))) : g(z), 0), dk = blend(z => z.k), dm = blend(z => z.m), base = blend(z => z.base), vol = blend(z => z.vol), level = vol / base;
        const wd = i => .5 * mix(1, k[i], dk) * W, keep = i => 1 - dm * (1 - M[i]), x0 = [34, 34 + 96], gx = 282, gw = base * 70;
        return L(20, B, 232, B, 'd', {w: 1.5})
          + seq(2, i => R(x0[i], B - f[i] * U, wd(i), f[i] * U, i ? 'p' : 'b', {r: 3, o: mix(.18, 1, keep(i))}) + T(x0[i] + wd(i) / 2, B - f[i] * U - 7, 'f = ' + f[i], {z: 13, w: 700, o: mix(.35, 1, keep(i))})
            + T(x0[i] + 40, B + 17, dk > .5 ? 'rộng ' + N(.5 * k[i]) : 'rộng 0,5', {z: 12, c: 'd'}) + (keep(i) < .5 ? T(x0[i] + 40, B + 33, 'bị bỏ', {z: 12, w: 700, c: 'r'}) : '')).join('')
          + T(126, 30, 'diện tích mỗi khối là phần nó góp', {z: 12, c: 'd'})
          + L(gx - 8, B, gx + 86, B, 'd', {w: 1.5}) + R(gx, B - 1.95 * U, gw, 1.95 * U, 's3', {r: 2, s: 'd', sw: 1}) + R(gx, B - level * U, gw, level * U, 'g', {r: 2, o: .8})
          + L(gx - 8, B - 1.4 * U, gx + 80, B - 1.4 * U, 't', {w: 1.5, da: '4 3'}) + T(gx + 84, B - 1.4 * U + 4, '1,4', {z: 12, a: 'start', c: 'd'})
          + T(gx + 38, 30, 'con số báo ra', {z: 12, c: 'd'}) + T(gx + 38, 52, N(level), {z: 20, w: 700, c: 'g'})
          + T(gx + 38, B + 17, 'chia cho ' + N(base), {z: 12, c: 'd'}) + T(gx + 38, B + 33, 'tổng ' + N(vol), {z: 12, c: 'd'});
      }
    };
  }
};
