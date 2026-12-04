# paper-kl-free-opd
## Câu hỏi nghiên cứu và cách đọc nguồn

Khi học [OPD](lesson:opd), ta thường gặp reverse KL giữa student và teacher. Nhưng phải tách hai câu hỏi: KL định nghĩa phép khớp distribution như thế nào, và liệu một thuật toán khác có thể đạt task performance tương tự với tín hiệu đơn giản hơn không? Paper này khảo sát câu hỏi thứ hai. Nó thay độ lớn log-ratio bằng dấu, can thiệp vào các nhóm token, rồi thiết kế Consensus Multi-Teacher On-Policy Distillation, viết tắt C-MOPD. Học xong, bạn cần tự dựng được reward, đọc đúng phép so sánh thực nghiệm và chỉ ra điều chưa được chứng minh.

Nguồn chính là bản PDF 28 trang do người học cung cấp, tiêu đề “Do We Really Need KL Divergence for On-Policy Distillation of Large Language Models?”. Header ghi anonymous, under review tại ICLR 2027; đây không phải chứng nhận được nhận hội nghị. [Bản công khai cùng tiêu đề](https://arxiv.org/abs/2609.33791) giúp tra cứu, còn số liệu, phương trình và số trang trong bài này theo PDF đính kèm. Bản arXiv v1 có thứ tự và nội dung phụ lục khác PDF này; đặc biệt phần dẫn xuất chi tiết trang 19–21 và setup hai teachers được đọc theo PDF, không gán số phụ lục của chúng cho v1.

Đọc trước [KD2](lesson:kd-estimators) về score estimator, [KD3](lesson:kd-mixtures) về teacher pooling và [IT4](lesson:it-relative-entropy) về support. Quy ước xuyên suốt: p là student, q là teacher, mọi log là natural log, s là prompt cộng prefix hiện tại, a là next token. Teacher được giữ cố định. So sánh token chỉ có nghĩa khi hai model chấm cùng token event và cùng context; khác tokenizer hoặc chat template cần giải quyết alignment trước.

## Bản đồ học: từ một token tới cả thuật toán

Hãy đọc bài theo ba lượt. Lượt đầu, hiểu vòng lặp: student sinh lời giải, teacher chấm xác suất ngay trên lời giải ấy, rồi student được sửa theo feedback. Lượt hai, làm các ví dụ ba-token và multi-teacher bằng giấy; chưa cần quan tâm distributed training. Lượt ba, quay lại occupancy, stop-gradient, normalization và protocol thực nghiệm. Mỗi lượt giải quyết một mức câu hỏi khác nhau: thuật toán làm gì, công thức nói gì, và triển khai có giữ đúng công thức không.

Một **state/prefix** s_t gồm prompt và tất cả response tokens trước vị trí t. Một **action** a_t là token tiếp theo do student chọn. **Rollout** là cả chuỗi actions. **Teacher forcing để chấm rollout** nghĩa là teacher nhìn các prefixes student đã sinh rồi trả next-token probabilities; teacher không cần tự sinh một đáp án mới. Vì vậy teacher vẫn có thể hướng dẫn student ở một nhánh lời giải mà bản thân teacher hiếm khi chọn khi tự generate.

**Dense reward** ở đây là thông tin có thể có tại nhiều vị trí token; nó không có nghĩa mỗi token đều có correctness label. **Disagreement** đo chênh lệch xác suất cho cùng token dưới cùng prefix. **Domain teacher** là teacher được router chọn cho prompt, ví dụ math teacher với bài toán; C-MOPD vẫn giữ vai trò này dù hỏi thêm các teachers khác. **Stop-gradient** nghĩa là dùng một con số làm hệ số trong backward, không đạo hàm xuyên quá trình tạo hệ số ấy.

Bạn có thể theo dõi một ví dụ bằng lời: student đang giải một bài toán và chọn token “−”. Nếu teacher chấm token ấy xác suất cao hơn student tại đúng prefix đó, BinaryOPD cho +1. Nếu đáp án cuối cùng vẫn sai, reward tại “−” không tự đổi thành −1. Teacher preference là token-level signal; final correctness là trajectory-level signal. Phân biệt này sẽ giúp đọc appendix về verifier mà không nhầm OPD thành RLVR.

Ba câu cần trả lời sau mỗi phần: đại lượng nào đang được giữ cố định, kỳ vọng lấy theo distribution nào, và thay đổi nào thực sự được quan sát trong paper? Nếu chỉ nhớ “đi theo teacher là đủ”, bạn sẽ bỏ sót phần quan trọng nhất khi tái lập phương pháp.

## Full-vocabulary KL và sampled-token feedback khác nhau ra sao?

Tại một prefix, full-vocabulary reverse KL cộng đóng góp của mọi next token. Sampled-token OPD chỉ quan sát action student đã lấy và dùng log-ratio của action đó trong score estimator. Một mẫu không thể đại diện chính xác cả vocabulary ở từng bước; đẳng thức gradient phát biểu về kỳ vọng của estimator, dưới điều kiện sampling đúng. Teacher thường vẫn phải chạy một forward trên rollout để lấy logits, dù loss chỉ dùng log-prob của sampled tokens.

Với p=(0,6;0,3;0,1), q=(0,2;0,3;0,5), reverse KL là 0,6ln3+0,1ln0,2, xấp xỉ 0,498223 nat. Nếu sampled token là C, contribution log[p(C)/q(C)]=−ln5 âm; một observed log-ratio âm không vi phạm KL nonnegative. Average theo student probabilities mới cho KL. Cũng trong ví dụ này, expected log-ratio reward E_p log(q/p)=−0,498223: expected reward có thể âm dù update hướng tới giảm KL.

SFT theo teacher-generated answer, full-vocab distillation tại student prefixes và sampled-token BinaryOPD đều dùng teacher, nhưng khác data distribution và loss. SFT giữ supervised target token; full-vocab KL giữ probability magnitudes trên vocabulary; BinaryOPD giữ dấu teacher/student discrepancy của sampled event. Khi đọc một so sánh “KL-free”, hãy xác định tác giả đang bỏ KL ở bước tính reward hay bỏ teacher distributions khỏi toàn bộ pipeline. Paper này vẫn cần teacher và student log-probabilities để quyết định dấu.

## Từ reverse KL tới reward có dấu

Ở prefix s cố định, đặt D(p||q)=sum_a p(a) log[p(a)/q(a)]. Giả sử finite vocabulary, probabilities dương và model khả vi. Đạo hàm tích cho sum_a grad p(a)[log(p/q)+1]. Vì sum_a grad p(a)=0, hạng +1 triệt tiêu. Thay grad p=p grad log p cho negative gradient sau:

$$-\nabla_\theta D_{\mathrm{KL}}(p_\theta\|q)=\mathbb E_{a\sim p_\theta}\left[\log\frac{q(a)}{p_\theta(a)}\,\nabla_\theta\log p_\theta(a)\right].$$

Đặt ell(a)=log q(a)−log p(a). Reward ell dương khi teacher cho token đó xác suất cao hơn student, âm khi thấp hơn. Một sampled action từ p cho score estimator của fixed-prefix negative KL gradient. Trong surrogate, reward được detach; log-prob student trong policy loss vẫn nhận gradient. Detach toàn bộ log-prob hoặc cho gradient chạy xuyên reward đều đổi estimator đang muốn dùng. Nếu sampling có temperature/truncation khác p, phải khai báo behavior distribution và xử lý mismatch, không tự gọi estimator là unbiased.

BinaryOPD thay ell bằng sign(ell): +1 khi q>p, −1 khi q<p, 0 khi bằng nhau. Với batch đã thu thập và reward đóng băng, loss minh họa là negative masked mean của r log p_current. Nó giữ thông tin teacher muốn tăng hay giảm sampled token nhưng bỏ mức chênh lệch. Đây là một update rule khác KL: cùng dấu từng reward không làm hai expected gradient bằng nhau hoặc luôn song song.

Ví dụ p=(0,6;0,3;0,1), q=(0,2;0,3;0,5) trên A/B/C. Log-ratios là (−ln3;0;ln5), reward nhị phân là (−1;0;+1). Token B đúng bằng nhau nên reward 0. Student lấy A thường xuyên hơn C; không thể chỉ đếm hai dấu rồi kết luận expected gradient triệt tiêu. Với logits độc lập ở prefix này, score của action a là onehot(a)−p. Vì vậy expected ascent direction là p_j[r_j−E_p r].

Tính E_p r=−0,5 cho binary reward, ta được hướng theo logits (−0,30;+0,15;+0,15). B có reward riêng bằng 0 vẫn có logit gradient khác 0 do softmax chuẩn hóa. Với reward log-ratio, cùng phép tính cho hướng xấp xỉ (−0,360233;+0,149467;+0,210766). Hai hướng khác nhau. Khi tham số được chia sẻ qua contexts và dùng Adam, clipping hay finite learning rate, một token reward dương cũng không bảo đảm probability của token đó sẽ tăng sau toàn bộ optimizer step.

## Worked example 1: tự dựng gradient, không chỉ nhìn dấu reward

Với softmax p_j=exp(z_j)/sum_k exp(z_k), bắt đầu từ log p_a=z_a−log sum_k exp(z_k). Lấy đạo hàm theo z_j cho indicator(a=j)−p_j. Nhân reward r_a rồi average theo sampled action a: hạng indicator chỉ còn p_j r_j; hạng thứ hai là p_j sum_a p_a r_a. Từ đó suy công thức g_j=p_j(r_j−mean reward). Đây là expected direction của gradient ascent surrogate tại một prefix, với r đóng băng.

Tách riêng ba sample contributions trong fixture giúp nhìn thấy điều phép average đang làm:

- Nếu A được lấy, score là (0,4;−0,3;−0,1). Nhân r_A=−1 rồi nhân xác suất lấy A là 0,6 cho contribution (−0,24;+0,18;+0,06).
- Nếu B được lấy, score là (−0,6;0,7;−0,1). Reward bằng 0 nên contribution bằng (0;0;0).
- Nếu C được lấy, score là (−0,6;−0,3;0,9). Nhân r_C=+1 và xác suất lấy C là 0,1 cho contribution (−0,06;−0,03;+0,09).

Cộng ba contributions được (−0,30;+0,15;+0,15). Tổng tọa độ bằng 0, phù hợp việc cộng cùng một constant vào mọi logits không đổi softmax. Token B không tạo contribution khi nó được sample nhưng logit B vẫn đổi từ contributions của A/C. Đây là lý do phải phân biệt “không có reward trực tiếp” với “tham số liên quan hoàn toàn không đổi”.

Bây giờ hỏi probability đổi thế nào. Với một displacement logits Delta z=eta g rất nhỏ, Jacobian softmax cho Delta p_j xấp xỉ eta p_j(g_j−E_p g). Trong fixture, E_p g=−0,12, nên first-order probability direction là (−0,108;+0,081;+0,027) nhân eta. Nó khác cả reward vector lẫn logit direction. Ngay tại toy một-prefix, probability B ban đầu đã đúng teacher vẫn tăng do coupling; không nên diễn giải update là ba thao tác độc lập đặt từng xác suất về target.

Khi dùng eta=0,1 chỉ để minh họa Taylor, first-order prediction là p_next xấp xỉ (0,5892;0,3081;0,1027). Đây là xấp xỉ cục bộ, không phải kết quả một optimizer đã chạy. Muốn có exact finite-step value phải tính softmax(z+eta g), và muốn nói về neural model phải truyền qua parameter Jacobian của model. Bài lab bên dưới biểu diễn cả logits và probability tangent để bạn tự đối chiếu.

## Stop-gradient: viết đúng surrogate trước khi viết trainer

Đặt theta_0 là checkpoint đã thu rollout. Tại batch cố định, tính ell_0=log q(a|s)−log p_theta_0(a|s), rồi giữ r_0=sign(ell_0) cố định. Loss minh họa là L_sur(theta)=−sum m r_0 log p_theta(a|s)/sum m. Gradient ở theta_0 là negative của empirical score update. Sau khi optimizer đổi theta, batch và rewards có thể được dùng lại theo một recipe khác, nhưng r_0 khi ấy là stale feedback; không được gọi nó là dấu discrepancy mới của current policy.

Với reverse-KL reward, nếu nhầm dùng loss −[log q−log p_theta] log p_theta mà không detach, đặt x=log p_theta và c=log q, ta có loss x²−cx. Đạo hàm là (2x−c)grad x, trong khi surrogate mong muốn cho (x−c)grad x tại điểm reward được tạo. Hạng x grad x thừa làm đổi estimator. Sign có đạo hàm bằng 0 gần như khắp nơi trong nhiều implementations, nhưng vẫn nên khai báo detached reward rõ ràng để giữ đúng graph khi đổi reward variant hoặc dùng surrogate trơn.

Một bẫy khác là nhìn loss value để đo tiến bộ. Với ratio rho=p_current/p_reference và reference được detach từ current tại cùng forward, rho=1. Binary rewards [−1,0,+1] có thể cho scalar ratio loss không liên quan tới giá trị KL. Đo task accuracy, KL diagnostics và reward fractions bằng các phép đo riêng; không lấy scalar training loss làm “độ gần teacher” nếu objective đã đổi.

## Một liên hệ toán học bổ sung: total variation

Có thể tự suy thêm một liên hệ hữu ích, không cần coi đây là theorem mà paper tuyên bố. Với teacher q cố định và p(a) khác q(a) tại mọi tọa độ đang xét, TV(p,q)=half sum_a |p(a)−q(a)|. Đạo hàm giá trị tuyệt đối cho half sum_a sign(p−q) grad p. Do sign(log(q/p))=−sign(p−q), expected BinaryOPD score direction tại prefix cố định bằng negative hai lần gradient TV.

$$\mathbb E_{a\sim p_\theta}[\operatorname{sign}(\log(q(a)/p_\theta(a)))\nabla_\theta\log p_\theta(a)]=-2\nabla_\theta\mathrm{TV}(p_\theta,q).$$

Tại tọa độ p=q, TV không trơn; chọn sign=0 tương ứng một lựa chọn subgradient của absolute-value term. Đây là fixed-prefix, exact expectation với cùng sampling distribution, không là chứng minh hội tụ cho neural network. Mask theo threshold, multi-teacher routing, stale rewards, denominator và clipping có thể đổi hướng. Liên hệ này giải thích tại sao “không dùng KL loss” vẫn có thể mang một ý nghĩa distribution matching; ta không nên kết luận thuật toán hoàn toàn không liên quan tới khoảng cách giữa distributions.

## Prefix cố định, sequence objective và implementation thật

Nếu objective là kỳ vọng tổng tokenwise KL trên trajectories sinh từ chính student, visited-prefix distribution phụ thuộc theta. Đạo hàm đầy đủ có cả direct derivative của các KL và score term của trajectory distribution nhân tổng KL. Appendix D, trang 19–21, chủ động tách phần này khỏi fixed-prefix update. Tạo rollout mới mỗi vòng rồi giữ prefix cố định trong backward là cách huấn luyện được paper dùng; không được ghi local score estimator là toàn bộ derivative của expected tokenwise-KL objective.

Cũng đừng nhầm expected sum tokenwise KL với một sampled sequence log-ratio. Chúng có quan hệ theo chain rule khi protocol phù hợp, nhưng estimator, graph và derivative cần viết riêng. Khi đổi loss sang binary reward, ta đang định nghĩa một quy tắc học mới; độ lớn scalar loss không còn đọc như giá trị reverse KL. Xem [IT8](lesson:it-sequences) để kiểm prefix weights, EOS và horizon.

Appendix D mô tả implementation dùng PPO-style ratio. Trong cấu hình mặc định một minibatch, một epoch, reference log-prob là detach của current log-prob. Forward ratio bằng 1 nhưng gradient của ratio vẫn là grad log p; standard clipping và dual clipping không đổi per-token gradient tại điểm này. Scalar loss của ratio surrogate vẫn khác scalar của log-prob surrogate. Nếu lưu old log-prob rồi chạy nhiều cập nhật, ratio có thể rời 1 và sự tương đương này không còn tự động đúng.

Một chi tiết dễ bỏ sót: valid response tokens có reward 0 vẫn nằm trong denominator. Paper chuẩn hóa trong từng microbatch rồi cân theo số sequences của microbatch. Chọn chỉ chia cho số token reward khác 0 làm loss scale thay đổi theo kept-token ratio. Chọn mean trên toàn bộ tokens của cả batch cũng không luôn giống tổng weighted microbatch means khi lengths khác nhau. Vì vậy mask, reduction và gradient accumulation là một phần của phương pháp, cần giữ khi tái lập.

## Một sequence hai bước: thấy tận mắt occupancy derivative

Dựng một model toy có đúng hai actions liên tiếp, không EOS hoặc variable length. Ở bước đầu student chọn A với alpha=sigmoid(theta), chọn B với 1−alpha. Teacher chọn A/B đều xác suất 1/2. Ở bước hai, student luôn chọn X/Y đều 1/2 ở cả hai nhánh, và distributions bước hai không phụ thuộc theta. Teacher sau A cũng uniform; teacher sau B cho X/Y là (0,8;0,2).

KL ở bước hai trên nhánh A bằng 0. Trên nhánh B, KL bằng half ln(0,5/0,8)+half ln(0,5/0,2)=ln1,25≈0,223144. Do đó expected sum tokenwise KL là first-step KL cộng (1−alpha)ln1,25. Tại theta=0, alpha=1/2, first-step student khớp teacher nên derivative trực tiếp của first-step KL bằng 0. Second-step KLs không có direct theta derivative vì conditional distributions bước hai bị giữ cố định.

$$J(\theta)=D_{\mathrm{KL}}(\mathrm{Bern}(\alpha)\|\mathrm{Bern}(1/2))+(1-\alpha)\log(1.25),\qquad J'(0)=-\tfrac14\log(1.25).$$

Đạo hàm đầy đủ vẫn bằng khoảng −0,055786 vì theta thay xác suất ghé nhánh B. Local fixed-prefix update cho riêng theta lại bằng 0: reward log-ratio ở bước đầu bằng 0, còn score theo theta của các conditional distributions bước hai bằng 0. Đây là một counterexample tính tay cho việc gán fixed-prefix gradient là full derivative của J.

Trong toy này, giảm J bằng occupancy term có thể làm student ghé nhánh A nhiều hơn, nơi conditional KL nhỏ hơn, thay vì sửa conditional policy sau B vốn không có tham số được train. Hai mục tiêu “tránh state khó khớp” và “sửa policy tại states đã ghé” có thể cho hành vi khác nhau. Fixed-prefix training chủ động tập trung phần sau; muốn tối ưu toàn bộ J cần mô tả estimator có occupancy terms phù hợp. Điều này cũng giải thích vì sao phải đặt tên objective trước khi tranh luận update nào đúng.

## Worked example 2: dựng vòng rollout → score → update

Đây là pseudocode theo luồng dữ liệu, không phải bản sao trainer upstream. Mỗi vòng bắt đầu bằng một checkpoint student để generate responses; giữ prompt tokens, response tokens, attention mask, response mask, domain IDs và cấu hình decoding. Sau đó chấm cùng sequences bằng student và từng teacher cần dùng. Tại vị trí response t, logits từ prefix trước token t phải được gather bằng ID của chính token t. Sai dịch một vị trí làm reward không còn so cùng event.

- Bước 1 — Chọn prompts và domain teacher. Nếu mục tiêu là exact on-policy score identity trong ví dụ lý thuyết, generate bằng chính distribution p dùng trong log-prob reward; ghi rõ khi có transforms.
- Bước 2 — Thu rollout không lưu graph sampling. Teacher forward chạy với weights đóng băng và không gradient. Student scoring dùng graph cho current policy loss; reward construction lấy detached values.
- Bước 3 — Với mỗi valid response token, tính ell_k=teacher_logp_k−detached_student_logp. Chọn ell_domain cho OPD, sign(ell_domain) cho BinaryOPD, hoặc consensus/veto cho C-MOPD. Prompt/padding không nhận reward học response.
- Bước 4 — Tạo detached advantage từ masked token reward. Paper không cần group normalization, critic hoặc reward-to-go cho token feedback này; tự thêm chúng sẽ đổi phương pháp.
- Bước 5 — Tính surrogate theo recipe đã chọn. Reference ratio, số epochs và denominator phải được khai báo; backward rồi optimizer step chỉ cập nhật student.
- Bước 6 — Generate lại với student mới. Ghi task metrics và tỷ lệ A/B/C, reward +/−/0, cùng compute; đừng chỉ theo dõi scalar loss.

Tại sao không cần group size lớn để tạo advantage? Reward được teacher cung cấp riêng cho từng sampled token, không phải kết quả chuẩn hóa trajectory scores tương đối trong một group như GRPO. Điều đó không nói một rollout là đủ để gradient có variance thấp, hoặc tăng batch không còn có ích. G=1 là một lựa chọn có thể dùng cho tín hiệu này; batch size, response length và số prompts vẫn quyết định lượng dữ liệu mỗi update.

Một response minh họa có ba tokens, teacher/student ratios lần lượt (3;1;0,25). Log-ratios là (ln3;0;−ln4), BinaryOPD rewards (+1;0;−1). Nếu mask cả ba response tokens, denominator là 3 dù chỉ hai reward khác 0. Nếu token thứ ba thực ra là padding, mask (1;1;0) loại nó cả numerator lẫn denominator; denominator còn 2. EOS thật có được tính không phải do tên EOS quyết định mà do response-mask protocol; cần ghi rõ nhất quán giữa scoring và loss.

Dùng hai microbatches để thấy một khác biệt nhỏ mà thực tế quan trọng. Giả sử mỗi microbatch chứa một sequence, một batch có 2 valid tokens và batch kia có 8. Với weighted microbatch means theo số sequences bằng nhau, mỗi sequence có hệ số 1/2; mỗi token ở sequence ngắn có weight 1/4, ở sequence dài có weight 1/16. Global token mean cho mọi token weight 1/10. Hai loss functions khác nhau ngay khi total token count vẫn là 10. Varying response lengths có thể làm learning dynamics đổi nếu vô tình thay reduction.

## High-disagreement tokens: can thiệp nào đã được làm?

Paper chia sampled token thành A nếu ell>epsilon, B nếu −epsilon≤ell≤epsilon, C nếu ell<−epsilon. Đây là disagreement của teacher/student tại sampled event, không là đánh giá token đúng hay sai. Với epsilon=0,8, A nghĩa q/p>exp(0,8), xấp xỉ 2,23; C nghĩa q/p<0,449. Token có ratio lớn vẫn có thể có absolute probability rất nhỏ. Threshold dựa trên tỷ số không tương đương threshold trên absolute probability gap.

Thí nghiệm positive reward gán +1 trên một tập được chọn và 0 ở ngoài. Chỉ giữ A, hoặc giữ A+B, cho training hữu hiệu trong thiết lập báo cáo; thêm C với +1 làm thất bại. Thí nghiệm negative reward đối xứng: chỉ C hoặc B+C dùng −1 có thể học, thêm A với −1 làm hỏng training. Randomly retaining 95% với reward cùng dấu không thay thế được lựa chọn theo disagreement. Quan sát nổi bật là A chiếm dưới 1,5% tokens trong một thiết lập cụ thể vẫn đủ tạo cải thiện.

Không nên rút câu “chỉ cần 1,5% token trong mọi bài toán”. Tỷ lệ thay đổi theo model, threshold và bước train; C cũng mang tín hiệu cần thiết khi dùng reward âm. “Failure” của B-only còn có nghĩa học kém mức kỳ vọng từ OPD, không luôn là accuracy hoàn toàn không tăng. Paper cũng giữ original log-ratio hoặc sign reward chỉ trong B với epsilon nhỏ: giữ phần lớn token bất đồng rất thấp vẫn học kém; nới threshold cải thiện kết quả. Đây là ablation về nơi đặt tín hiệu, chưa chứng minh mọi low-disagreement token đều vô ích.

## Worked example 3: đọc ablation như một phép can thiệp

Lấy sáu sampled token positions có log-ratios (1,2;0,9;0,1;−0,1;−0,9;−1,2), threshold 0,8. A gồm hai vị trí đầu, B hai vị trí giữa, C hai vị trí cuối. Sáu positions có thể thuộc các prefixes khác nhau; chúng không phải một vocabulary PMF, nên không đòi exp(ell) cộng bằng 1. Đây là ví dụ tự tạo để đọc mask rules, không là sample từ thực nghiệm của paper.

- BinaryOPD trên cả sáu positions: (+1;+1;+1;−1;−1;−1).
- Positive A-only: (+1;+1;0;0;0;0). Positive A+B: (+1;+1;+1;+1;0;0).
- Positive A+B+C: (+1;+1;+1;+1;+1;+1). Hai C positions bị đẩy trái với teacher preference.
- Negative C-only: (0;0;0;0;−1;−1). Negative B+C: (0;0;−1;−1;−1;−1).
- Negative A+B+C: (−1;−1;−1;−1;−1;−1). Hai A positions bị đẩy trái với teacher preference.

So A-only với A+B chủ yếu hỏi việc thêm low-disagreement signals ảnh hưởng thế nào. So A+B với A+B+C hỏi việc thêm high-disagreement signals sai dấu ảnh hưởng thế nào. Nhưng các settings cũng đổi số nonzero rewards và tổng gradient scale khi denominator giữ nguyên; đó là lý do một nghiên cứu tiếp theo nên có thêm controls cho count, magnitude và gradient norm. Không thể quy mọi khác biệt chỉ cho semantic importance của token.

Positive A+B gán +1 cho cả vị trí ell=−0,1 dù teacher muốn giảm nó nhẹ. Nếu setup đó vẫn học tốt, bằng chứng cho thấy một phần wrong-sign low-disagreement supervision có thể được dung thứ trong setup ấy. Nó không khẳng định đi trái teacher luôn tốt hơn, hay một low-disagreement token không thể quan trọng về nghĩa. Dấu câu có ratio gần 1 vẫn có thể quyết định đáp án; disagreement statistic và semantic role là hai trục khác nhau.

Một control mạnh hơn random 95% là giữ đúng cùng tỷ lệ token như A-only nhưng chọn ngẫu nhiên, rồi so với chọn theo |ell| dưới cùng reduction và teacher compute. Thêm một control giữ đúng signs nhưng chuẩn hóa gradient norms giúp hỏi liệu lợi ích do token placement hay effective step size. Những control này là đề xuất học tập, chưa được nhận là kết quả paper đã báo cáo.

## Reward hằng số và baseline: một kiểm tra suy luận hữu ích

Ở một prefix cố định với exact sampling theo p và một scalar reward c như nhau cho mọi actions, expected score update bằng c sum_a p(a)grad log p(a)=c grad sum_a p(a)=0. Nhìn vào công thức theo logits cũng thấy ngay: r_j−E_p r=c−c=0. Vì vậy uniformly +1 cho mọi actions không phải một teacher-directed signal, dù từng sampled surrogate term nhìn riêng có xu hướng tăng token vừa được lấy.

Khi chỉ giữ A, reward trở thành indicator(ell>epsilon), phụ thuộc action. Expected update không còn phải bằng 0. Positive A+B tương đương c=1 trừ indicator(C) khi không có ties ở partition boundaries; expected constant part triệt tiêu tại prefix, phần còn lại phạt C. Negative B+C tương tự khuyến khích A sau khi bỏ constant part. Đây là cách tự suy vì sao một masked reward có thể mang thông tin dù phần lớn tokens được gán cùng dấu.

Lập luận trên nói exact action expectation ở một state, không dự đoán mọi finite-batch training curve. Noise, masks/reductions phụ thuộc trajectory, variable lengths và updates tham số chung có thể làm empirical behavior khác. Nó cũng nhắc rằng cộng một action-independent baseline vào reward giữ nguyên expected fixed-prefix score direction, nhưng tự trừ một baseline phụ thuộc sampled action nói chung sẽ đổi direction. Group-normalizing rewards không tự được phép chỉ vì các reward ban đầu là token-level signals.

## Vì sao sparse reward vẫn có thể cho gradient nhiễu?

Một event a hiếm với p(a)=0,001 được sample trung bình một lần trong 1.000 draws độc lập tại đúng distribution đó. Nếu event ấy có discrepancy lớn và reward được mask giữ lại, tín hiệu của nó vẫn đến thưa. Trong rollout thật các prefixes khác nhau và samples có phụ thuộc, nên phép tính này chỉ là intuition cho sampling frequency, không phải số tokens cần cho một model cụ thể.

Full-vocab gradient tại prefix có thể nhận đóng góp từ nhiều actions chưa được sample; sampled-token estimator chỉ nhận những actions đã xuất hiện. Binary reward giới hạn |r|≤1, giúp bỏ biến thiên riêng của reward magnitude, nhưng không bảo đảm tổng variance thấp hơn: score vector, rare-action frequency và covariance giữa positions vẫn quan trọng. Bỏ low-disagreement samples cũng giảm lượng nonzero feedback; variance–bias–compute trade-off cần đo chứ không thể đọc từ một kept-ratio.

Khi dùng top-p khiến một số actions có probability 0 trong behavior, importance weighting không khôi phục được tín hiệu từ actions hoàn toàn không bao giờ được lấy nếu target p cho chúng mass dương. Đây là lỗi support, khác với noisy estimator. Khi dùng temperature dương không truncation, support có thể còn đầy đủ nhưng sampling weights vẫn đổi. Vì vậy protocol sampling cần nằm cạnh derivation, không chỉ trong phần hyperparameters cuối paper.

## Repeated feedback và cách đọc bằng chứng

Giải thích của tác giả là closed-loop feedback: student quay lại các state regions tương tự, được teacher chấm lại, và dấu đổi nếu student vượt teacher. Nhiều hiệu chỉnh nhỏ có thể thay cho một tín hiệu biết độ lớn chính xác. Một scalar toy x tiến về target c theo x_next=x+eta sign(c−x) giúp hình dung; với eta cố định, nó có thể dao động quanh c. Do đó trực giác feedback không tự suy ra exact convergence, learning-rate independence hoặc đảm bảo an toàn khi teacher sai.

Appendix A dùng 61.440 states từ 7.680 prompts trong 30 steps, so cosine của frozen teacher final-layer representations. Mean nearest-neighbor cosine cross-prompt khoảng 0,893; khoảng 18,5% states có neighbor ít nhất 0,99. Representation gần nhau không đồng nghĩa hai context là cùng Markov state, cùng future reward hay cùng gradient. Chính appendix cũng không khẳng định exact state distribution bất biến. Đây là bằng chứng hỗ trợ một cách giải thích, chưa cô lập nhân quả rằng redundancy là nguyên nhân duy nhất BinaryOPD hiệu quả.

Tables 2–3 báo cáo năm math pairs và hai code pairs. Với Qwen3-4B math, average của OPD là 64,1 và BinaryOPD 65,1; nhưng Llama math là 18,2 so với 17,9, và Qwen3-4B code là 55,4 so với 55,2. Cách đọc hợp lý là kết quả thường gần nhau, có thắng và thua nhỏ. Avg@8 là trung bình qua tám samples, không là pass@8 và không tự có nghĩa tám training seeds độc lập. Các bảng này không kèm confidence interval cho từng chênh lệch; không suy statistical significance từ 1 điểm phần trăm.

Appendix E mở rộng một Qwen3-4B math pair lên 1.000 steps và thử random/sinusoidal magnitude giữ dấu. Appendix C thử ba learning rates từ 1e−6 tới 1e−5 trên một pair. Đây là mở rộng hữu ích về độ bền quan sát trong các cấu hình ấy, chưa phủ mọi model, budget hay distribution shift. Appendix B dùng verifier để chọn token masks trái chiều correctness nhưng vẫn giữ hướng teacher ở token được chọn; kết quả không chứng minh verifier vô ích trong mọi RLVR hoặc rằng reinforcement toàn bộ đáp án sai là có lợi.

## Worked example 4: feedback lặp lại và sai số hữu hạn

Trong scalar toy tự tạo, target c=0,65, student value ban đầu x=0,20 và step size eta=0,20. Dùng sign feedback cập nhật lần lượt 0,20 → 0,40 → 0,60 → 0,80 → 0,60 → 0,80. Tín hiệu tại 0,60 vẫn nói tăng dù chỉ còn sai 0,05; tại 0,80 lại nói giảm. Dấu đủ cho biết phía nào của target, nhưng không cho biết bước bao xa là vừa. Giảm step size theo lịch có thể giảm dao động trong toy; neural optimization cần điều kiện riêng.

Nếu chỉ lấy dấu một lần ở x=0,20 rồi giữ cố định, feedback sẽ cứ tăng ngay cả sau khi vượt target. Đây là khác biệt giữa fresh teacher–student feedback và stale reward. Student rollout mới giúp thay visited states; chấm lại teacher/student giúp thay local correction signal. Hai cơ chế làm mới ấy liên quan nhưng không đồng nhất: có thể rollout mới nhưng vẫn dùng cached student probabilities cũ sai checkpoint.

Appendix A đo similarity trong representation của frozen teacher để gợi ý nhiều states nằm gần nhau. Từ điều đó có thể đặt giả thuyết rằng feedback được chia sẻ qua những contexts có representations gần nhau. Muốn kiểm giả thuyết mạnh hơn, ta có thể đo sign agreement hoặc gradient similarity giữa nearest-neighbor states, rồi xem chúng dự đoán transfer tốt hơn random pairs không. Đây là một câu hỏi nghiên cứu cụ thể hơn việc đồng nhất cosine cao với state giống hệt nhau.

## C-MOPD: consensus và quyền phủ quyết có ngưỡng

Trong baseline MOPD của paper, mỗi prompt được route tới một domain teacher. Trong C-MOPD, mọi teacher chấm cùng sampled token. Đặt ell_k=log p_teacher_k−log p_student và d=sign(ell_domain). Nếu tất cả ell_k>0, reward +1; nếu tất cả ell_k<0, reward −1. Khi có bất đồng, theo domain teacher chỉ khi không teacher khác nào phản đối quá mạnh.

Cụ thể, d=+1 được nhận nếu mọi non-domain ell_k>−epsilon; d=−1 được nhận nếu mọi non-domain ell_k<epsilon. Các trường hợp khác nhận 0. Đây là strict inequalities: đúng biên −epsilon hoặc +epsilon có thể veto. Khi domain ell=0 và không có strict unanimity, dùng 0. Những quy tắc này thao tác trên sampled-token ratios, không tính dot product giữa gradients của các teacher.

Ví dụ epsilon=0,8, domain teacher là teacher đầu: ell=(0,9;−0,2;0,1) cho +1 vì phản đối nhẹ; (0,9;−1,0;0,1) cho 0 vì teacher thứ hai veto. Ell=(−0,9;0,2;−0,1) cho −1, còn (−0,9;1,0;−0,1) cho 0. Nếu cả ba âm, reward −1 dù mức âm khác nhau. Khi epsilon=0, chỉ strict unanimity có reward khác 0 trong trường hợp không có ties; ngưỡng quá chặt có thể làm training thiếu tín hiệu.

So với AvgBinary, C-MOPD giữ vai trò domain teacher và tránh triệt tiêu dấu một cách cơ học. So với AvgLogRatio, nó không để độ lớn của một teacher chi phối trung bình rồi che mất phản đối của teacher khác. Nó cũng khác arithmetic/geometric pooling ở [KD3](lesson:kd-mixtures): không xây một normalized teacher distribution cố định bằng cách trộn probabilities. Một reward bằng +1 hoặc −1 chỉ là token supervision signal; shared parameters vẫn có thể tạo cross-domain interference sau optimizer step.

## Worked example 5: từ probabilities tới quyết định của ba teachers

Giả sử tại cùng sampled token, student probability là 0,10; math teacher cho 0,25, code teacher cho 0,08 và instruction teacher cho 0,12. Các probabilities này thuộc ba distributions khác nhau; không cộng chúng thành một PMF. Math là domain teacher. Log-ratios xấp xỉ (0,9163;−0,2231;0,1823). Math muốn tăng token, code muốn giảm nhẹ, instruction muốn tăng.

Với epsilon=0,8, code log-ratio −0,2231 lớn hơn −0,8, nên C-MOPD nhận domain direction và cho +1. AvgBinary cho (+1−1+1)/3=1/3. AvgLogRatio cho khoảng 0,2918. Routed OPD cho log-ratio của math khoảng 0,9163. Cả bốn đều dương trong case này nhưng magnitudes khác nhau; cùng optimizer learning rate không tự làm effective update scale giống nhau.

Đổi code probability từ 0,08 xuống 0,03, giữ mọi giá trị khác. Code log-ratio thành ln0,3≈−1,2040, một phản đối mạnh. C-MOPD cho 0. AvgBinary vẫn cho +1/3 vì dấu không đổi. AvgLogRatio lúc này khoảng −0,0351 nên lại âm, trái domain teacher; routed OPD vẫn dương. Ví dụ cho thấy một probability change có thể làm mỗi aggregation rule phản ứng khác nhau. Không có rule nào được suy là đúng task chỉ từ các con số probabilities.

Domain teacher cũng quan trọng: quay lại probabilities ban đầu (student 0,10; teachers 0,25;0,08;0,12) nhưng đổi domain sang code. Domain direction âm; math log-ratio 0,9163 không nhỏ hơn +0,8 nên veto, reward 0. Nếu chỉ average teachers, đổi domain label không làm reward đổi. Đây là phép thử bằng tay giúp phân biệt domain-aware consensus với một symmetric ensemble average.

Với nhiều teachers hơn, yêu cầu mọi non-domain teacher cùng chấp nhận tạo thêm cơ hội veto. Thêm một teacher không tự cải thiện target; teacher yếu, không hiểu domain hoặc chấm với template khác có thể chặn tín hiệu hữu ích. Tăng epsilon cho phép vượt qua phản đối mạnh hơn, còn giảm epsilon ưu tiên agreement. Khi domain sign khác 0, xét một token với fixed log-ratios: điều kiện non-domain chấp nhận nới dần khi epsilon tăng. Nhưng sau training policy đã đổi, không thể suy zero-reward ratio của mọi checkpoint luôn giảm đơn điệu theo epsilon chỉ từ tính chất per-token đó.

## Quy tắc C-MOPD đầy đủ và hai cực của threshold

Có thể viết compact rule bằng ell và domain index d, trong đó sign(0)=0. Kiểm strict unanimity trước, rồi domain fallback. Điều kiện fallback dùng các teachers khác domain và strict thresholds; không dùng average ell làm tiêu chuẩn veto.

$$r=\begin{cases}1&\min_k\ell_k>0,\\-1&\max_k\ell_k<0,\\1&\ell_d>0\ \text{and}\ \min_{k\ne d}\ell_k>-\epsilon,\\-1&\ell_d<0\ \text{and}\ \max_{k\ne d}\ell_k<\epsilon,\\0&\text{otherwise}.\end{cases}$$

Công thức min/max fallback này giả sử ít nhất hai teachers. Với một teacher, dùng trực tiếp binary reward; code lab xử lý empty non-domain list bằng điều kiện all rỗng, cho đúng quy tắc một teacher. Ở epsilon=0 và không có ties, fallback chỉ chấp nhận nếu các teachers khác cùng dấu, nên không thêm gì ngoài strict unanimity. Khi epsilon đủ lớn cho một tập finite log-ratios, mọi token có domain sign khác 0 sẽ được nhận theo domain sign, nhưng đây là routed BinaryOPD chứ không phải routed log-ratio OPD.

Một điều kiện veto ở action space không phải bảo vệ gradient trong parameter space. Với gradients g_math và g_code, update theo g_math làm một objective khác đổi theo dot product với gradient objective đó ở bậc nhất. C-MOPD không tính những dot products này; nó chỉ so teacher/student probability cho sampled action. Vì thế cách nói dễ hiểu là “hạn chế một dạng xung đột tín hiệu”, rồi kiểm retention thực nghiệm trên held-out domains.

## Kết quả C-MOPD, chi phí và giới hạn áp dụng

Table 4 dùng một student Qwen3-4B với ba teachers chuyên math, code và instruction following. Với epsilon=0,8, AIME24 tăng từ 57,4 của MOPD lên 59,1, LiveCodeBench v6 từ 28,6 lên 30,5, IFBench từ 40,6 lên 42,5. Trong bảng này các ngưỡng 0,5;0,8;1,1 đều hơn MOPD trên mười benchmarks; epsilon=0 kém hơn và zero-reward ratio tăng quá 90%. Đây là kết quả của một multi-teacher setup, không là bảo đảm mọi năng lực được giữ hoặc mọi teacher ensemble đều cải thiện.

Tất cả teachers chấm mỗi sample có thể tốn thêm teacher forwards, memory và communication so với một routed teacher. Bỏ phép tính KL không tự loại teacher inference, rollout generation hoặc backward. Kept-token ratio thấp cũng không tự biến thành training speedup tương ứng khi forward/backward vẫn dense. Muốn so hiệu quả cần công bố teacher token evaluations, GPU time, rollout tokens và quality dưới cùng budget.

Table 11 ghi learning rate 1e−6, train batch 256, response cap train 8.192 và eval 16.384, prompt cap 1.024, rollout temperature 1, eval temperature 0,7 và top-p 0,95. Đây là recipe được báo cáo, không là cấu hình khuyến nghị mặc định cho máy người học. Tokenization, model checkpoints, sampling law, response masks, teacher routing và normalization cần được khóa trước khi diễn giải khác biệt.

## Đọc kết quả theo câu hỏi thay vì chỉ nhìn cột tốt nhất

Một lộ trình đọc paper có ích là nối mỗi hypothesis với đúng comparison:

- “Giữ magnitude log-ratio có cần không?” — Tables 2–3 so OPD với BinaryOPD trên từng pair; Appendix E mở rộng thời gian và thay magnitude. Cần kiểm soát update scale khi muốn giải thích cơ chế sâu hơn.
- “Những tokens nào mang tín hiệu quyết định trong setup này?” — Figures 3–4 đổi token subsets và signs; cần nhìn cùng accuracy lẫn kept ratio, không chỉ một đường accuracy.
- “Feedback lặp lại có vẻ hợp lý không?” — Appendix A đo nearest-neighbor representation; nó hỗ trợ explanation nhưng không trực tiếp là loss ablation.
- “Teacher conflict có cần threshold mềm không?” — Table 4 và Figure 5 so C-MOPD thresholds với routed MOPD và two averaging baselines; nhìn cả zero-reward ratio.
- “Kết quả có còn khi bớt teacher không?” — Appendix F/Table 10 của PDF cung cấp setup hai teachers, bổ sung cho setup ba teachers ở main text.

Trong Table 10, MOPD có LiveCodeBench v6 27,9 còn C-MOPD epsilon=0,8 đạt 32,9, chênh +5,0 điểm phần trăm; AIME24 là 60,0 so 61,3, chênh +1,3 điểm. Đây là các mức tác giả báo cáo trong setup hai teachers, không được ghép baseline 27,9 với kết quả 30,5 từ setup ba teachers để tạo comparison mới. Appendix names cũng khác bản arXiv v1: dùng số trang và bảng của PDF đã ghi trong provenance của bài.

Một average score giúp tóm tắt nhiều benchmarks, nhưng mỗi benchmark có kích thước, phân phối và độ khó khác nhau. Điểm average cao hơn không tự cho biết bao nhiêu unique problems được giải thêm, hay có domain nào bị giảm nghiêm trọng ngoài các bảng ấy. Nếu muốn nói retention, phải đo suite trước/sau có coverage đủ rộng, cùng decoding và token budget. Nếu muốn nói robust superiority, cần uncertainty qua training seeds và evaluation sampling phù hợp, không xem mọi generation như independent training replicate.

## Bài tập có hướng dẫn: tự bắt lỗi trong một recipe

**Bài A — Sai mẫu số.** Một response có 100 valid tokens, chỉ 2 tokens nhận reward +1 và mỗi token này có cùng scalar projected score c theo một hướng tham số. Chia cho valid count cho projected ascent 2c/100. Chia cho kept count cho 2c/2=c, lớn gấp 50 lần. Nếu kept ratio thay đổi theo steps, effective learning rate cũng đổi theo. Lời giải này chỉ so scale trên cùng numerator; không nói hai tokens đủ học task.

**Bài B — Đảo dấu khi minimize.** Bạn định dùng reward dương để tăng sampled log-prob nhưng viết L=+r log p rồi optimizer gradient descent. Với r=+1, gradient descent đẩy theo −grad log p, sai chiều. Sửa thành negative reward-weighted log-prob hoặc viết ascent rõ ràng. Sau đó thử r=−1 để kiểm lại quy ước. Quy ước loss sign cần nhất quán cả khi đổi sang PPO clipped loss.

**Bài C — Nhầm sparse correctness.** Một lời giải sai có ba tokens với rewards (+1;0;−1). Đó không phải câu “reinforce cả lời giải sai”: một token tăng, một token có reward 0 và một token giảm theo teacher preference. Verifier-conflicted masking trong Appendix B chọn một số positions dựa trên correctness, còn dấu ở positions giữ lại vẫn theo teacher. Muốn kết luận về RLVR cần một comparison riêng với objective và verifier protocol riêng.

**Bài D — Veto tại biên.** Domain sign dương, teacher khác có ell=−0,8 và epsilon=0,8. Điều kiện >−epsilon không thỏa; cho reward 0. Nếu implementation dùng >=, kết quả đổi tại biên. Với floating-point gần biên, ghi dtype và exact rule; nếu thêm tolerance để giảm sign flips, đó là một variant cần đánh giá riêng, không gọi là literal paper rule.

**Bài E — Tưởng scalar loss bằng 0 nghĩa không có gradient.** Trên fixed batch, đặt rho=exp(logp−stopgrad(logp)). Forward rho luôn 1, nhưng backward không coi denominator là một hàm của theta nên grad rho=grad logp. Loss −A rho có thể average thành 0 khi signed advantages cancel về giá trị, trong khi sum A grad logp khác 0. Hãy viết graph trước khi suy gradient từ forward value.

## Chẩn đoán khi kết quả không giống paper

Nếu reward gần như luôn 0, kiểm domain routing, tokenizer/template alignment và việc vô tình so teacher với chính teacher trước khi vội tăng epsilon. Nếu reward signs đảo toàn bộ, kiểm teacher−student ordering và loss sign. Nếu loss scale tăng khi kept ratio giảm, xem có chia nhầm cho kept tokens. Nếu rollout accuracy tốt mà held-out score giảm, xem decoding budget, overfitting và teacher specialization; teacher-directed feedback không thay thế validation.

Nếu gradients bằng 0 dù rewards khác 0, kiểm current student log-prob có bị detach không. Nếu rho luôn 1 sau nhiều epochs, kiểm reference có bị recompute từ current mỗi minibatch: đó có thể là recipe ratio-one chứ không phải old-policy PPO bạn định dùng. Nếu C-MOPD rất đắt nhưng quality tăng, phân biệt lợi ích do reward rule với lợi ích từ hỏi nhiều teachers; so teacher compute bằng nhau mới trả lời câu hỏi hiệu quả.

Cuối cùng, quyết định nào nên thử trước phụ thuộc bài toán. BinaryOPD là baseline đơn giản để hỏi magnitude có cần trong setup của bạn. Sparse A/C variant giúp hỏi token selection. C-MOPD chỉ có ý nghĩa khi đã có nhiều teachers có roles rõ ràng và chấp nhận thêm scoring cost. Hãy giữ routed OPD và các averaging baselines trong comparison, thay từng thành phần một, rồi chỉ kết luận trong miền dữ liệu và budget đã đo.

## Từ đọc hiểu tới thiết kế một nghiên cứu tiếp theo

Bài tập thực hành dưới đây chỉ xây reward và finite-distribution expected score vectors; không huấn luyện model. Trước khi mở lời giải, tự tính bốn consensus cases ở trên rồi đổi epsilon, thử equality và kiểm denominator khi có reward 0. Sau đó giải thích vì sao một token B có gradient dù reward 0. Nếu chưa tách được hai việc ấy, hãy quay lại softmax Jacobian và score estimator trước khi triển khai pipeline lớn.

Một nghiên cứu tiếp theo có thể so OPD, BinaryOPD, sparse-A/C và C-MOPD trên cùng student initialization, prompts, rollout budget và teacher cost. Báo cáo đồng thời task scores, uncertainty qua seeds, held-out domains, forward/reverse KL diagnostics, reward-zero fractions, gradient norms và lengths. Tách threshold tuning data khỏi final evaluation, và kiểm teacher yếu, teacher bất đồng mạnh, tokenizer mismatch hoặc distribution shift. Chỉ khi dữ liệu hỗ trợ mới kết luận phương pháp tốt hơn trong phạm vi đã đo.

Câu trả lời chính xác cho tiêu đề là: trong các thiết lập tác giả khảo sát, không cần giữ nguyên độ lớn reverse-KL reward để đạt kết quả OPD gần tương đương; directional feedback và token selection là các thành phần đáng nghiên cứu. KL vẫn cung cấp công cụ định nghĩa objective, suy estimator và đo distribution drift. Bài học giúp bạn thay một giả định bằng một câu hỏi có thể kiểm chứng, đồng thời giữ rõ khoảng cách giữa update rule, thực nghiệm và định lý.
