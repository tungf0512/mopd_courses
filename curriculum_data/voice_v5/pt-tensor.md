@lesson pt-tensor | P1 | PyTorch 1 — Tensor, dtype, device và tư duy hiệu năng GPU
@sig meaning.p.h3.cards2.anim.conceptlab.h3.p.h3.ul.h3.mathdeep.viz.gpulab.summary.reflist.h3.p.p.p.p.p.h3.p.p.quiz
@title
PyTorch 1: tensor, và vì sao có đoạn mã chạy nhanh hơn hẳn trên GPU
@short
Tensor và GPU
@lede
Nhân hai ma trận khổng lồ thì GPU làm nhanh như chớp, còn cộng hai mảng thì nó phần lớn ngồi chờ. Bài này dạy bạn làm việc với tensor, và cách đoán trước đoạn mã nào sẽ nhanh, đoạn nào sẽ chậm.
@studio
- Một bạn trừ dự đoán có shape `(3,)` cho nhãn có shape `(3,1)` và không thấy lỗi nào. Hãy giải thích chuyện gì đã xảy ra, và chỉ cho bạn ấy cách phát hiện.
- Từ định nghĩa arithmetic intensity, tự suy vì sao nhân hai ma trận $n\times n$ bị chặn bởi sức tính còn cộng hai mảng bị chặn bởi bộ nhớ. Mô hình roofline bỏ qua những chi phí nào?
- Chọn một phép tính bạn hay dùng trên GPU. Đoán xem nó bị chặn bởi sức tính hay bởi bộ nhớ, dự đoán tốc độ, rồi nghĩ ra phép đo có thể chứng tỏ bạn đoán sai.
@body

[[0 meaning]]
.why Mọi thứ trong PyTorch đều là tensor: dữ liệu, tham số, gradient. Hiểu ba thuộc tính của tensor giúp bạn tự gỡ phần lớn lỗi thường gặp. Hiểu thêm mô hình roofline, bạn đoán được một đoạn mã nhanh hay chậm trước khi chạy, và các bài tối ưu phía sau sẽ dễ theo hơn nhiều.
.learn
- Dùng thành thạo shape, dtype, device, broadcasting, view và copy.
- Đo thời gian chạy trên GPU cho đúng.
- Dùng arithmetic intensity để biết một phép tính bị chặn bởi sức tính hay bởi bộ nhớ.
.pre G0 về sức tính và băng thông của GPU; BP2 về broadcast nhìn từ phía gradient.
.next P2 ghép tensor thành vòng huấn luyện; P3 dùng roofline để chọn cách tăng tốc; S2 giải thích vì sao đọc prompt và sinh token nghẽn ở hai chỗ khác nhau; S3 mổ xẻ các kiểu số.
[[/]]

**Tensor** là một mảng số nhiều chiều. Một con số là tensor 0 chiều, vector là 1 chiều, ma trận là 2 chiều, còn một batch ảnh là 4 chiều: số ảnh, kênh màu, chiều cao, chiều rộng. Ở các bài BP và NM, bạn đã dùng nó trên giấy và chỉ cần để ý shape. Trên máy thật, mỗi khi gặp một tensor, hãy hỏi nó ba câu: hình dạng ra sao (**shape**), mỗi số lưu bằng kiểu gì (**dtype**), và nó đang nằm ở đâu (**device**). Phần lớn lỗi của người mới nằm ở một trong ba câu này.

## P1.1 | dtype: mỗi con số được cấp mấy byte?

Số càng nhiều byte thì càng chính xác, nhưng cũng càng tốn chỗ và mất thời gian di chuyển. Một mô hình có hàng tỉ con số, nên bớt được 2 byte mỗi số là chuyện lớn. Bốn kiểu dưới đây là những lựa chọn bạn sẽ gặp nhiều nhất.

[[3 cards2]]
.cards
- float32 :: 4 byte, là kiểu mặc định và chính xác nhất trong bốn kiểu ở đây. Dùng cho bản gốc của tham số và những phép cộng dồn dễ mất chính xác.
- bfloat16 :: 2 byte, có khoảng giá trị ngang float32 nhưng các nấc số thưa hơn (bài S3). Đây là lựa chọn chuẩn khi huấn luyện trên GPU hiện đại.
- float16 :: 2 byte, các nấc số mịn hơn bf16 nhưng khoảng giá trị hẹp nên dễ tràn. Khi huấn luyện phải kèm loss scaling.
- float8 (e4m3 / e5m2) :: 1 byte. Chủ yếu được dùng qua các thư viện chuyên cho nhân ma trận tốc độ cao.
[[/]]

[[4 anim]]
% scene=broadcast id=anim-pt-tensor-1
.lens Ba dự đoán trừ ba nhãn mà ra chín con số. Đổi shape của nhãn để thấy vì sao lỗi shape đáng sợ nhất là lỗi không báo gì.
[[/]]

[[5 conceptlab]]
% model=reduction id=pt-tensor-lab-1
.lens Giữ loss trung bình của từng chuỗi, chỉ đổi số token được tính. Lấy trung bình theo token và lấy trung bình của các trung bình chuỗi: khi nào hai cách cho hai con số khác nhau?
[[/]]

## P1.2 | device: hai tensor phải ở cùng một chỗ

Một ngày nào đó bạn sẽ gặp dòng lỗi "Expected all tensors to be on the same device". Gần như ai mới học cũng gặp. Tensor mới tạo mặc định nằm trên CPU, còn mô hình thì bạn đã chuyển sang GPU, và một phép tính chỉ chạy được khi **mọi tensor tham gia nằm cùng một chỗ**. Cách sửa là `x.to("cuda")`, lệnh chép tensor sang GPU.

Đừng vì vậy mà chép qua chép lại khắp nơi. Đường truyền giữa CPU và GPU chậm hơn nhiều so với bộ nhớ ngay trên GPU. Thói quen tốt là đưa dữ liệu lên GPU một lần, giữ ở đó, và tránh chép qua lại trong vòng lặp.

## P1.3 | Broadcasting, view và copy: ba chỗ dễ sinh lỗi âm thầm

PyTorch cố giúp bạn viết mã ngắn và chạy nhanh, nên nhiều khi nó tự làm vài việc mà không nói ra. Những việc này rất tiện, miễn là bạn biết chúng đang diễn ra.

- **Broadcasting.** Cộng tensor `(3,4)` với tensor `(4,)`, PyTorch tự coi tensor nhỏ như được lặp lại theo chiều còn thiếu. Quy tắc là so shape từ *phải* sang *trái*: hai chiều khớp nhau nếu chúng bằng nhau, hoặc một trong hai bằng 1. BP2.8 đã cho thấy mặt trái của nó: dự đoán đúng hoàn toàn mà loss vẫn bằng $0{,}5$.
- **View.** Các phép `view`, `transpose` và cắt lát thường chỉ đổi cách đọc dữ liệu, không chép gì cả. Vì dùng chung vùng nhớ, sửa view là sửa luôn tensor gốc.
- **Contiguous.** Sau `transpose`, các phần tử không còn nằm liên tiếp trong bộ nhớ theo thứ tự đọc mới. Một số phép như `view` cần sự liên tiếp đó, nên bạn phải gọi `.contiguous()` trước hoặc dùng `reshape`.
- **Phép sửa tại chỗ.** Các hàm có dấu gạch dưới ở cuối như `add_`, `copy_` sửa thẳng vào tensor. Chúng tiết kiệm bộ nhớ, nhưng có thể ghi đè giá trị mà bước tính gradient còn cần, lỗi bạn đã gặp ở BP3.6.

## P1.4 | GPU đang tính hay đang chờ?

Shape đã đúng, dữ liệu đã nằm trên GPU, giờ tới chuyện nhanh chậm. Mua GPU mạnh gấp đôi, mã của bạn chưa chắc nhanh gấp đôi, vì còn tùy nó đang bận tính hay đang chờ dữ liệu từ bộ nhớ. Để biết, ta đếm xem mỗi byte lấy về được dùng cho bao nhiêu phép tính.

[[11 mathdeep]]
% công thức (giữ nguyên): I=\frac{\text{FLOP}}{\text{byte đọc/ghi}},\qquad \text{hiệu năng đạt được}\le\min(\text{đỉnh compute},I\times\text{băng thông})
.name Arithmetic intensity và mô hình roofline
.read
- I :: Arithmetic intensity: cứ mỗi byte lấy từ bộ nhớ, ta làm được bao nhiêu phép tính với nó.
- \text{đỉnh compute} :: Số phép tính mỗi giây tối đa của GPU ở một độ chính xác cho trước.
- I\times\text{băng thông} :: Số phép tính mỗi giây tối đa nếu chỉ bị giới hạn bởi tốc độ lấy dữ liệu ra khỏi bộ nhớ.
.whole Giống một căn bếp: món ra nhanh cỡ nào do khâu chậm hơn quyết định, đầu bếp nấu hay phụ bếp mang nguyên liệu. Tốc độ của một phép tính bị chặn bởi con số nhỏ hơn trong hai con số trên.
.intuition Nhân hai ma trận $n\times n$ tốn $2n^3$ phép tính nhưng chỉ đọc và ghi cỡ $3n^2$ số. Mỗi số được dùng lại rất nhiều lần, nên phép này bị chặn bởi sức tính (**compute-bound**). Cộng hai mảng thì mỗi số chỉ dùng đúng một lần, GPU chủ yếu ngồi chờ dữ liệu, nên bị chặn bởi bộ nhớ (**memory-bound**).
.origin Mô hình roofline của Williams, Waterman và Patterson (2009). Tên gọi đến từ hình vẽ: một mái dốc do băng thông, nối vào một mái bằng do sức tính.
[[/]]

:::slow Cùng đọc hai ma trận, sao nhân và cộng lại khác nhau đến thế?
Lấy hai ma trận $1000\times1000$ kiểu FP32. Nhân hay cộng đều đọc hai ma trận và ghi một, tổng cộng $3$ triệu số, tức $12$ triệu byte. Phép cộng làm $1$ triệu phép tính. Phép nhân làm $2$ tỉ, vì mỗi ô kết quả là tổng của $1000$ tích. Chia ra, mỗi byte nuôi được $1/12$ phép tính khi cộng và khoảng $167$ phép tính khi nhân, nếu mỗi số chỉ phải lấy về một lần. Dữ liệu tới chậm như nhau, nhưng phép nhân có đủ việc để làm trong lúc chờ.
:::

[[12 viz]]
% id=roofline
[[/]]

:::far Đọc prompt và sinh chữ nằm ở hai phía mái nhà
Cùng một LLM có thể đổi phía tùy việc nó đang làm. Khi đọc prompt, mỗi trọng số lấy về được dùng cho mọi token của prompt cùng lúc, nên thường chạm trần sức tính. Khi sinh từng token với batch nhỏ, mỗi trọng số lấy về chỉ phục vụ một token, nên thường chạm trần băng thông. S2 sẽ dùng nhận xét này để giải thích vì sao gộp nhiều câu vào một batch lại giúp sinh chữ hiệu quả hơn: nó tăng số phép tính trên mỗi byte.
:::

[[13 gpulab]]
.goal Chạy lại từng ý trong bài, rồi tự đo để thấy nhân ma trận bị chặn bởi sức tính còn phép cộng bị chặn bởi bộ nhớ.
.expect Thời gian đo không đồng bộ nhỏ hơn rất nhiều lần so với khi có đồng bộ. Nhân ma trận ở bf16 đạt hàng trăm tới hàng nghìn TFLOPS, phép cộng đạt vài TB/s. Sai số khi lưu bằng fp8 vào khoảng vài phần trăm giá trị.
.map
- P1.1–P1.2 · dtype & device :: Dòng đầu in shape, dtype và device của tensor gốc cùng bản sao trên GPU. Mỗi khi gặp lỗi, hãy in ba thứ này trước tiên.
- P1.3 · Broadcasting :: `(3,4)` cộng `(4,)` cho `(3,4)`. `(3,1)` nhân `(4,)` cũng cho `(3,4)`, vì chiều bằng 1 được lặp lại. Hãy đổi `row` thành 3 phần tử để xem lỗi khi hai chiều không khớp.
- P1.3 · View :: Sửa `v` thì `xg[0,0]` cũng đổi thành $-1$, vì view và tensor gốc dùng chung vùng nhớ.
- P1.4 · Đo thời gian :: Khi không đồng bộ, con số nhỏ đến vô lý vì đó chỉ là thời gian CPU xếp lệnh vào hàng đợi. Có đồng bộ mới là thời gian GPU làm việc.
- P1.4 · Roofline :: Nhân ma trận có intensity hàng nghìn FLOP/byte và đạt rất nhiều TFLOPS. Phép cộng ở bf16 chỉ có khoảng $0{,}17$, nên con số đáng xem là TB/s, gần với băng thông bộ nhớ, còn TFLOPS thì rất thấp.
[[/]]

[[14 summary]]
.items
- Tensor nào cũng có shape, dtype và device. Mọi tensor trong một phép tính phải nằm cùng device.
- Broadcasting so shape từ phải sang trái. View dùng chung bộ nhớ với tensor gốc.
- GPU chạy bất đồng bộ, nên phải gọi synchronize trước khi đọc đồng hồ.
- Tốc độ bị chặn bởi $\min(\text{đỉnh compute},\,I\times\text{băng thông})$. Nhân ma trận lớn thì chạm trần sức tính, phép từng phần tử thì chạm trần bộ nhớ.
[[/]]

[[15 reflist]]
[[/]]

## P1.5 | Shape đúng chưa chắc nghĩa đã đúng

Quy tắc ở P1.3 cho bạn biết kết quả có shape nào. Nó không biết bạn *định* tính gì. Giả sử `x` có shape $(B,T,d)$, tức $B$ câu, mỗi câu $T$ token, mỗi token một vector $d$ số. `W` có shape $(d,h)$. Viết `x @ W` thì được $(B,T,h)$: cùng một phép biến đổi tuyến tính áp lên từng token. Viết nhầm thành `x * W` thì PyTorch chuyển sang nhân từng phần tử kèm broadcasting. May thì báo lỗi, không may thì cho ra một thứ hoàn toàn khác. Có lỗi còn khó thấy hơn: cộng tensor $(B,1,d)$ vào `x` là dùng chung một vector cho mọi token trong câu, còn cộng $(1,T,d)$ là dùng chung cho mọi câu trong batch. Hai phép cho kết quả cùng shape mà ý nghĩa khác hẳn.

View cũng có một lớp nghĩa nằm dưới shape: cách tensor nằm trong bộ nhớ. Một tensor $2\times3$ được lưu thành 6 số liên tiếp với stride $(3,1)$: xuống một hàng là nhảy ba ô, sang một cột là nhảy một ô. Sau `transpose`, shape thành $3\times2$ và stride thành $(1,3)$. Không số nào bị dời chỗ, chỉ có cách bước đi thay đổi. Vì vậy `view` chỉ làm được khi cách sắp xếp hiện có hợp với shape đích, còn `reshape` sẽ trả về view nếu được, nếu không thì chép. Khi cần chắc chắn có bản sao độc lập, hãy dùng `clone`. Khi cần dữ liệu liền mạch cho một kernel chạy hiệu quả, dùng `contiguous`, và nhớ tính cả thời gian chép.

Còn roofline thì đáng thử với số, để khỏi nhầm đơn vị. Cộng hai mảng FP32: mỗi phần tử cần đọc hai số và ghi một số, tức 12 byte cho 1 phép cộng, nên intensity là $1/12$ FLOP/byte nếu không tận dụng được cache. (Con số $0{,}17$ trong lab là $1/6$, vì ở đó mỗi số bf16 chỉ chiếm 2 byte.) Nếu băng thông là $10^{12}$ byte/giây thì trần tốc độ là $10^{12}/12\approx8{,}33\times10^{10}$ FLOP/giây. Băng thông này là số tự đặt để tập đổi đơn vị, không phải thông số của B300. Khi áp dụng, hãy nói rõ bạn đang tính byte đi qua tầng bộ nhớ nào. Với mảng rất nhỏ, thứ chặn tốc độ có khi lại là chi phí khởi chạy kernel.

Đến lượt bạn. Tạo `x = torch.arange(6).reshape(2,3)`, lấy `y = x.t()`, rồi đoán xem sửa một phần tử của `y` sẽ làm `x` đổi ở đâu. Thử lại với `reshape` và `clone` để xem khi nào hai tensor còn dùng chung bộ nhớ. Khi đo tốc độ, hãy chạy khởi động vài lần, đồng bộ đúng luồng lệnh, lặp nhiều lần và giữ nguyên shape cùng dtype. Nếu bản "nhanh hơn" xử lý ít phần tử hơn hoặc dùng dtype khác, bạn đang so hai phép tính khác nhau.

Danh sách đầy đủ những phép trả về view có trong [tài liệu Tensor Views của PyTorch](https://docs.pytorch.org/docs/2.15/tensor_view.html).

## P1.6 | Viết shape ra giấy trước khi viết mã

Các lỗi trên có chung một cách phòng: viết shape ra trước. Khi tự viết một lớp tích chập, hãy ghi trước ba dòng: `x[N,C,H,W]`, `weight[O,C,Kh,Kw]` và `output[N,O,Oh,Ow]`. Làm vậy bạn thấy ngay chiều nào phải khớp với chiều nào, thay vì để broadcasting lặng lẽ cộng nhầm theo batch hay theo kênh. Còn một mẹo nhỏ mà rất được việc: khi thử nghiệm, cho mỗi trục một kích thước khác nhau. Nếu hai trục cùng bằng 8, bạn hoán đổi nhầm chúng mà chương trình vẫn chạy ngon lành.

Attention là nơi mẹo này đáng giá nhất. Tensor `[B,T,H,Dh]` phải đổi thành `[B,H,T,Dh]` trước khi nhân, để mỗi head tính riêng. Sau `transpose` đó, `view` có thể báo lỗi vì dữ liệu không còn liền mạch, và giờ bạn đã biết vì sao cần `contiguous` hoặc `reshape`. Mask cũng có hai trục khác nhau, một cho query và một cho key. Khi sinh token với cache, độ dài hai trục không còn bằng nhau, nên một mask vuông cố định sẽ không dùng được cho mọi bước. Bạn có thể đối chiếu điều này trong lab Transformer.

[[25 quiz]]
.qs
Q: Cộng một tensor shape `(3,1)` với một tensor shape `(4,)`. Kết quả có shape nào?
A) Không có, báo lỗi
*B) `(3,4)`
C) `(4,3)`
D) `(3,1)`
>A) Hai shape khác nhau chưa chắc là lỗi. Từ phải sang, 1 gặp 4 thì chiều 1 được lặp lại, và chiều 3 còn lại không vướng gì.
>C) Bạn có đủ hai con số nhưng xếp ngược. Shape `(4,)` canh theo bên phải, nên 4 là chiều cuối.
>D) Shape này chỉ giữ nguyên khi tensor kia có một phần tử. Ở đây nó có 4, nên chiều 1 phải giãn ra thành 4.
E: So từ phải sang trái: 1 gặp 4 nên được lặp thành 4, còn chiều 3 không có gì để so nên giữ nguyên. Chỉ báo lỗi khi hai chiều khác nhau mà không chiều nào bằng 1. Đây cũng là cách một phép trừ dự đoán với nhãn lặng lẽ sinh ra cả một bảng số.
S: P1.3

Q: Bạn đổi sang một GPU có sức tính gấp đôi nhưng băng thông bộ nhớ y như cũ. Với dữ liệu FP32 rất lớn nằm sẵn trên GPU, phép nào nhanh lên rõ nhất?
A) Cộng hai mảng cùng cỡ
*B) Nhân hai ma trận vuông
C) Chép một mảng sang chỗ khác
D) Cả ba nhanh lên như nhau
>A) Mỗi phép cộng cần chuyển 12 byte, nên GPU phần lớn ngồi chờ bộ nhớ. Tính nhanh gấp đôi cũng chỉ là chờ lâu hơn.
>C) Chép mảng hầu như không có phép tính nào để tăng tốc. Nó chạy nhanh hay chậm là do băng thông, thứ không đổi trong đề.
>D) Sức tính chỉ giúp phép nào đang bị nó chặn. Phép cộng và phép chép bị chặn bởi băng thông, mà băng thông vẫn như cũ.
E: Nhân ma trận dùng lại mỗi số rất nhiều lần nên bị chặn bởi sức tính, và nó hưởng trọn phần mạnh lên. Phép cộng đọc và ghi 12 byte chỉ để làm 1 phép tính, nên phần lớn thời gian là chờ bộ nhớ. Chép mảng thì gần như chỉ có đọc và ghi.
S: P1.4

Q: Bạn tạo `v = x.view(4, 3)` rồi gán `v[0,0] = -1`. Chuyện gì xảy ra với `x`?
A) `x` giữ nguyên, vì `v` là một tensor khác
*B) `x` đổi theo, vì hai bên chung vùng nhớ
C) `x` giữ nguyên, vì `v` tự tách ra khi bị sửa
D) Chương trình báo lỗi, vì view chỉ cho đọc
>A) `v` là một đối tượng khác trong Python, nhưng các con số bên dưới chỉ có một bản. `x` và `v` là hai cách đọc cùng bản đó.
>C) PyTorch không tự chép khi bạn ghi vào view. Muốn tách ra, bạn phải gọi `clone` trước khi sửa.
>D) View ghi được như tensor thường, nên chương trình chạy êm. Không có báo lỗi nào mới là điều khiến lỗi này khó tìm.
E: `v` là một đối tượng mới trong Python, nhưng nó chỉ là cách đọc khác của cùng vùng nhớ. PyTorch không tự tách ra khi bạn sửa. Muốn sửa mà không ảnh hưởng tới `x`, hãy dùng `clone` trước.
S: P1.3
[[/]]
