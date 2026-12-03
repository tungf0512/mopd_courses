# sd-sequences
## Model cho scores, decoder tạo ra phân phối triển khai
Tại mỗi prefix h, model trả logits z_i cho các token trong vocabulary. Base policy π(i|h)=softmax(z)_i là một phân phối có điều kiện. Decoder có thể sửa logits, cắt support, chọn token xác suất cao nhất hoặc lấy mẫu. Gọi q(i|h) là phân phối thực sự dùng để chọn token sau các bước ấy. π và q trùng nhau khi lấy mẫu trực tiếp từ base softmax; chúng thường khác khi dùng temperature, penalties hoặc truncation.

Phân biệt này giúp trả lời ba câu hỏi khác nhau: model đánh giá một chuỗi thế nào, hệ thống thực sự sinh chuỗi ấy với xác suất bao nhiêu, và tiêu chí nào dùng để chọn đầu ra cuối cùng. Một beam score không tự là sampling probability. Một reward score cũng không tự là log-likelihood. [SF1](lesson:sft-objective) giải conditional likelihood khi học; nhánh này theo phân phối khi sinh.

## Chain rule trên một chuỗi đã kết thúc
Với prompt x và response tokens y1..yT, trong đó yT là EOS, xác suất response hoàn chỉnh dưới q là tích các q(y_t|x,y_<t), bao gồm bước EOS. Log-probability là tổng log các xác suất ấy. Không nhân thêm xác suất prompt nếu đang xét response có điều kiện trên prompt đã cho. Token prompt có thể ảnh hưởng logits nhưng không vì thế trở thành sampled response actions.

$$q(y_{1:T}\mid x)=\prod_{t=1}^{T}q(y_t\mid x,y_{<t}),\qquad \log q(y_{1:T}\mid x)=\sum_{t=1}^{T}\log q(y_t\mid x,y_{<t})$$

Ví dụ vocabulary gồm A và EOS. Ở đầu response, q(A)=0,6 và q(EOS)=0,4; sau mỗi A cũng dùng cùng phân phối. Response rỗng có xác suất0,4; response một A rồi EOS có xác suất0,6×0,4=0,24; hai A rồi EOS có xác suất0,144. Tổng xác suất trên mọi response hữu hạn là tổng hình học0,4Σ0,6^n=1. Đây là toy với xác suất dừng cố định, không phải mô hình ngôn ngữ thực.

## Prefix event khác completed-sequence event
Sự kiện response bắt đầu bằng A có xác suất0,6. Sự kiện response gồm đúng một A rồi kết thúc có xác suất0,24. Cùng phần text hiển thị A có thể che hai ý nghĩa: một chuỗi đã EOS hoặc một prefix bị cắt do giới hạn. Khi ghi likelihood, cần giữ cả termination reason và sampled IDs, thay vì chỉ lưu text đã bỏ special tokens.

Decoder có thể dừng do EOS, end-of-turn token, stop string, giới hạn số token, timeout hoặc rule bên ngoài. Các cơ chế ấy không đồng nhất. EOS được model chọn là một action có xác suất; timeout không phải token có xác suất bằng một. Cắt text ở stop string cũng có thể ẩn bớt tokens đã được lấy mẫu. Đừng tái token hóa text đã cắt rồi mặc định nó tái tạo đúng trajectory ban đầu.

## Length cap tạo một đầu ra bị kiểm duyệt
Trong toy trên, đặt cap hai token mới và tính cả EOS nếu được chọn. Ba outcomes của thuật toán là EOS với mass0,4; A,EOS với mass0,24; A,A và cap với mass0,36. Tổng bằng1. Outcome cuối không có nghĩa model đã gán xác suất0,36 cho completed response A,A,EOS. Nó nói sau hai lần chọn vẫn chưa có EOS và hệ thống buộc dừng.

Nếu chỉ giữ samples kết thúc tự nhiên trước cap, rồi normalize lại để đánh giá, ta đã điều kiện hóa trên một sự kiện chọn lọc. Với cap hai, tổng mass kết thúc bằng0,64; trong nhóm đó, response rỗng có tỷ trọng0,4/0,64=0,625. Con số ấy khác base probability0,4. Vì vậy so sánh chất lượng trên các samples không bị truncation có thể thay đổi population được đánh giá.

## Một local softmax hợp lệ chưa bảo đảm dừng hữu hạn
Ở mỗi prefix, tổng q trên vocabulary bằng một không đủ chứng minh EOS sẽ xuất hiện với xác suất một. Một decoder có thể mask EOS ở mọi bước hoặc có chính sách tiếp tục mãi trên một tập histories. Có thể định nghĩa probability mass trên các chuỗi vô hạn; muốn nói phân phối trên completed finite responses chuẩn hóa thành một cần điều kiện dừng phù hợp. Length cap là một cách làm thuật toán luôn trả kết quả hữu hạn, nhưng thay output protocol.

Minimum length thường chặn EOS trong vài bước đầu; maximum length có thể dừng mà không sample EOS hoặc có rule ép token cuối. Hai giao thức cho log-probs khác nhau. Hãy ghi count bao gồm prompt, special tokens và EOS hay chỉ new content tokens. Trong code generation, bị cắt giữa một expression còn khác với kết thúc một chương trình hợp lệ; reason kết thúc nên đi cùng metric.

## Đường đi token khác nội dung được render
Một chuỗi token là đơn vị mà decoder lấy mẫu. Detokenizer, template và postprocessor ánh xạ trajectory ấy sang text hoặc messages. Nhiều trajectories có thể cùng ánh xạ tới một output event, nhất là khi xóa markers hoặc cắt text; xác suất event bằng tổng mass các trajectories tương ứng. Likelihood của một canonical tokenization vì thế chưa luôn bằng xác suất của toàn bộ text event. [TK3](lesson:tk-unigram) giải kỹ sự phân biệt này.

Lab dùng cây hai token với số hữu tỉ để liệt kê completed và capped outcomes, không gọi tokenizer hoặc model. Các con số là phép suy hữu hạn được cung cấp để tính tay trước; lab chưa được chạy trong cập nhật này. Hãy thử giải thích vì sao thêm EOS vào một log-prob sum có thể đúng cho một trajectory nhưng sai cho một trajectory khác bị cắt. [SD2](lesson:sd-categorical) đi vào một lần chọn token; [SD8](lesson:sd-protocol) nối toàn bộ trajectory với logging và đánh giá.

# sd-categorical
## Categorical là chọn một index theo trọng số
Một bước sampling có N outcomes rời rạc. Với weights w_i không âm, hữu hạn và có tổng dương, phân phối categorical là p_i=w_i/Σw. Không cần coi từng weight là probability đã normalize ngay từ đầu. Tuy nhiên, âm, NaN, vô hạn hoặc tổng bằng zero đòi hỏi chính sách xử lý rõ; bỏ qua chúng rồi gọi sampler có thể che lỗi logits hoặc all-masked support.

Một sample categorical là một token index. Multinomial distribution theo nghĩa xác suất học thường mô tả vector counts sau nhiều lần thử categorical độc lập. Tên hàm như torch.multinomial không có nghĩa API trả ngay vector counts: tài liệu PyTorch2.15 mô tả indices được chọn từ từng hàng weights. Muốn hiểu API, phải theo return type và replacement semantics, không suy từ tên gọi.

## Inverse CDF bằng các khoảng trên đoạn đơn vị
Với probabilities(0,2;0,3;0,5), chia đoạn[0,1) thành[0;0,2),[0,2;0,5),[0,5;1). Lấy một u phân phối đều và chọn khoảng chứa nó. Độ dài mỗi khoảng đúng bằng probability tương ứng, nên xác suất trả từng index đúng bằng p_i. Các mốc CDF là0,2;0,5;1. Với u=0,1 chọn token đầu, u=0,25 chọn token thứ hai, u=0,9 chọn token thứ ba.

Ở biên u=0,2, toy chọn khoảng bên phải theo quy ước nửa kín. Trong số thực liên tục, các điểm biên riêng lẻ có mass0. PRNG và floating point chỉ cho một tập giá trị hữu hạn, nên implementation vẫn phải thống nhất comparison và có biện pháp cho cumulative sum bị rounding gần1. Một token có weight0 không được chọn chỉ vì code dùng sai dấu so sánh ở biên0.

## Lấy nhiều mẫu không có nghĩa cấm token lặp
Nếu lấy hai independent draws từ(0,5;0,5), bốn ordered pairs AA,AB,BA,BB đều có probability0,25. Lấy không hoàn lại sẽ không có AA hoặc BB và tạo một distribution khác. Trong autoregressive generation, mỗi token mới được chọn từ distribution theo prefix mới; việc chữ A xuất hiện trước đó không tự xóa A khỏi vocabulary. Muốn cấm lặp phải thêm một constraint có chủ đích.

Cũng cần tách nhiều completions độc lập khỏi nhiều draws trong một hàng weights. Một completion có các bước phụ thuộc prefix; nhiều completions độc lập chia sẻ cùng prompt và cùng q nhưng dùng random streams phù hợp. Lặp lại seed từ đầu cho từng completion có thể cho lại cùng trajectory, không tạo thêm independent evidence. [SD6](lesson:sd-decisions) dùng giả định độc lập khi diễn giải voting và pass@k.

## Gumbel-max là một cách xây sample categorical khác
Cho logits z_i và các U_i độc lập, phân phối đều trên(0,1). Đặt G_i=−log(−log U_i), rồi chọn argmax_i(z_i+G_i). Với Gumbel noise chuẩn này, index có phân phối softmax(z). Có thể hiểu qua exponential race: E_i=−log U_i có exponential rate1; E_i/exp(z_i) có rate exp(z_i); index về đích đầu tiên có probability tỉ lệ các rates.

Nếu muốn sample softmax(z/τ), noise scale và logit scale phải tương ứng: argmax(z/τ+G) tương đương argmax(z+τG) khi τ>0. Argmax((z+G)/τ) lại không đổi index khi thay τ, nên không tạo temperature sampling mong muốn. Đây là một lỗi đại số dễ mắc khi trộn temperature của categorical policy với temperature của một continuous relaxation.

## Gumbel-max không tự làm discrete sampling differentiable
Argmax trả một index rời rạc, thường hằng cục bộ theo logits và không có ordinary pathwise derivative hữu ích như phép nhân ma trận. Gumbel-softmax thay one-hot hard sample bằng một vector soft có relaxation temperature riêng. Khi temperature relaxation về nhỏ, vector có thể gần one-hot, nhưng ở finite temperature nó không phải chính categorical action; straight-through backward còn là một estimator được chọn riêng.

Trong RL, có thể dùng score-function gradient mà không cần đạo hàm qua token index; [CA3](lesson:ca-expectations) và [PG1](lesson:pg-surrogate) giải đường ấy. Đừng dùng một biểu thức có Gumbel noise rồi kết luận mọi gradient đều unbiased hoặc bỏ được policy-gradient accounting. Bài này chủ yếu học sampler, không đề xuất thay estimator của khóa học.

## Seed, coupling và hợp đồng thực thi
Hai thuật toán sampler có thể tạo cùng distribution nhưng cho token khác với cùng seed, vì chúng tiêu thụ random numbers theo cách khác nhau. Batch order, số draws trước đó và device/backend cũng có thể đổi trajectory. Để tái lập một artifact, cần ghi PRNG implementation/state hoặc seed policy, algorithm, tie rules và execution context. Muốn so distributions thì không đòi hai lần chạy phải cho cùng từng token.

Sắp lại token IDs và mang weights đi cùng giữ law theo tên token, nhưng vị trí các khoảng CDF đổi. Cùng một u khi ấy có thể chọn token khác. Vì vậy refactor sorting hoặc batching có thể đổi coupling giữa hai lần chạy dù không đổi categorical probabilities; cần phân biệt coupling ấy với một thay đổi distribution.

Lab dùng các uniforms được cung cấp trước để minh họa CDF và Gumbel race; nó không chạy Monte Carlo hoặc đo tần suất. Các điều kiện endpoint, weights và replacement được viết rõ. Reference chưa được thực thi trong đợt cập nhật này. Hãy tự dựng một token có weight0 và giải thích vì sao nó không thể thắng, rồi chỉ ra tại sao sampling without replacement không phải một cách vô hại để tăng diversity của một autoregressive trajectory. [SD3](lesson:sd-transforms) tiếp tục với cách tạo distribution trước khi gọi sampler.
