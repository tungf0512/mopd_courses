@lesson kd-capacity | KD5 | Giới hạn Distillation: Student Capacity, Projection & Bằng chứng Transfer
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.summary.reflist.h3.p.p.h3.p.p.h3.p.p.quiz
@title
Khi student học hết sức mà vẫn không giống teacher
@short
Giới hạn của student
@lede
Teacher chấm chuẩn, dữ liệu nhiều, optimizer chạy tốt, vậy mà loss dừng ở một mức rồi không xuống nữa. Có khi student không thể xuống thấp hơn. Bài này giúp bạn nhận ra giới hạn đó và phân biệt nó với những lỗi có thể sửa.
@studio
- Một bạn thấy loss distillation đứng yên và kết luận ngay: "student quá nhỏ". Dùng ví dụ ba hành động và một ví dụ về dữ liệu thiếu để giải thích cho bạn ấy ít nhất ba nguyên nhân khác nhau.
- Tự suy lại $p_F$ và $p_R$ từ đạo hàm. Sau đó chọn hai cách đo (ví dụ lấy mẫu một lần và greedy) làm cho hai nghiệm này được đánh giá khác nhau.
- Bạn vừa gộp ba teacher vào một student. Hãy vẽ bảng đánh giá: cần so với những ai, đo trên những mảng nào, kiểm tra kỹ năng cũ ra sao và ghi những chi phí gì?
@body

[[0 meaning]]
.why Loss cao có thể vì student không đủ khả năng biểu diễn, vì dữ liệu chưa tới những chỗ cần học, hoặc vì optimizer chưa làm xong việc. Ba bệnh này cần ba cách chữa khác nhau. Và ngay cả khi loss thấp, bạn vẫn phải đo xem kỹ năng có thật sự được truyền sang hay không.
.learn
- Giải một họ student bị ràng buộc và tính nghiệm tốt nhất theo từng chiều KL.
- Phân biệt lỗi do biểu diễn, do dữ liệu và do tối ưu, mà không ép chúng thành ba con số cộng lại.
- Giải thích vì sao thêm nhiều teacher chưa chắc giữ được mọi kỹ năng của từng teacher.
- Thiết kế đánh giá tách riêng bốn chuyện: khớp teacher, cách decode, chất lượng nhiệm vụ và công của từng teacher.
.pre KD1–KD3 về phân phối, gradient và trộn teacher; B3 về khái quát hóa. MR8 và MR9 sẽ giúp thiết kế đánh giá.
.next Bài 3 (OPD) ghép các mảnh của KD1–KD5 thành một vòng học. MR3–MR5 đi vào ngân sách, độ tin cậy của teacher và xung đột cập nhật; MR8–MR10 vào giữ kỹ năng cũ, đánh giá và dựng dự án. OV5 biến câu "thầy giỏi chưa chắc dạy hay" thành một phép đo.
[[/]]

## KD5.1 | Loss thấp, kiến thức đã sang chưa?

Distillation là đi tìm, trong tất cả các student có thể có, mô hình nào hợp nhất với tín hiệu của teacher. Mấy chữ "các student có thể có" rất đáng để ý. Một mạng nhỏ chỉ vẽ được một số hình dạng phân phối. Nếu hình của teacher nằm ngoài tập đó, điểm số chính xác, optimizer tốt và ngân sách lớn cũng không giúp student khớp hoàn toàn.

Chiều ngược lại cũng xảy ra. Hai mô hình có KL rất nhỏ vẫn có thể khác nhau ở một hành động hiếm mà quan trọng, chẳng hạn có xóa file hay không. Loss trung bình gần như không nhìn thấy nó, còn người dùng thì thấy ngay.

Với OPD còn thêm một chuyện: dữ liệu phụ thuộc vào nơi student đã đi. Nếu một lỗi ở đầu câu khiến student luôn né những trạng thái cần học, teacher sẽ chẳng có dịp dạy ở đó, và đường loss cũng không báo cho bạn biết chỗ ấy đang bị bỏ trống.

Khi loss kẹt, người ta dễ với tay đổi chiều KL trước tiên. GKD, một phương pháp OPD bạn sẽ gặp lại ở bài 3, có bàn chuyện chọn divergence khi student không đủ sức biểu diễn, và không đưa ra lựa chọn nào tốt nhất cho mọi mô hình, mọi nhiệm vụ. ([MR1](lesson:mr1) và [MR2](lesson:mr2) để bạn đối chiếu thêm.) Vì vậy ta tách riêng từng nguyên nhân đã, bắt đầu với nguyên nhân dễ thấy nhất: không vẽ được.

[[4 anim]]
% scene=klfit id=anim-kd-capacity-1
.lens Một quả đồi không thể khớp hai đỉnh. Đổi chiều KL và xem nó chịu hy sinh phần nào.
[[/]]

[[5 conceptlab]]
% model=lowrank id=kd-capacity-lab-1
.lens Ở đây ta ép một ma trận xuống rank thấp hơn. Trước khi kéo thanh rank, hãy đoán phần sai số còn lại: nó đến từ những giá trị kỳ dị bị bỏ đi, và có thêm dữ liệu cũng không lấy lại được.
[[/]]

## KD5.2 | Một student chỉ biết chia đều

Ta dựng một ví dụ nhỏ tới mức có thể giải bằng tay. Có ba hành động A, B, C, và teacher cho $q=[0{,}8;\,0{,}1;\,0{,}1]$. Student thì bị buộc chỉ có một núm vặn $u$, với $0<u<1$:

$$p(u)=\left[\tfrac u2;\ \tfrac u2;\ 1-u\right]$$

Nhìn vào là thấy vấn đề. Student luôn cho A và B cùng một xác suất, còn teacher cho A gấp tám lần B. Dù có một tỉ mẫu dữ liệu, student vẫn không khớp được. Dĩ nhiên LLM thật không bị ràng buộc kiểu này, đây chỉ là mô hình đồ chơi để bạn nhìn thấy cái sàn mà loss không thể chui xuống dưới.

Sàn ấy nằm ở đâu? Bắt đầu với forward KL $\mathrm{KL}(q\,\|\,p)$, chiều lấy trung bình theo teacher mà KD1 đã dùng. Như ở KD1, chỉ phần cross-entropy phụ thuộc student: mỗi hành động góp xác suất teacher nhân với $-\log$ xác suất student. A và B cùng có xác suất student là $u/2$, nên hai số hạng gộp lại, $0{,}8+0{,}1=0{,}9$:

$$-0{,}9\log\frac u2-0{,}1\log(1-u)$$

Lấy đạo hàm được $-0{,}9/u+0{,}1/(1-u)$. Cho nó bằng 0 thì $u=0{,}9$, nên nghiệm là $p_F=[0{,}45;\,0{,}45;\,0{,}1]$. Đạo hàm bậc hai dương trên cả miền, vì vậy đây là cực tiểu duy nhất. Thay ngược vào định nghĩa, forward KL tại đó còn khoảng $0{,}310$ nat. Đấy là sàn.

Đọc kết quả một chút: student giữ đúng tổng $0{,}9$ cho hai hành động A, B rồi chia đều, vì nó không biết làm gì khác. Đây là student **tốt nhất có thể** của họ này, mà tỉ lệ giữa A và B vẫn sai. Nếu chỉ nhìn đường loss đứng yên ở $0{,}310$, bạn rất dễ trách nhầm optimizer.

:::far Cái sàn là một đoạn vuông góc
Ở [LA2](lesson:la-projection), khi $b$ nằm ngoài không gian cột, least squares dừng ở hình chiếu của $b$ và phần dư không bao giờ về 0. Ở đây teacher là $b$, họ student là mặt phẳng, $p_F$ là chân đường vuông góc. Định lý Pythagore cho KL ở [IT11](lesson:it-geometry) đúng cho họ này: forward KL của mọi student $p(u)$ bằng $0{,}310$ cộng $\mathrm{KL}(p_F\,\|\,p(u))$. Khoản đầu do student không vẽ được, khoản sau do chưa tối ưu xong.
:::

## KD5.3 | Đổi chiều KL, student hy sinh thứ khác

Vẫn student ấy, vẫn teacher ấy, giờ ta dùng reverse KL $\mathrm{KL}(p\,\|\,q)$, tức để student cho trọng số. A góp $\frac u2\log\frac{u/2}{0{,}8}$, B góp $\frac u2\log\frac{u/2}{0{,}1}$. Cộng hai log lại thì hai mẫu số nhân với nhau, và một nửa đứng trước biến tích ấy thành căn:

$$L(u)=u\log\frac{u}{2\sqrt{0{,}8\times0{,}1}}+(1-u)\log\frac{1-u}{0{,}1}$$

Đạo hàm theo $u$ là hiệu của hai log này, vì hai hằng số $+1$ và $-1$ triệt nhau. Hiệu bằng 0 khi hai phân số bằng nhau, tức $\dfrac{u}{1-u}=\dfrac{2\sqrt{0{,}08}}{0{,}1}$, cho $u\approx0{,}8498$. Đặt hai nghiệm cạnh nhau:

[[11 formula]]
% công thức (giữ nguyên): p_F=(0.45,0.45,0.10),\qquad p_R\approx(0.4249,0.4249,0.1502)
.cap Nghiệm tốt nhất theo forward KL và theo reverse KL, của cùng một student và cùng một teacher.
[[/]]

Forward giữ đúng tổng của A và B. Reverse thì rút bớt một phần sang C, vì đặt nhiều xác suất vào B, nơi teacher chỉ cho $0{,}1$, bị phạt nặng. Bạn đã gặp cặp này ở [KD3](lesson:kd-mixtures): trộn hai teacher bằng forward KL ra trung bình cộng, bằng reverse KL ra trung bình nhân. Ở đây thứ bị trộn là hai con số $0{,}8$ và $0{,}1$ mà student buộc phải cho bằng nhau. Forward lấy trung bình cộng của chúng, đúng bằng $0{,}45$. Reverse lấy trung bình nhân, $\sqrt{0{,}08}\approx0{,}283$, rồi chuẩn hóa lại với C.

Bạn có thể đã nghe câu "forward khớp trung bình, reverse chọn một đỉnh". Câu đó giúp hình dung, nhưng ở đây không có đỉnh nào bị bỏ cả. Muốn biết chắc, cứ giải bài toán cụ thể.

Bây giờ giả sử đáp án đúng của nhiệm vụ là C, và ta đo xác suất trả lời đúng khi lấy mẫu một lần. Teacher đạt $0{,}1$. Student $p_R$ đạt khoảng $0{,}1502$, cao hơn cả thầy! Nó không giỏi hơn theo nghĩa rộng, nó chỉ tình cờ nghiêng về phía đáp án. Nhưng một ví dụ như vậy đủ để bác bỏ câu "student không bao giờ vượt được teacher ở bất kỳ chỉ số nào".

Đổi sang greedy, tức luôn chọn hành động có xác suất cao nhất, thì A và B vẫn trên C, và lợi thế kia biến mất. Vì vậy khi báo cáo, hãy ghi riêng ba thứ: mục tiêu khớp phân phối, cách decode, và chỉ số của nhiệm vụ.

## KD5.4 | Loss đứng yên: hỏi ba câu

Trong ví dụ vừa rồi ta biết chắc thủ phạm, vì chính ta đã trói tay student. Ngoài đời không ai cho bạn biết trước. Khi loss không xuống nữa, có ba câu nên hỏi lần lượt.

1. **Có vẽ được không?** Student tốt nhất trong họ còn cách teacher bao xa? Đây là sai số biểu diễn, như ví dụ vừa rồi.
2. **Có đủ dữ liệu không?** Loss tính từ số mẫu hữu hạn, hoặc từ một API chỉ trả một phần điểm, có đại diện cho mục tiêu thật không?
3. **Đã tối ưu xong chưa?** Với đúng dữ liệu đang có, optimizer đã tìm được nghiệm tốt chưa?

Hai câu đầu có họ hàng với bias và variance ở [B3](lesson:b-general): một bên là lệch vì mô hình quá đơn giản, một bên là bấp bênh vì chỉ có chừng ấy dữ liệu. Câu thứ ba thì phép phân rã ở B3 không tách riêng, vì nó nói về việc huấn luyện đã xong hay chưa.

Thêm dữ liệu không gỡ được ràng buộc biểu diễn. Đổi optimizer không tạo ra những nhãn teacher còn thiếu. Ba nguồn lỗi này còn có thể ảnh hưởng lẫn nhau, nên đừng cố tách chúng thành ba con số không âm cộng lại, trừ khi bạn có một phép phân rã được chứng minh hẳn hoi, như phép tách hai khoản trong ví dụ ba hành động.

Cách làm thực tế là đổi từng thứ một: tăng cỡ student mà giữ dữ liệu, rồi tăng độ phủ dữ liệu mà giữ kiến trúc, rồi mới thử optimizer và cách lấy trung bình loss. Với LLM thật, mỗi thay đổi còn kéo theo lượng tính toán, nên hãy ghi luôn ngân sách.

Đường loss cho gợi ý nhưng hiếm khi cho câu trả lời. Loss train giảm mà validation vẫn cao thì nghi dữ liệu và khái quát hóa. Cả hai cùng đứng thì sao? Có thể là do sức chứa, nhưng tối ưu kém hay các mục tiêu mâu thuẫn nhau cũng tạo ra đúng hình ảnh ấy.

## KD5.5 | Nhiều thầy giỏi có dạy được mọi thứ không?

Tới giờ mới có một thầy. MOPD ghép nhiều teacher chuyên môn để dạy một student, và người ta dễ tin rằng student sẽ gom được hết. Hãy thử với hai prompt. Prompt thứ nhất cần $[0{,}9;\,0{,}1]$, prompt thứ hai cần $[0{,}1;\,0{,}9]$. Nếu student vì lý do nào đó không phân biệt được hai prompt, nó chỉ có một phân phối cho cả hai, và không thể vừa lòng cả hai thầy. Nếu student phân biệt được, mâu thuẫn biến mất hoàn toàn.

Vậy điều quyết định là student có **đủ thông tin và đủ linh hoạt** để trả lời khác nhau hay không. Ví dụ này chưa cho phép kết luận rằng chuyên gia toán và chuyên gia code luôn xung đột trong mọi transformer.

Khi gặp trường hợp thật, hãy xem nó thuộc loại nào. Nếu nhiều teacher cho mục tiêu khác nhau tại đúng cùng một tiền tố, lấy trung bình loss sẽ cho một mục tiêu dung hòa, như [KD3](lesson:kd-mixtures) đã suy. Nếu mỗi teacher lo một mảng riêng, câu hỏi chuyển sang chuyện chia sẻ biểu diễn, trọng số và các bước cập nhật kéo nhau.

[MR3](lesson:mr3) xử lý ngân sách, [MR4](lesson:mr4) xử lý độ tin cậy của teacher, [MR5](lesson:mr5) xử lý xung đột cập nhật. Còn router, tức bộ phận chọn teacher cho từng đề, thì thử riêng được: cho nó chọn hoàn hảo rồi xem student có khá lên không. Nếu student vẫn kém, bạn mới loại được một nghi phạm, những giới hạn khác vẫn còn đó.

## KD5.6 | Thầy giỏi chưa chắc dạy hay

Ta thường chọn teacher theo điểm benchmark. Nhưng để dạy được, teacher còn phải cho xác suất hữu ích ngay trên những đoạn **student viết**, mà các đoạn ấy có thể vụng về và lạ lẫm với nó. Teacher cũng phải truy cập được, định dạng phải hợp, và chi phí mỗi lần hỏi phải chịu nổi.

Độ tự tin của teacher cũng khó đọc. Xác suất cao có thể vì nó đúng, vì nó tự tin quá mức, hoặc đơn giản vì student viết khác phong cách. Teacher làm loss giảm nhanh nhất cũng chưa chắc là teacher để lại nhiều kỹ năng nhất về sau. Khi ai đó nói "teacher này mạnh hơn", hãy hỏi: theo chỉ số nào, trên dữ liệu nào?

Còn khi student vượt một teacher ở một chỉ số nào đó, công thuộc về ai? Có thể nhờ cách decode, nhờ dữ liệu gốc của student, nhờ teacher khác, hay nhờ phần thưởng cộng thêm. Muốn quy công cho teacher mới, bạn cần bỏ thử teacher đó ra, cần một bản đối chứng huấn luyện tiếp với cùng lượng tính toán, và cần một tập đánh giá không dính tới việc chọn teacher.

Đặc biệt, nếu bạn chọn teacher tốt nhất cho từng câu bằng cách nhìn đáp án của đề kiểm tra, con số thu được chỉ là mức trần để tham khảo. Router lúc triển khai làm gì có đáp án.

## KD5.7 | Từ ví dụ ba hành động tới một bảng đánh giá

Lab dưới đây giải hai nghiệm $p_F$ và $p_R$, in phân phối và xác suất đúng của nhiệm vụ. Nó không huấn luyện mạng nơ-ron nào, và kết quả của nó không nói chiều KL nào tốt hơn nói chung. Bài tập là đổi mục tiêu của teacher hoặc đổi ràng buộc, tự suy nghiệm, rồi tìm một chỉ số làm hai nghiệm đổi thứ hạng.

Sau đó hãy viết bảng đánh giá cho một dự án distillation thật. Bảng nên có: từng teacher riêng lẻ, một bản đối chứng dùng router hoặc ensemble với đúng những thông tin được phép có lúc triển khai, student trước và sau huấn luyện, điểm từng mảng, mức giữ kỹ năng cũ, và chi phí. [MR8](lesson:mr8), [MR9](lesson:mr9) và [MR10](lesson:mr10) dẫn bạn đi tiếp quy trình này. Khi viết báo cáo, hãy để "student đã khớp teacher tới đâu" và "kỹ năng nào đã được truyền" ở hai cột khác nhau.

[[24 code]]
.title KD5 · Hai nghiệm tốt nhất của một student bị trói tay
.prompt Với $q=[0{,}8;\,0{,}1;\,0{,}1]$ và student $p(u)=[u/2;\,u/2;\,1-u]$, hãy tự tính $p_F$ và $p_R$ trước khi mở lời giải. Rồi đoán: nếu C là đáp án đúng, nghiệm nào có xác suất đúng cao hơn khi lấy mẫu, và greedy có chọn C không? Cuối cùng đổi $q$ và xem dự đoán nào còn đúng.
.explain Nghiệm forward chia đều trung bình cộng của hai xác suất đầu, còn nghiệm reverse dùng trung bình nhân rồi chuẩn hóa lại, nên C được phần lớn hơn. Cả hai KL đều lớn hơn 0 dù mục tiêu được cho chính xác, đó chính là sàn do họ student tạo ra. Mã chỉ làm số học trên ba hành động.
[[/]]

[[25 summary]]
.items
- Một họ student có thể có sàn loss lớn hơn 0, dù mục tiêu chính xác và optimizer lý tưởng.
- Chiều KL, chỉ số nhiệm vụ và cách decode có thể xếp hạng cùng các student theo những thứ tự khác nhau.
- Khi gộp nhiều teacher, cần đối chứng riêng cho router, sức chứa, ngân sách, xung đột giữa các mảng và kỹ năng cũ.
[[/]]

[[26 reflist]]
[[/]]

## KD5.8 | Student to mấy cũng chịu, vì thiếu thông tin

Có một loại sàn mà làm student to bao nhiêu cũng không hạ được. Bạn đã thấy bóng dáng nó ở KD5.5, khi student không phân biệt nổi hai prompt. Lần này hãy xét hai mẫu có prompt nhìn thấy giống hệt nhau, nhưng đáp án ẩn là A ở mẫu này và B ở mẫu kia, mỗi loại xuất hiện với xác suất $1/2$. Teacher biết đáp án ẩn nên luôn chỉ đúng. Student chỉ thấy prompt.

Với forward KL, điều tốt nhất student làm được là trả lời $(1/2;\,1/2)$: đó là trung bình cộng của hai câu trả lời mà teacher đưa ra, theo đúng kết quả của KD3. Loss lúc ấy là $\ln2\approx0{,}693$ nat ở cả hai mẫu, và tăng độ rộng mạng không giúp gì. [IT2](lesson:it-dependence) gọi con số này là entropy có điều kiện, tức phần mơ hồ còn lại về đáp án khi chỉ biết prompt. Muốn hạ nó phải cho student biết thêm.

Nếu bạn thêm vào prompt một dấu hiệu phân biệt hai trường hợp, đó đã là bài toán khác. Vì vậy hãy luôn ghi rõ student được thấy gì.

Khi kiểm tra một hệ thống thật, có thể đi theo thứ tự này. Trước hết, lấy một tập nhỏ các tiền tố cố định, có đủ thông tin, và xem student có khớp nổi teacher không. Sau đó đổi độ rộng, rồi đổi độ phủ dữ liệu, mỗi lần một thứ. Nếu student khớp điểm teacher rất tốt mà triển khai vẫn tệ, hãy nghi hai chỗ: các trạng thái gặp ngoài thực tế khác lúc học, hoặc nhãn của nhiệm vụ có vấn đề. [OD2](lesson:od-state-coverage) thêm các lát cắt về khả năng phục hồi, [OD3](lesson:od-query-design) bàn việc nên hỏi teacher ở đâu.

## KD5.9 | "Teacher nằm trong tầm với" là một giả định

Nhiều định lý đẹp bắt đầu bằng giả định student biểu diễn được teacher. Bỏ giả định ấy đi thì sao? Lấy $q=(0{,}6;\,0{,}4)$ và một student cực đoan: nó chỉ được dồn hết xác suất vào A hoặc dồn hết vào B. Reverse KL bằng $-\log0{,}6$ nếu dồn vào A và $-\log0{,}4$ nếu dồn vào B, nên nó chọn A (phân phối dồn hết vào A viết là $\delta_A$). Forward KL thì vô hạn ở cả hai lựa chọn, vì lựa chọn nào cũng bỏ mất một kết quả mà teacher cho xác suất dương. Nếu cho student chọn mọi phân phối trên hai kết quả, cả hai chiều lại cùng về 0 tại $q$. [Chương 4](lesson:kl) làm đầy đủ ví dụ này và thêm trường hợp Gaussian.

Student là mạng nơ-ron có thể gặp cả hai giới hạn cùng lúc: thiếu sức chứa và thiếu thông tin đầu vào. KL thấp ở những trạng thái đã hỏi cũng chưa cho biết student với tới được teacher ở những trạng thái chưa hỏi. Vì vậy khi so các cỡ mô hình, hãy giữ cố định cách truy cập teacher, ngữ cảnh, độ phủ tiền tố và bộ đánh giá. Thứ nào buộc phải đổi thì ghi rõ.

## KD5.10 | Không đạt cả hai, hay chưa được phép đạt cả hai?

Các mục trên đều cho thấy một cái sàn có thật. Đôi khi cái sàn lại do chính ta đặt ra. Thử hai mục tiêu với chỉ một tham số chung: $L_A=(\theta-1)^2$ và $L_B=(\theta+1)^2$. Mục tiêu A muốn $\theta=1$, mục tiêu B muốn $\theta=-1$. Chọn gì cũng có bên thiệt, và bạn sẽ thấy mình đang bàn chuyện "đánh đổi thế nào cho công bằng".

Nhưng khoan đã. Cho mỗi mục tiêu một tham số riêng là cả hai cùng đạt 0. Sự đánh đổi ấy sinh ra từ việc bắt dùng chung, chứ hai nhiệm vụ không hề kỵ nhau. Trường hợp ở KD5.8 thì khác: teacher được chọn theo một nhãn ẩn, và thêm bao nhiêu tham số riêng cũng vô ích, vì student không biết đang phục vụ ai.

Vậy trước khi chọn điểm dung hòa, hãy hỏi xem có thật sự phải dung hòa không. [MI1](lesson:mi-objectives) giải đường biên đánh đổi cho một họ cụ thể. [MI3](lesson:mi-conditioning-composition) đưa ra hai student khớp dữ liệu huấn luyện như nhau nhưng cư xử khác nhau ở các tổ hợp mới. KL quan sát được bằng 0 và một dàn teacher đầy đủ vẫn chưa nói gì về những chỗ dữ liệu chưa chạm tới.

[[36 quiz]]
.qs
Q: Teacher $q=[0{,}8;\,0{,}1;\,0{,}1]$, student $p(u)=[u/2;\,u/2;\,1-u]$. Nghiệm tốt nhất theo forward KL là gì?
A) Đúng bằng $q$
B) $[1/3;\,1/3;\,1/3]$
C) $[0{,}4249;\,0{,}4249;\,0{,}1502]$
*D) $[0{,}45;\,0{,}45;\,0{,}1]$
E: Cho $-0{,}9/u+0{,}1/(1-u)=0$ được $u=0{,}9$. Lựa chọn ‹C› là nghiệm của reverse KL.

Q: Student không phân biệt được hai prompt có mục tiêu ngược nhau. Thêm teacher có giúp nó khớp cả hai không?
A) Có, càng nhiều teacher càng đủ kiến thức
*B) Không, vì student vẫn chỉ đưa ra được một phân phối cho cả hai
C) Có, nếu đổi sang loss khác
D) Không, vì chắc chắn verifier đã chấm sai
E: Chỗ nghẽn là thông tin và cách student được phép trả lời. Hãy kiểm tra hai thứ đó trước khi đổ lỗi cho router hay teacher.

Q: Đáp án đúng là C, đo bằng xác suất đúng khi lấy mẫu một lần. $p_R(\text{C})\approx0{,}1502$ còn $q(\text{C})=0{,}1$. Kết luận nào hợp lý?
A) Student thông minh hơn teacher
B) Reverse KL tốt hơn forward KL
*C) Teacher không phải mức trần cho mọi chỉ số
D) Dùng greedy thì student cũng sẽ thắng
E: Đây là phản ví dụ cho một chỉ số cụ thể trên một bài toán cụ thể. Với greedy, student vẫn chọn A hoặc B chứ không chọn C.

Q: KL trên cả train và validation cùng đứng yên. Đã đủ để kết luận student thiếu sức chứa chưa?
*A) Chưa, vì tối ưu kém, mục tiêu mâu thuẫn hay thiếu dữ liệu cũng cho hình ảnh đó
B) Đủ, với mọi mô hình
C) Chưa, vì chắc chắn lỗi nằm ở learning rate
D) Đủ, và không cần bản đối chứng
E: Một đường loss có thể do nhiều nguyên nhân tạo ra. Phải đổi từng yếu tố một rồi xem đường loss phản ứng thế nào.
[[/]]
