# ov-divergence
## Token thiếu nhất lại không được kéo mạnh nhất
Student đang viết dở một câu. Ta dừng lại xem nó định viết token nào tiếp theo. Cho dễ tính, từ điển chỉ có ba token. Teacher cho A 0,5, B 0,4, C 0,1. Student cho A 0,89, B 0,01, C 0,10. C đã khớp, còn B thì student gần như không bao giờ chọn.

Bạn chờ loss kéo B lên trước tiên. Nhưng reverse KL, loss quen thuộc của OPD từ [bài 3](lesson:opd), lại đẩy C mạnh hơn B.

[Bài 4](lesson:kl) đã cho bạn hai mảnh: student viết tiền tố thì ta vẫn được dùng forward KL, và loss có thể còn lớn trong khi gradient đã nhỏ. Hôm nay ta vặn núm số ba trên bản đồ ở [OV1](lesson:ov-map): trong cùng một câu, chỗ nào nên dùng chiều nào?

## Tính tay hai lực
Mô hình học qua logit, nên ta đo lực trên logit của từng token: lấy gradient rồi đổi dấu, số dương nghĩa là token được kéo lên. Gọi D là reverse KL tại tiền tố này.

$$\text{reverse: }\ \pi_\theta(v)\Big(D-\ln\frac{\pi_\theta(v)}{\pi_T(v)}\Big),\qquad\text{forward: }\ \pi_T(v)-\pi_\theta(v)$$

Vế trái chính là gradient bạn đã suy ở [KD2](lesson:kd-estimators), chỉ đổi dấu. Giờ thay số. Ba log-tỉ số của A, B, C là 0,5766, −3,6889 và 0. Lấy trung bình theo student: D = 0,89 × 0,5766 − 0,01 × 3,6889 = 0,4763.

- Reverse KL vào B: 0,01 × (0,4763 + 3,6889) = 0,01 × 4,1652 ≈ **0,042**.
- Reverse KL vào C: 0,10 × (0,4763 − 0) ≈ **0,048**.
- Forward KL vào B: 0,4 − 0,01 = **0,39**. Vào C: 0,1 − 0,1 = 0.

Phần trong ngoặc của B lớn gấp gần chín lần của C, nên reverse KL có "thấy" B sai nặng. Nhưng thừa số đứng ngoài, xác suất student dành cho token, chỉ là 0,01. Còn C chẳng thiếu gì, nó được đẩy chỉ vì lệch ít hơn mức trung bình D.

Ta dễ tưởng chỗ nào loss lớn nhất thì được sửa trước. Nhưng mô hình đi theo gradient, mà gradient ở đây bị nhân với thói quen của student. Ở dạng "chỉ chấm token vừa viết" còn dễ thấy hơn: một trăm lần viết, student mới rút trúng B một lần để được nhận xét.

## Bỏ sót càng nặng, lực càng tắt
Giữ nguyên teacher và C, hạ dần xác suất student cho B. Lab đo hai lực, rồi đếm xem từng loss tự kéo (bước 0,5) mất bao lâu để B lên tới 20%.

- B ở 10%: forward mạnh gấp 1,8 lần. Cần 4 bước, reverse cần 6.
- B ở 1%: gấp 9,4 lần. 12 bước so với 39.
- B ở 0,1%: gấp 61 lần. 20 bước so với 217.
- B ở 0,01%: gấp 453 lần. 28 bước so với 1.456.

Nếu gặp câu "lực của reverse KL chỉ bằng một phần bảy mươi", hãy hỏi thêm điều kiện. Trong ví dụ này, tỉ số ấy chỉ đúng khi student cho B khoảng 0,085%.

Mỗi lần B hiếm đi mười lần, forward chỉ cần thêm 8 bước, còn reverse phải nhân số bước lên sáu, bảy lần. Bạn sẽ gặp lại hai nhịp này ở [C2](lesson:rlvr-escape-dynamics), khi RL chờ mô hình tình cờ giải đúng một bài khó.

Đổi sang Jensen–Shannon ở [IT5](lesson:it-divergences) cũng không thoát. JS không bao giờ vô hạn, nhưng gradient của nó vẫn mang thừa số ấy: với B ở 1%, lực chỉ là 0,016.

Mô hình thật cũng có dấu vết này. [Bài DrOPD](https://arxiv.org/abs/2610.19572) cho Qwen3-1.7B-Base học từ một bản Qwen3-4B đã qua GRPO, rồi đo trên những vị trí cố định mà hai bên vốn bất đồng mạnh. Sau OPD thường, số vị trí teacher cho cao hơn student từ 0,2 trở lên giảm gần ba phần mười. Nhưng tỉ lệ vị trí chênh từ 0,8 trở lên lại **tăng**, từ 3,83% lên 4,48%.

## Cách sửa thứ nhất: thêm forward KL ở chỗ teacher phân vân
Forward KL kéo đủ mạnh. Theo điều kiện ở [IT4](lesson:it-relative-entropy), nó chỉ hữu hạn khi student phủ hết những gì teacher có dùng, nên nó không tha chỗ bỏ sót nào. Mặt trái là student nhỏ phải gắng phủ cả những token teacher hiếm dùng, nên người ta chỉ thêm nó ở một số chỗ.

[EOPD](https://arxiv.org/abs/2603.07079) chọn theo entropy của teacher. Entropy cao nghĩa là teacher đang thấy nhiều cách viết tiếp đều ổn.

$$\mathcal L_t=\mathrm{KL}(\pi_\theta\,\|\,\pi_T)+\mathbb 1\big[H(\pi_T)>0{,}8\big]\;\mathrm{KL}(\pi_T\,\|\,\pi_\theta)$$

Đây là bản rút gọn, bỏ qua phần chặn tỉ số kiểu PPO. Phần forward chỉ tính trên 16 token đứng đầu của teacher, đã chuẩn hóa lại.

Trên đề AIME, teacher Qwen3-8B có 18,5% token với entropy từ 1,0 trở lên, còn student Qwen3-1.7B-Base sau OPD chỉ có 6,8%. Khi thêm forward KL, Pass@8 (tỉ lệ đề có ít nhất một lời giải đúng trong tám lần thử) tăng trung bình trên sáu bộ đề toán 1,37 điểm với student 0.6B, 2,39 với 1.7B và 5,05 với 4B, so với OPD thường. Không phải bộ nào cũng tăng: student 0.6B tụt 2,5 điểm trên AMC23.

## Phân vân không có nghĩa là bỏ sót
Entropy của teacher không biết student đang thiếu gì. Đặt bốn tiền tố cạnh nhau, mỗi tiền tố ba token:

- Teacher phân vân, student khớp: teacher (0,40; 0,35; 0,25), student (0,42; 0,34; 0,24). Entropy 1,08, JS gần 0.
- Teacher vẫn thế, student bỏ sót: (0,97; 0,02; 0,01). Entropy 1,08, JS 0,219.
- Teacher chắc chắn, student bỏ sót: teacher (0,02; 0,95; 0,03), student (0,95; 0,02; 0,03). Entropy 0,23, JS **0,575**.
- Teacher chắc chắn, student khớp: teacher (0,95; 0,03; 0,02), student (0,93; 0,05; 0,02). Entropy 0,23, JS 0,001.

Ngưỡng 0,8 chọn ô một và ô hai. Ở ô một chẳng có gì để sửa. Ô ba, nơi hai bên cãi nhau gay gắt nhất, thì bị bỏ qua.

## Cách sửa thứ hai: thêm ở chỗ hai bên bất đồng
DrOPD giữ reverse KL ở mọi chỗ như EOPD, nhưng thêm forward KL vào 20% vị trí có JS cao nhất trong batch. JS so mỗi bên với bản trộn đều của cả hai, nên nó nhìn cả teacher lẫn student.

Cách chọn này hợp với [KL2](lesson:kl-trust-geometry): khi hai phân phối gần nhau, hai chiều KL gần như là một. Chọn chiều nào chỉ thành chuyện khi hai bên đã cách xa, và JS tìm đúng những chỗ đó.

Các tác giả thử không huấn luyện gì, chỉ để teacher viết hộ khoảng 9% số token trên 40 đề AMC23. Viết hộ ở chỗ JS cao, điểm lên 60,31, sát teacher (60,63). Chọn theo entropy của teacher thì chỉ được 37,19.

Khi huấn luyện, điểm trung bình sáu bộ đề toán tăng từ 31,57 lên 33,41 với student 1.7B, và từ 44,64 lên 45,23 với student 4B. Tỉ lệ vị trí chênh từ 0,8 trở lên còn 2,79%, tức giảm 37,9% so với OPD thường. EOPD do nhóm này chạy lại thì hơn OPD ở cặp nhỏ (32,07), kém một chút ở cặp lớn (44,48). Họ đo điểm trung bình, không đo Pass@8.

Ngưỡng 0,8 là tuyệt đối: teacher chắc chắn suốt câu thì không chỗ nào được thêm. "20% cao nhất" là tương đối: student đã khớp gần hết thì vẫn có 20% được chọn.

## Cách sửa thứ ba: chỉ dạy thứ tự
Student có cần chép đúng con số 0,5 và 0,4 không, hay chỉ cần biết A hơn B, B hơn C? [O³PD](https://arxiv.org/abs/2611.02112) chọn vế sau. Loss của nó xét từng cặp đứng kề nhau trong top-K của teacher, theo đúng mô hình Bradley–Terry ở [HF2](lesson:hf-reward), chỉ khác là hai "câu trả lời" giờ là hai token.

$$-\frac1{K-1}\sum_{i=1}^{K-1}\ln\frac{\pi_\theta(v_i)}{\pi_\theta(v_i)+\pi_\theta(v_{i+1})}$$

Trong ví dụ của ta, cặp B, C đang ngược. Lực vào B là 0,449, và B càng hiếm nó càng tiến gần 0,5 chứ không tắt. Tăng nhiệt độ của teacher lên 2 thì xác suất thành (0,427; 0,382; 0,191), nhưng thứ tự vẫn thế nên lực không đổi.

Bù lại, con số thì sai. Sau 10 bước đồ chơi, thứ tự đã đúng nhưng B mới được 0,044. Chạy tới 1.000 bước, student dồn 0,996 vào A, vì chênh lệch càng lớn thì loss này càng nhỏ, không có điểm dừng. Vậy mà trong 100 bước của bài báo, entropy của student vẫn cao hơn khi học OPD. Huấn luyện thật lâu thì sao, bài báo chưa trả lời.

Lấy trung bình ba bộ đề, O³PD thắng OPD ở cả sáu cặp Qwen3, từ 0,3 tới 2,9 điểm. Tách riêng từng bộ thì thắng 14 trên 18 lần. Và OPD đem ra so ở đây dùng JS trên top-8, không phải reverse KL.

## Entropy giảm là lỗi của ai?
Bạn có thể nghe rằng entropy của student sụp là do reverse KL, chẳng liên quan tới việc student tự viết câu. [Zucchet và Linderman](https://arxiv.org/abs/2610.03529) tách hai thứ ra để đo, với student Qwen3-0.6B-Base trên đề toán. Reverse KL làm entropy giảm, forward KL làm nó tăng. Việc student tự viết câu cũng có ảnh hưởng, nhỏ hơn hai tới ba lần, và theo chiều ngược lại: entropy **cao hơn** so với học trên câu của teacher. Nói "chẳng liên quan" là nói quá.

Bài ấy còn chứng minh: học bằng forward KL tới khi tối ưu xong, entropy trung bình của student bằng entropy của teacher cộng KL còn lại. Thử với student ở [KD5](lesson:kd-capacity), vốn buộc phải cho A và B bằng nhau: teacher 0,639, KL còn lại 0,310, student 0,949, vừa khít. Nghiệm reverse KL ở bài ấy có entropy 1,012, cũng cao hơn teacher: khi student không đủ sức bắt chước, reverse KL vẫn có thể làm entropy tăng.

## Kỹ năng sang được, kiến thức thì không
[Tang và Yang](https://arxiv.org/abs/2610.09639) dựng các bảng tra ngẫu nhiên làm "kiến thức": không thuộc thì không đoán được. "Kỹ năng" là ghép nhiều lần tra theo một cấu trúc mới. Với OPD dùng reverse KL, trung bình bốn mô hình, kỹ năng đạt 79,10% trên cấu trúc chưa gặp, còn tra bảng mới chỉ đạt 13,12%.

Bạn đã biết lý do: chữ số đúng của một bảng chưa học có xác suất rất nhỏ ở student, y như token B. Giữ nguyên câu do student viết, chỉ đổi sang forward KL, điểm tra bảng của Qwen3-4B lên từ 10,95% tới 54,10%. EOPD thì chỉ được 13,7%. Một cách hiểu hợp lý là ô ba lúc nãy: teacher đã thuộc bảng thì rất chắc chắn, nên ngưỡng entropy không mở. JS có thể chọn đúng chỗ ấy, nhưng bài báo này không thử.

Trên 809 câu hỏi thật về năm 2026 cũng vậy: teacher đạt 84,55%, còn student học bằng reverse KL đi từ 11,25% xuống 9,64%.

Vậy trước khi chọn loss, hãy hỏi student đang thiếu gì. Thiếu cách ghép những điều đã biết thì reverse KL có thể đủ. Thiếu hẳn một token thì nên thử forward KL ở đúng chỗ đó.

Sau này, ở [MR12](lesson:mr12), teacher đeo thêm một soft prompt mà student không thấy, và loss vẫn là reverse KL. Hãy mang theo câu hỏi: cặp kính ấy cho teacher thêm kỹ năng, hay thêm kiến thức? Năm bài báo ở đây đều là bản in trước, chủ yếu thử trên toán, và chưa được nhiều nhóm lặp lại.
