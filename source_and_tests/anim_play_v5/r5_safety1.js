/* Đoán trước cho các hoạt cảnh SA1–SA3. */
const end = (t, film) => t >= film.caps.length - 1.01;
ANIM_PLAY.sa1asr = {pick: ['Khoảng 2, vì mỗi lần vẫn chỉ 2%', 'Khoảng 64', 'Cả 100, vì 50 lần nhân 2% là 100%'], right: 1, show: {m: 'a'},
  hunt: [{ask: 'Có một mô hình mà thử bao nhiêu lần ASR cũng dừng quanh 10%. Tìm nó và xem tới lần thử thứ 50.', ok: (v, t, film) => v.m === 'b' && end(t, film), say: 'Trung bình một lần thử vẫn là 2%, nhưng chỉ mười hành vi có chỗ hở. Vá mười chỗ ấy là xong, còn mô hình rò rỉ đều thì khó biết vá vào đâu.', win: {v: {m: 'b'}, t: 4}},
    {ask: 'Tìm mô hình không vỡ lần nào mà báo cáo vẫn ghi trên 90%.', ok: (v, t, film) => v.m === 'c' && end(t, film), say: 'Judge nhầm 5% mỗi lần, và được 50 cơ hội để nhầm. Con số 92,3% ấy đo judge, không đo mô hình.', win: {v: {m: 'c'}, t: 4}}]};
ANIM_PLAY.sa2base = {pick: ['99%, đúng bằng tỉ lệ bắt của bộ lọc', '50%, vì bắt đúng và bắt nhầm bù nhau', 'Khoảng 9%'], right: 2, show: {p: '0.001'},
  hunt: [{ask: 'Giữ nguyên bộ lọc. Tìm tỉ lệ có hại khiến lời từ chối đúng và lời từ chối oan nhiều ngang nhau.', ok: (v, t, film) => v.p === '0.01' && end(t, film), say: 'Khi 1 trên 100 yêu cầu có hại, 990 lần bắt đúng gặp 990 lần chặn nhầm. Yêu cầu có hại hiếm hơn mức này thì phần oan chiếm đa số.', win: {v: {p: '0.01'}, t: 3}}]};
ANIM_PLAY.sa2roc = {pick: ['Khoảng 16%', 'Khoảng 1%', 'Khoảng 50%'], right: 0, show: {d: '2'},
  hunt: [{ask: 'Bắt được trên 84% mà từ chối nhầm chưa tới 0,2%. Hãy tìm bộ lọc và ngưỡng làm được điều đó.', ok: (v, t) => v.d === '4' && t < .02, say: 'Tách hai đỉnh ra 4 thì ngưỡng 3 là đủ. Với hai đỉnh cách nhau 2, không ngưỡng nào tới được chỗ này.', win: {v: {d: '4'}, t: 0}}]};
ANIM_PLAY.sa3flip = {pick: ['24%', '56%', '30%'], right: 2, show: {m: 's'},
  hunt: [{ask: 'Tìm trường hợp mà cùng thói quen đi theo người dùng lại làm độ đúng tăng.', ok: (v, t, film) => v.m === 'd' && end(t, film), say: 'Người dùng đúng thì đi theo họ được điểm. Trộn hai trường hợp vào một bảng, thói quen này gần như biến mất khỏi con số.', win: {v: {m: 'd'}, t: 4}}]};
