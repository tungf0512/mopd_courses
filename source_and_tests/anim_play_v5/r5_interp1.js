/* Đoán trước cho các hoạt cảnh của IN1 và IN2. */
ANIM_PLAY.in1layers = {pick: ['Khoảng 50%, như tung đồng xu', 'Khoảng 70%, hơn đoán bừa', 'Gần 100%, y như nhãn thật'], right: v => v.m === 'lin' ? 1 : 2,
  hunt: [{ask: 'Tìm một probe đạt trên 90% với nhãn thật ngay ở lớp 0, nơi khái niệm chưa hề có.', ok: (v, t) => v.m === 'mem' && t < .5, say: 'Probe nhớ từng từ làm được, và làm nhãn bốc thăm cũng giỏi như vậy. Điểm cao một mình không nói gì về lớp đó.', win: {v: {m: 'mem'}, t: 0}}]};
ANIM_PLAY.in1lens = {pick: ['Hà Nội, như câu trả lời cuối', 'Huế, rồi lớp 3 mới lật lại được', 'Chưa token nào, ba bên ngang nhau'], right: 1, show: {w: 'on'}};
ANIM_PLAY.in2pack = {pick: ['Đúng hai cái ấy, mỗi cái còn 0,5', 'Đúng hai cái ấy, mỗi cái đủ 1', 'Cả ba cùng sáng, không phân biệt được'], right: 0, show: {f: '110'}};
ANIM_PLAY.in2dict = {pick: ['Tách đôi feature có hai sắc thái', 'Trùng lên một feature đã có', 'Giữa hai feature đôi khi cùng bật'], right: 2, show: {m: '4'},
  hunt: [{ask: 'Tìm cỡ từ điển có hướng bị bỏ không: chạy tới vòng cuối mà vẫn chẳng activation nào chọn nó.', ok: (v, t, film) => t >= 3.99 && film.dead > 0, say: 'Từ điển 16 hướng có 3 feature chết. Chúng tốn tham số mà không giúp dựng lại điểm nào, như nhóm rỗng của K-means.', win: {v: {m: '16'}, t: 4}}]};
