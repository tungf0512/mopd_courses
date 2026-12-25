@lesson in-interventions | IN3 | Steering Và Activation Patching: Can Thiệp Để Biết Nhân Quả
@sig meaning.h3.p.p.p.anim.h3.p.ul.p.p.formula.p.p.formula.p.h3.p.p.p.p.h3.p.ul.p.p.h3.p.p.ul.p.h3.p.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Steering và activation patching: can thiệp để biết nhân quả
@short
Steering và activation patching
@lede
Bẻ kim đồng hồ xăng về 0, xe vẫn chạy. Một con số bên trong mạng đọc được rất rõ, nhưng mô hình có dùng nó không? Muốn biết thì phải động tay vào.
@studio
- Giải thích cho người chưa học: vì sao kim đồng hồ xăng báo đúng mà bẻ kim đi thì xe vẫn chạy, và chuyện đó giống gì với một probe.
- Mạng đồ chơi mới có hiệu logit bằng $1+0{,}5\,A+2\,B\,C$. Lần sạch $A=B=C=1$, lần hỏng cả ba bằng 0. Tự tính phần hồi phục khi chép riêng $A$, riêng $B$, rồi cả $B$ và $C$.
- Có người khoe: "Cộng vector này vào thì mô hình trung thực hơn 20 điểm." Viết kế hoạch kiểm tra gồm đường liều lượng, một phép đo độ mạch lạc và một vector đối chứng.
@body

[[0 meaning]]
.why Rất nhiều câu chuyện về "bên trong mô hình" được kể chỉ từ những gì đọc được. Bài này cho bạn ba cách động tay vào, chép, xóa và đẩy, để phân biệt thứ mô hình đang dùng với thứ chỉ tình cờ nằm ở đó.
.learn
- Tính phần hồi phục khi chép activation giữa hai lần chạy, và đọc đúng hai chiều chép.
- Chọn cách xóa một nút, và giải thích vì sao xóa về 0 có thể đánh lừa bạn.
- Dựng một vector lái, vẽ đường liều lượng và nhận ra lúc quá liều.
.pre IN1 về probe, CS1 về ablation bốn ô, LA2 về phép chiếu, ST2 về bootstrap.
.next IN4 dùng can thiệp để kiểm tra feature mới sau post-training, SA2 bàn tiếp chuyện từ chối.
[[/]]

## IN3.1 | Bẻ kim đồng hồ xăng

Nhìn kim đồng hồ xăng, bạn đoán được bình còn bao nhiêu, và đoán rất chuẩn. Bây giờ mở nắp đồng hồ, bẻ kim về vạch 0. Xe vẫn chạy bình thường. Kim mang đầy đủ thông tin về xăng, nhưng động cơ không hề đọc kim.

Một probe ở [IN1](lesson:in-probes) giống người đứng nhìn kim. Nó học cách đọc một khái niệm từ activation, tức các con số trung gian mà mạng tính ra khi xử lý prompt. Probe đọc đúng 99% thì ta biết thông tin **có mặt** ở đó. Ta chưa biết các lớp sau có **dùng** nó để trả lời hay không. Rất dễ nhảy từ câu trước sang câu sau, vì trong đời thường, thứ gì được ghi lại thường là để dùng.

Muốn biết thì phải động tay vào: đổi con số ấy, giữ nguyên mọi thứ khác, rồi xem câu trả lời có đổi theo không. Việc đó gọi là can thiệp (intervention). Bài này đi qua ba kiểu can thiệp: chép, xóa và đẩy.

[[5 anim]]
% scene=in3swap id=anim-in-interventions-1
.lens Nhìn hai thanh của B và C. Chép riêng từng nút thì chúng nằm im, chép cả đôi thì vọt lên. Rồi đổi chiều can thiệp và xem cùng hai nút ấy kể chuyện khác.
[[/]]

## IN3.2 | Chép từ lần sạch sang lần hỏng

Lấy hai prompt chỉ khác nhau một chữ:

- Lần sạch: "Lan và Minh đi chợ. **Minh** đưa túi cho", từ tiếp theo nên là "Lan".
- Lần hỏng: "Lan và Minh đi chợ. **Hùng** đưa túi cho", giờ Lan hay Minh đều hợp lý.

Ta đo câu trả lời bằng hiệu logit $\Delta$: logit của "Lan" trừ logit của "Minh". Hiệu bằng 3 nghĩa là mô hình thấy "Lan" dễ xảy ra gấp $e^3\approx20$ lần "Minh". Hiệu bằng 1 thì chỉ còn gấp $2{,}7$ lần.

Để tính tay được, ta dùng một mạng đồ chơi có bốn nút $A$, $B$, $C$, $D$, các số do ta tự đặt:

[[11 formula]]
% công thức (giữ nguyên): \Delta=1+0{,}8\,(A-2)+1{,}2\,B\,C
.cap $A$ cộng thẳng vào đầu ra. $B$ và $C$ nhân với nhau, nên một trong hai bằng 0 là cả cụm mất. $D$ không có mặt.
[[/]]

Ở lần sạch, $A=3$, $B=1$, $C=1$, $D=4$, nên $\Delta=1+0{,}8+1{,}2=3{,}0$. Ở lần hỏng, $A=2$ và ba nút kia bằng 0, nên $\Delta=1{,}0$. Khoảng cách cần giải thích là $2{,}0$.

Giờ chạy lại lần hỏng, nhưng tới nút $A$ thì chép giá trị của lần sạch vào. Đó là **activation patching**. $\Delta$ lên $1{,}8$, tức hồi phục $0{,}8$ trên $2{,}0$:

[[14 formula]]
% công thức (giữ nguyên): \text{phần hồi phục}=\frac{\Delta_{\text{sau khi chép}}-\Delta_{\text{hỏng}}}{\Delta_{\text{sạch}}-\Delta_{\text{hỏng}}}=\frac{1{,}8-1{,}0}{3{,}0-1{,}0}=40\%
.cap Tử số là đoạn đã đi được, mẫu số là cả quãng từ hỏng về sạch. Cả hai đều tính từ mốc của lần hỏng.
[[/]]

Nút $D$ chính là cái kim đồng hồ. Nó đổi mạnh nhất, từ 0 lên 4, nên probe nào cũng đọc được từ $D$ xem ta đang ở lần nào. Vậy mà chép $D$ thì hồi phục 0%, vì $D$ không nối tới đầu ra.

## IN3.3 | Chép ngược chiều, câu chuyện khác hẳn

Chép riêng $B$: hồi phục 0%. Chép riêng $C$: cũng 0%. Bạn đã muốn gạch tên cả hai chưa? Hãy thử chiều ngược lại: chạy lần sạch, nhưng thay $B$ bằng giá trị của lần hỏng. $\Delta$ rơi từ $3{,}0$ xuống $1{,}8$, mất 60% khoảng cách. $C$ cũng vậy.

Hai kết quả này không cãi nhau, vì $B$ và $C$ chỉ có tác dụng khi **cả hai cùng bật**. Chép một nút vào lần hỏng thì nút kia vẫn tắt nên chưa đủ. Gỡ một nút khỏi lần sạch thì cặp đôi hỏng ngay, nên nút nào cũng cần. Chiều thứ nhất hỏi "một mình nó có đủ không", chiều thứ hai hỏi "thiếu nó có được không".

:::slow Hai công tắc, một bóng đèn
Mắc hai công tắc nối tiếp nhau vào một bóng đèn. Phòng đang tối, cả hai cùng tắt. Bật công tắc thứ nhất: vẫn tối. Tắt lại, bật công tắc thứ hai: vẫn tối. Đó là chiều chép vào, và bạn dễ kết luận oan rằng hai công tắc đều vô dụng.

Giờ bật cả hai cho đèn sáng, rồi tắt thử từng cái. Lần nào đèn cũng tắt. Đó là chiều gỡ ra. Bóng đèn không đổi gì cả, chỉ có câu hỏi của bạn đổi.
:::

Chép cả $B$ lẫn $C$ thì hồi phục 60%. Bốn con số khi chép không nút nào, chỉ $B$, chỉ $C$, và cả hai là $1{,}0$; $1{,}0$; $1{,}0$; $2{,}2$. Đây đúng là bảng bốn ô ở [CS1](lesson:cs-ablation-design), và phần tương tác là $2{,}2-1{,}0-1{,}0+1{,}0=1{,}2$. Vì có tương tác, ta không thể cộng phần của từng nút rồi chờ ra 100%: ở chiều chép vào, tổng là 40%, còn ở chiều gỡ ra, tổng là 160%.

Trên mô hình thật có hàng nghìn vị trí để chép, nên người ta hay ước lượng bằng gradient: độ dốc của $\Delta$ theo nút, nhân với khoảng đổi của nút, chỉ tốn một lượt về như ở [BP1](lesson:bp-graph). Với $A$, ta được $0{,}8\times1=0{,}8$, khớp với chép thật. Với $B$, độ dốc tại lần hỏng là $1{,}2\times C=0$. Gradient cũng không thấy $B$, và lý do vẫn là $C$ đang tắt.

## IN3.4 | Xóa một nút: thay bằng số nào?

Nhiều khi ta không có cặp prompt đẹp, chỉ muốn hỏi "bỏ nút này đi thì sao". Nhưng một nút luôn phải mang một con số nào đó. Thử ba cách với nút $A$ trên lần sạch:

- Thay bằng 0: $\Delta$ còn $0{,}6$, mất 120% khoảng cách.
- Thay bằng trung bình của hai lần chạy, $2{,}5$: $\Delta$ còn $2{,}6$, mất 20%.
- Thay bằng giá trị lấy từ lần hỏng, 2: $\Delta$ còn $2{,}2$, mất 40%.

Cách thứ nhất cho kết quả lạ: xóa một nút mà $\Delta$ còn thấp hơn cả lần hỏng. Lý do là trong dữ liệu, $A$ chỉ quanh quẩn giữa 2 và 3. Số 0 nghe như "không có gì", nhưng với các lớp sau, đó là một tín hiệu chúng chưa từng gặp. Ta tưởng mình đo vai trò của $A$, thật ra phần lớn là đo phản ứng của mạng trước một đầu vào lạ. Critic ở [O1](lesson:orl-intro) cũng đoán bừa vì lý do ấy khi bị hỏi về hành động ngoài dữ liệu.

[Heimersheim và Nanda](https://arxiv.org/abs/2404.15255) vì thế nghiêng về việc lấy giá trị từ một prompt khác, cách này giữ mạng gần vùng quen hơn. Khi đọc một câu như "xóa head này làm điểm giảm 30%", hãy hỏi ngay: xóa bằng số nào?

## IN3.5 | Đẩy: vector lái và chuyện quá liều

Kiểu can thiệp thứ ba không chép từ đâu cả mà cộng thêm một mũi tên. Lấy activation của vài câu trả lời lịch sự và vài câu cộc lốc, tính trung bình từng nhóm rồi trừ nhau. Trong ví dụ hai chiều của lab, trung bình là $(3;\,1)$ và $(1;\,1)$, nên **vector lái** (steering vector) là $v=(2;\,0)$. Lúc chạy, ta cộng $\alpha v$ vào activation, trọng số giữ nguyên. [Activation Addition](https://arxiv.org/abs/2308.10248) làm đúng như vậy, và chỉ cần một cặp prompt trái nghĩa. [Representation Engineering](https://arxiv.org/abs/2310.01405) đi xa hơn, dùng các hướng như thế để theo dõi và điều khiển những thứ như tính trung thực.

Còn lại một câu hỏi thực dụng: $\alpha$ bao nhiêu? Lab tự đặt hai đường cong, một đường cho "đúng giọng lịch sự", một đường cho "câu còn mạch lạc". Đường thứ hai rơi xuống khi vector dài quá $4{,}5$, tức ra khỏi vùng mạng quen. Nhân hai số lại:

- $\alpha=0$: $0{,}27\times1{,}00=0{,}27$.
- $\alpha=1$: $0{,}73\times0{,}94=0{,}68$.
- $\alpha=2$: $0{,}95\times0{,}23=0{,}22$.
- $\alpha=3$: giọng đúng 99% nhưng câu đã vỡ, tích còn $0{,}01$.

Bài báo cũng ghi nhận rằng không thể tăng hệ số mãi: tới một mức, mô hình viết ra chữ vô nghĩa. Đường cong hình quả đồi này là họ hàng của guidance ở [DF7](lesson:df-guidance), nơi vặn núm quá tay thì mẫu trôi khỏi vùng có dữ liệu.

## IN3.6 | Hướng từ chối

Áp cách trên cho hai nhóm prompt, một nhóm có hại và một nhóm vô hại, bạn được một mũi tên. [Arditi và cộng sự](https://arxiv.org/abs/2406.11717) thử trên 13 mô hình chat mã nguồn mở, lớn nhất 72 tỉ tham số. Ở mỗi mô hình, họ tìm được một hướng có hai tác dụng: xóa nó đi thì mô hình không còn từ chối yêu cầu có hại, cộng thêm nó vào thì mô hình từ chối cả yêu cầu vô hại. Xóa một hướng nghĩa là trừ đi hình chiếu của activation lên hướng đó, đúng phép chiếu ở [LA2](lesson:la-projection).

Hãy để ý họ làm cả hai chiều, gỡ ra và cộng vào. Bạn vừa thấy vì sao một chiều là chưa đủ.

Kết quả này nói được tới đâu? Các tác giả tự nêu mấy giới hạn. Mô hình chưa thử có thể khác. Cách chọn hướng dựa trên kinh nghiệm, chưa chắc là tốt nhất. Ý nghĩa của hướng cũng chưa rõ: nó có thể mang nghĩa "chuyện này nguy hiểm" hơn là "tôi từ chối". Điểm TruthfulQA giảm khá đều sau khi xóa, nên hướng này còn dính tới việc khác. Với người làm an toàn, bài học là hành vi từ chối học được qua fine-tune có thể khá mỏng khi người khác cầm trọng số trong tay. [SA2](lesson:sa-refusal) bàn tiếp chuyện từ chối đúng chỗ.

## IN3.7 | Từ vài nút tới một mạch

Làm việc chép và gỡ một cách có hệ thống, ta dần khoanh được một **mạch** (circuit): nhóm nhỏ các thành phần và đường nối đủ để tạo ra một hành vi. Ví dụ Lan và Minh mô phỏng đúng bài toán trong [bài báo về IOI](https://arxiv.org/abs/2211.00593). Trên GPT-2 small, các tác giả tìm được 26 attention head chia thành 7 loại việc, rồi tự kiểm tra xem mạch có đủ trung thực, đầy đủ và gọn hay không. Chính các phép kiểm tra ấy cho thấy vẫn còn chỗ chưa hiểu. [ROME](https://arxiv.org/abs/2202.05262) dùng cùng loại công cụ để tìm nơi GPT nhớ một sự kiện, rồi sửa trọng số tại đó.

Có một cái bẫy ngược với cặp $B$, $C$. Giả sử hai nút dự phòng cho nhau, một nút bật là đủ. Gỡ một nút khỏi lần sạch thì mất 0, vì nút kia làm thay. Chép một nút vào lần hỏng thì lại thấy rõ. Bạn thử nghĩ xem: nếu một mạch có cả hai kiểu, phải thử những tổ hợp nào để không bỏ sót? Số tổ hợp tăng rất nhanh, và đây vẫn là câu hỏi mở.

:::far Nhà sinh học cũng vấp đúng chỗ này
Muốn biết một gene làm gì, người ta tắt nó đi rồi xem sinh vật đổi ra sao. Nhiều lần tắt xong không thấy gì. Một lý do hay gặp là có gene tương tự làm thay. Tắt riêng từng gene thì tế bào vẫn sống, tắt cả hai thì nó chết, và hiện tượng ấy có tên riêng là synthetic lethality. Đó là hai nút dự phòng của ta, chỉ khác là mạch ở đây do tiến hóa đấu dây.
:::

Cuối cùng, một cặp prompt chưa phải bằng chứng. Lab giả lập 24 cặp với nhiễu: riêng nút $A$, phần hồi phục chạy từ $0{,}14$ tới $0{,}57$. Trung bình là $0{,}38$, khoảng bootstrap 95% là $[0{,}33;\,0{,}43]$, tính theo cách ở [ST2](lesson:st-testing-bootstrap). Nút $D$ vô can có trung bình $0{,}00$, nhưng cặp may mắn nhất của nó cho tới $0{,}26$. Nếu chỉ trình bày cặp ấy, bạn đã kể được một câu chuyện rất hay về một cái kim đồng hồ.

[[39 code]]
% code (giữ nguyên, rút gọn):
% """IN3 · Can thiệp để biết nhân quả: chép activation, xóa, và steering trên một mô hình đồ chơi."""
% from math import exp, hypot
% import random
% 
% sig = lambda x: 1 / (1 + exp(-x))
% 
% # Mô hình đồ chơi: bốn nút giữa A, B, C, D rồi một đầu ra là hiệu logit (đáp án đúng trừ đáp án sai).
% # A cộng thẳng vào đầu ra, B và C chỉ có tác dụng khi cùng bật, D không nối tới đầu ra.
% CLEAN = {"A": 3.0, "B": 1.0, "C": 1.0, "D": 4.0}
% BROKEN = {"A": 2.0, "B": 0.0, "C": 0.0, "D": 0.0}
% def out(h): return 1.0 + 0.8 * (h["A"] - 2.0) + 1.2 * h["B"] * h["C"]
% def run(base, source=None, nodes=""):
%     h = dict(base)
%     for n in nodes: h[n] = source[n]
%     return out(h)
% 
% clean, broken = out(CLEAN), out(BROKEN)
% gap = clean - broken
% print(f"lần sạch: hiệu logit {clean:.1f} | lần hỏng: {broken:.1f} | khoảng cách {gap:.1f}")
% 
% print("\nChép từ lần sạch sang lần hỏng (đo phần hồi phục)")
% for nodes in ("A", "B", "C", "D", "BC", "ABC"):
%     y = run(BROKEN, CLEAN, nodes)
%     print(f"  chép {'+'.join(nodes):5}: hiệu logit {y:.1f}, hồi phục {y - broken:.1f}/{gap:.1f} = {(y - broken) / gap:.0%}")
% 
% print("\nChép từ lần hỏng sang lần sạch (đo phần mất đi)")
% for nodes in ("A", "B", "C", "D", "BC"):
%     y = run(CLEAN, BROKEN, nodes)
%     print(f"  gỡ {'+'.join(nodes):5}: hiệu logit {y:.1f}, mất {clean - y:.1f}/{gap:.1f} = {(clean - y) / gap:.0%}")
% 
% y00, y10, y01, y11 = broken, run(BROKEN, CLEAN, "B"), run(BROKEN, CLEAN, "C"), run(BROKEN, CLEAN, "BC")
% print(f"\nBốn ô của B và C: {y00:.1f}, {y10:.1f}, {y01:.1f}, {y11:.1f} -> phần tương tác {y11 - y10 - y01 + y00:.1f}")
% single_gain = sum(run(BROKEN, CLEAN, n) - broken for n in "ABCD") / gap
% single_loss = sum(clean - run(CLEAN, BROKEN, n) for n in "ABCD") / gap
% print(f"cộng phần hồi phục của từng nút riêng lẻ: {single_gain:.0%} | cộng phần mất của từng nút riêng lẻ: {single_loss:.0%}")
% 
% # Gradient tại lần hỏng cho một ước lượng rẻ của phép chép: gradient nhân với (giá trị sạch - giá trị hỏng).
% print("\nƯớc lượng bằng gradient tại lần hỏng, so với chép thật")
% for n in "ABCD":
%     eps = 1e-6
%     slope = (out({**BROKEN, n: BROKEN[n] + eps}) - out({**BROKEN, n: BROKEN[n] - eps})) / (2 * eps)
%     print(f"  {n}: độ dốc {abs(slope):.1f} x khoảng đổi {CLEAN[n] - BROKEN[n]:.0f} = {abs(slope) * (CLEAN[n] - BROKEN[n]):.1f} | chép thật {run(BROKEN, CLEAN, n) - broken:.1f}")
% 
% # Mạch HOẶC: B hoặc C bật là đủ, như một head dự phòng.
% either = lambda b, c: 1.0 + 1.2 * max(b, c)
.title IN3 · Chép, xóa và đẩy trên bốn nút
.prompt Trước khi mở code, tính tay phần hồi phục khi chép riêng $A$, riêng $B$, rồi cả $B$ và $C$. Sau đó tự gỡ $B$ khỏi lần sạch và đoán phần mất đi. Hai con số của $B$ có giống nhau không?
.explain Lab chạy mạng bốn nút tự đặt của bài. Hãy so hai bảng đầu: cùng nút $B$ mà chép vào được 0%, gỡ ra mất 60%. Phần sau in ba cách xóa nút $A$, bảng liều của vector lái, và 24 cặp prompt giả lập có nhiễu. Mọi con số là của mô hình đồ chơi, không đo trên mô hình ngôn ngữ nào.
[[/]]

[[40 conceptlab]]
% model=interaction id=clab-in-interventions
.lens Coi A và B là hai nút được chép vào lần hỏng. Kéo phần lệch từ âm sang dương và để ý: điểm khi chép từng nút đứng yên, chỉ điểm khi chép cả đôi thay đổi. Cộng phần của từng nút thì đoán sai bao nhiêu?
[[/]]

[[41 summary]]
.items
- Probe cho biết thông tin có mặt, còn can thiệp cho biết mô hình có dùng thông tin ấy để trả lời hay không.
- Chép vào lần hỏng hỏi một nút có đủ không, gỡ khỏi lần sạch hỏi thiếu nó có được không, và hai câu có thể có đáp án khác nhau.
- Xóa về 0 đưa mạng tới một đầu vào nó chưa gặp, nên hãy ưu tiên giá trị lấy từ một prompt khác.
- Vector lái là hiệu hai trung bình, và tăng liều mãi thì câu trả lời vỡ trước khi giọng đạt mức tối đa.
- Một cặp prompt đẹp chưa phải bằng chứng, cần nhiều cặp, khoảng tin cậy và một nút đối chứng.
[[/]]

[[42 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[43 quiz]]
.qs
Q: Hiệu logit lần sạch là $5{,}0$, lần hỏng là $1{,}0$. Chép một head từ lần sạch sang lần hỏng thì được $2{,}0$. Phần hồi phục là bao nhiêu?
A) $40\%$
*B) $25\%$
C) $50\%$
D) $20\%$
>A) Bạn đã lấy $2{,}0/5{,}0$. Lần hỏng vốn đã có sẵn $1{,}0$, phải trừ mốc ấy ở cả tử lẫn mẫu.
>C) Bạn đã lấy $1{,}0/2{,}0$, tức chia cho giá trị sau khi chép. Mẫu số phải là cả quãng từ hỏng tới sạch.
>D) Tử số $1{,}0$ của bạn đúng rồi, nhưng bạn chia cho $5{,}0$. Mẫu số cũng phải trừ mức của lần hỏng.
E: Tử số là $2{,}0-1{,}0=1{,}0$, mẫu số là khoảng cách $5{,}0-1{,}0=4{,}0$. Cả hai đều đo từ mốc của lần hỏng, nên chưa chép gì thì ra 0% và chép đủ thì ra 100%.
S: IN3.2

Q: Một probe đọc chủ đề câu hỏi từ lớp 12 đúng 98%. Chép activation ấy sang lần chạy khác thì câu trả lời không nhúc nhích. Kết luận nào hợp lý nhất?
A) Probe bị lỗi, vì đọc đúng 98% thì phải có tác dụng
B) Lớp 12 không hề chứa thông tin về chủ đề câu hỏi
*C) Thông tin có ở đó, chưa thấy câu trả lời dùng nó
D) Mô hình có dùng nó, chỉ là độ đo chưa đủ nhạy
>A) Đọc được chưa có nghĩa là được dùng. Kim đồng hồ xăng cũng đọc rất chuẩn mà động cơ không nhìn tới nó.
>B) Probe đọc đúng 98% cho thấy thông tin có ở đó. Phép chép chỉ hỏi xem các lớp sau có dùng nó hay không.
>D) Có thể xảy ra, nhưng bạn chưa có bằng chứng nào cho chữ "có dùng". Muốn nói vậy phải làm thêm, ví dụ gỡ cả nút dự phòng.
E: Đọc được và được dùng là hai chuyện. Phép chép này chỉ cho phép nói "chưa thấy dùng". Một nút dự phòng làm thay có thể che mất tác dụng, nên cũng đừng nói mạnh hơn thế.
S: IN3.1

Q: Chép riêng nút X vào lần hỏng: hồi phục 0%. Gỡ riêng X khỏi lần sạch: mất 70%. Lời giải thích nào hợp với cả hai?
*A) X chỉ có tác dụng khi nút khác cùng bật
B) X và một nút khác dự phòng, làm thay cho nhau
C) X hoàn toàn không nối với đầu ra của mạng
D) X tự nó đã đủ để tạo ra hành vi đang xét
>B) Có nút làm thay thì gỡ X ra phải mất rất ít, còn chép X vào phải thấy hồi phục. Kết quả ở đây ngược lại.
>C) Không nối với đầu ra thì gỡ X đi chẳng mất gì. Ở đây gỡ ra mất tới 70%.
>D) Nếu X tự nó đã đủ thì chép X vào lần hỏng phải thấy hồi phục, chứ không phải 0%.
E: Cần cả hai cùng bật thì chép một nút chưa đủ, mà gỡ một nút là hỏng, đúng như cặp $B$, $C$ trong bài. Hai nút dự phòng cho nhau, ý ‹B›, cho kết quả ngược lại.
S: IN3.3

Q: Một nút luôn nhận giá trị từ 8 tới 10. Đặt nó về 0 thì điểm sụp. Đặt về trung bình 9 thì điểm gần như không đổi. Bạn nên nghi ngờ điều gì trước?
A) Trung bình tính sai, vì hai cách phải ra như nhau
B) Nút này đang giữ trọn hành vi mà ta đang xét
C) Mạng này còn thiếu vài bước huấn luyện nữa
*D) Số 0 là đầu vào lạ, nên điểm sụp vì lạ
>A) Hai cách xóa đặt hai câu hỏi khác nhau nên không cần ra giống nhau. Chỉ có số 9 nằm trong vùng mạng quen.
>B) Nếu nút giữ trọn hành vi thì đặt nó về 9 cũng phải làm mất phần thông tin phân biệt, và điểm đã phải giảm.
>C) Mạng vẫn chạy tốt với các giá trị từ 8 tới 10. Thứ bất thường là con số 0 mà bạn đưa vào.
E: Các lớp sau chưa từng thấy số 0 ở đây. Cú sụp đo phản ứng trước đầu vào lạ nhiều hơn là đo vai trò của thông tin trong nút.
S: IN3.4

Q: Đo steering ở bốn hệ số. Đúng giọng: $0{,}5$; $0{,}7$; $0{,}9$; $0{,}99$. Còn mạch lạc: $1{,}0$; $0{,}9$; $0{,}5$; $0{,}1$. Nếu cần cả hai cùng lúc và lấy tích, chọn hệ số thứ mấy?
A) Thứ nhất
*B) Thứ hai
C) Thứ ba
D) Thứ tư
>A) Câu ở đây mạch lạc nhất nhưng giọng mới đúng một nửa, tích chỉ là $0{,}50$. Tăng liều thêm chút nữa vẫn có lời.
>C) Giọng tăng lên $0{,}9$ nhưng mạch lạc đã rơi còn $0{,}5$, tích là $0{,}45$. Bạn vừa đi quá đỉnh đồi.
>D) Bạn chỉ nhìn cột đúng giọng. Ở đây câu gần như không đọc được, tích là $0{,}099$.
E: Các tích là $0{,}50$; $0{,}63$; $0{,}45$ và $0{,}099$. Đường này có hình quả đồi, nên phải đo cả hai cột rồi mới chọn liều.
S: IN3.5

Q: Bài báo về hướng từ chối thử trên 13 mô hình chat mã nguồn mở. Câu nào diễn đạt lại kết quả đúng mức?
A) Mọi mô hình ngôn ngữ đều từ chối bằng đúng một hướng
B) Hướng ấy đã được chứng minh mang nghĩa "tôi từ chối"
*C) Ở các mô hình đã thử, một hướng đủ đổi việc từ chối
D) Xóa hướng ấy không ảnh hưởng tới năng lực nào khác
>A) Bài báo thử 13 mô hình mã nguồn mở. Chính các tác giả nói mô hình chưa thử có thể khác.
>B) Các tác giả để ngỏ chuyện này. Hướng ấy có thể mang nghĩa "nguy hiểm" hơn là "từ chối".
>D) Điểm TruthfulQA giảm khá đều sau khi xóa, nên hướng này còn dính tới việc khác.
E: Câu đúng mức nhắc cả phạm vi (các mô hình đã thử) lẫn điều đã đo (can thiệp vào một hướng thì việc từ chối đổi). Ba câu kia đều đi xa hơn dữ liệu.
S: IN3.6

[[/]]
