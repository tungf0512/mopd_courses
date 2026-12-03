# rm-scorer
## Từ transformer tới một scalar có hợp đồng rõ ràng

[HF2](lesson:hf-reward) đã suy Bradley–Terry và gradient theo hai scores. Bài này đi từ score đó tới model thật: input nào được chấm, hidden state nào đi vào head, loss cập nhật phần nào và vì sao centering không tạo ra chất lượng tuyệt đối. Reward model là một predictor học từ protocol nhãn, khác actor dự đoán token và khác critic dự đoán return.

Một kiến trúc thường dùng transformer tạo hidden states h1,…,hT từ prompt cộng completion, rồi lấy rφ(x,y)=wᵀhκ+b ở vị trí κ đã định. Head có một output thực, không cần sigmoid riêng ở cuối. Sigmoid nằm trên hiệu hai rewards khi fit pair likelihood. Nếu ép từng reward vào [0,1] trước khi lấy hiệu mà vẫn dùng sigmoid hiệu, gap bị giới hạn trong [−1,1], không còn biểu diễn được mọi Bradley–Terry probabilities.

$$r_\phi(x,y)=w^\top h_\kappa(x,y)+b,\qquad p_\phi(W\succ L|x)=\sigma(r_W-r_L)$$

Ví dụ một sigmoid head bị chặn chỉ cho pair probabilities trong khoảng σ(−1) tới σ(1), xấp xỉ 0,269–0,731; target repeated preference 0,9 không thể fit chính xác theo convention này. Điều đó không cấm mọi bounded reward architecture: nó yêu cầu đổi likelihood/scale có chủ đích và ghi rõ. Một score không bị chặn cũng chưa là xác suất đúng hoặc đơn vị hữu ích đã hiệu chuẩn.

## Pooling, padding và EOS là một phần của model

κ có thể là EOS, token hợp lệ cuối, hoặc một pooling operation khác. Phải định nghĩa nó cùng tokenizer, chat template, attention mask và position IDs. Với right padding, count(mask)−1 cho đúng last index khi valid tokens bắt đầu từ 0 liên tục. Với left padding, công thức đó sai; cách tổng quát theo mask là lấy chỉ số lớn nhất có mask bằng 1. Nếu mask rỗng, phải từ chối hoặc có protocol riêng.

Một fixture có token hidden values [2;3;99;99] và mask [1;1;0;0]. Last-valid scalar với w=1,b=0 là 3, còn lấy cột cuối cho 99. Left-padded [99;99;2;3] với mask [0;0;1;1] vẫn phải lấy 3. Đây chỉ là indexing trên hidden states đã cho; không chứng minh padding invariance của transformer thật. Model còn cần attention/position handling nhất quán và inference mode phù hợp.

Đừng dùng token ID khác PAD làm mask duy nhất khi PAD trùng EOS: một EOS thật có thể bị bỏ nhầm. Xác định EOS được thêm bởi template hay preprocessing, tránh thêm hai lần. Khi output bị cắt vì budget, token cuối của prefix bị cắt không tự có nghĩa end-of-response. Nếu bỏ phần chứa lỗi hoặc phần khiến người chấm ưu tiên rồi giữ label cũ, ta đã đổi event của nhãn.

## Đạo hàm từ pair đi qua head và backbone

Đặt d=rW−rL và nhãn winner-first. Với ℓ=softplus(−d), ∂ℓ/∂d=−σ(−d). Khi hai responses dùng chung linear head, gradient theo w là −σ(−d)(hW−hL); còn gradient theo global bias b bằng 0 vì b khử. Với backbone trainable, gradient còn đi qua hidden states. Frozen backbone chỉ train head là một lớp model hạn chế khác full fine-tuning hoặc LoRA.

$$\nabla_w\ell=-\sigma(-d)(h_W-h_L),\qquad \frac{\partial\ell}{\partial b}=0$$

Nếu hW=2,hL=1,w=0,b=7, thì d=0, loss=ln2, gradient w=−0,5 và bias bằng 0. Đây là partial derivatives của toy linear head, không bảo đảm mọi neural pair cải thiện đồng thời sau minibatch. Với nhiều pairs cùng responses, có thể reuse forward scores và cộng gradients đúng weights; phải giữ pair identities và thứ tự concatenation để không ghép chosen của prompt này với rejected của prompt khác.

## Centering khác calibration và khác scale normalization

Pair likelihood không nhận dạng một offset chung cho cùng prompt. Post-hoc trừ một bias c làm các scores dễ so log hơn nhưng không đổi pair probabilities. InstructGPT có một bước đặt mean score trên demonstrations về 0 trước RL; đó là convention theo reference set, không biến 0 thành ranh giới đúng/sai. Đổi reference set có thể đổi bias mà các preference predictions giữ nguyên.

Một regularizer như α(rW+rL)² không chỉ đổi cách in log: nó thêm gradients khi train. Với cặp scores m+d/2 và m−d/2, penalty bằng 4αm², derivative theo m là 8αm. Trong free two-score coordinates nó neo midpoint; với shared features và nhiều edges nó có thể tương tác cả fitting gaps. Nó khác bình phương global batch mean: các midpoints +1 và −1 có global mean 0 nhưng mean pair penalty vẫn dương.

Chia rewards cho standard deviation còn đổi gaps, Bradley–Terry probabilities và trade-off reward/KL nếu đưa vào policy objective. Muốn chỉ calibration probability thì ghi temperature riêng; muốn đổi reward mà giữ ideal reward-minus-KL optimum thì cần xem scale β ở HF3. Không gọi mọi thao tác centering/whitening là một gauge transformation không ảnh hưởng học.

## Đọc source đúng phần đã xác minh

TRL source pin của bài yêu cầu sequence classifier một output; collator nối toàn bộ chosen rồi toàn bộ rejected, giữ attention masks. Compute loss chia logits thành hai nửa, dùng standard pair loss hoặc optional margin, và có optional mean-square pair-sum centering. Pooling cụ thể nằm trong model class, không được suy chỉ từ trainer. Đây là source text đã đọc, chưa chạy upstream hay xác minh mọi model family.

Ở pin này, preprocessing cho dữ liệu chưa tokenized thêm EOS trong nhánh non-conversational, áp template cho conversations, và lọc cặp vượt max_length thay vì tự cắt trong đoạn đã đọc. Một release hoặc đường dữ liệu pretokenized khác có thể khác. Lab chỉ minh họa pooling/mask, analytic head gradient và hai loại centering. Artifact cần nộp là schema input→tokens→mask→index→scalar→pair loss, kèm weights/backbone/head versions và một ca empty/truncated completion xử lý rõ.

# rm-observations
## Chọn likelihood theo điều người chấm thật sự cung cấp

Pair preference, full ranking, tie và điểm rubric không là cùng một observation. [HF1](lesson:hf-data) đã nêu sự phụ thuộc khi bẻ ranking thành pairs; [HF2](lesson:hf-reward) có binary BCE. Bài này viết likelihood cho ranking và tie, tính ví dụ nhỏ và giải thích vì sao cùng tên reward modeling chưa đủ xác định statistical objective.

Gọi scores rA,rB,… cho các candidates cùng prompt. Bradley–Terry đặt P(A≻B)=exp(rA)/(exp(rA)+exp(rB)). Nó mô tả binary choice với temperature cố định. Nếu có một ranking đủ K candidates, có thể chọn model Plackett–Luce: chọn item đầu theo softmax trong toàn set, bỏ nó, rồi chọn tiếp theo softmax trên set còn lại. Đây là giả định sequential choice, không là định luật mọi người xếp hạng.

## Full ranking và composite pair loss

Với ranking i1≻i2≻…≻iK, probability PL là tích exp(r_it)/Σj≥t exp(r_ij), t=1,…,K−1. Negative log-likelihood là tổng log-sum-exp của mỗi suffix trừ score item được chọn. Last singleton có probability 1 nên không cần thêm term. Khi K=2 công thức rút về Bradley–Terry.

$$P_{\rm PL}(i_1\succ\cdots\succ i_K)=\prod_{t=1}^{K-1}\frac{\exp(r_{i_t})}{\sum_{j=t}^{K}\exp(r_{i_j})}$$

Cho strengths exp(r)=[3;2;1]. Ranking A>B>C có PL probability (3/6)(2/3)=1/3, NLL=ln3. Nếu nhân probabilities của ba pair A>B,A>C,B>C ta được (3/5)(3/4)(2/3)=3/10, khác 1/3. Pair-breaking có thể là composite objective hữu ích; nó không bằng full-ranking likelihood chỉ vì dùng cùng scalar scores. Các binary pair marginals hợp với PL vẫn không làm các events pair độc lập.

Có thể suy cả gradient PL trong ví dụ. First choice A trong set A/B/C cho derivative theo ba scores là [3/6−1;2/6;1/6]=[−1/2;1/3;1/6]. Second choice B trong set B/C thêm [0;2/3−1;1/3]. Tổng gradient theo rA,rB,rC là [−1/2;0;1/2]. Các contributions tới B triệt tiêu ở chính fixture này; không phải một theorem rằng item giữa luôn không học. Gradient tổng bằng 0 theo common-offset direction, phù hợp likelihood chỉ phụ thuộc score differences. Nếu đổi sang composite pair objective hoặc mean khác, gradient cũng cần suy lại.

Nếu mỗi prompt có K khác nhau, mean mọi pairs ưu tiên prompts tạo nhiều edges. Prompt-mean của pair-means là một weighting khác. Giữ group IDs khi split và khi tính uncertainty; ba edges suy từ một ranking không thành ba người đánh giá độc lập. Reuse candidate forwards là tối ưu compute có thể hợp lệ; đổi weights hoặc chia correlated edges qua nhiều optimizer updates là thay training schedule cần báo.

## Tie target 0,5 không dự đoán một tie event

Dùng binary soft target z=0,5 cho tie tạo loss −0,5logp−0,5log(1−p), thích hợp khi muốn ép binary preference score về cân bằng. Nhưng output vẫn chỉ có A/B, không có P(tie). Dataset mọi người đều chọn hòa và dataset một nửa chọn A, một nửa chọn B có thể cùng soft target mà nghĩa xã hội khác nhau. Abstention do thiếu thông tin là observation thứ tư về protocol, không tự là hòa.

Nếu cần dự đoán hòa, có thể dùng Davidson extension ba outcomes. Đặt u=exp(rA),v=exp(rB), tie strength 2ν√uv với ν≥0, denominator Z=u+v+2ν√uv. Probabilities A thắng, B thắng và hòa lần lượt u/Z,v/Z,2ν√uv/Z. Bài dùng đúng convention 2ν của Newman §6; nguồn khác có thể hấp thụ 2 vào parameter nên không chuyển giá trị ν bằng tên.

$$P_A=\frac{u}{Z},\quad P_B=\frac{v}{Z},\quad P_T=\frac{2\nu\sqrt{uv}}{Z},\qquad Z=u+v+2\nu\sqrt{uv}$$

Khi u=v và ν=1, probabilities là [1/4;1/4;1/2]. Binary tie target ở cùng equal scores vẫn cho [1/2;1/2] cho A/B: đó là hai event spaces. Trong Davidson, probability A thắng có điều kiện không hòa bằng u/(u+v); đừng nhầm nó với unconditional P_A. MLE cho tie frequency cần observations tie thật cùng coverage phù hợp; model này cũng có assumptions và không phân biệt mọi nguyên nhân người ta chọn hòa.

## Điểm rubric không mặc định là interval utility

Một nhãn 1–5 có thể chỉ biểu diễn thứ tự mức đánh giá, hoặc có rubric định nghĩa khoảng cách đủ để dùng regression. MSE tới ratings là một objective khác BCE tới comparisons; chọn nó là giả định về target/units/noise, không phải phép đổi column vô hại. Model ordinal có thể parameterize probabilities qua ordered thresholds; nếu triển khai, cần likelihood và constraint thresholds riêng. Không coi hiệu 5−4 là cùng utility gain với 2−1 nếu protocol không hỗ trợ.

Nhãn “A tốt hơn nhiều” cũng không tự cho numeric gap γ=1 hay 2 trong margin loss. Optional margin trong trainer là một biến đầu vào phải có meaning/scale rõ. Nó dịch logistic loss, không là probability hoặc finite target giống squared IPO. [SP1](lesson:simpo-objective) và [IP2](lesson:ipo-estimation) giúp đối chiếu hai cơ chế ấy.

## Giới hạn scalar choice model và artifact

PL/BT dùng một bộ scores chung; nó không biểu diễn chính xác mọi cycles, context effects hoặc mixture preferences. Đổi candidate set hoặc nhóm người có thể đổi pattern ngoài assumptions. Đây là lý do cần residual checks, repeated comparisons và held-out slices, không phải lý do mọi pair objective đều vô dụng. [RM5](lesson:rm-multiobjective) phân tích criterion/user mixtures thay vì gọi toàn bộ disagreement là label noise.

Lab tính PL, composite pair product và Davidson probabilities bằng finite sums; không fit neural model. Hãy liệt kê sáu rankings của ba candidates, kiểm bằng tay probabilities PL cộng thành 1, rồi đối chiếu pair product của một ranking. Artifact cần ghi observation unit, event space, ties/abstain policy, likelihood, pair/prompt weights và split groups. Accuracy/NLL phải đánh giá cùng event definition; không so trực tiếp một binary decisive-only metric với ba-outcome accuracy rồi kết luận scorer nào tốt hơn.
