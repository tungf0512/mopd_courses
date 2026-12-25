@lesson cs-report-reconstruction | CS3 | Dựng Lại Pipeline từ Technical Report: Ba Cột, Đồ Thị Phụ Thuộc & Kiểm Tra Số Học
@sig meaning.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.p.formula.p.p.h3.p.p.h3.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Dựng lại quá trình huấn luyện từ một báo cáo kỹ thuật
@short
Dựng lại pipeline từ báo cáo
@lede
Một báo cáo ghi 71,4% trên bộ 30 bài toán. Chỉ từ con số ấy, bạn suy ra được một điều mà tác giả quên viết. Bài này tập cho bạn đọc báo cáo theo kiểu đó: dựng lại chuyện đã xảy ra, và chỉ đúng chỗ còn trống.
@studio
- Kể lại cho một đồng nghiệp: vì sao thấy 71,4% trên 30 bài là đoán ngay được mô hình đã chạy nhiều lần?
- Lấy một báo cáo bạn từng đọc, vẽ các checkpoint thành đồ thị, rồi khoanh những cặp mô hình chỉ khác nhau đúng một cạnh. Có cặp nào không?
- Viết bản dựng lại dài một trang cho một báo cáo, trong đó có hai cách giải thích cạnh tranh nhau và thí nghiệm nhỏ nhất đủ để phân biệt chúng.
@body

[[0 meaning]]
.why Báo cáo kỹ thuật kể rất kỹ về kết quả, nhưng hay lướt qua chi tiết mà người muốn làm lại cần nhất. Đọc có phương pháp giúp bạn nhận ra chỗ thiếu trong một buổi chiều, thay vì sau ba tuần chạy thử.
.learn
- Tách điều tác giả viết rõ, điều bạn suy ra, và điều chưa ai cho bạn biết.
- Dùng ba phép tính ngắn để kiểm tra các con số trong báo cáo có khớp nhau không.
- Viết ra hai cách giải thích cho cùng một kết quả, và tìm quan sát phân biệt được chúng.
.pre CS1 về cặp mô hình chỉ khác nhau một thành phần, CS2 về cách đọc từng con số trong bảng, chương 7 về hai báo cáo thật để lấy làm ví dụ.
.next Chương 8 và chương 9 đưa hai báo cáo thật để bạn thử, MR10 về viết nghiên cứu, SY2 về chuyện chọn lọc kết quả.
[[/]]

## CS3.1 | Đọc như người dựng lại hiện trường

Bạn mở một báo cáo dài 60 trang. Kết quả thì có mười bảng. Còn teacher là checkpoint nào, dữ liệu trộn theo tỉ lệ gì, một bước gồm bao nhiêu token, thì bạn lật mãi không thấy, hoặc chỉ thấy nửa câu trong phụ lục. Chuyện này rất bình thường, và nó đòi hỏi một kỹ năng riêng: **từ những gì được viết, dựng lại quá trình huấn luyện, rồi chỉ ra chính xác chỗ nào còn trống**.

[CS2](lesson:cs-benchmark-evidence) đã dạy bạn đọc bảng điểm. Giờ ta đọc phần còn lại của báo cáo. Đồ nghề chỉ gồm vài phép nhân chia ở mức phổ thông và một thói quen ghi chép kỷ luật.

[[4 anim]]
% scene=depgraph id=anim-cs-report-reconstruction-1
.lens Hình đi ngược từ mô hình cuối về gốc. Đoán xem cạnh nào sẽ thiếu thông tin trước khi nó được tô màu.
[[/]]

## CS3.2 | Ba cột trên một tờ giấy

Trước khi đọc, hãy kẻ ba cột. Cột một chép nguyên những gì báo cáo viết rõ, kèm số trang hoặc số mục. Cột hai ghi những gì bạn suy ra, kèm lý do. Cột ba ghi những câu hỏi mà báo cáo không trả lời.

Kẻ ba cột thì dễ, giữ cho chúng không trộn vào nhau mới khó. Trí nhớ của ta hay làm một việc rất khéo: sau vài ngày, điều từng nằm ở cột ba đã lẳng lặng chuyển sang cột một. Chẳng hạn báo cáo viết "chúng tôi dùng các teacher chuyên biệt". Một tuần sau, bạn nhớ thành "teacher toán được huấn luyện bằng RL". Câu thứ hai có thể đúng, nhưng nó thuộc cột hai và cần một dấu hiệu chống lưng. Vì vậy khi kể lại cho người khác, hãy kể kèm cả nhãn cột.

## CS3.3 | Vẽ các checkpoint thành một đồ thị

Ghi chép xong, ta sắp chúng thành hình. Mỗi checkpoint, tức một bản trọng số được lưu lại ở một thời điểm, là một nút. Mỗi giai đoạn huấn luyện là một cạnh nối hai nút, trên cạnh ghi đầu vào, dữ liệu, loss và ngân sách. Vẽ xong, bạn đặt ngón tay lên mô hình cuối và đi ngược về gốc. Đi tới đâu mà không biết bước tiếp theo từ đâu ra, thì đó là chỗ báo cáo còn thiếu.

Đồ thị này còn cho bạn biết ablation nào có nghĩa. Lấy hai mô hình trong bảng điểm và đếm xem chúng khác nhau mấy cạnh. Nếu là ba cạnh, chênh lệch điểm là tác động gộp của cả ba thay đổi. Thứ bạn cần tìm là một cặp chỉ khác nhau **một** cạnh. Đó là hai ô kề nhau trong thiết kế bốn ô ở [CS1](lesson:cs-ablation-design), chỉ khác một công tắc, giờ được vẽ thành hình. Không có cặp nào như vậy thì báo cáo chưa tách được công của thành phần đó, cho dù phần thảo luận có viết tự tin tới đâu.

## CS3.4 | Ba phép tính trên giấy nháp

Các con số trong cùng một báo cáo phải khớp với nhau, và bạn kiểm tra được điều đó trong vài phút.

**Đếm token.** Báo cáo ghi mỗi GPU xử lý 4096 token một bước, có 8 GPU, chạy 1000 bước, tổng cộng 30 triệu token. Nhân lên, ta được mức tối đa $4096\times8\times1000\approx32{,}8$ triệu. Vậy 30 triệu nghĩa là 91,6% số ô chứa token thật, phần còn lại là ô đệm, tức chỗ chèn thêm cho các chuỗi dài bằng nhau. Nghe hợp lý.

Còn nếu báo cáo ghi 40 triệu thì không khớp, vì đã vượt mức tối đa. Đừng vội nghĩ tới chuyện gian lận. Có thể họ dùng gradient accumulation, tức gộp nhiều lượt nhỏ thành một bước, mà quên viết, hoặc họ đếm "token" theo cách khác. Dù thế nào, bạn cũng đã có một câu hỏi rất cụ thể để gửi tác giả.

**Thông lượng.** Một câu như "10 tỉ token rollout trong 5 ngày trên 256 GPU" nghe rất đồ sộ và khó hình dung. Hãy chia nó về một GPU trong một giây, với một ngày có 86400 giây:

[[15 formula]]
% công thức (giữ nguyên): \frac{10^{10}}{5\times 86400\times 256}\approx 90{,}4\ \text{token/giây/GPU}
.cap Tổng số token chia cho số giây, rồi chia tiếp cho số GPU.
[[/]]

Giờ bạn có thể so con số khoảng 90 này với tốc độ sinh câu quen thuộc của một mô hình cùng cỡ. Nếu nó thấp hơn nhiều, có lẽ phần lớn thời gian đã dành cho việc khác, như huấn luyện, chờ nhau hoặc gọi công cụ. Đó mới là gợi ý, nên nó nằm ở cột hai.

**Điểm có thể xảy ra.** Đây là chuyện 71,4% ở đầu bài. Có 30 bài toán, mỗi bài làm một lần, thì điểm chỉ có thể là bội của $1/30$, tức 3,33%. Đúng 21 bài được 70%, đúng 22 bài được 73,3%. Không có cách nào ra 71,4%.

Nhưng nếu mỗi bài chạy 64 lần rồi lấy trung bình, ta có $30\times64=1920$ lượt chấm, và $1371/1920\approx71{,}4\%$ là hoàn toàn bình thường. Vậy là bạn vừa suy ra điểm này đến từ nhiều lần chạy, dù chú thích của bảng quên ghi. Ở bài 8 bạn sẽ gặp một báo cáo có ghi rõ điều này, bằng ký hiệu avg@64.

## CS3.5 | Một kết quả, nhiều câu chuyện

Mô hình mới hơn mô hình cũ 6 điểm toán, và ở giữa có thêm một giai đoạn chưng cất. Câu chuyện đầu tiên hiện ra trong đầu là chưng cất đã chuyển năng lực sang. Hãy dừng ở đó một chút và bắt mình nghĩ thêm. Câu chuyện thứ hai: giai đoạn ấy mang theo rất nhiều bài toán, nên SFT trên cùng dữ liệu cũng tăng được chừng ấy. Câu chuyện thứ ba: lúc đánh giá, mô hình mới được phép suy nghĩ dài hơn.

Làm sao chọn? Với mỗi câu chuyện, viết ra **một quan sát sẽ khác đi** nếu nó đúng. Nếu câu chuyện thứ hai đúng, một baseline SFT trên cùng dữ liệu cũng phải tăng gần 6 điểm. Nếu câu chuyện thứ ba đúng, câu trả lời của mô hình mới phải dài hơn. Giờ bạn quay lại báo cáo và biết chính xác mình cần tìm gì. Tìm không thấy cũng không uổng, vì đó chính là thí nghiệm bạn nên làm.

:::far Vì sao phải là quan sát "sẽ khác đi"?
[PB1](lesson:pb-events) gọi mức một giả thuyết giải thích được dữ liệu là likelihood. Nếu hai câu chuyện cùng dễ sinh ra mức tăng 6 điểm như nhau, likelihood của chúng bằng nhau, và con số 6 không làm bạn nghiêng về bên nào. Chỉ những quan sát có xác suất khác nhau dưới hai câu chuyện mới dịch chuyển được niềm tin. "Điểm tăng" hợp với cả ba câu chuyện ở trên. "Câu trả lời dài ra" thì chỉ câu chuyện thứ ba đòi hỏi, nên nó đáng để đi tìm.
:::

## CS3.6 | Chỗ trống nào đáng lo?

Tới đây cột ba của bạn chắc đã khá dài, và không phải ô trống nào cũng đáng mất ngủ. Có một cách thử nhanh: điền vào chỗ trống giá trị thấp nhất rồi giá trị cao nhất còn hợp lý, xem kết luận có đổi không.

Ví dụ báo cáo nói phương pháp mới rẻ hơn RL 40%, nhưng không cho biết con số ấy đã gồm chi phí teacher chưa. Giả sử chưa gồm, và teacher chiếm đâu đó từ 5% tới 60% tổng ngân sách. Gọi phần của teacher trong tổng là $s$. Khoản đã báo, bằng $0{,}6$ lần chi phí RL, khi ấy là phần $1-s$ còn lại, nên tổng thật bằng $0{,}6/(1-s)$. Ở đầu 5%, tổng chi phí bằng khoảng $0{,}6/0{,}95\approx0{,}63$ lần RL, vẫn rẻ. Ở đầu 60%, nó thành $0{,}6/0{,}4=1{,}5$ lần RL, tức là đắt hơn. Kết luận đảo ngược, nên đây là chỗ phải hỏi tác giả.

:::slow Sao lại chia, không cộng thêm cho nhanh?
Giả sử RL tốn 100 đồng, báo cáo ghi phương pháp mới tốn 60 đồng, chưa tính teacher. Nếu teacher chiếm một nửa tổng thật thì 60 đồng kia là nửa còn lại, và tổng là 120 đồng. Ai lấy 60 rồi cộng thêm một nửa của nó sẽ ra 90. Sai ở chỗ "một nửa" được tính trên tổng, chứ không phải trên phần đã báo. Phép chia $60/(1-0{,}5)=120$ làm đúng việc ấy.
:::

Ngược lại, nếu hệ số weight decay không được ghi mà giá trị hợp lý nào cũng cho cùng một câu chuyện, bạn chỉ cần ghi chú lại rồi đọc tiếp.

## CS3.7 | Đọc xong thì còn lại gì?

Một trang giấy là đủ. Trên đó có đồ thị checkpoint, bảng ba cột, ba phép tính kiểm tra, hai cách giải thích cạnh tranh nhau, và một thí nghiệm nhỏ nhất có thể phân biệt chúng. Trang này có ích hơn mười trang tóm tắt, vì người khác có thể chỉ vào một ô và nói "chỗ này tôi biết". Nhớ ghi cả phiên bản của báo cáo. Nhiều báo cáo sửa số liệu ở bản sau, và một câu trích không ghi phiên bản có khi vài tháng sau không ai tìm lại được.

[[25 code]]
.title CS3 · Ba phép kiểm tra số học
.prompt Trước khi chạy, hãy tính tay mức token tối đa và thông lượng mỗi GPU. Sau đó thử với một báo cáo khác: 40 bài toán, mỗi bài chạy một lần, điểm 71,4%. Có thể xảy ra không? Sửa mã để kiểm tra dự đoán của bạn.
.explain Mã làm lại ba phép tính ở mục CS3.4 và phép thử chi phí teacher ở mục CS3.6. Các con số là ví dụ tự đặt, không lấy từ báo cáo thật nào. Với 64 lần chạy, mã tìm ra hai số lượt đúng cùng làm tròn thành 71,4% là 1370 và 1371.
[[/]]

[[26 conceptlab]]
% model=interaction id=clab-cs-report-reconstruction
.lens Hãy tưởng tượng báo cáo chỉ cho bạn điểm mô hình gốc và mô hình cuối, tức hai ô "không có gì" và "cả hai". Bạn có tính được phần tương tác từ hai ô ấy không?
[[/]]

[[27 summary]]
.items
- Luôn giữ ba nhãn: viết rõ, suy ra, chưa biết. Bỏ nhãn đi thì suy đoán sẽ biến thành sự kiện trong trí nhớ của bạn.
- Đếm token, chia thông lượng và xem điểm có phải là bội hợp lệ không: ba phép tính ngắn đủ để phát hiện nhiều chỗ không khớp.
- Mỗi cách giải thích phải đi kèm một quan sát sẽ khác đi nếu nó đúng. Không có quan sát đó thì nó mới là một câu chuyện nghe hay.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Mỗi GPU xử lý 4096 token một bước, có 8 GPU, chạy 1000 bước. Báo cáo ghi tổng 40 triệu token. Bạn nhận xét gì?
A) Hợp lý, vì cùng cỡ với mức tối đa
*B) Vượt mức tối đa, nên hỏi lại cách đếm
C) Chắc chắn tác giả gian lận
D) Báo cáo còn thiếu 8 triệu bước
E: Mức tối đa là 32,8 triệu. Có thể còn gradient accumulation chưa được nhắc tới, hoặc "token" được đếm theo cách khác. Chưa khớp thì nên hỏi, chưa nên kết tội.

Q: 10 tỉ token trong 5 ngày trên 256 GPU. Mỗi GPU xử lý khoảng bao nhiêu token mỗi giây?
A) 9
B) 904
C) 0,9
*D) 90
E: $10^{10}/(5\times86400\times256)\approx90{,}4$.

Q: Bộ đề có 30 bài, mỗi bài chạy một lần. Điểm nào dưới đây không thể xuất hiện?
*A) 71,4%
B) 70%
C) 73,3%
D) 66,7%
E: Điểm phải là bội của $1/30$. Ba điểm còn lại ứng với 21, 22 và 20 bài đúng, còn 71,4% thì không ứng với số bài nào.

Q: Hai mô hình trong bảng khác nhau ở ba cạnh của đồ thị. Chênh lệch điểm cho bạn biết gì?
A) Tác động của cạnh cuối cùng
B) Hoàn toàn không cho biết gì
*C) Tác động gộp của cả ba thay đổi
D) Tác động trung bình của mỗi cạnh
E: Muốn tách riêng từng thay đổi, bạn cần một cặp mô hình chỉ khác nhau một cạnh.

Q: Báo cáo viết "dùng teacher chuyên biệt". Một tuần sau bạn kể lại là "teacher được huấn luyện bằng RL". Bạn mắc lỗi gì?
A) Làm tròn quá tay một kết quả
*B) Để suy đoán trôi sang cột viết rõ
C) Kết luận từ quá ít mẫu
D) Dùng sai đơn vị đo
E: Câu kể lại có thể đúng, nhưng nó là suy luận của bạn. Nó thuộc cột hai và cần kèm lý do.

Q: Có nhiều chỗ trống trong báo cáo. Nên hỏi tác giả chỗ nào trước?
*A) Chỗ có thể làm đảo kết luận
B) Chỗ nào cũng như nhau
C) Chỗ dễ trả lời nhất
D) Màu sắc của biểu đồ
E: Thử điền giá trị thấp nhất và cao nhất còn hợp lý. Nếu kết luận đổi theo, đó là chỗ đáng hỏi nhất.
[[/]]
