# roadmap
## Chọn đường học bằng bài làm, không bằng tuổi hay chức danh
Bắt đầu bằng sáu câu chẩn đoán dưới đây, tự thử trước khi mở lời giải. Mục tiêu là tìm prerequisite cần học bù; thời gian làm hoặc số điểm tự chấm không dự báo một buổi phỏng vấn. Mỗi câu cần lời giải thích, phép tính hoặc đoạn code đủ để người khác kiểm tra. Nếu chỉ nhận ra đáp án sau khi đọc, ghi “cần gợi ý”, không ghi như đã tự giải được.

- Hình học: chiếu b=(2,0) lên span của a=(1,2). Giải thích vì sao residual vuông góc với a.
- Giải tích: logits[0,log2,0], target class1. Tính xác suất, cross-entropy và gradient theo logits.
- Xác suất: bốn thành công, một thất bại với prior Beta(2,2). Phân biệt MLE, posterior mean và sai số Monte Carlo khi lấy mẫu posterior.
- Tensor/Transformer: với x[B,T,D], chỉ ra shape QKᵀ và vị trí cần causal mask. Đổi token cuối có được làm logits đầu đổi không?
- RL: advantage âm và ratio1,3, epsilon0,2. Clipped surrogate có làm ratio thực tế trở thành1,2 không? Giải thích hướng gradient.
- Thực nghiệm: sáu model train cùng số bước nhưng kích thước khác nhau có chứng minh compute-optimal scaling không? Thiếu những số đo nào?

Đối chiếu sau khi đã thử: projection là(0,4;0,8), residual(1,6;−0,8); softmax[¼,½,¼], loss log2, gradient[¼,−½,¼]; posterior Beta(6,3), mean⅔ còn MLE0,8. Attention scores có[B,H,T,T] cho self-attention thông thường; future token không được tác động prefix logits trong eval với cùng prefix. Ở case RL, min chọn−1,3 nên vẫn có tín hiệu giảm ratio quá cao; clip không sửa trực tiếp xác suất. Scaling cần ít nhất N,D, token thực tế, compute/protocol và thiết kế so sánh, không chỉ số bước.

Đường nền tảng: [B1](lesson:b-linalg) → [B7](lesson:b-calculus) cùng [F1](lesson:g1-prob)/F2 → P1/P2 → N1/N2 → F6/F7/N5; thêm CL1–CL3 để có nền ML rộng. Đường đi nhanh tới MOPD cho người đã vững prerequisite: B2/F6/F7/F8 → R1/R2/R3/R4/R10 → Chương2/3/4/6 → MR2/MR9. Chọn theo bài làm, không bắt người đã biết hoàn thành lại mọi bước cơ bản.

Đường research nối D5/MR9/MR10 với một câu hỏi có thể bác bỏ và một artifact tái lập. Hai nhánh CNN và Transformer có thể học song song sau nền toán; CL1–CL3 hữu ích nhưng không bị đặt làm cửa chặn tới MOPD. Trong mỗi nhánh, phần CPU nhỏ dùng để hiểu hợp đồng và phép tính; lab GPU là phần mở rộng có cấu hình và trạng thái chạy riêng.

## Thẻ năng lực cho mọi cụm bài
Một thẻ gồm năm dòng: giải thích cơ chế bằng lời của mình; dựng lại công thức và giả định; viết implementation theo đặc tả; tìm và sửa lỗi có chủ ý; giải một biến thể chưa thấy. Với mỗi dòng, tự ghi0 nếu chưa có bằng chứng,1 nếu làm khi xem lời giải,2 nếu làm độc lập và giải thích được,3 nếu làm được biến thể và nêu giới hạn. Đây là rubric hoạt động của khóa, không phải thang đo năng lực đã được hiệu chuẩn.

Không cộng năm dòng thành nhãn “mastered”. Ví dụ code chạy đúng nhưng không giải thích được mask cần một bài dự đoán tương lai/nhìn trộm; hiểu công thức nhưng sai reduction cần tính một batch tay. Sau một khoảng giãn, làm lại với shape hoặc số liệu khác, ghi mức trợ giúp đã dùng và sửa đúng dòng còn yếu. Các quiz và nút tiến độ tiếp tục ghi nhận việc đã làm, không tự chứng nhận các bằng chứng này.

# b-linalg
## Hình chiếu: một bài toán nhỏ nối thẳng tới least squares
Cho a=(1,2), b=(2,0). Mọi vector trong span(a) có dạng wa. Chọn w để ||wa−b||² nhỏ nhất; đạo hàm theo w cho w=(aᵀb)/(aᵀa)=2/5. Prediction là(0,4;0,8), residual b−wa=(1,6;−0,8), và aᵀresidual=0. “Khớp nhất” ở đây nghĩa là residual vuông góc với không gian prediction có thể tạo; không phải prediction phải đi qua mọi điểm.

Với A có nhiều cột, least squares chiếu b lên column space của A. Nếu A rank-deficient, prediction tối ưu vẫn được xác định duy nhất theo hình chiếu Euclid nhưng hệ số có thể không duy nhất: thêm vector trong null space không làm Aθ đổi. Ví dụ A=[[1,2],[2,4]] có null vector(−2,1). Hãy kiểm A·(−2,1)=0 trước khi nói một mô hình có nhiều tham số hơn là có nhiều hướng hành vi độc lập hơn.

Không dùng nghịch đảo AᵀA như mặc định trong code; hệ có thể suy biến hoặc condition number xấu. Lab mới dùng least squares qua thư viện và kiểm điều kiện trực giao của residual. Tiếp theo hãy xoay toàn bộ hệ tọa độ bằng ma trận trực giao: khoảng cách và ý nghĩa hình chiếu giữ nguyên; scale riêng một trục sẽ đổi bài toán tối ưu. Cầu nối tới LoRA là khả năng biểu diễn trong không gian con, không phải low rank tự giới hạn độ lớn update.

# g1-prob
## Một dữ liệu, ba câu hỏi: likelihood, posterior và Monte Carlo
Dùng cùng chuỗi bốn thành công, một thất bại. Bernoulli likelihood cho p là p⁴(1−p), và MLE bằng4/5. Với prior Beta(2,2), posterior là Beta(6,3), mean6/9=2/3. Hai đáp số khác nhau không phải do Monte Carlo sai: chúng trả lời hai câu hỏi ước lượng khác, với thông tin và tiêu chuẩn lựa chọn khác nhau. Hãy chỉ rõ đại lượng đang tối đa hóa hoặc đang lấy kỳ vọng trước khi so số.

Nếu dùng draws từ posterior để ước lượng posterior mean, độ lệch chuẩn của draws mô tả độ bất định của p dưới posterior, còn standard error của sample mean nhỏ đi theo căn số draws khi lấy mẫu iid. Tăng số draws không làm dữ liệu thật cung cấp thêm bằng chứng; nó chỉ giảm sai số tính xấp xỉ một posterior đã cố định. Trong MCMC còn cần xét tự tương quan/effective sample size, không thay trực tiếp số draws thô vào công thức iid.

Tự giải: dự đoán điều gì đổi khi prior thành Beta(1,1), khi quan sát thêm một thất bại, và khi chỉ tăng số posterior draws gấp4. Đáp án đầu cho posterior Beta(5,2), mean5/7; trường hợp thêm thất bại từ prior ban đầu cho Beta(6,4), mean0,6; tăng draws gấp4 không đổi posterior và làm Monte Carlo SE xấp xỉ giảm nửa dưới iid. Cùng logic này giúp tách thêm evaluation samples khỏi thêm training data trong RL.

Xem [lab projection/posterior ở B1](lesson:b-linalg) để thực hành cùng dữ liệu và tách posterior SD khỏi Monte Carlo SE.

# math-dist
## Posterior uncertainty không phải reward noise
Với posterior Beta(6,3), mean p=2/3 và variance của p bằng6·3/(9²·10)=1/45. Đó là uncertainty về tham số. Một lần reward Bernoulli mới sau khi tích phân posterior có xác suất thành công2/3, variance predictive bằng2/9. Theo luật total variance, predictive variance gồm E[p(1−p)] và Var(p); không được dùng variance posterior nhỏ để khẳng định reward tiếp theo gần như tất định.

Bài tự giải là tính E[p(1−p)]=2/9−1/45=1/5 rồi cộng lại. Khi posterior rất tập trung quanh p≈0,5, uncertainty về p có thể nhỏ nhưng reward noise vẫn lớn. Khi dùng confidence bonus, Thompson sampling hoặc chọn prompt RL, cần nói nguồn bất định nào đang được đo. Lab xác suất chung cho B1/F1/M1 in riêng posterior SD và Monte Carlo SE để người học thấy hai số có ý nghĩa khác nhau.

Phần [lab chung tại B1](lesson:b-linalg) in các đại lượng riêng; tự tính các giá trị kỳ vọng trước khi mở code.

# g1-backprop
## Đọc mỗi đường đạo hàm và tự bảo vệ trước lỗi detach
Trước khi chạy autograd, vẽ graph với node nào phụ thuộc θ và node nào được coi là dữ liệu cố định trong bước tối ưu. Với logits Wh, gradient theo W và h đều có vai trò; detach h là một thiết kế thay objective cập nhật đối với phần mạng tạo h. Với target hoặc advantage tính từ model, giữ hay bỏ đường gradient cũng phải là quyết định có giải thích, không phải mẹo để hết lỗi runtime.

Dùng [B7](lesson:b-calculus) để đọc backprop như VJP: gradient đầu ra đi qua Jacobian chuyển vị của từng phép toán, cộng các đóng góp khi một tensor được dùng nhiều lần. Lab CNN làm rõ điều này ở cửa sổ chồng lấp: cùng pixel/kernel nhận nhiều đóng góp nên phải cộng dồn. Weight tying trong Transformer cũng là một Parameter được dùng ở nhiều vị trí; kiểm gradient tổng thay vì giả định mỗi tên module có một bản trọng số độc lập.

# g1-grad
## Một phép kiểm gradient phải khớp đúng hàm đang cập nhật
Trước khi so sai phân hữu hạn, hãy viết expectation và các đại lượng được giữ cố định. Nếu code lấy rollout cũ rồi detach advantage, hàm scalar dùng làm oracle phải giữ đúng rollout và advantage đó. Tính lại advantage sau mỗi perturbation tham số sẽ kiểm một hàm khác. Ngược lại, nếu muốn gradient đầy đủ của objective có policy-dependent sampling, phải tính cả đường distribution; xem phản ví dụ hai bước ở MR2.

Bài chuyển giao: giải thích tại sao cùng một scalar loss ở θ hiện tại có thể đi kèm backward khác nhau khi có stop-gradient. Đáp án nằm ở computational graph, không chỉ giá trị số. Dùng B7 cho product rule và R3/R4 cho các surrogate cụ thể; tự chỉ ra đâu là một identity, đâu là estimator và đâu là một lựa chọn cập nhật cục bộ.

# g1-optim
## Gradient đúng vẫn cần bước cập nhật có thể giải thích
Tại θ, gradient cho dự đoán bậc nhất về loss; optimizer biến gradient và trạng thái lịch sử thành displacement thực. Với AdamW, momentum, preconditioner và weight decay có thể khiến hướng update khác negative raw gradient. Khi một bài lab thất bại, hãy in cả norm gradient và displacement, kiểm loss trước/sau trên batch cố định, rồi mới quy lỗi cho kiến trúc hoặc dữ liệu.

Bài tự giải dùng hồi quy ở B7: g=[−1,−4], nên plain GD với bướcη có thay đổi bậc nhất−17η. Nếu đo loss thật tăng khiη lớn, hãy tính thêm½ΔθᵀHΔθ. Việc giảmη để kiểm xấp xỉ cục bộ là một chẩn đoán, không chứng minh learning rate nhỏ luôn cho training tốt hơn trên mọi budget.

# pt-tensor
## Shape là một phần của lời giải
Trong CNN tự viết, hãy ghi x[N,C,H,W], weight[O,C,Kh,Kw] và output[N,O,Oh,Ow] trước khi cắt patch. Broadcasting có thể làm chương trình chạy nhưng cộng nhầm theo batch hoặc channel. Một cách tự kiểm hữu ích là cho từng trục kích thước khác nhau để lỗi axis không bị che bởi hai chiều cùng bằng nhau.

Trong attention, tensor[B,T,H,Dh] cần transpose thành[B,H,T,Dh] trước khi nhân. Sau transpose, view có thể không hợp lệ nếu layout không tương thích; contiguous hoặc reshape phải được chọn có hiểu biết. Đối chiếu với lab Transformer: mask có trục query/key riêng và cache làm hai độ dài khác nhau, nên một square mask cố định không đủ cho mọi bước decode.

# pt-train
## Vòng lặp nhỏ để hiểu cơ chế trước khi tăng dữ liệu
Lab mới tách một batch local cố định, một model CPU nhỏ và một optimizer. Hãy ghi loss ban đầu, zero_grad, backward, kiểm gradient hữu hạn rồi step; sau đó mới thử overfit batch. Đây là bài chẩn đoán khả năng truyền tín hiệu, không phải đo generalization. Nếu loss không giảm, kiểm nhãn, normalization, learning rate và tham số thực sự có trong optimizer trước khi thêm số lớp.

Checkpoint round-trip phải giữ cùng config và chế độ eval; so logits trên cùng token IDs với tolerance phù hợp. Cùng seed không tự bảo đảm mọi backend/kernel cho kết quả bitwise giống nhau. Các đường CPU, MPS và CUDA cần ghi riêng, không dùng việc có fallback CPU trong code để suy ra cấu hình GPU nặng đã được đo thời gian trên máy cá nhân.

# n-dl
## CNN từ tensor nhỏ: đọc phép toán trước khi đọc thư viện
Lab FashionMNIST phía trên hữu ích cho end-to-end training, nhưng hãy bắt đầu bằng ảnh2×2 và kernel2×2. Với ảnh[[1,2],[3,4]], kernel[[1,0],[0,−1]], stride1 và không padding, phép cross-correlation cho−3. Nếu bạn lật kernel như convolution toán học, sẽ ra dấu khác. `Conv2d` thường dùng quy ước cross-correlation; tên gọi quen thuộc không thay được việc đọc công thức.

Với ảnh H×W, kernel Kh×Kw, stride S và padding P, kích thước đầu ra theo mỗi chiều là floor((H+2P−Kh)/S)+1. Phần lẻ có thể bị bỏ; không giả định mọi phép chia đều nguyên. Một filter dùng cùng trọng số ở các vị trí tạo weight sharing. Tính translation equivariance cần xét boundary, padding, stride và sampling grid; pooling/stride có thể phá tính tương đương với dịch một pixel.

## Backward là cộng các đóng góp từ cửa sổ chồng lấp
Nếu output là tích vô hướng patch và kernel, gradient theo patch là upstream scalar nhân kernel; gradient theo kernel là upstream scalar nhân patch. Các cửa sổ dùng chung pixel và cùng kernel nên phải dùng cộng dồn. Lỗi gán bằng thay cho cộng bằng vẫn có thể tạo output đúng và backward sai. Hãy chọn một ảnh có vùng overlap và upstream gradient không đều để lỗi không bị che.

Max pooling chọn giá trị lớn nhất trong cửa sổ; ở điểm không có tie, gradient đi về vị trí thắng. Khi có nhiều maxima, hàm không khả vi theo cách cổ điển và implementation phải chọn một subgradient convention. Lab chọn phần tử đầu theo thứ tự flatten, ghi rõ thay vì gọi mọi kết quả khác ở tie là sai. Đối chiếu output và gradients với oracle PyTorch bằng float64 trên các input ngẫu nhiên tránh tie trước.

## Ba mức bài tập và bài chuyển giao
Mức có hướng dẫn: đọc code tham chiếu, chú giải shape/loop và giải thích vì sao weight không bị lật. Mức điền chỗ trống: mở `exercises/cnn_faded.py.txt`, hoàn thiện padding, output shape và patch. Mức độc lập: chỉ dùng đặc tả NCHW để viết forward/backward mới, rồi so kết quả với reference mà không chép cách tổ chức vòng lặp. Các file nằm trong `labs/implementation_v5/`.

Tự tìm ba lỗi chủ ý: đổi Oh thành Ow khi ảnh không vuông; dùng assignment thay accumulation trong dw; crop gradient bằng padding:-padding khi padding=0 làm ra mảng rỗng. Bài chuyển giao thêm stride2 hoặc kernel chữ nhật, dự đoán shape và pixel nào không đóng góp. Chỉ sau khi giải thích được các trường hợp này mới quay lại accuracy của MLP/CNN; thắng trên một dataset không chứng minh CNN luôn hơn mọi kiến trúc khác.

# g1-attn
## Từ công thức attention tới một hợp đồng có thể kiểm tra
Giữ rõ bốn trục batch, head, query position và key position. Với self-attention full prefix, Q/K/V có[B,H,T,Dh], scores[B,H,T,T], softmax theo key. Hệ số chia là căn Dh, không phải căn D của cả residual stream. Các Q/K logits thay scale làm softmax thay độ sắc; một tensor có đúng shape không cho biết bạn đã dùng đúng trục normalize.

Reference đơn giản là tính từng query/key dot product bằng vòng lặp trên input nhỏ; implementation vector hóa phải cho cùng output khi cùng mask và precision. Với causal attention, perturb token tương lai phải giữ nguyên logits ở vị trí trước nó trong model xác định ở eval. So một output cuối cùng không đủ bắt future leakage, vì cuối sequence có thể hợp lệ nhìn toàn prefix.

## Causal mask khi cache có chiều dài khác query
Sau khi có cache length L và nhận T token mới, query positions là L,…,L+T−1, còn key positions là0,…,L+T−1. Cấm key_position>query_position. Dùng một tam giác T×T như lúc training sẽ bỏ qua keys trong cache hoặc cấm sai các vị trí. Lab Transformer hỗ trợ cả decode một token và cached chunk nhiều token để người học đối chiếu với full-prefix computation.

Bài độc lập là tự viết attention theo đặc tả, không nhìn code tham chiếu, rồi giải thích ba lỗi: softmax nhầm query axis; scale theo D; và mask đảo chiều. Bắt đầu bằng dropout0, float64 CPU và context nhỏ để dễ chẩn đoán. Khi chuyển kernel/precision, cập nhật tolerance và giữ nguyên câu hỏi khoa học; không đòi mọi backend bitwise giống nhau hoặc kết luận cached decoding thay được mọi điều kiện của full recomputation.

Mở [lab mini-GPT ở N5](lesson:n-llm) để xem khung faded, reference và phép đối chiếu kernel attention.

# g1-block
## Một block tối thiểu, rồi mới thêm RoPE và GQA
Bản lab mới chọn pre-norm residual: x←x+Attention(Norm(x)), rồi x←x+MLP(Norm(x)). Baseline dùng learned positions; biến thể RoPE bỏ learned position embedding và rotate Q/K ở vị trí tuyệt đối. Đây là hai config có khai báo, không nói mọi Transformer dùng cùng norm, MLP hay cách mã hóa vị trí. Hãy đọc config trước khi so weights hoặc logits với một model khác.

Trong RoPE, code lab ghép các chiều chẵn/lẻ kề nhau. Upstream nanochat ở SHA đã ghim dùng một convention khác; cả hai có thể tạo cơ chế vị trí tương đối nhưng checkpoint không hoán đổi trực tiếp nếu không biến đổi tương ứng. Không tự đồng nhất tên RoPE với mọi chi tiết triển khai. Tự suy vì sao cùng dịch cả vị trí query/key giữ dot product tương đối trong setting rotary chuẩn, rồi kiểm boundary/context thực tế riêng.

GQA dùng ít KV heads hơn query heads, với số query heads chia hết cho KV heads trong implementation này. Cache lưu Hkv heads; việc repeat phục vụ matmul không có nghĩa phải lưu H query-head copies. Mỗi head query chia sẻ K/V theo nhóm đã định, còn output projection ghép thông tin trở lại D. Bài chuyển giao tính số phần tử cache tỷ lệ với layers×2×B×Hkv×T×Dh và chỉ ra phần nào đổi khi tăng batch/context.

## Weight tying là một lựa chọn, không phải mặc định của mọi repo
TinyGPT của khóa chia sẻ token embedding và output weight để minh họa một Parameter có hai vai trò. Source nanochat được ghim ở ngày đọc ghi rõ embedding và lm_head không tied. Vì thế khi đối chiếu N5 với nanochat, hãy so cơ chế và giải thích khác biệt, không kỳ vọng copy state_dict hoặc mọi gradient phải giống nhau. LayerNorm/GELU trong bản nhỏ cũng không được mô tả là toàn bộ recipe của upstream.

Bài tự giải: tách tied weights thành hai Parameters, đếm phần tăng và giải thích gradient nào trước đây được cộng vào cùng tensor. Sau đó đổi learned positions sang RoPE và kiểm cache với position offset đúng. Một implementation “từ đầu” có giá trị khi bạn giải thích được mỗi quyết định và giới hạn, không phải khi nó trùng mọi thủ thuật của một codebase lớn.

Mở [lab ở N5](lesson:n-llm), chọn learned positions hoặc RoPE/GQA theo config khai báo rồi giải thích khác biệt.

# n-llm
## Xây một mini-GPT từ đặc tả, rồi theo một batch tới loss
Dùng `transformer_from_scratch.py` cho cấu hình CPU nhỏ: token embedding, position mechanism được chọn rõ, một vài block, norm và output head. Dữ liệu local chỉ cần đủ để tạo một batch next-token. Inputs lấy sequence bỏ token cuối, targets lấy sequence bỏ token đầu; không dịch nhãn lần nữa trong hàm loss của lab. Khi dùng API model khác có internal shifting, phải đọc hợp đồng API thay vì mang thao tác này sang nguyên xi.

Ba mức thực hành là đọc/chú giải lời giải, điền bản faded và tự viết theo đặc tả. Khi tự viết, phải giải thích shape ở mỗi tầng, vì sao labels khớp vị trí, và tensor nào cần gradient. Overfit một batch là chẩn đoán đường học; score trên batch đó không dùng làm validation. Sau đó checkpoint round-trip và so causal/full-prefix/cache; dữ liệu hoặc model đã thay config không còn là phép so tương đương.

## Đọc nanochat có một bảng sai khác bên cạnh
Lộ trình source ở SHA được ghim trong bài là tokenizer → data loader → GPT/loss → training loop → inference/evaluation → SFT/RL. Mỗi chặng nộp input/output, shape/dtype, mask, vị trí lưu trạng thái và một câu hỏi có thể phản biện. Bản TinyGPT của khóa là reference giảng dạy riêng; không gọi nó là bản sao nanochat hay dùng kết quả toy để gán chất lượng cho upstream.

Các khác biệt quan trọng đã đọc từ source: nanochat dùng RoPE, QK norm, activation ReLU bình phương, RMS normalization không có learnable scale trong hàm norm đó, và token embedding/head không tied. Chi tiết có thể thay theo SHA, nên bảng source pins là một phần của bài. Bài chuyển giao tốt là chọn một khác biệt, viết giả thuyết, kiểm hợp đồng trước, rồi mới thiết kế ablation chất lượng; không thay năm thứ một lần rồi gán kết quả cho RoPE.

# g1-sampling
## Nhãn được dịch thì loss mask cũng phải đi cùng target
Trong chat SFT, một mask trên token gốc nói vị trí nào được giám sát. Nếu tự tạo inputs=ids[:-1] và targets=ids[1:], mask của target phải là raw_mask[1:]. Ví dụ raw mask[0,0,0,1,1] cho target mask[0,0,1,1]. Dùng raw_mask[:-1] làm model học nhầm vị trí dù tensors vẫn cùng shape. Tool outputs và user text thường cần chính sách giám sát riêng; đọc renderer thay vì giả định mọi token trong conversation đều là label.

Ở RL, hãy phân biệt attention mask, response/loss mask và mask xác định token do model thật sự sinh. Một marker role được chèn bởi template không tự là một action đã sampled; log-prob và reward alignment phải theo cùng token sequence. Lab tokenizer chỉ minh họa hợp đồng bằng IDs giả định và byte codec; nó không thay thế việc kiểm special-token policy của tokenizer thật hoặc xử lý untrusted marker text bằng renderer của hệ thống.

# rl-pg
## Từ REINFORCE đến một bản cập nhật đọc được từng tensor
Worksheet chung với R4/Chương2 bắt đầu bằng điều kiện đơn giản: dữ liệu nào sinh từ policy nào, reward có phụ thuộc tham số không và phần nào của graph được giữ cố định. Viết log-prob hiện tại từ logits bằng log_softmax rồi gather action đã chọn; các log-prob cũ là dữ liệu đóng băng. Nếu chỉ tạo một tensor tên logp nhưng không nối với policy, bạn chưa có một training update của policy ấy.

Suy công thức score-function và reward-to-go trước khi code. Sau đó thêm baseline độc lập action, hoặc một quy tắc group baseline có phân tích riêng; không tự gọi sample mean chứa chính action đang xét là baseline độc lập. Trong lab, advantage được detach để mô tả một surrogate update. Khi objective thật có thêm đường đạo hàm qua target hoặc state occupancy, phải nói rõ xấp xỉ; xem F3, B7 và MR2.

Theo tiếp [worksheet đầy đủ ở Chương2](lesson:grpo) sau khi tự dựng score term và baseline.

# rl-ppo
## Worksheet bốn case: clip chặn lợi ích ở đâu?
Lấy epsilon0,2. Với A=+1 và ratio1,3, surrogate min chọn1,2, nên phần này phẳng theo log-ratio. Với A=+1, ratio0,7, chọn0,7 và còn gradient. Với A=−1, ratio1,3, chọn−1,3 và còn gradient kéo giảm probability của action bất lợi. Với A=−1, ratio0,7, chọn−0,8 và phẳng. Đây là bốn case của surrogate, không có thao tác cưỡng chế policy probabilities vào dải.

Lab in đạo hàm theo một tọa độ log-ratio độc lập cho bảng case. Phần batch thật tính log-prob bằng logits chuẩn hóa hai action và giữ old selected-action probabilities hợp lệ. Hai cách quan sát được đặt tên riêng để không hiểu một scalar log-ratio dương là log-probability dương. Nếu parameters được chia sẻ, các token khác và optimizer vẫn có thể làm ratio ở token phẳng thay đổi.

## Một batch có đáp án tay, kể cả padding
Hai responses cùng prompt nhận rewards[1,0]. Với population std0,5, group advantage là[+1,−1]. Mỗi response có hai valid tokens với ratios[1,3;0,7], token thứ ba là padding. Positive surrogate là[1,2;0,7], mean0,95; negative surrogate[−1,3;−0,8], mean−1,05. Mean theo responses là−0,05, nên policy loss âm surrogate bằng+0,05 khi beta=0. Đây là loss tại batch đã đặt, không phải hiệu năng của thuật toán.

Điền token padding bằng giá trị hữu hạn lớn và chứng minh loss/gradient không đổi trong hợp đồng của lab. Mask không tự sửa NaN/Inf đã sinh trước đó; với pipeline thật, phải giữ phép tính hợp lệ và xử lý padding trước các thao tác có thể tràn. Nếu độ dài responses khác nhau, mean mỗi response rồi mean batch khác global mean trên valid tokens. Cả hai có thể là thiết kế có chủ đích; hãy ghi reduction trong công thức và code, không coi khác biệt là “chỉ một hệ số” khi độ dài thay đổi theo dữ liệu. Empty response cần policy rõ thay vì chia0.

Mở [worksheet và bản faded ở Chương2](lesson:grpo) để viết loss từ đặc tả trước khi đọc reference.

# rl-actor-critic
## Bootstrap mask và trace mask nhìn trên một buffer cụ thể
Row timeout có reward1, old value0, giá trị final observation4 và gamma0,9 cho delta4,6 khi timeout chỉ là cắt dữ liệu của task tiếp diễn. Row sau thuộc episode mới, terminal với reward100 và old value0 nên delta100. Bootstrap của row timeout có thể dùng final observation, nhưng trace phải dừng ở boundary; không dùng reset observation của episode mới làm next-state value.

Giữ trace mask0 cho advantage tại row timeout là4,6. Nếu nối nhầm, lambda1 cho94,6 còn lambda0,5 cho49,6. Hai kết quả khác nhau vì gamma×lambda là hệ số truyền trace, không phải vì một phép tính bị làm tròn. Lab chung PPO/GRPO cho cả hai lambda để người học đối chiếu. Khi đổi định nghĩa task khiến time limit là termination thật, bootstrap mask cũng đổi; không áp quy tắc timeout máy móc.

Dùng recursion ngắn trong [worksheet Chương2](lesson:grpo) để tự đối chiếu trace boundary với hai giá trị lambda.

# grpo
## Tự trả lời “vì sao GRPO?” bằng trade-off có điều kiện
Trong DeepSeekMath, GRPO thay learned critic bằng so rewards của các responses cùng prompt nhằm giảm tài nguyên cho critic. Điều đó không làm rollout miễn phí: group lớn vẫn tăng generation, reward computation và có thể tăng memory ở các phần khác. Câu trả lời tốt phải cân đối critic cost, số mẫu và chất lượng tín hiệu trong setting cụ thể, không nói GRPO luôn nhanh hơn hoặc tốt hơn PPO.

Dựng lại worksheet từ R3/R4: đầu tiên viết score term, tiếp theo chọn cách tính advantage, cuối cùng áp ratio/clipping, mask, reduction và KL đã khai báo. Với nhóm reward đồng hạng, centered reward advantage bằng0; KL hoặc auxiliary terms vẫn có thể cập nhật policy. Với G=1, không có so sánh tương đối trong nhóm: lab khóa signal bằng0, còn một số upstream chọn fallback khác. Phải đọc code/config và ghi khác biệt, không suy behavior từ tên GRPO.

## Bản giảng dạy và bản framework phải có bảng đối chiếu
Worksheet dùng population std để ví dụ[1,0] cho advantage[1,−1]. Hàm `compute_grpo_outcome_advantage` ở SHA verl đã ghim dùng `torch.std` với correction mặc định, cộng epsilon và có branch singleton đặt mean0/std1. Vì vậy case hai phần tử cho độ lớn xấp xỉ1/√2; singleton có thể giữ score thay vì bị khóa0. Đó là mô tả của hàm được đọc, không khẳng định mọi đường trainer/config của verl gọi cùng branch.

Bài tự giải: viết vì sao normalization làm group mean/std phụ thuộc chính sampled outcomes; phân biệt với một baseline action-independent cố định. Sau đó đối chiếu U1 và U8–U19: task dài hoặc sparse reward có thể khiến critic đáng chi phí. Bằng chứng cần là controlled comparison khóa rollout budget, prompts, reward và eval, chứ không phải học thuộc câu “bỏ critic tiết kiệm memory”.

# u-drgrpo
## Giữ nguyên loss nào khi làm ablation normalization?
Bắt đầu từ worksheet có ghi rõ population/sample std, epsilon và response/token reduction. Muốn đo ảnh hưởng của bỏ std normalization, chỉ đổi bước đó trong nhánh ablation; đừng đồng thời đổi group size, max generation length và reward shaping. Nếu không, một chênh lệch chất lượng không chỉ ra được normalization là nguyên nhân.

Hãy nộp một bảng gồm công thức, tên tensor, reduction và mapping sang code/config cụ thể. Đặt bên cạnh case reward đồng hạng và singleton để thấy “không chia std” không tự quyết định mọi fallback. Dữ liệu có nhiều độ dài cần báo phân phối length cùng metric; một average loss đơn lẻ khó phát hiện bias phụ thuộc độ dài hoặc prompt difficulty.

# u-value
## Bảo vệ quyết định dùng critic bằng một phép so có kiểm soát
Đếm riêng chi phí training critic, inference value và rollout group thay vì chỉ đếm số mô hình. Một critic có thể đáng dùng khi nó cung cấp temporal credit hoặc giảm variance hữu ích trên task dài; critic sai cũng có thể đưa bias qua bootstrap. Nếu chỉ dùng baseline có điều kiện phù hợp thì câu hỏi bias khác với khi dùng value làm target, nên phải nói đúng vai trò.

Bài chuyển giao từ worksheet là giữ cùng token/interactions budget rồi so tín hiệu gradient, critic calibration và held-out return qua nhiều runs có thể thực hiện. Trước GPU, dùng một buffer nhỏ có reward cuối, timeout và đoạn observation để kiểm masks. Việc pass hợp đồng trên buffer nhỏ chỉ chứng minh phần hợp đồng đã kiểm, không chứng minh lựa chọn critic sẽ thắng model lớn.

# u-critic-map
## Bảng đọc thuật toán phải có cột estimator và hợp đồng dữ liệu
Khi thêm một critic method mới vào bản đồ, ghi state/history critic thấy, đơn vị token/chunk/macro-step, target MC/TD, bootstrap mask, trace mask và thông tin privileged. Đặt riêng câu “baseline” và “bootstrap” để không suy một phương pháp chỉ làm một trong hai. Map từng cột về công thức và đường code/config hoặc nguồn primary cụ thể.

Dùng worksheet R4/Chương2 làm bài đầu vào: cùng một tensor có tên advantage chưa chắc cùng estimator hoặc reduction. Bài tự giải là chọn một method trong bản đồ, tạo buffer ba rows có boundary rồi dự đoán điều gì có thể sai khi dùng nhầm GAE mask. Không tự báo “tái lập method” khi mới kiểm một recursion hoặc một bảng scalar.
