# ov-map
## Một dòng phép nhân, cả chục tên gọi
Student đang làm bài và vừa viết "17 × 3 = ". Nó phân vân: 55% viết "51", 40% viết "41", 5% viết "30" để tách thành 30 + 21. Teacher nhìn cùng chỗ ấy và cho 60%, 10%, 30%. Bạn sẽ sửa student thế nào?

Riêng năm 2026 có hàng chục bài báo trả lời câu này, bài nào cũng mang tên kiểu "X-OPD". Đọc liền năm bài là rối, vì mỗi bài đổi một thứ và gọi thứ mình đổi bằng một từ riêng. Bài này đưa bạn một tấm bản đồ để đọc chúng: hai cách viết công thức và sáu chỗ có thể vặn. Gặp một cái tên lạ, hãy hỏi: nó vặn núm nào, và có giữ nguyên năm núm kia không?

Ý chia thành sáu núm lấy từ một bản tổng hợp được chia sẻ trên Xiaohongshu. Còn chi tiết về từng phương pháp trong chương này được đối chiếu lại với chính các bài báo. Hầu hết là bản in trước, chưa được nhiều nhóm làm lại.

## Cùng một chỗ, hai cách tính
Ký hiệu chung cho cả chương: x là đề bài, ŷ là câu student viết, π_θ là student, π_T là teacher, c_T là những gì teacher được nhìn thấy.

Dạng A tính trên cả phân phối. Phần chữ đứng trước chỗ đang xét gọi là tiền tố. Sau mỗi tiền tố, ta so hai bộ xác suất trên một tập token V_t rồi cộng lại.

$$L=\mathbb E_{\hat y\sim\pi_\theta}\Big[\frac1{|\hat y|}\sum_t\sum_{v\in V_t}\text{phần của }v\text{ trong }D(\pi_\theta\,\|\,\pi_T)\Big]$$

Với reverse KL, phần của một token là p·ln(p/q), trong đó p là xác suất student cho, q là xác suất teacher cho. Ba phần ở đây là −0,048 cho "51", +0,555 cho "41" và −0,090 cho "30". Tổng bằng 0,417. Gần như cả khoảng cách nằm ở "41".

Dạng B chỉ chấm token vừa viết. Student viết token nào thì lấy điểm của đúng token đó, rồi dùng điểm ấy như advantage trong policy gradient, không cho gradient chảy qua nó.

$$\hat A_t=\log\pi_T(\hat y_t\mid c_T,\hat y_{<t})-\log\pi_\theta(\hat y_t\mid x,\hat y_{<t})$$

Viết "51" được +0,087. Viết "41" bị −1,386. Viết "30" được +1,792. Giờ lấy trung bình ba điểm theo tần suất student viết chúng: 0,55 × 0,087 − 0,40 × 1,386 + 0,05 × 1,792 = −0,417. Đó là dạng A đổi dấu. [KD2](lesson:kd-estimators) đã chứng minh gradient của chúng cũng bằng nhau về trung bình. Dạng B rẻ hơn nhưng nhiễu: 95% số lần student không viết "30", nên lời khen +1,792 hiếm khi được nói ra.

## Sáu chỗ có thể vặn
Đọc lại hai công thức, bạn sẽ gặp đủ sáu chỗ.
- **① Ai viết tiền tố, và hỏi teacher ở đâu.** Câu do student hiện tại viết, do student ban đầu viết, hay có teacher viết hộ một đoạn. Chấm mọi câu, mọi token, hay chỉ vài chỗ.
- **② Tập token V_t.** Cả từ vựng, vài token đứng đầu, hay đúng một token vừa viết. Dạng B chính là đầu mút của núm này.
- **③ Chiều và dạng của D.** Reverse KL, forward KL, trộn hai chiều, hoặc chỉ giữ thứ tự xếp hạng.
- **④ Teacher từ đâu ra.** Một mô hình lớn, nhiều chuyên gia, checkpoint cũ của chính mình, và nó có quen với kiểu viết của student không.
- **⑤ Teacher nhìn thấy gì.** Đó là c_T: chỉ đề bài, thêm lời giải mẫu, thêm một lời góp ý, hoặc bớt đi phần lịch sử gây nhiễu.
- **⑥ Điểm và phần thưởng thật R.** Giữ nguyên log-tỉ số, chặn nó, hay để kết quả đúng sai can thiệp.

## Vặn từng núm trên cùng một chỗ
Giờ ta giữ nguyên student 55%, 40%, 5% và mỗi lần chỉ đổi một thứ. Đây là số đồ chơi, lab in ra đủ.

Núm ①. Cho teacher viết tiền tố, tức là tách sẵn 17 = 10 + 7 rồi mới tới phép nhân. Ở đó student cho 30%, 10%, 60%, teacher cho 25%, 5%, 70%. Khoảng cách tụt từ 0,417 xuống 0,032. Student không giỏi lên. Ta chỉ dời tới chỗ nó ít sai, nên tật viết "41" không còn được sửa. Đây là chuyện thiếu cảnh ở [OD2](lesson:od-state-coverage).

Núm ②. Chỉ so hai token student thích nhất, "51" và "41". Tổng thành 0,507 nếu cộng thẳng, 0,257 nếu thêm hai số hạng −p + q như ở KD2.5, và 0,228 nếu chia lại cho đủ 1. Ba con số khác nhau cùng mang tên "top-2", đúng cảnh báo của [KL1](lesson:kl-partitions). Cả ba đều không nhắc gì tới "30".

Núm ③. Đổi sang forward KL. Ta so lực kéo lên logit. Reverse KL kéo "51" lên 0,277 và "30" lên 0,110. Forward KL kéo "51" lên 0,050 còn "30" lên 0,250. Phần lực đẩy lên dành cho "30" đi từ 28% tới 83%. Forward KL lo cho token teacher thích mà student gần như bỏ quên, vì lực của nó không nhân với p.

Núm ④. Thay bằng một teacher gần giống student: 60%, 35%, 5%. Khoảng cách còn 0,0056. Không cãi nhau, và cũng không có gì để học.

Núm ⑤. Vẫn teacher cũ, nhưng cho xem lời giải viết theo lối 30 + 21. Nó đổi thành 25%, 5%, 70%. Khoảng cách tăng lên 1,133. Để ý điểm của "51": từ +0,087 thành −0,788. Đáp án đúng bị phạt, chỉ vì lời giải mẫu đi đường khác.

Núm ⑥. Student viết "30" và được khen +1,792, nhưng cuối cùng cả câu sai. Nếu cộng thêm điểm kết quả −1 như cách của MiMo ở [bài 7](lesson:mimo), token này còn +0,792, vẫn được khen. Nếu dựng một cái cổng "câu sai thì chỉ được phạt", nó nhận 0. Cùng là đưa R vào, hai cách cho hai bài học.

## Học mãi ở đây thì về đâu?
Lực ở bước đầu mới là một nửa câu chuyện. Cho student học tới khi đứng yên. Bản gốc và bản forward KL cùng dừng ở đúng 60%, 10%, 30% của teacher, chỉ khác đường đi: sau năm bước, "30" đạt 8,7% với reverse KL và 17,5% với forward KL.

Bản hai token, loại chia lại cho đủ 1, thì không tới được đó. Nó chỉnh cho tỉ số giữa "51" và "41" bằng 6 như teacher, rồi dừng, và "30" tụt từ 5% xuống 3,6%. Token ấy vắng mặt trong phép so, nên bị phần còn lại lấn chỗ. Bản có lời giải thì dừng ở 25%, 5%, 70%.

Vậy có núm chỉ đổi đường đi và độ nhiễu, có núm đổi luôn đích đến.

Một câu hỏi để nghĩ thêm: nhìn từ công thức, ④ và ⑤ đều chỉ thay q bằng một q khác. Nếu hai cách cho ra cùng một q tại mọi chỗ, student có cách nào phân biệt không? Và khi R chấm được từng token, cộng αR vào điểm cũng giống hệt đổi q thành một phân phối tỉ lệ với q·exp(αR), như hộp cuối mục 7.12 đã nói. Sáu núm là sáu chỗ để đặt tay vào, chưa phải sáu chiều độc lập.

## Ba câu hỏi hay bị trộn làm một
Câu "OPD nghĩa là reverse KL trên token lấy mẫu" gộp ba lựa chọn rời nhau.
- **Ai viết tiền tố?** Chữ "on-policy" chỉ nói về điều này, tức núm ①.
- **Chiều KL nào?** Núm ③. [Bài 3](lesson:opd) ở mục 3.3 đã tách nó khỏi câu trên, và [bài 4](lesson:kl) so hai chiều.
- **Tính từ mẫu hay từ cả phân phối?** Núm ②. Nó quyết định nhiễu và bộ nhớ.

Nhầm như vậy là tự nhiên, vì bản cài đặt phổ biến chọn cùng lúc student, reverse và một token, nên ba thứ luôn đi chung. Nhưng bạn có thể lấy tiền tố của student, dùng forward KL và tính trên cả từ vựng. Giai đoạn đầu của BOPD làm đúng như thế.

## Tra nhanh: ai vặn núm nào
- **① [OV2](lesson:ov-rollouts), học ở câu nào, token nào?** Semi-OPD viết câu một lần bằng student ban đầu rồi dùng lại. SR-OPD chỉ xét những đề mà student có cả câu đúng lẫn câu sai, và gửi teacher một câu sai của mỗi đề. DIAL-OPD chỉ học một phần token, bỏ những token mà cả hai bên đều cho xác suất rất thấp.
- **② [OV3](lesson:ov-vocabulary), giữ token nào mà không mất phép sửa?** SparseOPD tính phép sửa trên cả từ vựng rồi mới chọn chỗ sửa mạnh. Khi hai bên khác tokenizer, một bài báo chỉ dạy ở những chỗ hai bên cắt chữ trùng nhau.
- **③ [OV4](lesson:ov-divergence), so bằng thước nào?** EOPD thêm forward KL ở chỗ teacher phân vân. DrOPD thêm nó ở chỗ hai bên lệch nhau nhiều. O³PD chỉ dạy thứ tự các token đứng đầu.
- **④ [OV5](lesson:ov-teacher-fit) và [OV6](lesson:ov-teacher-pool), thầy nào?** Prep-OPD luyện teacher viết tiếp bài dở của student. MOPD-Router chia trọng số teacher ở từng token. Agentic-OPD lấy checkpoint cũ của chính lần chạy RL làm thầy.
- **⑤ [OV7](lesson:ov-self-distill) và [OV8](lesson:ov-agents), cho thầy xem gì?** OPSD cho chính mô hình xem lời giải để tự dạy. BOPD dùng cách đó để tạo teacher, rồi dạy lại một student mới mà không cần lời giải nữa. State-OPD giấu phần suy nghĩ cũ của student khỏi teacher. HINT đưa một lời góp ý ngắn cho từng lượt.
- **⑥ [OV9](lesson:ov-rewards), đúng sai chen vào đâu?** OPDVR dùng cổng như ở trên. Residual Advantage để bộ chấm định điểm cả câu, teacher chỉ chia lại giữa các token. SD-OPD lấy độ lớn từ những gì student đã học được so với mô hình gốc của nó, teacher chỉ có quyền chặn.

## Vặn ba núm thì khen ai?
Thật ra Prep-OPD còn cho teacher viết hộ vài đoạn, nên nó vặn cả ①. State-OPD vừa đổi c_T, vừa đổi chỗ lấy thêm câu trả lời.

Prep-OPD hơn OPD thường 8,28 điểm trung bình trên tám bộ đề toán, với teacher 4B và student 1,7B. Nhìn tên bài, ta dễ khen hết cho phần luyện teacher. May là bài báo có bảng tách hai núm. Khi không cho teacher viết hộ, đổi từ teacher RL thường sang teacher đã luyện nâng student từ 39,37 lên 41,26. Giữ teacher RL thường và bật phần viết hộ, điểm đi từ 39,37 lên 45,35. Bật cả hai được 47,65. Phần lớn mức tăng đến từ núm ①.

Nhờ có đủ bốn ô, tức thiết kế hai nhân hai ở [CS1](lesson:cs-ablation-design), ta mới nói được câu đó. Vì vậy trước khi chép một công thức, hãy tìm bảng bật tắt từng núm. Không có thì ghi "chưa biết công của ai", và chạy thêm đúng ô còn thiếu.

# ov-recipes
## Ba người, ba đề nghị
Sau 100 bước chưng cất, điểm của student đứng yên. Trong nhóm bạn có ba ý kiến. Người thứ nhất muốn đổi sang câu trả lời cố định. Người thứ hai muốn thuê teacher to hơn. Người thứ ba muốn cộng thêm phần thưởng đúng sai. Cả ba đều vừa đọc một bài báo chứng minh cách của mình có tác dụng.

Có thể cả ba bài báo đều đúng, mỗi bài ở tình huống của nó. Bài này xem các hệ thống lớn đã vặn núm nào và vì sao, rồi dựng một quy trình đo trước, vặn sau để biết mình đang ở tình huống nào.

## Năm hệ thống, năm ràng buộc
Sáu núm vẫn là sáu núm ở [OV1](lesson:ov-map): ① tiền tố, ② tập token, ③ chiều KL, ④ teacher, ⑤ teacher thấy gì, ⑥ điểm và phần thưởng.
- **GLM-5** ([bài 7](lesson:mimo)) đi qua ba giai đoạn RL nối tiếp và sợ mòn kỹ năng cũ. Nó vặn ④: teacher là checkpoint cuối của các giai đoạn trước. Mỗi đề chỉ sinh một câu, batch 1024, vì điểm từ teacher không cần so trong nhóm.
- **MiMo** có hai đời. V2-Flash (cũng ở bài 7) gộp nhiều loại teacher và không muốn student chép cả lỗi, nên vặn ④ và ⑥: cộng thêm tín hiệu kết quả với hệ số α. V2.6 vặn ①, mục sau nói kỹ.
- **DeepSeek-V4** ([bài 9](lesson:deepseek)) có hơn 10 teacher và muốn bớt nhiễu. Nó vặn ④ và ②: tính reverse KL trên cả từ vựng. Ràng buộc là bộ nhớ, nên hệ thống lưu hidden state của teacher rồi dựng lại logit khi cần.
- **Kimi K3** ([bài 10](lesson:kimi)) cần một mô hình làm được nhiều mức nỗ lực. Nó vặn ④ thành bảng 3 × 3 teacher, và vặn ⑥ bằng cách chặn điểm hai đầu. Ở ②, nó ở phía ngược với DeepSeek: một token lấy mẫu là đủ trong thiết lập của họ.
- **[Composer 2.5](https://cursor.com/blog/composer-2-5)** có những phiên làm việc dài hàng trăm nghìn token, điểm cuối không chỉ được lượt nào sai. Nó vặn ⑤: chèn một lời nhắc ngắn vào ngữ cảnh ngay tại lượt có lỗi, lấy chính mô hình có lời nhắc làm teacher, và chỉ chưng cất ở lượt đó. RL trên cả phiên vẫn chạy song song.

Hãy để ý DeepSeek và Kimi chọn ngược nhau ở núm ②. Về bằng chứng thì các báo cáo khá kiệm lời: MiMo-V2-Flash có ba đường bật tắt cho núm ⑥, Kimi có nhắc rằng top-k không hơn rõ. Phần còn lại là mô tả cách làm, chưa cho biết riêng từng núm đáng bao nhiêu điểm.

## MiMo-V2.6: mượn lịch sử, tự viết một lượt
Khóa học chưa gặp hệ thống này. [MiMo-V2.6](https://arxiv.org/abs/2610.11959) huấn luyện RL trộn nhiều loại nhiệm vụ trước. Sau đó mới tới bước gộp, tên là MOPD2, viết đầy đủ là Multi-Prefix Multi-Teacher OPD.

Vấn đề của họ là những việc khó chấm tự động, như làm một trò chơi dài hơi hay nghiên cứu khoa học. Không có bộ chấm thì không có teacher RL, nên họ huấn luyện teacher bằng SFT trên bài mẫu tổng hợp. Teacher kiểu này chỉ quen những lịch sử giống bài mẫu. Để student tự đi 6 lượt, lịch sử ở lượt cuối có thể đã trôi xa.

Thử tính với số đồ chơi: mỗi lượt student lạc khỏi đường quen với xác suất 0,2. Lịch sử trước lượt 6 còn nguyên với xác suất 0,8⁵ ≈ 0,33. Đây là phép nhân dồn lỗi bạn đã gặp ở [OD2](lesson:od-state-coverage).

MOPD2 dùng ba nguồn tiền tố:
- Ở miền có teacher RL phù hợp, student tự đi cả phiên như MOPD thường.
- Lấy một phiên do teacher viết, cắt nó thành các đoạn lịch sử.
- Lấy một phiên trong dữ liệu SFT rồi cũng cắt như vậy.

Với hai nguồn sau, một phiên có k lượt cho k đoạn lịch sử, mỗi đoạn dừng ngay trước một lượt. Student chỉ viết đúng lượt kế tiếp, và teacher được phân công chấm từng token của lượt ấy.

Nghe "lấy tiền tố từ dữ liệu SFT", ta dễ tưởng student chép bài mẫu. Thật ra bài mẫu chỉ làm bối cảnh, còn lượt mới do student tự viết và teacher chấm. Vì vậy cách này vẫn on-policy ở lượt đang học, và off-policy ở phần lịch sử. Cái giá là student không được tập gỡ những mớ rối do chính nó gây ra ở các lượt trước. Nếu là bạn, bạn trộn ba nguồn theo tỉ lệ nào, và đo gì để biết student đã biết tự gỡ?

Báo cáo mô tả cách làm và cho điểm của mô hình cuối. Nó không có bảng bật tắt từng nguồn, nên ta chưa biết nguồn nào góp bao nhiêu.

## Đo trước, vặn sau
Trước mọi nhánh, hãy nhìn độ dài câu và tỉ lệ câu tự kết thúc. Nếu câu ngắn dần hoặc dài mãi không dừng, đọc [OV10](lesson:ov-failures) đã. Còn lại, đi theo triệu chứng.
- **Teacher mạnh mà student không theo.** Đo hai số: độ trùng top-k (hai bên chung bao nhiêu phần trong k token đứng đầu) trên câu của student ban đầu, và số đề student sai mà teacher giải được. Độ trùng thấp thì thử câu cố định ở [OV2](lesson:ov-rollouts), hoặc luyện teacher ở [OV5](lesson:ov-teacher-fit). Độ trùng cao mà teacher cũng chẳng giải thêm được gì thì đổi teacher.
- **Có nhiều chuyên gia RL cần gộp.** Đo từng kỹ năng riêng, và đo cả những đề cần hai kỹ năng cùng lúc. Sang [OV6](lesson:ov-teacher-pool).
- **Có bộ chấm tin được.** Soát tay khoảng 100 câu xem nó cho qua nhầm bao nhiêu câu sai. Đo thêm: điểm của teacher có cao hơn ở câu đúng không? Sang [OV9](lesson:ov-rewards).
- **Mất đa dạng.** Đo tỉ lệ giải được khi thử một lần cạnh tỉ lệ khi thử k lần (pass@1 và pass@k), với k là số lần bạn thật sự dùng. Sang [OV4](lesson:ov-divergence). Nếu hai bên khác tokenizer, đếm tỉ lệ vị trí cắt chữ trùng nhau rồi sang [OV3](lesson:ov-vocabulary).
- **Agent nhiều lượt.** Chạy một bản GRPO cùng ngân sách làm mốc, rồi mới thử [OV8](lesson:ov-agents).
- **Ít tiền, hoặc không có teacher mở trọng số.** Đếm tỉ lệ đề mà student có cả câu đúng lẫn câu sai, rồi xem SR-OPD ở OV2. Không có teacher thì thử xem mô hình có hiểu lời giải mẫu không, rồi sang [OV7](lesson:ov-self-distill).

Mỗi lần chỉ vặn một núm. Hai nhánh cùng đúng thì chạy hai bản riêng, theo kiểu bốn ô của [CS1](lesson:cs-ablation-design).

## Đi qua cây với 20 USD
Một bài toán tự đặt. Bạn có 2.000 đề toán, mỗi đề student viết 8 câu, mỗi câu 1.500 token kể cả đề. Vậy một lượt là 24 triệu token. Student viết giá 0,10 USD một triệu token, teacher đọc và chấm giá 0,50 USD. Bạn có 20 USD cho hai khoản này, chưa tính GPU để cập nhật trọng số.

OPD thường viết lại và chấm lại ở mỗi lượt. Năm lượt tốn 5 × 24 × (0,10 + 0,50) = 72 USD. Quá ngân sách hơn ba lần, nên phải chọn.

Bạn đo trước. Độ trùng top-64 là 62%. Student đúng 35% số câu. Trong 2.000 đề, 30% sai cả tám câu, 15% đúng cả tám, còn 55% có cả hai loại. Bộ chấm cho qua nhầm 2% số câu sai.

Đi qua cây. Teacher mở trọng số, không phải agent, chỉ có một teacher: bỏ ba nhánh. Độ trùng 62% là thấp nếu so với cặp 89,3% trong bài Semi-OPD, nơi câu cố định và OPD thường cho điểm ngang nhau. Hai cặp Qwen3 trong bài ấy có độ trùng 62,5%, và ở đó câu cố định thắng. Student đúng 35%, nên câu ban đầu của nó không đến nỗi vô dụng. Vậy kế hoạch A là viết một lần, chấm một lần: 24 × 0,60 = 14,40 USD.

Kế hoạch B lấy ý của SR-OPD: chỉ chấm một câu sai ở mỗi đề có cả hai loại. Đó là 1.100 câu, 1,65 triệu token, bằng 6,9% kế hoạch A. Tiền chấm 0,83 USD, cộng 2,40 USD viết câu, thành 3,23 USD.

Chọn A hay B? Để ý rằng 1.100 câu ấy nằm sẵn trong 16.000 câu đã chấm ở A. Chấm xong A thì bản B không tốn thêm đồng teacher nào. Vậy 14,40 USD mua được cả hai bản để so, còn dư 5,60 USD. Khi đọc kết quả, nhớ rằng B có ít câu hơn khoảng 14,5 lần, nên thua điểm chưa chắc vì chọn câu dở. Ghép câu cố định với cách chọn của SR-OPD cũng là ý của ví dụ này. Hai bài báo ấy chưa thử, nên phải chạy mới biết.

Bộ chấm có đủ tin để vặn ⑥ không? Trong các câu nó cho qua, phần sai là 0,65 × 0,02 / (0,65 × 0,02 + 0,35) ≈ 3,6%. Khá sạch. Nhưng nếu student chỉ đúng 2%, cùng bộ chấm ấy sẽ cho một rổ có 49,5% câu sai. Vì thế phải đo trên chính student của bạn.

## Cây này tin được tới đâu?
Các quy tắc trên là gợi ý ghép từ những thí nghiệm riêng lẻ. Chưa ai so tất cả các núm với nhau trên cùng một student, cùng dữ liệu và cùng ngân sách.

Các bài báo có chỗ khuyên ngược nhau. [Li và cộng sự](https://arxiv.org/abs/2604.13016) cho Qwen3-1.7B-Base học trước 200.000 câu của teacher, và OPD sau đó tốt hơn hẳn. [Bài Semi-OPD](https://arxiv.org/abs/2610.11291) thử thêm một bước tương tự trên hai cặp mô hình, và có bước ấy thì Semi-OPD lại kém hơn. Một khác biệt đáng chú ý: bên đầu xuất phát từ mô hình base, còn Semi-OPD nhắm tới student đã học theo chỉ dẫn. Có thể đó là lý do, nhưng chưa ai kiểm riêng.

Mốc so sánh có thể yếu. [Zhong và cộng sự](https://arxiv.org/abs/2610.19789) chạy lại mười phương pháp tự chưng cất cho agent, 132 lần huấn luyện trên bốn môi trường và ba cỡ mô hình. Không phương pháp nào hơn GRPO ở mọi thiết lập. [Một bài khác](https://arxiv.org/abs/2611.08453) đếm FLOPs, tức số phép tính, thì thấy học từ teacher bên ngoài thường thua GRPO. Nhưng với student Qwen3-4B-Base, khi teacher là các checkpoint GRPO của chính nó, việc gộp chỉ tốn thêm 5,2% phép tính ở hai miền và 8,0% ở bốn miền, so với lúc luyện các chuyên gia ấy. Điều này hợp với việc các hệ thống ở trên chủ yếu dùng teacher tự luyện, dù chưa cho biết đó có phải lý do họ chọn hay không.

Ngưỡng thì chưa ai vạch. Độ trùng 62,5% và 89,3% là số của vài cặp mô hình. Rơi vào khoảng giữa, bạn phải tự chạy thử.

Quay lại ba người ở đầu bài. Trước khi chọn ý của ai, hãy cùng viết ra bốn dòng: triệu chứng, phép đo, núm định vặn, và kết quả nào sẽ khiến cả nhóm đổi ý.
