# deepseek
## Đọc Eq.29 cùng routing và reduction contract
Report viết schematic objective L=Σ_i w_i KL(π_student||π_expert_i), với weights theo importance của experts, và mô tả student học specialist phù hợp task context. Công thức này chưa tự chỉ ra exact numerical weights, loader proportions hay mọi teacher đều score mọi prefix. Trong một implementation cụ thể, cần ghi prompt→teacher ID, teacher conditioning, position masks, response/token/domain denominators và weight/reuse schedule để hiểu actual objective.
Nếu nhiều teacher losses áp vào cùng context thì weighted reverse-KL algebra của [KD3](lesson:kd-mixtures) cần những assumptions của nó. Nếu different teachers phục vụ different prompt populations, đó còn là domain routing/data-mixture contract. Teacher-index grouping ở scheduler chỉ reorder các contributions đã định, không tự đổi hard routing thành một probability ensemble. Tách target construction, sample assignment và device residency trước khi đọc teacher count như algorithm detail.
## Full-vocabulary loss loại một tầng sampling noise
Tại fixed prefix s, local reverse KL là Σ_v p(v|s)log[p(v|s)/q(v|s)]. Full-vocabulary summation xét mọi action event ở prefix ấy, thay cho một sampled-token estimate. Nhưng prompt và prefix vẫn là samples, và đạo hàm local ở fixed state chưa phải toàn sequence gradient khi student thay đổi state occupancy. Vì vậy “exact KL” cần ghi scope: exact vocabulary sum theo distributions/precision đã dùng, không phải exact mọi trajectory expectation hay zero-variance training.
[KD2](lesson:kd-estimators) suy backward contract; [DS1](lesson:ds-full-vocab) giải cách giảm storage mà vẫn tính đủ vocabulary. Giảm conditional action-sampling variance không tự xác nhận task transfer tốt hơn, không sửa teacher errors và không biến sparse/top-k objective thành full-vocabulary objective chỉ bằng một normalization.
## Teacher hidden cache là một computation contract
Muốn dựng z=hW+b, h phải là input đúng của prediction head, W/b đúng checkpoint và vocabulary ordering. Final norm, adapters, scales, dtype và tensor-parallel shards phải khớp. HiddenA ghép headB có thể cho shape hợp lệ nhưng probabilities sai. Same tokenizer giữa teachers cũng chưa đủ để cache interchangeable; mỗi row cần teacher ID/version và same-prefix metadata.
Với fixture8.192positions,hidden4.096,vocab131.072 và2bytes/element, logits buffer là2GiB,hidden64MiB,head1GiB. Ratio cache32 lần không phải total peak memory32 lần: head, student activations, backward buffers, transfer và recompute vẫn tồn tại. Model hỗ trợ1M context cũng không nói mọi training example đều dài1M. [DS1](lesson:ds-full-vocab) dẫn xuất tiled log-normalizers và memory lifetime; report không công bố ở đây complete kernel/backward implementation để tự điền mọi chi tiết.
## Reorder theo teacher giữ objective trong conditions nào?
Batch IDs A/B/A/C/B/C cần6head loads trong toy một-resident-head, ban đầu empty; nhóm A/A/B/B/C/C cần3. Nếu chỉ reorder contributions trong cùng update, giữ cùng weights/targets/masks/global denominator rồi accumulate đúng, mathematical sum giữ nguyên. Floating-point reduction order vẫn có thể đổi bits. Nếu update sau từng teacher group, thay sampler weights hoặc bỏ inverse permutation trước ghép labels, recipe có thể đổi hoặc dữ liệu bị ghép sai.
Report mô tả asynchronous loading/offloading để che I/O. Điều này là design/observed behavior của hệ đó, không phải theorem mọi transfer đều được che: bandwidth, queue depth, head reuse và critical path quyết định waiting còn lại. [NE2](lesson:ne-scheduling) tách work với makespan; [OP3](lesson:opt-training-step) tách microbatch với optimizer update. Một teacher pool hơn10 không có nghĩa mỗi response được score bằng cả10teachers.
## QAT có hai mức precision và một approximation
§5.2.1 nêu FP4 cho MoE expert weights và CSA indexer QK path, không phải mọi tensor. Expert FP32 master weights đi qua FP4 quantization rồi dequant FP8 trong training computation; backward dùng STE qua quantization. Native FP4 được dùng ở inference/rollout paths được mô tả, còn những components khác có precision contracts riêng. FP4→FP8 lossless ở đây là statement về biểu diễn giá trị đã quantize, dưới điều kiện scales report nêu; không đảo ngược mất mát FP32→FP4.
STE truyền một surrogate gradient, không phải derivative thật của quantizer có rounding. Behavior log-probs vẫn phải theo engine/sampler đã sinh token; “cùng target quantized function” chưa tự là bitwise parity giữa different kernels. [S3](lesson:sys-precision), [TM3](lesson:tm-system-audit) và [SD8](lesson:sd-protocol) giúp kiểm riêng precision loss, engine mismatch và reproducibility.
## Từ length-selection story tới một finite proof
Giả sử mỗi failed attempt bị bỏ hoàn toàn, resample độc lập và chỉ accepted completions vào trainer. Khi a(τ) là probability completion/acceptance của trajectoryτ, law được nhận là P(τ)a(τ)/E_P[a]. Nếu duration dài làm a nhỏ hơn, trainer nhìn thấy một population khác. Đây là mechanism cần failure/retry policy; không kết luận mọi fresh random restart đều sai. Independent constant-probability filtering là counterexample không đổi population law.
Ví dụ code trong bài thay simulation ngẫu nhiên bằng exact rational fixture: lengths2/6 có original mass.5/.5, per-interval survival.8. Accepted short mass≈.7094 và mean≈3.1623 thay vì4. Những numbers là toy được dẫn xuất, không là đo DeepSeek hoặc causal claim long responses luôn tốt/khó hơn. [DS2](lesson:ds-recovery) nêu survival assumptions, deadline/cap và vì sao WAL/resume cần thêm state contracts.
## Phục hồi prefix, seeded trace và tool state
Token WAL giữ committed tokens; exact seeded continuation còn cần RNG counter, decoder state, pinned model version và deterministic/batch-invariant path tương ứng. Dùng future independent draws từ đúng conditional law có thể giữ distribution mà không tạo cùng future tokens. Nếu policy đổi giữa chunks, lưu versions/log-probs theo chunks; không chấm lại bằng current model rồi sửa nhãn behavior history.
DSec mô tả giữ sandbox resources khi client/training task bị preempted và fast-forward bằng cached results. Với sandbox bị mất, transcript “file created” chưa tái tạo file. Với external effect đã commit mà reply chưa log, chỉ retry có thể lặp effect; cần idempotency/reconciliation boundary. [DS2](lesson:ds-recovery) đưa offset mismatch, ambiguous tool commit và training-consumption cases để đọc những guarantees còn thiếu.
## Một protocol đánh giá hạ tầng mà không đổi câu hỏi học
Dùng fixed replay workload để so memory, transfer, reconstruction và recovery invariants trước. Sau đó chạy full on-policy comparison riêng nếu muốn đo total training effect. Khóa teacher/prompt versions, target vector và budget; log generated/accepted/retained counts, unfinished jobs, retries, duplicate IDs và successful updates. Report cả no-failure và failure-injected scopes, không ghép their times thành một speedup thiếu timing boundaries.
Trong đợt authoring này, các lab chỉ là source minh họa và chưa được chạy. Report claims giữ tên nguồn; independent fixtures chỉ chứng minh statements dưới assumptions đã ghi. [NE1](lesson:ne-efficiency) nối cost-to-quality và [MR9](lesson:mr9) giữ uncertainty/reproducibility contract khi chuyển từ finite examples sang measurements thật.

# sys-accounting
## Cache nhỏ hơn chưa cho cùng tỷ lệ giảm peak memory
Với Npositions,hidden d,vocabV vàbbytes/element, teacher logits cầnNVb,hidden cacheNdb vàdense prediction headdVb. N8.192,d4.096,V131.072,b2 cho2GiB/64MiB/1GiB. Tỷ lệ32 lần giữa hai cache payloads không tính head/body, student activations, allocator peak, backward và transfer buffers.
[DS1](lesson:ds-full-vocab) thêm lifetime và recompute trade-off. Khi teacher IDs được group, peak head residency có thể giảm nhưng total loaded bytes/steps vẫn phải đo. Một selected-token API cũng chưa cho FLOPs thấp cùng tỷ lệ với output bytes; full head/normalizer có thể vẫn được tính nội bộ.

# sys-inference
## Request identity sống qua preemption
Serving resume cần committed prefix, model/adapter version, decoder/constraint state, position counters và stopping budget. KV cache là derived state có validity contract; prefill lại durable prefix là cách reconstruction khi computation inputs khớp. Nếu yêu cầu same seeded future còn cần RNG state và execution contract, không chỉ prompt+seed.
[DS2](lesson:ds-recovery) tách resume cùng request với bitwise replay và distributional equality. Async scheduler thay batch composition có thể đổi execution path; failures/drop còn đổi accepted population. Đếm queue/service/resume times và unfinished jobs để không gọi việc bỏ samples dài là throughput improvement thuần túy.

# sys-precision
## Lossless dequant không đảo ngược quantization loss
Giả sử một quantizer toy làm tròn x=1,1 thànhq=1,0. Chuyển q từ format nhỏ sang format lớn có thể exact nhưng x−q=.1 vẫn mất. Vì vậy “FP4→FP8 lossless” chỉ có nghĩa giá trị đã quantize được biểu diễn lại dưới scaling/range conditions; không nói FP32→FP4 lossless hoặc toàn model giữ exact outputs.
QAT đưa ảnh hưởng của quantization vào training để weights học thích nghi, thay vì chỉ ép dtype sau khi train. Quantizer làm tròn là piecewise constant, đạo hàm thường0 trong mỗi khoảng và không xác định tại boundaries; dùng derivative thật ấy không cho update hữu ích theo cách thông thường. STE thay nó bằng một backward approximation, thường truyền gradient như identity ở một vùng đã chọn. Exact clipping/scale-gradient rule tùy implementation; FP32 masters giúp tích lũy updates nhỏ trước lần quantize kế tiếp, không biến surrogate thành derivative exact.
DeepSeek §5.2.1 mô tả expert-weight QAT, CSA indexer QK path và STE, không mọi operation chạyFP4. STE có backward surrogate thay derivative rounding, cần quality/parity checks riêng. [Chương9](lesson:deepseek) giữ recipe scope; [TM3](lesson:tm-system-audit) phân biệt numerical paths trước khi đọc teacher/student ratios.

# sys-parallel
## Teacher sharding khác teacher ensemble trên mỗi response
Một pool nhiều teachers có thể offload weights và dispatch theo teacher ID; không bắt buộc tất cả teachers resident hoặc score mọi sample. Head grouping khai thác locality, còn sharding chia storage/compute của một teacher/head. Total capacity vẫn hữu hạn theo distributed storage, bandwidth và scheduling, dù framework không hard-code một pool size nhỏ.
Nếu group contributions trong một update, giữ global denominator và inverse permutation khi trả scores về sample positions. Update sau từng group lại đổi optimizer trajectory. [DS1](lesson:ds-full-vocab) có load-count fixture6→3 và [OP3](lesson:opt-training-step) cung cấp accumulated-update contract; load count không tự thành wall-clock speedup.

# fw-post
## Checkpoint phải ghép optimizer với data-consumption cursor
Rollout recordR đã được dùng trong updatek nhưng acknowledgment bị mất là crash window riêng với generation recovery. RequeueR có thể tạo unintended extra update nếu checkpoint weights/optimizer và consumed-batch cursor không cùng recovery point. Nếu recipe có deliberate replay epochs, identity cần gồm rolloutID,epoch/update slot; dedup mọi rollout repeat sẽ xóa phần training có chủ đích.
Lưu checkpoint manifest với successful-update clock, parameter/optimizer/scaler/RNG states, batch IDs/cursor và teacher/behavior versions. [DS2](lesson:ds-recovery) giải commit boundaries và tool idempotency; finite in-memory lab không implement durable trainer semantics. Việc đọc source walkthrough trong khóa học cũng không xác nhận upstream đã bảo đảm mọi boundary này.

# g1-sampling
## Same law khác same random trajectory
Hai independent random draws đều có thể đúng cùng categorical distribution nhưng khác token. Khi restart từ đầu, đổi tokens chưa tự chứng minh law sai; selection theo completion/deadline mới có thể đổi population. Ngược lại giữ same seed cũng không đủ cho exact trace nếu RNG consumption, batch kernels, prompt template hoặc model version đổi.
WAL giữ committed prefix; continuation cần đúng conditional law hoặc stronger RNG/execution contract tùy mục tiêu. [DS2](lesson:ds-recovery) cho P_accept∝P×acceptance và constant-acceptance counterexample. Đọc reproducibility theo distribution, prefix identity và bitwise replay riêng trước khi gọi một recovery mechanism đúng/sai.

# kd-estimators
## Exact action sum không đồng nghĩa dense logits phải tồn tại lâu
Ở fixed prefix, full-vocabulary reverse KL có thể reduce theo tiles bằng stable normalizers và weighted logit differences. Điều đó giữ full event sum trong exact arithmetic; không giống top-k renormalization làm đổi target. Prefix sampling và missing occupancy derivative vẫn là questions riêng dù local action sum exact.
[DS1](lesson:ds-full-vocab) dẫn xuất merge statistics và cảnh báo backward graphs có thể giữ tile tensors. Teacher hidden-cache reconstruction giảm persistent payload nhưng vẫn cần matching head/version và computation work. Không dùng một memory optimization như bằng chứng sampled estimator biased hoặc full-vocabulary training zero variance.

# kd-contracts
## Hidden-cache identity gồm cả prediction head
Cache last-layer features chỉ đủ để khôi phục logits nếu giữ đúng tensor boundary, final norm/projection, head/bias/adapters, vocabulary ordering, dtype/scales và teacher version. Ghép featureA với headB có thể đúng shape nhưng sai token probabilities. Prefix positions/masks và conditioning còn là dependencies như với cached teacher log-probs.
[DS1](lesson:ds-full-vocab) tách feature cache khỏi K/V, giải payload Ndb so NVb và chi phí head dVb. Target cache có thể hợp lệ qua student updates khi teacher inputs/function không đổi, nhưng không thay behavior log-probs của rollouts; request resume vẫn cần per-chunk provenance của [DS2](lesson:ds-recovery).

# kv-validity
## Log offset và KV snapshot phải cùng recovery boundary
Nếu durable token log qua3 nhưng KV snapshot qua5, nối lại tokens4/5 vào cache ấy sẽ double-apply prefix. Chọn consistent snapshot hoặc discard/rebuild từ durable prefix. Nếu log qua5 nhưng cache qua3, cần replay suffix4/5 trước next-token generation; max(offsets) không tự tạo state đúng.
Hybrid compressed attention có thể giữ buffered tail states ngoài conventional K/V tensors. Cùng prefix nhưng đổi weights/positions/window/quantization recipe vẫn có thể invalidate reconstruction. [DS2](lesson:ds-recovery) đặt prefix/RNG/durability contracts và [Chương9](lesson:deepseek) tách reported token WAL khỏi guarantee mọi backend có same replay behavior.

# ne-scheduling
## Preemption thay cả service time lẫn inclusion policy
Retry với new sample và nhận chỉ completed attempts có law P(τ)a(τ)/E[a] khi attempts độc lập theo model đó. Resume request đến eventual completion là contract khác; finite deadline/cap vẫn có unfinished records. Cần log same-request resumes riêng với fresh samples/retries để không gọi lost long jobs là efficiency gain.
[DS2](lesson:ds-recovery) cho exact length2/6 fixture và per-token survival. Async arrivals còn có thể đổi mix ngay cả không có failures, như example8/2 của bài này. Hai mechanisms có thể cùng tồn tại; ratios tại fixed prefix không tự sửa missing trajectories hoặc duplicate optimizer consumption.

# g6-agent
## Tool retries cần operation identity và state boundary
Lệnh increment đã commit nhưng reply bị mất: chạy lại có thể tạo effect thứ hai. Retry cùng operationID chỉ an toàn dưới server-side idempotency/dedup contract gắn atomic với effect; client log “đã gửi” chưa biết commit có xảy ra không. Hai lệnh cùng arguments nhưng khác intent IDs có thể là hai actions hợp lệ.
Cached-result replay giúp fast-forward client khi sandbox state còn giữ. Nếu sandbox đã mất, text “file created” chưa tái tạo filesystem cho action sau. [DS2](lesson:ds-recovery) tách transcript replay, state reconstruction và external side effects; DSec case được đọc trong đúng retained-sandbox scope của report.

# g6-eval
## Reliability qua restart cần kiểm state và duplicates
So unbroken/resumed agent runs theo committed transcript, behavior versions, final sandbox state, operation IDs/results và duplicate effects. Transcript giống nhau chưa đủ nếu filesystem hoặc remote resource khác; final score giống cũng có thể giấu lệnh được chạy hai lần. Tách finite injected-failure scenarios với reliability estimate từ deployment population thật.
Report completion/timeout/drop counts và budget, không chỉ successes trong nhóm được phục hồi. [DS2](lesson:ds-recovery) liệt kê ambiguous commit window; [NE2](lesson:ne-scheduling) đặt metric conditional-on-completion so success-within-budget. Một passing counter toy chưa xác nhận service có durable/concurrent guarantees.

# mr9
## Fault-tolerance evidence cần failure model công khai
Khi claim giữ law, nói giữ distribution nào: submitted requests, eventual completions hay completed-before-deadline. Khi claim exact replay, ghi prefix/RNG/model/environment snapshots và numerical contract. Failure injection tại token append, KV checkpoint, tool commit và trainer acknowledgment kiểm các windows khác nhau, không thay nhau bằng một random restart test.
[DS1](lesson:ds-full-vocab) tách memory/transfer metrics khỏi exact local sum; [DS2](lesson:ds-recovery) tách generation, side effects và consumption. Cost-to-quality cần cộng retry/recompute và báo unfinished runs. Trong đợt này chỉ authoring/source checks; không nhận đã thực thi những experiments ấy.

# mr11
## Hidden-state caching đòi một teacher interface mạnh
Text-only hoặc selected-log-prob API không tự cung cấp final hidden states và corresponding prediction head. Thiết kế cacheN×d rồi reconstruct logits cần quyền truy cập đúng model components/versions; không áp trực tiếp như một “compression trick” cho bất kỳ API teacher nào.
Nếu chỉ nhận top-k/selected outputs, phần tail information vẫn thiếu theo interface contract và [KL1](lesson:kl-partitions). [DS1](lesson:ds-full-vocab) giảm materialization dưới full internal access, không suy ra full KL từ ít scalars mà không có thêm assumptions. Chi phí/API policy và actual available events phải ghi trước khi chọn estimator.
