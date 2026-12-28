@lesson roadmap | LT | Lộ trình 24 tháng — Bản đồ toàn cảnh
@sig frameworkmap.p.note.h3.roadmap.anim.conceptlab.h3.p.reflist.reflist.reflist.reflist.reflist.reflist.reflist.reflist.note.h3.p.h3.reflist.h3.p.warn.h3.p.reflist.h3.p.reflist.h3.p.ul.p.p.p.h3.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p.p
@title
Lộ trình 24 tháng: bắt đầu từ đâu, đi tiếp thế nào
@short
Lộ trình 24 tháng
@lede
Khóa học có rất nhiều bài, và bạn không cần học hết. Trang này là tấm bản đồ: bảy giai đoạn, vài lối đi tắt, và sáu câu hỏi giúp bạn biết mình nên đặt chân vào chỗ nào trước.
@studio
- Làm sáu câu chẩn đoán trong bài. Với mỗi câu, ghi lại lời giải của bạn và mức trợ giúp đã dùng, rồi kể cho một người bạn nghe câu nào bạn chưa tự làm được và vì sao.
- Chọn một kỹ năng bạn đang thiếu và vẽ đường đi tới nó từ những gì bạn đã biết. Ở mỗi mũi tên, hãy giải thích bài sau cần điều gì của bài trước.
- Sau ít nhất vài ngày, chọn một việc chưa từng làm trong cụm vừa học và tự làm không xem lại bài. Kết quả đó khiến bạn đổi đường học ra sao?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

Mở menu lần đầu, có lẽ bạn sẽ hỏi: ngần này bài thì bắt đầu từ đâu? Cách nhanh nhất để biết là kéo xuống sáu câu chẩn đoán ở mục LT.8 và thử làm. Vướng câu nào, bạn biết ngay cần học bù phần nào.

Nếu bạn mới bắt đầu, cứ đi thẳng theo menu: toán nền đứng trước, rồi tới học sâu, Transformer, huấn luyện LLM, học tăng cường (RL) và cuối cùng là phần lõi của khóa. Còn nếu muốn nhìn toàn cảnh trước, hãy đọc tiếp từ đây.

Tấm bản đồ này lấy cảm hứng từ **quỹ đạo nghiên cứu công khai của Yang Yue (乐洋)** tại [LeapLab, Đại học Thanh Hoa](https://www.leaplab.ai/publications). Các công trình của anh đi từ nền tảng RL và offline RL, qua world models, tới khả năng suy luận của LLM, RLVR và diffusion LLM. Gặp những cái tên này lần đầu thì bạn chưa cần hiểu chúng: mỗi cái là một giai đoạn hoặc một nhánh trên bản đồ dưới đây, và sẽ được giải thích khi bạn tới đó.

Đích đến là **năng lực nghiên cứu**. Phương pháp mới nhất hôm nay sẽ cũ sau vài tháng. Còn việc nắm chắc nền tảng, biết dùng số liệu để xét một khẳng định, biết một giả định phổ biến sẽ hỏng ở chỗ nào thì dùng được lâu.

:::note Bản đồ này được vẽ thế nào
Đây là **lộ trình học tập** ta dựng lại từ các dấu vết nghiên cứu công khai, *không phải tiểu sử học tập chính thức* của ai cả. Hãy coi nó là một khung tham chiếu; bạn có thể đi đường khác và vẫn tới nơi. Hiện khóa học đào sâu nhất ở **Giai đoạn 5 (post-training và distillation)**, các giai đoạn còn lại được bổ sung dần.
:::

## LT.1 | Bảy giai đoạn

Bảng dưới đây chia quãng đường thành bảy giai đoạn. Giai đoạn 1 là nền chung, gồm toán, học sâu và Transformer, mà nhánh nào về sau cũng dùng tới. Từ đó trở đi bạn không buộc phải đi đủ cả bảy: LT.3 chỉ một đường ngắn cho người chỉ nhắm tới distillation, và LT.8 giúp bạn tìm chỗ đặt chân đầu tiên.

Ngay sau bảng có hai hình tương tác về chuyện quên và chuyện tự tin nhầm chỗ. Chúng đứng ở đây vì một lộ trình dài chỉ có nghĩa khi kiến thức của tháng đầu còn lại tới tháng cuối. LS sẽ giải thích số liệu đứng sau cả hai hình.

[[4 roadmap]]
% khối giữ nguyên, không sửa
[[/]]

[[5 anim]]
% scene=spacing id=anim-roadmap-1
.lens Hai năm là quãng đường dài, và kiến thức tháng đầu chỉ có ích nếu tháng cuối bạn còn nhớ. Hãy xem mỗi lần ôn lại kéo đường quên lên thế nào.
[[/]]

[[6 conceptlab]]
% model=calibration id=roadmap-lab-1
.lens Trước khi tự nhủ "phần này mình biết rồi", hãy thử chỉnh mức tự tin và tỉ lệ làm đúng. Khi hai con số lệch nhau, điểm Brier cho thấy cái giá của việc tự tin nhầm chỗ.
[[/]]

## LT.2 | Danh mục tài liệu theo lĩnh vực

Bên dưới là các tài liệu đọc thêm, xếp theo chủ đề. Bạn chưa cần mở chúng ngay: hãy làm thử vài ví dụ nhỏ trong bài học, rồi quay lại khi thấy thiếu nền hoặc muốn đào sâu.

Giáo trình và bài báo giúp bạn theo hai cách khác nhau. Giáo trình dạy nền, đọc được theo chương. Bài báo giải thích một phương pháp trong đúng thiết lập mà tác giả đã thử. Vì vậy, khi tìm hiểu một thuật toán cụ thể, hãy ưu tiên nguồn gốc và phiên bản đã dẫn ngay trong bài về thuật toán đó.

[[9 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[10 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[11 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[12 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[13 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[14 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[15 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[16 reflist]]
% khối giữ nguyên, không sửa
[[/]]

:::note Có nhất thiết phải học đủ 24 tháng?
Cả bảy giai đoạn đều đã có bài, kèm R1–R14 về nền tảng RL và MR1–MR15 về nghiên cứu distillation và phần thưởng tập thể. Còn con số 24 tháng chỉ là một cách chia thời gian để tham khảo, chưa ai đo xem học bao lâu thì thành thạo. Hãy sang giai đoạn mới khi bạn giải được bài tập và cả một biến thể của nó, dù lịch nói bạn đang sớm hay muộn.
:::

## LT.3 | Nếu mục tiêu của bạn là MOPD hoặc nghiên cứu distillation

Giả sử bạn đến đây chỉ vì một chủ đề: **policy distillation**, tức là dùng một mô hình teacher để dạy policy của mô hình student. Policy ở đây là cách mô hình chọn token kế tiếp. MOPD, cái tên bạn thấy khắp khóa học, là trường hợp nhiều teacher cùng dạy một student, ngay trên những câu do student tự viết ra.

Với mục tiêu ấy, bạn không cần học hết World Models, Embodied AI và Diffusion LLM trước. Có một đường ngắn hơn, đi qua năm chặng:

1. **F1–F4 rồi B2–B4.** Xác suất, lý thuyết thông tin, ước lượng gradient và tối ưu, sau đó là tokenization, khả năng tổng quát hóa và SFT. Thiếu phần này, các công thức loss về sau chỉ là ký hiệu.
2. **R1–R4.** Bốn bài RL đầu tiên, từ khái niệm phần thưởng tới PPO.
3. **Chương 2–6.** Phần lõi: GRPO (so các câu trả lời của cùng một đề với nhau), OPD (teacher chấm từng token student vừa viết), hai chiều của KL, độ lệch giữa lúc train và lúc sinh, rồi MOPD.
4. **MR1–MR6.** Các kiểu hỏng khi có nhiều teacher và những cách chữa đã được đề xuất.
5. **MR9–MR10.** Cách đo cho đúng, rồi tự làm một nghiên cứu nhỏ.

Các nhánh O1–O6 (offline RL), W1–W6 (world models) và D1–D5 (diffusion LLM) vẫn ở đó. Hãy rẽ vào khi câu hỏi nghiên cứu của bạn cần tới chúng.

## LT.4 | Vài cuốn sách dùng được suốt chặng đường

Có những cuốn sách bạn sẽ mở lại nhiều lần. Mỗi cuốn dưới đây ghi kèm nhóm bài mà nó hỗ trợ, nên bạn có thể đọc đúng chương đang cần.

[[21 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## LT.5 | Nhánh nghiên cứu 2026: từ đọc bài báo tới tự đặt giả thuyết

Đến một lúc nào đó, hiểu bài của người khác không còn đủ, bạn muốn tự đặt câu hỏi. Mười một bài MR đầu tiên được xếp theo đúng hành trình ấy.

- **MR1–MR2** củng cố nền tảng và làm rõ các khái niệm hay bị dùng lẫn.
- **MR3–MR6** xem distillation nhiều teacher hỏng ở đâu, và các cải tiến năm 2026 chữa thế nào.
- **MR7–MR8** mở sang hai chuyện thực tế: teacher và student dùng tokenizer khác nhau, và mô hình quên kỹ năng cũ.
- **MR9** dạy cách đo. Hãy đọc nó trước khi tin vào bảng kết quả của chính mình.
- **MR10** là một đợt nghiên cứu ngắn để bạn tự làm.
- **MR11** xét tình huống chỉ gọi được teacher qua API: cần baseline nào, và viết giả thuyết ra sao để dữ liệu có thể bác bỏ nó.

:::warn Đọc kết quả năm 2026 với một chút dè dặt
Nhiều bài MR dựa trên các bản preprint vừa công bố. Khóa học trình bày chúng đúng như tác giả báo cáo, tính tới ngày 24/10/2026. Nếu định dùng một con số cho bài báo của mình, hãy mở lại đúng phiên bản, đọc thiết lập thí nghiệm và tự kiểm chứng bằng số liệu.
:::

## LT.6 | Đọc thêm về distillation: nhóm B là gốc, nhóm C là mới

Nếu thích đọc theo dòng thời gian, bạn có thể bắt đầu từ **nhóm B**, những công trình đặt nền: DAgger (2011), Hinton KD (2015), Sequence KD (2016), MiniLLM (arXiv 2023, ICLR 2024) và GKD (arXiv 2023, ICLR 2024). MR1 và MR2 dẫn bạn đi qua các bài này.

**Nhóm C** gồm ba hướng mới hơn, mỗi hướng một câu hỏi. PromptSD ở MR12 hỏi có thể tạo ra teacher bằng soft prompt không. MR13 hỏi khi chỉ giữ top-$K$ token của teacher, ta có đánh rơi đúng token quyết định không. MR14 giới thiệu Concrete Score Distillation (CSD), một loss có thể dùng thay KL. Cả ba bài đều có bài tập và nói rõ thực nghiệm của bài báo mới phủ tới đâu.

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## LT.7 | Cập nhật 24/10/2026: RLCR và học cộng tác nhiều agent

Khi một nhóm agent cùng làm một việc và cả nhóm chỉ nhận một phần thưởng, công lao thuộc về ai? Đó là câu hỏi của **MR15: Reinforcement Learning from Collective Rewards (Avalon-M1)**. Bạn nên đọc nó sau A5–A6 về agent và cách đánh giá agent, R4 về PPO, và U2 về GSPO và CISPO.

Bài so sánh cách dùng chung một advantage cho cả nhóm với MOPD, MAPPO, COMA và PARL. Trong đó có phần toán, hình tương tác, lab NumPy và một phần phân tích an toàn. Nguồn là báo cáo kỹ thuật ngày 23/10/2026, vẫn đang được tác giả chỉnh sửa, nên chi tiết còn có thể thay đổi.

[[30 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## LT.8 | Sáu câu hỏi giúp bạn biết nên bắt đầu ở đâu

Tuổi tác, bằng cấp hay chức danh đều không cho biết bạn nên học bài nào tiếp theo. Một bài làm cụ thể thì có. Vì vậy hãy lấy giấy bút, thử sáu câu dưới đây **trước khi** đọc lời giải.

Mỗi câu cần một lời giải thích, một phép tính hoặc một đoạn code đủ rõ để người khác kiểm tra được. Nếu đọc lời giải xong bạn mới "à, ra vậy", hãy ghi là "cần gợi ý", đừng ghi là đã tự giải được. Sáu câu này giúp tìm chỗ cần học bù. Làm nhanh hay chậm, được mấy câu, đều không dự báo được kết quả một buổi phỏng vấn.

- **Hình học.** Chiếu $b=(2,0)$ lên đường thẳng sinh bởi $a=(1,2)$. Vì sao phần dư vuông góc với $a$?
- **Giải tích.** Cho logits $[0,\log 2,0]$, nhãn đúng là lớp 1 (đếm từ 0). Tính xác suất, cross-entropy và gradient theo logits.
- **Xác suất.** Bốn lần thành công, một lần thất bại, prior $\mathrm{Beta}(2,2)$. Ước lượng MLE là bao nhiêu, trung bình posterior là bao nhiêu? Nếu lấy mẫu từ posterior thì sai số Monte Carlo khác hai con số đó thế nào?
- **Tensor và Transformer.** Đầu vào $x$ có shape $[B,T,D]$. Shape của $QK^\top$ là gì, và causal mask đặt ở đâu? Đổi token cuối có làm logits ở đầu chuỗi đổi không?
- **RL.** Advantage âm, ratio bằng $1{,}3$, $\epsilon=0{,}2$. Hàm mục tiêu có cắt của PPO có biến ratio thật thành $1{,}2$ không? Gradient đẩy về hướng nào?
- **Thực nghiệm.** Sáu mô hình khác kích thước, train cùng số bước. Kết quả có cho biết cách chia tài nguyên tối ưu trong scaling law không? Còn thiếu số đo nào?

Thử xong rồi thì đối chiếu.

- **Hình học.** Hình chiếu là $(0{,}4;\,0{,}8)$, phần dư là $(1{,}6;\,-0{,}8)$. Nhân vô hướng phần dư với $a$ được $1{,}6-1{,}6=0$, nên chúng vuông góc.
- **Giải tích.** Softmax cho $[\tfrac14,\tfrac12,\tfrac14]$, loss bằng $\log 2$. Gradient là xác suất trừ nhãn one-hot: $[\tfrac14,-\tfrac12,\tfrac14]$.
- **Xác suất.** Posterior là $\mathrm{Beta}(6,3)$, trung bình $\tfrac23$, còn MLE là $0{,}8$. Sai số Monte Carlo đến từ việc ta chỉ rút hữu hạn mẫu; rút nhiều hơn thì nó giảm, trong khi posterior vẫn nguyên như cũ.
- **Tensor và Transformer.** Self-attention thông thường cho bảng điểm $[B,H,T,T]$, với $H$ là số head. Causal mask áp lên bảng này trước softmax. Ở chế độ đánh giá, giữ nguyên phần đầu chuỗi thì token tương lai không được phép làm đổi logits của phần đầu ấy.
- **RL.** Ta lấy giá trị nhỏ hơn giữa $-1{,}3$ và $-1{,}2$, tức là $-1{,}3$. Nhánh này vẫn có gradient, và nó kéo cái ratio đang quá cao xuống. Phép cắt chỉ sửa hàm mục tiêu, không trực tiếp sửa xác suất.
- **Thực nghiệm.** Chưa. Bạn cần ít nhất số tham số $N$, số token $D$ thật sự đã xử lý, lượng tính toán, quy trình đo và một thiết kế so sánh hợp lý. Cùng số bước chưa nói lên điều nào trong đó.

Mỗi câu thuộc về một bài, nên vướng câu nào bạn biết ngay chỗ học bù. Câu hình học là bài tính tay ở cuối B1, và LA2 làm lại nó với nhiều cột hơn. Câu giải tích là mục B7.5. Câu xác suất nằm trong F1. Câu tensor là phần shape của F6, câu RL là bảng các trường hợp của R4, còn câu thực nghiệm chính là lab sáu mô hình ở S5.

Nếu vướng nhiều ở ba câu đầu, kể cả khi chưa làm được câu nào, hãy đi **đường nền tảng**: [B1](lesson:b-linalg) → [B7](lesson:b-calculus), học cùng [F1](lesson:g1-prob) và F2, rồi P1/P2 (PyTorch) → N1/N2 (machine learning và deep learning cơ bản) → F6/F7/N5 (attention, khối Transformer, tự xây GPT). Muốn có nền ML rộng hơn thì thêm CL1–CL3 về phân cụm và biến ẩn; cụm này không phải điều kiện để học MOPD.

Nếu làm trôi cả sáu câu, bạn có thể đi **đường nhanh tới MOPD**: B2/F6/F7/F8 → R1/R2/R3/R4/R10 → Chương 2/3/4/6 → MR2/MR9. So với đường ở LT.3, đường này bỏ phần toán nền F1–F4 mà bạn vừa chứng tỏ là đã có. Bài nào bạn chứng tỏ được là mình làm được thì cứ bỏ qua.

Còn nếu đích của bạn là **nghiên cứu**, hãy nối D5, MR9 và MR10 với một câu hỏi có thể bị dữ liệu bác bỏ, và làm ra một sản phẩm người khác chạy lại được. Sau nền toán, bạn có thể học nhánh CNN và nhánh Transformer song song. Trong mỗi nhánh, các lab nhỏ chạy trên CPU giúp bạn hiểu quy ước và phép tính. Lab GPU là phần mở rộng, có cấu hình và ghi rõ trạng thái chạy riêng.

## LT.9 | Tự kiểm tra bằng thẻ năng lực, rồi chọn nhánh tiếp theo

Sáu câu ở LT.8 giúp bạn chọn điểm xuất phát. Còn sau mỗi cụm bài, bạn cần một cách khác để biết mình đã nắm được nó chưa. Tấm thẻ năng lực gồm năm câu tự hỏi, mỗi câu một dòng:

1. Bạn giải thích được cơ chế bằng lời của mình không?
2. Bạn dựng lại được công thức và các giả định không?
3. Bạn viết được code theo đặc tả không?
4. Ai đó cố ý cài một lỗi vào, bạn tìm và sửa được không?
5. Gặp một biến thể chưa thấy bao giờ, bạn giải được không?

Mỗi dòng ghi một số: 0 là chưa có bằng chứng, 1 là làm được khi xem lời giải, 2 là tự làm và giải thích được, 3 là làm được cả biến thể và nói được giới hạn. Thang này do khóa học đặt ra để bạn theo dõi mình, chưa được hiệu chuẩn như một bài kiểm tra năng lực. Dòng 1, 2 và 5 cũng là ba việc mà bài kế tiếp, HS, tập kỹ: giảng lại, dựng lại và vận dụng.

**Đừng cộng năm số lại**, vì tổng điểm che mất thứ bạn cần biết: dòng nào đang yếu. Mỗi dòng yếu có một bài luyện riêng. Nếu bạn viết code chạy đúng nhưng không giải thích được mask, hãy làm một bài dự đoán xem mô hình có nhìn trộm tương lai không. Nếu bạn hiểu công thức nhưng lấy sai trung bình, hãy tính tay một batch.

Nghỉ vài hôm, làm lại với shape hoặc số khác, ghi mức trợ giúp đã dùng rồi sửa đúng dòng còn yếu. Quiz và thanh tiến độ trên trang chỉ ghi lại việc bạn đã làm; tấm thẻ này mới cho bạn biết mình làm được gì.

Phần còn lại là bản đồ các nhánh. Bạn chỉ cần đọc dòng của nhánh mình quan tâm. Mũi tên là thứ tự nên giữ, vì bài sau thường dùng lại kết quả của bài trước.

**Toán và tối ưu.** Đến đây khi một phép biến đổi trong bài làm bạn khựng lại.

- *Đại số tuyến tính*: [LA1](lesson:la-spaces) → [LA2](lesson:la-projection) → [LA3](lesson:la-spectrum), từ không gian vector tới SVD.
- *Xác suất*: [PB1](lesson:pb-events) → [PB2](lesson:pb-moments) → [PB3](lesson:pb-density), từ biến cố tới mật độ.
- *Giải tích*: [CA1](lesson:ca-limits) → [CA2](lesson:ca-curvature) → [CA3](lesson:ca-expectations), từ giới hạn tới đạo hàm của kỳ vọng.
- *Ước lượng và suy luận*: đọc [Chương 1](lesson:foundations) trước, rồi [MC1](lesson:mc-design) về cách thiết kế phép ước lượng và [ST1](lesson:st-likelihood) về suy luận từ dữ liệu.
- *Lý thuyết thông tin*, sau F2: [IT1](lesson:it-coding) → [IT2](lesson:it-dependence) → [IT3](lesson:it-logloss) → [IT4](lesson:it-relative-entropy) → [IT5](lesson:it-divergences) → [IT6](lesson:it-variational) → [IT7](lesson:it-continuous) → [IT8](lesson:it-sequences) → [IT9](lesson:it-measurement). Nhánh này đáng đi nếu bạn định làm việc nhiều với KL.
- *Tối ưu, backprop và chuẩn hóa*: [OP1](lesson:opt-dynamics) → [OP2](lesson:opt-adaptive) → [OP3](lesson:opt-training-step); [BP1](lesson:bp-graph) → [BP2](lesson:bp-tensor) → [BP3](lesson:bp-autograd); [NM1](lesson:nm-statistics) → [NM2](lesson:nm-backward) → [NM3](lesson:nm-initialization). Ba chuỗi này trả lời câu hỏi "một bước huấn luyện thật ra làm những gì".

**Bên trong một mô hình ngôn ngữ.** Đến đây khi bạn muốn tự mở nắp máy ra xem.

- *Từ chữ tới vector*, sau B2: [TK1](lesson:tk-text) → [TK2](lesson:tk-bpe) → [TK3](lesson:tk-unigram) về tokenization, [EM1](lesson:em-lookup) → [EM2](lesson:em-objectives) → [EM3](lesson:em-sentence) về embedding. Hãy biết mô hình thật sự nhìn thấy những token nào trước khi bàn về xác suất hay độ giống nhau giữa các vector.
- *Kiến trúc*, sau F6/F7: [TF1](lesson:tf-architectures) → [TF2](lesson:tf-attention-backward) → [TF3](lesson:tf-block-geometry).
- *Attention, vị trí và cache*: [AT1](lesson:at-operator) → [AT2](lesson:at-heads) → [AT3](lesson:at-streaming); [PE1](lesson:pe-families) → [PE2](lesson:pe-rotary); [KV1](lesson:kv-lifecycle) → [KV2](lesson:kv-layout) → [KV3](lesson:kv-validity).
- *Sinh văn bản*, sau F8: [SD1](lesson:sd-sequences) → [SD2](lesson:sd-categorical) → [SD3](lesson:sd-transforms) → [SD4](lesson:sd-search) → [SD5](lesson:sd-constraints) → [SD6](lesson:sd-decisions) → [SD7](lesson:sd-speculation) → [SD8](lesson:sd-protocol).
- *Dữ liệu huấn luyện và perplexity*: [LM1](lesson:lm-corpus) rồi [LM2](lesson:lm-likelihood-eval), hai bài nối F8 với dữ liệu thật và cách đo likelihood.
- *SFT*, sau B4/F8: [SF1](lesson:sft-objective) → [SF2](lesson:sft-data) → [SF3](lesson:sft-packing) → [SF4](lesson:sft-adapters). Bạn sẽ thấy tensor và gradient gặp dữ liệu có nhãn, mask, cách ghép chuỗi và LoRA.
- *Mixture of Experts*, sau B5: [MX1](lesson:moe-origins) → [MX2](lesson:moe-router-gradient) → [MX3](lesson:moe-load-balance) → [MX4](lesson:moe-cost) → [MX5](lesson:moe-rl-replay).

**RLHF và học từ sở thích.** Đến đây khi bạn có dữ liệu "câu này hay hơn câu kia" và muốn dùng nó để dạy mô hình.

- *RLHF từng bước*: [HF1](lesson:hf-data) → [HF2](lesson:hf-reward) → [HF3](lesson:hf-objective) → [HF4](lesson:hf-ppo) → [HF5](lesson:hf-selection) → [HF6](lesson:hf-ai-feedback) → [HF7](lesson:hf-evaluation).
- *Reward model*, sau B6/HF1/HF2: [RM1](lesson:rm-scorer) → [RM2](lesson:rm-observations) → [RM3](lesson:rm-uncertainty) → [RM4](lesson:rm-overoptimization) → [RM5](lesson:rm-multiobjective) → [RM6](lesson:rm-process). Nhánh này đi từ loại nhãn tới bộ chấm điểm, độ bất định, chuyện mô hình khai thác kẽ hở của điểm số, và cách chấm từng bước.
- *DPO*: [DP1](lesson:dpo-objective) → [DP2](lesson:dpo-gradients) → [DP3](lesson:dpo-contracts) → [DP4](lesson:dpo-coverage) → [DP5](lesson:dpo-noise-evaluation). HF2 và HF3 cho bạn nền về sở thích và KL. S6 là bài tổng quan, có lab GPU riêng.
- *Ba hướng đi sau DPO*: [IP1](lesson:ipo-objective) → [IP2](lesson:ipo-estimation) về IPO; [SP1](lesson:simpo-objective) → [SP2](lesson:simpo-contracts) về SimPO; [KT1](lesson:kto-objective) → [KT2](lesson:kto-reference) về KTO. Ba hướng độc lập nhau, bạn chọn cái cần. Hướng nào cũng có phần suy công thức, tính tay, lab CPU và quiz.

**RL cho LLM.** Đến đây khi phần thưởng kiểm tra được, chẳng hạn đáp số đúng hay code qua test.

- *PPO và GRPO*: đọc R3/R4 và phần GRPO để làm quen, rồi [PG1](lesson:pg-surrogate) → [PG2](lesson:pg-clipping) → [PG3](lesson:pg-group-statistics) → [PG4](lesson:pg-kl-gradients) → [PG5](lesson:pg-weighting) để tự suy mục tiêu, cách ước lượng và quy ước cài đặt.
- *Đào sâu [Chương 2 · GRPO](lesson:grpo)*: [GR1](lesson:gr-group-design) về cách lấy mẫu theo nhóm, [GR2](lesson:gr-credit-design) về chia công cho từng đoạn đầu câu, [GR3](lesson:gr-update-audit) theo một rollout tới tận optimizer.
- *RLVR*, sau R1–R4/B6 và GRPO: [VR1–VR6](lesson:vr-foundations) ghép mục tiêu, bộ kiểm tra đáp án, dữ liệu, cách ước lượng, rollout và đánh giá thành một thực nghiệm trọn vẹn. A4 bàn riêng chuyện chia công theo từng bước.
- *RL mở rộng*, tiếp nối phần RL nền tảng: [R18](lesson:rl-exploration), [R19](lesson:rl-goals-hindsight), [R20](lesson:rl-dqn-family), [R21](lesson:rl-distributional), [R22](lesson:rl-offpolicy), [R23](lesson:rl-options), [R24](lesson:rl-multi-agent), [R25](lesson:rl-inverse), [R26](lesson:rl-optimism), [R27](lesson:rl-llm-algorithms), [R28](lesson:rl-maxrl), [R29](lesson:rl-local-practice).

**Distillation.** Đây là nhánh trung tâm của khóa học, nên các chương chính đều có bài đi kèm để đào sâu.

- *Nền tảng*: [KD1](lesson:kd-distributions) → [KD2](lesson:kd-estimators) → [KD3](lesson:kd-mixtures) → [KD4](lesson:kd-contracts) → [KD5](lesson:kd-capacity). Học cùng OPD, MOPD và MR1–MR14 để thấy loss, đích học, dữ liệu và bằng chứng chuyển giao khớp với nhau ra sao.
- *Sau [Chương 3 · OPD](lesson:opd)*: [OD1](lesson:od-sequence-gradients) tính gradient trên cả chuỗi, [OD2](lesson:od-state-coverage) theo dõi dữ liệu được thu và dùng lại thế nào, [OD3](lesson:od-query-design) bàn cách hỏi teacher cho đáng tiền. KD1–KD6 và MR1–MR14 là các nhánh liên quan.
- *Sau [Chương 4 · Forward/Reverse KL](lesson:kl)*: [KL1](lesson:kl-partitions) xem KL theo từng nhóm và phần đuôi, [KL2](lesson:kl-trust-geometry) nói về Fisher và hình học của vùng tin cậy, [KL3](lesson:kl-estimation-audit) kiểm tra phép đo khi mẫu ít và sự kiện hiếm.
- *Sau [Chương 5 · IcePop](lesson:icepop)*: [TM1](lesson:tm-policy-laws) về các policy bị lệch và ratio của đoạn đầu, [TM2](lesson:tm-selection-bias) về thiên lệch do lọc mẫu, baseline và mẫu số, [TM3](lesson:tm-system-audit) về sai khác số học, phát lại router và cách lọc bằng KL nhị phân.
- *Sau [Chương 6 · MOPD](lesson:mopd)*: [MI1](lesson:mi-objectives) về nhiều mục tiêu và Pareto, [MI2](lesson:mi-teacher-complementarity) về các teacher bù cho nhau, [MI3](lesson:mi-conditioning-composition) về ghép kỹ năng.

**Đọc báo cáo của các mô hình lớn.** Đến đây khi bạn muốn biết các nhóm thật sự làm gì, và báo cáo của họ cho phép kết luận tới đâu.

- *Sau [Chương 7 · MiMo/GLM](lesson:mimo)*: [CS1](lesson:cs-ablation-design) về thiết kế ablation nhiều yếu tố, [CS2](lesson:cs-benchmark-evidence) về đọc bảng benchmark. MR4/MR8/MR9/MR10 nối tiếp sang chọn teacher, phục hồi kỹ năng và nghiên cứu.
- *Sau [Chương 8 · Nemotron](lesson:nemotron)*: [NE1](lesson:ne-efficiency) phân biệt số bước, số token, lượng tính toán và thời gian tới đích; [NE2](lesson:ne-scheduling) về lịch chạy, chỗ phải chờ nhau và thiên lệch khi chỉ lấy câu xong sớm. MR8/MR9 giúp đo việc phục hồi kỹ năng.
- *Sau [Chương 9 · DeepSeek](lesson:deepseek)*: [DS1](lesson:ds-full-vocab) về lưu hidden state thay cho logits và tính KL theo từng mảnh, [DS2](lesson:ds-recovery) về khôi phục đúng trạng thái sau sự cố.
- *Sau [Chương 10 · Kimi](lesson:kimi)*: [KC1](lesson:kc-effort-budgets) về chia ngân sách suy nghĩ, [KC2](lesson:kc-clipped-signals) về thiên lệch khi cắt tín hiệu của teacher, [KC3](lesson:kc-partial-rollouts) về rollout bị chia thành nhiều đoạn.
- *Khép lại Chương 1–11* bằng [Tổng kết](lesson:summary), rồi [SY1](lesson:sy-retention-evidence) về cách khẳng định "tốt hơn mà không quên" và [SY2](lesson:sy-selection-validity) về việc chọn kết quả rồi xác nhận lại. Bài thực hành lớn tiếp theo là MR10 và D5.

**Agent và hệ thống tự cải tiến.** Hai chương này nằm sau Giai đoạn 6. Nếu vội, hãy đọc AG1, AG2, AG8, rồi SI1 và SI7 trước.

- *Agentic RL*: [AG1](lesson:ag-pomdp), [AG2](lesson:ag-environment), [AG3](lesson:ag-loss-mask), [AG4](lesson:ag-cold-start), [AG5](lesson:ag-turn-credit), [AG6](lesson:ag-compaction), [AG7](lesson:ag-async), [AG8](lesson:ag-reward-hacking).
- *RSI, hệ thống tự cải tiến*: [SI1](lesson:rsi-foundations), [SI2](lesson:rsi-self-training), [SI3](lesson:rsi-model-collapse), [SI4](lesson:rsi-self-proposing), [SI5](lesson:rsi-code-evolution), [SI6](lesson:rsi-dynamics), [SI7](lesson:rsi-audit).

**Diffusion và flow matching.** Chín bài này đứng ngay trước phần Diffusion LLM và đi từ gốc: [DF1](lesson:df-transport), [DF2](lesson:df-ddpm), [DF3](lesson:df-score), [DF4](lesson:df-sde-ode), [DF5](lesson:df-flow-matching), [DF6](lesson:df-solver-straight), [DF7](lesson:df-guidance), [DF8](lesson:df-distill), [DF9](lesson:df-rl). Hãy học đúng thứ tự, vì công thức của bài trước được dùng ngay trong bài sau. Chuỗi MX1–MX5 ở trên cũng vậy.

Sau cùng là hai nhóm bài bạn sẽ gặp rải rác trên đường, không cần tìm đọc riêng. Nhóm thứ nhất bổ sung cho những chương còn mỏng, mỗi bài nằm ngay sau bài nền của nó trong menu: [MC2](lesson:mc-hard-targets), [ST2](lesson:st-testing-bootstrap), [LM3](lesson:lm-training-dynamics), [LM4](lesson:lm-objective-variants), [PE3](lesson:pe-context-extension), [PO1](lesson:po-loss-map), [PO2](lesson:po-online-iterative), [KD7](lesson:paper-skew-kl), [CS3](lesson:cs-report-reconstruction), [NE3](lesson:ne-stage-selection), [DS3](lesson:ds-weight-sync), [SY3](lesson:sy-decision-analysis), [D6](lesson:d-masked-sampling), [C2](lesson:rlvr-escape-dynamics).

Nhóm thứ hai là **ghi chép từ các bài viết và mã nguồn năm 2026**, đặt ở chương liên quan: [FN1](lesson:fn-binary-group), [FN2](lesson:fn-switch-curves), [FN3](lesson:fn-offpolicy-triad), [FN4](lesson:fn-score-centering), [FN5](lesson:fn-weight-update), [AG9](lesson:ag-trajectory-audit), [AG10](lesson:ag-difficulty-dials), [AG11](lesson:ag-env-factory), [AG12](lesson:ag-decoupled-async), [AG13](lesson:ag-lean), [KD8](lesson:kd-pedagogical), [KD9](lesson:kd-language-gap), [KD10](lesson:kd-mopd-one-gpu), [IT10](lesson:it-compression), [IT11](lesson:it-geometry), [SD9](lesson:sd-refinement). Nếu bạn đang theo CS285, CS8803 hoặc đọc hai cuốn sách của Raschka, cuối bài [SD9](lesson:sd-refinement) có bản đồ nối chúng với khóa này.

Nhóm thứ ba thêm ngày 25/12/2026, gồm tám mảng mà khóa trước đó còn bỏ trống:

- **Tối ưu sau AdamW:** [OP4](lesson:op-beyond-adam), đứng ngay sau OP3.
- **Ảnh vào Transformer:** [VL1](lesson:vl-vit-clip) → [VL2](lesson:vl-connector), học được ngay sau TF3.
- **Nén mô hình:** [QZ1](lesson:qz-quantization) → [QZ2](lesson:qz-calibration-qat) → [QZ3](lesson:qz-pruning), khi bạn phải chạy mô hình trên máy nhỏ hơn.
- **Gộp trọng số:** [MG1](lesson:mg-task-vectors) → [MG2](lesson:mg-interference) → [MG3](lesson:mg-merge-or-distill). Bài cuối đặt cách này cạnh MOPD ở bài 6.
- **Suy luận lúc chạy:** [RS1](lesson:rs-cot) → [RS2](lesson:rs-faithfulness) → [RS3](lesson:rs-search) → [RS4](lesson:rs-distill-reasoning), đi tiếp từ N6.
- **Gọi công cụ:** [TC1](lesson:tc-schema) → [TC2](lesson:tc-training-eval), đứng trước chương Agentic RL.
- **Diễn giải mô hình:** [IN1](lesson:in-probes) → [IN2](lesson:in-sae) → [IN3](lesson:in-interventions) → [IN4](lesson:in-model-diffing).
- **An toàn sau huấn luyện:** [SA1](lesson:sa-red-teaming) → [SA2](lesson:sa-refusal) → [SA3](lesson:sa-misbehavior) → [SA4](lesson:sa-unlearning) → [SA5](lesson:sa-finetune-safety).

Nhóm thứ tư thêm ngày 28/12/2026 là một chương trọn vẹn: **các biến thể của OPD**, từ [OV1](lesson:ov-map) tới [OV11](lesson:ov-recipes), đứng ngay sau chương Kimi. OV1 là tấm bản đồ, nên hãy đọc nó trước. Nếu vội, đọc thêm OV5 (chọn teacher), OV9 (ghép với phần thưởng) và OV10 (khi OPD hỏng).
