@lesson ipo-estimation | IP2 | IPO trên Dữ liệu Cặp: Target 1/(2τ), Symmetry, Noisy Labels & Score Convention
@sig meaning.h3.p.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
IPO trên dữ liệu cặp: mức đích từ đâu ra?
@short
IPO: mức đích và dữ liệu thật
@lede
Trong mã nguồn IPO có một con số bí ẩn: khoảng cách giữa câu thắng và câu thua phải bằng một chia hai lần tau. Vì sao có số hai ở đó? Lời giải chỉ cần nhìn mỗi cặp theo cả hai chiều.
@studio
- Giải thích bằng hình ảnh quả bóng lăn trên đường loss: vì sao IPO có lúc kéo câu thắng *xuống*, còn DPO với nhãn cứng thì không bao giờ?
- Tự hoàn thành bình phương để ra mức đích $1/(2\tau)$, tìm khoảng cách tối ưu khi $80\%$ người chọn $A$, rồi giải ví dụ ba cặp không thể cùng thỏa mãn.
- Chọn một bản cài đặt IPO và viết một trang mô tả: cặp được lấy ra sao, trọng số thế nào, điểm được cộng hay lấy trung bình, và tham số nào đang giữ vai trò của $\tau$?
@body

[[0 meaning]]
.why IP1 cho biết policy tối ưu của IPO, nhưng loss ở đó đòi những tỉ lệ thắng mà ta không có. Bài này đi từ công thức lý tưởng tới loss dùng được với từng phiếu, rồi xem nó cư xử ra sao khi nhãn trái ngược, khi các cặp mâu thuẫn nhau và khi câu dài ngắn khác nhau.
.learn
- Suy ra mức đích $1/(2\tau)$ bằng cách nhìn một cặp theo hai chiều.
- Tính lực kéo ở hai phía của mức đích, và khoảng cách tối ưu khi người chấm bất đồng.
- Giải một ví dụ mà ba cặp không thể cùng đạt mức đích.
- Nhận ra khi nào mã nguồn lấy trung bình theo token, và vì sao khi đó $\tau$ mang nghĩa khác.
.pre IP1 về mục tiêu và nghiệm của IPO; DP3 về cách chấm điểm và mặt nạ; DP5 về một cặp được chấm nhiều lần.
.next SP1 đặt mức đích của IPO cạnh biên của SimPO; FW3 đọc mã nguồn theo phiên bản.
[[/]]

## IP2.1 | Từ tỉ lệ thắng tới từng phiếu lẻ

Loss IPO mà bạn thấy trong mã trông rất gọn. Với câu thắng $W$ và câu thua $L$, nó là

$$\Big(h_\pi(W,L)-\frac1{2\tau}\Big)^2$$

trong đó $h_\pi(W,L)$ là log-ratio so với mô hình tham chiếu của $W$ trừ của $L$. Còn ở [IP1](lesson:ipo-objective), mức đích của mỗi cặp là $(g_\mu(y)-g_\mu(z))/\tau$, phụ thuộc vào tỉ lệ thắng của hai câu. Làm sao một thứ thay đổi theo từng cặp lại biến thành một hằng số?

Làm được vậy là nhờ lấy kỳ vọng. Giả sử hai câu $y,z$ được rút **độc lập từ cùng một** $\mu$, và phiếu $I(y,z)$ bằng 1 với xác suất $p(y\succ z)$. Từng phiếu lẻ thì dĩ nhiên khác $g_\mu(y)-g_\mu(z)$. Nhưng khi nhân với $h_\pi$ rồi lấy trung bình trên mọi cặp, hai thứ cho cùng kết quả:

$$\mathbb E[h_\pi(y,z)\,I(y,z)]=\mathbb E\big[h_\pi(y,z)\,(g_\mu(y)-g_\mu(z))\big]$$

Có được điều này là nhờ $h_\pi$ là hiệu của hai số hạng, mỗi số hạng chỉ dính tới một câu, nên nó đổi dấu khi đổi chỗ hai câu; và nhờ hai chiều sở thích bù nhau.

:::slow Thử đẳng thức ấy với hai câu
Lấy ví dụ của IP1: $\mu$ chia đều, $80\%$ thích $A$, và gọi $h=h_\pi(A,B)$. Có bốn cách rút, mỗi cách $1/4$. Rút trùng câu thì $h_\pi=0$, bỏ qua. Rút $(A,B)$ thì tích trung bình là $0{,}8h$. Rút $(B,A)$ thì $h_\pi=-h$, phiếu trung bình $0{,}2$, được $-0{,}2h$. Vế trái: $\frac14(0{,}8h-0{,}2h)=0{,}15h$. Vế phải dùng hiệu điểm $0{,}3$ của IP1: $\frac14(0{,}3h+0{,}3h)=0{,}15h$. Khớp nhau.
:::

Giờ khai triển bình phương $(h_\pi-I/\tau)^2$ và $(h_\pi-(g_\mu(y)-g_\mu(z))/\tau)^2$. Hai loss có cùng phần $h_\pi^2$. Phần chéo cũng bằng nhau, theo đẳng thức trên. Chúng chỉ khác một phần không dính tới policy, nên có cùng nghiệm tối ưu. Vậy cứ thay hiệu tỉ lệ thắng bằng phiếu lẻ $I$ là được.

Lập luận này dựa vào cách rút cặp. Nếu bạn đã lọc cặp theo phần thưởng, lấy hai câu từ hai mô hình khác nhau, hoặc đổi trọng số tùy ý, dữ liệu vẫn có đủ cột "thắng" và "thua", mã vẫn chạy, nhưng nó không còn chắc chắn hướng tới policy ở IP1 nữa.

[[5 anim]]
% scene=prefloss id=anim-ipo-estimation-1
.lens Chọn IPO: quả bóng bắt đầu ở $h=3$, bên phải mức đích. Nó lăn về phía nào? Mức đích trong hình chính là $1/(2\tau)$ của bài.
[[/]]

[[6 conceptlab]]
% model=ipo id=ipo-estimation-lab-1
.lens Đặt khoảng cách nhỏ hơn rồi lớn hơn mức đích $1/(2\beta)$, và đọc dấu của gradient. Ở bảng này $\beta$ chính là $\tau$ của bài.
[[/]]

## IP2.2 | Số hai ở mẫu số từ đâu ra

Thay phiếu vào thì mức đích của một cặp là $I/\tau$, tức $1/\tau$ khi thắng và 0 khi thua. Chưa thấy số hai đâu. Nó xuất hiện khi ta để ý rằng một phiếu "$W$ thắng $L$" thật ra cho hai mẩu thông tin. Nhìn xuôi: $(W,L)$ có phiếu 1. Nhìn ngược: $(L,W)$ có phiếu 0. Gọi $h=h_\pi(W,L)$ thì chiều ngược lại là $-h$. Chiều xuôi muốn $h$ bằng $1/\tau$, chiều ngược muốn $-h$ bằng 0. Lấy trung bình hai yêu cầu, bên trong là $h^2-h/\tau+1/(2\tau^2)$, rồi gom thành một bình phương:

[[9 formula]]
% công thức (giữ nguyên): \frac12\left[(h-\tau^{-1})^2+h^2\right]=\left(h-\frac{1}{2\tau}\right)^2+\frac{1}{4\tau^2}
.cap Một chiều kéo về $1/\tau$, chiều kia kéo về 0, nên chúng gặp nhau ở chính giữa.
[[/]]

Số hai chỉ là điểm giữa của hai yêu cầu ấy. Phần dư $1/(4\tau^2)$ không chứa policy nên bỏ đi được khi tối ưu, dù giá trị loss có lệch một hằng số.

Đặt mức đích là $c=1/(2\tau)$. Đạo hàm của loss theo $h$ là $2(h-c)$. Lấy $\tau=1$, tức $c=0{,}5$:

- $h=0$: loss $0{,}25$, đạo hàm $-1$, nên khoảng cách được đẩy lên.
- $h=0{,}5$: loss và đạo hàm đều bằng 0, đứng yên.
- $h=1$: loss $0{,}25$, đạo hàm $+1$, nên khoảng cách bị kéo xuống.

Trường hợp cuối đáng dừng lại. Câu thắng vẫn là câu thắng, mà IPO lại giảm khoảng cách. DPO với nhãn cứng không bao giờ làm vậy; nó chỉ đẩy nhẹ dần.

Loss bình phương cũng có cái giá của nó: cặp càng xa mức đích thì lực càng lớn, không có giới hạn trên. Ở [DP2](lesson:dpo-gradients), một cặp gán nhầm nhãn kéo mô hình với lực tối đa là $\beta$. Ở đây, cũng cặp ấy nếu nằm rất xa mức đích có thể kéo mạnh hơn nhiều. Vậy mức đích hữu hạn không đồng nghĩa với miễn nhiễm trước nhãn sai.

## IP2.3 | Khi tám người chọn A, hai người chọn B

Với một phiếu, IPO nhắm tới $c$. Với nhiều phiếu trái chiều thì sao? Giữ cố định thứ tự $A,B$ và gọi $h=h(A,B)$. Người chọn $A$ kéo $h$ về $c$, người chọn $B$ kéo $h$ về $-c$. Nếu tỉ lệ chọn $A$ là $p$:

[[14 formula]]
% công thức (giữ nguyên): L(h)=p(h-c)^2+(1-p)(-h-c)^2,\qquad h^*=(2p-1)c
.cap Khoảng cách tối ưu là trung bình có trọng số của hai mức đích $c$ và $-c$: càng đồng thuận, càng gần $c$.
[[/]]

Muốn tự kiểm tra, cho đạo hàm bằng 0: $2p(h-c)+2(1-p)(h+c)=0$, gom lại được $h=pc-(1-p)c=(2p-1)c$. Loss bình phương luôn dừng ở trung bình như vậy, đúng điều [PB2](lesson:pb-moments) đã chỉ ra cho lời đoán tốt nhất.

Với $p=0{,}8$ và $\tau=1$, $h^*=0{,}6\times0{,}5=0{,}3$, khớp đúng ví dụ ở IP1. Loss tại đó là $0{,}8\times(-0{,}2)^2+0{,}2\times(-0{,}8)^2=0{,}032+0{,}128=0{,}16$. Nó không về 0 được, vì không có $h$ nào chiều được cả hai nhóm người. Nếu loss của bạn chững lại ở một mức dương, có thể đó chỉ là mức bất đồng có sẵn trong nhãn.

Có hai cách đọc sai hay gặp. Một là tính $\sigma(h^*)$ rồi mong nó bằng $0{,}8$. Kiểu đọc ấy là của DPO, nơi sigmoid của margin khớp với tỉ lệ phiếu như ở [DP5](lesson:dpo-noise-evaluation); IPO chỉ lấy trung bình hai mức đích. Hai là nghĩ $h=0$ nghĩa là hai câu có xác suất bằng nhau. Thật ra nó chỉ nghĩa là policy giữ nguyên tỉ lệ $q_A/q_B$ của mô hình tham chiếu.

## IP2.4 | Ba cặp không thể cùng hài lòng

Loss không về 0 còn một lý do nữa, có mặt ngay cả khi mọi người đồng lòng. Giả sử dữ liệu nói $A>B$, $B>C$ và $A>C$. Hoàn toàn nhất quán, chẳng có vòng tròn nào. Thế mà IPO vẫn không thỏa mãn được cả ba.

Lý do là khoảng cách cộng được: đi từ $A$ tới $C$ bằng đi từ $A$ tới $B$ rồi từ $B$ tới $C$. Nếu hai chặng đầu đều bằng $0{,}5$ thì cả quãng phải bằng $1$, trong khi IPO đòi $h_{AC}$ cũng bằng $0{,}5$. Với ba cặp có trọng số bằng nhau, nghiệm tốt nhất là thỏa hiệp. Lấy mô hình tham chiếu đều và điểm $[1/3;\ 0;\ -1/3]$, ba khoảng cách là $[1/3;\ 1/3;\ 2/3]$. Hai cặp đầu thiếu $1/6$, cặp cuối thừa $1/6$, và loss trung bình là $1/36$. Bạn có thể tự kiểm tra bằng cách giải bài toán với hai ẩn $h_{AB}$ và $h_{BC}$.

Hãy nhớ hình ảnh này khi thấy một cặp bị *giảm* khoảng cách trong lúc huấn luyện. Có thể mã không hề đảo nhãn; cặp ấy chỉ đang nhường cho những cặp khác nối với nó. Với transformer, các câu còn dùng chung tham số nên việc nhường qua nhường lại càng phức tạp.

:::far Thỏa hiệp ấy là một phép chiếu
Ghép ba khoảng cách $(h_{AB},h_{BC},h_{AC})$ thành một vector. Vì khoảng cách cộng được, các vector làm được nằm trên một mặt phẳng, còn đích $(\frac12,\frac12,\frac12)$ nằm ngoài. IPO chọn điểm gần nhất trên mặt phẳng, đúng bài toán least squares ở [LA2](lesson:la-projection). Phần dư $(\frac16,\frac16,-\frac16)$ vuông góc với mặt phẳng, bạn thử kiểm tra. Đổi nhãn cặp cuối thành $C>A$ để có vòng tròn, đích thành $(\frac12,\frac12,-\frac12)$. Nó vuông góc hẳn với mặt phẳng, hình chiếu bằng 0, và policy đứng yên ở $q$, khớp với IP1.
:::

## IP2.5 | Mã nguồn chia cho độ dài, bài toán thì không

Mọi thứ ta suy ra tới giờ dùng log-xác suất của cả câu, tức tổng qua các token. Nhưng ở phiên bản TRL được ghim, nhánh IPO chia điểm của mỗi câu cho độ dài của nó trước khi tính bình phương. Ghi chú trong mã cho biết đây là quy ước triển khai đã trao đổi với nhóm tác giả. Vậy phần lý thuyết thuộc về dạng tổng, còn thứ bạn chạy là dạng trung bình, và khi hai câu dài ngắn khác nhau thì chia độ dài có thể đổi cả dấu của khoảng cách, như ví dụ $+0{,}5$ thành $-0{,}5$ ở DP3.

Thêm một chỗ dễ vấp nữa: API gọi tham số là `beta`, bài báo gọi là $\tau$. Hãy đối chiếu qua công thức: mức đích là một chia cho hai lần hệ số ấy. Đừng vì cùng tên `beta` mà chép giá trị từ DPO, SimPO hay KTO sang.

## IP2.6 | Chuẩn bị dữ liệu cho IPO

Có một ý tưởng nghe rất hợp lý: từ mỗi cặp, đảo chỗ hai câu để có thêm một dòng dữ liệu. Nếu dòng mới vẫn được coi là "câu đứng trước thắng" với mức đích $c$, bạn vừa bảo mô hình rằng $A$ hơn $B$ và $B$ hơn $A$. Hai yêu cầu ấy triệt tiêu nhau. Chiều ngược đã nằm sẵn trong mức đích $1/(2\tau)$, không cần thêm lần nữa.

Các cặp trùng lặp, hoặc nhiều cặp tách ra từ cùng một bảng xếp hạng, cũng âm thầm tăng trọng số cho vài prompt. Vì thế hãy lưu mã của prompt và của từng câu, chiều của nhãn, cách rút cặp, trọng số và nguồn nhãn.

Lab dưới đây kiểm lại phép hoàn thành bình phương, khoảng cách tối ưu khi bất đồng, và ví dụ ba cặp. Sau đó hãy đổi $\tau$ hoặc trọng số rồi tự giải lại. Khi chuyển sang mô hình thật, đừng quên rằng loss bình phương nhỏ chỉ nói mô hình tới gần mức đích. Nó có trả lời hay hơn hay có quên kỹ năng cũ không thì phải đo riêng.

[[25 code]]
.title IP2 · Mức đích, bất đồng và thỏa hiệp
.prompt Với $\tau=1$, tính tay loss và đạo hàm tại $h=0;\ 0{,}5;\ 1$. Tìm $h^*$ và loss nhỏ nhất khi $p=0{,}8$. Cuối cùng, giải bài toán ba cặp với hai ẩn và so với điểm $[1/3;\ 0;\ -1/3]$.
.explain Dòng "symmetric minus reduced" phải là cùng một hằng số ở mọi $h$, đúng bằng $1/(4\tau^2)$. Lab chỉ thay số vào công thức, không chạy autograd hay huấn luyện mô hình.
[[/]]

## IP2.7 | Cùng một mức đích, câu ngắn gánh nặng hơn

Trở lại dạng tổng để thấy độ dài ảnh hưởng thế nào. Với $\tau=0{,}1$, mức đích là $1/(2\times0{,}1)=5$ nat cho cả câu. (Nat là đơn vị của log-xác suất khi dùng log tự nhiên.)

Nếu hai câu trong cặp khác nhau ở 10 token, mỗi token gánh trung bình $0{,}5$ nat, tức tỉ lệ xác suất phải đổi khoảng $e^{0{,}5}\approx1{,}65$ lần. Đó là một thay đổi rõ rệt. Nếu chúng khác nhau ở 500 token, mỗi token chỉ cần $0{,}01$ nat, tức đổi khoảng $1\%$, gần như không cảm thấy.

Vậy cùng một $\tau$ có thể rất mạnh với câu trả lời một dòng và rất nhẹ với lời giải dài. Nếu dữ liệu của bạn trộn cả hai, hãy vẽ phần lệch so với mức đích theo nhóm độ dài. Nhóm ngắn luôn vượt còn nhóm dài luôn thiếu là dấu hiệu $\tau$ đang phải dung hòa hai bài toán khác nhau.

Còn với thư viện lấy trung bình theo token, mức đích 5 áp lên *trung bình mỗi token*, một đòi hỏi lớn hơn hẳn. Vì vậy trước khi chép $\tau$ từ một báo cáo, hãy tìm xem họ **cộng hay lấy trung bình**. Khi độ dài câu thay đổi, không có một hằng số chung nào quy đổi được hai cách.

[[30 summary]]
.items
- Mức đích $c=1/(2\tau)$ là điểm giữa của hai chiều trong cùng một cặp. Nó không phải là một xác suất thắng.
- Đạo hàm $2(h-c)$ kéo khoảng cách xuống khi đã vượt mức đích. Người chấm bất đồng hay các cặp vướng nhau đều khiến loss không về 0.
- Nhiều bản cài đặt lấy điểm trung bình mỗi token. Hãy ghi rõ, vì khi đó $\tau$ mang nghĩa khác.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Với $\tau=1$ và $h=1$, đạo hàm của $(h-1/(2\tau))^2$ theo $h$ là bao nhiêu?
A) $-1$
B) $0$
*C) $+1$
D) $+2$
E: $2(1-0{,}5)=1$. Đạo hàm dương nên bước giảm gradient kéo khoảng cách xuống, về phía $0{,}5$.

Q: Một cặp có $80\%$ người chọn $A$, mức đích $c=0{,}5$. Khoảng cách tối ưu và loss trung bình nhỏ nhất là bao nhiêu?
A) $0{,}5$ và $0$
B) $0{,}8$ và $0{,}16$
C) $0{,}3$ và $0$
*D) $0{,}3$ và $0{,}16$
E: $h^*=(2\times0{,}8-1)\times0{,}5=0{,}3$. Thay vào hai chiều nhãn, loss còn $0{,}16$ vì không khoảng cách nào làm hài lòng cả hai nhóm.

Q: Ba cặp $A>B$, $B>C$, $A>C$ cùng có mức đích $c>0$. Có bộ điểm nào đạt cả ba không?
*A) Không, vì $h_{AC}=h_{AB}+h_{BC}$
B) Có, đặt mọi khoảng cách bằng $c$
C) Có, nếu đổi tên $\tau$ thành $\beta$
D) Có, nếu đảo cả ba nhãn
E: Hai cặp đầu buộc $h_{AC}=2c$, còn cặp thứ ba đòi $h_{AC}=c$. Nghiệm tốt nhất là một thỏa hiệp.

Q: Bạn thấy nhánh IPO trong mã nguồn chia điểm cho độ dài câu. Nên làm gì?
A) Yên tâm, lý thuyết trên tổng vẫn đúng nguyên vẹn
*B) Ghi lại quy ước này và đối chiếu tham số qua công thức của mức đích
C) Kết luận IPO không dùng mô hình tham chiếu
D) Bỏ EOS khỏi phần được chấm cho đơn giản
E: Cùng tên IPO vẫn có thể có hai cách tính điểm. Khi câu dài ngắn khác nhau, cộng và lấy trung bình cho khoảng cách khác nhau.

Q: Mức đích là 5 nat cho cả câu, và hai câu khác nhau ở 500 token. Trung bình mỗi token phải đổi bao nhiêu nat?
A) $5$
B) $0{,}5$
C) $0{,}1$
*D) $0{,}01$
E: $5/500=0{,}01$ nat, tức xác suất mỗi token chỉ đổi khoảng $1\%$.

[[/]]
