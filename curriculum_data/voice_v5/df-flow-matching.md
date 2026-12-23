@lesson df-flow-matching | DF5 | Flow Matching: Học Từ Từng Cặp Mà Ra Dòng Chung
@sig meaning.h3.p.p.p.anim.h3.formula.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Flow matching: học từ từng cặp mà ra dòng chung
@short
Flow matching
@lede
Tại một điểm, 69% số đường đi lên và 31% đi xuống. Mạng chỉ được trả lời một vận tốc. Nó trả lời bằng trung bình, một vận tốc chẳng ai đang đi, vậy mà cả đám vẫn tới đúng đích.
@studio
- Dùng hình ảnh dòng người qua ngã tư, kể lại vì sao mạng trả lời bằng vận tốc trung bình và vì sao câu trả lời ấy vẫn đưa đám đông tới đúng chỗ.
- Với hai đích $-1$ và $+1$, tự tính $\mathbb{E}[x_1\mid x]$ và vận tốc tại $x=0{,}5$, $t=0{,}5$.
- Bạn muốn nối ảnh mờ với ảnh nét. Nguồn là gì, các cặp lấy từ đâu, và có gì khác so với nguồn Gaussian?
@body

[[0 meaning]]
.why Diffusion cần lịch nhiễu, score và một phương trình đảo ngược. Flow matching bỏ gần hết phần ấy: nối nhiễu với dữ liệu bằng đoạn thẳng rồi hồi quy theo hiệu của hai đầu. Bài này giải thích vì sao một công thức đơn giản như vậy lại cho ra đúng phân phối.
.learn
- Viết trọn thuật toán huấn luyện flow matching.
- Tính vận tốc chung tại một điểm từ các cặp đi qua nó.
- Giải thích vì sao loss nhỏ nhất vẫn khác 0, và vì sao đường sinh ra vẫn cong.
.pre DF1 về vận chuyển, DF3 về hồi quy theo mục tiêu nhiễu.
.next DF6 làm cho đường thẳng để đi ít bước.
[[/]]

Ở [DF1](lesson:df-transport), ta hình dung việc sinh dữ liệu như chở một đống cát từ chỗ này sang chỗ khác bằng một trường vận tốc. Câu hỏi còn bỏ ngỏ là học trường vận tốc ấy từ đâu.

## DF5.1 | Hai người đi ngược chiều gặp nhau giữa đường

Ta bắt đầu bằng cách ngây thơ nhất. Nguồn là nhiễu $\mathcal{N}(0,1)$, đích là hai điểm $-1$ và $+1$. Rút ngẫu nhiên một điểm nhiễu $x_0$ và một đích $x_1$, rồi nối chúng bằng một đoạn thẳng. Vận tốc trên đoạn ấy không đổi và bằng $x_1-x_0$. Làm vậy với rất nhiều cặp.

Giờ hãy đứng ở $x=0{,}2$ lúc $t=0{,}5$, giống như đứng ở ngã tư, và nhìn những ai đi ngang qua. Lab đếm được 7.602 cặp. Khoảng 69% đang đi lên với vận tốc quanh $+1{,}60$, số còn lại đi xuống quanh $-2{,}40$. Mạng $v(x,t)$ thì chỉ được trả lời **một** con số tại chỗ này. Nó nên nói gì?

Nếu ta huấn luyện bằng sai số bình phương, câu trả lời tốt nhất là trung bình: $0{,}69\times1{,}60-0{,}31\times2{,}40\approx0{,}36$. Nghe có vẻ tệ, vì không có cặp nào đi với vận tốc ấy. Thế nhưng khi mọi điểm cùng đi theo vận tốc trung bình đó, đám cát vẫn tới đúng đích. Phần sau giải thích vì sao.

[[5 anim]]
% scene=avgvel id=anim-df-flow-matching-1
.lens Dừng ở bước 3: mũi tên cam là vận tốc trung bình, và nó không trùng với đường nào trong dữ liệu.
[[/]]

## DF5.2 | Học từ từng cặp, được vận tốc chung

Viết lại những gì vừa làm bằng ký hiệu, ta có trọn thuật toán huấn luyện:

[[7 formula]]
% công thức (giữ nguyên): x_t=(1-t)x_0+t\,x_1,\qquad \mathcal L_{\text{CFM}}=\mathbb E\,\lVert v_\theta(x_t,t)-(x_1-x_0)\rVert^2,\qquad v^*(x,t)=\mathbb E[x_1-x_0\mid x_t=x]
.cap Từ trái sang: điểm nằm trên đoạn thẳng, loss hồi quy theo hiệu của hai đầu, và câu trả lời tối ưu là vận tốc trung bình tại chỗ đang đứng.
[[/]]

Mỗi vòng học gồm bốn việc: rút $x_0$, $x_1$ và $t$; nội suy ra $x_t$; cho mạng đoán; hồi quy theo hiệu $x_1-x_0$. Bạn không cần lịch nhiễu riêng, cũng không phải mô phỏng ODE trong lúc học.

Vì sao trung bình lại đúng? [Lipman và cộng sự](https://arxiv.org/abs/2210.02747) chứng minh điều này qua hai phần. Phần một nói về cái ta muốn có: vận tốc trung bình có điều kiện tạo ra đúng dãy phân phối $p_t$. Lý do là phương trình liên tục tuyến tính theo dòng chảy, nên cộng dòng của từng cặp lại thì được đúng dòng chung. Ở ngã tư, số người qua lại mỗi phút chỉ phụ thuộc vào tổng lưu lượng, không cần biết ai đi đâu.

Phần hai nói về cách học. Loss theo từng cặp và loss theo vận tốc chung chỉ lệch nhau một hằng số không phụ thuộc tham số. Vậy gradient của chúng giống hệt nhau, và ta được phép học từ từng cặp dù cái ta muốn là vận tốc chung.

Lab kiểm tra cả hai phần. Tại $x=0{,}2$, $t=0{,}5$, công thức kín cho $\mathbb{E}[x_1\mid x]=0{,}3799$ và vận tốc $0{,}3599$; trung bình trên các cặp đi qua là $0{,}367$. Còn gradient theo một tham số thử nghiệm là $+0{,}702$ khi học từ từng cặp và $+0{,}703$ khi học từ vận tốc chung.

## DF5.3 | Loss không về 0, và điều đó bình thường

Lần đầu huấn luyện flow matching, nhiều người thấy loss đứng ở quanh một mức rồi tưởng mã có lỗi. Thật ra luôn có phần dư: nhiều cặp đi qua cùng một chỗ với vận tốc khác nhau, mà mạng chỉ nói được một số.

Trong ví dụ của ta, loss nhỏ nhất có thể đạt là $1{,}000$ ở $t=0$, $1{,}468$ ở $t=0{,}2$, $1{,}785$ ở $t=0{,}5$ và $0{,}001$ ở $t=0{,}8$. Khúc giữa khó nhất, vì các đường cắt nhau nhiều ở đó. Gần cuối thì vị trí đã nói rõ điểm này sẽ về đâu, nên gần như hết chỗ để đoán sai.

Có hai điều rút ra khi thực hành. Thứ nhất, đừng so loss của hai mô hình lấy mẫu $t$ theo hai cách khác nhau, vì mức sàn của chúng khác nhau. Thứ hai, nếu ít tài nguyên, dồn thêm mẫu huấn luyện vào khúc giữa thường có ích, vì ở đó mạng còn nhiều thứ để học.

## DF5.4 | Đi theo dòng đã học

Học xong, ta thả vài điểm vào dòng xem chúng trôi đi đâu. Từ bốn điểm $-1{,}5$, $-0{,}2$, $0{,}2$ và $1{,}5$, kết quả lần lượt là $-1$, $-1$, $1$, $1$. Mọi điểm âm về $-1$, mọi điểm dương về $+1$.

Hãy để ý một chuyện lạ: các cặp đã đổi. Lúc huấn luyện, điểm $-1{,}5$ được ghép ngẫu nhiên, khi thì với $-1$, khi thì với $+1$. Lúc sinh, nó luôn về $-1$. Các đường của một dòng không cắt nhau được, nên dòng đã tự gỡ rối những cặp ta ghép bừa.

Cái giá là dòng thu được **không thẳng**, dù từng cặp thì thẳng. Đây là chỗ hay bị hiểu nhầm nhất: đoạn thẳng chỉ là cách tạo dữ liệu huấn luyện, còn đường sinh thật thì uốn theo những trung bình ở các giao điểm. Muốn đường sinh cũng thẳng để đi ít bước thì cần thêm việc, và [DF6](lesson:df-solver-straight) làm việc đó.

## DF5.5 | Nó có khác diffusion không?

Nếu nguồn là Gaussian thì khác ít hơn bạn tưởng. Nhìn lại $x_t=(1-t)x_0+t\,x_1$: đây cũng là "tín hiệu nhân một hệ số, cộng nhiễu nhân một hệ số", chỉ là với một lịch riêng. Tại mỗi $(x,t)$, vận tốc, score và $\epsilon$ đổi qua lại được bằng công thức tuyến tính.

Hai họ khác nhau ở ba lựa chọn: lịch, trọng số của loss theo $t$, và đại lượng mà mạng phải đoán. Cả ba đều ảnh hưởng tới kết quả thật, nên có hai cái tên là hợp lý. Chỉ có điều, câu "flow matching thay thế diffusion" dễ làm bạn tưởng phía sau là một nguyên lý mới hoàn toàn.

Chỗ flow matching thật sự rộng hơn là nguồn không cần phải là Gaussian. Bạn có thể nối ảnh mờ với ảnh nét, hoặc nối hai trạng thái của tế bào. Khi ấy không còn score theo nghĩa cũ, nhưng hồi quy vận tốc thì vẫn chạy bình thường.

## DF5.6 | Ghép cặp thế nào cũng là một lựa chọn

Ta đã ghép ngẫu nhiên từ đầu bài và chấp nhận các đường cắt nhau chằng chịt. Có nhất thiết phải vậy không? [Tong và cộng sự](https://arxiv.org/abs/2302.00482) ghép lại trong mỗi minibatch theo vận chuyển tối ưu, để điểm nhiễu đi tới một đích gần nó. Phân phối ở hai đầu vẫn đúng, còn phần dư của loss nhỏ đi và dòng thẳng hơn.

Đổi lại, batch nhỏ chỉ cho một cách ghép gần đúng. Với bài toán có điều kiện như sinh ảnh theo prompt, bạn còn phải cẩn thận để việc ghép không làm lệch phân phối của nhiễu trong từng điều kiện.

Muốn đi tiếp, [Flow Matching Guide and Code](https://arxiv.org/abs/2412.06264) là tài liệu đầy đủ nhất, có cả bản cho dữ liệu rời rạc. Trước khi mở nó, hãy tự làm lại con số $0{,}3599$ bằng tay. Bước một, tính đích trung bình: $\mathbb{E}[x_1\mid x]=\tanh\!\big(t x/(1-t)^2\big)=\tanh(0{,}4)\approx0{,}3799$. Bước hai, lấy quãng đường còn lại chia cho thời gian còn lại:

$$v=\frac{\mathbb{E}[x_1\mid x]-x}{1-t}=\frac{0{,}3799-0{,}2}{0{,}5}\approx0{,}3599$$

Chênh ở chữ số cuối là do làm tròn.

[[22 code]]
.title DF5 · Từng cặp và vận tốc chung
.prompt Tính trước vận tốc chung tại $x=0{,}2$, $t=0{,}5$ rồi mới chạy. Sau đó cho đích $+1$ được rút với xác suất $0{,}8$ thay vì một nửa, đếm lại trên các cặp mô phỏng, và đoán xem công thức $\tanh$ còn dùng được không.
.explain Chương trình đếm các cặp đi qua một điểm, đo mức sàn của loss theo $t$, rồi so hai gradient. Mọi số trong DF5.1 tới DF5.4 đều in ra ở đây. Phần chênh nhỏ giữa $0{,}367$ và $0{,}3599$ là do ta chỉ đếm một số cặp hữu hạn trong một khe hẹp quanh $x=0{,}2$.
[[/]]

[[23 conceptlab]]
% model=mc id=clab-df-flow-matching
.lens Vận tốc chung là một kỳ vọng, được ước lượng từ nhiều cặp. Tăng số mẫu và xem trung bình đứng yên dần.
[[/]]

[[24 summary]]
.items
- Hồi quy theo hiệu $x_1-x_0$ của từng cặp cho cùng gradient như hồi quy theo vận tốc chung.
- Từng cặp đi thẳng, còn dòng học được thì cong, vì ở mỗi giao điểm mạng trả lời bằng trung bình.
- Với nguồn Gaussian, flow matching và diffusion đổi qua lại được. Chúng khác nhau ở lịch, trọng số và đại lượng cần đoán.
[[/]]

[[25 reflist]]
[[/]]

[[26 quiz]]
.qs
Q: Với đường nối thẳng, flow matching bắt mạng hồi quy theo đại lượng nào?
A) $x_1-x_t$
B) $\epsilon$
*C) $x_1-x_0$
D) $x_0+x_1$
E: Trên đoạn thẳng nối hai đầu, vận tốc là hằng số và bằng hiệu của điểm cuối với điểm đầu.

Q: Tại một điểm, 69% số cặp có vận tốc $+1{,}60$ và 31% có $-2{,}40$. Mạng tối ưu trả lời gần số nào?
A) $-2{,}40$
B) $-0{,}40$
*C) $0{,}36$
D) $1{,}60$
E: Sai số bình phương nhỏ nhất ở trung bình có điều kiện: $0{,}69\times1{,}60-0{,}31\times2{,}40\approx0{,}36$. Số $-0{,}40$ là trung bình khi bạn quên trọng số.

Q: Loss của flow matching mãi không xuống dưới $1{,}0$. Nên nghĩ tới lời giải thích nào trước?
A) Quên đặt lịch nhiễu
*B) Phần dư do nhiều cặp đi qua cùng một điểm
C) Vận tốc bị sai dấu
D) Mạng quá nhỏ
E: Ngay cả mạng hoàn hảo cũng còn lại phương sai của mục tiêu, vì nó chỉ nói được một vận tốc tại mỗi chỗ.

Q: Ta huấn luyện trên các đoạn thẳng. Đường sinh ra có thẳng không?
*A) Không nhất thiết, thường là cong
B) Luôn thẳng
C) Thẳng ở mọi chiều chẵn
D) Thẳng nếu batch đủ lớn
E: Đoạn thẳng chỉ là dữ liệu huấn luyện. Lấy trung bình ở những chỗ các đường cắt nhau tạo ra một dòng cong.

Q: Vì sao loss theo cặp và loss theo vận tốc chung cho cùng một gradient?
A) Vì hai loss luôn bằng nhau
B) Vì chúng dùng cùng seed
C) Vì các cặp không cắt nhau
*D) Vì chúng lệch nhau một hằng số không phụ thuộc tham số
E: Hằng số biến mất khi lấy đạo hàm. Lab đo được $+0{,}702$ và $+0{,}703$ cho cùng một tham số.

Q: Ghép cặp theo vận chuyển tối ưu trong minibatch nhằm mục đích gì?
*A) Giảm chỗ giao cắt để dòng thẳng hơn
B) Tăng số lần gọi mạng
C) Đổi phân phối đích
D) Bỏ hẳn bước huấn luyện
E: Phân phối ở hai đầu vẫn như cũ, chỉ cách nối các điểm với nhau thay đổi.
[[/]]
