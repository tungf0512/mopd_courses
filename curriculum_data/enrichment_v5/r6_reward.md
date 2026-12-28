# ov-rewards
## Bút đỏ không nhìn đáp án
Student viết một câu bốn token. Teacher đọc lại và ghi xác suất của mình cho từng token. Số dưới đây là tự đặt, và để tính tay được, mỗi chỗ chỉ có hai lựa chọn: token đã viết và một token kia.
- Token 1: student cho 0,5, teacher cho 0,8.
- Token 2: student cho 0,8, teacher cho 0,4.
- Token 3: student cho 0,01, teacher cho 0,0001. Một từ hiếm, lỡ bốc trúng.
- Token 4: student cho 0,6, teacher cho 0,9.

Theo dạng "chỉ chấm token vừa viết" ở [bài 3](lesson:opd), điểm của mỗi token là log xác suất của teacher trừ log xác suất của student. Bốn điểm là +0,47, −0,69, −4,61 và +0,41, tổng −4,42. Dương thì đẩy token lên, âm thì đẩy xuống.

Bây giờ bộ chấm mở đáp án. Nếu câu này đúng, OPD vẫn đè token 2 và token 3 xuống. Nếu câu này sai, OPD vẫn khen token 1 và token 4. Công thức chỉ hỏi "có giống teacher không", đúng chỗ hở mà [mục 3.8](lesson:opd) đã nêu. Khi có cả bộ chấm lẫn teacher, ai nên quyết định **hướng**, ai nên quyết định **độ lớn**?

## Vì sao mỗi token chỉ nhận điểm của chính nó?
RL thường cộng phần thưởng từ bước này tới cuối câu. Ở đây token chỉ nhận điểm của chính nó, tức chiết khấu γ = 0, trong khi [OD1.4](lesson:od-sequence-gradients) chứng minh gradient của KL cả câu phải cộng dồn. Sao lại bỏ?

Hãy tính điểm trung bình tại một chỗ. Student cho hai token (0,5; 0,5), teacher cho (0,8; 0,2):

$$0{,}5\ln\frac{0{,}8}{0{,}5}+0{,}5\ln\frac{0{,}2}{0{,}5}=0{,}235-0{,}458=-0{,}223$$

Trung bình này không bao giờ dương, vì nó chính là KL đổi dấu. Giả sử teacher thấy dừng ngay hay viết thêm 10 bước như trên đều được. Nếu cộng dồn, dừng được 0, viết tiếp được −2,23, và student học dừng sớm dù teacher không hề bảo thế. Đây là ví dụ thưởng 0,2 mỗi bước ở [R13.2](lesson:rl-shaping), đổi dấu: ở đó đường dài thắng oan, ở đây đường ngắn thắng oan.

Với γ = 0, số âm ấy vô hại. Mọi token tại cùng một tiền tố chịu chung mức trung bình ấy, nên nó chỉ là một hằng số như baseline. Đổi lại, ta bỏ phần "né chỗ khó" ở [OD1.3](lesson:od-sequence-gradients) và [KD6.8](lesson:paper-kl-free-opd), và chỉ còn sửa tại chỗ. Token không biết nó dẫn cả câu đi đâu. Tin tức ấy phải đến từ bộ chấm.

## OPDVR: phán quyết đặt dấu, teacher đặt độ lớn
[OPDVR](https://arxiv.org/abs/2608.24696) thêm đúng một cái cổng. Gọi ℓ là log-tỉ số của token, R là +1 nếu câu đúng và −1 nếu câu sai:

$$\hat A_t=R\cdot\max\left(0,\;R\cdot\ell_t\right),\qquad \ell_t=\log\frac{\pi_T(\hat y_t)}{\pi_\theta(\hat y_t)}$$

Hàm max với 0 có tên là ReLU. Teacher và bộ chấm cùng dấu thì giữ nguyên ℓ, trái dấu thì cho 0.
- Câu đúng: +0,47, 0, 0, +0,41. Tổng +0,88.
- Câu sai: 0, −0,69, −4,61, 0. Tổng −5,30.

Cộng hai hàng, bạn được lại OPD thường: 0,88 − 5,30 = −4,42. Trong hai thí nghiệm của bài báo, cổng tắt khoảng 48 đến 50% token ở student 4B và 40 đến 44% ở student 1,7B.

Cổng sửa được dấu nhưng không đụng tới độ lớn. Trong câu sai, một mình token 3 gánh 4,61 trên 5,30, chỉ vì nó hiếm. [KC2](lesson:kc-clipped-signals) chặn những số như thế. Cách ghép tiếp theo đổi luôn thước đo.

## Residual Advantage: chia lại, không cộng thêm
Một nhóm bốn người được 4 điểm. Trưởng nhóm được nói ai góp nhiều, ai góp ít, nhưng không được đổi con số 4. [Residual Advantage](https://arxiv.org/abs/2610.11519), viết tắt RA, giao cho teacher vai trưởng nhóm ấy.

Bước một, chấm tại chỗ. Gọi p là xác suất của student, q là của teacher. RA lấy **hiệu xác suất** q − p làm phần thưởng, rồi trừ trung bình của nó theo student, đúng kiểu Q − V ở [GR2.1](lesson:gr-credit-design):

$$A^d_t=(q-p)(\hat y_t)-\sum_v p(v)\,(q-p)(v)$$

Với hai lựa chọn, token kia có hiệu ngược dấu, nên trung bình là (2p − 1)(q − p) và công thức gọn lại thành 2(1 − p)(q − p). Token 1 được 2 × 0,5 × 0,3 = 0,30. Ba token sau được −0,16, −0,02 và 0,24.

Bước hai, trừ trung bình trong câu, ở đây là 0,09. Còn lại +0,21, −0,25, −0,11, +0,15, tổng bằng 0.

Bước ba, nhân với trọng số λ rồi cộng vào advantage của bộ chấm, thứ mà GRPO hay REINFORCE++ đã tính cho cả câu. Lấy λ = 2, câu đúng +1, câu sai −1:
- Câu đúng: +1,42, +0,50, +0,78, +1,30. Tổng 4,00.
- Câu sai: −0,58, −1,50, −1,22, −0,70. Tổng −4,00.

Token 2 bị teacher chê vẫn được khen trong câu đúng, chỉ ít hơn. Trừ trung bình là phép chiếu ở [LA2](lesson:la-projection), nên có cả định lý Pythagoras: trung bình bình phương của hàng đầu là 1,141, bằng 1 của bộ chấm cộng 0,141 của teacher.

Khác với OPDVR, RA không hứa về dấu của từng token. Với λ vượt 4, token 2 thành âm ngay trong câu đúng. Bài báo dùng λ = 10, nhưng ở mô hình họ đo, 61% token là chỗ student đã chắc trên 0,9 và gần như không nhận gì từ teacher, nhờ thừa số 1 − p.

## Vì sao trừ xác suất chứ không trừ log?
Rất dễ viết nhầm RA bằng log-tỉ số, vì cả chương này dùng log. Thử giữ nguyên hai phép trừ và chỉ thay phần thưởng, bốn token nhận +1,57, +0,52, −3,69, +1,60. Token 2 bị teacher chê mà phần teacher góp cho nó lại dương. Token 3 âm quá sâu, kéo trung bình của câu xuống, nên ai đứng cạnh nó cũng thành giỏi.

Teacher hạ một token từ 0,01 xuống 0,0001 thì xác suất chỉ xê dịch 0,0099, còn log nhảy 4,61. Hạ tiếp thì log chạy tới âm vô cùng, còn A^d luôn nằm giữa −0,5 và 2.

Bài báo đo trên 256 câu của Qwen3-1.7B-Base chưa huấn luyện. Những token teacher cho dưới 1 phần vạn chỉ chiếm 3,8% số token, nhưng nhận 50,1% tổng độ lớn của tín hiệu khi dùng log, so với 4,1% khi dùng hiệu xác suất. Khi huấn luyện cùng mô hình ấy với REINFORCE++, bản log tốt nhất đạt 28,04 điểm Avg@8 (tỉ lệ đúng trung bình của 8 lần thử, lấy trung bình ba bộ đề), RA đạt 29,25, còn chỉ dùng bộ chấm đạt 25,67.

## Giữ nguyên tổng có phải là giữ nguyên lời giải?
Tổng không đổi nghe giống phần thưởng theo potential ở [R13.1](lesson:rl-shaping), nơi các số hạng khử nhau và policy tốt nhất vẫn là policy cũ. Kết luận RA cũng vô hại như thế là sai: các điểm cộng lại bằng 0, nhưng mỗi điểm nhân với một vector gradient khác nhau, nên lực tổng vẫn khác 0.

Dùng lại ví dụ ở [mục 7.10](lesson:mimo), cùng dạng với [mục 6.11](lesson:mopd). Student phân vân (0,5; 0,5) giữa A và B, teacher thích A với (0,8; 0,2), nhưng chỉ B được 1 điểm. Xét một tiền tố, chưa trừ trung bình trong câu:
- Riêng phần thưởng kéo logit của A một lực −0,25. OPD thường kéo +0,347.
- OPDVR: chọn A thì sai mà teacher khen, chọn B thì đúng mà teacher chê. Cả hai cổng đều đóng, lực bằng 0. Student đứng yên dù bộ chấm biết B đúng.
- Phần thưởng cộng hiệu xác suất: lực là 0,15λ − 0,25. Với λ = 1 student nghiêng về B, với λ = 2 nó nghiêng về A và dừng khi A còn 0,55.

Riêng bộ chấm thì muốn A về 0. Vậy RA giữ điểm trung bình của câu, còn đích đến vẫn bị teacher kéo lệch.

Mọi điểm ở đây đều là hằng số khi lấy đạo hàm, nhưng như [RF1.4](lesson:rf-moving-objectives) đã nhắc, điều đó không có nghĩa teacher đứng yên. Bản mở rộng Co-RA cập nhật teacher sau mỗi vòng, bằng chính các câu của student. Teacher ấy giải toán kém đi mà student nó dạy lại khá hơn. Tác giả kỳ vọng nó quen dần với lối giải của student, nhưng chưa tách riêng nguyên nhân ấy ra để kiểm.

## SD-OPD: mượn độ lớn của chính student
Còn một cách phân vai nữa, và nó **không dùng bộ chấm**. [SD-OPD](https://arxiv.org/abs/2611.07722) bắt đầu từ một phép đo: Qwen3-4B-Instruct-2507 chấm bài của Qwen3-1.7B, độ lớn trung bình của log-tỉ số là 1,226 ở token kiểu cách (từ nối, nhãn đáp án, định dạng) và 0,347 ở token toán. Gấp 3,5 lần. Tính trên từng token, OPD kéo cách nói mạnh hơn kéo phép toán.

Tác giả lấy độ lớn từ chỗ khác: student hiện tại so với mô hình gốc của chính nó, trước post-training, tức những thói quen student đã học thêm. Teacher chỉ gật hoặc lắc:

$$\hat A_t=\mathbf 1\left[A^S_t\,A^T_t>0\right]\cdot A^S_t$$

A^S so student với bản gốc, A^T so teacher với student, cả hai đã trừ trung bình tại tiền tố. Ví dụ tự đặt: một từ rào đón có A^T = +1,2, A^S = −0,4 thì nhận 0. Một phép toán có A^T = +0,3, A^S = +0,8 thì nhận +0,8. Tỉ lệ kiểu cách trên toán còn 3,1. Nếu lọc cùng các token ấy mà giữ độ lớn của teacher, tỉ lệ là 3,7, nên phần giảm đến từ việc đổi nguồn. Bỏ cái gật của teacher thì student tự khen mình tới hỏng: mọi câu còn 5 đến 13 token, điểm bằng 0 trên cả sáu bộ đề.

## Các bảng số nói gì, và chọn cách nào?
Ba bài đều là bản in trước, đo trên toán, chưa được nhiều nhóm lặp lại và chưa so trực tiếp với nhau.
- OPDVR, trung bình sáu bộ đề toán. Dạy Qwen3-4B bằng bản đã qua RL của chính nó: 49,1, so với 47,8 của OPD một token. Dạy Qwen3-1.7B-Base bằng bản 4B đã qua RL: 22,8 so với 20,9. So với đối thủ mạnh nhất, khoảng cách còn 1,2 và 1,1. Ở lần đầu nó thua OPD trên MATH500 (84,7 so với 85,5).
- RA, teacher Qwen3-8B, student bản gốc 1,7B và 4B: cả 24 so sánh với cùng thuật toán khi không có teacher đều tăng (trung bình ba lần chạy). Gộp ba bộ đề, Pass@8 (có ít nhất một lần đúng trong 8) tăng 3,9 đến 6,3 điểm.
- SD-OPD, năm cặp teacher và student: hơn OPD 7,76 đến 10,37 điểm. Bài chỉ nêu một hạt giống ngẫu nhiên, và với teacher Qwen3, SD-OPD có thêm một phép chặn mà OPD không dùng.

Bộ chấm đáng tin và bạn không muốn thêm núm: thử OPDVR, rồi đếm tỉ lệ token bị tắt. Teacher trả được cả phân phối và bạn chịu dò λ: thử RA. Không có bộ chấm nhưng có mô hình gốc của student: thử SD-OPD. Và luôn vẽ riêng điểm của câu đúng với câu sai, vì trung bình chung che mất chỗ OPD khen nhầm. Advantage của bộ chấm tính ra sao thì [VR4](lesson:vr-estimators) sẽ dạy.
