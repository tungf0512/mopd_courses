@lesson n-llm | N5 | LLM từ đầu: một GPT nhỏ, huấn luyện trọn vẹn trên GPU
@sig meaning.p.h3.mathdeep.anim.conceptlab.h3.ol.h3.cards2.p.viz.gpulab.anim.h3.p.summary.reflist.h3.p.p.p.p.p.h3.p.p.h3.p.p.code.reflist.p.p.p.h3.p.p.quiz
@title
LLM từ đầu: một GPT nhỏ, huấn luyện trọn vẹn trên GPU
@short
LLM: tự xây một GPT
@lede
Một cỗ máy chỉ biết làm đúng một việc, đoán chữ kế tiếp, mà lại viết được cả đoạn thoại kiểu Shakespeare. Hôm nay bạn tự lắp cỗ máy ấy từ những mảnh đã học, huấn luyện nó, rồi xem nó viết gì.
@studio
- Lấy câu "ABCD" và kể lại hành trình của nó: thành ID, qua embedding, qua các khối, ra logit, rồi thành loss. Ở mỗi chặng, tensor có shape gì và nhãn nằm ở đâu?
- Tự viết một mini-GPT từ bản mô tả. Chứng minh bằng hành vi rằng nó không nhìn trộm tương lai, rằng chạy có cache và không cache cho cùng kết quả, và rằng nó học thuộc được một batch.
- Mở nanochat ở đúng commit ghi trong bài, chọn một chặng và lập bảng: nó khác bản TinyGPT của khóa ở đâu? Chọn một khác biệt và thiết kế thí nghiệm để biết riêng khác biệt đó đóng góp gì.
@body

[[0 meaning]]
.why Bạn đã học riêng từng mảnh: tokenization, embedding, attention, khối Transformer, cross-entropy, sampling. Bài này ghép chúng thành một mô hình ngôn ngữ hoàn chỉnh rồi huấn luyện trên GPU. Tự xây một lần, bạn sẽ đọc được mã của các LLM nguồn mở mà không còn thấy chúng là hộp đen.
.learn
- Giải thích vì sao đoán token kế tiếp lại đủ để mô tả xác suất của cả câu.
- Tự cài một GPT chỉ có phần decoder, từ đầu tới cuối.
- Huấn luyện nó theo công thức quen thuộc của LLM và sinh ra văn bản.
.pre F6 về attention và causal mask, F7 về khối Transformer, F8 về sampling, B2 về tokenization, P3 về tăng tốc PyTorch.
.next B5 thay phần MLP trong khối bằng nhiều expert, S5 hỏi nên làm mô hình to ra hay cho đọc nhiều hơn, D2 để so với masked diffusion, chương 2 tới 6 về post-training. MT1 tới MT6 đi tiếp vào việc huấn luyện thêm trên một mô hình có sẵn: trộn dữ liệu, giữ kỹ năng cũ, ngữ cảnh dài, dữ liệu suy luận và cách đánh giá.
[[/]]

Transformer có nhiều họ: có loại chỉ mã hóa, có loại mã hóa rồi giải mã, có loại học bằng cách đoán chữ bị che ([TF1](lesson:tf-architectures) phân biệt chúng). Ta xây loại phổ biến nhất trong các LLM ngày nay: chỉ có decoder, đọc từ trái sang phải và đoán token kế tiếp. Mục tiêu ấy nghe đơn giản quá, và mục đầu tiên sẽ xét xem nó có đủ không. Cũng nên nhớ rằng đoán chữ giỏi chưa bảo đảm suy luận đúng hay nói đúng sự thật; những năng lực ấy còn tùy dữ liệu, quy mô và các bước huấn luyện sau.

## N5.1 | Vì sao chỉ cần đoán token kế tiếp?

Xác suất của cả một câu nghe rất khó tính, vì có vô số câu. Quy tắc chuỗi, thứ bạn đã dùng từ F1 tới SD1, tách nó ra thành những câu hỏi nhỏ, mỗi câu hỏi chỉ về một token. Giả sử câu có ba token, và mô hình lần lượt cho xác suất $0{,}2$ cho token đầu, $0{,}5$ cho token hai khi đã biết token đầu, $0{,}4$ cho token ba khi đã biết hai token trước. Xác suất cả câu là tích của chúng: $0{,}2\times0{,}5\times0{,}4=0{,}04$. Lấy log thì tích thành tổng, chia cho số token thì được loss trung bình: $-\ln(0{,}04)/3\approx1{,}073$.

[[3 mathdeep]]
% công thức (giữ nguyên): p_\theta(x_1,\dots,x_T)=\prod_{t=1}^{T}p_\theta(x_t\mid x_{\lt t}),\qquad \mathcal{L}=-\dfrac{1}{T}\sum_{t=1}^{T}\log p_\theta(x_t\mid x_{\lt t})
.name Phân rã xác suất của một chuỗi
.read
- p_\theta(x_t\mid x_{\lt t}) :: Xác suất của token thứ $t$ khi đã biết mọi token đứng trước nó.
- \prod_t :: Quy tắc chuỗi của xác suất: xác suất cả câu bằng tích xác suất của từng bước.
- \mathcal{L} :: Cross-entropy trung bình (bài F2). Lấy $e^{\mathcal{L}}$ thì được perplexity (bài F8).
.whole Mỗi câu văn trở thành một chuỗi bài toán "đoán token kế tiếp", và mô hình học làm tốt tất cả cùng lúc.
.intuition Nhờ causal mask (bài F6), mỗi vị trí chỉ được nhìn về phía trước nó. Vì vậy chạy xuôi một lần trên chuỗi $T$ token cho ra luôn $T$ dự đoán song song, trong khi RNN phải đi lần lượt từng bước.
.origin Phép tách này là quy tắc chuỗi thuần túy, không cần giả định nào. Các LLM tự hồi quy như GPT, LLaMA, Qwen, DeepSeek đều dùng mục tiêu này khi pretraining.
[[/]]

[[4 anim]]
% scene=shift id=anim-n-llm-1
.lens Nhãn của mỗi vị trí là chính câu ấy lùi đi một ô. Hãy chỉ vào một token và nói nó đang phải đoán gì.
[[/]]

[[5 conceptlab]]
% model=attention id=n-llm-lab-1
.lens Đổi mặt nạ và vị trí đang hỏi. Trước khi xem softmax, hãy đoán vị trí đó được đọc những token nào. Chuyện gì xảy ra nếu mọi token đều bị che?
[[/]]

:::far Con số này đi theo bạn hết khóa
Log-xác suất của một token khi biết phần đứng trước là nguyên liệu chung của các chương sau. [SF1](lesson:sft-objective) cộng nó trên câu trả lời mẫu, bỏ phần câu hỏi. [R4](lesson:rl-ppo) lấy tỉ số giữa xác suất của mô hình mới và mô hình cũ, tức mũ của hiệu hai log-xác suất. On-policy distillation ở chương 3 đem phân phối của student đặt cạnh phân phối của teacher, cũng tại từng vị trí như vậy. Mô hình bạn xây hôm nay tính được cả ba.
:::

## N5.2 | Kiến trúc decoder-only, đi từ chữ tới chữ

Mục tiêu đã rõ: ở mỗi vị trí, cho ra xác suất của token kế tiếp. Hãy theo $T$ token đi xuyên qua cỗ máy làm việc ấy, và để ý shape của chúng ở từng trạm:

1. **Tokenization** (bài B2): văn bản thành một dãy $T$ ID. Lab dùng từng ký tự làm token cho đơn giản.
2. **Embedding và vị trí:** mỗi ID thành một vector $d$ chiều, kèm thông tin nó đứng ở đâu, nên cả dãy là một bảng $T\times d$. Vị trí có thể là vector học được, hoặc RoPE (bài F7).
3. **$N$ khối Transformer** (bài F7): mỗi khối có attention với causal mask để các token trao đổi, và MLP để từng token xử lý những gì vừa nhận. Cả hai đều có kết nối tắt và chuẩn hóa ở đầu vào (pre-norm). Vào $T\times d$, ra vẫn $T\times d$, nên xếp chồng bao nhiêu khối cũng được.
4. **Norm cuối và LM head:** chiếu mỗi vector về kích thước từ điển $V$, được bảng $T\times V$, mỗi vị trí một hàng logit. LM head thường dùng chung trọng số với bảng embedding, gọi là tied embedding.
5. **Softmax và sampling** (bài F8): biến logit thành xác suất. Khi huấn luyện, cả $T$ hàng đều được chấm. Khi sinh, ta chỉ cần hàng cuối: chọn một token từ đó, nối vào câu rồi quay lại từ đầu.

## N5.3 | Vòng đời của một LLM thật

GPT nhỏ trong lab chỉ đi qua chặng đầu tiên. Một mô hình mà bạn trò chuyện hằng ngày thường đi xa hơn, qua mấy chặng nữa. Thứ tự dưới đây hay gặp nhưng không bắt buộc, mỗi nhóm có công thức huấn luyện riêng.

[[9 cards2]]
.cards
- 1 · Pretraining :: Đọc hàng nghìn tỉ token văn bản, code và sách, tự giám sát. Chặng này tốn phần lớn tính toán (bài S1, S5).
- 2 · Mid-training, nếu có :: Huấn luyện tiếp trên dữ liệu chuyên ngành, dữ liệu kỹ năng hoặc ngữ cảnh dài. Không có một loss hay thứ tự nào là chuẩn chung; xem MT1 tới MT6.
- 3 · SFT :: Dạy định dạng hội thoại và cách làm theo chỉ dẫn (bài B4).
- 4 · Sở thích và RL :: RLHF, DPO (bài S6), RLVR và distillation (chương 2 tới 6, C1, U1 tới U19).
[[/]]

Sau đó mô hình được đưa vào **phục vụ người dùng** với KV cache, gom batch và speculative decoding (bài S2). Trên đường đi có một điều bất ngờ mà bài báo GPT-3 (Brown và cộng sự, 2020) ghi nhận rõ ở quy mô lớn: chỉ cần đưa vài ví dụ vào prompt, mô hình làm được nhiệm vụ mới mà không cập nhật trọng số nào. Người ta gọi đó là **in-context learning**.

Trước khi chạy lab, hãy chơi với hình dưới để thấy temperature và top-$k$ đổi phân phối token thế nào.

[[11 viz]]
% id=sampling
[[/]]

[[12 gpulab]]
.goal Cài một GPT nhỏ gồm 6 khối, vector 384 chiều, ngữ cảnh 256 ký tự, có RMSNorm, SDPA và tied embedding. Huấn luyện trên kịch Shakespeare bằng AdamW với warmup và cosine, bf16 và `torch.compile`, rồi cho nó viết với temperature và top-$k$.
.expect Ghi lại số tham số thật và loss lúc mới bắt đầu, rồi theo dõi cả train lẫn validation. Đoán đều mọi ký tự thì loss là $\ln V$, với $V$ là kích thước từ điển; loss ban đầu của bạn có thể khác mốc này. Khi đọc văn bản sinh ra, để ý nó đã học được cách trình bày lời thoại chưa và có lặp lại không. Hãy ghi cả seed, số token đã học và thời gian chạy trên máy của bạn.
.map
- N5.2 · Bước 1 :: Tải văn bản, lập từ điển ký tự, biến tất cả thành một tensor ID nằm sẵn trên GPU. `get_batch` cắt các đoạn dài `CTX+1` bằng một phép chọn chỉ số; nhãn `y` là `x` dịch sang trái một vị trí.
- N5.2 · Bước 2–4 :: `GPT.__init__` có embedding cho token và vị trí, 6 khối, RMSNorm cuối, và LM head dùng chung trọng số với embedding. `Block` là khối pre-norm với attention chỉ nhìn về trước.
- N5.1 · Loss :: `F.cross_entropy` tính trung bình $-\log p(x_t\mid x_{\lt t})$ trên mọi vị trí. Logit được đổi sang fp32 trước đó để phép tính ổn định.
- Bài F4, P3 · Huấn luyện :: AdamW với betas $(0{,}9;\,0{,}95)$, weight decay $0{,}1$, warmup 100 bước rồi giảm theo cosine, cắt gradient ở $1{,}0$, bf16 và `torch.compile`. Đây là công thức quen thuộc của LLM, thu nhỏ lại.
- N5.2 · Bước 5 :: `generate` sinh từng token: chia logit cho temperature, giữ lại top-$k$, rồi bốc ngẫu nhiên bằng `multinomial`. Thử temperature $0{,}3$ và $1{,}5$ để thấy văn bản đổi giọng.
[[/]]

[[13 anim]]
% scene=attn id=anim-n-llm-2
.lens Che các token phía sau rồi thả ra. Trọng số được chia lại thế nào, và vì sao tổng của chúng vẫn bằng 1?
[[/]]

## N5.4 | Có mô hình rồi, huấn luyện tiếp thì gọi là gì?

TinyGPT của bạn bắt đầu từ trọng số ngẫu nhiên, nên nó là một ví dụ của pretraining. Ngoài đời, bạn thường lấy một mô hình có sẵn rồi cho nó học thêm dữ liệu y khoa, code, hay ngữ cảnh dài hơn. Loss có thể vẫn là đoán token kế tiếp, nhưng câu hỏi đã khác: dữ liệu mới pha với dữ liệu cũ ra sao, mô hình có quên kỹ năng cũ không, và chọn checkpoint nào. Nhiều nhóm gọi chặng này là mid-training, và không phải mô hình nào cũng cần nó.

Sáu bài MT đi lần lượt qua các câu hỏi ấy: [MT1](lesson:mt-stage-objectives) gọi tên các kiểu huấn luyện tiếp (CPT, DAPT, TAPT) và ranh giới với SFT, RL; [MT2](lesson:mt-data-mixtures) tính tỉ lệ pha trộn dữ liệu; [MT3](lesson:mt-continuation-retention) bàn cách tiếp tục từ checkpoint và ôn lại dữ liệu cũ; [MT4](lesson:mt-long-context) về ngữ cảnh dài; [MT5](lesson:mt-reasoning-data) kiểm tra dữ liệu suy luận tổng hợp; [MT6](lesson:mt-evaluation) đánh giá trước và sau. Dù chặng ấy mang tên gì, ba điều bạn học từ TinyGPT vẫn còn nguyên: nhãn là token kế tiếp, chỉ tính loss ở vị trí hợp lệ, và không được nhìn trước tương lai.

[[16 summary]]
.items
- Xác suất của một câu tách được thành tích các xác suất "token kế tiếp". Nhờ causal mask, một lần chạy xuôi tính được mọi vị trí cùng lúc.
- TinyGPT gồm embedding token và vị trí, các khối attention và MLP với kết nối tắt và pre-norm, và LM head dùng chung trọng số. Các mô hình khác có thể chọn chi tiết khác.
- Đường đi hay gặp là pretraining, có thể thêm mid-training, rồi SFT, sở thích và RL, cuối cùng là triển khai. Không phải mô hình nào cũng qua đủ các chặng hay theo đúng thứ tự này.
[[/]]

[[17 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## N5.5 | Hai lỗi làm loss đẹp mà mô hình hỏng

Từng mảnh đúng chưa chắc bản ghép đúng, và lỗi ở mối nối thường không báo gì. Loss giảm nhanh bất thường thường là tin xấu. Có hai lỗi kinh điển làm mô hình trông rất giỏi mà thật ra chẳng học được việc cần học.

Lỗi thứ nhất nằm ở nhãn. Với chuỗi ABCD, đầu vào là ABC và nhãn là BCD: đứng ở A đoán B, đứng ở B đoán C. Nếu quên dịch và dùng luôn đầu vào làm nhãn, mô hình chỉ học chép lại token nó đang nhìn thấy. Lỗi ngược lại cũng hay xảy ra: `AutoModelForCausalLM` của Transformers nhận `labels=input_ids` rồi **tự dịch** bên trong, nên nếu bạn dịch sẵn thì nhãn bị dịch hai lần. Cách chắc ăn là in ra ID đầu vào, nhãn và vị trí được tính loss của một batch ngắn trước khi huấn luyện thật.

:::slow Dịch hai lần thì mô hình học cái gì?
Bạn đưa vào ABC, và tự dịch sẵn nhãn thành BCD. Bên trong, thư viện lại bỏ logit cuối và bỏ nhãn đầu để dịch thêm một ô: còn logit tại A và B, còn nhãn C và D. Vậy đứng ở A mô hình bị hỏi C, đứng ở B bị hỏi D. Nó đang tập đoán chữ *cách một ô*. Loss vẫn giảm, vì việc ấy vẫn học được phần nào. Tới lúc sinh chữ, câu nào cũng nhảy cóc mất một chữ.
:::

Lỗi thứ hai là nhìn trộm tương lai. Đừng chỉ đọc code của mask, hãy kiểm tra bằng hành vi. Lấy hai chuỗi giống nhau ở ba token đầu và khác nhau ở token thứ tư, tắt dropout rồi chạy cả hai. Logit ở ba vị trí đầu phải giống nhau, chỉ lệch cỡ sai số làm tròn. Nếu đổi token thứ tư mà logit phía trước thay đổi, mô hình đang nhìn trộm. Nguyên nhân thường là mask bị lật chiều: có thư viện dùng `True` cho ô được nhìn, có thư viện dùng `True` cho ô bị che, nên phải đọc tài liệu chứ đừng đoán theo tên biến. [F7](lesson:g1-block) còn kể một trường hợp khó hơn, mask đúng mà tương lai vẫn lọt qua đường khác, nên phép thử bằng hành vi đáng tin hơn việc đọc mask.

Trước cả khi loss kịp giảm, giá trị đầu tiên của nó cũng nói được nhiều điều. Với từ điển 65 ký tự, đoán đều cho loss $\ln 65\approx4{,}174$ nat, đúng bằng entropy của phân phối đều trên 65 khả năng. Đây là mốc để so, không phải con số chắc chắn bạn sẽ thấy. Bảng embedding trong bài được dùng hai lần, ở đầu vào và ở LM head, nên nếu khởi tạo quá lớn thì logit lệch mạnh và loss ban đầu cao hơn mốc nhiều. Khởi tạo Linear và Embedding với độ lệch chuẩn nhỏ giúp mô hình xuất phát gần mốc này. Các hệ số của lớp norm thì giữ cách khởi tạo riêng.

Cuối cùng, hãy đếm xem mô hình đã đọc bao nhiêu. Batch 64, ngữ cảnh 256, chạy 3000 bước là $64\times256\times3000=49\,152\,000$ lượt dự đoán. Bộ Shakespeare nhỏ hơn con số đó nhiều, nên mỗi ký tự được đọc đi đọc lại nhiều lần. LM1 đã nói về một nguồn nhỏ bị đọc nhiều lượt: ảnh hưởng tăng, nội dung không giàu thêm, và mô hình có thể bắt đầu học thuộc. Loss trên validation và văn bản sinh ra sẽ cho bạn biết điều đó. Khi đổi tokenizer, độ dài ngữ cảnh hay cách che loss, nhớ rằng một "token" không còn nghĩa như cũ, nên đừng so thẳng hai con số loss.

Nếu muốn đọc bản gốc của kiến trúc, hãy mở bài [Attention Is All You Need](https://arxiv.org/abs/1706.03762).

## N5.6 | Tự viết một mini-GPT chạy được trên CPU

Bạn không cần GPU để kiểm tra mình đã hiểu. File `transformer_from_scratch.py` có một cấu hình rất nhỏ: embedding, một cách biểu diễn vị trí, vài khối, norm và đầu ra. Dữ liệu chỉ cần đủ cho một batch. Đầu vào là chuỗi bỏ token cuối, nhãn là chuỗi bỏ token đầu, và hàm loss của lab không dịch thêm lần nào nữa.

Bạn có thể đọc và chú thích lời giải, điền vào bản có chỗ trống, hoặc viết lại hoàn toàn từ mô tả. Dù chọn mức nào, hãy tự trả lời ba câu ở mỗi tầng: tensor có shape gì, nhãn khớp với vị trí nào, và tensor nào cần gradient. Sau đó kiểm tra theo thứ tự. Trước hết cho mô hình học thuộc một batch duy nhất; nếu loss không tụt xuống rất thấp thì có chỗ nào đó trên đường học đang hỏng. Con số ấy chỉ dùng để tìm lỗi, đừng coi nó là điểm đánh giá. Tiếp theo, lưu rồi nạp lại checkpoint, và so kết quả khi chạy cả chuỗi với khi chạy từng token bằng cache. Giữa các lần so, đừng đổi cấu hình hay dữ liệu.

## N5.7 | Đọc nanochat với một bảng so sánh bên cạnh

Hiểu bản nhỏ rồi, bạn có thể thử đọc một dự án thật. nanochat là một lựa chọn tốt vì nó đi trọn con đường: tokenizer, nạp dữ liệu, GPT và loss, vòng huấn luyện, suy luận và đánh giá, rồi SFT và RL. Hãy đọc đúng commit được ghim trong bài, vì mã nguồn thay đổi thường xuyên. Ở mỗi chặng, ghi lại đầu vào và đầu ra, shape và kiểu số, mask, nơi lưu trạng thái, kèm một câu hỏi bạn chưa trả lời được.

Trong commit ấy, nanochat khác TinyGPT của khóa ở nhiều chỗ: nó dùng RoPE, chuẩn hóa query và key (QK norm), hàm kích hoạt là ReLU bình phương, lớp RMSNorm không có hệ số học được, và bảng embedding tách riêng với LM head. TinyGPT là bản viết riêng để dạy, nên kết quả của nó không nói gì về chất lượng của nanochat. Muốn biết một khác biệt đáng giá bao nhiêu, hãy chọn **một** thứ, viết ra dự đoán rồi mới chạy. Đổi năm thứ cùng lúc mà kết quả tốt lên thì bạn không biết phải cảm ơn thứ nào.

[[30 code]]
.title Lab CPU · Mini-GPT, RoPE/GQA và KV cache
.prompt Hãy viết attention chỉ nhìn về trước, khối Transformer và mini-GPT, rồi thêm KV cache. Trước khi chạy, đoán shape của `q`, `k`, `v` và số vị trí trong cache sau khi đọc ba token. Bạn có thể đọc lời giải trước, điền khung bên dưới, hoặc viết từ file trống.
.explain Kiểm tra quan trọng nhất là hai cách chạy, cả chuỗi một lần và từng token với cache, phải cho cùng logit. Mô hình ở đây rất nhỏ và viết để đọc cho rõ; các phép kiểm trong code là để bạn tự chạy, bài chưa ghi sẵn kết quả nào.
[[/]]

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Từ đây bạn có thể đi sâu theo hướng mình tò mò. Muốn hiểu cặn kẽ bên trong khối Transformer, đọc [TF1](lesson:tf-architectures), [TF2](lesson:tf-attention-backward) rồi [TF3](lesson:tf-block-geometry). Muốn biến mô hình đoán chữ thành trợ lý biết trò chuyện, đi theo [SF1](lesson:sft-objective), [SF2](lesson:sft-data), [SF3](lesson:sft-packing) và [SF4](lesson:sft-adapters).

Nếu bạn thắc mắc một "token" thật ra là gì, [TK1](lesson:tk-text) phân biệt ký tự, byte, grapheme và token, còn [TK2](lesson:tk-bpe) và [TK3](lesson:tk-unigram) nói về cách tách từ con. [EM1](lesson:em-lookup) suy ra vì sao dùng chung bảng embedding với LM head lại có hai đường gradient.

Về vị trí và cache, [PE2](lesson:pe-rotary) giải thích cách giữ đúng vị trí khi dùng RoPE, [KV1](lesson:kv-lifecycle) theo dõi những token đã được xử lý, và [KV3](lesson:kv-validity) chỉ ra lúc nào cache cũ không còn dùng được.

## N5.8 | Bắt bệnh một mini-GPT bằng một batch năm token

Loss trông lạ thì bắt đầu tìm từ đâu? Từ một batch nhỏ tới mức bạn biết trước đáp số. Lấy chuỗi `[BOS, a, b, EOS, PAD]`. Đứng ở BOS đoán a, đứng ở a đoán b, đứng ở b đoán EOS. Bước từ EOS sang PAD không có gì để học nên bị mask loại ra. Vậy chỉ có đúng ba vị trí được tính loss, và bạn nên kiểm tra **tổng** loss của ba vị trí này trước khi nhìn số trung bình. Nếu từ điển có 32 token và logit đều nhau, mỗi vị trí phải cho đúng $\ln 32\approx3{,}466$. Thấy số nhỏ hơn hẳn, chẳng hạn chỉ còn khoảng một nửa trong một batch có nhiều ô đệm, hãy nghi rằng code đang chia cho cả các ô PAD. Riêng lỗi dịch nhãn hai lần thì phép thử này không bắt được, vì logit đều nhau cho cùng một loss với mọi nhãn. Muốn bắt nó, bạn phải in từng cặp đầu vào và nhãn ra xem.

Code đúng rồi mà validation vẫn đẹp đáng ngờ thì hãy xem lại dữ liệu. Nếu cùng một văn bản, hoặc hai bản gần giống nhau, nằm ở cả train và validation, mô hình chỉ cần nhớ là đạt điểm cao. Hãy tìm các cặp gần trùng trước khi mừng vì loss giảm. [LM1](lesson:lm-corpus) nói về nguồn gốc dữ liệu, cách pha trộn và xử lý ranh giới giữa các văn bản; [LM2](lesson:lm-likelihood-eval) hướng dẫn đánh giá likelihood trên một tập tách riêng.

[[38 quiz]]
.qs
Q: Khi pretraining một LLM tự hồi quy, loss được tính từ đâu?
A) Xác suất nó điền lại đúng các token bị che giữa câu
*B) Xác suất nó dành cho token kế tiếp ở mọi vị trí
C) Xác suất nó dành cho token cuối sau khi đọc cả câu
D) Độ giống nhau giữa đoạn nó tự viết và đoạn mẫu
>A) Đoán chữ bị che giữa câu là mục tiêu của họ BERT, nơi mô hình nhìn được cả hai phía. LLM tự hồi quy chỉ nhìn phía trước.
>C) Chấm mỗi token cuối thì một câu dài chỉ cho một câu hỏi. Quy tắc chuỗi cần xác suất ở từng bước, nên vị trí nào cũng được chấm.
>D) Lúc pretraining mô hình chưa tự viết đoạn nào để đem so. Nó đọc văn bản có sẵn và bị hỏi chữ kế tiếp ở từng chỗ.
E: Theo quy tắc chuỗi, xác suất cả câu là tích các xác suất từng bước, nên cross-entropy lấy trung bình trên mọi vị trí. Nếu chỉ chấm token cuối, ta bỏ phí gần hết câu. Điền chữ bị che là mục tiêu của họ mô hình khác.
S: N5.1

Q: Trong lúc huấn luyện, vì sao Transformer xử lý một chuỗi $T$ token nhanh hơn RNN?
A) Vì attention tốn ít phép tính hơn RNN khi chuỗi dài
*B) Vì một lượt chạy xuôi cho ra $T$ dự đoán song song
C) Vì mỗi vị trí được đọc cả các token đứng sau nó
D) Vì nó đoán token bằng chính token nó vừa sinh ra
>A) Chuỗi càng dài, attention càng tốn: số cặp token tăng theo bình phương. Nó nhanh hơn vì các phép tính ấy chạy cùng lúc.
>C) Đọc được token phía sau là nhìn trộm đáp án. Causal mask chặn việc đó, và chính nhờ vậy mọi vị trí tính cùng lúc mà vẫn đúng.
>D) Đó là lúc sinh chữ, và khi ấy Transformer cũng phải đi từng bước. Lúc huấn luyện, cả chuỗi đã có sẵn trong dữ liệu.
E: Cả chuỗi đã có sẵn, và causal mask bảo đảm mỗi vị trí chỉ nhìn về trước, nên không vị trí nào phải chờ vị trí khác. RNN thì phải đi lần lượt từng bước. Lợi thế nằm ở việc chạy song song: chi phí attention vẫn tăng nhanh theo độ dài chuỗi.
S: N5.1

Q: TinyGPT có từ điển $V$ token, vector $d$ chiều, ngữ cảnh dài $T$, và dùng tied embedding. Nếu bạn bỏ việc dùng chung ấy, số tham số thay đổi thế nào?
A) Không đổi, vì chỉ khác cách gọi tên hai lớp
*B) Tăng $Vd$, vì LM head có ma trận riêng
C) Tăng $Td$, vì vị trí có bảng riêng, tách khỏi token
D) Tăng $V^2$, vì mỗi token phải chấm mọi token
>A) Dùng chung nghĩa là cả hai lớp trỏ vào đúng một ma trận trong bộ nhớ. Tách ra thì phải có ma trận thứ hai, và nó học riêng.
>C) $Td$ là cỡ bảng vị trí. Bảng ấy đã được đếm từ trước và không đụng gì tới việc LM head dùng chung với embedding.
>D) LM head không so token với token. Nó nhân một vector $d$ chiều với ma trận $V\times d$ để ra $V$ điểm số.
E: Tied embedding nghĩa là LM head và bảng embedding đầu vào dùng chung một ma trận $V\times d$: đầu vào tra bảng, đầu ra chấm điểm từng token. Tách ra thì phải có thêm một ma trận cùng cỡ. Bảng vị trí vốn đã riêng, không liên quan tới việc dùng chung này.
S: N5.2
[[/]]
