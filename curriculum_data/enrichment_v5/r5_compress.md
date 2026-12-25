# qz-quantization
## Mô hình 14 GB, card 8 GB
Bạn có một mô hình 7 tỉ tham số và một card đồ họa 8 GB. Theo cách tính nhẩm ở [S1](lesson:sys-accounting), mỗi tham số fp16 nặng 2 byte, nên riêng trọng số đã là 14 GB. Không vừa.

Cách thẳng nhất là ghi mỗi trọng số bằng ít bit hơn. Ở 8 bit còn 7 GB, ở 4 bit còn 3,5 GB. Con số cuối vừa thoải mái, vẫn dư chỗ cho KV cache ở [S2](lesson:sys-inference). Việc đổi một số thực sang một mã ngắn như vậy gọi là **lượng tử hóa** (quantization).

Nhưng 4 bit chỉ có 16 mã khác nhau. Ở [S3](lesson:sys-precision) bạn đã thấy bf16 nuốt mất một phép cộng nhỏ, mà bf16 còn có hơn sáu mươi nghìn mã. Làm sao 16 mã chứa nổi một mô hình ngôn ngữ, và khi nào thì không chứa nổi nữa?

## Cây thước mười lăm vạch
Lấy sáu trọng số: 0,70; −0,33; 0,18; −0,06; 0,56; 0,22. Hãy tưởng tượng một cây thước có vạch cách đều nhau, vạch giữa là 0. Mỗi trọng số phải nhảy về vạch gần nhất, và ta chỉ lưu số thứ tự của vạch.

Khoảng cách giữa hai vạch gọi là **thang chia** (scale), ký hiệu Δ. Với 4 bit, ta dùng các số nguyên từ −7 tới 7, bỏ một mã để hai bên cân nhau. Muốn vạch ngoài cùng chạm đúng trọng số lớn nhất thì Δ = 0,70/7 = 0,1.

$$q=\operatorname{clip}\!\big(\operatorname{round}(w/\Delta),\,-7,\,7\big),\qquad \widehat w=\Delta\,q$$

Phép clip, tức cắt ngọn, bắt mọi thứ vượt quá vạch cuối phải đứng ở vạch cuối. Thay số: sáu mã là 7, −3, 2, −1, 6, 2. Nhân lại với 0,1 ta đọc được 0,7; −0,3; 0,2; −0,1; 0,6; 0,2. Sáu trọng số giờ là sáu số nguyên ngắn, cộng một số Δ dùng chung.

Cây thước này khác fp16 ở một điểm. Số dấu phẩy động có vạch dày quanh 0 và thưa dần ra xa. Ở đây các vạch cách đều, nên gọi là lượng tử hóa đều.

## Sai số trung bình là Δ²/12
Sai số của sáu trọng số là 0; −0,03; −0,02; 0,04; −0,04; 0,02. Bình phương rồi lấy trung bình được 0,000817.

Có thể đoán trước con số này. Một trọng số rơi ngẫu nhiên giữa hai vạch thì cách vạch gần nhất tối đa Δ/2, và mọi khoảng cách trong đoạn đó đều dễ xảy ra như nhau. Trung bình của bình phương khi sai số e trải đều là:

$$\frac1\Delta\int_{-\Delta/2}^{\Delta/2}e^2\,de=\frac{\Delta^2}{12}$$

Với Δ = 0,1 ta được 0,000833, sát với 0,000817 vừa tính tay. Lab thử thêm 100.000 trọng số ngẫu nhiên và ra đúng tỉ lệ 1/12.

Công thức cho một quy tắc nhẩm: bớt một bit thì Δ tăng khoảng gấp đôi, sai số bình phương tăng khoảng bốn lần.

## Một con số kéo giãn cả cây thước
Giờ đổi trọng số đầu tiên từ 0,70 thành 2,80, giữ nguyên năm số kia. Vạch cuối phải với tới 2,80 nên Δ thành 0,4. Năm trọng số còn lại chỉ rơi vào ba vạch −1, 0, 1. Sai số bình phương trung bình là 0,01648, gấp 20 lần lúc trước, dù năm trọng số ấy không hề đổi.

Có hai cách chữa, và chúng trả giá khác nhau.

**Cắt ngọn.** Giữ Δ = 0,1 và để số 2,80 bị ép xuống 0,70. Riêng nó mất 2,1² = 4,41. Bù lại, mỗi trọng số thường lời (0,16 − 0,01)/12 = 0,0125. Vậy phải có khoảng 353 trọng số thường mới gỡ được một lần cắt. Nhóm sáu số thì đừng cắt, nhóm vài nghìn số thì nên.

**Chia nhỏ cây thước.** Cho mỗi kênh, tức mỗi hàng của ma trận trọng số, một Δ riêng. Tách ví dụ thành hai kênh ba số, kênh không có ngoại lai dùng Δ = 0,08 và tổng sai số của nó rơi từ 0,0616 xuống 0,0008. Nhóm càng nhỏ, ngoại lai càng hại ít người, nhưng phải lưu càng nhiều Δ. Nhóm 64 trọng số với Δ ghi bằng 16 bit tốn thêm 0,25 bit mỗi tham số, và mô hình 7 tỉ nặng 3,72 GB chứ không còn 3,5.

## Vì sao activation khó hơn
Trọng số nằm yên. Bạn có cả ngày để ngắm chúng rồi chọn Δ. **Activation**, tức các con số chảy giữa các lớp, thì đổi theo từng câu, nên Δ phải tính ngay lúc chạy hoặc đoán trước từ vài trăm câu mẫu. Nếu câu thật có giá trị lớn hơn mọi câu mẫu, nó bị cắt.

Activation còn hay lệch về một phía. Giả sử chúng nằm trong [−0,4; 5,6]. Thước đối xứng phải với từ −5,6 tới 5,6, nên Δ = 0,8 và chỉ dùng 8 trong 16 mã. Thước **bất đối xứng** thì trượt cho vừa đoạn thật: Δ = 6/15 = 0,4, và ghi nhớ thêm **điểm không** (zero-point) z, là mã ứng với số 0.

$$q=\operatorname{round}(x/\Delta)+z,\qquad \widehat x=\Delta\,(q-z)$$

Ở đây z = 1, cả 16 mã đều có việc, và sai số trung bình giảm từ 0,0533 xuống 0,0133. Số 0 đọc lại vẫn đúng bằng 0, điều cần cho padding. Đổi lại, phép nhân ma trận có thêm các số hạng chứa z. Vì thế nhiều hệ thống dùng thước đối xứng cho trọng số và bất đối xứng cho activation. [Jacob và cộng sự](https://arxiv.org/abs/1712.05877) trình bày cách chạy cả mạng chỉ bằng số nguyên theo lối này.

## Sai số đi qua mười hai lớp
Mỗi lớp làm tròn một chút. Mười hai lớp thì lệch bao nhiêu? Lab dựng một mạng đồ chơi 16 chiều có đường residual và RMSNorm, rồi đo độ lệch tương đối của dòng residual.

- 8 bit: sau lớp đầu lệch 0,34%, sau 12 lớp lệch 0,92%.
- 4 bit: 5,73% rồi 15,24%.
- 3 bit: 13,73% rồi 36,65%.

Độ lệch có tăng nhưng không tăng gấp 12. Các sai số không cùng hướng nên bù nhau một phần, giống tổng của nhiều nhiễu độc lập ở [PB2](lesson:pb-moments). Đường residual ở [F5](lesson:g1-backprop) cũng giúp, vì phần tín hiệu đi thẳng không bị nhân lại với trọng số đã làm tròn. Còn phép chuẩn hóa ở [NM1](lesson:nm-statistics) xóa phần sai số chỉ làm vector dài ra: nhân h với 1,05 thì đầu ra của RMSNorm giữ nguyên. Sai số về hướng thì nó không chữa được.

## Cái gì hỏng trước
Cùng 4 bit, cùng 4.096 trọng số, lab so hai hình dạng. Với phân phối hình chuông, số lớn nhất gấp 3,6 lần độ lệch chuẩn và sai số bằng 2,2% phương sai. Với phân phối đuôi dài, số lớn nhất gấp 12 lần và sai số lên 9,3%. Vì vậy lớp nào có vài giá trị rất lớn sẽ hỏng trước.

Hai chỗ nữa đáng để ý. Bảng embedding được tra từng hàng ([EM1](lesson:em-lookup)), nên sai số của một hàng đi thẳng vào mô hình mà không được trung bình với hàng khác, và token hiếm chỉ có đúng hàng ấy. Lớp cuối thì đẩy sai số thẳng vào logit, phía sau không còn lớp nào sửa. Vì thế người ta thường giữ hai lớp này ở 8 hoặc 16 bit.

Vạch cách đều có phải là cách đặt tốt nhất không? Nếu được đặt 16 vạch ở bất cứ đâu để tổng bình phương khoảng cách nhỏ nhất, bạn đang giải đúng bài toán K-means một chiều ở [CL1](lesson:cl-kmeans). NF4 của QLoRA cũng đi theo ý vạch không đều. Cái giá là phần cứng không còn cộng nhân thẳng trên mã được nữa.

## Token đầu bảng giữ nguyên, mô hình đã đổi
Cách kiểm tra dễ nghĩ tới nhất là xem bản nén có chọn cùng token với bản gốc không. Phép thử ấy quá dễ dãi. Giả sử bản gốc cho ba token xác suất 0,70; 0,20; 0,10 và bản nén cho 0,60; 0,25; 0,15. Token đầu bảng không đổi, độ chính xác không đổi, nhưng KL từ bản gốc sang bản nén là 0,0227 nat. Khi mô hình viết 500 token và lấy mẫu ở từng bước, những lệch nhỏ như vậy gom lại.

Nên đo hai thứ. **Perplexity** trên văn bản giữ riêng, đếm đúng như [LM2](lesson:lm-likelihood-eval): cho biết bản nén đoán chữ thật kém đi bao nhiêu. **KL so với bản gốc** như ở [bài 4](lesson:kl): cho biết hành vi đã lệch bao nhiêu, kể cả ở chỗ bản gốc vốn sai. Bản gốc ở đây giống một teacher, và bản nén là student được sinh ra mà chưa học ngày nào.

S3 có một chặn dùng lại được ngay: nếu không logit nào lệch quá δ thì không log-xác suất nào lệch quá 2δ. KL là trung bình của các độ lệch ấy, nên cũng không vượt quá 2δ. Đo được δ ở lớp cuối là bạn có một trần cho KL.

Theo [bài tổng quan của Nagel và cộng sự](https://arxiv.org/abs/2106.08295), với đa số mạng, làm tròn sau khi huấn luyện là đủ để về 8 bit mà gần như giữ được độ chính xác. Xuống thấp hơn thì làm tròn từng số về vạch gần nhất bắt đầu không đủ. [QZ2](lesson:qz-calibration-qat) cho thấy có khi phải cố ý làm tròn "sai".

# qz-calibration-qat
## Làm tròn sai để ra kết quả đúng hơn
Một nơ-ron có hai trọng số 1,4 và 2,4, và ta buộc phải ghi chúng bằng số nguyên. Ai cũng sẽ chọn 1 và 2. Bây giờ cho nó hai mẫu đầu vào: mẫu thứ nhất là (1; 1), mẫu thứ hai là (2; 1).

Đầu ra thật là 1,4 + 2,4 = 3,8 và 2,8 + 2,4 = 5,2. Bản làm tròn (1; 2) cho 3 và 4. Sai 0,8 và 1,2, tổng bình phương 2,08.

Thử làm tròn 2,4 **lên** 3, xa hơn vạch gần nhất. Bản (1; 3) cho 4 và 5. Sai 0,2 và 0,2, tổng bình phương 0,08. Nhỏ hơn 26 lần, dù trọng số thứ hai giờ sai nhiều hơn trước.

Lý do nhìn thấy được: trọng số đầu bị hụt 0,4, trọng số sau được dư 0,6, và hai đầu vào thường cùng dương nên hai sai số bù nhau. [QZ1](lesson:qz-quantization) nhìn từng trọng số một. Người dùng mô hình thì chỉ thấy đầu ra.

## Đổi thước đo, từ trọng số sang đầu ra
Gọi W là trọng số của một lớp, X là các đầu vào thật xếp thành cột. Thay vì làm nhỏ khoảng cách giữa W và Ŵ, ta làm nhỏ khoảng cách giữa hai đầu ra. Với một hàng trọng số, đặt d = w − ŵ, sai số thành một dạng bậc hai:

$$\|WX-\widehat WX\|^2,\qquad \text{mỗi hàng: } d^\top H\,d\ \text{ với } H=XX^\top$$

Trong ví dụ, H có đường chéo 5 và 2, hai ô còn lại là 3. Với d = (0,4; 0,4) ta được 0,16 × (5 + 3 + 3 + 2) = 2,08, khớp với phép tính trực tiếp.

Đây chính là độ cong ở [CA2](lesson:ca-curvature): số hạng bậc hai của loss khi ta nhích trọng số đi một đoạn d, chỉ khác một hệ số hằng. Đường chéo cho biết sai một mình trọng số ấy thì đau bao nhiêu. Ô ngoài đường chéo cho biết hai sai số có bù được nhau không. Nếu các ô ấy đều bằng 0, tức các đầu vào không liên quan nhau, thì chẳng có gì để bù và làm tròn gần nhất đã là tốt nhất. Trong mô hình ngôn ngữ, chuyện ấy hiếm.

Vì H cần X, ta phải có dữ liệu. Một nhúm câu để tính H gọi là **tập hiệu chỉnh** (calibration set). Không cần nhãn, cũng chưa cần gradient.

## GPTQ: sai chỗ này thì bù chỗ kia
Với hai trọng số, ta thử cả bốn cách. Với bốn nghìn trọng số thì không thử hết được. GPTQ đi lần lượt từng cột: làm tròn một cột, xem nó sai bao nhiêu, rồi chỉnh các cột chưa làm tròn để bù.

Làm lại ví dụ theo cách ấy. Làm tròn 1,4 thành 1, hụt 0,4. Trọng số thứ hai nên dịch bao nhiêu để che phần hụt? Đây là bài toán least squares một ẩn ở [LA2](lesson:la-projection): chiếu phần sai 0,4·x₁ lên hướng x₂.

$$\Delta w_2=0{,}4\cdot\frac{x_1\cdot x_2}{x_2\cdot x_2}=0{,}4\cdot\frac32=0{,}6$$

Trọng số thứ hai thành 2,4 + 0,6 = 3,0, làm tròn ra 3. Ở ví dụ này GPTQ tới đúng đáp án tốt nhất mà không phải thử bốn cách. Với nhiều cột, các hệ số chiếu này đọc ra từ ma trận nghịch đảo của H, tính một lần dùng cho mọi hàng.

Lab thử trên một lớp đồ chơi 8 trọng số, 3 bit, 64 mẫu hiệu chỉnh, rồi đo trên 2.000 mẫu mới. Làm tròn gần nhất sai 0,1606, GPTQ sai 0,0596, và chỉ có 2 trong 8 trọng số được làm tròn khác đi. Nhưng khi hiệu chỉnh bằng dữ liệu của một miền khác, GPTQ sai 0,4451, tệ hơn cả làm tròn thẳng. Nó đã học cách bù trừ cho những đầu vào không bao giờ tới.

Trong [bài báo GPTQ](https://arxiv.org/abs/2210.17323), các tác giả dùng 128 đoạn văn bản, mỗi đoạn 2.048 token, và nén mô hình 175 tỉ tham số xuống 3 hoặc 4 bit trong khoảng bốn giờ GPU.

## AWQ: kênh nào gặp đầu vào lớn thì được nương tay
AWQ xuất phát từ một quan sát đơn giản hơn. Sai số ở đầu ra bằng sai số trọng số nhân với đầu vào. Vậy một kênh có activation lớn gấp 8 thì cùng một lỗi làm tròn đau gấp 8.

Lấy trọng số 0,26, nấc 0,1, đầu vào cỡ 8. Làm tròn thành 0,3, sai 0,04, đầu ra lệch 0,32. Giờ nhân trọng số với 2 trước khi làm tròn và chia đầu vào cho 2 để bù: 0,52 thành 0,5, đọc lại là 0,25. Sai còn 0,01, đầu ra lệch 0,08. Nhìn từ trọng số ấy, cây thước vừa mịn gấp đôi.

Vậy cứ nhân thật lớn? Trong một nhóm dùng chung thang chia, trọng số được phóng to sẽ kéo giãn cây thước của cả nhóm, đúng chuyện ngoại lai ở QZ1. Lab lấy nhóm 64 trọng số, một kênh có đầu vào gấp 8. Sai số đầu ra là 0,105 khi không co giãn, 0,097 khi nhân 2, rồi tăng lên 0,296 khi nhân 4. [Bài báo AWQ](https://arxiv.org/abs/2306.00978) gặp cùng hình dạng trên OPT-6.7B: perplexity tốt nhất ở mức nhân 2, và kém đi ở mức 4. Vì vậy họ dò hệ số cho từng lớp, dựa trên độ lớn trung bình của activation.

GPTQ dùng cả H, kể cả các ô ngoài đường chéo. AWQ gần như chỉ hỏi mỗi kênh mạnh cỡ nào. Nó biết ít hơn, nên cũng ít cơ hội học thuộc tập hiệu chỉnh hơn.

## QAT: cho mô hình tập quen với cây thước
Hai cách trên sửa một mô hình đã học xong. Nếu có GPU và dữ liệu, bạn có thể đặt phép làm tròn vào ngay trong lúc học, gọi là **QAT** (quantization-aware training). Lượt đi dùng trọng số đã làm tròn, nên loss đo đúng thứ sẽ đem đi dùng.

Lượt về thì gặp rắc rối. Hàm làm tròn là một cầu thang: trên mỗi bậc, nhích w một chút thì kết quả đứng yên, đạo hàm bằng 0. Theo quy tắc ở [BP1](lesson:bp-graph), độ nhạy gửi về bằng đạo hàm cục bộ nhân với độ nhạy nhận được, nên trọng số nhận toàn số 0.

**Straight-through estimator** nói dối đúng một chỗ: lượt về coi như phép làm tròn có đạo hàm bằng 1. Bạn đã gặp nó ở [F3](lesson:g1-grad), cùng lời cảnh báo rằng ước lượng này bị lệch. Thử với w = 0,34, nấc 0,1, đầu vào 2, đích 1. Làm tròn thành 0,3, loss là (0,6 − 1)² = 0,16. Gradient thật bằng 0. Straight-through cho −1,6. Đi một bước với learning rate 0,01, w thành 0,356, làm tròn ra 0,4, loss còn 0,04.

Nếu xuất phát từ 0,31 thì sau một bước w là 0,326, vẫn làm tròn ra 0,3. Trọng số phải gom vài bước mới nhảy được một nấc. Vì vậy QAT luôn giữ một bản trọng số nhiều bit ở phía sau, cùng lý do với bản sao fp32 ở S3.

## Thầy là chính nó, trước khi bị nén
QAT cần một loss. Dùng lại nhãn cũ thì được, nhưng ta có thứ tốt hơn: bản fp16 vẫn còn đó và trả lời được mọi câu hỏi. Cho nó làm teacher, bản lượng tử làm student, loss là KL giữa hai phân phối như ở [KD1](lesson:kd-distributions). Teacher và student cùng tokenizer, cùng kiến trúc, nên không có rắc rối nào về ghép token.

[LLM-QAT](https://arxiv.org/abs/2305.17888) làm theo hướng này và để chính mô hình gốc tự viết ra văn bản huấn luyện, nên không cần tới dữ liệu ban đầu.

Có một câu hỏi còn mở mà khóa học này hợp để đặt ra. Văn bản do bản gốc viết là trạng thái của teacher. Bản 4 bit khi tự viết sẽ có lúc rẽ sang chỗ khác, và [OD2](lesson:od-state-coverage) đã chỉ ra rằng student học tốt nhất ở nơi chính nó hay đi tới. Vậy cho bản lượng tử tự viết rồi để bản fp16 chấm từng token thì lợi thêm bao nhiêu? Bạn thử được với một mô hình nhỏ.

Đừng lẫn QAT với QLoRA ở [SF4](lesson:sft-adapters). QLoRA đóng băng trọng số gốc ở 4 bit rồi học một adapter nhỏ bên cạnh. Mục đích của nó là fine-tune cho đỡ bộ nhớ. Adapter có thể tình cờ bù được một phần lỗi làm tròn, nhưng khi gộp adapter vào trọng số gốc, bạn lại phải làm tròn thêm lần nữa.

## Bạn có gì trong tay thì dùng cách ấy
- **Không có dữ liệu, cần xong ngay.** Làm tròn gần nhất theo từng nhóm. Ở 8 bit thường đủ, ở 4 bit nên đo kỹ.
- **Vài trăm đoạn văn bản và vài phút tới vài giờ GPU.** GPTQ hoặc AWQ. Tập hiệu chỉnh phải giống việc thật: mô hình viết mã thì hiệu chỉnh bằng mã.
- **Có dữ liệu, có GPU, cần 4 bit cho cả activation hoặc thấp hơn 4 bit.** QAT, với bản gốc làm teacher.
- **Muốn dạy thêm kỹ năng mà thiếu bộ nhớ.** QLoRA, rồi đo lại sau khi gộp.

Trong lab, QAT đạt sai số 0,0754 trên 64 mẫu hiệu chỉnh, thấp nhất bảng, nhưng 0,0956 trên mẫu mới, thua GPTQ. Đó là học thuộc, đúng nghĩa ở [B3](lesson:b-general). Càng nhiều tự do thì càng cần nhiều dữ liệu, nên hãy luôn giữ riêng một phần để kiểm tra.

Bài này giữ nguyên số trọng số và bớt bit của mỗi số. [QZ3](lesson:qz-pruning) hỏi ngược lại: có cần chừng ấy trọng số không?

# qz-pruning
## Bốn trọng số, phải bỏ hai
Một nơ-ron có bốn trọng số: 0,9; −0,5; 0,3; 0,1. Bạn được giữ lại hai. Bỏ một trọng số nghĩa là gán nó bằng 0, và việc này gọi là **tỉa** (pruning). Phản xạ tự nhiên là bỏ hai số nhỏ nhất, 0,3 và 0,1. Đó là tỉa theo độ lớn, và nó hợp lý khi bạn chưa biết gì về đầu vào.

Giờ cho bạn biết thêm: trên một tập câu mẫu, bốn đầu vào có độ lớn (chuẩn) lần lượt là 0,2; 1; 2; 8. Trọng số 0,9 gắn với một đầu vào gần như im lặng. Trọng số 0,1 gắn với đầu vào ồn ào nhất.

**Wanda** chấm mỗi trọng số bằng tích của hai thứ:

$$\text{điểm}_j=|w_j|\cdot\|x_j\|$$

Bốn điểm là 0,18; 0,5; 0,6; 0,8. Thứ tự đảo ngược hoàn toàn: phải bỏ 0,9 và −0,5. Kiểm tra bằng sai số ở đầu ra, với bốn đầu vào vuông góc nhau: tỉa theo độ lớn mất 0,36 + 0,64 = 1,00, tỉa theo Wanda mất 0,0324 + 0,25 = 0,2824. Kém nhau 3,5 lần.

Đây là bài học của [QZ2](lesson:qz-calibration-qat) mặc áo khác: thứ cần giữ là đầu ra của lớp trên dữ liệu thật. AWQ dùng độ lớn activation để biết nên nương tay với kênh nào. Wanda dùng cùng thông tin ấy để biết nên bỏ trọng số nào.

## Bỏ rồi thì để người khác làm thay
Wanda bỏ xong là thôi. SparseGPT đi thêm một bước, giống GPTQ: bỏ một trọng số rồi chỉnh những trọng số còn lại để bù. Dùng lại đúng nơ-ron của QZ2, trọng số 1,4 và 2,4, đầu vào (1; 2) và (1; 1). Bỏ hẳn 1,4 và để yên số kia, sai số bình phương là 9,8. Dồn thêm 1,4 × 3/2 = 2,1 sang trọng số thứ hai, thành 4,5, sai số còn 0,98.

Giảm được mười lần vì hai đầu vào gần cùng hướng. Nếu chúng vuông góc như ở mục trước thì chẳng ai làm thay ai được, và phép chiếu cho ra 0. [Bài báo SparseGPT](https://arxiv.org/abs/2301.00774) báo cáo tỉa được ít nhất 50% trọng số của các mô hình họ GPT trong một lượt, không huấn luyện lại, và mất ít độ chính xác.

## Thưa một nửa, sao chẳng nhanh hơn?
Tỉa rải rác 50% thì mô hình phải nhẹ một nửa và nhanh gấp đôi, đúng không? Hiểu như vậy rất tự nhiên, và cả hai vế đều sai.

Về bộ nhớ, ta phải ghi thêm ô nào còn, ô nào trống. Rẻ nhất là một bit đánh dấu cho mỗi ô. Ở fp16, mỗi trọng số tốn trung bình 8 + 1 = 9 bit, tức nhỏ đi 1,78 lần. Ở 4 bit thì tốn 2 + 1 = 3 bit, chỉ nhỏ đi 1,33 lần. Trọng số càng ít bit, tấm bản đồ càng chiếm phần lớn.

Về tốc độ, GPU nhân ma trận theo từng khối đặc. Gặp một số 0 nằm lẻ loi, nó vẫn nhân. Vì vậy người ta tỉa theo khuôn để phần cứng đỡ khổ:

- **Bán cấu trúc**, ví dụ 2:4: cứ bốn trọng số liền nhau thì bỏ hai. Một số GPU có mạch riêng cho khuôn này.
- **Có cấu trúc**: bỏ hẳn một head, một kênh của FFN hay cả một lớp. Ma trận còn lại nhỏ hơn và vẫn đặc, nên máy nào cũng chạy nhanh hơn. Bỏ một nửa kênh giữa của một FFN 4.096 × 16.384 thì từ 134,2 triệu tham số còn 67,1 triệu.

Đổi lại, tỉa có cấu trúc buộc bạn bỏ cả bó, trong đó có những trọng số đang làm việc tốt. Cùng số tham số bị bỏ, nó thường làm chất lượng giảm nhiều hơn và hay cần huấn luyện lại. [Han và cộng sự](https://arxiv.org/abs/1506.02626) đã dùng công thức ba bước học, tỉa, học lại, và giảm số tham số của AlexNet khoảng 9 lần mà không mất độ chính xác trên ImageNet.

## Nếu chỉ cần chừng ấy, sao không học nhỏ từ đầu?
Câu hỏi này dẫn tới **giả thuyết vé số**. Frankle và Carbin nhận thấy: lấy mạng đã tỉa rồi khởi tạo lại ngẫu nhiên thì nó học kém. Nhưng trả các trọng số còn lại về đúng giá trị *ban đầu* của chúng thì mạng nhỏ học tốt ngang mạng lớn. Như thể mạng lớn là một xấp vé số, và trong đó có sẵn một tấm vé khởi đầu may mắn.

Thí nghiệm của họ làm trên các mạng nhỏ với MNIST và CIFAR-10. Muốn tìm ra tấm vé, bạn vẫn phải huấn luyện mạng lớn trước. Vì vậy hãy xem đây là một gợi ý về lý do mạng to dễ học, chưa phải cách tiết kiệm tiền.

## Hạ rank: giữ hướng mạnh, bỏ hướng yếu
Tỉa bỏ từng ô. Hạ rank bỏ cả **hướng**. Theo [LA3](lesson:la-spectrum), giữ k giá trị kỳ dị lớn nhất là cách gần nhất để thay một ma trận bằng ma trận hạng k, và sai số bình phương bằng tổng bình phương những giá trị bị bỏ.

Ma trận 4 × 4 có giá trị kỳ dị 4, 2, 1, 1. Giữ hai hướng đầu, sai số bình phương là 1 + 1 = 2, tức vẫn giữ 90,9% tổng bình phương. Nghe rất hời. Nhưng hai ma trận gầy 4 × 2 và 2 × 4 có 8 + 8 = 16 tham số, bằng đúng ma trận gốc. Chưa tiết kiệm được gì.

Với ma trận 4.096 × 4.096, phải xuống dưới rank 2.048 mới bắt đầu lời, và rank 512 thì còn 25%. Cắt sâu có mất nhiều hay không tùy giá trị kỳ dị của lớp ấy giảm nhanh tới đâu, nên hãy vẽ chúng ra trước khi quyết định. LoRA ở [SF4](lesson:sft-adapters) tránh được chuyện này vì nó chỉ đòi *phần thay đổi* có hạng thấp, còn trọng số gốc thì giữ nguyên.

## Chưng cất: dạy một mô hình nhỏ thay cho việc gọt mô hình lớn
Ba cách trên bắt đầu từ trọng số có sẵn. Chưng cất bắt đầu từ hành vi: chọn một student nhỏ rồi cho nó học phân phối của mô hình lớn, như ở [KD1](lesson:kd-distributions). Bạn tự do chọn kích thước và kiến trúc. Cái giá là cần dữ liệu và nhiều giờ GPU nhất trong bốn cách.

Student nhỏ cũng có trần. [KD5](lesson:kd-capacity) cho thấy một student không đủ sức vẽ hình của teacher thì thêm bao nhiêu dữ liệu, loss vẫn dừng ở một cái sàn. Trong thực tế hai hướng hay gặp nhau: tỉa có cấu trúc để có một student khởi đầu tốt, rồi chưng cất để lấy lại phần đã mất.

## Bảng quyết định cho mô hình 14 GB
Hỏi theo thứ tự: thiếu bộ nhớ hay thiếu tốc độ, phần cứng chạy được gì, có dữ liệu và GPU để học lại không.

- **Thiếu bộ nhớ, không học lại được:** lượng tử 4 bit trước tiên, còn 3,72 GB. Đây là lựa chọn mặc định.
- **Cần ít phép tính hơn trên phần cứng bất kỳ:** tỉa có cấu trúc. Bỏ một phần tư số lớp thì còn 10,5 GB và bớt một phần tư phép nhân. Nên học lại một chút.
- **Phần cứng có mạch cho khuôn 2:4:** tỉa bán cấu trúc, rồi đo tốc độ thật.
- **Vài lớp có giá trị kỳ dị rơi rất nhanh:** hạ rank riêng các lớp ấy.
- **Cần nhỏ đi năm lần trở lên, có dữ liệu và GPU:** chưng cất. Student 1,5 tỉ tham số nặng 3 GB ở fp16, và 0,8 GB nếu lượng tử thêm 4 bit.

Dùng chung hai cách thì hai sai số chồng lên nhau. Trên mạng đồ chơi 12 lớp của lab, 4 bit làm đầu ra lệch 16,2%, tỉa 50% làm lệch 33,7%, dùng cả hai thì lệch 36,8%. Con số này gần căn của tổng bình phương (37,4%) hơn là tổng (49,9%), vì hai sai số ở đây gần như độc lập. Mô hình thật không hứa điều đó. Nếu từng cách vừa sát ngưỡng chấp nhận, hãy đo lại khi ghép.

## Perplexity đẹp có thể giấu một kỹ năng đã mất
Giả sử sau khi nén, 98% token thường tăng loss 0,01 nat. Còn 2% token thuộc một kỹ năng hiếm, chẳng hạn viết một ngôn ngữ ít dữ liệu, tăng 0,80 nat. Perplexity chung chỉ nhân lên 1,026 lần. Báo cáo sẽ ghi "gần như không đổi". Riêng kỹ năng kia, perplexity gấp 2,23 lần, và nó coi như hỏng.

Trung bình bị che theo đúng cách ở [SY1](lesson:sy-retention-evidence). Nên làm như ở đó: chốt trước các miền phải giữ, cho mỗi miền một mức tụt tối đa, rồi kết luận từng miền. Nén cũng là một dạng quên ở [MR8](lesson:mr8), chỉ khác là không có nhiệm vụ mới nào được học để bù.

Hành vi an toàn cần một cột riêng. Từ chối một yêu cầu có hại là việc hiếm trong văn bản thường, nên perplexity gần như không nhìn thấy nó. Tập hiệu chỉnh cũng thường không chứa câu nào loại này, tức là GPTQ, AWQ và Wanda không được dặn phải giữ nó. SA5 quay lại chuyện hành vi an toàn thay đổi khi mô hình bị sửa. Trước khi phát hành bản nén, hãy chạy lại đúng bộ kiểm tra an toàn đã dùng cho bản gốc.
