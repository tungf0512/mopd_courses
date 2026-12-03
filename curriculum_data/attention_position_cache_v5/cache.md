# kv-lifecycle
## Tại sao được phép giữ lại keys và values?
KV cache lưu activations theo layer của những tokens đã được xử lý để tránh tính lại prefix. Nó khác model weights và khác bộ nhớ hội thoại dạng văn bản. Một cache tensor chỉ có ý nghĩa khi biết nó được tính từ prefix nào, model/config nào, logical positions nào và visibility nào. Hai mảng cùng shape chưa đủ để được dùng thay cho nhau.

Có thể chứng minh tính hợp lệ bằng quy nạp theo layer cho causal decoder thông thường. Tại input, embeddings của old tokens không đổi nếu IDs và vị trí của chúng giữ nguyên. Trong mỗi layer, old query chỉ thấy old prefix, nên thêm token ở tương lai không đổi các key/value nó được phép đọc. Nếu attention và các phép biến đổi còn lại giữ nguyên, old hidden states ở layer sau cũng không đổi. Vì vậy K/V được suy từ chúng có thể dùng lại khi append.

Chứng minh cần cùng weights, positional recipe, mask, mode và phép tính không có dependence mới vào tương lai. Dropout ngẫu nhiên, batch-dependent normalization trong training, đổi adapter hoặc đổi rules theo current length có thể phá giả định. Với bidirectional attention, old tokens có thể thấy token mới, nên append thường đổi old states. Cache causal inference không phải kỹ thuật mặc định để thay thế full-sequence training hoặc caching encoder tùy ý.

## Prefill tạo state và logits nào?
Prompt gồm P input IDs x0..x(P−1). Prefill causal xử lý chúng, tạo K/V cho P vị trí trong mỗi layer và logits tại các vị trí input. Logit ở vị trí P−1 dùng để dự đoán xP. Sampling từ logit ấy tạo token đầu tiên y0, nhưng y0 chưa có K/V chỉ vì đã được chọn. Cache sau prefill vẫn chứa P input tokens, trừ khi engine đã thực hiện thêm một forward riêng.

Để dự đoán token sau y0, đưa y0 vào model tại logical position P, cùng prefix cache. Forward tạo Q/K/V của y0, append K/V và trả logit dự đoán vị trí P+1. Lúc này cache dài P+1. Với prompt ba tokens, chuỗi record là prefill: processed3; sample y0: processed vẫn3; feed y0: processed4; sample y1: processed vẫn4. Số tokens đã sample và số tokens đã được forward không phải cùng một counter.

Nếu y0 là EOS và request kết thúc ngay, engine có thể không cần forward EOS để tạo state nữa. Một engine khác có thể ghi thêm state vì hợp đồng riêng. Khi xem cache length, phải hỏi nó đếm processed input, allocated slots hay tokens được giữ trong cửa sổ. Nhầm các counters này là nguồn lỗi lệch một bước, dù attention formula hoàn toàn đúng.

## Vì sao thường cache K/V mà không cache old Q?
Khi xử lý token mới, cần query mới để đọc các K/V cũ và K/V của chính nó theo causal mask. Old queries đã tạo outputs cho old positions và không được tính lại trong incremental inference chuẩn. Tương lai cần old K/V làm nguồn, không cần old Q để trả lời query mới. Điều đó giải thích sự bất đối xứng của cache, thay vì chỉ ghi nhớ tên một optimization.

Cache vẫn không lưu toàn bộ thông tin có thể cần cho mọi API. Ví dụ một prefix hit hoàn toàn có thể cung cấp đầy đủ K/V nhưng không lưu last logits hoặc last hidden state để sample token kế tiếp. Engine phải có contract rõ về việc lưu đầu ra ấy hay xử lý lại token biên với cache length phù hợp. Không nên gọi model với zero input rồi giả định có thể lấy logits từ K/V theo mọi implementation.

## Chunked prefill và mask với absolute offsets
Prefill có thể được chia chunks để lập lịch hoặc giới hạn peak memory. Nếu đã có prefix L và nhận T tokens mới, query local index r đứng tại logical position L+r. Key j trong prefix cộng chunk được phép nếu j≤L+r, bên cạnh padding/document/window rules khác. Với L=3,T=2, query3 thấy0..3 và query4 thấy0..4. Không cho query3 thấy key4 dù chúng được xử lý trong cùng forward.

Output của chunked prefill có thể khớp full prefill về toán học dưới các giả định đã nêu; floating-point kernels khác nhau có thể cho chênh lệch nhỏ. Thứ tự batching không được làm request này đọc cache của request khác. Đây là lý do attention mask, sequence metadata và mapping không thể suy từ một global tensor length. [AT2](lesson:at-heads) nêu bẫy alignment của rectangular mask trong API cụ thể.

## Cache trong cross-attention và chi phí thực
Trong encoder–decoder, decoder cross-attention K/V suy từ encoder outputs có thể được tính một lần nếu source và các phép chiếu giữ nguyên. Decoder self-attention cache lại tăng theo phần target được xử lý. Hai loại cache có dependencies và dimensions khác; không gộp chúng thành một chuỗi append chung chỉ vì cùng có hai tensor K,V. Đổi source invalidates cross state và có thể cả decoder states đã phụ thuộc source ấy.

Với t keys được giữ, một query mới cần attention arithmetic bậc O(tD_head) cho mỗi head khi dimensions khác giữ cố định. Tính lại attention cho mọi query của prefix có chi phí bậc O(t²D_head). So sánh này chỉ nói phần attention tại một bước, không xóa projection/MLP costs, cache reads hoặc tổng chi phí qua nhiều bước sinh. Prefill vẫn phải xử lý prompt; full attention decode còn đọc lượng K/V tăng theo t.

## Ghi lại state trước khi tối ưu
Lab đưa ra một decoder toy, dùng ID làm nguồn key/value và tính attention cho query cuối để trình bày record prefill, sample, append và chunks. Nó không đại diện Transformer nhiều layer hoặc throughput phần cứng. Reference được cung cấp để người học dự đoán và tự chạy sau; đợt cập nhật này chỉ đọc source và chưa thực thi lab.

Khi giải một bug cache, hãy ghi riêng input IDs mới, logical positions, processed length, retained keys, allocated capacity và logit nào dự đoán token nào. Sau đó nêu giả định nào cho phép reuse old states. [KV2](lesson:kv-layout) dùng các đại lượng đó để tính memory; [KV3](lesson:kv-validity) xem state bị thay đổi hoặc bỏ đi trong windows, prefix reuse và speculative decoding.

# kv-layout
## Đếm payload trước khi đếm dung lượng được cấp
Với L layers, B sequences cùng giữ T tokens, H_kv key/value heads, D_head cho cả K và V, mỗi phần tử b bytes, payload cache đầy đủ là 2LBTH_kvD_head b bytes. Hệ số2 là hai tensors K và V, không phải hai bytes hay hai lượt forward. Công thức giả định các layer giống nhau, cache không nén và cùng dtype cho K/V. Với lengths khác nhau, thay BT bằng tổng retained lengths khi storage thực sự packed.

Dạng tổng quát hơn theo layer và request cộng T_{l,r} H_{kv,l}(D_{k,l} b_{K,l}+D_{v,l} b_{V,l}). Nhờ viết tổng, ta thấy hybrid layers, unequal dimensions hoặc mixed cache dtypes không luôn rút về một hệ số chung. Công thức payload cũng chưa đếm block tables, alignment, quantization scales, allocator capacity, workspace và các tensors khác của model.

## Một ví dụ nhỏ và một ví dụ dung lượng lớn
Lấy L=2,B=1,H_kv=1,T=4,D_head=2,b=2. Payload là2×2×1×4×1×2×2=64 bytes. Giữ mọi thứ và đổi H_kv thành4 cho256 bytes. H_q có thể vẫn bằng4 trong cả hai trường hợp: GQA/MQA tiết kiệm từ số heads được lưu, không phải tự giảm số query outputs. Một implementation lặp K/V trước khi lưu sẽ không đạt footprint của công thức H_kv nhỏ.

Với L=32,D_head=128,b=2,B=1,T=128000, H_kv32 cho67.108.864.000 bytes, tức62,5 GiB; H_kv8 cho15,625 GiB; H_kv1 cho1,953125 GiB. Nếu T=131072, tức128×1024 tokens, các số lần lượt là64;16;2 GiB. GiB luôn chia2³⁰ bytes. Ghi rõ token count tránh trộn ký hiệu128k thập phân với128Ki và làm phép tính có vẻ mâu thuẫn.

## Paging tách địa chỉ logic khỏi vật lý
Một cache contiguous có thể phải reserve capacity cho độ dài tối đa hoặc chuyển dữ liệu khi tăng size. Paging chia sequence thành các blocks logic và ánh xạ chúng đến physical blocks. Kernel vẫn phải đọc đúng key/value của từng logical token; paging không tự thay score hoặc causal visibility. Physical block7 có thể chứa tokens0..3, nên page ID không phải position ID cho RoPE.

Với block size4 và hai sequence dài5,3, cần ceil(5/4)+ceil(3/4)=3 blocks, tương đương12 token slots. Có8 tokens có ích và4 slots chưa dùng. Nếu một cách reserve khác cấp8 slots cho mỗi request, nó cấp16 slots. Đây là ví dụ capacity accounting, không phải benchmark. Paging vẫn có rounding waste ở block cuối, block-table overhead và lựa chọn block size; không bảo đảm mọi workload đều hết fragmentation hoặc nhanh hơn.

## Chia sẻ prefix cần immutable state
Hai requests có cùng prefix token IDs và cùng computation contract có thể chia sẻ các blocks K/V của phần ấy. Điều kiện bao gồm model/adapter, positional rule, masks và những inputs khác đã ảnh hưởng hidden states. Cùng chuỗi ký tự chưa đủ nếu tokenizer hoặc boundary tạo token IDs khác; xem [TK2](lesson:tk-bpe). Cùng suffix nhưng prefix trước đó khác cũng chưa đủ, vì hidden states causal chứa ảnh hưởng của lịch sử trước suffix.

Shared blocks cần được coi là immutable cho các nhánh đang đọc. Nếu last block còn chỗ và hai nhánh muốn append tokens khác nhau, ghi vào cùng physical block sẽ gây lẫn state. Copy-on-write tạo bản riêng trước khi sửa phần shared; reference counts theo dõi block còn được nhánh nào sử dụng. Lab dùng tuple prefix cùng hai list tails riêng để minh họa đúng ownership; nó cũng cho một shared mutable list để thấy append của một nhánh ảnh hưởng nhánh kia như thế nào.

## Beam reorder là đổi toàn bộ state theo parent
Một bước beam search có thể chọn parent indices [2,0,2]. Beam mới0 nhận state beam cũ2; beam mới1 nhận state cũ0; beam mới2 cũng bắt đầu từ state cũ2. Phải áp mapping lên K/V ở mọi layer và metadata liên quan: lengths, positions, masks, block references và state riêng của decoding. Đổi thứ tự logits mà để cache theo batch order cũ làm query đọc sai lịch sử.

Hai beams cùng parent có thể chia sẻ prefix nhưng phải tách mutations khi append khác nhau. Copy tensor và share immutable blocks là hai implementation choices; cả hai phải giữ đúng semantics. Khi một request kết thúc hoặc beam bị loại, giải phóng reference của nó không được phá block còn được người khác dùng. Vì vậy cache management có cả memory ownership, không chỉ tensor concatenation.

## Đọc memory và latency theo cùng workload
Memory weights, KV payload, attention workspace và reserved allocator memory là các con số khác nhau. Muốn hiểu hết memory, cần ghi batch/retained lengths, architecture, dtype, capacity policy và phần overhead được tính. Còn latency bao gồm prefill, scheduling, cache movement và decode. Một prefix hit tiết kiệm computation nhưng có chi phí lookup/mapping và yêu cầu có next-token logits hoặc cơ chế biên đúng như [KV1](lesson:kv-lifecycle).

Lab chỉ thực hiện phép đếm, page mapping, ownership và beam records bằng Python chuẩn; không cấp phát GPU cache hay gọi serving engine. Các con số trên là phép nhân chia có giả định, không phải quan sát memory trên máy. [S2](lesson:sys-inference) nối paging với continuous batching; [KV3](lesson:kv-validity) xét các thay đổi làm cache mất hiệu lực và phân biệt nén, di chuyển, eviction với reuse chính xác.

# kv-validity
## Cache hit là lời khẳng định về computation
Một cache có thể được dùng lại khi state được lưu chính là state mà computation hiện tại cần cho prefix tương ứng, trong phạm vi numerical contract đã chọn. Cache key vì thế không chỉ là tên model và độ dài. Token IDs, weights/adapters, positions, positional recipe, masks, encoder source hoặc các inputs khác có thể ảnh hưởng state. Đổi một thành phần không phải lúc nào cũng cần tính lại toàn bộ mọi layer, nhưng phải phân tích dependencies trước khi quyết định phần nào còn hợp lệ.

Ví dụ đổi token thứ5 có thể giữ state cho causal prefix0..3 theo các giả định của [KV1](lesson:kv-lifecycle), nhưng state từ vị trí4 trở đi cần tính lại. Đổi toàn bộ model weights thường không cho phép giữ K/V cũ. Đổi layout vật lý có thể giữ semantics nếu chuyển dữ liệu và metadata đúng; đổi RoPE scaling lại sửa phép tính attention, không chỉ sửa địa chỉ memory.

## Prefix reuse dùng token boundary thật
Hai văn bản có common string prefix chưa chắc tạo cùng token prefix sau khi token hóa phần nối tiếp. Tokenizer có thể merge qua biên, template có thể thêm special tokens, và cùng từ có thể mang token khác khi đứng sau khoảng trắng. Reuse phải so prefix IDs thực và computation metadata. Khi người dùng sửa prompt, longest common token prefix cho một ranh giới ứng viên; các state phụ thuộc input khác vẫn phải khớp.

Dù prefix IDs trùng, dynamic positional frequencies phụ thuộc context length có thể làm state cũ không còn đúng với computation mới. Nếu việc đổi recipe tác động attention ở layer trước, chỉ sửa old rotated K ở layer sau chưa khôi phục hidden states đã lệch. Đây là phân tích dependency, không phải quy tắc rằng mọi cache API đều phải triển khai cùng invalidation policy.

## Sliding window khác bỏ bớt một full-attention cache
Nếu model vốn được định nghĩa với local attention window W, những keys không thể được queries tương lai đọc trực tiếp nữa có thể được bỏ khỏi cache theo đúng window contract. Logical positions vẫn tiếp tục tăng; ring-buffer slot quay vòng không làm token mới trở lại vị trí0 trong văn bản. Phải giữ cả position counter và retained range, vì số slots vật lý có thể đứng yên khi tổng processed tokens tăng.

Một model hybrid có local layers và global layers, nên retained lengths khác nhau theo layer. Không được áp một window chung rồi kết luận model function giữ nguyên. Đặc biệt, cắt K/V cũ khỏi một full-attention model để vừa memory là thay phép tính của model, dù output vẫn có vẻ hợp lý. Local model cũng có thể truyền thông tin xa gián tiếp qua hidden states; window không có nghĩa mọi ảnh hưởng quá W tokens đều bị xóa sạch khỏi mạng.

## Eviction đổi cả mẫu số: một phản ví dụ
Giả sử một hàng có ba scores đều0 và values0,0,6. Output đầy đủ là2. Bỏ key đầu có value0, hai key còn lại nhận weights1/2,1/2 nên output thành3. Dù key bị bỏ đóng góp value trực tiếp bằng0, nó vẫn tham gia normalization trước eviction. Vì vậy không thể đánh giá tác động chỉ bằng norm của value bị bỏ.

Với cùng query, retained scores và values giữ nguyên, gọi α là tổng probability mass của tập bị loại trước eviction. Nếu 0<α<1, O=(1−α)O_keep+αO_drop, trong đó hai nhóm được normalize riêng. Với α=0, loại nhóm zero-mass không đổi output và không cần định nghĩa O_drop. Nếu mọi value có norm≤M thì ||O−O_keep||≤2Mα theo triangle inequality. Đây là bound cho một hàng attention cố định. Nó không tự chặn sai số qua nhiều layers, thay đổi queries tương lai hoặc chất lượng câu trả lời; α cũng phụ thuộc query.

## Quantization và offload thay những gì?
Quantized KV lưu gần đúng K/V với scale và format đi kèm. Sai số K có thể đổi scores rồi đổi softmax weights; sai số V đổi payload được trộn. Không nên coi giảm bits là lossless chỉ vì model vẫn chạy. Payload ít hơn cũng cần tính overhead scales, group size, alignment và chi phí dequantization. Một bài toán chất lượng cần task, lengths và baseline cụ thể, không chỉ tỉ lệ nén lý thuyết.

Offload chuyển tensors giữa các cấp memory. Nếu giá trị và metadata được bảo toàn, việc chuyển chỗ có thể giữ operator như cũ; nhưng transfer, synchronization và overlap ảnh hưởng latency. Di chuyển, quantize và evict là ba thao tác khác nhau. Không thể lấy một kết quả đúng cho offload lossless để bảo đảm eviction hoặc quantization giữ nguyên logits.

## Speculative decoding cần rollback cả state
Khi verify một chunk draft, target model có thể tạm tạo K/V cho tokens sau điểm bị từ chối. Chỉ prefix được chấp nhận mới được commit vào lịch sử; state của phần bị reject phải được bỏ hoặc khôi phục phù hợp với lần gọi tiếp theo. Nếu sampling có correction token mới, token đó chưa tự có target K/V chỉ vì đã được sample. Cần theo processed-token contract như ở prefill/decode thông thường.

Rollback phải bao gồm lengths, logical positions, page references và các state khác đã mutate. Với window/ring-buffer, verify chunk có thể đã ghi đè keys cũ còn cần khi quay lại: crop length đơn thuần không lấy lại dữ liệu đã mất. Một engine có thể giữ snapshot, ghi tạm hoặc giới hạn chunk; phải đọc contract cụ thể. Lab chỉ minh họa append/crop records khi old states còn được giữ, kèm ghi chú không áp dụng trực tiếp cho mọi cache backend.

Khi tự đánh giá một thiết kế, hãy phân loại thao tác thành exact reuse có điều kiện, thay layout, di chuyển memory hoặc approximation. Nêu state nào bị đổi và có thể phục hồi đến đâu. Lab standard-library chưa được chạy trong cập nhật này, và không xác nhận hiệu năng hay chất lượng của một serving library. Những ví dụ hữu hạn giúp người học giải thích failure modes trước khi đo một hệ thống thật.
