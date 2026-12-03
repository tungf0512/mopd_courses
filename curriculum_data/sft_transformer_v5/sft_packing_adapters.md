# sft-packing
## Packing là tối ưu layout hay thay objective?

[SF1](lesson:sft-objective) định nghĩa targets; [SF2](lesson:sft-data) định nghĩa spans và data distribution. Bài này gom sequences vào batch mà giữ rõ câu hỏi: muốn học independent conversations hay một continuous stream? Packing có thể giảm padding waste, nhưng ghép IDs và thêm EOS không tự bảo toàn conditional contexts, target boundaries hoặc weights.

Có ít nhất hai semantics hợp lệ nhưng khác nhau. Continuous-stream LM cho token đọc các documents trước trong cùng stream theo causal mask, và học các transitions mà recipe định nghĩa. Independent-example SFT muốn mỗi conversation chỉ đọc context của chính nó, giống chạy riêng rồi tổng loss theo một reduction. Không gọi mọi packing mode là tương đương cả hai cách này.

## Ba thành phần để cách ly examples

Với packed independent sequences, cần sequence boundaries cho attention visibility, target/loss boundaries và position convention. Allowed key j cho query i phải thỏa same_sequence(i,j) và j≤i, thêm validity mask nếu có padding. Chỉ reset position IDs không chặn cross-example attention trong một dense kernel tùy ý; kernel phải nhận segment/block information hoặc hiểu varlen boundaries tương ứng.

Một EOS token là một learned symbol chứ không là một wall trong attention graph. Nếu không có boundary-aware mask/kernel, query trong example B vẫn có thể đọc keys của A. Chỉ mask loss ở boundary cũng không ngăn representations B bị context A ảnh hưởng. Ngược lại, attention cách ly đúng mà vẫn chấm transition EOS_A→BOS_B thì loss chưa giống các examples độc lập.

## Fixture hai sequences có BOS/EOS

Ghép [BOS,A,EOS] và [BOS,B,EOS] thành sáu IDs với segment IDs [0,0,0,1,1,1]. Với objective học content/EOS trong từng sequence, raw target bits là [0,1,1,0,1,1]. Nếu tự shift, target bits thành [1,1,0,1,1]. Logit ở EOS đầu không bị yêu cầu dự đoán BOS của sequence sau; query tại BOS sau chỉ đọc segment sau theo visibility đã định.

Position IDs có thể reset thành [0,1,2,0,1,2] để khớp một unpacked convention. Với cơ chế relative positions phù hợp, một số offset changes có thể không đổi một subcomputation; không từ đó suy mọi architecture/position embedding đều invariant. Muốn packed/unpacked comparison có nghĩa, giữ cùng content, supervision, positions, precision/dropout mode và reduction. Backend numerical differences còn cần tolerance hợp lý nếu tự thực hành.

## Mean theo token và mean theo example chọn weights khác nhau

Gọi Ni là số supervised targets ở example i, Si là tổng token losses của nó. Token mean là ΣSi/ΣNi; example mean là (1/M)Σ(Si/Ni), với Ni>0. Một câu trả lời dài đóng nhiều mass hơn trong token mean. Đây là definition của objective, không mặc định một cách đúng cho mọi task. Không dùng full padded length hay prompt tokens đã ignore làm denominator mà gọi là mean supervised-token loss.

$$L_{\rm token}=\frac{\sum_i S_i}{\sum_i N_i},\qquad L_{\rm example}=\frac1M\sum_i\frac{S_i}{N_i}$$

Ví dụ một response có một supervised loss 2, response khác có ba losses 0. Token mean là 2/4=0,5; example mean là (2+0)/2=1. Nếu packing đổi cách các rows được chia rồi code lấy mean local row means, effective weights có thể đổi dù IDs không đổi. Ghi accounting theo original example và supervised targets, không coi một packed row luôn là một observation gốc.

## Accumulation phải giữ cùng denominator ở cùng weights

Muốn một optimizer update tương đương gradient của một fixed effective batch, các microbatches cần gradients tại cùng parameter values, cùng computations liên quan và denominator đúng. Có thể backward từng loss sum chia total supervised count C của cả update, rồi step một lần. Mean mỗi microbatch rồi lấy mean các means chỉ tương đương global token mean khi counts bằng nhau hoặc đã weighting đúng.

Hai microbatches counts 1 và 3 trong fixture trên cho mean-of-means 1 thay vì global mean 0,5. Nếu framework đã xử lý accumulation/token counts, thêm một lần chia accumulation_steps có thể scale sai. Với DDP averaging qua W ranks, muốn gradient của global token mean từ local sums thì cần accounting phù hợp với phép averaging; PG5 suy chi tiết. Không copy một hệ số W vào mọi trainer bất kể nó đã rescale ở đâu.

Optimizer steps giữa microbatches, dropout randomness, clipping từng microbatch, batch-dependent operations hoặc Adam state updates đều có thể phá exact equivalence của một comparison đơn giản. “Effective batch size bằng nhau” chưa xác định toàn algorithm. Gradient clipping nên ghi thời điểm so với accumulation/unscale; warmup/decay schedule theo steps hay tokens cũng phải cùng đơn vị khi so data layouts.

## Pin source, không đoán theo tên packing

TRL source pin đọc trong bài mang sequence lengths vào collator, tạo per-sequence position IDs, mask labels tại starts và cung cấp boundaries cho varlen kernels. Preprocessing xây labels từ completion/assistant masks trước packing; branch compute_loss dùng valid-label count hoặc denominator được truyền, với các branches khác như smoothing/custom loss tách riêng. Những records này không chứng nhận mọi model/backend sẽ cách ly đúng nếu dùng config bất kỳ.

Một pretokenized dataset hoặc custom collator phải tự giữ fields cần thiết. Nếu bỏ seq_lengths nhưng giữ packed IDs, đó có thể là computation khác. Không cài một flag rồi coi đã chứng minh packed/unpacked equivalence. Bài chỉ đọc source text, không import trainer hoặc chạy GPU. Source pin không là lockfile cho mọi dependency hay guarantee hỗ trợ mọi attention implementation.

## Báo budget và artifact

Báo processed input tokens, supervised target tokens, padding, examples gốc, dropped/truncated samples và optimizer steps riêng. Một batch dài hơn vì nhiều prompt tokens chưa chắc có nhiều learning targets hơn. Trong evaluation loss cũng phải ghi packing/mask convention; generation evaluation nên đo conversation độc lập theo use case, không cho model vô tình đọc answer của example khác.

Lab xây boundary visibility/shifted masks và tính reductions/accumulation accounting bằng finite arrays, không thực thi DDP hoặc upstream. Artifact là packed layout có sequence IDs, positions, targets/masks, numerator/counts theo microbatch/rank, gradient-reduction convention và schedule. Mục tiêu là biết chính xác packing đang tiết kiệm layout hay đồng thời thay context/weights, trước khi đọc một speedup thành quality improvement.

# sft-adapters
## LoRA giới hạn dạng update, không định nghĩa toàn bộ SFT

SFT chọn objective/data; full fine-tuning, LoRA và các PEFT methods chọn Parameters nào được học và cách parameterize update. [B4](lesson:b-sft) đã có ΔW hạng thấp và counterexample rank thấp nhưng norm lớn. Bài này suy gradients, hiểu frozen-base memory, merge/quantization và thiết kế đánh giá để chọn recipe thay vì coi LoRA luôn rẻ nhất hoặc luôn đủ.

Theo column-vector convention, h=W0x+sBAx, W0 có [d,k], A có [r,k], B có [d,r], s=α/r trong original LoRA scaling. W0 frozen, A/B trainable. Thay d·k weights bằng r(d+k) adapter Parameters cho ma trận ấy. Tổng model còn embeddings/norms/heads hoặc modules khác được chọn train; phải đếm actual trainable Parameters, không nhân một tỉ lệ LoRA lên mọi tensor.

## Suy gradients và đọc initialization

Gọi u=∂L/∂h có [d]. Từ chain rule, ∂L/∂B=s·u(Ax)ᵀ và ∂L/∂A=s·(Bᵀu)xᵀ. Gradient về input x còn chứa W0ᵀu và adapter path; W0 frozen không đồng nghĩa cắt graph qua layer. Nếu adapters ở các layers trước cần học, upstream gradient vẫn phải đi qua computations của layers sau.

$$\nabla_B L=s\,u(Ax)^\top,\qquad \nabla_A L=s\,(B^\top u)x^\top$$

Với scalar fixture W0=1,x=2,A=3,B=0,s=1,u=1, output h=2, gradient B=6 và gradient A=0. Original-style init A random/B zero cho ΔW ban đầu 0 nhưng vẫn có một nhánh bắt đầu học. Nếu cả hai thừa số đều 0, cả hai gradients của product đều 0; zero update ban đầu không đồng nghĩa zero mọi factor. Các init/scaling variants có thể khác, phải đọc config/source.

## Rank, scale và optimizer không đổi theo cùng cách

LoRA rank tối đa r của một update matrix chưa giới hạn norm: nhân B với c làm ΔW lớn tùy |c|. Cũng có factorization symmetry B′=B/c,A′=cA cho cùng ΔW khi c≠0, nhưng gradients và optimizer states trong factor coordinates đổi. Cùng update matrix tại một checkpoint chưa có nghĩa hai factorizations cho cùng trajectory SGD/Adam về sau.

Khi gộp hai adapters, tổng ΔW1+ΔW2 có rank không vượt tổng ranks, nhưng chưa chắc giữ được cùng rank nhỏ của từng adapter. Không cộng hai A rồi cộng hai B để mong product bằng tổng updates: (B1+B2)(A1+A2) còn có cross terms B1A2 và B2A1. Muốn weighted merge phải định nghĩa trên updates hoặc dùng một composition/compression method có sai số và scaling rõ. Chỉ cùng base checkpoint chưa chứng minh hai adapters phối hợp sẽ giữ quality của cả hai tasks.

Target modules, rank, scaling, dropout, learning rate, update count và initialization cần tune theo validation. Original paper nghiên cứu một số target matrices; all-linear là một lựa chọn rộng hơn, không là theorem luôn tốt hơn query/value-only ở mọi budget. Một task khó không tự chứng minh intrinsic update rank cao; có thể là data/labels/optimization hoặc coverage. Không đoán LoRA không đủ chỉ từ tên task.

## Frozen weights vẫn tốn memory và computation

Không train W0 thường giảm gradients/optimizer states dành cho W0, nhưng base weights vẫn phải được lưu/đọc và dùng trong forward. Backprop về trainable modules có thể cần activations hoặc recomputation. KV cache dùng cho inference và activation checkpointing khi train là các state/techniques khác nhau. Vì vậy “1% trainable” không có nghĩa “1% tổng VRAM/FLOPs”; S1 có accounting components.

QLoRA giữ frozen base ở dạng quantized storage và dequantize theo compute dtype để học adapters, cùng những choices cụ thể trong paper như NF4/double quantization/paged optimizers. Nó không cập nhật mọi base weight bằng 4-bit SGD và không biến activations/optimizer states của adapters đều thành 4-bit. Memory, throughput và quality phụ thuộc model/lengths/hardware/config; bài không gán một mức tiết kiệm đo được trên máy này.

## Merge có điều kiện và checkpoint có provenance

Ở eval với cùng arithmetic convention và không có stochastic dropout active, Wmerged=W0+sBA cho cùng linear map về mặt toán. Đây là lý do LoRA có thể bỏ extra branches khi deploy bằng merge phù hợp. Dtype/rounding, quantized weights, adapter variants và merge implementation có thể làm khác logits; không bảo đảm bitwise equality hoặc “không chậm thêm” ở mọi serving route. Unmerged adapters còn có chi phí tùy runtime/batching.

Lưu base model revision, tokenizer/template, adapter target modules, rank/scaling/init, trained extra modules và merge status. Load adapter lên base khác có thể trùng shapes nhưng khác semantics. Nếu thêm vocabulary tokens, embeddings/head được train hoặc lưu theo route nào cũng cần nêu, nhất là tied/untied weights ở TF1. Model weights riêng chưa đủ tái hiện preprocessing hoặc resume optimizer.

## Chọn recipe bằng data/task/retention evaluation

Một training record ít supervised tokens không tự cho ít forgetting; LoRA empirical retention phụ thuộc setting như B4 đã nêu. So full fine-tuning và PEFT cần budget có ý nghĩa: same data, target masks, effective supervised tokens, validation/tuning effort và generation protocol, đồng thời báo trainable count/compute. Cùng learning rate cho mọi parameterization cũng không mặc định là comparison tối ưu công bằng.

Theo dõi validation NLL với cùng tokenizer/masks, generation instruction-following/task quality, retention ở domain cũ và các slices quan trọng. Loss thấp hơn chỉ nói better likelihood theo metric ấy; nhiều valid answers có thể không giống single reference. Tách train/calibration/model selection/final test roles, tránh chọn checkpoint liên tục từ final test. Data leakage, demo lỗi và evaluator bias vẫn ảnh hưởng cả full và adapter tuning.

## Artifact và phạm vi thực hành

Lab tính rank-one forward/VJP, parameter counts và eval merge identity bằng scalars/vectors nhỏ, không chạy PEFT, quantization hoặc model training. Hãy giải thích adapter nào nhận gradient ở step đầu, weights nào frozen nhưng computation vẫn thuộc graph, rồi lập memory/quality comparison plan. Artifact gồm objective/data contract từ SF1–SF3 và parameterization/checkpoint/evaluation contract của bài này; không có một rank hoặc learning rate universal thay được chúng.
