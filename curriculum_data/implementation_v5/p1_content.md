# b-token
## Tokenizer contract: Unicode, bytes và special tokens
Thử bốn chuỗi: tiếng Việt có dấu, nhiều khoảng trắng liên tiếp, emoji gồm nhiều code points và văn bản trông giống role marker. Round-trip phải nói rõ đang giữ nguyên bytes hay có normalization có chủ đích. Chữ có dấu nhìn giống nhau có thể có dạng Unicode composed/decomposed khác nhau; một tokenizer nhận bytes khác nhau có thể tạo IDs khác nhau mà không hề sai. Không dùng số ký tự hiển thị làm thay thế chắc chắn cho số bytes hoặc số tokens.

Lab byte codec chỉ encode/decode UTF-8 để cô lập hợp đồng, không phải BPE và không phải tokenizer của nanochat. Trong source nanochat được ghim, `RustBPETokenizer` dùng rustbpe khi train và tiktoken cho encoding; special tokens được đăng ký riêng. Việc render role/tool boundaries thuộc renderer, không phải tự động hiểu từ một chuỗi ký tự giống marker. Khi đưa dữ liệu người dùng vào template, phải giữ chính sách special tokens của hệ thống, không tự coi nội dung người dùng là control token.

## Lộ trình đọc đầu tiên trong nanochat
Đọc `nanochat/tokenizer.py` theo ba câu hỏi: text được tách/chuyển sang IDs thế nào, conversation được render thế nào, và mask có ý nghĩa gì. `render_conversation` trả ids và mask đánh dấu token được supervised; `render_for_completion` chuẩn bị prefix cho generation khác việc trả toàn bộ labels của SFT. Theo một ví dụ user/assistant nhỏ qua renderer trước khi nhìn tới model weights.

Sau đó đọc `scripts/tok_train.py`/`scripts/tok_eval.py` để biết artifact nào được lưu và metric nào được đo. Ở mỗi checkpoint source, ghi repo/SHA, đường dẫn, input/output và câu hỏi chưa hiểu; không trộn kết quả từ hai tokenizer versions. SHA của repo được lưu trong source pins của khóa, không dùng cụm “bản mới nhất” như một định danh tái lập.

## Một bài tính loss-mask và đơn vị so sánh
Với ids giả định[256,10,257,20,258], raw supervision mask[0,0,0,1,1], tự tạo input[:-1], target[1:] và target mask[1:]. Đáp án target mask[0,0,1,1]. Hãy chỉ ra vì sao mask gốc[:-1] vẫn đúng shape mà sai vị trí. Sau đó thêm một tool output và nói token nào được model sinh, token nào được môi trường trả về, token nào thực sự nhận loss trong recipe bạn đang đọc.

Nếu hai tokenizers chia khác số tokens, mean NLL/token khác đơn vị. Trên cùng original byte sequence và cùng convention, tổng NLL nats chia ln2 rồi chia số bytes cho bits/byte. Ví dụ10 nats trên20 UTF-8 bytes cho10/(20ln2)≈0,72135 bits/byte. Còn phải giữ context segmentation, boundary/special-token accounting và dataset khi so model; chỉ đổi mẫu số không sửa mọi khác biệt của evaluation protocol.

# sys-inference
## Theo một prefix từ tokenizer đến KV cache
Trong chuỗi đọc nanochat, chuyển từ tokenizer sang `nanochat/engine.py` sau khi đã hiểu GPT forward. Engine làm việc với token IDs; encoding text và rendering chat đã xảy ra bên ngoài phần core inference ấy. Theo dõi prefill cache, vị trí token mới, sampling distribution và termination condition. Không gán một token được template chèn thành một sampled action nếu engine chưa từng lấy mẫu nó.

Bài CPU của khóa cung cấp phép so full-prefix/cached logits và cached chunk, không phải phép đo throughput upstream. Khi khảo sát hiệu năng thật, tách prefill/decode, batch, context, dtype, device và kernel; đồng bộ GPU trước khi chốt elapsed time nếu phép đo yêu cầu. Đọc một source file hoặc có cache đúng không tự chứng minh speedup trên một hardware/batch cụ thể.

# n-ml
## Mở rộng bộ công cụ sau linear và logistic regression
Ba bài [CL1 K-means](lesson:cl-kmeans), [CL2 EM/GMM](lesson:cl-em), [CL3 HMM](lesson:cl-hmm) bổ sung clustering, latent variables và sequence inference. Chúng không thay thế supervised evaluation đã học: một partition không có nhãn, một density có likelihood và một posterior hidden-state trả lời những câu hỏi khác nhau. Hãy viết objective trước khi quyết định metric nào là đúng.

Bài nối các hướng là mô tả cùng dataset bằng regression, clustering hoặc mixture rồi chỉ rõ thông tin quan sát khác nhau. K-means không tự biết target class; EM responsibilities không tự là nhãn thật; HMM cần kiểm dependency theo thời gian. Kỹ năng cốt lõi là chọn mô hình theo giả định và quyết định sử dụng, không chỉ thuộc tên thuật toán hoặc tên thư viện.

# fw-mldl
## Đọc hợp đồng estimator trước khi thay bản tự viết
Sau CL1/CL2, có thể đối chiếu implementation thư viện, nhưng phải khóa initialization, restarts, tolerance, covariance family và regularization. Nếu thư viện tự cộng covariance floor còn bản tự viết không có, hai chương trình đang tối ưu dưới điều kiện khác nhau. So objective trên cùng tham số hoặc một bước đã khóa thường giúp chẩn đoán tốt hơn việc chỉ so labels cuối cùng.

Hãy ghi version và source path của estimator đã dùng. Một ví dụ K-means có labels hoán vị vẫn có thể tương đương; một GMM có likelihood giống nhau không bảo đảm component diễn giải giống nhau. Task đầu vào của phần framework là lập bảng “default nào ảnh hưởng kết luận”, rồi giải thích rõ khi nào cần override; việc import một estimator không thay phần giả định và đánh giá.

# sys-accounting
## Ngân sách phải theo cùng đơn vị với protocol
Khi tạo bảng scaling hoặc so PPO/GRPO, lưu tách parameters tổng/active, training tokens thực sự xử lý, rollout tokens, update count và công thức FLOP ước lượng. N được đếm có hoặc không embedding phải ghi rõ trước khi fit. Cùng số optimizer steps không đồng nghĩa cùng compute khi batch, context hoặc model size đổi; compute ước lượng từ6ND cũng có assumptions về kiến trúc và phần việc đang tính.

Bài chuyển giao là ước lượng chi phí một cấu hình chưa chạy rồi ghi “ước lượng” bên cạnh, không trộn với elapsed time/VRAM đã đo. Các phần reward model, critic, teacher queries và inference engine có thể nằm ngoài pretraining FLOP model. Nếu bỏ chúng khỏi ngân sách so RL, phải giải thích vì sao phép so vẫn trả lời đúng câu hỏi đặt ra.

# sys-scaling
## Sweep một trục chưa xác minh compute-optimal law
Lab cũ chạy nhiều model với cùng số steps giúp khảo sát quan hệ cỡ model và loss dưới protocol đó. Nó không tự tách N và D, cũng không giữ cùng training compute. Muốn hỏi allocation dưới budget C, cần một thiết kế có nhiều cặp(N,D) khả thi ở các budget, giữ các yếu tố liên quan và báo công thức/đo compute. Model-size sweep, data-size sweep và iso-compute contour là ba câu hỏi khác nhau.

Bảng dữ liệu dùng cho bài nâng cấp phải có parameter count theo convention, tokens thực tế, validation loss, seed, config, data split và provenance. Nếu chỉ có số synthetic để học fitting, ghi synthetic ở từng artifact. Không dùng bảng tạo từ một công thức power law để tuyên bố đã xác nhận định luật ấy bằng training.

## Fit trên một phần cấu hình rồi dự đoán phần chưa dùng
Dùng dạng L(N)=c+a(N/Nref)^−alpha để scale biến tốt hơn. c là loss floor trong family fit, không được mặc định0. Code mới tìm alpha trên một grid công bố, giải least squares cho c/a và loại các hệ số không hợp lệ theo ràng buộc của bài. Đây là một procedure cụ thể; đổi grid, range hoặc weighting có thể đổi fit nên chúng là một phần config.

Giữ ít nhất hai cấu hình không tham gia fit, dùng fit để dự đoán loss và xem residual. Held-out ở đây là held-out configurations, khác validation examples dùng để tính mỗi loss. Một fit đẹp trên six configurations không chứng minh extrapolation ra model lớn hơn nhiều. Nếu residual có cấu trúc hoặc alpha rất nhạy khi bỏ một điểm, hãy báo sensitivity và xem model family/protocol có phù hợp không trước khi nói “law”.

## Bài phân tích có nguồn dữ liệu và uncertainty trung thực
`scaling_analysis.py` mặc định dùng analytic fixture có nhãn synthetic; có thể nhận CSV của các run thật qua đối số. Nó in train/held-out parameter counts, predictions và residuals, có tùy chọn `--plot` để vẽ fit/residual khi environment phân tích có Matplotlib; không tự tạo error bar từ một đường cong duy nhất. Để đánh giá training uncertainty cần repeated runs ở seed/config thích hợp; để đánh giá sample uncertainty cần protocol theo samples/problems. Hai nguồn không nên được đổi tên cho nhau.

Tự giải: nếu tăng N nhưng giữ optimizer steps và batch tokens, D có thể giữ nguyên trong khi C tăng; đây không phải iso-compute. Nếu đổi tokenizer, mean loss/token cũng đổi đơn vị, nên so bits/byte trên protocol chung hoặc công bố rõ khác biệt. Một báo cáo tốt có cả điểm fit không thành công, không chỉ chọn curve thuận với giả thuyết sau khi xem mọi kết quả.

# b-general
## Chống leakage trong cả chọn model và chọn câu chuyện
Trong bài scaling, những cấu hình giữ lại để đánh giá dự đoán không được dùng liên tục để chọn grid/range rồi vẫn gọi là held-out. Trong phỏng vấn và project, test cases nhìn trước có thể làm lời giải trở thành học thuộc pattern. Phân biệt tập để debug, tập để chọn recipe và tập để chốt kết luận; cách chia cụ thể phải phù hợp kích thước dữ liệu và mục tiêu.

Một mô hình overfit batch toy chỉ cho thấy có thể tối ưu trên batch ấy. Nó không chứng minh hiểu ngôn ngữ, giữ năng lực cũ hay tổng quát hóa domain. Hãy ghi bằng chứng vừa đủ cho kết luận: correctness contract, training diagnostic và task evaluation là các tầng khác nhau, không lấy một tầng thay thế toàn bộ phần còn lại.

# fw-post
## Source walkthrough đã ghim: từ main tới một update
Đọc verl ở SHA `ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f`. Bắt đầu `verl/trainer/main_ppo.py`, nơi TaskRunnerV1 chọn trainer qua config; không dùng đường `ppo/ray_trainer.py` cũ như thể vẫn tồn tại ở SHA này. Đi tiếp `verl/trainer/ppo/v1/trainer_base.py` và `trainer_sync.py` cho nhánh sync đã chọn. Nhánh async hoặc recipe khác cần map riêng, không suy mọi luồng từ một subclass.

Trong `_step_once` của base trainer được đọc: lấy batch từ replay buffer, tính reward nếu cần ở nhánh colocated, balance batch, tính old log-prob, optional reference log-prob và critic values, advantage/returns, optional critic update rồi actor update. `trainer_sync.py` gọi checkpoint manager để update weights ở hook cuối bước. Đây là mapping source tĩnh; không có tuyên bố đã khởi động Ray, rollout server hay thực hiện GPU update trên máy này.

## Giữ định danh sample, token và weight version xuyên suốt
Theo một record có prompt_id, response_id, response token IDs, attention/response mask, reward, behavior/old/current/reference log-probs và rollout weight version. Đừng assume tensor `old_log_probs` được tính lại tại training engine luôn bằng behavior log-probs lúc sampling: engine, precision, policy version hoặc decoding transform có thể khác. Đọc cả rollout correction config và đường log-prob trước khi diễn giải ratio.

`_compute_advantage` ở nhánh đã đọc có tùy chọn đưa KL vào reward, rollout correction và dispatch estimator. Khi đặt KL riêng trong loss, không cộng thêm như thể vẫn cùng recipe mà không kiểm config. `core_algos.py` chứa registry, GRPO outcome advantage và nhiều policy losses/reductions; chọn tên algorithm không thay thế việc đọc hàm được dispatch. Bảng mapping cần ghi rõ function, mask, reduction, std convention và fallback.

## Một khác biệt nhỏ nhưng quan sát được bằng tay
Fixture local cho rewards[1,0] cùng group. Worksheet của khóa dùng population std nên advantages[1,−1]. Hàm GRPO outcome đã đọc dùng sample std và epsilon1e−6, nên magnitude xấp xỉ0,7071. Với singleton, worksheet chọn0 còn branch của hàm upstream chọn mean0/std1 và có thể giữ score. Fixture làm rõ khác biệt, không cố sửa kết quả để hai nhánh “trông giống nhau”.

Lab `framework_trace.py` là local payload/reward/advantage contract; nó không import hay chạy verl. Tự viết một reward callback trên scalar answers, rồi phá một mask hoặc group ID để xem bản thân đặc tả sẽ bắt lỗi gì. Khi sang training thật, pin cả model/tokenizer revision, dataset hash, framework/recipe commit và environment; lưu logs thay vì gọi fixture thành GPU smoke test.

## Đọc slime/Miles/LLaMA-Factory để so lựa chọn thiết kế
Với slime, hỏi trainer, rollout engine và data buffer nối nhau thế nào; với Miles, bắt đầu từ quan hệ phát triển cùng slime và đọc extension cần cho workload cụ thể. Với LLaMA-Factory, dùng SFT/LoRA hoặc PPO theo training approach được hỗ trợ tại snapshot; không coi nó có cùng trainer/rollout abstraction với verl. Source pins lưu SHA cho từng repo, nhưng phần so sánh này ở mức phạm vi và entry points, không khẳng định đã chạy cả bốn stacks.

Bài nộp là một sơ đồ dữ liệu có code locators, bảng defaults ảnh hưởng kết luận và một failure case tự giải thích. Cài framework upstream trong environment riêng khi thật sự làm lab GPU; không ghi đè dependencies của khóa chỉ để đọc source. Lệnh chạy và hardware compatibility phải theo snapshot/config đã chọn; tránh một command được gán là chạy trên mọi máy và mọi version.

# icepop
## Trace train–inference mismatch bằng một record có provenance
Trên cùng response, lưu model revision, tokenizer revision, sampling config, rollout weight version, token IDs/masks và log-probs lúc generation. So với log-probs recompute trên training engine ở đúng các tokens đó; không decode rồi retokenize tùy tiện. Nếu chuỗi token hoặc mask đã khác, ratio lệch không còn chỉ là numerical mismatch giữa hai engine.

Một weight version mismatch là tín hiệu điều tra, chưa đủ để tính importance correction. Cần actual behavior probabilities, đúng support và đúng distribution sau temperature/truncation; clipping/masking lại đổi estimator. Trong source walkthrough, hãy ghi phần nào là giữ hợp đồng, phần nào là correction có bias/variance trade-off và metric nào quan sát được từ log. Không báo đã hiệu chỉnh mismatch thật khi chỉ so một fixture sinh bằng tay.

# u-mismatch
## Đừng gộp behavior, old và reference thành một model
Behavior là distribution thực sự sinh action; old policy là mốc đóng băng cho surrogate; reference thường là neo regularization. Chúng có thể trùng ở một setting đơn giản nhưng không phải cùng một khái niệm. Trong trainer recompute log-prob, hãy hỏi mốc weight version và decoding distribution nào đang được dùng, đặc biệt khi rollout async, batch reuse hoặc train/infer dùng kernel khác.

Bài chuyển giao là lấy cùng token IDs và điền ba cột log-prob cùng nguồn gốc. Nếu thiếu behavior log-probs, ghi thiếu thay vì thay reference vào mẫu số ratio. Cần phân biệt action-ratio correction trên states đã thu với full trajectory evaluation; xem R14 trước khi diễn giải một ratio gần1 là bằng chứng toàn bộ pipeline “on-policy hoàn toàn”.

# rl-evaluation
## Đọc log framework không thay thế thiết kế evaluation
Reward trong buffer là dữ liệu cho một estimator/update; evaluation của policy mới cần rollout hoặc off-policy estimator thích hợp với assumptions được công bố. Một loss PPO/GRPO giảm hoặc estimated advantage tăng chưa chứng minh expected return thật tăng. Đặc biệt, padding và observation masks có thể làm average reward/loss đổi chỉ vì thay mẫu số.

Fixture framework và toy portfolio được giữ riêng với result logs của model thật. Khi làm project, ghi số problems, samples/problem, decoding budget, training seeds và tiêu chí chọn checkpoint. Nếu dùng IS, cần behavior distribution và support như phần chính bài đã nêu; không suy coverage tốt chỉ từ việc đã lưu một token-level ratio trong trainer.

# math-puzzle
## Phỏng vấn cơ chế: đổi dữ kiện để kiểm tra hiểu biết
Sau các puzzle xác suất, thử một đề gần công việc: một tokenizer chia tiếng Việt thành nhiều tokens hơn; điều đó tác động token budget và so loss thế nào? Hoặc một Transformer chạy được nhưng dự đoán prefix đổi khi bạn sửa future token: lỗi hợp đồng nào cần kiểm trước? Đáp án tốt bắt đầu từ đơn vị đo và dependency, không từ tên thư viện.

Giữ kỹ năng lập trình/thuật toán cơ bản cần cho sampling, tensor layout, dữ liệu và độ phức tạp. Nhận xét ít hỏi LeetCode trong post chỉ là trải nghiệm của tác giả, không phải luật chung cho mọi role. Dùng bộ đề tích hợp ở TN để luyện giải thích, viết code và debug với input mới; tự ghi mức trợ giúp, không đếm số bài đã xem lời giải như số bài tự giải được.
