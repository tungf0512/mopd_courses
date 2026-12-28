/* Câu đoán và thử thách cho hai cảnh của gói r6_where. */
const FILMW = ANIM_V5.scenes;
ANIM_PLAY.ov2dial = {pick: ['E và F', 'A và F', 'A và C'], right: v => ['E và F', 'A và F', 'A và C'].indexOf(FILMW.ov2dial.calc(+v.b).keep.join(' và ')), slide: {b: [0, 2, .1]},
  hunt: [{ask: 'Tìm mức $\\beta$ lớn nhất mà F, chỗ teacher phản đối dữ nhất, vẫn còn được giữ.', ok: (v, t) => v.b === '1.2' && t >= 2.99, say: 'Tới $1{,}2$ thì F còn đứng thứ hai, sang $1{,}3$ thì C chen lên. Với sáu token này, khoảng dùng được của $\\beta$ khá hẹp: nhỏ quá thì E lọt vào, lớn quá thì F rớt ra.', win: {v: {b: '1.2'}, t: 3}}]};
ANIM_PLAY.ov3aim = {pick: ['Lực đẩy Melbourne xuống', 'Lực kéo Canberra lên', 'Không sót lực lớn nào'], right: v => ({teacher: 0, student: 1, look: 2})[v.m],
  hunt: [{ask: 'Có một cách chọn làm Sydney, câu trả lời sai mà student đang tin nhất, được đẩy lên cao thêm. Tìm cách ấy và xem tới cuối.', ok: (v, t) => v.m === 'student' && t >= 2.99, say: 'Trong tập chỉ có Sydney và Melbourne, teacher thích Sydney hơn hẳn, nên phép sửa nâng Sydney. Canberra không có mặt để đòi phần của nó.', win: {v: {m: 'student'}, t: 3}}]};
