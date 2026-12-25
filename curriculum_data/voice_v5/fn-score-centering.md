@lesson fn-score-centering | FN4 | Score Centering: Khi Máy Sinh Hơi Khác Trainer
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Score centering: khi máy sinh hơi khác trainer
@short
Score centering
@lede
Cho mọi câu trả lời đúng 1 điểm, hay dở như nhau. Đáng lẽ mô hình chẳng học được gì. Nhưng nó vẫn học, và thứ nó học là một thói quen của máy sinh.
@studio
- Giải thích hiện tượng trôi này bằng hình ảnh một cái cân luôn cộng thêm 100 gam. Trong câu chuyện của bạn, phép trừ $\bar s$ là việc gì?
- Policy $p$ chia đều cho bốn token, máy sinh là $q=(0{,}2;\,0{,}2;\,0{,}4;\,0{,}2)$. Hãy tính $\bar s$ theo từng logit. Tổng bốn thành phần bằng bao nhiêu, và vì sao?
- Bạn muốn thêm score centering vào hệ thống của mình nhưng chỉ lưu được top-k log-xác suất. Bạn sẽ chọn $k$ ra sao, và kiểm tra sai số bằng cách nào mà không phải lưu cả từ vựng cho mọi token?
@body

[[0 meaning]]
.why Trong hầu hết hệ thống RL cho LLM, máy sinh câu trả lời và máy huấn luyện là hai phần mềm khác nhau, và chúng luôn lệch nhau một chút. Bài này cho thấy một độ lệch rất nhỏ có thể tích lại thành sụp đổ ra sao, và vì sao một phép trừ chặn được nó.
.learn
- Tách gradient thành hai phần: phần trôi và phần tín hiệu.
- So score centering với importance sampling, biết mỗi cách trả giá ở đâu.
- Chạy phép thử phần thưởng hằng trên hệ thống của chính bạn.
.pre F3 về score có trung bình bằng 0, U3 về độ lệch giữa máy sinh và trainer, MX5 về phát lại đường đi của router MoE.
.next FN5 đo xem một bước cập nhật có để lại dấu vết trong trọng số không, AG12 về hệ thống bất đồng bộ, nơi máy sinh còn lệch nhiều hơn.
[[/]]

## FN4.1 | Ai cũng được 1 điểm mà mô hình vẫn học

Nếu mọi câu trả lời đều được 1 điểm thì không có gì để phân biệt, và gradient kỳ vọng phải bằng 0. Đây là điều [FN1](lesson:fn-binary-group) đã dùng để nói rằng cộng trừ một hằng số không đổi gì. Nó đi kèm một điều kiện: các mẫu đến từ chính policy mà ta đang lấy đạo hàm. Bài này xem chuyện gì xảy ra khi điều kiện ấy hỏng một chút.

Cho máy sinh chạy bằng trọng số đã lượng tử hóa, tức là làm tròn thô hơn để chạy nhanh, nên nó hơi thiên về token 3. Lab dựng một trường hợp nhỏ có bốn token. Policy chia đều cho cả bốn. Máy sinh bị lệch logit thêm $0{,}3$ ở token 3 và $-0{,}3$ ở token 4. Phần thưởng vẫn bằng 1 cho tất cả, vậy mà gradient kỳ vọng theo bốn logit là $-0{,}0055$, $-0{,}0055$, $+0{,}0800$ và $-0{,}0689$. Token 3 được kéo lên, dù không ai khen nó câu nào.

Mỗi bước thì nhỏ, nhưng cứ thế 400 bước, xác suất token 3 lên tới $0{,}986$. Mô hình đã học thuộc thiên lệch của máy sinh.

[[4 anim]]
% scene=drift id=anim-fn-score-centering-1
.lens Không ai thưởng riêng cho token 3, vậy mà cột của nó cứ cao lên. Để ý xem nó có bao giờ quay đầu không.
[[/]]

## FN4.2 | Tách gradient làm hai

Muốn chữa thì phải biết phần nào là bệnh. Gọi $s=\nabla\log\pi(y)$ là score của token $y$, tức hướng làm $y$ dễ xuất hiện hơn. Khi $y$ lấy từ chính $\pi$, trung bình của $s$ bằng 0. Khi $y$ lấy từ máy sinh $q$, trung bình ấy là một vector $\bar s$ khác 0. Giờ dùng định nghĩa của hiệp phương sai: trung bình của một tích bằng tích hai trung bình, cộng với hiệp phương sai. Gradient là trung bình của tích $R\,s$, nên nó tự tách thành hai mảnh:

[[7 formula]]
% công thức (giữ nguyên): \mathbb E_{y\sim q}[R\,s]=\underbrace{\mathbb E_q[R]\,\bar s}_{\text{drift}}+\underbrace{\mathrm{Cov}_q(R,s)}_{\text{tín hiệu}},\qquad \bar s=\mathbb E_{y\sim q}[s]
.cap Mảnh đầu là phần trôi (drift): nó chỉ cần phần thưởng trung bình khác 0 là có. Mảnh sau mới cho biết câu nào hơn câu nào.
[[/]]

:::slow Tính phần trôi bằng tay với hai token
Policy chia đều $0{,}5$ và $0{,}5$, máy sinh nhả token A với xác suất $0{,}6$. Theo logit của A, score là $+0{,}5$ khi gặp A và $-0{,}5$ khi gặp B.

Trung bình dưới máy sinh là $0{,}6\times0{,}5-0{,}4\times0{,}5=+0{,}1$. Ai cũng được 1 điểm mà A vẫn bị kéo lên. Trừ $0{,}1$ khỏi mỗi score, còn $+0{,}4$ và $-0{,}6$, trung bình là $0{,}6\times0{,}4-0{,}4\times0{,}6=0$. Con số $0{,}1$ cũng bằng đúng $0{,}6-0{,}5$, máy sinh trừ policy.
:::

Thử với một phần thưởng có nghĩa: token 1 được 1 điểm, ba token kia được 0. Lab tách ra phần trôi $(-0{,}0014;\,-0{,}0014;\,+0{,}0196;\,-0{,}0168)$ và phần tín hiệu $(+0{,}1847;\,-0{,}0598;\,-0{,}0807;\,-0{,}0443)$. Nhìn một bước, tín hiệu lớn hơn nhiều, và ta dễ nghĩ phần trôi chẳng đáng kể.

Có hai lý do để không bỏ qua nó. Phần trôi **luôn chỉ về một hướng**, bước nào cũng vậy, trong khi tín hiệu yếu dần khi mô hình giỏi lên. Và nó tự nuôi chính nó: policy dịch về phía token 3, máy sinh lại là bản sao lệch của policy mới, nên càng thiên về token 3 hơn nữa.

[Score Centering](https://arxiv.org/abs/2609.20807) của Marek và Ryabinin cho rằng phần trôi này là nguyên nhân chính khiến RL mất ổn định khi máy sinh và trainer khác nhau. Cách sửa của họ gọn trong một phép trừ: dùng $s-\bar s$ thay cho $s$.

## FN4.3 | Trừ hay nhân?

Từ [R22](lesson:rl-offpolicy), có lẽ bạn đang định nhân mỗi mẫu với $p/q$, tức importance sampling. Cách ấy đúng: nó không chệch, và trong lab nó cho gradient bằng đúng 0 khi phần thưởng hằng. Vấn đề là cái giá. Thử một token hiếm có $p=0{,}00247$ và $q=0{,}00012$. Tỉ số là 20, tức một mẫu như vậy nặng bằng hai mươi mẫu khác. Với cả câu, các tỉ số còn nhân dồn vào nhau. Để giảm phương sai, người ta thường cắt tỉ số. Lab cắt ở mức 1, và phần trôi quay lại ngay: $+0{,}0200$ cho token 3, dù phần thưởng vẫn hằng.

Phép trừ thì không có hệ số nhân nào để nổ. Đổi lại, nó chỉ xóa phần trôi, còn tín hiệu vẫn được đo dưới $q$ thay vì $p$. Ta xem hai cách chữa làm việc ra sao khi token 1 chỉ nhỉnh hơn các token khác $0{,}05$ điểm. Sau 400 bước, không chữa gì thì token 3 lên $0{,}984$ còn token 1, câu trả lời tốt nhất, tụt xuống $0{,}007$. Importance sampling đưa token 1 lên $0{,}842$. Score centering đưa lên $0{,}841$. Cả hai đều cứu được, chỉ chia phần còn lại cho ba token kia hơi khác nhau. Bài báo còn cho thấy có thể ghép hai cách khi rollout đã cũ.

:::far Trừ ở score hay trừ ở phần thưởng?
Hiệp phương sai $\mathrm{Cov}_q(R,s)$ đối xứng: trừ trung bình khỏi $s$, hay trừ trung bình khỏi $R$, đều ra nó. Cách sau chính là baseline ở [F3](lesson:g1-grad). Sao không dùng luôn trung bình nhóm?

Vì trung bình nhóm là một số cho cả câu, còn phần thưởng kỳ vọng thay đổi sau mỗi token. Ở giữa câu hai số ấy lệch nhau, và phần trôi còn sót lại. Muốn trừ đúng ở phía phần thưởng thì cần một mốc riêng cho từng tiền tố, tức critic ở [U8](lesson:u-value). Trừ $\bar s$ thì không cần tới nó.
:::

## FN4.4 | Một thí nghiệm bạn chạy lại được

Bốn token thì đẹp, nhưng mô hình thật có sụp như vậy không? [burtenshaw](https://huggingface.co/buckets/burtenshaw/score-centering-one-gpu) công bố trọn mã, nhật ký và phiên bản các gói cho một bản thu nhỏ: Qwen3-0.6B, trò chơi số Countdown, một GPU L40S, 58 phút. Trọng số của máy sinh bị cộng một lượng nhiễu cố định, mức $0{,}05$. Cả hai nhánh bắt đầu bằng nhau, đúng 37 trên 512 câu. Nhánh policy gradient thường tụt xuống 14, 2, 0 rồi nằm lại ở 0. Nhánh có score centering đi 146, 163, 241, 262 và 256.

Đọc kết quả này nên dè dặt. Đây là một seed, ở mức nhiễu mạnh nhất trong bài gốc, tối ưu bằng SGD. Nó cho thấy cơ chế sụp là có thật trong điều kiện khắc nghiệt. Còn ở độ lệch thường gặp hằng ngày, score centering giúp bạn được bao nhiêu thì thí nghiệm này chưa trả lời.

[[16 anim]]
% scene=importance id=anim-fn-score-centering-2
.lens Đây là cách "nhân" ở mục FN4.3. Chuyển từ hai phân phối gần nhau sang lệch xa, rồi xem ước lượng dần chỉ còn trông vào vài mẫu.
[[/]]

## FN4.5 | Tính $\bar s$ tốn những gì?

Phép trừ nghe đơn giản, nhưng muốn trừ thì phải có $\bar s$, trung bình của score dưới máy sinh. Theo từng logit, thành phần của nó là $q_v-p_v$, tức ta cần xác suất của máy sinh trên **toàn bộ** từ vựng, ở mọi vị trí. Thử nhân ra: 152.000 token, mỗi số 4 byte, là khoảng 608 KB cho một vị trí. Một lô 1.024 câu, mỗi câu dài 32.000 token, cần khoảng 20 TB. Không ai lưu thế.

Cách đi vòng là chỉ lưu top-k. Phần đuôi còn lại lấy từ trainer rồi co giãn cho khớp tổng khối lượng, vì ở đuôi hai bên thường gần giống nhau theo tỉ lệ. Lab thử với từ vựng 12 token: sai số của $\bar s$ là $0{,}0633$ khi $k=1$, $0{,}0264$ khi $k=4$, và chỉ còn $0{,}0006$ khi $k=8$. Thí nghiệm một GPU ở trên dùng $k=128$.

## FN4.6 | Đặt nó vào đâu trong hệ thống?

Đừng dùng score centering để che một độ lệch đáng lẽ sửa được. Việc đầu tiên vẫn là giảm chênh lệch từ gốc: cùng định dạng số, cùng cách tính attention, [replay đường đi](lesson:moe-rl-replay) nếu dùng MoE. [U3](lesson:u-mismatch) có danh sách đầy đủ. Score centering là lớp bảo vệ cho phần còn sót lại.

Có một trường hợp phép trừ theo từng token chưa đủ: các phương pháp dùng một tỉ số chung cho cả câu, vì mỗi token còn làm dịch cả tỉ số chung ấy. [Bài SeqSC](https://arxiv.org/abs/2612.02448) xử lý trường hợp này.

Còn muốn biết hệ thống của mình có bị trôi không thì có một phép thử gần như miễn phí. Đặt phần thưởng bằng 1 cho mọi câu, tắt phép trừ trung bình nhóm, chạy 50 bước rồi xem KL so với mô hình ban đầu. Phải tắt trừ trung bình nhóm, vì nó biến phần thưởng hằng thành 0 và che mất phần trôi. Nếu KL tăng đều, máy sinh của bạn đang dạy mô hình một điều mà bạn không hề yêu cầu.

[[24 code]]
.title FN4 · Bốn token và một máy sinh lệch
.prompt Với policy chia đều và máy sinh lệch logit $+0{,}3$ ở token 3, hãy đoán dấu của bốn thành phần gradient khi mọi phần thưởng bằng 1. Rồi đoán tiếp: importance sampling cắt ở mức 1 có còn cho gradient bằng 0 không?
.explain Gradient ở đây được tính chính xác bằng cách cộng qua cả bốn token, nên những gì bạn thấy là phần trôi thật chứ không phải nhiễu lấy mẫu. Mã đánh số token từ 0, nên "token 0" trong kết quả là token 1 trong bài. Phần cuối thử cách tính $\bar s$ khi chỉ có top-k.
[[/]]

[[25 conceptlab]]
% model=importance id=clab-fn-score-centering
.lens Cho $q$ nhỏ dần và nhìn tỉ số $p/q$ lớn lên. Score centering được thiết kế để không phải nhân với con số này.
[[/]]

[[26 summary]]
.items
- Score chỉ có trung bình bằng 0 khi mẫu đến từ chính policy. Máy sinh lệch một chút là có phần trôi, luôn về cùng một hướng.
- Trừ $\bar s$ xóa phần trôi mà không cần hệ số nhân nào. Tín hiệu còn lại vẫn được đo dưới phân phối của máy sinh.
- Phần thưởng hằng, tắt trừ trung bình nhóm, xem KL: phép thử rẻ nhất để biết hai máy có lệch nhau không.
[[/]]

[[27 reflist]]
[[/]]

[[28 quiz]]
.qs
Q: Mọi câu được 1 điểm và mẫu lấy từ chính policy đang học. Gradient kỳ vọng bằng bao nhiêu?
A) Entropy của policy
B) Độ dài trung bình của câu
C) 1
*D) 0
E: Score có trung bình bằng 0 dưới chính policy, nhân với một hằng số vẫn là 0. Chỉ khi mẫu đến từ nơi khác điều này mới hỏng.

Q: Phần trôi là tích của hai thứ nào?
A) Tỉ số $p/q$ và độ dài câu
*B) Phần thưởng trung bình và score trung bình, đều tính dưới máy sinh
C) Phương sai và số mẫu
D) Learning rate và entropy
E: Đó là $\mathbb E_q[R]\,\bar s$. Phần còn lại của gradient là hiệp phương sai giữa phần thưởng và score, tức tín hiệu thật.

Q: Phần thưởng hằng, bạn dùng importance sampling nhưng cắt tỉ số ở mức 1. Chuyện gì xảy ra?
A) Gradient vẫn đúng bằng 0
B) Phương sai tăng lên
*C) Phần trôi quay lại một phần
D) Tín hiệu mạnh hơn
E: Cắt tỉ số làm phép sửa không còn chính xác. Trong lab, token 3 lại nhận $+0{,}0200$ dù chẳng có gì để học.

Q: Score centering **không** sửa được điều gì?
A) Sự thiên lệch cùng một hướng qua các bước
B) Ảnh hưởng của phần thưởng trung bình khác 0
C) Phần trôi khi phần thưởng hằng
*D) Việc tín hiệu vẫn được đo dưới phân phối của máy sinh
E: Nó trừ đi phần trung bình, còn trọng số của từng mẫu thì giữ nguyên. Muốn đưa tín hiệu về đúng policy, phải dùng thêm importance sampling.

Q: Khi làm phép thử phần thưởng hằng, vì sao phải tắt trừ trung bình nhóm?
*A) Nó biến phần thưởng hằng thành 0 và che mất phần trôi
B) Nó làm máy chạy chậm
C) Nó thay đổi máy sinh
D) Nó cần nhóm lớn hơn
E: Mọi câu cùng 1 điểm thì trừ trung bình ra 0, gradient bằng 0, và bạn sẽ tưởng hệ thống khỏe mạnh.

Q: Trong thí nghiệm một GPU, nhánh thường về 0/512 còn nhánh centering đạt 256/512. Kết luận nào vừa tầm bằng chứng?
A) SGD tốt hơn Adam
B) Mọi hệ thống RL rồi sẽ sụp
*C) Cơ chế sụp có thật ở độ lệch mạnh, mới thấy trên một seed
D) Centering luôn làm tăng độ chính xác
E: Mức nhiễu $0{,}05$ là mức mạnh nhất trong bài gốc, chưa đại diện cho độ lệch thường gặp, và mới có một lần chạy.
[[/]]
