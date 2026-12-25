/* Gọi công cụ: che token ở chỗ chọn công cụ, và ba cách chấm một trăm lời gọi. */
const {T, R, L, N, pc, mix, sum, seq} = K;

SCENE.tc1mask = {
  t: 'Che hai token, công cụ nào lên đầu?',
  q: 'Cho mô hình tự viết nhiều lần rồi chỉ giữ những lời gọi hợp lệ. Công cụ nào chiếm đa số?',
  a: 'get_forecast, 75%, vì sau nó mô hình hay viết nốt đúng luật. Che từng bước thì ngược lại: get_weather lên đầu với 60%.',
  ctl: [['m', 'Cách lấy lời gọi hợp lệ', [['mask', 'che từng bước'], ['cond', 'tự viết, bỏ câu hỏng']]]],
  make(v) {
    const names = ['check_rain', 'get_weather', 'get_forecast', 'Mai'], p = [.4, .3, .2, .1], f = [0, .2, .9, 0], ok = [0, 1, 1, 0], on = v.m === 'mask';
    const z = sum(p.filter((_, i) => ok[i])), w = sum(p.map((x, i) => x * f[i])), mask = p.map((x, i) => ok[i] ? x / z : 0), cond = p.map((x, i) => x * f[i] / w), end = on ? mask : cond, other = on ? cond : mask;
    const X0 = 122, W = 290 / 1.25, Y = i => 44 + i * 46;
    return {
      caps: ['Mô hình sắp chọn tên công cụ. Độ dài mỗi thanh là xác suất của một token.',
        on ? 'Hai token hồng sai luật nên bị che. Một cái là công cụ bịa, một cái là văn xuôi.' : 'Mô hình viết tự do. Hai token hồng chắc chắn dẫn tới một lời gọi hỏng.',
        on ? `Phần còn lại là ${N(z)}, chưa xét phía sau mô hình viết nốt thế nào.` : `Phần xanh lá là phần viết nốt hợp lệ: ${N(p[1])} × ${N(f[1])} = ${N(p[1] * f[1])} và ${N(p[2])} × ${N(f[2])} = ${N(p[2] * f[2])}.`,
        on ? `Chia cho ${N(z)}: get_weather được ${pc(end[1])}, get_forecast được ${pc(end[2])}.` : `Bỏ câu hỏng rồi chia cho ${N(w)}: get_weather còn ${pc(end[1])}, get_forecast lên ${pc(end[2])}.`,
        'Vạch cam là kết quả của cách kia. Hai cách đều cho lời gọi hợp lệ, nhưng thứ hạng ngược nhau.'],
      draw(s) {
        return p.map((x, i) => {
          const y = Y(i), gone = ok[i] ? 0 : s(1), u = s(3), len = ok[i] ? mix(x, end[i], u) : x, faded = 1 - .75 * gone;
          let h = T(X0 - 10, y + 19, names[i], {a: 'end', z: 13, c: gone > .5 ? 'r' : 't'}) + R(X0, y, len * W, 28, ok[i] ? 'b' : 'r', {o: faded * (ok[i] && !on ? mix(1, .35, s(2) * (1 - u)) : 1)});
          if (ok[i] && !on) h += R(X0, y, x * f[i] * W * s(2) * (1 - u), 28, 'g');
          h += T(X0 + len * W + 8, y + 19, gone > .5 ? 'hỏng' : u > .5 ? pc(end[i]) : N(x), {a: 'start', w: 700, z: 14, c: gone > .5 ? 'r' : 't'});
          return h + (ok[i] ? L(X0 + other[i] * W, y - 6, X0 + other[i] * W, y + 34, 'o', {w: 4, o: s(4)}) + (other[i] > end[i] ? T(X0 + other[i] * W + 8, y + 19, pc(other[i]), {a: 'start', z: 14, w: 700, c: 'o', o: s(4)}) : '') : '');
        }).join('') + L(X0, 36, X0, 218, 'd', {w: 1.5}) + T(200, 246, on ? 'mỗi lần viết đều dùng được' : `trung bình ${N(1 / w, 1)} lần viết mới được một lời gọi dùng được`, {z: 13, c: 'd', o: s(3)});
      }
    };
  }
};

SCENE.tc2grade = {
  t: 'Một trăm lời gọi, ba bộ chấm',
  q: 'Thật ra có 93 lời gọi đúng. Bộ chấm đang chọn sẽ báo bao nhiêu?',
  a: v => ({tree: 'Ít hơn: 88. So cú pháp loại oan năm lời gọi viết khác mà cùng ý.', one: 'Nhiều hơn: 95. Hai lời gọi quên lọc trúng nhờ may trên đúng bộ dữ liệu ấy.', two: 'Đúng 93. Bộ dữ liệu thứ hai làm lộ ra hai lời gọi gặp may.'}[v.g]),
  ctl: [['g', 'Bộ chấm', [['tree', 'so cú pháp'], ['one', 'chạy một bộ dữ liệu'], ['two', 'chạy hai bộ dữ liệu']]]],
  make(v) {
    // 0–87 khớp đáp án · 88–92 viết khác, cùng ý · 93–94 quên lọc, gặp may · 95–99 sai
    const kind = seq(100, i => i < 88 ? 'same' : i < 93 ? 'alias' : i < 95 ? 'luck' : 'bad'), truth = kind.map(k => k === 'same' || k === 'alias');
    const pass = kind.map(k => k === 'same' || k === 'alias' && v.g !== 'tree' || k === 'luck' && v.g === 'one'), n = pass.filter(Boolean).length, real = truth.filter(Boolean).length;
    const harsh = truth.filter((t, i) => t && !pass[i]).length, soft = truth.filter((t, i) => !t && pass[i]).length, name = {tree: 'So cú pháp', one: 'Chạy một bộ dữ liệu', two: 'Chạy hai bộ dữ liệu'}[v.g];
    return {
      caps: ['Mỗi ô là một lời gọi. Hai hàng cuối chứa mười hai lời gọi viết khác đáp án.', `${name}: ${n} ô xanh lá được chấm đạt, ${100 - n} ô hồng bị chấm trượt.`,
        harsh || soft ? `Đọc tay lại các ô có viền cam: loại oan ${harsh}, cho qua nhầm ${soft}.` : 'Đọc tay lại từng ô: không có ô nào bị chấm sai.', `Bộ chấm báo ${n}. Con số thật là ${real}.`],
      draw(s) {
        const u = s(1) * 100;
        return seq(100, i => { const x = 18 + i % 10 * 21, y = 22 + Math.floor(i / 10) * 21, wrong = pass[i] !== truth[i]; return R(x, y, 16, 16, u > i ? pass[i] ? 'g' : 'r' : 's3', {r: 3, s: 'l', sw: 1}) + (wrong ? R(x - 2.5, y - 2.5, 21, 21, 'n', {r: 5, s: 'o', sw: 3.5, o: s(2)}) : ''); }).join('')
          + T(312, 52, 'bộ chấm báo', {z: 13, c: 'd', o: s(1)}) + T(312, 88, Math.round(n * s(1)), {z: 32, w: 700, c: 'b', o: s(1)})
          + T(312, 120, `loại oan ${harsh}`, {z: 14, c: harsh ? 'o' : 'd', o: s(2)}) + T(312, 142, `cho qua nhầm ${soft}`, {z: 14, c: soft ? 'o' : 'd', o: s(2)})
          + T(312, 180, 'thật ra', {z: 13, c: 'd', o: s(3)}) + T(312, 214, real, {z: 32, w: 700, c: 'g', o: s(3)});
      }
    };
  }
};
