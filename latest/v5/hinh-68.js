{ const K = ANIM_V5.kit;
/* OV1: tám cấu hình của ba núm là tám đỉnh của một khối. Mỗi lần chạy mua một đỉnh; hai đỉnh kề nhau chỉ khác một núm. Điểm số là đồ chơi. */
PLAY.ov1credit = {
  t: 'SuperOPD hơn 8 điểm, khen núm nào?',
  hook: 'Bài báo cho hai con số: OPD thường được 40, SuperOPD bật cả ba núm được 48, và khen núm ③. Bạn còn tiền cho ba lần chạy. Bấm một vòng tròn để chạy cấu hình ấy. Hai cấu hình nối nhau chỉ khác đúng một núm.',
  make: () => ({got: [1, 0, 0, 0, 0, 0, 0, 1]}),
  // bit 1: núm ① · bit 2: núm ③ · bit 4: núm ⑥
  score: b => 40 + (b & 1 ? 5 : 0) - (b & 2 ? 1 : 0) + (b & 4 ? 1 : 0) + ((b & 5) === 5 ? 3 : 0),
  pos: b => [70 + (b & 1 ? 150 : 0) + (b & 2 ? 100 : 0), 208 - (b & 4 ? 112 : 0) - (b & 2 ? 48 : 0)],
  name: b => b === 0 ? 'không bật gì' : 'bật ' + [[1, '①'], [2, '③'], [4, '⑥']].filter(x => b & x[0]).map(x => x[1]).join(' '),
  left: st => 3 - (K.sum(st.got) - 2),
  edge: (st, bit) => K.seq(8, b => b).filter(b => !(b & bit) && st.got[b] && st.got[b | bit]),
  press(st, id) { const b = +id.slice(1); if (!st.got[b] && this.left(st) > 0) st.got[b] = 1; },
  draw(st, h, zone) {
    const S = PLAY.ov1credit, bits = [[1, 'b'], [2, 'p'], [4, 'o']], sg = z => (z > 0 ? '+' : z < 0 ? '−' : '') + Math.abs(z);
    let out = K.T(200, 20, `còn ${S.left(st)} lần chạy`, {w: 700, c: S.left(st) ? 't' : 'r'}), over = '';
    for (const [bit, c] of bits) for (let b = 0; b < 8; b++) if (!(b & bit)) {
      const p = S.pos(b), q = S.pos(b | bit), on = st.got[b] && st.got[b | bit]; out += K.L(p[0], p[1], q[0], q[1], on ? c : 'l', {w: on ? 5 : 2});
      if (on) { const u = bit === 4 ? .5 : .5, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u, d = S.score(b | bit) - S.score(b); over += K.R(x - 17, y - 11, 34, 22, 's2', {r: 6, s: c}) + K.T(x, y + 5, sg(d), {z: 13, w: 700}); }
    }
    for (let b = 0; b < 8; b++) { const [x, y] = S.pos(b), g = st.got[b]; out += K.C(x, y, 19, g ? b === 0 || b === 7 ? 'd' : 'g' : 's2', {s: g ? 's2' : 'd'}) + K.T(x, y + 5, g ? S.score(b) : '?', {w: 700, c: g ? 's2' : 'd'}); }
    out += over;
    for (let b = 0; b < 8; b++) { const [x, y] = S.pos(b); out += zone('c' + b, x - 19, y - 19, 38, 38, `${S.name(b)}: ${st.got[b] ? S.score(b) + ' điểm' : 'chưa chạy'}`, {on: !!st.got[b], r: 19}); }
    return out + K.L(70, 250, 118, 250, 'b', {w: 4}) + K.T(126, 255, 'núm ①', {z: 13, a: 'start'}) + K.L(178, 250, 210, 250, 'p', {w: 4}) + K.T(218, 255, 'núm ③', {z: 13, a: 'start'}) + K.L(270, 250, 302, 250, 'o', {w: 4}) + K.T(310, 255, 'núm ⑥', {z: 13, a: 'start'}) + K.T(200, 275, 'điểm số đồ chơi · xám: hai số bài báo cho sẵn', {z: 12, c: 'd'});
  },
  say(st) {
    const S = PLAY.ov1credit, n = K.sum(st.got) - 2, e = [1, 2, 4].map(b => S.edge(st, b).length), face = [0, 2].find(b => [b, b | 1, b | 4, b | 5].every(x => st.got[x]));
    if (face !== undefined) { const f = x => S.score(face | x); return `Bật riêng ① được $+${f(1) - f(0)}$, bật riêng ⑥ được $+${f(4) - f(0)}$, bật cả hai được $+${f(5) - f(0)}$. Dư ra $${f(5) - f(1) - f(4) + f(0)}$ điểm chỉ có khi hai núm đi cùng nhau.`; }
    if (e[1]) return 'Bạn có một cặp chỉ khác núm ③, và bật nó lên thì điểm giảm $1$. Núm được khen trong tên bài lại đang kéo xuống.';
    return n === 0 ? 'Hai số có sẵn khác nhau cả ba núm, nên chưa chia công được cho núm nào.' : e[0] + e[2] ? 'Cạnh tô màu nối hai cấu hình chỉ khác một núm. Con số trên cạnh là phần công của riêng núm ấy, trong hoàn cảnh ấy.' : S.left(st) ? 'Cấu hình này chưa kề với cấu hình nào đã chạy, nên chưa đọc được gì.' : 'Hết tiền rồi mà chưa có cặp nào kề nhau. Bấm “Làm lại”.';
  },
  goals: [
    {ask: 'Chạy thêm một cấu hình để có một cặp chỉ khác nhau đúng một núm.', ok: st => [1, 2, 4].some(b => PLAY.ov1credit.edge(st, b).length), say: 'Chỉ khi hai đầu cạnh đều có điểm thì hiệu của chúng mới thuộc về một núm. Hai con số trong bài báo nằm ở hai đỉnh đối nhau, nên không nói được gì về riêng núm nào.'},
    {ask: 'Kiểm lời khen của bài báo: tìm một cặp cho biết riêng núm ③ đáng bao nhiêu điểm.', ok: st => PLAY.ov1credit.edge(st, 2).length > 0, say: 'Bật ③ làm mất 1 điểm. SuperOPD thắng nhờ hai núm kia, và bỏ ③ đi thì còn cao hơn cả bản trong bài báo.'},
    {ask: 'Với nhiều nhất ba lần chạy, tìm phần điểm chỉ xuất hiện khi ① và ⑥ cùng bật. Hết tiền thì làm lại.', ok: st => [0, 2].some(b => [b, b | 1, b | 4, b | 5].every(x => st.got[x])), say: 'Phải đủ bốn ô: tắt cả hai, chỉ ①, chỉ ⑥, cả hai. ① đáng 5 điểm, ⑥ đáng 1, và 3 điểm nữa không thuộc riêng ai. Đó là phần tương tác ở CS1.'}
  ],
  demo: [e => e.press('c5'), e => { e.press('c5'); }, e => { e.press('c1'); e.press('c4'); }]
};

/* OV11: ba ca bệnh cùng một triệu chứng. Đo tốn 1 ngày GPU, chữa tốn 4. Số đo là đồ chơi. */
PLAY.ov11clinic = {
  t: 'Cùng một triệu chứng, ba căn bệnh',
  hook: 'Ba student đều có teacher điểm cao hơn, và cả ba đều đứng yên. Bấm một ô đo để mở kết quả, tốn 1 ngày GPU. Bấm một núm ở dưới để chữa, tốn 4 ngày. Bạn có 20 ngày cho cả ba ca.',
  P: [{o: '62%', k: '41 trên 100', s: 'cao hơn rõ', fix: 0}, {o: '95%', k: '2 trên 100', s: 'cao hơn rõ', fix: 1}, {o: '91%', k: '38 trên 100', s: 'gần như bằng', fix: 2}],
  M: ['độ trùng top-k', 'đề trò sai, thầy giải được', 'điểm thầy: câu đúng so với câu sai'],
  F: ['①', '④', '⑥'], W: ['dùng câu cố định', 'đổi teacher', 'thêm bộ chấm'],
  make: () => ({at: 0, days: 20, seen: [0, 0, 0, 0, 0, 0, 0, 0, 0], cured: [0, 0, 0], last: -1, blind: 0}),
  press(st, id) {
    const n = +id.slice(1), S = PLAY.ov11clinic;
    if (id[0] === 'p') { st.at = n; st.last = -1; }
    if (id[0] === 'm' && !st.seen[st.at * 3 + n] && st.days >= 1) { st.seen[st.at * 3 + n] = 1; st.days -= 1; st.last = -1; }
    if (id[0] === 'f' && !st.cured[st.at] && st.days >= 4) { st.days -= 4; st.last = n; if (S.P[st.at].fix === n) st.cured[st.at] = 1; }
  },
  draw(st, h, zone) {
    const S = PLAY.ov11clinic, p = S.P[st.at], val = [p.o, p.k, p.s], T = K.T, R = K.R; let out = '';
    [0, 1, 2].forEach(i => { const x = 14 + i * 92, on = st.at === i; out += R(x, 12, 84, 44, on ? 's3' : 's2', {r: 8, s: on ? 'b' : 'l', sw: on ? 2.5 : 1.5}) + T(x + 42, 31, 'ca ' + (i + 1), {w: 700, z: 14}) + T(x + 42, 48, st.cured[i] ? 'đang lên' : 'đứng yên', {z: 12, c: st.cured[i] ? 'g' : 'd'}) + zone('p' + i, x, 12, 84, 44, 'Xem ca ' + (i + 1), {on}); });
    out += T(340, 32, st.days + ' ngày', {w: 700, z: 17, c: st.days < 4 ? 'r' : 't'}) + T(340, 49, 'GPU còn lại', {z: 12, c: 'd'});
    // Đường điểm của ca đang xem.
    const good = st.cured[st.at], pts = K.seq(41, i => { const t = i / 40; return [24 + t * 352, 104 - 16 * (1 - Math.exp(-t * 14)) - (good && t > .5 ? 22 * (1 - Math.exp(-(t - .5) * 8)) : 0)]; });
    out += K.L(24, 112, 376, 112, 'l') + K.P(pts, good ? 'g' : 'r', {w: 3}) + T(24, 74, 'điểm student', {z: 12, c: 'd', a: 'start'});
    S.M.forEach((m, i) => { const y = 122 + i * 32, seen = st.seen[st.at * 3 + i]; out += R(14, y, 372, 28, seen ? 's3' : 's2', {r: 7, s: seen ? 'b' : 'l'}) + T(24, y + 19, m, {z: 13, a: 'start'}) + T(376, y + 19, seen ? val[i] : 'đo · 1 ngày', {z: 13, w: seen ? 700 : 400, c: seen ? 'b' : 'd', a: 'end'}) + zone('m' + i, 14, y, 372, 28, m + ': ' + (seen ? val[i] : 'chưa đo'), {on: !!seen}); });
    S.F.forEach((f, i) => { const x = 14 + i * 126, bad = st.last === i && !good; out += R(x, 226, 120, 44, good && p.fix === i ? 'g' : 's2', {r: 9, s: bad ? 'r' : 'd', sw: bad ? 3 : 1.5}) + T(x + 60, 245, 'núm ' + f, {w: 700, z: 14, c: good && p.fix === i ? 's2' : 't'}) + T(x + 60, 262, S.W[i], {z: 12, c: good && p.fix === i ? 's2' : 'd'}) + zone('f' + i, x, 226, 120, 44, 'Chữa bằng núm ' + f + ', ' + S.W[i]); });
    return out;
  },
  say(st) {
    const S = PLAY.ov11clinic, a = st.at, s = st.seen.slice(a * 3, a * 3 + 3), n = K.sum(s), why = ['Teacher lạ với kiểu viết của student. Câu cố định giữ student ở vùng teacher còn chấm được.', 'Hai bên giống nhau và teacher hầu như không biết thêm gì. Phải có teacher khác thì mới có thứ để học.', 'Teacher cho câu sai điểm cao ngang câu đúng. Cần một nguồn tin khác nói cho student biết câu nào đúng.'];
    if (K.sum(st.cured) === 3) return `Cả ba ca đều lên điểm, còn dư $${st.days}$ ngày. Ba student cùng triệu chứng mà cần ba núm khác nhau.`;
    if (st.cured[a]) return why[a] + ' Bấm sang ca khác.';
    if (st.days < 4) return 'Không còn đủ ngày để chữa. Bấm “Làm lại” và thử đo trước khi vặn.';
    if (st.last >= 0) return `Núm ${S.F[st.last]} không đổi được gì, và $4$ ngày đã mất. ` + (n < 2 ? 'Bạn vặn khi mới có ít số đo.' : 'Đọc lại các số đo của ca này.');
    return n === 0 ? 'Nhìn đường điểm thì ba ca y như nhau. Đo gì trước để loại được nhiều khả năng nhất?' : s[0] && a === 0 ? 'Độ trùng $62\\%$ là thấp so với hai ca kia. Teacher có khi không quen kiểu viết này.' : s[0] && !s[1] ? 'Độ trùng cao, vậy teacher không lạ với student. Còn điều gì khiến nó không dạy được?' : 'Mỗi phép đo loại bớt một lời giải thích. Bạn đã đủ tin để vặn chưa?';
  },
  goals: [
    {ask: 'Làm cho điểm của một ca bất kỳ đi lên.', ok: st => K.sum(st.cured) >= 1, say: 'Một phép đo giá 1 ngày đỡ cho bạn một lần vặn nhầm giá 4 ngày. Khoản chênh ấy là lý do nên đo trước.'},
    {ask: 'Chữa được cả ca 1 lẫn ca 2: cùng triệu chứng, hai núm khác nhau.', ok: st => st.cured[0] && st.cured[1], say: 'Ca 1 có teacher biết nhiều hơn nhưng lạ kiểu viết. Ca 2 thì ngược lại: rất hợp mà chẳng có gì mới. Độ trùng cao chưa phải là tin tốt.'},
    {ask: 'Chữa cả ba ca trong 20 ngày. Hết ngày thì làm lại từ đầu.', ok: st => K.sum(st.cured) === 3, say: 'Ba lần chữa tốn 12 ngày, còn 8 ngày để đo và để trả giá cho những lần vặn nhầm. Ở đời thật, mỗi ca có thể mắc hai bệnh cùng lúc, nên vẫn cần bản đối chứng.'}
  ],
  demo: [e => { e.press('p0'); e.press('m0'); e.press('f0'); }, e => { e.press('p1'); e.press('m0'); e.press('m1'); e.press('f1'); }, e => { e.press('p2'); e.press('m0'); e.press('m1'); e.press('m2'); e.press('f2'); }]
};

}
