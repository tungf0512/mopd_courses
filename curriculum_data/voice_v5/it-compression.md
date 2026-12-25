@lesson it-compression | IT10 | Loss Là Kích Thước File: Mã Số Học, Mã Hai Phần Và Học Dần
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.ul.code.conceptlab.summary.reflist.quiz
@title
Loss chính là kích thước file: từ dự đoán tới nén
@short
Nén và thông minh
@lede
Nếu bạn đoán gần đúng chữ tiếp theo của tôi, tôi gần như không cần gửi nó cho bạn. Từ ý nhỏ này, ta sẽ viết một máy nén thật, đếm từng bit, rồi hỏi một câu khó hơn: nén giỏi có phải là thông minh không?
@studio
- Một người bạn chưa học toán hỏi vì sao máy đoán chữ giỏi lại nén file giỏi. Bạn sẽ kể cho bạn ấy thế nào?
- Chuỗi AAB, mô hình luôn cho $p(A)=3/4$. Hãy cắt đoạn thẳng ba lần, tính độ rộng cuối cùng rồi suy ra số bit cần gửi.
- Bạn có 50 GB log máy chủ và đang cân nhắc giữa zstd với một mô hình nặng 200 MB. Mô hình phải tiết kiệm được bao nhiêu bit mỗi byte thì mới đáng dùng?
@body

[[0 meaning]]
.why Loss của mô hình ngôn ngữ thường chỉ là một đường cong đi xuống. Bài này cho nó một ý nghĩa cầm nắm được: tổng loss tính bằng bit gần như bằng kích thước file sau khi nén. Hiểu vậy rồi, bạn sẽ đọc loss, KL và dung lượng mô hình bằng cùng một đơn vị.
.learn
- Mã hóa rồi giải mã một chuỗi bằng mã số học.
- Tính tổng chi phí khi phải gửi kèm cả mô hình, và tìm điểm hòa vốn.
- Đọc diện tích dưới đường loss như độ dài của một bản mã.
.pre IT1 về độ dài mã, IT3 về log loss.
.next IT11 về cách đo hai phân phối gần hay xa nhau; KD5 về dung lượng của student.
[[/]]

## IT10.1 | Gửi một cuốn sách bằng cách chỉ gửi những chỗ bất ngờ

Bạn và một người bạn ở xa cùng cài một mô hình ngôn ngữ giống hệt nhau, và bạn muốn gửi cho người ấy một văn bản. Ở mỗi vị trí, cả hai cùng hỏi mô hình: ký tự tiếp theo có thể là gì? Nếu mô hình đã gần như chắc chắn và nó đoán đúng, bạn chỉ cần gửi một mẩu tín hiệu rất nhỏ để xác nhận. Nếu nó đoán sai, bạn phải tốn nhiều bit hơn để đính chính. Vậy mô hình càng giỏi, lá thư càng ngắn.

Nghe như một cách ví von, nhưng có thuật toán thật làm đúng việc này, và độ dài lá thư gần như bằng tổng loss của mô hình trên văn bản. Bài viết [Compression and Intelligence](https://www.greene.sh/compression-and-intelligence/) kể câu chuyện ấy rất hay. Ở đây ta dựng lại nó bằng mã chạy được, bắt đầu từ câu hỏi: làm sao gửi được "một mẩu tín hiệu" nhỏ hơn cả một bit?

[[4 anim]]
% scene=arith id=anim-it-compression-1
.lens Mỗi ký tự cắt đoạn thẳng ngắn lại. Ký tự càng bất ngờ thì nhát cắt càng sâu, và cần càng nhiều bit để chỉ đúng vào đoạn còn lại.
[[/]]

## IT10.2 | Mã số học: cắt dần một đoạn thẳng

Bí quyết là không gửi riêng từng ký tự. IT1 đã bớt phần hao do làm tròn bằng cách gộp vài ký hiệu thành một khối; mã số học đẩy ý ấy tới cùng, coi cả văn bản là một khối.

Cách làm như sau. Lấy đoạn từ 0 tới 1 và chia nó theo xác suất mô hình gán cho ký tự đầu tiên, rồi chỉ giữ lại phần ứng với ký tự thật. Chia tiếp phần ấy theo ký tự thứ hai, và cứ thế. Hết văn bản, ta còn một đoạn rất hẹp, có độ rộng bằng tích của mọi xác suất. Chỉ cần gửi một số nhị phân nằm trong đoạn đó, người nhận làm lại đúng các nhát cắt là đọc ra cả văn bản.

Cần bao nhiêu chữ số nhị phân? Muốn chỉ trúng một đoạn rộng $w$, ta cần khoảng $-\log_2 w$ bit. Độ rộng là một tích, mà log của tích là tổng của các log, nên ta có:

[[7 formula]]
% công thức (giữ nguyên): \text{số bit}\le\Big\lceil-\log_2\prod_t p(x_t\mid x_{<t})\Big\rceil+1=\Big\lceil\sum_t-\log_2p(x_t\mid x_{<t})\Big\rceil+1
.cap Cộng độ bất ngờ của từng ký tự, làm tròn lên rồi thêm một bit: đó là số bit nhiều nhất cần gửi.
[[/]]

Tổng ở vế phải chính là log-loss của mô hình ở IT3, chỉ khác là dùng log cơ số 2 và chưa chia trung bình. Phần làm tròn trả một lần cho cả văn bản, không trả lại ở từng ký tự.

:::slow Vì sao đoạn rộng $w$ cần khoảng $-\log_2w$ bit?
Mỗi chữ số nhị phân sau dấu phẩy chia đôi vùng đang xét. Chữ số đầu chọn nửa trái hay nửa phải của đoạn từ 0 tới 1, chữ số thứ hai chọn một phần tư, chữ số thứ ba một phần tám. Sau $k$ chữ số, bạn chỉ vào một ô rộng $2^{-k}$. Muốn ô ấy lọt trong đoạn rộng $w$ thì $2^{-k}$ phải nhỏ cỡ $w$, tức $k$ cỡ $-\log_2w$. Với chuỗi AB mà mỗi ký tự có xác suất $1/2$, đoạn cuối rộng $1/4$ và hai chữ số là vừa. Phần "làm tròn lên rồi thêm một" lo cho lúc mép ô không trùng mép đoạn.
:::

Lab thử điều này với chuỗi "abracadabra" lặp ba lần, cách nhau bằng dấu cách, tổng cộng 35 ký tự trên 6 ký hiệu. Nếu coi mọi ký hiệu như nhau, mỗi ký tự tốn $\log_26$ bit và cả chuỗi tốn $90{,}5$ bit. Một mô hình chỉ đếm tần suất có tổng độ bất ngờ (surprisal) $86{,}85$ và cho ra 88 bit. Một mô hình nhìn thêm ký tự ngay trước đó có tổng $61{,}80$ và cho ra 63 bit. Cả hai đều giải mã lại đúng từng ký tự, và số bit thật chỉ nhiều hơn loss chưa tới 2 bit cho cả văn bản.

Hai mô hình trong lab còn có một điểm lạ: chúng bắt đầu từ con số không và chẳng ai gửi chúng đi cả. Người nhận tự cập nhật bộ đếm y hệt người gửi, vì tới mỗi vị trí họ đã giải mã xong mọi ký tự trước đó. Còn nếu mô hình đã được huấn luyện sẵn thì sao?

## IT10.3 | Có phải tính cả tiền mô hình?

Hãy thay bộ đếm bằng một LLM. Theo bài viết trên, Qwen3-0.6B nén một bộ tin tức mới xuống còn $0{,}8024$ bit mỗi byte, trong khi zstd cần $2{,}4707$. Nhỏ hơn ba lần! Chỉ có một chi tiết: để mở được file, người nhận phải có 600 MB trọng số.

**Mã hai phần** cộng cả hai khoản: chi phí mô tả mô hình, rồi chi phí dữ liệu khi đã có mô hình. Với 1 MB dữ liệu, riêng trọng số đã tốn $600\times8=4\,800$ bit cho mỗi byte, tổng là khoảng $4\,801$. Tệ khủng khiếp. Nhưng tiền trọng số chỉ trả một lần, nên dữ liệu càng nhiều thì phần chia cho mỗi byte càng mỏng. Với 1 GB, nó còn $4{,}8$ bit, và tổng là $5{,}602$. Hòa vốn với zstd là lúc phần chia ấy đúng bằng khoảng zstd thua, $2{,}4707-0{,}8024$ bit, tức ở khoảng $2{,}88$ GB. Với 100 GB, trọng số chỉ còn là tiền lẻ và tổng là $0{,}850$.

Vì vậy, khi nghe câu "LLM nén tốt hơn zip", bạn nên hỏi thêm hai điều. Trọng số đã được tính vào chưa? Và dữ liệu thử có nằm trong tập huấn luyện không? Nếu có, mô hình chỉ đang nhớ lại thứ nó từng đọc.

## IT10.4 | Mã học dần: đường loss cũng là một hóa đơn

Giữa "không gửi gì" và "gửi cả mô hình" còn một cách nữa, và lab đã làm đúng như thế. Bắt đầu từ mô hình trống, mã hóa một phần dữ liệu **trước khi** học nó, rồi mới cập nhật trên phần ấy. Người nhận giải mã xong cũng cập nhật y như vậy, nên hai bên luôn giữ cùng một mô hình. Mỗi phần dữ liệu tốn đúng bằng loss tại thời điểm đó, và cộng tất cả lại, tổng độ dài mã bằng diện tích dưới đường loss của lượt học đầu tiên.

Trên chuỗi ngắn của lab, surprisal trung bình qua ba phần là $2{,}43$, $1{,}80$ và $1{,}33$ bit. Phần đầu đắt vì mô hình còn đang trả học phí. Thử một đường loss giả định dài $1\,000$ bước: tổng là $2\,475$ bit, gồm $2\,118$ bit nền mà mô hình giỏi nhất cũng phải trả, và $357$ bit cho quãng đang học.

Bây giờ lấy hai mô hình có cùng loss cuối, nhưng mô hình thứ hai học nhanh hơn. Đường loss của nó tụt sớm hơn, diện tích nhỏ hơn, mã ngắn hơn. Vậy **học hiệu quả với ít dữ liệu** cũng được tính vào khả năng nén, điều mà bạn không thấy nếu chỉ nhìn loss cuối.

## IT10.5 | Vậy nén có phải là thông minh?

Có hai kết quả khiến người ta muốn trả lời là có. [Language Modeling Is Compression](https://arxiv.org/abs/2309.10668) cho thấy mô hình ngôn ngữ lớn nén được cả ảnh và âm thanh khá tốt, dù chủ yếu học từ chữ. [Một nghiên cứu khác](https://arxiv.org/abs/2404.09937) đo 31 LLM trên 12 bộ kiểm tra và thấy điểm trung bình gần như tuyến tính theo khả năng nén văn bản cùng lĩnh vực. Tương quan này dùng được ngay: đo loss trên một kho mã mới rẻ hơn nhiều so với chạy cả benchmark lập trình.

Nhưng hãy nghĩ xem các bit trong một văn bản nằm ở đâu. Phần lớn nằm ở những thứ chẳng dính gì tới suy luận: tên riêng, cách chọn từ, dấu câu. Một mô hình có thể giảm loss chỉ nhờ đoán dấu phẩy khéo hơn. Ngược lại, sau RL, mô hình thường giỏi toán hơn trong khi loss trên văn bản web lại **tăng**. Nếu nén là toàn bộ câu chuyện thì chuyện đó đã không xảy ra. Nén đo được một phần thật của năng lực, và phần còn lại vẫn cần những bài kiểm tra riêng.

[[20 anim]]
% scene=codelen id=anim-it-compression-2
.lens Đi từ gốc cây xuống, mỗi nhánh tốn một bit. Ký hiệu hay gặp nằm gần gốc nên mã của nó ngắn.
[[/]]

## IT10.6 | Đọc distillation bằng đơn vị bit

Mã hai phần ở IT10.3 đem vào distillation khá tiện. Hãy coi student là một bản tóm tắt của teacher. Khi student học trên văn bản do teacher viết, tức chưng cất off-policy, mục tiêu là loss trên dữ liệu cộng với chi phí mô tả student. Student quá nhỏ thì loss cao, student quá lớn thì phần mô tả đắt. [KD5](lesson:kd-capacity) đo trực tiếp sự đánh đổi này.

Reverse KL cũng đổi được ra bit. Nó là số bit **thừa** khi bạn dùng bảng mã của teacher để gửi văn bản do student viết; [IT1](lesson:it-coding) và [IT4](lesson:it-relative-entropy) dạy phần nền của ý này. Chẳng hạn báo cáo ghi KL $=0{,}02$ nat mỗi token. Con số trông chẳng nói lên gì, nhưng với câu dài $1\,000$ token thì đó là $20$ nat, tức $20/\ln2\approx29$ bit cho cả câu. Từ đây bạn có thể hỏi một câu cụ thể: 29 bit ấy rơi vào những token nào?

:::far Ba loss, cùng một đơn vị
Loss của SFT là cross-entropy: số bit để gửi dữ liệu bằng bảng mã của mô hình. Forward KL trong distillation là số bit thừa khi gửi văn bản của teacher bằng bảng mã của student. Reverse KL đổi vai, văn bản của student và bảng mã của teacher. Cả ba đều là câu hỏi ở IT1, dùng nhầm bảng xác suất thì tốn thêm bao nhiêu, chỉ khác ở chỗ ai viết văn bản và ai giữ bảng mã. [KD1](lesson:kd-distributions) cho thấy cross-entropy và KL của distillation chỉ lệch nhau một hằng số.
:::

## IT10.7 | Ba phép thử trước khi tin một con số nén

Khi đọc hoặc tự viết một báo cáo về nén, hãy làm ba việc sau.

- **Giải mã lại rồi so từng byte.** Nhiều báo cáo chỉ cộng loss rồi gọi đó là kích thước file. Phép cộng thì đúng, nhưng máy nén thật cần hai đầu tính ra xác suất giống hệt nhau. Chỉ một sai số dấu phẩy động giữa hai GPU cũng đủ làm hỏng giải mã.
- **Chia cho số byte của văn bản gốc**, đừng chia cho số token, vì token của hai mô hình dài ngắn khác nhau.
- **Ghi ngày của dữ liệu thử** bên cạnh ngày cắt dữ liệu huấn luyện, để người đọc biết mô hình có thể đã đọc trước hay chưa.

[[26 code]]
.title IT10 · Một máy nén thật trong vài chục dòng
.prompt Trước khi mở mã, hãy tự tính tổng chi phí mỗi byte khi mô hình nặng 600 MB và dữ liệu là 1 MB, 1 GB, 100 GB. Sau đó đổi chuỗi "abracadabra" thành một chuỗi không lặp lại gì và đoán xem mô hình nhìn một ký tự trước còn lợi thế không.
.explain Mã số học ở đây dùng phân số chính xác nên giải mã đúng tuyệt đối. Con số 0,8024 và 2,4707 lấy từ bài viết được dẫn; đường loss $1\,000$ bước là đường tự đặt để tập tính.
[[/]]

[[27 conceptlab]]
% model=information id=clab-it-compression
.lens Cross-entropy là độ dài mã khi dùng nhầm bảng xác suất. KL là phần bit phí trong đó. Hãy kéo cho bảng mã lệch dần và xem phần phí lớn lên.
[[/]]

[[28 summary]]
.items
- Với mã số học, số bit thật chỉ hơn tổng surprisal chừng hai bit cho cả văn bản.
- Dùng mô hình có sẵn thì phải tính cả tiền gửi trọng số, nên với ít dữ liệu, mô hình lớn là máy nén rất tệ.
- Mã học dần có độ dài bằng diện tích dưới đường loss, nhờ vậy nó thưởng cho việc học nhanh.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Tổng surprisal của một văn bản là $61{,}8$ bit. Mã số học cần gửi khoảng bao nhiêu bit?
A) 35 bit
*B) Khoảng 63 bit
C) Gấp đôi, tức 124 bit
D) 90 bit
E: Làm tròn $61{,}8$ lên 62 rồi thêm một bit. Phần làm tròn chỉ trả một lần cho cả văn bản.

Q: Mô hình 600 MB nén dữ liệu còn $0{,}80$ bit mỗi byte. Nếu chỉ có 1 MB dữ liệu và phải gửi cả mô hình, tổng chi phí gần bằng bao nhiêu?
A) $0{,}80$ bit mỗi byte
B) $2{,}47$ bit mỗi byte
C) $5{,}6$ bit mỗi byte
*D) $4\,801$ bit mỗi byte
E: Trọng số tốn $600$ MB $\times\,8$ bit, chia cho 1 triệu byte dữ liệu là $4\,800$, cộng thêm $0{,}80$.

Q: Vì sao mã học dần không cần gửi mô hình?
A) Người nhận không cần mô hình để giải mã
B) Dữ liệu được gửi hai lần để đối chiếu
*C) Người nhận tự cập nhật y hệt sau mỗi phần đã giải mã
D) Mô hình lúc nào cũng nén được về 0 bit
E: Hai bên bắt đầu giống nhau và lần lượt thấy cùng dữ liệu, nên ở mỗi bước họ giữ cùng một mô hình.

Q: Hai mô hình có cùng loss cuối. Mô hình nào có mã học dần ngắn hơn?
A) Mô hình có nhiều tham số hơn
B) Mô hình có nhiều lớp hơn
*C) Mô hình giảm loss sớm hơn
D) Hai mã dài bằng nhau
E: Độ dài mã là diện tích dưới đường loss, nên quãng học đầu tiên cũng được tính tiền.

Q: Sau RL, một mô hình giỏi toán hơn nhưng loss trên văn bản web lại tăng. Điều này nói gì về câu "nén là thông minh"?
*A) Nén văn bản web chỉ đo được một phần của năng lực
B) Loss đã bị tính sai
C) Mô hình đã quên toán
D) RL đã thất bại
E: Tương quan đo trên nhiều mô hình chưa có nghĩa hai thứ là một. Ở đây chúng đi ngược chiều nhau trong cùng một mô hình.

Q: Vì sao không nên so số bit mỗi token giữa hai mô hình?
*A) Token của hai mô hình dài ngắn khác nhau
B) Token không có xác suất
C) Vì loss của chúng luôn bằng nhau
D) Vì bit chỉ dùng để đo ảnh
E: Mô hình có token dài sẽ tốn nhiều bit hơn cho mỗi token dù nén tốt như nhau. Hãy chia cho số byte của văn bản gốc.
[[/]]
