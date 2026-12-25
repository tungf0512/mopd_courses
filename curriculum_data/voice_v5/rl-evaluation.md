@lesson rl-evaluation | R14 | RL Evaluation: On-policy Return, Off-policy IS, Coverage & Uncertainty
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.p.mathdeep.anim.h3.p.p.code.reflist.h3.p.p.p.p.h3.p.p.h3.p.p.h3.p.h3.p.code.reflist.summary.quiz
@title
Policy mới có thật sự tốt hơn không?
@short
Đánh giá policy trong RL
@lede
Bạn có nhật ký một năm của bác sĩ cũ và muốn biết: nếu bác sĩ mới khám những bệnh nhân ấy thì kết quả ra sao? Có lúc nhật ký trả lời được. Có lúc nó không thể trả lời, dù bạn tính khéo tới đâu.
@studio
- Có ba cách đánh giá một policy từ dữ liệu cũ: đoán reward bằng mô hình, sửa bằng trọng số, và ghép cả hai. Hãy giải thích cho một người bạn mỗi cách tin vào điều gì, dùng ví dụ một quán ăn đổi thực đơn.
- Với $\mu=(0{,}8;\,0{,}2)$, $\pi=(0{,}5;\,0{,}5)$ và reward $(0;\,2)$, tự suy ba kết quả $1$; $0{,}67$ và $1$ của ước lượng doubly robust. Mỗi kết quả cần điều kiện nào?
- Bạn phải đánh giá một agent mới chỉ bằng log của agent cũ. Hãy viết kế hoạch: tách dữ liệu ra sao, kiểm tra hành động nào chưa từng được thử, và tính khoảng sai số theo đơn vị nào.
@body

[[0 meaning]]
.why Huấn luyện xong chưa phải là biết kết quả. Bài này trả lời hai câu hỏi. Nếu được chạy policy mới, chạy bao nhiêu và báo cáo thế nào cho đáng tin? Nếu *không* được chạy, chỉ có dữ liệu của policy cũ, thì ước lượng ra sao, và lúc nào phải nói "không biết"? Bạn cũng sẽ thấy vì sao tỉ số xác suất trong PPO ở R4 chưa phải là câu trả lời cho câu hỏi thứ hai.
.learn
- Viết trọng số cho cả quỹ đạo và cho từng reward khi đánh giá bằng dữ liệu của policy khác.
- Nhận ra trường hợp dữ liệu không thể trả lời, và phân biệt nó với trường hợp trả lời được nhưng rất nhiễu.
- Tách nhiễu của từng lần chơi, nhiễu của từng lần huấn luyện, và lỗi do chọn checkpoint trên tập test.
- Tính tay ước lượng doubly robust một bước, biết nó cứu được gì và không cứu được gì.
.pre R8 về policy tạo dữ liệu và policy đang được học; F1 về Monte Carlo và importance sampling; R4 về tỉ số trong PPO.
.next O1 và O6 học hẳn một policy từ dữ liệu có sẵn; R22 dùng cùng các trọng số này để huấn luyện; MR9 bàn cách đánh giá cho đáng tin.
[[/]]

## R14.1 | Được chạy thử thì chạy thế nào cho đúng?

Trường hợp dễ trước: bạn được chạy policy. Giữ nó cố định, cho chơi trên các ván đánh giá riêng, không dính tới dữ liệu huấn luyện, dùng đúng reward và đúng quy ước kết thúc ván của bài toán. Báo cáo trung bình hoặc trung vị, độ phân tán, số ván, số seed huấn luyện và số bước tương tác đã dùng.

Hai cái bẫy đang chờ ở đây. Cái thứ nhất: bạn lưu 20 checkpoint, chấm tất cả trên tập test, rồi báo cáo cái cao nhất. Tập test đã trở thành công cụ chọn mô hình, và con số ấy lạc quan hơn sự thật, vì cùng lý do khiến phép $\max$ ở R9 thổi phồng Q.

Cái thứ hai tinh vi hơn. Chơi 1.000 ván với một checkpoint cho bạn biết rất rõ *checkpoint đó* tốt cỡ nào. Nó không cho biết *thuật toán* tốt cỡ nào, vì huấn luyện lại với seed khác có thể ra một checkpoint khác hẳn. Muốn nói về thuật toán thì phải có nhiều seed huấn luyện. Khi bootstrap để tính khoảng sai số, hãy lấy mẫu lại theo đúng tầng: chọn seed trước, rồi chọn ván trong seed. Từng bước trong một ván dính chặt vào nhau, đừng coi chúng là các mẫu độc lập.

Giờ tới trường hợp khó: không được chạy policy mới $\pi$, chỉ có log của policy cũ $\mu$. Ý tưởng là quỹ đạo nào $\pi$ hay đi hơn $\mu$ thì tính nặng hơn, quỹ đạo nào $\pi$ ít đi thì tính nhẹ hơn. Hệ số ấy là tích các tỉ số xác suất dọc đường, gọi là **importance weight**. Đây vẫn là phép cân lại mẫu ở F1.6, chỉ khác là một "mẫu" bây giờ là cả một ván.

[[4 mathdeep]]
% công thức (giữ nguyên): \rho_{0:t}=\prod_{k=0}^{t}\frac{\pi(a_k|h_k)}{\mu(a_k|h_k)},\quad \hat J_{\rm IS}=\frac1N\sum_i\rho_{0:T_i-1}^{(i)}G_i,\quad \hat J_{\rm PDIS}=\frac1N\sum_i\sum_t\gamma^t\rho_{0:t}^{(i)}r_t^{(i)}
.name Trọng số cho cả quỹ đạo, và cho từng reward
.whole Cách thứ nhất (IS) nhân return cả ván với tích mọi tỉ số. Cách thứ hai (PDIS, per-decision) nhân từng reward $r_t$ chỉ với các tỉ số *tới bước $t$*, vì hành động về sau không thể ảnh hưởng một reward đã nhận. Cả hai cần: cùng cách bắt đầu và cùng môi trường, cùng cách tính reward, xác suất $\mu$ được ghi đúng, và hành động nào $\pi$ có thể chọn thì $\mu$ cũng phải có thể chọn. Ta viết theo lịch sử $h_k$ để dùng được cả khi quan sát không đủ Markov.
.intuition Phải nhân cả dãy, không chỉ tỉ số ở bước hiện tại, vì muốn *tới được* trạng thái này, quỹ đạo đã đi qua những lựa chọn trước đó, và $\pi$ có thể hiếm khi đi lối ấy.
.origin Viết xác suất của quỹ đạo dưới $\pi$ và dưới $\mu$, chia cho nhau: phần của môi trường triệt tiêu, chỉ còn tỉ số của các hành động. PDIS có trong bài của Precup, Sutton và Singh (nguồn trong bài).
[[/]]

[[5 anim]]
% scene=importance id=anim-rl-evaluation-1
.lens Chọn hai phân phối ngày càng lệch nhau và để ý vài mẫu bắt đầu gánh gần hết trọng số.
[[/]]

[[6 conceptlab]]
% model=importance id=rl-evaluation-lab-1
.lens Trung bình sau khi nhân trọng số luôn đúng. Vậy cái giá phải trả nằm ở đâu? Kéo $q(A)$ xuống thấp rồi nhìn cỡ mẫu hiệu dụng.
[[/]]

## R14.2 | Có những câu hỏi mà dữ liệu không trả lời được

Điều kiện cuối trong công thức, hành động nào $\pi$ có thể chọn thì $\mu$ cũng phải có thể chọn, nghe như một dòng ghi chú nhỏ. Thử bỏ nó đi. Bác sĩ cũ chưa bao giờ kê thuốc X, bác sĩ mới hay kê. Nhật ký không cho biết gì về thuốc X cả, và trong công thức, tỉ số có mẫu số bằng 0. Đây là chuyện *thiếu thông tin*, không phải chuyện tính toán khó, và không có trọng số nào bù được.

Nếu bác sĩ cũ từng kê X vài lần thì khác. Có thông tin, nhưng ít. Mỗi lần ấy nhận trọng số rất lớn, và kết quả phụ thuộc vào vài ca may rủi. Đây là vấn đề phương sai. Hai bệnh khác nhau, đừng chữa bằng cùng một thuốc.

Khi điều kiện đủ, IS cho kết quả đúng về trung bình. Nhưng trọng số là một *tích* dọc theo ván, nên ván càng dài nó càng dao động dữ dội. Người ta hay dùng hai cách làm dịu. Cách thứ nhất chia cho tổng trọng số, $\sum_i w_iG_i/\sum_iw_i$, gọi là weighted IS: ổn định hơn, đổi lại hơi lệch khi ít mẫu. Cách thứ hai cắt bớt trọng số quá lớn: cũng ổn định hơn, cũng lệch thêm. Nếu cắt, hãy thử vài mức cắt và báo cáo kết quả đổi ra sao. Cắt chỉ làm con số bớt nhảy, không làm nó đúng hơn.

Vì trọng số có thể dồn vào vài ván, số ván $N$ không còn cho biết kết quả dựa vào bao nhiêu dữ liệu. Có một con số đếm lại giúp ta:

[[10 mathdeep]]
% công thức (giữ nguyên): \operatorname{ESS}=\frac{(\sum_i w_i)^2}{\sum_i w_i^2}
.name Cỡ mẫu hiệu dụng
.whole Trọng số đều nhau thì ESS bằng đúng $N$. Một trọng số áp đảo thì ESS tụt về gần 1. Nó luôn nằm giữa $1$ và $N$, miễn là trọng số không âm và không phải tất cả bằng 0.
.intuition Hỏi ý kiến 1.000 người mà một người nắm gần hết số phiếu thì bạn thật ra chỉ đang hỏi một người. ESS thấp là chuông báo. ESS cao thì chưa nói được gì nhiều: nó không biết xác suất $\mu$ có bị ghi sai không, có yếu tố ẩn nào bị bỏ sót không, và nó không phải là khoảng tin cậy.
.origin So phương sai của trung bình có trọng số với trung bình thường của $N$ mẫu độc lập. Lab tính thử với ba trọng số.
[[/]]

[[11 anim]]
% scene=ci id=anim-rl-evaluation-2
.lens Mỗi vạch là khoảng tin cậy của một lần làm lại thí nghiệm. Đếm xem có mấy vạch trượt khỏi số thật.
[[/]]

## R14.3 | Tỉ số trong PPO không dùng để chấm điểm được

PPO ở R4 cũng có tỉ số $\pi/\mu$, nên rất dễ tưởng nó đang làm đúng việc này. Nó làm một việc khác. PPO nhân tỉ số của *một* hành động với advantage, còn trạng thái thì vẫn lấy từ rollout của policy cũ. Chuyện policy mới sẽ ghé những trạng thái khác chưa được sửa, và phép cắt tỉ số lại đổi thêm một lần nữa. Nó là một mục tiêu tốt để bước từng bước nhỏ quanh policy cũ. Đem con số của nó ra nói "policy mới sẽ được chừng này điểm" thì sai chỗ.

Cũng nên tách hai việc hay bị gọi chung là "học từ dữ liệu có sẵn". Offline RL muốn *tìm* một policy tốt. Bài này chỉ muốn *chấm* một policy cho sẵn (off-policy evaluation, OPE). Cả hai cùng sợ một thứ là hành động dữ liệu chưa từng thử.

Lab dưới đây liệt kê hết mọi quỹ đạo của một bài toán hai bước, nên không có may rủi nào: IS và PDIS phải ra đúng bằng giá trị thật.

[[15 code]]
.title Lab R14 · IS, PDIS và hành động chưa từng thử
.prompt $\pi$ chọn hành động 1 với xác suất $0{,}8$ ở cả hai bước, reward bằng chính hành động, $\gamma=0{,}9$. Tự tính giá trị thật $0{,}8+0{,}9\times0{,}8$ rồi đối chiếu với IS và PDIS. Nếu $\mu$ không bao giờ chọn hành động 1, bạn sẽ in ra con số nào?
.explain Cả ba cách đều cho $1{,}52$. ESS của ba trọng số $0{,}1$; $0{,}1$ và $2{,}8$ chỉ khoảng $1{,}145$. Với câu hỏi cuối, đáp án đúng là không in số nào: `assert` cuối phát hiện trường hợp thiếu độ phủ để từ chối. Thêm một số nhỏ vào mẫu số vẫn cho ra một con số, nhưng con số đó không đến từ dữ liệu.
[[/]]

[[16 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R14.4 | Mở từng quỹ đạo ra xem

Lab in ra $1{,}52$. Ta ghép lại con số ấy từ từng quỹ đạo để thấy trọng số làm việc ra sao. $\mu$ chọn đều $[0{,}5;\,0{,}5]$, $\pi$ là $[0{,}2;\,0{,}8]$. Xét quỹ đạo chọn hành động 1 ở cả hai bước.

- Return: $1+0{,}9=1{,}9$.
- Xác suất dưới $\mu$: $0{,}25$. Dưới $\pi$: $0{,}64$. Trọng số: $0{,}64/0{,}25=2{,}56$.
- Góp vào kỳ vọng: $0{,}25\times2{,}56\times1{,}9=1{,}216$.

Ba quỹ đạo còn lại góp $0{,}304$, cộng lại được $1{,}52$. Để ý rằng riêng quỹ đạo này, trọng số nhân return là $4{,}864$, lớn hơn cả điểm tối đa có thể đạt. Không có gì sai cả. Từng số hạng không phải là giá trị của policy; chỉ trung bình của chúng mới là.

PDIS nhẹ tay hơn. Với reward ở bước đầu, nó chỉ nhân tỉ số đầu $0{,}8/0{,}5=1{,}6$ thay vì $2{,}56$, vì hành động thứ hai chưa xảy ra. Bớt nhân thì bớt nhiễu. Nhưng đừng bớt quá đà: ở bước hai mà bỏ luôn tỉ số đầu thì sai, vì $\pi$ và $\mu$ tới bước hai với tần suất khác nhau.

:::slow Bỏ bớt một thừa số mà vẫn đúng sao?
Xét riêng reward $1$ nhận ở bước đầu. PDIS cho nó trọng số $1{,}6$. IS còn nhân thêm tỉ số của bước hai, là $1{,}6$ nếu lần đó chọn hành động 1, hoặc $0{,}2/0{,}5=0{,}4$ nếu chọn hành động 0.

Dưới $\mu$, hai khả năng ấy ngang nhau, nên tỉ số bước hai có trung bình $0{,}5\times1{,}6+0{,}5\times0{,}4=1$. Vậy IS cho trọng số lúc $2{,}56$, lúc $0{,}64$, trung bình vẫn là $1{,}6$. Nhân thêm một số có trung bình bằng 1 thì đáp án không đổi, chỉ thêm rung lắc.
:::

Còn ESS của ba trọng số trong lab: tổng là $3$, tổng bình phương là $7{,}86$, nên $\text{ESS}=9/7{,}86\approx1{,}145$. Ba quỹ đạo mà chỉ đáng giá hơn một chút.

Trong thực tế, chỗ hay sai nhất lại là $\mu$. Xác suất phải là xác suất *thật sự* đã dùng lúc bốc hành động: sau temperature, sau top-k, sau khi che những hành động bị cấm, sau cả những lần hệ thống ghi đè lựa chọn của mô hình. Lấy softmax của mô hình hiện tại thay vào là sai. Còn nếu người ra quyết định cũ dựa vào một thông tin không được ghi lại, như bác sĩ nhìn sắc mặt bệnh nhân, thì $\mu(a\mid h)$ tính từ phần được ghi có thể không đủ để sửa.

## R14.5 | Loss giảm không phải là điểm tăng

Đọc tới đây có thể bạn nghĩ: phiền thế thì nhìn luôn vào log huấn luyện cho nhanh. Mở log của một framework, bạn thấy sẵn reward trung bình, advantage, loss. Rất dễ coi đó là kết quả đánh giá. Nhưng reward trong buffer thuộc về các rollout dùng để học, và loss PPO hay GRPO chỉ là mục tiêu của một bước cập nhật. Chúng còn có thể đổi vì lý do rất tầm thường: thay cách mask phần đệm là mẫu số của phép trung bình đã khác. Muốn biết policy tốt hơn chưa, phải có những lần chơi riêng, hoặc một ước lượng OPE nói rõ giả định.

Khi viết kết quả, ghi đủ: bao nhiêu bài, bao nhiêu mẫu mỗi bài, giới hạn độ dài và cách sinh câu trả lời, bao nhiêu seed, chọn checkpoint theo tiêu chí nào. Nếu dùng IS thì phải lưu phân phối của $\mu$ và kiểm tra độ phủ. Việc trainer đã lưu sẵn một tỉ số cho từng token chưa có nghĩa là dữ liệu phủ đủ những gì policy mới muốn làm.

## R14.6 | 400 câu trả lời, 50 câu hỏi

Khoảng sai số nào cũng cần biết ta có bao nhiêu mẫu, và đếm mẫu không dễ như đếm dòng trong file. Hai mô hình cùng trả lời 50 câu hỏi, mỗi câu 8 lần. Vậy mỗi mô hình có 400 câu trả lời. Có 400 mẫu độc lập không? Còn tùy bạn định nói về điều gì.

Nếu muốn nói về *câu hỏi mới*, thì chỉ có 50 mẫu. Tám câu trả lời cho cùng một bài khó đều dễ sai, chúng nói đi nói lại một chuyện. Cách làm: tính chênh lệch giữa hai mô hình trên từng câu hỏi, rồi bootstrap bằng cách bốc lại câu hỏi, mỗi lần bốc trúng câu nào thì mang theo cả tám lần trả lời của cả hai mô hình. Còn nếu chỉ muốn biết điểm trên đúng 50 câu này dao động ra sao khi sinh lại câu trả lời hoặc huấn luyện lại, thì giữ nguyên câu hỏi và lặp lại đúng phần ngẫu nhiên ấy.

Với OPE, hãy báo thêm: những hành động nào không có trong dữ liệu, ván dài bao nhiêu, trọng số đã bị biến đổi ra sao, và ESS tính trên đơn vị nào. Một khoảng tin cậy hẹp không cứu được nhánh mà $\mu$ chưa từng ghé. [MC1](lesson:mc-design) và [GR3](lesson:gr-update-audit) nối hai nguồn bất định này lại.

## R14.7 | Đoán, sửa, hay cả hai?

Tới giờ ta chỉ sửa bằng trọng số. Có một cách tự nhiên khác: học một mô hình $m(a)$ đoán reward của từng hành động, rồi lấy trung bình theo $\pi$. Đó là direct method. Nó không nhiễu vì trọng số, nhưng $m$ sai đâu thì kết quả sai đó.

Hai cách ghép lại được với nhau: lấy lời đoán của mô hình, rồi dùng dữ liệu thật để sửa phần nó đoán lệch. Với một bước và một tình huống cố định, mỗi mẫu $(A,R)$ cho:

$$\hat J=m_\pi+\frac{\pi(A)}{\mu(A)}\big(R-m(A)\big),\qquad m_\pi=\sum_a\pi(a)\,m(a)$$

Cách này gọi là **doubly robust** (DR), vì nó có hai cơ hội để đúng. Gọi $r(a)$ là reward trung bình thật của hành động $a$. Nếu $\mu$ đúng và phủ đủ, hành động $a$ xuất hiện với xác suất $\mu(a)$ và được nhân $\pi(a)/\mu(a)$, nên $\mu(a)$ khử nhau và phần sửa có kỳ vọng $\sum_a\pi(a)(r(a)-m(a))$. Cộng với $m_\pi$ thì $m$ triệt tiêu, còn lại đúng giá trị thật, dù $m$ sai bao nhiêu. Nếu $m$ đúng, phần $R-m(A)$ trung bình bằng 0, nên trọng số có sai cũng nhân với 0. Nếu *cả hai* cùng sai thì không còn lời hứa nào.

Có hai điều kiện nằm trong lập luận trên. $m$ và $\mu$ phải được cố định trước, không học từ chính những mẫu đang dùng để đánh giá; vì thế người ta chia dữ liệu, học ở phần này, đánh giá ở phần kia (cross-fitting). Và công thức chỉ dành cho một bước. Với nhiều bước, phải xử lý lịch sử và tỉ số ở từng bước như Jiang và Li đã làm. Chia dữ liệu khéo tới đâu cũng không tạo ra được thông tin về hành động chưa ai thử.

:::far Doubly robust là một control variate
[MC1](lesson:mc-design) dạy cách trừ khỏi $Y$ một đại lượng dao động cùng nhịp với nó, miễn là ta biết trước trung bình để cộng trả. Ở đây $Y$ là reward đã nhân trọng số, đại lượng đem trừ là lời đoán $m(A)$ cũng nhân trọng số ấy, và trung bình biết trước là $m_\pi$. Baseline trong policy gradient ở [R4](lesson:rl-ppo) cũng thuộc họ này, với trung bình biết trước bằng 0. Mốc đoán càng sát thì phần còn lại càng nhỏ, và càng ít nhiễu.
:::

## R14.8 | Thử cả ba trường hợp trên giấy

Lấy $\mu=(0{,}8;\,0{,}2)$, $\pi=(0{,}5;\,0{,}5)$, reward trung bình thật $(0;\,2)$. Giá trị thật của $\pi$ là $0{,}5\times0+0{,}5\times2=1$. Mô hình đoán sai: $m=(0{,}3;\,1{,}2)$, nên direct method cho $m_\pi=0{,}75$.

1. **$m$ sai, $\mu$ đúng.** Phần sửa là $0{,}5\times(0-0{,}3)+0{,}5\times(2-1{,}2)=0{,}25$. Tổng bằng $1$, đúng.
2. **Cả hai sai**, ta tưởng $\hat\mu=(0{,}5;\,0{,}5)$. Mọi trọng số thành $1$, phần sửa là $0{,}8\times(-0{,}3)+0{,}2\times0{,}8=-0{,}08$. Tổng bằng $0{,}67$, còn tệ hơn cả lúc chưa sửa.
3. **$m$ đúng, $\mu$ sai.** Phần sửa bằng 0, tổng bằng $1$, lại đúng.

Trường hợp 2 đáng nhớ nhất. Chữ "doubly" nghe như bảo hiểm hai lớp, nhưng khi cả hai lớp cùng thủng thì phép sửa có thể kéo bạn ra xa hơn. Và đây là các con số kỳ vọng, tính trên vô hạn mẫu. Với vài trăm mẫu thật, kết quả còn dao động quanh chúng, nên vẫn phải kèm khoảng sai số.

[[32 code]]
.title Lab R14 · Doubly robust trong ba trường hợp
.prompt Tự tính ba tổng ở R14.8 trước khi chạy. Sau đó giữ mô hình sai và thử vài cặp $\hat\mu$ khác, vẫn cộng lại bằng 1: có cặp sai nào tình cờ cho đúng $1$ không?
.explain Mã in cặp (direct method, DR): $(0{,}75;\,1)$ khi chỉ mô hình reward sai, $(0{,}75;\,0{,}67)$ khi cả hai sai, $(1;\,1)$ khi chỉ $\mu$ sai. Với câu hỏi cuối, giải phương trình sẽ thấy trong ví dụ này chỉ cặp đúng $(0{,}8;\,0{,}2)$ mới cho $1$. Nếu có xác suất nào không dương, hàm từ chối tính, vì khi đó dữ liệu không phủ đủ.
[[/]]

[[33 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[34 summary]]
.items
- Trước khi so hai policy, chốt thước đo, đơn vị lấy mẫu và cách chọn checkpoint. Nhiều ván không thay được nhiều seed huấn luyện.
- IS và PDIS cần xác suất $\mu$ được ghi đúng, cùng môi trường và độ phủ đủ. Ván càng dài thì trọng số càng nhiễu.
- Mục tiêu của PPO, IS có chia tổng trọng số và IS bị cắt là những đại lượng khác nhau. Chỉ IS gốc, khi đủ điều kiện, mới đúng về trung bình.
- Doubly robust một bước đúng khi mô hình reward đúng *hoặc* $\mu$ đúng. Cả hai sai, hoặc thiếu độ phủ, thì không có bảo đảm nào.
[[/]]

[[35 quiz]]
.qs
Q: Ở một lịch sử $h$, policy mới có thể chọn hành động $a$ nhưng $\mu(a\mid h)=0$. Đánh giá bằng IS thì sao?
A) Thêm một số nhỏ vào mẫu số là đúng lại
*B) Dữ liệu không có thông tin về hành động đó, nên không trả lời được
C) Vẫn đúng về trung bình, chỉ nhiễu hơn
D) ESS sẽ bằng đúng $N$
E: Chưa ai thử $a$ thì không ai biết nó đem lại gì. Thêm một số nhỏ là lặng lẽ thay thông tin thiếu bằng một giả định.

Q: Vì sao PDIS chỉ nhân các tỉ số tới bước $t$ cho reward $r_t$?
*A) Vì hành động về sau không ảnh hưởng được reward đã nhận
B) Vì không cần biết xác suất $\mu$
C) Vì các trạng thái độc lập với nhau
D) Vì $\gamma$ phải bằng 1
E: Tỉ số của các bước sau có trung bình bằng 1 nên bỏ đi không làm lệch, mà lại bớt nhiễu.

Q: Bạn chơi 1.000 ván với một checkpoint. Có thay được cho việc huấn luyện lại với 10 seed không?
A) Có, vì 1.000 lớn hơn 10
B) Có, nếu điểm trung bình dương
*C) Không, vì hai việc đo hai nguồn dao động khác nhau
D) Chỉ thay được với PPO
E: 1.000 ván nói về một checkpoint. Muốn biết thuật toán có ổn định không, phải xem các lần huấn luyện khác nhau cho ra những checkpoint nào.

Q: $\mu=(0{,}8;\,0{,}2)$, $\pi=(0{,}5;\,0{,}5)$, reward thật $(0;\,2)$, mô hình đoán $(0{,}3;\,1{,}2)$. Dùng đúng $\mu$ thì kỳ vọng của DR là bao nhiêu?
A) $0{,}75$
B) $0{,}67$
*C) $1$
D) $2$
E: Mô hình cho $0{,}75$, phần sửa có kỳ vọng $0{,}25$. Tổng bằng đúng giá trị thật dù mô hình đoán sai. Con số $0{,}67$ là khi $\mu$ cũng sai.

Q: Cả xác suất $\mu$ lẫn mô hình reward đều sai. "Doubly robust" bảo đảm điều gì?
A) Vẫn đúng về trung bình
B) Không cần độ phủ nữa
C) Có sẵn một khoảng tin cậy
*D) Không bảo đảm gì cả
E: Phương pháp có hai cơ hội để đúng, và ở đây cả hai đều mất. Trong ví dụ của bài, kết quả $0{,}67$ còn xa sự thật hơn direct method.
[[/]]
