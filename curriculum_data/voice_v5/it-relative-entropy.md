@lesson it-relative-entropy | IT4 | KL Divergence từ Định Nghĩa: Support, Nonnegativity, Asymmetry & Bounds
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.code.summary.reflist.h3.p.p.quiz
@title
KL từ định nghĩa: khi nào vô hạn, vì sao không âm, đọc sao cho đúng
@short
KL: định nghĩa và các cận
@lede
Một mô hình nói "chuyện đó không bao giờ xảy ra", và rồi nó xảy ra. KL phạt lỗi ấy bằng một con số vô hạn. Nhưng đổi thứ tự hai phân phối, vẫn lỗi ấy có khi chỉ tốn chưa tới một nat.
@studio
- Lấy $p=(1;\,0)$ và $q=(1/2;\,1/2)$. Dùng riêng cặp này để giải thích cho một người bạn: vì sao một chiều KL vô hạn, và vì sao một mẫu riêng lẻ có thể cho log-tỉ số âm dù KL không âm.
- Chứng minh lại $D(p\Vert q)\ge0$ chỉ với bất đẳng thức Jensen, chú ý bước cuối là $\le$. Rồi tự dựng một ví dụ trên tập vô hạn mà $q$ luôn dương nhưng KL vẫn vô hạn.
- Có người báo "KL giữa hai mô hình là $0{,}02$, nên người dùng sẽ không thấy khác biệt". Hãy liệt kê những gì bạn cần biết trước khi đồng ý, và cận nào thật sự giúp được.
@body

[[0 meaning]]
.why KL xuất hiện trong RLHF, distillation, suy luận biến phân và gần như mọi chỗ cần so hai phân phối. Hai phút học công thức là đủ để tính, nhưng muốn đọc đúng con số thì phải biết nó lấy trung bình theo ai, khi nào vô hạn, và "KL nhỏ" bảo đảm được những gì. Bài này đi qua từng câu hỏi đó.
.learn
- Chứng minh KL không âm mà không bỏ sót phần xác suất nằm ngoài.
- Phân biệt trường hợp tập kết quả hữu hạn với vô hạn khi xét KL có hữu hạn không.
- Tính những ví dụ nhỏ cho thấy KL không đối xứng và từng số hạng có thể âm.
- Dùng KL để chặn sai lệch xác suất của một sự kiện, và biết cận ấy không nói gì về những chuyện khác.
.pre F2 và IT1 về cross-entropy và KL, IT2 về bất đẳng thức xử lý dữ liệu, IT3 về cái giá của một dự báo sai; PB1 về sự kiện và xác suất.
.next IT5 về các cách đo khác và hình học của chúng; IT8 về chuỗi; SD8 về tỉ số xác suất khi lấy mẫu từ phân phối khác.
[[/]]

## IT4.1 | Viết định nghĩa trước, gọi tên sau

Hai phân phối $p$ và $q$ trên cùng một tập kết quả hữu hạn. KL từ $p$ tới $q$ là

$$D(p\Vert q)=\sum_{i:\,p_i>0}p_i\log\frac{p_i}{q_i}$$

Thứ tự ở đây quyết định hai việc. Phân phối đứng trước là phân phối dùng để lấy trung bình. Phân phối đứng sau nằm ở mẫu số, nên nó không được bằng $0$ ở nơi phân phối trước có xác suất dương. Nếu điều đó xảy ra, $D(p\Vert q)=+\infty$. Còn kết quả nào có $p_i=0$ thì góp $0$, dù $q_i$ là bao nhiêu.

Bạn sẽ gặp hai tên gọi "forward KL" và "reverse KL". Chúng phụ thuộc vào việc ai được coi là đích và ai đang học, mà mỗi bài báo có thể quy ước một kiểu. Viết hẳn $D(p\Vert q)$ rồi nói $p$ là ai, $q$ là ai, thì không ai hiểu nhầm.

Giờ thay số, với đúng cặp ở IT3: $p=(0{,}75;\,0{,}25)$, $q=(0{,}5;\,0{,}5)$. Kết quả thứ nhất góp $0{,}75\ln1{,}5\approx0{,}304$. Kết quả thứ hai góp $0{,}25\ln0{,}5\approx-0{,}173$, một số âm. Cộng lại được khoảng $0{,}130812$ nat, dương. Từng số hạng có thể âm, còn tổng thì không bao giờ, và mục sau chứng minh điều đó.

[[4 anim]]
% scene=klfit id=anim-it-relative-entropy-1
.lens Đổi chiều KL rồi xem quả đồi đơn phủ hết hai đỉnh hay chọn lấy một.
[[/]]

[[5 conceptlab]]
% model=information id=it-relative-entropy-lab-1
.lens Giữ $p(A)$ ở mức cao rồi kéo $q(A)$ về sát $0$. Con số nào tăng vọt, con số nào đứng yên?
[[/]]

## IT4.2 | Chứng minh KL không âm, chú ý một dấu $\le$

F2 đã đi qua chứng minh này một lần; ở đây ta đi chậm lại để nhìn kỹ một dấu. Ý tưởng chỉ có một: hàm log cong xuống, nên trung bình của log không vượt quá log của trung bình (bất đẳng thức Jensen). Gọi $S$ là tập các kết quả có $p_i>0$ và giả sử $q_i>0$ trên $S$. Khi lấy trung bình tỉ số $q_i/p_i$ theo $p$, mỗi $p_i$ triệt tiêu với mẫu số, chỉ còn lại tổng các $q_i$ trên $S$:

$$-D(p\Vert q)=\mathbb E_p\log\frac{q_i}{p_i}\le\log\mathbb E_p\frac{q_i}{p_i}=\log\sum_{i\in S}q_i\le\log1=0$$

Hãy dừng ở dấu $\le$ cuối. Nhiều bản chứng minh viết thẳng $\sum_{i\in S}q_i=1$. Điều đó chỉ đúng khi $q$ không đặt chút xác suất nào ra ngoài $S$. Lấy $p=(1;\,0)$, $q=(1/2;\,1/2)$: $S$ chỉ gồm kết quả đầu, tổng $q$ trên $S$ là $1/2$, và $D(p\Vert q)=\ln2$. Kết luận vẫn đúng, nhưng dấu bằng thì sai. Chi tiết này trông vụn vặt, cho tới khi bạn gặp lại nó trong một công thức ước lượng ở mục IT4.8.

Khi nào KL bằng đúng $0$? Cả hai dấu $\le$ phải thành dấu bằng. Dấu thứ nhất đòi tỉ số $q_i/p_i$ như nhau ở mọi kết quả trong $S$, dấu thứ hai đòi $q$ nằm trọn trong $S$. Hai điều này gộp lại buộc $p=q$.

Nhớ thêm rằng đây là phát biểu về trung bình. Khi bạn lấy mẫu một token mà $p$ gán ít hơn $q$, log-tỉ số của riêng token ấy âm, và điều đó hoàn toàn bình thường.

## IT4.3 | Luôn dương mà vẫn vô hạn

Với từ điển hữu hạn, câu chuyện đơn giản: $q$ dương ở mọi nơi $p$ dương thì KL hữu hạn. Softmax luôn cho số dương, nên KL của một token không bao giờ vô hạn về mặt toán học. Rất tự nhiên khi nghĩ rằng cả câu cũng vậy. Nhưng số câu có thể sinh ra là vô hạn nếu không giới hạn độ dài.

Đây là một ví dụ mà trực giác ấy sai. Cho $n=1,2,3,\dots$, $p_n=2^{-n}$ và $q_n=c\cdot2^{-2^n}$, với $c$ là hằng số để tổng bằng $1$. Mọi $q_n$ đều dương, entropy của $p$ hữu hạn. Nhưng $-\ln q_n$ lớn cỡ $2^n\ln2$, nhân với $p_n=2^{-n}$ thì mỗi $n$ góp một lượng cỡ $\ln2$. Chẳng hạn $n=3$ góp $\tfrac18\cdot8\ln2$, $n=4$ góp $\tfrac1{16}\cdot16\ln2$. Cộng vô hạn lần $\ln2$, ta được vô hạn. Đuôi của $q$ tắt quá nhanh so với đuôi của $p$.

Vậy trên tập vô hạn, "$q$ dương" là điều kiện cần, còn phải kiểm tra tổng có hội tụ không. Trong thực tế, khi thấy KL vô hạn hoặc `inf`, hãy hỏi số $0$ ấy đến từ đâu: mô hình thật sự gán $0$, bộ giải mã cắt bỏ token (như top-k), hay máy tính làm tròn một số quá nhỏ. Ba nguyên nhân, ba cách xử lý.

## IT4.4 | Vì sao đừng gọi KL là khoảng cách

Ở ví dụ $p=(1;\,0)$ và $q=(1/2;\,1/2)$, $D(p\Vert q)=\ln2$. Đổi chiều: $q$ đặt $1/2$ vào kết quả thứ hai, nơi $p$ bằng $0$, nên $D(q\Vert p)=\infty$. "Từ nhà tới trường $700$ mét, từ trường về nhà xa vô tận" thì không ai gọi là khoảng cách. KL cũng không thỏa bất đẳng thức tam giác, nên từ "A gần B" và "B gần C" bạn chưa kết luận được gì về A và C nếu không có một định lý riêng.

Cách đọc an toàn hơn: $D(p\Vert q)$ là trung bình của log-tỉ số xác suất, tính **trên những gì $p$ hay sinh ra**. Hai mô hình có thể gần nhau trên tập ấy và khác nhau nhiều ở những tình huống $p$ hiếm khi gặp.

Từ sự bất đối xứng này có hai biệt danh quen thuộc: forward KL thì "phủ hết các đỉnh", reverse KL thì "chọn một đỉnh". Chúng mô tả hành vi khi student bị giới hạn khả năng. Nếu student biểu diễn được đúng đích và được tối ưu tới nơi, cả hai chiều cùng bằng $0$ ở cùng một nghiệm.

Còn một trục nữa hay bị trộn vào đây: các phần tiền tố để tính KL được lấy từ dữ liệu, từ teacher hay từ student? Câu hỏi đó độc lập với chiều KL. [KD1](lesson:kd-distributions), [MR2](lesson:mr2) và [IT8](lesson:it-sequences) tách hai trục này ra.

## IT4.5 | KL là bằng chứng tích lũy sau mỗi quan sát

Nếu không phải khoảng cách, KL đo cái gì mà đổi chiều lại ra số khác? Hãy đóng vai một thám tử với hai giả thuyết: dữ liệu do $p$ sinh ra, hoặc do $q$ sinh ra. Mỗi quan sát $X_t$ cho một mẩu bằng chứng $\log\frac{p(X_t)}{q(X_t)}$, dương thì nghiêng về $p$, âm thì nghiêng về $q$.

Nếu sự thật là $p$, sau $n$ quan sát độc lập, tổng bằng chứng trung bình là $nD(p\Vert q)$. KL chính là tốc độ mà sự thật lộ ra. Nếu sự thật là $q$, cùng tổng ấy có trung bình $-nD(q\Vert p)$. Hai chiều KL là hai tình huống khác nhau, nên chẳng có lý do gì để chúng bằng nhau.

Trung bình thì vậy, nhưng một thám tử với ba manh mối vẫn có thể bị lừa: dữ liệu ít có thể nghiêng nhầm về giả thuyết sai. Và khi kết luận theo Bayes, log-odds sau khi thấy dữ liệu bằng log-odds ban đầu **cộng** tổng bằng chứng. Phần ban đầu ấy không nằm trong KL, nên KL lớn chưa phải là xác suất một giả thuyết đúng.

## IT4.6 | KL nhỏ bảo đảm được điều gì?

Số nat thì khó hình dung. Người dùng KL thường muốn biết một chuyện cụ thể hơn: xác suất của một sự kiện lệch đi bao nhiêu khi thay $p$ bằng $q$? Đại lượng trả lời câu này là *total variation*:

$$\mathrm{TV}(p,q)=\tfrac12\sum_i|p_i-q_i|$$

Nó đúng bằng độ lệch lớn nhất giữa $p$ và $q$ trên mọi sự kiện. Bất đẳng thức Pinsker, với KL tính bằng log tự nhiên, cho $\mathrm{TV}\le\sqrt{D(p\Vert q)/2}$. Dùng log cơ số khác thì hằng số cũng đổi.

Thử với cặp cũ: KL là $0{,}130812$, nên cận là $\sqrt{0{,}0654}\approx0{,}256$. TV thật là $\tfrac12(0{,}25+0{,}25)=0{,}25$, nằm ngay dưới cận. Từ đó, xác suất của bất kỳ sự kiện nào cũng lệch không quá TV, và với một điểm số $f$ luôn nằm trong $[-M,M]$, trung bình lệch không quá $2M\cdot\mathrm{TV}$.

Cận này có ba giới hạn đáng nhớ. Nó nói về độ lệch **tuyệt đối**: một sự kiện hiếm có thể đi từ $0{,}0001$ lên $0{,}001$, tăng mười lần, mà TV hầu như không nhúc nhích. Nó cần điểm số bị chặn: reward không có trần thì không dùng được nguyên như vậy. Và nó chỉ áp dụng cho đúng phân phối bạn đã đo: KL nhỏ trên prompt huấn luyện chưa nói gì về một nhóm prompt khác.

## IT4.7 | Xử lý xong có thể không còn thấy khác biệt

Bạn so hai mô hình nhưng chỉ nhìn đáp án cuối, bỏ qua lời giải. Hai mô hình có thể giải rất khác nhau mà đáp án giống hệt. Tổng quát hơn, khi áp cùng một phép xử lý (kể cả có ngẫu nhiên) lên cả $p$ và $q$, KL sau xử lý không lớn hơn KL ban đầu. Đây là phiên bản cho KL của bất đẳng thức xử lý dữ liệu ở [IT2](lesson:it-dependence).

Lấy $p=(1/2;\,1/2;\,0)$ và $q=(1/4;\,1/4;\,1/2)$. Gộp hai kết quả đầu làm một: $p$ thành $(1;\,0)$, $q$ thành $(1/2;\,1/2)$. Vẫn thấy khác. Nếu gộp cả ba thành một, hai bên giống hệt và KL bằng $0$, dù ban đầu chúng khác nhau rõ rệt. Vì vậy KL bằng $0$ sau khi tóm tắt chỉ cho biết bản tóm tắt không phân biệt được hai mô hình.

Để kết luận này áp dụng được, phép xử lý phải thật sự **giống nhau** ở hai bên. Giữ top-k token rồi chuẩn hóa lại là một trường hợp dễ nhầm: nếu mỗi mô hình tự chọn top-k của riêng nó thì đó là hai phép xử lý khác nhau, và KL có thể thay đổi theo bất kỳ hướng nào. [IT5](lesson:it-divergences) nói tiếp về hình học của các cách đo, còn [SD8](lesson:sd-protocol) xử lý những chỗ xác suất bằng $0$ khi hiệu chỉnh bằng tỉ số.

:::far Câu ở IT2 là một trường hợp riêng của câu này
IT2 nói làm mờ ảnh không tạo thêm thông tin: $I(X;Z)\le I(X;Y)$. Nhớ rằng $I(X;Y)$ là KL giữa phân phối chung $p_{XY}$ và tích $p_X\,p_Y$. Áp cùng một bước làm mờ, từ $Y$ sang $Z$, lên cả hai. Phân phối thứ nhất thành $p_{XZ}$, phân phối thứ hai thành $p_X\,p_Z$, nên KL sau xử lý chính là $I(X;Z)$. Định lý ở IT2 suy thẳng ra từ định lý ở đây.
:::

Lab gom các ví dụ của bài vào vài dòng tính. Trước khi đọc một con số KL, ở lab hay ở bất cứ đâu, hãy tập trả lời bốn câu: ai đứng trước, có chỗ nào mẫu số bằng $0$, cơ số log nào, tập kết quả gì.

[[25 code]]
.title IT4 · Từng số hạng của KL và cận Pinsker
.prompt Viết hàm KL trả về vô hạn khi $q_i=0$ ở nơi $p_i>0$. Với $p=(0{,}75;\,0{,}25)$ và $q=(0{,}5;\,0{,}5)$, in riêng từng số hạng rồi in tổng, TV và cận Pinsker. Đoán trước dấu của từng số hạng. Cuối cùng tính cả hai chiều cho $(1;\,0)$ và $(1/2;\,1/2)$.
.explain Bạn sẽ thấy số hạng $+0{,}304$ và $-0{,}173$, tổng khoảng $0{,}1308$, TV bằng $0{,}25$ nằm dưới cận khoảng $0{,}256$. Cặp thứ hai cho $\ln2$ ở một chiều và vô hạn ở chiều kia. Hàm không cộng $\varepsilon$ vào mẫu số, vì làm vậy sẽ giấu mất đúng điều ta muốn thấy.
[[/]]

[[26 summary]]
.items
- KL không âm vì nó là một trung bình. Từng số hạng, hay từng mẫu, vẫn có thể âm.
- Phân phối đứng sau phải dương ở mọi nơi phân phối đứng trước dương. Trên tập vô hạn, còn phải kiểm tra tổng có hội tụ không.
- KL nhỏ (log tự nhiên) chặn được độ lệch tuyệt đối của xác suất mọi sự kiện qua bất đẳng thức Pinsker. Nó không chặn độ lệch tương đối của sự kiện hiếm.
[[/]]

[[27 reflist]]
[[/]]

## IT4.8 | Hai điều kiện trông giống nhau mà ngược hướng

Giờ là lúc dấu $\le$ ở IT4.2 phát huy tác dụng. Khi ước lượng KL từ mẫu của $p$, người ta hay cộng thêm $\frac{q}{p}-1$, tin rằng trung bình của nó bằng $0$ nên không làm lệch kết quả. Trung bình ấy bằng $\sum_{i\in S}q_i-1$, và chỉ bằng $0$ khi $q$ **không đặt gì ngoài** $S$.

So với điều kiện để KL hữu hạn: $q$ phải **phủ hết** $S$. Một bên đòi $q$ đủ rộng, một bên đòi $q$ không quá rộng. Cặp $p=(1;\,0)$, $q=(1/2;\,1/2)$ thỏa điều kiện thứ nhất, KL là $\ln2$, nhưng vi phạm điều kiện thứ hai: trung bình của $q/p$ chỉ là $1/2$, nên công thức ước lượng cho kết quả thấp hơn KL thật đúng $1/2$ nat.

:::slow Nhìn từng mẫu một
Với $p=(1;\,0)$, lấy mẫu bao nhiêu lần cũng ra kết quả đầu. Mỗi mẫu cho $\ln\frac pq=\ln2\approx0{,}693$, đúng bằng KL. Cộng thêm $\frac qp-1=\frac12-1$, mỗi mẫu tụt còn $0{,}193$. Nửa xác suất kia của $q$ nằm ở kết quả thứ hai, nơi $p$ chẳng tới lần nào, nên không mẫu nào nhắc ta bù lại. Lấy thêm một nghìn mẫu cũng chỉ thêm một nghìn số $0{,}193$.
:::

Để tránh lỗi này, mỗi lần viết "tổng bằng $1$" trong một phép suy, hãy ghi rõ đang cộng trên toàn bộ kết quả hay chỉ trên những kết quả $p$ có thể sinh ra. [KL3](lesson:kl-estimation-audit) tính đúng độ lệch của $k_3$ trên ví dụ này, còn [KL1](lesson:kl-partitions) dùng quy tắc chuỗi để cho thấy gộp kết quả thì chỉ còn một cận dưới.

[[31 quiz]]
.qs
Q: Cho $p=(1;\,0)$ và $q=(0{,}5;\,0{,}5)$. Tổng của $q$ trên những kết quả mà $p$ có thể sinh ra là bao nhiêu?
A) $1$
B) $0{,}75$
C) $0$
*D) $0{,}5$
E: $p$ chỉ sinh ra kết quả đầu, nơi $q$ bằng $0{,}5$. Vì vậy bước cuối trong chứng minh là $\log0{,}5$, và phải viết $\le0$ chứ không được viết $=0$.

Q: Vẫn cặp đó, $D(p\Vert q)$ và $D(q\Vert p)$ bằng bao nhiêu?
*A) $\ln2$ và $\infty$
B) $\infty$ và $\ln2$
C) $0$ và $0$
D) $\ln2$ và $\ln2$
E: Ở chiều thứ hai, $q$ đặt xác suất vào kết quả mà $p$ coi là không thể, nên mẫu số bằng $0$.

Q: Trên tập vô hạn đếm được, $q$ dương ở mọi nơi $p$ dương. KL có chắc chắn hữu hạn không?
A) Có, vì không có phép chia cho $0$
*B) Không, tổng các log-tỉ số vẫn có thể phân kỳ
C) Có, miễn là cả hai đã chuẩn hóa
D) Có, nếu entropy của $p$ hữu hạn
E: Với $p_n=2^{-n}$ và $q_n\propto2^{-2^n}$, mỗi $n$ góp một lượng $\ln2$ nên tổng vô hạn, dù entropy của $p$ hữu hạn.

Q: Với KL tính bằng log tự nhiên, bất đẳng thức Pinsker nói gì?
A) $\mathrm{TV}\le\mathrm{KL}^2$
B) $\mathrm{TV}\ge\sqrt{\mathrm{KL}/2}$
*C) $\mathrm{TV}\le\sqrt{\mathrm{KL}/2}$
D) Hai phân phối cho cùng reward
E: Nó chặn trên độ lệch tuyệt đối của xác suất trên cùng một tập kết quả. Muốn suy sang reward, reward phải bị chặn.
[[/]]
