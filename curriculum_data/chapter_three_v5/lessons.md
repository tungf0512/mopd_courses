# od-sequence-gradients
## Đặt rõ biến trước khi lấy đạo hàm

Tại prefix h cố định, [KD2](lesson:kd-estimators) suy score estimator cho conditional reverse KL. Khi h do chính student tạo, xác suất ghé h cũng thay đổi trong training. Bài này nối hai phép tính trên một cây chỉ có bốn leaves. Dùng nó để tự đọc một implementation: outer expectation lấy theo ai, loss cộng những vị trí nào, và graph giữ sampler cố định ở bước nào? Các số bên dưới được tự suy để minh họa toán, không phải kết quả đo một model.

Giữ một prompt, horizon đúng hai actions và vocabulary hai ký hiệu ở từng bước. Student chọn A ở bước đầu với probability α=sigmoid(a), B với 1−α. Sau A, student chọn X với β=sigmoid(b). Sau B, student chọn X với γ=sigmoid(c). Teacher root chọn A/B đều 1/2, sau A chọn X/Y đều 1/2, sau B chọn X/Y với probabilities (0,8;0,2). Teacher đóng băng và mọi probabilities dương. Các tham số a,b,c tách riêng giúp nhìn rõ nơi mỗi derivative xuất hiện.

## Chain rule trên giá trị objective

Student joint distribution trên AX,AY,BX,BY là (αβ;α(1−β);(1−α)γ;(1−α)(1−γ)). Teacher joint law là (0,25;0,25;0,40;0,10). Cộng p(y)log[p(y)/q(y)] trên bốn leaves cho cùng giá trị với conditional chain rule. Gọi D_A và D_B là KL ở hai prefixes sau action đầu.

$$D_{\rm seq}=D_{\rm root}+\alpha D_A+(1-\alpha)D_B.$$

Tại α=β=γ=1/2, D_root=D_A=0 và D_B=ln1,25≈0,223144. Sequence KL bằng half ln1,25≈0,111572 nat. Term KL tại prefix B có trọng số 1/2, không phải một mean tùy ý theo số prefix rows đã chọn. Nếu logs oversample nhánh B rồi lấy unweighted mean, quantity đã khác sequence KL của student. Các bài [IT8](lesson:it-sequences) và [MR2](lesson:mr2) giữ trọng số đó trong công thức chung.

Giờ lấy derivative theo logit a của root. Vì dα/da=α(1−α), derivative đầy đủ là derivative root KL cộng α(1−α)(D_A−D_B). Tại điểm đang xét, root policies khớp nên direct derivative root KL bằng 0, phần còn lại bằng −ln1,25/4≈−0,055786. Đạo hàm theo b bằng 0. Đạo hàm theo c bằng (1−α)γ(1−γ)log[(γ/(1−γ))/(0,8/0,2)]=−ln4/8≈−0,173287.

## Vì sao local objective cho một vector khác?

Nếu lấy các prefixes theo student hiện tại rồi giữ chúng cố định trong backward, direct loss ở root vẫn cho derivative a bằng 0. Conditional losses sau A và B không chứa a. Local gradient vector theo (a,b,c) vì thế là (0;0;−0,173287). Full sequence gradient là (−0,055786;0;−0,173287). Đổi dấu hai vectors nếu muốn viết hướng maximize negative KL.

Sự khác biệt ở root mô tả hai hành vi. Full objective có thể giảm expected KL bằng cách ghé A nhiều hơn, nơi student hiện khớp teacher tốt. Local matching trên batch tập trung sửa conditional behavior tại các prefixes đã đến. Trong toy, khi c chưa được sửa, full direction có thể ưu tiên root A dù teacher root vẫn là 1/2. Điều này xuất phát từ future mismatch trong objective. Một thuật toán giữ occupancy cố định cần được mô tả theo chính lựa chọn ấy.

## Suy score estimator trên cả chuỗi

Đặt ℓ_t=log q(y_t|h_t)−log p(y_t|h_t), J=E_p sum_t ℓ_t=−D_seq. Khi lấy derivative của expectation, có score của joint distribution nhân return và direct derivative của integrand. Direct derivative bằng −E_p∇log p(y)=0 dưới finite normalized law này. Phần score có thể viết thành sum_t score_t nhân tổng ℓ trên chuỗi. Rewards trước action t là các hàm của history đã có, nên conditional expected score của t nhân những rewards ấy bằng 0. Ta được reward-to-go.

$$\nabla J=\mathbb E_{y\sim p}\left[\sum_t\left(\sum_{u\ge t}\ell_u\right)\nabla\log p(y_t|h_t)\right].$$

Tại root trong fixture, ℓ_1=0 trên cả A và B. Sau A, expected ℓ_2=0. Sau B, expected ℓ_2=−ln1,25. Score root theo a lần lượt +1/2 và −1/2. Kỳ vọng root contribution bằng (1/2)×(−ln1,25)×(−1/2)=+ln1,25/4, khôi phục đúng ascent direction còn thiếu. Immediate-only reward bỏ hạng này. Sau B, expected late score contribution bằng +ln4/8, khớp ascent theo c.

## Đồ thị tính toán và giảm phương sai

Với exact on-policy sampling và fixed teacher, detached reward-to-go nhân differentiable log-prob cho đúng expectation trong toy. Chỉ backward sum logp−logq trên token IDs đã lấy không tạo derivative của sampling law. Nếu lấy full-vocabulary conditional derivative tại từng visited prefix, ta tính chính xác phần direct local gradient ở state ấy, nhưng vẫn cần occupancy term nếu mục tiêu là full sequence KL.

Có thể cộng expectation trên hai actions tại một prefix thay cho một draw để giảm action-sampling variance khi conditional distribution truy cập được. Phần future returns vẫn cần conditional expectations hoặc samples. Một prefix baseline trước action giữ mean score term theo các assumptions của [R3](lesson:rl-pg). Nếu baseline nhìn sampled action hoặc nhóm samples phụ thuộc, proof phải làm lại. Các kỹ thuật single-step/long-term trong MiniLLM được hiểu dễ hơn khi đã viết đầy đủ các đường đạo hàm.

## Chuyển từ cây sang một sequence thật

Với EOS, có thể dùng một horizon hữu hạn chung và absorbing symbol sau khi dừng. Chấm probabilities cho cùng output event và cùng stopping rule để chain rule giữ nghĩa. Nếu objective chia theo actual response length, lấy mean theo token thay vì sum hoặc thêm discount, phải viết lại quantity rồi suy derivative. Reward-to-go của objective cũ không tự phục vụ objective mới. Nếu teacher chỉ chấm text không chứa EOS trong khi student likelihood có EOS, cả event sequence đã thay đổi.

Lab liệt kê bốn leaves, exact KL và hai analytic vectors, sau đó tính expectation của full-return và immediate-only score estimators. Khi tự thực hành, đổi β để thêm mismatch sau A, rồi kiểm dấu root term khi D_A lớn hơn D_B. Tiếp theo cho D_A=D_B để thấy phần occupancy triệt tiêu dù hai branches vẫn có KL dương. Đọc kết quả dựa vào objective và parameterization, thay vì chỉ từ tên loss.

# od-state-coverage
## Teacher trả lời tại những trạng thái nào?

Hai students có cùng token error trên demonstrations nhưng có thể khác nhiều khi tự generate. [MR1](lesson:mr1) giới thiệu DAgger và exposure bias. Bài này theo vòng lặp data collection, expert labeling, replay và policy refresh để chỉ ra dữ liệu nào đã thật sự được học. Một rollout mới chọn states. Query teacher ở states ấy chọn supervision. Optimizer step thay policy và do đó đổi states của vòng sau.

Ví dụ agent tìm một hóa đơn. Expert luôn mở đúng thư mục rồi đọc tổng tiền. Student có 10% xác suất mở thư mục khác và ở đó có thể đọc nhầm, quay lại hoặc gọi tìm kiếm. Demonstration prefixes chỉ chứa thư mục đúng. Student prefixes đưa cả lỗi mở thư mục vào tập cần gán nhãn. Nhưng teacher phải biết trạng thái file system mà learner đang nhìn. Teacher được hỏi với một prompt chỉ có đề gốc nhưng thiếu tool result không thực sự chấm đúng state student đã tạo.

## Phép đếm đơn giản cho lỗi tích lũy

Lấy horizon T, expert deterministic và per-step disagreement của learner dưới expert-state distribution không quá ε. Coupling learner với expert cho tới lỗi đầu tiên và dùng union bound cho xác suất đã lệch trước hoặc tại t không quá tε. Nếu worst-case loss mỗi bước trong [0,1] xuất hiện sau khi rời đường expert, bound cho expected excess cost có thể có order εT², tối đa bằng T. Đây là một cơ chế giải thích error compounding dưới các assumptions này.

Với T=10 và ε=0,01, tổng tε từ t=1 tới 10 bằng 0,55. Con số là upper bound của toy worst-case mechanism, không là probability lỗi 55% hoặc task failure rate đo được. Nếu một lỗi có thể được sửa trong một bước, bound worst-case rất lỏng. Vì thế đo recovery trên learner states hữu ích hơn chỉ lấy teacher-state accuracy rồi suy outcome. DAgger dùng learner-visited states với expert supervision và dataset aggregation. Kết quả lý thuyết còn cần reduction assumptions, learning/regret conditions và cách chọn policy đầu ra.

## Một vòng dataset aggregation có đủ định danh

Ở vòng 1, thu 100 prefixes từ student S₁ và hỏi teacher T₁ tại từng prefix. Ở vòng 2, S₂ tạo 100 prefixes mới. Nếu uniform replay cả 200 rows, state distribution training bằng empirical mixture của hai batches, còn label source tùy teacher snapshot đã chấm từng row. Nếu chỉ dùng 100 rows mới, state distribution theo rollout mới. Hai lựa chọn có thể cùng giữ teacher labels nhưng weighting states khác.

Giả sử vùng lỗi E chiếm 40/100 ở batch đầu và 10/100 ở batch sau. Fresh-only có E share 10%. Equal replay có E share 25%. Replay có thể giúp giữ recovery behavior ở vùng ít quay lại sau khi model tốt hơn, nhưng còn chi phí và độ lệch khỏi current occupancy. Để kiểm, giữ một evaluation slice ở E, một slice theo current rollouts và một held-out task suite. Lưu vòng thu, actor version, prompt, full prefix, teacher snapshot và weight của row. Dataset aggregation khác việc recompute labels, hai đồng hồ cần được tách.

## Trộn teacher rollouts và trộn từng action

Một recipe có thể chọn teacher hoặc student làm nguồn cho cả response. Recipe khác dùng một convex mixture của next-token policies ở mỗi bước. Hai laws không bằng nhau. Xét hai complete strings 00 và 11, student luôn 00, teacher luôn 11. Chọn whole-response source với weights 1/2 cho mass 1/2 trên mỗi string ấy. Nếu ở mỗi bước chọn token 0 hoặc 1 độc lập với weights 1/2 trong toy này, ta có 00,01,10,11 đều mass 1/4.

Khi teacher-mixed rollouts tạo behavior µ khác student p, muốn dùng estimator có expectation theo p cần kiểm cả weights và support. Có thể query teacher full distribution trên states hỗn hợp rồi dùng local supervised objective với frozen states, nhưng outer state law của objective đó là mixture đã chọn. GKD cho phép nguồn dữ liệu trộn và các divergence choices. MiniLLM có teacher-mixed sampling với thiết kế correction và variance riêng. Đừng gộp hai recipe chỉ vì cùng dùng teacher và student.

## Recovery có thể bất khả thi và label có thể phụ thuộc tương lai

Nếu learner xóa file duy nhất chứa thông tin cần trả lời, teacher tại state sau đó cũng có thể không cứu được task dưới action space hợp lệ. Expert supervision vẫn có thể giúp báo lỗi, dừng hoặc phục hồi nếu environment hỗ trợ. Nhưng đánh giá task success cần tính sự mất thông tin do action đầu. Trong text reasoning, teacher có thể tiếp tục hợp lý sau một tiền đề sai mà không phát hiện premise ban đầu. Thêm state coverage chưa tự giải label quality.

Teacher có đáp án hoặc tài liệu bổ sung có thể cung cấp privileged labels. Nếu input learner ở deployment không đủ xác định target, irreducible uncertainty vẫn còn. Hai cases cùng visible input x xuất hiện bằng nhau với hidden answers A/B, teacher biết hidden answer, student không biết. Forward-KL projection trung bình là (1/2,1/2). Không classifier deterministic chỉ dựa vào x nào vượt 50% accuracy trên toy population ấy. Giá trị của privileged information phụ thuộc việc visible context còn signal hữu ích hay không.

## Đo coverage theo state và theo ngân sách

Chọn trước các slices như wrong-tool branch, prefix length, recovery action và domain. Đo số prefixes được teacher chấm, số unique families, task return khi bắt đầu từ một state và rollout cost để tới state đó. Độ gần cosine trong teacher representation có thể giúp tạo nhóm để phân tích, nhưng không chứng minh hai states có cùng valid actions, rewards hay gradient.

Bài tập là viết log của ba vòng: fresh data, replay mixture và current deployment rollout distribution. Chọn một state family từng được học rồi ít ghé ở vòng 3. Đối chiếu retained label, actual learner recovery và tổng teacher queries. Một experiment có kiểm soát giữ loss, teacher và token budget khi thay state source, rồi giữ state source khi so hard label với soft feedback. Nhờ vậy có thể quy kết tác động của collection và target riêng rẽ. Lab tính các mixtures và bound toy bằng sums hữu hạn.

# od-query-design
## Mức truy cập teacher định nghĩa những estimator làm được

Một dịch vụ teacher có thể trả một continuation, các top-k log-probs, log-prob cho token bất kỳ student yêu cầu, hoặc full-vocabulary distribution. Bốn giao diện này chứa thông tin khác nhau. [MR11](lesson:mr11) cho bản đồ black-box access. [KD4](lesson:kd-contracts) giữ token events và [MR13](lesson:mr13) phân tích truncation. Ta đi từ quyền truy cập đến một thiết kế query có thể tính variance, bias và ngân sách.

Tại prefix h do student sinh, nếu API chỉ trả một action a∼q(.|h), dùng −log p(a|h) cho một sampled forward-CE loss. Với prefix và teacher law đóng băng, expectation của score gradient là gradient forward cross-entropy. Cần teacher thật sự sample từ q đã khai báo. Nếu API trả greedy argmax, bạn đang học deterministic pseudo-label tại prefix ấy. Đó là một target khác và không cung cấp distribution mềm còn lại.

## Selected probabilities chưa xác định teacher tail

Cho student p=(0,5;0,25;0,25). Teacher có thể là q₁=(0,8;0,1;0,1) hoặc q₂=(0,8;0,19;0,01). Hai teachers cùng trả top-1 token và probability 0,8, cùng tail mass 0,2. Student reverse KL tới q₁ bằng khoảng 0,223144 nat, tới q₂ bằng khoảng 0,638326 nat. Từ riêng top-1 row không nhận dạng được full loss hoặc hai tail gradient coordinates.

Một API cho teacher probability của sampled student action sẽ trả lời được event đang cần trong immediate score estimator, kể cả action nằm ngoài teacher top-k. Nếu teacher probability bằng 0 trên student-supported action, reverse KL có thể vô hạn. Không thêm epsilon rồi gọi là cùng objective. Nếu chỉ có rounded top-k log-probs, lưu threshold và precision của output; teacher positive mass thật có thể đã được làm tròn về 0. Muốn đo full conditional matching cần thêm giả định hoặc query coverage tương ứng.

## Phân bổ ít queries bằng một selector có trọng số

Giả sử có một batch prefixes đóng băng, mỗi row i có scalar contribution c_i theo một coordinate gradient hoặc loss đã định. Chọn query indicator Z_i với known probability a_i>0. Nếu E[Z_i|row_i]=a_i và contribution khi được query giữ cùng contract, thì Z_ic_i/a_i có conditional expectation c_i. Selector có thể dùng proxy student entropy hoặc domain trước khi biết teacher output. Mỗi probability phải được ghi trước quyết định và tuân theo randomization thực tế.

$$\mathbb E[Z_i c_i/a_i\mid\mathrm{row}_i]=c_i,\qquad \operatorname{Var}(Z_ic_i/a_i\mid\mathrm{row}_i)=c_i^2\frac{1-a_i}{a_i}.$$

Với c=(1;3), a=(1;1/4), expected queried rows là 1,25. Weighted total giữ expectation 4. Unweighted selected total chỉ có expectation 1,75. Conditional variance của weighted total từ independent selection indicators là 27, vì contribution thứ hai nhân weight 4 khi được chọn. Bỏ low-priority rows hoàn toàn, a=0, làm mất nhận dạng mean của full frozen batch ở những rows ấy. Nếu mục tiêu chính là ưu tiên một subset, hãy định nghĩa subset objective thay vì nhận là unbiased full-batch estimate.

## Query probability nhỏ không đồng nghĩa tiết kiệm hiệu quả

Nếu scalar c_i biết sẵn và mỗi query có chi phí như nhau, bài toán giảm selection variance với expected query budget cố định có nghiệm a_i tỉ lệ |c_i|, cap tại 1, cho những coordinates có contribution khác 0. Với vector gradient và tiêu chí tổng variances theo tọa độ, thay |c_i| bằng norm của vector theo metric đã chọn. Nhưng biết contribution thật thường đã cần hỏi teacher, nên trong practice chỉ có proxies hoặc pilot. Ghi teacher queries dùng cho pilot vào budget và kiểm correlation proxy với actual contributions trên audit slice.

Student entropy cao có thể do ambiguity hợp lý, còn student tự tin ở action sai có entropy thấp mà teacher phản đối mạnh. Vì thế so query policies random, student proxy và một diagnostic oracle trên cùng prefix set nếu có điều kiện. Với deployment task, kiểm false calls, missing required calls, correctness và retention, không chỉ training KL. Như [MR13](lesson:mr13), một teacher tail token có thể mang thông tin quyết định hành động.

## Queries theo token, response và costs của engine

Một causal teacher forward có thể chấm nhiều positions trong cùng response. Query count theo positions và API bill theo request không đủ đo GPU compute. Sparse selection của 10% positions nhưng vẫn forward toàn response có thể giữ gần như toàn chi phí hidden-state computation. Nếu API chỉ trả selected token log-probs, phía server còn có thể phải tính normalization trên vocabulary. Giữ bảng requested positions, teacher input/output tokens, padded tokens, forward/chunk count, wall time và checkpoint.

Nhiều responses dùng chung prefix có thể tái sử dụng một số teacher cache ở eval deterministic khi state và position contract giống nhau. Nếu labels qua nhiều teacher snapshots được cache, keys cần cả version, full conditioning, tokenizer, position rule và temperature. Teacher input có hidden answer hoặc retrieval snippet cũng là phần của key. Dùng teacher answer từ request khác mà chỉ match prompt text có thể đưa signal sai ngay khi số probability vẫn hợp lệ.

## Giới hạn của lập luận selection và bước nghiên cứu tiếp

Identity inverse-probability ở đây giữ frozen finite batch contributions và selector probabilities cố định đối với backward đang xét. Nếu muốn gradient của một objective mà data generation hoặc selector policy phụ thuộc theta, phải phân tích các đường đạo hàm ấy riêng. Nếu weight bị clip, bias–variance trade-off đổi. Khi selection dùng teacher output chỉ thu ở một subset, cần cơ chế ước lượng query propensities có thể kiểm, không gán a bằng observed selected fraction sau khi chọn deterministic.

Bài thực hành liệt kê hai tail distributions và bốn selection outcomes để đối chiếu expected totals và variance. Từ đó thiết kế một experiment card gồm teacher interface, estimator target, query policy, audit subset, reported cost và task metrics. Cùng một budget nên có baseline uniform querying trước khi quy chất lượng cải thiện cho độ phức tạp của selector.
