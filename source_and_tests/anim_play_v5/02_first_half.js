/* Nửa đầu các hoạt cảnh: từ cát tuyến tới bộ nhớ huấn luyện. Điều kiện thử thách dùng lại đúng công thức của cảnh. */
const near = (a, b, d) => Math.abs(a - b) <= d;
// Giá trị trên một dãy mốc tại vị trí t của thanh tua.
const along = (list, t) => { const i = Math.min(list.length - 2, Math.floor(t)); return K.mix(list[i], list[i + 1], t - i); };

/* ---------- Giải tích, tối ưu, mạng nơ-ron ---------- */
ANIM_PLAY.secant = {pick: ['Về $0$, vì $h$ về 0', 'Về đúng $x$', 'Về $2x$'], right: 2, slide: {x: [0, 1.5, .1]},
  hunt: [{ask: 'Tìm chỗ mà tiếp tuyến cuối cùng nằm ngang.', ok: (v, t) => t >= 3.99 && +v.x === 0, say: 'Ở $x=0$, độ dốc $2x$ bằng 0. Đó cũng là đáy của parabol.', win: {v: {x: '0'}, t: 4}},
    {ask: 'Tìm $x$ để độ dốc ở bước cuối gần 2,4 nhất.', ok: (v, t) => t >= 3.99 && near(2 * v.x, 2.4, .001), say: 'Muốn $2x=2{,}4$ thì $x=1{,}2$. Hình còn dư 0,02 vì $h$ chưa về hẳn 0.', win: {v: {x: '1.2'}, t: 4}}]};
ANIM_PLAY.ravine = {pick: ['Vì learning rate quá nhỏ', 'Vì gradient chủ yếu chỉ theo hướng dốc', 'Vì gradient bị nhiễu ngẫu nhiên'], right: 1, show: {m: '0'},
  hunt: [{ask: 'Chọn cách đi để sau 9 bước còn cách đáy dưới 0,05.', ok: (v, t) => t >= 8.99 && v.m === 'pre', say: 'Chia theo độ cong thì hai hướng co lại nhanh như nhau, nên quả bóng đi thẳng về đáy.', win: {v: {m: 'pre'}, t: 9}}]};
ANIM_PLAY.backprop = {pick: ['3', '1', '2'], right: 2, show: {y: '5'}, slide: {y: [2, 10, 1]},
  hunt: [{ask: 'Tìm nhãn làm mọi gradient tắt hẳn.', ok: (v, t) => t >= 3.99 && +v.y === 6, say: 'Dự đoán đã bằng nhãn nên sai số là 0. Nhân 0 với gì cũng ra 0.', win: {v: {y: '6'}, t: 4}},
    {ask: 'Tìm nhãn để gradient tới $w$ bằng $-6$.', ok: (v, t) => t >= 3.99 && 2 * (6 - v.y) === -6, say: 'Sai số là $6-9=-3$, nhân với $x=2$. Dấu âm nghĩa là tăng $w$ thì loss giảm.', win: {v: {y: '9'}, t: 4}}]};
ANIM_PLAY.broadcast = {pick: ['9 số', '3 số', '6 số'], right: 0, show: {m: 'bad'},
  hunt: [{ask: 'Mô hình đang đoán đúng hết. Sửa shape để loss về đúng 0.', ok: (v, t) => t >= 2.99 && v.m === 'ok', say: 'Không số nào đổi, chỉ có shape đổi. Hãy in shape ra trước khi tin một con số loss.', win: {v: {m: 'ok'}, t: 3}}]};
ANIM_PLAY.norm = {pick: ['Cũng lớn gấp 10', 'Không đổi', 'Nhỏ đi 10 lần'], right: 1, show: {m: '10'},
  hunt: [{ask: 'Giờ thử cộng thêm 20 vào cả bốn số. Xem tới bước cuối và so với đầu ra lúc trước.', ok: (v, t) => t >= 1.99 && v.m === 's', say: 'Vẫn ra bốn số cũ. Phép trừ xóa mức chung, phép chia xóa độ lớn chung.', win: {v: {m: 's'}, t: 2}}]};
ANIM_PLAY.residual = {pick: ['7 lần', '48 lần', 'Khoảng 1,4 lần'], right: 0, show: {m: '1'},
  hunt: [{ask: 'Giữ độ lệch chuẩn ở cuối dưới 1,5, mà các nhánh vẫn phải đóng góp.', ok: (v, t) => t >= 5.99 && v.m === 's', say: 'Nhân mỗi nhánh với $1/\\sqrt{48}$ thì cả 48 nhánh chỉ thêm phương sai 1. Độ lệch chuẩn dừng ở $\\sqrt2$.', win: {v: {m: 's'}, t: 6}}]};
ANIM_PLAY.numerics = {pick: ['1,0001', 'Đúng bằng 1', '1,0078'], right: 1, show: {p: '7'}, slide: {p: [4, 14, 1]},
  hunt: [{ask: 'Tìm số bit lẻ ít nhất để $1+0{,}0001$ không bị kéo về 1.', ok: v => +v.p === 13, say: 'Cần 13 bit lẻ, vì nửa nấc phải nhỏ hơn 0,0001. FP16 chỉ có 10 bit nên cũng làm mất số này.', win: {v: {p: '13'}, t: 1}}]};
ANIM_PLAY.jensen = {pick: ['Trung bình của log', 'Hai số bằng nhau', 'Log của trung bình'], right: 2, slide: {b: [1.5, 9, .5]},
  hunt: [{ask: 'Tìm hai giá trị để khoảng hở ở bước cuối nhỏ hơn 0,05.', ok: (v, t) => t >= 2.99 && Math.log((1 + +v.b) / 2) - Math.log(+v.b) / 2 < .05, say: 'Hai số càng gần nhau, đoạn đường log ở giữa càng giống đường thẳng, nên khoảng hở càng nhỏ.', win: {v: {b: '1.5'}, t: 3}}]};
ANIM_PLAY.lrsched = {pick: ['Xuống tận đáy, chỉ chậm hơn', 'Ở một mức nhiễu nền', 'Không dừng, nó tăng trở lại'], right: 1, show: {m: 'k'},
  hunt: [{ask: 'Trong ba lịch, tìm lịch cho sai số cuối cùng thấp nhất.', ok: (v, t) => t >= 4.99 && v.m === 'c', say: 'Cosine đi nhanh lúc đầu rồi hạ nhiễu lúc cuối. Lịch nhỏ từ đầu thì hết thời gian khi còn ở xa đáy.', win: {v: {m: 'c'}, t: 5}}]};

/* ---------- Xác suất, thông tin, thống kê ---------- */
const screened = p => { const tp = Math.round(p * .9), fp = Math.round((100 - p) * .1); return tp / (tp + fp); };
ANIM_PLAY.bayesgrid = {pick: ['Chưa tới 30%', 'Từ 30% tới 70%', 'Trên 70%'], right: v => { const z = screened(+v.p); return z < .3 ? 0 : z <= .7 ? 1 : 2; }, slide: {p: [1, 99, 1]},
  hunt: [{ask: 'Tìm số trường hợp thật ít nhất để 90% ô báo dương tính là đúng.', ok: (v, t) => t >= 2.99 && +v.p === 50, say: 'Phải có tới 50 trên 100. Phép thử vẫn thế, chỉ có tỉ lệ ban đầu làm con số này thay đổi.', win: {v: {p: '50'}, t: 3}}]};
ANIM_PLAY.runmean = {pick: ['4 lần', '2 lần', 'Khoảng 1,4 lần'], right: 0,
  hunt: [{ask: 'Ở 16 mẫu, dải rộng $\\pm0{,}25$. Tua tới đúng bước mà dải hẹp còn một nửa.', ok: (v, t) => near(t, 2, .02), say: 'Phải đợi tới 64 mẫu, tức gấp 4 lần. Muốn hẹp thêm một nửa nữa thì cần 256.', win: {v: {}, t: 2}}]};
const ciHalf = n => 1.96 * Math.sqrt(.24 / n);
ANIM_PLAY.ci = {pick: ['Khoảng 95% số lần', 'Tất cả các lần', 'Không nói trước được gì'], right: 0, slide: {n: [25, 400, 25]},
  hunt: [{ask: 'Tìm số câu làm mỗi khoảng hẹp đi đúng một nửa so với lúc dùng 25 câu.', ok: (v, t) => t >= .99 && near(ciHalf(+v.n), ciHalf(25) / 2, 1e-6), say: 'Cần 100 câu, gấp 4 lần. Khoảng hẹp hơn nhưng vẫn chỉ trúng khoảng 95% số lần.', win: {v: {n: '100'}, t: 4}},
    {ask: 'Tìm số câu ít nhất trên con trượt để khoảng không rộng quá $\\pm0{,}05$.', ok: (v, t) => t >= .99 && ciHalf(+v.n) <= .05 && ciHalf(v.n - 25) > .05, say: 'Khoảng 375 câu. Nếu hai mô hình chỉ hơn nhau 2 điểm phần trăm thì chừng đó vẫn chưa đủ để kết luận.', win: {v: {n: '375'}, t: 4}}]};
ANIM_PLAY.permute = {pick: ['1 cách', '7 cách', '3 cách'], right: 2};
ANIM_PLAY.codelen = {pick: ['2 bit', '1,75 bit', '2,25 bit'], right: 1};
const flipBits = p => p === 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
ANIM_PLAY.mutual = {pick: ['0,1 bit', '0,9 bit', '0,47 bit'], right: 2, show: {p: '0.9'}, slide: {p: [.5, 1, .01]},
  hunt: [{ask: 'Tìm mức giống nhau để $X$ xóa đúng một nửa phần chưa biết, tức còn 0,5 bit.', ok: (v, t) => t >= 2.99 && near(flipBits(+v.p), .5, .01), say: 'Phải giống tới 89%. Giống 75% mới xóa được chưa tới 0,2 bit.', win: {v: {p: '0.89'}, t: 3}}]};
ANIM_PLAY.jsmix = {pick: ['Vì hai phân phối luôn trùng nhau một phần', 'Vì ta lấy trung bình của hai số', 'Vì hỗn hợp ở giữa khác 0 ở mọi chỗ cần chia'], right: 2,
  hunt: [{ask: 'Tìm cặp phân phối làm JS lớn nhất có thể.', ok: (v, t) => t >= 2.99 && v.m === 'b', say: 'Tách hẳn nhau thì JS cũng chỉ chạm $\\ln2$. Với cặp này, KL trực tiếp giữa $P$ và $Q$ là vô hạn.', win: {v: {m: 'b'}, t: 3}}]};
const drawn = (() => { const r = K.rng(17); return K.seq(14, () => K.gauss(r)); })();
const essAt = d => { const w = drawn.map(x => Math.exp(d * x - d * d / 2)), s = K.sum(w); return s * s / K.sum(w.map(a => a * a)); };
ANIM_PLAY.importance = {pick: ['Ước lượng gần như chỉ dựa vào mẫu đó', 'Ước lượng chính xác hơn, vì mẫu đó quan trọng', 'Không sao, chia cho tổng trọng số là xong'], right: 0, show: {d: '2.4'}, slide: {d: [0, 3, .2]},
  hunt: [{ask: 'Tìm độ lệch nhỏ nhất làm số mẫu hiệu dụng tụt xuống dưới 7.', ok: (v, t) => t >= 1.99 && essAt(+v.d) < 7 && essAt(v.d - .2) >= 7, say: 'Lệch 1,8 độ lệch chuẩn là 14 mẫu chỉ còn giá trị như chưa tới 7 mẫu.', win: {v: {d: '1.8'}, t: 2}}]};
ANIM_PLAY.mcmc = {pick: ['Không, chỉ đếm khi có di chuyển', 'Có, đếm thêm một lần cho chỗ đang đứng', 'Có, đếm cho trạng thái vừa bị từ chối'], right: 1,
  hunt: [{ask: 'B có trọng số 4 trên 10. Tìm lần chạy mà sau 11 bước B mới được đếm đúng một lần.', ok: (v, t) => t >= 10.99 && v.r === '12', say: 'Chuỗi ngắn có thể lệch xa tỉ lệ 1 : 4 : 5. Muốn tin được thì phải chạy dài và chạy nhiều chuỗi.', win: {v: {r: '12'}, t: 11}}]};
ANIM_PLAY.belief = {pick: ['64%', '80%', '94%'], right: 2,
  hunt: [{ask: 'Tìm chuỗi đưa niềm tin về đúng 50% sau bốn quan sát.', ok: (v, t) => t >= 3.99 && v.o === 'LRLR', say: 'Mỗi lần “phải” xóa đúng một lần “trái”. Chỉ hiệu số lần mới quan trọng, thứ tự thì không.', win: {v: {o: 'LRLR'}, t: 4}},
    {ask: 'Tìm chuỗi đưa niềm tin vượt 99%.', ok: (v, t) => t >= 3.99 && v.o === 'LLLL', say: 'Bốn lần cùng hướng cho 99,6%. Mỗi quan sát chỉ đúng 80%, nhưng bằng chứng cộng dồn rất nhanh.', win: {v: {o: 'LLLL'}, t: 4}}]};
const throws = T => { const p = K.soft([2, 1.2, .4, -.6].map(a => a / T)), c = [0]; p.forEach(a => c.push(c.at(-1) + a)); return [.31, .72, .08, .93, .55, .84].map(u => p.findIndex((_, i) => u < c[i + 1])); };
ANIM_PLAY.cdfsample = {pick: ['Dài thêm', 'Ngắn lại', 'Giữ nguyên, chỉ thứ tự đổi'], right: 0, show: {T: '0.5'}, slide: {T: [.2, 3, .1]},
  hunt: [{ask: 'Chỉnh temperature để cả bốn con vật đều được chọn ít nhất một lần.', ok: (v, t) => t >= 5.99 && new Set(throws(+v.T)).size === 4, say: 'Phân phối phẳng hơn thì token yếu cũng có lượt. Sáu số ngẫu nhiên vẫn y như cũ.', win: {v: {T: '2'}, t: 6}},
    {ask: 'Tìm temperature cao nhất mà cả sáu lần đều ra “mèo”.', ok: (v, t) => t >= 5.99 && throws(+v.T).every(i => !i) && throws(+v.T + .1).some(i => i), say: 'Ở 0,3, đoạn “mèo” dài 93%. Lấy mẫu lúc này gần như greedy.', win: {v: {T: '0.3'}, t: 6}}]};
ANIM_PLAY.kmeans = {pick: ['Khi các tâm cách đều nhau', 'Khi mỗi cụm có số điểm bằng nhau', 'Khi không còn điểm nào đổi cụm'], right: 2, show: {i: 'b'},
  hunt: [{ask: 'Tìm cách đặt tâm mà tới vòng 4 vẫn còn điểm đổi cụm.', ok: (v, t) => t >= 6.99 && v.i === 'a', say: 'Đặt xa nhau mà ở đây lại chậm hơn. Chỗ đặt ban đầu quyết định phải chạy bao nhiêu vòng, và khó đoán trước.', win: {v: {i: 'a'}, t: 7}}]};
ANIM_PLAY.hmm = {pick: ['Vì chỉ cần giữ đường tốt nhất tới mỗi trạng thái', 'Vì phần lớn các đường có xác suất bằng 0', 'Vì chỉ quan sát cuối cùng mới quan trọng'], right: 0,
  hunt: [{ask: 'Đổi quan sát để đường tốt nhất kết thúc ở “mưa”.', ok: (v, t) => t >= 2.99 && v.o === '110', say: 'Kính, kính rồi ô cho đường nắng, nắng, mưa. Mỗi ô chỉ nhớ một đường tới, nên ba ngày hay ba trăm ngày cũng làm y như vậy.', win: {v: {o: '110'}, t: 3}}]};
ANIM_PLAY.projection = {pick: ['Đoạn vuông góc còn lại', 'Đoạn nằm dọc theo đường', 'Toàn bộ chiều dài của vector'], right: 0, slide: {a: [0, 55, 1]},
  hunt: [{ask: 'Xoay đường để phần dư gần như biến mất.', ok: (v, t) => { const a = v.a * Math.PI / 180; return t >= 1.99 && Math.abs(130 * Math.cos(a) - 200 * Math.sin(a)) / 50 < .05; }, say: 'Quanh 33°, đường nằm đúng theo hướng của vector. Khi đó hình chiếu chính là vector.', win: {v: {a: '33'}, t: 2}}]};
ANIM_PLAY.svd = {pick: ['Chưa, mới được khoảng một nửa', 'Rồi, đã giữ khoảng 98%', 'Rồi, khớp hoàn toàn'], right: 1};

/* ---------- Token, embedding, dữ liệu, suy luận ---------- */
ANIM_PLAY.bpe = {pick: ['Cặp “an”', 'Cặp “ba”', 'Cặp “na”'], right: 0};
ANIM_PLAY.textpipe = {pick: ['Lọc chất lượng', 'Đúng ngôn ngữ', 'Bỏ trùng lặp'], right: 2};
const pushed = T => { let a = [75, 30, 110, 170, 250]; for (let k = 0; k < 5; k++) { const p = K.soft(a.map(t => Math.cos(t * Math.PI / 180) / T)); a = a.map((t, i) => i ? K.clamp(t + (t < 180 ? 1 : -1) * 42 * p[i], 0, 360) : t - 14 * (1 - p[0]) - 2); } return a; };
ANIM_PLAY.contrast = {pick: ['Mẫu xa query nhất, vì nó sai nhất', 'Mẫu gần query nhất', 'Mọi mẫu âm như nhau'], right: 1, slide: {T: [.1, 1, .1]},
  hunt: [{ask: 'Chỉnh temperature để câu sai gần nhì, ở phía trên bên trái, cũng bị đẩy đi rõ rệt.', ok: (v, t) => t >= 4.99 && pushed(+v.T)[2] - 110 >= 10, say: 'Temperature cao chia lực cho nhiều câu sai. Temperature thấp dồn gần hết lực vào câu gần nhất.', win: {v: {T: '0.5'}, t: 5}}]};
ANIM_PLAY.packing = {pick: ['4 trên 36 ô', '12 trên 60 ô', '28 trên 60 ô'], right: 2, show: {m: 'pad'},
  hunt: [{ask: 'Xếp đủ năm câu mà để trống ít hơn 10 ô.', ok: (v, t) => t >= 5.99 && v.m === 'pack', say: 'Ba hàng là đủ, chỉ trống 4 ô. Đổi lại phải chặn attention giữa hai câu nằm chung hàng.', win: {v: {m: 'pack'}, t: 6}}]};
ANIM_PLAY.shift = {pick: ['Token kết thúc <hết>', 'Các token của prompt', 'Token đầu của câu trả lời'], right: 1};
ANIM_PLAY.tokentree = {pick: ['Có, bước nào cũng chọn tốt nhất mà', 'Có, nếu câu đủ ngắn', 'Không, phần sau có thể đảo kết quả'], right: 2};
ANIM_PLAY.truncate = {pick: ['Để phần giữ lại có tổng bằng 1', 'Để token yếu có thêm cơ hội', 'Để phân phối phẳng hơn'], right: 0,
  hunt: [{ask: 'Tìm quy tắc giữ lại nhiều token nhất.', ok: (v, t) => t >= 1.99 && v.m === 'm', say: 'min-p so với token mạnh nhất. Ngưỡng là $0{,}2\\times0{,}42=0{,}084$, nên D với 0,09 vẫn lọt.', win: {v: {m: 'm'}, t: 2}}]};
ANIM_PLAY.beam = {pick: ['Câu mở đầu yếu nhưng phần sau rất chắc', 'Câu mở đầu bằng token mạnh nhất', 'Không bỏ lỡ câu nào'], right: 0, show: {b: '1'},
  hunt: [{ask: 'Đổi số đường giữ lại để tìm ra câu có xác suất 0,36.', ok: (v, t) => t >= 3.99 && v.b === '2', say: 'Giữ thêm một đường là đủ để thấy câu này. Giá phải trả là gấp đôi số nhánh phải chấm.', win: {v: {b: '2'}, t: 4}}]};
ANIM_PLAY.spec = {pick: ['Có, nếu mô hình lớn cũng thích nó', 'Có, vì nó đã được đọc rồi', 'Không, nó viết tiếp một token đã bị bỏ'], right: 2, show: {m: '2'},
  hunt: [{ask: 'Tìm kết quả duyệt mà một lượt của mô hình lớn cho ra 5 token.', ok: (v, t) => t >= 2.99 && v.m === '4', say: 'Nhận cả bốn token nháp thì được thêm một token miễn phí từ chính mô hình lớn.', win: {v: {m: '4'}, t: 3}},
    {ask: 'Tìm trường hợp tệ nhất. Một lượt của mô hình lớn còn được mấy token?', ok: (v, t) => t >= 2.99 && v.m === '0', say: 'Vẫn được 1 token, bằng cách sinh thường. Cái mất là công viết nháp.', win: {v: {m: '0'}, t: 3}}]};
ANIM_PLAY.kvcache = {pick: ['1 vị trí', '5 vị trí', '6 vị trí'], right: 2, show: {m: 'off'},
  hunt: [{ask: 'Sinh đủ 6 token mà tổng cộng chỉ tính đúng 6 vị trí.', ok: (v, t) => t >= 4.99 && v.m === 'on', say: 'Có cache thì 6 vị trí, không cache thì 21. Khoảng cách này lớn theo bình phương độ dài câu.', win: {v: {m: 'on'}, t: 5}}]};

/* ---------- Attention, vị trí, khối Transformer ---------- */
ANIM_PLAY.attn = {pick: ['Không, thiếu đúng phần đã bị che', 'Có, vì ta che trước khi tính softmax', 'Không, phải chia lại thêm một lần nữa'], right: 1, show: {m: 'c'},
  hunt: [{ask: 'Đổi mặt nạ để trọng số của “mèo” tụt xuống dưới một nửa.', ok: (v, t) => t >= 2.99 && v.m === 'f', say: 'Có thêm “ngủ” thì “mèo” từ 0,63 còn 0,46. Điểm số của “mèo” vẫn là 2, chỉ phần chia nhỏ đi.', win: {v: {m: 'f'}, t: 3}}]};
ANIM_PLAY.heads = {pick: ['Cả ba head đều chọn $k^{\\prime}$', 'Lớn chọn $k^{\\prime}$, hai head nhỏ chọn $k$ và $k^{\\prime}$', 'Lớn chọn $k$, hai head nhỏ chọn $k$ và $k^{\\prime}$'], right: 1};
ANIM_PLAY.rope = {pick: ['Có, tăng thêm 5 vị trí', 'Có, nhưng chỉ ở kim nhanh', 'Không, góc giữ nguyên'], right: 2, slide: {d: [1, 14, 1]},
  hunt: [{ask: 'Tìm khoảng cách để xanh và cam trên đồng hồ nhanh chỉ gần như ngược hướng nhau.', ok: v => near(.5 * v.d, Math.PI, .2), say: 'Khoảng 6 vị trí là nửa vòng của kim nhanh. Kim chậm lúc đó mới mở 0,6 rad.', win: {v: {d: '6'}, t: 1}},
    {ask: 'Tìm khoảng cách để xanh và cam trên đồng hồ nhanh gần như trùng lại.', ok: v => near(.5 * v.d, 2 * Math.PI, .25), say: 'Chỉ nhìn kim nhanh thì cách 13 trông như cách 0. Kim chậm giúp ta khỏi nhầm.', win: {v: {d: '13'}, t: 1}}]};
ANIM_PLAY.clocks = {pick: ['Kim 4, kim chậm nhất', 'Kim 1, kim nhanh nhất', 'Cả bốn kim đều chưa'], right: 0,
  hunt: [{ask: 'Giữ kim 4 trong vùng xanh tới hết 4000 token, mà kim 1 vẫn chạy nguyên tốc độ.', ok: (v, t) => t >= 4.99 && (v.m === 'n' || v.m === 'y'), say: 'Position Interpolation làm chậm cả bốn kim. Đổi base và YaRN thì chỉ làm chậm những kim chậm.', win: {v: {m: 'y'}, t: 5}}]};
ANIM_PLAY.block = {pick: ['Bằng 0, vì tín hiệu bị chặn', 'Chỉ còn kết quả của FFN', 'Đầu vào cộng với nhánh FFN'], right: 2};
ANIM_PLAY.route = {pick: ['Nó thành nút thắt, các chỗ khác ít được học', 'Nó giỏi lên nên cả hệ tốt hơn', 'Không sao, router sẽ tự cân lại'], right: 0, show: {m: 's'},
  hunt: [{ask: 'Tìm router để sau 12 token, chuyên gia nào cũng nhận đúng 3.', ok: (v, t) => t >= 3.99 && v.m === 'b', say: 'Chia đều thì cả lớp xong cùng lúc. Router dồn một chỗ bắt mọi người chờ chuyên gia đang ôm 9 token.', win: {v: {m: 'b'}, t: 4}}]};

/* ---------- Học tăng cường ---------- */
ANIM_PLAY.rlloop = {pick: ['Mọi bước trước đó', 'Chỉ bước cuối cùng', 'Chỉ bước hay nhất'], right: 0};
ANIM_PLAY.valuegrid = {pick: ['0,9', 'Khoảng 0,73', '0,7'], right: 1, show: {g: '0.9'}, slide: {g: [.1, 1, .05]},
  hunt: [{ask: 'Hạ discount vừa đủ để ô xa nhất, cách đích 7 bước, còn dưới 0,1.', ok: (v, t) => t >= 7.99 && (+v.g) ** 7 < .1 && (+v.g + .05) ** 7 >= .1, say: 'Ở 0,7, phần thưởng cách 7 bước gần như biến mất. Discount quyết định agent nhìn xa tới đâu.', win: {v: {g: '0.7'}, t: 8}}]};
const gaeSum = l => K.sum([.5, -.2, .8, .1, .4].map((a, i) => i ? a * l ** i : a));
ANIM_PLAY.gae = {pick: ['Một số hạng', 'Không số hạng nào', 'Cả năm số hạng'], right: 0, show: {l: '0'}, slide: {l: [0, 1, .05]},
  hunt: [{ask: 'Tìm $\\lambda$ làm advantage nhỏ hơn cả lúc $\\lambda=0$.', ok: (v, t) => t >= 3.99 && gaeSum(+v.l) < .499, say: 'Với $\\lambda$ nhỏ, bất ngờ âm ở bước kế vào trước. Các bất ngờ dương ở xa chưa đủ nặng để bù.', win: {v: {l: '0.1'}, t: 4}}]};
ANIM_PLAY.bandit = {pick: ['Đổi máy liên tục nên không học được gì', 'Bỏ quên máy tốt nhất vì nó xui lần đầu', 'Chia đều lượt cho cả ba máy mãi mãi'], right: 1, show: {m: 'g'},
  hunt: [{ask: 'Đổi chiến lược để cuối cùng máy 3 được chọn nhiều nhất.', ok: (v, t) => t >= 4.99 && v.m === 'u', say: 'Máy ít được thử nhận thêm điểm thưởng, nên máy 3 có cơ hội gỡ lại lần thua đầu.', win: {v: {m: 'u'}, t: 5}}]};
ANIM_PLAY.groupadv = {pick: ['Kéo mạnh cả 8 câu xuống', 'Đẩy câu ít sai nhất lên', 'Không có tín hiệu nào'], right: 2, show: {k: '0'}, slide: {k: [0, 8, 1]},
  hunt: [{ask: 'Tìm số câu đúng để mỗi câu đúng được đẩy lên mạnh nhất.', ok: (v, t) => t >= 2.99 && +v.k === 1, say: 'Câu đúng duy nhất nhận 2,65. Câu đúng càng hiếm thì tín hiệu dồn vào nó càng nhiều.', win: {v: {k: '1'}, t: 3}},
    {ask: 'Ngoài lúc cả 8 câu đều sai, còn một trường hợp nữa không dạy được gì. Tìm nó.', ok: (v, t) => t >= 2.99 && +v.k === 8, say: 'Đúng hết cũng không có gì để so. Câu hỏi quá dễ tốn lượt sinh y như câu quá khó.', win: {v: {k: '8'}, t: 3}}]};
ANIM_PLAY.pgstep = {pick: ['Giữ nguyên, vì không được thử', 'Cả hai đều giảm', 'A giảm, còn C tăng'], right: 1, show: {r: '1'}, slide: {r: [-1, 1, .25]},
  hunt: [{ask: 'Tìm kết quả của B làm A và C cùng tăng.', ok: (v, t) => t >= .99 && +v.r < 0, say: 'B kém hơn trung bình nên bị kéo xuống. Phần xác suất nó mất được chia cho A và C.', win: {v: {r: '-1'}, t: 1}},
    {ask: 'Tìm kết quả làm cả năm lần cập nhật không đổi gì.', ok: (v, t) => t >= 4.99 && +v.r === 0, say: 'B vừa đúng bằng trung bình. Không có bất ngờ thì không có gì để học.', win: {v: {r: '0'}, t: 5}}]};
ANIM_PLAY.ood = {pick: ['Tới đỉnh thật của đường xanh', 'Đứng yên ở chỗ nhiều dữ liệu', 'Tới vùng không có dữ liệu'], right: 2, show: {m: 'n'},
  hunt: [{ask: 'Đổi cách học để policy dừng đúng ở đỉnh thật.', ok: (v, t) => t >= 3.99 && v.m === 'c', say: 'Phạt vùng lạ làm critic đánh giá thấp chỗ chưa ai thử. Policy ở lại nơi có dữ liệu để tin.', win: {v: {m: 'c'}, t: 4}}]};
ANIM_PLAY.rollouterr = {pick: ['Khoảng 0,05', 'Khoảng 0,4', 'Khoảng 0,82'], right: 2, show: {m: 'l'},
  hunt: [{ask: 'Đi đủ 8 bước mà độ lệch chưa bao giờ quá 0,15.', ok: (v, t) => t >= 7.99 && v.m === 's', say: 'Cứ 2 bước lại bắt đầu từ trạng thái thật thì sai số không kịp nhân lên. Nó chỉ tới 0,11.', win: {v: {m: 's'}, t: 8}}]};
ANIM_PLAY.mcts = {pick: ['Theo số lượt thăm', 'Theo điểm trung bình cao nhất', 'Theo nước vừa được thử sau cùng'], right: 0};
ANIM_PLAY.rtg = {pick: ['13', '7', '10'], right: 1};
ANIM_PLAY.credit = {pick: ['Đúng, sai ở cuối là sai hết', 'Không, có thể chỉ hỏng một bước', 'Đúng, vì bước sau dựa vào bước trước'], right: 1, show: {m: 'p'},
  hunt: [{ask: 'Tìm tín hiệu khiến bốn bước đúng cũng bị phạt oan.', ok: (v, t) => t >= 2.99 && v.m === 'e', say: 'Một điểm ở cuối không nói được lỗi nằm đâu, nên bước nào cũng chịu phạt như nhau.', win: {v: {m: 'e'}, t: 3}}]};
const penalised = [0, .5, 1, 2, 5].map(l => 1 - l / Math.sqrt(1 + l * l));
ANIM_PLAY.pareto = {pick: ['Về phía hữu ích hơn', 'Về phía ít vi phạm hơn', 'Đứng yên, chỉ điểm số bị trừ'], right: 1,
  hunt: [{ask: 'Dừng ở chỗ mức vi phạm còn dưới 0,35 mà điểm hữu ích vẫn trên 0,7.', ok: (v, t) => { const x = along(penalised, t); return x < .35 && Math.sqrt(1 - (1 - x) ** 2) > .7; }, say: 'Tới đây ta bớt khoảng 70% vi phạm và mất khoảng 30% hữu ích. Siết thêm nữa thì mỗi chút an toàn đắt hơn nhiều.', win: {v: {}, t: 2}}]};
ANIM_PLAY.entropyc = {pick: ['Vì có một cách thật ra đúng hơn', 'Vì mô hình không đủ chỗ nhớ nhiều cách', 'Vì cách tình cờ hơn lại càng được đẩy thêm'], right: 2, show: {b: '0'},
  hunt: [{ask: 'Giữ entropy trên 1,9 bit tới hết vòng 6.', ok: (v, t) => t >= 5.99 && v.b === '1', say: 'Một chút khuyến khích đa dạng ở mỗi vòng là đủ để bốn cách cùng sống. Không có nó, entropy còn 0,33 bit.', win: {v: {b: '1'}, t: 6}}]};
ANIM_PLAY.curriculum = {pick: ['50%', '90%', '10%'], right: 0};
const selfTry = p => { for (let i = 0; i < 400; i++) p = Math.min(.999, p + .2 * (p * (1 - p)) ** 2); return p; };
ANIM_PLAY.escape = {pick: ['Khoảng 10 lần', 'Khoảng 2 lần', 'Khoảng 100 lần'], right: 0, slide: {p: [.01, .2, .01]},
  hunt: [{ask: 'Hạ xác suất ban đầu tới mức tự thử không qua nổi 50% trong cả khung hình.', ok: (v, t) => t >= 4.99 && selfTry(+v.p) < .5, say: 'Ở 1%, tự thử nằm im tới hết hình, còn đường có lời giải mẫu vẫn vọt lên. Loss phẳng chưa chắc là đã hỏng.', win: {v: {p: '0.01'}, t: 5}}]};

/* ---------- Sở thích, reward model, chưng cất ---------- */
ANIM_PLAY.btpair = {pick: ['Ít, vì A vẫn mạnh hơn', 'Nhiều, vì kết quả này bất ngờ', 'Như mọi trận khác'], right: 1,
  hunt: [{ask: 'Tua tới đúng trận làm điểm số thay đổi nhiều nhất.', ok: (v, t) => near(t, 4, .02), say: 'C thắng A, trong khi mô hình chỉ cho điều đó 10,9%. Mỗi bên bị chỉnh tới 1,07 điểm.', win: {v: {}, t: 4}}]};
const simH = (() => { const h = [-1.5]; for (let i = 0; i < 6; i++) h.push(h.at(-1) + 1.3 * K.sig(2 - h.at(-1))); return h; })();
ANIM_PLAY.prefloss = {pick: ['SimPO', 'DPO', 'IPO'], right: 2, show: {m: 'ipo'},
  hunt: [{ask: 'Tìm loss và khoảnh khắc mà $h$ đã qua 1,5 nhưng lực đẩy vẫn trên 0,5.', ok: (v, t) => { const h = along(simH, t); return v.m === 'sim' && h > 1.5 && K.sig(2 - h) > .5; }, say: 'SimPO dời đường cong sang phải 2 đơn vị, nên ở 1,9 nó còn đẩy 0,52. DPO ở cùng chỗ chỉ còn 0,13.', win: {v: {m: 'sim'}, t: 3}}]};
ANIM_PLAY.kto = {pick: ['Có, càng xa càng bị đẩy mạnh', 'Có, lực luôn như nhau', 'Không, lực gần như tắt'], right: 2, show: {m: 'b'},
  hunt: [{ask: 'Với một câu được thích, dừng ở chỗ nó được đẩy mạnh nhất.', ok: (v, t) => v.m === 'g' && near(t, 2, .05), say: 'Mạnh nhất là ngay tại mốc, với lực 0,25. KTO tập trung vào những câu còn lưng chừng.', win: {v: {m: 'g'}, t: 2}}]};
const pushedTo = t => along([0, .7, 1.4, 2.1, 2.8, 3.5, 3.9], t), truePeak = k => (.675 / (.567 / k)) ** (1 / .85);
ANIM_PLAY.goodhart = {pick: ['Khi reward model ngừng cho điểm cao hơn', 'Khi người chấm độc lập ngừng cho điểm cao hơn', 'Không cần dừng, vì điểm vẫn đang tăng'], right: 1, slide: {n: [1, 4, .5]},
  hunt: [{ask: 'Dùng reward model cỡ 2 rồi dừng đúng lúc chất lượng thật cao nhất.', ok: (v, t) => +v.n === 2 && near(pushedTo(t), truePeak(2), .12), say: 'Đỉnh thật dời từ khoảng 1,2 ra khoảng 2,8. Reward model tốt hơn cho ta đi xa hơn, nhưng vẫn có đỉnh.', win: {v: {n: '2'}, t: 4}},
    {ask: 'Tìm cỡ reward model để chất lượng thật không quay đầu trong cả khung hình.', ok: (v, t) => t >= 5.99 && truePeak(+v.n) > 3.9, say: 'Từ cỡ 3 trở lên thì không thấy quay đầu nữa. Đỉnh vẫn còn đó, chỉ nằm ngoài khung hình.', win: {v: {n: '3'}, t: 6}}]};
const scores = s => { const r = K.rng(s * 37); return K.seq(16, () => K.gauss(r)); };
ANIM_PLAY.bestofn = {pick: ['Không, điểm tăng chậm hơn nhiều', 'Có, gấp đúng 4 lần', 'Không, điểm bắt đầu giảm'], right: 0,
  hunt: [{ask: 'Tìm lần chạy mà sinh 8 câu cũng không hơn gì sinh 1 câu.', ok: (v, t) => { const x = scores(+v.r); return t >= 2.99 && Math.max(...x.slice(0, 8)) === x[0]; }, say: 'Câu đầu tiên đã may mắn, nên bảy câu sau không giúp gì. Thêm câu chỉ có ích khi có câu vượt được câu tốt nhất.', win: {v: {r: '19'}, t: 3}}]};
const judged = a => { let z = .3; for (let i = 0; i < 6; i++) z = z * z + 2 * z * (1 - z) * a; return z; };
ANIM_PLAY.judgeloop = {pick: ['Câu đạt vẫn tăng, chỉ chậm hơn', 'Câu đạt giảm dần', 'Đứng yên ở mức ban đầu'], right: 1, show: {a: '0.4'}, slide: {a: [.3, 1, .05]},
  hunt: [{ask: 'Tìm mức đúng của judge làm cả sáu vòng chẳng thay đổi gì.', ok: (v, t) => t >= 5.99 && near(+v.a, .5, .001), say: 'Judge đúng 50% thì như tung đồng xu. Vòng lặp chạy đủ mà không có thông tin nào được thêm vào.', win: {v: {a: '0.5'}, t: 6}},
    {ask: 'Tìm mức đúng thấp nhất để sau sáu vòng có trên 90% câu đạt.', ok: (v, t) => t >= 5.99 && judged(+v.a) > .9 && judged(v.a - .05) <= .9, say: 'Chỉ cần 75%. Một judge hơi tốt hơn đồng xu, lặp nhiều vòng, đã đi được rất xa.', win: {v: {a: '0.75'}, t: 6}}]};
ANIM_PLAY.pool = {pick: ['Khoảng 0,04', 'Khoảng 0,20', 'Khoảng 0,53'], right: 2, show: {m: 'g'},
  hunt: [{ask: 'Đổi cách trộn để cả A lẫn B đều còn trên 0,3.', ok: (v, t) => t >= .99 && v.m === 'a', say: 'Trung bình cộng giữ ý kiến của từng teacher, nên A và B đều còn 0,4. Token chung là C lại thành yếu nhất.', win: {v: {m: 'a'}, t: 1}}]};
const skewPull = (A, x) => { const p = .8, m1 = A * p + (1 - A) * x, m2 = A * (1 - p) + (1 - A) * (1 - x); return Math.abs(x * (1 - x) * (1 - A) * ((1 - p) / m2 - p / m1)); };
ANIM_PLAY.skew = {pick: ['Forward KL', 'Skew KL', 'Cả hai kéo như nhau'], right: 0, slide: {a: [.01, .5, .01]},
  hunt: [{ask: 'Đổi $\\alpha$ rồi dừng ở xác suất 0,01, sao cho skew KL còn kéo trên 0,2.', ok: (v, t) => near(t, 2, .05) && skewPull(+v.a, .01) > .2, say: '$\\alpha$ càng nhỏ, skew KL càng giống forward KL. Đổi lại, nó mất dần phần làm dịu gradient.', win: {v: {a: '0.02'}, t: 2}}]};
const ratios = (() => { const r = K.rng(77); return K.seq(40, i => K.gauss(r) * .55 + (i % 8 === 0 ? 1.5 : 0)); })();
ANIM_PLAY.ratioband = {pick: ['Không, bỏ ở cả hai phía nên cân nhau', 'Có thể, vì token bị bỏ không ngẫu nhiên', 'Không, vì phần lớn token vẫn được giữ'], right: 1, slide: {b: [.4, 2.4, .2]},
  hunt: [{ask: 'Tìm dải hẹp nhất mà không bỏ token nào.', ok: (v, t) => { const m = Math.max(...ratios.map(Math.abs)); return t >= 1.99 && m <= +v.b && m > v.b - .2; }, say: 'Phải mở tới 2,2, chỉ vì hai token ở rất xa. Bỏ đúng hai token đó thì trung bình đã rơi từ 0,12 xuống 0,02.', win: {v: {b: '2.2'}, t: 2}}]};
const klShift = (z, d) => { const p = K.sig(z), q = K.sig(z + d); return p * Math.log(p / q) + (1 - p) * Math.log((1 - p) / (1 - q)); };
ANIM_PLAY.trust = {pick: ['Vì learning rate tự thay đổi', 'Vì KL đo độ dài của bước tham số', 'Vì có chỗ softmax nhạy hơn chỗ khác'], right: 2, slide: {z: [0, 4, .5]},
  hunt: [{ask: 'Tìm điểm xuất phát thấp nhất mà dịch logit thêm 2 vẫn chưa vượt ngưỡng.', ok: (v, t) => t >= 4.99 && klShift(+v.z, 2) <= .1 && klShift(v.z - .5, 2) > .1, say: 'Từ logit 2,5, tức khoảng 92%, bước dài 2 vẫn an toàn. Từ 50% thì dịch 1 đã vượt ngưỡng.', win: {v: {z: '2.5'}, t: 5}}]};

/* ---------- Hệ thống ---------- */
ANIM_PLAY.gantt = {pick: ['8 đơn vị', '6 đơn vị', '4 đơn vị'], right: 0, show: {m: 'a'},
  hunt: [{ask: 'Tìm lịch mà vòng 2 được sinh bằng trọng số vừa học xong ở vòng 1.', ok: (v, t) => t >= 5.99 && v.m === 's', say: 'Đồng bộ thì dữ liệu luôn mới, nhưng mất 12 đơn vị thay vì 8. Đó là cái giá của sự tươi mới.', win: {v: {m: 's'}, t: 6}}]};
ANIM_PLAY.versions = {pick: ['Phiên bản 7, vì câu bắt đầu bằng nó', 'Phiên bản 8, vì trọng số đã đổi', 'Cả hai phiên bản cùng sinh từng token'], right: 1, show: {m: 'mix'},
  hunt: [{ask: 'Đổi cách xử lý để mỗi câu chỉ thuộc một phiên bản.', ok: (v, t) => t >= 2.99 && v.m === 'wait', say: 'Sổ sách gọn hơn hẳn. Đổi lại, cả cụm phải đợi câu 3 dài 10 token viết xong.', win: {v: {m: 'wait'}, t: 3}}]};
ANIM_PLAY.wal = {pick: ['Một số batch bị học lại hoặc bị bỏ qua', 'Không mất gì, có trọng số là đủ', 'Mất luôn cả trọng số đã học'], right: 0, show: {m: 'n'},
  hunt: [{ask: 'Cho máy hỏng ở bước 6 mà cuối cùng vẫn khớp với lần chạy đầu.', ok: (v, t) => t >= 3.99 && v.m === 'y', say: 'Checkpoint cho ta điểm quay về. Nhật ký cho ta biết phải đi lại đúng những batch nào.', win: {v: {m: 'y'}, t: 4}}]};
ANIM_PLAY.allreduce = {pick: ['Vì cộng ở một chỗ thì kém chính xác', 'Vì GPU đó sẽ thành nút thắt', 'Vì các GPU khác không được cập nhật'], right: 1,
  hunt: [{ask: 'Tua tới lúc đầu tiên có một GPU giữ đủ tổng 10.', ok: (v, t) => near(t, 3, .02), say: 'Mới nửa chặng đường. Ba lượt gửi để gom tổng, rồi ba lượt nữa để báo cho mọi GPU.', win: {v: {}, t: 3}}]};
ANIM_PLAY.memstack = {pick: ['Khoảng 2 lần', 'Khoảng 4 lần', 'Khoảng 8 lần'], right: 2, show: {m: 'full'},
  hunt: [{ask: 'Vẫn huấn luyện, nhưng giữ tổng bộ nhớ dưới 30 GB.', ok: (v, t) => t >= 2.99 && v.m === 'lora', say: 'LoRA chỉ giữ gradient và trạng thái Adam cho phần adapter nhỏ, nên tổng còn 25 GB.', win: {v: {m: 'lora'}, t: 3}}]};
