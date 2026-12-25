@lesson sft-adapters | SF4 | SFT với LoRA/QLoRA: Gradient Paths, Rank, Memory, Merge & Đánh giá
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.code.summary.reflist.p.p.p.quiz
@title
LoRA và QLoRA nhìn từ bên trong
@short
LoRA, QLoRA và cách đánh giá
@lede
Bạn đóng băng 99% mô hình và chỉ học 1% còn lại. Vậy bộ nhớ có giảm 99% không? Kỹ năng cũ có chắc chắn còn nguyên không? Cả hai câu đều có câu trả lời ngắn là "không", và lý do thì đáng để lần theo từng bước.
@studio
- Có người bảo: "Mình dùng LoRA rồi, khỏi phải chọn mục tiêu huấn luyện nữa." Giải thích cho bạn ấy vì sao chọn dữ liệu, loss và chọn tham số nào được học là hai quyết định tách rời.
- Từ $h=W_0x+sBAx$, tự suy gradient theo $B$ và $A$, thay số vào ví dụ một chiều trong bài, rồi chỉ ra adapter nào đứng yên ở bước đầu và vì sao bước sau nó bắt đầu học.
- Bạn được giao so LoRA với huấn luyện toàn bộ cho một nhiệm vụ mới. Viết kế hoạch: giữ những gì bằng nhau, đo kỹ năng mới và kỹ năng cũ bằng gì, và lưu những gì kèm checkpoint để người khác dùng lại được.
@body

[[0 meaning]]
.why LoRA thường được chọn theo thói quen: thấy ai cũng dùng thì dùng. Bài này mở công thức ra xem gradient chảy thế nào, bộ nhớ nằm ở đâu, gộp adapter khi nào thì đúng, để bạn chọn nó vì có lý do.
.learn
- Suy gradient theo $A$ và $B$, và giải thích vì sao chỉ một thừa số bắt đầu bằng 0.
- Phân biệt hạng, độ lớn và cách tách thừa số của cùng một cập nhật.
- Chỉ ra phần bộ nhớ LoRA tiết kiệm được và phần vẫn phải trả, kể cả với QLoRA.
- Nói được khi nào gộp adapter vào trọng số gốc là đúng, và cách so chất lượng, kỹ năng cũ, chi phí.
.pre B1 và B4 về hạng thấp và LoRA, SF1–SF3 về mục tiêu SFT, TF1 về trọng số dùng chung, S1 về cách tính bộ nhớ.
.next MT1 cho lúc vài nghìn ví dụ không đủ, MT3 so LoRA với các cách khác để giữ kỹ năng cũ. FW3 có ví dụ SFT trong mã nguồn, DP3 dùng mẹo tắt adapter để có ngay mô hình tham chiếu cho DPO.
[[/]]

## SF4.1 | Hai quyết định tách rời

Khi nói "tôi fine-tune bằng LoRA", bạn đang nói hai điều cùng lúc. Điều thứ nhất là mô hình học *từ cái gì*: dữ liệu nào, chấm token nào, ba bài SF trước đã lo phần này. Điều thứ hai là *sửa phần nào* của mô hình. Huấn luyện toàn bộ cho sửa mọi tham số. LoRA chỉ cho sửa theo một khuôn hẹp. Bạn có thể ghép bất kỳ mục tiêu nào với bất kỳ cách sửa nào. [B4](lesson:b-sft) đã giới thiệu công thức và cảnh báo rằng hạng thấp vẫn có thể là một thay đổi rất lớn.

Nhắc lại công thức với kích thước rõ ràng. Lớp gốc nhận $x$ có $k$ số và cho ra $d$ số, nên $W_0$ có kích thước $d\times k$. LoRA thêm một nhánh phụ:

$$h=W_0x+sBAx$$

trong đó $A$ là $r\times k$, $B$ là $d\times r$, và $s=\alpha/r$ theo cách đặt của bài báo gốc. Số tham số phải học giảm từ $dk$ xuống $r(d+k)$. Chẳng hạn $d=8$, $k=12$, $r=2$ thì từ 96 còn 40. Tỉ lệ ấy chỉ tính cho một ma trận. Embedding, các lớp chuẩn hóa hay đầu ra có thể được học hoặc không, nên muốn biết tổng thì đếm thật, đừng lấy một tỉ lệ nhân cho cả mô hình.

[[4 anim]]
% scene=memstack id=anim-sft-adapters-1
.lens Chọn LoRA rồi xem khối nào của bộ nhớ co lại, khối nào vẫn nguyên.
[[/]]

[[5 conceptlab]]
% model=lora id=sft-adapters-lab-1
.lens Đếm số tham số của ma trận gốc trước. Tăng hạng dần dần và tìm điểm mà hai ma trận gầy không còn gầy nữa.
[[/]]

## SF4.2 | Bước đầu tiên, ai học và ai đứng yên?

B4 nói gọn rằng bước đầu chỉ $B$ nhận gradient. Giờ ta suy ra điều đó. Gọi $u=\partial L/\partial h$ là tín hiệu từ phía trên dội xuống, gồm $d$ số. Với một lớp tuyến tính bất kỳ, gradient của ma trận là tín hiệu dội xuống nhân với đầu vào của nó (BP2 đã suy ra quy tắc này). Lần ngược qua nhánh phụ, đầu vào của $B$ là $Ax$, nên gradient là tích của $u$ với $Ax$. Với $A$, tín hiệu phải đi qua $B$ trước, thành $B^\top u$, rồi mới nhân với $x$:

[[8 formula]]
% công thức (giữ nguyên): \nabla_B L=s\,u(Ax)^\top,\qquad \nabla_A L=s\,(B^\top u)x^\top
.cap Gradient của mỗi thừa số đều chứa thừa số kia. Một bên bằng 0 thì bên còn lại không nhận được gì.
[[/]]

Cho tất cả thành số thường để dễ thấy: $W_0=1$, $x=2$, $A=3$, $B=0$, $s=1$, $u=1$. Đầu ra là $h=2$, y như chưa có LoRA. Gradient theo $B$ là $1\times(3\times2)=6$. Gradient theo $A$ là $0\times2=0$. Vậy ở bước đầu, $B$ học còn $A$ đứng yên.

Đi một bước với learning rate $0{,}1$: $B$ thành $-0{,}6$. Nếu $u$ vẫn bằng $1$ thì gradient theo $A$ giờ là $-0{,}6\times2=-1{,}2$, khác 0, và từ đây cả hai cùng học. Còn nếu cả hai cùng bằng 0 từ đầu, cả hai gradient đều bằng 0, và bước thứ một nghìn vẫn y như bước thứ nhất. Các biến thể LoRA có thể khởi tạo và đặt hệ số khác, nên hãy đọc cấu hình của thư viện bạn dùng.

Thế còn $W_0$ bị đóng băng? Nó không đổi, nhưng tín hiệu gửi về $x$ vẫn gồm phần $W_0^\top u$ cộng với phần đi qua adapter. Các adapter ở lớp dưới cần tín hiệu ấy để học. Bạn đã gặp một chuyện giống hệt ở SF1.4: câu hỏi không bị chấm mà gradient vẫn đi qua. Đóng băng một ma trận cũng vậy, ta chỉ thôi cập nhật nó, còn đường đi qua nó vẫn mở.

## SF4.3 | Cùng một cập nhật, nhiều cách viết

Nhân $B$ với 10 và chia $A$ cho 10. Tích $BA$ không đổi, nên mô hình cho ra đúng những câu trả lời cũ. Tổng quát, với mọi $c\ne0$, cặp $(B/c,\,cA)$ cho cùng $\Delta W$. Vậy hai cách viết ấy có tương đương hoàn toàn không?

Nhìn lại công thức gradient: gradient của $B$ tỉ lệ với $A$, gradient của $A$ tỉ lệ với $B$. Sau khi viết lại, $B$ to gấp 10 mà gradient của nó nhỏ đi 10 lần, còn $A$ thì ngược lại. Gradient khác, trạng thái Adam khác, nên từ bước kế tiếp hai cách viết đi theo hai con đường, dù tại checkpoint này chúng trả lời y như nhau. Cũng từ đây ta thấy hạng không chặn được độ lớn: nhân riêng $B$ với $c$ là $\Delta W$ to lên $|c|$ lần.

Một câu hỏi hay gặp khác: có hai adapter học hai nhiệm vụ, gộp lại thế nào? Cộng hai cập nhật $\Delta W_1+\Delta W_2$ thì được, và hạng của tổng không vượt quá tổng hai hạng. Nhưng cộng hai $A$ với nhau, hai $B$ với nhau thì hỏng, vì

$$(B_1+B_2)(A_1+A_2)=B_1A_1+B_2A_2+B_1A_2+B_2A_1$$

và hai số hạng cuối chẳng thuộc về nhiệm vụ nào. Kể cả khi cộng đúng cách, chưa chắc mô hình gộp giữ được chất lượng ở cả hai việc, phải đo mới biết.

Còn lại là chuyện chọn siêu tham số. Lớp nào được gắn adapter, hạng, hệ số, dropout, learning rate, số bước đều nên chọn bằng tập kiểm định. Gắn vào mọi lớp tuyến tính là lựa chọn rộng hơn so với chỉ query và value, nhưng không bảo đảm tốt hơn ở mọi ngân sách. Khi LoRA làm chưa tốt một nhiệm vụ khó, nghi ngờ hạng quá thấp chỉ là một khả năng. Dữ liệu ít, nhãn sai hay chưa đủ bước cũng cho ra đúng triệu chứng ấy.

## SF4.4 | Vì sao học 1% tham số không tốn 1% bộ nhớ

Giờ tới câu hỏi đầu bài. Bộ nhớ khi huấn luyện gồm mấy khoản: trọng số, gradient, trạng thái optimizer, và các kích hoạt giữ lại để tính ngược. Đóng băng $W_0$ xóa được gradient và trạng thái optimizer của nó, khoản này rất đáng kể. Nhưng bản thân $W_0$ vẫn phải nằm trong bộ nhớ, lượt chạy xuôi vẫn nhân với nó, và nhiều kích hoạt vẫn phải giữ hoặc tính lại để gradient tới được các adapter. Cộng thử theo cách của S1 cho một mô hình 7 tỉ tham số. Học toàn bộ cần $16\times7=112$ GB trạng thái. Với LoRA học thêm 1%, tức 70 triệu số, trọng số gốc 16 bit chiếm $2\times7=14$ GB, phần adapter chiếm $16\times0{,}07\approx1{,}1$ GB. Tổng khoảng $15{,}1$ GB, bằng $13{,}5\%$ con số ban đầu, và ta còn chưa tính kích hoạt. Phép tính thì hầu như không bớt ở lượt chạy xuôi.

Trong $15{,}1$ GB ấy, 14 GB là của chính $W_0$, nên QLoRA nhắm vào nó. Nó lưu $W_0$ ở dạng 4-bit, tới lúc tính thì bung ra kiểu số cao hơn. Bài báo còn dùng thêm định dạng NF4, lượng tử hóa hai lần và optimizer có thể đẩy trạng thái sang bộ nhớ khác. Tên gọi dễ khiến ta tưởng cả quá trình học diễn ra ở 4-bit. Thật ra chỉ *kho chứa* trọng số gốc là 4-bit. Adapter, trạng thái optimizer của nó và các kích hoạt vẫn dùng kiểu số thông thường. Bạn tiết kiệm được bao nhiêu và chậm đi bao nhiêu thì tùy mô hình, độ dài chuỗi và phần cứng, nên hãy đo trên máy mình.

[[17 anim]]
% scene=svd id=anim-sft-adapters-2
[[/]]

## SF4.5 | Gộp adapter rồi mang đi dùng

Học xong, bạn có thể bỏ hẳn nhánh phụ. Vì $W_0x+sBAx=(W_0+sBA)x$, chỉ cần tính sẵn

$$W_{\text{gộp}}=W_0+sBA$$

là được một lớp tuyến tính bình thường, không tốn thêm phép tính nào khi phục vụ. Trên giấy, hai cách cho cùng kết quả khi dropout đã tắt. Trên máy thì có thêm làm tròn, và nếu $W_0$ đang ở dạng 4-bit thì gộp xong phải lượng tử hóa lại, sai khác có thể lớn hơn. Hãy so logit trước và sau khi gộp thay vì tin là chúng trùng từng bit. Nếu để adapter riêng, chẳng hạn vì muốn phục vụ nhiều adapter trên cùng mô hình gốc, chi phí phụ tùy vào phần mềm phục vụ.

Một file adapter đứng một mình thì vô dụng. Nó chỉ là phần chênh lệch so với đúng một mô hình gốc. Nạp lên mô hình khác cùng kích thước, chương trình không báo lỗi gì, chỉ có câu trả lời là lạ. Vì vậy hãy lưu kèm phiên bản mô hình gốc, bộ tách token và khuôn hội thoại, các lớp được gắn, hạng, hệ số, cách khởi tạo, những phần khác cũng được học, và đã gộp hay chưa. Nếu bạn có thêm token mới thì ghi rõ embedding và đầu ra được lưu ở đâu, nhất là khi hai cái dùng chung trọng số như ở TF1. Muốn huấn luyện tiếp thì phải lưu cả trạng thái optimizer.

## SF4.6 | So LoRA với huấn luyện toàn bộ cho công bằng

Bạn chạy cả hai cách và LoRA có loss kiểm định thấp hơn. Đã chọn được chưa? Trước hết hỏi xem cuộc so có công bằng không. Hai bên nên có cùng dữ liệu, cùng mặt nạ, cùng số token được chấm, và cùng công sức dò siêu tham số. Dùng chung một learning rate nghe có vẻ công bằng nhưng lại không phải, vì hai cách sửa tham số có mức phù hợp khác nhau. Hãy báo kèm số tham số được học và lượng tính toán.

Tiếp theo, loss chỉ là một góc nhìn. Loss thấp hơn nghĩa là đoán câu mẫu giỏi hơn, trong khi một câu trả lời tốt có thể khác câu mẫu. Bạn cần đo thêm chất lượng khi mô hình tự trả lời, kỹ năng ở những lĩnh vực cũ, và từng nhóm câu hỏi quan trọng. Chuyện LoRA quên ít hơn mà B4 nhắc tới là kết quả của một số thiết lập, nên phải kiểm tra lại trên việc của bạn. Và giữ tập kiểm tra cuối cho lần cuối. Nếu cứ chọn checkpoint bằng nó, bạn đang huấn luyện trên đề thi bằng tay.

:::far Dây buộc hướng và dây buộc quãng đường
LoRA cho mô hình đi theo vài hướng, nhưng theo các hướng ấy đi bao xa cũng được. Khoản phí KL ở [HF3](lesson:hf-objective) thì ngược lại: hướng nào cũng cho đi, miễn đầu ra đừng lệch quá xa bản tham chiếu. Một bên chặn trong không gian tham số, một bên chặn trong không gian xác suất. [MT3](lesson:mt-continuation-retention) đặt hai cách cạnh nhau khi cần giữ kỹ năng cũ. Thử nghĩ xem: dùng cả hai cùng lúc thì mỗi dây còn lo việc gì?
:::

## SF4.7 | Tính lại bằng tay

Lab dưới đây dùng hạng 1 và vài con số nhỏ để bạn kiểm tra ba điều: gradient ở bước đầu tiên, số tham số, và việc gộp adapter cho cùng đầu ra. Trong lúc tính, hãy tự hỏi hai câu. Adapter nào nhận gradient ở bước đầu? Ma trận nào không được cập nhật mà gradient vẫn đi qua? Trả lời xong, bạn đã đủ nền để viết kế hoạch so sánh ở mục SF4.6: ghi lại mục tiêu và dữ liệu theo SF1–SF3, rồi thêm cách sửa tham số, cách lưu checkpoint và cách đánh giá.

[[26 code]]
.title SF4 · Gradient, đếm tham số và gộp adapter hạng 1
.prompt Tính đầu ra và hai gradient cho $W_0=1$, $A=3$, $B=0$, $x=2$, $u=1$, $s=1$. Sau đó đặt $B=0{,}5$, đoán xem $A$ có còn đứng yên không, rồi sửa mã để kiểm tra.
.explain Dòng đầu in gradient của $A$ bằng 0 và của $B$ bằng 6. Dòng thứ hai dùng một adapter khác 0, và đầu ra khi gộp trùng với đầu ra khi để riêng. Hai dòng cuối viết cùng một tích bằng hai cặp thừa số khác nhau, đúng chuyện ở mục SF4.3. Mã tính trên số thực thông thường, nên chưa cho thấy sai khác khi trọng số gốc ở dạng 4-bit.
[[/]]

[[27 summary]]
.items
- Chọn mục tiêu huấn luyện và chọn phần tham số được sửa là hai việc riêng. Hạng thấp không giới hạn độ lớn của cập nhật và cũng không bảo đảm giữ được kỹ năng cũ.
- Đóng băng trọng số gốc bỏ được gradient và trạng thái optimizer của nó, còn trọng số, phép nhân và nhiều kích hoạt thì vẫn còn đó.
- Gộp adapter đúng về mặt đại số khi dropout tắt. Làm tròn và lượng tử hóa có thể tạo sai khác, nên hãy so logit trước khi đem dùng.
[[/]]

[[28 reflist]]
[[/]]

Bạn có thêm token mới khi huấn luyện adapter? [EM1](lesson:em-lookup) chỉ cách mở rộng bảng embedding và đầu ra để file adapter giữ đúng các hàng mới.

Nếu mục SF4.3 còn lạ, hãy đọc [LA1](lesson:la-spaces) và [LA3](lesson:la-spectrum) để tách bạch hạng, hướng và độ lớn của ma trận. [CA2](lesson:ca-curvature) giải thích vì sao viết lại tham số theo kiểu khác làm đổi đường đi của tối ưu.

Về chuyện gradient đi xuyên qua phần đóng băng, xem [BP3](lesson:bp-autograd). [OP2](lesson:opt-adaptive) cho biết optimizer làm gì với tham số có gradient bằng 0 hoặc không có gradient, và [NM3](lesson:nm-initialization) phân biệt việc khởi tạo lại adapter, đầu ra và mô hình gốc.

[[32 quiz]]
.qs
Q: Cho $h=W_0x+sBAx$ với các số $A=3$, $B=0$, $x=2$, $s=1$ và $u=\partial L/\partial h=1$. Gradient theo $A$ và theo $B$ là bao nhiêu?
*A) 0 và 6
B) 6 và 0
C) 0 và 0
D) 3 và 2
E: Gradient theo $B$ là $u\cdot Ax=6$. Gradient theo $A$ phải nhân với $B=0$, nên bằng 0 ở bước đầu.

Q: $W_0$ bị đóng băng. Gradient có còn đi qua lớp ấy để tới adapter ở lớp dưới không?
A) Không, đóng băng là chặn gradient
*B) Có, đóng băng chỉ là không cập nhật $W_0$
C) Không, vì $W_0$ không có trạng thái optimizer
D) Chỉ khi hạng $r$ đủ lớn
E: Tín hiệu gửi xuống lớp dưới vẫn gồm $W_0^\top u$. Vì thế vẫn phải giữ hoặc tính lại nhiều kích hoạt.

Q: Trong QLoRA, cái gì được lưu ở dạng 4-bit?
A) Mọi tensor, kể cả gradient
B) Các kích hoạt
*C) Trọng số gốc bị đóng băng, còn adapter học ở kiểu số cao hơn
D) Trạng thái optimizer của adapter
E: Trọng số gốc nằm trong kho 4-bit và được bung ra khi tính. QLoRA không cập nhật trực tiếp các trọng số 4-bit ấy.

Q: Đẳng thức $W_{\text{gộp}}=W_0+sBA$ cho phép ta kết luận gì?
A) Đầu ra trùng từng bit trên mọi hệ thống lượng tử hóa
B) Mọi phần mềm phục vụ đều không tốn thêm chi phí
C) Mọi biến thể adapter đều gộp theo cách này
*D) Hai cách tính cùng một phép tuyến tính khi dropout tắt, còn sai số làm tròn thì phải đo
E: Đây là đẳng thức đại số. Kiểu số, lượng tử hóa và cách cài đặt có thể tạo sai khác nhỏ hoặc không nhỏ.
[[/]]
