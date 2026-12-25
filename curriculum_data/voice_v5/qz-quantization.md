@lesson qz-quantization | QZ1 | Lượng Tử Hóa: Từ 16 Bit Xuống 4 Bit
@sig meaning.h3.p.p.p.anim.h3.p.p.formula.p.p.h3.p.p.formula.p.p.h3.p.p.p.p.h3.p.p.formula.p.anim.h3.p.ul.p.h3.p.p.p.h3.p.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Lượng tử hóa: từ 16 bit xuống 4 bit
@short
Lượng tử hóa: 16 bit xuống 4 bit
@lede
Mười sáu mã khác nhau phải thay cho hàng tỉ trọng số. Đa số chịu được, cho tới khi một con số quá lớn kéo giãn cả cây thước và sai số tăng 20 lần.
@studio
- Giải thích cho một bạn mới vì sao một trọng số quá lớn lại làm hỏng những trọng số chưa hề thay đổi.
- Tự lấy năm trọng số, chọn 3 bit (mã từ $-3$ tới $3$), tính $\Delta$, mã, giá trị đọc lại và sai số bình phương trung bình. So với $\Delta^2/12$.
- Bạn phải đưa một mô hình 13 tỉ tham số lên card 12 GB. Hãy tính số bit cần dùng, kể cả thang chia, rồi nêu hai lớp bạn sẽ giữ ở nhiều bit hơn và lý do.
@body

[[0 meaning]]
.why Muốn chạy một mô hình lớn trên máy nhỏ, việc đầu tiên người ta thử là ghi trọng số bằng ít bit hơn. Bài này cho bạn tự tính cái giá phải trả: mỗi số lệch bao nhiêu, vì sao một ngoại lai làm khổ cả nhóm, và đo thế nào để khỏi tưởng rằng mô hình vẫn như cũ.
.learn
- Lượng tử hóa sáu trọng số bằng tay và đoán trước sai số bằng $\Delta^2/12$.
- Quyết định khi nào nên cắt ngọn, khi nào nên chia thang theo nhóm.
- Chọn cách đo bản nén bằng perplexity và KL so với bản gốc.
.pre S1 về tính nhẩm bộ nhớ, S3 về kiểu số, LM2 về perplexity, IT4 về KL.
.next QZ2 dùng dữ liệu để làm tròn khéo hơn. QZ3 ghép lượng tử hóa với tỉa và chưng cất.
[[/]]

## QZ1.1 | Mô hình 14 GB, card 8 GB

Bạn có một mô hình 7 tỉ tham số và một card đồ họa 8 GB. Theo cách tính nhẩm ở [S1](lesson:sys-accounting), mỗi tham số fp16 nặng 2 byte, nên riêng trọng số đã là 14 GB. Không vừa.

Cách thẳng nhất là ghi mỗi trọng số bằng ít bit hơn. Ở 8 bit còn 7 GB, ở 4 bit còn 3,5 GB. Con số cuối vừa thoải mái, vẫn dư chỗ cho KV cache ở [S2](lesson:sys-inference). Việc đổi một số thực sang một mã ngắn như vậy gọi là **lượng tử hóa** (quantization).

Nhưng 4 bit chỉ có 16 mã khác nhau. Ở [S3](lesson:sys-precision) bạn đã thấy bf16 nuốt mất một phép cộng nhỏ, mà bf16 còn có hơn sáu mươi nghìn mã. Làm sao 16 mã chứa nổi một mô hình ngôn ngữ, và khi nào thì không chứa nổi nữa?

[[5 anim]]
% scene=qz1stretch id=anim-qz-quantization-1
.lens Nhìn các vạch đứng giãn ra khi trọng số đầu thành 2,80, rồi đếm xem năm số kia còn đứng ở mấy chỗ.
[[/]]

## QZ1.2 | Cây thước mười lăm vạch

Lấy sáu trọng số: $0{,}70$; $-0{,}33$; $0{,}18$; $-0{,}06$; $0{,}56$; $0{,}22$. Hãy tưởng tượng một cây thước có vạch cách đều nhau, vạch giữa là 0. Mỗi trọng số phải nhảy về vạch gần nhất, và ta chỉ lưu số thứ tự của vạch.

Khoảng cách giữa hai vạch gọi là **thang chia** (scale), ký hiệu $\Delta$. Với 4 bit, ta dùng các số nguyên từ $-7$ tới $7$, bỏ một mã để hai bên cân nhau. Muốn vạch ngoài cùng chạm đúng trọng số lớn nhất thì $\Delta=0{,}70/7=0{,}1$.

[[9 formula]]
% công thức (giữ nguyên): q=\operatorname{clip}\!\big(\operatorname{round}(w/\Delta),\,-7,\,7\big),\qquad \widehat w=\Delta\,q
.cap Chia trọng số cho thang chia, làm tròn, ép vào khoảng từ $-7$ tới $7$ để được mã $q$; muốn đọc lại thì nhân mã với thang chia.
[[/]]

Phép clip, tức cắt ngọn, bắt mọi thứ vượt quá vạch cuối phải đứng ở vạch cuối. Thay số: sáu mã là $7$, $-3$, $2$, $-1$, $6$, $2$. Nhân lại với $0{,}1$ ta đọc được $0{,}7$; $-0{,}3$; $0{,}2$; $-0{,}1$; $0{,}6$; $0{,}2$. Sáu trọng số giờ là sáu số nguyên ngắn, cộng một số $\Delta$ dùng chung.

Cây thước này khác fp16 ở một điểm. Số dấu phẩy động có vạch dày quanh 0 và thưa dần ra xa. Ở đây các vạch cách đều, nên gọi là lượng tử hóa đều.

:::slow Thử với cây thước chỉ có ba vạch
Cho hai trọng số $0{,}9$ và $-0{,}4$, và chỉ 2 bit, nên mã là $-1$, $0$ hoặc $1$. Vạch ngoài cùng phải chạm $0{,}9$, vậy $\Delta=0{,}9$ và ba vạch nằm ở $-0{,}9$; $0$; $0{,}9$. Số đầu đứng đúng vạch 1. Số sau: $-0{,}4/0{,}9\approx-0{,}44$, làm tròn thành $0$, đọc lại là $0$. Nó mất sạch $0{,}4$. Mất nhiều vậy vì vạch thưa, và mức mất không vượt quá nửa khoảng cách, ở đây là $0{,}45$.
:::

## QZ1.3 | Sai số trung bình là $\Delta^2/12$

Sai số của sáu trọng số là $0$; $-0{,}03$; $-0{,}02$; $0{,}04$; $-0{,}04$; $0{,}02$. Bình phương rồi lấy trung bình được $0{,}000817$.

Có thể đoán trước con số này. Một trọng số rơi ngẫu nhiên giữa hai vạch thì cách vạch gần nhất tối đa $\Delta/2$, và mọi khoảng cách trong đoạn đó đều dễ xảy ra như nhau. Trung bình của bình phương khi sai số $e$ trải đều là:

[[15 formula]]
% công thức (giữ nguyên): \frac1\Delta\int_{-\Delta/2}^{\Delta/2}e^2\,de=\frac{\Delta^2}{12}
.cap Lấy trung bình của $e^2$ trên một đoạn dài đúng một thang chia thì được bình phương thang chia, chia cho 12.
[[/]]

Với $\Delta=0{,}1$ ta được $0{,}000833$, sát với $0{,}000817$ vừa tính tay. Lab thử thêm 100.000 trọng số ngẫu nhiên và ra đúng tỉ lệ $1/12$.

Công thức cho một quy tắc nhẩm: bớt một bit thì $\Delta$ tăng khoảng gấp đôi, sai số bình phương tăng khoảng bốn lần.

## QZ1.4 | Một con số kéo giãn cả cây thước

Giờ đổi trọng số đầu tiên từ $0{,}70$ thành $2{,}80$, giữ nguyên năm số kia. Vạch cuối phải với tới $2{,}80$ nên $\Delta$ thành $0{,}4$. Năm trọng số còn lại chỉ rơi vào ba vạch $-1$, $0$, $1$. Sai số bình phương trung bình là $0{,}01648$, gấp 20 lần lúc trước, dù năm trọng số ấy không hề đổi.

Có hai cách chữa, và chúng trả giá khác nhau.

**Cắt ngọn.** Giữ $\Delta=0{,}1$ và để số $2{,}80$ bị ép xuống $0{,}70$. Riêng nó mất $2{,}1^2=4{,}41$. Bù lại, mỗi trọng số thường lời $(0{,}16-0{,}01)/12=0{,}0125$. Vậy phải có khoảng 353 trọng số thường mới gỡ được một lần cắt. Nhóm sáu số thì đừng cắt, nhóm vài nghìn số thì nên.

**Chia nhỏ cây thước.** Cho mỗi kênh, tức mỗi hàng của ma trận trọng số, một $\Delta$ riêng. Tách ví dụ thành hai kênh ba số, kênh không có ngoại lai dùng $\Delta=0{,}08$ và tổng sai số của nó rơi từ $0{,}0616$ xuống $0{,}0008$. Nhóm càng nhỏ, ngoại lai càng hại ít số khác, nhưng phải lưu càng nhiều $\Delta$. Nhóm 64 trọng số với $\Delta$ ghi bằng 16 bit tốn thêm $0{,}25$ bit mỗi tham số, và mô hình 7 tỉ nặng 3,72 GB thay cho 3,5 GB.

## QZ1.5 | Vì sao activation khó hơn

Trọng số nằm yên. Bạn có cả ngày để ngắm chúng rồi chọn $\Delta$. **Activation**, tức các con số chảy giữa các lớp, thì đổi theo từng câu, nên $\Delta$ phải tính ngay lúc chạy hoặc đoán trước từ vài trăm câu mẫu. Nếu câu thật có giá trị lớn hơn mọi câu mẫu, nó bị cắt.

Activation còn hay lệch về một phía. Giả sử chúng nằm trong $[-0{,}4;\,5{,}6]$. Thước đối xứng phải với từ $-5{,}6$ tới $5{,}6$, nên $\Delta=0{,}8$ và chỉ dùng 8 trong 16 mã. Thước **bất đối xứng** thì trượt cho vừa đoạn thật: $\Delta=6/15=0{,}4$, và ghi nhớ thêm **điểm không** (zero-point) $z$, là mã ứng với số 0.

[[26 formula]]
% công thức (giữ nguyên): q=\operatorname{round}(x/\Delta)+z,\qquad \widehat x=\Delta\,(q-z)
.cap Làm tròn như trước rồi cộng thêm $z$ để mã không âm; lúc đọc lại thì trừ $z$ trước khi nhân.
[[/]]

Ở đây $z=1$, cả 16 mã đều có việc, và sai số trung bình giảm từ $0{,}0533$ xuống $0{,}0133$. Số 0 đọc lại vẫn đúng bằng 0, điều cần cho padding. Đổi lại, phép nhân ma trận có thêm các số hạng chứa $z$. Vì thế người ta thường dùng thước đối xứng cho trọng số và để dành thước bất đối xứng cho activation. [Jacob và cộng sự](https://arxiv.org/abs/1712.05877) trình bày cách chạy cả mạng chỉ bằng số nguyên.

[[28 anim]]
% scene=numerics id=anim-qz-quantization-2
[[/]]

## QZ1.6 | Sai số đi qua mười hai lớp

Mỗi lớp làm tròn một chút. Mười hai lớp thì lệch bao nhiêu? Lab dựng một mạng đồ chơi 16 chiều có đường residual và RMSNorm, rồi đo độ lệch tương đối của dòng residual.

- 8 bit: sau lớp đầu lệch 0,34%, sau 12 lớp lệch 0,92%.
- 4 bit: 5,73% rồi 15,24%.
- 3 bit: 13,73% rồi 36,65%.

Độ lệch có tăng nhưng không tăng gấp 12. Các sai số không cùng hướng nên bù nhau một phần, giống tổng của nhiều nhiễu độc lập ở [PB2](lesson:pb-moments). Đường residual ở [F5](lesson:g1-backprop) cũng giúp, vì phần tín hiệu đi thẳng không bị nhân lại với trọng số đã làm tròn. Còn phép chuẩn hóa ở [NM1](lesson:nm-statistics) xóa phần sai số chỉ làm vector dài ra: nhân $h$ với $1{,}05$ thì đầu ra của RMSNorm giữ nguyên. Sai số về hướng thì nó không chữa được.

## QZ1.7 | Cái gì hỏng trước

Cùng 4 bit, cùng 4.096 trọng số, lab so hai hình dạng. Với phân phối hình chuông, số lớn nhất gấp $3{,}6$ lần độ lệch chuẩn và sai số bằng 2,2% phương sai. Với phân phối đuôi dài, số lớn nhất gấp 12 lần và sai số lên 9,3%. Vì vậy lớp nào có vài giá trị rất lớn sẽ hỏng trước.

Hai chỗ nữa đáng để ý. Bảng embedding được tra từng hàng ([EM1](lesson:em-lookup)), nên sai số của một hàng đi thẳng vào mô hình mà không được trung bình với hàng khác, và token hiếm chỉ có đúng hàng ấy. Lớp cuối thì đẩy sai số thẳng vào logit, phía sau không còn lớp nào sửa. Vì thế người ta thường giữ hai lớp này ở 8 hoặc 16 bit.

Vạch cách đều có phải là cách đặt tốt nhất không? Nếu được đặt 16 vạch ở bất cứ đâu để tổng bình phương khoảng cách nhỏ nhất, bạn đang giải đúng bài toán K-means một chiều ở [CL1](lesson:cl-kmeans). NF4, kiểu 4 bit bạn sẽ gặp cùng QLoRA ở SF4, cũng đi theo ý vạch không đều. Cái giá là phần cứng không còn cộng nhân thẳng trên mã được nữa.

:::far Bốn bit, mà chưa chắc cần đủ bốn bit
Sau khi làm tròn, đa số trọng số nằm gần 0, nên các mã quanh 0 xuất hiện dày hơn mã $\pm7$. [IT1](lesson:it-coding) đã dạy rằng ký hiệu hay gặp nên có mã ngắn. Bốn mã với tần suất $\tfrac12,\tfrac14,\tfrac18,\tfrac18$ chỉ cần trung bình $1{,}75$ bit thay cho 2. Vậy file mô hình còn nén thêm được mà không mất gì. Khi chạy thì khó hơn: mã dài ngắn khác nhau thì GPU không biết trọng số thứ một triệu nằm ở byte nào, nếu chưa giải mã những số đứng trước.
:::

## QZ1.8 | Token đầu bảng giữ nguyên, mô hình đã đổi

Cách kiểm tra dễ nghĩ tới nhất là xem bản nén có chọn cùng token với bản gốc không. Phép thử ấy quá dễ dãi. Giả sử bản gốc cho ba token xác suất $0{,}70$; $0{,}20$; $0{,}10$ và bản nén cho $0{,}60$; $0{,}25$; $0{,}15$. Token đầu bảng không đổi, độ chính xác không đổi, nhưng KL từ bản gốc sang bản nén, tính như ở [IT4](lesson:it-relative-entropy), là $0{,}0227$ nat. Khi mô hình viết 500 token và lấy mẫu ở từng bước, những lệch nhỏ như vậy gom lại.

Nên đo hai thứ. **Perplexity** trên văn bản giữ riêng, đếm đúng như [LM2](lesson:lm-likelihood-eval), cho biết bản nén đoán chữ thật kém đi bao nhiêu. **KL so với bản gốc** cho biết hành vi đã lệch bao nhiêu, kể cả ở chỗ bản gốc vốn sai. Sau này, ở phần chưng cất, bạn sẽ gọi mô hình làm mẫu là teacher và mô hình học theo là student. Bản gốc và bản nén đã là một cặp như thế, chỉ khác là student này chưa học ngày nào. [Bài 4](lesson:kl) sẽ bàn nên đo KL theo chiều nào.

S3 có một chặn dùng lại được ngay: nếu không logit nào lệch quá $\delta$ thì không log-xác suất nào lệch quá $2\delta$. KL là trung bình của các độ lệch ấy, nên cũng không vượt quá $2\delta$. Đo được $\delta$ ở lớp cuối là bạn có một trần cho KL.

Theo [bài tổng quan của Nagel và cộng sự](https://arxiv.org/abs/2106.08295), với đa số mạng, làm tròn sau khi huấn luyện là đủ để về 8 bit mà gần như giữ được độ chính xác. Xuống thấp hơn thì làm tròn từng số về vạch gần nhất bắt đầu không đủ. [QZ2](lesson:qz-calibration-qat) cho thấy có khi phải cố ý làm tròn "sai".

[[42 code]]
.title QZ1 · Từ sáu trọng số tới mười hai lớp
.prompt Trước khi chạy, tính tay sáu mã và sai số của ví dụ đầu, rồi làm lại khi trọng số đầu thành $2{,}80$. Đoán thêm: ở 3 bit, sau 12 lớp dòng residual lệch bao nhiêu phần trăm?
.explain Các phần đầu in đúng những số bạn vừa tính tay. Hãy nhìn dòng "hòa vốn" của phép cắt ngọn, bảng độ lệch theo số lớp, và phần cuối, nơi token đầu bảng không đổi mà KL khác 0. Mọi trọng số ở đây là số tự đặt: lab cho thấy cơ chế, còn mô hình thật chịu được mấy bit thì phải đo trên mô hình thật.
[[/]]

[[43 conceptlab]]
% model=numerics id=clab-qz-quantization
.lens Hai bệnh của số ít bit: vượt ra ngoài khoảng ghi được và mất độ mịn. Cộng thêm một số lớn vào mọi logit rồi xem cách tính nào hỏng, và nghĩ xem phép cắt ngọn trong bài thuộc bệnh nào.
[[/]]

[[44 summary]]
.items
- Lượng tử hóa đều ghi mỗi số bằng số thứ tự của một vạch cách nhau $\Delta$. Bớt một bit thì sai số bình phương tăng khoảng bốn lần.
- Một giá trị ngoại lai kéo giãn thang chia của cả nhóm. Cắt ngọn có lời khi nhóm đông, chia thang theo kênh có lời khi chịu lưu thêm vài số.
- Activation khó hơn trọng số vì chúng đổi theo từng câu và hay lệch một phía, nên thường cần điểm không.
- Token đầu bảng giữ nguyên chưa chứng tỏ mô hình giữ nguyên. Hãy đo cả perplexity lẫn KL so với bản gốc.
[[/]]

[[45 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[46 quiz]]
.qs
Q: Mô hình 7 tỉ tham số ghi ở 4 bit, mỗi nhóm 64 trọng số có thêm một thang chia 16 bit. Trọng số nặng bao nhiêu?
A) Khoảng 3,50 GB
*B) Khoảng 3,72 GB
C) Khoảng 7,00 GB
D) Khoảng 4,38 GB
>A) Bạn mới tính 4 bit cho mỗi trọng số. Mỗi nhóm còn phải mang theo thang chia của mình, chia đều ra là thêm $0{,}25$ bit một tham số.
>C) Đây là cỡ của bản 8 bit. Ở 4 bit, hai trọng số nằm chung một byte.
>D) Con số này ứng với 5 bit mỗi tham số, tức thang chia tốn hẳn 1 bit. Nhưng 16 bit chia cho 64 trọng số chỉ là $0{,}25$ bit.
E: Thang chia tốn thêm $16/64=0{,}25$ bit mỗi tham số. Tổng $4{,}25$ bit, nhân 7 tỉ rồi chia 8 được khoảng 3,72 GB. Quên thang chia thì ra 3,50.
S: QZ1.4

Q: Nhóm trọng số có trị tuyệt đối lớn nhất $1{,}4$, thang đối xứng 4 bit với mã từ $-7$ tới $7$. Trọng số $0{,}33$ được đọc lại thành bao nhiêu?
A) $0{,}30$
B) $0{,}33$
C) $0{,}35$
*D) $0{,}40$
>A) Bạn dùng lại $\Delta=0{,}1$ của ví dụ trong bài. Nhóm này có số lớn nhất $1{,}4$, nên các vạch cách nhau $0{,}2$.
>B) Đây là giá trị gốc. Chỉ những số nằm đúng trên vạch mới đọc lại nguyên vẹn, mà $0{,}33$ không chia hết cho $0{,}2$.
>C) Bạn chia $1{,}4$ cho 8 ra $0{,}175$. Mã ngoài cùng là 7, nên phải chia cho 7.
E: $\Delta=1{,}4/7=0{,}2$. Rồi $0{,}33/0{,}2=1{,}65$, làm tròn thành 2, đọc lại $0{,}4$. Số $0{,}30$ không nằm trên vạch nào của cây thước này.
S: QZ1.2

Q: Chuyển từ 6 bit xuống 4 bit, giữ nguyên khoảng giá trị. Sai số bình phương trung bình tăng cỡ bao nhiêu lần?
*A) Khoảng 16 lần
B) Khoảng 4 lần
C) Khoảng 2 lần
D) Khoảng 1,5 lần
>B) Bốn lần là mức tăng của $\Delta$, hoặc của sai số khi bớt một bit. Ở đây bớt hai bit, và sai số đi theo bình phương của $\Delta$.
>C) Gấp đôi là mức tăng của $\Delta$ khi bớt đúng một bit. Bạn còn một bit nữa, rồi còn phải bình phương.
>D) Bạn lấy tỉ số $6/4$ của số bit. Số vạch thì tăng theo lũy thừa của 2, không tỉ lệ thẳng với số bit.
E: Bớt một bit thì $\Delta$ gấp đôi, bớt hai bit thì gấp bốn. Sai số tỉ lệ với $\Delta^2$ nên tăng khoảng 16 lần. Lab đo được gần 20 vì số vạch mỗi phía là 31 và 7, lệch một chút so với lũy thừa của 2.
S: QZ1.3

Q: Một nhóm 32 trọng số thường nằm trong $\pm0{,}7$, thêm một ngoại lai $2{,}8$. Dùng 4 bit, bạn nên làm gì để tổng sai số bình phương nhỏ nhất?
A) Cắt ngoại lai về $0{,}7$, vì 32 số được lợi
B) Chỉ cần đổi sang thang bất đối xứng
*C) Đừng cắt ở $0{,}7$, vì nhóm quá ít số
D) Cắt hay không thì tổng cũng như nhau
>A) 32 số có lợi thật, nhưng mỗi số chỉ lời $0{,}0125$. Cộng lại được $0{,}4$, chưa bằng một phần mười của $4{,}41$ mà ngoại lai mất.
>B) Thang bất đối xứng giúp khi dữ liệu lệch một phía. Ở đây 32 số nằm cả hai bên 0, và ngoại lai vẫn kéo giãn thước.
>D) Hai tổng chỉ bằng nhau khi có khoảng 353 trọng số thường. Nhóm này có 32, nên cắt là lỗ nặng.
E: Cắt làm ngoại lai lỗ $4{,}41$, còn mỗi trọng số thường chỉ lời khoảng $0{,}0125$, tổng cộng $0{,}4$. Cần khoảng 353 trọng số thường mới hòa vốn.
S: QZ1.4

Q: Activation của một lớp luôn nằm trong $[0;\,6]$. Vì sao thang đối xứng 4 bit phí mã ở đây?
A) Vì số 0 không được ghi chính xác
*B) Vì nửa số mã dành cho phía âm nằm không
C) Vì activation cần nhiều bit phần mũ hơn
D) Vì điểm không phải lưu riêng từng token
>A) Thang đối xứng có vạch giữa đúng ở 0, nên số 0 được ghi chính xác. Chỗ phí nằm ở các vạch bên trái nó.
>C) Phần mũ là chuyện của số dấu phẩy động. Mã ở đây là số nguyên, chỉ cho biết số thứ tự của vạch.
>D) Thang đối xứng không cần điểm không, vì mã của số 0 luôn là 0. Điểm không là thứ phải lưu thêm khi chuyển sang bất đối xứng.
E: Thước đối xứng trải từ $-6$ tới $6$ mà phía âm không có số nào. Thang bất đối xứng trượt cả 16 mã vào đoạn thật, $\Delta$ nhỏ đi khoảng một nửa. Số 0 thì thang nào ở đây cũng ghi đúng.
S: QZ1.5

Q: Bản nén chọn cùng token đầu bảng với bản gốc ở 100% vị trí được thử. Kết luận nào đúng?
A) Bản nén và bản gốc có cùng một phân phối
B) KL so với bản gốc chắc chắn bằng 0
C) Perplexity trên văn bản mới không đổi
*D) Khi lấy mẫu, hai bản vẫn có thể viết khác nhau
>A) Phép thử chỉ hỏi ai đứng đầu. Từ $0{,}70$ xuống $0{,}60$ vẫn đứng đầu, mà phân phối đã khác.
>B) KL chỉ bằng 0 khi mọi xác suất trùng nhau. Ví dụ trong bài giữ nguyên token đầu bảng mà KL là $0{,}0227$ nat.
>C) Perplexity nhìn xác suất của token thật. Token thật từ $0{,}70$ xuống $0{,}60$ thì loss tại đó đã tăng, dù thứ hạng y nguyên.
E: Từ $(0{,}7;\,0{,}2;\,0{,}1)$ sang $(0{,}6;\,0{,}25;\,0{,}15)$, token đầu bảng không đổi mà KL là $0{,}0227$ nat. Khi lấy mẫu theo xác suất thì chênh lệch ấy hiện ra.
S: QZ1.8
[[/]]
