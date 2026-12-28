# ov-self-distill
## Một mô hình, hai tờ đề
Bạn làm sai một bài toán. Thầy đi vắng, nhưng cuối sách có lời giải. Bạn đọc lời giải, gấp sách, rồi dò lại bài của mình từng dòng: chỗ này viết được, chỗ kia đáng lẽ phải rẽ hướng khác. Người chấm và người bị chấm là một.

[OPSD](https://arxiv.org/abs/2601.18734) (On-Policy Self-Distillation) làm đúng như vậy với mô hình ngôn ngữ. Student đọc đề x rồi tự viết câu ŷ. Teacher là **cùng mô hình ấy**, nhưng ngữ cảnh c_T của nó gồm đề và lời giải mẫu y★. Lời giải là thứ student không được thấy, nên gọi là **ngữ cảnh đặc quyền**. Teacher không viết chữ nào. Nó chỉ đọc câu của student và cho biết ở mỗi bước mình sẽ chọn token gì.

$$\mathcal L=\mathbb E_{\hat y\sim\pi_\theta}\Big[\frac{1}{|\hat y|}\sum_t D\big(\pi_T(\cdot\mid x,y^\star,\hat y_{<t})\,\|\,\pi_\theta(\cdot\mid x,\hat y_{<t})\big)\Big]$$

Đây là dạng A của chương, nhưng hãy nhìn chiều: teacher đứng trước. Nhóm tác giả thử ba phép đo trên Qwen3-1.7B với AIME 2025, và forward KL thắng (từ 36,7 lên 41,1 ở bước 100, trong khi reverse KL còn 35,0). [Bài 4](lesson:kl) đã nói chiều này bắt student phủ hết những gì teacher cho là có thể.

Còn một chi tiết dễ bỏ qua: teacher bị đóng băng ở trọng số ban đầu. Ở [mục 6.5](lesson:mopd), teacher trùng cả trọng số lẫn đầu vào với student thì tín hiệu bằng 0. Tại bước đầu tiên của OPSD, hai bên trùng trọng số, nên mọi tín hiệu đều đến từ phần ngữ cảnh khác nhau.

## Ba vị trí, tính bằng tay
Đề là 17 × 6. Student viết "Ta có 60 + 42 = 92." và quên nhớ 1. Ta nhìn ba vị trí, mỗi nơi chỉ có ba token để chọn. Các xác suất đều tự đặt.

- **Mở câu**, chọn giữa "Ta", "Đầu", "Vậy". Student: 0,80; 0,15; 0,05. Teacher vừa đọc lời giải mở bằng "Đầu tiên": 0,10; 0,80; 0,10.
- **Phép tính**, chọn giữa "102", "92", "khác". Student: 0,50; 0,45; 0,05. Teacher: 0,70; 0,25; 0,05.
- **Dấu câu**, chọn giữa ".", ",", "khác". Student: 0,95; 0,04; 0,01. Teacher: 0,97; 0,02; 0,01.

Lấy log-xác suất của teacher trừ của student tại token đã viết: "Ta" được −2,08, "92" được −0,59, dấu chấm được +0,02. Lỗi toán bị chê, đúng như ta mong. Nhưng từ mở câu bị chê nặng hơn gấp ba, dù "Ta có" chẳng sai gì.

Bây giờ tính KL như OPSD. Mỗi token v góp q ln(q/p), với q là teacher và p là student. Vị trí mở câu góp −0,208 + 1,339 + 0,069 = 1,201. Phép tính góp 0,236 − 0,147 + 0 = 0,089. Dấu câu góp 0,006. Cách mở câu chiếm 93% loss.

Bài báo đo được cùng hiện tượng: với Qwen3-1.7B, KL trung bình mỗi token là 0,85 ở nhóm từ nối kiểu cách và 0,14 ở nhóm token toán. Lời giải mẫu dạy hai thứ cùng lúc, cách nghĩ và cách nói, và cách nói thì ồn hơn.

## Đặt trần cho từng số hạng
OPSD thay mỗi số hạng bằng min(số hạng, τ) rồi mới cộng. Trong mã công bố, τ mặc định là 0,05, dùng trên cả từ điển. Từ điển của ta có ba token, nên hãy lấy τ = 0,3 cho dễ thấy. Chỉ có số hạng 1,339 của "Đầu" bị cắt. Loss ở vị trí mở câu giảm từ 1,201 còn 0,161.

Bạn có thể nghĩ: vậy "Đầu" vẫn được kéo lên, chỉ nhẹ tay hơn. Nghĩ thế rất tự nhiên, vì ở [KC2](lesson:kc-clipped-signals) ta chặn log-tỉ số, và điểm sau khi chặn vẫn giữ dấu, vẫn đẩy token đi. Ở đây thứ bị chặn là một số hạng của loss. Chạm trần rồi, nó thành hằng số, và đạo hàm của hằng số bằng 0. "Đầu" mất hẳn lực kéo.

Lấy đạo hàm theo logit của student, ta được lực đẩy trước và sau khi chặn:

- Mở câu, chưa chặn: −0,70; +0,65; +0,05. Tổng độ lớn 1,40.
- Mở câu, τ = 0,3: −0,06; −0,03; +0,09. Tổng độ lớn 0,18.
- Phép tính, cả hai trường hợp: +0,20; −0,20; 0. Tổng độ lớn 0,40.

Trước đó từ mở câu đẩy mạnh gấp 3,5 lần phép tính. Bây giờ phép tính dẫn đầu. "Đầu" thậm chí còn tụt nhẹ (−0,03), vì softmax lấy bớt của nó để nuôi "Vậy".

Trần thấp quá thì hỏng theo kiểu khác. Với τ = 0,05 trong ví dụ này, số hạng của "102" cũng chạm trần, và lực đẩy ở phép tính quay về phía "92". Tổng sau khi chặn còn có thể âm, nên nó không còn là một khoảng cách đúng nghĩa. Bài báo cho thấy trần giúp Qwen3-1.7B không sụp trên AIME 2024, và nói thẳng rằng họ chưa dò τ.

## Mức đỉnh hay mức cuối?
Trên Qwen3-1.7B, điểm trung bình ba bộ AIME 2024, AIME 2025 và HMMT 2025 đi từ 37,1 lên 43,4, còn GRPO đạt 37,7. Trước khi chép con số này, hãy đọc chú thích của bảng: 43,4 là mức **đỉnh**, GRPO cũng lấy đỉnh. Tại bước 100, OPSD đạt 42,5.

Nhìn kỹ hơn, đỉnh được lấy riêng cho từng bộ đề. AIME 2025 đạt đỉnh 43,9 ở bước 50, hai bộ kia ở bước 100. Trong các mốc được báo cáo, không checkpoint nào có trung bình 43,4 cả. Ở 4B và 8B, OPSD tại bước 100 được 61,4 và 63,4, thấp hơn đỉnh của GRPO là 62,7 và 64,0. Phần lợi rõ hơn nằm ở chi phí: mỗi đề OPSD viết một câu, tối đa 1.024 token, còn GRPO viết tám câu, mỗi câu tối đa khoảng 16.000 token.

## Luyện thêm thì điểm quay đầu
Phụ lục của OPSD có một câu ngắn: luyện quá 100 bước có thể sụp. [BOPD](https://arxiv.org/abs/2611.13680) đi tìm nguyên nhân. Họ luyện Qwen3-4B tới 200 bước rồi chấm khi tắt chế độ suy nghĩ, tức không cho mô hình viết nháp dài trước khi trả lời. Vì thế điểm ở đây thấp hơn bảng trên nhiều. Điểm trung bình lên 22,22% ở bước 140, rồi rơi xuống 9,07% ở bước 200.

Teacher đứng yên từ đầu, còn student thì thay đổi, và các tiền tố nó viết cũng trôi theo. Từ bước 20 tới bước 200, độ trùng top-16 (thước đo ở [OV5](lesson:ov-teacher-fit)) giảm từ 89,30% còn 79,21%. KL từ student tới teacher tăng từ 0,0719 lên 0,7038. Các đường này đi cùng nhau, nên tác giả viết là "liên quan tới", chưa phải bằng chứng nhân quả.

Cách chữa của họ có hai giai đoạn:

- **Giai đoạn một**: chạy OPSD 100 bước, được mô hình trung gian. Một phần lời giải đã ngấm vào trọng số.
- **Giai đoạn hai**: đóng băng mô hình trung gian làm teacher, lấy lại **mô hình gốc** làm student mới, rồi chạy OPD bình thường. Lần này cả hai chỉ đọc đề.

Trên Qwen3-4B, điểm đi từ 18,06 (gốc) qua 19,63 (giai đoạn một) tới 23,98. Nếu ở giai đoạn hai lại cho teacher xem lời giải, điểm chỉ còn 12,22 thay vì 23,15 (hai số này chấm 6 lần mỗi đề).

## Bốn chặng lời giải phải đi qua
Teacher có lời giải, student tiến bộ. Có phải nhờ lời giải không? [Bài kiểm toán](https://arxiv.org/abs/2611.16064) của Qiu và Agarwal chia đường đi thành bốn chặng rồi thử từng chặng trên Qwen3 cỡ 1.7B, 4B, 8B.

- **Source**: teacher có dùng được lời giải không? Có. Trên các bài khó, Qwen3-4B đúng 1,14% khi chỉ đọc đề, và 64,20% khi có lời giải.
- **Encoding**: mục tiêu từng token có tốt lên không? Có đổi, nhưng không nghiêng rõ về phía câu đúng. Trong đa số thiết lập, dùng KL để phân biệt câu đúng với câu sai chỉ ngang tung đồng xu.
- **Transmission**: student có học được không? Điểm có tăng, nhưng phần tăng lớn nhất không cần lời giải. Mục sau nói kỹ.
- **Expression**: khi tự viết, student có dùng điều vừa học không? Trong một thử nghiệm nhỏ, nó đoán các lời sửa ngày càng giỏi mà không sửa lỗi giỏi hơn một cách ổn định.

Chặng thứ hai gợi lại [KD8](lesson:kd-pedagogical). Mục KD8.4 đo rò rỉ bằng cách hỏi: xem đáp án rồi thì token này dễ viết hơn bao nhiêu? Đó chính là phép trừ ta vừa tính ở mục OV7.2. KD8 dùng nó để **trừ điểm** lời giảng, còn OPSD dùng nó làm tín hiệu dạy. Một token bỗng dễ viết hẳn lên có thể vì nó là bước đi đúng, cũng có thể vì teacher đã biết trước đích đến.

## Ô đối chứng còn thiếu
Qwen3 có một công tắc bật hoặc tắt phần suy nghĩ trước khi trả lời. Trong thiết lập chính của OPSD, student viết khi tắt, teacher chấm khi **bật**. Vậy teacher hơn student hai thứ: lời giải và chế độ suy nghĩ.

Đây là bài toán bốn ô ở [CS1](lesson:cs-ablation-design). Lấy Qwen3-4B, bước 100, điểm trung bình năm bộ đề khi tắt suy nghĩ:

- Mô hình gốc: 16,08. Nếu teacher tắt suy nghĩ và chỉ đọc đề, nó trùng hẳn với student lúc đầu, KL bằng 0, nên ô này cũng đứng ở đây.
- Teacher có lời giải, tắt suy nghĩ: 15,24.
- Teacher có lời giải, bật suy nghĩ: 28,66.
- Teacher **không** có lời giải, bật suy nghĩ: 43,87.

Nếu chỉ báo cáo ô thứ nhất và thứ ba, bạn có một câu chuyện đẹp: +12,58 nhờ lời giải. Ô thứ tư lật ngược nó. Giữ nguyên chế độ suy nghĩ, thêm lời giải làm điểm **giảm** 15,21. Tác giả gọi hiện tượng này là **reasoning arbitrage**: điểm tăng nhờ chuyển năng lực sẵn có ở chế độ bật sang chế độ tắt.

Đừng đi tới kết luận ngược lại rằng lời giải vô dụng. Khi chấm ở chế độ bật, Qwen3-1.7B được dạy kèm lời giải đạt 41,60, hơn bản chỉ đọc đề 2,59 điểm. Một biến thể lọc bớt phần tín hiệu chỉ do lời giải mà có (Purified OPSD) cũng giữ được điểm trên mức gốc ở cả ba cỡ. Các bài báo này đều mới, chủ yếu thử trên toán và mô hình tới 8B, và chưa được nhiều nhóm lặp lại.

Mỗi khi teacher có ngữ cảnh đặc quyền, hãy chạy thêm một bản y hệt nhưng bỏ ngữ cảnh ấy đi. [OD2](lesson:od-state-coverage) đã nhắc rằng thông tin student không bao giờ nhìn thấy chỉ có ích khi đề còn để lại manh mối. Vậy câu hỏi mở là: lời giải nên viết ngắn tới đâu, hay nên thay bằng gợi ý kiểu gì, để phần còn lại toàn là thứ student có thể tự lần ra?

# ov-agents
## Một ván bốn lượt
Một robot nhỏ được giao: "Lấy chìa khóa rồi mở tủ hồ sơ". Nó không nhìn thấy cả căn nhà. Mỗi **lượt**, nó viết vài câu suy nghĩ rồi ra một **hành động**, và môi trường trả về một **quan sát** bằng chữ. Mô hình ngôn ngữ làm việc theo vòng ấy gọi là agent. Với agent viết mã, hành động là chạy một lệnh, tức gọi công cụ, còn quan sát là dòng chữ mà lệnh in ra.

Đây là ván của nó:

- Lượt 1. Nghĩ: "Chìa chắc ở ngăn kéo". Làm: mở ngăn kéo. Thấy: trống.
- Lượt 2. Nghĩ: "Chắc mình nhìn sót". Làm: mở lại ngăn kéo. Thấy: trống.
- Lượt 3. Nghĩ: "Thử chỗ khác xem". Làm: đi vào bếp. Thấy: có một tủ bếp đang đóng.
- Lượt 4. Nghĩ: "Nhưng mình vẫn tin là ngăn kéo". Làm: quay lại mở ngăn kéo.

Trong OPD nhiều lượt, student tự chơi cả ván, còn teacher chấm từng token ở từng lượt. Câu hỏi của bài này là khi chấm lượt 4, teacher nên được đọc những gì. Đây vẫn là núm c_T của [OV7](lesson:ov-self-distill), nhưng một ván dài có nhiều thứ để cho xem hơn hẳn.

## Lịch sử lộn xộn kéo teacher theo
Cách làm thông thường là cho teacher đọc đủ lịch sử, đúng những gì student đã đọc. Nghe công bằng. Nhưng lịch sử ấy chứa cả những đoạn student tự thuyết phục mình.

Ta dựng một mô hình đồ chơi. Nếu chỉ nhìn việc đã làm và điều đã thấy, teacher biết ngăn kéo trống nên hiếm khi mở lại. Mỗi đoạn suy nghĩ cũ kéo xác suất của nó thêm 30% về phía student. Điểm của lượt là log-xác suất teacher trừ log-xác suất student, tức advantage dạng B.

- Lượt 1, mở ngăn kéo. Student 0,50, teacher 0,40. Chưa có suy nghĩ cũ, cả hai cách chấm đều cho −0,22.
- Lượt 2, mở lại. Student 0,60. Teacher gọn: 0,05, điểm −2,48. Teacher đọc hết: 0,7 × 0,05 + 0,3 × 0,60 = 0,215, điểm −1,03.
- Lượt 3, vào bếp. Student 0,20. Teacher gọn: 0,50, điểm +0,92. Teacher đọc hết: 0,32, điểm +0,47.
- Lượt 4, lại mở ngăn kéo. Student 0,60. Teacher gọn: vẫn 0,05, vẫn −2,48. Teacher đọc hết: 0,1 × 0,05 + 0,9 × 0,60 = 0,545, điểm chỉ còn −0,10.

Cùng một lỗi mà lượt 4 bị chê nhẹ hơn lượt 2 khoảng 11 lần. Nếu nhìn biểu đồ KL nhỏ dần theo lượt, bạn dễ mừng rằng student đã giống teacher. Ở đây thì ngược lại: teacher đã bị kéo về giống student.

[State-OPD](https://arxiv.org/abs/2610.13238) đo điều tương tự trên ALFWorld, một môi trường việc nhà bằng chữ. Họ dừng ván của student Qwen3-4B ở những chỗ khác nhau, rồi cho teacher Qwen3-32B chơi tiếp. Từ các chỗ dừng ở lượt 21 tới 30, teacher đọc đủ lịch sử xong việc 10,16% số lần, teacher không đọc suy nghĩ cũ xong 30,47%. Với các chỗ dừng ở mười lượt đầu, hai bên gần như nhau.

## Giấu suy nghĩ cũ, giữ việc đã xảy ra
State-OPD cho teacher đọc **trạng thái tương tác**: đề bài, cùng mọi hành động đã làm và mọi quan sát đã nhận. Phần bị bỏ là suy nghĩ của các lượt trước.

$$s_t=(g,\,o_0,\,a_0,\,o_1,\ldots,a_{t-1},\,o_t)$$

Có hai chỗ hay bị hiểu nhầm. Trạng thái này không phải bản tóm tắt: mọi hành động và quan sát còn nguyên từng chữ. Và student **không** bị giấu gì: nó vẫn viết với đủ lịch sử, như lúc triển khai. Suy nghĩ của chính lượt đang chấm cũng còn đó, vì nó nằm trong câu cần chấm.

Bỏ đi như thế có mất thông tin về căn nhà không? Không, với hai điều kiện: suy nghĩ chỉ tác động tới môi trường qua hành động, và mọi phản hồi đều được ghi trong quan sát. Teacher vẫn chưa biết chìa nằm đâu. Phần chưa biết ấy là trạng thái ẩn mà [AG1](lesson:ag-pomdp) sẽ gọi tên.

Phần thứ hai của phương pháp đổi chỗ tiêu ngân sách. Tại cùng một chỗ, giữ nguyên suy nghĩ rồi viết lại hành động 16 lần, thì 88,5% số chỗ chỉ ra đúng một hành động. Viết lại cả suy nghĩ thì con số ấy còn 44,3%. Vậy thay vì chơi bốn ván, họ chơi một ván, chọn nửa số lượt mà student phân vân nhất (entropy cao), và viết thêm sáu câu trọn vẹn ở mỗi chỗ. Ván bốn lượt: 4 + 2 × 6 = 16 câu, bằng bốn ván thường. Chọn chỗ để tiêu lời chấm chính là bài toán ở [OD3](lesson:od-query-design).

## Con số của State-OPD
Với student Qwen3-4B và teacher Qwen3-32B, tỉ lệ xong việc trung bình trên năm mục của ALFWorld, ScienceWorld và WebShop là 31,74%, so với 26,07% của OPD thường, đối thủ mạnh nhất trong bảng. Trên ALFWorld Seen, student đạt 43,39%, vượt cả teacher ở mức 38,39%.

Nó cũng bớt kẹt. Lấy mỗi lần hành động bị báo "không có gì xảy ra" làm mốc, rồi đếm xem có bao nhiêu mốc bị lặp lại y hệt ít nhất năm lần nữa. Từ bước huấn luyện 40 trở đi, tỉ lệ này luôn dưới 0,9% với State-OPD và luôn trên 4,9% với OPD thường.

Phần lợi tập trung ở ALFWorld. Trên hai mục ScienceWorld, State-OPD thua Guided-OPD, một cách khác. Mỗi cấu hình chỉ chạy một seed. Bảng ablation có đủ bốn ô như [CS1](lesson:cs-ablation-design) đòi hỏi: chỉ giấu suy nghĩ cũ đã đưa ALFWorld từ 32,42% lên 41,73%, chỉ chia lại ngân sách thì được 35,35%, làm cả hai được 44,55%.

## Xem cả bài mẫu thì dạy tệ hơn không dạy
Bây giờ teacher là chính student, như ở OV7. Cách tự nhiên nhất là đưa cho nó một ván mẫu đã thành công. [HINT](https://arxiv.org/abs/2606.11559) thử cách này với Qwen3-4B. Trên τ-bench-Retail (agent chăm sóc khách hàng), tỉ lệ thành công giảm từ 27,2 xuống 22,5. Trên WebShop, từ 21,8 xuống 17,4. Cả hai đều **thấp hơn mô hình chưa huấn luyện**.

Quay lại ván của ta. Bài mẫu lấy chìa trong tủ bếp rồi mở tủ hồ sơ. Khi chấm lượt 4, teacher đọc thấy hành động "mở tủ hồ sơ" và cho nó điểm cao. Nhưng student ở lượt 4 chưa có chìa. Teacher đang chấm xem hành động có giống bài mẫu không, còn câu cần hỏi là nó có hợp với chỗ này không.

Đây là họ hàng của cảnh ở KD8.1: thầy biết đáp án nên giảng thứ trò chưa với tới. Nhớ lại [OD2.7](lesson:od-state-coverage): để student tự đi giúp ta có những tiền tố đúng chỗ nó lạc. Bài mẫu lại kéo lời chấm về con đường mà student không đi.

## Một lời góp ý cho đúng lượt
HINT đổi cả ván mẫu lấy vài dòng. Chơi xong, chính mô hình đọc lại toàn bộ ván cùng kết quả, rồi viết cho từng lượt một lời góp ý ngắn, ví dụ "ngăn kéo đã trống từ lượt 1, hãy xem tủ bếp". Khi chấm lượt t, teacher thấy lịch sử của student, quan sát ngay sau lượt đó, kết quả cuối ván, và lời góp ý. Nó không thấy hành động nào ở các lượt sau.

Góp ý chỉ nằm trong ngữ cảnh của teacher, student không phải chép nó. Nhờ vậy lời góp ý sai chỉ làm lệch lời chấm của một lượt. Điều này đáng kể, vì trong 75 lời góp ý được chấm tay, 32% là sai hoặc rỗng.

Kết quả trên Qwen3-4B: τ-bench-Retail đạt 34,9 so với 33,2 của GRPO, WebShop đạt 68,8 so với 65,0, với **một** rollout mỗi đề thay vì tám. Giờ GPU chỉ giảm khoảng một nửa (4,87 so với 9,60), vì mỗi ván tốn thêm lượt viết góp ý và chấm. Khi đọc "ít rollout hơn 8 lần", hãy hỏi thêm về tổng thời gian, như [NE2](lesson:ne-scheduling) đã dặn.

[Composer 2.5](https://cursor.com/blog/composer-2-5) của Cursor dùng ý gần giống trên ván dài tới hàng trăm nghìn token. Agent gọi một công cụ không tồn tại, họ chèn vào đúng lượt đó một lời nhắc kèm danh sách công cụ có thật, rồi thêm loss KL **chỉ cho lượt ấy**. Bài viết không công bố số đo riêng cho kỹ thuật này, nên ta chỉ coi nó là một ví dụ đã được dùng thật.

## Mười phương pháp, cùng một sân
Mỗi bài báo tự chọn đối thủ và tự chạy đối thủ. [Zhong và cộng sự](https://arxiv.org/abs/2610.19789) chạy lại mười phương pháp tự chưng cất cho agent cùng với GRPO, trên bốn môi trường và ba cỡ Qwen3.5, tổng cộng 132 lần huấn luyện. State-OPD và HINT không nằm trong danh sách ấy.

Cả mười đều thắng GRPO ở đâu đó. Không phương pháp nào thắng ở khắp nơi. Tính trung bình 12 mục, chỉ hai cái vượt mức 49,68 của GRPO: PCSD với 54,26 và AgentOPSD với 51,34. Ngay PCSD cũng chỉ thắng 6 mục, thua 5, hòa 1.

ICSD là trường hợp đáng tính lại. Nó thắng 7 trên 12 mục mà trung bình chỉ 44,75. Ở WebShop cỡ 4B, nó kết thúc với 0% thành công, trong khi GRPO đạt 66,02. Riêng mục này lấy đi 66,02 / 12 = 5,50 điểm trung bình. Nếu mục đó hòa, ICSD sẽ được 50,25 và đứng trên GRPO. Đếm số lần thắng thì không thấy cú sập ấy.

Điểm cuối cũng giấu chuyện. Trên ALFWorld 4B, AgentOPSD đạt 60,0% ở bước 35, không vượt quá 4,3% suốt các bước 45 tới 70, rồi lên lại 79,3% ở bước 100.

## Trước khi cho teacher xem thêm một thứ
Hãy hỏi ba câu:

- Thứ này có giúp chấm **quyết định ở lượt này** không? Quan sát cũ và lời góp ý thì có.
- Nó có mời teacher chép một con đường khác không? Bài mẫu trọn ván thì có.
- Nó có mang theo thói quen của người đang bị chấm không? Suy nghĩ cũ thì có.

Rồi chạy ô đối chứng như ở OV7: bỏ thứ ấy đi, giữ nguyên phần còn lại. Các kết quả trên còn mới và chưa được nhiều nhóm lặp lại.

Còn một chỗ chưa ai trong các bài này trả lời trọn. Giả sử agent ghi một điều quan trọng vào phần suy nghĩ, còn quan sát gốc đã bị cắt khỏi ngữ cảnh vì ván quá dài. Lúc đó suy nghĩ cũ là trí nhớ duy nhất, và giấu nó đi là giấu luôn sự thật. Bạn sẽ tách trí nhớ khỏi lời tự thuyết phục bằng cách nào?
