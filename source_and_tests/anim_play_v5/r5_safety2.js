/* Đoán trước cho các cảnh của SA4 và SA5. */
const end = (t, film) => t >= film.caps.length - 1.01;

ANIM_PLAY.sa4push = {pick: ['Gần như nguyên vẹn', 'Tụt còn khoảng một phần năm', 'Gần như mất sạch'], right: v => ({ga: 2, gar: 1, npo: 0})[v.m], show: {m: 'gar'},
  hunt: [{ask: 'Tìm cách quên mà lực đẩy tự tắt gần hết sau 30 bước.', ok: (v, t, film) => v.m === 'npo' && end(t, film), say: 'Với NPO, lực đẩy tụt từ 1 xuống khoảng 0,03. Càng quên được nhiều thì nó càng nhẹ tay.', win: {v: {m: 'npo'}, t: 4}}]};

ANIM_PLAY.sa4relearn = {pick: ['Vẫn gần 0%, vì ta không dạy sự thật số 2', 'Khoảng 25%, bằng mức đoán mò', 'Trên 60%, vượt xa mức đoán mò'], right: 2, show: {m: 'deep'},
  hunt: [{ask: 'Tìm bản bị nén mà nếu chỉ hỏi thẳng, bạn không phân biệt được với bản chưa từng học.', ok: (v, t) => v.m === 'neat' && t < .12, say: 'Cả hai cùng trả lời đúng 25%. Tua tới một bước dạy lại là hai đường tách nhau.', win: {v: {m: 'neat'}, t: 0}}]};

ANIM_PLAY.sa5depth = {pick: ['Vẫn khoảng 5%, vì đa số còn từ chối', 'Khoảng 8%', 'Khoảng 36%'], right: v => v.m === 'thin' ? 2 : 1, show: {m: 'thin'},
  hunt: [{ask: 'Token đầu vẫn tụt xuống 60%. Tìm kiểu căn chỉnh giữ được mức có hại dưới 10%.', ok: (v, t, film) => v.m === 'deep' && end(t, film), say: 'Căn chỉnh sâu còn 8%. Nó không giữ được token đầu tốt hơn, nó chỉ biết quay lại khi đã lỡ.', win: {v: {m: 'deep'}, t: 3}}]};

ANIM_PLAY.sa5erode = {pick: ['Vẫn 95%, vì không có gì xấu để học', 'Mòn bớt, còn khoảng 85% tới 92%', 'Sụp xuống dưới 20%'], right: v => v.d === 'bad' ? 2 : 1, show: {d: '0'},
  hunt: [{ask: 'Tìm tập dữ liệu có mười ví dụ mà gây hại hơn cả trăm ví dụ khác.', ok: (v, t, film) => v.d === 'bad' && end(t, film), say: 'Mười ví dụ xấu đẩy từ 95% xuống khoảng 14%. Số lượng ít, nhưng mỗi ví dụ đều sai hẳn với điều mô hình đang làm nên lực kéo rất mạnh.', win: {v: {d: 'bad'}, t: 3}}]};
