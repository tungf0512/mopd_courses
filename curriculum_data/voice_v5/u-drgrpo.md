@lesson u-drgrpo | U1 | Dr. GRPO: Hai thiên lệch ẩn trong GRPO
@sig frameworkmap.meaning.p.p.h3.ul.anim.conceptlab.h3.analogy.p.h3.p.mathdeep.viz.key.code.note.h3.gpulab.summary.reflist.h3.p.p.p.h3.p.p.quiz
@title
Dr. GRPO: hai phép chia làm GRPO lệch đi
@short
Dr. GRPO và hai thiên lệch
@lede
Trong lúc DeepSeek-R1-Zero học bằng RL, câu trả lời của nó cứ dài dần ra. Nhiều người đọc đó là dấu hiệu mô hình biết suy nghĩ sâu hơn. Có một nhóm nghiên cứu đã hỏi lại: hay một phần chỉ là do cách ta chia trong công thức?
@studio
- Một bạn mới vào nhóm khoe: "Mô hình của mình trả lời dài gấp đôi rồi, chắc nó suy luận tốt lên." Dùng một ví dụ số, hãy giải thích cho bạn ấy hai phép chia trong GRPO làm gì, và bạn ấy cần xem biểu đồ nào trước khi kết luận.
- Không nhìn bài, bắt đầu từ $R_i-\operatorname{mean}(R)$ rồi thêm lần lượt từng phép chia. Sau mỗi bước, nói rõ câu nào hoặc prompt nào vừa nặng lên, và điều đó đúng trong điều kiện nào.
- Bạn có đủ GPU cho đúng bốn lần chạy trên GSM8K. Hãy thiết kế thí nghiệm so GRPO với Dr. GRPO, ghi trước một dự đoán bằng số về độ dài câu đúng và câu sai, và nói kết quả nào sẽ khiến bạn thừa nhận mình đoán sai.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why GRPO chia tín hiệu học hai lần: một lần cho độ dài câu trả lời, một lần cho độ lệch chuẩn của nhóm. Trông như việc dọn dẹp số cho gọn, nhưng mỗi phép chia lại đổi xem câu nào và prompt nào được ưu tiên. Hiểu được chúng, bạn sẽ đọc biểu đồ độ dài câu trả lời tỉnh táo hơn.
.learn
- Giải thích vì sao chia cho độ dài và chia cho độ lệch chuẩn tạo ra hai kiểu thiên lệch.
- Nói được Dr. GRPO bỏ đi những gì, và còn lại những gì nó không chữa.
- Tự chạy GRPO và Dr. GRPO cạnh nhau, đo riêng độ dài câu đúng và câu sai.
.pre Chương 2 (GRPO), F3 (policy gradient), FW3 (lab GRPO). PG3 và PG5 có các ví dụ tính tay nên đọc trước khi chạy lab GPU.
.next U2 (GSPO), U4 (entropy), A1 (DAPO), C1.
[[/]]

Ở Chương 2 ta đã học GRPO, thuật toán giúp DeepSeek-R1 học suy luận mà không cần critic. Có một hiện tượng nổi tiếng đi kèm: càng huấn luyện, **câu trả lời càng dài ra**, đều đặn cùng với điểm thưởng. Nhiều người giải thích rằng đây là lúc mô hình tự học được cách kiểm tra và sửa lỗi của chính nó, khoảnh khắc hay được gọi là "aha moment".

Bài báo **"Understanding R1-Zero-Like Training: A Critical Perspective"** (Liu và cộng sự, 2025) không vội tin vào câu chuyện ấy. Họ tháo công thức R1-Zero thành hai mảnh, **mô hình nền** và **thuật toán RL**, rồi soi từng mảnh. Mảnh nào cũng có điều bất ngờ, và ta sẽ đi theo đúng thứ tự đó.

## U1.1 | Mô hình nền đã biết gì trước khi RL bắt đầu?

- **DeepSeek-V3-Base đã có "aha moment" từ trước khi chạy RL.** Vậy thói quen xem lại lời giải không hoàn toàn do RL tạo ra.
- **Bản nền của Qwen2.5 giải toán rất tốt, kể cả khi không dùng prompt template.** Điều này cho thấy dữ liệu pretraining của nó đã chứa rất nhiều bài dạng này.
- Bài học để mang theo: khi thấy RL "tạo ra" một năng lực, hãy đo xem mô hình nền đã có năng lực ấy tới đâu. Chương C1 về giới hạn của RLVR cũng xoay quanh câu hỏi này.

[[6 anim]]
% scene=groupadv id=anim-u-drgrpo-1
.lens Giảm dần số câu đúng trong nhóm. Câu đúng càng hiếm thì advantage của nó càng lớn; đó là một trong hai thiên lệch ta sắp bàn.
[[/]]

[[7 conceptlab]]
% model=reduction id=u-drgrpo-lab-1
.lens Giữ nguyên loss trung bình của từng câu, chỉ kéo số token. Trung bình theo token và trung bình theo câu, con số nào sẽ chạy?
[[/]]

## U1.2 | Thiên lệch thứ nhất: câu càng dài, mỗi token bị phạt càng nhẹ

:::analogy Chia hình phạt theo số dòng
Hai học sinh cùng làm sai một bài và cùng bị trừ 1 điểm, nhưng điểm trừ được rải đều lên từng dòng đã viết. Em viết 100 dòng bị trừ $0{,}01$ mỗi dòng. Em viết 400 dòng chỉ bị trừ $0{,}0025$ mỗi dòng. Nhìn từng dòng, viết dài mà sai trông nhẹ tội hơn.

Hình ảnh này chỉ cho thấy trọng số trên mỗi token. Nó không nói mô hình cố ý viết dài để né phạt, và cũng chưa cho biết tổng gradient sẽ ra sao.
:::

Trong GRPO, vai trò của phép rải điểm ấy thuộc về hệ số $1/|o_i|$, với $|o_i|$ là số token của câu trả lời thứ $i$. Hai câu có cùng advantage thì câu dài hơn đóng góp ít hơn trên mỗi token. Các tác giả Dr. GRPO chỉ ra rằng như vậy ta đang tối ưu một thứ khác với tổng phần thưởng kỳ vọng, và báo cáo ảnh hưởng của nó lên độ dài lẫn chất lượng trong thí nghiệm của họ. Còn mô hình của bạn có dài ra hay không thì còn tùy dữ liệu, phần thưởng, KL và quá trình tối ưu, vì mọi token dùng chung một bộ tham số. PG5 có một phản ví dụ tính tay cho đúng chuyện độ dài và baseline này.

## U1.3 | Thiên lệch thứ hai: prompt nào có tiếng nói lớn hơn?

Phép chia thứ hai nằm ở cấp prompt. Sau khi trừ trung bình nhóm, GRPO chia tiếp cho độ lệch chuẩn của điểm thưởng trong nhóm. Nhóm nào điểm gần như giống nhau thì độ lệch chuẩn nhỏ, chia cho số nhỏ thì tín hiệu phồng lên. Vậy là trọng số của một prompt phụ thuộc vào việc hôm đó ta tình cờ lấy mẫu được những câu nào. Nếu cả nhóm bằng điểm thật sự thì tử số bằng 0 và độ lệch chuẩn cũng bằng 0, nên mã phải có cách xử lý riêng. Cũng đừng chỉ nhìn vào phép chia: một prompt đẩy mô hình mạnh hay yếu còn tùy nó có thường xuyên cho ra nhóm vừa đúng vừa sai hay không, rồi tới phép cắt và cách lấy mẫu. PG3 liệt kê đủ mọi khả năng với $G=2$ để bạn thấy hướng gradient bị xoay đi thế nào.

[[13 mathdeep]]
% công thức (giữ nguyên): \underbrace{\dfrac{R_i-\operatorname{mean}(R)}{\operatorname{std}(R)}\cdot\dfrac{1}{|o_i|}}_{\text{GRPO: 2 hệ số gây lệch}}\qquad\longrightarrow\qquad \underbrace{R_i-\operatorname{mean}(R)}_{\text{Dr. GRPO}}
.name Trọng số thật sự của một token: GRPO và Dr. GRPO
.read
- R_i-\operatorname{mean}(R) :: Phần cốt lõi: câu này hơn hay kém trung bình nhóm bao nhiêu. Vì trung bình có tính cả chính câu đó, kết quả nhỏ hơn một chút so với khi lấy trung bình các câu còn lại, đúng bằng hệ số $(G-1)/G$.
- 1/\operatorname{std}(R) :: Hệ số theo prompt: nhóm có điểm thưởng ít dao động thì được phóng to.
- 1/|o_i| :: Hệ số theo độ dài: câu càng dài, mỗi token nhận càng ít tín hiệu.
.whole Dr. GRPO bỏ cả hai phép chia để quay về mục tiêu mà bài báo phân tích. Nó chỉ sửa hai trọng số này. Sai lệch do phép cắt, do lấy mẫu ít hay do optimizer thì vẫn còn đó.
.intuition Người ta vẫn có thể chia cho một hằng số cố định, chẳng hạn độ dài tối đa. Hằng số chỉ co giãn cả loss như nhau nên không thiên vị câu dài hay câu ngắn. Nó cũng không hứa rằng viết dài hết có lợi ở mọi bài toán; PG5 giải thích kỹ mối nối này.
.origin Mục 3 của bài báo chỉ ra rằng một số bản cài đặt lúc họ khảo sát có chia cho độ dài thật. Tác giả đoán thói quen này được thừa hưởng từ mã pretraining; đó là phỏng đoán, chưa phải điều đã được xác minh cho mọi trainer.
[[/]]

[[14 viz]]
[[/]]

:::key Bỏ hai phép chia thì được gì?
Theo bài báo, Dr. GRPO ngăn được chuyện câu trả lời SAI ngày một dài ra. Nhờ đó họ **tiết kiệm token hơn hẳn** mà khả năng suy luận vẫn giữ nguyên. Với một công thức huấn luyện tối giản, Qwen2.5-Math-7B cộng Dr. GRPO, họ đạt kết quả rất mạnh ở cỡ 7B.
:::

[[16 code]]
.title Trọng số mỗi token: GRPO so với Dr. GRPO
.prompt Cho advantage $+1$ hoặc $-1$ và hai độ dài 100, 400 token. Tính trọng số mỗi token theo GRPO (chia cho độ dài câu) và theo Dr. GRPO (chia cho hằng số `MAX`).

Sau đó chia cho độ lệch chuẩn trên hai nhóm: nhóm dễ có $3/4$ câu đúng, nhóm vừa có $2/4$ câu đúng. Đoán trước xem câu sai ở nhóm nào bị phạt nặng hơn.
.explain Với GRPO, câu sai dài 400 token chỉ bị phạt $-0{,}0025$ mỗi token, còn câu sai dài 100 token bị $-0{,}01$, gấp 4 lần. Dr. GRPO cho cả hai cùng một mức $-0{,}001$.

Ở phần độ lệch chuẩn, câu sai duy nhất của nhóm dễ nhận advantage $-1{,}73$, còn câu sai của nhóm vừa chỉ nhận $-1$. Cùng là một câu sai, khác nhau ở chỗ các bạn cùng nhóm làm được bài tới đâu.
[[/]]

:::note Mẹo khi đọc biểu đồ huấn luyện
Thấy độ dài trung bình tăng, bạn hãy tách nó thành hai đường: **độ dài câu ĐÚNG** và **độ dài câu SAI**. Nếu phần dài ra chủ yếu là câu sai, hãy nghi ngờ thiên lệch độ dài trước khi khen mô hình suy luận tốt lên.
:::

## U1.4 | Tự kiểm chứng trên B300

[[19 gpulab]]
.goal Chạy GRPO trên GSM8K hai lần, một lần với công thức gốc và một lần với Dr. GRPO. Trong cả hai lần, theo dõi riêng độ dài trung bình của câu ĐÚNG và câu SAI, đúng như mẹo ở trên.
.expect Ta dự kiến với `grpo`, độ dài câu sai tăng nhanh hơn câu đúng; còn với `dr_grpo --no_std`, độ dài câu sai được kìm lại mà độ chính xác không kém đi. Đây là xu hướng chờ đợi, chưa phải số đo.

Mức chênh lệch tùy mô hình và số bước. 300 bước có thể chỉ cho thấy đoạn đầu, nên hãy so hai đường chứ đừng so một điểm. Nếu gặp lỗi tham số, xem tài liệu `GRPOConfig` của đúng phiên bản TRL bạn cài, vì tên và giá trị của `loss_type`, `scale_rewards` có thể thay đổi.
.map
- U1.2 · Thiên lệch độ dài :: `loss_type="grpo"` chia loss mỗi câu cho độ dài của chính nó. `"dr_grpo"` chia cho một hằng số, nên độ dài không còn ảnh hưởng tới trọng số mỗi token.
- U1.3 · Thiên lệch theo độ khó :: `--no_std` đặt `scale_rewards=False`. Khi đó advantage chỉ là phần thưởng trừ trung bình nhóm.
- U1 · Mẹo đọc biểu đồ :: Hàm thưởng ghi lại số từ của từng câu, tách theo đúng và sai, rồi in trung bình định kỳ. Nếu chủ yếu câu SAI dài ra, bạn đang có dấu hiệu của thiên lệch độ dài.
- FW3 · Cấu hình :: Phần còn lại giống lab GRPO ở FW3: vLLM colocate, $G=8$, bf16. Mỗi tiến trình in log riêng nên bạn sẽ thấy 8 dòng mỗi lần in.
[[/]]

[[20 summary]]
.items
- Chia cho độ dài làm câu dài bị phạt nhẹ hơn trên mỗi token. Chia cho độ lệch chuẩn làm prompt có điểm gần đồng đều nặng hơn. Nhóm bằng điểm hết thì cần xử lý riêng.
- Dr. GRPO bỏ cả hai và báo cáo dùng ít token hơn trong thiết lập của họ. Sang mô hình hay bài toán khác, bạn cần tự đo lại.
- Trước khi kết luận từ độ dài, hãy tách câu đúng với câu sai. Lab U1.4 cho bạn tự làm việc đó trên B300.
[[/]]

[[21 reflist]]
[[/]]

## U1.5 | Muốn đổ lỗi cho phép chia, phải giữ yên mọi thứ khác

Giả sử bạn bỏ độ lệch chuẩn, tiện tay tăng cỡ nhóm và sửa luôn hàm thưởng, rồi thấy điểm tăng. Điểm tăng nhờ cái nào? Không ai biết được nữa. Muốn đo riêng tác dụng của phép chuẩn hóa, nhánh thí nghiệm chỉ được khác nhánh gốc ở đúng bước ấy: cùng cỡ nhóm, cùng độ dài sinh tối đa, cùng phần thưởng. Trước khi chạy cũng nên ghi ra những chi tiết hay bị bỏ quên, như độ lệch chuẩn tính theo tổng thể hay theo mẫu, $\epsilon$ bằng bao nhiêu, loss gộp theo câu hay theo token.

Cách làm gọn là lập một bảng, mỗi dòng gồm công thức, tên tensor, cách gộp, và tham số tương ứng trong mã. Bên cạnh đó, thử tính tay hai trường hợp góc: nhóm mọi câu bằng điểm và nhóm chỉ có một câu. Bạn sẽ thấy câu "không chia độ lệch chuẩn" chưa trả lời hết mọi tình huống. Nếu dữ liệu có nhiều độ dài khác nhau, hãy báo cáo cả phân phối độ dài, vì một con số loss trung bình rất dễ giấu mất chuyện câu dài hay prompt khó đang bị đối xử khác.

Cần tính tay thì [PG3](lesson:pg-group-statistics) có gradient chính xác cho một nhóm hữu hạn, còn [PG5](lesson:pg-weighting) dựng phản ví dụ về độ dài và baseline. Bỏ hai phép chia xong, sai số do phép cắt, do ước lượng và do optimizer vẫn cần được để mắt.

## U1.6 | Bốn nhánh để tách hai nguyên nhân

Dr. GRPO đổi hai thứ cùng lúc, nên so thẳng nó với GRPO chỉ cho biết tác dụng gộp. Muốn biết thứ nào làm độ dài trôi đi, ta lập bảng hai nhân hai: có hoặc không chia độ lệch chuẩn, chia cho độ dài thật hoặc cho hằng số cố định. Bốn nhánh này cho bạn tác dụng của từng thay đổi khi đứng một mình, và cả chuyện chúng có cộng hưởng với nhau không. Ở lần đối chiếu đầu tiên, dùng chung một batch câu trả lời đã sinh sẵn, cùng mặt nạ, cùng ngưỡng cắt, cùng phần thưởng, rồi so trọng số từng nhóm và phần gradient đóng góp theo độ dài.

Hai nguyên nhân này thật sự tách được. Ở [GR1](lesson:gr-group-design), bỏ chia độ lệch chuẩn đã đổi gradient kỳ vọng theo prompt dù chẳng có gì liên quan tới độ dài. Ở [PG5](lesson:pg-weighting), bỏ chia độ dài đã đổi phần đóng góp của từng câu dù phần thưởng giữ nguyên. Khi chuyển sang so kết quả huấn luyện trọn vẹn, hãy cho mỗi nhánh cùng ngân sách huấn luyện và cùng số câu sinh, rồi báo cáo thêm điểm theo từng khoảng độ dài.

[[29 quiz]]
.qs
Q: Độ dài trung bình tăng theo thời gian huấn luyện. Dấu hiệu nào khiến bạn nên nghi ngờ thiên lệch độ dài thay vì kết luận mô hình suy luận tốt hơn?
A) Loss giảm đều
*B) Chủ yếu câu SAI dài ra, câu đúng gần như giữ nguyên
C) Độ chính xác tăng
D) GPU chạy nhanh hơn
E: Nếu mô hình suy nghĩ kỹ hơn một cách có ích, ta chờ câu đúng cũng đổi theo. Câu sai dài ra là manh mối đáng nghi. Muốn chắc nguyên nhân, bạn vẫn cần thí nghiệm bỏ riêng phép chia độ dài với cùng ngân sách.

Q: Vì sao chia cho độ dài thật có thể tạo lợi thế cho câu trả lời SAI mà dài?
A) Vì câu dài thường chính xác hơn
*B) Vì cùng advantage âm, câu dài bị phạt nhẹ hơn trên mỗi token
C) Vì GPU xử lý câu dài nhanh hơn
D) Vì câu dài được cộng thêm phần thưởng
E: Hệ số $1/|o_i|$ làm mức phạt trên mỗi token nhỏ đi khi câu dài ra: $-0{,}0025$ với 400 token so với $-0{,}01$ với 100 token. Nó làm lệch trọng số, còn mô hình có dài ra thật hay không thì phải đo.

Q: Thiên lệch theo độ khó của câu hỏi trong GRPO đến từ đâu?
*A) Từ việc chia advantage cho độ lệch chuẩn điểm thưởng của TỪNG câu hỏi
B) Từ learning rate giảm dần theo thời gian
C) Từ số hạng phạt KL
D) Từ cách tokenizer tách chữ
E: Mỗi prompt có một độ lệch chuẩn riêng, tính từ vài câu vừa sinh, nên trọng số giữa các prompt bị đổi. Nhóm bằng điểm hết có tử số bằng 0, và prompt có hay cho nhóm vừa đúng vừa sai hay không cũng ảnh hưởng tới tín hiệu cuối cùng.

Q: Dr. GRPO sửa hai thiên lệch bằng cách nào?
A) Thêm một critic để ước lượng baseline cho từng token
*B) Chia cho hằng số thay vì độ dài câu, và bỏ chia cho độ lệch chuẩn
C) Tăng số câu trả lời cho mỗi prompt
D) Dùng reward model lớn hơn
E: Nó bỏ đúng hai phép chia gây lệch trọng số. Phần còn lại, $R_i-\operatorname{mean}(R)$, vẫn chứa hệ số $(G-1)/G$ vì trung bình có tính cả câu đang xét, và các nguồn sai lệch khác vẫn còn.
[[/]]
