# opt-adaptive
## Adam nghe tín hiệu lặp lại, bỏ qua tín hiệu lắc qua lắc lại
Hai tham số có gradient cùng độ lớn 1. Tham số thứ nhất luôn nhận +1. Tham số thứ hai nhận +1, −1, +1, −1. Sau đủ nhiều bước, trung bình bình phương gradient của cả hai đều gần 1, nên mẫu số của Adam giống nhau. Khác biệt nằm ở tử số.

Với β₁ = 0,9, tham số thứ nhất có m tiến tới 1. Tham số thứ hai có m dao động quanh 0 với biên độ (1 − 0,9)/(1 + 0,9) ≈ 0,053. Vì vậy bước đi của nó nhỏ hơn khoảng 19 lần, dù gradient từng bước lớn như nhau. Adam gần như trả lời câu hỏi: **gradient này có nhất quán về hướng không?**

Hệ quả thực hành: nhân toàn bộ loss với 100 hầu như không đổi bước đi của Adam, vì tử và mẫu cùng tăng 100 lần. Nhưng làm gradient bớt nhiễu, chẳng hạn bằng batch lớn hơn, thì đổi. Nếu một tham số đứng yên khi loss của nó vẫn cao, hãy so |m| với √v trước khi tăng learning rate. Tỉ số nhỏ gợi ý nhiễu hoặc hai nhiệm vụ đang kéo ngược chiều.

# it-coding
## Trò chơi 20 câu hỏi và cái giá của một token hiếm
Một câu hỏi có/không tốt nhất chia đôi số khả năng còn lại. Hai mươi câu như vậy phân biệt được 2²⁰ = 1 048 576 đáp án. Đó là nghĩa đời thường của bit: số câu hỏi có/không cần thiết khi mỗi câu chia đều khối lượng xác suất.

Giờ thay đáp án bằng ba token liên tiếp mà mô hình cho xác suất 0,9; 0,6 và 0,01. Số bit lần lượt là 0,15; 0,74 và 6,64, tổng 7,53. Riêng token thứ ba chiếm 88% chi phí. Khi nhìn loss trung bình của một đoạn văn, hãy nhớ hình ảnh này: vài token bất ngờ thường gánh phần lớn con số.

Điều đó cho một cách đọc loss hữu ích. Thay vì chỉ xem trung bình, hãy tô màu từng token theo số bit. Token đắt có thể là tên riêng, phép tính, lỗi gõ hoặc chỗ mô hình thật sự chưa hiểu. Bốn nguyên nhân này cần bốn cách xử lý khác nhau.

# it-dependence
## Ba teacher bất đồng: đo phần nào là do teacher khác nhau?
Ba teacher dự đoán xác suất token "có" lần lượt là 0,9; 0,1; 0,1. Chọn ngẫu nhiên một teacher rồi lấy mẫu. Ta muốn biết: độ bất định của kết quả đến từ việc mỗi teacher tự phân vân, hay từ việc các teacher không đồng ý với nhau?

Xác suất trung bình là 0,367 và entropy của nó là 0,657 nat. Nhưng riêng mỗi teacher chỉ có entropy 0,325 nat, vì teacher nào cũng khá chắc chắn. Phần chênh 0,332 nat chính là thông tin tương hỗ giữa danh tính teacher và token.

$$I(T;Y)=H\!\left(\bar p\right)-\frac13\sum_{t}H(p_t)\approx 0{,}657-0{,}325=0{,}332$$

Nếu cả ba teacher đều nói 0,367, entropy trung bình vẫn 0,657 nhưng thông tin tương hỗ bằng 0. Hai tình huống cần xử lý khác nhau. Khi teacher tự phân vân, thêm teacher cùng loại không giúp nhiều. Khi teacher bất đồng, cần hỏi **ai đáng tin ở loại prompt này**, vì lấy trung bình sẽ dạy student một thái độ nửa vời mà không teacher nào có.

# it-logloss
## Một lần sai chắc nịch đắt hơn 99 lần đúng
Hai mô hình cùng trả lời 100 câu và cùng đúng 99 câu. Mô hình A tin 99% ở các câu đúng, nhưng ở câu sai chỉ cho đáp án đúng xác suất 0,0001. Mô hình B dè dặt hơn: 95% ở các câu đúng và 5% ở câu sai.

Log loss trung bình của A là 0,99 × 0,01005 + 0,01 × 9,210 ≈ 0,102. Của B là 0,99 × 0,05129 + 0,01 × 2,996 ≈ 0,081. Accuracy bằng nhau, A tự tin hơn ở 99 câu, vậy mà B thắng. Một câu sai của A đóng góp 0,092, tức 90% tổng loss.

Điều này không có nghĩa lúc nào cũng nên dè dặt. Log loss chỉ yêu cầu bạn nói đúng mức mình biết. Nếu A sai một lần trong một triệu câu như vậy, độ tự tin của nó là hợp lý. Khi so hai mô hình, hãy liệt kê mười câu đóng góp nhiều loss nhất. Nếu chúng quyết định thứ hạng, hãy kiểm tra nhãn của mười câu đó trước, vì một nhãn sai cũng tạo ra đúng hiện tượng này.

# lm-likelihood-eval
## Gộp perplexity: 2 và 32 không cho trung bình 17
Hai tài liệu có cùng số token. Tài liệu thứ nhất có perplexity 2, tài liệu thứ hai có perplexity 32. Trung bình cộng là 17, nhưng perplexity của cả tập là 8.

Lý do là perplexity là hàm mũ của loss trung bình. Theo cơ số 2, hai loss là 1 bit và 5 bit mỗi token, trung bình 3 bit, và 2³ = 8. Phép trung bình phải làm ở **log**, rồi mới lấy mũ. Nếu tài liệu thứ nhất dài gấp ba, loss gộp là (3×1 + 1×5)/4 = 2 bit và perplexity gộp là 4. Trọng số phải là số token được chấm.

Có hai câu hỏi hợp lệ nhưng khác nhau. "Mỗi token khó đoán bao nhiêu?" gộp theo token. "Tài liệu điển hình khó bao nhiêu?" có thể gộp theo tài liệu. Tập có vài tài liệu rất dài sẽ cho hai câu trả lời rất khác. Hãy ghi rõ cách gộp cạnh con số, đặc biệt khi so với một báo cáo khác.

# lm-corpus
## Bộ lọc đúng 90% vẫn để lọt gần một nửa rác
Giả sử chỉ 20% trang web thu được là trang tốt. Bộ lọc giữ 90% trang tốt và giữ nhầm 20% trang kém. Nghe khá ổn. Trong 1000 trang, có 200 trang tốt và 800 trang kém. Bộ lọc giữ 180 trang tốt và 160 trang kém.

$$\text{precision}=\frac{180}{180+160}\approx 0{,}529$$

Gần một nửa tập giữ lại vẫn là trang kém, vì trang kém đông hơn từ đầu. Muốn cải thiện, có thể giảm tỉ lệ giữ nhầm. Nếu hạ từ 20% xuống 5%, ta giữ 40 trang kém và precision tăng lên 0,818. Nâng tỉ lệ giữ trang tốt từ 90% lên 100% chỉ đưa precision tới 0,556. **Ở nguồn nhiều rác, siết giữ nhầm có lợi hơn vớt thêm trang tốt.**

Siết ngưỡng cũng có giá. Nếu trang của một phương ngữ hoặc lĩnh vực hiếm bị bộ lọc cho điểm thấp, chúng biến mất đầu tiên. Vì vậy hãy lấy mẫu cả phần **bị loại** để đọc, chia theo ngôn ngữ và lĩnh vực, thay vì chỉ đọc phần được giữ.

# at-heads
## Hai head có thể nhìn hai nơi, một head phải thỏa hiệp
Lấy query q = (1, 0, 0, 2) và hai key: k = (2, 1, 3, 1), k′ = (0, 0, 0, 3). Với một head bốn chiều, dot product là 1×2 + 2×1 = 4 cho k và 2×3 = 6 cho k′. Head này nghiêng về k′.

Bây giờ cắt đôi thành hai head, mỗi head hai chiều. Head một so (1, 0) với (2, 1) và (0, 0), được điểm 2 và 0, nên nghiêng về k. Head hai so (0, 2) với (3, 1) và (0, 3), được 2 và 6, nên nghiêng về k′. Cùng số chiều tổng, nhưng giờ mô hình đọc được **cả hai vị trí** qua hai kênh riêng.

Tổng hai điểm riêng đúng bằng điểm của head lớn: 2 + 2 = 4 và 0 + 6 = 6. Khác biệt đến từ việc softmax được áp dụng riêng trong từng head. Một head lớn phải cộng mọi bằng chứng rồi mới chọn. Điều này không bảo đảm mỗi head học một vai trò dễ gọi tên. Sau huấn luyện, nhiều head có thể trùng nhau, nên cần đo bằng cách bỏ thử từng head.

# nm-backward
## Tính tay gradient đi qua LayerNorm
Lấy x = (1, 2, 6). Trung bình 3, phương sai (4 + 1 + 9)/3 = 14/3, độ lệch chuẩn σ ≈ 2,160. Đầu ra trước scale là y ≈ (−0,926; −0,463; 1,389). Giả sử phía trên chỉ quan tâm tọa độ đầu, gradient tới y là g = (1, 0, 0).

$$\nabla_x=\frac1\sigma\Big(g-\operatorname{mean}(g)-y\cdot\operatorname{mean}(g\odot y)\Big)\approx(0{,}176;\ -0{,}220;\ 0{,}044)$$

Tuy chỉ tọa độ đầu được quan tâm, cả ba đầu vào đều nhận gradient. Hai phép kiểm nhanh: tổng ba số bằng 0, và tích vô hướng với x cũng bằng 0. Cái thứ nhất đúng vì cộng cùng một số vào mọi tọa độ không đổi đầu ra. Cái thứ hai đúng vì nhân x với một số dương cũng không đổi đầu ra khi ε = 0.

Hai phép kiểm này rất tiện để tìm lỗi khi tự viết backward. Nếu tổng khác 0, thường bạn đã quên đạo hàm đi qua trung bình. Nếu tích với x khác 0 đáng kể trong khi ε rất nhỏ, thường bạn đã coi σ là hằng số.

# ca-expectations
## Cùng một đạo hàm, nhiễu khác nhau bảy lần
Cho x = μ + z với z chuẩn tắc. Ta muốn đạo hàm của E[x²] theo μ. Vì E[x²] = μ² + 1, đáp án là 2μ, tức 2 tại μ = 1. Có hai cách ước lượng từ một mẫu.

- **Đi qua mẫu** (pathwise): 2x. Trung bình 2, phương sai 4.
- **Score function**: x²(x − μ). Trung bình cũng là 2, phương sai 30.
- **Score function trừ baseline 2**: (x² − 2)(x − μ). Trung bình vẫn 2, phương sai 18.

Cả ba đều đúng về trung bình. Để có cùng độ chính xác, cách thứ hai cần số mẫu gấp 7,5 lần cách đầu. Cách đầu dùng thêm thông tin: nó biết hàm dốc thế nào quanh x. Score function chỉ biết giá trị của hàm, nên phải dò bằng cách so các mẫu.

Vậy vì sao RL cho mô hình ngôn ngữ vẫn dùng score function? Vì token là rời rạc và bộ chấm thường không cho đạo hàm. Không có đường nào để đi qua mẫu. Khi đó baseline và nhiều rollout là cách trả giá cho phần thông tin bị thiếu.

# pe-rotary
## Một kim đồng hồ không đủ để biết khoảng cách
Tần số ω = 0,1 radian mỗi token quay hết một vòng sau khoảng 62,8 token. Hai token cách nhau 63 vị trí lệch 6,3 radian, tức chỉ hơn một vòng 0,017 radian. Nhìn riêng kim này, khoảng cách 63 trông gần như khoảng cách 0.

Thêm một kim chậm hơn với ω = 0,01. Ở khoảng cách 63, nó lệch 0,63 radian, đủ để phân biệt với 0. Kim nhanh giúp nhìn rõ khoảng cách gần, kim chậm phá nhầm lẫn ở khoảng cách xa. Giống như chỉ nhìn kim giây thì không biết đã qua bao nhiêu phút.

Trong RoPE, dot product cộng đóng góp cos(ωΔ) có trọng số từ nhiều cặp tọa độ. Mô hình học dùng cặp nào nhiều hơn qua ma trận Q và K. Vì vậy một head có thể gần như chỉ dùng kim nhanh để tìm "token ngay trước", trong khi head khác dùng kim chậm. [PE3](lesson:pe-context-extension) xem điều gì xảy ra khi văn bản dài hơn lúc huấn luyện.

# kv-layout
## Hết bộ nhớ: chép cache đi hay tính lại?
Một mô hình cần 128 KiB cache cho mỗi token. Một yêu cầu dài 8000 token giữ 1000 MiB. GPU hết chỗ và phải tạm dừng yêu cầu này. Có hai cách: chép cache sang RAM rồi chép về sau, hoặc bỏ đi và chạy lại prefill.

Chép đi và về là hai lượt. Với đường truyền 16 GB/s, mỗi lượt khoảng 0,066 giây, tổng 0,13 giây. Nếu prefill đạt 10 000 token mỗi giây, tính lại mất 0,8 giây. Chép nhanh hơn. Nếu đường truyền chỉ còn 2 GB/s vì nhiều yêu cầu cùng dùng, chép mất 1,05 giây và tính lại lại thắng.

$$B_{\text{hòa vốn}}=\frac{2\times 131\,072\ \text{byte}}{0{,}0001\ \text{giây}}\approx 2{,}6\ \text{GB/s}$$

Độ dài yêu cầu biến mất khỏi phép so này vì cả hai cách đều tỉ lệ với số token. Trong thực tế còn hai yếu tố nữa. Tính lại chiếm GPU của người khác, còn chép thì chủ yếu chiếm đường truyền. Và nếu phần đầu dùng chung với yêu cầu khác vẫn còn trong cache, chỉ cần tính lại phần đuôi.

# sd-speculation
## Nháp bao nhiêu token thì vừa?
Giả sử mỗi token nháp được nhận với xác suất α = 0,8, độc lập với nhau, và một lượt của mô hình nháp tốn 0,1 lần một lượt của mô hình chính. Nháp γ token rồi kiểm tra một lượt. Số token trung bình nhận được chia cho chi phí là tốc độ.

$$S(\gamma)=\frac{(1-\alpha^{\gamma+1})/(1-\alpha)}{1+0{,}1\,\gamma}$$

Với γ = 2 ta được 2,03. Với γ = 6 là 2,47, cao nhất. Với γ = 12 tụt về 2,15. Nháp quá ngắn thì phí lượt kiểm tra. Nháp quá dài thì phần đuôi hiếm khi được dùng, vì chỉ cần một token bị từ chối là bỏ hết phần sau.

Khi α giảm còn 0,5, mức tốt nhất chỉ còn γ = 2 hoặc 3 và tốc độ khoảng 1,46. α lại thay đổi trong một câu: đoạn code lặp thì cao, đoạn suy luận mới thì thấp. Vì vậy nhiều hệ thống chỉnh γ theo α đo được gần đây. Công thức này đo số lượt chạy. Khi GPU đã đầy tải, lượt kiểm tra dài hơn có thể đắt hơn hẳn và lợi ích giảm.

# bp-tensor
## Lỗi broadcast không báo lỗi: loss 0,5 trên dự đoán hoàn hảo
Mô hình dự đoán pred = [0, 1] với shape (2,). Nhãn cũng là 0 và 1 nhưng có shape (2, 1). Dự đoán đúng hoàn toàn, nên bạn chờ loss bằng 0. Kết quả lại là 0,5.

Khi trừ (2,) với (2, 1), thư viện tự mở rộng cả hai thành (2, 2). Bạn nhận mọi cặp hiệu: 0−0, 1−0, 0−1, 1−1. Bình phương rồi lấy trung bình cho (0 + 1 + 1 + 0)/4 = 0,5. Với N mẫu, mỗi dự đoán bị so với **mọi** nhãn, nên mô hình được dạy đoán trung bình của cả batch.

Dấu hiệu nhận biết là loss giảm rồi dừng ở gần phương sai của nhãn, còn dự đoán của mọi mẫu gần giống nhau. Cách phòng: kiểm tra pred.shape == target.shape ngay trước loss, và thử một batch hai mẫu có đáp án biết trước. Cùng lỗi này xuất hiện khi advantage có shape (B, 1) nhân với log-probability shape (B, T): lần này broadcast lại là điều bạn muốn. Hãy viết rõ ý định bằng tên trục.

# ca-limits
## Sai phân một phía và hai phía: 3,31 so với 3,01
Muốn kiểm tra đạo hàm của f(x) = x³ tại x = 1, đáp án đúng là 3. Với h = 0,1, sai phân một phía cho (1,331 − 1)/0,1 = 3,31. Sai phân hai phía cho (1,331 − 0,729)/0,2 = 3,01. Cùng bước h, sai số giảm từ 0,31 xuống 0,01.

Khai triển (1 + h)³ cho lý do. Một phía để lại 3h + h², hai phía làm số hạng 3h triệt tiêu và chỉ còn h². Giảm h mười lần thì sai số một phía giảm khoảng mười lần, còn hai phía giảm một trăm lần.

Vậy có nên lấy h thật nhỏ? Không. Máy tính trừ hai số gần nhau và mất chữ số. Với số 64 bit, sai số làm tròn cỡ 10⁻¹⁶/h. Tại h = 10⁻¹², sai số đó có thể cỡ 10⁻⁴. Kiểm tra gradient thường dùng h khoảng 10⁻⁵ với sai phân hai phía và số 64 bit. Nếu kết quả lệch, hãy thử vài giá trị h trước khi kết luận backward sai.

# sd-categorical
## Token xác suất 0,1% có hiếm không?
Một token có xác suất 0,001 tại mỗi bước. Sinh 1000 bước, giả sử các bước độc lập và xác suất không đổi. Xác suất gặp nó ít nhất một lần là 1 − 0,999¹⁰⁰⁰ ≈ 0,632. Điều hiếm ở một bước trở nên bình thường ở một câu dài.

Đây là lý do phần đuôi của phân phối quan trọng khi sinh văn bản dài. Giả sử tổng xác suất của những token "vô lý" là 0,5% mỗi bước. Câu 20 token gặp ít nhất một token vô lý với xác suất khoảng 9,5%, câu 1000 token gặp với xác suất 99,3%. Cắt đuôi bằng top-p hoặc min-p nhắm đúng hiện tượng này.

Cũng cần phân biệt hai con số. Trung bình có 1000 × 0,001 = 1 lần xuất hiện, nhưng 36,8% số câu không gặp lần nào. Trung bình bằng 1 không có nghĩa câu nào cũng có một lần.

# la-projection
## Hai đặc trưng gần giống nhau làm hệ số nhảy loạn
Hai mẫu có đặc trưng (1; 1) và (1; 1,01). Nhãn là 2 và 2,01. Nghiệm đúng là w = (1, 1). Bây giờ nhãn thứ hai đổi một chút, từ 2,01 thành 2,02. Nghiệm mới là w = (0, 2). Thay đổi 0,5% ở nhãn làm hệ số đầu biến mất và hệ số sau tăng gấp đôi.

Dự đoán trên dữ liệu gần giống cũ thì hầu như không đổi: tại (1; 1) cả hai nghiệm đều cho 2. Hai cột gần song song nên mặt phẳng chúng căng ra vẫn rõ, nhưng cách chia công giữa hai cột thì không. **Dự đoán ổn định không có nghĩa hệ số ổn định.**

Điều này nhắc ta cẩn thận khi giải thích mô hình. Nếu độ dài câu và số bước suy luận luôn tăng cùng nhau, hệ số của riêng từng cái có thể mang dấu bất kỳ. Thêm ridge chọn nghiệm có hệ số nhỏ và ổn định hơn, nhưng vẫn không cho biết cái nào là nguyên nhân. Muốn biết, cần dữ liệu trong đó hai đặc trưng thay đổi riêng rẽ.

# mc-design
## Chia 100 lần chạy cho hai nhóm bài
Một nửa bộ đánh giá là bài khó, điểm có độ lệch chuẩn 0,5. Nửa còn lại là bài dễ, độ lệch chuẩn 0,2. Bạn có 100 lượt chấm. Chia thế nào để điểm trung bình toàn bộ ít nhiễu nhất?

- Chia đều 50/50: phương sai 0,25 × 0,25/50 + 0,25 × 0,04/50 = 0,00145.
- Chia 71/29, nghiêng về nhóm khó: phương sai ≈ 0,00123.
- Chia ngược 29/71: phương sai ≈ 0,00230.

Tỉ lệ tốt nhất là 0,5 × 0,5 so với 0,5 × 0,2, tức 5:2, đúng quy tắc n tỉ lệ với W × σ. Nhóm dễ gần như lúc nào cũng đúng nên chấm thêm không cho biết nhiều.

Lợi ích ở đây khoảng 16% phương sai, tương đương được thêm khoảng 18 lượt chấm miễn phí. Không lớn, và phải trả bằng việc ước lượng σ trước. Nếu ước lượng nhầm nhóm nào khó, bạn có thể tệ hơn chia đều. Cách an toàn là chạy thử 10 lượt mỗi nhóm, rồi phân bổ phần còn lại và luôn giữ mức tối thiểu cho mỗi nhóm.

# it-continuous
## Entropy của số thực: muốn hỏi thì phải nói độ mịn
Rút một số từ phân phối chuẩn tắc. Cần bao nhiêu bit để ghi lại chính xác? Vô hạn, vì số thực có vô hạn chữ số. Câu hỏi có nghĩa khi ta nói độ mịn. Ghi tới hai chữ số thập phân, tức ô rộng 0,01, cần khoảng 8,69 bit.

$$H_\Delta\approx h(X)+\log_2\frac1\Delta=2{,}047+6{,}644\approx 8{,}69\ \text{bit}$$

Phần 2,047 là entropy vi phân của phân phối chuẩn tắc theo bit. Phần 6,644 chỉ do ta chọn ô rộng 0,01. Thu nhỏ ô mười lần thì cộng thêm log₂10 ≈ 3,32 bit, với mọi phân phối đủ trơn.

Vì vậy entropy vi phân có thể âm mà không có gì vô lý. Phân phối đều trên đoạn dài 0,5 có h = −1 bit, nghĩa là cần ít hơn 1 bit so với phân phối đều trên đoạn dài 1 **ở cùng độ mịn**. Khi lấy hiệu của hai entropy vi phân, hoặc tính KL, phần độ mịn triệt tiêu. Đó là lý do hai đại lượng này dễ dùng hơn cho biến liên tục.

# nm-statistics
## LayerNorm xóa thông tin gì?
Ba vector đặc trưng: (1, 2, 3), (10, 20, 30) và (11, 12, 13). Qua LayerNorm chưa có scale và bias, cả ba cho cùng kết quả (−1,22; 0; 1,22). Độ lớn chung và mức nền chung đều biến mất. Chỉ còn hình dạng tương đối.

RMSNorm giữ lại nhiều hơn một chút. Hai vector đầu vẫn trùng nhau, vì chúng chỉ khác một hệ số nhân. Vector thứ ba khác: chia cho căn trung bình bình phương 12,03 cho (0,914; 0,998; 1,081). RMSNorm không trừ trung bình nên mức nền vẫn thấy được.

Mất độ lớn có hại không? Thường không, vì nhánh residual đi vòng qua lớp norm và mang độ lớn gốc theo. Nhưng nếu bạn đặt norm ngay trước đầu ra dự đoán một đại lượng có thang đo, chẳng hạn giá trị của trạng thái, thì các tầng sau phải suy lại thang đo từ hình dạng. Trước khi thêm một lớp norm, hãy hỏi hai đầu vào nào sẽ trở thành giống nhau.

# math-ineq
## Bất đẳng thức nào chặt hơn? Tùy bạn đứng ở đâu
Tung đồng xu cân bằng 100 lần. Xác suất tỉ lệ ngửa lệch khỏi 0,5 ít nhất 0,1 là bao nhiêu? Đáp án chính xác là 0,0569. Chebyshev cho cận 0,0025/0,01 = 0,25. Hoeffding cho cận 2e^(−2) ≈ 0,271. Ở đây Chebyshev **chặt hơn**, dù Hoeffding nổi tiếng là mạnh.

Giờ hỏi độ lệch 0,2. Chebyshev cho 0,0025/0,04 = 0,0625. Hoeffding cho 2e^(−8) ≈ 0,00067. Tình thế đảo hẳn. Cận dạng mũ có hằng số 2 phía trước nên thua ở gần, nhưng thắng rất xa khi độ lệch hoặc số mẫu tăng.

Hai cận đều đúng và đều lỏng. Chúng bảo đảm cho cả họ phân phối, còn đáp án chính xác dùng việc biết đây là đồng xu. Khi có công thức nhị thức, hãy dùng nó. Khi chỉ biết điểm số nằm trong [0, 1] và các mẫu độc lập, Hoeffding là lựa chọn thực tế để lên kế hoạch số mẫu.

# nm-initialization
## 48 nhánh residual cộng dồn thành gì?
Mỗi khối Transformer cộng hai nhánh vào dòng chính: attention và FFN. Mô hình 24 khối có 48 phép cộng. Giả sử đầu vào có phương sai 1 và mỗi nhánh thêm một lượng độc lập phương sai 1. Cuối cùng phương sai là 1 + 48 = 49, tức độ lớn điển hình tăng 7 lần.

Nếu nhân đầu ra mỗi nhánh với 1/√48 lúc khởi tạo, mỗi nhánh chỉ thêm 1/48. Tổng phương sai là 1 + 1 = 2, dù mô hình có bao nhiêu tầng. Đó là ý tưởng của cách khởi tạo thu nhỏ ma trận đầu ra nhánh theo số tầng, dùng trong GPT-2.

Có thể đi xa hơn và đặt đầu ra nhánh bằng 0. Khi đó mọi khối bắt đầu như phép giữ nguyên. Tín hiệu và gradient đi thẳng qua dòng chính, còn các nhánh lớn dần khi có ích. Giả định "độc lập" chỉ gần đúng lúc khởi tạo. Sau vài nghìn bước, các nhánh có thể cùng hướng và phương sai tăng nhanh hơn phép tính này, nên vẫn cần theo dõi norm theo tầng.

# rm-observations
## Người chấm khó và người chấm dễ có thể đảo ngược thứ tự
Có một câu trả lời tốt và một câu kém. Người chấm khó cho câu tốt 3 điểm, câu kém 1 điểm. Người chấm dễ cho câu tốt 5, câu kém 4. Cả hai đều thấy câu tốt hơn.

Nhưng nếu do phân công, câu tốt chỉ được người khó chấm và câu kém chỉ được người dễ chấm, dữ liệu ghi câu tốt 3, câu kém 4. Thứ tự bị đảo mà không ai chấm sai. Reward model học trên các điểm này sẽ học một phần **ai chấm**, thay vì câu nào tốt.

Có ba cách giảm vấn đề. Để mỗi người chấm nhiều câu rồi trừ trung bình của chính họ. Cho một nhóm câu chung được nhiều người chấm để ước lượng độ khó tính. Hoặc hỏi so sánh hai câu cùng lúc, khi đó mức nền của người chấm triệt tiêu. Cách cuối cũng có giới hạn: hai câu gần như ngang nhau vẫn buộc phải chọn, nên hãy cho phép "không phân biệt được".

# at-streaming
## Ma trận attention 8192 × 8192 nặng bao nhiêu?
Một chuỗi 8192 token tạo 8192² ≈ 67 triệu điểm cho mỗi head. Ở 2 byte mỗi số, đó là 128 MiB cho **một** head. Với 32 head là 4 GiB, chỉ để chứa kết quả trung gian của một tầng trên một chuỗi.

Tính theo khối thay đổi điều này. Xử lý 512 query mỗi lần, ta chỉ giữ 512 × 8192 điểm, tức 8 MiB mỗi head. Tính softmax cho khối, nhân với V, ghi kết quả rồi bỏ điểm đi. Sau 16 khối là xong. Số phép nhân không đổi, bộ nhớ đỉnh giảm 16 lần.

Cắt theo query thì dễ vì mỗi hàng softmax độc lập. Cắt tiếp theo key thì cần mang theo tổng tạm và số lớn nhất tạm, đúng phần streaming softmax trong bài này. Hai cách cắt ghép lại cho các khối vừa với bộ nhớ nhanh trên chip. Đó là nguồn tốc độ của FlashAttention: ít phải đọc ghi bộ nhớ chậm, không phải ít phép tính.

# kto-reference
## Tín hiệu mạnh nhất quanh mốc, gần như tắt ở xa
KTO đưa log-ratio trừ mốc qua hàm sigmoid. Đạo hàm của sigmoid tại 0 là 0,25. Tại 4 nó chỉ còn 0,0177, nhỏ hơn 14 lần. Vậy một câu tốt đã vượt mốc xa thì gần như không được đẩy thêm, và một câu xấu đã nằm sâu dưới mốc cũng gần như không bị đẩy xuống nữa.

Đặt mốc sai làm chỗ nhạy dời đi. Giả sử các câu tốt có log-ratio quanh 1. Với mốc 0, đạo hàm tại 1 là 0,197. Với mốc −4, các câu đó nằm ở khoảng cách 5 và đạo hàm chỉ còn 0,0066. Dữ liệu không đổi, vậy mà tín hiệu yếu đi 30 lần.

Có một mặt trái đáng chú ý. Câu xấu mà mô hình lại rất thích, log-ratio cao hơn mốc nhiều, cũng nằm ở vùng phẳng. Đó là lỗi nghiêm trọng nhất nhưng nhận tín hiệu nhỏ. Khi theo dõi huấn luyện, hãy vẽ phân bố khoảng cách tới mốc cho riêng câu tốt và câu xấu, thay vì chỉ xem loss trung bình.

# ipo-objective
## Tỉ lệ thắng phụ thuộc đối thủ
Mô hình A thắng đối thủ yếu 90% số lần và đối thủ mạnh 60%. Mô hình B thắng đối thủ yếu 80% và đối thủ mạnh 68%. Ai tốt hơn?

Nếu tập so sánh gồm 25% đối thủ yếu, A được 0,675 và B được 0,71. Nếu gồm 80% đối thủ yếu, A được 0,84 và B được 0,776. Thứ hạng đảo chỉ vì đổi tỉ lệ đối thủ. IPO tối ưu một mục tiêu dựa trên xác suất được thích so với một phân phối so sánh, nên phân phối ấy là **một phần của mục tiêu**.

Trong thực tế, đối thủ thường là câu trả lời do một mô hình cũ sinh ra. Khi mô hình của bạn vượt xa nó, hầu hết cặp đều dễ và tỉ lệ thắng không còn phân biệt được gì. Hãy ghi rõ đối thủ khi báo cáo, thêm một đối thủ mạnh hơn khi tỉ lệ thắng vượt khoảng 90%, và tránh so hai con số lấy từ hai tập đối thủ khác nhau.

# ipo-estimation
## Cùng một đích, câu dài được đẩy nhẹ hơn trên mỗi token
IPO kéo hiệu log-ratio của cả câu về 1/(2τ). Với τ = 0,1, đích là 5 nat cho cả câu. Nếu hai câu trong cặp khác nhau ở 10 token, mỗi token gánh trung bình 0,5 nat, tức tỉ lệ xác suất đổi khoảng 1,65 lần. Nếu chúng khác nhau ở 500 token, mỗi token chỉ cần 0,01 nat, tức đổi khoảng 1%.

Vậy cùng một τ có thể rất mạnh với câu ngắn và gần như không cảm thấy với câu dài. Khi bộ dữ liệu trộn trả lời một dòng với lời giải dài, hãy xem phần dư theo nhóm độ dài. Nếu nhóm ngắn luôn vượt đích còn nhóm dài luôn thiếu, τ đang là thỏa hiệp giữa hai bài toán.

Một số thư viện dùng log-ratio trung bình trên token cho IPO. Khi đó đích 5 áp cho mỗi token, một yêu cầu lớn hơn hẳn. Trước khi chép τ từ một báo cáo, phải biết họ **cộng hay lấy trung bình**. Hai lựa chọn này không khác nhau bằng một hằng số chung khi độ dài câu thay đổi.

# tk-bpe
## Từ điển lớn hơn: lợi gì, tốn gì?
Tăng vocabulary từ 32 000 lên 128 000 với chiều ẩn 4096 thêm 96 000 × 4096 = 393 216 000 tham số cho bảng embedding. Nếu đầu ra dùng bảng riêng, con số này nhân đôi. Với một mô hình 7 tỉ tham số, riêng việc này có thể thêm hơn 10%.

Đổi lại, văn bản ngắn hơn khi tính bằng token. Giả sử số token giảm 15%. Mọi bước sinh, mọi vị trí cache và mọi lượt huấn luyện đều giảm theo. Với mô hình rất lớn, phần embedding thêm vào là nhỏ so với phần tiết kiệm. Với mô hình nhỏ thì có thể ngược lại.

Token hiếm là cái giá khó thấy hơn. Nhiều mục mới chỉ xuất hiện vài lần trong dữ liệu huấn luyện, nên embedding của chúng gần như giữ nguyên giá trị khởi tạo. Khi gặp lúc sử dụng, mô hình cư xử thất thường. Hãy thống kê số lần xuất hiện của từng token **trong chính dữ liệu huấn luyện mô hình**, không chỉ trong dữ liệu dùng để học tokenizer.

# em-objectives
## Vì sao số mũ 0,75 xuất hiện trong lấy mẫu âm?
Từ "của" chiếm 90% lần xuất hiện, từ "lượng tử" chiếm 10%. Lấy mẫu âm theo đúng tần suất, chín trong mười mẫu âm là "của". Mô hình học rất kỹ rằng "của" không liên quan, và học rất ít về từ còn lại.

Nâng tần suất lên lũy thừa 0,75 rồi chuẩn hóa: 0,9^0,75 ≈ 0,924 và 0,1^0,75 ≈ 0,178, cho 83,9% và 16,1%. Từ hiếm được chọn nhiều hơn 1,6 lần so với trước. Số mũ 1 giữ nguyên tần suất, số mũ 0 cho mọi từ cơ hội bằng nhau. Giá trị 0,75 là lựa chọn thực nghiệm trong word2vec, nằm giữa hai cực.

Phân phối lấy mẫu âm cũng làm đổi điều mô hình học. Trong trường hợp lý tưởng, điểm của một cặp xấp xỉ log P(w,c)/(P(w)P_neg(c)) trừ log k. Khi P_neg là tần suất thật, đó là PMI dịch một hằng số. Khi dùng số mũ 0,75, phần dịch phụ thuộc từng từ. Vì vậy hai bộ embedding dùng số mũ khác nhau không so điểm trực tiếp được.

# em-sentence
## Mẫu âm giả: khi batch chứa câu đúng thứ hai
Trong học tương phản, mọi câu khác trong batch được coi là sai. Giả sử với mỗi query, một câu ngẫu nhiên có 1% khả năng cũng là đáp án đúng. Batch 128 có 127 câu âm. Xác suất có ít nhất một câu âm thực ra là đúng là 1 − 0,99¹²⁷ ≈ 0,72.

Batch lớn hơn làm bài toán khó hơn và thường có ích, nhưng tăng cả số mẫu âm giả. Với 1024 câu, gần như query nào cũng có vài mẫu âm giả. Mô hình bị phạt vì xếp đúng một câu đúng.

Temperature quyết định mức phạt. Hai câu có cosine hơn nhau 0,1. Ở T = 1, tỉ lệ trọng số của chúng là e^0,1 ≈ 1,1. Ở T = 0,05, tỉ lệ là e² ≈ 7,4. T thấp dồn gần như toàn bộ lực vào câu âm giống nhất, mà đó lại là câu có nhiều khả năng là âm giả nhất. Vì vậy trước khi hạ T hoặc tăng batch, hãy đọc 50 câu âm có điểm cao nhất và đếm bao nhiêu câu thật ra đúng.

# rm-process
## Nhãn từng bước cũng có sai số
Để gán nhãn một bước giải mà không cần người, ta cho mô hình viết tiếp từ bước đó 8 lần rồi đếm số lần ra đáp án đúng. Giả sử xác suất thật là 0,25. Sai số chuẩn của tỉ lệ đếm được là √(0,25 × 0,75/8) ≈ 0,153.

Hai bước liên tiếp có tỉ lệ đo được 2/8 và 1/8 chênh nhau 0,125, nhỏ hơn nhiễu của một phép đo. Kết luận "bước thứ hai làm hỏng lời giải" chưa có cơ sở. Muốn sai số còn 0,05 cần khoảng 75 lần viết tiếp cho **mỗi** bước. Một lời giải 20 bước sẽ tốn 1500 lượt sinh.

Vì vậy đừng gán nhãn cứng bằng cách so hai bước liền kề. Hãy giữ số đếm và dùng nhãn mềm, hoặc tìm kiếm nhị phân vị trí đầu tiên mà tỉ lệ tụt về gần 0. Cần nhớ nhãn này đo "mô hình viết tiếp có cứu được không". Một bước sai vẫn có thể có tỉ lệ cao nếu mô hình giỏi tự sửa.

# ca-curvature
## Vì sao thung lũng hẹp cần hàng trăm bước?
Một mặt loss có độ cong 100 theo hướng dốc và 1 theo hướng thoải. Learning rate phải dưới 2/100 để hướng dốc không phân kỳ. Chọn 1/100: hướng dốc tới đáy ngay sau một bước, còn hướng thoải chỉ giảm 1% mỗi bước. Muốn giảm 100 lần cần 459 bước.

Tỉ số 100/1 gọi là condition number. Số bước tăng gần như tỉ lệ thuận với nó. **Hướng dốc quyết định bước lớn nhất cho phép, hướng thoải quyết định thời gian chờ.** Hai hướng khác nhau, chung một learning rate.

Có ba cách giảm sự lệ thuộc này. Momentum tích lũy vận tốc ở hướng thoải và đưa số bước về cỡ căn bậc hai của condition number. Preconditioning, trong đó Adam là một dạng theo từng tọa độ, dùng bước khác nhau cho từng hướng. Normalization và khởi tạo tốt làm mặt loss bớt lệch ngay từ đầu. Adam chỉ co giãn theo trục tọa độ, nên một thung lũng nằm chéo vẫn khó với nó.

# sd-transforms
## Cùng một ngưỡng, hai phân phối, hai kết quả trái ngược
Phân phối nhọn: token đầu 0,95, phần còn lại chia nhỏ. Phân phối phẳng: 100 token, mỗi token 0,01. Dùng top-k với k = 5 và top-p với p = 0,9.

- Trên phân phối nhọn, top-p giữ 1 token. Top-k vẫn giữ 5, gồm bốn token gần như vô nghĩa.
- Trên phân phối phẳng, top-p giữ 90 token. Top-k giữ 5 token và bỏ 95% khối lượng, chọn gần như tùy tiện trong những token ngang nhau.

Top-k cố định **số lượng**, top-p cố định **khối lượng**. Min-p cố định tỉ lệ so với token mạnh nhất. Với min-p = 0,1, phân phối nhọn giữ những token có ít nhất 0,095, còn phân phối phẳng giữ cả 100 token vì tất cả ngang token mạnh nhất.

Không quy tắc nào biết token nào đúng. Phân phối phẳng có thể là chỗ có nhiều cách viết hợp lý, hoặc là chỗ mô hình không biết gì. Với câu hỏi có một đáp án, trường hợp thứ hai cần kiểm tra bằng cách khác, không phải bằng ngưỡng cắt.

# tf-block-geometry
## Vì sao SwiGLU dùng chiều ẩn 8d/3?
FFN thường có hai ma trận d × 4d và 4d × d, tổng 8d² tham số. SwiGLU cần ba ma trận: cổng, giá trị và đầu ra. Nếu giữ chiều ẩn 4d, tổng là 12d², nhiều hơn 50%. Để so công bằng, đặt chiều ẩn M sao cho 3dM = 8d², tức M = 8d/3.

Với d = 4096, ta được 10 922,67. Không ai dùng chiều ẩn lẻ như vậy, nên người ta làm tròn lên bội của 256 thành 11 008. Tổng tham số là 3 × 4096 × 11 008 = 135 266 304, hơn mức 8d² = 134 217 728 khoảng 0,8%. Đây chính là con số trong LLaMA 7B.

Bài học rộng hơn: khi một bài báo nói thành phần mới tốt hơn, hãy hỏi hai bên có cùng số tham số và cùng số phép tính không. Đổi hàm kích hoạt mà đồng thời tăng 50% tham số thì không biết phần nào tạo ra cải thiện.

# rm-scorer
## Reward model học nhầm độ dài
Giả sử trong mọi cặp huấn luyện, câu được thích vừa tốt hơn 1 đơn vị vừa dài hơn 1 đơn vị. Mô hình chấm điểm r = w₁ × chất lượng + w₂ × độ dài chỉ thấy tổng w₁ + w₂. Các nghiệm (1, 0), (0, 1) và (0,5; 0,5) khớp dữ liệu y như nhau. Dữ liệu **không thể** cho biết nghiệm nào đúng.

Với nghiệm (0,5; 0,5), thử một cặp mới: câu dài dòng kém hơn 1 đơn vị chất lượng nhưng dài hơn 3. Hiệu điểm là −0,5 + 1,5 = +1. Câu kém thắng. Accuracy trên tập giữ riêng cùng phân phối vẫn 100%, vì tập đó cũng có mối tương quan ấy.

Cách phát hiện là tạo các cặp phá tương quan: câu ngắn mà tốt so với câu dài mà kém, hoặc cùng một câu có thêm đoạn lặp vô ích. Cách sửa tốt nhất là thêm các cặp như vậy vào dữ liệu. Phạt độ dài ở cuối chỉ sửa một đường tắt đã biết, trong khi định dạng, giọng tự tin hay danh sách gạch đầu dòng có thể là đường tắt tiếp theo.

# simpo-objective
## Biên γ chỉnh được bao nhiêu cặp còn bị đẩy
SimPO vẫn đẩy một cặp cho tới khi độ chênh vượt biên. Lấy một cặp có β × chênh lệch = 0,8, tức câu thắng đã hơn. Trọng số gradient là σ(γ − 0,8).

- γ = 0: trọng số 0,310.
- γ = 0,6: trọng số 0,450.
- γ = 2: trọng số 0,769.

Biên lớn làm mô hình coi một cặp đã xếp đúng như chưa đủ, và tiếp tục đẩy mạnh. Với cặp khó, chênh lệch = −3, ba trọng số là 0,953; 0,973 và 0,993, gần như nhau. Vậy γ chủ yếu tác động lên các cặp **đã đúng nhưng chưa rõ**.

Vì SimPO không có mô hình tham chiếu để giữ lại, γ lớn kéo dài có thể đẩy mô hình đi xa. Khi tăng γ, hãy theo dõi ba thứ: tỉ lệ cặp đã vượt biên, log-probability trung bình của câu thắng, và chất lượng ở những tác vụ ngoài dữ liệu sở thích. β và γ cũng đi cùng nhau: tăng gấp đôi β mà giữ γ tương đương thu nhỏ một nửa biên tính theo chênh lệch.

# st-likelihood
## 20 lần đạt cả 20: bạn biết được gì?
Mô hình vượt 20/20 bài kiểm tra. Ước lượng hợp lý cực đại nói tỉ lệ đạt là 100%. Nhưng bạn có dám nói nó sẽ không bao giờ trượt?

Với prior đều Beta(1, 1), posterior là Beta(21, 1), trung bình 21/22 ≈ 0,955. Cận dưới 95% một phía là 0,05^(1/21) ≈ 0,867. Xác suất mười bài **kế tiếp** đều đạt là 21/31 ≈ 0,677. Vậy ngay cả sau 20 lần hoàn hảo, có khoảng một phần ba khả năng thấy ít nhất một lần trượt trong mười bài tới.

Con số thứ ba thường hữu ích nhất cho quyết định, vì nó trả lời câu hỏi về tương lai thay vì về tham số. Prior đều cũng là một giả định. Nếu các mô hình tương tự thường đạt khoảng 80%, một prior quanh 0,8 sẽ kéo các kết quả này xuống. Khi dữ liệu ít, hãy báo kết quả với hai prior hợp lý để người đọc thấy phần nào đến từ dữ liệu.

# tf-attention-backward
## Attention quá chắc chắn thì ngừng học
Hai key có điểm hơn nhau 8. Softmax cho key thắng xác suất 0,99966. Đạo hàm của xác suất ấy theo điểm là p(1 − p) ≈ 0,000335. Nếu hai điểm bằng nhau, đạo hàm là 0,25, lớn hơn khoảng 750 lần.

Nếu head đang nhìn đúng chỗ thì không sao. Nếu nhìn sai, tín hiệu sửa cũng bị nhân với số rất nhỏ này, nên rất khó quay lại. Đây là lý do chia điểm cho √d. Với các tọa độ độc lập có phương sai 1, dot product 64 chiều có độ lệch chuẩn 8. Không chia thì khoảng cách cỡ 8 là chuyện bình thường ngay từ lúc khởi tạo. Chia cho √64 đưa độ lệch chuẩn về 1.

Khi huấn luyện, norm của Q và K vẫn có thể lớn dần và đưa softmax trở lại vùng này. Một số mô hình chuẩn hóa Q và K trước khi nhân để chặn điều đó. Dấu hiệu cần theo dõi là entropy của attention theo từng head: nhiều head rơi về gần 0 cùng lúc là chỗ đáng xem.

# bp-graph
## Tiết kiệm bộ nhớ bằng cách tính lại
Mạng 64 tầng cần giữ kết quả trung gian của cả 64 tầng để dùng cho backward. Thay vào đó, chỉ lưu 8 mốc, cách nhau 8 tầng. Khi backward tới một đoạn, chạy lại forward đoạn đó từ mốc gần nhất.

Bộ nhớ đỉnh là 8 mốc cộng 8 tầng đang tính lại, tức 16 thay cho 64. Cái giá là khoảng một lượt forward thêm. Nếu backward tốn khoảng gấp đôi forward, tổng công việc tăng từ 3 lên 4 đơn vị, tức chậm hơn khoảng 33%.

$$\text{bộ nhớ}(s)=\frac{L}{s}+s,\qquad \text{nhỏ nhất khi } s=\sqrt L$$

Với L = 64, s = 8 cho 16. Với s = 4 là 20, s = 16 cũng là 20. Vì vậy cách đặt mốc theo căn bậc hai là điểm khởi đầu tốt. Trong Transformer, người ta thường đặt mốc ở ranh giới khối và chọn khối nào tính lại theo bộ nhớ thật. Phần tính lại phải dùng đúng cùng dropout mask như lần đầu, nếu không gradient sẽ thuộc về một phép tính khác.

# sd-constraints
## Khi cú pháp đã quyết định, đừng hỏi mô hình
Một JSON có khóa cố định: `{"name": "...", "age": ...}`. Giả sử đầu ra dài 60 token, trong đó 35 token là dấu ngoặc, khóa và dấu phẩy mà schema đã quyết định. Tại những vị trí đó mặt nạ chỉ còn một lựa chọn, nên xác suất sau chuẩn hóa bằng 1.

Chạy mô hình 35 lần để nhận câu trả lời đã biết là lãng phí. Ta có thể chèn thẳng cả đoạn bắt buộc rồi cho mô hình đọc một lượt để cập nhật cache. Số lượt nối tiếp giảm từ 60 xuống khoảng 25 cộng vài lượt đọc đoạn chèn. Kỹ thuật này thường gọi là jump-forward.

Cần cẩn thận ở mép đoạn chèn. Cùng một chuỗi ký tự có thể được tách thành token theo nhiều cách. Nếu chèn đoạn theo một cách tách mà mô hình ít thấy khi huấn luyện, các token sau có thể kém đi. Cách an toàn là tokenize lại phần gần mép và so log-probability với đường sinh bình thường trên một bộ mẫu.

# pb-events
## Thắng ở từng nhóm, thua ở tổng
Mô hình A đúng 83/100, mô hình B đúng 43/100. A hơn hẳn? Tách theo độ khó:

- Bài dễ: A đúng 81/90 (90%), B đúng 10/10 (100%).
- Bài khó: A đúng 2/10 (20%), B đúng 33/90 (36,7%).

B tốt hơn ở **cả hai** nhóm. A thắng tổng vì được giao toàn bài dễ. Đây là nghịch lý Simpson. Không có mâu thuẫn nào: tỉ lệ tổng là trung bình có trọng số, và hai mô hình dùng hai bộ trọng số khác nhau.

Nếu cho cả hai làm cùng tập gồm một nửa bài dễ, một nửa bài khó, A được 55% và B được 68,3%. Tình huống này xuất hiện khi so điểm từ hai hệ thống phục vụ hai nhóm người dùng khác nhau, hoặc khi router gửi câu khó cho mô hình lớn. Trước khi so hai tỉ lệ, hãy hỏi: hai bên có gặp cùng loại câu hỏi không?

# tm-selection-bias
## Bộ lọc làm đổi tỉ lệ các miền
Một batch có 1000 token toán và 1000 token code. Bộ lọc bỏ những token lệch nhiều giữa hai lần tính log-probability. Nó bỏ 5% token toán và 40% token code. Còn lại 950 và 600.

Tỉ lệ toán trong batch tăng từ 50% lên 61,3%. Không ai chỉnh trọng số nhiệm vụ, nhưng mô hình giờ học toán nhiều hơn code hơn một lần rưỡi. Nếu code khó hơn và cần tín hiệu nhiều hơn, bộ lọc đang làm điều ngược với mong muốn.

Có thể chuẩn hóa loss riêng trong từng miền rồi cộng theo tỉ lệ đã định. Cách này giữ được trọng số giữa các miền, nhưng không sửa được độ lệch **bên trong** miền code: những token bị bỏ thường là token khó. Hãy báo tỉ lệ bị lọc theo miền, theo vị trí trong câu và theo mức tự tin. Một con số lọc chung 22,5% che mất toàn bộ câu chuyện này.

# kl-estimation-audit
## Không thấy trong 1000 mẫu không có nghĩa là không có
Một token có xác suất 0,001 dưới student. Teacher gần như cấm nó, cho 10⁻⁹. Phần đóng góp của token này vào reverse KL là 0,001 × ln(0,001/10⁻⁹) = 0,001 × 13,8 ≈ 0,0138 nat. Nếu KL ở các token khác tổng cộng 0,01, token hiếm này chiếm hơn một nửa.

Lấy 1000 mẫu, xác suất không gặp nó lần nào là 0,999¹⁰⁰⁰ ≈ 36,8%. Hơn một phần ba số lần đo, bạn báo KL khoảng 0,01 và yên tâm. Để có 95% cơ hội gặp ít nhất một lần, cần 2995 mẫu.

$$n\ge\frac{\ln 0{,}05}{\ln 0{,}999}\approx 2994{,}2$$

Gặp một lần cũng chưa đủ để ước lượng chính xác. Khi có đủ phân phối trên từ vựng, hãy cộng trực tiếp và vấn đề biến mất ở mức từng tiền tố. Khi buộc phải lấy mẫu, hãy báo giá trị log-ratio lớn nhất đã gặp và xem ước lượng đổi thế nào khi số mẫu tăng gấp đôi.

# opt-dynamics
## Tắt gradient, quả bóng còn lăn bao xa?
Momentum cộng dồn vận tốc theo v ← 0,9v + g. Giả sử vận tốc đang là 1 và từ giờ gradient bằng 0. Các bước tiếp theo đi 0,9; 0,81; 0,729... Tổng quãng đường còn lại là 0,9/(1 − 0,9) = 9 lần learning rate.

Điều này giải thích vì sao momentum thường vượt quá đáy rồi quay lại. Với β = 0,99, quãng trượt là 99 lần. Cũng công thức ấy cho biết khi gradient giữ nguyên bằng 1, vận tốc tiến tới 1/(1 − 0,9) = 10. Vì vậy trong quy ước này, đổi β từ 0,9 sang 0,99 mà giữ learning rate đồng nghĩa bước dài hiệu dụng tăng 10 lần.

Khi đổi dữ liệu hoặc nhiệm vụ giữa chừng, vận tốc cũ vẫn đẩy theo hướng nhiệm vụ trước trong vài chục bước. Vì thế, lúc bắt đầu giai đoạn mới, "giữ hay xóa trạng thái optimizer" là một lựa chọn cần ghi lại. Quy ước EMA với hệ số (1 − β) trước g có vận tốc nhỏ hơn 10 lần, nên learning rate của hai quy ước không chép sang nhau được.

# od-sequence-gradients
## Lệch 1% mỗi bước, 87% ở cả câu
Student học từ câu của teacher nên quen với các tiền tố teacher viết. Khi tự viết, giả sử mỗi token có 1% khả năng đưa nó tới một tiền tố lạ. Sau 200 token, xác suất đã lạc ít nhất một lần là 1 − 0,99²⁰⁰ ≈ 0,866.

Con số này chưa nói rằng câu sẽ sai. Nó nói phần lớn câu dài sẽ đi qua nơi student **chưa từng được dạy**. Nếu gặp tiền tố lạ mà nó vẫn biết quay lại, thiệt hại nhỏ. Nếu một bước lạ kéo theo bước lạ tiếp, lỗi dồn lên.

On-policy distillation cho teacher chấm đúng những tiền tố lạ đó. Vì vậy lợi ích thường rõ hơn ở câu dài hơn là câu vài token. Có thể kiểm tra điều này bằng cách chia chất lượng theo độ dài. Nếu khoảng cách giữa hai cách chưng cất không tăng theo độ dài, có lẽ vấn đề chính nằm ở chỗ khác, chẳng hạn student thiếu sức chứa.

# sd-sequences
## Xác suất kết thúc quyết định độ dài
Nếu tại mỗi bước mô hình có xác suất 0,01 sinh token kết thúc, độ dài trung bình là 1/0,01 = 100 token. Khoảng 4,9% số câu dài quá 300. Nếu bạn cắt ở 256 token, 7,6% số câu bị cắt trước khi xong.

Một thay đổi nhỏ có tác động lớn. Giảm xác suất kết thúc từ 0,01 xuống 0,005 làm độ dài trung bình tăng gấp đôi. Đó là lý do mô hình sau RL đôi khi viết dài hẳn dù nội dung không khác nhiều. Nó cũng giải thích vì sao phạt lặp áp nhầm lên token kết thúc hoặc xuống dòng có thể làm câu dài bất thường.

Các câu bị cắt không giống các câu tự dừng. Tính điểm trung bình trên những câu đã xong sẽ bỏ qua các câu dài nhất, thường là bài khó. Hãy luôn báo tỉ lệ bị cắt bên cạnh độ dài và điểm. Xác suất kết thúc thật thay đổi theo vị trí và nội dung, nên phép tính với một hằng số chỉ là mốc để suy luận.

# sd-decisions
## Bỏ phiếu giúp mô hình khá và hại mô hình kém
Câu hỏi có hai đáp án. Mỗi lần sinh đúng với xác suất p, các lần độc lập. Lấy ba lần rồi chọn đáp án đa số.

- p = 0,6: một lần 0,6, ba lần 0,648, năm lần 0,683.
- p = 0,4: một lần 0,4, ba lần 0,352, năm lần 0,317.

Bỏ phiếu khuếch đại xu hướng có sẵn. Trên câu mà mô hình thường sai, càng nhiều phiếu càng chắc chắn sai. Trung bình cả bộ đề có thể tăng trong khi nhóm câu khó tệ đi.

Khi có nhiều đáp án sai khác nhau, tình hình dễ hơn. Nếu đáp án đúng chiếm 40% và các đáp án sai phân tán, mỗi cái dưới 10%, đa số vẫn chọn đúng. Vậy điều kiện là đáp án đúng phải **phổ biến hơn từng đáp án sai**, không cần vượt 50%. Các lần sinh từ cùng một mô hình cũng chia sẻ hiểu nhầm, nên lợi ích thật thường thấp hơn phép tính độc lập này.

# bp-autograd
## Quên xóa gradient: bước thứ hai đi sai bao nhiêu?
Lấy loss L = ½θ², bắt đầu ở θ = 2 với learning rate 0,4. Gradient là θ. Bước một: θ = 2 − 0,4 × 2 = 1,2. Bước hai đúng: gradient 1,2, θ = 1,2 − 0,48 = 0,72.

Nếu quên xóa, bộ nhớ gradient còn 2 từ bước trước và cộng thêm 1,2 thành 3,2. Bước hai thành θ = 1,2 − 1,28 = −0,08. Tình cờ gần đáy hơn! Vì vậy lỗi này không phải lúc nào cũng làm loss xấu ngay. Bước ba dùng gradient 3,2 − 0,08 = 3,12 và nhảy tới −1,33, xa đáy hơn hẳn.

Quên xóa hoạt động như momentum với β = 1: vận tốc không bao giờ giảm nên quỹ đạo dao động mãi. Cộng dồn cũng có lúc là chủ ý. Khi chia một batch lớn thành bốn phần, bạn gọi backward bốn lần rồi mới cập nhật. Lúc đó phải chia loss cho 4, nếu mỗi phần đã lấy trung bình riêng và các phần bằng nhau. Hãy viết rõ trong code chỗ nào cộng dồn là cố ý.
