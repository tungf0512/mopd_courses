/* Đoán trước cho các hoạt cảnh về ảnh trong Transformer. */
const vlast = (t, film) => t >= film.caps.length - 1.01;

ANIM_PLAY.vl1grid = {pick: ['Gấp 2 lần, như cạnh ảnh', 'Gấp 4 lần, như số pixel', 'Gấp 8 lần', 'Gấp 16 lần'], right: 3, show: {r: '448'},
  hunt: [{ask: 'Tìm cạnh ảnh mà số token mới gấp hơn hai lần, nhưng bảng điểm chưa tới sáu lần.', ok: (v, t, film) => v.r === '336' && vlast(t, film), say: 'Cạnh 336 cho 441 token, gấp 2,25 lần, và bảng điểm gấp khoảng 5,1 lần. Chỉ nhìn số token thì thấy nhẹ hơn thật.', win: {v: {r: '336'}, t: 4}}]};
ANIM_PLAY.vl1clip = {pick: ['Ảnh mèo chọn chữ', 'Chữ “ghế trống” chọn ảnh', 'Ảnh chó chọn chữ'], right: 1, slide: {T: [.05, 1, .05]},
  hunt: [{ask: 'Ảnh nào cũng đang chọn đúng chữ. Tìm nhiệt độ làm loss CLIP vẫn vượt $0{,}8$.', ok: (v, t, film) => film.loss > .8 && vlast(t, film), say: 'Ở nhiệt độ 1, cosine chênh nhau vài phần mười nên softmax gần như chia đều. Vì vậy CLIP cần một nhiệt độ nhỏ.', win: {v: {T: '1'}, t: 4}}]};
ANIM_PLAY.vl2pipe = {pick: ['Trên mọi token của chuỗi', 'Trên token ảnh, vì phần ảnh mới cần học', 'Trên các token của câu trả lời'], right: 2,
  hunt: [{ask: 'Đổi lớp nối để phần được tính loss chiếm hơn một phần mười chuỗi.', ok: (v, t) => v.m === 'q' && t >= 2.99, say: 'Còn 32 token ảnh thì chuỗi dài 49, và 5 token trả lời chiếm khoảng 10,2%. Số token được chấm vẫn là 5.', win: {v: {m: 'q'}, t: 3}}]};
ANIM_PLAY.vl2freeze = {pick: ['Vẫn là 2, vì ví dụ này không có chữ', 'Tụt xuống 1,4', 'Tăng lên 2,6'], right: v => v.m === 'j' ? 1 : 0, show: {m: 'j'}};
