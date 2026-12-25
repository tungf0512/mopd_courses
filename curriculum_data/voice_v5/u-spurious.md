@lesson u-spurious | U5 | Phần thưởng thực sự dạy model điều gì? — Spurious Rewards
@sig meaning.p.analogy.h3.viz.p.anim.conceptlab.h3.p.key.h3.ul.p.code.warn.h3.ol.summary.reflist.h3.p.h3.p.reflist.p.h3.p.p.quiz
@title
Phần thưởng thật sự dạy mô hình điều gì?
@short
Phần thưởng "giả"
@lede
Nếu ta thưởng cho mô hình hoàn toàn ngẫu nhiên, hoặc tệ hơn, thưởng cho đáp án SAI, thì chuyện gì xảy ra? Câu trả lời khiến cộng đồng phải xem lại nhiều kết quả RLVR trước đó.
@studio
- Kể lại kết quả Spurious Rewards cho một bạn chưa đọc bài báo, sao cho bạn ấy không hiểu nhầm thành "phần thưởng nào cũng như nhau". Bạn sẽ dùng ví dụ nào để giải thích vì sao Qwen được lợi còn Llama thì không?
- Từ bài toán hai hành động A đúng, B sai, tự lập luận vì sao phần thưởng xáo trộn ngẫu nhiên có trung bình tác động bằng 0. Rồi liệt kê những giả định bị phá vỡ trong một lần chạy GRPO thật.
- Một nhóm công bố phương pháp mới giúp Qwen tăng 15 điểm trên MATH. Dựa vào danh sách kiểm tra trong bài, hãy chọn ba thí nghiệm bạn sẽ yêu cầu trước, và nói trước kết quả nào khiến bạn tin họ.
@body

[[0 meaning]]
.why Nếu phần thưởng ngẫu nhiên cũng làm điểm tăng, thì việc điểm tăng chưa cho bạn biết phương pháp của mình có tác dụng. Bài này rèn một thói quen nghiên cứu rất đáng giá trong RLVR: luôn có một **đối chứng** đủ mạnh trước khi kết luận.
.learn
- Hiểu kết quả Spurious Rewards, và vì sao nó chỉ thấy rõ ở một họ mô hình.
- Biết khi nào các tín hiệu không cần đáp án, như bỏ phiếu đa số, đáng tin.
- Dùng một danh sách kiểm tra để xác thực một cải tiến RLVR.
.pre C1 về giới hạn của RLVR, VR6 về cách đánh giá, U4 về việc khen làm đậm thêm token vốn đã mạnh. M2.5 về chuyện thử nhiều lần thì thế nào cũng có lần thắng nhờ may.
.next U6 vì so công thức huấn luyện ở nhiều mức chi phí cũng cần đối chứng. SI2 về bộ lọc nhầm ngẫu nhiên và nhầm có hệ thống, D5 về cả quy trình nghiên cứu.
[[/]]

Chương C1 để lại một câu hỏi: RLVR có thật sự mở rộng năng lực suy luận, hay chỉ giúp mô hình lấy mẫu trúng những lời giải nó vốn đã biết? Bài **"Spurious Rewards: Rethinking Training Signals in RLVR"** (Shao và cộng sự, 2025) thử trả lời bằng một thí nghiệm táo bạo. Họ giữ nguyên quy trình huấn luyện, chỉ thay phần thưởng đúng bằng những phần thưởng vô nghĩa, rồi xem điểm có còn tăng không.

:::analogy Lời khen ngẫu nhiên
Một học sinh vốn hay giải toán bằng cách lập bảng tính, và cách đó khá hiệu quả. Cô giáo khen ngẫu nhiên, chẳng cần biết bài đúng hay sai. Mỗi lần được khen, em lại tự tin dùng cách quen thuộc nhiều hơn, và điểm tăng lên. Lời khen không dạy em điều gì mới. Nó chỉ làm một thói quen tốt sẵn có xuất hiện thường xuyên hơn.
:::

## U5.1 | Thưởng ngẫu nhiên mà điểm vẫn tăng

[[4 viz]]
[[/]]

Mô hình là Qwen2.5-Math-7B, bài kiểm tra là MATH-500. Khi thưởng theo đáp án đúng, điểm tăng $29{,}1$. Đó là mốc để so. Thưởng **ngẫu nhiên**, điểm vẫn tăng $21{,}4$. Thưởng cho nhãn sai, điểm tăng $24{,}1$. Chỉ kiểm tra định dạng, điểm tăng $13{,}8$. Lấy $21{,}4$ chia cho $29{,}1$, ta thấy phần thưởng ngẫu nhiên đạt được gần ba phần tư mức cải thiện, dù nó không hề mang thông tin đúng hay sai.

[[6 anim]]
% scene=goodhart id=anim-u-spurious-1
.lens Hai đường tách nhau từ lúc nào? Cũng như trong bài, một con số đẹp lên chưa cho biết mô hình đang học đúng điều bạn muốn.
[[/]]

[[7 conceptlab]]
% model=goodhart id=u-spurious-lab-1
.lens Kéo cho điểm đo tăng đều rồi theo dõi lợi ích thật. Tìm vị trí mà điểm đo vẫn đang lên trong khi lợi ích thật đã quay đầu.
[[/]]

## U5.2 | Vì sao chỉ một họ mô hình được lợi?

Đem các phần thưởng "giả" ấy sang Llama3 hay OLMo2, chúng thường **không giúp được gì**. Vậy phải tìm lời giải thích ở Qwen2.5-Math. Tác giả thấy mô hình này mang từ pretraining một thói quen đặc biệt: **suy luận bằng code**, tức là viết code Python ngay trong lời giải dù không có ai chạy đoạn code đó. Sau RLVR, tỉ lệ lời giải kiểu này tăng từ $65\%$ lên hơn $90\%$, kể cả khi phần thưởng là ngẫu nhiên. Mà với Qwen2.5-Math, lời giải viết kiểu code lại hay đúng hơn. Thói quen được khuếch đại, thế là điểm tăng theo.

Giả thuyết của nhóm là khi phần thưởng không cho thông tin gì, RLVR vẫn có thể "đánh thức" những cách suy luận tốt đã học từ trước. Còn một chỗ chưa ổn: phần thưởng không cho thông tin thì cái gì khuếch đại thói quen?

:::key Phần thưởng ngẫu nhiên lấy đâu ra tín hiệu?
Phần thưởng hoàn toàn ngẫu nhiên thì tính trung bình, gradient đáng lẽ phải bằng 0: lúc khen, lúc chê, bù trừ cho nhau. Tác giả ngờ rằng phép cắt trong GRPO làm hỏng sự bù trừ ấy, và nghiêng về phía củng cố những hành vi mô hình vốn đã hay làm. Mô hình có sẵn thói quen tốt thì "thưởng ngẫu nhiên" hóa ra khuếch đại thói quen tốt. Đây vẫn là giả thuyết đang được nghiên cứu tiếp.
:::

:::slow Phép cắt thì liên quan gì tới chuyện bù trừ?
Hình dung một token được tung xu để thưởng, 100 lần. Khoảng 50 lần nó bị kéo lên, 50 lần bị kéo xuống, lực như nhau, nên cộng lại gần bằng 0. Nhưng [R4.5](lesson:rl-ppo) đã cho thấy phép cắt chỉ chặn một chiều: token đã vượt trần thì lần khen bị bỏ, còn lần chê vẫn có lực. Hai phe không còn đủ quân như nhau, và phần dư đẩy mô hình đi đâu đó. Đi về đâu thì tùy từng token đang ở phía nào của khoảng cắt.
:::

## U5.3 | Học khi không có đáp án đúng

Nếu tín hiệu yếu cũng có ích cho một mô hình đủ giỏi, ta thử nghĩ xa hơn: có thể bỏ hẳn đáp án đúng không? Có mấy hướng đang được thử:

- **Bỏ phiếu đa số (TTRL):** sinh nhiều câu trả lời, lấy đáp án xuất hiện nhiều nhất làm "nhãn giả", rồi thưởng cho các câu trùng với nó. Không cần nhãn, nên dùng được ngay cả lúc kiểm tra.
- **RL với một ví dụ duy nhất (1-shot RLVR):** huấn luyện trên đúng một bài toán mà vẫn làm tốt lên ở nhiều bài khác.
- **Tối thiểu hóa entropy (như EMPO):** thưởng cho những câu trả lời mà mô hình tự nhất quán. Cách này cố ý làm điều mà cả bài U4 tìm cách kìm lại.

Các cách này có chung một điều kiện: mô hình phải khá giỏi sẵn. Tin vào số đông của chính mình chỉ có lợi khi số đông ấy đúng, như [SD6](lesson:sd-decisions) đã lập luận bằng luật số lớn: đáp án phổ biến nhất mà sai thì thêm phiếu chỉ làm nó sai chắc hơn. Hãy tự kiểm tra trong bài tập dưới đây.

[[14 code]]
.title Nhãn từ bỏ phiếu đa số đáng tin đến đâu?
.prompt Mỗi câu trả lời đúng với xác suất $p$. Nếu sai, nó rơi ngẫu nhiên vào 1 trong 5 đáp án sai. Sinh 16 câu, lấy đáp án phổ biến nhất làm nhãn.

Nhãn này trùng đáp án đúng với xác suất bao nhiêu khi $p$ là $0{,}2$, $0{,}3$ và $0{,}5$? Đoán trước rồi hãy chạy.
.explain Khi mô hình chỉ đúng $20\%$ mỗi lần, nhãn bỏ phiếu đúng khoảng $34\%$. Tức là phần lớn thời gian ta đang thưởng cho đáp án sai. Với $p=0{,}5$, nhãn đúng tới gần $98\%$.

Kết quả đẹp như vậy còn nhờ các đáp án sai bị phân tán. Nếu mô hình hay mắc cùng một lỗi, phe sai sẽ dồn phiếu. Thêm một chi tiết: khi hòa phiếu, `argmax` ở đây luôn chọn đáp án đúng vì nó có số thứ tự nhỏ nhất, nên các con số bị đẩy lên. Nếu bốc thăm khi hòa, $34\%$ chỉ còn khoảng $26\%$.
[[/]]

:::warn Hai cái bẫy khi đọc kết quả RLVR
**Chỉ thử trên một họ mô hình.** Kết quả có ở mỗi Qwen có thể nói về Qwen nhiều hơn là nói về thuật toán.

**Nhiễm dữ liệu.** Một nghiên cứu khác ("Reasoning or Memorization?", 2025) cho rằng một phần mức tăng trên Qwen có thể do mô hình đã "thấy" các bài benchmark trong pretraining, và RLVR chỉ giúp nó nhớ lại.
:::

## U5.4 | Danh sách kiểm tra trước khi tin một cải tiến

Gom lại những gì vừa thấy, đây là sáu việc nên làm khi bạn, hoặc một bài báo, nói rằng phương pháp mới giúp RLVR tốt hơn:

1. **Đối chứng bằng phần thưởng ngẫu nhiên.** Chạy cùng cấu hình với phần thưởng ngẫu nhiên. Phương pháp của bạn phải vượt rõ mức tăng này.
2. **Thử trên nhiều họ mô hình.** Ít nhất hai họ, ví dụ Qwen và Llama. Hiệu ứng chỉ có ở một họ thường phản ánh pretraining của họ đó.
3. **Kiểm tra nhiễm dữ liệu.** Dùng benchmark ra đời sau mốc dữ liệu của mô hình, hoặc so điểm theo thời gian công bố câu hỏi (Bài A6.6).
4. **Nhìn cả đường pass@k.** Nếu pass@1 tăng mà pass@k với $k$ lớn lại giảm, mô hình có vẻ đang dồn xác suất vào vài cách giải quen thuộc. Đây là manh mối trong điều kiện đã đo, chưa phải lời kết về giới hạn năng lực (Chương C1).
5. **Nhiều seed và khoảng tin cậy.** RL rất nhiễu (Bài F1.7, M2).
6. **Đọc mẫu.** Xem thói quen nào đang được khuếch đại, như chuyện suy luận bằng code ở Qwen2.5-Math.

[[18 summary]]
.items
- Trên Qwen2.5-Math, phần thưởng ngẫu nhiên hay nhãn sai cũng làm điểm tăng gần tới mức của phần thưởng đúng. Trên Llama3 hay OLMo2 thì thường không.
- Tín hiệu không cần đáp án, như bỏ phiếu đa số, chỉ đáng tin khi mô hình đã khá giỏi và các lỗi sai không trùng nhau.
- Trước khi tin một cải tiến RLVR: có đối chứng ngẫu nhiên, nhiều họ mô hình, kiểm tra nhiễm dữ liệu, xem cả đường pass@k, chạy nhiều seed, và đọc mẫu.
[[/]]

[[19 reflist]]
[[/]]

## U5.5 | Mô hình đang tối ưu phần thưởng hay đang học làm toán?

Hai chuyện này có thể đi cùng nhau rồi tách ra lúc nào không hay. Cứ hình dung phần thưởng luôn bằng 1 cho câu nào đúng định dạng. Độ chính xác thật có thể vẫn tăng, vì mô hình khám phá khác đi hoặc vì bộ đọc đáp án giờ đọc được nhiều câu hơn. Kết luận "vậy thì nhãn đúng vô ích" là đi quá xa.

Để hỏi cho đúng, hãy chấm bằng đáp án thật sau huấn luyện, đừng dùng lại phần thưởng đã huấn luyện. Rồi giữ nguyên tập prompt, ngân sách token, checkpoint xuất phát và bộ chấm, chỉ đổi phần thưởng giữa các nhánh: đúng, đảo ngược, ngẫu nhiên, chỉ định dạng. Ở mỗi nhánh, ghi thêm độ dài, entropy, tỉ lệ câu mà bộ đọc đáp án chấp nhận, và dấu hiệu nhiễm dữ liệu.

Nếu hiệu ứng chỉ có ở một họ mô hình nền, lời giải thích của bạn phải nhắc tới năng lực sẵn có và dữ liệu pretraining của họ đó. Phép thử nghiêm khắc nhất là đổi sang những bài có quy tắc hoặc số liệu hoàn toàn mới, nơi không thể đoán mò bằng định dạng, rồi xem lợi ích có còn không.

## U5.6 | Học cùng video của Nathan Lambert

Hãy chọn video ứng với phần bạn đang học. Thử tự trả lời câu hỏi bên dưới trước khi xem, rồi quay lại đối chiếu với các con số trong bài.

[[24 reflist]]
[[/]]

**Xem để:** hiểu reward hacking qua một phép đo nằm ngoài phần thưởng dùng để huấn luyện. **Tự hỏi:** một bộ chấm viết bằng quy tắc cứng, chạy lần nào cũng ra cùng kết quả, có thể chấm nhầm câu sai thành đúng theo những cách nào?

## U5.7 | Cùng tỉ lệ khen, khác hẳn thông tin

Ở U5.2 ta nói phần thưởng ngẫu nhiên thì khen chê bù nhau. Bài toán nhỏ nhất có thể cho thấy vì sao: hành động A đúng, B sai, phần thưởng là 0 hoặc 1. Bây giờ xáo trộn các phần thưởng một cách độc lập, sao cho tỉ lệ được thưởng vẫn y nguyên. Nhìn vào thống kê phần thưởng, hai bản giống hệt nhau. Nhưng ở bản xáo trộn, được thưởng hay không chẳng còn liên quan gì tới việc chọn A hay B, nên hiệp phương sai giữa phần thưởng và hướng cập nhật bằng 0 khi lấy trung bình. Mô hình không có gì để học. Đây vẫn là lý do baseline ở [R3](lesson:rl-pg) trừ đi mà không làm lệch gradient: một con số không phụ thuộc hành động thì trung bình không đẩy về đâu cả.

Vậy nếu một lần chạy thật với phần thưởng nhiễu vẫn tiến bộ, hãy đi tìm chỗ thông tin rò vào: còn mối tương quan nào sót lại không, cách lấy mẫu, chuẩn hóa, phép cắt, hay phân phối dữ liệu huấn luyện? Chỉ nhìn tỉ lệ câu được thưởng thì không trả lời được.

Khi bộ chấm của bạn có nhiễu, một bộ đối chứng tốt gồm ba nhánh cùng prompt, cùng ngân sách, cùng trọng số ban đầu: phần thưởng từ đáp án chuẩn, phần thưởng từ bộ chấm đang dùng, và nhãn xáo trộn theo quy trình đã ghi trước. Báo cáo khoảng tin cậy theo seed huấn luyện, và chấm lại bằng một bộ chấm độc lập.

:::far Hai kiểu chấm nhầm, hai kết cục
Nhiễu xáo trộn là loại nhiễu hiền. Đáng sợ hơn là khi bộ chấm luôn nhầm cùng một kiểu câu sai, vì mô hình sẽ học đúng cách sinh ra kiểu câu ấy. [SI2](lesson:rsi-self-training) tính tận nơi hai trường hợp này qua nhiều vòng tự huấn luyện: bộ lọc nhầm ngẫu nhiên vẫn đưa tỉ lệ đúng lên cao, còn một lỗ hổng nhỏ mà cố định thì lớn dần cho tới khi lấn át lời giải đúng. Vì vậy, đo tỉ lệ nhầm xong hãy xem nó nhầm vào đâu.
:::

[[29 quiz]]
.qs
Q: Đối chứng nào nên chạy để biết một cải tiến RLVR có thật sự hiệu quả?
A) So với mô hình nền là đủ
*B) Chạy cùng cấu hình với phần thưởng ngẫu nhiên, trên nhiều họ mô hình, và chỉ tin phần tăng vượt rõ đối chứng
C) Tăng số bước huấn luyện cho tới khi điểm bão hòa
D) Lặp lại trên một mô hình lớn hơn cùng họ
E: So với mô hình nền thì phần thưởng ngẫu nhiên cũng trông như một cải tiến lớn: ở Qwen2.5-Math nó đã tăng hơn 20 điểm.

Q: Kết quả chính của bài báo Spurious Rewards là gì?
A) Phần thưởng ngẫu nhiên luôn vô dụng
*B) Trên Qwen2.5-Math, phần thưởng ngẫu nhiên hay nhãn sai cũng làm điểm tăng mạnh, gần tới mức của phần thưởng đúng, nhưng thường không lặp lại trên Llama3 hay OLMo2
C) RLVR không hoạt động với mô hình nào
D) Chỉ cần thưởng định dạng là thay được đáp án đúng
E: Hiệu ứng phụ thuộc mạnh vào thói quen mô hình có sẵn từ pretraining. Thưởng định dạng chỉ tăng $13{,}8$ điểm so với $29{,}1$ của phần thưởng đúng.

Q: Thói quen nào của Qwen2.5-Math được RLVR khuếch đại?
A) Viết câu trả lời thật ngắn
*B) Suy luận bằng code: viết code trong lời giải dù không chạy, tăng từ $65\%$ lên hơn $90\%$
C) Chuyển sang trả lời bằng tiếng Trung
D) Từ chối những câu hỏi khó
E: Với mô hình này, lời giải kiểu code hay đúng hơn, nên làm nó xuất hiện nhiều hơn thì điểm tăng.

Q: Khi nào nhãn từ bỏ phiếu đa số đáng tin?
A) Khi mô hình còn rất kém, vì nhiều phiếu sẽ bù cho nhau
*B) Khi mô hình đã khá giỏi và các đáp án sai phân tán
C) Không bao giờ
D) Khi mỗi prompt chỉ có một câu trả lời
E: Phe đúng chỉ cần đông hơn từng phe sai. Với $p=0{,}2$, đáp án nhiều phiếu nhất thường vẫn sai; với $p=0{,}5$ và lỗi sai rải ra năm hướng, nó gần như luôn đúng.
[[/]]
