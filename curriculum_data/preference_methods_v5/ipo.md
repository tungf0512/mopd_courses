# ipo-objective
## IPO là Identity Preference Optimization

Chữ I trong IPO nói tới identity mapping trong khung Ψ-preference optimization, không phải chỉ một mẹo thay sigmoid bằng bình phương. [DP1](lesson:dpo-objective) đã nối reward, reference và Bradley–Terry của DPO; [DP4](lesson:dpo-coverage) đã phân tích deterministic preferences. Bài này bắt đầu từ mục tiêu xác suất thắng một đối thủ lấy từ distribution đã chọn, rồi suy policy tối ưu và vị trí của squared-loss estimator.

Giữ prompt x cố định và finite response universe Y. Gọi q là reference, μ là distribution lấy đối thủ/candidates và p(A≻B) là probability A được thích hơn B theo protocol nhãn. Giả sử p(A≻B)+p(B≻A)=1 và p(A≻A)=1/2 theo tie convention. μ không nhất thiết bằng q; một cái chọn đối thủ, một cái làm neo regularization. Chưa cần giả định tồn tại scalar Bradley–Terry reward fit mọi pair probabilities.

## Tối đa xác suất thắng đối thủ nào?

Đặt gμ(y)=Ez~μ[p(y≻z)]. Đây là expected win probability của response y đối với đối thủ từ μ. Identity-Ψ objective tối đa Eπ[gμ]−τ KL(π||q), với τ>0. Nếu thay Ψ(p) bằng logit(p), đó là một lựa chọn objective khác; khi preference probability gần 1, logit có thể rất lớn, còn identity score gμ luôn trong [0,1]. Đây là một khác biệt về mục tiêu, không chỉ scale gradient của cùng DPO loss.

$$g_\mu(y)=\sum_z\mu(z)p(y\succ z),\qquad J_{\rm IPO}(\pi)=\mathbb E_{y\sim\pi}[g_\mu(y)]-\tau D_{\mathrm{KL}}(\pi\Vert q)$$

Với q dương trên finite universe và tối ưu trên mọi distributions, áp dụng dẫn xuất reward-minus-KL ở HF3 cho reward gμ được π*(y) tỷ lệ q(y)exp(gμ(y)/τ). Vì gμ hữu hạn và τ>0, optimum này có support của q. Nó chưa phải cam kết mọi neural trainer hữu hạn, dữ liệu thiếu coverage hoặc numeric probabilities đều giữ được mọi output.

## Cặp xác suất 0,8 không biến thành generation 0,8

Cho hai responses A/B, μ uniform, q uniform và p(A≻B)=0,8. Self-comparisons nhận probability 0,5 nên gμ(A)=0,65 và gμ(B)=0,35. Với τ=1, policy odds A/B bằng exp(0,3), nên π*(A)=σ(0,3)≈0,5744. Probability thắng comparison 0,8 khác generation probability 0,5744; IPO còn trả giá KL và tối ưu expected wins đối với μ.

Nếu dùng DPO với Bradley–Terry fit chính xác pair rate ấy, q uniform và coefficient bằng 1 trong convention của DP1, policy odds là 4, cho π(A)=0,8. Hai kết quả khác nhau không chứng minh một phương pháp sai: objectives và transforms khác nhau. Số τ của IPO cũng không nên được chuyển sang β của SimPO/KTO như cùng một đơn vị hyperparameter.

Khi p(A≻B)=1 trong cùng ví dụ, gμ(A)−gμ(B)=1/2 và π*(A)=σ(1/(2τ)), hữu hạn khi τ>0. Trong contrast, unregularized empirical logistic fitting cho hard pair có thể đẩy margin tới vô hạn như DP4 đã nêu. Finite target của IPO giúp thấy regularization ở setting này; nó không chứng minh IPO loại mọi overfitting, label errors hoặc regressions trên tasks thật.

## Đổi distribution đối thủ là đổi câu hỏi

Với nhiều candidates, gμ phụ thuộc μ. Một response thắng rất tốt một nhóm đối thủ nhưng kém nhóm khác có thể đổi thứ hạng khi μ đổi weights. Dataset từ một generator khác hoặc filtering winners có thể đổi effective opponent distribution. Vì thế cần báo candidate source, pair sampling và prompt weighting, không chỉ q và τ. Cùng reference không xác định duy nhất tiêu chuẩn “thắng ai”.

Một ví dụ cyclic: A thắng B, B thắng C, C thắng A đều probability 0,8; μ uniform trên ba responses. Mỗi candidate có một đối thủ mạnh, một yếu và một self tie nên gμ đều bằng 0,5. Objective identity ở đây chọn π*=q. Nó không tìm được một deterministic response thắng mọi đối thủ, vì preference system ấy vốn không có. Maximize wins đối với fixed μ cũng chưa đồng nghĩa giải một minimax/Nash game với đối thủ thay theo policy.

## Từ closed form tới log-ratio gap

Đặt fπ(y)=log[π(y)/q(y)] và hπ(y,z)=fπ(y)−fπ(z). Tại optimum, h*=(gμ(y)−gμ(z))/τ vì normalizer chung khử. Do vậy có thể dựng một root-fitting objective bằng expectation bình phương residual trên y,z lấy từ μ. Khi cùng support và đủ coverage theo setting của paper, logits tự do cho một quadratic có nghiệm policy duy nhất; common logit offset không đổi policy.

$$h_\pi(y,z)=\log\frac{\pi(y)q(z)}{\pi(z)q(y)},\qquad L_{\rm root}(\pi)=\mathbb E_{y,z\sim\mu}\left[\left(h_\pi(y,z)-\frac{g_\mu(y)-g_\mu(z)}{\tau}\right)^2\right]$$

Đây là statement trên distributions/logits của finite problem, không là chứng minh loss convex theo mọi transformer weights. Nếu μ không phủ support q, hoặc comparison graph thiếu components, kết luận nhận dạng thay đổi. [DP4](lesson:dpo-coverage) vẫn áp dụng về labeled coverage và unseen mass. Một squared loss tự nó không thu thêm nhãn ở responses chưa được so.

## Vì sao vẫn cần bài về sampled estimator?

gμ là population quantity chưa biết. Thay một label Bernoulli của đúng pair vào gμ(y)−gμ(z) không phải một equality có điều kiện theo pair. Paper dùng symmetry của iid candidates và additive gap hπ để chuyển population objective sang một sampled loss, tới một constant không phụ thuộc policy. [IP2](lesson:ipo-estimation) suy tại sao target winner-first thành 1/(2τ), thay vì đoán nó từ tên IPO hoặc coi target đó là probability thắng.

Trong language model, h theo derivation này dùng sequence log-probabilities. Một implementation dùng mean token scores phải được ghi như một convention triển khai cần đối chiếu riêng, không tự kéo mọi theorem sequence-level sang nó. Reference cũng vẫn có mặt; IPO không phải reference-free chỉ vì không train explicit reward network. Lab tính gμ, π* và objective trên finite matrices, không train model. Bài tập là thay μ trong một matrix preferences ba actions rồi giải thích objective đang ưu tiên loại opponents nào.

# ipo-estimation
## Đọc target 1/(2τ) đúng nghĩa

Sampled IPO thường viết loss của observed winner W và loser L là [hπ(W,L)−1/(2τ)]², với h là policy/reference log-ratio gap. [IP1](lesson:ipo-objective) cho population objective gμ và closed form; bài này suy sampled target, gradient và các assumptions cần giữ khi chuyển sang dataset thực. Không diễn giải target finite này như một nhãn probability hoặc hard bound cho mọi neural policy ratio.

Trong setting derivation, candidates y,z được lấy iid từ cùng μ và I(y,z) là binary preference observation với mean p(y≻z). hπ(y,z)=fπ(y)−fπ(z) có tính phản đối xứng. Paper khai thác cả hai properties để chứng minh một expected squared-label objective tương đương root objective tới constant policy-independent. Nếu pair được lọc theo reward, lấy từ hai generators khác nhau hoặc reweight tùy tiện, assumptions đó cần xét lại; không chỉ vì records vẫn có chosen/rejected mà mọi population interpretation giữ nguyên.

Có thể nhìn trực tiếp cross term của phép bình phương: dưới iid μ và complementary preferences, E[hπ(y,z)I(y,z)]=E[hπ(y,z)(gμ(y)−gμ(z))]. Hai objectives có cùng E[h²] và cùng cross term; phần target bình phương còn lại không phụ thuộc policy. Equality này ở mức expectation trên các pairs, không nói I(y,z)=gμ(y)−gμ(z) tại từng record. Nếu một dataset thay pair sampling distribution, cần suy lại equality thay vì mặc định squared loss vẫn ước lượng đúng cùng population objective.

## Hoàn chỉnh đối xứng rồi rút gọn

Một observed winner-first pair cung cấp hai orientations: (W,L,I=1) và (L,W,I=0). Vì h(L,W)=−h(W,L), trung bình hai squared terms là một nửa [(h−1/τ)²+h²]. Hoàn thành bình phương được (h−1/(2τ))²+1/(4τ²). Hạng cuối không phụ thuộc π, nên có thể bỏ khi lấy gradient/minimizer. Không phải hẳn giá trị hai loss giống nhau.

$$\frac12\left[(h-\tau^{-1})^2+h^2\right]=\left(h-\frac{1}{2\tau}\right)^2+\frac{1}{4\tau^2}$$

Đặt c=1/(2τ), derivative loss theo h là 2(h−c). Nếu h<c, gradient descent ưu tiên tăng gap; nếu h>c, nó ưu tiên giảm gap dù observed winner chưa đổi. DPO hard-label coefficient không có điểm đổi chiều finite như vậy; nó chỉ bão hòa khi margin đã lớn. IPO vì thế không đơn thuần thay logistic coefficient bằng một constant learning rate.

Ví dụ τ=1, target c=0,5. h=0 cho loss 0,25 và derivative −1; h=0,5 cho loss/derivative bằng 0; h=1 cho loss 0,25 và derivative +1. Đây là derivatives theo gap coordinate, chưa là probability changes sau shared-parameter optimizer step. Squared residual lớn cũng có thể cho gradient lớn ở outlier/mislabeled pair; target hữu hạn chưa là một định lý robust-to-noise phổ quát.

## Repeated pair với hai hướng nhãn

Giữ canonical A/B và gọi h=h(A,B). Nếu A được chọn với probability p, expected sampled loss là p(h−c)²+(1−p)(−h−c)². Derivative cho optimum h*=(2p−1)c. Với p=0,8 và τ=1, h*=0,3, khớp ví dụ IP1 có μ/q uniform. Mỗi observed winner row vẫn có target c, nhưng fit nhiều rows trái chiều không cho h=c cho cả hai hướng cùng lúc.

$$L(h)=p(h-c)^2+(1-p)(-h-c)^2,\qquad h^*=(2p-1)c$$

Ở fixture này minimum loss bằng 0,16, không phải 0, vì có stochastic labels. Không áp sigmoid(h*) rồi gọi đó là empirical preference rate của IPO: loss đang fit squared targets theo mapping khác likelihood Bradley–Terry của DPO. Với q không uniform, policy odds còn nhân qA/qB; h=0 có nghĩa actor giữ reference odds chứ không nhất thiết sinh A/B bằng nhau.

## Các pair targets có thể không đồng thời khớp

Giả sử ba observed edges A>B, B>C và A>C cùng weight, τ=1. Nếu ép gap mỗi edge bằng 0,5, ta đòi hAB+hBC=1 nhưng hAC=0,5, mâu thuẫn additive-score identity. Quadratic least squares chọn compromise. Với reference uniform, scores đại diện [1/3;0;−1/3] cho gaps [1/3;1/3;2/3], residuals [−1/6;−1/6;+1/6] và mean loss 1/36.

Đây là một finite-logit solution có thể tự suy bằng hai biến gaps, không là output training đã được chạy. Shared transformer, pair weights không đều, missing graph edges và optimizer thay đổi kết quả. Một preferred pair bị kéo gap xuống ở một step không tự chứng minh code đảo nhãn; cần đọc residual target và contributions từ các pairs khác.

## Sequence sums và implementation convention

Theoretical hπ ở IP1 là hiệu log-ratios của complete response events, tức sums theo tokens đã chấm. Trong TRL source pin đi kèm đợt này, branch IPO chia chosen/reference-adjusted và rejected scores cho completion lengths trước squared loss. Source comment mô tả đây là convention triển khai đã trao đổi với authors. Bài này tách rõ formula sequence-level khỏi score normalization của branch đã đọc; không gán mọi theorem của một dạng cho dạng còn lại hoặc mọi phiên bản framework.

Nếu hai responses có lengths khác nhau, đổi sum thành mean có thể đổi sign/target interpretation như DP3 đã tính. Loss target còn dùng tham số tên β trong API, trong khi paper gọi coefficient τ; phải map theo formula 1/(2·coefficient), không dựa vào tên chung beta để chuyển hyperparameters giữa DPO/IPO/SimPO/KTO. Reference weights, EOS/masks, truncation và pair reduction vẫn thuộc contract.

## Dataset và phép đo cần giữ

Giữ prompt/candidate identities, directions, pair sampling/weights và nguồn labels. Đừng đảo winner/loser để tạo extra negatives rồi áp lại winner-target c cho cả hai orientations: orientation đảo cần đúng label/objective, nếu không bạn train hai mục tiêu khác nhau. Duplicates và ranking expansions cũng đổi weights nếu được mean như independent rows; HF1/DP5 đã có nền về đơn vị uncertainty và repeated pairs.

Lab tính symmetrized identity, analytic repeated-pair optimum, gap derivatives và triangle compromise, không chạy autograd hoặc neural fitting. Bài tập là thay τ/weights, tự giải lại một two-action case và ghi rõ version/normalization của trainer muốn dùng. Evaluation phải có generation/tasks/retention ngoài train squared loss; target regression tốt chưa đủ nói model đã hữu ích hơn hoặc không quên.
