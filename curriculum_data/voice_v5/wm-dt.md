@lesson wm-dt | W4 | Decision Transformer: RL như bài toán chuỗi
@sig meaning.p.mathdeep.viz.warn.code.h3.p.code.anim.conceptlab.h3.ol.h3.ul.h3.p.h3.p.gpulab.h3.p.h3.ul.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Decision Transformer: đặt hàng tổng thưởng, nhận lại hành động
@short
Decision Transformer
@lede
Nếu GPT viết tiếp được một câu văn, liệu nó có viết tiếp được một ván chơi? Decision Transformer thử đúng ý đó: đưa cho mô hình tổng thưởng bạn mong muốn, rồi để nó điền hành động tiếp theo.
@studio
- Một bạn nói: "Decision Transformer dùng Transformer nên nó mô phỏng được môi trường, và cứ đặt mục tiêu 10 là nó cố đạt 10." Bạn sẽ sửa hai ý này thế nào?
- Tự liệt kê các token mà mô hình được nhìn khi dự đoán $a_1$. Sau đó tính lại mục tiêu đã chuẩn hóa $0{,}7$ và phần thưởng kỳ vọng $0{,}1$ của vé số trong bài.
- Thiết kế một thí nghiệm kiểm tra khả năng ghép đoạn hoặc ngoại suy: trần của bài toán nằm ở đâu, mục tiêu được chọn lúc nào, và dữ liệu được lấy mẫu theo ván hay theo bước?
@body

[[0 meaning]]
.why Phần lớn thuật toán RL phải học hàm giá trị rồi truyền nó ngược qua từng bước. Decision Transformer bỏ hẳn phần đó và coi điều khiển như bài toán đoán token kế tiếp. Bài này giúp bạn thấy cách làm ấy được gì, và vì sao "đặt mục tiêu cao" chưa đồng nghĩa với "đạt kết quả cao".
.learn
- Tính tổng thưởng còn lại từ dữ liệu, và cập nhật đúng mục tiêu mong muốn khi có chuẩn hóa hoặc chiết khấu.
- Đọc thứ tự token, vị trí dự đoán và các loại mặt nạ để phát hiện chỗ nhãn bị lộ.
- Giải thích ví dụ vé số, điều kiện để ghép các đoạn quỹ đạo, và ảnh hưởng của cách lấy mẫu.
- Thiết kế một phép so sánh công bằng giữa Decision Transformer, bắt chước hành vi, phương pháp dựa trên giá trị và Trajectory Transformer.
.pre O2 về bắt chước hành vi; O9 về học có điều kiện theo return; N5 và F6 về Transformer nhân quả; R2 để phân biệt return của một ván với giá trị trung bình $V$.
.next W5 đem ý chuỗi hành động sang robot, nơi mỗi con số có đơn vị; W6 về cách thử một mô hình ngoài miền đã học; SD4 cho thấy chuỗi có xác suất cao chưa chắc là chuỗi có phần thưởng cao.
[[/]]

Bạn có một kho ván chơi đã ghi lại: ván hay có, ván dở có. Cách làm quen thuộc trong RL là học xem mỗi trạng thái đáng giá bao nhiêu. Chen và cộng sự (NeurIPS 2021) thử một lối khác với **Decision Transformer**: viết mỗi ván thành một chuỗi token rồi huấn luyện một Transformer nhân quả, kiểu GPT, để đoán hành động kế tiếp.

Chuỗi ấy có ba loại token xen kẽ nhau: trạng thái, hành động, và một token đặc biệt cho biết từ đây tới cuối ván còn thu được bao nhiêu thưởng. Token thứ ba gọi là **return-to-go**. So với các bài trước, vài thứ quen thuộc đã biến mất: không còn Bellman backup (lấy giá trị ngày mai để sửa giá trị hôm nay, như ở R2), không còn critic, cũng không có policy gradient. Chỉ còn học có giám sát trên chuỗi, giống cách mini-GPT ở N5 học đoán ký tự kế tiếp.

[[2 mathdeep]]
% công thức (giữ nguyên): \hat{R}_t=\sum_{t^{\prime}=t}^{T} r_{t^{\prime}},\qquad \tau=\big(\hat{R}_1,s_1,a_1,\;\hat{R}_2,s_2,a_2,\;\dots\big)
.name Tổng thưởng còn lại và chuỗi token
.read
- \hat R_t :: Lúc huấn luyện, đây là tổng thưởng thật sự thu được từ bước $t$ tới cuối ván. Lúc triển khai, cũng ở vị trí này, ta đặt vào con số mình mong muốn.
- \tau :: Quỹ đạo viết thành chuỗi: tổng thưởng còn lại, trạng thái, hành động, rồi lặp lại cho bước sau.
- a_t\sim\pi_\theta(\cdot\mid H_t,\tilde G_t) :: Mô hình chọn hành động dựa trên lịch sử $H_t$ và mục tiêu $\tilde G_t$. Nó không dự đoán trạng thái kế tiếp.
.whole Từ dữ liệu có sẵn, mô hình học câu hỏi: "trong những ván có lịch sử như thế này và về sau thu được ngần này thưởng, người chơi đã làm gì?" Khi dùng, ta thay phần "về sau thu được" bằng con số mong muốn.
.intuition Nếu ván điểm cao và ván điểm thấp có cách chơi khác nhau, token mục tiêu giúp mô hình phân biệt hai kiểu chơi ấy. Nhưng nếu mọi ván trong dữ liệu đều điểm thấp, việc gõ vào một con số lớn không cho mô hình biết thêm cách nào để đạt được nó.
.origin Kiến trúc thì mượn của mô hình ngôn ngữ, còn mục tiêu học thì phải tự chọn: dự đoán token nào, loss gì, lấy trung bình ra sao, vị trí nào được nhìn vị trí nào. Decision Transformer không dự đoán mọi token bằng cùng một loss như khi học ngôn ngữ; nó tập trung vào hành động.
[[/]]

[[3 viz]]
% id=dt
[[/]]

:::warn Mục tiêu là lời đặt hàng, không phải lời hứa
Con số bạn đặt vào chỉ là một điều kiện đầu vào. Khi nó vượt ra ngoài những gì có trong dữ liệu, mô hình phải ngoại suy và có thể không đạt được.

Với những bài toán cần ghép nhiều đoạn quỹ đạo lại, phương pháp dựa trên giá trị có thể hợp hơn, nếu trạng thái đủ thông tin và dữ liệu phủ đủ rộng. Dù vậy, đừng suy ra một mức trần cứng chỉ từ tên phương pháp.
:::

Bạn nên tự tính return-to-go một lần cho quen tay. Cộng dồn từ cuối ván ngược về đầu thì mỗi bước chỉ tốn một phép cộng.

[[5 code]]
.title Tính return-to-go từ chuỗi phần thưởng
.prompt Cho chuỗi phần thưởng theo từng bước, hãy tính $\hat{R}_t=\sum_{t^{\prime}\ge t} r_{t^{\prime}}$ ở mọi vị trí. Đây chính là token điều kiện của Decision Transformer. Trước khi chạy, thử đoán: dãy này tăng, giảm hay đi ngang ở những bước không có thưởng?
.explain Phần tử đầu tiên bằng tổng thưởng cả ván, ở đây là 6. Vì ví dụ này không có thưởng âm nên dãy không bao giờ tăng, và nó đi ngang ở bước có thưởng bằng 0. Nếu có thưởng âm thì dãy có thể tăng. Khi triển khai, ta khởi đầu bằng mục tiêu mong muốn rồi trừ dần phần thưởng nhận được sau mỗi bước.
[[/]]

## W4.1 | Một vị trí token, hai ý nghĩa

Bạn vừa cộng được return-to-go vì ván chơi đã xong. Trong dữ liệu huấn luyện, nó là tổng thưởng không chiết khấu của phần còn lại trong ván đã ghi, một con số ta biết chính xác. Khi đem mô hình ra dùng, tương lai chưa xảy ra, nên ở đúng vị trí đó ta đặt con số mình muốn đạt. Mô hình nhìn mục tiêu, lịch sử, trạng thái hiện tại và đưa ra hành động.

Con số ấy cũng dễ bị đọc nhầm thành giá trị $V(s)$ ở R2. $V(s)$ là trung bình trên mọi tương lai có thể xảy ra từ $s$, còn token mục tiêu chỉ là kết quả của một ván, hoặc một điều ta mong. Hành động tốt tới đâu còn tùy môi trường, dữ liệu có phủ tới tình huống này không, và mô hình khớp dữ liệu giỏi cỡ nào.

Vậy trước khi đặt mục tiêu, nên xem dữ liệu từng đạt những mức điểm nào. Ta thử với ba quỹ đạo nhỏ.

[[8 code]]
.title Return-to-go của ba quỹ đạo
.prompt Tính return-to-go ở mỗi bước cho ba quỹ đạo, rồi tìm return lớn nhất có trong dữ liệu. Nếu lúc triển khai bạn đặt mục tiêu bằng 10, bạn đang hỏi mô hình điều gì?
.explain Quỹ đạo đầu có tổng thưởng 6, cũng là mức cao nhất trong ba quỹ đạo. Mục tiêu 10 nằm ngoài mọi nhãn đã thấy, nên đó là một câu hỏi ngoại suy. Phép tính này chỉ cho ta biết như thế. Mô hình sau khi huấn luyện sẽ làm gì với mục tiêu 10 thì phải thử mới biết, và con số 6 không phải mức trần cho mọi Decision Transformer.
[[/]]

[[9 anim]]
% scene=rtg id=anim-wm-dt-1
.lens Xem tổng thưởng mong muốn đi vào chuỗi như một câu lệnh cho mô hình, rồi nhỏ dần sau mỗi phần thưởng nhận được. Ở bản 3D, bạn kéo thử mục tiêu lên cao hơn mức dữ liệu từng đạt.
[[/]]

[[10 conceptlab]]
% model=return_conditioning id=wm-dt-lab-1
.lens Chọn những mẫu có return cao nhất rồi đem hành động ấy ra chơi lại. Hãy so điểm lúc được chọn với điểm trung bình khi kết quả được rút thăm lại từ đầu.
[[/]]

## W4.2 | Một mạng, hai giai đoạn làm việc khác nhau

Vì ô mục tiêu đổi nghĩa, lúc huấn luyện và lúc triển khai cũng chạy theo hai quy trình, dù trọng số là một:

1. **Huấn luyện:** mô hình đoán hành động, dùng cross-entropy nếu hành động rời rạc, hoặc một loss phù hợp nếu hành động liên tục. Không có bootstrap, tức là mô hình không học theo chính ước lượng của nó, nhưng việc học vẫn có thể hỏng vì tối ưu kém, vì dữ liệu, hoặc vì mô hình nhìn thấy thứ không được phép nhìn.
2. **Triển khai:** đặt mục tiêu, chọn hành động, nhận phần thưởng thật, rồi cập nhật mục tiêu còn lại theo đúng đơn vị lúc huấn luyện. W4.9 sẽ tính cụ thể.

## W4.3 | Ba chỗ cách làm này dễ vấp

Bỏ được hàm giá trị nghe rất nhẹ nhõm. Nhưng hàm giá trị vốn làm vài việc cho ta, và khi nó đi rồi thì ba chỗ sau bị hở:

- **Mục tiêu ngoài dữ liệu (W4.14).** Khi mục tiêu vượt miền đã thấy, chưa có gì bảo đảm về điểm đạt được.
- **Ghép đoạn, tiếng Anh là stitching (W4.13).** Đoán hành động không kèm bước Bellman nào truyền giá trị của đoạn cuối tốt về các đoạn đầu. Phương pháp dựa trên giá trị có bước đó, nhưng cũng cần dữ liệu và ước lượng đủ tốt.
- **Kết quả ngẫu nhiên (W4.12).** Những ván điểm cao có thể chỉ là những ván gặp may, chứ chưa chắc hành động ở đó có giá trị kỳ vọng cao.

## W4.4 | Bạn đã gặp ý tưởng này ở LLM rồi

Đặt kết quả mong muốn vào đầu vào không phải chuyện riêng của trò chơi. Khi ta huấn luyện LLM với nhãn như "chất lượng cao" hoặc "suy nghĩ kỹ", rồi lúc dùng thì chọn nhãn mình thích, ta đang làm điều rất giống Decision Transformer. Lúc học, nhãn mô tả câu trả lời đã có. Lúc dùng, nó là một lời yêu cầu.

Vì thế ba chỗ hở ở trên cũng đi theo sang đây. Mô hình có thể tổng quát hóa tới những nhãn ít gặp, tùy biểu diễn nó học được, nhưng đổi nhãn không tự tạo ra năng lực mới. KC1 sẽ gặp lại đúng chuyện này với nhãn mức nỗ lực: đổi chữ "low" thành "max" có khi chỉ làm câu trả lời dài hơn, nên phải đo trên từng bài toán.

## W4.5 | Tự huấn luyện một Decision Transformer nhỏ

Muốn biết điểm có đi theo mục tiêu hay không, cách nhanh nhất là tự thử. Đoạn mã bên dưới tạo dữ liệu CartPole (giữ một cây gậy đứng thẳng trên xe, mỗi bước chỉ đẩy trái hoặc đẩy phải) với nhiều mức chơi giỏi dở khác nhau, rồi huấn luyện một Transformer nhỏ đoán hành động theo mục tiêu.

Khi xem kết quả, hãy đặt mỗi mục tiêu cạnh hai mốc: khoảng return có trong dữ liệu, và điểm tối đa mà CartPole cho phép. Khóa học chưa chạy đoạn mã này nên không có đường điểm mẫu để bạn so; W4.14 sẽ giúp bạn đọc kết quả của mình.

[[19 gpulab]]
.goal Huấn luyện một Transformer nhân quả trên chuỗi (mục tiêu, trạng thái, hành động), rồi kiểm tra xem điểm đạt được có đi theo mục tiêu đặt ra không, và tới đâu thì hết đi theo.
.expect Bạn nên ghi điểm thực đo cho từng mục tiêu, dùng nhiều seed đánh giá, và so với một mô hình bắt chước hành vi không có mục tiêu. CartPole-v1 dừng ở 500 bước nên mục tiêu 1.000 vượt trần của bài toán: điểm không quá 500 chưa cho biết gì về khả năng ngoại suy. Điểm cũng có thể không tăng đều theo mục tiêu. Đây là các điều cần để ý chứ chưa phải số đo, vì mã này chưa được chạy khi soạn bài.
.map
- W4.1 · Return-to-go :: Hàm `collect` cộng dồn phần thưởng từ cuối về đầu để có `rtg`, đúng định nghĩa $\hat{R}_t=\sum_{t'\ge t}r_{t'}$. Mỗi ván dùng một giá trị `skill` ngẫu nhiên nên dữ liệu có đủ mức giỏi dở.
- W4.1 · Chuỗi token :: Trong `DT.forward`, ba loại embedding được xếp xen kẽ thành chuỗi $(\hat{R}_1,s_1,a_1,\hat{R}_2,\dots)$ dài $3T$. Mặt nạ nhân quả `torch.triu` chỉ cho mỗi token nhìn về quá khứ, như bài F6.
- W4.2 · Huấn luyện :: Hành động $a_t$ được đoán tại token trạng thái $s_t$ (`h[:, 1::3]`), nên mô hình thấy mục tiêu và trạng thái nhưng không thấy chính $a_t$. Loss là cross-entropy, bỏ qua phần đệm bên phải. Không có Bellman, không có bootstrap.
- W4.2 · Suy luận :: Hàm `evaluate` đặt mục tiêu ở bước đầu, rồi sau mỗi bước trừ đi phần thưởng vừa nhận (`R[-1] - r`).
- W4.3 · Giới hạn :: Vòng lặp cuối thử các mục tiêu 30, 100, 250, 500 và 1.000 để bạn xem điểm đạt được thay đổi ra sao.
[[/]]

## W4.6 | Trajectory Transformer: cùng khung xương, khác công việc

Đọc thêm về hướng này, bạn sẽ gặp một cái tên rất giống: Trajectory Transformer. Nó cũng xếp quỹ đạo thành chuỗi token, nhưng mô hình hóa **cả** trạng thái, hành động lẫn phần thưởng, rồi dùng tìm kiếm trên chuỗi để lập kế hoạch. Decision Transformer thì chủ yếu chỉ đoán hành động.

Hễ có tìm kiếm trên chuỗi thì bài học của SD4 lại áp dụng: beam search tìm ra chuỗi mô hình cho xác suất cao, tức chuỗi *hay gặp*, và chuỗi ấy chưa chắc *nhiều thưởng*. Vì thế, khi mô tả một phương pháp tìm kiếm, hãy nói rõ nó chấm điểm các chuỗi ứng viên bằng gì.

## W4.7 | Vậy khi nào nên thử Decision Transformer?

Tới đây bạn có ba họ phương pháp trên bàn. Không có luật chung nào chọn thay bạn, nhưng có thể khoanh vùng như sau:

- **Decision Transformer đáng thử** khi bạn có sẵn dữ liệu với nhiều mức return và muốn huấn luyện kiểu có giám sát. Môi trường ít may rủi là một điểm cộng, vì khi ấy điểm cao hiếm khi do ăn may, song một mình điều đó chưa bảo đảm thành công.
- **Phương pháp dựa trên giá trị** như IQL hay CQL là những ứng viên khác. Hãy so trên chính bài toán của bạn, đừng mặc định chúng luôn tốt hơn.
- **Phương pháp lai** thêm hàm giá trị, mô hình môi trường hoặc tìm kiếm. Mục tiêu học, thông tin và lượng tính toán đều đã đổi, nên hãy báo cáo chúng như một công thức huấn luyện riêng.

## W4.8 | Biết nên làm gì khác với biết chuyện gì sẽ xảy ra

Bài này nằm trong chương về world model, nên có một chỗ phải nói cho rõ: Decision Transformer tự nó không phải world model. Một người lái xe giỏi có thể đánh lái rất đúng mà không vẽ ra được hình ảnh con đường ba giây sau, và mô hình này cũng vậy. Nó học $\pi(a_t\mid H_t,G_t)$, tức là phân phối của hành động. Nó không cần học $p(s_{t+1},r_t\mid H_t,a_t)$, tức là chuyện gì xảy ra sau hành động đó.

Vì vậy, một mạng chọn hành động tốt chưa cho ta trình mô phỏng để thử "nếu lúc ấy rẽ trái thì sao". Cùng một Transformer nhân quả có thể làm policy, làm mô hình môi trường, hoặc làm cả hai, tùy ta bắt nó dự đoán gì.

Trajectory Transformer có mô hình hóa trạng thái và phần thưởng. Nếu bạn dùng nó để so các tương lai khác nhau, hãy kiểm ba điều: dự đoán có thật sự phụ thuộc vào hành động không, phần thưởng được cộng thế nào, và các ràng buộc có được giữ không.

Phần ý tưởng tới đây là đủ, và nếu chỗ nào còn lạ thì [O9](lesson:orl-sequence-modeling) có bản giảng từ đầu. Từ mục sau, ta làm việc như người cài đặt: tính tay từng chỗ mà một dòng mã viết hơi lệch cũng đủ làm hỏng cả thí nghiệm.

## W4.9 | Cập nhật mục tiêu mà không nhầm đơn vị

Hai nghĩa của ô mục tiêu cần hai ký hiệu. Ta viết $G_t$ cho tổng thưởng còn lại đã thật sự xảy ra trong dữ liệu (chính là $\hat R_t$ ở đầu bài), và $\tilde G_t$, có dấu ngã, cho mục tiêu còn lại do người triển khai chọn. $G_t$ là sự thật về **một** ván, còn $\tilde G_t$ chỉ là mong muốn. Nếu cả tập dữ liệu có return bằng 0, việc đổi đầu vào thành 10 không mang lại chút thông tin nào về cách đạt 10.

Đặt mục tiêu xong, mỗi lần nhận thưởng thì phần còn muốn phải bớt đi đúng chừng ấy. Khi không chiết khấu:

$$\tilde G_{t+1}=\tilde G_t-r_t$$

Nhưng các bản cài đặt thường chia mục tiêu cho một hằng số $c$ để đầu vào không quá lớn, tức là dùng $g=\tilde G/c$. Khi ấy phần thưởng cũng phải chia cho $c$: $g_{t+1}=g_t-r_t/c$. Thử với $\tilde G=8$, $c=10$, $r=1$. Mục tiêu chuẩn hóa đang là $0{,}8$, bước sau phải là $0{,}8-0{,}1=0{,}7$. Quên chia, bạn được $0{,}8-1=-0{,}2$, một mục tiêu âm mà mô hình có thể chưa từng gặp, chỉ sau đúng một bước.

Nếu mục tiêu có chiết khấu, $G_t=r_t+\gamma G_{t+1}$ với $\gamma>0$, thì chuyển vế ta được $G_t-r_t=\gamma G_{t+1}$, rồi $G_{t+1}=(G_t-r_t)/\gamma$. Phải chia thêm cho $\gamma$ vì khi đã đi tới bước sau, mọi phần thưởng còn lại đều gần hơn một bước và bớt một lần chiết khấu. Dịch phần thưởng, cắt ngưỡng hay dùng thưởng trung bình còn lại đều kéo theo quy tắc riêng. Cách chắc ăn là viết lại định nghĩa lúc huấn luyện rồi suy ra phép cập nhật từ đó.

## W4.10 | Đọc dự đoán ở đâu để không lộ đáp án

Lỗi đơn vị làm policy chơi dở. Lỗi tiếp theo còn khó chịu hơn, vì nó làm loss đẹp hẳn lên. Xét sáu token $[G_0,s_0,a_0,G_1,s_1,a_1]$ và giả sử ta muốn đoán $a_1$. Chỗ đúng để đọc dự đoán là trạng thái ẩn tại token $s_1$. Với mặt nạ nhân quả, vị trí này nhìn được $G_0,s_0,a_0,G_1,s_1$ và không nhìn được $a_1$.

Bây giờ giả sử ai đó đọc trạng thái ẩn tại chính token $a_1$ rồi bắt nó đoán $a_1$. Mặt nạ tam giác vẫn còn nguyên, nhưng một token luôn được nhìn chính nó, mà embedding của nó chứa sẵn đáp án. Mô hình chỉ cần chép lại, còn khi triển khai thì không có gì để chép. Vì vậy, mỗi khi kiểm tra mặt nạ, hãy kiểm tra luôn vị trí đọc dự đoán.

:::slow Mặt nạ còn nguyên, sao đáp án vẫn lộ?
Thử với ba chữ "tôi", "ăn", "cơm". Mặt nạ nhân quả cho mỗi ô nhìn mọi ô bên trái và **chính nó**. Muốn đoán "cơm", GPT đọc ở ô "ăn", nơi chưa thấy chữ "cơm". Nếu lỡ đọc ở ô "cơm", mô hình chỉ việc nhắc lại chữ đang đứng đó. Mặt nạ không sai, ta đọc lệch một ô. N5.5 gọi đây là lỗi quên dịch nhãn. Trong Decision Transformer, ô "ăn" là $s_1$ và ô "cơm" là $a_1$.
:::

Còn vài chi tiết khác nên ghi rõ: mặt nạ cho phần đệm, mặt nạ cho loss, embedding thời gian, và cách cắt đoạn lịch sử. Nếu đệm bên phải và dùng mặt nạ nhân quả, các vị trí thật đứng trước phần đệm nên vốn không nhìn thấy nó; đệm bên trái thì khác, phải chặn riêng.

Cắt ngắn lịch sử cũng có thể làm mất một dấu hiệu cần cho bài toán quan sát không đầy đủ. Cuối cùng, các thống kê dùng để chuẩn hóa phải tính trên tập huấn luyện rồi dùng lại nguyên vẹn khi triển khai.

## W4.11 | Cách lấy mẫu cũng là một phần của mục tiêu học

Mã giống hệt nhau, dữ liệu giống hệt nhau, vậy mà hai người huấn luyện ra hai mô hình khác nhau. Một nguyên nhân ít ai để ý là cách bốc mẫu. Lấy hai ván, một ván dài 9 bước và một ván chỉ có 1 bước. Bốc đều theo **bước** thì bước nào cũng có cơ hội $1/10$. Bốc đều theo **ván** rồi mới bốc bước thì bước duy nhất của ván ngắn có cơ hội $1/2$, còn mỗi bước của ván dài chỉ có $\frac12\cdot\frac19=\frac1{18}$. SF3 đã gặp đúng chuyện này khi chọn giữa trung bình theo token và trung bình theo câu. Vị trí bắt đầu đoạn và độ dài ngữ cảnh cũng có tác động tương tự. Với mô hình dung lượng hữu hạn, trọng số khác có thể dẫn tới policy khác.

Loại loss cũng quyết định mô hình học cái gì. Với hành động liên tục và sai số bình phương, một mô hình đủ linh hoạt sẽ học **trung bình** có điều kiện. Bạn đã thấy hậu quả ở O2.7: nửa số người chơi rẽ trái, nửa rẽ phải để tránh vật cản, và trung bình của hai cách là đi thẳng vào nó.

Transformer không tự chữa được chuyện này. Ta cần một phân phối đầu ra giữ được cả hai lựa chọn, hoặc một ngữ cảnh giàu hơn để biết khi nào rẽ bên nào, rồi kiểm tra bằng cách cho policy chạy thật trong môi trường.

## W4.12 | Vé số: khi mô hình nhầm may mắn với giỏi

Đây là chỗ hở thứ ba ở W4.3, và ví dụ thì bạn đã gặp ở O9.4. Ta làm lại nó bằng cách đếm ván. Lựa chọn an toàn luôn trả $0{,}5$. Vé số trả 1 với xác suất $0{,}1$ và trả 0 với xác suất $0{,}9$. Người chơi trong dữ liệu chọn hai bên ngang nhau, nên trong 200 ván có khoảng 100 ván an toàn và 100 ván vé số, trong đó chừng 10 ván trúng.

Bây giờ ta đặt mục tiêu $G=1$ và lọc ra những ván đạt đúng 1. Còn lại 10 ván, và cả 10 đều là vé số, vì lựa chọn an toàn không bao giờ trả 1. Chín mươi ván vé số trắng tay đã rơi khỏi tầm mắt. Một mô hình bắt chước hoàn hảo vì thế sẽ chọn vé số. Đem ra chơi lại, vé số vẫn chỉ trúng một phần mười số lần, nên phần thưởng kỳ vọng là $0{,}1$, kém xa mức $0{,}5$ của lựa chọn an toàn.

Mô hình không học sai. Nó trả lời đúng câu hỏi "người thắng đã làm gì?", trong khi ta cần câu trả lời cho "làm gì thì hay thắng?". Tăng kích thước mô hình hoặc thu thêm dữ liệu theo đúng cách cũ không gỡ được chỗ lệch này, vì câu hỏi vẫn thế.

Đây là ví dụ một bước do bài tự đặt ra, nên đừng suy rằng Decision Transformer hỏng trong mọi môi trường ngẫu nhiên. Kết quả còn phụ thuộc vào mức ngẫu nhiên của môi trường, độ phủ dữ liệu, nhãn mục tiêu và sai số xấp xỉ.

Bạn thử đổi xác suất trúng lên $0{,}9$ xem: lúc này vé số lại là lựa chọn tốt hơn. Cách mô hình suy luận từ mục tiêu thì vẫn y nguyên, chỉ là lần này nó gặp may.

:::far Dán nhãn sau khi đã biết kết quả
HER ở R19 thay mục tiêu của một ván bằng nơi agent thật sự đã tới. Return-to-go cũng là một nhãn như thế: chơi xong mới biết được bao nhiêu điểm, rồi mới ghi con số ấy vào đầu ván. Hai cách chung cái hay, là ván nào cũng dạy được điều gì đó. Chúng cũng chung chỗ hỏng: cánh cửa chỉ mở 10% ở R19.5 chính là tấm vé số này. Trong môi trường tất định thì cả hai hết lo. Bạn thử nói vì sao.
:::

## W4.13 | Khi nào ghép được hai nửa quỹ đạo?

Tới chỗ hở thứ hai. Dữ liệu có hai ván. Ván một đi từ $A$ tới $B$ rồi thất bại. Ván hai đi từ $C$ tới $B$ rồi tới đích. Chưa ván nào đi từ $A$ tới đích, nhưng ta thấy ngay đường đi: từ $A$ tới $B$, rồi theo ván hai. Quy hoạch động làm được điều đó bằng cách truyền giá trị của đoạn từ $B$ tới đích ngược về $A$.

Phép ghép này dựa vào một giả định dễ bỏ qua: hai điểm $B$ phải thật sự là **cùng một trạng thái**. Nếu chúng chỉ giống nhau trên ảnh, còn vận tốc khác nhau hoặc chỉ một ván đang cầm chìa khóa, đoạn sau của ván hai không áp dụng được cho ván một. Q-learning trên dữ liệu có sẵn cũng cần điều này, cộng thêm dữ liệu đủ phủ, phần thưởng đúng và ước lượng ổn định.

Mô hình chuỗi có thể tổng quát hóa và ghép được trong một số bài toán, chỉ là mục tiêu học không *bắt buộc* nó làm vậy. Muốn kiểm tra, hãy bỏ các ván thành công trọn vẹn khỏi tập huấn luyện nhưng giữ lại các đoạn cần thiết. Sau đó so Decision Transformer với bắt chước hành vi, bắt chước hành vi trên các ván đã lọc, và một phương pháp dựa trên giá trị, tất cả trên cùng dữ liệu.

Nhớ ghi rõ mục tiêu return được chọn thế nào. Nếu bạn thử nhiều mục tiêu trên tập đánh giá rồi báo cáo mục tiêu tốt nhất, bạn vừa dò một siêu tham số trên chính tập kiểm tra.

## W4.14 | Muốn đo ngoại suy thì phải còn chỗ để vượt

Chỗ hở còn lại là mục tiêu vượt ra ngoài dữ liệu, và đoạn mã CartPole ở W4.5 có vẻ như đo được nó. CartPole-v1 cho 1 điểm mỗi bước và dừng ở 500 bước. Đặt mục tiêu 1.000 rồi thấy điểm không vượt 500, ta vẫn chưa biết gì về khả năng ngoại suy, vì chẳng mô hình nào vượt được 500.

Một thí nghiệm đàng hoàng cần bài toán mà điểm cao hơn mức tốt nhất trong dữ liệu là *có thể đạt được*. Hãy chốt dữ liệu và danh sách mục tiêu trước khi đánh giá, rồi dùng nhiều seed độc lập. Trong báo cáo, ghi phân phối điểm, tỉ lệ thất bại, mức độ điểm thay đổi theo mục tiêu, và lượng dữ liệu quanh từng mức mục tiêu. Đường điểm không nhất thiết phải tăng đều.

Đoạn mã của ta đơn giản hơn bài báo ở vài chỗ, chẳng hạn cách đánh số vị trí và cách lấy mẫu, nên đừng dùng nó để kết luận về bài báo. Bài tính dưới đây gom lại các con số bạn đã gặp.

[[45 code]]
.title W4 · Tính tay: đơn vị, tầm nhìn và vé số
.prompt Trước khi mở mã, hãy tự tìm bốn kết quả: return-to-go của chuỗi thưởng 1, 2, 3; mục tiêu chuẩn hóa sau một bước khi $\tilde G=8$, $c=10$, $r=1$; các token được nhìn khi đoán $a_1$; và phần thưởng kỳ vọng nếu luôn chọn vé số.
.explain Kết quả lần lượt là 6, 5, 3; rồi $0{,}7$; rồi năm token từ $G_0$ tới $s_1$; rồi $0{,}1$, so với $0{,}5$ của lựa chọn an toàn. Người chơi trong dữ liệu, vì chọn mỗi bên một nửa, được trung bình $0{,}3$: cao hơn cả mô hình bắt chước những ván thắng. Toàn bộ chỉ là số học trên ví dụ của bài, không có mô hình nào được huấn luyện.
[[/]]

[[46 summary]]
.items
- Decision Transformer chuẩn là một policy có điều kiện: nó đoán hành động, không đoán trạng thái hay phần thưởng kế tiếp.
- Return-to-go trong dữ liệu là chuyện đã xảy ra, còn mục tiêu lúc triển khai là điều ta mong muốn. Khi cập nhật mục tiêu, phải giữ đúng tỉ lệ chuẩn hóa và hệ số chiết khấu.
- Dự đoán $a_t$ phải được đọc tại token $s_t$. Đọc tại chính token $a_t$ thì đáp án bị lộ, dù mặt nạ nhân quả vẫn đúng.
- Chọn theo return cao có thể là chọn theo may mắn. Ghép đoạn và ngoại suy đều cần dữ liệu phủ đủ, trạng thái đủ thông tin và một thí nghiệm riêng.
- CartPole-v1 có trần 500 điểm, nên hãy tách trần của bài toán khỏi mức điểm tốt nhất trong dữ liệu trước khi nói về ngoại suy.
[[/]]

[[47 reflist]]
[[/]]

[[48 quiz]]
.qs
Q: Bạn đặt mục tiêu 1.000 trên CartPole-v1 và điểm không vượt quá 500. Có kết luận được rằng Decision Transformer không biết ngoại suy không?
A) Có, vì một mục tiêu không đạt được là đủ để thấy trần tổng quát hóa của mô hình.
B) Có, vì mạng không thể cho kết quả lớn hơn những gì có trong đầu vào.
C) Không, và ta nên bỏ qua trần 500 khi đánh giá.
*D) Không, vì bài toán dừng ở 500 điểm nên chẳng mô hình nào vượt được.
E: Muốn đo ngoại suy, ta cần một bài toán mà mức điểm cao hơn mức tốt nhất trong dữ liệu là có thể đạt được. Ở đây trần của bài toán đã chặn trước.

Q: So với Q-learning có bootstrap, Decision Transformer chuẩn tránh được điều gì?
A) Mọi nguy cơ để lộ nhãn trong lúc huấn luyện.
B) Nhu cầu có dữ liệu phủ đủ rộng.
*C) Cơ chế mất ổn định đến từ việc học theo chính ước lượng của mình.
D) Mọi dạng mất ổn định, nhờ kiến trúc Transformer.
E: Mục tiêu học của nó là đoán hành động, không có bước bootstrap Bellman. Tối ưu kém, lộ nhãn và dữ liệu lệch phân phối thì vẫn có thể xảy ra.

Q: Vé số trả 1 với xác suất $0{,}1$, lựa chọn an toàn luôn trả $0{,}5$. Đặt mục tiêu $G=1$, mô hình chọn vé số. Phần thưởng kỳ vọng khi triển khai là bao nhiêu?
A) Không xác định, vì đây là học có giám sát.
*B) $0{,}1$, vì chọn theo ván đã thắng không làm lần sau dễ thắng hơn.
C) 1, vì mục tiêu đặt vào là 1.
D) $0{,}5$, vì dữ liệu chọn hai bên ngang nhau.
E: Trong dữ liệu, mọi ván đạt 1 đều là vé số, nên mô hình học đúng dữ liệu. Nhưng khi chơi lại, kết quả được rút thăm lại từ đầu với xác suất trúng $0{,}1$.

Q: Decision Transformer chuẩn học phân phối nào?
*A) Phân phối của hành động, cho trước lịch sử và mục tiêu return.
B) Phân phối chuyển trạng thái chính xác của môi trường với mọi hành động.
C) Phân phối của trạng thái được dựng lại, không có loss trên hành động.
D) Giá trị chính xác của mỗi trạng thái, đọc từ token return.
E: Nó là một policy có điều kiện. Dự đoán trạng thái và phần thưởng kế tiếp là việc của mô hình môi trường, và Decision Transformer không bắt buộc phải học việc đó.

Q: Return-to-go ghi trong dữ liệu có phải là $V(s)$ không?
A) Phải, vì cả hai đều là một con số gắn với trạng thái.
B) Phải, vì phương pháp này không dùng critic.
C) Không, vì return-to-go chỉ là phần thưởng của bước hiện tại.
*D) Không, vì đó là tổng thưởng của riêng một ván đã xảy ra.
E: $V(s)$ là trung bình trên nhiều tương lai có thể. Return-to-go là kết quả của đúng một tương lai. Nó cũng khác mục tiêu ta đặt lúc triển khai, vốn chỉ là mong muốn.

Q: Vì sao khi thử khả năng ghép đoạn, ta phải xem trạng thái được biểu diễn ra sao?
A) Vì Q-learning ghép được mọi đoạn, bất kể dữ liệu phủ tới đâu.
B) Vì Transformer chắc chắn không ghép được các đoạn.
*C) Vì hai đoạn chỉ nối được khi điểm chung chứa đủ thông tin về tương lai.
D) Vì hai ảnh giống hệt nhau luôn dẫn tới cùng một tương lai.
E: Hai ảnh giống nhau có thể che hai tình huống khác nhau, ví dụ khác vận tốc hoặc khác chuyện có cầm chìa khóa hay không. Nối chúng lại sẽ cho một đường đi không có thật.

Q: Với chuỗi $[G_0,s_0,a_0,G_1,s_1,a_1]$ và mặt nạ nhân quả, vì sao nên đoán $a_1$ từ trạng thái ẩn tại $s_1$?
A) Vì làm vậy bảo đảm hành động tối ưu.
*B) Vì tại $s_1$ mô hình chưa nhìn thấy $a_1$ nên không chép được đáp án.
C) Vì tại $s_1$ mô hình không nhìn thấy phần lịch sử nào.
D) Vì tại $s_1$ mô hình không được nhìn $G_1$.
E: Vị trí $s_1$ nhìn được năm token từ $G_0$ tới $s_1$. Nếu đọc tại chính token $a_1$, embedding của nó đã chứa nhãn, và mặt nạ nhân quả không chặn một token nhìn chính nó.

Q: Mục tiêu $\tilde G=8$, hằng số chuẩn hóa là 10, phần thưởng vừa nhận $r=1$. Mục tiêu chuẩn hóa ở bước sau là bao nhiêu?
*A) $0{,}7$
B) $-0{,}2$
C) $7$
D) $0{,}8$
E: $(8-1)/10=0{,}7$. Lấy $0{,}8$ trừ thẳng cho 1 là trộn hai đơn vị: một bên đã chia cho 10, một bên thì chưa.

Q: Bốc đều một ván rồi bốc đều một bước trong ván ấy có giống bốc đều trên toàn bộ các bước không?
A) Giống, vì tổng dữ liệu không đổi.
B) Chỉ khác khi thuật toán có Bellman backup.
C) Khác, nên không phương pháp nào được bốc theo ván.
*D) Nói chung là khác, vì bước trong ván dài sẽ ít được chọn hơn.
E: Bốc theo ván cho mỗi ván trọng số bằng nhau, nên trọng số của từng bước tỉ lệ nghịch với độ dài ván. Hai cách chỉ trùng nhau khi mọi ván dài bằng nhau.

Q: Khi so Decision Transformer với Trajectory Transformer, điều gì cần nói rõ nhất?
A) Chuỗi có xác suất cao nhất luôn là chuỗi có phần thưởng cao nhất.
B) Cả hai phải dùng cùng một đầu ra return và cùng cách lập kế hoạch.
*C) Mỗi bên dự đoán thứ gì, học theo mục tiêu nào, và chấm điểm khi tìm kiếm ra sao.
D) Số tham số của hai mô hình, vì kiến trúc giống nhau.
E: Chung kiến trúc không có nghĩa là chung công việc. Một bên chủ yếu đoán hành động, một bên mô hình hóa cả quỹ đạo rồi tìm kiếm trên đó.
[[/]]
