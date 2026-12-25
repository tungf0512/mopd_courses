@lesson sd-refinement | SD9 | Tự Sửa Hay Bỏ Phiếu: Hai Con Số Quyết Định Self-Refinement
@sig meaning.h3.p.p.anim.h3.p.formula.p.ul.p.h3.p.p.h3.p.ul.p.p.h3.p.p.anim.h3.p.h3.p.ul.p.code.conceptlab.summary.reflist.quiz
@title
Tự sửa hay bỏ phiếu? Hai con số quyết định
@short
Tự sửa hay bỏ phiếu?
@lede
"Bạn có chắc không?" Thế là câu trả lời đúng biến mất. Chỉ cần đo hai con số, bạn sẽ biết khi nào nên hỏi câu ấy và khi nào nên im lặng.
@studio
- Một người dùng chatbot thắc mắc vì sao cứ hỏi "chắc không" là nó đổi sang đáp án sai. Hãy giải thích cho họ, không dùng công thức.
- Một mô hình có $a=0{,}2$, $b=0{,}9$ và đang đúng 70%. Tính tỉ lệ đúng sau một vòng sửa và giới hạn khi sửa mãi. Có nên cho nó tự sửa không?
- Lên kế hoạch đo $a$ và $b$ với 200 đề. Nếu 120 bài ban đầu đúng, sai số của ước lượng $b$ vào khoảng bao nhiêu?
@body

[[0 meaning]]
.why Cho mô hình đọc lại và sửa bài nghe như lúc nào cũng có lợi. Thật ra nó có thể làm kết quả tệ đi, và một mô hình rất nhỏ với hai con số đủ để đoán trước điều đó, trước khi bạn tốn tiền chạy.
.learn
- Đo riêng hai khả năng: sửa được bài sai, và giữ được bài đúng.
- Tính tỉ lệ đúng sẽ dừng ở đâu nếu sửa rất nhiều vòng.
- So tự sửa với bỏ phiếu khi cả hai tốn cùng số lần gọi mô hình.
.pre SD6 về bỏ phiếu và cách chọn đáp án; M3 về chuỗi Markov hai trạng thái; ST2 về độ tin cậy của một tỉ lệ đo được.
.next SI2 về tự huấn luyện trên những lời giải đã lọc.
[[/]]

## SD9.1 | "Bạn có chắc không?" và câu trả lời đúng biến mất

Mô hình vừa trả lời đúng. Bạn hỏi lại cho cẩn thận: "Bạn có chắc không? Hãy kiểm tra và sửa nếu cần." Nó xin lỗi, rồi đổi sang một đáp án sai. Ai dùng chatbot nhiều hẳn đã gặp cảnh này. Nhưng cũng có lúc câu hỏi ấy giúp nó tìm ra lỗi thật. Vậy cho mô hình tự soi bài thì có ích hay có hại? Và so với việc đơn giản là hỏi thêm vài lần rồi đếm phiếu thì sao?

Câu hỏi này là chủ đề chương 5 trong [mã nguồn cuốn Build a Reasoning Model From Scratch](https://github.com/rasbt/reasoning-from-scratch/tree/main) của Sebastian Raschka, ngay sau chương về lấy nhiều mẫu. Trong bài này, ta sẽ trả lời bằng giấy bút trước khi tốn một token nào.

[[4 anim]]
% scene=flipchain id=anim-sd-refinement-1
.lens Bắt đầu ở 60%. Đường đậm đi lên hay đi xuống là do vạch giới hạn nằm trên hay dưới mức ấy.
[[/]]

## SD9.2 | Hai con số, một giới hạn

Một vòng sửa có thể làm hai việc trái ngược: cứu một bài sai, hoặc phá một bài đúng. Ta gọi $a$ là xác suất một bài **sai được sửa thành đúng**, và $b$ là xác suất một bài **đúng vẫn giữ đúng**.

Nếu hiện tại tỉ lệ đúng là $p_n$, thì sau một vòng, số bài đúng đến từ hai nguồn: bài vốn đúng và được giữ, $b\,p_n$, cộng với bài vốn sai và được cứu, $a(1-p_n)$. Coi $a$ và $b$ không đổi qua các vòng, ta có một chuỗi Markov như ở [M3](lesson:math-markov), chỉ gồm hai trạng thái, đúng và sai.

[[7 formula]]
% công thức (giữ nguyên): p_{n+1}=b\,p_n+a\,(1-p_n),\qquad p_\infty=\frac{a}{a+1-b}
.cap Vế trái là tỉ lệ đúng sau thêm một vòng. Vế phải là nơi nó dừng lại nếu ta sửa mãi.
[[/]]

Giới hạn $p_\infty$ là mức mà số bài được cứu vừa bằng số bài bị phá. Số bài được cứu là $a(1-p)$, số bài bị phá là $(1-b)\,p$. Cho hai bên bằng nhau, chuyển vế thành $a=(a+1-b)\,p$, bạn có công thức bên phải. Trong đó không có tỉ lệ đúng ban đầu $p_0$: giới hạn **không phụ thuộc điểm xuất phát**. Vậy nếu mô hình đang đúng nhiều hơn $p_\infty$, mỗi vòng sửa sẽ kéo nó xuống.

:::slow Cùng một mô hình, sao nhóm này lên mà nhóm kia xuống?
Lấy $a=0{,}1$, $b=0{,}8$ và 100 bài. Nếu đang đúng 60 bài, một vòng sửa phá $60\times0{,}2=12$ bài và cứu $40\times0{,}1=4$ bài, còn 52. Nếu đang đúng 30 bài, nó phá 6 và cứu 7, thành 31. Mô hình vẫn vậy. Càng đúng nhiều thì càng có nhiều bài để phá và ít bài để cứu. Hai dòng ấy cân nhau ở khoảng 33 bài.
:::

Ta thử ba mô hình, cùng bắt đầu ở 60%:

- Có thông tin mới, $a=0{,}40$ và $b=0{,}98$: tỉ lệ đúng đi $0{,}748$; $0{,}834$; $0{,}884$, tiến tới $0{,}952$.
- Tự soi và hơi có ích, $a=0{,}15$ và $b=0{,}95$: $0{,}630$; $0{,}654$; $0{,}673$, tiến tới $0{,}750$.
- Tự soi nhưng hay đổi ý, $a=0{,}10$ và $b=0{,}80$: $0{,}520$; $0{,}464$; $0{,}425$, tiến tới $0{,}333$.

Hai trường hợp cuối có $a$ khá gần nhau. Thứ tách chúng ra chủ yếu là $b$, khả năng không phá bài đúng. Khi giới thiệu một phương pháp tự sửa, người ta thường khoe những bài sai được cứu, tức là $a$. Bạn hãy hỏi thêm về $b$.

M3 còn dạy hỏi thêm chuỗi về giới hạn nhanh hay chậm. Ở đây, sau mỗi vòng, khoảng cách tới $p_\infty$ được nhân với $b-a$, chính là trị riêng thứ hai trong M3. Với mô hình hay đổi ý, $b-a=0{,}7$: khoảng cách từ $0{,}60$ tới $0{,}333$ là $0{,}267$, sau một vòng còn $0{,}187$. Vì thế vòng đầu luôn đổi nhiều nhất, dù theo hướng tốt hay xấu.

## SD9.3 | Hai bài báo nói ngược nhau?

Hai con số ấy giúp gỡ một chỗ rối trong tài liệu, nơi hai kết luận có vẻ chọi nhau. [Self-Refine](https://arxiv.org/abs/2303.17651) báo cáo mức cải thiện trung bình khoảng 20 điểm phần trăm trên bảy nhiệm vụ. [Bài của Huang và cộng sự](https://arxiv.org/abs/2310.01798) lại nói LLM chưa tự sửa được lỗi suy luận khi không có phản hồi từ bên ngoài, có lúc điểm còn giảm.

Nhìn qua $a$ và $b$ thì cả hai có thể cùng đúng. Phần lớn nhiệm vụ của Self-Refine là viết và chỉnh văn, nơi đọc lại là dễ thấy chỗ nào chưa ổn, nên $a$ lớn và $b$ gần 1. Với toán thì khác. Một lời giải sai trông vẫn hợp lý trong mắt chính người viết ra nó, nên $a$ nhỏ.

Từ đó ta có một câu để tự hỏi trước khi bật tính năng tự sửa: ở lần đọc thứ hai, mô hình có **thông tin mới** nào không? Kết quả chạy test, một trang tra cứu, hay một thước đo rõ ràng đều là thông tin mới. Câu "hãy kiểm tra lại" thì không.

## SD9.4 | Cùng số tiền, nên sửa hay nên hỏi thêm?

Dù tự sửa có lợi, nó vẫn phải thắng được phương án rẻ nhất: hỏi lại nhiều lần rồi bỏ phiếu. Muốn công bằng, ta so ở cùng số lần gọi mô hình. Lần gọi đầu cho ra bài gốc. Mỗi vòng sửa tốn thêm hai lần, một để phê bình và một để viết lại. Vậy 5 lần gọi mua được hai vòng sửa, hoặc 5 phiếu độc lập. Lấy mô hình đúng 60% và trường hợp tự soi hơi có ích:

- 3 lần gọi: sửa được $0{,}630$, bỏ phiếu được $0{,}648$.
- 5 lần gọi: $0{,}654$ và $0{,}683$.
- 11 lần gọi: $0{,}701$ và $0{,}753$.

Bỏ phiếu thắng ở cả ba mức, lại còn chạy song song được. Nhưng nó có hai điểm yếu.

Thứ nhất, như [SD6](lesson:sd-decisions) đã chỉ ra, nó khuếch đại xu hướng sẵn có: với đề chỉ có hai đáp án mà mô hình đúng 40%, 11 phiếu kéo tỉ lệ đúng xuống còn $0{,}247$.

Thứ hai, phép tính trên giả định các phiếu độc lập. Lab thử một tình huống trong đó 35% số đề khiến mô hình thường xuyên nghiêng về cùng một đáp án sai. Khi ấy 11 phiếu chỉ được $0{,}65$, trong khi công thức hứa $0{,}75$. Phần hụt đó cho bạn biết các mẫu lệ thuộc nhau tới đâu.

Lựa chọn còn tùy đề. [Nghiên cứu về chi tiêu lúc suy luận](https://arxiv.org/abs/2408.03314) kết luận rằng cách chia ngân sách tốt nhất phụ thuộc độ khó: đề dễ hơn thì sửa tuần tự hay có lợi, đề khó thì cần nhiều hướng đi song song hơn.

## SD9.5 | Đừng sửa thứ không hỏng

SD9.2 cho thấy $b$ quyết định nhiều chuyện. Cách rẻ nhất để tăng $b$ là đừng đụng vào bài đang ổn. Ta đặt một bộ kiểm tra đứng trước và chỉ gửi đi sửa những bài bị nó đánh dấu. Giả sử nó bắt được 90% bài sai và báo nhầm 5% bài đúng.

Dùng đúng mô hình hay đổi ý ở trên, $a=0{,}10$ và $b=0{,}80$. Sửa mọi bài thì từ $0{,}60$ rơi xuống $0{,}52$. Giờ tính lại khi có bộ kiểm tra. Muốn được cứu, một bài phải đang sai, bị đánh dấu, rồi được sửa đúng: $0{,}4\times0{,}9\times0{,}1=0{,}036$. Muốn bị phá, nó phải đang đúng, bị báo nhầm, rồi bị sửa hỏng: $0{,}6\times0{,}05\times0{,}2=0{,}006$. Kết quả là $0{,}6+0{,}036-0{,}006=0{,}63$. Cùng mô hình, cùng câu lệnh sửa, mà từ giảm thành tăng.

Nhìn bằng hai con số của ta, bộ kiểm tra hạ $a$ chút ít, còn $0{,}9\times0{,}1=0{,}09$, và nâng $b$ lên $1-0{,}05\times0{,}2=0{,}99$. Nếu hai số ấy giữ nguyên qua các vòng, giới hạn nhảy từ $0{,}333$ lên $0{,}09/(0{,}09+0{,}01)=0{,}9$.

Bộ kiểm tra không cần thông minh. Đơn vị có khớp không? Đáp án có phải số nguyên như đề đòi không? Mã có chạy không? Mỗi phép thử như vậy bảo vệ các bài đúng mà không cần mô hình hiểu thêm điều gì.

[[22 anim]]
% scene=bestofn id=anim-sd-refinement-2
[[/]]

## SD9.6 | Tự đo trong một buổi

Bạn có thể làm phép đo này ngay với mô hình của mình. Lấy 200 đề có đáp án, chạy một lần, rồi cho sửa một vòng. Xếp mỗi bài vào một trong bốn ô: sai thành đúng, sai vẫn sai, đúng vẫn đúng, đúng thành sai. Hai ô đầu cho bạn $a$, hai ô sau cho bạn $b$, và từ đó ra $p_\infty$. Nhớ rằng $b$ chỉ được đo trên những bài ban đầu đúng, nên khi tính sai số chuẩn $\sqrt{b(1-b)/n}$, $n$ là số bài ấy, nhỏ hơn 200.

Nếu $p_\infty$ thấp hơn mức hiện tại, bạn vừa tiết kiệm được công xây cả một tính năng. Nếu cao hơn, hãy đo lại ở vòng hai. Khi $a$ giảm mạnh, tức là các bài dễ sửa đã hết, mô hình hai con số không còn đúng cho các vòng sau và giới hạn thật sẽ thấp hơn tính toán. Lúc báo cáo, hãy đưa đủ bốn ô. Tăng ròng 3 bài có thể là cứu 3 và không phá bài nào, cũng có thể là cứu 20 và phá 17.

## SD9.7 | Học song song với các khóa và sách khác

Nếu bạn đang theo một khóa lớn hoặc một cuốn sách, bản đồ sau cho biết phần nào ở đây khớp với phần nào ở đó.

- **[CS285 của Berkeley](https://rail.eecs.berkeley.edu/deeprlcourse/)**: học bắt chước và policy gradient ở R1–R4, actor-critic ở R10, Q-learning ở R7–R9 và [R20](lesson:rl-dqn-family), RL có mô hình ở R15, offline RL ở O1–O9, thăm dò ở [R18](lesson:rl-exploration), RL cho LLM ở [R27](lesson:rl-llm-algorithms).
- **[CS8803 của Georgia Tech, mùa xuân 2026](https://cocoxu.github.io/CS8803-LLM-spring2026/)**: MoE ở [MX1–MX5](lesson:moe-origins), mô hình ngôn ngữ diffusion ở [D1–D5](lesson:g7-diffusion), tự chơi và tự ra đề ở [SI4](lesson:rsi-self-proposing), chi tiêu lúc suy luận ở chính bài này.
- **[Build a Large Language Model From Scratch](https://github.com/rasbt/LLMs-from-scratch)**: attention ở F6, khối Transformer ở F7, huấn luyện ở LM1–LM4, SFT ở SF1–SF4.
- **Build a Reasoning Model From Scratch**: chương 3 về đánh giá, chương 4 về lấy nhiều mẫu, chương 5 ứng với bài này, chương 6 và 7 về GRPO ứng với [bài 2](lesson:grpo), chương 8 về chưng cất ứng với KD1–KD5.

Với hai cuốn sách, khóa này chỉ dẫn tới kho mã và trang chính thức, không dùng các bản PDF đăng lại ở nơi khác.

[[29 code]]
.title SD9 · Tự sửa và bỏ phiếu trên cùng ngân sách
.prompt Tính tay hai vòng đầu của trường hợp $a=0{,}15$, $b=0{,}95$ và giới hạn của nó, rồi mới chạy. Sau đó thử tìm $a$ nhỏ nhất, giữ $b=0{,}95$, để 5 lần gọi cho tự sửa thắng bỏ phiếu.
.explain Các giá trị $a$, $b$, $p$ đều là số tự đặt để thấy cơ chế, chưa phải kết quả đo trên mô hình nào. Phần cuối mô phỏng 4000 đề có lỗi lệ thuộc, nên hai con số $0{,}60$ và $0{,}65$ có chút sai số ngẫu nhiên.
[[/]]

[[30 conceptlab]]
% model=calibration id=clab-sd-refinement
.lens Một mô hình nói chắc 90% mà chỉ đúng 60% thì tự hỏi "có chắc không" chẳng thêm được thông tin gì. Hãy chỉnh cho độ tự tin khớp với tỉ lệ đúng.
[[/]]

[[31 summary]]
.items
- Sửa nhiều vòng thì tỉ lệ đúng tiến về một giới hạn chỉ do $a$ và $b$ quyết định, bất kể ban đầu mô hình giỏi hay dở.
- Với toán, nếu vòng sau không có thông tin gì mới thì tự sửa thường không giúp được.
- Đặt một bộ kiểm tra rẻ phía trước để những bài đang đúng không bị đụng tới.
[[/]]

[[32 reflist]]
[[/]]

[[33 quiz]]
.qs
Q: $a=0{,}10$ và $b=0{,}80$. Nếu cứ sửa mãi, tỉ lệ đúng tiến về đâu?
*A) 33%
B) 80%
C) 60%
D) 10%
E: $p_\infty=0{,}1/(0{,}1+0{,}2)\approx0{,}333$. Xuất phát từ mức nào cũng về đó.

Q: Mô hình đang đúng 60%, giới hạn khi tự sửa là 75%. Có nên bật tự sửa không?
A) Có, vì giới hạn cao hơn mức hiện tại
*B) Có thể, nhưng phải so với bỏ phiếu ở cùng chi phí
C) Không, vì tự sửa luôn phá bài đúng
D) Chỉ khi $b=1$
E: Tự sửa sẽ giúp, nhưng trong lab bỏ phiếu vẫn cao hơn ở cả 3, 5 và 11 lần gọi. Có lợi chưa chắc đã là lựa chọn tốt nhất.

Q: Điều gì phân biệt trường hợp tự sửa giúp nhiều với trường hợp nó gây hại?
*A) Vòng sau có thông tin mới, hoặc lỗi dễ nhận ra khi đọc lại
B) Mô hình được chạy trên GPU mạnh hơn
C) Prompt yêu cầu sửa được viết dài hơn
D) Mô hình có nhiều lớp hơn
E: Kết quả test là thông tin mới. Câu "kiểm tra lại đi" không cho mô hình biết thêm điều gì, nên nó chỉ có thể đoán lại.

Q: Đề có hai đáp án, mỗi phiếu đúng với xác suất $0{,}4$. Bỏ 11 phiếu độc lập thì kết quả ra sao?
A) Khoảng 60%
B) Vẫn 40%
*C) Khoảng 25%, tệ hơn hỏi một lần
D) Khoảng 75%
E: Đa số khuếch đại bên đang chiếm ưu thế, mà ở đây bên đó là đáp án sai.

Q: Ở một số đề, mọi phiếu cùng nghiêng về một đáp án sai. Công thức giả định độc lập sẽ thế nào?
A) Dự đoán thấp hơn thực tế
B) Vẫn đúng
C) Cho ra số âm
*D) Dự đoán cao hơn thực tế
E: Phiếu lệ thuộc không triệt tiêu lỗi của nhau. Trong lab, công thức hứa $0{,}75$ còn thực tế chỉ được $0{,}65$.

Q: Vẫn mô hình hay đổi ý, thêm bộ kiểm tra bắt 90% bài sai và báo nhầm 5% bài đúng. Từ 60%, tỉ lệ đúng sau một vòng là bao nhiêu?
A) 60%
*B) 63%
C) 90%
D) 52%
E: Cứu được $0{,}036$ và chỉ phá $0{,}006$. Số 52% là khi sửa mọi bài, không có bộ kiểm tra.

[[/]]
