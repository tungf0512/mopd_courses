@lesson tm-selection-bias | TM2 | Sau Khi Lọc Token: Selection Bias, Baseline Cancellation, Denominators & ESS
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Bỏ bớt token thì trung bình lệch đi bao nhiêu?
@short
Lọc token: độ lệch và mẫu số
@lede
Bạn bỏ những token "đáng ngờ" để huấn luyện cho ổn định. Vài ngày sau, mô hình giỏi toán hơn và kém code đi, dù không ai đụng tới trọng số của hai nhiệm vụ. Bộ lọc đã làm việc đó.
@studio
- Làm sao giữ lại $50\%$ số token mà vẫn giữ được $80\%$ xác suất của phân phối đích? Hãy giải thích bằng ví dụ hai kết quả.
- Tự tính lại mọi trung bình của ví dụ hai kết quả, cận của độ lệch, và con số $0{,}16$ cho thấy baseline không còn triệt tiêu.
- Bạn muốn so hai cách chia mẫu số sau khi lọc. Thiết kế thí nghiệm: giữ cố định những gì, xử lý batch không còn token nào ra sao, và đánh giá trên tập nào?
@body

[[0 meaning]]
.why Lọc token là một thủ thuật phổ biến khi máy huấn luyện và máy sinh câu lệch nhau. Nó dễ cài: nhân thêm một mặt nạ rồi chạy tiếp. Bài này tính xem mặt nạ ấy đã đổi trung bình, đổi gradient và đổi tỉ lệ các nhiệm vụ thế nào, bằng những ví dụ nhỏ bạn tính được trên giấy.
.learn
- Tính bốn loại trung bình trên cùng một ví dụ và nói được mỗi số trả lời câu hỏi nào.
- Chặn độ lệch do lọc gây ra, và chỉ ra khi nào baseline không còn vô hại.
- Đọc đúng mẫu số, mặt nạ của từng phần loss và ESS.
.pre TM1 về tỉ số $k=o/b$ và việc đổi trung bình từ $b$ sang $o$; R3 về score và baseline; PG5 về cách đánh trọng số trong loss.
.next TM3 tìm nguyên nhân lệch trong hệ thống; OP3 về một bước huấn luyện đầy đủ.
[[/]]

## TM2.1 | Mặt nạ đổi câu hỏi mà bạn đang trả lời

Ở TM1 ta có một công cụ gọn gàng. Tại một tiền tố, dữ liệu rút từ $b$, ta muốn trung bình theo $o$, và nhân tỉ số $k=o/b$ là đủ: $\mathbb E_b[kf]=\mathbb E_o[f]$, miễn là $b$ rút được mọi thứ $o$ dùng.

Bây giờ thêm mặt nạ của IcePop: $M(a)$ bằng $1$ hoặc $0$, bỏ những token có $k$ quá xa $1$. Đẳng thức trên đúng với mọi $f$, nên cũng đúng khi thay $f$ bằng $Mf$: $\mathbb E_b[kMf]=\mathbb E_o[Mf]$. Tỉ số vẫn làm đúng việc của nó. Nhưng ta đang tính trung bình của một thứ khác, vì phần đóng góp của những token bị bỏ đã thành $0$. Có thể đó là một đánh đổi đáng giá: bớt nhiễu, nhận chút lệch. Muốn đánh đổi có chủ ý thì phải biết cái giá.

Để đo xem mất bao nhiêu, ta cần hai tỉ lệ, và chúng rất hay bị lẫn với nhau:

- $c=\mathbb E_o[M]$: phần xác suất của **đích** còn được giữ.
- $\mathbb E_b[M]$: tỉ lệ **token trong dữ liệu** còn được giữ.

Khi $k$ chênh lệch nhiều, "giữ $90\%$ token" và "giữ $90\%$ đích" có thể là hai câu chuyện khác hẳn. Vì vậy hãy lưu cả số token, tổng trọng số, và ghi rõ mẫu số là cái nào. Nếu $c>0$, $\mathbb E_o[Mf]/c$ là trung bình của đích chỉ tính trên phần được giữ. Nếu $c=0$ thì con số ấy không có nghĩa.

[[4 anim]]
% scene=ratioband id=anim-tm-selection-bias-1
.lens Trước khi bấm chạy, đoán xem đường trung bình sẽ dịch lên hay xuống khi các chấm ngoài dải bị bỏ.
[[/]]

[[5 conceptlab]]
% model=policy_gradient id=tm-selection-bias-lab-1
.lens Đổi baseline khi chưa lọc, rồi bật mặt nạ và đổi lại. Lần nào gradient trung bình nhúc nhích?
[[/]]

## TM2.2 | Một ví dụ, bốn câu trả lời

Bài 5 đã lướt qua một ví dụ hai kết quả. Giờ ta tính kỹ nó, vì mỗi cách cài đặt quen thuộc ứng với một con số. Dữ liệu rút từ $b=(1/2;\,1/2)$, đích là $o=(0{,}8;\,0{,}2)$, đóng góp $f=(1;\,3)$. Hai tỉ số là $k=(1{,}6;\,0{,}4)$. Với dải $[0{,}5;\,2]$, kết quả đầu được giữ, kết quả sau bị bỏ, tức $M=(1;\,0)$.

Trung bình thật theo đích là $0{,}8\times1+0{,}2\times3=1{,}4$. Nhân $k$ mà không lọc, ta được đúng $1{,}4$. Còn khi lọc:

- Chỉ nhân mặt nạ, quên $k$: $\frac12\times1=0{,}5$.
- Nhân cả $k$ lẫn mặt nạ: $\frac12\times1{,}6\times1=0{,}8$.
- Lấy $0{,}8$ chia cho phần đích được giữ $c=0{,}8$: được $1$, đúng bằng trung bình của đích trên phần còn lại.
- Lấy $0{,}8$ chia cho tỉ lệ token được giữ $0{,}5$: được $1{,}6$.

Không số nào bằng $1{,}4$, và chúng cũng khác nhau. Nếu ai đó nói "loss trung bình trên các token hợp lệ", bạn vẫn chưa biết họ dùng số nào trong bốn số này. Thêm một chi tiết: trong một batch hữu hạn, $\sum wf/\sum w$ là tỉ số của hai đại lượng ngẫu nhiên. Nó thường bị chệch khi ít mẫu, dù có thể tiến về đúng giá trị khi mẫu nhiều lên và các điều kiện cần thiết được thỏa.

So thêm với TIS, cách cắt trần trọng số thay vì bỏ hẳn. Với trần $C=1$, trọng số là $(1;\,0{,}4)$ và trung bình thành $0{,}5\times1+0{,}5\times0{,}4\times3=1{,}1$. Tổng trọng số trung bình là $0{,}7$, nên nếu tự chuẩn hóa ta được $11/7\approx1{,}571$. TIS chỉ đụng vào trọng số vượt trần, mặt nạ thì tắt hẳn cả hai phía. Phép tính này chưa cho biết cách nào huấn luyện ra mô hình tốt hơn, chỉ giúp bạn đọc đúng con số mà mỗi cách đang tính.

:::far Vẫn là phép "gạch bỏ rồi chia lại"
Con số $1$ ở trên là $\mathbb E_o[f\mid M=1]$, một trung bình có điều kiện như ở [PB1](lesson:pb-events): gạch những kết quả ngoài sự kiện, chia phần còn lại cho $c$. [HF5](lesson:hf-selection) dùng đúng phép ấy khi chỉ giữ câu trả lời đạt tiêu chí. [KL1](lesson:kl-partitions) gặp nó khi bỏ đuôi rồi chuẩn hóa lại. Cả ba chỗ đều quên cùng một thứ: phần bị gạch từng nặng bao nhiêu.
:::

## TM2.3 | Độ lệch lớn nhất có thể là bao nhiêu?

Ta đã thấy lệch từ $1{,}4$ xuống $0{,}8$. Trong huấn luyện thật, bạn không biết trung bình đúng để mà so, nên cần một cận tính được từ những gì mình có. Hãy viết độ lệch dưới dạng những gì đã bỏ: $\mathbb E_o[f]-\mathbb E_o[Mf]=\mathbb E_o[(1-M)f]$. Nếu mọi đóng góp đều có $|f|\le B$, thì phần bị bỏ không thể lớn hơn $B$ nhân với xác suất của nó:

[[12 formula]]
% công thức (giữ nguyên): \left|\mathbb E_o[f]-\mathbb E_b[kMf]\right|=\left|\mathbb E_o[(1-M)f]\right|\le B(1-c),\qquad |f|\le B.
.cap Lệch nhiều nhất bằng đóng góp lớn nhất nhân với phần đích đã bị bỏ.
[[/]]

Trong ví dụ, $B=3$ và phần đích bị bỏ là $0{,}2$, nên cận là $0{,}6$. Độ lệch thật là $1{,}4-0{,}8=0{,}6$, chạm đúng cận. Khi $f$ là một vector gradient, ta thay trị tuyệt đối bằng chuẩn của vector.

Cận này nhắc bạn hai điều. Nếu đóng góp không bị chặn, bỏ rất ít xác suất vẫn có thể lệch nhiều. Và dù bị chặn, những token bị bỏ có thể nằm đúng chỗ quyết định, chẳng hạn chữ số cuối của đáp án, trong khi chúng chỉ chiếm một phần rất nhỏ của batch. Vì thế hãy chia tỉ lệ giữ theo lĩnh vực, mức xác suất, vị trí và loại nội dung, với cách chia chốt sẵn từ đầu. Và đo chất lượng trên tập riêng **chưa lọc**: điểm trên những token được giữ chỉ nói về những token được giữ.

## TM2.4 | Baseline không còn vô hại

Cho tới đây $f$ là một con số bất kỳ. Khi $f$ là gradient, lọc còn làm hỏng thêm một thứ. Trong policy gradient, ta quen trừ một baseline khỏi reward mà không lo gì: trung bình của score (gradient của log-xác suất, R3) bằng $0$, nên phần trừ đi tự triệt tiêu. Rất tự nhiên khi nghĩ rằng lọc token xong thì vẫn vậy.

Thử kiểm tra với $o(A)=\sigma(z)=0{,}8$ và một logit $z$. Score theo $z$ là $s(A)=1-0{,}8=0{,}2$ và $s(B)=-0{,}8$. Khi chưa lọc, $0{,}8\times0{,}2+0{,}2\times(-0{,}8)=0$, baseline $c_0$ bao nhiêu cũng triệt tiêu. Giờ mặt nạ chỉ giữ A. Phần còn lại là $0{,}8\times0{,}2=0{,}16$, và baseline để lại $0{,}16c_0$ trong gradient. Đổi baseline là đổi luôn hướng học.

:::slow Nếu A và B được thưởng như nhau thì sao?
Cho cả hai cùng reward $1$. Không có gì để học: chọn A hay B đều vậy, gradient phải bằng $0$, và khi chưa lọc thì đúng thế. Giờ bỏ B. Mỗi lần gặp A, mô hình được đẩy về phía A. Không còn lần gặp B nào kéo ngược lại. Trung bình là $+0{,}16$, và xác suất của A cứ tăng dù A chẳng hề tốt hơn.
:::

Lý do là mặt nạ phụ thuộc vào hành động. Nó xóa một nửa của phép triệt tiêu và để lại nửa kia. (Ở đây ta giữ $k$ và $M$ cố định khi lấy đạo hàm, và tính score tại policy cũ.)

Hậu quả thực tế: việc trừ trung bình hay chuẩn hóa advantage, vốn được coi là vô hại, có thể không còn vô hại sau khi lọc. GRPO còn khó hơn một chút, vì baseline của nó tính từ chính nhóm câu trả lời trong batch; [PG3](lesson:pg-group-statistics) có giả định riêng cho trường hợp ấy. Muốn chắc, hãy viết ra đúng công thức mà mã đang chạy, vì cái tên thuật toán không cho bạn biết điều đó.

## TM2.5 | Token bị lọc vẫn đang thay đổi

Nhiều báo cáo viết rằng "các token này đã bị đóng băng". Câu ấy chỉ đúng một phần: chúng không còn đóng góp trực tiếp vào loss của actor, tức phần loss dạy policy từ advantage. Nhưng xác suất của chúng vẫn đổi, vì chúng dùng chung tham số với các token khác, và vì còn KL phụ, loss của router, weight decay. Trong Eq.1 của Ring-1T, phần hiệu chỉnh chỉ áp vào loss của actor, còn KL tới mô hình tham chiếu nằm ngoài. Một bản cài đặt khác có thể chọn khác. Đừng nhân một mặt nạ chung vào mọi phần loss mà không ghi lại.

Khi chạy trên nhiều máy, mẫu số là chỗ dễ sai thứ hai. Mỗi máy giữ lại một số token khác nhau, nên trung bình của các trung bình không bằng trung bình chung. Hãy cộng riêng tử số và mẫu số trên mọi máy rồi mới chia.

Cũng có lúc bộ lọc bỏ sạch cả batch. Chia cho $0+\epsilon$ thì mã không báo lỗi, nhưng con số ra được không đại diện cho cái gì cả. Nên quyết định trước: bỏ qua phần actor của batch ấy, còn các loss phụ và lịch của optimizer thì tiếp tục hay cũng bỏ qua? [PG5](lesson:pg-weighting) và [OP3](lesson:opt-training-step) nói kỹ về phép cộng trên nhiều máy.

## TM2.6 | ESS cao chưa có nghĩa là đủ đại diện

Với các trọng số không âm, người ta hay báo cỡ mẫu hiệu dụng: $\mathrm{ESS}=(\sum_iw_i)^2/\sum_iw_i^2$. Nó cho biết trọng số có dồn hết vào vài mẫu hay không. Hai token được giữ với trọng số bằng nhau cho ESS bằng $2$, trông rất ổn.

Nhưng nếu cả hai đều là token toán, còn mọi token code đã bị bỏ, ESS vẫn bằng $2$. Đây là điểm mù bạn đã gặp ở MC2: ESS chỉ biết những mẫu nó được thấy. Nó không biết phần nào của đích đã mất, các token có độc lập không, hay reward có đúng không. Vì thế hãy luôn báo ESS cùng số token trước và sau khi lọc, tổng trọng số, và mức bao phủ từng nhóm dữ liệu.

Muốn so các cách lọc cho công bằng, giữ cố định bộ dữ liệu phát lại, checkpoint ban đầu, reward, nhãn của teacher và ngân sách. Đổi mẫu số cũng là đổi mục tiêu hoặc đổi độ lớn bước đi, nên phải ghi lại như một thay đổi thật. Nếu bạn chọn ngưỡng bằng cách nhìn đường cong trên tập dev, hãy để riêng một tập cuối chưa ai đụng tới. Những phép tính ở đây giúp bạn hiểu độ lệch và gradient. Ngưỡng nào tốt nhất, hay có nên lọc không, thì vẫn phải thử.

[[23 code]]
.title TM2 · Bốn trung bình và một baseline
.prompt Mọi số đều là trung bình chính xác trên hai kết quả, không phải ước lượng từ mẫu. Trước khi chạy, hãy viết ra trung bình có và không có mặt nạ, hai mẫu số, và trung bình của score sau khi lọc. Sau đó đổi dải thành $[0{,}3;\,2]$: những con số nào trở về đúng $1{,}4$?
.explain Mã in $1{,}4$ và $0{,}8$; phần đích được giữ $0{,}8$ và tỉ lệ token được giữ $0{,}5$; rồi $1$ và $1{,}6$ khi chia theo hai mẫu số ấy. TIS cho $1{,}1$ và cận độ lệch là $0{,}6$. Trung bình score bằng $0$ khi chưa lọc và $0{,}16$ khi lọc, nên một baseline hằng số giờ đã ảnh hưởng tới gradient.
[[/]]

## TM2.7 | Bộ lọc lặng lẽ đổi tỉ lệ các nhiệm vụ

Quay lại câu chuyện đầu bài. Một batch có 1000 token toán và 1000 token code. Bộ lọc bỏ những token mà hai lần tính log-xác suất lệch nhau nhiều. Nó bỏ $5\%$ token toán và $40\%$ token code, còn lại 950 và 600.

Tỉ lệ toán trong batch đã tăng từ $50\%$ lên $950/1550\approx61{,}3\%$. Không ai chỉnh trọng số nhiệm vụ cả, vậy mà mô hình giờ nhận tín hiệu toán nhiều hơn code hơn một lần rưỡi. Nếu code là phần khó hơn và cần nhiều tín hiệu hơn, bộ lọc đang đẩy đúng ngược hướng bạn muốn.

Có thể chuẩn hóa loss riêng trong từng lĩnh vực rồi cộng theo tỉ lệ đã định. Cách này trả lại cân bằng giữa toán và code, nhưng độ lệch **bên trong** code vẫn còn, vì token bị bỏ thường là token khó. Vậy nên hãy báo tỉ lệ bị lọc theo lĩnh vực, theo vị trí trong câu và theo mức tự tin. Nếu chỉ báo con số chung $22{,}5\%$, người đọc sẽ không biết gì về toàn bộ chuyện này.

[[28 summary]]
.items
- Nhân cả tỉ số lẫn mặt nạ cho $\mathbb E_o[Mf]$, tức trung bình đã thiếu phần bị bỏ. Độ lệch không quá $B(1-c)$ khi đóng góp bị chặn bởi $B$.
- Mặt nạ phụ thuộc hành động làm baseline không còn triệt tiêu, nên đổi baseline có thể đổi hướng gradient.
- ESS chỉ mô tả các token còn lại. Báo nó kèm số token, phần đích được giữ, mẫu số đang dùng và tỉ lệ bị lọc theo từng lĩnh vực.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: $b=(0{,}5;\,0{,}5)$, $o=(0{,}8;\,0{,}2)$, $M=(1;\,0)$, $f=(1;\,3)$. Trung bình thật theo $o$, và trung bình khi nhân cả tỉ số lẫn mặt nạ, là bao nhiêu?
A) $0{,}8$ và $1{,}4$
B) $1$ và $1$
*C) $1{,}4$ và $0{,}8$
D) $0{,}5$ và $0{,}8$
E: Trung bình thật là $0{,}8+0{,}6=1{,}4$. Mặt nạ bỏ kết quả thứ hai nên mất phần $0{,}6$, còn $0{,}8$.

Q: Vẫn ví dụ đó. Tỉ lệ token được giữ và phần đích được giữ lần lượt là bao nhiêu?
*A) $0{,}5$ và $0{,}8$
B) $0{,}8$ và $0{,}5$
C) $1$ và $1$
D) $0$ và $0$
E: Dữ liệu rút từ $b$, nên một nửa số token được giữ. Nhưng kết quả được giữ chiếm $0{,}8$ xác suất dưới $o$.

Q: Lấy trung bình đã lọc $0{,}8$ chia cho tỉ lệ token được giữ $0{,}5$. Ta được gì?
A) $1$
B) $1{,}4$
C) $0{,}8$
*D) $1{,}6$
E: $0{,}8/0{,}5=1{,}6$. Muốn ra trung bình của đích trên phần được giữ, phải chia cho $0{,}8$, và kết quả là $1$.

Q: Mọi đóng góp có $|f|\le3$, phần đích bị bỏ là $0{,}2$. Trung bình đã lọc, chưa chia lại, lệch nhiều nhất bao nhiêu?
A) $0{,}2$
*B) $0{,}6$
C) $3$
D) $0$
E: Phần bị bỏ góp nhiều nhất $3\times0{,}2=0{,}6$. Ví dụ trong bài lệch đúng bằng cận này.

Q: $o(A)=0{,}8$, score là $0{,}2$ cho A và $-0{,}8$ cho B. Mặt nạ chỉ giữ A. Trung bình của score sau khi lọc là bao nhiêu?
A) $0$
B) $0{,}8$
*C) $0{,}16$
D) $-0{,}16$
E: Chỉ còn $0{,}8\times0{,}2=0{,}16$. Phần của B, vốn dùng để triệt tiêu, đã bị bỏ. Một baseline khác $0$ giờ làm gradient lệch.

Q: ESS trên các token được giữ rất cao. Lĩnh vực bị lọc sạch có còn được đại diện không?
*A) Không, vì ESS chỉ nhìn các token còn lại
B) Có, vì ESS cao nghĩa là mẫu đủ nhiều
C) Có, nếu các trọng số bằng nhau
D) Có, nếu tổng số token đủ lớn
E: ESS đo trọng số có dồn vào vài mẫu không. Muốn biết lĩnh vực nào đã biến mất, phải đếm riêng từng lĩnh vực trước và sau khi lọc.

Q: Batch có 1000 token toán và 1000 token code. Bộ lọc bỏ $5\%$ token toán và $40\%$ token code. Toán chiếm bao nhiêu phần còn lại?
A) $50\%$
*B) $61{,}3\%$
C) $95\%$
D) $77{,}5\%$
E: Còn $950$ token toán và $600$ token code, nên toán chiếm $950/1550\approx61{,}3\%$.

[[/]]
