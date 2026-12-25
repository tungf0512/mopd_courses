@lesson simpo-contracts | SP2 | SimPO và Độ dài: Rank Reversal, Shared Prefix, Masks & Đánh giá Công bằng
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.summary.reflist.quiz
@title
SimPO và độ dài câu: chia trung bình làm thay đổi những gì?
@short
SimPO và độ dài câu
@lede
Chia điểm cho số token nghe như một bước dọn dẹp vô hại. Vậy mà nó có thể đổi câu thắng thành câu thua, và khiến một từ giống hệt nhau ở hai câu bỗng dưng ảnh hưởng tới kết quả.
@studio
- Giải thích cho một bạn cùng lớp: vì sao một câu có điểm trung bình mỗi token cao hơn lại có thể là câu mô hình ít khi sinh ra hơn? Dùng cây xác suất nhỏ trong bài.
- Tự tính lại ví dụ đảo thứ hạng và hệ số $-1/6$ của phần đầu chung. Sau đó thêm hoặc bớt token EOS khỏi phần được chấm và xem kết quả đổi ra sao.
- Thiết kế một thí nghiệm để biết phần cải thiện của SimPO đến từ đâu: bỏ mô hình tham chiếu, lấy trung bình, hay biên $\gamma$? Ghi rõ dữ liệu, ngân sách, cách so theo nhóm độ dài và cách kiểm tra kỹ năng cũ.
@body

[[0 meaning]]
.why SP1 giới thiệu điểm trung bình mỗi token như một cách so công bằng giữa câu dài và câu ngắn. Bài này tính kỹ xem phép chia ấy kéo theo những gì, để bạn không nhầm một quy ước chấm điểm với một lời hứa về chất lượng.
.learn
- Dựng một cặp câu mà điểm trung bình và xác suất cả câu xếp hạng ngược nhau.
- Suy ra vì sao phần đầu chung không còn triệt tiêu khi hai câu dài khác nhau.
- Biết chính xác token nào được tính ở tử số và mẫu số, kể cả EOS, câu bị cắt và câu rỗng.
- Phân biệt "xếp đúng thứ tự" với "vượt biên $\gamma$" khi đọc chỉ số.
.pre SP1 về điểm trung bình và biên $\gamma$; DP3 về token đích, mặt nạ và phần đầu chung; DP5 và HF7 về đánh giá trên câu sinh ra.
.next KT1 và KT2 học từ nhãn không thành cặp; FW3 đọc các nhánh của trainer.
[[/]]

## SP2.1 | Trước khi chia, đếm cho đúng

[SP1](lesson:simpo-objective) định nghĩa điểm của một câu là log-xác suất trung bình trên các token của câu trả lời. So với DPO, ta thường chỉ nhớ tới việc bỏ mô hình tham chiếu. Nhưng riêng phép chia cho độ dài đã đủ để tạo ra một bài toán khác, và nó có hai hệ quả mà ta sẽ tính trong bài: thứ hạng có thể đảo, và phần đầu chung không còn tự triệt tiêu.

Muốn có trung bình thì phải trả lời câu hỏi tưởng như hiển nhiên: trung bình của *những token nào*? Dấu vai trò và template thuộc prompt hay thuộc câu trả lời? EOS có được chấm không? PAD đã bị che chưa? Câu có bị cắt mất đoạn mà người chấm đã đọc không? Các lỗi lệch vị trí ở [DP3](lesson:dpo-contracts) vẫn nguyên vẹn ở đây, và chia đúng độ dài không cứu được một phép dịch sai.

SimPO thêm một yêu cầu nữa: mẫu số phải đếm **đúng những token đã được cộng ở tử số**. Cộng cả EOS (token kết thúc câu) mà đếm thiếu EOS thì mọi câu ngắn đều bị lệch nhiều hơn câu dài: câu 2 token bị chia cho 1 nên điểm phình gấp đôi, còn câu 100 token bị chia cho 99, lệch chừng $1\%$.

[[4 anim]]
% scene=shift id=anim-simpo-contracts-1
.lens Đếm xem có bao nhiêu token thật sự được chấm. Con số đó sẽ là mẫu số khi lấy trung bình.
[[/]]

[[5 conceptlab]]
% model=reduction id=simpo-contracts-lab-1
.lens Giữ nguyên loss trung bình của từng chuỗi rồi kéo dài một chuỗi. Con số nào đứng yên, con số nào chạy theo độ dài?
[[/]]

## SP2.2 | Câu thắng theo trung bình, câu thua theo xác suất

Giả sử đã đếm đúng. Phép chia vẫn có thể đảo thứ hạng, và một mô hình tí hon là đủ để thấy. Ở bước đầu, nó dừng ngay với xác suất $0{,}5$ (đó là câu $L$, chỉ gồm token kết thúc), đi vào nhánh $W$ với xác suất $0{,}4$, và đi sang nhánh khác với xác suất $0{,}1$. Trong nhánh $W$, bước tiếp theo kết thúc với xác suất $0{,}9$.

Xác suất cả câu của $W$ là $0{,}4\times0{,}9=0{,}36$, nhỏ hơn $0{,}5$ của $L$. Nếu cho mô hình sinh tự do nhiều lần, bạn gặp $L$ thường xuyên hơn.

Bây giờ tính theo trung bình mỗi token. Điểm của $W$ là $(\ln0{,}4+\ln0{,}9)/2$. Lấy mũ cho dễ đọc, trung bình của hai log thành căn bậc hai của tích, tức trung bình nhân: $\sqrt{0{,}36}=0{,}6$. Câu $L$ chỉ có một token nên vẫn là $0{,}5$. SimPO vì thế xếp $W$ trên $L$, ngược hẳn với xác suất sinh ra.

Không có phép tính nào sai ở đây. Đó là hai câu hỏi khác nhau: "cả câu này có hay xuất hiện không" và "trung bình mỗi bước, mô hình có thấy thuận miệng không". Không câu hỏi nào trong hai câu ấy cho biết câu nào *tốt* hơn.

SimPO huấn luyện bằng thước đo thứ hai, còn lúc dùng thật, mô hình sinh chữ theo xác suất từng bước, cùng với temperature, top-p và cách dừng. Một câu được điểm trung bình cao chưa chắc sẽ xuất hiện nhiều.

:::far Beam search cũng từng đổi luật như vậy
[SD4](lesson:sd-search) chia điểm cho độ dài khi *đi tìm câu*: câu 1 token có log-xác suất $-2$ thắng câu 3 token có $-3$ theo tổng, nhưng thua theo trung bình, $-2$ so với $-1$. Phép chia ở đây y hệt, chỉ khác chỗ đặt. Lúc tìm câu, nó đổi câu được chọn ra, còn mô hình đứng yên. Đặt vào loss, nó đổi trọng số, nên hậu quả theo bạn cả khi sinh chữ bình thường.
:::

## SP2.3 | Từ giống nhau mà vẫn làm lệch điểm

Hệ quả thứ hai nằm ở chỗ ta tưởng là vô can: phần hai câu giống hệt nhau. Giả sử cả hai mở đầu bằng cùng một token `H`. Ở DPO, như DP3 đã tính, phần của `H` triệt tiêu khi lấy hiệu. Với SimPO, mỗi bên bị chia cho một số khác nhau, nên phải tính lại. Gọi $h$ là log-xác suất của `H`, $a$ là tổng điểm phần còn lại của câu được chọn, $b$ là của câu bị loại. Câu được chọn dài 3 token, câu bị loại dài 2.

[[11 formula]]
% công thức (giữ nguyên): d=\frac{h+a}{3}-\frac{h+b}{2}=\frac{a}{3}-\frac{b}{2}-\frac{h}{6}
.cap Cùng một $h$ nhưng một bên chia 3, một bên chia 2, nên còn sót lại $h/3-h/2=-h/6$.
[[/]]

Thử với $h=-1$, $a=-3$, $b=-2$: $d=-4/3+3/2=1/6$. Giờ giả sử mô hình bỗng thấy `H` khó nói hơn, $h=-2$, mọi thứ khác giữ nguyên. Cả hai câu đều giảm xác suất, vậy mà $d=-5/3+2=1/3$, tăng gấp đôi.

:::slow Cùng mất một lượng, sao khoảng cách lại rộng ra?
Hai bạn cùng bị trừ 1 điểm vì một lỗi giống nhau. Bạn thứ nhất lấy trung bình trên 3 môn, nên điểm trung bình tụt $1/3$. Bạn thứ hai chỉ có 2 môn, nên tụt $1/2$. Cùng một lỗi mà bạn thứ hai thiệt hơn $1/6$, và khoảng cách giữa hai bạn rộng thêm đúng $1/6$. Token `H` là lỗi chung ấy, còn câu được chọn là bạn có 3 môn.
:::

Tính riêng theo điểm số, loss giảm nhờ làm cho phần mở đầu chung *kém* tự nhiên hơn. Tổng quát, hệ số của $h$ là $1/T_W-1/T_L$, nên nếu câu được chọn lại là câu ngắn hơn thì lực này đổi chiều. Khi huấn luyện thật, `H` còn xuất hiện trong nhiều cặp khác và các token dùng chung tham số, nên chưa thể đoán xác suất của `H` rồi sẽ đi đâu. Nhưng bạn đã biết có một lực đẩy như vậy, và nó đến thuần túy từ độ dài.

Hệ quả về mã: đừng bê sang SimPO mẹo "bỏ qua phần đầu chung vì nó triệt tiêu". Bạn vẫn có thể tính phần đó một lần rồi dùng lại cho cả hai câu để tiết kiệm, miễn là khi ghép điểm, mỗi câu nhận đúng trọng số của mình. Còn xóa hẳn nó khỏi đầu vào thì lại là một lỗi khác, vì ngữ cảnh của mọi token phía sau sẽ thay đổi.

## SP2.4 | Chia độ dài rồi, đã hết thiên vị câu dài chưa?

Người ta hay nói SimPO "khử thiên lệch độ dài". Phép chia chỉ làm đúng một việc: đổi trọng số của từng token và cách xếp hạng. [PG5](lesson:pg-weighting) đã thấy điều tương tự ở policy gradient: chia cho độ dài là chuyển sang một mục tiêu khác, phần thưởng tính trên mỗi token. Còn nếu trong dữ liệu câu dài thường được chọn, hoặc judge (mô hình được nhờ làm giám khảo) thích câu dài dòng, mối liên hệ ấy vẫn nằm nguyên trong nhãn.

Cũng đừng vội coi mọi liên hệ với độ dài là xấu. Có bài cần giải thích đầy đủ mới đúng, nên câu dài hơn thắng là hợp lý. Để biết đâu là lý do chính đáng, đâu là đường tắt, bạn phải đọc lỗi theo từng loại việc và so trong từng nhóm độ dài. Một con số độ dài trung bình không trả lời được.

Vài trường hợp ở rìa cần quy định trước. Câu bị cắt mất phần giải thích hay thì nhãn "được chọn" không còn cơ sở. Câu rỗng thì không chia cho 0 được. Câu chỉ có EOS, câu hết ngân sách token, câu sai định dạng cũng cần cách xử lý rõ ràng.

Cách đếm cũng phải nói ra. Mã SimPO đã ghim đếm token theo mặt nạ. Ở một hệ thống khác, nếu bạn đếm những token có log-ratio (log của tỉ số giữa mô hình đang học và mô hình tham chiếu) khác 0 thì đó là một mẫu số khác. Nó lệch nhiều nhất khi mô hình còn sát mô hình tham chiếu: lúc ấy nhiều token có log-ratio đúng bằng 0 và biến khỏi mẫu số.

## SP2.5 | Đối chiếu với mã của nhóm tác giả

Trong mã đã đọc, hàm `get_batch_logps` được gọi với `average_log_prob=True`: nó dịch chuỗi đích một vị trí, lấy log-softmax của đúng token, cộng theo mặt nạ rồi chia cho số token hợp lệ. Hàm loss sau đó tính $\beta[(a_W-a_L)-\gamma']$ với $\gamma'$ là `gamma_beta_ratio`, đúng như SP1.

Chỉ số `rewards/accuracies` thì chỉ hỏi phần thưởng của câu được chọn có lớn hơn câu bị loại không. Biên không tham gia vào câu hỏi này. Vì vậy bạn có thể thấy độ chính xác rất cao mà loss vẫn chưa thấp: nhiều cặp đã đúng thứ tự nhưng chưa vượt biên.

Mã còn vài công tắc nữa. `sft_weight` dương sẽ cộng thêm loss SFT trên câu được chọn, còn label smoothing và hinge đổi hẳn hình dạng của loss. Nếu bạn bật chúng rồi so với một baseline không có, đừng gán cả phần chênh lệch cho việc "bỏ mô hình tham chiếu". Phần này dựa trên việc đọc mã; trainer chưa được chạy.

## SP2.6 | So SimPO với DPO cho công bằng

Lợi thế rõ nhất của SimPO là không phải chạy hay lưu điểm của mô hình tham chiếu. Tiết kiệm được bao nhiêu thì tùy: DPO có thể dùng cache hoặc mẹo tắt adapter, và bộ nhớ còn phụ thuộc độ dài câu, kích thước batch, optimizer lẫn phần cứng. Khi báo cáo, hãy ghi số token hợp lệ, số cặp, số bước tối ưu và chi phí tạo nhãn. Nếu một phương pháp được sinh thêm câu trả lời hoặc có mô hình chấm tốt hơn, đó là lợi thế về dữ liệu, cần tách khỏi loss.

Về chất lượng, hãy đo trên cặp giữ riêng, trên câu sinh ra với cùng cách giải mã, trên các kỹ năng cũ, và nhờ một nguồn chấm độc lập như ở HF7 và DP5. Bạn cũng nên đo KL so với mô hình ban đầu, đơn giản vì loss của SimPO không canh chừng nó giúp bạn. KL nhỏ là tin tốt, nhưng vẫn phải kiểm tra xem kỹ năng cũ còn không.

## SP2.7 | Tự tay làm một bảng căn hàng

Lab bên dưới tính lại ví dụ đảo thứ hạng, hệ số của phần đầu chung, và điểm trung bình có mặt nạ. Trước khi chạy, hãy kẻ một bảng cho hai câu dài khác nhau: cột tử số, cột mẫu số, EOS có được tính không, và trọng số mà mỗi token chung nhận được ở từng câu.

Bài tập khó hơn là thiết kế một loạt thí nghiệm mà mỗi lần chỉ đổi một thứ, giữa việc bỏ mô hình tham chiếu, lấy trung bình, thêm $\gamma$, thêm loss SFT và đổi nguồn dữ liệu. Có những thứ buộc phải đổi cùng nhau. Hãy ghi chúng ra thay vì giả vờ là không có.

[[25 code]]
.title SP2 · Đảo thứ hạng và phần đầu chung
.prompt Tính tay xác suất cả câu và trung bình nhân mỗi token cho $W$ ($0{,}4;\ 0{,}9$) và $L$ ($0{,}5$). Rồi tính $d$ khi $h=-1$ và khi $h=-2$. Khi đã có đáp án, viết hàm nhận log-xác suất cùng mặt nạ và trả về tổng, trung bình, số token.
.explain Hai dòng đầu phải cho thứ hạng ngược nhau. Hai giá trị $d$ là $1/6$ và $1/3$. Dòng cuối kiểm tra rằng các vị trí bị che không lọt vào tử số lẫn mẫu số. Các xác suất đều cho sẵn, không có tokenizer hay mô hình nào chạy ở đây.
[[/]]

[[26 summary]]
.items
- Chia cho độ dài đổi hẳn bài toán: câu có điểm trung bình cao hơn vẫn có thể là câu ít được sinh ra hơn.
- Khi hai câu dài khác nhau, phần đầu chung nhận hai trọng số khác nhau và để lại dấu vết trong hiệu điểm.
- Xếp đúng thứ tự, vượt biên $\gamma$ và sinh ra câu tốt là ba chuyện, cần ba phép đo.
[[/]]

[[27 reflist]]
[[/]]

[[28 quiz]]
.qs
Q: Câu $W$ có hai token với xác suất $0{,}4$ và $0{,}9$. Câu $L$ có một token với xác suất $0{,}5$. Hai cách chấm xếp hạng thế nào?
A) Cả hai cách đều thích $W$
B) Cả hai cách đều thích $L$
*C) Điểm trung bình thích $W$, xác suất cả câu thích $L$
D) Không so được vì hai câu dài khác nhau
E: Trung bình nhân của $W$ là $0{,}6>0{,}5$, nhưng xác suất cả câu là $0{,}36<0{,}5$.

Q: Hai câu có chung một token với log-xác suất $h$, độ dài lần lượt là 3 và 2. Hệ số của $h$ trong hiệu điểm trung bình là bao nhiêu?
A) $0$, vì nó triệt tiêu
*B) $-1/6$
C) $+1/6$
D) $1$
E: $1/3-1/2=-1/6$. Nó chỉ triệt tiêu khi hai câu dài bằng nhau, hoặc khi ta dùng tổng thay cho trung bình.

Q: Trong mã của nhóm tác giả, `rewards/accuracies` tính một cặp là đúng khi nào?
A) Khi khoảng cách điểm vượt $\gamma/\beta$
B) Khi loss bằng 0
C) Khi câu mô hình sinh ra đạt tiêu chí chấm
*D) Khi phần thưởng của câu được chọn lớn hơn của câu bị loại
E: Loss có trừ biên, còn chỉ số này thì không. Vì thế một cặp có thể được tính là đúng mà vẫn đang bị đẩy mạnh.

Q: Chia điểm cho độ dài câu bảo đảm được điều gì?
*A) Chỉ một cách chấm điểm cụ thể, còn thiên lệch độ dài trong nhãn vẫn có thể ở đó
B) Mọi câu trả lời sẽ dài bằng nhau
C) Có thể bỏ mọi token chung khỏi đầu vào
D) Không cần mặt nạ và EOS nữa
E: Nhãn, thói quen của judge và khả năng dừng đúng lúc đều có thể còn gắn với độ dài. Phải so theo từng nhóm độ dài mới biết.

[[/]]
