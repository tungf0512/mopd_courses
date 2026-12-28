ANIM_PLAY.ov10eos = {
  pick: ['Còn, vì teacher cũng muốn dừng', 'Không, nó gần như quên cách dừng', 'Còn, nó đổi sang token của teacher'],
  right: v => ANIM_V5.scenes.ov10eos.calc(v).path[40].stop < .5 ? 1 : 0,
  show: {m: 'raw', a: '0.001'},
  slide: {a: [.001, .9, .001]},
  hunt: [{ask: 'Giữ cách chấm từng token. Teacher phải dành ít nhất khoảng bao nhiêu cho token A thì student vẫn dừng được quá nửa số lần?', ok: (v, t) => { const c = ANIM_V5.scenes.ov10eos.calc(v); return v.m !== 'sum' && c.a <= .2 && c.path[40].stop > .5 && t >= 2.9; },
    say: 'Chỉ cần A được nhiều hơn phần teacher dành cho viết tiếp, ở đây là $0{,}1$. Chấm từng token không hỏi teacher có muốn dừng hay không. Nó chỉ so token A với những token khác mà student hay viết.', win: {v: {m: 'raw', a: '0.15'}, t: 3}}]
};
