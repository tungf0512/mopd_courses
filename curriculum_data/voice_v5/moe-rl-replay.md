@lesson moe-rl-replay | MX5 | Router Replay: Khi Máy Sinh Và Trainer Đi Qua Hai Bộ Expert
@sig meaning.h3.p.p.anim.h3.p.p.formula.p.h3.p.p.p.p.h3.p.p.h3.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Router replay: khi máy sinh và trainer đi qua hai bộ expert
@short
MoE trong RL
@lede
Cùng trọng số, cùng câu trả lời, chỉ đổi batch từ 1 sang 8, và 38% token đi qua một expert khác. Làm RL trên một mô hình như vậy, bạn đang tính gradient cho policy nào?
@studio
- Giải thích router replay cho một kỹ sư hệ thống trong năm câu: ghi lại cái gì, dùng lại ở đâu, tốn bao nhiêu chỗ lưu.
- Một mô hình có 48 lớp và 60% token bị đổi expert ít nhất một lần. Nếu các lớp đổi độc lập với nhau, xác suất đổi ở mỗi lớp là bao nhiêu?
- Lập kế hoạch cho một buổi đo so sánh fp16 với bf16, có và không có replay. Bạn sẽ báo cáo những đại lượng nào, và kết quả nào sẽ khiến bạn quyết định không cần replay?
@body

[[0 meaning]]
.why Trong RL, máy sinh viết câu trả lời rồi trainer chấm lại chính câu ấy để tính gradient. Ta ngầm tin rằng hai bên là cùng một mô hình. Với MoE, một sai số làm tròn bé xíu có thể gửi token sang expert khác, và niềm tin ấy đổ vỡ. Bài này xem chuyện đó xảy ra thường tới đâu và cách chép lại đường đi để sửa.
.learn
- Tính xác suất có ít nhất một lần đổi expert khi token đi qua nhiều lớp.
- Giải thích router replay sửa được gì và không sửa được gì.
- Lập ba phép đo độ lệch trước khi chạy RL trên MoE.
.pre MX2 về lựa chọn mong manh của router, MX4 về cỡ lô. U3 sẽ bàn kỹ độ lệch giữa máy sinh và trainer.
.next FN4 về độ trôi và score centering.
[[/]]

## MX5.1 | Hai máy, một bộ trọng số, hai đường đi

Bạn đang chạy RL trên một mô hình MoE. Máy sinh viết câu trả lời với batch 1, còn máy huấn luyện chấm lại cùng câu ấy với batch 8. Trọng số ở hai bên giống hệt nhau, nên bạn chờ đợi log-xác suất trùng nhau tới vài chữ số sau dấu phẩy.

Tác giả [iykshani](https://x.com/iykshani/status/2132494929977065958) đã thử đúng việc này trên mô hình Granite 1 tỉ tham số, 32 expert, mỗi token dùng 8. Ở độ chính xác bf16, chỉ đổi batch từ 1 sang 8 đã khiến 38% token đổi ít nhất một expert trong 24 lớp. Đây là thí nghiệm cá nhân trên một mô hình nhỏ, nhưng [bài báo Rollout Routing Replay](https://arxiv.org/abs/2510.11370), gọi tắt là R3, cũng thấy điều tương tự trên Qwen3-30B-A3B: khoảng 10% router chọn khác nhau giữa hai hệ, và 94% token có ít nhất một lớp đi khác đường.

[[4 anim]]
% scene=replay id=anim-moe-rl-replay-1
.lens So hai đường của trainer: khi nó tự chọn expert, và khi nó đọc danh sách mà máy sinh đã ghi.
[[/]]

## MX5.2 | Từ một phần nghìn tới một hàm khác

Sai số làm tròn thì mô hình nào cũng có. Với mô hình dày, nó chỉ làm log-xác suất lệch chút ít, và [U3](lesson:u-mismatch) đã dạy cách đo rồi sửa. Vì sao ở MoE chuyện lại nghiêm trọng hơn? Vì router lấy top-$k$, mà top-$k$ là một bậc thang. Hai điểm số sát nhau chỉ cần lệch rất ít là đổi thứ tự, và token lập tức đi qua một expert khác, tức một hàm khác.

Những cặp điểm số sát nhau như vậy có hiếm không? Hãy nhìn vào độ mịn của số. Quanh giá trị $1{,}5$, hai số bf16 kề nhau cách nhau $0{,}0078125$. Với fp16, khoảng cách ấy là $0{,}000977$, mịn hơn tám lần. Mọi cặp điểm số chênh nhau ít hơn một ô lưới đều có nguy cơ bị xếp sai hoặc bị coi là hòa. Mỗi token lại phải qua mấy chục lớp, lớp nào cũng là một lần có thể trượt. Gọi $p$ là xác suất đổi ở một lớp và $L$ là số lớp:

[[8 formula]]
% công thức (giữ nguyên): P(\text{ít nhất một lần đổi})=1-(1-p)^{L}
.cap Lấy 1 trừ đi xác suất không lớp nào đổi. Công thức này đúng khi các lớp đổi độc lập với nhau.
[[/]]

Áp vào số của Granite, 38% sau 24 lớp ứng với $p$ khoảng $1{,}97\%$ mỗi lớp. Tỉ lệ ở từng lớp nhỏ thôi, nhưng cộng dồn thì không nhỏ chút nào. Giờ thử với số của bài R3: $p=10\%$ và 48 lớp cho $99{,}4\%$, trong khi họ đo được 94%. Công thức hứa nhiều hơn thực tế, vậy các lần đổi **không độc lập**. Chúng dồn vào một số token, có lẽ vì khi một lớp sớm đã đổi thì đầu vào của các lớp sau cũng đổi theo. Cách làm này đáng nhớ: lấy công thức độc lập làm mốc, rồi học từ chỗ nó lệch với số đo.

## MX5.3 | Replay: chép lại đường đi

Nếu rắc rối nằm ở chỗ hai bên chọn khác nhau, thì cách sửa thẳng nhất là chỉ cho chọn một lần. Khi sinh, máy sinh ghi lại mỗi token đã dùng những expert nào ở từng lớp. Khi huấn luyện, trainer bỏ qua bước chọn top-$k$ và dùng danh sách đã ghi. Trọng số trộn $w_i$ thì vẫn tính từ điểm số hiện tại, nên gradient vẫn chảy về router như thường.

Lab dựng một lớp MoE nhỏ và làm tròn điểm số để xem replay giúp được bao nhiêu. Ở bf16, $2{,}8\%$ lần chọn bị đổi và KL trung bình giữa hai bên là $1{,}33\times10^{-3}$. Bật replay, KL còn $1{,}29\times10^{-4}$, tức khoảng 90% khoảng cách đã được lấp. Ở fp16 thì không lần chọn nào bị đổi, KL vốn đã chỉ là $2{,}27\times10^{-6}$, nên replay không có gì để sửa.

Số đo trên Granite lại có hình dạng khác hẳn. Replay lấp được 41% khoảng cách ở bf16 nhưng tới 92% ở fp16, và khi dùng cả fp16 lẫn replay thì khoảng cách giảm hơn 70 lần. Vì sao lab và mô hình thật gần như ngược nhau? Trong mô hình thật, bf16 còn gây sai số ở attention, ở chuẩn hóa, ở mọi phép nhân, và replay không động tới những chỗ đó. Khi fp16 đã dọn bớt các nguồn ấy, phần còn lại chủ yếu là do đổi expert, lúc này replay mới phát huy hết tác dụng. Lab của ta chỉ có một nguồn sai số nên không kể được phần chuyện này. Gặp mâu thuẫn như vậy, hãy tin số đo hơn lab.

Bài [Defeating the Training-Inference Mismatch via FP16](https://arxiv.org/abs/2510.26788) đi theo hướng còn lại: đổi định dạng số để hai bên gần nhau hơn ngay từ đầu. Bù lại, bạn phải canh chừng tràn số, vì fp16 có khoảng giá trị hẹp.

## MX5.4 | Vì sao RL nhạy hơn huấn luyện thường?

Trong pretraining, vài token đi nhầm expert chỉ là chút nhiễu lẫn vào hàng tỉ token khác. RL thì khác, vì công thức gradient được viết với giả định rằng mẫu đến từ đúng policy đang được lấy đạo hàm. Khi hai policy khác nhau, ước lượng gradient có thêm một độ trôi chẳng liên quan gì tới phần thưởng. [FN4](lesson:fn-score-centering) tách riêng độ trôi ấy ra và chỉ cho bạn thấy nó tự khuếch đại qua nhiều bước như thế nào.

Bài R3 báo cáo rằng trên MoE, huấn luyện mà không sửa độ lệch có thể sụp hẳn, còn khi có replay thì chạy ổn định. Kết quả đó đến từ mô hình và cấu hình của họ. Trước khi dựng thêm cả một hệ thống ghi và phát lại, bạn nên đo ba con số trên mô hình của chính mình.

## MX5.5 | Ba phép đo, mỗi phép vài phút

- **Tỉ lệ token đổi expert** giữa máy sinh và trainer, tách theo từng lớp. Nếu ngay lớp đầu đã đổi nhiều, hãy tìm khác biệt ở phần embedding hoặc ở định dạng số.
- **KL hoặc chênh lệch log-xác suất trung bình**, và nhớ vẽ cả phần đuôi. Trung bình có thể rất nhỏ, nhưng chỉ cần một phần nghìn số token lệch 5 nat là đủ làm hỏng tỉ số importance.
- **Phép thử với chính mình**: chạy trainer hai lần trên cùng dữ liệu nhưng khác batch. Nếu trainer đã lệch với chính nó thì đừng đổ lỗi cho máy sinh.

## MX5.6 | Replay tốn bao nhiêu, và không hứa điều gì

Mỗi token phải lưu $k$ chỉ số cho mỗi lớp MoE. Với 48 lớp, $k=8$ và 1 byte cho mỗi chỉ số, đó là $48\times8=384$ byte một token, và một rollout 8.000 token tốn khoảng 3 MB. Dung lượng không đáng lo. Phiền ở chỗ mẩu dữ liệu này phải đi theo token qua mọi khâu: ghép prompt, cắt ngữ cảnh, dùng lại bộ đệm tiền tố. Riêng với bộ đệm tiền tố, phần prompt đã được tính từ trước nên đường đi của nó cũng phải được lưu theo.

Giới hạn khó hơn nằm ở ý nghĩa của phép tính. Với replay, trainer lấy đạo hàm của "mô hình với đường đi cố định". Nếu trainer cập nhật nhiều bước trên cùng một rollout, đường đi cũ ngày càng xa đường mà mô hình mới sẽ tự chọn. Khi ấy replay chỉ giữ cho phép tính khớp với lúc sinh, còn lúc phục vụ mô hình có thể đi đường khác. Làm ít bước trên mỗi lô rollout là cách đơn giản nhất để khoảng cách này không lớn.

[[23 code]]
.title MX5 · Làm tròn số, đổi expert, rồi phát lại
.prompt Trước khi mở mã, hãy tính $p$ mỗi lớp từ con số 38% sau 24 lớp, và xác suất đổi ít nhất một lần khi $p=10\%$ qua 48 lớp. Sau đó tăng số expert `E` hoặc giảm `K` và đoán xem tỉ lệ đổi tập expert tăng hay giảm.
.explain Hai bên dùng cùng trọng số, chỉ cộng các số hạng theo thứ tự ngược nhau và làm tròn sau mỗi phép cộng. Như vậy cũng đủ để ở bf16 có $2{,}8\%$ lần chọn bị đổi, còn fp16 thì không lần nào. Đây là một lớp MoE nhỏ với trọng số ngẫu nhiên, chạy trên CPU để thấy cơ chế. Muốn biết mô hình của bạn lệch bao nhiêu thì phải đo trên chính nó.
[[/]]

[[24 conceptlab]]
% model=numerics id=clab-moe-rl-replay
.lens Về mặt toán, cộng cùng một số vào mọi logit không làm softmax thay đổi. Hãy tăng số ấy lên và xem máy tính có đồng ý không.
[[/]]

[[25 summary]]
.items
- Sai số làm tròn rất nhỏ cũng có thể đổi hẳn tập expert, vì top-$k$ là một bậc thang.
- Replay dùng lại danh sách expert đã ghi, còn trọng số trộn vẫn tính lại, nên router vẫn học.
- Công thức độc lập cho $99{,}4\%$ mà phép đo cho 94%: các lần đổi đang dồn vào một số token.
- Replay giữ cho trainer khớp với lúc sinh. Càng cập nhật nhiều bước trên một lô, đường đi đã ghi càng cũ.
[[/]]

[[26 reflist]]
[[/]]

[[27 quiz]]
.qs
Q: Vì sao một sai số rất nhỏ ở logit của router có thể làm đầu ra đổi mạnh?
A) Softmax luôn khuếch đại sai số
B) Expert không có hàm kích hoạt
C) Trọng số được lưu ở fp32
*D) Top-$k$ là bậc thang nên tập expert có thể đổi
E: Hai điểm số sát nhau chỉ cần lệch một chút là đảo thứ tự, và token đi qua một expert khác hẳn.

Q: Khi sinh, router replay ghi lại thứ gì?
A) Gradient của router
*B) Danh sách expert mà mỗi token đã dùng ở từng lớp
C) Toàn bộ đầu ra của các expert
D) Phần thưởng của câu trả lời
E: Trainer dùng lại danh sách ấy và tự tính lại trọng số trộn, nên chỉ cần lưu vài trăm byte cho mỗi token.

Q: Khi bật replay, router còn nhận gradient không?
A) Có, qua bước chọn top-$k$
*B) Có, qua trọng số trộn trên tập expert đã ghi
C) Không, router bị đóng băng
D) Chỉ khi dùng fp16
E: Replay chỉ cố định bước chọn. Điểm số hiện tại vẫn đi vào softmax để tính trọng số trộn, và gradient chảy qua đó.

Q: Mỗi router đổi với xác suất 10%, mô hình có 48 lớp. Công thức độc lập cho $99{,}4\%$ còn đo được 94%. Điều này gợi ý gì?
A) Router không có nhiễu
B) Phép đo chắc chắn sai
*C) Các lần đổi dồn vào một số token
D) Mỗi token chỉ đi qua 24 lớp
E: Nếu các lớp đổi độc lập thì số token bị ảnh hưởng phải cao hơn. Đo được thấp hơn nghĩa là các lần đổi có liên quan với nhau.

Q: Trong lab, replay không cải thiện gì ở fp16. Vì sao?
*A) Ở fp16, lab không có lần chọn nào bị đổi
B) fp16 không chạy được replay
C) Replay chỉ chạy với batch bằng 1
D) KL ở fp16 lớn hơn ở bf16
E: Không có lần đổi nào thì replay không có gì để sửa. Mô hình thật có thêm nhiều nguồn sai số, nên số đo trên Granite có hình dạng khác.

Q: Trainer cập nhật rất nhiều bước trên cùng một lô rollout có replay. Rủi ro nào tăng lên?
A) Danh sách expert tự dài thêm
B) Phần thưởng bị đổi dấu
C) Trainer hết expert để chọn
*D) Đường đi đã ghi xa dần đường mà mô hình mới sẽ chọn
E: Replay giữ cho phép tính khớp với lúc sinh. Khi mô hình đã thay đổi nhiều, lúc phục vụ nó sẽ tự chọn đường khác.
[[/]]
