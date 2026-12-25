@lesson mi-teacher-complementarity | MI2 | Chọn Teacher Pool: Error Overlap, Oracle Coverage, Disagreement Floors & Marginal Cost
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Chọn nhóm teacher: người giỏi nhất hay người bù được chỗ thiếu?
@short
Chọn teacher bù cho nhau
@lede
Bạn đã có một teacher đúng 6 trên 8 bài. Nên mời thêm một teacher cũng đúng 6 bài, hay một teacher chỉ đúng 4 bài? Câu trả lời có thể là người yếu hơn, và ta sẽ đếm tay để thấy vì sao.
@studio
- Kể cho một bạn chưa học bài này: vì sao teacher chỉ đúng $4/8$ bài lại có thể giúp nhóm nhiều hơn teacher đúng $6/8$ bài?
- Che bảng tám bài đi rồi tự tính lại độ chính xác của A, B, C, hiệp phương sai giữa A và C, và kết quả bỏ phiếu ba người.
- Bạn có tiền để thêm đúng một teacher. Thiết kế phép so sánh: giữ cố định những gì, tốn thêm những khoản nào, và đo student trên dữ liệu nào?
@body

[[0 meaning]]
.why Thêm một teacher là thêm chi phí ở mọi bước huấn luyện, nên ta muốn biết teacher ấy mang tới điều gì mà nhóm chưa có. Bài này chỉ cách đo phần bổ sung đó, và nhắc bạn rằng tiềm năng của nhóm teacher chưa phải là thứ student đã học được.
.learn
- Từ bảng đúng/sai của từng teacher, tính tỉ lệ bài có ít nhất một người đúng và hiệp phương sai giữa hai người.
- Phân biệt ba việc: chọn đúng người nhờ biết đáp án, bỏ phiếu theo đa số, và để student tự sinh câu trả lời.
- Tính mức loss tối thiểu do các teacher bất đồng, và đọc chi phí của một thí nghiệm chọn nhóm.
.pre Chương 6 về cách chia việc cho nhiều teacher; PB1 về độc lập và hiệp phương sai; KD3 về trung bình cộng và trung bình nhân của các teacher.
.next MI3 về đề cần hai kỹ năng cùng lúc, MR4 về độ tin cậy của teacher ở từng câu, OD3 về cách tiêu ngân sách hỏi teacher.
[[/]]

## MI2.1 | Teacher mạnh và teacher bổ sung là hai câu hỏi

Lập đội thi kiến thức, bạn đã có một người rất giỏi sử. Người thứ hai cũng giỏi sử, điểm cao ngang ngửa. Người thứ ba điểm thấp hơn nhưng giỏi hóa. Bảng xếp hạng cá nhân sẽ bảo bạn chọn người thứ hai, còn đội của bạn thì cần người thứ ba.

Chọn teacher cũng thế. Điểm benchmark cho biết từng teacher mạnh cỡ nào, chưa cho biết họ sai *ở cùng chỗ* hay ở những chỗ khác nhau. Muốn biết điều đó, ta phải xem cả nhóm trên cùng một bộ bài.

Viết $C_A=1$ nếu A làm đúng một bài và $C_A=0$ nếu sai, tương tự cho $C_B$. Trung bình của $C_A$ trên cả bộ bài, $E[C_A]$, chính là độ chính xác của A. Tích $C_AC_B$ chỉ bằng $1$ khi cả hai cùng đúng, nên $E[C_AC_B]$ là tỉ lệ bài cả hai cùng đúng. Muốn đếm số bài có ít nhất một người đúng, ta cộng phần của A với phần của B, rồi trừ đi phần chung đã bị đếm hai lần:

$$P(\text{A hoặc B đúng})=E[C_A]+E[C_B]-E[C_AC_B]$$

Hai số hạng đầu thì bảng điểm nào cũng có. Số hạng cuối thì không bảng điểm nào cho bạn biết. Chỉ có hai độ chính xác trong tay, ta mới kẹp được tỉ lệ này giữa số lớn hơn trong hai số (khi người kém chỉ đúng ở những bài người giỏi cũng đúng) và $\min(1,\text{tổng hai số})$ (khi hai người trùng nhau ít nhất có thể). Khoảng ấy thường rất rộng.

Tỉ lệ ấy thường gọi là độ phủ oracle: giả sử có người biết đáp án đứng ra chọn giúp teacher đúng cho từng bài. Lúc triển khai thật không có người đó, nên hãy coi nó là thước đo tiềm năng của nhóm, chưa phải một bộ định tuyến dùng được ngay.

[[4 anim]]
% scene=pool id=anim-mi-teacher-complementarity-1
.lens Hai teacher bất đồng. Trộn bằng phép cộng giữ ý của cả hai, trộn bằng phép nhân chỉ giữ phần cả hai cùng chấp nhận.
[[/]]

[[5 conceptlab]]
% model=routing id=mi-teacher-complementarity-lab-1
.lens Đổi tỉ lệ bài của mỗi miền và trọng số định tuyến. So ba kiểu chọn teacher: trộn mềm, chọn cứng một người, và chọn nhờ biết đáp án.
[[/]]

## MI2.2 | Tám bài toán, ba teacher

Để thấy số hạng cuối quan trọng tới đâu, ta tự đặt một ví dụ nhỏ, đếm được trên đầu ngón tay. Có tám bài. A đúng bài 1 đến 6. B cũng đúng bài 1 đến 6. C đúng bài 1, 2, 7, 8. Độ chính xác lần lượt là $6/8$, $6/8$ và $4/8$.

Ghép A với B: cả nhóm vẫn chỉ phủ $6/8$, vì B không biết thêm bài nào. Ghép A với C: phủ $8/8$. Teacher yếu hơn lại thêm được $2/8$. Kết quả này không có nghĩa rằng teacher yếu thường tốt hơn; ta đã cố ý xếp để C đúng ở nơi A sai.

Nhiều người muốn tính nhanh độ phủ từ hai độ chính xác bằng cách coi như hai teacher độc lập. Thử với A và C: xác suất cả hai cùng sai là $\frac14\times\frac12=\frac18$, vậy độ phủ ước tính là $7/8$. Con số thật là $8/8$. Thử với A và B thì ước tính lại cao quá mức, vì hai người sai giống hệt nhau.

Độ lệch ấy đo được bằng hiệp phương sai, tức tỉ lệ cùng đúng thật trừ đi tỉ lệ cùng đúng nếu hai người độc lập: $E[C_AC_C]-E[C_A]E[C_C]$. A và C cùng đúng ở $2/8$ số bài. Nếu độc lập, con số phải là $\frac68\times\frac48=\frac38$. Hiệp phương sai là $\frac28-\frac38=-\frac18$. Dấu âm nói rằng người này hay đúng ở chỗ người kia sai, đúng thứ ta tìm ở một nhóm.

Thấy $8/8$, ý nghĩ đầu tiên thường là cho cả ba bỏ phiếu. Ở ví dụ này cách đó chẳng thêm được gì. Mỗi câu trả lời chỉ có hai khả năng, nên A và B luôn bỏ phiếu giống nhau và luôn thắng C. Kết quả đa số trùng với A, dừng ở $6/8$. [SD6](lesson:sd-decisions) gặp đúng chuyện này khi cho một mô hình tự bỏ phiếu nhiều lần: các phiếu cùng mang một hiểu lầm thì đông thêm cũng không sửa được nó.

Cũng đừng đọc độ phủ oracle như mức trần của student. Nó chỉ là trần cho việc *chọn một trong những câu trả lời teacher đã đưa ra* trên đúng bộ bài ấy. Student có thể tự viết ra câu trả lời mới, hoặc học thêm từ nguồn khác, nên không bị con số này chặn lại.

## MI2.3 | Đáp án đúng chưa chắc từng token đều đáng học

Bảng đúng/sai ở trên chấm đáp án cuối. Trong on-policy distillation, teacher lại chấm từng token trên bài viết của student. Hai việc này không đi cùng nhau như ta tưởng.

Một teacher có thể suy luận sai rồi tình cờ ra đáp án đúng. Một teacher khác tự giải thì rất tốt, nhưng khi phải tiếp tục từ một đoạn student viết dở và đã sai, nó lại lúng túng. Vì vậy, bên cạnh bảng đáp án, bạn nên cố định một số tiền tố do student sinh ra và xem ở đó teacher muốn sửa gì, các teacher bất đồng ra sao, và nhãn kiểm chứng nói gì nếu có. [MR4](lesson:mr4) tách riêng ba câu hỏi: teacher là ai, có đủ tư cách chấm không, và đáng tin tới mức nào.

Khi chưa có nhãn, người ta hay dùng KL giữa các teacher thay cho độ tin cậy, hoặc JS, tức KL từ mỗi người tới hỗn hợp của cả nhóm rồi lấy trung bình. Cẩn thận: hai đại lượng này đo teacher *khác nhau*, chứ không đo ai *đúng*. Hai teacher có thể viết khác phong cách mà cùng đúng, hoặc đồng thanh nói cùng một lỗi. Khoảng cách từ teacher tới một mô hình gốc chung cũng chỉ cho biết nó đã đổi bao nhiêu.

Nếu vẫn muốn chọn teacher bằng một thước đo gián tiếp như vậy, hãy kiểm tra thước đo trên dữ liệu để riêng: nó nhận nhầm bao nhiêu, loại nhầm bao nhiêu, và những dòng nào bị bỏ. Rồi đánh giá student bằng một thước khác, để thước đo không tự chấm chính nó.

## MI2.4 | Loss không về 0 có phải là student kém?

Hai teacher bất đồng còn để lại một dấu vết dễ gây hoảng: loss đứng yên ở một mức dương, huấn luyện thêm bao lâu cũng không xuống. Ta tính thử tại một tiền tố, với hai teacher ngang trọng số:

$$q_1=(0{,}9;0{,}1),\qquad q_2=(0{,}1;0{,}9)$$

Với forward KL, đích tốt nhất cho student là trung bình cộng, tức $(1/2;1/2)$. Giả sử student đạt đúng đích ấy. KL từ teacher thứ nhất tới student lấy tỉ số ở từng token: $0{,}9/0{,}5=1{,}8$ và $0{,}1/0{,}5=0{,}2$. Vậy nó bằng $0{,}9\ln1{,}8+0{,}1\ln0{,}2\approx0{,}368064$ nat. Teacher thứ hai chỉ đổi chỗ hai token nên cũng cho chừng đó, và loss trung bình cũng vậy. Trong khi KL từ *đích trung bình* tới student thì đã bằng $0$.

Với reverse KL, đích tốt nhất là trung bình nhân, ở đây cũng là $(1/2;1/2)$. KL từ student tới teacher thứ nhất là $\frac12\ln\frac{0{,}5}{0{,}9}+\frac12\ln\frac{0{,}5}{0{,}1}$, gộp lại thành $\ln(5/3)\approx0{,}510826$ nat, và đó là loss tối thiểu.

:::slow Đã tới đúng đích, sao loss còn dương?
Quay về con số $\theta$ ở MI1. A muốn $\theta=1$, B muốn $\theta=-1$, trọng số bằng nhau. Đứng ở $\theta=0$ thì mỗi loss bằng $1$, trung bình là $1$. Bỏ B để chạy sang $\theta=1$: loss của A về $0$, nhưng loss của B vọt lên $4$, trung bình thành $2$. Vậy $1$ là mức thấp nhất có thể, và nó dương vì hai đích cách nhau. Hai teacher ở trên cũng thế, chỉ thay khoảng cách bình phương bằng KL.
:::

Hai mức sàn này là cái giá của việc hai teacher không đồng ý. Student đã làm tốt nhất có thể, nên đừng vội kết luận mô hình quá nhỏ. Cũng đừng so loss thô của hai nhóm teacher khác nhau rồi bảo nhóm nào dạy kém hơn, vì mỗi nhóm có một mức sàn riêng. [KD3](lesson:kd-mixtures) tách loss thành hai phần, "bất đồng" và "chưa khớp", một cách chính xác.

Mức sàn chỉ là hằng số khi tiền tố, teacher và trọng số đứng yên. Nếu trọng số định tuyến hoặc các tiền tố ghé qua thay đổi theo student, ta không được coi nó là hằng số của cả mục tiêu nữa.

:::far Mức sàn của forward KL đã có tên
Trung bình KL từ mỗi teacher tới hỗn hợp của họ chính là Jensen–Shannon ở [IT5](lesson:it-divergences). Bài ấy đọc nó bằng một trò chơi: nhìn một token, bạn bớt mơ hồ được bao nhiêu về chuyện ai đã viết. Hai teacher càng dễ nhận ra thì sàn càng cao, và với trọng số ngang nhau nó không vượt $\ln2$ nat. Đọc theo chiều kia: nếu student được cho biết sẵn đang theo ai, cái sàn ấy mất đi. MI3 mở đầu bằng đúng tình huống này.
:::

## MI2.5 | Thêm một teacher thì trả thêm những gì?

Trong ví dụ tám bài, ta ngầm cho mọi teacher giá như nhau: mỗi lần hỏi tốn $1$. Nhờ vậy C rõ ràng đáng mời hơn B. Ở hệ thật, C có thể là mô hình to gấp mấy lần, nhận tiền tố dài hơn, trả về nhiều logit hơn, hoặc hay bận. Phủ thêm hai bài chưa cho biết có đáng tiền không.

Hãy báo phần cải thiện bên cạnh từng khoản chi: số token teacher phải đọc, số vị trí được chấm, số token rollout, thời gian thực và chi phí kiểm chứng. [OD3](lesson:od-query-design) còn nhắc tới một khoản hay bị quên, là các lượt hỏi để thăm dò và kiểm tra.

Khi so sánh, giữ nguyên student ban đầu, dữ liệu, cách dựng đích và ngân sách huấn luyện, rồi chạy A, A+B và A+C. Chỉ so "một teacher" với "nhóm đông nhất" thì bạn sẽ không biết ai trong nhóm có công. Để riêng một phần bài không dùng khi chọn nhóm.

Còn một cái bẫy về dữ liệu. Nếu quy tắc định tuyến không bao giờ hỏi C ở một loại bài, bạn không có cách nào biết C giỏi hay dở ở đó. Máy đánh bạc ở R5 cũng vậy: máy nào thôi không kéo thì ta cũng thôi biết thêm về nó. Muốn biết, hãy dành một xác suất nhỏ để hỏi thử, và tính cả chi phí của những lần hỏi thử ấy.

## MI2.6 | Từ tiềm năng tới kết quả thật

Xếp các phép đo ở trên theo thứ tự, một quy trình chọn nhóm có thể đi như sau:

1. Cho mọi teacher làm cùng bộ bài với cùng cách sinh và cách chấm, rồi lập bảng đúng/sai theo mã bài.
2. Xem riêng nhóm bài khó nhất và các tình huống phải sửa lỗi giữa chừng, đừng dừng ở trung bình.
3. Tính độ phủ oracle để ước lượng còn bao nhiêu chỗ để cải thiện, chỉ trong phần phân tích.
4. Chưng cất, rồi đo student trên bài để riêng và trên những tổ hợp kỹ năng mới.

Bước 3 dễ bị dùng sai nhất. Bộ định tuyến khi triển khai chỉ được dùng tín hiệu có sẵn lúc đó. Nếu đáp án hoặc lựa chọn của "người biết đáp án" trên tập test lọt vào đầu vào của student, kết quả sẽ đẹp một cách giả tạo.

Bước 4 mới trả lời câu hỏi ban đầu. Một kết luận vừa phải nghe như thế này: "với ngân sách và cách làm ấy, thêm C cải thiện được nhóm bài này". Hai teacher bù nhau trên giấy là lý do tốt để làm thí nghiệm; student có tiếp thu được phần bù đó không thì phải đo.

[[22 code]]
.title MI2 · Đếm trên tám bài toán
.prompt Trước khi chạy, tự viết ra giấy: độ phủ của A+B và A+C, hiệp phương sai của A và C, kết quả bỏ phiếu ba người.

Sau đó sửa C để đúng bài 5, 6, 7, 8. Độ phủ của A+C có đổi không? Hiệp phương sai thì sao?
.explain Kết quả lần lượt là $0{,}75$ và $1$ cho độ phủ, $-0{,}125$ cho hiệp phương sai, $0{,}75$ cho bỏ phiếu. Hai dòng cuối là mức loss tối thiểu $0{,}368$ và $0{,}511$ nat ở mục MI2.4, dù student đã nằm đúng đích. Với C mới, phần cùng đúng vẫn là hai bài nên mọi số của cặp A, C giữ nguyên.
[[/]]

[[23 summary]]
.items
- Độ chính xác của từng teacher chưa cho biết họ sai trùng nhau tới đâu. Phải đếm trên cùng một bộ bài.
- Độ phủ oracle là trần của việc chọn giữa các câu trả lời có sẵn khi biết đáp án. Bỏ phiếu có thể thấp hơn, còn student có thể sinh câu trả lời khác.
- Loss trộn dừng ở mức dương có thể chỉ vì các teacher bất đồng, không phải vì student thiếu năng lực.
[[/]]

[[24 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[25 quiz]]
.qs
Q: Có tám bài. A và B cùng đúng bài 1 đến 6. C đúng bài 1, 2, 7, 8. Độ phủ oracle của A+B và của A+C lần lượt là bao nhiêu?
A) $0{,}75$ và $0{,}875$
*B) $0{,}75$ và $1$
C) $0{,}9375$ và $0{,}875$
D) $0{,}75$ và $0{,}25$
>A) Số đầu đúng. Ở số sau, bạn coi A và C sai độc lập, trong khi bảng cho thấy hai người không cùng sai bài nào.
>C) Bạn tính cả hai cặp như thể các teacher độc lập. A và B sai đúng cùng hai bài, nên B không phủ thêm được gì.
>D) Số đầu đúng. Còn $0{,}25$ là phần A và C cùng đúng, tức bài 1 và 2. Đề hỏi phần có ít nhất một người đúng.
E: A và B cùng bỏ sót bài 7 và 8, còn C đúng cả hai bài ấy nên A+C phủ đủ tám bài. Con số $0{,}875$ là kết quả khi coi A và C sai độc lập: $1-\frac14\times\frac12$. Con số $0{,}25$ là phần cả hai cùng đúng, chưa phải phần có ít nhất một người đúng.
S: MI2.2

Q: A và C cùng đúng ở $2/8$ số bài, độ chính xác lần lượt là $0{,}75$ và $0{,}5$. Hiệp phương sai giữa hai người là bao nhiêu?
A) $0{,}125$
B) $0{,}25$
C) $0{,}375$
*D) $-0{,}125$
>A) Độ lớn đúng, dấu ngược. Lấy phần cùng đúng trừ đi tích hai độ chính xác, đừng làm ngược lại.
>B) Đây mới là tỉ lệ cả hai cùng đúng. Bạn còn phải trừ mức mà hai người độc lập sẽ đạt được.
>C) Đây là tích hai độ chính xác, tức mức cùng đúng nếu hai người độc lập. Bạn chưa so nó với mức thật.
E: $\frac28-0{,}75\times0{,}5=0{,}25-0{,}375=-0{,}125$. Dấu âm nghĩa là người này hay đúng ở chỗ người kia sai. Ra $0{,}125$ là trừ ngược chiều, còn $0{,}25$ là quên trừ tích hai độ chính xác.
S: MI2.2

Q: Mỗi bài chỉ có hai đáp án. A và B cùng đúng bài 1 đến 6, C đúng bài 1, 2, 7, 8. Cho ba teacher bỏ phiếu đa số thì đúng bao nhiêu bài?
*A) $6/8$
B) $8/8$
C) $4/8$
D) $2/8$
>B) Muốn được $8/8$ phải có người biết đáp án chọn giúp ở từng bài. Khi bỏ phiếu, C chỉ có một phiếu ở bài 7 và 8.
>C) $4/8$ là điểm của riêng C. C chỉ quyết định được khi A và B chia phiếu, mà hai người này luôn trả lời giống nhau.
>D) Bạn đếm số bài cả ba cùng đúng. Bỏ phiếu đa số chỉ cần hai người đồng ý.
E: A và B luôn trả lời giống nhau nên hai phiếu ấy luôn thắng C, và kết quả trùng với A. Con số $8/8$ là độ phủ oracle, cần có người biết đáp án đứng ra chọn. Còn $2/8$ là số bài cả ba cùng đúng, trong khi bỏ phiếu chỉ cần hai phiếu.
S: MI2.2

Q: Một nhóm teacher có độ phủ oracle $6/8$ trên một bộ tám bài. Con số ấy là mức trần cho điều gì trên bộ bài này?
A) Điểm của student sau khi chưng cất từ cả nhóm
B) Điểm của student khi được thử nhiều lần mỗi bài
*C) Điểm của cách chọn một câu trả lời có sẵn của nhóm
D) Điểm của nhóm sau khi mời thêm một teacher khác vào
>A) Student không bị buộc phải chép câu của teacher nào. Ở bài cả nhóm đều sai, nó vẫn có thể tự viết ra câu đúng.
>B) Thử nhiều lần chỉ cho student thêm dịp viết ra câu mà không teacher nào có. Con số này không chặn được điều đó.
>D) Teacher mới có thể giải đúng hai bài còn thiếu. Mức trần này chỉ nói về nhóm hiện có.
E: Nếu mọi câu trả lời có sẵn cho một bài đều sai thì chọn khéo tới đâu cũng sai. Student thì khác: nó có thể viết ra câu trả lời mà không teacher nào đưa, nên con số này không chặn được nó. Thêm một teacher mới cũng có thể nâng độ phủ lên.
S: MI2.2

Q: Hai teacher ngang trọng số có $q_1=(0{,}9;0{,}1)$ và $q_2=(0{,}1;0{,}9)$. Student đang ở $(0{,}5;0{,}5)$, và forward KL trung bình dừng ở khoảng $0{,}368$ nat. Giải thích nào đúng?
A) Student quá nhỏ nên chưa biểu diễn được đích chung
*B) Hai teacher bất đồng, còn student đã ở đúng đích
C) Learning rate quá thấp nên student chưa tới đích
D) Student nên nghiêng hẳn về một teacher để loss thấp hơn
>A) Đích chung ở đây là $(0{,}5;0{,}5)$, và student biểu diễn được nó: nó đang đứng ngay đó.
>C) Learning rate thấp thì student còn cách đích. Ở đây nó đã trùng đích, có bước thêm loss cũng không xuống.
>D) Nghiêng hẳn về một teacher thì KL với teacher ấy về 0, nhưng với teacher kia lên khoảng $1{,}76$. Tính trung bình, loss còn cao hơn.
E: Đích tốt nhất của forward KL là trung bình cộng, đúng chỗ student đang đứng, nên $0{,}368$ là mức sàn. Nếu student nghiêng hẳn về $q_1$, KL tới teacher này bằng $0$ nhưng KL trung bình tăng lên khoảng $0{,}879$. Thêm tham số hay đổi learning rate không hạ được mức sàn.
S: MI2.4

Q: Bạn đang có teacher A. Mời thêm C thì độ phủ oracle tăng từ $6/8$ lên $8/8$. Phép đo nào trả lời được câu "có đáng tiền không"?
A) So độ phủ của A+C với độ phủ của A+B
B) Đo KL giữa C và A, càng khác nhau càng đáng mời
C) Cho A, B, C bỏ phiếu rồi xem điểm đa số
*D) So student học từ A với từ A+C, kèm chi phí
>A) Phép so này cho biết C bù chỗ thiếu tốt hơn B. Nó chưa nói student học được bao nhiêu, và bạn trả bao nhiêu cho C.
>B) KL lớn chỉ nói hai teacher khác nhau. C có thể khác A đơn giản vì C sai nhiều hơn.
>C) Bỏ phiếu đo cách dùng nhóm lúc trả lời, không đo student sau khi học. Trong ví dụ của bài, C bù rất tốt mà vẫn luôn thua phiếu.
E: Độ phủ mới là tiềm năng của nhóm. Đáng tiền hay không còn tùy student tiếp thu được bao nhiêu, đặt cạnh tiền hỏi teacher và tiền kiểm chứng. KL giữa hai teacher chỉ nói họ khác nhau, không nói ai đúng.
S: MI2.5
[[/]]
