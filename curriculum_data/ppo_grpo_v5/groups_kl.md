# pg-group-statistics
## Baseline đúng về kỳ vọng chưa chắc tốt nhất về variance

GRPO thay learned critic bằng thống kê của nhiều responses cho cùng prompt. [VR4](lesson:vr-estimators) đã suy quan hệ RLOO với centered rewards; [U1](lesson:u-drgrpo) giải thích weighting do std/length. Bài này đi thêm một bước: tính variance của baseline, liệt kê toàn bộ nhóm nhỏ để thấy standardized GRPO đổi hướng gradient thế nào, rồi phân biệt reward-gradient bằng 0 với một nhóm không còn giá trị học tập nói chung.

Giữ prompt x cố định. Lấy response y từ πθ, reward R(y) không phụ thuộc θ và score vector s(y)=∇θlogπθ(y|x). Với support/regularity phù hợp, E[s]=0. Bất kỳ scalar b không phụ thuộc y và được giữ cố định trong score surrogate đều cho E[(R−b)s]=E[Rs]. Đẳng thức này là về expectation; nó không nói mọi baseline đều giảm variance hoặc một baseline được fit trên chính batch tự nhiên thỏa điều kiện độc lập.

## Tự suy baseline giảm tổng variance của gradient

Vì mean gradient không đổi theo b, giảm tổng coordinate variances tương đương giảm E[(R−b)²||s||²]. Lấy đạo hàm theo b và đặt bằng 0 được b*=E[R||s||²]/E[||s||²], khi denominator dương và moments hữu hạn. Nếu score norm thay đổi theo action, b* có thể khác expected reward Vπ. Đây là phép tối ưu cho tổng variance trong tọa độ tham số đang xét; đổi parameterization/preconditioner có thể đổi chuẩn đo và baseline tối ưu.

$$b^*=\frac{\mathbb E[R\|s\|^2]}{\mathbb E[\|s\|^2]}$$

Ví dụ bandit Bernoulli, action đúng có reward 1, action sai 0, probability đúng p=0,2. Theo một logit z, score khi đúng là 1−p=0,8 và khi sai là −p=−0,2. Gradient expected reward bằng p(1−p)=0,16. Công thức trên cho b*=1−p=0,8, còn Vπ=0,2. Dùng b*=0,8, cả hai sample gradients đều bằng 0,16 nên variance bằng 0 trong đúng toy setting này. Dùng Vπ cho hai sample gradients 0,64 và 0,04; expectation vẫn 0,16 nhưng variance bằng 0,0576.

Không suy rằng critic V vô ích hoặc nên luôn thay bằng 1−p. Công thức toy cần biết distribution/reward chính xác và tối ưu một scalar ở một state. Critic còn dùng trong bootstrap, tận dụng prefix information và hỗ trợ credit assignment theo thời gian; những vai trò ấy khác phép trừ một baseline ở bandit. [R10](lesson:rl-actor-critic) và [HF4](lesson:hf-ppo) là nền cho GAE với learned value.

## Group mean và leave-one-out: điều kiện nằm ở đâu?

Lấy G≥2 responses độc lập cùng prompt và cùng distribution. Mean nhóm Rbar chứa chính Ri, nên E[(Ri−Rbar)si]=(1−1/G)E[Risi]. Các cross terms j khác i bằng 0 nhờ độc lập và E[si]=0; self term còn lại gây hệ số 1/G. Leave-one-out baseline b−i là mean của G−1 rewards khác, độc lập với yi dưới assumptions này, nên estimator reward-only trở về đúng expectation của REINFORCE.

$$A_i^{\mathrm{LOO}}=R_i-\frac{\sum_{j\ne i}R_j}{G-1}=\frac{G}{G-1}(R_i-\bar R)$$

Với G cố định và chưa chia std/length, hai vector LOO và centered rewards tỷ lệ theo G/(G−1). Điều này không bảo đảm hai training runs cho cùng weights: learning rate, Adam state, clipping và KL còn tương tác. Nếu G khác giữa prompts, chính hệ số cũng đổi theo prompt. Beam search, chọn winners rồi lập nhóm hoặc lấy mẫu tương quan không tự thỏa proof iid; muốn dùng đẳng thức phải kiểm distribution thật.

## Chia std không chỉ sửa một hệ số chung

Xét G=2, population std, không epsilon trong các nhóm có rewards khác nhau. Với rewards R1,R2, std=|R1−R2|/2, nên advantages standardized là sign(R1−R2) và dấu ngược lại. Hai rewards cách nhau 1 hoặc cách nhau 100 đều cho magnitude 1. Nếu hai rewards bằng nhau, ta quy ước advantages bằng 0. Đây là một protocol toy rõ ràng; framework có thể dùng sample std và fallback khác.

Cho policy đều trên ba actions với rewards [0;1;10]. Raw expected-reward gradient theo ba logits là [−11/9;−8/9;19/9]. Nếu liệt kê chín ordered pairs độc lập và lấy mean group-standardized score update, vector là [−2/9;0;2/9]. Action reward 1 có raw gradient âm nhưng standardized expected gradient bằng 0. Hai vector không tỷ lệ một scalar chung; normalization đã đổi trọng số các so sánh chứ không chỉ nhân learning rate. Lab liệt kê chính các pairs này, không dùng sampling hoặc autograd.

Đẳng thức LOO không cho phép bỏ qua denominator ngẫu nhiên là std. Với sample std và cùng G>1, magnitude so với population convention khác thêm √((G−1)/G) khi chưa xét epsilon. Cộng epsilon vào std, cộng vào variance trước sqrt và dùng max(std,epsilon) là ba hàm khác nhau. Reward transform aR+b với a>0 giữ standardized advantages khi std>0 và không epsilon; epsilon cố định phá invariance chính xác gần std nhỏ. Luôn ghi convention trước khi đối chiếu con số.

## Nhóm đồng nhất, nhóm singleton và chi phí thật

Nếu centered rewards bằng 0 và protocol xử lý std=0 hợp lệ, reward-surrogate gradient của nhóm bằng 0. Công thức chia 0/0 nguyên văn không xác định; cần nhánh xử lý, không tự gọi NaN là zero gradient. Reference KL, entropy hoặc auxiliary losses vẫn có thể tác động. Với G=1, so sánh tương đối không tồn tại; giữ reward, khóa signal hay dùng baseline khác là các lựa chọn protocol riêng, không phải một kết quả chung từ tên GRPO.

Với binary reward, success probability s và G samples độc lập, probability nhóm có cả đúng lẫn sai là 1−s^G−(1−s)^G. Khi s=1/2,G=4, nó bằng 7/8. Với prompts gần luôn đúng hoặc luôn sai, tăng G có thể tăng cơ hội có tương phản nhưng cũng tăng generation/checker cost. Một nhóm không có tương phản vẫn cung cấp thông tin về success rate; bỏ nhóm rồi train sẽ đổi distribution dữ liệu. [VR5](lesson:vr-systems) đã bàn dynamic sampling và accounting.

## Từ một group tới thiết kế so sánh PPO/GRPO

Ghi rõ prompt grouping, sampler independence, reward components, G, mean/std convention, masks và KL placement. Sau đó so PPO/critic và GRPO dưới budget/evaluation phù hợp, thay vì mặc định bỏ critic luôn rẻ hơn khi phải sinh nhiều responses. Bài tập là đổi reward giữa thành 9 trong fixture ba actions: tự tính raw gradient và standardized gradient, rồi giải thích tín hiệu nào đổi và tín hiệu nào không đổi khi thứ hạng rewards vẫn giữ nguyên. Điều cần chứng minh là phép suy ở setting đã nêu, không là ưu thế phổ quát của một thuật toán.

# pg-kl-gradients
## Một con số KL đúng chưa xác định đúng gradient

PPO/GRPO dùng log-probs ở nhiều vai trò: ratio với behavior policy, diagnostic drift với old policy và penalty tới reference. Cùng tên k3 hoặc approximate KL không có nghĩa cùng phân phối lấy mẫu, cùng chiều KL hoặc cùng đường đạo hàm. [F2](lesson:g1-info) đã giới thiệu các estimator; [KD2](lesson:kd-estimators) phân biệt sampled loss với score gradient. Bài này suy cụ thể k3 để tránh nhầm một estimator không lệch cho giá trị thành một computational graph có gradient của KL mong muốn.

Giữ prefix h cố định, p=softmax(z) là current actor, q là reference frozen. Cả hai dương và chuẩn hóa trên cùng finite vocabulary; những điều kiện support này giúp các ratios/kỳ vọng hữu hạn có nghĩa. Đặt ℓ(a)=logp(a)−logq(a). KL đang xét là D(p||q)=Ea~p[ℓ(a)]. Teacher/reference không đổi weights vẫn chưa làm distribution lấy mẫu p độc lập với z.

## Ba estimator cho giá trị

Một mẫu k1=ℓ có thể âm nhưng expectation đúng bằng D. k2=ℓ²/2 không âm, có thể gần KL trong chế độ hai policies gần nhau nhưng không nói chung là estimator không lệch. k3=exp(−ℓ)−1+ℓ không âm do exp(x)≥1+x; expectation bằng D vì Ep[q/p]=1. Nếu q có mass ngoài support p, lập luận này không còn nguyên vẹn; bài đang giả định common positive support.

$$k_3(a)=\frac{q(a)}{p(a)}-1+\log\frac{p(a)}{q(a)},\qquad\mathbb E_{a\sim p}[k_3(a)]=D_{\mathrm{KL}}(p\Vert q)$$

Với p=[0,5;0,5], q=[0,8;0,2], hai log-ratios khoảng [−0,4700;0,9163]. k3 tại hai actions khoảng [0,1300;0,3163], mean khoảng 0,2231, bằng reverse KL. Tính bằng log-space và expm1 có thể bớt cancellation gần 0, nhưng exp của một log-ratio cực lớn vẫn có thể overflow. Không dùng mask nhân 0 để chữa một Inf/NaN đã sinh; support và phép tính hợp lệ phải được xử lý trước reduction.

## Lấy đạo hàm qua cả distribution lấy mẫu

Đạo hàm của D bao gồm score-function term và derivative của ℓ. Hạng Ep[∇ℓ]=Ep[∇logp]=0, nên gradient chính xác là Ep[ℓ∇logp]. Theo logits, coordinate j bằng pj(ℓj−D). Trong fixture hai actions, coordinate đầu khoảng −0,3466. Có thể tính full-vocab D còn giữ p trong graph, hoặc dùng một score surrogate đã detach đúng coefficient, để nhắm vào gradient này ở prefix cố định.

Nếu đã lấy action IDs rồi giữ sampling cố định, backward chỉ qua mean k1 cho expectation gradient bằng 0 tại distribution p đang lấy mẫu. Với k3, derivative theo ℓ là 1−q/p. Do đó expectation của direct backward trên frozen samples là Ep[(1−q/p)∇logp], bằng p−q theo logits, không nói chung bằng reverse-KL gradient. Ở fixture trên, vector direct-k3 là [−0,3;+0,3], khác [−0,3466;+0,3466].

Không có mâu thuẫn với việc Ep[k3]=D. Vế expectation ấy thay cả sample weights p khi policy đổi; direct backward trên batch đóng băng chỉ đạo hàm integrand. Ở một policy point mà samples được sinh từ chính p, sự khác nhau vẫn tồn tại. Nếu q và p gần nhau, hai gradients có thể gần nhau, nên chỉ nhìn một uniform/equal-policy check không đủ để phân biệt mục tiêu. Bài này phân tích graph đã định, không kết luận mọi trainer dùng direct k3 là vô nghĩa: nó đang chọn một surrogate với gradient khác.

## Một cách khôi phục fixed-prefix KL gradient bằng importance weights

Cho actions từ frozen behavior μ có support đủ, xét expectation Eμ[wθk3θ] với wθ=pθ/μ. Tại fixed prefix, giá trị này bằng D(pθ||q). Nếu đạo hàm cả w và k3, hệ số nhân score là k3+(1−q/p)=ℓ; ta thu lại reverse-KL gradient. Nếu detach w nhưng vẫn backward k3, hoặc detach k3 rồi chỉ backward w, kết quả lại khác. Chỉ thêm một tensor tên importance weight chưa xác định đúng computational graph.

$$\nabla_z\mathbb E_{a\sim\mu}[w_z(a)k_{3,z}(a)]=\mathbb E_{a\sim p_z}\left[\ell_z(a)\nabla_z\log p_z(a)\right]$$

Đây là identity trên một prefix cố định với μ,q frozen; nó chưa hiệu chỉnh distribution của prefixes cũ thành occupancy của actor mới. Clipping weights, selected top-k, length weighting hoặc numerical floors còn đổi kết quả. Không thêm correction vào một published recipe rồi vẫn báo đang tái lập nguyên bản. Muốn đổi objective phải ghi rõ công thức, điều kiện, chi phí và làm ablation về sau; lượt cập nhật nội dung này không chạy thí nghiệm đó.

## Đổi chiều KL thì phải đổi distribution lấy mẫu

Để đo drift D(μ||p) bằng actions từ μ, đặt d=logp−logμ. Khi đó −d là k1 và exp(d)−1−d là k3 cho chiều old-to-new. Đây là ký hiệu khác ℓ=logp−logq ở trên, nơi target là current-to-reference và expectation theo current p. Dùng cùng một tên delta mà không ghi numerator, denominator và sampling policy rất dễ đảo chiều hoặc hiểu nhầm một diagnostic thành training penalty.

Một empirical mean k1 âm không chứng minh KL population âm; finite sample có thể âm. Empirical k3 không âm vẫn không bảo đảm nó ước lượng đúng distribution khi behavior đã khác p. Hơn nữa, một statistic đo trên chính batch dùng để chọn θ không tự có cùng bảo đảm thống kê như đánh giá fixed θ bằng mẫu độc lập. Theo dõi drift cần cùng định nghĩa qua các lần đo, bên cạnh quality/retention, không chỉ một số loss đẹp.

## Liên hệ công thức GRPO gốc và bài tập

DeepSeekMath Eq.4 trình bày dạng k3 và Eq.3 đặt KL trong loss. Bài này bổ sung điều kiện của estimator và các lựa chọn graph, không tự suy chi tiết code mà paper chưa công bố. Với RLHF KL-in-reward ở [HF4](lesson:hf-ppo), rewards của batch được đóng băng để xây PPO surrogate; đó cũng phải được mô tả theo protocol riêng. Đừng vô tình cộng KL-in-reward với cùng penalty-in-loss lần nữa chỉ vì hai hình thức đều xuất hiện trong tài liệu.

Lab tính finite expectations và analytic logits gradients cho các graph, không chạy autograd hoặc LLM. Trước khi xem reference, hãy suy direct-k3 coordinate đầu tại p=[0,6;0,4],q=[0,8;0,2], rồi suy reverse-KL coordinate tương ứng. Sau đó nộp bảng ghi sampling distribution, loss value, detach paths, KL direction và reduction cho một trainer bạn muốn đọc. Một câu trả lời đầy đủ phải giải thích vì sao cùng scalar KL value không bảo đảm cùng update.
