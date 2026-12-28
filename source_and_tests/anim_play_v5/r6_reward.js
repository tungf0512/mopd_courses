ANIM_PLAY.ov9verdict = {
  pick: ['Bị phạt, vì teacher chê nó', 'Đúng 0, vì tín hiệu bị tắt', 'Được khen, nhưng ít nhất câu'],
  right: v => v.r === 'sai' ? 0 : v.m === 'opdvr' ? 1 : 2,
  show: {m: 'opdvr', r: 'dung'},
  hunt: [{ask: 'Tìm phán quyết và cách ghép khiến một token gánh gần hết điểm của cả câu, rồi xem tới tổng.', ok: (v, t) => v.m === 'opdvr' && v.r === 'sai' && t >= 3.99, say: 'Token 3 nhận $-4{,}61$ trên tổng $-5{,}30$, chỉ vì cả hai bên đều coi nó là hiếm. Cổng sửa dấu, nó không sửa độ lớn.', win: {v: {m: 'opdvr', r: 'sai'}, t: 4}}]
};
