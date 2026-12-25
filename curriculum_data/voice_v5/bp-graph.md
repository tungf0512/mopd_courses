@lesson bp-graph | BP1 | Backprop từ Computational Graph: Adjoint, Fan-Out, VJP Seeds & Chi phí
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.p.h3.p.p.formula.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.formula.p.summary.reflist.quiz
@title
Backprop trên đồ thị: cộng đủ mọi con đường
@short
Backprop trên đồ thị tính toán
@lede
Một giá trị trung gian được dùng ở hai nơi. Khi gradient quay về, nó phải nghe cả hai phía. Quên một phía thì chương trình vẫn chạy, loss vẫn in ra, chỉ có gradient là sai. Bài này tính tay một ví dụ như thế cho tới khi bạn không quên được nữa.
@studio
- Dùng một nút có hai nhánh và một đầu ra hai thành phần để kể lại: đồ thị lưu gì, gradient lượt về là gì, và phần nào không thuộc về backprop.
- Tự tính ba kết quả của bài: gradient $44$ khi đủ hai nhánh, $32$ khi chặn một nhánh, và VJP với hai vector $u$ khác nhau.
- Lấy một hàm Python ngắn của bạn, vẽ đồ thị rồi ghi: thứ tự lượt về, giá trị nào phải lưu, vector $u$ ở đầu ra là gì, đại lượng nào được giữ cố định.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Autograd làm backprop thay bạn mỗi ngày, nên khi gradient sai, rất khó biết sai ở đâu nếu chưa từng tự làm. Bài này cho bạn hai thói quen: cộng đủ mọi đường đi qua một nút, và luôn hỏi "gradient của con số nào" trước khi tính.
.learn
- Đi ngược một đồ thị theo đúng thứ tự và cộng đóng góp ở nút dùng chung.
- Tính trọn một ví dụ hai nhánh, rồi xem kết quả đổi ra sao khi chặn gradient ở một nhánh.
- Phân biệt VJP, JVP và ma trận Jacobian đầy đủ, biết lúc nào nên đi xuôi, lúc nào nên đi ngược.
- Ước lượng bộ nhớ và công tính của lượt về, và cách đổi thứ này lấy thứ kia.
.pre B7 và CA1 về đạo hàm nhiều biến, F5 về backprop cơ bản, LA1 về kích thước ma trận.
.next BP2 áp dụng cho tensor; BP3 xem thư viện lưu trữ ra sao; TF2 suy gradient cho attention.
[[/]]

## BP1.1 | Vẽ phép tính ra thành đồ thị

Ở [B7](lesson:b-calculus) bạn đã gặp Jacobian, bảng ghi đủ mọi đạo hàm riêng của một hàm nhiều đầu vào, nhiều đầu ra. F5 thì tính tay gradient trên một chuỗi thẳng, và tới cuối bài mới gặp một giá trị rẽ làm hai nhánh. Chương trình thật phần lớn giống trường hợp sau: một giá trị tính xong được đem dùng ở nhiều chỗ. Vì thế ta vẽ phép tính thành đồ thị. Mỗi nút là một giá trị, mũi tên cho biết nó được tính từ những nút nào, và nút cuối cùng là loss.

Backprop đi ngược từ nút cuối và chỉ xử lý một nút khi mọi nút dùng nó đã xong, vì lúc ấy nút mới nhận đủ phần của mình. Ở từng chỗ nó áp dụng quy tắc chuỗi và cộng các đóng góp. Chọn loss nào, cập nhật tham số ra sao là chuyện của phần khác.

Cách làm này gọi là vi phân tự động. Nó không biến đổi công thức trên giấy như khi bạn học giải tích, cũng không nhích đầu vào rồi đo như sai phân hữu hạn. Nó lấy đạo hàm của đúng những phép tính *vừa chạy*. Nếu chương trình có `if` hay vòng lặp, mỗi lần chạy có thể cho một đồ thị khác, và bạn nhận đạo hàm của nhánh đã đi qua. Còn bản thân việc rẽ nhánh hay lấy mẫu một token rời rạc thì không có đạo hàm để đi qua, như biến Bernoulli ở CA3: nhích xác suất $p$ một chút, mẫu rút ra gần như chắc chắn vẫn y nguyên.

[[5 anim]]
% scene=backprop id=anim-bp-graph-1
.lens Màu hồng là lượt về: đi ngược qua mỗi phép tính, gradient lại được nhân với một đạo hàm cục bộ.
[[/]]

[[6 conceptlab]]
% model=backprop id=bp-graph-lab-1
.lens Giữ nguyên phép tính đi tới, lần lượt chọn chế độ thường, đóng băng và detach. Loss có đổi không? Đường nào còn đưa gradient về đầu vào?
[[/]]

## BP1.2 | Mỗi nút nhận về một "độ nhạy"

Với mỗi nút $z$, ta quan tâm tới một đại lượng: loss đổi bao nhiêu khi $z$ nhích một chút. Ký hiệu là $\bar z=\partial L/\partial z$, tên hay gặp trong sách là adjoint, và nó có cùng kích thước với $z$. Loss tự nhạy với chính nó đúng $1$, nên lượt về bắt đầu bằng $\bar L=1$. Sau đó, mỗi nút $z=f(x)$ gửi về cho $x$ một phần $J_f(x)^\top\bar z$, và phần này được **cộng thêm** vào những gì $x$ đã nhận. Khi mọi thứ còn là số đơn, $J_f$ chỉ là đạo hàm cục bộ $f'(x)$ và phần gửi về là $f'(x)\,\bar z$.

Hai phép tính quen thuộc cho bạn cảm giác về quy tắc này. Phép cộng $z=a+b$ chép nguyên $\bar z$ cho cả hai bên. Phép nhân $z=ab$ thì gửi chéo: $a$ nhận $b\bar z$, $b$ nhận $a\bar z$. Giờ cho $a$ và $b$ là cùng một biến $x$. Nó nhận hai phần $x\bar z$, cộng lại thành $2x\bar z$, khớp với đạo hàm $2x$ của $x\cdot x$. Nếu lập trình bằng phép gán thay cho phép cộng, phần đến sau đè mất phần đến trước và bạn chỉ còn một nửa.

Ở EM1, bảng embedding dùng chung cho đầu vào và đầu ra cũng nhận gradient từ hai đường rồi cộng lại. Ở SF4, tín hiệu về đầu vào của một lớp có LoRA là tổng của phần qua trọng số gốc và phần qua adapter.

## BP1.3 | Tính tay một nút có hai nhánh

Đặt $u=x^2$, $v=u^2$, $w=3u$, $L=v+w$. Nút $u$ được dùng hai lần. Tại $x=2$, lượt đi cho $u=4$, $v=16$, $w=12$, $L=28$.

Lượt về bắt đầu từ $\bar L=1$. Vì $L=v+w$ là phép cộng, số $1$ ấy được chép cho cả hai: $\bar v=\bar w=1$. Nhánh $v=u^2$ có đạo hàm cục bộ $2u$ nên gửi về $u$ một phần $2u=8$. Nhánh $w=3u$ gửi một phần $3$. Cộng lại, $\bar u=11$. Cuối cùng $\bar x=\bar u\cdot2x=11\cdot4=44$.

:::slow Vì sao cộng hai phần, không chọn một?
Nhích $u$ từ $4$ lên $4{,}01$ rồi xem $L$ đổi bao nhiêu. Nhánh $v=u^2$ tăng khoảng $8\cdot0{,}01=0{,}08$, nhánh $w=3u$ tăng $0{,}03$. $L$ là tổng hai nhánh nên tăng $0{,}11$, gấp $11$ lần cú nhích. Một cú nhích của $u$ lan sang cả hai nhánh cùng lúc và loss hứng cả hai, nên độ nhạy của nó phải là $8+3$.
:::

Kiểm tra bằng cách khác: $L=x^4+3x^2$ có đạo hàm $4x^3+6x=32+12=44$. Khớp. Còn nếu phần $3$ đè lên phần $8$, bạn sẽ nhận $12$; nếu chỉ giữ nhánh $v$, bạn nhận $32$. Chỉnh learning rate không cứu được, vì sai số nằm ở chỗ thiếu hẳn một con đường.

Mạng hồi quy, loại mạng đọc chuỗi từng bước và mang theo một trạng thái $h_t$, cũng dùng đúng quy tắc này. Trải $h_t=f_\theta(h_{t-1},x_t)$ ra theo thời gian, ta được một đồ thị mà cùng bộ tham số $\theta$ xuất hiện ở mọi bước. Đó là backpropagation through time. Lấy bản nhỏ nhất: $h_0=1$, $h_t=a\,h_{t-1}$, hai bước, $L=h_2=a^2$. Tham số $a$ được dùng hai lần, mỗi lần góp một phần $a$, nên đạo hàm đầy đủ là $2a$, tức $4$ khi $a=2$.

Chuỗi dài thì tốn bộ nhớ, nên người ta hay cắt bớt. Nếu `detach` $h_1$, gradient chỉ còn đi qua bước cuối và bằng $2$. Cắt như vậy tiết kiệm bộ nhớ và công tính, đổi lại các bước xa không còn được nhận lỗi về mình: gradient này là của một bài toán khác, đừng coi nó như gradient cũ được tính rẻ hơn. Cũng lưu ý rằng ta đi ngược được qua thời gian vì mọi bước đều có đạo hàm. Với một môi trường hộp đen trong RL, bạn cần policy gradient ở R3, cách tính không đòi đạo hàm của môi trường.

## BP1.4 | Đầu ra là vector thì "gradient" của cái gì?

Giả sử $y=f(x)$ có nhiều thành phần. Loss chưa có, vậy lượt về bắt đầu bằng số nào? Bạn phải tự chọn một vector $u$, và khi đó một lượt ngược cho $J^\top u$, gọi là VJP (vector-Jacobian product). Đó chính là gradient của con số $u^\top f(x)$ khi giữ $u$ cố định, chứ chưa phải toàn bộ ma trận $J$. Trong PyTorch, vector này là tham số `grad_outputs` của `autograd.grad`. Nếu đầu ra là một con số thì thư viện tự điền $1$.

Thử với hàm hai đầu ra bạn đã gặp ở B7.4, $f(x_1,x_2)=(x_1x_2,\;x_1^2+x_2)$ tại $(2,3)$. Hai hàng của Jacobian là $(3,2)$ và $(4,1)$. Chọn $u=(2,-1)$, ta có $J^\top u=(6-4,\;4-1)=(2,3)$. Bạn có thể kiểm lại mà không cần ma trận nào: với $u$ này, con số $u^\top f(x)$ là $2x_1x_2-(x_1^2+x_2)$, đạo hàm theo $x_1$ là $2x_2-2x_1=2$ và theo $x_2$ là $2x_1-1=3$.

Chọn $u=(1,1)$, kết quả là $(7,3)$. Cùng một hàm, cùng một điểm, hai câu hỏi khác nhau nên hai đáp án. Vì vậy khi ai đó nói "gradient của vector này", hãy hỏi họ đã gộp các thành phần lại thế nào.

[[17 formula]]
% công thức (giữ nguyên): \overline x=J_f(x)^\top\overline y,\qquad u^\top(Jv)=v^\top(J^\top u)
.cap Vế trái là một bước của lượt về. Vế phải nói rằng đi xuôi theo hướng $v$ rồi đo bằng $u$, hay đi ngược từ $u$ rồi đo theo $v$, đều cho cùng một số. Đây là phép kiểm rất tiện cho code tự viết.
[[/]]

## BP1.5 | Đi xuôi hay đi ngược?

F5 đã kể sơ rằng đạo hàm còn tính được theo chiều xuôi. Ở đây ta đếm số lượt cho cụ thể. Đi xuôi thì chọn một hướng $v$ ở đầu vào, hướng bất kỳ, và nhận $Jv$. Đi ngược thì chọn $u$ ở đầu ra và nhận $J^\top u$. Muốn dựng cả ma trận $J$, bạn phải chạy nhiều lượt: đi xuôi cần số lượt bằng số chiều đầu vào, đi ngược cần số lượt bằng số chiều đầu ra. Huấn luyện mạng có hàng triệu đầu vào và một đầu ra, nên đi ngược thắng lớn. Khi bạn chỉ quan tâm vài hướng ở đầu vào mà đầu ra có rất nhiều thành phần, đi xuôi lại lợi hơn.

Hai cách còn ghép được với nhau để tính các tích có đạo hàm bậc hai mà không phải dựng cả ma trận Hessian. Trên thực tế, lựa chọn còn tùy phép tính nào được thư viện hỗ trợ và bạn còn bao nhiêu bộ nhớ. Muốn biết cách nào chạy nhanh trên GPU của mình thì phải đo.

## BP1.6 | Lượt về cần nhớ lại những gì?

Ở BP1.3, muốn có phần $2u=8$ ta phải còn nhớ $u=4$ từ lượt đi. Lượt về nào cũng mượn số của lượt đi, chỉ khác ở chỗ mượn gì. Để lấy đạo hàm của phép nhân, bạn cần giá trị hai đầu vào. Với $\exp$ thì chỉ cần đầu ra, vì đạo hàm của nó là chính nó. Thư viện dựa vào đó để quyết định lưu cái gì, tính lại cái gì. Nhưng nếu bạn ghi đè lên một giá trị mà lượt về còn cần, quy tắc chuỗi sẽ dùng nhầm số.

Về công tính, một phép nhân ma trận dày kéo theo hai phép nhân ở lượt về nếu cả hai đầu vào đều cần gradient. Từ đó có câu "huấn luyện tốn khoảng ba lần forward". Hãy dùng nó để nhẩm nhanh, đừng dùng để hứa hẹn thời gian chạy. Trọng số đóng băng, tính lại activation, phép thưa và chính optimizer đều kéo con số thật đi chỗ khác.

## BP1.7 | Loss giống hệt, gradient khác nhau

Quay lại ví dụ hai nhánh, nhưng lần này chặn gradient ở nhánh thứ hai: $L=u^2+3\cdot\operatorname{stopgrad}(u)$ với $u=x^2$. Lượt đi tại $x=2$ vẫn cho $28$. Lượt về thì $\bar u$ chỉ còn $8$, nên $\bar x=8\cdot4=32$ thay cho $44$. Hai chương trình in ra cùng một loss mà học theo hai hướng khác nhau. Đôi khi bạn chặn có chủ đích, chẳng hạn để giữ target đứng yên. Khi đó, công thức bạn đem ra đối chiếu cũng phải chặn ở đúng chỗ ấy. Còn nếu bạn chặn nhầm, nhìn loss sẽ không bao giờ phát hiện ra.

:::far Chặn có chủ đích ở các chương sau
Phép chặn này sẽ quay lại dưới tên `detach` hay stop-gradient. DQN ở R9 chặn gradient qua mục tiêu, kẻo mạng giảm loss bằng cách kéo nhãn về phía mình. R3 và R4 chặn advantage vì nó đóng vai dữ liệu. Cả hai giống ví dụ $44$ và $32$: lượt đi không đổi con số nào, chỉ câu hỏi mà gradient trả lời là khác.
:::

Lab dưới đây chỉ có vài phép nhân cộng trên đúng những đồ thị nhỏ này. Khi tự làm với một hàm của mình, hãy ghi ra theo thứ tự: mũi tên phụ thuộc, giá trị ở lượt đi, thứ cần lưu, vector $u$ ở đầu ra, thứ tự đi ngược và những gì giữ cố định.

[[27 code]]
.title BP1 · Hai nhánh, một nhánh bị chặn, và hai vector u
.prompt Tính tay bốn thứ trước khi chạy: gradient đủ hai nhánh, gradient khi chặn nhánh $3u$, VJP với $u=(2,-1)$ và với $u=(1,1)$. Sau đó đổi $3u$ thành $5u$ và đoán xem kết quả nào đổi, kết quả nào giữ nguyên.
.explain Mỗi hàm trong lab viết sẵn đúng một công thức bạn vừa suy, chưa phải bộ vi phân tự động tổng quát. Dòng cuối kiểm tra $u^\top(Jv)=v^\top(J^\top u)$: hai số in ra phải bằng nhau.
[[/]]

## BP1.8 | Nhớ ít đi, tính lại nhiều hơn

Vì lượt về mượn số của lượt đi, mạng $64$ tầng phải giữ kết quả trung gian của cả $64$ tầng để chờ. Nếu GPU không đủ chỗ thì sao? Ta chỉ lưu $8$ mốc, cách nhau $8$ tầng. Khi lượt về đi tới đoạn nào, ta chạy lại lượt đi của đoạn ấy từ mốc gần nhất. Cách này tên là activation checkpointing.

Lúc cao điểm, bộ nhớ chứa $8$ mốc cộng $8$ tầng đang được tính lại, tổng là $16$ thay cho $64$. Cái giá là khoảng một lượt forward nữa. Nếu lượt về tốn gấp đôi lượt đi, tổng công việc tăng từ $3$ lên $4$ đơn vị, tức chậm hơn khoảng $33\%$.

[[31 formula]]
% công thức (giữ nguyên): \text{bộ nhớ}(s)=\frac{L}{s}+s,\qquad \text{nhỏ nhất khi } s=\sqrt L
.cap Ở đây $L$ là số tầng, $s$ là khoảng cách giữa hai mốc: số hạng đầu đếm các mốc, số hạng sau đếm các tầng của đoạn đang tính lại.
[[/]]

Với $L=64$, chọn $s=8$ cho $16$. Đặt mốc dày hơn, $s=4$, tốn $20$ vì nhiều mốc. Đặt thưa hơn, $s=16$, cũng tốn $20$ vì đoạn tính lại dài. Khoảng cách bằng căn bậc hai của số tầng vì thế là điểm khởi đầu hợp lý. Với Transformer, người ta hay đặt mốc ở ranh giới giữa các khối rồi chỉnh theo bộ nhớ đo được. Có một điều kiện dễ quên: lần chạy lại phải dùng đúng dropout mask của lần đầu. Dùng mask khác thì gradient thuộc về một phép tính bạn chưa từng thực hiện.

[[33 summary]]
.items
- Nút được dùng ở nhiều nơi thì cộng mọi đóng góp. Ghi đè là mất hẳn một con đường, và loss không báo cho bạn biết.
- Một lượt ngược trả lời một câu hỏi: gradient của $u^\top f(x)$ với $u$ bạn đã chọn. Nó chưa cho cả ma trận Jacobian.
- Có thể đổi bộ nhớ lấy công tính bằng cách tính lại, miễn là lần tính lại giống hệt lần đầu.
[[/]]

[[34 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[35 quiz]]
.qs
Q: Cho $u=x^2$, $L=u^2+3u$. Đạo hàm của $L$ theo $x$ tại $x=2$ bằng bao nhiêu?
*A) $44$
B) $32$
C) $12$
D) $28$
>B) Bạn chỉ giữ nhánh $u^2$: $2u\cdot2x=8\cdot4$. Nhánh $3u$ cũng gửi về $u$ một phần $3$, phải cộng vào.
>C) Phần $3$ của nhánh $3u$ đã đè lên phần $8$ của nhánh $u^2$. Ở nút dùng chung, các phần phải cộng lại chứ không gán.
>D) $28$ là giá trị của $L$ ở lượt đi. Đề hỏi $L$ nhạy bao nhiêu theo $x$.
E: Hai nhánh cùng gửi về $u$: $\bar u=2u+3=8+3=11$, nhân với $2x=4$ được $44$. Kiểm lại bằng $L=x^4+3x^2$, đạo hàm $4x^3+6x=44$. Ra $32$ hay $12$ nghĩa là một nhánh đã bị bỏ quên hoặc bị đè.
S: BP1.3

Q: Vẫn phép tính ấy, nhưng chặn gradient ở nhánh $3u$ và giữ nguyên lượt đi. Đạo hàm bây giờ là bao nhiêu?
A) $44$
*B) $32$
C) $12$
D) $0$
>A) Bạn đã tính như chưa chặn gì. Stopgrad giữ nguyên lượt đi nhưng xóa phần mà nhánh $3u$ gửi về $u$.
>C) Bạn đã chặn nhầm nhánh: $3\cdot4=12$ là phần của chính nhánh $3u$, nhánh đang bị chặn. Phần còn lại là của $u^2$.
>D) Stopgrad chỉ đặt trên nhánh $3u$. $u$ vẫn nhận phần $2u=8$ từ nhánh $u^2$, nên gradient không về 0.
E: Chỉ còn nhánh $u^2$ gửi về $2u=8$, nhân với $2x=4$ được $32$. Loss vẫn là $28$, nên nhìn loss bạn không thấy khác biệt nào giữa hai chương trình.
S: BP1.7

Q: Jacobian có hai hàng $(3,2)$ và $(4,1)$, chọn $u=(2,-1)$. VJP bằng bao nhiêu?
A) $(4,7)$
B) $(7,3)$
*C) $(2,3)$
D) $(10,5)$
>A) Bạn đã nhân $J$ với $u$, tức lấy từng hàng nhân với $u$. VJP nhân $J^\top$, nên lấy từng cột nhân với $u$.
>B) $(7,3)$ là kết quả với $u=(1,1)$, tức gộp hai đầu ra bằng phép cộng. Ở đây $u=(2,-1)$.
>D) Bạn đã bỏ mất dấu trừ của thành phần thứ hai trong $u$. Với $u=(2,-1)$, cột đầu cho $3\cdot2-4=2$.
E: $J^\top u=(3\cdot2-4,\;2\cdot2-1)=(2,3)$: mỗi thành phần là một cột của $J$ nhân với $u$. Kết quả $(7,3)$ là của $u=(1,1)$, một câu hỏi khác về cùng hàm, cùng điểm.
S: BP1.4

Q: Đầu ra là một vector và bạn chạy một lượt ngược với vector $u$ ở đầu ra. Bạn nhận được gì?
A) Toàn bộ ma trận Jacobian của $f$ tại $x$
B) Gradient riêng của từng thành phần đầu ra
C) Gradient của tổng mọi thành phần đầu ra
*D) $J^\top u$, tức gradient của con số $u^\top f(x)$
>A) Muốn có cả $J$ phải chạy nhiều lượt ngược, mỗi lượt với một $u$ khác nhau. Một lượt chỉ cho một tổ hợp.
>B) Gradient của từng thành phần là các hàng của $J$. Một lượt ngược chỉ trả về một tổ hợp của chúng, có trọng số $u$.
>C) Đó chỉ là trường hợp $u=(1,\dots,1)$. Với $u$ khác, như $(2,-1)$, kết quả khác hẳn.
E: Chọn $u$ là chọn cách gộp các đầu ra thành một con số $u^\top f(x)$, và lượt ngược cho gradient của đúng con số ấy. Muốn có từng hàng của $J$ thì phải chạy nhiều lượt với nhiều $u$ khác nhau.
S: BP1.4

Q: Mạng $64$ tầng, cứ $8$ tầng lưu một mốc. Lúc cao điểm của lượt về phải giữ bao nhiêu kết quả trung gian?
A) $8$
B) $64$
C) $9$
*D) $16$
>A) Bạn mới đếm các mốc. Khi lượt về tới một đoạn, $8$ tầng của đoạn ấy được tính lại và phải nằm trong bộ nhớ cùng lúc.
>B) $64$ là khi lưu mọi tầng, tức không dùng checkpointing.
>C) Bạn chỉ thêm một tầng đang xử lý. Lượt về của đoạn cần kết quả của cả $8$ tầng trong đoạn ấy.
E: $8$ mốc, cộng thêm $8$ tầng của đoạn đang được tính lại, tổng là $16$ thay cho $64$. Đây cũng là điểm thấp nhất của $L/s+s$ khi $s=\sqrt{64}=8$.
S: BP1.8
[[/]]
