/* Đoán trước cho các hoạt cảnh nén mô hình. */
const last = (t, film) => t >= film.caps.length - 1.01;

ANIM_PLAY.qz1stretch = {pick: ['Vẫn bốn vạch như cũ', 'Bảy vạch, vì vẫn đủ 4 bit', 'Chỉ còn ba vạch'], right: 2, show: {m: 'b'},
  hunt: [{ask: 'Giữ nguyên ngoại lai 2,80 mà kéo ba số dưới cùng về sát vạch của chúng.', ok: (v, t, film) => v.m === 'c' && last(t, film), say: 'Ngoại lai giờ chỉ làm khổ hai số cùng nhóm với nó. Cái giá là phải lưu thêm một thang chia.', win: {v: {m: 'c'}, t: 3}}]};
ANIM_PLAY.qz2valley = {pick: ['(1; 3)', '(1; 2)', '(2; 2)'], right: 0, show: {m: 'g'},
  hunt: [{ask: 'Dừng phim đúng lúc GPTQ đã bù xong mà chưa làm tròn số thứ hai. Sai số lúc ấy là bao nhiêu?', ok: (v, t) => v.m === 'g' && Math.abs(t - 3) < .12, say: 'Chỉ còn 0,08, trong khi trước lúc bù là 0,80. Phần 0,08 là phần dư vuông góc của phép chiếu: dịch số thứ hai tới đâu cũng không xóa được.', win: {v: {m: 'g'}, t: 3}}]};
ANIM_PLAY.qz3wanda = {pick: ['Có, vì nó là số lớn nhất', 'Không, vì đầu vào của nó gần như im lặng', 'Có, vì bỏ số nhỏ luôn an toàn hơn'], right: 1, show: {m: 'w'},
  hunt: [{ask: 'Đổi cách chấm để thấy sai số đầu ra tăng lên khoảng 3,5 lần.', ok: (v, t, film) => v.m === 'a' && last(t, film), say: 'Từ 0,28 lên 1,00. Chỉ nhìn trọng số thì không biết đầu vào nào đang nói to.', win: {v: {m: 'a'}, t: 4}}]};
