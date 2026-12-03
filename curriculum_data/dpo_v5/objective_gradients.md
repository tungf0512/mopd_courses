# dpo-objective
## DPO nối ba đối tượng khác nhau

DPO không bắt đầu bằng giả định rằng một nhãn “chosen” là một reward số đã biết. Ta có dữ liệu so sánh, một mô hình xác suất cho so sánh ấy, và một objective chọn policy. [HF2](lesson:hf-reward) đã có Bradley–Terry; [HF3](lesson:hf-objective) đã suy optimum reward trừ KL; [S6](lesson:sys-dpo) cho công thức DPO. Bài này nối các mảnh bằng một ví dụ hữu hạn và chỉ rõ chiều suy luận nào cần assumptions.

Giữ prompt x cố định và một tập completion hữu hạn. Gọi q(y|x) là reference đã chọn, dương trên tập đang xét; π là policy có thể tối ưu trên toàn simplex; r là reward hữu hạn và β>0. Đây là setting distribution lý tưởng. Model neural dùng chung weights giữa prompts, dữ liệu hữu hạn và optimizer thực tế sẽ thêm các giới hạn khác. Candidate generator tạo dữ liệu preference cũng không bắt buộc chính là q; hãy ghi riêng checkpoint nguồn dữ liệu thay vì trộn mọi vai trò thành “model gốc”.

## Từ reward đã biết tới policy tối ưu

Xét J(π)=Eπ[r]−β KL(π||q). Đặt Z=Σy q(y)exp(r(y)/β) và πr(y)=q(y)exp(r(y)/β)/Z. Thay vào biểu thức KL cho J(π)=βlogZ−β KL(π||πr). Vì KL không âm, πr là optimum trong setting đã nêu. Với không gian chuỗi không hữu hạn, còn phải có partition function hữu hạn và các điều kiện tích phân phù hợp; không chỉ viết exp rồi mặc định nó chuẩn hóa được.

$$\pi_r(y\mid x)=\frac{q(y\mid x)e^{r(x,y)/\beta}}{Z(x)},\qquad J(\pi)=\beta\log Z(x)-\beta D_{\mathrm{KL}}(\pi\Vert\pi_r)$$

β là coefficient của penalty trong objective này, không phải một hard KL radius. β lớn hơn đặt trọng số tương đối lớn hơn lên reference với cùng reward; không từ đó suy mọi finite training run có KL giảm đơn điệu theo β. Reward units, reference, model family, data và optimization cũng phải được giữ hoặc báo rõ khi so sánh. [DP2](lesson:dpo-gradients) tách câu hỏi về optimum khỏi câu hỏi về gradient ở một checkpoint cố định.

## Đảo ánh xạ: policy biểu diễn một reward class

Lấy log công thức optimum, ta được r(x,y)=βlog[πr(y|x)/q(y|x)]+βlogZ(x). Mọi reward cộng cùng c(x) vào các completions của x cho cùng πr, vì factor exp(c/β) tự khử khi normalize. Vì vậy inversion không khôi phục duy nhất một reward có đơn vị “mức hữu ích tuyệt đối”. Nó chọn một đại diện của reward equivalence class theo reference và β đã định.

Với bất kỳ policy dương π trong tập hữu hạn này, đặt rtildeπ=βlog(π/q). Khi đó Σy q(y)exp(rtildeπ(y)/β)=Σyπ(y)=1. Nghĩa là đại diện ngầm này có partition function bằng 1 theo đúng định nghĩa, không phải mọi raw reward đều có Z=1. Nếu đổi reference nhưng giữ π, implicit rewards cũng đổi; chúng không phải một thang chất lượng độc lập với recipe.

## Từ reward class tới xác suất preference

Bradley–Terry chuẩn dùng P(A≻B|x)=σ(r(x,A)−r(x,B)). Thay biểu thức inverse vào, βlogZ(x) xuất hiện giống nhau ở hai vế nên triệt tiêu. Đặt mθ=β{log[πθ(A|x)/q(A|x)]−log[πθ(B|x)/q(B|x)]}. Mô hình preference dự đoán σ(mθ); nhãn A thắng tạo loss −logσ(mθ). Đây là một likelihood model trên pairs, không phải lấy reward 1/0 rồi chạy PPO.

$$P_\theta(A\succ B\mid x)=\sigma(m_\theta),\quad m_\theta=\beta\log\frac{\pi_\theta(A\mid x)q(B\mid x)}{\pi_\theta(B\mid x)q(A\mid x)},\quad\ell=\operatorname{softplus}(-m_\theta)$$

Cancellation cần cùng conditioning x. Nếu hai outputs thuộc hai prompts khác nhau, các offsets/normalizers không tự bằng nhau. Cũng không được thay log-prob tổng của completion bằng mean token log-prob rồi coi vẫn cùng phép đổi biến ở trên; score đó đã đổi. [DP3](lesson:dpo-contracts) theo chính completion event qua serialization, token shifting và mask để phép suy khớp tensor.

## Ba con số xác suất không được đồng nhất

Xét q(A)=0,8,q(B)=0,2, raw rewards r(A)=0,r(B)=ln4 và β=1. Unnormalized weights đều bằng 0,8 nên Z=1,6 và πr(A)=πr(B)=0,5. Tuy policy tối ưu sinh A/B bằng nhau, Bradley–Terry vẫn cho probability B được thích hơn A bằng 4/5. Reference nghiêng về A đã được reward nghiêng ngược lại cân bằng trong generation distribution.

Implicit rewards của policy ấy là ln(0,5/0,8)≈−0,4700 cho A và ln(0,5/0,2)≈0,9163 cho B. Hiệu bằng ln4, đúng preference log-odds; cộng log1,6 vào cả hai khôi phục raw rewards. Hãy tách probability sinh completion, probability thắng so sánh và score ngầm. Không số nào tự là factual correctness. Một reward âm cũng không có nghĩa completion sai: offset của reward class có thể thay đổi mà không đổi comparisons.

## Khi nào nói “DPO tương ứng RLHF” là đúng phạm vi?

Nếu preference distribution thực sự có dạng Bradley–Terry từ một reward, support/coverage đủ để nhận dạng phần cần học, policy family biểu diễn được optimum và likelihood được giải theo đúng assumptions, ta có liên hệ giữa fitted implicit reward và KL-regularized optimal policy. DPO tận dụng reparameterization để bỏ bước fit một reward network riêng rồi chạy RL trong vòng tối ưu chuẩn. Nó không làm biến mất bước thu/chấm dữ liệu hoặc vấn đề thống kê của việc suy reward từ comparisons.

Định lý trên reward-to-policy map không bảo đảm neural empirical risk minimization trên mọi dataset hữu hạn thu đúng πr của một reward chân lý đã biết. Dữ liệu có thể tách thành components không so với nhau, nhãn có thể separable hoặc không có scalar Bradley–Terry fit tốt. Cả neural optimization lẫn khả năng khái quát vẫn cần kiểm. [DP4](lesson:dpo-coverage) và [DP5](lesson:dpo-noise-evaluation) tính cụ thể các giới hạn này.

## Reference, SFT và protocol dữ liệu

SFT có thể cung cấp initialization và reference phù hợp; đó là một lựa chọn protocol, không phải bằng chứng chosen/rejected đều được sinh từ cùng checkpoint ấy. DPO chuẩn dùng fixed q trong vòng đang xét. Nếu reset reference sau một vòng acquisition, đó là objective/anchor mới cần ghi lại. Một reference rất kém hoặc không tương thích không trở thành neo tốt chỉ nhờ được đóng băng.

Lab tính policy tối ưu, implicit reward, pair probability và objective decomposition trên finite distributions. Nó không fit language model hay so DPO với PPO thực tế. Bài tập là đổi q về uniform trong ví dụ, tự tính πr mới, rồi giải thích vì sao raw reward difference và preference probability vẫn giữ còn generation probabilities đổi. Một lời giải đầy đủ phải ghi assumptions, không chỉ thay số vào sigmoid.

# dpo-gradients
## Viết margin rồi mới đạo hàm

Giữ một pair cùng prompt, A là observed winner và B là loser. Gọi a=logπθ(A|x), b=logπθ(B|x), aq=logq(A|x), bq=logq(B|x). Reference frozen; δ=(a−aq)−(b−bq), m=βδ và loss ℓ=softplus(−m). [S6](lesson:sys-dpo) đã tính bốn log-probs; bài này suy gradient, giải thích initialization/β và phân biệt score coordinates với probabilities sau một optimizer step.

Đạo hàm theo m bằng σ(m)−1=−σ(−m). Vì m=βδ, đạo hàm theo a là −c và theo b là +c, với c=βσ(−m)>0. Theo parameters, ∇ℓ=−c(∇a−∇b). Framework có thể đạo hàm trực tiếp stable logistic loss. Nếu viết lại thành weighted log-prob surrogate, phải đặc tả coefficient/detach để giữ đúng first-order gradient tại điểm đang xét; cùng gradient tại một điểm chưa làm hai loss values hoặc Hessians giống nhau.

$$\nabla_\theta\ell=-\beta\sigma(-m)\left[\nabla_\theta\log\pi_\theta(A\mid x)-\nabla_\theta\log\pi_\theta(B\mid x)\right]$$

## Margin khó và độ bão hòa

Nếu m âm lớn, model xếp observed pair ngược reference-adjusted preference; σ(−m) gần 1 nên c gần β. Nếu m dương lớn, coefficient gần 0. Theo margin coordinate, curvature là σ(m)(1−σ(m)); theo δ là β²σ(m)(1−σ(m)). Những biểu thức này mô tả độ nhạy cục bộ của một pair, không dự đoán norm toàn gradient neural network vì còn phụ thuộc ∇a−∇b.

Một mislabeled pair bị model phản đối mạnh cũng có coefficient gần β. Logistic weighting không tự biết pair nào sai nhãn, nên “harder pair có gradient lớn hơn” chưa đồng nghĩa useful learning signal lớn hơn. Label quality, pair weights và validation phải được xét riêng. Với repeated contradictory labels, phải dùng mô hình nhãn/aggregation nhất quán thay vì coi mỗi winner là chân lý tuyệt đối; [DP5](lesson:dpo-noise-evaluation) có ví dụ finite optimum.

## π bằng reference vẫn có gradient DPO

Khi π=q, cả hai log-ratios bằng 0, m=0 và loss bằng ln2. Nhưng c=β/2, nên một nonidentical pair thường vẫn tạo gradient. Reference matching chỉ làm implicit reward difference ban đầu bằng 0; pair labels chính là tín hiệu muốn đổi policy khỏi reference. Đây là lý do không chờ loss thấp hơn ln2 trước khi DPO có thể học.

Mốc ln2 không tự áp dụng mọi run: actor có thể khác reference ở initialization, có adapters/context/mode khác nhau, hoặc loss có thêm smoothing/auxiliary terms. Một batch có m=0 cũng có thể có total gradient triệt tiêu do các pairs đối nghịch. Nếu A và B là chính cùng completion dưới cùng conditioning và scoring contract, a=b và aq=bq theo mọi θ, margin luôn 0 và parameter gradient bằng 0; không thể học một preference ordering giữa hai bản sao cùng event.

## Vì sao β vừa giống regularization vừa scale gradient?

Trong objective lý tưởng Eπ[r]−β KL(π||q) với reward cố định, β lớn làm optimum gần reference hơn. Trong loss DPO tại checkpoint cố định, c(β)=βσ(−βδ). Đây là một câu hỏi khác. Tại δ=0, gradient coefficient bằng β/2 nên tăng theo β. Khi δ>0, tăng β còn làm sigmoid bão hòa; c có thể tăng rồi giảm. Không suy β lớn luôn làm mọi gradient nhỏ hoặc mọi finite run trôi ít hơn.

Ví dụ fixed δ=3: β=0,1 cho c≈0,0426; β=1 cho c≈0,0474; β=2 cho c≈0,00495. Đây là arithmetic của cùng checkpoint log-ratio gap, không là kết quả training. Khi so các β để tìm optimum empirical, policy cũng đổi theo β, nên không dùng ba số này thay cho phép đánh giá hyperparameter. Giữ training/evaluation budget và báo reference/data/sampling khi so.

Đặt β=0 trực tiếp trong standard DPO loss làm m=0 với mọi θ và gradient bằng 0. Nó không phải một implementation của “bỏ KL và học reward mạnh nhất”. Giới hạn optimum khi β tiến về 0 từ phía dương khác việc thay β=0 vào loss tại finite parameters. Reference-free objective cũng không phải β=0: nó thay reference contribution trong margin theo một thiết kế khác cần nêu rõ.

## β phụ thuộc quy ước đơn vị preference

Bradley–Terry thường viết σ(rA−rB), tương ứng chọn noise temperature bằng 1. Nếu mô hình nhãn được viết σ((rA−rB)/τ) còn objective policy dùng coefficient λ cho KL, substitution tạo coefficient λ/τ trước log-ratio gap. Vì vậy phải giữ quy ước score/noise units khi diễn giải β; không chuyển một con số giữa hai loss conventions rồi coi trade-off hoàn toàn giống nhau. [HF2](lesson:hf-reward) đã nêu reward-scale identifiability và [DP1](lesson:dpo-objective) cho reward equivalence class.

## Score gradient không phải một bảo đảm probability từng câu

a và b là các hàm của cùng normalized model, không phải hai free parameters độc lập. Với một categorical softmax trực tiếp trên complete responses và một pair, ∇z(a−b)=eA−eB: normalizer gradients khử. Nhưng trong autoregressive LLM, các histories khác nhau và weights dùng chung khiến updates tương tác giữa tokens/pairs. Không từ dấu ∂ℓ/∂a kết luận likelihood tuyệt đối của A luôn tăng sau mỗi minibatch.

Ngay cả khi margin tăng, a và b đều có thể giảm nếu b giảm nhiều hơn với reference giữ nguyên. [HF5](lesson:hf-selection) đã minh họa hiện tượng đó; [DP4](lesson:dpo-coverage) xây hai normalized distributions có cùng pair loss nhưng generation mass rất khác. Cũng không suy một unseen completion có parameter-gradient coordinate bằng 0 thì probability nó bất biến: softmax normalization có thể đổi probabilities khi các logits khác đổi.

## Tính ổn định và giữ đúng graph

Dùng softplus/logsigmoid hoặc max(−m,0)+log1p(exp(−|m|)) cho loss ổn định. Tính sigmoid bằng hai nhánh theo dấu để tránh exp tràn; một loss value hữu hạn không tự chứng minh mọi intermediate tensor hợp lệ. Reference scores được giữ frozen, actor forward dùng cho loss phải còn gradient. Tắt gradient cả actor rồi tính đúng bốn scalar chỉ cho một con số, không tạo được optimizer update.

Lab tính loss, curvature và analytic coefficients cho margins/β khác nhau; nó không chạy framework autograd. Bài tập là suy derivative ở actor=reference, sau đó chọn một repeated pair thắng/thua để làm total gradient bằng 0 dù từng pair riêng khác 0. Cuối cùng, viết rõ derivative đang theo m, log-prob score hay parameters và objective nào được giữ cố định. Những distinctions ấy giúp đọc trainer logs mà không gán nhầm chúng thành quality guarantees.
