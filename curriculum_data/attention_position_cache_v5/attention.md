# at-operator
## Từ truy vấn đến một tổ hợp có trọng số
Attention nhận một câu hỏi dưới dạng vector query, so nó với các key, rồi trộn các value theo mức tương hợp. Key và value có thể đến từ cùng một hidden state nhưng qua hai phép chiếu khác nhau. Vì vậy, vector dùng để tìm địa chỉ không nhất thiết giống thông tin được lấy ra. Điểm tương hợp là một đại lượng do model học, không phải xác suất một phát biểu đúng hay chứng cứ rằng token ấy là nguyên nhân của quyết định.

Xét một head, một query q, các cặp k_j,v_j và tập vị trí được phép A. Đặt s_j=qᵀk_j/√d_k+b_j. Bias b_j có thể mang thông tin vị trí; vị trí bị cấm được loại khỏi A, tương đương cộng −∞ trước softmax trong toán học. Tính p_j=exp(s_j)/Σ_{r∈A}exp(s_r), rồi o=Σ_{j∈A}p_j v_j. Softmax chạy theo trục key: mỗi query có một mẫu số riêng, không chuẩn hóa chung mọi query hoặc mọi head.

## Một hàng attention có thể tính bằng tay
Lấy hai score đã scale là 0 và ln3, hai value vô hướng là 0 và 2. Các exponential là 1 và 3, nên weights bằng 1/4 và 3/4. Output là 1,5. Nếu cộng 7 vào cả hai score, tử và mẫu cùng nhân exp7 nên output không đổi. Attention phụ thuộc chênh lệch score trong hàng; một hằng số chung không làm nó tự tin hơn.

Nếu chỉ tăng score thứ nhất, weight thứ hai cũng giảm vì dùng chung mẫu số. Không thể sửa từng attention weight một cách độc lập rồi giữ nguyên các weight còn lại. Đây cũng là lý do backward có các đạo hàm chéo, được suy tại [TF2](lesson:tf-attention-backward). Khi cần đánh giá ảnh hưởng của một token, hãy phân biệt thay score, thay value và thay hidden state gốc, vì trường hợp cuối có thể đồng thời đổi nhiều Q/K/V qua các layer.

## Scale, temperature và hình học
Hệ số 1/√d_k là một lựa chọn scale của dot product. Nếu các tích q_r k_r độc lập, trung bình không và phương sai một, variance của tổng là d_k. Chia √d_k đưa variance ấy về một trong mô hình giả định này. Hidden states đã học có thể tương quan, lệch trung bình và khác norm; công thức không bảo đảm mọi hàng logit hay gradient trong model thực đều có cùng độ lớn.

Temperature τ>0 thay score bằng s/τ trước softmax. Với scores cố định không đồng nhất, giảm τ làm phân phối tập trung hơn; điều đó chưa có nghĩa dự đoán tốt hơn. Nếu cùng nhân q và k với c thì dot product nhân c², còn thay norm riêng của một key có thể đổi cả ranking. Dot-product attention vì thế không đồng nhất với cosine similarity, trừ khi có thêm quy tắc normalize và scale tương ứng. Bias vị trí còn có thể làm hai dạng khác nhau ngay cả khi norms bằng nhau.

## Convex combination có phạm vi cụ thể
Khi không có attention dropout và A không rỗng, p_j không âm và tổng bằng một. Output của head nằm trong convex hull của các value đang được thấy. Ví dụ value 0 và 2 cho output trong đoạn [0,2]. Kết luận này áp dụng trước output projection và residual connection. Phép chiếu W_O có thể đổi dấu, đổi chiều và scale; cộng residual có thể đưa block output ra ngoài convex hull ban đầu.

Attention dropout thường bỏ ngẫu nhiên một số weights sau softmax và scale các phần còn lại. Tổng weights của một lần lấy mẫu khi ấy không nhất thiết bằng một. Đừng dùng tính chất convex hull cho output có dropout mà chưa xét phép biến đổi đó. Ngoài ra, weight rất nhỏ có thể thành zero trong floating point; phát biểu softmax dương nghiêm ngặt chỉ đúng cho finite scores trong số thực, không phải mọi tensor được lưu trên máy.

## Mask là một phần của phép toán
Causal self-attention thường cho query tại vị trí i thấy key j≤i. Token input tại i vẫn có thể dự đoán target i+1 mà không nhìn thấy target ấy. Padding mask loại các vị trí không thuộc sequence; packed-document mask có thể chặn giao tiếp giữa hai tài liệu dù chúng đứng liền nhau trong tensor. Loss mask chỉ chọn targets tính loss, không tự ngăn attention nhìn vào vị trí bị loại khỏi loss. Xem thêm [SF3](lesson:sft-packing).

Nếu một hàng bị mask toàn bộ, mẫu số trên tập rỗng không xác định một phân phối xác suất. Trừ max từ dãy toàn −∞ còn sinh biểu thức −∞−(−∞). Một kernel có thể chọn output zero hoặc quy tắc riêng; đó là hợp đồng triển khai, không phải định lý softmax. Thay −∞ bằng một số âm hữu hạn rồi để mọi phần tử bằng nhau có thể tạo phân phối đều và làm lộ thông tin bị cấm. Cách xử lý hàng rỗng phải được quyết định rõ.

## Attention biết gì về thứ tự?
Nếu bỏ vị trí và mask, hoán vị các query bằng P và đồng thời hoán vị các cặp key/value bằng R làm output hoán vị theo P. Key và value phải được hoán vị cùng nhau; tách chúng ra làm đổi phép tra cứu. Đây là equivariance của operator, không phải tuyên bố mọi Transformer đều không biết thứ tự. Một causal mask giữ nguyên hình tam giác đã tạo bất đối xứng theo thứ tự; positional encoding bổ sung cấu trúc khác lên trên bất đối xứng ấy.

Để tự giải thích một implementation, hãy ghi rõ score, bias, tập key hợp lệ, trục softmax, dropout và output projection. Sau đó tự tính lại ví dụ hai key và đổi một điều kiện: mask key có value2 thì output về0; nhân tất cả score với hai thì phân phối đổi; cộng cùng một hằng thì không. Lab dùng số thực hữu hạn và Python chuẩn để minh họa những bước này, không phải kết quả chạy một attention backend. [AT2](lesson:at-heads) nối operator với tensor axes; [AT3](lesson:at-streaming) giải cách tính cùng phép toán mà không lưu toàn bộ ma trận weights.

# at-heads
## Một head trước, rồi mới ghép nhiều head
Multi-head attention tạo nhiều phép tra cứu song song với các phép chiếu đã học. Những head khác nhau có thể học cách dùng thông tin khác nhau, nhưng không có quy tắc bắt buộc rằng một head phải là cú pháp và head khác phải là ngữ nghĩa. Cách diễn giải ấy là giả thuyết cần bằng chứng. Nền tảng chắc hơn là theo shape và xác định query nào đang đọc key/value nào.

Dùng layout Q[B,H_q,T_q,D_k], K[B,H_kv,T_k,D_k] và V[B,H_kv,T_k,D_v]. B là batch, T_q là số query, T_k là số key; D_k là chiều dùng để tính dot product, còn D_v là chiều payload. Output trước khi ghép head có shape [B,H_q,T_q,D_v]. Softmax chạy trên T_k. D_k và D_v không bắt buộc bằng nhau về mặt đại số, dù nhiều model chọn cùng head dimension để triển khai thuận tiện.

## Self-attention, cross-attention và phép chiếu
Trong self-attention, Q/K/V cùng được suy từ một sequence hidden states; T_q có thể khác T_k khi dùng cache và chỉ đưa một chunk mới vào. Trong cross-attention, query thường đến từ decoder, còn key/value đến từ encoder. Source length và target length vì thế độc lập. Đổi tên tensor không đổi nguồn thông tin: phải theo xem hidden states đầu vào được tính từ những token nào và với visibility nào.

Sau mỗi head, ghép H_q outputs theo chiều feature, được T_q×(H_q D_v), rồi nhân W_O có shape [H_q D_v,D_model]. Với MHA chuẩn, H_q=H_kv=H, D_k=D_v=D_model/H và bốn phép chiếu vuông Q/K/V/O, số weight là 4D_model², bỏ bias. Tăng số head trong setting giữ cố định D_model và chia lại head dimension không tăng con số này. Nếu giữ nguyên head dimension rồi tăng head count, hoặc đổi projection widths, kết luận đó không còn áp dụng.

## MHA, MQA và GQA chia sẻ cái gì?
MHA có một K/V head cho mỗi query head. MQA dùng một K/V head chung; GQA dùng một nhóm query heads cho mỗi K/V head. Trong quy ước nhóm đều, H_q phải chia hết H_kv. Với H_q=4,H_kv=1, cả bốn query vẫn tạo scores và output riêng; chúng đọc cùng K/V. Chia sẻ dữ liệu không có nghĩa bốn query trở thành một query.

Khi H_q D_k=H_q D_v=D_model, số weights của Q và O cộng lại là 2D_model². K và V cộng lại là 2D_model H_kv D_k nếu D_v=D_k. Tổng GQA là 2D_model²+2D_model H_kv D_k. Công thức này nêu rõ widths, bỏ bias và chưa đếm các phần khác của block. Cache lưu H_kv heads; một triển khai tham chiếu có thể repeat K/V để minh họa phép tính, nhưng lưu bản repeat cho mỗi query head sẽ làm mất phần tiết kiệm cache.

GQA giảm K/V projection và payload cache theo setting tương ứng, không loại bỏ việc tính attention cho H_q query heads. Chất lượng sau huấn luyện hoặc chuyển đổi từ MHA là câu hỏi thực nghiệm; paper GQA báo cáo kết quả trên những model và budget cụ thể. Không thể gán cùng chất lượng cho mọi checkpoint chỉ bằng cách thay số head trong config. Weight conversion, grouping và training recipe phải khớp kiến trúc.

## Rectangular masks khi có prefix
Giả sử đã cache ba token ở vị trí 0,1,2 và xử lý chunk hai token mới ở vị trí 3,4. Tensor Q có T_q=2, K có T_k=5. Query đầu được thấy key0..3; query sau được thấy key0..4. Mask hợp lệ là hai hàng [1,1,1,1,0] và [1,1,1,1,1]. Hàng đầu không đại diện vị trí0 chỉ vì nó nằm ở index0 trong chunk.

Một lower triangle căn về góc trái trên của ma trận 2×5 chỉ cho hàng0 thấy key0, làm sai nghĩa cached chunk. Theo tài liệu PyTorch2.15, SDPA `is_causal=True` dùng kiểu căn trái trên khi mask không vuông. Với cache contract vừa nêu, cần tạo explicit mask từ logical positions hoặc dùng backend có alignment đúng đã được xác nhận. Đừng suy alignment từ tên causal. Padding, windows và packed sequences còn phải được kết hợp bằng điều kiện visibility tương ứng.

## Boolean không có nghĩa thống nhất giữa APIs
Theo SDPA2.15, boolean True trong attn_mask nghĩa là được tham gia attention; float mask là bias cộng vào scores. Trong MultiheadAttention2.15, True trong boolean attn_mask hoặc key_padding_mask là vị trí bị chặn. Chuyển mask giữa hai giao diện vì thế phải đọc semantics, không chỉ nhìn shape. SDPA còn áp dụng dropout theo dropout_p được truyền; module.eval không tự sửa một argument khác0 trong lời gọi hàm.

Đây là hợp đồng tài liệu của phiên bản được dẫn, không phải xác nhận mọi backend, dtype hoặc version trên máy. Lab chỉ in shapes, head mapping, parameter counts và visibility bằng Python chuẩn; nó không import Torch. Khi đọc một kernel sau này, hãy lập bảng axes trước khi xem tối ưu tốc độ. Nếu output có đúng shape nhưng group mapping hoặc alignment sai, lỗi có thể vẫn rất khó nhận thấy bằng mắt. [KV1](lesson:kv-lifecycle) theo vòng đời cache; [KV2](lesson:kv-layout) tính memory theo H_kv thật sự được lưu; [TF2](lesson:tf-attention-backward) suy backward cho operator đã xác định.

# at-streaming
## Vì sao chia softmax thành block không thể lấy trung bình tùy ý?
Dense attention tạo một score cho mỗi cặp query/key hợp lệ. Cách cài trực tiếp lưu ma trận scores, tính softmax rồi nhân values. Khi sequence dài, intermediate bậc hai có thể tốn nhiều bộ nhớ và lưu lượng đọc ghi. Muốn xử lý từng block key, khó khăn là mỗi block có mẫu số softmax riêng, trong khi output cuối cần mẫu số chung cho toàn bộ hàng.

Ví dụ scores0,ln3 và values0,2. Nếu mỗi block chỉ có một phần tử, output riêng của hai block là0 và2. Trung bình hai outputs cho1, nhưng output đúng của toàn hàng là1,5. Số phần tử bằng nhau không làm normalization masses bằng nhau. Cần giữ thêm thông tin cho biết từng block đóng góp bao nhiêu exponential mass trên cùng một thang đo.

## State đủ để gộp chính xác một hàng
Với một tập key không rỗng A, đặt m_A=max s_j, l_A=Σ exp(s_j−m_A), và u_A=Σ exp(s_j−m_A)v_j. m là scalar max, l là scalar denominator đã scale, u là vector numerator. Output O_A=u_A/l_A. Trừ max giúp tránh overflow do exponential quá lớn, trong khi tỉ số toán học không đổi.

Để gộp hai block A và B, lấy m=max(m_A,m_B), a=exp(m_A−m), b=exp(m_B−m). State mới là l=a l_A+b l_B và u=a u_A+b u_B. Đây chỉ là đưa hai tổng về cùng đơn vị scale trước khi cộng. Không lấy trung bình hai output đã normalize, cũng không cộng thẳng hai l ở hai hệ quy chiếu khác nhau. Nếu cần log-sum-exp của hàng, giá trị ấy là m+log l.

$$m=\max(m_A,m_B),\quad l=e^{m_A-m}l_A+e^{m_B-m}l_B,\quad u=e^{m_A-m}u_A+e^{m_B-m}u_B,\quad O=u/l$$

## Tính lại ví dụ hai phần tử
Block đầu có state (0,1,0); block sau có state (ln3,1,2). Khi gộp, m=ln3, a=1/3,b=1. Denominator mới là4/3, numerator mới là2, nên output2/(4/3)=1,5. Log-sum-exp là ln3+ln(4/3)=ln4. Ta đã có đúng output của toàn hàng mà không cần giữ vector weights cuối cùng.

Nếu score mới lớn hơn max cũ, phải scale lại cả l và u cũ. Chỉ cập nhật max mà không rescale sẽ làm dữ liệu cũ mang sai đơn vị. Nếu mọi score cùng cộng c, m tăng c, còn l,u và output giữ nguyên. Hai quan sát này cho cách tự kiểm tra phép suy bằng tay trước khi đọc code. Lab minh họa cả cách gộp đúng và trung bình output sai, với values vô hướng để thấy rõ mẫu số.

## Mask, block rỗng và floating point
Một block có thể không có key hợp lệ cho query đang xét, chẳng hạn nằm hoàn toàn ở tương lai. Có thể biểu diễn nó bằng mass0 và bỏ qua khi merge; không được tính exp(−∞−(−∞)) rồi hy vọng kết quả tự thành0. Nếu cả hàng không có key hợp lệ thì chưa có phân phối softmax để normalize. Quy tắc xử lý hàng ấy vẫn phải khai báo như [AT1](lesson:at-operator).

Trong số thực, merge biểu diễn cùng các tổng nên có thể chia và gộp blocks theo nhiều cách. Floating point có rounding, underflow và thứ tự cộng khác nhau, nên các cách chia block có thể lệch nhỏ. Exact attention ở đây có nghĩa tính cùng operator dense về mặt toán học, không hứa bitwise equality với mọi implementation. Dropout còn cần hợp đồng về mask ngẫu nhiên và trạng thái RNG nếu muốn so hai lần chạy cụ thể; cùng dropout probability chưa bảo đảm cùng sample.

## FlashAttention thay đường di chuyển dữ liệu
FlashAttention dùng tiling và fusion để đưa blocks qua SRAM, tính toán và tích lũy output mà không ghi toàn bộ score/probability matrix xuống HBM. Trong backward, có thể lưu output và normalization statistics rồi tái tính các block scores khi cần. Đây là lựa chọn lưu so với tính lại, nối với [BP3](lesson:bp-autograd), chứ không phải bỏ đi các đường gradient qua softmax.

Dense attention vẫn có số cặp query/key bậc hai theo chiều dài trong full prefill. Tiling không tự biến dense arithmetic thành linear attention. Tuy vậy, bậc độ phức tạp không cho biết mọi chi tiết FLOPs: recomputation có thể tăng một số phép toán; FlashAttention2 còn giảm non-matmul FLOPs và đổi work partitioning. Vì thế phát biểu thuật toán chỉ thay IO và tuyệt đối không đổi FLOPs là quá mạnh. Lợi ích tốc độ phụ thuộc shape, hardware, dtype, mask và backend.

## Phân biệt ba loại bộ nhớ và yêu cầu đầu ra
Ma trận attention intermediate có hai trục sequence; KV cache thường tăng tuyến tính theo số token được giữ; model weights phụ thuộc số parameters. Giảm intermediate trong prefill không đồng nghĩa bỏ cache ở decode. GQA giảm số K/V heads được lưu, còn online softmax giảm nhu cầu materialize weights. Hai kỹ thuật tác động vào các phần khác nhau và có thể cùng xuất hiện trong một hệ thống.

Nếu yêu cầu xuất toàn bộ attention maps cho mọi query/key, chính đầu ra được yêu cầu đã có kích thước bậc hai. Không thể vừa lưu đủ maps ấy vừa tuyên bố không có tensor bậc hai nào. Khi so sánh hai cách tính, hãy xác định có trả maps không, forward hay forward/backward, peak allocation hay traffic, và tokens nào được tính. Bài này cung cấp phép suy và lab hữu hạn chưa chạy; nó không báo cáo benchmark của FlashAttention hay kernel trên máy. [KV2](lesson:kv-layout) tiếp tục phần memory accounting, còn [S2](lesson:sys-inference) đặt các thành phần vào serving pipeline.
