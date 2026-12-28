@lesson ov-failures | OV10 | Khi OPD Hỏng: Đọc Độ Dài Câu, Hóa Đơn FLOPs Và Cái Trần
@sig meaning.h3.p.p.p.anim.h3.p.p.ul.p.h3.p.formula.p.p.p.h3.p.p.formula.p.p.h3.p.p.formula.p.p.h3.p.ul.p.h3.p.formula.p.p.p.h3.p.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Khi OPD hỏng: đọc độ dài câu, hóa đơn FLOPs và cái trần
@short
Khi OPD hỏng: đọc triệu chứng
@lede
Student và teacher cùng muốn dừng câu, vậy mà student bị phạt $-6{,}68$ điểm vì đã dừng. Bài này đi khám những ca OPD như thế: nhìn triệu chứng, lần ra nguyên nhân, rồi tính xem chạy tiếp có đáng tiền không.
@studio
- Giải thích cho người mới vì sao hai mô hình dùng chung tokenizer, cùng muốn dừng, mà học xong student lại viết mãi.
- Một câu có 4 token mở đầu điểm $+0{,}3$ và 8 token lập luận điểm $-0{,}4$. Tính tổng và trung bình khi viết đủ, khi dừng sau mở đầu, và khi thêm 20 token điểm 0.
- Bạn có student 2 tỉ tham số và hai teacher để chọn: một mô hình ngoài 30 tỉ, hoặc checkpoint RL của chính student. Lập hóa đơn mỗi token cho từng cách, rồi kể ba số bạn sẽ theo dõi trong 50 bước đầu.
@body

[[0 meaning]]
.why Đường điểm trong OPD có thể đi lên trong lúc mô hình hỏng dần. Bài này cho bạn vài phép đo rẻ để nhận ra chuyện đó sớm, biết nên soát chỗ nào trước, và biết khi nào GRPO là lựa chọn đỡ tốn hơn.
.learn
- Tính điểm một câu theo tổng và theo trung bình, rồi chỉ ra student lách được ở đâu.
- Giải thích vì sao lệch token dừng làm câu dài mãi, và vì sao phải sửa ở chỗ chấm.
- Lập hóa đơn FLOPs cho GRPO và OPD, và đọc pass@$K$ để biết OPD đã cho thêm điều gì.
.pre KD2 về cách chấm từng token, SD1 về xác suất dừng, S1 về cách đếm FLOP, OV9 về dấu của tổng điểm.
.next OV11 dùng các triệu chứng ở đây để chọn núm vặn. C1 đo RLVR bằng cùng thước pass@k, MR9 bàn cách so hai phương pháp cho công bằng.
[[/]]

## OV10.1 | Điểm vẫn tăng, bệnh vẫn nặng

Hãy hình dung ba lần chạy OPD có cùng một biểu đồ đẹp: điểm teacher chấm cho student tăng đều. Lần một, student chỉ còn viết “Ta được cho bài toán sau” rồi dừng. Lần hai, gần như câu nào cũng chạm giới hạn độ dài. Lần ba, độ chính xác lên thật, nhưng tiền máy gấp hơn hai lần GRPO.

Ta sẽ khám từng ca như bác sĩ: đo trước, đoán sau. Cạnh đường điểm, luôn đặt ba số: độ dài câu, tỉ lệ câu bị cắt vì chạm giới hạn, và độ chính xác. Nhóm Wang và cộng sự ([Demystifying OPD](https://arxiv.org/abs/2607.13399)) thấy điểm tổng hợp vẫn leo lên trong lúc độ chính xác rơi. Chỉ tin đường điểm là lỗi rất tự nhiên, vì ở GRPO điểm chính là đúng hay sai. Trong OPD, điểm chỉ nói teacher có thích các token ấy không.

Năm bài báo dùng ở đây đều là bản in trước, chưa được nhiều nhóm lặp lại.

[[5 anim]]
% scene=ov10eos id=anim-ov-failures-1
.lens Nhìn token dừng quen thuộc của student mất dần xác suất trong lúc token của teacher vẫn nằm sát 0. Rồi đổi sang cách gộp hai token và so số token viết thừa.
[[/]]

## OV10.2 | Cùng một câu, chấm ra bốn con số

Mỗi token nhận điểm $\log\pi_T-\log\pi_\theta$. [OV9.2](lesson:ov-rewards) đã tính: tại mỗi chỗ, điểm ấy có trung bình không bao giờ dương. Vì vậy cộng tổng thì viết ngắn có lợi. Chia cho độ dài có chữa được không? Ta thử bằng số tự đặt.

Hai câu trả lời đều dài 15 token. Năm token mở đầu kiểu “Ta được cho…” được khen $+0{,}2$ mỗi token. Mười token lập luận bị chê: $-0{,}2$ mỗi token ở câu đúng, $-0{,}5$ ở câu sai.

- Câu đúng: tổng $1-2=-1$, trung bình $-0{,}067$.
- Câu sai: tổng $1-5=-4$, trung bình $-0{,}267$.
- Dừng ngay sau mở đầu: tổng $+1$, trung bình $+0{,}2$.
- Câu sai thêm 10 token vô hại điểm 0: tổng vẫn $-4$, trung bình còn $-0{,}16$.

Câu bỏ dở đứng đầu ở cả hai cách. Với trung bình, câu sai còn khá lên mà không sửa chữ nào, và độn đủ 46 token thì nó vượt cả câu đúng.

## OV10.3 | Hai lối tắt: độn chữ và cắt sớm

Bài báo gọi lối thứ nhất, câu dài mãi, là Mode A. Gọi $A_{\text{core}}$ là tổng điểm âm của phần lập luận dài $T_0$ token, còn $\bar a_{\text{filler}}$ là điểm trung bình của chữ độn. Khi câu dài $T$ token:

[[13 formula]]
% công thức (giữ nguyên): \bar a=\frac{A_{\text{core}}}{T}+\frac{T-T_0}{T}\,\bar a_{\text{filler}}
.cap Điểm trung bình gồm phần lập luận chia cho cả câu, cộng điểm của chữ độn nhân với tỉ lệ chữ độn trong câu.
[[/]]

Chữ độn có điểm gần 0 thì $T$ càng lớn, $\bar a$ càng gần 0. Lối thứ hai là Mode B: câu ngắn lại, giữ đoạn mở đầu được khen và né phần lập luận rủi ro.

Nhiều bản cài đặt chỉ cho mỗi token nhận điểm của chính nó, như ở [KD2.4](lesson:kd-estimators). Khi ấy token độn điểm 0 không được đẩy lên. Thứ bị mất là lực phạt: token sai có điểm $-0{,}5$ chỉ còn góp $0{,}020$ thay vì $0{,}033$, vì mẫu số tăng từ 15 lên 25. Đây là phép chia ở [PG5.3](lesson:pg-weighting): chia cho độ dài là đổi sang mục tiêu khác.

Nhóm tác giả thử hai cách không tốn thêm máy: chặn điểm trong một khoảng, hoặc nén bằng $\operatorname{sign}(x)\ln(1+|x|)$, biến $-8$ thành $-2{,}20$. Student là Qwen3-1.7B-Base, đo trung bình bảy bộ đề toán. Với teacher Qwen3-1.7B-GRPO, OPD thường được 28,1, chặn được 28,6, nén được 30,4. Với teacher Qwen3-4B-GRPO thì chặn lại hơn: OPD thường 26,7, chặn 28,1, nén 26,8. Cái giá của việc chặn đã có ở [KC2.6](lesson:kc-clipped-signals). Cả hai cách làm món lợi nhỏ đi, còn phép chia cho $T$ vẫn nằm đó.

## OV10.4 | Muốn dừng, nhưng bằng token khác

Có một ca viết mãi mà nguyên nhân nằm ngay ở token cuối. Theo Yang và cộng sự ([When EOS Tokens Disagree](https://arxiv.org/abs/2609.20511)), Qwen3-1.7B-Base quen kết thúc bằng `<|endoftext|>`, còn teacher Qwen3-4B quen dùng `<|im_end|>`. Hai mô hình chung một tokenizer và cùng muốn dừng.

Gọi hai token ấy là $A$ và $B$. Số minh họa: ở cuối câu, student cho $A$ xác suất $0{,}8$ và $B$ khoảng $10^{-11}$. Teacher cho $A$ $0{,}001$ và $B$ $0{,}899$. Student dừng bằng $A$ và nhận điểm

[[20 formula]]
% công thức (giữ nguyên): \ln\frac{0{,}001}{0{,}8}=-6{,}68
.cap Log của xác suất teacher chia cho xác suất student, tính riêng cho token $A$.
[[/]]

Teacher muốn dừng tới $0{,}9$, vậy mà student bị phạt vì dừng. Với nhãn mềm và forward KL ở [KD1.3](lesson:kd-distributions), gradient là student trừ teacher, nên $B$ được kéo lên ngay. Reverse KL lại nhân mọi lực với xác suất của student, nên tính đủ từ vựng cũng khó kéo nổi $B$. Câu cuối này là lập luận từ công thức, nhóm tác giả chưa thử bằng thí nghiệm. Với cách chấm từng token mà họ có thử, xác suất của token dừng quen thuộc rơi từ khoảng $0{,}8$ xuống gần 0, và câu dài ra theo.

[SD1.7](lesson:sd-sequences) cho ta cách đổi xác suất dừng thành độ dài. Nếu mỗi bước dừng với xác suất $s$, số token viết thừa trung bình là $(1-s)/s$. Với $s=0{,}8$ là $0{,}25$ token. Với $s=0{,}02$ là 49 token.

## OV10.5 | Vì sao thêm $B$ vào danh sách dừng chưa đủ?

Cách sửa dễ nghĩ tới nhất: báo cho máy sinh câu rằng gặp $A$ hay $B$ đều dừng. Nhóm tác giả thử, và câu vẫn dài ra gần y như cũ. Student viết $B$ với xác suất $10^{-11}$ nên gần như không bao giờ dùng tới $B$, còn điểm của $A$ vẫn là $-6{,}68$.

Phải sửa ở chỗ chấm. Coi $A$ và $B$ là một hành động “dừng”, cộng xác suất của chúng ở cả hai mô hình rồi mới lấy tỉ số:

[[26 formula]]
% công thức (giữ nguyên): \ln\frac{0{,}001+0{,}899}{0{,}8}=+0{,}12
.cap Tử số là toàn bộ ý muốn dừng của teacher, mẫu số là của student. Phần $10^{-11}$ của student quá nhỏ nên được bỏ qua.
[[/]]

:::slow Gộp lại thì vì sao điểm đổi dấu?
Thử với mười tờ phiếu. Student bỏ 8 tờ ghi “dừng kiểu $A$” và 2 tờ ghi “viết tiếp”. Teacher bỏ 9 tờ ghi “dừng kiểu $B$” và 1 tờ ghi “viết tiếp”.

Đếm theo từng dòng chữ thì ở dòng “dừng kiểu $A$”, student có 8 còn teacher có 0. Student bị nhắc là dùng quá nhiều. Đếm theo ý, bỏ qua chữ “kiểu”, thì student có 8 phiếu dừng còn teacher có 9. Student được nhắc dừng nhiều hơn một chút. Phiếu không đổi, chỉ cách xếp chồng đổi.
:::

Hình phạt thành lời khen nhẹ. Trên Qwen3, Llama 3.2 và Gemma 3, cách gộp này làm độ dài và tỉ lệ bị cắt giảm rõ. Riêng ở Gemma 3, hai mô hình khai báo cùng một tập token dừng mà vẫn lệch, vì mỗi bên quen dùng một token trong tập.

Chỉ gộp những token thật sự cùng nghĩa. Với agent, “hết lượt nói” và “chuyển sang gọi công cụ” là hai việc khác nhau, và bài báo chưa thử trường hợp đó. Gộp EOS cũng không chữa hết: ở K2-Horizon, học từ bản pretrain, câu vẫn dài trở lại về cuối dù đã gộp. Nguyên nhân còn để ngỏ.

:::far Gộp token dừng là bỏ đi phần KL bên trong nhóm
[KL1.1](lesson:kl-partitions) tách KL thành hai phần: giữa các nhóm và bên trong từng nhóm. Dùng số ở trên, reverse KL đầy đủ tại vị trí cuối câu khoảng $5{,}49$ nat. Coi $A$, $B$ là một nhóm thì còn $0{,}04$. Phần chênh $5{,}44$ nằm trọn bên trong nhóm “dừng”, tức chỉ đo chuyện dừng bằng token nào. Ở KL1.1, mất phần ấy là mất thông tin. Ở đây ta cố ý bỏ nó, vì hai token cùng nghĩa.
:::

## OV10.6 | Ba lỗi nên soát trước khi đổi thuật toán

Fu và cộng sự ([Revisiting OPD](https://arxiv.org/abs/2603.25562)) dùng student Qwen2.5-7B-Instruct và teacher OpenThinker3-7B.

- **Token đặc biệt lệch nhau.** Che các token ấy khỏi loss đưa điểm trung bình năm bộ đề toán từ 36,4 lên 40,7. Che thì student thôi bị phạt oan. Gộp như mục trên thì nó còn được dạy lúc nào nên dừng.
- **Rollout quá phóng túng.** Lấy mẫu không giới hạn thỉnh thoảng rút phải token rất hiếm, dẫn tới tiền tố lạ với teacher. Chỉ so trên top-$K$ của teacher, AIME24 đạt 17,7, kém mức 20,4 của cách chấm một token. Lấy mẫu kèm top-p thì được 23,6.
- **Top-$K$ quên chia lại.** Giữ $K$ token rồi phải chia để xác suất mỗi bên cộng lại bằng 1. Bỏ bước này, huấn luyện của họ sụp nhanh. [KD2.5](lesson:kd-estimators) gợi ý vì sao: giữ đúng một token với student $0{,}5$ và teacher $0{,}8$, tổng là $0{,}5\ln(0{,}5/0{,}8)\approx-0{,}235$, một “khoảng cách” âm mà optimizer cứ thế đào sâu.

Họ còn gặp student lặp mãi một đoạn mà teacher vẫn đồng ý từng token: thấy đoạn ấy ba lần rồi thì đoán lần thứ tư rất dễ. Muốn bắt lỗi này, hãy đếm đoạn lặp trực tiếp.

## OV10.7 | Hóa đơn cho mỗi token

[S1](lesson:sys-accounting) tính $6N$ FLOP cho một token huấn luyện. Trong RL còn phải sinh ra token ấy. Gọi $N_s$ và $N_t$ là số tham số của student và teacher. Liu và cộng sự ([Unpacking the Compute Efficiency](https://arxiv.org/abs/2611.08453)) kê sổ mỗi token: sinh $2N_s$, tính lại log-xác suất $2N_s$, cập nhật $6N_s$. OPD trả thêm một lượt đọc của teacher, $2N_t$.

[[35 formula]]
% công thức (giữ nguyên): f_{\text{GRPO}}=10N_s,\qquad f_{\text{OPD}}=10N_s+2N_t
.cap Hai phương pháp trả cùng một khoản cho student. OPD trả thêm một lượt forward của teacher.
[[/]]

Student 4 tỉ, teacher 32 tỉ: GRPO tốn 40 tỉ FLOP mỗi token, OPD tốn $40+64=104$ tỉ, gấp 2,6 lần. Nếu chỉ ghi $6N_s$ cho student, bạn sẽ ra 3,7 lần, vì quên lượt sinh và lượt tính lại mà cả hai phương pháp cùng phải trả.

Độ dài nhân thẳng vào hóa đơn. Với student Qwen3-4B-Base và teacher Qwen3-4B bật chế độ suy nghĩ, mỗi token chỉ đắt gấp 1,2 lần. Nhưng câu của OPD chạm giới hạn 7.168 token, còn câu của GRPO lúc kết thúc dài trung bình 3.813. Ta tự nhân lại: một câu cuối kỳ đắt gấp khoảng 2,3 lần.

Kết quả chung trong bài báo ấy: với teacher ngoài và 8 câu mỗi đề, OPD thua GRPO về độ chính xác ở cùng số FLOP. Giảm còn 1 câu mỗi đề thì OPD thắng khi chỉ học toán, rồi lại thua ở code và mất lợi thế khi trộn toán với code.

## OV10.8 | Khi teacher là chính mình sau RL

Giờ lấy teacher là checkpoint GRPO của chính student. Qwen3-4B-Base cần 10,1 EFLOP (một EFLOP là $10^{18}$ phép tính) để GRPO đưa điểm toán trung bình lên 33,9%. Học lại từ checkpoint ấy tốn 1,62 EFLOP với 8 câu mỗi đề, rẻ hơn 6 lần, và 0,2 EFLOP với 1 câu mỗi đề, rẻ hơn 50 lần. Câu cũng không phình ra.

Con số 50 chưa tính tiền tạo teacher, câu hỏi của [NE1.6](lesson:ne-efficiency). Cộng cả vào là 10,3 EFLOP, để có thứ bạn đã cầm trong tay từ mốc 10,1.

Món lời thật nằm ở việc gộp nhiều chuyên gia, tức MOPD ở [bài 6](lesson:mopd). Hai chuyên gia toán và code tốn 10,7 EFLOP, gộp lại thêm 0,55, khoảng 5,2% theo bài báo. Bốn chuyên gia tốn 14,4, gộp thêm 1,15, khoảng 8,0%. Tính cả tiền đào tạo chuyên gia, đường này ngang với GRPO học chung mà bớt 42% FLOP ở hai lĩnh vực và 31,6% ở bốn lĩnh vực.

## OV10.9 | Trúng sớm hơn hay giải được nhiều hơn?

pass@$K$ là tỉ lệ đề có ít nhất một câu đúng trong $K$ lần thử. Nhóm Wang thấy với Qwen3-1.7B-Base học toán, bản gốc, bản GRPO và các bản OPD gần gặp nhau khi $K$ lên tới 1024. OPD giúp trúng sớm, còn tập đề giải được gần như cũ.

Ge và cộng sự ([Test-Time Scaling](https://arxiv.org/abs/2608.11829)) đo rộng hơn và thấy có khi trần còn thấp đi. Với student ấy và teacher Qwen3-4B-Base-GRPO, trên các đề toán họ đo, pass@1 tăng từ 10,6% lên 18,4% còn pass@1024 giảm từ 73,3% xuống 65,4%.

Thử trên 100 đề tự đặt: 50 đề dễ, xác suất đúng từ $0{,}1$ lên $0{,}3$; 30 đề khó, từ $0{,}01$ xuống $0{,}001$; 20 đề không bao giờ đúng. pass@1 tăng từ 5,3% lên 15%, còn pass@1024 giảm từ 80% xuống 69,2%. Hai đường cắt nhau ở $K=22$. MaxRL ở [R28](lesson:rl-maxrl) nhắm đúng vào những đề khó như thế.

Đừng coi đó là định luật. Cũng trong bài báo ấy, Qwen3-1.7B học code từ Qwen3-4B-RL-Code có pass@$K$ ở $K$ lớn nhất tăng từ 52,3% lên 70,1%, và mọi tổ hợp code hay hỏi đáp kiến thức họ thử đều tăng. Vì sao toán lại khác? Câu hỏi còn mở. Khi báo cáo, hãy vẽ cả đường cong. Sau này, C1 đo RLVR bằng đúng cây thước ấy, còn MR9 bàn cách so hai phương pháp cho công bằng.

[[47 code]]
% code (giữ nguyên, rút gọn):
% """Khi OPD hỏng: ba cách cộng điểm, token dừng lệch nhau, hóa đơn FLOPs và cái trần pass@K. Mọi con số là đồ chơi, trừ chỗ ghi 'bài báo'."""
% from math import exp, log
% 
% # 1. Hai câu trả lời, mỗi token một điểm: log teacher trừ log student
% OPEN = [0.2] * 5                       # năm token mở đầu, teacher rất thích
% right, wrong = OPEN + [-0.2] * 10, OPEN + [-0.5] * 10
% def show(name, a):
%     print(f"{name:34} dài {len(a):2}, tổng {sum(a):+.2f}, trung bình {sum(a) / len(a):+.3f}")
% print("1. CÙNG MỘT CÂU, HAI CÁCH GỘP ĐIỂM")
% show("câu đúng, viết đủ", right)
% show("câu sai, viết đủ", wrong)
% show("dừng ngay sau mở đầu", OPEN)
% show("câu sai + 10 token vô hại", wrong + [0.0] * 10)
% pad = 0
% while sum(wrong) / (len(wrong) + pad) <= sum(right) / len(right) + 1e-12:
%     pad += 1
% print(f"   độn {pad} token vô hại thì trung bình của câu sai vượt câu đúng (độn {pad - 1} thì hòa)")
% print(f"   lực kéo xuống trên một token sai: {0.5 / 15:.3f} khi dài 15, {0.5 / 25:.3f} khi dài 25")
% soft = lambda x: (1 if x > 0 else -1) * log(1 + abs(x))
% print(f"   điểm -8: chặn ở ±2 còn -2,00; nén log còn {soft(-8):.2f}; điểm -0,2 nén log còn {soft(-0.2):.2f}")
% 
% # 2. Ở cuối câu có ba hành động: dừng bằng token A, dừng bằng token B, viết tiếp
% print("\n2. HAI TOKEN DỪNG")
% p, q = [0.8, 1e-11, 0.2], [0.001, 0.899, 0.1]
% print(f"   chấm từng token: điểm của A = ln(0,001/0,8) = {log(q[0] / p[0]):+.2f}")
% print(f"   gộp A và B:      điểm của việc dừng = ln(0,9/0,8) = {log((q[0] + q[1]) / (p[0] + p[1])):+.2f}")
% def softmax(z):
%     m = max(z); e = [exp(v - m) for v in z]; return [v / sum(e) for v in e]
% def train(p, q, steps=40, lr=0.5):
%     z, path = [log(v) for v in p], []
%     for _ in range(steps + 1):
%         r = softmax(z); path.append(r)
%         a = [log(t / s) for t, s in zip(q, r)]; mean = sum(s * v for s, v in zip(r, a))
%         z = [v + lr * s * (w - mean) for v, s, w in zip(z, r, a)]
%     return path
% split, joint = train(p, q), train([0.8, 0.2], [0.9, 0.1])
% for t in (0, 5, 10, 20, 40):
%     s, j = split[t][0] + split[t][1], joint[t][0]
%     print(f"   bước {t:2}: xác suất dừng {s:.3f} (viết thừa trung bình {(1 - s) / s:5.2f} token) | khi gộp {j:.3f} ({(1 - j) / j:.2f})")
% print(f"   token B của student sau 40 bước: {split[-1][1]:.0e}")
% 
% # 3. Chặn top-k mà quên chia lại (ví dụ của KD2.5)
% print("\n3. TOP-K QUÊN CHUẨN HÓA")
% print(f"   chỉ giữ token đầu của p=[0,5;0,5], q=[0,8;0,2]: 0,5·ln(0,5/0,8) = {0.5 * log(0.5 / 0.8):+.3f}, một 'khoảng cách' âm")
% 
.title Bốn cách chấm, hai token dừng, hóa đơn và pass@K
.prompt Trước khi mở, hãy tự tính điểm trung bình của câu sai khi độn 10 token, và tỉ số chi phí cho student 4 tỉ, teacher 32 tỉ. Lab in cả hai, kèm 40 bước học của xác suất dừng.
.explain Nhìn phần 2: cùng một student, chấm riêng từng token thì xác suất dừng rơi từ $0{,}8$ xuống khoảng $0{,}02$, gộp hai token thì lên $0{,}9$. Phần 1, 2, 5 là số tự đặt. Phần 4 lấy công thức và số EFLOP từ bài báo rồi tính lại các tỉ số.
[[/]]

[[48 conceptlab]]
% model=bestofn id=clab-ov-failures
.lens Coi $c$ là phần đề nằm trong tầm với, $p$ là xác suất trúng mỗi lần. Tăng $p$ rồi tăng $k$: đường cong lên sớm hơn nhưng vẫn dừng ở $c$. Sau đó tăng $p$ mà hạ $c$ một chút, và tìm số lần thử mà mô hình mới bắt đầu thua.
[[/]]

[[49 summary]]
.items
- Điểm teacher chấm có thể tăng trong lúc độ chính xác rơi, nên luôn xem kèm độ dài câu, tỉ lệ bị cắt và độ chính xác.
- Cộng tổng thì dừng sớm có lợi. Lấy trung bình thì dừng sớm vẫn có lợi, và độn chữ vô hại còn pha loãng được hình phạt.
- Hai mô hình quen hai token dừng khác nhau thì student bị phạt vì dừng. Phải gộp các token dừng cùng nghĩa ở chỗ chấm, thêm vào danh sách dừng thì chưa đủ.
- Mỗi token, GRPO tốn $10N_s$ và OPD tốn $10N_s+2N_t$. Teacher ngoài to làm OPD đắt, còn gộp các chuyên gia cùng gốc thì rẻ.
- OPD thường giúp trúng sớm hơn. Tập đề giải được có rộng ra không thì tùy lĩnh vực và cặp mô hình, phải đo pass@$K$ ở cả $K$ nhỏ lẫn $K$ lớn.
[[/]]

[[50 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[51 quiz]]
.qs
Q: Một câu có 5 token điểm $+0{,}2$ rồi 10 token điểm $-0{,}5$. Student thêm 25 token điểm 0 vào cuối. Điểm trung bình đổi thế nào?
A) Từ $-0{,}267$ xuống $-0{,}667$
*B) Từ $-0{,}267$ lên $-0{,}100$
C) Giữ nguyên ở mức $-0{,}267$
D) Từ $-0{,}267$ lên $+0{,}200$
>A) Bạn đã nhân với $40/15$ thay vì chia lại cho 40. Thêm token điểm 0 thì mẫu số to ra, nên trung bình phải lại gần 0.
>C) Tổng thì giữ nguyên ở $-4$. Trung bình còn phải chia cho số token, và số ấy vừa đi từ 15 lên 40.
>D) $+0{,}2$ là điểm khi dừng ngay sau đoạn mở đầu. Ở đây phần lập luận bị chê vẫn còn nguyên trong câu.
E: Tổng vẫn là $1-5=-4$. Mẫu số đi từ 15 lên 40, nên trung bình từ $-0{,}267$ thành $-4/40=-0{,}1$. Lập luận không khá hơn, chỉ có phép chia thay đổi.
S: OV10.2

Q: Student dừng bằng token $A$, teacher quen dừng bằng $B$. Bạn báo cho máy sinh câu dừng ở cả $A$ lẫn $B$, loss giữ nguyên. Câu có thôi dài ra không?
A) Có, vì giờ teacher chấm $A$ và $B$ bằng nhau
B) Có, vì student sẽ dần chuyển sang dừng bằng token $B$
C) Không, vì máy sinh câu bỏ qua token $A$
*D) Không, vì $A$ vẫn bị phạt còn $B$ hiếm khi hiện ra
>A) Danh sách dừng nằm ở máy sinh câu, teacher không hề biết tới nó. Loss không đổi nên điểm của $A$ cũng không đổi.
>B) Muốn được khen thì $B$ phải được viết ra trước đã. Với xác suất khoảng $10^{-11}$, student gần như không có dịp đó.
>C) Chiều thì đúng, lý do thì chưa. Máy vẫn dừng ở $A$ như trước; vấn đề là student bị dạy viết $A$ ít đi.
E: Danh sách dừng chỉ quyết định khi nào máy ngừng sinh. Điểm của $A$ không đổi, còn $B$ có xác suất khoảng $10^{-11}$ nên gần như không xuất hiện để được khen.
S: OV10.5

Q: Student 8 tỉ tham số, teacher 32 tỉ. Theo cách kê sổ của bài, mỗi token OPD đắt gấp mấy lần GRPO?
*A) 1,8 lần
B) 2,3 lần
C) 4,0 lần
D) 5,0 lần
>B) Bạn mới tính $6N_s$ cho student. Student còn phải sinh token và tính lại log-xác suất, thêm $4N_s$ ở cả hai phương pháp.
>C) Đó là tỉ số tham số $32/8$. Teacher chỉ chạy một lượt đọc, còn student phải sinh, tính lại và cập nhật.
>D) Bạn đã cho teacher cũng tốn $10N_t$ như student. Teacher đứng yên, không sinh và không cập nhật, nên chỉ tốn $2N_t$.
E: GRPO tốn $10\times8=80$. OPD tốn $80+2\times32=144$. Tỉ số là 1,8. Ra 2,3 là do chỉ tính $6N_s$ cho student, quên lượt sinh và lượt tính lại log-xác suất.
S: OV10.7

Q: Báo cáo viết: “chưng cất từ checkpoint GRPO của chính student rẻ hơn 50 lần”. Bạn chỉ cần mô hình giỏi toán. Nên hiểu thế nào?
A) Bỏ được GRPO, chỉ cần chạy bước chưng cất
B) Tổng chi phí từ đầu tới cuối giảm 50 lần
*C) Mới tính bước chưng cất, chưa kể tiền tạo teacher
D) Teacher lớn hơn student thì bước này còn rẻ hơn nữa
>A) Teacher ở đây chính là kết quả của GRPO. Bỏ GRPO đi thì không còn ai để học theo.
>B) Cộng cả lần chạy GRPO tạo ra teacher, tổng là khoảng 10,3 EFLOP, nhỉnh hơn mức 10,1 của riêng GRPO.
>D) Teacher lớn hơn thì mỗi token tốn thêm $2N_t$ nhiều hơn. Con số 50 gắn với teacher cùng cỡ, sinh ra từ chính student.
E: Muốn có teacher phải chạy GRPO trước, và checkpoint ấy đã là mô hình toán bạn cần. Bước chưng cất chỉ thật sự có lời khi gộp nhiều chuyên gia vào một student.
S: OV10.8

Q: Sau OPD, pass@1 tăng từ 11% lên 18% còn pass@1024 giảm từ 73% xuống 65%. Cách giải thích nào khớp với cả hai số?
A) Mọi đề đều dễ hơn một chút sau khi học
*B) Đề vừa sức thì trúng nhiều hơn, đề khó thì hiếm hơn
C) Mọi đề đều khó hơn, pass@1 tăng là do may
D) Đề khó thì trúng nhiều hơn, đề vừa sức thì hiếm đi một chút
>A) Nếu mọi đề đều dễ hơn thì pass@$K$ phải tăng ở mọi $K$, kể cả 1024. Con số thứ hai lại giảm.
>C) Mọi đề khó hơn thì pass@1 cũng phải giảm. Mức tăng 7 điểm quá lớn để đổ hết cho may rủi.
>D) Bạn đã đảo hai nhóm. Đề khó trúng nhiều hơn thì chính pass@1024 mới là số được lợi nhất.
E: Với từng đề, pass@$K$ tăng hay giảm cùng chiều với xác suất đúng. $K$ nhỏ nghe theo các đề vừa sức, $K$ lớn nghe theo các đề hiếm khi đúng. Hai nhóm đi ngược chiều thì hai con số cũng ngược chiều.
S: OV10.9

Q: Điểm teacher chấm tăng đều, còn 90% câu chạm giới hạn độ dài. Việc nào nên làm trước tiên?
A) Tăng giới hạn độ dài để các câu viết xong
B) Đổi sang một teacher lớn hơn hẳn
C) Tăng learning rate cho qua đoạn này
*D) So token dừng của hai mô hình rồi đếm đoạn lặp
>A) Mô hình không biết dừng thì nới giới hạn chỉ làm câu dài thêm. Mỗi token thừa vẫn tốn đủ tiền sinh, chấm và cập nhật.
>B) Teacher lớn hơn làm mỗi token đắt hơn mà chưa đụng tới nguyên nhân. Nó còn có thể quen một token dừng khác nữa.
>C) Tín hiệu đang đẩy student ra khỏi thói quen dừng. Bước dài hơn chỉ đưa nó đi nhanh hơn về phía ấy.
E: Đây là triệu chứng của việc không biết dừng. So token dừng và đếm đoạn lặp thì rẻ và tách được hai nguyên nhân. Nới giới hạn chỉ làm mỗi câu đắt hơn.
S: OV10.5
[[/]]
