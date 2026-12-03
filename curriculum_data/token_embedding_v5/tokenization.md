# tk-text
## Bắt đầu từ đơn vị văn bản trước khi đếm tokens

[B2](lesson:b-token) đã nhắc bytes, Unicode và round-trip. Bài này xây một hợp đồng đầy đủ hơn: raw text đi qua normalization, pre-tokenization, segmentation, ID lookup và post-processing nào? Hai tokenizers có cùng vocabulary size nhưng khác một bước trong pipeline có thể tạo các input events khác nhau. Chỉ tên BPE hoặc SentencePiece chưa xác định toàn tokenizer.

Phân biệt UTF-8 byte, Unicode code point, UTF-16 code unit, extended grapheme cluster và token. Một code point có thể cần nhiều UTF-8 bytes; một ký tự người dùng nhìn thấy có thể chứa nhiều code points. Python len của string thường đếm code points, còn length của JavaScript string đếm UTF-16 code units; không dùng chúng như một grapheme segmenter hoặc token counter.

## Ví dụ tiếng Việt có cùng biểu diễn nhìn thấy

Chữ “ắ” dạng U+1EAF là một code point, ba UTF-8 bytes. Dạng decomposed a + U+0306 + U+0301 có ba code points và năm UTF-8 bytes. Chúng canonically equivalent và cùng một extended grapheme cluster theo rules liên quan, nhưng raw bytes khác nhau. Một byte-preserving tokenizer có thể trả IDs khác mà không sai; một normalizer NFC có thể đưa chúng về cùng dạng.

Byte boundaries của dạng decomposed nằm tại 0,1,3,5. Offset theo code points 0,1,2,3 không được dùng trực tiếp để slice UTF-8 buffer. Nếu một tokenizer trả offsets, phải đọc nó tham chiếu raw text hay normalized text, bytes hay code points. Khi normalization làm đổi độ dài, mapping offsets cũng cần được bảo toàn theo contract, không tự suy một-to-một.

## NFC không giống NFKC hoặc bỏ dấu

NFC/NFD xử lý canonical equivalence; NFKC/NFKD còn dùng compatibility equivalence. Ví dụ ký tự ① có thể thành 1 dưới NFKC, trong khi NFC giữ khác biệt ấy. Lowercasing, strip accents, collapse whitespace là operations khác, có thể mất thông tin mà một task cần. Normalization hữu ích khi mục tiêu muốn gộp biến thể, nhưng không phải một thao tác “làm sạch” luôn vô hại.

Nếu preprocessor N mất thông tin, thông thường decoder chỉ có thể phục hồi N(text), không phải raw text ban đầu. Ghi mục tiêu round-trip là bytes gốc hay normalized string. Không coi một failed byte-round-trip là bug nếu đã chủ động normalize; ngược lại không gọi pipeline lossless nếu âm thầm strip accents/whitespace. UAX15 định nghĩa forms; actual tokenizer có thể dùng tập rules hoặc phiên bản dữ liệu Unicode riêng.

## Pipeline tách nhiều trách nhiệm

Normalizer chuyển text; pre-tokenizer đặt boundaries mà subword model thường không vượt qua; BPE/WordPiece/Unigram chọn pieces bên trong; post-processor có thể thêm BOS/EOS/segment markers; decoder ghép lại. Ví dụ chia theo whitespace rồi bỏ whitespace khác với biểu diễn khoảng trắng bằng token/marker có thể khôi phục. SentencePiece là một hệ thống tokenizer, hỗ trợ các model/configs; không đồng nghĩa chỉ Unigram hoặc luôn cùng normalization.

Regex pre-tokenization có thể giữ chữ số, dấu câu, leading spaces hoặc các nhóm Unicode theo rules riêng. Một piece dài có trong vocabulary không nhất thiết được chọn nếu nó cắt ngang boundary bị cấm. [TK2](lesson:tk-bpe) sẽ phân biệt learned merge priority với longest-prefix matching. Khi so source, lưu cả model artifacts lẫn regex, normalizer, added-token policies và decoder, thay vì chỉ một file vocab.

## Byte coverage có conditions, không bảo đảm hiểu ngôn ngữ

Một byte-level scheme giữ đủ 256 byte values có thể biểu diễn UTF-8 bytes của valid text nếu preprocessing không loại chúng và encoder cho phép đi theo byte fallback phù hợp. Điều này giải quyết một loại unknown-symbol problem; không chứng minh mọi software chấp nhận arbitrary invalid UTF-8 buffers hoặc mọi model hiểu mọi ngôn ngữ. Byte coverage, token efficiency và task quality là ba properties khác nhau.

Một token có thể chứa một phần byte sequence của một Unicode character. Decode từng token riêng rồi nối strings có thể tạo replacement characters, trong khi ghép bytes rồi UTF-8 decode cả chuỗi mới đúng. Streaming text cần incremental decoder giữ incomplete bytes qua chunks. Cắt output theo token budget cũng có thể dừng giữa character bytes, nên stopping/decoding error policy cần khai báo.

## Special token là control event theo policy

Chuỗi trông như role marker trong user text không tự có cùng nghĩa với một registered special-token ID do renderer thêm. Một API có thể reject, encode thành ordinary text hoặc cho phép special token theo flags. Hành vi khác nhau cần được chọn rõ giữa dữ liệu người dùng và trusted control structure. [SF2](lesson:sft-data) đã có role spans/masks; ở đây lưu thêm added-token mapping và allowed/disallowed-special policy.

BOS/EOS/EOT/PAD có thể dùng IDs riêng hoặc reuse theo model. Cùng ID không có nghĩa cùng vai trò trong mọi position; validity/loss masks vẫn cần metadata. Decoder skip_special_tokens hoặc cleanup có thể làm mất thông tin, nên text hiển thị không phải luôn là raw decoded event để tính likelihood hay chấm exact-match. Giữ raw IDs và raw text khi cần truy vết.

## Token efficiency phải đo trên phân phối cụ thể

Tokens/byte, tokens/code point hoặc tokens/word cần denominator rõ. “Cùng ý nghĩa” giữa hai ngôn ngữ chưa tạo một độ dài chuẩn hóa duy nhất. Vocabulary/training mixture có thể làm một số scripts/tasks cần nhiều tokens hơn, rút ngắn lượng nội dung trong fixed token context; nhưng không phải mọi câu tiếng Việt đều dài token hơn mọi câu tiếng Anh. Đo matched task/domain slices và actual tokenizer revisions.

Vocabulary lớn hơn có thể giảm sequence length trong một recipe, nhưng thay normalizer/pre-tokenization hoặc algorithm không cho monotonic guarantee chung. Embedding/output cost và attention/sequence cost đổi theo hướng khác nhau. [EM1](lesson:em-lookup) nối vocabulary với Parameters/softmax; TK3 nối likelihood với byte units. Token count là cost/representation metric, không tự là metric hiểu biết.

## Artifact và phạm vi lab

Lab dùng standard library để minh họa code points, UTF-8 boundaries, NFC/NFD và incremental byte decoding. Nó không triển khai đầy đủ grapheme segmentation UAX29 hoặc tokenizer của model thật, và chưa được chạy trong đợt cập nhật. Artifact cần raw/normalized text policy, Unicode/runtime version, offsets/units, pre-tokenizer/model/decoder, special tokens và round-trip convention. Hãy giải thích mỗi phép biến đổi giữ hay mất thông tin nào trước khi train tokenizer.

# tk-bpe
## Training một vocabulary khác encoding một chuỗi mới

[B2](lesson:b-token) đã có ý tưởng BPE gộp cặp phổ biến. Bài này theo hai giai đoạn riêng: học merge rules trên corpus có weights, rồi áp merge priorities cố định khi encode. BPE không tính lại “cặp phổ biến nhất” trên mỗi câu inference, cũng không mặc định chọn longest piece trong vocabulary. Normalization và pre-token boundaries ở TK1 được giữ cố định trong các fixtures.

Một training representation đơn giản bắt đầu bằng atomic symbols và word frequencies. Đếm occurrences của adjacent symbol pairs, có nhân frequency của sequence. Chọn pair nhiều nhất theo tie rule, merge các occurrences không chồng lấp theo convention đã chọn, cập nhật counts, lặp tới stopping budget. BPE variants có choices riêng về end-of-word marker, base alphabet, byte mapping và constraints; tên chung chưa đủ tái lập.

## Tính hai training steps trên weighted corpus

Cho corpus “abab” frequency 2 và “abac” frequency 1, khởi đầu bằng characters. Pair ab có count 2·2+1=5; ba có 1·2+1=3; ac có 1. Chọn ab, corpus thành [ab,ab] frequency 2 và [ab,a,c] frequency 1. Lúc này pair (ab,ab) có count 2, còn (ab,a) và (a,c) mỗi loại 1. Merge tiếp (ab,ab) tạo piece abab.

Nếu chỉ đếm mỗi unique word một lần, step đầu ab có count 3 thay vì 5: bạn đã đổi corpus weighting. Với chuỗi “aaa”, adjacent pair aa có hai occurrences nhưng chỉ merge được một occurrence không chồng lấp trong một pass kiểu left-to-right. Count và replacement schedule cần rõ, đặc biệt khi ties/overlaps. Không gọi mọi implementation có cùng vocabulary size là cùng tokenizer.

## Encoding dùng rank đã học

Ở inference, một cách thực hiện byte BPE bắt đầu từ bytes rồi tìm adjacent merge có rank ưu tiên nhất còn áp dụng được; merge và lặp. Corpus counts đã được nén vào rank ordering, không được ước lượng lại theo query. Tiktoken educational source đã ghim dùng minimum rank của concatenated adjacent byte pieces và chọn leftmost khi equal-rank gặp theo vòng lặp đã đọc.

Một fixture hợp lệ có merge priorities (c,d) trước (a,b), rồi (ab,c). Vocabulary có các atoms a/b/c/d và pieces cd,ab,abc. Với input “abcd”, rank-based BPE merge cd trước, sau đó ab, được [ab,cd]. Greedy longest-prefix trên cùng set pieces lại chọn [abc,d]. Piece abc có thể học từ một training occurrence “abc” không bị d đi sau; việc nó tồn tại không buộc encoder dùng nó trong mọi context.

## WordPiece inference là một lựa chọn khác

Trong BERT WordPiece source đã ghim, inference dùng greedy longest-match-first trong mỗi pre-tokenized word, thêm continuation marker ## khi match suffix. Nếu không segment được một word theo vocabulary/rules hoặc word vượt length limit, branch trả [UNK] cho word đó. Đây là source scope cụ thể, không là claim mọi tokenizer gọi WordPiece đều có byte fallback hoặc cùng preprocessor.

Ví dụ vocabulary có un, ##aff, ##able thì word unaffable có thể được phân mảnh theo rules ấy. ## là một notation/model convention, không phải hai ký tự # bắt buộc xuất hiện ở raw text. Đừng port trained BPE vocab sang WordPiece decoder rồi kỳ vọng cùng IDs; train objective, continuation semantics và unknown handling đều có thể khác. Bài không suy thuật toán train WordPiece chỉ từ code inference.

## Pre-tokenization và versioning còn quyết định kết quả

Nếu regex tách “ab” và “cd” thành hai chunks, model không merge xuyên hai chunks dù concat bytes có trong merge table. Case, leading space hoặc number splitting cũng có thể đổi chunk boundaries. Vì vậy BPE có tính context-sensitive ở mức segmentation của một string mà không cần nhìn semantic context như Transformer. Cùng visible substring ở đầu câu/sau space chưa chắc có cùng token IDs.

Một token ID thường là một index có liên hệ artifact/rank theo implementation, không là số biểu thị mức tương tự ngữ nghĩa. Hai tokenizers cùng V nhưng reorder IDs cần reorder model embeddings/output tương ứng nếu muốn so distributions. Merge rules thay đổi còn làm boundaries đổi, không chỉ một permutation. [EM1](lesson:em-lookup) nêu invariance có điều kiện của ID permutation và limits khi thêm vocab.

## Vocabulary fitting không phải LM training

BPE counts tối ưu một heuristic compression/segmentation procedure; nó không trực tiếp tối ưu downstream reasoning hoặc softmax perplexity của LM đang dùng. Các corpus domains/languages, duplicates và normalization ảnh hưởng pieces được ưu tiên. Sampling tokenizer-training text từ validation/final benchmark cũng làm evaluation protocol thiếu độc lập nếu mục tiêu là đánh giá learned preprocessing chưa thấy data.

Thêm nhiều merges thường gộp symbols theo recipe giữ nguyên, nhưng quality/cost tổng còn có embedding/output matrices, rare-piece learning và downstream tasks. BPE-dropout hoặc stochastic variants là algorithms/augmentations khác với deterministic rank encoding ở bài này; không gán chúng cho mọi BPE API. TK3 cho một probabilistic segmentation model khác và phân biệt sampling tokenizer với sampling LM output.

## Artifact và giới hạn thực hành

Lab triển khai weighted pair counts, một merge pass và rank-based encoding trên tiny symbolic strings, kèm longest-prefix counterexample. Nó không phải production tiktoken/BERT tokenizer, không dùng regex engine hoặc special-token registry thực, và chưa chạy trong đợt này. Artifact cần corpus weighting, alphabet, pre-boundaries, counts/ties/overlap convention, merge order/vocabulary/ID map và encode/decode policy. Hãy dự đoán “abcd” bằng từng thuật toán trước khi đọc source.

# tk-unigram
## Một văn bản có thể có nhiều segmentations

BPE ở TK2 đưa ra một deterministic merge procedure trong setting đã chọn. Unigram subword model gán weights cho pieces rồi so các cách phân mảnh cùng string. Nó giúp học rõ ba operations khác nhau: chọn segmentation tốt nhất, cộng evidence của mọi segmentations và sampling segmentation cho data augmentation. Chúng còn khác với probabilities mà LM sau đó gán cho generated token sequences.

Cho vocabulary pieces v với q(v)>0 và tổng q(v)=1. Với segmentation z=(z1,…,zm) ghép thành text x, đặt weight w(z)=Πi q(zi). Trong bài, Z(x)=Σz∈S(x) w(z) là segmentation evidence cho fixed x; posterior trên segmentations là w(z)/Z(x). Không coi q hay evidence này là complete-response LM có EOS/length model đã được xác định trên mọi strings.

## Viterbi dùng max, evidence dùng sum

Cho pieces a,b,ab có probabilities lần lượt 0,45;0,45;0,10. Text “ab” có hai segmentations: [ab] weight 0,10 và [a,b] weight 0,2025. Viterbi chọn [a,b], dù [ab] có ít tokens hơn. Evidence Z=0,3025; posterior của [a,b] là 81/121≈0,6694. Longest-prefix matching không tự giải bài toán này, vì objective dựa trên products của piece probabilities.

Có thể dùng dynamic programming trên character/byte boundary lattice đã định. F0=1; Fj=Σv kết thúc tại j F_(j−len(v))q(v). Best-path recurrence thay sum bằng max, đồng thời lưu backpointer để khôi phục pieces. Với string dài, dùng log-space/log-sum-exp để tránh underflow. Boundaries phải theo units của model: len bytes không được thay tùy tiện bằng len code points.

$$F_j=\sum_{v:\,x_{j-|v|:j}=v}F_{j-|v|}q(v),\qquad F_0=1$$

Paper Kudo dùng unigram model, EM cho piece probabilities khi vocabulary cho trước và một procedure để chọn vocabulary. Lab chỉ minh họa inference trên fixed q, không là toàn bộ SentencePiece trainer. SentencePiece còn là framework với BPE/Unigram/configs/normalization riêng; đừng suy mọi SentencePiece artifact cho cùng segmentations hoặc byte-level coverage.

Posterior còn cho expected piece counts của E-step. Trong fixture “ab”, count kỳ vọng của a và b mỗi loại là 81/121, còn ab là 40/121; tổng số pieces kỳ vọng là 202/121≈1,6694. Một observed string đóng fractional counts cho các giải thích ẩn, không bị buộc thành một segmentation cứng trước khi estimate q. Đây là cùng ý tưởng responsibilities ở CL2, nhưng latent variable là đường đi trong segmentation lattice. Khi thực sự train vocabulary, pruning/coverage constraints và nhiều strings còn tham gia; không coi một ví dụ E-step là full tokenizer trainer.

## Segmentation sampling là augmentation có mục tiêu riêng

Có thể sample z từ posterior hoặc một phân phối đã làm sắc/phẳng rồi train model trên các tokenizations khác nhau. Kudo gọi hướng này là subword regularization và đánh giá trong NMT settings cụ thể. Nó thay data distribution mà model thấy; không mặc định inference cũng phải random hoặc đảm bảo mọi task robust hơn. Lưu tokenizer version, sampling rule/temperature và seed/state nếu cần tái lập.

Sampling một segmentation cho fixed text khác sampling một response từ LM. Expected negative log-prob trên segmentations cũng không bằng negative log của summed probability nói chung, vì log nonlinear. Không gọi một one-sample augmentation loss là exact marginal text likelihood mà chưa suy estimator/objective. Điều này tương tự việc phân biệt expectation/loss/gradient trong các bài RL trước.

## Token-sequence likelihood khác decoded-text likelihood

Gọi E(x) là canonical encoding và D(z) là decoder. Nếu D(E(x))=x và một generative model gán probabilities cho complete token sequences, bao gồm termination theo contract, decoded-text probability là tổng Pθ(z) trên mọi z decode thành x. Một canonical path chỉ là một phần của event đó. Nếu decoder/normalizer mất thông tin, event cần được định nghĩa theo text đã biến đổi thay vì raw input.

Trong công thức dưới đây, E(x) đã gồm termination nếu model yêu cầu; D xử lý các control markers theo cùng contract. Không cộng một prefix event chưa kết thúc với một complete-path event như hai kết quả rời nhau.

$$P_\theta(D(Z)=x)=\sum_{z:\,D(z)=x}P_\theta(z)\ \ge\ P_\theta(E(x))$$

Ví dụ một encoder khác chọn canonical [ab,EOS], có model probability 0,3; path [a,b,EOS] có probability 0,2 và cùng decoded text. Khi chỉ hai paths ấy decode thành x, Ptext=0,5. Canonical NLL là −ln0,3≈1,2040, marginal text NLL là −ln0,5≈0,6931. Đây là distribution toy có các paths khác mang mass còn lại, không là assertion mọi tokenizer/model có cùng mass gap.

Không cần enumerate mọi paths để dùng standard token NLL làm training/eval metric; cần gọi metric đúng và giữ canonical encoding protocol. Nếu thay tokenizer, path space và selected-path event đổi. B2/F8 đã nêu per-token perplexity khác đơn vị; chia về bytes hỗ trợ một convention so sánh nhưng không tự marginalize mọi equivalent token sequences hoặc sửa data/context mismatch.

## Bits/byte và đánh giá segmentation

Với cùng raw/normalized text policy, complete-event/special-token accounting, context windows và canonical path scoring, có thể báo BPB=NLL_nats/(N_bytes·ln2). Ví dụ 10 nats trên 20 UTF-8 bytes cho khoảng 0,72135 bits/byte. NLL/token thấp hơn có thể chỉ vì tokenizer chia khác; token fertility thấp hơn có thể chỉ vì vocab lớn hơn. Báo cả cost và task/generalization metrics nếu chọn tokenizer cho model.

Byte metrics không tự so được hai datasets khác hoặc một route tính conditional prefix loss với route tính whole document. Trong multilingual/code, normalization, whitespace, Unicode và special IDs càng quan trọng; một tokenizer làm mất distinctions có thể “nén” tốt nhưng đổi task. Giữ benchmark text độc lập với việc tune vocabulary/normalizer nếu muốn đo generalization của preprocessing.

## Artifact và phạm vi lab

Lab tính evidence/Viterbi bằng DP, posterior hai paths, một canonical-versus-text likelihood fixture và BPB. Nó không train SentencePiece hoặc gọi model, và chưa chạy. Artifact cần vocabulary/q, lattice units/boundaries, best/sum/sample operation, decoder equivalence classes, termination và score units. Hãy giải thích vì sao “ít tokens nhất”, “Viterbi segmentation” và “text có probability lớn nhất” là ba câu hỏi khác nhau.
