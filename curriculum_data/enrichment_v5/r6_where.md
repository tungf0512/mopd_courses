# ov-rollouts
## Ba lần mở ví
Batch của bạn có ba đề, student viết bốn câu cho mỗi đề, và teacher phải đọc cả đề lẫn câu trước khi chấm. Với độ dài mà ta sẽ dùng suốt bài này, một lượt như thế tốn 8.500 token đầu vào của teacher.

Vòng OPD ở [bài 3](lesson:opd) mở ví ở ba chỗ. Student viết câu mới ở mỗi bước, teacher đọc mọi câu, loss tính trên mọi token. Ba bài báo ra trong tháng 10 năm 2026, mỗi bài hỏi về một chỗ: khoản này có cần không? Semi-OPD bỏ việc viết lại, SR-OPD chỉ gửi vài câu, DIAL-OPD chỉ học vài token.

Đây là núm ① của chương: ai viết tiền tố, và hỏi teacher ở câu nào. Cả ba đều là bản in trước, chưa được nhiều nhóm làm lại.

## Viết một lần, học nhiều lượt
Trước khi huấn luyện, student ban đầu, gọi là π₀, viết sẵn một câu cho mỗi đề. Teacher chấm hết một lần rồi được tắt đi. Từ đó tới cuối, student học trên đúng chồng câu cũ ấy.

$$\hat A_t=\log\pi_T(\hat y_t\mid x,\hat y_{<t})-\log\pi_\theta(\hat y_t\mid x,\hat y_{<t}),\qquad \hat y\sim\pi_0$$

Loss vẫn là loss của OPD, chỉ khác người viết câu ŷ. Số hạng thứ hai thuộc về student hiện tại nên được tính lại ở mỗi bước, và tín hiệu dạy vẫn đổi dần. Số hạng thứ nhất đứng yên, vì teacher đóng băng và tiền tố không đổi. [KD4](lesson:kd-contracts) đã nói về kho điểm như thế: student cập nhật bao nhiêu lần, điểm của teacher đóng băng vẫn dùng lại được.

Lượt đầu qua batch, teacher vẫn đọc đủ 8.500 token như OPD. Từ lượt thứ hai, nó không phải đọc gì nữa.

[OD2](lesson:od-state-coverage) đã cảnh báo cái giá: dữ liệu cũ phản ánh những chỗ student *từng* đi tới. Ở đó ta cân nhắc trộn cũ với mới, còn Semi-OPD chỉ dùng cái cũ nhất.

## Vì sao câu cũ lại thắng?
Tác giả so hai cách trên 17 cặp teacher và student, lấy trung bình trên AIME 2024, 2025, 2026 và HMMT tháng 2 năm 2026. Semi-OPD hơn ở 14 cặp. Ví dụ Qwen3-1.7B học từ Qwen3-4B-Instruct-2507 với cùng giới hạn 4.096 token mỗi câu: tới bước cuối, Semi-OPD cao hơn OPD 9,5 điểm phần trăm.

Theo họ, câu do student hiện tại viết chưa chắc hợp với teacher. Trong 15 trên 16 cặp được đo, câu của OPD ngày một dài ra, tới cuối dài hơn câu của Semi-OPD từ 7% tới 113%. Teacher phải chấm những đoạn ngày càng lạ với nó. Câu của π₀ ngắn hơn mà vẫn đi trọn từ đề tới đáp án.

Để đoán trước ai thắng, họ đo **độ trùng top-k**: ở mỗi vị trí lấy 64 token đứng đầu của mỗi bên, xem bao nhiêu phần có mặt ở cả hai. Độ trùng càng thấp, Semi-OPD càng lợi (tương quan −0,73). Ba cặp nó thua ở bước cuối có độ trùng 72,0%, 86,8% và 89,3%, thua từ 0,1 tới 2,6 điểm. Đó không phải vạch cứng: ở cặp 73,9% nó lại thắng.

Rất dễ đọc kết quả này thành "student tự viết là thừa", vì câu mới đã thua câu cũ. Nhưng câu cũ cũng do student viết. Thay chúng bằng câu của teacher thì điểm kém đi. Và nếu π₀ là mô hình base, câu đầu tiên quá yếu, Semi-OPD thua OPD. Còn con số "nhanh hơn 11,4 lần" so bên viết tối đa 4.096 token với bên 16.384. Khi OPD cũng bị cắt ở 4.096, cùng cặp ấy chỉ còn chênh 2,3 lần.

## Gửi câu nào cho teacher đọc?
SR-OPD vẫn cho student viết câu mới, nhưng chọn câu trước khi teacher đọc chữ nào. Mỗi đề có bốn câu, được một bộ chấm tự động ghi đúng hay sai, rồi qua hai cửa.

Cửa thứ nhất chọn đề: chỉ giữ đề có cả câu đúng lẫn câu sai. Đó là "nhóm hỗn hợp" ở [GR1](lesson:gr-group-design), nhưng lý do khác. Ở GR1, nhóm đồng điểm cho advantage bằng 0. Ở đây teacher vẫn dạy được trên một đề toàn sai, chỉ là cửa thứ hai cần một câu đúng để so.

Cửa thứ hai chọn câu, và chỉ **một** câu sai cho mỗi đề được đi tiếp. Lấy vector ẩn của student tại 16 mốc cách đều trên câu sai, so với 16 mốc trên câu đúng, được độ giống s từ 0 tới 1. Rồi xem câu sai tụt bao nhiêu so với mức giống nhất nó từng đạt.

$$d_j=\max_{i\le j}s_i-s_j,\qquad A_n=\frac1{M-1}\sum_{j=1}^{M-1}\frac{d_j+d_{j+1}}2,\qquad S_n=A_n\,\frac{C_{\min}}{C_n}$$

A là diện tích của phần tụt. C là số token teacher phải đọc, gồm cả đề. Câu có điểm S cao nhất được gửi.

## Tính tay: hai câu sai, một suất
Trong batch đồ chơi của ta, mỗi đề dài 100 token. Đề A đúng cả bốn câu, dài 300, 400, 300, 400. Đề C sai cả bốn, dài 900, 1.000, 800, 900. Đề B đúng hai câu dài 400 và 500, sai hai câu dài 500 và 900. Chỉ đề B qua cửa thứ nhất. Đo ở năm mốc cho gọn:

- Câu sai ngắn: s = 0,9; 0,9; 0,5; 0,9; 0,9. Phần tụt là 0; 0; 0,4; 0; 0, diện tích 0,100. Teacher phải đọc 600 token.
- Câu sai dài: s = 0,9; 0,9; 0,7; 0,6; 0,5. Phần tụt là 0; 0; 0,2; 0,3; 0,4, diện tích 0,175. Teacher phải đọc 1.000 token.

Chỗ tụt sâu nhất của hai câu bằng nhau, đều 0,4. Diện tích mới phân biệt được câu tự sửa với câu lạc hẳn. Nhân với giá: câu ngắn được 0,100 × 600/600 = 0,100, câu dài được 0,175 × 600/1.000 = 0,105. Câu dài được gửi. Nếu nó dài 1.000 token, điểm còn 0,0955 và câu ngắn thắng.

Trong thí nghiệm của bài báo, trên ba cặp mô hình và sáu bộ đề toán, teacher chỉ đọc 3,46% tới 5,02% số token đầu vào so với OPD thường, còn điểm trung bình lệch không quá 0,09 điểm. Diện tích có hơn khoảng cách trung bình đơn giản hay không thì ba lần chạy chưa đủ để nói. Hóa đơn ấy cũng chưa tính công viết bốn câu, chấm đúng sai và so vector ẩn.

## Đọc hết rồi thì học ở token nào?
DIAL-OPD chọn sau khi teacher đã chấm mọi token. Nó giả định student nhỏ không học nổi mọi tín hiệu nhiễu: với Qwen3-0.6B, bỏ bừa 20% token đã đưa MATH-500 từ 30,2% lên 38,4%. Chọn có chủ ý thì cách tự nhiên là lấy chỗ hai bên bất đồng nhất, tức |r| lớn với r = log q − log p, trong đó p là xác suất student cho token, q là của teacher. [KD6.11](lesson:paper-kl-free-opd) chọn theo kiểu này, và đã nhắc: đây là tỉ số, nên token cực hiếm ở cả hai mô hình vẫn có thể lọt vào.

Cặp (p; q) = (0,08; 0,8) và cặp (0,0001; 0,001) có cùng r = 2,303. Ở cặp đầu, teacher ủng hộ thật sự. Ở cặp sau, cả hai cùng coi token là gần như không thể. Khi giữ 10% token có |r| lớn nhất, loại sau (cả hai cho không quá 1%) chiếm 20,6% số token mà tới 49,8% tổng |r|.

$$s_\beta=L(p,q)^{\beta}\,|r|=|r|^{1-\beta}\,|q-p|^{\beta},\qquad L(p,q)=\frac{q-p}{\log q-\log p}$$

L là trung bình logarit, một con số nằm giữa p và q, nên nó nhỏ khi cả hai cùng nhỏ. β là núm: β = 0 chỉ nhìn tỉ số, β = 1 nhìn hiệu xác suất.

Thử với sáu token tự đặt, ghi p rồi q, và chỉ giữ hai:

- A: 0,08 và 0,8
- B: 0,0001 và 0,002
- C: 0,6 và 0,3
- D: 0,9 và 0,85
- E: 0,004 và 0,00002
- F: 0,5 và 0,000001

Với β = 0, hai điểm cao nhất là F (13,12) và E (5,30), mà E thì cả hai đều cho dưới 1%. Với β = 1, được giữ là A (0,72) và F (0,50), còn E rơi xuống 0,004. Với β = 2, được giữ là A và C, còn F tụt xuống 0,019. Mất F mới đáng lo: student đặt nửa niềm tin vào một thứ teacher coi là vô lý, đúng loại "rất tự tin mà sai" ở [OD3](lesson:od-query-design). Trong bài báo, điểm thi cũng cao nhất ở quanh β = 1.

## Một con số đẹp, đọc cho kỹ
Giữ 40% token, DIAL-OPD hơn OPD thường ở cả bốn cặp Qwen3 trên trung bình bảy bộ toán, nhiều nhất là 5,25 điểm (teacher 4B, student 0.6B, β = 1). Con số hay được kể lại là AIME25 Pass@16, tỉ lệ đề có ít nhất một lần đúng trong 16 lần viết: từ 13,33% lên 26,67%, ở riêng cặp teacher 8B, student 1.7B, với β = 1,2.

AIME25 có 30 đề, nên đó là từ 4 đề lên 8 đề. Cùng chỉ số, cùng β, cặp teacher 4B và student 0.6B lại đi từ 10,0% xuống 3,3%, tức từ 3 đề còn 1. Chênh vài đề thì hãy đặt khoảng tin cậy như ở [ST2](lesson:st-testing-bootstrap) trước khi tin. Mọi student ở đây đều xuất phát từ bản base.

## Bốn hóa đơn, và phần không ai đại diện
Cho batch của ta chạy hai lượt, giả sử độ dài và kết quả chấm không đổi:

- OPD thường: teacher đọc 17.000 token, mỗi lượt 7.300 token vào loss.
- Semi-OPD: đọc 8.500, vào loss 7.300.
- SR-OPD: đọc 2.000, vào loss 900.
- DIAL-OPD: đọc 17.000, vào loss 2.920.

DIAL-OPD không bớt cho teacher một token nào. OD3.5 đã nói trước: teacher vẫn phải đọc cả câu, và ở đây còn phải chấm hết mới biết giữ chỗ nào.

OD3 cho phép hỏi thưa, miễn là tung đồng xu với xác suất biết trước rồi chia cho xác suất ấy. Ở đây SR-OPD và DIAL-OPD chọn theo luật cứng, không có xác suất nào để chia. Trên sáu token vừa rồi, trung bình r là −2,31, còn trung bình của hai token được giữ ở β = 1 là −5,41. Chọn hai token ngẫu nhiên thì trung bình qua mọi cặp trở về đúng −2,31. Semi-OPD thì lấy token từ π₀ nhưng không nhân tỉ số π_θ/π₀, nên khi student đã đổi, phép trung bình ở [KD2.2](lesson:kd-estimators) không còn cho đúng gradient của KL.

Cả ba đã rời mục tiêu "khớp teacher ở mọi nơi student đang đi qua". Semi-OPD khớp ở nơi student cũ từng đi, hai cách kia khớp ở nơi ta cho là đáng. Hãy ghi rõ phần bị bỏ: đề mà student luôn sai không bao giờ được SR-OPD gửi đi, và đó có thể là đề bạn muốn nó học nhất.

SR-OPD để ngỏ việc ghép chọn câu với chọn token. Nếu ghép thật, tín hiệu nào chọn trước, và làm sao biết hai bộ lọc không cùng vứt đi một loại lỗi?

# ov-vocabulary
## Sáu thành phố, hai suất
Câu đang viết là "Thủ đô của Úc là". Student nghiêng về Sydney, teacher nghiêng về Canberra. Coi mỗi thành phố là một token, ta có bảng đồ chơi cho cả bài, viết theo thứ tự student rồi teacher:

- Sydney 0,50 và 0,30
- Melbourne 0,25 và 0,05
- Perth 0,10 và 0,05
- Canberra 0,08 và 0,50
- Brisbane 0,05 và 0,06
- Hobart 0,02 và 0,04

Từ điển thật có hơn trăm nghìn ô. So hai cột trên mọi ô thì đúng, nhưng lượt về (backward, lúc lan truyền ngược) phải giữ những bảng khổng lồ. Bạn đã biết ba lối ra: chỉ chấm token vừa viết, chỉ giữ vài token đứng đầu như [KD2.5](lesson:kd-estimators), hoặc giữ đủ mọi ô và đổi cách tính như [DS1](lesson:ds-full-vocab).

Đây là núm ② của chương: tập token V_t được đưa vào phép so. Nếu chỉ được đẩy hai token, nên chọn hai token nào? Và khi teacher với student có hai từ điển khác nhau thì còn so được gì? Hai bài báo trả lời đều là bản in trước, chưa được nhiều nhóm làm lại.

## Phép sửa đầy đủ muốn gì?
KD2.1 đã suy ra gradient của reverse KL theo logit. Viết lại cho sáu thành phố, với r là log-tỉ số student trên teacher và D là KL:

$$C_v=p_v\,(r_v-D),\qquad r_v=\log\frac{p_v}{q_v},\qquad \sum_v C_v=0$$

C dương nghĩa là logit bị đẩy xuống, C âm là được kéo lên. Thay số được D = 0,5575 nat, và:

- Melbourne +0,263, bị đẩy xuống mạnh nhất
- Canberra −0,191, được kéo lên mạnh nhất
- Sydney −0,023, Brisbane −0,037, Hobart −0,025, Perth +0,014

Student tin nhầm Sydney nhiều nhất mà phép sửa gần như để yên Sydney. Lý do nằm ở phép trừ D: Sydney lệch 0,511, xấp xỉ mức lệch trung bình 0,5575, nên không đáng ưu tiên. Melbourne lệch 1,609, gấp ba mức ấy.

## Cắt trước thì mất gì?
Giờ chỉ được đụng vào hai token. Cách quen tay: giữ top-2, chuẩn hóa lại cả hai bên trong tập ấy, rồi mới tính phép sửa.

**Top-2 của teacher** là Canberra và Sydney. Phép sửa thành Sydney +0,279 và Canberra −0,279. Melbourne, chỗ sai nặng nhất, không nằm trong tập nên không bị đụng tới. So với phép sửa đầy đủ, cosine (1 là cùng hướng, 0 là vuông góc) chỉ còn 0,360.

**Top-2 của student** là Sydney và Melbourne. Phép sửa thành Melbourne +0,244 và Sydney −0,244. Canberra vắng mặt, và trong cuộc so tay đôi, Sydney lại được *kéo lên*. Cosine 0,615.

Cả hai cách đều tính rất đúng, trên một câu hỏi đã bị cắt. [KL1.3](lesson:kl-partitions) đã tách KL đầy đủ thành ba phần: khối lượng trong và ngoài tập, hình dạng bên trong, hình dạng của đuôi. Chuẩn hóa lại rồi tính là chỉ giữ phần giữa.

## Nhìn hết rồi mới chọn
SparseOPD đảo thứ tự. Bước một, tính C trên cả từ vựng mà không ghi đồ thị gradient, xong thì vứt các bảng lớn. Bước hai, chọn những token có |C| lớn nhất, chọn riêng cho phía đẩy xuống và phía kéo lên. Bước ba, chỉ lan truyền ngược qua logit của các token được chọn, với C là hằng số đã chặn gradient.

Trong ví dụ, một suất cho mỗi phía thì được đúng Melbourne và Canberra. Giữ nguyên hai con số, cosine là 0,987.

Nhưng tổng lúc này là +0,263 − 0,191 = +0,072, lệch khỏi 0. Phía đẩy xuống mất 0,014 của Perth, phía kéo lên mất 0,085 của ba thành phố còn lại. SparseOPD bù phần mất, chia đều cho các token được giữ ở cùng phía:

$$\widetilde C_v=C_v+\frac{R^{+}}{k^{+}}\ \ (v\in S^{+}),\qquad \widetilde C_v=C_v-\frac{R^{-}}{k^{-}}\ \ (v\in S^{-})$$

R là phần bị bỏ, k là số token được giữ ở mỗi phía. Melbourne thành +0,277, Canberra thành −0,277, tổng về 0. Phép dời đều này là hình chiếu vuông góc xuống tập các vector có đúng hai tổng ấy, cùng ý với [LA2](lesson:la-projection).

Để ý một chi tiết hơi ngược: sau khi bù, cosine tụt từ 0,987 còn 0,975, và khoảng cách tới C tăng từ 0,052 lên 0,101. Bù giữ tổng lực đẩy và tổng lực kéo, không làm phép sửa gần hơn theo từng ô. Vậy mà bỏ bước bù, điểm toán của student 4B trong bài báo tụt 1,4 điểm. Vì sao giữ tổng lại đáng hơn giữ từng ô? Bài báo cho công thức sai số, còn câu này vẫn để mở.

Ngân sách thật là trung bình 20 token mỗi vị trí, gom chung cho cả batch: chỗ hai bên cãi nhau nhiều được chia nhiều suất hơn.

## Con số 99% và 70,5% đo ở đâu?
Cả hai đo trên cặp Qwen3-4B dạy Qwen3-4B-Base, trong hai phép đo riêng.

Cosine 0,99 là giữa hai *gradient tham số*, lấy trung bình dọc quá trình huấn luyện toán khi học toàn bộ tham số. Cùng phép đo, cắt top-20 của student rồi chuẩn hóa lại được 0,90, chấm một token được 0,29. Đừng so chúng với cosine sáu ô của ta, vốn tính trên logit.

Con số 70,5% là bộ nhớ *tăng thêm* ở lượt về so với trước khi bắt đầu bước, với câu dài 8.192 token: từ 20,05 xuống 5,91 GiB. Nếu tính cả những thứ đã nằm sẵn trên GPU, đỉnh đi từ 98,46 xuống 84,32 GiB, giảm 14,4%. Một bước huấn luyện lại lâu hơn 14,5%, vì phải tính C trước. Đỉnh ấy ngang với bản top-20 (84,76 GiB).

Điểm thi thì đo ở lần huấn luyện khác, dùng LoRA. Trong sáu thiết lập, nó hơn top-20 từ 0,58 tới 2,2 điểm và bằng hoặc hơn bản đủ từ vựng ở năm. Riêng toán 4B, nó được 43,2 còn bản đủ được 41,6. Bắt chước bản đủ mà lại hơn bản đủ, vậy gradient giống nhau và điểm thi cao là hai chuyện riêng. Bước một cũng cần trọn phân phối của teacher, nên cách này không dùng được với teacher chỉ trả vài token qua API.

## Khi hai bên cắt chữ khác nhau
Tới đây ta ngầm coi hai cột có chung danh sách token. Đổi teacher sang họ mô hình khác thì điều đó mất. [TK2](lesson:tk-bpe) cho thấy cùng một chuỗi, luật gộp khác nhau cho kết quả cắt khác nhau. Lấy đoạn "là 1536 mét". Giả sử student cắt từng chữ số, còn teacher gộp ba chữ số một:

- Student, 7 token: là | ␣ | 1 | 5 | 3 | 6 | ␣mét
- Teacher, 6 token: là | ␣ | 153 | 6 | ␣m | ét

So token thứ ba với token thứ ba là so "1" với "153". Bài báo về OPD khác tokenizer bắt đầu bằng việc tìm những ranh giới mà *cả hai* bên cùng có, rồi coi mỗi khoảng giữa hai ranh giới liền nhau là một nhóm. Ở đây có năm nhóm: "là" 1:1, dấu cách 1:1, "153" thành 3:1, "6" thành 1:1, " mét" thành 1:2.

Nhóm **khớp 1:1** là nhóm mà mỗi bên có đúng một token. Ta có 3 trên 5 nhóm. Tính theo token student thì phủ 3/7 = 42,9%, theo token teacher 3/6 = 50%. Ba mẫu số, ba con số, nên hỏi lại khi ai đó nói "phủ 85%". Tại nhóm khớp, hai bên đã đọc cùng một đoạn chữ, nên ta so được hai phân phối, chỉ trên những token có trong cả hai từ điển, chuẩn hóa lại.

## Bỏ chỗ lệch, hay cố phủ cho hết?
Bỏ nhóm lệch thì phí, nên phản xạ tự nhiên là tìm cách cứu. Bài báo thử đúng việc đó: nhân xác suất các mảnh trong nhóm ra xác suất của cả đoạn, rồi bắt hai bên khớp nhau bằng sai số bình phương. Phủ lên 100%, và điểm giảm ở cả 18 thiết lập (sáu trọng số, ba cặp mô hình), từ 0,27 tới 1,20 điểm. Gradient của phần thêm gần như vuông góc, có lúc ngược hướng với gradient của phần khớp, và lớn dần theo quá trình học.

Trên câu do student viết khi huấn luyện, các nhóm khớp đã phủ từ 85,57% tới 96,98% token của student trong ba cặp, dù hai từ điển chỉ chung 39,49% tới 64,87% số mục. Bài báo còn thử hẹp hơn: ở mỗi nhóm khớp chỉ lấy 16 token chung mà student cho xác suất cao nhất.

Hai cách cũ tránh chuyện ghép tên token. ULD xếp xác suất hai bên từ cao xuống thấp rồi so theo hạng, không cần biết hạng một là chữ gì. GOLD, có trong thư viện TRL, gộp các token ứng cùng đoạn chữ rồi so theo hạng hoặc pha thêm phần so theo đúng token.

Khi Granite-4.1-8B dạy Qwen2.5-7B-Base, bản top-16 đưa điểm từ 29,56 lên 47,06. Mốc 29,56 là student chưa chưng cất, một mô hình base. Điểm là trung bình của nhóm toán (bảy bộ) và nhóm code (ba bộ). GOLD trên cùng cặp đã được 46,55. Vậy trong 17,5 điểm, phần hơn đối thủ mạnh nhất là 0,51. Ba trong bốn đối thủ, có cả GOLD, không học token kết thúc câu còn bản này thì có, nên so sánh chưa sạch hẳn.

## Bỏ 15% nào?
Quay lại "là 1536 mét". Nhóm bị bỏ đầu tiên là "153", gần hết đáp số. Nếu 15% bị bỏ dồn vào chữ số, dấu ngoặc của code hay tên công cụ thì student mất bài học đúng chỗ quyết định. Token gọi công cụ ở [MR13](lesson:mr13), bài bạn sẽ gặp sau, cũng biến mất kiểu ấy. Hãy đo tỉ lệ phủ riêng cho từng loại token. [MR7](lesson:mr7) sẽ xét các cây cầu khác giữa hai từ điển.

Ngay ở nhóm khớp cũng còn một cái bẫy. Sau dấu cách, token "1" của student nghĩa là "một số bắt đầu bằng 1". Với teacher gộp ba chữ số, "1" gần như có nghĩa là số ấy chỉ có một chữ số. Cùng chữ, cùng có trong hai từ điển, mà là hai sự kiện khác nhau.

Hai nửa bài có vẻ mâu thuẫn: nửa đầu chê top-k của student, nửa sau dùng top-16 của student mà vẫn giữ 98,4% phần cải thiện của bản dùng cả từ vựng chung (cặp Granite và Qwen). Nhìn số thì chúng gần nhau hơn: ở toán 4B, top-20 trong bài SparseOPD chỉ kém bản đủ 0,3 điểm. Có lẽ cắt top-k mất ít ở đa số vị trí, và mất nhiều ở những vị trí như câu hỏi về Úc. Chọn theo |C| trên từ vựng chung của hai tokenizer có ghép được không? Chưa bài nào trong hai bài thử.
