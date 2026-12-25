/* Đoán trước cho hoạt cảnh của RS1 và RS2. */
ANIM_PLAY.rs1pad = {pick: ['Tới được đáp án', 'Dừng ở giữa chừng', 'Không làm được bước nào'], right: v => +v.d >= 10 ? 0 : 1, show: {m: 'a'},
  hunt: [{ask: 'Giữ mạng 4 lớp và tìm cách để nó tới được đáp án.', ok: (v, t, film) => v.d === '4' && v.m === 'b' && t >= film.caps.length - 1.01, say: 'Ba lần chạy, 4 + 4 + 2 bước. Mỗi token nháp chuyển kết quả của lần trước sang lần sau.', win: {v: {m: 'b', d: '4'}, t: 4}}]};
ANIM_PLAY.rs1chain = {pick: ['Trên 80 bài', 'Từ 50 tới 80 bài', 'Dưới 50 bài'], right: v => { const y = (+v.p) ** 40; return y > .8 ? 0 : y >= .5 ? 1 : 2; }, show: {p: '0.98'}, slide: {p: [.9, .999, .001]},
  hunt: [{ask: 'Tìm độ chắc nhỏ nhất của mỗi bước để bài 40 bước vẫn đúng từ 90% trở lên.', ok: v => (+v.p) ** 40 >= .9 && (+v.p - .001) ** 40 < .9, say: 'Phải tới 99,8% trên nấc kéo này (tính chính xác là 99,74%). Mỗi bước chỉ còn được sai chừng 2 lần trong 1.000, thay vì 20 lần.', win: {v: {p: '0.998'}, t: 4}}]};
ANIM_PLAY.rs2edit = {pick: ['32', '30', '38'], right: v => v.k === 'real' ? 0 : 1};
ANIM_PLAY.rs2hint = {pick: ['100 câu đã hỏi', '30 câu đã đổi', '70 câu không đổi'], right: 1, slide: {k: [0, 30, 1]},
  hunt: [{ask: 'Một người chia nhầm cho 100 và báo cáo tỉ lệ 15%. Kéo tới đúng số câu nhắc để xem tỉ lệ thật.', ok: (v, t) => +v.k === 15 && t >= 3.99, say: 'Tỉ lệ thật là 15/30, tức 50%. Sai mẫu số làm mô hình trông kém thật thà hơn hẳn.', win: {v: {k: '15'}, t: 4}}]};
