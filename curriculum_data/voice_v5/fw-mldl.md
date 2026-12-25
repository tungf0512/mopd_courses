@lesson fw-mldl | FW1 | Bản đồ framework ML & DL: scikit-learn, XGBoost, Hugging Face
@sig frameworkmap.meaning.p.h3.ul.anim.conceptlab.h3.ul.h3.cards2.key.gpulab.summary.reflist.h3.p.p.p.p.p.p.h3.p.p.h3.p.p.quiz
@title
Bản đồ framework ML & DL: scikit-learn, XGBoost, Hugging Face
@short
Framework ML & DL
@lede
Bạn có một bảng dữ liệu, một thư mục ảnh và một LLM vừa tải về. Mỗi thứ nên mở bằng thư viện nào? Bài này vẽ cho bạn tấm bản đồ ấy, rồi chỉ ra chỗ mà thư viện tốt đến mấy cũng không cứu được một thí nghiệm chia dữ liệu sai.
@studio
- Một bạn định dùng mạng nơ-ron cho bảng 50.000 khách hàng vì "deep learning mạnh hơn". Bạn sẽ khuyên thử gì trước, và cần thấy kết quả thế nào thì bạn mới đồng ý chuyển sang mạng nơ-ron?
- Cho train là $[0,2]$ và test là $[100]$. Tự tính kết quả chuẩn hóa khi chỉ học từ train, rồi khi lỡ gộp cả test. Dùng hai con số ấy để giải thích vì sao Pipeline tồn tại.
- Bạn thay thuật toán tự viết bằng hàm của thư viện và kết quả lệch đi một chút. Hãy lên kế hoạch tìm nguyên nhân: giữ cố định những gì, so ở bước nào trước, và kết quả nào cho thấy lỗi nằm ở bản tự viết?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Không ai viết lại mọi thứ từ đầu. Biết thư viện nào giỏi việc gì, và khi nào một mô hình boosting nhỏ gọn thắng cả mạng nơ-ron, giúp bạn khỏi mất nhiều ngày đi nhầm đường. Bạn cũng sẽ làm quen với các thư viện Hugging Face, thứ sẽ dùng suốt phần post-training.
.learn
- Dùng scikit-learn với Pipeline, và chạy XGBoost trên GPU.
- Dùng `transformers` và `datasets` để tải mô hình, chạy thử và xử lý dữ liệu.
- Chọn công cụ theo loại dữ liệu và việc cần làm.
.pre N1 về cách chia dữ liệu và chọn thước đo, P2 về vòng lặp huấn luyện trong PyTorch.
.next FW2 về framework cho RL cổ điển, FW3 về post-training LLM trên nhiều GPU, S2 về phục vụ LLM thật nhanh.
[[/]]

Mở bản đồ ở trên, bạn sẽ thấy rất nhiều cái tên. Để khỏi rối, hãy xếp chúng vào ba tầng theo câu hỏi "tôi đang có gì trong tay?". Có một bảng số liệu thì dùng học máy cổ điển. Muốn tự xây một mạng nơ-ron thì dùng framework deep learning. Còn nếu muốn đứng trên vai một mô hình *pretrained*, tức mô hình người khác đã huấn luyện sẵn, thì có cả một hệ sinh thái để tải về, tinh chỉnh và triển khai.

## FW1.1 | Có một bảng số liệu: học máy cổ điển

Phần lớn dữ liệu trong công ty nằm trong bảng: mỗi hàng một khách hàng, mỗi cột một thông tin. Với loại dữ liệu này, công cụ lâu năm thường vẫn là lựa chọn tốt nhất.

- **scikit-learn** là chuẩn chung của học máy cổ điển. Mọi mô hình đều có `fit` để học và `predict` để dự đoán, nên đổi mô hình chỉ là đổi một dòng. `Pipeline` nối các bước tiền xử lý với mô hình, nhờ vậy thông tin của tập test khó lọt vào lúc huấn luyện. Thư viện này chạy trên CPU.
- **XGBoost và LightGBM** dùng gradient boosting trên cây quyết định. Mỗi cây là một chuỗi câu hỏi có/không kiểu "thu nhập trên 20 triệu?", cuối mỗi nhánh là một con số. Thư viện xây từng cây nhỏ, cây sau sửa lỗi của các cây trước. Trên dữ liệu bảng, chúng thường ngang hoặc hơn deep learning mà lại nhanh và dễ dùng hơn. XGBoost chuyển sang GPU chỉ bằng tham số `device="cuda"`.
- **RAPIDS cuML** có API gần giống scikit-learn nhưng chạy trên GPU, hữu ích khi dữ liệu lớn.

Chữ "gradient" trong gradient boosting vẫn là gradient bạn đã biết. Với loss bình phương ở N1, muốn loss giảm nhanh nhất thì đẩy mỗi dự đoán về phía phần còn sai của nó, tức nhãn trừ dự đoán. Cây kế tiếp được học để đoán phần còn sai ấy, nên thêm một cây là đi một bước xuống dốc. Khác với mạng nơ-ron, bước này sửa thẳng dự đoán thay vì sửa một bộ tham số cố định.

[[5 anim]]
% scene=kmeans id=anim-fw-mldl-1
.lens Vài dòng scikit-learn chạy đúng vòng lặp này ở bên trong. Đổi chỗ đặt tâm ban đầu và xem kết quả cuối có giống nhau không.
[[/]]

[[6 conceptlab]]
% model=cost id=fw-mldl-lab-1
.lens Thêm máy thì việc xong sớm hơn, nhưng các máy cũng phải nói chuyện với nhau. Đổi số máy và chi phí giao tiếp, rồi so thời gian chờ với tổng giờ máy phải trả.
[[/]]

## FW1.2 | Muốn tự xây mạng: framework deep learning

Khi đầu vào là ảnh, âm thanh hay văn bản, hoặc khi bạn muốn một kiến trúc chưa ai viết sẵn, bạn cần công cụ biết tính gradient cho phép toán bất kỳ và chạy nó trên GPU.

- **PyTorch** phổ biến nhất trong nghiên cứu và phần lớn công nghiệp. Bạn viết Python bình thường, thư viện tự ghi lại các phép tính để tính gradient (bài P1 tới P4). Khóa học này dùng PyTorch.
- **JAX** theo phong cách lập trình hàm và biên dịch bằng XLA. Nó mạnh trên TPU và được một số nhóm nghiên cứu ưa chuộng.
- **Lightning và Hugging Face Accelerate** là lớp tiện ích đặt trên PyTorch. Chúng gói bớt phần code lặp đi lặp lại của vòng huấn luyện, và cho phép chuyển từ một GPU sang nhiều GPU mà gần như không sửa code.

## FW1.3 | Có mô hình sẵn: hệ sinh thái Hugging Face

Rất ít người huấn luyện một LLM từ đầu. Thường bạn tải một mô hình đã học sẵn, cho nó xem dữ liệu của mình, rồi chỉnh thêm. Bốn nhóm thư viện dưới đây lo từng phần của việc đó.

[[10 cards2]]
.cards
- transformers :: Tải và chạy hàng trăm nghìn mô hình. Bốn thứ hay gặp nhất: `AutoTokenizer`, `AutoModelForCausalLM`, `generate` và chat template.
- datasets :: Tải dữ liệu từ Hub, xử lý song song bằng `map`, và đọc kiểu streaming khi dữ liệu quá lớn để chứa hết trên máy.
- peft và accelerate :: `peft` có LoRA và các cách fine-tune tiết kiệm bộ nhớ (bài B4). `accelerate` giúp chạy trên nhiều GPU.
- diffusers và TRL :: `diffusers` có sẵn các pipeline diffusion (bài N4). TRL có SFT, DPO và GRPO (bài FW3).
[[/]]

:::key Chọn nhanh theo thứ bạn đang có
Bảng dữ liệu từ vài nghìn tới vài triệu dòng: thử XGBoost hoặc LightGBM trước. Ảnh, âm thanh, văn bản, hoặc cần mô hình tự thiết kế: PyTorch. Muốn dùng hay fine-tune một mô hình có sẵn: transformers, peft và TRL. Cần phục vụ LLM thật nhanh: vLLM hoặc SGLang (bài S2).
:::

[[12 gpulab]]
.goal Đi một vòng qua các thư viện: chạy một pipeline scikit-learn, so XGBoost trên CPU với GPU, tải một LLM nhỏ để hỏi thử một câu, rồi xử lý một bộ dữ liệu bằng `datasets`.
.expect Logistic regression đạt độ chính xác khá, XGBoost cao hơn, và bản GPU huấn luyện nhanh hơn bản CPU nhiều lần. Mô hình Qwen cỡ 0,5B trả lời một câu ngắn về gradient descent. Bộ dữ liệu IMDB sau bước `map` có thêm các cột token.
.map
- FW1.1 · scikit-learn :: Trong `make_pipeline(StandardScaler(), LogisticRegression())`, bộ chuẩn hóa chỉ học trung bình và độ lệch chuẩn từ tập train khi gọi `fit`, rồi áp dụng y hệt cho tập test. Ý này đã gặp ở bài N1 và B3.
- FW1.1 · XGBoost :: Cùng một mô hình, chỉ đổi `device`. Hãy so thời gian huấn luyện; độ chính xác gần như nhau.
- FW1.3 · transformers :: `AutoTokenizer` và `AutoModelForCausalLM` tải mô hình từ Hub. `apply_chat_template` xếp tin nhắn theo đúng khuôn hội thoại (bài B4). `generate` với `do_sample=False` là giải mã greedy, luôn lấy token có xác suất cao nhất (bài F8).
- FW1.3 · datasets :: `train[:2000]` chỉ lấy 2.000 mẫu đầu. `map(batched=True)` token hóa từng khối và thêm hai cột `input_ids`, `attention_mask`.
[[/]]

[[13 summary]]
.items
- Có dữ liệu bảng thì thử gradient boosting trước, và dùng Pipeline để thông tin test không lọt vào lúc học.
- PyTorch để tự xây mô hình; `transformers`, `datasets`, `peft`, `accelerate`, `diffusers` và TRL để làm việc với mô hình có sẵn.
- Mô hình hội thoại phải đi cùng đúng chat template của nó.
[[/]]

[[14 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## FW1.4 | Chọn thư viện là bước dễ, chia dữ liệu mới khó

Giả sử bạn dự đoán khách hàng nào sắp rời dịch vụ, và kết quả trên test rất đẹp. Trước khi mừng, hãy hỏi: dữ liệu được chia thế nào? Nếu một khách hàng có mười dòng, và mười dòng ấy bị rải ngẫu nhiên vào cả train lẫn test, mô hình chỉ cần nhận ra người quen. Với dữ liệu có thời gian, test phải nằm **sau** train, vì ngoài đời bạn không được dùng tương lai để đoán quá khứ.

Pipeline không sửa được các lỗi này, vì nó nhận hai tập train và test sau khi bạn đã chia. Vậy nên hãy chốt cách chia và thước đo trước, chạy một mô hình đơn giản làm mốc, rồi mới nghĩ tới mô hình phức tạp.

Pipeline giải quyết một kiểu rò rỉ khác, kín đáo hơn, nằm ở bước chuẩn hóa: trừ trung bình rồi chia cho độ lệch chuẩn. Trung bình và độ lệch chuẩn cũng là những con số *học từ dữ liệu*, nên phải hỏi chúng được học từ đâu.

Lấy một đặc trưng với train là $[0,2]$ và test là $[100]$. Học từ train, ta có trung bình $1$, độ lệch chuẩn $1$ (chia cho số mẫu), nên giá trị test thành $(100-1)/1=99$, một con số la lên rằng "tôi rất lạ". Nếu lỡ gộp cả test khi chuẩn hóa, trung bình thành $34$, độ lệch chuẩn khoảng $46{,}7$, và giá trị test chỉ còn $(100-34)/46{,}7\approx1{,}41$. Điểm bất thường biến mất, vì ta đã cho mô hình nhìn trước test.

Đặt `StandardScaler` trong Pipeline, gọi `fit` trên train rồi `predict` trên test thì không dính lỗi này. Khi làm cross-validation, tức chia dữ liệu thành vài phần (fold) rồi lần lượt để dành từng phần làm bài kiểm tra, cả pipeline phải được học lại từ đầu trong từng fold.

:::far BatchNorm cũng phải trả lời câu hỏi ấy
Khi đánh giá, BatchNorm không tính trung bình trên batch đang xét. Nó dùng running buffer, tức trung bình và phương sai đã tích lũy trong lúc train ([NM1](lesson:nm-statistics)). `StandardScaler` làm cùng một việc cho bảng dữ liệu: học số liệu chuẩn hóa lúc train, cất đi, rồi áp dụng nguyên như thế cho mẫu mới. Nhờ vậy điểm của một mẫu test không phụ thuộc những mẫu test đứng cạnh nó.
:::

Đổi thư viện hay đổi thiết bị cũng có thể làm số thay đổi. XGBoost trên CPU và GPU cộng số và dựng histogram theo cách hơi khác nhau, nên cùng seed vẫn không ra y hệt từng bit. GPU cũng không phải lúc nào cũng nhanh hơn: với dữ liệu nhỏ, thời gian khởi động và chép dữ liệu có thể lớn hơn phần tiết kiệm được. Muốn so công bằng, hãy giữ cùng tập train, siêu tham số và thước đo, và ghi rõ thời gian có tính phần chép dữ liệu hay không.

Với mô hình pretrained, "cùng một mô hình" cũng cần nói rõ hơn bạn tưởng: tokenizer, phiên bản mô hình, chat template và phiên bản thư viện đều ảnh hưởng tới kết quả. Trước khi fine-tune, hãy đo mô hình gốc trên việc của bạn để có mốc so sánh. Sau khi fine-tune, đánh giá trên một tập chưa từng dùng để chọn siêu tham số. Và sau mỗi lần gọi `datasets.map`, mở vài mẫu ra xem bằng mắt: nhãn còn đó không, phần đệm và phần cắt có đúng ý không.

Muốn nhớ các lỗi này, hãy tự gây ra chúng. Thứ nhất, cố tình đưa bộ chuẩn hóa ra ngoài pipeline, học nó trên toàn bộ dữ liệu, rồi chỉ ra chính xác con số nào của test đã lọt vào train. Thứ hai, tạo một bộ dữ liệu có hai dòng gần giống nhau cho mỗi người, rồi so kết quả khi chia theo dòng với khi chia theo người. Sang LLM, bạn sẽ gặp lại đúng những lỗi ấy dưới hình dạng khác: văn bản trùng nằm ở cả hai tập, hoặc nhìn đáp án test để chọn prompt, tức đường lộ đề đi qua chính bạn mà B3 đã nhắc.

Trang [Common pitfalls của scikit-learn](https://scikit-learn.org/stable/common_pitfalls.html) có thêm nhiều ví dụ về các lỗi này, kèm code.

## FW1.5 | Bản tự viết và bản thư viện cho kết quả khác nhau, ai sai?

Chia dữ liệu đúng rồi, vẫn còn một lúc bạn sẽ ngờ vực thư viện. Sau khi tự viết K-means ở CL1 và GMM ở CL2 (mô hình coi dữ liệu là vài đám Gaussian trộn lại), bạn sẽ muốn so với scikit-learn, và rất có thể hai bên lệch nhau. Chưa chắc ai sai cả. Thư viện có nhiều giá trị mặc định mà bạn không để ý: cách khởi tạo, số lần chạy lại, ngưỡng dừng, dạng ma trận hiệp phương sai, và một lượng nhỏ cộng thêm vào phương sai cho ổn định. Nếu thư viện cộng thêm lượng ấy còn bạn thì không, hai chương trình đang giải hai bài toán hơi khác nhau.

Cách tìm nguyên nhân nhanh nhất là đừng so nhãn cuối cùng vội. Hãy đặt cùng một bộ tham số vào cả hai và so giá trị hàm mục tiêu, hoặc cho cả hai chạy đúng một bước rồi so. Nhãn cuối cũng dễ gây hiểu lầm: K-means gọi cụm này là 0 hay 1 là chuyện tùy hứng, nên hai kết quả hoán đổi tên vẫn là một. Ngược lại, hai GMM có likelihood bằng nhau vẫn có thể chia thành phần khác nhau. Một thói quen tốt là lập bảng "giá trị mặc định nào có thể làm thay đổi kết luận của tôi", ghi kèm phiên bản thư viện và nơi đặt mã nguồn, rồi giải thích lúc nào bạn cần đặt lại nó.

## FW1.6 | Chuyển từ notebook sang framework mà không đổi kết quả

Trong notebook, bạn chạy từng ô, nên rất dễ lỡ tay phạm lại lỗi ở FW1.4: học một bước tiền xử lý trên toàn bộ dữ liệu. Lần này thử với phép tính gọn hơn, chỉ trừ trung bình. Train là $[0,2]$, giá trị để dành là $10$. Học trên train thì trung bình là $1$, giá trị để dành thành $9$. Học trên cả ba số thì trung bình là $4$, giá trị ấy thành $6$. Chênh lệch từ $9$ xuống $6$ chính là dấu vết của phần thông tin đã bị lộ.

Quy tắc này áp dụng cho mọi bước có học từ dữ liệu, kể cả bảng tra cho cột phân loại hay từ điển tự xây từ văn bản: nếu muốn biết mô hình làm thế nào với dữ liệu chưa thấy, bước ấy chỉ được học trên phần train của từng fold.

Trước khi thay một bước tự viết bằng hàm thư viện, hãy đọc tài liệu với vài câu hỏi cụ thể. Nó có cần `fit` không? Nhãn phải là kiểu gì? Nó trả về logit hay xác suất? Trạng thái nào chỉ dùng lúc huấn luyện? Sau đó giữ nguyên cách chia, nhãn và thước đo, rồi so các mảng trung gian trên vài dòng. Đừng chỉ so accuracy: hai pipeline cùng accuracy vẫn có thể khác nhau ở ngưỡng hoặc thứ tự cột. Một dòng dữ liệu bạn tính tay được sẽ bắt lỗi nhanh hơn cả một batch lớn.

[[28 quiz]]
.qs
Q: Bạn có một bảng 100.000 dòng và cần dự đoán một cột. Nên thử gì đầu tiên?
A) Một Transformer lớn, vì nó mạnh nhất hiện nay
*B) Gradient boosting như XGBoost hoặc LightGBM
C) Một mô hình diffusion huấn luyện trên từng dòng
D) Một RNN đọc lần lượt từng cột
E: Trên dữ liệu bảng, boosting thường ngang hoặc tốt hơn deep learning, lại nhanh và dễ dùng. Có mốc này rồi bạn mới biết mô hình phức tạp hơn có đáng công không.

Q: Vì sao nên đặt bước chuẩn hóa vào trong Pipeline của scikit-learn?
A) Để bước ấy chạy được trên GPU
*B) Để nó chỉ học từ train rồi áp dụng y hệt cho test
C) Để tự động tách các dòng của cùng một khách hàng
D) Để mô hình không cần tập validation nữa
E: Chuẩn hóa trên toàn bộ dữ liệu trước khi chia là đã để thông tin của test lọt vào lúc huấn luyện. Còn chia sai theo khách hàng hay theo thời gian thì Pipeline không sửa giúp được.

Q: `apply_chat_template` trong `transformers` làm việc gì?
A) Dịch tin nhắn sang tiếng Anh trước khi đưa vào mô hình
*B) Xếp danh sách tin nhắn theo đúng khuôn hội thoại mô hình đã học
C) Cắt bớt hội thoại cho vừa bộ nhớ GPU
D) Chọn câu trả lời lịch sự nhất trong nhiều câu
E: Mỗi mô hình được huấn luyện với những dấu phân vai riêng. Dùng sai khuôn thì chất lượng giảm rõ rệt (bài B4).
[[/]]
