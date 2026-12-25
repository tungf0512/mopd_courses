@lesson ne-stage-selection | NE3 | Dây Chuyền Nhiều Giai Đoạn: Đo Quên, Chọn Checkpoint Teacher & Điểm Dừng
@sig meaning.h3.p.p.ul.anim.h3.p.formula.p.p.h3.p.p.h3.p.formula.p.p.h3.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Huấn luyện nhiều giai đoạn: đo quên, chọn teacher và biết lúc dừng
@short
Nhiều giai đoạn: quên và phục hồi
@lede
Mô hình học xong code thì toán kém đi. Nếu biết chắc cuối khóa sẽ có buổi ôn lại, bạn có dám cho nó học code lâu hơn không?
@studio
- Một vận động viên tập ba môn lần lượt, mỗi môn vài tháng. Hãy dùng câu chuyện đó để giải thích "độ quên" cho một người chưa học bài này, và nói rõ vì sao không so với ngày đầu.
- Trong bài, bước phục hồi lấy lại được 80%. Hãy tự suy công thức điểm dừng khi tỉ lệ ấy là $\rho$ bất kỳ, rồi thử $\rho=0$ và $\rho=0{,}8$ để kiểm tra.
- Bạn có một tổng ngân sách và bốn cách chống quên. Lập bảng so sánh sao cho công bằng: mỗi cách tiêu bao nhiêu, và điểm của từng kỹ năng ra sao?
@body

[[0 meaning]]
.why Mỗi lần dạy thêm một kỹ năng, mô hình thường mất bớt kỹ năng cũ. Bài này giúp bạn đo phần mất ấy, chọn đúng checkpoint để dạy lại, và quyết định nên dừng mỗi giai đoạn ở đâu khi biết trước sẽ có bước phục hồi.
.learn
- Tính độ quên của từng kỹ năng so với đỉnh mà nó từng đạt.
- Tìm điểm dừng của một giai đoạn, khi có và khi không có bước phục hồi.
- So chưng cất phục hồi với các cách chống quên khác trên cùng một ngân sách.
.pre Chương 8 về dây chuyền của Nemotron, NE1 về chi phí, MT3 về học tiếp mà không quên, MI2 về chọn teacher theo chỗ student còn thiếu.
.next Chương 9 lo chỗ chứa cho nhiều teacher cùng lúc, MR8 đi sâu hơn về đo sự quên, SY1 về cách kiểm tra năng lực cũ có còn không.
[[/]]

## NE3.1 | Một mô hình đi qua ba công đoạn

Hãy hình dung một mô hình học lần lượt ba thứ: toán, rồi code, rồi làm theo chỉ dẫn. Mỗi công đoạn nâng kỹ năng đang học lên, và thường bào mòn những kỹ năng đã học trước. [Chương 8](lesson:nemotron) kể cách Nemotron-Cascade 2 xử lý chuyện này: lấy chính các checkpoint cũ trong nhà làm teacher để dạy lại mô hình hiện tại, rồi mới huấn luyện tiếp.

Ở đây ta tách riêng phần ra quyết định. Có ba câu hỏi: **giữ checkpoint nào, dừng mỗi công đoạn khi nào, và phục hồi có đáng tiền không?**

Để có cái mà tính, ta tự đặt một bảng điểm. Đây là số ví dụ, không lấy từ báo cáo nào:

- Ban đầu: toán 60, code 50, chỉ dẫn 55.
- Sau công đoạn toán: toán 75, code 52, chỉ dẫn 54.
- Sau công đoạn code: toán 70, code 68, chỉ dẫn 50.
- Sau công đoạn chỉ dẫn: toán 66, code 64, chỉ dẫn 72.

Bạn thử nhìn riêng cột toán xem: nó lên tới 75 rồi tụt dần qua hai công đoạn sau.

[[5 anim]]
% scene=forget id=anim-ne-stage-selection-1
.lens Đỉnh của toán được đánh dấu lại trên hình. Khoảng từ dấu ấy xuống điểm cuối chính là độ quên. Bật bước phục hồi để xem khoảng ấy hẹp lại.
[[/]]

## NE3.2 | So với đỉnh, đừng so với ngày đầu

Nếu chỉ đặt mô hình cuối cạnh mô hình ban đầu, bạn sẽ thấy cả ba kỹ năng đều tăng và yên tâm đi ngủ. Nhưng toán từng đạt 75, giờ còn 66. Phần mất đi ấy có thật, chỉ là phép so sánh với ngày đầu đã che nó mất.

Vì vậy ta định nghĩa độ quên của một kỹ năng là điểm cao nhất nó từng đạt trừ điểm hiện tại. Gọi $S_{t,k}$ là điểm của kỹ năng $k$ sau công đoạn $t$, và $T$ là công đoạn cuối:

[[8 formula]]
% công thức (giữ nguyên): F_k=\max_{t\leq T} S_{t,k}-S_{T,k}
.cap Tìm đỉnh trong cả lịch sử của kỹ năng $k$, rồi trừ đi điểm lúc này.
[[/]]

Thay số vào: toán quên $75-66=9$ điểm, code quên $68-64=4$ điểm, còn chỉ dẫn quên $0$ vì nó vừa mới học xong.

Phục hồi thì mong được bao nhiêu? Trung bình điểm cuối là $(66+64+72)/3\approx67{,}3$. Giả sử ghép được đỉnh của từng kỹ năng vào một mô hình, ta có $(75+68+72)/3\approx71{,}7$. Khoảng cách $4{,}3$ điểm là **phần tối đa** mà một bước phục hồi từ các checkpoint này có thể nhắm tới, nếu student không vượt được teacher.

Có một cái bẫy trong chữ "đỉnh". Mỗi lần chấm đều có nhiễu, và khi chọn số lớn nhất trong nhiều lần chấm, bạn dễ chọn trúng lần gặp may. Vì thế đỉnh đo được thường cao hơn thực lực, giống người thắng 55 điểm ở [CS2](lesson:cs-benchmark-evidence), và độ quên tính từ đỉnh ấy cũng bị phóng to theo. Nếu bạn chấm 20 checkpoint rồi lấy cái cao nhất, hãy chấm lại riêng checkpoint đó trên một tập mới rồi mới gọi khoảng cách kia là "quên". [SY2](lesson:sy-selection-validity) giải thích kỹ hiện tượng này.

## NE3.3 | Teacher tốt nhất của từng môn

Biết đã quên gì rồi, ta đi tìm người dạy lại. Trong bảng, checkpoint có điểm trung bình cao nhất là checkpoint cuối. Nhưng nếu lấy nó dạy lại toán thì vô ích, vì chính nó là đứa vừa quên toán.

Cách chọn đúng là đọc bảng theo cột. Teacher toán lấy ở checkpoint sau công đoạn toán, teacher code lấy sau công đoạn code. Nemotron cũng theo lối ấy khi gọi bản SFT ban đầu về dạy toán.

Ngoài điểm số, bạn còn cần thử teacher **trên đúng kiểu tiền tố mà student sẽ đưa cho nó**. Một teacher giỏi giải bài từ đầu chưa chắc biết nhận xét một lời giải dở dang do student viết. [MI2](lesson:mi-teacher-complementarity) có cách thử cụ thể.

Dùng checkpoint của cùng một dây chuyền có cái tiện: chúng chung tokenizer, chung kiến trúc, và phân phối khá gần student nên tín hiệu dạy ít cực đoan. Mặt trái là chúng chung cả điểm mù. Nếu suốt dây chuyền mô hình chưa bao giờ biết hình học, không checkpoint nào dạy được phần đó.

## NE3.4 | Học code tới đâu thì nên dừng?

Checkpoint để dành cho teacher đã có, giờ tới câu hỏi thứ hai: dừng mỗi công đoạn khi nào. Càng luyện code lâu, mỗi giờ luyện thêm càng lời ít, trong khi toán vẫn mòn đều. Tới một lúc nào đó, phần lời thêm không bù nổi phần mất thêm. Đó là lúc nên dừng.

Ta viết điều này thành số. Giả sử sau $n$ đơn vị huấn luyện, code tăng $20\left(1-e^{-n/50}\right)$ điểm, còn toán giảm $0{,}06n$ điểm. Lấy đạo hàm theo $n$, mỗi đơn vị luyện thêm đem về $\frac{20}{50}e^{-n/50}=0{,}4\,e^{-n/50}$ điểm code và lấy đi $0{,}06$ điểm toán. Cho hai bên bằng nhau:

[[16 formula]]
% công thức (giữ nguyên): 0{,}4\,e^{-n/50}=0{,}06\ \Rightarrow\ n=50\ln\frac{0{,}4}{0{,}06}\approx 95
.cap Vế trái là phần code được thêm, vế phải là phần toán mất thêm. Giải ra điểm dừng khoảng 95 đơn vị.
[[/]]

Bước giải là chia hai vế cho $0{,}4$, lấy $\ln$, rồi nhân với $-50$. Tại đó code tăng $17{,}0$ điểm, toán mất $5{,}7$ điểm, lãi ròng $11{,}3$.

:::slow Vẫn còn lãi, sao đã phải dừng?
Lấy số tròn hơn. Bốn buổi học code lần lượt đem về 8, 4, 2, 1 điểm, và buổi nào cũng làm mất 3 điểm toán. Học cả bốn buổi: được 15, mất 12, vẫn lãi 3, nên nhìn tổng thì tưởng cứ học tiếp là tốt. Nhìn từng buổi thì khác: buổi thứ ba đem về 2 mà lấy đi 3. Dừng sau buổi thứ hai, bạn được 12, mất 6, lãi 6. Vì vậy ta so phần *thêm vào*, không so tổng.
:::

Bây giờ thêm một chi tiết: cuối dây chuyền có bước chưng cất lấy lại được 80% phần toán đã mất. Thiệt hại thật chỉ còn $0{,}2\times0{,}06n=0{,}012n$. Giải lại phương trình với $0{,}012$ thay cho $0{,}06$, ta được $n=50\ln\frac{0{,}4}{0{,}012}\approx175$. Lúc này code tăng $19{,}4$ điểm, toán mất ròng $2{,}1$ điểm, lãi $17{,}3$ trước khi trừ chi phí của chính bước phục hồi.

Đây là ý quan trọng nhất của bài: **biết trước sẽ có bước phục hồi làm thay đổi cách bạn huấn luyện các bước trước đó.** Bạn có thể đẩy mỗi chuyên môn đi xa hơn, miễn là giữ lại checkpoint để kéo về.

Nhưng đây cũng là một lần đặt cược. Thử hình dung bạn đã chạy tới $n\approx175$ mà bước phục hồi không lấy lại được gì: toán mất $10{,}5$ điểm, lãi chỉ còn khoảng $8{,}9$, tệ hơn cả khi dừng ở 95. Cho nên con số 80% phải đến từ một lần chạy thử nhỏ.

:::far Tính ngược từ cuối về đầu
Để chọn điểm dừng cho code, ta phải biết trước bước phục hồi phía sau làm được gì. Đó là cách nghĩ của lập trình động ở [R6](lesson:rl-dp): giá trị của một lựa chọn gồm cái nhận được ngay, cộng với giá trị của chỗ nó đưa ta tới. Ở bài ấy, ai chỉ nhìn phần thưởng trước mắt thì chọn $0{,}4$ và bỏ lỡ $0{,}9$. Ở đây, ai tối ưu riêng công đoạn code thì dừng ở 95 và bỏ lỡ 175.
:::

## NE3.5 | Dạy môn nào trước?

Cho tới giờ ta mặc định thứ tự là toán, code, chỉ dẫn. Thật ra đó cũng là một lựa chọn. Kỹ năng học trước phải chịu nhiều công đoạn bào mòn hơn, nên có lý do để đặt kỹ năng quan trọng nhất hoặc khó phục hồi nhất ở gần cuối. Lại có lý do ngược lại: kỹ năng nền giúp học kỹ năng sau dễ hơn, nên nó cần đứng đầu.

Lý lẽ hai bên đều nghe được thì phải thử. Ba công đoạn có $3!=6$ thứ tự, chạy hết ở quy mô nhỏ là khả thi. Sáu công đoạn có $6!=720$ thứ tự, lúc này bạn phải dựa vào giả thuyết để chọn vài thứ tự đáng thử. Dù cách nào, hãy ghi lại những thứ tự đã chạy. Nếu bạn mới chạy đúng một thứ tự thì chưa thể gọi nó là "tối ưu".

## NE3.6 | Phục hồi có đáng tiền không?

Câu hỏi thứ ba ở đầu bài giờ mới trả lời được, và nó bắt đầu từ việc tính đủ chi phí. Một bước phục hồi tốn: chỗ lưu checkpoint, máy chạy teacher trên các tiền tố của student, máy sinh rollout của student, công đánh giá, và cả những lần thử hỏng.

Còn tiền huấn luyện teacher? Checkpoint đã có sẵn, nên chi phí ấy bằng 0 **đối với quyết định này**. Nó không còn bằng 0 nếu bạn đem cả dây chuyền so với một phương án khác từ đầu. [NE1](lesson:ne-efficiency) phân biệt hai cách tính này.

Tiếp theo là chọn đối thủ cho xứng. Với cùng ngân sách, ít nhất có bốn cách để đặt cạnh nhau: phục hồi bằng chưng cất, trộn lại một phần dữ liệu cũ ngay trong từng công đoạn, lấy trung bình trọng số các checkpoint, hoặc huấn luyện mọi kỹ năng cùng lúc.

Nếu bạn chỉ so "có phục hồi" với "không làm gì", kết luận rút ra được cũng chỉ là phục hồi hơn không làm gì.

Khi lập bảng kết quả, hãy giữ đủ cả ba cột kỹ năng bên cạnh cột trung bình. Trung bình vẫn có thể tăng trong khi toán lặng lẽ tiếp tục giảm.

[[24 code]]
.title NE3 · Độ quên và điểm dừng
.prompt Bạn hãy tính tay trước: độ quên của ba kỹ năng, khoảng cách giữa trung bình cuối và trung bình ghép đỉnh, rồi hai điểm dừng. Sau đó đổi tỉ lệ phục hồi từ 80% xuống 50% và đoán xem điểm dừng nằm ở khoảng nào giữa 95 và 175.
.explain Chương trình tìm đỉnh theo từng cột, chỉ ra teacher cho mỗi kỹ năng, rồi giải điểm dừng khi không phục hồi và khi phục hồi 80%. Các dòng `assert` ở cuối đối chiếu với những số trong bài. Bảng điểm là số tự đặt, nên kết quả nói về cách tính chứ không nói về một mô hình thật.
[[/]]

[[25 conceptlab]]
% model=retention id=clab-ne-stage-selection
.lens Ở đây hai việc giành nhau một tham số. Tăng trọng số của việc mới rồi xem loss của việc cũ tăng lên thế nào. Mỗi checkpoint bạn chọn là một điểm trên sự đánh đổi ấy.
[[/]]

[[26 summary]]
.items
- Đo quên so với đỉnh từng đạt, và chấm lại đỉnh ấy trên dữ liệu mới trước khi tin nó.
- Chọn teacher riêng cho từng kỹ năng. Checkpoint có trung bình cao nhất thường không phải người dạy tốt nhất cho môn đã bị quên.
- Khi phục hồi được 80% phần quên, giai đoạn chuyên môn trong ví dụ nên chạy dài gần gấp đôi. Tỉ lệ 80% ấy phải được đo trước.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Điểm toán lần lượt là 60, 75, 70, 66. Độ quên của toán bằng bao nhiêu?
A) $-6$
*B) $9$
C) $6$
D) $15$
E: Lấy đỉnh trừ hiện tại: $75-66=9$. Con số $6$ là mức tăng so với ban đầu, nó che mất phần đã quên.

Q: Bạn muốn dạy lại toán cho mô hình cuối. Nên lấy checkpoint nào làm teacher?
*A) Checkpoint sau giai đoạn toán
B) Checkpoint cuối, vì trung bình cao nhất
C) Checkpoint ban đầu, vì chưa quên gì
D) Checkpoint nào cũng được, vì chung kiến trúc
E: Ta đọc bảng theo cột toán, và đỉnh $75$ nằm ngay sau giai đoạn toán. Checkpoint cuối có trung bình cao nhờ các môn khác.

Q: Mỗi đơn vị luyện thêm đem về $0{,}4e^{-n/50}$ điểm code và lấy đi $0{,}06$ điểm toán. Nên dừng ở $n$ gần bằng bao nhiêu?
A) 50
B) 20
C) 175
*D) 95
E: Cho hai bên bằng nhau: $n=50\ln(0{,}4/0{,}06)\approx94{,}9$. Sau điểm đó, phần toán mất thêm lớn hơn phần code được thêm.

Q: Giờ biết chắc bước phục hồi lấy lại được 80% phần toán đã quên. Điểm dừng thay đổi ra sao?
A) Sớm hơn, vì phải chừa chỗ để phục hồi
B) Không đổi, vì code vẫn học như cũ
*C) Muộn hơn, khoảng 175
D) Về 0, vì đằng nào cũng dạy lại
E: Thiệt hại của mỗi đơn vị chỉ còn $0{,}2\times0{,}06=0{,}012$, nên phần lời của code cần nhiều thời gian hơn mới tụt xuống ngang mức ấy.

Q: Chấm 20 checkpoint rồi lấy điểm cao nhất. Vì sao con số ấy thường cao hơn thực lực?
A) Vì các checkpoint sau có nhiều tham số hơn
*B) Vì ta chọn số lớn nhất trong nhiều lần đo có nhiễu
C) Vì độ quên có thể âm
D) Vì teacher chấm sai
E: Số lớn nhất thường là số được nhiễu đẩy lên. Chấm lại đúng checkpoint đó trên tập mới sẽ cho con số đáng tin hơn.

Q: Một báo cáo chỉ so "có phục hồi" với "không làm gì" và thấy phục hồi tốt hơn. Ta được phép kết luận điều gì?
A) Phục hồi là cách chống quên tốt nhất
B) Thứ tự các giai đoạn đã tối ưu
C) Chi phí huấn luyện teacher bằng 0
*D) Phục hồi tốt hơn việc không làm gì
E: Muốn nói nó tốt nhất, bạn phải đặt nó cạnh các cách khác, như trộn lại dữ liệu cũ hay lấy trung bình trọng số, trên cùng ngân sách.
[[/]]
