# opt-dynamics
## Gradient và bước cập nhật là hai đối tượng

[F4](lesson:g1-optim) đã giới thiệu các optimizer; [CA2](lesson:ca-curvature) đã suy learning-rate bound cho SPD quadratic. Bài này theo state của thuật toán qua nhiều bước. Đặt gₜ=∇L(θₜ₋₁); gradient cho sensitivity của scalar hiện tại, còn optimizer tạo displacement Δθ từ g cùng lịch sử. Backprop đúng chưa đủ để kết luận Δθ là hướng giảm loss trên batch hiện tại, càng chưa bảo đảm validation tốt hơn.

Với plain GD, Δθ=−ηg cho directional term gᵀΔθ=−η||g||² khi η>0. Một bước hữu hạn còn có curvature và remainder; CA2 đã cho ví dụ bước lớn làm loss tăng. Khi thêm momentum hoặc adaptive scaling, trước hết phải viết state recurrence thay vì giữ nguyên cách diễn giải “mỗi bước đi ngược gradient”. State là một phần của optimizer, không là các weights của neural model.

## Momentum dạng tổng và dạng EMA

Chọn heavy-ball convention vₜ=βvₜ₋₁+gₜ, θₜ=θₜ₋₁−ηvₜ với v₀=0,0≤β<1. Với gradient constant g, vₜ=(1−βᵗ)g/(1−β). Hệ số 1/(1−β) là long-run gain của recurrence này, không là gia tốc universal của mọi bài toán. Dạng EMA mₜ=βmₜ₋₁+(1−β)gₜ có gain khác; hai cách ghi cần rescale learning rate và initial state tương ứng.

Với L(θ)=θ²/2, θ₀=1,β=0,9,η=0,1: bước đầu g₁=1,v₁=1,θ₁=0,9; bước hai g₂=0,9,v₂=1,8,θ₂=0,72. Nếu chỉ đọc gradient thứ hai rồi gọi SGD sẽ được 0,81. Hai kết quả khác vì optimizer có memory, không phải derivative khác. Khi gradient đổi dấu, v có thể còn cùng dấu cũ và bước update có thể tăng loss hiện tại.

## Ổn định đọc từ recurrence bậc hai

Trên một eigenmode của quadratic có curvature λ>0, loại v cho θₜ=(1+β−ηλ)θₜ₋₁−βθₜ₋₂. Characteristic roots của r²−(1+β−ηλ)r+β=0 quyết định mode co, dao động hay tăng. Với convention và fixed parameters trên, 0≤β<1 và 0<ηλ<2(1+β) cho roots trong unit disk. Đây là statement của deterministic scalar quadratic, không là bound cho Adam hoặc mọi noisy/nonconvex objective.

$$r^2-(1+\beta-\eta\lambda)r+\beta=0,\qquad 0\le\beta<1,\quad 0<\eta\lambda<2(1+\beta)$$

Roots phức có thể tạo dao động tắt dần; loss không cần giảm từng bước để iterates cuối hội tụ trong setting ấy. Momentum có thể cải thiện worst-case rates với tuning và assumptions phù hợp, nhưng một β lớn không tự loại ill-conditioning. Cũng không thể nhìn loss curve dao động rồi kết luận chắc rằng gradient sai hoặc learning rate phải về 0.

## Nesterov cần convention cụ thể

Một look-ahead formulation tính g tại θₜ₋₁−ηβvₜ₋₁, rồi dùng vₜ=βvₜ₋₁+g_lookahead. Với toy trên, bước đầu vẫn θ₁=0,9; look-ahead thứ hai bằng 0,81, v₂=1,71 và θ₂=0,729. Đó là một thuật toán được đặc tả rõ, không phải chỉ thêm cùng β vào mọi code có chữ Nesterov.

Official PyTorch SGD mô tả buffer, dampening, initialization và Nesterov update với convention riêng; learning rate nằm ngoài buffer ở formulation được dẫn. Khi LR thay theo thời gian, di chuyển LR vào/ra recurrence có thể đổi history weighting. Hãy map equations/state initialization trước khi so hai implementations hoặc checkpoint; cùng tên momentum và cùng numbers chưa chứng minh cùng trajectory.

## Preconditioning thay hình học của bước

Với Δθ=−ηPg và P symmetric positive definite, gᵀΔθ=−ηgᵀPg<0 khi g khác 0. Vì vậy đó là local descent direction, chưa là guarantee cho finite η. Diagonal P rescale coordinates; full P còn mix directions. Số condition number hữu ích phải gắn đúng transformed problem, không chỉ nhìn ratio gradient magnitudes ở một batch.

Newton dùng P=H⁻¹ khi Hessian khả nghịch, nhưng H⁻¹ không nhất thiết PD. Với L(x)=−x²/2 tại x=1, g=−1,H=−1: Newton step Δ=−1 đưa x về 0 và loss từ −½ lên 0, một maximum. Damping hoặc curvature approximations có thể sửa hướng dưới điều kiện riêng; việc có inverse không tự tạo một minimum-seeking algorithm đúng cho nonconvex networks.

Line search chọn step sau khi có direction. Với smooth deterministic L và descent direction d, Armijo backtracking tìm α>0 sao cho L(θ+αd)≤L(θ)+cαgᵀd,0<c<1;giảm α bằng factor trong(0,1) tới sufficient decrease. Nó khác schedule cho α trước theo clock và cần thêm function evaluations. Quasi-Newton như BFGS/L-BFGS dùng history của parameter/gradient differences để xấp xỉ curvature;không cần dựng full Hessian,nhưng positive-definite updates và convergence claims vẫn cần conditions. Closure có thể được gọi nhiều lần nên randomness/mutable state phải được kiểm soát khi dùng library;không coi mỗi function evaluation là một optimizer step.

## SGD noise và budget cần sampling assumptions

Với iid per-example gradients tại cùng θ và finite covariance Σ, mean của B samples có covariance Σ/B. Sampling không hoàn lại từ finite dataset có finite-population correction; adaptive weights, correlated sequences hoặc batch-dependent layers có thể đổi objective/variance. Không gọi mọi minibatch gradient là unbiased theo một population objective chưa được xác định.

Noise đôi khi giúp optimization hoặc generalization trong experiments, nhưng không là theorem rằng thêm noise luôn thoát saddle, tìm flat minimum tốt hoặc cải thiện retention. So optimizers cần khớp data order, initialization, number of gradient evaluations, token budget và tuning effort. “Ít steps hơn” chưa đồng nghĩa ít compute hơn, nhất là khi line search hoặc second-order method dùng nhiều evaluations mỗi step.

## Từ recurrence tới artifact thực hành

Lab dùng scalar quadratic, fixed gradients và matrices nhỏ để theo heavy-ball/look-ahead/preconditioned steps; không train model hoặc gọi optimizer library. Hãy ghi θ,g,state,LR và Δθ ở từng bước, rồi tính directional term lẫn loss thật của toy. Khi muốn tiếp tục từ checkpoint, restoring θ mà reset v là khởi động một optimizer state mới, dù model prediction ban đầu giống nhau.

Artifact gồm objective, stochastic sampling unit, update equations, convention, initial state, schedule clock, curvature assumptions và budget. Sau đó mới hỏi algorithm nào nhanh hoặc giữ năng lực tốt. OP2 sẽ phân tích adaptive moments và decay; OP3 nối displacement này với accumulation, clipping và AMP trong một training step có denominator rõ.

# opt-adaptive
## Adaptive state không phải Hessian được đo trực tiếp

[F4](lesson:g1-optim) đã có công thức Adam. Bài này phân biệt gradient, first moment, uncentered second moment và optimizer displacement. AdaGrad tích lũy squared gradients; RMSProp dùng exponential moving average của squared gradients; Adam kết hợp first và second EMA cùng bias corrections. Các buffers này được tính từ lịch sử gradients quan sát, không tự là true curvature, inverse Hessian hoặc uncertainty của parameters.

Chọn Adam baseline m₀=v₀=0, mₜ=β₁mₜ₋₁+(1−β₁)gₜ, vₜ=β₂vₜ₋₁+(1−β₂)gₜ², m̂=m/(1−β₁ᵗ),v̂=v/(1−β₂ᵗ). Update là −ηm̂/(√v̂+ε), theo từng coordinate, ε>0 trong recipe thực. v là second raw moment estimate; variance sẽ cần trừ squared mean nếu đang hỏi variance. Adam không làm phép trừ đó trong denominator baseline.

## Bias correction sửa điều gì?

Nếu E[gₜ]=μ constant theo thời gian, E[mₜ]=(1−β₁ᵗ)μ; chia cho factor ấy loại zero-initialization bias của EMA trong model moment này. Một lập luận tương tự dùng stationary second moment cho v. Trong training, gradient distribution thay theo θ và data; correction không biến lịch sử nonstationary thành một perfect current estimate.

Ngay cả khi m̂ và v̂ là unbiased moment estimates trong setting thích hợp, ratio m̂/(√v̂+ε) không vì vậy là unbiased gradient hoặc Newton direction. Nonlinearity của ratio và dependency giữa estimates vẫn tồn tại. “Bias-corrected Adam” nói về moment initialization, không chứng nhận mọi statistic hoặc optimizer update không thiên lệch.

## Tính hai bước thay vì chỉ nhớ bước đầu

Với supplied gradients g₁=1,g₂=0, β₁=β₂=½ và ε=0 chỉ cho toy có v̂ dương, bước đầu m₁=v₁=½ nên m̂₁=v̂₁=1 và direction bằng 1. Bước hai m₂=v₂=¼, correction denominator ¾, nên m̂₂=v̂₂=⅓; direction bằng 1/√3≈0,57735. Current gradient bằng 0 nhưng momentum vẫn tạo update.

Điều này giải thích vì sao zero gradient tensor chưa là freeze. Ngược lại một Parameter không có `.grad` có thể được optimizer library bỏ qua toàn bộ step cho parameter đó, gồm state/decay, tùy API. Official PyTorch zero_grad docs phân biệt None với zero và skip với zero-gradient step. Nếu parameter được thêm vào optimizer muộn hoặc được dùng có điều kiện, step count của state cần được hiểu theo implementation, không tự đồng nhất với toàn bộ dataloader iterations.

## Loss scaling và epsilon

Giả sử nhân tất cả gradients trong toàn history bởi c>0, giữ zero initial state, cùng β và clock. Khi ε=0 và v̂ dương, m̂ nhân c,√v̂ nhân c nên Adam direction giữ nguyên. Với ε>0 cố định, denominator thành c√v̂+ε nên exact invariance mất, nhất là khi gradients nhỏ. Chỉ rescale current gradient mà giữ history cũ cũng không thỏa phép suy này.

Adaptive normalization không làm learning rate vô nghĩa hoặc bounding mọi update. Gradient clipping, momentum history, epsilon, changing objective reduction và weight decay đều có thể phá một intuition “bước luôn bằng η”. Ngoài ra rescale loss có thể thay relative weights của regularizers nếu không rescale chúng cùng lúc. So run sum-loss với mean-loss cần đọc cả graph và optimizer state.

## Coupled L2 đi vào cả hai buffers

Thêm λ||θ||²/2 vào loss tạo gradient g+λθ. Trong Adam baseline, cả first và second moments được cập nhật từ tổng này, nên penalty ảnh hưởng future history cũng như denominator hiện tại. Cách giải thích chỉ “L2 bị chia cho √v” là chưa đủ để hiểu stateful dynamics. Một scalar λ khác nói chung không làm coupled L2 tương đương decoupled decay cho mọi coordinates và histories.

AdamW tách decay khỏi moments: trong convention η-dependent phổ biến, θ_new=(1−ηλ)θ_old−ηm̂/(√v̂+ε), với moments chỉ lấy data gradient. Nếu đọc paper dùng decay coefficient đã hấp thụ LR, cần map units sang API. Decoupling định nghĩa một update khác, không tự nghĩa “đúng hơn” cho mọi dataset, architecture hoặc retention goal.

## Khi nào L2 và decay tương đương?

Với plain SGD không momentum/adaptation, cùng θ_old và λ, θ−η(g+λθ)=(1−ηλ)θ−ηg. Khi L2 được đưa vào momentum buffer nhưng decoupled decay không được đưa vào, hai trajectories nói chung khác. Vì vậy câu “tương đương với SGD” cần nêu rõ vanilla update convention; không mang thẳng sang mọi optimizer có tên SGD.

Nếu data gradient và moments đều zero, parameter vẫn tham gia AdamW step với zero grad thì decay thuần cho θ_T=θ₀Πₜ(1−ηₜλ). Hai steps η=0,1,λ=0,1 cho shrink factor 0,99²=0,9801; một step cho 0,99. Accumulation làm đổi number of steps nên có thể đổi total decay exposure dù cùng số examples. Parameter groups còn có λ/LR riêng và bias/norm exclusions là recipe choice cần công bố.

## Cách đọc adaptive optimizer có kiểm soát

Epsilon placement trong hay ngoài square root, AMSGrad maximum, maximize flag, fused precision và gradient availability là những details có thể thay behavior. Nguồn bài dẫn Adam/AdamW papers và versioned API; không coi một finite formula implementation là tất cả branches của library. Một checkpoint cần giữ moments, per-parameter counters và groups để resume update, ngoài model weights.

Lab theo finite supplied gradients, epsilon effects, coupled/decoupled state và decay exposure; không gọi PyTorch hoặc train. Artifact cần objective reduction, exact recurrence, β/ε/decay units, state initialization, gradient None/zero policy và budget. Hãy tự giải hai steps trước khi chọn một heuristic về optimizer; đo task quality riêng với việc hiểu đúng update.

# opt-training-step
## Một optimizer step phải tương ứng một objective rõ

[SF3](lesson:sft-packing) đã có token/example reductions và accumulation. Bài này tổng hợp chúng với clipping, AMP, distributed averaging và schedule/state. Đặt objective của một effective batch là tổng valid losses chia tổng valid count N, đánh giá tại cùng θ trước step. “Batch size” chưa xác định denominator nếu có masks, unequal lengths hoặc sample weights. Trước khi đặt LR, phải biết gradient nào thực sự đi vào optimizer.

Cho hai micro-batches có valid counts 1 và 3, mean gradients lần lượt 2 và 6 theo một scalar parameter. Global mean gradient là (1·2+3·6)/4=5; average hai micro means là 4. Hai calculations đều có definition nhưng chọn weights khác. Chia mỗi micro loss cho số accumulation steps chỉ tương đương global token mean khi denominators phù hợp, không phải một identity cho mọi batch.

## Accumulation giữ weights, không giữ mọi state của model

Cộng các numerator gradients tại cùng θ, chia đúng N rồi step một lần có thể khớp gradient của effective batch trong ideal separable forward. Step sau mỗi micro-batch dùng θ khác và optimizer history khác; không thể gộp chúng bằng một scaling đơn giản. Thêm penalty mỗi micro-batch cũng cần weighting để không vô tình nhân regularization contribution.

BatchNorm dùng batch statistics khiến micro forward khác full-batch forward; dropout/randomness và rounding cũng ảnh hưởng equality thực tế. Gradient accumulation gom gradients, không tự hợp nhất BatchNorm statistics hoặc tạo một single large-batch normalization. NM1 sẽ tính một counterexample cụ thể. Cần nêu muốn khớp objective theo algebra, numerical tolerance hay training trajectory trước khi dùng chữ “equivalent”.

## Global-norm clipping là phép phi tuyến

Với finite gradient vector g, clipτ(g)=g·min(1,τ/||g||₂), τ>0; g=0 được giữ 0. Nó giữ raw direction khi rescale dương nhưng không nói optimizer displacement sẽ cùng hướng hoặc bounded bởi ητ khi có momentum/adaptation/decay. “Global” phải chỉ rõ tập parameters và distributed layout, không là chỉ norm của một tensor tình cờ đang cầm.

Cho g₁=(3,0),g₂=(0,4). Mean gradient (1,5;2) có norm 2,5, clipτ=1 cho (0,6;0,8). Clip từng micro trước rồi average lại cho (0,5;0,5). Hai kết quả khác do clipping không tuyến tính. Nếu objective là global mean rồi clip, cần aggregate/normalize đúng trước clipping; per-micro clipping là một algorithm khác phải được gọi rõ.

## Loss scaling cần unscale trước khi đo/clipping

AMP có thể nhân loss bởi S để tăng magnitude của backward signal trong low precision. Nếu scale giữ cố định qua accumulation, accumulated gradients còn mang factor S; phải unscale theo đúng optimizer trước khi clip theo threshold gốc. Autocast chọn dtypes cho operations, còn GradScaler là cơ chế khác; không phải mọi low-precision recipe đều cần cùng scaler.

Raw g=(3,4),S=8,threshold1: unscale rồi clip cho (0,6;0,8). Clip gradient đã scale (24,32) về norm1 rồi chia8 cho (0,075;0,1), tương đương threshold1/8 ở raw units. Clipping sai thứ tự không phải một numerical tolerance nhỏ. Không đổi scale giữa các micro-batches rồi cộng các contributions có units khác nhau mà chưa có correction.

## Distributed averaging thêm một mẫu số

Trong convention DDP all-reduce average gradients trên R ranks, local mean loss rồi rank-average thường cho mỗi rank trọng số bằng nhau. Với local counts 1 và 3 cùng scalar mean gradients 2 và 6, kết quả vẫn 4 thay vì global-token mean5. Để target Σ_rS_r/N với global count N, có thể backprop local R·S_r/N khi communication đúng là average; cần giữ N và synchronization semantics đúng.

Nếu framework sum gradients hoặc custom hook/reduction khác, factor cũng khác. Empty rank, gradient participation và sharded global-norm clipping cần contract riêng; bài không cung cấp một DDP template được chứng nhận cho mọi backend. Khớp world size nhưng lệch valid counts vẫn đổi objective. Tăng LR theo R không sửa một denominator sai.

## Đồng hồ schedule và skipped steps

Schedule có thể được định nghĩa theo optimizer updates, consumed examples, valid tokens hoặc một budget khác. Accumulation làm micro-step count và optimizer-step count khác nhau. Một cosine formula dùng total updates T mà nhận dataloader iteration làm t sẽ đi nhanh hơn dự kiến; warmup length cũng đổi ý nghĩa. Learning-rate numbers không có đầy đủ meaning nếu thiếu clock và các parameter groups.

GradScaler có thể skip optimizer update khi phát hiện nonfinite gradients. Khi schedule theo successful updates, clock phải theo events ấy; nếu schedule theo consumed tokens, quyết định có thể khác nhưng phải explicit. Official recipes/API cần được đọc theo version và selected control flow. Một finite loss cũng chưa chứng minh mọi backward intermediate hữu hạn; mask sau operation invalid có thể còn tạo NaN gradients như BP3 giải thích.

## Checkpoint và artifact của một bước học

Resume cần model parameters/buffers, optimizer moments/groups/counters, scheduler/scaler state cùng data/RNG state khi mục tiêu đòi continuity đó. Save weights-only là hợp lệ cho deployment hoặc restart, chưa là exact training resume. So một batch trước/sau resume cần cùng input/mode/randomness và numerical scope; đây là exercise được mô tả, chưa thực thi trong đợt này.

Lab tính unequal denominators, clipping order, AMP scale và schedule/decay counts bằng finite arrays; không chạy AMP/DDP/training. Artifact ghi scalar objective, masks/counts, aggregation order, unscale/clip/step order, nonfinite policy, clock và checkpoint components. Khi tất cả đã rõ, mới có thể diễn giải loss curve và optimizer behavior thay vì chỉ thấy một lệnh `step()` thành công.
