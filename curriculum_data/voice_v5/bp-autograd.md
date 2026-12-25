@lesson bp-autograd | BP3 | Autograd theo Đúng State: Leaf, Grad Storage, Freeze/Detach & Higher Order
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Autograd bên trong: gradient đi đâu, nằm ở đâu, ai dùng nó
@short
Autograd: ghi, lưu và cập nhật
@lede
Bạn in `x.grad` và thấy `None`. Mô hình hỏng rồi sao? Có thể, mà cũng có thể mọi thứ vẫn ổn. Để trả lời, ta tách ba câu hỏi hay bị gộp làm một: gradient có đường đi không, nó có được lưu lại không, và optimizer có dùng nó không.
@studio
- Kể lại ba câu hỏi về gradient (có đường đi không, có được lưu không, optimizer có dùng không) bằng một lớp đóng băng và một tensor trung gian.
- Tự tính gradient theo $x$ khi $w$ đóng băng, tích Hessian với vector của $x^3$, và cho biết phép tính nào mất khi `detach` dự đoán.
- Mở một vòng huấn luyện của bạn rồi lập bảng cho từng tensor quan trọng: có phải nút lá không, có cần gradient không, giá trị nào được lưu, đoạn nào tính lại, tham số nào thuộc optimizer.
@body

[[0 meaning]]
.why Phần lớn lỗi khó chịu với autograd không nằm ở đạo hàm. Chúng nằm ở chỗ thư viện có ghi phép tính không, giữ kết quả bao lâu và cộng vào đâu. Bài này sắp những chuyện ấy thành các câu hỏi riêng, để khi gặp `None` hay một lỗi runtime, bạn biết hỏi câu nào.
.learn
- Phân biệt nút lá với tensor trung gian, `.backward()` với `autograd.grad`, và `None` với số $0$.
- Dùng đúng năm công cụ dễ lẫn: đóng băng, `no_grad`, `eval`, `detach`, `clone`.
- Phân biệt `retain_grad`, `retain_graph` và `create_graph`, rồi tính một đạo hàm bậc hai.
- Nhận ra khi nào giá trị đã lưu bị ghi đè, khi nào mask đến quá muộn, và điều kiện để tính lại activation an toàn.
.pre BP1 và BP2 về toán của backprop; CA2 về Hessian, CA3 về các đại lượng được giữ cố định. P2 dựng trọn vòng huấn luyện ở chương sau.
.next OP2 và OP3 về optimizer; SF4 về adapter trên mô hình đóng băng; NM1 về buffer tự thay đổi.
[[/]]

## BP3.1 | Thấy None chưa chắc là không có gradient

Ở BP1 và BP2, bạn tự vẽ đồ thị, tự nhớ các giá trị rồi tự đi ngược. PyTorch làm cả ba việc ấy thay bạn, và phần lớn bất ngờ đến từ chỗ nó chọn ghi gì, giữ gì mà không nói ra. Bài này theo tài liệu chính thức của PyTorch 2.15; phiên bản khác có thể khác vài chi tiết. Chuyện gọi autograd trong từng bước huấn luyện để dành cho [P2](lesson:pt-train).

Ở chế độ mặc định, một phép tính được ghi vào đồ thị khi có ít nhất một đầu vào cần gradient. Đồ thị ấy cho lượt về biết đường mà đi.

Còn *nơi lưu* thì chọn lọc hơn. Tham số bạn tạo ra với `requires_grad=True` là các nút lá: chúng đứng ở đầu đồ thị, không do phép tính nào sinh ra. `.backward()` cộng gradient vào `.grad` của các nút này. Tensor trung gian cũng có gradient chảy qua, vì thiếu nó thì không về tới nút lá được, nhưng mặc định thư viện dùng xong là bỏ. Vì vậy `.grad` của nó là `None` dù đường đi vẫn thông. Muốn xem, bạn gọi `retain_grad()` trên tensor đó. Tên gọi này rất giống `retain_graph`, một tùy chọn khác hẳn, ta sẽ gặp ở BP3.5.

[[4 anim]]
% scene=backprop id=anim-bp-autograd-1
.lens Đổi nhãn để sai số bằng $0$ rồi xem mọi gradient biến mất.
[[/]]

[[5 conceptlab]]
% model=backprop id=bp-autograd-lab-1
.lens Giữ nguyên phép tính đi tới, lần lượt chọn chế độ thường, đóng băng và detach. Chế độ nào mất gradient của trọng số, chế độ nào mất cả đường về đầu vào?
[[/]]

## BP3.2 | Hai cách xin gradient

Gọi `.backward()` là nói với thư viện: "tính đi, rồi *cộng thêm* vào `.grad`". Vì là cộng thêm nên bạn phải tự xóa vào đúng lúc, thường là sau mỗi lần cập nhật. Gọi `autograd.grad` thì khác: bạn nêu tên những tensor cần gradient và nhận kết quả trả về như một hàm bình thường, `.grad` không bị đụng tới. Nếu đầu ra là vector, nhớ đưa thêm vector $u$ như ở [BP1](lesson:bp-graph).

Vậy `.grad` bằng `None` có thể vì tensor không tham gia tính loss, vì nó bị đóng băng, vì nó là tensor trung gian, hay vì bạn vừa xóa. Mỗi nguyên nhân cần một cách xử lý riêng, nên hãy tìm cho ra nó là cái nào.

Còn số $0$ là một gradient đã được tính hẳn hoi, chẳng qua các đóng góp triệt tiêu nhau hoặc hàm đang phẳng. Optimizer cũng đối xử khác: gặp `None` nó bỏ qua tham số, gặp $0$ nó vẫn có thể cập nhật vì còn momentum và weight decay. Vì thế đừng đổi hết `None` thành $0$ cho gọn. Và nhớ xem tham số có thật sự nằm trong optimizer không.

:::far Vì sao cộng thêm mà không ghi đè?
Phép cộng vào `.grad` chính là phép cộng ở nút dùng chung của BP1, kéo dài qua nhiều lần gọi. Một tham số dùng ở hai chỗ trong cùng một loss thì nhận tổng hai phần. Một tham số dùng trong hai loss, mỗi loss gọi backward riêng, cũng nhận tổng hai phần, vì đạo hàm của $L_1+L_2$ là tổng hai đạo hàm. Cách gom gradient từ nhiều micro-batch ở OP3 dựa vào đúng tính chất này.
:::

## BP3.3 | Đóng băng trọng số mà vẫn cần đi ngược qua nó

Nguyên nhân dễ hiểu lầm nhất trong bốn nguyên nhân trên là đóng băng, vì `None` ở đó không hề có nghĩa là đường gradient bị đứt. Cho $z=wx$, $L=z^2$, với $w=2$ đóng băng và $x=3$ do một mạng phía trước tạo ra. Lượt đi cho $z=6$. Mạng phía trước cần biết $\partial L/\partial x=2zw=2\cdot6\cdot2=24$. (F5.11 dùng cùng $w$ và $x$ nhưng loss có thêm hệ số $\tfrac12$, nên ở đó ra $12$.) Trong công thức có mặt $w$: ta không học $w$, nhưng vẫn cần nó để đưa lỗi về mạng phía trước. Nếu bọc cả lớp trong `no_grad`, con số $24$ này biến mất và mạng phía trước ngừng học. Tình huống ấy rất hay gặp khi có adapter hoặc embedding đang học nằm trước một mô hình đã đóng băng, như ở SF4.

Ngược lại, khi cả đầu vào lẫn trọng số đều không cần gradient, thư viện tự bỏ qua việc ghi. Còn `.eval()` thì sao? Nó chỉ đổi cách hoạt động của vài lớp như Dropout và BatchNorm, gradient vẫn được ghi như thường. Như vậy `requires_grad` chọn tham số nào cần gradient, `no_grad` tắt việc ghi, `eval` đổi hành vi của lớp.

## BP3.4 | Detach, clone và chuyện in loss

Cũng có khi bạn muốn cắt đường gradient thật, và chỉ ở một tensor. `detach()` làm việc đó. Nó hay bị lẫn với `clone()`, vì cả hai đều trả về một tensor trông y hệt bản gốc. `detach()` cho bạn một tensor mang cùng giá trị nhưng không còn nối với quá khứ. Tensor này thường dùng *chung vùng nhớ* với bản gốc, nên sửa tại chỗ bên này thì bên kia cũng đổi. `clone()` làm ngược lại: chép ra vùng nhớ mới, nhưng vẫn giữ đường gradient về bản gốc. Vì thế người ta hay ghép cả hai khi muốn một bản sao tách rời hoàn toàn. Nếu bạn `detach` rồi bật `requires_grad`, bạn có một nút lá mới, và lượt về sẽ dừng ở đó.

Lấy `.item()` để in loss là việc bình thường. Chỉ hỏng khi bạn đem con số Python ấy trở lại tính loss, vì con số thì không có đồ thị. Tương tự, `detach` target hay advantage thường là chủ ý, còn `detach` nhầm dự đoán thì mô hình ngừng học trong khi loss in ra vẫn y như cũ. BP1 đã cho thấy hai chương trình cùng loss mà khác gradient, nên một đường loss đẹp chưa nói được đồ thị có đúng không.

## BP3.5 | Đồ thị sống được bao lâu?

BP1.6 cho thấy lượt về phải mượn số của lượt đi, và giữ những số ấy tốn bộ nhớ. Vì vậy đi ngược xong một lần, thư viện giải phóng chúng ngay. Gọi `.backward()` lần hai trên cùng đồ thị sẽ báo lỗi, trừ khi lần đầu bạn đã đặt `retain_graph=True`, hoặc bạn chạy lại lượt đi. Tùy chọn ấy chỉ giữ đồ thị *cũ*.

Còn muốn lấy đạo hàm của chính gradient thì phải có đồ thị cho cả phép tính gradient, và đó là việc của `create_graph=True`. Nó tốn thêm bộ nhớ và cần mọi phép tính đều hỗ trợ đạo hàm bậc cao.

Ví dụ $L=x^3$: gradient $g=3x^2$, đạo hàm bậc hai $H=6x$. Tại $x=2$, cả hai tình cờ cùng bằng $12$. Tích của $H$ với hướng $v=3$ là $36$. Khi $x$ có hàng triệu chiều, ma trận $H$ không thể lưu nổi, nhưng tích $Hv$ thì vẫn tính được mà không cần dựng $H$: giữ $v$ cố định, gộp gradient thành một con số $g^\top v$ rồi lấy đạo hàm lần nữa. Ở ví dụ này $g\,v=3x^2\cdot3=9x^2$, đạo hàm là $18x$, tại $x=2$ ra đúng $36$. Đây vẫn là mẹo gộp vector thành một con số ở BP1.4, áp lên chính gradient. Tên của nó là HVP (Hessian-vector product), và nhiều thuật toán chỉ cần nó chứ không cần cả $H$.

## BP3.6 | Ghi đè, chia cho 0, và những điểm gãy

Giữ được đồ thị rồi, các giá trị bên trong còn phải nguyên vẹn: lượt về cần chúng đúng như lúc được lưu. Một phép sửa tại chỗ có thể ghi đè lên giá trị ấy. PyTorch đánh số phiên bản cho tensor và báo lỗi trong nhiều trường hợp như vậy. Gặp lỗi này, hãy bỏ phép sửa tại chỗ hoặc `clone` trước. Đừng dùng `.data` để né, vì khi đó lỗi im lặng còn gradient thì sai. Không phải mọi phép sửa tại chỗ đều hại, nhưng chạy êm cũng chưa có nghĩa là tính đúng.

Một cái bẫy khác: tính $x/y$ ở mọi vị trí rồi mới mask những chỗ $y=0$. Lượt đi trông sạch sẽ, vì các giá trị hỏng đã bị che. Nhưng phép chia vẫn nằm trong đồ thị, và lượt về gặp $0$ nhân với vô cực, ra NaN. Cách đúng là thay mẫu số bằng một giá trị an toàn *trước khi* chia.

:::slow Đã che đi rồi, sao gradient vẫn hỏng?
Lấy một ô có $x=1$, $y=0$. Lượt đi tính $x/y$ ra vô cực, rồi mask thay ô ấy bằng $0$. Lượt về, mask gửi về cho phép chia một gradient bằng $0$, đúng như bạn muốn. Nhưng phép chia còn nhân số $0$ ấy với đạo hàm cục bộ theo $y$ của nó, $-x/y^2$, tức âm vô cực. $0$ nhân vô cực là NaN. Nếu thay $y$ bằng $1$ trước khi chia, đạo hàm cục bộ chỉ là $-1$, nhân với $0$ ra $0$.
:::

Cuối cùng là các điểm gãy như ReLU tại $0$, nơi đạo hàm không tồn tại theo nghĩa thông thường. Với hàm lồi, người ta dùng subgradient: số $s$ nào thỏa $f(y)\ge f(x)+s^\top(y-x)$ với mọi $y$ thì chấp nhận được. Hàm $|x|$ tại $0$ nhận mọi số trong $[-1,1]$, và thư viện chọn $0$ theo quy ước. Vì vậy đừng lấy sai phân hữu hạn ngay tại điểm gãy làm chuẩn. Và nếu bạn tự viết backward trả về một số tùy ý, thư viện vẫn nhận, nhưng chẳng có lý thuyết nào bảo đảm số ấy là subgradient.

## BP3.7 | Tính lại thay vì lưu, với điều kiện

BP1 đã tính món lợi của activation checkpointing: bớt lưu, thêm công tính lại. Ở góc nhìn của autograd, điều kiện là lần chạy lại phải giống hệt lần đầu. Dropout phải rút lại cùng một mask, còn các lớp tự cập nhật buffer như BatchNorm có thể bị cập nhật hai lần. PyTorch có hai chế độ, reentrant và non-reentrant, cùng tùy chọn giữ trạng thái bộ sinh số ngẫu nhiên. Hãy đọc phạm vi của chúng, nhất là khi đoạn tính lại chuyển dữ liệu qua lại giữa các thiết bị.

Đến đây bạn có đủ câu hỏi để gỡ một lỗi gradient: tensor này có phải nút lá không, đồ thị có được ghi không, giá trị cần cho lượt về còn nguyên không, tham số có nằm trong optimizer không. Trả lời lần lượt sẽ nhanh hơn nhiều so với thêm `retain_graph=True` vào mọi nơi cho tới khi hết báo lỗi. Lab dưới đây ghi lại các trường hợp ấy bằng phép tính trên giấy, nó không mô phỏng PyTorch.

[[25 code]]
.title BP3 · Đường gradient khi đóng băng, khi detach, và đạo hàm bậc hai
.prompt Với $w=2$, $x=3$, $L=(wx)^2$, hãy điền trước một bảng: gradient theo $x$ và theo $w$ trong ba trường hợp thường, đóng băng $w$, detach dự đoán. Rồi tính gradient, đạo hàm bậc hai và HVP của $x^3$ tại $x=2$ theo hướng $3$.
.explain Trong lab, `None` nghĩa là "đường này đã bị cắt có chủ ý", bạn đừng đọc nó như kết quả chạy thật của thư viện. Hãy để ý dòng gọi backward hai lần mà không xóa: $12$ thành $24$.
[[/]]

## BP3.8 | Quên xóa gradient: bước thứ hai đi sai bao nhiêu?

Trở lại phép cộng thêm ở BP3.2, lần này với con số. Lấy $L=\tfrac12\theta^2$, bắt đầu ở $\theta=2$, learning rate $0{,}4$. Gradient chính là $\theta$. Bước một: $2-0{,}4\cdot2=1{,}2$. Bước hai nếu làm đúng: gradient $1{,}2$, tham số thành $1{,}2-0{,}48=0{,}72$.

Bây giờ quên xóa. Trong `.grad` còn $2$ của bước trước, cộng thêm $1{,}2$ thành $3{,}2$. Bước hai đi tới $1{,}2-1{,}28=-0{,}08$. Gần đáy hơn cả khi làm đúng! Đó là lý do lỗi này hay lọt lưới: nó không nhất thiết làm loss xấu ngay. Nhưng sang bước ba, gradient tích lũy là $3{,}2-0{,}08=3{,}12$, và tham số văng tới $-1{,}33$.

Bạn đã gặp cách cộng này ở OP1: momentum tính $v_t=\beta v_{t-1}+g_t$ rồi bước theo $v_t$. Quên xóa giống như dùng momentum với $\beta=1$: vận tốc cũ không bao giờ phai, nên tham số cứ lắc qua lắc lại quanh đáy.

Dĩ nhiên cũng có lúc bạn muốn cộng dồn, chẳng hạn chia một batch lớn thành bốn phần rồi gọi backward bốn lần trước khi cập nhật. Khi đó, nếu bốn phần bằng nhau và mỗi phần đã tự lấy trung bình, nhớ chia loss cho $4$. Và ghi một dòng chú thích trong code rằng chỗ này cộng dồn là cố ý.

[[30 summary]]
.items
- Tensor trung gian có `.grad` bằng `None` vẫn có thể đang cho gradient đi qua. Lưu trữ và đường đi là hai chuyện.
- Đóng băng tham số thì gradient vẫn đi xuyên qua lớp. `no_grad` mới cắt đường, còn `eval` chỉ đổi hành vi của lớp.
- `retain_graph` giữ đồ thị cũ để dùng lại, `create_graph` dựng đồ thị mới cho đạo hàm bậc hai. Tính lại activation thì phải giống hệt lần đầu.
[[/]]

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[32 quiz]]
.qs
Q: $z=wx$, $L=z^2$, $w=2$ đóng băng, $x=3$ đang học. $dL/dx$ bằng bao nhiêu?
A) $0$
B) $12$
*C) $24$
D) Luôn là `None`, vì $w$ đã đóng băng
E: $2zw=2\cdot6\cdot2=24$. Đóng băng $w$ chỉ khiến ta không tích gradient cho $w$, nó vẫn có mặt trong đạo hàm theo $x$.

Q: Bạn in `.grad` của một tensor trung gian và thấy `None`. Kết luận được gì?
A) Không có đường gradient đi qua nó
B) Optimizer sẽ tự bù phần thiếu
C) Loss không lấy đạo hàm được
*D) Chưa kết luận được, vì mặc định thư viện không lưu gradient ở đó
E: Gradient đi qua tensor trung gian rồi bị bỏ để tiết kiệm bộ nhớ. Muốn nhìn thấy nó, gọi `retain_grad()` trước khi backward.

Q: Bạn muốn lấy đạo hàm của chính gradient. Tùy chọn nào làm được việc này?
*A) `create_graph`
B) Chỉ cần `retain_graph`
C) Chỉ cần `eval`
D) Chỉ cần `zero_grad`
E: Phải có đồ thị cho phép tính gradient thì mới đi ngược qua nó được. `retain_graph` chỉ giữ đồ thị của lượt đi để dùng lại.

Q: Gọi `model.eval()` có tắt việc ghi gradient không?
A) Có
*B) Không, nó chỉ đổi cách hoạt động của vài lớp như Dropout
C) Chỉ tắt khi mô hình có BatchNorm
D) Không tắt, nhưng xóa hết `.grad`
E: Hai thứ độc lập với nhau: bạn có thể ở chế độ eval mà vẫn tính gradient, hoặc ở chế độ train bên trong `no_grad`.

Q: Không bao giờ xóa gradient giống với điều gì?
*A) Dùng momentum với $\beta=1$
B) Dùng weight decay
C) Đặt learning rate bằng $0$
D) Dùng dropout
E: Mọi gradient cũ được giữ nguyên trọng số mãi mãi. Vận tốc không phai nên tham số lao qua đáy rồi quay lại.
[[/]]
