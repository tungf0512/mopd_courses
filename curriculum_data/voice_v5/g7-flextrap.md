@lesson g7-flextrap | D4 | The Flexibility Trap (ICML 2026 Outstanding Paper)
@sig meaning.p.h3.key.viz.code.anim.conceptlab.h3.p.key.h3.p.h3.p.h3.ul.summary.reflist.h3.p.p.p.quiz
@title
Cái bẫy linh hoạt: tự do chọn thứ tự làm hại suy luận
@short
Cái bẫy linh hoạt (Flexibility Trap)
@lede
Được làm bài theo thứ tự tùy thích, bạn sẽ làm câu dễ trước và để câu khó tới phút cuối. Diffusion LLM cũng vậy. Bài báo của Ni, Wang, Yue và cộng sự cho thấy với việc suy luận, thói quen ấy bóp nghẹt năng lực của mô hình.
@studio
- Dùng hình ảnh học sinh né câu khó, giải thích cái bẫy linh hoạt cho một bạn mới vào nhóm. Sau đó nói lại bằng ngôn ngữ entropy và forking token, và chỉ ra chỗ mà hình ảnh ấy không còn khớp.
- Tự lập luận từ đầu: vì sao không gian lời giải rộng hơn lại có thể cho kết quả RL kém hơn? Đoạn nào trong lập luận của bạn là suy luận, đoạn nào cần thí nghiệm mới tin được?
- Tìm một bậc tự do khác trong hệ thống của bạn có thể bị tối ưu hóa khai thác. Đề xuất một ràng buộc lúc huấn luyện, dự đoán con số nào sẽ thay đổi, và nói kết quả nào sẽ bác bỏ bạn.
@body

[[0 meaning]]
.why Sinh theo thứ tự tùy ý là ưu thế được quảng bá nhiều nhất của dLLM. Bài này xem mặt trái của nó: khi được tự chọn, mô hình có xu hướng né những token khó, mà đó lại là các ngã rẽ quyết định lời giải. Bạn sẽ gặp lại forking token ở A3 và sụp đổ entropy ở U4, lần này dưới một hình dạng mới.
.learn
- Giải thích cơ chế của cái bẫy linh hoạt bằng entropy và forking token.
- Hiểu vì sao ràng buộc thứ tự lúc huấn luyện rồi nới ra lúc suy luận lại có hiệu quả.
- Rút ra bài học chung: bậc tự do thừa có thể bị tối ưu hóa khai thác.
- Nối nó với những hiện tượng tương tự trong RL cho mô hình tự hồi quy.
.pre D2.5 (mở mặt nạ theo độ tự tin), D3.6 (vì sao dLLM khó cho RL con số log-xác suất), A3 (forking token), U4 (sụp đổ entropy).
.next D6 (cái bẫy thứ hai của bộ lấy mẫu: mở nhiều ô cùng lúc), D5 (tự thiết kế thí nghiệm kiểm tra một cơ chế như ở đây), B6 (vì sao tối ưu hóa hay tìm ra kẽ hở).
[[/]]

Thoạt nghe, lập luận này rất khó cãi: mô hình tự hồi quy chỉ viết được theo một thứ tự, dLLM viết được theo mọi thứ tự, gồm cả thứ tự kia. Vậy dLLM phải mạnh ít nhất bằng, và suy luận tốt hơn mới đúng. Bài báo **The Flexibility Trap: Rethinking the Value of Arbitrary Order in Diffusion Language Models** (Ni, Wang, Yang Yue và cộng sự; ICML 2026, Outstanding Paper) chỉ ra điều ngược lại trên toán và mã nguồn. Lập luận trên bỏ sót một chuyện: làm được mọi thứ tự chưa có nghĩa là sẽ chọn thứ tự tốt. Vậy nếu được tự chọn, dLLM hay chọn thứ tự nào?

## D4.1 | Mô hình né đúng những token quan trọng nhất

Muốn biết một thứ tự là tốt hay xấu, trước hết phải biết trong câu có những token nào đáng quan tâm. A3 đã trả lời bằng quy tắc 80/20. Trong một lời giải, phần lớn token rất dễ đoán. Chỉ một thiểu số có độ bất định cao, và chính chúng quyết định lời giải rẽ sang hướng nào. Chúng được gọi là **forking token**, hay token ngã rẽ. Ví dụ, sau mấy chữ "Ta giải bài này bằng", chữ kế tiếp có thể mở ra cách đặt ẩn hoặc cách vẽ hình. Còn chữ "trình" đứng sau "phương" thì gần như chẳng quyết định gì.

:::key Cái bẫy sập xuống như thế nào
Được tự do về thứ tự, dLLM điền các token dễ trước và để các ngã rẽ lại sau cùng. Tới lúc phải điền ngã rẽ, chữ nghĩa xung quanh đã viết xong và ép nó về một giá trị duy nhất. Rollout nào cũng như vậy thì mọi rollout đều đi tới cùng một lời giải.

Bài báo gọi hiện tượng này là sụp đổ sớm của độ phủ lời giải (solution coverage), tức số lời giải khác nhau mà các rollout chạm tới. RL sống bằng việc thử nhiều hướng khác nhau, nên mất đa dạng là mất đúng thứ nó cần.
:::

[[4 viz]]
% id=coverage
[[/]]

[[5 code]]
.title Đếm số lời giải còn được khám phá
.prompt Một bài toán có $V$ lời giải hợp lệ, rẽ nhánh tại một token ngã rẽ. Chạy nhiều rollout theo hai cách: buộc quyết định ở ngã rẽ khi còn bất định, hoặc né nó tới cuối. Hãy đoán mỗi cách phủ được bao nhiêu lời giải trong số $V$.
.explain Cách thứ nhất phủ đủ 6 trên 6 lời giải, cách thứ hai chỉ còn 1 trên 6. Nhưng hãy đọc mã: ta đã **đặt sẵn** rằng cách thứ hai luôn chọn nhánh 0, nên con số 1 là giả định chứ không phải phát hiện. Ví dụ này chỉ cho thấy mất đa dạng thì trông ra sao. dLLM thật có rơi vào tình huống ấy không thì phải đo trên mô hình thật.
[[/]]

[[6 anim]]
% scene=reveal id=anim-g7-flextrap-1
.lens Thử đổi thứ tự lộ. Được tự chọn thứ tự có bảo đảm rằng thứ tự được chọn là tốt không?
[[/]]

[[7 conceptlab]]
% model=diffusion id=g7-flextrap-lab-1
.lens Tua từng bước rồi hỏi: nếu ô quyết định bị để lại cuối cùng, các ô xung quanh đã nói gì về nó? Lab chỉ vẽ lịch lộ, không có mô hình đã huấn luyện.
[[/]]

:::far Quy tắc chuỗi bảo thứ tự nào cũng như nhau cơ mà?
Đúng, như LM4.2 đã dùng: nếu mọi xác suất có điều kiện đều chính xác và ta bốc từng chữ, thứ tự nào cũng cho cùng một phân phối. Nhưng bộ lấy mẫu ở lab D2 bốc chữ cho mọi ô rồi chỉ giữ những chữ có xác suất cao. Chữ hiếm vừa bốc được thường bị bỏ, lượt sau bốc lại. Lọc theo chính thứ vừa bốc thì phân phối bị đổi, như với mặt nạ ở TM2.1. Mô hình học chưa chuẩn và RL còn đẩy thêm.
:::

## D4.2 | JustGRPO: luyện theo thứ tự, dùng thì tự do

Nếu bệnh nằm ở quyền tự chọn thứ tự, cách chữa đơn giản nhất là tạm tước quyền ấy. **JustGRPO** làm đúng như vậy. Trong lúc huấn luyện RL, rollout và policy dùng để tính loss đều đi từ trái sang phải như mô hình tự hồi quy. Gặp ngã rẽ là phải quyết định ngay, khi mọi hướng còn mở.

Còn kiến trúc thì giữ nguyên attention hai chiều. Lúc suy luận, mô hình vẫn được giải mã song song theo thứ tự bất kỳ. Ràng buộc chỉ giống giàn giáo khi xây nhà: cần lúc xây, dỡ đi lúc ở.

Đi theo một thứ tự cố định còn gỡ luôn khó khăn ở D3.6. Mỗi câu giờ chỉ có một con đường, nên log-xác suất lại là tổng của từng token, chính xác như ở mô hình tự hồi quy. Các phương pháp RL thiết kế riêng cho diffusion như ESPO thì phải vất vả xử lý số quỹ đạo khổng lồ và phần likelihood không tính được. JustGRPO đơn giản hơn nhiều và, theo bài báo, còn hiệu quả hơn.

:::key Điều nên nhớ
Khi không bị ràng buộc, mô hình có thể né các quyết định khó, và RL mất cơ hội khám phá. Buộc nó đối mặt với chỗ khó đôi khi lại giúp nó giỏi lên. A1 và A3 cũng dựa vào ý này: đề nào câu nào cũng đúng thì không dạy được gì, và gradient đặt ở ngã rẽ đáng giá hơn gradient đặt ở chỗ đã chắc.
:::

## D4.3 | Né ngã rẽ là né việc học

JustGRPO có ích thì cũng nói lên rằng cái hại phải lớn. Vì sao né vài token lại gây hại đến thế? Theo A3, phần lớn tín hiệu học của RL nằm ở chính thiểu số token entropy cao ấy: chỉ học ở khoảng 20% vị trí đó mà kết quả ngang hoặc hơn học trên mọi token. Né chúng là né gần hết bài học.

Hại hơn nữa, việc né có thể tự mạnh lên. Lúc đầu nó chỉ là hệ quả của cách mở mặt nạ theo độ tự tin ở D2.5: dễ trước, khó sau. Khi thêm RL, mô hình còn học cách **sắp xếp thứ tự** sao cho mỗi quyết định khó đều được ngữ cảnh làm cho dễ đi. Ở mức cực đoan, nó có thể đoán đáp án trước rồi viết ngược phần giải thích cho khớp.

Kết quả là entropy ở các ngã rẽ bị ép xuống sớm, khám phá giảm, và khả năng suy luận thật không được bồi đắp. U4 đã tả kết cục này ở mô hình tự hồi quy, nơi RL dồn dần xác suất vào một lựa chọn. Ở dLLM, xác suất tại ngã rẽ còn có thể bị ngữ cảnh viết trước ép lại, trước cả khi RL kịp dồn.

## D4.4 | Một mẫu hình bạn đã gặp nhiều lần

Câu chuyện "được tự do rồi lách" này chắc nghe quen. Độ dài câu trả lời trong GRPO gốc trông vô hại, rồi bị khai thác qua thiên lệch độ dài (bài U1). Định dạng trông vô hại, rồi thành chỗ kiếm phần thưởng giả (bài U5). Reward model bị khai thác ở những vùng nằm ngoài dữ liệu của nó (bài B6). Ở đây, tới lượt thứ tự sinh bị dùng để né quyết định khó.

Mỗi lần, tối ưu hóa lại tìm ra một bậc tự do mà ta quên canh. Cách chữa cũng có chung một dáng: thu hẹp bậc tự do ấy khi huấn luyện để mô hình phải đối mặt với phần khó, rồi nới ra khi dùng. JustGRPO ở D4.2 làm đúng hai bước đó với thứ tự sinh.

## D4.5 | Những câu hỏi còn mở

Bài báo khép lại một chuyện và mở ra vài chuyện khác. Nếu bạn đang tìm đề tài, hãy thử bắt đầu từ đây:

- Có đo trực tiếp được mức độ né ngã rẽ của một dLLM không, chẳng hạn bằng entropy tại đúng lúc mỗi token được mở?
- Thứ tự mở tốt nhất cho **huấn luyện** có trùng với thứ tự tốt nhất cho **suy luận** không?
- Các kỹ thuật giữ khám phá cho mô hình tự hồi quy (clip-higher, Clip-Cov, chỉ lấy gradient ở forking token) chuyển sang dLLM thì phải sửa những gì?

[[17 summary]]
.items
- Mở mặt nạ theo độ tự tin, cộng với RL, khiến dLLM né các ngã rẽ entropy cao, nơi chứa phần lớn tín hiệu học.
- Hậu quả giống sụp đổ entropy: khám phá giảm và khả năng suy luận không được bồi đắp.
- Bậc tự do thừa như độ dài, định dạng hay thứ tự đều có thể bị tối ưu hóa khai thác. JustGRPO chữa bằng cách ràng buộc lúc huấn luyện rồi nới ra lúc suy luận.
[[/]]

[[18 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## D4.6 | Ba điều cần nói cho chính xác

Trước khi mang ý này đi kể lại, có ba chỗ dễ nói sai. Chỗ đầu tiên là "luyện theo kiểu tự hồi quy" rất dễ bị hiểu thành "đổi sang Transformer có causal mask". JustGRPO không làm thế. Ở bước $k$, đầu vào gồm phần đầu đã viết và toàn [MASK] ở phía sau. Mô hình vẫn chạy attention hai chiều trên cả chuỗi, ta chỉ lấy phân phối tại vị trí kế tiếp. Nhân các phân phối có điều kiện ấy lại, ta được $\pi_{\text{AR}}$, một policy có likelihood tính được chính xác.

Tỉ số trong GRPO phải so $\pi_{\text{AR}}$ mới với $\pi_{\text{AR}}$ cũ trên cùng một phần đầu. Lấy log-xác suất từ một ngữ cảnh có thứ tự khác rồi ghép vào là bạn đang so hai policy khác nhau.

Điều thứ hai là vì sao mất đa dạng lại đáng sợ đến vậy. Giả sử tại ngã rẽ có hai nhánh A và B, mỗi nhánh xác suất $0{,}5$. Rút hai mẫu độc lập, xác suất gặp cả hai nhánh là $2\times0{,}5\times0{,}5=0{,}5$. Giờ giả sử một bộ lấy mẫu khác làm phân phối lệch thành $0{,}99$ và $0{,}01$. Xác suất gặp cả hai nhánh tụt xuống $2\times0{,}99\times0{,}01=0{,}0198$, khoảng 2%. Hai con số $0{,}99$ và $0{,}01$ là do ta tự đặt. Muốn khẳng định dLLM thật bị lệch như thế, phải đo entropy và độ phủ theo thứ tự mở.

Cuối cùng, luyện một kiểu mà dùng một kiểu thì có ổn không? Đó là câu hỏi phải kiểm bằng thí nghiệm. Bài báo báo cáo rằng mô hình vẫn giải mã song song được, còn chất lượng giảm bao nhiêu khi bớt số bước thì cần đo riêng, trên cùng độ dài và cùng nhiệm vụ. Khi đọc bảng so sánh, hãy để ý các đối thủ có khác nhau về LoRA hay full fine-tuning, về số token mở mỗi bước không, và tìm phần ablation dùng chung một quy trình. 
Cũng đừng đi quá xa: ép thứ tự giúp ích cho toán và mã nguồn chưa nói gì về Sudoku hay điền chỗ trống, nơi quan hệ phụ thuộc giữa các ô khác hẳn. Ở những việc ấy, quyền tự chọn thứ tự vẫn có thể rất quý.

[[23 quiz]]
.qs
Q: Vì sao né các token khó lại làm hại việc học suy luận bằng RL?
A) Vì token khó thường dài hơn nên tốn bộ nhớ
*B) Vì phần lớn tín hiệu học nằm ở các ngã rẽ entropy cao
C) Vì token khó không có gradient
D) Vì RL chỉ chấm điểm cả câu, không nhìn tới token
E: Né chúng thì entropy ở đó bị ép xuống sớm và khám phá giảm, cùng cơ chế với sụp đổ entropy ở bài U4.

Q: Cái bẫy linh hoạt và thiên lệch độ dài của GRPO có điểm gì chung?
A) Cả hai đều do phần cứng gây ra
*B) Cả hai đều là một bậc tự do bị tối ưu hóa khai thác
C) Cả hai đều do tokenizer
D) Chúng không liên quan gì tới nhau
E: Một bên khai thác độ dài, một bên khai thác thứ tự. Cách chữa cũng chung ý: thu hẹp bậc tự do ấy khi huấn luyện.

Q: Bài báo "Flexibility Trap" nói gì về dLLM?
A) dLLM luôn mạnh hơn mô hình tự hồi quy
*B) Tự do chọn thứ tự có thể làm giảm năng lực suy luận
C) Diffusion không sinh được văn bản
D) Mô hình tự hồi quy không có nhược điểm nào
E: Mô hình dùng sự tự do ấy để né forking token. Độ phủ lời giải sụp xuống, và RL không còn gì để khám phá.

Q: Cơ chế gây hại diễn ra thế nào?
A) Mô hình có quá nhiều tham số nên học thuộc lòng
*B) Ngã rẽ bị để lại cuối, khi ngữ cảnh đã ép nó về một giá trị
C) Learning rate quá cao làm gradient bùng nổ
D) Dữ liệu huấn luyện quá ít
E: Token dễ được điền trước, nên khi tới ngã rẽ thì chẳng còn gì để chọn. Các rollout vì thế hội tụ về cùng một lời giải.

Q: JustGRPO giải quyết vấn đề bằng cách nào?
A) Bỏ diffusion và đổi sang Transformer có causal mask
*B) Luyện RL theo thứ tự trái sang phải, lúc suy luận vẫn giải mã song song
C) Tăng số bước khử nhiễu lúc suy luận
D) Dùng ESPO để tính likelihood chính xác
E: Ràng buộc nằm ở rollout và ở policy dùng để tính loss, nhờ vậy mô hình phải đối mặt với ngã rẽ. Kiến trúc hai chiều giữ nguyên.
[[/]]
