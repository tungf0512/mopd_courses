@lesson vr-verifiers | VR2 | Thiết kế Verifier: Contract, Lỗi chấm, Math/Code/Proof & Audit
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.h3.p.p.quiz
@title
Thiết kế bộ chấm: toán, code, chứng minh và cách kiểm tra nó
@short
Thiết kế bộ chấm (verifier)
@lede
Mô hình trả lời "0.5", đáp án ghi "1/2", bộ chấm cho 0 điểm. Ai sai ở đây? Trước khi bắt mô hình học theo bộ chấm, ta phải viết bộ chấm cho tử tế đã.
@studio
- Lấy ba trường hợp: câu trả lời sai giá trị, câu trả lời viết sai dạng, và đáp án chuẩn bị hỏng. Giải thích cho một người bạn vì sao cả ba không thể cùng ghi là "0 điểm".
- Tự viết hai bộ quy tắc: một cho phân số cần đúng tuyệt đối, một cho số thực chỉ cần gần đúng. Mỗi bộ xử lý mẫu số 0, đáp án bằng 0 và NaN thế nào?
- Bạn được giao kiểm tra một bộ chấm đang dùng. Hãy lên danh sách mẫu thử để bắt được cả nhận nhầm lẫn loại oan, kể cả những kiểu trả lời chỉ xuất hiện ở checkpoint muộn.
@body

[[0 meaning]]
.why Trong RLVR, bộ chấm là người ra đề, người chấm bài và cũng là người đặt mục tiêu. Nó sai chỗ nào, mô hình sẽ học đúng chỗ ấy. Bài này hướng dẫn bạn viết quy tắc chấm rõ ràng, tách câu trả lời sai khỏi hệ thống hỏng, và biết mỗi kiểu kiểm tra chỉ nhìn được tới đâu.
.learn
- Thiết kế bốn trạng thái PASS, FAIL, INVALID, ERROR và quy tắc đổi chúng ra phần thưởng.
- Chấm số hữu tỉ an toàn mà không dùng `eval`; biết khi nào so đúng tuyệt đối, khi nào cho phép sai số.
- Nói được kiểm thử code, trình kiểm tra chứng minh và kiểm tra chỉ dẫn mỗi thứ bảo đảm điều gì.
- Lập một tập mẫu để kiểm tra chính bộ chấm, và biết cần cô lập những gì khi chạy code do mô hình viết.
.pre VR1 về khoảng cách giữa "được chấm nhận" và "đúng thật"; B2 về cách một chuỗi ký tự được cắt ra và đọc; F1 về xác suất có điều kiện.
.next VR3 gắn phiên bản cho dữ liệu và bộ chấm; VR6 đo precision, recall và ảnh hưởng của tỉ lệ câu đúng ban đầu.
[[/]]

## VR2.1 | Trước khi viết code, hãy viết quy ước chấm

Verifier là một chương trình: nhận đề, nhận câu trả lời, trả về kết quả. Viết nó tưởng chỉ mất mười dòng. Rồi những câu hỏi kéo đến. Đáp án được phép ở dạng nào? "1/2" và "0.5" có là một không? Câu trả lời dài mười nghìn ký tự thì sao? Đáp án chuẩn trong dữ liệu bị gõ sai thì tính cho ai?

Bạn sẽ phải trả lời hết những câu ấy, chỉ khác là trả lời trước trong quy ước, hay để một ngoại lệ lúc nửa đêm trả lời hộ. Quy ước nên nói rõ: miền đáp án, thế nào là tương đương, cách đọc chuỗi, giới hạn tài nguyên và cách xử lý lỗi.

Hai nhãn "đúng" và "sai" không đủ, vì bài làm sai khác với máy chấm hỏng. Trong bài này ta dùng bốn trạng thái (đây là quy ước của ta, mỗi framework có thể đặt khác):

- **PASS**: đạt yêu cầu đã công bố.
- **FAIL**: đọc được câu trả lời, nhưng nó không đạt.
- **INVALID**: câu trả lời sai định dạng hoặc nằm ngoài miền cho phép.
- **ERROR**: hỏng ở phía ta, do hạ tầng hoặc do đề bài.

Nếu định dạng là một phần của yêu cầu, INVALID có thể nhận 0 điểm. ERROR thì phải ghi riêng, thử lại vài lần có giới hạn, hoặc dừng batch theo quy tắc đã định. Lỗi thường gặp nhất là một câu `except: return 0`. Nó trông vô hại, nhưng nó phạt mô hình vì những đề mà máy chấm bị sập, và làm con số độ chính xác của bạn sai theo. [KC3](lesson:kc-partial-rollouts) đã gặp đúng lỗi này dưới dạng khác, khi điền 0 cho câu trả lời chưa viết xong. Ở cả hai nơi, một điều chưa biết bị ghi thành "sai".

[[4 anim]]
% scene=verify id=anim-vr-verifiers-1
.lens Có hai câu trả lời đúng bị chấm sai chỉ vì viết khác dạng. Quy tắc so nào cứu được chúng?
[[/]]

[[5 conceptlab]]
% model=bayes id=vr-verifiers-lab-1
.lens Giữ nguyên chất lượng bộ chấm, chỉ giảm tỉ lệ câu trả lời đúng. Trong số những câu được nhận, còn bao nhiêu phần thật sự đúng?
[[/]]

## VR2.2 | Chấm một phân số cho đàng hoàng

Ta làm thử với nhiệm vụ nhỏ nhất: đáp án là một số hữu tỉ, viết dưới dạng số nguyên, số thập phân hữu hạn hoặc phân số. Theo quy ước ấy, "1/2", "0.5" và "2/4" là cùng một đáp án. Còn câu "đáp án là một nửa" thì không được nhận. Người đọc hiểu nó, nhưng nó nằm ngoài dạng viết ta đã chọn, và quy ước phải áp dụng như nhau cho mọi người.

Đọc được rồi thì so bằng gì? Nếu đổi hết sang float rồi dùng dấu bằng, bạn sẽ dính sai số làm tròn: trong Python, `0.1 + 0.2 == 0.3` trả về `False`. Kiểu `Fraction` lưu đúng tử và mẫu nên tránh được chuyện ấy, với điều kiện bạn tạo nó **từ chuỗi**. `Fraction("0.1")` cho đúng $1/10$. Còn `Fraction(0.1)` đi vòng qua float, nên bạn nhận được phân số của con số nhị phân nằm gần $0{,}1$ nhất, với mẫu số dài 17 chữ số. Tài liệu Python giải thích kỹ chỗ này.

Phần còn lại là phòng thủ. Mã trong bài giới hạn độ dài chuỗi trước khi đọc, chỉ nhận chữ số ASCII và vài dấu đã định, giới hạn số chữ số, từ chối mẫu số 0, và tuyệt đối không dùng `eval`. Hàm `eval` sẽ chạy bất cứ thứ gì mô hình viết ra.

Với đáp án chuẩn 1/2, bốn trạng thái hiện ra rất rõ. "0.5" được PASS. "3/5" bị FAIL vì đọc được mà sai giá trị. "1/0" hay một chuỗi chứa lời gọi hàm là INVALID. Còn nếu chính đáp án chuẩn không đọc được thì đó là ERROR của dữ liệu, mô hình không có lỗi gì. Nhờ vậy, khi điểm tụt, bạn biết phải đi tìm ở đâu.

## VR2.3 | Khi "gần đúng" là đủ

Không phải bài nào cũng đòi đúng tuyệt đối. Tính quãng đường ra $100$ mét mà mô hình trả lời $100{,}1$ thì có nên cho đúng không? Tùy đề yêu cầu độ chính xác tới đâu, và quy ước phải nói ra điều đó bằng con số.

Cách hay dùng là cộng hai loại sai số cho phép. Sai số tuyệt đối $\mathrm{atol}$ là một ngưỡng cố định. Sai số tương đối $\mathrm{rtol}$ co giãn theo độ lớn của đáp án $a$.

[[11 formula]]
% công thức (giữ nguyên): |\hat a-a|\leq \mathrm{atol}+\mathrm{rtol}\,|a|
.cap Khoảng cách giữa câu trả lời $\hat a$ và đáp án $a$ không được vượt ngưỡng cố định cộng với một phần của độ lớn đáp án.
[[/]]

Cho $a=100$, $\mathrm{atol}=0{,}01$, $\mathrm{rtol}=0{,}001$. Ngưỡng là $0{,}01+0{,}001\times100=0{,}11$. Vậy $100{,}1$ đạt vì lệch $0{,}1$, còn $100{,}2$ không đạt vì lệch $0{,}2$.

Vì sao cần cả hai? Khi đáp án gần 0, phần tương đối gần như biến mất và chỉ còn ngưỡng tuyệt đối giữ cho phép so có nghĩa. Khi đáp án rất lớn, một ngưỡng tuyệt đối cố định lại quá khắt khe.

:::slow Bỏ bớt một trong hai hạng thì sao?
Thử hai đáp án nằm ở hai đầu. Đáp án là $0$, chỉ dùng $\mathrm{rtol}$: ngưỡng bằng $0{,}001\times0=0$, nên trả lời $0{,}0000001$ cũng bị loại. Đáp án là một triệu, chỉ dùng $\mathrm{atol}=0{,}01$: câu trả lời lệch nửa đơn vị bị loại, dù so với một triệu thì nửa đơn vị chẳng đáng gì. Cộng hai hạng lại, trường hợp đầu có ngưỡng $0{,}01$ và được nhận, trường hợp sau có ngưỡng khoảng $1000$ và cũng được nhận.
:::

Một số thư viện lấy số lớn hơn trong hai hạng thay vì cộng chúng, nên cùng tham số có thể cho kết quả khác. Hãy ghi rõ bạn dùng cách nào, và kiểm tra NaN, vô cực trước khi so.

Hai điều nên tránh. Đừng nới sai số sau khi đã nhìn thấy mô hình nào thắng. Và đừng cho phép sai số ở những bài đếm, nơi 7 và 8 là hai đáp án khác hẳn.

Với biểu thức đại số, người ta hay thay vài giá trị ngẫu nhiên vào hai biểu thức để so. Tìm thấy một điểm lệch thì chắc chắn chúng khác nhau. Không tìm thấy thì chưa kết luận được chúng bằng nhau trên toàn miền, nhất là quanh những điểm mà biểu thức không xác định.

## VR2.4 | Code qua hết kiểm thử, rồi sao?

Hãy nghĩ tới một bài lập trình có ba ví dụ trong đề, và ba ví dụ ấy cũng là toàn bộ kiểm thử. Lời giải ngắn nhất là ba câu `if`, mỗi câu trả về đúng đáp án đã cho. Nó qua hết và chẳng giải gì cả.

Tình thế này giống việc thay số vào biểu thức ở mục trước: trượt một lần là đủ để bác bỏ, còn qua hết thì chưa chứng minh được gì cho những chỗ chưa thử. Chương trình vẫn có thể sai ở biên hoặc chạy quá chậm với dữ liệu lớn. Để đo gần hơn với điều mình muốn, bạn nên giữ một bộ kiểm thử ẩn tách khỏi các ví dụ công khai, và thêm kiểm thử theo tính chất khi có, chẳng hạn "sắp xếp hai lần phải giống sắp xếp một lần". Đừng để nội dung kiểm thử ẩn lọt vào prompt, vào phản hồi chi tiết hay vào log mà mô hình đọc lại được.

Chạy code lại là một chuyện khác, vì code do mô hình viết là code của người lạ. Nó có thể xóa file, gọi mạng, sinh ra hàng nghìn tiến trình. Một nơi chạy an toàn phải cô lập với bên ngoài và giới hạn quyền, mạng, hệ thống file, thời gian, bộ nhớ, số tiến trình và kích thước đầu ra. Đặt timeout, bắt ngoại lệ hay lọc mã qua cây cú pháp (AST) đều hữu ích, nhưng cộng lại vẫn chưa thành sandbox, tức một nơi bị nhốt kín thật sự. Chính kho mã HumanEval cũng dặn người dùng phải có môi trường an toàn trước khi chạy. Mã trong bài này chỉ chấm chuỗi số và không chạy code của ai.

## VR2.5 | Chứng minh hình thức và kiểm tra chỉ dẫn

Kiểm thử chỉ xem được vài đầu vào. Trình kiểm tra chứng minh thì soi từng bước suy luận, nên nó có vẻ là bộ chấm hoàn hảo. Điều nó soi là chứng minh có khớp với **mệnh đề đã được viết ra** và các tiên đề đã khai báo hay không. Nếu lúc dịch đề sang ngôn ngữ hình thức, ta lỡ viết nhầm mệnh đề, nó vẫn vui vẻ xác nhận một chứng minh đúng cho một câu hỏi không ai hỏi. Vì vậy phải kiểm tra thêm mệnh đề, các phụ thuộc, và những lối tắt bỏ qua chứng minh mà dự án cấm. Biên dịch thành công cũng không nói gì về những lời giải thích bằng tiếng Việt viết bên cạnh. [AG13](lesson:ag-lean) dành cả bài cho loại bộ chấm này.

Chỉ dẫn viết thì có vẻ khó chấm bằng máy, nhưng một phần của nó lại rất dễ: đủ số đoạn chưa, có từ khóa bắt buộc không, đầu ra có đúng schema (khuôn dữ liệu đã khai báo) không. IFEval là bộ đánh giá gốc tiêu biểu cho loại yêu cầu này; bạn nên đọc quy trình của họ để biết chính xác những ràng buộc nào được đo.

Phần khó là đừng quên những gì không đo được bằng cách ấy. Một JSON hợp lệ hoàn toàn có thể chứa một câu trả lời sai. Hãy đo riêng "đúng khuôn" và "đúng nội dung", rồi mới quyết định gộp chúng vào phần thưởng ra sao.

## VR2.6 | Ai chấm bộ chấm?

Bộ chấm cũng là phần mềm nên cũng có lỗi. Để tìm lỗi, bạn cần một tập mẫu với nhãn lấy từ nguồn độc lập, gồm đủ loại: câu đúng, câu sai, câu đúng viết khác dạng, câu rất dài, câu mơ hồ, và cả lỗi hạ tầng giả lập. Chạy bộ chấm trên tập ấy rồi đếm hai kiểu sai: nhận nhầm câu sai và loại oan câu đúng. Hai kiểu sai ấy thường được báo qua precision (trong các câu được nhận, bao nhiêu phần đúng thật) và recall (trong các câu đúng, bao nhiêu phần được nhận). Khi báo chúng, nói rõ nhãn chuẩn do ai gán và tập mẫu được chọn thế nào.

Có một chi tiết khiến việc này không thể làm một lần rồi thôi. Câu trả lời của mô hình ban đầu thường hiền lành. Sau vài nghìn bước huấn luyện, mô hình có thể đã tìm ra một kiểu trả lời lạ mà bộ chấm sơ hở. Tập mẫu lấy từ mô hình ban đầu sẽ không có kiểu ấy. Do đó hãy chọn trước vài checkpoint và kiểm tra lại bộ chấm tại từng mốc.

Cuối cùng là chuyện ghi chép. Phiên bản của bộ đọc chuỗi, đáp án chuẩn, bộ chấm, môi trường chạy và container đều cần lưu. Đổi bộ chấm giữa chừng thì điểm trước và điểm sau được đo bằng hai cây thước; phải chấm lại các checkpoint cần so, hoặc ghi rõ chỗ đứt gãy. Và nếu lỗi chấm dồn vào một họ bài, hãy sửa dữ liệu hoặc bộ chấm rồi báo lại kết quả, thay vì lặng lẽ xóa những mẫu làm mô hình của mình mất điểm.

Bài kiểm tra cho chính bạn: chỉ vào một phần thưởng 0 bất kỳ, bạn có nói được nó là sai nội dung, sai dạng hay lỗi hệ thống, và mỗi loại phải làm gì tiếp không?

:::far Bộ chấm cũng cần mẫu on-policy
Ở [OD2](lesson:od-state-coverage), student học bài mẫu rất ngoan rồi lạc vào một thư mục mà teacher chưa từng mở nhầm. Bộ chấm gặp cảnh tương tự: ta thử nó trên câu trả lời của mô hình ban đầu, còn lúc huấn luyện nó phải chấm câu trả lời của một mô hình đã khác. Cách chữa cũng giống nhau: lấy mẫu từ chính policy đang chạy, rồi hỏi một nguồn đáng tin tại đúng những chỗ policy ấy đi tới. Với bộ chấm, nguồn đáng tin là nhãn độc lập.
:::

[[22 code]]
.title VR2 · Bộ chấm số hữu tỉ
.prompt Đáp án chuẩn là 1/2. Hãy đoán trạng thái và phần thưởng cho từng câu trả lời: "1/2", "0.5", "2/4", "3/5", "1/0", `print(42)`, và một chuỗi toàn số 9 dài hơn 80 ký tự. Trường hợp đáp án chuẩn bị hỏng thì sao? Sau đó thêm một câu của riêng bạn, chẳng hạn " 0.50 " hoặc ".5", và giải thích kết quả.
.explain Ba câu đầu PASS, "3/5" bị FAIL, ba câu sau là INVALID với phần thưởng 0. Đáp án chuẩn hỏng cho ERROR và phần thưởng để trống (`None`), nhờ vậy nó không lẫn vào độ chính xác. Chương trình chỉ đọc và so chuỗi số, không hề chạy nội dung mô hình viết ra.
[[/]]

[[23 summary]]
.items
- Bộ chấm cần quy ước, giới hạn và số phiên bản. Luôn cho cùng một kết quả thì vẫn có thể cùng sai như nhau.
- Máy chấm hỏng khác với câu trả lời sai. Hãy ghi ERROR riêng và có sẵn cách xử lý.
- Kiểm thử code và trình kiểm tra chứng minh chỉ bảo đảm đúng điều chúng thật sự kiểm tra.
[[/]]

[[24 reflist]]
[[/]]

## VR2.7 | Học cùng video của Nathan Lambert

Buổi giảng này nói về việc dùng công cụ và con đường tới agent, nơi việc chấm điểm rắc rối hơn hẳn một phép so chuỗi. Trước khi xem, hãy thử trả lời: kiểm thử code bắt được loại lỗi nào, và bỏ sót loại nào?

[[27 reflist]]
[[/]]

Khi xem, hãy để ý phần khung chạy (harness) của những nhiệm vụ có công cụ: ai thực thi lệnh, ai kiểm tra kết quả, và ở khâu nào có thể sinh ra một ERROR.

Kết quả từ bộ chấm còn có thể dùng làm dữ liệu để huấn luyện một mô hình chấm điểm. [RM6](lesson:rm-process) phân biệt ba loại nhãn dễ lẫn khi làm việc đó: kết quả cuối đúng hay sai, từng bước có hợp lệ không, và mức ưa thích. Phiên bản nhãn, phiên bản bộ chấm và những chỗ thiếu nhãn vẫn phải được ghi lại như ở trên.

## VR2.8 | Khi người chấm là một mô hình học được

Ở nhiều hệ thống, điểm cuối câu đến từ một mô hình học từ dữ liệu, gọi là ORM (outcome reward model, mô hình chấm kết quả). Nó khác verifier ở nguồn gốc của lời phán: verifier chấm theo quy tắc chạy được hoặc mệnh đề hình thức, còn ORM chấm theo những gì nó đã học. Hai loại có kiểu sai khác nhau, nên phải kiểm tra riêng từng loại.

Chuyện này quan trọng khi bạn đọc những công thức cộng thêm điểm kết quả vào tín hiệu từ teacher, như biểu thức advantage trong báo cáo của MiMo. Công thức cho biết tín hiệu được đưa vào cập nhật **ra sao**. Nó không xác nhận rằng mọi điểm thưởng đều đúng sự thật, hay mọi bước ở giữa đều hợp lệ.

Giả sử có người nói: "Thêm điểm kết quả giúp sửa lỗi của teacher." Bạn kiểm tra thế nào? Lấy các mẫu đã được xác minh độc lập, chia thành nhóm teacher sai và nhóm teacher đúng, rồi xem điểm kết quả làm gì ở từng nhóm. Ở nhóm teacher sai nó phải kéo về phía đúng, và ở nhóm teacher đúng nó không được phá. Các trường hợp INVALID và lỗi hạ tầng để riêng. [CS1](lesson:cs-ablation-design) chỉ cách dựng phép so như vậy, còn [RM4](lesson:rm-overoptimization) cho thấy điều gì xảy ra khi policy tối ưu quá đà theo một bộ chấm học được.

[[33 quiz]]
.qs
Q: Quy ước nói: nhận mọi số hữu tỉ bằng 1/2, viết dạng số nguyên, số thập phân hoặc phân số. Câu trả lời "2/4" được chấm thế nào?
A) FAIL, vì chưa tối giản
*B) PASS, vì đúng giá trị
C) INVALID, vì viết sai dạng
D) ERROR, vì lệch đáp án chuẩn
>A) Bạn vừa thêm một luật mà quy ước không có. Muốn đòi phân số tối giản thì phải công bố điều đó trước khi chấm.
>C) Dạng phân số nằm trong danh sách được nhận, nên "2/4" đọc được bình thường. INVALID dành cho những chuỗi như "1/0".
>D) Chuỗi "2/4" khác chuỗi "1/2", nhưng hai giá trị bằng nhau. ERROR lại là chuyện khác hẳn: nó báo hỏng ở phía máy chấm hay dữ liệu.
E: Quy ước này chấm theo giá trị, và "2/4" là một phân số đọc được, bằng đúng 1/2. Muốn bắt buộc tối giản thì phải viết thêm điều đó vào quy ước, trước khi chấm.
S: VR2.2

Q: Đáp án chuẩn của một đề bị gõ hỏng, bộ chấm không đọc được. Nên xử lý lượt chấm này thế nào?
A) Ghi FAIL và 0 điểm, vì câu trả lời không khớp đáp án
B) Ghi INVALID và 0 điểm, vì có một chuỗi không đọc được
*C) Ghi ERROR và để trống điểm, vì lỗi nằm ở dữ liệu
D) Xóa lượt chấm khỏi log, vì đề này không dùng được nữa
>A) Không có đáp án thì chưa so được gì, nên chưa thể nói câu trả lời không khớp. Cho 0 điểm là phạt mô hình vì lỗi gõ của ta.
>B) Đúng là có một chuỗi hỏng, nhưng chuỗi ấy của ta. INVALID nói về câu trả lời của mô hình, và 0 điểm sẽ phạt nhầm người.
>D) Xóa đi thì không ai biết đề này cần sửa, và số lượt chấm cũng hụt mà không rõ lý do. Hãy giữ lại dấu vết.
E: Mô hình không làm gì sai, nên không được phạt nó và cũng không tính lượt này vào độ chính xác. INVALID dành cho câu trả lời của mô hình bị sai định dạng, còn ở đây chuỗi hỏng là của ta. Xóa log thì mất luôn dấu vết để sửa dữ liệu.
S: VR2.2

Q: Cho $a=100$, $\mathrm{atol}=0{,}01$, $\mathrm{rtol}=0{,}001$, và quy ước cộng hai hạng. Sai số cho phép là bao nhiêu?
*A) $0{,}11$
B) $0{,}1$
C) $0{,}011$
D) $1{,}001$
>B) Bạn đã lấy hạng lớn hơn trong hai hạng, như một số thư viện vẫn làm. Quy ước ở đây là cộng, nên còn thiếu $0{,}01$.
>C) Bạn cộng thẳng $0{,}01+0{,}001$. Phần tương đối phải nhân với độ lớn của đáp án là $100$ rồi mới cộng.
>D) Bạn đã nhân $100$ vào nhầm hạng. $\mathrm{atol}$ là ngưỡng cố định, chỉ $\mathrm{rtol}$ mới co giãn theo đáp án.
E: $\mathrm{atol}+\mathrm{rtol}\,|a|=0{,}01+0{,}1=0{,}11$. Ra $0{,}1$ là lấy số lớn hơn trong hai hạng, cách một số thư viện khác dùng. Ra $0{,}011$ là quên nhân $\mathrm{rtol}$ với $|a|$, còn $1{,}001$ là nhân nhầm $|a|$ vào $\mathrm{atol}$.
S: VR2.3

Q: Code của mô hình chạy trong một tiến trình con, bị dừng sau năm giây. Rủi ro nào cách làm này chưa chặn được?
A) Một vòng lặp vô hạn giữ máy chấm mãi mãi
B) Một ngoại lệ làm sập luôn chương trình chấm
C) Một lời giải quá chậm bắt cả batch chờ mãi
*D) Một lệnh đọc file hay gọi mạng trong năm giây ấy
>A) Giới hạn năm giây sinh ra chính để cắt vòng lặp ấy. Tới giờ, tiến trình con bị dừng và máy chấm đi tiếp.
>B) Ngoại lệ xảy ra trong tiến trình con thì chỉ tiến trình con chết. Chương trình chấm nhận được mã lỗi và vẫn chạy.
>C) Lời giải chậm cũng chỉ được năm giây như mọi lời giải khác. Batch có thể trễ một chút, không chờ mãi.
E: Tiến trình con giữ cho ngoại lệ không lan sang chương trình chấm, còn giới hạn giờ cắt vòng lặp vô hạn và lời giải quá chậm. Nhưng trước khi hết giờ, code vẫn kịp đọc file, gọi mạng hoặc xóa dữ liệu. Muốn chặn thì phải cô lập và giới hạn quyền thật sự.
S: VR2.4
[[/]]
