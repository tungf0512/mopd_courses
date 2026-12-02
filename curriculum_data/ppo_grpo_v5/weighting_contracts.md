# pg-weighting
## Tên thuật toán chưa quyết định một sample nặng bao nhiêu

PPO và GRPO cuối cùng phải biến các token terms thành một scalar để backward. Mean theo token, mean theo response và mean theo prompt có thể đều xuất hiện trong những recipe có chủ đích, nhưng chúng không tự tương đương khi độ dài hoặc số responses mỗi prompt thay đổi. [VR5](lesson:vr-systems), [U1](lesson:u-drgrpo) và [HF4](lesson:hf-ppo) đã nêu khác biệt; bài này suy vì sao nó chạm tới policy-gradient objective và cách giữ đúng trọng số khi chia minibatch hoặc nhiều GPU.

Giữ một batch có B responses, response i có Ti action tokens hợp lệ. Gọi fit là một per-token objective/loss term đã định, gồm hoặc chưa gồm ratio, clipping, KL tùy đặc tả. Các công thức reduction dưới đây chỉ hợp lệ khi cùng nói về fit và cùng masks. Nếu một implementation đã đổi advantage, dùng reward weights khác hoặc scale KL riêng, không thể quy mọi khác biệt thành phép mean cuối cùng.

## Bốn phép reduction cần gọi tên

Mean từng response rồi mean batch là (1/B)Σi[(1/Ti)Σt fit]. Global token mean là Σit fit/ΣiTi. Mean sequence sums là (1/B)Σit fit. Một fixed-budget scale có thể là (1/BK)Σit fit với K cố định, chẳng hạn generation budget trong protocol đã ghi. Hai dạng cuối khác nhau bằng một hằng số khi B,K cố định; hai dạng đầu thường tạo weighting phụ thuộc sampled lengths.

$$L_{\rm response}=\frac1B\sum_i\frac{\sum_t f_{i,t}}{T_i},\qquad L_{\rm token}=\frac{\sum_{i,t}f_{i,t}}{\sum_iT_i},\qquad L_{\rm fixed}=\frac{\sum_{i,t}f_{i,t}}{BK}$$

Ví dụ response A có một valid token với loss 2; B có ba valid tokens đều loss 0. Response mean bằng 1, global token mean bằng 0,5. Nếu K=4, fixed-budget mean bằng 0,25. Đây là các số tự tính của cùng fixture, không là loss benchmark. Khi so gradient norms hoặc learning rates, ghi cả scale lẫn relative weighting; đổi một scalar chung có thể tương tác với Adam, gradient clipping và các penalty không được scale cùng.

## Vì sao outcome reward đi với tổng scores của sequence?

Với một prompt cố định, reward R(y) không phụ thuộc θ và distribution sequence πθ(y), gradient expected reward là E[R(y)∇logπθ(y)]. Chain rule của joint probability cho ∇logπθ(y)=Σt∇logπθ(yt|h_t). Vì vậy outcome reward nhân tổng token scores trong estimator cơ bản. Nhân thêm 1/T(y) không phải một baseline vô hại: T phụ thuộc response được lấy mẫu. Nó thay contribution của các trajectories, ngay cả khi không đạo hàm qua chính length rời rạc.

Nếu chưa baseline và chưa clipping, E[(R/T)∇logπ] là gradient của expected length-normalized reward E[R/T] dưới assumptions thích hợp. Sau khi thêm một baseline b(prompt), E[((R−b)/T)∇logπ] còn chứa −b∇E[1/T], không tự triệt tiêu. Một baseline action-independent trước weighting trở thành action-dependent effective coefficient sau weighting. Muốn giữ baseline invariance của expected total reward phải phân tích đúng estimator, không chỉ gắn nhãn b là value function.

## Một phản ví dụ không cần mô hình ngôn ngữ

Xem hai complete responses A/B như hai actions của một bandit. A dài 1 token và nhận reward 1; B dài 2 tokens và nhận reward 0. Probability A bằng 1/2, nên score theo logit chọn A là +1/2 khi A và −1/2 khi B. Gradient expected raw reward bằng 1/4. Dùng baseline b=1/2 và sequence-sum score vẫn cho cùng 1/4.

Nếu chia coefficient của từng response cho actual length, expected update trở thành (1/2)(1/2)(1/2)+(1/2)(−1/4)(−1/2)=3/16. Nó khác 1/4 dù baseline vốn không phụ thuộc action. Bỏ baseline lại cho 1/4 trong riêng fixture này, vì response dài có reward 0. Sự trùng tình cờ đó không phục hồi một định lý chung. Ví dụ nhấn mạnh cần nêu objective trước khi gọi length normalization là “chỉ để ổn định số học”.

## Prompt mean khác response mean khi G thay đổi

Nếu mỗi prompt có cùng G và mọi response được giữ, mean responses có thể khớp mean prompt-group means. Nếu prompt x có Gx khác nhau, mean toàn responses cho prompts có nhiều responses trọng số lớn hơn. Dynamic sampling, bỏ nhóm đồng hạng, retry parser/checker và giới hạn budget còn có thể đổi distribution được giữ. Những lượt sinh bị loại vẫn tiêu compute; chúng phải nằm trong accounting dù không vào actor loss.

Group statistics phải được tính trên đúng members của prompt trước khi tách minibatch. Chia nhóm sang hai devices rồi standardize riêng từng nửa tạo các advantages khác nhóm đầy đủ. Recompute mean/std theo mỗi minibatch không tự là cùng GRPO objective. Ghi group ID, response ID, behavior version, reward components và convention cho singleton/constant group; [PG3](lesson:pg-group-statistics) cho nền toán của các quyết định này.

## Mean của local means có thể sai trọng số toàn batch

Giả sử rank 0 giữ numerator S0=2 với D0=1 valid token; rank 1 giữ S1=0 với D1=3. Global token mean là (S0+S1)/(D0+D1)=0,5, còn mean hai local means bằng (2+0)/2=1. Vấn đề không biến mất khi cả hai ranks đều gọi hàm tên masked_mean. Denominator phải phản ánh objective toàn batch chứ không chỉ tensor đang có trên device.

Nếu cơ chế distributed training lấy average gradients trên W ranks, và muốn global loss ΣrSr/Dglobal với Dglobal đã xác định, có thể dùng local objective W·Sr/Dglobal trước bước average đó. Đây là phép đại số cho đúng reduction convention; framework có thể dùng sum hoặc thêm accumulation scale riêng. Không áp một hệ số W máy móc khi chưa biết cơ chế reduce thật. Counts/masks thuộc batch cố định trong phép backward, không phải các biến continuous để học.

Gradient accumulation qua microbatches cũng cần cùng logic. Sum các numerators rồi chia global denominator, hoặc scale mỗi microbatch bằng denominator chung, nhắm cùng objective khi weights không đổi giữa forwards. Mean các microbatch means có token counts khác nhau thì không. Nếu step sau từng minibatch, actor đã thay đổi; đó là lịch optimization khác, không chỉ một cách chia bộ nhớ cho cùng gradient. [PG2](lesson:pg-clipping) giải thích vì sao phân biệt này còn ảnh hưởng ratio và clipping.

## Mask, EOS, value targets và các loss phụ

Prompt tokens, PAD, EOS thật và response bị cắt phải có semantics đã ghi. EOS được sinh là một action; PAD không phải action. Packed responses cần chặn attention/GAE recursion đúng ranh giới thay vì chỉ mask final loss. Target critic/advantage thường được giữ cố định trong PPO surrogate đã chọn; normalize hoặc clip targets là các biến đổi cần nêu riêng. [KD4](lesson:kd-contracts) mô tả indexing/scoring contract, còn R10/HF4 xử lý value targets và bootstrap.

Không chia KL penalty bằng token mean trong khi actor term dùng response mean rồi gọi β có cùng ý nghĩa với một recipe dùng cùng reduction cho cả hai. Reward scaling, std normalization, entropy coefficient và gradient clipping có thể đổi trade-off. Để so PPO với GRPO, báo objective/reduction, realized valid tokens, số prompts/groups, số optimizer steps, generation/checker cost và quality metrics độc lập. Một actor loss giảm không chứng minh expected reward hoặc verifier robustness đã tăng.

## Artifact trước khi nối trainer

Lab tính các reductions, weighting qua ranks và counterexample length/baseline trên fixtures; không chạy DDP, trainer hoặc LLM. Hãy nộp một bảng cho batch khác độ dài: từng token có mask, score, advantage, ratio và loss numerator nào; denominator dùng chung ở đâu; group statistics được tính trước hay sau split; weights đổi lúc nào. Sau đó chỉ ra một phép chia batch giữ nguyên gradient population được nhắm tới và một phép chia làm đổi objective. Đây là bằng chứng hiểu cơ chế, không phải một chứng nhận tái lập training.
