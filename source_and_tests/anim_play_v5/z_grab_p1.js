/* Điểm nắm ngay trên hình phẳng: tiếp điểm, giá trị thứ hai, đuôi đường loss. */
Object.assign(ANIM_PLAY.secant, {grab: [{k: 'x', c: 'g', r: 6, label: 'Điểm đang xét trên đường cong', at: v => [40 + v.x * 105, 225 - v.x ** 2 * 21], to: x => (x - 40) / 105}]});
Object.assign(ANIM_PLAY.jensen, {grab: [{k: 'b', c: 'g', r: 6, label: 'Giá trị thứ hai', at: v => [30 + v.b * 36, 205 - Math.log(+v.b) * 70], to: x => (x - 30) / 36}]});
Object.assign(ANIM_PLAY.scaling, {grab: [{k: 'b', c: 'b', r: 6, label: 'Loss khi compute gấp 10.000 lần', at: v => [364, 50 + (1 - 10 ** (-4 * v.b)) * 250], to: (x, y) => -Math.log10(K.clamp(1 - (y - 50) / 250, .05, 1)) / 4}]});
