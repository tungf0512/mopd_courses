@lesson ov-teacher-pool | OV6 | Nhiều Teacher: Chọn Từng Token, Và Những Checkpoint Cũ Của Chính Mình
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.h3.p.p.p.p.formula.h3.p.ul.p.p.p.h3.p.p.h3.p.ul.p.p.h3.p.p.p.p.h3.p.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Nhiều teacher: chọn từng token, và những checkpoint cũ của chính mình
@short
Nhiều teacher và checkpoint cũ
@lede
Checkpoint có điểm thấp nhất trong bốn bản lại là người nên dạy trước. Bài này chọn thầy ở từng token, chọn thầy theo bài còn sai, rồi hỏi điều gì mất đi khi ra khỏi vùng đã dạy.
@studio
- Giải thích cho người mới vì sao checkpoint kém điểm nhất có thể là người thầy nên gọi đầu tiên.
- Mô hình gốc cho ba token xác suất $1/4$, $1/4$, $1/8$. Teacher cho $1/8$, $1/2$, $1/8$. Student cho $1/8$, $1/4$, $1/4$. Tính $e$, $d$ và cosine bằng log cơ số 2.
- Dự án của bạn có 20 checkpoint RL và một bộ 500 bài kiểm định. Thiết kế cách tách bài thật sự bị quên khỏi bài từng trúng nhờ may.
@body

[[0 meaning]]
.why Có nhiều teacher thì phải quyết định nghe ai, và quyết định ấy có thể đổi theo từng token hoặc theo từng bài student còn sai. Bài này cho bạn cách tính cho cả hai, cùng một phép thử để biết gộp xong có mất gì không.
.learn
- Tính trọng số ExpertAlign của từng teacher tại một token.
- Chọn checkpoint cũ làm teacher theo phần student còn thiếu, và cập nhật sau mỗi vòng.
- Phân biệt phần trăm điểm với phần trăm tiến bộ, trong vùng đã dạy với ngoài vùng.
.pre OV5 về phần xác suất chung, bài 6 về MOPD, MI2 về teacher bổ sung cho nhau, NE3 về quên giữa các giai đoạn.
.next OV7 giữ một teacher là chính mình và đổi thứ nó được nhìn thấy; OV11 đưa việc chọn hồ thầy vào cây quyết định; MR8 đo việc giữ kỹ năng cho kỹ.
[[/]]

## OV6.1 | Một nhãn cho cả bài có đủ không?

Đề bài viết: "Tính tổng các số từ 1 đến 100, kiểm tra lại bằng Python, rồi trả kết quả theo khuôn JSON." Bạn có ba teacher: toán, code, và làm theo chỉ dẫn. Đề này thuộc về ai?

MOPD như ở [bài 6](lesson:mopd) thường dán cho mỗi đề một nhãn miền rồi giao cả câu trả lời cho một teacher. Dán "toán" thì đoạn mã và đoạn JSON do thầy toán chấm. Cách này chạy tốt khi nhãn rõ. Trong thí nghiệm của [bài báo MOPD](https://arxiv.org/abs/2606.30406) trên Qwen3-30B-A3B với ba miền, điểm chuẩn hóa đạt $0{,}937$, còn RL trộn chung các miền đạt $0{,}882$. Ở thang này, $0$ là student ban đầu và $1$ là teacher của từng miền.

Còn hai câu hỏi bỏ ngỏ. Có thể đổi thầy ngay giữa câu không? Và nếu không ai cho bạn teacher mới thì tìm ở đâu?

Hoạt cảnh dưới đây cho xem trước câu hỏi thứ hai, với bốn checkpoint của cùng một lần chạy. Phép tính của nó nằm ở OV6.6 và OV6.7.

[[5 anim]]
% scene=ov6pool id=anim-ov-teacher-pool-1
.lens Nhìn bốn bài cuối mà student còn thiếu, và xem checkpoint nào giải được chúng. Đổi luật gọi thầy để thấy điểm cao dẫn tới một người không còn gì để dạy.
[[/]]

## OV6.2 | Trộn lời chấm ở từng token

Bắt đầu với câu hỏi thứ nhất. Ở dạng B của chương này, teacher $i$ chấm token vừa viết bằng một advantage riêng: log-xác suất của teacher trừ log-xác suất của student. [MOPD-Router](https://arxiv.org/abs/2609.30837) hỏi mọi teacher rồi cộng có trọng số:

[[8 formula]]
% công thức (giữ nguyên): \hat A_t=\sum_i w_{i,t}\,\big[\log\pi_{T_i}(\hat y_t\mid x,\hat y_{<t})-\log\pi_\theta(\hat y_t\mid x,\hat y_{<t})\big]
.cap Trong ngoặc là lời chấm của riêng teacher $i$ cho token $\hat y_t$. $w_{i,t}$ là phần nghe theo teacher ấy, tại đúng vị trí $t$.
[[/]]

Giao theo nhãn là trường hợp riêng: một trọng số bằng $1$, còn lại bằng $0$, và giữ nguyên suốt câu. Chia đều là mọi trọng số bằng $1/3$. Theo [KD3](lesson:kd-mixtures), nếu $w$ đứng yên thì cộng các log như thế kéo student về trung bình nhân của các thầy. Điểm mới là $w$ đổi theo từng token. Lấy gì để tính $w$ khi không có nhãn?

## OV6.3 | Ba tín hiệu để chọn thầy

Bài báo thử ba cách chấm một teacher tại một vị trí.

**Entropy: thầy nào chắc chắn hơn thì được nghe nhiều hơn.** Nghe hợp lý, nhưng thầy toán của họ có entropy thấp hơn hai thầy kia một cách cố hữu, nên chắc chắn nhất ở khoảng 70% số vị trí, bất kể student đang viết gì. [MR4](lesson:mr4) sẽ nói kỹ vì sao tự tin khác với đáng tin.

**Novelty: thầy nào nói khác student, ở chỗ student với tới.** Điểm là tích của hai phần: phần xác suất chung trên các ứng viên top-k chung, và độ lệch giữa hai bên bên trong nhóm ấy. Phần đầu chính là cây thước ở [OV5](lesson:ov-teacher-fit).

**ExpertAlign: thầy đang sửa student theo đúng chuyên môn của mình.** Các teacher sinh ra từ một mô hình gốc chung. Trên $k$ token student thích nhất, lập hai vector. Vector $e$ là log-xác suất của teacher trừ của mô hình gốc, tức điều thầy học được nhờ RL. Vector $d$ là log-xác suất của teacher trừ của student, tức hướng thầy muốn sửa. Lấy cosine của góc giữa chúng, âm thì cho về $0$, rồi chia cho tổng để thành trọng số.

[[15 formula]]
% công thức (giữ nguyên): c_i=\max\!\left(\frac{\langle e_i,d_i\rangle}{\lVert e_i\rVert\,\lVert d_i\rVert},\,0\right),\qquad w_i=\frac{c_i}{\sum_j c_j}
.cap $c_i$ gần $1$ khi hướng sửa trùng với hướng chuyên môn, và bằng $0$ khi hai hướng vuông góc hoặc ngược nhau. $w_i$ là phần của teacher $i$ trong tổng. Nếu mọi $c_i$ bằng $0$ thì vị trí ấy bị bỏ qua.
[[/]]

## OV6.4 | Tính tay một vị trí

Ba token đầu có xác suất như sau, phần còn lại nằm ở các token khác. Dùng log cơ số 2 cho gọn, vì cosine không đổi khi đổi cơ số.

- Mô hình gốc: $1/2$, $1/4$, $1/8$. Student: $1/8$, $1/2$, $1/8$.
- Thầy toán: $1/8$, $1/2$, $1/4$. Vậy $e=(-2;\,1;\,1)$, $d=(0;\,0;\,1)$, cosine $0{,}408$.
- Thầy code: $1/16$, $1/4$, $1/2$. Vậy $e=(-3;\,0;\,2)$, $d=(-1;\,-1;\,2)$, cosine $0{,}793$.
- Thầy chỉ dẫn: $1/4$, $1/4$, $1/8$. Vậy $e=(-1;\,0;\,0)$, $d=(1;\,-1;\,0)$, cosine $-0{,}707$.

Thầy chỉ dẫn bị loại. RL đã dạy thầy ấy hạ token đầu từ $1/2$ xuống $1/4$, mà student đã hạ tới $1/8$. Lời sửa bây giờ kéo student lùi lại. Nhìn bằng hình học: tích vô hướng đổi dấu đúng lúc hình chiếu của student lên hướng của thầy, như ở [LA2](lesson:la-projection), vượt qua chính thầy.

:::slow Đi quá thầy thì sao lại đổi dấu?
Chỉ nhìn một token, và đo mọi thứ bằng số bước kể từ mô hình gốc. Mô hình gốc đứng ở $0$, thầy đứng ở $+1$, nên $e=+1$. Student ở $0{,}5$ thì thầy bảo đi tiếp: $d=1-0{,}5=+0{,}5$, cùng dấu với $e$. Student ở đúng $1$ thì $d=0$, thầy hết chuyện để nói. Student đã tới $2$ thì $d=1-2=-1$, ngược dấu với $e$. Thầy đang bảo nó quên bớt đúng thứ mà chính thầy từng phải học.
:::

Trọng số còn lại là $0{,}340$ cho toán, $0{,}660$ cho code. Nếu student vừa viết token thứ ba, hai thầy cho advantage $1$ và $2$, trộn được $1{,}66$. Chia đều cả ba thì chỉ được $1{,}00$.

Thử một trường hợp đặc biệt: student còn y hệt mô hình gốc, như student 4B trong bài lúc mới bắt đầu. Khi ấy $d$ bằng $e$, mọi cosine bằng $1$, và ExpertAlign trở thành chia đều. Router này chỉ bắt đầu phân biệt các thầy khi student đã rời điểm xuất phát.

## OV6.5 | Router hơn được bao nhiêu?

Trên bộ đề có nhãn, student Qwen3-4B, trung bình chín benchmark: giao theo nhãn 50,63, chia đều 48,16, ExpertAlign 54,58. Tức là hơn giao theo nhãn 3,95 điểm mà không dùng nhãn. Với student 1.7B, mức hơn là 2,67 điểm. So với Open-MOPD, một bản giao theo nhãn có cân ngân sách, student 1.7B chỉ hơn 1,11 điểm và khoảng tin cậy chứa số $0$.

Entropy thì gần như không hơn gì giao theo nhãn. Chi phí tính trên mỗi token của ExpertAlign cao gấp $1{,}18$ lần, vì phải chạy thêm mô hình gốc. Tất cả mới thử với ba teacher cùng họ Qwen3. Nếu các teacher có gốc khác nhau thì vector $e$ phải định nghĩa lại.

## OV6.6 | Hồ thầy có sẵn trong ổ cứng

Giờ tới câu hỏi thứ hai: tìm thầy ở đâu. Một lần chạy RL để lại hàng chục checkpoint, và ta giữ bản có điểm kiểm định cao nhất. [Agentic-OPD](https://arxiv.org/abs/2611.12799) nhìn lại đống còn lại. Lấy một ví dụ đồ chơi có 12 bài và bốn checkpoint theo thứ tự thời gian:

- C1 giải được bài 1, 2, 3, 9, 10, 11: sáu bài.
- C2 giải được bài 1, 2, 3, 4, 5, 8, 9: bảy bài.
- C3 giải được bài 1 tới 8: tám bài, cao nhất.
- C4 giải được bài 1, 2, 4, 5, 6, 7, 12: bảy bài.

Hợp lại, cả 12 bài đều từng có checkpoint giải được, hơn C3 tới 50%. [NE3](lesson:ne-stage-selection) đo sự quên theo cả môn. Ở đây ta đo theo từng bài, và nó xảy ra ngay trong một lần chạy, một môn. Trong bài báo, agent tìm kiếm cỡ 3B sau 500 bước giải được 2.808 bài kiểm định, còn số bài được ít nhất ba checkpoint giải là 4.553.

Hãy cẩn thận với chữ "quên". Hợp của nhiều lần thử giống pass@k ở [R28](lesson:rl-maxrl): thử càng nhiều thì trúng càng nhiều. Một bài mà checkpoint nào cũng chỉ trúng 2% vẫn có 32% khả năng được ít nhất ba trong 100 checkpoint giải, nếu coi các lần trúng độc lập. Phần chênh cho biết còn chỗ để tìm, nhưng có lẫn may rủi.

## OV6.7 | Gọi thầy theo chỗ mình còn thiếu

Student xuất phát từ C3, còn thiếu bài 9, 10, 11, 12. Gọi ai dạy trước? Đếm phần bù như ở [MI2](lesson:mi-teacher-complementarity): C1 bù ba bài, C2 bù một, C4 bù một. Chọn C1, checkpoint có điểm **thấp nhất**.

Sau một vòng, giả sử student học được bài 9, 10 nhưng chưa học được bài 11. C1 và C4 giờ mỗi thầy bù một bài. Để không gọi mãi một người, phương pháp tăng trọng số cho bài còn sai mà thầy vừa rồi không giải được. Trong ví dụ này mỗi lần tăng $0{,}5$: bài 12 lên $1{,}5$, bài 11 vẫn là $1$, nên C4 được gọi. Đây là phép chọn tham lam: mỗi vòng lấy người bù nhiều nhất, rồi đo lại student.

:::far Trọng số tăng dần, giống khoản thưởng của UCB
Ở [R5](lesson:rl-bandits), máy nào ít được kéo thì được cộng thêm điểm, để một lần xui đầu trận không khiến nó bị bỏ quên. Ở đây, bài nào chưa ai dạy tới thì nặng thêm sau mỗi vòng, để nó không bị những bài dễ gom lấn mất lượt. Hai bên cùng chống việc bỏ quên, nhưng khác nhau một chỗ: UCB cộng cho *máy* vì ta chưa biết máy ấy tốt xấu ra sao, còn ở đây ta cộng cho *bài* dù bảng đúng sai đã biết trước. Nếu một bài không checkpoint nào giải được, trọng số tăng mãi của nó có ích gì không?
:::

Gọi đúng thầy rồi vẫn phải lọc lời dạy, vì C1 kém student ở nhiều bài. Có ba lớp lọc: chỉ giữ đề mà thầy có tỉ lệ đúng cao hơn trò, chỉ giữ những rollout trò làm sai, và chỉ tính loss trên token trò viết, bỏ qua kết quả công cụ. GLM-5 ở [bài 7](lesson:mimo) cũng lấy checkpoint của mình làm thầy, nhưng là checkpoint cuối của mỗi giai đoạn. Ở đây lịch gọi thầy chạy theo lỗi của trò.

Kết quả tìm kiếm trung bình bảy benchmark, so với bản GRPO tốt nhất: tăng 2,8 điểm với Qwen2.5-3B, 7,4 điểm với Qwen2.5-7B, 2,6 điểm với Qwen3-4B. Soi từng câu trên 2.000 câu kiểm định của bản Qwen3-4B thì khiêm tốn hơn: lấy lại 60 câu, làm mất 45 câu khác.

## OV6.8 | Ra khỏi vùng đã dạy thì sao?

Gộp xong, bảng điểm thường rất đẹp. Bài [On the Generalization Limitation of On-Policy Distillation](https://arxiv.org/abs/2611.05609) hỏi tiếp: đẹp ở đâu? Student là Qwen3-8B, chủ yếu thử trên toán. Trên các bộ đề trong vùng đã dạy, OPD và MOPD đạt 96,04% tới 102,73% điểm của teacher. Trên các bộ khó hơn, ngoài vùng ấy, student thấp hơn **chính mô hình gốc** 2,45% tới 16,25%. Với đề đòi ghép hai kỹ năng như ở [MI3](lesson:mi-conditioning-composition), nó kém thầy giỏi nhất 18,19% tới 24,34%.

Coi chừng mẫu số. Khi dạy và chấm đều bằng GSM8K, mô hình gốc được 83,40, student 93,78, teacher 95,30. Chia hai điểm cho nhau được 98,4%. Chia phần tiến bộ, tức $10{,}38$ trên $11{,}90$, chỉ được 87,2%. Khi đọc "giữ được bao nhiêu phần trăm", hãy hỏi phần trăm của điểm hay của phần tiến bộ.

MOPD vẫn quên ít hơn RL trộn trong các thí nghiệm này. Thay teacher bằng Qwen3-32B mạnh hơn mà giữ đề hẹp thì student vẫn tụt. Trộn thêm 10% đề rộng hơn thì cả năm bộ đều vượt mô hình gốc, với AIME chấm bằng pass@8. Một cách khác là ôn lại: thêm đề lập trình và để mô hình gốc làm thầy ở đó, nhờ vậy năm trên tám bộ ngoài vùng khá lên so với OPD thường. [MR8](lesson:mr8) sẽ đo việc giữ kỹ năng cho kỹ.

## OV6.9 | Lập hồ thầy cho dự án của bạn

Gom cả bài lại thành bốn việc:

- Giữ checkpoint đều đặn trong lúc chạy RL, kèm bảng bài nào đúng bài nào sai.
- Xếp thầy theo phần student còn thiếu, đo lại sau mỗi vòng.
- Mời cả mô hình gốc vào hồ, cho những vùng bạn không định dạy.
- Để riêng một bộ đề ngoài vùng, và chấm mô hình gốc trên đó trước khi bắt đầu.

Những bài báo này còn mới, mỗi bài một nhóm, một vài mô hình. Một câu chưa ai trả lời: router chọn thầy theo token, Agentic-OPD chọn thầy theo bài còn sai. Ghép hai cách lại, với mỗi checkpoint là một "chuyên gia" có vector $e$ riêng so với mô hình gốc, liệu có lấy lại được nhiều hơn 60 câu?

Còn khi hồ chỉ có đúng một thầy là chính mình lúc này, thứ duy nhất khác đi được là điều thầy nhìn thấy. Đó là [OV7](lesson:ov-self-distill).

[[42 code]]
.title Chọn thầy theo token, rồi chọn thầy theo bài
.prompt Lab có năm phần nhỏ. Phần 1 tính $e$, $d$, cosine và trọng số của ba thầy ở OV6.4. Phần 2 và 3 lập bảng bốn checkpoint rồi gọi thầy qua hai vòng. Trước khi chạy, hãy đoán: nếu đổi mức tăng trọng số `ETA` từ $0{,}5$ thành $0$, vòng hai gọi ai?
.explain Ở phần 1, thầy chỉ dẫn có cosine $-0{,}707$ nên trọng số bằng $0$, và dòng cuối cho thấy cả ba bằng $0{,}333$ khi student còn y hệt mô hình gốc. Ở phần 3, với `ETA` bằng $0$ thì C1 và C4 hòa nhau. Luật hòa lấy bản đứng trước, nên C1 được gọi lần nữa dù vừa dạy trượt bài 11. Phần 4 cho hai con số 87% và 32% về may rủi, phần 5 so 98,4% với 87,2%. Ba điểm GSM8K ở phần 5 lấy từ bài báo, các số còn lại là tự đặt.
[[/]]

[[43 conceptlab]]
% model=routing id=clab-ov-teacher-pool
.lens So ba cách giao thầy: trộn, chọn một người, và hỏi đúng người. Đổi tỉ lệ các miền rồi xem giao nhầm thầy đắt nhất ở chỗ nào.
[[/]]

[[44 summary]]
.items
- MOPD-Router cộng advantage của mọi teacher với trọng số đổi theo từng token. Ba tín hiệu đã thử là entropy của teacher, độ khác student trên phần với tới, và độ thẳng hàng với chuyên môn.
- ExpertAlign loại một teacher khi lời sửa của nó đi ngược điều nó học được từ RL. Khi student còn giống mô hình gốc, nó trở thành chia đều.
- Các checkpoint của cùng một lần chạy giải được những bài khác nhau. Nên gọi checkpoint bù nhiều bài nhất cho student, dù điểm chung của nó thấp.
- Hợp của nhiều checkpoint có lẫn may rủi, và lấy lại bài cũ có thể làm mất bài khác.
- Đạt gần bằng teacher trong vùng đã dạy không bảo đảm student còn giữ được mức của mô hình gốc ở ngoài vùng.
[[/]]

[[45 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[46 quiz]]
.qs
Q: Hai teacher còn được giữ có cosine $0{,}3$ và $0{,}6$, teacher thứ ba có cosine $-0{,}5$. Trọng số của ba teacher theo ExpertAlign là?
*A) $1/3$, $2/3$ và $0$
B) $0{,}3$, $0{,}6$ và $-0{,}5$
C) $1/3$, $1/3$ và $1/3$
D) $0{,}75$, $1{,}5$ và $-1{,}25$
>B) Đây mới là cosine. Còn hai bước nữa: đưa số âm về $0$, rồi chia cho tổng để ba trọng số cộng lại bằng $1$.
>C) Chia đều chỉ xảy ra khi ba cosine dương bằng nhau, như lúc student còn y hệt mô hình gốc.
>D) Bạn đã chia cho tổng $0{,}4$ có cả số âm. Số âm phải về $0$ trước khi cộng.
E: Cosine âm đưa về $0$, rồi chia cho tổng $0{,}3+0{,}6=0{,}9$. Để nguyên số âm thì teacher thứ ba sẽ dạy ngược.
S: OV6.3

Q: RL dạy một teacher tăng xác suất token B từ $1/8$ lên $1/4$. Student hiện cho B xác suất $1/2$. Chỉ xét token B, ExpertAlign làm gì với teacher này?
A) Nghe nhiều hơn, vì hai bên khác nhau xa
B) Nghe ngang các thầy khác, vì cùng một gốc
C) Bỏ, vì nó kém chắc chắn hơn student ở B
*D) Bỏ, vì lời sửa ngược điều nó đã học
>A) Khác nhau xa mới cho biết $d$ lớn. ExpertAlign hỏi $d$ có cùng hướng với $e$ không, và ở đây thì không.
>B) Chung gốc chỉ để tính được $e$ cho mọi thầy. Trọng số còn tùy hướng sửa của từng thầy tại token này.
>C) Độ chắc chắn là tín hiệu Entropy, một cách chấm khác trong bài. ExpertAlign so hai hướng.
E: Theo log cơ số 2, $e=+1$ nhưng $d=\log_2\frac14-\log_2\frac12=-1$. Student đã đi quá teacher theo đúng hướng chuyên môn ấy, nên lời sửa kéo nó lùi lại.
S: OV6.4

Q: Student còn sai bài 5, 7, 9. Checkpoint P giải đúng 80 bài, trong đó có bài 5. Checkpoint Q giải đúng 60 bài, trong đó có 7 và 9. Vòng này gọi ai?
A) P, vì giải được nhiều bài hơn hẳn
*B) Q, vì bù được hai bài còn thiếu
C) Cả hai, mỗi bên chấm một nửa câu
D) Chưa gọi ai, vì chưa ai bù đủ cả ba
>A) Phần lớn trong 80 bài ấy student cũng làm được rồi. Với ba bài còn sai, P chỉ giúp được một.
>C) Luật ở OV6.7 mỗi vòng chỉ gọi một thầy, là người bù nhiều nhất. P được xét lại ở vòng sau.
>D) Không cần một thầy bù hết. Gọi Q trước, đo lại, rồi vòng sau có thể tới lượt P với bài 5.
E: Đếm phần bù: P một bài, Q hai bài. Những bài P giỏi mà student cũng làm được thì không dạy thêm gì.
S: OV6.7

Q: Mỗi checkpoint trúng một bài khó với xác suất 5%, các lần trúng độc lập. Có 20 checkpoint. Khả năng bài ấy lọt vào hợp là khoảng?
A) 5%
B) 100%
*C) 64%
D) 36%
>A) 5% là khả năng của một checkpoint. Lọt vào hợp chỉ cần ít nhất một trong 20 lần trúng.
>B) Bạn đã cộng $20\times5\%$. Cộng như vậy đếm trùng những trường hợp có nhiều checkpoint cùng trúng.
>D) 36% là khả năng cả 20 lần đều trượt. Còn một bước nữa: lấy 1 trừ đi.
E: $1-0{,}95^{20}\approx0{,}64$. Một bài gần như không ai biết làm vẫn thường lọt vào hợp, nên hợp lớn hơn checkpoint tốt nhất chưa có nghĩa là đã từng biết rồi quên.
S: OV6.6

Q: Mô hình gốc 60 điểm, teacher 80, student sau OPD 76. Câu nào mô tả đúng?
A) Student lấy được 95% phần tiến bộ
*B) Student lấy được 80% phần tiến bộ
C) Student đạt 80% điểm của teacher
D) Student kém teacher 20% số điểm
>A) $76/80=95\%$ là tỉ số điểm. Phần tiến bộ phải trừ 60 điểm mà mô hình gốc đã có sẵn.
>C) 80% là của phần tiến bộ. Tỉ số hai điểm số là $76/80=95\%$.
>D) Student kém 4 điểm trên 80, tức 5%. Số 20% là phần tiến bộ chưa lấy được.
E: Phần tiến bộ là $(76-60)/(80-60)=80\%$, còn tỉ số điểm là $76/80=95\%$. Mô hình gốc càng cao thì tỉ số điểm càng dễ đẹp.
S: OV6.8

Q: Sau OPD bằng đề toán dễ, student gần bằng teacher ở đề dễ nhưng thua mô hình gốc ở đề khó. Theo thí nghiệm trong bài, thay đổi nào đáng thử nhất?
*A) Trộn thêm đề rộng, với teacher giỏi cả đề khó
B) Chạy thêm nhiều bước nữa trên cùng bộ đề dễ
C) Chỉ đổi sang teacher lớn hơn, giữ nguyên bộ đề
D) Gộp các teacher bằng RL trộn thay cho chưng cất
>B) Student đã gần bằng teacher ở đề dễ. Học thêm ở đó không cho nó gặp một đề khó nào.
>C) Bài báo đã thử với Qwen3-32B: giữ đề hẹp thì student vẫn dưới mô hình gốc ở các bộ khó.
>D) Trong các thí nghiệm này, RL trộn còn quên nhiều hơn MOPD ở ngoài vùng đã dạy.
E: Đổi teacher mạnh hơn mà giữ đề hẹp thì student vẫn dưới mô hình gốc. Khi vừa có teacher mạnh vừa thêm 10% đề rộng, cả năm bộ đề đều vượt mô hình gốc.
S: OV6.8

[[/]]
