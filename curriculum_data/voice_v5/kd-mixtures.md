@lesson kd-mixtures | KD3 | Toán nền MOPD: Arithmetic/Geometric Pooling, Routing & Sequence Mixtures
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.summary.reflist.p.h3.p.p.h3.p.p.h3.p.p.quiz
@title
Học từ nhiều teacher: trộn thế nào cho đúng ý?
@short
MOPD: trộn teacher thế nào?
@lede
Teacher thứ nhất chắc 90% là A. Teacher thứ hai chỉ cho A 20%. Student nên tin A bao nhiêu? Trung bình cộng nói 55%, trung bình nhân nói 60%, và mỗi loss bạn chọn sẽ âm thầm chọn một trong hai.
@studio
- Dùng cùng hai teacher, giải thích cho một bạn ba cách kết hợp: chọn một người cho mỗi prompt, trộn ở từng token, và chọn một người cho cả câu.
- Tự suy ra vì sao trung bình các forward KL dẫn tới trung bình cộng, còn trung bình các reverse KL dẫn tới trung bình nhân. Kiểm tra bằng $[0{,}55;\,0{,}45]$ và $[0{,}6;\,0{,}4]$.
- Thiết kế một thí nghiệm so hai cách phân công teacher. Bạn sẽ xử lý token có xác suất 0, temperature và số lần gọi teacher ra sao để so sánh được công bằng?
@body

[[0 meaning]]
.why MOPD cho một student học từ nhiều teacher, nhưng cái tên không nói các teacher được kết hợp thế nào. Chọn cách trộn là chọn đích đến của student. Bài này cho bạn phần toán để biết mình đang đi tới đích nào, trước khi tốn GPU.
.learn
- Suy ra đích trung bình cộng từ forward KL và đích trung bình nhân từ reverse KL.
- Phân biệt lấy trung bình trên logit, trên xác suất và trên loss.
- Biết khi nào trung bình nhân không tồn tại, vì các teacher không có token chung nào.
- So việc chọn một teacher cho cả câu với việc trộn lại ở từng token, và thấy trọng số phải đổi theo phần đã viết.
.pre KD1 về cross-entropy và KL tới một teacher; KD2 về gradient của reverse KL; F1 về kỳ vọng, F2 về hai chiều KL. MR4 là tấm bản đồ về phân công và độ tin cậy của teacher.
.next Chương 6 về MOPD; MR3 tới MR6 về ngân sách, độ tin cậy, optimizer và thiết kế mục tiêu.
[[/]]

## KD3.1 | "Trộn các teacher" có nghĩa là gì?

Hỏi năm kỹ sư câu này, bạn có thể nhận năm câu trả lời. Người thứ nhất chọn một teacher theo loại prompt: đề toán thì hỏi teacher toán. Người thứ hai rút ngẫu nhiên một teacher cho cả câu trả lời. Người thứ ba trộn xác suất của các teacher ở từng token. Người thứ tư giữ các phân phối riêng và trộn loss. Người thứ năm lấy trung bình logit. Tất cả đều gọi là "ensemble", và chúng dẫn student tới những chỗ khác nhau. [MR4](lesson:mr4) đã liệt kê các lựa chọn. Ở đây ta đi vào phần toán để thấy chúng khác nhau bao nhiêu.

Ta bắt đầu ở một đoạn đang viết dở $h$, với các teacher có chung bộ từ vựng. Teacher thứ $k$ có phân phối $q_k$ đứng yên và trọng số $w_k\ge0$, các trọng số cộng lại bằng 1. Nếu trọng số do một router học ra, hoặc phụ thuộc student, bạn phải nói rõ có chặn gradient qua chúng không, vì không chặn thì gradient có thêm số hạng. Những công thức dưới đây cũng chưa nói tới việc huấn luyện router, khớp tokenizer, hay giới hạn của một student nhỏ.

[[4 anim]]
% scene=pool id=anim-kd-mixtures-1
.lens Hai teacher bất đồng về A và B, nhưng cùng chấp nhận C. Đổi cách trộn và xem token C được lợi hay bị thiệt.
[[/]]

[[5 conceptlab]]
% model=teacher_mix id=kd-mixtures-lab-1
.lens Giữ hai teacher, kéo trọng số từ 0 tới 1. Hai cách trộn trùng nhau ở những điểm nào, và cách xa nhau nhất khi nào?
[[/]]

## KD3.2 | Trộn forward KL thì được trung bình cộng

Bắt đầu với cách tự nhiên nhất: tính forward KL tới từng teacher rồi lấy trung bình có trọng số. Student thật ra đang nhắm vào đâu?

KD1 đã tách forward KL thành cross-entropy trừ entropy của teacher, và chỉ cross-entropy $-\sum_vq_k(v)\log p(v)$ phụ thuộc student. Lấy trung bình theo $w_k$, mọi teacher cùng nhân với một $\log p(v)$ nên gộp lại được: phần phụ thuộc student là $-\sum_v\bar q(v)\log p(v)$, với $\bar q=\sum_k w_kq_k$. Student vì thế học như thể chỉ có *một* teacher duy nhất, là trung bình cộng $\bar q$.

[[8 formula]]
% công thức (giữ nguyên): \sum_kw_kD_{\mathrm{KL}}(q_k\Vert p)=D_{\mathrm{KL}}(\bar q\Vert p)+\sum_kw_kD_{\mathrm{KL}}(q_k\Vert\bar q)
.cap Số hạng đầu là thứ student sửa được. Số hạng sau đo các teacher bất đồng với nhau bao nhiêu, và student không làm gì được với nó.
[[/]]

Lấy hai teacher ở đầu bài: $[0{,}9;\,0{,}1]$ và $[0{,}2;\,0{,}8]$, trọng số bằng nhau. Đích là $[0{,}55;\,0{,}45]$. Student đủ linh hoạt sẽ dừng đúng ở đó. Gradient của hai cách viết trùng nhau, còn giá trị loss chênh một hằng số, nên đừng so trực tiếp hai con số ấy.

Bạn cũng có thể đỡ tốn hơn: mỗi lần chỉ rút một teacher theo trọng số rồi lấy gradient forward KL với người đó. Tại chỗ này, trung bình vẫn vậy, chỉ nhiễu hơn và ít lượt gọi hơn. Nhưng nếu một teacher được chọn cho cả câu và còn tham gia viết câu đó, những đoạn được ghé sẽ khác, và ta không thể bê nguyên kết luận này sang. Mục KD3.5 sẽ cho thấy vì sao.

:::far Phần bất đồng là thông tin tương hỗ
Bốc thăm một teacher theo trọng số, rồi lấy một token từ người ấy. Số hạng sau trong công thức chính là thông tin tương hỗ giữa "teacher nào" và "token nào", con số mà [IT2.8](lesson:it-dependence) đã tính cho ba teacher. Khi chỉ có hai teacher, [IT5](lesson:it-divergences) gọi nó là Jensen–Shannon. Nó bằng 0 khi mọi teacher nói giống nhau, và không bao giờ vượt entropy của việc bốc thăm, tức $\ln2$ với hai teacher ngang trọng số.
:::

## KD3.3 | Trộn reverse KL thì được trung bình nhân

Giờ đảo chiều KL và làm lại đúng phép tính đó. Trong $\sum_kw_k\,\mathrm{KL}(p\,\|\,q_k)$, các teacher xuất hiện dưới dạng $\sum_kw_k\log q_k$, tức trung bình của *log*-xác suất. Trung bình của log là log của một tích. Đặt $m(v)=\prod_kq_k(v)^{w_k}$. Các $m(v)$ thường không cộng lại bằng 1, nên gọi tổng của chúng là $Z$ và chia ra để có phân phối $g=m/Z$. Khi ấy $\log m=\log g+\log Z$, và thay vào loss thì $\log Z$ tách ra ngoài thành một hằng số:

[[12 formula]]
% công thức (giữ nguyên): g(v)=\frac{\prod_kq_k(v)^{w_k}}{\sum_u\prod_kq_k(u)^{w_k}},\qquad \sum_kw_kD_{\mathrm{KL}}(p\Vert q_k)=D_{\mathrm{KL}}(p\Vert g)-\log Z
.cap Vế trái là loss bạn viết trong mã. Vế phải cho biết nó đang kéo student về $g$, cộng một hằng số không phụ thuộc student.
[[/]]

Nhân rồi chia cho $Z$ cũng là dạng nghiệm bạn đã gặp ở HF3, nơi mô hình tham chiếu được nhân với $e^{r/\beta}$. Hai bài giống nhau vì ở cả hai, phân phối đang học đứng ở vế đầu của KL.

Với cùng hai teacher, token đầu có $\sqrt{0{,}9\times0{,}2}=\sqrt{0{,}18}\approx0{,}424$, token sau có $\sqrt{0{,}1\times0{,}8}=\sqrt{0{,}08}\approx0{,}283$. Chia cho tổng ta được $[0{,}6;\,0{,}4]$. Trung bình cộng cho $0{,}55$, trung bình nhân cho $0{,}6$. Cả hai đều là phân phối hợp lệ, không cái nào là "bản tính sai" của cái kia. IT11 vẽ chúng thành hai đường thẳng trong hai hệ tọa độ. Chúng trả lời hai câu hỏi khác nhau, và phép suy này cũng chưa nói chiều nào hợp với bài toán của bạn hơn.

Trong mã, bạn nhận ra chúng như sau. Lấy trung bình xác suất là trung bình cộng. Lấy trung bình log-xác suất rồi softmax là trung bình nhân. Còn lấy trung bình logit thô, với cùng cách dùng temperature, cũng ra trung bình nhân: logit của mỗi teacher chỉ hơn log-xác suất một hằng số, và softmax xóa hằng số đó đi.

## KD3.4 | Khi hai teacher không có gì chung

Đẩy sự bất đồng tới cực điểm: $q_1=[1;0]$, $q_2=[0;1]$, cả hai trọng số đều dương. Trung bình cộng vẫn cho $[0{,}5;\,0{,}5]$. Trung bình nhân thì tích ở token nào cũng bằng 0, nên $Z=0$ và không chia được. Nhìn từ phía loss, đặt xác suất vào token nào cũng bị một teacher phạt vô hạn. Không phân phối nào cho loss hữu hạn, nên chạy thêm bao nhiêu bước cũng vô ích.

Bạn có thể nghĩ LLM dùng softmax thì xác suất luôn dương, chuyện này không xảy ra. Nó vẫn xảy ra khi có mặt nạ cứng hoặc khi mỗi teacher chỉ gửi về top-k của mình, và phần thiếu được điền số 0. Cách chữa hay dùng là cộng một $\epsilon$ nhỏ. Hãy biết rằng khi đó bạn đã đổi đích: một token từng bị cấm nay được cấp phép. Cần ghi rõ có chuẩn hóa lại không và kết quả nhạy với $\epsilon$ thế nào. Teacher có trọng số 0 thì bỏ hẳn ra trước khi tính, để khỏi gặp $0\times\log0$. [KD2](lesson:kd-estimators) đã bàn hai cách xử lý phần bị cắt: chuẩn hóa lại, hoặc giữ xác suất gốc.

## KD3.5 | Chọn một lần cho cả câu, hay chọn lại ở mỗi token?

Từ đầu tới giờ ta đứng yên ở một chỗ. Giờ cho câu dài hai token. Teacher A luôn viết AA, teacher B luôn viết BB, bất kể token đầu là gì. Nếu tung đồng xu một lần để chọn người viết cả câu, ta được AA hoặc BB, mỗi loại $1/2$; AB và BA không bao giờ xuất hiện. Nếu ở mỗi token đều trộn hai teacher với trọng số $1/2$, cả bốn câu AA, AB, BA, BB đều có xác suất $1/4$. Cùng hai teacher, cùng trọng số, mà một nửa số câu là thứ không teacher nào viết ra.

Vậy có cách nào trộn từng token mà vẫn ra đúng phân phối "chọn một lần"? Có, nếu trọng số được cập nhật theo phần đã viết. Gọi $Q_k(h)$ là xác suất teacher $k$ viết ra đoạn $h$. Trọng số mới là

$$w_k(h)\propto w_k\,Q_k(h)$$

Đây là quy tắc Bayes, cùng phép tính "trách nhiệm" ở CL2, và cách đọc nó rất đời thường: đọc xong đoạn đầu, bạn đoán xem ai đang viết. Thấy token đầu là A, chắc chắn người viết là teacher A, nên trọng số của A thành 1 và token sau phải là A. Giữ $1/2$ ở token thứ hai là vứt đi manh mối ấy. Khi các teacher không cứng nhắc như vậy, trọng số vẫn dịch dần theo từng token, miễn là có ít nhất một teacher có thể viết ra $h$.

:::slow Thử với hai teacher bớt cứng nhắc
Hai teacher khởi đầu với trọng số $1/2$. Token vừa viết ra được teacher A cho xác suất $0{,}9$, teacher B cho $0{,}3$. Nhân với trọng số cũ: $0{,}45$ và $0{,}15$. Chia cho tổng $0{,}6$: A còn $0{,}75$, B còn $0{,}25$. Ở token kế tiếp, bạn trộn hai phân phối theo $0{,}75$ và $0{,}25$. Token ấy lại giống giọng của A thì trọng số dịch thêm về A.
:::

## KD3.6 | Phân công theo lĩnh vực là một ý khác

Các công thức trên dễ làm ta nghĩ MOPD nào cũng phải tính trung bình. Không hẳn. Một router giao đề toán cho teacher toán và đề viết văn cho teacher văn thì ở mỗi chỗ chỉ có một teacher lên tiếng. Nếu prompt cho thấy rõ lĩnh vực, student có thể học hai cách trả lời riêng mà không cần thỏa hiệp. Xung đột quay lại khi prompt mơ hồ, nhãn lĩnh vực sai, hoặc student quá nhỏ để chứa cả hai. Ví dụ trung bình nhân ở trên không bắt mọi MOPD phải dùng nó, và phân công cứng cũng không đảm bảo giữ được mọi kỹ năng.

Vì có nhiều lựa chọn như vậy, hãy ghi chúng thành một bản ghi: chọn teacher ở cấp prompt, câu hay token, trọng số, phiên bản từng teacher, cách tạo đích, temperature, token nào được giữ, và chiều của KL. Khi so phân công cứng với trộn mềm, nhớ đếm số lần gọi teacher. Hỏi $K$ teacher ở mọi token đắt hơn hỏi một người, nên phần thắng có thể chỉ đến từ tiền. [MR3](lesson:mr3), [MR4](lesson:mr4) và [MR5](lesson:mr5) cho bạn các trục ngân sách, độ tin cậy và xung đột trong optimizer để thiết kế phép so.

## KD3.7 | Tự tay đổi vài con số

Lab bên dưới tính lại hai cách trộn và phân phối của câu hai token, trên đúng các ví dụ trong bài. Hãy đổi trọng số thành $0{,}8$ và $0{,}2$, tự tính hai đích mới rồi mới chạy. Tiếp theo, đặt vài số 0 vào một teacher và tìm một token mà trung bình cộng vẫn giữ nhưng trung bình nhân loại bỏ. Cuối cùng, viết ra hai quy trình: chọn teacher cho cả câu, và chọn lại ở mỗi token. Câu trả lời của bạn đạt khi nó nói được phân phối ở token *thứ hai* khác nhau thế nào, chứ không dừng ở con số loss trung bình.

[[25 code]]
.title KD3 · Hai cách trộn và câu hai token
.prompt Tính tay hai đích cho $[0{,}9;\,0{,}1]$ và $[0{,}2;\,0{,}8]$, đoán chuyện gì xảy ra với hai teacher không có token chung, rồi lập bảng xác suất của AA, AB, BA, BB theo hai cách chọn teacher. Sau token A, mỗi teacher còn trọng số bao nhiêu?
.explain Mã cho $[0{,}55;\,0{,}45]$ và $[0{,}6;\,0{,}4]$. Với hai teacher không có token chung, trung bình nhân trả về `None` kèm lý do. Chọn một lần cho cả câu cho $0{,}5$; 0; 0; $0{,}5$, còn trộn từng token cho $0{,}25$ ở cả bốn. Trọng số sau token A là $[1;\,0]$. Đây là phép tính chính xác trên ví dụ nhỏ, không có mô hình nào được huấn luyện.
[[/]]

[[26 summary]]
.items
- Tại một đoạn cố định, trộn forward KL kéo student về trung bình cộng, trộn reverse KL kéo về trung bình nhân. Trung bình nhân cần ít nhất một token mà mọi teacher đều chấp nhận.
- Muốn trộn từng token mà vẫn giống "chọn một teacher cho cả câu", trọng số phải cập nhật theo phần đã viết.
- Hãy khai báo riêng từng thứ: chọn teacher ở cấp nào, trọng số, cách tạo đích và số lần gọi teacher.
[[/]]

[[27 reflist]]
[[/]]

Đọc tiếp [KD6 · BinaryOPD và C-MOPD](lesson:paper-kl-free-opd) để xem các bài báo xử lý bất đồng ra sao: chỉ dùng dấu của log-tỉ số, thử bỏ những token bất đồng mạnh, cho các teacher quyền phủ quyết khi không đồng thuận, và những giới hạn trong thí nghiệm của họ.

## KD3.8 | Khớp từng token chưa chắc khớp cả câu

Thay chữ bằng số để thấy cùng hiện tượng từ một góc khác. Teacher thứ nhất chỉ viết 00, teacher thứ hai chỉ viết 11. Chọn một người cho cả câu thì 00 và 11 mỗi loại $1/2$, và sau token 0, trọng số của người thứ nhất là 1. Nếu quên mất ai đang viết và luôn trộn với $1/2$, các câu 01 và 10 lọt vào. Điều dễ bị lừa là nếu chỉ thống kê từng vị trí, cả hai cách đều cho số 0 và số 1 với tỉ lệ ngang nhau. Khác biệt chỉ lộ ra khi nhìn hai token cùng lúc.

Khi viết đặc tả, hãy tách hai câu hỏi thành hai cột. Cột *đích*: student học theo teacher được chọn ở cấp prompt, cả câu hay từng đoạn? Cột *sinh mẫu*: ai viết ra từng token của câu dùng để học, teacher hay student? Kèm theo mỗi lần gọi teacher là mã của đoạn đang viết dở. [OD2](lesson:od-state-coverage) có ví dụ về trộn dữ liệu cũ và trộn người sinh mẫu.

## KD3.9 | Trộn rồi mới đo có thể giấu mất bất đồng

Giả sử student cũng gồm nhiều phần, phần thứ $i$ là $p_i$, ứng với teacher $q_i$. Đo KL sau khi trộn có thay được cho đo từng phần không? Tính lồi của KL cho ta một bất đẳng thức, với cùng bộ trọng số $\lambda_i\ge0$ có tổng bằng 1 ở hai bên:

$$D\Big(\sum_i\lambda_ip_i\,\Big\|\,\sum_i\lambda_iq_i\Big)\le\sum_i\lambda_iD(p_i\,\|\,q_i)$$

Vế trái nhỏ hơn hoặc bằng, nghĩa là bản trộn có thể trông rất khớp trong khi từng phần vẫn lệch và các độ lệch bù nhau. Đừng thấy KL của hỗn hợp thấp mà kết luận mọi tuyến đều ổn. Chiều ngược lại cũng có bẫy: nếu hai bên dùng trọng số khác nhau, bất đẳng thức không áp dụng được. Lấy một phần luôn ra A, một phần luôn ra B, và $p_i=q_i$ ở cả hai. Trộn bên này theo $(0{,}9;\,0{,}1)$, bên kia theo $(0{,}1;\,0{,}9)$. Từng phần khớp hoàn hảo, nhưng hai hỗn hợp vẫn khác nhau và KL dương.

[KL1](lesson:kl-partitions) tính đúng phần khác biệt bị mất khi ta quên mỗi mẫu thuộc nhóm nào. Với MOPD, hãy lưu trọng số phân công, điều kiện dùng để phân công và số đo của từng phần. Có như vậy bạn mới biết sự "đồng thuận" từ đâu ra.

## KD3.10 | Loss dừng ở một mức dương, có phải student quá yếu?

Bạn huấn luyện MOPD, loss giảm rồi nằm ngang ở khoảng $0{,}37$ và không chịu xuống nữa. Trước khi tăng cỡ mô hình, hãy tính thử. Cho $q_1=(0{,}9;\,0{,}1)$ và $q_2=(0{,}1;\,0{,}9)$ với trọng số bằng nhau. Cả trung bình cộng lẫn trung bình nhân đều là $(1/2;\,1/2)$. Student hoàn hảo đứng đúng ở đó, KL tới đích trộn bằng 0. Thế mà trung bình forward KL tới từng teacher vẫn là khoảng $0{,}368064$ nat, và reverse KL khoảng $0{,}510826$. Đây chính là hằng số bất đồng trong công thức ở KD3.2 và phần $-\log Z$ ở KD3.3. Hai teacher kéo về hai phía, nên không student nào làm vừa lòng cả hai.

Hệ quả thực tế là đừng so loss thô giữa hai bộ teacher: bộ nào cãi nhau nhiều hơn sẽ có mức sàn cao hơn. Cũng nhớ rằng mức sàn này được tính ở một đoạn cố định; nếu trọng số hoặc những đoạn student ghé thăm còn thay đổi, gradient có thêm những đường khác. [MI2](lesson:mi-teacher-complementarity) tính lại ví dụ này và hỏi tiếp: các teacher có mắc lỗi ở cùng một chỗ không?

[[38 quiz]]
.qs
Q: Hai teacher $[0{,}9;\,0{,}1]$ và $[0{,}2;\,0{,}8]$, trọng số bằng nhau. Trung bình cộng và trung bình nhân (đã chuẩn hóa) lần lượt là gì?
A) $[0{,}60;\,0{,}40]$ và $[0{,}55;\,0{,}45]$
B) $[0{,}55;\,0{,}45]$ và $[0{,}42;\,0{,}28]$
*C) $[0{,}55;\,0{,}45]$ và $[0{,}60;\,0{,}40]$
D) $[0{,}55;\,0{,}45]$ và $[0{,}69;\,0{,}31]$
>A) Bạn đã đổi chỗ hai kết quả. Cộng $0{,}9$ với $0{,}2$ rồi chia đôi được $0{,}55$, đó mới là trung bình cộng.
>B) Hai số cuối là căn của các tích, cộng lại chỉ khoảng $0{,}7$. Còn phải chia cho tổng thì mới thành một phân phối.
>D) Bạn nhân thẳng hai xác suất rồi chuẩn hóa. Mỗi teacher có trọng số $1/2$, nên phải lấy căn trước khi chia.
E: Trung bình cộng: $(0{,}9+0{,}2)/2=0{,}55$. Trung bình nhân: $\sqrt{0{,}18}$ và $\sqrt{0{,}08}$ có tỉ số $1{,}5$, chuẩn hóa thành $0{,}6$ và $0{,}4$. Cặp $[0{,}42;\,0{,}28]$ là hai căn chưa chuẩn hóa, còn $[0{,}69;\,0{,}31]$ là nhân hai xác suất mà quên lấy căn.
S: KD3.3

Q: Hai teacher là $[1;0]$ và $[0;1]$, trọng số mỗi bên $1/2$. Bạn trộn reverse KL, tức nhắm vào trung bình nhân. Student có đích nào?
A) Đích $[1/2;\,1/2]$, vì hai trọng số bằng nhau
*B) Không có đích, vì tích ở mọi token bằng 0
C) Một trong hai teacher, tùy điểm khởi tạo
D) Đích $[0;\,0]$, vì token nào cũng bị một bên cấm
>A) Đó là đích khi trộn forward KL. Với reverse KL, student đứng ở $[1/2;\,1/2]$ vẫn đặt xác suất vào chỗ mỗi teacher cấm, nên loss vô hạn.
>C) Đứng hẳn về phía một teacher thì KL tới người kia vô hạn. Bắt đầu từ đâu cũng không tránh được chuyện ấy.
>D) Đúng là token nào cũng bị một bên cấm. Nhưng $[0;\,0]$ có tổng bằng 0 nên không phải là phân phối, student không thể đứng ở đó.
E: Tích xác suất bằng 0 ở mọi token nên $Z=0$, không chuẩn hóa được, và mọi student đều cho loss vô hạn. Đích $[1/2;\,1/2]$ là của trung bình cộng. Cộng một $\epsilon$ sẽ cho ra số, nhưng đó đã là một đích khác.
S: KD3.4

Q: Một teacher chỉ viết AA, một teacher chỉ viết BB, trọng số bằng nhau. Chọn một người cho cả câu khác gì với trộn $1/2$ ở mỗi token?
*A) Chỉ cách trộn từng token mới sinh ra AB và BA
B) Chỉ cách chọn cho cả câu mới sinh ra được BB
C) Hai cách cho token thứ hai tỉ lệ A và B khác nhau
D) Không khác gì, vì mọi trọng số đều bằng $1/2$
>B) Cả hai cách đều ra được BB: chọn cho cả câu thì một nửa số lần, trộn từng token thì một phần tư.
>C) Nhìn riêng token thứ hai, cách nào cũng cho A và B ngang nhau. Muốn thấy khác biệt, bạn phải nhìn cả hai token cùng lúc.
>D) Trọng số giống nhau, nhưng số lần tung đồng xu khác nhau: một lần cho cả câu, hay một lần ở mỗi token. Thử liệt kê bốn câu hai token xem.
E: Ở từng vị trí, hai cách cho A và B với tỉ lệ như nhau, nên thống kê từng token không thấy khác biệt. Nhưng chọn một lần buộc hai token phải cùng một người viết, còn trộn từng token thì quên mất ai đang viết.
S: KD3.5

Q: Teacher $k$ có trọng số ban đầu $w_k$. Muốn trộn từng token mà vẫn ra đúng phân phối "chọn một teacher cho cả câu", trọng số sau đoạn $h$ phải thế nào?
A) Giữ nguyên $w_k$, vì các teacher không hề đổi
B) Tỉ lệ với xác suất teacher $k$ viết ra $h$, bỏ $w_k$
C) Tỉ lệ với $w_k$ nhân xác suất của token kế tiếp
*D) Tỉ lệ với $w_k$ nhân xác suất teacher $k$ viết ra $h$
>A) Teacher không đổi, nhưng điều bạn biết thì đổi: đoạn $h$ hé lộ ai đang viết. Giữ nguyên $w_k$ là trộn từng token kiểu "quên mất người viết".
>B) Bạn đã dùng manh mối từ $h$ nhưng bỏ mất điểm xuất phát. Teacher vốn được chọn 90% số lần thì sau đoạn $h$ vẫn phải được tính lợi thế ấy.
>C) Token kế tiếp chưa được viết ra nên chưa thể làm manh mối. Trọng số dựa vào đoạn đã có, rồi mới dùng để đoán token sau.
E: Đây là quy tắc Bayes: đọc $h$ rồi đoán ai đang viết. Teacher nào khó viết ra $h$ thì tiếng nói ở token sau nhỏ đi. Giữ nguyên $w_k$ là vứt bỏ manh mối ấy, còn bỏ $w_k$ là quên rằng ban đầu các teacher không được chọn đều nhau.
S: KD3.5
[[/]]
