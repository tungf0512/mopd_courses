@lesson sys-inference | S2 | Suy luận hiệu quả: KV Cache, Batching & Speculative Decoding
@sig meaning.h3.p.mathdeep.viz.anim.conceptlab.h3.p.h3.p.mathdeep.h3.p.code.anim.h3.p.h3.gpulab.h3.p.summary.reflist.h3.p.p.reflist.p.p.h3.p.quiz
@title
Suy luận hiệu quả: nhớ lại, gom nhóm và đoán trước
@short
Suy luận nhanh: cache, batch, đoán trước
@lede
Mô hình viết từng token một, và mỗi token lại đòi một lượt chạy qua toàn bộ mạng. Làm sao để việc ấy nhanh lên nhiều lần mà câu trả lời vẫn đúng như cũ?
@studio
- Một bạn mới vào nhóm hỏi: "Sao sinh văn bản lại chậm, và KV cache giúp được gì?" Hãy giải thích bằng lời của bạn, kèm một ví dụ có số và một trường hợp mà cache hoặc batching không còn giúp nhiều.
- Tự suy lại công thức dung lượng KV cache từ câu hỏi "mỗi token phải nhớ những gì?". Sau đó chỉ ra công thức ấy cần những giả định nào, và khi nào thì prefill bị giới hạn bởi phép tính còn decode bị giới hạn bởi băng thông.
- Bạn phải sinh rollout cho một vòng post-training (bài FW3) trên một GPU. Hãy đề xuất cỡ batch, dự đoán thông lượng thay đổi ra sao khi tăng gấp đôi batch, rồi nghĩ một phép đo có thể chứng minh bạn đoán sai.
@body

[[0 meaning]]
.why Khi dùng mô hình hoặc khi sinh rollout để huấn luyện RL, phần lớn thời gian có thể nằm ở việc sinh token. Nhiều hay ít còn tùy số request (mỗi request là một câu hỏi gửi tới máy) và cách bạn huấn luyện. Hiểu KV cache, batching và FlashAttention giúp bạn đo đúng chỗ tắc, chọn engine và ước lượng một vòng post-training mất bao lâu.
.learn
- Tự đo trên GPU xem KV cache và batching giúp nhanh hơn bao nhiêu.
- Giải thích khi nào prefill bị giới hạn bởi phép tính, khi nào decode bị giới hạn bởi băng thông bộ nhớ.
- Hiểu continuous batching và PagedAttention giải quyết chuyện gì.
- Ước lượng KV cache cho phép bạn chạy batch lớn tới đâu.
.pre F6.5 về attention nhân quả và cache, F7.6 về kích thước cache, P1 về roofline (khi nào nghẽn ở phép tính, khi nào ở bộ nhớ), S1 về cách đếm FLOP và byte.
.next KV1–KV3 mổ kỹ cache. SD7 chứng minh phần đoán trước. FW3 dùng vLLM để sinh rollout cho GRPO, U3 xem máy sinh và máy huấn luyện lệch nhau ra sao, D3 hỏi mô hình diffusion còn giữ được cache không.
[[/]]

Bạn đã biết mô hình ngôn ngữ sinh chữ theo kiểu nối đuôi: đoán một token, gắn nó vào cuối, rồi đoán token tiếp theo. Bài này đi tìm những việc thừa trong vòng lặp ấy, với ba ý tưởng lớn: nhớ lại thay vì tính lại, phục vụ nhiều người cùng lúc, và đoán trước vài bước rồi kiểm tra.

## S2.1 | KV cache: nhớ lại thay vì tính lại

Giả sử prompt có 4 token và bạn muốn sinh thêm 3 token. Nếu mỗi bước đều đưa cả chuỗi qua mạng từ đầu, bạn xử lý lần lượt 4, 5 rồi 6 vị trí, tổng cộng 15. Nhưng vị trí cũ có gì thay đổi đâu. Với attention nhân quả, token đứng trước không nhìn thấy token đứng sau, nên key và value của nó vẫn y như bước trước. Giữ chúng lại, bạn chỉ cần xử lý 4 vị trí của prompt rồi thêm 1 và 1, tổng cộng 6.

Bộ nhớ giữ các key và value cũ ấy gọi là **KV cache**. Mỗi lượt forward chỉ xử lý token mới, rồi nối key và value của token đó vào cache.

Phép dùng lại này có điều kiện. Trọng số, phần đầu câu, vị trí, mask và chế độ chạy của mô hình đều phải giữ nguyên. Attention theo cửa sổ, cross-attention hay attention hai chiều phải xét riêng. Cũng nên nhớ rằng một token vừa được chọn thì chưa có trong cache; nó phải đi qua mô hình đã. [KV1](lesson:kv-lifecycle) theo từng bước của câu chuyện này.

Đổi lại tốc độ, ta phải trả bằng bộ nhớ, và khoản phải trả đếm được:

[[3 mathdeep]]
% công thức (giữ nguyên): \text{bytes} = 2 \times n_{\text{layer}} \times n_{\text{kv-heads}} \times d_{\text{head}} \times \text{seq\_len} \times \text{batch} \times \text{bytes/elem}
.name Dung lượng KV cache
.read
- 2 :: Một phần cho key, một phần cho value.
- n_{\text{kv-heads}} :: Số head của key và value. Với **GQA** (grouped-query attention), nhiều head query dùng chung một head key/value, nên số này nhỏ hơn số head query và cache nhẹ đi hẳn.
- \text{seq\_len}\times\text{batch} :: Tổng số token đang được giữ. Đây là phần dữ liệu thật; bộ nhớ mà engine xin cấp có thể nhiều hơn.
.whole Cứ mỗi token, ở mỗi lớp, ta cất một key và một value. Công thức giả định mọi lớp dùng cùng $d_{\text{head}}$ và cùng kiểu số. Nếu giữ toàn bộ, cache lớn dần theo số token đã đi qua mô hình. Nếu cấp phát tĩnh thì dung lượng cố định ngay từ đầu, còn lớp dùng cửa sổ chỉ giữ một số token có giới hạn; mô hình trộn nhiều loại lớp thì phải cộng riêng từng loại.
.intuition Với câu dài và batch lớn, cache có thể nặng hơn cả trọng số. GQA giảm dung lượng theo đúng số head key/value được lưu. Chất lượng có ngang attention nhiều head thông thường hay không thì phải đo, công thức bộ nhớ này không trả lời được.
.origin Đây là kiểu đánh đổi quen thuộc giữa phép tính và bộ nhớ: tốn thêm chỗ để khỏi tính lại. Khi phục vụ nhiều request dài, chính chỗ chứa ấy lại trở thành nút thắt.
[[/]]

Thay số của mô hình cỡ LLaMA-3-8B ở S1: 32 lớp, 8 KV head, mỗi head rộng 128 chiều, bf16 nặng 2 byte. Một token tốn $2\times32\times8\times128\times2=131\,072$ byte, tức đúng 128 KiB mà S1 đã báo.

[[4 viz]]
% id=kvcache
[[/]]

[[5 anim]]
% scene=kvcache id=anim-sys-inference-1
.lens Để ý các vị trí cũ: có cache thì chúng nằm yên, tắt cache thì bước nào chúng cũng bị tính lại.
[[/]]

[[6 conceptlab]]
% model=kv id=sys-inference-lab-1
.lens Thử tăng gấp đôi độ dài chuỗi, rồi giảm số head key/value đi một nửa. Đoán trước dung lượng sẽ ra sao. Con số này mới là phần dữ liệu của cache, chưa phải toàn bộ bộ nhớ GPU.
[[/]]

## S2.2 | Batching: nhiều request đi chung một chuyến

Một GPU chỉ phục vụ một người thì phần lớn sức của nó bỏ không. Cách tự nhiên là gom nhiều request lại chạy cùng lúc. Rắc rối nằm ở chỗ các request dài ngắn khác nhau, và lúc bắt đầu bạn chưa biết ai sẽ viết dài.

Nếu cứ dành sẵn cho mỗi request một vùng nhớ theo độ dài tối đa, thì một câu trả lời 50 token vẫn chiếm chỗ của câu 4.000 token. Phần dành sẵn mà không dùng tới ấy gọi là lãng phí nội bộ, và nó rất lớn.

**PagedAttention**, ý tưởng trong vLLM, mượn cách hệ điều hành quản lý RAM: chia KV cache thành những trang nhỏ, cần tới đâu cấp tới đó. Nhờ vậy ít bị phân mảnh và ít phải cấp dư hơn. Lợi được bao nhiêu thì tùy các request của bạn dài ngắn ra sao và bạn so với hệ thống nào, nên phải đo.

## S2.3 | Speculative decoding: đoán trước rồi kiểm tra

Cache và batching chưa đụng tới một điều khó chịu: token sau phải chờ token trước. Lúc huấn luyện thì không phải chờ, vì teacher forcing ở [F8](lesson:g1-sampling) cho sẵn cả câu nên mọi vị trí được chấm trong một lượt. Speculative decoding mượn lại lợi thế đó bằng một đoạn nháp.

Một mô hình nháp (draft) viết trước $\gamma$ token. Mô hình đích (target) đọc cả đoạn nháp trong một lượt forward và chấm mọi vị trí cùng lúc. Ta nhận các token nháp từ trái sang phải, gặp token đầu tiên bị từ chối thì cắt ở đó và lấy mẫu một token sửa lại. Nếu cả đoạn được nhận, lượt chấm ấy còn cho thêm một token thưởng.

Nghe thì có vẻ ta đang pha văn của mô hình nháp vào kết quả. Vậy mà nếu chọn luật nhận và luật sửa đúng cách, phân phối đầu ra vẫn là của mô hình đích. Gọi $p$ là phân phối của mô hình nháp và $q$ là phân phối của mô hình đích, tại cùng một phần đầu câu:

[[11 mathdeep]]
% công thức (giữ nguyên): a_i=\min(1,q_i/p_i),\quad\alpha=\sum_i\min(p_i,q_i),\quad R_i=\frac{[q_i-p_i]_+}{1-\alpha}\;(\alpha<1)
.name Luật nhận, từ chối giữ đúng phân phối của mô hình đích
.read
- p(\cdot) :: Phân phối mà mô hình nháp thật sự dùng để lấy mẫu, sau khi đã áp temperature, top-p và các phép biến đổi của nó.
- q(\cdot) :: Phân phối ta muốn có ở đầu ra, cũng đã áp các phép biến đổi của mô hình đích.
- [q-p]^{+} :: Phần xác suất mà mô hình nháp còn đưa thiếu. Chia cho $1-\alpha$ để tổng bằng 1. Khi $\alpha=1$ thì không bao giờ có từ chối, nên không cần tới phần này.
.whole Token $i$ tới được đầu ra bằng hai đường: được nhận với khối lượng $\min(p_i,q_i)$, hoặc được lấy ra lúc sửa với khối lượng $[q_i-p_i]_+$. Cộng lại đúng bằng $q_i$. Điều này đúng khi tính chính xác tuyệt đối, và khi $p$, $q$, bước chuẩn hóa cùng trạng thái cache đều đúng. Nó nói về phân phối; dùng cùng seed vẫn có thể ra chuỗi khác.
.intuition Mô hình nháp càng giống mô hình đích thì càng nhiều token được nhận. Nếu hai bên lệch nhau nhiều, bạn trả tiền chạy nháp lẫn tiền kiểm tra mà chẳng nhận được mấy token, và có thể chậm hơn chạy một mình mô hình đích.
.origin Leviathan và cộng sự (Algorithm 1, Appendix A) và Chen và cộng sự về speculative sampling. Các bài báo có thể dùng chữ $p$, $q$ ngược nhau; SD7 ghi rõ $P$ là nháp, $Q$ là đích.
[[/]]

Thử với hai token A và B. Nháp có $p=(0{,}8;\,0{,}2)$, đích có $q=(0{,}5;\,0{,}5)$. Khi nháp đề xuất A, ta nhận với xác suất $0{,}5/0{,}8=0{,}625$, nên A tới đầu ra với khối lượng $0{,}8\times0{,}625=0{,}5$. Khi nháp đề xuất B thì luôn nhận, được $0{,}2$. Phần bị từ chối là $0{,}3$, và lúc sửa ta chỉ lấy B, vì chỉ B đang thiếu. Tổng của B là $0{,}2+0{,}3=0{,}5$. Cả hai khớp đúng $q$.

:::far Vứt bớt mẫu, nhưng không phải bốc lại
Nhận hay từ chối theo tỉ số đích trên nguồn là ý của rejection sampling ở [MC2](lesson:mc-hard-targets). Ở đó, mẫu bị loại thì bốc lại từ đầu. Ở đây ta sửa ngay từ phần đích còn thiếu, nên vòng nào cũng chắc chắn ra token. Tỉ lệ nhận $\alpha$ bằng $1-\mathrm{TV}(p,q)$, với TV là khoảng cách giữa hai phân phối ở [IT4](lesson:it-relative-entropy). Trong ví dụ trên, TV là $0{,}3$ và $\alpha=0{,}7$.
:::

Định lý này không đòi mô hình nháp phải nhỏ hay rẻ. Nhanh hơn hay không là chuyện khác, tùy chi phí thật. Mỗi vòng ta được trung bình bao nhiêu token? Lab dưới đây mô phỏng câu hỏi ấy, còn [SD7](lesson:sd-speculation) chứng minh đầy đủ và xét cả lúc gặp EOS hay chạm giới hạn độ dài.

[[14 code]]
.title Mỗi vòng đoán trước được bao nhiêu token?
.prompt Giả sử mỗi token nháp được nhận với cùng xác suất $\alpha$, độc lập với nhau, nháp dài $\gamma$ token, chưa xét EOS hay giới hạn độ dài. Mỗi vòng luôn có thêm một token sửa hoặc token thưởng.

Hãy tự suy ra số token trung bình mỗi vòng là $1+\alpha+\dots+\alpha^\gamma$ với $\alpha\in[0,1)$, rồi so công thức ấy với kết quả mô phỏng.
.explain Với $\alpha=0{,}9$ và $\gamma=5$, công thức cho khoảng $4{,}686$ token mỗi vòng. Đừng đọc thành "nhanh hơn 4,686 lần": một vòng còn tốn thời gian chạy nháp, thời gian kiểm tra và các chi phí phụ. Mô phỏng này cũng giả định xác suất nhận không đổi, điều hiếm khi đúng với văn bản thật.
[[/]]

[[15 anim]]
% scene=spec id=anim-sys-inference-2
[[/]]

## S2.4 | FlashAttention: bớt ghi ra bộ nhớ

Bên trong một lượt attention cũng có chỗ phí. Nếu cài thẳng theo công thức, với chuỗi dài $L$ ta tạo ra bảng điểm $L\times L$, ghi nó ra bộ nhớ lớn của GPU (HBM), rồi lại đọc vào để tính softmax. GPU mất nhiều thời gian chờ những lượt ghi và đọc này.

FlashAttention chia phép tính thành các ô nhỏ vừa với bộ nhớ nhanh trên chip, cập nhật softmax dần dần theo từng ô và gộp các bước lại. Bảng điểm lớn không bao giờ phải ghi trọn ra ngoài. Về mặt toán học, kết quả vẫn là attention đầy đủ; trên máy, vài bit cuối có thể lệch do làm tròn.

Số phép tính vẫn tăng theo bình phương độ dài, dù con số FLOP cụ thể có thể đổi do phải tính lại vài chỗ. FlashAttention-2 giảm tiếp phần FLOP ngoài phép nhân ma trận và chia việc theo cách khác. Nhanh hơn bao nhiêu thì tùy độ dài chuỗi và phần cứng. Cách tính softmax theo từng ô được suy ra ở [AT3](lesson:at-streaming).

## S2.5 | Prefill và decode: hai giai đoạn, hai nút thắt

Bạn có để ý rằng chatbot thường im một lát rồi chữ mới chảy ra đều đều? Khoảng im ấy gồm **prefill**, lúc mô hình đọc cả prompt một lượt. Phần chữ chảy ra là **decode**, mỗi lượt một token.

Hai giai đoạn này nằm ở hai phía của mái nhà roofline trong [P1](lesson:pt-tensor). Prefill có nhiều token cùng lúc, các ma trận lớn, nên với mỗi byte đọc vào GPU làm được rất nhiều phép tính. Nó thường bị giới hạn bởi tốc độ tính. Decode với batch nhỏ thì ngược lại: để sinh đúng một token, GPU vẫn phải đọc toàn bộ trọng số và KV cache. Nó thường bị giới hạn bởi băng thông bộ nhớ, tức số byte đọc được mỗi giây.

:::slow Máy tính nhanh thế, sao mỗi giây chỉ ra vài trăm token?
Lấy số tròn. Trọng số nặng 16 GB, bộ nhớ đọc được 4.000 GB mỗi giây, vậy đọc hết một lượt mất 4 mili giây. Phép tính cho một token chỉ khoảng 16 tỉ FLOP; máy làm $10^{15}$ FLOP mỗi giây thì xong trong $0{,}016$ mili giây rồi ngồi chờ. Nhanh nhất cũng chỉ được 250 token mỗi giây. Cho 8 người đi chung một lượt đọc, bạn được gần 2.000.
:::

Xu hướng ấy có ngoại lệ. Prompt ngắn, câu rất dài, batch lớn hay kernel khác đều có thể đổi nút thắt. Tăng batch làm **thông lượng** (tổng số token mỗi giây của cả máy) tăng, vì một lần đọc trọng số phục vụ nhiều chuỗi. Cái giá là mỗi người có thể phải chờ lâu hơn, còn activation và KV cache thì phình ra. Vì thế khi báo cáo, hãy ghi cả số token mỗi giây lẫn thời gian của từng request.

## S2.6 | Tự đo trên B300

Những điều vừa nói đều có thể kiểm chứng bằng đồng hồ bấm giờ. Trước khi chạy, hãy viết ra dự đoán của bạn: tắt cache thì chậm đi mấy lần, và batch tới cỡ nào thì thông lượng thôi tăng?

[[19 gpulab]]
.goal Đo thời gian sinh 128 token khi có và không có KV cache. Sau đó tăng batch từ 1 lên 256, xem thông lượng (token/giây) thay đổi ra sao, và tính kích thước KV cache từ cấu hình của mô hình.
.expect Có cache sẽ nhanh hơn nhiều lần, và chuỗi càng dài thì chênh lệch càng lớn. Thông lượng tăng gần như tỉ lệ khi batch còn nhỏ, rồi chậm lại khi batch lớn; đỉnh bộ nhớ tăng theo batch vì KV cache. Nhìn đường cong này bạn sẽ hiểu vì sao vLLM (bài FW3) đạt thông lượng cao hơn nhiều so với `generate` của transformers: nó quản lý KV cache và gom batch khéo hơn.
.map
- S2.1 · KV cache :: `use_cache=False` buộc mô hình tính lại attention cho cả chuỗi ở mỗi bước, nên bước sau đắt hơn bước trước. So với `use_cache=True`, khoảng cách rộng dần khi chuỗi dài ra.
- S2.2 · Batching :: Vòng lặp tăng batch từ 1 lên 256, mỗi chuỗi đều sinh 256 token mới. Thông lượng tăng mạnh vì decode đang bị giới hạn bởi băng thông: mỗi lần đọc trọng số giờ phục vụ được nhiều chuỗi hơn.
- F7.6 · KV cache :: Dòng cuối tính KV cache cho mỗi token từ `num_hidden_layers`, `num_key_value_heads` và số chiều mỗi head, đúng công thức ở bài F7.6, rồi quy ra bộ nhớ cho 256 chuỗi dài 4.096 token.
- S2.5 · Prefill và decode :: `padding_side = "left"` đệm vào bên trái để mọi prompt trong batch kết thúc ở cùng một vị trí. Nhờ vậy các token mới được sinh thẳng hàng.
[[/]]

## S2.7 | Continuous batching: ai xong thì xuống, có chỗ thì lên

Trở lại việc gom nhóm ở S2.2. Batching kiểu tĩnh giống chuyến xe chờ mọi hành khách tới nơi mới đón lượt mới. Một request dài giữ cả batch lại, còn những chỗ đã xong thì bỏ trống. **Continuous batching** xét lại danh sách ở mỗi bước sinh: request nào xong thì rời đi, request đang đợi được xếp ngay vào chỗ trống.

Muốn làm được vậy, bộ nhớ phải linh hoạt, và PagedAttention lo phần đó. Mỗi request có các khối cache logic, được ánh xạ tới những khối vật lý nằm rải rác. Hai request có cùng phần đầu có thể trỏ chung vào một khối; khi một bên cần ghi khác đi thì mới chép riêng (copy-on-write). Điều này rất hợp khi bạn sinh nhiều câu trả lời cho cùng một prompt.

Cách này vẫn còn hao phí. Khối cuối của mỗi chuỗi thường không đầy, và bảng ánh xạ cũng tốn chỗ, nên lợi ích thật tùy độ dài chuỗi và cỡ khối. Muốn dùng chung phần đầu thì token và điều kiện tính toán phải khớp, và phải biết khối nào còn ai đang dùng. [KV2](lesson:kv-layout) làm rõ từng chuyện.

[[22 summary]]
.items
- Prefill dài thường bị giới hạn bởi tốc độ tính, decode batch nhỏ thường bị giới hạn bởi băng thông. Tăng batch thì được thêm thông lượng nhưng tốn bộ nhớ và có thể khiến từng request chờ lâu hơn.
- Lab GPU là khung để bạn tự đo cache và batching trên máy của mình; bài chưa kèm kết quả đo nào trên B300.
- Continuous batching, phân trang và dùng chung phần đầu là ba cơ chế khác nhau, mỗi thứ có điều kiện và chi phí riêng. Muốn so thì phải chạy trên cùng một loạt request.
[[/]]

[[23 reflist]]
[[/]]

## S2.8 | Theo một prompt đi qua engine của nanochat

Giờ thử tìm những ý trên trong mã thật. Sau khi nắm forward của GPT trong nanochat, bạn hãy mở `nanochat/engine.py`. Phần lõi này chỉ làm việc với các ID token; việc mã hóa văn bản và dựng khung hội thoại đã xong từ trước, ở bên ngoài.

Khi đọc, hãy lần theo bốn thứ: cache được tạo ở prefill, vị trí của token mới, phân phối dùng để lấy mẫu, và điều kiện dừng. Cẩn thận với những token do khung hội thoại chèn vào. Engine chưa hề lấy mẫu chúng, nên khi làm RL đừng tính chúng là hành động của mô hình.

Bài CPU của khóa giúp bạn so logits khi chạy lại cả chuỗi với logits khi dùng cache, kể cả khi nạp cache theo từng khúc. Nó kiểm tra tính đúng, không đo tốc độ của nanochat. Nếu muốn đo tốc độ thật, hãy tách prefill khỏi decode, ghi lại batch, độ dài, kiểu số, thiết bị và kernel, và nhớ đồng bộ GPU trước khi bấm dừng đồng hồ. Cache cho kết quả đúng vẫn chưa nói lên nó nhanh hơn bao nhiêu trên máy của bạn.

[[27 reflist]]
[[/]]

Muốn đi sâu vào KV cache, bạn học tiếp [KV1](lesson:kv-lifecycle) về vòng đời của cache, [KV2](lesson:kv-layout) về dung lượng và phân trang, rồi [KV3](lesson:kv-validity) về lúc cache không còn dùng được.

Về speculative decoding, [SD7](lesson:sd-speculation) có chứng minh đầy đủ, còn [SD8](lesson:sd-protocol) bàn cách ghi lại xác suất lúc sinh, EOS và ngân sách token.

## S2.9 | Request bị dừng giữa chừng thì nối lại thế nào?

Khi GPU đông khách, engine có thể tạm dừng một request để nhường chỗ. Để chạy tiếp về sau, nó tối thiểu phải nhớ: các token đã chốt, phiên bản mô hình và adapter, trạng thái của bộ giải mã và ràng buộc, bộ đếm vị trí, và ngân sách token còn lại.

KV cache không bắt buộc nằm trong danh sách ấy: khi các điều kiện tính toán khớp, engine prefill lại phần đã chốt là có. Nhưng nếu bạn muốn request viết tiếp đúng như khi không bị ngắt với cùng seed, thì prompt và seed là chưa đủ: phải có cả trạng thái của bộ sinh số ngẫu nhiên và cách thực thi giống nhau. [DS2](lesson:ds-recovery) phân biệt ba mức: nối lại cùng một request, lặp lại đúng từng bit, và giống nhau về phân phối.

Bộ lập lịch bất đồng bộ cũng làm việc đo thông lượng khó hơn. Nó đổi thành phần của batch, có thể đổi cả đường tính. Nếu nó còn bỏ luôn những mẫu quá dài hoặc bị lỗi, tập mẫu bạn nhận về đã khác tập mẫu bạn yêu cầu, và con số token mỗi giây đẹp lên một phần nhờ bỏ việc khó. Hãy đếm thời gian xếp hàng, thời gian phục vụ, thời gian nối lại, và cả số request chưa xong.

[[32 quiz]]
.qs
Q: Decode với batch nhỏ đang bị giới hạn bởi băng thông đọc trọng số. Vì sao tăng batch có thể làm thông lượng tăng?
A) Vì mỗi chuỗi cần ít phép tính hơn khi đi theo nhóm
*B) Vì một lần đọc trọng số phục vụ được nhiều chuỗi
C) Vì các chuỗi trong batch dùng chung một KV cache
D) Vì đọc nhiều chuỗi cùng lúc làm băng thông tăng lên
>A) Mỗi chuỗi vẫn phải qua đủ mọi lớp với chừng ấy phép nhân. Thứ được chia sẻ là lượt đọc trọng số từ bộ nhớ.
>C) Mỗi chuỗi có nội dung riêng nên có key và value riêng. Batch càng lớn thì cache càng phình, đó là cái giá phải trả.
>D) Băng thông là con số của phần cứng, batch không đổi được nó. Batch chỉ giúp mỗi byte trọng số đọc lên phục vụ nhiều chuỗi hơn.
E: Chi phí đọc trọng số được chia cho nhiều chuỗi, còn băng thông của GPU vẫn như cũ. Mỗi chuỗi vẫn cần chừng ấy phép tính và một cache riêng. Vì thế tới một lúc, tốc độ tính hoặc KV cache sẽ thành giới hạn mới, và thông lượng thôi tăng.
S: S2.5

Q: Một engine dành sẵn 4.000 chỗ trong KV cache cho mỗi request, dù phần lớn câu trả lời chỉ dài 50 token. PagedAttention xử lý chuyện này thế nào?
A) Đoán trước độ dài câu trả lời rồi đặt đúng chừng ấy chỗ
*B) Chia cache thành trang nhỏ, cần tới đâu thì cấp tới đó
C) Nén key và value lại để 4.000 token chiếm ít chỗ hơn
D) Gom các request có độ dài gần nhau vào cùng một batch
>A) Lúc request mới tới, chưa ai biết câu trả lời sẽ dài bao nhiêu. PagedAttention tránh việc phải đoán bằng cách cấp dần.
>C) Mỗi token vẫn chiếm đúng chừng ấy byte. Cái được bỏ đi là 3.950 chỗ để trống, không phải nội dung của key và value.
>D) Gom theo độ dài giúp bớt đệm, nhưng vẫn phải biết trước độ dài. Và nếu vẫn đặt sẵn 4.000 chỗ thì phần trống còn nguyên.
E: Lúc bắt đầu, engine chưa biết ai sẽ viết dài, nên nó cấp dần từng trang thay vì đoán. Key và value không bị nén; chỉ phần dành sẵn mà không dùng tới biến mất. Vẫn còn hao phí ở trang cuối chưa đầy và ở bảng ánh xạ.
S: S2.2

Q: Hai mô hình giống hệt nhau, đều có 32 head query. Mô hình đầu lưu 32 head key/value, mô hình sau dùng GQA với 8 head. Với cùng độ dài và batch, cache của mô hình sau bằng mấy phần mô hình đầu?
A) $1/16$
*B) $1/4$
C) $5/8$
D) $1/2$
>A) Bạn nhân $1/4$ của key với $1/4$ của value. Hai phần này nằm cạnh nhau trong bộ nhớ nên phải cộng, và tổng giảm đúng 4 lần.
>C) $5/8$ là khi chỉ một phần giảm còn phần kia giữ nguyên: trung bình của $1$ và $1/4$. GQA giảm cả key lẫn value.
>D) Con số này xuất hiện khi bạn tính thêm 32 head query vào cache. Query dùng xong là bỏ, chỉ key và value được cất lại.
E: Khi các kích thước khác giữ nguyên, dung lượng tỉ lệ với số head key/value: $8/32=1/4$. Key và value cùng giảm 4 lần thì tổng giảm 4 lần, không phải 16; còn $5/8$ là chỉ giảm một trong hai. Query không nằm trong cache, tính thêm nó vào sẽ ra $1/2$. Chất lượng thì phải đo riêng.
S: S2.1

Q: Speculative decoding với hai token A và B. Mô hình nháp có $p=(0{,}6;\,0{,}4)$, mô hình đích có $q=(0{,}3;\,0{,}7)$. Nháp vừa đề xuất A. Phải nhận A với xác suất bao nhiêu để giữ đúng phân phối đích?
A) $0{,}3$
*B) $0{,}5$
C) $0{,}7$
D) $1{,}0$
>A) $0{,}3$ là khối lượng A cần có ở đầu ra. Nháp chỉ đề xuất A trong $0{,}6$ số lần, nên nhận với tỉ lệ ấy thì A chỉ còn $0{,}18$.
>C) $0{,}7$ là tỉ lệ nhận chung $\alpha=0{,}3+0{,}4$, tính trên cả hai token. Đề đã cho biết nháp đề xuất A, nên chỉ xét riêng A.
>D) Luôn nhận A thì A ra với tỉ lệ $0{,}6$, gấp đôi mức đích muốn. Tỉ số cần dùng là $q/p$, có lẽ bạn đã lật thành $p/q$.
E: Luật nhận là $\min(1,q/p)=0{,}3/0{,}6=0{,}5$, nên A tới đầu ra với khối lượng $0{,}6\times0{,}5=0{,}3$, đúng bằng $q$. Nhận với xác suất $0{,}3$ là quên rằng nháp mới đề xuất A có $0{,}6$ số lần. Con số $0{,}7$ là tỉ lệ nhận chung $\alpha$ của cả hai token, còn $1$ là lật ngược tỉ số thành $p/q$.
S: S2.3

Q: FlashAttention nhanh hơn bản cài thẳng theo công thức nhờ đâu?
A) Bớt số cặp query và key, nên chi phí thành tuyến tính
*B) Tính theo từng ô nhỏ, nên khỏi ghi cả bảng điểm ra HBM
C) Bỏ qua các key điểm thấp, nên softmax có ít số hạng hơn
D) Ghi sẵn bảng điểm ra HBM, nên các bước sau khỏi tính lại
>A) Số cặp query và key vẫn đủ $L^2$, nên phép tính vẫn bậc hai. Thứ giảm là số lần ghi và đọc bảng điểm ở bộ nhớ chậm.
>C) Bỏ key điểm thấp là attention thưa, và kết quả sẽ khác đi. FlashAttention cho ra đúng attention đầy đủ, chỉ lệch chút ít do làm tròn.
>D) Ghi bảng $L\times L$ ra HBM chính là việc nó tránh. Với chuỗi dài, ghi rồi đọc lại bảng ấy tốn thời gian hơn cả phép tính.
E: Phần tiết kiệm chính là đọc và ghi bộ nhớ. Mọi cặp query và key vẫn được tính, nên số phép tính vẫn bậc hai theo độ dài và kết quả vẫn là attention đầy đủ. Từng bit có thể lệch nhẹ do làm tròn, còn mức tăng tốc tùy workload.
S: S2.4
[[/]]
