@lesson moe-origins | MX1 | Mixture of Experts: Từ Chia Việc Tới Một Lớp Trong Transformer
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.h3.p.p.h3.p.ul.p.h3.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Mixture of Experts bắt đầu từ đâu?
@short
Nguồn gốc của MoE
@lede
Hai người cùng sửa một lỗi, người gần đúng cũng bị mắng như người sai xa. Cuối cùng cả hai cùng làm dở. Chỉ cần đổi câu hỏi từ "cả nhóm sai bao nhiêu" sang "điểm này là việc của ai", mỗi người sẽ tự tìm ra sở trường của mình.
@studio
- Kể lại ví dụ hai chuyên gia cho một người chưa học học máy, bằng hình ảnh hai người thợ cùng sửa một cái bàn. Trong câu chuyện của bạn, "trách nhiệm" ứng với điều gì?
- Đổi $\sigma$ từ $0{,}5$ thành 2 rồi tính lại trách nhiệm của hai chuyên gia. Vì sao hai con số lại gần nhau hơn?
- Có người nói: "Expert 17 chuyên về toán." Thiết kế một phép thử để kiểm tra câu ấy, có đối chứng là một expert chọn ngẫu nhiên.
@body

[[0 meaning]]
.why Lớp MoE trong các mô hình ngôn ngữ hôm nay có tổ tiên từ năm 1991. Đi lại con đường đó, bạn hiểu được vì sao có gate, vì sao các chuyên gia tự tách nhau ra, và vì sao chữ "chuyên gia" trong LLM không còn nghĩa như xưa.
.learn
- Tính lực đẩy lên từng chuyên gia theo hai cách: cùng vá một lỗi, và chia trách nhiệm.
- Tự tay làm một nhịp E và một nhịp M cho hỗn hợp chuyên gia.
- Kể được bốn điểm khác nhau giữa MoE năm 1991 và lớp MoE trong LLM.
.pre CL2 về trách nhiệm và thuật toán EM, B5 về cấu trúc lớp MoE.
.next MX2 theo dấu gradient chảy về router top-k, nơi chỉ vài chuyên gia được chạy.
[[/]]

## MX1.1 | Hai chuyên gia cùng vá một lỗi

Có một điểm dữ liệu với đáp án $d=1$. Chuyên gia thứ nhất đoán $0{,}8$, khá gần. Chuyên gia thứ hai đoán $0$, trật xa. Một bộ điều phối (*gate*) tin hai người ngang nhau, mỗi bên trọng số $0{,}5$. Ta muốn chỉnh cả hai để lần sau nhóm đoán tốt hơn. Ai nên thay đổi, và thay đổi bao nhiêu?

Cách nghĩ ra đầu tiên là cộng hai dự đoán theo trọng số rồi so với đáp án. Đầu ra chung là $0{,}5\times0{,}8+0{,}5\times0=0{,}4$, còn thiếu $0{,}6$. Lấy đạo hàm của lỗi bình phương (bỏ hằng số 2), mỗi chuyên gia nhận lực đẩy bằng phần thiếu chung nhân với trọng số của mình: $0{,}6\times0{,}5=0{,}3$ cho *cả hai*.

Nhìn lại thì thấy vô lý. Người thứ nhất gần đúng mà vẫn bị đẩy mạnh y như người thứ hai, vì phải bù cho phần thiếu của bạn mình. Sau vài bước, hai người dính vào nhau: một người đổi thì người kia phải đổi theo để giữ tổng cho đúng. Đây chính là quan sát mở đầu bài [Adaptive Mixtures of Local Experts](https://doi.org/10.1162/neco.1991.3.1.79) của Jacobs, Jordan, Nowlan và Hinton năm 1991. Họ muốn mỗi chuyên gia nhận hẳn một phần của bài toán, thay vì cả nhóm xúm vào vá cùng một chỗ.

[[5 anim]]
% scene=experts id=anim-moe-origins-1
.lens Chuyển qua lại giữa hai cách chia lỗi. Hãy theo dõi khoảng cách giữa A và B, vì trung bình của hai người có thể đẹp trong khi từng người vẫn sai.
[[/]]

## MX1.2 | Điểm này là việc của ai?

Muốn mỗi người có phần việc riêng, trước hết phải có cách nói một điểm dữ liệu thuộc về ai. Bốn tác giả đổi câu chuyện về cách dữ liệu sinh ra. Họ thôi coi đáp án là tổng công sức của cả nhóm, và giả sử mỗi điểm dữ liệu do **một** chuyên gia tạo ra: gate chọn chuyên gia $i$ với xác suất $g_i$, rồi chuyên gia ấy cho ra đáp án quanh dự đoán $\mu_i$ của mình, dao động với độ lệch chuẩn $\sigma$. Khi đã thấy đáp án, ta có thể hỏi ngược lại: nhiều khả năng ai đã tạo ra nó?

[[8 formula]]
% công thức (giữ nguyên): p(d\mid x)=\sum_i g_i(x)\,\mathcal N(d;\mu_i(x),\sigma^2),\qquad h_i=\frac{g_i\,\mathcal N(d;\mu_i,\sigma^2)}{\sum_j g_j\,\mathcal N(d;\mu_j,\sigma^2)}
.cap Bên trái là xác suất của đáp án khi chưa biết ai tạo ra nó. Bên phải là công thức Bayes: phần của mỗi chuyên gia trong tổng ấy.
[[/]]

Con số $h_i$ được gọi là **trách nhiệm** của chuyên gia $i$ với điểm dữ liệu này. Bạn đã tính đúng thứ ấy ở bước E của [CL2](lesson:cl-em); chỗ mới là trọng số trộn $g_i$ giờ phụ thuộc đầu vào $x$.

Giờ tìm lực đẩy lên $\mu_i$, tức đạo hàm của $\log p(d\mid x)$. Đạo hàm của log một tổng là đạo hàm của từng số hạng chia cho cả tổng. Chỉ số hạng thứ $i$ chứa $\mu_i$. Nhích $\mu_i$ thì số hạng ấy đổi một tỉ lệ $(d-\mu_i)/\sigma^2$ so với chính nó, mà nó chiếm phần $h_i$ của cả tổng. Nhân lại, lực đẩy là $h_i(d-\mu_i)/\sigma^2$.

:::slow Vì sao phải nhân thêm $h_i$?
Giả sử gate tin hai người ngang nhau, và mật độ của đáp án dưới người thứ nhất là $0{,}6$, dưới người thứ hai là $0{,}2$. Tổng là $0{,}5\times0{,}6+0{,}5\times0{,}2=0{,}4$, trong đó người thứ nhất góp $0{,}3$, tức $3/4$. Làm mật độ của người thứ nhất tăng 10% thì tổng tăng $0{,}03$, chỉ là $7{,}5\%$ của $0{,}4$: đúng $3/4$ của 10%. Ai góp phần nào trong tổng thì nỗ lực của người ấy được tính đúng phần đó.
:::

So với cách cũ có hai thay đổi. Phần thiếu bây giờ là của riêng từng người, $d-\mu_i$, không còn là của cả nhóm. Và trọng số là trách nhiệm tính sau khi đã nhìn đáp án, không phải mức tin tưởng ban đầu của gate.

Áp vào ví dụ mở đầu với $\sigma=0{,}5$. Mật độ chuẩn tỉ lệ với $\exp\!\big(-(d-\mu_i)^2/(2\sigma^2)\big)$, ở đây $2\sigma^2=0{,}5$. Hai người sai $0{,}2$ và $1{,}0$, nên hai mật độ tỉ lệ với $\exp(-0{,}08)$ và $\exp(-2)$. Chia cho tổng, trách nhiệm là $0{,}872$ và $0{,}128$. Lực đẩy lên người thứ nhất là $0{,}872\times0{,}2/0{,}25\approx0{,}698$, lên người thứ hai là $0{,}128\times1/0{,}25\approx0{,}511$. Người thứ hai sai gấp năm lần mà bị kéo nhẹ hơn. Điểm này được xem là việc của người thứ nhất, và người thứ hai được để yên cho những điểm khác.

:::far Cả đội chung một điểm số
Ở MX1.1, người gần đúng bị kéo theo lỗi của bạn mình vì cả nhóm chỉ có một phần thiếu chung. RL gặp lại đúng cảnh ấy khi nhiều agent cùng nhận một phần thưởng: trong [RF2](lesson:rf-collective-credit), hành động nào cũng nhân với cùng điểm của đội, nên người làm đúng cũng bị phạt cùng người làm sai. Cách chữa thì khác. Ở đây mỗi chuyên gia có dự đoán riêng để so với đáp án. Ở đó ta phải hỏi: giữ nguyên những người khác, đổi hành động của riêng người này thì điểm thay đổi bao nhiêu?
:::

## MX1.3 | Sở trường tự nảy ra

Ở trên ta mới xét một điểm. Với nhiều điểm, một khác biệt nhỏ ban đầu sẽ lớn dần. Ai giỏi hơn một chút ở vùng nào thì nhận nhiều trách nhiệm hơn ở vùng đó, học thêm về nó, rồi càng giỏi hơn.

Lab của bài cho thấy chuyện này diễn ra nhanh ra sao. Dữ liệu có hai nửa: nửa trái có đáp án quanh $+1$, nửa phải quanh $-1$. Hai chuyên gia xuất phát gần như giống nhau, ở $0{,}2$ và $-0{,}1$. Sau một vòng, họ đã tách về $+0{,}591$ và $-0{,}491$. Vài vòng nữa, họ dừng ở $+1{,}05$ và $-0{,}95$, đúng bằng trung bình của hai nửa. Log-likelihood đi từ $-16{,}99$ lên $-7{,}46$ rồi $-2{,}006$. Xác suất gate gửi nửa trái cho đúng người tăng từ $0{,}768$ lên $0{,}996$ rồi xấp xỉ 1.

Cách học ở đây là EM, thuật toán bạn đã dùng cho mô hình trộn Gaussian ở CL2. Nhịp E tính trách nhiệm. Nhịp M cho mỗi chuyên gia khớp lại dữ liệu với trọng số là trách nhiệm của mình, và cho gate học bắt chước các trách nhiệm ấy.

Jordan và Jacobs đi xa hơn trong bài [Hierarchical Mixtures of Experts and the EM Algorithm](https://doi.org/10.1162/neco.1994.6.2.181) năm 1994, xếp nhiều gate thành một cái cây rồi dùng EM để học. Mỗi vòng EM không bao giờ làm log-likelihood giảm. Nhưng "không giảm" chưa phải "tốt nhất": nó vẫn có thể kẹt ở chỗ xấu, chẳng hạn một chuyên gia ôm hết dữ liệu còn người kia ngồi không.

## MX1.4 | Từ năm 1991 tới một lớp trong Transformer

Mở một LLM kiểu MoE ra, bạn vẫn nhận ra hình dáng cũ: có gate, có nhiều chuyên gia. Bên trong thì đã khác khá nhiều. Bốn điểm sau đáng nhớ nhất:

- **Vị trí.** Năm 1991, cả mô hình là một hỗn hợp. Bây giờ mỗi lớp feed-forward được thay bằng một hỗn hợp riêng, nên một câu đi qua hàng chục lần chọn.
- **Độ thưa.** Ngày trước mọi chuyên gia đều chạy rồi mới cộng. Từ [bài báo năm 2017 của Shazeer và cộng sự](https://arxiv.org/abs/1701.06538), chỉ $k$ chuyên gia có điểm cao nhất được chạy. Mục đích cũng đổi: từ chia nhỏ bài toán sang có thật nhiều tham số mà không tốn thêm phép tính.
- **Cách kết hợp.** Đầu ra của $k$ chuyên gia được cộng theo trọng số, đúng kiểu cùng vá một lỗi mà bài năm 1991 phê bình. Không còn trách nhiệm $h_i$, vì một lớp ở giữa mạng không có đáp án riêng để so.
- **Đơn vị.** Router quyết định cho từng token, không phải cho cả câu hay cả chủ đề.

Vì vậy hãy cẩn thận với chữ "chuyên gia". Rất tự nhiên khi hình dung một expert giỏi toán, một expert giỏi tiếng Pháp. Thực tế, nhiều phân tích thấy expert đi theo dạng token và cú pháp nhiều hơn theo chủ đề. Muốn nói một expert "biết toán", bạn phải tắt nó đi, đo xem điểm toán giảm bao nhiêu, rồi so với khi tắt một expert ngẫu nhiên.

## MX1.5 | Khi nào chia việc mới có lợi?

Chia việc không tự nhiên tốt hơn. Cần hai điều kiện.

Dữ liệu phải *tách được*: các vùng khác nhau cần quy luật khác nhau, và nhìn đầu vào là biết mình đang ở vùng nào. Giả sử hai quy luật cùng áp lên đúng một đầu vào mà không có dấu hiệu phân biệt. Gate khi ấy chỉ nói được "50/50", và mô hình cho ra một phân phối có hai đỉnh. Như thế vẫn trung thực, nhưng nó không biết lần này là đỉnh nào.

Mỗi chuyên gia cũng phải nhận *đủ dữ liệu*. Chia đều 1.000 mẫu cho 100 chuyên gia thì mỗi người chỉ còn khoảng 10 mẫu để học. Đây là lý do phần còn lại của chương dành nhiều chỗ cho chuyện cân bằng tải. [MX2](lesson:moe-router-gradient) xem router nhận gradient ra sao khi những expert không được chọn hoàn toàn im lặng. [MX3](lesson:moe-load-balance) xử lý tình huống vài expert ôm hết token. Nếu cần ôn cấu trúc của lớp MoE, hãy quay lại [B5](lesson:b-moe).

## MX1.6 | Nhìn đáp án rồi mới chọn người trả lời

Còn một lỗi hay gặp khi chấm hỗn hợp chuyên gia, và nó khiến con số báo cáo đẹp giả tạo. Trách nhiệm $h_i$ được tính từ đáp án, nên chỉ có lúc huấn luyện. Lúc dự đoán ta chưa biết đáp án, trong tay chỉ có $g_i$. Nếu bạn chấm mô hình bằng cách giao mỗi điểm cho chuyên gia có $h$ lớn nhất, bạn đang xem đáp án rồi mới chỉ định ai trả lời, lần nào cũng chọn trúng người gần nhất. Hãy chấm bằng $p(d\mid x)$ tính từ $g$.

[[23 code]]
.title MX1 · Cùng vá lỗi, chia trách nhiệm, và EM trên tám điểm
.prompt Trước khi mở mã, hãy tính tay lực đẩy lên hai chuyên gia theo cả hai cách. Sau đó đổi $\sigma$ từ $0{,}5$ thành 2 và đoán: trách nhiệm sẽ lệch hơn hay gần nhau hơn?
.explain Mã in lực đẩy $0{,}3$ và $0{,}3$ cho cách cùng vá lỗi, $0{,}698$ và $0{,}511$ cho cách chia trách nhiệm. Bốn dòng cuối theo dõi EM qua các vòng 1, 2, 4 và 12: từ vòng 4 trở đi gần như không đổi nữa. Tám điểm dữ liệu do ta tự đặt để kiểm tra phép tính, không lấy từ mô hình thật nào.
[[/]]

[[24 conceptlab]]
% model=em id=clab-moe-origins
.lens Hai thành phần tranh nhau một quan sát. Kéo $x$ để thấy trách nhiệm đổi chủ, rồi thay trọng số của gate xem điểm đổi chủ dịch về phía nào.
[[/]]

[[25 summary]]
.items
- Khi cả nhóm chung một phần thiếu, người gần đúng cũng bị kéo theo lỗi của người khác. Khi chia trách nhiệm, mỗi người chỉ sửa phần của mình.
- Trách nhiệm tính từ đáp án nên chỉ dùng lúc huấn luyện. Lúc dự đoán chỉ được dùng trọng số của gate.
- Expert trong LLM được chọn cho từng token ở từng lớp, và không nhất thiết ứng với một môn học hay ngôn ngữ nào.
[[/]]

[[26 reflist]]
[[/]]

[[27 quiz]]
.qs
Q: Hai chuyên gia có trọng số $0{,}5$ và cùng nhìn vào phần thiếu chung $0{,}6$. Theo cách cùng vá lỗi, mỗi người nhận lực đẩy bao nhiêu?
A) $0{,}6$ cho cả hai
B) 0 cho người đang gần đúng
*C) $0{,}3$ cho cả hai
D) $0{,}1$ và $0{,}5$
E: Lực đẩy là phần thiếu chung nhân với trọng số. Hai trọng số bằng nhau nên người gần đúng bị kéo mạnh như người sai xa.

Q: Trách nhiệm của một chuyên gia với một điểm dữ liệu là gì?
A) Tỉ lệ điểm mà người đó đoán đúng
*B) Xác suất người đó đã tạo ra điểm này, tính sau khi thấy đáp án
C) Số tham số người đó giữ
D) Trọng số của gate trước khi thấy đáp án
E: Lấy trọng số của gate nhân với khả năng chuyên gia ấy cho ra đáp án, rồi chuẩn hóa. Đó là công thức Bayes.

Q: Vì sao không được dùng trách nhiệm để chọn chuyên gia khi báo cáo kết quả?
A) Vì các trách nhiệm không cộng thành 1
*B) Vì trách nhiệm được tính từ đáp án
C) Vì trách nhiệm luôn bằng trọng số của gate
D) Vì gate không có gradient
E: Xem đáp án rồi mới chọn người trả lời thì lần nào cũng chọn được người gần đúng nhất. Điểm số đẹp ấy không có khi dùng thật.

Q: Một vòng EM bảo đảm điều gì?
*A) Log-likelihood không giảm
B) Tìm được nghiệm tốt nhất
C) Các chuyên gia nhận lượng dữ liệu bằng nhau
D) Gate chỉ còn cho 0 hoặc 1
E: Không giảm không có nghĩa là tới được chỗ cao nhất. EM có thể kẹt khi một chuyên gia ôm hết dữ liệu.

Q: Điều gì trong lớp MoE của LLM vẫn giống cách làm mà bài năm 1991 phê bình?
A) Mọi expert đều chạy cho mọi token
B) Gate được học bằng EM
C) Mỗi expert có đáp án riêng
*D) Đầu ra của các expert được cộng lại theo trọng số
E: Lớp ở giữa mạng không có đáp án riêng cho từng expert, nên không tính được trách nhiệm. Lỗi vẫn chia theo tổng chung.

Q: Hai quy luật khác nhau cùng áp lên một đầu vào $x$ mà không có dấu hiệu phân biệt. Gate làm được gì tốt nhất?
A) Ép hai chuyên gia thành một
B) Giảm $\sigma$ về 0
*C) Cho xác suất trộn, để đầu ra có hai đỉnh
D) Chọn đúng quy luật cho từng điểm
E: Gate chỉ nhìn thấy $x$. Nếu $x$ không chứa manh mối, gate cũng không thể biết lần này là quy luật nào.
[[/]]
