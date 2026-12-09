# gr-group-design
## Nhóm có tín hiệu và tín hiệu kỳ vọng là hai phép đo

Với outcome GRPO, lấy G responses cho cùng prompt, chấm từng response, rồi dùng group mean và standard deviation để đặt hệ số cho các score gradients. Hai câu hỏi khác nhau xuất hiện. Một nhóm có tạo advantage khác 0 không? Sau khi lấy kỳ vọng qua nhiều nhóm, hướng và độ lớn cập nhật là gì? [PG3](lesson:pg-group-statistics) đã phân tích baseline, std và nhóm đồng nhất. Ta đi sâu vào binary outcomes để tính thật cả hai quantity và thấy điều gì đổi khi rollouts có phụ thuộc.

Cố định prompt, policy version và decoding law. Cho toy một action Bernoulli R∈{0,1}, success probability p=sigmoid(z), và reward đúng bằng R. Lấy G draws độc lập, không length effects, không KL, không clip hoạt động và không epsilon. Dùng population std và đặt advantage 0 cho nhóm đồng nhất. Gọi K là số successes và q=K/G. Xác suất mixed group là 1−p^G−(1−p)^G. Đây là tỷ lệ nhóm có tương phản, chưa cho biết score contributions cộng lại thế nào trong một model thực.

## Tính hết gradient trong một toy có thể liệt kê

Trong mixed group, A_i=(R_i−q)/sqrt(q(1−q)), score theo logit z là R_i−p. Khi lấy mean theo G, hạng −p biến mất vì sum A_i=0. Mean A_iR_i bằng q(1−q)/sqrt(q(1−q))=sqrt(q(1−q)). Với K=0 hay G ta đặt nó bằng 0. Vậy expected update có thể tính bằng tổng hữu hạn trên K∼Binomial(G,p).

$$g_{
m std}(p,G)=sum_{k=1}^{G-1}{G\choose k}p^k(1-p)^{G-k}\sqrt{(k/G)(1-k/G)}.$$

Với p=1/2 và G=4, K=1 và 3 mỗi case có xác suất 1/4 và contribution khi xảy ra là √3/4. K=2 có xác suất 3/8 và contribution bằng 1/2. Tổng là √3/8+3/16≈0,4040. Gradient raw expected reward p(1−p)=0,25. Với G=2, hai events mixed đóng đúng p(1−p) trong toy này. Tuy nhiên [PG3](lesson:pg-group-statistics) có phản ví dụ ba rewards cho thấy normalized expected gradient không luôn là scalar multiple của raw gradient. Việc toy một tham số giữ hướng không chuyển thành định lý cho network nhiều tham số.

Nếu chỉ xét mixed groups, conditional mean theo case G=4 là 0,4040/0,875≈0,4617. Nếu mọi attempt đều nằm ở denominator, giá trị trở về 0,4040. Cả hai con số có thể đúng theo hai câu hỏi khác nhau. Trong training có nhiều prompts, lọc nhóm và chia cho số nhóm được giữ còn đổi trọng số giữa prompts. Nó cũng có thể đổi mức tương đối của KL hoặc auxiliary terms.

## Tăng G dưới cùng ngân sách

Ở p=0,5, G=2 cho mixed rate 0,5, và G=4 cho 0,875. Với ngân sách cố định là 400 draws và các prompts toy đồng loại, G=2 tạo 200 groups với 100 mixed kỳ vọng. G=4 tạo 100 groups với 87,5 mixed kỳ vọng. Số groups có tương phản trên mỗi prompt tăng, còn số mixed groups trên cùng số draws giảm trong ví dụ này. Gradient variance, phân bố đề được ghé và response length có thể đổi theo G, nên mixed-group throughput chỉ là một diagnostic.

Nếu mỗi attempt rút prompt mới từ D rồi giữ với xác suất a(x), retained prompt law tỷ lệ D(x)a(x). Nếu chọn trước danh sách prompts rồi retry từng prompt đến khi giữ được, với a(x)>0 và không cap, mọi prompt trong danh sách vẫn có slot nhưng expected attempts 1/a(x) thay đổi theo x. Nếu tối đa M attempts, xác suất lấp slot là 1−(1−a(x))^M với attempts iid. Vì vậy cùng tên “dynamic sampling” có thể chỉ hai cơ chế khác nhau.

## Một nhóm riêng có thể nặng hơn dù population không đổi

Giữ các rewards nhị phân trong cùng toy. Nếu nhóm hữu hiệu có đúng một success, q=1/G. Standardized advantage cho success là √(G−1). Mỗi failure nhận −1/√(G−1). Nếu có G−1 successes thì các dấu và vai trò đảo lại. Tăng G làm một rare success trong một group có coefficient lớn hơn, nhưng nó còn bị chia cho G khi mean nhóm và nhân với score vector. Vì vậy nhìn max advantage không đủ để suy gradient norm hoặc hướng đi chung.

Nếu đánh giá trade-off, ghi ít nhất bốn quantities: tỷ lệ mixed, estimated contribution theo nhóm, số unique prompts, generated tokens. Một policy có thể giữ tỷ lệ mixed cao nhờ resampling nhiều ở nhóm đề khó, nhưng spending cho retries làm giảm coverage trên toàn pool. Thử thêm cùng prompt với nhiều independent groups để đo variability giữa groups và giữ một set prompts mới để đo transfer. Nếu mỗi group có length mix khác, thêm breakdown theo response length để đọc cùng reduction của PG5.

## Cùng pass@1 và khác tỷ lệ mixed groups

Thiết kế thứ nhất có từng response iid p=0,5. Thiết kế thứ hai có một biến chung Z cho cả nhóm, xác suất bằng nhau giữa hai modes p_Z=0,2 và p_Z=0,8. Trong mỗi mode các responses độc lập có điều kiện. Marginal pass@1 vẫn 0,5 nhưng với G=4 mixed rate là 1−0,2⁴−0,8⁴=0,5888, so với 0,875 ở iid. Ví dụ có thể mô phỏng shared prompt variant, prefix dùng chung hoặc một thành phần môi trường được giữ chung. Nhiều responses trùng text chưa tự chứng minh dependence vì chúng cũng có thể đến từ draws độc lập của một distribution nhọn.

Trong log thật, giữ prompt ID, độc lập của RNG theo sample nếu đã cấu hình, sampling strategy, shared prefixes, retry rule, code của verifier và checkpoint. So counts all-pass, all-fail, mixed và invalid; ghi cả attempt budget. Một verifier có false-positive rate 0,1 trên outputs đều sai có thể tạo mixed labels dù không có lời giải đúng nào. Kết hợp audit của [VR2](lesson:vr-verifiers) với số đo group rows để phân biệt contrast trong reward và contrast trong task success. Lab liệt kê binomial counts và finite mixtures để tự kiểm các ví dụ.

# gr-credit-design
## Từ terminal reward tới một câu hỏi tại prefix

Outcome GRPO gán cùng một coefficient cho các action tokens của một response. Cùng coefficient không làm các gradients theo token giống nhau, vì score vector và clip condition khác nhau. [R3](lesson:rl-pg) và [A4](lesson:g6-credit) giải credit assignment cơ bản. Bài này theo một cây xác suất để hỏi cụ thể: giữ prefix và continuation policy cố định, đổi riêng hành động kế tiếp làm expected terminal success đổi bao nhiêu?

Gọi Q^π(s,a) là expected return khi bắt đầu ở s, ép action a tại thời điểm quyết định, rồi theo π về sau. V^π(s)=sum_a π(a|s)Q^π(s,a). A^π(s,a)=Q^π(s,a)−V^π(s). Q thay đổi nếu continuation policy, verifier, budget hoặc environment transition đổi. Điểm local validity từ PRM có thể là một target hữu ích riêng. Nên chỉ gọi nó là Q nếu phép đo thực sự dự đoán task return trong contract ấy.

## Worked example: trace đúng chưa chắc chỉ ra action tốt hơn

Ở một prefix s, model có thể chọn A hoặc B với xác suất 1/2. Sau A, continuation hiện tại hoàn thành đúng với xác suất 0,8; sau B với xác suất 0,2. Terminal reward thành công bằng 1. Tính Q(A)=0,8, Q(B)=0,2, V=0,5. Hai advantages là +0,3 và −0,3. Với một rollout A thất bại và một rollout B thành công, centered outcomes trong nhóm hai là −0,5 và +0,5. Kết quả của một nhóm có thể ngược dấu với expected prefix advantages.

Nếu đổi logit z cho A, score tại s là 1−p khi chọn A và −p khi chọn B. Khi p=0,5, gradient của expected return theo z là p(1−p)(0,8−0,2)=0,15. Cũng có thể lấy E[A^π(s,a)∂logπ(a|s)/∂z]=0,15. Dùng một sample R rồi trừ V(s) giữ đúng kỳ vọng khi lấy action theo policy, continuation đúng và V không phụ thuộc action hiện tại. Dùng Q chính xác bỏ phần variance đến từ continuation draws trong phép tính đó. Một learned Q xấp xỉ có thể thêm bias nếu thay trực tiếp cho observed return, nên phải kiểm held-out calibration theo prefix.

## Đo bằng branch rollouts tại cùng history

Chọn một prefix và hai candidate actions hợp lệ. Khôi phục cùng prompt/history, chọn từng action bằng intervention, rồi sinh phần tiếp theo bằng cùng checkpoint, decoder, budget, environment và verifier. Với 10 completions sau mỗi nhánh, 8 thành công sau A và 2 sau B cho estimate contrast 0,6. Với draws độc lập trong hai nhánh, estimated SE từ hai Bernoulli plug-in terms là sqrt(0,8×0,2/10+0,2×0,8/10)≈0,179. Nêu rõ đây là sai số của toy estimate ở một prefix. So trên nhiều prefixes cần report variance theo prefix và cách chọn chúng.

Nếu quan sát những traces có A và B tại các prefixes khác nhau, chênh lệch outcomes trộn hành động với độ khó của context. Ngay cả tại cùng text, state môi trường khác có thể làm comparison sai. Với agent nhận dữ liệu từ tools, định nghĩa đơn vị là history và cấu hình môi trường. Tool observations thuộc condition của policy. Đưa chúng vào action mask và nhân thêm policy score riêng cho observation sẽ cập nhật một xác suất do model không hề sinh.

## Hai cách đo effect trên một benchmark action audit

Nếu prefix nào cũng có A và B hợp lệ, tính một difference trong từng prefix rồi lấy mean theo một prefix population xác định. Nếu chỉ quan tâm những prefixes mà actor thật sự ghé, lấy mẫu từ traces của checkpoint đó và giữ weighting theo visitation. Nếu chọn các prefixes có entropy cao, báo rõ result là conditional trên slice này. Lặp phân tích sau training có thể đổi cả continuation và prefixes được ghé. Có thể dùng một frozen set để hỏi policy mới thay cách tiếp tục thế nào và một set mới để hỏi nơi nó thực sự dừng hay rẽ sau update.

Khi cancel một tool call làm state của môi trường đổi, intervention “giữ suffix y hệt” không mô phỏng expected return của một policy. Thay action rồi gọi môi trường theo contract mới, sau đó chạy continuation tương ứng. Nếu input chứa state ẩn hoặc tool responses không phát lại được, nói rõ bạn đang làm replay có điều kiện trên một environment snapshot. Các phép can thiệp này đắt hơn đọc prefix từ logs nhưng trả lời trực tiếp hơn một câu hỏi action ở đúng state.

## Một baseline hữu ích có thể đổi nhiệm vụ nếu dùng sai chỗ

V(s) là baseline trước action. Trừ baseline action-independent nhân score giữ kỳ vọng của policy gradient theo các điều kiện của R3. Q(s,a) có thể dùng như target return, còn lấy Q(s,a) làm baseline rồi trừ khỏi R sẽ triệt tiêu expected actor signal nếu Q chính xác. Terminal reward cộng bonus cho một bước reasoning làm đổi kỳ vọng task return nói chung. Với potential shaping F=γΦ(s')−Φ(s), tổng discounted bonus telescope. Giữ terminal potential phù hợp và initial-state law để so ordering. Đọc [R13](lesson:rl-shaping) trước khi coi mọi bonus là cách giảm variance tương đương.

Ví dụ nếu PRM thích cách viết gọn của B và cho B điểm bước 0,9 so với A 0,6, trong khi Q(A)=0,8 và Q(B)=0,2, hai phép đo đang xếp hạng theo hai outcomes khác nhau. Lấy step score làm bonus sẽ ưu tiên B ở phần thưởng bổ sung. Cần kiểm cả local validity và final success nếu muốn chọn trọng số cho hai mục tiêu.

Trong thực hành, branch evaluation là công cụ chẩn đoán tốn chi phí. Bạn có thể dùng trên một tập nhỏ để so sign của learned prefix values, process labels và expected outcomes. Chọn prefixes theo strata đã chốt như depth, entropy hoặc truncation; đừng chỉ lấy traces model đã giải đúng. Nếu PRM chấm B cao nhưng branch returns thấp, kiểm local validity, continuation weakness, verifier errors và budget trước khi chọn cập nhật. Ví dụ cố định không chứng minh model đã học một bước lập luận duy nhất. Nó cho một cách đo rõ ràng để đối chiếu outcome advantage, giá trị theo prefix và process supervision.

# gr-update-audit
## Từ một triệu chứng tới một bảng có thể tính tay

Một run GRPO có train reward tăng nhưng held-out accuracy giảm. Các nguyên nhân có thể là reward sai, rollout stale, mask lệch, nhóm bị xé trước khi tính std, length weighting đổi hoặc policy thật đã thay hành vi. Kiểm từng tầng trên cùng một batch nhỏ trước khi đổi hyperparameters. [GRPO](lesson:grpo) cài khái niệm, [PG5](lesson:pg-weighting) suy reductions, [U3](lesson:u-mismatch) mô tả train–inference mismatch. Ở đây ta nối chúng bằng một workbook cho một lần update và bằng các counterchecks theo tầng.

Dữ liệu tối thiểu gồm bốn bảng join được theo prompt/group/response/token position. Bảng rollout ghi actual behavior checkpoint, decoding options, token IDs, stop reason và log-prob lấy khi sinh. Bảng reward ghi parser, verifier version, components và trạng thái ERROR, INVALID hoặc chấm hợp lệ. Bảng group ghi members được đưa vào mean/std, convention, filter và quota. Bảng learner ghi old/current/reference log-probs tương ứng, action mask, advantage, surrogate term, denominator và optimizer-step counter. Nếu có packing, kiểm causal history trước khi coi cùng token ID là cùng event.

## Ba tỉ số cùng có thể xuất hiện trên một token

Giả sử xác suất action trong cùng prefix là µ_behavior=0,20, p_old=0,25, p_current=0,30. Trước clipping, current/old=1,20, old/behavior=1,25, current/behavior=1,50. Chúng thỏa tích đại số khi mọi denominators dương.

$$\frac{p_{\rm current}(a|s)}{\mu_{\rm behavior}(a|s)}=\frac{p_{\rm current}(a|s)}{p_{\rm old}(a|s)}\frac{p_{\rm old}(a|s)}{\mu_{\rm behavior}(a|s)}.$$

Surrogate có thể dùng tỉ số thứ nhất cho clipping và một correction riêng cho engine mismatch theo recipe. Đẳng thức chưa cho phép di chuyển clipping qua tích. Nếu clip 1,25 về 1,10 rồi nhân với 1,20, được 1,32. Nếu clip tích 1,50 về 1,10, được 1,10. Chọn công thức và stop-gradient đúng ở từng factor. Reference là policy của regularization, phải được ghi riêng. Các ratio tại action đã thăm chưa đổi state occupancy của cả chuỗi. Với sampling top-k hoặc top-p, behavior có thể thiếu support mà model gốc vẫn cho mass. Một log-prob có mặt trên mọi action đã sinh không cho biết mọi action cần target expectation đều quan sát được.

## Đọc clip fraction và ESS cùng lúc

Với ε=0,2 và advantage +1, ratio 1,4 vào plateau của clipped minimum. Cùng ratio với advantage −1 vẫn có derivative theo ratio: term tối thiểu là −1,4 và giảm probability vẫn là hướng được chấm có lợi. Report fraction ngoài khoảng, plateau fraction theo dấu và rate masked/dropped thành các cột riêng. Nếu chỉ có metric “clip fraction”, ghi rõ numerator là gì và mean theo token hay response. [PG2](lesson:pg-clipping) suy đạo hàm cho từng vùng.

Một diagnostic về tập trung nonnegative importance weights là ESS=(sum w)²/sum w². Với bốn weights [1,1,1,1], giá trị là 4. Với [1,1,1,9], giá trị 144/84=12/7≈1,71. Nhân tất cả weights với cùng một positive constant giữ ESS, dù mean loss scale có thể đổi nếu dùng denominator khác. ESS ở đây là concentration proxy và không suy số rollout độc lập thật. Tính theo response ratios nếu đang chẩn đoán response weighting. ESS theo tokens trong cùng response không đo replication ở cấp prompt. Khi clips hoặc mask làm các weights nhìn đều hơn, ghi cả trước và sau biến đổi.

## Hai lỗi dễ trùng triệu chứng

Giả sử lượng valid tokens giảm từ 100 xuống 20 sau khi bật một mask. Tổng gradient numerator giảm từ 10 còn 4. Với mean trên valid token count của mỗi batch, projected gradient đổi từ 0,1 lên 0,2. Với fixed denominator bằng 100, nó giảm từ 0,1 còn 0,04. Vậy “ít tokens hơn” có thể làm scale tăng hoặc giảm tùy reduction. Nếu một worker bị mask hết nhưng workers khác vẫn có valid tokens, global reduction vẫn có nghĩa nếu dùng global counts. Nếu toàn bộ batch có count 0, cần một nhánh bỏ update có logging rõ.

Giả sử reward trung bình tăng vì một verifier chuyển ERROR sang PASS và accepted groups tăng theo. Đặt cạnh timeline reward version, invalid rate, nonzero actor coefficient count và oracle accuracy độc lập. Nếu cùng frozen batch cho reward tăng chỉ do checker mới, correction cần bắt đầu ở reward data. Nếu rewards và group assignments giữ nguyên mà learner contributions khác, xem log-prob alignment, clipping và reduction. Workbook dùng phép so sau cùng batches để khoanh tầng lỗi trước khi tốn compute cho một training run mới.

## Thứ tự chẩn đoán trên một batch đông cứng

Bắt đầu từ cùng checkpoint ở hai engines, trên cùng histories, và so conditional log-prob của sampled actions trước và sau sampling transforms. Nếu chưa có optimizer update mà scores đã lệch, kiểm alignment, precision, masks, cache, routing và denominator của policy. Sau đó re-score cùng responses bằng verifier đã khóa phiên bản, so labels và split lỗi parser khỏi task failure. Cuối cùng tính đủ group statistics rồi tự tách microbatch, tổng hợp lại đúng denominator và so gradient contributions trước khi step.

Nếu lần backward đầu có ratios 1, clip fraction nhỏ là hợp lý trong scope đó. Lặp thêm one optimizer step trên cùng batch sẽ làm current đổi, rồi đo drift trước khi refresh. Khi coi data stale, phải ghi bao nhiêu optimizer steps đã thực sự chạy, không chỉ epoch hoặc wall-clock age. Báo cùng train reward, independent task quality, effective tokens, truncation, fresh-versus-stale slices và số generated tokens đã bỏ. Với một thay đổi recipe, so cùng prompt, checkpoint và reward một lần trên batch đóng băng để kiểm số học, rồi so nhiều runs end-to-end để đo quality. Lab chỉ tính ratio, plateau và ESS trên numbers hữu hạn.
