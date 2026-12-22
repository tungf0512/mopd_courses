# mc-design
## Từ một ước lượng đúng trung bình đến một phép đo đáng tin

Giả sử bạn muốn đo chênh lệch chất lượng của hai decoder. Bạn có thể sinh thêm câu trả lời hoặc dùng cùng prompts cho cả hai. Hai lựa chọn tác động lên hai nguồn nhiễu khác nhau. Một phép đo tốt bắt đầu bằng population, quantity cần ước lượng, đơn vị lấy mẫu, và chi phí lấy thêm một quan sát. [F1](lesson:g1-prob) và [PB2](lesson:pb-moments) cung cấp kỳ vọng, phương sai và importance sampling. Ta dùng chúng để thiết kế phép đo, thay vì chỉ tính sai số sau khi đã dùng hết ngân sách.

Với Y độc lập có phương sai hữu hạn, trung bình N mẫu có phương sai Var(Y)/N. Giảm standard error từ 2 điểm còn 1 điểm bằng cách tăng sampling thông thường cần khoảng bốn lần số mẫu. Nhưng hiệu quả phụ thuộc chi phí mỗi mẫu. Nếu cách mới có variance bằng một nửa mà tốn ba lần chi phí mỗi mẫu, với cùng tổng thời gian nó có thể cho kết quả nhiễu hơn. Báo số lần gọi model, số tokens và số đơn vị độc lập thay vì chỉ báo số hàng.

## Phân tầng: dùng trọng số population sau khi tự chọn số mẫu

Ta muốn đo accuracy trên tập có 80% bài dễ và 20% bài khó. Accuracy theo tầng là 0,9 và 0,4. Population accuracy là 0,8×0,9+0,2×0,4=0,80. Để thấy rõ lỗi ở bài khó, ta lấy bằng nhau 50 bài mỗi tầng. Trung bình thô theo 100 bài đó kỳ vọng 0,65. Trung bình hai tỷ lệ với population weights vẫn kỳ vọng 0,80. Oversampling giúp quan sát nhóm khó, nhưng tự nó thay đổi distribution của batch.

Với các mẫu độc lập trong và giữa tầng, weights W_h cố định, n_h mẫu trong tầng h, và variance σ_h², variance của weighted estimate là tổng W_h²σ_h²/n_h. Khi biết σ_h và mọi mẫu có cùng chi phí, bài toán phân bổ liên tục với tổng N cho n_h tỉ lệ W_hσ_h. Trong thực hành, dùng pilot để ước lượng σ_h, đồng thời đặt số mẫu tối thiểu ở mỗi nhóm quan trọng. Nếu chỉ muốn đánh giá bộ câu hỏi cố định đã có đầy đủ, không cần giả tưởng thêm nhiễu do lấy đề từ population.

## Paired comparison: tính trên hiệu của cùng một prompt

Giả sử bốn prompts cho outcomes A=[1,1,0,0] và B=[1,0,1,1]. Hiệu B−A là [0,−1,1,1], mean 0,25. Tính uncertainty từ các hiệu prompt khi giả sử prompts là đơn vị độc lập. Trong population, Var(B−A)=Var(B)+Var(A)−2Cov(A,B). Nếu hai decoder cùng dễ hoặc cùng khó ở từng prompt, coupling dương thường giúp phép so sánh. Covariance âm có thể làm điều ngược lại. Chọn cùng prompts vẫn tạo một câu hỏi paired rõ nghĩa, kể cả khi coupling không giảm variance.

Nếu mỗi prompt có tám rollouts, hãy tính score decoder trong mỗi prompt theo metric đã chọn, rồi so paired theo prompts. Khi resample prompts, giữ hai decoder và các draws thuộc cùng prompt đi chung. Với câu hỏi khác là stochastic variation trên một benchmark cố định, đơn vị ngẫu nhiên có thể là draws trong mỗi prompt hoặc các lần chạy độc lập. Đề, rollout và training seed là các cấp khác nhau. Không thể dùng tám outputs trên cùng đề như tám lần huấn luyện.

## Control variate: trừ nhiễu có kỳ vọng đã biết

Giả sử Y tốn chi phí để tính và C rẻ, cùng phụ thuộc seed X, với E[C]=μ_C đã biết. Thay Y bằng Y−b(C−μ_C). Với b cố định, kỳ vọng giữ nguyên. Khai triển bình phương cho variance dưới đây.

$$\operatorname{Var}(Y-bC)=\operatorname{Var}(Y)+b^2\operatorname{Var}(C)-2b\operatorname{Cov}(Y,C),\qquad b^*=\frac{\operatorname{Cov}(Y,C)}{\operatorname{Var}(C)}.$$

Fixture: C Bernoulli fair, E noise=0, noise độc lập với C và Y=2+3C+noise. Dùng b=3 cho biến đã hiệu chỉnh là 3,5+noise. Nó bỏ variance 9×0,25=2,25 tạo bởi C, nhưng giữ variance của noise. Hệ số sai lớn có thể tăng variance. Nếu vừa fit b vừa dùng đúng một sample để đánh giá, lập luận kỳ vọng với b cố định không còn áp dụng trực tiếp. Dùng pilot độc lập để đóng băng b là cách dễ kiểm. [F3](lesson:g1-grad) khai thác ý tưởng tương tự khi trừ một baseline khỏi score estimator.

## Conditioning, đuôi nặng và tiêu chí dừng

Nếu E[Y|X] tính được rẻ, thay một draw Y bằng conditional mean. Tower law cho cùng expectation và total variance tách phần E Var(Y|X) bị bỏ đi. Chẳng hạn chỉ còn bốn actions hợp lệ ở một prefix, cộng finite distribution có thể phù hợp hơn lấy thêm categorical draws. Nếu conditional expectation đòi forward lớn, so efficiency theo tổng compute. Kết hợp phương pháp cần khai báo đâu là tính chính xác, đâu là ước lượng lồng nhau.

Nếu một vài importance weights chiếm gần toàn bộ mass, standard error ước lượng từ batch ngắn có thể không thấy tail chưa xuất hiện. Ghi support overlap, max weight và weight concentration, rồi báo giả định moments cần cho CLT. Clipping weights giảm tác động đuôi nhưng thường thêm bias. Đừng dừng khi lần đầu khoảng tin cậy loại 0 rồi đọc nó như fixed-N interval. Chọn trước N hoặc dùng thiết kế sequential có kiểm soát error phù hợp. Lab tính chính xác các bảng hữu hạn để kiểm phép tính, không dựa vào kết quả mô phỏng may rủi.

# st-likelihood
## Likelihood là một hàm của tham số

Lật một đồng xu 3 lần, thấy 3 heads. Với mô hình Bernoulli độc lập có xác suất head θ, likelihood của dữ liệu là θ³. Đọc từ trái qua phải, p(D|θ) là xác suất của một outcome khi θ đã cho. Giữ D cố định và thay θ, cùng biểu thức thành likelihood. Nó không cần cộng hoặc tích phân thành 1 theo θ. Khi dữ liệu được tóm tắt bằng số heads k trong n lần, binomial likelihood thêm hệ số tổ hợp. Hệ số này không đổi theo θ, nên cùng cho MLE, nhưng vẫn ảnh hưởng giá trị xác suất của event đếm.

[F2](lesson:g1-info) dẫn cách maximization của log-likelihood. Với k heads, log L là k log θ+(n−k)log(1−θ) cộng hằng số. Đặt derivative bằng 0 cho θ=k/n khi 0<k<n. Với k=n, nghiệm trên miền đóng là θ=1. Nếu dùng logit tự do hữu hạn để tham số hóa, θ=1 không đạt được tại logit hữu hạn, chỉ có supremum khi logit tiến vô hạn. Giá trị loss giảm liên tục không chứng minh optimizer đã tìm được một nghiệm hữu hạn. Logistic regression với separation cũng có thể gặp kiểu hành vi này.

## Suy prior, posterior và predictive bằng một toy có số

Prior Beta(α,β) có density tỉ lệ θ^(α−1)(1−θ)^(β−1). Nhân với likelihood, gom các lũy thừa của θ và 1−θ, rồi chuẩn hóa. Posterior là Beta(α+k, β+n−k). Với prior uniform Beta(1,1) và ba heads, posterior là Beta(4,1) có density 4θ³. MLE ở 1 trên miền đóng. Với density liên tục tới biên, MAP theo tọa độ θ cũng ở 1. Posterior vẫn có toàn bộ mass trong 0<θ<1 và mean 4/5.

Một mô hình plug-in với θ=1 dự đoán head tiếp theo chắc chắn. Bayesian predictive lấy trung bình xác suất theo posterior, cho P(H tiếp theo|D)=4/5. Hai heads tiếp theo có xác suất E[θ²]=4/6=2/3, lớn hơn (4/5)²=16/25. Tại θ cố định hai flips độc lập. Sau khi tích phân qua một θ chung chưa biết, chúng phụ thuộc. Nếu mỗi lần lại rút một θ độc lập từ posterior thì ta đang mô hình hóa một cơ chế khác.

$$p(y_{\mathrm{new}}\mid D)=\int p(y_{\mathrm{new}}\mid\theta)\,p(\theta\mid D)\,d\theta.$$

Đổi prior sang Beta(2,2) thì posterior Beta(5,2), MAP=(5−1)/(5+2−2)=4/5 và mean 5/7. Hai ước lượng điểm không giống nhau. MAP tối đa density theo một tọa độ, còn mean tối ưu squared error đối với θ trong mô hình này. Nếu đổi sang logit, density nhận thêm Jacobian nên mode có thể dời. Posterior predictive vẫn giữ nguyên khi đổi biến nhất quán trong integral. Độ nhạy prior lớn ở đây vì chỉ có ba observations.

## Đổi tọa độ để thấy mode của density dịch đi

Với posterior Beta(4,1), density theo θ tỷ lệ θ³. Đặt z=logit(θ), khi đó dθ/dz=θ(1−θ). Density theo z tỷ lệ θ⁴(1−θ). Tối đa hàm này cho θ=4/5, ứng với z=ln4, trong khi density theo θ tăng tới biên θ=1. Xác suất của một khoảng vẫn giữ nguyên nếu đổi cả khoảng và density. Ví dụ posterior P(θ≤1/2|D) bằng tích phân 4θ³ từ 0 đến 1/2, ra 1/16. Trong tọa độ logit, cùng event là z≤0 và phải cho đúng 1/16.

Điều này giải thích vì sao không nên đối chiếu trực tiếp MAP của hai phương pháp khi mỗi phương pháp đặt prior ở một tọa độ khác. Prior Gaussian trên logit và prior uniform trên probability là hai lựa chọn phân phối khác nhau. Nếu mục tiêu là xác suất của quan sát tiếp theo, so predictive trên cùng dữ liệu và scoring rule, rồi kiểm độ nhạy khi đổi prior.

## Từ MAP tới regularization qua đúng mẫu số

Với model Gaussian có variance cố định σ², residual sum of squares đi cùng hệ số 1/(2σ²). Một prior isotropic Gaussian có variance τ² thêm penalty norm²/(2τ²) vào summed negative log-posterior. Nếu chuyển data loss từ sum sang mean qua n observations, cần chia prior penalty cho n để giữ cùng MAP. Khi optimizer dùng decoupled weight decay hoặc khi variance được học, không suy cơ học rằng mọi cập nhật penalty tương đương cùng một Gaussian MAP.

Với corpus text, joint likelihood đã factorize theo conditional next tokens. Điều đó không coi tokens là i.i.d. Khi factorize likelihood theo các documents độc lập, independence của documents là một giả định khác cần khai báo. Duplicates và các phiên bản cùng tài liệu có thể làm uncertainty quá lạc quan, kể cả khi product of conditional probabilities bên trong từng document vẫn đúng.

## Uncertainty còn phụ thuộc mô hình và dữ liệu không quan sát được

Credible interval 95% chứa posterior mass 0,95 theo model và prior. Confidence interval 95% theo frequentist có tính chất coverage qua phép lấy mẫu lặp lại dưới điều kiện của thủ tục. Hai cách đọc không tự hoán đổi. Một posterior rất hẹp vẫn có thể dự đoán sai khi model bỏ sót subgroup hoặc dữ liệu gọi là ngẫu nhiên thực ra đã bị selection. Kiểm prior sensitivity, predictive performance theo slices và data collection mechanism trước khi xem interval là đáng tin.

Cuối cùng tách output bạn muốn. Parameter estimate giúp mô tả; predictive distribution giúp dự đoán; action tối ưu còn cần loss. Với P(event)=0,8, nếu báo có event sai tốn 10 và bỏ lỡ tốn 1, risk của báo có là 2, risk của bỏ qua là 0,8. Xác suất lớn hơn 0,5 chưa quyết định action khi sai số có giá khác nhau. Bài lab giữ likelihood, mode, posterior moments và decision costs thành các phép tính tách biệt.

# lm-corpus
## Corpus huấn luyện định nghĩa một phần của objective

Next-token pretraining học từ những tokens mà pipeline đưa vào loss. Hai checkpoints cùng kiến trúc và optimizer có thể học khác vì nguồn văn bản, tokenizer, lịch trộn và số lần lặp hiện diện khác nhau. Hãy theo dòng dữ liệu từ document thô đến example cuối thay vì suy distribution huấn luyện từ danh sách URL. Bài này nối [TK1](lesson:tk-text), [F8](lesson:g1-sampling) và [SF3](lesson:sft-packing). Ta tập trung vào corpus của base LM, nơi thông thường nhiều vị trí văn bản làm target, kể cả khi pipeline chọn bỏ các vị trí biên.

Bắt đầu bằng manifest nguồn, phiên bản và metadata đủ để tái tạo splits. Tách extraction HTML hoặc PDF khỏi chính sách lọc: parser bỏ bảng có thể làm mất dữ liệu có cấu trúc; language classifier có thể loại văn bản Việt pha Anh; length filter dễ loại ví dụ code ngắn. Đếm tỷ lệ giữ và bỏ theo source, language và document length. Lấy mẫu những records bị loại để biết filter đã thực hiện chính sách nào trên thực tế. [Dolma](https://aclanthology.org/2024.acl-long.840/) là ví dụ có công bố quy trình, giúp đọc các lựa chọn và phép đo, chứ không là recipe duy nhất.

## Dedup và leakage là hai câu hỏi liên quan

Exact dedup nhận biết documents giống từng byte sau bước normalization đã chọn. Near dedup so fingerprints hoặc n-gram overlap để nhận biết bản sao sửa nhẹ. Nó có thể gom cả template chung với nội dung khác, hoặc bỏ sót bản dịch và paraphrases. Trước khi chia train/dev/test trong corpus có version families, gom documents gần trùng hoặc cùng nguồn lineage thành nhóm rồi chia theo nhóm khi phù hợp câu hỏi. Chia row ngẫu nhiên trước dễ khiến bản gốc nằm ở train và bản sửa ở test.

Decontamination kiểm dữ liệu train có chứa benchmark questions, solutions hoặc variants hay không. Nó cần định nghĩa match rule và giữ một log có thể kiểm toán. Không tìm thấy match theo một n-gram rule chỉ cho biết quy tắc đó không tìm thấy match. Benchmark công bố sớm có thể xuất hiện ở nhiều nguồn mà corpus manifest thiếu. Một temporal split giảm một số đường leakage nhưng không tự xử lý reposts, mirrors hoặc version timestamps sai.

## Mix theo documents khác mix theo valid target tokens

Giả sử nguồn A và B có documents với 100 và 400 valid target tokens trung bình. Nếu mỗi lần chọn một document với xác suất 1/2 từ mỗi nguồn, phần target tokens của B tiến về 400/(100+400)=0,8 trong thiết lập mean dài hạn này. Muốn bằng 50% target tokens hai nguồn, với mean cố định, chọn A với probability 0,8 và B với probability 0,2. Với pack/drop và loss weights, đo lại distribution tại nơi optimizer thấy nó. Đếm docs, raw tokens, consumed tokens và tokens thực sự có loss thành các cột riêng.

Lặp dữ liệu nhỏ tạo thêm exposure nhưng không tăng số distinct documents. Báo epoch equivalents hoặc số lần lấy lại từng nguồn cùng với tổng budget. Nếu một experiment tăng weight cho nguồn code rồi dùng nhiều compute hơn, improvement chưa tách được do mix hay budget. Một so sánh dễ đọc giữ model, khác biệt pipeline và train-token budget rõ ràng rồi báo quality trên nhiều validation slices, kể cả slices không được upsample.

## Ranh giới document đổi context và target

Lấy documents [BOS,a,EOS] và [BOS,b,EOS]. Nếu muốn hai example riêng, targets hợp lệ là a, EOS ở document đầu và b, EOS ở document sau. Khi pack vào cùng tensor, mask loss tại transition EOS→BOS của document kia chỉ bỏ một target. Nếu attention vẫn cho b nhìn toàn bộ document a, objective cho b đã đổi. Để tái tạo hai forwards tách, cần isolation tương ứng, position convention phù hợp và cùng valid-target reduction. Ngược lại, stream pretraining có thể chủ động dùng EOS như delimiter rồi để attention vượt qua biên. Hãy đặt tên cho lựa chọn đó và giữ nhất quán khi eval.

Shuffling trong buffer hữu hạn không giống global random permutation. Nếu shards xếp theo nguồn hoặc làng ngôn ngữ, đầu training có thể thấy distribution khác cuối training. Để resume, ghi phiên bản corpus, shard order, RNG state hoặc cơ chế khôi phục, token position và checkpoint optimizer. Restart loader từ đầu có thể lặp dữ liệu đã dùng trong khi batch counters vẫn tiến. Data exposure là một phần của câu chuyện reproducibility.

## Artifact nhỏ để tự bắt lỗi trước khi mở rộng

Tạo hai nguồn giả, một bản mirror và một document quá dài. Ghi provenance, nhóm duplicate, split, tokenizer, boundary treatment, target counts và token shares trước/sau mask. Đối chiếu token shares của report với batch accounting. Với một token ở ranh giới, liệt kê chính xác history mà attention cho phép trước khi hỏi loss có đúng không. Lab chỉ kiểm một số phép tính về mix và target positions. Khi dùng corpus thật, kiểm license, tài liệu nhạy cảm và retention policy ngay trong manifest nguồn, vì các lựa chọn về dữ liệu cũng giới hạn cách sử dụng artifact.

# lm-likelihood-eval
## Đánh giá likelihood là chấm các targets đã biết

Bạn có hai checkpoint base LM và một corpus giữ riêng. Muốn so khả năng dự đoán văn bản, teacher-force các tokens thật và cộng negative log-probability của targets đã khai báo. Không cần generate, vote hay chấm đáp án. Generation evaluation hỏi hành vi của model cùng decoder trên task, còn teacher-forced evaluation hỏi xác suất của dữ liệu dưới một context protocol. Hai phép đo bổ sung cho nhau. [F8](lesson:g1-sampling) giải công thức cơ bản, [IT8](lesson:it-sequences) giải chain rule, và bài này theo đúng mẫu số và context khi corpus không vừa một forward.

Nếu có N targets và tổng NLL là S nats, mean NLL=S/N và perplexity=exp(S/N). Cho document A có 2 valid tokens và S=2, document B có 8 tokens và S=16. Corpus token mean là 18/10=1,8, PPL xấp xỉ 6,05. Mean theo document của hai mean NLLs là (1+2)/2=1,5. Average hai PPLs là (e+e²)/2, một quantity khác nữa. Khi cộng statistics từ microbatches hoặc workers, gửi S và N về cùng accumulator rồi mới chia và lấy exp.

## Context window là một phần của protocol

Đặt ví dụ sáu tokens ở positions 0–5, coi token đầu là context, dự đoán 1–5. Một input window chứa tối đa bốn tokens kể cả target trong tensor teacher forcing. Dùng window [0,1,2,3] để chấm targets {1,2,3}. Dùng window [2,3,4,5] để chấm targets {4,5}. Token 3 trong cửa sổ sau cung cấp context, còn loss của nó đã tính ở cửa sổ trước. Cần mask labels của phần overlap dùng làm context, sau đó kiểm target counts sau shift. Một target cần predecessor trong cùng window theo quy ước ví dụ này.

Nếu chấm bằng chunks rời [0,1,2,3] và [4,5] với quy ước không có BOS mới, chỉ targets {1,2,3,5} có predecessor. Target 4 mất. Nếu thêm BOS ở mỗi chunk, ta lấy lại vị trí nhưng score của 4 được điều kiện theo BOS, không theo 2 và 3. So sánh PPL cần cả cùng target coverage lẫn cùng context policy. Stride nhỏ có thể cung cấp nhiều context hơn, nhưng xác suất target thật của một model cụ thể không có định lý luôn tăng khi thêm context.

## Kiểm position, mask và cache bằng tay trước

Reset position IDs ở mỗi window và dùng absolute positions toàn document có thể cho khác biệt với một số kiến trúc. Ghi window size, stride, resets, cách dùng BOS/EOS, document isolation và padding side. Nếu dùng cache hoặc sliding window attention, cần hiểu vị trí và visible history thực tế. [KV1](lesson:kv-lifecycle) và [KV3](lesson:kv-validity) cung cấp kiểm tra invariance và cache validity. Chọn một document ngắn, in ra từng target cùng prefix hữu hiệu và log-prob, rồi kiểm tập target indices đã thấy có đúng một lần cho mỗi target hay không.

Có thể tính exact target log-prob từ log-softmax của logits eligible theo model gốc. Nếu thay temperature hoặc top-p trước khi chấm, bạn đã chuyển sang scoring distribution khác. Hãy giữ precision sufficient khi cộng NLL và xử lý valid count 0 rõ ràng. Infinity do target có probability 0 là kết quả của support contract; ép thành một số hữu hạn bằng epsilon làm đổi phép đo. Ở scoring API đã shift labels bên trong, không tự dịch lần nữa.

## So sánh tokenizer và chọn reporting unit

Per-token PPL khi hai tokenizers cắt cùng text khác nhau có denominator khác. Có thể báo bits/byte là S/(ln2×number of scored raw bytes) khi protocol đảm bảo cùng văn bản và vùng bytes, preprocessing có provenance và xử lý nhất quán phần boundary không biểu diễn byte. Đây là chi phí trên tokenization path đã chọn quy về đơn vị bytes. Nó không tự là negative log xác suất của decoded text marginal qua mọi token paths ánh xạ về text đó. [TK3](lesson:tk-unigram) dựng counterexample về một text có nhiều phân đoạn.

Ví dụ S=ln2×12 trên 6 bytes cho 2 bits/byte. Nếu một checkpoint xử lý cùng 6 bytes nhưng tokenizer tạo 3 targets và checkpoint khác tạo 6, cùng tổng S vẫn cho PPL theo token lần lượt 16 và 4. Sự đảo cảm giác “PPL thấp hơn” chỉ đến từ đơn vị. Tách statistics theo language, domain, length và boundary effects. Báo micro total theo token hoặc byte và báo macro theo slices nếu cần nhìn nhóm nhỏ. Chọn protocol bằng dev, giữ test cho lần đánh giá cuối.

## Một hồ sơ đánh giá nhỏ nhưng đầy đủ

Lưu checkpoint, corpus snapshot, documents scoring policy, tokenizer và normalization, logits distribution, effective windows, scored target indices, total NLL, token count và byte count đủ để người khác tính lại headline. Nếu báo uncertainty cho chênh lệch giữa hai checkpoints, dùng paired documents hoặc nhóm nguồn tương ứng với cách lấy mẫu thay vì xem mọi token trong cùng document độc lập. Nếu mục tiêu là chất lượng trợ lý, bổ sung task metrics dưới decoder và budget đã khai báo. Lab lần này dùng một sổ chấm finite có target coverage và phép cộng denominator, không chạy model.
