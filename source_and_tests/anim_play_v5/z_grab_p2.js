/* Tay nắm trên hình phẳng: nửa độ rộng của khoảng tin cậy, đo từ đường giá trị thật. */
Object.assign(ANIM_PLAY.ci, {grab: [{k: 'n', c: 'g', r: 6, label: 'Tâm khoảng lệch quá chấm này là trượt', at: v => [200 + 560 * 1.96 * Math.sqrt(.24 / v.n), 13], to: x => .24 / (Math.max(5, x - 200) / 560 / 1.96) ** 2}]});
