@lesson rl-maxrl | R28 | Maximum Likelihood RL: Khi Giải Được Một Lần Là Đủ
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.formula.h3.p.ul.p.h3.p.formula.p.p.p.h3.p.p.p.h3.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Maximum likelihood RL: khi giải được một lần là đủ
@short
MaxRL và pass@k
@lede
Thử một lần, mô hình A hơn mô hình B: 46% so với 45%. Cho thử 16 lần, B bỏ xa A: 96% so với 64%. Nếu bạn định cho thử nhiều lần, bạn đang huấn luyện đúng mục tiêu chưa?
@studio
- Đội tuyển thi giải toán theo nhóm, chỉ cần một bạn ra đáp số là cả đội được điểm. Vì sao đội nên có nhiều cách nghĩ khác nhau hơn là năm bạn giỏi giống hệt nhau?
- Tự suy đạo hàm của $J^{(T)}$ từ tổng $\sum_k(1-p)^k/k$, rồi kiểm tra với $T=1$ và khi $T$ rất lớn.
- Chọn mục tiêu cho ba sản phẩm: trợ lý trò chuyện, chứng minh định lý, và sửa lỗi phần mềm có sẵn bộ test. Nêu lý do cho từng cái.
@body

[[0 meaning]]
.why RL thường tối đa hóa xác suất đúng trong một lần thử. Nhưng nhiều ứng dụng cho mô hình thử nhiều lần rồi lọc lấy câu đúng, và lúc đó mục tiêu quen thuộc lại chọn nhầm mô hình. MaxRL sửa điều này từ gốc, và phần sửa trong code chỉ có một dòng.
.learn
- Khai triển $\log p$ để thấy bên trong nó là pass@k với mọi $k$.
- Tính xem đề khó được ưu tiên hơn đề dễ bao nhiêu lần, tùy mục tiêu.
- Giải thích vì sao tăng số mẫu $N$ ở đây lại làm đổi cả mục tiêu.
- Biết ba trường hợp MaxRL không giúp được, hoặc còn gây hại.
.pre R3 về policy gradient; R27 về các mốc so sánh, nơi MaxRL lần đầu xuất hiện.
.next R29 về thực hành; C1 đo pass@k cho đúng; C2 tính xem khi xác suất đúng gần 0 thì học chậm tới đâu; AG4 dùng tiền tố lời giải khi mô hình chưa giải được lần nào.
[[/]]

## R28.1 | Giải đúng 90% ở đề này, 2% ở đề kia

Có hai policy và hai đề. Policy "nhọn" giải đề dễ đúng 90%, đề khó chỉ 2%. Policy "rộng" giải đề dễ đúng 75%, đề khó 15%. Tính trung bình một lần thử, policy nhọn nhỉnh hơn: 46% so với 45%.

Bây giờ cho mỗi đề 16 lần thử và chỉ cần đúng một lần. Xác suất đúng ít nhất một lần trong $k$ lần gọi là **pass@k**, bằng $1-(1-p)^k$ nếu mỗi lần đúng với xác suất $p$. Ở pass@16, policy nhọn được 64%, policy rộng được 96%. Lý do nằm ở đề khó: với xác suất 2% mỗi lần, thử 16 lần vẫn thường trượt sạch, còn với 15% thì khoảng 93% số lượt sẽ trúng ít nhất một lần.

RL thông thường tối đa hóa con số thứ nhất nên chọn policy nhọn. Nếu lúc sử dụng bạn cho thử nhiều lần, bạn đã tối ưu nhầm mục tiêu. [MaxRL](https://arxiv.org/abs/2602.02710), viết đầy đủ là Maximum Likelihood RL, đi vào từ một câu hỏi hơi khác: nếu coi "trả lời đúng" là một dữ liệu quan sát được, thì maximum likelihood sẽ tối ưu cái gì?

[[5 anim]]
% scene=passk id=anim-rl-maxrl-1
.lens Hai đường cắt nhau rất sớm. Che phần bên phải đi, chỉ nhìn lần thử đầu tiên, bạn có đoán được ai sẽ thắng về sau không?
[[/]]

## R28.2 | Bên trong logarit là pass@k

RL tối đa hóa $p$, xác suất trả lời đúng. Maximum likelihood tối đa hóa $\log p$: SFT cũng làm vậy với câu mẫu, còn ở đây "dữ liệu" là sự kiện "đã trả lời đúng", bằng câu nào cũng được. Hàm logarit luôn tăng theo $p$, nên với một đề duy nhất thì hai mục tiêu cùng ý. Khác biệt chỉ hiện ra khi có nhiều đề giành nhau. Để thấy logarit chia sức ra sao, ta khai triển nó:

[[8 formula]]
% công thức (giữ nguyên): \log p=-\sum_{k=1}^{\infty}\frac{(1-p)^k}{k}
.cap Logarit viết thành tổng vô hạn. Mỗi số hạng ứng với một số lần thử $k$.
[[/]]

:::slow Tổng vô hạn ấy từ đâu ra?
Gọi $q=1-p$ là xác suất trượt. Bạn đã quen với tổng cấp số nhân $1+q+q^2+\dots=\frac{1}{1-q}$. Lấy nguyên hàm từng số hạng theo $q$, ta được $q+\frac{q^2}{2}+\frac{q^3}{3}+\dots=-\log(1-q)$. Mà $1-q=p$, nên đổi dấu hai vế là ra công thức trên.

Thử với $q=\tfrac12$. Bốn số hạng đầu cộng lại là $0{,}5+0{,}125+0{,}042+0{,}016\approx0{,}682$, đã sát $-\log\tfrac12\approx0{,}693$.
:::

Nhìn vào $(1-p)^k$: đó là xác suất **trượt cả $k$ lần**, tức là 1 trừ pass@k. Vậy đẩy $\log p$ lên nghĩa là đẩy pass@k lên với *mọi* $k$ cùng lúc, trong đó số lần thử $k$ có trọng số $1/k$. Riêng số hạng đầu, $k=1$, là $-(1-p)=p-1$, đúng bằng mục tiêu của RL thông thường nếu bỏ qua hằng số. RL chính là maximum likelihood bị cắt sau số hạng đầu tiên.

Đã cắt được ở số hạng đầu thì cũng cắt được ở số hạng thứ $T$. Ta có cả một họ mục tiêu nằm giữa hai đầu:

[[11 formula]]
% công thức (giữ nguyên): J^{(T)}=-\sum_{k=1}^{T}\frac{(1-p)^k}{k},\qquad \frac{dJ^{(T)}}{dp}=\frac{1-(1-p)^T}{p}
.cap Mục tiêu cắt ở $T$ số hạng, và độ dốc của nó theo $p$. Với $T=1$ độ dốc bằng 1, với $T$ rất lớn nó tiến tới $1/p$.
[[/]]

## R28.3 | Mục tiêu nào quan tâm tới đề khó?

Độ dốc $dJ^{(T)}/dp$ cho biết một chút cải thiện ở $p$ đáng giá bao nhiêu. Nó gọn được như vậy vì khi đạo hàm, thừa số $1/k$ triệt tiêu và chỉ còn tổng cấp số nhân $1+(1-p)+\dots+(1-p)^{T-1}$. Ta so một đề khó, $p=0{,}05$, với một đề dễ, $p=0{,}95$:

- $T=1$ (RL thường): $1{,}00$ và $1{,}00$. Hai đề như nhau.
- $T=4$: $3{,}71$ và $1{,}05$. Đề khó đáng giá gấp $3{,}5$ lần.
- $T=8$: $6{,}73$ và $1{,}05$. Gấp $6{,}4$ lần.
- $T=64$: $19{,}25$ và $1{,}05$. Gấp 18 lần.
- $T$ vô hạn: $1/p$, tức 20 và $1{,}05$. Gấp 19 lần.

Dòng đầu tiên dễ gây hiểu lầm. Hai đề nặng như nhau *tính theo $p$*, nhưng thứ ta chỉnh là tham số của mô hình. Nếu $p$ là sigmoid của một logit, gradient theo logit còn nhân thêm $p(1-p)$. Đề có $p$ gần 0 vì thế vẫn học rất chậm; [C2](lesson:rlvr-escape-dynamics) sẽ tính chậm tới đâu. Trọng số $1/p$ của maximum likelihood triệt tiêu đúng thừa số $p$ đó. Nhờ vậy, đề khó thoát khỏi vùng phẳng nhanh hơn, miễn là đã có ít nhất một câu đúng.

## R28.4 | Ước lượng: chỉ sửa một dòng

Ngoài đời ta không biết $p$, chỉ có $N$ câu trả lời, trong đó $K$ câu đúng. Muốn có trọng số $1/p$, hóa ra chỉ cần lấy **trung bình trên các câu đúng** thay vì chia cho cả $N$ câu:

[[18 formula]]
% công thức (giữ nguyên): \hat g=\frac1K\sum_{i:\,r_i=1}\nabla\log\pi_\theta(y_i\mid x)\quad(K\ge1),\qquad \hat g=0\quad(K=0)
.cap Trung bình gradient của những câu đúng. Không có câu đúng nào thì không cập nhật.
[[/]]

Trọng số $1/p$ nấp ở đâu trong đó? Viết $\frac1K=\frac1N\cdot\frac NK$. Phần $\frac1N$ là cách chia của REINFORCE, còn $N/K$ là nghịch đảo của tỉ lệ đúng quan sát được, tức một ước lượng của $1/p$. Với 8 câu mà 2 câu đúng, mỗi câu đúng nặng gấp 4 lần so với khi chia cho $N$.

Kỳ vọng của ước lượng này đúng bằng gradient của mục tiêu cắt ở $T=N$. Lab kiểm tra bằng phép tính chính xác: với $p=0{,}05$ và $N=8$, cả hai đều bằng $6{,}7316$.

Vì sao số mẫu $N$ lại chui vào mục tiêu? Khi $K=0$, ta không nhận được gì. Chuyện đó xảy ra với xác suất $(1-p)^N$, và phần bị thiếu đúng bằng cái đuôi đã cắt của chuỗi. Vì vậy, tăng $N$ có hai tác dụng: giảm nhiễu, và **đổi mục tiêu** tới gần maximum likelihood hơn. Trong RL thường, tăng $N$ chỉ có tác dụng đầu.

Để giảm phương sai, ta trừ đi trung bình của cả nhóm như mọi khi. Gọi $\hat r=K/N$ là tỉ lệ đúng, trọng số của câu thứ $i$ trở thành $(r_i-\hat r)/\hat r$, rồi chia cho $N$. Đặt $K=1$, $N=8$ vào, bạn có lại cặp $+7$ và $-1$ trong bảng ở [R27](lesson:rl-llm-algorithms). So với GRPO, ta chia cho *trung bình* thay vì chia cho *độ lệch chuẩn*, và trong code đó đúng là một dòng.

:::far Câu trả lời là một biến ẩn
Ta chỉ quan sát được "đã đúng", còn lời giải nào dẫn tới đó là phần giấu đi. Đây là tình huống của EM ở [CL2](lesson:cl-em), nơi logarit cũng đứng ngoài một tổng trên biến ẩn. Bước E hỏi: biết kết quả rồi, biến ẩn có thể là gì? Ở đây, giữ lại những câu đúng chính là lấy mẫu từ hậu nghiệm ấy. Bước M tăng log-xác suất của chúng.
:::

## R28.5 | Ba chỗ MaxRL không cứu được bạn

**Nó không tạo ra câu đúng từ con số 0.** Khi $K=0$, gradient bằng 0, giống mọi phương pháp khác. Bài báo [POPE](https://arxiv.org/abs/2601.18779) báo cáo rằng tối ưu trực tiếp pass@k không giải quyết được những đề mà mô hình chưa từng làm đúng. Lúc đó bạn cần cho sẵn một đoạn lời giải hoặc một lộ trình từ dễ tới khó, như ở [AG4](lesson:ag-cold-start).

**Nó nhạy với bộ chấm sai.** Một đề có đúng 1 câu đúng trong 8 thì câu ấy nhận trọng số 7. Nếu câu đó được chấm đúng do nhầm, mô hình học mạnh nhất từ chính lỗi này. Mà đề khó lại là nơi chấm nhầm chiếm tỉ lệ cao nhất. Thử nghĩ tới một đề mô hình hoàn toàn không giải được, $p=0$, và bộ chấm nhầm 2% số lần: mọi câu "đúng" bạn nhận được đều là giả.

**Phần thưởng phải là đúng hoặc sai.** Cả lập luận dựa trên việc coi "đúng" là một sự kiện có xác suất. Phần thưởng là một thang điểm liên tục thì cần một cách diễn giải khác.

## R28.6 | Chọn mục tiêu theo cách dùng

Có nên bỏ RL thường để chuyển sang MaxRL hay không thì tùy mô hình sẽ được dùng thế nào:

- Người dùng chỉ thấy một câu trả lời và không có cách kiểm tra: pass@1 mới là thứ cần tối ưu.
- Có bộ test hoặc trình chứng minh để lọc nhiều câu: pass@k quan trọng hơn, nên giữ độ rộng.
- Đang ở vòng huấn luyện giữa chừng, sau đó còn học tiếp: độ rộng cũng đáng giữ, vì vòng sau cần có thứ để khuếch đại.

Dù chọn gì, hãy báo cáo cả pass@1 lẫn pass@k trên cùng một bộ đề, và vẽ riêng cho từng nhóm độ khó. Ở đầu bài, chính con số trung bình đã che mất khác biệt giữa hai policy. [C1](lesson:rlvr) bàn kỹ hơn về cách đo pass@k cho đúng.

Muốn thử mà chưa tốn GPU, bạn có thể lấy log của một lần chạy GRPO cũ, tính lại trọng số theo $(r-\hat r)/\hat r$, rồi xem gradient dồn sang những đề nào. Mở vài lời giải ở các đề ấy ra đọc. Nếu phần lớn đúng thật, bạn có lý do để chạy một lần đầy đủ.

[[30 code]]
.title R28 · Từ pass@1 tới likelihood trên cùng một chuỗi
.prompt Tính tay độ dốc tại $p=0{,}05$ với $T=1$ và $T=4$ trước khi chạy. Sau đó đổi $N$ trong `estimator` từ 8 xuống 2 và đoán xem kỳ vọng của ước lượng sẽ khớp với mục tiêu cắt ở đâu.
.explain Cột $J_{200}$ gần như trùng với $\log p$, cho thấy chuỗi hội tụ. Ước lượng với $N=8$ và độ dốc của $J^{(8)}$ cùng là $6{,}7316$. Hai dòng cuối là hai policy ở đầu bài: $0{,}460$ và $0{,}450$ ở pass@1, rồi $0{,}638$ và $0{,}963$ ở pass@16.
[[/]]

[[31 conceptlab]]
% model=policy_gradient id=clab-rl-maxrl
.lens Kéo $p$ về gần 0 và xem kỳ vọng của gradient nhỏ đi thế nào. Đó là vùng phẳng của đề khó. Rồi hình dung nhân kết quả với $1/p$ như maximum likelihood làm.
[[/]]

[[32 summary]]
.items
- RL tối đa hóa $p$, maximum likelihood tối đa hóa $\log p$. Giữa hai đầu là cả một họ mục tiêu cắt ở $T$ số hạng, $T$ càng lớn thì đề khó càng nặng.
- Lấy trung bình trên các câu đúng cho đúng gradient của mục tiêu cắt ở $T=N$, nên số mẫu $N$ cũng là một phần của mục tiêu.
- MaxRL không tạo được câu đúng từ con số 0, và nó khuếch đại lỗi của bộ chấm ở đề khó.
[[/]]

[[33 reflist]]
[[/]]

[[34 quiz]]
.qs
Q: Số hạng đầu tiên trong khai triển của $\log p$ ứng với mục tiêu nào?
A) Behavior cloning
*B) RL thông thường, tối đa hóa $p$
C) Tối đa hóa entropy
D) Maximum likelihood đầy đủ
E: Số hạng $k=1$ là $-(1-p)=p-1$. Hằng số $-1$ không ảnh hưởng tới việc tối ưu.

Q: Với $p=0{,}05$ và $T=8$, độ dốc của mục tiêu theo $p$ khoảng bao nhiêu?
*A) $6{,}7$
B) $0{,}34$
C) $1{,}0$
D) $20$
E: $(1-0{,}95^8)/0{,}05\approx6{,}7$. Con số 20 là khi $T$ vô hạn, còn $1{,}0$ là khi $T=1$.

Q: Ước lượng của MaxRL cộng gradient của các câu đúng rồi chia cho gì?
A) Độ lệch chuẩn của nhóm
B) Tổng số câu $N$
C) Số token
*D) Số câu đúng $K$
E: Chia cho $K$ thay vì $N$ chính là cách tạo ra trọng số $1/p$ mà không cần biết $p$.

Q: Trong MaxRL, tăng số mẫu $N$ còn có tác dụng gì ngoài giảm nhiễu?
A) Làm $K$ luôn bằng 1
B) Đưa mục tiêu về gần RL thường
*C) Đưa mục tiêu tới gần maximum likelihood
D) Không có tác dụng nào khác
E: Ước lượng này nhắm đúng mục tiêu cắt ở $T=N$. $N$ lớn hơn thì cắt muộn hơn, và chuỗi gần $\log p$ hơn.

Q: Cả nhóm không có câu nào đúng. Gradient của MaxRL bằng bao nhiêu?
A) $1/p$
B) Rất lớn, vì đề rất khó
*C) $0$
D) Một số âm
E: Không có câu đúng thì không có gì để lấy trung bình. MaxRL khuếch đại tín hiệu có sẵn, không tự tạo ra tín hiệu.

Q: Vì sao bộ chấm nhầm lại nguy hiểm hơn ở đề khó?
A) Vì đề khó có trọng số bằng 0
*B) Vì câu "đúng" duy nhất có thể là nhầm mà lại nhận trọng số lớn nhất
C) Vì đề khó có ít token hơn
D) Vì đề khó không được chấm
E: Một câu đúng trong 8 nhận trọng số 7. Ở đề mà mô hình hầu như không giải được, câu "đúng" ấy rất dễ là lỗi của bộ chấm.
[[/]]
