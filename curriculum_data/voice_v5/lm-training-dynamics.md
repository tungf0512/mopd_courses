@lesson lm-training-dynamics | LM3 | Động Lực Pretraining: Learning-Rate Schedule, Gradient Noise, Batch Size & Loss Spike
@sig meaning.h3.p.p.formula.p.anim.h3.p.formula.p.h3.p.p.formula.p.p.h3.p.ul.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Nhịp của pretraining: learning rate, cỡ batch và lúc loss nhảy vọt
@short
Learning rate, batch, loss nhảy vọt
@lede
Loss nằm ngang đã lâu. Bạn hạ learning rate, và nó tụt thêm một đoạn ngay lập tức. Mô hình đâu có thông minh hơn chỉ sau vài bước. Vậy chuyện gì vừa xảy ra?
@studio
- Dùng hình ảnh quả bóng rung trong một cái bát để giải thích vì sao hạ learning rate làm loss tụt thêm. Chỉ ra bát, bóng và sự rung ứng với cái gì.
- Từ công thức cập nhật, tự suy ra phương sai dừng $\eta s^2/[c(2-\eta c)]$. Điều gì xảy ra khi $\eta c$ tiến gần 2, và vì sao điều đó hợp lý?
- Viết một trang sổ tay cho người trực đêm khi loss nhảy vọt: kiểm tra gì trước, gì sau, và khi nào thì quay lại checkpoint.
@body

[[0 meaning]]
.why Learning rate và cỡ batch là hai nút bạn phải chọn trước khi tốn rất nhiều giờ máy. Một mô hình chỉ có một chiều đủ để giải thích vì sao lịch learning rate có hình dạng như vậy, và batch lớn tới đâu thì không còn lợi.
.learn
- Suy ra mức nhiễu nền mà SGD không xuống thấp hơn được, trên một parabol.
- Tính đánh đổi giữa số bước và số mẫu quanh gradient noise scale.
- Lập trình tự điều tra khi loss nhảy vọt.
.pre OP1–OP3 và F4 về optimizer.
.next MT3 về huấn luyện tiếp từ checkpoint, S5 về scaling laws.
[[/]]

## LM3.1 | Vì sao không giữ một learning rate từ đầu đến cuối?

Lúc mới huấn luyện, mô hình ở rất xa vùng tốt, và bạn muốn đi những bước dài. Về cuối, chính những bước dài ấy lại gây phiền: gradient của mỗi batch có nhiễu, nên tham số cứ nhảy qua nhảy lại quanh đáy mà không đậu xuống được. Ta sẽ thấy rõ cả hai điều trên một bài toán chỉ có một tham số.

Lấy loss hình parabol $L(\theta)=\tfrac12c\theta^2$, trong đó $c$ là độ cong. Gradient thật là $c\theta$, nhưng ta chỉ đo được $c\theta+\xi$, với $\xi$ là nhiễu có trung bình 0 và phương sai $s^2$. Một bước SGD với learning rate $\eta$ cho

$$\theta'=(1-\eta c)\,\theta-\eta\,\xi$$

Phần đầu kéo $\theta$ về đáy. Phần sau bơm thêm nhiễu mới. Khi hai lực cân bằng, phương sai $V$ không đổi nữa, tức $V=(1-\eta c)^2V+\eta^2s^2$. Giải phương trình này theo $V$, với $0<\eta c<2$, ta được mức nhiễu nền:

[[4 formula]]
% công thức (giữ nguyên): \operatorname{Var}(\theta_\infty)=\frac{\eta s^2}{c(2-\eta c)}
.cap Chạy lâu tới đâu, tham số vẫn rung quanh đáy với phương sai này. Learning rate càng nhỏ, độ rung càng nhỏ.
[[/]]

Thay $c=1$, $s^2=1$. Với $\eta=0{,}1$ mức nền là $0{,}0526$, với $\eta=0{,}01$ chỉ còn $0{,}0050$, êm hơn khoảng 10 lần. Vậy cứ dùng $\eta$ nhỏ từ đầu? Hãy tính cái giá. Mỗi bước, khoảng cách tới đáy co lại theo hệ số $1-\eta$. Để quên 99% khoảng cách ban đầu, $\eta=0{,}1$ cần 44 bước, còn $\eta=0{,}01$ cần tới 459 bước.

**Lịch giảm dần lấy được cả hai**: đi nhanh khi còn xa, rồi thu nhỏ bước khi nhiễu bắt đầu lấn át. Đó cũng là lời giải cho câu hỏi đầu bài. Loss nằm ngang vì tham số đang rung ở mức nền; hạ $\eta$ thì mức nền hạ theo. Mô hình thật phức tạp hơn một parabol rất nhiều, nhưng cú tụt loss ngay sau khi giảm learning rate thường được hiểu qua cơ chế này.

[[6 anim]]
% scene=lrsched id=anim-lm-training-dynamics-1
.lens Ba lịch chạy trên cùng một parabol có nhiễu. Lịch nào xuống nhanh nhất, lịch nào đậu thấp nhất?
[[/]]

## LM3.2 | Khởi động chậm, rồi hạ cánh êm

Nếu bước dài tốt cho lúc đầu, sao người ta lại không bắt đầu ngay ở learning rate cao nhất? Vì vài bước đầu là lúc ta biết ít nhất. Adam ước lượng độ lớn của gradient từ rất ít mẫu, và độ cong quanh điểm khởi tạo có thể rất lớn. Một bước quá dài ở đây có thể ném mô hình đi xa. **Warmup** tránh chuyện đó bằng cách tăng learning rate từ gần 0 lên $\eta_{\max}$ trong một đoạn ngắn.

Sau warmup, một lựa chọn phổ biến là hạ dần theo hình cosine. Gọi $u$ là phần tiến độ, chạy từ 0 tới 1:

[[9 formula]]
% công thức (giữ nguyên): \eta(u)=\eta_{\min}+\tfrac12(\eta_{\max}-\eta_{\min})\,(1+\cos\pi u)
.cap Khi $u=0$ ta ở mức cao nhất, khi $u=1$ ta ở mức thấp nhất, ở giữa là một đường cong trơn.
[[/]]

Với $\eta_{\max}=3\times10^{-4}$ và $\eta_{\min}=3\times10^{-5}$, giữa chặng $\cos(\pi/2)=0$ nên learning rate đúng bằng trung bình hai mức, $1{,}65\times10^{-4}$. Đường này khá phẳng ở hai đầu và dốc nhất ở giữa.

Lịch cosine có một điều kiện hay bị quên: phải biết trước tổng số bước. Nếu bạn dừng ở 60% để tiết kiệm, mô hình chưa hề qua giai đoạn learning rate nhỏ, tức vẫn đang rung ở mức nền cao. So nó với một lần chạy đủ lịch là không công bằng. Khi huấn luyện tiếp từ checkpoint, cũng hãy ghi rõ bạn đang nối lịch cũ hay mở lịch mới; [MT3](lesson:mt-continuation-retention) bàn thêm về trạng thái optimizer trong trường hợp này.

## LM3.3 | Tăng batch tới đâu thì hết lợi?

Còn một cách khác để giảm nhiễu: lấy trung bình trên nhiều mẫu hơn. Batch lớn gấp $k$ lần thì phương sai nhiễu nhỏ đi $k$ lần. Nhìn lại công thức mức nền, nếu đồng thời tăng $\eta$ lên $k$ lần, tử số gần như không đổi. Ta giữ nguyên độ rung mà đi được bước dài gấp $k$. Đó là gốc của quy tắc *linear scaling*. Quy tắc này hỏng khi $\eta c$ tiến gần 2: lúc đó bước đi bị giới hạn bởi độ cong, và thêm mẫu không giúp gì.

Vậy điểm chuyển nằm ở đâu? Ý tưởng là so nhiễu với tín hiệu. Gọi $G$ là gradient trung bình và $\Sigma$ là hiệp phương sai của gradient tính trên từng mẫu. McCandlish và cộng sự gọi tỉ số sau là gradient noise scale:

[[14 formula]]
% công thức (giữ nguyên): B_{\rm noise}=\frac{\operatorname{tr}(\Sigma)}{\lVert G\rVert^2}
.cap Tử số đo độ ồn của từng mẫu, mẫu số đo độ mạnh của tín hiệu chung. Càng ồn thì càng cần batch lớn.
[[/]]

Ví dụ $\operatorname{tr}(\Sigma)=400$ và $\lVert G\rVert^2=0{,}04$ thì $B_{\text{noise}}=10\,000$. Trong mô hình đơn giản của họ, số bước cần tỉ lệ với $1+B_{\text{noise}}/B$, còn tổng số mẫu cần tỉ lệ với $B+B_{\text{noise}}$. Chọn $B$ đúng bằng $B_{\text{noise}}$ thì bạn tốn gấp đôi số bước tối thiểu và gấp đôi số mẫu tối thiểu, một điểm giữa khá hợp lý. Batch nhỏ hơn nhiều thì tiết kiệm mẫu mà chậm. Batch lớn hơn nhiều thì tốn mẫu mà số bước hầu như không giảm nữa.

Đừng đo một lần rồi dùng mãi. Khi loss giảm, $\lVert G\rVert$ thường nhỏ dần, nên cỡ batch có ích thường lớn dần. Cũng hãy thống nhất "một mẫu" là một token hay một chuỗi. Các token trong cùng tài liệu liên quan với nhau, nên kéo dài chuỗi không giảm nhiễu nhiều bằng thêm chuỗi mới.

## LM3.4 | Loss vọt lên lúc 3 giờ sáng

Lần chạy đang êm, bỗng loss nhảy vọt. Phản xạ tự nhiên là hạ learning rate ngay. Khoan đã. Trước hết hãy **giữ hiện trường**: lưu batch, checkpoint gần nhất và các thống kê quanh thời điểm đó. Mất chúng, bạn sẽ không bao giờ biết nguyên nhân. Sau đó đi từ việc rẻ tới việc đắt.

- **Dữ liệu**: giải mã batch ngay trước cú nhảy ra chữ mà đọc. Có tài liệu nào lặp một ký tự hàng nghìn lần, một ngôn ngữ lạ, hay một shard hỏng không?
- **Gradient**: norm tăng trước hay sau loss? Tăng ở mọi tầng hay chỉ ở một tầng?
- **Số học**: có giá trị vô hạn không, loss scale có tụt không, các máy có cho kết quả khác nhau không?
- **Lịch**: cú nhảy có trùng lúc hết warmup, lúc đổi learning rate, hay lúc nạp lại checkpoint không?

Cách chữa cũng có nhiều mức. Bỏ qua một batch là rẻ nhất, nhưng dữ liệu mô hình thấy đã đổi, nên phải ghi lại. Mức tiếp theo là quay về checkpoint trước cú nhảy rồi đi qua dữ liệu theo thứ tự khác. Hạ learning rate cho cả lần chạy là thay đổi lớn nhất. Nhật ký huấn luyện OPT của Meta ghi lại nhiều lần khởi động lại và hạ learning rate giữa chừng, nên nếu gặp cảnh này, bạn không phải là người duy nhất.

Lưới an toàn thường trực là gradient clipping. Khi norm bằng 10 mà ngưỡng là 1, cả gradient được nhân với $0{,}1$: hướng giữ nguyên, chỉ độ dài ngắn lại. Nếu nó kích hoạt ở phần lớn các bước thì đó không còn là lưới an toàn, mà đã thành một phần của optimizer. Khi ấy hãy báo cáo cả tỉ lệ kích hoạt.

## LM3.5 | So hai lần chạy cho công bằng

A thắng B hay B thắng A có khi chỉ do trục hoành. Vẽ loss theo số bước, lần chạy batch lớn thường thắng, vì mỗi bước nó đọc nhiều hơn. Vẽ theo số token, batch nhỏ thường thắng. Vẽ theo giờ máy lại có thể ra một thứ tự khác. Hãy chọn trục theo thứ bạn thật sự phải trả, rồi giữ nguyên nó.

Đồng thời phải so ở **cùng vị trí trên lịch**. Loss của A ở 50% lịch và của B ở 100% lịch khác nhau một phần chỉ vì learning rate khác nhau, như ta đã thấy ở LM3.1.

Cuối cùng, đừng đọc loss của từng batch, nó dao động rất mạnh. Dùng một tập giữ riêng cố định, và đếm token theo cùng một cách như ở [LM2](lesson:lm-likelihood-eval). Nếu bạn thử nhiều lịch rồi chọn lịch tốt nhất, hãy ghi lại cả những lần bị bỏ, vì chọn cái tốt nhất trong nhiều lần thử thường làm kết quả trông đẹp hơn thật.

[[25 code]]
.title LM3 · Mức nhiễu nền, lịch cosine và cỡ batch
.prompt Tính tay mức nền của $\eta=0{,}1$ và learning rate cosine ở giữa chặng. Rồi đoán: ở 60% lịch, learning rate còn cao gấp mấy lần mức cuối? Chạy mã để kiểm tra.
.explain Mã mô phỏng 60.000 bước SGD trên parabol và so phương sai đo được với công thức. Hai số gần nhau nhưng không trùng khít, vì mô phỏng có sai số ngẫu nhiên. Mọi tham số là số tự đặt.
[[/]]

[[26 conceptlab]]
% model=gradient id=clab-lm-training-dynamics
.lens Tăng learning rate từng chút. Tìm chỗ mà một bước bắt đầu làm loss tăng thay vì giảm, rồi đổi độ cong và tìm lại.
[[/]]

[[27 summary]]
.items
- Learning rate lớn đi nhanh nhưng để lại độ rung lớn quanh đáy. Lịch giảm dần tận dụng được cả bước dài lẫn bước ngắn.
- Trong mô hình đơn giản, batch bằng noise scale tốn gấp đôi số bước tối thiểu và gấp đôi số mẫu tối thiểu. Lớn hơn nữa thì gần như chỉ tốn thêm mẫu.
- Khi loss nhảy vọt, lưu batch và checkpoint trước, rồi mới xem dữ liệu, gradient, số học và lịch.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Cho $c=1$, $s^2=1$, $\eta=0{,}1$. Phương sai khi đã ổn định gần bằng bao nhiêu?
A) $0{,}1$
*B) $0{,}0526$
C) $0{,}005$
D) $1$
E: $0{,}1/(2-0{,}1)\approx0{,}0526$. Số $0{,}005$ là của $\eta=0{,}01$.

Q: Một lần chạy dừng ở 60% lịch cosine. Vì sao khó so nó với lần chạy hết lịch?
*A) Nó chưa qua giai đoạn learning rate nhỏ
B) Nó có ít tham số hơn
C) Lịch cosine chỉ dùng khi đánh giá
D) Không đo được loss giữa chừng
E: Learning rate còn lớn nên tham số còn rung mạnh quanh đáy. Loss cao hơn một phần chỉ vì chưa tới đoạn hạ cánh.

Q: $\operatorname{tr}(\Sigma)=400$ và $\lVert G\rVert^2=0{,}04$. Gradient noise scale là bao nhiêu?
A) 16
B) 100
*C) $10\,000$
D) $1600$
E: $400/0{,}04=10\,000$. Nhân thay vì chia sẽ ra 16.

Q: Batch lớn hơn noise scale rất nhiều thì chuyện gì xảy ra?
A) Số bước cứ giảm mãi theo tỉ lệ của batch
B) Gradient bị lệch hướng
C) Learning rate phải bằng 0
*D) Tốn thêm mẫu mà số bước giảm rất ít
E: Số bước tỉ lệ với $1+B_{\text{noise}}/B$. Khi $B$ rất lớn, nó tiến về 1 và không giảm thêm được.

Q: Norm của gradient là 10, ngưỡng clip là 1. Clipping làm gì?
A) Đổi hướng từng tọa độ
*B) Nhân cả gradient với $0{,}1$
C) Bỏ qua bước này
D) Đặt gradient về 0
E: Mọi tọa độ được nhân cùng một số, nên hướng giữ nguyên và độ dài về đúng 1.

Q: Loss vừa nhảy vọt. Bạn làm gì đầu tiên?
A) Hạ learning rate cho cả lần chạy
B) Đổi optimizer
*C) Lưu batch, checkpoint và thống kê quanh thời điểm đó
D) Tăng ngưỡng clip
E: Mọi cách chữa đều cần biết nguyên nhân, và nguyên nhân nằm trong những thứ dễ bị ghi đè nhất.

[[/]]
