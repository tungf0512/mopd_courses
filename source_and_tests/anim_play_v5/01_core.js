/* Đoán trước, con trượt và thử thách cho từng hoạt cảnh. */
ANIM_PLAY.descent = {pick: ['0,3', '1,6', '2,1'], right: 2, slide: {e: [.1, 2.3, .05]}, grab: [{k: 'e', c: 'o', r: 6, label: 'Chỗ quả bóng đáp ở bước 1', at: v => [200 + 50 * K.clamp(2 * (+v.e - 1), -2, 2.7), 222], to: x => 1 + (x - 200) / 100}], show: {e: '2.1'},
  hunt: [{ask: 'Tìm learning rate để sau 6 bước quả bóng cách đáy chưa tới 0,01.', ok: (v, t) => t >= 5.99 && Math.abs(-2 * (1 - +v.e) ** 6) < .01, say: 'Quanh 1 là nhanh nhất, vì thung lũng này có độ cong 1.', win: {v: {e: '1'}, t: 6}},
    {ask: 'Tìm chỗ quả bóng nhảy qua nhảy lại mãi mà không gần thêm.', ok: (v, t) => t >= 2.99 && Math.abs(+v.e - 2) < .001, say: 'Đúng tại 2, khoảng cách bị nhân với $-1$ sau mỗi bước.', win: {v: {e: '2'}, t: 3}}]};
ANIM_PLAY.klfit = {pick: ['Trùm lên cả hai đỉnh', 'Gọn trong một đỉnh', 'Đúng giữa hai đỉnh'], right: 1, show: {m: 'r'}};
ANIM_PLAY.opdloop = {pick: ['Câu do teacher viết sẵn', 'Câu do student tự viết', 'Câu lấy từ dữ liệu cũ'], right: 1};
ANIM_PLAY.ppoclip = {pick: ['Có, càng xa càng nhiều', 'Có, nhưng ít dần', 'Không thêm chút nào'], right: 2};
