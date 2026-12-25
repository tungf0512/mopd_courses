@lesson u-sao | U13 | SAO: RL bất đồng bộ với một rollout cho mỗi prompt
@sig meaning.h3.p.ol.anim.conceptlab.h3.p.mathdeep.p.h3.p.cards2.h3.p.mathdeep.p.h3.p.anim.h3.ul.h3.ul.h3.code.summary.reflist.quiz
@title
SAO: bỏ nhóm, bỏ chờ, mỗi prompt một rollout
@short
SAO: một rollout, không chờ
@lede
GRPO phải đợi cả nhóm câu trả lời của một prompt viết xong thì mới học được. Khi có câu dài gấp hàng chục lần câu khác, cả dàn GPU ngồi chờ một câu. SAO (Tsinghua và Z.AI, 7/2026) bỏ luôn cái nhóm, và phải trả giá bằng việc nuôi một critic đủ giỏi.
@studio
- Giải thích cho một người bạn vì sao chờ nhóm vừa phí GPU, vừa làm dữ liệu cũ đi. Dùng ví dụ một nhóm tám người đi ăn, trong đó một người đến rất muộn, rồi nói xem ví dụ đó còn thiếu điều gì.
- Lập bảng bốn ô: tỉ lệ $r$ quá cao hoặc quá thấp, advantage dương hoặc âm. Tự suy ra PPO và mask hai phía của DIS xử lý từng ô thế nào, và ô nào hai bên khác nhau.
- Bạn có một môi trường chỉ cho một rollout mỗi prompt, phần thưởng dày và rollout ngắn. SAO có còn đáng dùng không? Đưa ra một dự đoán có số khi so với GRPO cùng số rollout, và kết quả nào sẽ chứng tỏ bạn sai.
@body

[[0 meaning]]
.why Hầu hết các bài trước ngầm giả định huấn luyện đồng bộ: sinh xong cả batch rồi mới cập nhật. Với agent viết mã hay giải toán bằng công cụ, độ dài rollout chênh nhau rất xa nên GPU phải ngồi chờ rollout chậm nhất. Chạy bất đồng bộ thì hết chờ, nhưng dữ liệu lại cũ hơn so với policy hiện tại. SAO là một thiết kế trọn vẹn cho bài toán này, đã được dùng để huấn luyện GLM-5.2. Bạn sẽ học từng mảnh của nó và lý do mảnh ấy phải có mặt.
.learn
- Phân biệt huấn luyện đồng bộ với bất đồng bộ, và giải thích vì sao GRPO theo nhóm không hợp với bất đồng bộ.
- Viết được mask hai phía của DIS và chỉ ra nó khác clip của PPO ở đâu.
- Kể ba cách làm critic đủ giỏi để dùng một rollout mỗi prompt: cập nhật critic nhanh hơn, đóng băng attention, huấn luyện trước với nhiều dữ liệu.
- Cài GAE bỏ qua token quan sát cho agent nhiều lượt, và biết lập luận của nó dừng ở đâu.
.pre U8 (critic, GAE), U3 (độ lệch giữa engine sinh và engine huấn luyện), bài 5 (IcePop, mặt nạ theo tỉ lệ), R4 (clip của PPO). A5 sẽ nói kỹ về agent nhiều lượt.
.next U14 (BPCO, tìm từng lỗi làm critic hỏng), AG7 và AG12 (rollout bất đồng bộ nhìn từ phía hệ thống), U19 (bản đồ tổng hợp).
[[/]]

## U13.1 | Cả nhóm chờ một người

Hãy nhìn đồng hồ của một cụm GPU đang huấn luyện agent viết mã. Nó phát đi một batch prompt. Phần lớn câu trả lời xong sớm. Vài câu thì cứ chạy lệnh, đọc lỗi, sửa, rồi lại chạy lệnh. Trong pipeline *đồng bộ xen kẽ*, bước tối ưu chỉ bắt đầu khi câu cuối cùng viết xong. Những câu chậm ấy có tên riêng là *straggler*, và chúng bắt cả cụm đứng đợi.

Cách chữa hiển nhiên là đừng đợi. RL *bất đồng bộ* dùng rollout nào vừa xong thì học luôn rollout đó, máy lúc nào cũng có việc. Nhưng bỏ được cái chờ thì hai rắc rối mới xuất hiện:

1. **Dữ liệu cũ đi, và cũ không đều.** Trong lúc một rollout dài đang được viết, mô hình sinh đã cập nhật mấy lần. Đầu câu có thể do phiên bản này viết, cuối câu do phiên bản khác. Khoảng cách giữa dữ liệu và policy đang huấn luyện gọi là *policy lag*, vừa lớn vừa khó đoán.
2. **GRPO cần nhóm, mà nhóm thì phải chờ.** GRPO lấy trung bình nhóm làm baseline nên phải đợi thành viên chậm nhất. Trong lúc đợi, những câu xong sớm cũng cũ dần. Tệ hơn, nhiều môi trường trực tuyến hoặc agent phức tạp chỉ cho đúng một rollout có phản hồi mỗi prompt, nên không có nhóm mà lấy.

Hai mục tiếp theo lần lượt xử lý hai rắc rối này.

[[4 anim]]
% scene=gantt id=anim-u-sao-1
.lens Tìm những khoảng trống trên dòng thời gian. Khi không phải đợi đủ nhóm, chúng được lấp bằng rollout mới.
[[/]]

[[5 conceptlab]]
% model=cost id=u-sao-lab-1
.lens Tăng số worker rồi tăng chi phí trao đổi giữa chúng. So thời gian bạn phải chờ với tổng thời gian máy đã dùng: hai con số này không giảm cùng nhau.
[[/]]

## U13.2 | Dữ liệu quá cũ thì bỏ, bất kể nó khen hay chê

Khi dữ liệu do một policy khác viết ra, cách sửa quen thuộc là nhân với tỉ lệ xác suất mới trên cũ. Đó là importance weight bạn đã dùng từ [PB2](lesson:pb-moments): mượn mẫu của phân phối này để tính trung bình theo phân phối kia. Phiên bản PPO tách rời cho LLM dùng tới ba policy: $\pi_\theta$ đang học, $\pi_{\theta_{\text{old}}}$ của lần cập nhật trước, và $\pi_{\text{rollout}}$ đã sinh ra dữ liệu. Tỉ lệ $\pi_\theta/\pi_{\theta_{\text{old}}}$ sửa độ cũ. Tỉ lệ $\pi_{\theta_{\text{old}}}/\pi_{\text{rollout}}$ sửa độ lệch giữa engine huấn luyện và engine sinh mà bạn đã gặp ở U3.

Trong thế giới bất đồng bộ, cách này vướng ngay. Một rollout có thể đi qua nhiều phiên bản mô hình, nên muốn biết đúng $\pi_{\theta_{\text{old}}}$ của từng token, bạn phải giữ lại hàng loạt checkpoint. Trên thực tế không ai làm nổi.

SAO bỏ luôn người ở giữa. Nhân hai tỉ lệ trên với nhau thì $\pi_{\theta_{\text{old}}}$ nằm ở mẫu của số này, ở tử của số kia, và triệt tiêu, chỉ còn $\pi_\theta/\pi_{\text{rollout}}$. Mà lúc sinh, engine đã ghi lại xác suất của từng token. Vậy cứ so thẳng policy hiện tại với con số đã ghi ấy. Tên của cách này là DIS, viết tắt của Direct Double-sided Importance Sampling.

[[8 mathdeep]]
% công thức (giữ nguyên): r_t(\theta)=\dfrac{\pi_\theta(a_t\mid s_t)}{\pi_{\text{rollout}}(a_t\mid s_t)},\qquad f(x;\epsilon_\ell,\epsilon_h)=\begin{cases}x,&1-\epsilon_\ell\lt x\lt1+\epsilon_h\\0,&\text{ngược lại}\end{cases}
.name Mask hai phía trên tỉ lệ so với policy lúc sinh
.read
- \pi_{\text{rollout}} :: Xác suất mà engine sinh đã ghi cho token này lúc viết ra nó.
- r_t(\theta) :: Policy đang học tin vào token này gấp mấy lần so với lúc nó được viết. Không còn $\pi_{\theta_{\text{old}}}$ nào ở đây.
- f(x;\epsilon_\ell,\epsilon_h) :: Giữ nguyên tỉ lệ nếu nó nằm trong $(1-\epsilon_\ell,\,1+\epsilon_h)$, ngoài khoảng thì trả về 0, tức token ấy bị loại hẳn khỏi gradient.
.whole Mỗi token có một vùng tin cậy đo bằng tỉ lệ. Lệch quá xa, theo chiều nào cũng vậy, thì bị che, không cần biết advantage dương hay âm. Khi cài dưới dạng log-xác suất có trọng số, hãy dùng $\mathbb E[\operatorname{sg}(f(r_t)\hat A_t)\log\pi_\theta(a_t\mid s_t)]$, trong đó $\operatorname{sg}$ là chặn gradient. Nếu để gradient chảy qua cả $f(r_t)$ trong tích này, bạn sẽ sinh thêm một số hạng ngoài ý muốn.
.intuition Clip của PPO ở Bài R4.5 chỉ chặn token đã đi xa theo hướng có lợi: $A>0$ mà $r$ quá cao, hoặc $A<0$ mà $r$ quá thấp. Token đi xa ngược hướng vẫn giữ gradient để được kéo về. DIS bỏ cả hai. Bài báo chấp nhận một mức thiên lệch có kiểm soát để khỏi phải theo dõi lịch sử mô hình.
.origin Mục 3.1 của bài báo (Hou, Li, Tang, Dong). Các tác giả nhận xét DIS gần với IcePop ở Chương 5 nhưng đơn giản hơn vì bỏ được $\pi_{\theta_{\text{old}}}$. Giá trị họ dùng: toán có Python $\epsilon_\ell=0{,}3$, $\epsilon_h=5{,}0$; code (SWE) $\epsilon_\ell=0{,}8$, $\epsilon_h=3{,}0$.
[[/]]

Thay số vào cho cụ thể. Với cấu hình cho toán, khoảng được giữ là $(0{,}7;\ 6{,}0)$. Một token lúc sinh có xác suất $0{,}10$, giờ còn $0{,}02$, thì $r=0{,}2$ và bị loại. Nếu giờ nó lên $0{,}50$ thì $r=5$, vẫn được giữ. Khoảng này rộng tay ở phía trên và chặt ở phía dưới.

Bỏ mặt nạ này đi thì bài báo thấy huấn luyện sụp. GRPO chuẩn (bản clip-higher, lấy policy cũ mới nhất) sụp ở khoảng bước 160. VAPO, một phương pháp có critic thuộc họ PPO, khi không có DIS thì sụp ở khoảng bước 90, mà lúc ấy tỉ lệ token bị clip gần như bằng 0. Nghĩa là clip kiểu PPO không hề báo động trong khi các cập nhật đã lệch. Thêm DIS vào thì GRPO chạy ổn định, còn SAO chạy ổn định khoảng 1.000 bước.

:::far Che token rồi thì baseline còn vô hại không?
[F3](lesson:g1-grad) cho phép trừ baseline vì score có trung bình bằng 0 trên *mọi* token có thể chọn. DIS bỏ bớt một số token, và bỏ hay giữ lại tùy chính token được chọn. Phép triệt tiêu mất một phần, nên baseline đoán lệch có thể làm lệch cả hướng học. [TM2](lesson:tm-selection-bias) đã tính tay một trường hợp như vậy. Có lẽ vì thế SAO càng cần critic giỏi. Nếu mặt nạ chỉ loại rất ít token, bạn nghĩ độ lệch ấy lớn cỡ nào?
:::

## U13.3 | Không còn nhóm thì lấy gì làm mốc?

Giờ tới rắc rối thứ hai. Bỏ nhóm là bỏ luôn baseline của GRPO. Chỉ còn một rollout cho mỗi prompt, gradient dao động dữ dội như REINFORCE, tức policy gradient trần không có mốc để trừ. Ta cần một mốc so sánh khác, và ứng viên tự nhiên là critic ở U8.

Khổ nỗi policy và critic phụ thuộc lẫn nhau. Critic đoán sai thì advantage nhiễu. Advantage nhiễu thì policy cập nhật bậy. Policy đổi lung tung thì critic càng khó đoán. Bài báo coi vòng xoáy này là nguồn bất ổn chính, và cắt nó bằng ba cách.

[[12 cards2]]
.cards
- Cho critic học nhanh hơn policy :: Cứ mỗi bước cập nhật policy thì critic được $K=2$ bước ($K$ ở đây là số bước, không phải cỡ nhóm), để nó bắt kịp policy vừa đổi trước khi được dùng tính advantage. Bỏ thiết kế này, AIME2025 giảm từ $97{,}3$ xuống $95{,}0$, BeyondAIME từ $74{,}8$ xuống $69{,}8$, và explained variance thấp hơn rõ sau khoảng 400 bước.
- Đóng băng attention của critic :: Gradient của critic lớn hơn hẳn của policy, và phân tích cho thấy bất ổn chủ yếu đến từ các lớp full attention, còn các lớp MoE thì ổn định. Vì vậy chỉ các phép chiếu MoE được tối ưu, với giả thuyết rằng attention đã đủ hiểu ngữ nghĩa từ lúc tiền huấn luyện. Bỏ thiết kế này, AIME2025 giảm từ $97{,}3$ xuống $90{,}6$.
- Huấn luyện trước critic với nhiều dữ liệu :: Critic bắt đầu từ con số không là một nút thắt lớn. Tăng mạnh dữ liệu huấn luyện trước cho nó một điểm xuất phát vững, để cách dùng một rollout phát huy từ sớm. Bài báo không đưa số đo riêng cho việc bỏ thành phần này.
[[/]]

## U13.4 | Đừng hỏi critic về những chữ mô hình không viết

Còn một chỗ critic hay đoán sai, và nó chỉ lộ ra ở agent nhiều lượt. Một quỹ đạo agent trông như $T=[a_0,o_0,a_1,o_1,\dots]$. Trong đó $a_i$ là phần mô hình viết, còn $o_i$ là thứ môi trường trả về: kết quả chạy lệnh, nội dung một trang web.

GAE chuẩn đi qua từng token, lấy chênh lệch dự báo giữa hai token liền nhau, kể cả ở chỗ giáp ranh giữa $a_i$ và $o_i$. Đứng từ phía mô hình, chỗ giáp ranh ấy là một cú nhảy. Mô hình đâu có viết $o_i$. Vậy mà critic vẫn bị bắt đoán giá trị ngay tại token đầu tiên của nó.

SAO nhảy qua luôn: nối token cuối của hành động này thẳng với token đầu của hành động sau. Trong công thức dưới đây, $r_t$ là phần thưởng như ở GAE, đừng lẫn với tỉ lệ $r_t(\theta)$ của U13.2.

[[15 mathdeep]]
% công thức (giữ nguyên): \hat{A}(a_{i,N})=\delta+\gamma\lambda\,\hat{A}(a_{i+1,0}),\qquad \delta=r_t+\gamma V(a_{i+1,0})-V(a_{i,N})
.name GAE bỏ qua quan sát (skip-observation)
.read
- a_{i,N} :: Token cuối cùng của hành động thứ $i$.
- a_{i+1,0} :: Token đầu tiên của hành động kế tiếp. Ta nhảy thẳng tới đây, bỏ qua mọi token của $o_i$.
- \delta :: Sai số TD bắc cầu qua đoạn quan sát. Nó chỉ dùng dự báo ở những token do mô hình viết.
.whole Advantage chỉ dựa vào phần mô hình viết và dự báo tại đó. Token quan sát không nhận advantage, cũng không được dùng làm điểm tựa để bootstrap.
.intuition Thông tin của phản hồi không hề bị xóa. Khi critic tính $V(a_{i+1,0})$, toàn bộ quan sát vẫn nằm trong ngữ cảnh. Thứ ta tránh là lời đoán của critic ngay tại các token quan sát. Nếu những lời đoán ấy kém tin cậy, GAE chuẩn sẽ lan cái sai sang các token hành động, còn cách này thì không.
.origin Phương trình (4) và (5) của bài báo, với lập luận dựa trên thực nghiệm chứ không có định lý. Phụ lục A.1 thử coi mỗi lượt là một hành động và thấy kém hơn mức token, ở cùng 400 bước (AIME2025 / BeyondAIME): theo token $89{,}8$ / $66{,}8$; theo lượt, lấy giá trị token cuối $87{,}3$ / $62{,}8$; theo lượt, lấy giá trị trung bình $85{,}8$ / $60{,}5$.
[[/]]

:::slow Lời đoán sai ở giữa chui vào bằng đường nào?
Ba token: $a$ mô hình viết, $o$ môi trường trả về, rồi $a'$ mô hình viết. Critic đoán đúng $0{,}5$ ở $a$ và $a'$, nhưng đoán nhầm $0{,}9$ ở $o$. Không có thưởng, nên advantage của $a$ đáng ra bằng 0 (coi như sau $a'$ không còn bất ngờ nào).

GAE chuẩn có hai bất ngờ: $0{,}9-0{,}5=0{,}4$ rồi $0{,}5-0{,}9=-0{,}4$. Cộng lại là $0{,}4-0{,}4\lambda$. Với $\lambda=1$, cái sai tự triệt tiêu. Với $\lambda=0{,}95$ còn sót $0{,}02$. Nhảy thẳng từ $a$ sang $a'$ thì luôn được 0.
:::

SAO còn cho $\lambda$ thay đổi theo độ dài $l$: $\lambda_{\text{policy}}=1-\frac{1}{\alpha\,l}$ với $\alpha=1{,}5$, còn mục tiêu của critic dùng $\lambda_{\text{critic}}=1$. Bạn vừa gặp dạng này ở U12, nơi độ dài đếm bằng số quyết định; ở đây đếm bằng token. U14 sẽ cho thấy vì sao độ dài phải nằm ở mẫu số như vậy.

## U13.5 | Sao không lấy trung bình các phần thưởng gần đây cho rẻ?

Nuôi critic tốn kém. Có một cách rẻ hơn nhiều: nhớ vài chục hay vài trăm phần thưởng gần nhất rồi lấy trung bình làm mốc, $\hat{A}=r-\mathbb{E}[r_{\text{window}}]$. Khi mọi thứ đứng yên, cách này ổn. Rắc rối đến khi thế giới thay đổi.

Bài báo dựng một nhiệm vụ viết văn giả lập, trong đó gu của người chấm lần lượt đổi qua ba phong cách: cute, chuunibyou, classical. Phần thưởng là $r=r_{\text{quality}}\times r_{\text{style}}$, do một LLM chấm. Mỗi lần đổi gu, cửa sổ 128 phần thưởng gần nhất vẫn đầy điểm của gu cũ, nên baseline chậm một nhịp. Critic của SAO bám theo nhanh hơn và hội tụ ở mức cao hơn. Trong bandit, R5.7 đã chỉ ra đánh đổi này: nhớ hết quá khứ thì con số êm, nhưng khi máy đổi thì nó theo không kịp.

Ở thí nghiệm toán cũng vậy. Lấy trung bình 8 phần thưởng gần nhất của mỗi prompt làm baseline, kết quả chỉ đạt $79{,}8$ trên AIME2025 và $55{,}3$ trên BeyondAIME, trong khi SAO đạt $97{,}3$ và $74{,}8$.

[[19 anim]]
% scene=versions id=anim-u-sao-2
[[/]]

## U13.6 | Con số, và chúng được đo ở đâu

Đủ các mảnh rồi, giờ xem chúng cộng lại được gì. Các thí nghiệm dùng mô hình nền Qwen3-30B-A3B. Với toán có dùng Python, độ chính xác tăng dần từ SFT sang GRPO rồi SAO:

- **AIME2025:** $80{,}4$, $84{,}2$, $97{,}3$.
- **BeyondAIME:** $53{,}3$, $54{,}8$, $74{,}8$.
- **HMMT Nov 2025:** $75{,}2$, $76{,}0$, $88{,}3$.
- **IMOAnswerBench:** $53{,}3$, $55{,}8$, $74{,}0$.

Với SWE-Bench Verified, mô hình nền đạt $23{,}0$, GRPO có thêm DIS đạt $27{,}0$, SAO đạt $29{,}8$.

Nếu bạn muốn dựng lại, đây là cấu hình cho suy luận agent: batch 128 với mỗi nhóm một rollout, dài tối đa 128k token, learning rate `1e-6` cho policy và `5e-6` cho critic, warmup 10 bước, $\lambda_{\text{critic}}=1$. Các bản GRPO dùng 16 prompt, mỗi prompt 8 rollout, để cũng ra batch 128.

SAO không dừng ở thí nghiệm. Nó đã nằm trong pipeline RL cho agent của mô hình mở GLM-5.2 (750B-A40B).

Còn đây là những chỗ chính bài báo bảo bạn cẩn thận. Mọi thí nghiệm đều trên một mô hình nền, với suy luận agent, code và một nhiệm vụ viết giả lập. Kết luận có thể không đúng cho mô hình nhỏ, RLHF không có agent, hay môi trường có phần thưởng dày và rollout ngắn. SAO cũng đòi hai thứ phải có sẵn: một critic đã huấn luyện, và log-xác suất lúc sinh được giữ nguyên tới từng token. Phần học trực tuyến mới chỉ là mô phỏng có kiểm soát.

## U13.7 | Tra nhanh các thuật ngữ

Bài này có nhiều tên mới. Khi đọc bài báo hay mã nguồn mà vấp, hãy quay lại đây.

- **Asynchronous RL (RL bất đồng bộ):** sinh rollout và huấn luyện chạy song song, rollout nào tới thì mô hình học luôn.
- **Straggler:** rollout chậm nhất, bắt cả batch hoặc cả nhóm phải chờ.
- **Policy lag:** khoảng cách giữa phiên bản đã sinh dữ liệu và policy đang huấn luyện.
- **Behavior policy proxy:** thứ dùng thay cho policy đã sinh dữ liệu. Ở SAO, đó là log-xác suất ghi lại lúc sinh.
- **DIS (Direct Double-sided Importance Sampling):** tỉ lệ trực tiếp $\pi_\theta/\pi_{\text{rollout}}$, kèm mask loại token ra ngoài khoảng ở cả hai phía.
- **Single-rollout:** một rollout cho mỗi prompt, thay cho cả nhóm.
- **Frozen-attention critic:** critic có các module attention bị đóng băng, chỉ phần còn lại được tối ưu.
- **Skip-observation GAE:** GAE nhảy từ token cuối của hành động này sang token đầu của hành động sau.
- **Length-adaptive GAE:** $\lambda$ tùy độ dài $l$ để tín hiệu của phần thưởng cuối không bị nuốt mất (Bài U8.4, U14).
- **Running-mean baseline:** baseline là trung bình trượt của các phần thưởng gần đây.

## U13.8 | Đo thử ba cơ chế

Ba ý chính của bài đều kiểm tra được bằng vài dòng NumPy: nhảy qua quan sát, mask hai phía, và độ trễ của trung bình trượt.

[[25 code]]
.title Ba phép thử: nhảy qua quan sát, mask DIS, baseline đi chậm
.prompt Phần 1: dựng quỹ đạo 12 token gồm cả hành động lẫn quan sát, cài GAE chuẩn và GAE bỏ qua quan sát. Cho critic nhiễu $\sigma=0{,}3$ chỉ ở token quan sát, đo sai số advantage ở token hành động với $\lambda=0{,}95$, rồi xem hai cách có trùng nhau khi $\lambda=1$ không. Phần 2: với các tỉ lệ $r$ khác nhau, so token nào bị DIS loại và token nào bị clip của PPO chặn. Phần 3: cho xác suất được thưởng nhảy từ $0{,}2$ lên $0{,}8$ và đo xem trung bình trượt mất bao lâu để theo kịp, với nhiều cỡ cửa sổ.
.explain Phần 1: khi $\lambda=1$, hai cách cho cùng advantage, vì các dự báo ở giữa triệt tiêu hết. Khi $\lambda=0{,}95$, nhiễu ở token quan sát làm GAE chuẩn lệch $0{,}029$, còn cách bỏ qua lệch $0{,}000$ vì nó không hề đọc các dự báo đó. Phép thử chỉ cho thấy cơ chế, chưa nói rằng bỏ qua quan sát luôn tốt hơn. Phần 2: với cấu hình cho toán, DIS loại $r=0{,}1$ và $r=0{,}5$ (dưới $0{,}7$), loại cả $r=8$ (trên $6{,}0$). PPO chỉ chặn hướng có lợi, nên token $r=8$ có $A<0$ vẫn được truyền gradient. Phần 3: với cửa sổ 128, baseline thấp hơn giá trị thật trung bình $0{,}389$ trong 100 bước sau khi đổi. Để vượt $0{,}65$, cửa sổ 8, 32 và 128 cần lần lượt 8, 26 và 101 bước. Cửa sổ càng dài thì càng mượt, và càng chậm nhận ra thế giới đã đổi.
[[/]]

[[26 summary]]
.items
- Bất đồng bộ giúp hết phải chờ straggler nhưng sinh ra policy lag. GRPO theo nhóm làm độ trễ nặng thêm, và không dùng được khi môi trường chỉ cho một rollout mỗi prompt.
- DIS so thẳng với log-xác suất lúc sinh và che token lệch quá xa ở cả hai phía. Khác với clip của PPO, nó loại cả token đi ngược hướng có lợi, đổi lại không phải lưu lịch sử mô hình.
- Một rollout mỗi prompt cần critic giỏi: cập nhật critic 2 lần cho mỗi bước policy, đóng băng attention của critic, và huấn luyện trước với nhiều dữ liệu. Bỏ một trong hai thiết kế đầu thì điểm giảm; bài báo không có số đo riêng cho thiết kế thứ ba.
- GAE bỏ qua quan sát không dùng lời đoán của critic ở token do môi trường viết. Trong bài báo, tính theo token tốt hơn tính theo lượt.
- Kết quả mạnh, nhưng trên một mô hình nền Qwen3-30B-A3B với critic đã huấn luyện. Phần học trực tuyến chỉ là mô phỏng.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Vì sao GRPO theo nhóm khó đi cùng RL bất đồng bộ?
A) Vì GRPO bắt buộc mọi câu trong nhóm dài bằng nhau
*B) Vì phải chờ câu chậm nhất của nhóm, làm các câu xong sớm cũ dần
C) Vì GRPO cần một critic đã huấn luyện trước
D) Vì GRPO không tính advantage nên không sửa được độ lệch
E: Chờ nhóm vừa phí máy, vừa tạo thêm policy lag. Ngoài ra nhiều môi trường trực tuyến chỉ cho một rollout mỗi prompt, khi đó không lập được nhóm.

Q: Một token có $r=8$ và advantage âm. DIS (cấu hình cho toán) và clip của PPO xử lý nó thế nào?
A) Cả hai đều giữ gradient
*B) DIS loại nó, PPO vẫn cho gradient đi qua
C) DIS giữ nó, PPO chặn lại
D) Cả hai đều loại
E: PPO chỉ chặn token đã đi xa theo hướng có lợi, mà token này đi ngược hướng nên vẫn được kéo về. DIS thấy $r$ vượt $6{,}0$ là loại, không xét dấu của advantage.

Q: GAE bỏ qua quan sát thật ra bỏ qua cái gì?
A) Nội dung phản hồi của môi trường, để critic khỏi bị nhiễu
*B) Dự báo của critic tại các token quan sát
C) Phần thưởng ở cuối quỹ đạo
D) Mọi token nằm sau lượt đầu tiên
E: Nội dung phản hồi vẫn nằm trong ngữ cảnh khi critic đoán tại token đầu của hành động kế tiếp. Chỉ những lời đoán ngay trên token do môi trường viết là không được dùng.

Q: Phần thưởng đột ngột đổi phân phối. Vì sao baseline trung bình trượt phản ứng chậm?
A) Vì nó phải chờ critic cập nhật xong
*B) Vì cửa sổ còn chứa nhiều phần thưởng của phân phối cũ
C) Vì trung bình của nhiều số luôn tiến về 0
D) Vì nó chỉ được tính lại sau mỗi epoch
E: Phải tới khi phần thưởng mới đẩy hết số cũ ra, baseline mới đúng trở lại. Trong bài tập, cửa sổ 8, 32 và 128 cần 8, 26 và 101 bước để vượt $0{,}65$.
[[/]]
