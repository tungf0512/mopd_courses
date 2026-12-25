# rs-search
## Mười sáu lần thử, một chỗ nộp
Bạn thi lập trình cùng một mô hình ngôn ngữ. Gặp một bài khó, nó viết đúng 10% số lần. Máy rảnh cả đêm, nên bạn cho nó viết 16 lời giải. Khả năng có ít nhất một lời giải đúng trong đống ấy là 1 − 0,9¹⁶ ≈ 0,815, nghe rất yên tâm.

Nhưng ban tổ chức chỉ nhận một bài. Bạn phải chỉ tay vào một trong 16 lời giải, và nếu không có cách nào phân biệt chúng thì bạn lại quay về 10%. [SD6](lesson:sd-decisions) đã tách hai việc này: một người viết, một người chọn. Hôm nay ta cho hai người ấy làm việc cùng nhau ngay trong lúc viết. Đó là **tìm kiếm lúc chạy**: tiêu thêm tính toán để thử nhiều nhánh, có một bộ chấm dẫn đường, và không sửa trọng số nào.

## Ba mức tìm kiếm
- **Sinh N lời giải rồi chọn** (best-of-N). Bộ chấm chỉ xem lời giải đã xong.
- **Tìm theo chùm trên các bước nghĩ.** Ở mỗi bước, viết vài cách đi tiếp, chấm, giữ lại vài cách tốt nhất. Đây là beam search ở [SD4](lesson:sd-search), chỉ khác là đơn vị là một ý thay vì một token, và điểm đến từ bộ chấm thay vì từ xác suất của chuỗi.
- **Tìm trên cây kiểu MCTS.** Mỗi nút là một lời giải viết dở. Lượt tới đi vào nhánh nào thì do điểm và số lượt ghé quyết định, đúng vòng chọn, mở rộng, đánh giá, mang ngược lên ở [W3](lesson:wm-muzero). Nhánh tệ được bỏ, nhánh hay được đào sâu, và ta được phép quay lui.

Chấm sớm lợi bao nhiêu? Ta tính trên một mô hình đồ chơi, với các xác suất tự đặt. Lấy một bài bốn bước, mỗi bước đúng với xác suất 0,5, sai một bước là hỏng. Viết trọn một lời giải thì đúng 0,5⁴ = 0,0625. Ta có tiền cho 16 bước và tạm cho bộ chấm hoàn hảo. Viết bốn lời giải trọn rồi chọn: 1 − (15/16)⁴ ≈ 0,228. Còn nếu ở mỗi bước ta thử bốn cách rồi giữ một cách đúng, mỗi bước qua được với xác suất 1 − 0,5⁴ = 0,9375, và cả bài được 0,9375⁴ ≈ 0,772.

Cùng 16 bước mà từ 0,228 lên 0,772, vì ta không phí công viết tiếp trên một bước đã hỏng. [Tree of Thoughts](https://arxiv.org/abs/2305.10601) làm việc này với trò chơi 24: ba bước, mỗi bước giữ năm ứng viên. Bài báo cho biết GPT-4 viết một mạch chỉ giải được 4%, lấy câu tốt nhất trong 100 lời giải một mạch được 49%, còn tìm theo cây được 74%. So với 49% thì công bằng hơn, vì cách ấy cũng được thử nhiều lần.

## Không có gì để chấm thì không có tìm kiếm
Con số 0,772 đứng trên một người chấm hoàn hảo ở **từng bước**. Đổi sang người chấm nhận 90% bước đúng và nhận nhầm 30% bước sai, cả bài còn 0,290. Người chấm kém hơn nữa, nhận 70% bước đúng và 50% bước sai, thì chỉ còn 0,112, thua cả cách chờ viết xong mới chấm. Vậy chấm sớm chỉ lợi khi chấm sớm được cho đúng.

Bộ chấm có thể đến từ ba chỗ:

- **Verifier**: so đáp số, chạy bộ test, trình kiểm tra chứng minh. Đáng tin nhất, nhưng chỉ có ở vài lĩnh vực, và [VR2](lesson:vr-verifiers) đã kể nó vẫn sai ở đâu.
- **Mô hình chấm từng bước**: PRM trả lời "bước này có hợp lệ không", value model trả lời "từ đây có đi tới đích không". [RM6](lesson:rm-process) cho thấy hai câu ấy có thể ngược nhau. Để dẫn đường, bạn cần câu thứ hai nhiều hơn.
- **Chính mô hình**: tự chấm, như Tree of Thoughts, hoặc bỏ phiếu theo đáp án, tức [self-consistency](https://arxiv.org/abs/2203.11171). Rẻ và dùng được ở mọi nơi, nhưng người chấm mắc đúng những hiểu lầm của người viết.

## Trần do bộ chấm đặt ra
Giờ quay lại mô hình đúng 10%, và một bộ chấm nghe khá tốt: nhận 90% câu đúng, nhận nhầm 5% câu sai. Đếm trên 1000 lời giải, như cách đếm nhãn hiếm ở [PB1](lesson:pb-events). Có 100 câu đúng, 90 câu được nhận. Có 900 câu sai, 45 câu lọt. Trong 135 câu được nhận, 90 câu đúng, tức **hai phần ba**.

Gọi s là tỉ lệ mô hình viết đúng, r là tỉ lệ nhận câu đúng, f là tỉ lệ nhận nhầm câu sai:

$$P(\text{đúng}\mid\text{được nhận})=\frac{s\,r}{s\,r+(1-s)\,f}$$

Trong công thức không có N. Nhiều người nghĩ thử thêm thì câu nộp ra đáng tin hơn. Nghĩ vậy rất tự nhiên, vì khả năng *có* câu đúng quả thật tiến tới 1. Nhưng câu sai lọt lưới cũng nhiều lên theo cùng tỉ lệ. Ta nộp ngẫu nhiên một câu được nhận, không có câu nào thì bỏ trống:

- N = 1: nộp đúng 0,090, nộp sai 0,045, bỏ trống 0,865.
- N = 16: nộp đúng 0,601, nộp sai 0,301.
- N = 64: nộp đúng 0,667, nộp sai 0,333.

Thử nhiều chỉ lấp những chỗ bỏ trống. Xác suất nộp một câu sai tăng từ 0,045 lên 0,333, và nộp đúng dừng ở hai phần ba. Muốn nâng trần thì phải siết f: hạ từ 5% xuống 0,5% cho trần 0,952, còn bắt trọn 100% câu đúng mà giữ f = 5% chỉ cho 0,690. Đây cũng là điều [FN1](lesson:fn-binary-group) đã thấy ở phần thưởng của RL: khi câu đúng hiếm, chống nhận nhầm quan trọng hơn chống bỏ sót.

[AlphaCode](https://arxiv.org/abs/2203.07814) sống bằng đúng cơ chế này. Nó sinh rất nhiều chương trình, chạy các test ví dụ trong đề và loại khoảng 99%, rồi gom những chương trình cho cùng đầu ra thành cụm, mỗi cụm nộp một bài. Nhóm tác giả cũng kiểm tay các bài đã qua hết test. Ở bộ đề APPS, 60% bài họ kiểm hóa ra vẫn sai. Với bộ CodeContests có trung bình hơn 200 test mỗi đề, con số ấy còn 4%.

## Khi câu điểm cao nhất là câu lách
Trần còn là trường hợp dễ chịu. Giả sử bộ chấm cho điểm thay vì gật hay lắc, và 1% lời giải là loại sai nhưng luôn được điểm cao nhất, chẳng hạn nó tìm ra cách làm test tự báo thành công. Ta nộp câu điểm cao nhất.

Với N = 4, nộp đúng 0,284. Với N = 19, lên đỉnh 0,518. Với N = 64, tụt còn 0,352. Với N = 256, chỉ còn 0,051, vì gần như chắc chắn trong đống có một câu lách. Càng tìm kỹ, bạn càng tìm ra lỗ hổng của người chấm. Đó là đường cong tối ưu quá đà ở [RM4](lesson:rm-overoptimization), lần này không cần huấn luyện gì cả. Trong nghiên cứu của [Snell và cộng sự](https://arxiv.org/abs/2408.03314), tìm theo chùm trên các câu dễ cũng kém đi khi ngân sách lớn dần, và họ quy cho việc khai thác quá mức bộ chấm.

## Rộng hay sâu?
Bạn có 6400 token. Viết 4 lời giải dài 1600, hay 16 lời giải ngắn 400? [N6](lesson:n-reason) đã đặt câu hỏi này ở mục N6.6, giờ ta tính thử với bộ chấm hoàn hảo.

Câu dễ: mỗi lần dài đúng 0,35, mỗi lần ngắn đúng 0,30, vì 400 token gần như đã đủ. Bốn lần dài cho 0,821, mười sáu lần ngắn cho 0,997. Câu khó: lời giải ngắn bị cắt trước khi kịp xong nên chỉ đúng 0,01, lời giải dài đúng 0,20. Bốn lần dài cho 0,590, mười sáu lần ngắn cho 0,149. Không có cách chia nào thắng ở cả hai câu.

Có bộ chấm rồi thì còn một món lời nữa: dừng ngay khi có câu được nhận. Ở câu dễ, trung bình chỉ cần 3,3 lần ngắn thay vì 16. Phần dư dành cho câu khó, như cách tiêu ngân sách ở [KC1](lesson:kc-effort-budgets).

Đừng biến ví dụ này thành luật. Snell và cộng sự so một chuyện khác, là sửa tuần tự với lấy mẫu song song, và thấy câu dễ hợp với sửa tuần tự, câu khó hơn cần trộn cả hai. Điều chung là cách chia tốt nhất đổi theo độ khó.

## Nhỏ thử nhiều hay lớn chạy một lần?
Mô hình nhỏ của ta đúng 10%, bộ chấm vẫn là r = 0,9 và f = 0,05. Mô hình lớn giá gấp 10 mỗi lần chạy. Nếu mô hình lớn đúng 0,50, mô hình nhỏ thử 10 lần nộp đúng 0,510: ngang tiền sinh, nhỉnh hơn một chút, chưa tính tiền chấm. Nếu mô hình lớn đúng 0,70, mô hình nhỏ thua mãi mãi, vì trần của nó là 0,667.

Vậy tìm kiếm với mô hình nhỏ thắng khi đủ ba điều kiện: s không quá gần 0, trần cao hơn mô hình lớn, và chấm rẻ hơn viết. Snell và cộng sự báo cáo trên bộ đề MATH rằng, ở cùng lượng tính toán, mô hình nhỏ có thể vượt một mô hình lớn hơn khoảng 14 lần, với điều kiện nó vốn đã giải được một phần các câu ấy. Ở nhóm câu khó nhất thì không cách nào tiến được đáng kể. Khi s bằng 0, bạn cần thứ khác ngoài tìm kiếm; [C1](lesson:rlvr) và [RS4](lesson:rs-distill-reasoning) đi tiếp từ đó.

## Báo cáo một cuộc tìm kiếm
[Large Language Monkeys](https://arxiv.org/abs/2407.21787) cho một ví dụ gọn: trên SWE-bench Lite, tỉ lệ đề *có* ít nhất một lời giải đúng đi từ 15,9% với một mẫu lên 56% với 250 mẫu. Bài báo cũng thấy rằng khi không có bộ kiểm tra tự động, bỏ phiếu và reward model ngừng cải thiện sau vài trăm mẫu. Khoảng hở giữa "có" và "chọn được" chính là phần việc của bộ chấm.

Khi tự làm, hãy ghi bốn thứ: tỉ lệ có câu đúng, tỉ lệ nộp đúng, tỉ lệ nộp sai, và tổng tiền gồm cả tiền chấm. Rồi vẽ chúng theo N. Đường nộp đúng nằm ngang là chạm trần, còn quay đầu là bộ chấm đang bị khai thác. Để lại cho bạn một câu chưa có lời giải gọn: nếu f thay đổi theo từng đề và bạn không biết nó, làm sao quyết định lúc nào nên bỏ trống thay vì thử thêm?

# rs-distill-reasoning
## Ba gói quà của người thầy
Đề bài: 17 × 24 bằng bao nhiêu? Một teacher giỏi có thể gửi cho student ba thứ. Gói thứ nhất chỉ ghi 408. Gói thứ hai ghi cả đường đi: 17 × 20 = 340, 17 × 4 = 68, cộng lại là 408. Gói thứ ba là kết quả của một đêm làm việc: thử 16 đường, chấm từng đường, và gửi những đường sống sót.

Gói nào cũng gọi là "chưng cất suy luận", nhưng chúng dạy ba điều khác nhau. Nhiều người cho rằng gói sau luôn tốt hơn gói trước, vì nó chứa nhiều hơn. Bài này đi tìm chỗ điều đó đúng, và ba chỗ nó sai.

## Vì sao lời giải dạy nhanh hơn
Trước hết đếm chữ. Có 500 ví dụ, đáp án dài 2 token, lời giải dài 60 token. Chỉ học đáp án, student được sửa ở 1.000 token. Học cả lời giải là 31.000 token, gấp 31 lần. Mỗi token ấy là một lần cross-entropy lên tiếng, như ở [SF1](lesson:sft-objective).

Gấp 31 lần token chưa phải gấp 31 lần bài học. Phần lớn token trong lời giải là chữ student vốn đã đoán được. Giả sử 50 token quen, mỗi token bất ngờ 0,1 nat, và 10 token thật sự mới, mỗi token 2 nat. Lời giải mang 25 nat, đáp án mang khoảng 5 nat. Đo bằng độ bất ngờ của [IT1](lesson:it-coding), cả bài chỉ gấp chừng 6 lần.

Sáu lần ấy nằm ở đâu? Thử một câu đố. Tôi có một quy tắc ẩn: lấy x nhân a, cộng b, giữ chữ số cuối, với a và b từ 0 tới 9. Vậy có 100 quy tắc. Tôi cho bạn một ví dụ: x = 3 ra 5. Với mỗi a luôn có đúng một b làm ra số 5, nên bạn còn **10** quy tắc không phân biệt nổi. Giờ tôi viết thêm bước giữa: nhân xong được 1, cộng xong được 5. Chỉ a = 7 làm 3a tận cùng bằng 1, và b phải là 4. Còn đúng **một** quy tắc. Bước giữa đã cắt đi những cách hiểu sai mà vẫn ra đáp số đúng.

Đây là cơ sở để tin vào kết quả của [Distilling Step-by-Step](https://arxiv.org/abs/2305.02301), nơi lời giải được dùng làm nhiệm vụ học thêm bên cạnh nhiệm vụ đoán nhãn. Trên một benchmark, mô hình T5 770 triệu tham số học với 80% dữ liệu vượt PaLM 540 tỉ tham số được nhắc bằng vài ví dụ, còn fine-tune thường thì có đủ 100% dữ liệu vẫn chưa tới.

## Lời giải hay mà student không theo nổi
Chỗ thứ nhất: lời giải quá sức. [KD5](lesson:kd-capacity) nói có những thứ student không vẽ được dù dữ liệu nhiều tới đâu. Với suy luận, một giới hạn dễ hình dung là sức nhớ.

Dựng một student đồ chơi. Bài gốc có 12 bước nhỏ, mỗi bước nó làm đúng 0,98. Gộp hai bước nhỏ thành một thì mỗi bước lớn đúng 0,94. Nhảy thẳng tới đáp án thì đúng 0,30. Student chỉ giữ chắc được vài bước đầu; bước nào nằm ngoài sức nhớ thì xác suất đúng bị nhân thêm 0,8. Các con số này do ta tự đặt.

Với sức nhớ 6 bước:

- Lời giải đủ 12 bước nhỏ: 0,98¹² × 0,8⁶ ≈ 0,206.
- Lời giải 6 bước vừa: 0,94⁶ ≈ 0,690.
- Chỉ học đáp án: 0,30.

Lời giải chi tiết nhất thua cả việc chỉ học đáp án. Đưa đúng lời giải ấy cho student nhớ được 12 bước thì nó đạt 0,98¹² ≈ 0,785 và thành cách tốt nhất. Cùng một bài giảng, đổi người học thì đổi thứ hạng. [KD8](lesson:kd-pedagogical) đo "vừa sức" bằng bước gập ghềnh nhất; ở đây có thêm một giới hạn thứ hai, là số bước. Chia nhỏ quá thì hết chỗ nhớ, gộp nhiều quá thì mỗi bước thành một cú nhảy.

Có một cách nhẹ hơn là gửi **nhiều** lời giải khác nhau cho cùng một đề. [Symbolic Chain-of-Thought Distillation](https://arxiv.org/abs/2306.14050), với student từ 125 triệu tới 1,3 tỉ tham số, và [Fine-tune-CoT](https://arxiv.org/abs/2212.10071) đều thấy việc này giúp rõ rệt. Trong nhiều lời giải thì dễ có một cái hợp với student hơn.

## Bài mẫu không có chỗ vấp
Chỗ thứ hai: huấn luyện SFT trên lời giải của teacher là học **off-policy**. Student chỉ thấy những trang do teacher viết. Mà teacher gửi đi toàn bài trơn tru, nên student chưa từng thấy mình viết sai một bước rồi phải làm gì tiếp.

Cho bài 10 bước, student lỡ sai 5% ở mỗi bước. Nếu nó không biết sửa, cả bài đúng 0,95¹⁰ ≈ 0,599. Nếu nó nhận ra và sửa được một nửa số lỗi, mỗi bước chỉ còn hỏng 2,5%, và cả bài đúng 0,975¹⁰ ≈ 0,776. Khoảng chênh 0,18 ấy không nằm trong bất kỳ bài mẫu trơn tru nào. Đây đúng là chuyện mở nhầm thư mục ở [OD2](lesson:od-state-coverage).

Có hai lối ra. Một là để student tự viết, teacher chấm ngay trên trang student viết: đó là OPD ở [bài 3](lesson:opd). Hai là giữ lại những chỗ vấp trong bài mẫu, để nhánh sai và lúc quay lui cùng xuất hiện. Lối thứ hai vẫn là lỗi của teacher, không phải lỗi của student, nhưng còn hơn không có lỗi nào để xem.

Off-policy không có nghĩa là vô dụng. Theo [báo cáo DeepSeek-R1](https://arxiv.org/abs/2501.12948), các bản R1-Distill chỉ dùng SFT trên khoảng 800 nghìn mẫu. Bản 32 tỉ tham số đạt 72,6% ở đề AIME 2024, trong khi chạy RL thẳng trên một mô hình nền cùng cỡ đạt 47,0%. Đó là một phép so trong một thiết lập, và nó hợp với nhận định ở [C1](lesson:rlvr) rằng teacher đưa được vào những lối giải mà mô hình chưa có.

## Tìm kiếm làm thầy cho vòng sau
Gói thứ ba có một điểm lạ: người gửi có thể là **chính student**. Cho nó tìm kiếm thật kỹ, giữ những lời giải được bộ chấm nhận, rồi học lại chúng để lần sau làm được ngay trong một lần. Sau đó tìm kiếm tiếp, từ một điểm xuất phát tốt hơn. [Anthony và cộng sự](https://arxiv.org/abs/1705.08439) gọi vòng này là **expert iteration** và dùng nó cho trò cờ Hex: tìm kiếm trên cây lo phần nghĩ chậm, mạng nơ-ron lo phần phản xạ. [W3](lesson:wm-muzero) dùng cùng khuôn ấy.

Lấy lại các con số của [RS3](lesson:rs-search): student đúng s = 0,10, bộ chấm nhận r = 90% câu đúng và f = 5% câu sai. Nếu student học khớp hoàn toàn những câu được nhận, tỉ lệ đúng ngay lần đầu ở vòng sau là

$$s'=\frac{s\,r}{s\,r+(1-s)\,f}$$

Công thức này bạn đã gặp: nó chính là trần của tìm kiếm ở RS3. Vòng một, 0,10 lên 0,667. Vòng hai, 0,973. Tức là **trần của cuộc tìm kiếm hôm nay thành sàn của ngày mai**. Mỗi vòng, tỉ số đúng trên sai được nhân với 0,90/0,05 = 18, như phép nhân ở [SI2](lesson:rsi-self-training). Chưng cất ở đây chuyển tính toán lúc chạy vào trọng số: trả tiền tìm kiếm một lần lúc dạy, rồi mỗi câu hỏi sau chỉ tốn một lần viết.

## Một phần trăm lớn dần
Chỗ thứ ba nằm ngay trong vòng lặp ấy. Thêm vào 1% lời giải lách, sai mà lần nào cũng được nhận. Lab cho thấy vòng ba vẫn rất đẹp, đúng 0,878. Rồi nó đi xuống: vòng mười còn 0,777, vòng hai mươi còn 0,549, và từ vòng 22 lời giải lách nhiều hơn lời giải đúng. Ở RS3 lỗ hổng này chỉ làm hỏng một lần nộp. Khi chưng cất, nó được viết vào trọng số và truyền cho vòng sau.

Vòng lặp cũng không tạo ra được thứ chưa từng có. Đề nào tìm kiếm cũng không ra lời giải đúng thì không có dòng dữ liệu nào, và lúc ấy ta cần một teacher bên ngoài.

## Student nên nghĩ dài bao nhiêu?
Học lời giải là học luôn độ dài. Giả sử một nửa bài mẫu dài 300 token, 30% dài 700, 20% dài 1.500. Trung bình là 660. Nếu khi triển khai bạn đặt trần 512, một nửa số bài sẽ bị cắt trước khi có đáp án. Student không sai ở suy luận, nó chỉ học thói quen của một người giàu token hơn.

Cách sửa rẻ nhất nằm ở khâu chọn dữ liệu: lấy bốn lời giải đúng cho mỗi đề, giữ bài ngắn nhất. Nếu bốn bài độc lập, chỉ còn 0,5⁴ = 6,25% số đề không có bài nào dưới trần. Muốn giữ cả hai kiểu, hãy gắn nhãn mức nỗ lực và cho student thấy nhãn, như [KC1](lesson:kc-effort-budgets).

## Chép được lời giải, đã học được cách nghĩ chưa?
[RS2](lesson:rs-faithfulness) cảnh báo rằng lời giải viết ra chưa chắc là lý do thật của đáp án. Teacher có thể đã nhận ra dạng đề rồi mới viết lời giải cho đẹp. Student chép theo sẽ học được giọng văn của một bài giải, còn cái mẹo nhận dạng thì không ai kể cho nó.

Vì vậy đừng chấm student bằng độ giống. Sửa một con số ở bước giữa rồi cho nó viết tiếp: đáp án có đổi theo không? Đổi đề sang dạng chưa có trong bài mẫu: nó còn đúng không? Rồi so với một student chỉ học đáp án, ở cùng số token lúc chạy.

Nếu phải chọn nhanh, hãy nhìn student trước. Nó đã làm được phần lớn các bước thì cho nó tự viết và chấm tại chỗ. Nó thiếu hẳn một lối giải thì gửi lời giải vừa sức. Có bộ chấm tốt mà không có teacher thì dùng tìm kiếm làm thầy. Còn một câu hỏi vẫn mở: khi chưng cất kết quả tìm kiếm, ta nên dạy cả cách tìm (thử, thấy sai, quay lui) hay chỉ dạy đường thẳng tới đích? Cách đầu dài và tốn token, cách sau ngắn nhưng xóa mất chỗ vấp.
