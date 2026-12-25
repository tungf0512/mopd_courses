@lesson fw-post | FW3 | Framework post-training: TRL, vLLM, verl — SFT với LoRA và GRPO trên 8 GPU
@sig meaning.h3.cards2.p.anim.conceptlab.h3.p.anim.h3.ol.p.mathdeep.viz.gpulab.gpulab.summary.reflist.h3.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.reflist.reflist.h3.p.reflist.p.p.p.p.p.h3.p.p.h3.p.quiz
@title
Từ công thức tới máy thật: SFT với LoRA và GRPO trên 8 GPU
@short
Post-training với TRL, vLLM, verl
@lede
Bạn đã biết GRPO tính advantage thế nào trên giấy. Vậy khi gõ một lệnh và tám GPU cùng chạy, ai sinh câu trả lời, ai chấm điểm, ai cập nhật mô hình, và chúng chuyền dữ liệu cho nhau ra sao?
@studio
- Chọn một token trong một câu trả lời và kể lại đường đi của nó: từ lúc được sinh, qua chấm thưởng, tính advantage, tới bước cập nhật và lần đồng bộ trọng số tiếp theo. Ở mỗi chặng, phiên bản trọng số nào đang được dùng?
- Mở verl ở đúng SHA trong bài, chọn một nhánh trainer và lập bảng: phép tính nào nằm ở hàm nào, tensor có kích thước gì, mặt nạ nào được áp, và kết quả được lấy tổng hay trung bình?
- Cố tình làm hỏng một thứ: gán nhầm nhóm, lệch mặt nạ, hoặc ghép sai log-xác suất lúc sinh. Lab nhỏ trên CPU bắt được lỗi nào, và lỗi nào chỉ lộ ra khi chạy framework thật trên GPU?
@body

[[0 meaning]]
.why Hiểu công thức mà chưa lần ra dữ liệu chảy qua hệ thống thế nào thì rất khó biết vì sao một lần huấn luyện hỏng. Bài này nối lý thuyết với công cụ: SFT bằng LoRA, GRPO với vLLM trên 8 GPU, rồi đọc mã của một framework lớn hơn. Từ đây bạn có nền để tự dựng lại và mở rộng các thí nghiệm post-training trên server của mình.
.learn
- Nói được một hệ thống post-training gồm những lớp nào và mỗi lớp lo việc gì.
- Đọc hiểu và chuẩn bị chạy SFT với LoRA, rồi GRPO với vLLM, bằng TRL.
- Ước lượng bộ nhớ cần trên GPU B300 cho full fine-tune và cho LoRA.
.pre Chương 2 về advantage trong nhóm GRPO, chương 3 về vòng OPD; B4 về LoRA; P4 về chia mô hình ra nhiều GPU; S2 về máy sinh vLLM.
.next U1 có lab sửa hai thiên lệch của GRPO, S6 có lab DPO, còn D5 là chỗ bạn tự làm một nghiên cứu trọn vẹn.
[[/]]

Trong các bài trước, ta viết loss lên giấy và coi như câu trả lời, phần thưởng, trọng số mới đều có sẵn. Trên máy thật, mỗi thứ đó do một chương trình khác nhau tạo ra, và dữ liệu có thể bị ghép nhầm trên đường đi.

## FW3.1 | Ai làm việc gì trong một hệ thống post-training?

Một vòng GRPO cần chỗ định nghĩa loss, máy sinh hàng loạt câu trả lời, người điều phối, và hạ tầng chia mô hình ra nhiều GPU. Bốn việc ấy ứng với bốn lớp phần mềm.

[[2 cards2]]
.cards
- Thuật toán và vòng huấn luyện :: TRL, với các lớp `SFTTrainer`, `DPOTrainer`, `GRPOTrainer`, `RewardTrainer`. Nó xây trên `transformers` và `accelerate`, tích hợp sẵn `peft` (để dùng LoRA) và vLLM.
- Máy sinh câu trả lời :: vLLM và SGLang. Chúng sinh rollout nhanh nhờ PagedAttention và continuous batching, bạn đã gặp ở Bài S2.
- Framework RL quy mô lớn :: verl (HybridFlow), OpenRLHF, NeMo-RL. Chúng điều phối việc huấn luyện bằng FSDP/Megatron và việc sinh bằng vLLM/SGLang trên nhiều máy.
- Hạ tầng phân tán :: FSDP2, DeepSpeed ZeRO, Megatron (TP/PP/EP). Đây là lớp chia mô hình và tính toán ra nhiều GPU, xem Bài P4 và S4.
[[/]]

Nên bắt đầu từ đâu? Nếu bạn đang học hoặc nghiên cứu trên một máy, **TRL** là lựa chọn tốt: API gọn, mã đọc được, cộng đồng lớn. Khi cần nhiều máy, mô hình rất lớn, hoặc các thuật toán phức tạp hơn như nhiều thiết kế ở Bài U1–U19, bạn sẽ hay gặp những framework như **verl** trong các paper RL gần đây.

[[4 anim]]
% scene=groupadv id=anim-fw-post-1
.lens Dù dùng TRL hay verl, trái tim của GRPO vẫn là phép so sánh này: mỗi câu trả lời được so với trung bình của nhóm nó.
[[/]]

[[5 conceptlab]]
% model=cost id=fw-post-lab-1
.lens Tăng số máy rồi tăng chi phí phối hợp giữa chúng. Thời gian bạn phải chờ và tổng thời gian máy phải trả thay đổi thế nào? Các con số ở đây là giả định.
[[/]]

## FW3.2 | Khởi động với SFT và LoRA

Không cần khởi động cả bốn lớp ngay lần đầu. SFT bỏ qua được máy sinh: dữ liệu có sẵn, không phải sinh, không phải chấm. Ta dùng nó để làm quen với TRL trước.

`SFTTrainer` nhận dữ liệu ở một trong hai dạng. Dạng hội thoại có cột `messages`, dạng còn lại là các cặp prompt–completion. Từ đó nó tự áp chat template, tách token rồi huấn luyện. Muốn dùng LoRA (Bài B4), tức là giữ nguyên trọng số gốc và chỉ học một phần bổ sung nhỏ, bạn truyền thêm `peft_config`.

Có một chi tiết dễ bỏ qua: **loss được tính trên những token nào?** Với dữ liệu prompt–completion, TRL mặc định chỉ tính trên phần completion. Với dữ liệu hội thoại, muốn chỉ học lời của assistant thì bạn phải bật tùy chọn tương ứng, và chat template phải biết đánh dấu đâu là lời assistant. Mặc định có thể đổi theo phiên bản, nên hãy mở tài liệu của đúng bản bạn cài.

[[8 anim]]
% scene=opdloop id=anim-fw-post-2
[[/]]

## FW3.3 | Một vòng GRPO: dữ liệu chảy như thế nào?

Sang GRPO, mô hình phải tự viết câu trả lời rồi học từ điểm số của chính chúng. Một vòng lặp gồm năm bước:

1. Lấy một batch prompt từ dataset (cột `prompt`).
2. vLLM sinh `num_generations` câu trả lời cho mỗi prompt. Đây chính là cỡ nhóm $G$ ở Chương 2.
3. Các hàm thưởng chấm từng câu. Mọi cột khác của dataset, chẳng hạn đáp án đúng, được truyền vào hàm thưởng qua `**kwargs`.
4. Tính advantage trong từng nhóm, tính loss GRPO, rồi cập nhật mô hình.
5. Chép trọng số mới sang vLLM để lượt sinh sau dùng mô hình vừa cập nhật.

Bước 2 tới bước 4 vẫn là chơi, chấm, trừ mốc rồi cập nhật như ở FW2, chỉ khác là mốc bây giờ lấy từ trung bình của nhóm. Bước 5 thì mới. Trong REINFORCE, agent đi chơi và agent đang học là một mô hình trong bộ nhớ; ở đây chúng là hai bản sao. Quên chép thì vLLM cứ sinh mãi bằng mô hình cũ, còn trainer học trên những câu mà nó không còn viết ra nữa.

Bước 2 và bước 4 đều cần GPU, vậy chúng chia nhau thế nào? TRL có hai cách. Ở chế độ **colocate** (mặc định), vLLM chạy ngay trong tiến trình huấn luyện và dùng chung GPU; tham số `vllm_gpu_memory_utilization` quyết định nó được giữ bao nhiêu phần bộ nhớ. Ở chế độ **server**, vLLM chạy trên các GPU riêng bằng lệnh `trl vllm-serve`, hợp khi bạn muốn tách hẳn việc sinh khỏi việc huấn luyện.

Dùng chung GPU nghĩa là phải tính trước xem bộ nhớ có đủ không. Ta ước lượng ngay sau đây, với $N$ là số tham số của mô hình.

[[12 mathdeep]]
% công thức (giữ nguyên): \text{Full fine-tune (Adam)}\approx 16N\text{ byte}\qquad\text{LoRA}\approx 2N\text{ byte (bf16, đóng băng)}+\text{adapter nhỏ}
.name Mô hình của bạn có vừa GPU B300 không?
.read
- 16N :: Tham số, gradient, trạng thái của Adam và bản sao fp32, cộng lại khoảng 16 byte cho mỗi tham số (Bài S1).
- 2N :: Với LoRA, mô hình gốc bị đóng băng nên chỉ cần lưu ở bf16, 2 byte mỗi tham số. Nó không cần gradient hay trạng thái optimizer.
.whole Thử với mô hình 7B: full fine-tune cần khoảng $16\times7=112$ GB, vừa trong một GPU B300 (288 GB). Dùng LoRA thì trọng số chỉ chiếm khoảng $2\times7=14$ GB.

Với mô hình 32B, full fine-tune cần khoảng $16\times32=512$ GB, tức là phải chia bằng FSDP trên ít nhất 2 GPU. Nếu dùng cả 8 GPU, mỗi chiếc giữ khoảng 64 GB.
.intuition Các con số trên mới là phần cố định. Bạn còn phải chừa chỗ cho activation, thứ phình ra theo batch và độ dài chuỗi. Với GRPO ở chế độ colocate, hãy chừa thêm phần của vLLM: một bản sao trọng số và KV cache.
.origin Quy tắc 16 byte mỗi tham số đến từ mixed precision cộng với Adam. Bài S1 và Bài P4 tính chi tiết.
[[/]]

:::slow Đếm 16 byte trên mô hình 1 tỉ tham số
Một tỉ tham số thì mỗi byte cho một tham số là 1 GB. Trọng số bf16: 2 GB. Gradient bf16: 2 GB. Bản sao fp32 để cộng những bước rất nhỏ mà không mất: 4 GB. Hai trung bình trượt của Adam: $4+4=8$ GB. Tổng là 16 GB. Đóng băng mô hình thì không có gradient, không có bước cập nhật, nên ba khoản sau biến mất và chỉ còn 2 GB đầu tiên. Đó là con số $2N$ của LoRA, chưa kể adapter.
:::

[[13 viz]]
% id=lora
[[/]]

[[14 gpulab]]
.goal Dạy Qwen2.5-0.5B bản base trả lời theo kiểu hội thoại bằng SFT với LoRA. Template được viết ra rõ ràng, chỉ gồm văn bản, và đánh dấu chỗ nào là lời assistant, chỗ nào kết thúc lượt. Phiên bản mô hình và TRL đã được ghim. Lưu ý: đoạn mã này chưa được chạy trên GPU.
.expect Vì chưa chạy, ở đây không có đường học, mức dùng VRAM hay chất lượng câu trả lời để bạn đối chiếu. Trước khi chạy thật, hãy in thử vài mẫu đã áp template để xem nhãn nằm ở đâu và câu nào bị cắt, tách riêng tập validation và tập đánh giá. Chạy xong, kiểm tra adapter và template có được lưu cùng nhau không. Loss huấn luyện có thể lên xuống, không giảm đều từng bước.
.map
- SF2 · Dữ liệu/template :: Chỉ giữ hội thoại văn bản với ba vai system, user, assistant. Token kết thúc lượt (EOT) nằm trong phần assistant được tính loss, để mô hình học cả lúc nào nên dừng. Template này viết cho việc học, không mô phỏng template tools của hãng.
- SF4 · Parameterization :: Cấu hình minh họa dùng $r=16$, $\alpha=32$ với cách nhân tỉ lệ gốc của LoRA. Hãy đọc dòng in số tham số được học và xem những lớp nào thật sự được gắn adapter. Tỉ lệ tham số nhỏ chưa cho biết chất lượng hay bộ nhớ.
- SF3 · Loss/budget :: `assistant_only_loss=True`, `completion_only_loss=False`, `packing=False` và loss `nll` đều được khai báo rõ. Batch tính theo số dòng, nhưng thứ quyết định độ lớn của loss là số token có nhãn, nên hãy đếm cả con số đó.
- Checkpoint :: Lưu cả adapter lẫn tokenizer và template, vì thiếu template thì adapter bị dùng sai định dạng. Phiên bản mô hình và tokenizer đã ghim, còn các thư viện phụ thuộc và việc chạy nhiều GPU thì bạn phải tự kiểm.
[[/]]

[[15 gpulab]]
.goal Dạy Qwen2.5-1.5B-Instruct giải toán GSM8K bằng GRPO. Có hai hàm thưởng, một cho đáp án đúng và một cho định dạng đúng. Dữ liệu đi đúng năm bước ở FW3.3, bạn thử vừa đọc mã vừa chỉ ra từng bước.
.expect Theo dõi riêng từng thứ: thưởng đáp án, thưởng định dạng, số nhóm mà các câu có điểm khác nhau, độ dài câu trả lời và tỉ lệ bị cắt. Loại loss và $\beta$ được đặt rõ trong mã để mục tiêu không đổi theo mặc định của thư viện. Phần thưởng có thể không tăng đều, và 300 bước có thể lâu hơn một giờ. Hãy ghi lại phiên bản, thời gian và cấu hình máy thực tế của bạn.
.map
- FW3.3 · Bước 1 :: `to_example` tạo cột `prompt` dạng hội thoại (system và user) cùng cột `gold` chứa đáp án số. Hai cột gốc bị bỏ đi.
- FW3.3 · Bước 2 :: `num_generations=8` là cỡ nhóm $G$. vLLM ở chế độ colocate dùng 30% bộ nhớ mỗi GPU để sinh.
- FW3.3 · Bước 3 :: `correctness_reward` nhận cột `gold` qua tham số, đúng cơ chế truyền các cột còn lại của dataset vào hàm thưởng. Câu trả lời dạng hội thoại là một danh sách tin nhắn, nên cần `to_text` để ghép lại thành chữ.
- Bài B6 · Reward hacking :: Hệ số 0,2 làm thưởng định dạng nhỏ hơn thưởng đáp án, nhưng mô hình vẫn có thể lách luật. Bộ đọc đáp án đòi đúng một trường answer hợp lệ ở cuối câu. Bạn vẫn nên thử vài câu cố tình lách và đọc tận mắt những câu được điểm cao.
- Bài U1–U4 · Theo dõi :: TRL ghi `reward`, `reward_std`, `completion_length`, `kl`. Nếu độ dài tăng, hãy nhớ phân tích ở Bài U1. Nếu `reward_std` gần 0, cả nhóm đang cùng đúng hoặc cùng sai (Bài A1).
[[/]]

[[16 summary]]
.items
- Một hệ thống post-training có bốn lớp: thuật toán (TRL), máy sinh (vLLM, SGLang), framework quy mô lớn (verl, OpenRLHF) và hạ tầng phân tán.
- Trong GRPO của TRL, vLLM sinh $G$ câu cho mỗi prompt, hàm thưởng nhận các cột còn lại của dataset qua `kwargs`, và chế độ colocate chia GPU cho cả hai việc sinh và huấn luyện.
- Full fine-tune cần khoảng $16N$ byte, nên mô hình 7B vừa một B300. LoRA cần khoảng $2N$ byte cho trọng số. Cả hai đều phải cộng thêm activation và phần của vLLM.
[[/]]

[[17 reflist]]
[[/]]

## FW3.4 | Trước khi chạy 300 bước, hãy soi một prompt

Có những lỗi không làm chương trình dừng lại: mã vẫn chạy, loss vẫn được in ra, chỉ có điều mô hình đang học từ dữ liệu ghép nhầm. Cách phòng rẻ nhất là chạy thử với **một prompt duy nhất** và in ra mọi thứ: hội thoại sau khi áp template, token cuối của prompt, câu trả lời được sinh, phần mà bộ đọc đáp án lấy được, và từng thành phần của điểm thưởng.

Với SFT, xem nhãn ở phần prompt và padding có bằng $-100$ (giá trị báo cho loss bỏ qua) như bạn muốn không. Với GRPO, xem tám câu trả lời có cùng một prompt, cùng đáp án chuẩn, và mỗi câu có nhận đúng điểm của riêng nó không. Tên cột đúng chưa đủ, vì nội dung vẫn có thể bị cắt cụt hoặc rơi nhầm nhóm.

Giờ nhìn vào điểm thưởng của một nhóm. Giả sử tám câu được $[0,0,0,0,0,0,0,1]$. Trung bình là $1/8$, câu cuối cao hơn trung bình nên xác suất của nó được đẩy lên, bảy câu kia bị kéo xuống nhẹ. Còn nếu cả nhóm được $[0,0,0,0,0,0,0,0]$ thì chẳng câu nào hơn câu nào, và thưởng đáp án không cho tín hiệu gì. [GR1](lesson:gr-group-design) gọi nhóm thứ nhất là nhóm hỗn hợp và tính xem nó xuất hiện thường xuyên tới đâu.

Lúc đó chuyện gì xảy ra với thưởng định dạng? Nó trở thành nguồn gradient duy nhất. Hệ số 0,2 nghe thì nhỏ, nhưng khi câu đúng còn hiếm, mô hình vẫn có thể chỉ học mẹo trình bày. Vì vậy đừng chỉ nhìn điểm trung bình, hãy ghi thêm tỉ lệ nhóm mà mọi câu bằng điểm nhau.

Một điều nữa cần kiểm là mục tiêu huấn luyện. Lớp tên `GRPOTrainer` không có nghĩa mọi giá trị mặc định đều giống bài báo GRPO ban đầu. Hãy tự đặt `loss_type`, $\beta$, cách chia tỉ lệ điểm thưởng, số lần lặp và cấu hình rollout, rồi lưu chúng cùng phiên bản thư viện. Nếu huấn luyện và sinh dùng hai engine khác nhau, hãy đo độ lệch log-xác suất giữa chúng và xem framework có bật phép hiệu chỉnh nào không.

Cuối cùng, thử làm khó bộ đọc đáp án: thiếu thẻ, nhiều thẻ, số nằm trong phần suy luận, phân số, câu bị cắt. Nó phải từ chối những câu sai quy tắc trước khi bạn dùng điểm ấy để cập nhật mô hình. Các tùy chọn đầy đủ nằm trong [tài liệu GRPO Trainer của TRL](https://huggingface.co/docs/trl/grpo_trainer).

## FW3.5 | Đọc mã verl: từ `main` tới một lần cập nhật

Năm bước ở FW3.3 trông thế nào trong một hệ thống lớn? Ta mở verl ra xem. Mã nguồn thay đổi nhanh, nên ta cùng đọc đúng một phiên bản, SHA `ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f`.

Bắt đầu ở `verl/trainer/main_ppo.py`. Tại đây `TaskRunnerV1` nhìn vào config để chọn trainer. Nếu bạn từng đọc `ppo/ray_trainer.py` ở một phiên bản cũ, đừng tìm nó ở đây: tại SHA này đường dẫn ấy không còn nữa. Hãy đi tiếp sang `verl/trainer/ppo/v1/trainer_base.py` và `trainer_sync.py`, tức nhánh đồng bộ. Nhánh bất đồng bộ và các recipe khác có đường đi riêng, phải đọc riêng.

Bên trong hàm `_step_once` của trainer cơ sở, bạn sẽ thấy lần lượt:

1. Lấy batch từ replay buffer, tính reward nếu nhánh colocated cần, rồi chia đều batch cho các tiến trình.
2. Tính log-xác suất cũ. Tùy cấu hình, tính thêm log-xác suất của mô hình tham chiếu và giá trị của critic.
3. Tính advantage và return.
4. Cập nhật critic nếu có, sau đó cập nhật actor.

Ở cuối bước, `trainer_sync.py` gọi checkpoint manager để đẩy trọng số mới đi. Đó chính là bước 5 của FW3.3. Tất cả ở đây mới là đọc mã, ta chưa khởi động Ray hay chạy gì trên GPU.

## FW3.6 | Mỗi con số thuộc về câu nào, token nào, trọng số nào?

Dữ liệu đi qua nhiều chương trình thì rất dễ quên mất số này là của ai. Vì thế mỗi bản ghi nên mang theo đủ giấy tờ tùy thân: `prompt_id`, `response_id`, ID các token của câu trả lời, mặt nạ attention và mặt nạ câu trả lời, reward, các log-xác suất, và phiên bản trọng số lúc sinh.

Riêng log-xác suất đã có tới bốn loại, đúng bốn vai mà [TM1](lesson:tm-policy-laws) đặt tên $b$, $o$, $p_\theta$, $q$: *behavior* (của mô hình lúc sinh), *old* (điểm mốc trước khi cập nhật), *current* (của mô hình đang học) và *reference* (của mô hình tham chiếu).

Chỗ hay nhầm là coi `old_log_probs` với behavior là một. Thật ra `old_log_probs` có thể do engine huấn luyện tính lại. Khác engine, khác độ chính xác số, khác phiên bản policy hay khác cách biến đổi phân phối lúc sinh đều có thể làm hai con số lệch nhau. Trước khi diễn giải tỉ số giữa hai policy, hãy đọc cấu hình rollout correction và lần xem mỗi log-xác suất từ đâu ra.

Chuyện tương tự xảy ra với KL. Hàm `_compute_advantage` trong nhánh ta đọc có tùy chọn đưa KL vào reward, có phần rollout correction, rồi mới chọn cách ước lượng advantage. Nếu bạn lại cộng thêm một số hạng KL trong loss mà không xem config, bạn có thể đang phạt KL hai lần.

File `core_algos.py` chứa danh sách thuật toán, hàm advantage của GRPO, cùng nhiều loại loss và cách lấy trung bình. Khi lập bảng đối chiếu, đừng dừng ở tên thuật toán. Hãy ghi hàm nào thật sự chạy, mặt nạ nào, lấy tổng hay trung bình, độ lệch chuẩn tính kiểu gì, và trường hợp đặc biệt được xử lý thế nào.

## FW3.7 | Cùng một nhóm điểm, hai kết quả khác nhau

"Độ lệch chuẩn tính kiểu gì" nghe như chuyện vụn vặt. Ta thử một nhóm nhỏ nhất có thể, hai câu với điểm $[1,0]$, trung bình $0{,}5$. Mỗi câu lệch trung bình $0{,}5$, bình phương là $0{,}25$, cộng hai câu được $0{,}5$.

Bài tập trong khóa dùng độ lệch chuẩn tổng thể (chia cho $n=2$ rồi lấy căn), ở đây bằng $\sqrt{0{,}25}=0{,}5$. Advantage là $[1,-1]$. Hàm GRPO của verl mà ta đã đọc lại dùng độ lệch chuẩn mẫu (chia cho $n-1=1$ rồi lấy căn), ở đây là $\sqrt{0{,}5}\approx0{,}7071$, cộng thêm $\epsilon=10^{-6}$ để tránh chia cho 0. Advantage của nó có độ lớn khoảng $0{,}5/0{,}7071\approx0{,}7071$. Cùng một nhóm điểm mà advantage nhỏ đi khoảng ba mươi phần trăm, chỉ vì đổi mẫu số.

Với nhóm chỉ có một câu, hai bên còn khác nhau hơn nữa. Bài tập của khóa cho advantage bằng 0. Nhánh mã của verl đặt trung bình bằng 0 và độ lệch chuẩn bằng 1, nên có thể giữ nguyên điểm gốc. Đây là hai quy ước, không bên nào hỏng. Bạn chỉ cần biết mình đang dùng quy ước nào, nhất là khi so hai lần chạy trên hai framework.

Lab `framework_trace.py` tính cả hai quy ước cạnh nhau, không cần cài verl. Hãy tự viết một hàm thưởng cho đáp án dạng số, rồi cố tình phá một mặt nạ hoặc đổi một mã nhóm và xem lỗi có bị bắt không. Khi huấn luyện thật, nhớ ghim phiên bản mô hình, tokenizer, dataset, framework, recipe và môi trường, rồi lưu log.

## FW3.8 | Đọc một framework mới thì hỏi gì trước?

Ngoài TRL và verl, bạn sẽ còn gặp nhiều cái tên khác. Khi mở một repo lạ, hãy mang theo một câu hỏi cụ thể, chẳng hạn:

- **slime**: trainer, máy sinh rollout và bộ đệm dữ liệu nối với nhau thế nào?
- **Miles**: nó được phát triển trong quan hệ gì với slime, và phần mở rộng nào phục vụ đúng loại việc bạn cần?
- **LLaMA-Factory**: ở phiên bản này nó hỗ trợ cách huấn luyện nào cho SFT, LoRA hay PPO? Cách nó chia trainer và rollout khác với verl, nên đừng kỳ vọng các khái niệm khớp một đối một.

Phần nguồn ghi SHA của từng repo. Ta mới so chúng ở mức phạm vi và điểm bắt đầu đọc mã, chưa chạy thử.

Bài tập cho bạn: chọn một repo, vẽ sơ đồ dữ liệu có ghi vị trí trong mã, lập bảng các giá trị mặc định có thể làm đổi kết luận, và mô tả một tình huống hỏng. Khi cần chạy GPU, hãy cài nó trong môi trường riêng để không ghi đè thư viện của khóa học, và theo lệnh trong tài liệu của đúng phiên bản.

[[35 code]]
.title FW3 · Lần theo một gói dữ liệu nhỏ
.prompt Ba câu trả lời, hai prompt: q0 có một câu đúng và một câu sai, q1 chỉ có một câu và câu đó đúng. Hãy tính tay advantage theo quy ước của khóa và theo quy ước của verl trước khi mở lời giải.

Hai quy ước khác nhau ở câu nào nhiều nhất?
.explain Đoạn mã chỉ dùng NumPy trên CPU. Nó cho thấy hai cách tính độ lệch chuẩn và hai cách xử lý nhóm một phần tử dẫn tới hai bộ advantage khác nhau, và một bản ghi nên mang theo những trường nào. Nó không chạy verl, nên việc đồng bộ trọng số ở đây chỉ là con số minh họa.
[[/]]

[[36 reflist]]
[[/]]

[[37 reflist]]
[[/]]

## FW3.9 | Xem thêm: video của Nathan Lambert và các bài liên quan

Bài giảng này nói về việc cài đặt RL trong thực tế. Trước khi xem, bạn thử tự trả lời: log-xác suất và mặt nạ câu trả lời đi qua những bước nào từ lúc sinh tới lúc cập nhật? Xem xong thì đối chiếu lại.

[[40 reflist]]
[[/]]

Khi xem, hãy để ý hai chỗ: loss được lấy trung bình trên những token nào, và dữ liệu bất đồng bộ gây ra rắc rối gì.

Nhiều bài khác trong khóa cũng đi vào mã nguồn. Chọn theo thứ bạn đang vướng:

- Đọc vòng tối ưu của PPO/GRPO: [PG2](lesson:pg-clipping) và [PG5](lesson:pg-weighting) có danh sách cần soi, như chỗ nào chặn gradient và mẫu số chung là gì. [PG4](lesson:pg-kl-gradients) nói riêng về KL.
- Đọc DPO trong TRL: [DP3](lesson:dpo-contracts) và [DP5](lesson:dpo-noise-evaluation) nói về adapter tham chiếu, mặt nạ, điểm của cả chuỗi và các nhánh loss.
- Đọc `RewardTrainer`: [RM1](lesson:rm-scorer) nói về logit, mặt nạ và việc canh điểm quanh trung bình. [RM3](lesson:rm-uncertainty) và [RM4](lesson:rm-overoptimization) giúp chọn chỉ số đo đúng thứ bạn cần biết.
- Đọc `SFTTrainer`: [SF2](lesson:sft-data) và [SF3](lesson:sft-packing) nối nhãn, ranh giới và số token với mã.

## FW3.10 | Theo chân một token tới bước cập nhật

Bốn lớp phần mềm, năm bước, bốn loại log-xác suất: tách ra thì dễ hiểu, nhưng lỗi thường nằm ở chỗ nối. Muốn soi chỗ nối, ta đi theo đúng một token từ đầu tới cuối. Bản ghi của nó cần có: ID của prompt và câu trả lời, nhóm, ID token, vị trí, checkpoint đã sinh ra nó, log-xác suất lúc sinh, mặt nạ, và nguồn của điểm thưởng.

Giả sử lúc sinh, mô hình cho token này xác suất $p_{\text{behavior}}(a)=0{,}25$. Vài bước sau, với cùng phần văn bản đứng trước, mô hình đang học cho $p_{\text{current}}(a)=0{,}30$. Tỉ số là $0{,}30/0{,}25=1{,}2$, tức xác suất của token này đã tăng thêm một phần năm.

Nhưng nếu hai mảng bị lệch nhau một vị trí, bạn sẽ lấy xác suất của token này chia cho xác suất của token bên cạnh. Kết quả có thể vẫn ra $1{,}2$, trông rất bình thường, và chẳng có nghĩa gì. Có một phép thử đơn giản: khi trọng số, mặt nạ và cách lấy mẫu giống hệt nhau, behavior và current phải bằng nhau, tức tỉ số bằng 1. Hãy kiểm điều đó trước khi bàn tới clipping.

:::far Một tỉ số, ba chương
Con số $1{,}2$ ở trên là importance weight của F1.6: chia xác suất mới cho xác suất đã sinh ra mẫu. [R4](lesson:rl-ppo) dùng nó để tận dụng lại rollout cũ, rồi cắt ngưỡng để mô hình đừng rời mốc quá xa. [Bài 5](lesson:icepop) dùng nó để bù chuyện máy sinh và máy học tính ra hai xác suất khác nhau cho cùng một token. TM1 tách nó thành hai chặng $k\cdot r$, nên khi thấy tỉ số khác 1 ngay lúc trọng số còn y nguyên, bạn biết lỗi nằm ở chặng $k$.
:::

Mỗi phần của hệ thống giữ một loại trạng thái: máy sinh giữ cache và trọng số của nó, trainer giữ optimizer và gradient, hàm thưởng giữ quy tắc chấm. Riêng log-xác suất lúc sinh phải đứng yên khi ta dùng lại cùng một batch. Để truy lỗi, chọn một ví dụ mà bạn biết trước điểm thưởng, rồi xem lần lượt: template, prompt, token EOS, điểm, mẫu số của loss. Nhờ vậy bạn tách được lỗi đồng bộ trọng số khỏi lỗi mặt nạ.

## FW3.11 | Máy sập giữa chừng: batch này đã học chưa?

Một lần huấn luyện dài sớm muộn cũng bị ngắt. Giả sử rollout $R$ vừa được dùng ở lần cập nhật thứ $k$, nhưng máy sập trước khi hệ thống kịp ghi nhận là đã dùng. Khi chạy lại, $R$ được xếp vào hàng đợi lần nữa. Mô hình có học $R$ hai lần không?

Điều đó tùy vào checkpoint. Nếu trọng số và optimizer được lưu ở một thời điểm, còn con trỏ "đã dùng tới batch nào" được lưu ở thời điểm khác, bạn có thể vô tình cập nhật thừa một lần. **Hai thứ đó phải được lưu cùng một mốc.**

Cách chữa vội là "gặp rollout trùng thì bỏ". Nhưng nhiều công thức huấn luyện cố ý dùng lại dữ liệu qua nhiều epoch, bỏ đi là học thiếu. Để phân biệt hai kiểu lặp, mã định danh nên gồm cả ID rollout, epoch và lượt cập nhật. Một checkpoint đầy đủ ghi lại: số lần cập nhật thành công, trạng thái của tham số, optimizer, scaler và bộ sinh số ngẫu nhiên, ID các batch cùng con trỏ dữ liệu, và phiên bản của teacher hoặc của mô hình đã sinh dữ liệu.

[DS2](lesson:ds-recovery) bàn kỹ hơn về ranh giới ghi nhận và việc gọi tool lặp lại mà không gây hậu quả. Với framework bạn chọn, hãy thử ngắt nó giữa chừng rồi khôi phục để biết nó xử lý ra sao.

[[51 quiz]]
.qs
Q: Hàm thưởng dạy giải toán cần đáp án chuẩn của từng đề. Khi dùng `GRPOTrainer`, đáp án ấy tới hàm thưởng bằng đường nào?
A) vLLM gắn đáp án vào từng câu trả lời vừa sinh
*B) TRL chuyển cột đáp án của dataset qua `kwargs`
C) Trainer lấy câu được nhiều phiếu nhất trong nhóm
D) Hàm thưởng đọc lại đáp án từ nội dung của prompt
>A) vLLM chỉ nhận prompt rồi sinh chữ. Nó không hề biết đáp án chuẩn là gì.
>C) Cả nhóm vẫn có thể cùng sai theo một kiểu. Đáp án chuẩn đã có sẵn trong dataset, không cần đoán từ phiếu bầu.
>D) Nếu hàm thưởng đọc được đáp án trong prompt thì mô hình cũng đọc được, và nó chỉ việc chép lại.
E: Hàm thưởng có dạng `f(completions, **kwargs)`, và TRL đưa các cột khác `prompt` của dataset vào đó. vLLM chỉ sinh chữ, nó không biết đáp án. Nếu đáp án nằm trong prompt thì mô hình cũng nhìn thấy và chỉ việc chép lại.
S: FW3.3

Q: Bạn chạy GRPO với `vllm_mode="colocate"` rồi tăng `vllm_gpu_memory_utilization` từ $0{,}3$ lên $0{,}6$. Chuyện gì xảy ra với bộ nhớ GPU?
A) vLLM giữ thêm bộ nhớ trên server riêng, trainer không đổi
*B) vLLM giữ thêm bộ nhớ, phần còn cho huấn luyện ít đi
C) Trainer được thêm bộ nhớ, phần dành cho vLLM ít đi
D) vLLM đẩy bớt KV cache sang CPU, cả hai bên cùng rộng hơn
>A) Bạn đang tả chế độ server, nơi vLLM có GPU riêng. Ở chế độ colocate, hai bên nằm chung một GPU.
>C) Bạn đã hiểu ngược tham số. Nó đặt phần dành cho vLLM, không phải phần dành cho trainer.
>D) GPU không rộng thêm khi bạn đổi tham số này. Nó chỉ chia lại chỗ, và không tự chuyển KV cache sang CPU.
E: Ở chế độ colocate, vLLM chạy ngay trong tiến trình huấn luyện và dùng chung GPU, nên bên này thêm thì bên kia bớt. Tham số ấy là phần dành cho vLLM. Hai bên chỉ tách hẳn nhau ở chế độ server, khi vLLM có GPU riêng.
S: FW3.3

Q: Theo quy tắc trong bài, full fine-tune một mô hình 7B bằng Adam cần khoảng bao nhiêu bộ nhớ cho tham số, gradient và trạng thái optimizer?
A) 14 GB
*B) 112 GB
C) 56 GB
D) 28 GB
>A) Đây mới là trọng số ở bf16, 2 byte mỗi tham số, tức trường hợp LoRA. Full fine-tune còn phải chứa gradient và trạng thái Adam.
>C) Bạn đang tính 8 byte mỗi tham số, vừa đủ cho hai trạng thái của Adam. Trọng số và gradient chưa có chỗ.
>D) Bạn đang tính 4 byte mỗi tham số, tức một bản trọng số fp32. Gradient và Adam vẫn chưa được tính.
E: Mỗi tham số cần khoảng 16 byte, nên 7 tỉ tham số cần $16\times7=112$ GB, vừa một GPU B300 nhưng chưa tính activation. Con số 14 GB chỉ là trọng số ở bf16, tức trường hợp LoRA. Con số 56 GB mới đủ cho hai trạng thái fp32 của Adam, còn thiếu tham số và gradient.
S: FW3.3
[[/]]
