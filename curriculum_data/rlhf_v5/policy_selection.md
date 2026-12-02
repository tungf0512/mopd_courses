# hf-ppo
## Một vòng RLHF phải nối được mọi tensor

Biết công thức PPO chưa đủ để huấn luyện một trợ lý bằng preference reward. Ta cần nối prompt, token được sinh, log-prob, reward, value targets và loss theo đúng thời điểm. Bài này làm một batch số nhỏ từ đầu tới cuối; phần PPO tổng quát và bốn trường hợp clipping đã có ở [R4](lesson:rl-ppo), còn [R10](lesson:rl-actor-critic) giải thích GAE và terminal masks. Mục tiêu ở đây là hiểu dữ liệu nào được giữ cố định trong một vòng RLHF.

Có bốn vai trò thường gặp: actor sinh và học, reference xác định KL neo, reward model chấm completion, critic dự đoán return ở mỗi prefix. Đây là vai trò logic; không phải định luật cần bốn bản transformer độc lập cùng nằm trong GPU. Có thể share backbone hoặc lưu/cache một số đại lượng, miễn giữ đúng ngữ nghĩa. Reward model và reference thường đóng băng trong một giai đoạn policy optimization; lịch cập nhật chúng, nếu có, phải được ghi như một phần recipe.

## Bước 1: sinh bằng behavior policy đã chốt

Lấy prompt train, render bằng chat template đã định, rồi sinh completion bằng snapshot πold với cấu hình sampling đã ghi. Lưu token IDs, response mask, old selected-action log-probs, dấu kết thúc và các thông tin cần truy nguyên. Old policy được hiểu là policy đã thực sự sinh batch; không được tính lại old log-probs từ actor đã cập nhật rồi coi ratio mới vẫn đúng. Nếu sampler khác distribution của log-probs đang dùng, cần nêu correction/protocol tương ứng thay vì giả sử mismatch không tồn tại.

Chỉ token do policy chọn mới là action trong surrogate tương ứng. Prompt, padding và observation do tool trả về cần mask theo thiết kế; EOS do policy sinh là một action hợp lệ. Timestep t là prefix trước action t. Critic Vt dự đoán return từ trạng thái ấy, không phải một scalar lấy tùy vị trí rồi dịch không nhất quán. Những khác biệt một token ở indexing có thể tạo target sai dù mọi tensor có shape khớp.

## Bước 2: tạo reward có KL

Trong một biến thể giảng dạy, dùng sampled log-ratio kt=logπold(at|st)−logq(at|st), đặt rt=−βkt rồi cộng reward model score S ở action cuối completion. q là reference cố định. kt có thể âm ở một mẫu; đó chưa phải lỗi vì KL là kỳ vọng. Ta đóng băng rewards đã tạo cho batch khi xây surrogate PPO ở ví dụ này. Các implementation đặt KL trực tiếp trong loss hoặc tính các estimator khác cần được mô tả riêng, không cộng cả hai cách vô tình.

$$r_t=-\beta k_t+\mathbf 1\{t=T-1\}\,S$$

Ví dụ completion có hai action hợp lệ, action cuối là EOS thật. Chọn k=[0,2;−0,1], β=0,5 và S=1. Hai reward là [−0,1;1,05]. Tổng return chưa discount là 0,95. Reward cuối vượt 1 vì sampled KL contribution của action cuối âm; điều này không nói expected sequence KL âm hay task score vượt thang S. Luôn log task score và KL contribution riêng để đọc nguyên nhân thay đổi tổng reward.

## Bước 3: tính TD residual, GAE và value target

Đặt V=[0,4;0,6], Vterminal=0, γ=1. Khi completion kết thúc thật, δt=rt+γVt+1−Vt cho δ=[0,1;0,45]. Với λ=1, GAE đi từ cuối về đầu: A1=0,45; A0=0,1+0,45=0,55. Value targets theo quy ước V+A là [0,95;1,05], bằng Monte Carlo returns ở setting terminal và γ=λ=1 này. Hãy tự cộng rewards từ mỗi timestep để đối chiếu.

$$\delta_t=r_t+\gamma m_tV_{t+1}-V_t,\qquad \hat A_t=\delta_t+\gamma\lambda m_t\hat A_{t+1}$$

m bằng 0 tại terminal thật và 1 ở các bước nối tiếp trong ví dụ. Nếu λ=0,8 với cùng rewards/values, A0=0,1+0,8×0,45=0,46 và A1=0,45; V+A thành [0,86;1,05]. Đây là λ-return target được chọn, không phải tổng reward thực tế từ đầu bằng 0,86. Phân biệt estimator target với observed return giúp tránh đọc sai tác dụng của bootstrapping và λ.

Nếu generation bị cắt bởi budget, đừng mặc nhiên gán cùng semantics với EOS thật. Có thể đặc tả budget là terminal của task, hoặc coi đó là truncation cần bootstrap, tùy bài toán. Tín hiệu termination, bootstrap và reset recursion cần nhất quán; nhiều episode ghép chung batch còn cần chặn recursion ở ranh giới. Đọc R10 trước khi mở rộng lab hai action này sang batch có padding/truncation; một công thức mask duy nhất không thay thế đặc tả môi trường.

## Bước 4: cập nhật actor và critic

Giữ old log-probs và advantage targets cố định; recompute logπθ của cùng action tokens dưới actor hiện tại. Ratio PPO là exp(logπθ−logπold), không phải ratio với reference. Tối thiểu hóa âm clipped surrogate trên các action hợp lệ; critic có loss hồi quy tới target đã detach, chẳng hạn một nửa bình phương sai số theo reduction đã ghi. Các recipe có thêm value clipping, advantage normalization hoặc entropy bonus phải ghi rõ hệ số và phạm vi.

Giả sử ratios hai action là [1,1;0,9], ε=0,2 và A=[0,55;0,45]. Cả hai còn trong khoảng nên surrogate theo action là [0,605;0,405]; mean là 0,505, actor loss là −0,505. Với critic chưa đổi V=[0,4;0,6] và target [0,95;1,05], half mean squared error bằng (0,55²+0,45²)/4=0,12625. Đó là giá trị của batch giả định, không phải mức hiệu quả của PPO trên model.

## Reuse dữ liệu và các nguồn sai lệch

Cập nhật nhiều minibatch/epoch trên rollout tiết kiệm generation nhưng làm actor lệch behavior hơn. Clipping không cưỡng chế hard bound cho mọi ratio hay KL sau bước optimizer. Theo dõi đại lượng KL được định nghĩa rõ, clip fraction, độ cũ dữ liệu, gradient norms và quality trên holdout. Một approximate KL với old policy không phải cùng metric với KL penalty tới reference. Khi dùng nhiều GPU, denominator và masking khi reduce phải đúng với mục tiêu toàn batch, không chỉ mean của các local means có số token khác nhau.

Không backprop xuyên quy trình sampling chuỗi, reward scalar đóng băng hoặc target GAE trong surrogate đã định rồi gọi đó là cùng PPO. Ngược lại, các phương pháp khác có thể có gradient qua thành phần khác theo objective riêng; phải suy lại thay vì cấm tuyệt đối. Lab ở đây chỉ thực hiện phép tính batch đã mô tả, không tải LLM, sinh hội thoại, huấn luyện critic hay chạy framework phân tán. Bài tập chuyển giao là thêm padding và một EOS thật vào hai response khác độ dài, ghi rõ token nào có reward, value, target và actor loss trước khi viết code.

# hf-selection
## Ba thao tác thường bị gọi chung là alignment

Best-of-N, rejection sampling/SFT và policy optimization có thể cùng dùng một reward model nhưng làm những việc khác nhau. Best-of-N sinh N ứng viên rồi chọn một ở inference; weights không tự đổi. Rejection sampling lọc các phản hồi đạt tiêu chí để tạo dữ liệu, có thể dùng cho SFT sau đó. PPO dùng feedback trên rollout để cập nhật policy; DPO chuẩn dùng dữ liệu preference để tối ưu loss trực tiếp mà không fit một reward network riêng. Khi so kết quả phải ghi thao tác nào thay dữ liệu, thao tác nào thay weights và thao tác nào tăng compute lúc dùng.

Ví dụ này nối [S6](lesson:sys-dpo) với recipe RLHF, không thay thế dẫn xuất DPO ở đó. DPO là một thành viên của preference optimization theo nghĩa rộng; khi cần chính xác, phân biệt RLHF hẹp có bước RL khỏi tên gọi rộng cho post-training từ preference. Tranh luận về nhãn “có phải RL không” ít hữu ích hơn việc chỉ ra distribution sinh dữ liệu, loss, feedback source và ngân sách thực sự.

## Best-of-N với bộ chọn có sai số

Nếu mỗi lần thử độc lập có xác suất đúng p=0,2, xác suất có ít nhất một đáp án đúng trong N=4 lần là 1−0,8⁴=0,5904. Chỉ một bộ chọn nhận biết đúng trong tập ở mọi trường hợp mới biến sự tồn tại đó thành selected accuracy tương ứng. Reward model không có quyền đọc gold labels của bài triển khai; nó có thể ưu tiên câu sai nhưng dài hoặc thuyết phục hơn. Vì thế cần báo cả score của ứng viên được chọn và quality theo đánh giá độc lập.

Một tập bốn ứng viên có nhãn đúng [0,1,0,0], scorer cho [3,2,1,0]. Có lời giải đúng nhưng argmax score chọn ứng viên sai. Tăng N tạo thêm cơ hội có lời giải tốt, đồng thời thêm cơ hội gặp phản hồi khai thác lỗi scorer. Kết luận chất lượng chọn tăng hay giảm cần đo trong setting cụ thể. Bài nghiên cứu overoptimization của Gao và cộng sự phân tích cả RL và best-of-N với một gold scorer tổng hợp; gold đó là công cụ nghiên cứu, không phải chân lý con người hoàn hảo.

## Dữ liệu sau lọc không còn là dữ liệu gốc

Với sampling policy πold, event F là phản hồi đạt tiêu chí lọc, phân phối phản hồi được giữ theo một phép lọc độc lập từng mẫu là πold(y|x,F), tỷ lệ πold(y|x)P(F|x,y). Nếu F là checker quyết định, hệ số này là 0 hoặc 1. Nếu thay bằng chọn top trong nhóm N, sự phụ thuộc vào các ứng viên khác tạo một selection distribution khác; không dùng công thức lọc đơn mẫu như thể mô tả mọi best-of-N protocol.

Khi đem những output được giữ làm target SFT, objective là tăng likelihood của dataset đã chọn. Nó không còn là REINFORCE reward gradient trên toàn rollout chỉ vì scorer đã tham gia bước tạo dữ liệu. Model có thể bắt chước cả phong cách và lỗi được lọt qua scorer. Lưu checkpoint tạo dữ liệu, tiêu chí chọn, số ứng viên/đề, tie-breaking, số bị loại và tổng generation/checker cost. Dữ liệu không được giữ vẫn đã tiêu tài nguyên và có giá trị cho audit.

## Offline và online là thuộc tính của protocol dữ liệu

Một tập preference cố định cho standard DPO là offline ở vòng tối ưu ấy. Có thể sinh cặp mới từ policy hiện tại, chấm lại bằng người hoặc AI rồi làm DPO tiếp: protocol trở thành iterative/online data collection, trong khi loss của mỗi bước vẫn có thể là DPO. Ngược lại, có rollout mới trong một bước đánh giá không tự biến training offline thành online. Định nghĩa rõ đường dữ liệu tránh so nhầm một thay đổi objective với việc được tiếp cận thêm feedback.

Nguồn ứng viên từ các policy cũ có thể thiếu những kiểu lỗi mà policy mới tạo ra, khiến reward model hoặc preference objective phải khái quát ngoài distribution đã gán nhãn. Thu thêm nhãn on-policy có thể hữu ích nhưng không bảo đảm ưu thế: chất lượng nhãn, độ phủ task, ngân sách và nguy cơ dùng lại evaluator đều thay đổi. Giữ một evaluation set độc lập với vòng acquisition và báo cả số query mới. Nếu phương án mới dùng nhiều người chấm hơn, đó là một phần can thiệp cần tính.

## Vì sao DPO margin tăng chưa đủ?

Trong standard DPO, margin là β nhân hiệu hai log-ratios chosen/rejected với reference. Nó có thể tăng khi cả chosen và rejected log-probs đều giảm, miễn rejected giảm mạnh hơn theo phép so tương ứng. Thích một ứng viên hơn ứng viên kia không phải yêu cầu rằng likelihood tuyệt đối của mọi chosen đều tăng. Vì các completion khác cùng chia tổng xác suất, mass có thể chuyển sang vùng không được cặp train kiểm soát tốt.

Gọi log-probs policy của A/B từ [−2,−4] thành [−3,−6] với reference cố định. Chênh lệch log-probs tăng từ 2 lên 3, nên DPO margin tăng β dù likelihood A giảm. Những tọa độ này có thể thuộc một distribution còn các completion khác chứa phần mass còn lại. Để biết phản hồi sinh thực tế tốt hơn, cần generation evaluation dưới protocol cố định; margin hoặc rewards/chosen trong trainer không tự là human utility.

## Chọn baseline và thiết kế ablation

Khi có một ngân sách nhỏ, so SFT gốc, best-of-N với selection rule thật, và một phương án cập nhật weights có accounting đầy đủ. Nếu thêm rejection-SFT, báo cả dữ liệu được lọc và checkpoint khởi tạo SFT; nguồn dữ liệu và nguồn weights không bắt buộc là cùng checkpoint. Giữ holdout khỏi cả bước lọc/chọn siêu tham số. Với các task được verifier chấm chính xác hơn, có thể thêm oracle-selection analysis làm công cụ phân tích, nhưng gắn nhãn rõ không phải bộ chọn triển khai.

Các biến thể IPO, SimPO hoặc KTO thay assumptions, loss hoặc loại nhãn; chúng không phải những bản thay thế luôn tốt hơn chỉ vì mới hơn. Trước khi chọn, hỏi: dữ liệu là pairs hay desirable/undesirable từng output, reference có được dùng không, và objective có phù hợp kiểu bất đồng trong nhãn không? Xem S6 để tra các biến thể, HF1/HF2 để kiểm dữ liệu, và HF7 để đánh giá độc lập. Một ablation tốt thay một yếu tố có ý nghĩa rồi mô tả phần nào của protocol buộc phải thay theo.

## Bài tập chuyển giao

Lab dùng các ứng viên có score và nhãn audit tổng hợp để đối chiếu selection, tính chi phí và log-ratio margin; không sinh model outputs thật. Hãy đổi score của một câu sai để nó thắng best-of-N, rồi chỉ ra metric nào phát hiện lỗi. Sau đó vẽ hai vòng dữ liệu: một vòng standard offline DPO và một vòng iterative DPO có query mới. Đánh dấu riêng cost tạo candidates, cost chấm, cost training và cost inference; đừng gộp sự khác biệt về dữ liệu vào tên loss.
