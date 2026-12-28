{ const K = ANIM_V5.kit;
/* OV4: tám chỗ trên một câu, hai suất forward KL. Mỗi chỗ là một bảng ba logit riêng, học 20 bước với bước 0,5. */
PLAY.ov4slots = {
  t: 'Hai suất forward KL, đặt vào đâu?',
  hook: 'Tám chỗ trên một câu student vừa viết. Cột là student, vạch ngang là teacher. Chỗ nào cũng có reverse KL; bấm để thêm forward KL cho tối đa hai chỗ, rồi cho học 20 bước.',
  Q: [[.96, .03, .01], [.40, .35, .25], [.03, .95, .02], [.36, .30, .34], [.12, .83, .05], [.30, .55, .15], [.02, .02, .96], [.45, .25, .30]],
  P: [[.92, .05, .03], [.44, .33, .23], [.96, .005, .035], [.31, .35, .34], [.60, .34, .06], [.93, .005, .065], [.04, .03, .93], [.40, .30, .30]],
  make() { return {p: this.P.flat(), pick: [], done: false, num: false}; },
  tween: ['p'],
  at(st, i) { return st.p.slice(i * 3, i * 3 + 3); },
  gap(p, q) { return Math.max(...q.map((x, j) => x - p[j])); },
  H(q) { return -K.sum(q.map(x => x * Math.log(x))); },
  js(p, q) { return K.sum(p.map((x, j) => { const m = (x + q[j]) / 2; return (x * Math.log(x / m) + q[j] * Math.log(q[j] / m)) / 2; })); },
  bad(st) { return this.Q.map((q, i) => i).filter(i => this.gap(this.at(st, i), this.Q[i]) >= .4); },
  learn(p, q, fwd) {
    let z = p.map(Math.log), a = p;
    for (let n = 0; n < 20; n++) { const r = a.map((x, j) => Math.log(x / q[j])), D = K.sum(a.map((x, j) => x * r[j])); z = z.map((v, j) => v - .5 * (a[j] * (r[j] - D) + (fwd ? a[j] - q[j] : 0))); a = K.soft(z); }
    return a;
  },
  press(st, id) { const i = +id; if (st.done) return; if (st.pick.includes(i)) st.pick = st.pick.filter(x => x !== i); else if (st.pick.length < 2) st.pick = [...st.pick, i]; },
  btn: [
    ['learn', 'Học 20 bước', st => { const me = PLAY.ov4slots; st.p = me.P.flatMap((p, i) => me.learn(p, me.Q[i], st.pick.includes(i))); st.done = true; }, st => !st.done],
    ['again', 'Chọn lại', st => { st.p = PLAY.ov4slots.P.flat(); st.pick = []; st.done = false; }, st => st.done || st.pick.length > 0],
    ['num', st => st.num ? 'Giấu số đo' : 'Hiện số đo', st => { st.num = !st.num; }]
  ],
  draw(st, h, zone) {
    const {T, R, L, N, pc} = K, bad = this.bad(st);
    return this.Q.map((q, i) => {
      const x = 8 + (i % 4) * 97, y = 8 + Math.floor(i / 4) * 122, p = this.at(st, i), on = st.pick.includes(i), B = y + 82, U = 56, miss = bad.includes(i);
      return R(x, y, 93, 116, 's2', {r: 8, s: on ? 'g' : 'l', sw: on ? 3 : 1.5}) + T(x + 9, y + 17, String(i + 1), {a: 'start', z: 13, w: 700, c: 'd'}) + (on ? T(x + 85, y + 17, '+ forward', {a: 'end', z: 12, w: 700, c: 'g'}) : miss ? T(x + 85, y + 17, 'bỏ sót', {a: 'end', z: 12, w: 700, c: 'r'}) : '')
        + L(x + 8, B, x + 85, B, 'd', {w: 1.5}) + p.map((v, j) => { const cx = x + 22 + j * 25; return R(cx - 8, B - v * U, 16, Math.max(1, v * U), miss ? 'r' : 'b', {r: 2, o: .75}) + L(cx - 11, B - q[j] * U, cx + 11, B - q[j] * U, 't', {w: 2.5}) + T(cx, B + 14, 'ABC'[j], {z: 12, c: 'd'}); }).join('')
        + (st.num ? T(x + 46, y + 111, `H ${N(this.H(q))} · JS ${N(this.js(this.P[i], q))}`, {z: 12, c: 't'}) : '') + zone(i, x, y, 93, 116, `Chỗ ${i + 1}${on ? ', đang có thêm forward KL' : ''}${miss ? ', đang bỏ sót nặng' : ''}`, {on, r: 8});
    }).join('') + T(200, 268, st.done ? `sau 20 bước: còn ${bad.length} chỗ bỏ sót nặng` : `còn ${2 - st.pick.length} suất forward KL · đang có ${bad.length} chỗ bỏ sót nặng`, {z: 14, w: 700, c: st.done && !bad.length ? 'g' : 't'});
  },
  say(st) {
    const bad = this.bad(st).map(i => i + 1), k = st.pick.filter(i => this.H(this.Q[i]) > .8).length;
    if (!st.done) return st.num ? 'H là entropy của teacher, JS là mức bất đồng lúc đầu. H chỉ nhìn teacher, còn JS nhìn cả hai bên.' : 'Bỏ sót nặng là chỗ có token được teacher cho nhiều hơn student từ $0{,}4$ trở lên. Đây là mô hình đồ chơi, mỗi chỗ học riêng.';
    return bad.length ? `Chỗ ${bad.join(' và ')} vẫn bị bỏ sót.${k ? ` Bạn đã đặt ${k} suất vào chỗ teacher có entropy trên $0{,}8$.` : ''}` : 'Không còn chỗ nào bị bỏ sót nặng. Chỉ hai trên tám chỗ cần thêm forward KL.';
  },
  goals: [
    {ask: 'Cho học ngay, không thêm forward KL ở đâu cả. Reverse KL một mình cứu được mấy trong ba chỗ bỏ sót?', ok: st => st.done && !st.pick.length, say: 'Chỉ chỗ 5 hồi lại, vì ở đó student vẫn cho token cần học $34\\%$. Chỗ 3 và chỗ 6 chỉ còn $0{,}5\\%$ nên lực kéo quá yếu.'},
    {ask: 'Chọn lại. Đặt hai suất sao cho sau 20 bước không còn chỗ nào bỏ sót nặng.', ok: st => st.done && st.pick.length > 0 && !PLAY.ov4slots.bad(st).length, say: 'Chỗ 3 và chỗ 6 là hai nơi JS cao nhất. Bật số đo lên mà xem: ở chỗ 3 teacher rất chắc, nên ngưỡng entropy $0{,}8$ sẽ bỏ qua nó.'},
    {ask: 'Giờ phí cả hai suất: đặt vào hai chỗ teacher phân vân (H trên $0{,}8$) mà kết quả không khá hơn lúc không thêm gì.', ok: st => { const me = PLAY.ov4slots; return st.done && st.pick.length === 2 && st.pick.every(i => me.H(me.Q[i]) > .8) && me.bad(st).length === 2; }, say: 'Teacher phân vân mà student đã phân vân y như thế thì forward KL chẳng có gì để sửa. Entropy của teacher không cho biết student đang thiếu gì.'}
  ],
  demo: [e => e.btn('learn'), e => { e.btn('again'); e.press(2); e.press(5); e.btn('learn'); }, e => { e.btn('again'); e.btn('num'); e.press(1); e.press(3); e.btn('learn'); }]
};

}
