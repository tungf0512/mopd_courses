# kto-objective
## Từ comparison tới nhãn desirable/undesirable

KTO, Kahneman–Tversky Optimization, học từ từng response có nhãn desirable hoặc undesirable theo một rubric. Nó không đòi mỗi record có cả chosen và rejected cho cùng prompt như DPO. [HF1](lesson:hf-data) đã phân biệt loại supervision; bài này suy utility, reference point và gradient để thấy KTO cũng không phải binary cross-entropy trên một quality classifier thông thường.

Một comparison W được thích hơn L chỉ khẳng định thứ tự trong context được hỏi. Cả hai có thể tốt, hoặc cả hai đều vi phạm rubric. Vì thế biến mọi winner thành desirable và mọi loser thành undesirable là một giả định thêm về nhãn, không phải một phép chuyển đổi bảo toàn ý nghĩa. Paper có thực nghiệm chuyển đổi kiểu này và ghi rõ giả định; không nên biến lựa chọn thực nghiệm thành định nghĩa của human feedback.

Ví dụ câu hỏi yêu cầu giải thích an toàn: hai lời giải đều đúng nhưng một bài mạch lạc hơn vẫn có winner/loser. Nhãn loser ấy không nhất thiết là “không nên sinh”. Ngược lại, chọn câu ít sai hơn trong hai câu sai không biến nó thành đáp án chấp nhận được. Cần lưu rubric, annotator context và abstention riêng; thiếu nhãn không đồng nghĩa undesirable. [KT2](lesson:kto-reference) nối sự phân biệt này tới sampling và class weights.

## Log-ratio, reference point và đơn vị

Giữ prompt x và reference policy q frozen. Đặt dθ(x,y)=log[πθ(y|x)/q(y|x)], chưa nhân β. Trong công thức lý tưởng, reference point κθ(x)=KL(πθ(.|x)||q(.|x)) là expectation của d dưới response lấy từ actor hiện tại cho chính prompt ấy. Cần q có support ở các events đang chấm. Đây là complete-response log-ratio, với sum token scores theo scoring contract ở DP3.

$$d_\theta(x,y)=\log\frac{\pi_\theta(y|x)}{q(y|x)},\qquad \kappa_\theta(x)=\mathbb E_{y\sim\pi_\theta(\cdot|x)}[d_\theta(x,y)],\qquad s=\beta\big(d_\theta-\operatorname{sg}(\kappa_\theta)\big)$$

β>0 scale độ nhạy quanh reference point; sg nghĩa stop-gradient trong update KTO đang mô tả. Đừng vừa nhân β vào d rồi lại trừ κ chưa scale mà quên đổi đơn vị. Nếu muốn viết reward r=βd, reference point cùng đơn vị phải là βκ. Cùng chữ beta trong IPO, DPO hay SimPO không bảo đảm cùng tác dụng hoặc cùng giá trị nên dùng.

Reference point ở đây không phải reference model: q là distribution neo để tính log-ratio, còn κ là một scalar baseline về vị trí so sánh. Standard KTO dùng cả hai. “Không cần paired preferences” hoặc “không train reward network” đều chưa có nghĩa reference-free. Các ablations bỏ reference/đặt point bằng 0 phải được gọi đúng recipe riêng, không thay định nghĩa standard KTO.

## Utility giới hạn và loss của hai loại nhãn

Với desirable response, utility là λDσ(s); với undesirable response, utility là λUσ(−s). λD, λU dương là class weights. Loss lấy λ của class trừ utility nên LD=λDσ(−s) và LU=λUσ(s), dùng σ(−s)=1−σ(s). Giảm desirable loss đẩy log-ratio lên so với point; giảm undesirable loss đẩy nó xuống. Đây là signed directions của từng score coordinate, không là bảo đảm probability mỗi câu đổi độc lập sau shared-parameter update.

$$L_D=\lambda_D\sigma(-s),\qquad L_U=\lambda_U\sigma(s)$$

Mỗi class loss nằm giữa 0 và λ tương ứng. Khác negative log-likelihood, nó không lấy −log của sigmoid. Một loss value nhỏ trong hai objectives không so trực tiếp được vì thang đo và curvature khác nhau. Trong KTO cũng không dùng sigmoid(s) như một xác suất đã được hiệu chuẩn rằng con người sẽ chấp nhận response; đó là utility transform cho update này.

KTO lấy cảm hứng reference dependence, diminishing sensitivity và khả năng đặt gains/losses weights bất đối xứng trong prospect theory. Nó không chứng minh mọi annotator tuân theo cùng đường utility, cũng không là toàn bộ mô hình lựa chọn của Kahneman–Tversky với mọi thành phần probability weighting. Không có định luật rằng λU luôn phải lớn hơn λD; weights cần gắn mục tiêu và phân bố nhãn thực.

## Đạo hàm khác binary cross-entropy ở đâu?

Với κ frozen trong backward, derivative theo d là −βλDσ(s)σ(−s) ở desirable và +βλUσ(s)σ(−s) ở undesirable. Magnitude lớn nhất tại s=0, bằng βλ/4; nó nhỏ khi s rất dương hoặc rất âm. KTO do đó giảm nhạy ở cả hai phía rất xa point, kể cả một undesirable đã bị actor tăng mạnh hoặc desirable actor đang đánh giá rất thấp.

$$\frac{\partial L_D}{\partial d}=-\beta\lambda_D\sigma(s)\sigma(-s),\qquad \frac{\partial L_U}{\partial d}=+\beta\lambda_U\sigma(s)\sigma(-s)$$

Cho β=λD=1, κ=0 và desirable có d=−10. KTO loss khoảng 0,99995, derivative khoảng −0,0000454. BCE logistic cho cùng positive target có derivative khoảng −0,99995 và loss khoảng 10. Ở d=0, KTO derivative là −0,25. Đây là tính tay theo coordinate: saturation hạn chế tác động của ví dụ cực đoan nhưng cũng có thể làm hard useful examples học chậm. Chưa thể kết luận robust-to-every-noise hoặc chất lượng tốt hơn BCE/DPO từ riêng shape này.

## Stop-gradient là một phần của thuật toán

κθ theo lý thuyết có phụ thuộc actor, nhưng update KTO được chỉ định không backprop qua reference point. Vì thế derivative vừa suy là derivative của surrogate với point giữ cố định ở bước đó; nó không phải total derivative của mọi expectation có distribution cũng thay theo θ. Point có thể được tính lại giữa các steps mà vẫn detached trong mỗi step. [PG4](lesson:pg-kl-gradients) giúp tách loss value, sampling distribution và graph.

Tại thực hành không enumerate được toàn bộ responses, nên κ được thay bằng batch surrogate. Phải đọc tiếp KT2 trước khi gọi dashboard “KL” là phép đo exact. Lab của bài này chỉ tính utility và analytic derivatives trên finite scores, so với BCE và kiểm sensitivity của weights bằng công thức; không train classifier, không chạy upstream trainer. Bài tập là vẽ ba điểm s=−10,0,+10, tự suy dấu update của hai classes và giải thích vì sao một hard label chưa bảo đảm gradient lớn.

# kto-reference
## Reference point lý tưởng và phép ước lượng đang dùng

[KT1](lesson:kto-objective) đặt κ(x)=Eπ[d(x,y)] với d=logπ/q. Nếu thật sự có iid on-policy samples tại một prompt và scoring đúng, sample mean của d ước lượng KL ấy; individual d vẫn có thể âm. Nhưng dữ liệu desirable/undesirable cố định không phải samples từ actor hiện tại. Tính mean trên các labeled responses chọn lọc rồi gọi là exact KL bỏ qua distribution quan trọng nhất.

Paper dùng một surrogate rẻ hơn: trong microbatch nhiều prompts/responses, xoay outputs để chấm response của record khác dưới prompt hiện tại, tính mean log-ratios và chặn dưới ở 0. Bỏ ghép đúng prompt/output giảm ảnh hưởng lựa chọn riêng good/bad của chính cặp ấy, nhưng không biến output distribution thành actor conditional cho prompt mới. Paper gọi đây là biased surrogate; tên biến KL trong source không xóa bias đó.

$$\widehat\kappa=\max\left(0,\frac1B\sum_{i=1}^B\log\frac{\pi_\theta(y_{j(i)}|x_i)}{q(y_{j(i)}|x_i)}\right),\qquad j(i)\ne i$$

Trong construction xoay batch thông thường cần ít nhất hai records để tránh tự ghép. Đó là yêu cầu của estimator này, không phải định lý mọi implementation KTO phải có cùng microbatch size. Một shared scalar trong batch cũng không bằng κ(x) riêng cho từng prompt. Nó bị ảnh hưởng bởi prompt mix, output lengths, duplicates và cách chia ranks/batches; cần ghi estimator, distribution lấy mẫu, reduction và detach.

## Phản ví dụ hai actions

Cho actor p=[0,8;0,2], reference q=[0,5;0,5]. Hai log-ratios là log1,6≈0,4700 và log0,4≈−0,9163. Exact KL lấy mean theo p là 0,8log1,6+0,2log0,4≈0,1927. Nếu external outputs lại uniform trên hai actions, mean d≈−0,2231; chặn ở 0 cho proxy bằng 0 dù true KL vẫn dương. Đây là exact arithmetic của một proposal mismatch, không là một empirical claim mọi KTO run đều có bias cùng hướng.

Clamp làm expectation của max(0,estimate) không nhỏ hơn expectation của chính estimate chưa clamp, nhưng không bảo đảm proxy lớn hơn true KL. Cũng không có một kết luận variance ordering phổ quát cho mọi data distributions. Không thay KL được báo cáo trong evaluation bằng proxy này rồi suy actor đã giữ khoảng cách nhỏ so với q. Muốn đo divergence cần khai báo sampling/score contract đúng chiều như HF3/PG4.

## Thứ tự reductions có tác động

Với raw batch scores [−2;+1], max(0,mean)=0, còn mean của từng score đã clamp bằng 0,5. Đó là hai reference points khác nhau. Với hai ranks nhận [−2] và [1;1;1], global mean bằng 0,25; mean local means bằng −0,5 rồi clamp cho 0; mean local clamps bằng 0,5. Đừng gán cùng tên “global KL” cho ba phép tính ấy khi số records không đều.

TRL source pin của bài tính mean raw KL log-ratios ở local batch, detach, gather các scalar means rồi mean/clamp. Khi local counts bằng nhau, cách ấy bằng raw global mean; nếu counts khác, phải kiểm actual sampler/remainder contract. HALOs source pin có một chi tiết khác: denominator đếm rewards khác 0 sau reduction. Với [0;0;1], mean trên mọi records là 1/3, còn mean theo count nonzero là 1. Bài ghi lại branch đã đọc, không tuyên bố mọi releases hoặc configurations đều có cùng convention.

## Binary labels, sampling và class weights

Giả sử proportion desirable trong sampled training rows là ρD và undesirable là ρU. Expected class contributions trước gradient sensitivity tỷ lệ ρDλD và ρUλU. Nếu data có 10% desirable, weights 9/1 làm hai weighted masses cùng 0,9. Nếu sampler đã cân bằng classes 50/50 mà vẫn dùng 9/1, masses thành 4,5 và 0,5: không còn là cùng correction. Bounded utility có derivative phụ thuộc scores, nên masses cũng chưa là tỷ lệ gradient norms thực đo.

Không mặc định luôn cân bằng classes. Task có asymmetric costs, label noise, response sources và deployment prevalence khác nhau; tối ưu average feedback row hay ưu tiên một safety category là các lựa chọn cần nói rõ. Heuristic ratios trong paper là hướng dẫn thực nghiệm ở setting ấy, không là quy tắc toán học phổ quát. Lưu counts trước/sau filtering, sampler probabilities, λ và reduction; class weights không phục hồi outcomes chưa được logging policy thu thập.

Unpaired feedback vẫn có selection bias: người dùng hay gắn dislike cho lỗi nổi bật, ít đánh dấu các câu bình thường, và phản hồi phụ thuộc prompt/user/source. Không coi unobserved là negative hoặc extrapolate population acceptance từ curated positives/negatives. Cần holdout theo prompt/user/source phù hợp, label rubric và uncertainty theo đơn vị độc lập thực, như HF1/DP5. Khi chuyển pair dataset thành binary data, báo rõ giả định và chi phí mất/tạo nghĩa nhãn.

## Scoring và phiên bản triển khai

Giữ reference weights/adapter route frozen, tokenizer/template/EOS, causal shift, completion masks và truncation thống nhất như DP3. Empty completions phải xử lý rõ; cache reference cần gắn model, template và token identity. Source TRL được đọc dùng completion sums và optional KL branch; source HALOs có optional score transforms. Những tùy chọn này không tự tương đương formula cơ sở. Đặt κ=0 hoặc thay sums bằng means là thay recipe, cần ghi và so sánh có kiểm soát.

Lab tính exact KL, external-distribution proxy, clamp/reduction counterexamples và effective weighted masses bằng standard library, không gọi trainer/DDP. Trước một run thực, hãy ghi đủ binary label semantics, q, β, λ, proposal cho surrogate, stop-gradient, rank aggregation và generation evaluation. Dùng same-budget holdouts/retention/safety cùng class-specific metrics; train utility giảm hay proxy bằng 0 chưa đủ chứng minh alignment, calibration hoặc không quên kiến thức.
