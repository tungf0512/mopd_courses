@lesson dpo-contracts | DP3 | DPO từ Pair tới Tensor: Sequence Scores, Shifting, Length, Adapters & Cache
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.p.quiz
@title
DPO từ cặp câu trả lời tới tensor: chấm điểm cho đúng
@short
DPO: chấm điểm một cặp cho đúng
@lede
Loss DPO chỉ cần bốn con số cho mỗi cặp câu trả lời. Nghe thật dễ, cho tới khi bạn lệch một ô, quên một token kết thúc, và mô hình vẫn vui vẻ học từ bốn con số sai.
@studio
- Kể lại hành trình của một cặp câu trả lời: từ đoạn chat, qua các token, tới token đích đã dịch, mặt nạ, rồi bốn log-xác suất. Ở mỗi chặng, điều gì có thể hỏng mà chương trình không báo lỗi?
- Tự tính margin $0{,}1\ln(16/7)$ từ các xác suất trong bài. Sau đó thử chia mỗi điểm cho độ dài câu và giải thích vì sao bạn đang tối ưu một thứ khác.
- Bạn nhận lại một dự án DPO có sẵn cache điểm của mô hình tham chiếu. Hãy viết danh sách những thông tin phải có thì bạn mới dám dùng lại cache đó, và chỉ ra nhánh adapter, nhánh loss nào trong mã nguồn đang chạy.
@body

[[0 meaning]]
.why Các bài trước viết $\log\pi(y\mid x)$ như thể đó là một con số có sẵn. Trong mã thật, bạn phải tự dựng nó từ logit, token đích và mặt nạ. Bài này đi cùng một cặp câu trả lời qua từng bước ấy, để bốn con số đưa vào loss đúng là bốn con số bạn muốn.
.learn
- Dựng token đích và mặt nạ cho một cặp có phần đầu chung, token kết thúc và phần đệm.
- Tính margin của cặp từ xác suất từng token, và thấy vì sao cộng khác với lấy trung bình.
- Phát hiện khi nhãn không còn khớp với câu, do bị cắt ngắn hoặc do hai prompt được ghép khác nhau.
- Mô tả mô hình tham chiếu qua adapter và cache, và nói rõ điều gì mới chỉ được đọc trong mã, điều gì đã chạy thật.
.pre DP1 và DP2 về loss và gradient của DPO; B2 về token; SF2 về mặt nạ và cách dịch chuỗi token.
.next S6 có lab GPU và ghi rõ phạm vi của nó; FW3 đọc mã nguồn; DP5 bàn về các nhánh loss và chỉ số.
[[/]]

## DP3.1 | Bốn con số phải nói về cùng một chuyện

Với mỗi cặp, DPO chấm câu được chọn và câu bị loại, mỗi câu hai lần: một lần bởi mô hình đang học, một lần bởi mô hình tham chiếu. Bạn có thể ném bốn tensor cùng kích thước vào hàm loss và nó chạy ngay, không một lời phàn nàn. Nhưng kích thước khớp nhau không có nghĩa là nội dung khớp nhau.

Bốn con số ấy chỉ so được khi chúng dùng cùng một prompt, cùng những câu trả lời và cùng cách tính. [KD4](lesson:kd-contracts) sẽ quay lại cách ghép logit với token kế tiếp khi có thêm teacher; ở đây ta áp dụng điều đó cho một cặp DPO.

Thống nhất tên gọi trước đã. Prompt $x$ là chuỗi mô hình **thật sự nhận được**, sau khi đoạn chat đã đi qua template. $A$ và $B$ là hai câu trả lời được so với nhau dưới cùng $x$ đó. "Được chọn" là nhãn sở thích của người chấm. Câu được chọn vẫn có thể sai, và câu bị loại vẫn có thể là một câu trả lời dùng được.

Bài này xét trường hợp hai mô hình dùng chung tokenizer và chung cách ghép chuỗi. Nếu tokenizer khác nhau, cùng một số hiệu có thể là hai chữ khác hẳn, nên phải định nghĩa xác suất trên cùng đoạn văn bản.

[[4 anim]]
% scene=shift id=anim-dpo-contracts-1
.lens Theo dõi xem logit ở ô nào chấm cho token nào. Lệch một ô thôi là cả điểm số của câu sai theo.
[[/]]

[[5 conceptlab]]
% model=reduction id=dpo-contracts-lab-1
.lens Giữ nguyên loss trung bình của hai chuỗi, chỉ đổi số token của mỗi chuỗi. Trung bình trên mọi token và trung bình của hai trung bình tách nhau ra lúc nào?
[[/]]

## DP3.2 | Chấm một câu bằng xác suất token kế tiếp

Mô hình ngôn ngữ chỉ biết đoán token kế tiếp. Muốn có điểm của cả câu, ta nhân các xác suất ấy lại, tức là cộng log:

$$\log\pi(A\mid x)=\sum_t \log\pi(a_t\mid x,a_{<t})$$

Tổng này chạy trên các token thuộc câu trả lời, kể cả token kết thúc EOS nếu mô hình thật sự phải sinh ra nó: biết dừng đúng chỗ cũng là một phần của câu trả lời. Prompt và phần đệm PAD thì không tính. Phép đổi từ phần thưởng sang policy ở [DP1](lesson:dpo-objective) cần đúng xác suất cả chuỗi này.

Hãy làm thử với một chuỗi nhỏ. Câu được chọn sau khi ghép là `[BOS, Q, H, A, EOS, PAD]`, trong đó `BOS, Q` là prompt. Logit tại mỗi vị trí dùng để đoán token **ngay sau** nó, nên ta lấy logit của mọi vị trí trừ vị trí cuối, và ghép với chuỗi đã bỏ token đầu. Trong mã, chuỗi thứ hai này thường mang tên `labels`; ta gọi là token đích để khỏi lẫn với nhãn sở thích.

- Token đích: `[Q, H, A, EOS, PAD]`
- Mặt nạ: `[0, 1, 1, 1, 0]`

`Q` và `PAD` bị che, ba token còn lại là câu trả lời. Câu bị loại giống hệt, chỉ thay `A` bằng `B`.

Có ba lỗi hay gặp ở bước này. Một là chấm token `A` bằng logit ở vị trí *đã đọc* `A`, tức là cho mô hình xem đáp án trước. Hai là dịch token đích hai lần, vì thư viện đã dịch sẵn bên trong. Ba là dựng mặt nạ bằng cách tìm số hiệu của PAD, trong khi tokenizer lại dùng chung một số cho EOS và PAD. Khi đó bạn che luôn cả EOS thật, trừ khi có lưu độ dài hoặc attention mask.

## DP3.3 | Tính trọn một cặp bằng tay

Giờ ta gắn số vào. Với ba token của mỗi câu, giả sử hai mô hình cho các xác suất sau.

- Câu được chọn (`H, A, EOS`): mô hình đang học $0{,}5;\ 0{,}6;\ 0{,}8$; mô hình tham chiếu $0{,}5;\ 0{,}4;\ 0{,}9$.
- Câu bị loại (`H, B, EOS`): mô hình đang học $0{,}5;\ 0{,}3;\ 0{,}7$; mô hình tham chiếu $0{,}5;\ 0{,}4;\ 0{,}9$.

Mỗi số thuộc một vị trí khác nhau nên chúng không cần cộng lại bằng 1. Nhân lại, câu được chọn có xác suất $0{,}24$ theo mô hình đang học và $0{,}18$ theo mô hình tham chiếu. Câu bị loại có $0{,}105$ và $0{,}18$.

Margin là $\beta$ nhân với hiệu log-ratio của hai câu. Mô hình tham chiếu cho hai câu cùng xác suất nên phần của nó triệt tiêu. Với $\beta=0{,}1$ ta còn:

$$m=0{,}1\ln\frac{0{,}24}{0{,}105}=0{,}1\ln\frac{16}{7}\approx0{,}08267$$

Bạn có để ý token `H` không? Nó đứng ngay sau prompt trong cả hai câu, nên có cùng xác suất và biến mất khỏi hiệu. Vậy có thể xóa `H` khỏi đầu vào cho gọn không? Không được. `A`, `B` và `EOS` đều được đoán **sau khi đã đọc** `H`. Bỏ một số hạng khỏi phép trừ thì được, còn bỏ một token khỏi ngữ cảnh thì mọi xác suất phía sau đều thay đổi.

Một lối tắt khác cũng hay gây lỗi là lấy thẳng logit thay cho log-xác suất, vì nghĩ mẫu số softmax rồi cũng khử. Ví dụ ở DP2 làm được vậy vì hai lựa chọn nằm trong cùng một phân phối. Ở đây, từ chỗ rẽ nhánh, mỗi câu có ngữ cảnh riêng nên mẫu số cũng riêng, và chúng không khử nhau.

## DP3.4 | Cộng hay lấy trung bình?

Ai từng huấn luyện SFT đều quen chia loss cho số token, nên làm vậy với DPO trông rất tự nhiên.

Câu được chọn dài 3 token, có log-xác suất $-3$ theo mô hình đang học và $-4{,}5$ theo mô hình tham chiếu. Câu bị loại chỉ dài 1 token, với hai số $-2$ và $-3$. Tính theo tổng, log-ratio của hai câu là $1{,}5$ và $1$, hiệu là $+0{,}5$: câu được chọn đang thắng. Bây giờ chia cho độ dài. Câu được chọn còn $1{,}5/3=0{,}5$, câu bị loại vẫn là $1$, hiệu thành $-0{,}5$. Cùng một mô hình, cùng một cặp, mà **dấu của margin đảo ngược**.

Nếu mọi câu dài đúng bằng nhau thì chia độ dài chỉ như đổi $\beta$. Khi độ dài thay đổi, không có một $\beta$ nào bù lại được. DPO chuẩn dùng tổng, vì suy luận gốc của nó dựa trên xác suất của cả câu. IPO, SimPO và một số bản cài đặt có quy ước riêng, nên hãy ghi rõ bạn đang chạy nhánh loss nào. [PG5](lesson:pg-weighting) bàn rộng hơn về cách chia trọng số giữa token, prompt và batch.

## DP3.5 | Cắt bớt câu, và nhãn không còn đúng nữa

Giả sử người chấm chọn lời giải thứ nhất vì nó kết luận đúng. Rồi pipeline cắt cả hai lời giải cho vừa độ dài, mất luôn phần kết luận. Nhãn vẫn còn đó, nhưng nó nói về hai câu mà mô hình không hề được thấy.

Trường hợp tệ nhất là hai câu giống hệt nhau sau khi cắt. Chúng có cùng điểm nên margin luôn bằng 0, dù dữ liệu vẫn khẳng định một câu hơn câu kia. Kín đáo hơn là khi prompt của hai nhánh bị cắt khác nhau: hai câu không còn chung điều kiện, nên hằng số chuẩn hóa $Z(x)$ ở DP1 cũng không còn khử được. Muốn học từ một phần câu trả lời, hãy gán nhãn cho đúng phần đó.

Cách phòng ngừa tốt là lưu prompt thành một cột riêng thay vì đoán nó từ phần đầu chung của hai câu. Với hội thoại nhiều lượt, hãy xác định đâu là phần cho trước và đâu là phần được so, kể cả dấu vai trò và token đặc biệt. Mô hình tham chiếu phải chấm đúng chuỗi token ấy. Trước khi huấn luyện, hãy kẻ tay một bảng căn hàng cho một cặp có EOS, PAD, phần đầu chung và một câu bị cắt.

## DP3.6 | Tắt adapter có trả lại đúng mô hình tham chiếu?

Mô hình tham chiếu $q$ là điểm neo bạn đã chọn, thường là mô hình sau SFT. Giữ thêm một bản sao của nó thì tốn bộ nhớ, nên khi dùng LoRA có một mẹo hay: mô hình đang học là phần nền cộng adapter mới, vậy chỉ cần tắt adapter là có lại mô hình tham chiếu.

Mẹo này đúng khi phần nền chính là mô hình SFT. Nhưng nếu trọng số SFT cũng nằm trong một adapter và bạn tắt hết adapter cùng lúc, thứ còn lại là mô hình nền chưa qua SFT. Chương trình vẫn chạy, chỉ có điểm neo đã đổi. Khi ấy bạn cần giữ riêng một adapter tham chiếu đóng băng, hoặc gộp adapter SFT vào nền trước.

Ở phiên bản TRL được ghim trong bài, hai tình huống "adapter mới" và "huấn luyện tiếp adapter có sẵn" lấy mô hình tham chiếu theo hai cách khác nhau, và có nhánh dự phòng phụ thuộc phiên bản. Hãy đọc đúng nhánh mã mình đang chạy.

Thêm một cặp dễ lẫn: `eval()` đổi hành vi của các lớp ngẫu nhiên như dropout, còn `no_grad()` quyết định có ghi đồ thị để tính gradient hay không. Mô hình tham chiếu có thể chạy trong `no_grad()`. Mô hình đang học thì phải giữ gradient, nếu không sẽ chẳng có gì được cập nhật.

## DP3.7 | Lưu cache thế nào để tuần sau còn tin được?

Mô hình tham chiếu đứng yên suốt quá trình huấn luyện, nên có thể tính điểm của nó một lần rồi lưu lại. Muốn biết khi nào cache cũ còn dùng được, hãy nghĩ xem điều gì ảnh hưởng tới con số đã lưu: trọng số và trạng thái adapter của mô hình tham chiếu, các token cùng ngữ cảnh, phiên bản tokenizer và template, mặt nạ, cách xử lý EOS, cách cắt câu, kiểu số và chế độ chạy. Tất cả nên nằm trong khóa của cache; một thứ đổi là phải xét lại. Riêng $\beta$ thì khác: nó được nhân vào *sau*, bên trong loss, nên đổi $\beta$ không làm log-xác suất thô đã lưu bị sai. Còn điểm của mô hình đang học thay đổi sau mỗi bước cập nhật, nên không thể cache như vậy.

Với cả lần chạy, bạn nên ghi mã của cặp dữ liệu, nguồn prompt và câu trả lời, người chấm, mô hình tham chiếu, nhánh loss, $\beta$, và cách gộp theo token hay theo cặp. Riêng đoạn mã TRL nhắc trong bài mới được đọc, chưa được chạy để lấy kết quả.

Lab bên dưới dùng token giả và xác suất cho sẵn. Làm xong, hãy đổi lần lượt độ dài câu, phần đầu chung và mô hình tham chiếu, và đoán trước xem tensor nào thay đổi, cache nào phải bỏ.

[[25 code]]
.title DP3 · Dựng mặt nạ và margin cho một cặp
.prompt Trên giấy, hãy viết chuỗi token đích và mặt nạ cho hai câu `[BOS, Q, H, A, EOS, PAD]` và `[BOS, Q, H, B, EOS, PAD]`, rồi tính bốn log-xác suất và margin với $\beta=0{,}1$. Sau đó viết hàm cho ra đúng kết quả ấy, và một khóa cache đổi khi mô hình tham chiếu đổi.
.explain Margin phải khớp với $0{,}1\ln(16/7)$. Phần cuối in hai hiệu $+0{,}5$ và $-0{,}5$ của ví dụ độ dài khác nhau. Các token và xác suất đều tự đặt; lab không gọi tokenizer, adapter hay mô hình nào.
[[/]]

[[26 summary]]
.items
- Bốn log-xác suất trong DPO phải dùng cùng prompt, cùng các câu trả lời và cùng cách tính. Tensor cùng kích thước chưa nói lên điều đó.
- Phần đầu chung có thể triệt tiêu trong hiệu điểm số, nhưng nó vẫn phải có mặt trong đầu vào.
- Tắt adapter hay dùng lại cache chỉ đúng khi bạn nhận về đúng mô hình tham chiếu $q$ đã chọn.
[[/]]

[[27 reflist]]
[[/]]

Chuyện cộng hay lấy trung bình sẽ còn quay lại. [IP2](lesson:ipo-estimation) và [SP2](lesson:simpo-contracts) so hai cách tính ấy và xem phần đầu chung có còn triệt tiêu không; [KT2](lesson:kto-reference) xem KTO thay mô hình tham chiếu, mặt nạ và điểm mốc thế nào trong mã nguồn đã ghim.

Nếu bạn muốn ôn lại phía SFT, [SF3](lesson:sft-packing) giải thích cách gộp loss theo token và theo ví dụ. Chỉ cần nhớ đừng bê nguyên thói quen lấy trung bình ấy sang DPO chuẩn. [SF4](lesson:sft-adapters) nói thêm về việc gộp adapter và ghi lại nguồn gốc của nó.

[[30 quiz]]
.qs
Q: Chuỗi là `[BOS, Q, H, A, EOS, PAD]`, prompt là `BOS, Q`. Mặt nạ trên các token đích là gì?
A) `[1, 1, 1, 1, 1]`
B) `[0, 0, 1, 1, 1]`
C) `[1, 0, 0, 1, 0]`
*D) `[0, 1, 1, 1, 0]`
E: Các token đích là `[Q, H, A, EOS, PAD]`. `Q` thuộc prompt và `PAD` là phần đệm nên bị che; `H`, `A`, `EOS` là câu trả lời.

Q: Token `H` đứng đầu cả hai câu và có cùng xác suất, nên nó triệt tiêu trong hiệu điểm. Ta được phép làm gì?
A) Xóa `H` khỏi đầu vào vì kết quả không đổi
*B) Bỏ số hạng của `H` khỏi phép trừ, nhưng vẫn giữ `H` trong ngữ cảnh
C) Coi mẫu số softmax của mọi token phía sau cũng triệt tiêu
D) Dùng thẳng logit, không cần log-softmax
E: Các token sau `H` được đoán khi đã đọc `H`. Sau chỗ rẽ nhánh, mỗi câu có ngữ cảnh riêng nên mẫu số cũng khác nhau.

Q: Log-ratio của câu được chọn là $1{,}5$ trên 3 token, của câu bị loại là $1$ trên 1 token. Hiệu tính theo tổng và theo trung bình là bao nhiêu?
*A) $+0{,}5$ và $-0{,}5$
B) Cả hai đều $+0{,}5$
C) $-0{,}5$ và $+0{,}5$
D) Cả hai đều bằng 0
E: Theo tổng: $1{,}5-1=0{,}5$. Theo trung bình: $0{,}5-1=-0{,}5$. Khi độ dài khác nhau, chia cho độ dài có thể đảo cả dấu.

Q: Bạn đổi $\beta$, còn mô hình tham chiếu, đầu vào và mặt nạ giữ nguyên. Cache log-xác suất thô của mô hình tham chiếu thì sao?
A) Phải huấn luyện lại mô hình tham chiếu
B) Nó trở thành cache của mô hình đang học
*C) Vẫn dùng được, nếu mọi thông tin trong khóa cache còn khớp
D) Dùng được cho mọi mô hình tham chiếu khác
E: $\beta$ được nhân bên trong loss, sau khi đã có log-xác suất thô. Đổi mô hình tham chiếu hoặc token thì mới phải tính lại.

[[/]]
