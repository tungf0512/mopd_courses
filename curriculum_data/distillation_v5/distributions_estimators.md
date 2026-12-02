# kd-distributions
## Distill đại lượng nào, trên điều kiện nào?

Knowledge distillation là học một student từ tín hiệu của teacher; student không bắt buộc nhỏ hơn teacher. Nén mô hình là một mục đích phổ biến, còn MOPD có thể hợp nhất các checkpoint chuyên biệt cùng kiến trúc. Trước khi chọn loss, hãy xác định đơn vị tri thức được truyền: một completion, phân phối next token tại prefix, representation ở một tầng, hay feedback về nhiệm vụ. [MR1](lesson:mr1) đã phân loại các họ phương pháp; bài này suy rõ loss ở một prefix cố định để làm nền cho OPD/MOPD.

Gọi h là prefix đã cố định, q là phân phối teacher và p là student trên cùng tập sự kiện token. Các token phải có cùng ý nghĩa; hai vector cùng kích thước chưa đủ bảo đảm điều đó. Teacher và student có thể nhận phần instruction khác nhau nếu đang làm privileged-context distillation, nhưng phải ghi rõ thông tin mỗi bên thấy. Với tokenizer khác, đọc [MR7](lesson:mr7); không trừ hai vector log-probs theo ID chỉ vì phép trừ chạy được.

## Hard targets, soft targets và mục tiêu tổng hợp

Một completion teacher sinh rồi student học bằng cross-entropy là hard sequence imitation. Phân phối next-token q chứa thêm mức ưu tiên tương đối giữa các lựa chọn tại cùng h. Nó có thể cho biết teacher ưu tiên hai cách diễn đạt hợp lệ với tỷ lệ nào, nhưng cũng truyền calibration hoặc lỗi của teacher. Nhiều thông tin số hơn không tự đồng nghĩa nhiều kiến thức đúng hơn. Cần so hard/soft targets khi giữ được cùng prefix, dữ liệu và ngân sách phù hợp.

Nếu có nhãn thật a*, một dạng kết hợp là α lần hard-label CE cộng (1−α) lần temperature-scaled KD, với α trong [0,1]. Nhãn thật và teacher target có thể bất đồng; weight là một lựa chọn objective cần báo cáo. Không đổi nhãn thật thành argmax teacher rồi gọi đó là cùng đối chứng. Với SFT chỉ có một completion, target của mỗi token thường là one-hot theo chuỗi ấy; điều đó không có nghĩa mọi continuation khác đều sai về mặt nhiệm vụ.

## Cross-entropy và forward KL

$$H(q,p)=-\sum_vq_v\log p_v,\qquad D_{\mathrm{KL}}(q\Vert p)=H(q,p)-H(q)$$

Tại h cố định và q cố định, entropy H(q) không phụ thuộc tham số student, nên CE và forward KL có cùng gradient theo student. Chúng vẫn có giá trị loss khác nhau. Nếu q có entropy lớn, CE thấp nhất khi p=q vẫn bằng H(q), không phải 0. Đây là một lý do không so raw CE giữa hai teacher/domain rồi kết luận student kém hơn ở nơi loss lớn hơn; độ khó và entropy target cũng khác.

Ví dụ q=[0,8;0,2], p=[0,5;0,5]. CE bằng ln2≈0,6931, H(q)≈0,5004 và forward KL≈0,1927. Reverse KL của cùng cặp khoảng 0,2231, khác cả giá trị lẫn gradient. Với một nhãn hard chọn token đầu, gradient CE theo logits student là [−0,5;+0,5]; với target mềm q, gradient là p−q=[−0,3;+0,3]. Một sample hard từ teacher có thể là estimator cho gradient soft CE dưới điều kiện lấy mẫu đúng, nhưng có variance và phụ thuộc cách decoder tạo dữ liệu.

## Temperature và hệ số T²

Đặt qT=softmax(zTeacher/T), pT=softmax(zStudent/T), với T>0 và logits teacher cố định. Với loss T² KL(qT||pT), chain rule cho gradient theo student logits là T(pT−qT). Một hệ số T đến từ chia logits cho T, hai hệ số T đến từ scale loss. Không có phép đạo hàm teacher weights trong mục tiêu matching này; nếu teacher cũng đang học, ta phải đặc tả một bài toán khác.

$$\frac{\partial\,[T^2D_{\mathrm{KL}}(q_T\Vert p_T)]}{\partial z_{S,j}}=T\,(p_{T,j}-q_{T,j})$$

Teacher logits [ln4;0], student logits [0;0] cho q=[0,8;0,2] ở T=1. Khi T=2, qT=[2/3;1/3] và pT vẫn [1/2;1/2]; gradient loss đã scale là [−1/3;+1/3]. Nó gần nhưng không bằng gradient tại T=1. Hệ số T² không làm mọi gradient bất biến theo mọi temperature. Trong xấp xỉ temperature cao với logits được xét sau centering, pT−qT giảm xấp xỉ theo 1/T; đó là động lực cho việc giữ scale gradient ở bậc tương tự.

Temperature để tạo soft targets cũng khác temperature/top-p của generation. Một cái đổi distribution trong loss; cái kia đổi distribution thu rollout. Có thể chọn chúng khác nhau nhưng phải ghi cả hai. Nếu báo teacher/student log-probs ở T=1 trong khi rollout được lấy dưới distribution đã biến đổi, điều kiện on-policy của estimator cần được xét lại. Đổi temperature riêng cho mỗi teacher trước khi trộn còn đổi ý nghĩa target chung; xem [KD3](lesson:kd-mixtures).

## Logits, probabilities và numerical stability

Tính log-softmax bằng log-sum-exp có trừ max thay vì softmax rồi log một số đã underflow thành 0. Cross-entropy/KL thường được tính bằng log-probs cùng probabilities target; đảo input/target trong API có thể đổi chiều KL mà không gây lỗi shape. Chẳng hạn `KLDivLoss` của PyTorch nhận input theo log-space và target theo quy ước của tham số tương ứng; hãy đối chiếu tài liệu phiên bản đang dùng, kể cả `log_target` và reduction. Tên thứ tự tham số của API không thay thế ký hiệu toán học p/q.

Một common logit offset không đổi softmax: [2;1] và [12;11] biểu diễn cùng distribution. Vì thế matching raw logits bằng MSE cần quyết định có centering, projector hoặc normalization không; không đồng nhất nó với KL chỉ vì cùng truyền knowledge. [MR14](lesson:mr14) đi sâu vào pairwise logit gaps và Concrete Score Distillation. Khi giảm precision, ghi dtype và cách lưu logits/log-probs; thay đổi số học có thể quan trọng ở teacher tail dù top-1 không đổi.

## Từ một prefix tới batch

Phải ghi rõ loss được cộng hay lấy mean theo vocabulary, token, response hoặc domain. Gradient p−q ở trên dành cho một prefix với tổng trên vocabulary; một mean thêm trên V sẽ nhân scale 1/V. Mean toàn token và mean từng response cũng tạo weighting khác khi độ dài thay đổi. Padding/prompt phải được xử lý theo action mask trước reduction; mask không tự chữa NaN/Inf đã xuất hiện. [MR3](lesson:mr3) giải thích domain token budget và optimizer effects.

Điều kiện “prefix cố định” là thiết yếu. Nếu h được student sinh và ta lấy gradient của cả expected objective qua distribution h, H(q(.|h)) có thể thay đổi theo nơi student đi tới, dù teacher frozen. CE và conditional forward KL lúc đó không tự có cùng full gradient. Nếu detach prefix sampler, local gradients có thể trùng; [KD2](lesson:kd-estimators) phân biệt hai cấp này bằng ví dụ. Bài tập là tính các đại lượng của cặp hai token ở trên trước khi mở lab, rồi đổi temperature và giải thích đại lượng nào thật sự được giữ cố định.

# kd-estimators
## Viết objective trước khi gọi tên estimator

OPD bao gồm nhiều cách học từ teacher trên rollout student. Một công thức sampled log-ratio có thể là estimator của một đại lượng và là hệ số surrogate cho một đại lượng khác. Ta cần phân biệt giá trị KL, gradient chính xác tại prefix cố định, local update trên prefix vừa thu và full gradient của một sequence objective. [MR2](lesson:mr2) đã chỉ ra occupancy term bằng cây hai bước; bài này bổ sung các gradient có thể tính bằng tay và lỗi computational graph thường gặp.

Giữ prefix h cố định, teacher q frozen và student p=softmax(z) có cùng support thích hợp. Xét D=Σv pv log(pv/qv), với q dương nơi p dương. Đạo hàm theo pj là log(pj/qj)+1. Nhân với Jacobian softmax rồi rút gọn, hạng +1 tự khử do tổng probabilities bằng 1. Kết quả không phải chỉ đạo hàm của log-prob tại token đã lấy mẫu.

$$\frac{\partial D}{\partial z_j}=p_j\left(\log\frac{p_j}{q_j}-D\right)$$

## Score estimator và stop-gradient

Với a được lấy từ p, score vector theo logits là onehot(a)−p. Đặt r(a)=logp(a)−logq(a), ta có ∇D=E[r(a)∇logp(a)] ở prefix cố định. Nếu tối đa J=−D, hệ số đổi dấu thành A=logq−logp. Một sampled A không phải toàn bộ negative KL; chỉ kỳ vọng của nó theo đúng p bằng −D. Nó cũng không phải nhãn correctness hay một value advantage đã học.

$$\nabla_zD=\mathbb E_{a\sim p}\left[\operatorname{sg}\!\left(\log\frac{p(a)}{q(a)}\right)\nabla_z\log p(a)\right]$$

Ví dụ p=[0,5;0,5], q=[0,8;0,2] có D≈0,2231. Gradient D theo logits là [−0,3466;+0,3466]. Nếu chọn token đầu, A≈+0,4700; token sau cho A≈−0,9163. Mỗi mẫu cho một hướng nhiễu; kỳ vọng của score update tối đa J bằng [+0,3466;−0,3466]. Tham số dùng chung và các token khác còn ảnh hưởng update thực tế, nên không hiểu dấu A là bảo đảm probability của token đó tăng sau mọi optimizer step.

## Hai bẫy autodiff khác nhau

Bẫy thứ nhất là lấy các token rời rạc đã detach rồi minimize trung bình logpθ(a)−logq(a), chỉ backprop qua logp. Ở thời điểm sampling từ pθ, kỳ vọng gradient này là E[∇logp]=0, thường khác ∇D. Token sampling không tự cung cấp đạo hàm của probability weights. Nếu tính full-vocabulary D với probabilities p còn nằm trong computational graph thì khác: autodiff có thể lấy cả phần đạo hàm qua weights p theo công thức đã nêu.

Bẫy thứ hai là viết score-surrogate r(a)logpθ(a) nhưng không detach r đang chứa logpθ. Đạo hàm theo tọa độ nhận thêm một hạng không thuộc estimator định nghĩa ban đầu. Với p=[0,6;0,4], q=[0,8;0,2], gradient D tọa độ đầu bằng 0,24 ln(3/8)≈−0,2354. Surrogate không detach nói trên thêm 0,24 ln(3/2)≈+0,0973, thành khoảng −0,1381. Tại p đều, hạng sai có thể tình cờ bằng 0; chỉ thử uniform fixture có thể bỏ sót lỗi.

Các con số này xét một step tại distribution sampling và tọa độ logits độc lập; chúng không mô tả mọi objective có reward phụ thuộc θ. Với batch từ pold, một surrogate dùng ratios/advantages frozen phải nêu thời điểm tính r, có refresh không và có clipping không. Recompute actor probabilities không tự biến prefix cũ thành on-policy mới. [R4](lesson:rl-ppo), [MR3](lesson:mr3) và [IcePop](lesson:icepop) giúp tách behavior, staleness và train–inference mismatch.

Nếu cộng outcome reward trong một bandit một bước, baseline cần được xét riêng. Với n actions độc lập cùng lấy từ một p tại prefix cố định, reward R không phụ thuộc θ và baseline trung bình có chứa chính sample, kỳ vọng mean[(Ri−Rbar)scorei] bằng (1−1/n) lần gradient expected reward. Nó không phải estimator không lệch của gradient ban đầu; khi cộng cùng một OPD term không bị scale như vậy, trade-off tương đối cũng đổi. Baseline expected reward chính xác, hoặc leave-one-out mean khi n>1 trong setting này, tránh self-inclusion đó. Không kéo công thức iid này sang group clipping, chuẩn hóa độ lệch chuẩn hay mixed-prefix batches mà chưa phân tích lại. Ví dụ bandit ở [MOPD](lesson:mopd) dùng exact expected-reward baseline để làm rõ điều kiện.

## Local token update khác sequence gradient

Với một sequence, log-ratio cả chuỗi là tổng log-ratio tokens. Full sequence reverse-KL gradient có score ở mỗi token nhân reward-to-go, sau khi dùng lập luận nhân quả loại rewards quá khứ. Dùng chỉ immediate A tại mỗi prefix là một local/semi-gradient design, không tự giữ toàn bộ tác động lên states tương lai. GKD và MiniLLM có những lựa chọn estimator khác nhau; không gom cả hai thành “chỉ thay một dòng advantage”. Đọc công thức và cách lấy gradient của từng paper.

Một hệ quả khác: CE(qh,ph) và forward KL(qh||ph) có cùng local gradient khi h frozen, nhưng không nhất thiết cùng full gradient qua dh. Giả sử student chọn nhánh L với xác suất u; chỉ tính loss ở bước sau. Teacher/student tại nhánh L cùng [0,5;0,5], tại R cùng [0,9;0,1], và các conditional distributions này được giữ cố định. Expected conditional KL bằng 0; expected CE bằng u ln2+(1−u)H(0,9;0,1), có đạo hàm theo u khoảng 0,3681. Entropy teacher không còn là hằng theo lựa chọn nhánh.

## Top-k trong MOPD có thể là loss trên khối lượng chưa chuẩn hóa

MOPD của Ma và cộng sự nêu một top-k loss gồm Σv∈S[pv log(pv/qv)−pv+qv] tại mỗi prefix. Đây là dạng generalized KL trên các coordinates giữ lại, dùng probabilities của distribution gốc. Khi S là toàn vocabulary, hai hạng tuyến tính triệt tiêu vì tổng p=q=1. Trên subset, chúng không tự triệt tiêu; bỏ chúng hoặc chuẩn hóa lại p/q trong S sẽ định nghĩa một loss khác. Không được gọi mọi phép cắt top-k là cùng một KL.

$$I_S(p,q)=\sum_{v\in S}\left[p_v\log\frac{p_v}{q_v}-p_v+q_v\right]$$

Với p=[0,5;0,5], q=[0,8;0,2], S chỉ chứa token đầu: IS≈0,0650, full reverse KL≈0,2231, còn KL sau khi chuẩn hóa cả hai về singleton S bằng 0. Chỉ giữ p0 log(p0/q0) lại cho khoảng −0,2350 và không phải generalized KL không âm ở trên. Nếu p vẫn là softmax toàn vocab, một logit ngoài S vẫn có thể nhận gradient qua normalization; loss không viết trực tiếp token đó không đồng nghĩa đạo hàm bằng 0. [MR13](lesson:mr13) mở rộng audit support và action-critical tokens.

Cũng trên fixture này với support cố định, gradient theo logit student đầu của IS khoảng −0,1175; nếu bỏ các hạng tuyến tính, gradient thành khoảng +0,1325. Như vậy đây có thể là đổi cả hướng update, không chỉ khác một hằng số loss. Lab suy cả hai từ Jacobian softmax để người học đối chiếu.

## Artifact cần ghi trước khi triển khai

Hãy ghi thành một bảng: objective ở cấp nào, distribution lấy mẫu là gì, teacher access nào, thành phần nào detach, reduction nào và estimator nào bị clip/truncate. Lab đối chiếu công thức gradient trên tập hữu hạn và ba nghĩa của sparse loss bằng arithmetic; nó không chạy autograd của framework hay huấn luyện LLM. Bài tập chuyển giao là chọn một case nonuniform, suy score expectation bằng tay và chỉ ra vì sao một scalar loss value đúng chưa chứng minh computational graph có đúng gradient.
