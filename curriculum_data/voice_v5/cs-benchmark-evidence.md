@lesson cs-benchmark-evidence | CS2 | Đọc Bảng Benchmark Chính Xác: Comparators, Units, Pairing, Rounding & Winner Selection
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.p.h3.p.p.anim.h3.p.p.h3.p.p.code.h3.p.summary.reflist.quiz
@title
Đọc một bảng benchmark cho đúng
@short
Đọc bảng benchmark
@lede
"Tăng 4,8 điểm", "hơn teacher 0,2 điểm", "thắng 8 trên 12 benchmark". Cả ba câu đều đúng và đều lấy từ một bảng. Vậy mô hình mới tốt lên bao nhiêu? Ta sẽ học cách hỏi lại từng con số trước khi tin nó.
@studio
- Giải thích cho một người bạn vì sao ở dòng AIME, "tăng 4,8 điểm" và "chỉ hơn 0,2 điểm" cùng đúng một lúc.
- Tự tính lại ba kết quả trong bài: sai số chuẩn của hai bảng 100 câu, xác suất đuôi $0{,}125$ khi có bốn câu bất đồng, và mức 55 điểm của người thắng nhờ may.
- Chọn Table 7 của MiMo hoặc một bảng bạn đang quan tâm, rồi viết một tấm thẻ bằng chứng: phiên bản, so với ai, thiếu dữ liệu gì, teacher được chọn thế nào.
@body

[[0 meaning]]
.why Bảng benchmark là thứ đầu tiên ta nhìn trong một báo cáo, và cũng là chỗ dễ kết luận vội nhất. Vài phép tính ngắn trong bài này giúp bạn biết một con số nói được tới đâu.
.learn
- Phân biệt "hơn chính mình lúc trước" với "hơn teacher tốt nhất", và điểm phần trăm với phần trăm tương đối.
- Tính sai số chuẩn khi hai mô hình làm cùng một bộ đề, và hiểu một phép kiểm định chính xác cho ít dữ liệu.
- Giải thích vì sao người thắng thường trông giỏi hơn thực lực, và vì sao đếm số trận thắng chưa đủ.
.pre Chương 7 về Table 7 của MiMo, CS1 về cách tách công của từng thành phần, F1 về sai số chuẩn của một trung bình, ST2 về phép kiểm định bằng đồng xu.
.next CS3 về phần chữ của báo cáo, MR4 về chọn teacher, MR9 về đánh giá, SY2 về chuyện chọn rồi mới đo.
[[/]]

## CS2.1 | Đọc kỹ một dòng trước khi đếm số dòng thắng

Table 7 của MiMo, bảng bạn đã gặp ở [chương 7](lesson:mimo), có bốn cột số: student trước khi chưng cất, teacher tốt nhất, student sau khi chưng cất, và chênh lệch giữa hai cột sau cùng đó. Lấy dòng AIME 2025. Student đi từ 89,3 lên 94,1, tức tăng 4,8 điểm so với chính nó. So với teacher tốt nhất ở 93,9 thì nó chỉ hơn 0,2 điểm. Giờ sang BrowseComp: student từ 42,5 lên 45,4, tăng 2,9 điểm, nhưng teacher ở tận 51,7, nên nó còn kém 6,3 điểm. Một dòng có thể vừa là tin vui vừa là tin chưa vui, tùy bạn đang so với ai. Vì thế mỗi lần trích một mức tăng, hãy nói kèm "so với".

Cột "teacher tốt nhất" cũng cần đọc chậm. Ở mỗi dòng, báo cáo chọn ra người đứng đầu dòng ấy, nên dòng này có thể là teacher RL, dòng kia lại là teacher SFT. Ghép tất cả lại, bạn đang so student với một "đội tuyển" gồm những người giỏi nhất từng môn, chứ không phải với một mô hình có thật. Cái nhãn cũng không cho biết teacher nào đã thật sự dạy student ở mỗi đề. Nếu bạn muốn nói student hơn một teacher cụ thể, hãy theo đúng teacher đó qua mọi dòng, với cùng một cách đánh giá.

[[4 anim]]
% scene=quantline id=anim-cs-benchmark-evidence-1
.lens Điểm của A và B không đổi, chỉ có trọng số đổi. Tìm trọng số làm người thắng đảo ngược.
[[/]]

[[5 conceptlab]]
% model=evidence id=cs-benchmark-evidence-lab-1
.lens Giữ chênh lệch ở $-0{,}5$ rồi kéo sai số chuẩn nhỏ dần. Khi nào bạn được phép nói "không kém hơn quá mức cho phép", và khi nào chỉ là chưa đủ dữ liệu để thấy khác biệt?
[[/]]

## CS2.2 | Cùng một mức tăng, ba cách nói

Đã rõ so với ai, ta còn phải để ý người viết chia cho cái gì. Vẫn dòng AIME: teacher đạt 93,9%, student đạt 94,1%. Bạn có thể mô tả khoảng cách ấy theo ba cách, và cả ba đều tính đúng. Lấy hiệu thẳng, ta được 0,2 **điểm phần trăm**. Tính theo số câu làm đúng, student hơn $0{,}2/93{,}9\approx0{,}213\%$. Tính theo số câu làm sai, teacher sai 6,1% còn student sai ít hơn $0{,}2/6{,}1\approx3{,}28\%$ của phần sai đó. Ba con số cách nhau hơn mười lần. Người viết nào muốn gây ấn tượng sẽ chọn con số cuối, nên khi thấy "giảm lỗi 3%" bạn cần hỏi mẫu số là gì, và khi tự viết thì ghi luôn mẫu số ra.

Còn một chi tiết nhỏ nữa: bảng chỉ in một chữ số thập phân. Con số 93,9 trên giấy có thể là bất cứ giá trị nào từ 93,85 tới 93,95, và 94,1 cũng vậy. Hiệu thật do đó nằm đâu đó trong khoảng 0,1 tới 0,3 điểm. Khoảng này sinh ra do làm tròn. Đừng nhầm nó với khoảng tin cậy, vì nó chưa tính tới chuyện đổi bộ đề, sinh lại câu trả lời hay huấn luyện lại với seed khác thì điểm sẽ nhảy bao nhiêu.

## CS2.3 | Hai bảng điểm giống nhau, độ tin cậy khác nhau

Làm tròn chỉ là phần nhỏ của sự không chắc chắn. Phần lớn hơn nằm ở từng câu hỏi, thứ mà bảng tổng không cho thấy. Lấy một ví dụ tự đặt: teacher và student cùng làm 100 câu, chấm đúng hoặc sai. Teacher đúng 60, student đúng 64. Hãy xem hai kịch bản cùng dẫn tới tỉ số ấy. Kịch bản A: student sửa được 4 câu teacher làm sai và không làm hỏng câu nào. Kịch bản B: student sửa được 20 câu nhưng làm hỏng 16 câu teacher vốn đúng. Cả hai đều hơn 4 điểm, vậy mà bạn sẽ tin kịch bản A hơn, vì ở B hai mô hình cãi nhau khắp nơi và phần hơn chỉ là chút dư ra sau khi bù trừ.

Để diễn tả cảm giác đó bằng số, với mỗi câu $i$ ta đặt $d_i$ bằng $1$ nếu chỉ student đúng, $-1$ nếu chỉ teacher đúng, và $0$ nếu hai bên như nhau. Trung bình $\bar d$ là $0{,}04$ ở cả hai kịch bản. Cái khác nhau là sai số chuẩn, tức mức $\bar d$ thường xê dịch nếu ta đổi sang một bộ $n$ câu khác cùng loại:

[[11 formula]]
% công thức (giữ nguyên): \widehat{\mathrm{SE}}(\bar d)=\sqrt{\frac{\sum_i d_i^2-n\bar d^2}{n(n-1)}}\qquad(n>1,\ \text{independent problem pairs}).
.cap Tổng $\sum_i d_i^2$ đếm số câu hai mô hình bất đồng. Bất đồng càng nhiều, sai số càng lớn. Công thức cần các câu hỏi độc lập với nhau.
[[/]]

Kịch bản A có 4 câu bất đồng. Tử số là $4-100\times0{,}04^2=3{,}84$, mẫu số là $100\times99=9\,900$, lấy căn của thương được $0{,}0197$, tức khoảng 1,97 điểm phần trăm. Kịch bản B có 36 câu bất đồng, tử số thành $35{,}84$ và sai số chuẩn khoảng 6,02 điểm, lớn hơn cả mức chênh 4 điểm. Vậy muốn biết một mức chênh đáng tin tới đâu, bạn cần kết quả từng câu, còn hai con số tổng thì không đủ.

Cách ghép từng câu này cùng ý với mẹo dùng chung seed ở [CS1](lesson:cs-ablation-design): cho hai bên chịu chung một nguồn may rủi, ở đây là đề khó hay dễ, thì khi trừ nhau phần chung ấy thường bớt đi. Có hai điều phải để ý khi dùng công thức. Nếu bộ đề có nhiều biến thể của cùng một bài, hay mỗi đề sinh nhiều câu trả lời, các dòng không còn độc lập và bạn phải gộp theo nhóm trước. Và khi số câu bất đồng quá ít, xấp xỉ phân phối chuẩn không còn đáng tin.

Kịch bản A rơi vào đúng trường hợp ít dữ liệu, nên ta đếm trực tiếp bằng đồng xu, như [ST2](lesson:st-testing-bootstrap) đã làm. Giả sử hai mô hình ngang tài. Khi đó mỗi câu bất đồng giống như tung một đồng xu: khả năng nghiêng về bên nào cũng là $1/2$. Có 4 câu bất đồng và cả 4 cùng nghiêng về student. Bốn đồng xu có 16 kết quả, trong đó hai kết quả là cùng một mặt (toàn ngửa hoặc toàn sấp), nên xác suất là $2/16=0{,}125$. Chuyện đó xảy ra khá thường, nên 4 trên 4 vẫn chưa đủ thuyết phục.

Con số $0{,}125$ cũng không phải là xác suất để hai mô hình ngang nhau; nó chỉ cho biết kết quả này lạ tới đâu *nếu* chúng ngang nhau. Vì Table 7 chỉ in điểm tổng đã làm tròn, ta không thể tự tính những con số như vậy thay cho tác giả.

## CS2.4 | Người thắng thường trông giỏi hơn thực lực

Tới giờ ta mới so hai mô hình đã định trước. Khi có nhiều ứng viên và ta giữ lại người điểm cao nhất, nhiễu gây ra một chuyện khác. Lấy hai mô hình ngang nhau tuyệt đối, thực lực đều là 50 điểm. Mỗi lần đo có nhiễu: một nửa khả năng ra 40, một nửa khả năng ra 60, và hai mô hình được đo độc lập. Bạn đo mỗi mô hình một lần rồi chọn người điểm cao hơn. Có bốn tình huống khả năng như nhau: $(40,40)$, $(40,60)$, $(60,40)$, $(60,60)$. Điểm của người được chọn lần lượt là 40, 60, 60, 60, trung bình là 55. Vậy là chỉ nhờ chọn, bạn được thêm 5 điểm không có thật, còn thực lực của người thắng vẫn là 50.

Hiện tượng này hay được gọi là "lời nguyền của người thắng". Ví dụ này giúp bạn hiểu cơ chế. Nó không ngụ ý rằng Table 7 được làm ra theo cách đó.

Trong thực tế, lỗi này xuất hiện khi ta dùng bộ kiểm tra để chọn teacher, chọn seed hay chọn checkpoint, rồi lại báo cáo chính điểm cao nhất trên bộ kiểm tra ấy. Cách chữa là chọn trên một bộ dev, sau đó chấm lại người thắng trên một bộ khác. Nếu không làm được, hãy công bố đã thử bao nhiêu ứng viên và chọn theo quy tắc nào. Cũng đừng nghi ngờ quá đà: các teacher có thể thật sự giỏi khác nhau, và chọn người giỏi nhất khi đó mang lại lợi ích thật. Điều cần hỏi là con số bạn đang đọc được tính trên dữ liệu đã dùng để chọn, hay trên dữ liệu mới.

:::far Q-learning mắc đúng lỗi này
Ở [R9](lesson:rl-dqn), hai hành động có giá trị thật đều bằng 0, mỗi ước lượng lệch $+1$ hoặc $-1$, và số lớn hơn trong hai số có trung bình $0{,}5$. Đó chính là ví dụ 40 và 60 ở trên sau khi đổi thang. Double DQN chữa bằng cách giao việc chọn và việc chấm cho hai mạng. Chọn trên bộ dev rồi chấm lại trên bộ khác cũng là cách chữa ấy. Bạn thử nghĩ xem: dừng huấn luyện ở checkpoint có điểm cao nhất thì có dính lỗi này không?
:::

[[17 anim]]
% scene=ci id=anim-cs-benchmark-evidence-2
.lens Mỗi thanh ngang là một lần làm lại thí nghiệm. Đếm số thanh trượt khỏi giá trị thật, rồi tăng số câu hỏi để xem các thanh co lại ra sao.
[[/]]

## CS2.5 | Thắng 8 trên 12, rồi sao nữa?

Trong Table 7, student vượt teacher tốt nhất ở 8/12 dòng. Đếm trận thắng thì dễ nhớ, nhưng nó coi mọi trận như nhau: hơn 0,1 điểm cũng là một trận thắng, kém 6,3 điểm cũng chỉ là một trận thua. Các dòng còn đo những thứ khác hẳn nhau. Tỉ lệ được giám khảo ưa thích, tỉ lệ giải đúng bài toán và tỉ lệ sửa xong lỗi phần mềm đều chạy từ 0 tới 100, nhưng một điểm ở mỗi loại không đáng giá như nhau.

Nếu cần một con số gộp, hãy chọn trọng số trước khi xem kết quả, và vẫn in kèm chênh lệch của từng dòng, nhất là những dòng bị tụt.

Tương tự, nhãn Self đứng đầu ở nhiều dòng chưa cho biết vì sao. Một lời giải thích hấp dẫn là student được hiệu chuẩn tốt hơn, nghĩa là khi nó nói 70% thì đúng khoảng 70% số lần. Muốn kiểm tra, bạn phải có xác suất mô hình đưa ra và kết quả thật để đối chiếu, trong khi bảng này chỉ có điểm. Thứ hạng benchmark cũng khác với khả năng dạy student ở những đoạn nó đang viết dở, như [MI2](lesson:mi-teacher-complementarity) và [MR4](lesson:mr4) phân tích.

## CS2.6 | Một tấm thẻ cho mỗi con số bạn định trích

Ba tháng nữa bạn sẽ không nhớ con số 94,1 lấy từ đâu. Vì vậy mỗi lần định trích một kết quả, hãy làm một tấm thẻ: phiên bản báo cáo, mục và bảng nào; checkpoint nào; cách chấm; đơn vị; so với ai; được chọn theo quy tắc gì. Trên thẻ, đánh dấu riêng số nào do tác giả công bố, số nào do bạn tự tính, và câu nào là phỏng đoán về nguyên nhân. Thiếu kết quả từng câu, thiếu số lần huấn luyện lặp lại hay thiếu khoảng tin cậy thì ghi là thiếu. Đừng tự vẽ thêm thanh sai số từ những giả định mà tác giả không đưa ra.

Một bảng như thế vẫn rất có ích. Nó cho thấy mô hình đánh đổi cái gì lấy cái gì và gợi ý những giả thuyết đáng thử. Còn khi bạn muốn biết thành phần nào có công, hãy dùng thiết kế bốn ô ở [CS1](lesson:cs-ablation-design). Khi muốn biết mô hình có hợp với sản phẩm của mình không, hãy đo trên đúng loại việc và ngân sách của bạn.

[[24 code]]
.title CS2 · Sai số ghép cặp và người thắng nhờ may
.prompt Tính tay sai số chuẩn của hai kịch bản và mức 55 điểm trước khi chạy. Sau đó thử kịch bản 12 câu sửa được, 8 câu làm hỏng, và đoán sai số của nó nằm ở đâu so với hai kịch bản cũ.
.explain Mã cho ra sai số 1,97 và 6,02 điểm, xác suất đuôi $0{,}125$, ba cách nói về cùng một mức tăng, và điểm trung bình 55 của người được chọn. Hai điểm số AIME lấy từ Table 7. Các bảng 100 câu là số tự đặt, không mô tả dữ liệu thật của bài báo.
[[/]]

## CS2.7 | "Không giảm đáng kể" chưa phải là "vẫn giữ được"

Có một câu bạn sẽ gặp rất nhiều: "kỹ năng cũ không giảm đáng kể". Hãy cẩn thận, vì một thí nghiệm quá nhỏ thì chẳng bao giờ thấy điều gì đáng kể, kể cả khi kỹ năng đã tụt thật. Muốn nói kỹ năng được giữ, bạn phải định trước mức tụt nào còn chấp nhận được, rồi có đủ dữ liệu để loại trừ mức tụt lớn hơn thế.

Ví dụ bạn chấp nhận tụt tối đa 2 điểm, và đo được mức chênh $-0{,}5$ với sai số chuẩn 1 điểm. Lùi xuống hai lần sai số chuẩn, ta tới $-0{,}5-2\times1=-2{,}5$. Mức tụt 2,5 điểm vẫn chưa bị loại trừ, nên bạn chưa được nói "vẫn giữ được", dù mức tụt đo thấy rất nhỏ. Đó là việc bạn đã thử trong lab về cận dưới ở đầu bài.

Khi có nhiều miền, câu "mọi miền đều đạt" lại là một khẳng định khác nữa so với việc xem từng khoảng tin cậy một. [SY1](lesson:sy-retention-evidence) phân loại các dạng khẳng định này. [SY2](lesson:sy-selection-validity) mở rộng lời nguyền người thắng từ 2 ứng viên lên $M$ ứng viên và thêm bước xác nhận độc lập.

[[27 summary]]
.items
- Tiến bộ so với chính mình và khoảng cách tới teacher tốt nhất là hai con số khác nhau. Trích số nào cũng phải nói so với ai.
- Hai điểm tổng đã làm tròn không cho biết sai số. Bạn cần kết quả từng câu và nhiều lần huấn luyện.
- Chọn người điểm cao nhất rồi báo cáo chính điểm đó thì sẽ lạc quan quá mức. Hãy chọn trên một bộ và chấm trên bộ khác.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Ở AIME, student trước là 89,3, teacher 93,9, student sau 94,1. Student hơn chính nó bao nhiêu và hơn teacher bao nhiêu?
A) 0,2 và 4,8
*B) 4,8 và 0,2
C) 4,8 và 4,8
D) 1 và 1
E: $94{,}1-89{,}3=4{,}8$ và $94{,}1-93{,}9=0{,}2$. Hai hiệu này trả lời hai câu hỏi khác nhau.

Q: Từ 93,9% lên 94,1% là tăng bao nhiêu?
*A) 0,2 điểm phần trăm
B) 3,28 điểm phần trăm
C) Giảm 0,2% số lỗi
D) Tăng 21,3% số câu đúng
E: Tính tương đối thì số câu đúng tăng khoảng 0,213%, còn số lỗi giảm khoảng 3,28%. Cùng một mức tăng, chỉ khác mẫu số.

Q: Hai bảng đều có teacher đúng 60/100, student đúng 64/100. Bảng một: sửa 4 câu, hỏng 0. Bảng hai: sửa 20 câu, hỏng 16. Chúng khác nhau ở đâu?
A) Không khác gì, vì điểm giống nhau
B) Không cần ghép cặp, chỉ cần điểm tổng
*C) Bảng hai có sai số lớn hơn
D) Bảng hai không tính được trung bình
E: Tổng $d_i^2$ đếm số câu bất đồng: 4 ở bảng một, 36 ở bảng hai. Bất đồng nhiều thì mức chênh 4 điểm kém chắc chắn hơn.

Q: Hai mô hình cùng thực lực 50, mỗi lần đo ra 40 hoặc 60 với khả năng như nhau. Trung bình, người được chọn vì điểm cao hơn sẽ hiện ra bao nhiêu điểm?
A) 50
B) 60
C) 40
*D) 55
E: Bốn tình huống cho điểm cao nhất là 40, 60, 60, 60, trung bình 55. Phần dư 5 điểm là do việc chọn tạo ra.

Q: Bảng in một chữ số thập phân nên hiệu thật nằm trong khoảng 0,1 tới 0,3. Đây có phải khoảng tin cậy không?
A) Có, vì nó cũng là một khoảng
*B) Không, nó chỉ phản ánh việc làm tròn khi in
C) Có, nếu tác giả làm tròn đúng quy tắc
D) Có, nếu điểm số cao
E: Khoảng tin cậy phải tính tới dao động do bộ đề, do sinh câu hay do huấn luyện. Muốn có nó, bạn cần dữ liệu chi tiết hơn điểm in trong bảng.

Q: Student thắng 8/12 benchmark. Điều đó có cho biết ORM là nguyên nhân, hay Self được hiệu chuẩn tốt hơn không?
A) Có, thắng đa số là đủ
B) Có, nếu mọi mức chênh đều dương
*C) Không, số trận thắng chưa nói gì về nguyên nhân
D) Có, vì các số nằm trong cùng một báo cáo
E: Muốn quy công cho ORM cần ablation. Muốn nói về hiệu chuẩn cần xác suất và kết quả thật để đối chiếu.
[[/]]
