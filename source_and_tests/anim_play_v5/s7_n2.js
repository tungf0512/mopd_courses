/* Câu đoán và thử thách cho các cảnh s7_n2. */
const bp3side = v => { const z = ANIM_V5.scenes.bp3bucket.calc(+v.e), a = Math.abs(z.bad[2]) - Math.abs(z.ok[2]); return Math.abs(a) < 1e-9 ? 2 : a < 0 ? 1 : 0; };
ANIM_PLAY.bp3bucket = {pick: ['Xa đáy hơn, vì cộng nhầm số cũ', 'Gần đáy hơn, dù đang làm sai', 'Cách đáy đúng bằng nhau'], right: bp3side, slide: {e: [.1, .9, .1]},
  hunt: [{ask: 'Tìm một learning rate mà quên xóa làm hỏng ngay từ bước hai, tức là xa đáy hơn làm đúng.', ok: (v, t) => bp3side(v) === 0 && t >= 1.99, say: 'Từ 0,6 trở lên, lỗi lộ ra ngay ở bước hai. Dưới 0,5 thì bước hai lại trông đẹp hơn, nên vài bước đầu êm đẹp chưa nói được vòng huấn luyện đã đúng.', win: {v: {e: '0.7'}, t: 2}}]};
ANIM_PLAY.tk3em = {pick: ['Nhỏ dần về 0, vì đang thua', 'Lớn dần qua từng vòng', 'Đứng yên ở 0,10'], right: v => v.c === '1' ? 0 : 1,
  hunt: [{ask: 'Tìm kho chữ khiến mảnh "ab" teo dần, rồi xem tới vòng cuối.', ok: (v, t) => v.c === '1' && t >= 4.99, say: 'Khi "a" và "b" đứng riêng nhiều ngang "ab", hai mảnh lẻ đã đủ dùng. Cùng điểm xuất phát, chính kho chữ quyết định mảnh nào sống.', win: {v: {c: '1'}, t: 5}}]};
ANIM_PLAY.at1hull = {pick: ['Có, điểm càng cao càng vượt xa', 'Có, nếu ba key kia đủ thấp', 'Không, chỉ tiến sát tới đó'], right: 2};
ANIM_PLAY.at3tile = {pick: ['Không giảm cặp nào', 'Giảm đúng bằng số khối', 'Giảm một nửa'], right: 0,
  hunt: [{ask: 'Đưa chỗ chứa xuống còn 2 MiB, rồi xem bước 2: mỗi query phải mang gì sang khối kế?', ok: (v, t) => +v.q * +v.k === 64 && t >= 1.99, say: 'Cắt thêm theo key thì khối nhỏ đi bốn lần. Đổi lại, không khối nào thấy đủ hàng, nên mỗi query phải mang theo bộ ba $(m,l,u)$.', win: {v: {q: '16', k: '4'}, t: 2}}]};
ANIM_PLAY.tf2tray = {pick: ['Có, nặng nhất thì nhận nhiều nhất', 'Không, còn tùy nó lệch trung bình bao nhiêu', 'Không, key nào cũng nhận như nhau'], right: 1, show: {m: 'ba'}};
ANIM_PLAY.kv1loop = {pick: ['Bằng số token của prompt', 'Nhiều hơn prompt một token', 'Ít hơn prompt một token'], right: 0, slide: {p: [2, 5, 1]}};
ANIM_PLAY.kv2beam = {pick: ['Nhánh cũ 2, vì đó là cha của nó', 'Không nhánh nào, chương trình báo lỗi', 'Nhánh cũ 0, vì cache nằm yên'], right: 2, show: {m: 'quen'},
  hunt: [{ask: 'Tìm cách sắp để không hàng cache nào lệch khỏi câu đang viết.', ok: (v, t) => v.m === 'du' && t >= 3.99, say: 'Phải sắp ở cả bốn lớp. Chỉ sửa một lớp thì ba lớp kia vẫn đọc nhầm lịch sử, và mô hình trộn hai câu vào nhau.', win: {v: {m: 'du'}, t: 4}}]};
ANIM_PLAY.kv3ring = {pick: ['Đủ, lùi bộ đếm là xong', 'Thiếu, có key đã bị ghi đè'], right: v => ANIM_V5.scenes.kv3ring.calc(v).lost.length ? 1 : 0, slide: {d: [1, 4, 1], r: [4, 8, 1]},
  hunt: [{ask: 'Vẫn đọc ba token nháp. Tìm số ô ít nhất để quay lui mà không mất key nào.', ok: (v, t) => v.d === '3' && v.r === '6' && t >= 2.99, say: 'Sáu ô: bốn ô cho cửa sổ, cộng ba token nháp, bớt một vì token đúng dùng lại chính ô của token nháp đầu tiên.', win: {v: {d: '3', r: '6'}, t: 3}}]};
