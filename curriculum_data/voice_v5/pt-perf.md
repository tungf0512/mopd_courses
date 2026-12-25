@lesson pt-perf | P3 | PyTorch 3 — Tăng tốc: bf16, torch.compile, FlashAttention và đo bộ nhớ
@sig meaning.p.h3.p.anim.conceptlab.h3.p.h3.p.anim.h3.p.cards2.gpulab.summary.reflist.h3.p.p.p.p.p.p.p.quiz
@title
PyTorch 3: chạy nhanh hơn, tốn ít bộ nhớ hơn, và biết chắc vì sao
@short
Tăng tốc: bf16, compile, SDPA
@lede
Cùng một mô hình, cùng một GPU, vậy mà có bản mã chạy nhanh hơn bản kia nhiều lần. Thời gian đã mất vào đâu? Bài này chỉ cho bạn ba nơi thời gian hay bị tiêu tốn, công cụ cho từng nơi, và cách đo để khỏi phải đoán.
@studio
- Kể cho một bạn mới học vì sao GPU có thể rảnh tay dù chương trình đang chạy hết tốc lực. Dùng ba nơi tiêu tốn thời gian trong bài và cho mỗi nơi một ví dụ.
- Compile mất 20 giây và tiết kiệm được 40 ms mỗi bước. Tự lập phép tính điểm hòa vốn, rồi cho biết con số ấy đổi thế nào nếu shape đầu vào thay đổi liên tục.
- Chọn một đoạn huấn luyện của bạn, đoán xem nó nghẽn ở đâu, rồi viết kế hoạch đo: giữ cố định những gì, chỉ đổi một thứ gì, và kết quả nào sẽ cho thấy bạn đoán sai?
@body

[[0 meaning]]
.why Chỉ vài thay đổi như bf16, SDPA hay `torch.compile` có thể giúp một mô hình chạy nhanh hơn nhiều lần và nhẹ bộ nhớ hơn hẳn. Trong RL, mỗi bước vừa phải sinh rollout vừa phải cập nhật, nên khác biệt đó quyết định một thí nghiệm mất vài giờ hay vài ngày.
.learn
- Dùng TF32 và bf16 autocast đúng cách.
- Biết SDPA chọn cách tính attention ra sao, `torch.compile` giúp được khi nào, và đo lợi ích của chúng cho công bằng.
- Đo đỉnh bộ nhớ và dùng profiler để tìm chỗ nghẽn.
.pre P1 về hai trần của GPU, P2 về vòng huấn luyện cần tăng tốc. Phần SDPA nhắc tới attention, F6 sẽ giải thích từ đầu.
.next P4 đi tiếp khi một GPU không đủ; S3 về các kiểu số; AT3 về bên trong FlashAttention; S2 về tăng tốc khi sinh chữ; N5 dùng tất cả để tự xây một GPT.
[[/]]

Roofline ở P1 cho mỗi phép tính hai trần: sức tính và băng thông. Nhìn cả một chương trình huấn luyện thì có thêm một nơi thứ ba mà roofline bỏ qua. Thời gian thường đi vào **tính toán**, chủ yếu là nhân ma trận; vào **di chuyển dữ liệu** trong bộ nhớ, do các phép từng phần tử như cộng, GELU, LayerNorm; và vào **điều phối**, tức thời gian Python chạy và khởi động hàng nghìn kernel nhỏ. Mỗi công cụ dưới đây chữa một hoặc hai trong ba chỗ đó, nên hãy biết mình đau ở đâu trước khi chọn thuốc.

## P3.1 | Tính nhanh hơn bằng số ngắn hơn: TF32 và bf16

Bắt đầu từ trần sức tính. Tensor Core, phần nhân ma trận nhanh nhất của GPU, chạy tốt nhất với số ít bit. Bước dễ nhất là thêm một dòng `torch.set_float32_matmul_precision("high")`. Nó cho phép các phép nhân ma trận fp32 chạy trên Tensor Core ở chế độ TF32, nhanh hơn nhiều và chỉ sai lệch chút ít.

Bước mạnh hơn là **autocast**. Bạn bọc phần tính xuôi trong `torch.autocast("cuda", dtype=torch.bfloat16)`, rồi PyTorch tự chọn: phép nào hợp thì chạy ở bf16, phép nào nhạy cảm như softmax hay loss thì giữ ở fp32. Mỗi số bf16 chỉ có 2 byte, nên dữ liệu phải di chuyển cũng ít đi. Bản gốc của tham số vẫn là fp32, nên những bước cập nhật rất nhỏ không bị mất.

Nếu từng thấy `GradScaler` trong mã cũ, bạn có thể thắc mắc nó đâu rồi. Công cụ đó dành cho fp16, vì khoảng giá trị của fp16 hẹp và gradient nhỏ dễ bị làm tròn về 0. Với bf16 thì **không cần GradScaler**, vì bf16 có khoảng giá trị ngang fp32 (bài S3).

[[4 anim]]
% scene=numerics id=anim-pt-perf-1
.lens Cộng $0{,}0001$ vào 1 trong bf16 thì được bao nhiêu? Xem số bị kéo về nấc gần nhất, bạn sẽ hiểu vì sao bản gốc của tham số nên giữ ở fp32.
[[/]]

[[5 conceptlab]]
% model=attention_cost id=pt-perf-lab-1
.lens Tăng độ dài chuỗi $L$ theo hai cách: giữ số câu trong batch, hoặc giữ tổng số token. Chi phí attention có tăng theo $L^2$ trong cả hai cách không?
[[/]]

## P3.2 | SDPA: đừng lưu cả bảng điểm attention

Có một phép mà cái khó nằm ở bộ nhớ nhiều hơn ở phép tính. Attention cho mỗi token nhìn mọi token khác, nên viết theo đúng công thức, bạn sẽ tạo ra một bảng điểm $L\times L$ cho mỗi head, với $L$ là độ dài chuỗi. Chuỗi dài gấp đôi thì bảng lớn gấp bốn, và chẳng mấy chốc nó chiếm hết bộ nhớ. Nhưng ta đâu cần giữ cả bảng, ta chỉ cần kết quả sau khi nhân nó với $V$. FlashAttention tính theo từng mảnh nhỏ rồi bỏ mảnh đó đi, nên không bao giờ phải lưu trọn bảng $L\times L$.

Trong PyTorch, bạn gọi `F.scaled_dot_product_attention` (viết tắt là SDPA). Hàm này là một người điều phối: tùy thiết bị, dtype và shape, nó chọn FlashAttention, một bản tiết kiệm bộ nhớ khác, hoặc bản tính theo công thức thông thường. Hai lựa chọn đầu không lưu cả bảng điểm. Lựa chọn cuối thì có thể vẫn lưu, tức bộ nhớ lại tăng theo bình phương độ dài.

Vì vậy, gọi SDPA chưa chắc là đã được dùng FlashAttention. Muốn biết chắc, hãy nhìn trong profiler, hoặc thử ép nó dùng một cách tính cụ thể khi đang chẩn đoán. Các cách này cùng tính một công thức, chỉ có thể lệch nhau chút ít do làm tròn số.

:::far Tính lại mà vẫn nhanh hơn?
Activation checkpointing ở BP1.8 bỏ bớt kết quả trung gian rồi tính lại, và trả giá bằng thời gian. FlashAttention cũng vậy: lượt về không có sẵn bảng điểm nên phải tính lại từng khối. Thế mà nó thường nhanh hơn bản lưu cả bảng. Roofline giải thích được: đọc ghi một bảng khổng lồ ở bộ nhớ chậm tốn hơn tính lại nó ngay trong vùng nhớ nhanh trên chip. Tính lại đắt hay rẻ là tùy bạn đang chạm trần nào. AT3 đi vào chi tiết.
:::

## P3.3 | torch.compile: gom nhiều việc vặt thành một chuyến

Hai công cụ trên lo cho những phép lớn. Còn hàng loạt phép nhỏ nằm giữa chúng thì sao? Hãy nghĩ tới việc đi chợ. Bạn có thể về nhà sau mỗi món, hoặc mua hết trong một chuyến. Ở chế độ thường của PyTorch (gọi là *eager*), mỗi phép tính là một chuyến riêng: LayerNorm đọc dữ liệu rồi ghi ra, GELU lại đọc vào rồi ghi ra. `torch.compile(model)` nhìn trước cả đoạn mã và **gộp** nhiều phép vào một kernel, nhờ TorchInductor và Triton. Vậy là bớt được cả lượt đọc ghi lẫn số lần khởi động kernel.

:::slow Gộp lại thì bớt được bao nhiêu lượt đọc ghi?
Cho ba phép từng phần tử nối tiếp nhau trên một mảng $1$ GB. Chạy riêng, mỗi phép đọc $1$ GB rồi ghi $1$ GB, cả ba chuyển $6$ GB. Gộp vào một kernel, mỗi số được đọc một lần, đi qua cả ba phép ngay trong chip rồi ghi ra một lần, tổng cộng $2$ GB. Số phép tính vẫn thế mà dữ liệu di chuyển còn một phần ba, tức arithmetic intensity ở P1.4 tăng gấp ba. Phép đang nghẽn vì bộ nhớ sẽ nhanh lên theo.
:::

Cái giá là lần chạy đầu tiên rất chậm vì phải biên dịch. Nếu bạn bấm giờ ngay từ bước đầu, `torch.compile` trông sẽ tệ hơn nhiều so với thực tế. Hãy luôn cho chạy khởi động vài bước rồi mới đo.

[[10 anim]]
% scene=memstack id=anim-pt-perf-2
.lens Trước khi tìm cách giảm bộ nhớ, hãy xem nó gồm những gì. Phần nào lớn nhất khi dùng Adam đầy đủ, và phần nào biến mất khi chỉ suy luận?
[[/]]

## P3.4 | Đo trước, tối ưu sau

Có đủ công cụ rồi, chọn cái nào trước? Linh cảm về chỗ nghẽn sai nhiều hơn ta tưởng, nên hãy đo. Bạn có hai dụng cụ. `torch.cuda.max_memory_allocated()` cho biết đỉnh bộ nhớ mà các tensor đã chiếm. `torch.profiler` liệt kê kernel nào tốn nhiều thời gian nhất. Đo xong, bạn đối chiếu với bảng dưới để chọn công cụ.

[[13 cards2]]
.cards
- Nghẽn ở tính toán :: Dùng bf16 hoặc TF32 để tận dụng Tensor Core.
- Nghẽn ở di chuyển dữ liệu :: Dùng `torch.compile` để gộp các phép nhỏ. Với attention, kiểm tra xem SDPA có thật sự chọn được cách tính không phải lưu bảng $L\times L$ hay không.
- Nghẽn ở điều phối :: Dùng `torch.compile` để giảm số kernel, hoặc tăng batch để mỗi kernel làm được nhiều việc hơn.
- Hết bộ nhớ :: Thử bf16, SDPA, activation checkpointing (bỏ bớt activation rồi tính lại lúc backward), hoặc chia ra nhiều GPU (bài P4).
[[/]]

[[14 gpulab]]
.goal Lấy cùng một khối Transformer ($d=2048$, 16 head, chuỗi 2048 token, batch 8), đo thời gian một bước forward và backward cùng đỉnh bộ nhớ dưới bốn cấu hình, rồi mở profiler xem thời gian đi đâu.
.expect Hãy ghi thời gian và đỉnh bộ nhớ của từng cấu hình sau khi đã chạy khởi động. Đừng mặc định cấu hình sau luôn nhanh hơn cấu hình trước. SDPA chỉ tiết kiệm bộ nhớ khi chọn được cách tính theo từng mảnh, còn lợi ích của `torch.compile` tùy vào shape, số chỗ đồ thị bị ngắt, phiên bản và phần cứng. Nhớ ghi riêng thời gian biên dịch.
.map
- P3.1 · TF32 & autocast :: Cấu hình 1 dùng fp32 với TF32. Cấu hình 2 bật `autocast` bf16. Không có `GradScaler`, vì bf16 không cần.
- P3.2 · SDPA :: Nhánh `use_sdpa=False` tạo bảng điểm kích thước $8\times16\times2048\times2048$, nguồn tốn bộ nhớ chính. Nhánh SDPA không phải lưu bảng này khi chọn được FlashAttention, nên đỉnh bộ nhớ giảm rõ.
- P3.3 · torch.compile :: Cấu hình 4 bọc mô hình bằng `torch.compile`. Ba lần `step()` khởi động giúp thời gian biên dịch không lẫn vào kết quả.
- P3.4 · Đo đạc :: `reset_peak_memory_stats` rồi `max_memory_allocated` cho biết đỉnh bộ nhớ của riêng đoạn cần đo. Bảng profiler cuối cùng cho biết kernel nào tốn thời gian nhất. Hãy xem nhân ma trận và attention chiếm bao nhiêu phần.
[[/]]

[[15 summary]]
.items
- Thời gian đi vào ba nơi: tính toán, di chuyển dữ liệu và điều phối. Mỗi công cụ nhắm vào một hoặc hai nơi trong số đó.
- SDPA là hàm chọn cách tính. Bạn chỉ tiết kiệm được bộ nhớ khi nó chọn được bản không lưu bảng $L\times L$, như FlashAttention.
- Đo trước, tối ưu sau. `max_memory_allocated` và profiler cho biết chỗ nghẽn thật.
[[/]]

[[16 reflist]]
[[/]]

## P3.5 | Thế nào là một phép so tốc độ công bằng?

Đo xong, bạn sẽ muốn khoe: "Bản của tôi nhanh gấp đôi." Câu đầu tiên nên hỏi lại là hai bản có làm cùng một việc không. Hãy cố định batch, độ dài chuỗi, số chiều, dtype của tham số, loss và số bước, rồi ghi lại seed cùng phiên bản thư viện. Khi đổi sang độ chính xác thấp hơn, so đầu ra hoặc loss với bản FP32 xem sai lệch có chấp nhận được cho bài toán của bạn không. Một kernel nhanh hơn vì bỏ quên causal mask, hay vì không chạy backward, thì chưa hề nhanh hơn.

Với `torch.compile` còn phải tính thời gian biên dịch. Lấy ví dụ số tự đặt: eager mất 100 ms mỗi bước, bản biên dịch mất 60 ms nhưng tốn 20 giây lúc đầu. Mỗi bước tiết kiệm 40 ms, nên cần $20/0{,}04=500$ bước mới hòa vốn. Chạy thử 10 bước thì compile trông như một ý tồi, chạy vài nghìn bước thì nó đáng giá. Vì thế hãy báo cáo riêng thời gian khởi động và thời gian mỗi bước khi đã ổn định.

Đo bộ nhớ cũng có bẫy riêng, vì có tới ba con số khác nhau. `memory_allocated` là phần các tensor đang sống chiếm. `memory_reserved` tính thêm phần PyTorch giữ lại để dùng lần sau. `nvidia-smi` cho con số lớn hơn nữa, vì gồm cả phần nền của CUDA. Khi muốn đo đỉnh, hãy đặt lại bộ đếm sau khi khởi động xong và ngay trước đoạn cần đo. Còn `empty_cache` chỉ trả lại hệ thống những vùng đang bỏ không, không giải phóng được tensor mà bạn còn giữ.

Khi gặp lỗi hết bộ nhớ, trước hết hãy tìm xem mình có đang cất loss kèm cả đồ thị vào một danh sách không (lấy `.item()` như ở BP3.4 thì tránh được), rồi xem attention và activation lớn cỡ nào, sau cùng mới chỉnh bộ cấp phát.

Cả hai công cụ tăng tốc đều có lúc âm thầm không làm gì. SDPA có thể không dùng được FlashAttention vì dtype hay shape không phù hợp, và chỉ profiler mới cho bạn thấy điều đó. `torch.compile` có thể bị ngắt đồ thị (graph break) khi gặp thao tác nó không hỗ trợ, và mỗi shape mới có thể kéo theo một lần biên dịch nữa. Nếu độ dài chuỗi của bạn thay đổi liên tục, ba bước khởi động không đủ để biên dịch hết mọi shape.

Bạn thử nhé: giữ nguyên batch và $d$, chỉ tăng độ dài chuỗi, rồi đoán kernel nào sẽ chiếm phần lớn thời gian. Mở profiler để kiểm tra. Khi ghi kết quả, dùng trung vị của nhiều lần chạy thay vì lần nhanh nhất. Đã tìm ra chỗ nghẽn thì mỗi lần chỉ đổi một thứ rồi đo lại, và báo cả thời gian, đỉnh bộ nhớ lẫn sai lệch. Có đủ ba con số, người khác mới biết bạn được gì và mất gì.

Điều kiện chọn từng cách tính được ghi trong [tài liệu hàm SDPA của PyTorch](https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.scaled_dot_product_attention.html).

Nếu muốn hiểu bên trong FlashAttention, [AT3](lesson:at-streaming) tách riêng công thức, sai số làm tròn và lượng dữ liệu phải đọc ghi. [AT2](lesson:at-heads) nói rõ quy ước của SDPA trong bản 2.15 về mask kiểu đúng/sai, về dropout và về trường hợp query với key dài ngắn khác nhau.

[[25 quiz]]
.qs
Q: Bạn chuyển từ fp16 sang bf16 autocast và bỏ luôn `GradScaler`. Vì sao làm vậy được?
A) Vì bf16 có nhiều bit phần lẻ hơn fp16
*B) Vì bf16 có khoảng giá trị rộng ngang fp32
C) Vì autocast giữ mọi gradient ở fp32
D) Vì PyTorch tự bật `GradScaler` cho bf16
>A) Thật ra ngược lại: bf16 có ít bit phần lẻ hơn fp16, nên các nấc số thưa hơn. Cái nó hơn fp16 là khoảng giá trị.
>C) Autocast giữ bản gốc của tham số ở fp32, nhưng nhiều phép trong backward vẫn chạy ở bf16. Lý do bỏ được `GradScaler` nằm ở khoảng giá trị của bf16.
>D) Không có bước bật tự động nào. `GradScaler` là công cụ cho fp16; với bf16 nó đơn giản là không cần.
E: `GradScaler` nhân loss lên để gradient nhỏ không bị làm tròn về 0 trong khoảng giá trị hẹp của fp16. Khoảng của bf16 ngang fp32 nên không cần mẹo đó, dù các nấc số của nó thưa hơn cả fp16.
S: P3.1

Q: Bạn thay attention tự viết bằng SDPA cho chuỗi dài. Profiler cho thấy, với dtype và shape hiện tại, SDPA đã chọn bản tính theo công thức thông thường. Đỉnh bộ nhớ của phần attention giờ ra sao?
A) Giảm nhiều, vì đã gọi SDPA rồi
*B) Gần như ngang attention tự viết
C) Giảm một nửa nhờ bỏ bớt softmax
D) Tăng gấp đôi vì phải lưu hai bảng
>A) SDPA là hàm chọn cách tính. Bộ nhớ chỉ giảm khi nó chọn được bản tính theo mảnh như FlashAttention, mà ở đây profiler nói là không.
>C) Không cách tính nào bỏ softmax. FlashAttention vẫn tính đúng công thức; nó chỉ không lưu cả bảng $L\times L$.
>D) Bản thông thường tạo ra bảng điểm $L\times L$ giống như mã tự viết, không thêm bảng thứ hai.
E: Bản tính thông thường vẫn tạo bảng điểm $L\times L$ cho mỗi head, nên bộ nhớ tăng theo bình phương độ dài như mã tự viết. Gọi SDPA chưa chắc là được dùng FlashAttention; muốn biết thì nhìn profiler.
S: P3.2

Q: Bạn bấm giờ 10 bước đầu của mô hình đã bọc `torch.compile`: trung bình 2 giây mỗi bước, trong khi bản eager mất 100 ms. Kết luận nào hợp lý?
A) `torch.compile` làm mỗi bước chậm hơn 20 lần
*B) Chưa so được, 10 bước ấy gồm cả biên dịch
C) Lợi ích của compile chỉ có khi batch lớn
D) GPU chưa nóng máy nên mọi số đều sai
>A) Lần chạy đầu tốn thời gian biên dịch, nên con số này không đại diện cho các bước sau. Phải khởi động vài bước rồi mới đo.
>C) Phép đo này chưa nói gì về batch. Nó lẫn thời gian biên dịch vào thời gian mỗi bước, nên chưa so được.
>D) Nhiệt độ GPU không giải thích được chênh lệch 20 lần. Thủ phạm là lần biên dịch ở những bước đầu.
E: Lần chạy đầu phải biên dịch, nên 10 bước đầu không đại diện cho các bước sau. Hãy khởi động vài bước bằng đúng các shape sẽ đo, rồi báo riêng thời gian biên dịch và thời gian mỗi bước khi đã ổn định.
S: P3.3
[[/]]
