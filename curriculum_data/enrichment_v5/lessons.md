# mc-hard-targets
## Biết công thức của phân phối nhưng không biết cách rút mẫu
Bạn có một policy đã huấn luyện q và một hàm chấm điểm r. Bạn muốn lấy câu trả lời từ phân phối "q nhưng nghiêng về điểm cao", tức p(y) tỉ lệ với q(y)exp(r(y)/β). Chấm trọng số cho một câu cụ thể rất dễ. Rút một câu đúng theo p lại khó, vì muốn chuẩn hóa phải cộng qua mọi câu có thể sinh ra.

[MC1](lesson:mc-design) giả sử ta rút mẫu được trực tiếp và tìm cách giảm nhiễu. Bài này xử lý trường hợp còn lại. Có bốn cách phổ biến: rút từ q rồi loại bớt, rút từ q rồi gắn trọng số, chọn lại theo trọng số, hoặc đi bộ ngẫu nhiên giữa các đáp án. Mỗi cách trả giá ở một chỗ khác nhau, nên điều cần nhớ là **cái giá nằm ở đâu**.

Ví dụ xuyên suốt bài: ba kết quả A, B, C có trọng số chưa chuẩn hóa là 1, 4, 5. Phân phối đích là (0,1; 0,4; 0,5). Ta chỉ có máy rút đều, mỗi kết quả xác suất 1/3.

## Rejection sampling: đúng tuyệt đối, trả giá bằng số lần thử
Tìm hằng số M sao cho trọng số đích w̃(x) không vượt M·q̃(x) ở mọi x. Rút x từ q rồi giữ lại với xác suất w̃(x)/(M·q̃(x)). Với q̃ = 1 cho cả ba kết quả, chọn M = 5. Khi đó A được giữ với xác suất 1/5, B là 4/5 và C là 1.

$$P(\text{giữ})=\sum_x q(x)\frac{\tilde w(x)}{M\,\tilde q(x)}=\tfrac13\left(\tfrac15+\tfrac45+1\right)=\tfrac23$$

Trong số mẫu được giữ, tỉ lệ A là (1/15)/(2/3) = 0,1, đúng bằng đích. Trung bình cần 1,5 lần rút cho một mẫu dùng được. Mẫu được giữ độc lập với nhau và đúng phân phối, không cần thêm bước sửa nào.

Vấn đề xuất hiện khi chuỗi dài. Giả sử mỗi token được giữ với xác suất 0,9 và một câu cần giữ đủ 50 token. Xác suất giữ cả câu chỉ còn 0,9⁵⁰ ≈ 0,0052, tức khoảng 194 lần thử. Đây là lý do rejection hợp với việc lọc theo một điều kiện dễ thỏa, chẳng hạn "đúng định dạng", và đuối dần khi đích lệch xa nguồn. Nếu chọn M quá nhỏ, có kết quả cần xác suất giữ lớn hơn 1. Khi cắt về 1, phân phối thu được đã sai mà không có cảnh báo nào.

## Gắn trọng số: dùng hết mẫu, trả giá bằng độ lệch và phương sai
Thay vì vứt mẫu, giữ tất cả và cho mỗi mẫu trọng số w̃ᵢ = w̃(xᵢ)/q̃(xᵢ). Vì không biết hằng số chuẩn hóa, ta chia cho tổng trọng số. Cách này gọi là self-normalized importance sampling (SNIS).

$$\widehat{\mu}=\frac{\sum_i \tilde w_i f(x_i)}{\sum_i \tilde w_i},\qquad \mathrm{ESS}=\frac{(\sum_i \tilde w_i)^2}{\sum_i \tilde w_i^2}$$

Hãy thử với N = 1. Trọng số ở tử và mẫu triệt tiêu, ước lượng chỉ còn f(x₁). Kỳ vọng của nó là trung bình theo **q**, không theo p. Nếu f là "kết quả có phải C không", giá trị đúng là 0,5 nhưng với N = 1 ta nhận trung bình 1/3. Với N = 2, liệt kê đủ chín cặp cho kỳ vọng 0,4198. Độ lệch giảm dần khi N tăng, nên SNIS nhất quán nhưng không phải unbiased với N hữu hạn.

ESS cho biết trọng số dồn vào ít mẫu đến đâu. Ba trọng số 1, 4, 5 cho ESS = 100/42 ≈ 2,38 trên 3 mẫu. Nếu một mẫu chiếm gần hết tổng, ESS gần 1 dù bạn có hàng nghìn mẫu. ESS chỉ nhìn những mẫu đã thấy. Nếu q chưa từng sinh ra vùng quan trọng, ESS vẫn đẹp trong khi kết quả sai.

## Resampling: đổi trọng số lấy bản sao
Khi mang trọng số qua nhiều bước, chúng nhân dồn và nhanh chóng lệch. Resampling chọn lại N mẫu theo xác suất tỉ lệ với trọng số rồi đặt mọi trọng số về bằng nhau. Kỳ vọng số bản sao của mỗi mẫu đúng bằng N lần trọng số đã chuẩn hóa.

Cái giá là mất đa dạng. Với trọng số (0,1; 0,4; 0,5) và 3 lượt chọn độc lập, xác suất C biến mất hoàn toàn là 0,5³ = 0,125, dù C là kết quả tốt nhất. Các cách chọn có hệ thống giảm dao động này. Lặp "sinh thêm một đoạn → gắn trọng số → chọn lại" cho thuật toán sequential Monte Carlo. Trong sinh văn bản, sau vài lần chọn lại, nhiều câu có thể cùng xuất phát từ một tiền tố. Vì thế nên chỉ chọn lại khi ESS xuống thấp, và báo số tiền tố khác nhau bên cạnh số câu.

## MCMC: đi từng bước, trả giá bằng sự phụ thuộc
Metropolis bắt đầu ở một trạng thái, đề xuất bước sang trạng thái khác, rồi chấp nhận với xác suất min(1, w̃(mới)/w̃(cũ)) khi đề xuất đối xứng. Hằng số chuẩn hóa triệt tiêu trong tỉ số. Nếu từ chối, ta **đứng yên và đếm trạng thái cũ thêm một lần**. Bỏ lượt đứng yên ra khỏi thống kê là một lỗi thường gặp.

Trong ví dụ, đề xuất chọn đều một trong hai trạng thái còn lại. Từ C sang B có xác suất 1/2 × 4/5 = 0,4. Từ B sang C là 1/2 × 1 = 0,5. Kiểm tra cân bằng: 0,4 × 0,5 = 0,5 × 0,4 = 0,2. Dòng chảy hai chiều bằng nhau, nên khi đã ở phân phối đích thì chuỗi giữ nguyên phân phối ấy.

Bắt đầu từ A, sau một bước phân phối là (0; 0,5; 0,5), sau hai bước là (0,1125; 0,3875; 0,5). Rất gần đích. Nhưng các mẫu liên tiếp phụ thuộc nhau, nên 1000 bước không tương đương 1000 mẫu độc lập. Khi hai vùng tốt cách nhau bởi một vùng điểm rất thấp, chuỗi có thể ở mãi một phía. Nhìn một chuỗi ổn định chưa chứng minh nó đã đi hết không gian. [M3](lesson:math-markov) giải thích phân phối dừng.

## Chọn cách nào?
- Đích gần nguồn và cần mẫu độc lập, đúng phân phối: dùng rejection. Hãy báo tỉ lệ giữ.
- Chỉ cần một con số trung bình: dùng SNIS. Hãy báo ESS, trọng số lớn nhất và N.
- Sinh tuần tự, có điểm số giữa chừng: dùng resampling. Hãy báo số tổ tiên khác nhau.
- Có một điểm khởi đầu tốt và biết cách sửa nhỏ: dùng MCMC. Hãy chạy từ nhiều điểm xuất phát.

[Best-of-N](lesson:hf-selection) trông giống các cách trên nhưng nhắm một phân phối khác. Nó chọn câu điểm cao nhất trong N câu, và khi N tăng thì tiến về câu điểm cao nhất có thể sinh ra, thay vì tiến về q·exp(r/β). Khi đọc một phương pháp "lấy mẫu theo reward", hãy hỏi nó hội tụ về phân phối nào khi ngân sách tăng.

# st-testing-bootstrap
## Mô hình mới thắng 7 điểm: thật hay may?
Chạy hai mô hình A và B trên cùng 100 câu hỏi. Ở 89 câu, cả hai cùng đúng hoặc cùng sai. Còn 11 câu khác kết quả: B đúng một mình 9 câu, A đúng một mình 2 câu. B hơn 7 điểm phần trăm. Có nên tin không?

89 câu giống nhau không nói gì về việc ai hơn. Toàn bộ bằng chứng nằm ở 11 câu còn lại. Nếu hai mô hình ngang nhau, mỗi câu trong nhóm này giống một lần tung đồng xu cân bằng. Câu hỏi trở thành: tung 11 lần, thấy từ 9 mặt ngửa trở lên có hiếm không?

$$P(X\geq 9)=\frac{\binom{11}{9}+\binom{11}{10}+\binom{11}{11}}{2^{11}}=\frac{55+11+1}{2048}\approx 0{,}0327$$

Nếu trước khi đo bạn chưa cam kết chỉ quan tâm chiều "B hơn", phải tính cả chiều ngược lại và nhận p ≈ 0,0654. Phép thử này gọi là sign test, và trên dữ liệu đúng/sai theo cặp nó trùng với McNemar chính xác.

## p-value trả lời câu hỏi nào?
**p-value là xác suất thấy dữ liệu lệch ít nhất như thế này, nếu giả thuyết "không khác biệt" đúng.** Nó tính xuôi từ giả thuyết ra dữ liệu. Nó không cho biết xác suất giả thuyết đúng sau khi đã thấy dữ liệu.

Ví dụ cho thấy hai thứ khác nhau xa. Giả sử trong 1000 ý tưởng cải tiến chỉ 100 ý tưởng thật sự có tác dụng. Mỗi thí nghiệm phát hiện được tác dụng thật với xác suất 0,8 và báo động giả với xác suất 0,05. Ta nhận 80 phát hiện đúng và 45 phát hiện sai. Trong 125 kết quả "có ý nghĩa", 36% là giả dù mọi phép thử đều dùng ngưỡng 5%. Đây chỉ là [Bayes](lesson:pb-events) với tỉ lệ nền 10%.

Hai điều nữa hay bị hiểu sai. p lớn không chứng minh hai mô hình bằng nhau, vì có thể bạn chỉ có quá ít dữ liệu. p nhỏ không nói hiệu ứng lớn, vì với đủ mẫu một chênh lệch 0,1 điểm cũng cho p rất nhỏ. Luôn báo kèm độ lớn và khoảng tin cậy.

## Permutation test: tự tạo thế giới không có khác biệt
Khi điểm số không phải đúng/sai, ta vẫn dùng được ý tưởng trên. Giả sử bốn câu có hiệu điểm B−A là 3, 1, −1 và 4, tổng bằng 7. Nếu tên A và B chỉ là nhãn dán ngẫu nhiên trong từng cặp, mỗi hiệu có thể đổi dấu với xác suất 1/2.

Liệt kê đủ 16 cách gán dấu cho các độ lớn 3, 1, 1, 4. Chỉ ba cách cho tổng từ 7 trở lên: tất cả dương (tổng 9), hoặc đảo dấu đúng một trong hai số 1 (tổng 7). Vậy p một phía là 3/16 = 0,1875. Với bốn câu, p nhỏ nhất có thể đạt là 1/16. Mẫu quá nhỏ thì **không kết quả nào** vượt được ngưỡng 0,05, dù B thắng tuyệt đối.

Điều kiện để dùng cách này là dưới giả thuyết không khác biệt, đổi nhãn trong một cặp không làm đổi phân phối. Nếu bạn xáo nhãn giữa các câu khác nhau thay vì trong từng cặp, bạn đã bỏ mất thông tin ghép cặp.

## Bootstrap: lấy chính tập mẫu làm quần thể
Muốn biết con số 7 điểm sẽ dao động ra sao nếu có một bộ 100 câu khác, ta không có bộ khác để thử. Bootstrap rút lại 100 câu **có hoàn lại** từ chính bộ đang có, tính lại chênh lệch, và lặp vài nghìn lần. Độ phân tán của các kết quả ước lượng độ phân tán thật. Mỗi lần rút, một câu cụ thể vắng mặt với xác suất (1−1/100)¹⁰⁰ ≈ 0,366.

Trong ví dụ, hiệu mỗi câu là +1 (9 câu), −1 (2 câu) hoặc 0 (89 câu). Trung bình 0,07, phương sai 0,11 − 0,0049 = 0,1051, nên sai số chuẩn khoảng 0,0324. Khoảng xấp xỉ chuẩn 95% là từ 0,0065 đến 0,1335, không chứa 0. Trong khi đó p hai phía chính xác là 0,0654. Hai thủ tục dùng xấp xỉ khác nhau nên có thể bất đồng ở sát ngưỡng. Kết luận trung thực là "bằng chứng còn yếu, cần thêm câu hỏi", không phải chọn thủ tục cho kết quả đẹp hơn.

## Rút lại đúng đơn vị
Nếu mỗi câu hỏi được chấm bằng 8 lần sinh, bạn có 800 kết quả nhưng chỉ 100 câu hỏi. Các lần sinh của cùng câu giống nhau vì câu khó thì khó với cả tám. Gọi ρ là tương quan trong cùng một câu. Số mẫu hiệu dụng xấp xỉ như sau.

$$n_{\rm eff}=\frac{nm}{1+(m-1)\rho},\qquad \frac{100\times 8}{1+7\times 0{,}5}\approx 178$$

Với ρ = 0,5, 800 lần sinh chỉ tương đương khoảng 178 mẫu độc lập. Hãy rút lại cả câu hỏi, mang theo đủ 8 kết quả của nó. Nếu nhiều câu được viết lại từ cùng một bài gốc, đơn vị phải là bài gốc.

## Khi bootstrap nói sai
Thử 20 câu an toàn và không thấy lỗi nào. Mọi lần rút lại đều cho 0 lỗi, nên bootstrap báo khoảng [0; 0]. Điều đó không có nghĩa mô hình không bao giờ lỗi. Với mẫu độc lập, cận trên 95% một phía là 1 − 0,05^(1/20) ≈ 0,139. Bạn mới loại được tỉ lệ lỗi trên khoảng 14%.

Bootstrap thường cũng kém với giá trị lớn nhất, với mẫu rất nhỏ và với phân phối đuôi quá nặng. Nó không sửa được dữ liệu rò rỉ, bộ câu không đại diện hoặc việc bạn thử 30 cấu hình rồi chỉ báo cấu hình tốt nhất. Phần chọn lọc nằm ở [SY2](lesson:sy-selection-validity), còn cách đặt biên "không kém hơn" nằm ở [SY1](lesson:sy-retention-evidence).

# lm-training-dynamics
## Vì sao không giữ một learning rate từ đầu đến cuối?
Đầu huấn luyện, mô hình ở rất xa vùng tốt và bạn muốn đi nhanh. Cuối huấn luyện, bước lớn khiến tham số nhảy qua nhảy lại quanh đáy vì gradient của mỗi batch có nhiễu. Một mô hình một chiều đủ để thấy cả hai lực này.

Lấy loss L(θ) = ½cθ² và gradient đo được là cθ + ξ, trong đó ξ có trung bình 0 và phương sai s². Bước cập nhật là θ′ = (1−ηc)θ − ηξ. Phần đầu co khoảng cách ban đầu, phần sau bơm nhiễu mới vào mỗi bước. Khi 0 < ηc < 2, hai lực cân bằng ở mức sau.

$$\operatorname{Var}(\theta_\infty)=\frac{\eta s^2}{c(2-\eta c)}$$

Với c = 1 và s² = 1, η = 0,1 cho mức nền 0,0526 và η = 0,01 cho 0,0050. Bước nhỏ giúp đáy êm hơn khoảng 10 lần. Nhưng để quên 99% khoảng cách ban đầu, η = 0,1 cần 44 bước còn η = 0,01 cần 459 bước. **Lịch giảm dần lấy được cả hai**: đi nhanh khi tín hiệu lớn, giảm bước khi nhiễu bắt đầu chiếm phần chính. Mô hình thật không phải một parabol, nhưng đường loss tụt thêm ngay sau khi giảm learning rate thường được hiểu qua cơ chế này.

## Warmup và cosine
Ở những bước đầu, Adam ước lượng độ lớn gradient từ rất ít mẫu, còn độ cong quanh điểm khởi tạo có thể lớn. Warmup tăng learning rate từ gần 0 lên η_max trong một đoạn ngắn để tránh các bước quá đà. Sau đó lịch cosine giảm dần theo phần tiến độ u từ 0 đến 1.

$$\eta(u)=\eta_{\min}+\tfrac12(\eta_{\max}-\eta_{\min})\,(1+\cos\pi u)$$

Với η_max = 3×10⁻⁴ và η_min = 3×10⁻⁵, giữa chặng ta có 1,65×10⁻⁴. Đầu và cuối đường cosine khá phẳng, còn đoạn giữa dốc nhất. Lịch này cần biết trước tổng số bước. Nếu dừng ở 60% để "tiết kiệm", bạn nhận một mô hình chưa qua giai đoạn learning rate nhỏ và không nên so trực tiếp với một run đã chạy hết lịch. Khi huấn luyện tiếp từ checkpoint, hãy ghi rõ đang nối lịch cũ hay bắt đầu lịch mới. [MT3](lesson:mt-continuation-retention) bàn về trạng thái optimizer khi tiếp tục.

## Tăng batch bao nhiêu thì hết lợi?
Tăng batch B lần làm phương sai nhiễu giảm B lần. Nếu tăng learning rate theo cùng tỉ lệ, mức nền gần như giữ nguyên trong khi số bước giảm. Đây là gốc của quy tắc linear scaling. Quy tắc này hỏng khi ηc tiến gần 2, vì lúc đó giới hạn đến từ độ cong và thêm mẫu không giúp gì.

Một cách ước lượng điểm chuyển là so độ lớn nhiễu với độ lớn tín hiệu. Gọi Σ là hiệp phương sai gradient theo từng mẫu và G là gradient trung bình. Đại lượng dưới đây được McCandlish và cộng sự gọi là gradient noise scale.

$$B_{\rm noise}=\frac{\operatorname{tr}(\Sigma)}{\lVert G\rVert^2}$$

Nếu tr(Σ) = 400 và ‖G‖² = 0,04 thì B_noise = 10 000. Trong mô hình đơn giản của họ, số bước cần tỉ lệ với 1 + B_noise/B, còn tổng số mẫu cần tỉ lệ với B + B_noise. Chọn B đúng bằng B_noise tốn gấp đôi số bước tối thiểu và gấp đôi số mẫu tối thiểu. Nhỏ hơn nhiều thì tiết kiệm mẫu nhưng chậm. Lớn hơn nhiều thì tốn mẫu mà số bước hầu như không giảm.

Đại lượng này đổi trong lúc huấn luyện. ‖G‖ thường nhỏ dần khi loss giảm, nên batch có ích thường lớn dần. Hãy thống nhất đơn vị: một "mẫu" là một token hay một chuỗi? Các token trong cùng tài liệu phụ thuộc nhau, nên tăng độ dài chuỗi và tăng số chuỗi không giảm nhiễu như nhau.

## Loss vọt lên lúc 3 giờ sáng
Một run dài có thể đang giảm đều rồi loss nhảy vọt. Trước khi chỉnh gì, hãy lưu batch, checkpoint gần nhất và các thống kê quanh thời điểm đó. Sau đó đi theo thứ tự rẻ trước, đắt sau.

- **Dữ liệu**: giải mã batch ngay trước cú nhảy. Tìm tài liệu lặp một ký tự hàng nghìn lần, ngôn ngữ lạ hoặc shard hỏng.
- **Gradient**: norm tăng trước hay sau loss? Tăng ở mọi tầng hay chỉ một tầng?
- **Số học**: có giá trị vô hạn, loss scale tụt, hoặc kết quả khác nhau giữa các máy?
- **Lịch**: cú nhảy có trùng cuối warmup, lúc đổi learning rate hoặc lúc nạp lại checkpoint?

Phục hồi cũng có nhiều mức. Bỏ qua một batch là rẻ nhất nhưng làm đổi dữ liệu đã thấy. Quay lại checkpoint trước cú nhảy rồi đi qua dữ liệu theo thứ tự khác là mức tiếp theo. Giảm learning rate cho cả run là thay đổi lớn nhất. Nhật ký huấn luyện OPT của Meta mô tả nhiều lần khởi động lại và hạ learning rate giữa chừng, nên đây là việc vận hành bình thường.

Gradient clipping là lưới an toàn. Nếu norm bằng 10 và ngưỡng bằng 1, toàn bộ gradient được nhân 0,1. Hướng giữ nguyên, chỉ độ dài đổi. Nếu clipping kích hoạt ở phần lớn các bước thì nó đã trở thành một phần của optimizer, và bạn nên báo tỉ lệ kích hoạt.

## So hai run cho công bằng
Đường loss theo số bước, theo số token và theo giờ máy có thể xếp hạng ngược nhau. Run batch lớn thắng theo số bước, run batch nhỏ thường thắng theo số token. Hãy chọn trục theo câu hỏi thực tế rồi giữ nguyên. Đồng thời so ở **cùng vị trí tương đối trên lịch**. Loss của run A tại 50% lịch và run B tại 100% lịch khác nhau một phần chỉ vì learning rate khác nhau.

Loss huấn luyện theo từng batch dao động mạnh. Dùng một tập giữ riêng cố định và cùng cách tính mẫu số như [LM2](lesson:lm-likelihood-eval). Khi thử nhiều lịch rồi chọn lịch tốt nhất, hãy ghi lại cả những run bị bỏ.

# lm-objective-variants
## Đoán token kế tiếp không phải bài toán duy nhất
Mô hình học đoán chữ kế tiếp từ trái sang phải. Trong trình soạn code, con trỏ lại thường nằm giữa file. Mô hình cần viết phần giữa khi đã biết cả đoạn trước lẫn đoạn sau. Nếu chỉ học từ trái sang phải, nó không có chỗ để đọc đoạn sau.

Bài này xét hai thay đổi nhỏ ở mục tiêu pretraining. **Fill-in-the-middle (FIM)** đổi thứ tự văn bản. **Multi-token prediction (MTP)** thêm mục tiêu xa hơn một bước. Cả hai giữ kiến trúc causal gần như nguyên vẹn, nên câu hỏi chính là mục tiêu mới dạy thêm điều gì và tốn gì.

## FIM: xếp lại tài liệu, giữ nguyên máy dự đoán
Cắt tài liệu tại hai điểm ngẫu nhiên thành prefix, middle, suffix. Đưa đoạn sau lên trước, dùng các token đánh dấu, rồi huấn luyện next-token như thường: `<PRE> prefix <SUF> suffix <MID> middle <EOT>`. Khi mô hình viết đến middle, cả hai đầu đã nằm trong ngữ cảnh bên trái của nó.

Vì sao làm vậy vẫn hợp lệ? Quy tắc dây chuyền cho phép khai triển xác suất chung theo bất kỳ thứ tự nào.

$$P(p,m,s)=P(p)\,P(m\mid p)\,P(s\mid p,m)=P(p)\,P(s\mid p)\,P(m\mid p,s)$$

**Ví dụ tính tay.** Tài liệu có ba bit. X₁ và X₂ là hai đồng xu cân bằng, X₃ = X₁ XOR X₂. Đọc trái sang phải, độ bất định lần lượt là 1, 1 và 0 bit. Nay coi X₂ là middle. Thứ tự mới là X₁, X₃, X₂. Khi chỉ biết X₁, X₃ vẫn là đồng xu cân bằng nên tốn 1 bit. Khi biết cả X₁ và X₃, X₂ xác định hoàn toàn nên tốn 0 bit. Tổng vẫn là 2 bit, nhưng phần khó đã chuyển chỗ. Ở thứ tự đầu, mô hình học đoán X₃ từ hai bit trước. Ở thứ tự sau, nó học suy X₂ từ hai phía. Tổng thông tin không đổi, còn **kỹ năng được luyện thì khác**.

Chi phí trực tiếp khá nhỏ: ba token đánh dấu trong tài liệu 1000 token là 0,3%. Bavarian và cộng sự báo cáo rằng trong thí nghiệm của họ, trộn FIM vào pretraining không làm giảm đáng kể khả năng sinh trái sang phải. Đó là kết quả thực nghiệm với cấu hình của họ, không suy ra được từ quy tắc dây chuyền.

## Ba lỗi hay gặp với FIM
- **Cắt giữa một từ.** Người dùng đặt con trỏ ở bất kỳ đâu. Nếu lúc huấn luyện chỉ cắt đúng ranh giới token, mô hình gặp các mảnh token lạ khi dùng thật. Vì vậy nên cắt theo ký tự rồi mới tokenize từng phần.
- **Không biết dừng.** Mô hình viết middle rồi viết luôn cả suffix. Token kết thúc middle phải được tính loss, và phép đo phải kiểm tra phần nối với suffix.
- **Chấm sai thứ.** Perplexity của tài liệu đã xếp lại và perplexity trái sang phải đo hai bài toán. Đừng so trực tiếp. Hãy chấm riêng điền giữa và sinh tiếp.

## MTP: đoán xa hơn một bước
Từ trạng thái tại vị trí t, thêm các đầu dự đoán cho token t+2, t+3 và cộng loss với trọng số nhỏ. Ý tưởng là buộc biểu diễn mang thông tin về đoạn sắp tới, thay vì chỉ đủ cho token kế tiếp.

$$\mathcal L=\mathcal L_1+\lambda\sum_{k=2}^{K}\mathcal L_k,\qquad \mathcal L_k=-\log q_k(x_{t+k}\mid h_t)$$

Có một giới hạn cần hiểu. Giả sử đoạn kế tiếp là "AB" hoặc "CD", mỗi khả năng 1/2. Đầu thứ nhất học (A: 1/2, C: 1/2). Đầu thứ hai học (B: 1/2, D: 1/2). Cả hai đều dự đoán hoàn hảo theo nghĩa của mình. Nếu lấy mẫu độc lập từ hai đầu, ta nhận "AD" và "CB" với tổng xác suất 1/2, dù chúng không bao giờ xuất hiện. Khoảng cách KL giữa phân phối thật và tích hai đầu đúng bằng thông tin tương hỗ, tức ln 2 ≈ 0,693 nat.

Có hai cách xử lý. Gloeckle và cộng sự dùng các đầu song song chủ yếu để cải thiện biểu diễn, và khi cần sinh nhanh thì coi chúng như bản nháp để đầu chính kiểm tra. DeepSeek-V3 nối các module tuần tự: module sau nhận thêm embedding của token vừa đứng trước vị trí cần đoán. Trong ví dụ, khi đã biết token đầu là A thì token sau chắc chắn là B, nên bất định của module sau bằng 0.

## Đổi thành tốc độ sinh
Dùng đầu phụ để viết nháp một token, rồi đầu chính kiểm tra trong lượt forward kế tiếp. Nếu bản nháp được chấp nhận với xác suất α, mỗi lượt sinh trung bình 1 + α token. Với α = 0,8 là 1,8 token mỗi lượt. Đây là trần trước khi trừ chi phí của đầu phụ và quản lý cache. Muốn giữ đúng phân phối của đầu chính, phải dùng quy tắc chấp nhận trong [SD7](lesson:sd-speculation), không chỉ so token giống nhau.

## Kiểm tra một mục tiêu phụ có đáng không
So với baseline cùng số token, cùng giờ máy và cùng tokenizer. Báo loss của đầu chính riêng, vì tổng loss đã đổi định nghĩa. Thử vài giá trị λ: quá nhỏ thì không tác dụng, quá lớn thì tranh sức chứa của đầu chính. Cuối cùng, tách hai lợi ích. Chất lượng tăng khi **bỏ** đầu phụ lúc suy luận là lợi ích về biểu diễn. Tốc độ tăng khi **giữ** đầu phụ là lợi ích về giải mã. Một mục tiêu có thể đạt một trong hai mà không đạt cái còn lại.

# pe-context-extension
## Mô hình học ở 1000 token, bạn muốn dùng ở 4000
[PE2](lesson:pe-rotary) cho thấy RoPE quay từng cặp tọa độ một góc tỉ lệ với vị trí. Công thức tính được cho mọi vị trí, nên chạy 4000 token không báo lỗi. Vậy vì sao chất lượng thường sụp?

Hãy nghĩ mỗi cặp tọa độ như một kim đồng hồ. Kim nhanh quay hết vòng sau vài token và cho biết khoảng cách gần. Kim chậm cần hàng nghìn token mới hết một vòng và cho biết khoảng cách xa. Khi huấn luyện ở 1000 token, kim chậm nhất mới đi được một đoạn cung. Đến token 4000 nó chỉ vào những góc mô hình **chưa từng thấy**.

**Tính với D = 8 và base 10000.** Bốn cặp có tần số 1; 0,1; 0,01; 0,001 radian mỗi token. Bước sóng, tức số token để quay hết vòng, lần lượt khoảng 6,3; 63; 628; 6283. Với độ dài huấn luyện 1000, ba kim đầu đã quay hết ít nhất một vòng nên gặp mọi góc. Kim thứ tư mới đi đến 1 radian. Ở 4000 token nó tới 4 radian.

## Cách 1: Position Interpolation, nén thước đo
Chia mọi vị trí cho s = 4. Token 4000 mang góc của token 1000 cũ, nên không kim nào ra ngoài vùng đã học. Đó là ý tưởng của Chen và cộng sự.

Cái giá là các kim nhanh cũng chậm lại 4 lần. Trước đây hai token cạnh nhau lệch 1 radian ở kim nhanh nhất, nay chỉ lệch 0,25 radian. Mô hình quen phân biệt "ngay trước" và "trước hai chữ" bằng các góc lớn, nay phải học lại với góc nhỏ. Vì vậy phương pháp này thường đi kèm một đoạn fine-tuning ngắn.

## Cách 2: đổi base, chỉ làm chậm kim chậm
Ta muốn kim chậm nhất chậm đúng s lần và kim nhanh nhất giữ nguyên. Đổi base b thành b′ như sau sẽ đạt đúng cả hai đầu.

$$b'=b\cdot s^{D/(D-2)},\qquad \theta'_j=\theta_j\cdot s^{-2j/(D-2)},\quad j=0,\dots,\tfrac D2-1$$

Với j = 0, hệ số là 1. Với j = 3 và D = 8, hệ số là 4^(−6/6) = 1/4. Hai kim giữa nhận hệ số 0,630 và 0,397. Cách này thường được gọi là NTK-aware scaling. Kim nhanh giữ được độ phân giải gần, nhưng một số kim giữa vẫn có thể vượt một chút khỏi vùng góc đã thấy.

## Cách 3: YaRN, quyết định theo số vòng đã quay
YaRN hỏi trực tiếp: trong độ dài huấn luyện L, kim này quay được bao nhiêu vòng? Đặt r = L/bước sóng. Kim có r lớn đã gặp mọi góc nhiều lần, giữ nguyên. Kim có r dưới 1 chưa hết một vòng, nén đủ s lần. Ở giữa thì pha trộn tuyến tính.

$$\gamma=\operatorname{clip}\!\left(\frac{r-\alpha}{\beta-\alpha},0,1\right),\qquad \frac{\theta'}{\theta}=\frac{1-\gamma}{s}+\gamma$$

Với α = 1, β = 32, L = 1000, s = 4, bốn kim có r ≈ 159; 15,9; 1,59; 0,159. Hệ số tương ứng là 1; 0,611; 0,264; 0,25. So với cách 2, kim thứ ba bị nén gần đủ vì nó mới quay chưa tới hai vòng.

YaRN còn chỉnh độ nhọn của attention. Khi có nhiều token hơn trong ngữ cảnh, softmax chia khối lượng cho nhiều vị trí hơn và loãng đi. Bài báo đề xuất nhân cos và sin với 0,1·ln(s) + 1, tức khoảng 1,139 khi s = 4. Vì cả query và key cùng được nhân, dot product tăng theo bình phương số này. Đây là công thức khớp thực nghiệm của tác giả.

## Đổi tần số nghĩa là đổi mô hình
Key trong KV cache đã được quay theo tần số cũ. Nếu đổi hệ số giữa chừng, query mới và key cũ dùng hai thước đo khác nhau và quan hệ khoảng cách sai. Phải tính lại K từ token gốc hoặc cố định hệ số từ đầu request. Các biến thể "dynamic" đổi s theo độ dài hiện tại cần quy tắc rõ ở đúng điểm này. [KV3](lesson:kv-validity) có danh sách điều kiện để cache còn hợp lệ.

Khi lưu checkpoint, hãy lưu base, D, s, α, β, độ dài gốc và hệ số attention. Nạp thiếu một trường có thể không gây lỗi mà chỉ làm chất lượng giảm từ từ khi văn bản dài ra, rất khó tìm.

## Dài hơn có thật là dùng được dài hơn?
- **Tìm lại một câu được giấu** trong văn bản dài là phép thử dễ. Đạt điểm cao chỉ cho thấy mô hình truy cập được vị trí xa.
- **Ghép nhiều chi tiết cách xa nhau** khó hơn và gần với nhu cầu thật hơn.
- **Độ dài cũ không được kém đi.** Hãy chạy lại bộ đánh giá ngắn, vì cách 1 làm mờ khoảng cách gần.
- **Vị trí của thông tin** cần được xoay vòng ở đầu, giữa và cuối. Trung bình có thể che một vùng giữa rất yếu.

Mở rộng RoPE chỉ sửa thước đo vị trí. Nó không dạy mô hình thói quen dùng thông tin xa. Muốn vậy cần dữ liệu có phụ thuộc xa thật, chủ đề của [MT4](lesson:mt-long-context).

Một phép kiểm rẻ nên làm trước mọi benchmark: lấy một văn bản ngắn, chấm loss bằng cấu hình gốc và cấu hình đã mở rộng. Nếu loss ở độ dài cũ đã tăng rõ, vấn đề nằm ở thước đo gần, và chưa cần chạy tới 4000 token.

# po-loss-map
## Bốn tên gọi, cùng một núm vặn
Bạn có các cặp câu trả lời, mỗi cặp có một câu được thích hơn. DPO, IPO, SimPO và KTO đều có thể dùng cho dữ liệu kiểu này hoặc gần như vậy. Chọn thế nào? Thay vì nhớ bốn công thức, hãy nhìn chung một đại lượng: **độ chênh điểm h giữa câu thắng và câu thua**. Mỗi loss chỉ quyết định đẩy h mạnh đến đâu, và dừng ở đâu.

Với DPO, KTO và IPO, điểm của một câu là log-ratio so với mô hình tham chiếu. Với SimPO, điểm là log-probability trung bình trên token và không có tham chiếu. Khác biệt này quan trọng ngang với hình dạng của loss.

## So lực đẩy tại cùng một điểm
$$\frac{dL_{\rm DPO}}{dh}=-\beta\,\sigma(-\beta h),\qquad \frac{dL_{\rm IPO}}{dh}=2\left(h-\frac1{2\tau}\right)$$

Lấy β = 1 và τ = 1. Khi h = 0, DPO đẩy với lực 0,5 và IPO đẩy với lực 1. Khi h = 3, DPO vẫn đẩy tiếp nhưng rất nhẹ, khoảng 0,047. IPO lúc này **kéo ngược lại** với lực 5, vì mục tiêu của nó chỉ là h = 0,5.

Hình dung hai huấn luyện viên. Người thứ nhất luôn nói "nữa đi", mỗi lần một nhỏ hơn. Người thứ hai nói "đủ rồi" và kéo bạn về vạch. Nếu mọi cặp đều nhất quán, người thứ nhất có thể đẩy độ chênh lên mãi. Đó là hiện tượng tự tin thái quá mà IPO được thiết kế để tránh.

## Khi 20% nhãn ngược nhau
Giả sử cùng một cặp được hỏi nhiều người và 80% chọn A. Lấy trung bình loss theo hai chiều nhãn rồi giải điểm cân bằng.

- **DPO**: h* = ln(0,8/0,2)/β ≈ 1,386. Nhãn mâu thuẫn tự tạo điểm dừng, và σ(βh*) đúng bằng 0,8.
- **IPO**: h* = (2×0,8 − 1)/(2τ) = 0,3. Điểm dừng tỉ lệ với mức đồng thuận.

Điều này cho thấy DPO không phải lúc nào cũng chạy ra vô hạn. Nó chạy khi mỗi cặp chỉ có một nhãn, tức mỗi lựa chọn trông như chắc chắn 100%, đúng tình huống của phần lớn bộ dữ liệu. [DP4](lesson:dpo-coverage) phân tích trường hợp nhãn tách được hoàn toàn.

## SimPO và ORPO: bỏ mô hình tham chiếu
Không cần chạy mô hình tham chiếu tiết kiệm bộ nhớ và một lượt forward. Đổi lại, không còn hạng tử nào nhắc policy ở gần điểm xuất phát. SimPO dùng log-probability trung bình trên token cộng một biên γ. ORPO đi hướng khác: giữ loss SFT trên câu thắng và cộng một hạng tử so odds.

$$L_{\rm ORPO}=L_{\rm SFT}(y_w)-\lambda\log\sigma\!\left(\log\frac{P_w}{1-P_w}-\log\frac{P_l}{1-P_l}\right)$$

Ở đây P là xác suất trung bình nhân trên token của cả câu. Nếu P_w = 0,5 và P_l = 0,2, odds là 1 và 0,25. Hiệu log-odds bằng ln 4, nên hạng tử so sánh là −ln 0,8 ≈ 0,223. Phần SFT đóng vai trò cái neo, giữ câu thắng có xác suất đủ cao.

## Một cái bẫy chung: thắng mà cả hai cùng giảm
Mọi loss ở đây chỉ nhìn **hiệu**. Giả sử log-probability câu thắng giảm từ −10 xuống −12, còn câu thua giảm từ −11 xuống −18. Độ chênh tăng từ 1 lên 6 và loss giảm đẹp. Nhưng câu thắng giờ khó sinh hơn trước khoảng 7,4 lần. Khối lượng xác suất đã chảy sang câu thứ ba không có trong dữ liệu, tốt hay xấu ta không biết.

Hiện tượng này được Razin và cộng sự gọi là likelihood displacement. Vì vậy hãy luôn vẽ riêng log-probability của câu thắng và câu thua, không chỉ vẽ độ chênh. Nếu câu thắng tụt mạnh, có thể thêm một hạng tử SFT, giảm learning rate hoặc xem lại các cặp quá giống nhau.

## Bảng chọn theo dữ liệu
- **Có cặp cùng prompt, nhãn khá sạch, đủ bộ nhớ cho tham chiếu**: bắt đầu với DPO. Đây là baseline có nhiều kết quả đối chiếu nhất.
- **Nhãn gần như xác định, mô hình nhanh chóng quá tự tin**: thử IPO, hoặc DPO với label smoothing và dừng sớm.
- **Chỉ có nút thích/không thích rời rạc, không thành cặp**: KTO. Đừng tự ghép cặp ngẫu nhiên từ các prompt khác nhau.
- **Không đủ bộ nhớ cho tham chiếu, độ dài câu lệch nhau nhiều**: SimPO, kèm theo dõi độ trôi khỏi mô hình gốc.
- **Muốn gộp SFT và preference trong một giai đoạn**: ORPO.

## So sánh công bằng
Mỗi loss có siêu tham số riêng và đơn vị riêng: β của DPO, τ của IPO và γ của SimPO không cùng thang. Dùng giá trị mặc định cho tất cả rồi kết luận là so các mặc định với nhau. Hãy cho mỗi phương pháp cùng số lần thử và chọn trên cùng tập phát triển. Sau đó báo trên tập giữ riêng: tỉ lệ thắng, độ dài câu, KL tới mô hình gốc và khả năng ở các tác vụ không có trong dữ liệu sở thích. Nếu một phương pháp thắng nhưng câu dài hơn 40%, hãy tách phần do độ dài trước khi kết luận.

Cuối cùng, ghi lại vì sao bạn chọn loss đó trước khi thấy kết quả. Lý do nên là một đặc điểm của dữ liệu, chẳng hạn "20% cặp có nhãn trái ngược", vì đặc điểm ấy kiểm tra lại được.

# po-online-iterative
## Dữ liệu cũ dạy sửa lỗi cũ
Bạn huấn luyện DPO trên các cặp do mô hình tháng trước sinh ra. Sau vài trăm bước, mô hình không còn mắc những lỗi trong dữ liệu nữa. Nó có kiểu lỗi mới, chẳng hạn trả lời dài dòng, và không cặp nào nhắc tới kiểu đó. Thêm epoch trên dữ liệu cũ chỉ làm nó chắc chắn hơn về những điều đã biết.

Vòng lặp trực tuyến sửa điều này: để **mô hình hiện tại** sinh các câu, nhờ người hoặc judge chọn, cập nhật, rồi lặp lại. Ý tưởng giống [OPD](lesson:opd): phản hồi phải nằm ở nơi mô hình đang thật sự đi tới.

## Cặp nào mang thông tin?
Gọi p là xác suất mô hình sinh một câu đạt. Rút hai câu độc lập. Cặp chỉ có ích khi một câu đạt và một câu không.

$$P(\text{cặp có ích})=2p(1-p)$$

Khi p = 0,5, một nửa số cặp có ích. Khi p = 0,95 chỉ còn 9,5%, và khi p = 0,02 chỉ 3,9%. Prompt quá dễ hoặc quá khó gần như không dạy gì. Rút nhiều câu hơn giúp phần nào. Với p = 0,95 và N = 8, xác suất nhóm có ít nhất một câu hỏng và một câu đạt là 1 − 0,95⁸ − 0,05⁸ ≈ 0,337. Cái giá là phải sinh gấp bốn. Đây là cùng một phép tính với [nhóm GRPO](lesson:gr-group-design), nên vòng lặp trực tuyến cũng cần chọn prompt vừa sức.

## Vòng lặp khuếch đại điều judge tin
Xét một vòng rất đơn giản: rút hai câu, judge chọn một, rồi huấn luyện mô hình bắt chước hoàn hảo câu được chọn. Nếu judge đúng với xác suất a khi hai câu khác nhau, tỉ lệ câu đạt sau vòng đó là như sau.

$$p'=p^2+2p(1-p)\,a$$

- Judge hoàn hảo, a = 1: 0,2 → 0,36 → 0,590 → 0,832 → 0,972. Bốn vòng là đủ.
- Judge tung đồng xu, a = 0,5: p′ = p. Không có gì thay đổi, dù tốn bao nhiêu vòng.
- Judge hơi thiên lệch, a = 0,4: 0,2 → 0,168. **Vòng lặp làm mô hình tệ đi**, và tệ dần sau mỗi vòng.

Cùng cơ chế cho cải thiện nhanh cũng cho suy thoái nhanh. Nếu judge thích câu dài, độ dài tăng ở mỗi vòng. Với dữ liệu cố định, thiên lệch chỉ tác động một lần. Với vòng lặp, nó được nhân lên. Vì vậy cần một tập kiểm định nhỏ do người chấm, đo lại **độ chính xác của judge trên câu mới** sau mỗi vòng. Judge từng tốt trên câu của mô hình cũ có thể kém trên câu của mô hình mới.

## Tham chiếu đứng yên hay đi theo?
Trong mỗi vòng, mô hình tham chiếu có thể là mô hình gốc hoặc mô hình của vòng trước. Hãy xét bài toán lý tưởng có reward r và phạt KL hệ số β. Nghiệm của một vòng là tham chiếu nhân với exp(r/β). Nếu tham chiếu luôn là mô hình gốc π₀, giải lại bao nhiêu lần cũng ra cùng một nghiệm. Nếu tham chiếu được cập nhật sau mỗi vòng, các hệ số nhân dồn.

$$\pi_T(y)\propto \pi_0(y)\exp\!\left(\frac{T\,r(y)}{\beta}\right)$$

Sau T vòng, ta nhận nghiệm của bài toán gốc với hệ số phạt β/T. Mười vòng với β = 1 tương đương một lần tối ưu với β = 0,1. Mỗi vòng trông rất thận trọng, nhưng tổng quãng đường không hề thận trọng. Vì vậy hãy báo KL tới **mô hình gốc**, không chỉ KL của từng vòng.

## Trộn cũ và mới
Bỏ hết dữ liệu cũ khiến mô hình có thể quên các lỗi đã sửa. Giữ hết khiến dữ liệu mới bị loãng. Một cách thường dùng là cửa sổ trượt gồm vài vòng gần nhất cộng một phần cố định các cặp do người chấm. Mỗi cặp nên lưu checkpoint đã sinh, phiên bản judge, prompt và thời điểm. Thiếu các trường này, bạn không thể phân biệt mô hình tốt lên với judge thay đổi.

Nếu cùng một mô hình vừa sinh vừa tự chấm, như trong Self-Rewarding Language Models, sai lầm của người sinh và người chấm có thể trùng nhau. Câu sai mà mô hình tin là đúng sẽ được chính nó thưởng. Cần một nguồn đánh giá độc lập để phát hiện.

## Khi nào nên dừng
Dừng khi tập kiểm định do người chấm không tăng trong hai vòng liên tiếp, khi độ chính xác của judge trên câu mới xuống dưới ngưỡng đã định, hoặc khi KL tới mô hình gốc vượt ngân sách. Điểm do judge chấm tăng không phải lý do để tiếp tục, vì judge chính là thứ đang được tối ưu. So với một lần DPO trên cùng tổng số nhãn và cùng tổng chi phí sinh mới cho biết vòng lặp có đáng không.

Một cách trình bày gọn: vẽ ba đường theo vòng gồm điểm judge, điểm người chấm và KL tới mô hình gốc. Khi đường thứ nhất tiếp tục đi lên còn đường thứ hai nằm ngang, vòng lặp đã chuyển từ học điều bạn muốn sang học thói quen của judge.

# paper-skew-kl
## Một phép sửa nhỏ cho mẫu số bằng 0
Teacher p cho rằng một token có xác suất 0,3. Student q gần như chưa bao giờ nghĩ tới token đó. Forward KL tính log(p/q) và cho một số rất lớn, có khi vô hạn. [IT5](lesson:it-divergences) đã gặp cách chữa: so p với một hỗn hợp có chứa chính p. DistiLLM (Ko và cộng sự, 2024) dùng ý tưởng này làm loss chưng cất và gọi là **skew KL**.

$$\mathrm{SKL}_\alpha(p,q)=D_{\rm KL}\big(p\,\Vert\,\alpha p+(1-\alpha)q\big)$$

Mẫu số bây giờ là m = αp + (1−α)q, luôn ít nhất bằng αp. Vì vậy tỉ số p/m không vượt 1/α và loss không vượt −ln α. Với α = 0,1, cận là khoảng 2,303 nat. Khi α = 0 ta trở lại forward KL. Phiên bản đảo chiều, skew reverse KL, đổi vai hai phân phối: so q với αq + (1−α)p.

## Tính tay một ví dụ
Lấy p = (0,8; 0,2), q = (0,2; 0,8), α = 0,1. Hỗn hợp là m = (0,26; 0,74), gần với student.

- Số hạng đầu: 0,8 × ln(0,8/0,26) ≈ 0,899.
- Số hạng sau: 0,2 × ln(0,2/0,74) ≈ −0,262.
- Tổng: SKL ≈ 0,637 nat, so với forward KL ≈ 0,832 nat.

Nếu hai phân phối tách hẳn, p = (1; 0) và q = (0; 1), forward KL vô hạn còn SKL = ln 10 ≈ 2,303. So với Jensen–Shannon, SKL chỉ giữ một trong hai vế và không nhân trọng số λ. Khi đọc số liệu, đừng so giá trị SKL ở hai mức α khác nhau: thang đo đã đổi.

## Gradient nói gì với student?
Giữ tiền tố và teacher cố định, đặt q = softmax(z). Đặt gᵢ = −(1−α)pᵢ/mᵢ là đạo hàm theo qᵢ. Qua softmax ta được biểu thức sau.

$$\frac{\partial\,\mathrm{SKL}_\alpha}{\partial z_j}=q_j\left(g_j-\sum_i q_i g_i\right)$$

Trong ví dụ, g₁ ≈ −2,769 và g₂ ≈ −0,243. Trung bình theo q là −0,748. Đạo hàm theo logit đầu là 0,2 × (−2,769 + 0,748) ≈ −0,404. Forward KL cho q₁ − p₁ = −0,6. Cùng hướng nhưng nhẹ hơn.

Độ lớn của gᵢ không vượt (1−α)/α = 9, nên không token nào tạo ra gradient bùng nổ. Đó là mặt lợi. Mặt còn lại nằm ở thừa số q_j đứng ngoài. Khi student gán q_j gần 0 cho một token teacher thích, đạo hàm cũng tiến về 0. Forward KL ở đúng tình huống này vẫn kéo với lực p_j. **Chặn được bùng nổ đổi lấy tín hiệu yếu ở chỗ student bỏ quên nhiều nhất.** Tăng α giúp loss mềm hơn và đồng thời làm vùng mất tín hiệu rộng hơn.

## Vì sao điều này giúp khi ước lượng bằng mẫu?
Nếu ước lượng loss bằng mẫu rút từ m, trọng số p/m không vượt 1/α. Phương sai của trọng số vì vậy hữu hạn và có cận biết trước. Với tỉ số p/q thì không có bảo đảm nào: một mẫu hiếm có thể quyết định cả batch. Khi có đủ phân phối trên từ vựng tại mỗi tiền tố, ta cộng chính xác và không cần lập luận này cho token. Nó vẫn có ý nghĩa cho phần tiền tố được lấy mẫu.

## Phần thứ hai của DistiLLM: dùng lại câu cũ của student
Chưng cất on-policy phải liên tục sinh câu từ student, khá tốn. DistiLLM đề xuất dùng lại các câu student đã sinh ở những bước trước, với tỉ lệ thay đổi theo diễn biến huấn luyện. Câu cũ đến từ một student cũ, nên phân phối tiền tố đã lệch so với hiện tại.

Đó là một đánh đổi quen thuộc. Loss tại từng tiền tố vẫn đúng, vì teacher và student hiện tại cùng chấm lại tiền tố đó. Thứ thay đổi là **trọng số giữa các tiền tố**. Mẫu càng cũ, mô hình càng luyện ở nơi nó không còn đi tới. [OD2](lesson:od-state-coverage) giải thích khi nào độ lệch này đáng lo. Để kiểm tra, hãy báo tuổi của mẫu theo số bước cập nhật và chất lượng theo từng mức tuổi.

## Đọc bài báo bằng bốn câu hỏi
- **Hai thay đổi có được tách không?** Bài đề xuất cả loss mới lẫn cách dùng lại dữ liệu. Cần bảng có đủ bốn tổ hợp để biết phần nào đóng góp bao nhiêu, theo cách của [CS1](lesson:cs-ablation-design).
- **Baseline có được chỉnh công bằng không?** Forward KL với learning rate thấp hơn hoặc có gradient clipping cũng tránh được bùng nổ.
- **Tốc độ tính theo gì?** Ít lần sinh hơn làm giảm giờ máy. Hãy tìm biểu đồ chất lượng theo giờ máy bên cạnh biểu đồ theo số bước.
- **Quy mô nào?** Kết quả trên một cặp teacher–student cụ thể chưa cho biết điều gì về vài trăm tỉ tham số hoặc về tác vụ suy luận dài.

Nối với phần còn lại của khóa học: [KD6](lesson:paper-kl-free-opd) thay hẳn KL bằng tín hiệu nhị phân, còn bài này giữ KL và sửa mẫu số. Cả hai cùng đáp lại một quan sát: vài token có tỉ số cực lớn có thể chi phối toàn bộ gradient.

Nếu muốn thử nhanh, hãy ghi lại q_j nhỏ nhất trong số các token mà teacher cho ít nhất 5%. Con số này cho biết student có đang ở vùng mà skew KL gần như im lặng hay không.

# cs-report-reconstruction
## Đọc báo cáo kỹ thuật như dựng lại hiện trường
Một báo cáo 60 trang kể kết quả rất chi tiết và đôi khi lướt qua đúng điều bạn cần: teacher là checkpoint nào, dữ liệu trộn ra sao, một bước gồm bao nhiêu token. Bài này luyện một kỹ năng cụ thể: **từ những gì được viết, dựng lại pipeline, rồi chỉ ra chính xác chỗ nào còn trống**.

[CS2](lesson:cs-benchmark-evidence) dạy đọc bảng điểm. Ở đây ta đọc phần còn lại, bằng phép tính của học sinh phổ thông và một thói quen ghi chép kỷ luật.

## Ba cột: viết rõ, suy ra, chưa biết
Kẻ bảng ba cột trước khi đọc. Cột một chép nguyên thông tin có trang hoặc mục. Cột hai ghi điều bạn suy ra, kèm phép suy. Cột ba ghi câu hỏi báo cáo không trả lời.

Lỗi phổ biến nhất là để thông tin trôi từ cột ba sang cột một sau vài ngày. Ví dụ báo cáo viết "chúng tôi dùng các teacher chuyên biệt". Bạn nhớ thành "teacher toán được huấn luyện bằng RL". Câu thứ hai có thể đúng, nhưng nó thuộc cột hai và cần một dấu hiệu chống lưng. Khi viết lại cho người khác, giữ nguyên nhãn cột.

## Vẽ đồ thị phụ thuộc
Mỗi checkpoint là một nút. Mỗi giai đoạn là một cạnh, ghi đầu vào, dữ liệu, loss, ngân sách. Vẽ xong, hãy đi ngược từ mô hình cuối. Nút nào không có đường tới gốc là chỗ báo cáo còn thiếu.

Đồ thị cũng cho biết ablation nào có nghĩa. Nếu hai mô hình trong bảng khác nhau ở ba cạnh, chênh lệch điểm là tác động gộp của ba thay đổi. Tìm cặp nút chỉ khác **một** cạnh. Nếu không có cặp như vậy, báo cáo không tách được đóng góp của thành phần đó, dù phần thảo luận nói gì.

## Kiểm tra bằng số học
Các con số trong báo cáo phải khớp với nhau. Ba phép kiểm sau chỉ mất vài phút.

**Đếm token.** Báo cáo ghi mỗi GPU xử lý 4096 token một bước, 8 GPU, 1000 bước, tổng 30 triệu token. Tối đa là 4096 × 8 × 1000 = 32,8 triệu, nên 30 triệu nghĩa là 91,6% số ô chứa token thật, hợp lý. Nếu báo cáo ghi 40 triệu thì không khớp. Có thể còn gradient accumulation chưa nói, hoặc "token" được đếm theo cách khác.

**Thông lượng.** "10 tỉ token rollout trong 5 ngày trên 256 GPU" cho mỗi GPU khoảng 90 token mỗi giây.

$$\frac{10^{10}}{5\times 86400\times 256}\approx 90{,}4\ \text{token/giây/GPU}$$

So với tốc độ sinh bạn biết của mô hình cỡ đó. Nếu thấp hơn nhiều, phần lớn thời gian có thể dành cho việc khác như huấn luyện, chờ hoặc gọi công cụ. Đó là một gợi ý, chưa phải kết luận.

**Điểm có thể xảy ra.** Trên 30 bài toán chạy một lần, điểm chỉ có thể là bội của 3,33%. Con số 71,4% không thể xuất hiện. Nếu lấy trung bình 64 lần chạy, có 1920 lượt chấm và 1371/1920 ≈ 71,4% là hợp lý. Vậy là bạn vừa suy ra điểm này đến từ nhiều lần chạy, dù chú thích bảng quên ghi.

## Giữ ít nhất hai cách giải thích
Mô hình mới hơn mô hình cũ 6 điểm toán, và giữa chúng có thêm một giai đoạn chưng cất. Cách giải thích thứ nhất: chưng cất chuyển năng lực. Cách thứ hai: giai đoạn đó chứa thêm nhiều bài toán, và SFT trên cùng dữ liệu cũng đạt như vậy. Cách thứ ba: ngân sách suy luận lúc đánh giá dài hơn.

Với mỗi cách, viết ra **một quan sát sẽ khác đi** nếu nó đúng. Cách hai dự đoán baseline SFT cùng dữ liệu cũng tăng gần 6 điểm. Cách ba dự đoán độ dài câu trả lời tăng. Sau đó quay lại báo cáo tìm đúng những quan sát ấy. Nếu không có, chúng chính là thí nghiệm bạn nên làm.

## Thông tin thiếu có làm đổi kết luận không?
Không phải chỗ trống nào cũng đáng lo. Hãy thử thay giá trị thấp nhất và cao nhất hợp lý vào chỗ trống. Nếu chi phí teacher chưa rõ và nằm đâu đó giữa 5% và 60% tổng ngân sách, kết luận "rẻ hơn RL 40%" đứng vững ở đầu này và sụp ở đầu kia. Đó là chỗ trống phải hỏi tác giả. Nếu hệ số weight decay chưa rõ và mọi giá trị hợp lý đều không đổi câu chuyện, chỉ cần ghi lại.

## Sản phẩm sau khi đọc
Một trang gồm: đồ thị phụ thuộc, bảng ba cột, ba phép kiểm số học, hai cách giải thích cạnh tranh và một thí nghiệm nhỏ nhất có thể phân biệt chúng. Trang này hữu ích hơn mười trang tóm tắt, vì người khác có thể chỉ vào một ô và nói "chỗ này tôi biết". Ghi phiên bản của báo cáo. Nhiều báo cáo sửa số liệu ở bản sau, và một câu trích không ghi phiên bản có thể không còn tìm thấy.

# ne-stage-selection
## Bài học từ một dây chuyền nhiều công đoạn
Một mô hình học lần lượt: toán, rồi code, rồi làm theo chỉ dẫn. Mỗi công đoạn nâng một kỹ năng và thường bào mòn các kỹ năng trước. [Chương 8](lesson:nemotron) kể cách Nemotron-Cascade 2 dùng chính các checkpoint trung gian làm teacher. Ở đây ta tách riêng câu hỏi ra quyết định: **giữ checkpoint nào, dừng mỗi công đoạn khi nào, và phục hồi có đáng tiền không?**

Các con số dưới đây là ví dụ tự đặt để tính tay, không phải số liệu của báo cáo.

- Ban đầu: toán 60, code 50, chỉ dẫn 55.
- Sau công đoạn toán: 75, 52, 54.
- Sau công đoạn code: 70, 68, 50.
- Sau công đoạn chỉ dẫn: 66, 64, 72.

## Đo quên bằng đỉnh, không bằng điểm đầu
Nếu so mô hình cuối với ban đầu, cả ba kỹ năng đều tăng và mọi thứ trông ổn. Nhưng toán từng đạt 75, nay còn 66. Độ quên của một kỹ năng là điểm cao nhất từng đạt trừ điểm hiện tại.

$$F_k=\max_{t\leq T} S_{t,k}-S_{T,k}$$

Toán quên 9 điểm, code quên 4 điểm, chỉ dẫn quên 0. Trung bình điểm cuối là 67,3. Nếu có thể ghép đỉnh của từng kỹ năng, ta được (75 + 68 + 72)/3 ≈ 71,7. Khoảng cách 4,3 điểm là **phần tối đa** mà một bước phục hồi từ các checkpoint này có thể hướng tới, nếu student không vượt teacher.

Đỉnh được chọn từ nhiều lần đo có nhiễu nên thường cao hơn thực tế. Nếu bạn chấm 20 checkpoint rồi lấy cao nhất, hãy chấm lại checkpoint đó trên tập mới trước khi gọi khoảng cách kia là "quên". [SY2](lesson:sy-selection-validity) giải thích hiện tượng này.

## Chọn teacher theo từng kỹ năng
Checkpoint có trung bình cao nhất là checkpoint cuối, nhưng nó không phải teacher toán tốt nhất. Hãy đọc theo cột: teacher toán lấy sau công đoạn toán, teacher code lấy sau công đoạn code. Cần đo teacher **trên đúng kiểu tiền tố mà student sẽ đưa cho nó**. Một teacher giỏi giải bài từ đầu chưa chắc đánh giá tốt một lời giải dở dang do student viết.

Các checkpoint cùng dây chuyền có lợi thế thực tế: cùng tokenizer, cùng kiến trúc, và phân phối khá gần student nên tín hiệu ít cực đoan. Mặt trái là chúng có chung điểm mù. Nếu cả dây chuyền chưa bao giờ biết hình học, không checkpoint nào dạy được phần đó.

## Dừng một công đoạn khi nào?
Giả sử sau n đơn vị huấn luyện code, code tăng 20(1 − e^(−n/50)) điểm còn toán giảm đều 0,06n điểm. Lợi ích biên giảm dần, thiệt hại biên giữ nguyên. Dừng khi hai bên bằng nhau.

$$0{,}4\,e^{-n/50}=0{,}06\ \Rightarrow\ n=50\ln\frac{0{,}4}{0{,}06}\approx 95$$

Tại đó code tăng 17,0 điểm, toán mất 5,7 điểm, lãi ròng 11,3. Bây giờ giả sử cuối dây chuyền có bước chưng cất lấy lại được 80% phần toán đã mất. Thiệt hại thật chỉ còn 0,012n, và điểm dừng dời tới n ≈ 175. Code tăng 19,4 điểm, toán mất ròng 2,1 điểm, lãi 17,3 trước khi trừ chi phí phục hồi.

Đây là điểm quan trọng nhất của bài. **Biết trước sẽ có bước phục hồi làm thay đổi cách bạn huấn luyện các bước trước đó.** Bạn có thể đẩy mỗi chuyên môn đi xa hơn, miễn là giữ lại checkpoint để kéo về. Ngược lại, nếu phục hồi kém hơn dự tính, bạn đã trả giá quên lớn hơn. Tỉ lệ 80% phải được đo bằng một lần chạy thử nhỏ, không phải hy vọng.

## Thứ tự công đoạn cũng là một lựa chọn
Kỹ năng học trước chịu nhiều công đoạn bào mòn hơn. Vì vậy có lý do để đặt kỹ năng khó phục hồi hoặc quan trọng nhất ở gần cuối. Nhưng cũng có lý do ngược lại: kỹ năng nền giúp học kỹ năng sau. Với ba công đoạn có 6 thứ tự, thử hết ở quy mô nhỏ là khả thi. Với sáu công đoạn có 720 thứ tự, bạn phải dùng giả thuyết. Hãy ghi lại thứ tự đã thử, đừng viết rằng thứ tự hiện tại là "tối ưu" khi nó là thứ tự duy nhất từng chạy.

## Tính tiền cho đủ
Chi phí của bước phục hồi gồm: lưu checkpoint, chạy teacher trên các tiền tố của student, sinh rollout của student, đánh giá, và những lần thử hỏng. Checkpoint đã có sẵn nên chi phí huấn luyện teacher bằng 0 **đối với quyết định này**, nhưng không bằng 0 nếu bạn so toàn dây chuyền với một phương án khác. [NE1](lesson:ne-efficiency) phân biệt hai cách tính.

Các phương án cần đặt cạnh nhau với cùng ngân sách: phục hồi bằng chưng cất, trộn lại một phần dữ liệu cũ ngay trong từng công đoạn, lấy trung bình trọng số các checkpoint, hoặc huấn luyện đồng thời mọi kỹ năng. Nếu báo cáo chỉ so "có phục hồi" với "không làm gì", bạn mới biết phục hồi tốt hơn không làm gì. Bảng kết quả nên có cả ba cột kỹ năng, không chỉ trung bình, vì trung bình có thể tăng trong khi toán tiếp tục giảm.

# ds-weight-sync
## Người học vừa đổi ý, người làm bài vẫn chưa biết
Trong RL và OPD cho mô hình lớn, trainer và máy sinh câu trả lời thường là hai cụm GPU khác nhau. Sau mỗi lần cập nhật, trọng số mới phải được chuyển sang cụm sinh. Nếu chuyển chậm, cụm sinh ngồi chờ. Nếu không chờ, nó sinh bằng mô hình cũ. Bài này tính cả hai cái giá đó.

[DS2](lesson:ds-recovery) lo việc phục hồi khi máy hỏng. Ở đây mọi máy đều chạy tốt, và vấn đề chỉ là **phiên bản nào đang ở đâu**.

## Chuyển bao nhiêu byte, mất bao lâu?
Mô hình 70 tỉ tham số, mỗi tham số 2 byte, nặng 140 GB. Qua đường truyền tổng 50 GB/s mất 2,8 giây. Qua mạng 10 Gbit/s, tức 1,25 GB/s, mất 112 giây. Đây là thời gian tối thiểu, chưa tính đóng gói và chờ.

Nếu một bước huấn luyện mất 30 giây và cụm sinh dừng hẳn trong lúc nhận, mạng nhanh làm mất khoảng 8,5% thời gian, còn mạng chậm biến việc chuyển trọng số thành phần chiếm nhiều thời gian nhất. Huấn luyện LoRA đổi hẳn phép tính. Với rank 16 trên một ma trận 4096 × 4096, hai ma trận nhỏ chỉ nặng 256 KiB ở 2 byte mỗi phần tử, so với 32 MiB cho ma trận đầy đủ, nhỏ hơn 128 lần.

## Một nguồn, mười sáu người nhận
Gửi lần lượt từ một nguồn tới 16 máy mất 16 × 2,8 ≈ 45 giây. Nếu mỗi máy nhận xong lại chuyển tiếp, số máy có bản mới tăng gấp đôi sau mỗi vòng. Từ 1 nguồn tới đủ 17 bản cần 5 vòng, khoảng 14 giây. Tốt hơn nữa là chia mô hình thành M mảnh và chuyển dây chuyền: máy vừa nhận mảnh 2 vừa chuyển mảnh 1.

$$T_{\rm pipeline}\approx \frac{M+n-1}{M}\cdot\frac{S}{B},\qquad \frac{100+16-1}{100}\times 2{,}8\approx 3{,}2\ \text{giây}$$

Với 100 mảnh và 16 máy, thời gian gần bằng gửi cho một máy. Công thức giả định mỗi máy nhận và gửi đồng thời ở tốc độ đầy đủ. Nhiều máy chung một đường lên thì giả định này hỏng.

## Đang viết dở thì đổi mô hình?
Một câu trả lời dài mất 60 giây, trong khi trainer cập nhật mỗi 30 giây. Khi trọng số mới tới, luôn có những câu đang viết dở. Có ba lựa chọn.

- **Viết nốt bằng bản cũ rồi mới đổi.** Mỗi câu thuộc một phiên bản duy nhất, dễ lý luận. Giá phải trả là chờ câu dài nhất, hoặc giữ hai bản trọng số trong bộ nhớ.
- **Bỏ câu dở.** Đơn giản nhưng câu dài bị bỏ nhiều hơn, nên dữ liệu nghiêng về câu ngắn. [NE2](lesson:ne-scheduling) tính độ lệch này.
- **Đổi giữa câu.** Nửa đầu theo bản 7, nửa sau theo bản 8. Phải ghi phiên bản và log-probability cho từng token. KV cache tính bằng bản 7 không hợp lệ với bản 8, nên cần chạy lại tiền tố. Nếu không, token mới đến từ một mô hình lai không tương ứng với checkpoint nào.

Cách ba không sai, miễn là loss biết xử lý. Importance ratio phải dùng đúng log-probability của phiên bản đã sinh ra **từng token**. Lấy một phiên bản chung cho cả câu sẽ cho tỉ số sai mà không có lỗi nào hiện ra.

## Đổi cùng lúc trên mọi mảnh
Một mô hình lớn được chia trên nhiều GPU. Nếu GPU 0 đã dùng bản mới còn GPU 1 vẫn dùng bản cũ, phép nhân ma trận trộn hai mô hình. Kết quả trông vẫn như văn bản bình thường nên rất khó phát hiện. Cách làm an toàn là nạp bản mới vào vùng nhớ riêng, xác nhận mọi GPU đã nạp đủ và khớp mã kiểm tra, rồi cùng chuyển ở ranh giới giữa hai bước sinh.

Sau khi chuyển, chạy một bộ nhỏ các câu cố định và so log-probability với trainer. Sai khác cỡ làm tròn là bình thường. Sai khác lớn ở một vài câu gợi ý thiếu một tầng, sai adapter hoặc sai kiểu lượng tử hóa. Đây là cùng loại kiểm tra với [TM3](lesson:tm-system-audit).

## Cập nhật quá nhỏ có thể biến mất
Trainer giữ trọng số ở FP32, cụm sinh nhận bản bfloat16. Ngay trên số 1, hai giá trị bfloat16 liên tiếp cách nhau 2⁻⁷ ≈ 0,0078. Một trọng số bằng 1 được cập nhật thêm 0,0001 sẽ làm tròn về 1. Cụm sinh nhận **đúng con số cũ**. Phải khoảng 40 bước cùng chiều, khi độ lệch vượt nửa khoảng cách tức 0,0039, bản bfloat16 mới nhảy sang giá trị kế.

Điều này không có nghĩa huấn luyện thất bại, vì bản FP32 vẫn tích lũy. Nó có nghĩa policy sinh dữ liệu và policy đang được cập nhật khác nhau theo kiểu bậc thang. Nếu ai đó làm tròn luôn bản chính về bfloat16 sau mỗi bước, các cập nhật nhỏ mất hẳn. [S3](lesson:sys-precision) giải thích khoảng cách giữa các số dấu phẩy động.

## Bảng theo dõi tối thiểu
- Thời gian chuyển, thời gian chờ và phần trăm thời gian cụm sinh rảnh.
- Phân bố tuổi của token: trainer đang ở bước nào trừ bước đã sinh token.
- Tỉ lệ câu chứa nhiều phiên bản, và tỉ lệ câu bị bỏ theo độ dài.
- Sai khác log-probability trên bộ câu kiểm tra sau mỗi lần chuyển.

Tuổi trung bình thấp chưa đủ. Một nhóm nhỏ câu rất dài có thể mang tuổi rất cao, và đó thường là những bài khó nhất. Hãy báo cả phân vị 95 và chia theo độ dài.

# sy-decision-analysis
## Có bằng chứng rồi, vậy làm gì?
[SY1](lesson:sy-retention-evidence) và [SY2](lesson:sy-selection-validity) trả lời "ta biết gì". Người phụ trách sản phẩm hỏi câu khác: có đổi sang mô hình mới không, hay chạy thêm một thí nghiệm nữa? Một khoảng tin cậy không tự trả lời, vì nó không biết sai lầm nào đắt hơn. Bài này nối bằng chứng với quyết định bằng một cây rất nhỏ.

Ví dụ xuyên suốt: ta tin 60% rằng mô hình mới tốt hơn thật. Nếu đúng và triển khai, lợi 10 đơn vị. Nếu sai mà vẫn triển khai, thiệt 12 đơn vị vì phải quay lui và mất niềm tin của người dùng. Giữ mô hình cũ được 0.

## Quyết định ngay bây giờ
Giá trị kỳ vọng của triển khai là 0,6 × 10 − 0,4 × 12 = 1,2. Lớn hơn 0, nên nếu buộc phải quyết định ngay thì triển khai. Ngưỡng hòa vốn là xác suất p làm hai phương án ngang nhau.

$$p^*=\frac{c}{b+c}=\frac{12}{10+12}\approx 0{,}545$$

Ở đây b là lợi khi đúng và c là thiệt khi sai. Ngưỡng không phải 0,5 và cũng không phải 0,95. Nếu quay lui chỉ mất vài phút, c nhỏ và ngưỡng thấp. Nếu hành động không thể đảo ngược, ngưỡng tăng cao. **Mức chứng cứ cần có phụ thuộc vào hậu quả**, không phụ thuộc vào một con số cố định cho mọi việc.

## Biết trước tương lai đáng giá bao nhiêu?
Giả sử có người biết chắc mô hình mới tốt hay không. Khi tốt (60%), ta triển khai và lợi 10. Khi không tốt, ta giữ cũ và được 0. Giá trị kỳ vọng là 6. So với 1,2 khi không hỏi, thông tin hoàn hảo đáng giá 4,8 đơn vị. Không thí nghiệm nào đáng trả hơn số này. Nếu ai đó đề xuất thí nghiệm giá 5 đơn vị, từ chối được ngay mà không cần xem thiết kế.

## Một thí nghiệm thật, không hoàn hảo
Thí nghiệm báo "đạt" với xác suất 0,8 khi mô hình tốt và 0,1 khi không tốt. Tính bằng [Bayes](lesson:pb-events).

- Báo đạt xảy ra với xác suất 0,48 + 0,04 = 0,52. Khi đó niềm tin tăng lên 0,48/0,52 ≈ 0,923, nên triển khai.
- Báo không đạt xảy ra với xác suất 0,48. Niềm tin giảm còn 0,12/0,48 = 0,25, dưới ngưỡng 0,545, nên giữ cũ.

Giá trị kỳ vọng khi có thí nghiệm là 0,48 × 10 − 0,04 × 12 = 4,32. So với 1,2, thí nghiệm đáng giá 3,12 đơn vị. Nếu nó tốn 2, nên chạy. Nếu tốn 4, nên quyết định luôn.

**Thông tin chỉ có giá trị khi có thể làm đổi quyết định.** Nếu dù kết quả ra sao bạn vẫn triển khai, thí nghiệm đó có giá trị 0 cho quyết định này, dù rất thú vị về mặt khoa học. Trước khi chạy, hãy viết sẵn: kết quả nào khiến ta làm khác đi?

## Chạy thêm lần nữa có đáng không?
Lặp lại cùng thí nghiệm, giả sử lỗi hai lần độc lập khi đã biết chất lượng thật. Nếu một lần đạt và một lần không, niềm tin là 0,192/(0,192 + 0,072) ≈ 0,727, vẫn trên ngưỡng. Vậy ta triển khai khi có ít nhất một lần đạt. Giá trị kỳ vọng tăng lên 4,848, chỉ hơn lần đầu 0,528. Lần thử đầu đáng 3,12, lần thứ hai chỉ đáng 0,53.

Giả định độc lập rất quan trọng. Nếu cả hai lần dùng cùng bộ câu hỏi đã bị rò rỉ vào dữ liệu huấn luyện, chúng sai giống hệt nhau. Lần hai không thêm thông tin nào và đáng giá 0. Một phép đo **khác loại**, như thử trên người dùng thật với lưu lượng nhỏ, thường đáng giá hơn lần lặp thứ năm của cùng benchmark.

## Khi con số đầu vào chỉ là phỏng đoán
Xác suất 60% ở đâu ra? Có thể từ tỉ lệ thành công của các lần nâng cấp trước. Có thể chỉ là cảm giác. Thay vì tranh luận con số chính xác, hãy tìm khoảng mà quyết định không đổi. Với một thí nghiệm giá 2 đơn vị trong ví dụ này, thử niềm tin ban đầu từ 0,3 đến 0,8 rồi xem chỗ nào kết luận lật. Nếu quyết định giữ nguyên trong cả khoảng mọi người thấy hợp lý, cuộc tranh luận về con số có thể dừng.

Lợi ích và thiệt hại cũng hiếm khi quy về một thang. Lỗi an toàn và chậm 50 ms không cùng loại. Khi không muốn quy đổi, hãy đặt điều kiện cứng trước, ví dụ tỉ lệ lỗi an toàn không được vượt mức hiện tại, rồi mới tối ưu phần còn lại trong các phương án đạt điều kiện.

## Lựa chọn thứ ba: triển khai một phần
Đưa mô hình mới cho 5% người dùng làm giảm thiệt hại khi sai và đồng thời thu thêm bằng chứng. Nó thường tốt hơn cả hai lựa chọn "tất cả" và "không gì". Hãy định trước ba thứ: chỉ số cần theo dõi, ngưỡng quay lui và thời điểm quyết định tiếp. Nhìn bảng điều khiển mỗi giờ rồi dừng lúc con số đẹp là đúng lỗi dừng tùy ý trong [SY2](lesson:sy-selection-validity).

Bản ghi quyết định nên vừa một trang: các phương án, lợi và thiệt, niềm tin và nguồn của nó, ngưỡng, kết quả nào sẽ làm đổi ý, người chịu trách nhiệm. Ba tháng sau, bạn đánh giá được chất lượng của **quyết định** tách khỏi may rủi của **kết quả**. Quyết định tốt vẫn có thể gặp kết quả xấu.

# d-masked-sampling
## Lộ nhiều chữ cùng lúc thì sai ở đâu?
[D2](lesson:g7-masked) giới thiệu masked diffusion: bắt đầu từ toàn [MASK] rồi lộ dần các token. Lộ mỗi lượt một token thì chậm như autoregressive. Lộ nhiều token một lượt thì nhanh hơn. Bài này đo chính xác cái giá của tốc độ đó, bằng ví dụ hai chữ.

Giả sử câu chỉ có thể là "AB" hoặc "CD", mỗi câu xác suất 1/2. Cả hai vị trí đang bị che. Mô hình **hoàn hảo** dự đoán vị trí một là A hoặc C, mỗi chữ 1/2, và vị trí hai là B hoặc D, mỗi chữ 1/2. Cả hai dự đoán đều đúng.

Nếu lấy mẫu cả hai vị trí trong cùng một lượt, chúng được chọn độc lập. Ta nhận "AD" hoặc "CB" với tổng xác suất 1/2. Một nửa số câu là câu không tồn tại, dù mô hình không mắc lỗi nào. Nếu lộ vị trí một trước, thấy A rồi mới đoán vị trí hai, mô hình trả về B chắc chắn. **Lỗi nằm ở lịch lấy mẫu, không nằm ở mô hình.**

## Đo cái giá bằng thông tin tương hỗ
Khoảng cách KL giữa phân phối thật và tích các phân phối riêng lẻ chính là thông tin tương hỗ giữa hai vị trí, khi biết những gì đã lộ.

$$D_{\rm KL}\big(p(x_1,x_2\mid c)\,\Vert\,p(x_1\mid c)\,p(x_2\mid c)\big)=I(X_1;X_2\mid c)$$

Trong ví dụ, giá trị này là ln 2 ≈ 0,693 nat. Với nhiều vị trí lộ cùng lúc, đại lượng tương ứng là total correlation, tức tổng entropy từng vị trí trừ entropy chung. Cộng qua các lượt, lấy trung bình theo ngữ cảnh đã sinh, ta được tổng lỗi do lộ song song của một mô hình hoàn hảo.

Hệ quả thực tế: lộ song song an toàn khi các vị trí gần như độc lập **sau khi biết ngữ cảnh**. Hai đoạn văn ở hai mục khác nhau có thể lộ cùng lúc. Hai chữ cạnh nhau trong một tên riêng thì không.

## Tự tin cao vẫn có thể sai khi ghép
Nhiều sampler lộ trước các vị trí mô hình tự tin nhất. Thử với "AB" xác suất 0,9 và "CD" xác suất 0,1. Vị trí một tin 90% vào A, vị trí hai tin 90% vào B. Lấy mẫu độc lập cho AB 0,81, CD 0,01 và hai câu hỏng AD, CB tổng cộng 0,18.

Mỗi vị trí tự tin 90%, vậy mà gần một phần năm số câu bị hỏng. Độ tự tin từng vị trí không cho biết các vị trí **phụ thuộc nhau** đến đâu. Nếu chọn chữ xác suất cao nhất thay vì lấy mẫu, ta luôn được AB, không hỏng nhưng cũng không bao giờ sinh CD. Đó là đổi lỗi ghép lấy mất đa dạng.

## Lịch: nên lộ ít trước hay nhiều trước?
Lúc đầu chưa có ngữ cảnh, các vị trí phụ thuộc nhau mạnh. Về cuối, ngữ cảnh đã rõ và phần còn lại gần độc lập hơn. Vì vậy hợp lý khi lộ ít lúc đầu và nhiều về sau. Lịch cosine, được MaskGIT dùng cho ảnh, làm đúng như thế. Số vị trí còn bị che sau lượt k trong K lượt là phần nguyên dưới của biểu thức sau.

$$L\cos\!\left(\frac{\pi}{2}\cdot\frac kK\right)$$

Với L = 16 và K = 4, số vị trí còn che lần lượt là 14, 11, 6, 0. Vậy các lượt lộ 2, 3, 5 và 6 token. So với lịch đều 4, 4, 4, 4, lịch này dè dặt hơn ở nơi rủi ro nhất. Lịch tốt nhất vẫn phụ thuộc dữ liệu, nên hãy coi đây là điểm bắt đầu.

## Che lại để sửa
Nếu đã lỡ sinh "AD", sampler chỉ biết lộ sẽ giữ câu hỏng mãi. Cho phép che lại một vị trí rồi đoán lại sẽ sửa được. Che vị trí hai, thấy A, mô hình trả về B. Che vị trí một, thấy D, mô hình trả về C. Cả hai đường đều về câu hợp lệ sau một lượt.

Che lại tốn thêm lượt chạy, nên nó phải được tính vào ngân sách. Tổng 64 lượt gồm 48 lượt lộ và 16 lượt sửa cần so với 64 lượt lộ, không so với 48. Khi các vị trí phụ thuộc theo nhóm lớn, sửa từng vị trí có thể kẹt: từ "AB" không có cách nào sang "CD" bằng cách đổi một chữ mỗi lần, vì đổi một chữ sẽ bị kéo về ngay.

## Ít lượt có thật sự rẻ?
So với autoregressive sinh 256 token. Autoregressive chạy 256 lượt, mỗi lượt xử lý 1 token mới nhờ KV cache, tổng 256 lượt-token. Masked diffusion 64 lượt chạy lại toàn bộ 256 vị trí mỗi lượt, tổng 16 384 lượt-token, gấp 64 lần. Đổi lại, số lượt **nối tiếp nhau** ít hơn 4 lần.

GPU thường rảnh nhiều khi sinh từng token, nên việc nhiều hơn nhưng song song có thể nhanh hơn thật. Khi phục vụ nhiều người cùng lúc, GPU đã bận và lợi thế này co lại. Vì vậy hãy báo cả độ trễ của một yêu cầu lẫn thông lượng khi tải đầy, cùng chất lượng tại đúng số lượt đó. "Nhanh gấp 4" mà không nói chất lượng ở số lượt nào thì chưa so được.

## Thử nghiệm nên làm
Vẽ chất lượng theo số lượt K từ 1 tới L, với cùng mô hình. Ở K = L và mỗi lượt một token, lỗi ghép bằng 0, nên phần còn lại là lỗi của mô hình. Phần chênh giữa K nhỏ và K = L là lỗi của sampler. Tách hai phần giúp bạn biết nên huấn luyện mô hình tốt hơn hay sửa lịch.

# rlvr-escape-dynamics
## Học từ thành công, nhưng chưa từng thành công
RLVR thưởng 1 khi đáp án đúng và 0 khi sai. Nếu mô hình giải đúng một bài với xác suất 1%, phần lớn nhóm rollout chỉ toàn điểm 0 và không có gì để học. [C1](lesson:rlvr) đo hiện tượng này từ bên ngoài qua pass@k. Bài này nhìn từ bên trong: **xác suất thành công thay đổi nhanh hay chậm tùy vào chính nó thế nào?**

Mô hình tối giản: một tham số θ, xác suất thành công p = σ(θ). Mục tiêu RL là J = p. Đi theo gradient chính xác, không có nhiễu.

$$\frac{d\theta}{dt}=p(1-p)\qquad\Rightarrow\qquad \frac{dp}{dt}=\big[p(1-p)\big]^2$$

Bình phương là điểm mấu chốt. Tại p = 0,5, tốc độ là 0,0625. Tại p = 0,01, tốc độ chỉ còn 0,000098, chậm hơn khoảng 640 lần. Một lần p xuất hiện vì gradient tỉ lệ với cơ hội gặp thành công. Một lần nữa vì sigmoid phẳng ở hai đầu.

## Mất bao lâu để thoát ra?
Tách biến và tích phân từ p₀ tới 1/2 cho công thức chính xác.

$$T(p_0\to\tfrac12)=\frac1{p_0}-\frac1{1-p_0}-2\ln\frac{p_0}{1-p_0}$$

- p₀ = 0,1: T ≈ 13,3.
- p₀ = 0,01: T ≈ 108.
- p₀ = 0,001: T ≈ 1013.

Khi p₀ nhỏ, hạng 1/p₀ chi phối. **Khó gấp mười thì chờ lâu gấp mười.** Đường học vì vậy có dạng quen thuộc: nằm ngang rất lâu, rồi tăng vọt. Đoạn nằm ngang không chứng minh rằng mô hình không học được. Nó cũng không hứa hẹn cú tăng sẽ tới trong ngân sách bạn có.

## Lấy mẫu làm mọi thứ khó hơn
Thực tế không có gradient chính xác. Với G rollout, xác suất gặp ít nhất một thành công là 1 − (1−p)^G. Với G = 8 và p = 0,01 là 7,7%. Với p = 0,001 là 0,8%. Trung bình phải qua khoảng 13 nhóm, rồi 125 nhóm, mới có một nhóm mang tín hiệu.

Trong lúc chờ, các prompt khác vẫn cập nhật tham số chung và có thể đẩy p của bài này đi bất kỳ hướng nào. Đây là chỗ mô hình một tham số không còn mô tả đủ: học các bài dễ có thể kéo bài khó lên, hoặc làm mô hình bớt đa dạng và chôn luôn lời giải hiếm.

## Đổi mục tiêu, đổi hẳn tốc độ
Giả sử có sẵn lời giải đúng và ta tối đa log p thay vì p. Khi đó dθ/dt = 1 − p và dp/dt = p(1−p)². Chỉ còn một thừa số p. Thời gian từ 0,01 tới 1/2 giảm từ 108 xuống khoảng 5,6, vì nó tăng theo ln(1/p₀) thay cho 1/p₀.

Có phải chỉ cần lấy log là xong? Hãy viết gradient ra.

$$\nabla\log p=\mathbb E\big[\nabla\log\pi(y)\ \big|\ y\ \text{đúng}\big]$$

Vế phải là trung bình trên những lời giải **đúng**. Muốn có nó, bạn phải có lời giải đúng trong tay. Nếu tự sinh, bạn quay lại bài toán chờ 1/p lần. Nếu teacher hoặc con người cung cấp, bạn bỏ qua được đoạn chờ. Đây là lý do cơ học khiến SFT và [chưng cất](lesson:opd) giúp nhiều nhất ở vùng p rất nhỏ, còn RL phát huy khi đã có tín hiệu.

## Chia nhỏ con đường
Một bài cần hai bước, mỗi bước đúng với xác suất 0,1. Xác suất đúng cả hai là 0,01. Nếu chỉ thưởng ở cuối, ta ở vùng rất chậm. Nếu mỗi bước có thể luyện và kiểm tra riêng, mỗi bước chỉ mất T ≈ 13. Curriculum và phản hồi theo bước đều dựa vào sự chênh lệch này.

Điều kiện là các bước tập trung gian phải thật sự dùng chung kỹ năng với bài đích, và phần thưởng trung gian không tạo đường tắt. Thưởng cho việc viết đúng định dạng rất dễ học nhưng không kéo p của bài toán lên. [R13](lesson:rl-shaping) cho cách thêm thưởng mà không đổi nghiệm tối ưu trong một lớp điều kiện.

## Nhận biết và chọn can thiệp
- Ước lượng p bằng nhiều mẫu trước khi huấn luyện. Không thấy thành công trong 256 mẫu chỉ cho biết p có thể dưới khoảng 1,2% ở mức tin cậy 95%, không cho biết p bằng 0.
- Với p từ 0,1 tới 0,9: RL trực tiếp là hợp lý.
- Với p quanh 0,01: tăng G, thêm gợi ý một phần rồi rút dần, hoặc chuyển qua bài trung gian.
- Với p dưới 0,001: cần lời giải từ nguồn khác. Tăng số bước RL ít khi là cách rẻ.

Các mốc này là quy tắc ngón tay rút từ mô hình một tham số với G cỡ 8. Hãy chỉnh theo ngân sách của bạn. Khi báo kết quả, chia bài theo p ban đầu và vẽ đường học cho từng nhóm. Trung bình toàn bộ sẽ che mất nhóm khó nhất, nhóm mà câu hỏi về năng lực mới thật sự nhắm tới.

Hãy kiểm tra mô hình tối giản này trên dữ liệu của bạn trước khi tin. Lấy 20 bài có p ban đầu khác nhau, đo số bước cần để mỗi bài vượt 0,5, rồi vẽ theo 1/p₀. Nếu các điểm nằm gần một đường thẳng, công thức mô tả khá đúng. Nếu bài khó thoát sớm hơn dự đoán, có thể chúng đang được kéo lên nhờ kỹ năng chung với bài dễ, và đó là thông tin đáng tìm hiểu tiếp.
