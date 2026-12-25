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
.pre N4 về vòng huấn luyện của DDPM, PB1 về định lý Bayes, PB2 về phương sai của một tổng.
.next DF3 cho thấy mạng đoán nhiễu cũng là mạng chỉ hướng về nơi nhiều dữ liệu.
[[/]]

## DF2.1 | Bước 1.000 chỉ còn 0,6% tín hiệu

Ở [DF1](lesson:df-transport) ta có đám cát và bản chỉ dẫn, nhưng chưa nói bản chỉ dẫn ấy học từ đâu. DDPM trả lời bằng một mẹo: đi chiều dễ trước, rồi học chiều khó từ những gì vừa thấy.

Chiều dễ là phá. Lấy một bức ảnh, thu nhỏ độ sáng một chút rồi cộng thêm chút nhiễu Gaussian. Lặp lại 1.000 lần theo lịch của [DDPM](https://arxiv.org/abs/2006.11239). Hệ số đứng trước ảnh gốc nhỏ dần: 0,9471 ở bước 100, 0,7239 ở bước 250, 0,2803 ở bước 500, 0,0579 ở bước 750, và chỉ còn 0,0064 ở bước 1.000. Tới đó, bức ảnh gần như chỉ là nhiễu.

Chiều phá không có gì để học, nhưng nó cho ta một món quà: nếu mỗi bước phá đủ nhỏ thì bước đi ngược cũng gần như một Gaussian. Trong khoảng rất hẹp mà một bước nhiễu với tới, log mật độ của dữ liệu trông như một đường thẳng, và nó chỉ làm Gaussian dời chỗ chứ không méo đi. Với bước lớn thì không còn đúng nữa. Mạng chỉ còn phải học trung bình của từng Gaussian.

[[4 anim]]
% scene=ddpmpost id=anim-df-ddpm-1
.lens Hai gợi ý kéo về hai chỗ khác nhau. Nhìn xem đường gộp nằm gần bên nào, và vì sao nó hẹp hơn cả hai.
[[/]]

## DF2.2 | Nhảy thẳng tới bước $t$

Muốn dạy mạng ở bước 700, ta cần một bức ảnh đã bị phá 700 lần, nhưng không phải làm lần lượt. Gọi $\beta_t$ là lượng nhiễu của bước $t$. Mỗi bước nhân ảnh với $\sqrt{1-\beta_t}$ rồi cộng nhiễu có phương sai $\beta_t$. Cộng các Gaussian độc lập vẫn ra Gaussian, nên ta gộp được $t$ bước thành một:

[[7 formula]]
% công thức (giữ nguyên): x_t=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon,\qquad \bar\alpha_t=\prod_{s\le t}(1-\beta_s),\qquad \mathcal L=\mathbb E\,\lVert\epsilon-\epsilon_\theta(x_t,t)\rVert^2
.cap Ảnh ở bước $t$ là ảnh gốc mờ đi cộng với một lần nhiễu. Mạng được chấm theo việc nó đoán lại nhiễu ấy đúng tới đâu.
[[/]]

Trong đó $\bar\alpha_t$ cho biết ảnh gốc còn lại bao nhiêu, còn $\epsilon$ là nhiễu chuẩn $\mathcal N(0,I)$.

:::slow Vì sao nhiễu gộp lại có phương sai đúng bằng $1-\bar\alpha_t$?
Thử hai bước, $\beta_1=0{,}1$ và $\beta_2=0{,}2$. Sau bước đầu, ảnh còn $\sqrt{0{,}9}\,x_0$, nhiễu có phương sai $0{,}1$. Bước sau nhân tất cả với $\sqrt{0{,}8}$, nên phương sai của nhiễu cũ nhân với $0{,}8$, còn $0{,}08$. Cộng nhiễu mới $0{,}2$ được $0{,}28$. Phía ảnh gốc, $\bar\alpha=0{,}9\times0{,}8=0{,}72$, và $1-0{,}72$ cũng là $0{,}28$. Tín hiệu mất bao nhiêu thì nhiễu chiếm chỗ bấy nhiêu.
:::

Nhờ công thức này, một bước huấn luyện rất rẻ: rút một ảnh, rút một bước $t$ bất kỳ, rút $\epsilon$, trộn chúng một lần, rồi bắt mạng $\epsilon_\theta$ đoán lại $\epsilon$.

## DF2.3 | Đi ngược một bước, tính bằng tay

Giờ tới chiều khó. Giả sử $\bar\alpha$ ở bước trước là $0{,}90$ và $\beta=0{,}20$, vậy $\bar\alpha$ hiện tại là $0{,}90\times0{,}80=0{,}72$. Ta tạm cho biết luôn ảnh gốc $x_0=1$, và đang đứng ở $x_t=0{,}4$. Hỏi: ngay trước đó, ở bước $t-1$, giá trị là bao nhiêu?

Có hai nguồn tin, giống như hỏi đường hai người. Người thứ nhất biết điểm xuất phát $x_0$. Dùng công thức nhảy thẳng ở trên với $\bar\alpha=0{,}90$, họ nói giá trị cần tìm phải quanh $\sqrt{0{,}9}\times1\approx0{,}949$, với phương sai $1-0{,}9=0{,}1$.

Người thứ hai chỉ biết ta đang đứng ở đâu. Bước vừa rồi đã nhân với $\sqrt{0{,}8}$ rồi cộng nhiễu phương sai $0{,}2$, nên muốn lùi lại thì chia cho $\sqrt{0{,}8}$. Họ nói giá trị cần tìm phải quanh $0{,}4/\sqrt{0{,}8}\approx0{,}447$, với phương sai $0{,}2/0{,}8=0{,}25$.

Ta tin cả hai, theo mức chắc chắn của từng người. Mức chắc chắn đo bằng độ chính xác, tức nghịch đảo của phương sai, nên hai trọng số là $1/0{,}1=10$ và $1/0{,}25=4$. Định lý Bayes bảo nhân hai Gaussian ấy với nhau, và làm vậy chính là lấy trung bình theo hai trọng số:

$$\frac{10\times0{,}949+4\times0{,}447}{14}\approx0{,}805$$

Phương sai mới là $1/14\approx0{,}0714$, nhỏ hơn của cả hai nguồn, vì hai lời khuyên gộp lại bao giờ cũng chắc hơn một. Lab tính bằng công thức DDPM ra 0,8054 và 0,0714, rồi cộng trên lưới theo định lý Bayes, vẫn ra đúng hai số ấy.

Lúc sinh ảnh thật thì ta không có $x_0$. Mạng đoán nó, thông qua $\epsilon$, rồi ta cắm vào phép tính trên và rút $x_{t-1}$ từ Gaussian vừa gộp. Cả thuật toán lấy mẫu chỉ là lặp lại việc này từ $t=1.000$ về 1.

Hai trọng số thay đổi dọc đường. Ở đầu quá trình sinh, mạng mới đoán $x_0$ rất mơ hồ, và công thức tự động chỉ nhích một chút khỏi $x_t$: với lịch 1.000 bước, lời khuyên từ $x_0$ chỉ nặng khoảng 2%. Phải tới sát đích nó mới lấn át: khoảng 55% ở bước 2 và trọn vẹn ở bước 1. Sự chuyển giao này do lịch nhiễu quyết định sẵn, mạng không can thiệp được.

:::far Ridge cũng là hai người chỉ đường
Ở [ST1](lesson:st-likelihood), phạt L2 là một prior Gauss trên trọng số. Prior nói "quanh 0, phương sai $\tau^2$". Một quan sát nói "quanh $y$, phương sai $\sigma^2$". Nghiệm MAP là trung bình của hai lời khuyên theo $1/\tau^2$ và $1/\sigma^2$, đúng phép tính bạn vừa làm. Tăng hệ số phạt là tin người thứ nhất hơn, nên trọng số bị kéo về 0.
:::

## DF2.4 | Nên bảo mạng đoán nhiễu, đoán ảnh, hay đoán $v$?

Vừa rồi mạng đoán $\epsilon$ rồi ta suy ra $x_0$. Sao không bảo nó đoán thẳng $x_0$? Khi đã biết $x_t$, có một trong hai là tính ra cái còn lại. Người ta còn dùng đại lượng thứ ba, trộn cả hai: $v=\sqrt{\bar\alpha}\,\epsilon-\sqrt{1-\bar\alpha}\,x_0$. Với ví dụ trên, $\epsilon=-0{,}8476$ và $v=-1{,}2484$.

Trên giấy thì ba cách ngang nhau. Nhưng mạng nào cũng sai một chút, và mỗi cách khuếch đại cái sai ấy theo kiểu riêng. Hãy viết ra đường đi từ lời đoán về ảnh gốc:

$$x_0=\frac{x_t-\sqrt{1-\bar\alpha}\,\epsilon}{\sqrt{\bar\alpha}},\qquad x_0=\sqrt{\bar\alpha}\,x_t-\sqrt{1-\bar\alpha}\,v$$

Vế trái chia cho $\sqrt{\bar\alpha}$, nên khi ảnh gốc đã rất mờ, sai số ở $\epsilon$ bị phóng lên $\sqrt{1-\bar\alpha}/\sqrt{\bar\alpha}$ lần. Vế phải không chia, sai số ở $v$ chỉ bị nhân với một số không quá 1. Lab giả sử mạng sai $0{,}1$, rồi hỏi ảnh $x_0$ suy ra bị sai bao nhiêu:

- Khi $\bar\alpha=0{,}99$: đoán $\epsilon$ sai $0{,}010$, đoán $v$ sai $0{,}010$.
- Khi $\bar\alpha=0{,}5$: hai số là $0{,}100$ và $0{,}071$.
- Khi $\bar\alpha=0{,}01$: hai số là $0{,}995$ và $0{,}099$.
- Khi $\bar\alpha=0{,}0001$: đoán $\epsilon$ cho sai số $9{,}999$, còn đoán $v$ vẫn chỉ $0{,}100$.

Đọc từ trên xuống, bạn thấy cột $\epsilon$ nổ tung. Ở vùng gần như toàn nhiễu, đoán $\epsilon$ quá dễ, chỉ cần chép lại đầu vào, nhưng làm vậy chẳng cho biết gì về ảnh. Bước đầu tiên lúc sinh lại nằm đúng ở vùng này. Nếu định đi ít bước thì bước ấy phải rất dài, nên [Progressive Distillation](https://arxiv.org/abs/2202.00512) đề xuất đoán $v$. Đoán thẳng $x_0$ thì gặp rắc rối đối xứng ở vùng ít nhiễu: muốn suy ra $\epsilon$ phải chia cho $\sqrt{1-\bar\alpha}$, lúc ấy gần bằng 0.

[[19 anim]]
% scene=denoise id=anim-df-ddpm-2
.lens Bạn vừa tính tay một bước đi ngược. Đây là cả chuỗi: 46 điểm nhiễu lần lượt về hai cụm dữ liệu. Thử gộp tất cả thành một bước lớn và xem các điểm dừng ở đâu.
[[/]]

## DF2.5 | Loss đơn giản đã bỏ đi thứ gì?

Nhìn lại loss ở DF2.2: bước nào cũng được tính như nhau. Đó là một lựa chọn của tác giả. Nếu huấn luyện đúng theo cận dưới của likelihood (ELBO, cùng loại cận với [IT6](lesson:it-variational)), mỗi bước sẽ có một hệ số riêng đứng trước $\lVert\epsilon-\hat\epsilon\rVert^2$. Với lịch tuyến tính và phương sai chiều ngược chọn bằng $\beta_t$, hệ số ấy là 0,2727 ở bước 2, 0,0737 ở bước 10, 0,0101 ở bước 100 và 0,0055 ở bước 500.

DDPM thay tất cả bằng 1. So với cận dưới, các bước ít nhiễu bị giảm trọng số rất mạnh. Ở đó chỉ còn những chi tiết mà mắt khó thấy, nên mạng được dồn sức cho các bước quyết định bố cục.

Kết quả là ảnh đẹp hơn mà likelihood lại kém hơn. Nghe như nghịch lý, nhưng hai thước ấy vốn đo hai thứ khác nhau. Khi so hai mô hình diffusion, hãy xem chúng có dùng cùng trọng số theo $t$ không, vì đổi trọng số là đã đổi bài toán.

## DF2.6 | Bốn lỗi hay gặp khi tự cài đặt

DDPM có một đặc điểm khó chịu khi gỡ lỗi: cài sai mà ảnh vẫn ra, chỉ hơi xấu. Bốn chỗ sau nên kiểm tra đầu tiên:

- Lệch chỉ số một đơn vị giữa $\bar\alpha_t$ và $\bar\alpha_{t-1}$. Ảnh chỉ hơi nhòe hoặc hơi sạn nên rất khó nhận ra. Phép cộng lưới ở DF2.3 bắt được lỗi này.
- Dữ liệu chưa đưa về thang phương sai khoảng 1, trong khi lịch nhiễu được thiết kế với giả định ấy.
- Bước cuối vẫn cộng nhiễu. Ở $t=1$ chỉ lấy trung bình thôi.
- Tín hiệu ở bước 1.000 không về hẳn 0. Với lịch trên nó còn 0,0064. Nếu lịch của bạn còn dư nhiều hơn, mô hình sẽ học được rằng "nhiễu" có mang theo độ sáng trung bình của ảnh, và khi sinh từ nhiễu sạch thì ảnh lệch tông.

Muốn ôn lại nền tảng của DDPM, bạn quay về [N4](lesson:n-diff). Còn nếu tò mò diffusion cho văn bản trông ra sao, [D1](lesson:g7-diffusion) giải thích vì sao chữ không cộng nhiễu Gaussian được, rồi [D2](lesson:g7-masked) thay nhiễu bằng việc che token đi. Phép suy luận Bayes một bước ở trên vẫn dùng được ở đó, chỉ thay Gaussian bằng phân phối trên các token.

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
C) 0,80
D) 0,70
>A) Bạn nhân $0{,}90$ với $\beta$. $\beta$ là phần nhiễu thêm vào, còn phần tín hiệu được giữ lại ở bước này là $1-\beta$.
>C) $0{,}80$ là phần giữ lại của riêng bước này. $\bar\alpha$ tính gộp từ đầu, nên phải nhân thêm $0{,}90$ của các bước trước.
>D) Bạn lấy $0{,}90-0{,}20$. Mỗi bước giữ lại một tỉ lệ của phần đang còn, nên phải nhân chứ không trừ.
E: Mỗi bước nhân thêm $1-\beta$: $0{,}90\times0{,}80=0{,}72$. Trừ thẳng $\beta$ sẽ ra 0,70, trông gần đúng nhưng sai. Ra 0,80 là quên phần còn lại từ bước trước, còn 0,18 là do nhân với $\beta$.
S: DF2.3

Q: Hai nguồn tin về cùng một giá trị có phương sai $0{,}1$ và $0{,}25$. Gộp chúng theo độ chính xác thì phương sai mới là bao nhiêu?
A) $0{,}350$
B) $0{,}175$
*C) $0{,}071$
D) $0{,}025$
>A) Bạn cộng hai phương sai. Phép cộng ấy dành cho tổng của hai đại lượng, còn ở đây là hai lời khuyên về cùng một giá trị.
>B) Bạn lấy trung bình hai phương sai. Kết quả lớn hơn $0{,}1$, như thể nghe thêm một người lại khiến ta mù mờ hơn.
>D) Bạn nhân hai phương sai với nhau. Thứ cần cộng lại là độ chính xác, 10 và 4, rồi mới lấy nghịch đảo.
E: Độ chính xác là $1/0{,}1=10$ và $1/0{,}25=4$, cộng lại được 14, nên phương sai là $1/14\approx0{,}071$. Cộng hai phương sai ra $0{,}350$, lấy trung bình ra $0{,}175$: cả hai đều nói rằng nghe thêm một nguồn làm ta kém chắc hơn nguồn tốt nhất.
S: DF2.3

Q: Ở $\bar\alpha=0{,}01$, mạng đoán $\epsilon$ sai $0{,}1$. Ảnh gốc suy ra sai khoảng bao nhiêu?
A) Khoảng 10
B) Khoảng 0,1
C) Khoảng 0,01
*D) Khoảng 1,0
>A) Khoảng 10 là hệ số khuếch đại $\sqrt{0{,}99/0{,}01}$. Bạn còn phải nhân nó với sai số $0{,}1$ của mạng.
>B) Sai số không truyền nguyên vẹn. Muốn có $x_0$ ta phải chia cho $\sqrt{\bar\alpha}=0{,}1$, nên cái sai bị phóng lên khoảng mười lần.
>C) Bạn chia cho hệ số 10 thay vì nhân. Ở mức này ảnh gốc chỉ còn rất mờ, nên suy ngược lại phải kém chính xác hơn chứ không phải hơn.
E: Sai số bị nhân với $\sqrt{0{,}99/0{,}01}\approx9{,}95$, thành $0{,}995$. Ra 10 là do dừng ở hệ số nhân, ra 0,01 là do chia thay vì nhân. Nếu mạng đoán $v$, sai số mới chỉ khoảng 0,1.
S: DF2.4

Q: DDPM thay hệ số trước loss của từng bước bằng 1. So với cận dưới của likelihood, việc này dồn thêm trọng số cho đâu?
A) Các bước ít nhiễu, nơi có những chi tiết nhỏ
*B) Các bước nhiều nhiễu, nơi định hình bố cục
C) Không đâu cả, vì bước nào cũng có hệ số bằng 1
D) Riêng bước 1, nơi lúc sinh không cộng thêm nhiễu
>A) Trong cận dưới, các bước ít nhiễu đang có hệ số lớn nhất, như 0,2727 ở bước 2. San tất cả về 1 là lấy mất ưu thế ấy.
>C) Sau khi san thì đúng là bằng nhau, nhưng đề hỏi so với cận dưới. Ở đó các hệ số vốn chênh nhau tới khoảng 50 lần.
>D) Bước 1 cũng là một bước ít nhiễu, nên phần của nó giảm đi. Chuyện không cộng nhiễu thuộc về lúc lấy mẫu, không thuộc về loss.
E: Trong cận dưới, hệ số lớn nằm ở các bước ít nhiễu: 0,2727 ở bước 2, chỉ 0,0055 ở bước 500. Đưa tất cả về 1 là kéo phần ít nhiễu xuống so với phần còn lại. Hệ số bằng nhau nghe trung lập, nhưng so với cận dưới thì vẫn là một thay đổi.
S: DF2.5

Q: Vòng huấn luyện này rút trúng $t=700$. Cách rẻ nhất để có đầu vào cho mạng là gì?
*A) Trộn $x_0$ với một lần nhiễu theo $\bar\alpha_{700}$
B) Thêm nhiễu lần lượt 700 lần, bắt đầu từ $x_0$
C) Chạy mạng đi ngược từ bước $1\,000$ về bước 700
D) Trộn $x_0$ với một lần nhiễu theo $\beta_{700}$
>B) Làm vậy vẫn ra đúng phân phối, nhưng tốn 700 lần cộng nhiễu. Đề hỏi cách rẻ nhất, mà 700 lần ấy gộp được thành một.
>C) Đi ngược là việc của lúc sinh ảnh, và ở đây sẽ phải gọi mạng 300 lần. Lúc huấn luyện ta có sẵn $x_0$, chỉ cần phá nó.
>D) $\beta_{700}$ chỉ là lượng nhiễu của riêng bước 700. Đầu vào phải gánh nhiễu của cả 700 bước, và con số đó nằm trong $\bar\alpha_{700}$.
E: Cộng nhiều Gaussian độc lập vẫn ra Gaussian, nên 700 lần thêm nhiễu gộp được thành một. Làm lần lượt cũng ra đúng phân phối ấy nhưng tốn gấp 700. Còn $\beta_{700}$ chỉ là lượng nhiễu của riêng bước 700, dùng nó thì ảnh gần như còn nguyên.
S: DF2.2

Q: Phép tính đi ngược một bước cần $x_0$, mà lúc lấy mẫu ta không có nó. DDPM dùng gì thay vào?
*A) Giá trị suy ra từ $x_t$ và $\epsilon$ mà mạng đoán
B) Chính $x_t$, vì hai bước liền nhau gần bằng nhau
C) Trung bình của dữ liệu, vì đó là lời đoán an toàn
D) Một ảnh thật rút ngẫu nhiên từ tập huấn luyện
>B) $x_t$ gần với $x_{t-1}$, còn $x_0$ thì có thể ở cách đó hàng trăm bước. Khi nhiễu cao, $x_t$ và $x_0$ gần như không giống nhau.
>C) Lời đoán ấy bỏ qua hẳn $x_t$ đang có, nên mẫu nào cũng bị kéo về cùng một chỗ. Mạng cho ta lời đoán riêng cho từng $x_t$.
>D) Ảnh ấy chẳng liên quan gì tới $x_t$ đang khử nhiễu. Mỗi bước rút một ảnh khác thì đường đi bị kéo mỗi lần một hướng.
E: Biết $x_t$ và $\bar\alpha_t$ thì có $\epsilon$ là tính ra $x_0$, và ngược lại. Hai bước liền nhau đúng là gần nhau, nhưng $x_0$ ở cách đó cả trăm bước. Vì $x_0$ suy ra từ $\epsilon$, sai số ở $\epsilon$ cũng truyền sang nó.
S: DF2.3
[[/]]
