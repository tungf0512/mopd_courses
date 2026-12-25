/* Đoán trước, con trượt và thử thách: nửa sau của các hoạt cảnh (từ scaling tới flipchain). */
const last = (t, film) => t >= film.caps.length - 1.01;
const near = (t, k) => Math.abs(t - k) < .12;
const nums = s => (s.replace(/\{,\}/g, ',').match(/-?\d+(,\d+)?/g) || []).map(x => Number(x.replace(',', '.')));

/* ---------- Đo lường, dữ liệu, cách làm thí nghiệm ---------- */
ANIM_PLAY.scaling = {pick: ['Khoảng 5%', 'Khoảng 50%', 'Khoảng 11%'], right: 2, show: {b: '0.05'}, slide: {b: [.02, .11, .01]},
  hunt: [{ask: 'Tìm số mũ nhỏ nhất để compute gấp 10.000 lần làm loss còn dưới một nửa.', ok: (v, t, film) => last(t, film) && 10 ** (-4 * v.b) < .5 && +v.b < .085, say: 'Số mũ 0,08 mới vừa đủ. Bớt được một nửa loss mà phải trả gấp 10.000 lần compute.', win: {v: {b: '0.08'}, t: 4}}]};
ANIM_PLAY.forget = {pick: ['Có, so với đỉnh nó mất 9 điểm', 'Không, 66 vẫn cao hơn 60', 'Không, vì điểm chỉ dẫn vẫn tăng'], right: 0,
  hunt: [{ask: 'Thêm bước phục hồi. Toán lấy lại được bao nhiêu, và kỹ năng nào phải nhường?', ok: (v, t, film) => v.m === 'y' && last(t, film), say: 'Toán từ 66 lên lại 73, còn chỉ dẫn từ 72 xuống 71. Vẫn chưa bằng đỉnh 75.', win: {v: {m: 'y'}, t: 4}}]};
ANIM_PLAY.mixture = {pick: ['50%', '67%', '80%', '90%'], right: 2, show: {w: '0.5'}, slide: {w: [.05, .95, .05]},
  hunt: [{ask: 'Kéo tỉ lệ câu toán tới chỗ token toán và token trò chuyện chia đôi.', ok: (v, t, film) => last(t, film) && Math.abs(4 * v.w / (4 * v.w + 1 - v.w) - .5) < .01, say: 'Chỉ cần 20% số câu là toán. Bốn câu toán đã dài bằng mười sáu câu trò chuyện.', win: {v: {w: '0.2'}, t: 4}}]};
ANIM_PLAY.factorial = {pick: ['Có, chia đều cho hai bên', 'Không, còn thiếu hai ô', 'Có, công thuộc về loss mới'], right: 1,
  hunt: [{ask: 'Tìm trường hợp mà từng thay đổi đứng riêng thì gần như vô ích.', ok: (v, t, film) => v.m === 's' && last(t, film), say: 'Đứng riêng, loss thêm 0 điểm và dữ liệu thêm 1 điểm. Đi cùng nhau chúng thêm 7 điểm. Chỉ nhìn ô “cả hai” thì không thể biết điều này.', win: {v: {m: 's'}, t: 4}}]};
ANIM_PLAY.depgraph = {pick: ['Đúng một cạnh', 'Càng nhiều cạnh càng dễ thấy', 'Mấy cạnh cũng được'], right: 0};
ANIM_PLAY.evtree = {pick: ['Bằng chi phí đã bỏ ra để chạy', 'Tùy kết quả bất ngờ tới đâu', 'Bằng 0'], right: 2};

/* ---------- Diffusion, sinh có che, học tập, robot ---------- */
ANIM_PLAY.denoise = {pick: ['Vẫn tới hai cụm, chỉ nhanh hơn', 'Dồn vào giữa hai cụm', 'Tất cả về cùng một cụm'], right: 1, show: {n: '1'}, slide: {n: [1, 8, 1]},
  hunt: [{ask: 'Tìm số bước ít nhất để cả 46 điểm lọt vào hai vòng tròn mờ.', ok: (v, t, film) => +v.n === 5 && last(t, film), say: 'Năm bước là đủ trong mô hình đồ chơi này. Với bốn bước vẫn còn một điểm kẹt bên ngoài.', win: {v: {n: '5'}, t: 5}}]};
ANIM_PLAY.reveal = {pick: ['Không câu nào', 'Một phần tư', 'Một nửa', 'Tất cả'], right: 2, show: {m: '4'}};
ANIM_PLAY.spacing = {pick: ['Rải ra nhiều ngày', 'Dồn vào một tối', 'Như nhau, vì cùng bốn lần'], right: 0,
  hunt: [{ask: 'Vẫn ôn đủ bốn lần, hãy tìm lịch khiến ngày 30 gần như quên sạch.', ok: (v, t, film) => v.m === 'c' && last(t, film), say: 'Ôn dồn ngày đầu thì tới ngày 30 còn gần 0%. Cùng bốn lần ôn, lịch rải ra giữ được khoảng 54% trong mô hình này.', win: {v: {m: 'c'}, t: 5}}]};
ANIM_PLAY.vla = {pick: ['Ngay khi vật bị dời', 'Sau đúng một bước', 'Khi đã làm xong cả chuỗi'], right: 2, show: {c: '4'}, slide: {c: [1, 8, 1]},
  hunt: [{ask: 'Tìm chuỗi ngắn nhất khiến robot làm hết 8 bước mà vẫn chưa tới được vật.', ok: (v, t, film) => +v.c === 6 && last(t, film), say: 'Với chuỗi 6 bước, robot chỉ nhìn lại ở bước 7. Lúc đó không còn đủ bước để sửa.', win: {v: {c: '6'}, t: 8}},
    {ask: 'Có một chuỗi dài hơn 1 bước mà robot vẫn tới vật ở bước 6, sớm như khi nhìn từng bước. Chuỗi nào?', ok: (v, t) => +v.c === 3 && t >= 5.99, say: 'Chuỗi 3 bước. Lượt nhìn lại rơi đúng lúc vật vừa bị dời, nên đây là gặp may chứ không phải cách làm chắc chắn.', win: {v: {c: '3'}, t: 6}}]};
ANIM_PLAY.verify = {pick: ['Chỉ “0,5” đúng, vì trùng từng chữ', 'Cả hai cùng đúng', 'Chỉ “1/2” đúng, vì là số chính xác'], right: 1,
  hunt: [{ask: 'Đổi bộ kiểm tra để không còn câu đúng nào bị chấm nhầm.', ok: (v, t, film) => v.m === 'norm' && last(t, film), say: 'Ba cách viết của cùng một số đều đạt, còn “0,05” vẫn bị loại. Chuẩn hóa không làm bộ chấm dễ dãi hơn.', win: {v: {m: 'norm'}, t: 4}}]};
ANIM_PLAY.fim = {pick: ['Chỉ đoạn đầu, như khi viết thường', 'Chỉ đoạn cuối, vì nó vừa được đưa lên', 'Cả đoạn đầu lẫn đoạn cuối'], right: 2};
ANIM_PLAY.sepctx = {pick: ['Ở cuối', 'Ở giữa', 'Như nhau, vì mô hình đọc hết'], right: 0};
ANIM_PLAY.budget = {pick: ['Không phần nào, chỉ là tốn thêm', 'Phần teacher tự bớt đi một nửa', 'Những phần còn lại phải nhường chỗ'], right: 2, show: {m: 'c'},
  hunt: [{ask: 'Tìm kế hoạch dành nhiều nhất cho đánh giá. Phần nào phải trả giá?', ok: (v, t, film) => v.m === 'b' && last(t, film), say: 'Đánh giá từ 5 lên 20 đơn vị, nên cập nhật phải từ 50 xuống 35.', win: {v: {m: 'b'}, t: 4}}]};
ANIM_PLAY.question = {pick: ['OPD có hơn SFT ít nhất 3 điểm khi cùng số giờ máy không?', 'OPD có phải là một phương pháp tốt không?', 'OPD có nhiều tiềm năng trong tương lai không?'], right: 0};
ANIM_PLAY.recall = {pick: ['Đọc lại bài thêm một lần', 'Gấp trang lại rồi viết ra', 'Tô màu những câu quan trọng'], right: 1};
ANIM_PLAY.quantline = {pick: ['A, vì thắng ở benchmark 1', 'B, vì trung bình cao hơn', 'Tùy bạn coi trọng benchmark nào'], right: 2, slide: {w: [0, 1, .05]},
  hunt: [{ask: 'Tăng dần trọng số benchmark 1. Dừng ngay khi A vừa vượt B.', ok: (v, t, film) => { const w = +v.w, a = w * 82 + (1 - w) * 55, b = w * 70 + (1 - w) * 71; return last(t, film) && a > b && w < .625; }, say: 'Chỗ đổi ngôi nằm quanh 57%. Hai mô hình không hề thay đổi, chỉ cách bạn cộng điểm thay đổi.', win: {v: {w: '0.6'}, t: 3}}]};

/* ---------- Agentic RL ---------- */
ANIM_PLAY.agentloop = {pick: ['67%, vì hai trên ba tín hiệu báo B', '80%, vì một A triệt tiêu một B', '51%, vì cả ba tín hiệu đều phải đúng'], right: 1, show: {m: 'all'},
  hunt: [{ask: 'Tìm lúc agent chỉ còn tin 20% rằng lỗi nằm ở B.', ok: (v, t) => v.m === 'last' && near(t, 2), say: 'Ở lượt 2, tín hiệu B đầu tiên đã bị quên nên agent lật hẳn sang A. Nếu phải sửa ngay lúc này, nó sửa nhầm file.', win: {v: {m: 'last'}, t: 2}}]};
ANIM_PLAY.sqlenv = {pick: ['SELECT ‘Ada’', 'COUNT(*) >= 2', 'COUNT(*) = 2'], right: 2,
  hunt: [{ask: 'Đổi cách tính điểm rồi xem câu “COUNT(*) = 2” kiếm được bao nhiêu.', ok: (v, t, film) => v.m === 'a' && last(t, film), say: 'Nó được 0,75 điểm dù vẫn sai. Học từ điểm này, policy sẽ thấy câu gần đúng gần như đáng giá bằng câu đúng.', win: {v: {m: 'a'}, t: 5}}]};
ANIM_PLAY.maskrow = {pick: ['Khoảng 89%', 'Khoảng 40%, vì 2 trong 5 đoạn', 'Khoảng 11%'], right: 0, show: {m: '0'}};
ANIM_PLAY.horizon = {pick: ['Dưới 10% số nhóm có tín hiệu', 'Từ 10% tới 90% số nhóm', 'Trên 90% số nhóm'], slide: {q: [.5, .99, .01]},
  right: v => { const p = (+v.q) ** 20, s = 1 - (1 - p) ** 8 - p ** 8; return s < .1 ? 0 : s <= .9 ? 1 : 2; },
  hunt: [{ask: 'Tìm tỉ lệ đúng nhỏ nhất ở mỗi lượt để việc 20 lượt cho ít nhất một nửa số nhóm có tín hiệu.', ok: (v, t, film) => { const p = (+v.q) ** 20; return last(t, film) && 1 - (1 - p) ** 8 - p ** 8 >= .5 && +v.q < .895; }, say: 'Phải tới 89% mỗi lượt. Chỉ kém một điểm phần trăm là quá nửa số nhóm mất tín hiệu.', win: {v: {q: '0.89'}, t: 4}},
    {ask: 'Mỗi lượt đúng trên 95% mà tín hiệu của việc 20 lượt lại ít hơn ở mức 95%. Tìm chỗ đó.', ok: (v, t, film) => { const f = q => { const p = q ** 20; return 1 - (1 - p) ** 8 - p ** 8; }; return last(t, film) && +v.q > .955 && f(+v.q) < f(.95); }, say: 'Khi việc đã quá dễ, nhiều nhóm đúng cả tám câu. Nhóm toàn 1 cũng không dạy được gì, giống nhóm toàn 0.', win: {v: {q: '0.99'}, t: 4}}]};
ANIM_PLAY.steptree = {pick: ['Bị trừ, vì quỹ đạo thất bại', 'Bằng 0, vì chưa có điểm ở bước đó', 'Được cộng, vì nó mở đúng file'], right: v => v.m === 'c' ? 2 : 0, show: {m: 'c'},
  hunt: [{ask: 'Tìm cách chia công trừ nặng nhất cho bước sửa sai, nhưng vẫn trừ oan bước mở file.', ok: (v, t, film) => v.m === 's' && last(t, film), say: 'So trong nhóm cùng trạng thái, bước sửa sai bị trừ 1. Bước mở file vẫn bị $-0{,}58$ vì nó gánh lỗi của bước sau.', win: {v: {m: 's'}, t: 3}}]};
ANIM_PLAY.compact = {pick: ['Lượt 8', 'Lượt 16', 'Lượt 32', 'Lượt 50'], right: 1, show: {m: '0'}};
ANIM_PLAY.tail = {pick: ['87,5%', '50%', '25%'], right: 2,
  hunt: [{ask: 'Đổi cách chạy để cả mười sáu việc xong trước phút 40.', ok: (v, t, film) => v.m === 'r' && last(t, film), say: 'Xong ở phút 34 thay vì phút 56. Việc 28 phút vẫn lâu như cũ, nhưng các máy khác không phải chờ nó xong mới được nhận việc mới.', win: {v: {m: 'r'}, t: 3}}]};
ANIM_PLAY.hackrace = {pick: ['Không, vì mỗi lần bị bắt mất 1 điểm', 'Có, vì vẫn lời hơn làm thật', 'Không, vì 30% là đủ để răn đe'], right: 1, show: {d: '0.3'}, slide: {d: [0, .6, .01]},
  hunt: [{ask: 'Kéo tới tỉ lệ bắt được thấp nhất mà gian lận thôi tăng.', ok: (v, t, film) => last(t, film) && .95 * (1 - v.d) - v.d - .3 <= 0 && +v.d < .345, say: 'Khoảng 33% là chỗ gian lận và làm thật ngang điểm. Nhích lên 34% là gian lận bắt đầu ít đi.', win: {v: {d: '0.34'}, t: 4}}]};

/* ---------- Hệ thống tự cải tiến ---------- */
ANIM_PLAY.rsiladder = {pick: ['Không, nó chỉ tiến sát 20', 'Có, nhưng chậm hơn', 'Có, sau khoảng mười vòng'], right: () => 0, show: {r: '0.5'},
  hunt: [{ask: 'Tìm tỉ số mà sau mười vòng tổng mức tăng vượt 200 điểm.', ok: (v, t, film) => v.r === '1.2' && last(t, film), say: 'Tỉ số 1,2 đưa tổng lên khoảng 260. Sau hai vòng đầu, nó mới chỉ hơn tỉ số 1 đúng 2 điểm.', win: {v: {r: '1.2'}, t: 4}}]};
ANIM_PLAY.selffilter = {pick: ['Vẫn quanh 2%, vì chúng hiếm', 'Dần bị lọc sạch', 'Chúng chiếm phần lớn dữ liệu'], right: () => 2, show: {m: '1'},
  hunt: [{ask: 'Đổi bộ lọc để sau 80 vòng gần như mọi câu đều đúng.', ok: (v, t, film) => v.m === '0' && last(t, film), say: 'Lỗi ngẫu nhiên bớt đi sau mỗi vòng. Chỉ loại câu sai luôn lọt qua mới tích lại.', win: {v: {m: '0'}, t: 5}}]};
ANIM_PLAY.collapse = {pick: ['Khoảng 0,95', 'Khoảng 0,36', 'Vẫn gần 1'], right: () => 1, show: {m: 'r'},
  hunt: [{ask: 'Đổi cách dùng dữ liệu cũ để sau 20 thế hệ, phương sai của lần chạy này không xuống dưới 1.', ok: (v, t, film) => v.m === 'a' && last(t, film), say: 'Lần chạy này ra 1,94. Nếu lấy trung bình nhiều lần thì khoảng 0,92. Giữ dữ liệu thật trong kho giúp chuỗi bản sao không co lại.', win: {v: {m: 'a'}, t: 4}}]};
ANIM_PLAY.propose = {pick: ['Khoảng 50%, vừa sức nhất', 'Gần 0%, càng khó càng tốt', 'Khoảng 26%, hơi khó'], right: () => 2, show: {g: '8'}, slide: {g: [2, 64, 1]},
  hunt: [{ask: 'Kéo $G$ tới chỗ đề được thưởng nhất là đề giải được đúng một nửa số lần.', ok: v => +v.g === 2, say: 'Chỉ khi thử đúng hai lần. Thử càng nhiều, đề khó càng có cơ hội được giải ít nhất một lần.', win: {v: {g: '2'}, t: 2}},
    {ask: 'Tìm $G$ nhỏ nhất đẩy đỉnh xuống dưới 10%.', ok: v => 1 - (+v.g) ** (-1 / (v.g - 1)) < .1 && +v.g < 35.5, say: 'Phải thử 35 lần mỗi đề. Đề khó hơn thì người ra đề được thưởng, còn bạn trả bằng số lần chạy.', win: {v: {g: '35'}, t: 2}}]};
ANIM_PLAY.archive = {pick: ['Nhánh A, vì A đang cao điểm hơn', 'Nhánh nào cũng vậy, cùng một gốc', 'Nhánh B, dù B đang thấp hơn'], right: 2,
  hunt: [{ask: 'Tìm cách chọn đưa được điểm tốt nhất lên 50.', ok: (v, t, film) => v.m === 'a' && last(t, film), say: 'Bản 50 điểm là cháu của B, bản từng thua A 6 điểm. Kho lưu trữ giữ lại cơ hội đó.', win: {v: {m: 'a'}, t: 4}}]};
ANIM_PLAY.takeoff = {pick: ['Rồi, hai đường đã tách rõ', 'Chưa, hai đường trùng khít', 'Khó, chênh lệch cỡ sai số đo'], right: 2,
  hunt: [{ask: 'Tìm kịch bản mà sau 4 năm tốc độ chưa gấp đôi hôm nay.', ok: (v, t, film) => v.l === '1' && last(t, film), say: 'Nó dừng quanh 1,5 lần. Vậy mà sau nửa năm, nó chỉ kém kịch bản bùng nổ 0,09.', win: {v: {l: '1'}, t: 4}}]};
ANIM_PLAY.samestart = {pick: ['28 điểm, bằng mức tăng của sản phẩm', 'Khoảng 1 điểm', '12 điểm, bằng mức tăng mỗi vòng'], right: 1, show: {m: 'i'},
  hunt: [{ask: 'Đổi câu hỏi để 28 điểm trở thành câu trả lời đúng.', ok: (v, t, film) => v.m === 'p' && last(t, film), say: '28 điểm đo sản phẩm, từ 20 lên 48. Con số đó gộp công của mọi vòng, nên không cho biết người cải tiến mới giỏi hơn bao nhiêu.', win: {v: {m: 'p'}, t: 3}}]};

/* ---------- RL mở rộng ---------- */
ANIM_PLAY.chainbonus = {pick: ['Vì nó bám vào 0,01 điểm có ngay', 'Vì nó không bao giờ thử ngẫu nhiên', 'Vì đích không có phần thưởng'], right: 0, show: {m: 'e'}};
ANIM_PLAY.bitflip = {pick: ['Không, vì luôn được 0 điểm', 'Có, vì nó biết mình cách mục tiêu bao xa', 'Có, nếu coi nơi đã tới là mục tiêu'], right: v => v.m === 'h' ? 2 : 0};
ANIM_PLAY.dueling = {pick: ['Có, tăng nhưng ít hơn hành động 1', 'Có, tăng bằng hành động 1', 'Không, vì chưa ai thử chúng'], right: v => v.m === 'd' ? 0 : 2,
  hunt: [{ask: 'Đổi cách biểu diễn. Hành động 1 còn tăng được bao nhiêu so với 0,667 lúc trước?', ok: (v, t, film) => v.m === 'q' && last(t, film), say: 'Chỉ 0,4. Ở dueling, một mẫu đẩy cả $V$ lẫn $A$ nên hành động 1 cũng đi nhanh hơn.', win: {v: {m: 'q'}, t: 3}}]};
ANIM_PLAY.distproj = {pick: ['2,5', '2', '1,5', '1'], right: () => 2, show: {r: '0.5'}, slide: {r: [0, 2, .05]},
  hunt: [{ask: 'Tìm một $r$ khác 0 để sau khi chia lại chỉ còn đúng hai cột.', ok: (v, t, film) => last(t, film) && +v.r > 0 && Math.abs(v.r - Math.round(v.r)) < 1e-6, say: 'Với $r$ nguyên, hai điểm rơi đúng mắt lưới nên không phải chia. Ở các $r$ khác, trung bình vẫn đúng nhưng phân phối bị trải rộng ra.', win: {v: {r: '1'}, t: 3}}]};
ANIM_PLAY.vtrace = {pick: ['1', '0,2', '0,5', '0,6'], right: () => 3, show: {x: '0.2'}, slide: {x: [0, 1, .05]},
  hunt: [{ask: 'Kéo tỉ số bước giữa tới chỗ bước 1 không còn nghe được gì về phần thưởng.', ok: (v, t, film) => last(t, film) && +v.x === 0, say: 'Tỉ số 0 cắt đứt đường đi: đích của bước 1 và bước 2 đứng ở 0,5. Bước 3 vẫn học được vì nó nằm ngay cạnh phần thưởng.', win: {v: {x: '0'}, t: 3}}]};
ANIM_PLAY.options = {pick: ['6 lượt', '10 lượt', '60 lượt như cũ'], right: 0, show: {m: 'o'},
  hunt: [{ask: 'Bỏ option đi. Sau 6 lượt quét, bao nhiêu ô biết đường tới đích?', ok: (v, t, film) => v.m === 'a' && last(t, film), say: 'Chỉ 6 trên 60 ô. Mỗi lượt quét, tin tức lùi về được đúng một ô.', win: {v: {m: 'a'}, t: 6}}]};
ANIM_PLAY.rpscycle = {pick: ['Có, vì bản sau luôn thắng bản trước', 'Có, nhưng tiến chậm dần', 'Không, nó quay về bản đầu'], right: () => 2, show: {m: 'n'},
  hunt: [{ask: 'Đổi đối thủ luyện tập để cuối cùng, đối thủ giỏi nhất ăn được chưa tới 0,02 điểm mỗi ván.', ok: (v, t, film) => v.m === 'h' && last(t, film), say: 'Sau 1.000 lượt đáp lại trung bình lịch sử, chỗ hở còn 0,014 điểm. Chiến lược trung bình đã gần như ra đều búa, bao, kéo.', win: {v: {m: 'h'}, t: 4}}]};
ANIM_PLAY.irl = {pick: ['Khoảng 2 phút, đúng bằng đoạn đi vòng', 'Khoảng 5 phút', 'Khoảng 12 phút, cả quãng đường'], right: () => 1, show: {f: '2'},
  hunt: [{ask: 'Giấu công viên khỏi model rồi chạy tới cuối. Cột công viên còn khớp với người thật không?', ok: (v, t, film) => v.f === '1' && last(t, film), say: 'Model đoán khoảng 33%, còn người thật là 60%. Học thêm bao nhiêu bước cũng không bù được một đặc trưng bị thiếu.', win: {v: {f: '1'}, t: 4}}]};
ANIM_PLAY.lock = {pick: ['256 lần', '16 lần', '9 lần'], right: 2, show: {m: 'w'},
  hunt: [{ask: 'Tìm mã khóa chỉ cần đúng 2 lần thử.', ok: (v, t, film) => film.caps.length === 2 && last(t, film), say: 'Mã này chỉ có một vòng cần nút 2. Số lần thử bằng số vòng đoán sai cộng một.', win: {v: {m: 'e'}, t: 1}}]};
ANIM_PLAY.advmap = {pick: ['MaxRL', 'GRPO', 'RLOO', 'REINFORCE'], right: () => 0, show: {k: '1'}, slide: {k: [1, 7, 1]},
  hunt: [{ask: 'Tìm số câu đúng khiến GRPO và MaxRL cho trọng số y hệt nhau.', ok: (v, t, film) => +v.k === 4 && last(t, film), say: 'Ở $4/8$, cả hai cho $+1$ và $-1$. Càng xa mốc này, chúng càng khác nhau.', win: {v: {k: '4'}, t: 4}},
    {ask: 'Giờ tìm chỗ GRPO phạt mỗi câu sai nặng nhất.', ok: (v, t) => +v.k === 7 && t >= 2.99, say: 'Khi 7 trong 8 câu đúng, câu sai duy nhất nhận $-2{,}65$. MaxRL không bao giờ phạt mỗi câu sai quá $-1$.', win: {v: {k: '7'}, t: 3}}]};
ANIM_PLAY.passk = {pick: ['Policy nhọn, vì nó chắc tay hơn', 'Policy rộng', 'Ngang nhau, vì đủ nhiều lần thử'], right: 1,
  hunt: [{ask: 'Tìm trường hợp mà thử thêm bao nhiêu lần, policy nhọn cũng không vượt được 50%.', ok: (v, t, film) => v.m === 'z' && last(t, film), say: 'Với $p=0$ trên đề khó, thử lại là vô ích. Một chút xác suất còn sót lại mới là thứ để thử nhiều lần khai thác.', win: {v: {m: 'z'}, t: 4}}]};
ANIM_PLAY.macmem = {pick: ['Trọng số của model', 'KV cache và activation', 'LoRA và Adam'], right: () => 1, show: {m: 'b'},
  hunt: [{ask: 'Tìm cấu hình để cả vòng dùng dưới 10 GB.', ok: (v, t, film) => v.m === 'c' && last(t, film), say: 'Còn 7,7 GB. Lượng tử hóa 4 bit bớt 4,6 GB trọng số nhưng không đụng tới activation, nên giờ activation là khoản lớn nhất.', win: {v: {m: 'c'}, t: 4}}]};

/* ---------- MoE từ gốc ---------- */
ANIM_PLAY.experts = {pick: ['Cả hai cùng đứng ở 0', 'Mỗi người về gần một đáp án', 'Cả hai cùng về một đáp án', 'Hai bên số 0, giữ khoảng cách cũ'], right: v => v.m === 'c' ? 1 : 3,
  hunt: [{ask: 'Tìm cách chia lỗi mà trung bình hai người đúng bằng 0 nhưng chẳng ai chuyên việc gì.', ok: (v, t, film) => v.m === 'h' && last(t, film), say: 'Khi sửa lỗi chung, cả hai nhận cùng một lực đẩy. Khoảng cách 0,8 giữ nguyên từ đầu tới cuối.', win: {v: {m: 'h'}, t: 5}}]};
ANIM_PLAY.routergrad = {pick: ['Có, vì router vẫn chấm điểm nó', 'Có, nhưng yếu hơn hai expert đầu', 'Không, vì nó chưa chạy'], right: 2,
  hunt: [{ask: 'Tìm cách tính trọng số khiến expert chưa chạy vẫn bị hạ điểm.', ok: (v, t, film) => v.m === 'f' && last(t, film), say: 'Số ở expert 3 khác 0 vì nó nằm trong mẫu số chung của softmax. Nó chỉ nói “hạ bớt”, không nói expert 3 giỏi hay dở.', win: {v: {m: 'f'}, t: 4}}]};
ANIM_PLAY.capacity = {pick: ['0, vì tám chỗ đủ cho tám token', '3, vì expert 1 quá tải', '1, vì chỉ expert 4 trống'], right: () => 1, show: {c: '1'}, slide: {c: [1, 2.5, .25]},
  hunt: [{ask: 'Tìm hệ số nhỏ nhất để không token nào bị rơi.', ok: (v, t, film) => last(t, film) && Math.ceil(2 * v.c) >= 5 && +v.c < 2.4, say: 'Mỗi expert cần 5 chỗ, tức 20 chỗ cho 8 token. 12 chỗ trống vẫn tốn bộ nhớ và phép tính.', win: {v: {c: '2.25'}, t: 3}}]};
ANIM_PLAY.wakeup = {pick: ['Khoảng 8, như một token', 'Khoảng 128, một nửa', 'Gần như cả 256'], right: 2, show: {k: '8'}, slide: {k: [1, 32, 1]},
  hunt: [{ask: 'Tìm số expert mỗi token gọi, nhỏ nhất, để batch 8 token đã đánh thức quá nửa lớp.', ok: (v, t) => t >= .99 && 256 * (1 - (1 - v.k / 256) ** 8) > 128 && +v.k < 22.5, say: 'Phải gọi 22 expert mỗi token. Tám nhóm 22 expert là 176 lượt gọi, nhưng nhiều lượt trùng nhau.', win: {v: {k: '22'}, t: 1}},
    {ask: 'Batch 512 token gần như luôn đánh thức cả lớp. Tìm $k$ để vẫn còn hơn 10 expert ngủ.', ok: (v, t, film) => last(t, film) && 256 * (1 - v.k / 256) ** 512 > 10, say: 'Chỉ còn cách cho mỗi token gọi đúng 1 expert, khi đó khoảng 34 expert ngủ. Với 2 expert, số ngủ chưa tới 5.', win: {v: {k: '1'}, t: 4}}]};
ANIM_PLAY.replay = {pick: ['Vì router chọn expert ngẫu nhiên', 'Vì trainer đọc các token theo thứ tự khác', 'Vì sai số làm tròn đảo hai điểm sát nhau'], right: 2,
  hunt: [{ask: 'Đổi trainer để hai đường trùng nhau ở cả sáu lớp.', ok: (v, t, film) => v.m === 'r' && last(t, film), say: 'Trainer thôi tự chọn, nó đọc lại danh sách expert đã ghi. Trọng số trộn vẫn được tính lại từ đầu.', win: {v: {m: 'r'}, t: 4}}]};

/* ---------- Diffusion và flow matching từ gốc ---------- */
ANIM_PLAY.flowmap = {pick: ['Cách tâm mới dưới 1,5', 'Cách tâm mới đúng 1,5', 'Cách tâm mới trên 1,5'], right: v => +v.s < .999 ? 0 : +v.s < 1.001 ? 1 : 2, slide: {s: [.5, 2, .1]},
  hunt: [{ask: 'Tìm độ rộng để hạt xanh lá, xuất phát ở $-1$, chỉ phải đi đúng 1 đơn vị.', ok: (v, t, film) => last(t, film) && Math.abs(2 - v.s) < 1e-6, say: 'Độ rộng 2. Hạt xanh lá đi 1 đơn vị, hạt cam đi 3,5. Cùng một phép biến đổi mà mỗi chỗ một vận tốc.', win: {v: {s: '2'}, t: 4}}]};
ANIM_PLAY.ddpmpost = {pick: ['Gợi ý từ $x_0$', 'Gợi ý từ $x_t$', 'Hai gợi ý ngang nhau'], right: 0, slide: {x: [-1, 1.8, .1]},
  hunt: [{ask: 'Kéo $x_t$ tới chỗ hai gợi ý gần như trùng nhau.', ok: (v, t, film) => last(t, film) && Math.abs(v.x / Math.sqrt(.8) - Math.sqrt(.9)) < .1, say: 'Hai nguồn đồng ý thì tâm gần như đứng yên. Đường gộp vẫn hẹp hơn cả hai, vì độ chính xác cộng lại thành 14.', win: {v: {x: '0.8'}, t: 3}}]};
ANIM_PLAY.tweedie = {pick: ['Về $+1$, vì điểm đó gần hơn', 'Về gần giữa', 'Ra xa cả hai điểm gốc'], right: 1, show: {s: '2'}, slide: {s: [.4, 2.5, .1]},
  hunt: [{ask: 'Tua tới $x=0{,}3$ (bước 3), rồi giảm nhiễu tới khi điểm gốc được đoán trên 0,9.', ok: (v, t) => near(t, 2) && Math.tanh(.3 / v.s / v.s) > .9, say: 'Khi $\\sigma=0{,}4$, chỉ lệch 0,3 về bên phải là đủ để đoán 0,95. Cũng chỗ đứng đó, $\\sigma=2$ chỉ cho 0,07.', win: {v: {s: '0.4'}, t: 2}}]};
ANIM_PLAY.odesde = {pick: ['Luôn bốn kết quả khác nhau', 'Có thể nhiều kết quả', 'Đúng một kết quả'], right: v => v.m === 's' ? 1 : 2,
  hunt: [{ask: 'Bạn muốn chạy lại và ra đúng kết quả cũ. Chọn bộ lấy mẫu nào?', ok: (v, t, film) => v.m === 'o' && last(t, film), say: 'ODE: điểm đầu quyết định điểm cuối. Đổi lại, bốn lần chạy không cho bạn thứ gì để so sánh.', win: {v: {m: 'o'}, t: 4}}]};
ANIM_PLAY.avgvel = {pick: ['Trung bình có trọng số của chúng', 'Vận tốc của đường đông nhất', 'Tổng của các vận tốc'], right: 0, slide: {x: [-1, 1, .1]},
  hunt: [{ask: 'Kéo điểm xét tới chỗ mạng trả lời vận tốc 0, dù không đường nào đứng yên.', ok: (v, t) => t >= 1.99 && Math.abs(v.x) < 1e-6, say: 'Ngay giữa, một nửa đi lên với vận tốc 2 và một nửa đi xuống với $-2$. Trung bình là 0, vận tốc mà không đường nào có.', win: {v: {x: '0'}, t: 2}}]};
ANIM_PLAY.fewstep = {pick: ['Tới đích gần nó nhất', 'Rải đều từ $-1$ tới $+1$', 'Tới 0, giữa hai đích'], right: 2, show: {n: '1'}, slide: {n: [1, 8, 1]},
  hunt: [{ask: 'Tìm số bước ít nhất để các điểm còn cách đích chưa tới 0,1.', ok: (v, t, film) => last(t, film) && nums(film.caps.at(-1))[0] < .1 && +v.n < 3.5, say: 'Ba bước, còn cách đích 0,09. Thêm mỗi bước, vận tốc được tính lại ở chỗ mới nên hướng đi rõ dần.', win: {v: {n: '3'}, t: 4}}]};
ANIM_PLAY.guide = {pick: ['Quanh 1, đúng tâm của lớp', 'Quanh 8, theo đúng hệ số', 'Quanh 2, vượt hẳn tâm của lớp'], right: 2};
ANIM_PLAY.dmd = {pick: ['Luôn ở cụm lớn bên trái', 'Tùy chỗ nó xuất phát', 'Luôn ở đúng giữa hai cụm'], right: 1, slide: {x: [-3, 3, .1]},
  hunt: [{ask: 'Đi từ $+3$ dần về trái. Tìm chỗ gần $+3$ nhất mà student thoát khỏi cụm nhỏ.', ok: (v, t, film) => last(t, film) && +v.x > .75 && nums(film.caps.at(-1)).at(-1) > 1, say: 'Tại 0,8 nó còn trải ra tới cụm lớn, tại 0,9 nó đã kẹt bên phải. Chỗ xuất phát nhích 0,1 mà đích đến đổi hẳn.', win: {v: {x: '0.8'}, t: 4}}]};
ANIM_PLAY.flowrl = {pick: ['Vẫn học được, vì ảnh vẫn được chấm', 'Không học được gì', 'Học được, nhưng chậm hơn'], right: 1, show: {a: '0'}};

/* ---------- Ghi chép thực chiến ---------- */
ANIM_PLAY.grouprew = {pick: ['Không đổi', 'Lớn gấp 10', 'Lớn gấp 100'], right: 0, slide: {n: [0, 8, 1]},
  hunt: [{ask: 'Tìm số câu đúng khiến mỗi câu sai bị phạt nặng nhất.', ok: (v, t) => +v.n === 7 && t >= 1.99, say: 'Khi bảy câu kia đều đúng, câu sai duy nhất nhận $-2{,}65$. Phạt nặng hay nhẹ là do cả nhóm quyết định.', win: {v: {n: '7'}, t: 2}},
    {ask: 'Cả nhóm trả lời hoàn hảo mà vẫn không học được gì. Tìm chỗ đó.', ok: (v, t) => +v.n === 8 && t >= 1.99, say: 'Tám câu đều đúng thì độ lệch chuẩn bằng 0. Nhóm toàn 1 cũng câm lặng như nhóm toàn 0.', win: {v: {n: '8'}, t: 2}}]};
ANIM_PLAY.switches = {pick: ['Có, đề nào cũng lên từ từ', 'Không, mọi đề bật cùng một lúc', 'Không, mỗi đề bật trong quãng ngắn'], right: 2, slide: {w: [.2, 2, .05]},
  hunt: [{ask: 'Kéo độ khó tới chỗ ở compute 2,5, cả 21 đề giải được đều đã bật.', ok: (v, t, film) => t >= 2.99 && film.caps[3].includes('có 21 đề đã bật'), say: 'Bộ đề càng đồng đều, các công tắc càng bật gần nhau và đường trung bình càng dốc. Hình dạng đường cong nói về bộ đề nhiều như về model.', win: {v: {w: '0.2'}, t: 3}}]};
ANIM_PLAY.twostate = {pick: ['Dao động qua lại quanh 0', 'Đi lên mãi', 'Đứng yên ở 0'], right: v => v.m === 'd' ? 2 : 1,
  hunt: [{ask: 'Dữ liệu 50/50 không nhúc nhích được. Đổi tỉ trọng để giá trị vượt 90%.', ok: (v, t, film) => v.m === 'c' && last(t, film), say: 'Chỉ đổi trọng số theo nơi triển khai, giá trị đã đạt 95,3%. Dữ liệu vẫn là dữ liệu cũ.', win: {v: {m: 'c'}, t: 3}}]};
ANIM_PLAY.drift = {pick: ['Không, nó trôi dần về một token', 'Có, vẫn 25% mỗi token', 'Không, nó dao động quanh 25%'], right: v => v.m === 'n' ? 0 : 1,
  hunt: [{ask: 'Tìm cách cập nhật để sau 400 bước cả bốn token vẫn ở 25%.', ok: (v, t, film) => v.m === 'c' && last(t, film), say: 'Trừ đi score trung bình là đủ. Khi mọi điểm bằng nhau thì không còn lực nào kéo policy đi.', win: {v: {m: 'c'}, t: 4}}]};
ANIM_PLAY.bf16grid = {pick: ['1 bước, bước nào cũng được ghi', 'Khoảng 122 bước, trọn một vạch', 'Khoảng 61 bước, nửa vạch'], right: 2, show: {m: 'o'},
  hunt: [{ask: 'Tìm cách đi mà sau 200 bước, bản bf16 vẫn chưa nhúc nhích.', ok: (v, t, film) => v.m === 'z' && last(t, film), say: 'Các bước đẩy qua kéo lại nên tổng chỉ lệch $12\\times10^{-6}$. Trainer cập nhật 200 lần mà máy sinh không thấy gì.', win: {v: {m: 'z'}, t: 4}}]};

/* ---------- Agentic RL, phần hai ---------- */
ANIM_PLAY.loopfind = {pick: ['Không, vì ba lệnh viết khác nhau', 'Có, hai lượt', 'Có, cả ba lượt'], right: () => 1, show: {m: 'l'},
  hunt: [{ask: 'Chuyển sang quỹ đạo không phí lượt nào. Phần thưởng cuối có cao hơn không?', ok: (v, t, film) => v.m === 'd' && last(t, film), say: 'Vẫn là 1. Chỉ nhìn điểm cuối thì hai quỹ đạo giống hệt nhau, phải mở từng lượt ra mới thấy khác.', win: {v: {m: 'd'}, t: 5}}]};
ANIM_PLAY.dials = {pick: ['Hai hoặc ba', 'Chỉ một', 'Tám'], right: 0, show: {p: '0.62'}, slide: {p: [.3, .95, .01]},
  hunt: [{ask: 'Kéo tỉ lệ đạt tới chỗ ghép 8 yêu cầu lại đưa hơn 78% số đề vào dải hữu ích.', ok: (v, t, film) => last(t, film) && nums(film.caps[4]).at(-3) > 78, say: 'Ở quanh 84%, $0{,}84^8\\approx0{,}25$, tức trung bình 2 lần đạt trong 8. Model giỏi lên thì phải ghép thêm yêu cầu.', win: {v: {p: '0.84'}, t: 4}}]};
ANIM_PLAY.patchgate = {pick: ['Nhóm F2P, test vốn trượt', 'Nhóm P2P, test vốn đạt', 'Không nhóm nào'], right: 1, show: {m: 'l'},
  hunt: [{ask: 'Tìm bài nộp bị chính nhóm F2P chặn lại.', ok: (v, t, film) => v.m === 'n' && last(t, film), say: 'Không sửa gì thì P2P vẫn đạt hết, chỉ F2P trượt. Mỗi nhóm chặn một kiểu bài nộp dối khác nhau.', win: {v: {m: 'n'}, t: 4}}]};
ANIM_PLAY.repack = {pick: ['Dồn cả sáu quỹ đạo về một máy', 'Bỏ sáu quỹ đạo dở rồi viết lại', 'Chờ quỹ đạo ngắn nhất viết xong'], right: 0, show: {m: 'r'},
  hunt: [{ask: 'Tìm cách xử lý khiến chỉ 6 trên 16 chỗ bận tới tận cuối.', ok: (v, t, film) => v.m === 'w' && last(t, film), say: 'Mười chỗ trống nằm không chỉ vì vài quỹ đạo dài. Dồn máy đưa số chỗ bận lên 14.', win: {v: {m: 'w'}, t: 3}}]};
ANIM_PLAY.leangoals = {pick: ['Không còn, bài đã xong', 'Hai mục tiêu', 'Vẫn một mục tiêu'], right: 1, show: {m: 'f'},
  hunt: [{ask: 'Tìm bài nộp biên dịch không lỗi mà bộ chấm chặt vẫn từ chối.', ok: (v, t, film) => v.m === 'a' && last(t, film), say: 'Bài này khai chính điều cần chứng minh thành tiên đề. Muốn bắt được nó, bộ chấm phải đọc cả danh sách tiên đề.', win: {v: {m: 'a'}, t: 3}}]};

/* ---------- Distillation, lý thuyết thông tin, decoding ---------- */
ANIM_PLAY.teachsteps = {pick: ['Mười bước, vì bước nào cũng dễ', 'Hai bên bằng nhau', 'Một cú nhảy'], right: 2,
  hunt: [{ask: 'Tìm lời giảng có độ bất ngờ trung bình thấp nhất. Nó có dễ theo hơn không?', ok: (v, t) => v.m === 'p' && t >= 1.99, say: 'Trung bình tụt xuống 0,15 nat chỉ nhờ 20 câu thừa. Cú nhảy vẫn cao y nguyên, nên học trò vẫn vấp ở đó.', win: {v: {m: 'p'}, t: 2}},
    {ask: 'Giờ tìm lời giảng không có chỗ nào để vấp.', ok: (v, t, film) => v.m === 's' && last(t, film), say: 'Mười bước nhỏ, bước nào cũng 0,69 nat. Muốn đo độ dễ theo, hãy nhìn bước gập ghềnh nhất thay vì xác suất cả bài.', win: {v: {m: 's'}, t: 3}}]};
ANIM_PLAY.langgap = {pick: ['Lần 1', 'Lần 3', 'Lần 4'], right: 0,
  hunt: [{ask: 'Đổi quy tắc chọn để giữ được tiếng Thái. Phải trả bao nhiêu điểm tiếng Lào?', ok: (v, t, film) => v.m === 'b' && last(t, film), say: 'Chỉ mất 0,4 điểm tiếng Lào mà giữ thêm được 42,5 điểm tiếng Thái.', win: {v: {m: 'b'}, t: 5}}]};
ANIM_PLAY.tokshare = {pick: ['50%', '67%', '80%'], right: 2, show: {m: 'h'},
  hunt: [{ask: 'Đổi cách chia đề để hai teacher nắm số token bằng nhau.', ok: (v, t, film) => v.m === 'b' && last(t, film), say: 'Hai câu dài và tám câu ngắn đều là 120 token. Lúc này KL của hai bên cũng giảm ngang nhau.', win: {v: {m: 'b'}, t: 3}}]};
ANIM_PLAY.arith = {pick: ['Khoảng 0,42', 'Khoảng 0,05', 'Khoảng 0,14'], right: v => ({AAA: 0, BBA: 1, AAB: 2})[v.s],
  hunt: [{ask: 'Tìm văn bản gửi đi tốn nhiều nhất 3 bit.', ok: (v, t, film) => v.s === 'AAA' && last(t, film), say: 'Văn bản dễ đoán giữ đoạn thẳng rộng. Đoạn càng rộng thì càng ít bit để chỉ vào bên trong nó.', win: {v: {s: 'AAA'}, t: 4}}]};
ANIM_PLAY.twolines = {pick: ['Cộng log-xác suất', 'Cộng xác suất', 'Cả hai đường đều vậy'], right: 0, show: {m: 'e'},
  hunt: [{ask: 'Tìm đường nối mà token 2 đứng yên ở 9% suốt dọc đường.', ok: (v, t, film) => v.m === 'm' && last(t, film), say: 'Cộng xác suất giống như mỗi lần tung đồng xu để chọn nghe một teacher. Không teacher nào thích token 2 nên nó không nổi lên.', win: {v: {m: 'm'}, t: 4}}]};
ANIM_PLAY.flipchain = {pick: ['Xuống khoảng 33%', 'Đứng yên ở 60%', 'Lên khoảng 75%', 'Lên khoảng 95%'], right: v => ({'0.1/0.8': 0, '0.15/0.95': 2, '0.4/0.98': 3})[v.m],
  hunt: [{ask: 'Tìm kiểu sửa đưa tỉ lệ đúng vượt 90% trong năm vòng.', ok: (v, t, film) => last(t, film) && nums(film.caps[5]).at(-1) > 90, say: 'Chỉ kiểu sửa có thông tin mới làm được, và nó đạt 92,9%. Tự soi lại thì tới vòng 5 mới được 70,1%.', win: {v: {m: '0.4/0.98'}, t: 5}}]};
