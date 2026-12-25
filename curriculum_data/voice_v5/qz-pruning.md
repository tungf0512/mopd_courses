@lesson qz-pruning | QZ3 | Tỉa, Hạ Rank Hay Chưng Cất: Chọn Cách Nén Nào?
@sig meaning.h3.p.p.p.formula.p.p.anim.h3.p.p.h3.p.p.p.ul.p.h3.p.p.h3.p.p.p.anim.h3.p.p.h3.p.ul.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Tỉa, hạ rank hay chưng cất: chọn cách nén nào?
@short
Tỉa, hạ rank hay chưng cất?
@lede
Trọng số lớn nhất trong bốn trọng số lại là số nên bỏ đầu tiên. Và bỏ một nửa trọng số có khi không làm mô hình nhanh thêm chút nào.
@studio
- Giải thích cho một bạn vì sao mô hình thưa 50% có thể chạy chậm y như cũ.
- Tự đặt ba trọng số và ba chuẩn đầu vào sao cho tỉa theo độ lớn và Wanda bỏ hai trọng số khác nhau. Tính sai số đầu ra của cả hai cách.
- Một phòng khám muốn chạy mô hình 14 GB trên máy 4 GB, không được gửi dữ liệu ra ngoài và không có GPU. Hãy chọn cách nén, viết ba phép kiểm tra trước khi dùng, trong đó có một phép cho kỹ năng hiếm.
@body

[[0 meaning]]
.why Bớt bit chỉ là một trong bốn cách làm mô hình nhẹ đi. Ba cách còn lại là bỏ bớt trọng số, thay ma trận lớn bằng hai ma trận gầy, và dạy hẳn một mô hình nhỏ hơn. Mỗi cách hợp với một kiểu thiếu thốn, và chọn nhầm thì mất chất lượng mà chẳng được thứ mình cần.
.learn
- Chọn trọng số để tỉa bằng điểm Wanda và kiểm tra bằng sai số đầu ra.
- Tính số bit thật sau khi tỉa và số tham số thật sau khi hạ rank.
- Chọn cách nén theo bộ nhớ, tốc độ, phần cứng và khả năng huấn luyện lại.
.pre QZ1 và QZ2 về lượng tử hóa, LA3 về SVD.
.next B4 bắt đầu dạy mô hình trả lời. SF4 dùng lại ý hạng thấp, KD1 và KD5 đi sâu vào chưng cất, MR8 và SY1 đo kỹ năng bị mất.
[[/]]

## QZ3.1 | Bốn trọng số, phải bỏ hai

Một nơ-ron có bốn trọng số: $0{,}9$; $-0{,}5$; $0{,}3$; $0{,}1$. Bạn được giữ lại hai. Bỏ một trọng số nghĩa là gán nó bằng 0, và việc này gọi là **tỉa** (pruning). Phản xạ tự nhiên là bỏ hai số nhỏ nhất, $0{,}3$ và $0{,}1$. Đó là tỉa theo độ lớn, và nó hợp lý khi bạn chưa biết gì về đầu vào.

Giờ cho bạn biết thêm: trên một tập câu mẫu, bốn đầu vào có độ lớn (chuẩn) lần lượt là $0{,}2$; $1$; $2$; $8$. Trọng số $0{,}9$ gắn với một đầu vào gần như im lặng. Trọng số $0{,}1$ gắn với đầu vào ồn ào nhất.

**Wanda** chấm mỗi trọng số bằng tích của hai thứ, rồi so điểm giữa các trọng số của cùng một nơ-ron:

[[5 formula]]
% công thức (giữ nguyên): \text{điểm}_j=|w_j|\cdot\|x_j\|
.cap Độ lớn của trọng số thứ $j$ nhân với độ lớn của đầu vào đi qua nó. Điểm thấp thì bị bỏ.
[[/]]

Bốn điểm là $0{,}18$; $0{,}5$; $0{,}6$; $0{,}8$. Thứ tự đảo ngược hoàn toàn: phải bỏ $0{,}9$ và $-0{,}5$. Kiểm tra bằng sai số ở đầu ra, với bốn đầu vào vuông góc nhau: tỉa theo độ lớn mất $0{,}36+0{,}64=1{,}00$, tỉa theo Wanda mất $0{,}0324+0{,}25=0{,}2824$. Kém nhau $3{,}5$ lần.

Đây là bài học của [QZ2](lesson:qz-calibration-qat) mặc áo khác: thứ cần giữ là đầu ra của lớp trên dữ liệu thật. AWQ dùng độ lớn activation để biết nên nương tay với kênh nào. Wanda dùng cùng thông tin ấy để biết nên bỏ trọng số nào.

[[8 anim]]
% scene=qz3wanda id=anim-qz-pruning-1
.lens So cột xanh với cột cam ở hàng đầu và hàng cuối: số lớn nhất lại góp ít nhất vào đầu ra.
[[/]]

## QZ3.2 | Bỏ rồi thì để người khác làm thay

Wanda bỏ xong là thôi. SparseGPT đi thêm một bước, giống GPTQ: bỏ một trọng số rồi chỉnh những trọng số còn lại để bù. Dùng lại đúng nơ-ron của QZ2, trọng số $1{,}4$ và $2{,}4$, đầu vào $x_1=(1;\,2)$ và $x_2=(1;\,1)$. Bỏ hẳn $1{,}4$ và để yên số kia, sai số bình phương là $9{,}8$. Dồn thêm $1{,}4\times3/2=2{,}1$ sang trọng số thứ hai, thành $4{,}5$, sai số còn $0{,}98$.

Giảm được mười lần vì hai đầu vào gần cùng hướng. Nếu chúng vuông góc như ở mục trước thì chẳng ai làm thay ai được, và phép chiếu cho ra 0. [Bài báo SparseGPT](https://arxiv.org/abs/2301.00774) báo cáo tỉa được ít nhất 50% trọng số của các mô hình họ GPT trong một lượt, không huấn luyện lại, và mất ít độ chính xác.

## QZ3.3 | Thưa một nửa, sao chẳng nhanh hơn?

Tỉa rải rác 50% thì mô hình phải nhẹ một nửa và nhanh gấp đôi, đúng không? Hiểu như vậy rất tự nhiên, và cả hai vế thường đều sai.

Về bộ nhớ, ta phải ghi thêm ô nào còn, ô nào trống. Một cách rẻ là một bit đánh dấu cho mỗi ô. Ở fp16, mỗi trọng số tốn trung bình $8+1=9$ bit, tức nhỏ đi $1{,}78$ lần. Ở 4 bit thì tốn $2+1=3$ bit, chỉ nhỏ đi $1{,}33$ lần. Trọng số càng ít bit, tấm bản đồ vị trí càng chiếm phần lớn.

:::slow Đếm từng bit cho tám trọng số
Tám trọng số fp16 nặng $8\times16=128$ bit. Bỏ bốn số thì còn $4\times16=64$ bit giá trị. Nhưng nếu chỉ đưa cho máy bốn số ấy, nó không biết chúng đứng ở ô nào trong tám ô. Ta gửi kèm tám dấu có hoặc không, mỗi dấu 1 bit, thành $64+8=72$ bit. $128/72\approx1{,}78$. Giờ làm lại với 4 bit: $32$ bit ban đầu, còn $16+8=24$, và $32/24\approx1{,}33$. Tám dấu ấy lúc nào cũng tốn 8 bit, dù trọng số nặng hay nhẹ.
:::

Về tốc độ, GPU nhân ma trận theo từng khối đặc. Gặp một số 0 nằm lẻ loi, nó vẫn nhân. Vì vậy người ta tỉa theo khuôn để phần cứng đỡ khổ:

- **Bán cấu trúc**, ví dụ 2:4: cứ bốn trọng số liền nhau thì bỏ hai. Một số GPU có mạch riêng cho khuôn này.
- **Có cấu trúc**: bỏ hẳn một head, một kênh của FFN hay cả một lớp. Ma trận còn lại nhỏ hơn và vẫn đặc, nên máy nào cũng phải làm ít phép nhân hơn. Bỏ một nửa kênh giữa của một FFN $4\,096\times16\,384$ thì từ 134,2 triệu tham số còn 67,1 triệu.

Đổi lại, tỉa có cấu trúc buộc bạn bỏ cả bó, trong đó có những trọng số đang làm việc tốt. Cùng số tham số bị bỏ, nó thường làm chất lượng giảm nhiều hơn và hay cần huấn luyện lại. [Han và cộng sự](https://arxiv.org/abs/1506.02626) đã dùng công thức ba bước học, tỉa, học lại cho kiểu tỉa từng trọng số, và giảm số tham số của AlexNet khoảng 9 lần mà không mất độ chính xác trên ImageNet.

## QZ3.4 | Nếu chỉ cần chừng ấy, sao không học nhỏ từ đầu?

Câu hỏi này dẫn tới **giả thuyết vé số**. Frankle và Carbin nhận thấy: lấy mạng đã tỉa rồi khởi tạo lại ngẫu nhiên thì nó học kém. Nhưng trả các trọng số còn lại về đúng giá trị *ban đầu* của chúng thì mạng nhỏ học tốt ngang mạng lớn. Như thể mạng lớn là một xấp vé số, và trong đó có sẵn một tấm vé khởi đầu may mắn.

Thí nghiệm của họ làm trên các mạng nhỏ với MNIST và CIFAR-10. Muốn tìm ra tấm vé, bạn vẫn phải huấn luyện mạng lớn trước. Vì vậy hãy xem đây là một gợi ý về lý do mạng to dễ học, chưa phải cách tiết kiệm tiền.

## QZ3.5 | Hạ rank: giữ hướng mạnh, bỏ hướng yếu

Tỉa bỏ từng ô. Hạ rank bỏ cả **hướng**. Theo [LA3](lesson:la-spectrum), giữ $k$ giá trị kỳ dị lớn nhất là cách gần nhất để thay một ma trận bằng ma trận hạng $k$, và sai số bình phương bằng tổng bình phương những giá trị bị bỏ.

Ma trận $4\times4$ có giá trị kỳ dị 4, 2, 1, 1. Giữ hai hướng đầu, sai số bình phương là $1+1=2$, tức vẫn giữ 90,9% tổng bình phương. Nghe rất hời. Nhưng hai ma trận gầy $4\times2$ và $2\times4$ có $8+8=16$ tham số, bằng đúng ma trận gốc. Chưa tiết kiệm được gì.

Với ma trận $4\,096\times4\,096$, phải xuống dưới rank 2.048 mới bắt đầu lời, và rank 512 thì còn 25%. Cắt sâu có mất nhiều hay không tùy giá trị kỳ dị của lớp ấy giảm nhanh tới đâu, nên hãy vẽ chúng ra trước khi quyết định. LoRA, bạn sẽ gặp ở [SF4](lesson:sft-adapters), tránh được chuyện này vì nó chỉ đòi *phần thay đổi* có hạng thấp, còn trọng số gốc thì giữ nguyên.

[[25 anim]]
% scene=svd id=anim-qz-pruning-2
[[/]]

## QZ3.6 | Chưng cất: dạy một mô hình nhỏ thay cho việc gọt mô hình lớn

Ba cách trên bắt đầu từ trọng số có sẵn. Chưng cất bắt đầu từ hành vi: chọn một student nhỏ rồi cho nó học phân phối của mô hình lớn, chuyện [KD1](lesson:kd-distributions) sẽ dạy kỹ. Bạn tự do chọn kích thước và kiến trúc. Cái giá là thường cần nhiều dữ liệu và giờ GPU nhất trong bốn cách.

Student nhỏ cũng có trần. [KD5](lesson:kd-capacity) sẽ cho thấy một student không đủ sức vẽ hình của teacher thì thêm bao nhiêu dữ liệu, loss vẫn dừng ở một cái sàn. Hai hướng cũng ghép được với nhau: tỉa có cấu trúc để có một student khởi đầu tốt, rồi chưng cất để lấy lại phần đã mất.

## QZ3.7 | Bảng quyết định cho mô hình 14 GB

Hỏi theo thứ tự: thiếu bộ nhớ hay thiếu tốc độ, phần cứng chạy được gì, có dữ liệu và GPU để học lại không.

- **Thiếu bộ nhớ, không học lại được:** lượng tử 4 bit trước tiên, còn 3,72 GB. Đây là lựa chọn mặc định.
- **Cần ít phép tính hơn trên phần cứng bất kỳ:** tỉa có cấu trúc. Bỏ một phần tư số lớp thì còn 10,5 GB và bớt một phần tư phép nhân. Nên học lại một chút.
- **Phần cứng có mạch cho khuôn 2:4:** tỉa bán cấu trúc, rồi đo tốc độ thật.
- **Vài lớp có giá trị kỳ dị rơi rất nhanh:** hạ rank riêng các lớp ấy.
- **Cần nhỏ đi năm lần trở lên, có dữ liệu và GPU:** chưng cất. Student 1,5 tỉ tham số nặng 3 GB ở fp16, và 0,8 GB nếu lượng tử thêm 4 bit.

Dùng chung hai cách thì hai sai số chồng lên nhau. Trên mạng đồ chơi 12 lớp của lab, 4 bit làm đầu ra lệch 16,2%, tỉa 50% làm lệch 33,7%, dùng cả hai thì lệch 36,8%. Con số này gần căn của tổng bình phương (37,4%) hơn là tổng (49,9%), như khi hai sai số gần độc lập. Đó là kết quả của riêng mạng đồ chơi này, mô hình thật không hứa điều đó. Nếu từng cách đã sát ngưỡng chấp nhận, hãy đo lại khi ghép.

:::far MoE cũng thưa, mà bớt phép tính thật
Trong MoE, mỗi token chỉ đi qua vài expert và bỏ qua hẳn những expert còn lại. Nhìn cả lớp thì đa số trọng số không làm việc cho token ấy, giống một mô hình rất thưa. Số phép nhân giảm thật, vì thứ bị bỏ là cả khối, đúng kiểu có cấu trúc. Nhưng khối nào bị bỏ thì đổi theo từng token, nên mọi expert vẫn phải nằm trong bộ nhớ. [MX4](lesson:moe-cost) tính khoản này. Lượng tử 4 bit thì ngược lại: nhẹ bộ nhớ mà số phép nhân đứng yên.
:::

## QZ3.8 | Perplexity đẹp có thể giấu một kỹ năng đã mất

Giả sử sau khi nén, 98% token thường tăng loss $0{,}01$ nat. Còn 2% token thuộc một kỹ năng hiếm, chẳng hạn viết một ngôn ngữ ít dữ liệu, tăng $0{,}80$ nat. Perplexity chung chỉ nhân lên $1{,}026$ lần. Báo cáo sẽ ghi "gần như không đổi". Riêng kỹ năng kia, perplexity gấp $2{,}23$ lần, và nó coi như hỏng.

Cách chữa là nhìn từng miền thay cho trung bình. Chốt trước các miền phải giữ, cho mỗi miền một mức tụt tối đa, rồi kết luận riêng từng miền. [SY1](lesson:sy-retention-evidence) sẽ dạy cách làm việc này cho chắc tay. Nén cũng là một dạng quên như ở [MR8](lesson:mr8), chỉ khác là không có nhiệm vụ mới nào được học để bù.

Hành vi an toàn cần một cột riêng. Từ chối một yêu cầu có hại là việc hiếm trong văn bản thường, nên perplexity gần như không nhìn thấy nó. Nếu tập hiệu chỉnh cũng không chứa câu nào loại này thì GPTQ, AWQ và Wanda không hề được dặn phải giữ nó. Sau này, ở [SA5](lesson:sa-finetune-safety), bạn sẽ gặp cùng nỗi lo khi mô hình bị fine-tune. Trước khi phát hành bản nén, hãy chạy lại đúng bộ kiểm tra an toàn đã dùng cho bản gốc.

[[37 code]]
.title QZ3 · Bỏ trọng số nào, và được lợi bao nhiêu thật
.prompt Tính tay bốn điểm Wanda và sai số đầu ra của hai cách tỉa trước. Rồi đoán hai con số: tỉa 50% rải rác trên trọng số 4 bit làm file nhỏ đi mấy lần, và ma trận $4\,096\times4\,096$ ở rank 3.072 nặng bao nhiêu phần trăm bản gốc?
.explain Rank 3.072 cho 150%: hạ rank mà nặng thêm. Hãy nhìn tiếp bảng bit của ma trận thưa, rồi dòng so độ lệch khi dùng một cách và khi dùng cả hai. Bảng GB cuối cùng chỉ là phép nhân số tham số với số bit, nên đúng cho mọi mô hình 7 tỉ. Các độ lệch thì đến từ một mạng đồ chơi 32 chiều.
[[/]]

[[38 conceptlab]]
% model=lowrank id=clab-qz-pruning
.lens Kéo rank xuống dần. Ở mỗi mức, đọc sai số còn lại rồi tự đếm số tham số của hai ma trận gầy, và tìm rank đầu tiên mà bạn thật sự tiết kiệm được.
[[/]]

[[39 summary]]
.items
- Trọng số nhỏ gắn với đầu vào lớn vẫn quan trọng. Wanda chấm bằng độ lớn nhân chuẩn của đầu vào.
- Tỉa rải rác phải lưu vị trí và thường không nhanh hơn. Tỉa có cấu trúc bớt phép nhân trên mọi máy nhưng thường mất nhiều chất lượng hơn.
- Hạ rank chỉ tiết kiệm khi rank nhỏ hơn nửa kích thước của ma trận vuông.
- Lượng tử hóa là lựa chọn đầu tiên khi thiếu bộ nhớ, chưng cất là lựa chọn khi phải nhỏ đi nhiều lần và có GPU để học.
- Sau khi nén, đo riêng kỹ năng hiếm và hành vi an toàn, vì perplexity trung bình che mất chúng.
[[/]]

[[40 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[41 quiz]]
.qs
Q: Ba trọng số $0{,}8$; $-0{,}4$; $0{,}1$ có chuẩn đầu vào $0{,}5$; $2$; $6$. Phải bỏ một. Wanda bỏ số nào?
A) Bỏ $0{,}1$, vì nó nhỏ nhất
B) Bỏ $-0{,}4$, vì nó mang dấu âm
*C) Bỏ $0{,}8$, vì điểm chỉ có $0{,}4$
D) Bỏ $0{,}1$, vì điểm chỉ có $0{,}6$
>A) Đây là tỉa theo độ lớn. Đầu vào của $0{,}1$ lớn tới 6, nên nó góp $0{,}6$ vào đầu ra, nhiều hơn số $0{,}8$.
>B) Dấu chỉ cho biết kéo lên hay kéo xuống. Wanda lấy trị tuyệt đối, và $-0{,}4$ có điểm $0{,}8$, cao nhất cả ba.
>D) Điểm $0{,}6$ tính đúng, nhưng chưa phải thấp nhất. Bạn nhân nốt $0{,}8$ với $0{,}5$ rồi so lại.
E: Điểm là $0{,}4$; $0{,}8$; $0{,}6$. Trọng số $0{,}8$ có điểm thấp nhất vì đầu vào của nó yếu. Dấu không quan trọng, chỉ độ lớn được tính.
S: QZ3.1

Q: Mô hình đang ở 8 bit. Bạn tỉa rải rác 50% và lưu một bit đánh dấu cho mỗi ô. Dung lượng còn bao nhiêu phần trăm?
*A) 62,5%
B) 50%
C) 56,25%
D) 75%
>B) Bạn mới bỏ một nửa giá trị. Máy còn phải biết ô nào trống, và tấm bản đồ ấy tốn thêm 1 bit cho mỗi ô.
>C) Đây là $9/16$, kết quả của fp16. Đề cho trọng số 8 bit, nên mẫu số là 8.
>D) Con số này là $6/8$, tức 2 bit đánh dấu mỗi ô. Chỉ cần 1 bit để nói có hay không.
E: Trung bình 4 bit giá trị cộng 1 bit đánh dấu là 5 trên 8 bit, tức 62,5%. Con số 56,25% là của fp16, còn 50% là quên tấm bản đồ vị trí.
S: QZ3.3

Q: Máy của bạn không có mạch cho ma trận thưa. Cách nào chắc chắn làm giảm số phép nhân?
A) Tỉa rải rác 50% trọng số nhỏ nhất
B) Lượng tử hóa trọng số xuống 4 bit
C) Tỉa rải rác rồi lượng tử hóa 4 bit
*D) Bỏ hẳn một phần tư số kênh của FFN
>A) Các số 0 nằm lẻ loi giữa ma trận. Máy nhân theo khối đặc nên vẫn nhân đủ, kể cả với số 0.
>B) Mỗi phép nhân có thể rẻ hơn, và mô hình nhẹ hơn thật. Nhưng ma trận vẫn đủ hàng đủ cột, số phép nhân y nguyên.
>C) Ghép hai cách làm file nhỏ hơn nữa, nhưng cả hai đều giữ nguyên kích thước ma trận, nên số phép nhân không đổi.
E: Ma trận còn lại nhỏ hơn và vẫn đặc. Với số 0 nằm rải rác, máy vẫn nhân đủ. Lượng tử hóa làm mỗi phép nhân nhẹ hơn trên phần cứng hỗ trợ, không bớt số phép.
S: QZ3.3

Q: Ma trận $1\,024\times1\,024$ được thay bằng tích hai ma trận rank 768. Số tham số thay đổi thế nào?
A) Còn 75% ban đầu
*B) Tăng thành 150%
C) Còn 37,5% ban đầu
D) Giữ nguyên như cũ
>A) Bạn lấy $768/1\,024$, tức mới đếm một ma trận gầy. Phải lưu cả hai, nên nhân đôi.
>C) Bạn chia đôi thay vì nhân đôi. Hai ma trận gầy, mỗi cái $1\,024\times768$, phải cộng lại.
>D) Số tham số chỉ bằng nhau ở rank 512, đúng một nửa kích thước. Rank 768 đã vượt qua mốc ấy.
E: Hai ma trận gầy có $2\times1\,024\times768$ tham số, gấp $1{,}5$ lần $1\,024^2$. Phải xuống dưới rank 512 mới bắt đầu tiết kiệm.
S: QZ3.5

Q: Sau khi nén, perplexity chung tăng 2,6%. Bạn cần biết khả năng viết tiếng Chăm còn không. Làm gì tiếp theo?
A) Phát hành, vì 2,6% là mức tăng rất nhỏ
B) Đo lại perplexity chung với nhiều văn bản hơn
*C) Đo riêng văn bản tiếng Chăm, có ngưỡng chốt trước
D) Tăng số bit của mọi lớp cho tới khi còn 1%
>A) 2,6% là trung bình. Trong ví dụ của bài, đúng con số ấy che một kỹ năng có perplexity gấp $2{,}23$ lần.
>B) Thêm văn bản chung chỉ làm con số trung bình chắc hơn. Tiếng Chăm vẫn chiếm một phần rất nhỏ trong đó.
>D) Con số 1% vẫn là trung bình, và một phần hiếm vẫn có thể hỏng bên trong nó. Bạn trả thêm bộ nhớ mà chưa có câu trả lời.
E: Trong ví dụ của bài, 2% token hiếm tăng $0{,}80$ nat mà trung bình chỉ nhúc nhích 2,6%. Muốn biết phần hiếm ra sao thì phải đo đúng phần ấy.
S: QZ3.8

Q: Bạn cần mô hình 14 GB chạy trong 1 GB, có dữ liệu và một cụm GPU rảnh. Kế hoạch nào khả thi nhất?
A) Lượng tử hóa xuống 4 bit rồi dừng ở đó
B) Tỉa rải rác 50% rồi lượng tử hóa 4 bit
C) Hạ mọi ma trận xuống một nửa số tham số
*D) Chưng cất sang 1,5 tỉ tham số rồi dùng 4 bit
>A) 4 bit đưa 14 GB về khoảng 3,72 GB, vẫn gần gấp bốn lần chỗ bạn có.
>B) Tỉa thêm một nửa rồi vẫn còn khoảng 2,84 GB, vì ngoài giá trị còn phải lưu bản đồ vị trí và thang chia.
>C) Một nửa số tham số ở fp16 là 7 GB. Một mình cách này còn xa mốc 1 GB.
E: 4 bit còn 3,72 GB, thêm tỉa còn khoảng 2,84 GB, hạ rank còn 7 GB. Chỉ student 1,5 tỉ ở 4 bit, khoảng 0,8 GB, là vừa.
S: QZ3.7
[[/]]
