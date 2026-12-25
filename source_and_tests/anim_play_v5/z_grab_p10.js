/* Điểm nắm trên hình phẳng: chất lượng thật, KL, độ chính xác của judge, chỗ vượt 50%, tỉ lệ đúng mỗi lượt. */
{
  // Giá trị trên lưới của con trượt có hình gần chỗ kéo nhất.
  const near = (name, k, f) => goal => { const [a, b, h] = ANIM_PLAY[name].slide[k]; return K.seq(Math.round((b - a) / h) + 1, i => Number((a + i * h).toFixed(6))).reduce((p, q) => Math.abs(f(q) - goal) < Math.abs(f(p) - goal) ? q : p); };
  const real = n => 1.35 * Math.sqrt(3.9) - .42 / n * 3.9 ** 1.35, shift = z => { const p = K.sig(+z), q = K.sig(+z + 2); return p * Math.log(p / q) + (1 - p) * Math.log((1 - p) / (1 - q)); };
  const first = a => .09 + .42 * a, cross = p0 => { let p = +p0; for (let i = 0; i < 400; i++) { const q = Math.min(.999, p + .2 * (p * (1 - p)) ** 2); if (q >= .5) return i + (.5 - p) / (q - p); p = q; } return 400; };
  Object.assign(ANIM_PLAY.goodhart, {grab: [{k: 'n', c: 'g', r: 6, label: 'Chất lượng thật khi tối ưu tới cùng', at: v => [364.8, 205 - 62 * real(v.n)], to: (x, y) => near('goodhart', 'n', real)((205 - y) / 62)}]});
  Object.assign(ANIM_PLAY.trust, {grab: [{k: 'z', c: 'b', r: 6, label: 'KL khi dịch logit thêm 2', at: v => [350, 205 - 380 * shift(v.z)], to: (x, y) => near('trust', 'z', shift)((205 - y) / 380)}]});
  Object.assign(ANIM_PLAY.judgeloop, {grab: [{k: 'a', c: 'p', r: 6, label: 'Tỉ lệ câu đạt sau vòng 1', at: (v, film, t) => t < .98 ? null : [107, 205 - 170 * first(+v.a)], to: (x, y) => ((205 - y) / 170 - .09) / .42}]});
  Object.assign(ANIM_PLAY.escape, {grab: [{k: 'p', c: 'p', r: 6, label: 'Lúc tự thử vượt 50%', at: (v, film, t) => t < .02 ? null : [45 + cross(v.p) / 400 * 325, 122.5], to: x => near('escape', 'p', cross)((x - 45) / 325 * 400)}]});
  Object.assign(ANIM_PLAY.horizon, {grab: [{k: 'q', c: 'b', r: 6, label: 'Xác suất xong việc 5 lượt', at: v => [126, 205 - 165 * v.q ** 5], to: (x, y) => K.clamp((205 - y) / 165, .001, 1) ** .2}]});
}
