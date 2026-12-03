# pe-families
## Thứ tự đi vào attention ở đâu?
Attention không có positional information và không có mask bất đối xứng có tính equivariance theo hoán vị như [AT1](lesson:at-operator). Nhưng causal mask tự nó đã làm các vị trí có tập key nhìn thấy khác nhau. Vì thế không nên khẳng định một causal Transformer bỏ positional encoding thì hoàn toàn không thể dùng thông tin thứ tự. Câu hỏi thực tế là kiến trúc cung cấp loại tín hiệu vị trí nào, và model được huấn luyện để dùng tín hiệu đó ra sao.

Có ba nơi thường gặp để đưa vị trí vào: cộng một vector vào input, sửa scores bằng relative bias, hoặc biến đổi Q/K theo vị trí. Chúng không chỉ là ba cách viết cùng một phép tính. Hãy theo vị trí được đưa vào trước hay sau phép chiếu, có đi vào values không, được học hay cố định, và có phụ thuộc layer/head hay không. Những chi tiết này ảnh hưởng checkpoint compatibility và cache contract.

## Learned absolute embeddings và bốn hạng của score
Với learned absolute embeddings, hidden input ban đầu có thể là x_t+p_t, trong đó p_t là hàng trong bảng vị trí. Q và K được chiếu từ tổng ấy. Gọi A=W_Q W_Kᵀ theo row-vector convention, score chưa scale giữa hai vị trí là (x_i+p_i)A(x_j+p_j)ᵀ. Khai triển được bốn hạng: content–content, content–position, position–content và position–position.

Vì có các cross terms, positional contribution không đơn giản luôn là một hằng số chỉ phụ thuộc i−j. Cũng không thể lấy dot product của hai positional vectors rồi coi đó là toàn bộ attention score. Ví dụ W_Q=W_K=1 trong một chiều, x_i=2,p_i=1,x_j=3,p_j=4 thì score là3×7=21; bốn hạng6,8,3,4 cộng đúng21. Bỏ hai cross terms sẽ chỉ còn10 và đổi operator.

Một bảng có N rows chỉ định nghĩa lookup indices0..N−1. Tăng allocation hoặc resize bảng giải quyết giới hạn indexing theo cách được chọn, nhưng các rows mới chưa tự có hành vi đã học cho context dài. Khả năng chạy không lỗi, khả năng fit memory và chất lượng dùng thông tin xa là ba câu hỏi riêng. Tránh diễn giải context_length trong config như một bằng chứng về khả năng suy luận tại mọi độ dài.

## Sinusoidal encoding và ý nghĩa của nhiều tần số
Một cặp sinusoidal có dạng p(t)=(sin(tω),cos(tω)). Với offset δ, dùng công thức cộng góc sẽ biểu diễn p(t+δ) bằng một ma trận quay cố định tác động lên p(t), phụ thuộc δω. Dot product riêng của hai cặp này bằng cos((t−s)ω). Đây là một quan hệ đại số hữu ích về offsets; khi cộng vào token embeddings rồi qua projections/layers, toàn model chưa tự trở thành shift-invariant.

Nhiều ω tạo nhiều thang biến thiên: một số tọa độ thay đổi nhanh theo token, số khác chậm hơn. Không nên gọi từng chiều là mã định danh duy nhất của một vị trí; sin/cos có chu kỳ, và độ chính xác số cũng hữu hạn. Công thức có thể được tính ngoài phạm vi đã train, nhưng việc tính được vector chưa chứng minh model sẽ dùng vector ấy đúng ở độ dài mới. Mẫu phân bố distances trong training vẫn có vai trò.

## Relative bias và bucketing
Một họ relative-position methods sửa logit thành q_iᵀk_j/√d_k+b_h(bucket(i−j)). Bias có thể được học và phụ thuộc head; bucket gom nhiều distances vào cùng một nhóm, thường để không cần một parameter cho mọi offset. Đây là ví dụ họ phương pháp, không phải khẳng định tất cả relative encodings đều chỉ cộng scalar bias. Có phương pháp còn thay đổi vectors hoặc tương tác content–position.

Nếu hai distances rơi cùng bucket, riêng phần bias ấy không phân biệt chúng; content scores và các layer khác vẫn có thể khác. Vì vậy bucket clipping không tương đương cắt context. Một key rất xa vẫn có thể được nhìn thấy nếu mask cho phép, dù nhận cùng bias với một key khác. Khi đọc config, cần ghi sign convention i−j hay j−i, xử lý tương lai trong bidirectional attention và cách chia buckets giữa directions.

## ALiBi bằng một ví dụ xác suất
Trong causal setting, một dạng ALiBi cộng penalty −m_h(i−j) với j≤i và slope m_h>0. Token xa hơn nhận bias âm hơn trong cùng head; slopes khác nhau cho các head những prior khoảng cách khác nhau. Đây là bias trên scores, không phải mask buộc mọi key xa có weight0, và không phải kết luận model luôn ưu tiên token gần bất kể nội dung.

Lấy ba keys có khoảng cách0,1,2, content scores đều0 và slope ln2. Exponential weights tỉ lệ1,1/2,1/4; normalize thành4/7,2/7,1/7. Nếu content score của key xa tăng đủ lớn, nó có thể thắng penalty. Ví dụ này tách rõ prior vị trí khỏi tổng logit. Paper ALiBi có các thí nghiệm extrapolation cụ thể; kết quả đó không cấp bảo đảm chất lượng ngoài training context cho mọi architecture, dataset hoặc slope recipe.

## Chọn cách đọc thay vì chọn một phương pháp tốt nhất
Để so hai positional schemes, giữ rõ architecture, parameter budget, training lengths và evaluation lengths. Learned absolute, sinusoidal, relative bias, ALiBi và RoPE đặt những ràng buộc khác nhau lên operator; không có ranking phổ quát chỉ từ tên phương pháp. Model đã train với một scheme thường cần conversion hoặc thích nghi khi đổi scheme, thay vì một config switch được coi là tương đương.

Lab của bài cho phép tính bốn hạng score, dot product sinusoidal và weights ALiBi bằng Python chuẩn; reference chưa được thực thi trong đợt cập nhật này. Sau khi tự giải, hãy giải thích vì sao công thức sinusoid định nghĩa được tại t rất lớn vẫn không chứng minh retrieval tốt ở đó. [PE2](lesson:pe-rotary) dùng hình học quay để phân biệt relative-position identity với các điều kiện về checkpoint, context extension và KV cache.

# pe-rotary
## Xác định đúng vector và tọa độ được quay
RoPE thường được áp vào Q và K sau phép chiếu, trước attention scores. Với một cặp tọa độ, dùng column-vector convention R(φ)=[[cosφ,−sinφ],[sinφ,cosφ]]. Query tại m thành R(mθ)q, key tại n thành R(nθ)k. Phải ghi rõ convention này trước khi suy dấu của n−m. Row-vector code có thể dùng biểu thức transpose tương ứng mà vẫn đúng nếu mọi bước nhất quán.

Vì R(mθ)ᵀR(nθ)=R((n−m)θ), dot product sau quay bằng qᵀR((n−m)θ)k. Khi giữ cố định base vectors q,k và frequencies, positional factor phụ thuộc offset n−m. Content vẫn nằm trong q,k. Dịch toàn bộ văn bản có thể làm hidden states đổi do mask, boundaries hoặc các thành phần khác; identity này không nói output toàn model chỉ phụ thuộc khoảng cách.

## Ví dụ có cả hai tọa độ khác zero
Chọn q=(1,2),k=(3,4),θ=π/2,m=1,n=3. Query quay thành(−2,1); key quay thành(4,−3). Dot product là−8−3=−11. Offset n−m=2 cho gócπ, nên R(π)k=(−3,−4), và qᵀR(π)k=−3−8=−11. Norm của query vẫn √5, norm của key vẫn5: quay bảo toàn norm nhưng có thể đổi dot product giữa hai vector quay khác góc.

Nếu cùng cộng c vào m và n và giữ base vectors/frequencies như cũ, dot product không đổi. Nếu đổi riêng n, nó có thể tăng, giảm hoặc dao động. Với q=k=(1,0), score theo offset là cos(offset×θ), không giảm đơn điệu với khoảng cách. Vì vậy không nên biến một thảo luận decay tổng hợp trên nhiều frequencies thành mệnh đề mọi cặp token xa đều có score nhỏ hơn.

## Nhiều cặp, partial rotation và checkpoint layout
Với rotary dimension D_r chẵn, chia phần được quay thành D_r/2 cặp, thường dùng θ_j=base^(−2j/D_r). Có model chỉ quay D_r<D_head và để phần còn lại nguyên. Khi đó dot product còn có phần unrotated; không được thay D_r bằng toàn hidden size một cách tùy ý. Q và K phải dùng cùng quy ước frequencies và pairing cho phần đối chiếu.

Adjacent-pair layout ghép(0,1),(2,3); split-half layout có thể ghép(0,D_r/2),(1,D_r/2+1). Hai cách có thể liên hệ bằng permutation tọa độ nếu đồng thời map các weights và representations đúng. Chép nguyên một checkpoint qua implementation dùng layout khác thường không tương đương. Trong common Q/K RoPE, values không quay bằng cùng phép ấy; không nên suy từ tên rotary rằng mọi tensor trong block đều phải quay.

## Logical position khác tensor index và cache slot
Giả sử đã xử lý prefix dài P, token mới đứng ở logical position P dù tensor input của lần gọi mới chỉ dài một và có local index0. Q/K mới phải dùng vị trí theo model contract. Với left padding, các models có thể tạo position IDs từ attention mask hoặc dùng policy khác; cần theo policy đã train. Đừng suy position chỉ từ kích thước tensor sau padding.

Nếu cache lưu K đã quay, append token mới chỉ quay K mới một lần. Quay lại old K theo vị trí mới sẽ làm sai score. Một page trong bộ nhớ có thể được chuyển sang physical slot khác mà không đổi logical position của token; di chuyển memory không phải dời token trong văn bản. [KV1](lesson:kv-lifecycle) theo thời điểm ghi cache, [KV2](lesson:kv-layout) tách block table khỏi positions.

## Context extension là thay hình học, không chỉ tăng một giới hạn
RoPE có thể tính góc ngoài training range, nhưng model chưa chắc đã học dùng các phase differences ấy. Linear position interpolation thay t bằng t/s, với s>1, nên cùng khoảng cách token tạo phase difference nhỏ hơn trước. Nó nén tọa độ vào thang đã quen hơn và đồng thời thay đổi phân biệt khoảng cách ngắn. Paper Position Interpolation dùng một recipe có fine-tuning; không phải bằng chứng rằng mọi model đổi một hệ số là giữ nguyên chất lượng.

Các recipe theo tần số có thể chỉnh các bands khác nhau, còn đổi base làm thay đổi dãy frequencies. Hai thao tác này không mặc nhiên tương đương. Khi tái lập, phải lưu rotary dimension, base, pairing, scaling rule và các thresholds/length assumptions liên quan. Nếu frequencies được tính lại tùy current sequence length, old cached K có thể đang dùng một rule khác new Q. Ngay cả re-rotate old K cũng chưa bảo đảm sửa được hidden states ở các layer sâu vốn đã được tính bằng attention cũ. Đây là suy luận từ dependencies, không phải claim mọi dynamic implementation đều mắc lỗi.

## Đánh giá tách được nguyên nhân
Một lần chạy context dài không bị lỗi indexing mới chứng minh giới hạn đó được xử lý trong lần chạy ấy. Hãy tách allocation, numerical stability, cached/full-prefix agreement và chất lượng retrieval/reasoning theo độ dài, vị trí thông tin và task. Agreement còn cần cùng model, mask, positions, mode và tolerance; nó không tự chứng minh câu trả lời đúng về nội dung.

Lab cung cấp phép quay hai chiều, identity và ví dụ quay hai lần sai bằng standard library, không import model hoặc đọc checkpoint. Nó chưa chạy trong đợt này. Khi trình bày lại, hãy nêu vector nào giữ cố định trong identity và state nào cần vô hiệu hóa khi đổi RoPE recipe. [KV3](lesson:kv-validity) đặt những điều kiện đó vào hợp đồng cache dùng lại giữa nhiều requests hoặc nhiều nhánh decoding.
