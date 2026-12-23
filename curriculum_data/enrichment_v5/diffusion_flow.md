# df-transport
## Làm sao biến một nắm cát thành một bức tượng cát?
Bạn có một triệu hạt cát rải theo hình quả chuông quanh số 0. Bạn muốn chúng xếp thành một hình khác, ví dụ một quả chuông hẹp hơn quanh số 2. Bạn không cần biết tên từng hạt. Bạn chỉ cần một bản chỉ dẫn: ở vị trí x, lúc t, hãy đi với vận tốc v(x, t). Mọi hạt làm theo cùng bản chỉ dẫn, và sau một giây hình mới hiện ra.

Mọi mô hình trong chương này đều là một cách học bản chỉ dẫn ấy. [Diffusion](lesson:df-ddpm) học nó qua việc khử nhiễu, [flow matching](lesson:df-flow-matching) học thẳng vận tốc. Trước khi học, ta cần hiểu bản chỉ dẫn làm gì với xác suất.

## Một ví dụ tính được hết
Nguồn là N(0, 1), đích là N(2, 0,5²). Cho trung bình và độ lệch chuẩn đi thẳng theo thời gian: m(t) = 2t và s(t) = 1 − 0,5t. Vận tốc làm được điều này là v(x, t) = 2 − 0,5·(x − 2t)/s(t). Số hạng đầu dời cả đám cát sang phải. Số hạng sau kéo các hạt ở xa tâm lại gần.

Lab cho ba hạt đi theo dòng. Hạt xuất phát ở −1 tới 1,5. Hạt ở 0 tới 2. Hạt ở 1,5 tới 2,75. Cả ba khớp với công thức x₁ = 2 + 0,5x₀. Chú ý là thứ tự các hạt được giữ nguyên. Trong một chiều, hai hạt không thể vượt nhau, vì muốn vượt thì có lúc chúng phải ở cùng chỗ và khi đó nhận cùng vận tốc.

## Cát không tự sinh ra, cũng không mất đi
Tại một khoảng nhỏ quanh x, lượng cát thay đổi đúng bằng lượng chảy vào trừ lượng chảy ra. Viết thành công thức, đó là **phương trình liên tục**:

$$\frac{\partial p_t(x)}{\partial t}+\nabla\cdot\big(p_t(x)\,v_t(x)\big)=0,\qquad \frac{d}{dt}\log p_t(x_t)=-\nabla\cdot v_t(x_t)$$

Vế trái là cầu nối giữa hai cách nhìn: từng hạt chạy theo v, và cả đám có mật độ p. Lab kiểm tra bằng sai phân trên 61 điểm. Sai số lớn nhất là 2,6 × 10⁻⁸.

Vế phải là phần dùng được ngay. Đi theo một hạt, log mật độ thay đổi theo độ phân kỳ của vận tốc. Trong ví dụ, vận tốc ép các hạt lại gần nhau, phân kỳ âm, nên mật độ quanh hạt tăng. Lab cộng dồn đại lượng này dọc đường và được log p₁ khớp với mật độ của đích. Như vậy một mô hình dòng liên tục vừa sinh được mẫu vừa tính được likelihood.

Trong nhiều chiều, độ phân kỳ cần đường chéo của ma trận Jacobian, rất đắt. Người ta thường ước lượng nó bằng một vector ngẫu nhiên, đổi chi phí lấy nhiễu. Khi đọc likelihood của một mô hình dòng, hãy hỏi số ấy tính chính xác hay ước lượng, và với bao nhiêu bước.

## Nhiều bản chỉ dẫn cho cùng một bộ phim
Lấy đám mây tròn N(0, I) trong mặt phẳng. Trường vận tốc bằng 0 giữ nguyên đám mây. Trường (−y, x) xoay tròn đám mây. Trong lab, mỗi hạt đã đi trung bình 1,21 đơn vị mà phương sai theo trục x vẫn là 1,03. Nhìn toàn cảnh thì hai trường không khác gì nhau.

Bài học này quan trọng hơn vẻ ngoài. Dãy phân phối p₀ tới p₁ **không** xác định duy nhất vận tốc. Vì vậy:
- Hai mô hình cho ra cùng phân phối mẫu có thể nối cùng một nhiễu với hai ảnh khác hẳn nhau.
- Ta được tự do chọn trường nào dễ học hoặc dễ tích phân. [DF6](lesson:df-solver-straight) tận dụng sự tự do đó để vẽ đường thẳng hơn.
- Thêm nhiễu đúng cách cũng giữ nguyên dãy phân phối, và đó là cách [DF4](lesson:df-sde-ode) nối ODE với SDE.

## Tại sao không học thẳng một hàm biến nhiễu thành ảnh?
GAN làm đúng việc đó, và huấn luyện nó khó vì phải có đối thủ chỉ đường. Mô hình dòng chia việc biến đổi lớn thành nhiều bước nhỏ. Mỗi bước có một đáp án hồi quy rõ ràng, nên loss là một phép bình phương hiền lành. Giá phải trả là phải gọi mạng nhiều lần lúc sinh. Phần cuối chương bàn cách lấy lại tốc độ.

Cách nghĩ này bắt nguồn từ vật lý thống kê. Bài [Deep Unsupervised Learning using Nonequilibrium Thermodynamics](https://arxiv.org/abs/1503.03585) năm 2015 phá cấu trúc của dữ liệu từ từ bằng khuếch tán rồi học đi ngược lại. [Giáo trình của MIT](https://arxiv.org/abs/2506.02070) bắt đầu từ ODE và SDE, gần với trật tự của chương này, và rất đáng đọc song song.

## Ba ký hiệu dễ gây lẫn
- **Chiều của thời gian.** Tài liệu flow matching thường để t = 0 là nhiễu và t = 1 là dữ liệu. Tài liệu diffusion thường ngược lại. Chương này dùng t = 0 là nhiễu cho flow matching, còn khi nói về mức nhiễu σ thì σ lớn là nhiều nhiễu. Đọc bài nào cũng nên viết ra hai đầu trước.
- **pₜ(x) và pₜ(x | x₁).** Cái đầu là cả đám cát ở thời điểm t. Cái sau là phần cát sẽ tới một đích x₁ cụ thể. Phần lớn mẹo trong chương là học cái đầu từ cái sau.
- **Mẫu và mật độ.** Một hạt là một ảnh. Mật độ không phải là ảnh nào cả. Khi nói mô hình "đi tới trung bình", hãy hỏi trung bình của các ảnh hay ảnh ở nơi mật độ cao nhất. Trung bình của hai khuôn mặt thường không phải là một khuôn mặt.

## Tự kiểm tra trước khi đi tiếp
Đổi độ lệch chuẩn của đích thành 2. Vận tốc bây giờ đẩy các hạt ra xa tâm, phân kỳ dương. Log mật độ dọc đường tăng hay giảm? Tính bằng tay cho hạt x₀ = 0, rồi sửa một dòng trong lab để kiểm tra. Nếu đoán đúng dấu và đúng trị số −log 2 ≈ −0,693, bạn đã sẵn sàng cho phần còn lại.

# df-ddpm
## Bước 1.000 chỉ còn 0,6% tín hiệu, và ta bắt đầu từ đó
Lấy một bức ảnh, thu nhỏ độ sáng một chút rồi cộng thêm chút nhiễu Gaussian. Lặp lại 1.000 lần theo lịch của [DDPM](https://arxiv.org/abs/2006.11239). Hệ số đứng trước ảnh gốc giảm dần: 0,9471 ở bước 100, 0,7239 ở bước 250, 0,2803 ở bước 500, 0,0579 ở bước 750, và 0,0064 ở bước 1.000. Tới cuối, bức ảnh gần như chỉ là nhiễu.

Quá trình phá này không có gì để học. Điều hay là nếu mỗi bước phá đủ nhỏ thì bước đi ngược cũng gần như một Gaussian, và ta chỉ cần học trung bình của nó.

## Nhảy thẳng tới bước t
Mỗi bước nhân với √(1 − βₜ) và cộng nhiễu phương sai βₜ. Cộng các Gaussian độc lập vẫn ra Gaussian, nên gộp t bước thành một:

$$x_t=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon,\qquad \bar\alpha_t=\prod_{s\le t}(1-\beta_s),\qquad \mathcal L=\mathbb E\,\lVert\epsilon-\epsilon_\theta(x_t,t)\rVert^2$$

Nhờ công thức này, huấn luyện rất rẻ. Rút một ảnh, rút một bước t bất kỳ, rút ε, trộn chúng lại một lần rồi bắt mạng đoán ε. Không cần chạy qua các bước trước.

## Đi ngược một bước, tính bằng tay
Giả sử ᾱ ở bước trước là 0,90 và β = 0,20, nên ᾱ hiện tại là 0,72. Ảnh gốc x₀ = 1, còn ta đang đứng ở xₜ = 0,4. Bước trước đó nằm ở đâu? Có hai nguồn tin. Nguồn thứ nhất: biết x₀, giá trị trước đó phải quanh √0,9 × 1 ≈ 0,949 với phương sai 0,1. Nguồn thứ hai: từ xₜ suy ngược lại, giá trị ấy phải quanh 0,4/√0,8 ≈ 0,447 với phương sai 0,25.

Nhân hai Gaussian là lấy trung bình theo độ chính xác, 10 và 4. Kết quả là (10 × 0,949 + 4 × 0,447)/14 ≈ 0,805, phương sai 1/14 ≈ 0,0714. Lab cho 0,8054 và 0,0714 bằng công thức DDPM, rồi cộng lưới Bayes ra đúng hai số ấy.

Lúc sinh ảnh ta không có x₀. Mạng đoán nó qua ε, rồi cắm vào công thức trên. Cả thuật toán lấy mẫu chỉ là lặp lại phép tính này từ t = 1.000 về 1.

Để ý hai trọng số 10 và 4. Đi về phía cuối quá trình sinh, ᾱ tiến tới 1 nên nguồn tin từ x₀ mạnh dần, và bước đi gần như chỉ còn tin vào ảnh mà mạng đoán. Ở đầu quá trình thì ngược lại: mạng đoán x₀ rất mơ hồ, và công thức tự động chỉ nhích một chút khỏi xₜ. Lịch nhiễu quyết định sự chuyển giao này, không phải mạng.

## Đoán ε, đoán x₀, hay đoán v?
Biết xₜ và một trong ba đại lượng là tính ra hai cái còn lại, nên về lý thuyết chúng ngang nhau. Trong thực hành, mạng luôn sai một chút và mỗi cách khuếch đại sai số theo kiểu riêng. Với ví dụ trên, ε = −0,8476 và v = √ᾱ·ε − √(1−ᾱ)·x₀ = −1,2484.

Bảng của lab giả sử mạng sai 0,1 và hỏi x₀ suy ra sai bao nhiêu:
- Khi ᾱ = 0,99, đoán ε sai 0,010 và đoán v sai 0,010.
- Khi ᾱ = 0,5, hai số là 0,100 và 0,071.
- Khi ᾱ = 0,01, hai số là 0,995 và 0,099.
- Khi ᾱ = 0,0001, đoán ε cho sai số 9,999, còn đoán v vẫn chỉ 0,100.

Ở vùng gần như toàn nhiễu, đoán ε quá dễ (chỉ cần chép lại đầu vào) nhưng không cho biết gì về ảnh. Vì vậy [Progressive Distillation](https://arxiv.org/abs/2202.00512) đề xuất v để làm ít bước, khi bước đầu tiên phải đi rất xa. Đoán x₀ thì có vấn đề đối xứng ở vùng ít nhiễu.

## Loss đơn giản đã bỏ đi thứ gì?
Nếu làm đúng cận dưới của likelihood, mỗi bước có một hệ số riêng đứng trước |ε − ε̂|². Với lịch tuyến tính, hệ số ấy là 0,2727 ở bước 2, 0,0737 ở bước 10, 0,0101 ở bước 100 và 0,0055 ở bước 500. DDPM thay tất cả bằng 1. So với cận dưới, việc này giảm mạnh trọng số của các bước ít nhiễu, nơi chỉ còn chi tiết mà mắt khó thấy, và dồn sức cho các bước quyết định bố cục.

Hệ quả là mô hình cho ảnh đẹp hơn mà likelihood kém hơn. Hai thước đo ấy đo hai thứ khác nhau. Khi so hai mô hình diffusion, hãy xem chúng có dùng cùng trọng số theo t không, vì đổi trọng số là đổi bài toán.

## Những chỗ hay sai khi tự cài đặt
- Lệch chỉ số một đơn vị giữa ᾱₜ và ᾱₜ₋₁. Ảnh vẫn ra, chỉ hơi nhòe hoặc sạn. Phép thử cộng lưới ở trên bắt được lỗi này.
- Dữ liệu không đưa về thang phương sai khoảng 1. Lịch nhiễu được thiết kế với giả định ấy.
- Bước cuối vẫn cộng nhiễu. Ở t = 1 chỉ lấy trung bình.
- Tín hiệu ở bước cuối không bằng 0 hẳn. Với lịch trên vẫn còn 0,0064. Nếu lịch của bạn còn dư nhiều hơn, mô hình học được rằng "nhiễu" có mang độ sáng trung bình của ảnh, và lúc sinh từ nhiễu sạch sẽ bị lệch tông.

Kiến thức nền về DDPM trong khóa nằm ở [N4](lesson:n-diff). Bản áp dụng cho văn bản, nơi nhiễu là che token, nằm ở [D1](lesson:g7-diffusion). Phép suy luận Bayes một bước ở trên vẫn dùng được ở đó, chỉ đổi Gaussian thành phân phối trên token.

# df-score
## Đoán nhiễu hóa ra là đo độ dốc của mật độ
Có đúng hai điểm dữ liệu, −1 và +1. Cộng nhiễu độ lệch chuẩn σ rồi nhận được x = 0,5. Điểm gốc là điểm nào? Nếu σ = 0,5, gần như chắc chắn là +1. Nếu σ = 2, hai khả năng gần ngang nhau. Trung bình hậu nghiệm bằng tanh(x/σ²): 0,964 khi σ = 0,5, còn 0,462 khi σ = 1 và 0,124 khi σ = 2.

Bây giờ quên việc khử nhiễu. Vẽ mật độ của x sau khi cộng nhiễu và hỏi: đứng ở 0,5, đi hướng nào thì log mật độ tăng nhanh nhất, và dốc bao nhiêu? Độ dốc ấy gọi là **score**. Lab tính nó bằng sai phân, nhân σ² rồi cộng x. Kết quả là 0,9640, 0,4621 và 0,1244. Đúng ba con số trên.

## Công thức Tweedie
$$\mathbb E[x_0\mid x]=x+\sigma^2\,\nabla_x\log p_\sigma(x),\qquad s_\theta(x,\sigma)\approx-\frac{\mathbb E[\epsilon\mid x]}{\sigma}$$

Muốn khử nhiễu tốt nhất theo nghĩa bình phương sai số, hãy leo dốc log mật độ một đoạn σ². Đọc ngược lại: có một mạng khử nhiễu tốt là có score. Mô hình đoán ε của DDPM vì thế đang học score, chỉ khác hệ số −1/σ.

Cách chứng minh ngắn hơn bạn nghĩ. Mật độ sau nhiễu là trung bình của các Gaussian đặt tại x₀. Lấy đạo hàm theo x, mỗi Gaussian cho thừa số (x₀ − x)/σ². Chia cho chính mật độ ấy thì trung bình trở thành trung bình có điều kiện. Hãy tự viết ba dòng này một lần.

## Học score mà không biết mật độ
Ta không có p(x) của ảnh, nên không có score để hồi quy theo. **Denoising score matching** dùng một mục tiêu thay thế: −ε/σ của đúng cặp vừa tạo. Từng mục tiêu riêng lẻ rất nhiễu. Lab gom các mẫu rơi quanh x = 0,5 và được 9.619 mục tiêu, độ lệch chuẩn 0,896. Trung bình của chúng là −0,055, trong khi score thật là −0,038. Sai lệch ấy cỡ nhiễu thống kê.

Hồi quy bình phương sai số luôn hội tụ về trung bình có điều kiện, nên mạng học được score dù chưa bao giờ nhìn thấy nó. Mẹo này sẽ quay lại nguyên vẹn ở [flow matching](lesson:df-flow-matching). Một hệ quả nên nhớ: loss tối thiểu **không** bằng 0. Loss dừng ở 0,8 có thể là mô hình hoàn hảo.

## Lấy mẫu bằng Langevin, và điểm mù của nó
Có score rồi, ta lấy mẫu bằng cách leo dốc cộng rung lắc: mỗi bước dịch theo score một chút rồi thêm nhiễu. Chạy đủ lâu, phân phối của các điểm tiến tới p.

"Đủ lâu" có thể là vô tận. Đặt hai cụm ở −4 và +4 với tỉ lệ 80/20. Score tại x = 3,5 là 2,0. Đổi tỉ lệ thành 20/80, score tại đó vẫn là 2,0. Độ dốc chỉ biết hình dáng quanh mình. Nó không biết ngọn đồi bên kia thung lũng to hay nhỏ, vì hằng số tỉ lệ biến mất khi lấy đạo hàm của log. Trong lab, Langevin ở một mức nhiễu đưa 47% số điểm vào cụm phải thay vì 20%. Con số ấy chỉ phản ánh chỗ xuất phát.

[Song và Ermon](https://arxiv.org/abs/1907.05600) đưa ra cách sửa: bắt đầu ở mức nhiễu lớn, nơi hai cụm nhập làm một và các điểm qua lại tự do, rồi giảm dần. Lab chạy tám mức từ 8 xuống 0,5 và được 24%, gần với 20% hơn nhiều. Phần chênh còn lại đến từ số bước hữu hạn. Mức nhiễu lớn quyết định **tỉ lệ** giữa các cụm, mức nhiễu nhỏ quyết định **chi tiết** trong từng cụm. Câu này giải thích khá nhiều hiện tượng ở các mô hình ảnh: bố cục định hình sớm, kết cấu bề mặt định hình muộn.

## Score yếu ở đâu?
- **Vùng ít dữ liệu.** Mạng chỉ được huấn luyện ở nơi có mẫu. Ở thung lũng giữa hai cụm, score học được có thể sai nhiều mà loss không hề báo.
- **σ rất nhỏ.** Score cỡ 1/σ nên phình to. Người ta huấn luyện trên σ·s để giữ thang ổn định, và dừng ở một σ tối thiểu.
- **Sai chỗ nào, trả giá chỗ đó.** Loss trung bình trên mọi mức nhiễu có thể nhỏ trong khi một dải σ bị học kém. Hãy vẽ loss theo σ.

## Dùng score để làm gì khác?
Score cộng được. Muốn mẫu vừa giống dữ liệu vừa thỏa một điều kiện, công thức Bayes nói rằng score có điều kiện bằng score gốc cộng độ dốc của log xác suất điều kiện. [Guidance](lesson:df-guidance) xây trên ý này và cũng cho thấy chỗ nó không còn đúng. Hiệu của hai score là độ dốc của log tỉ số mật độ, tức đúng thứ cần để giảm KL. [DF8](lesson:df-distill) dùng nó để chưng cất.

Nếu bạn quen với [reverse KL](lesson:kl) trong distillation, hãy để ý sự tương đồng. Ở LLM, ta đọc được log-xác suất của từng token nên so trực tiếp. Ở mô hình ảnh, ta chỉ đọc được độ dốc, nên phải đi đường vòng qua score.

# df-sde-ode
## Cùng một mạng, hai cách đi về
Bạn có một mạng score đã huấn luyện. Người thứ nhất sinh ảnh bằng cách đi theo một phương trình tất định: cùng nhiễu ban đầu, luôn ra cùng một ảnh. Người thứ hai thêm nhiễu mới ở mỗi bước: chạy bốn lần từ cùng một điểm, ra bốn ảnh. Hai người nói về cùng một phân phối. Ai đúng?

Cả hai. Lab cho họ xuất phát tại 1,0. ODE cho −0,77 cả bốn lần. SDE cho −0,91, 1,06, −1,6 và −1,5. Từng đường đi khác hẳn nhau, nhưng gom hàng nghìn điểm thì tỉ lệ rơi vào mỗi cụm lại giống nhau.

## Một núm vặn giữa hai cách
Gọi Δ là lượng phương sai nhiễu được rút đi trong một bước, từ σₐ² xuống σ_b². Cả một họ thuật toán viết được như sau:

$$x\leftarrow x+\frac{1+\lambda^2}{2}\,\Delta\;s_\theta(x,\sigma_a)+\lambda\sqrt{\Delta}\;z,\qquad z\sim\mathcal N(0,1)$$

Với λ = 0, ta có **probability flow ODE**. Với λ = 1, ta có SDE đảo ngược. Phần nhiễu thêm vào làm đám mây nở ra, phần score thêm vào kéo nó co lại, và hai tác dụng bù nhau đúng ở mức cả phân phối. Đây là ý chính của [Song và cộng sự](https://arxiv.org/abs/2011.13456). Hệ số một nửa hay bị quên: đi ODE mà dùng hệ số của SDE thì các điểm bị ép quá mức về các đỉnh.

[DDIM](https://arxiv.org/abs/2010.02502) tới cùng chỗ này bằng đường khác. Nó chỉ ra một họ quá trình không Markov có cùng marginal với DDPM, nên dùng lại được mạng DDPM mà không huấn luyện thêm, với nhiễu bằng 0.

## Ít bước thì khác nhau ở đâu?
Đích có 30% số điểm ở bên phải và độ lệch chuẩn 0,94. Lab đo:
- 4 bước: ODE cho 39%, SDE cho 41%. Độ lệch chuẩn là 1,32 và 1,11.
- 10 bước: 34% và 35%.
- 40 bước: 30% và 31%.
- 120 bước: 30% và 32%.

Khi số bước đủ lớn, hai cách trùng nhau trong mức nhiễu của 3.000 mẫu. Khi ít bước, cả hai đều sai. Trên các mô hình ảnh thật, người ta thường thấy ODE dùng tốt hơn khi rất ít bước, vì đường tất định trơn và dùng được solver bậc cao. SDE thường cho chất lượng cuối tốt hơn khi được đi nhiều bước. Ví dụ một chiều này quá đơn giản để thấy rõ thứ tự ấy, nên đừng dùng nó làm bằng chứng cho bên nào.

## Nhiễu giúp quên lỗi
Vì sao SDE có thể tốt hơn khi nhiều bước? Giả sử giữa đường, vì mạng sai, cả đám điểm bị lệch +1,0. Lab đẩy lệch như vậy ở mức nhiễu 1 rồi cho đi tiếp. Ở cuối, ODE còn giữ 0,76 của độ lệch. SDE chỉ còn 0,55.

ODE là một ánh xạ một-một. Hai điểm khác nhau ở giữa thì khác nhau ở cuối, nên lỗi được chở tới đích. SDE liên tục trộn nhiễu mới vào và kéo về bằng score, nên dần quên mình từng ở đâu. Đổi lại, nếu chính score sai thì SDE dùng score nhiều gấp đôi và cũng rước thêm lỗi. [EDM](https://arxiv.org/abs/2206.00364) khảo sát đánh đổi này cẩn thận và thấy lượng nhiễu tốt nhất phụ thuộc vào từng mô hình.

Có một phép thử nhanh cho mô hình của bạn: giữ mạng cố định, quét λ qua 0, 0,5 và 1 ở cùng số lần gọi mạng. Nếu kết quả tốt lên khi tăng λ, nhiều khả năng lỗi đang tích lại dọc đường. Nếu xấu đi, bước của bạn còn quá dài.

## Khi nào chọn cái nào?
- **Cần mã hóa ngược** một ảnh thật thành nhiễu rồi chỉnh sửa: ODE, vì nó đảo chiều được.
- **Cần likelihood**: ODE, dùng công thức phân kỳ ở [DF1](lesson:df-transport).
- **Cần xác suất của từng bước để làm RL**: SDE. Bước tất định không có mật độ để lấy log. [DF9](lesson:df-rl) dựa hẳn vào điều này.
- **Cần so sánh hai prompt trên cùng một nhiễu**: ODE, để mọi khác biệt đến từ prompt.
- **Cần đa dạng quanh một bố cục có sẵn**: SDE từ một mức nhiễu giữa đường.

## Lịch bước quan trọng ngang với công thức
Chia đều theo thời gian thường phí. Phần lớn độ cong nằm ở mức nhiễu thấp và trung bình, nơi điểm đang quyết định về cụm nào. Lab chia bước đều theo σ^(1/3), để dành nhiều bước hơn cho phía ít nhiễu. Nếu bạn đổi solver mà giữ nguyên lịch, hoặc đổi cả hai cùng lúc, bạn sẽ không biết cải thiện tới từ đâu.

Một báo cáo tốt ghi bốn thứ: λ, số lần **gọi mạng** (không phải số bước, vì solver bậc hai gọi hai lần mỗi bước), lịch σ, và σ nhỏ nhất. Thiếu một trong bốn thì con số chất lượng khó mà tái lập.

## Một nhầm lẫn về từ "tất định"
ODE tất định không có nghĩa là mô hình kém đa dạng. Toàn bộ sự ngẫu nhiên nằm ở điểm xuất phát. Với hai điểm xuất phát khác nhau, bạn vẫn nhận được hai ảnh khác nhau. Tương tự, SDE không cho thêm mode nào mà ODE không có, nếu score chính xác. Muốn đo đa dạng, hãy đổi nhiễu ban đầu ở cả hai cách.

# df-flow-matching
## Hai người đi ngược chiều gặp nhau giữa đường
Có nguồn nhiễu N(0, 1) và hai đích, −1 và +1. Rút ngẫu nhiên một điểm nhiễu x₀ và một đích x₁, nối chúng bằng đoạn thẳng. Vận tốc trên đoạn ấy là x₁ − x₀, không đổi. Làm vậy với rất nhiều cặp.

Bây giờ đứng ở x = 0,2 lúc t = 0,5 và nhìn các đoạn thẳng đi ngang qua. Lab đếm 7.602 cặp. Khoảng 69% đang đi lên với vận tốc quanh +1,60, còn lại đi xuống quanh −2,40. Một mạng v(x, t) chỉ được trả lời **một** số tại chỗ này. Nó nên nói gì?

Hồi quy bình phương sai số sẽ trả lời bằng trung bình: 0,69 × 1,60 − 0,31 × 2,40 ≈ 0,36. Không có cặp nào đi với vận tốc ấy. Điều đáng ngạc nhiên là khi mọi điểm cùng đi theo vận tốc trung bình đó, đám cát vẫn tới đúng đích.

## Học từ từng cặp, được vận tốc chung
$$x_t=(1-t)x_0+t\,x_1,\qquad \mathcal L_{\text{CFM}}=\mathbb E\,\lVert v_\theta(x_t,t)-(x_1-x_0)\rVert^2,\qquad v^*(x,t)=\mathbb E[x_1-x_0\mid x_t=x]$$

Đây là toàn bộ thuật toán huấn luyện: rút x₀, x₁, t, nội suy, hồi quy theo hiệu. Không có lịch nhiễu, không có mô phỏng ODE trong lúc học. [Lipman và cộng sự](https://arxiv.org/abs/2210.02747) chứng minh hai phần. Phần một: vận tốc trung bình có điều kiện tạo đúng dãy phân phối pₜ, vì phương trình liên tục tuyến tính theo dòng chảy, và cộng các dòng của từng cặp lại được dòng chung. Phần hai: loss theo từng cặp và loss theo vận tốc chung chỉ lệch nhau một hằng số không phụ thuộc tham số, nên gradient giống nhau.

Lab kiểm tra cả hai. Tại x = 0,2 lúc t = 0,5, công thức kín cho E[x₁ | x] = 0,3799 và vận tốc 0,3599. Trung bình trên các cặp đi qua là 0,367. Gradient theo một tham số thử nghiệm là +0,702 khi học từ từng cặp và +0,703 khi học từ vận tốc chung.

## Loss không về 0 và điều đó bình thường
Vì nhiều cặp đi qua cùng một chỗ với vận tốc khác nhau, luôn còn phần dư. Trong ví dụ này, loss nhỏ nhất có thể là 1,000 ở t = 0, 1,468 ở t = 0,2, 1,785 ở t = 0,5 và 0,001 ở t = 0,8. Khúc giữa khó nhất, vì đó là nơi các đường cắt nhau nhiều. Gần cuối thì vị trí đã nói rõ mình sẽ về đâu.

Hai hệ quả thực hành. Đừng so loss của hai mô hình có cách lấy mẫu t khác nhau. Và nếu có ít tài nguyên, dồn nhiều mẫu huấn luyện vào khúc giữa thường có ích, vì ở đó mạng còn nhiều thứ để học.

## Đi theo dòng đã học
Tích phân vận tốc chung từ bốn điểm xuất phát −1,5, −0,2, 0,2 và 1,5 cho ra −1, −1, 1, 1. Mọi điểm âm về −1, mọi điểm dương về +1. Để ý rằng sự ghép đôi đã đổi. Lúc huấn luyện, điểm −1,5 được ghép ngẫu nhiên với cả hai đích. Lúc sinh, nó luôn về −1. Các đường của dòng không cắt nhau, nên dòng tự gỡ rối những cặp ghép bừa.

Dòng thu được cũng **không thẳng**, dù từng cặp thì thẳng. Đây là chỗ hay bị hiểu nhầm nhất của flow matching. Đoạn thẳng là cách tạo dữ liệu huấn luyện. Muốn đường sinh cũng thẳng để đi ít bước, cần thêm việc, và [DF6](lesson:df-solver-straight) làm việc đó.

## Nó có khác diffusion không?
Với nguồn Gaussian, khác ít hơn bạn tưởng. Nội suy thẳng xₜ = (1−t)x₀ + t·x₁ cũng là "tín hiệu nhân hệ số cộng nhiễu nhân hệ số", chỉ với lịch riêng. Vận tốc, score và ε đổi qua lại được bằng công thức tuyến tính tại mỗi (x, t). Hai họ khác nhau ở ba lựa chọn: lịch, trọng số theo t của loss, và đại lượng mà mạng đoán. Cả ba đều ảnh hưởng tới kết quả thật, nên hai cái tên không thừa. Nhưng câu "flow matching thay thế diffusion" làm người học tưởng có một nguyên lý mới hoàn toàn.

Phần thật sự rộng hơn là nguồn không cần phải là Gaussian. Bạn có thể nối ảnh mờ với ảnh nét, hoặc nối hai trạng thái tế bào. Khi đó không có score theo nghĩa cũ, còn hồi quy vận tốc vẫn chạy.

## Cách ghép đôi là một siêu tham số ẩn
Ghép ngẫu nhiên trong lab làm các đường cắt nhau nhiều. [Tong và cộng sự](https://arxiv.org/abs/2302.00482) ghép lại trong mỗi minibatch theo vận chuyển tối ưu, để điểm nhiễu đi tới đích gần nó. Marginal ở hai đầu vẫn đúng, còn phần dư của loss nhỏ hơn và dòng thẳng hơn. Đổi lại, batch nhỏ chỉ cho một ghép đôi gần đúng, và với bài toán có điều kiện như ảnh theo prompt thì phải cẩn thận để việc ghép không làm lệch phân phối của nhiễu theo từng điều kiện.

[Flow Matching Guide and Code](https://arxiv.org/abs/2412.06264) là tài liệu đầy đủ nhất để đi tiếp, kèm bản cho dữ liệu rời rạc. Trước khi đọc, hãy tự làm lại con số 0,3599 bằng tay: E[x₁ | x] = tanh(t·x/(1−t)²), rồi vận tốc bằng (E[x₁ | x] − x)/(1 − t).

# df-solver-straight
## Một bước Euler biến mọi thứ thành trung bình
Mô hình dòng của ta biến nhiễu thành hai đích −1 và +1. Đi 200 bước thì hoàn hảo. Người dùng muốn nhanh, nên ta thử một bước. Kết quả: mọi điểm, bất kể xuất phát ở đâu, đều rơi đúng vào 0. Không có dữ liệu nào ở 0.

Mạng không sai. Lúc t = 0, vị trí hiện tại chưa cho biết gì về đích, nên vận tốc tốt nhất là E[x₁] − x₀. Bước dài một đơn vị theo vận tốc ấy đưa ta tới E[x₁] = 0. Với ảnh, đây là thứ mờ nhòe quen thuộc: trung bình của mọi ảnh khớp với prompt. Bài này hỏi hai câu. Dùng số bước cho khôn ngoan ra sao, và làm thế nào để một bước là đủ?

## Đếm theo số lần gọi mạng
Lab đo khoảng cách W1 tới đích theo số lần gọi mạng:
- Euler: 1,0000 với 1 lần, 0,4440 với 2, 0,0504 với 4, 0,0001 với 8.
- Heun: 1,0000 với 2 lần, 0,2700 với 4, 0,0054 với 8, gần 0 với 16.

Heun là solver bậc hai: đi thử một bước, nhìn vận tốc ở cuối, rồi lấy trung bình hai vận tốc. Lý thuyết nói sai số của nó giảm nhanh hơn khi bước nhỏ dần. Vậy mà ở đây nó thua Euler với cùng số lần gọi. Lý do là lý thuyết bậc hội tụ chỉ có hiệu lực khi bước đã đủ nhỏ và vận tốc trơn. Ví dụ này kết thúc ở hai điểm nhọn, nơi vận tốc đổi rất gắt, và Euler tình cờ hợp với một dòng luôn co về đích.

Trên mô hình ảnh thật, [EDM](https://arxiv.org/abs/2206.00364) thấy Heun tiết kiệm đáng kể số lần gọi. Hai kết luận không mâu thuẫn. Chúng nhắc rằng solver phải được chọn bằng phép đo trên đúng mô hình của bạn, theo số lần gọi mạng, không theo số bước.

## Thẳng thì một bước là chính xác
Nếu vận tốc dọc theo đường đi không đổi, một bước Euler dài bao nhiêu cũng đúng tuyệt đối. Vậy hãy đo độ cong: chênh lệch giữa vận tốc dọc đường và dây cung nối hai đầu.

$$S=\int_0^1\mathbb E\,\big\lVert (x_1-x_0)-v(x_t,t)\big\rVert^2\,dt,\qquad S=0\ \Rightarrow\ \text{một bước là đủ}$$

Dòng của ta có độ cong trung bình 0,617. Nó cong vì lúc huấn luyện các đường của những cặp khác nhau cắt nhau, và mạng phải trả lời bằng trung bình ở mọi giao điểm.

## Reflow: để dòng tự ghép đôi lại
[Rectified Flow](https://arxiv.org/abs/2209.03003) sửa đúng gốc rễ. Chạy dòng đã học từ mỗi x₀ tới điểm cuối z₁ của nó. Dùng cặp (x₀, z₁) làm dữ liệu huấn luyện mới, rồi học flow matching lần nữa. Vì các đường của một dòng không cắt nhau, ghép đôi mới gọn hơn hẳn.

Trong lab, sau một vòng reflow không còn cặp đường nào cắt nhau. Một bước Euler cho W1 = 0,0. Trung bình bình phương quãng đường giảm từ 1,997 xuống 0,402. Kết quả đẹp tuyệt đối này là đặc quyền của ví dụ một chiều có hai đích, với cặp ghép tính chính xác. Trong không gian ảnh, reflow làm đường thẳng hơn chứ không thẳng hẳn, và mỗi vòng học lại từ mẫu do mô hình sinh ra nên sai số của vòng trước được chép sang vòng sau. Bạn có thể thấy lại câu chuyện của [mô hình học từ chính đầu ra của mình](lesson:rsi-model-collapse).

## Thẳng không đồng nghĩa với ngắn nhất
Vận chuyển tối ưu tìm cách ghép có tổng chi phí nhỏ nhất. Reflow chỉ bảo đảm chi phí không tăng cho mọi hàm chi phí lồi. Trong một chiều hai thứ này trùng nhau, vì cách ghép giữ thứ tự là tối ưu. Trong nhiều chiều thì không. Một dòng có thể hoàn toàn thẳng mà vẫn ghép vòng vèo hơn mức cần thiết. Với mục tiêu ít bước, thẳng là đủ.

## Ba con đường tới ít bước
- **Đổi solver và lịch bước.** Không cần huấn luyện lại. Thường đưa từ hàng trăm xuống vài chục lần gọi.
- **Làm thẳng dòng.** Reflow, hoặc ghép đôi theo vận chuyển tối ưu ngay từ đầu.
- **Chưng cất.** Dạy một student nhảy xa, bắt chước nhiều bước của teacher. [DF8](lesson:df-distill) dành cho cách này.

Hãy thử theo đúng thứ tự ấy, vì chi phí tăng dần. Nhiều mô hình được báo cáo là "cần 50 bước" chỉ vì dùng lịch mặc định.

## Đo thế nào cho khỏi tự lừa mình?
W1 trong một chiều dễ tính. Với ảnh, người ta dùng FID, và nó có thể che vấn đề của việc ít bước. Mẫu ít bước thường mất chi tiết nhỏ và mất đa dạng trước, trong khi thống kê bậc hai của đặc trưng vẫn khá ổn. Nên có thêm hai phép đo:
- Giữ nguyên nhiễu ban đầu, so ảnh ít bước với ảnh nhiều bước. Sai khác ở đây là lỗi của solver, tách khỏi lỗi của mô hình.
- Sinh nhiều ảnh cho một prompt, đo khoảng cách giữa chúng. Nếu các ảnh giống nhau dần khi giảm bước, bạn đang trượt về phía trung bình.

Khi viết báo cáo, ghi rõ số lần gọi mạng, kể cả phần gọi thêm cho guidance. Với [classifier-free guidance](lesson:df-guidance), mỗi bước gọi mạng hai lần, nên "20 bước" thực ra là 40 lần gọi.

# df-guidance
## Vặn núm tới 8, ảnh rõ hơn và giống nhau hơn
Bạn sinh ảnh với prompt "một con mèo". Ở mức guidance thấp, ảnh đa dạng nhưng đôi khi chẳng thấy mèo. Vặn lên 8, ảnh nào cũng là mèo, rất rõ, và con nào cũng na ná con nào. Người dùng thích. Người làm thống kê thì hỏi: ta đang lấy mẫu từ phân phối nào?

Lab trả lời trong một chiều. Dữ liệu có hai lớp, N(−1, 0,5²) và N(+1, 0,5²), mỗi lớp một nửa. Ta muốn lớp dương.

## Công thức
$$\tilde s_w(x)=s(x)+w\,\big(s(x\mid c)-s(x)\big)=\nabla\log p(x)+w\,\nabla\log p(c\mid x)$$

Với w = 0 ta bỏ qua điều kiện. Với w = 1 ta có score có điều kiện đúng. Với w > 1 ta đi quá tay theo hướng "giống lớp c hơn trung bình". [Classifier-Free Guidance](https://arxiv.org/abs/2207.12598) của Ho và Salimans học cả hai score bằng một mạng, bằng cách thỉnh thoảng bỏ trống điều kiện lúc huấn luyện. Cẩn thận với ký hiệu: bài gốc viết (1 + w)·s(x|c) − w·s(x), nên w của họ nhỏ hơn w ở đây đúng 1.

Tính thử tại x = 0, mức nhiễu 1. Phương sai của mỗi lớp sau nhiễu là 1,25. Score có điều kiện là (1 − 0)/1,25 = 0,80. Score không điều kiện là 0 vì đối xứng. Với w = 4, lực đẩy là 3,20, gấp bốn lần mức đúng.

## Đo mẫu thật
Lab chạy ODE với 400 điểm xuất phát:
- w = 0: trung bình 0,000, độ lệch chuẩn 1,124. Một nửa rơi sai lớp, đúng như dữ liệu gốc.
- w = 1: trung bình 0,957, độ lệch chuẩn 0,510. Gần với lớp dương thật là 1 và 0,5.
- w = 2: 1,270 và 0,357.
- w = 4: 1,599 và 0,278.
- w = 8: 1,996 và 0,224. Không còn mẫu nào sai lớp.

Trung bình bị đẩy từ 1 ra 2, tức hai độ lệch chuẩn ra khỏi tâm lớp, về phía **xa lớp kia**. Độ rộng co lại hơn một nửa. Đây là cơ chế một chiều của "ảnh quá bão hòa và na ná nhau". Mẫu không tiến về ảnh điển hình của lớp. Nó tiến về ảnh dễ phân biệt nhất với phần còn lại.

## Ta không lấy mẫu từ phân phối mà ta tưởng
Nhìn công thức, ai cũng muốn nói guidance lấy mẫu từ p(x|c)^w · p(x)^(1−w), một phân phối nghiêng về lớp c. Lab tính chính xác phân phối ấy bằng cộng lưới. Với w = 8, nó có trung bình 1,087 và độ lệch chuẩn 0,434. Mẫu thật thì ở 1,996 và 0,224. Khác xa.

Lý do nằm ở thứ tự hai phép toán. Ở mỗi mức nhiễu, ta nghiêng các phân phối **đã cộng nhiễu**. Dãy phân phối cần có để đi về đích nghiêng lại là phân phối nghiêng **rồi mới** cộng nhiễu. Nghiêng và cộng nhiễu không đổi chỗ được cho nhau, trừ khi w bằng 0 hoặc 1. Bài [Classifier-Free Guidance is a Predictor-Corrector](https://arxiv.org/abs/2408.09000) phân tích kỹ điều này và cho thấy DDPM và DDIM với guidance còn cho hai phân phối khác nhau.

Vậy guidance là một thủ thuật hữu ích, chưa phải một phép suy luận Bayes. Điều đó không làm nó vô dụng. Nó chỉ có nghĩa là những câu như "w = 3 nghĩa là lớp quan trọng gấp ba" không có nội dung chính xác.

## Dùng ra sao cho có trách nhiệm?
- **Quét w và vẽ hai trục**: độ khớp prompt và độ đa dạng. Một điểm số duy nhất luôn chọn w cao.
- **Tắt guidance ở hai đầu.** Ở mức nhiễu rất cao, đẩy mạnh làm mất đa dạng bố cục. Ở mức nhiễu rất thấp, nó gần như không đổi gì mà vẫn tốn thêm một lần gọi mạng. Nhiều hệ thống chỉ bật ở khoảng giữa.
- **Kẹp biên độ.** Với w lớn, x₀ dự đoán có thể ra ngoài khoảng giá trị của ảnh. Kẹp cứng gây cháy sáng, nên người ta co lại theo phân vị.
- **Ghi w khi so sánh.** Hai mô hình ở hai mức w khác nhau thì chưa so được. Mức w tốt nhất của mỗi mô hình cũng khác nhau.

## Người anh em trong LLM
Ý tưởng "lấy hiệu của hai mô hình rồi khuếch đại" xuất hiện cả ở văn bản. Contrastive decoding trừ log-xác suất của một mô hình yếu. Có người áp thẳng công thức guidance lên logit, với prompt đầy đủ và prompt trống. Ở đó câu chuyện dễ chịu hơn một chút: tại **một** token, nghiêng rồi chuẩn hóa là phép tính chính xác. Nhưng cả câu thì lại gặp vấn đề cũ, vì tích của các phân phối từng bước đã chuẩn hóa khác với phân phối nghiêng của cả câu. [KD3](lesson:kd-mixtures) gặp đúng hiện tượng này khi trộn nhiều teacher.

Có một liên hệ nữa với RL. p(x)·p(c|x)^w chính là nghiệm của bài toán "tối đa phần thưởng w·log p(c|x) trừ KL tới mô hình gốc". Muốn lấy mẫu từ phân phối nghiêng thật, ta cần huấn luyện hoặc lấy lại mẫu có trọng số, thay vì chỉ cộng score. [DF9](lesson:df-rl) đi theo hướng huấn luyện.

## Một phép thử nên tự làm
Đổi hai lớp thành hai độ rộng khác nhau, 0,2 và 1,0, rồi đẩy về lớp rộng. Dự đoán trước: mẫu chạy về đâu khi w lớn? Gợi ý: hỏi ở đâu log p(c|x) tăng nhanh nhất. Đáp án không phải là tâm của lớp rộng.

# df-distill
## Từ năm mươi bước xuống một bước
Teacher cần 50 lần gọi mạng cho một ảnh. Bạn muốn student cần một lần. Cách ngây thơ là lấy cặp (nhiễu, ảnh của teacher) rồi hồi quy. Nếu ghép đôi là do ODE tạo ra thì về lý thuyết là ổn, vì mỗi nhiễu có đúng một ảnh. Thực tế ánh xạ ấy rất gập ghềnh, sai số bình phương lại không phân biệt lệch vị trí với lệch nội dung, nên student trả lời an toàn và ảnh nhòe đi.

Có ba hướng tốt hơn. Bài này đi qua từng hướng, và dừng lâu ở hướng thứ ba vì nó chính là on-policy distillation dưới một cái tên khác.

## Hướng 1: gộp đôi số bước
[Progressive Distillation](https://arxiv.org/abs/2202.00512) dạy student đi một bước bằng hai bước của teacher. Khi đã xong, student thành teacher mới, và lặp lại. Từ 64 bước xuống 32, 16, 8 và 4 cần bốn vòng. Mỗi vòng là một bài toán hồi quy dễ, vì khoảng nhảy chỉ dài gấp đôi. Nhược điểm là sai số dồn qua các vòng, và phải huấn luyện nhiều lần.

## Hướng 2: mọi điểm trên một đường về cùng một chỗ
[Consistency Models](https://arxiv.org/abs/2303.01469) dùng tính chất của ODE. Lấy một quỹ đạo, chọn các mức nhiễu 3, 1,5, 0,5 và 0 trên đó. Đi tiếp tới cuối từ bất kỳ điểm nào cũng ra cùng một kết quả. Lab xác nhận: cả bốn cho 0,3288.

Vậy hãy huấn luyện một hàm f(x, σ) thỏa hai điều: tại σ = 0 nó trả lại chính x, và tại hai điểm kề nhau trên cùng quỹ đạo nó cho cùng đáp án. Điều kiện đầu neo giá trị, điều kiện sau truyền giá trị đó dọc theo đường. Bạn có thể nhận ra khuôn mẫu của [học theo sai khác thời gian](lesson:rl-td): bước sau làm đáp án cho bước trước, đích lấy từ một bản sao chậm của chính mạng. Nó cũng thừa hưởng tính khí thất thường của phương pháp ấy.

## Hướng 3: chỉ cần giống về phân phối
Không cần ép từng nhiễu phải ra đúng ảnh của teacher. Chỉ cần toàn bộ ảnh của student phân bố giống ảnh của teacher. [Distribution Matching Distillation](https://arxiv.org/abs/2311.18828) giảm reverse KL giữa hai phân phối sau khi cộng nhiễu. Gradient theo tham số θ của generator G là:

$$\nabla_\theta\,\mathrm{KL}(p_\theta\,\Vert\,p_{T})=\mathbb E\Big[\big(s_{\theta}(x)-s_{T}(x)\big)\,\frac{\partial x}{\partial\theta}\Big],\qquad x=G_\theta(z)+\sigma\epsilon$$

Hai score cần thiết đều có. Score của teacher là mạng teacher. Score của student là một mạng phụ, được huấn luyện liên tục trên ảnh mà student vừa sinh. Hiệu của chúng chỉ hướng: đi về nơi teacher cho là dễ xảy ra, tránh nơi student đang chen chúc.

Lab kiểm tra công thức trên một ví dụ tính được. Đạo hàm reverse KL theo trung bình là +0,0628 từ hiệu score, và cũng +0,0628 từ sai phân trực tiếp.

## Nhận ra người quen
Đặt cạnh [OPD](lesson:opd) cho LLM: student tự sinh mẫu, teacher chấm từng chỗ trên mẫu ấy, gradient là của reverse KL. Hai bên giống nhau từng ý. Khác ở chỗ LLM đọc được log-xác suất, nên hiệu log π_S − log π_T tính trực tiếp. Mô hình ảnh phải nuôi thêm một mạng để biết score của chính student.

Giống cả nhược điểm. Teacher trong lab có hai cụm: 70% ở −2 và 30% ở +2. Student một bước là một Gaussian. Kết quả tùy chỗ xuất phát:
- Từ −1,0: về −1,96, độ lệch chuẩn 0,52. Trọn vẹn cụm lớn, bỏ cụm nhỏ.
- Từ +3,0: về +1,88, độ lệch chuẩn 0,56. Kẹt ở cụm 30%.
- Từ 0,3: dừng ở −0,93, độ lệch chuẩn 1,53. Sau 500 bước nó phủ lên cả hai.

Còn nếu khớp theo forward KL, Gaussian tốt nhất có trung bình −0,80 và độ lệch chuẩn 1,90. Tâm của nó rơi vào nơi mật độ teacher chỉ là 0,0314, so với 0,559 ở đỉnh. Ta gặp lại lựa chọn quen thuộc: bỏ bớt mode hay tạo ra mẫu không ai muốn.

Generator thật mạnh hơn một Gaussian nhiều, nên có thể phủ nhiều mode. Nhưng áp lực bỏ mode vẫn còn. Vì vậy DMD gốc thêm một loss hồi quy trên các cặp có sẵn để giữ các mode, và các bản sau đổi sang loss đối kháng với ảnh thật.

## Vì sao phải cộng nhiễu trước khi so?
Ảnh student và ảnh teacher ban đầu có thể nằm ở hai vùng không chạm nhau. Ở đó KL vô hạn và score của teacher là rác, vì teacher chưa từng được huấn luyện ở nơi ấy. Cộng nhiễu làm hai phân phối loang ra và chồng lên nhau, nên hướng đi có nghĩa. Lab dùng bốn mức nhiễu từ 2,0 xuống 0,2. Mức lớn cho hướng tổng quát, mức nhỏ cho chi tiết, đúng như bài học ở [DF3](lesson:df-score).

## Chấm một student ít bước
- **Đa dạng cho từng prompt.** Sinh 32 ảnh cho một prompt, đo khoảng cách trung bình giữa chúng, so với teacher. Bỏ mode lộ ra ở đây trước khi lộ ở FID.
- **Guidance đã nằm bên trong.** Teacher thường được chưng cất kèm một mức guidance cố định. Student thừa hưởng cả độ sắc lẫn sự thiếu đa dạng của mức ấy, và người dùng không vặn lại được.
- **Thời gian thật.** Từ 50 xuống 1 lần gọi không có nghĩa nhanh gấp 50. Bộ giải mã ảnh và bộ mã hóa văn bản vẫn chạy một lần mỗi bên, và khi phần kia còn quá nhỏ thì chúng chiếm hết thời gian.
- **Thí nghiệm đối chứng.** So với teacher chạy 4 tới 8 bước bằng solver tốt. Đây là đối thủ thật của student, không phải teacher chạy 50 bước.

# df-rl
## Ảnh đẹp, nhưng đếm sai số quả táo
Prompt viết "bốn quả táo". Mô hình vẽ năm quả, bóng loáng, ánh sáng tuyệt vời. Loss khử nhiễu không có chỗ nào phạt lỗi đếm. Ta có một bộ đếm vật thể chấm được đúng hay sai, và muốn dùng điểm ấy để huấn luyện. Đây là đất của RL. Trở ngại duy nhất: policy gradient cần log-xác suất của hành động, còn một mô hình dòng đi theo ODE thì mỗi bước là tất định. Trong lab, độ lệch chuẩn của một bước ODE bằng đúng 0. Không có gì để lấy log.

## Khử nhiễu là một chuỗi quyết định
[DDPO](https://arxiv.org/abs/2305.13301) nhìn quá trình lấy mẫu của diffusion như một MDP. Trạng thái là (xₜ, t, prompt). Hành động là xₜ₋₁. Policy là một Gaussian có trung bình do mạng tính. Phần thưởng chỉ có ở cuối, khi ảnh hoàn thành. Log-xác suất của cả ảnh là tổng log-xác suất Gaussian của từng bước, và mọi thứ bạn biết về [policy gradient](lesson:rl-pg) dùng được ngay.

Với DDPM thì sẵn có nhiễu ở mỗi bước. Với flow matching phải tạo ra nó.

## Thêm nhiễu mà không đổi phân phối
[Flow-GRPO](https://arxiv.org/abs/2505.05470) dùng đúng mối quan hệ giữa ODE và SDE ở [DF4](lesson:df-sde-ode). Trong quy ước của họ, t = 1 là nhiễu và t = 0 là ảnh:

$$dx=\Big[v+\frac{\sigma_t^2}{2t}\big(x+(1-t)v\big)\Big]dt+\sigma_t\,dw,\qquad \sigma_t=a\sqrt{\tfrac{t}{1-t}}$$

Số hạng thêm vào trong ngoặc là lực kéo bù cho nhiễu. Lab thử trên dữ liệu N(1; 0,4²) với ba mức a. Khi a = 0, mẫu có trung bình 0,996 và độ lệch chuẩn 0,388. Khi a = 0,5, hai số là 1,007 và 0,397. Khi a = 1, là 1,013 và 0,401. Ba kết quả như nhau trong sai số, đúng như mong muốn: mô hình trước khi học RL không bị đổi, mà bây giờ mỗi bước có một mật độ Gaussian.

Nếu quên số hạng bù, mẫu sẽ bị nhòe vì thừa nhiễu, và RL sẽ tốn sức học cách sửa cái lỗi do chính ta gây ra.

## Một vòng lặp quen thuộc
Phần còn lại là [GRPO](lesson:grpo). Với mỗi prompt, sinh một nhóm ảnh. Chấm điểm. Trừ trung bình nhóm, chia độ lệch chuẩn. Nhân với tổng đạo hàm log-xác suất dọc chuỗi. Lab học một tham số dịch vận tốc, thưởng cho mẫu gần 1,8. Phần thưởng đi từ 0,13 lên 0,55 sau 20 vòng rồi đứng quanh 0,53 tới 0,62. Trung bình mẫu dịch từ 0,91 tới khoảng 1,8.

Vì sao dừng ở khoảng 0,6 mà không tới 1? Model chỉ có một tham số dịch chuyển, độ rộng 0,4 giữ nguyên, nên luôn có mẫu trượt khỏi đích. Đây là giới hạn của lớp policy, không phải của thuật toán. Hãy hỏi câu tương tự khi reward của bạn chững lại.

Theo báo cáo, Flow-GRPO đưa điểm GenEval của một mô hình ảnh từ 63% lên 95%, và độ chính xác khi vẽ chữ từ 59% lên 92%. Đó là các thước đo có luật chấm rõ ràng và cũng là thứ được dùng làm phần thưởng, nên phải đọc cùng thước đo khác về chất lượng.

## Ba khó khăn riêng của ảnh
- **Công trạng qua nhiều bước.** Một điểm ở cuối chia cho 10 tới 50 bước khử nhiễu. Bước đầu quyết định bố cục và số lượng, bước cuối quyết định kết cấu. Phần thưởng đếm vật thể gần như chỉ dạy các bước đầu, còn các bước cuối nhận nhiễu. [AG5](lesson:ag-turn-credit) gặp đúng vấn đề này với các lượt của agent.
- **Hack phần thưởng nhìn thấy được.** Tối ưu một mô hình chấm thẩm mỹ đủ lâu, mọi ảnh trôi về cùng một phong cách. Khác với văn bản, bạn thấy ngay bằng mắt nếu chịu mở 64 ảnh cạnh nhau. Phạt KL tới mô hình gốc giúp chậm lại chuyện đó.
- **Chi phí mẫu.** Mỗi rollout là hàng chục lần gọi mạng lớn. Giảm số bước lúc huấn luyện tiết kiệm nhiều, nhưng policy học ở 10 bước và phục vụ ở 40 bước là hai policy khác nhau.

## KL ở đây tính thế nào?
Hai policy cùng phương sai ở mỗi bước thì KL giữa hai Gaussian là bình phương khoảng cách hai trung bình chia hai lần phương sai. Cộng qua các bước là xong. Để ý mẫu số: khi a nhỏ, phương sai bé, cùng một thay đổi của vận tốc thành KL rất lớn và tỉ số xác suất bùng nổ. Khi a lớn, tỉ số ngoan hơn nhưng mẫu nhiễu hơn và sai số rời rạc hóa tăng. Vì vậy a là siêu tham số của RL, không chỉ là của bộ lấy mẫu.

## Khi nào không cần RL?
Nếu phần thưởng khả vi, bạn có thể truyền gradient thẳng qua quá trình lấy mẫu. Cách ấy ít nhiễu hơn hẳn, đổi lại tốn bộ nhớ và dễ khai thác lỗ hổng của mô hình chấm. Nếu chỉ cần cải thiện khi phục vụ, sinh 8 ảnh và chọn ảnh điểm cao nhất là đối chứng đơn giản mà mọi báo cáo nên có. RL đáng làm khi phần thưởng không khả vi, như bộ đếm vật thể hay bộ đọc chữ, và khi lợi ích phải nằm trong mô hình vì không đủ tiền chọn mẫu mỗi lần.

Danh sách kiểm tra trước khi tin một kết quả: phần thưởng tăng trên prompt chưa thấy; đa dạng trong một prompt không sụp; một thước đo không nằm trong phần thưởng không giảm; và mô hình gốc với chọn-tốt-nhất-trong-8 thua thật sự ở cùng chi phí.
