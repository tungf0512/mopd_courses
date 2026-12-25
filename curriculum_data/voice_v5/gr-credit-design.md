@lesson gr-credit-design | GR2 | Credit Assignment trong GRPO: Từ Terminal Reward đến Giá trị tại Prefix
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.code.summary.reflist.quiz
@title
Bước nào trong lời giải đáng được khen?
@short
Chia công cho từng bước
@lede
Một lời giải dài ra đáp án đúng, và GRPO khen đều mọi token trong đó. Nhưng nếu ở giữa bài có một bước đi dở mà may mắn vẫn tới đích thì sao? Ta sẽ học cách đo giá trị của riêng một bước.
@studio
- Kể cho một bạn nghe vì sao một lời giải đúng vẫn có thể chứa bước đi kém hơn lựa chọn khác tại cùng chỗ rẽ. Dùng ví dụ A và B với $0{,}8$ và $0{,}2$.
- Đổi xác suất chọn A từ $0{,}5$ sang một số bạn thích. Tự tính lại $V$, hai advantage và gradient theo logit của A.
- Bạn được cấp một ngân sách nhỏ để kiểm tra các bước giữa chừng. Hãy thiết kế phép thử rẽ nhánh: chọn điểm dừng theo độ sâu thế nào, và giữ cố định những gì ở hai nhánh?
@body

[[0 meaning]]
.why Khen chê cả câu là cách đơn giản nhất, nhưng nó trộn bước hay với bước dở. Bài này cho bạn một câu hỏi rõ ràng để tách chúng ra: đứng tại cùng một chỗ, đổi đúng một hành động rồi để mô hình đi tiếp như thường, khả năng thành công thay đổi bao nhiêu?
.learn
- Tính $Q$, $V$ và advantage từ hai nhánh của cùng một đoạn đang viết dở.
- Thiết kế phép so rẽ nhánh và nói rõ phần đi tiếp do ai viết, theo luật nào.
- Phân biệt ba thứ hay bị gộp làm một: điểm từng bước, baseline, và phần thưởng định hình.
.pre R2 về $V$, $Q$ và advantage; R3 về policy gradient; R10 về critic và GAE; bài 2 về cách GRPO khen chê cả câu. A4 sẽ bàn tiếp chuyện chia công theo từng bước.
.next GR3 truy vết một lần cập nhật; RM6 thiết kế tín hiệu cho từng bước.
[[/]]

## GR2.1 | Từ điểm cuối bài tới một câu hỏi ở giữa bài

Khi GRPO chỉ chấm kết quả cuối, mọi token trong câu nhận cùng một hệ số. Gradient của chúng vẫn khác nhau vì xác suất và điều kiện cắt khác nhau, nhưng lời khen chê thì chung. [R3](lesson:rl-pg) đã nói về bài toán chia công này, và [A4](lesson:g6-credit) sẽ bàn tiếp. Hôm nay ta hỏi cụ thể hơn: dừng ở một chỗ trong lời giải, đổi riêng bước kế tiếp, còn lại giữ nguyên, thì xác suất ra đáp án đúng thay đổi bao nhiêu?

Câu hỏi ấy cần ba ký hiệu bạn đã gặp ở R2, nay áp cho một lời giải viết dở. Gọi $s$ là đoạn đã viết. $Q^\pi(s,a)$ là kết quả kỳ vọng nếu ta *ép* bước kế tiếp là $a$, rồi để policy $\pi$ viết nốt. $V^\pi(s)$ là kết quả kỳ vọng khi để $\pi$ tự chọn, tức trung bình của $Q$ theo xác suất chọn:

$$V^\pi(s)=\sum_a\pi(a\mid s)\,Q^\pi(s,a),\qquad A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)$$

Để ý rằng $Q$ mang theo cả phần đi sau. Đổi người viết tiếp, đổi bộ chấm, đổi ngân sách token hay đổi môi trường thì $Q$ của cùng một bước cũng đổi. Vì vậy điểm từng bước do một PRM (mô hình chấm từng bước) đưa ra chưa chắc là $Q$. "Bước này đúng về mặt toán học" và "đi bước này thì dễ tới đích" là hai câu khác nhau.

[[4 anim]]
% scene=credit id=anim-gr-credit-design-1
.lens Chọn "chỉ chấm cuối" rồi "chấm từng bước". Ở cách đầu, những bước đúng nào đang bị phạt oan?
[[/]]

[[5 conceptlab]]
% model=gae id=gr-credit-design-lab-1
.lens Đổi $\lambda$, rồi đổi việc ván đã kết thúc hay còn tiếp. Hãy đi ngược từ bước cuối về để giải thích vì sao advantage đầu tiên nhúc nhích.
[[/]]

## GR2.2 | Một nhóm hai câu có thể nói ngược sự thật

Tại một chỗ rẽ $s$, mô hình chọn A hoặc B với xác suất $1/2$. Đi theo A, nó giải đúng với xác suất $0{,}8$; theo B chỉ $0{,}2$. Đúng được 1 điểm. Vậy $Q(A)=0{,}8$, $Q(B)=0{,}2$, $V=0{,}5$, và hai advantage là $+0{,}3$ với $-0{,}3$. A rõ ràng tốt hơn. Nhưng giả sử hôm nay ta lấy đúng một câu qua A và một câu qua B, câu qua A lại trượt còn câu qua B gặp may. Trừ trung bình nhóm, A nhận $-0{,}5$, B nhận $+0{,}5$. Nhóm này dạy mô hình điều ngược lại.

Điều đó không có nghĩa GRPO sai. Từng nhóm riêng lẻ thì nhiễu, còn gom đủ nhiều nhóm thì A vẫn được khen nhiều hơn.

:::slow Một nhóm xui như vậy có hiếm không?
Xét những nhóm có một câu qua A và một câu qua B. A trượt mà B đúng: $0{,}2\times0{,}2=0{,}04$, khoảng 25 nhóm mới gặp một. A đúng mà B trượt: $0{,}8\times0{,}8=0{,}64$. Phần còn lại, $0{,}32$, hai câu cùng điểm nên không câu nào được đẩy. Lấy trung bình, câu qua A nhận $0{,}64\times0{,}5-0{,}04\times0{,}5=0{,}3$, đúng bằng advantage thật của A.
:::

Gradient cũng khớp như vậy. Gọi $z$ là logit của A và $p$ là xác suất chọn A. Kết quả kỳ vọng tại chỗ rẽ là $p\,Q(A)+(1-p)\,Q(B)$, mà đạo hàm của $p$ theo $z$ là $p(1-p)$, nên gradient tại $p=0{,}5$ là $p(1-p)(0{,}8-0{,}2)=0{,}15$. Giờ tính lại theo advantage. Đạo hàm log-xác suất theo $z$ là $1-p$ khi chọn A và $-p$ khi chọn B, nên trung bình là $0{,}5\times0{,}3\times0{,}5+0{,}5\times(-0{,}3)\times(-0{,}5)=0{,}15$.

Có hai cách đưa kết quả này vào huấn luyện. Cách thứ nhất lấy phần thưởng quan sát được $R$ rồi trừ $V(s)$: đúng về trung bình, miễn là hành động lấy từ policy, phần đi tiếp cũng vậy, và $V$ không phụ thuộc hành động đang xét. Cách thứ hai dùng thẳng $Q$ chính xác, bớt được phần nhiễu do may rủi ở đoạn sau. Trong thực tế ta không có $Q$ chính xác. Nếu thay bằng một $Q$ học được mà nó đoán lệch, gradient cũng lệch, nên hãy kiểm tra nó trên những đoạn dở dang chưa dùng để huấn luyện.

## GR2.3 | Rẽ nhánh để đo

Làm sao biết $0{,}8$ và $0{,}2$ khi không ai cho sẵn? Cách trực tiếp nhất là thử. Khôi phục đúng prompt và đoạn đã viết, ép bước kế tiếp là A, rồi cho mô hình viết nốt nhiều lần. Làm lại với B. Hai nhánh phải dùng cùng checkpoint, cách lấy mẫu, ngân sách, môi trường và bộ chấm. Tỉ lệ đúng của mỗi nhánh là một ước lượng Monte Carlo cho $Q$. Math-Shepherd, bạn sẽ gặp ở A4, cũng lấy nhãn cho từng bước bằng cách viết tiếp nhiều lần như thế.

Nếu mỗi nhánh viết 10 lần, A đúng 8 và B đúng 2, chênh lệch ước lượng là $0{,}6$. Sai số chuẩn, khi các lần viết độc lập, xấp xỉ $\sqrt{0{,}8\times0{,}2/10+0{,}2\times0{,}8/10}\approx0{,}179$. Con số ấy nói về *một* chỗ rẽ. Muốn nói về nhiều chỗ rẽ, bạn cần báo thêm chúng dao động ra sao và được chọn thế nào.

Có một đường tắt hấp dẫn nhưng sai: lục log có sẵn, gom các lời giải có A, các lời giải có B, rồi so tỉ lệ đúng. A và B trong log xuất hiện ở những chỗ khác nhau, có khi A hay được dùng ở bài dễ. Khi đó bạn đang đo độ khó của bài.

Với agent còn phải cẩn thận hơn: đoạn chữ giống hệt nhau mà trạng thái môi trường khác thì vẫn chưa phải cùng một chỗ. Kết quả công cụ trả về là thứ mô hình *đọc*, nên nó thuộc về điều kiện $s$. Nếu lỡ tính nó như một hành động trong mặt nạ, bạn sẽ cập nhật xác suất của những chữ mô hình không hề viết.

:::far Lục log cũ và nghịch lý Simpson
Ở [PB1.8](lesson:pb-events), mô hình B giỏi hơn A cả ở bài dễ lẫn bài khó mà tỉ lệ đúng chung vẫn thua, vì A được giao phần lớn bài dễ. Bước A trong log có thể hưởng lợi y như thế. Lục log là *nhìn* xem bước A hay đi cùng kết quả nào; rẽ nhánh là *ép* đi A rồi xem kết quả ra sao. Thử nghiệm A/B cũng ép như vậy: bốc thăm ai dùng bản nào, để hai nhóm chỉ khác nhau ở đúng thứ cần đo.
:::

## GR2.4 | Đo ở những chỗ rẽ nào?

Kết luận của bạn phụ thuộc nhiều vào chỗ bạn chọn để dừng. Nếu mọi đoạn đều có A và B hợp lệ, hãy tính chênh lệch ở từng đoạn rồi lấy trung bình trên một tập đoạn đã định trước. Nếu bạn quan tâm những chỗ mô hình thật sự hay đi qua, hãy lấy đoạn từ chính lời giải của nó và giữ tỉ lệ ghé thăm. Nếu chỉ chọn những đoạn mô hình phân vân (entropy cao), kết quả chỉ nói về nhóm đoạn đó.

Sau khi huấn luyện, cả cách viết tiếp lẫn những chỗ được ghé đều đổi. Vì thế nên có hai tập. Tập cố định cho biết từ cùng chỗ rẽ, policy mới đi tiếp khác cũ ra sao. Tập lấy mới cho biết giờ nó hay rẽ và hay dừng ở đâu.

Với agent, đừng đổi hành động rồi dán lại nguyên phần sau của log cũ. Hủy một lệnh gọi công cụ là môi trường đã khác, các câu trả lời phía sau không còn đúng nữa. Hãy gọi lại môi trường rồi cho mô hình đi tiếp từ đó. Nếu có trạng thái ẩn hoặc phản hồi không phát lại được, hãy ghi rõ kết quả chỉ đúng trên một bản chụp của môi trường. Làm vậy đắt hơn đọc log, nhưng nó trả lời đúng câu bạn hỏi.

## GR2.5 | Ba thứ trông giống nhau: baseline, giá trị và phần thưởng thêm

Khi đã có $V$, $Q$ và điểm từng bước trong tay, rất dễ cắm nhầm chỗ. $V(s)$ có trước khi chọn hành động, nên trừ nó đi vẫn giữ nguyên gradient về trung bình, theo các điều kiện ở R3. $Q(s,a)$ thì có thể thay cho $R$ làm đích. Nhưng nếu đem $Q$ làm mốc rồi lấy $R-Q$, tín hiệu học biến mất: $Q(s,a)$ chính là trung bình của $R$ khi đã đi bước $a$, nên phần còn lại có trung bình bằng 0 với mọi hành động.

Cộng điểm thưởng cho từng bước lại là chuyện khác: nói chung nó đổi luôn mục tiêu. Dạng $F=\gamma\Phi(s')-\Phi(s)$, với $\Phi$ là một hàm chấm điểm cho trạng thái, là trường hợp đặc biệt, vì khi cộng dọc đường đi có chiết khấu, các số hạng giữa khử nhau. Muốn thứ tự các policy được giữ, bạn còn phải xử lý đúng $\Phi$ ở trạng thái cuối và phân phối trạng thái đầu. Đọc [R13](lesson:rl-shaping) trước khi thêm bất kỳ khoản thưởng nào với lý do "để bớt nhiễu".

Thử một ví dụ cho thấy hậu quả. PRM thích lối viết gọn của B, chấm bước B $0{,}9$ và bước A $0{,}6$. Trong khi đó $Q(A)=0{,}8$ và $Q(B)=0{,}2$. Hai thước đo xếp hạng ngược nhau, vì một bên chấm bước đi, một bên chấm khả năng tới đích. Cộng điểm bước vào phần thưởng là bạn đang kéo mô hình về phía B. Có thể bạn thật sự muốn cả hai, nhưng khi đó hãy đo cả hai rồi mới chọn trọng số.

Phép thử rẽ nhánh tốn kém nên hãy dùng nó như một dụng cụ chẩn đoán trên tập nhỏ: so dấu của giá trị học được, điểm từng bước và kết quả thật. Chọn đoạn theo các nhóm đã định trước như độ sâu, entropy hay câu bị cắt, đừng chỉ lấy những lời giải đã đúng. Khi PRM chấm B cao mà nhánh B toàn trượt, hãy đi tìm nguyên nhân: bước ấy có thật sự hợp lệ không, mô hình có yếu ở đoạn sau không, bộ chấm có lỗi không, ngân sách có quá ngắn không. Biết nguyên nhân rồi hẵng chọn cách cập nhật.

[[19 code]]
.title GR2 · Đo giá trị của một chỗ rẽ
.prompt Tính tay $V$, hai advantage và gradient cho ví dụ A/B, rồi tính chênh lệch và sai số chuẩn khi mỗi nhánh viết 10 lần. Sau đó đổi xác suất chọn A thành $0{,}9$. Advantage của A nhỏ đi hay lớn lên, và vì sao?
.explain Mã cho $V=0{,}5$, advantage $\pm0{,}3$, gradient $0{,}15$, chênh lệch $0{,}6$ với sai số chuẩn khoảng $0{,}179$. Dòng cuối ghi lại nhóm xui xẻo $(-0{,}5;\,+0{,}5)$ để bạn đặt cạnh advantage thật. Sai số ở đây là công thức đơn giản cho hai tỉ lệ độc lập; với 10 lần thử, đừng coi nó là khoảng tin cậy chính xác.
[[/]]

[[20 summary]]
.items
- $Q$ của một bước bao gồm cả phần đi sau nó. Đổi người viết tiếp hay môi trường thì $Q$ cũng đổi.
- Kết quả của một nhóm nhỏ có thể trái dấu với advantage thật, vì phần sau còn nhiều may rủi.
- $V$ dùng làm mốc, $Q$ dùng làm đích, điểm từng bước là một mục tiêu khác, còn phép thử rẽ nhánh dùng để kiểm tra. Đừng thay thứ này bằng thứ kia.
[[/]]

[[21 reflist]]
[[/]]

[[22 quiz]]
.qs
Q: Tại một chỗ rẽ, mô hình chọn A và B với xác suất bằng nhau, $Q(A)=0{,}8$ và $Q(B)=0{,}2$. Advantage của bước A là bao nhiêu?
A) $0{,}8$
*B) $0{,}3$
C) $0{,}6$
D) $0{,}15$
>A) Đó là $Q(A)$, kết quả kỳ vọng khi ép đi A. Advantage còn phải trừ đi mức trung bình $V$ tại chỗ rẽ.
>C) Bạn đã lấy $Q(A)-Q(B)$, chênh lệch giữa hai nhánh. Advantage so A với mức trung bình $V=0{,}5$, không so với B.
>D) Đó là gradient theo logit của A, $p(1-p)(0{,}8-0{,}2)$. Đề hỏi advantage, chưa nhân với xác suất.
E: $V=0{,}5\times0{,}8+0{,}5\times0{,}2=0{,}5$, nên advantage của A là $0{,}8-0{,}5=0{,}3$. Số $0{,}6$ là chênh lệch giữa hai nhánh, gấp đôi advantage vì mức trung bình nằm đúng giữa.
S: GR2.1

Q: Vẫn chỗ rẽ ấy. Trong một nhóm hai câu, câu qua A trượt còn câu qua B đúng. Điểm đã trừ trung bình nhóm có thể trái dấu với advantage thật không?
*A) Có, vì phần viết tiếp sau mỗi bước vẫn còn may rủi
B) Có, nhưng chỉ khi xác suất chọn A khác $1/2$
C) Không, vì trừ trung bình nhóm giữ thứ tự của A và B
D) Không, vì chia cho độ lệch chuẩn sẽ sửa lại dấu
>B) Ví dụ trong bài có đúng $p=1/2$ mà dấu vẫn ngược. Dấu ngược đến từ kết quả của đoạn viết tiếp, không từ xác suất chọn.
>C) Trừ trung bình nhóm giữ thứ tự của điểm quan sát được, không phải của $Q$. Hôm nay A trượt nên điểm của A thấp hơn.
>D) Chia cho một số dương không đổi dấu. A vẫn nhận số âm, B vẫn nhận số dương.
E: Mỗi nhánh mới được thử một lần. A đúng 80% số lần thì vẫn trượt 20%, và nhóm này gặp đúng lần đó: A nhận $-0{,}5$, B nhận $+0{,}5$. Gom đủ nhiều nhóm thì trung bình mới nghiêng về A.
S: GR2.2

Q: Giữ nguyên đoạn đã viết và bước A, nhưng thay policy viết phần còn lại bằng một checkpoint khác. $Q(A)$ sẽ thế nào?
A) Giữ nguyên, vì bước A và đoạn trước nó không đổi
B) Giữ nguyên, chỉ có $V$ tại chỗ rẽ là thay đổi
*C) Có thể đổi, vì $Q$ tính cả phần đi tiếp sau A
D) Bằng điểm PRM chấm cho bước A, vốn không đổi
>A) $Q$ không chỉ chấm bước A. Nó là kết quả kỳ vọng khi ép A rồi để policy viết nốt, nên người viết nốt đổi thì kết quả có thể đổi.
>B) $V$ là trung bình các $Q$ theo xác suất chọn. Nếu $V$ đổi trong khi xác suất chọn giữ nguyên, thì chính các $Q$ đã đổi.
>D) PRM chấm bước A có đúng không, còn $Q$ hỏi đi bước A thì có tới đích không. Hai câu hỏi ấy cho hai con số khác nhau.
E: $Q(A)$ là kết quả kỳ vọng của bước A cộng với cách đi tiếp. Một mô hình viết tiếp giỏi hơn có thể cứu một bước A tầm thường, một mô hình yếu hơn có thể làm hỏng một bước A tốt.
S: GR2.1

Q: Agent gọi một công cụ, nhận về một đoạn kết quả, rồi viết tiếp. Khi tính gradient của actor, đoạn kết quả ấy nên được xử lý thế nào?
A) Tính log-xác suất như mọi token khác trong câu
B) Xóa khỏi lịch sử để mô hình không học theo nó
C) Dùng làm phần thưởng cho bước gọi công cụ đó
*D) Giữ trong lịch sử, nhưng che khỏi log-xác suất
>A) Mô hình không viết ra những chữ đó. Tính log-xác suất của chúng là cập nhật xác suất của chữ mà policy không hề chọn.
>B) Bước sau của mô hình dựa vào kết quả ấy. Xóa đi thì đoạn $s$ không còn là thứ mô hình đã thật sự đọc.
>C) Kết quả công cụ là thứ mô hình đọc, không phải điểm. Phần thưởng vẫn do bộ chấm cho, ở cuối hoặc ở từng bước.
E: Kết quả công cụ thuộc về điều kiện $s$: mô hình cần đọc nó để chọn bước sau, nên phải giữ. Nhưng mô hình không viết ra những chữ đó, nên không có xác suất nào để khen hay chê.
S: GR2.3
[[/]]
