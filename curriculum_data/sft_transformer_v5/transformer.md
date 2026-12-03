# tf-architectures
## Transformer là họ kiến trúc, không chỉ một causal language model

[F6](lesson:g1-attn), [F7](lesson:g1-block) và [N5](lesson:n-llm) đã có attention, block và mini-GPT. Bài này nối tensor từ token tới output, đồng thời phân biệt encoder-only, decoder-only và encoder–decoder. Kiến trúc xác định đường thông tin; objective xác định prediction nào được học. Hai mô hình dùng cùng attention formula chưa chắc học cùng một xác suất.

Cho batch B chuỗi, length T, vocabulary V và residual width D. Token IDs có shape [B,T], embedding table E có [V,D]; lookup tạo X có [B,T,D]. Dòng residual qua các blocks vẫn giữ D để cộng từng nhánh. Final hidden states H đi qua output projection U có shape [D,V] để tạo logits Z có [B,T,V]. Softmax cho mỗi vị trí chạy theo vocabulary axis, khác softmax attention chạy theo key positions.

## Decoder-only và next-token event

Trong causal decoder, representation tại vị trí i đọc các input positions j≤i. Nó được dùng để dự đoán token i+1 khi training next-token. “Nhìn token hiện tại” không là leakage, vì target nằm sau nó. Nếu dùng shifted inputs/targets thủ công thì ids[:-1] đi với ids[1:]; nếu model API tự shift, giữ labels theo API. [SF1](lesson:sft-objective) sẽ viết objective/mask chính xác.

Một causal model factorize p(y|x)=Πt p(yt|x,y<t), với x là prefix và y gồm các tokens được sinh theo stopping contract. Context có thể chứa nhiều turns/tools, nhưng kiến trúc không tự biết role ngoài biểu diễn được cung cấp. Completion-only loss thay vị trí được giám sát; nó không tự biến causal attention thành một loại attention khác. Transformer xử lý mọi teacher-forced positions trong một forward, nhưng layers vẫn có dependencies và generation vẫn cần tokens chưa biết.

## Encoder và masked prediction không cùng factorization ấy

Encoder self-attention thường cho mỗi valid token đọc toàn bộ valid input, cả trái lẫn phải. Điều này phù hợp representation/classification hoặc corrupted-input prediction theo objective riêng. BERT dùng masked language modeling: dự đoán một số tokens từ input đã corruption. Nhìn token bên phải là hợp lệ cho nhiệm vụ ấy, nhưng không hợp lệ nếu dùng cùng representation để báo next-token causal likelihood mà không đổi mask/target.

Không lấy tích các masked predictions của một forward BERT rồi mặc định đó là cùng joint distribution autoregressive. Mỗi term có conditioning khác và corruption protocol cần được định nghĩa. Encoder-only cũng có thể gắn head classification hoặc token labeling; “Transformer output” không bắt buộc là vocabulary logits. Trong Reward Modeling, scalar head ở RM1 là một ví dụ head khác có target khác.

## Encoder–decoder và cross-attention

Original Transformer cho dịch máy có encoder đọc source x, decoder đọc shifted target y cùng cross-attention tới encoder states. Decoder self-attention giữ causal trên target; cross-attention có queries từ decoder và keys/values từ source. Nếu source length S, target length T, scores cross-attention có shape [B,H,T,S], không phải luôn vuông [T,T]. Source padding phải bị chặn, còn một source token ở vị trí số lớn hơn target index vẫn có thể được đọc.

Ví dụ S=3,T=2. Target query đầu đọc target prefix hợp lệ của nó và cả ba source positions; target query thứ hai có thêm target history, vẫn đọc cùng source. Không gắn một lower triangle T×S vào cross-attention chỉ vì decoder đang sinh. Nó giải một quan hệ conditioning khác. Source được encoder xử lý trước; decoder outputs factorize có điều kiện theo source.

## Multi-head shapes và output projection

Với ordinary MHA, Q,K có head dimension dk, V có dv. Sau attention, mỗi head trả [B,T,dv]; concat H heads thành [B,T,H·dv], rồi WO chiếu về D. Output projection không phải thao tác “lấy mean các heads”. Nó học cách phối hợp features từ heads, sau đó residual cộng với X. D=H·dk là một convention phổ biến, không là định nghĩa mọi attention variant.

Một fixture B=2,T=3,S=4,D=8,H=2,dk=dv=4 cho self scores [2,2,3,3], cross scores [2,2,3,4], concatenated output [2,3,8], LM logits [2,3,V]. GQA thay số KV heads; mapping query heads tới KV groups phải rõ. Đừng reshape một tensor có cùng số phần tử nhưng đổi head/time order rồi gọi là cùng computation.

## Weight tying có hai đường gradient

Nếu U=Eᵀ, embedding và unembedding dùng chung một Parameter. Gradient của E là tổng đóng góp qua input lookup và output logits, không chỉ các rows token đã xuất hiện ở input. Với output softmax full vocabulary, rows của nhiều vocabulary entries đều có thể nhận gradient. Tied weights giảm số Parameters so với hai tensors độc lập, nhưng thay một constraint kiến trúc, không chỉ tiết kiệm lưu trữ vô hại.

Nếu một prompt token không có direct supervised target, row embedding của nó vẫn có thể học qua ảnh hưởng tới completion hoặc qua output-head role. [SF1](lesson:sft-objective) tách direct loss masking khỏi detach. Khi chuyển checkpoint, cần biết embedding/head có tied không, tokenizer/vocabulary order, dimensions và positional convention; chỉ trùng shape chưa bảo đảm cùng semantics.

## Dùng masks như một hợp đồng thông tin

Attention visibility, padding validity và target/loss masks là ba câu hỏi khác nhau. Một ma trận visibility cho biết query đọc được key nào; loss mask cho biết logit nào bị chấm. Mask loss không chặn đường future leakage nếu visibility sai. Với packed independent conversations, còn cần sequence identity để không đọc conversation khác; [SF3](lesson:sft-packing) suy đầy đủ.

Lab in shapes và visibility của ba architectures trên finite indices, không chạy transformer. Hãy vẽ input/query/key/target cho một source–target pair và một chat conversation, rồi chỉ ra future token nào hợp lệ ở encoder nhưng bị cấm ở decoder. Artifact cần ghi architecture, objective, positions, masks, projection shapes và tied/untied weights; từ đó mới đối chiếu source hoặc xây model.

# tf-attention-backward
## Vì sao cần hiểu backward của attention?

[F6](lesson:g1-attn) đã tính forward attention, shape và causal cache mask. Nếu muốn hiểu mỗi dòng source, còn phải biết loss đi qua weights, values và similarity scores ra sao. Bài này suy vector–Jacobian product cho một head, không materialize toàn bộ Jacobian. Mọi phép suy trước hết dùng dense attention, dropout tắt và một fixed mask có ít nhất một valid key mỗi query.

Viết S=QKᵀ/√dk+M, P=softmax_row(S), Y=PV. Q có [Tq,dk], K có [Tk,dk], V có [Tk,dv], nên S/P có [Tq,Tk] và Y có [Tq,dv]. Mask M bằng 0 ở allowed entries và −∞ ở forbidden entries trong mô hình toán. Batch/head axes là các bản sao có cùng phép suy; projection/shared-parameter gradients còn phải cộng contributions tương ứng.

## Bắt đầu từ phép trộn values

Gọi G=∂L/∂Y có cùng shape với Y. Từ Y=PV, ta có dV=PᵀG và dP=GVᵀ. Mỗi value nhận tổng tín hiệu từ các queries đọc nó; mỗi attention weight nhận dot product giữa upstream gradient và value của key đó. Vì vậy attention probability lớn chưa tự cho biết contribution tới một logit hay ảnh hưởng nhân quả của token.

$$D_V=P^\top G,\qquad D_P=GV^\top$$

Ở một query, output là y=Σj pj vj. Nếu mọi vj giống nhau, đổi attention weights trong simplex không đổi y dù weight map biến động. Gradients qua Q/K có thể bằng 0 ở query này trong khi gradients qua V vẫn khác 0. Đó là một cách cụ thể thấy attention map không đủ làm explanation; các projections, downstream heads và residual branches còn tham gia.

## Softmax VJP là trừ một weighted mean

Cho một hàng p=softmax(s) và upstream a=∂L/∂p. Softmax Jacobian là diag(p)−ppᵀ; nhân với a cho ds_j=pj(aj−Σk pk ak). Không cần dựng ma trận Tk×Tk. Các allowed-entry derivatives cộng bằng 0, phù hợp softmax không đổi khi cộng cùng constant vào mọi logits trong hàng.

$$D_{S,ij}=P_{ij}\left(D_{P,ij}-\sum_k P_{ik}D_{P,ik}\right)$$

Fixture một query có q=0, scalar keys [−1;+1], values [0;2], dk=1 và upstream G=1. Scores đều 0, P=[1/2;1/2], Y=1, dP=[0;2]. Weighted mean của dP là 1 nên dS=[−1/2;+1/2]. Gradient khuyến khích đổi relative similarity; nó không chỉ nhân attention weight với reward như một policy-gradient advantage tùy ý.

Nếu chỉ còn một allowed key, probability của key ấy bằng 1 không phụ thuộc finite score. Softmax derivative theo score bằng 0, nhưng dV vẫn có upstream gradient. Một causal first query đọc chỉ chính nó có thể rơi vào case này ở một head. Không suy “không có gradient” cho toàn block hoặc model chỉ từ Q/K branch của một row.

## Đi tiếp qua dot products và projections

Vì S=QKᵀ/√dk, ta có dQ=dS·K/√dk và dK=dSᵀ·Q/√dk. Trong scalar fixture, dQ=1 còn dK=[0;0] vì q=0; dV=[1/2;1/2]. Một Q value bằng 0 không cấm gradient theo Q, vì derivative của qk theo q vẫn là k. Đây là một bài tập chain rule hữu ích hơn việc nhớ một câu “Q tìm, K khớp, V mang nội dung”.

$$D_Q=\frac{D_SK}{\sqrt{d_k}},\qquad D_K=\frac{D_S^\top Q}{\sqrt{d_k}}$$

Với self-attention Q=XWQ,K=XWK,V=XWV, gradient theo X cộng ba paths từ Q/K/V, cộng residual/nhánh khác nếu có. Với cross-attention, query source và KV source có thể khác tensors. Với GQA, nhiều query heads dùng chung KV projections nên backward phải cộng contributions về shared KV heads; forward replication chưa có nghĩa các Parameters độc lập.

Theo row-vector convention, dWQ=XᵀdQ và input contribution qua nhánh Q là dQ·WQᵀ; K/V có các terms tương tự. Ba ma trận projections có thể học từ cùng token nhưng nhận contributions khác nhau. Nếu cố detach K/V để giảm memory, bạn đã bỏ hai paths khỏi gradient của full attention đang suy, trừ khi đó là một frozen-context/cache objective được định nghĩa riêng. Việc cache states của inference không tự cho phép dùng detached training graph rồi gọi cùng gradient.

## Mask và numerical stability

Subtract max trước exp giữ softmax của một hàng finite ổn định mà không đổi distribution. Nếu mọi keys bị mask, hàng toàn −∞ không có categorical distribution chuẩn hóa; phép trừ −∞−(−∞) còn sinh NaN ở implementation đơn giản. Cần policy rõ để không tạo row đó, loại query khỏi computation, hoặc dùng hành vi kernel được xác định và chặn output/loss tương ứng. Đừng gán uniform attention cho empty allowed set mà không nói đã đổi semantics.

Mask forbidden entries bằng 0 scores thay vì −∞ không loại chúng: exp(0)>0. Boolean-mask semantics cũng tùy API; SDPA PyTorch trong nguồn đọc dùng True để cho phép, không suy mọi attention API cùng convention. Dropout của attention weights là một computation khác; backward và việc gọi kernel ở eval phải theo dropout_p thực truyền, không chỉ tên mode.

## Fused kernels và phạm vi của ví dụ

Một fused exact-attention kernel có thể tile/recompute softmax statistics thay vì giữ ma trận P, nhưng vẫn phải thực hiện cùng mathematical function trong assumptions phù hợp. Floating-point reduction order/precision có thể cho sai khác nhỏ; không đòi bitwise equality giữa mọi backends. Bài P3 đã có hệ thống FlashAttention, bài này bổ sung graph/analytic derivatives, không benchmark kernel.

Lab dùng standard library cho một query, nhiều keys/values và analytic VJP; không gọi autograd hoặc chạy neural training. Artifact là sơ đồ shapes và sáu derivatives dV,dP,dS,dQ,dK,dX, kèm mask/dropout/precision. Hãy thay values thành [3;3] rồi tự suy nhánh nào triệt tiêu và nhánh nào vẫn học, trước khi xem reference.

# tf-block-geometry
## Residual, normalization, FFN và positions làm những việc khác nhau

[F5](lesson:g1-backprop) và [F7](lesson:g1-block) đã có các thành phần của block. Bài này đào sâu ba phép suy giúp đọc variants: gradient path của pre/post norm, invariances của LayerNorm/RMSNorm và relative rotation của RoPE. Chúng là choices cần ghi theo model, không phải một checklist bảo đảm mọi mô hình train tốt hơn.

Với vector h ở một token, pre-norm sublayer viết h′=h+F(N(h)); post-norm viết h′=N(h+F(h)). Trong Transformer, F có thể trộn tokens qua attention hoặc xử lý riêng từng token qua FFN. Khi viết Jacobian, coi toàn tensor đã vectorize theo convention cố định để cộng/multiply đúng shapes.

## Một identity path chưa là gradient guarantee

Chain rule cho pre-norm Jacobian Jpre=I+JF·JN, với JF đánh giá tại N(h). Post-norm cho Jpost=JN·(I+JF), với JN đánh giá tại h+F(h). Ở pre-norm có một direct identity term không đi qua normalization. Đó là cấu trúc hỗ trợ giải thích optimization behavior, chưa là định lý gradient norm luôn lớn, bounded hoặc model không cần warmup.

$$J_{\rm pre}=I+J_FJ_N,\qquad J_{\rm post}=J_N(I+J_F)$$

Các terms có thể cộng/triệt tiêu và qua nhiều layers còn multiply; final norm, initialization, residual scaling, depth và optimizer đều có vai trò. Nghiên cứu Xiong et al. phân tích initialization trong setting cụ thể và so pre/post norm; không kéo nguyên statement đó sang mọi modern architecture. Original Transformer dùng post-LN; nhiều decoder recipes dùng pre-norm nhưng không phải mọi model cùng recipe.

## LayerNorm và RMSNorm theo đúng trục

Cho h có D features, μ=mean(h), variance=mean((h−μ)²). Bỏ affine parameters để thấy core: LN(h)=(h−μ)/√(variance+ε), RMS(h)=h/√(mean(h²)+ε). Normalization này theo feature axis của từng token, không lấy mean qua những tokens của conversation hay các samples khác trong batch như một BatchNorm tùy ý.

Với ε=0 và h=[1;3], LN=[−1;+1], còn RMS=[1/√5;3/√5]. Cộng 3 vào mọi features cho h=[4;6]: LN giữ nguyên nhưng RMS đổi. LayerNorm có shift invariance chung; RMSNorm không trừ mean nên không có property đó. Với positive rescaling và ε=0, cả hai core giữ hướng normalized; ε hữu hạn làm exact scale invariance thành xấp xỉ. Zero variance hoặc zero RMS cần ε/policy, không được chia 0.

Affine scale γ và bias β, nếu architecture có, được áp sau core và cần lưu trong checkpoint. RMSNorm không đồng nghĩa “không có learnable parameters” ở mọi model; một số implementations dùng learned γ, một số không. Normalization không làm mọi feature độc lập hoặc tự xóa mọi thông tin scale của residual stream, vì skip path còn giữ h.

Có thể thấy điều đó ở derivative. Đặt ρ=√(mean(h²)+ε), Jacobian của RMS core là I/ρ−hhᵀ/(Dρ³). Nhân nó với h cho εh/ρ³: radial derivative bằng 0 khi ε=0 và h khác 0, nhưng không chính xác bằng 0 khi ε>0. LayerNorm core còn có J·1=0 vì cộng cùng constant vào mọi features không đổi output. Các null directions này thuộc sublayer norm; residual path/affine/những nhánh khác phải được tính riêng khi suy toàn block. Chúng giúp giải thích vì sao không thể coi normalization là identity trong backward.

$$J_{\rm RMS}(h)=\frac{I}{\rho}-\frac{hh^\top}{D\rho^3},\qquad \rho=\sqrt{D^{-1}\sum_j h_j^2+\varepsilon}$$

## FFN xử lý tại chỗ nhưng vẫn rất quan trọng

Position-wise FFN áp cùng function lên từng token: với ordinary MLP là φ(hW1+b1)W2+b2. Nó mix feature coordinates, không trực tiếp đọc token khác; attention cung cấp đường mix giữa positions. Xếp nhiều blocks khiến FFN tác động lên representations đã mang context, nên “token-wise” không nghĩa dự đoán cuối bỏ qua context.

SwiGLU dùng hai projections lên width M, nhân SiLU(hWg) với hWu theo phần tử rồi chiếu xuống D. Với row-vector convention, Wg,Wu có [D,M], Wd có [M,D], nên bỏ biases có 3DM Parameters. Để so với ordinary width 4D có 8D² Parameters, chọn M≈8D/3 rồi làm tròn theo kernel/config. Đây là parameter-budget matching, không chứng minh width ấy tối ưu hay GLU luôn hơn mọi activation.

## RoPE: relative positions từ phép quay

Trong một 2D feature pair, đặt R(a) là rotation góc a. Với q ở vị trí m và k ở n, rotated dot product là (R(mθ)q)ᵀ(R(nθ)k)=qᵀR((n−m)θ)k vì R(a)ᵀR(b)=R(b−a). Ghép nhiều pairs với các frequencies tạo RoPE. Norm của từng pair được giữ, còn score phụ thuộc cả nội dung q/k và relative offset.

$$\langle R(m\theta)q,R(n\theta)k\rangle=q^\top R((n-m)\theta)k$$

Cho q=k=[1;0] và θ=π/2. Offset 0,1,2 cho dot products 1,0,−1; offset 4 quay lại 1. Vì vậy không kết luận mọi individual score giảm đơn điệu theo distance. Nếu cùng dịch m,n thêm c thì relative rotation giữ; q/k trong model sâu vẫn phụ thuộc input/context nên đây là identity với base vectors cố định, không là mọi logits bất biến trước mọi thay đổi context.

## Cache cần giữ cùng coordinate system

Khi cache đã có L tokens, query/key mới phải dùng positions tương ứng L,… và compatible RoPE pairing/frequency convention. Nếu cache giữ rotated K, không xoay chúng thêm lần nữa mỗi step. Một cached multi-token chunk cần offset causal mask, như F6; positions đúng không tự sửa mask sai. Adjacent-pair và split-half rotary layouts có thể tương đương khi weights được đổi tương ứng, nhưng không copy checkpoint tùy tiện giữa conventions.

RoPE không tự mở rộng context length với quality giữ nguyên; extrapolation/interpolation cần assumptions và evaluation theo model. Lab chỉ tính norms, simple residual Jacobians theo scalar surrogates, FFN counts và rotary identities trên finite vectors. Artifact cần ghi norm placement/axis/ε/affine, FFN shapes/activation, positional pairing/frequencies/cache format và giới hạn so sánh với TinyGPT hoặc upstream.
