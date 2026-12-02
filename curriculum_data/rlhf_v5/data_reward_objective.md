# hf-data
## Từ mục tiêu sản phẩm tới dữ liệu preference

RLHF bắt đầu trước khi có reward model: ta phải quyết định muốn cải thiện hành vi nào, cho ai và trên loại câu hỏi nào. Trong một recipe quen thuộc, ta thu demonstrations để SFT, thu so sánh phản hồi để học reward model, rồi tối ưu policy bằng feedback đó. Các bước không có cùng loại nhãn. Demonstration cho một phản hồi mẫu; preference cho quan hệ giữa các ứng viên; điểm reward là dự đoán học được. Không nên gọi mọi dữ liệu có người tham gia là một tập reward labels giống nhau.

Giả sử mục tiêu là trợ lý giải thích bài học cho người mới. Một câu trả lời đúng nhưng dùng ký hiệu chưa định nghĩa có thể kém hữu ích; một câu rất dễ đọc nhưng sai phép tính cũng không đạt yêu cầu. Ta cần rubric mô tả correctness, mức dễ hiểu, độ liên quan và cách xử lý khi không đủ thông tin. Rubric là quyết định của thiết kế nhiệm vụ, không phải chân lý tự xuất hiện từ số đông. Nguồn InstructGPT minh họa việc tuyển người chấm, hướng dẫn gán nhãn và đánh giá; hãy đọc nó như một recipe có đối tượng và phân phối cụ thể.

## Định nghĩa một đơn vị nhãn

Một record tối thiểu cần prompt hoặc hội thoại, hai completion, thứ tự hiển thị, lựa chọn và phiên bản rubric. Lưu thêm nguồn ứng viên, checkpoint/sampling đã tạo chúng, nhóm đề, nhãn chất lượng và các trường provenance cần thiết. Với nhiều lượt, người chấm cần thấy đủ ngữ cảnh để hiểu ý người dùng; so hai lượt trả lời trong hai hội thoại khác nhau không còn là cùng điều kiện x. Những thông tin nhạy cảm không cần thiết nên được loại khỏi dữ liệu làm việc và quyền truy cập được giới hạn phù hợp.

Nhãn nên cho phép “A tốt hơn”, “B tốt hơn”, “ngang nhau” và “không thể đánh giá” khi protocol cần. Ngang nhau là một nhận định; không thể đánh giá là thiếu bằng chứng hoặc thiếu năng lực chấm. Nếu cả hai phản hồi đều sai, một người vẫn có thể chọn cái ít sai hơn. Vì vậy chosen không có nghĩa là đáp án đạt chuẩn tuyệt đối, rejected cũng không có nghĩa mọi phần đều sai. Có thể cần nhãn chất lượng riêng hoặc loại cặp khỏi một loại huấn luyện theo quy tắc công bố trước.

## Ranking nhiều phản hồi và sự phụ thuộc

Nếu người chấm xếp bốn ứng viên theo thứ tự, ta có thể suy ra sáu cặp vì C(4,2)=6. Sáu cặp này không phải sáu đánh giá độc lập: chúng đến từ cùng prompt, cùng người và cùng một lượt ranking. Nếu mỗi prompt có số ứng viên khác nhau, chuyển mọi ranking thành mọi cặp còn làm prompt nhiều ứng viên có trọng số lớn hơn. Cần quyết định weight theo prompt, ranking hay pair đúng với objective muốn học.

Ví dụ prompt thứ nhất có ranking bốn phản hồi tạo sáu cặp, prompt thứ hai chỉ có một cặp. Trung bình loss trên bảy cặp đặt trọng số 6/7 cho prompt đầu; trung bình riêng loss từng prompt rồi lấy mean đặt trọng số 1/2 cho mỗi prompt. Không có cách nào mặc nhiên đúng cho mọi mục tiêu. Nhưng nếu đánh giá generalization bằng cách chia ngẫu nhiên bảy cặp, các ứng viên từ cùng prompt có thể lọt sang cả train và test. Hãy split theo prompt/họ bài hoặc nguồn phụ thuộc thích hợp trước khi tạo hậu duệ.

## Disagreement không chỉ là lỗi nhập liệu

Hai người có thể hiểu rubric khác nhau, thiếu kiến thức khác nhau hoặc giữ các ưu tiên hợp lệ khác nhau. Lặp một số cặp, có calibration examples và xem lý do bất đồng giúp phân biệt các tình huống đó. Không nên xóa mọi ý kiến thiểu số chỉ để tăng agreement. Với nhiệm vụ cần kiến thức chuyên môn, tỷ lệ đồng thuận cao của nhóm không chuyên vẫn chưa xác nhận tính đúng của nội dung. Agreement đo mức giống nhau giữa người chấm theo protocol; validity hỏi protocol có đo điều ta cần hay không.

Một ví dụ tính tay: ba người có thứ tự A>B>C, B>C>A và C>A>B. Mỗi người nhất quán, nhưng biểu quyết đa số cho A>B, B>C và C>A. Đây là chu kỳ preference ở mức tập thể. Một scalar reward với so sánh chỉ theo chênh lệch điểm không thể đồng thời có rA>rB>rC>rA. Đây là giới hạn biểu diễn của mô hình được chọn, không chứng minh người chấm vô lý. Khi xảy ra, hãy xem theo nhóm người/tiêu chí hoặc giữ uncertainty thay vì hứa một thứ tự tuyệt đối duy nhất.

## Chuẩn hóa cách trình bày, tránh học nhầm tín hiệu

Ẩn tên model khi có thể, randomize vị trí A/B, giữ cùng prompt/context và ghi version của giao diện. Nếu mọi phản hồi của model mới luôn nằm bên trái, preference có thể trộn chất lượng với thiên kiến vị trí. Nếu một nguồn luôn viết dài hơn, model reward có thể dùng độ dài làm shortcut. Chỉ ghép hai phản hồi khác độ dài chưa đủ tách tác động; cần các cặp kiểm soát giữ nội dung tương đương hoặc phân tầng theo độ dài và task.

Rubric cũng nên phân biệt “đúng”, “thuyết phục” và “đồng ý với người hỏi”. Một lời đáp chiều theo một khẳng định sai có thể dễ được thích nhưng kém trung thực. Hãy thêm các ca kiểm tra mà yêu cầu cần sửa hiểu nhầm, hỏi lại hoặc thừa nhận không chắc. Đây là thiết kế dữ liệu cho mục tiêu đã nêu, không phải giả định mọi người dùng muốn cùng phong cách. Khi thay rubric, ghi mốc đổi và không gộp các nhãn như thể được sinh từ cùng một protocol bất biến.

## Chọn cặp nào để chấm?

Lấy mẫu ngẫu nhiên từ traffic mục tiêu giúp ước lượng chất lượng trên phân phối đó; chọn cặp mà các reward models bất đồng có thể tiết kiệm nhãn cho học. Hai mục tiêu không đồng nhất. Tập được active selection có thể tập trung vào ca khó hoặc lạ, nên accuracy trên đó không tự đại diện cho accuracy vận hành. Giữ một tập audit lấy theo phân phối mục tiêu, đồng thời ghi acquisition rule và xác suất chọn nếu định dùng weighting có cơ sở.

Trong RLHF lặp, policy sinh kiểu phản hồi mới làm phân phối nhãn đổi. Việc thu thêm comparisons từ policy hiện tại có thể giảm khoảng trống dữ liệu, nhưng còn chi phí và nguy cơ tối ưu vào cùng rubric/evaluator. Không được biến “online” thành một bảo đảm tốt hơn. Cần so ở ngân sách phù hợp, giữ holdout khỏi vòng chọn dữ liệu và báo số người chấm, số prompt, số ranking, số pair như các đơn vị riêng.

## Artifact sau bài học

Hãy nộp một rubric ngắn cho trợ lý học tập, một schema record có tie/abstain và một kế hoạch split theo họ đề. Sau đó tự tạo một cặp mà chosen vẫn sai, một trường hợp bất đồng hợp lý và một ranking tạo nhiều cặp phụ thuộc. Lab minh họa số cặp, weighting và chu kỳ ba người bằng dữ liệu tổng hợp; nó không tuyển người chấm, thu thập dữ liệu cá nhân hoặc xác nhận preference của một quần thể thật. [HF2](lesson:hf-reward) sẽ biến các quan sát này thành một mô hình xác suất có giả định rõ.

# hf-reward
## Reward model dự đoán lựa chọn, không nhận chân lý trực tiếp

Reward model thường nhận prompt x và completion y rồi trả một scalar rφ(x,y). Trong mô hình Bradley–Terry cơ bản, xác suất A được thích hơn B là sigmoid của chênh lệch d=rA−rB. Đó là một mô hình thống kê cho nhãn preference dưới protocol cụ thể. Nó không phát biểu rằng scalar reward là phần trăm đúng, mức hữu ích tuyệt đối hay đo được mọi giá trị người dùng quan tâm. [B6](lesson:b-reward) là phần nhập môn; bài này đi tiếp từ dữ liệu đến training và kiểm định.

$$p_\phi(A\succ B\mid x)=\sigma(d),\qquad d=r_\phi(x,A)-r_\phi(x,B)$$

Với nhãn z=1 khi A thắng, z=0 khi B thắng, negative log-likelihood là binary cross-entropy. Ta có thể dùng cùng một thứ tự A/B cố định kèm z, hoặc sắp winner trước rồi dùng −log sigmoid(rw−rl). Hai cách tương đương trên nhãn nhị phân nếu triển khai nhất quán. Lỗi thường gặp là vừa đảo thứ tự winner/loser vừa đảo nhãn lần nữa, khiến objective đẩy sai hướng.

## Suy loss và gradient

$$\ell(d,z)=-z\log\sigma(d)-(1-z)\log(1-\sigma(d))=\operatorname{softplus}(d)-zd$$

Đạo hàm theo d là σ(d)−z. Vì d=rA−rB, đạo hàm theo rA là p−z và theo rB là z−p. Với nhãn A thắng và d=0, hai đạo hàm là −0,5 và +0,5: gradient descent tăng rA, giảm rB nếu coi hai score là hai tọa độ riêng. Trong neural network chia sẻ tham số, các cặp khác còn tương tác qua cùng weights. Không có bảo đảm rằng sau mỗi minibatch, mọi cặp train đều được xếp đúng.

Tính softplus bằng cách ổn định số học, chẳng hạn max(d,0)+log1p(exp(−|d|)), thay vì tính exp(d) trực tiếp khi d lớn. Với neural implementation, dùng primitive ổn định của framework. Nếu một minibatch chứa K(K−1)/2 cặp từ cùng ranking, cách reduction quyết định trọng số prompt như [HF1](lesson:hf-data) đã giải thích. Mục tiêu likelihood trên nhiều quan sát là tổng log-likelihood hoặc mean tương ứng với weighting đã chọn, không phải tổng xác suất thắng từng cặp.

## Ví dụ 8 thắng, 2 thua

Xét cùng loại cặp được quan sát mười lần: A thắng tám và thua hai. Nếu dùng một xác suất p chung, loss trung bình là −0,8 log p−0,2 log(1−p). Đạo hàm triệt tiêu tại p=0,8; score gap tương ứng log(0,8/0,2)=log4≈1,3863. Ví dụ này minh họa fitting xác suất của nhãn; nó không chứng minh A đúng 80% về mặt sự thật. Tỷ lệ quan sát còn có sampling uncertainty và phụ thuộc cách chọn người chấm.

Hai model p=0,8 và p=0,99 cùng luôn dự đoán A thắng, nên accuracy phân loại trên mười nhãn đều 80%. Nhưng NLL lần lượt khoảng 0,5004 và 0,9291; Brier score lần lượt 0,16 và 0,1961, thấp hơn là tốt hơn cho các loss này. Model quá tự tin bị phạt mạnh ở hai lượt B thắng. Pairwise accuracy đơn độc không đủ đọc chất lượng xác suất. Lab tính chính các đại lượng này trên fixture, không đưa ra kết quả cho một reward model đã train.

## Offset, scale và tính nhận dạng

Cộng cùng c(x) vào reward của mọi completion cho x không đổi d, nên nhãn cặp không xác định offset đó. Hơn nữa, nếu đồ thị so sánh của một prompt có nhiều thành phần không nối nhau, các so sánh không trực tiếp ràng buộc offset giữa các thành phần; neural parameter sharing có thể bổ sung inductive bias, không tự thêm nhãn thật. Vì vậy score 2 của prompt này không tự so được với score 1 của prompt khác về một đơn vị chất lượng chung.

Ngược lại, nhân reward với a>0 giữ thứ tự nhưng đổi xác suất sigmoid nếu giữ cố định quy ước noise/temperature của Bradley–Terry. Không được nói mọi biến đổi scale đều để nguyên likelihood. Khi reward đi vào objective có KL, đổi scale còn đổi trade-off với β; [HF3](lesson:hf-objective) cho ví dụ giữ optimum bằng cách scale đồng thời reward và β. Reward normalization là một lựa chọn thuật toán cần ghi lại, không chỉ là việc trình bày biểu đồ cho đẹp.

## Nhãn mềm, tie và regularization

Có thể dùng z trong [0,1] để biểu diễn một tỷ lệ preference hoặc một target mềm được định nghĩa rõ. Đặt z=0,5 không tự phân biệt “từng người đều thấy ngang nhau” với “hai nhóm có sở thích đối nghịch chia đều”. Tie cũng có thể cần một likelihood có trạng thái hòa riêng; đừng ép mọi loại dữ liệu vào sigmoid hai trạng thái rồi quên giả định. Abstain do thiếu thông tin không nên mặc nhiên đổi thành tie.

Nếu mọi nhãn của một cặp đều cùng hướng, loss logistic có thể tiếp tục giảm khi tăng margin không giới hạn trong mô hình không regularize phù hợp. Reward head hoặc backbone có thể overfit cả shortcut như độ dài. Early stopping, regularization, dữ liệu đa dạng và audit giữ vai trò thực nghiệm; không phương án nào tự loại hết misgeneralization. Khi fit calibration temperature trên validation, cần giữ một tập khác cho báo cáo cuối và không gọi việc chỉnh confidence là chứng minh sửa được mọi ranking sai.

## Từ scalar head tới split và đánh giá

Một cấu hình thường dùng backbone transformer và một head scalar ở vị trí được quy định, ví dụ EOS hoặc token hợp lệ cuối. Vị trí, EOS policy, tokenizer, chat template, truncation và padding phải khớp lúc train/chấm. Nếu reward của cùng completion thay đổi chỉ vì padding tùy ý, đó là dấu hiệu cần đọc mask/indexing. Shared backbone không có nghĩa head reward dùng cùng target với language modeling; loss của hai bài toán khác nhau.

Split theo prompt/họ bài, và cân nhắc held-out người chấm khi câu hỏi nghiên cứu là khái quát sang người mới. Đo pairwise accuracy, NLL/Brier hoặc calibration theo protocol phù hợp, cùng slices về task, độ dài và nguồn ứng viên. [RewardBench](https://arxiv.org/html/2403.13787v2) cung cấp một ví dụ nghiên cứu về đánh giá reward models trên nhiều nhóm task; điểm benchmark không tự bảo đảm policy sẽ cải thiện khi tối ưu model đó. Đánh giá end-to-end ở [HF7](lesson:hf-evaluation) vẫn cần thiết.

# hf-objective
## Vì sao thêm KL vào reward maximization?

Nếu chỉ tối đa scalar reward học được, policy có thể dồn xác suất vào những phản hồi được scorer đánh giá quá cao dù ngoài miền scorer hiểu tốt. Một objective RLHF thường dùng kỳ vọng reward trừ β lần KL so với reference policy. Reference là phân phối neo đã chọn, thường từ một checkpoint SFT; nó không phải một oracle đúng tuyệt đối. KL đưa một sở thích về việc giữ gần neo vào objective, chứ không chứng nhận phản hồi hữu ích hoặc an toàn.

Với một prompt cố định, gọi q(y) là reference, π(y) là policy và β>0. Bài này xét một không gian completion hữu hạn, q dương trên support cần xét, reward hữu hạn và tối ưu trên mọi phân phối π. Những giả định này cho phép suy chính xác bằng tổng hữu hạn. Khi dùng neural network hữu hạn và SGD trên dữ liệu hữu hạn, biểu thức optimum lý tưởng chỉ là một đối tượng đối chiếu, không phải kết quả mà training nhất định đạt được.

$$J(\pi)=\sum_y\pi(y)r(y)-\beta\sum_y\pi(y)\log\frac{\pi(y)}{q(y)}$$

## Suy nghiệm bằng ràng buộc chuẩn hóa

Thêm multiplier η cho điều kiện tổng π bằng 1. Đạo hàm Lagrangian theo π(y) ở miền dương là r(y)−β(log(π(y)/q(y))+1)+η. Đặt bằng 0, chuyển vế và gộp hằng số không phụ thuộc y cho π(y) tỷ lệ q(y)exp(r(y)/β). Chuẩn hóa bằng Z là bước cuối; không được bỏ Z khi muốn tính một xác suất cụ thể.

$$\pi^*(y)=\frac{q(y)e^{r(y)/\beta}}{Z},\qquad Z=\sum_yq(y)e^{r(y)/\beta}$$

Thay lại biểu thức này, ta viết được J(π)=β log Z−β KL(π||π*). KL không âm nên π* tối đa objective trong setting đã nêu. Đây cũng là điểm xuất phát của dẫn xuất DPO tại [S6](lesson:sys-dpo), nhưng DPO còn dùng mô hình preference và dữ liệu cặp. Viết được policy tối ưu theo một reward đã biết không có nghĩa ta biết reward đúng, tính được Z cho mọi chuỗi LLM hoặc loại bỏ mọi khó khăn tối ưu neural network.

## Ví dụ hai completion

Giả sử q(A)=q(B)=1/2, r(A)=0 và r(B)=ln3. Với β=1, weights chưa chuẩn hóa là 1/2 và 3/2, Z=2, nên π*(A)=1/4 và π*(B)=3/4. Expected reward là 0,75 ln3≈0,8240; KL tới q khoảng 0,1308; objective bằng ln2≈0,6931. Policy không dồn toàn bộ xác suất vào B vì còn phải trả chi phí KL. Đây là phép tính trên hai lựa chọn, không phải một số đo chất lượng của model.

Với β=2 và cùng reward/reference, xác suất B thành √3/(1+√3)≈0,6340, gần 0,5 hơn. Trong bài toán lý tưởng, β lớn đặt trọng số hơn vào neo; giới hạn β tiến về 0 từ phía dương ưu tiên reward tối đa trong support hợp lệ. Công thức có phép chia β nên không được thế trực tiếp β=0. Nếu có nhiều lựa chọn cùng reward tối đa, cách phân bổ trong giới hạn còn liên quan q; không nên gọi tất cả trường hợp là một policy greedy duy nhất.

## Reference, old policy và actor là ba vai trò

Reference q dùng để định nghĩa regularization. Behavior/old policy là model đã sinh batch rollout và cung cấp mẫu số ratio trong PPO. Actor hiện tại đang nhận gradient. Ba vai trò có thể bắt đầu cùng weights nhưng tách nhau khi actor được cập nhật; reference thường được giữ cố định theo recipe, còn old policy thay ở mỗi vòng lấy dữ liệu. Nếu lấy reference làm mẫu số PPO chỉ vì cả hai được gọi “model cũ”, ta đã đổi surrogate.

Không phải lúc nào cũng cần ba bản model vật lý đồng thời: có thể lưu old log-probs, share backbone hoặc dùng cách tổ chức adapter/cache phù hợp. Điều phải giữ là đúng ngữ nghĩa và xác suất của từng vai trò. Thay reference giữa quá trình huấn luyện cũng thay objective neo, nên cần ghi lịch/phiên bản và đánh giá tương ứng. Reference tốt không biến KL nhỏ thành bảo đảm không giảm mọi năng lực; metric đầu ra vẫn cần đo riêng.

## KL của chuỗi và log-ratio tại token

Khi hai autoregressive policies được định nghĩa nhất quán trên các chuỗi kết thúc, log-ratio của một chuỗi là tổng log-ratio token. Lấy kỳ vọng theo chuỗi từ π cho sequence KL. Một log-ratio sampled có thể âm, dù KL kỳ vọng không âm. Các estimator trong minibatch, sums theo token, means theo response và means toàn token có đơn vị/trọng số khác nhau. Hãy ghi mẫu số, mask và distribution lấy mẫu trước khi so “KL=0,1” giữa hai runs.

$$\log\frac{\pi(y|x)}{q(y|x)}=\sum_t\log\frac{\pi(y_t|x,y_{<t})}{q(y_t|x,y_{<t})}$$

Nếu generation dùng truncation, top-k hoặc kết thúc bị cắt bởi budget, cần xác định distribution và protocol thực sự được đo; không tự coi mọi log-prob từ các engine khác nhau là cùng đại lượng. Với q(y)=0 và π(y)>0, KL tương ứng vô hạn theo định nghĩa. Reference không hỗ trợ một completion thì optimum hữu hạn của objective này không thể gán xác suất dương cho nó. Full-softmax dương về lý thuyết cũng khác với support bị decoder chủ động cắt.

## Reward scale và ràng buộc KL

Cộng c(x) vào mọi reward của cùng prompt chỉ cộng một hằng vào J, không đổi optimum trong setting này. Nhân reward với a>0 mà giữ β không đổi làm thay trade-off. Nếu cùng nhân β với a, toàn objective được nhân a và giữ optimum. Ví dụ nhân reward ở bài hai lựa chọn với 2 và β từ 1 thành 2 vẫn cho π*(B)=0,75. Điều này không nói Bradley–Terry likelihood bất biến theo scale; xem [HF2](lesson:hf-reward) để tách hai bài toán.

Penalty và constraint có liên hệ qua tối ưu đối ngẫu trong các điều kiện thích hợp, nhưng chọn β tùy ý không cưỡng chế một KL budget chính xác sau mọi optimizer step. PPO clipping lại là cơ chế khác, so policy hiện tại với behavior trên states đã lấy mẫu; nó không thay thế penalty tới reference bằng một định lý hard bound. Lab giải objective hữu hạn và in expected reward/KL, còn [HF4](lesson:hf-ppo) sẽ cho thấy các đại lượng ấy đi vào một batch token như thế nào.
