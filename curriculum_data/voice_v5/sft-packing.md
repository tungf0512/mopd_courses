@lesson sft-packing | SF3 | SFT Packing và Chuẩn hóa Loss: Boundaries, Token Weights & Optimizer Steps
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.formula.p.h3.p.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.p.quiz
@title
Ghép nhiều ví dụ vào một hàng mà không làm sai bài học
@short
Ghép chuỗi và chia trung bình
@lede
Các câu trả lời dài ngắn khác nhau, độn cho bằng nhau thì phí rất nhiều ô trống. Ghép chúng lại thành một hàng dài nghe như mẹo tiết kiệm vô hại. Nhưng ghép sai, câu trả lời của người này lại đọc được câu hỏi của người kia.
@studio
- Một bạn nói: "Chèn EOS giữa hai ví dụ rồi đặt lại vị trí về 0 là chúng tách nhau ra." Vẽ bảng sáu token trong bài để chỉ cho bạn ấy thấy còn thiếu gì.
- Tự dựng mặt nạ attention, mặt nạ nhãn và vị trí cho hai ví dụ dài ba token. Rồi tính trung bình theo token, trung bình theo ví dụ, và trung bình của các microbatch cho loss $[2]$ và $[0,0,0]$.
- Bạn chuyển một lần huấn luyện từ 1 GPU sang 4 GPU và loss báo ra khác hẳn. Liệt kê theo thứ tự những gì bạn sẽ kiểm tra: tử số, số token được chấm ở từng nơi, chỗ chia trung bình, chỗ cắt gradient và lịch learning rate.
@body

[[0 meaning]]
.why Ghép chuỗi và chia nhỏ batch là chuyện sắp xếp cho máy chạy nhanh. Chúng chỉ vô hại khi mỗi token vẫn thấy đúng ngữ cảnh của nó và vẫn có đúng trọng số trong loss. Bài này chỉ cho bạn cách kiểm tra cả hai điều kiện.
.learn
- Phân biệt ghép các ví dụ độc lập với nối văn bản thành một dòng liên tục.
- Dựng đúng ba thứ cho hàng ghép: ai được nhìn ai, chấm token nào, và vị trí bao nhiêu.
- Tính trung bình theo token, theo ví dụ, và theo microbatch, và biết khi nào chúng bằng nhau.
- Ghi lại số token được chấm và lịch huấn luyện để hai lần chạy so được với nhau.
.pre SF1 về phép dịch nhãn một ô, SF2 về dấu dừng và số token được chấm của từng mẫu, F6 về mặt nạ attention hình tam giác.
.next SF4 về LoRA và cách so sánh công thức. FW3 đọc mã nguồn, PG5 gặp lại chuyện chia trung bình khi mỗi câu còn mang thêm điểm thưởng.
[[/]]

## SF3.1 | Tiết kiệm chỗ, hay đổi luôn bài học?

[SF1](lesson:sft-objective) đã chỉ ra token nào được chấm, [SF2](lesson:sft-data) đã chỉ ra từng đoạn đến từ đâu. Giờ ta phải xếp chúng vào một ma trận chữ nhật để GPU xử lý. Một câu 30 token đứng cùng hàng với câu 1.000 token thì gần hết hàng của nó là ô độn. Cách tự nhiên để đỡ phí là ghép (*packing*): nối nhiều ví dụ vào cùng một hàng.

Trước khi ghép, hãy trả lời một câu: các ví dụ có được nhìn thấy nhau không? Khi pretraining, người ta hay nối tài liệu thành một dòng liên tục và chấp nhận token sau đọc được cả tài liệu trước. Với SFT, mỗi cuộc hội thoại là một chuyện riêng, và ta muốn kết quả giống như chạy từng cuộc một. Cả hai đều hợp lý, nhưng là hai bài học khác nhau. Phần còn lại của bài lo cho trường hợp thứ hai.

[[4 anim]]
% scene=packing id=anim-sft-packing-1
.lens Đếm số ô trống khi độn từng câu và khi ghép chung. Sau đó để ý ranh giới giữa các câu trong hàng ghép.
[[/]]

[[5 conceptlab]]
% model=reduction id=sft-packing-lab-1
.lens Giữ loss trung bình của từng câu rồi thay đổi số token được chấm. Ở cấu hình nào hai kiểu trung bình cho cùng một số?
[[/]]

## SF3.2 | Ba bức tường cần dựng

Một token chịu ảnh hưởng của hàng xóm qua ba đường: nó đọc ai, nó phải đoán ai, và nó tưởng mình đứng thứ mấy. Để hai ví dụ nằm chung hàng mà vẫn như ở riêng, ta tách chúng ở cả ba chỗ.

Đầu tiên là attention. Token $i$ chỉ được đọc token $j$ khi hai token thuộc cùng một ví dụ và $j\le i$. Nếu còn ô độn thì che thêm ô độn. Thứ hai là nhãn: không bắt token cuối của ví dụ trước đoán token đầu của ví dụ sau. Thứ ba là vị trí: đánh số lại từ 0 cho mỗi ví dụ nếu lúc chạy riêng bạn cũng đánh số từ 0.

Người mới hay nghĩ chỉ cần chèn EOS hoặc đặt lại vị trí là đủ. EOS chỉ là một token như bao token khác, nó không chặn ai nhìn ai. Đặt lại vị trí về 0 cũng vậy, trừ khi nhân attention, tức đoạn mã tính attention trên GPU, được viết để đọc ranh giới từ đó. Nếu nó vẫn dùng mặt nạ tam giác cho cả hàng, ví dụ B vẫn đọc trọn ví dụ A. Che loss ở ranh giới cũng không sửa được chuyện này, vì biểu diễn của B đã lẫn A rồi. SF1 đã cho thấy điều tương tự: che là không chấm, chứ không phải không đọc.

Chiều ngược lại cũng hỏng. Attention tách đúng mà vẫn chấm bước nhảy từ EOS của A sang BOS của B thì mô hình học một phép chuyển vô nghĩa.

## SF3.3 | Ghép thử hai ví dụ dài ba token

Lấy `[BOS, A, EOS]` và `[BOS, B, EOS]`, ghép thành sáu token. Đánh số ví dụ cho từng token: `[0, 0, 0, 1, 1, 1]`. Trong mỗi ví dụ ta chấm nội dung và EOS, không chấm BOS, nên mặt nạ gốc là `[0, 1, 1, 0, 1, 1]`. Dịch nhãn đi một ô như ở SF1, ta được `[1, 1, 0, 1, 1]`. Số 0 ở giữa chính là bức tường thứ hai: logit tại EOS đầu tiên không phải đoán BOS của ví dụ sau.

Vị trí đánh lại thành `[0, 1, 2, 0, 1, 2]`. Với vài kiểu mã hóa vị trí tương đối, dịch cả đoạn đi một khoảng không làm đổi kết quả, nhưng đừng dựa vào điều đó cho mọi kiến trúc.

Muốn chắc chắn, hãy chạy hai ví dụ riêng rồi chạy hàng ghép, so loss từng token. Giữ nguyên nội dung, nhãn, vị trí, kiểu số và tắt dropout. Hai bên nên khớp nhau trong một sai số nhỏ, vì các phép cộng số thực có thể làm theo thứ tự khác.

## SF3.4 | Chia cho số token hay chia cho số ví dụ

Hàng đã ghép đúng, giờ tới chuyện chia trung bình. Gọi $S_i$ là tổng loss của ví dụ $i$ và $N_i>0$ là số token được chấm của nó, với $M$ ví dụ. Ta có hai cách lấy trung bình đều nghe rất tự nhiên:

[[14 formula]]
% công thức (giữ nguyên): L_{\rm token}=\frac{\sum_i S_i}{\sum_i N_i},\qquad L_{\rm example}=\frac1M\sum_i\frac{S_i}{N_i}
.cap Bên trái gom mọi token lại rồi chia một lần. Bên phải tính trung bình trong từng ví dụ trước, rồi mới lấy trung bình các ví dụ.
[[/]]

Thử hai câu trả lời: câu thứ nhất có một token với loss 2, câu thứ hai có ba token loss đều bằng 0. Trung bình theo token là $2/4=0{,}5$. Trung bình theo ví dụ là $(2+0)/2=1$. Gấp đôi nhau, dù dữ liệu y hệt. Với cách đầu, mỗi token có một phiếu nên câu dài nặng hơn. Với cách sau, mỗi câu có một phiếu.

Không có cách nào đúng cho mọi việc, nhưng phải biết mình đang dùng cách nào. Hai lỗi hay gặp là chia cho độ dài cả hàng tính cả ô độn, và coi một hàng ghép như một ví dụ. Ở lỗi thứ hai, chỉ cần xếp lại các ví dụ vào hàng khác là trọng số của chúng đổi theo, trong khi dữ liệu không đổi chữ nào.

:::far Lá phiếu này sẽ quay lại trong RL
Trung bình trong từng câu nghĩa là mỗi token nhận trọng số $1/N_i$: câu càng dài, mỗi token càng nhẹ. Ở SFT, câu nào cũng được đẩy lên nên phép chia chỉ quyết định đẩy mạnh hay nhẹ. Sang RL, câu trả lời có điểm khen chê, và cùng phép chia ấy lại làm mỗi token của một câu sai dài bị phạt nhẹ hơn mỗi token của một câu sai ngắn. [U1](lesson:u-drgrpo) theo dấu chuyện này trong GRPO, còn [PG5](lesson:pg-weighting) hỏi: nếu phần thưởng thuộc về cả câu thì nên lấy tổng hay lấy trung bình?
:::

## SF3.5 | Chia nhỏ batch mà kết quả không đổi

Bạn đã chọn trung bình theo token. Có một chỗ khác âm thầm đổi lại lựa chọn ấy. Batch lớn quá không vừa bộ nhớ, bạn chia nó thành vài microbatch, tính gradient từng phần, cộng dồn lại rồi mới cập nhật một lần. Muốn kết quả bằng đúng một batch lớn, mỗi phần phải lấy *tổng* loss chia cho tổng số token được chấm $C$ của cả lần cập nhật. Mọi phần cũng phải tính tại cùng một bộ trọng số, tức là không cập nhật giữa chừng.

Hãy xem điều gì xảy ra nếu mỗi phần tự lấy trung bình rồi ta trung bình các trung bình. Với hai microbatch có 1 và 3 token như ví dụ trên, bạn được 1 thay vì $0{,}5$. Hai con số chỉ trùng nhau khi số token ở các phần bằng nhau, hoặc khi bạn đã nhân trọng số để bù.

:::slow Vì sao trung bình của hai trung bình lại lệch?
Đếm xem mỗi token được mấy phần phiếu. Batch lớn có $4$ token, mỗi token đúng $1/4$. Giờ chia làm hai phần, mỗi phần được một nửa số phiếu. Phần đầu chỉ có một token nên nó ôm trọn $1/2$. Phần sau có ba token, mỗi token còn $1/2\times1/3=1/6$. Token lẻ loi bỗng nặng gấp ba token khác, chỉ vì nó tình cờ đứng một mình. Chia mỗi phần cho $C=4$ thì ai cũng trở lại $1/4$.
:::

Lỗi còn có thể đi theo chiều ngược lại. Nhiều thư viện đã tự đếm token hộ bạn, và nếu bạn chia thêm cho số bước cộng dồn thì gradient nhỏ đi một cách oan uổng. Chạy trên nhiều GPU còn thêm một lần trung bình qua các máy như ở P4, PG5 suy ra hệ số cần thiết. Đừng chép hệ số ấy từ dự án khác khi chưa biết thư viện của mình đã chia ở đâu.

Kể cả khi mẫu số đúng, "batch hiệu dụng bằng nhau" vẫn chưa phải "huấn luyện giống nhau". Dropout bốc số khác, gradient bị cắt ở từng phần thay vì sau khi cộng xong, hay trạng thái Adam được cập nhật giữa chừng đều làm kết quả lệch. Lịch learning rate tính theo bước hay theo token cũng cần thống nhất trước khi so hai cách ghép.

## SF3.6 | Trong thư viện, ranh giới đi qua những đâu

Bật một cờ tên là `packing` thì ba bức tường có tự mọc lên không? Hãy lần theo mã của bản TRL mà bài này đọc. Độ dài từng ví dụ được chuyển vào bộ gom batch. Tại đó, vị trí được đánh lại cho mỗi ví dụ, nhãn ở token đầu mỗi ví dụ bị che, và ranh giới được chuyển tiếp cho nhân attention biết xử lý chuỗi nhiều độ dài. Nhãn được dựng từ trước khi ghép. Lúc tính loss, thư viện chia cho số nhãn hợp lệ hoặc cho mẫu số được truyền vào, còn các nhánh như label smoothing và loss tự viết thì đi đường riêng.

Chuỗi này đứt ở mắt nào cũng hỏng. Ví dụ, bạn tự tiền xử lý dữ liệu, giữ các token đã ghép nhưng làm rơi trường `seq_lengths`: chương trình vẫn chạy, còn ranh giới thì không ai biết nữa. Hoặc nhân attention bạn chọn không đọc ranh giới. Ta mới đọc mã của một phiên bản cụ thể, nên với thiết lập của mình, bạn hãy làm phép thử ghép và không ghép ở mục SF3.3.

## SF3.7 | Khi báo cáo "nhanh hơn hai lần"

Ghép chuỗi hay được giới thiệu bằng con số token mỗi giây, nhưng ít ai nói đó là token nào. Một batch đầy prompt dài xử lý rất nhiều token mà dạy được rất ít. Hãy ghi riêng: số token đầu vào, số token được chấm, số ô độn, số ví dụ gốc, số mẫu bị bỏ hoặc bị cắt, và số bước cập nhật. Khi đánh giá bằng cách cho mô hình trả lời, chạy từng hội thoại độc lập, để nó không vô tình đọc đáp án của câu bên cạnh.

Trong lab, bạn sẽ dựng bảng "ai được nhìn ai" cho sáu token và tính lại các kiểu trung bình bằng số học thuần. Làm xong, thử áp dụng cho một hàng ghép thật của bạn: ghi số thứ tự ví dụ, vị trí, mặt nạ nhãn, tổng loss và số token ở từng phần. Có tờ giấy ấy, bạn trả lời được câu hỏi ở đầu bài: lần ghép này chỉ tiết kiệm chỗ, hay đã đổi cả bài học.

[[26 code]]
.title SF3 · Ranh giới trong hàng ghép và ba kiểu trung bình
.prompt Vẽ bảng $6\times6$ cho biết token nào đọc được token nào khi ghép hai ví dụ dài ba token. Rồi tính trung bình theo token và theo ví dụ cho loss $[2]$ và $[0,0,0]$. Sau đó đổi loss thứ hai thành $[1,1,1]$ và đoán hai con số mới trước khi chạy.
.explain Bảng in ra có hai khối tam giác $3\times3$ nằm trên đường chéo, phần còn lại toàn `False`: hai ví dụ không thấy nhau. Hai kiểu trung bình là $0{,}5$ và $1$. Phần đóng góp của hai microbatch là $0{,}5$ và $0$, cộng lại đúng bằng trung bình theo token. Mã chỉ mô tả mặt nạ, nên nhân attention thật có tuân theo nó không thì bạn vẫn phải tự kiểm tra.
[[/]]

[[27 summary]]
.items
- Muốn các ví dụ trong hàng ghép độc lập, phải tách cả attention, nhãn lẫn vị trí. EOS và việc đánh lại vị trí không chặn được attention.
- Trung bình theo token và theo ví dụ cho trọng số khác nhau mỗi khi các câu có số token được chấm khác nhau.
- Chia nhỏ batch chỉ cho cùng một cập nhật khi mẫu số đúng, trọng số giữ nguyên trong lúc cộng dồn, và dropout cùng việc cắt gradient được xử lý như nhau.
[[/]]

[[28 reflist]]
[[/]]

Từ đây bạn có thể rẽ theo hai hướng. Về chuyện cộng dồn, [OP3](lesson:opt-training-step) đi qua trọn một bước huấn luyện, từ tử số và số token tới cắt gradient, gộp nhiều GPU và lịch learning rate. [NM1](lesson:nm-statistics) cho một phản ví dụ hay: có batch norm thì chia nhỏ batch vẫn ra kết quả khác, dù mẫu số đúng.

Về chuyện ai nhìn thấy ai, [AT2](lesson:at-heads) nối mặt nạ với các đầu attention và cache, còn [KV1](lesson:kv-lifecycle) phân biệt vị trí của token đang đọc với token mà logit phải đoán.

[[31 quiz]]
.qs
Q: Ta đánh lại vị trí từ 0 ở ví dụ thứ hai, nhưng nhân attention vẫn dùng mặt nạ tam giác cho cả hàng. Hai ví dụ đã tách nhau chưa?
A) Rồi, vì vị trí đánh lại từ 0 đã đánh dấu ranh giới
B) Rồi, vì token EOS ở giữa đã chặn hai ví dụ ra
*C) Chưa, vì mặt nạ vẫn cho đọc mọi token phía trước
D) Chưa, nhưng chỉ cần che loss ở ranh giới là đủ
>A) Vị trí chỉ là con số đưa vào phần mã hóa vị trí. Nhân attention không đọc ranh giới từ đó thì mặt nạ tam giác vẫn cho B nhìn thấy A.
>B) EOS là một token như mọi token khác. Mặt nạ tam giác vẫn cho các token sau EOS nhìn ngược qua nó.
>D) Che loss chỉ bỏ điểm ở đúng chỗ nối. Biểu diễn của các token B đã trộn thông tin của A, nên loss của chúng vẫn bị ảnh hưởng.
E: Mặt nạ tam giác cho mỗi token đọc mọi token đứng trước trong hàng, kể cả token của ví dụ khác. Phải có mặt nạ biết ranh giới. Che loss ở chỗ nối không gỡ được phần A đã lẫn vào biểu diễn của B.
S: SF3.2

Q: Hai câu nằm chung một hàng ghép, loss từng token là $[2]$ và $[0,0,0]$. Trung bình theo token và trung bình theo ví dụ lần lượt là bao nhiêu?
A) $0{,}5$ và $0{,}5$
B) $1$ và $0{,}5$
C) $0{,}5$ và $2$
*D) $0{,}5$ và $1$
>A) Bạn đã coi cả hàng ghép là một ví dụ, nên trung bình theo ví dụ trùng với trung bình theo token. Ở đây có hai ví dụ, mỗi ví dụ một phiếu.
>B) Bạn đã đảo hai cách. Gom 4 token rồi chia một lần mới là theo token: $2/4$.
>C) Bạn đã cộng trung bình của hai câu, $2+0$, nhưng quên chia cho số ví dụ $M=2$.
E: Theo token, ta gom cả 4 token: $2/4=0{,}5$. Theo ví dụ, mỗi câu tính trung bình riêng rồi mới lấy trung bình: $(2+0)/2=1$. Hai số khác nhau vì hai câu có số token được chấm khác nhau.
S: SF3.4

Q: Hàng ghép `[BOS, A, EOS, BOS, B, EOS]` gồm hai ví dụ độc lập, ta chấm nội dung và EOS. Mặt nạ nhãn trước khi dịch là gì?
*A) `[0, 1, 1, 0, 1, 1]`
B) `[1, 1, 1, 1, 1, 1]`
C) `[0, 0, 0, 1, 1, 1]`
D) `[1, 1, 0, 1, 1]`
>B) Bạn đã chấm cả hai BOS. BOS không phải thứ mô hình cần đoán, và chấm BOS thứ hai buộc mô hình học bước nhảy từ EOS sang ví dụ khác.
>C) Đây là số thứ tự ví dụ của từng token. Nó dùng để dựng mặt nạ attention, không cho biết token nào được chấm.
>D) Đây là mặt nạ sau khi dịch nhãn đi một ô, nên chỉ còn năm số. Đề hỏi mặt nạ gốc, mỗi token một số.
E: Trong mỗi ví dụ ta chấm nội dung và EOS, bỏ BOS, nên mặt nạ là `[0, 1, 1]` lặp hai lần. Dịch đi một ô mới ra `[1, 1, 0, 1, 1]`, và số 0 ở giữa chặn việc đoán BOS của ví dụ sau.
S: SF3.3

Q: Một lần cập nhật gồm hai microbatch: phần đầu có 1 token được chấm, phần sau có 3. Muốn gradient đúng như một batch lớn lấy trung bình theo token, mỗi phần phải chia tổng loss của nó cho gì?
A) Số token được chấm của phần đó, rồi chia đôi kết quả
*B) Tổng số token được chấm của cả hai phần, tức là 4
C) Số token được chấm của phần đó, rồi cập nhật ngay
D) Tổng số ô của cả hai phần, tính cả các ô độn
>A) Đó là trung bình các trung bình. Token lẻ loi ở phần đầu được trọng số $1/2$ thay vì $1/4$; cách này chỉ đúng khi hai phần có số token bằng nhau.
>C) Cập nhật giữa chừng thì phần sau được tính ở bộ trọng số khác, nên không còn là một cập nhật của batch lớn nữa.
>D) Ô độn không được chấm. Đưa chúng vào mẫu số thì gradient nhỏ đi và trọng số phụ thuộc vào cách độn.
E: Batch lớn chia tổng loss cho 4 token. Mỗi phần chia tổng của mình cho 4 rồi cộng gradient lại thì ra đúng con số đó. Nếu thư viện đã tự đếm token hộ bạn, đừng chia thêm cho số bước cộng dồn.
S: SF3.5
[[/]]
