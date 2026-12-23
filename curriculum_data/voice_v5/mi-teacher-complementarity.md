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
.pre Chương 6, xác suất và kỳ vọng có điều kiện, KD3.
.next MI3 về những tổ hợp kỹ năng chưa từng gặp, MR4 về độ tin cậy của teacher, OD3 về cách đặt câu hỏi cho teacher.
[[/]]

## MI2.1 | Teacher mạnh và teacher bổ sung là hai câu hỏi

Lập đội thi kiến thức, bạn đã có một người rất giỏi sử. Người thứ hai cũng giỏi sử, điểm cao ngang ngửa. Người thứ ba điểm thấp hơn nhưng giỏi hóa. Bảng xếp hạng cá nhân sẽ bảo bạn chọn người thứ hai, còn đội của bạn thì cần người thứ ba.

Chọn teacher cũng thế. Điểm benchmark cho biết từng teacher mạnh cỡ nào, chưa cho biết họ sai *ở cùng chỗ* hay ở những chỗ khác nhau. Muốn biết điều đó, ta phải xem cả nhóm trên cùng một bộ bài.

Viết $C_A=1$ nếu A làm đúng một bài và $C_A=0$ nếu sai, tương tự cho $C_B$. Xác suất có ít nhất một người đúng là

$$P(\text{A hoặc B đúng})=E[C_A]+E[C_B]-E[C_AC_B]$$

Hai số hạng đầu là độ chính xác của từng người, bảng điểm nào cũng có. Số hạng cuối là phần cả hai cùng đúng, đã bị đếm hai lần nên phải trừ bớt. Đây chính là phần bảng điểm không cho bạn biết. Nếu chỉ có hai độ chính xác, ta mới kẹp được tỉ lệ này giữa số lớn hơn trong hai số và $\min(1,\text{tổng hai số})$, một khoảng thường rất rộng.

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

Ta tự đặt một ví dụ nhỏ, đủ để đếm trên đầu ngón tay. Có tám bài. A đúng bài 1 đến 6. B cũng đúng bài 1 đến 6. C đúng bài 1, 2, 7, 8. Độ chính xác lần lượt là $6/8$, $6/8$ và $4/8$.

Ghép A với B: cả nhóm vẫn chỉ phủ $6/8$, vì B không biết thêm bài nào. Ghép A với C: phủ $8/8$. Teacher yếu hơn lại thêm được $2/8$. Kết quả này không có nghĩa rằng teacher yếu thường tốt hơn; ta đã cố ý xếp để C đúng ở nơi A sai.

Nhiều người muốn tính nhanh độ phủ từ hai độ chính xác bằng cách coi như hai teacher độc lập. Thử với A và C: xác suất cả hai cùng sai là $\frac14\times\frac12=\frac18$, vậy độ phủ ước tính là $7/8$. Con số thật là $8/8$. Thử với A và B thì ước tính lại cao quá mức, vì hai người sai giống hệt nhau.

Độ lệch ấy đo được bằng hiệp phương sai. A và C cùng đúng ở $2/8$ số bài. Nếu độc lập, con số phải là $\frac68\times\frac48=\frac38$. Hiệp phương sai là $\frac28-\frac38=-\frac18$. Dấu âm nói rằng người này hay đúng ở chỗ người kia sai, đúng thứ ta tìm ở một nhóm.

Vậy cứ cho cả ba bỏ phiếu là được $8/8$? Không. Trong ví dụ này mỗi câu trả lời chỉ có hai khả năng, nên A và B luôn bỏ phiếu giống nhau và luôn thắng C. Kết quả đa số trùng với A, dừng ở $6/8$. Tiềm năng nằm đó mà cách khai thác lại vứt đi mất.

Một điểm nữa hay bị hiểu nhầm: độ phủ oracle có phải là trần của student không? Nó chỉ là trần cho việc *chọn một trong những câu trả lời teacher đã đưa ra* trên đúng bộ bài ấy. Student có thể tự viết ra câu trả lời mới, hoặc học thêm từ nguồn khác, nên không bị giới hạn bởi con số này.

## MI2.3 | Đáp án đúng chưa chắc từng token đều đáng học

Bảng đúng/sai ở trên chấm đáp án cuối. Trong on-policy distillation, teacher lại chấm từng token trên bài viết của student. Hai việc này không đi cùng nhau như ta tưởng.

Một teacher có thể suy luận sai rồi tình cờ ra đáp án đúng. Một teacher khác tự giải thì rất tốt, nhưng khi phải tiếp tục từ một đoạn student viết dở và đã sai, nó lại lúng túng. Vì vậy, bên cạnh bảng đáp án, bạn nên cố định một số tiền tố do student sinh ra và xem ở đó teacher muốn sửa gì, các teacher bất đồng ra sao, và nhãn kiểm chứng nói gì nếu có. [MR4](lesson:mr4) tách riêng ba câu hỏi: teacher là ai, có đủ tư cách chấm không, và đáng tin tới mức nào.

Khi chưa có nhãn, người ta hay dùng KL hoặc JS giữa các teacher thay cho độ tin cậy. Cẩn thận: hai đại lượng này đo teacher *khác nhau*, chứ không đo ai *đúng*. Hai teacher có thể viết khác phong cách mà cùng đúng, hoặc đồng thanh nói cùng một lỗi. Khoảng cách từ teacher tới một mô hình gốc chung cũng chỉ cho biết nó đã đổi bao nhiêu.

Nếu vẫn muốn chọn teacher bằng một thước đo gián tiếp như vậy, hãy kiểm tra thước đo trên dữ liệu để riêng: nó nhận nhầm bao nhiêu, loại nhầm bao nhiêu, và những dòng nào bị bỏ. Rồi đánh giá student bằng một thước khác, để thước đo không tự chấm chính nó.

## MI2.4 | Loss không về 0 có phải là student kém?

Hai teacher bất đồng còn để lại một dấu vết dễ gây hoảng: loss đứng yên ở một mức dương, huấn luyện thêm bao lâu cũng không xuống. Ta tính thử tại một tiền tố, với hai teacher ngang trọng số:

$$q_1=(0{,}9;0{,}1),\qquad q_2=(0{,}1;0{,}9)$$

Với forward KL, đích tốt nhất cho student là trung bình cộng, tức $(1/2;1/2)$. Giả sử student đạt đúng đích ấy. Khi đó KL từ mỗi teacher vẫn là $0{,}9\ln1{,}8+0{,}1\ln0{,}2\approx0{,}368064$ nat, nên loss trung bình cũng bằng chừng đó. Trong khi KL từ *đích trung bình* tới student thì đã bằng $0$. Với reverse KL, đích tốt nhất là trung bình nhân, ở đây cũng là $(1/2;1/2)$, và loss tối thiểu là $\ln(5/3)\approx0{,}510826$ nat.

Hai mức sàn này là cái giá của việc hai teacher không đồng ý. Student đã làm tốt nhất có thể, nên đừng vội kết luận mô hình quá nhỏ. Cũng đừng so loss thô của hai nhóm teacher khác nhau rồi bảo nhóm nào dạy kém hơn, vì mỗi nhóm có một mức sàn riêng. [KD3](lesson:kd-mixtures) tách loss thành hai phần, "bất đồng" và "chưa khớp", một cách chính xác.

Mức sàn chỉ là hằng số khi tiền tố, teacher và trọng số đứng yên. Nếu trọng số định tuyến hoặc các tiền tố ghé qua thay đổi theo student, ta không được coi nó là hằng số của cả mục tiêu nữa.

## MI2.5 | Thêm một teacher thì trả thêm những gì?

Trong ví dụ tám bài, ta ngầm cho mọi teacher giá như nhau: mỗi lần hỏi tốn $1$. Nhờ vậy C rõ ràng đáng mời hơn B. Ở hệ thật, C có thể là mô hình to gấp mấy lần, nhận tiền tố dài hơn, trả về nhiều logit hơn, hoặc hay bận. Phủ thêm hai bài chưa cho biết có đáng tiền không.

Hãy báo phần cải thiện bên cạnh từng khoản chi: số token teacher phải đọc, số vị trí được chấm, số token rollout, thời gian thực và chi phí kiểm chứng. [OD3](lesson:od-query-design) còn nhắc tới một khoản hay bị quên, là các lượt hỏi để thăm dò và kiểm tra.

Khi so sánh, giữ nguyên student ban đầu, dữ liệu, cách dựng đích và ngân sách huấn luyện, rồi chạy A, A+B và A+C. Chỉ so "một teacher" với "nhóm đông nhất" thì bạn sẽ không biết ai trong nhóm có công. Để riêng một phần bài không dùng khi chọn nhóm.

Còn một cái bẫy về dữ liệu. Nếu quy tắc định tuyến không bao giờ hỏi C ở một loại bài, bạn không có cách nào biết C giỏi hay dở ở đó. Muốn biết, hãy dành một xác suất nhỏ để hỏi thử, và tính cả chi phí của những lần hỏi thử ấy.

## MI2.6 | Từ tiềm năng tới kết quả thật

Gom lại, một quy trình chọn nhóm có thể đi như sau:

1. Cho mọi teacher làm cùng bộ bài với cùng cách sinh và cách chấm, rồi lập bảng đúng/sai theo mã bài.
2. Xem riêng nhóm bài khó nhất và các tình huống phải sửa lỗi giữa chừng, đừng dừng ở trung bình.
3. Tính độ phủ oracle để ước lượng còn bao nhiêu chỗ để cải thiện, chỉ trong phần phân tích.
4. Chưng cất, rồi đo student trên bài để riêng và trên những tổ hợp kỹ năng mới.

Ở bước 3 cần giữ kỷ luật. Bộ định tuyến khi triển khai chỉ được dùng tín hiệu có sẵn lúc đó. Nếu đáp án hoặc lựa chọn của "người biết đáp án" trên tập test lọt vào đầu vào của student, kết quả sẽ đẹp một cách giả tạo.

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
Q: A và B cùng đúng bài 1 đến 6. C đúng bài 1, 2, 7, 8. Độ phủ oracle của A+B và của A+C là bao nhiêu?
A) $1$ và $1$
*B) $0{,}75$ và $1$
C) $0{,}75$ và $0{,}75$
D) $0{,}5$ và $0{,}75$
E: A và B cùng bỏ sót bài 7 và 8. C đúng cả hai bài ấy, nên A+C phủ đủ tám bài.

Q: A và C cùng đúng $2/8$ số bài, độ chính xác là $0{,}75$ và $0{,}5$. Hiệp phương sai giữa hai người?
A) $0$
B) $0{,}125$
C) $0{,}25$
*D) $-0{,}125$
E: $\frac28-0{,}75\times0{,}5=0{,}25-0{,}375=-0{,}125$. Dấu âm nghĩa là hai người hay bù chỗ sai cho nhau.

Q: Mỗi câu chỉ có hai đáp án, A và B luôn trả lời giống nhau. Bỏ phiếu đa số A+B+C đúng bao nhiêu bài?
*A) $6/8$
B) $8/8$, vì A+C đã phủ hết
C) $4/8$
D) Không tính được
E: Hai phiếu giống nhau của A và B luôn thắng C, nên kết quả trùng với A. Bỏ phiếu không biết lúc nào nên nghe C.

Q: Độ phủ oracle của một nhóm teacher là giới hạn trên của cái gì?
A) Của mọi student học từ nhóm đó
B) Của mọi loss trộn nhiều teacher
*C) Của việc chọn một trong các câu trả lời đã có, trên đúng bộ bài ấy
D) Của điểm số trên mọi bài toán sau này
E: Student có thể viết ra câu trả lời mà không teacher nào đưa. Ngoài ra "người chọn" ở đây còn phải biết trước đáp án.

Q: $q_1=(0{,}9;0{,}1)$, $q_2=(0{,}1;0{,}9)$, student ở đúng $(0{,}5;0{,}5)$ mà KL trung bình vẫn dương. Có phải student thiếu năng lực?
A) Đúng, cần mô hình lớn hơn
*B) Không, đó là phần loss do hai teacher bất đồng
C) Đúng, nhưng chỉ cần thêm chiều rộng
D) Không, lỗi luôn nằm ở optimizer
E: Student đã ở đúng đích chung. Không phân phối nào trùng với cả hai teacher cùng lúc nên trung bình KL không thể về $0$.

Q: Một teacher mới làm tăng độ phủ oracle. Vậy thêm teacher ấy có đáng chi phí không?
A) Có, độ phủ tăng là đủ
B) Có, càng nhiều teacher càng tốt
C) Có, nếu logit của nó khác các teacher cũ
*D) Chưa biết, còn phải tính chi phí và đo student sau khi học
E: Độ phủ chỉ cho biết tiềm năng. Tiền hỏi teacher, tiền kiểm chứng và mức tiếp thu của student mới quyết định có đáng không.
[[/]]
