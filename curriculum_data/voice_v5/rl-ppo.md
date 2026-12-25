@lesson rl-ppo | R4 | Baseline, Importance Sampling & PPO
@sig meaning.h3.mathdeep.key.anim.conceptlab.h3.p.mathdeep.warn.warn.h3.mathdeep.key.code.viz.h3.mathdeep.anim.h3.p.ul.key.code.h3.ol.p.h3.ul.reflist.h3.p.p.h3.p.p.p.h3.p.reflist.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Từ REINFORCE đến PPO: bớt nhiễu, dùng lại mẫu, đi bước vừa phải
@short
PPO: đi bước có phanh
@lede
REINFORCE đúng về lý thuyết nhưng nhiễu, tốn mẫu và dễ trượt chân. PPO sửa ba chỗ đó bằng ba ý ngắn gọn: so với một mốc, dùng lại mẫu cũ có hiệu chỉnh, và thôi thưởng khi đã đi đủ xa. Khi học GRPO ở chương sau, bạn sẽ gặp lại cả ba.
@studio
- Một bạn nói: "PPO lấy giá trị nhỏ hơn nên nó là cận dưới, vậy điểm thật chắc chắn không giảm." Bạn sẽ chỉ ra chỗ nhảy cóc trong câu này thế nào?
- Không nhìn bài, tự lập bảng bốn trường hợp của phép cắt. Sau đó dựng một ví dụ mà KL trung bình rất nhỏ nhưng ở một trạng thái hiếm policy đã đổi hẳn.
- Lần huấn luyện của bạn có loss đẹp nhưng điểm trên tập giữ riêng đi xuống. Bạn sẽ xem những log nào, theo thứ tự nào, để biết policy đã trôi đi đâu?
@body

[[0 meaning]]
.why PPO là phương pháp tối ưu policy trong các công thức huấn luyện RLHF nổi tiếng như InstructGPT, và một số biến thể GRPO dùng lại phép cắt của nó. Hiểu phép cắt làm được gì và không làm được gì, bạn sẽ đọc log và mã nguồn chắc tay hơn nhiều. OPD và MOPD có mục tiêu riêng, nên đừng mặc định chúng cũng dùng loss này.
.learn
- Hiểu vùng tin cậy là gì và con đường đi từ TRPO tới PPO.
- Tự lập bảng bốn trường hợp của phép cắt và chỉ ra khi nào gradient bằng 0.
- Kể được bốn vai trò trong một vòng PPO cho LLM: actor, reference, reward, critic.
- Biết những chi tiết cài đặt hay quyết định PPO chạy ổn hay không.
- Phân biệt "mục tiêu thay thế tăng" với "điểm thật tăng".
.pre R2 (advantage, GAE); R3 (policy gradient, vùng tin cậy); F1.6 (importance sampling).
.next Chương 2 (GRPO giữ phép cắt, bỏ critic); VR5 (DAPO nâng trần cắt); U2 (GSPO tính tỉ số cho cả câu, CISPO cắt mà vẫn giữ gradient); U3 (TIS) và chương 5 (IcePop), khi tỉ số lệch vì máy sinh mẫu.
[[/]]

Bài R3 kết thúc với một thuật toán chạy được và hai lời than phiền: gradient quá nhiễu, và một bước quá dài có thể làm hỏng luôn dữ liệu về sau. Còn một phiền toái nữa là mỗi mẫu chỉ dùng được một lần rồi bỏ. Ta sẽ gỡ từng cái.

## R4.1 | Trừ đi một mốc cho bớt nhiễu

Nhớ lại ví dụ ở R3: mọi câu trả lời đều được từ 90 tới 100 điểm. Thay vì đẩy tất cả lên, ta hỏi mỗi câu hơn hay kém mức thường thấy, rồi đẩy theo phần chênh ấy. Câu 100 được đẩy lên, câu 90 bị kéo xuống. Mức thường thấy đó gọi là baseline, cùng phép trừ bạn đã làm ở F3.3. Điều mới là chọn mốc nào: ta lấy $V(s)$, và phần chênh thành một ước lượng của advantage ở R2.

[[2 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta J \;=\; \mathbb{E}\big[\,(R - b)\,\nabla_\theta \log \pi_\theta\,\big], \qquad \text{chọn } b = V(s)\ \Rightarrow\ \text{dùng } A = R - V
.name Policy gradient có baseline
.read
- b :: Baseline, một mốc không phụ thuộc hành động. Thường lấy $b=V(s)$.
- R - b :: Phần vượt mốc. Khi $R$ là reward-to-go và $b=V^\pi(s)$, đây là *một mẫu ước lượng* của advantage. Advantage thật là $Q^\pi(s,a)-V^\pi(s)$.
.whole Thay return $R$ bằng phần **vượt mốc** $R-b$. Với $b=V(s)$, trung bình của phần vượt mốc tại một cặp $(s,a)$ đúng bằng advantage.
.intuition Trừ mốc có thể làm lực đẩy của một mẫu đổi dấu, nhưng trung bình của gradient vẫn nguyên. Mốc chọn khéo thường làm gradient bớt nhiễu, mốc chọn dở thì có thể làm nhiễu thêm.
.origin Lý do là trung bình của $\nabla\log\pi$ theo hành động bằng 0, nên nhân nó với một hằng số vẫn ra 0. Lập luận này cần mốc không phụ thuộc vào hành động đang xét. Nếu mốc được tính từ chính các mẫu ấy, hoặc còn cắt, chuẩn hóa hay chia theo độ dài, bạn phải xét lại. PG2, PG3 và PG5 có phản ví dụ.
[[/]]

:::key Ghép với bài R2
Trong thực tế $V(s)$ do một critic đoán. Mốc đoán chưa chuẩn vẫn không làm lệch gradient, miễn là nó không phụ thuộc hành động. Nhưng nếu dùng critic để thay luôn cho phần thưởng chưa thấy, như GAE với $\lambda<1$, critic sai sẽ làm advantage lệch theo.
:::

[[4 anim]]
% scene=ppoclip id=anim-rl-ppo-1
.lens Nhìn trục ngang, tỉ số xác suất mới trên cũ. Nó vừa giúp dùng lại mẫu cũ, vừa là thứ mà PPO canh chừng.
[[/]]

[[5 conceptlab]]
% model=ppo id=rl-ppo-lab-1
.lens Chọn dấu của advantage rồi kéo tỉ số qua hai biên cắt. Trước mỗi lần kéo, đoán xem phép lấy nhỏ hơn sẽ chọn số nào.
[[/]]

## R4.2 | Dùng lại mẫu cũ bằng importance sampling

Cho một LLM viết ra hàng nghìn lời giải tốn nhiều thời gian hơn hẳn một bước cập nhật. Thật tiếc nếu mỗi mẻ chỉ dùng một lần. Nhưng ngay sau bước đầu tiên, policy đã khác, và mẻ mẫu trở thành "lời của người cũ". Muốn dùng tiếp, ta cân lại từng mẫu theo **tỉ số xác suất**: hành động nào policy mới thích hơn thì được tính nặng hơn. Ở F1.6 bạn đã làm việc này với hai câu trả lời: câu $A$ được policy mới chọn 80% thay vì 50%, nên mỗi mẫu $A$ nhân $1{,}6$.

[[8 mathdeep]]
% công thức (giữ nguyên): r_t(\theta) = \frac{\pi_\theta(a_t\mid s_t)}{\pi_{\theta_{\text{old}}}(a_t\mid s_t)}, \qquad J^{\text{IS}}(\theta) = \mathbb{E}\big[\,r_t(\theta)\,A_t\,\big]
.name Mục tiêu thay thế với tỉ số xác suất
.read
- \pi_{\theta_{\text{old}}} :: Policy *đã sinh ra* mẻ mẫu, được đóng băng.
- r_t(\theta) :: Tỉ số mới trên cũ của cùng một hành động tại cùng một trạng thái. Bằng 1 nghĩa là xác suất của riêng hành động này chưa đổi.
- A_t :: Advantage của hành động đó.
.whole Giữ nguyên các trạng thái trong mẻ cũ, chỉ cân lại hành động, ta được một mục tiêu thay thế (surrogate) để tối ưu nhiều bước liền.
.intuition Nếu policy mới thích một hành động gấp đôi policy cũ ($r=2$), mẫu đó được tính như hai mẫu.
.origin Đây là importance sampling của F1.6, áp cho hành động. Nó cần policy cũ có thể chọn những hành động mà policy mới chọn. PG1 chứng minh rằng ngay tại điểm $\theta=\theta_{\text{old}}$, mục tiêu thay thế có cùng gradient với mục tiêu thật.
[[/]]

:::warn Tỉ số này chỉ sửa hành động, chưa sửa trạng thái
Khi policy chọn khác đi, nó cũng dẫn tới những trạng thái khác. Mẻ mẫu cũ thì vẫn là các trạng thái cũ. Vì vậy $J^{\text{IS}}$ chỉ đáng tin khi hai policy còn gần nhau. Muốn ước lượng đúng return của một policy ở xa, phải nhân tỉ số dọc theo cả lịch sử, như R14 sẽ làm.
:::

:::warn Tỉ số có thể nổ tung
Khi policy mới trôi xa, $r_t$ của vài mẫu vọt lên rất lớn. Lúc đó cả batch gần như chỉ nghe theo một mẫu. Ta cần giữ policy mới trong một **vùng tin cậy** quanh policy cũ.
:::

## R4.3 | Phép cắt của PPO: đi đủ xa thì thôi thưởng

Làm sao giữ policy ở gần mà không phải giải một bài toán tối ưu phức tạp? PPO chọn cách rất thẳng: khi một hành động tốt đã được tăng xác suất tới mức quy định, đừng cho thêm điểm nữa.

[[12 mathdeep]]
% công thức (giữ nguyên): L^{\text{PPO}}(\theta) = \mathbb{E}\Big[\,\min\!\big(\,r_t(\theta)\,A_t,\;\; \text{clip}(r_t(\theta),\,1-\varepsilon,\,1+\varepsilon)\,A_t\,\big)\Big]
.name Mục tiêu có cắt của PPO
.read
- r_t(\theta)\,A_t :: Mục tiêu thay thế ở mục trước, thứ ta muốn tăng.
- \text{clip}(r_t,1-\varepsilon,1+\varepsilon) :: Kéo tỉ số về trong khoảng $[1-\varepsilon,\,1+\varepsilon]$, ví dụ $\varepsilon=0{,}2$.
- \min(\cdot,\cdot) :: Lấy số nhỏ hơn giữa bản thường và bản đã cắt.
.whole Khi tỉ số đã đi quá biên *theo hướng có lợi*, mục tiêu nằm ngang và lực đẩy trực tiếp biến mất.
.intuition Với $A>0$, tăng tỉ số quá $1+\varepsilon$ không được thêm điểm. Với $A<0$, giảm quá $1-\varepsilon$ cũng vậy. Phép cắt giống như nhấc chân khỏi ga; nó không đạp phanh giữ xe lại, nên tỉ số thật vẫn có thể trôi qua biên.
.origin Schulman và cộng sự (2017) đề xuất PPO để chỉ cần gradient bậc nhất mà vẫn cập nhật được nhiều minibatch trên một mẻ mẫu. Nó mượn tinh thần vùng tin cậy của TRPO nhưng không giải ràng buộc KL.
[[/]]

:::slow Đã cắt rồi, còn cần $\min$ làm gì?
Lấy $A=+1$, $\varepsilon=0{,}2$. Một hành động tốt lỡ bị giảm xác suất, tỉ số còn $0{,}7$. Nếu chỉ dùng bản đã cắt, mục tiêu là $0{,}8$ và nằm ngang: kéo tỉ số từ $0{,}7$ lên $0{,}75$ cũng chẳng thêm điểm, nên không có lực nào cứu hành động ấy. Phép $\min$ chọn $0{,}7$ thay cho $0{,}8$. Số này nhỏ hơn, nhưng nó tăng theo tỉ số, và lực kéo lên trở lại.
:::

:::key Cầu nối sang GRPO
Một số công thức huấn luyện GRPO giữ nguyên phép cắt này và chỉ thay advantage của critic bằng điểm so với nhóm. Chúng còn có thể khác nhau ở chỗ đặt KL, mặt nạ, cách lấy trung bình và cách lấy mẫu; VR4 sẽ so từng điểm. OPD thì dựa vào phản hồi của teacher, với mục tiêu riêng.
:::

[[14 code]]
.title Viết loss có cắt của PPO
.prompt Bạn có log-xác suất mới và cũ của các token đã chọn, cùng advantage của chúng. Viết hàm trả về âm trung bình của mục tiêu có cắt. Trước khi chạy, xác định xem token nào trong ba token mẫu có tỉ số lớn hơn 1.
.explain Tỉ số được tính bằng cách trừ hai log rồi lấy $\exp$, nhờ vậy không phải chia hai số rất nhỏ (dù chênh lệch log quá lớn vẫn có thể gây tràn). Log cũ và advantage đều `detach`, vì chúng là dữ liệu chứ không phải thứ cần học.

Đây mới là một mảnh của PPO. Một bản huấn luyện thật còn cần mặt nạ padding, loss cho critic và có thể có KL. Thay mỗi tensor advantage thì chưa đủ để biến nó thành GRPO.
[[/]]

[[15 viz]]
% id=clip
[[/]]

## R4.4 | TRPO: người anh cẩn thận hơn

Phép cắt trông hơi tùy tiện. Để thấy nó đến từ đâu, ta nhìn phương pháp có trước nó hai năm. TRPO phát biểu ý định một cách rõ ràng: tăng mục tiêu thay thế, với điều kiện KL trung bình giữa policy cũ và mới không vượt quá $\delta$.

[[17 mathdeep]]
% công thức (giữ nguyên): \max_\theta\;\mathbb{E}_t\!\left[\dfrac{\pi_\theta(a_t\mid s_t)}{\pi_{\text{old}}(a_t\mid s_t)}\hat{A}_t\right]\quad\text{sao cho}\quad\mathbb{E}_t\big[D_{KL}\big(\pi_{\text{old}}(\cdot\mid s_t)\,\Vert\,\pi_\theta(\cdot\mid s_t)\big)\big]\le\delta
.name TRPO: tối đa mục tiêu thay thế trong một vùng tin cậy
.read
- \pi_\theta/\pi_{\text{old}} :: Tỉ số xác suất, giúp dùng mẫu của policy cũ cho policy mới (bài F1.6).
- \le\delta :: Điều kiện: phân phối hành động không được đổi quá $\delta$, đo bằng KL. Đây là ý tưởng natural gradient ở R3.7.
.whole Đi theo hướng làm mục tiêu tăng nhanh nhất, nhưng chỉ trong vùng mà mục tiêu ấy còn đáng tin.
.intuition Mục tiêu thay thế giống tấm bản đồ vẽ quanh nhà bạn. Đi trong xóm thì chuẩn, đi sang tỉnh khác thì bản đồ không còn nói đúng địa hình nữa.
.origin TRPO (Schulman và cộng sự, 2015) có lý thuyết đi kèm, nhưng lý thuyết dùng KL lớn nhất trên mọi trạng thái, còn bản chạy thật dùng KL trung bình trên mẫu và tối ưu gần đúng. Nó cần thông tin bậc hai nên khá phức tạp. PPO thay ràng buộc bằng phép cắt, chỉ cần gradient bậc nhất, và được dùng rất rộng rãi.
[[/]]

TRPO đặt *trần* cho KL. RLHF ở HF3 lại thu *phí*: cứ mỗi đơn vị KL thì trừ đi $\beta$ điểm. R17 sẽ đặt hai lối này cạnh nhau. Bạn cũng nên để ý chúng đo KL tới hai nơi khác nhau: TRPO đo tới policy vừa sinh mẫu, nơi này dời theo từng vòng, còn HF3 đo tới một mô hình tham chiếu thường đứng yên.

[[18 anim]]
% scene=importance id=anim-rl-ppo-2
[[/]]

## R4.5 | Bốn trường hợp, và một chỗ rất hay nhầm

Hỏi một người vừa học PPO: "Tỉ số ra ngoài khoảng $[0{,}8;\ 1{,}2]$ thì gradient bằng 0, đúng không?" Phần lớn sẽ gật đầu. Ta xét kỹ mục tiêu của một token, $\min\big(rA,\;\operatorname{clip}(r,1-\varepsilon,1+\varepsilon)A\big)$, với $\varepsilon=0{,}2$:

- $A>0$, $r<1{,}2$: còn gradient, tiếp tục tăng xác suất của hành động tốt.
- $A>0$, $r>1{,}2$: gradient bằng 0, vì đã tăng đủ trong vòng này.
- $A<0$, $r>0{,}8$: còn gradient, tiếp tục giảm xác suất của hành động dở.
- $A<0$, $r<0{,}8$: gradient bằng 0, vì đã giảm đủ.

:::key Phép cắt chỉ chặn một chiều
Nhìn dòng thứ ba: nếu $A<0$ mà $r=1{,}3$, tỉ số đã ra ngoài khoảng nhưng gradient vẫn đầy đủ. Policy vừa lỡ *tăng* xác suất của một hành động dở, nên nó phải được kéo về. Phép $\min$ chỉ lấy đi động lực đi xa thêm theo hướng có lợi.

Với LLM, điều này có một hệ quả. Token tốt nào đã vượt $1+\varepsilon$ thì không còn được đẩy trực tiếp trong vòng đó, dù tỉ số của nó vẫn có thể trôi tiếp do các token khác dùng chung tham số. DAPO (bài VR5) nâng riêng trần trên $\varepsilon_{\text{high}}$ để những token rẽ hướng hiếm gặp có chỗ lớn lên. CISPO (bài U2) thì giữ lại gradient thay vì bỏ hẳn.
:::

[[23 code]]
.title Lập bảng gradient của phép cắt
.prompt Với $A=\pm1$ và $r$ bằng 0,7; 1,0; 1,3, hãy tính giá trị mục tiêu và đạo hàm theo $r$ bằng sai phân hữu hạn. Đoán trước: trong sáu ô, mấy ô có gradient bằng 0?
.explain Đúng hai ô: $A=+1$ với $r=1{,}3$ (đã tăng quá trần) và $A=-1$ với $r=0{,}7$ (đã giảm quá sàn). Hãy dừng lại ở ô $A=-1$, $r=1{,}3$. Mục tiêu là $-1{,}3$ chứ không phải $-1{,}2$, và đạo hàm vẫn là $-1$, vì policy đang đi sai hướng nên phải kéo về.
[[/]]

## R4.6 | Một vòng PPO cho LLM cần những ai?

Trong bài tập, ta có sẵn advantage. Trong RLHF thật, phải có nhiều vai phối hợp mới tạo ra được nó:

1. Policy, còn gọi là *actor*: mô hình đang được huấn luyện, viết câu trả lời.
2. Reference: bản SFT đóng băng, dùng để tính phần phạt KL khi policy trôi xa.
3. Reward model: đọc câu trả lời hoàn chỉnh và chấm điểm (bài B6).
4. Value model, tức *critic*: đoán giá trị tại từng token để tính advantage bằng GAE (bài R2).

Bốn vai không nhất thiết là bốn mạng riêng; bạn có thể dùng chung thân mạng hoặc lưu sẵn kết quả.

Một vòng thường diễn ra thế này. Actor viết câu trả lời. Mỗi token nhận phần thưởng $-\beta\log(\pi_{\text{old}}/\pi_{\text{ref}})$, tức phần phí KL của riêng token đó, và token cuối cộng thêm điểm của reward model. Từ đó tính advantage, đóng băng nó, rồi cập nhật actor và critic qua nhiều minibatch.

GRPO bỏ vai critic. Phần KL thì có công thức đặt trong phần thưởng, có công thức đặt trong loss; hãy kiểm tra để không tính hai lần. HF4 làm trọn một batch với đủ con số.

## R4.7 | Những chi tiết nhỏ hay làm hỏng việc lớn

Hai nhóm cùng nói "chúng tôi chạy PPO" mà kết quả khác hẳn nhau. Thường thì khác biệt nằm trong mấy dòng ít được nhắc tới:

- Tính tỉ số bằng log: $r=\exp(\log\pi_\theta-\log\pi_{\text{old}})$ ổn định hơn chia hai xác suất rất nhỏ.
- Chuẩn hóa advantage theo batch, tức trừ trung bình rồi chia độ lệch chuẩn. Bài U1 cho thấy làm theo từng câu hỏi lại sinh ra thiên lệch.
- Cắt gradient và cắt value: một số công thức huấn luyện dùng để hãm các bước đột ngột. Hãy ghi lại cấu hình và đo tác động, vì chúng không đảm bảo mọi lần chạy đều ổn.
- Theo dõi đúng thứ: KL xấp xỉ theo chiều nào và tính trên mẫu nào, tỉ lệ token nằm ngoài khoảng, tỉ lệ token đang có gradient bằng 0, độ lớn gradient, độ cũ của dữ liệu. Khi KL vọt lên, learning rate chỉ là một trong nhiều nghi phạm. PG2 và PG4 có định nghĩa cụ thể.
- Số epoch trên một mẻ: dùng lại càng nhiều, dữ liệu càng xa policy hiện tại. Phép cắt giảm động lực đi xa nhưng không làm dữ liệu cũ trở nên mới. Khi sinh mẫu và huấn luyện chạy song song, khoảng cách này còn lớn hơn (bài U3 và U6).

[[29 reflist]]
[[/]]

## R4.8 | Tự làm bốn ô trên giấy

Đọc bảng của người khác thì dễ quên, nên bạn lấy giấy ra điền số. Vẫn $\varepsilon=0{,}2$:

- $A=+1$, tỉ số $1{,}3$: so $1{,}3$ với $1{,}2$, chọn $1{,}2$. Phẳng.
- $A=+1$, tỉ số $0{,}7$: so $0{,}7$ với $0{,}8$, chọn $0{,}7$. Còn gradient.
- $A=-1$, tỉ số $1{,}3$: so $-1{,}3$ với $-1{,}2$, chọn $-1{,}3$. Còn gradient, kéo hành động dở xuống.
- $A=-1$, tỉ số $0{,}7$: so $-0{,}7$ với $-0{,}8$, chọn $-0{,}8$. Phẳng.

"Phẳng" ở đây là nói về mục tiêu của riêng token đó. Không có bước nào ép xác suất quay lại trong khoảng. Các token dùng chung tham số, nên gradient từ token khác, hay quán tính của optimizer, vẫn có thể làm tỉ số ở ô phẳng thay đổi.

Lab đi kèm tách hai cách nhìn. Phần bảng coi log của tỉ số là một biến tự do để vẽ đạo hàm. Phần batch thì tính xác suất từ logit của hai hành động, đúng như mô hình thật. Đừng ngạc nhiên khi thấy log của tỉ số dương: tỉ số lớn hơn 1 là chuyện bình thường, còn log của một xác suất thì không bao giờ dương.

:::far Hai phép cắt cùng tên, hai công việc
V-trace ở [R22](lesson:rl-offpolicy) cũng cắt tỉ số, nhưng cắt mọi tỉ số vượt trần, chẳng cần biết hành động tốt hay dở. Mẫu bị cắt vẫn dạy mô hình, chỉ là không được nặng quá. PPO nhìn dấu của $A$ trước, và mẫu nào đi đủ xa theo hướng có lợi thì thôi dạy hẳn. CISPO ở [U2](lesson:u-gspo) đi theo lối thứ nhất. Gặp chữ "clip" trong một bài báo, bạn thử hỏi: cắt để bớt nhiễu, hay cắt để dừng bước?
:::

## R4.9 | Một batch nhỏ, tính tới con số cuối cùng

Giờ ghép tất cả vào một batch đủ nhỏ để tính tay. Hai câu trả lời cho cùng một prompt nhận điểm 1 và 0. Trung bình là $0{,}5$, độ lệch chuẩn (chia cho số mẫu) cũng là $0{,}5$, nên advantage theo nhóm là $+1$ và $-1$. Mỗi câu có hai token thật với tỉ số $1{,}3$ và $0{,}7$; vị trí thứ ba là padding.

Dùng bốn ô ở mục trước. Câu tốt cho $1{,}2$ và $0{,}7$, trung bình $0{,}95$. Câu dở cho $-1{,}3$ và $-0{,}8$, trung bình $-1{,}05$. Trung bình hai câu là $-0{,}05$, đổi dấu thành loss $+0{,}05$ khi không có phần KL ($\beta=0$). Con số này chỉ để kiểm tra code của bạn, nó không nói gì về chất lượng thuật toán.

Tiếp theo, hãy điền một số thật lớn nhưng hữu hạn vào ô padding. Nếu mặt nạ đúng, loss và gradient không đổi một chút nào. Nếu ô padding đã là `NaN` hay `Inf` thì khác: nhân với 0 vẫn ra `NaN`, nên phải xử lý padding trước các phép tính có thể tràn.

Còn một lựa chọn cần ghi rõ. Lấy trung bình trong từng câu rồi trung bình các câu, hay gộp mọi token lại rồi chia một lần? Khi các câu dài bằng nhau thì như nhau. Khi dài ngắn khác nhau, cách thứ hai để câu dài có tiếng nói lớn hơn. Độ dài lại thay đổi theo từng batch, nên bạn không thể coi khác biệt này là một hằng số rồi bù bằng learning rate. Và đừng quên quyết định xử lý thế nào khi câu trả lời rỗng, để khỏi chia cho 0. Xong phần này, mở [bài thực hành ở chương 2](lesson:grpo) và tự viết loss từ mô tả trước khi xem lời giải.

## R4.10 | Xem video của Nathan Lambert

Bài giảng này đi vào phần cài đặt, rất hợp để xem sau khi bạn đã tự tính batch ở trên.

[[39 reflist]]
[[/]]

**Để ý khi xem:** từ công thức PPO tới từng dòng của loss. **Câu hỏi:** sau một lần cập nhật, phép cắt có đảm bảo KL nằm dưới một mức nào đó không?

Có vài lối đi tiếp, tùy bạn đang vướng chỗ nào. Muốn theo dõi phần thưởng, GAE và mục tiêu của critic trên cùng một batch LLM, mở [HF4](lesson:hf-ppo). Hay lẫn giữa KL tới mô hình tham chiếu và KL tới policy sinh mẫu, mở [HF3](lesson:hf-objective).

Muốn hiểu vì sao mục tiêu thay thế chỉ khớp ở bậc nhất, đọc [PG1](lesson:pg-surrogate). [PG2](lesson:pg-clipping) có các phản ví dụ về vùng phẳng và baseline. [PG4](lesson:pg-kl-gradients) và [PG5](lesson:pg-weighting) lo phần gradient của KL và cách lấy trung bình.

## R4.11 | Đừng thay "policy cũ" giữa chừng

Đây là một lỗi rất dễ mắc vì tên biến. Lúc sinh mẫu, policy gán xác suất $0{,}4$ cho hành động đã chọn. Ở bước optimizer đầu tiên, actor còn nguyên nên tỉ số bằng 1. Sau bước đó, actor gán $0{,}52$, tỉ số thành $0{,}52/0{,}4=1{,}30$. Với advantage $+1$ và $\varepsilon=0{,}2$, token này đã ở vùng phẳng.

Bây giờ có người "làm mới" policy cũ, lấy $0{,}52$ làm mẫu số. Tỉ số quay về 1 và mọi thứ trông rất đẹp. Nhưng mẻ mẫu vẫn do policy $0{,}4$ sinh ra. Dấu vết của độ trôi đã bị xóa, và phép cắt không còn biết mình đã đi bao xa. Mẫu số phải luôn là xác suất tại lúc sinh mẫu. Muốn làm mới nó, hãy sinh mẻ mới.

Cũng đừng lẫn hai việc: cộng dồn gradient qua nhiều microbatch thì actor đứng yên, còn hai bước optimizer thật thì bước sau tính gradient tại một điểm khác. Khi ghi log, hãy tách số lần sinh mẫu, số bước optimizer và số lần dùng lại. [GR3](lesson:gr-update-audit) có thêm một bảng giúp phân biệt độ trôi do optimizer với sai lệch do engine sinh mẫu tính xác suất hơi khác.

## R4.12 | "Cận dưới" của cái gì?

Bạn sẽ gặp câu "mục tiêu của PPO là một cận dưới bi quan". Câu ấy đúng, miễn hiểu là cận dưới của cái gì. Với cùng $A$ và $r$, phép lấy số nhỏ hơn cho $\min(rA,\operatorname{clip}(r)A)\le rA$. Tức là nó nằm dưới *mục tiêu thay thế chưa cắt*, trên cùng batch đó. Nó không nói gì về điểm thật của policy khi đem dùng. Giữa hai thứ còn ba khoảng hở: policy mới gặp những trạng thái khác, advantage chỉ là ước lượng, và optimizer không tìm được đúng cực đại.

KL trung bình cũng có điểm mù. Giả sử 999 trạng thái không đổi gì, một trạng thái hiếm đổi hoàn toàn. Trung bình vẫn rất nhỏ, còn ở trạng thái kia mô hình đã thành người khác. Vì vậy một dòng log ghi "KL bằng 0,01" là chưa đủ. Hãy hỏi thêm: theo chiều nào, tính trên trạng thái nào, chia cho cái gì, và so với policy sinh mẫu hay với mô hình tham chiếu?

Tỉ lệ token bị cắt cao cũng vậy, nó là triệu chứng. Nguyên nhân có thể là bước quá dài, log-xác suất cũ bị tính lệch, một phép biến đổi logit áp nhầm chỗ, hay dữ liệu đã cũ. Bạn cần thêm số đo mới kết luận được.

## R4.13 | Vậy khi nào được nói "policy đã tốt lên"?

Khi bạn đo điểm thật, bằng đúng cách chấm của nhiệm vụ, trên những prompt chưa dùng để huấn luyện. Trong lúc các token đã lấy mẫu nằm yên ở vùng phẳng, policy vẫn có thể thay đổi ở những chỗ không ai lấy mẫu, vì tham số dùng chung. Đường cong của mục tiêu có cắt không thấy được chuyện đó.

Tỉ số, KL và tỉ lệ bị cắt vẫn rất có ích, chỉ là chúng trả lời câu khác: bước cập nhật diễn ra thế nào. Hãy dùng chúng để chẩn đoán, và dùng điểm thật để kết luận. [PG1](lesson:pg-surrogate), [PG2](lesson:pg-clipping) và R14 sẽ giúp bạn hiểu rõ khoảng cách giữa hai loại số này.

[[50 summary]]
.items
- PPO và TRPO cùng muốn giữ policy mới gần policy cũ. TRPO đặt ràng buộc KL, PPO-Clip chỉ thôi thưởng khi đi quá xa, nên không đảm bảo KL nhỏ hay điểm thật tăng.
- Mục tiêu của một token phẳng khi $A>0$, $r>1+\varepsilon$ hoặc $A<0$, $r<1-\varepsilon$. Ở vùng chưa phẳng, đạo hàm theo log của tỉ số là $rA$.
- Phép $\min$ cho một cận dưới của mục tiêu chưa cắt trên cùng batch. Đó chưa phải cận dưới của điểm thật.
- RLHF kiểu actor–critic có bốn vai: actor, reference, reward, critic. Tốn bao nhiêu bộ nhớ là do cách chia sẻ và lưu tạm.
- Tính tỉ số bằng log, chuẩn hóa advantage, theo dõi KL và độ cũ của dữ liệu là những chi tiết nên làm đúng từ đầu.
- KL trung bình nhỏ vẫn có thể giấu một thay đổi lớn ở trạng thái hiếm.
[[/]]

[[51 quiz]]
.qs
Q: $A<0$ và tỉ số $r=1{,}3$, với $\varepsilon=0{,}2$. Gradient của mục tiêu có cắt thế nào?
A) Bằng 0, vì tỉ số đã ra ngoài khoảng cắt
*B) Vẫn đầy đủ, kéo xác suất của hành động xuống
C) Vẫn đầy đủ, đẩy xác suất của hành động lên thêm
D) Bị thu nhỏ, vì tỉ số được kéo về $1{,}2$ trước khi nhân
>A) Ra ngoài khoảng chưa đủ để gradient tắt. Phép $\min$ so $-1{,}3$ với $-1{,}2$ (khi $A=-1$) và chọn $-1{,}3$, tức bản chưa cắt.
>C) Gradient đúng là còn, nhưng dấu của $A$ quyết định hướng. $A<0$ nghĩa là hành động dở, nên xác suất phải giảm.
>D) Bản đã cắt có mặt trong phép so, nhưng $\min$ không chọn nó. Bản được chọn là bản nguyên, nên gradient không bị thu nhỏ.
E: Phép $\min$ so $-1{,}3|A|$ với $-1{,}2|A|$ và chọn số nhỏ hơn, tức bản chưa cắt. Policy vừa lỡ tăng xác suất một hành động dở, nên phải được kéo về. Ra ngoài khoảng chỉ làm gradient bằng 0 khi đi theo hướng có lợi.
S: R4.5

Q: Một bạn nói: "RLHF kiểu actor–critic có bốn vai, nên phải nạp đủ bốn mạng riêng." Nhận xét nào đúng?
A) Bạn ấy đúng, vì vai nào cũng cần tham số và gradient riêng
*B) Chưa đúng, vì các vai có thể chung mạng hoặc lưu sẵn kết quả
C) Chưa đúng, vì reference chính là actor đang được huấn luyện
D) Chưa đúng, vì critic đã chấm luôn điểm thưởng của cả câu
>A) Reference và reward model đều đóng băng, chúng không cần gradient. Còn critic có khi chỉ là một đầu ra gắn thêm vào thân của actor.
>C) Actor thay đổi từng bước, còn reference là bản SFT đứng yên. Nếu là một thì phạt KL luôn bằng 0.
>D) Critic đoán xem từ token này trở đi được trung bình bao nhiêu. Điểm của câu đã viết xong là việc của reward model.
E: Actor, reference, reward và critic là bốn việc phải làm; chia sẻ mạng thế nào quyết định có bao nhiêu bản nằm trong bộ nhớ. Reference là bản SFT *đóng băng*, khác với actor đang thay đổi. Critic đoán giá trị ở từng token, còn điểm của cả câu do reward model chấm.
S: R4.6

Q: Baseline $b$ không phụ thuộc hành động. Vì sao trừ nó đi mà gradient trung bình không đổi?
A) Vì $b$ gần bằng $R$ nên phần thêm vào rất nhỏ
*B) Vì $\nabla\log\pi$ có trung bình bằng 0 theo hành động
C) Vì $b$ được `detach` nên đạo hàm của nó bằng 0
D) Vì $b$ làm phương sai giảm nên độ lệch cũng giảm
>A) $b$ lớn hay nhỏ đều được. Trừ 1.000 điểm khỏi mọi $R$ thì gradient trung bình vẫn nguyên, chỉ có độ nhiễu thay đổi.
>C) Thử nghĩ tới một mốc phụ thuộc hành động rồi `detach` nó: gradient vẫn có thể lệch. Vậy `detach` chưa phải lý do.
>D) Phương sai và độ lệch là hai chuyện riêng. Có mốc làm gradient nhiễu hơn mà trung bình vẫn đúng.
E: Khi lấy trung bình theo hành động, $b$ là hằng số, nên phần thêm vào bằng $b\,\mathbb{E}_{a\sim\pi}[\nabla\log\pi]=0$. Độ lớn của $b$ không quan trọng. Việc `detach` cũng không phải lý do: một mốc phụ thuộc hành động dù có `detach` vẫn có thể làm lệch gradient. Độ nhiễu thì có đổi, và một mốc khéo làm nó giảm.
S: R4.1

Q: Policy đã qua vài bước cập nhật, bạn vẫn dùng mẻ mẫu cũ và nhân mỗi mẫu với $r_t=\pi_\theta/\pi_{\theta_{\text{old}}}$. Phép nhân ấy sửa được gì?
A) Cả hành động lẫn trạng thái, nên dùng mẻ cũ bao lâu cũng được
*B) Trọng số của hành động, còn trạng thái vẫn của policy cũ
C) Trọng số của trạng thái, còn hành động vẫn của policy cũ
D) Sai số của advantage, vì critic được cân lại theo policy mới
>A) Tỉ số chỉ so xác suất của hành động tại một trạng thái đã gặp. Những trạng thái mà policy mới sẽ dẫn tới không hề có trong mẻ cũ.
>C) Bạn đã đổi chỗ hai thứ. Nhìn công thức: tử và mẫu đều là $\pi(a_t\mid s_t)$, xác suất của hành động khi đã đứng ở $s_t$.
>D) Advantage được tính từ trước và đứng yên. Nhân với tỉ số chỉ đổi trọng số của mẫu, critic đoán sai thì vẫn sai.
E: Tỉ số cân lại hành động tại những trạng thái đã gặp. Policy mới có thể dẫn tới những trạng thái khác, và phép nhân này không biết gì về chúng. Vì vậy mục tiêu chỉ đáng tin khi hai policy còn gần nhau.
S: R4.2

Q: Một hành động tốt đã có tỉ số vượt $1+\varepsilon$. Phép cắt của PPO làm gì với nó?
A) Kéo tỉ số về lại $1+\varepsilon$ ở bước cập nhật sau
*B) Thôi thưởng thêm, nhưng tỉ số vẫn có thể trôi tiếp
C) Giữ tỉ số đứng yên cho tới khi sinh mẻ mẫu mới
D) Đổi dấu gradient để xác suất của hành động giảm
>A) Mục tiêu nằm ngang thì không còn lực nào, kể cả lực kéo về. Muốn kéo về, mục tiêu phải giảm khi tỉ số tăng.
>C) Các token khác dùng chung tham số vẫn đang được cập nhật. Xác suất của token này vì thế vẫn có thể trôi.
>D) Hành động này tốt nên không có lý do gì để giảm xác suất của nó. Đạo hàm ở vùng này bằng 0, chưa hề đổi dấu.
E: Mục tiêu của token ấy nằm ngang, nên lực đẩy trực tiếp biến mất. Giống như nhấc chân khỏi ga: không có gì đạp phanh hay kéo xe lùi. Các token khác dùng chung tham số vẫn có thể đưa tỉ số đi xa hơn, nên muốn giữ KL nhỏ thì phải theo dõi KL.
S: R4.3

Q: Một bản GRPO giữ nguyên phép cắt của PPO. Thay đổi cốt lõi trong mục tiêu của nó là gì?
A) Tỉ số giờ so teacher với student, thay cho policy mới với cũ
*B) Advantage lấy từ điểm so với nhóm, thay cho critic
C) Phép cắt áp vào phần thưởng, thay cho tỉ số xác suất
D) Mẫu số của tỉ số là mô hình tham chiếu, thay cho policy cũ
>A) Tỉ số giữa teacher và student thuộc về chưng cất. Trong GRPO, tỉ số vẫn là policy đang học chia cho policy đã sinh mẫu.
>C) Phép cắt vẫn đặt lên tỉ số xác suất như ở PPO. Phần thưởng thì đi đường khác: trừ trung bình nhóm để thành advantage.
>D) Mẫu số phải là policy đã sinh ra mẻ mẫu, nếu không tỉ số chẳng còn cân lại được gì. Mô hình tham chiếu chỉ xuất hiện ở phần KL.
E: Dạng $\min$ và tỉ số mới trên cũ vẫn như trước, chỉ con số khen chê đổi nguồn. Mô hình tham chiếu có mặt ở phần phạt KL, không ở mẫu số của tỉ số. Cách đặt KL, mặt nạ, cách lấy trung bình và cách lấy mẫu còn tùy từng bản, nên phải đọc cụ thể.
S: R4.3

Q: Trên cùng một batch, mục tiêu có cắt luôn nhỏ hơn hoặc bằng mục tiêu chưa cắt. Vậy nó có phải cận dưới của điểm thật không?
A) Có, vì phép $\min$ luôn chọn giá trị bi quan hơn
B) Có, miễn là advantage được ước lượng không lệch
*C) Không, vì nó chỉ được so với một mục tiêu thay thế
D) Không, vì phép $\min$ có lúc cho số lớn hơn bản chưa cắt
>A) Bi quan hơn, nhưng là bi quan hơn mục tiêu chưa cắt. Mục tiêu ấy lại chỉ là xấp xỉ của điểm thật, có khi cao hơn nhiều.
>B) Advantage chuẩn mới lấp được một khoảng hở. Policy mới còn gặp những trạng thái mà batch của policy cũ không có.
>D) Lấy số nhỏ hơn trong hai số thì không thể lớn hơn một trong hai. Kết luận "không" là đúng, nhưng vì một lý do khác.
E: Mục tiêu chưa cắt cũng chỉ là xấp xỉ của điểm thật, nên nằm dưới nó không cho biết gì chắc chắn về điểm thật. Advantage có chuẩn thì vẫn còn một khoảng hở: các trạng thái trong batch là của policy cũ. "Bi quan" ở đây là so với bản chưa cắt, không phải so với điểm thật.
S: R4.12

Q: KL trung bình trên các trạng thái đã gặp rất nhỏ. Có chắc ở một trạng thái hiếm policy cũng ít thay đổi không?
A) Có, vì KL không âm nên không có số nào bù trừ số nào
B) Có, vì tham số dùng chung làm mọi trạng thái đổi như nhau
C) Không, vì KL ở trạng thái ấy có thể âm và kéo trung bình xuống
*D) Không, vì thay đổi lớn ở chỗ hiếm bị trung bình pha loãng
>A) Không cần bù trừ thì một số lớn vẫn có thể bị giấu. Lấy 999 số 0 và một số 5, trung bình chỉ là $0{,}005$.
>B) Dùng chung tham số không có nghĩa là thay đổi đều. Cùng một bước cập nhật có thể làm nơi này đứng yên, nơi kia đổi hẳn.
>C) KL tại mỗi trạng thái không bao giờ âm, nên nó chỉ kéo trung bình lên. Nó bị giấu vì phải chia cho quá nhiều trạng thái.
E: Nếu 999 trạng thái đứng yên và một trạng thái đổi hẳn, trung bình vẫn rất nhỏ. KL đúng là không âm, nhưng một số lớn chia cho rất nhiều trạng thái vẫn ra số nhỏ mà không cần bù trừ. Hãy xem thêm giá trị lớn nhất, hoặc kiểm tra riêng các tình huống quan trọng.
S: R4.12
[[/]]
