@lesson pt-train | P2 | PyTorch 2 — Autograd, nn.Module và vòng lặp huấn luyện
@sig meaning.h3.p.warn.anim.conceptlab.h3.p.h3.p.anim.h3.ol.p.analogy.viz.gpulab.summary.reflist.h3.p.p.p.p.p.p.h3.p.p.p.quiz
@title
PyTorch 2: năm dòng mã dạy được mọi mô hình
@short
Autograd và vòng huấn luyện
@lede
Từ một mạng đồ chơi tới mô hình hàng tỉ tham số, việc huấn luyện vẫn xoay quanh năm dòng mã giống nhau. Chép lại năm dòng ấy thì dễ. Biết mỗi dòng làm gì, và điều gì xảy ra khi thiếu nó, mới giúp bạn tự sửa được lỗi.
@studio
- Một bạn quên `opt.zero_grad()` và thấy loss nhảy lung tung. Hãy giải thích cho bạn ấy gradient đã đi đâu, và kể một trường hợp mà không xóa gradient lại là cố ý.
- Với $w=2$, $x=3$, $y=5$, tự tính dự đoán, loss, gradient và giá trị $w$ sau một bước SGD. Sau đó tính lại nếu bạn lỡ gọi backward hai lần.
- Hai micro-batch có số token hợp lệ khác nhau. Hãy viết cách chuẩn hóa loss để gradient giống hệt khi gộp chung một batch, rồi nghĩ ra một phép thử nhỏ để phát hiện nếu bạn làm sai.
@body

[[0 meaning]]
.why Năm dòng của vòng huấn luyện có mặt trong mọi dự án, từ MLP đồ chơi tới GRPO trên 8 GPU. Những lỗi hay gặp nhất quanh chúng lại không báo gì: gradient bị cộng dồn, quên đổi giữa train và eval, đo điểm mà vẫn dựng đồ thị. Hiểu được chúng, bạn đọc và sửa được hầu hết mã huấn luyện.
.learn
- Dùng autograd và hiểu vì sao gradient cộng dồn.
- Viết `nn.Module`, `Dataset` và `DataLoader`.
- Viết vòng huấn luyện chuẩn, đánh giá đúng cách và lưu checkpoint để chạy tiếp được.
.pre P1 về tensor; F5 về backprop; BP3 về cách PyTorch ghi đồ thị và cất gradient.
.next P3 làm vòng này chạy nhanh hơn, P4 đưa nó lên 8 GPU; N1 và N2 dùng nó để huấn luyện những mô hình đầu tiên.
[[/]]

## P2.1 | Autograd ghi lại đường đi để tính ngược

Ở F5 bạn đã tính đạo hàm bằng tay cho một mạng nhỏ. Với hàng triệu tham số thì không ai làm nổi, nên PyTorch làm hộ. BP3 đã mở cơ chế ấy ra xem kỹ; ở đây ta chỉ mang theo phần mà vòng huấn luyện cần. Khi bạn tính toán trên những tensor cần gradient, PyTorch lặng lẽ ghi lại từng phép tính thành một đồ thị. Lúc bạn gọi `loss.backward()`, nó đi ngược đồ thị ấy, áp quy tắc chuỗi ở mỗi phép tính.

Gradient đi qua mọi tensor trên đường, nhưng mặc định chỉ được cất lại ở các *lá*: những tensor do bạn tạo ra với `requires_grad=True`, chẳng hạn tham số của mô hình. Tham số nhận kết quả vào trường `.grad`. Các tensor trung gian vẫn nằm trên đường truyền, chỉ là không giữ lại `.grad`. Nếu bạn muốn nhận gradient trả về trực tiếp mà không ghi vào `.grad`, có hàm `torch.autograd.grad`.

:::warn Bẫy kinh điển: gradient cộng dồn
Mỗi lần gọi `backward`, PyTorch *cộng thêm* vào `.grad` chứ không ghi đè. Vì vậy bạn phải xóa gradient cũ trước khi bắt đầu tính cho bước cập nhật mới. Quên xóa thì gradient của các batch trước lẫn vào batch này, mà chương trình không hề báo lỗi.

Có lúc cộng dồn lại là điều ta muốn. Khi bộ nhớ không đủ cho batch lớn, ta chia nó thành nhiều micro-batch, cộng gradient của chúng rồi mới cập nhật một lần. Trong lúc đó thì đừng xóa giữa chừng. Muốn kết quả giống batch lớn, bạn còn phải chia đúng mẫu số, như ta sẽ tính ở mục P2.5. Một chi tiết nhỏ nữa: `.grad` bằng `None` khác với `.grad` toàn số 0, vì optimizer bỏ qua hẳn tham số có `None`.
:::

[[4 anim]]
% scene=backprop id=anim-pt-train-1
.lens Theo dõi các con số đi tới, rồi gradient đi về. Trước khi bấm tiếp, thử tự tính gradient tới $w$ khi $x=2$, $w=3$ và nhãn là 5.
[[/]]

[[5 conceptlab]]
% model=backprop id=pt-train-lab-1
.lens Giữ nguyên phép tính xuôi, chỉ đổi giữa bình thường, đóng băng và `detach`. Đầu ra không đổi, vậy đường nào còn truyền được gradient về đầu vào?
[[/]]

## P2.2 | nn.Module: gói phép tính và tham số vào một chỗ

Gradient đã nằm trong `.grad` của từng tham số. Để dùng được, optimizer phải biết hết các tham số ấy, mà một mạng thật có hàng chục lớp. Bạn không muốn tự tay ghi danh sách đó. `nn.Module` lo việc này: bạn khai báo các lớp trong `__init__`, viết phép tính trong `forward`, còn nó tự gom mọi tham số vào `model.parameters()` và chuyển tất cả sang GPU bằng một lệnh `.to("cuda")`.

Module còn có hai chế độ, `train()` và `eval()`. Chúng quan trọng với những lớp hoạt động khác nhau giữa lúc học và lúc dùng. Dropout là ví dụ dễ thấy: nó tắt ngẫu nhiên một số nơ-ron khi huấn luyện, và để yên tất cả khi đánh giá. BatchNorm ở NM1 là ví dụ thứ hai, vì lúc học nó dùng thống kê của batch, lúc dùng thì lấy số đã tích lũy.

## P2.3 | Dataset và DataLoader: đưa dữ liệu vào đều đặn

Có mô hình rồi, giờ cần thứ để cho nó học. PyTorch tách việc này làm hai. `Dataset` trả lời một câu duy nhất: "mẫu thứ $i$ là gì?". `DataLoader` lo phần còn lại: gom mẫu thành batch, xáo lại thứ tự mỗi epoch (`shuffle=True`), và có thể đọc bằng nhiều tiến trình song song (`num_workers`) để GPU khỏi phải chờ. Thêm `pin_memory=True` thì việc chép từ CPU lên GPU nhanh hơn.

[[10 anim]]
% scene=descent id=anim-pt-train-2
.lens Mỗi lần gọi `step`, quả bóng đi một bước xuống dốc. Đổi độ dài bước và tìm lúc nó bắt đầu bật ra xa đáy.
[[/]]

## P2.4 | Năm dòng, theo đúng thứ tự

Đủ các mảnh rồi, ta ghép chúng lại. Với mỗi batch, vòng huấn luyện làm đúng năm việc sau:

1. **Forward:** `logits = model(x)`. Mô hình đưa ra dự đoán.
2. **Loss:** `loss = loss_fn(logits, y)`. Đo xem dự đoán sai bao nhiêu (bài F2).
3. **Xóa gradient cũ:** `opt.zero_grad()`. Dọn chỗ cho lần tính mới.
4. **Backward:** `loss.backward()`. Tính gradient cho từng tham số.
5. **Cập nhật:** `opt.step()`. Optimizer sửa tham số theo gradient (bài F4).

Khi đánh giá, bạn chỉ cần dòng đầu, và cần hai công tắc khác nhau. `model.eval()` đổi hành vi của các lớp như Dropout. `torch.no_grad()` bảo PyTorch đừng ghi đồ thị, nhờ vậy nhẹ và nhanh hơn. Bật cái này không tự bật cái kia.

Khi lưu mô hình, `model.state_dict()` chứa các tham số cùng những con số khác mà mô hình cần nhớ, chẳng hạn buffer của BatchNorm. Chừng đó đủ để đem mô hình đi dùng. Muốn dừng rồi *huấn luyện tiếp* như chưa hề gián đoạn thì phải lưu thêm trạng thái của optimizer (hai trung bình trượt của Adam ở F4 nằm trong đó), của lịch learning rate, của bộ scaler nếu có, vị trí trong dữ liệu và trạng thái bộ sinh số ngẫu nhiên.

:::analogy Học đánh cầu lông
Forward là vung vợt. Loss là xem cầu rơi lệch bao xa. Backward là nhận ra cổ tay, khuỷu tay, bả vai mỗi chỗ góp bao nhiêu vào cú lệch đó. Step là chỉnh mỗi chỗ một chút. Còn `zero_grad` là gác lại lời nhận xét của những cú đánh trước. Không gác lại, bạn sẽ sửa thêm lần nữa những lỗi vừa sửa xong.
:::

:::far Năm dòng này theo bạn tới cuối khóa
Các chương sau phần lớn chỉ thay hai chỗ: dữ liệu `x` từ đâu ra và dòng 2 viết loss gì. SFT ở B4 lấy câu trả lời có sẵn và dùng cross-entropy. GRPO ở chương 2 để chính mô hình sinh câu trả lời, rồi nhân log-xác suất với điểm so theo nhóm. On-policy distillation ở chương 3 cũng để mô hình tự viết, nhưng lấy lời chấm của teacher trên từng token. Ba dòng còn lại vẫn y nguyên. Gặp thuật toán mới, hãy hỏi nó thay chỗ nào.
:::

[[15 viz]]
% id=optim
[[/]]

[[16 gpulab]]
.goal Tự kiểm chứng autograd và nhìn tận mắt gradient cộng dồn. Sau đó huấn luyện một MLP phân loại dữ liệu xoắn ốc 3 lớp, lưu lại rồi nạp lên kiểm tra.
.expect Bạn sẽ thấy "autograd: 14.0 | tinh tay: 14.0", rồi tới 28.0. Độ chính xác kiểm định tăng lên khoảng $0{,}95$–$0{,}99$ sau 30 epoch, và dòng cuối in True. Mô hình nhỏ nên chạy trên CPU cũng được.
.map
- P2.1 · Autograd :: Hai con số đầu so gradient của PyTorch với đạo hàm bạn tính tay, cùng bằng 14. Gọi backward lần thứ hai thì ra 28: gradient mới đã cộng vào gradient cũ.
- P2.3 · Dataset/DataLoader :: `TensorDataset` gói dữ liệu, `DataLoader` chia thành batch 256 và xáo mỗi epoch. Dữ liệu kiểm định được đưa lên GPU đúng một lần, theo thói quen tốt ở P1.2.
- P2.2 · nn.Module :: Lớp `MLP` có hai tầng ẩn 128 nơ-ron với ReLU và một lớp Dropout. Lớp Dropout chỉ hoạt động ở chế độ `train()`.
- P2.4 · Năm dòng :: Các dòng trong mã được đánh số 1–5 đúng như trong bài. Phần đánh giá dùng cả `eval()` lẫn `no_grad()`.
- P2.4 · Lưu mô hình :: Lab lưu cả mô hình lẫn trạng thái optimizer, tức các moment của AdamW, để có thể huấn luyện tiếp. Dòng cuối kiểm tra rằng mô hình nạp lại cho cùng kết quả.
[[/]]

[[17 summary]]
.items
- `backward` đi ngược đồ thị và cộng gradient vào `.grad` của các tham số. Optimizer đọc `.grad` ấy để cập nhật.
- `train`/`eval` đổi hành vi của một số lớp. `no_grad` tắt việc ghi đồ thị. Khi đánh giá thường cần cả hai.
- Xóa gradient ở đầu mỗi bước cập nhật, và chỉ cộng dồn khi bạn cố ý. Muốn huấn luyện tiếp từ checkpoint thì phải lưu cả optimizer và các trạng thái liên quan.
[[/]]

[[18 reflist]]
[[/]]

## P2.5 | Đi hết một bước học bằng tay

Năm dòng chỉ có tác dụng khi ba thứ nối được với nhau: tham số mà optimizer đang giữ, loss tính ra từ chính mô hình đó, và gradient chảy về đúng các tham số ấy. Đây là ba câu hỏi của BP3 (có đường đi không, có được lưu không, optimizer có dùng không), nay đặt vào một vòng lặp thật. Đứt ở đâu thì mô hình đứng yên ở đó. Tạo optimizer xong lại thay bằng một mô hình mới thì optimizer có thể vẫn đang sửa các tensor cũ. Gọi `item()` hay `detach()` trước khi tính loss thì đồ thị bị cắt. Muốn biết chắc, hãy so vài tham số trước và sau `step`, xem `.grad` là `None` hay là số 0, rồi thử cho mô hình học thuộc một batch nhỏ trước khi chạy cả tập dữ liệu.

Giờ ta đi một bước với một tham số duy nhất. Cho $w=2$, $x=3$, nhãn $y=5$. Dự đoán là $wx=6$, loss là $(wx-y)^2=1$. Đạo hàm theo $w$ là $2(wx-y)x=2\times1\times3=6$. Với learning rate $0{,}01$, SGD cập nhật $w=2-0{,}01\times6=1{,}94$. Tính lại: dự đoán mới là $5{,}82$ và loss còn $0{,}6724$. Vậy là đã đỡ sai hơn một chút. Nếu lỡ tính xuôi rồi gọi backward hai lần mà không xóa, gradient sẽ là 12 và bước nhảy dài gấp đôi.

Khi cố ý cộng dồn, mẫu số là chỗ hay sai. Giả sử bạn chia một batch thành hai micro-batch *cùng số mẫu*, mỗi loss đã là trung bình của micro-batch đó. Chia mỗi loss cho 2 trước khi backward, rồi `step` một lần, bạn được đúng gradient của batch gộp. Nhưng nếu hai micro-batch có số token hợp lệ khác nhau, chia đều cho 2 sẽ cho mỗi token ở phần ngắn một trọng số quá lớn. Trong ví dụ của OP3, phần đầu có $1$ token với gradient $2$, phần sau có $3$ token với gradient trung bình $6$: chia đều ra $4$, còn trung bình đúng trên bốn token là $5$. Cách đúng là cộng tổng loss của mọi token rồi chia cho tổng số token.

Dropout và BatchNorm cũng khiến kết quả không trùng khít với batch lớn, vì chúng làm phép tính xuôi khác đi.

Hai công tắc khi đánh giá ở P2.4 cũng đáng thử riêng từng cái. Bật `no_grad` mà quên `eval` thì Dropout vẫn tắt nơ-ron ngẫu nhiên, và điểm của bạn mỗi lần đo một khác. Ngược lại, có lúc bạn bật `eval` mà vẫn cần gradient để phân tích mô hình, và điều đó hoàn toàn hợp lệ. Lỗi hay bị quên nhất là đánh giá xong không gọi lại `train()`, thế là từ đó về sau mô hình học mà không có Dropout.

Bài tập cho bạn: lấy một mô hình không có Dropout hay BatchNorm, so gradient của một batch bốn mẫu với hai micro-batch hai mẫu đã chia loss cho 2. Hai kết quả phải khớp. Sau đó cho hai micro-batch độ dài khác nhau và chỉ tính loss trên một số token. Hãy viết mẫu số đúng ra giấy trước khi chạy. Và nếu sau này bạn thấy loss trên tập huấn luyện giảm mà tập kiểm định không khá lên, đừng vội sửa autograd. Vòng huấn luyện có thể vẫn đúng, còn vấn đề nằm ở dữ liệu hoặc ở khả năng tổng quát hóa của mô hình.

Hướng dẫn chính thức về phần này là [bài về autograd của PyTorch](https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html).

## P2.6 | Trước khi chạy lớn, hãy thử học thuộc một batch

Kiểm tra từng mối nối như trên thì chắc, nhưng chậm. Khi mô hình không học mà có quá nhiều nghi phạm, hãy đi đường tắt: làm bài toán nhỏ tới mức mô hình buộc phải giải được. Chỉ cần một batch cố định, một mô hình nhỏ trên CPU và một optimizer. Ghi loss ban đầu, xóa gradient, gọi backward, kiểm tra gradient là số hữu hạn, rồi `step`. Lặp lại vài trăm lần thì mô hình phải học thuộc được batch đó. Nếu loss không giảm, hãy xem lại nhãn, cách chuẩn hóa, learning rate và danh sách tham số trong optimizer, đừng vội thêm lớp. Phép thử này chỉ cho biết tín hiệu có truyền được hay không, chưa nói gì về khả năng tổng quát hóa.

Checkpoint cũng cần một phép thử tương tự: lưu, nạp lại với cùng cấu hình, bật `eval`, rồi so logits trên cùng những token ID. Hãy so với một sai số cho phép nhỏ. Cùng seed vẫn có thể cho kết quả lệch nhau ở vài bit cuối khi chạy trên CPU, MPS hay CUDA, nên hãy ghi rõ bạn đo trên thiết bị nào. Mã có nhánh chạy được trên CPU cũng không có nghĩa là phần nặng đã được đo trên GPU.

Khi một mối nối bị đứt, có ba bài để quay lại. [BP3](lesson:bp-autograd) cho chuyện gradient: nút lá, đóng băng, `retain_graph` và `create_graph`. [OP3](lesson:opt-training-step) cho chuyện mẫu số, cách AMP và DDP lấy trung bình, và nhịp của lịch learning rate. [NM1](lesson:nm-statistics) cho những buffer tự thay đổi trong lúc huấn luyện, như thống kê của BatchNorm.

[[30 quiz]]
.qs
Q: Bạn quên `opt.zero_grad()` trong suốt epoch đầu tiên. Tới batch thứ 10, `opt.step()` đọc được gì trong `.grad`?
A) Riêng gradient của batch thứ 10
*B) Tổng gradient của cả 10 batch
C) Trung bình gradient của 10 batch
D) Riêng gradient của batch đầu tiên
>A) Để có riêng batch thứ 10 thì phải xóa `.grad` ngay trước đó. `backward` không tự ghi đè số cũ.
>C) `backward` chỉ cộng, không ai chia cho 10 cả. Muốn có trung bình, bạn phải tự chia loss của mỗi batch.
>D) Gradient của batch đầu vẫn nằm trong đó, nhưng chín lần `backward` sau đã cộng thêm vào. Không lần nào bị bỏ qua.
E: Mỗi lần gọi, `backward` cộng thêm vào `.grad` chứ không ghi đè, nên gradient cũ lẫn vào batch mới mà không có báo lỗi nào. PyTorch cũng không tự chia trung bình. Khi cố ý cộng dồn nhiều micro-batch, chính bạn phải chia loss cho đúng mẫu số.
S: P2.1

Q: Mô hình có Dropout đang ở chế độ `train()`. Khi đánh giá, bạn bật `torch.no_grad()` nhưng quên gọi `model.eval()`. Chuyện gì xảy ra?
A) Dropout cũng ngừng theo, vì không còn gradient nào để tính
*B) Dropout vẫn tắt nơ-ron, nên điểm mỗi lần đo một khác
C) PyTorch vẫn ghi đồ thị, nên bộ nhớ tăng dần theo từng batch
D) Tham số vẫn bị sửa một chút sau mỗi lần chạy forward
>A) `no_grad` chỉ tắt việc ghi đồ thị. Dropout làm việc ngay trong lượt tính xuôi, nên nó không cần gradient để hoạt động.
>C) Đây là chuyện xảy ra khi quên `no_grad`. Trong câu này `no_grad` đã bật, thứ bị quên là `eval`.
>D) Tham số chỉ đổi khi gọi `opt.step()`. Chạy forward thì không sửa gì, dù đang ở chế độ nào.
E: `no_grad` chỉ bảo PyTorch đừng ghi đồ thị, nhờ vậy nhẹ và nhanh hơn. Việc Dropout có chạy hay không do `train()` và `eval()` quyết định. Đây là hai công tắc riêng, bật cái này không tự bật cái kia.
S: P2.5

Q: Bạn gọi `model.eval()`, không dùng `no_grad`, rồi chạy forward và `loss.backward()`. Các tham số đều có `requires_grad=True`. Kết quả là gì?
A) Báo lỗi, vì `eval()` đã tắt việc ghi đồ thị
*B) Gradient vẫn được tính và cộng vào `.grad`
C) Gradient bằng 0, vì `eval()` đóng băng tham số
D) Gradient chỉ được tính cho lớp cuối của mạng
>A) Bạn gán việc của `no_grad` cho `eval()`. Đồ thị vẫn được ghi như thường, nên `backward` chạy bình thường.
>C) Đóng băng là đặt `requires_grad=False`, mà đề nói mọi tham số vẫn để `True`. `eval()` không đụng tới cờ này.
>D) Gradient đi ngược theo đồ thị về mọi tham số trên đường. `eval()` không cắt đồ thị ở lớp nào cả.
E: `eval()` chỉ đổi hành vi của những lớp như Dropout và BatchNorm. Nó không đụng tới đồ thị hay tham số. Muốn PyTorch thôi ghi đồ thị thì phải bật `no_grad`, còn đôi khi bạn cố ý bật `eval` mà vẫn lấy gradient để phân tích mô hình.
S: P2.5
[[/]]
