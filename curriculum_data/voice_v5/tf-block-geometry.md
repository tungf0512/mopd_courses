@lesson tf-block-geometry | TF3 | Hình học Transformer Block: Residual Jacobian, Norm Invariance, SwiGLU & RoPE
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.p.formula.h3.p.p.anim.h3.p.formula.p.h3.p.p.code.h3.p.p.p.summary.reflist.p.p.quiz
@title
Hình học của một khối Transformer
@short
Residual, norm, SwiGLU và RoPE
@lede
Pre-norm hay post-norm, LayerNorm hay RMSNorm, chiều ẩn vì sao lại là 11 008? Những lựa chọn này trông như thói quen truyền lại. Tính vài phép đạo hàm và nhân ma trận, bạn sẽ thấy mỗi cái giữ lại điều gì và bỏ đi điều gì.
@studio
- Đi dọc một khối Transformer và giải thích: phép nào trộn thông tin giữa các token, phép nào chỉ làm việc trong một token, phép nào chỉ đổi hướng vector?
- Tự suy đạo hàm của pre-norm và post-norm, kiểm tra LayerNorm và RMSNorm khi cộng $3$ vào mọi đặc trưng, đếm tham số SwiGLU, rồi suy tích vô hướng của hai vector đã xoay.
- Bạn cần nạp một checkpoint vào mã tự viết và dùng cache. Lập danh sách phải khớp: vị trí và trục của norm, $\varepsilon$, hệ số học được, hàm kích hoạt, cách ghép cặp của RoPE và cách đánh số vị trí.
@body

[[0 meaning]]
.why Đọc cấu hình một mô hình, bạn gặp hàng loạt lựa chọn: kiểu norm, chỗ đặt norm, loại MLP, cách mã hóa vị trí. Bài này cho bạn công thức ngắn để hiểu từng lựa chọn, biết nó bất biến trước điều gì, và tránh nghe theo những câu kiểu "cứ dùng cái này là tốt hơn".
.learn
- Suy đạo hàm của pre-norm và post-norm, và biết đường đi thẳng giúp được tới đâu.
- Tính LayerNorm và RMSNorm trên cùng một vector, nói rõ trục nào, $\varepsilon$ và các hệ số học được làm gì.
- Đếm tham số của MLP thường và SwiGLU từ shape của các ma trận.
- Suy tính chất khoảng cách của RoPE và giữ đúng quy ước vị trí khi có cache.
.pre F7 về các bộ phận của khối; F5 về lối đi thẳng qua residual; NM2 về những hướng mà lớp chuẩn hóa xóa; PE2 về phép xoay của RoPE; B7 về Jacobian.
.next F8 cho mô hình học và viết; N5 đọc mã nguồn và tự xây TinyGPT; SF4 gắn adapter vào các ma trận của khối.
[[/]]

## TF3.1 | Bốn bộ phận, bốn công việc

Bạn đã lắp ráp một khối Transformer ở [F7](lesson:g1-block), và gặp residual cùng chuẩn hóa ở [F5](lesson:g1-backprop). Lắp được rồi, giờ ta tháo ra xem từng bộ phận cư xử thế nào khi bị đẩy, kéo, xoay. Có ba phép suy đáng làm: gradient đi qua pre-norm và post-norm ra sao, LayerNorm và RMSNorm không phân biệt được những gì, và phép xoay của RoPE giữ lại điều gì.

Lấy vector $h$ của một token. Có hai cách bọc một bước xử lý $F$ bằng phép chuẩn hóa $N$:

- pre-norm: $h'=h+F(N(h))$;
- post-norm: $h'=N(h+F(h))$.

$F$ có thể là attention, thứ trộn các token với nhau, hoặc FFN, thứ xử lý riêng từng token. Khi viết đạo hàm, ta duỗi cả tensor thành một vector dài để các phép cộng và nhân ma trận khớp shape.

[[4 anim]]
% scene=block id=anim-tf-block-geometry-1
.lens Mỗi bước chỉ cộng thêm vào dòng chính. Hãy nghĩ xem điều đó để lại số hạng nào trong đạo hàm.
[[/]]

[[5 conceptlab]]
% model=normalization id=tf-block-geometry-lab-1
.lens Đổi phương sai, $\varepsilon$ và hệ số tỉ lệ. Vector sau chuẩn hóa có độ lớn ổn định, nhưng dòng residual thì còn giữ cả $h$ chưa chuẩn hóa.
[[/]]

## TF3.2 | Lối đi thẳng của gradient

Hai công thức trên chỉ khác nhau chỗ đặt chữ $N$. Gọi $J_F$ và $J_N$ là Jacobian, tức ma trận đạo hàm, của $F$ và của $N$. Với pre-norm, đạo hàm của $h$ là $I$, còn $F(N(h))$ là hai hàm lồng nhau nên quy tắc chuỗi cho $J_FJ_N$. Với post-norm, phần bên trong $h+F(h)$ có đạo hàm $I+J_F$, rồi cả cụm đi qua $N$:

[[8 formula]]
% công thức (giữ nguyên): J_{\rm pre}=I+J_FJ_N,\qquad J_{\rm post}=J_N(I+J_F)
.cap Ở pre-norm, ma trận đơn vị $I$ đứng riêng. Ở post-norm, mọi thứ đều bị nhân với $J_N$.
[[/]]

Với pre-norm, $J_F$ được tính tại $N(h)$. Số hạng $I$ nghĩa là có một phần gradient đi thẳng từ đầu ra về đầu vào, không qua chuẩn hóa. Với post-norm, $J_N$ được tính tại $h+F(h)$, và phần đi thẳng cũng phải chui qua nó. Đó là lý do người ta hay dùng công thức này để giải thích vì sao pre-norm thường dễ tối ưu.

:::slow Xếp 12 khối lên nhau thì chữ $I$ đáng giá bao nhiêu?
Coi mọi thứ là số thường và tự đặt $J_F=0{,}1$, $J_N=0{,}5$ ở mọi khối. Pre-norm cho mỗi khối hệ số $1+0{,}1\times0{,}5=1{,}05$. Post-norm cho $0{,}5\times(1+0{,}1)=0{,}55$. Gradient đi qua 12 khối là nhân 12 lần: $1{,}05^{12}\approx1{,}8$, còn $0{,}55^{12}\approx0{,}0008$. Cùng hai con số, chỉ khác chỗ đặt $N$. Trong mạng thật $J_N$ không cố định như vậy; ví dụ này chỉ để thấy cơ chế.
:::

Tới đây rất dễ kết luận "pre-norm thì gradient luôn ổn, khỏi cần warmup" (warmup là đoạn đầu tăng dần learning rate). Công thức chưa nói thế. Hai số hạng $I$ và $J_FJ_N$ có thể cộng dồn hoặc triệt tiêu nhau, và qua nhiều tầng, các ma trận này còn nhân với nhau. Cách khởi tạo, hệ số của residual, độ sâu, phép chuẩn hóa cuối cùng và optimizer đều góp phần vào kết quả.

Xiong và cộng sự phân tích chuyện này lúc khởi tạo, trong một thiết lập cụ thể. Transformer nguyên bản dùng post-norm. Nhiều decoder về sau dùng pre-norm, song không phải tất cả.

## TF3.3 | LayerNorm và RMSNorm quên những gì?

Một phép chuẩn hóa luôn cố tình vứt bớt thông tin. Muốn hiểu nó, hãy hỏi nó vứt cái gì. Cho $h$ có $D$ đặc trưng. Tạm bỏ các hệ số học được, phần lõi của hai phép là:

$$\operatorname{LN}(h)=\frac{h-\mu}{\sqrt{\operatorname{var}(h)+\varepsilon}},\qquad \operatorname{RMS}(h)=\frac{h}{\sqrt{\operatorname{mean}(h^2)+\varepsilon}}$$

với $\mu$ là trung bình của các đặc trưng, và $\operatorname{var}(h)=\operatorname{mean}((h-\mu)^2)$. Cả hai đều tính trên các đặc trưng của **một token**. Chúng không lấy trung bình qua các token khác trong câu, cũng không qua các mẫu khác trong batch như BatchNorm.

Thử với $h=[1;3]$ và $\varepsilon=0$. LayerNorm cho $[-1;+1]$. RMSNorm cho $[1/\sqrt5;\,3/\sqrt5]$. Bây giờ cộng $3$ vào cả hai đặc trưng, được $[4;6]$. LayerNorm vẫn cho $[-1;+1]$, vì nó trừ trung bình nên quên mất phần dời. RMSNorm không trừ trung bình nên cho kết quả khác.

Nhân $h$ với một số dương thì khác: khi $\varepsilon=0$, cả hai đều giữ nguyên kết quả, tức là cả hai quên độ lớn. Với $\varepsilon>0$, điều này chỉ còn gần đúng. $\varepsilon$ cũng cứu ta khỏi chia cho 0 khi phương sai hoặc RMS bằng 0.

Quên độ lớn ở nhánh phụ không làm mất nó khỏi mô hình pre-norm, vì đường residual vẫn mang nguyên $h$. Sau phần lõi, nhiều kiến trúc còn nhân với hệ số $\gamma$ và cộng $\beta$ học được. Có mô hình dùng RMSNorm với $\gamma$, có mô hình không. Những hệ số này nằm trong checkpoint nên đừng bỏ sót khi chuyển mã.

"Quên" có một dấu vết rất rõ trong đạo hàm: đẩy $h$ theo hướng bị quên thì đầu ra đứng yên. Với RMSNorm, đạo hàm là:

[[15 formula]]
% công thức (giữ nguyên): J_{\rm RMS}(h)=\frac{I}{\rho}-\frac{hh^\top}{D\rho^3},\qquad \rho=\sqrt{D^{-1}\sum_j h_j^2+\varepsilon}
.cap $\rho$ là độ lớn trung bình của $h$. Số hạng thứ hai trừ đi phần thay đổi dọc theo chính $h$.
[[/]]

Nhân ma trận này với $h$ để thử đẩy dọc theo chính nó. Số hạng đầu cho $h/\rho$. Số hạng sau cho $h\,(h^\top h)/(D\rho^3)$, mà $h^\top h/D=\rho^2-\varepsilon$ theo định nghĩa của $\rho$, nên nó bằng $h/\rho-\varepsilon h/\rho^3$. Trừ đi, còn lại $\varepsilon h/\rho^3$. Khi $\varepsilon=0$ và $h\ne0$, kết quả bằng 0: kéo dài $h$ không đổi gì. Khi $\varepsilon>0$ thì còn lại một chút. LayerNorm có thêm một hướng bị quên là vector toàn số 1, ứng với việc cộng cùng một số vào mọi đặc trưng.

Vì vậy khi đi ngược, bạn không thể coi phép chuẩn hóa như không có. Nó xóa hẳn vài hướng của gradient trên nhánh của mình, còn residual và các nhánh khác vẫn phải tính riêng.

:::far Chiều đi quên hướng nào, chiều về im lặng ở hướng ấy
Softmax và LayerNorm đều quên phần cộng đều, nên gradient của một hàng điểm ở TF2 và gradient về $h$ ở đây đều có tổng bằng 0. RMSNorm với $\varepsilon=0$ quên độ lớn, nên gradient về $h$ vuông góc với chính $h$. Lý do chỉ có một: đi theo hướng bị quên thì loss đứng yên, mà tích vô hướng của gradient với hướng ấy chính là mức đổi của loss. Gặp một lớp mới, tìm xem nó bất biến với gì là bạn có ngay một phép kiểm cho backward.
:::

## TF3.4 | FFN làm việc một mình, nhưng không mù ngữ cảnh

Attention lo chuyện giữa các token. FFN thì áp cùng một hàm lên từng token, chẳng hạn $\varphi(hW_1+b_1)W_2+b_2$, trong đó $\varphi$ là hàm kích hoạt. Nó trộn các đặc trưng trong một vector và không đọc token nào khác.

Nghe vậy, dễ tưởng FFN không biết gì về ngữ cảnh. Nhưng vector nó nhận đã đi qua attention, nên ngữ cảnh nằm sẵn trong đó. Attention gom tin về, FFN xử lý những gì đã gom.

SwiGLU là FFN có cổng. Nó chiếu $h$ lên hai nhánh rộng $M$, lấy $\operatorname{SiLU}(hW_g)$ nhân từng phần tử với $hW_u$, rồi chiếu về $D$. Hai ma trận đi lên có shape $[D,M]$, ma trận đi xuống có shape $[M,D]$, nên bỏ bias thì tổng cộng là $3DM$ tham số. FFN thường rộng $4D$ có $8D^2$. Muốn ngang nhau thì $M\approx8D/3$, rồi làm tròn cho hợp phần cứng. Phép cân này chỉ bảo đảm hai bên cùng ngân sách, còn bên nào tốt hơn thì phải thử. Cuối bài ta sẽ thay số của một mô hình thật.

[[19 anim]]
% scene=residual id=anim-tf-block-geometry-2
[[/]]

## TF3.5 | RoPE: xoay mà không kéo giãn

Bộ phận cuối cùng là vị trí. PE2 đã tính tay phép xoay của RoPE; ở đây ta đặt cho nó cùng câu hỏi vừa đặt cho lớp chuẩn hóa: nó quên gì và giữ gì? RoPE xoay từng cặp đặc trưng của query và key theo vị trí của token. Gọi $R(a)$ là phép xoay góc $a$. Xoay lùi góc $a$ rồi xoay tới góc $b$ thì được $R(a)^\top R(b)=R(b-a)$. Áp vào query ở vị trí $m$ và key ở vị trí $n$:

[[22 formula]]
% công thức (giữ nguyên): \langle R(m\theta)q,R(n\theta)k\rangle=q^\top R((n-m)\theta)k
.cap Vị trí chỉ còn xuất hiện qua hiệu $n-m$. Nội dung của $q$ và $k$ vẫn góp phần như trước.
[[/]]

Vậy điểm số quên vị trí tuyệt đối và giữ khoảng cách. Phép xoay cũng giữ nguyên độ dài vector, và ghép nhiều cặp với nhiều tốc độ xoay ta được RoPE đầy đủ. Dời cả hai token đi cùng $c$ bước, điểm số giữ nguyên, với điều kiện $q$ và $k$ gốc không đổi. Ở các tầng sâu, chúng phụ thuộc ngữ cảnh, nên đừng nới câu này thành "mọi logit đều bất biến khi dời văn bản".

Khoảng cách được giữ lại, nhưng xa hơn không có nghĩa là điểm thấp hơn. Lấy $q=k=[1;0]$ và $\theta=\pi/2$. Với khoảng cách $0,1,2$, tích vô hướng là $1,0,-1$. Tới khoảng cách $4$, nó quay về $1$. Phép xoay có chu kỳ, nên từng điểm số lên xuống chứ không giảm đều.

## TF3.6 | Khi có cache, mọi thứ phải chung một hệ tọa độ

Những tính chất trên chỉ dùng được nếu hai vector được đo trong cùng hệ tọa độ, và cache là chỗ dễ làm lệch nhất. Cache đã có $L$ token (đánh số từ $0$), thì token mới phải mang vị trí $L$, rồi $L+1$, với cùng tần số và cùng cách ghép cặp. Nếu cache lưu K đã xoay, đừng xoay nó lần nữa ở mỗi bước.

Đúng vị trí rồi vẫn còn mask. Một khối nhiều token mới cần causal mask lệch theo độ dài cache, như F6 đã làm. Hai thứ này sai độc lập với nhau, sửa cái này không chữa được cái kia. Ngoài ra, có mã nguồn ghép các đặc trưng kề nhau, có mã nguồn ghép nửa đầu với nửa sau. Hai cách tương đương nếu trọng số được sắp lại tương ứng, còn chép thẳng thì hỏng.

Cũng xin nhắc lại từ F7: RoPE tính được ở mọi vị trí, nhưng chất lượng ở ngữ cảnh dài hơn lúc huấn luyện phải được đánh giá riêng.

Lab bên dưới tính hai phép chuẩn hóa, đạo hàm pre-norm và post-norm với các số vô hướng, số tham số FFN và tích vô hướng sau khi xoay. Làm xong, bạn thử viết bản mô tả một khối: chỗ đặt norm, trục, $\varepsilon$ và hệ số học được; shape FFN và hàm kích hoạt; cách ghép cặp, tần số và dạng K trong cache. So nó với TinyGPT rồi với một mô hình thật.

[[27 code]]
.title TF3 · Norm, đạo hàm residual và phép xoay
.prompt Tính tay trước ba thứ: LayerNorm và RMSNorm của $[1;3]$ và $[4;6]$; đạo hàm pre-norm và post-norm khi $J_F=-2$, $J_N=0{,}5$; tích vô hướng sau khi xoay với khoảng cách $0,1,2,4$.
.explain LayerNorm cho hai vector cùng kết quả, RMSNorm thì không. Với $J_F=-2$ và $J_N=0{,}5$, pre-norm cho đúng $0$: số hạng đơn vị đã bị triệt tiêu, nên có lối đi thẳng vẫn chưa bảo đảm gradient sống sót. Hai số đạo hàm này là số tự đặt, không lấy từ một mạng thật.
[[/]]

## TF3.7 | Vì sao SwiGLU dùng chiều ẩn $8d/3$?

Giờ quay lại con số 11 008 ở đầu bài. FFN thường có hai ma trận $d\times4d$ và $4d\times d$, tổng $8d^2$ tham số. SwiGLU cần ba ma trận: cổng, giá trị và đầu ra. Nếu giữ chiều ẩn $4d$, tổng là $12d^2$, nhiều hơn 50%. Muốn so công bằng, ta đặt chiều ẩn $M$ sao cho $3dM=8d^2$, tức $M=8d/3$.

Với $d=4096$, phép chia cho $10\,922{,}67$. Chiều ẩn phải là số nguyên, và phần cứng thích những bội số tròn, nên người ta làm tròn lên bội của 256 thành $11\,008$. Tổng tham số là $3\times4096\times11\,008=135\,266\,304$, nhỉnh hơn mức $8d^2=134\,217\,728$ khoảng 0,8%. Đây chính là con số trong LLaMA 7B.

Khi đọc bài báo, bạn có thể dùng lại đúng phép tính này. Ai đó nói thành phần mới tốt hơn, hãy hỏi hai bên có cùng số tham số và cùng số phép tính không. Nếu vừa đổi hàm kích hoạt vừa tăng 50% tham số, ta không biết cải thiện đến từ đâu.

[[32 summary]]
.items
- Pre-norm để lại số hạng $I$ đứng riêng trong đạo hàm. Nó giúp việc tối ưu, nhưng chưa bảo đảm gradient hay chất lượng.
- LayerNorm quên cả phần dời lẫn độ lớn; RMSNorm chỉ quên độ lớn. $\varepsilon$ và các hệ số học được tùy từng kiến trúc.
- FFN xử lý riêng từng token trên vector đã mang ngữ cảnh. SwiGLU có $3DM$ tham số, nên $M=8D/3$ giữ cùng ngân sách.
- RoPE đưa vị trí vào điểm số qua hiệu $n-m$, khi hai bên cùng quy ước. Điểm số có thể dao động theo khoảng cách.
[[/]]

[[33 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Nếu muốn đi sâu vào chuẩn hóa, [NM1](lesson:nm-statistics) ghi rõ trục và trạng thái của từng loại, [NM2](lesson:nm-backward) suy đạo hàm đầy đủ khi có $\varepsilon$, và [NM3](lesson:nm-initialization) nối cách khởi tạo và residual với tốc độ học thực tế theo góc.

Về vị trí, [PE1](lesson:pe-families) đặt RoPE cạnh những cách khác. [PE2](lesson:pe-rotary) có ví dụ tính tay ra $-11$, chuyện ghép cặp, và những gì phải xem lại khi kéo dài ngữ cảnh.

[[36 quiz]]
.qs
Q: Đạo hàm của pre-norm $h+F(N(h))$ là gì?
A) $J_N(I+J_F)$
*B) $I+J_FJ_N$
C) $J_F+J_N$
D) Luôn bằng $I$
E: Đạo hàm của $h$ là $I$, của $F(N(h))$ là $J_FJ_N$ theo quy tắc chuỗi. Đáp án ‹A› là của post-norm, nơi phép chuẩn hóa bọc ngoài cả tổng.

Q: Với $\varepsilon=0$ và $h=[1;3]$, cộng $3$ vào mọi đặc trưng. Phép chuẩn hóa nào cho kết quả không đổi?
A) Cả hai
B) Chỉ RMSNorm
*C) Chỉ LayerNorm
D) Không phép nào
E: LayerNorm trừ trung bình nên phần dời biến mất, kết quả vẫn là $[-1;+1]$. RMSNorm chia cho độ lớn mà không trừ trung bình, nên tỉ lệ giữa hai đặc trưng thay đổi.

Q: SwiGLU không bias, chiều ẩn $M$, độ rộng mô hình $D$. Có bao nhiêu tham số?
*A) $3DM$
B) $2DM$
C) $8DM$
D) $D+M$
E: Hai ma trận đi lên có shape $[D,M]$, một ma trận đi xuống có shape $[M,D]$. Đáp án $2DM$ là của FFN thường, không có nhánh cổng.

Q: Cho $q=k=[1;0]$, $\theta=\pi/2$. Với khoảng cách $0,1,2,4$, tích vô hướng sau khi xoay lần lượt là gì?
A) $1,1,1,1$
B) $1,0,0,0$
C) $1,\tfrac12,\tfrac14,\tfrac1{16}$
*D) $1,0,-1,1$
E: Tích vô hướng là cos của góc lệch: $0$, $\pi/2$, $\pi$, $2\pi$. Sau trọn một vòng nó trở về $1$, nên điểm số không giảm đều theo khoảng cách.

Q: Dùng SwiGLU mà giữ chiều ẩn $4d$, số tham số so với FFN thường $8d^2$ thế nào?
A) Bằng nhau
*B) $12d^2$, nhiều hơn 50%
C) $4d^2$, chỉ còn một nửa
D) $8d^2/3$, ít hơn hẳn
E: SwiGLU có ba ma trận, mỗi ma trận $4d^2$ tham số. Vì thế người ta thu chiều ẩn về $8d/3$ để so sánh công bằng.
[[/]]
