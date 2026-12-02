# vr-foundations
## RLVR trả lời câu hỏi nào?

Một mô hình giải toán có thể sinh lời giải nghe rất thuyết phục nhưng đáp số sai. Ta cần một tín hiệu để tăng xác suất những phản hồi đạt yêu cầu của bài toán. **Reinforcement Learning with Verifiable Rewards**, viết tắt RLVR, dùng một cơ chế kiểm tra có thể thực thi để tạo reward cho phản hồi hoặc hành động. Ví dụ: so đáp số theo quy tắc đã công bố, chạy bộ kiểm thử của bài lập trình trong môi trường cô lập, hay kiểm tra một chứng minh hình thức. Điểm chung là có một hợp đồng chấm cụ thể; từ “verifiable” không tự bảo đảm hợp đồng ấy đo đúng mọi điều ta quan tâm.

Hãy tách ba trục: nhiệm vụ cần làm, nguồn feedback và thuật toán cập nhật policy. RLHF nhấn mạnh nguồn đánh giá con người; RLAIF dùng feedback do AI tạo; RLVR nhấn mạnh reward có bộ kiểm tra theo nhiệm vụ. Một hệ thống có thể phối hợp cả ba nguồn. PPO, GRPO và REINFORCE là các cách tối ưu, không phải các loại nguồn chân lý. Vì thế câu “RLVR thay PPO” đặt hai khái niệm ở hai trục khác nhau: một pipeline RLVR vẫn có thể dùng PPO với critic.

## Đặc tả một bài toán nhỏ

Gọi x là đề bài lấy từ phân phối D, y là toàn bộ phản hồi, và πθ(y|x) là xác suất phản hồi dưới policy. Hàm v(x,y) là kết quả verifier; hàm r chuyển kết quả này thành reward số. Với bài hữu hạn có reward cố định theo θ, objective đơn giản là kỳ vọng reward. Các thành phần như KL, chi phí token hoặc độ đúng định dạng phải được ghi riêng khi thêm vào objective.

$$J(\theta)=\mathbb E_{x\sim D,\;y\sim\pi_\theta(\cdot|x)}[r(x,y)]$$

Xét một đề có hai kiểu phản hồi: đúng với xác suất p và sai với xác suất 1−p. Đặt reward tương ứng là 1 và 0. Khi đó J=p. Nếu tham số hóa p bằng sigmoid của z, đạo hàm dJ/dz=p(1−p). Tại p=0,2, giá trị là 0,16. Đây là ví dụ phân tích của một policy hai lựa chọn, không phải kết quả huấn luyện LLM. Nó cho thấy mục tiêu tăng xác suất đáp án đúng chứ không trực tiếp chấm mọi bước suy nghĩ.

## Terminal reward và credit assignment

Trong một phản hồi nhiều token, xác suất chuỗi phân rã thành tích xác suất có điều kiện. Log xác suất chuỗi là tổng log xác suất token, nên một reward cuối chuỗi có thể nhân với tổng score gradients. Điều này cho phép học từ một đáp số cuối, nhưng không chỉ ra token nào thực sự tạo nên thành công. Policy có thể tăng cả những cụm từ thừa xuất hiện chung với đáp án đúng. [Bài credit assignment](lesson:g6-credit) phân biệt outcome reward, process feedback và value estimation.

$$\nabla_\theta J=\mathbb E\left[r(x,y)\sum_{t=1}^{T}\nabla_\theta\log\pi_\theta(y_t|x,y_{<t})\right]$$

Công thức trên giả định có thể đổi đạo hàm với kỳ vọng và reward không có phụ thuộc θ cần lấy đạo hàm trực tiếp. Nếu reward chứa KL phụ thuộc policy hoặc một hệ thống đang thay đổi, phải suy objective và estimator tương ứng. Không nên áp dụng công thức như một mẹo nhân reward vào loss bất kỳ. Response mask cũng phải xác định token nào là hành động của model; prompt và output do công cụ trả về không tự trở thành hành động cần tối ưu.

## Reward quan sát được và thành công thật

Gọi C là sự kiện phản hồi thật sự đúng theo yêu cầu, V là sự kiện verifier chấp nhận. Điều training trực tiếp quan sát là V. Nếu verifier chỉ tìm xem có chữ số “42” ở đâu đó, model có thể in nhiều số và được thưởng dù không giải bài. Nếu chỉ chấp nhận chuỗi “1/2”, đáp án tương đương “0.5” có thể bị loại. Hai lỗi này lần lượt minh họa false positive và false negative. Bộ chấm quyết định objective thực tế mà optimizer nhìn thấy.

Khi phân phối đầu ra thay đổi qua training, các lỗi hiếm ở dữ liệu ban đầu có thể xuất hiện nhiều hơn. Tính xác định của chương trình chấm giúp tái lập cùng input và môi trường; nó không biến một proxy sai thành thước đo đúng. Vì thế cần kiểm tra độc lập và ghi cả phiên bản verifier. Đừng suy rằng bỏ neural reward model thì reward hacking biến mất. [VR2](lesson:vr-verifiers) sẽ biến yêu cầu này thành hợp đồng chấm có trạng thái lỗi rõ ràng.

## RLVR khác SFT và tìm kiếm ở đâu?

SFT tăng likelihood của phản hồi mẫu đã chọn. RLVR sinh phản hồi, chấm và cập nhật tham số theo reward. Best-of-N sinh nhiều ứng viên tại inference rồi chọn một; chỉ riêng thao tác đó không cập nhật weights. Rejection sampling có thể tạo tập SFT mới, nhưng bước SFT sau đó vẫn khác một gradient RL lấy trên dữ liệu on-policy. Các bước này có thể cùng nằm trong một recipe, với nguồn dữ liệu và chi phí khác nhau.

Ví dụ một model có xác suất giải đúng 0,2 cho một đề, với các lần thử độc lập và cùng phân phối. Xác suất ít nhất một lần đúng sau bốn lần thử là 1−0,8⁴=0,5904. Con số này chưa nói bộ chọn có tìm được ứng viên đúng hay không; nó cũng chưa chứng minh policy đã học thêm sau training. Khi so sánh, phải giữ rõ số lần thử và ngân sách token. [C1](lesson:rlvr) bàn sâu về pass@k và cách diễn giải ranh giới năng lực.

## Chọn nhiệm vụ có tín hiệu học được

Một nhiệm vụ phù hợp cần đề bài rõ, đầu ra chấm được và phân phối đề có ý nghĩa cho mục tiêu sử dụng. Toán với đáp số xác định, code với kiểm thử và instruction following có ràng buộc kiểm được là các ví dụ; mỗi loại vẫn có phần ngữ nghĩa nằm ngoài checker. Với yêu cầu “viết bài giải hay”, ta cần một định nghĩa chất lượng bổ sung, thường không thể thay bằng đếm số từ. Chứng minh hình thức cũng chỉ chứng minh mệnh đề đã được formalize dưới các giả định được chấp nhận.

Nếu policy gần như không bao giờ thành công, reward nhị phân quá thưa để học hiệu quả ở ngân sách hiện có. Nếu mọi phản hồi trong nhóm đều đạt cùng reward, advantage tương đối của GRPO bằng 0 cho nhóm đó. Điều này không có nghĩa mọi thuật toán RL đều có gradient bằng 0 trên cùng dữ liệu; baseline và estimator khác sẽ khác. Cần kiểm tra phân bố độ khó, khả năng nền và sampling trước khi tăng quy mô GPU.

## Bài tập chuyển giao

Hãy đặc tả một task “trả lời phân số tối giản”: ngữ nghĩa đúng là giá trị đúng hay bắt buộc cả hình thức tối giản? Viết hai contract khác nhau, rồi đưa ra phản hồi được một contract nhận nhưng contract kia loại. Sau đó tách accuracy reward và format reward. Nếu tổng reward tăng chỉ vì format, kết luận về năng lực giải toán phải giữ ở mức nào? Câu trả lời tốt chỉ ra chính xác metric cần đo thêm, thay vì nói chung rằng model “reason tốt hơn”.

Lộ trình tiếp theo là [thiết kế verifier](lesson:vr-verifiers), [dữ liệu và recipe](lesson:vr-recipe), [baseline và estimator](lesson:vr-estimators), [rollout và ổn định](lesson:vr-systems), rồi [đánh giá độc lập](lesson:vr-evaluation). Mục tiêu của cụm bài là tự đặc tả và kiểm tra một thí nghiệm nhỏ; các báo cáo frontier cần thêm hạ tầng, dữ liệu và ngân sách được mô tả trong từng nguồn gốc.

# vr-verifiers
## Bắt đầu bằng hợp đồng chấm

Verifier là một chương trình nhận đề, phản hồi và ngữ cảnh cần thiết rồi trả kết quả có cấu trúc. Trước khi viết code, hãy mô tả miền đáp án, phép tương đương, quy tắc parse, giới hạn tài nguyên và cách xử lý lỗi. Một nhãn “đúng/sai” không đủ cho vận hành: phản hồi sai khác với bộ chấm bị hỏng. Bài này dùng bốn trạng thái: PASS, FAIL, INVALID và ERROR; ý nghĩa là quy ước của ví dụ, không phải chuẩn chung của mọi framework.

PASS nghĩa là đạt contract đã công bố; FAIL nghĩa là parse được nhưng không đạt; INVALID nghĩa là phản hồi vi phạm định dạng hoặc miền đầu vào; ERROR là lỗi hạ tầng hoặc đặc tả của bài. Training có thể ánh xạ INVALID thành 0 nếu định dạng là yêu cầu của task. ERROR cần ghi nhận riêng, retry có giới hạn hoặc dừng batch theo policy đã định. Âm thầm biến mọi exception thành 0 sẽ dạy model tránh những đề bị lỗi chấm và làm sai metric accuracy.

## Ví dụ tính được: đáp án hữu tỉ

Giả sử đề yêu cầu một số hữu tỉ và chấp nhận số nguyên, thập phân hữu hạn hoặc phân số. Ta chấp nhận “1/2”, “0.5” và “2/4” cho cùng một giá trị; không chấp nhận văn bản “đáp án là một nửa” vì ngoài grammar đã chọn. Dùng phân số từ chuỗi số để tránh đưa sai số float vào phép so exact. Chuyển một binary float sang Fraction có thể cho một hữu tỉ khác với ý định thập phân ban đầu; tài liệu Python giải thích khác biệt này.

Lab giới hạn độ dài trước khi parse, chỉ cho ASCII digits và dấu đã định, giới hạn số chữ số, từ chối mẫu số 0 và không dùng `eval`. Với đáp án chuẩn 1/2: “0.5” là PASS; “3/5” là FAIL; “1/0” và chuỗi chứa lời gọi hàm là INVALID. Một gold answer hỏng là ERROR của dữ liệu, không phải thất bại của model. Những trạng thái này giúp truy nguyên nguyên nhân thay vì chỉ lưu reward tổng.

## Khi nào dùng tolerance?

Đối với kết quả xấp xỉ số thực, contract có thể chấp nhận nếu sai số tuyệt đối không vượt quá atol cộng rtol nhân độ lớn đáp án chuẩn. Phải công bố rõ quy ước vì một số API dùng max giữa hai hạng. Chọn tolerance dựa trên độ chính xác bài yêu cầu, không điều chỉnh sau khi xem model nào thắng. Gần 0, absolute tolerance rất quan trọng; với đại lượng lớn, relative tolerance thường có ích hơn một ngưỡng tuyệt đối duy nhất.

$$|\hat a-a|\leq \mathrm{atol}+\mathrm{rtol}\,|a|$$

Ví dụ a=100, atol=0,01 và rtol=0,001 cho ngưỡng 0,11 theo quy ước trên: 100,1 đạt, 100,2 không đạt. Các giá trị NaN hoặc vô cực cần được xét theo miền hợp lệ trước khi so. Không dùng tolerance cho task đếm chính xác chỉ để “dễ chấm hơn”. Với biểu thức đại số, việc thay vài điểm ngẫu nhiên có thể tìm phản ví dụ nhưng không tự chứng minh hai biểu thức tương đương trên toàn miền; phải xét cả miền xác định và các điểm kỳ dị.

## Code: test pass đo điều gì?

Một chương trình qua tất cả unit tests chỉ được bảo đảm trên tập kiểm đó trong môi trường đã chạy. Nó có thể sai ở biên, quá chậm ở kích thước lớn hoặc hard-code đầu ra ví dụ. Cần tách public tests để hướng dẫn khỏi hidden tests để đánh giá, thêm property/metamorphic cases khi có tính chất đúng, và giữ chi phí chấm trong ngân sách. Không đưa hidden test content vào prompt, feedback chi tiết hoặc log mà policy được đọc lại.

Code do model sinh phải được xem là code chưa tin cậy. Một bộ thực thi thực tế cần cô lập thích hợp, hạn chế quyền, network, filesystem, thời gian, bộ nhớ, process và kích thước output theo mô hình đe dọa. Chỉ bắt exception, dùng AST allowlist hoặc đặt timeout cho subprocess không đủ để tuyên bố có secure sandbox. Repo HumanEval của tác giả cũng yêu cầu môi trường an toàn khi thực thi code. Lab bài này chỉ chấm chuỗi số; nó không chạy code sinh ra và không đóng vai trò sandbox.

## Formal proof và instruction checking

Proof assistant kiểm một chứng minh đối với mệnh đề và các tiên đề đã khai báo. Nếu mệnh đề formal hóa sai ý đề, proof checker vẫn có thể nhận một kết quả không giải quyết yêu cầu ban đầu. Quy trình cần kiểm tra statement, dependency và các lối bỏ qua chứng minh mà dự án cấm, rồi mới coi kết quả phù hợp. Đừng đồng nhất một lần compile thành công với tính đúng của mọi tuyên bố ngôn ngữ tự nhiên xung quanh nó.

Với instruction following, các ràng buộc như số lượng đoạn, từ khóa bắt buộc hay schema đầu ra có thể chấm bằng code. Chúng chưa bao quát sự hữu ích hay tính trung thực của nội dung. IFEval là một ví dụ gốc về đánh giá những yêu cầu kiểm được; hãy đọc protocol để biết đo những ràng buộc nào. Một output JSON hợp lệ có thể chứa câu trả lời sai; cần đo riêng schema validity và task correctness trước khi quyết định cách kết hợp reward.

## Kiểm định checker trước và trong training

Tạo một tập audit với nhãn độc lập, gồm đúng, sai, tương đương khác định dạng, input dài, trường hợp mơ hồ và lỗi hạ tầng mô phỏng. False positive là nhận sai; false negative là loại đúng. Khi báo precision hoặc recall, phải nói nhãn chuẩn từ đâu và tập audit được lấy như thế nào. Một tập toàn phản hồi đẹp từ model ban đầu sẽ không đại diện cho các output khai thác lỗ hổng ở checkpoint muộn hơn. Hãy audit lại trên các checkpoint được chọn trước.

Ghi version parser, gold data, checker, runtime và container image nếu có. Cùng phản hồi nhưng đổi verifier không còn là cùng phép đo; cần regrade các checkpoint so sánh hoặc ghi rõ đứt gãy protocol. Nếu một nhóm lỗi tập trung ở một họ bài, sửa dữ liệu/checker và báo lại, không xóa chọn lọc các mẫu làm model mình kém điểm. Sau bài này, người học phải giải thích được mỗi reward 0 là sai về ngữ nghĩa, sai format hay lỗi hệ thống, và biết loại nào cần hành động nào.

# vr-recipe
## Recipe là chuỗi can thiệp có dữ liệu

Một mô hình reasoning thường đi qua nhiều giai đoạn: chuẩn bị policy ban đầu, sinh phản hồi, chấm, cập nhật RL, có thể tạo lại dữ liệu SFT rồi tiếp tục huấn luyện với mục tiêu rộng hơn. Tên model cuối không cho biết đóng góp riêng của từng giai đoạn. Để học được từ một recipe, hãy vẽ đồ thị checkpoint và dữ liệu: node là artifact có phiên bản, cạnh ghi thao tác tạo ra artifact tiếp theo. Đây là cách tránh gọi mọi cải thiện sau cả pipeline là “do GRPO”.

DeepSeek-R1 bản báo cáo v1 mô tả R1-Zero bắt đầu RL từ base mà không có SFT mở đầu; R1 dùng cold-start SFT rồi reasoning RL, rejection sampling kết hợp SFT và một vòng RL cho các kịch bản rộng hơn. Đó là hai nhánh thực nghiệm khác nhau. Cold start nhằm tạo điểm bắt đầu thuận lợi, không phải điều kiện định nghĩa của RLVR. Không suy rằng bất kỳ base model nhỏ nào cũng sẽ tái hiện hành vi của R1-Zero với một script ngắn.

Cần tách checkpoint tạo dữ liệu khỏi checkpoint khởi tạo weights: ở bước SFT với dữ liệu đã thu thập, báo cáo v1 nêu fine-tune lại DeepSeek-V3-Base. Không nên mặc định mọi mũi tên giữa các stage đều là tiếp tục cập nhật cùng actor. Một đồ thị recipe tốt ghi riêng weights kế thừa từ đâu và dữ liệu do checkpoint nào sinh; lab minh họa hai loại quan hệ này bằng các trường riêng.

## Hai ví dụ gốc và điều có thể chuyển giao

Tülu 3 mô tả một recipe gồm SFT, preference tuning và RLVR; phần RLVR dùng các task toán và instruction following có verifier. Ví dụ này cho thấy RLVR không bị định nghĩa bởi GRPO hoặc bởi riêng toán thi đấu. Khi chuyển một ý tưởng sang model khác, cần kiểm tra tokenizer, template, data mixture, reward, optimizer và evaluation protocol thay vì lấy thứ tự các bước làm bằng chứng đủ cho tái lập.

Điều có thể học bền vững từ hai nguồn là cách tách vai trò của dữ liệu và mục tiêu. SFT cho policy thấy các dạng phản hồi mong muốn; RL tối ưu theo feedback trên phản hồi được sinh; preference data có thể bổ sung tiêu chí mà exact checker không đo. Tuy nhiên, mức đóng góp của mỗi thành phần phải đến từ ablation phù hợp. Một recipe thành công không chứng minh tất cả thành phần đều cần thiết trong mọi bối cảnh, cũng không cho phép tự bỏ các thành phần không được báo cáo đầy đủ.

## Split theo bài gốc trước khi tạo biến thể

Một đề có thể có nhiều bản dịch, thay số, lời giải từ teacher và rollout do policy sinh. Nếu chia train/validation sau khi tạo các bản này, cùng bài gốc có thể xuất hiện ở cả hai phía. Hãy tạo `problem_family_id`, chia ở mức gia đình đề rồi mới sinh các biến thể trong từng split. Tập validation giúp chọn cấu hình; test cuối phải giữ khỏi các quyết định điều chỉnh. Nếu đã dùng test để chọn, gọi nó đúng vai trò và tạo một holdout độc lập khi có thể.

Ví dụ có 12 bài gốc, mỗi bài tạo 5 biến thể. Chia ngẫu nhiên 60 dòng không tạo được 60 đơn vị ngữ nghĩa độc lập. Chia 8/2/2 bài gốc tạo 40/10/10 biến thể và giảm một dạng leakage dễ thấy, dù chưa loại được mọi tương đồng ngữ nghĩa giữa họ bài. Dữ liệu teacher cũng phải tuân split; không chép lời giải test vào cold-start SFT rồi coi kết quả test là đo khả năng chuyển giao mới.

## Dòng dữ liệu của một vòng RL

Chốt snapshot policy dùng để sinh, lấy batch đề train, render bằng template đã ghim, sinh G phản hồi mỗi đề và ghi token IDs cùng log-prob hành vi cần thiết. Verifier trả trạng thái, reward và lý do có cấu trúc. Bộ xử lý batch tạo masks, advantages và loss theo cấu hình. Sau cập nhật, tạo checkpoint mới và đánh giá trên validation theo lịch. Đây là vòng khái niệm; hệ thống bất đồng bộ cần thêm quản lý độ cũ dữ liệu và phiên bản sampler.

Phải phân biệt policy sinh dữ liệu với reference policy dùng cho KL. Chúng có thể bắt đầu từ cùng checkpoint nhưng giữ vai trò khác nhau trong quá trình training. Log-prob lấy từ một model đã cập nhật hoặc từ pipeline sampling khác không tự đại diện cho phân phối hành vi đã thực sự sinh token. Với temperature, top-p và các kernel khác nhau, cần làm rõ xác suất nào được lưu và thuật toán xử lý mismatch nào được dùng; xem [train–inference gap](lesson:icepop).

## Rejection sampling, distillation và quyền kết luận

Giả sử sinh 100 phản hồi, verifier nhận 30 và ta dùng 30 phản hồi ấy làm target SFT. Phân phối dữ liệu đã bị điều kiện hóa bởi việc được nhận; nó không còn là toàn bộ phân phối sinh ban đầu. Nếu checker có false positives, dữ liệu mới có thể khuếch đại lỗi. Hãy lưu cả 70 phản hồi bị loại cho audit và thống kê chi phí, dù không dùng chúng làm target. Chỉ đếm target được giữ sẽ làm chi phí recipe trông thấp hơn thực tế.

Nếu teacher tạo reasoning traces cho student, kiến thức có thể được truyền qua dữ liệu. Khi so với RL tự khám phá từ base, phải báo nguồn teacher và ngân sách tạo dữ liệu; không kết luận student tự tìm ra toàn bộ chiến lược. Ngược lại, một trace đọc hay không chứng minh quá trình suy luận bên trong faithful. Đánh giá nên dựa trên nhiệm vụ độc lập và khả năng khái quát, đồng thời xem trace là một artifact có thể phân tích với giới hạn riêng.

## Retention và mục tiêu hỗn hợp

Tối ưu toán có thể làm thay đổi cách viết, độ dài và hành vi ở nhiệm vụ khác. Tạo một bảng retention gồm các năng lực cần giữ, với protocol chấm riêng. Nếu thêm SFT mix hay KL để giảm suy giảm, ghi trọng số, lịch và chi phí bổ sung. Việc reward toán tăng trong khi instruction following giảm là một trade-off quan sát được, không nên che bằng một điểm trung bình không giải thích trọng số.

Khi thử cold start, so ít nhất một nhánh có SFT và một nhánh không có với ngân sách tổng được báo rõ. Với giới hạn tài nguyên, có thể chỉ làm phân tích dữ liệu và một vòng toy update; hãy mô tả đúng mức bằng chứng đó. Không đặt yêu cầu phải huấn luyện model lớn để hoàn thành bài. Kỹ năng cốt lõi là xác định giả thuyết nào cần phép so sánh nào và nhận ra khi recipe đã thay nhiều biến cùng lúc.

## Artifact tối thiểu để người khác đọc lại

Một manifest thực nghiệm cần liên kết model/tokenizer/template, họ bài và split, verifier, sampling seed/cấu hình, policy sinh, checkpoint cập nhật, reward components và accounting. Bổ sung dependency/runtime, hardware khi thật sự chạy, cùng cờ chỉ rõ trường nào còn chưa thực thi. Bài tập kèm theo tạo manifest và chia dữ liệu tổng hợp bằng định danh ổn định; nó không tải model hoặc mô phỏng rằng một pipeline RL đã được thực nghiệm trên máy này.

Để tự kiểm tra hiểu bài, hãy trả lời: nếu validation tăng sau một chuỗi RL→lọc dữ liệu→SFT, ta biết điều gì về mô hình cuối và chưa biết điều gì về tác động riêng của RL? Sau đó thiết kế một ablation khả thi trong ngân sách của mình. Câu trả lời cần nêu checkpoint gốc chung, dữ liệu dùng chung, phép đo độc lập và khoản compute phải tính thêm, thay vì chỉ đề xuất chạy lại với nhiều GPU hơn.
