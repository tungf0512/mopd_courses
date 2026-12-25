@lesson sys-parallel | S4 | Song song hoá khi huấn luyện LLM
@sig meaning.p.cards2.h3.p.mathdeep.viz.anim.conceptlab.h3.ul.key.code.h3.cards2.h3.ul.summary.reflist.h3.p.p.p.p.h3.p.h3.p.quiz
@title
Chia một mô hình lớn cho nhiều GPU
@short
Song song hóa khi huấn luyện
@lede
Một mô hình nghìn tỉ tham số không nằm vừa trên GPU nào cả. Phải cắt nó ra, nhưng cắt theo chiều nào? Mỗi cách cắt cứu bạn khỏi một khó khăn và bắt bạn trả bằng một kiểu liên lạc khác.
@studio
- Giải thích cho một bạn mới vào nhóm: data, tensor và pipeline parallelism chia cái gì, tiết kiệm bộ nhớ nào và phải nói chuyện với nhau lúc nào? Cho một ví dụ mà thêm GPU lại không nhanh hơn.
- Vẽ lịch chạy của 4 giai đoạn pipeline với 8 micro-batch, rồi tự suy ra hai con số $3/8$ và $3/11$. Nói rõ mỗi con số chia cho cái gì và ta đã bỏ qua những chi phí nào.
- Bạn có 8 GPU B300, một mô hình 30 tỉ tham số cần fine-tune và một engine sinh rollout phải chạy cùng máy. Hãy đề xuất cách chia, dự đoán bộ nhớ trên mỗi GPU, rồi chọn một phép đo có thể bác bỏ kế hoạch ấy.
@body

[[0 meaning]]
.why Khi mô hình hoặc batch không còn vừa một GPU, bạn phải chia việc. Chia dữ liệu, chia tham số, chia lớp, chia expert hay chia chuỗi: mỗi cách gỡ một nút thắt và tốn một kiểu liên lạc. Với máy có 8 GPU B300, chọn đúng ngay từ đầu giúp bạn khỏi mất cả ngày huấn luyện vào một cấu hình sai. Bài P4 có lab DDP và FSDP2; bài này là tấm bản đồ để chọn.
.learn
- So sánh các kiểu song song theo ba câu hỏi: chia cái gì, tiết kiệm bộ nhớ nào, phải liên lạc ra sao.
- Hiểu cách chia một chuỗi rất dài cho nhiều GPU (context parallelism).
- Lập kế hoạch cụ thể cho 8 GPU B300 theo cỡ mô hình.
- Nối từng phép liên lạc tập thể với kiểu song song cần đến nó.
.pre P4 vì bạn đã tự chạy DDP và FSDP2 ở đó, S1 về quy tắc $16N$ byte, N3 về bước gửi token tới expert.
.next S5 hỏi nên huấn luyện mô hình cỡ nào. FW3 cho thấy các framework post-training gói những cách chia này ra sao, D5.4 lập kế hoạch tính toán, Chương 9 kể hạ tầng của DeepSeek-V4.
[[/]]

Hãy nghĩ tới tám người cùng làm một đề thi dày. Có thể phát cho mỗi người một bản đề, ai làm phần học sinh nấy rồi gộp kết quả. Có thể để cả nhóm cùng giải một câu khó, mỗi người một mảnh. Hoặc xếp thành dây chuyền, người này làm xong phần đầu thì chuyền cho người kế. Ba cách chia ấy ứng với ba kiểu song song chính. Người ta thường dùng kết hợp cả ba, gọi là "3D parallelism". DDP ở P4 là cách thứ nhất.

[[2 cards2]]
.cards
- Chia dữ liệu (data parallelism, DP) :: Mỗi GPU giữ một bản đầy đủ của mô hình và xử lý một phần batch. Cuối bước, các GPU cộng gradient với nhau bằng **all-reduce**: ai cũng góp phần mình, ai cũng nhận về cùng một tổng. Đơn giản và mở rộng tốt, nhưng mô hình vẫn phải vừa trong một GPU.
- Chia ma trận (tensor parallelism, TP) :: Một ma trận trọng số được cắt cho nhiều GPU, theo cách của Megatron-LM. Lớp nào cũng phải **all-reduce hoặc all-gather**, nên liên lạc rất nhiều và chỉ hợp khi các GPU nối nhau thật nhanh trong cùng một máy, chẳng hạn qua NVLink.
- Chia theo lớp (pipeline parallelism, PP) :: Mỗi nhóm GPU giữ vài lớp liên tiếp, dữ liệu chảy qua như dây chuyền. Liên lạc ít hơn TP, nhưng sẽ có lúc GPU ngồi chờ, gọi là "bubble".
[[/]]

## S4.1 | Dây chuyền có lúc phải chờ

Trong ba cách trên, pipeline có một chi phí tính được ngay bằng giấy bút. Để dây chuyền có việc cho mọi người, ta cắt batch thành nhiều *micro-batch* và cho chúng vào lần lượt. Khi micro-batch đầu tiên mới vào, chỉ nhóm GPU thứ nhất có việc, các nhóm sau ngồi không. Tới cuối, nhóm cuối cùng còn bận thì các nhóm đầu đã rảnh.

Giờ đếm lượt. Có $p$ giai đoạn và $m$ micro-batch. Micro-batch đầu tiên phải qua đủ $p$ giai đoạn mới ra, mất $p$ lượt. Từ đó mỗi lượt ra thêm một cái, còn $m-1$ cái nữa, vậy cả dây chuyền mất $p+(m-1)=m+p-1$ lượt. Mỗi giai đoạn chỉ có $m$ lượt việc thật, nên phần dôi ra là $p-1$.

[[5 mathdeep]]
% công thức (giữ nguyên): \text{bubble overhead}=\frac{p-1}{m},\qquad \text{idle fraction}=\frac{p-1}{m+p-1}
.name Hai cách đo thời gian chờ của pipeline
.read
- p :: Số giai đoạn, tức số nhóm GPU nối tiếp nhau theo chiều sâu của mô hình.
- m :: Số micro-batch mà một batch được cắt ra.
.whole Cả hai phân số có cùng tử số là $p-1$ lượt chờ. Phân số đầu so với thời gian lý tưởng $m$, phân số sau so với tổng thời gian thật $m+p-1$. Ta giả định các giai đoạn nặng như nhau, bỏ qua liên lạc, và dây chuyền được xả hết sau mỗi batch.
.intuition Cắt batch thành nhiều micro-batch hơn thì $m$ tăng và cả hai phân số tiến về 0. Đây là lý lẽ bạn đã gặp ở MX4 khi chia tiền đọc expert cho cả lô: một chi phí cố định, chia cho càng nhiều lượt thì càng nhẹ. Nhưng micro-batch quá nhỏ làm phép nhân ma trận kém hiệu quả, nên đừng chọn $m$ chỉ bằng công thức này.
.origin Narayanan và cộng sự định nghĩa $(p-1)/m$ là thời gian chờ chia cho thời gian lý tưởng. Lịch 1F1B có xả dây chuyền vẫn có thời gian chờ cơ bản như vậy, nhưng phải giữ ít activation hơn. Xếp xen kẽ các lớp có thể giảm thời gian chờ, đổi lại phải liên lạc nhiều hơn.
[[/]]

[[6 viz]]
% id=bubble
[[/]]

[[7 anim]]
% scene=allreduce id=anim-sys-parallel-1
.lens Bốn GPU cùng có được tổng gradient mà không ai phải gom hết về một máy. Để ý tổng lớn dần khi đi vòng, rồi được chuyền tiếp cho đủ bốn máy.
[[/]]

[[8 conceptlab]]
% model=cost id=sys-parallel-lab-1
.lens Tăng số GPU rồi tăng chi phí liên lạc. So hai con số: thời gian bạn phải chờ, và tổng giờ GPU bạn phải trả. Cái nào ngừng giảm trước?
[[/]]

## S4.2 | Ba cách các GPU nói chuyện với nhau

Pipeline chỉ cần chuyền kết quả cho nhóm kế tiếp. Hai cách chia kia thì bắt mọi GPU cùng nói chuyện một lúc, bằng vài phép liên lạc tập thể. Tài liệu phân tán nào cũng nhắc tới ba phép sau:

- **all-reduce**: ai cũng góp số của mình, ai cũng nhận về tổng (hoặc trung bình). DP dùng nó để cộng gradient.
- **all-gather**: mỗi người giữ một mảnh, sau đó ai cũng có đủ mọi mảnh. Dùng để ghép lại activation bị cắt trong TP, hoặc trọng số bị cắt trong ZeRO/FSDP.
- **reduce-scatter**: cộng lại như all-reduce, nhưng mỗi người chỉ nhận mảnh tổng thuộc phần mình. ZeRO/FSDP dùng cho gradient, để không ai phải giữ bản đầy đủ.

:::slow Thử cả ba phép trên hai GPU, mỗi máy hai con số
GPU 0 cầm gradient $[1;\,2]$, GPU 1 cầm $[3;\,4]$. Tổng cần tìm là $[4;\,6]$. Sau all-reduce, cả hai máy đều có $[4;\,6]$. Sau reduce-scatter, GPU 0 chỉ cầm $4$, GPU 1 chỉ cầm $6$: đã cộng xong mà không ai giữ bản đầy đủ. Nếu lúc này hai máy làm thêm một all-gather, tức chìa mảnh của mình cho nhau, ai cũng lại có $[4;\,6]$. Vậy all-reduce chính là reduce-scatter rồi all-gather. Hoạt cảnh vòng tròn ở trên cũng đi hai chặng: cộng dồn, rồi chuyền tổng.
:::

:::key ZeRO/FSDP: vẫn chia dữ liệu, nhưng bỏ các bản sao thừa
Trong DP cổ điển, tám GPU giữ tám bản giống hệt nhau của trọng số, gradient và trạng thái optimizer. **ZeRO** (Rajbhandari và cộng sự, 2020) cắt các bản ấy ra, mỗi GPU giữ một mảnh. Lúc cần tính một lớp thì all-gather để tạm có đủ trọng số; lúc có gradient thì reduce-scatter để trả về từng mảnh. Cách lập trình vẫn đơn giản như DP mà bộ nhớ thì được chia ra.
:::

[[12 code]]
.title Pipeline 4 giai đoạn phải chờ bao lâu?
.prompt Với $p=4$ và $m$ lần lượt là 1, 4, 8, 16, 32, hãy tính cả hai phân số: thời gian chờ so với thời gian lý tưởng, và thời gian chờ so với tổng thời gian. Đoán trước xem ở $m=1$ hai con số chênh nhau bao nhiêu.
.explain Với $p=4$, $m=1$: thời gian chờ gấp 3 lần thời gian lý tưởng (300%), còn phần rảnh trên tổng là $3/4=75\%$. Với $m=32$: $3/32\approx9{,}38\%$ và $3/35\approx8{,}57\%$. Khi $m$ lớn hai con số gần nhau, khi $m$ nhỏ chúng khác hẳn, nên luôn phải nói rõ bạn đang chia cho cái gì.
[[/]]

## S4.3 | Bản đồ các kiểu song song

Giờ ta đặt tất cả lên một tấm bản đồ, thêm hai kiểu mới cho MoE và cho câu rất dài. Với mỗi ô, hãy hỏi: nó chia cái gì, và phải liên lạc lúc nào?

[[14 cards2]]
.cards
- Data / FSDP :: Chia dữ liệu; FSDP chia thêm cả trạng thái của mô hình. Liên lạc bằng all-reduce, hoặc all-gather cộng reduce-scatter. Đây là lựa chọn mặc định cho hầu hết trường hợp (bài P4).
- Tensor parallel :: Cắt từng ma trận trọng số theo hàng hoặc cột. Lớp nào cũng phải liên lạc nên cần băng thông rất cao, vì thế nên giữ trong một máy có NVLink.
- Pipeline parallel :: Cắt các lớp thành từng chặng. Liên lạc ít, nhưng có thời gian chờ như ở S4.1, giảm được bằng micro-batch.
- Expert / context parallel :: Expert: đặt các expert của MoE lên những GPU khác nhau, trao đổi kiểu all-to-all (bài N3). Context: cắt một chuỗi rất dài cho nhiều GPU, key và value được chuyền theo vòng (ring attention).
[[/]]

## S4.4 | Kế hoạch cho 8 GPU B300, mỗi GPU 288 GB

Bản đồ chỉ có ích khi bạn dùng nó để quyết định. Con số để bắt đầu là $16N$ byte ở bài S1: tổng trạng thái khi huấn luyện toàn phần một mô hình $N$ tham số.

- **Tới khoảng 13 tỉ tham số:** $16N$ không quá 210 GB, vừa một GPU. Dùng DDP trên 8 GPU để tăng batch (bài P4).
- **30 tới 70 tỉ:** dùng FSDP2. Mô hình 70 tỉ cần khoảng $1{,}1$ TB, chia cho 8 còn khoảng 140 GB mỗi GPU, vẫn chừa chỗ cho activation. Thiếu nữa thì thêm activation checkpointing.
- **MoE lớn hoặc trên 100 tỉ:** kết hợp FSDP với chia expert, có thể thêm chia ma trận trong một máy, thường qua Megatron hoặc framework như verl (bài FW3).
- **Ngữ cảnh rất dài:** thêm context parallelism khi activation của chỉ một chuỗi đã không vừa một GPU.
- **RL có sinh rollout:** nhớ chừa chỗ cho engine sinh (vLLM). Khi hai bên ở chung GPU, tham số `vllm_gpu_memory_utilization` quyết định phần của mỗi bên (bài FW3).

[[17 summary]]
.items
- Mỗi kiểu song song chia một thứ và cần một kiểu liên lạc: dữ liệu (DP, FSDP), ma trận, lớp, expert, chuỗi.
- Chia ma trận cần băng thông cao nên giữ trong một máy, pipeline có thời gian chờ, chia expert dùng all-to-all.
- Trên 8 GPU B300: tới khoảng 13 tỉ tham số dùng DDP, 30 tới 70 tỉ dùng FSDP2, MoE lớn thì kết hợp thêm. Làm RL thì chừa bộ nhớ cho engine sinh.
[[/]]

[[18 reflist]]
[[/]]

## S4.5 | Vì sao chia đều rồi mà vẫn hết bộ nhớ?

Bạn làm đúng kế hoạch trên: chia $16N$ cho số GPU $G$, thấy dư chỗ, bấm chạy, và gặp lỗi hết bộ nhớ. Lý do là $16N/G$ chỉ tính phần nằm yên. Khi FSDP tính một lớp, tham số của lớp ấy phải được ghép lại đầy đủ trong chốc lát. Ví dụ một mô hình 8 tỉ tham số cần khoảng 128 GB trạng thái, chia cho tám GPU còn 16 GB mỗi máy. Nhưng nếu có một lớp 1 tỉ tham số ở bf16, lúc ghép nó cần thêm khoảng 2 GB. Cộng thêm phần tải trước của lớp kế tiếp, activation giữ cho backward và vùng đệm liên lạc, đỉnh bộ nhớ cao hơn 16 GB nhiều.

Từ đó ta biết phải cắt thứ gì. Nếu mô hình không vừa một GPU vì trạng thái optimizer quá lớn, còn từng lớp riêng lẻ thì nhỏ, FSDP là lựa chọn hợp, vì nó cắt chính phần trạng thái ấy. DDP giữ nguyên bản đầy đủ nên không giúp gì. Ngược lại, nếu riêng *một lớp* đã không vừa lúc tính, bạn phải cắt cả phép tính, chẳng hạn bằng tensor parallelism. Khởi tạo mô hình trên meta device, tức chỉ khai báo hình dạng mà chưa cấp bộ nhớ, giúp bạn khỏi tốn chỗ lúc tạo, nhưng tới lúc forward thì lớp quá lớn vẫn quá lớn.

Bộ nhớ vừa rồi thì tới thời gian. Lấy một pipeline tròn số: 4 giai đoạn cân bằng, 8 micro-batch. Việc thật là 8 lượt, chờ 3 lượt, tổng 11. Phần rảnh trên tổng thời gian là $3/11\approx27{,}3\%$, còn thời gian chờ so với lý tưởng là $3/8=37{,}5\%$. Hai người báo hai con số này đều đúng. Muốn giảm chúng thì tăng số micro-batch, nhưng nếu giữ nguyên batch tổng thì mỗi micro-batch nhỏ đi và nhân ma trận kém hiệu quả, còn nếu giữ cỡ micro-batch thì batch tổng lại phình ra. Bởi vậy, trước khi kết luận cần thêm GPU, hãy đo cả đỉnh bộ nhớ lẫn thời gian liên lạc và thời gian chờ.

Phần phân tích pipeline ở đây dựa trên [bài báo của Narayanan và cộng sự](https://arxiv.org/pdf/2104.04473).

## S4.6 | Chia mô hình và xếp lịch công việc là hai chuyện

Tới giờ ta mới nói cách nhiều GPU cùng tính *một* mô hình. Trong RL còn một câu hỏi nữa: việc nào chạy trước, việc nào phải đợi? Giả sử có hai việc, mỗi việc gồm sinh rồi kiểm chứng, tốn lần lượt $(9,1)$ và $(1,9)$ giây, và có đủ máy cho cả hai. Nếu câu nào sinh xong được kiểm chứng ngay, cả hai xong ở giây thứ 10. Nếu bắt mọi câu sinh xong rồi mới kiểm chứng, bạn chờ 9 giây cho câu sinh lâu nhất, thêm 9 giây cho câu kiểm chứng lâu nhất, tổng 18. Cùng phần cứng, cùng công việc, chỉ khác lịch.

Vì thế "thêm GPU" có hai nghĩa. Cắt mô hình cho nhiều GPU hơn có thể làm mỗi câu ra nhanh hơn, đổi lại tốn liên lạc. Chạy nhiều việc cùng lúc hơn có thể tăng tổng lượng việc, đổi lại hàng đợi dài và bộ nhớ chật. Hai con số trên chỉ minh họa ý này, chưa đủ để chọn phần cứng; [NE2](lesson:ne-scheduling) nêu rõ các giả định. Với hệ thống thật, hãy vẽ dòng thời gian gồm lúc chờ, lúc phục vụ, lúc đồng bộ và đỉnh bộ nhớ. Thời gian rảnh bạn đo được chỉ nói về nút thắt của cấu hình đang chạy.

## S4.7 | Nhiều teacher thì chia thế nào?

Đích của khóa học là chưng cất từ nhiều teacher, nên ta thử tính trước cho hôm ấy. Dễ nghĩ rằng phải nạp mọi teacher lên GPU và cho tất cả chấm mọi câu. Thật ra có thể cất trọng số ở nơi khác rồi gọi đúng teacher theo mã của từng mẫu. Gom các mẫu cùng teacher (hay cùng head) lại thì đỡ phải nạp đi nạp lại, giống cách N3 gom token theo expert. Còn cắt *một* teacher ra nhiều GPU lại là chuyện khác, thuộc về các kiểu song song ở trên. Tổng sức chứa vẫn bị chặn bởi bộ nhớ, băng thông và lịch chạy, dù phần mềm có thể không đặt sẵn giới hạn số teacher.

Gom nhóm cần cẩn thận hai điểm. Khi cộng kết quả các nhóm trong cùng một bước cập nhật, phải chia cho tổng số mẫu của cả batch, không chia theo từng nhóm. P4 gặp đúng lỗi ấy khi hai GPU có số token hợp lệ khác nhau: trung bình của các trung bình không phải trung bình chung. Khi trả điểm về, phải đảo lại thứ tự cho đúng vị trí ban đầu. Còn nếu cập nhật sau mỗi nhóm thì optimizer đã đi một con đường khác. [DS1](lesson:ds-full-vocab) có ví dụ gom nhóm làm số lần nạp giảm từ 6 xuống 3, [OP3](lesson:opt-training-step) nói về tích lũy gradient cho đúng. Nạp ít đi một nửa chưa có nghĩa là chạy nhanh gấp đôi.

[[28 quiz]]
.qs
Q: Vì sao tensor parallelism nên được giữ trong một máy?
A) Vì các phép liên lạc không chạy được qua mạng
*B) Vì lớp nào cũng phải liên lạc, nên cần băng thông rất cao như NVLink
C) Vì mỗi máy chỉ có một GPU
D) Vì các GPU không cần trao đổi gì
E: Về kỹ thuật vẫn chạy được giữa nhiều máy, nhưng mạng chậm hơn NVLink nhiều. Liên lạc ở mọi lớp sẽ khiến GPU chủ yếu ngồi chờ.

Q: Fine-tune toàn phần một mô hình 70 tỉ tham số trên 8 GPU B300 thì nên chọn cách nào?
A) DDP, vì mỗi GPU chứa được trọn mô hình
*B) FSDP2, vì khoảng $1{,}1$ TB trạng thái được chia còn khoảng 140 GB mỗi GPU
C) Một GPU, chạy lâu hơn là được
D) Không thể làm trên máy này
E: DDP đòi mỗi GPU giữ đủ $1{,}1$ TB, trong khi mỗi B300 có 288 GB. FSDP2 cắt trạng thái ra nên vừa, và còn chỗ cho activation.

Q: Điểm khác cốt lõi giữa data parallelism và tensor parallelism là gì?
A) Chỉ khác tên gọi
*B) DP chép cả mô hình rồi chia batch, còn TP chia chính từng ma trận trọng số
C) DP luôn chậm hơn TP
D) TP không cần liên lạc giữa các GPU
E: Vì DP giữ bản đầy đủ trên mỗi GPU nên không giúp chạy mô hình lớn hơn một GPU. TP làm được điều đó, đổi lại phải liên lạc ở mỗi lớp.

Q: Giữ nguyên số giai đoạn $p$ và tăng số micro-batch $m$ thì thời gian chờ của pipeline ra sao?
A) Không đổi
*B) Phần rảnh $(p-1)/(m+p-1)$ và tỉ số so với lý tưởng $(p-1)/m$ đều giảm
C) Tăng, vì có nhiều lượt phải chờ hơn
D) Về đúng 0 ngay khi $m>p$
E: Số lượt chờ vẫn là $p-1$, nhưng được chia cho nhiều lượt việc thật hơn. Nó tiến về 0 mà không bằng 0, và micro-batch quá nhỏ lại làm phép nhân ma trận kém hiệu quả.

Q: So với data parallelism cổ điển, ZeRO/FSDP cải thiện điều gì?
A) Tăng tốc độ tính của từng GPU
*B) Cắt trọng số, gradient và trạng thái optimizer ra nhiều GPU, không giữ bản sao thừa
C) Bỏ được mọi liên lạc giữa các GPU
D) Chỉ có tác dụng lúc suy luận
E: Mỗi GPU chỉ giữ một mảnh, lúc cần thì ghép tạm bằng all-gather và trả gradient bằng reduce-scatter. Tiết kiệm bộ nhớ, đổi lại vẫn phải liên lạc.
[[/]]
