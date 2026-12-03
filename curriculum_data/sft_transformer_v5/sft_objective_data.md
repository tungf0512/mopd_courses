# sft-objective
## SFT trước hết là một objective có điều kiện

[B4](lesson:b-sft) giới thiệu instruction tuning và LoRA; [F8](lesson:g1-sampling) đã có next-token/teacher forcing. Bài này suy masked conditional likelihood và đường gradient, vì mask sai có thể làm một run học objective khác mà loss vẫn giảm. SFT là supervised fine-tuning; trong bài ta xét causal chat SFT, không khẳng định mọi bài toán supervised adaptation đều phải dùng assistant-only loss.

Cho prompt x, target completion y=(y1,…,yT), có EOS/end-of-turn theo protocol. Conditional model factorize pθ(y|x)=Πt pθ(yt|x,y<t). Negative log-likelihood của một response là tổng −log các conditional token probabilities. Chia theo token, response hay batch là weighting cần nói thêm; [SF3](lesson:sft-packing) xử lý sự khác nhau ấy.

$$-\log p_\theta(y|x)=-\sum_{t=1}^T\log p_\theta(y_t|x,y_{<t})$$

Nếu bỏ terminal token khỏi target, đang học prefix likelihood hoặc một event stopping khác, không phải mặc định cùng distribution trên complete responses. Với multi-turn data, một raw sequence có thể chứa nhiều assistant targets và những user/tool segments làm context. Chỉ rõ conditional factor nào được tối ưu thay vì gọi mọi token trong conversation là một câu trả lời độc lập.

## Teacher forcing không cần sampling target tokens

Trong teacher forcing, prefix y<t đến từ demonstration. Một causal forward tính logits tại nhiều positions song song vì toàn bộ input tokens đã biết; causal mask ngăn target future lọt vào context. Gradient lấy trực tiếp qua log-softmax/cross-entropy, không cần REINFORCE cho các observed token IDs. Không cần backprop qua thao tác chọn discrete token để fit một fixed supervised dataset.

Tại deployment, prefix sau prompt do model sinh, nên errors có thể đưa nó tới contexts khác training. Đây là một distribution mismatch cần đánh giá; teacher forcing vẫn là cách tính đúng likelihood của data dưới factorization đã chọn. Không gọi nó là một estimator “sai gradient” chỉ vì generation dùng model prefixes. On-policy collection có thể đổi coverage nhưng cũng đổi labels/cost, không bảo đảm tự hết exposure bias.

## Cross-entropy gradient đi từ logits tới context

Với một target k, logits z và p=softmax(z), loss logsumexp(z)−zk có derivative pj−1[j=k]. Ví dụ logits [0;ln2;0] cho probabilities [1/4;1/2;1/4]; target index 1 cho loss ln2 và gradient [1/4;−1/2;1/4]. Đây là derivative theo logits, chưa là mọi probabilities đổi độc lập sau shared-parameter optimizer step.

$$\frac{\partial\ell}{\partial z_j}=p_j-\mathbf1[j=k]$$

Với target mask mt∈{0,1} và denominator C>0 cố định theo batch, gradient của masked mean có thêm factor mt/C. Ignored target làm direct gradient của logit row đó bằng 0, nhưng không có nghĩa hidden states tại input prompt bị detach. Answer logits còn đọc prompt qua attention, nên answer loss vẫn có thể cập nhật embedding/features liên quan prompt và shared backbone.

## Một ví dụ prompt vẫn nhận gradient

Xét toy causal computation có prompt representation u và answer-position logit gap z=w·u. Target class là 1 trong binary classifier, loss softplus(−z); không có direct prediction loss trên prompt. Gradient theo u vẫn bằng −wσ(−z). Với u=w=1, magnitude khoảng 0,2689 và dấu âm. Gradient descent có thể thay u dù prompt target đã mask, vì u là conditioning input của supervised answer.

Đó là chain rule của một model nhỏ, không nói input token IDs là differentiable hay mọi prompt embeddings đều đổi sau mọi step. Nếu base weights frozen trong PEFT, không update các Parameters ấy; vẫn có thể cần truyền gradient qua computation của chúng để học adapters ở các tầng trước. [SF4](lesson:sft-adapters) nối điều này tới memory và LoRA.

## Shift một lần, mask theo target

Giữ raw IDs [BOS,U,A,EOT] và raw supervision bits [0,0,1,1]. Nếu tự dùng inputs=ids[:-1], targets=ids[1:], loss mask phải là [0,1,1], tức raw_mask[1:]. Logit ở U dự đoán A; logit ở A dự đoán EOT. Dùng raw_mask[:-1]=[0,0,1] sẽ bỏ target A quan trọng đầu tiên. Shapes vẫn khớp nên chỉ nhìn tensor dimensions chưa đủ phát hiện.

Trong API có internal shifting, labels thường giữ cùng token positions với input_ids và đặt ignore_index ở positions không muốn học; model/loss route làm shift bên trong. Không vừa shift dataset rồi lại gọi một loss tự shift. Cũng không áp thêm softmax rồi đưa probabilities vào API cross-entropy vốn nhận logits; primitive ổn định đã kết hợp log-softmax theo convention của nó.

## Những điều supervised loss chưa chứng minh

Train loss giảm có thể là fit formatting, kiến thức cụ thể, shortcut hoặc ghi nhớ. Nó không tự xác nhận factual correctness hoặc instruction-following trên prompts mới. Demo cũng có thể chứa lỗi; SFT likelihood thưởng tái tạo target theo data protocol, không tự kiểm target đúng. Chỉ nhận xét “SFT dạy style” từ một nghiên cứu cụ thể chưa đủ phủ nhận khả năng học nội dung mới khi dataset/model/budget thay đổi.

Một single-reference NLL còn phạt những cách diễn đạt khác reference dù có thể đúng/hữu ích. Validation loss vẫn hữu ích để chẩn đoán underfit/overfit khi tokenizer/masks/distribution cố định, nhưng generation/task evaluation cần phép đo riêng. Không chọn checkpoint chỉ bằng mẫu train nhìn mượt rồi báo thành generalization. [SF2](lesson:sft-data) và SF4 xây protocol data/eval cụ thể.

## Artifact sau bài học

Lab tính softmax CE/gradient, shift mask và prompt-context chain rule bằng standard library; không gọi autograd hay neural training. Hãy viết ba rows input position→target ID→supervision bit→conditional context, rồi giải thích một gradient path qua prompt. Artifact cần có event được học, EOS/EOT convention, teacher-forced context, shift owner, ignore mask, denominator và những metrics sẽ dùng để đo generation riêng.

# sft-data
## Dataset SFT không chỉ là hai cột text

Một record tốt cần task/context, messages theo roles, demonstration target và provenance. Cùng một câu trả lời có thể đúng dưới một system instruction nhưng sai dưới instruction khác. Nếu mất context hoặc đổi tool schema khi serialize, label không còn nói cùng điều người tạo demo đã muốn. [HF1](lesson:hf-data) có nguồn feedback/rubric; bài này tập trung supervised conversation và token-level contract.

Phân biệt raw conversation, rendered text và token IDs. Chat template biến roles/content thành chuỗi điều khiển theo model family; tokenizer biến chuỗi thành IDs. Special tokens và end-of-turn không chỉ là decoration. Template ở inference cần tương thích training/checkpoint contract, gồm generation prefix đúng. Không có một template universal cho mọi causal model; model có thể hỗ trợ nhiều formats nếu chúng nằm trong recipe được học và kiểm định.

## Chọn phần nào được giám sát là quyết định objective

Full-sequence LM loss chấm cả context lẫn replies; completion-only loss chỉ chấm vùng completion của record prompt/completion; assistant-only loss chấm các spans do assistant tạo trong conversation. Ba sets có thể khác nhau. Một completion có nhiều turns/tools không tự bằng một assistant message. Với assistant-only multi-turn SFT, có thể học nhiều assistant spans, hoặc chỉ turn cuối nếu recipe chọn; phải ghi rõ.

Masking user text khỏi direct loss không xóa user context khỏi attention hoặc ngăn gradient từ answers truyền qua context. System/user/tool content vẫn cần có mặt khi nó là evidence cho target. Ngược lại, mask bỏ loss ở tool output có thể phù hợp vì tool không phải model action trong recipe ấy; assistant tool call arguments hoặc structured output có thể chính là targets cần học. Đừng loại chúng chỉ vì không phải văn xuôi trả lời cuối.

## Render spans thay vì đoán bằng marker trong text

Định nghĩa supervision theo renderer/structured messages hoặc token spans được tạo từ template đáng tin, không chỉ tìm chuỗi “assistant” bằng regex trong toàn text. User có thể trích một marker như dữ liệu, và tokenizer có thể split/merge ở boundary. Tokenize(prompt) rồi tokenize(prompt+completion) không phải lúc nào có cùng prefix IDs. Generation prefix/template branches cũng có thể render khác khi đứng riêng so với khi có answer.

TRL source pin được đọc dùng common token prefix cho nhánh prompt-completion, cảnh báo khi tokenized prompt không là prefix của full sequence. Bài không coi lựa chọn fallback đó là bảo đảm semantics đúng cho mọi dataset. Artifact cần kiểm một conversation ngắn có quoted marker/tool segment và ghi target spans thực; nếu boundary lệch, sửa renderer/data contract thay vì cộng một offset tùy ý cho vừa dimensions.

## EOS, EOT và padding không nên bị gộp

EOS toàn sequence và end-of-turn có thể là IDs khác nhau, hoặc do template định nghĩa theo cách riêng. Chỉ append một token theo contract, tránh thêm special tokens lần nữa khi template đã có. Nếu PAD dùng cùng token ID với EOS, mask bằng equality token_id==pad_id có thể vô tình bỏ EOS thật; cần validity/span information từ batching. Training termination và generation stopping cũng cần khớp ý định.

Truncation có thể cắt hết assistant response, cắt mất conclusion hoặc đóng tool JSON dở dang. Một example không còn supervised target cần reject/skip/zero-loss policy rõ và được đếm; không chia denominator 0 hoặc coi context-only batch là một update hữu ích. Nếu giữ partial target, nêu event là prefix; đừng append EOT làm như câu bị cắt đã kết thúc tự nhiên. Dữ liệu dài có thể bị loại chọn lọc theo task, nên ghi counts trước/sau xử lý.

## Chất lượng, diversity và dedup phải gắn với task

“Nhiều data hơn” chỉ có nghĩa khi biết data thêm gì: coverage của tasks/users/languages, độ chính xác demo, độ dài, diversity và duplicates. Nhân đôi một record tăng effective weight của nó nếu sampler không bù, chưa tạo kiến thức độc lập. Dedup hoặc split theo exact strings có thể vẫn để near-duplicates/cùng template solution family ở train/validation. Chọn split unit theo câu hỏi generalization cần đo.

LIMA nghiên cứu curated small-data instruction tuning và nêu superficial alignment hypothesis trong setting cụ thể. Nó không chứng minh 1.000 examples luôn đủ, SFT không thể học kiến thức mới hoặc data quantity không bao giờ hữu ích. Demo style, task complexity, base checkpoint và distribution shift đều có thể thay kết quả. Vì vậy dùng quality review và controlled data-size/diversity ablations thay vì biến slogan thành rule.

## Mixtures và selective data tạo training distribution

Nếu sampler lấy dataset j với probability pj và sample trung bình có Tj supervised tokens, global token-mean loss có thể đặt mass khác với equal-example objective. Còn nếu sinh nhiều answers rồi lọc bằng một reward model, tập SFT là distribution sau filtering; nó không tự là data iid từ deployment. [HF5](lesson:hf-selection) đã tách rejection SFT khỏi RL. Lưu generator/filter/checker versions, acceptance rates và label nguồn gốc.

Đừng trộn quality tiers rồi gắn một weight mà không kiểm conflict: các demos có thể đưa hướng dẫn đối nghịch cho cùng context. Một model fit mixture có thể học average hoặc ưu tiên source với mass lớn hơn. Các policy/rubric khác nhau cần context hoặc schema đủ phân biệt khi mục tiêu yêu cầu; không kỳ vọng optimizer tự đoán thứ tự ưu tiên bị mất trong records.

## Source contract và artifact

TRL source pin của bài lấy assistant masks khi template hỗ trợ, xây labels với −100 theo applicable masks và có guard cho skipped preprocessing mang masks nhưng thiếu labels. Đây là branch đã đọc; không khẳng định mọi release/data collator có cùng behavior. Tên field `assistant_only_loss` không thay việc kiểm actual labels sau rendering, tokenization và truncation.

Lab tạo labels từ các masks có sẵn, đếm supervised tokens sau cutoff và minh họa duplicate/source weights; nó không mô phỏng tokenizer hay chat template thật. Artifact cần raw schema, template/tokenizer revisions, role/tool spans, BOS/EOS/EOT/PAD policy, target/attention masks, length/filter counts, split/dedup units và sampling mix. Hãy giải thích từng token được chấm vì sao, trước khi chọn learning rate hay số GPU.
