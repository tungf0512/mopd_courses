# dpo-contracts
## Bốn scalar phải nói về cùng pair events

Standard DPO dùng log-prob của chosen/rejected dưới actor/reference. Bốn con số chỉ có nghĩa khi cùng conditioning, cùng completion events và quy ước tính xác suất. [KD4](lesson:kd-contracts) đã có causal indexing; bài này theo một pair DPO qua masks, sequence sums, reference cache và adapters. Không bắt đầu bằng việc đưa bốn tensors cùng shape vào loss rồi coi data contract tự đúng.

Định nghĩa x là prompt thật sự được model nhận sau chat template; A/B là hai continuations được so dưới cùng x. Chosen là nhãn preference, không có nghĩa chắc đúng, còn rejected có thể vẫn là một output hợp lệ. Bài này xét trường hợp actor/reference dùng cùng tokenizer và serialization thuận lợi. Nếu tokenizers khác, phải định nghĩa probabilities cho cùng text events một cách nhất quán; không so token IDs cùng số rồi coi chúng cùng ý nghĩa.

## Chấm completion bằng next-token probabilities

Logπ(A|x) là tổng logπ(at|x,a<t) trên action tokens thuộc completion event đã định. Với EOS thật là một phần output, probability EOS thuộc joint event ấy. Prompt và PAD không phải completion actions. Nếu một API đã shift labels bên trong, đừng shift lần hai; phải đối chiếu logits position, target và mask theo chính API. [DP1](lesson:dpo-objective) cần joint sequence probabilities này cho phép đổi biến reward-to-policy.

Ví dụ full chosen IDs là [BOS,Q,H,A,EOS,PAD], prompt gồm BOS,Q. Theo quy ước logits input[:-1] dự đoán targets input[1:], targets là [Q,H,A,EOS,PAD], completion mask là [0,1,1,1,0]. Rejected thay A bằng B, với cùng prompt và shared H. Đừng dùng logits sau khi đã đọc A để chấm probability A; và đừng suy mask từ token ID PAD nếu tokenizer dùng cùng ID cho EOS/PAD mà không có độ dài/attention metadata.

## Một pair có đủ selected probabilities

Tại ba chosen actions H,A,EOS, giả sử actor probabilities [0,5;0,6;0,8], reference [0,5;0,4;0,9]. Với rejected H,B,EOS, actor [0,5;0,3;0,7], reference [0,5;0,4;0,9]. Đây là các selected probabilities ở những prefixes tương ứng, không phải một vector vocabulary phải cộng bằng 1. Chosen joint probabilities là 0,24 và 0,18; rejected là 0,105 và 0,18.

Với β=0,1, margin bằng 0,1 ln(0,24/0,105)=0,1 ln(16/7)≈0,08267. H có cùng prefix/probability trong cả hai branches nên contribution của nó khử ở pair gap, cho cả actor lẫn reference trong setting deterministic này. Nhưng H vẫn phải có trong input history khi chấm A/B và EOS. Xóa shared-prefix tokens khỏi input khác việc bỏ các summands giống nhau trong hiệu hai scores.

Sau khi chosen/rejected phân nhánh, conditional normalizers thuộc các histories khác nhau không tự khử. Vì thế không thay mọi selected log-prob bằng raw token logit rồi coi DPO chỉ cần logit differences. Selected-logprob output giúp giảm payload, nhưng normalization thường vẫn cần tính toán trên vocabulary theo model/kernel. Quy tắc “normalizer softmax khử” chỉ áp dụng khi đang so đúng các terms chung điều kiện, như categorical complete-action example của DP2.

## Sum và mean token scores tạo margins khác

Standard sequence-logprob DPO dùng sums trước khi so pair. Nếu actor/reference log-probs của chosen là −3 và −4,5 trên ba tokens, rejected là −2 và −3 trên một token, summed log-ratio gap là 1,5−1=+0,5. Đổi mỗi score sang mean theo length cho gap 0,5−1=−0,5. Dấu margin có thể đảo, không chỉ gradient bị nhân một hằng số chung.

Nếu mọi completion đều cùng một length cố định thì một số phép mean có thể quy về rescale β; với lengths biến đổi thì không suy như vậy cho toàn dataset. IPO, SimPO và các implementations có thể dùng objectives/normalizations riêng, cần ghi rõ loss branch. Đừng đổi mean vào code standard DPO vì quen SFT loss rồi vẫn gọi đó là cùng likelihood derivation. [PG5](lesson:pg-weighting) giải thích weighting ở cấp token/prompt/batch rộng hơn.

## Truncation có thể thay chính nhãn đang học

Nếu label được gán cho full response nhưng pipeline cắt mất đoạn cuối, model đang tối ưu preference của một event khác event người chấm đã thấy. Hai responses có thể thành cùng prefix sau truncation nhưng vẫn giữ chosen/rejected labels đối nghịch; khi text events giống nhau, standard DPO margin không thể học một ordering khác 0. Nếu cắt prompt khác nhau giữa hai branches, điều kiện Z(x) khử cũng đã bị phá. Có thể thiết kế một truncation/partial-response protocol riêng, nhưng phải ghi rõ thay vì giữ âm thầm nhãn full answer.

Một dataset explicit prompt giúp phát hiện prompt mismatch và kiểm common-prefix extraction. Với chat nhiều turns, xác định phần nào là conditioning, phần nào thuộc completion được so; role markers, generation prompt và special tokens đều tham gia. Reference phải chấm đúng token sequence/positions đó. Chưa cần train mới có thể lập bảng alignment bằng tay cho một pair có EOS/PAD, shared prefix và một response bị cắt.

## Frozen reference khác tắt adapter bất kỳ

q là distribution neo đã chọn, không chỉ một object Python cùng kiến trúc. Actor có thể khởi tạo từ SFT checkpoint rồi thêm adapter DPO mới; trong một thiết kế như vậy, tắt adapter mới có thể khôi phục SFT base đúng ý định. Nếu SFT weights chỉ nằm trong một adapter bị tắt cùng lúc, base trần có thể không còn là reference muốn giữ. Các thiết kế giữ một adapter reference frozen hoặc merged checkpoint cần được mô tả riêng.

Ở source TRL đã ghim trong bài, nhánh adapter mới và nhánh retrain pretrained adapter có cách lấy reference khác nhau; có cả version-dependent fallback. Đây là bằng chứng phải đọc branch thật, không là quy tắc mọi phiên bản luôn tắt mọi adapter. `eval()` và `no_grad()` cũng là hai trục khác nhau: mode đổi stochastic layers, còn gradient mode quyết định graph. Actor forward cho loss vẫn cần gradient; reference scores có thể tính frozen theo recipe.

## Cache và cấu hình phải truy nguyên được

Raw reference log-probs có thể precompute khi reference/input/scoring contract cố định. Cache key cần reference weights/adapter state, token IDs và conditioning, tokenizer/template version, mask/EOS/truncation, dtype/mode và cấu hình score liên quan. Đổi β không tự làm raw q log-probs cũ sai vì β áp vào loss sau đó; đổi reference checkpoint hoặc actual scored events thì cần xét lại cache. Cached actor scores từ initialization không thay cho recompute current actor sau các updates.

Một run nên lưu pair ID, prompt/candidate-source version, reward/annotator metadata, reference identity, loss branch, β và token/pair reduction. Source TRL pin trong tài liệu là đoạn code đã đọc, không là kết quả trainer đã chạy hoặc một lockfile mọi dependency. Lab dùng synthetic IDs và selected log-probs để tính masks/sums/margin, không chạy tokenizer, attention, adapter hoặc model. Bài tập là thay length, shared prefix và reference state, rồi chỉ ra tensor/cache/assumption nào đổi trước khi nối framework.

# dpo-coverage
## Offline loss ràng buộc điều gì đã được quan sát?

Standard DPO tối ưu likelihood của một dataset pairs đã có trong vòng đang xét. [HF5](lesson:hf-selection) đã nêu margin tăng chưa chứng minh generation quality tăng; [HF2](lesson:hf-reward) đã có comparison-graph offsets. Bài này chuyển những giới hạn ấy sang normalized policy probabilities, giúp hiểu vì sao cùng pair loss có thể đi với hành vi rất khác và vì sao β không tự giải missing coverage.

Giữ một prompt, finite candidate universe Y và reference q dương. Vẽ graph có một node cho mỗi candidate, một edge khi có comparison được quan sát; hướng/nhãn chứa observed preference, còn connectivity ở đây xét graph vô hướng của các cặp được so. DPO margin trên edge A/B chỉ ràng buộc βlog(πA/qA)−βlog(πB/qB). Nó không trực tiếp đo task reward của từng node hoặc gắn một absolute quality scale vào toàn graph.

## Offset theo prompt khác offset theo component

Nếu population comparisons đủ, nhất quán Bradley–Terry và graph connected trên universe đang xét, relative scores có thể xác định tới một common offset; q và normalization chuyển các ratios thành một policy. Nhưng connectivity chỉ là một điều kiện nhận dạng, không tự bảo đảm finite empirical maximum likelihood tồn tại, optimization tìm được nó hay model neural biểu diễn được. Dataset toàn hard wins một chiều còn có vấn đề separability riêng.

Nếu graph có hai components không có cross-comparisons, mọi scores trong một component có thể cộng cùng một constant mà internal margins vẫn giữ. Trong policy parameterization, điều này tương ứng thay relative mass giữa components rồi normalize thích hợp; observed within-component ratios không đủ chọn mass đó. Neural parameter sharing, initialization hoặc thêm loss khác có thể chọn một nghiệm, nhưng chúng là inductive bias/regularization, không phải các labels mới mà dữ liệu chưa cung cấp.

## Cùng pair loss, unseen probability khác rất xa

Cho q uniform trên A,B,C, dataset chỉ có A thắng B, β=1. Xét πt=[2t;t;1−3t], với 0<t<1/3. Tỷ lệ A/B luôn bằng 2, nên DPO margin luôn ln2 và loss luôn ln(3/2)≈0,4055. t=0,30 cho probabilities [0,60;0,30;0,10]; t=0,03 cho [0,06;0,03;0,91]. Cả hai là distributions dương, chuẩn hóa trên cùng universe và có cùng objective value cho dữ liệu đang xét.

Không có nhãn nào trong dataset này nói C tốt hay xấu. Nếu task utility thật là [1;0;−1], expected utility lần lượt là 0,50 và −0,85; đó là metric chúng ta đặt thêm để minh họa, không phải dữ liệu mà DPO được thấy. Ví dụ không chứng minh mọi DPO run sẽ dồn mass vào C; nó chứng minh observed pair loss không đủ loại khả năng ấy trong model family này. Evaluation sinh responses và thêm coverage có vai trò khác với nhìn train margin.

$$\pi_t=(2t,t,1-3t),\quad m(A,B)=\log2,\quad\ell(A\succ B)=\log(3/2)$$

## Chosen likelihood và implicit reward không phải utility độc lập

Trong ví dụ trên, cả πA và πB có thể giảm mười lần mà pair margin không đổi. Nếu B giảm mạnh hơn A, margin còn có thể tăng trong khi chosen likelihood giảm. Implicit rewards cũng có thể đổi offset trên observed component khi mass chuyển sang C. Vì vậy không đồng nhất `rewards/chosen` với một calibrated human reward hoặc đọc rewards/margins như absolute policy quality.

Ngược lại, thêm auxiliary SFT trên chosen, explicit distribution penalties hoặc dữ liệu từ C sẽ thay objective/constraints và có thể chọn mass khác. Đó là những thiết kế có thể nghiên cứu, không phải chi tiết không đáng báo. Một run dùng combined losses không được quy toàn bộ tiến bộ cho standard DPO nếu không có đối chứng phù hợp. [DP2](lesson:dpo-gradients) cũng phân biệt dấu score derivative khỏi tác động của shared parameters sau step.

## Reference support khác data coverage

Nếu q(y)=0 mà π(y)>0, KL(π||q) không hữu hạn trên event ấy. Trong reward-to-policy derivation với support bị chặn, optimum chỉ xét support được phép. Thêm một floor vào q sẽ đổi reference/objective; đó không phải thu thêm preference labels. Ngược lại, q dương về mặt lý thuyết trên một completion không có nghĩa dataset đã có comparisons hữu ích cho nó. Hai khái niệm support của distribution và độ phủ supervision phải được ghi riêng.

Trong softmax hữu hạn, probabilities lý thuyết thường dương nhưng có thể rất nhỏ; hard masks, constrained decoding hoặc numerical underflow tạo thêm khác biệt thực tế. Candidate generator có thể không bao giờ khám phá những kiểu errors policy mới sinh. Resample/relabel on-policy hoặc mở rộng domains có thể bổ sung tín hiệu, nhưng không tự bảo đảm nhãn đúng hay tiết kiệm chi phí. [O1](lesson:orl-intro) và HF5 cung cấp nền về distribution shift/offline protocols.

## Hard labels và empirical separability

Với chỉ một edge A thắng B lặp lại và model cho margin tăng tùy ý, softplus(−m) giảm về 0 khi m tiến tới dương vô hạn. Có thể làm điều đó bằng cách đẩy πB về 0; β>0 trong margin không tự tạo một finite optimum cho mọi empirical dataset. Trong universe chỉ có A/B và q uniform, policy [1−ε;ε] cho loss tiến về 0 khi ε về 0 với mọi β hữu hạn dương, trong khi KL tới q tiến về ln2.

Điều này không mâu thuẫn optimum full-support của một fixed finite reward đã biết ở DP1. Preference likelihood ở đây đang cho phép estimated reward gap tăng không giới hạn để fit deterministic observed labels; reward không còn cố định ở một finite value cho trước. Dữ liệu ít có thể tình cờ toàn wins ngay cả khi true preference probability chỉ là 0,8. Regularization, early stopping, soft labels hoặc một objective khác có thể thay cách xử lý, nhưng mỗi lựa chọn có assumptions và trade-offs riêng.

## Từ phản ví dụ tới thiết kế dữ liệu/đánh giá

Không cần annotate mọi completion của LLM để phương pháp có ích; inductive generalization có thể chuyển tín hiệu sang responses mới. Nhưng một finite-data theorem hoặc một train loss không chứng nhận chất lượng toàn universe nếu thiếu assumptions. Hãy nêu population tasks muốn phục vụ, candidate-source coverage, disconnected/duplicate components và metric độc lập. Giữ train/validation/test tách theo prompt hoặc source family phù hợp để các variants của cùng pair không rò qua splits.

Lab tính family πt, connected components và separable two-action curve bằng finite arithmetic. Nó không train hoặc đo failure rate của model thật. Bài tập là thêm một edge B/C vào graph, chọn một stochastic preference rate và suy constraint mới lên policy ratios; sau đó nói điều gì vẫn chưa được nhận dạng nếu còn candidates ngoài graph. Một hồ sơ tốt phân biệt rõ loss fit, coverage, generalization và deployment utility, thay vì coi chúng là một con số.
