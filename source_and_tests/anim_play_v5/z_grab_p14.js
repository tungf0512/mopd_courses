/* Điểm nắm trên hình phẳng: chỗ đường cong đáp xuống ở bước 40, và đầu thanh tỉ lệ thừa nhận. Chỉ hiện khi đã có đáp án. */
Object.assign(ANIM_PLAY.rs1chain, {grab: [{k: 'p', c: 'o', r: 6, label: 'Phần còn đúng sau 40 bước', at: (v, film, t) => t < 3.95 ? null : [204, 212 - (+v.p) ** 40 * 170], to: (x, y) => K.clamp((212 - y) / 170, .01, 1) ** (1 / 40)}]});
Object.assign(ANIM_PLAY.rs2hint, {grab: [{k: 'k', c: 'g', r: 6, label: 'Số lời giải nhắc tới gợi ý', at: (v, film, t) => t < 3.95 ? null : [252 + 140 * v.k / 30, 207], to: x => (x - 252) / 140 * 30}]});
