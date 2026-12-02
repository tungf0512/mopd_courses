# vr-estimators
## Tách reward, advantage và surrogate

Một batch RLVR có thể giữ nguyên reward nhưng tạo gradient khác khi đổi baseline, chuẩn hóa, clipping hay cách lấy trung bình token. Vì vậy tên thuật toán không đủ để tái lập một update. Trước tiên xác định objective mong muốn, sau đó estimator được lấy trên dữ liệu nào, cuối cùng surrogate thực sự được code. Bài này xét reward cuối phản hồi cố định theo tham số, chưa gồm KL, để nhìn rõ baseline; khi thêm regularization phải suy lại thành phần liên quan.

Với một đề x, đặt s(y)=∇θ log πθ(y|x). Nếu phân phối chuẩn hóa có support thích hợp và đổi được đạo hàm với tổng/kỳ vọng, E[s(y)|x]=0. Do đó trừ baseline b(x) không phụ thuộc phản hồi được lấy mẫu giữ nguyên kỳ vọng score gradient. Baseline có thể phụ thuộc θ nhưng được giữ cố định trong phép lấy gradient của surrogate REINFORCE; tự động đạo hàm xuyên baseline tạo thêm hạng mà lập luận trên không cho phép bỏ qua.

$$\mathbb E[(r(x,y)-b(x))s(y)\mid x]=\mathbb E[r(x,y)s(y)\mid x]$$

## RLOO: lấy những phản hồi khác làm baseline

Với G≥2 phản hồi độc lập cùng policy và cùng đề, baseline leave-one-out của phản hồi i là trung bình reward của G−1 phản hồi còn lại. Có điều kiện theo x, baseline ấy độc lập với y_i dưới giả định lấy mẫu độc lập. Điều kiện này quan trọng: beam search, chọn top phản hồi rồi lập nhóm hoặc cơ chế lấy mẫu tương quan không tự thỏa lập luận. Bài gốc REINFORCE-style RLHF trình bày RLOO trong bối cảnh alignment; reward verifier có thể thay nguồn reward mà không biến mọi chi tiết triển khai thành giống nhau.

$$A_i^{\mathrm{LOO}}=r_i-\frac{1}{G-1}\sum_{j\ne i}r_j=\frac{G}{G-1}(r_i-\bar r)$$

Ví dụ G=4, rewards=[1,0,0,0]. Mean là 0,25; các độ lệch là [0,75;−0,25;−0,25;−0,25]. RLOO cho [1;−1/3;−1/3;−1/3]. Hai vector tỷ lệ 4/3 trong nhóm này. Nếu lấy mean có chứa chính reward_i mà không nhân lại hệ số, estimator reward-only ở setting lý tưởng bị nhân (G−1)/G so với REINFORCE không baseline. Đó là phát biểu về kỳ vọng và tỷ lệ gradient dưới giả định đã nêu, không phải bằng chứng hai pipeline training cho cùng weights.

## GRPO và chuẩn hóa theo nhóm

Một dạng GRPO chuẩn hóa độ lệch reward bằng độ lệch chuẩn trong nhóm, rồi dùng advantage đó trong surrogate có ratio và clipping. Nếu dùng population standard deviation và không epsilon trong nhóm ví dụ, std=√3/4 và advantages=[√3;−1/√3;−1/√3;−1/√3]. Nếu thư viện dùng sample standard deviation hoặc đặt epsilon ở vị trí khác, con số thay đổi. Ghi đúng cấu hình thay vì coi giá trị từ một công thức là chuẩn chung cho mọi framework.

Chia cho std phụ thuộc cả nhóm khiến trọng số tương đối giữa các đề đổi theo reward variation. Không được dùng đẳng thức RLOO ở trên để khẳng định standardized GRPO là một estimator không chệch của cùng objective reward thô. Với rewards đồng nhất, tử số bằng 0; cần policy rõ cho std=0 để tránh NaN. Trong setting reward-only, centered advantage của nhóm đó bằng 0, nhưng KL hay entropy loss bổ sung vẫn có thể tạo gradient.

## ReMax: một phản hồi greedy làm đối chứng

ReMax dùng reward của phản hồi greedy cho cùng đề làm baseline của phản hồi được lấy mẫu. Trong setting cơ bản, phản hồi greedy được xác định bởi policy hiện tại và quy tắc tie-breaking, không bởi mẫu ngẫu nhiên đang được chấm; giữ baseline detach trong surrogate. Baseline có ý nghĩa là đối chiếu với điều policy thường làm khi greedy, không phải mô hình value được fit bằng hồi quy. Nó cần thêm lượt sinh/chấm greedy nên phải tính chi phí, dù không cần một critic riêng.

Một greedy response sai với reward 0 khiến phản hồi đúng được advantage dương, phản hồi sai được 0 trong ví dụ nhị phân. Nếu greedy đúng với reward 1, phản hồi đúng có advantage 0 và phản hồi sai có advantage âm. Estimator vẫn có thể học qua việc giảm các lựa chọn sai; không nên kết luận tất cả gradient biến mất khi greedy đã đúng. Một baseline hợp lệ về kỳ vọng cũng không được bảo đảm giảm variance trong mọi phân phối; phải đo thay vì coi tên “baseline” là một định lý giảm variance phổ quát.

## PPO với critic giữ vai trò gì?

PPO thường dùng value function và GAE để tạo advantage theo thời gian; critic có thể tận dụng thông tin trạng thái tiền tố. GRPO/RLOO khai thác nhiều phản hồi cùng đề để tạo baseline, còn ReMax dùng một đối chứng greedy. Đây là những lựa chọn về tín hiệu, chi phí và variance/bias; không có quy tắc rằng reward kiểm được thì critic luôn vô ích. Đọc thêm [Actor–Critic và GAE](lesson:rl-actor-critic) và [bản đồ critic](lesson:u-critic-map) khi nhiệm vụ có nhiều lượt tương tác.

Với phản hồi dài, một reward cuối có thể được gán cho mọi token trong surrogate, nhưng loss trung bình theo response và loss trung bình toàn bộ token không có cùng trọng số. Mask, discount, truncation, KL placement và số vòng reuse dữ liệu cũng thay update. Khi phát biểu “chỉ đổi advantage”, cần thực sự giữ các thành phần này giống nhau trong thí nghiệm; đó là một ablation được thiết kế, không phải mô tả toàn bộ khác biệt giữa các thuật toán.

## Ratio và clipping có giới hạn

Với dữ liệu từ policy hành vi π_old, token ratio thường là exp(logπθ−logπ_old) trên các token được sinh. Surrogate clipped PPO/GRPO hạn chế lợi ích tiếp tục đẩy một số ratio vượt khoảng đã chọn. Nó không cưỡng chế mọi xác suất hoặc KL toàn policy nằm trong một miền cứng sau optimizer step. Nhiều epoch, batch nhỏ hoặc thay sampler có thể làm policy lệch đáng kể; cần theo dõi clip fraction, KL được định nghĩa rõ và độ cũ dữ liệu.

Lab so các vector advantage bằng số hữu tỉ hoặc số thực trên một batch nhỏ; nó không tái hiện đầy đủ PPO, GRPO hay ReMax trên LLM. Bài tập là thay rewards bằng [1,1,0,0], tự tính mean, std và RLOO, rồi chỉ ra phần nào giữ quan hệ tỷ lệ và phần nào thay trọng số giữa đề. Để kết luận về tốc độ học, cần thí nghiệm có policy, sampler, gradient update, nhiều seed và accounting; một bảng advantage chưa đủ.

# vr-systems
## Đơn vị công việc là toàn bộ vòng rollout

Một bước optimizer có thể phụ thuộc hàng nghìn token sinh, nhiều lần gọi checker và cả những nhóm bị loại. Đánh giá hệ thống RLVR cần đo toàn bộ vòng: chọn đề, sinh, chấm, lọc, tạo batch, cập nhật và đánh giá. Số token đưa vào loss chỉ là một phần chi phí. Lưu cả generated tokens, accepted tokens, checker time, số retry và wall time nếu đã chạy thực tế. Một phương pháp trông hiệu quả theo optimizer steps có thể đắt hơn theo tài nguyên tổng.

Ở mỗi giai đoạn, cần một invariant có thể đọc từ log: đủ G phản hồi của cùng đề và policy sinh, reward có version, ERROR không bị lẫn FAIL, masks đúng, old log-probs gắn đúng token. Không gom phản hồi từ nhiều phiên bản model vào một nhóm rồi coi chúng là các mẫu độc lập cùng policy mà không nêu xử lý khác biệt. Với training bất đồng bộ, ghi cả thời điểm và phiên bản checkpoint để đo độ cũ dữ liệu thay vì chỉ ghi một cờ “async”.

## Dynamic sampling tạo phân phối mới

Xét rewards nhị phân độc lập có xác suất thành công p cho một đề và G phản hồi. Xác suất nhóm chứa cả đúng và sai là q(p)=1−p^G−(1−p)^G. Với G=4, p=0,5 cho q=0,875; p=0,1 cho q=0,3438; p=0 hoặc 1 cho q=0. Công thức chỉ đúng dưới các giả định độc lập và cùng p; phản hồi tương quan hoặc độ khó thay đổi trong lúc lấy mẫu cần phân tích khác.

$$q(p)=1-p^G-(1-p)^G$$

Nếu giữ lại chỉ nhóm mixed, mật độ đề được dùng cho update tỷ lệ D(x)q(p_x), sau chuẩn hóa. Đây là curriculum ngầm: những đề gần như luôn sai hoặc luôn đúng có xác suất được giữ thấp. Với một đề có q cố định và các lần thử nhóm độc lập, số nhóm kỳ vọng cần sinh để có một nhóm được giữ là 1/q. Ở p=0,1, con số xấp xỉ 2,91 nhóm. Với mixture nhiều đề, acceptance rate trung bình và quy tắc resampling quyết định accounting thực tế; không lấy trung bình 1/q một cách tùy tiện.

## Đọc DAPO như một recipe có phạm vi

DAPO nêu bốn can thiệp chính: tăng biên clip phía trên, dynamic sampling, loss lấy trung bình theo token và xử lý reward cho phản hồi quá dài. Đây là các thành phần được thử trong setting của báo cáo, không phải bốn điều kiện cần cho mọi RLVR. Bài này dùng chúng để hỏi can thiệp đổi estimator, phân phối dữ liệu, weighting hay reward ở chỗ nào. Khi thử lại, giữ các thành phần còn lại cố định và dùng evaluator độc lập để đọc kết quả.

Clip-higher đổi surrogate bằng cách cho ngưỡng trên và dưới khác nhau; nó không bảo đảm entropy sẽ tăng trên mọi task. Dynamic sampling đổi dữ liệu được đưa vào update và chi phí lấy đủ batch. Token-level averaging đổi trọng số tương đối của phản hồi dài/ngắn. Xử lý overlong thay tác động của giới hạn sinh lên reward. Cần đọc chính cấu hình/code đã ghim nếu muốn tái lập; không tự suy các hệ số từ tên DAPO hoặc trộn chi tiết của nhiều biến thể rồi gọi cùng một recipe.

## Worked example về loss reduction

Cho phản hồi A có hai token hợp lệ, mỗi token loss 2; phản hồi B có sáu token, mỗi token loss 1. Trung bình loss riêng từng phản hồi rồi trung bình hai phản hồi được (2+1)/2=1,5. Gộp tám token rồi trung bình được (2×2+6×1)/8=1,25. Không có lỗi số học: hai reduction đang đặt trọng số khác nhau. Ở reduction toàn token, phản hồi dài hơn có trọng số lớn hơn về tổng số token; gradient thực tế còn phụ thuộc từng token loss và chia sẻ tham số.

Padding, prompt và các span không thuộc hành động phải có mask rõ. Một batch response rỗng không có mẫu số token hợp lệ, nên cần lỗi dữ liệu hoặc quy tắc bỏ batch có báo cáo. Không âm thầm dùng mẫu số tùy ý để che một batch hỏng. Khi đổi maximum length, số token và tỷ trọng trường hợp bị cắt cùng thay đổi; so hai runs mà chỉ nhìn mean loss có thể gây hiểu sai cả chất lượng lẫn chi phí.

## Truncation, EOS và reward components

Phản hồi hết budget trước khi kết thúc không tương đương phản hồi đã kết thúc và sai đáp án. Contract có thể quyết định câu trả lời chưa đủ format bị 0, hoặc có cơ chế shaping riêng; hãy ghi lý do cắt và tách thống kê. Phạt cứng mọi output chạm giới hạn có thể phạt một lời giải đang đi đúng nhưng chưa hoàn tất. Ngược lại, bỏ mọi phản hồi bị cắt khỏi denominator đánh giá có thể làm accuracy trông cao hơn bằng cách che các ca khó.

Nếu reward là accuracy cộng format và một thành phần chi phí, log từng phần. Ví dụ accuracy đứng yên ở 0,4 nhưng format tăng từ 0,5 lên 1 với trọng số 0,2 làm reward trung bình tăng 0,1. Điều được cải thiện ở ví dụ này là format, chưa có bằng chứng accuracy tăng. Với penalty độ dài, một output ngắn vô nghĩa có thể được ưu ái nếu trọng số sai; cần đánh giá task success dưới cùng budget và xem phân phối độ dài có điều kiện theo đúng/sai.

## Dashboard để tìm nguyên nhân

Theo dõi reward distribution, mixed-group rate, verifier ERROR/INVALID, accuracy trên dữ liệu độc lập, entropy theo định nghĩa nhất quán, KL nếu dùng, ratio/clip fraction, gradient norm, response length và truncation rate. Đừng dùng một con số entropy trung bình làm mục tiêu tối cao: cao có thể là nhiễu, thấp có thể là tự tin hợp lý. Khi reward train tăng còn independent accuracy giảm, kiểm tra checker exploitation, leakage, weighting và distribution shift trước khi chỉnh learning rate theo cảm tính.

Lab tính acceptance và accounting từ dữ liệu tổng hợp, minh họa hai reduction, đồng thời đặt giới hạn số lần resampling trong kế hoạch. Nó không chạy worker phân tán hoặc đo throughput GPU. Nhiệm vụ chuyển giao là viết stop condition cho batch có quá nhiều ERROR và cho sampler không lấy đủ mixed groups. Phương án tốt luôn báo partial batch và tổng chi phí đã bỏ ra; nó không lặp vô hạn, cũng không thay đổi mục tiêu âm thầm để log có vẻ đẹp.

# vr-evaluation
## Ba câu hỏi cần đo riêng

Sau một vòng RLVR, ta muốn biết policy làm task tốt hơn không, verifier đáng tin đến đâu và cải thiện có xứng với chi phí không. Training reward chỉ trả lời trực tiếp việc policy được bộ chấm training cho bao nhiêu điểm. Cần evaluator độc lập với mức kiểm tra đủ phù hợp mục tiêu; độc lập ở đây có thể là implementation khác, hidden cases hoặc audit nhãn độc lập, nhưng phải mô tả cụ thể. Hai checker khác tên vẫn có thể dùng chung lỗi parser hoặc chung dữ liệu bị lộ.

Chốt trước tập đề, sampling settings, ngân sách, metric chính, lịch chọn checkpoint và tiêu chí dừng. Dùng validation để phát triển và giữ test cho phép đo cuối. Không sửa ngưỡng chấp nhận sau khi biết model nào được lợi rồi báo như protocol cố định. Khi cần đổi vì lỗi thật, ghi phiên bản mới và chấm lại các phương án đối chiếu bằng cùng protocol. Thí nghiệm nhỏ có thể vẫn hữu ích nếu giới hạn bằng chứng được báo thẳng.

## Confusion matrix của verifier

Trên một tập audit có nhãn đúng/sai độc lập, TP là verifier nhận một đáp án đúng; FP là nhận sai; FN là loại đúng; TN là loại sai. Precision=TP/(TP+FP), recall=TP/(TP+FN), false-positive rate=FP/(FP+TN) khi mẫu số khác 0. Một tỷ lệ không xác định do mẫu số 0 cần hiển thị trạng thái đó, không ép thành 0 hay 1. Nếu audit lấy mẫu phân tầng quá nhiều ca khó, cần trọng số phù hợp mới ước lượng được tỷ lệ ở phân phối vận hành.

Ví dụ 1.000 phản hồi gồm 100 đúng và 900 sai. Verifier nhận 90 trong 100 đúng, đồng thời nhận nhầm 45 trong 900 sai. Recall là 90%; false-positive rate là 5%; precision chỉ là 90/135=2/3. “Chỉ 5% sai bị nhận nhầm” không có nghĩa “95% mẫu được thưởng là đúng”. Với base rate thành công thấp, một lượng false positives nhỏ tương đối vẫn có thể chiếm phần lớn tín hiệu được thưởng.

$$P(C\mid V)=\frac{P(V\mid C)P(C)}{P(V\mid C)P(C)+P(V\mid\neg C)P(\neg C)}$$

Nếu sensitivity=0,9 và FPR=0,05 giữ cố định nhưng base rate P(C)=0,01, precision lý thuyết thành 0,009/(0,009+0,0495)=2/13, khoảng 15,38%. Trong thực tế, sensitivity và FPR có thể cũng đổi theo policy. Vì vậy cần lấy lại mẫu audit qua các checkpoint; không dự báo chất lượng reward mãi mãi từ một confusion matrix của model khởi đầu.

## pass@k không phải chất lượng bộ chọn

Với n mẫu và c mẫu đúng của một đề, ước lượng pass@k thường dùng là 1−C(n−c,k)/C(n,k) khi n≥k, theo protocol lấy mẫu của benchmark. Diễn giải là xác suất một tập k ứng viên có ít nhất một mẫu đúng; nó giả định có cách nhận biết sự tồn tại đó trong đánh giá. Bộ chọn thực tế chỉ nhìn score mà nó được phép quan sát, nên selected accuracy là metric khác. Không dùng gold labels để chọn rồi báo đó là độ chính xác có thể triển khai.

Ví dụ hai đề, mỗi đề bốn ứng viên có nhãn đúng lần lượt [1,0,0,0] và [0,0,0,0]. pass@1 ước lượng trung bình là 0,125; pass@2 là 0,25. Nếu bộ chọn luôn lấy ứng viên cuối thì selected accuracy bằng 0, dù pass@4 bằng 0,5. Đây là khác biệt giữa khả năng có lời giải trong tập và khả năng trả lời đúng sau chọn. [C1](lesson:rlvr) mở rộng cách đọc large-k, giới hạn suy luận và các tranh luận về năng lực.

## So sánh dưới ngân sách có ý nghĩa

So policy trước/sau ở greedy hoặc một mẫu, rồi ở nhiều mức budget bằng nhau, có thể cho thấy lợi ích đến từ policy hay inference search. Ghi số rollout, tokens sinh kể cả mẫu bị loại, checker calls và thời gian/hardware nếu đo thực. Không cần ép mọi chi phí thành một chỉ số nếu không có mô hình giá đáng tin; báo vector chi phí là đủ. Với bài code, timeout của checker cũng là một phần protocol và ngân sách, không phải chi phí được phép bỏ qua.

Phân tầng theo họ bài, độ khó định nghĩa độc lập, ngôn ngữ và mức lệch phân phối. Một điểm trung bình tăng có thể che việc một nhóm quan trọng giảm. Thêm retention tasks để xem các năng lực ngoài miền RLVR có bị ảnh hưởng. Benchmark đã xuất hiện trong pretraining có thể khó audit triệt để; hãy báo điều biết và điều chưa biết thay vì gọi một phép lọc trùng chuỗi là bằng chứng decontamination tuyệt đối.

## Uncertainty theo đơn vị thực nghiệm

Nhiều rollout từ cùng một đề không biến thành nhiều đề độc lập. Khi so hai checkpoint trên cùng tập đề, giữ kết quả theo từng đề và dùng paired comparison phù hợp. Một lựa chọn là bootstrap theo đề, giữ nguyên các rollout và cặp checkpoint bên trong đề; nếu split theo gia đình có phụ thuộc mạnh, cân nhắc resample theo gia đình. Khoảng tin cậy của benchmark sampling không tự bao gồm variance do training seed, nên nhiều seed huấn luyện cần được báo ở tầng khác.

Không kết luận “không có khác biệt” chỉ từ việc một khoảng bất định rộng chứa 0; dữ liệu có thể chưa đủ lực phân biệt. Cũng không chọn seed tốt nhất của một phương án và trung bình mọi seed của phương án còn lại. Báo số lần chạy, tiêu chí chọn checkpoint và mọi thất bại ảnh hưởng kết quả. Một báo cáo trung thực có thể kết luận chưa xác định được lợi ích trong ngân sách hiện có, kèm phép đo tiếp theo cần thu thập.

## Capstone: hồ sơ bằng chứng thay cho một score

Chọn task số hữu tỉ hoặc một miền có checker độc lập phù hợp. Nộp contract và audit checker; manifest split theo họ bài; recipe/checkpoint graph; estimator và masks; accounting toàn rollout; bảng before/after cùng budget; retention và failure cases. Nếu chỉ làm dữ liệu tổng hợp, gắn nhãn toy analysis và không tuyên bố đã huấn luyện reasoning model. Lab đi kèm tính confusion metrics và pass@k từ fixture đã biết, không tải model, gọi API hay thực thi code từ người khác.

Cuối cùng, viết ba câu: bằng chứng nào hỗ trợ điều gì, giả định nào còn chưa kiểm tra và thử nghiệm nào có thể bác bỏ kết luận. Ví dụ “verifier precision trên tập audit X tăng” hẹp hơn “reward hoàn hảo”, nhưng hữu ích hơn cho quyết định bước tiếp theo. Hoàn thành cụm VR1–VR6 nghĩa là bạn có thể thiết kế và giải thích một thực nghiệm RLVR có thể kiểm tra; để tuyên bố tái lập một hệ thống frontier vẫn cần thực thi và đối chiếu toàn bộ protocol của hệ thống ấy.
