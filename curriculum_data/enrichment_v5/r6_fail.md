# ov-failures
## Điểm vẫn tăng, bệnh vẫn nặng
Ba lần chạy OPD tự đặt, cùng một biểu đồ đẹp: điểm teacher chấm cho student tăng đều. Lần một, student chỉ còn viết “Ta được cho bài toán sau” rồi dừng. Lần hai, gần như câu nào cũng chạm giới hạn độ dài. Lần ba, độ chính xác lên thật, nhưng tiền máy gấp hơn hai lần GRPO.

Ta sẽ khám từng ca như bác sĩ: đo trước, đoán sau. Cạnh đường điểm, luôn đặt ba số: độ dài câu, tỉ lệ câu bị cắt vì chạm giới hạn, và độ chính xác. Nhóm Wang và cộng sự ([Demystifying OPD](https://arxiv.org/abs/2607.13399)) thấy điểm tổng hợp vẫn leo lên trong lúc độ chính xác rơi. Chỉ tin đường điểm là lỗi rất tự nhiên, vì ở GRPO điểm chính là đúng hay sai. Trong OPD, điểm chỉ nói teacher có thích các token ấy không.

Năm bài báo dùng ở đây đều là bản in trước, chưa được nhiều nhóm lặp lại.

## Cùng một câu, chấm ra bốn con số
Mỗi token nhận điểm log π_T − log π_θ. [OV9](lesson:ov-rewards) đã thấy tổng các điểm ấy có kỳ vọng âm, nên cộng tổng thì viết ngắn có lợi. Chia cho độ dài có chữa được không? Ta thử bằng số tự đặt.

Hai câu trả lời đều dài 15 token. Năm token mở đầu kiểu “Ta được cho…” được khen +0,2 mỗi token. Mười token lập luận bị chê: −0,2 mỗi token ở câu đúng, −0,5 ở câu sai.

- Câu đúng: tổng 1 − 2 = −1, trung bình −0,067.
- Câu sai: tổng 1 − 5 = −4, trung bình −0,267.
- Dừng ngay sau mở đầu: tổng +1, trung bình +0,2.
- Câu sai thêm 10 token vô hại điểm 0: tổng vẫn −4, trung bình còn −0,16.

Câu bỏ dở đứng đầu ở cả hai cách. Với trung bình, câu sai còn khá lên mà không sửa chữ nào, và độn đủ 46 token thì nó vượt cả câu đúng.

## Hai lối tắt: độn chữ và cắt sớm
Bài báo gọi lối thứ nhất, câu dài mãi, là Mode A. Gọi A_core là tổng điểm âm của phần lập luận dài T₀ token, còn ā_filler là điểm trung bình của chữ độn. Khi câu dài T token:

$$\bar a=\frac{A_{\text{core}}}{T}+\frac{T-T_0}{T}\,\bar a_{\text{filler}}$$

Chữ độn có điểm gần 0 thì T càng lớn, ā càng gần 0. Lối thứ hai là Mode B: câu ngắn lại, giữ đoạn mở đầu được khen và né phần lập luận rủi ro.

Nhiều bản cài đặt chỉ cho mỗi token nhận điểm của chính nó, như ở [KD2](lesson:kd-estimators). Khi ấy token độn điểm 0 không được đẩy lên. Thứ bị mất là lực phạt: token sai có điểm −0,5 chỉ còn góp 0,020 thay vì 0,033, vì mẫu số tăng từ 15 lên 25. Đây là phép chia ở [PG5](lesson:pg-weighting): chia cho độ dài là đổi sang mục tiêu khác.

Nhóm tác giả thử hai cách không tốn thêm máy: chặn điểm trong một khoảng, hoặc nén bằng dấu(x)·ln(1 + |x|), biến −8 thành −2,20. Student là Qwen3-1.7B-Base, đo trung bình bảy bộ đề toán. Với teacher Qwen3-1.7B-GRPO, OPD thường được 28,1, chặn được 28,6, nén được 30,4. Với teacher Qwen3-4B-GRPO thì chặn hơn: 26,7, 28,1 và 26,8. Cái giá của việc chặn đã có ở [KC2](lesson:kc-clipped-signals). Cả hai cách làm món lợi nhỏ đi, còn phép chia cho T vẫn nằm đó.

## Muốn dừng, nhưng bằng token khác
Có một ca viết mãi mà nguyên nhân nằm ngay ở token cuối. Theo Yang và cộng sự ([When EOS Tokens Disagree](https://arxiv.org/abs/2609.20511)), Qwen3-1.7B-Base quen kết thúc bằng `<|endoftext|>`, còn teacher Qwen3-4B quen dùng `<|im_end|>`. Hai mô hình chung một tokenizer và cùng muốn dừng.

Gọi hai token ấy là A và B. Số minh họa: ở cuối câu, student cho A 0,8 và B khoảng 10⁻¹¹. Teacher cho A 0,001 và B 0,899. Student dừng bằng A và nhận điểm

$$\ln\frac{0{,}001}{0{,}8}=-6{,}68$$

Teacher muốn dừng tới 0,9, vậy mà student bị phạt vì dừng. Với nhãn mềm ở [KD1](lesson:kd-distributions), gradient là student trừ teacher, nên B được kéo lên ngay. Reverse KL lại nhân mọi lực với xác suất của student, nên tính đủ từ vựng cũng khó kéo nổi B. Trong thí nghiệm của bài báo, xác suất của token dừng quen thuộc rơi từ khoảng 0,8 xuống gần 0, và câu dài ra theo.

[SD1](lesson:sd-sequences) cho ta cách đổi xác suất dừng thành độ dài. Nếu mỗi bước dừng với xác suất s, số token viết thừa trung bình là (1 − s)/s. Với s = 0,8 là 0,25 token. Với s = 0,02 là 49 token.

## Vì sao thêm B vào danh sách dừng chưa đủ?
Cách sửa dễ nghĩ tới nhất: báo cho máy sinh câu rằng gặp A hay B đều dừng. Nhóm tác giả thử, và câu vẫn dài ra gần y như cũ. Student viết B với xác suất 10⁻¹¹ nên gần như không bao giờ dùng tới B, còn điểm của A vẫn là −6,68.

Phải sửa ở chỗ chấm. Coi A và B là một hành động “dừng”, cộng xác suất của chúng ở cả hai mô hình rồi mới lấy tỉ số:

$$\ln\frac{0{,}001+0{,}899}{0{,}8}=+0{,}12$$

Hình phạt thành lời khen nhẹ. Trên Qwen3, Llama 3.2 và Gemma 3, cách gộp này làm độ dài và tỉ lệ bị cắt giảm rõ. Riêng ở Gemma 3, hai mô hình khai báo cùng một tập token dừng mà vẫn lệch, vì mỗi bên quen dùng một token trong tập.

Chỉ gộp những token thật sự cùng nghĩa. Với agent, “hết lượt nói” và “chuyển sang gọi công cụ” là hai việc khác nhau, và bài báo chưa thử trường hợp đó. Gộp EOS cũng không chữa hết: ở K2-Horizon, học từ bản pretrain, câu vẫn dài trở lại về cuối dù đã gộp. Nguyên nhân còn để ngỏ.

## Ba lỗi nên soát trước khi đổi thuật toán
Fu và cộng sự ([Revisiting OPD](https://arxiv.org/abs/2603.25562)) dùng student Qwen2.5-7B-Instruct và teacher OpenThinker3-7B.

- **Token đặc biệt lệch nhau.** Che các token ấy khỏi loss đưa điểm trung bình năm bộ đề toán từ 36,4 lên 40,7. Che thì student thôi bị phạt oan. Gộp như mục trên thì nó còn được dạy lúc nào nên dừng.
- **Rollout quá phóng túng.** Lấy mẫu không giới hạn thỉnh thoảng rút phải token rất hiếm, dẫn tới tiền tố lạ với teacher. Chỉ so trên top-K của teacher, AIME24 đạt 17,7, kém mức 20,4 của cách chấm một token. Lấy mẫu kèm top-p thì được 23,6.
- **Top-K quên chia lại.** Giữ K token rồi phải chia để xác suất mỗi bên cộng lại bằng 1. Bỏ bước này, huấn luyện của họ sụp nhanh. KD2.5 gợi ý vì sao: giữ đúng một token với student 0,5 và teacher 0,8, tổng là 0,5·ln(0,5/0,8) ≈ −0,235, một “khoảng cách” âm mà optimizer cứ thế đào sâu.

Họ còn gặp student lặp mãi một đoạn mà teacher vẫn đồng ý từng token: thấy đoạn ấy ba lần rồi thì đoán lần thứ tư rất dễ. Muốn bắt lỗi này, hãy đếm đoạn lặp trực tiếp.

## Hóa đơn cho mỗi token
[S1](lesson:sys-accounting) tính 6N FLOP cho một token huấn luyện. Trong RL còn phải sinh ra token ấy. Gọi N_s và N_t là số tham số của student và teacher. Liu và cộng sự ([Unpacking the Compute Efficiency](https://arxiv.org/abs/2611.08453)) kê sổ mỗi token: sinh 2N_s, tính lại log-xác suất 2N_s, cập nhật 6N_s. OPD trả thêm một lượt đọc của teacher, 2N_t.

$$f_{\text{GRPO}}=10N_s,\qquad f_{\text{OPD}}=10N_s+2N_t$$

Student 4 tỉ, teacher 32 tỉ: GRPO tốn 40 tỉ FLOP mỗi token, OPD tốn 40 + 64 = 104 tỉ, gấp 2,6 lần. Nếu chỉ ghi 6N_s cho student, bạn sẽ ra 3,7 lần, vì quên lượt sinh và lượt tính lại mà cả hai phương pháp cùng phải trả.

Độ dài nhân thẳng vào hóa đơn. Với student Qwen3-4B-Base và teacher Qwen3-4B bật chế độ suy nghĩ, mỗi token chỉ đắt gấp 1,2 lần. Nhưng câu của OPD chạm giới hạn 7.168 token, còn câu của GRPO lúc kết thúc dài trung bình 3.813. Ta tự nhân lại: một câu cuối kỳ đắt gấp khoảng 2,3 lần.

Kết quả chung trong bài báo ấy: với teacher ngoài và 8 câu mỗi đề, OPD thua GRPO về độ chính xác ở cùng số FLOP. Giảm còn 1 câu mỗi đề thì OPD thắng khi chỉ học toán, rồi lại thua ở code và mất lợi thế khi trộn toán với code.

## Khi teacher là chính mình sau RL
Giờ lấy teacher là checkpoint GRPO của chính student. Qwen3-4B-Base cần 10,1 EFLOP (một EFLOP là 10¹⁸ phép tính) để GRPO đưa điểm toán trung bình lên 33,9%. Học lại từ checkpoint ấy tốn 1,62 EFLOP với 8 câu mỗi đề, rẻ hơn 6 lần, và 0,2 EFLOP với 1 câu mỗi đề, rẻ hơn 50 lần. Câu cũng không phình ra.

Con số 50 chưa tính tiền tạo teacher, câu hỏi của [NE1](lesson:ne-efficiency). Cộng cả vào là 10,3 EFLOP, để có thứ bạn đã cầm trong tay từ mốc 10,1.

Món lời thật nằm ở việc gộp nhiều chuyên gia, tức MOPD ở [bài 6](lesson:mopd). Hai chuyên gia toán và code tốn 10,7 EFLOP, gộp lại thêm 0,55, khoảng 5,2% theo bài báo. Bốn chuyên gia tốn 14,4, gộp thêm 1,15, khoảng 8,0%. Tính cả tiền đào tạo chuyên gia, đường này ngang với GRPO học chung mà bớt 42% FLOP ở hai lĩnh vực và 31,6% ở bốn lĩnh vực.

## Trúng sớm hơn hay giải được nhiều hơn?
pass@K là tỉ lệ đề có ít nhất một câu đúng trong K lần thử. Nhóm Wang thấy với Qwen3-1.7B-Base học toán, bản gốc, bản GRPO và các bản OPD gần gặp nhau khi K lên tới 1024. OPD giúp trúng sớm, còn tập đề giải được gần như cũ.

Ge và cộng sự ([Test-Time Scaling](https://arxiv.org/abs/2608.11829)) đo rộng hơn và thấy có khi trần còn thấp đi. Với student ấy và teacher Qwen3-4B-Base-GRPO, trên các đề toán họ đo, pass@1 tăng từ 10,6% lên 18,4% còn pass@1024 giảm từ 73,3% xuống 65,4%. Thử trên 100 đề tự đặt: 50 đề dễ, xác suất đúng từ 0,1 lên 0,3; 30 đề khó, từ 0,01 xuống 0,001; 20 đề không bao giờ đúng. pass@1 tăng từ 5,3% lên 15%, còn pass@1024 giảm từ 80% xuống 69,2%. Hai đường cắt nhau ở K = 22. MaxRL ở [R28](lesson:rl-maxrl) nhắm đúng vào những đề khó như thế.

Đừng coi đó là định luật. Cũng trong bài báo ấy, Qwen3-1.7B học code từ Qwen3-4B-RL-Code có pass@K ở K lớn nhất tăng từ 52,3% lên 70,1%, và mọi tổ hợp code hay hỏi đáp kiến thức họ thử đều tăng. Vì sao toán lại khác? Câu hỏi còn mở. Khi báo cáo, hãy vẽ cả đường cong. Sau này, C1 đo RLVR bằng đúng cây thước ấy, còn MR9 bàn cách so hai phương pháp cho công bằng.
