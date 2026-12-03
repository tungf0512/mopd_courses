# sd-transforms
## Phân biệt sửa xác suất với chọn một sample
Tạo distribution và lấy sample là hai bước khác nhau. Softmax biến logits thành probabilities; temperature, top-k, top-p và các rules khác xác định distribution triển khai q. CDF hoặc Gumbel-max mới chọn một index từ q. Nếu chỉ ghi tên sampler mà không ghi các transformations trước nó, chưa đủ mô tả cách sinh một response. [SD2](lesson:sd-categorical) đã tách phần chọn index.

Với finite logits z và temperature τ>0, q_i(τ)=exp(z_i/τ)/Σexp(z_j/τ). Trừ cùng một hằng khỏi logits không đổi distribution; nhân logits với một số dương tương đương đổi temperature tương ứng. Khi code đã dùng −∞ để mask, những vị trí ấy vẫn không thuộc support. NaN hoặc +∞ không nên được coi như finite logits rồi áp ổn định softmax một cách máy móc.

## Temperature điều khiển entropy, không chấm điểm sáng tạo
Với logits và support hữu hạn giữ cố định, tăng τ làm entropy không giảm: dH/dτ=Var_q(z)/τ³. Có thể suy từ H=log Z−E_q[z]/τ, dùng đạo hàm của log partition function. Kết quả này nói về entropy categorical tại một prefix cố định. Prefix sau khi sample có thể đổi; vì thế chưa có theorem rằng entropy toàn response, chất lượng hoặc độ sáng tạo thực tế phải tăng theo mọi protocol.

Khi τ→0 dương và có một unique maximum, distribution tập trung ở token ấy. Nếu có nhiều logits cùng maximum, giới hạn chia đều trên tập maxima, còn greedy implementation có thể dùng tie-breaking để chọn một token cố định. Không đặt τ=0 vào phép chia logits. Khi τ→∞, distribution tiến tới uniform trên finite eligible support, không khôi phục các tokens đã bị hard mask.

## Top-k: cardinality và ties thuộc contract
Top-k giữ các tokens có scores cao nhất rồi normalize lại. Với fixed positive temperature và không có transformation khác xen vào, ranking logits không đổi nên tập top-k cũng không đổi. Nếu có ties tại biên, một recipe chọn đúng k IDs bằng tie order; recipe threshold theo score có thể giữ hơn k. Cả hai cần được gọi tên rõ. k lớn hơn vocabulary hoặc k=0 còn tùy API định nghĩa, không phải cùng một quy tắc toán mặc định.

Sau truncation trên tập S có mass Z_S, q_i=p_i/Z_S nếu i∈S và bằng0 ngoài S. Ví dụ p=(0,6;0,3;0,1), top-2 giữ hai tokens đầu, q=(2/3;1/3;0). Probability của token đầu tăng từ0,6 thành2/3 dù logit model chưa được học lại. Đây là distribution mới do decoder tạo ra, không phải model bỗng tin token đầu hơn.

## Top-p: giữ cả token vượt ngưỡng
Sắp probabilities giảm dần và giữ prefix nhỏ nhất có cumulative mass ít nhất ρ, với0<ρ≤1 trong recipe này. Token làm cumulative mass vượt ngưỡng vẫn được giữ. Với(0,6;0,3;0,1) vàρ=0,65, phải giữ cả hai token đầu vì0,6 chưa đủ; mass giữ lại là0,9 rồi normalize thành(2/3;1/3;0). Không phải giữ mọi token có probability riêng lẻ lớn hơn0,65.

Nucleus size phụ thuộc hình dạng distribution tại prefix. Đây là cơ chế adaptive support, không chứng minh universal quality dominance so với top-k. Paper nucleus sampling đánh giá các settings cụ thể về open-ended generation. Với ties hoặc minimum-tokens-to-keep, implementation có thể có chi tiết biên khác; phải ghi rule nếu cần tái tạo chính xác output policy.

## Order của transforms có thể đổi cả support
Tiếp tục p=(0,6;0,3;0,1). Top-2 trước tạo(2/3;1/3;0); sau đó top-p vớiρ=0,65 chỉ giữ token đầu vì2/3 đã đủ. Nếu top-p trước trên p gốc, giữ hai tokens; top-2 sau vẫn giữ cả hai. Hai pipelines cho distributions(1;0;0) và(2/3;1/3;0). Cùng k vàρ không đủ nói hai engine dùng cùng policy.

Temperature trước nucleus cũng có thể đổi nucleus size. Chẳng hạn p=(0,8;0,15;0,05),ρ=0,75 giữ riêng token đầu. Temperature2 tương đương lấy căn p rồi normalize; probability đầu còn khoảng0,594, nên cần ít nhất token thứ hai để đạt ngưỡng. Truncate singleton trước rồi mới đổi temperature không thể lấy lại tokens đã bị xóa. Hard constraints, penalties và minimum-token rules có thể làm order quan trọng hơn nữa.

## Min-p và locally typical sampling không phải top-p khác tên
Min-p trong một recipe thường giữ p_i≥a p_max, với0≤a≤1, rồi normalize. Đây là relative threshold theo modal probability, không là cumulative mass. Với(0,6;0,3;0,1),a=0,3 cho threshold0,18 và giữ hai tokens đầu. Tập này có thể khác nucleus ở một distribution khác; không suy một phương pháp tốt nhất từ một toy.

Locally typical sampling xét surprisal−log p_i gần conditional entropy H(p), thay vì chỉ xếp theo p_i. Nó sắp theo |−log p_i−H| rồi giữ đủ mass theo rule đã chọn. Vì metric ranking khác, token có probability cao nhất có thể bị loại trong một số distributions. Typical không có nghĩa factual hoặc hợp chuẩn ngữ pháp; thông tin lượng và correctness là những tiêu chí riêng.

## Một pipeline cần đầu vào hợp lệ và output policy rõ
Hãy viết thứ tự transformation thành một artifact: history được dùng, hard allowed set, score penalties, temperature, truncation, normalization rồi sampler. Đây là một pipeline được khai báo cho bài học, không áp đặt order ấy cho mọi library. Nếu support rỗng, cần error hoặc fallback được chỉ định, không tự mở mask và đổi task âm thầm.

Lab dùng các distributions nhỏ và tie order cố định để tính top-k/top-p/min-p cùng phản ví dụ order; không gọi generation API hoặc chạy đánh giá chất lượng. Reference chưa được thực thi trong đợt cập nhật này. Sau bài, hãy tự giải thích tại sao token log-prob dưới base softmax khác log-prob sau top-k, rồi chuyển sang [SD5](lesson:sd-constraints) để xét penalties và constraints có state.

# sd-search
## Tìm một chuỗi tốt khác lấy mẫu từ một phân phối
Greedy chọn token có conditional probability cao nhất ở mỗi prefix. Ancestral sampling chọn ngẫu nhiên theo q ở từng bước. Beam search giữ nhiều partial hypotheses để xấp xỉ việc tìm chuỗi có score cao. Ba thuật toán trả những loại quyết định khác nhau. Không thể coi beam width B như B independent samples, hoặc coi beam rank là probability một đáp án đúng.

Muốn định nghĩa sequence MAP, cần nêu không gian outcomes: có EOS không, cap bao nhiêu, constraint gì, và score là tổng log-prob hay một score đã chỉnh độ dài. Với conditional sequence probability, tổng log bao gồm các sampled content tokens và termination token theo protocol. [SD1](lesson:sd-sequences) giải vì sao prefix chưa kết thúc không cùng event với completed response.

## Greedy có thể bỏ lỡ chuỗi xác suất cao nhất
Xét cây sinh hai bước, sau đó EOS bắt buộc với probability1. Bước đầu P(A)=0,6,P(B)=0,4. Sau A, hai token a,b có probabilities0,51 và0,49; sau B, c,d có probabilities0,99 và0,01. Bốn completed paths có mass Aa0,306;Ab0,294;Bc0,396;Bd0,004. Greedy chọn A rồi a, nhưng sequence MAP là Bc.

Lý do là conditional argmax đầu tiên không nhìn giá trị của phần tiếp theo. Chain rule là tích các probabilities; không có quy tắc nói nhân các local maxima dọc greedy path phải thắng mọi path khác. Beam width2 giữ A và B ở bước đầu, rồi có thể tìm Bc trong toy này. Nó không chứng minh beam2 luôn giải đúng mọi cây sâu hơn.

## Beam expansion và pruning làm mất những gì?
Ở mỗi bước, với B active prefixes và vocabulary V, có thể xét B×V extensions, tính score cộng log conditional, rồi giữ B hypotheses theo recipe. Các prefixes đã prune thường không được quay lại. Một prefix tạm có score thấp có thể là khởi đầu của best completed sequence, nên finite beam là approximation. Tăng B không tự bảo đảm task quality tăng, và với các search/stopping recipes khác nhau cũng không nên suy một monotonic theorem tùy tiện.

Completed hypotheses cần được quản lý riêng hoặc theo một policy rõ. Nếu để EOS hypothesis tiếp tục sinh như một active prefix bình thường, ta đã đổi meaning của completion. Nếu chỉ giữ B active nhưng không giữ đủ finished candidates, có thể bỏ đầu ra đáng ra thắng. Beam implementations còn có candidate expansion, EOS handling và tie rules khác nhau; tên beam search chưa mô tả đầy đủ thuật toán.

## Khi nào có thể dừng an toàn theo raw log-prob?
Mỗi log conditional probability không dương. Vì vậy raw cumulative log-prob của một prefix là upper bound cho mọi completion kéo dài nó, nếu phần tiếp theo chỉ cộng log-probs hợp lệ và không thêm reward dương. Nếu completed candidate tốt nhất đã có score ít nhất bằng mọi active-prefix upper bounds, không completion nào của các active prefixes ấy có thể thắng nó.

Đây là stopping argument trong phần search space vẫn còn sống, không khôi phục prefixes đã prune. Nó cũng chưa áp dụng trực tiếp khi dùng length normalization, bonuses hoặc external reward: những scores ấy có thể tăng sau extension. Muốn dừng theo objective khác, cần bound phù hợp với objective, không lấy lại bound của raw probability rồi đổi tên.

## Length normalization thay objective
Các completed strings có độ dài khác nhau thường nhận raw probabilities khác; tổng log-prob cộng thêm các số không dương. Tuy nhiên, chính EOS probability và các conditional distributions quyết định actual preference, nên không thể nói mọi shorter string luôn thắng mọi longer string. Model và search objective có thể tạo length bias; nhiều systems dùng score normalization hoặc length reward để điều chỉnh.

Ví dụ candidate ngắn có log-prob−2 và length1; candidate dài có log-prob−3 và length3. Raw score chọn ngắn vì−2>−3. Nếu dùng mean log-prob theo length, scores là−2 và−1 nên chọn dài. Đó là một decision rule khác, không còn tối ưu raw sequence likelihood. Length được đếm gồm EOS hay không và công thức kiểu length^α hay GNMT normalization phải được công bố.

## Search score không phải task utility
Một translation có thể có nhiều diễn đạt hợp lệ; một lời giải toán có thể có nhiều reasoning paths dẫn đến cùng đáp án. Chuỗi token nhiều mass nhất không nhất thiết đại diện đáp án có tổng mass lớn nhất, càng chưa chắc có utility cao nhất cho người dùng. Kết quả về text degeneration hoặc beam-search length bias là động cơ đánh giá objective và decision rule, không là kết luận beam luôn sai hoặc sampling luôn tốt.

Beam search cũng không tự biến thành diverse search chỉ vì tăng width: nhiều hypotheses có thể chung phần lớn prefix. Nếu muốn diversity penalty hoặc constrained beam, phải ghi thành objective/algorithm riêng. [SD6](lesson:sd-decisions) phân biệt sequence mode, answer aggregation, best-of-N và expected utility để chọn đúng câu hỏi cần giải.

## Theo beam state như một trajectory
Mỗi hypothesis có tokens, score, finished flag và cache/constraint state. Khi chọn new parents[2,0,2], mọi state liên quan phải đi theo cùng parent mapping. Hai children cùng parent có thể share immutable prefix, nhưng mutations mới phải tách đúng như [KV2](lesson:kv-layout). Chỉ reorder logits sẽ khiến history và cache không khớp.

Lab liệt kê chính xác cây bốn paths bằng số hữu tỉ rồi so greedy với beam hữu hạn và length-score fixture. Nó không gọi model, benchmark hoặc chứng nhận một library beam scorer. Lab chưa được chạy trong cập nhật này. Hãy tự nêu assumptions của stopping bound và dựng một normalized score làm bound raw không còn đủ; việc giải thích được hai điểm ấy có giá trị hơn chỉ ghi nhớ beam width là một hyperparameter.

# sd-constraints
## Soft preference khác hard validity
Penalty sửa mức ưu tiên nhưng thường vẫn để token có probability dương. Hard mask loại hẳn token khỏi allowed set. Ví dụ repetition penalty có thể hạ score của A mà vẫn cho chọn A; no-repeat-ngram rule có thể cấm một continuation cụ thể. Grammar constraint lại xác định continuation nào còn thuộc một ngôn ngữ hình thức. Chúng là các quyết định về output policy, không tự thay kiến thức trong model weights.

Với allowed set A(h) không rỗng tại prefix h, local masked policy là q(i|h)=π(i|h)/Z_A(h) cho i∈A(h), trong đó Z_A=Σ_{j∈A}π(j|h). Ngoài tập ấy, q=0. Việc normalize lại thay probabilities của mọi token còn giữ, dù logits gốc không đổi. Log-prob của action phải theo distribution sau mask nếu đang mô tả behavior policy ấy.

## Repetition penalties có nhiều công thức
Một additive presence penalty có thể dùng z'_i=z_i−λ1[count_i>0]; frequency penalty dùng z'_i=z_i−λ count_i. Với cùng λ, token đã xuất hiện một lần và năm lần chịu mức phạt bằng nhau ở rule đầu nhưng khác nhau ở rule sau. Counts có thể tính cả prompt hoặc chỉ response. Tokenization và special-token policy quyết định một từ được đếm qua những IDs nào.

Một sign-aware multiplicative recipe phổ biến dùng hệ số r>1: token đã thấy có score không âm thì chia r, score âm thì nhân r. Với logits2 và−2,r=2, chúng thành1 và−4. Chia mọi logits cho r sẽ làm−2 thành−1, vô tình tăng score của token âm. Recipe sign-aware không invariant với việc cộng một hằng vào logits trước penalty, nên không chỉ tương đương trừ cùng một log-prior cố định.

Đây là công thức cần đọc trong implementation cụ thể, không mặc định mọi API tên repetition_penalty dùng giống nhau. Tài liệu Transformers được dẫn còn phân biệt token xuất hiện ít nhất một lần với số lần xuất hiện và prompt inclusion. Không nên thêm những penalties này để sửa một evaluation rồi báo như model được học tốt hơn mà không ghi config mới.

## No-repeat n-gram và finite-state constraints
Với history tokens A,B,A và rule cấm lặp bigram, chọn B tiếp theo sẽ tạo lại bigram A,B nên bị cấm; chọn A tạo A,A chưa từng có nên có thể vẫn hợp lệ. Token đã xuất hiện chưa chắc bị cấm. N-gram rule theo token IDs cũng không hoàn toàn đồng nhất với lặp từ hoặc lặp ý nghĩa trong text.

Một grammar decoder có thể giữ state của automaton hoặc parser. Mỗi token ID được decode thành một đoạn bytes/text; chỉ cho phép token nếu đoạn đó có thể đưa parser qua các bước hợp lệ. Một token có thể chứa nhiều ký tự, khoảng trắng hoặc dấu phân cách, nên kiểm từng character đầu tiên chưa đủ. Với UTF-8 hoặc partial byte sequences, phải theo representation và incremental parsing contract thay vì giả định token luôn là một từ hoàn chỉnh.

## Cú pháp đúng chưa là nội dung đúng
Constraint JSON có thể bảo đảm một chuỗi thuộc grammar JSON được hỗ trợ khi hoàn tất hợp lệ, nhưng không bảo đảm trường age khớp người thật. Schema constraints cũng chưa chứng minh factual correctness hoặc an toàn semantic của code. Cần tách syntactic validity, schema conformance và task correctness trong evaluation. Hard constraints có thể hữu ích mà vẫn cần verifier và task metric riêng.

Minimum length, banned tokens, grammar và top-p có thể xung đột. Nếu chỉ còn EOS hợp lệ nhưng EOS bị minimum-length mask, allowed set rỗng. Tự mở mask để luôn sinh được sẽ thay validity contract. Có thể fail rõ ràng, backtrack hoặc dùng một recovery policy được ghi lại; không có fallback mặc định luôn đúng cho mọi task. Budget hữu hạn cũng có thể hết trước khi grammar đi đến accepting state.

## Local masking không luôn sample từ global conditional distribution
Gọi E là sự kiện toàn chuỗi cuối cùng hợp lệ. Phân phối π(i|h,E) tỉ lệ π(i|h)×P(E|h,i). Local mask chỉ biết một token còn có continuation hợp lệ hay không; nó thường bỏ qua xác suất hoàn tất hợp lệ của từng nhánh. Vì vậy giữ các prefixes khả thi và normalize local chưa đủ tạo đúng π trên completed strings điều kiện hóa theo E.

Ví dụ bước đầu A,B đều có probability0,5. Sau A, xác suất tạo một valid completion là0,9; sau B chỉ0,1. Global conditional trên valid outcomes chọn nhánh A với probability0,45/(0,45+0,05)=0,9. Local feasibility mask vẫn cho A/B bằng0,5 rồi ép nhánh sau hợp lệ. Cả hai cách có thể chỉ trả strings hợp lệ trong toy nhưng cho distributions khác nhau. Đây là phép suy probability, không phải tuyên bố grammar masking vô ích.

## Constraint state đi cùng cache và output record
Khi branch, reorder hoặc rollback, phải cập nhật counts, n-gram tables, parser state, positions và K/V theo cùng history. Nếu speculative verify tạm thêm draft tokens rồi reject, để nguyên repetition counts có thể phạt các tokens chưa từng được commit. Khôi phục mỗi cache length mà quên constraint state cũng làm behavior policy đổi. [KV3](lesson:kv-validity) giải giới hạn rollback khi state đã bị overwrite.

Lab dùng một automaton toy, bigram table và finite branch probabilities để trình bày những khác biệt này. Nó không chạy production grammar engine hoặc chứng minh toàn bộ JSON/schema support của một library; reference chưa được thực thi trong cập nhật này. Sau bài, hãy tự nêu allowed set, normalization, dead-end policy và state cần khôi phục trước khi dùng constrained samples trong RL hoặc báo task accuracy.
