@lesson g7-dllm | D3 | Diffusion LLM ở quy mô lớn: AR vs Diffusion
@sig meaning.p.h3.cards2.viz.code.anim.conceptlab.h3.ul.key.h3.p.h3.p.anim.h3.p.h3.p.summary.reflist.h3.p.p.p.quiz
@title
Diffusion LLM ở quy mô lớn: so với mô hình tự hồi quy
@short
Diffusion LLM và tự hồi quy
@lede
Một mô hình 8 tỉ tham số viết văn bằng cách mở mặt nạ, và nó đứng ngang với LLaMA3-8B trên nhiều benchmark. Vậy viết từ trái sang phải có còn bắt buộc không, và bỏ nó đi thì ta trả giá gì?
@studio
- Một bạn đọc quảng cáo "dLLM chỉ cần 16 bước thay vì 512" và kết luận nó nhanh gấp 32 lần. Bạn chỉ ra chỗ sai bằng một phép tính cụ thể.
- Từ định nghĩa của KV cache, tự suy ra vì sao attention hai chiều làm mất cache, rồi giải thích block diffusion lấy lại được phần nào.
- Chọn một việc cần nhìn cả hai phía, ví dụ sửa một hàm ở giữa file. Thiết kế phép so giữa dLLM và mô hình tự hồi quy với cùng ngân sách tính toán, kèm một dự đoán có thể bị bác bỏ.
@body

[[0 meaning]]
.why Ở D2 ta huấn luyện một masked diffusion nhỏ xíu trên Shakespeare. Ngoài kia đã có những mô hình hàng tỉ tham số làm đúng việc đó, cùng các sản phẩm thương mại quảng bá tốc độ sinh. Bài này tách phần được thật khỏi phần quảng cáo, nhất là chuyện KV cache, để bạn biết khi nào nên cân nhắc dùng dLLM.
.learn
- Biết các mốc chính của dLLM quy mô lớn.
- Hiểu vì sao attention hai chiều làm mất KV cache kiểu tự hồi quy, và block diffusion lấy lại phần nào bằng cách nào.
- Nhận ra những việc mà nhìn được cả hai phía là lợi thế thật.
- Thấy vì sao áp dụng RL cho dLLM lại khó.
.pre D2 (cách mở mặt nạ và loss của nó), F6.5 và F7.6 (vì sao KV cache dùng lại được, và nó nặng bao nhiêu), N5 (mô hình tự hồi quy để so).
.next D4 (tự do thứ tự làm hại suy luận ra sao), S2 (đo tốc độ suy luận cho đúng), D5 (tự thiết kế một phép so như ở đây).
[[/]]

Trong một thời gian dài, "mô hình ngôn ngữ lớn" gần như đồng nghĩa với "viết từ trái sang phải". **LLaDA** (Large Language Diffusion with mAsking, Nie và cộng sự, 2025) thử bỏ điều ấy đi. Nhóm tác giả huấn luyện một masked diffusion 8 tỉ tham số **từ đầu**, và báo cáo rằng nó cạnh tranh được với LLaMA3-8B trên nhiều benchmark, lại làm theo chỉ dẫn tốt sau SFT. Đó là bằng chứng mạnh rằng năng lực của LLM không nhất thiết gắn với cách sinh tự hồi quy, tức cách viết mỗi lần một token, token sau dựa vào mọi token trước.

Cùng năm còn có hai hướng khác. **Dream 7B** (Ye và cộng sự, 2025) không học từ đầu mà chuyển Qwen2.5 sang diffusion. **Block Diffusion** (Arriola và cộng sự, 2025) lai hai cách: khuếch tán bên trong từng khối, tự hồi quy giữa các khối, nhờ vậy sinh được văn bản dài ngắn tùy ý.

## D3.1 | dLLM được gì?

Lợi thế của dLLM (diffusion LLM) đều đến từ một chỗ: nó không bị buộc phải viết theo thứ tự. Trong các thẻ dưới đây, $L$ là số token của câu và $K$ là số bước mở mặt nạ, như ở D2.

[[3 cards2]]
.cards
- Sinh song song :: Mỗi bước mở nhiều token, nên chỉ cần $K$ bước với $K\ll L$. Khi mỗi bước đủ rẻ, độ trễ giảm. Fast-dLLM và các kỹ thuật cache còn giúp nhanh thêm.
- Thứ tự tùy ý, điền chỗ trống :: Điền được vào giữa một đoạn có sẵn. Hợp với việc sửa mã ở giữa file hay sinh văn bản có ràng buộc về cấu trúc.
- Ngữ cảnh hai phía :: Mỗi vị trí thấy cả trước lẫn sau, nên khớp với xung quanh tốt hơn. Muốn sửa một token đã mở thì bộ lấy mẫu phải cho phép che lại nó, như đã nói ở D2.6.
[[/]]

[[4 viz]]
% id=ardiff
[[/]]

[[5 code]]
.title Giảm được bao nhiêu bước nối tiếp?
.prompt Mô hình tự hồi quy cần $L$ bước, mỗi bước một token. Diffusion mở khoảng $L/K$ token mỗi bước nên cần $K$ bước. Hãy tính tỉ số $L/K$ cho vài cặp $(L,K)$. Sau đó viết công thức tăng tốc thật, $(L\cdot C_{\text{AR}})/(K\cdot C_{\text{diff}})$, và nghĩ xem mỗi bước của bên nào đắt hơn.
.explain Bảng in ra những tỉ số rất hấp dẫn, tới 64 lần với $L=512$ và $K=8$. Hãy đọc nó đúng là tỉ số **số bước**. Thời gian thật còn tùy chi phí mỗi bước, phần xử lý prompt và cache. Giảm $K$ thì nhanh hơn, nhưng $K$ quá nhỏ thì chất lượng đi xuống.
[[/]]

[[6 anim]]
% scene=reveal id=anim-g7-dllm-1
.lens Một bên lộ dần nhiều ô, một bên viết từng token nhờ cache. Mỗi bước của bên nào phải tính nhiều hơn?
[[/]]

[[7 conceptlab]]
% model=diffusion id=g7-dllm-lab-1
.lens Tua từng bước và đếm số vị trí lộ thêm. Lab chỉ vẽ lịch lộ, không đo chất lượng văn bản.
[[/]]

## D3.2 | Và phải trả gì?

Bỏ thứ tự trái sang phải thì cũng mất luôn những thứ dễ chịu mà thứ tự ấy mang lại:

- **Likelihood khó tính chính xác.** Likelihood là xác suất mô hình gán cho cả câu. Ở đây ta chỉ có một cận của nó (ELBO, gặp ở IT6 và ở loss của D2), nên đánh giá khó hơn và làm RL cũng khó hơn (mục D3.6 và bài D4).
- **KV cache phức tạp hơn.** Attention hai chiều cộng với thứ tự bất kỳ khiến kết quả cũ khó dùng lại.
- **Số bước đổi lấy chất lượng.** Ít bước thì nhanh, nhưng văn bản dễ mất mạch lạc trên cả đoạn dài.
- **Độ dài thay đổi** khó xử lý hơn. Trang [MASK] phải có sẵn kích thước, trừ khi dùng cơ chế như Block Diffusion.

:::key Vậy khi nào chọn cái nào?
Hãy nghĩ tới dLLM khi cần độ trễ thấp nhờ song song, khi điền chỗ trống hay sửa mã, khi đầu ra có ràng buộc về cấu trúc. Mô hình tự hồi quy vẫn mạnh ở likelihood tường minh, KV cache hiệu quả và mạch lạc trên đoạn dài. Các hệ lai như Block Diffusion cố lấy phần tốt của cả hai. Những hệ thương mại như Mercury và Gemini Diffusion cho thấy dLLM đã dùng được ngoài thực tế.
:::

## D3.3 | Đọc các mốc quy mô lớn sao cho đúng

Biết phần được và phần mất rồi, ta đọc tin về dLLM. Tin thường gồm hai loại, nên đọc theo hai cách khác nhau. Loại thứ nhất nói về năng lực, như LLaDA: mô hình 8 tỉ tham số, học từ đầu, theo bài báo thì cạnh tranh được với LLaMA-3 8B trên nhiều benchmark, có khả năng in-context learning (học từ vài ví dụ đặt ngay trong prompt) và làm theo chỉ dẫn sau SFT. Câu hỏi nên đặt ra là so trên bài nào, trong điều kiện nào.

Loại thứ hai nói về tốc độ. Mercury (Inception Labs) và Gemini Diffusion (Google, bản thử nghiệm) nhấn mạnh việc sinh nhiều token song song mỗi bước. Con số token mỗi giây phụ thuộc rất nhiều vào phần cứng và cách đo, nên hãy tìm xem họ đo trên máy nào, với batch bao nhiêu, trước khi đem so.

## D3.4 | Mất KV cache, và cách lấy lại một phần

Trong các khoản phải trả ở D3.2, KV cache đụng thẳng tới tốc độ. Mô hình tự hồi quy lưu được key và value của các token đã sinh vì chúng **không đổi**: token ở quá khứ không bao giờ nhìn thấy tương lai, nên viết thêm chữ mới không ảnh hưởng gì tới chúng (bài F6.5). Mỗi bước chỉ cần tính cho một token mới.

Với attention hai chiều, mỗi lần một [MASK] được mở, mọi vị trí khác đều nhìn thấy chữ mới, nên biểu diễn của chúng đều có thể thay đổi. Không còn gì đứng yên để lưu, và mỗi bước phải tính lại cả chuỗi.

**Block diffusion** (Arriola và cộng sự, 2025) tìm một điểm ở giữa. Văn bản được chia thành các khối và sinh tự hồi quy theo từng khối, còn bên trong mỗi khối thì dùng diffusion. Khối nào xong thì cố định, nên cache của nó dùng lại được. Trong khối đang viết, nhiều token vẫn sinh song song. Khối càng to thì càng song song, khối càng nhỏ thì càng tận dụng được cache.

[[15 anim]]
% scene=kvcache id=anim-g7-dllm-2
[[/]]

## D3.5 | Khi nào nhìn cả hai phía mới là lợi thế thật?

Phải trả từng ấy thì việc nào mới đáng? Hãy thử một việc nhỏ: cho bạn câu thơ sau, viết câu thơ đứng ngay trước nó. Mô hình tự hồi quy luyện theo chiều xuôi nên hay lúng túng khi bị hỏi ngược, hiện tượng này được gọi là reversal curse. dLLM có thể dùng câu sau để điền câu trước, và bài báo LLaDA báo cáo ưu thế đúng ở một nhiệm vụ hoàn thành thơ đảo chiều như vậy.

Những việc cùng kiểu là điền chỗ trống trong mã, chỉnh sửa giữa văn bản, hay viết một câu phải kết thúc bằng một cụm từ cho trước. Khi so, nhớ rằng mô hình tự hồi quy cũng điền giữa được nhờ FIM ở LM4: chuyển đoạn sau lên trước đoạn cần viết, rồi vẫn viết từ trái sang phải. Đối thủ công bằng của dLLM ở việc sửa mã là một mô hình đã luyện FIM.

## D3.6 | Muốn làm RL thì lấy log-xác suất ở đâu?

Còn khoản likelihood ở D3.2. Các thuật toán policy gradient trong khóa học, từ REINFORCE ở R3 tới PPO và GRPO, đều cần $\log\pi_\theta(y)$, tức log-xác suất mà mô hình gán cho câu trả lời $y$. Mô hình tự hồi quy cho con số ấy chính xác và gần như miễn phí: cộng log-xác suất của từng token.

Với dLLM, cùng một câu có thể được viết ra theo rất nhiều thứ tự mở mặt nạ. Xác suất của câu là tổng xác suất qua tất cả những con đường ấy, và thường không tính chính xác được với chi phí hợp lý. Con đường ấy là một biến ẩn, như chủ đề của bài báo ở IT6: ta chỉ thấy câu, không thấy đường đi. IT6 dùng ELBO làm cận dưới của log-xác suất; đổi dấu nó, ta có NELBO ở D2, cận trên của NLL.

:::slow Vì sao phải cộng qua nhiều con đường?
Lấy câu chỉ có hai chữ, AB, mỗi bước mở một chữ, thứ tự mở chọn bằng đồng xu. Mở A trước, giả sử xác suất ra A là $0{,}5$, rồi thấy A đoán ra B là $0{,}8$: con đường này cho $0{,}4$. Mở B trước, giả sử được $0{,}6\times0{,}5=0{,}3$. Xác suất của câu là $0{,}5\times0{,}4+0{,}5\times0{,}3=0{,}35$, khác cả hai con đường. Hai chữ có 2 thứ tự. Mười chữ đã có hơn 3,6 triệu, chưa kể các cách mở nhiều chữ một lúc.
:::

Vậy ta có một cận cho câu và xác suất của từng con đường, nhưng thiếu đúng con số RL cần. Tỉ số importance (xác suất theo policy mới chia cho policy cũ), KL và advantage theo token vì thế đều phải xấp xỉ. Các công trình như d1 (Zhao và cộng sự, 2025) đề xuất những xấp xỉ riêng để chạy GRPO trên dLLM. D4 sẽ cho thấy một vấn đề khác, sâu hơn: chính sự tự do về thứ tự có thể trở thành cái bẫy.

[[20 summary]]
.items
- LLaDA 8B học từ đầu và, theo bài báo, cạnh tranh được với mô hình tự hồi quy cùng cỡ. Các sản phẩm thương mại thì nhấn mạnh tốc độ sinh song song.
- Attention hai chiều làm mất KV cache kiểu tự hồi quy. Block diffusion cố định các khối đã xong để lấy lại một phần.
- dLLM có lợi ở những việc cần thông tin từ cả hai phía, như điền chỗ trống và các nhiệm vụ đảo chiều.
- RL cho dLLM khó hơn, vì xác suất của một câu phải cộng qua rất nhiều con đường mở mặt nạ.
[[/]]

[[21 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## D3.7 | Đếm chi phí trước khi gọi đó là tăng tốc

D3.1 cho tỉ số số bước rất đẹp, còn D3.4 nói mỗi bước của dLLM đắt hơn. Ta ghép hai điều đó lại. Giả sử mô hình tự hồi quy cần 512 bước có cache, mỗi bước tốn 1 đơn vị thời gian, tổng là 512. dLLM chỉ cần 16 lần chạy, nhưng mỗi lần phải tính cả chuỗi và tốn 20 đơn vị, tổng là 320. Tỉ số số bước là $512/16=32$, còn mức tăng tốc chỉ là $512/320=1{,}6$ lần. Nếu mỗi lần chạy tốn 40 đơn vị thì tổng thành 640, và dLLM **chậm hơn**.

Đây là những con số tự đặt để tính, không phải kết quả đo. Thời gian thật còn có phần xử lý prompt, gom batch, truyền dữ liệu và điều kiện dừng. Speculative sampling ở SD7.5 vấp đúng chuyện này: mỗi vòng được nhiều token hơn mà vẫn có thể chậm hơn, vì mỗi vòng đắt hơn một bước thường.

Chuyện cache cũng cần nói cho chính xác. Mất cache kiểu tự hồi quy không có nghĩa là hết cách dùng cache. Cấu trúc theo khối giữ cố định được các khối trước, còn cache gần đúng thì chấp nhận một chút sai số để đổi lấy tốc độ. Khi đánh giá một kiểu cache như vậy, hãy đo cả phần chất lượng bị mất lẫn độ trễ từ đầu tới cuối.

Về xác suất, hãy giữ tách hai câu hỏi ở D3.6: "câu này có xác suất bao nhiêu?" và "con đường mở mặt nạ này có xác suất bao nhiêu?". Thêm một chỗ dễ quên: nếu lúc sinh bạn đổi sang cách mở theo độ tự tin, phân phối của câu không còn bảo đảm trùng với bộ lấy mẫu trong lý thuyết. Vì vậy khi làm RL, hãy ghi rõ đang tối ưu policy nào, sinh rollout bằng bộ lấy mẫu nào, và ước lượng log-xác suất ra sao. JustGRPO ở bài sau né bớt chuyện này bằng cách định nghĩa một policy tự hồi quy thay thế, có likelihood tường minh.

[[26 quiz]]
.qs
Q: Vì sao dLLM với attention hai chiều không dùng được KV cache như mô hình tự hồi quy?
A) Vì attention hai chiều không có key và value
*B) Vì mở một token có thể làm đổi biểu diễn của mọi token khác
C) Vì cache của nó chiếm quá nhiều bộ nhớ
D) Vì nó chỉ sinh được một token mỗi lần
E: Cache chỉ có ích khi thứ được lưu đứng yên. Block diffusion cố định các khối đã xong để có lại điều đó.

Q: Vì sao chạy GRPO cho dLLM khó hơn cho mô hình tự hồi quy?
A) Vì không chấm được phần thưởng cho câu do dLLM sinh ra
*B) Vì xác suất của câu phải cộng qua nhiều đường sinh ẩn
C) Vì các dLLM hiện nay còn quá nhỏ
D) Vì dLLM không chạy được trên GPU
E: Mô hình tự hồi quy chỉ cần cộng log-xác suất từng token. Với dLLM, nhiều phương pháp phải dùng policy thay thế hoặc ước lượng cho tỉ số và KL.

Q: Kết quả của LLaDA cho thấy điều gì?
A) Diffusion chỉ hợp với ảnh
*B) Masked diffusion 8B học từ đầu có thể cạnh tranh với mô hình tự hồi quy cùng cỡ
C) Mô hình tự hồi quy luôn thua ở mọi benchmark
D) Mô hình ngôn ngữ không cần Transformer nữa
E: Bài báo so với LLaMA3-8B trên nhiều benchmark. Năng lực của LLM có thể đến từ một nguyên lý sinh khác, nhưng "cạnh tranh được" chưa phải là "luôn thắng".

Q: Ưu thế cốt lõi của cách sinh kiểu diffusion là gì?
A) Tính được likelihood chính xác
*B) Mở nhiều token mỗi bước, theo thứ tự bất kỳ
C) Không cần GPU khi phục vụ
D) Không cần dữ liệu huấn luyện
E: Nó cần $K$ bước thay vì $L$ bước, với $K\ll L$, và điền được vào giữa văn bản nhờ nhìn cả hai phía. Phương án ‹A› lại là ưu thế của mô hình tự hồi quy.

Q: Nhược điểm nào của dLLM gây khó trực tiếp cho RL?
A) Nó sinh quá nhanh
*B) Likelihood của câu chỉ có cận, khó tính chính xác
C) Không có phần thưởng nào dùng được
D) Đầu ra của nó không có token
E: RL cần log-xác suất của câu trả lời. Khi chỉ có cận hoặc xấp xỉ, mọi tỉ số và KL phía sau đều phức tạp lên. D4 tiếp tục từ đây.
[[/]]
