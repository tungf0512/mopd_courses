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
.pre DF5 về dòng học được.
.next DF8 chưng cất để còn một bước.
[[/]]

## DF6.1 | Một bước Euler biến mọi thứ thành trung bình

Bài trước để lại cho ta một mô hình dòng biến nhiễu thành hai đích $-1$ và $+1$. Cho nó đi 200 bước thì kết quả hoàn hảo. Nhưng người dùng muốn nhanh, vậy ta thử đúng một bước. Kết quả thật khó chịu: mọi điểm, bất kể xuất phát ở đâu, đều rơi đúng vào $0$, nơi không có dữ liệu nào.

Phản xạ đầu tiên là nghi mạng học sai. Mạng không sai. Lúc $t=0$, vị trí hiện tại chưa cho biết gì về đích, nên vận tốc tốt nhất mạng nói được là $\mathbb{E}[x_1]-x_0$. Từ $x_0$ bước một đơn vị thời gian theo vận tốc ấy, ta tới $x_0+\mathbb{E}[x_1]-x_0=\mathbb{E}[x_1]=0$.

Với ảnh, thứ nằm ở chỗ đó là trung bình của mọi ảnh khớp với prompt: cái nhòe mà bạn hẳn đã gặp. Từ đây có hai câu hỏi. Làm sao dùng số bước cho khôn ngoan? Và làm sao để một bước là đủ?

[[4 anim]]
% scene=fewstep id=anim-df-solver-straight-1
.lens Bắt đầu với một bước để thấy cả đám rơi vào giữa, rồi tăng dần số bước.
[[/]]

## DF6.2 | Đếm theo số lần gọi mạng

Câu hỏi thứ nhất dẫn tới solver. Euler nhìn vận tốc một lần rồi đi luôn. Heun là solver bậc hai: nó đi thử một bước, nhìn vận tốc ở cuối, rồi lấy trung bình hai vận tốc. Vì Heun gọi mạng hai lần mỗi bước, muốn công bằng ta phải so theo số lần gọi. Lab đo khoảng cách $W_1$ từ mẫu tới đích, càng nhỏ càng tốt:

- Euler: $1{,}0000$ với 1 lần gọi, $0{,}4440$ với 2, $0{,}0504$ với 4, $0{,}0001$ với 8.
- Heun: $1{,}0000$ với 2 lần gọi, $0{,}2700$ với 4, $0{,}0054$ với 8, gần $0$ với 16.

Sách nói sai số của solver bậc hai giảm nhanh hơn khi bước nhỏ dần. Vậy mà ở đây Heun thua Euler với cùng số lần gọi. Lý thuyết về bậc hội tụ chỉ có hiệu lực khi bước đã đủ nhỏ và vận tốc trơn. Ví dụ của ta kết thúc ở hai điểm nhọn, nơi vận tốc đổi rất gắt, còn Euler thì tình cờ hợp với một dòng luôn co về đích.

Trên mô hình ảnh thật, [EDM](https://arxiv.org/abs/2206.00364) thấy Heun tiết kiệm đáng kể số lần gọi. Hai kết quả không mâu thuẫn. Chúng nói rằng bạn phải chọn solver bằng phép đo trên đúng mô hình của mình, với trục hoành là số lần gọi mạng chứ đừng dùng số bước.

## DF6.3 | Đường thẳng thì một bước là chính xác

Đổi solver mới chỉ chữa triệu chứng. Bước dài hỏng vì vận tốc thay đổi dọc đường, trong khi Euler giả vờ rằng nó đứng yên. Nếu vận tốc thật sự không đổi, một bước Euler dài bao nhiêu cũng đúng tuyệt đối. Vậy hãy đo xem dòng cong tới mức nào, bằng chênh lệch giữa vận tốc dọc đường và dây cung nối hai đầu:

[[12 formula]]
% công thức (giữ nguyên): S=\int_0^1\mathbb E\,\big\lVert (x_1-x_0)-v(x_t,t)\big\rVert^2\,dt,\qquad S=0\ \Rightarrow\ \text{một bước là đủ}
.cap $x_1-x_0$ là dây cung nối hai đầu, $v(x_t,t)$ là vận tốc tại chỗ. $S$ cộng dồn bình phương độ lệch giữa chúng trên cả hành trình.
[[/]]

Dòng của ta có độ cong trung bình $0{,}617$. Nó cong vì lý do đã gặp ở bài trước: lúc huấn luyện, đường của những cặp khác nhau cắt nhau, và ở mọi giao điểm mạng phải trả lời bằng trung bình. Muốn dòng thẳng, phải bớt giao cắt.

## DF6.4 | Reflow: để dòng tự ghép đôi lại

Ở DF5, ta thấy một dòng đã học luôn đưa mỗi điểm nhiễu tới một đích cố định, và các đường của nó không cắt nhau. [Rectified Flow](https://arxiv.org/abs/2209.03003) tận dụng đúng điều đó. Chạy dòng hiện tại từ mỗi $x_0$ tới điểm cuối $z_1$ của nó. Lấy cặp $(x_0,z_1)$ làm dữ liệu huấn luyện mới, rồi học flow matching thêm lần nữa.

Trong lab, sau một vòng reflow không còn cặp đường nào cắt nhau, và một bước Euler cho $W_1=0{,}0$. Trung bình bình phương quãng đường giảm từ $1{,}997$ xuống $0{,}402$.

Kết quả đẹp tuyệt đối ấy là đặc quyền của ví dụ một chiều, hai đích, với cặp ghép tính chính xác. Trong không gian ảnh, reflow làm đường thẳng hơn chứ chưa thẳng hẳn. Nó còn có một rủi ro: mỗi vòng học lại từ mẫu do chính mô hình sinh ra, nên sai số của vòng trước được chép sang vòng sau. Bạn sẽ nhận ra câu chuyện của [mô hình học từ chính đầu ra của mình](lesson:rsi-model-collapse).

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

Trong một chiều, $W_1$ rất dễ tính. Với ảnh, người ta thường dùng FID, và FID có thể che mất đúng những gì hỏng khi giảm số bước. Mẫu ít bước hay mất chi tiết nhỏ và mất đa dạng trước, trong khi các thống kê bậc hai của đặc trưng mà FID nhìn vào vẫn khá ổn. Vì vậy nên đo thêm hai thứ:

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
Q: Dữ liệu là $-1$ và $+1$, mỗi bên một nửa. Một bước Euler đưa các điểm nhiễu tới đâu?
A) Giữ nguyên chỗ cũ
*B) $0$, với mọi điểm
C) $-1$ hoặc $+1$, đúng tỉ lệ
D) $\pm0{,}5$
E: Ở $t=0$, vận tốc là $\mathbb{E}[x_1]-x_0$. Cộng vào $x_0$ thì còn lại $\mathbb{E}[x_1]=0$, bất kể xuất phát ở đâu.

Q: Vẽ biểu đồ so các solver cho công bằng thì trục hoành nên là gì?
A) Số ảnh sinh ra
B) Bậc của solver
*C) Số lần gọi mạng
D) Số bước
E: Heun gọi mạng hai lần mỗi bước, guidance lại nhân đôi. Chi phí thật nằm ở số lần gọi.

Q: Heun là solver bậc hai, vì sao trong lab nó lại thua Euler?
A) Vì Euler lúc nào cũng tốt hơn
B) Vì Heun không dùng tới vận tốc
*C) Vì bước còn dài và vận tốc đổi rất gắt gần đích
D) Vì lab tính sai $W_1$
E: Bậc hội tụ chỉ nói về lúc bước đã đủ nhỏ và vận tốc trơn. Trên ảnh thật, EDM thấy điều ngược lại.

Q: Reflow tạo ra các cặp huấn luyện mới bằng cách nào?
*A) Ghép mỗi nhiễu với điểm mà dòng hiện tại đưa nó tới
B) Ghép nhiễu với ảnh có màu gần nhất
C) Bỏ hết nhiễu ban đầu
D) Ghép ngẫu nhiên thêm lần nữa
E: Các đường của một dòng không cắt nhau, nên cặp ghép theo dòng gọn hơn hẳn cặp ghép bừa.

Q: Làm nhiều vòng reflow có rủi ro gì?
A) Đường càng lúc càng cong
B) Mất nguồn Gaussian
C) Bắt buộc phải chuyển sang SDE
*D) Học từ mẫu do chính mô hình sinh ra nên chép cả lỗi
E: Điểm cuối của vòng trước trở thành dữ liệu của vòng sau, nên sai số đi theo.

Q: Một dòng hoàn toàn thẳng có chắc là vận chuyển tối ưu không?
A) Có, nếu dùng Euler
*B) Không, trong nhiều chiều nó vẫn có thể ghép vòng vèo
C) Không, vì vận chuyển tối ưu phải cong
D) Có, luôn luôn
E: Thẳng là đủ để đi một bước. Tối ưu là yêu cầu mạnh hơn về cách ghép cặp.
[[/]]
