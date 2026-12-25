@lesson n-dl | N2 | Deep Learning cơ bản: nơ-ron, MLP, CNN, RNN và vì sao Transformer thắng
@sig meaning.p.h3.mathdeep.anim.conceptlab.h3.cards2.viz.h3.p.p.anim.h3.p.key.gpulab.summary.reflist.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.code.reflist.h3.p.p.quiz
@title
Deep Learning cơ bản: nơ-ron, MLP, CNN, RNN và vì sao Transformer thắng
@short
Deep Learning cơ bản
@lede
Hồi quy logistic chỉ kẻ được đường thẳng. Vậy mà chỉ cần xen giữa các lớp "đường thẳng" một phép bẻ cong rất đơn giản, ta có một cỗ máy nhận ra được áo, giày và mặt chữ. Phép bẻ cong ấy làm được gì, và vì sao người ta đi từ CNN, RNN tới Transformer?
@studio
- Một bạn hỏi vì sao CNN dùng cùng một bộ lọc ở mọi vị trí mà vẫn nhận ra vật ở các chỗ khác nhau. Bạn giải thích thế nào, và khi nào thì dịch ảnh đi một pixel lại cho kết quả không dịch theo?
- Tự suy gradient theo vùng ảnh và theo bộ lọc cho một cửa sổ, rồi cho hai cửa sổ chồng lên nhau. Sau đó hoàn thiện bản có chỗ trống mà không mở lời giải.
- Thiết kế ba ca kiểm tra nhỏ để bắt lỗi trong một bản cài tích chập của người khác: ảnh không vuông, cửa sổ chồng lấp, và max-pool có hai giá trị lớn nhất bằng nhau. Mỗi ca bắt được lỗi nào?
@body

[[0 meaning]]
.why Deep learning là xếp chồng nhiều lớp, mỗi lớp gồm một phép tuyến tính và một phép bẻ cong. Hiểu vì sao cần bẻ cong, vì sao CNN hợp với ảnh, và vì sao Transformer thay RNN, bạn sẽ đọc được hầu hết các kiến trúc hiện đại và hiểu vì sao chúng chạy tốt trên GPU như B300.
.learn
- Giải thích một MLP làm gì, hàm kích hoạt để làm gì, và vì sao gradient có thể teo mất trong mạng sâu.
- Nói được ba ý tưởng của CNN: nhìn cục bộ, dùng chung trọng số, và pooling.
- Giải thích vì sao Transformer thay thế RNN trong phần lớn bài toán ngôn ngữ.
.pre N1 cho hồi quy tuyến tính và logistic, chính là một nơ-ron chưa ghép với ai. F5 cho backprop, cách khởi tạo và đường tắt residual, ba thứ giữ cho mạng sâu còn học được.
.next B3 hỏi mô hình uốn được theo dữ liệu thì có thật sự hiểu bài không. F6 và F7 dựng attention rồi cả khối Transformer, N5 ghép các khối ấy thành một GPT.
[[/]]

Bài N1 dừng lại ở một giới hạn: hồi quy logistic chỉ tách được hai lớp bằng một đường thẳng. Để đi tiếp, ta lấy chính nó làm viên gạch. Một **nơ-ron nhân tạo** tính tổng có trọng số của đầu vào, giống hệt hồi quy tuyến tính, rồi đưa kết quả qua một hàm phi tuyến gọi là **hàm kích hoạt**. Nhiều nơ-ron đứng cạnh nhau tạo thành một *lớp*, viết gọn được bằng một phép nhân ma trận. Xếp nhiều lớp nối tiếp nhau thì thành deep learning.

## N2.1 | MLP và vì sao cần phi tuyến

Một viên gạch thì chưa hơn gì N1, vậy ta thử đặt hai viên cạnh nhau. Đầu vào là một con số $x$. Nơ-ron thứ nhất tính $\max(0,x)$, nơ-ron thứ hai tính $\max(0,-x)$, rồi lớp sau cộng hai kết quả lại. Tại $x=3$ ta được $3+0=3$, tại $x=-2$ ta được $0+2=2$. Đó là $|x|$, một hình chữ V mà không đường thẳng nào vẽ nổi. Phép $\max(0,\cdot)$, thay số âm bằng 0, có tên là ReLU.

MLP là cách ghép ấy, viết cho đầu vào nhiều chiều.

[[3 mathdeep]]
% công thức (giữ nguyên): h=\phi(W_1x+b_1),\qquad \hat{y}=W_2h+b_2
.name Mạng nhiều lớp (MLP) hai tầng
.read
- W_1x+b_1 :: Lớp tuyến tính đầu tiên. Nó đưa đầu vào sang một không gian "ẩn", thường có nhiều chiều hơn.
- \phi(\cdot) :: Hàm kích hoạt phi tuyến như ReLU hay GELU, áp dụng riêng cho từng phần tử.
- W_2h+b_2 :: Lớp tuyến tính thứ hai, đọc kết quả ra từ không gian ẩn.
.whole Hai lớp tuyến tính kẹp một phép bẻ cong ở giữa. Bạn sẽ gặp lại đúng cấu trúc này trong khối MLP của Transformer (bài F7).
.intuition Hình chữ V ở trên ứng với $W_1=(1,-1)^\top$, $W_2=(1,1)$, hai bias bằng 0 và $\phi$ là ReLU. Bỏ $\phi$ đi thì hai lớp gộp lại chỉ còn một phép tuyến tính với ma trận $W_2W_1$, ở đây là $1\cdot1+1\cdot(-1)=0$. Chữ V xẹp thành một đường nằm ngang. Xếp thêm bao nhiêu lớp cũng vậy, vì tích của các ma trận vẫn là một ma trận (bài B1).
.origin Định lý xấp xỉ vạn năng (Cybenko 1989, Hornik 1991) nói rằng một MLP một tầng ẩn đủ rộng xấp xỉ được mọi hàm liên tục trên một miền compact, với giả định phù hợp về hàm kích hoạt. Định lý chỉ bảo rằng bộ trọng số ấy tồn tại. Nó không cho biết cần bao nhiêu dữ liệu để tìm ra, và trong thực tế mạng sâu thường học hiệu quả hơn mạng chỉ rộng.
[[/]]

[[4 anim]]
% scene=backprop id=anim-n-dl-1
.lens Số đi tới, gradient đi về. Mạng sâu chỉ lặp lại đúng quy tắc này nhiều lần.
[[/]]

[[5 conceptlab]]
% model=gradient id=n-dl-lab-1
.lens Đổi learning rate hoặc độ cong của mặt loss. Hãy tìm ba bước: một bước làm loss giảm, một bước nhảy qua nhảy lại, và một bước làm loss tăng.
[[/]]

## N2.2 | Chọn phép bẻ cong nào?

Về lý thuyết, hàm phi tuyến nào cũng giúp mạng thoát khỏi đường thẳng. Khác biệt lộ ra lúc học: gradient phải đi ngược qua mọi lớp, và ở mỗi lớp nó bị nhân với đạo hàm của hàm kích hoạt. Nếu mỗi lần nhân chỉ giữ lại một phần tư, thì sau 20 lớp phần còn lại chỉ cỡ $0{,}25^{20}\approx10^{-12}$. Các lớp đầu gần như không nhận được tín hiệu nào để học.

[[7 cards2]]
.cards
- Sigmoid và tanh :: Mượt, nhưng "bão hòa": ở hai đầu, đạo hàm gần bằng 0. Đạo hàm của sigmoid lớn nhất cũng chỉ $0{,}25$, nên qua nhiều lớp gradient teo rất nhanh. Hiện tượng này gọi là vanishing gradient.
- ReLU: $\max(0,x)$ :: Đạo hàm bằng 1 ở vùng dương nên gradient đi qua nhiều lớp dễ hơn, và tính rất rẻ. Điểm yếu: một nơ-ron luôn nhận đầu vào âm sẽ "chết", tức là không học được nữa.
- GELU và SiLU (Swish) :: Phiên bản mượt của ReLU, có trong hầu hết Transformer hiện đại: GELU trong GPT, SiLU trong khối SwiGLU của LLaMA (bài F7).
[[/]]

Mỗi lớp còn nhân với trọng số của nó, nên độ lớn của trọng số lúc khởi tạo cũng quyết định tín hiệu phình ra hay tắt đi. F5.5 đã tính ra mức vừa đủ cho ReLU là $\operatorname{Var}(W)=2/n$, với $n$ là số đầu vào của lớp. Kéo thử ra khỏi mức 2 xem 20 lớp phóng đại sai lệch ấy tới đâu.

[[8 viz]]
% id=initdepth
[[/]]

## N2.3 | CNN: tận dụng cấu trúc không gian của ảnh

Muốn đưa một bức ảnh vào MLP, bạn phải duỗi nó thành một hàng dài các con số. Từ lúc đó mạng không còn biết pixel nào nằm cạnh pixel nào. Thật phí, vì cạnh, góc hay hoa văn đều là chuyện của những pixel đứng gần nhau.

**Mạng tích chập (CNN)** giữ nguyên bức ảnh và trượt một bộ lọc nhỏ, chẳng hạn $3\times3$, trên khắp mặt ảnh. Ở mỗi chỗ dừng, nó nhân từng ô của bộ lọc với pixel nằm bên dưới rồi cộng lại, giống một nơ-ron nhìn qua ô cửa nhỏ. Cách làm này gói ba ý tưởng. Mỗi đầu ra chỉ nhìn một vùng nhỏ, gọi là *kết nối cục bộ*. Cùng một bộ lọc được dùng ở mọi vị trí, gọi là *chia sẻ trọng số*: bộ lọc phát hiện cạnh dọc ở góc trái thì cũng có ích ở góc phải. Cuối cùng, *pooling* gộp mỗi nhóm ô cạnh nhau thành một số, chẳng hạn lấy số lớn nhất, nên ảnh nhỏ dần và các lớp sau nhìn được vùng rộng hơn.

Bản đồ đầu ra lớn bằng số chỗ bộ lọc đứng được. Trên một hàng 5 pixel, bộ lọc rộng 3 đứng được ở $5-3+1=3$ chỗ. Tổng quát, với đầu vào kích thước $n$, bộ lọc kích thước $k$, padding $p$ (số pixel đệm mỗi bên) và bước trượt $s$, kích thước đầu ra là

$$\left\lfloor\frac{n+2p-k}{s}\right\rfloor+1$$

Chia sẻ trọng số tiết kiệm tới mức nào? Lấy một lớp tích chập $3\times3$ từ 32 lên 64 kênh. Mỗi kênh ra có một bộ lọc riêng, và bộ lọc ấy nhìn cả 32 kênh vào nên gồm $32\times9$ trọng số. Nhân cho 64 bộ lọc rồi thêm 64 bias, ta có $32\times64\times9+64=18\,496$ tham số, dù ảnh lớn cỡ nào. Một lớp nối đầy đủ giữa hai khối cùng kích thước sẽ cần tới hàng triệu.

Ta đã cài sẵn vào mạng một giả định về dữ liệu ảnh, và giả định đúng thì mạng học nhanh hơn với ít ví dụ hơn. Giả định kiểu này gọi là **thiên kiến quy nạp** (inductive bias).

Muốn nhìn được cả bức ảnh, CNN phải xếp nhiều lớp, và tín hiệu lại dễ phình hoặc tắt. Cách chữa quen thuộc là đường tắt residual ở F5.6: mỗi khối giữ nguyên đầu vào $x$ rồi cộng thêm phần $F(x)$ nó tính được.

[[12 anim]]
% scene=residual id=anim-n-dl-2
.lens Mạng càng sâu thì tín hiệu càng dễ phình ra hoặc tắt đi. Xem điều gì xảy ra với 48 nhánh residual khi đổi cách khởi tạo.
[[/]]

## N2.4 | RNN, LSTM và vì sao Transformer thay thế chúng

Ảnh có hàng xóm, còn câu văn có trước có sau. **RNN** đọc chuỗi theo đúng cách ta đọc sách: từng phần tử một, vừa đọc vừa cập nhật một bản ghi nhớ gọi là trạng thái ẩn, $h_t=\phi(Wh_{t-1}+Ux_t)$. Ở đây $x_t$ là phần tử thứ $t$, còn $W$ và $U$ là hai ma trận dùng chung cho mọi bước.

Cách đọc này vướng hai chỗ. Chỗ thứ nhất là trí nhớ: để học được mối liên hệ giữa từ đầu và từ cuối, gradient phải đi ngược qua hàng trăm bước thời gian, nên dễ teo mất hoặc bùng nổ. LSTM (Hochreiter và Schmidhuber, 1997) thêm các "cổng" để giữ thông tin lâu hơn. Chỗ thứ hai là tốc độ: bước sau phải chờ bước trước, nên GPU phần lớn thời gian ngồi không.

**Transformer** (bài F6 và F7) gỡ cả hai. Attention cho mỗi token nhìn thẳng vào các token khác, nên đường đi của gradient rất ngắn. Khi huấn luyện, mọi vị trí được tính song song, đúng kiểu việc mà phần cứng như B300 làm giỏi nhất.

:::far RNN là một mạng rất sâu
Duỗi RNN theo thời gian, bạn được một mạng có số lớp bằng độ dài chuỗi, lớp nào cũng dùng chung một $W$. Vậy phép nhân $c^L$ ở F5.5 quay lại, với $L$ là số token. LSTM và residual chữa bằng cùng một mẹo: cập nhật bằng phép *cộng*, để cái cũ đi qua mà không bị nhân với ma trận trọng số. LSTM có thêm cổng quên, quyết định giữ bao nhiêu phần của cái cũ.
:::

:::key Bắt đầu huấn luyện một mạng sâu từ đâu?
Hãy chọn cách khởi tạo hợp với hàm kích hoạt, rồi chọn optimizer và learning rate bằng tập validation. Sau đó mới cân nhắc normalization, residual, regularization và mixed precision theo từng kiến trúc. Đây là điểm xuất phát cho lab, và không phải mạng nào cũng cần đủ các món. Chẳng hạn He init được thiết kế cho họ ReLU, đừng áp nguyên xi cho mọi Transformer.
:::

[[16 gpulab]]
.goal Tự mắt thấy gradient teo đi trong mạng sigmoid 20 lớp. Sau đó huấn luyện một MLP và một CNN trên 60.000 ảnh thời trang để xem tích chập lợi hơn ở đâu.
.expect Gradient ở lớp đầu của mạng sigmoid nhỏ hơn mạng ReLU nhiều bậc độ lớn. MLP đạt khoảng 88–90% độ chính xác, CNN đạt khoảng 91–92% với ít tham số hơn. Lần chạy đầu sẽ tải FashionMNIST nên cần có mạng.
.map
- N2.2 · Vanishing gradient :: `first_layer_grad` dựng mạng 20 lớp, lan truyền ngược rồi đo độ lớn gradient ở lớp **đầu tiên**. Đạo hàm của sigmoid không vượt quá $0{,}25$, nhân qua 20 lớp thì con số in ra nhỏ hơn hẳn ReLU.
- Bài P1 · Dữ liệu trên GPU :: Toàn bộ 60.000 ảnh (khoảng 190 MB) được chuẩn hóa và đưa lên GPU một lần. Lấy một batch chỉ còn là một phép chọn chỉ số, CPU không phải chuyển dữ liệu liên tục.
- N2.1 · MLP :: `Flatten` duỗi ảnh $28\times28$ thành vector 784 chiều. Từ đây MLP không còn biết pixel nào nằm cạnh nhau.
- N2.3 · CNN :: Hai lớp tích chập $3\times3$ với padding 1 giữ nguyên kích thước, mỗi lần max-pool thì chia đôi. Chú thích shape trong code theo đúng công thức $\lfloor(n+2p-k)/s\rfloor+1$. Dòng cuối in 18.496, khớp với con số ta vừa tính.
- Key · Công thức huấn luyện :: Hàm `run` dùng AdamW, xáo dữ liệu mỗi epoch, bật autocast bf16, và gọi `eval()` cùng `no_grad()` khi kiểm tra, đúng các bước ở bài P2 và P3.
[[/]]

[[17 summary]]
.items
- Bỏ phi tuyến đi thì bao nhiêu lớp tuyến tính cũng gộp lại thành một. ReLU và GELU để gradient đi qua nhiều lớp dễ hơn sigmoid.
- CNN dùng một bộ lọc nhỏ cho mọi vị trí, nên ít tham số và nhận ra cùng một mẫu ở nhiều nơi trong ảnh.
- RNN phải đọc tuần tự và gradient phải đi qua nhiều bước. Transformer có đường gradient ngắn và huấn luyện song song được.
[[/]]

[[18 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## N2.5 | Kiểm lại bằng tay: phi tuyến, khởi tạo và lab 20 lớp

Ở N2.1 ta nói hai lớp tuyến tính gộp thành một. Hãy viết ra cho chắc, kể cả phần bias:

$$W_2(W_1x+b_1)+b_2=(W_2W_1)x+(W_2b_1+b_2)$$

Vẫn là một ma trận nhân $x$ cộng một hằng số. Đặt ReLU vào giữa thì khác: tùy dấu của $W_1x+b_1$ mà mỗi nơ-ron bật hay tắt, nên không gian đầu vào bị cắt thành nhiều miền, mỗi miền có một ánh xạ tuyến tính riêng. Chữ V ở N2.1 có hai miền: $x$ ở bên phải số 0, $-x$ ở bên trái. Mạng nhờ vậy biểu diễn được nhiều thứ hơn. Còn optimizer có tìm ra bộ trọng số tốt hay không, và mô hình có làm đúng trên dữ liệu mới hay không, lại là hai câu hỏi khác.

Khi đọc kết quả lab 20 lớp, bạn cũng nên cẩn thận. Độ lớn gradient còn phụ thuộc cách khởi tạo, độ rộng của lớp và dữ liệu, chứ không riêng gì hàm kích hoạt. ReLU khởi tạo dở cũng làm gradient teo. Muốn so sánh công bằng, hãy chạy thêm một lượt với He init cho ReLU và một cách khởi tạo hợp với sigmoid. Nếu muốn đọc nguồn gốc của He init, đây là [bài báo của He và cộng sự](https://arxiv.org/abs/1502.01852).

Còn một phép tính nhỏ để khớp shape trong lab. Ảnh 28 pixel, bộ lọc 3, padding 1, stride 1 cho ra $28+2-3+1=28$. Max-pool 2 đưa xuống 14. Lớp tích chập sau giữ nguyên 14, pool lần nữa còn 7. Đó là lý do lớp cuối nhận đúng $64\times7\times7$ con số.

## N2.6 | Tính tay một phép tích chập trước khi gọi thư viện

FashionMNIST cho bạn thấy cả quy trình huấn luyện, nhưng khi có lỗi bên trong phép tích chập thì accuracy không chỉ ra được lỗi nằm ở đâu. Ta thu nhỏ bài toán tới mức tính nhẩm được: ảnh $2\times2$, bộ lọc $2\times2$, stride 1, không padding.

$$\begin{bmatrix}1&2\\3&4\end{bmatrix}\ \text{và}\ \begin{bmatrix}1&0\\0&-1\end{bmatrix}:\qquad 1\cdot1+2\cdot0+3\cdot0+4\cdot(-1)=-3$$

Phép nhân từng ô rồi cộng này có tên chính xác là cross-correlation. Tích chập trong sách toán còn lật bộ lọc trước khi nhân, và với ví dụ này sẽ cho $3$ thay vì $-3$. Lớp `Conv2d` của các thư viện thường dùng cách không lật, dù vẫn mang tên "conv". Khi so hai bản cài đặt lệch nhau, đây là chỗ nên kiểm tra đầu tiên.

Với ảnh $H\times W$ và bộ lọc $K_h\times K_w$, bạn tính riêng cho từng chiều, chẳng hạn chiều cao là $\lfloor(H+2P-K_h)/S\rfloor+1$. Dấu làm tròn xuống có nghĩa là vài pixel ở rìa có thể bị bỏ qua khi phép chia không hết.

Chia sẻ trọng số còn đem lại một tính chất đẹp: dịch vật trong ảnh thì bản đồ đầu ra dịch theo. Tính chất này đúng ở phần giữa ảnh. Ở gần mép, hoặc khi có stride và pooling, dịch một pixel có thể cho kết quả không dịch đúng một pixel.

## N2.7 | Lan truyền ngược: cửa sổ chồng nhau thì phải cộng dồn

Chiều đi thì dễ, chiều về mới hay sai. Bắt đầu với một cửa sổ: đầu ra là tích vô hướng của vùng ảnh với bộ lọc. Gọi $g$ là gradient từ phía trên truyền xuống đầu ra ấy. Gradient theo vùng ảnh là $g$ nhân bộ lọc, còn gradient theo bộ lọc là $g$ nhân vùng ảnh.

Khi có nhiều cửa sổ, một pixel có thể nằm trong hai cửa sổ, và mọi cửa sổ dùng chung một bộ lọc. Đây là quy tắc ở BP1: giá trị nào được dùng ở nhiều chỗ thì lượt về phải **cộng dồn** phần gửi về từ mọi chỗ ấy.

Thử một hàng ba pixel $[1,2,3]$ với bộ lọc $[1,-1]$, gradient từ trên xuống là $[1,10]$. Cửa sổ đầu góp $[1,-1]$ vào hai pixel đầu, cửa sổ sau góp $[10,-10]$ vào hai pixel cuối. Pixel giữa nhận $-1+10=9$. Bộ lọc cũng nhận hai phần, $1\cdot[1,2]$ và $10\cdot[2,3]$, cộng lại được $[21,32]$.

:::slow Vì sao pixel giữa nhận đúng 9?
Nhích pixel giữa từ $2$ lên $2{,}1$ rồi tính lại chiều đi. Cửa sổ đầu từ $1-2=-1$ thành $1-2{,}1=-1{,}1$, giảm $0{,}1$. Cửa sổ sau từ $2-3=-1$ thành $2{,}1-3=-0{,}9$, tăng $0{,}1$. Loss nhạy với đầu ra thứ nhất $1$ lần, với đầu ra thứ hai $10$ lần, nên nó đổi $1\cdot(-0{,}1)+10\cdot0{,}1=0{,}9$. Chia cho $0{,}1$ vừa nhích được $9$. Một pixel đã làm hai đầu ra cùng đổi, bỏ bên nào cũng thiếu.
:::

Nếu code viết `=` thay cho `+=`, pixel giữa sẽ thành $10$. Chiều đi vẫn đúng hoàn toàn nên lỗi này rất khó thấy. Vì vậy khi kiểm tra, hãy chọn ảnh có cửa sổ chồng nhau và gradient từ trên xuống không đều.

Max pooling cũng có một góc khuất. Bình thường gradient đi hết về ô có giá trị lớn nhất. Nếu hai ô bằng nhau thì hàm không khả vi tại đó, và mỗi bản cài phải tự chọn một quy ước. Lab chọn ô đầu tiên theo thứ tự duỗi phẳng. Một thư viện chọn khác đi thì không có nghĩa là nó sai, nên khi đối chiếu với PyTorch bằng float64, hãy bắt đầu với dữ liệu ngẫu nhiên không có hai ô bằng nhau.

## N2.8 | Ba mức luyện tập, và ba lỗi để bạn đi tìm

Giờ tới lượt bạn viết. Các file nằm trong thư mục `labs/implementation_v5/`, và bạn có thể vào ở mức nào thấy vừa sức:

- **Có hướng dẫn:** đọc lời giải, chú thích shape cho từng vòng lặp, và tự nói vì sao bộ lọc không bị lật.
- **Điền chỗ trống:** mở `exercises/cnn_faded.py.txt` rồi hoàn thiện phần padding, kích thước đầu ra và cách cắt vùng ảnh.
- **Độc lập:** chỉ dựa vào quy ước thứ tự chiều NCHW (batch, kênh, cao, rộng), viết lại cả chiều đi lẫn chiều về, rồi so kết quả với lời giải.

Sau đó hãy cố tình gài ba lỗi và xem ca kiểm tra nào bắt được chúng. Lỗi một: đổi `oh` thành `ow`, chỉ lộ ra khi ảnh không vuông. Lỗi hai: dùng phép gán thay cho cộng dồn trong `dw`. Lỗi ba: cắt phần đệm bằng `padding:-padding`, tới lúc `padding=0` thì được một mảng rỗng. Muốn thử thêm, đặt stride 2 hoặc bộ lọc hình chữ nhật, rồi đoán trước shape và những pixel không đóng góp gì. Giải thích được các trường hợp này rồi thì hãy quay lại so accuracy của MLP và CNN, và nhớ rằng thắng trên một bộ dữ liệu chưa nói được gì về các bộ khác.

[[32 code]]
.title Lab CPU · CNN đi tới và đi về trên tensor nhỏ
.prompt Hãy viết hàm tích chập và hàm lan truyền ngược của nó, bắt đầu từ mức bạn chọn ở N2.8. Trước khi chạy, tính tay ví dụ $2\times2$ ở N2.6 và ví dụ ba pixel ở N2.7, rồi dùng chúng làm hai ca kiểm tra đầu tiên. Khung bên dưới còn chỗ trống; lời giải đầy đủ nằm sau nút mở.
.explain Code viết bằng vòng lặp cho dễ đọc nên chạy chậm, chỉ hợp với tensor nhỏ. Các phép đối chiếu với PyTorch là để bạn tự chạy; bài chưa ghi sẵn kết quả nào cho phần này.
[[/]]

[[33 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## N2.9 | Cùng một đầu ra, ba kiểu kết nối

Để thấy mỗi kiến trúc giả định điều gì về dữ liệu, ta cho chúng làm cùng một việc: biến ảnh một kênh $8\times8$ thành 36 con số. Một bộ lọc $3\times3$, stride 1, không padding cho bản đồ $6\times6$, và cả 36 vị trí dùng chung 9 trọng số. Một lớp nối đầy đủ cần $64\times36=2\,304$ trọng số, chưa kể bias, vì mỗi đầu ra có bộ trọng số riêng và nhìn cả bức ảnh. CNN đổi sự tự do ấy lấy một quy tắc cục bộ dùng ở mọi nơi.

RNN cũng dùng chung một quy tắc, nhưng theo thời gian, và trạng thái sau phải chờ trạng thái trước. Self-attention thì để nội dung quyết định vị trí nào được trộn với vị trí nào, và tính được mọi vị trí song song trong một lượt. Đổi lại, số cặp vị trí tăng theo bình phương độ dài chuỗi.

Vì thế kiến trúc nào hợp còn tùy độ dài chuỗi, bộ nhớ và cách chạy. Đọc một luồng dữ liệu vô tận hay một ngữ cảnh rất dài đặt ra những đánh đổi khác hẳn với bài toán cần nhiều vị trí tương tác trực tiếp. [TF1](lesson:tf-architectures) sẽ cho bạn thấy attention cài đặt các kết nối ấy bằng tensor như thế nào.

[[37 quiz]]
.qs
Q: Bạn xếp 10 lớp tuyến tính nhưng quên đặt hàm kích hoạt giữa chúng. Điều gì chắc chắn đúng?
A) Mạng vẫn uốn cong được ranh giới, chỉ học chậm hơn
*B) Cả 10 lớp chỉ tương đương một lớp tuyến tính
C) Ranh giới gãy khúc, mỗi lớp góp thêm một đoạn thẳng
D) Gradient teo về 0 vì không còn đạo hàm của ReLU
>A) Muốn cong thì phải có chỗ bẻ. Thử hai lớp $y=3(2x+1)$: kết quả là $6x+3$, vẫn là một đường thẳng.
>C) Mỗi đoạn gãy đến từ một nơ-ron ReLU bật hoặc tắt. Không có ReLU thì mọi lớp áp cùng một công thức cho mọi $x$, nên không có chỗ gãy.
>D) Đạo hàm của hàm kích hoạt là một thừa số nhân thêm khi đi ngược. Bỏ nó đi giống như nhân với 1, gradient vẫn đi qua các ma trận trọng số.
E: Tích của nhiều ma trận vẫn là một ma trận, nên mạng chỉ kẻ được đường thẳng. Ranh giới gãy khúc là thứ bạn có khi đặt ReLU vào giữa các lớp. Bỏ hàm kích hoạt cũng không làm gradient tự teo đi, vì nó bớt một lần nhân đạo hàm ở mỗi lớp.
S: N2.1

Q: "Chia sẻ trọng số" trong CNN nghĩa là gì?
A) Các kênh đầu ra dùng chung một bộ lọc
*B) Cùng một bộ lọc nhỏ được dùng ở mọi vị trí trên ảnh
C) Trọng số của lớp trước được chép sang lớp sau
D) Mỗi vị trí có bộ lọc riêng nhưng khởi tạo giống nhau
>A) Chữ "chung" ở đây là chung giữa các vị trí trên ảnh. Mỗi kênh đầu ra có bộ lọc riêng, nhờ thế kênh này tìm cạnh dọc còn kênh kia tìm cạnh ngang.
>C) Chép trọng số từ lớp này sang lớp khác là một kỹ thuật khác. Trong CNN, việc dùng chung diễn ra bên trong một lớp, khi bộ lọc trượt trên ảnh.
>D) Khởi tạo giống nhau rồi học riêng thì các bộ lọc sẽ tách nhau ra, và số tham số vẫn tăng theo cỡ ảnh. CNN chỉ giữ đúng một bộ lọc cho mọi vị trí.
E: Nhờ vậy số tham số không phụ thuộc kích thước ảnh, và một mẫu học được ở góc này cũng nhận ra được ở góc kia. Các kênh đầu ra khác nhau vẫn có bộ lọc riêng: đó là lý do lớp từ 32 lên 64 kênh có $32\times64\times9$ trọng số.
S: N2.3

Q: Khi huấn luyện trên câu dài, hai lợi thế nào giúp Transformer thay thế RNN?
A) Ít tham số hơn, và chi phí chỉ tăng tuyến tính theo độ dài
*B) Gradient đi đường ngắn hơn, và mọi vị trí tính được song song
C) Có cổng để nhớ lâu hơn, và mỗi lúc chỉ cần đọc một token
D) Có trọng số dùng chung, và mỗi token chỉ nhìn vùng lân cận
>A) Chiều dài lại là chỗ yếu của attention: số cặp token tăng theo bình phương. Nó thắng nhờ đường gradient ngắn và nhờ chạy song song.
>C) Bạn đang tả LSTM. Cổng giúp nhớ lâu hơn, nhưng đọc từng token một chính là chỗ khiến GPU phải ngồi chờ.
>D) Chỉ nhìn vùng lân cận là đặc điểm của CNN. Trong attention, từ cuối câu nhìn thẳng được từ đầu câu.
E: RNN phải tính lần lượt và gradient phải đi ngược qua rất nhiều bước. Attention nối thẳng các token với nhau, đổi lại số cặp vị trí tăng theo bình phương độ dài. Cổng nhớ là cách LSTM chữa cho RNN, còn vùng lân cận là ý tưởng của CNN.
S: N2.4
[[/]]
