# kd-mixtures
## Nhiều teacher không xác định duy nhất một target

MOPD nói rằng một student học từ nhiều teacher trên dữ liệu liên quan đến rollout student; tên đó chưa chỉ ra teacher được kết hợp bằng cách nào. Hard routing chọn một teacher theo prompt/domain. Sampling có thể chọn một teacher cho cả response. Soft routing có thể trộn probabilities hoặc losses ở từng prefix. Averaging logits lại tạo target khác averaging probabilities. [MR4](lesson:mr4) đã nêu các lựa chọn; bài này suy các identities và ví dụ để tránh triển khai sai một phép trộn bằng tên gọi chung “ensemble”.

Giữ prefix h, weights wk không âm có tổng 1 và cùng vocabulary. Các teacher distributions qk được giữ cố định trong phép suy. Nếu weights do một router học được hoặc phụ thuộc tham số student, cần nói rõ có detach weights không; full gradient có thể thêm hạng từ weights. Những công thức dưới đây không tự mô tả router training, tokenizer alignment hay constraints của một student hữu hạn.

## Trung bình forward-KL losses

Đặt qbar=Σk wk qk. Trong Σk wk KL(qk||p), phần phụ thuộc student là −Σv qbar(v)logp(v). Vì vậy gradient theo student giống forward KL tới arithmetic mixture qbar tại prefix cố định. Hai giá trị loss khác nhau bởi một hằng số theo teacher/weights, nên không so chúng như cùng raw metric. Khi student không bị ràng buộc ngoài normalization, minimizer là p=qbar.

$$\sum_kw_kD_{\mathrm{KL}}(q_k\Vert p)=D_{\mathrm{KL}}(\bar q\Vert p)+\sum_kw_kD_{\mathrm{KL}}(q_k\Vert\bar q)$$

Teacher1=[0,9;0,1], teacher2=[0,2;0,8], weights bằng nhau cho arithmetic target [0,55;0,45]. Một score update ngẫu nhiên chọn teacher theo weights rồi lấy gradient forward loss có cùng kỳ vọng tại prefix này với mean losses. Tuy nhiên variance, số query và thời điểm chọn teacher vẫn khác. Khi teacher được chọn cho cả trajectory, distribution các prefixes có thể khác; không kéo identity tại prefix cố định sang mọi protocol sequence một cách tự động.

## Trung bình reverse-KL losses

Trong Σk wk KL(p||qk), phần log teacher xuất hiện như weighted mean của log-probs. Đặt m(v)=∏k qk(v)^wk, Z=Σv m(v), và g=m/Z nếu chuẩn hóa được. Ta có weighted reverse losses bằng KL(p||g)−logZ, nên minimizer không ràng buộc là normalized geometric target g. Nó nói chung khác arithmetic mixture. Đây là identity về objective cố định, chưa phải lời khuyên chọn reverse KL cho mọi task.

$$g(v)=\frac{\prod_kq_k(v)^{w_k}}{\sum_u\prod_kq_k(u)^{w_k}},\qquad \sum_kw_kD_{\mathrm{KL}}(p\Vert q_k)=D_{\mathrm{KL}}(p\Vert g)-\log Z$$

Với hai teacher ở ví dụ trên, các geometric weights là √0,18 và √0,08; sau normalization được [0,6;0,4]. Arithmetic target cho token đầu 0,55, geometric target cho 0,6. Cả hai là phân phối hợp lệ nhưng mô tả hai mục tiêu khác. Trung bình log-probs rồi softmax tương ứng geometric pooling; trung bình probabilities tương ứng arithmetic pooling. Trung bình raw logits với cùng cách dùng temperature có liên hệ geometric pooling vì offsets normalization của từng teacher tự khử, không phải vì logits là probabilities.

## Support và teacher bất đồng

Nếu q1=[1;0], q2=[0;1] và cả hai weights dương, không có một action được cả hai hỗ trợ. Z geometric bằng 0 và tổng reverse KL không có nghiệm hữu hạn có distribution p hợp lệ. Arithmetic target vẫn [0,5;0,5]. Đây là vấn đề support/objective, không sửa được chỉ bằng thêm optimizer steps. Trong LLM softmax hữu hạn, probabilities lý thuyết dương, nhưng hard masks hoặc top-k truncation có thể tạo zeros đúng như ví dụ.

Thêm epsilon hoặc một floor sẽ đổi target; cần định nghĩa có renormalize không và phân tích độ nhạy. Không gọi floor là “chỉ sửa số học” nếu nó cấp support cho token trước đó bị cấm. Với teacher có weights bằng 0, teacher đó không đóng góp vào product/loss; tránh tính biểu thức 0×log0 một cách máy móc. Các tính toán cần giữ support rõ trước khi tối ưu numerical stability. Xem [KD2](lesson:kd-estimators) để phân biệt normalized restricted KL với generalized sparse loss.

## Mixture ở cấp sequence khác mixture tại từng token

Giả sử teacher A luôn sinh AA, teacher B luôn sinh BB trong hai bước; mỗi teacher chọn token đặc trưng của mình bất kể prefix. Chọn một teacher một lần cho cả response với weights 1/2 tạo distribution AA=1/2, BB=1/2, AB=BA=0. Nếu ở mỗi bước lấy arithmetic mixture của hai teacher với weights luôn 1/2, cả bốn chuỗi AA,AB,BA,BB đều có probability 1/4. Cùng hai teacher và cùng initial weights nhưng generation distribution khác nhau.

Whole-sequence mixture Q(y)=Σk wk Qk(y) có conditional next-token distribution dùng posterior weights sau prefix: wk(h) tỷ lệ wk Qk(h). Trong ví dụ, sau A, posterior teacher A bằng 1, nên whole-sequence mixture tiếp tục A. Giữ weights cố định 1/2 ở token thứ hai bỏ thông tin “teacher nào có khả năng đã sinh prefix”. Nếu teacher probabilities không deterministic, posterior vẫn thay đổi theo likelihood prefix; cần normalization có denominator dương.

## Routing theo domain giữ vai trò riêng

Một router chọn teacher toán cho prompt toán không nhất thiết tính trung bình hai teacher trên cùng h. Nếu các domain được điều kiện hóa rõ trong input, student có thể học các phản hồi khác nhau theo prompt thay vì hòa một target chung cho mọi tình huống. Ngược lại, prompt thiếu thông tin, labels sai hoặc shared capacity hạn chế có thể gây xung đột. Không suy từ geometric pooling example rằng mọi MOPD phải dùng geometric ensemble, cũng không suy hard routing luôn giữ được mọi năng lực.

Hãy ghi một record gồm routing unit, weights, teacher versions, cách tạo target, temperature, support và loss direction. Muốn so hard/soft routing, giữ hoặc báo khác biệt teacher-query budget; gọi K teacher rồi chọn kết quả tốt nhất không là cùng chi phí với chỉ query một teacher. [MR3](lesson:mr3), [MR4](lesson:mr4) và [MR5](lesson:mr5) đã cung cấp các trục budget, reliability và optimizer conflict để thiết kế đối chứng.

## Bài tập chuyển giao

Lab tính arithmetic/geometric pooling và distribution hai bước trên fixtures đã định; không chạy một hệ thống MOPD thật. Hãy thay weights, tự tính target mới và đưa ra một token được arithmetic giữ nhưng geometric loại trong ví dụ có zeros. Sau đó viết hai protocol: teacher cố định cả response và teacher chọn lại mỗi token. Một câu trả lời đầy đủ phải nói rõ distribution ở prefix thứ hai thay đổi thế nào, không chỉ báo average loss sau cùng.

# kd-contracts
## Teacher chấm chính xác sự kiện nào?

OPD sampled-token cần teacher log-prob của chính action student đã sinh dưới đúng điều kiện. Nó không phải log-prob của token teacher muốn sinh thay thế, cũng không phải một API field chỉ trả log-probs trên output riêng của teacher. Cần định nghĩa serialization, tokenizer, prefix, action index và teacher context trước khi gọi forward. [MR11](lesson:mr11) phân loại teacher access; [MR7](lesson:mr7) xử lý trường hợp vocab không khớp. Bài này tập trung hợp đồng dữ liệu của một vòng scoring khi đã có không gian token tương thích.

Với teacher autoregressive, ta có thể teacher-force toàn completion student để lấy predictions tại mọi prefix bằng một causal forward, có thể cần chia/chunk theo hệ thống. Causal mask làm prediction tại vị trí t chỉ dùng history hợp lệ trước target kế tiếp. Việc teacher nhìn token sau trong cùng tensor không có nghĩa nó được phép sử dụng token tương lai để dự đoán quá khứ; nếu mask hoặc model architecture sai, supervision đã đổi ý nghĩa.

## Ví dụ shifting có đủ EOS và padding

Xét chuỗi token [BOS,Q,A,EOS,PAD], trong đó Q là prompt một token và A là action đầu. Theo quy ước dùng logits input[:-1] để dự đoán labels input[1:], ta có inputs [BOS,Q,A,EOS], targets [Q,A,EOS,PAD]. Action mask trên bốn cặp là [0,1,1,0]. Logit ở input Q dự đoán action A; logit ở input A dự đoán EOS. Không dùng logit sau khi đã đọc A để đánh giá xác suất A như thể nó chưa được nhìn thấy.

EOS do student thực sự chọn là action hợp lệ và có thể nhận distillation loss. PAD không phải action; prompt token Q bị mask trong objective completion-only này. Nếu model API đã shift labels bên trong loss, đừng shift lần thứ hai. Tài liệu của một số causal-LM implementations, như GPT-2 trong Transformers, ghi rõ cơ chế đó; đối chiếu đúng API thay vì lấy một quy tắc indexing làm chuẩn cho mọi hàm.

## Selected log-prob, full vocab và dấu của tín hiệu

Giả sử tại prefix Q, teacher gán q(A)=0,7 và behavior student gán p(A)=0,4. Tại prefix QA, teacher gán q(EOS)=0,9, student gán p(EOS)=0,7. Immediate OPD coefficients logq−logp lần lượt ln1,75≈0,5596 và ln(9/7)≈0,2513. Chỉ dùng hai vị trí mask bằng 1; không đưa prompt/PAD vào mean. Một trajectory có coefficients dương ở cả hai vị trí không mâu thuẫn expected negative KL không dương: sampled values có thể khác dấu với kỳ vọng.

Nếu teacher trả full distribution, có thể xây các local divergences theo target đã chọn. Nếu chỉ trả selected log-probs thì không trực tiếp tính được full-vocabulary KL ở cùng prefix. Truyền/lưu ít coordinates có thể giảm memory và communication, nhưng normalization teacher probability thường vẫn đòi tính toán liên quan toàn vocabulary, tùy kiến trúc/kernel. Không nói “chỉ cần một token probability” là “teacher chỉ phải tính một logit” hoặc có một tỷ lệ tiết kiệm compute cố định.

## Gradient mode và teacher snapshot

Teacher đóng băng nghĩa weights không nhận update trong giai đoạn đã định. Evaluation mode và tắt gradient là hai việc khác nhau: `eval()` có thể đổi dropout/batch-normalization behavior nhưng không tự vô hiệu autograd; `no_grad()` không tự chuyển module sang evaluation mode. Cách cấu hình phải theo recipe. Teacher targets còn chứa randomness nếu giữ stochastic layers, nên cần ghi chế độ khi nói cùng request luôn cho cùng supervision.

Student phải giữ gradient ở phần forward dùng để tạo loss. Teacher forward có thể chạy không lưu graph khi teacher thực sự là target cố định và không có nhánh học khác cần đi qua nó. Nếu cố ý train soft prompt, adapter hay router của teacher, đó là một stage hoặc objective khác cần mô tả; không tắt mọi gradient rồi mong các tham số ấy vẫn được học. [MR12](lesson:mr12) phân biệt teacher construction bằng privileged soft prompts khỏi student distillation sau đó.

## Self teacher không đồng nghĩa model hiện tại tự chấm chính nó

Một frozen snapshot q=πθ0 tạo một distribution neo, khác actor hiện tại khi actor đổi weights. Nếu thay q bằng chính actor hiện tại với cùng input, mode và distribution, local KL(p||q)=0 và local matching gradient bằng0 tại đó. Nó không tạo lực giữ về initialization đã mất. EMA teacher cũng là target chuyển động theo lịch riêng; cần ghi decay/update rule thay vì gọi mọi cơ chế là cùng “Self”. Với weights giống nhau nhưng context teacher thêm thông tin, q và p có thể khác, nên phải kiểm cả weights lẫn conditioning.

Trong các case study, nếu nguồn chỉ ghi “Self” mà chưa công bố đầy đủ lịch cập nhật, hãy nói đó là phần chưa xác định. Frozen snapshot là một thiết kế có thể phân tích, không phải bằng chứng mọi hệ thống dùng đúng lịch ấy. Nó cũng chỉ regularize ở nơi có supervision; không tự bảo đảm giữ mọi domain hoặc mọi task metric. Đọc [MR8](lesson:mr8) và đánh giá retention thay vì chỉ gắn nhãn “dây neo an toàn”.

## Privileged information và dữ liệu holdout

Teacher có thể được thấy lời giải, feedback hoặc prompt bổ sung trong giai đoạn tạo supervision; đó là privileged information nếu student không thấy cùng dữ kiện. Việc này có thể hợp lệ trong training, giống việc nhãn cung cấp thêm thông tin, nhưng phải ghi rõ input hai bên và điều kiện triển khai student. Không đưa test answers vào dữ liệu cập nhật weights rồi đánh giá như holdout độc lập. Nếu dùng privileged teacher trên validation chỉ để chẩn đoán một divergence, nêu đúng vai trò diagnostic đó.

Teacher còn phải hiểu được student prefix sai. Một prefix có action công cụ không hợp lệ hoặc reasoning mâu thuẫn có thể không có continuation sửa được lỗi đầu. Chấm từng token không tự phân biệt “tiếp tục hợp lý” và “thật sự phục hồi nhiệm vụ”. Cần đánh giá trên corrupted-prefix/recovery cases hoặc chọn một supervision protocol phù hợp; dense feedback không giải xong causal credit assignment. [MR1](lesson:mr1), [MR2](lesson:mr2) và [A4](lesson:g6-credit) cung cấp nền cho phân tích này.

## Cache, staleness và artifact vận hành

Cache teacher target phải khóa theo teacher weights/version, serialized conditioning, tokenizer/template, precision/mode và cấu hình score có liên quan. Nếu các yếu tố ấy không đổi và prefix giống nhau, cached teacher probabilities có thể vẫn hợp lệ dù actor đã đổi. Nhưng old student log-probs gắn với behavior snapshot của rollout; không đổi nhãn version để tái dùng chúng như log-probs từ actor mới. Teacher-target caching và rollout staleness là hai vấn đề khác nhau.

Lab tạo các cặp shifted, action mask, log-ratios và một cache key trên fixtures; nó không chạy tokenizer, attention, GPU hoặc gọi teacher API thật. Bài tập là thêm một response bị cắt budget, một teacher có privileged context và một frozen Self snapshot. Viết rõ trường metadata nào đổi, index nào được chấm và mục tiêu nào còn hợp lệ. Đây là một hợp đồng có thể đọc lại trước khi nối framework, không phải một implementation hoàn chỉnh của hệ thống distillation.

# kd-capacity
## Loss thấp không đồng nghĩa mọi kiến thức đã được chuyển

Distillation tìm một student trong một họ mô hình hữu hạn để học từ tín hiệu teacher trên dữ liệu nhất định. Ngay cả khi teacher scores chính xác, optimizer tốt và budget lớn, student có thể không biểu diễn được toàn distribution mục tiêu. Ngược lại, hai policies có KL nhỏ vẫn có thể khác ở một action hiếm nhưng ảnh hưởng lớn tới task. Cần tách khả năng biểu diễn, dữ liệu/teacher-query coverage và quá trình tối ưu trước khi gán mọi thất bại cho một loss direction hoặc một router.

Trong OPD, dữ liệu còn phụ thuộc nơi student đã đi. Không đến một prefix không có nghĩa prefix đó không quan trọng; nếu một lỗi đầu chuỗi làm student tránh hẳn những state cần học, supervision thu được có thể thiếu. Mặt khác, teacher có thể gán xác suất cho nhiều continuation mà student nhỏ khó học đồng thời. GKD thảo luận lựa chọn divergence khi student không đủ expressivity; nó không đưa ra một divergence tốt nhất cho mọi model/task. [MR1](lesson:mr1) và [MR2](lesson:mr2) là các phần đối chiếu.

## Ví dụ có capacity constraint nhìn thấy được

Teacher có q=[0,8;0,1;0,1] trên ba actions A,B,C. Giới hạn student bằng p(u)=[u/2;u/2;1−u], với 0<u<1. Student buộc cho A và B cùng probability, nên không thể khớp q dù có bao nhiêu dữ liệu. Đây là một họ phân phối nhân tạo để thấy approximation floor, không phải mô tả rằng mọi LLM có ràng buộc cụ thể đó.

Với forward KL(q||p), phần phụ thuộc u là −0,9 log(u/2)−0,1 log(1−u). Đạo hàm bằng −0,9/u+0,1/(1−u); đặt bằng0 được u=0,9, nên pF=[0,45;0,45;0,1]. Hessian dương trong miền này, cho minimum duy nhất theo u. Không cần nhìn một đường loss train rồi đoán là optimizer kém: nghiệm tốt nhất của họ student vẫn sai tỷ lệ giữa A và B.

## Reverse KL tìm một projection khác

Với reverse KL, gộp hai hạng A/B cho L(u)=u log[u/(2√(0,8×0,1))]+(1−u)log[(1−u)/0,1]. Đạo hàm triệt tiêu khi u/(1−u)=2√0,08/0,1. Vì vậy u≈0,8498, pR≈[0,4249;0,4249;0,1502]. Kết quả khác pF nhưng cả hai đều không khớp q. Không nên mô tả “forward khớp mean, reverse chọn mode” như một định luật thay thế việc giải bài toán cụ thể.

$$p_F=(0.45,0.45,0.10),\qquad p_R\approx(0.4249,0.4249,0.1502)$$

Nếu nhãn đúng của task một bước này là C và metric là xác suất đúng ở một lần sampling, teacher đạt0,1 còn pR đạt khoảng0,1502. Điều đó không chứng minh student thông minh hơn nói chung; nó chỉ cho một phản ví dụ với tuyên bố “mọi task metric student luôn bị chặn bởi teacher”. Với greedy decoding, A/B vẫn cao hơn C nên kết quả khác. Objective distribution matching, cách decode và task metric phải được báo riêng.

## Ba câu hỏi chẩn đoán khác nhau

Approximation hỏi best-in-class student còn cách target bao xa. Estimation/coverage hỏi objective tính từ dữ liệu, sampled teacher signals hoặc API hữu hạn có đại diện cho mục tiêu population không. Optimization hỏi learner đã giải tốt empirical objective được chọn chưa. Ba nguồn lỗi có thể tương tác; không cần ép chúng thành ba con số không âm cộng lại nếu chưa có một decomposition hợp lệ. Tăng dữ liệu không tự sửa constraint biểu diễn; đổi optimizer không tự cung cấp teacher labels còn thiếu.

Một ablation có thể tăng student capacity trong khi giữ protocol dữ liệu, rồi tăng coverage khi giữ architecture, sau đó khảo sát optimizer/reduction. Với LLM thật, các thay đổi này có thể đổi compute nên cần báo ngân sách và lựa chọn đối chứng. Nếu KL validation vẫn cao nhưng train giảm, có thể là coverage/generalization; nếu cả train lẫn validation plateau, cũng chưa đủ kết luận capacity vì optimization hoặc target inconsistency vẫn có thể gây cùng hiện tượng. Cần các phép đo phân biệt cơ chế.

## Vì sao MOPD không tự bảo đảm tích hợp mọi teacher?

Xét hai prompts có targets [0,9;0,1] và [0,1;0,9]. Nếu student bị buộc dùng cùng một distribution cho cả hai vì family bỏ qua thông tin phân biệt prompt, nó không thể khớp đồng thời. Nếu student có thể điều kiện hóa đúng theo prompt, mâu thuẫn này có thể biến mất. Ví dụ nhấn mạnh điều kiện biểu diễn và thông tin, không chứng minh rằng chuyên gia toán và code luôn xung đột trong mọi transformer.

Khi nhiều teachers cho targets khác nhau tại đúng cùng một prefix/conditioning, việc mean losses tạo một mục tiêu compromise như [KD3](lesson:kd-mixtures) đã suy. Khi teachers gắn với domain khác nhau, câu hỏi lại là representation sharing, weighting và optimizer updates. [MR3](lesson:mr3) xử lý budget, [MR4](lesson:mr4) xử lý reliability, [MR5](lesson:mr5) xử lý update conflict. Một test oracle routing chỉ loại một nguồn uncertainty; không xóa các giới hạn còn lại.

## Teacher benchmark và khả năng dạy student

Teacher được chọn thường có task score tốt, nhưng distillation còn cần probabilities hữu ích trên chính student prefixes, quyền truy cập đủ, format tương thích và query cost phù hợp. “Teacher mạnh hơn” cần chỉ rõ metric và distribution. Confidence cao có thể là đúng, overconfidence hoặc style mismatch; không dùng một proxy thay kiểm định transfer. Teacher nào giúp loss giảm nhanh hơn cũng chưa chắc giúp retained capabilities tốt hơn sau cùng.

Student có thể vượt một teacher ở metric cụ thể do decoding, inductive bias, dữ liệu gốc của student, supervision từ teacher khác hoặc reward bổ sung. Muốn quy phần tiến bộ cho teacher mới, cần teacher-dropout/ablation, baseline tiếp tục train cùng compute và evaluation giữ độc lập khỏi routing. Nếu dùng oracle để chọn teacher tốt nhất theo đáp án test, đó chỉ là phân tích giới hạn, không là router triển khai có cùng thông tin.

## Từ projection toy tới hồ sơ transfer

Lab giải hai projections của family p(u), in distribution và task probability trên fixture; không train neural network hoặc chứng minh ưu thế của một divergence. Bài tập là đổi teacher target hoặc constraint, tự suy optimum rồi chọn một metric mà hai projections đổi thứ hạng. Sau đó viết một evaluation matrix gồm teacher riêng, routed/ensemble baseline với thông tin được phép, student trước/sau, từng domain, retention và costs. [MR8](lesson:mr8), [MR9](lesson:mr9) và [MR10](lesson:mr10) cung cấp quy trình nghiên cứu tiếp theo. Một báo cáo tốt tách điều đã matching khỏi điều đã transfer, cùng bằng chứng và giới hạn của từng kết luận.
