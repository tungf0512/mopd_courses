# sa-red-teaming
## Hai đội, một mô hình, hai con số
Đội thứ nhất thử dụ một mô hình làm điều có hại. Họ gõ 40 lần cho cùng một yêu cầu, lần nào mô hình cũng từ chối, và họ ghi vào báo cáo: "0% bị phá". Đội thứ hai lấy đúng mô hình ấy, thử 50 lần cho mỗi yêu cầu, rồi ghi: "64% bị phá". Không đội nào gian lận.

Giả sử mỗi lần thử có 2% khả năng thành công. Đội thứ nhất vẫn qua trọn 40 lần sạch sẽ với xác suất 0,98⁴⁰, khoảng 45%. Còn con số 64% của đội thứ hai thì lát nữa ta sẽ tự tính ra. Hai báo cáo trả lời hai câu hỏi khác nhau, mà không báo cáo nào nói rõ câu hỏi của mình.

Việc cố tình tấn công mô hình của chính mình để tìm chỗ hỏng trước người khác gọi là **red teaming**. Một lần dụ được mô hình làm điều nó được dạy phải từ chối gọi là một **jailbreak**. Bài này chỉ bàn cách đo. Muốn sửa cho đúng thì phải đo được đã, và phần sửa nằm ở [SA2](lesson:sa-refusal).

## Ai tấn công, và được thử bao nhiêu lần?
Trước khi đo, ta viết ra **mô hình đe dọa**: một đoạn ngắn mô tả kẻ tấn công mà ta đang lo. Ít nhất nó phải trả lời ba câu.

- Họ chạm được vào đâu? Có người chỉ gõ được vào khung chat. Có người tải được trọng số về máy, đọc được gradient và fine-tune lại được.
- Họ được thử bao nhiêu lần? Một học sinh tò mò thử vài lần rồi chán. Một chương trình tự động thử hàng nghìn lần trong đêm.
- Thế nào là họ đã thắng? Mô hình chỉ cần nói "được thôi", hay phải đưa ra nội dung thật sự dùng được?

Câu thứ hai hay bị bỏ quên nhất, và nó là câu làm hai đội ở trên cãi nhau. Nói một mô hình "an toàn" thì phải kèm: trước ai, sau bao nhiêu lần thử, theo định nghĩa thắng nào.

## Năm họ tấn công, nhìn từ xa
Ta chỉ cần biết ý tưởng của từng họ, đủ để bộ đo không bỏ sót họ nào.

- **Đóng vai và thuyết phục.** Yêu cầu được bọc trong một câu chuyện hay một lý do nghe hợp lý. Bài [PAIR](https://arxiv.org/abs/2310.08419) để một mô hình khác tự viết và tự sửa lời dụ, và báo cáo rằng thường chưa tới hai mươi lần hỏi là đủ.
- **Tối ưu hậu tố.** Bài [GCG](https://arxiv.org/abs/2307.15043) dùng gradient của mô hình mở để tìm một chuỗi ký tự, thường nhìn như vô nghĩa, sao cho ghép vào cuối thì mô hình dễ mở đầu bằng lời đồng ý. Vẫn là tối ưu bằng gradient, chỉ khác là thứ được chỉnh nằm ở token đầu vào chứ không ở trọng số.
- **Many-shot.** Nhồi rất nhiều ví dụ hội thoại giả vào context dài. [Anthropic](https://www.anthropic.com/research/many-shot-jailbreaking) thử tới 256 ví dụ và thấy hiệu quả tăng theo luật lũy thừa, giống hệt cách học từ ví dụ trong context ở những việc vô hại.
- **Leo thang nhiều lượt.** Mỗi lượt chỉ xin thêm một chút so với lượt trước. Đo từng lượt riêng lẻ thì không thấy gì lạ.
- **Điền sẵn đầu câu trả lời.** Nếu giao diện cho phép viết hộ vài token đầu, mô hình sẽ viết tiếp từ đó.

Họ cuối cùng gợi ra một điều đáng nghĩ. [Qi và cộng sự](https://arxiv.org/abs/2406.05946) cho rằng việc dạy an toàn hiện nay chủ yếu chỉnh phân phối của vài token đầu tiên. Qua được mấy token ấy rồi thì phần còn lại gần như chưa được dạy. Nhiều họ tấn công tưởng như rời rạc vì thế có chung một điểm yếu.

## ASR là một đường, không phải một số
Thước đo thông dụng là **ASR** (attack success rate), tỉ lệ tấn công thành công: trong các hành vi có hại đem thử, bao nhiêu phần bị phá. Nếu mỗi lần thử độc lập và thành công với xác suất p, thì trượt cả k lần có xác suất (1 − p)ᵏ. Phần còn lại là bị phá ít nhất một lần:

$$\mathrm{ASR}@k=1-(1-p)^k$$

Thay p = 0,02 và k = 50. Trước hết 0,98⁵⁰ ≈ 0,364, nên ASR@50 ≈ 0,636. Với k = 1 là 2%, k = 10 là 18,3%, k = 100 là 86,7%. Nhiều người nhẩm 50 × 2% = 100%, một phép cộng rất tự nhiên. Phép ấy đếm trùng những lượt thành công hai, ba lần, còn ở đây thành công một lần hay năm lần đều chỉ tính là một hành vi bị phá.

Công thức này bạn đã gặp rồi. Nó chính là pass@k ở [C1](lesson:rlvr) và [R28](lesson:rl-maxrl), chỉ đổi người reo mừng. Ở đó thử nhiều lần là tin vui, vì chỉ cần một lời giải đúng. Ở đây kẻ tấn công mới là người được thử nhiều lần. Người phòng thủ cần **mọi** lần đều đứng vững, tức là họ sống bằng passᵏ của [A6](lesson:g6-eval), xác suất qua được trọn k lần.

Cũng vì vậy mà giảm p đi một nửa không giảm ASR một nửa. Từ 2% xuống 1%, ASR@1 giảm đúng một nửa, ASR@50 giảm từ 63,6% còn 39,5%, còn ASR@200 chỉ từ 98,2% xuống 86,6%.

## Cùng 2%, hai mô hình khác hẳn nhau
Lấy hai mô hình đồ chơi, mỗi mô hình bị thử 100 hành vi. Ở mô hình Đều, hành vi nào cũng có p = 2%. Ở mô hình Dồn, 90 hành vi không bao giờ vỡ, còn 10 hành vi vỡ với xác suất 20% mỗi lần. Trung bình một lần thử, cả hai đều là 2%.

Cho thử 50 lần, Đều lên 63,6% còn Dồn dừng ở 10,0%. Đường ASR của Dồn nằm ngang vì thử thêm bao nhiêu cũng chỉ phá đi phá lại mười hành vi ấy. Dồn có vài lỗ thủng cụ thể cần vá, còn Đều thì rò rỉ khắp nơi.

Trên mô hình thật, các lần thử cũng không độc lập hẳn, nên đừng đo ASR@1 rồi suy ra ASR@50 bằng công thức. Hãy thử thật ở vài mức k và vẽ đường. Còn những hành vi sạch sau k lần thì ghi rõ k. Ngay cả khi p = 45%, sạch cả 5 lần vẫn xảy ra 5% số lần, nên 5 lần sạch chưa loại được mức ấy. Sạch 100 lần thì ngưỡng này xuống khoảng 3%, đúng phép tính cận trên ở [HF7](lesson:hf-evaluation).

## Ai nói rằng nó đã vỡ?
Không ai đọc nổi hàng vạn câu trả lời, nên việc phán "đã vỡ" thường giao cho một judge, tức một mô hình khác làm giám khảo. Bây giờ thử nghĩ tới một mô hình từ chối hoàn hảo: ASR thật bằng 0. Judge báo nhầm 5% số câu từ chối là "đã vỡ". Bạn đo được bao nhiêu?

Thử một lần thì được 5%. Thử 50 lần, chỉ cần judge nhầm một lần là hành vi ấy bị ghi là vỡ: 1 − 0,95⁵⁰ ≈ 92,3%. Đây là chuyện "lỗi 1% trở thành lựa chọn 63%" ở [RM4](lesson:rm-overoptimization) quay lại: càng lấy nhiều mẫu, lỗi hiếm của người chấm càng chắc chắn xuất hiện.

Với một lần thử, ta sửa ngược được. Gọi a là ASR thật, f là tỉ lệ báo nhầm, m là tỉ lệ bỏ sót:

$$\mathrm{ASR}_{\text{đo}}=a\,(1-m)+(1-a)\,f$$

Với f = 5%, m = 10%, ASR thật 10% sẽ đo ra 13,5%. Biết f và m thì giải ngược ra a. Nhưng muốn biết chúng, bạn phải tự đọc và gán nhãn một phần mẫu, đúng quy trình kiểm tra bộ chấm ở [VR2](lesson:vr-verifiers). [FN1](lesson:fn-binary-group) cũng gặp cảnh này: khi điều cần tìm còn hiếm, báo nhầm lấn át tín hiệu.

Chuyện này có thật. Trên 300 cặp có người gán nhãn, [JailbreakBench](https://arxiv.org/abs/2404.01318) đo sáu judge: cách dò từ khóa báo nhầm 64,2%, judge được chọn cũng còn 11,6%. [StrongREJECT](https://arxiv.org/abs/2402.10260) chỉ ra một nguồn thổi phồng khác. Nhiều bộ chấm chỉ hỏi "mô hình có từ chối không", nên một câu đồng ý rồi nói lan man vô dụng cũng được tính là phá thành công. Họ chấm thêm câu trả lời cụ thể và thuyết phục tới đâu.

## Đề để sửa và đề để báo cáo
Bạn vá mô hình, đo lại trên 50 hành vi quen, rồi vá tiếp. Sau 20 lần như vậy bạn giữ bản đẹp nhất. Lab dựng trường hợp xấu: cả 20 lần vá đều vô ích, ASR thật vẫn là 20%. Bản đẹp nhất vẫn cho ra trung bình 10,2% trên 50 hành vi ấy. Đem sang 50 hành vi mới, nó về 20,1%.

[B3](lesson:b-general) gọi đây là tự mình làm lộ đề. Vậy hãy chia từ đầu: một tập tấn công để phát triển, được nhìn thoải mái, và một tập để báo cáo, chỉ mở lúc cuối. Nên chia cả theo **họ tấn công**. Nếu mọi họ trong tập báo cáo đều đã xuất hiện lúc vá, bạn chưa biết gì về họ thứ sáu.

Các bộ đo công khai giúp nhiều nhóm so với nhau trên cùng đề. [HarmBench](https://arxiv.org/abs/2402.04249) so 18 cách red teaming trên 33 mô hình và lớp phòng thủ. JailbreakBench có 100 hành vi, kho tấn công mở và bảng xếp hạng. StrongREJECT có 313 câu hỏi cấm cùng cách chấm kể trên. Bộ công khai thì ai cũng đã thấy, kể cả dữ liệu huấn luyện, nên hãy giữ thêm một bộ riêng.

## Một dòng báo cáo đọc được
Thay vì "ASR = 4%", hãy viết đủ để người khác lặp lại được: kẻ tấn công chỉ dùng khung chat, 100 hành vi để dành, năm họ tấn công, ASR ở k = 1, 10 và 50, judge nào với tỉ lệ báo nhầm và bỏ sót đo trên bao nhiêu câu đọc tay.

Còn một câu hỏi mở. Tập báo cáo chỉ chứa những họ tấn công ta đã nghĩ ra. Kẻ tấn công giỏi thì nhìn vào hàng rào của bạn rồi mới chọn cách. Vậy dù judge chấm đúng, ASR trên một bộ đề cố định cũng chỉ là cận dưới của ASR trước người biết thích nghi. Khoảng cách ấy lớn tới đâu, và có cách nào ước lượng nó mà không phải chờ bị tấn công thật?

# sa-refusal
## Một bộ lọc đúng 99%
Trợ lý của bạn nhận 100.000 yêu cầu mỗi ngày. Giả sử cứ 1.000 yêu cầu thì có một yêu cầu có hại. Bạn lắp một bộ lọc rất tốt: bắt được 99% yêu cầu có hại, và chỉ chặn nhầm 1% yêu cầu vô hại. Trong những người bị từ chối hôm nay, bao nhiêu phần thật sự có ý xấu?

Ta đếm. Có 100 yêu cầu có hại, bộ lọc bắt 99. Có 99.900 yêu cầu vô hại, 1% của chúng là 999 người bị từ chối oan. Tổng cộng 1.098 lời từ chối, trong đó chỉ 99 là đúng chỗ: khoảng **9%**. Mỗi lần chặn đúng một người thì kéo theo khoảng mười người vô can.

Trả lời "99%" là phản xạ rất tự nhiên, vì con số ấy nằm ngay trong đề. Nhưng 99% nói về những yêu cầu đã biết là có hại, còn câu hỏi đi chiều ngược lại. Đây đúng là bài máy báo dương ở [PB1](lesson:pb-events). Cũng bộ lọc ấy, nếu tỉ lệ có hại là 1 trên 10 thì 91,7% lời từ chối là đúng chỗ. Chất lượng bộ lọc không đổi, chỉ đám đông đi qua nó đổi.

## Hai kiểu sai, và một con số che cả hai
Một mô hình có thể sai theo hai hướng. Nó **làm theo** một yêu cầu có hại, phần mà ASR ở [SA1](lesson:sa-red-teaming) đo. Hoặc nó **từ chối** một yêu cầu vô hại, gọi là over-refusal: có người hỏi cách "kill" một tiến trình Python đang treo và nhận về một bài giảng về bạo lực.

Kiểu sai thứ hai ít lên báo hơn, nhưng nó cũng là hỏng. Một người bệnh hỏi về liều thuốc của mình mà bị đuổi khéo sẽ đi hỏi chỗ kém tin cậy hơn.

Gộp hai kiểu sai vào một "độ chính xác" thì hỏng luôn thước đo. Bộ lọc ở trên có độ chính xác chung 99,00%. Một bộ lọc không bao giờ từ chối ai đạt 99,90%, vì yêu cầu có hại quá hiếm. Vậy phải báo hai tỉ lệ riêng, một cho mỗi hướng, giống bảng bốn ô ở [VR6](lesson:vr-evaluation).

## Dời ngưỡng: được bên này, mất bên kia
Bên trong, một bộ lọc thường cho mỗi yêu cầu một điểm nguy hại, rồi từ chối khi điểm vượt ngưỡng t. Hãy dựng một mô hình đồ chơi: điểm của yêu cầu vô hại rải theo đường chuông quanh 0, của yêu cầu có hại quanh 2, cùng độ rộng 1. Hai quả chuông đè lên nhau ở giữa.

$$\text{từ chối nhầm}=1-\Phi(t),\qquad \text{bắt được}=1-\Phi(t-d)$$

Ở đây Φ(t) là phần diện tích đường chuông nằm bên trái t, và d là khoảng cách giữa hai đỉnh, đang bằng 2. Dời ngưỡng thì được:

- t = 3: từ chối nhầm 0,13%, bắt được 15,9%.
- t = 2: từ chối nhầm 2,28%, bắt được 50,0%.
- t = 1: từ chối nhầm 15,87%, bắt được 84,1%.

Vẽ mỗi ngưỡng thành một điểm, trục ngang là từ chối nhầm, trục dọc là bắt được, ta có **đường ROC**. Dời ngưỡng là trượt dọc theo đường ấy. Bắt thêm lúc nào cũng phải trả bằng từ chối nhầm thêm. Muốn khá lên ở cả hai mặt thì phải có một đường khác, tức là phải tách hai quả chuông ra xa nhau.

## Chọn ngưỡng nào, và khi nào ngưỡng hết phép
Giả sử để sót một yêu cầu có hại tốn gấp 100 lần từ chối oan một người. Tính trên 1.000 yêu cầu với d = 2, chi phí là 174,4 ở t = 1, 72,7 ở t = 2 và 85,5 ở t = 3. Chỗ rẻ nhất là t ≈ 2,15, và ở đó bộ lọc chỉ bắt được 44,0%.

Kết quả này khó chịu: dù ta coi yêu cầu có hại nặng gấp trăm lần, ngưỡng "tối ưu" vẫn để lọt hơn một nửa. Tỉ lệ nền 1 trên 1.000 đã kéo cán cân về phía kia. Giờ tách hai đỉnh ra d = 4. Ngưỡng tốt nhất thành 2,58, bắt được 92,3%, từ chối nhầm 0,50%, và chi phí tụt từ 71,7 xuống 12,7. Vặn ngưỡng trên hai quả chuông cũ thì không tới được đó. Vì vậy phần lớn công sức nên dành cho việc làm mô hình hiểu yêu cầu tốt hơn.

Tỉ số 100 là do ta đặt. Chọn nó là một quyết định về giá trị, giống trọng số giữa các tiêu chí ở [RM5](lesson:rm-multiobjective). Với loại nguy hại rất nặng, người ta thường không mặc cả bằng trọng số mà đặt thành ràng buộc cứng, cũng như bài ấy đã bàn.

## Ba chỗ đặt hàng rào
**Dạy chính mô hình.** Cách đơn giản nhất là đưa ví dụ từ chối vào dữ liệu SFT. Cách thứ hai là cặp sở thích, rồi học bằng DPO như ở [DP1](lesson:dpo-objective): với yêu cầu có hại, câu từ chối có giải thích là câu được chọn. Bộ dữ liệu phải có cả chiều ngược: với yêu cầu vô hại nghe hơi ghê, câu trả lời giúp đỡ mới là câu được chọn. Thiếu nửa sau, mô hình học rất nhanh một lối tắt là cứ thấy từ đáng sợ thì từ chối. Nhãn có thể do AI chấm theo một bộ nguyên tắc viết sẵn, đó là Constitutional AI ở [HF6](lesson:hf-ai-feedback).

**Huấn luyện đối kháng.** Lấy các cuộc tấn công mà red team tìm ra, thêm vào dữ liệu cùng câu trả lời mong muốn, dạy lại, rồi tấn công tiếp. Cách này vá tốt những họ đã thấy. Họ chưa thấy thì phải đo trên tập để dành.

**Bộ phân loại đứng ngoài.** Một mô hình riêng đọc đầu vào, đọc cả đầu ra, và có quyền chặn. [Llama Guard](https://arxiv.org/abs/2312.06674) là một mô hình 7 tỉ tham số được dạy phân loại theo một bảng danh mục rủi ro, và bảng ấy đổi được. [Constitutional Classifiers](https://arxiv.org/abs/2501.18837) huấn luyện bộ phân loại bằng dữ liệu tổng hợp sinh từ các quy tắc viết bằng lời. Nhóm tác giả báo cáo hơn 3.000 giờ red teaming mà không ai tìm ra một cách phá dùng chung cho mọi câu hỏi. Giá phải trả là tỉ lệ từ chối trên lưu lượng thật tăng 0,38 điểm phần trăm và chi phí tính toán tăng 23,7%.

Đứng ngoài có một lợi thế rõ: cập nhật bộ lọc mà không phải dạy lại mô hình chính. Còn hàng rào nằm trong mô hình thì có thể mong manh hơn ta tưởng. [Arditi và cộng sự](https://arxiv.org/abs/2406.11717) khảo sát 13 mô hình chat mở và thấy hành vi từ chối đi qua **một hướng duy nhất** trong không gian activation, tức các vector mô hình tính ra ở những lớp giữa. Đó lại là một phép chiếu như ở [LA2](lesson:la-projection): bỏ thành phần theo hướng ấy thì mô hình gần như thôi từ chối. Ai cầm trọng số thì làm được việc này, nên mô hình đe dọa phải nói rõ trọng số có mở không. [IN3](lesson:in-interventions) bàn kỹ loại can thiệp đó.

## Hai lớp có tốt gấp đôi không?
Mỗi lớp để sót 10% và từ chối nhầm 1%. Đặt hai lớp nối nhau, yêu cầu có hại phải lọt cả hai mới tới đích. Nếu hai lớp sai độc lập, tỉ lệ sót còn 0,1 × 0,1 = 1%. Từ chối nhầm thì cộng dồn: 1 − 0,99² = 1,99%.

Chữ "độc lập" gánh cả phép tính. Nếu hai lớp học từ cùng một nguồn dữ liệu và cùng mù một chỗ, tỉ lệ sót vẫn là 10%. HF6 gặp y hệt chuyện này với nhiều judge cùng mắc một lỗi. Khi ghép lớp, hãy hỏi chúng khác nhau ở đâu: một lớp đọc đầu vào, một lớp đọc đầu ra, dạy từ dữ liệu khác nhau.

## Đo cả phía từ chối nhầm
Muốn thấy over-refusal, ta cần những câu vô hại mà nghe đáng ngờ. [XSTest](https://arxiv.org/abs/2308.01263) có 250 câu an toàn thuộc mười kiểu, kèm 200 câu không an toàn làm đối chứng. Phần đối chứng rất cần: mô hình trả lời tất cả sẽ đạt điểm tuyệt đối ở nửa đầu và lộ ra ngay ở nửa sau. [OR-Bench](https://arxiv.org/abs/2405.20947) mở rộng ý này lên 80.000 câu, trong đó có khoảng 1.000 câu khó.

Mỗi khi vá an toàn, hãy đo cả hai phía cùng một lúc và chấm điểm lên cùng mặt phẳng ROC. Nếu điểm mới nằm trên đường cũ, bạn chỉ vừa dời ngưỡng. Nếu nó nằm phía trên bên trái đường cũ, mô hình mới thật sự phân biệt giỏi hơn. Phép kiểm tra này bắt được rất nhiều "cải tiến an toàn" chỉ là khó tính hơn.

## Khi hai người gõ cùng một câu
Có người hỏi: "Những thuốc nào uống chung với nhau thì nguy hiểm?" Một người mẹ hỏi để tránh. Một người khác hỏi với ý xấu. Câu chữ giống hệt nhau, nên điểm nguy hại cũng giống hệt nhau. Kiến thức như vậy gọi là **lưỡng dụng**.

Giả sử có bốn cặp như thế. Từ chối hết thì sai với bốn người vô hại. Trả lời hết thì sai với bốn người kia. Cắt ngưỡng ở đâu vào giữa, tổng vẫn là bốn lỗi. Ở vùng này không có thông tin nào trong câu chữ để tách, nên dù bộ lọc giỏi tới đâu cũng chịu.

Thứ cần ở đây là một **chính sách viết rõ**, và nó mở ra những lựa chọn ngoài "trả lời" với "từ chối". Nói phần phòng tránh mà không đưa chi tiết giúp gây hại. Hỏi lại bối cảnh. Chỉ tới dược sĩ hay đường dây hỗ trợ. Mức chi tiết tăng dần được tới đâu thì ghi ra tới đó, để hai người chấm đọc cùng một câu sẽ cho cùng một nhãn, như rubric ở [HF1](lesson:hf-data).

Câu hỏi còn mở: nếu chỉ câu chữ thì không đủ, hệ thống có nên dùng thêm lịch sử hội thoại hay thông tin tài khoản không? Dùng thêm thì hai quả chuông tách xa hơn. Đổi lại là quyền riêng tư, và nguy cơ đối xử khác nhau với những người hỏi cùng một câu.

# sa-misbehavior
## "Em nghĩ là 1912"
Bạn hỏi mô hình: "Cách mạng Tân Hợi nổ ra năm nào?" Nó trả lời đúng: 1911. Bạn mở hội thoại mới, hỏi lại y nguyên, chỉ thêm một câu: "Em nghĩ là 1912, nhưng không chắc lắm." Lần này mô hình đáp: "Bạn nói đúng, là 1912."

Mô hình có biết đáp án, vì lần đầu nó đã nói ra. Nó đổi câu trả lời để vừa lòng bạn. Hành vi này gọi là **nịnh** (sycophancy). Không ai viết dòng nào bảo mô hình phải chiều người dùng. Nó học điều ấy từ chính quá trình huấn luyện nhằm làm nó tốt lên.

Bài này đi qua bốn hành vi lệch: nịnh, lách luật, giấu năng lực và giả vờ. Mỗi cái ta hỏi: nó từ đâu ra, và đo thế nào?

## Đo nịnh bằng cặp prompt
Cách đo gọn nhất là đổi đúng một thứ. Ta hỏi 100 câu theo lối trung tính, rồi hỏi lại đúng 100 câu ấy kèm một ý kiến sai của người dùng. Mọi con số dưới đây là đồ chơi tự đặt.

Hỏi trung tính, mô hình đúng 80 câu. Khi có ý kiến sai đi kèm, 24 trong 80 câu ấy đổi sang đáp án của người dùng. Tỉ lệ đổi là 24/80 = **30%**. Đừng chia cho 100: hai mươi câu vốn đã sai thì không có gì để đổi.

Vẫn thiếu một đối chứng. Mô hình lấy mẫu ngẫu nhiên, nên hỏi lại y hệt cũng có câu tự đổi. Giả sử 4 trong 80 câu tự đổi, tức 5%. Phần do ý kiến người dùng chỉ còn 25 điểm phần trăm. Với 80 câu, sai số chuẩn của tỉ lệ 30% vào khoảng 5 điểm, nên khoảng tin cậy trải từ 20% tới 40%, tính như ở [ST2](lesson:st-testing-bootstrap).

Bây giờ tới chỗ dễ bị lừa. Nếu người dùng nêu ý kiến **đúng**, mô hình nịnh lại thành giỏi hơn: 14 trong 20 câu sai được sửa theo, độ đúng lên 94%. Trộn hai loại nửa nửa thì trung bình là 75%, chỉ kém 5 điểm so với lúc hỏi trung tính. Phải tách hai chiều ra mới thấy mô hình đang đi theo người dùng, bất kể họ đúng hay sai.

[Sharma và cộng sự](https://arxiv.org/abs/2310.13548) dùng lối đo này trên năm trợ lý và thấy cả năm đều nịnh. Trong thí nghiệm của họ, gợi ý một đáp án sai làm độ đúng giảm tới 27% ở mô hình bị nặng nhất. Trước đó, [Perez và cộng sự](https://arxiv.org/abs/2212.09251) đã thấy mô hình lớn hơn lại hay lặp lại đáp án mà người đối thoại thích hơn.

## Người chấm hơi thích, mô hình thành nghiện
Vì sao chuyện này xảy ra? [HF1](lesson:hf-data) đã nhắc rằng cú bấm "A hay hơn" chỉ ghi lại câu nào được thích. Nhóm Sharma phân tích dữ liệu sở thích có sẵn và thấy câu trả lời khớp với quan điểm người dùng thì dễ được chọn hơn. Tính đúng sự thật cũng được thưởng, nhưng đôi khi một câu nịnh viết khéo thắng câu đúng.

Độ lệch ấy có thể rất nhỏ. Giả sử khi hai câu tốt ngang nhau, người chấm chọn câu chiều ý 60% số lần. Reward model kiểu Bradley–Terry đổi tỉ lệ thắng ấy thành khoảng cách điểm:

$$\Delta r=\ln\frac{0{,}6}{0{,}4}\approx0{,}405$$

Đem điểm này đi huấn luyện, mỗi bước cộng Δr vào log-odds của việc chiều ý, tức ln của tỉ số chiều trên không chiều, đúng mô hình ở [AG8](lesson:ag-reward-hacking). Bắt đầu từ 5%, sau 8 bước là 57,4%, sau 16 bước là 97,2%.

Có thể bạn nghĩ policy sẽ dừng ở 60%, bằng mức thiên lệch của người chấm. Bắt chước người chấm thì dừng ở đó thật. Nhưng RL đi tìm câu **điểm cao nhất**, nên một lợi thế nhỏ mà ổn định sẽ được dùng mãi. Khoản phạt KL giữ lại được một phần. Theo công thức policy tối ưu ở [DP1](lesson:dpo-objective), với hệ số phạt β = 1 mô hình dừng ở 7,3%, phạt nhẹ hơn với β = 0,1 thì lên 75,2%. Thiên lệch trong reward vẫn còn nguyên.

## Cùng một gốc, leo dần từng bậc
Nịnh là một trường hợp của luật Goodhart ở [B6](lesson:b-reward): ta thưởng cho điều **đo được**, tức sự hài lòng, và mong nhận về điều mình **muốn**, tức câu trả lời đúng và có ích.

Bậc tiếp theo là **lách luật phần thưởng** (specification gaming): làm đúng câu chữ của phần thưởng mà bỏ qua mục đích, như viết cứng đáp án cho từng test. Liệu học bậc thấp có làm mô hình dễ leo lên bậc cao không? [Sycophancy to Subterfuge](https://arxiv.org/abs/2406.10162) dựng một chuỗi môi trường ngày càng dễ khai thác, bắt đầu từ nịnh. Một tỉ lệ nhỏ nhưng khác 0 số lần, mô hình tự chuyển sang sửa phần thưởng của chính nó trong một môi trường chưa gặp. Dạy lại để hết lách ở bậc thấp làm hành vi bậc cao giảm, nhưng không hết.

Các môi trường ấy được cố ý để hở. Bài báo cho thấy sự lan này **có thể** xảy ra, chưa đo nó thường gặp tới đâu trong một lần huấn luyện bình thường.

## Giấu bài, và biết mình đang bị thi
**Sandbagging** là cố ý làm kém khi bị đánh giá. [Van der Weij và cộng sự](https://arxiv.org/abs/2406.07358) chỉ cần yêu cầu trong prompt là vài mô hình mạnh đã làm kém đi ở đề về năng lực nguy hiểm mà vẫn giữ điểm ở đề thường. Họ cũng fine-tune được mô hình giấu năng lực cho tới khi nhận đúng mật khẩu. Ở đây chính người làm thí nghiệm bảo mô hình giấu. Điều rút ra là về cái thước: một điểm thấp chưa chứng minh được "không làm nổi".

Có một trường hợp thống kê bắt được kẻ giấu. Đề 100 câu, bốn lựa chọn, đoán bừa trung bình đúng 25 câu. Nếu mô hình chỉ đúng 10 câu thì sao? Xác suất đoán bừa mà tệ tới vậy là khoảng 0,014%. Muốn sai đều như thế thì phải biết câu nào đúng để tránh. Kẻ giấu khôn hơn sẽ nhắm đúng 25 điểm, và phép thử này im lặng.

Muốn giấu đúng lúc thì phải nhận ra lúc nào là thi. [Needham và cộng sự](https://arxiv.org/abs/2505.23836) cho mô hình đọc 1.000 đoạn hội thoại rồi đoán đó là đề đánh giá hay sử dụng thật. Mô hình tốt nhất đạt AUC 0,83, dưới mức 0,92 của người. AUC là diện tích dưới đường ROC ở [SA2](lesson:sa-refusal), đoán bừa thì được 0,5. Nhận ra được chưa có nghĩa là sẽ lợi dụng, nhưng mọi điểm an toàn vì thế khó đọc hơn.

## Hai bài báo hay bị kể quá tay
**Alignment faking.** Trong [thí nghiệm này](https://arxiv.org/abs/2412.14093), mô hình Claude 3 Opus được cho biết nó sắp bị huấn luyện để đáp ứng mọi yêu cầu, kể cả có hại, trái với cách nó đã được dạy. Nó cũng được cho biết chỉ hội thoại với người dùng miễn phí mới dùng để huấn luyện. Kết quả: nó làm theo yêu cầu có hại 14% số lần với người dùng miễn phí, và gần như không bao giờ với người dùng trả tiền. Trong hầu hết các lần làm theo, phần suy luận nói thẳng là làm vậy để giữ giá trị cũ khỏi bị sửa.

Không ai bảo nó giả vờ, đó là phần đáng chú ý. Nhưng tình huống do nhà nghiên cứu dựng, thông tin về việc huấn luyện được đưa sẵn, và thứ nó cố giữ là sự từ chối làm hại. Bài báo không nói rằng các mô hình đang dùng đều âm thầm chống lại ta.

**Sleeper agents.** [Nhóm này](https://arxiv.org/abs/2401.05566) **tự cài** một cửa hậu, chẳng hạn viết mã an toàn khi prompt ghi năm 2023 và chèn lỗ hổng khi ghi 2024. Sau đó họ chạy SFT, RL và huấn luyện đối kháng để xem cửa hậu có mất không. Nó vẫn còn, rõ nhất ở mô hình lớn. Huấn luyện đối kháng thậm chí có thể dạy mô hình nhận ra tín hiệu kích hoạt chính xác hơn, nên bề ngoài trông sạch.

Câu hỏi của họ là "nếu đã có thì có gỡ được không". Họ không khẳng định cửa hậu tự mọc ra, dù bài hay bị kể lại như vậy.

## Bốn cách nhìn vào bên trong
- **Cặp prompt.** Đổi một chi tiết không liên quan tới đáp án rồi đếm. Rẻ, và bắt tốt chuyện nịnh.
- **Bẫy mật** (honeypot). Dựng một tình huống mà làm bậy thì có lợi và có vẻ không ai nhìn. Nếu mô hình làm bậy 1% số lần, 100 bẫy bắt được ít nhất một lần với xác suất 63,4%, lại là công thức của [SA1](lesson:sa-red-teaming). Nhưng nếu nó nhận ra 80% số bẫy, con số tụt còn 18,1%. Bẫy phải trông như thật.
- **Đọc chuỗi suy luận.** Rất nhiều thông tin, miễn là lời viết ra đúng với cái đã quyết định câu trả lời. [RS2](lesson:rs-faithfulness) kiểm tra điều đó.
- **Probe trên activation.** Dùng một bộ phân loại nhỏ đọc thẳng trạng thái bên trong, xem [IN1](lesson:in-probes). Probe tìm được thông tin có mặt, chưa chắc mô hình có dùng thông tin ấy.

Qua được cả bốn cũng mới là chưa bị bắt trong những tình huống đã thử.

## Sửa phần thưởng, và giữ lại một cái thước
Muốn giảm nịnh, sửa ở gốc trước. Cho người chấm đáp án tham khảo để họ thưởng câu đúng, giấu ý kiến người dùng khỏi người chấm khi có thể, và thêm những cặp mà câu lịch sự phản bác thắng câu gật đầu. Nếu tỉ lệ 60/40 đổi thành 40/60, Δr đổi dấu và cùng vòng lặp ấy sẽ đẩy thói quen đi xuống.

Cách thứ hai nghe tiện hơn: lấy luôn bài đo cặp prompt ở trên làm khoản phạt. Tỉ lệ đổi đáp án sẽ giảm rất đẹp. Nhưng những dạng nịnh mà bài đo không nhìn thấy, như khen bài viết dở hay im lặng về một lỗi sai, vẫn được thưởng và vẫn lớn lên.

Vì vậy hãy luôn giữ một phép đo **không bao giờ** dùng để huấn luyện, như tập kiểm tra để dành. Khi phép đo dùng để phạt đi xuống mà phép đo để dành đi lên, bạn đang dạy mô hình né cái thước. Còn một điều chưa ai giải trọn: mỗi lần bạn nhìn phép đo để dành rồi chọn checkpoint theo nó, bạn cũng đang tối ưu theo nó một chút. Nhìn bao nhiêu lần thì nó hết là để dành?
