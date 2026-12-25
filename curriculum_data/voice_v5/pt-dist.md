@lesson pt-dist | P4 | PyTorch 4 — Huấn luyện trên 8 GPU: DDP và FSDP2
@sig meaning.p.h3.p.anim.conceptlab.h3.p.mathdeep.p.key.gpulab.anim.summary.reflist.h3.p.p.p.p.p.quiz
@title
PyTorch 4: huấn luyện trên 8 GPU với DDP và FSDP2
@short
Nhiều GPU: DDP và FSDP2
@lede
Bạn có 8 GPU mà mã của bạn mới dùng một. Có hai cách để cả 8 cùng làm: cho mỗi GPU giữ một bản sao của mô hình, hoặc xẻ mô hình ra chia nhau giữ. Khi nào nên chọn cách nào?
@studio
- Dùng hình ảnh tám người cùng làm một bộ bài tập để giải thích DDP cho bạn mới học. Trong câu chuyện đó, all-reduce là việc gì, và FSDP khác ở chỗ nào?
- Từ quy tắc 16 byte mỗi tham số, tự tính bộ nhớ trạng thái trên mỗi GPU cho mô hình 7 tỉ tham số khi dùng DDP và khi dùng FSDP trên 8 GPU. Phần bộ nhớ nào chưa được tính trong hai con số đó?
- Hai rank có số token hợp lệ khác nhau. Hãy tự đặt một ví dụ mà trung bình của các trung bình cho kết quả sai, rồi viết cách sửa và một phép thử với hai GPU để kiểm tra.
@body

[[0 meaning]]
.why Biết dùng cả 8 GPU nghĩa là chạy thí nghiệm nhanh hơn, hoặc huấn luyện được mô hình lớn hơn. DDP và FSDP2 là nền của hầu hết các framework phân tán, từ `accelerate launch` mà TRL dùng cho tới verl. Hiểu hai công cụ này, bạn đọc được cấu hình của những framework đó thay vì chép theo.
.learn
- Hiểu rank, local rank, world size và lệnh `torchrun`.
- Dùng DDP khi mô hình vừa một GPU.
- Dùng FSDP2 để chia trạng thái mô hình và ước lượng bộ nhớ mỗi GPU.
.pre P2 cho vòng huấn luyện năm dòng mà cả tám tiến trình cùng chạy, P3 cho autocast bf16. F4 về hai moment Adam giữ cho mỗi tham số và về nhiễu của mini-batch, G0 về lần đầu bạn chạy `torchrun` với NCCL. S1 sẽ đếm lại 16 byte mỗi tham số thật kỹ.
.next S4 đặt DDP và FSDP vào bản đồ chung của các kiểu song song hóa, FW3 dùng `accelerate launch` để khởi động đúng các tiến trình này, D5.4 tính trước xem thí nghiệm của bạn có vừa tám GPU không.
[[/]]

Nghe tới huấn luyện phân tán, nhiều người nghĩ tới một chương trình trung tâm ra lệnh cho 8 GPU. PyTorch làm đơn giản hơn: chạy 8 bản của cùng một chương trình, mỗi bản là một tiến trình giữ một GPU, và thỉnh thoảng chúng dừng lại trao đổi dữ liệu qua NCCL, thư viện giao tiếp giữa các GPU mà bạn đã thử ở Lab 2 của bài G0.

Vì chương trình giống hệt nhau, mỗi tiến trình phải biết mình là ai. Lệnh `torchrun` khởi động chúng và phát cho mỗi tiến trình ba con số: **rank** là số thứ tự trong toàn bộ nhóm, **local rank** là số thứ tự GPU trong máy của nó, **world size** là tổng số tiến trình. Với một máy 8 GPU, rank và local rank trùng nhau, chạy từ 0 tới 7. Chỉ khi có nhiều máy chúng mới khác nhau.

## P4.1 | DDP: tám bản sao, mỗi bản học một phần dữ liệu

Tám bạn cùng giữ một cuốn vở giống hệt nhau. Mỗi bạn làm một phần bài tập khác nhau, ghi ra những chỗ cần sửa, rồi cả nhóm lấy trung bình các ghi chú ấy và cùng sửa vở như nhau. **DistributedDataParallel** (DDP) hoạt động đúng như thế. Mỗi GPU giữ một bản đầy đủ của mô hình, nhận một phần dữ liệu riêng nhờ `DistributedSampler`, và tính gradient trên phần đó. Sau đó phép **all-reduce** lấy trung bình gradient của mọi GPU: ai cũng gửi phần của mình đi và nhận về cùng một kết quả. Ai cũng cập nhật bằng cùng một gradient nên sau mỗi bước các bản sao lại giống hệt nhau.

Vòng lặp năm dòng ở P2 vẫn nguyên trong mỗi tiến trình. DDP chỉ chen phép lấy trung bình ấy vào giữa backward và step.

Phép chen vào ấy tốn thời gian, nên DDP không đợi backward xong mới bắt đầu trao đổi. Nó gom gradient vào từng "xô", xô nào đầy thì gửi đi ngay trong lúc backward vẫn chạy tiếp. Phần lớn thời gian giao tiếp nhờ vậy được giấu sau thời gian tính.

Có một dòng rất dễ quên: gọi `sampler.set_epoch(epoch)` ở đầu mỗi epoch. Thiếu nó, chương trình vẫn chạy bình thường, chỉ là epoch nào cũng dùng cùng một thứ tự dữ liệu.

[[4 anim]]
% scene=allreduce id=anim-pt-dist-1
.lens Bốn GPU cộng gradient theo vòng tròn. Vì sao không gửi hết về một GPU cho gọn? Hãy đếm xem mỗi đường truyền phải chở bao nhiêu.
[[/]]

[[5 conceptlab]]
% model=cost id=pt-dist-lab-1
.lens Tăng số GPU và chi phí giao tiếp trong mô hình giả định này. Tìm lúc việc xong sớm hơn chẳng bao nhiêu mà tổng giờ GPU đã tăng rõ.
[[/]]

## P4.2 | FSDP2: xẻ mô hình ra, cần tới đâu ghép tới đó

Tám cuốn vở giống hệt nhau thì bảy cuốn là thừa. DDP chấp nhận sự lãng phí đó: tham số, gradient và trạng thái optimizer đều được lưu 8 lần. Khi mô hình lớn, chính phần thừa này làm bạn hết bộ nhớ.

**FSDP** (Fully Sharded Data Parallel) chia cả ba thứ đó thành 8 phần, mỗi GPU chỉ giữ một phần. Ý tưởng này đến từ ZeRO (bài S4). Nhưng muốn tính một lớp thì phải có đủ tham số của lớp ấy. Vì vậy, ngay trước khi tính, các GPU góp phần của mình để ghép tạm lớp đó, gọi là **all-gather**, dùng xong thì bỏ. Sau backward, gradient được cộng lại rồi chia ra ngay, gọi là **reduce-scatter**, để mỗi GPU chỉ nhận phần gradient ứng với phần tham số nó giữ.

:::slow Mỗi GPU chỉ giữ một phần tám, lấy đâu ra cả lớp để tính?
Quay lại cuốn vở. Bây giờ chỉ còn một cuốn, trang của từng chương chia đều cho tám bạn. Tới chương 3, mỗi bạn chép phần chương 3 của mình cho bảy bạn kia, thế là ai cũng cầm trọn chương 3 để làm bài. Làm xong thì bỏ bản chép. Ở bất kỳ lúc nào, một bạn cầm một phần tám cuốn vở cộng đúng một chương trọn vẹn, chưa bao giờ phải cầm cả cuốn.
:::

Trong PyTorch hiện đại, bạn dùng hàm `fully_shard`, thường được gọi là FSDP2. Áp nó lên từng lớp trước, rồi áp lên cả mô hình.

[[8 mathdeep]]
% công thức (giữ nguyên): \text{DDP: }\approx 16N\;\text{byte/GPU}\qquad\qquad\text{FSDP: }\approx \dfrac{16N}{G}\;\text{byte/GPU}\;+\;\text{tham số tạm của lớp đang tính}
.name Mỗi GPU phải giữ bao nhiêu?
.read
- N :: Số tham số của mô hình.
- 16N :: Theo quy tắc 16 byte mỗi tham số ở bài S1: gồm tham số, gradient, trạng thái Adam và bản gốc fp32.
- G :: Số GPU cùng chia nhau mô hình.
.whole FSDP chia bộ nhớ trạng thái của mô hình cho số GPU. Đổi lại, lớp nào cũng phải tốn thêm giao tiếp để ghép tham số và chia gradient.
.intuition Với 8 GPU B300, mỗi GPU 288 GB, tổng trạng thái mô hình có thể lên tới cỡ $8\times288$ GB. Như vậy đủ để fine-tune toàn bộ những mô hình mà một GPU không chứa nổi. Riêng activation, tức kết quả trung gian của phép tính xuôi, không được chia theo cách này và cần kỹ thuật khác.
.origin Ý tưởng chia trạng thái đến từ ZeRO của Rajbhandari và cộng sự (2020). FSDP là bản hiện thực ý tưởng đó trong PyTorch.
[[/]]

Dù chọn cách nào, có một con số thay đổi mà bạn phải để ý: **batch hiệu dụng**, tức số mẫu đứng sau một lần cập nhật. Nó bằng batch mỗi GPU nhân số GPU nhân số bước cộng dồn gradient. Chẳng hạn mỗi GPU nhận 4 mẫu, có 8 GPU, và bạn cộng dồn 2 bước rồi mới cập nhật, thì một lần cập nhật dựa trên $4\times8\times2=64$ mẫu.

Chuyển từ 1 lên 8 GPU mà giữ nguyên batch mỗi GPU thì mỗi lần cập nhật dựa trên lượng dữ liệu gấp 8. Gradient lúc đó bớt rung hẳn, nên learning rate đã chỉnh cho một GPU có thể không còn hợp nữa.

:::far Tám GPU, nhìn từ bài xác suất
All-reduce là một phép lấy trung bình mẫu, thứ F1 đã khảo sát: trung bình của $n$ mẫu độc lập có sai số chuẩn $\sigma/\sqrt n$. F4.2 viết lại điều ấy cho gradient, với hiệp phương sai của nhiễu là $\Sigma/B$. Batch hiệu dụng gấp 8 thì độ rung chỉ giảm $\sqrt8$ lần, chưa tới ba. F4.2 cũng dặn rằng "batch gấp đôi thì learning rate gấp đôi" là kinh nghiệm phải chỉnh lại, không rút ra được từ công thức.
:::

:::key Chọn cách nào?
Mô hình vừa một GPU và còn dư bộ nhớ thì dùng DDP, vừa đơn giản vừa nhanh. Mô hình lớn, hoặc bạn cần chỗ cho batch lớn hơn, thì dùng FSDP2. Mô hình cực lớn chạy trên nhiều máy thì phải kết hợp thêm tensor, pipeline hay expert parallelism (bài S4), thường qua framework như Megatron hoặc các thư viện ở bài FW3.
:::

[[11 gpulab]]
.goal Huấn luyện một mạng khoảng $1{,}1$ tỉ tham số trên 8 GPU, một lần với DDP, một lần với FSDP2, rồi so đỉnh bộ nhớ mỗi GPU.
.expect Cả hai lần loss đều giảm và gần bằng nhau, còn đỉnh bộ nhớ mỗi GPU của FSDP thấp hơn DDP rõ rệt. Muốn thử với ít GPU hơn, đổi `--nproc_per_node=2`.
.map
- P4 · torchrun :: `init_process_group`, `get_rank` và `LOCAL_RANK` cho mỗi tiến trình biết mình là ai để chọn đúng GPU. Mọi rank dùng cùng `manual_seed` nên khởi tạo ra mô hình giống nhau.
- P4.1 · DDP :: Mô hình được bọc bằng `DDP`. `DistributedSampler` chia 4096 mẫu thành 8 phần không trùng nhau, `set_epoch` đổi cách xáo mỗi epoch. Phần tính toán chạy ở bf16 nhờ autocast.
- P4.2 · FSDP2 :: `fully_shard` được áp lên từng lớp rồi lên cả mô hình. `MixedPrecisionPolicy` cho tính bằng bf16 nhưng cộng gradient bằng fp32 để giữ độ chính xác.
- Mathdeep · Bộ nhớ :: Dòng cuối in đỉnh bộ nhớ lớn nhất trong 8 GPU. Với DDP, mỗi GPU giữ trọn trạng thái của khoảng $1{,}07$ tỉ tham số, cỡ 16–17 GB cộng activation. Với FSDP, phần trạng thái chỉ còn khoảng $1/8$.
[[/]]

[[12 anim]]
% scene=gantt id=anim-pt-dist-2
.lens Hai lịch làm việc: chờ nhau xong từng vòng, hoặc chạy gối đầu. So tổng thời gian, rồi nghĩ xem chạy gối đầu phải đánh đổi điều gì.
[[/]]

[[13 summary]]
.items
- `torchrun` khởi động mỗi GPU một tiến trình, NCCL nối chúng lại với nhau.
- DDP giữ bản sao đầy đủ trên mỗi GPU và lấy trung bình gradient bằng all-reduce. Nhớ dùng `DistributedSampler` và gọi `set_epoch`.
- FSDP2 (`fully_shard`) chia tham số, gradient và trạng thái optimizer cho các GPU, còn khoảng $16N/G$ byte mỗi GPU. Đổi lại là thêm all-gather và reduce-scatter ở mỗi lớp.
[[/]]

[[14 reflist]]
[[/]]

## P4.3 | Tám GPU có thật sự bằng một batch lớn gấp tám?

Ta thường coi 8 GPU, mỗi GPU $b$ mẫu, là một batch $8b$ mẫu. Điều này đúng khi loss ở mỗi rank là trung bình trên cùng $b$ mẫu, và phép tính xuôi của mỗi mẫu không phụ thuộc mẫu khác. Lúc đó trung bình gradient của $G$ rank chính là gradient trung bình trên $Gb$ mẫu, vì trung bình của các trung bình bằng trung bình chung khi mọi nhóm đông như nhau.

Khi các nhóm không đông như nhau thì hết đúng. Giả sử rank 0 có một mẫu còn rank 1 có chín mẫu. DDP vẫn cho hai rank trọng số bằng nhau, nên mẫu lẻ loi ở rank 0 nặng gấp chín lần mỗi mẫu ở rank 1. Với LLM, chuyện này xảy ra khi số token được tính loss ở các rank khác nhau. OP3 đã dặn về chính chỗ này: chia cho số token nào thì con số ấy phải đi cùng tử số qua cả bước gộp giữa các máy.

Lỗi này trốn rất khéo. Giả sử tổng loss ở hai rank là 2 và 18, với số token hợp lệ là 1 và 9. Trung bình tại mỗi rank đều bằng 2, trung bình chung cũng bằng 2, mọi thứ trông ổn. Đổi tổng loss của rank 0 thành 4. Trung bình của hai trung bình là $(4+2)/2=3$, trong khi giá trị đúng trên toàn bộ token là $22/10=2{,}2$. Khi tự viết loss phân tán, hãy bắt đầu từ tổng loss và tổng số token thật, rồi xem DDP đã chia gradient cho bao nhiêu để bù lại. Đừng nhân bừa với một world size viết cứng khi chưa lần theo hết các phép lấy trung bình.

Với FSDP, mục tiêu học không đổi, chỉ có cách cất và chuyển tham số là khác, nên những điều cần nhớ đều xoay quanh bộ nhớ. Hãy tạo optimizer *sau* khi gọi `fully_shard`, để nó giữ đúng các tham số đã chia. Với mô hình rất lớn, dựng cả mô hình trên từng GPU rồi mới chia có thể hết bộ nhớ ngay từ đầu, nên cần cách khởi tạo và nạp checkpoint riêng. Và $16N/G$ chỉ là phần thường trú: đỉnh thật còn gồm các lớp đang ghép tạm, phần tải trước và activation. Thêm GPU không làm activation nhỏ đi, nên có khi bạn phải dùng thêm activation checkpointing.

Cả hai loại lỗi trên đều bắt được bằng một bước huấn luyện duy nhất: chạy hai rank trên một tập nhỏ cố định, rồi so với một GPU dùng batch gộp, tắt Dropout cho dễ đối chiếu. So cả loss lẫn tham số sau khi cập nhật. Cũng để ý rằng sampler có thể lặp lại vài mẫu cho đủ chia đều. Khi huấn luyện thì hãy ghi lại những mẫu lặp đó, còn khi đánh giá thì phải tránh đếm một câu hỏi hai lần. Cuối cùng, lưu checkpoint theo đúng cách dành cho mô hình phân tán và thử nạp lại *trước* khi bắt đầu một lần chạy dài.

Phần giải thích chính thức về cơ chế này có trong [bài hướng dẫn DDP của PyTorch](https://docs.pytorch.org/tutorials/beginner/ddp_series_theory.html).

[[21 quiz]]
.qs
Q: Tám GPU chạy DDP, mỗi GPU nhận một phần dữ liệu khác nhau. Nhờ đâu sau mỗi bước, tám bản sao mô hình vẫn giống hệt nhau?
A) Rank 0 chép mô hình của nó sang mọi rank còn lại sau mỗi bước
*B) Mọi rank cập nhật bằng cùng gradient trung bình đã all-reduce
C) Chỉ rank 0 cập nhật, các rank khác chỉ gửi gradient lên
D) Mọi rank dùng chung một seed nên gradient của chúng trùng nhau
>A) Chép cả mô hình mỗi bước thì quá tốn. DDP chỉ trao đổi gradient, rồi mỗi rank tự cập nhật bản của mình.
>C) Không có rank nào làm trung tâm. Mỗi rank tự chạy optimizer trên bản sao của nó, với cùng một gradient.
>D) Seed chung chỉ làm khởi tạo giống nhau. Mỗi rank nhận dữ liệu khác nên gradient riêng của chúng khác nhau.
E: Các bản sao bắt đầu giống nhau nhờ cùng seed, rồi all-reduce cho mọi rank cùng một gradient trung bình, nên sau cập nhật chúng vẫn giống nhau. Seed chung không đủ: dữ liệu khác nhau thì gradient riêng khác nhau.
S: P4.1

Q: Mô hình 7 tỉ tham số, quy tắc 16 byte mỗi tham số, chạy FSDP trên 8 GPU. Phần trạng thái thường trú trên mỗi GPU khoảng bao nhiêu?
A) 112 GB
*B) 14 GB
C) $1{,}75$ GB
D) 7 GB
>A) Đó là con số của DDP: mỗi GPU giữ trọn $16N$ byte. FSDP chia phần này cho 8 GPU.
>C) Bạn chỉ tính 2 byte của tham số rồi chia 8. Quy tắc 16 byte còn gồm gradient, bản gốc fp32 và trạng thái Adam.
>D) Bạn đã dùng 8 byte mỗi tham số, quên 8 byte trạng thái Adam ($m$ và $v$ ở fp32).
E: $16N=16\times7\cdot10^9=112$ GB cho cả mô hình, chia cho $G=8$ được 14 GB mỗi GPU. Đây chỉ là phần thường trú: đỉnh thật còn thêm lớp đang ghép tạm và activation.
S: P4.2

Q: Bạn quên gọi `sampler.set_epoch(epoch)` trong vòng lặp DDP. Chuyện gì xảy ra?
A) Chương trình báo lỗi ngay ở đầu epoch thứ hai
*B) Epoch nào cũng duyệt dữ liệu theo cùng một thứ tự
C) Các rank nhận trùng mẫu của nhau trong một epoch
D) Dữ liệu không được xáo gì cả, kể cả ở epoch đầu
>A) Không có lỗi nào được báo. Chính vì thế mà dòng này rất dễ bị bỏ sót.
>C) Việc chia mẫu không trùng nhau giữa các rank vẫn chạy đúng. `set_epoch` chỉ đổi cách xáo giữa các epoch.
>D) Epoch đầu vẫn được xáo theo seed. Cái thiếu là epoch sau không đổi cách xáo, nên lặp lại đúng thứ tự cũ.
E: `DistributedSampler` dựa vào số epoch để đổi cách xáo. Thiếu lời gọi này, mỗi epoch lặp lại thứ tự của epoch trước, và chương trình không báo lỗi gì nên rất dễ bỏ sót.
S: P4.1
[[/]]
