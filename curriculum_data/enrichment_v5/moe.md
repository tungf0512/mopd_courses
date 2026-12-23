# moe-origins
## Hai chuyên gia cùng sửa một lỗi, và cả hai cùng hỏng
Có một điểm dữ liệu với đáp án d = 1. Hai chuyên gia dự đoán: người thứ nhất nói 0,8, người thứ hai nói 0. Một bộ điều phối chia đều cho hai bên, mỗi bên 0,5. Ta muốn chỉnh cả hai để lần sau dự đoán tốt hơn. Câu hỏi nghe đơn giản: ai phải thay đổi, và thay đổi bao nhiêu?

Cách tự nhiên nhất là cộng hai dự đoán theo trọng số rồi so với đáp án. Đầu ra chung là 0,5 × 0,8 + 0,5 × 0 = 0,4. Phần dư là 0,6. Đạo hàm của lỗi bình phương gửi về mỗi chuyên gia đúng bằng phần dư chung nhân với trọng số của người đó, tức 0,6 × 0,5 = 0,3 cho cả hai. Người thứ nhất vốn gần đúng vẫn bị đẩy lên, vì phải bù cho phần thiếu của người thứ hai. Sau vài bước, hai chuyên gia ràng buộc nhau. Đổi một người là người kia phải đổi theo.

Đây là quan sát mở đầu bài [Adaptive Mixtures of Local Experts](https://doi.org/10.1162/neco.1991.3.1.79) của Jacobs, Jordan, Nowlan và Hinton năm 1991. Họ muốn mỗi chuyên gia nhận một phần của bài toán, thay vì cả nhóm cùng vá một chỗ.

## Đổi câu hỏi: ai đã sinh ra điểm này?
Thay vì cộng các dự đoán, ta giả định mỗi điểm dữ liệu do **một** chuyên gia sinh ra. Bộ điều phối chọn chuyên gia i với xác suất gᵢ, rồi chuyên gia đó sinh ra đáp án quanh dự đoán μᵢ của mình với độ lệch chuẩn σ.

$$p(d\mid x)=\sum_i g_i(x)\,\mathcal N(d;\mu_i(x),\sigma^2),\qquad h_i=\frac{g_i\,\mathcal N(d;\mu_i,\sigma^2)}{\sum_j g_j\,\mathcal N(d;\mu_j,\sigma^2)}$$

Con số hᵢ là **trách nhiệm** của chuyên gia i với điểm này, tính bằng công thức Bayes sau khi đã nhìn đáp án. Gradient của log-likelihood theo μᵢ là hᵢ(d − μᵢ)/σ². Hai chỗ thay đổi so với cách cũ. Phần dư bây giờ là của riêng từng người, và trọng số là trách nhiệm sau khi đã thấy đáp án.

Với σ = 0,5 trên ví dụ mở đầu, sai số riêng là 0,2 và 1,0. Hai mật độ tỉ lệ với exp(−0,08) và exp(−2), nên trách nhiệm là 0,872 và 0,128. Lực đẩy lên người thứ nhất là 0,698, lên người thứ hai là 0,511. Người thứ hai sai gấp năm lần mà bị kéo nhẹ hơn. Điểm này được coi là "việc của người thứ nhất", nên người thứ hai được để yên cho những điểm khác.

## Chuyên môn hóa tự xuất hiện
Vòng lặp tự củng cố từ đó. Ai đang giỏi hơn một chút ở một vùng thì nhận nhiều trách nhiệm hơn ở vùng ấy, học thêm về nó, rồi càng giỏi hơn. Lab dùng dữ liệu có hai nửa: bên trái đáp án quanh −1, bên phải quanh +1. Hai chuyên gia khởi đầu gần như giống nhau. Sau một vòng EM, hai trung bình đã tách về +0,591 và −0,491. Vài vòng nữa chúng nằm ở +1,05 và −0,95. Log-likelihood tăng từ −16,99 lên −7,46 rồi −2,006. Xác suất bộ điều phối gửi nửa trái cho đúng người đi từ 0,768 lên 0,996 rồi xấp xỉ 1.

EM ở đây gồm hai nhịp mà bạn đã gặp ở mô hình trộn Gaussian. Nhịp E tính trách nhiệm. Nhịp M cho mỗi chuyên gia hồi quy có trọng số trên phần của mình, và cho bộ điều phối học bắt chước trách nhiệm. Bài [Hierarchical Mixtures of Experts and the EM Algorithm](https://doi.org/10.1162/neco.1994.6.2.181) của Jordan và Jacobs năm 1994 xếp nhiều bộ điều phối thành cây và chứng minh cách học này. Mỗi vòng EM không bao giờ làm log-likelihood giảm. Nó vẫn có thể dừng ở một nghiệm địa phương xấu, ví dụ một chuyên gia ôm hết dữ liệu.

## Từ 1991 tới một lớp trong Transformer
MoE trong các LLM hiện nay giữ hình dáng ấy và đổi khá nhiều thứ bên trong. Bốn khác biệt nên nhớ:
- **Vị trí.** Năm 1991 cả mô hình là một hỗn hợp. Bây giờ mỗi lớp feed-forward được thay bằng một hỗn hợp riêng, nên một câu đi qua hàng chục lần chọn chuyên gia.
- **Độ thưa.** Trước kia mọi chuyên gia đều chạy rồi mới cộng. Từ [bài báo năm 2017 của Shazeer và cộng sự](https://arxiv.org/abs/1701.06538), chỉ k chuyên gia có điểm cao nhất được chạy. Mục tiêu chuyển từ chia bài toán sang có nhiều tham số mà không tốn thêm phép tính.
- **Cách kết hợp.** Đầu ra của k chuyên gia được cộng lại theo trọng số, đúng kiểu hợp tác mà bài 1991 phê bình. Không có trách nhiệm hᵢ, vì không ai có đáp án riêng cho một lớp ở giữa mạng.
- **Đơn vị.** Router quyết định cho từng token, không cho cả câu hay cả chủ đề.

Vì thế nên cẩn thận với chữ "chuyên gia". Trong LLM, một expert thường không ứng với môn toán hay tiếng Pháp. Nhiều phân tích thấy expert bị chi phối bởi dạng token và cú pháp hơn là chủ đề. Muốn khẳng định một expert "biết toán", bạn phải tắt nó đi rồi đo, và so với việc tắt một expert ngẫu nhiên.

## Khi nào chia theo chuyên gia có lợi?
Hãy nghĩ tới hai điều kiện. Thứ nhất, dữ liệu phải có cấu trúc tách được: hai vùng cần hai quy luật khác nhau, và nhìn đầu vào là biết mình ở vùng nào. Nếu hai quy luật chồng lên nhau trên cùng một đầu vào, bộ điều phối chỉ có thể nói 50/50, và mô hình trở thành phân phối hai đỉnh. Thứ hai, mỗi chuyên gia phải nhận đủ dữ liệu. Chia 1.000 mẫu cho 100 chuyên gia thì mỗi người chỉ còn khoảng 10 mẫu.

Điều kiện thứ hai giải thích vì sao phần còn lại của chương dành nhiều chỗ cho cân bằng tải. [MX2](lesson:moe-router-gradient) xem router top-k nhận gradient ra sao khi các expert không được chọn hoàn toàn im lặng. [MX3](lesson:moe-load-balance) xử lý chuyện vài expert ôm hết token. [B5](lesson:b-moe) là phần nhập môn nếu bạn cần ôn cấu trúc lớp.

## Một nhầm lẫn đáng tránh
Trách nhiệm hᵢ dùng đáp án nên chỉ có lúc huấn luyện. Lúc dự đoán ta chỉ có gᵢ. Nếu báo cáo một mô hình hỗn hợp bằng cách gán mỗi điểm cho chuyên gia có h lớn nhất, bạn đã nhìn đáp án trước khi chọn người trả lời, và con số sẽ đẹp giả tạo. Hãy luôn chấm bằng p(d | x) tính từ g.

# moe-router-gradient
## Expert số 3 đổi đầu ra từ 3 thành 30 mà không ai hay
Một lớp MoE có bốn expert. Router cho bốn điểm số, softmax ra 0,549, 0,333, 0,091 và 0,027. Lớp chỉ chạy hai expert đầu, chuẩn hóa lại trọng số rồi cộng. Đầu ra bằng 0,6225.

Bây giờ thay expert số 3 bằng một expert khác hẳn, đầu ra gấp mười. Đầu ra của lớp vẫn là 0,6225. Loss không đổi. Gradient về router không đổi. Nếu expert mới ấy thật ra là lời giải tốt nhất cho token này, quá trình huấn luyện không có cách nào biết. Bài này đi theo tín hiệu học từ loss về router để thấy nó dừng ở đâu.

## Top-k làm hai việc cùng lúc
Router tính điểm z = Wx, một số cho mỗi expert. Sau đó có hai bước mà ta hay gộp làm một. Bước rời rạc chọn tập S gồm k điểm cao nhất. Bước liên tục tính trọng số trên tập ấy.

$$y=\sum_{i\in S}w_i\,f_i(x),\qquad w_i=\frac{e^{z_i}}{\sum_{j\in S}e^{z_j}},\qquad \frac{\partial y}{\partial z_i}=w_i\,(f_i(x)-y)\ \text{ nếu } i\in S$$

Đạo hàm chỉ đi qua bước liên tục. Ở bước rời rạc, dịch điểm số một chút thì tập S giữ nguyên, nên đạo hàm bằng 0 gần như khắp nơi. Đúng ngay ranh giới, đầu ra nhảy bậc và không có đạo hàm.

Công thức nói một điều gọn: expert có đầu ra tốt hơn trung bình của nhóm thì được tăng điểm. Đây là so sánh **trong nhóm đã chọn**. Với k = 1, trọng số luôn bằng 1, fᵢ = y, và gradient về router bằng đúng 0. Vì vậy các thiết kế top-1 như [Switch Transformer](https://arxiv.org/abs/2101.03961) nhân đầu ra với xác suất softmax tính trên **mọi** expert, để router còn có đường nhận tín hiệu.

## Tính bằng tay: hai cách chuẩn hóa, hai tín hiệu
Lab tính gradient của loss theo bốn điểm số trên cùng ví dụ. Với cách chuẩn hóa lại trong top-2, kết quả là 0,235, −0,235, 0 và 0. Expert 3 và 4 nhận đúng số 0. Với cách dùng xác suất softmax đầy đủ mà không chuẩn hóa lại, kết quả là 0,2476, −0,1828, −0,0498 và −0,015. Hai expert ngoài nhóm bây giờ có tín hiệu.

Đừng vội mừng. Tín hiệu ấy chỉ đến từ mẫu số chung của softmax: kéo điểm của người trong nhóm xuống thì điểm tương đối của người ngoài nhóm tăng. Nó không chứa thông tin nào về việc expert 3 giỏi hay dở, vì expert 3 chưa hề chạy. Router biết "người đang chọn làm chưa tốt", nhưng không biết "người kia sẽ làm tốt hơn".

Bạn có thể nhận ra tình huống này từ [bandit](lesson:rl-bandits): chỉ thấy kết quả của cánh tay đã kéo. Muốn biết các cánh tay khác, phải thử chúng.

## Thử bằng nhiễu
Shazeer và cộng sự thêm nhiễu Gaussian vào điểm số trước khi lấy top-k, với độ lớn do chính mạng học. Trong lab, expert 3 kém ngưỡng vào nhóm một đoạn nhất định. Xác suất nó được chọn theo độ lớn nhiễu là 0 khi nhiễu 0,1, khoảng 0,035 khi nhiễu 0,5, 0,224 khi nhiễu 1 và 0,383 khi nhiễu 2. Nhiễu càng lớn thì càng khám phá nhiều, và càng hay gửi token tới người không hợp.

Nhiễu có thêm một tác dụng ít được nhắc: nó làm xác suất được chọn thành một hàm trơn của điểm số. Nhờ vậy loss cân bằng tải trong bài 2017 mới có đạo hàm. Nhiều mô hình mới bỏ hẳn nhiễu và dựa vào cách khác để không expert nào bị bỏ quên, sẽ gặp ở MX3.

## Người giàu càng giàu
Không có khám phá thì chuyện gì xảy ra? Expert được chọn nhiều sẽ được huấn luyện nhiều, tốt lên, rồi được chọn nhiều hơn. Lab mô phỏng một nhóm expert bắt đầu bằng nhau và cho mỗi người giỏi lên theo số token đã nhận. Khi router quyết định gần như tất định, phần token của expert dẫn đầu lên tới 0,995. Với nhiễu 1, con số còn 0,88. Với nhiễu 5, còn 0,565. Hiện tượng này được gọi là sụp router. Tham số vẫn nằm trong bộ nhớ, nhưng phần lớn không ai dùng.

Sụp router đáng sợ vì loss vẫn giảm bình thường. Bạn chỉ thấy nó khi vẽ tải của từng expert theo thời gian.

## Điểm số sát nhau thì lựa chọn mong manh
Có một hệ quả nữa cho hệ thống. Giả sử hai expert ở ranh giới top-k hơn nhau 0,006, và sai số số học trên điểm số cỡ 0,01. Xác suất thứ tự bị đảo là 0,274. Nếu khoảng cách là 0,085 thì xác suất này gần như bằng 0. Đảo thứ tự nghĩa là chạy một expert khác, tức một hàm khác, dù đầu vào chỉ lệch ở chữ số thứ ba.

Phần lớn token nằm xa ranh giới và an toàn. Nhưng một câu có hàng nghìn token đi qua hàng chục lớp, nên chuyện hiếm trên từng lần chọn trở thành chuyện thường trên cả câu. [MX5](lesson:moe-rl-replay) cho thấy điều này làm hỏng RL ra sao.

## Danh sách kiểm tra khi đọc một lớp MoE
- Trọng số chuẩn hóa trong nhóm hay trên mọi expert? Câu trả lời quyết định expert ngoài nhóm có nhận gradient không.
- Có nhiễu không, và nhiễu có tắt khi suy luận không? Nếu có, tập expert lúc huấn luyện khác lúc phục vụ.
- Với k = 1, router lấy gradient từ đâu?
- Có biểu đồ tải theo expert và theo lớp không? Trung bình trên mọi lớp có thể che một lớp đã sụp.

Bài [ST-MoE](https://arxiv.org/abs/2202.08906) bổ sung một loại sự cố khác: điểm số router lớn dần làm huấn luyện mất ổn định, và họ phạt độ lớn của logit để kìm lại. Lab của bài này bỏ qua hiện tượng đó. Nó cũng dùng expert là các hằng số để bạn tính lại được bằng tay, nên các tỉ lệ trong mô phỏng chỉ minh họa chiều hướng.

# moe-load-balance
## Tám token, bốn cửa, một hàng dài
Router vừa chọn chỗ cho tám token: năm token muốn vào expert 1, hai vào expert 2, một vào expert 3, và không ai vào expert 4. Bốn expert nằm trên bốn GPU. GPU thứ nhất tính năm phần việc, GPU thứ tư ngồi chơi. Cả bốn phải chờ nhau trước khi sang lớp tiếp theo, nên thời gian của lớp do GPU bận nhất quyết định.

Phần cứng thích các khối có kích thước cố định. Vì vậy các hệ thống như [GShard](https://arxiv.org/abs/2006.16668) và Switch cấp cho mỗi expert một sức chứa C biết trước:

$$C=\left\lceil \text{CF}\cdot\frac{k\,T}{E}\right\rceil,\qquad \mathcal L_{\text{aux}}=E\sum_{i=1}^{E}f_i\,P_i$$

T là số token, E là số expert, k là số expert mỗi token, CF là hệ số dự phòng. Ký hiệu fᵢ là phần token thật sự gửi tới expert i, Pᵢ là xác suất router trung bình dành cho nó.

## Chọn sức chứa là chọn loại lãng phí
Với tải 5, 2, 1, 0 và k = 1, lab cho bốn dòng:
- CF = 1,0: sức chứa 2. Có 3 token bị rơi và 3 chỗ trống.
- CF = 1,5: sức chứa 3. Rơi 2, trống 6.
- CF = 2,0: sức chứa 4. Rơi 1, trống 9.
- CF = 2,5: sức chứa 5. Không rơi, trống 12.

Token bị rơi không biến mất. Nó đi qua đường nối tắt và không được lớp này xử lý. Chỗ trống thì vẫn tốn thời gian vì ma trận đã cấp phát. Không có CF nào miễn phí khi tải lệch như vậy. Chỗ cần sửa là độ lệch của tải.

Rơi token còn gây một rắc rối khó thấy: token nào bị rơi tùy vào **các token khác trong cùng batch**. Cùng một câu, ghép với hàng xóm khác, cho ra kết quả khác. Nếu bạn đang làm RL hoặc cần tái lập kết quả, hãy hỏi hệ thống phục vụ có rơi token hay không.

## Loss phụ: đẩy cho đều
Cách thứ nhất là thêm một loss phạt sự lệch. Với ví dụ trên, loss phụ của Switch là 1,400, còn khi mọi thứ đều nhau thì bằng 1,000. Thoạt nhìn 1 là giá trị nhỏ nhất và ta chỉ việc kéo xuống.

Thật ra công thức có lỗ hổng. Lấy f = (1, 0, 0, 0), tức mọi token dồn vào expert 1, còn P đều nhau ở 0,25. Khi đó loss phụ cũng bằng đúng 1,000. Trường hợp này xảy ra khi expert 1 luôn hơn các expert khác một chút rất nhỏ: xác suất gần đều mà argmax luôn chọn một người. Vì vậy đừng chỉ theo dõi giá trị loss phụ. Hãy vẽ f.

Loss phụ còn kéo ngược với việc học. Nó bảo router "chia đều" kể cả khi dữ liệu thật sự cần lệch. Hệ số lớn thì tải đẹp mà chất lượng giảm, hệ số nhỏ thì ngược lại. Mỗi mô hình phải dò lại.

## Cân bằng không cần loss phụ
[DeepSeek](https://arxiv.org/abs/2408.15664) đề xuất một cách khác. Mỗi expert có một độ lệch bᵢ chỉ dùng khi **chọn** top-k, không dùng khi tính trọng số. Sau mỗi bước, expert quá tải bị trừ một lượng γ, expert thiếu tải được cộng γ. Không có gradient nào từ việc cân bằng đi vào tham số.

Bạn có thể xem nó như một bộ điều nhiệt. Bước chỉnh γ quá nhỏ thì phản ứng chậm, quá lớn thì dao động. Lab đo mức quá tải lớn nhất so với trung bình trong các bước cuối: không chỉnh là 0,93; γ = 0,0001 còn 0,56; γ = 0,001 còn 0,14; γ = 0,01 là 0,16; γ = 0,1 lại lên 0,50. Đáy nằm ở giữa. Trị số cụ thể tùy thang đo của logit, nên đừng chép γ từ lab sang mô hình thật.

Kỹ thuật này được dùng trong [DeepSeek-V3](https://arxiv.org/abs/2412.19437). Có hai điều nên để ý. Độ lệch bᵢ là một trạng thái không nằm trong optimizer thông thường, nên phải được lưu cùng checkpoint. Khi fine-tune trên dữ liệu hẹp, tải mục tiêu "đều nhau" có thể không còn là điều bạn muốn.

## Đảo chiều: để expert chọn token
[Expert Choice](https://arxiv.org/abs/2202.09368) lật ngược câu hỏi. Mỗi expert nhìn cả batch rồi lấy đúng C token có điểm cao nhất với mình. Tải luôn đều tuyệt đối. Trong lab, bốn expert mỗi người nhận 2 token.

Giá phải trả nằm ở phía token. Số expert mà tám token nhận được là 3, 2, 2, 1, 0, 0, 0, 0. Một nửa số token không được ai chọn. Có trường hợp đó là điểm mạnh: token khó được nhiều người xử lý hơn. Nhưng trong sinh văn bản tự hồi quy có một vấn đề gốc rễ. Muốn biết expert có chọn token này không, phải so nó với các token khác trong batch, kể cả token **đứng sau**. Lúc sinh từng token, tương lai chưa tồn tại. Vì thế cách này hợp với bộ mã hóa hơn, còn dùng cho giải mã thì phải sửa thêm.

## Đọc biểu đồ tải ra sao?
- Vẽ tải cho **từng lớp**. Trung bình trên 60 lớp có thể đều trong khi hai lớp đã sụp.
- Tách theo loại dữ liệu. Tải đều trên tập huấn luyện trộn nhưng lệch hẳn khi phục vụ toàn mã nguồn là chuyện bình thường, và hệ thống phục vụ phải chịu được.
- Theo dõi phần token bị rơi theo vị trí trong câu. Một số cách cài đặt ưu tiên token đến trước, nên phần cuối câu bị rơi nhiều hơn.
- So với mức ngẫu nhiên. Với batch nhỏ, tải lệch vì may rủi ngay cả khi router hoàn hảo.

Cân bằng tải trả lời câu hỏi "có ai bị bỏ phí không". Nó không nói gì về việc router chọn **đúng** hay chưa. Một router tung đồng xu cũng cân bằng tuyệt đối. Hãy luôn đọc tải cùng với loss.

[MX4](lesson:moe-cost) tính tiếp chuyện tiền: có nhiều tham số nằm im thì rẻ ở đâu và đắt ở đâu.

# moe-cost
## 671 tỉ tham số, mỗi token chỉ dùng 37 tỉ
[DeepSeek-V3](https://arxiv.org/abs/2412.19437) có 671 tỉ tham số nhưng mỗi token chỉ đi qua khoảng 37 tỉ, tức 5,5%. Người bán hàng sẽ nói: chất lượng của mô hình 671 tỉ với giá của mô hình 37 tỉ. Người trả tiền điện sẽ hỏi lại: 671 tỉ ấy nằm ở đâu, và ai chuyển token qua lại giữa chúng?

Cả hai nói đúng một nửa. Bài này tách ba loại chi phí thường bị gộp làm một: phép tính, bộ nhớ và đường truyền.

## Vì sao chia nhỏ expert?
Lấy một lớp feed-forward dày với 134 triệu tham số. Cách thô là nhân bản thành 16 expert cùng cỡ, mỗi token dùng 2. Tổng là 2.147 triệu, phần hoạt động là 268 triệu. Cách mịn là chẻ mỗi expert làm bốn: 64 expert nhỏ, mỗi token dùng 8. Tổng vẫn 2.147 triệu và phần hoạt động vẫn 268 triệu.

Khác biệt nằm ở số cách phối hợp. Chọn 2 trong 16 có 120 cách. Chọn 8 trong 64 có 4.426.165.368 cách. Cùng số phép tính, router được phép pha trộn tinh hơn nhiều. Đó là lập luận của [DeepSeekMoE](https://arxiv.org/abs/2401.06066). Bài này còn giữ vài expert dùng chung cho mọi token, để kiến thức phổ thông không phải chép vào từng expert.

Nhiều cách phối hợp là một tiềm năng, chưa phải một bảo đảm. [Nghiên cứu scaling law cho MoE mịn](https://arxiv.org/abs/2402.07871) đo cụ thể: độ mịn là một siêu tham số có điểm tối ưu, và để expert to bằng lớp feed-forward gốc hầu như không bao giờ là lựa chọn tốt nhất. Chẻ quá mịn thì router và truyền thông lại đắt lên.

## Phép tính rẻ, bộ nhớ thì không
Số phép tính tỉ lệ với phần hoạt động. Bộ nhớ tỉ lệ với **tổng**, vì không biết trước token tiếp theo cần expert nào. 671 tỉ tham số ở 8 bit là khoảng 671 GB trọng số. Không GPU đơn lẻ nào chứa nổi, dù mỗi token chỉ chạm 5,5%.

Có một chi phí nữa ít được nhắc tới: đọc trọng số từ bộ nhớ vào chip. Khi sinh token với batch nhỏ, thời gian đọc trọng số lớn hơn thời gian nhân ma trận. Expert nào có ít nhất một token cần thì phải được đọc trọn vẹn. Lab đếm số expert bị "đánh thức" trong một lớp 256 expert, mỗi token chọn 8:

$$\mathbb E[\text{expert thức}]=E\left(1-\left(1-\frac kE\right)^{B}\right)$$

Batch 1 đánh thức 8 expert. Batch 8 đánh thức 57,4. Batch 32 là 163,3. Batch 128 là 251,6, gần như tất cả. Từ đó trở đi, thêm token gần như không tốn thêm lần đọc nào. Với các hằng số giả định trong lab, chi phí mỗi token giảm từ 286,57 xuống 118,8, 74,15, 27,8 rồi 7,07 micro giây khi batch tăng từ 1 lên 512.

Bài học thực dụng: MoE chỉ rẻ khi gom được nhiều người dùng vào một batch. Chạy một mình trên máy cá nhân, bạn trả gần đủ giá bộ nhớ mà không chia được cho ai. Công thức trên giả định mọi expert được chọn đều nhau và độc lập. Tải thật lệch hơn, nên số expert thức thường ít hơn và vài expert bận hơn nhiều.

## Đường truyền
Nếu các expert nằm trên nhiều GPU, mỗi token phải được gửi tới nơi có expert của nó rồi gửi kết quả về. Với 4.096 token, k = 8, vector 4.096 chiều và 2 byte mỗi số, mỗi chiều phải chuyển 4.096 × 8 × 4.096 × 2 byte, khoảng 0,27 GB cho **một lớp**. Nhân với 60 lớp, hai chiều, rồi thêm lượt backward khi huấn luyện.

Đây là kiểu trao đổi mọi nơi tới mọi nơi, và nó chạy theo đường chậm nhất. Vì vậy các báo cáo MoE dành nhiều trang cho cách đặt expert, giới hạn số node một token được chạm tới, và chồng truyền thông lên tính toán. [S5](lesson:sys-scaling) dạy cách đặt tính toán và truyền thông trên cùng một biểu đồ.

## So với mô hình dày cho công bằng
"MoE tốt hơn mô hình dày" là câu chưa đủ nghĩa. Có ba cách cố định điều kiện, và chúng cho ba kết luận khác nhau:
- **Cùng phép tính mỗi token.** MoE thường thắng, vì có thêm tham số mà không tốn thêm phép nhân.
- **Cùng tổng tham số.** Mô hình dày thường thắng, vì mọi tham số đều được dùng cho mọi token.
- **Cùng chi phí phục vụ thật**, tính bằng tiền trên một triệu token ở lượng người dùng của bạn. Đây là câu hỏi đáng hỏi, và đáp án tùy tải.

Khi đọc một biểu đồ so sánh, tìm xem trục hoành là gì. Nếu trục ghi "tham số hoạt động", tác giả đang chọn cách thứ nhất.

## Chưng cất một MoE
Nếu bạn định dùng một MoE lớn làm teacher, ba loại chi phí trên gợi ý vài quyết định. Chạy teacher theo batch lớn, vì một prompt đơn lẻ đánh thức gần như cùng lượng trọng số trên mỗi token mà không chia được cho ai. Lưu lại xác suất của teacher nếu student sẽ học nhiều vòng trên cùng dữ liệu, còn nếu làm on-policy thì phải chấp nhận gọi lại, [KD2](lesson:kd-estimators) so các cách ước lượng. Student có thể là mô hình dày: xác suất đầu ra không mang theo cấu trúc expert, nên student không cần có router.

Lab dùng hằng số bộ nhớ và tốc độ do mình đặt ra, đủ để thấy hình dạng đường cong. Trước khi mua máy, thay chúng bằng số đo trên phần cứng của bạn.

# moe-rl-replay
## Policy sinh câu trả lời và policy tính gradient là hai hàm khác nhau
Bạn chạy RL trên một mô hình MoE. Máy sinh viết câu trả lời với batch 1 trong khi máy huấn luyện chấm lại cùng câu ấy với batch 8. Trọng số giống hệt nhau. Bạn mong log-xác suất hai bên trùng nhau tới vài chữ số.

Tác giả [iykshani](https://x.com/iykshani/status/2132494929977065958) thử đúng việc này trên mô hình Granite 1 tỉ tham số, 32 expert, mỗi token dùng 8. Ở độ chính xác bf16, chỉ đổi batch từ 1 sang 8 đã khiến 38% token đổi ít nhất một expert trong 24 lớp. Đây là thí nghiệm cá nhân trên một mô hình nhỏ, nhưng cùng hướng với [bài Rollout Routing Replay](https://arxiv.org/abs/2510.11370). Bài đó đo trên Qwen3-30B-A3B: khoảng 10% router chọn khác giữa hai hệ, và 94% token có ít nhất một lớp khác.

## Từ một phần nghìn tới một hàm khác
Với mô hình dày, sai số làm tròn chỉ làm log-xác suất lệch chút ít. [U3](lesson:u-mismatch) đã dạy cách đo và sửa. Với MoE có thêm một bậc thang. Router lấy top-k, nên hai điểm số sát nhau có thể đổi thứ tự khi sai số rất nhỏ, và token đi qua một expert khác.

Con số bf16 cho thấy vì sao chuyện này không hiếm. Quanh giá trị 1,5, hai số bf16 kề nhau cách nhau 0,0078125. Với fp16, khoảng cách là 0,000977, mịn hơn tám lần. Mọi cặp điểm số hơn nhau ít hơn một ô lưới đều có nguy cơ bị xếp sai hoặc hòa nhau.

$$P(\text{ít nhất một lần đổi})=1-(1-p)^{L}$$

Nếu mỗi lớp đổi với xác suất p độc lập, thì 38% sau 24 lớp ứng với p khoảng 1,97%. Thử lại trên số của bài R3: p = 10% và 48 lớp cho 99,4%, trong khi họ đo được 94%. Hai số không khớp cho ta biết các lần đổi **không độc lập**. Chúng dồn vào một số token, có lẽ vì khi một lớp sớm đã đổi thì đầu vào của các lớp sau cũng đổi theo. Đây là một thói quen tốt: dùng công thức độc lập làm mốc, rồi học từ chỗ lệch.

## Replay: chép lại đường đi
Cách sửa rất thẳng. Khi sinh, máy sinh ghi lại mỗi token đã dùng những expert nào ở từng lớp. Khi huấn luyện, trainer bỏ qua bước chọn top-k và dùng danh sách đã ghi. Trọng số trộn wᵢ vẫn tính từ điểm số hiện tại, nên gradient vẫn chảy về router như thường.

Lab dựng một lớp MoE nhỏ và làm tròn điểm số. Ở bf16, 2,8% lần chọn bị đổi và KL trung bình giữa hai bên là 1,33 × 10⁻³. Sau replay, KL còn 1,29 × 10⁻⁴, tức đóng khoảng 90% khoảng cách. Ở fp16, không lần nào bị đổi và KL đã là 2,27 × 10⁻⁶, nên replay không có gì để sửa.

Số đo trên Granite có hình dạng khác: replay đóng 41% khoảng cách ở bf16 và 92% ở fp16, còn đổi cả sang fp16 lẫn replay giảm khoảng cách hơn 70 lần. Vì sao lab và mô hình thật ngược nhau? Trong mô hình thật, bf16 còn gây sai số ở attention, ở chuẩn hóa, ở mọi phép nhân, và replay không động tới những chỗ đó. Khi fp16 dọn bớt các nguồn ấy, phần còn lại chủ yếu là đổi expert, nên replay mới tỏa sáng. Lab chỉ có một nguồn sai số nên không kể được phần chuyện này. Hãy tin số đo hơn lab.

Bài [Defeating the Training-Inference Mismatch via FP16](https://arxiv.org/abs/2510.26788) đi theo hướng thứ nhất: đổi định dạng số để hai bên gần nhau hơn, dù phải canh tràn số vì fp16 có khoảng giá trị hẹp.

## Vì sao RL nhạy hơn huấn luyện thường?
Trong pretraining, đổi expert ở vài token chỉ là chút nhiễu. Trong RL, gradient được viết với giả định mẫu đến từ đúng policy đang lấy đạo hàm. Khi hai policy khác nhau, ước lượng có một độ trôi không liên quan gì tới phần thưởng. [FN4](lesson:fn-score-centering) tách riêng độ trôi đó và chỉ ra nó tự khuếch đại qua nhiều bước.

Bài R3 báo cáo rằng trên MoE, huấn luyện không sửa có thể sụp hẳn, còn khi replay thì chạy ổn định. Đó là kết quả trên các mô hình và cấu hình của họ. Trước khi thêm cả một hệ thống ghi và phát lại, hãy đo ba con số trên mô hình của bạn.

## Ba phép đo, mỗi phép vài phút
- **Tỉ lệ token đổi expert** giữa máy sinh và trainer, tách theo lớp. Nếu lớp đầu đã đổi nhiều, tìm khác biệt ở phần nhúng hoặc ở định dạng số.
- **KL hoặc chênh lệch log-xác suất trung bình**, vẽ cả đuôi. Trung bình nhỏ mà một phần nghìn token lệch 5 nat vẫn đủ làm hỏng tỉ số importance.
- **Phép thử mù**: chạy trainer hai lần với cùng dữ liệu nhưng khác batch. Nếu nó đã lệch với chính mình, đừng đổ lỗi cho máy sinh.

## Giá của replay
Mỗi token phải lưu k chỉ số cho mỗi lớp MoE. Với 48 lớp, k = 8 và 1 byte mỗi chỉ số, đó là 384 byte cho một token. Một rollout 8.000 token tốn khoảng 3 MB. Không nhiều, nhưng phải đi qua mọi khâu: ghép prompt, cắt ngữ cảnh, dùng lại bộ đệm tiền tố. Với bộ đệm tiền tố, đường đi của phần prompt đã tính từ trước cũng phải được lưu theo.

Còn một giới hạn khó hơn. Replay làm trainer lấy đạo hàm của "mô hình với đường đi cố định". Nếu trainer cập nhật nhiều bước trên cùng rollout, đường đi cũ ngày càng xa đường mà mô hình mới sẽ chọn. Khi đó replay giữ cho phép tính nhất quán với lúc sinh, và không hứa hẹn gì về lúc phục vụ. Làm ít bước trên mỗi lô là cách đơn giản nhất để khoảng cách ấy nhỏ.
