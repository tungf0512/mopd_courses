# mt-stage-objectives
## Từ một thẻ trong N5 tới một giai đoạn có hợp đồng rõ
**Mid-training** thường chỉ một hoặc nhiều giai đoạn huấn luyện bổ sung sau khi model đã học nền tảng rộng, nhằm thay đổi domain coverage, capability, data quality hoặc context behavior trước các bước tiếp theo. Đây là thuật ngữ dùng theo recipe, không phải một thuật toán với loss duy nhất. Hai nhóm có thể đặt ranh giới pre/mid/post-training khác nhau dù cùng dùng next-token prediction trên một phần dữ liệu.

Nhánh MT1–MT6 mở rộng sơ đồ vòng đời ở N5 và tách sáu câu hỏi: model xuất phát ở đâu; muốn thay năng lực gì; dữ liệu/loss nào tạo tín hiệu; cập nhật bằng schedule/state nào; kiểm retention và capability ra sao; stage sau có thực sự hưởng lợi không. Không cần thêm một stage chỉ để đủ sơ đồ vòng đời; hãy bắt đầu từ một gap đo được và budget/data access thực tế.
## DAPT, TAPT và continued pretraining liên quan thế nào?
**Continued pretraining (CPT)** tiếp tục một pretrained checkpoint bằng pretraining-style objective đã khai báo. **Domain-adaptive pretraining (DAPT)** chọn corpus của domain; **task-adaptive pretraining (TAPT)** dùng unlabeled training inputs của một task cụ thể. Gururangan et al. nghiên cứu các lựa chọn này trên RoBERTa/masked language modeling. Kết quả đó là nguồn nền tảng về adaptation, không chứng minh mọi decoder-only mid-training có cùng gain hoặc cùng recipe.

“Unlabeled” không có nghĩa không có supervision: self-supervised targets được tạo từ dữ liệu. Với causal LM, observed next tokens là targets; với masked LM, selected masked positions có objective khác. TAPT cũng không mặc định được dùng held-out test inputs trong một inductive evaluation: nếu muốn transductive access phải nêu rõ protocol. Tên corpus/domain không thay thế quy tắc split và scoring.
## Đọc một recipe bằng sáu trục
Ghi **initial checkpoint**, **training distribution**, **objective/masks**, **update rule/budget**, **evaluation**, và **deployment interface**. Checkpoint có thể là base, intermediate pretraining hoặc instruct model; thay điểm xuất phát đổi câu hỏi. Cùng một set messages có thể được train với full-token loss hoặc assistant-only loss. Cùng weights nhưng đổi tokenizer/template/context policy có thể tạo behavior khác.

Mid-training không tự đồng nghĩa full-parameter training, LoRA, distillation hoặc RL. Đó là các choices về parameterization, supervision hoặc optimization có thể xuất hiện trong một stage. Nếu chỉ đổi prompt/retrieval index khi inference thì weights chưa được mid-train; nếu chọn training mới, cần lưu model/data artifacts thực sự được thay. Label stage giúp trao đổi, còn sáu trục mới cho biết method đang làm gì.
## Vì sao cùng next-token CE vẫn học điều khác?
Một causal-LM objective có thể viết `L(θ)=Σ_d λ_d E_{x~D_d}[Σ_t m_t ℓ_t(θ;x)/Z(x)]`, với λ_d là domain weights, m_t là supervision mask và Z là denominator theo contract. Data distribution, masking và reduction quyết định events được học và trọng số của chúng. “Vẫn là cross-entropy” chưa có nghĩa same objective hoặc same gradient khi các thành phần ấy đổi.

Ví dụ selected-token NLLs của một record là (.2, .6, 1.0, .3). Full target mean bằng 2.1/4 = .525. Nếu first target thuộc prompt không được supervise, assistant-only mean bằng 1.9/3 ≈ .6333. Số loss lớn hơn không tự nói model học kém hơn: targets/denominator đã khác. Lab tính cả normalized per-position weights để thấy update question thay đổi, không train một LM.
## Ranh giới với SFT và RL là ranh giới thực nghiệm
SFT thường train conditional responses theo instruction/chat protocol; broad continued LM training thường mở coverage trên văn bản/domain/capability. Nhưng một mid-stage có thể chứa instruction-formatted reasoning traces, và một SFT dataset có thể rộng. Không phân loại objective chỉ bằng việc dữ liệu trông như hội thoại. Cần xem targets nào có loss, prefixes nào được conditioning và method tối ưu expectation nào.

RL dùng reward/trajectory feedback theo policy/data law, không chỉ đổi tên một file reasoning thành RL data. Teacher-generated explanations học bằng token targets là một loại supervised/distillation signal; nó không tự thêm exploration hay policy-gradient credit assignment. MT5 nối synthetic reasoning tới SFT/RL với source/verifier/mask contracts. Khả năng đặt đúng câu hỏi này quan trọng hơn tranh luận stage ấy “thật sự” thuộc tên nào.
## Hai ví dụ nguồn cho thấy tên gọi phụ thuộc recipe
OLMo 2 mô tả một second stage với focused data và learning-rate annealing là mid-training. SmolLM3 dùng tên này cho long-context và reasoning adaptation, rồi tiếp tục SFT/preference stages. Hai nguồn giúp thấy một family of practices; không tạo chuẩn bắt buộc mọi model phải có đúng các stage, data proportions hoặc cùng checkpoint order.

Khi đọc technical report, lưu version và bảng stage của chính model. Một checkpoint sau annealing thường có optimizer/LR history khác checkpoint trước annealing dù architecture giống nhau. Một model card nói “mid-trained” mà không công bố masks hoặc schedule thì những phần ấy vẫn chưa được xác định; không tự suy từ một model khác cùng family. Các con số trong ví dụ khóa học là giả định tính tay, không được gắn thành source-reported gains.
## Khi nào chọn adaptation thay vì một giải pháp khác?
Nếu gap là thiếu truy cập tài liệu thay đổi nhanh, retrieval có thể là comparator đáng xét; nếu gap là output format, SFT có thể gần mục tiêu hơn; nếu gap là capacity/context/data distribution, continued training có thể là hypothesis. Đây là decision map để đặt controlled comparison, không phải lời khuyên mọi domain đều cần tốn thêm một run lớn. Domain knowledge trong weights và external retrieved facts cũng có provenance/freshness khác nhau.

Một stage card tốt có baseline không adaptation, target capabilities, regression margins, candidate data, objective, checkpoint/interface, primary budget và stopping rule. Chốt trước evidence nào sẽ khiến bạn bỏ giả thuyết. Đánh giá after-stage và after-common-post-training riêng như MT6; một corpus loss giảm có thể chưa làm downstream policy tốt hơn. [F8](lesson:g1-sampling), [SF1](lesson:sft-objective) và [KD5](lesson:kd-capacity) cung cấp các contracts cần dùng.

## Tự kiểm: cùng một corpus có thể phục vụ hai câu hỏi
Giả sử có tài liệu chuyên ngành và bộ câu hỏi của người dùng. Train next-token trên tài liệu hỏi liệu adaptation có giúp model dự đoán hoặc sử dụng domain content; train responses có kiểm trên câu hỏi hỏi thêm về instruction behavior. Hai interventions có thể bổ trợ, nhưng giữ một domain name không làm objectives giống nhau. Ghi source populations và stage-specific evaluation trước khi đặt tên run.

Khi chọn base hay instruct checkpoint, đặt câu hỏi phù hợp với trạng thái ban đầu. Nếu model chưa có chat protocol, không lấy một template failure làm bằng chứng mọi knowledge adaptation vô ích. Nếu model đã instruct, cũng không bỏ qua behavior regression sau continued training. MT6 yêu cầu đánh giá cả stage checkpoint và final pipeline để những khác biệt này hiện rõ.

# mt-data-mixtures
## Data recipe bắt đầu bằng population và provenance
Chọn domain trước hết là xác định loại inputs, knowledge/capability và deployment population muốn hỗ trợ. Một nhãn “math”, “code” hoặc “high quality” có thể gồm nhiều nguồn, độ khó, ngôn ngữ và document lengths khác nhau. Giữ source IDs, collection/filter versions, parent-document IDs, timestamps và train/dev/test assignment để hiểu một change đến từ đâu. Score của filter là operational proxy, không là xác suất mọi nội dung đều đúng.

Không chỉ đếm raw bytes hoặc số files. Report raw tokens, post-filter/dedup tokens, unique document families, valid supervised tokens và actual consumed exposures. Tokenization/packing/truncation có thể đổi thành phần hữu hiệu sau khi data recipe đã được ghi trên giấy. Dataset đủ lớn về bytes vẫn có thể thiếu một subtype quan trọng; repeated near-duplicates cũng có thể phóng đại một skill format.
## Document sampling khác token mixture
Hai sources có expected valid lengths 1000 và 100 tokens. Nếu chọn document từ mỗi source với probability .5 rồi train mọi valid tokens với cùng weight, expected token shares là 10/11 và 1/11. Vì vậy “50% data” cần nói đang đếm documents, sequences, bytes hay supervised tokens. Với variable length, use actual post-processing counts để audit, không chỉ dùng một mean length giả định.

Trong ideal fixed-length example, muốn token shares (.5, .5) thì document probabilities phải proportional với (.5/1000, .5/100), tức (1/11, 10/11). Công thức này không tự xử lý mọi adaptive packing/filtering hoặc stopping-by-budget rule. Khi pipeline thay chunking hoặc discard tails, đo lại effective shares và update denominator. [PG5](lesson:pg-weighting) giải mean-of-means khác global-token mean.
## Sampling distribution và target objective có thể tách
Đặt intended domain weights λ, sampling probabilities q. Với fixed per-domain mean losses l_d và q_d>0 trên target support, estimate `(λ_d/q_d)l_d` khi d~q có expectation Σ_d λ_d l_d. Nếu bỏ correction thì tối ưu mixture q; nếu dùng data sampler λ rồi lại nhân λ không có accounting, có thể double-weight domains. Random normalization/clipping còn có bias hoặc objective effects riêng.

Toy λ=(.5, .5), q=(.8, .2), losses (2, 6). Target weighted loss 4, uncorrected sampling expectation 2.8. Corrected weights (.625, 2.5) khôi phục 4 trong finite expectation. Những weights lớn có thể tăng noise; một mathematically unbiased estimator chưa chắc là lựa chọn thực hành tốt trong budget hữu hạn. Chọn sampling/weighting cùng cost và evaluation, không chỉ một vector tỷ lệ đẹp.
## Quality, diversity và repetition là ba trục khác nhau
Filtering có thể loại lỗi nhưng cũng làm mất rare formats hoặc thay domain distribution. Upsample một source có ích có thể tăng optimization exposure, nhưng không tạo independent knowledge mới. Nếu source có U unique usable tokens và được tiêu thụ E tokens, E/U là effective exposure ratio theo representation đã định, không là information gain hay số new examples độc lập.

Ví dụ budget 600 tokens, half general/half domain, pools general 500 và domain 100. Exposures là .6 và 3 lượt tương đương qua pools. Thêm một training epoch trên cùng data khác việc thu thêm một corpus độc lập. Để đọc learning curve, ghi unique/exposed tokens, repeat policy và group overlap; một early plateau có thể do repetition, coverage, capacity hoặc optimizer, chưa xác định từ một scalar loss.
## Deduplication và contamination không cùng một việc
Exact dedup tìm copies theo một representation; near-dedup tìm tương đồng theo threshold/method. Decontamination hỏi training có chứa evaluation questions, answers, transformations hoặc source families liên quan không. Text hashes khác nhau chưa chứng minh independent evaluation nếu hai paragraphs đến từ cùng parent document hoặc một bài bị paraphrase. Split theo family/source trước các transformations có thể giảm một lớp leakage nhưng không bắt mọi semantic overlap.

Lee et al. nghiên cứu ảnh hưởng của deduplicating training data trong các settings của paper. Không lấy kết quả ấy thành lời hứa một exact-hash pass loại hết memorization hoặc mọi contamination. Khi report, nêu normalization, match unit, cross-split scope, threshold và phần chưa audit. Xóa test strings sau khi đã tune filters trên test cũng có selection history cần công bố.
## Data curriculum là một controller thay đổi theo thời gian
Mixture có thể đổi khi model còn thiếu một capability, khi remaining budget đổi hoặc khi bước sang context lengths khác. Ghi λ_d(t) cùng clock: consumed tokens, optimizer steps hoặc phases. Same final average mixture chưa đảm bảo same trajectory nếu data order, LR và optimizer history khác. “Easy-to-hard” cũng cần difficulty definition và feedback, không phải universal curriculum theorem.

DoReMi học domain weights qua một proxy và dùng chúng cho larger-model training trong setup của nguồn. Đây là method context cho việc weights có thể được tối ưu, không là bằng chứng proxy ranking luôn chuyển sang mọi checkpoint, tokenizer hoặc task. Proxy ablations nên chốt budget và retained validation protocol trước, rồi kiểm transfer thay vì chỉ chọn best metric sau nhiều attempts.
## Một data audit trước khi train lớn
Lấy một small frozen manifest và tính số records/tokens sau từng bước: selection, normalization, dedup, split, tokenization, packing, masks. Đối chiếu một batch bằng tay: mỗi token đến từ đâu, có loss không, thuộc denominator nào. Giữ failed/empty records và lý do xử lý để không làm selection bias vô hình. Không cần model training để phát hiện sampling unit đang khác intended objective.

Lab của bài chỉ tính expected shares, corrected finite objective và exposure ratios trên số giả định. Nó không lọc dataset thật hoặc validate một quality classifier. Bài vận dụng là đề xuất một data recipe, viết assumptions rồi thay length/filter law để xem phần nào mất đúng. MT3 thêm retention/update dynamics; MT5 thêm teacher/verifier provenance; MT6 giữ holdout độc lập với selection.

## Mini-audit: phân biệt tỷ lệ mục tiêu với tỷ lệ quan sát
Sau một training shard, đối chiếu requested shares, sampled documents, retained tokens và supervised tokens. Nếu tokenizer tạo nhiều tokens hơn trên một ngôn ngữ, hoặc truncation loại nhiều đoạn dài của một nguồn, raw document proportions có thể vẫn đúng nhưng effective objective đã đổi. Giải thích discrepancy bằng accounting trước khi kết luận sampler lỗi hoặc một domain học khó hơn.

Đặt mixture ablation giữ nguyên checkpoint, total budget, filtering và evaluation; thay một vector weights thì ghi realized shares chứ không chỉ config. Nếu đồng thời đổi quality filter và repetition, gain không còn được gán riêng cho mixture weights. DoReMi là ví dụ nghiên cứu học weights bằng proxy; việc proxy chuyển sang target model hiệu quả tới đâu vẫn là câu hỏi empirical trong setting mới.

Chỉ audit hashes trên train sau khi đã tạo synthetic variants có thể quá muộn để thấy parent overlap. Giữ lineage từ nguồn gốc qua transformations; exact dedup trong một split và chống leakage giữa splits là hai operations có mục tiêu khác nhau. Khi lineage thiếu, report khoảng trống ấy thay vì tự gán mỗi unique string thành independent family.

# mt-continuation-retention
## Continue từ một checkpoint khác resume đúng một run
**Exact resume** cố khôi phục cùng training process theo numerical/runtime contract: weights, optimizer states, scheduler counters, data sampler/cursor, RNG, scaling/sharding và config phù hợp. **Adaptation from checkpoint** chủ đích đổi data/objective hoặc update state. Chỉ có weights thường đủ để định nghĩa initialization mới, không tự đủ để nhận same next update như original run.

Giữ checkpoint lineage: base hay instruct, trước hay sau annealing, tokenizer/vocabulary, context/position convention và special tokens. Một change về data distribution không tự yêu cầu reset mọi optimizer state; một reset có thể là design choice cần compare. Nếu adapter hoặc vocabulary rows mới được thêm, parameter ownership/state migration còn có contract riêng như SF4/EM1, không chỉ file weights cùng architecture.
## Learning-rate rewarming, continuation và annealing
Một run đã decay tới LR rất nhỏ có thể thích nghi chậm trên new data; rewarming tăng plasticity trong những recipes nhất định nhưng cũng có thể gây transient loss increase và forgetting. Công trình Simple and Scalable Strategies to Continually Pre-train LLMs khảo sát LR rewarming/redecay và replay, kể cả ảnh hưởng trên same-data continuation. Kết quả ở các setups đó không đặt một peak LR hay replay fraction tối ưu chung.

Chốt schedule theo intended clock và token budget, không copy learning rate vì cùng tên stage. Warmup length theo updates thay token length sẽ đổi khi batch size/context thay. Annealing phase và checkpoint trước annealing có roles khác nếu muốn tiếp tục train sau đó. So experiments bằng cả consumed new/old tokens và actual optimizer steps; “same epochs” có thể khác compute hoặc exposure.
## Optimizer history có thể chống hướng current gradient
Toy momentum EMA `m_new=.9·m_old+.1·g_new`, với m_old=1, g_new=−1 cho m_new=.8. Một descent direction dùng m vẫn có thể âm trong khi negative current gradient là dương. Reset buffers tạo update khác; Adam còn có second moments, step counters, bias correction và decay. Đây là analytic state example, không là recommendation luôn xóa history khi đổi domain.

So carry-state/reset-state phải giữ intended data/objective/budget và logging. Loss change ở stage boundary có thể do new data, LR rewarming, state reset, altered masks hoặc evaluator version. Một curve tăng chưa chứng minh catastrophic forgetting do domain shift riêng. Dùng same-data continuation hoặc no-update control khi cần isolate measurement/update effects, rồi report limits của ablation.
## Adaptation–retention trade-off bằng một quadratic toy
Cho old-domain loss L_old=θ²/2, new-domain loss L_new=(θ−2)²/2. Mixed objective αL_new+(1−α)L_old có derivative θ−2α, optimum θ*=2α. Với α=.75, θ*=1.5 cho new loss .125 và old loss 1.125; với α=.5, θ*=1 cho cả hai loss .5. Old/new data đều đúng, nhưng shared capacity trong toy buộc trade-off.

Tại old optimum θ=0, old gradient 0; một small move về new optimum vẫn tăng old loss bậc hai. Vì vậy no current gradient conflict chưa chứng minh no forgetting. Lab tính exact optima/losses và buffer arithmetic, không simulate neural training. Không suy replay luôn cần same proportions hoặc mọi catastrophic forgetting đều là capacity conflict hai quadratic functions.
## Replay budget có một comparator cụ thể
Nếu tổng budget C cố định và old-data share ρ, new-data tokens chỉ còn (1−ρ)C theo token accounting đơn giản. “Replay không tốn thêm compute” trong comparison này có nghĩa đổi một phần new exposure lấy old exposure, không phải cost biến mất. Nếu giữ new tokens cố định rồi thêm replay, total budget tăng; đó là experiment khác. Source continual-pretraining paper gọi rõ compute-equivalent replay trong thiết lập của họ.

Replay có thể dùng proxy general data khi original pretraining corpus không sẵn, nhưng proxy không tự có cùng distribution. Train-time old loss và held-out old capabilities cần được đo riêng. Nếu old corpus chứa material không phù hợp current task, giữ nguyên mọi behavior cũ cũng chưa là đúng objective; chọn retention population và tolerated regressions theo intended use thay vì tối đa một aggregate score.
## Regularization và parameter efficiency không tự bảo toàn năng lực
Có thể cân nhắc frozen-reference KL, parameter penalties, adapters hoặc restricted updates. Mỗi cách thay feasible updates hoặc objective; cần nêu reference checkpoint, conditioning, support, coefficient và reduction. KL trên một small prompt set không chặn mọi off-distribution behavior. LoRA giảm số trainable parameters nhưng shared base/features, merge và target data vẫn quyết định functional change.

Đừng coi low parameter displacement là same policy: coordinate scaling hoặc rare high-leverage features có thể làm distribution đổi. Ngược lại một parameter difference lớn có thể có functional symmetries. [OP1](lesson:opt-dynamics), [OP2](lesson:opt-adaptive), [MR5](lesson:mr5) và [SY1](lesson:sy-retention-evidence) giúp nối update geometry tới retention evidence theo phạm vi đúng.
## Đóng run bằng một artifact có thể tiếp tục và đánh giá
Lưu model/tokenizer/config revisions, trainable parameters, optimizer/scheduler state policy, data manifest/consumption clock, eval suite và checkpoint-selection history. Tách checkpoint dùng để tiếp tục adaptation với exported model dùng inference. Mid-stage model có thể chưa biết chat template cuối; user-facing failures sau stage chưa đủ kết luận knowledge không được học nếu interface đã đổi.

Trước run lớn, cần biết artifact nào đủ cho fresh adaptation, exact resume hoặc scoring replay. Đây là implementation contract, không phải một universal checklist tối ưu compute. MT6 dùng shared evaluation và post-training controls để hỏi adaptation có giúp downstream behavior với cost/retention chấp nhận được không; chỉ loss giảm hoặc resume load được file chưa trả lời câu hỏi ấy.

## Annealing và averaging cần một comparator đúng
Learning rate gần zero làm những bước mới nhỏ hơn theo update rule, nhưng không chứng minh đã đạt optimum, giữ mọi năng lực hay tìm được data mixture tốt nhất. Một checkpoint cuối annealing có thể phù hợp để export, còn checkpoint giữa run có thể phù hợp cho một continuation experiment khác. So final weights mà bỏ schedule và consumption history có thể che sự khác nhau ấy.

OLMo 2 còn mô tả checkpoint souping cạnh mid-training. Averaging weights cần các models có coordinates/architecture tương thích và một merge policy được khai báo. Hai models gần nhau theo parameter norm cũng chưa chắc average của chúng có desired behavior; nonlinear model quality không bằng trung bình scores. Treat merge như một intervention cần evaluation, không là bước bắt buộc của CPT.

Tự lập hai run cards: một run thật sự resume từ interrupted step, một run bắt đầu một adaptation mới. Card đầu giải thích restoration và reproducibility limits; card sau giải thích vì sao retain/reset states, chọn schedule mới và đổi data clocks. Cùng một hành động reset có thể sai cho mục tiêu thứ nhất nhưng hợp lý cho mục tiêu thứ hai. Không suy một policy state-management universal từ một toy momentum example.

# mt-long-context
## Context limit, vị trí và khả năng dùng thông tin là ba điều khác nhau
Một config cho phép nhận nhiều tokens chỉ nói về giới hạn của interface hoặc implementation. Model còn phải biểu diễn vị trí, giữ causal visibility đúng và học dùng dependency ở khoảng cách cần thiết. **Long-context adaptation** thay data/length/position recipe để cải thiện behavior ở độ dài lớn hơn. Không suy ra model hiểu mọi đoạn dài chỉ vì forward pass không báo lỗi.

RoPE scaling hoặc một kỹ thuật position extension có thể giúp triển khai lengths mới, nhưng đó chưa là bằng chứng downstream quality. Nếu giữ weights rồi chỉ đổi inference config, đây là intervention khác với continued training trên long sequences. Technical report Llama 3 mô tả tăng context theo giai đoạn; SmolLM3 cũng tách long-context adaptation. Các ví dụ này không xác lập một scaling factor hay số stages tối ưu cho mọi architecture.
## Xác định dependency cần học trước khi chọn sequence length
Một chuỗi dài có thể là nhiều đoạn ngắn không liên quan. Nó tạo long input, nhưng không nhất thiết tạo targets cần đọc xa. Ngược lại document có reference, state hoặc code dependency qua nhiều phần có thể tạo tín hiệu về long-range use. Chọn dữ liệu theo nhiệm vụ: retrieval một chi tiết, tổng hợp nhiều đoạn, reasoning qua bằng chứng phân tán và theo dõi trạng thái là các yêu cầu khác nhau.

Kiểm tra truncation có cắt mất phần dependency quan trọng không. Nếu chỉ giữ đầu một tài liệu, targets cuối vốn cần phần sau có thể không còn tồn tại; nếu cắt đầu, context của targets có thể bị mất. Ghi cả document lengths trước xử lý và supervised spans sau xử lý. “Có tài liệu dài” không chứng minh hữu hiệu có nhiều valid long-dependency targets trong mỗi batch.
## Packing là một quyết định về attention và targets
Ví dụ packed sequence có document IDs `(A,A,B,B)`. Global causal mask cho query ở vị trí 2 nhìn keys 0, 1, 2; document-isolated causal mask chỉ cho nhìn key 2. Cả hai causal theo thời gian, nhưng chỉ cách thứ hai ngăn attention từ document B sang A. EOS separator là một token được học; tự nó không xóa attention edges trong một global causal mask.

Mask attention, reset position IDs và mask loss là ba objects khác nhau. Reset positions không tự cô lập documents; bỏ target ở ranh giới không tự chặn cross-document attention. Một recipe có thể cố ý dùng global packing, recipe khác dùng document isolation. Phải đọc mask thật và target shifting, rồi giải thích task distribution được tạo; không gọi mọi implementation có separator là equivalent. [SF2](lesson:sft-data) và [F8](lesson:g1-sampling) nối phần này tới valid-target accounting.
## So sánh compute phải giữ rõ đại lượng cố định
Với dense attention, một proxy số attention-score elements là `B·L²`, còn token count là `B·L`. Đổi từ batch 16, length 1024 sang batch 4, length 4096 giữ 16384 tokens, nhưng proxy attention tăng từ 16777216 lên 67108864, tức 4 lần. Nếu giữ batch 16 và tăng length 4 lần, tokens tăng 4 lần còn proxy score tăng 16 lần.

Đây là phép đếm cho dense rectangular attention, không phải đo latency hay peak memory. Causal triangular count thay hằng số; optimized kernels có thể tránh materialize score matrix, và projections/MLP/communication còn chi phí riêng. Với local/sparse attention, geometry khác. Báo wall time và tokens/FLOPs cùng nhau để phân biệt dài hơn, ít examples hơn và cost thay đổi vì kernel/hardware.
## Context curriculum và retention cần được thiết kế cùng nhau
Có thể tăng length theo stages hoặc trộn lengths trong cùng run. Mục tiêu là học behavior ở lengths cần dùng trong budget thực tế; không có quy tắc “luôn train mọi batch ở max length”. Longer batches có thể giảm số independent documents hoặc đổi content mixture, nên ablation phải ghi cả length, source shares và valid targets. Chỉ so max context có thể bỏ qua các changes ấy.

Giữ một short-context evaluation để phát hiện regression và đánh giá lại sau reasoning/SFT. SmolLM3 author report nêu long-context degradation được truy về reasoning mid-stage trong recipe của họ. Bài học thực hành là đo sau từng intervention; không kết luận reasoning data nói chung phá long-context. Khôi phục capability có thể cần data/schedule/merge decisions riêng, phải được so với baseline bằng cùng evaluation contract.
## Evaluation dài phải thay đổi vị trí, khoảng cách và nhiệm vụ
Đừng chỉ đặt một secret ở một vị trí cố định rồi hỏi lại. Vary insertion position, distractors, dependency distance, number of relevant spans và output length. Một model có thể làm tốt exact retrieval nhưng kém multi-document synthesis; hoặc thấy evidence nhưng trả lời sai do reasoning. Tách các failure categories thay vì quy mọi lỗi thành context window không đủ.

Giữ distractors hợp lệ và tránh cues khiến câu trả lời đoán được từ prior knowledge. Đánh giá short/medium/long bins trên held-out document families và giữ decoding/memory limits cố định. Nếu truncation làm input khác giữa hai systems, đó là phần của comparison phải report. Benchmark hữu hạn cho evidence trong task/length range đã đo; không chứng nhận mọi input tới advertised limit.
## Training memory và inference KV cache liên quan nhưng không đồng nhất
Training phải lưu hoặc recompute activations cho backward; inference KV cache giữ projected keys/values để tránh tính lại prefix. Memory còn gồm parameters, gradients, optimizer states, padding, temporary workspaces và communication buffers. KV payload formula không dự đoán toàn bộ training memory hay runtime. [KV1](lesson:kv-lifecycle) và [KV3](lesson:kv-validity) giải inference accounting chi tiết hơn.

Trước một long-context run, viết length/position/mask card: base checkpoint, trained/evaluated ranges, packing policy, dependency-rich data, compute denominator, short-context retention và held-out tasks. Lab chỉ tính geometry và mask visibility của bốn tokens; không chạy attention kernel hoặc đo model quality. Tự giải vì sao causal visibility đúng vẫn chưa đủ để xác nhận một long-context training objective phù hợp.

## Tự kiểm token objective ở lengths khác nhau
Hai sequences có 100 và 900 valid targets. Global token mean cho chúng tổng trọng số .1 và .9; mean của hai sequence means cho mỗi sequence trọng số .5. Vì vậy tăng long-sequence exposure có thể đổi không chỉ context distances mà cả influence của một source khi reduction đổi. Đừng dùng hai denominators khác nhau rồi gọi chúng chỉ khác batch size.

Với một positional intervention, giữ fixed prompt và so relevant target positions theo protocol đã định; ghi position offsets và truncation cụ thể. Một test không báo shape error chỉ kiểm implementation chấp nhận tensors. Muốn kiểm capability vẫn cần held-out tasks; muốn kiểm training/inference equivalence cần một comparison riêng với weights, masks và cache positions cố định.

# mt-reasoning-data
## Capability-focused data thay phân phối targets, không cấp một năng lực có bảo hành
Mid-training có thể tăng exposure với toán, code, structured text hoặc reasoning traces. Cần định nghĩa capability qua nhiệm vụ đo được: giải bài mới, kiểm chứng proof step, viết code vượt tests hay sử dụng evidence. Một corpus chứa từ khóa toán hoặc explanations dài chưa bảo đảm nó tạo đúng tín hiệu cho các nhiệm vụ ấy. Chất lượng cuối cùng phải được đánh giá trên held-out problems khác nguồn gốc.

SmolLM3 author report dùng synthetic reasoning data trong mid-training rồi có các post-training stages riêng. Đây là ví dụ cách kết hợp data recipes, không là chứng minh cứ thêm chain-of-thought sẽ tăng reasoning. Phân biệt raw examples duy nhất, repeated exposures, accepted targets và chất lượng model. Training vài epoch không biến cùng bài toán thành vài independent demonstrations.
## Teacher, generator, verifier và student có vai trò khác nhau
Generator tạo candidate problems/solutions; verifier đánh giá một criterion; student học từ examples còn lại. Một teacher mạnh vẫn có thể tạo lỗi, shortcut hoặc response không phù hợp target population. Verifier có thể là exact checker, executable tests, rule, human judgment hoặc learned model. Ghi model/version, prompts, decoding, tools, rejection rules và parent IDs cho từng transformation.

Chỉ giữ một final score mà bỏ source và filtering history sẽ khó phân biệt student học skill mới hay template lặp. Nếu teacher đã thấy benchmark, hoặc generator dùng benchmark làm seed, split theo output text có thể không đủ. Các biến thể của cùng parent problem nên được coi là một family khi tách train/dev/test. Không dùng benchmark cần báo cáo như một nguồn tạo curriculum rồi diễn giải nó thành unseen generalization.
## Filter precision phụ thuộc base rate và lỗi của verifier
Toy có 100 candidates, 60 thật sự đúng. Giả sử verifier chấp nhận 90% candidates đúng và 20% candidates sai. Expected accepted set gồm 54 đúng và 8 sai, tổng 62; precision bằng `54/62≈87.1%`. “Verifier đúng 90%” là mô tả thiếu: sensitivity, false-positive rate và prevalence đều cần cho phép tính này.

Nếu chuyển sang pool khó hơn với tỷ lệ đúng thấp, precision có thể giảm ngay cả khi giữ các conditional rates. Rates của learned verifier cũng có thể thay khi distribution đổi. Đây là supplied-count example về selection, không là benchmark của một verifier thật. Lab không suy ground truth từ model score; nó dùng ground-truth counts giả định để người học hiểu vì sao accepted không đồng nghĩa correct.
## Đúng final answer và đúng reasoning trace là hai labels khác nhau
Exact answer checker chỉ xác nhận criterion được lập trình. Một lời giải có thể tới answer đúng bằng bước sai, bỏ assumptions hoặc chép đáp án; code vượt một bộ tests vẫn có thể sai ở inputs chưa phủ. Ngược lại reasoning hợp lý có thể mắc lỗi format gây checker rejection. Muốn dạy bước suy luận, cần một quality protocol phù hợp với nội dung các bước.

Có thể kiểm consistency giữa problem, trace và final output; phân loại lỗi và audit một sample bằng rubric độc lập. Không biến một score tổng thành chứng nhận mọi token factual. Với toán, ghi assumptions/domain của biểu thức; với code, tách execution correctness, tests coverage và environment. Với open-ended text, disagreement của judges cần được giữ như một measurement limit thay vì xóa bằng majority label không giải thích.
## Target masks và loss reductions quyết định student được khuyến khích điều gì
Synthetic conversation format không xác định loss. Full-token training có thể supervise problem/user text và answer; assistant-only training có thể tập trung response. Nếu average theo tokens, long traces đóng góp nhiều hơn một short trace khi mọi token weight bằng nhau. Nếu average mỗi example trước rồi average batch, objective khác. Ghi target spans, truncation, EOS/stop rules và denominator như [SF1](lesson:sft-objective) và [PG5](lesson:pg-weighting).

Một trace bị truncate trước answer có thể vẫn tạo token loss trên prefix reasoning, nhưng nó không còn là một complete answer demonstration theo mục tiêu ban đầu. Bỏ quá nhiều tokens khó bằng filter có thể làm loss đẹp hơn vì targets dễ hơn. So task metrics với budget và exposure counts; đừng so raw loss giữa hai masks hoặc data pools rồi gán khác biệt hoàn toàn cho reasoning ability.
## Acceptance filtering tạo selection bias và có thể làm hẹp coverage
Rejection sampling giữ candidates theo criterion, nên distribution sau lọc proportional với generation law nhân acceptance probability. Nó có thể overrepresent bài dễ kiểm, format quen và topics generator giỏi. Train/test accuracy cao trên cùng generator family chưa chắc chuyển sang real user tasks hoặc problems khó. Giữ coverage table theo domain, difficulty, length và verifier regime để biết phần nào biến mất.

Diversity không chỉ là cách diễn đạt khác nhau. Hai lời giải paraphrase cùng parent problem không thêm cùng lượng evidence như hai mathematical structures khác nhau. Lab dùng texts khác nhau nhưng chung parent ID để phát hiện family leakage mà exact hash bỏ sót. Nó minh họa audit invariant, không cung cấp một semantic dedup algorithm hoàn chỉnh. Rare skill coverage cần evaluation riêng, không suy từ tổng unique strings.
## Nối mid-training sang SFT, distillation và RL bằng interface rõ
Sau capability data, model có thể cần học response format, instruction following hoặc calibration trong một stage khác. Đánh giá base continuation và instruct interface đúng cách; template mismatch có thể che một phần capability. Token-target learning từ teacher traces là supervised/distillation signal; RLVR thêm reward-driven policy optimization với rollout/verifier contract khác. Không gọi mọi synthetic reasoning run là RLVR.

[KD1](lesson:kd-distributions), [VR1](lesson:vr-foundations) và MT6 giúp đặt controlled comparisons: cùng checkpoint, compute/data budgets, held-out families và post-training protocol. Hãy viết một data card có provenance, target masks, accepted counts, coverage loss, verification limits và intended claim. Chỉ sau đó mới chọn nhiều data hơn hoặc đổi filter; “data tốt hơn” phải có nghĩa quan sát và falsify được.

## Tự kiểm một pool khó hơn với cùng verifier rates
Giữ sensitivity .9 và false-positive rate .2, nhưng chỉ 20 trong 100 candidates thật sự đúng. Expected accepted counts thành 18 đúng và 16 sai; precision là `18/34≈52.9%`. Verifier giữ conditional rates trong giả định này mà accepted quality vẫn giảm mạnh. Không áp dụng con số 87.1% của pool trước cho pool sau chỉ vì verifier ID không đổi.

Trong dữ liệu thực, prevalence và conditional rates phải được estimate bằng một audited sample phù hợp; chúng không tự có từ số accepted records. Nếu audit chỉ samples dễ đọc hoặc chỉ final answers, inference scope lại hẹp. Hãy nêu sampling law và rubric của audit, cùng những errors verifier không được thiết kế để bắt, trước khi quyết định tăng synthetic exposure.

# mt-evaluation
## Hỏi mid-stage tốt hơn ở đâu và sau bước nào
Một checkpoint có lower held-out domain NLL chưa chắc tạo assistant tốt hơn sau SFT/RL. Có ít nhất hai questions: adaptation đổi base-model capability thế nào; và adaptation có giúp pipeline cuối với post-training protocol đã chọn không. Ghi checkpoint/interface, target population, metric, comparator và budget cho từng claim. Không trộn base continuation scores với chat-template scores như cùng một measurement.

Đánh giá trước run tạo baseline và giúp phát hiện benchmark đã saturate. Đánh giá giữa run dùng dev/tuning data để chọn recipe/checkpoint. Final held-out set dành cho claim sau selection. Nếu dùng test feedback để đổi mixture hoặc chọn nhiều checkpoints, đó là adaptation của procedure theo test; cần một evaluation layer mới hoặc report đúng scope. Một file gọi test không tự giữ được chức năng holdout.
## Bốn ô tách stage effect khỏi downstream effect
Toy task scores cho bốn conditions: base 40; mid-only 50; SFT-only 60; mid rồi SFT 68. Các số là hypothetical. Mid-stage gain trước SFT là 10, nhưng gain khi cùng thêm SFT là `68−60=8`. SFT gain trên base là 20, trên mid checkpoint là 18; interaction contrast bằng `68−50−60+40=−2`.

Contrast này mô tả bốn procedures ở các protocols đã chỉ định, không tự chứng minh cơ chế bên trong hay mọi SFT budget. Nếu một recipe được tune riêng nhiều hơn, contrast còn bao gồm selection effort khác nhau. Common SFT configuration trả lời “có giúp dưới cùng downstream protocol này không”; independently tuned best pipelines trả lời một question khác và cần equal search-budget accounting.
## Comparator phải phản ánh cả hiệu quả lẫn chi phí
Giả sử mid-stage tốn 50 đơn vị training tokens và common SFT tốn 10. Mid+SFT dùng 60, còn SFT-only dùng 10. Score 68 so 60 không chứng minh compute efficiency. Một compute-matched comparator có thể cấp 60 đơn vị cho một alternative, nhưng score của nó phải đo; không nội suy từ bảng cũ. Tokens cũng chưa là FLOPs khi context lengths, active parameters hoặc kernels khác nhau.

Báo ít nhất training compute/tokens, unique/consumed data, data curation cost, downstream budget và search budget. Có thể cần hai comparisons: fixed resources để xét efficiency, và intended deployment recipe để xét achievable quality. Nếu không đủ budget cho comparator, ghi limitation rõ. Thêm một stage có gain thực vẫn có thể không là cách tốt nhất dùng nguồn lực trong setting đó.
## Retention cần margins và uncertainty cùng với task gain
Toy general scores: base 70, mid-only 68, SFT-only 69, mid+SFT 67. Final comparison với SFT-only có task gain 8 nhưng general drop 2. Chọn practical regression margin trước khi xem kết quả. Nếu acceptable drop là một điểm, point estimate −2 không thỏa criterion đó; nếu margin ba điểm, point estimate có vẻ nằm trong vùng nhưng còn cần uncertainty phù hợp để đưa evidence claim.

Đừng gọi “không significant” là giữ nguyên năng lực. [SY1](lesson:sy-retention-evidence) giải noninferiority/equivalence và simultaneous claims; [MR9](lesson:mr9) nối sampling units với uncertainty. Prompt, document family, dataset và training seed là các levels khác nhau. Thousands of benchmark items từ một trained model không tự đại diện variation giữa nhiều training runs hoặc future domains.
## NLL, capability và instruction behavior là các measurement layers
NLL có tokenization, masks, denominator và held-out distribution riêng. Capability benchmark cần answer extraction, scoring, prompt/decoding và contamination rules. Instruction behavior cần đúng tokenizer/chat template/tool schema và user-task distribution. Một metric giảm trong khi metric khác tăng không nhất thiết là lỗi; có thể đo các objectives khác nhau. Tách layers giúp biết nên thay data, training recipe hay interface.

Với long context, giữ length/dependency bins và short-context retention như MT4. Với reasoning, tách final-answer correctness, trace checks và family novelty như MT5. Với domain adaptation, đo target domain cùng general/adjacent domains để tránh một aggregate che regression. Các measurements này hỗ trợ decision, không chứng nhận model đúng trên mọi câu hỏi hoặc không còn hallucination.
## Checkpoint selection là một phần của algorithm được đánh giá
Đặt evaluation cadence, early-stopping rule, primary metric, retention gates và maximum budget trước run. Nếu thử nhiều mixtures rồi chỉ báo best score, uncertainty của một fixed candidate không phản ánh toàn bộ winner selection. Lưu candidate history và selection data; final evaluation cần áp dụng cho procedure đã chốt. Một gain sau extensive tuning có thể hữu ích nhưng phải có cost và comparator phù hợp.

Data leakage có thể đi qua curation prompts, teacher generation, dedup rules và optimizer decisions, không chỉ qua exact examples. Split theo parent/document family trước transformations; giữ evaluation material khỏi training/data-selection feedback theo protocol. Một audit không thấy exact overlap chưa chứng minh clean semantic separation. Ghi điều đã kiểm và điều chưa thể kiểm, tránh biến thiếu bằng chứng leakage thành bằng chứng không leakage.
## Capstone: một stage card có thể được người khác phản biện
Chọn một hypothetical adaptation gap và viết sáu phần: baseline checkpoint/interface; candidate data/lineage; objective/masks/weights; continuation state/schedule; compute/data budgets; evaluation/selection contract. Dự đoán failure modes và nêu kết quả nào làm bạn bỏ recipe. Lab tính four-cell contrasts và cost khác nhau bằng supplied constants; nó không chạy model, estimate confidence intervals hoặc tái lập paper.

Artifact cuối gồm data manifest, source revisions, config, checkpoint lineage, resume/export distinction và report before/after/common-post-training. Với một stage chưa triển khai, đánh dấu planned chứ không viết measured. Người đọc phải biết claim nào là algebra trong toy, claim nào do paper report và claim nào cần experiment riêng. Đó là tiêu chuẩn để mid-training trở thành một hypothesis có thể kiểm chứng thay vì một nhãn trên sơ đồ.
## Tự kiểm đơn vị bất định trước khi gắn error bar
Nếu cùng prompts được chấm cho hai checkpoints, prompt-level differences có thể tạo một paired comparison theo sampling protocol. Nhưng error bar qua prompts không tự chứa training-seed variation. Nếu muốn claim procedure ổn định qua runs, cần run-level evidence và accounting tương ứng; nhiều samples từ một model không thay nhiều independent training runs.

Với fixed benchmark được xem là toàn bộ population quan tâm, score difference là mô tả trên benchmark ấy; uncertainty về future prompts hoặc scoring noise là câu hỏi khác. Chọn population và random mechanism trước khi chọn bootstrap hay interval formula. Bảng bốn ô trong lab chỉ có point constants, nên cố ý không sinh confidence interval hoặc pass/fail retention certificate từ những thông tin chưa được cung cấp. Hãy ghi giới hạn này ngay trong evaluation report.
