# op-beyond-adam
## Hai gradient chênh nhau 25.000 lần, một độ dài bước
Hai tham số cùng nằm trong một mạng. Bước nào tham số thứ nhất cũng nhận gradient 50, tham số thứ hai nhận 0,002. Với learning rate η = 0,001, SGD dịch chúng đi 0,05 và 0,000002, chênh nhau 25.000 lần. Adam dịch cả hai đi 0,001.

Lý do nằm trong công thức ở [OP2](lesson:opt-adaptive). Khi gradient giữ nguyên giá trị g, sau phép bù ta có m = g và v = g². Tỉ số m/√v bằng g/|g|, tức là +1 hoặc −1. Độ lớn bị chia mất, chỉ còn **dấu**.

Vậy lấy dấu luôn cho gọn? Cách đó có tên là [signSGD](https://arxiv.org/abs/1802.04434): xem gradient dương hay âm, rồi đi một đoạn đúng bằng η. Nó còn tiết kiệm đường truyền giữa các máy, vì mỗi tham số chỉ cần một bit.

Người ta hay nhớ thành "Adam luôn đi đúng η". Câu ấy chỉ đúng khi gradient ổn định: ở OP2.8, với gradient +1, −1, +1, −1, bước của Adam co còn khoảng 0,053η.

Ta sẽ đi theo ba hướng: lấy dấu cho triệt để, lấy dấu của cả một ma trận, và bỏ lịch learning rate.

## Lion: mọi tham số đi cùng một độ dài
Dấu của riêng gradient hiện tại quá nhạy với nhiễu. Lion trộn gradient mới với bộ nhớ m trước, rồi mới lấy dấu:

$$c_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\qquad \theta_t=\theta_{t-1}-\eta\,\operatorname{sign}(c_t),\qquad m_t=\beta_2m_{t-1}+(1-\beta_2)g_t$$

Mặc định trong [bài báo Lion](https://arxiv.org/abs/2302.06675) là β₁ = 0,9 và β₂ = 0,99. Chỉ còn một bộ nhớ, không có v. Nếu lưu bằng fp32, Adam tốn 8 byte trạng thái cho mỗi tham số (F4.8), Lion tốn 4.

Cái giá là Lion không biết đi chậm lại. Lab cho hai optimizer nhận cùng một dãy gradient đồ chơi, tín hiệu 0,1 lẫn trong nhiễu có độ lệch chuẩn 1. Bước trung bình của Adam là 0,183η, còn của Lion vẫn là η, dài gấp 5,5 lần. Tác giả khuyên dùng learning rate nhỏ hơn AdamW từ 3 đến 10 lần.

Weight decay phải chỉnh theo. Ở OP2.5, mỗi bước trọng số co theo hệ số 1 − ηλ, nên giảm η đi 5 lần thì λ cần tăng 5 lần để giữ lực co.

Tác giả báo cáo Lion càng có lợi khi batch càng lớn. Một cách hiểu: gradient càng nhiễu, dấu của nó càng dễ sai.

## Dấu của một ma trận là gì?
Phần lớn trọng số của mạng nằm trong các ma trận. Hãy lấy một bản cập nhật 2 × 2:

$$G=\begin{pmatrix}1{,}55&1{,}45\\1{,}45&1{,}55\end{pmatrix}$$

Cho hướng (1, 1) đi qua, ta được (3, 3): kéo giãn 3 lần. Cho hướng (1, −1) đi qua, ta được (0,1; −0,1): chỉ còn một phần mười. Đó chính là hai giá trị kỳ dị ở [LA3](lesson:la-spectrum), σ₁ = 3 và σ₂ = 0,1. Đo bằng tổng bình phương như LA3.3, hướng yếu chỉ giữ 0,01/9,01, khoảng 0,11% bản cập nhật. Cộng G vào trọng số thì gần như chỉ một hướng được học.

Phản xạ tự nhiên là lấy dấu từng ô. Bốn ô đều dương, nên ta được ma trận toàn số 1. Thử lại: (1, 1) thành (2, 2), còn (1, −1) thành (0, 0). Hướng yếu mất hẳn, vì dấu của từng ô không nhìn thấy các hướng.

Cách đúng là làm với giá trị kỳ dị điều ta vừa làm với con số: giữ hướng, đưa độ lớn về 1. Gom các hướng ra uᵢ thành cột của U, các hướng vào vᵢ thành cột của V, xếp các σᵢ lên đường chéo của Σ:

$$G=U\Sigma V^\top\quad\longrightarrow\quad UV^\top$$

Với G ở trên, hướng vào và hướng ra trùng nhau, nên UVᵀ là ma trận đơn vị. Cả hai hướng được kéo đúng 1 lần, mỗi hướng giữ 50%. Phép này gọi là **trực giao hóa**.

## Tới UVᵀ mà không cần SVD
Tính SVD cho mọi ma trận ở mọi bước thì quá chậm. May là ta chỉ cần đẩy mọi σ về 1. Hãy xem phép lặp này trên một con số:

$$x\;\leftarrow\;\tfrac32x-\tfrac12x^3$$

Bắt đầu từ 0,5: vòng đầu cho 0,75 − 0,0625 = 0,6875. Tiếp tục, ta được 0,8688, rồi 0,9753, rồi 0,9991. Tới 1 thì nó đứng yên, vì 3/2 − 1/2 = 1.

Đem sang ma trận, x³ được thay bằng XXᵀX. Nhân ra, các U và V ở giữa triệt tiêu và còn lại UΣ³Vᵀ: hướng giữ nguyên, chỉ σ bị lũy thừa ba. Vậy vài phép nhân ma trận đã chạy công thức trên cho **mọi** giá trị kỳ dị cùng lúc. Đó là phép lặp Newton–Schulz. Trước khi lặp, ta chia G cho chuẩn Frobenius để mọi σ nằm trong khoảng từ 0 tới 1.

Chuẩn ấy ở đây là 3,0017, nên hai giá trị kỳ dị thành 0,9994 và 0,0333. Gần 0, mỗi vòng chỉ nhân số nhỏ với khoảng 1,5, và phải 11 vòng nó mới vượt 0,99. Bài viết về [Muon](https://kellerjordan.github.io/posts/muon/) của Keller Jordan dùng một đa thức dốc hơn ở gần 0:

$$x\;\leftarrow\;3{,}4445\,x-4{,}7750\,x^3+2{,}0315\,x^5$$

Qua 5 vòng, 0,0333 thành 0,115; 0,388; 1,075; 0,687 rồi 1,129. Số 0,9994 thì kết thúc ở 0,697. Chẳng số nào bằng đúng 1, nhưng từ chênh nhau 30 lần, hai hướng còn chênh chưa tới 2 lần. Muon đổi độ chính xác lấy tốc độ.

## Muon dùng ở đâu, và đã thấy được gì?
Một bước Muon gồm ba việc: cộng gradient vào momentum như ở [OP1](lesson:opt-dynamics), trực giao hóa momentum bằng Newton–Schulz, rồi trừ kết quả nhân với learning rate.

Nó chỉ dành cho **ma trận ẩn**, tức các ma trận trọng số nằm giữa mạng. Bias và các vector khác vẫn để AdamW lo: một vector xem như ma trận một cột chỉ có một giá trị kỳ dị, chẳng có gì để cân lại. Lớp đầu đổi mỗi từ thành một vector (embedding) và lớp cuối cho ra điểm số cũng dùng AdamW, theo khuyến nghị của tác giả.

Tác giả thấy cập nhật của SGD-momentum và Adam trên các ma trận này gần như có hạng thấp, và đoán rằng Muon có ích vì những hướng yếu cũng cần học. Đó là giả thuyết. Ở ví dụ của ta, σ₂ = 0,1 có thể là tín hiệu hiếm, cũng có thể chỉ là nhiễu của mini-batch, và Muon khuếch đại cả hai như nhau. Bạn thử nghĩ một thí nghiệm để phân biệt.

Bài viết ấy báo cáo kỷ lục tốc độ trên những bài toán nhỏ, và để ngỏ chuyện Muon có hợp cho fine-tune hay RL không. Sau đó [Muon is Scalable for LLM Training](https://arxiv.org/abs/2502.16982) thêm weight decay, chỉnh độ dài bước cho từng tham số, và báo cáo hiệu quả tính toán gấp khoảng 2 lần AdamW trong thiết lập của họ.

## Ba optimizer, ba cái thước
Trong mọi bước **dài bằng 1**, bước nào làm loss giảm nhiều nhất? Đáp án tùy cái thước đo độ dài. Theo xấp xỉ bậc nhất ở OP1.1, khi đi ngược dấu gradient, mức giảm là tổng các tích giữa từng ô của hai bên.

- **Thước ℓ₂** là độ dài thông thường, căn của tổng bình phương. Bước tốt nhất nằm dọc theo gradient. Đó là SGD.
- **Thước ℓ∞** chỉ nhìn tham số bị dịch xa nhất, nên tham số nào cũng nên đi hết mức, miễn đúng chiều. Đó là signSGD.
- **Thước phổ** đo giá trị kỳ dị lớn nhất, nên hướng nào cũng nên được kéo hết mức. Đó là UVᵀ của Muon.

Kiểm tra với G. Theo thước ℓ₂, ba bước (dọc gradient, dấu từng ô, trực giao hóa) làm loss giảm 3,002; 3,000; 2,192. Theo thước ℓ∞: 5,813; 6,000; 3,100. Theo thước phổ: 3,003; 3,000; 3,100. Mỗi bước thắng ở đúng cái thước của nó.

Bài [Old Optimizer, New Norm](https://arxiv.org/abs/2409.20325) phát triển góc nhìn này: tắt các trung bình trượt đi thì vài optimizer quen thuộc, trong đó có Adam, trở thành "xuống dốc nhanh nhất" theo một chuẩn nào đó. Tác giả đề xuất cho mỗi loại lớp một thước riêng. Lớp nào hợp với thước nào vẫn là câu hỏi mở.

## Bỏ lịch learning rate được không?
Ở F4.6 và [OP3](lesson:opt-training-step), learning rate giảm dần theo tổng số bước T, nên phải chọn T từ đầu. Ta cần giảm vì gần đáy, gradient thật rất nhỏ còn nhiễu thì vẫn thế: bước dài khiến tham số lắc mãi.

Một cách khác để dập lắc là lấy trung bình các điểm đã đi qua. Lệch trái và lệch phải bù cho nhau, giống trung bình Monte Carlo ở [F1](lesson:g1-prob). Schedule-free để z đi từng bước, để x là trung bình của các z, rồi đo gradient ở một điểm y nằm giữa:

$$y=(1-\beta)z+\beta x,\qquad z\leftarrow z-\gamma\,\nabla L(y),\qquad x\leftarrow x+\frac{z-x}{t+1}$$

Ở đây γ là learning rate giữ nguyên, t là số bước đã đi. Lab thử trên cái bát đồ chơi θ²/2 với gradient nhiễu, learning rate 0,1, trung bình 300 seed:

- SGD giữ nguyên learning rate: loss 0,0241 ở bước 300, 0,0246 ở bước 1.000. Nó kẹt lại vì nhiễu.
- SGD có lịch giảm về 0 tại bước 1.000: đạt 0,0024 ở cuối, nhưng nếu phải dừng ở bước 300 thì là 0,0167.
- Schedule-free: 0,0069 ở bước 300, 0,0027 ở bước 1.000. Nó thua lịch chọn đúng T một chút, bù lại dừng sớm vẫn ổn.

Trên bài toán thật, [The Road Less Scheduled](https://arxiv.org/abs/2405.15682) báo cáo kết quả sánh được với các lịch tốt. Learning rate vẫn phải dò, và [mã nguồn của tác giả](https://github.com/facebookresearch/schedule_free) vẫn khuyên có warmup.

Khi đánh giá hay lưu mô hình, phải lấy x, nếu không bạn đang chấm một mô hình khác. [MT3](lesson:mt-continuation-retention) sẽ gặp lại phép trung bình trọng số khi trộn nhiều checkpoint.

## Thử optimizer mới sao cho công bằng?
Schedule-free có hơn SGD kèm lịch không? Lab cho cả hai 300 bước trên cái bát ở trên, và đặt lịch của SGD đúng 300 bước.

- Cùng learning rate 0,01: schedule-free thắng, 0,0641 so với 0,2195.
- Cùng learning rate 0,03: SGD thắng, 0,0027 so với 0,0288.
- Dò riêng trong năm mức: SGD tốt nhất ở 0,03 với 0,0027, schedule-free tốt nhất ở 0,1 với 0,0069.

"Cùng learning rate" nghe công bằng, vậy mà nó cho phép bạn chọn trước người thắng. Hãy so hai cấu hình tốt nhất, mỗi bên được dò với cùng số lần thử.

Giờ nhìn từng seed. SGD tốt hơn về trung bình, vậy mà schedule-free vẫn thắng ở 99 trên 300 seed. Chạy một lần duy nhất, bạn có khoảng một phần ba khả năng kết luận ngược. Hãy chạy nhiều seed rồi so theo cặp như ở [ST2](lesson:st-testing-bootstrap).

Cuối cùng là ngân sách: cùng số token, và ghi cả thời gian thật, vì mỗi bước Muon tốn thêm vài phép nhân ma trận. Theo bài viết về Muon, lỗi hay gặp trong các bài báo optimizer là mốc AdamW được dò quá sơ sài. Lần tới đọc "nhanh gấp đôi AdamW", hãy tìm xem AdamW được dò mấy lần.
