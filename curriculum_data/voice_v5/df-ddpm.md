@lesson df-ddpm | DF2 | DDPM: Nhảy Tới Bước t, Đi Ngược Một Bước Và Ba Cách Đặt Đích
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.p.p.p.h3.p.p.ul.p.anim.h3.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
DDPM: phá ảnh thật nhanh, rồi học đi ngược từng bước
@short
DDPM từ hai Gaussian
@lede
Phá hỏng một bức ảnh thì chẳng cần học. Còn đi ngược lại? Từng bước một, hóa ra chỉ là cân nhắc giữa hai nguồn tin, và ta sẽ làm bằng tay.
@studio
- Giải thích cho người chưa học xác suất vì sao đi ngược từng bước nhỏ lại dễ hơn đi ngược một bước lớn.
- Cho $\bar\alpha$ ở bước trước là $0{,}8$, $\beta=0{,}1$, $x_0=0$, $x_t=1$. Tính trung bình và phương sai của bước trước.
- Dữ liệu của bạn có độ lệch chuẩn bằng 5. Nêu hai cách xử lý trước khi dùng một lịch nhiễu có sẵn.
@body

[[0 meaning]]
.why DDPM là điểm xuất phát của phần lớn mô hình sinh ảnh ngày nay. Bài này đi hết một vòng: phá ảnh bằng một công thức, đi ngược một bước bằng tay, rồi xem vì sao cùng một mạng mà bảo nó đoán thứ khác nhau lại cho kết quả khác nhau.
.learn
- Suy ra công thức nhảy thẳng tới bước $t$ bất kỳ.
- Tính hậu nghiệm của một bước ngược bằng trung bình theo độ chính xác.
- Chọn giữa đoán $\epsilon$, $x_0$ và $v$ tùy theo mức nhiễu.
.pre N4 về diffusion nhập môn, PB2 về phương sai.
.next DF3 nối việc khử nhiễu với score.
[[/]]

## DF2.1 | Bước 1.000 chỉ còn 0,6% tín hiệu

Ở [DF1](lesson:df-transport) ta có đám cát và bản chỉ dẫn, nhưng chưa nói bản chỉ dẫn ấy học từ đâu. DDPM trả lời bằng một mẹo: đi chiều dễ trước, rồi học chiều khó từ những gì vừa thấy.

Chiều dễ là phá. Lấy một bức ảnh, thu nhỏ độ sáng một chút rồi cộng thêm chút nhiễu Gaussian. Lặp lại 1.000 lần theo lịch của [DDPM](https://arxiv.org/abs/2006.11239). Hệ số đứng trước ảnh gốc nhỏ dần: 0,9471 ở bước 100, 0,7239 ở bước 250, 0,2803 ở bước 500, 0,0579 ở bước 750, và chỉ còn 0,0064 ở bước 1.000. Tới đó, bức ảnh gần như chỉ là nhiễu.

Chiều phá không có gì để học. Nhưng nó cho ta một món quà: nếu mỗi bước phá đủ nhỏ thì bước đi ngược cũng gần như một Gaussian. Mạng chỉ còn phải học trung bình của Gaussian ấy.

[[4 anim]]
% scene=ddpmpost id=anim-df-ddpm-1
.lens Hai gợi ý kéo về hai chỗ khác nhau. Nhìn xem đường gộp nằm gần bên nào, và vì sao nó hẹp hơn cả hai.
[[/]]

## DF2.2 | Nhảy thẳng tới bước $t$

Muốn huấn luyện ở bước 700, có phải phá ảnh lần lượt 700 lần không? Không cần. Gọi $\beta_t$ là lượng nhiễu của bước $t$. Mỗi bước nhân ảnh với $\sqrt{1-\beta_t}$ rồi cộng nhiễu có phương sai $\beta_t$. Cộng các Gaussian độc lập vẫn ra Gaussian, nên ta gộp được $t$ bước thành một:

[[7 formula]]
% công thức (giữ nguyên): x_t=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon,\qquad \bar\alpha_t=\prod_{s\le t}(1-\beta_s),\qquad \mathcal L=\mathbb E\,\lVert\epsilon-\epsilon_\theta(x_t,t)\rVert^2
.cap Ảnh ở bước $t$ là ảnh gốc mờ đi cộng với một lần nhiễu. Mạng được chấm theo việc nó đoán lại nhiễu ấy đúng tới đâu.
[[/]]

Trong đó $\bar\alpha_t$ cho biết ảnh gốc còn lại bao nhiêu, còn $\epsilon$ là nhiễu chuẩn $\mathcal N(0,I)$. Nhờ công thức này, một bước huấn luyện rất rẻ: rút một ảnh, rút một bước $t$ bất kỳ, rút $\epsilon$, trộn chúng một lần, rồi bắt mạng $\epsilon_\theta$ đoán lại $\epsilon$.

## DF2.3 | Đi ngược một bước, tính bằng tay

Giờ tới chiều khó. Giả sử $\bar\alpha$ ở bước trước là $0{,}90$ và $\beta=0{,}20$, vậy $\bar\alpha$ hiện tại là $0{,}90\times0{,}80=0{,}72$. Ta tạm cho biết luôn ảnh gốc $x_0=1$, và đang đứng ở $x_t=0{,}4$. Hỏi: ngay trước đó, ở bước $t-1$, giá trị là bao nhiêu?

Có hai nguồn tin, giống như hỏi đường hai người. Người thứ nhất biết điểm xuất phát $x_0$. Từ đó họ nói giá trị cần tìm phải quanh $\sqrt{0{,}9}\times1\approx0{,}949$, với phương sai $0{,}1$. Người thứ hai chỉ biết ta đang đứng ở đâu. Từ $x_t$ suy ngược lại, họ nói nó phải quanh $0{,}4/\sqrt{0{,}8}\approx0{,}447$, với phương sai $0{,}25$.

Tin ai? Tin cả hai, theo mức chắc chắn của từng người. Độ chính xác là nghịch đảo của phương sai, nên hai trọng số là 10 và 4. Nhân hai Gaussian với nhau chính là lấy trung bình theo hai trọng số ấy:

$$\frac{10\times0{,}949+4\times0{,}447}{14}\approx0{,}805$$

Phương sai mới là $1/14\approx0{,}0714$, nhỏ hơn của cả hai nguồn, vì hai lời khuyên gộp lại bao giờ cũng chắc hơn một. Lab tính bằng công thức DDPM ra 0,8054 và 0,0714, rồi cộng trên lưới theo định lý Bayes, vẫn ra đúng hai số ấy.

Lúc sinh ảnh thật thì ta không có $x_0$. Mạng đoán nó, thông qua $\epsilon$, rồi ta cắm vào phép tính trên. Cả thuật toán lấy mẫu chỉ là lặp lại phép tính này từ $t=1.000$ về 1.

Hai trọng số 10 và 4 còn kể thêm một chuyện. Ở đầu quá trình sinh, mạng mới đoán $x_0$ rất mơ hồ, và công thức tự động chỉ nhích một chút khỏi $x_t$. Càng về cuối, $\bar\alpha$ càng gần 1, nguồn tin từ $x_0$ càng mạnh, và bước đi gần như chỉ còn tin vào ảnh mà mạng đoán. Sự chuyển giao này do lịch nhiễu quyết định sẵn, mạng không can thiệp được.

## DF2.4 | Nên bảo mạng đoán nhiễu, đoán ảnh, hay đoán $v$?

Vừa rồi mạng đoán $\epsilon$ rồi ta suy ra $x_0$. Sao không bảo nó đoán thẳng $x_0$? Khi đã biết $x_t$, có một trong hai là tính ra cái còn lại. Người ta còn dùng đại lượng thứ ba, $v=\sqrt{\bar\alpha}\,\epsilon-\sqrt{1-\bar\alpha}\,x_0$. Với ví dụ trên, $\epsilon=-0{,}8476$ và $v=-1{,}2484$.

Trên giấy thì ba cách ngang nhau. Nhưng mạng nào cũng sai một chút, và mỗi cách khuếch đại cái sai ấy theo kiểu riêng. Lab giả sử mạng sai $0{,}1$, rồi hỏi ảnh $x_0$ suy ra bị sai bao nhiêu:

- Khi $\bar\alpha=0{,}99$: đoán $\epsilon$ sai $0{,}010$, đoán $v$ sai $0{,}010$.
- Khi $\bar\alpha=0{,}5$: hai số là $0{,}100$ và $0{,}071$.
- Khi $\bar\alpha=0{,}01$: hai số là $0{,}995$ và $0{,}099$.
- Khi $\bar\alpha=0{,}0001$: đoán $\epsilon$ cho sai số $9{,}999$, còn đoán $v$ vẫn chỉ $0{,}100$.

Đọc từ trên xuống, bạn thấy cột $\epsilon$ nổ tung. Ở vùng gần như toàn nhiễu, đoán $\epsilon$ quá dễ, chỉ cần chép lại đầu vào, nhưng làm vậy chẳng cho biết gì về ảnh. Bước đầu tiên lúc sinh lại nằm đúng ở vùng này. Nếu định đi ít bước thì bước ấy phải rất dài, nên [Progressive Distillation](https://arxiv.org/abs/2202.00512) đề xuất đoán $v$. Đoán thẳng $x_0$ thì gặp rắc rối đối xứng, ở vùng ít nhiễu.

[[19 anim]]
% scene=spacing id=anim-df-ddpm-2
[[/]]

## DF2.5 | Loss đơn giản đã bỏ đi thứ gì?

Nhìn lại loss ở DF2.2: bước nào cũng được tính như nhau. Nếu làm đúng theo cận dưới của likelihood thì không phải vậy. Mỗi bước sẽ có một hệ số riêng đứng trước $\lVert\epsilon-\hat\epsilon\rVert^2$. Với lịch tuyến tính, hệ số ấy là 0,2727 ở bước 2, 0,0737 ở bước 10, 0,0101 ở bước 100 và 0,0055 ở bước 500.

DDPM thay tất cả bằng 1. So với cận dưới, các bước ít nhiễu bị giảm trọng số rất mạnh. Ở đó chỉ còn những chi tiết mà mắt khó thấy, nên mạng được dồn sức cho các bước quyết định bố cục.

Kết quả là ảnh đẹp hơn mà likelihood lại kém hơn. Nghe như nghịch lý, nhưng hai thước ấy vốn đo hai thứ khác nhau. Khi so hai mô hình diffusion, hãy xem chúng có dùng cùng trọng số theo $t$ không, vì đổi trọng số là đã đổi bài toán.

## DF2.6 | Bốn lỗi hay gặp khi tự cài đặt

DDPM có một đặc điểm khó chịu khi gỡ lỗi: cài sai mà ảnh vẫn ra, chỉ hơi xấu. Bốn chỗ sau nên kiểm tra đầu tiên:

- Lệch chỉ số một đơn vị giữa $\bar\alpha_t$ và $\bar\alpha_{t-1}$. Ảnh chỉ hơi nhòe hoặc hơi sạn nên rất khó nhận ra. Phép cộng lưới ở DF2.3 bắt được lỗi này.
- Dữ liệu chưa đưa về thang phương sai khoảng 1, trong khi lịch nhiễu được thiết kế với giả định ấy.
- Bước cuối vẫn cộng nhiễu. Ở $t=1$ chỉ lấy trung bình thôi.
- Tín hiệu ở bước 1.000 không về hẳn 0. Với lịch trên nó còn 0,0064. Nếu lịch của bạn còn dư nhiều hơn, mô hình sẽ học được rằng "nhiễu" có mang theo độ sáng trung bình của ảnh, và khi sinh từ nhiễu sạch thì ảnh lệch tông.

Muốn ôn lại nền tảng của DDPM, bạn quay về [N4](lesson:n-diff). Còn nếu tò mò diffusion cho văn bản trông ra sao, hãy đọc [D1](lesson:g7-diffusion), nơi "nhiễu" là việc che token đi. Phép suy luận Bayes một bước ở trên vẫn dùng được ở đó, chỉ thay Gaussian bằng phân phối trên các token.

[[26 code]]
.title DF2 · Một bước ngược và bảng sai số
.prompt Trước khi chạy, hãy tự tính trung bình và phương sai của bước ngược với hai trọng số 10 và 4. Sau đó thử cố tình dùng $\bar\alpha_t$ ở chỗ của $\bar\alpha_{t-1}$ và xem phép cộng lưới Bayes có phát hiện ra không.
.explain Lab tính trên một con số thay cho cả bức ảnh, nên mọi bước đều kiểm tra được bằng tay. Bảng sai số giả sử mạng sai đúng $0{,}1$ ở mọi mức nhiễu. Mạng thật sai nhiều hay ít còn tùy mức nhiễu và cách huấn luyện.
[[/]]

[[27 conceptlab]]
% model=bayes id=clab-df-ddpm
.lens Hậu nghiệm luôn nằm giữa điều ta tin từ trước và điều bằng chứng gợi ý. DDPM cũng vậy, chỉ thay hai xác suất bằng hai Gaussian.
[[/]]

[[28 summary]]
.items
- Cộng Gaussian vẫn ra Gaussian, nên huấn luyện chỉ cần trộn ảnh với nhiễu một lần, ở bước $t$ bất kỳ.
- Bước đi ngược là trung bình có trọng số giữa điều $x_0$ gợi ý và điều $x_t$ gợi ý.
- Ở vùng nhiều nhiễu, đoán $\epsilon$ làm sai số của $x_0$ bùng nổ, còn đoán $v$ thì không.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: $\bar\alpha$ ở bước trước là $0{,}90$ và $\beta=0{,}20$. $\bar\alpha$ ở bước này là bao nhiêu?
A) 0,18
*B) 0,72
C) 1,10
D) 0,70
E: Mỗi bước nhân thêm $1-\beta$: $0{,}90\times0{,}80=0{,}72$. Trừ thẳng $\beta$ sẽ ra 0,70, gần đúng nhưng sai.

Q: Hai nguồn tin có độ chính xác 10 và 4. Sau khi gộp lại, phương sai là bao nhiêu?
A) $1/10+1/4=0{,}35$
B) 14
*C) $1/14\approx0{,}071$
D) $1/40=0{,}025$
E: Độ chính xác của hai nguồn độc lập thì cộng lại, được 14. Phương sai là nghịch đảo của nó. Cộng hai phương sai là làm mất thông tin thay vì thêm vào.

Q: Ở $\bar\alpha=0{,}01$, mạng đoán $\epsilon$ sai $0{,}1$. Ảnh gốc suy ra sai khoảng bao nhiêu?
A) Khoảng 10
B) Khoảng 0,1
C) Khoảng 0,01
*D) Khoảng 1,0
E: Sai số bị nhân với $\sqrt{0{,}99/0{,}01}\approx9{,}95$, thành $0{,}995$. Nếu mạng đoán $v$, sai số chỉ khoảng 0,1.

Q: DDPM bỏ hệ số đứng trước loss của từng bước. So với cận dưới của likelihood, việc này dồn thêm trọng số cho đâu?
A) Chỉ bước cuối cùng
*B) Các bước nhiều nhiễu hơn
C) Mọi bước như nhau
D) Các bước gần như không có nhiễu
E: Hệ số gốc lớn nhất ở các bước ít nhiễu. Đặt tất cả bằng 1 tức là giảm phần của chúng và nâng phần còn lại lên.

Q: Vì sao huấn luyện DDPM không cần chạy lần lượt từ bước 1 tới bước $t$?
*A) Vì tính thẳng được $x_t$ từ $x_0$ và một lần nhiễu
B) Vì $\epsilon$ giống nhau ở mọi ảnh
C) Vì mạng nhớ được các bước trước
D) Vì $\beta$ luôn bằng 0 ở các bước giữa
E: Cộng nhiều Gaussian độc lập vẫn là một Gaussian, nên $t$ lần thêm nhiễu gộp được thành một lần.

Q: Lúc lấy mẫu ta không biết $x_0$. DDPM lấy nó từ đâu?
*A) Suy ra từ $\epsilon$ mà mạng đoán
B) Đặt bằng 0
C) Chép từ bước trước
D) Rút ngẫu nhiên từ tập huấn luyện
E: Khi biết $x_t$ và $\bar\alpha_t$, có $\epsilon$ là tính ra $x_0$ và ngược lại. Đó cũng là lý do sai số ở $\epsilon$ truyền sang $x_0$.
[[/]]
