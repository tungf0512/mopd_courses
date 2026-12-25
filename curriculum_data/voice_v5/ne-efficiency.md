@lesson ne-efficiency | NE1 | Đo Hiệu quả Huấn luyện: Steps, Samples, Compute, Time-to-Target & Teacher Costs
@sig frameworkmap.meaning.h3.p.anim.conceptlab.h3.p.formula.p.h3.p.h3.p.h3.p.formula.p.h3.p.h3.p.code.h3.p.summary.reflist.h3.p.quiz
@title
Đo hiệu quả huấn luyện: rẻ hơn theo nghĩa nào?
@short
Đo hiệu quả huấn luyện
@lede
Phương pháp A đạt mục tiêu sau 30 bước, phương pháp B cần 100 bước. Ai rẻ hơn? Khoan trả lời. Trong bài này bạn sẽ gặp một trường hợp mà A sinh gấp sáu lần số token của B.
@studio
- Giải thích cho một bạn đang rất hào hứng với đường cong học: vì sao 30 bước cập nhật có thể tốn hơn 100 bước?
- Tự tính lại các con số trong bài: 3,84 triệu và 0,64 triệu token, mốc 10 của lần đầu chạm mục tiêu, chi phí 1.000 và 200 cho mỗi student.
- Bạn sắp báo cáo rằng một bước phục hồi kỹ năng "nhanh và rẻ". Hãy viết tấm thẻ hiệu quả đi kèm: mục tiêu gồm những ngưỡng nào, bấm giờ từ đâu, teacher tính thế nào, và làm gì với những lần chạy chưa đạt?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why "Hiệu quả hơn" là một trong những câu được viết nhiều nhất và được định nghĩa ít nhất trong các báo cáo. Bài này giúp bạn hỏi đúng hai điều: đang tính theo đơn vị nào, và tính cho tới khi đạt cái gì.
.learn
- Lập sổ đếm token đã sinh, đã nhận và đã dùng để học, rồi phân biệt số bước với GPU-giờ và thời gian thật.
- Xác định lần đầu chạm mục tiêu, xác nhận nó, và ghi đúng những lần chạy chưa đạt.
- Tính chi phí teacher theo ba cách nhìn, và phân biệt phục hồi kỹ năng cũ với học kỹ năng mới.
.pre Chương 8 về phép so 52 bước với 160 bước còn bỏ ngỏ. Khi cần thì mở lại S1 về đếm phép tính, OP3 về một bước cập nhật thật, CS1 về chọn ngân sách để so, CS2 về so đúng đối thủ.
.next NE2 về thời gian các việc chờ nhau, U6 về việc đổ thêm máy cho RL, MR3 về chỗ MOPD tốn tiền, MR8 về đo sự quên, MR9 về đánh giá.
[[/]]

## NE1.1 | "Hiệu quả" đang chia cho cái gì?

Xe đi 100 km hết 5 lít xăng, xe khác đi cùng quãng đường ấy trong 40 phút. Xe nào hiệu quả hơn? Câu hỏi chưa trả lời được, vì một bên tính theo xăng, một bên tính theo thời gian. Huấn luyện mô hình cũng vậy. Khi nghe "phương pháp này chỉ cần 30 bước", ta mới biết đúng một điều: tham số được cập nhật 30 lần. Mỗi lần như thế dùng bao nhiêu prompt, bao nhiêu token, gọi teacher mấy lượt, dùng lại dữ liệu mấy vòng thì ta chưa biết. Vì vậy hãy nói rõ bạn đang tính theo bước, theo mẫu, theo khối lượng tính toán hay theo thời gian. Thắng ở một trục chưa cho biết gì về ba trục còn lại.

Với OPD còn một chỗ dễ nhầm nữa. Một câu trả lời dài 500 token được teacher nhận xét ở cả 500 chỗ, nên nghe như ta có 500 mẫu. Thật ra các token ấy nằm trong cùng một câu, token sau phụ thuộc token trước, nên chúng không độc lập. Teacher cũng có thể sai, và thường chỉ một số ít vị trí mang phần lớn tín hiệu. Tín hiệu dày là một lợi thế, nhưng nó không thay cho việc đo chất lượng cuối cùng và đếm công việc đã làm để tới được đó.

[[4 anim]]
% scene=budget id=anim-ne-efficiency-1
.lens Tổng luôn là 100 đơn vị. So hai kế hoạch đầu với kế hoạch có teacher đắt gấp đôi, xem phần nào bị cắt.
[[/]]

[[5 conceptlab]]
% model=cost id=ne-efficiency-lab-1
.lens Tìm số máy làm thời gian ngắn nhất. Sau đó nhân thời gian với số máy: tổng giờ máy ở điểm ấy có thấp nhất không?
[[/]]

## NE1.2 | Lập sổ công việc trước khi nói chuyện tiền

Muốn so chi phí, trước hết phải đếm việc, vì giá của mỗi việc còn đổi theo máy và theo nhà cung cấp. Ta bắt đầu từ khoản dễ thấy nhất là token sinh ra. Ở bước cập nhật thứ $k$, bạn có $B_k$ prompt. Prompt thứ $i$ được sinh $G_{ki}$ câu trả lời, và câu thứ $j$ của nó dài $L_{kij}$ token. Cộng hết lại:

[[8 formula]]
% công thức (giữ nguyên): N_{\mathrm{gen}}=\sum_k\sum_{i=1}^{B_k}\sum_{j=1}^{G_{ki}}L_{kij}.
.cap Cộng độ dài của mọi câu trả lời, qua mọi prompt và mọi bước cập nhật.
[[/]]

Nếu mọi prompt đều sinh $G_k$ câu và độ dài trung bình là $\bar L_k$, bước ấy tốn đúng $B_kG_k\bar L_k$ token. Dùng độ dài đo được thì đây là phép đếm. Dùng độ dài dự đoán thì nó là ước lượng để lên kế hoạch.

Khoản này đơn giản, nhưng từ "mẫu" thì lắm nghĩa, nên sổ của bạn cần nhiều cột: số prompt khác nhau, số lần rút prompt, số câu đã sinh, số token đã sinh, số câu được nhận, số token thật sự dùng để học, số bước cập nhật thành công. Mỗi cột trả lời một chuyện khác. Một prompt chạy lại ba lần vẫn là một prompt. Một câu bị loại vẫn đã tốn tiền sinh và tiền chấm. Cho student học một câu qua hai epoch thì tăng việc huấn luyện, còn số token sinh ra không đổi.

Có những khoản hay bị quên vì chúng không hiện trong đường cong học. Teacher chỉ gửi về một con số cho mỗi token, nhưng để có con số đó nó phải đọc cả đề bài và toàn bộ câu. Ngoài ra còn mô hình tham chiếu, mô hình giá trị, mô hình chấm phần thưởng, bộ kiểm chứng và môi trường, rồi đồng bộ trọng số, đánh giá, ghi checkpoint. Hãy tách riêng từng công đoạn: đọc prompt, sinh token, chấm, và lượt xuôi ngược của student. Sau này đổi hệ thống, bạn chỉ cần thay giá của từng công đoạn, khỏi đếm lại từ đầu.

## NE1.3 | 30 bước mà tốn hơn 100 bước

Giờ dùng cuốn sổ cho câu hỏi ở đầu bài. Lấy hai công thức huấn luyện tự đặt, không phải cấu hình của Nemotron. A chạy 30 bước, mỗi bước 128 prompt, mỗi prompt một câu, trung bình 1.000 token một câu. B chạy 100 bước, mỗi bước 32 prompt, cũng một câu, trung bình 200 token. Nhân ra, A sinh $30\times128\times1000=3\,840\,000$ token, còn B sinh $100\times32\times200=640\,000$ token. A có ít bước hơn hẳn mà sinh gấp **sáu lần** số token.

Nếu trên hệ thống của bạn mỗi bước của A mất 40 giây và mỗi bước của B mất 5 giây, thì A mất 1.200 giây, B mất 500 giây, chưa kể những việc nằm ngoài đồng hồ.

Ví dụ này không có nghĩa là A tệ hơn, vì ta chưa nói A và B đạt chất lượng nào. Có hai cách so cho đàng hoàng. Cách thứ nhất: chọn một mức chất lượng, rồi so công việc mỗi bên bỏ ra để tới được mức ấy. Cách thứ hai: chọn một ngân sách, rồi so chất lượng mỗi bên đạt được khi tiêu hết ngân sách. Đây là hai câu hỏi khác nhau, dẫn tới hai thí nghiệm khác nhau, như [CS1](lesson:cs-ablation-design) đã giải thích.

## NE1.4 | Phép tính, giờ máy và đồng hồ treo tường

Đếm token xong, ta quy ra tính toán và thời gian. Ở đây có ba đại lượng rất hay bị dùng thay nhau. FLOPs là số phép tính, đếm theo một quy ước đã nói trước. GPU-giờ là số GPU nhân với số giờ bạn giữ chúng, tức thứ bạn phải trả tiền: $n$ máy trong $T$ giờ là $nT$. Thời gian thật là số giờ trên đồng hồ treo tường, từ lúc bắt đầu tới lúc xong.

Lần chạy dùng 8 GPU trong 1 giờ tốn 8 GPU-giờ, lần chạy dùng 2 GPU trong 2 giờ chỉ tốn 4. Lần đầu xong sớm gấp đôi và cũng đắt gấp đôi. Nếu hai lần chạy dùng hai loại GPU khác nhau, bạn còn phải quy đổi trước khi cộng hay so.

Một lỗi phổ biến là cộng thời gian của từng công đoạn rồi gọi tổng ấy là thời gian thật. Khi việc sinh câu, chấm và huấn luyện chạy gối lên nhau, cách cộng đó tính trùng phần gối. Với FLOPs thì ngược lại: việc chạy song song vẫn là việc phải làm, nên vẫn cộng đủ.

Cũng đừng dừng ở con số token mỗi giây. Tăng batch hay dùng dữ liệu cũ hơn có thể đẩy tốc độ lên mà mô hình lại học chậm đi, nên thời gian để đạt chất lượng mong muốn chưa chắc giảm. [NE2](lesson:ne-scheduling) phân tích chuyện các công đoạn chờ nhau, còn [S1](lesson:sys-accounting) chỉ ra khác biệt giữa đếm phép tính và đo thời gian thật.

## NE1.5 | Khi nào thì được bấm dừng đồng hồ?

"Chi phí để đạt 80 điểm" chỉ có nghĩa khi bạn quy định trước thế nào là đạt. Hãy đặt mục tiêu $\tau$ trước khi nhìn đường cong, và khóa luôn chỉ số, bộ đề, ngân sách sinh câu, cách chấm và lịch đánh giá. Gọi $Q_k$ là điểm đo được khi đã tiêu tổng chi phí $C_k$. Lần đầu quan sát thấy đạt mục tiêu là:

[[16 formula]]
% công thức (giữ nguyên): C_{\tau}^{\mathrm{obs}}=\min\{C_k:Q_k\geq\tau\}.
.cap Trong các lần đánh giá có điểm từ $\tau$ trở lên, lấy lần có chi phí nhỏ nhất.
[[/]]

Thử với số. Bạn đánh giá ở các mức chi phí 0, 10, 20, 30 và được điểm 70, 81, 79, 83. Mục tiêu là 80. Lần đầu chạm mục tiêu là ở chi phí 10. Thế nhưng ngay lần sau điểm lại tụt xuống 79, nên lần chạm đầu có thể chỉ là một cú may.

Để tránh ăn mừng sớm, nhiều người đặt thêm quy tắc xác nhận, ví dụ phải đạt hai lần liên tiếp. Theo quy tắc ấy, tới chi phí 30 mục tiêu *vẫn chưa* được xác nhận, vì hai lần đạt ở 10 và 30 không liền nhau. Quy tắc này lọc bớt những cú nhảy lẻ loi, nhưng nó chưa phải là một bảo đảm thống kê. Bạn cũng đừng kẻ đường thẳng giữa 70 và 81 rồi báo cáo rằng mô hình đạt mục tiêu ở chi phí 9, vì không ai đo ở đó.

Nếu một lần chạy hết ngân sách mà chưa đạt thì sao? Hãy ghi "chưa đạt cho tới $C_{\max}$". Trong thống kê, dữ liệu như vậy gọi là bị chặn bên phải: bạn biết chi phí thật lớn hơn $C_{\max}$ nhưng không biết lớn hơn bao nhiêu. Điền bừa một con số là sai, mà lặng lẽ bỏ nó ra khỏi trung bình cũng sai, vì khi đó bạn chỉ tính trung bình trên những lần may mắn.

Còn vài điều cần nói trước cho rõ. Đồng hồ bắt đầu từ đâu: từ checkpoint có sẵn, từ lúc nạp dữ liệu, hay gồm cả việc tạo teacher? Thời gian đánh giá có tính không? Nếu mục tiêu gồm hai ngưỡng, toán đạt $\tau_{\text{math}}$ và làm theo chỉ dẫn đạt $\tau_{\text{IF}}$, thì cả hai phải đạt tại **cùng một checkpoint**. Checkpoint này giỏi toán, checkpoint kia nghe lời, không có nghĩa là bạn có một mô hình làm được cả hai. Và vì đánh giá nhiều lần rồi chọn checkpoint đẹp nhất cũng là một dạng chọn lọc, hãy xác nhận lại trên bộ đề riêng với vài lần huấn luyện độc lập, theo [MR9](lesson:mr9).

:::far Lần chạy bị bỏ và câu viết dở bị bỏ
Lặng lẽ xóa những lần chưa đạt tức là chỉ nhìn những lần sống sót. Lỗi này còn quay lại hai lần nữa. [NE2](lesson:ne-scheduling) gặp nó khi loại các câu hết giờ khỏi mẫu số. [DS2](lesson:ds-recovery) viết nó thành công thức: thứ bạn nhìn thấy tỉ lệ với phân phối gốc nhân xác suất được giữ lại. Ở cả ba chỗ, câu nên hỏi đầu tiên là những gì đã biến mất có điểm gì chung.
:::

## NE1.6 | Teacher có miễn phí không?

Câu hỏi bấm giờ từ đâu nặng nhất ở chỗ teacher. Khi đã có sẵn teacher trong tay, chỉ tính chi phí huấn luyện thêm một student là một cách nhìn hợp lý. Nhưng nếu bạn viết "rẻ hơn làm từ đầu", người đọc có quyền hỏi: thế tiền tạo ra teacher đâu? Gọi $C_T$ là chi phí cố định để tạo nhóm teacher, $C_S$ là chi phí cho mỗi student, và nhóm teacher được dùng cho $M$ student. Chia đều ra, mỗi student gánh $C_T/M+C_S$.

Với $C_T=900$ và $C_S=100$, một student phải gánh 1.000 đơn vị. Nếu chín student dùng chung, mỗi em chỉ còn 200. Cùng một công việc mà con số chênh năm lần, chỉ do cách chia. Tổng chi phí thì vẫn là $C_T+MC_S$, nên hãy báo cả hai cách nhìn và nói rõ bạn chia thế nào. Nếu các teacher vốn là sản phẩm phụ của một quá trình đằng nào cũng phải chạy, cẩn thận kẻo tính trùng.

Hai khoản nữa hay rơi khỏi sổ. Khoản thứ nhất là chi phí *chạy* teacher để chấm student. Nó nằm trong $C_S$, kể cả khi bạn không tính tiền *tạo* teacher. Khoản thứ hai là những lần dò siêu tham số và những lần chạy hỏng. Lần chạy đẹp nhất có thể rất rẻ, còn cả đợt nghiên cứu tìm ra nó thì không.

## NE1.7 | Nhớ lại dễ hơn học mới

Hai người cùng học một bản nhạc trong một tuần. Một người từng chơi bản ấy hồi nhỏ, người kia chưa từng nghe. Bạn sẽ không so tốc độ của họ để đánh giá phương pháp dạy. Trong huấn luyện mô hình cũng có hai việc như vậy. *Phục hồi* là lấy lại kỹ năng mô hình từng có, bị mòn sau khi chuyên sâu vào việc khác. *Khám phá* là học điều mà cả mô hình ban đầu lẫn các teacher đều chưa làm được. Đừng vẽ chúng trên cùng một đường cong. Bước MOPD giữa đường của Nemotron thuộc loại thứ nhất, nên tốc độ của nó chưa nói gì về loại thứ hai.

Còn nếu muốn kiểm tra "tín hiệu dày giúp học nhanh", hãy giữ nguyên điểm xuất phát và tập prompt, so các phương án dưới cùng loại ngân sách, và ghi ra mọi thứ khác đã thay đổi: quyền dùng teacher, loss, batch, cách lấy mẫu. Bất cứ thứ nào trong số đó cũng có thể là lời giải thích thật.

Gom lại, một tấm thẻ hiệu quả nên có: mục tiêu và các điều kiện kèm theo, checkpoint xuất phát, lý lịch dữ liệu và teacher, số bước thành công, số câu và token đã sinh, đã nhận, đã dùng, chi phí teacher và bộ chấm, phần cứng và phần mềm, thời điểm bấm giờ, quy tắc chọn checkpoint, số lần huấn luyện độc lập, và những lần chưa đạt. [Chương 8](lesson:nemotron) dùng tấm thẻ này để đọc báo cáo Nemotron mà không phải đoán tốc độ. [CS2](lesson:cs-benchmark-evidence) giúp bạn so đúng đối thủ và đúng đơn vị.

[[22 code]]
.title NE1 · Token, lần đầu chạm mục tiêu và chi phí teacher
.prompt Tính tay tổng token và tổng thời gian của A và B, rồi tìm lần đầu chạm mục tiêu 80. Sau đó đổi điểm ở chi phí 20 từ 79 thành 80. Hai cách xác nhận sẽ cho kết quả gì?
.explain Mã làm lại phép đếm token, thời gian, lần đầu chạm mục tiêu và cách chia chi phí teacher trên số tự đặt. `None` nghĩa là chưa được xác nhận trong khoảng đã đo. Chi phí tạo teacher, chấm, đánh giá và đồng bộ của A và B nằm ngoài ví dụ này, nên đừng đọc nó như chi phí thật của một hệ thống.
[[/]]

## NE1.8 | Chọn mục tiêu sau khi đã thấy đường cong

Có một cách rất dễ để phương pháp nào cũng "nhanh hơn": vẽ hai đường cong, tìm mức điểm mà đường của mình chạm tới trước, rồi gọi đó là mục tiêu. Người làm có khi không cố ý. Cách phòng là hẹn trước mục tiêu, loại chi phí, quy tắc xác nhận và cách xử lý những lần chạy chưa đạt. Cũng nên nhớ rằng nhìn đường cong nhiều lần thì cơ hội gặp một cú may sẽ tăng, và khoảng tin cậy tính cho một thời điểm hay quy tắc hai lần liên tiếp đều chưa tính tới chuyện đó. [SY2](lesson:sy-selection-validity) bàn về việc nhìn nhiều lần và tổng ngân sách dò tìm. [SY1](lesson:sy-retention-evidence) thêm các ngưỡng về chất lượng và giữ kỹ năng cũ. Khi báo cáo, hãy đặt ba thứ cạnh nhau: thời gian, bằng chứng về chất lượng, và bạn đã chọn lần chạy ấy như thế nào.

[[25 summary]]
.items
- Bước, mẫu, token, phép tính và thời gian là những trục khác nhau. Nói "hiệu quả" thì phải nói theo trục nào.
- Mục tiêu, lúc bấm giờ và cách ghi những lần chưa đạt phải định trước. Chúng quyết định kết quả so sánh không kém gì phương pháp.
- Chi phí tạo, chọn và chạy teacher là ba khoản riêng. Khi nói về phục hồi kỹ năng, mọi phương án phải xuất phát từ cùng một checkpoint.
[[/]]

[[26 reflist]]
[[/]]

## NE1.9 | Trung bình đạt ngân sách, từng yêu cầu thì chưa

Câu hỏi "tính theo cái gì" không hết khi huấn luyện xong. Lúc mô hình đã đem ra dùng, nó quay lại dưới dạng một giới hạn chi phí. Giả sử 75% yêu cầu là dễ, 25% là khó. Bạn cho câu dễ dùng mức chi phí 1, câu khó dùng mức 3. Trung bình là $0{,}75\times1+0{,}25\times3=1{,}5$. Nếu quy định của sản phẩm là "trung bình không quá $1{,}5$" thì bạn đạt. Nhưng nếu quy định là "không yêu cầu nào được quá $1{,}5$", bạn vi phạm ở đúng một phần tư số yêu cầu. Hai câu nghe gần giống nhau mà cho phép những cách làm khác hẳn nhau. Giới hạn theo token, theo thời gian chờ và theo tiền cũng vậy, mỗi loại loại ra những phương án khác nhau.

[KC1](lesson:kc-effort-budgets) định nghĩa đường biên giữa chất lượng và chi phí, cùng cách phạt khi mô hình tiêu quá ngân sách. Lúc báo cáo, hãy ghi cả mức đã yêu cầu lẫn mức thật sự đã tiêu. Và nếu hệ thống cho phép dừng một câu dở dang rồi chạy tiếp ở vòng sau, đừng vội tính đó là tiết kiệm. Phần chạy tiếp, phần teacher chấm và chất lượng đạt được đều phải nằm trong sổ.

[[29 quiz]]
.qs
Q: A sinh $30\times128\times1\times1000$ token, B sinh $100\times32\times1\times200$ token. A sinh gấp mấy lần B?
A) 0,3
*B) 6
C) 1
D) 30
E: $3\,840\,000/640\,000=6$. Tỉ số 0,3 là tỉ số giữa số bước, và nó không cho biết gì về số token.

Q: Đánh giá ở chi phí 0, 10, 20, 30 được điểm 70, 81, 79, 83. Mục tiêu là 80. Lần đầu quan sát thấy đạt là ở đâu?
A) 20
B) 30
*C) 10
D) Chưa đạt lần nào
E: Ở chi phí 10, điểm là 81. Mô hình có thể đã vượt 80 sớm hơn một chút, nhưng ta không đo ở giữa nên không đoán.

Q: Vẫn đường cong ấy, nhưng quy tắc là phải đạt hai lần liên tiếp. Tới chi phí 30, kết luận là gì?
A) Đã xác nhận ở 10
B) Đã xác nhận ở 20
C) Đã xác nhận ở 30
*D) Chưa xác nhận được
E: Hai lần đạt ở 10 và 30 bị ngắt bởi điểm 79. Hãy ghi "chưa đạt cho tới 30", đừng bỏ lần chạy này ra khỏi báo cáo.

Q: Tạo teacher tốn 900, mỗi student tốn thêm 100. Chín student dùng chung nhóm teacher. Mỗi student gánh bao nhiêu?
*A) 200
B) 1.000
C) 900
D) 111
E: $900/9+100=200$. Đây là một cách chia chi phí, còn tổng số việc phải làm vẫn là $900+9\times100=1800$.

Q: Việc chấm và việc sinh câu chạy song song hoàn toàn, trên máy riêng. Cộng thời gian hai việc để ra thời gian thật thì sao?
A) Luôn đúng
*B) Tính trùng phần chạy gối lên nhau
C) Đúng, nếu cùng batch
D) Đúng, nếu mỗi prompt một câu
E: Thời gian thật đi theo chuỗi việc dài nhất. Tổng thời gian các công đoạn chỉ cho biết khối lượng công việc.

Q: Checkpoint A đạt ngưỡng toán, checkpoint B đạt ngưỡng làm theo chỉ dẫn. Bạn đã đạt mục tiêu gồm cả hai ngưỡng chưa?
A) Rồi
B) Rồi, vì hai checkpoint cùng gốc
*C) Chưa, một checkpoint phải đạt cả hai
D) Rồi, nếu trung bình đủ cao
E: Bạn chỉ đem dùng được một mô hình mỗi lần. Ghép điểm đẹp của hai mô hình là tả một mô hình không tồn tại.
[[/]]
