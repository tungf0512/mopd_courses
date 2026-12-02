# pg-surrogate
## Vì sao PPO tối ưu surrogate thay vì return trực tiếp?

Policy gradient trong [R3](lesson:rl-pg) cho một hướng cập nhật của expected return. PPO còn phải giải bài toán thực dụng: đã tốn tiền sinh rollout, làm sao dùng lại batch đó qua nhiều optimizer steps? Một action ratio là chưa đủ để biến mọi loss trên batch cũ thành return chính xác của policy mới. Bài này suy từ một đẳng thức cải thiện policy tới phép xấp xỉ của PPO, rồi tính một cây hai bước mà surrogate tăng nhưng return giảm.

Giả sử horizon hữu hạn H, cùng phân phối trạng thái đầu và dynamics không phụ thuộc tham số policy. Reward cố định, return là tổng reward không discount để giữ ký hiệu gọn. State có thể chứa timestep hoặc toàn history, như prefix của LLM, nên không cần giả vờ một observation đơn lẻ luôn Markov. Đặt μ là policy cũ, π là policy mới; Vtμ và Qtμ là giá trị dưới μ, Atμ=Qtμ−Vtμ. Các expectation dưới đây là population quantities, chưa phải một batch hữu hạn có critic gần đúng.

## Đẳng thức performance difference

Theo định nghĩa Q, expected advantage dưới một action của π bằng expected [rt+Vt+1μ(st+1)−Vtμ(st)]. Cộng trên t làm các value terms telescoping. Với terminal value bằng 0, phần còn lại chính là return của π trừ expected V0μ, tức return của μ. Vì vậy phải lấy expectation theo histories mà π thật sự ghé thăm.

$$J(\pi)-J(\mu)=\mathbb E_{\tau\sim\pi}\left[\sum_{t=0}^{H-1}A_t^\mu(s_t,a_t)\right]$$

Đây là dạng hữu hạn, không discount, của performance-difference identity liên hệ với TRPO. Nếu dùng infinite-horizon discounted objective, phải mang theo discount và quy ước occupancy tương ứng; không tự bỏ hệ số chỉ vì đều viết E. Giả định terminal và reward cũng phải giữ nhất quán khi episode bị cắt. [R10](lesson:rl-actor-critic) đã xử lý bootstrap/trace masks; ở đây chúng ta xét episode kết thúc đúng nghĩa.

## Bước xấp xỉ: đóng băng nơi policy đi tới

Gọi dtμ là distribution của state ở thời điểm t dưới μ. Local surrogate thay dtπ trong đẳng thức trên bằng dtμ, nhưng vẫn cho action lấy theo π. Nếu μ bao phủ support cần thiết của π, action expectation có thể viết bằng ratio ρt=π(at|st)/μ(at|st) trên rollout cũ. Gọi Lμ là surrogate có cộng thêm J(μ), để hai giá trị cùng mốc tại policy cũ.

$$L_\mu(\pi)=J(\mu)+\sum_t\mathbb E_{s_t\sim d_t^\mu,\ a_t\sim\mu}\left[\rho_t A_t^\mu(s_t,a_t)\right]$$

Ratio đổi action weights tại một state đã có; nó chưa đổi xác suất đi tới state đó. Viết tên loss là importance-sampling loss không xóa phần xấp xỉ occupancy này. Nếu chỉ muốn gradient tại π=μ với exact advantages, surrogate có cùng gradient với J. Khi đó expected advantage theo μ ở mỗi state bằng 0, nên phần đạo hàm của state distribution nhân với 0. Chính tính tiếp xúc bậc nhất này giải thích vì sao một surrogate cục bộ hữu ích dù không phải return mới ở mọi khoảng cách.

Nếu dùng learned critic hoặc GAE, exact advantages đã được thay bằng estimates có bias/variance riêng. Nếu chia loss theo actual response length, chuẩn hóa group std hoặc clip ratios, ta còn sửa thêm estimator/objective. Muốn phân tích một trainer, phải đánh dấu từng bước thay thế. Không được dùng đẳng thức exact ở đầu bài để chứng minh toàn bộ một pipeline gần đúng luôn cải thiện reward.

## Cây hai bước: tự tính mọi đại lượng

Tại root, policy chọn Go với probability x hoặc Stop và nhận 0. Nếu Go, nó tới một state thứ hai, chọn Success với probability u và nhận 1, hoặc Fail nhận 0. Không có reward khác; J=xu. Policy cũ có x=u=1/2 nên Jold=1/4. Value ở state thứ hai là 1/2. Advantages ở root là +1/4 cho Go và −1/4 cho Stop; ở state thứ hai là +1/2 cho Success và −1/2 cho Fail.

Root được ghé thăm chắc chắn nên expected root advantage của policy mới bằng x/4−(1−x)/4=x/2−1/4. State thứ hai được ghé thăm với probability 1/2 dưới policy cũ, nên contribution surrogate ở đó là (1/2)(u−1/2). Cộng mốc Jold, ta được Lold=(x+u)/2−1/4. Trong khi đó return thật vẫn xu; hiệu J−Lold=(x−1/2)(u−1/2), một hạng bậc hai quanh policy cũ.

Chọn x=0,9 và u=0,2. Surrogate bằng 0,30, cao hơn mốc 0,25; return thật bằng 0,18, thấp hơn mốc. Policy mới thường xuyên đi vào state mà nó đã trở nên kém hơn, nhưng surrogate vẫn dùng tần suất cũ để cân phần suy giảm ấy. Đây là phản ví dụ cho việc coi surrogate không ràng buộc là return mới, không phải một benchmark nói PPO luôn thất bại. PPO clipping và các biện pháp trust-region có động lực chính từ loại sai khác này, nhưng cũng cần phân tích giới hạn riêng ở [PG2](lesson:pg-clipping).

## Action ratio, prefix ratio và trajectory ratio

Trong cây này, action ratio ở bước hai chỉ đổi probability Success/Fail khi đã tới state. Muốn expectation trên rollout μ còn hiệu chỉnh cả xác suất Go, cần thêm ratio của action trước đó. Tích ratios theo history cho biết distribution mới đi tới prefix ấy ra sao. Dùng cả trajectory ratio với total return là một IS construction khác, có thể không lệch dưới support/integrability thích hợp nhưng thường có variance lớn. [R14](lesson:rl-evaluation) trình bày OPE/PDIS; đây là lý do không gọi một PPO token ratio là một OPE estimator hoàn chỉnh.

Với LLM, cùng một prompt không làm tất cả prefixes có cùng distribution qua các checkpoints. Recompute actor log-probs trên response cũ chỉ cho biết actor mới đánh giá response đó; nó không sinh lại prefix từ actor mới. Temperature, top-p hoặc engine mismatch còn làm behavior distribution khác distribution dùng ở mẫu số. Đọc [U3](lesson:u-mismatch) trước khi áp ratio vào dữ liệu rollout bất đồng bộ.

## Từ định lý tới một artifact có thể kiểm tra

Hãy ghi objective J, behavior μ, frozen advantages, state weighting, action ratios và bước nào bị clip. Sau đó tách population identity khỏi Monte Carlo estimate và khỏi output của optimizer hữu hạn. Lab liệt kê xác suất của ba trajectories trong cây, tính exact return và hai cách cộng advantage; nó không gọi môi trường, không chạy autograd và không train policy. Bài tập là đổi x/u sao cho surrogate và return cùng tăng, rồi tìm một case lệch dấu khác. Giải thích bằng occupancy thay vì chỉ ghi hai con số.

# pg-clipping
## PPO là một họ phương pháp, clipping là một lựa chọn

[R4](lesson:rl-ppo) đã có công thức và bốn trường hợp PPO-Clip. Phần cần làm rõ hơn là công thức đó tạo gradient nào, clipping bảo vệ ở mức nào và một vòng cập nhật chứa bao nhiêu optimizer steps. Paper PPO mô tả cả clipped surrogate lẫn adaptive KL penalty; không đồng nhất tên PPO với một constraint KL được giải chính xác. Reference KL trong RLHF lại có một vai trò khác KL giữa actor và old policy của một vòng cập nhật.

Giữ một batch rollout từ μ, advantage estimates đã detach và positive ratio ρ=πθ/μ trên mỗi action. Ta tối đa f(ρ,A)=min[ρA,clip(ρ,1−ε,1+ε)A], hoặc tối thiểu −f. Mọi đạo hàm tiếp theo xét một term với A cố định và bỏ qua đúng điểm gãy của hàm min/clip. Nếu code còn value loss, entropy bonus hoặc reference KL, tổng gradient sẽ cộng các thành phần ấy.

## Hai tọa độ đạo hàm khác nhau

Khi A>0, f=A min(ρ,1+ε): term phẳng nếu ρ>1+ε, còn lại đạo hàm theo ρ bằng A. Khi A<0, f=A max(ρ,1−ε): term phẳng nếu ρ<1−ε, còn lại đạo hàm bằng A. Tọa độ log-ratio ℓ=logρ cho đạo hàm bằng ρA ở vùng chưa phẳng, do dρ/dℓ=ρ. Không đọc output derivative theo ρ rồi gọi đó là derivative theo log-prob.

$$\frac{\partial f}{\partial\ell}=\begin{cases}0,&A>0,\ \rho>1+\varepsilon\ \text{hoặc}\ A<0,\ \rho<1-\varepsilon,\\ \rho A,&\text{các miền trơn còn lại.}\end{cases}$$

Với ε=0,2, A=+1 và ρ=0,7, term chưa phẳng dù ratio ở ngoài dải; f=0,7 và đạo hàm theo ℓ là 0,7. Với A=−1 và ρ=1,3, f=−1,3 và đạo hàm theo ℓ là −1,3. Clipping chỉ bỏ phần lợi ích đi xa theo hướng thuận advantage, không chặn gradient sửa một thay đổi bất lợi. Ở ρ=1, derivative không bằng 0: với A khác 0, term vẫn tạo policy gradient bình thường.

## Một plateau mà KL có thể lớn tùy ý

Xét bandit hai actions, old probabilities [1/2;1/2], rewards [2;0] và exact old advantages [+1;−1]. Policy mới là [1−δ;δ], với 0<δ<0,4. Positive ratio lớn hơn 1,2 và negative ratio nhỏ hơn 0,8, nên expected clipped objective luôn bằng (1,2−0,8)/2=0,2. Trên cả vùng này, các term policy-surrogate đều phẳng.

Nhưng KL(old||new) bằng một nửa ln[0,5/(1−δ)] cộng một nửa ln(0,5/δ), tăng không bị chặn khi δ tiến về 0. Không có lời hứa rằng ratio thật phải nằm trong dải clip. Một optimizer step lớn có thể vượt plateau; shared parameters và các loss khác cũng có thể đổi probabilities ở nơi term riêng đã phẳng. Cận dưới f≤ρA là cận so với surrogate chưa clip trên cùng batch, không tự là một certified lower bound của true return J.

## Baseline invariance không tự đi qua clipping

Ở fixed state và population expectation đầy đủ, một baseline b không phụ thuộc action thỏa Eπ[b∇logπ]=0. Với unclipped action-ratio surrogate và frozen b, đổi baseline chỉ thêm một hằng số theo policy tại state đó. Nhưng min/clip phụ thuộc dấu A và vùng ratio; sau clipping, đổi baseline có thể đổi cả branch lẫn gradient. Do đó baseline và advantage normalization có thể ảnh hưởng nhiều hơn variance trong một PPO update.

Vẫn bandit trên, policy mới [0,7;0,3] cho ratios [1,4;0,6]. Baseline 1 cho A=[1;−1], cả hai term phẳng nên đạo hàm expected clipped objective theo p(action0) bằng 0. Đổi baseline sang 2,5 cho A=[−0,5;−2,5]: term đầu không phẳng, term sau phẳng, đạo hàm bằng −0,5. Cả hai baselines đều action-independent; sự khác nhau đến từ clipped surrogate ở xa old policy. Tại old policy, ε>0 và không clip, phép suy baseline population vẫn đúng. Không diễn giải ví dụ như một bảo đảm baseline xấu sẽ luôn đảo toàn gradient neural network.

## Một rollout update khác một optimizer step

Chu kỳ thường có các cấp: thu rollout, tạo targets, chia minibatches/microbatches, tích lũy gradient, gọi optimizer.step và lặp epoch. Nếu đúng một optimizer step trên cả batch, actor khớp old distribution ở mọi vị trí trước step, advantages/denominator frozen và không có engine mismatch, ratios ban đầu bằng 1 nên clip không tạo vùng phẳng ở lần backward ấy. Kết luận này nói về gradient trước step, không ràng buộc ratios sau step.

Một epoch qua bốn minibatches với step sau mỗi minibatch đã có bốn lần đổi weights. Minibatch sau có thể gặp actor khác snapshot, dù mỗi sample chỉ được dùng một lần. Ngược lại, chia batch thành bốn microbatches nhưng chỉ step một lần sau accumulation vẫn có thể tính mọi forward ở cùng actor. Câu “single update following exploration” trong một paper chưa tự mô tả chi tiết minibatch/accumulation. Phải đọc semantics của implementation trước khi kết luận clip không bao giờ hoạt động.

## Theo dõi đúng đại lượng

Ratio-outside fraction là tỷ lệ valid actions nằm ngoài [1−ε;1+ε]. Flat-term fraction còn xét dấu advantage: A>0 ở phía trên, A<0 ở phía dưới. Với ratios [0,7;1,3] và A=[+1;−1], outside fraction bằng 1 nhưng flat fraction bằng 0. Một dashboard gọi cả hai là clip fraction sẽ làm người học chẩn đoán sai. A=0 cũng cho zero reward gradient nhưng không có nghĩa clip đã chọn một branch bất lợi.

Old-policy KL đo drift trong vòng reuse batch; reference KL đo xa reference đã chọn cho RLHF. Early stopping dựa trên approximate old-policy KL là một heuristic có thể hữu ích, không phải hard constraint bảo đảm ở mọi state. Reward, value clipping và gradient-norm clipping lại là các phép biến đổi khác: một cái sửa feedback, một cái sửa critic objective, một cái sửa optimizer input. Nêu rõ biến, chiều KL, reduction và thời điểm đo thay vì gọi chung là “clip để ổn định”.

## Bài tập chuyển giao

Lab tính piecewise values/derivatives, plateau và baseline counterexample bằng arithmetic trên bandit. Nó không chạy optimizer hoặc chứng minh convergence. Hãy tự giải thích một schedule có hai minibatches, một schedule chỉ accumulation và một schedule actor/behavior lệch ngay lúc đầu. Với mỗi schedule, ghi thời điểm nào ratios bằng 1, khi nào clip có thể phẳng và metrics nào còn thiếu để đánh giá quality. [HF4](lesson:hf-ppo), [PG4](lesson:pg-kl-gradients) và [PG5](lesson:pg-weighting) nối phần này với KL estimator và tensor reductions.
