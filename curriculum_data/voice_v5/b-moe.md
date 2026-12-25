@lesson b-moe | B5 | Mixture of Experts (MoE): Model khổng lồ nhưng chạy nhẹ
@sig meaning.p.analogy.h3.ul.p.mathdeep.anim.conceptlab.h3.p.p.viz.key.code.h3.cards2.summary.reflist.h3.p.p.p.p.h3.p.p.h3.p.p.quiz
@title
Mixture of Experts: mô hình khổng lồ mà chạy nhẹ
@short
Mixture of Experts
@lede
DeepSeek-V3 có khoảng 671 tỉ tham số, nhưng mỗi token chỉ dùng chừng 37 tỉ. Phần còn lại ngồi chờ. Vì sao lại xây một mô hình mà phần lớn không làm việc, và vì sao cách xây đó khiến học tăng cường trở nên khó hơn?
@studio
- Giải thích cho một bạn chưa biết MoE: vì sao thêm expert không làm mỗi token tốn thêm phép nhân, nhưng vẫn làm hệ thống đắt lên? Hãy dùng hình ảnh bệnh viện, rồi chỉ ra chỗ hình ảnh ấy không còn đúng.
- Viết lại công thức router top-k và loss cân bằng tải từ đầu. Thử tìm một bộ $f$ và $P$ với hai expert sao cho $E\sum_i f_iP_i$ nhỏ hơn 1, để thấy 1 không phải mức thấp nhất.
- Bạn thấy log-xác suất lúc sinh và lúc huấn luyện lệch nhau trên một mô hình MoE. Thiết kế phép thử để phân biệt "router chọn khác expert" với các nguyên nhân khác, và nói trước kết quả nào sẽ bác bỏ nghi ngờ của bạn.
@body

[[0 meaning]]
.why MoE cho phép mô hình có rất nhiều tham số mà mỗi token chỉ trả tiền tính toán cho một phần nhỏ. Cái giá là một quyết định "chọn ai" nằm giữa mạng. Hiểu quyết định ấy, bạn sẽ hiểu vì sao có những kỹ thuật như GSPO, R3 và IcePop.
.learn
- Phân biệt tổng số tham số với số tham số thật sự làm việc cho mỗi token.
- Đọc được công thức router top-k và loss cân bằng tải.
- Biết MoE gây ra những rắc rối nào cho RL, và bài nào trong khóa xử lý từng rắc rối.
.pre F7 về khối Transformer và cách đếm tham số của nó, F6 về softmax.
.next MX1 tới MX5 mở từng phần của lớp này ra, N3 thực hành MoE trên GPU, S4 đặt expert lên nhiều GPU. Phía RL có U2 về GSPO, U3 về R3, chương 5 về IcePop.
[[/]]

Trong một khối Transformer thông thường, sau attention là một mạng feed-forward (MLP), và mọi token đều đi qua cùng một mạng ấy. Theo phép đếm ở F7, phần này giữ khoảng hai phần ba tham số của khối. Muốn mô hình có sức chứa lớn hơn, ta làm mạng này to ra, và mọi token đều phải trả thêm phép tính. MoE tìm một lối khác. Nó thay một mạng lớn bằng nhiều mạng nhỏ hơn gọi là *expert*, rồi cho mỗi token đi qua chỉ vài mạng trong số đó. Attention, embedding và các phần khác vẫn dùng chung như cũ.

:::analogy Quầy tiếp đón ở bệnh viện
Bệnh viện có 64 bác sĩ chuyên khoa. Bệnh nhân không gặp cả 64 người. Quầy tiếp đón (*router*) xem qua triệu chứng rồi chuyển họ tới 2 bác sĩ hợp nhất. Bệnh viện có kiến thức của 64 người, còn mỗi ca chỉ tốn công của 2 người. Nhưng lương thì vẫn phải trả đủ 64 người: mọi expert đều phải nằm sẵn trong bộ nhớ.
:::

## B5.1 | Hai con số trên nhãn mô hình

Khi ai đó nói một mô hình MoE "to cỡ nào", hãy hỏi lại là to theo nghĩa nào. Có tổng số tham số được lưu, và có số tham số mà một token thật sự đi qua, gọi là *tham số kích hoạt*:

- **Mixtral 8x7B:** mỗi lớp có 8 expert, mỗi token dùng 2.
- **DeepSeek-V3:** khoảng 671 tỉ tham số tất cả, mỗi token kích hoạt khoảng 37 tỉ.
- **Qwen3-30B-A3B:** tên đã nói hết. Tổng cộng 30 tỉ, kích hoạt khoảng 3 tỉ (A3B là "active 3B").

Nếu giữ nguyên số expert được chọn và kích thước mỗi expert, bạn có thêm bao nhiêu expert vào kho thì số phép nhân trong phần MLP của mỗi token cũng không đổi. Bộ nhớ và việc chuyển dữ liệu thì có tăng, và [MX4](lesson:moe-cost) sẽ tính riêng từng khoản. Cũng đừng đọc tổng số tham số như lượng kiến thức mô hình nắm được, vì con số ấy chỉ cho biết sức chứa.

Vậy ai quyết định token nào gặp expert nào? Một lớp tuyến tính rất nhỏ:

[[6 mathdeep]]
% công thức (giữ nguyên): g(x)=\operatorname{softmax}(W_r\,x),\qquad y=\sum_{i\in\operatorname{TopK}(g(x))} g_i(x)\,E_i(x)
.name Router top-k
.read
- W_r x :: Router: một lớp tuyến tính nhỏ, cho mỗi expert một điểm số.
- \operatorname{softmax} :: Biến các điểm số thành xác suất (bài F6).
- \operatorname{TopK} :: Chỉ giữ $k$ expert có xác suất cao nhất. Thường $k$ là 1, 2 hoặc 8 trong hàng chục tới hàng trăm expert.
- E_i(x) :: Đầu ra của expert thứ $i$. Mỗi expert là một MLP riêng.
.whole Router chấm điểm mọi expert, chọn vài người đứng đầu, rồi cộng đầu ra của họ theo trọng số.
.intuition Bước chọn top-k rất cứng: hoặc được chọn, hoặc không. Điểm số chỉ cần nhích một chút là token có thể sang expert khác. Hãy nhớ chi tiết này, vì nó là gốc của nhiều rắc rối khi làm RL với MoE (bài U2, U3).
.origin Shazeer và cộng sự (2017) đưa MoE thưa vào mạng sâu, tức là chỉ chạy vài expert thay vì tất cả. Switch Transformer (Fedus và cộng sự, 2022) đơn giản hóa còn một expert cho mỗi token và mở rộng quy mô.
[[/]]

[[7 anim]]
% scene=route id=anim-b-moe-1
.lens Cùng 12 token nhưng đi qua hai router khác nhau. So xem mỗi expert nhận bao nhiêu việc.
[[/]]

[[8 conceptlab]]
% model=routing id=b-moe-lab-1
.lens Ở đây sức của từng teacher đã cho trước. Đổi tỉ lệ lĩnh vực và trọng số định tuyến, rồi so ba cách: trộn mềm, chọn cứng, và chọn luôn đúng.
[[/]]

## B5.2 | Khi một expert ôm hết việc

Router ở trên chỉ biết chọn người điểm cao nhất, không ai nhắc nó phải chia việc. Để nó tự do học thì chuyện gì xảy ra? Vài expert may mắn được chọn nhiều hơn lúc đầu. Được chọn nhiều nên học được nhiều, học nhiều nên giỏi hơn, giỏi hơn nên lại được chọn. Chẳng mấy chốc phần còn lại của bệnh viện ngồi không, còn hàng người dài trước cửa phòng vài bác sĩ. Bạn trả bộ nhớ cho tất cả mà chỉ dùng vài expert.

Switch Transformer chống lại vòng xoáy này bằng cách thêm vào loss một khoản phạt. Với top-1 và $E$ expert, gọi $f_i$ là tỉ lệ token thật sự được gửi tới expert $i$, còn $P_i$ là xác suất trung bình mà router dành cho expert ấy. Khoản phạt là

$$\alpha E\sum_i f_iP_i$$

với $\alpha$ là hệ số nhỏ. Nó lớn khi expert vừa được router ưu ái vừa nhận nhiều token. Gradient đi qua $P_i$, vì $f_i$ là kết quả đếm nên không lấy đạo hàm được.

:::slow Khoản phạt này đẩy router về hướng nào?
Lấy hai expert và 10 token. Chín token vào expert 1, một token vào expert 2, nên $f=(0{,}9;\,0{,}1)$. Router dành trung bình $P=(0{,}8;\,0{,}2)$. Khoản phạt, chưa nhân $\alpha$, là $2\times(0{,}9\times0{,}8+0{,}1\times0{,}2)=1{,}48$. Coi $f$ đứng yên, đạo hàm theo $P_1$ là $2\times0{,}9=1{,}8$, theo $P_2$ chỉ là $0{,}2$. Muốn giảm phạt, router có lợi nhất khi bớt xác suất của expert 1 rồi chuyển cho expert 2. Ai đang đông khách thì bị hạ điểm mạnh hơn.
:::

Khi tải và xác suất đều chia đều, $f_i=P_i=1/E$, tổng $E\sum_i f_iP_i$ bằng 1. Số 1 vì thế là mốc của trạng thái cân bằng. Nó chưa phải mức thấp nhất: có những batch lệch tải mà tổng lại nhỏ hơn 1. Muốn biết tải ra sao, bạn vẫn nên vẽ biểu đồ số token của từng expert. [MX3](lesson:moe-load-balance) đào sâu điểm mù này.

DeepSeek-V3 đi đường khác. Mỗi expert có một độ lệch cộng vào điểm số, được chỉnh lên khi expert ít việc và chỉnh xuống khi quá tải. Họ vẫn giữ thêm một loss phụ nhỏ tính theo từng chuỗi, để tránh việc một chuỗi dồn hết token vào vài expert.

[[12 viz]]
% id=moe
[[/]]

:::key MoE xuất hiện ở đâu trong khóa học
[S4](lesson:sys-parallel) đặt các expert lên nhiều GPU. [U3](lesson:u-mismatch) bàn về việc lúc sinh và lúc huấn luyện tính ra kết quả không khớp. [U2](lesson:u-gspo) và [IcePop](lesson:icepop) đưa ra hai cách xử lý khi tỉ lệ xác suất dao động mạnh. Trước khi đổ lỗi cho router, hãy kiểm tra expert thật sự được chọn và log-xác suất ở cùng đoạn đầu, cùng checkpoint, cùng kiểu số.
:::

[[14 code]]
.title Loss cân bằng tải phản ứng thế nào khi router thiên vị
.prompt Có 8 expert và 4.000 token. Sinh điểm số ngẫu nhiên, rồi cộng thêm độ lệch 0, 1 và 3 cho expert đầu tiên. Với mỗi mức, tính tỉ lệ token expert ấy nhận được (chọn top-1) và khoản phạt $E\sum_i f_iP_i$. Hãy đoán xem mức lệch 3 thì expert đầu nhận bao nhiêu phần trăm token.
.explain Không thiên vị, khoản phạt là $1{,}001$ và expert đầu nhận 13% token, gần mức $1/8$. Lệch 1, hai con số là $1{,}297$ và 38%. Lệch 3, chúng thành $4{,}660$ và 92%. Batch hữu hạn nên trường hợp cân bằng cũng không ra đúng 1. Mã chỉ mô phỏng điểm số router, không có expert nào được huấn luyện.
[[/]]

## B5.3 | MoE làm khó RL ở những chỗ nào?

Cân bằng được tải rồi vẫn còn một rắc rối, và nó đến từ chính bước chọn top-k. Trong RL, ta sinh câu trả lời bằng một hệ thống, rồi tính lại xác suất của chính câu ấy ở hệ thống huấn luyện. Nhiều thuật toán, trong đó có PPO, dựa vào tỉ lệ giữa hai xác suất đó. Nếu trong mạng có những công tắc bật tắt theo chênh lệch rất nhỏ, tỉ lệ ấy sẽ chao đảo. Bốn thẻ dưới đây ghép từng rắc rối với bài xử lý nó.

[[16 cards2]]
.cards
- Tỉ lệ xác suất theo token chao đảo :: Sau mỗi lần cập nhật, một số token chuyển sang expert khác nên tỉ lệ của từng token rất nhiễu. GSPO dùng tỉ lệ tính trên cả chuỗi (bài U2).
- Hai hệ thống chọn khác expert :: Bên sinh và bên huấn luyện cho điểm router hơi khác nhau. R3 ghi lại lựa chọn lúc sinh rồi phát lại khi huấn luyện (bài U3).
- Vài token lệch rất nặng :: Có những token mà hai bên vẫn cho xác suất cách xa nhau. IcePop bỏ chúng ra khỏi loss, dù lệch theo chiều nào (chương 5).
- Bộ nhớ và truyền dữ liệu :: Mọi expert phải nằm sẵn trên GPU, và token phải chạy qua chạy lại giữa các máy. Đó là việc của expert parallelism (bài S4, N3).
[[/]]

[[17 summary]]
.items
- MoE thay MLP bằng nhiều expert và một router chọn vài expert cho mỗi token. Phép tính đi theo số tham số kích hoạt, bộ nhớ đi theo tổng số tham số.
- Router tự do dễ dồn việc cho vài expert. Switch dùng loss phụ để kìm lại, DeepSeek-V3 chủ yếu dùng độ lệch điều chỉnh tải kèm một loss phụ nhỏ theo chuỗi.
- Chọn top-k là quyết định cứng, nên sai khác rất nhỏ cũng có thể đổi expert và đổi xác suất token. Hãy đo trực tiếp trước khi kết luận router là thủ phạm.
[[/]]

[[18 reflist]]
[[/]]

## B5.4 | Nhẹ hơn so với cái gì?

Câu "MoE chạy nhẹ" chỉ đúng khi nói rõ đang so với ai. So với một mô hình thường có cùng *tổng* số tham số, MoE tốn ít phép tính hơn nhiều. So với mô hình thường có cùng số tham số *kích hoạt*, nó không tự động nhanh hơn, vì còn phải chấm điểm, gom token theo expert và gửi chúng giữa các GPU. Khi mỗi expert chỉ nhận vài token, phép nhân ma trận cũng kém hiệu quả.

Ta tính thử với 8 expert bằng nhau, mỗi token chọn 2. Bỏ qua router và phần dùng chung, mỗi token chỉ dùng $2/8=1/4$ tham số expert. Batch có 800 token thì có $800\times2=1600$ lượt gửi. Chia đều, mỗi expert nhận 200 lượt. Nhưng nếu mọi token đều chọn expert số 1, riêng nó phải xử lý 800 lượt, và cả lớp phải chờ nó. Số tham số kích hoạt trên giấy vẫn y nguyên. Tăng sức chứa mỗi expert, hay cam kết không bỏ rơi token nào, chỉ thay đổi cách ứng phó với quá tải chứ không làm tải đều hơn.

Muốn so cho công bằng trên máy của bạn, hãy lập hai hàng riêng: một mô hình thường cùng tham số kích hoạt, một mô hình thường cùng tổng tham số. Đo biểu đồ tải, số phép tính, thời gian chạy xuôi và bộ nhớ đỉnh.

Một ghi chú khi đọc nguồn: DeepSeek-V3 gọi phương pháp của mình là "auxiliary-loss-free", dễ khiến ta tưởng không có loss phụ nào. Tên ấy nói về cơ chế cân bằng chính dựa trên độ lệch. Loss phụ nhỏ theo chuỗi vẫn có mặt trong [báo cáo gốc](https://arxiv.org/html/2412.19437v2).

## B5.5 | Hai loại xác suất trong cùng một mô hình

Trong mô hình MoE có hai nơi dùng softmax, rất dễ lẫn. Router ở mỗi lớp cho trọng số *trên các expert*. Lớp đầu ra cuối cùng cho xác suất *trên các token*. Hai thứ liên quan, nhưng không đọc thay cho nhau được. Router đổi ý ở một lớp có thể làm xác suất token đổi nhiều, đổi ít, hoặc gần như không đổi, tùy hai expert ấy khác nhau tới đâu. Vì vậy, đếm được bao nhiêu lựa chọn expert bị đổi vẫn chưa cho bạn biết tỉ lệ xác suất token trong RL lệch bao nhiêu.

Khi cần dò nguyên nhân, hãy cố định chuỗi token và phiên bản trọng số, rồi ghi lại bốn thứ ở cả hai hệ thống: expert được chọn, kiểu số của router, logit, và log-xác suất của token. Nếu expert giống nhau mà log-xác suất vẫn khác, thủ phạm nằm chỗ khác, chẳng hạn cách bố trí cache, mặt nạ, hay phép biến đổi khi giải mã. Nếu expert chỉ khác ở những token có điểm số sát nhau, hãy đo xem chuyện đó xảy ra bao nhiêu lần trên dữ liệu thật rồi mới chỉnh. [N3](lesson:n-moe) đi vào cách gửi token tới expert, [SD8](lesson:sd-protocol) giúp bạn giữ các loại phân phối đúng vai.

## B5.6 | Một phần nghìn đủ để đổi expert

Mục B5.1 bảo bạn nhớ rằng top-k rất cứng. Hãy xem nó cứng tới mức nào bằng số. Router cho hai expert điểm $0$ và $-0{,}001$. Chọn top-1 thì expert đầu thắng. Bây giờ thêm một nhiễu cực nhỏ: trừ $0{,}001$ ở expert đầu, cộng $0{,}001$ ở expert sau. Điểm mới là $-0{,}001$ và $0$, và expert sau thắng. Hai expert là hai mạng khác nhau, nên đầu ra của lớp có thể nhảy một đoạn dài dù điểm số chỉ nhích một phần nghìn. Biết sai số của router nhỏ vì thế chưa đủ để nói sai số ở logit cuối cũng nhỏ.

R3 xử lý đúng chỗ này. Lúc sinh, nó ghi lại tập expert đã chọn. Lúc huấn luyện, nó dùng lại tập ấy, nhưng tính lại softmax của router từ logit hiện tại trên tập đó. Nhờ vậy gradient vẫn đi qua router được, còn việc chọn lệch thì giảm. R3 không chép lại mọi con số trung gian, nên hai hệ thống vẫn có thể khác nhau chút ít vì làm tròn. [TM3](lesson:tm-system-audit) có ví dụ và các phép kiểm tra đi kèm.

:::far Bạn đã gặp chuyện này ở temperature 0
Trong [F8](lesson:g1-sampling), hai lần chạy greedy ra hai câu khác nhau, vì hai token đứng đầu sát điểm nhau và phép tính trên GPU lệch một chút. Cơ chế ở đây giống hệt: lấy lớn nhất là một bậc thang, đứng sát mép thì một cú chạm nhẹ là rơi sang bên kia. Khác ở chỗ đặt bậc thang. Greedy có một bậc ở cuối mạng, mỗi token bước qua một lần. MoE có một bậc ở *mỗi lớp*, nên số lần có thể trượt nhân lên theo số lớp.
:::

[[30 quiz]]
.qs
Q: Bạn ghi log và thấy bên sinh với bên huấn luyện chọn khác expert cho cùng một token, ở cùng checkpoint. Cách nào làm hai bên đi qua cùng những expert?
A) Tăng hệ số $\alpha$ của loss cân bằng tải để tải đều hơn
*B) Ghi tập expert lúc sinh rồi dùng lại tập ấy khi huấn luyện
C) Đổi sang tỉ số tính trên cả câu như GSPO để bớt nhiễu
D) Bỏ khỏi loss những token mà xác suất hai bên lệch nặng
>A) Loss cân bằng tải lo chuyện chia việc giữa các expert. Nó không làm hai hệ thống chọn giống nhau cho cùng một token.
>C) GSPO làm tỉ số bớt nhạy với từng token, nhưng hai bên vẫn đi qua những expert khác nhau như trước.
>D) Đó là cách của IcePop: bỏ token lệch nặng ra khỏi loss. Những token còn lại vẫn có thể đi qua expert khác nhau ở hai bên.
E: R3 ghi tập expert lúc sinh và phát lại khi huấn luyện, còn softmax của router vẫn tính lại từ logit hiện tại trên tập ấy. Nhờ vậy hai bên đi qua cùng những mạng con mà gradient vẫn tới được router. GSPO và IcePop là cách sống chung với tỉ số dao động, không làm lựa chọn expert khớp lại.
S: B5.6

Q: Một lớp có 16 expert bằng nhau, mỗi token chọn 2, batch có 1.200 token. Router lệch tới mức token nào cũng có expert số 1 trong hai lựa chọn. Expert số 1 phải xử lý bao nhiêu?
A) 2.400 lượt, gấp 16 lần mức chia đều
*B) 1.200 lượt, gấp 8 lần mức chia đều
C) 1.200 lượt, gấp 16 lần mức chia đều
D) 150 lượt, bằng đúng mức chia đều
>A) Hai lựa chọn của một token là hai expert khác nhau. Expert số 1 chỉ nhận mỗi token đúng một lượt, không phải hai.
>C) Bạn chia 1.200 token cho 16 expert mà quên mỗi token gửi 2 lượt. Có $1200\times2=2400$ lượt, chia đều là 150 chứ không phải 75.
>D) Số tham số kích hoạt của mỗi token không đổi, nhưng tải của từng expert thì có. Expert số 1 phải nhận lượt của mọi token.
E: Có $1200\times2=2400$ lượt gửi, chia đều cho 16 expert là 150. Token nào cũng chọn expert số 1 thì nó nhận 1.200 lượt, gấp 8 lần, và cả lớp phải chờ nó. Trên giấy, mỗi token vẫn chỉ dùng $2/16$ tham số expert, nên con số kích hoạt không báo cho bạn chuyện này.
S: B5.4

Q: Với top-1 và hai expert, batch X cho $E\sum_i f_iP_i=0{,}94$, batch Y cho đúng $1$. Batch nào chắc chắn có tải chia đều hơn?
A) Batch X, vì tổng này càng nhỏ thì tải càng đều
*B) Không biết được nếu chỉ nhìn hai con số này
C) Batch Y, vì bằng 1 nghĩa là tải chia đều hẳn
D) Không batch nào, vì tổng này không xuống dưới 1
>A) 1 không phải mức thấp nhất của tổng này. Một batch lệch tải vẫn có thể cho tổng dưới 1, nên nhỏ hơn chưa chắc đã đều hơn.
>C) Tải chia đều thì tổng bằng 1, nhưng chiều ngược lại không đúng. Một batch dồn $90\%$ token vào một expert vẫn có thể cho đúng 1.
>D) Tổng này xuống dưới 1 được, khi expert nhận nhiều token lại có xác suất router trung bình không cao. Số 1 là mốc, không phải sàn.
E: $E\sum_i f_iP_i=1$ khi tải và xác suất đều chia đều, nhưng 1 không phải mức thấp nhất, và bằng 1 cũng chưa chắc là đều. Với hai expert, $f=(0{,}6;\,0{,}4)$ có thể cho khoảng $0{,}94$, còn $f=(0{,}9;\,0{,}1)$ có thể cho đúng 1. Muốn biết tải, hãy đếm số token của từng expert.
S: B5.2

Q: Bên sinh và bên huấn luyện tính điểm router chỉ lệch nhau vài phần nghìn. Vì sao log-xác suất của một token vẫn có thể lệch nhiều?
A) Sai số nhỏ của router bị softmax ở lớp đầu ra khuếch đại lên
*B) Top-k là quyết định cứng, điểm sát nhau thì token đổi expert
C) Loss cân bằng tải đẩy điểm router lệch thêm ở bên huấn luyện
D) Router chiếm phần lớn phép tính nên dồn nhiều sai số làm tròn
>A) Softmax đầu ra cho xác suất trên các token, khác với softmax của router. Sai số nhỏ đi qua một hàm trơn thì vẫn nhỏ; cái nhảy là lúc đổi expert.
>C) Loss cân bằng tải chỉ góp vào gradient lúc học. Nó không cộng gì vào điểm router khi chạy xuôi để chấm xác suất token.
>D) Router chỉ là một lớp tuyến tính rất nhỏ, sai số của nó cũng nhỏ. Vấn đề là sai số nhỏ ấy đủ để đổi expert được chọn.
E: Top-k hoặc chọn, hoặc không. Khi hai expert có điểm sát nhau, lệch một phần nghìn là token đi qua một mạng khác, và đầu ra của lớp có thể nhảy xa. Vì vậy sai số router nhỏ chưa đủ để nói log-xác suất cũng lệch ít; R3 nhắm đúng vào chỗ này.
S: B5.6
[[/]]
