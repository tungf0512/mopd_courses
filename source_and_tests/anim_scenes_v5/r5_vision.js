/* Ảnh vào Transformer: cắt ô thành token, loss hai chiều của CLIP, đường đi của token ảnh, đóng băng LLM. */
const {T, R, C, L, P, N, NM, mix, sum, seq, soft, box, axes} = K;
const upto = (pts, k) => { const n = Math.min(pts.length - 1, Math.floor(k + 1e-9)), r = pts.slice(0, n + 1); if (n < pts.length - 1 && k > n) r.push([0, 1].map(j => mix(pts[n][j], pts[n + 1][j], k - n))); return r; };

SCENE.vl1grid = {
  t: 'Từ bức ảnh tới bảng điểm attention',
  q: 'Tăng cạnh ảnh từ 224 lên 448 pixel, giữ nguyên ô 16. Bảng điểm attention có gấp mấy lần số ô?',
  a: 'Gấp 16 lần. Cạnh gấp đôi thì số token gấp bốn, và bảng điểm là bình phương của số token.',
  ctl: [['r', 'Cạnh ảnh mới', [['448', '448 pixel'], ['336', '336 pixel'], ['672', '672 pixel']]]],
  make(v) {
    const r = +v.r, a = 14, b = r / 16, n = a * a, m = b * b, big = 124, small = big * n / m, x0 = 18, y0 = 46, w = 150;
    const grid = (k, o) => o <= 0 ? '' : seq(k - 1, i => L(x0 + (i + 1) * w / k, y0, x0 + (i + 1) * w / k, y0 + w, 's2', {w: k > 20 ? .8 : 1.2, o}) + L(x0, y0 + (i + 1) * w / k, x0 + w, y0 + (i + 1) * w / k, 's2', {w: k > 20 ? .8 : 1.2, o})).join('');
    return {
      caps: [
        'Ảnh $224\\times224$ có $50\\,176$ pixel. Coi mỗi pixel là một token thì chuỗi dài quá.',
        'Cắt thành ô $16\\times16$: mỗi cạnh được $14$ ô, cả ảnh là $196$ token.',
        `Mỗi token chấm điểm với mọi token, nên bảng điểm có $196^2=${NM(n * n, 0)}$ ô.`,
        `Tăng cạnh ảnh lên $${r}$ pixel: mỗi cạnh $${b}$ ô, tổng cộng $${NM(m, 0)}$ token, gấp $${NM(m / n, 2)}$ lần.`,
        `Bảng điểm giờ có $${NM(m * m, 0)}$ ô, gấp $${NM((m / n) ** 2, 1)}$ lần lúc đầu.`
      ],
      draw(s) {
        const hi = s(3) > .5, side = mix(small, big, s(4)), tx = 230, ty = 46;
        return T(x0 + w / 2, 30, `ảnh ${hi ? r : 224} × ${hi ? r : 224}`, {z: 14, w: 700})
          + R(x0, y0, w, w, 'b', {r: 0, o: .35}) + C(x0 + 112, y0 + 36, 16, 'o') + R(x0, y0 + 108, w, 42, 'g', {r: 0, o: .7})
          + R(x0 + 28, y0 + 74, 56, 48, 'r', {r: 0, o: .8}) + P([[x0 + 20, y0 + 76], [x0 + 56, y0 + 42], [x0 + 92, y0 + 76]], 'p', {f: 'p', z: 1}) + R(x0 + 48, y0 + 96, 16, 26, 't', {r: 0, o: .7})
          + grid(14, s(1) * (1 - s(3))) + grid(b, s(3))
          + T(x0 + w / 2, 218, s(1) > .5 ? `${N(hi ? m : n, 0)} token` : '50.176 pixel', {z: 16, w: 700, c: s(1) > .5 ? 'b' : 'd'})
          + (s(2) > 0 ? T(tx + 62, 30, 'bảng điểm attention', {z: 14, w: 700, o: s(2)}) + R(tx, ty, side, side, 'o', {r: 0, o: .75 * s(2)})
            + (s(4) > .1 ? R(tx, ty, small, small, 'n', {r: 0, s: 't', sw: 1.5, da: '3 2'}) : '')
            + T(tx + 62, 194, `${N(s(4) > .5 ? m : n, 0)} × ${N(s(4) > .5 ? m : n, 0)}`, {z: 14, c: 'd', o: s(2)})
            + T(tx + 62, 218, `${N(s(4) > .5 ? m * m : n * n, 0)} ô`, {z: 16, w: 700, c: 'o', o: s(2)}) : '')
          + (s(4) > .5 ? T(200, 248, 'khung nét đứt là bảng của ảnh 224', {z: 13, c: 'd'}) : '');
      }
    };
  }
};

SCENE.vl1clip = {
  t: 'Ba ảnh chọn chữ, rồi ba câu chữ chọn ảnh',
  q: 'Trong sáu lượt chọn dưới đây, lượt nào tốn loss nhiều nhất?',
  a: 'Chữ “ghế trống” chọn ảnh. Ảnh mèo trên ghế cũng có một chiếc ghế, nên cột này có hai điểm gần bằng nhau.',
  ctl: [['T', 'Nhiệt độ', [['0.2', '0,2'], ['0.1', '0,1'], ['1', '1']]]],
  make(v) {
    const t = +v.T, S = [[.9, .3, .1], [.2, .8, .6], [.1, .5, .7]], id = [0, 1, 2], z = S.map(r => r.map(x => x / t));
    const row = z.map(soft), colT = id.map(j => soft(id.map(i => z[i][j]))), col = id.map(i => id.map(j => colT[j][i]));
    const li = id.map(i => -Math.log(row[i][i])), lt = id.map(j => -Math.log(col[j][j])), A = sum(li) / 3, B = sum(lt) / 3;
    const rn = ['ảnh chó', 'ảnh mèo', 'ảnh ghế'], cn = ['chữ chó', 'chữ mèo/ghế', 'chữ ghế'], X = j => 84 + j * 78, Y = i => 52 + i * 44;
    return {
      loss: (A + B) / 2,
      caps: [
        'Mỗi ô là cosine giữa một ảnh và một câu. Đường chéo là các cặp đúng.',
        `Chia mọi ô cho nhiệt độ $${NM(t)}$, tức nhân với $${NM(1 / t, 1)}$, để các khoảng cách nhỏ hiện rõ.`,
        `Softmax theo hàng: ảnh chọn chữ. Ảnh mèo cho câu đúng $${NM(100 * row[1][1], 1)}\\%$, loss $${NM(li[1], 3)}$.`,
        `Softmax theo cột: chữ chọn ảnh. Câu “ghế trống” chỉ cho ảnh đúng $${NM(100 * col[2][2], 1)}\\%$, loss $${NM(lt[2], 3)}$.`,
        `Trung bình hai chiều: $(${NM(A, 3)}+${NM(B, 3)})/2=${NM((A + B) / 2, 3)}$. Đó là loss CLIP của batch này.`
      ],
      draw(s) {
        const k = s(3) > .5 ? 3 : s(2) > .5 ? 2 : s(1) > .5 ? 1 : 0, M = [S, z, row, col][k], full = k === 1 ? Math.max(...z.flat()) : 1;
        return cn.map((c, j) => T(X(j) + 37, 40, c, {z: 12, c: k === 3 ? 'o' : 'd', w: k === 3 ? 700 : 400})).join('') + rn.map((c, i) => T(76, Y(i) + 25, c, {z: 13, a: 'end', c: k === 2 ? 'b' : 'd', w: k === 2 ? 700 : 400})).join('')
          + id.map(i => id.map(j => R(X(j), Y(i), 74, 40, k === 3 ? 'o' : 'b', {r: 5, o: .08 + .6 * M[i][j] / full}) + (i === j ? R(X(j), Y(i), 74, 40, 'n', {r: 5, s: 'g', sw: 2.5}) : '')
            + T(X(j) + 37, Y(i) + 25, k < 2 ? N(M[i][j], k ? 1 : 2) : N(100 * M[i][j], 1) + '%', {z: 14, w: i === j ? 700 : 400})).join('')).join('')
          + (s(2) > 0 ? T(358, 40, 'loss hàng', {z: 12, c: 'b', o: s(2)}) + li.map((l, i) => T(358, Y(i) + 25, N(l, 3), {z: 14, w: 700, c: 'b', o: s(2)})).join('') : '')
          + (s(3) > 0 ? T(76, 206, 'loss cột', {z: 12, a: 'end', c: 'o', o: s(3)}) + lt.map((l, j) => T(X(j) + 37, 206, N(l, 3), {z: 14, w: 700, c: 'o', o: s(3)})).join('') : '')
          + (s(4) > .5 ? T(200, 242, `loss CLIP = (${N(A, 3)} + ${N(B, 3)}) / 2 = ${N((A + B) / 2, 3)}`, {z: 15, w: 700}) : T(200, 242, ['cosine', 'cosine chia nhiệt độ', 'mỗi hàng cộng lại 100%', 'mỗi cột cộng lại 100%'][k], {z: 13, c: 'd'}));
      }
    };
  }
};

SCENE.vl2pipe = {
  t: 'Đường đi của một bức ảnh vào LLM',
  q: 'Chuỗi gồm token ảnh, câu hỏi và câu trả lời. Loss được tính ở đâu?',
  a: 'Chỉ ở các token của câu trả lời. Token ảnh không có số thứ tự trong từ điển, nên không có đáp án nào để chấm.',
  ctl: [['m', 'Lớp nối', [['p', 'chiếu từng token'], ['q', 'rút gọn còn 32 token']]]],
  make(v) {
    const n = 576, k = v.m === 'p' ? n : 32, hoi = 12, dap = 5, all = k + hoi + dap, W = 364, x0 = 18, wa = W * k / all, wh = W * hoi / all, wd = Math.max(4, W * dap / all);
    return {
      caps: [
        'Bộ mã hóa ảnh cắt ảnh $336\\times336$ thành ô $14\\times14$ và trả về $576$ vector, mỗi vector $1\\,024$ số.',
        k === n ? 'Lớp nối đổi từng vector từ $1\\,024$ sang $4\\,096$ số cho khớp LLM. Vẫn còn $576$ token.' : 'Lớp nối dùng $32$ query học được để hỏi $576$ vector, rồi đổi sang $4\\,096$ số. Còn $32$ token.',
        `Đặt token ảnh trước $12$ token câu hỏi và $5$ token trả lời: chuỗi dài $${all}$, trong đó ảnh chiếm $${NM(100 * k / all, 0)}\\%$.`,
        `Loss chỉ tính trên $5$ token trả lời, bằng $${NM(100 * dap / all, 1)}\\%$ chuỗi.`,
        'Giai đoạn một: gradient đi ngược qua LLM đang đứng yên rồi về lớp nối. Chỉ lớp nối được cập nhật.'
      ],
      draw(s) {
        const y = 32, g = s(4);
        return R(18, y, 44, 44, 'b', {r: 3, o: .35}) + C(48, y + 14, 6, 'o') + R(18, y + 30, 44, 14, 'g', {r: 0, o: .7}) + T(40, y + 64, 'ảnh', {z: 13, c: 'd'})
          + L(66, y + 22, 84, y + 22, 'd', {ar: 1}) + box(88, y, 82, 44, 'mã hóa ảnh', 'l', {z: 13}) + T(129, y + 64, '576 vector', {z: 13, c: 'd'})
          + (s(1) > 0 ? L(174, y + 22, 194, y + 22, 'd', {ar: 1, o: s(1)}) + box(198, y, 76, 44, 'lớp nối', 'o', {z: 14, w: 700, o: s(1)}) + T(236, y + 64, `${k} vector`, {z: 13, c: 'o', o: s(1)}) : '')
          + (s(2) > 0 ? L(278, y + 22, 298, y + 22, 'd', {ar: 1, o: s(2)}) + box(302, y, 80, 44, 'LLM', 'p', {z: 15, w: 700, o: s(2)}) + T(342, y + 64, g > .5 ? 'đứng yên' : 'đọc cả chuỗi', {z: 13, c: 'p', o: s(2)})
            + T(x0, 142, `chuỗi ${all} token, vẽ đúng tỉ lệ`, {a: 'start', z: 13, c: 'd', o: s(2)})
            + R(x0, 152, wa * s(2), 30, 'b', {r: 2, o: .6 * s(2)}) + R(x0 + wa, 152, wh, 30, 'd', {r: 0, o: .6 * s(2)}) + R(x0 + wa + wh, 152, wd, 30, 'g', {r: 0, o: s(2)})
            + T(x0 + wa / 2, 172, `${k} token ảnh`, {z: 14, w: 700, o: s(2)}) : '')
          + (s(3) > 0 ? L(x0 + wa + wh + wd / 2, 210, x0 + wa + wh + wd / 2, 187, 'g', {ar: 1, o: s(3)}) + T(382, 226, 'loss: 5 token trả lời', {a: 'end', z: 14, w: 700, c: 'g', o: s(3)}) : '')
          + (g > 0 ? P([[342, 28], [342, 12], [mix(342, 236, g), 12]], 'g', {w: 2.5, o: g}) + L(236, 12, 236, mix(12, 29, g), 'g', {ar: 1, w: 2.5, o: g}) + T(x0, 226, 'gradient về lớp nối', {a: 'start', z: 14, w: 700, c: 'g', o: g}) : '');
      }
    };
  }
};

SCENE.vl2freeze = {
  t: 'Lớp nối chưa biết gì kéo hỏng LLM',
  q: 'Đầu ra đúng cho chữ là 2. Cho cả hai cùng học từ một ví dụ ảnh, sau một bước đầu ra cho chữ là bao nhiêu?',
  a: v => v.m === 'j' ? 'Tụt xuống 1,4 ngay ở bước đầu. Sai số lớn của lớp nối đã đổi luôn tham số của LLM.' : 'Vẫn là 2. LLM đứng yên nên chỉ lớp nối phải sửa mình.',
  ctl: [['m', 'Ai được cập nhật', [['j', 'cả LLM lẫn lớp nối'], ['f', 'chỉ lớp nối']]]],
  make(v) {
    const F = [2], G = [-1], ks = [0, 1, 2, 4, 8];
    for (let i = 0; i < 8; i++) { const f = F[i], p = G[i], e = f * p - 4; G.push(p - .1 * e * f); F.push(v.m === 'j' ? f - .1 * e * p : f); }
    const X = k => 46 + k * 32, Y = a => 218 - (a + 2) * 29, img = F.map((f, i) => [X(i), Y(f * G[i])]), txt = F.map((f, i) => [X(i), Y(f)]);
    return {
      caps: ks.map((k, i) => i === 0 ? 'LLM là một số $\\varphi=2$, lớp nối là một số $p=-1$. Đầu ra cho ảnh là $-2$ trong khi đích là $4$.'
        : `Sau ${k} bước chỉ học từ ảnh: đầu ra cho ảnh là $${NM(F[k] * G[k], 2)}$, đầu ra cho chữ là $${NM(F[k], 2)}$.`),
      draw(s) {
        const k = ks.reduce((u, a, i) => i ? mix(u, a, s(i)) : a, 0), a = upto(img, k), b = upto(txt, k), e = a.at(-1), f = b.at(-1), va = (218 - e[1]) / 29 - 2, vb = (218 - f[1]) / 29 - 2;
        return axes(46, 26, 262, 192, 'bước học', 'đầu ra') + L(46, Y(4), 306, Y(4), 'o', {da: '4 4', w: 1.5, o: .7}) + L(46, Y(2), 306, Y(2), 'b', {da: '4 4', w: 1.5, o: .7})
          + T(38, Y(4) + 5, '4', {a: 'end', z: 13, c: 'o'}) + T(38, Y(2) + 5, '2', {a: 'end', z: 13, c: 'b'}) + T(38, Y(-2) + 3, '−2', {a: 'end', z: 13, c: 'd'})
          + P(a, 'o', {w: 3}) + P(b, 'b', {w: 3}) + C(e[0], e[1], 6, 'o') + C(f[0], f[1], 6, 'b')
          + T(318, Y(4) + 5, `ảnh ${N(va, 2)}`, {a: 'start', z: 14, w: 700, c: 'o'}) + T(318, Y(2) + 5, `chữ ${N(vb, 2)}`, {a: 'start', z: 14, w: 700, c: 'b'})
          + T(318, Y(4) + 22, 'đích là 4', {a: 'start', z: 12, c: 'd'}) + T(318, Y(2) + 22, 'phải là 2', {a: 'start', z: 12, c: 'd'});
      }
    };
  }
};
