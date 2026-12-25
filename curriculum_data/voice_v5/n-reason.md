@lesson n-reason | N6 | Reasoning LLM: từ chain-of-thought tới mô hình "suy nghĩ" bằng RL
@sig meaning.p.h3.p.anim.conceptlab.h3.mathdeep.p.h3.ul.anim.h3.ul.key.viz.gpulab.summary.reflist.h3.p.reflist.p.p.h3.p.p.h3.p.quiz
@title
Reasoning LLM: từ chain-of-thought tới mô hình "suy nghĩ" bằng RL
@short
Reasoning LLM
@lede
Bảo mô hình "nháp ra giấy" trước khi trả lời, nó thường giải toán khá hơn hẳn, dù không một trọng số nào thay đổi. Phần giỏi thêm ấy đến từ đâu, và làm sao huấn luyện để mô hình tự biết nháp?
@studio
- Một bạn nói: "Mô hình viết càng dài thì càng thông minh." Hãy giải thích phần đúng trong câu này, rồi đưa một tình huống mà viết dài hơn hoặc thử nhiều lần hơn vẫn không giúp được gì.
- Giả sử mô hình ra đáp án đúng với xác suất 40%, phần còn lại rải đều cho sáu đáp án sai. Tự lý luận xem bỏ phiếu nhiều lần có giúp không. Đổi lại thành một đáp án sai chiếm 45% thì sao?
- Bạn có ngân sách cố định cho mỗi câu hỏi và hai mô hình để chọn. Hãy thiết kế thí nghiệm tách riêng hai câu: huấn luyện thêm giúp bao nhiêu, và nghĩ lâu hơn lúc trả lời giúp bao nhiêu? Kết quả nào sẽ bác bỏ dự đoán của bạn?
@body

[[0 meaning]]
.why Có nhiều cách làm mô hình giải bài tốt hơn: viết các bước ra, thử nhiều lần rồi bỏ phiếu, nghĩ lâu hơn, hoặc huấn luyện thêm bằng RL và distillation. Bài này giúp bạn hiểu mỗi cách lấy sức mạnh từ đâu, và so chúng cho công bằng với cùng thước đo và cùng ngân sách.
.learn
- Giải thích vì sao chain-of-thought giúp được mô hình.
- Hiểu self-consistency và hai kiểu tăng tính toán lúc trả lời.
- Kể lại con đường từ o1, DeepSeek-R1 tới distillation và s1.
.pre N5 về cách một LLM sinh từng token; VR1 và chương 2 về RL với phần thưởng kiểm chứng được; M1 về xác suất thử nhiều lần.
.next C1 đo xem RLVR mở rộng năng lực tới đâu; U1 tới U19 về các cải tiến và tranh luận quanh thuật toán; A1 tới A6 về độ khó của đề, chia công cho từng bước và agent.
[[/]]

Hỏi bạn $17\times24$ và bắt trả lời ngay trong một giây, bạn dễ sai. Cho bạn tờ giấy nháp, bạn viết $17\times20=340$, $17\times4=68$, cộng lại được $408$. Bạn không giỏi lên trong mấy giây ấy, bạn chỉ được dùng thêm bước tính và có chỗ ghi lại. Reasoning model khai thác đúng ý này, bằng cách dùng thêm token hoặc thêm lượt thử. Dài hơn chỉ cho biết đã tốn thêm bao nhiêu công, còn đúng hay sai vẫn phải chấm riêng.

## N6.1 | Chain-of-thought: viết các bước ra

Wei và cộng sự (2022) thử một việc rất đơn giản: đưa vào prompt vài ví dụ có **lời giải từng bước** thay vì chỉ có đáp án. Các mô hình đủ lớn giải toán tốt hơn hẳn. Cùng năm đó, Kojima và cộng sự thấy rằng chỉ cần thêm câu "Let us think step by step" cũng đã có tác dụng. Cách này được gọi là chain-of-thought, viết tắt là CoT.

Vì sao lại hiệu quả? Có hai cách hiểu, và chúng bổ sung cho nhau. Thứ nhất, mỗi token sinh ra là một lần chạy qua toàn bộ mạng, nên **viết dài hơn nghĩa là được tính toán nhiều hơn** trước khi chốt đáp án. Trả lời ngay thì cả bài toán phải giải xong trong vài lần chạy. Thứ hai, các kết quả trung gian được **ghi lại** trong ngữ cảnh. Nhờ attention, token sau đọc lại được con số $340$, thay vì phải tính lại hay giữ nó "trong đầu".

[[4 anim]]
% scene=escape id=anim-n-reason-1
.lens Khi dạy mô hình suy luận bằng RL, đường học thường nằm ngang rất lâu ở đoạn đầu. Đổi xác suất giải đúng lúc ban đầu và xem phải chờ bao lâu đường ấy mới vọt lên.
[[/]]

[[5 conceptlab]]
% model=bestofn id=n-reason-lab-1
.lens Tăng số lần thử và xem cơ hội có ít nhất một lần đúng. Phép tính này giả định các lần thử độc lập, và có một nhóm câu mô hình không bao giờ giải được. Thử thêm có cứu được nhóm ấy không?
[[/]]

## N6.2 | Thử nhiều lần rồi bỏ phiếu

Nếu nháp một lần đã có ích, sao không nháp tám lần rồi xem đáp án nào xuất hiện nhiều nhất? Đó là **self-consistency**. Có vẻ lạ khi một mô hình hay sai lại đúng nhờ hỏi đi hỏi lại chính nó, nên ta xem một ví dụ. Giả sử mỗi lần thử, mô hình ra đáp án đúng với xác suất 40%, và 60% còn lại rải đều cho sáu đáp án sai khác nhau, mỗi đáp án 10%. Hỏi một lần thì mô hình sai nhiều hơn đúng. Hỏi thật nhiều lần thì đáp án đúng gần như chắc chắn dẫn đầu về số phiếu, vì các lỗi sai mỗi lần một kiểu.

:::slow Đúng có 40% mà sao bỏ phiếu vẫn thắng?
Hỏi mười lần và giả sử phiếu chia đúng theo xác suất. Đáp án đúng được 4 phiếu, sáu đáp án sai mỗi cái 1 phiếu. Gộp hết câu sai lại thì chúng thắng, 6 trên 4. Nhưng khi bỏ phiếu không ai gộp chúng lại cả: mỗi đáp án đứng một mình, và 4 hơn 1. Vậy đáp án đúng không cần quá nửa số phiếu, nó chỉ cần đông hơn từng đáp án sai. Khi các câu sai cùng dồn về một chỗ thì lập luận này hỏng.
:::

[[7 mathdeep]]
% công thức (giữ nguyên): \hat a=\arg\max_a\sum_{j=1}^{N}\mathbf1[\operatorname{extract}(r_j)=a],\qquad r_j\sim q_{\mathrm{decode}}(\cdot\mid x)
.name Self-consistency: đếm phiếu cho đáp án cuối
.read
- a_i :: Đáp án cuối rút ra từ lời giải thứ $i$, tức $\operatorname{extract}(r_i)$ trong công thức. Lời giải $r_i$ được sinh theo $q_{\text{decode}}$, gồm cả temperature, top-$p$ và quy tắc dừng.
- \mathbf{1}[a_i=a] :: Bằng 1 nếu lời giải thứ $i$ ra đáp án $a$, ngược lại bằng 0. Cộng lại là số phiếu của $a$.
- \arg\max_a :: Chọn đáp án có nhiều phiếu nhất.
.whole Sinh $N$ lời giải, rút đáp án cuối của từng lời giải, đếm phiếu và lấy đáp án dẫn đầu. Bạn cần quy định trước cách xử lý khi hòa phiếu và khi không đọc được đáp án.
.intuition Có nhiều con đường đúng dẫn về cùng một đáp số, nên phiếu đúng dồn lại. Phiếu sai thường rải rác, nhưng không phải lúc nào cũng vậy. Nếu mô hình có một hiểu lầm quen thuộc và đáp án sai ấy mới là đáp án hay gặp nhất, thì càng bỏ phiếu nhiều càng chắc chắn sai. Lập luận "càng nhiều phiếu càng ổn định" cũng cần các lần thử độc lập với nhau.
.origin Wang và cộng sự (2022, đăng ở ICLR 2023) báo cáo accuracy tăng trên các benchmark họ thử. Đó là kết quả đo được trong các thiết lập ấy, chưa phải một bảo đảm cho mọi mô hình.
[[/]]

Self-consistency là một cách tăng **test-time compute**, tức lượng tính toán lúc trả lời. Nhìn rộng ra thì có hai hướng. Hướng **song song** sinh nhiều lời giải rồi bỏ phiếu, hoặc nhờ một bộ chấm chọn ra bài tốt nhất (best-of-$N$, với ORM chấm kết quả cuối hay PRM chấm từng bước, xem RM6 và A4). Hướng **tuần tự** để mô hình nghĩ dài hơn trong một lời giải duy nhất. Snell và cộng sự (2024) cho thấy ở một số bài toán, chia tính toán khéo theo độ khó của câu hỏi có thể hiệu quả hơn việc chuyển sang một mô hình lớn hơn nhiều lần.

:::far Đếm phiếu là cộng qua mọi con đường
Ta chỉ quan tâm đáp án $a$, còn lời giải $r$ là con đường đi tới nó, một biến ẩn. Xác suất mô hình trả lời $a$ bằng tổng xác suất của mọi lời giải dẫn về $a$, và tỉ lệ phiếu là ước lượng Monte Carlo của tổng ấy. [CL3](lesson:cl-hmm) có đúng cặp việc này: Viterbi tìm một đường mạnh nhất, còn forward cộng mọi đường. Hai việc ấy có thể cho hai đáp án khác nhau, và [SD6](lesson:sd-decisions) dựng một ví dụ như thế.
:::

## N6.3 | Dạy mô hình tự biết nháp

Cả prompt lẫn bỏ phiếu đều tác động từ bên ngoài, còn trọng số vẫn đứng yên. Bước tiếp theo là huấn luyện để mô hình tự nghĩ lâu khi cần. Bốn cột mốc sau kể lại con đường ấy:

- **o1 (OpenAI, 2024)** là mô hình đầu tiên được giới thiệu rộng rãi với khả năng nghĩ lâu trước khi trả lời. OpenAI cho thấy kết quả tăng theo cả lượng tính toán lúc huấn luyện RL lẫn lúc trả lời.
- **DeepSeek-R1 (2025)** công bố cách làm: RL với phần thưởng kiểm chứng được (RLVR) bằng GRPO, trên toán và code (chương 2, C1). Bản R1-Zero chạy RL thẳng từ base model. Nhóm tác giả thấy mô hình bắt đầu tự kiểm tra và quay lui khi chuỗi suy nghĩ dài dần ra; bài U1 có phần phản biện về cách đọc hiện tượng này.
- **Distillation suy luận** dạy mô hình nhỏ bằng những lời giải dài của mô hình lớn, như các bản R1-Distill, và hiệu quả tốt bất ngờ. Điều này khớp với kết luận bạn sẽ đọc ở C1: distillation có thể mở rộng năng lực, còn RLVR chủ yếu làm sắc nét những gì mô hình đã có sẵn.
- **s1 (Muennighoff và cộng sự, 2025)** chỉ dùng SFT trên khoảng 1.000 ví dụ chọn lọc, cộng một mẹo gọi là *budget forcing*. Muốn mô hình nghĩ tiếp thì chèn chữ "Wait", muốn dừng thì chặn lại. Với cách đó, họ thấy độ chính xác tăng khi cho thêm thời gian suy nghĩ.

[[11 anim]]
% scene=groupadv id=anim-n-reason-2
.lens GRPO so mỗi lời giải với trung bình của nhóm. Hãy thử trường hợp cả tám lời giải đều sai: mô hình học được gì từ nhóm đó?
[[/]]

## N6.4 | Những vấn đề còn mở

Điểm benchmark tăng rất nhanh, nhưng khi dùng thật bạn sẽ sớm gặp ba chuyện chưa ai giải quyết trọn vẹn:

- **Nghĩ quá nhiều (overthinking).** Mô hình tốn hàng nghìn token cho một câu dễ, mất cả tiền lẫn thời gian chờ.
- **Lời giải có thật thà không?** Chuỗi suy nghĩ mô hình viết ra chưa chắc phản ánh đúng quá trình tính bên trong. Một lời giải thích trơn tru vẫn có thể được viết ra cho một đáp án có từ trước.
- **Điểm đẹp hơn năng lực thật.** Reward hacking (bài B6) và việc đề benchmark lọt vào dữ liệu huấn luyện (bài U5) đều có thể gây ra chuyện này.

:::key Muốn đi sâu thì đọc bài nào?
Thuật toán huấn luyện GRPO, OPD, MOPD: chương 2 tới 6. Giới hạn của RLVR và cách đo pass@k: C1. Các cải tiến mới nhất: U1 tới U19. Giáo trình theo độ khó, entropy của token và chia công cho từng bước: A1 tới A4. Suy luận với diffusion LLM và "cái bẫy linh hoạt": D4.
:::

[[15 viz]]
% id=passk
[[/]]

[[16 gpulab]]
.goal Với cùng một mô hình, so ba cách trả lời trên 300 bài toán GSM8K: trả lời thẳng, chain-of-thought, và self-consistency với $k$ lời giải. Đo cả độ chính xác lẫn số token phải trả.
.expect Hãy ghi accuracy kèm số token mỗi câu, thời gian, số câu bị cắt giữa chừng và số đáp án không đọc được. CoT và bỏ phiếu có thể giúp hoặc hại tùy mô hình, nên đừng mặc định cột sau phải cao hơn cột trước. Với reasoning model, chế độ trả lời thẳng chỉ có 32 token; hãy xem nó có bị cắt trước khi kịp viết đáp án không.
.map
- N6.1 · Trả lời thẳng vs CoT :: Hai chế độ khác nhau ở cả câu hướng dẫn **và** số token tối đa, nên phần chênh lệch là của cả hai. Muốn biết riêng tác dụng của câu hướng dẫn, chạy thêm một lượt với cùng số token tối đa, rồi đếm số câu bị cắt và số câu không đọc được đáp án.
- N6.2 · Self-consistency :: `SamplingParams(n=k, temperature=0.7)` sinh $k$ lời giải khác nhau trong một lần gọi. `Counter.most_common` làm đúng việc $\arg\max$ trong công thức bỏ phiếu.
- N6.2 · Test-time compute :: Cột "token/cau" cho thấy cái giá: CoT tốn gấp hàng chục lần trả lời thẳng, self-consistency nhân thêm khoảng $k$ lần nữa.
- N6.3 · Mô hình suy luận :: Lệnh thứ hai chạy một bản R1-Distill, mô hình nhỏ học từ các lời giải dài của DeepSeek-R1. Nó nghĩ rất dài nên cần tăng `--max_tokens`.
- Bài S2 · vLLM :: vLLM gom cả 300 prompt vào batch, dùng PagedAttention và KV cache, nên sinh hàng nghìn lời giải chỉ trong ít phút. Hãy cài nó trong một môi trường riêng như bài G0 khuyên.
[[/]]

[[17 summary]]
.items
- Chain-of-thought cho mô hình thêm bước tính trước khi chốt đáp án, và một chỗ để ghi kết quả trung gian.
- Self-consistency chọn đáp án nhiều phiếu nhất. Nó giúp khi lỗi sai rải rác, và gây hại khi mô hình có một lỗi sai quen thuộc.
- RLVR, SFT và distillation đều có thể dạy mô hình suy luận. Khi so sánh, hãy báo kèm số token, số lượt thử và cách chọn đáp án.
- Còn mở: nghĩ quá nhiều, chuỗi suy nghĩ chưa chắc thật thà, reward hacking và dữ liệu benchmark bị lộ.
[[/]]

[[18 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## N6.5 | Học cùng video của Nathan Lambert

Nếu bạn thích nghe giảng hơn đọc, bài giảng dưới đây của Nathan Lambert kể cùng câu chuyện theo một góc khác. Trước khi bấm xem, hãy thử trả lời câu hỏi này đã: cho mô hình thử nhiều lần hơn và thấy điểm tăng, ta có biết được việc *huấn luyện* đã làm nó giỏi hơn không?

[[21 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Khi xem, để ý chỗ tác giả nối hai chuyện lại với nhau: RLVR thay đổi trọng số lúc huấn luyện, còn test-time compute chỉ tiêu thêm sức tính lúc trả lời. Câu hỏi ở trên cũng nằm ở ranh giới ấy: thử nhiều lần hơn làm điểm tăng mà mô hình vẫn y nguyên.

Có hai bài giúp bạn nói về chuyện này chính xác hơn. [SD6](lesson:sd-decisions) phân biệt lời giải hay gặp nhất với đáp án hay gặp nhất, best-of-$N$ và lợi ích kỳ vọng. [SD8](lesson:sd-protocol) cho thấy accuracy và pass@k chỉ có nghĩa khi đi kèm cách sinh, cách đọc đáp án, quy tắc dừng và ngân sách.

## N6.6 | Cùng 400 token: nghĩ dài một lần hay thử bốn lần?

Bạn có 400 token cho mỗi câu hỏi. Có thể để mô hình viết một lời giải dài tối đa 400, hoặc bốn lời giải ngắn tối đa 100 rồi bỏ phiếu. Giả sử cách thứ hai cho bốn đáp án A, B, B, C, và C mới là đáp án đúng. Hỏi "trong bốn lần có lần nào đúng không?" thì câu trả lời là có, nên pass@4 của câu này bằng 1. Nhưng bỏ phiếu lại chọn B, và mô hình trả lời sai. Bạn đã gặp cảnh này ở [VR6](lesson:vr-evaluation), khi bộ chọn luôn lấy câu cuối và bỏ lỡ lời giải nằm ngay trong tập.

Thử nhiều lần chỉ tăng cơ hội đáp án đúng **xuất hiện**. Có nhặt được nó ra hay không là việc của bộ chọn, và điều đó còn tùy phiếu phân bố ra sao, cách đọc đáp án, cách xử lý hòa phiếu, các lần thử có hay mắc cùng một lỗi không. Nếu bộ chọn cũng là một mô hình, hãy cộng cả chi phí của nó vào.

Khi làm thí nghiệm, trước hết hãy quyết định mình đang hỏi gì. Muốn biết nghĩ thêm giúp bao nhiêu, giữ nguyên checkpoint và đổi ngân sách. Muốn biết huấn luyện giúp bao nhiêu, đổi checkpoint và giữ nguyên ngân sách. Prompt, benchmark và cách chấm thì giữ cố định trong cả hai trường hợp. Còn muốn biết lời giải viết ra có thật sự *dẫn tới* đáp án không, bạn cần một thí nghiệm kiểu khác, chẳng hạn sửa một bước giữa chừng rồi xem đáp án có đổi theo. [SD6](lesson:sd-decisions) đi kỹ hơn vào khác biệt giữa "có đáp án đúng" và "chọn được đáp án đúng".

## N6.7 | Ai quyết định nên nghĩ bao lâu?

Nhiều mô hình cho bạn chọn mức nỗ lực thấp hay cao. Dễ tưởng như vậy là mô hình biết tự phân bổ sức, nhưng ở đây có hai năng lực khác nhau. Một là làm đúng mức được yêu cầu: nhận câu hỏi $x$ và mức $e$ rồi sinh câu trả lời theo $p(y\mid x,e)$. Hai là tự chọn mức $e(x)$ cho từng câu, hoặc nghĩ một đoạn rồi quyết định có nghĩ tiếp không. Có năng lực thứ nhất chưa có nghĩa là có năng lực thứ hai.

[KC1](lesson:kc-effort-budgets) có một ví dụ tính tay cho thấy lợi ích của việc chọn khéo. Có 75% câu dễ và 25% câu khó. Mức thấp tốn 1 đơn vị, mức cao tốn 3. Dùng mức thấp cho câu dễ và mức cao cho câu khó thì chi phí trung bình là $0{,}75\times1+0{,}25\times3=1{,}5$, và tỉ lệ đúng đạt $0{,}8$ theo các con số giả định của ví dụ.

Con số đẹp ấy dựa trên việc biết trước câu nào khó. Ngoài đời, bộ phận chọn mức phải tự đoán, sẽ có lúc đoán sai, và bản thân nó cũng tốn tính toán. Cũng để ý rằng $1{,}5$ là mức trung bình: từng câu khó vẫn tốn 3, vượt mức nếu bạn đặt trần $1{,}5$ cho mỗi câu. Vì vậy trước khi nói một mô hình "biết phân bổ sức", hãy đo chất lượng và số token thật trên cùng một bộ câu hỏi, tính luôn chi phí của bộ chọn và của các lượt thử song song, như ở [SD6](lesson:sd-decisions).

[[29 quiz]]
.qs
Q: Không một trọng số nào thay đổi, vậy vì sao chain-of-thought vẫn giúp mô hình giải đúng hơn?
A) Câu hướng dẫn bổ sung những dữ kiện mà đề bài còn thiếu
*B) Mô hình có thêm lượt tính và chỗ ghi kết quả trung gian
C) Mô hình thử nhiều lời giải rồi giữ lại đáp án hay gặp nhất
D) Viết từng bước làm giảm số lượt phải chạy qua mạng
>A) Câu "hãy nghĩ từng bước" không chứa dữ kiện nào về bài toán. Mọi con số cần dùng vẫn chỉ nằm trong đề.
>C) Đây là self-consistency, cần nhiều lời giải cho cùng một câu hỏi. Chain-of-thought giúp được ngay trong một lời giải duy nhất.
>D) Ngược chiều rồi: mỗi token viết ra là một lượt chạy qua mạng. Viết dài làm số lượt tăng, và phần tính thêm ấy mới giúp mô hình.
E: Mỗi token là một lần chạy qua mạng, và những gì đã viết nằm trong ngữ cảnh như giấy nháp. Vì vậy số lượt chạy tăng lên, đó cũng là cái giá phải trả. Thử nhiều lời giải rồi đếm đáp án là self-consistency, một cách khác.
S: N6.1

Q: Ở mỗi lần thử độc lập, mô hình ra đáp án đúng với xác suất 40%, ra cùng một đáp án sai quen thuộc với xác suất 45%, còn lại rải rác. Tăng từ 1 lên 200 lần thử rồi bỏ phiếu, khả năng chọn được đáp án đúng thay đổi thế nào?
A) Tăng lên, vì càng thử nhiều càng dễ gặp đáp án đúng
*B) Giảm đi, vì đáp án sai quen thuộc thường dẫn phiếu
C) Tăng lên, vì các lỗi sai rải rác tự triệt tiêu nhau
D) Giữ quanh 40%, vì trọng số của mô hình không đổi
>A) Bạn đang nghĩ tới pass@k, chỉ cần đáp án đúng xuất hiện. Bỏ phiếu lại đòi nó phải nhiều phiếu nhất, mà 40% thua 45%.
>C) Lỗi rải rác thì đúng là không gom được phiếu. Ở đây lại có một lỗi chiếm 45%, và nó dồn phiếu còn nhanh hơn đáp án đúng.
>D) 40% là khả năng đúng của một lần thử. Sau khi bỏ phiếu, kết quả còn tùy đáp án nào dẫn đầu, nên nó đổi dù trọng số đứng yên.
E: Self-consistency lấy đáp án cuối có nhiều phiếu nhất, mà ở đây đáp án hay gặp nhất lại là đáp án sai. Càng nhiều phiếu, thứ tự 45% trên 40% càng hiện rõ. Thử nhiều đúng là dễ gặp đáp án đúng hơn, nhưng gặp chưa phải là chọn được.
S: N6.2

Q: Trong s1, *budget forcing* là việc nào?
A) Chọn lọc dữ liệu SFT cho vừa khoảng 1.000 ví dụ
*B) Chèn "Wait" để nghĩ tiếp, hoặc chặn lại để dừng
C) Trừ điểm lời giải dài trong phần thưởng của RL
D) Sinh nhiều lời giải ngắn tới khi hết số token cho phép
>A) Bộ 1.000 ví dụ đúng là của s1, nhưng nó thuộc phần huấn luyện SFT. Chữ "budget" ở đây nói về lượng suy nghĩ lúc trả lời.
>C) s1 không dùng RL, chỉ có SFT rồi can thiệp lúc sinh chữ. Trừ điểm lời giải dài là một cách khác, làm trong lúc huấn luyện.
>D) Nhiều lời giải ngắn là hướng song song. Budget forcing đi hướng tuần tự: kéo dài hoặc cắt ngắn một lời giải duy nhất.
E: Nó điều khiển độ dài suy nghĩ ngay lúc trả lời, trong một lời giải duy nhất, không cần huấn luyện lại. Bộ khoảng 1.000 ví dụ cũng thuộc s1, nhưng đó là phần dữ liệu SFT. Nghĩ dài hơn cũng không phải lần nào cũng đúng hơn.
S: N6.3
[[/]]
