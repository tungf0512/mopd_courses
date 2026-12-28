/* Đoán trước cho các hoạt cảnh OV5 và OV6. */
const end = (t, film) => t >= film.caps.length - 1.01;
ANIM_PLAY.ov5fit = {pick: ['Vị trí 1, nơi chung cả ba', 'Vị trí 2, nơi chung hai', 'Vị trí 3, nơi chung một'], right: v => +v.x < .549 ? 2 : 1, show: {x: '0.9'}, slide: {x: [.4, .95, .05]},
  hunt: [{ask: 'Đổi xác suất của A ở vị trí 3 cho tới khi vị trí 3 thật sự là chỗ có phần chung thấp nhất, rồi xem tới bước cộng xác suất.', ok: (v, t) => +v.x < .549 && t >= 2.99, say: 'Phải hạ A xuống dưới 0,55. Khi token chung duy nhất không còn áp đảo, đếm ứng viên và cộng xác suất mới cùng chỉ vào một chỗ.', win: {v: {x: '0.4'}, t: 3}}]};
ANIM_PLAY.ov6pool = {pick: ['C1, giải được 6 bài', 'C2, giải được 7 bài', 'C4, 7 bài và mới nhất'], right: 0, show: {m: 'cov'},
  hunt: [{ask: 'Đổi sang luật gọi theo điểm và xem hết phim. Sau vòng đầu, thầy được gọi còn bù được bao nhiêu?', ok: (v, t, film) => v.m === 'acc' && end(t, film), say: 'Bằng 0. Điểm của C2 không đổi nên luật này cứ gọi nó mãi, còn bài 10, 11, 12 không ai dạy.', win: {v: {m: 'acc'}, t: 4}}]};
