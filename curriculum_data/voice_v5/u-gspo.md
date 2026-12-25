@lesson u-gspo | U2 | GSPO & CISPO: Hiệu chỉnh theo token hay theo cả câu?
@sig meaning.p.analogy.h3.ul.anim.conceptlab.h3.mathdeep.viz.key.h3.p.warn.code.anim.h3.ul.summary.reflist.h3.p.p.h3.p.p.quiz
@title
GSPO và CISPO: hiệu chỉnh từng token hay cả câu?
@short
GSPO và CISPO
@lede
Phần thưởng được chấm cho CẢ câu trả lời, vậy mà GRPO lại hiệu chỉnh từng TOKEN một. Đội Qwen cho rằng chính sự lệch nhịp này khiến huấn luyện RL dễ sụp đổ, nhất là với mô hình Mixture-of-Experts.
@studio
- Giải thích cho một bạn vừa học xong GRPO: vì sao tỉ số theo từng token lại nhiễu, và vì sao mô hình MoE chịu nặng hơn? Lấy một câu hai, ba token làm ví dụ, rồi nói một điểm mà cách giải thích của bạn chưa bao quát.
- Bắt đầu từ $\pi_\theta(y\mid x)/\pi_{\text{old}}(y\mid x)$, tự suy ra tỉ số của GSPO và cách tính không bị tràn số. Chỉ ra đúng bước mà nó thôi là trọng số importance sampling chính xác.
- Nhóm bạn định đổi từ GRPO sang CISPO vì "dùng được nhiều token hơn". Hãy thiết kế một phép thử trên cùng một batch nhỏ để kiểm tra câu đó, và nói trước kết quả nào sẽ khiến bạn không đổi nữa.
@body

[[0 meaning]]
.why Khi dùng lại câu trả lời do policy cũ sinh ra, ta phải nhân thêm một hệ số hiệu chỉnh và chặn nó lại khi nó quá lớn. GRPO, GSPO và CISPO khác nhau ở chỗ tính hệ số ấy cho từng token hay cho cả câu, và chặn rồi thì gradient còn chảy hay không. Bài này cho bạn so ba cách trên cùng một ví dụ trước khi đọc bảng benchmark.
.learn
- Hiểu vì sao tỉ số theo token nhiễu, đặc biệt với MoE.
- Nắm công thức tỉ số theo cả câu của GSPO và cách tính ổn định.
- Phân biệt CISPO với phép cắt kiểu PPO.
.pre R4 về phép cắt của PPO, F1.6 về importance sampling, B5 về cách MoE chọn expert, TM1 về tỉ số của cả đoạn đầu câu.
.next U3 về trường hợp tỉ số lệch dù policy chưa đổi. U6 so các loss này theo mức trần khi tăng tính toán.
[[/]]

Trong GRPO kiểu PPO, mỗi token được sinh ra có một tỉ số: xác suất của nó theo policy hiện tại chia cho xác suất theo policy cũ. Khi tỉ số vượt khoảng cho phép về phía advantage đang khuyến khích, hàm mục tiêu nằm ngang và token ấy thôi đẩy mô hình. Nhớ rằng đây chỉ là mục tiêu tạm thời dựng trên một batch. Nó thôi khuyến khích đi tiếp, chứ không khóa policy bên trong khoảng.

:::analogy Chấm cả bài văn, hiệu chỉnh từng chữ
Một cô giáo cho cả bài văn 8/10, rồi ngồi chỉnh điểm cho TỪNG CHỮ tùy theo chữ đó giống bản nháp cũ tới đâu. Mỗi chữ chỉ xuất hiện một lần để so, nên các con số chỉnh sửa lên xuống thất thường. Bài càng dài, càng nhiều con số thất thường chồng lên nhau.
:::

## U2.1 | Vì sao tỉ số theo token gây rắc rối

Ví dụ cô giáo cho thấy hai thứ nằm ở hai cấp khác nhau: phần thưởng thuộc về cả câu, tỉ số lại thuộc về từng token. Hơn nữa, tỉ số tại một token chỉ sửa cho lựa chọn ở đúng chỗ đó. Nó không sửa chuyện policy mới có thể hiếm khi đi tới đoạn mở đầu ấy; [TM1](lesson:tm-policy-laws) có một cây hai bước mà tỉ số ở bước hai bằng đúng 1, trung bình vẫn sai.

Vậy sao không **nhân hết các tỉ số lại** để có tỉ số của cả câu? Làm thế thì đúng về lý thuyết, khi policy cũ có thể sinh ra mọi câu cần xét. Nhưng tích của hàng nghìn số rất dễ phình to hoặc teo về 0. [Mục 5.3](lesson:icepop) đã tính một lần: mỗi token chỉ lệch $2\%$ về cùng một phía, sau 100 token tích đã khoảng $7{,}2$.

Với **MoE** còn thêm một nguồn dao động, vì mỗi token chỉ đi qua vài expert do router chọn. Trong thí nghiệm MoE của Qwen, việc token nào đi vào expert nào thay đổi đáng kể sau mỗi lần cập nhật. Lệch nhiều hay ít, và phát lại đường đi cũ (Routing Replay) giúp được bao nhiêu, còn tùy mô hình và hệ thống.

[[5 anim]]
% scene=ratioband id=anim-u-gspo-1
.lens Mỗi chấm là tỉ số của một token, rải rất rộng. Thu hẹp dải rồi đếm xem mất bao nhiêu token; GSPO sẽ thay cả đám này bằng một con số cho cả câu.
[[/]]

[[6 conceptlab]]
% model=reduction id=u-gspo-lab-1
.lens Chuyện "theo token hay theo câu" có cả ở phép lấy trung bình. Giữ loss của hai câu, đổi số token và xem hai kiểu trung bình tách nhau ra.
[[/]]

## U2.2 | GSPO: mỗi câu một tỉ số

GSPO muốn một tỉ số cùng cấp với phần thưởng mà không bị nổ theo độ dài. Cách của họ là vẫn nhân hết các tỉ số token, rồi lấy căn bậc bằng số token. Trở lại ví dụ 100 token, mỗi token có tỉ số $1{,}02$: tích là $7{,}2$, còn căn bậc 100 của nó là $1{,}02$, đúng bằng mức lệch của một token điển hình. Viết cho câu bất kỳ:

[[8 mathdeep]]
% công thức (giữ nguyên): s_i(\theta)=\left(\dfrac{\pi_\theta(y_i\mid x)}{\pi_{\theta_{\text{old}}}(y_i\mid x)}\right)^{\!1/|y_i|}=\exp\!\left(\dfrac{1}{|y_i|}\sum_{t=1}^{|y_i|}\log\dfrac{\pi_\theta(y_{i,t}\mid x,y_{i,<t})}{\pi_{\theta_{\text{old}}}(y_{i,t}\mid x,y_{i,<t})}\right)
.name Tỉ số theo cả câu của GSPO
.read
- \pi_\theta(y_i\mid x) :: Xác suất của CẢ câu trả lời $y_i$, tức tích xác suất các token của nó.
- (\cdot)^{1/|y_i|} :: Lấy căn bậc $|y_i|$, tức trung bình NHÂN của các tỉ số token, để câu dài không làm con số nổ tung.
- \exp(\text{trung bình log-ratio}) :: Cách viết tương đương và dễ tính hơn: lấy trung bình cộng các log tỉ số rồi mới lấy mũ.
.whole Mỗi câu trả lời có đúng MỘT tỉ số. GSPO cắt, thưởng và tối ưu ở cấp cả câu, cùng đơn vị với phần thưởng.
.intuition Lấy trung bình thay cho tổng nên con số bớt phụ thuộc vào độ dài. Dù vậy nó không bị ép phải ở gần 1: nếu policy đã trôi xa, hoặc các token cùng lệch về một phía, tỉ số của cả câu cũng lệch theo.
.origin Trọng số importance sampling chính xác cho cả câu là tích các tỉ số. Lấy căn theo độ dài là đổi sang một ước lượng khác và thường đưa thiên lệch vào. GSPO chấp nhận điều đó để đổi lấy sự ổn định.
[[/]]

[[9 viz]]
[[/]]

:::far Tỉ số của GSPO là thương của hai perplexity
Perplexity của một câu là mũ của trung bình âm log-xác suất trên mỗi token ([LM2](lesson:lm-likelihood-eval)). Tính nó cho câu $y_i$ dưới policy cũ, rồi chia cho perplexity dưới policy mới, bạn được đúng $s_i$. Vậy $s_i>1$ nghĩa là câu này đã trở nên bớt bất ngờ với mô hình. SimPO ở [SP1](lesson:simpo-objective) cũng chấm câu bằng trung bình log-xác suất, vì cùng một lý do: tổng thì phụ thuộc độ dài.
:::

:::key Bỏ nhiều token hơn mà học vẫn tốt hơn
Có $s_i$ rồi, GSPO đặt nó vào phép cắt quen thuộc của PPO. Khi một câu bị cắt, mọi token của câu ấy bị bỏ qua. Trong thí nghiệm với Qwen3-30B-A3B (Hình 2 của bài báo), tỉ lệ token bị cắt của GSPO cao hơn GRPO khoảng hai bậc độ lớn, vậy mà GSPO vẫn học hiệu quả hơn. Tác giả cũng báo rằng trong các cấu hình họ thử, GSPO không cần tới Routing Replay. Vậy đếm số token được dùng chưa đủ để đoán phương pháp nào tốt. [GSPO §5](https://arxiv.org/html/2507.18071v1#S5)
:::

## U2.3 | CISPO: chặn trọng số, vẫn cho gradient đi qua

Nếu bạn tiếc những token bị cắt, CISPO, dùng trong MiniMax-M1, đi theo hướng ngược lại. Nó cắt trần trọng số importance rồi coi trọng số đó như một hằng số (thuật ngữ là detach), đem nhân với advantage và với log-xác suất của token. Đây vẫn là policy gradient ở [R3](lesson:rl-pg), điểm nhân với $\nabla\log\pi$, có thêm một hệ số đứng trước.

Trong PPO, tỉ số nằm ngay trong hàm mục tiêu, nên cắt tỉ số là cắt luôn đường của gradient. Ở CISPO, gradient chỉ chảy qua log-xác suất. Vì thế khi tỉ số vượt trần, token vẫn đẩy mô hình, chỉ là lực đẩy không tăng thêm. Token chỉ im lặng khi advantage của nó bằng 0 hoặc khi mặt nạ loại nó ra. Động cơ của tác giả là một quan sát trong thiết lập của họ: những token kiểu tự xem lại lời giải hay bị phép cắt kiểu PPO bỏ mất. [MiniMax-M1 §3.1](https://arxiv.org/html/2506.13585v1#S3.SS1)

:::warn Vì sao GSPO hiệu quả? Người ta vẫn đang tranh luận
Một nghiên cứu khác ("Group-Relative REINFORCE Is Secretly an Off-Policy Algorithm") đưa ra giả thuyết khác hẳn: lợi ích chủ yếu đến từ việc **cắt theo cả câu hoạt động như một dạng điều chuẩn**, còn importance sampling theo chuỗi chỉ là phần phụ. Khi đọc bài báo mới, hãy tách hai điều: phương pháp có chạy tốt không, và lời giải thích vì sao nó tốt có đúng không. Điều thứ hai thường cần thêm nhiều kiểm chứng.
:::

[[14 code]]
.title Tích tỉ số token và trung bình nhân của GSPO
.prompt Sinh ngẫu nhiên log tỉ số cho 200 token, mỗi token dao động nhẹ quanh 0. Tính ba thứ: tỉ số từng token, tỉ số cả câu nếu nhân thẳng, và tỉ số kiểu GSPO. Trước khi chạy, đoán xem số nào xa 1 nhất.
.explain Từng token chạy từ khoảng $0{,}70$ tới $1{,}35$, và $8\%$ nằm ngoài khoảng $[0{,}8;1{,}28]$. Nhân thẳng cả câu được khoảng $1{,}58$, dù từng token chỉ nhúc nhích quanh 1; câu càng dài, con số này càng dễ đi xa. Trung bình nhân của GSPO là $1{,}0023$, sát 1.

Lưu ý là $8\%$ ấy chưa phải tỉ lệ token mất gradient trong PPO. Token chỉ mất gradient khi tỉ số vượt về đúng phía mà advantage đang khuyến khích.
[[/]]

[[15 anim]]
[[/]]

## U2.4 | Những chi tiết dễ sai khi cài đặt

Công thức thì ngắn, nhưng có bốn chỗ người ta hay làm sai khi đưa vào mã:

- **Tính trong không gian log.** Tỉ số cả câu là $\exp\big(\tfrac{1}{|y|}\sum_t(\log\pi_\theta-\log\pi_{\text{old}})\big)$. Lấy trung bình trên các token *thật*, bỏ padding, rồi mới lấy mũ. Làm vậy số không bị tràn.
- **Chọn lại khoảng cắt.** Khoảng quen dùng cho tỉ số token không hợp với trung bình nhân, vốn dao động ít hơn; bài báo GSPO dùng khoảng riêng. Hãy nhìn phân bố tỉ số cả câu trên dữ liệu của bạn và chất lượng trên tập dev. Nó còn thay đổi theo độ dài câu, theo mức policy trôi đi, và theo việc các token có lệch cùng chiều hay không.
- **Gradient vẫn tới từng token.** Tỉ số cả câu là hàm của mọi token trong câu. Khác biệt là các token ấy dùng chung một trọng số và chung một quyết định cắt.
- **Với CISPO, đặt stop-gradient cho đúng chỗ.** Trọng số đã cắt nằm trong stop-gradient, $\log\pi_\theta$ của token nằm ngoài. Token vượt khoảng vẫn đóng góp.

[[18 summary]]
.items
- GRPO cắt tỉ số của từng token. GSPO lấy trung bình nhân các tỉ số ấy và cắt một lần cho cả câu.
- Trung bình nhân bớt nhạy với độ dài. Tỉ số chính xác của cả quỹ đạo lại là tích, nên hai con số trả lời hai câu hỏi khác nhau.
- CISPO coi trọng số đã cắt là hằng số và giữ gradient ở log-xác suất. Khi đếm token có gradient, nhớ xem cả mặt nạ và advantage.
- Kết quả về MoE, tỉ lệ cắt và tốc độ gắn với thiết lập của từng bài báo.
[[/]]

[[19 reflist]]
[[/]]

## U2.5 | Một câu hai token, ba cách xử lý

Lấy một câu chỉ có hai token với tỉ số $[2;\,0{,}5]$, advantage dương, trần cắt $1{,}2$. GRPO nhìn từng token: token đầu đã vượt trần nên phần thưởng thêm bị cắt, token sau vẫn còn gradient. GSPO nhìn cả câu: tích bằng 1, trung bình nhân cũng bằng 1, nên cả câu chưa chạm trần và mọi token còn được đẩy.

Đừng vội nghĩ tích với trung bình nhân lúc nào cũng bằng nhau. Đổi hai tỉ số thành $1{,}1$ và $1{,}1$, tích là $1{,}21$ còn trung bình nhân vẫn là $1{,}1$. Con số sau là điểm mà GSPO dùng để tối ưu, còn hệ số đổi từ policy cũ sang policy mới cho cả câu là con số trước.

Với CISPO, token có tỉ số 2 bị hạ trọng số xuống mức trần rồi nhân vào log-xác suất, nên nó vẫn đẩy mô hình với lực bằng trọng số trần. Cùng một câu, ba phương pháp cho ba kiểu gradient. Vì vậy trước khi so "phương pháp nào dùng được nhiều token hơn", hãy chạy cả ba trên cùng một batch nhỏ và nhìn gradient của từng token, kể cả cách chuẩn hóa, mặt nạ và những chỗ advantage bằng 0. [GSPO](https://arxiv.org/html/2507.18071v1), [MiniMax-M1](https://arxiv.org/html/2506.13585v1)

## U2.6 | Lấy căn làm mất tính chất gì?

Gọi $k_t$ là tỉ số của token thứ $t$ và $W=\exp(\sum_t\log k_t)$ là tích của $T$ tỉ số. Khi lấy mẫu từ đúng policy cũ, $W$ có một tính chất đẹp: trung bình của nó bằng 1. Nhờ vậy importance sampling mới cho kết quả đúng về kỳ vọng. GSPO dùng $W^{1/T}$, và tính chất ấy không còn. Để thấy điều này, xét một tỉ số nhận $0{,}4$ hoặc $1{,}6$, mỗi giá trị với xác suất $1/2$. Trung bình đúng bằng 1. Nhưng trung bình của căn bậc hai lại nhỏ hơn 1, vì căn là hàm lõm: nó kéo số lớn xuống nhiều hơn mức nó nâng số nhỏ lên. Đây là bất đẳng thức Jensen bạn đã gặp ở [M2](lesson:math-ineq). Vậy khi viết báo cáo, hãy nói rõ bạn dùng tỉ số đã chuẩn hóa theo độ dài, đừng gọi nó là importance sampling chính xác trên cả quỹ đạo.

Trong hệ thống thật còn một câu hỏi nữa: mẫu số của tỉ số là policy nào? Có thể là bản trọng số cũ được chấm lại trong engine huấn luyện, cũng có thể là phân phối thật sự đã sinh ra câu trong engine suy luận. Hai cái này lệch nhau khi hai engine tính hơi khác nhau, và hiệu chỉnh trước hay sau khi cắt cũng cho kết quả khác. [TM1](lesson:tm-policy-laws) tách các loại tỉ số, [TM2](lesson:tm-selection-bias) tách chuyện lọc bỏ khỏi chuyện chuẩn hóa. Mang cùng một ngưỡng số từ cấp token sang cấp câu, hoặc từ mẫu số này sang mẫu số kia, là bạn đã đổi tác dụng của nó.

[[26 quiz]]
.qs
Q: Bạn chuyển từ GRPO sang GSPO và giữ nguyên khoảng cắt $[0{,}8;\,1{,}2]$ vốn chọn cho tỉ số từng token. Điều gì dễ xảy ra nhất?
A) Gần như câu nào cũng bị cắt, vì tỉ số cả câu là một tích rất lớn
*B) Khoảng ấy có thể gần như không cắt câu nào, vì trung bình nhân dao động hẹp
C) Tỉ lệ cắt giữ y như GRPO, vì hai bên cùng tính từ log tỉ số
D) Câu dài bị cắt nhiều hơn hẳn, vì chúng gom nhiều tỉ số token hơn
>A) GSPO không dùng tích. Nó lấy căn bậc $|y_i|$, tức trung bình nhân, nên con số thường gần 1 hơn tỉ số từng token chứ không phình ra.
>C) Cùng xuất phát từ log tỉ số, nhưng GSPO lấy trung bình trước khi cắt. Phân bố sau khi lấy trung bình hẹp hơn nhiều, nên tỉ lệ cắt khác hẳn.
>D) Câu dài có nhiều log tỉ số để lấy trung bình, nên các dao động triệt tiêu nhau nhiều hơn. Trung bình nhân của câu dài thường còn gần 1 hơn.
E: Tỉ số của GSPO là mũ của trung bình log tỉ số, nên dao động của từng token phần lớn triệt tiêu nhau. Khoảng quen dùng cho token vì thế có thể gần như không cắt gì; bài báo GSPO dùng khoảng riêng. Hãy đo phân bố tỉ số cả câu trên dữ liệu của bạn, tách theo dấu advantage, rồi mới chọn.
S: U2.4

Q: Một câu hai token có tỉ số $[1{,}6;\,0{,}9]$. GSPO dùng con số nào làm tỉ số của cả câu?
A) $1{,}44$
*B) $1{,}2$
C) $1{,}25$
D) $0{,}18$
>A) Bạn đã nhân thẳng hai tỉ số. Đó là hệ số importance chính xác của cả câu, còn GSPO lấy thêm căn bậc $|y_i|=2$.
>C) Bạn đã lấy trung bình cộng của hai tỉ số. GSPO lấy trung bình cộng của log tỉ số rồi mới lấy mũ, tức trung bình nhân.
>D) Bạn đã lấy trung bình của hai log tỉ số nhưng quên lấy mũ. Con số $0{,}18$ vẫn đang nằm trong không gian log.
E: $\sqrt{1{,}6\times0{,}9}=\sqrt{1{,}44}=1{,}2$, cũng bằng $\exp$ của trung bình hai log tỉ số. Tích $1{,}44$ là hệ số importance chính xác cho cả câu; GSPO lấy căn của nó để con số bớt phụ thuộc độ dài.
S: U2.2

Q: Vì sao tỉ số theo token đặc biệt nhiễu ở mô hình MoE?
A) Câu trả lời của MoE dài hơn, nên nhiều tỉ số chồng lên nhau hơn
*B) Sau mỗi lần cập nhật, nhiều token đổi expert nên xác suất nhảy theo
C) Mỗi token chỉ đi qua vài expert, nên gradient của nó quá yếu để học
D) Phần thưởng được chấm riêng cho từng expert thay vì cho cả câu
>A) Độ dài câu làm khó mọi mô hình như nhau. Điều riêng của MoE là cùng một token có thể đi qua expert khác ở policy cũ và policy mới.
>C) Chuyện ở đây không phải độ lớn gradient. Tỉ số nhiễu vì policy cũ và policy mới tính xác suất của cùng một token qua những expert khác nhau.
>D) Phần thưởng vẫn được chấm cho cả câu như với mọi mô hình khác. Expert chỉ là chi tiết bên trong lượt tính xác suất.
E: Với Qwen3-30B-A3B, khoảng $10\%$ expert được kích hoạt thay đổi sau mỗi bước. Cùng một token mà đi qua expert khác thì xác suất nhảy, và tỉ số bớt đáng tin. Lệch nhiều hay ít, và Routing Replay giúp được bao nhiêu, còn tùy mô hình và hệ thống.
S: U2.1

Q: Dùng CISPO với trần $1{,}2$. Một token có advantage dương và tỉ số đã lên tới $2$. Ở bước này token ấy làm gì?
A) Thôi đẩy mô hình, vì tỉ số đã vượt trần như với phép cắt của PPO
*B) Vẫn đẩy mô hình, với trọng số bị hạ xuống đúng mức trần $1{,}2$
C) Vẫn đẩy mô hình, với trọng số $2$, vì CISPO giữ nguyên tỉ số
D) Thôi đẩy mô hình, vì trọng số đã thành hằng số nên hết gradient
>A) Đó là cách của PPO và GRPO. CISPO cắt trọng số chứ không làm phẳng hàm mục tiêu, nên gradient vẫn chảy qua log-xác suất.
>C) CISPO có cắt: trọng số bị hạ xuống mức trần trước khi nhân vào. Bạn đúng ở chỗ token vẫn đẩy, chỉ nhầm độ mạnh của lực đẩy.
>D) Trọng số là hằng số, nhưng gradient đâu có chảy qua nó. Gradient chảy qua $\log\pi_\theta$ của token, và phần ấy nằm ngoài stop-gradient.
E: CISPO nhân trọng số đã cắt và detach với advantage và log-xác suất hiện tại. Gradient đi qua log-xác suất, nên token vượt trần vẫn đẩy mô hình, chỉ là lực đẩy không tăng thêm. Token chỉ im lặng khi advantage bằng 0 hoặc khi mặt nạ loại nó ra.
S: U2.3
[[/]]
