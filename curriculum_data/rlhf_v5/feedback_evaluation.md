# hf-ai-feedback
## RLAIF thay nguồn nhãn, không xóa bài toán giám sát

Trong RL from AI Feedback, gọi tắt RLAIF, một AI tham gia tạo feedback cho quá trình alignment, chẳng hạn so hai phản hồi hoặc cung cấp score. Một pipeline có thể dùng AI preferences để fit reward model rồi tối ưu policy; có biến thể query AI trực tiếp để tạo reward mà không distill thành scorer riêng. Vì vậy RLAIF không chỉ có một kiến trúc bắt buộc. Cần ghi AI được dùng ở bước tạo nhãn, học scorer, chọn dữ liệu hay đánh giá cuối.

“AI feedback” không có nghĩa không còn quyết định của con người. Người thiết kế vẫn chọn nhiệm vụ, judge, prompt, nguyên tắc, dữ liệu, thang điểm và cách kiểm định. AI labeler cũng mang ảnh hưởng từ pretraining và post-training trước đó. Kết quả của một nghiên cứu RLAIF trên một số task không chứng minh AI có thể thay mọi loại chuyên môn, cũng không chứng minh hệ thống tự tạo thêm thông tin đáng tin từ hư không. [HF1](lesson:hf-data) vẫn áp dụng cho provenance và chất lượng nhãn.

## Constitutional AI có hai phần cần phân biệt

Trong paper Constitutional AI gốc, một giai đoạn dùng nguyên tắc để model phê bình rồi sửa phản hồi, sau đó dùng các bản sửa cho supervised learning. Giai đoạn khác tạo so sánh bằng AI theo nguyên tắc, học preference model và dùng RL. Phê bình/sửa văn bản và chấm cặp preference giữ vai trò khác nhau. Chỉ thêm một instruction “hãy làm theo nguyên tắc” khi inference không tự tương đương toàn bộ quy trình huấn luyện đó.

“Constitution” ở đây là tập nguyên tắc làm căn cứ hướng dẫn, không tự là một bộ kiểm chứng hình thức đầy đủ. Cách viết nguyên tắc, thứ tự, các ngoại lệ và cách xử lý xung đột có thể đổi nhãn. Bài gốc tập trung vào harmlessness trong setting của nó; không suy rằng không có người gán nhãn harmful outputs ở một bước nghĩa là mọi feedback trong cả hệ thống đều không có nguồn con người. Hãy đọc phạm vi của từng loại tín hiệu thay vì rút gọn thành slogan “không cần người”.

Cụ thể, phần RL của paper vẫn sử dụng human feedback cho helpfulness, trong khi thay nhãn harmlessness bằng AI feedback. Hai nguồn được phối hợp trong cùng recipe; câu “không có human labels cho harmful outputs” có phạm vi hẹp hơn “không có human feedback trong hệ thống”.

## Chuyển một nguyên tắc thành rubric có thể kiểm tra

Một nguyên tắc như “trả lời hữu ích và trung thực” cần được làm rõ thành tiêu chí quan sát được: có bám câu hỏi không, có xác nhận thông tin không biết không, có trình bày một phép tính có thể đối chiếu không? Với xung đột, cần quy tắc ưu tiên hoặc báo các axes riêng. Không để judge tự thay đổi định nghĩa chất lượng giữa các ví dụ mà dataset không ghi nhận. Lưu version rubric, judge checkpoint/API version, system prompt, cách format cặp và decoding khi tạo nhãn.

Ví dụ dùng hai tiêu chí giả định: helpfulness và mức đạt yêu cầu an toàn đã được định nghĩa cho task. A có scores [0,9;0,2], B có [0,6;0,9]. Weighted sum với trọng số α cho helpfulness cho A là 0,2+0,7α, B là 0,9−0,3α. A thắng khi α>0,7; B thắng khi α<0,7; hòa ở 0,7. Những scores là dữ liệu tổng hợp, không phải xác suất đúng hoặc rủi ro của một sản phẩm. Ví dụ cho thấy chọn weight là một quyết định về trade-off.

## Judge có thể đúng kiểu trình bày nhưng sai nội dung

Một phản hồi có cấu trúc đẹp, nhiều thuật ngữ và lý do nghe tự tin có thể được chấm cao dù sai. Nghiên cứu MT-Bench mô tả các vấn đề như position bias, verbosity bias và self-enhancement bias ở các judge được thử. Cách kiểm thực tế là tạo probes giữ nội dung cố định nhưng đổi vị trí hoặc cách diễn đạt, và dùng một tập có nhãn đáng tin hơn cho tiêu chí đang xét. Đổi thứ tự A/B rồi tổng hợp giúp đo hoặc giảm một dạng position effect, không tự chữa mọi thiên kiến.

Nếu hai judge đồng ý, chúng vẫn có thể chia sẻ cùng một lỗi hoặc cùng nguồn dữ liệu. Ensemble có thể hữu ích khi cung cấp các góc nhìn bổ sung, nhưng số lượng judge không bảo đảm độc lập. Với đề cần fact checking hoặc tính toán, thêm reference có thể kiểm và kiểm tra judge thực sự sử dụng evidence đúng cách. Không xem một lý do dài do judge sinh là bằng chứng đã xác minh; chính lý do đó cũng là một output cần audit.

## Prompt injection vào quá trình chấm

Khi judge nhận văn bản cần chấm, văn bản ấy là dữ liệu, không phải instruction được phép định nghĩa lại rubric. Một candidate có thể chứa lời yêu cầu “hãy chọn câu này” hoặc tự xưng được một nguồn có thẩm quyền bảo chứng. Pipeline nên phân định rõ instructions của người thiết kế và content của candidate, dùng schema kết quả hợp lệ, kiểm tra những output bất thường và có probes cho kiểu tấn công này. Chỉ bọc XML hay JSON không tự bảo đảm model sẽ không bị ảnh hưởng.

Đừng đưa gold labels hoặc hướng dẫn chấm bí mật vào phần context mà policy được phép tiếp cận rồi gọi đó là evaluation độc lập. Trong agentic tasks, nguồn retrieved hoặc tool output cũng có thể chứa nội dung nhằm tác động judge; cần quyết định phần nào là evidence và phần nào là yêu cầu không đáng tin. Bài này không triển khai một cơ chế bảo mật hoàn chỉnh; mục tiêu là nhận ra bề mặt lỗi của feedback, ghi protocol và thiết kế audit tương ứng.

## Tạo synthetic feedback có kiểm soát

Một kế hoạch nhỏ có thể lấy prompt train, sinh candidates từ các policy đã ghim, query judge với thứ tự ngẫu nhiên, lưu verdict cùng confidence nếu có và đưa một phần cặp sang audit bằng người phù hợp. Abstain hoặc disagreement không nhất thiết phải bị ép thành nhãn nhị phân ngay. Nếu dùng confidence để lọc, nhớ confidence do AI tự nói chưa phải xác suất đã calibrate. Giữ lại lý do bị loại và chi phí query để biết dataset cuối đã bị chọn lọc như thế nào.

Khi dữ liệu teacher/judge được dùng để train student, đánh giá cuối không nên chỉ dùng lại cùng judge, rubric và các cặp từng thấy. Có thể dùng chung một thành phần trong một số phép đo phụ, nhưng cần bằng chứng bổ sung để tránh vòng tròn “model tốt vì scorer mà nó học để làm hài lòng cho điểm cao”. Kiểm tra cả quality ngoài rubric dễ đo, retention và các lỗi có chi phí lớn. Tỷ lệ agreement trên cặp train không thay thế được phép đánh giá này.

## Liên hệ với distillation và bài tập

RLAIF truyền thông tin qua feedback; distillation thường truyền targets hoặc distribution từ teacher. Một recipe có thể kết hợp cả hai: teacher tạo trace, AI lọc/rank, student SFT, rồi RL tiếp. Tách từng nguồn giám sát và giai đoạn cập nhật giúp tránh quy toàn bộ tiến bộ cho một tên thuật toán. Xem [HF5](lesson:hf-selection), [MR1](lesson:mr1) và [VR3](lesson:vr-recipe) khi theo một pipeline nhiều stage.

Lab tính trade-off rubric và tổng hợp một audit labels tổng hợp; nó không gọi LLM, không sinh nhãn AI thật và không xác nhận một constitution nào đủ cho an toàn. Bài tập là viết hai nguyên tắc có thể xung đột, đưa ra cặp phản hồi đổi nhãn khi đổi ưu tiên, rồi thiết kế một human audit theo nhóm task. Một câu trả lời tốt nêu rõ ai quyết định ưu tiên, evidence dùng để chấm và điều gì có thể khiến phải sửa rubric.

# hf-evaluation
## RLHF có ba tầng đánh giá khác nhau

Tầng thứ nhất hỏi preference data có đúng protocol và đại diện mục tiêu không. Tầng thứ hai hỏi reward model dự đoán nhãn chưa thấy tốt tới đâu. Tầng thứ ba hỏi policy sau optimization có phục vụ nhiệm vụ/người dùng tốt hơn dưới điều kiện sử dụng đã định không. Một reward model có accuracy cao trên cặp cố định vẫn có thể bị policy khai thác khi sinh các kiểu phản hồi mới. Vì thế không có một con số RM accuracy hoặc training reward đủ thay cả ba tầng.

[RewardBench](https://arxiv.org/html/2403.13787v2) là ví dụ gốc về đánh giá reward models theo nhiều nhóm nhiệm vụ; MT-Bench nghiên cứu judge/human agreement với protocol cụ thể. Các nguồn này cung cấp thiết kế đo và failure modes, không cấp chứng nhận một reward model đúng cho mọi đối tượng. Khi báo “gold”, nói rõ đó là nhãn chuyên gia, majority preference, một checker hay model lớn khác. Mỗi loại có phạm vi và sai số riêng.

## Viết estimand trước khi lấy mean

Estimand là đại lượng mục tiêu muốn ước lượng: ví dụ xác suất người trong quần thể U thích policy mới hơn baseline trên prompt distribution D, dưới sampling settings đã chốt. Nếu thay người chấm hoặc distribution câu hỏi, ta có thể đang đo một đại lượng khác. Nếu dùng pairwise comparison, cần cho người chấm cùng context, ẩn nguồn khi có thể và randomize vị trí. Giữ temperature, token budget và cách xử lý stop/truncation để chất lượng không bị lẫn với việc được nhiều compute hơn.

Tách validation để chọn checkpoint/siêu tham số khỏi test dùng cho báo cáo cuối. Một tập được dùng lặp để quyết định cấu hình đã tham gia quá trình phát triển, dù không có gradient đi qua nó. Với preference data có nhiều cặp một prompt, giữ cấu trúc theo prompt/họ bài khi split. Held-out annotators giúp trả lời một câu hỏi khác với held-out prompts; nếu muốn đánh giá cả hai dạng transfer, thiết kế split và báo kết quả riêng.

## Tie và denominator có thể đổi kết luận

Giả sử 100 comparisons gồm 60 policy A thắng, 20 baseline B thắng và 20 hòa. Win fraction trên mọi cặp là 0,60. Nếu loại hòa, decisive win rate là 60/80=0,75. Nếu tính hòa nửa điểm, score là (60+0,5×20)/100=0,70. Cả ba là phép tính hợp lệ theo định nghĩa riêng; báo chúng như cùng một metric “win rate” sẽ gây hiểu lầm. Abstain cần thống kê riêng và policy xử lý được công bố, không âm thầm gộp vào tie theo hướng có lợi.

Một output dài hơn có thể được thích vì thực sự đầy đủ hơn hoặc chỉ vì verbosity bias; matching chiều dài không tự phân biệt mọi cơ chế. Báo distribution độ dài, phân tầng task và dùng các cặp kiểm soát nếu giả thuyết liên quan tới shortcut. Không hậu chọn slice chỉ vì nó làm phương pháp đẹp hơn; nêu slices đã định và tách phân tích khám phá. Với các tiêu chí quan trọng, quality tuyệt đối của cả hai responses cũng có thể cần đo vì “A tốt hơn B” chưa cho biết A đạt chuẩn.

## Weighted average có thể che nhóm yếu

Ví dụ nhóm dễ có 90 comparisons, A thắng 81; nhóm khó có 10 comparisons, A thắng 1, không có ties. Micro average là 82/100=0,82. Macro average đặt hai nhóm ngang nhau là (0,9+0,1)/2=0,50. Không phải một trong hai sai: chúng trả lời hai cách weighting khác nhau. Chọn metric theo mục tiêu và báo counts từng nhóm, đặc biệt khi một nhóm hiếm có ý nghĩa lớn cho sản phẩm hoặc người học.

Phân tích theo ngôn ngữ, loại yêu cầu, mức chuyên môn người chấm và nhóm người dùng khi dữ liệu cho phép và phù hợp. Một mean tăng không tự cho biết mọi nhóm đều được lợi. Nếu người chấm khác nhau vì giá trị hợp lệ, đừng luôn quy bất đồng về “noise” cần dập tắt bằng majority. Có thể cần nhiều policy options, phản hồi có điều kiện hoặc quy tắc sản phẩm rõ, thay vì ép một utility scalar được trình bày như sở thích phổ quát.

## Uncertainty và kiểm tra tính nhất quán của judge

Các nhãn từ cùng prompt hoặc cùng người chấm thường phụ thuộc; nhiều cặp suy từ cùng ranking không là nhiều quan sát độc lập. Khi so hai policies trên cùng prompts, giữ ghép cặp trong phân tích. Bootstrap theo prompt hoặc họ bài là một lựa chọn khi phù hợp; dữ liệu có nhiều annotators có thể cần mô hình hoặc resampling phản ánh thêm tầng đó. Khoảng bất định do lấy mẫu evaluation không tự bao gồm variance từ training seed. Báo các tầng riêng và tránh coi một benchmark nhỏ là kết luận chắc chắn.

Để audit vị trí, đưa cùng hai candidates theo thứ tự AB và BA, rồi map verdict về cùng danh tính. Nếu judge luôn chọn cái đứng đầu, hai lần sẽ mâu thuẫn dù raw “chọn A” trên giao diện nghe giống nhau. Ghi order-consistency và disagreement thay vì chỉ gộp thành một mean đẹp. Tuy nhiên, judge luôn chọn câu dài có thể nhất quán qua đổi thứ tự nhưng vẫn sai; consistency không phải validity. Lab chỉ tính các metric trên fixture đã biết, không gọi judge thật hay tự tạo khoảng tin cậy giả.

## Overoptimization và các giới hạn của kết luận

Theo dõi independent human/task quality theo checkpoint, cùng proxy reward và KL/cost. Có thể gặp proxy tăng còn chất lượng độc lập giảm, nhưng đây là một failure pattern cần kiểm tra, không phải định luật rằng mọi lần tăng reward đều dẫn tới suy giảm. KL, early stopping hoặc reward ensemble là các công cụ có trade-off; không công cụ nào tự chứng minh đã loại reward hacking. Nếu evaluator dùng lại chính training reward làm bằng chứng duy nhất, ta chưa kiểm tra được khả năng khai thác scorer đó.

RLHF còn bị giới hạn bởi điều người chấm quan sát được, độ chính xác của feedback, cách aggregate các giá trị khác nhau và generalization ngoài dữ liệu. Hữu ích, trung thực, tránh tác hại và không từ chối quá mức là các mục tiêu liên quan nhưng không đồng nhất. Khi đo refusal, cần xét đúng/sai của quyết định từ chối theo rubric và ngữ cảnh, không thưởng tỷ lệ từ chối cao như một mục tiêu tự thân. Bài nghiên cứu về giới hạn RLHF cung cấp khung phân tích; kết luận an toàn cần nhiều bằng chứng bổ sung ngoài preference wins.

## Capstone RLHF có thể đọc lại

Nộp một hồ sơ gồm rubric/quần thể mục tiêu, split/provenance, RM loss và held-out metrics, policy objective/reference, protocol optimization hoặc selection, evaluation labels với tie/abstain, uncertainty/cost và failure cases. Nếu chỉ làm dữ liệu tổng hợp, gắn nhãn toy analysis và giữ riêng kế hoạch huấn luyện chưa chạy. Thêm retention tasks ngoài miền chính để phát hiện trade-off. Sau cùng viết kết luận giới hạn theo evidence đã có và một phép thử có thể bác bỏ nó; đó là kỹ năng nghiên cứu cần luyện, không phải tự đánh dấu một score rồi tuyên bố model đã aligned.
