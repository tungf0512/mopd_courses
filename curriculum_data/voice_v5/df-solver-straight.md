@lesson df-solver-straight | DF6 | Đi Ít Bước: Solver, Độ Cong Và Reflow
@sig meaning.h3.p.p.anim.h3.p.ul.p.p.h3.p.formula.p.h3.p.p.h3.p.h3.ul.p.h3.p.ul.p.code.conceptlab.summary.reflist.quiz
@title
Đi ít bước: solver, độ cong và reflow
@short
Ít bước hơn
@lede
Dữ liệu chỉ có $-1$ và $+1$. Đi một bước Euler, mọi điểm rơi đúng vào 0, nơi chẳng có dữ liệu nào. Bài này chữa bằng solver tốt hơn, rồi chữa tận gốc bằng cách làm đường đi thẳng lại.
@studio
- Một nhà thiết kế hỏi vì sao ảnh sinh ở chế độ một bước lại nhòe. Bạn trả lời thế nào mà không dùng công thức?
- Đích là $-1$ (25%) và $+1$ (75%). Một bước Euler đưa mọi điểm tới đâu, và vì sao không phụ thuộc điểm xuất phát?
- Thiết kế một báo cáo so ba bộ lấy mẫu, trong đó lỗi của solver tách riêng khỏi lỗi của mô hình.
@body

[[0 meaning]]
.why Mỗi bước lấy mẫu là một lần gọi mạng, tức là thời gian và tiền. Muốn giảm số bước, bạn cần hiểu vì sao bước dài lại hỏng, rồi chọn giữa đổi solver và làm thẳng đường đi.
.learn
- Giải thích vì sao đi một bước lại ra trung bình của dữ liệu.
- So các solver theo số lần gọi mạng.
- Mô tả một vòng reflow và giới hạn của nó.
.pre DF5 về vận tốc trung bình và lý do dòng bị cong.
.next DF7 thêm guidance (mỗi bước gọi mạng hai lần), DF8 chưng cất để còn một bước.
[[/]]

## DF6.1 | Một bước Euler biến mọi thứ thành trung bình

Bài trước để lại cho ta một mô hình dòng biến nhiễu thành hai đích $-1$ và $+1$. Cho nó đi 200 bước thì kết quả hoàn hảo. Nhưng người dùng muốn nhanh, vậy ta thử đúng một bước. Kết quả thật khó chịu: mọi điểm, bất kể xuất phát ở đâu, đều rơi đúng vào $0$, nơi không có dữ liệu nào.

Phản xạ đầu tiên là nghi mạng học sai, nhưng mạng không sai. Theo DF5, nó trả lời bằng trung bình của $x_1-x_0$ trên các cặp đi qua chỗ đang đứng. Lúc $t=0$, chỗ đang đứng chính là $x_0$, còn đích được ghép ngẫu nhiên nên chưa lộ ra chút nào. Vậy vận tốc tốt nhất mạng nói được là $\mathbb{E}[x_1]-x_0$. Từ $x_0$ bước một đơn vị thời gian theo vận tốc ấy, ta tới $x_0+\mathbb{E}[x_1]-x_0=\mathbb{E}[x_1]=0$.

Với ảnh, thứ nằm ở chỗ đó là trung bình của mọi ảnh khớp với prompt: cái nhòe mà bạn hẳn đã gặp. Vận tốc trung bình chỉ đưa đám cát tới đúng đích nếu ta hỏi lại nó liên tục dọc đường, khi vị trí mới dần tiết lộ điểm này sẽ về đâu. Từ đây có hai câu hỏi. Làm sao dùng số bước cho khôn ngoan? Và làm sao để một bước là đủ?

[[4 anim]]
% scene=fewstep id=anim-df-solver-straight-1
.lens Bắt đầu với một bước để thấy cả đám rơi vào giữa, rồi tăng dần số bước.
[[/]]

## DF6.2 | Đếm theo số lần gọi mạng

Câu hỏi thứ nhất dẫn tới solver, tức thuật toán đi theo dòng bằng những bước hữu hạn. Euler nhìn vận tốc một lần rồi đi luôn. Heun là solver bậc hai: nó đi thử một bước, nhìn vận tốc ở cuối, rồi lấy trung bình hai vận tốc. Vì Heun gọi mạng hai lần mỗi bước, muốn công bằng ta phải so theo số lần gọi. Lab đo khoảng cách $W_1$ từ mẫu tới đích, tức quãng đường trung bình ít nhất để dời đám mẫu thành đám đích. Càng nhỏ càng tốt:

- Euler: $1{,}0000$ với 1 lần gọi, $0{,}4440$ với 2, $0{,}0504$ với 4, $0{,}0001$ với 8.
- Heun: $1{,}0000$ với 2 lần gọi, $0{,}2700$ với 4, $0{,}0054$ với 8, gần $0$ với 16.

Sách nói sai số của solver bậc hai giảm nhanh hơn khi bước nhỏ dần. Vậy mà ở đây Heun thua Euler với cùng số lần gọi. Lý thuyết về bậc hội tụ chỉ có hiệu lực khi bước đã đủ nhỏ và vận tốc trơn. Ví dụ của ta kết thúc ở hai điểm nhọn, nơi vận tốc đổi rất gắt, còn Euler thì tình cờ hợp với một dòng luôn co về đích.

Trên mô hình ảnh thật, [EDM](https://arxiv.org/abs/2206.00364) thấy Heun tiết kiệm đáng kể số lần gọi. Hai kết quả không mâu thuẫn, vì hai dòng khác nhau. Bạn phải chọn solver bằng phép đo trên đúng mô hình của mình, với trục hoành là số lần gọi mạng chứ đừng dùng số bước.

## DF6.3 | Đường thẳng thì một bước là chính xác

Đổi solver mới chỉ chữa triệu chứng. Bước dài hỏng vì vận tốc thay đổi dọc đường, trong khi Euler giả vờ rằng nó đứng yên. Nếu vận tốc thật sự không đổi, một bước Euler dài bao nhiêu cũng đúng tuyệt đối. Vậy hãy đo xem dòng cong tới mức nào, bằng chênh lệch giữa vận tốc dọc đường và dây cung nối hai đầu:

[[12 formula]]
% công thức (giữ nguyên): S=\int_0^1\mathbb E\,\big\lVert (x_1-x_0)-v(x_t,t)\big\rVert^2\,dt,\qquad S=0\ \Rightarrow\ \text{một bước là đủ}
.cap $x_1-x_0$ là dây cung nối hai đầu, $v(x_t,t)$ là vận tốc tại chỗ. $S$ cộng dồn bình phương độ lệch giữa chúng trên cả hành trình.
[[/]]

Trông rất giống loss ở DF5.2, nhưng ở đây $x_0$ và $x_1$ là hai đầu của chính một đường trong dòng, không phải cặp ghép ngẫu nhiên.

Dòng của ta có độ cong trung bình $0{,}617$. Nó cong vì lý do đã gặp ở bài trước: lúc huấn luyện, đường của những cặp khác nhau cắt nhau, và ở mọi giao điểm mạng phải trả lời bằng trung bình. Muốn dòng thẳng, phải bớt giao cắt.

:::far Gradient descent cũng là Euler
Xét dòng "cứ trôi ngược gradient": $\frac{d\theta}{ds}=-\nabla L(\theta)$. Đi một bước Euler dài $\eta$ trên dòng ấy, bạn được đúng gradient descent, với $\eta$ là learning rate. Hai bài có chung một bệnh: vận tốc đổi dọc đường mà ta giả vờ nó đứng yên. Ở [CA2](lesson:ca-curvature), hướng cong nhất bắt $\eta<2/L$; ở đây, chỗ dòng cong nhất bắt ta chia nhỏ bước.
:::

## DF6.4 | Reflow: để dòng tự ghép đôi lại

Ở DF5, ta thấy một dòng đã học luôn đưa mỗi điểm nhiễu tới một đích cố định, và các đường của nó không cắt nhau. [Rectified Flow](https://arxiv.org/abs/2209.03003) tận dụng đúng điều đó. Chạy dòng hiện tại từ mỗi $x_0$ tới điểm cuối $z_1$ của nó. Lấy cặp $(x_0,z_1)$ làm dữ liệu huấn luyện mới, rồi học flow matching thêm lần nữa.

:::slow Ghép lại thì được gì?
Lấy hai điểm nhiễu $-1$ và $+1$, hai đích cũng là $-1$ và $+1$. Ghép ngẫu nhiên thì một nửa số lần hai điểm phải đổi bên, đường của chúng cắt nhau. Bình phương quãng đường là $4$ hoặc $0$, trung bình $2$. Dòng đã học thì đưa điểm phải về đích phải, điểm trái về đích trái. Dạy lại trên hai cặp ấy: không ai cắt đường ai, quãng đường còn $0$, và ở mỗi chỗ chỉ còn một vận tốc nên mạng khỏi phải trả lời lưng chừng.
:::

Trong lab, sau một vòng reflow không còn cặp đường nào cắt nhau, và một bước Euler cho $W_1=0{,}0$. Trung bình bình phương quãng đường giảm từ $1{,}997$ xuống $0{,}402$.

Kết quả đẹp tuyệt đối ấy chỉ có vì đây là ví dụ một chiều, hai đích, với cặp ghép tính chính xác. Trong không gian ảnh, reflow làm đường thẳng hơn chứ chưa thẳng hẳn. Nó còn có một rủi ro: mỗi vòng học lại từ mẫu do chính mô hình sinh ra, nên sai số của vòng trước được chép sang vòng sau. Bạn sẽ nhận ra câu chuyện của [mô hình học từ chính đầu ra của mình](lesson:rsi-model-collapse).

## DF6.5 | Thẳng chưa chắc đã ngắn nhất

Quãng đường vừa giảm mạnh, nên rất dễ nghĩ reflow đã tìm ra cách vận chuyển tối ưu. Hai việc này khác nhau. Vận chuyển tối ưu tìm cách ghép có tổng chi phí nhỏ nhất. Reflow chỉ bảo đảm chi phí **không tăng**, với mọi hàm chi phí lồi.

Trong một chiều, hai thứ trùng nhau vì cách ghép giữ nguyên thứ tự trái phải chính là tối ưu. Trong nhiều chiều thì không: một dòng có thể hoàn toàn thẳng mà vẫn ghép vòng vèo hơn mức cần thiết. Nếu mục tiêu của bạn chỉ là đi ít bước thì thẳng là đủ.

## DF6.6 | Ba con đường tới ít bước

Gom lại, bạn có ba cách, xếp theo chi phí tăng dần:

- **Đổi solver và lịch bước.** Không phải huấn luyện lại. Thường đưa từ hàng trăm xuống vài chục lần gọi mạng.
- **Làm thẳng dòng.** Dùng reflow, hoặc ghép đôi theo vận chuyển tối ưu ngay từ đầu.
- **Chưng cất.** Dạy một student nhảy xa, bắt chước nhiều bước của teacher. [DF8](lesson:df-distill) dành cho cách này.

Hãy thử theo đúng thứ tự ấy. Nhiều mô hình được báo cáo là "cần 50 bước" chỉ vì người chạy dùng lịch mặc định.

## DF6.7 | Đo thế nào cho khỏi tự lừa mình?

Trong một chiều, $W_1$ rất dễ tính. Với ảnh, người ta thường dùng FID: rút đặc trưng của ảnh thật và ảnh sinh bằng một mạng có sẵn, rồi so trung bình và hiệp phương sai của hai đám. FID có thể che mất đúng những gì hỏng khi giảm số bước. Mẫu ít bước hay mất chi tiết nhỏ và mất đa dạng trước, trong khi các thống kê bậc hai của đặc trưng mà FID nhìn vào vẫn khá ổn. Vì vậy nên đo thêm hai thứ:

- Giữ nguyên nhiễu ban đầu, so ảnh ít bước với ảnh nhiều bước. Mọi sai khác ở đây là lỗi của solver, đã tách khỏi lỗi của mô hình.
- Sinh nhiều ảnh cho một prompt và đo khoảng cách giữa chúng. Nếu các ảnh giống nhau dần khi giảm bước, bạn đang trượt về phía trung bình, đúng cái bệnh ở đầu bài.

Khi viết báo cáo, hãy ghi số lần gọi mạng, kể cả phần gọi thêm cho guidance. Với [classifier-free guidance](lesson:df-guidance), mỗi bước gọi mạng hai lần, nên "20 bước" thật ra là 40 lần gọi.

[[26 code]]
.title DF6 · Euler, Heun và một vòng reflow
.prompt Đoán trước xem một bước Euler đưa điểm xuất phát $x_0=2$ tới đâu, rồi chạy. Sau đó tự viết thêm trường hợp hai đích có tỉ lệ 25% và 75%, và kiểm tra xem cả đám rơi vào đâu.
.explain Bảng đầu tiên in $W_1$ theo số lần gọi mạng của hai solver, phần sau đo độ cong rồi làm một vòng reflow. Để ý một chi tiết: bảng tính tròn cho Heun hai lần gọi mỗi bước, dù bước cuối dùng Euler nên thật ra chỉ gọi một lần. Tính lại cho Heun phần lợi ấy thì Euler vẫn nhỉnh hơn trong ví dụ này.
[[/]]

[[27 conceptlab]]
% model=gradient id=clab-df-solver-straight
.lens Bước dài trên mặt cong thì vọt quá chỗ cần tới. Tích phân ODE bằng Euler gặp đúng vấn đề này.
[[/]]

[[28 summary]]
.items
- Lúc $t=0$, vận tốc tốt nhất chỉ về trung bình của dữ liệu, nên một bước dài cho ra ảnh nhòe.
- Solver bậc cao chỉ có lợi khi bước đủ nhỏ và vận tốc trơn. Hãy đo trên mô hình của bạn, theo số lần gọi mạng.
- Đường thẳng thì một bước Euler là chính xác. Reflow ghép lại các cặp bằng chính dòng đã học để bớt cong.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Dữ liệu là $-1$ và $+1$, mỗi bên một nửa. Dòng đã học tốt. Một bước Euler từ $t=0$ tới $t=1$ đưa các điểm nhiễu tới đâu?
A) $-1$ hoặc $+1$, tùy dấu của $x_0$
*B) $0$, bất kể điểm xuất phát ở đâu
C) Đứng yên, vì vận tốc trung bình là 0
D) $-1$ hoặc $+1$, mỗi bên một nửa
>A) Lúc $t=0$, điểm nhiễu chưa nói gì về đích, nên mạng không thể chọn đích theo dấu của $x_0$. Nó chỉ trả lời được bằng trung bình.
>C) Vận tốc tại $x_0$ là $\mathbb{E}[x_1]-x_0=-x_0$, không phải 0. Bạn đã lấy trung bình cả theo $x_0$, trong khi mạng nhìn thấy $x_0$.
>D) Đó là điều ta mong, và nó cần 200 bước. Một bước giả định vận tốc không đổi suốt đường, nên mọi điểm dồn vào một chỗ.
E: Ở $t=0$, vận tốc tốt nhất là $\mathbb{E}[x_1]-x_0$. Cộng vào $x_0$ thì còn lại $\mathbb{E}[x_1]=0$, bất kể xuất phát ở đâu. Với ảnh, đó là cái ảnh nhòe trung bình.
S: DF6.1

Q: Bạn so Euler với Heun trên một mô hình có dùng classifier-free guidance. Trục hoành của biểu đồ nên là gì?
A) Số bước lấy mẫu
B) Bậc hội tụ của solver
*C) Số lần gọi mạng
D) Số ảnh đã sinh ra
>A) Cùng số bước, Heun tốn gấp đôi Euler, và guidance nhân đôi cả hai. Số bước giấu mất chi phí thật.
>B) Bậc hội tụ là tính chất của solver, không phải chi phí. Ta cần biết mỗi mức chất lượng tốn bao nhiêu.
>D) Số ảnh là cỡ mẫu để đo chất lượng, như nhau cho mọi solver. Chi phí của mỗi ảnh mới là thứ cần so.
E: Chi phí thật nằm ở số lần gọi mạng: Heun gọi hai lần mỗi bước, và classifier-free guidance nhân đôi thêm. "20 bước" có thể là 40 hay 80 lần gọi.
S: DF6.2

Q: Heun là solver bậc hai. Vì sao trong lab nó vẫn thua Euler khi cùng số lần gọi mạng?
A) Bậc hai chỉ hơn khi dữ liệu có nhiều chiều
B) Bảng đã tính dư cho Heun một lần gọi mạng
*C) Bước còn dài và vận tốc đổi gắt gần đích
D) Mạng học sai vận tốc, Heun nhân đôi lỗi ấy
>A) Số chiều không phải điều kiện. Lợi thế bậc hai cần bước đủ nhỏ và vận tốc trơn; EDM thấy lợi trên ảnh vì ở đó điều kiện ấy gần đúng hơn.
>B) Chi tiết ấy có thật, nhưng tính lại cho Heun phần lợi đó thì Euler vẫn nhỉnh hơn trong ví dụ này.
>D) Mạng không sai: dòng 200 bước cho kết quả hoàn hảo. Vấn đề nằm ở cách solver đi theo một vận tốc đổi gắt.
E: Bậc hội tụ chỉ nói về lúc bước đã đủ nhỏ và vận tốc trơn. Ví dụ của ta kết thúc ở hai điểm nhọn nên điều kiện ấy chưa đạt. Trên ảnh thật, EDM thấy điều ngược lại, nên phải đo trên đúng mô hình của mình.
S: DF6.2

Q: Reflow tạo ra các cặp huấn luyện mới bằng cách nào?
*A) Ghép mỗi nhiễu với điểm cuối mà dòng đưa nó tới
B) Ghép mỗi nhiễu với điểm dữ liệu nằm gần nó nhất
C) Ghép nhiễu với dữ liệu thật ngẫu nhiên thêm lần nữa
D) Ghép mỗi nhiễu với điểm mà một bước Euler đưa tới
>B) Ghép theo khoảng cách là ý của vận chuyển tối ưu. Reflow không tìm cặp gần nhất, nó dùng chính dòng đã học.
>C) Ghép ngẫu nhiên là cách huấn luyện ban đầu, chính là thứ sinh ra giao cắt và làm dòng cong.
>D) Một bước Euler đưa mọi điểm về trung bình. Reflow phải chạy trọn dòng, nhiều bước, để lấy điểm cuối $z_1$.
E: Chạy dòng hiện tại từ mỗi $x_0$ tới điểm cuối $z_1$, rồi học lại trên cặp $(x_0,z_1)$. Các đường của một dòng không cắt nhau, nên cặp ghép theo dòng gọn hơn hẳn cặp ghép bừa.
S: DF6.4

Q: Làm nhiều vòng reflow trên mô hình ảnh có rủi ro gì?
A) Đường đi cong dần lên sau mỗi vòng
B) Chi phí vận chuyển tăng sau mỗi vòng
C) Mô hình quên mất nguồn nhiễu Gaussian
*D) Sai số của vòng trước bị chép sang vòng sau
>A) Mỗi vòng làm đường thẳng hơn chứ không cong hơn. Trên ảnh nó chỉ chưa thẳng hẳn.
>B) Reflow bảo đảm chi phí không tăng, với mọi hàm chi phí lồi. Rủi ro nằm ở chỗ khác.
>C) Mỗi vòng vẫn bắt đầu từ $x_0$ lấy từ nguồn Gaussian. Thứ đổi là điểm cuối, vốn do mô hình sinh ra.
E: Điểm cuối của vòng trước trở thành dữ liệu của vòng sau. Mô hình học từ chính đầu ra của mình, nên sai số đi theo, giống chuyện mô hình sụp khi tự học từ dữ liệu của mình.
S: DF6.4

Q: Một dòng trong nhiều chiều đã hoàn toàn thẳng. Nó có chắc là vận chuyển tối ưu không?
A) Có, vì đường thẳng là ngắn nhất giữa hai đầu
*B) Không, nó vẫn có thể ghép cặp vòng vèo hơn
C) Không, vì vận chuyển tối ưu luôn đi đường cong
D) Có, vì reflow luôn kéo chi phí về cực tiểu
>A) Mỗi đường ngắn nhất giữa hai đầu của nó, nhưng tối ưu là câu hỏi về cách chọn cặp đầu nào đi với đầu nào.
>C) Vận chuyển tối ưu cũng đi đường thẳng. Điều nó đòi thêm là cách ghép cặp có tổng chi phí nhỏ nhất.
>D) Reflow chỉ bảo đảm chi phí không tăng. Không tăng chưa có nghĩa là đã nhỏ nhất.
E: Thẳng là đủ để đi một bước. Tối ưu là yêu cầu mạnh hơn về cách ghép cặp. Trong một chiều hai thứ trùng nhau vì ghép giữ thứ tự là tối ưu; trong nhiều chiều thì không.
S: DF6.5
[[/]]
