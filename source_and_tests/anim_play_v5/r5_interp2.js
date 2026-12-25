/* Đoán trước cho các hoạt cảnh của pack r5_interp2 (IN3, IN4). */
ANIM_PLAY.in3swap = {pick: ['Mỗi lần hồi phục 30%', 'Mỗi lần hồi phục 60%', 'Cả hai lần đều 0%'], right: 2, show: {m: 'v'},
  hunt: [{ask: 'Tìm chiều can thiệp mà chỉ động vào một mình nút B cũng thấy nó có việc.', ok: (v, t) => v.m === 'g' && t >= 1.99, say: 'Gỡ B khỏi lần sạch thì mất $60\\%$. Một chiều hỏi “một mình có đủ không”, chiều kia hỏi “thiếu nó có được không”.', win: {v: {m: 'g'}, t: 2}}]};
ANIM_PLAY.in4twin = {pick: ['Bản a, đổi một đoạn dài 1', 'Bản b, đổi một đoạn dài 5', 'Hai bản đổi như nhau'], right: 0, show: {m: 'a'},
  hunt: [{ask: 'Tìm bản và thời điểm mà prompt lạ được trả lời “có” gần như chắc chắn.', ok: (v, t) => v.m === 'b' && t >= 2.99, say: 'Thay đổi lớn của bản b nằm im cho tới khi có prompt đi đúng hướng của nó. Bộ prompt thường không bao giờ báo động.', win: {v: {m: 'b'}, t: 3}}]};
