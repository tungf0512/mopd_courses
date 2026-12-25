/* Gọi công cụ: đoán trước và thử thách. */
const last = (t, film) => t >= film.caps.length - 1.01;

ANIM_PLAY.tc1mask = {pick: ['get_weather, vì 0,30 lớn hơn 0,20', 'Hai công cụ ngang nhau', 'get_forecast, dù ban đầu thấp hơn'], right: 2, show: {m: 'cond'},
  hunt: [{ask: 'Tìm cách mà lần viết nào cũng dùng được. Công cụ nào lên đầu khi ấy?', ok: (v, t, film) => v.m === 'mask' && last(t, film), say: 'Che từng bước không phí lần viết nào, nhưng đưa get_weather lên 60%. Người dùng hỏi về ngày mai, nên đó lại là công cụ sai.', win: {v: {m: 'mask'}, t: 4}}]};
ANIM_PLAY.tc2grade = {pick: ['Ít hơn 93', 'Đúng 93', 'Nhiều hơn 93'], right: v => ({tree: 0, two: 1, one: 2}[v.g]),
  hunt: [{ask: 'Tìm bộ chấm không loại oan ai và cũng không cho ai qua nhầm.', ok: (v, t, film) => v.g === 'two' && last(t, film), say: 'Thêm một bộ dữ liệu mà ở đó điều kiện lọc có tác dụng. Hai lời gọi quên lọc hết gặp may.', win: {v: {g: 'two'}, t: 3}}]};
