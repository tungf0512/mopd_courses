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
.pre R4 (phép cắt của PPO), F1.6 (importance sampling), B5 (MoE).
.next U3 (độ lệch train–inference), U6 (ScaleRL), Chương 5 (IcePop).
[[/]]

Nhắc lại chuyện cũ một chút. Trong GRPO kiểu PPO, mỗi token được sinh ra có một tỉ số: xác suất của nó theo policy hiện tại chia cho xác suất theo policy cũ. Khi tỉ số vượt khoảng cho phép về phía advantage đang khuyến khích, hàm mục tiêu nằm ngang và token ấy thôi đẩy mô hình. Nhớ rằng đây chỉ là mục tiêu tạm thời dựng trên một batch. Nó thôi khuyến khích đi tiếp, chứ không khóa policy bên trong khoảng.

:::analogy Chấm cả bài văn, hiệu chỉnh từng chữ
Một cô giáo cho cả bài văn 8/10, rồi ngồi chỉnh điểm cho TỪNG CHỮ tùy theo chữ đó giống bản nháp cũ tới đâu. Mỗi chữ chỉ xuất hiện một lần để so, nên các con số chỉnh sửa lên xuống thất thường. Bài càng dài, càng nhiều con số thất thường chồng lên nhau.
:::

## U2.1 | Vì sao tỉ số theo token gây rắc rối

- **Hai thứ nằm ở hai cấp khác nhau.** Phần thưởng thuộc về cả câu, tỉ số lại thuộc về từng token. Hơn nữa, tỉ số tại một token chỉ sửa cho lựa chọn ở đúng chỗ đó. Nó không sửa chuyện policy mới có thể hiếm khi đi tới đoạn mở đầu ấy.
- **Nhân hết các tỉ số lại thì đúng về lý thuyết** (khi policy cũ có thể sinh ra mọi câu cần xét), nhưng tích của hàng nghìn số rất dễ phình to hoặc teo về 0. GSPO tránh bằng cách dùng trung bình nhân, và đó là một điểm số khác, không còn là tích ban đầu.
- **MoE thêm một nguồn dao động.** Trong thí nghiệm MoE của Qwen, việc token nào đi vào expert nào thay đổi đáng kể sau mỗi lần cập nhật. Lệch nhiều hay ít, và phát lại đường đi cũ (Routing Replay) giúp được bao nhiêu, còn tùy mô hình và hệ thống.

[[5 anim]]
% scene=ratioband id=anim-u-gspo-1
.lens Mỗi vạch là tỉ số của một token, rải rất rộng. Thu hẹp dải rồi đếm xem mất bao nhiêu token; GSPO sẽ thay cả đám này bằng một con số cho cả câu.
[[/]]

[[6 conceptlab]]
% model=reduction id=u-gspo-lab-1
.lens Chuyện "theo token hay theo câu" có cả ở phép lấy trung bình. Giữ loss của hai câu, đổi số token và xem hai kiểu trung bình tách nhau ra.
[[/]]

## U2.2 | GSPO: mỗi câu một tỉ số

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

:::key Bỏ nhiều token hơn mà học vẫn tốt hơn
Khi một câu bị cắt, GSPO bỏ qua mọi token của câu ấy. Trong thí nghiệm với Qwen3-30B-A3B (Hình 2 của bài báo), tỉ lệ token bị cắt của GSPO cao hơn GRPO khoảng hai bậc độ lớn, vậy mà GSPO vẫn học hiệu quả hơn. Tác giả cũng báo rằng trong các cấu hình họ thử, GSPO không cần tới Routing Replay. Vậy đếm số token được dùng chưa đủ để đoán phương pháp nào tốt. [GSPO §5](https://arxiv.org/html/2507.18071v1#S5)
:::

## U2.3 | CISPO: chặn trọng số, vẫn cho gradient đi qua

Nếu bạn tiếc những token bị cắt thì sao? CISPO, dùng trong MiniMax-M1, đi theo hướng này. Nó cắt trần trọng số importance rồi coi trọng số đó như một hằng số (thuật ngữ là detach), đem nhân với advantage và với log-xác suất của token. Gradient chỉ chảy qua log-xác suất. Vì thế khi tỉ số vượt trần, token vẫn đẩy mô hình, chỉ là lực đẩy không tăng thêm. Token chỉ im lặng khi advantage của nó bằng 0 hoặc khi mặt nạ loại nó ra. Động cơ của tác giả là một quan sát trong thiết lập của họ: những token kiểu tự xem lại lời giải hay bị phép cắt kiểu PPO bỏ mất. [MiniMax-M1 §3.1](https://arxiv.org/html/2506.13585v1#S3.SS1)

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

Lấy một câu chỉ có hai token với tỉ số $[2;\,0{,}5]$, advantage dương, trần cắt $1{,}2$. GRPO nhìn từng token: token đầu đã vượt trần nên phần thưởng thêm bị cắt, token sau vẫn còn gradient. GSPO nhìn cả câu: tích bằng 1, trung bình nhân cũng bằng 1, nên cả câu chưa chạm trần và mọi token còn được đẩy. Đừng vội nghĩ tích với trung bình nhân lúc nào cũng bằng nhau. Đổi hai tỉ số thành $1{,}1$ và $1{,}1$, tích là $1{,}21$ còn trung bình nhân vẫn là $1{,}1$. Con số sau là điểm mà GSPO dùng để tối ưu, còn hệ số đổi từ policy cũ sang policy mới cho cả câu là con số trước.

Với CISPO, token có tỉ số 2 bị hạ trọng số xuống mức trần rồi nhân vào log-xác suất, nên nó vẫn đẩy mô hình với lực bằng trọng số trần. Cùng một câu, ba phương pháp cho ba kiểu gradient. Vì vậy trước khi so "phương pháp nào dùng được nhiều token hơn", hãy chạy cả ba trên cùng một batch nhỏ và nhìn gradient của từng token, kể cả cách chuẩn hóa, mặt nạ và những chỗ advantage bằng 0. [GSPO](https://arxiv.org/html/2507.18071v1), [MiniMax-M1](https://arxiv.org/html/2506.13585v1)

## U2.6 | Lấy căn làm mất tính chất gì?

Gọi $k_t$ là tỉ số của token thứ $t$ và $W=\exp(\sum_t\log k_t)$ là tích của $T$ tỉ số. Khi lấy mẫu từ đúng policy cũ, $W$ có một tính chất đẹp: trung bình của nó bằng 1. Nhờ vậy importance sampling mới cho kết quả đúng về kỳ vọng. GSPO dùng $W^{1/T}$, và tính chất ấy không còn. Để thấy điều này, xét một tỉ số nhận $0{,}4$ hoặc $1{,}6$, mỗi giá trị với xác suất $1/2$. Trung bình đúng bằng 1. Nhưng trung bình của căn bậc hai lại nhỏ hơn 1, vì căn là hàm lõm: nó kéo số lớn xuống nhiều hơn mức nó nâng số nhỏ lên. Vậy khi viết báo cáo, hãy nói rõ bạn dùng tỉ số đã chuẩn hóa theo độ dài, đừng gọi nó là importance sampling chính xác trên cả quỹ đạo.

Trong hệ thống thật còn một câu hỏi nữa: mẫu số của tỉ số là policy nào? Có thể là bản trọng số cũ được chấm lại trong engine huấn luyện, cũng có thể là phân phối thật sự đã sinh ra câu trong engine suy luận. Hai cái này lệch nhau khi hai engine tính hơi khác nhau, và hiệu chỉnh trước hay sau khi cắt cũng cho kết quả khác. [TM1](lesson:tm-policy-laws) tách các loại tỉ số, [TM2](lesson:tm-selection-bias) tách chuyện lọc bỏ khỏi chuyện chuẩn hóa. Mang cùng một ngưỡng số từ cấp token sang cấp câu, hoặc từ mẫu số này sang mẫu số kia, là bạn đã đổi tác dụng của nó.

[[26 quiz]]
.qs
Q: Bạn chuyển từ GRPO sang GSPO và định giữ nguyên khoảng cắt. Vì sao nên xem lại?
A) Hai thuật toán luôn có cùng log tỉ số, nên khoảng cắt không còn ý nghĩa
*B) GSPO cắt trên trung bình nhân của cả câu, và phân bố của nó có thể rất khác tỉ số từng token
C) GSPO bắt mọi câu trả lời dài bằng nhau
D) GSPO chỉ đổi thứ tự cộng các token
E: Trung bình nhân thường dao động hẹp hơn nhiều, nên khoảng cũ có thể gần như không cắt gì. Hãy đo phân bố tỉ số cả câu, tách theo dấu advantage, rồi mới chọn.

Q: Từ các tỉ số token của một câu, GSPO tạo ra con số nào?
A) Tổng các tỉ số
*B) Trung bình nhân của chúng, rồi cắt một lần cho cả câu
C) Giá trị do critic dự đoán
D) Phần thưởng của câu tham chiếu
E: Con số ấy là mũ của trung bình log tỉ số. Tỉ số chính xác của cả câu thì dùng tổng log tỉ số.

Q: Vì sao mô hình MoE đặc biệt khó huấn luyện với tỉ số theo token?
A) Vì MoE nhỏ hơn mô hình thường
*B) Vì sau mỗi lần cập nhật, một phần đáng kể expert được chọn đã đổi, làm tỉ số từng token dao động mạnh
C) Vì MoE không có attention
D) Vì MoE không dùng softmax
E: Với Qwen3-30B-A3B, khoảng $10\%$ expert được kích hoạt thay đổi sau mỗi bước. Cùng một token nhưng đi qua expert khác thì xác suất nhảy, và tỉ số bớt đáng tin.

Q: CISPO đặt phép cắt và stop-gradient ở đâu?
A) Cắt bỏ token kết thúc câu
*B) Cắt trọng số importance, coi nó là hằng số, rồi nhân với advantage và log-xác suất hiện tại
C) Coi log-xác suất hiện tại là hằng số, cho gradient chảy qua trọng số
D) Cắt phần thưởng do verifier chấm
E: Gradient đi qua log-xác suất, nên một token hợp lệ có advantage khác 0 vẫn đẩy mô hình ngay cả khi trọng số đã chạm trần.
[[/]]
