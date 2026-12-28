@lesson ov-self-distill | OV7 | Tự Làm Teacher Của Mình: Cho Xem Đáp Án Rồi Chấm
@sig meaning.h3.p.p.formula.p.p.anim.h3.p.ul.p.p.p.h3.p.p.p.ul.p.p.h3.p.p.h3.p.p.p.ul.p.h3.p.ul.p.h3.p.p.ul.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Tự làm teacher của mình: cho xem đáp án rồi chấm
@short
Teacher là mình, có đáp án
@lede
Cùng một mô hình, một bản được đọc lời giải mẫu rồi quay ra chấm bản kia. Điểm tăng thật. Nhưng khi người ta giấu lời giải đi, có chỗ điểm còn tăng nhiều hơn.
@studio
- Giải thích cho một người bạn vì sao từ "Ta" ở đầu câu bị teacher chê nặng hơn con số 92 tính sai.
- Tự tính lại lực đẩy lên ba logit ở vị trí mở câu khi trần là $0{,}3$, rồi thử với trần $0{,}05$. Dấu nào đổi?
- Bạn định cho teacher xem kết quả chạy test khi chấm mã nguồn. Viết ra bốn ô cần chạy, và con số nào sẽ khiến bạn bỏ ý tưởng này.
@body

[[0 meaning]]
.why OPD cần một teacher giỏi hơn student, mà không phải lúc nào cũng có. Bài này thử một nguồn khác: chính student, nhưng được đọc thêm lời giải. Bạn sẽ tính loss ấy bằng tay, xem vì sao luyện lâu thì hỏng, rồi học cách kiểm xem công có thật thuộc về lời giải không.
.learn
- Tính loss của OPSD tại một vị trí, trước và sau khi chặn từng số hạng.
- Giải thích vì sao teacher đóng băng dần lạc nhịp với student, và BOPD chữa bằng hai giai đoạn nào.
- Dựng ô đối chứng để tách công của lời giải khỏi công của chế độ suy nghĩ.
.pre Bài 4 về hai chiều KL, KD8 về thầy biết đáp án, CS1 về bốn ô, OV5 về độ trùng top-k.
.next OV8 đem ngữ cảnh đặc quyền sang agent nhiều lượt; MR12 thay lời giải bằng soft prompt; U13 cũng dùng một rollout mỗi đề nhưng phải nuôi critic.
[[/]]

## OV7.1 | Một mô hình, hai tờ đề

Bạn làm sai một bài toán. Thầy đi vắng, nhưng cuối sách có lời giải. Bạn đọc lời giải, gấp sách, rồi dò lại bài của mình từng dòng: chỗ này viết được, chỗ kia đáng lẽ phải rẽ hướng khác. Người chấm và người bị chấm là một.

[OPSD](https://arxiv.org/abs/2601.18734) (On-Policy Self-Distillation) làm đúng như vậy với mô hình ngôn ngữ. Student đọc đề $x$ rồi tự viết câu $\hat y$. Teacher là **cùng mô hình ấy**, nhưng ngữ cảnh $c_T$ của nó gồm đề và lời giải mẫu $y^\star$. Lời giải là thứ student không được thấy, nên gọi là **ngữ cảnh đặc quyền**. Teacher không viết chữ nào. Nó chỉ đọc câu của student và cho biết ở mỗi bước $t$, sau tiền tố $\hat y_{<t}$, mình sẽ chọn token gì.

[[4 formula]]
% công thức (giữ nguyên): \mathcal L=\mathbb E_{\hat y\sim\pi_\theta}\Big[\frac{1}{|\hat y|}\sum_t D\big(\pi_T(\cdot\mid x,y^\star,\hat y_{<t})\,\|\,\pi_\theta(\cdot\mid x,\hat y_{<t})\big)\Big]
.cap Ở mỗi bước trên câu student tự viết, đo xem phân phối của student cách phân phối của teacher bao xa, rồi lấy trung bình. Hai bên chỉ khác nhau ở $y^\star$.
[[/]]

Đây là dạng A của chương, tính trên cả phân phối, nhưng hãy nhìn chiều: teacher đứng trước. Nhóm tác giả thử ba phép đo $D$ trên Qwen3-1.7B với AIME 2025. Forward KL thắng: từ 36,7 lên 41,1 ở bước 100, trong khi reverse KL còn 35,0. [Bài 4](lesson:kl) đã nói chiều này bắt student phủ hết những gì teacher cho là có thể.

Còn một chi tiết dễ bỏ qua: teacher bị đóng băng ở trọng số ban đầu. Ở [mục 6.5](lesson:mopd), teacher trùng cả trọng số lẫn đầu vào với student thì tín hiệu bằng $0$. Tại bước đầu tiên của OPSD, hai bên trùng trọng số, nên mọi tín hiệu đều đến từ phần ngữ cảnh khác nhau.

[[7 anim]]
% scene=ov7ceil id=anim-ov-self-distill-1
.lens Theo dõi chữ “Đầu” từ lúc teacher đọc lời giải tới khi trần hạ xuống, rồi so tổng lực của vị trí mở câu với phép tính.
[[/]]

## OV7.2 | Ba vị trí, tính bằng tay

Đề là $17\times6$. Student viết "Ta có $60+42=92$." và quên nhớ 1. Ta nhìn ba vị trí, mỗi nơi chỉ có ba token để chọn. Gọi $p$ là xác suất của student, $q$ là của teacher. Các con số đều tự đặt.

- **Mở câu**, chọn giữa "Ta", "Đầu", "Vậy". Student: $p=(0{,}80;\ 0{,}15;\ 0{,}05)$. Teacher vừa đọc lời giải mở bằng "Đầu tiên": $q=(0{,}10;\ 0{,}80;\ 0{,}10)$.
- **Phép tính**, chọn giữa "102", "92", "khác". Student: $p=(0{,}50;\ 0{,}45;\ 0{,}05)$. Teacher: $q=(0{,}70;\ 0{,}25;\ 0{,}05)$.
- **Dấu câu**, chọn giữa ".", ",", "khác". Student: $p=(0{,}95;\ 0{,}04;\ 0{,}01)$. Teacher: $q=(0{,}97;\ 0{,}02;\ 0{,}01)$.

Trước hết, lấy log-xác suất của teacher trừ của student tại token đã viết: "Ta" được $-2{,}08$, "92" được $-0{,}59$, dấu chấm được $+0{,}02$. Lỗi toán bị chê, đúng như ta mong. Nhưng từ mở câu bị chê nặng hơn gấp ba, dù "Ta có" chẳng sai gì.

Bây giờ tính KL như OPSD. Mỗi token góp $q\ln(q/p)$:

- Mở câu: $-0{,}208+1{,}339+0{,}069=1{,}201$. Riêng "Đầu" góp $0{,}80\times\ln(0{,}80/0{,}15)=1{,}339$.
- Phép tính: $0{,}236-0{,}147+0=0{,}089$.
- Dấu câu: $0{,}006$.

Cách mở câu chiếm 93% loss. Bài báo đo được cùng hiện tượng: với Qwen3-1.7B, KL trung bình mỗi token là 0,85 ở nhóm từ nối kiểu cách và 0,14 ở nhóm token toán. Lời giải mẫu dạy hai thứ cùng lúc, cách nghĩ và cách nói, và cách nói thì ồn hơn.

## OV7.3 | Đặt trần cho từng số hạng

Muốn cách nói bớt ồn, OPSD thay mỗi số hạng bằng $\min(\text{số hạng},\tau)$ rồi mới cộng. Trong mã công bố, trần $\tau$ mặc định là $0{,}05$, dùng trên cả từ điển. Từ điển của ta có ba token, nên hãy lấy $\tau=0{,}3$ cho dễ thấy. Chỉ có số hạng $1{,}339$ của "Đầu" bị cắt. Loss ở vị trí mở câu giảm từ $1{,}201$ còn $0{,}161$.

Bạn có thể nghĩ: vậy "Đầu" vẫn được kéo lên, chỉ nhẹ tay hơn. Nghĩ thế rất tự nhiên, vì ở [KC2](lesson:kc-clipped-signals) ta chặn log-tỉ số, và điểm sau khi chặn vẫn giữ dấu, vẫn đẩy token đi. Ở đây thứ bị chặn là một số hạng của loss. Chạm trần rồi, nó thành hằng số, và đạo hàm của hằng số bằng $0$. "Đầu" mất hẳn lực kéo.

Bài báo không viết ra điều này. Họ chỉ nêu phép $\min$ và cho thấy nó giúp ổn định. Câu "mất hẳn lực kéo" và các con số dưới đây là ta tự suy ra từ công thức, giả sử lấy đạo hàm thẳng qua phép $\min$. Lab của bài kiểm lại bằng cách nhích từng logit.

:::slow Vì sao chạm trần thì hết lực?
Lấy một số hạng đang bằng $0{,}9$, trần $0{,}3$. Sau khi chặn, nó đọc ra $0{,}3$. Nhích student một chút cho số hạng xuống $0{,}88$: vẫn đọc ra $0{,}3$. Loss không nhúc nhích, nên gradient không thấy lý do gì để đi tiếp.

So với KC2: ở đó điểm $-5$ bị chặn thành $-1$ rồi **nhân** vào gradient. Số nhân nhỏ đi nhưng khác $0$, nên token vẫn bị đẩy. Cùng gọi là "clip", một bên vặn nhỏ âm lượng, bên kia tắt tiếng.
:::

Lấy đạo hàm theo logit của student, ta được lực đẩy lên ba token, trước và sau khi chặn:

- Mở câu, chưa chặn: $-0{,}70;\ +0{,}65;\ +0{,}05$. Tổng độ lớn $1{,}40$.
- Mở câu, $\tau=0{,}3$: $-0{,}06;\ -0{,}03;\ +0{,}09$. Tổng độ lớn $0{,}18$.
- Phép tính, cả hai trường hợp: $+0{,}20;\ -0{,}20;\ 0$. Tổng độ lớn $0{,}40$.

Trước đó từ mở câu đẩy mạnh gấp 3,5 lần phép tính. Bây giờ phép tính dẫn đầu. "Đầu" thậm chí còn tụt nhẹ ($-0{,}03$), vì softmax lấy bớt của nó để nuôi "Vậy".

Trần thấp quá thì hỏng theo kiểu khác. Với $\tau=0{,}05$ trong ví dụ này, số hạng của "102" cũng chạm trần, và lực đẩy ở phép tính quay về phía "92". Tổng sau khi chặn còn có thể âm, nên nó không còn là một khoảng cách đúng nghĩa. Còn trong thí nghiệm của bài báo, trần $0{,}05$ trên từ điển thật giúp Qwen3-1.7B không sụp trên AIME 2024. Tác giả nói thẳng rằng họ chưa dò $\tau$.

## OV7.4 | Mức đỉnh hay mức cuối?

Trên Qwen3-1.7B, điểm trung bình ba bộ AIME 2024, AIME 2025 và HMMT 2025 đi từ 37,1 lên 43,4, còn GRPO đạt 37,7. Trước khi chép con số này, hãy đọc chú thích của bảng: 43,4 là mức **đỉnh**, GRPO cũng lấy đỉnh. Tại bước 100, OPSD đạt 42,5.

Nhìn kỹ hơn, đỉnh được lấy riêng cho từng bộ đề. AIME 2025 đạt đỉnh 43,9 ở bước 50, hai bộ kia ở bước 100. Trong các mốc được báo cáo, không checkpoint nào có trung bình 43,4 cả. Ở 4B và 8B, OPSD tại bước 100 được 61,4 và 63,4, thấp hơn đỉnh của GRPO là 62,7 và 64,0.

Phần lợi rõ hơn nằm ở chi phí. Mỗi đề OPSD viết một câu, tối đa 1.024 token. GRPO viết tám câu, mỗi câu tối đa khoảng 16.000 token.

## OV7.5 | Luyện thêm thì điểm quay đầu

Phụ lục của OPSD có một câu ngắn: luyện quá 100 bước có thể sụp. [BOPD](https://arxiv.org/abs/2611.13680) đi tìm nguyên nhân. Họ luyện Qwen3-4B tới 200 bước rồi chấm khi tắt chế độ suy nghĩ, tức không cho mô hình viết nháp dài trước khi trả lời. Chấm kiểu này điểm thấp hơn nhiều so với khi được viết nháp. Điểm trung bình lên 22,22% ở bước 140, rồi rơi xuống 9,07% ở bước 200.

Teacher đứng yên từ đầu, còn student thì thay đổi, và các tiền tố nó viết cũng trôi theo. Từ bước 20 tới bước 200, độ trùng top-16, tức phần ứng viên chung mà [OV5](lesson:ov-teacher-fit) đã đếm ở mục OV5.2, giảm từ 89,30% còn 79,21%. KL từ student tới teacher tăng từ 0,0719 lên 0,7038. Các đường này đi cùng nhau, nên tác giả viết là "liên quan tới", chưa phải bằng chứng nhân quả.

Cách chữa của họ có hai giai đoạn:

- **Giai đoạn một**: chạy OPSD 100 bước, được mô hình trung gian. Một phần lời giải đã ngấm vào trọng số.
- **Giai đoạn hai**: đóng băng mô hình trung gian làm teacher, lấy lại **mô hình gốc** làm student mới, rồi chạy OPD bình thường. Lần này cả hai chỉ đọc đề.

Trên Qwen3-4B, điểm đi từ 18,06 (gốc) qua 19,63 (giai đoạn một) tới 23,98. Nếu ở giai đoạn hai lại cho teacher xem lời giải, điểm chỉ còn 12,22 thay vì 23,15 (hai số này chấm 6 lần mỗi đề).

## OV7.6 | Bốn chặng lời giải phải đi qua

Teacher có lời giải, student tiến bộ. Có phải nhờ lời giải không? [Bài kiểm toán](https://arxiv.org/abs/2611.16064) của Qiu và Agarwal chia đường đi thành bốn chặng rồi thử từng chặng trên Qwen3 cỡ 1.7B, 4B, 8B.

- **Source**: teacher có dùng được lời giải không? Có. Trên các bài khó, Qwen3-4B đúng 1,14% khi chỉ đọc đề, và 64,20% khi có lời giải.
- **Encoding**: mục tiêu từng token có tốt lên không? Có đổi, nhưng không nghiêng rõ về phía câu đúng. Trong đa số thiết lập, dùng KL để phân biệt câu đúng với câu sai chỉ ngang tung đồng xu.
- **Transmission**: student có học được không? Điểm có tăng, nhưng phần tăng lớn nhất không cần lời giải. Mục sau nói kỹ.
- **Expression**: khi tự viết, student có dùng điều vừa học không? Trong một thử nghiệm nhỏ, nó đoán các lời sửa ngày càng giỏi mà không sửa lỗi giỏi hơn một cách ổn định.

Chặng thứ hai gợi lại [KD8](lesson:kd-pedagogical). Mục KD8.4 đo rò rỉ bằng cách hỏi: xem đáp án rồi thì token này dễ viết hơn bao nhiêu? Lúc teacher và student còn trùng trọng số, đó chính là phép trừ ta vừa tính ở mục OV7.2. KD8 dùng nó để **trừ điểm** lời giảng, còn OPSD dùng nó làm tín hiệu dạy. Một token bỗng dễ viết hẳn lên có thể vì nó là bước đi đúng, cũng có thể vì teacher đã biết trước đích đến.

## OV7.7 | Ô đối chứng còn thiếu

Qwen3 có một công tắc bật hoặc tắt phần suy nghĩ trước khi trả lời. Trong thiết lập chính của OPSD, student viết khi tắt, teacher chấm khi **bật**. Vậy teacher hơn student hai thứ: lời giải và chế độ suy nghĩ.

Đây là bài toán bốn ô ở [CS1](lesson:cs-ablation-design). Lấy Qwen3-4B, bước 100, điểm trung bình năm bộ đề khi tắt suy nghĩ:

- Mô hình gốc: 16,08. Nếu teacher tắt suy nghĩ và chỉ đọc đề, nó trùng hẳn với student lúc đầu, KL bằng $0$ và chẳng có gì để học, nên ta xếp ô này vào đây.
- Teacher có lời giải, tắt suy nghĩ: 15,24.
- Teacher có lời giải, bật suy nghĩ: 28,66.
- Teacher **không** có lời giải, bật suy nghĩ: 43,87.

Nếu chỉ báo cáo ô thứ nhất và thứ ba, bạn có một câu chuyện đẹp: $+12{,}58$ nhờ lời giải. Ô thứ tư lật ngược nó. Giữ nguyên chế độ suy nghĩ, thêm lời giải làm điểm **giảm** $15{,}21$. Tác giả gọi hiện tượng này là **reasoning arbitrage**: điểm tăng nhờ chuyển năng lực sẵn có ở chế độ bật sang chế độ tắt.

Đừng đi tới kết luận ngược lại rằng lời giải vô dụng. Khi chấm ở chế độ bật, Qwen3-1.7B được dạy kèm lời giải đạt 41,60, hơn bản chỉ đọc đề $2{,}59$ điểm. Một biến thể lọc bớt phần tín hiệu chỉ do lời giải mà có (Purified OPSD) cũng giữ được điểm trên mức gốc ở cả ba cỡ. Các bài báo này đều mới, chủ yếu thử trên toán và mô hình tới 8B, và chưa được nhiều nhóm lặp lại.

Mỗi khi teacher có ngữ cảnh đặc quyền, hãy chạy thêm một bản y hệt nhưng bỏ ngữ cảnh ấy đi. [OD2](lesson:od-state-coverage) đã nhắc rằng teacher biết nhiều hơn chỉ có ích khi đề còn để lại manh mối cho student lần theo. Vậy câu hỏi mở là: lời giải nên viết ngắn tới đâu, hay nên thay bằng gợi ý kiểu gì, để phần còn lại toàn là thứ student có thể tự lần ra?

:::far Giả dược cho teacher
Thử thuốc mới, người ta không so với nhóm chẳng uống gì. Họ so với nhóm uống viên trông y hệt mà không có hoạt chất, vì riêng việc uống thuốc đã làm người ta thấy khá hơn. Teacher cũng có thể đổi hành vi chỉ vì đọc thêm vài trăm token trông giống lời giải. "Viên giả" ở đây là lời giải của **một đề khác**: cùng độ dài, cùng khuôn, không dính gì tới đề đang chấm. Thêm nhánh này vào bốn ô thì bạn tách được nội dung lời giải khỏi sự có mặt của nó. Với đề của bạn, nên lấy lời giải lạc tới mức nào thì công bằng?
:::

[[41 code]]
% code (giữ nguyên, rút gọn):
% """OV7 · Tự làm teacher của mình. Ba vị trí đồ chơi, chặn từng số hạng, và bảng bốn ô của bài kiểm toán."""
% from math import exp, log
% 
% # Mỗi vị trí có ba token để chọn. p: student chỉ thấy đề. q: cùng mô hình, đọc thêm lời giải. Số tự đặt.
% PLACES = [
%     ("mở câu", ["Ta", "Đầu", "Vậy"], [0.80, 0.15, 0.05], [0.10, 0.80, 0.10], 0),
%     ("phép tính", ["102", "92", "khác"], [0.50, 0.45, 0.05], [0.70, 0.25, 0.05], 1),
%     ("dấu câu", [".", ",", "khác"], [0.95, 0.04, 0.01], [0.97, 0.02, 0.01], 0),
% ]
% 
% 
% def terms(p, q):
%     """Phần của từng token trong KL(teacher || student)."""
%     return [b * log(b / a) for a, b in zip(p, q)]
% 
% 
% def clipped(p, q, tau):
%     return sum(min(t, tau) for t in terms(p, q))
% 
% 
% def push(p, q, tau):
%     """Logit của student được đẩy bao nhiêu khi loss giảm. Số hạng đã chạm trần không còn đạo hàm."""
%     keep = [b if t < tau else 0.0 for b, t in zip(q, terms(p, q))]
%     return [k - a * sum(keep) for a, k in zip(p, keep)]
% 
% 
% def by_difference(p, q, tau, h=1e-6):
%     """Kiểm lại bằng sai phân: nhích từng logit rồi đo loss."""
%     def loss(z):
%         s = sum(map(exp, z))
%         return clipped([exp(x) / s for x in z], q, tau)
%     z, out = [log(a) for a in p], []
%     for i in range(len(z)):
%         up, down = z[:], z[:]
%         up[i] += h
%         down[i] -= h
%         out.append(-(loss(up) - loss(down)) / (2 * h))
%     return out
% 
% 
% def show(xs):
%     return "  ".join(f"{x:+.3f}" for x in xs)
% 
% 
% print("1. Chênh lệch log-xác suất tại token student đã viết")
.title OV7 · Ba vị trí, một cái trần, bốn ô
.prompt Trước khi chạy, tính tay phần "Đầu" góp vào KL, rồi đoán dấu của lực đẩy lên "102" khi trần là $0{,}05$. Chạy xong, đổi trần thành $0{,}2$ rồi $0{,}25$ và xem dấu ấy lật ở đâu.
.explain Phần 1 in ba log-tỉ số. Phần 2 in số hạng, tổng và lực đẩy ở ba mức trần; hàm `by_difference` nhích từng logit để xác nhận công thức lực đẩy. Hãy so "tổng lực" của mở câu với phép tính. Các xác suất ở hai phần này là số tự đặt. Phần 3 và 4 chỉ cộng trừ những con số chép từ hai bài báo.
[[/]]

[[42 conceptlab]]
% model=interaction id=clab-ov-self-distill
.lens Coi A là lời giải mẫu, B là chế độ suy nghĩ của teacher. Kéo phần tương tác xuống $-10$ rồi tính: khi đã có B, thêm A còn được mấy điểm? Trong bài kiểm toán, con số ấy còn âm.
[[/]]

[[43 summary]]
.items
- OPSD dùng chính mô hình ban đầu, đọc thêm lời giải mẫu, làm teacher và tối ưu forward KL trên câu student tự viết.
- Theo công thức $\min$, một số hạng của loss chạm trần thì hết đạo hàm, khác với chặn log-tỉ số ở KC2.
- Mức đỉnh 43,4 trên Qwen3-1.7B gộp đỉnh của những bước khác nhau; ở bước 100 là 42,5.
- Teacher đứng yên lạc nhịp dần khi student thay đổi, nên BOPD dừng sớm, đóng băng bản trung gian rồi dạy lại từ mô hình gốc.
- Muốn nói lời giải có công, phải so với teacher y hệt mà không có lời giải.
[[/]]

[[44 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[45 quiz]]
.qs
Q: Tại một vị trí, teacher cho token A xác suất $0{,}60$ còn student cho $0{,}30$. Token A góp bao nhiêu vào forward KL?
A) $0{,}30\times\ln(0{,}5)\approx-0{,}208$
B) $\ln(0{,}60/0{,}30)\approx0{,}693$
*C) $0{,}60\times\ln(2)\approx0{,}416$
D) $0{,}60-0{,}30=0{,}300$
>A) Bạn đã lấy số hạng của chiều ngược lại, với student đứng trước. Forward KL để teacher làm trọng số và nằm trên tử.
>B) Bạn có log-tỉ số đúng nhưng quên nhân với xác suất của teacher. Mỗi token góp theo mức teacher dùng tới nó.
>D) Đây là hiệu hai xác suất. KL đo bằng log của tỉ số, nên phải qua bước lấy $\ln$.
E: Trong $\mathrm{KL}(\text{teacher}\,\|\,\text{student})$, mỗi token góp $q\ln(q/p)$ với $q$ là teacher: $0{,}60\times\ln 2\approx0{,}416$. Hai lỗi hay gặp là quên nhân $q$ như ‹B›, và đổi vai hai bên như ‹A›.
S: OV7.2

Q: Số hạng của token A là $0{,}9$ và trần là $0{,}3$. Theo công thức $\min$, khi cập nhật thì lực kéo A lên thế nào?
A) Còn đúng một phần ba lực ban đầu
*B) Số hạng thành hằng số, A mất lực kéo
C) Giữ nguyên, vì phép chặn không đổi dấu
D) Mạnh hơn, vì các token khác bị cắt bớt
>A) Bạn đang nghĩ tới kiểu chặn log-tỉ số ở KC2, nơi điểm bị chặn vẫn nhân vào gradient. Ở đây thứ bị chặn là một phần của loss.
>C) Dấu không phải chỗ mất. Hãy nhích số hạng từ $0{,}90$ xuống $0{,}88$ rồi đọc loss: nó vẫn là $0{,}3$, nên độ dốc bằng $0$.
>D) Ở đây A mới là token bị cắt. Các token chưa chạm trần giữ lực của chúng, còn A thì không.
E: $\min(\text{số hạng},\text{trần})$ trả về $0{,}3$ dù student có đổi chút ít, nên đạo hàm bằng $0$. Đây là điều ta suy ra từ công thức. Ý "còn một phần ba" hợp với phép chặn log-tỉ số, nơi con số đã chặn vẫn đứng làm hệ số.
S: OV7.3

Q: Đồng nghiệp viết: "OPSD đưa Qwen3-1.7B lên 43,4". Đọc bảng của bài báo, bạn nên sửa câu này thế nào?
*A) 43,4 gộp đỉnh từng bộ; bước 100 đạt 42,5
B) 43,4 là điểm của GRPO, còn OPSD đạt 37,7
C) 43,4 đo ở bước 500, sau khi điểm đã ổn định
D) 43,4 là điểm khi mô hình được xem lời giải
>B) Bạn đã đổi chỗ hai phương pháp. 37,7 là đỉnh của GRPO trên cùng ba bộ đề.
>C) 500 bước là ngân sách của GRPO. OPSD chỉ chạy 100 bước, và tác giả cảnh báo luyện thêm có thể sụp.
>D) Lời giải chỉ có mặt lúc huấn luyện, trong ngữ cảnh của teacher. Khi chấm, mô hình chỉ đọc đề.
E: Mỗi bộ đề lấy checkpoint tốt nhất của riêng nó, và ba checkpoint ấy không cùng một bước. Ở bước 100, trung bình ba bộ là 42,5.
S: OV7.4

Q: Vì sao giai đoạn hai của BOPD bắt đầu lại từ mô hình gốc và không cho teacher xem lời giải nữa?
A) Để tiết kiệm bộ nhớ vì chỉ phải giữ một mô hình
B) Để student chép lại nguyên văn các lời giải mẫu
C) Để có thể bỏ bước student tự viết câu trả lời
*D) Để teacher và student đều chỉ đọc đề bài
>A) Giai đoạn hai vẫn cần hai mô hình: bản trung gian đóng băng làm teacher, và một student mới.
>B) Ở giai đoạn này không ai còn nhìn thấy lời giải. Student học từ phân phối của teacher trên câu nó tự viết.
>C) Cả hai giai đoạn đều on-policy. Student vẫn tự viết, teacher vẫn chấm trên câu ấy.
E: Phần có ích của lời giải đã nằm trong trọng số bản trung gian, nên teacher chấm được khi chỉ đọc đề, và hai bên bớt lệch nhau. Khi trả lời giải lại cho teacher ở giai đoạn hai, điểm trên Qwen3-4B giảm từ 23,15 còn 12,22.
S: OV7.5

Q: Điểm bốn ô (số tự đặt): gốc 20; teacher có lời giải và tắt suy nghĩ 21; có lời giải và bật 32; không lời giải và bật 35. Khi teacher bật suy nghĩ, thêm lời giải làm điểm đổi bao nhiêu?
A) $+12$ điểm
B) $+1$ điểm
*C) $-3$ điểm
D) $+11$ điểm
>A) Bạn so $32$ với mô hình gốc. Hai ô ấy khác nhau ở cả lời giải lẫn chế độ suy nghĩ.
>B) Đây là công của lời giải khi teacher **tắt** suy nghĩ: $21-20$. Đề hỏi lúc bật.
>D) Bạn giữ lời giải và đổi chế độ suy nghĩ: $32-21$. Đó là công của chế độ suy nghĩ.
E: Giữ nguyên chế độ bật rồi mới so: $32-35=-3$. Báo cáo chỉ có ô đầu và ô thứ ba sẽ nói thành $+12$, vì nó gộp hai thay đổi làm một.
S: OV7.7

Q: Một báo cáo cho thấy teacher giải đúng nhiều hơn hẳn khi có lời giải. Điều đó đủ để kết luận gì?
A) Student sẽ học được cách giải ấy
*B) Teacher dùng được lời giải: qua chặng đầu
C) Mục tiêu từng token đã nghiêng về câu đúng
D) Student sẽ tự sửa lỗi khi không có lời giải
>A) Đó là chặng Transmission, phải đo trên student. Teacher giỏi lên chưa nói được student nhận được gì.
>C) Đó là chặng Encoding. Teacher có thể ra đáp án đúng mà điểm chấm từng token vẫn không phân biệt được câu đúng với câu sai.
>D) Đó là chặng Expression, chặng cuối cùng. Phải cho student tự viết khi không có ai nhắc rồi mới biết.
E: Đó mới là chặng Source. Ba chặng sau phải đo riêng, và trong bài kiểm toán chính ba chặng ấy mới là chỗ tắc.
S: OV7.6

[[/]]
