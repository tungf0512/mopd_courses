# em-lookup
## Embedding là lookup có tham số, không phải phép nội suy ID

[B2](lesson:b-token) đã giới thiệu bảng E có shape [V,D]. Với input IDs i1,…,iT, lookup trả X có [T,D], hàng t là E_it. Một cách viết toán tương đương là X=OE với O là ma trận one-hot [T,V]. Thực thi lookup không cần materialize O rất lớn. ID là categorical index: ID 11 không mặc định gần nghĩa ID 12 hơn ID 900.

Model có thể học table, freeze table hoặc khởi tạo từ embeddings khác; tất cả phải khớp vocabulary mapping. Vectors chưa có ý nghĩa ngữ nghĩa mặc định khi random init. Output lookup còn được cộng positional information hoặc đưa vào blocks theo architecture, như TF1/TF3. Static row embedding, contextual hidden state và pooled sentence vector là các đối tượng khác nhau, dù cùng shape D.

## Backward là scatter-add khi IDs lặp

Gọi Gt=∂L/∂Xt. Theo X=OE, gradient theo E là OᵀG: cộng mọi upstream vectors tại các positions có cùng ID. Nếu ID 2 xuất hiện hai lần với upstream [1;0] và [0;2], row 2 nhận [1;2]. Không overwrite gradient của occurrence trước bằng occurrence sau; cũng không mặc định chia cho frequency trừ khi đó là option/objective được chọn.

$$\frac{\partial L}{\partial E_j}=\sum_{t:i_t=j}G_t$$

Đối với riêng lookup path này, rows không xuất hiện có gradient 0. `sparse` gradient representation, inverse-frequency scaling và max-norm trong thư viện là các choices khác, không phải định nghĩa embedding lookup. PyTorch source docs của bài nêu `padding_idx` loại contribution qua embedding lookup và `max_norm` có thể sửa weights trong forward; phải phân biệt behavior API với toán baseline đang suy.

## Unembedding tạo một đường học khác

LM head dùng hidden vector h tạo vocabulary logits zj=Uj·h+bj. Với target k và CE, derivative theo output row Uj là (pj−1[j=k])h. Nếu logits finite và full softmax, nhiều rows nhận contribution dù token j không có trong input hoặc không là target. Một full-vocabulary projection không chỉ “tra row đúng” như lookup.

Ở bài này U gom output rows thành [V,D], tương đương transpose của projection [D,V] trong convention ở TF1. Với h là column vector, logits là Uh+b; với hidden states lưu theo rows, dùng HUᵀ+b. Tying U=E dùng convention [V,D] này; kiểm shape trước khi chuyển công thức sang code.

Với V=3, h=[1;2], logits đều 0 và target index 1, p=[1/3;1/3;1/3]. Output gradients ba rows lần lượt [1/3;2/3], [−2/3;−4/3], [1/3;2/3]. Sum các rows bằng 0 ở fixture này vì tổng p−onehot bằng 0. Đây là partial derivatives theo head rows, chưa là guarantee về changes sau optimizer.

## Tied weights cộng paths, không đóng băng những rows ít thấy

Nếu U=E, lookup và LM head dùng cùng Parameter; gradient E cộng contributions qua cả hai usages. [TF1](lesson:tf-architectures) đã nêu nguyên tắc, bài này cho scatter-add và output-row formulas cụ thể. Hai tensors bằng giá trị nhưng là hai Parameters riêng không phải weight tying; cùng alias cần được giữ khi save/load hoặc sửa architecture.

Một PAD row bị bỏ gradient trong lookup vẫn có thể nhận gradient qua tied output head nếu PAD còn trong softmax support. Weight decay hoặc optimizer momentum cũng có thể làm một row đổi dù direct gradient hiện tại bằng 0, tùy optimizer/state/masking. Vì vậy “input không có token ấy” hoặc “padding_idx được set” chưa là chứng minh shared row bất biến trong mọi model. Freeze Parameters, mask lookup contributions và loại output event là ba decisions khác nhau.

## Hoán vị IDs có thể giữ model khi mọi mappings cùng đổi

Trong một toy model, nếu chỉ đổi tên token IDs bằng permutation và reorder đúng embedding rows, output rows/biases, labels, special IDs cùng encoder mapping, decoded distributions có thể giữ nguyên. Điều này cho thấy số ID không là tọa độ semantic. Chỉ reorder table mà quên output labels hoặc tokenizer là đổi function, không là cùng model dưới tên khác.

Khi segmentation rules đổi như [ab,cd] thành [a,bcd], vấn đề không còn là hoán vị IDs. Time steps/prefix events đổi nên token-level KL/log-ratios không tự tương thích. B2/KD4 đã nêu alignment contract; có thể distill text rồi retokenize cho student nhưng đó là supervised signal khác dense token-logit matching. Không gọi mọi cross-tokenizer distillation là bất khả thi, cũng không coi cùng V là đủ.

## Thêm vocabulary làm đổi softmax support

Cho ba old logits đều 0: mỗi old token có probability 1/3. Thêm một output row có logit 0, không thay các rows cũ, thì mỗi old token còn 1/4. Model behavior đã đổi dù chưa có input nào dùng token mới. Khởi tạo new rows, tied/untied heads, output biases, normalization và retraining/adapter masks cần được quyết định cùng nhau.

Một vocabulary expansion còn yêu cầu model/tokenizer sizes và serialization đồng bộ. Adapters chỉ lưu selected modules có thể không lưu embeddings/head mới theo ý định; “load thành công” chưa xác nhận mapping đúng. Các công cụ resize có initialization choices riêng và có thể khác theo version; bài này không khẳng định một API cụ thể luôn giữ distributions hoặc chỉ train rows mới. [SF4](lesson:sft-adapters) có checkpoint provenance.

## Chi phí và initialization cần đúng đơn vị

Một dense table V×D có VD Parameters; nếu head untied còn thêm một ma trận cùng cỡ theo architecture. Input lookup thường tránh full V projection, nhưng LM head full logits cần compute theo V tại các positions được chấm. Tăng V giảm token count ở một số corpora có thể đổi trade-off tổng; không suy inference luôn nhanh hơn từ lookup O(D) đơn độc.

Initializer của một embedding layer không nhất thiết bằng recipe init của whole GPT. Default random scale lớn cùng tied head có thể tạo logits khác mốc uniform lnV; TF1/N5 đã có scope model cụ thể. Chọn init/load/trainable routes theo checkpoint contract, không reset table rồi kỳ vọng giữ pretrained capabilities chỉ vì vocabulary size bằng nhau.

## Artifact và lab

Lab chỉ tính gather/scatter-add, dense head gradients, ID permutation và softmax support expansion trên finite arrays; không train model hoặc resize checkpoint thật. Artifact là bảng ID→piece→row, shape/tied alias, input/output/optimizer gradient paths, pad/ignore/output support và vocab migration plan. Hãy chỉ ra một row không có trong input nhưng vẫn học được, trước khi diễn giải trainable count hoặc embedding norm.

# em-objectives
## Embedding được học để làm tốt bài toán nào?

“Các từ gần nghĩa có vectors gần nhau” là một intuition có điều kiện, không là định nghĩa hay guarantee của mọi embedding table. Objective, context window, corpus, negative sampling, architecture và similarity metric quyết định geometry hữu ích cho việc gì. [EM1](lesson:em-lookup) giải cơ chế học rows; bài này dùng Skip-gram/negative sampling để thấy geometry đến từ supervision nào.

Static token embedding gán một vector cho mỗi token type. Cùng token trong hai câu có thể bắt đầu từ cùng row nhưng hidden states sau Transformer khác vì context. Token có thể là word, subword, byte hoặc special ID, nên row không nhất thiết đại diện một “khái niệm” đơn nhất. Sentence embedding lại cần một encoding/pooling/training contract riêng ở EM3.

## Skip-gram softmax và hai tables

Gọi u_w là input/center embedding và v_c là output/context embedding. Một Skip-gram softmax model đặt P(c|w)=exp(v_cᵀu_w)/Σc′exp(v_c′ᵀu_w), rồi tối đa log-probability của các observed context pairs. Center/context roles là hai tables khác nhau trong model này; không mặc định phải tied hoặc average chúng mới là representation “đúng”.

$$P(c|w)=\frac{\exp(v_c^\top u_w)}{\sum_{c'}\exp(v_{c'}^\top u_w)}$$

Context window chọn statistic được học. Words cùng topic hoặc thay thế được trong contexts có thể giống nhau theo một số metrics; antonyms cũng có thể xuất hiện trong contexts tương tự. Vì vậy cosine cao không tự đồng nghĩa synonym, factual equivalence, logical entailment hoặc cùng sentiment. Corpus biases và frequency có thể ảnh hưởng learned vectors mà analogy examples đẹp chưa phản ánh hết.

## Negative sampling là binary discrimination objective

Full context softmax tốn một vocabulary normalization. Skip-gram negative sampling dùng observed pair như positive, lấy k negative context samples từ noise distribution q, và tối ưu −logσ(u·v_positive)−Σn logσ(−u·v_negative). Đây là objective học representations/data-versus-noise discrimination; không gọi sigmoid của dot product là context softmax probability đã chuẩn hóa.

Mikolov et al. phân biệt negative sampling với NCE/hierarchical softmax trong paper; các phương pháp không chỉ khác speed của cùng formula. Noise distribution, subsampling frequent words, duplicate negatives và definition positive đều thuộc training contract. Không áp một k hoặc q từ một benchmark như rule tối ưu cho mọi corpus/language.

Từng sampled score cũng có gradient dễ suy. Positive term softplus(−s) cho coefficient σ(s)−1; negative term softplus(s) cho σ(s). Với s=uᵀv, nhân coefficient với v để truyền về center u, và với u để truyền về context v. Toy scalar u=0,v_positive=1,v_negative=−1 cho hai scores cùng 0: gradient theo u là −1, còn theo hai context values đều 0 ở điểm đó. Có thể bắt đầu học một phía dù một vector đang bằng 0; không suy mọi embedding Parameters luôn nhận cùng magnitude hoặc “positive” nghĩa factual truth.

## Suy optimum score để thấy noise distribution có mặt

Trong một unconstrained scalar-score toy cho fixed center w và context c, gọi p=P_data(c|w). Expected binary loss có terms −p logσ(s)−kq(c)logσ(−s), bỏ factor chung của center frequency. Derivative là (p+kq)σ(s)−p, nên stationary optimum thỏa σ(s*)=p/(p+kq) và s*=log[p/(kq)], khi p,q>0.

$$s^*(w,c)=\log\frac{P_{\rm data}(c|w)}{kq(c)}$$

Với p=0,5,q=0,25,k=4, score tối ưu là −ln2 và sigmoid bằng 1/3, dù context data probability là 1/2. Không có mâu thuẫn: binary training mixture chứa bốn noise draws trên một positive. Finite-dimensional shared vectors không thể chọn mọi s(w,c) độc lập nói chung, và empirical optimization/regularization thêm hạn chế; công thức là population toy giúp đọc units của score.

Nếu một implementation resample để loại positive khỏi negative set, q điều kiện thay đổi nên phép suy cũng cần thay. Khi p=0 hoặc q=0, finite interior optimum/coverage assumptions không còn như trên. Không thêm epsilon rồi coi đã có observations cho một context chưa được corpus/noise bao phủ.

## Cosine, dot product và norm không cùng câu hỏi

Dot product u·v=||u||||v||cosθ chứa cả norms và angle. Cosine loại scale dương của từng vector nhưng cần nonzero norm; Euclidean distance lại chịu scale/translation theo cách khác. “Gần” cần ghi metric và normalization. Một vector norm lớn không tự là mức tự tin/calibrated frequency hoặc “từ quan trọng” nếu chưa có measurement/objective hỗ trợ cách đọc ấy.

Đổi metric có thể đảo nearest neighbor. Với query [1;0], candidate A=[2;2], B=[0,9;0], dot thích A vì 2>0,9; cosine thích B vì 1>1/√2. Đó không là bug search: hai scoring rules khác nhau. Chọn rule theo training/index contract và downstream labels, thay vì chọn sau khi thấy một vài neighbors hợp lý.

## Geometry còn có sự không nhận dạng

Trong simple untied dot-product model, row vectors U→UA và V→VA^(−T) với A khả nghịch giữ mọi cross-table logits UVᵀ. Nhưng cosine giữa hai input rows có thể đổi nếu A không orthogonal. Ví dụ u1=[1;0],u2=[1;1], A=diag(10,1) đổi cosine từ 1/√2 sang 10/√101≈0,995 trong khi có thể bù output table để giữ predictions.

Đây là invariance của model đơn giản đã nêu, không tuyên bố mọi Transformer với tying/norm/regularizers có cùng gauge freedom. Nó cho thấy chỉ từ prediction objective chưa có một semantic coordinate system duy nhất. Embedding spaces ở hai runs cũng không thể so từng coordinate chỉ vì D bằng nhau; alignment hoặc task-based evaluation cần assumptions riêng.

## Artifact và lab

Lab tính negative-sampling loss/derivative/optimum, metric rank reversal và dot-preserving coordinate transformation trên finite vectors. Không train Word2Vec/GloVe hoặc benchmark semantic quality. Artifact cần objective, center/context definitions, tables/tying, window/noise/subsampling, chosen representation/normalization/metric và held-out task. Hãy giải thích một high-cosine antonym hoặc geometry transformation mà không suy model đã có hay mất factual knowledge từ riêng neighbor plot.

# em-sentence
## Một sentence vector cần nhiều choices hơn lấy mean tùy ý

Token table E, contextual hidden states H và sentence/document embedding g(x) có thể đều là vectors D chiều nhưng dùng cho các việc khác nhau. Một generative LM học next-token likelihood không tự bảo đảm arbitrary pooled hidden states phù hợp retrieval bằng cosine. Sentence-BERT và SimCSE là hai primary examples về học representations với mục tiêu so sánh câu, không là một universal pooling recipe cho mọi model.

Một pipeline embedding cần tokenizer/template hoặc query/document prefix, context cutoff/chunking, layer/head, pooling, normalization và scoring rule. Encoder hai phía có thể share weights hoặc khác nhau theo task; cùng D chưa đủ cho hai vectors nằm trong một compatible space. Model revisions hoặc instruction prefixes khác có thể làm index/query không còn match contract.

## Pooling theo validity, không theo padded length

Masked mean viết g=Σt mt ht/Σt mt, với mt=1 cho positions được pool. Nếu sum mask bằng 0, cần policy riêng thay vì chia 0. Pooling mask có thể khác assistant-only loss mask: một embedding model có thể cần cả text input để đại diện câu, không chỉ supervised reply. CLS hoặc last-token pooling cũng chỉ có meaning theo architecture/training contract, không tự tốt hơn mean.

Ví dụ hidden vectors [2;0], [0;2] và padded [100;100], mask [1;1;0]. Masked mean là [1;1]; naive mean cả ba thành [34;34]. Ở fixture này hướng cosine tình cờ giống nhưng norm khác; chọn padded vector khác hướng sẽ đổi cả direction/ranking. PAD hidden state không được mặc định bằng 0 sau nhiều Transformer layers dù input padding embedding từng là 0.

Trong causal encoder, last valid token đã đọc prefix theo mask; mean pooling trộn nhiều prefix representations khác nhau. Với bidirectional encoder, các valid token states có information sets khác. Reset positions hoặc bỏ future tokens không làm hai pooled functions tự bằng nhau. Muốn dùng output như sentence embedding cần đọc model card/training head/pooling thay vì chỉ lấy tensor cuối từ generation API.

## Contrastive objective đặt một quan hệ được học

Cho query xi có positive x_i+ và các candidates x_j+ trong batch. Với similarity s và temperature τ>0, một directional contrastive loss là −log exp(s(g_i,g_i+)/τ)/Σj exp(s(g_i,g_j+)/τ). Đây là cross-entropy chọn positive trong candidate set đã sampled; không là chứng minh probability semantic relevance trên toàn corpus đã calibrate.

$$\ell_i=-\log\frac{\exp(s(g_i,g_i^+)/\tau)}{\sum_j\exp(s(g_i,g_j^+)/\tau)}$$

Derivative theo similarity s_j là (p_j−1[j=i])/τ khi giữ candidate set và graph như đã khai báo. Hai similarities positive=1,negative=0,τ=1 cho loss log(1+e^(−1))≈0,3133 và derivatives khoảng [−0,2689;+0,2689]. Đây là partials theo scores; gradient về vectors còn qua cosine normalization và encoder. Temperature ảnh hưởng cả confidence/weighting, không tự bảo đảm τ nhỏ luôn tốt.

SimCSE unsupervised dùng cùng input qua hai dropout masks để tạo positive views; supervised variant có label-derived choices khác. Điều quan trọng là positive semantics/augmentations phù hợp task. Negatives trong batch có thể thật sự liên quan, bị duplicate hoặc là valid paraphrases; một-positive loss vẫn đẩy chúng theo wrong-negative assumption nếu không xử lý. Larger batch thay negative distribution/cost, không chỉ tạo một global learning-rate scale.

## Similarity, relevance và truth là ba đối tượng

Sentence similarity có thể là topical closeness, paraphrase, entailment hoặc query-document relevance; chúng không hoàn toàn cùng ranking. Hai câu trái nghĩa vẫn cùng topic và vocabulary. Retrieval score cao chưa chứng minh document đúng, cập nhật hoặc hỗ trợ câu trả lời cần tạo. Nếu pipeline RAG dùng embedding, phải tách retrieval labels/coverage khỏi factual evaluation của downstream answer.

Cosine bằng dot product sau L2 normalization các nonzero vectors. Với unit vectors, squared Euclidean distance=2−2cos nên ranking tương đương trong exact search trên cùng set; nếu không normalize, equivalence này không giữ. Zero vectors, quantization, approximate search và tie policy có thể cần xử lý riêng. Không đổi index metric mà giữ query preprocessing tùy tiện rồi gán regressions cho model weights.

Cùng dimension cũng chưa đủ để thay encoder một phía. Query [1;0] và document [1;0] có cosine 1; nếu chỉ xoay document 90 độ, cosine xuống 0 dù rotation giữ mọi similarities nội bộ giữa các document vectors cùng xoay. Query/document spaces cần cùng learned mapping hoặc một alignment có cơ sở. Khi đổi model revision/pooling/projection, thường phải xem lại index compatibility và re-encode theo contract; không gọi một matrix có đúng shape là compatible embedding store chỉ vì mọi vectors vẫn được normalize.

## Đánh giá retrieval có denominator và corpus rõ

Với một relevant document cho mỗi query, reciprocal rank là 1/rank relevant đầu; MRR lấy mean qua queries. Recall@k là fraction relevant được retrieve trong top k theo label set; với nhiều positives, denominator phải là tổng relevant đã định, khác hit@k hỏi có ít nhất một hit. Ví dụ query có ba positives, top2 lấy được một: recall@2=1/3, hit@2=1.

MRR không chấm toàn bộ relevant set, còn STS Spearman hỏi order của similarity ratings, không tự thay retrieval metrics. Split theo query/document families và tránh positive duplicates rò sang holdout; report language/domain/length slices cùng truncation/chunking. Thay corpus, chunk overlap hoặc candidate mining là thay evaluation/data protocol. Hard-negative mining cần tách model-selection labels khỏi final report.

## Artifact và lab

Lab tính masked pooling, L2-normalized metric equivalence, contrastive score gradient và MRR/recall/hit trên fixed tiny data. Không encode câu bằng model thật hoặc benchmark retrieval. Artifact cần model/tokenizer revision, query/document prefixes, layer/pooling/validity mask, normalization/index metric, positive/negative construction, corpus/chunk IDs và holdout metrics. Hãy giải thích tại sao một sentence vector cùng dimension với token embedding không tự dùng chung được, rồi thiết kế một counterexample cho metric/padding mismatch.
