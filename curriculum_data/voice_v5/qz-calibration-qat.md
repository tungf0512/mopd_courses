@lesson qz-calibration-qat | QZ2 | Lượng Tử Hóa Có Dữ Liệu: GPTQ, AWQ Và QAT
@sig meaning.h3.p.p.p.p.anim.h3.p.formula.p.p.p.h3.p.p.formula.p.p.p.h3.p.p.p.p.h3.p.p.p.p.anim.h3.p.p.p.p.h3.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Lượng tử hóa có dữ liệu: GPTQ, AWQ và QAT
@short
Lượng tử hóa có dữ liệu: GPTQ, AWQ, QAT
@lede
Trọng số $2{,}4$ được làm tròn thành 3 thay vì 2, và sai số ở đầu ra của lớp nhỏ đi 26 lần. Bài này giải thích vì sao, và làm sao tìm ra những lần làm tròn “sai” như thế.
@studio
- Giải thích bằng lời, không dùng ma trận, vì sao làm tròn $2{,}4$ lên 3 lại tốt khi $1{,}4$ đã bị làm tròn xuống 1.
- Đổi hai mẫu thành $(1;\,1)$ và $(1;\,-1)$. Tính lại $H$ và sai số đầu ra của $(1;\,2)$ và $(1;\,3)$. GPTQ còn giúp được gì không?
- Nhóm bạn có mô hình 8 tỉ tham số chuyên viết mã, một GPU và 200 file mã nội bộ. Hãy chọn cách nén, tập hiệu chỉnh, tập kiểm tra và con số sẽ khiến bạn đổi sang QAT.
@body

[[0 meaning]]
.why QZ1 làm tròn từng trọng số mà không cần biết mô hình sẽ đọc gì. Có thêm một nhúm dữ liệu thật, ta làm được tốt hơn nhiều với cùng số bit. Ba cách phổ biến nhất, GPTQ, AWQ và QAT, đều bắt đầu từ một câu hỏi: đầu ra của lớp lệch bao nhiêu?
.learn
- Tính sai số đầu ra $d^\top Hd$ và giải thích vì sao hai lỗi làm tròn có thể bù nhau.
- Làm tay một bước GPTQ, một lần co giãn AWQ và một bước straight-through.
- Chọn giữa làm tròn thẳng, GPTQ, AWQ, QAT và QLoRA theo dữ liệu và GPU đang có.
.pre QZ1 về thang chia, LA2 về least squares, CA2 về Hessian, BP1 về backprop.
.next QZ3 dùng lại ma trận $H$ và độ lớn activation để chọn trọng số nên bỏ.
[[/]]

## QZ2.1 | Làm tròn sai để ra kết quả đúng hơn

Một nơ-ron có hai trọng số $1{,}4$ và $2{,}4$, và ta buộc phải ghi chúng bằng số nguyên. Ai cũng sẽ chọn 1 và 2. Bây giờ cho nó hai mẫu đầu vào: mẫu thứ nhất là $(1;\,1)$, mẫu thứ hai là $(2;\,1)$.

Đầu ra thật là $1{,}4+2{,}4=3{,}8$ và $2{,}8+2{,}4=5{,}2$. Bản làm tròn $(1;\,2)$ cho 3 và 4. Sai $0{,}8$ và $1{,}2$, tổng bình phương $2{,}08$.

Thử làm tròn $2{,}4$ **lên** 3, xa hơn vạch gần nhất. Bản $(1;\,3)$ cho 4 và 5. Sai $0{,}2$ và $0{,}2$, tổng bình phương $0{,}08$. Nhỏ hơn 26 lần, dù trọng số thứ hai giờ sai nhiều hơn trước.

Lý do nhìn thấy được: trọng số đầu bị hụt $0{,}4$, trọng số sau được dư $0{,}6$, và hai đầu vào ở đây cùng dương nên hai sai số bù nhau. [QZ1](lesson:qz-quantization) nhìn từng trọng số một. Người dùng mô hình thì chỉ thấy đầu ra.

:::slow Khi hai đầu vào luôn bằng nhau
Cho hai trọng số $0{,}4$ và $0{,}4$, và mọi mẫu đều là $(1;\,1)$. Đầu ra chỉ là tổng, bằng $0{,}8$. Làm tròn gần nhất được $0$ và $0$, tổng là 0, lệch $0{,}8$. Làm tròn một số lên 1 thì tổng là 1, chỉ lệch $0{,}2$. Đầu ra không hỏi từng trọng số đúng chưa, nó chỉ hỏi tổng. Vậy số thứ nhất hụt $0{,}4$ thì số thứ hai nên gánh thêm $0{,}4$ trước khi làm tròn: $0{,}8$ thành 1.
:::

[[6 anim]]
% scene=qz2valley id=anim-qz-calibration-qat-1
.lens Tìm hướng dài của các đường cong. Đi dọc hướng ấy thì hai lỗi làm tròn bù nhau.
[[/]]

## QZ2.2 | Đổi thước đo, từ trọng số sang đầu ra

Gọi $W$ là trọng số của một lớp, $X$ là các đầu vào thật xếp thành cột. Thay vì làm nhỏ khoảng cách giữa $W$ và $\widehat W$, ta làm nhỏ khoảng cách giữa hai đầu ra. Với một hàng trọng số, đặt $d=w-\widehat w$, sai số thành một dạng bậc hai:

[[9 formula]]
% công thức (giữ nguyên): \|WX-\widehat WX\|^2,\qquad \text{mỗi hàng: } d^\top H\,d\ \text{ với } H=XX^\top
.cap Tổng bình phương độ lệch ở đầu ra. Với từng hàng, nó chỉ phụ thuộc sai số $d$ của hàng ấy và ma trận $H$ dựng từ dữ liệu.
[[/]]

Trong ví dụ, $H$ có đường chéo 5 và 2, hai ô còn lại là 3. Với $d=(0{,}4;\,0{,}4)$ ta được $0{,}16\times(5+3+3+2)=2{,}08$, khớp với phép tính trực tiếp.

Đây chính là độ cong ở [CA2](lesson:ca-curvature): số hạng bậc hai của loss khi ta nhích trọng số đi một đoạn $d$, chỉ khác một hệ số hằng. Đường chéo cho biết sai một mình trọng số ấy thì đau bao nhiêu. Ô ngoài đường chéo cho biết hai sai số có bù được nhau không. Nếu các ô ấy đều bằng 0, tức các đầu vào không liên quan nhau, thì chẳng có gì để bù và làm tròn gần nhất đã là tốt nhất. Trong mô hình ngôn ngữ, chuyện ấy hiếm.

Vì $H$ cần $X$, ta phải có dữ liệu. Một nhúm câu để tính $H$ gọi là **tập hiệu chỉnh** (calibration set). Không cần nhãn, cũng chưa cần gradient.

## QZ2.3 | GPTQ: sai chỗ này thì bù chỗ kia

Với hai trọng số, ta thử cả bốn cách. Với bốn nghìn trọng số thì không thử hết được. GPTQ đi lần lượt từng cột: làm tròn một cột, xem nó sai bao nhiêu, rồi chỉnh các cột chưa làm tròn để bù.

Làm lại ví dụ theo cách ấy. Gọi $x_1=(1;\,2)$ và $x_2=(1;\,1)$ là giá trị của đầu vào thứ nhất và thứ hai trên hai mẫu. Làm tròn $1{,}4$ thành 1, hụt $0{,}4$. Trọng số thứ hai nên dịch bao nhiêu để che phần hụt? Đây là bài toán least squares một ẩn ở [LA2](lesson:la-projection): chiếu phần sai $0{,}4\,x_1$ lên hướng $x_2$.

[[16 formula]]
% công thức (giữ nguyên): \Delta w_2=0{,}4\cdot\frac{x_1\cdot x_2}{x_2\cdot x_2}=0{,}4\cdot\frac32=0{,}6
.cap Phần vừa hụt, nhân với tỉ lệ mà $x_2$ thay được cho $x_1$. Ở đây $\Delta w_2$ là độ dịch của trọng số, không phải thang chia $\Delta$ ở QZ1.
[[/]]

Trọng số thứ hai thành $2{,}4+0{,}6=3{,}0$, làm tròn ra 3. Ở ví dụ này GPTQ tới đúng đáp án tốt nhất mà không phải thử bốn cách. Với nhiều cột, các hệ số chiếu này đọc ra từ ma trận nghịch đảo của $H$, tính một lần dùng cho mọi hàng.

Lab thử trên một lớp đồ chơi 8 trọng số, 3 bit, 64 mẫu hiệu chỉnh, rồi đo trên 2.000 mẫu mới. Làm tròn gần nhất sai $0{,}1606$, GPTQ sai $0{,}0596$, và chỉ có 2 trong 8 trọng số được làm tròn khác đi. Nhưng khi hiệu chỉnh bằng dữ liệu của một miền khác, GPTQ sai $0{,}4451$, tệ hơn cả làm tròn thẳng. Nó đã học cách bù trừ cho những đầu vào không bao giờ tới.

Trong [bài báo GPTQ](https://arxiv.org/abs/2210.17323), các tác giả dùng 128 đoạn văn bản, mỗi đoạn 2.048 token, và nén mô hình 175 tỉ tham số xuống 3 hoặc 4 bit trong khoảng bốn giờ GPU.

:::far Máy in đen trắng đã làm chuyện này từ lâu
Muốn in ảnh xám mà chỉ có mực đen, mỗi điểm phải làm tròn về đen hoặc trắng. Làm tròn từng điểm một thì cả vùng xám nhạt thành trắng tinh. Thuật toán Floyd–Steinberg làm tròn một điểm rồi đẩy phần sai sang các điểm bên cạnh chưa in, nên nhìn từ xa vùng ấy vẫn xám. GPTQ cũng đẩy sai số sang chỗ chưa làm tròn. Khác ở chỗ hệ số đẩy của máy in là cố định, còn của GPTQ đo từ dữ liệu, tức từ $H$.
:::

## QZ2.4 | AWQ: kênh nào gặp đầu vào lớn thì được nương tay

AWQ xuất phát từ một quan sát đơn giản hơn. Sai số ở đầu ra bằng sai số trọng số nhân với đầu vào. Vậy một kênh có activation lớn gấp 8 thì cùng một lỗi làm tròn đau gấp 8.

Lấy trọng số $0{,}26$, nấc $0{,}1$, đầu vào cỡ 8. Làm tròn thành $0{,}3$, sai $0{,}04$, đầu ra lệch $0{,}32$. Giờ nhân trọng số với 2 trước khi làm tròn và chia đầu vào cho 2 để bù: $0{,}52$ thành $0{,}5$, đọc lại là $0{,}25$. Sai còn $0{,}01$, đầu ra lệch $0{,}08$. Nhìn từ trọng số ấy, cây thước vừa mịn gấp đôi.

Vậy cứ nhân thật lớn? Trong một nhóm dùng chung thang chia, trọng số được phóng to sẽ kéo giãn cây thước của cả nhóm, đúng chuyện ngoại lai ở QZ1. Lab lấy nhóm 64 trọng số, một kênh có đầu vào gấp 8. Sai số đầu ra là $0{,}105$ khi không co giãn, $0{,}097$ khi nhân 2, rồi tăng lên $0{,}296$ khi nhân 4. [Bài báo AWQ](https://arxiv.org/abs/2306.00978) gặp cùng hình dạng trên OPT-6.7B: perplexity tốt nhất ở mức nhân 2, và kém đi ở mức 4. Vì vậy họ dò hệ số cho từng lớp, dựa trên độ lớn trung bình của activation.

GPTQ dùng cả $H$, kể cả các ô ngoài đường chéo. AWQ gần như chỉ hỏi mỗi kênh mạnh cỡ nào. Nó biết ít hơn, nên cũng ít cơ hội học thuộc tập hiệu chỉnh hơn.

## QZ2.5 | QAT: cho mô hình tập quen với cây thước

Hai cách trên sửa một mô hình đã học xong. Nếu có GPU và dữ liệu, bạn có thể đặt phép làm tròn vào ngay trong lúc học, gọi là **QAT** (quantization-aware training). S3 đã nhắc tới nó, giờ ta tính thử một bước. Lượt đi dùng trọng số đã làm tròn, nên loss đo đúng thứ sẽ đem đi dùng.

Lượt về thì gặp rắc rối. Hàm làm tròn là một cầu thang: trên mỗi bậc, nhích $w$ một chút thì kết quả đứng yên, đạo hàm bằng 0. Theo quy tắc ở [BP1](lesson:bp-graph), độ nhạy gửi về bằng đạo hàm cục bộ nhân với độ nhạy nhận được, nên trọng số nhận toàn số 0.

**Straight-through estimator** nói dối đúng một chỗ: lượt về coi như phép làm tròn có đạo hàm bằng 1. Bạn đã gặp nó ở [F3](lesson:g1-grad), cùng lời cảnh báo rằng ước lượng này bị lệch. Thử với $w=0{,}34$, nấc $0{,}1$, đầu vào 2, đích 1. Làm tròn thành $0{,}3$, loss là $(0{,}6-1)^2=0{,}16$. Gradient thật bằng 0. Straight-through cho $2\times(0{,}6-1)\times2=-1{,}6$. Đi một bước với learning rate $0{,}01$, $w$ thành $0{,}356$, làm tròn ra $0{,}4$, loss còn $0{,}04$.

Nếu xuất phát từ $0{,}31$ thì sau một bước $w$ là $0{,}326$, vẫn làm tròn ra $0{,}3$. Trọng số phải gom vài bước mới nhảy được một nấc. Vì vậy QAT luôn giữ một bản trọng số nhiều bit ở phía sau, cùng lý do với bản sao fp32 ở S3.

[[30 anim]]
% scene=projection id=anim-qz-calibration-qat-2
[[/]]

## QZ2.6 | Thầy là chính nó, trước khi bị nén

QAT cần một loss. Dùng lại nhãn cũ thì được, nhưng ta có thứ tốt hơn: bản fp16 vẫn còn đó và trả lời được mọi câu hỏi. Cho nó làm teacher (mô hình làm mẫu), bản lượng tử làm student (mô hình học theo), loss là KL giữa hai phân phối. Đây là chưng cất, thứ [KD1](lesson:kd-distributions) sẽ dựng lại từ đầu. Teacher và student cùng tokenizer, cùng kiến trúc, nên không có rắc rối nào về ghép token.

[LLM-QAT](https://arxiv.org/abs/2305.17888) làm theo hướng này và để chính mô hình gốc tự viết ra văn bản huấn luyện, nên không cần tới dữ liệu ban đầu.

Có một câu hỏi còn mở mà khóa học này hợp để đặt ra. Văn bản do bản gốc viết chỉ đi qua những chỗ bản gốc hay đi. Bản 4 bit khi tự viết sẽ có lúc rẽ sang chỗ khác, và [OD2](lesson:od-state-coverage) sẽ cho thấy bài mẫu của teacher không nói phải làm gì ở những chỗ ấy. Vậy cho bản lượng tử tự viết rồi để bản fp16 chấm từng token thì lợi thêm bao nhiêu? Bạn thử được với một mô hình nhỏ.

Đừng lẫn QAT với QLoRA, sẽ gặp ở [SF4](lesson:sft-adapters). QLoRA đóng băng trọng số gốc ở 4 bit rồi học một adapter, tức vài ma trận nhỏ đặt bên cạnh. Mục đích của nó là fine-tune cho đỡ bộ nhớ. Adapter có thể tình cờ bù được một phần lỗi làm tròn, nhưng khi gộp adapter vào trọng số gốc, bạn lại phải làm tròn thêm lần nữa.

## QZ2.7 | Bạn có gì trong tay thì dùng cách ấy

- **Không có dữ liệu, cần xong ngay.** Làm tròn gần nhất theo từng nhóm. Ở 8 bit thường đủ, ở 4 bit nên đo kỹ.
- **Vài trăm đoạn văn bản và vài phút tới vài giờ GPU.** GPTQ hoặc AWQ. Tập hiệu chỉnh phải giống việc thật: mô hình viết mã thì hiệu chỉnh bằng mã.
- **Có dữ liệu, có GPU, cần 4 bit cho cả activation hoặc thấp hơn 4 bit.** QAT, với bản gốc làm teacher.
- **Muốn dạy thêm kỹ năng mà thiếu bộ nhớ.** QLoRA, rồi đo lại sau khi gộp.

Trong lab, QAT đạt sai số $0{,}0754$ trên 64 mẫu hiệu chỉnh, thấp nhất bảng, nhưng $0{,}0956$ trên mẫu mới, thua GPTQ. Đó là học thuộc, đúng nghĩa ở [B3](lesson:b-general). Càng nhiều tự do thì càng cần nhiều dữ liệu, nên hãy luôn giữ riêng một phần để kiểm tra.

Bài này giữ nguyên số trọng số và bớt bit của mỗi số. [QZ3](lesson:qz-pruning) hỏi ngược lại: có cần chừng ấy trọng số không?

[[40 code]]
.title QZ2 · Bù sai số, co giãn kênh, và một bước straight-through
.prompt Trước khi chạy, tính tay sai số đầu ra của bốn cách làm tròn $(1;\,2)$, $(1;\,3)$, $(2;\,2)$, $(2;\,3)$. Rồi đoán: GPTQ hiệu chỉnh bằng dữ liệu lệch miền sẽ hơn hay kém làm tròn thẳng?
.explain Bảng đầu phải khớp với phép tính tay của bạn. Ở bảng lớp 8 trọng số, so cột 64 mẫu hiệu chỉnh với cột 2.000 mẫu mới: QAT thắng cột đầu và thua cột sau. Rồi nhìn dòng nhóm 64 trọng số, nơi sai số giảm ở mức nhân 2 và tăng lại ở mức 4. Lớp này nhỏ và tự đặt, nên thứ hạng giữa ba cách ở đây chưa nói gì về mô hình thật.
[[/]]

[[41 conceptlab]]
% model=projection id=clab-qz-calibration-qat
.lens Bước bù của GPTQ là một phép chiếu. Coi vector này là phần sai vừa gây ra, trục kia là đầu vào của trọng số chưa làm tròn: phần chiếu là phần bù được, phần dư là phần đành chịu. Quay tới lúc vuông góc để thấy khi nào không bù được gì.
[[/]]

[[42 summary]]
.items
- Thứ cần giữ là đầu ra của lớp trên dữ liệu thật. Khi các đầu vào liên quan nhau, làm tròn từng số về vạch gần nhất không còn tốt nhất.
- GPTQ làm tròn lần lượt từng cột và dùng $H=XX^\top$ để dồn sai số sang các cột chưa làm tròn.
- AWQ phóng to trọng số của kênh có activation lớn trước khi làm tròn. Phóng quá tay thì kéo giãn thang của cả nhóm.
- QAT làm tròn ngay trong lượt đi và dùng straight-through ở lượt về. Bản fp16 làm teacher là một loss sẵn có.
- Hiệu chỉnh bằng dữ liệu lệch miền có thể tệ hơn không hiệu chỉnh.
[[/]]

[[43 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[44 quiz]]
.qs
Q: $H$ có đường chéo 5 và 2, hai ô còn lại là 3. Sai số trọng số $d=(0{,}4;\,-0{,}6)$. Sai số đầu ra bình phương $d^\top Hd$ bằng?
A) $2{,}96$
B) $1{,}52$
*C) $0{,}08$
D) $0{,}52$
>A) Bạn cộng hai ô ngoài đường chéo thay vì trừ. Hai sai số ngược dấu nên tích của chúng âm, và phần ấy làm tổng nhỏ đi.
>B) Đây là phần của đường chéo, $0{,}8+0{,}72$. Bạn quên hai ô ngoài đường chéo, đúng chỗ hai sai số bù nhau.
>D) Đây là $0{,}4^2+0{,}6^2$, tức sai số của riêng trọng số. Đề hỏi sai số ở đầu ra, nên phải có $H$ ở giữa.
E: $0{,}16\times5+0{,}36\times2-2\times0{,}24\times3=0{,}8+0{,}72-1{,}44=0{,}08$. Hai ô ngoài đường chéo kéo $1{,}52$ xuống gần 0, vì hai sai số ngược dấu mà hai đầu vào cùng chiều.
S: QZ2.2

Q: Khi nào làm tròn từng trọng số về vạch gần nhất đã là cách tốt nhất cho đầu ra, với thang chia cố định?
*A) Khi các đầu vào không liên quan nhau, $H$ chéo
B) Khi mọi đầu vào cùng dương và gần giống nhau
C) Khi tập hiệu chỉnh có thật nhiều câu mẫu
D) Khi trọng số tuân theo phân phối hình chuông
>B) Đây là lúc bù trừ có lợi nhất: đầu vào giống nhau thì trọng số này gánh thay được cho trọng số kia.
>C) Nhiều câu mẫu giúp ước lượng $H$ chắc hơn. Nếu $H$ có các ô lớn ngoài đường chéo thì vẫn còn chỗ để bù.
>D) Hình dạng của trọng số ảnh hưởng tới việc chọn thang chia. Chuyện bù được hay không nằm ở đầu vào.
E: Không có ô ngoài đường chéo thì sai số của trọng số này không bù được cho trọng số kia, nên mỗi số cứ lo phần mình. Đầu vào càng giống nhau thì càng nhiều chỗ để bù, tức là GPTQ càng có lợi.
S: QZ2.2

Q: GPTQ làm tròn cột 1 và bị dư $0{,}2$ (trọng số mới lớn hơn cũ). Biết $x_1\cdot x_2=3$ và $x_2\cdot x_2=2$, trọng số thứ hai nên dịch bao nhiêu trước khi làm tròn?
A) Tăng $0{,}3$
B) Tăng $0{,}2$
C) Giảm $0{,}2$
*D) Giảm $0{,}3$
>A) Độ lớn đúng, dấu ngược. Cột 1 đang dư, tăng thêm cột 2 thì đầu ra còn dư nhiều hơn.
>B) Bạn chép nguyên phần dư, vừa quên hệ số chiếu $3/2$, vừa đẩy cùng chiều với phần đang dư.
>C) Chiều đúng rồi, nhưng một đơn vị của $x_2$ không thay được đúng một đơn vị của $x_1$. Còn phải nhân với $3/2$.
E: Phần dư $0{,}2\,x_1$ chiếu lên $x_2$ cho $0{,}2\times3/2=0{,}3$. Đang dư nên trọng số kia phải giảm để bù.
S: QZ2.3

Q: Trong AWQ, vì sao không phóng to kênh quan trọng lên 100 lần cho thật mịn?
A) Vì đầu vào chia cho 100 sẽ bị tràn số
*B) Vì nó thành ngoại lai, làm thô cả nhóm
C) Vì đầu ra của lớp sẽ lớn lên 100 lần
D) Vì khi ấy phải tính lại toàn bộ Hessian
>A) Chia cho 100 làm đầu vào nhỏ đi, không lớn lên, nên tràn số chưa phải mối lo. Hãy nhìn sang các trọng số cùng nhóm.
>C) Trọng số nhân 100 và đầu vào chia 100, hai phép triệt tiêu nhau. Đầu ra giữ nguyên độ lớn.
>D) AWQ không dùng Hessian, nó chỉ cần độ lớn trung bình của từng kênh. Cái giá nằm ở thang chia chung.
E: Các trọng số trong nhóm dùng chung thang chia. Một kênh quá to kéo $\Delta$ lên, và lỗi của những kênh còn lại tăng theo. Đầu ra không đổi độ lớn vì đầu vào đã được chia bù.
S: QZ2.4

Q: QAT, nấc $0{,}1$, $w=0{,}42$, gradient straight-through là $+1$, learning rate $0{,}03$. Sau một bước, trọng số dùng ở lượt đi là bao nhiêu?
*A) Vẫn là $0{,}4$, vì $w=0{,}39$ chưa sang nấc khác
B) $0{,}39$, vì lượt đi dùng trọng số chưa làm tròn
C) $0{,}3$, vì mỗi bước cập nhật dời đúng một nấc
D) $0{,}42$, vì đạo hàm của phép làm tròn bằng 0
>B) $0{,}39$ là bản nhiều bit nằm phía sau. Lượt đi luôn dùng bản đã làm tròn, để loss đo đúng thứ sẽ đem đi dùng.
>C) Bước cập nhật dời $w$ đi $0{,}03$, chưa bằng một phần ba nấc. Muốn sang $0{,}3$, $w$ phải xuống dưới $0{,}35$.
>D) Đạo hàm thật đúng là bằng 0, nhưng straight-through thay nó bằng 1. Nhờ vậy $w$ vẫn nhích, từ $0{,}42$ xuống $0{,}39$.
E: $w$ mới là $0{,}42-0{,}03=0{,}39$, làm tròn ra $0{,}4$ như cũ. Bản nhiều bit vẫn nhớ phần đã dịch, nên thêm vài bước nữa mới nhảy xuống $0{,}3$.
S: QZ2.5

Q: Bạn hiệu chỉnh GPTQ bằng truyện ngắn rồi đem mô hình đi viết mã, kết quả kém hơn cả làm tròn thẳng. Nên sửa gì trước?
A) Tăng số mẫu truyện từ 128 lên 2.000
B) Bỏ GPTQ, vì nó luôn học thuộc dữ liệu
*C) Thay tập hiệu chỉnh bằng mã giống việc thật
D) Chạy GPTQ thêm vài vòng trên tập truyện
>A) Thêm truyện chỉ làm $H$ của truyện chính xác hơn. Mô hình thì đang đọc mã, nơi các đầu vào liên quan nhau theo kiểu khác.
>B) Trong lab, cùng thuật toán ấy hiệu chỉnh đúng miền thì sai số còn $0{,}0596$, tốt hơn hẳn làm tròn thẳng. Lỗi nằm ở dữ liệu.
>D) Chạy thêm vòng là bù kỹ hơn cho những đầu vào của truyện. Khi viết mã, mô hình không gặp những đầu vào ấy.
E: GPTQ học cách bù trừ theo tương quan của đầu vào trong truyện. Thêm truyện chỉ ước lượng kỹ hơn một $H$ sai chỗ. Trong lab, hiệu chỉnh lệch miền cho $0{,}4451$ so với $0{,}1606$ của làm tròn thẳng.
S: QZ2.3
[[/]]
