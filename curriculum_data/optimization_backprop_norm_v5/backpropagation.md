# bp-graph
## Backprop là thuật toán tính đạo hàm trên một graph

[B7](lesson:b-calculus) đã định nghĩa Jacobian/JVP/VJP và F5 đã có một scalar regression example. Bài này theo graph có nhiều đường dùng chung. Mỗi node lưu value được tính từ parents; scalar loss ở cuối đặt câu hỏi sensitivity theo inputs/parameters nào. Backprop áp local chain rules theo reverse topological order và cộng contributions. Nó không tự chọn objective, không lấy optimizer step và không chứng minh objective phù hợp nhiệm vụ.

Automatic differentiation khác symbolic differentiation của một công thức đóng và khác finite differences. AD tính derivative của operations trên graph đã thực thi, với floating-point operations và conventions đã chọn. Một program có loops/data-dependent branches có thể tạo graph khác ở mỗi forward. Với một branch cố định và local smoothness, derivative đi qua branch đang chạy; nó không tự đạo hàm decision boundary của một discrete sampler như CA3 đã cảnh báo.

## Adjoint là gradient nhận từ phía sau

Với node z, ký hiệu z̄=∂L/∂z cùng shape với z. Scalar L bắt đầu với L̄=1; node z=f(x) truyền x̄ cộng thêm J_f(x)ᵀz̄ theo column-vector convention. Từ “cộng thêm” quan trọng khi x có nhiều consumers. Có thể nhìn backward như một function nhận upstream cotangent và trả sensitivities cho từng input, không chỉ như một bảng derivatives luôn ngầm upstream bằng 1.

Với z=a+b, mỗi input nhận z̄; với z=ab scalar, a nhận bz̄ và b nhận az̄. Nếu a và b là cùng một variable x, cả hai contributions về x phải được cộng: derivative x·x bằng 2x. Đừng vì hai edges cùng trỏ một object mà giữ một edge hoặc overwrite accumulator; shared parameters/tied weights trong EM1/SF4 theo cùng nguyên tắc.

## Tính một graph có fan-out bằng tay

Đặt u=x², v=u², w=3u, L=v+w. Tại x=2, forward u=4,v=16,w=12,L=28. Backward: v̄=w̄=1; nhánh v đóng 2u=8 về u, nhánh w đóng 3, nên ū=11. Cuối cùng x̄=ū·2x=44. Suy trực tiếp L=x⁴+3x² cũng cho 4x³+6x=44.

Nếu overwrite ū bằng 3, gradient sẽ thành 12; nếu chỉ giữ nhánh v, thành 32. Sai số không thể sửa bằng learning rate vì đang dùng derivative thiếu paths. Để cùng một graph “gọn hơn” bằng cách reuse u là hợp lệ khi reuse đúng value; backward phải biết tất cả consumers đã đóng contributions trước khi đi tiếp về x.

Backpropagation through time cũng là quy tắc ấy trên graph được unroll: hₜ=fθ(hₜ₋₁,xₜ) reuse cùng Parameters qua steps. Với h₀=1,hₜ=a hₜ₋₁,T=2,L=h₂=a²,full derivative bằng2a. Nếu detach h₁ giữa hai chunks, tại a=2 gradient chỉ qua step cuối bằng2,thay vì4. Truncated BPTT cắt temporal credit paths để đổi compute/memory horizon;không là cùng derivative đầy đủ được tính rẻ hơn. BPTT qua differentiable dynamics cũng khác score-function policy gradient qua environment hộp đen.

## Vector output cần một câu hỏi scalar cụ thể

Cho y=f(x) có nhiều components. Một reverse pass với upstream u tính Jᵀu, tương ứng gradient của scalar uᵀf(x) khi u được coi cố định cho phép suy first-order này. Nó không tự trả toàn Jacobian. `autograd.grad` có grad_outputs để nêu upstream; mặc định implicit 1 chỉ phù hợp output scalar theo API conventions liên quan.

Ví dụ f(x₁,x₂)=(x₁x₂,x₁²+x₂), tại (2,3), J=[[3,2],[4,1]]. Với u=(2,−1), VJP=Jᵀu=(2,3); với u=(1,1), kết quả (7,3). Hai upstream choices hỏi hai scalar objectives khác. “Gradient của vector” mà không nêu aggregation/cotangent là chưa đủ thông tin.

$$\overline x=J_f(x)^\top\overline y,\qquad u^\top(Jv)=v^\top(J^\top u)$$

## Forward-mode và reverse-mode chọn theo bài toán

Một forward-mode seed v cho Jv; nó có thể là một direction tổng quát, không chỉ một coordinate basis. Một reverse-mode seed u cho Jᵀu. Muốn materialize toàn Jacobian bằng các basis seeds, thường cần số sweeps theo input dimension ở forward mode hoặc output dimension ở reverse mode. Scalar loss với nhiều parameters là trường hợp thuận lợi cho reverse mode; một vài input directions với nhiều outputs có thể hợp forward mode hơn.

Kết hợp hai modes hoặc reverse-over-reverse có thể tính higher-order products mà không dựng full Hessian. Chọn mode còn phụ thuộc operation support, memory và recomputation, không phải một theorem rằng chỉ reverse mode mới khả thi cho mọi ML problem. Một VJP identity đúng chưa đo latency hoặc peak memory trên accelerator.

## Backward cần primal values nào?

Nhân hai tensors cần inputs thích hợp để tính gradients; exp có thể reuse output. Engine có thể save tensors, recompute intermediates hoặc dùng fused backward. Không cần lưu mọi temporary của forward mãi mãi, nhưng cũng không thể overwrite một saved value rồi vẫn mong chain rule dùng value cũ. Memory trade-offs là implementation choices của cùng derivative specification khi recomputation giữ đúng function/state.

Dense matrix multiplication thường tạo hai matrix products trong backward nếu cả hai inputs cần gradients, nên “training khoảng ba lần forward” là compute heuristic trong một setting, không là constant của mọi model. Frozen inputs/weights, attention shapes, activation checkpointing, sparse/fused operations và optimizer overhead thay cost. Không lấy heuristic ấy làm measured runtime hoặc memory guarantee.

## Graph, stop-gradient và artifact

Đặt L=u²+3·stopgrad(u) với u=x². Forward tại x=2 vẫn bằng 28 nhưng ū chỉ còn 2u=8, nên x̄=32. Đây là một backward specification khác full derivative của x⁴+3x². Khi stop-gradient dùng có chủ đích trong target/surrogate, phải giữ đúng nó trong oracle hoặc derivation; so scalar values không phát hiện graph mismatch.

Lab chỉ tính supplied graphs, seeds và shared-edge sums; không là full autodiff engine hay PyTorch execution. Artifact gồm forward dependencies, values, saved quantities, upstream seed, reverse order, accumulators và factors held fixed. Hãy giải thích tại sao hai programs cùng scalar value có backward khác, rồi nối tới tensor rules ở BP2 và runtime state ở BP3.

# bp-tensor
## Shape là một phần của derivative specification

Scalar chain rule không đủ để port code nếu không biết tensor axes. Với scalar L và tensor X, gradient ∂L/∂X có cùng shape X và được định nghĩa bởi dL=⟨G_X,dX⟩_F. Trong matrix notation, inner product này bằng tr(G_XᵀdX). Có thể suy local backward bằng cách đưa differential về dạng ấy; không sửa transpose bằng trial-and-error cho tới khi code hết shape error.

Ta dùng X[N,D] lưu examples theo hàng, W[K,D] lưu output rows, b[K]. Affine forward Y=XWᵀ+b có shape[N,K], b được broadcast theo sample axis. Upstream G=∂L/∂Y cũng [N,K]. Biết shape vẫn chưa quyết định gradient values nếu loss reduction/masks chưa được nêu; cùng forward matrix có thể đi với nhiều scalar losses.

## Suy backward của affine layer

dY=dX·Wᵀ+X·dWᵀ+db broadcast. Thay vào dL=tr(GᵀdY), gom terms cho G_X=GW, G_W=GᵀX và G_b=Σ_nG_n:. Mỗi parameter row W_k nhận contributions từ mọi samples; bias cũng được reuse nên phải sum. Đây là cùng logic fan-out ở BP1 dưới matrix form.

$$\overline X=GW,\qquad \overline W=G^\top X,\qquad \overline b=\sum_nG_{n,:}$$

Với X=[[1,2],[3,4]],W=[[2,−1]],b=0, targets t=[1,1], predictions là[0,2]. Loss ½Σ_n(y_n−t_n)² bằng 1, upstream residual G=[−1,1]. Gradient W=[2,2], bias bằng0, còn X-gradient rows là[−2,1] và[2,−1]. Gradient bias0 do cancellation không có nghĩa b chưa tham gia graph hoặc mỗi per-example contribution đều0.

Nếu giữ cùng predictions nhưng đổi objective thành sum(y), upstream là[1,1], gradient W thành[4,6] và bias thành2. Vì vậy truyền toàn ones làm grad_outputs không là một “gradient mặc định” đúng cho mọi loss; nó chọn một linear combination cụ thể. Việc matrix dimensions khớp trong cả hai backward không giúp phân biệt objectives ấy. Hãy ghi scalar loss hoặc upstream seed cạnh mỗi phép tính tay.

## Broadcasting backward là sum về input shape

Broadcasting forward reuse cùng input value trên các expanded axes; backward cộng mọi contribution theo những axes ấy. Với a shape[2,1], b shape[1,3], z=a+b shape[2,3] và L=sum(z), gradient a là[[3],[3]], gradient b là[[2,2,2]]. Không trả upstream shape[2,3] cho cả hai inputs rồi coi reshape là đủ.

Nếu L=mean(z) trên cả sáu entries, upstream mỗi entry bằng1/6; gradients a thành½ mỗi row, b thành⅓ mỗi column. Denominator là số elements được scalar objective chấm, không mặc định batch size. Với masks/weights, backward của reduction cũng cần cùng validity/count policy; OP3 và SF3 nối điều này tới unequal-token accumulation.

## Reduction backward và elementwise rules

Sum backward broadcast upstream về các positions đã cộng; mean thêm chia đúng reduction count. Với z=x⊙y cùng shape, x̄=G⊙y và ȳ=G⊙x; nếu inputs broadcast, còn sum ngược về original shapes. Matrix product dùng contractions, không dùng cùng rule elementwise này chỉ vì cả hai viết dấu nhân trong pseudocode.

Transpose/permutation backward dùng inverse permutation; reshape/view backward đưa coordinates về layout logic gốc. Physical contiguity và aliasing ảnh hưởng implementation, chưa thay linear map được đặc tả. Gather/indexing có repeated indices tạo scatter-add ở backward, như EM1; duplicate references không được overwrite. Các integer indices thường không có ordinary real derivative qua quyết định chọn index.

## Coupled outputs không có diagonal-only derivative

Softmax pᵢ=exp(zᵢ)/Σexp(zⱼ) có J=diag(p)−ppᵀ. Với upstream u, VJP=p⊙(u−⟨u,p⟩). Một logit ảnh hưởng mọi probabilities qua denominator; chỉ dùng pᵢ(1−pᵢ) riêng từng coordinate bỏ cross terms. TF2 đã dùng cùng identity cho attention, còn đây là rule chung cho normalized vector outputs.

Với p=(¼,½,¼),u=(1,0,0), VJP=(3/16,−1/8,−1/16); tổng bằng0 vì common-logit shift không đổi p. Cross-entropy cho p−target là một composition có scalar objective/target assumptions riêng, không thay generic softmax backward trong mọi graph. Khi targets hoặc upstream cũng được học, cần theo các đường phụ thuộc đó thay vì coi chúng luôn fixed.

## Reuse Parameters và gradient reductions

Một weight dùng ở nhiều time steps, tokens hoặc branches nhận tổng contributions trước optimizer. Tên module khác nhau không chứng minh Parameters độc lập; hai tensors cùng values cũng chưa chứng minh tying. Nếu chia loss theo sequence length rồi sum qua tokens, weights của từng contribution khác việc sum trước rồi chia global token count; đó là scalar objective khác, không là một bug của matmul backward.

Structured parameterization cũng tạo reuse. Với A=[[a,b],[b,c]] và L(A)=A₁₂+A₂₁, gradient theo hai independent entries của một unrestricted A là1 ở mỗi vị trí, nhưng derivative theo shared scalar b bằng2. Không copy nguyên matrix gradient sang một compact parameter vector mà bỏ chain rule của construction A(a,b,c). Cùng nguyên tắc áp cho symmetry constraints, factorized weights và low-rank adapters.

Khi dùng replicated parameters trên distributed ranks, local contraction rules vẫn đúng nhưng communication còn aggregate gradients. BP2 chỉ suy local math; OP3 nêu average/sum convention và denominator. Không đưa world-size factor vào local derivative để chữa một global reduction chưa xác định.

## Artifact cho một custom backward

Một backward specification cần shape, broadcast/reduction axes, upstream cotangent, saved values và dtype/precision assumptions. Nếu muốn kiểm sau này, directional identity uᵀJv=vᵀJᵀu kiểm transpose/contraction giữa JVP và VJP; finite differences còn cần smooth point, đúng function và numerical tolerance. Một vài values khớp chưa chứng minh mọi axis/batch shape đều đúng.

Lab triển khai affine VJP, broadcast sums, elementwise/reduction fixtures và softmax coupling trên finite arrays; không chạy autograd hoặc kernel. Hãy tính từng per-example weight/bias contribution trước khi gộp, rồi đổi sum thành mean và nêu chính xác factor nào đổi. Đây là nền để đọc library gradient state ở BP3 mà không nhầm math derivative với nơi `.grad` được lưu.

# bp-autograd
## Có gradient path khác với có một `.grad` được lưu

[P2](lesson:pt-train) đã giới thiệu vòng train và eval/no_grad. Bài này tách mathematical derivative, graph recording, gradient storage và optimizer participation theo official PyTorch 2.15 docs. Các API statements ở đây thuộc version đã dẫn; labs dùng arithmetic minh họa và không import/chạy PyTorch. Một `.grad is None` không tự chứng minh function không phụ thuộc tensor ấy.

Trong default grad mode, operations thường được ghi nếu có input cần gradient và operation hỗ trợ derivative. Leaf parameters có requires_grad=True là nơi `.backward()` mặc định accumulate `.grad`; intermediate non-leaf có thể cần derivative để truyền ngược nhưng không mặc định giữ gradient field. `retain_grad()` phục vụ lưu gradient của non-leaf khi cần quan sát; nó khác giữ cả graph cho backward lần nữa.

## Backward accumulation và functional gradient

`.backward()` cộng vào gradient accumulators thích hợp, vì vậy phải zero theo intended effective-step boundary. `autograd.grad` trả gradients theo requested inputs, mặc định không accumulate chúng vào `.grad`. Với vector outputs cần grad_outputs/cotangent theo BP1. Không lấy output của một API rồi kỳ vọng side effect lưu gradient của API còn lại.

Unused input, frozen parameter, intermediate không retain và gradient được reset về None là những nguyên nhân khác nhau của missing `.grad`. Một zero tensor là một gradient value, có thể do cancellation hoặc local flatness. Optimizer có thể skip parameter có grad None nhưng vẫn xử lý zero grad với momentum/decay; OP2 đã cho supplied-gradient example. Kiểm cả parameter identity trong optimizer và graph thay vì đổi None thành0 một cách máy móc.

## Freeze weights vẫn có thể cần backward qua layer

Cho z=wx,L=z²,w=2,x=3. Nếu w frozen nhưng x trainable, z=6 và ∂L/∂x=2zw=24 vẫn cần backward qua phép nhân dùng w. Không tích gradient cho w chưa đồng nghĩa được bọc toàn layer trong no_grad. Điều này xuất hiện khi adapter/input embedding phía trước một frozen base vẫn cần học; SF4 đã phân biệt storage và gradient paths.

Ngược lại nếu cả inputs lẫn Parameters liên quan không cần gradients, engine có thể tránh graph cho nhánh đó. `.eval()` không tắt requires_grad: nó đổi behavior các modules như Dropout/BatchNorm. `no_grad()`/inference mode điều khiển recording theo semantics riêng; không dùng eval như một cách freeze hoặc no_grad như một cách chọn BatchNorm running statistics.

## Detach, clone và scalar logging

`detach()` tạo tensor tách khỏi gradient history và thường chia sẻ storage với tensor gốc; `clone()` là copy có thể vẫn giữ gradient connection trong grad mode. Detach rồi bật requires_grad tạo một leaf mới để hỏi derivative theo values mới, không tự nối lại graph cũ. Shared storage còn khiến in-place edits ảnh hưởng các views/aliases; graph independence không đồng nghĩa storage independence.

`.item()` dùng để logging một scalar là bình thường nếu không đưa Python number đó trở lại thay đường differentiable của loss. Detach target/advantage là thiết kế surrogate khi có chủ đích; detach prediction nhầm chỗ làm mất training path. BP1 đã cho scalar value giống nhau nhưng derivative khác, nên một dòng log loss đẹp không xác nhận graph đúng.

## Saved tensors, lifetime và higher-order derivatives

Sau backward, saved intermediates thường được release khi không giữ graph theo API; backward lần nữa trên cùng graph có thể cần retain_graph hoặc recompute forward. Retain_graph giữ tài nguyên cho reuse, không là cách yêu cầu derivative của derivative. `create_graph=True` tạo derivative graph cho higher-order products; nó có memory cost và cần operation support.

Với L=x³, gradient 3x², Hessian 6x. Tại x=2, g=12,H=12; HVP theo direction v=3 bằng36. Muốn lấy derivative của g qua framework phải giữ graph của phép tính g phù hợp; chỉ giữ forward buffers chưa tự làm mọi returned gradient differentiable. Không dựng full Hessian hàng tỉ entries nếu câu hỏi chỉ cần HVP.

## In-place và invalid operations

Backward cần primal values đúng thời điểm forward. In-place edit có thể phá saved tensors; version counters trong engine giúp phát hiện nhiều conflicts. Đừng dùng `.data` hoặc side effect không được theo dõi như một shortcut để ép code hết lỗi. Bài không khẳng định mọi in-place operation bị cấm hoặc mọi program không báo lỗi đều thực hiện objective mà bạn muốn.

Mask outputs sau phép chia 0 chưa chắc tránh NaN backward: operation invalid đã vào graph và local derivative có thể undefined. Official docs minh họa cần ngăn invalid division ở branch được ghi, thay vì chỉ bỏ kết quả sau đó. Với nonsmooth ops như ReLU tại0, framework có convention/subgradient; finite difference ở kink không là oracle cho một classical derivative không tồn tại.

Với convex function, một subgradient s tại x thỏa f(y)≥f(x)+sᵀ(y−x) cho mọi y trong miền. Hàm |x| tại0 có cả interval subgradients[−1,1],dù không có classical derivative duy nhất. Chọn0 là một convention hợp lệ ở ví dụ này,không biến function thành smooth. Không suy mọi custom backward tùy ý là subgradient hợp lệ hoặc giữ convergence guarantee chỉ vì engine chấp nhận một returned tensor.

## Activation checkpointing và artifact

Activation checkpointing đổi save/recompute trade-off bằng rerun forward segments trong backward. Recomputed function, RNG behavior và mutable state phải phù hợp với original computation; dropout hoặc side effects làm vấn đề hơn một lệnh “chạy lại”. Official API có reentrant/non-reentrant options và scope của RNG preservation; không suy mọi device transition hoặc state update đều được replay tương đương.

Lab tính functional/storage distinctions bằng supplied records và analytic graph values, không mô phỏng đầy đủ PyTorch engine. Artifact cần leaf/non-leaf/identity, flags/modes, required gradients, retain/create semantics, saved-value lifetime, checkpoint state và optimizer ownership. Khi phân biệt được các lớp này, một missing gradient hoặc runtime error mới dẫn tới câu hỏi cụ thể thay vì thêm retain_graph vào mọi backward.
