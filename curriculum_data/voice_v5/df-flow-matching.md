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
.pre DF1 về trường vận tốc và phương trình liên tục, DF3 về hồi quy theo mục tiêu nhiễu.
.next DF6 làm cho đường thẳng để đi ít bước.
[[/]]

Ở [DF1](lesson:df-transport), ta hình dung việc sinh dữ liệu như chở một đống cát từ chỗ này sang chỗ khác bằng một trường vận tốc. Câu hỏi còn bỏ ngỏ là học trường vận tốc ấy từ đâu.

## DF5.1 | Hai người đi ngược chiều gặp nhau giữa đường

Ta bắt đầu bằng cách ngây thơ nhất. Nguồn là nhiễu $\mathcal{N}(0,1)$, đích là hai điểm $-1$ và $+1$. Rút ngẫu nhiên một điểm nhiễu $x_0$ và một đích $x_1$, rồi nối chúng bằng một đoạn thẳng. Vận tốc trên đoạn ấy không đổi và bằng $x_1-x_0$. Làm vậy với rất nhiều cặp. (Coi chừng ký hiệu: ở đây $x_0$ là nhiễu và $x_1$ là dữ liệu, còn ở DF2 và DF3 thì $x_0$ là dữ liệu.)

Giờ hãy đứng ở $x=0{,}2$ lúc $t=0{,}5$, giống như đứng ở ngã tư, và nhìn những ai đi ngang qua. Lab đếm được 7.602 cặp. Khoảng 69% đang đi lên với vận tốc quanh $+1{,}60$, số còn lại đi xuống quanh $-2{,}40$. Mạng $v(x,t)$ thì chỉ được trả lời **một** con số tại chỗ này. Nó nên nói gì?

Nếu ta huấn luyện bằng sai số bình phương, câu trả lời tốt nhất là trung bình: $0{,}69\times1{,}60-0{,}31\times2{,}40\approx0{,}36$. Nghe có vẻ tệ, vì không có cặp nào đi với vận tốc ấy. Thế nhưng khi mọi điểm cùng đi theo vận tốc trung bình đó, đám cát vẫn tới đúng đích.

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

Vì sao trung bình lại đúng? [Lipman và cộng sự](https://arxiv.org/abs/2210.02747) chứng minh điều này qua hai phần. Phần một nói về cái ta muốn có: vận tốc trung bình có điều kiện tạo ra đúng dãy phân phối $p_t$. Nhớ lại phương trình liên tục ở DF1.3: nó chỉ quan tâm tới dòng chảy, tức mật độ nhân vận tốc. Dòng của các nhóm cộng được với nhau. Tại ngã tư của ta, gọi mật độ là $p$, nhóm đi lên góp $0{,}69p\times1{,}60$, nhóm đi xuống góp $-0{,}31p\times2{,}40$, tổng là $0{,}36p$. Đó đúng bằng dòng của một đám người cùng đi với vận tốc $0{,}36$, nên cát dồn hay vơi ở đâu cũng y như nhau.

Phần hai nói về cách học. Loss theo từng cặp và loss theo vận tốc chung chỉ lệch nhau một hằng số không phụ thuộc tham số. Vậy gradient của chúng giống hệt nhau, và ta được phép học từ từng cặp dù cái ta muốn là vận tốc chung.

:::slow Hằng số ấy từ đâu ra?
Cho đúng hai cặp qua một chỗ, vận tốc $1$ và $3$, trung bình là $2$. Mạng đoán $v$. Loss theo cặp là trung bình của $(v-1)^2$ và $(v-3)^2$, loss theo vận tốc chung là $(v-2)^2$. Đoán $v=0$ thì được $5$ và $4$. Đoán $v=2$: $1$ và $0$. Đoán $v=5$: $10$ và $9$. Lần nào cũng chênh đúng $1$. Hai đường cong cùng dáng, một đường được nhấc lên $1$, nên ở đâu độ dốc cũng bằng nhau.
:::

Lab kiểm tra cả hai phần. Tại $x=0{,}2$, $t=0{,}5$, công thức kín cho $\mathbb{E}[x_1\mid x]=0{,}3799$ và vận tốc $0{,}3599$; trung bình trên các cặp đi qua là $0{,}367$. Còn gradient theo một tham số thử nghiệm là $+0{,}702$ khi học từ từng cặp và $+0{,}703$ khi học từ vận tốc chung.

## DF5.3 | Loss không về 0, và điều đó bình thường

Hằng số vừa rồi hiện ra ngay trên màn hình: lần đầu huấn luyện flow matching, nhiều người thấy loss đứng ở quanh một mức rồi tưởng mã có lỗi. Mức sàn ấy có vì nhiều cặp đi qua cùng một chỗ với vận tốc khác nhau, mà mạng chỉ nói được một số. DF3.3 cũng có một mức sàn như vậy, và cùng một lý do.

Trong ví dụ của ta, loss nhỏ nhất có thể đạt là $1{,}000$ ở $t=0$, $1{,}468$ ở $t=0{,}2$, $1{,}785$ ở $t=0{,}5$ và $0{,}001$ ở $t=0{,}8$. Khúc giữa khó nhất, vì các đường cắt nhau nhiều ở đó. Gần cuối thì vị trí đã nói rõ điểm này sẽ về đâu, nên gần như hết chỗ để đoán sai.

Có hai điều rút ra khi thực hành. Thứ nhất, đừng so loss của hai mô hình lấy mẫu $t$ theo hai cách khác nhau, vì mức sàn của chúng khác nhau. Thứ hai, nếu ít tài nguyên, dồn thêm mẫu huấn luyện vào khúc giữa thường có ích, vì mục tiêu ở đó tản mát nhất, cần nhiều mẫu mới thấy rõ trung bình.

:::far Teacher chỉ đưa một token cũng dạy được như vậy
Ở [KD1](lesson:kd-distributions), cross-entropy và forward KL lệch nhau đúng entropy của teacher, một hằng số đối với student, nên chung gradient. Cũng ở bài ấy, nếu API rút ngẫu nhiên từng token theo teacher, gradient trung bình đúng bằng gradient của nhãn mềm. Đổi "token được rút" thành "cặp được rút", "phân phối của teacher" thành "vận tốc chung", bạn có flow matching: học từ từng mẫu lẻ mà ra được cái chung.
:::

## DF5.4 | Đi theo dòng đã học

Học xong, ta thả vài điểm vào dòng xem chúng trôi đi đâu. Từ bốn điểm $-1{,}5$, $-0{,}2$, $0{,}2$ và $1{,}5$, kết quả lần lượt là $-1$, $-1$, $1$, $1$. Mọi điểm âm về $-1$, mọi điểm dương về $+1$.

Hãy để ý một chuyện lạ: các cặp đã đổi. Lúc huấn luyện, điểm $-1{,}5$ được ghép ngẫu nhiên, khi thì với $-1$, khi thì với $+1$. Lúc sinh, nó luôn về $-1$. Các đường của một dòng không cắt nhau được, nên dòng đã tự gỡ rối những cặp ta ghép bừa.

Cái giá là dòng thu được **không thẳng**, dù từng cặp thì thẳng. Đây là chỗ hay bị hiểu nhầm nhất: đoạn thẳng chỉ là cách tạo dữ liệu huấn luyện, còn đường sinh thật thì uốn theo những trung bình ở các giao điểm. Muốn đường sinh cũng thẳng để đi ít bước thì cần thêm việc, và [DF6](lesson:df-solver-straight) làm việc đó.

## DF5.5 | Nó có khác diffusion không?

Nếu nguồn là Gaussian thì khác ít hơn bạn tưởng. Nhìn lại $x_t=(1-t)x_0+t\,x_1$: đây cũng là "tín hiệu nhân một hệ số, cộng nhiễu nhân một hệ số", chỉ là với một lịch riêng. Chia cả hai vế cho $t$, ta được dữ liệu cộng nhiễu có độ lệch chuẩn $\sigma=(1-t)/t$, đúng dạng ở DF3. Vì vậy tại mỗi $(x,t)$, vận tốc, score và $\epsilon$ đổi qua lại được bằng công thức tuyến tính.

Hai họ khác nhau ở ba lựa chọn: lịch, trọng số của loss theo $t$, và đại lượng mà mạng phải đoán. Cả ba đều ảnh hưởng tới kết quả thật, nên có hai cái tên là hợp lý. Chỉ có điều, câu "flow matching thay thế diffusion" dễ làm bạn tưởng phía sau là một nguyên lý mới hoàn toàn.

Chỗ flow matching thật sự rộng hơn là nguồn không cần phải là Gaussian. Bạn có thể nối ảnh mờ với ảnh nét, hoặc nối hai trạng thái của tế bào. Khi ấy không còn score theo nghĩa cũ, nhưng hồi quy vận tốc thì vẫn chạy bình thường.

## DF5.6 | Ghép cặp thế nào cũng là một lựa chọn

Ta đã ghép ngẫu nhiên từ đầu bài và chấp nhận các đường cắt nhau chằng chịt. Có nhất thiết phải vậy không? [Tong và cộng sự](https://arxiv.org/abs/2302.00482) ghép lại trong mỗi minibatch theo vận chuyển tối ưu, để điểm nhiễu đi tới một đích gần nó. Phân phối ở hai đầu vẫn đúng, còn phần dư của loss nhỏ đi và dòng thẳng hơn.

Đổi lại, batch nhỏ chỉ cho một cách ghép gần đúng. Với bài toán có điều kiện như sinh ảnh theo prompt, bạn còn phải cẩn thận để việc ghép không làm lệch phân phối của nhiễu trong từng điều kiện.

Muốn đi tiếp, [Flow Matching Guide and Code](https://arxiv.org/abs/2412.06264) là tài liệu đầy đủ nhất, có cả bản cho dữ liệu rời rạc. Trước khi mở nó, hãy tự làm lại con số $0{,}3599$ bằng tay. Bước một, tính đích trung bình. DF3.1 cho sẵn $\tanh(x/\sigma^2)$; thay $x$ bằng $x/t$ và $\sigma$ bằng $(1-t)/t$ như vừa nói, ta được $\mathbb{E}[x_1\mid x]=\tanh\!\big(t x/(1-t)^2\big)=\tanh(0{,}4)\approx0{,}3799$. Bước hai, lấy quãng đường còn lại chia cho thời gian còn lại:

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
Q: Một cặp có nhiễu $x_0=-1$, đích $x_1=2$, và ta rút trúng $t=0{,}25$. Mạng được dạy trả lời vận tốc nào tại $x_t$?
A) $2{,}25$
B) $-3{,}00$
*C) $3{,}00$
D) $0{,}75$
>A) Đây là quãng đường còn lại, từ $x_t=-0{,}25$ tới 2. Chia nó cho thời gian còn lại $0{,}75$, bạn sẽ được đúng vận tốc 3.
>B) Bạn lấy $x_0-x_1$, tức đi từ dữ liệu về nhiễu. Trong bài này, $t$ chạy từ nhiễu ở 0 tới dữ liệu ở 1.
>D) Đây là quãng đường đã đi, $0{,}25\times3$. Mạng được dạy vận tốc, và vận tốc trên đoạn thẳng không phụ thuộc $t$.
E: Mục tiêu là $x_1-x_0=2-(-1)=3$, bằng nhau ở mọi $t$. Ra $2{,}25$ là lấy đích trừ vị trí hiện tại $x_t=-0{,}25$, tức quãng đường còn lại mà quên chia cho thời gian còn lại. Ra $0{,}75$ là quãng đường đã đi, còn dấu âm là đi từ dữ liệu về nhiễu.
S: DF5.2

Q: Tại một điểm, 69% số cặp có vận tốc $+1{,}60$ và 31% có $-2{,}40$. Mạng tối ưu trả lời gần số nào?
A) $-0{,}40$
B) $1{,}60$
*C) $0{,}36$
D) $1{,}85$
>A) Bạn lấy trung bình hai vận tốc như thể hai bên đông bằng nhau. Bên đi lên đông hơn hẳn, chiếm 69%.
>B) Bạn đi theo số đông. Trả lời $1{,}60$ thì 31% số cặp còn lại bị lệch tới 4 đơn vị, và bình phương lên thì rất nặng.
>D) Bạn cộng $0{,}31\times2{,}40$ thay vì trừ. Nhóm này đi xuống, nên phải kéo trung bình xuống. Vả lại trung bình không thể vượt quá $1{,}60$.
E: Sai số bình phương nhỏ nhất ở trung bình có trọng số: $0{,}69\times1{,}60-0{,}31\times2{,}40\approx0{,}36$. Số $-0{,}40$ là trung bình khi quên trọng số, $1{,}85$ là do quên dấu trừ. Chọn $1{,}60$ là theo số đông, trong khi sai số bình phương đòi trung bình.
S: DF5.1

Q: Loss của flow matching đứng quanh một mức lớn hơn 0, và tăng gấp đôi cỡ mạng cũng không giảm. Nên nghĩ tới lời giải thích nào trước?
A) Mục tiêu bị đảo dấu nên mạng học ngược chiều
*B) Nhiều cặp đi qua cùng một chỗ với vận tốc khác nhau
C) Lịch nhiễu bị bỏ quên nên $x_t$ không đúng mức
D) Mạng vẫn chưa đủ lớn để nhớ vận tốc của từng cặp
>A) Đảo dấu mọi mục tiêu thì chúng vẫn phân tán y như cũ, nên mức sàn không đổi. Lỗi ấy lộ ra ở mẫu sinh ra, không lộ ở loss.
>C) Ở đây mức trộn đã nằm sẵn trong $x_t=(1-t)x_0+t\,x_1$, không cần lịch nhiễu riêng. Vậy là không có gì bị bỏ quên.
>D) Mạng không được cho biết mình đang ở cặp nào, nó chỉ thấy $x_t$ và $t$. Hai cặp qua cùng một chỗ thì to tới đâu cũng chỉ nói được một số.
E: Tại mỗi chỗ, mạng chỉ nói được một vận tốc, nên phần chênh giữa các cặp luôn còn lại trong loss. Mạng lớn hơn không xóa được nó, vì đầu vào chỉ có $x_t$ và $t$. Đảo dấu mục tiêu thì mẫu sinh ra đi sai chỗ, chứ mức sàn của loss vẫn y như vậy.
S: DF5.3

Q: Ta huấn luyện trên các đoạn thẳng nối ngẫu nhiên nhiễu với dữ liệu. Đường đi lúc sinh trông thế nào?
*A) Thường cong, vì mạng trả lời trung bình ở chỗ giao nhau
B) Thẳng, vì mạng học đúng vận tốc của từng đoạn thẳng
C) Thẳng khi loss chạm mức nhỏ nhất, cong khi học chưa tới
D) Thường cong, vì bộ giải ODE đi từng bước hữu hạn
>B) Ở chỗ hai đoạn giao nhau, mạng chỉ nói được một vận tốc, nên không thể đúng theo từng đoạn. Nó học trung bình của chúng.
>C) Chạm mức nhỏ nhất nghĩa là mạng đã học đúng vận tốc trung bình. Chính trường vận tốc trung bình ấy làm đường uốn cong.
>D) Đi từng bước hữu hạn chỉ gây sai số khi bám theo dòng. Bản thân dòng đã cong sẵn, bộ giải chính xác tới đâu cũng vậy.
E: Đoạn thẳng chỉ là cách tạo dữ liệu huấn luyện. Vận tốc trung bình đổi theo vị trí, nên dòng uốn cong ngay cả khi mạng hoàn hảo và bộ giải chính xác. Vì vậy hạ loss tới sàn không làm đường thẳng ra.
S: DF5.4

Q: Thứ ta muốn là vận tốc chung, nhưng ta chỉ có mục tiêu của từng cặp. Vì sao học từ từng cặp vẫn cho đúng gradient?
A) Vì hai loss có giá trị bằng nhau ở mọi tham số
B) Vì mỗi vị trí chỉ có đúng một cặp đi qua nó
C) Vì mạng được xem cả hai đầu mút của mỗi cặp
*D) Vì hai loss lệch nhau một lượng không chứa tham số
>A) Loss theo từng cặp lớn hơn, vì nó còn chứa phần chênh giữa các cặp. Thứ trùng nhau là gradient, không phải giá trị.
>B) Lab đếm được 7.602 cặp đi sát qua cùng một điểm. Nếu mỗi chỗ chỉ có một cặp thì đã chẳng cần nói tới trung bình.
>C) Mạng chỉ thấy $x_t$ và $t$. Nếu nó phải xem cả hai đầu mút thì lúc sinh sẽ bí, vì khi ấy chưa có $x_1$.
E: Lượng lệch ấy là phần chênh giữa các cặp, không phụ thuộc mạng, nên biến mất khi lấy đạo hàm. Lab đo được $+0{,}702$ và $+0{,}703$ cho cùng một tham số. Giá trị của hai loss thì khác nhau: loss theo cặp có mức sàn lớn hơn 0.
S: DF5.2

Q: Thay vì ghép ngẫu nhiên, ta ghép nhiễu với đích gần nó theo vận chuyển tối ưu trong minibatch. Điều gì thay đổi?
*A) Đường ít cắt nhau hơn, phân phối hai đầu giữ nguyên
B) Đường ít cắt nhau hơn, nhưng phân phối đích co lại
C) Phần dư của loss tăng, vì mỗi chỗ có ít cặp đi qua hơn
D) Dòng thành thẳng hoàn toàn, nên một bước là đủ
>B) Ghép lại chỉ đổi chuyện điểm nào đi với đích nào. Mỗi đích vẫn nhận đủ số điểm như cũ, nên phân phối đích không co.
>C) Bạn đúng là mỗi chỗ có ít cặp giao nhau hơn. Nhưng vì vậy vận tốc tại đó thống nhất hơn, nên phần dư giảm chứ không tăng.
>D) Thẳng hơn chưa phải là thẳng hẳn. Mỗi minibatch chỉ ghép được gần đúng, nên vẫn còn chỗ giao nhau và vẫn còn đoạn cong.
E: Chỉ cách nối các điểm thay đổi, còn các điểm ở hai đầu vẫn vậy. Ít giao nhau thì phần dư của loss nhỏ đi và dòng thẳng hơn. Nhưng batch nhỏ chỉ cho cách ghép gần đúng, nên chưa thể trông vào một bước duy nhất.
S: DF5.6
[[/]]
