# ov-teacher-fit
## Hai thầy ngang điểm, trò học khác nhau
Student là Qwen3-1.7B-Base, một mô hình gốc chưa được dạy trò chuyện. Bạn được chọn một trong hai teacher cỡ 4B. Thầy thứ nhất là Qwen3-4B bản không suy nghĩ, đã được nhà làm mô hình rèn kỹ. Thầy thứ hai là Qwen3-4B-Base, chỉ được luyện thêm toán bằng GRPO. Điểm thi toán của hai thầy xấp xỉ nhau. Chọn ai cũng được chăng?

Bài báo [Rethinking On-Policy Distillation](https://arxiv.org/abs/2604.13016) chạy OPD với cả hai, cùng dữ liệu, cùng cấu hình. Trò của thầy GRPO hơn hẳn. Về sau hai lần chạy giống teacher ngang nhau, vậy mà khoảng cách điểm vẫn còn.

[KD5](lesson:kd-capacity) đã nhắc rằng giỏi giải bài chưa chắc giỏi dạy, và [bài 6](lesson:mopd) ở mục 6.7 để lại ba giả thuyết mà chưa có cách đo. Đây là núm vặn thứ tư của chương: teacher từ đâu ra, và có hợp với tiền tố của student không. Ta sẽ dựng cây thước trước, rồi xem hai hướng sửa: kéo student lại gần teacher, hoặc luyện chính teacher.

## Đếm ứng viên chung
Tại một tiền tố do student viết, mỗi bên có một phân phối cho token kế tiếp. Lấy k token mỗi bên thích nhất rồi đếm số token nằm ở cả hai danh sách. Chia cho k, lấy trung bình trên các vị trí, ta được **độ trùng top-k**:

$$\text{độ trùng}=\mathbb E_t\left[\frac{\big|\operatorname{TopK}(\pi_\theta)\cap\operatorname{TopK}(\pi_T)\big|}{k}\right]$$

Thử với k = 3 và sáu token A đến F. Đây là số đồ chơi. Mỗi dãy ghi xác suất theo thứ tự A, B, C, D, E, F.

- Vị trí 1: student 0,50 · 0,30 · 0,10 · 0,05 · 0,03 · 0,02, teacher 0,80 · 0,12 · 0,05 · 0,01 · 0,01 · 0,01. Cả hai cùng chọn A, B, C: chung 3/3.
- Vị trí 2: student 0,40 · 0,30 · 0,15 · 0,10 · 0,03 · 0,02, teacher 0,30 · 0,05 · 0,25 · 0,35 · 0,03 · 0,02. Teacher thích D, A, C: chung 2/3.
- Vị trí 3: student 0,90 · 0,05 · 0,03 · 0,01 · 0,006 · 0,004, teacher là dãy ấy nhưng đảo thứ tự năm token cuối. Chỉ còn A chung: 1/3.

Trung bình là (3 + 2 + 1)/9 ≈ 0,667.

## Một con số chưa đủ
Nhìn danh sách, bạn sẽ bảo vị trí 3 lệch nhất. Nghĩ vậy rất tự nhiên, vì phép đếm coi mọi token ngang nhau. Hãy cộng xác suất nằm trên phần chung, gọi là **phần xác suất chung**.

Vị trí 3 chỉ chung mỗi A, nhưng A chiếm 0,90 ở cả hai bên. Vị trí 2 chung hai token mà mỗi bên chỉ có 0,55, vì B của student và D của teacher nằm ngoài. Tính reverse KL thì vị trí 2 là 0,451 nat, vị trí 3 là 0,155 nat. Chỗ trùng ít nhất lại lệch ít nhất.

Con số thứ ba là **khoảng cách entropy**: lấy entropy của teacher trừ entropy của student, bỏ dấu. Entropy đo độ phân vân. Vị trí 1 trùng trọn vẹn, nhưng student có entropy 1,271 còn teacher 0,721. Cách nhau 0,550: cùng ý, khác độ chắc chắn.

Đừng đọc khoảng cách này một mình. Student (0,9; 0,1) và teacher (0,1; 0,9) phân vân y như nhau nên khoảng cách bằng 0, trong khi hai bên cãi nhau kịch liệt.

## Đọc đường cong, đừng chỉ đọc điểm đầu
Trong bài báo, k = 16. Student là R1-Distill-1.5B, teacher là JustRL-1.5B, tức chính bản ấy được luyện thêm bằng RL. Lần chạy này thành công: độ trùng tăng từ khoảng 72% lên trên 91%. Phần chung giữ 97% tới 99% xác suất suốt quá trình, và khoảng cách entropy hẹp dần. Chỉ tính loss trên token chung cũng cho kết quả gần bằng dùng cả top-k của student.

Đổi teacher sang R1-Distill-7B, điểm thi nhỉnh hơn một chút, thì cả ba đường gần như đứng yên và student không khá lên. Có một chi tiết dễ đánh lừa: lần chạy hỏng này khởi đầu với loss **nhỏ hơn**, và gradient cũng yếu hơn. Loss thấp ở đây là dấu hiệu chẳng có gì kéo student đi.

Lệch quá xa cũng hỏng. Trong [bài báo MOPD](https://arxiv.org/abs/2606.30406), người ta thay thầy toán cùng gốc của Qwen3-30B-A3B bằng Qwen3-235B-A22B, giỏi toán hơn hẳn. KL ban đầu mỗi token nhảy từ khoảng 0,04 lên 0,19, và điểm toán của student giảm.

## Hợp thôi thì chưa đủ
Hãy lấy một teacher là bản sao của student. Độ trùng 100%, khoảng cách entropy 0. Lời dạy cũng bằng 0, vì log-tỉ số ở mọi token bằng 0. Thước đo độ hợp cho điểm cao nhất đúng người thầy vô dụng nhất.

Vì vậy bài báo nêu hai điều kiện. Một: hai bên có lối nghĩ tương thích. Hai: teacher phải mang tới năng lực mà student chưa gặp khi huấn luyện. R1-Distill-7B vướng ở điều thứ hai. Nó và student ra đời từ cùng một công thức chưng cất, nên điểm cao hơn có thể chỉ là khớp cùng dữ liệu ấy kỹ hơn. Skywork-OR1-Math-7B, tức chính bản 7B ấy được luyện thêm bằng RL, thì dạy được nhiều hơn hẳn.

Thí nghiệm ngược còn lạ hơn. Lấy JustRL-1.5B làm student rồi cho R1-Distill-7B dạy. Thầy có điểm cao hơn trò một chút, vậy mà trò **tụt** về gần mức trước khi được RL, y như khi thầy là bản 1.5B yếu. OPD kéo student về phân phối của teacher. Phân phối ấy giải bài tốt tới đâu, loss không hỏi.

## Kéo student lại gần
Khi độ trùng ban đầu thấp, có hai cách chuẩn bị phía student.

**Khởi động bằng SFT.** Quay lại cặp Qwen3-1.7B-Base và thầy 4B không suy nghĩ ở đầu bài. Cho teacher viết 200.000 lời giải, SFT student trên đó, rồi mới OPD. Student bắt đầu với độ trùng cao hơn nhiều và kết quả cuối cũng cao hơn OPD thẳng. SFT ở [SF1](lesson:sft-objective) có nhược điểm là chỉ dạy trên đường đi của teacher; ở đây nó chỉ lo phần làm quen giọng thầy, còn OPD lo những chỗ student tự đi tới, như [OD2](lesson:od-state-coverage) đòi hỏi.

**Chọn prompt gần với lúc teacher được luyện.** Với cặp JustRL, chỉ đổi khuôn câu lệnh cho giống khuôn teacher từng thấy, student lấy lại 78,4% khoảng cách điểm ban đầu thay vì 72,0%, đo ở bước 200. Dùng đúng bộ đề teacher từng luyện cũng giúp (thầy GRPO ở đầu bài có sẵn lợi thế này), nhưng làm entropy của student giảm mạnh, nên tác giả gợi ý trộn thêm đề ngoài. Ở thí nghiệm đổi đề này, độ trùng còn *thấp hơn* trong khi xác suất chung cao hơn, đúng tình huống vị trí 3 ở trên.

## Luyện teacher biết nối bài
Hướng thứ hai sửa phía teacher. Tự giải từ trang giấy trắng và viết tiếp bài dở của người khác là hai kỹ năng. Mô hình đồ chơi: thầy X tự giải đúng 0,90, gặp tiền tố sai thì cứu được 0,20. Thầy Y tự giải 0,80, cứu được 0,60. Coi tiền tố đúng như lúc tự giải, và student viết sai 40% số lần. Khi nối bài:

- X đúng 0,6 × 0,90 + 0,4 × 0,20 = 0,62.
- Y đúng 0,6 × 0,80 + 0,4 × 0,60 = 0,72.

Thầy kém hơn lại nối bài tốt hơn. Hai thầy ngang nhau khi student sai 20%; student giỏi hơn mức ấy thì X lại thắng. Thầy nào hợp còn tùy trò.

[Prep-OPD](https://arxiv.org/abs/2610.04950) đo đúng chuyện này. Teacher gốc là Qwen3-4B-Instruct-2507, tiền tố do Qwen3-1.7B viết, cắt ở 20%, 40%, 60%, 80% độ dài, điểm trung bình trên tám bộ đề toán:

- Teacher gốc: tự giải 57,80%, nối bài 53,66%.
- Sau RL từ đề bài: tự giải 61,60%, nối bài 54,15%. Tự giải tăng 3,80 điểm, nối bài chỉ tăng 0,50.
- Sau RL từ tiền tố của student: tự giải 60,20%, nối bài 56,70%.

Cách luyện là GRPO quen thuộc. Cả nhóm tám câu viết tiếp **cùng một** tiền tố, thưởng 1 nếu đáp án cuối đúng, và loss chỉ tính trên phần teacher viết. Teacher không được xóa bài của trò, chỉ được lái nó về đích. Ở [KD8](lesson:kd-pedagogical), thầy cũng phải học, nhưng là học viết lời giảng nằm trong tầm với của trò. Ở đây thầy học đứng vào chỗ trò đang đứng.

## 8,28 điểm ấy đến từ đâu?
Student 1.7B học bằng Prep-OPD đạt trung bình 47,65%, hơn OPD thường (39,37%) 8,28 điểm. Con số ấy gộp hai thay đổi. Prep-OPD còn cho teacher xen vào viết những đoạn ngắn trong rollout, tức là vặn cả núm thứ nhất. Bảng tách riêng cho thấy:

- Chỉ đổi sang teacher đã luyện nối bài, không cho xen vào: 41,26%, hơn 1,90 điểm (bài báo trừ trước khi làm tròn).
- Giữ teacher RL thường, cho xen vào: 45,35%, hơn 5,98 điểm.
- Làm cả hai: hơn 8,28 điểm.

Phần lớn nhất đến từ việc xen vào viết. Khi không xen vào, teacher gốc cho student 39,96%, còn bản RL giỏi hơn khi tự giải cho 39,37%. Chênh lệch nhỏ, lại chỉ một lần chạy, nhưng gần 4 điểm tự giải tăng thêm đã không giúp được trò.

## Trước khi thuê một teacher
Một buổi đo rẻ hơn nhiều so với một lần chạy OPD:

- Cho student viết vài trăm bài, cắt ở vài độ sâu.
- Tại các tiền tố ấy, ghi độ trùng, phần xác suất chung và khoảng cách entropy của từng ứng viên.
- Cho từng teacher viết tiếp rồi chấm đáp án. So với lúc tự giải để biết nó mất bao nhiêu.
- Hỏi teacher có gì mà student chưa có: chạy OPD vài chục bước và xem đường cong có nhúc nhích.

Cả hai bài báo chỉ thử trên toán, phần lớn với các mô hình cùng họ. Bảng chi phí của Prep-OPD chỉ tính phần huấn luyện student, chưa tính công sinh tiền tố và chạy RL cho teacher. Các kết quả còn mới, chưa có nhiều nhóm lặp lại.

Còn một câu hỏi mở. Tiền tố dùng để luyện teacher lấy từ student **lúc đầu**. Student tiến bộ dần, nên lỗi của nó cũng đổi. Có cần luyện lại teacher giữa chừng không, và làm sao biết?

Tới đây ta mới chọn một thầy cho cả lần chạy. [OV6](lesson:ov-teacher-pool) cho phép đổi thầy ở từng token.

# ov-teacher-pool
## Một nhãn cho cả bài có đủ không?
Đề bài viết: "Tính tổng các số từ 1 đến 100, kiểm tra lại bằng Python, rồi trả kết quả theo khuôn JSON." Bạn có ba teacher: toán, code, và làm theo chỉ dẫn. Đề này thuộc về ai?

MOPD như ở [bài 6](lesson:mopd) thường dán cho mỗi đề một nhãn miền rồi giao cả câu trả lời cho một teacher. Dán "toán" thì đoạn mã và đoạn JSON do thầy toán chấm. Cách này chạy tốt khi nhãn rõ. Trong thí nghiệm của [bài báo MOPD](https://arxiv.org/abs/2606.30406) trên Qwen3-30B-A3B với ba miền, điểm chuẩn hóa đạt 0,937, còn RL trộn chung các miền đạt 0,882. Ở thang này, 0 là student ban đầu và 1 là teacher của từng miền.

Còn hai câu hỏi bỏ ngỏ. Có thể đổi thầy ngay giữa câu không? Và nếu không ai cho bạn teacher mới thì tìm ở đâu?

## Trộn lời chấm ở từng token
Ở dạng B của chương này, teacher i chấm token vừa viết bằng một advantage riêng: log xác suất của teacher trừ log xác suất của student. [MOPD-Router](https://arxiv.org/abs/2609.30837) hỏi mọi teacher rồi cộng có trọng số:

$$\hat A_t=\sum_i w_{i,t}\,\big[\log\pi_{T_i}(\hat y_t\mid x,\hat y_{<t})-\log\pi_\theta(\hat y_t\mid x,\hat y_{<t})\big]$$

Giao theo nhãn là trường hợp riêng: một trọng số bằng 1, còn lại bằng 0, và giữ nguyên suốt câu. Chia đều là mọi trọng số bằng 1/3. Theo [KD3](lesson:kd-mixtures), nếu w đứng yên thì cộng các log như thế kéo student về trung bình nhân của các thầy. Điểm mới là w đổi theo từng token. Lấy gì để tính w khi không có nhãn?

## Ba tín hiệu để chọn thầy
Bài báo thử ba cách chấm một teacher tại một vị trí.

**Entropy: thầy nào chắc chắn hơn thì được nghe nhiều hơn.** Nghe hợp lý, nhưng thầy toán của họ có entropy thấp hơn hai thầy kia một cách cố hữu, nên chắc chắn nhất ở khoảng 70% số vị trí, bất kể student đang viết gì. [MR4](lesson:mr4) sẽ nói kỹ vì sao tự tin khác với đáng tin.

**Novelty: thầy nào nói khác student, ở chỗ student với tới.** Điểm là tích của hai phần: phần xác suất chung trên các ứng viên top-k chung, và độ lệch giữa hai bên bên trong nhóm ấy. Phần đầu chính là cây thước ở [OV5](lesson:ov-teacher-fit).

**ExpertAlign: thầy đang sửa student theo đúng chuyên môn của mình.** Các teacher sinh ra từ một mô hình gốc chung. Trên k token student thích nhất, lập hai vector: e là log xác suất của teacher trừ của mô hình gốc, tức điều thầy học được nhờ RL; d là log xác suất của teacher trừ của student, tức hướng thầy muốn sửa. Lấy cosine của góc giữa chúng, âm thì cho về 0, rồi chia cho tổng để thành trọng số.

$$c_i=\max\!\left(\frac{\langle e_i,d_i\rangle}{\lVert e_i\rVert\,\lVert d_i\rVert},\,0\right),\qquad w_i=\frac{c_i}{\sum_j c_j}$$

## Tính tay một vị trí
Ba token đầu có xác suất như sau, phần còn lại nằm ở các token khác. Dùng log cơ số 2 cho gọn, vì cosine không đổi khi đổi cơ số.

- Mô hình gốc: 1/2, 1/4, 1/8. Student: 1/8, 1/2, 1/8.
- Thầy toán: 1/8, 1/2, 1/4. Vậy e = (−2; 1; 1), d = (0; 0; 1), cosine 0,408.
- Thầy code: 1/16, 1/4, 1/2. Vậy e = (−3; 0; 2), d = (−1; −1; 2), cosine 0,793.
- Thầy chỉ dẫn: 1/4, 1/4, 1/8. Vậy e = (−1; 0; 0), d = (1; −1; 0), cosine −0,707.

Thầy chỉ dẫn bị loại. RL đã dạy thầy ấy hạ token đầu từ 1/2 xuống 1/4, mà student đã hạ tới 1/8. Lời sửa bây giờ kéo student lùi lại. Nhìn bằng hình học: tích vô hướng đổi dấu đúng lúc hình chiếu của student lên hướng của thầy, như ở [LA2](lesson:la-projection), vượt qua chính thầy.

Trọng số còn lại là 0,340 cho toán, 0,660 cho code. Nếu student vừa viết token thứ ba, hai thầy cho advantage 1 và 2, trộn được 1,66. Chia đều cả ba thì chỉ được 1,00.

Thử một trường hợp đặc biệt: student còn y hệt mô hình gốc, như student 4B trong bài lúc mới bắt đầu. Khi ấy d bằng e, mọi cosine bằng 1, và ExpertAlign trở thành chia đều. Router này chỉ bắt đầu phân biệt các thầy khi student đã rời điểm xuất phát.

## Router hơn được bao nhiêu?
Trên bộ đề có nhãn, student Qwen3-4B, trung bình chín benchmark: giao theo nhãn 50,63, chia đều 48,16, ExpertAlign 54,58. Tức là hơn giao theo nhãn 3,95 điểm mà không dùng nhãn. Với student 1.7B, mức hơn là 2,67 điểm. So với Open-MOPD, một bản giao theo nhãn có cân ngân sách, student 1.7B chỉ hơn 1,11 điểm và khoảng tin cậy chứa số 0.

Entropy thì gần như không hơn gì giao theo nhãn. Chi phí tính trên mỗi token của ExpertAlign cao gấp 1,18 lần, vì phải chạy thêm mô hình gốc. Tất cả mới thử với ba teacher cùng họ Qwen3; gốc khác nhau thì vector e phải định nghĩa lại.

## Hồ thầy có sẵn trong ổ cứng
Câu hỏi thứ hai. Một lần chạy RL để lại hàng chục checkpoint, và ta giữ bản có điểm kiểm định cao nhất. [Agentic-OPD](https://arxiv.org/abs/2611.12799) nhìn lại đống còn lại. Trong ví dụ đồ chơi này có 12 bài và bốn checkpoint theo thứ tự thời gian:

- C1 giải được bài 1, 2, 3, 9, 10, 11: sáu bài.
- C2 giải được bài 1, 2, 3, 4, 5, 8, 9: bảy bài.
- C3 giải được bài 1 tới 8: tám bài, cao nhất.
- C4 giải được bài 1, 2, 4, 5, 6, 7, 12: bảy bài.

Hợp lại, cả 12 bài đều từng có checkpoint giải được, hơn C3 tới 50%. [NE3](lesson:ne-stage-selection) đo sự quên theo cả môn. Ở đây ta đo theo từng bài, và nó xảy ra ngay trong một lần chạy, một môn. Trong bài báo, agent tìm kiếm cỡ 3B sau 500 bước giải được 2.808 bài kiểm định, còn số bài được ít nhất ba checkpoint giải là 4.553.

Hãy cẩn thận với chữ "quên". Hợp của nhiều lần thử giống pass@k ở [R28](lesson:rl-maxrl): thử càng nhiều thì trúng càng nhiều. Một bài mà checkpoint nào cũng chỉ trúng 2% vẫn có 32% khả năng được ít nhất ba trong 100 checkpoint giải, nếu coi các lần trúng độc lập. Phần chênh cho biết còn chỗ để tìm, nhưng có lẫn may rủi.

## Gọi thầy theo chỗ mình còn thiếu
Student xuất phát từ C3, còn thiếu bài 9, 10, 11, 12. Gọi ai dạy trước? Đếm phần bù như ở [MI2](lesson:mi-teacher-complementarity): C1 bù ba bài, C2 bù một, C4 bù một. Chọn C1, checkpoint có điểm **thấp nhất**.

Sau một vòng, giả sử student học được bài 9, 10 nhưng chưa học được bài 11. C1 và C4 giờ mỗi thầy bù một bài. Để không gọi mãi một người, phương pháp tăng trọng số cho bài còn sai mà thầy vừa rồi không giải được. Bài 12 lên 1,5, bài 11 vẫn là 1, nên C4 được gọi. Đây là phép chọn tham lam: mỗi vòng lấy người bù nhiều nhất, rồi đo lại student.

Gọi đúng thầy rồi vẫn phải lọc lời dạy, vì C1 kém student ở nhiều bài. Có ba lớp lọc: chỉ giữ đề mà thầy có tỉ lệ đúng cao hơn trò, chỉ giữ những rollout trò làm sai, và chỉ tính loss trên token trò viết, bỏ qua kết quả công cụ. GLM-5 ở [bài 7](lesson:mimo) cũng lấy checkpoint của mình làm thầy, nhưng là checkpoint cuối của mỗi giai đoạn; ở đây lịch gọi thầy chạy theo lỗi của trò.

Kết quả tìm kiếm trung bình bảy benchmark, so với bản GRPO tốt nhất: tăng 2,8 điểm với Qwen2.5-3B, 7,4 điểm với Qwen2.5-7B, 2,6 điểm với Qwen3-4B. Soi từng câu trên 2.000 câu kiểm định của bản Qwen3-4B thì khiêm tốn hơn: lấy lại 60 câu, làm mất 45 câu khác.

## Ra khỏi vùng đã dạy thì sao?
Gộp xong, bảng điểm thường rất đẹp. Bài [On the Generalization Limitation of On-Policy Distillation](https://arxiv.org/abs/2611.05609) hỏi tiếp: đẹp ở đâu? Student là Qwen3-8B, chủ yếu thử trên toán. Trên các bộ đề trong vùng đã dạy, OPD và MOPD đạt 96,04% tới 102,73% điểm của teacher. Trên các bộ khó hơn, ngoài vùng ấy, student thấp hơn **chính mô hình gốc** 2,45% tới 16,25%. Với đề đòi ghép hai kỹ năng như ở [MI3](lesson:mi-conditioning-composition), nó kém thầy giỏi nhất 18,19% tới 24,34%.

Coi chừng mẫu số. Khi dạy và chấm đều bằng GSM8K, mô hình gốc được 83,40, student 93,78, teacher 95,30. Chia hai điểm cho nhau được 98,4%. Chia phần tiến bộ, tức 10,38 trên 11,90, chỉ được 87,2%. Khi đọc "giữ được bao nhiêu phần trăm", hãy hỏi phần trăm của điểm hay của phần tiến bộ.

MOPD vẫn quên ít hơn RL trộn trong các thí nghiệm này. Thay teacher bằng Qwen3-32B mạnh hơn mà giữ đề hẹp thì student vẫn tụt. Trộn thêm 10% đề rộng hơn thì cả năm bộ đều vượt mô hình gốc, với AIME chấm bằng pass@8. Một cách khác là ôn lại: thêm đề lập trình và để mô hình gốc làm thầy ở đó, nhờ vậy năm trên tám bộ ngoài vùng khá lên so với OPD thường. [MR8](lesson:mr8) sẽ đo việc giữ kỹ năng cho kỹ.

## Lập hồ thầy cho dự án của bạn
- Giữ checkpoint đều đặn trong lúc chạy RL, kèm bảng bài nào đúng bài nào sai.
- Xếp thầy theo phần student còn thiếu, đo lại sau mỗi vòng.
- Mời cả mô hình gốc vào hồ, cho những vùng bạn không định dạy.
- Để riêng một bộ đề ngoài vùng, và chấm mô hình gốc trên đó trước khi bắt đầu.

Những bài báo này còn mới, mỗi bài một nhóm, một vài mô hình. Một câu chưa ai trả lời: router chọn thầy theo token, Agentic-OPD chọn thầy theo bài còn sai. Ghép hai cách lại, với mỗi checkpoint là một "chuyên gia" có vector e riêng so với mô hình gốc, liệu có lấy lại được nhiều hơn 60 câu? Còn khi hồ chỉ có đúng một thầy là chính mình lúc này, thứ duy nhất khác đi được là điều thầy nhìn thấy. Đó là [OV7](lesson:ov-self-distill).
