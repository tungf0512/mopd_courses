@lesson g6-eval | A6 | Đánh giá Agent & Phân loại lỗi
@sig meaning.h3.p.anim.conceptlab.h3.p.ul.viz.key.code.note.h3.p.code.h3.ul.anim.h3.p.h3.p.summary.reflist.h3.p.p.p.h3.p.reflist.p.p.h3.p.h3.p.quiz
@title
Đánh giá agent: làm được một lần hay lần nào cũng được?
@short
Đánh giá agent
@lede
Một trợ lý làm đúng 8 lần trong 10 nghe khá ổn, cho tới khi bạn phải dựa vào nó mỗi ngày. Bài này chỉ cách đo khả năng, độ tin cậy và chi phí của agent mà không tự lừa mình.
@studio
- Gấp tài liệu lại và giải thích cho một bạn mới vào nhóm: pass@k và $\text{pass}^k$ khác nhau thế nào? Cho một ví dụ có số, và nói rõ khi nào lời giải thích ấy không còn đúng.
- Bắt đầu từ $n$ lần chạy với $c$ lần thành công, tự dựng lại cách ước lượng pass@k và $\text{pass}^k$. Chỗ nào là định nghĩa, chỗ nào là xấp xỉ, chỗ nào cần dữ liệu thật mới biết?
- Chọn một bài khác, chẳng hạn C1 (pass@k), U4 (entropy) hoặc R3 (phương sai), rồi thiết kế một thí nghiệm so hai cách xếp thứ tự bài tập cho agent. Nêu một dự đoán bằng số và kết quả nào sẽ khiến bạn thừa nhận mình sai.
@body

[[0 meaning]]
.why Cách đánh giá quyết định bạn **tin** vào điều gì. Với agent, câu "có làm được không" mới là một nửa. Nửa còn lại là "có làm được *mỗi lần* không": một trợ lý thành công 80% số lần vẫn rất phiền nếu người dùng phải dựa vào nó hằng ngày. Bài này đưa ra thước đo độ tin cậy, cách xử lý nhiễu thống kê, và những cái bẫy khi nhờ LLM làm giám khảo.
.learn
- Phân biệt pass@k (ít nhất một lần thành công) với $\text{pass}^k$ (thành công cả $k$ lần).
- Tự tính cả hai bằng ước lượng không thiên lệch, và thấy chúng cách nhau xa tới đâu.
- Thiết kế một phép đánh giá có tính tới nhiễu: chạy nhiều lần, báo khoảng tin cậy.
- Nhận ra các thiên lệch của LLM khi làm giám khảo, và dấu hiệu benchmark đã lọt vào dữ liệu huấn luyện.
.pre C1.5 (ước lượng pass@k), F1.7 (sai số thống kê), A5 (agent).
.next A2.3 (so sánh có kiểm soát), U5 (nhiễm dữ liệu), B6 (reward hacking), N6 (đánh giá reasoning).
[[/]]

## A6.1 | Một con số không kể hết câu chuyện

Hai agent cùng hoàn thành 60% nhiệm vụ. Một agent xong trong năm bước, agent kia mò mẫm năm mươi bước và tốn gấp mười lần token. Nếu bảng kết quả chỉ có tỉ lệ thành công, chúng trông y hệt nhau. Vì vậy một phép đánh giá agent tử tế nên có thêm: tỉ lệ thành công sau $k$ lần thử (**success@k**), số bước tới khi xong, chi phí token và công cụ, tỉ lệ hành động không hợp lệ, tỉ lệ **hồi phục** sau khi mắc lỗi, và khả năng làm được ở nhiệm vụ hay môi trường mới.

[[3 anim]]
% scene=ci id=anim-g6-eval-1
.lens Tỉ lệ thành công của agent dao động nhiều giữa các lần đo. Muốn biết hỏng ở bước nào thì phải phân loại lỗi.
[[/]]

[[4 conceptlab]]
% model=evidence id=g6-eval-lab-1
.lens Kéo mức cải thiện, sai số chuẩn và ngưỡng chấp nhận. Khi nào bạn nói được "không kém hơn", và khi nào chỉ là "chưa thấy khác biệt"?
[[/]]

## A6.2 | Hỏng ở đâu? Phân loại lỗi

Biết agent trượt 40% số nhiệm vụ chưa cho bạn biết phải sửa gì. Cách chắc chắn nhất hơi tốn công: đọc vài trăm quỹ đạo và gắn nhãn từng lỗi bằng tay. Bạn có thể bắt đầu với tám loại sau:

- **Perception/state**: hiểu sai trạng thái hoặc đọc sai quan sát.
- **Planning**: kế hoạch đã sai ngay từ đầu.
- **Tool-selection**: chọn nhầm công cụ.
- **Tool-argument**: chọn đúng công cụ nhưng truyền sai tham số.
- **Execution**: lệnh đúng nhưng hỏng lúc chạy.
- **Verification**: kiểm tra lại kết quả nhưng kết luận sai.
- **Premature termination**: dừng quá sớm.
- **Loop/repetition**: làm đi làm lại mà không tiến thêm.

[[8 viz]]
% id=agenteval
[[/]]

:::key Quy tắc quan trọng nhất: so ở cùng ngân sách
Tự phê bình, thử lại hay lập kế hoạch đều ngốn thêm tính toán cho mỗi nhiệm vụ. Nếu một phương pháp dùng gấp 3 lần token, hãy **nói rõ điều đó** và đặt nó cạnh best-of-k có cùng chi phí. Best-of-k chỉ đơn giản là thử nhiều lần, vậy mà mạnh hơn nhiều người tưởng. Bỏ qua nó, ta rất dễ kết luận agent "thông minh hơn" trong khi nó chỉ được tiêu nhiều hơn.
:::

[[10 code]]
.title Reflexion và best-of-k, khi tiêu cùng một số tiền
.prompt Ở bài A5, Reflexion thắng dễ dàng vì ta đếm theo số vòng. Giờ hãy đếm theo chi phí: mỗi vòng Reflexion tốn khoảng $3\times$ một lần thử thường. Với ngân sách 6, 12 và 24 rollout, best-of-k được thử đủ chừng ấy lần, còn Reflexion chỉ được một phần ba. Đoán xem ai thắng ở mỗi mức.
.explain Với ngân sách 6, best-of-k đạt $0{,}882$ còn Reflexion chỉ $0{,}594$. Với 12 là $0{,}986$ so với $0{,}937$. Tới 24 thì cả hai đều sát 1 và Reflexion nhỉnh hơn một chút không đáng kể. Trong mô hình đồ chơi này, lợi thế ở bài A5 gần như biến mất khi hai bên tiêu bằng nhau, nên báo cáo về agent phải quy về cùng chi phí.
[[/]]

:::note Ghép lại thành một dự án
Nếu muốn làm một dự án agent nghiêm túc, bạn đã có đủ mảnh ghép. Chọn một lĩnh vực chấm được tự động: sửa mã bằng unit test, giải toán với Python, hoặc game chữ. **Ghi log đầy đủ**: mỗi quan sát và hành động, tham số và kết quả công cụ, số token, độ trễ, số lần thử lại, loại lỗi, kết quả chấm. Sau đó báo cáo ở cùng ngân sách, kèm bảng phân loại lỗi.
:::

## A6.3 | pass@k đo khả năng, $\text{pass}^k$ đo độ tin cậy

Ở Bài C1.5 bạn đã gặp **pass@k**: xác suất *ít nhất một* trong $k$ lần thử thành công. Nó hợp khi ta có cách lọc ra lời giải đúng, chẳng hạn chạy test. Nhưng người nhờ agent đặt vé máy bay chỉ nhờ *một* lần, và họ cần lần đó đúng. Ngày mai họ nhờ tiếp, lại cần đúng.

Để đo kiểu đòi hỏi này, $\tau$-bench (Yao và cộng sự, 2024) đề xuất **$\text{pass}^k$**: xác suất *cả* $k$ lần độc lập đều thành công. Giả sử ta chạy $n$ lần và có $c$ lần thành công. Ước lượng không thiên lệch là $\binom{c}{k}/\binom{n}{k}$, tức là trong mọi cách bốc $k$ lần chạy, bao nhiêu phần bốc trúng toàn lần thành công.

Nếu các lần chạy độc lập và cùng có xác suất thành công $p$ thì $\text{pass}^k=p^k$. Con số này giảm theo cấp số nhân: với $p=0{,}8$, sau 8 lần nó chỉ còn khoảng $0{,}168$.

[[14 code]]
.title Giỏi như nhau, đáng tin rất khác nhau
.prompt Mỗi nhiệm vụ được chạy $n=16$ lần. Hãy tính pass@1, pass@8 và $\text{pass}^8$ cho ba agent có tỉ lệ thành công 0,5; 0,8 và 0,95. Trước khi chạy, đoán xem cột nào phân biệt được ba agent rõ nhất.
.explain Mã làm tròn số lần thành công thành $c=8$, 13 và 15. Nhìn pass@8 thì cả ba gần như bằng nhau: $0{,}999922$, rồi 1 và 1. Nhìn $\text{pass}^8$ thì chúng lần lượt gần 0, $0{,}10$ và $0{,}50$. Ngay cả agent thành công 94% số lần cũng chỉ có một nửa cơ hội đúng liền 8 lần. Khi agent chạy trong sản phẩm thật, cột này thường đáng quan tâm hơn.
[[/]]

## A6.4 | Vì sao hai lần đo ra hai con số khác nhau?

- **Ít nhiệm vụ.** Nhiều benchmark cho agent chỉ có vài chục tới vài trăm nhiệm vụ, nên khoảng tin cậy rộng tới vài điểm phần trăm (Bài F1.7). Hơn nhau 2 điểm có thể chỉ là may rủi.
- **Môi trường luôn thay đổi.** Trang web cập nhật, công cụ lúc nhanh lúc chậm, người dùng do LLM đóng vai mỗi lần trả lời một kiểu. Vì vậy phải chạy nhiều lần.
- **Báo cáo đủ để người khác tin.** Ghi số lần chạy, trung bình, độ lệch hoặc khoảng tin cậy, cùng cấu hình: nhiệt độ, giới hạn số lượt, phiên bản công cụ.

[[17 anim]]
% scene=credit id=anim-g6-eval-2
[[/]]

## A6.5 | Khi giám khảo cũng là một LLM

Nhiều nhiệm vụ không có unit test, nên người ta nhờ một LLM chấm. Vị giám khảo này nhanh và rẻ, nhưng có tật. Các nghiên cứu đã ghi nhận nó có thể thiên vị câu đứng ở một vị trí nhất định, thích câu dài, ưu ái câu do chính nó viết, và đôi khi suy luận sai.

Vài cách giúp phát hiện và giảm bớt: đảo thứ tự hai câu rồi xem phán quyết có theo đúng câu trả lời không, viết tiêu chí chấm rõ ràng, và đối chiếu một phần với bằng chứng độc lập. Nên nhớ một điều: đừng dùng chính bộ chấm đã làm reward lúc huấn luyện làm bằng chứng **duy nhất** về chất lượng. Policy đã được tối ưu theo bộ chấm ấy, nên hai bên có thể cùng chung điểm mù và điểm số cứ thế khen vòng quanh.

## A6.6 | Mô hình giỏi hay mô hình đã thấy đề?

Benchmark công khai càng lâu càng dễ lọt vào dữ liệu pretraining. Khi đó điểm cao phản ánh trí nhớ nhiều hơn năng lực (Bài U5). Có ba cách giảm chuyện này. Thứ nhất, dùng benchmark **liên tục có câu mới**, ra sau mốc dữ liệu của mô hình, ví dụ LiveCodeBench cho lập trình. Thứ hai, giữ riêng một bộ đề không công bố. Thứ ba, xếp câu hỏi theo ngày công bố rồi so điểm: nếu mô hình giỏi hẳn ở câu cũ và đuối ở câu mới, nhiều khả năng nó đã gặp các câu cũ rồi.

[[22 summary]]
.items
- pass@k đo khả năng (đúng ít nhất một lần). $\text{pass}^k$ đo độ tin cậy (đúng cả $k$ lần) và giảm theo cấp số nhân.
- Hai agent có pass@8 như nhau vẫn có thể có $\text{pass}^8$ rất khác. Với sản phẩm thật, độ tin cậy thường quan trọng hơn.
- Kết quả đánh giá agent nhiễu vì ít nhiệm vụ và môi trường thay đổi, nên cần chạy nhiều lần và báo khoảng tin cậy.
- Giám khảo LLM cần được kiểm tra về vị trí, văn phong và lỗi suy luận. Đừng chỉ dựa vào bộ chấm đã dùng để huấn luyện.
- Chống nhiễm dữ liệu bằng benchmark cập nhật liên tục và một bộ đề giữ riêng.
[[/]]

[[23 reflist]]
[[/]]

## A6.7 | Ba cái bẫy khi tính độ tin cậy

Công thức ở A6.3 gọn gàng, nhưng dùng nhầm thì rất dễ. Bẫy đầu tiên là lấy trung bình sai chỗ. Với *một* nhiệm vụ có xác suất thành công $p$ và các lần thử độc lập, ta có $\text{pass@}k=1-(1-p)^k$ và $\text{pass}^k=p^k$. Với *nhiều* nhiệm vụ, phải tính riêng cho từng nhiệm vụ rồi mới lấy trung bình. Thử hai agent cùng thành công trung bình $0{,}5$. Agent thứ nhất giải chắc chắn một nửa số nhiệm vụ và chịu thua nửa còn lại: $\text{pass}^8$ trung bình của nó là $0{,}5$. Agent thứ hai làm nhiệm vụ nào cũng như tung đồng xu: $0{,}5^8\approx0{,}003906$. Cùng một trung bình, độ tin cậy khác nhau hơn trăm lần.

Bẫy thứ hai là coi ước lượng như giá trị thật. Với $n=16$, $c=8$, ước lượng pass@8 là $1-1/12870\approx0{,}999922$, sát 1 nhưng chưa bằng 1, còn ước lượng $\text{pass}^8$ là $1/12870\approx0{,}0000777$. Với $c=15$, ước lượng $\text{pass}^8$ là $\binom{15}{8}/\binom{16}{8}=0{,}5$, trong khi một agent có $p=0{,}95$ thật ra có $\text{pass}^8\approx0{,}6634$. Hai số này không mâu thuẫn. Lần chạy khác sẽ cho $c$ khác, và ước lượng nhảy theo. Mã ở trên làm tròn $c=np$ cho gọn nên không cho thấy sự dao động ấy.

Bẫy thứ ba là quên giả định độc lập. Khi agent có trí nhớ như Reflexion, lần thử sau phụ thuộc lần trước, và công thức với một $p$ cố định không còn dùng thẳng được. Ngoài ra pass@k ngầm cho rằng có ai đó nhặt ra được lời giải đúng. Nếu lúc triển khai agent phải tự chọn một đáp án, pass@k chỉ là mức trần. Thử tự hỏi: dùng test công khai để chọn lời giải tốt nhất trong $k$ lời giải thì có chắc qua được test ẩn không? Không chắc. Nên khi báo cáo, hãy ghi cả cách chọn đáp án, bộ kiểm tra giữ riêng và bảng phân loại lỗi. Và chính bộ kiểm tra ấy cũng cần được kiểm tra xem nó chấm đúng chưa.

## A6.8 | Học cùng video của Nathan Lambert

Chọn video theo phần bạn đang học. Trước khi xem, thử trả lời câu hỏi ở dưới; xem xong thì quay lại so với các công thức và giả định trong bài.

[[30 reflist]]
[[/]]

**Xem để** đặt benchmark cho agent vào bức tranh chung của việc đánh giá mô hình qua các thời kỳ. **Tự kiểm tra:** khi nào một bộ chọn đáp án được phép nhìn nhãn đúng, và vì sao không thể triển khai nó như vậy?

Nếu bạn đánh giá bằng cách so sở thích giữa hai câu trả lời, hãy xem [HF7](lesson:hf-evaluation). Ở đó có các quy định cần chốt trước: hòa hay bỏ phiếu thì tính sao, lấy mẫu từ đâu, chia cho cái gì, và đảo thứ tự hai câu rồi quy phán quyết về đúng câu trả lời.

## A6.9 | Agent bị ngắt giữa chừng rồi chạy tiếp

Agent chạy vài giờ thì máy chủ khởi động lại. Nó tiếp tục từ chỗ dở và vẫn ra điểm tối đa. Vậy đã ổn chưa? Chưa hẳn: có thể một lệnh đã bị chạy hai lần mà điểm cuối che mất. Bản ghi hội thoại giống nhau cũng chưa đủ, nếu file trên đĩa hay tài nguyên ở xa đã khác.

Khi so một lần chạy liền mạch với một lần chạy có ngắt, hãy so cả những thứ này: bản ghi đã chốt, phiên bản mô hình, trạng thái cuối của sandbox, mã và kết quả của từng thao tác, và các tác dụng phụ bị lặp. Báo cáo cũng cần ghi số lần chạy xong, quá giờ và bị bỏ, kèm ngân sách, đừng chỉ khoe những lần khôi phục thành công.

[DS2](lesson:ds-recovery) mô tả khoảng thời gian mập mờ khi không rõ lệnh đã được ghi nhận hay chưa. [NE2](lesson:ne-scheduling) giải thích vì sao "đúng bao nhiêu trong số đã chạy xong" khác với "đúng bao nhiêu trong ngân sách". Cũng xin nhớ: vài lỗi do ta cố tình tạo ra để thử không cho biết độ tin cậy khi triển khai thật, và một bộ đếm đồ chơi chạy đúng chưa nói gì về một dịch vụ có nhiều người dùng cùng lúc.

## A6.10 | Mô hình có làm đúng mức effort được yêu cầu không?

Nhiều mô hình cho chọn mức suy nghĩ: low, high, max. Để kiểm tra, hãy đưa cùng một bộ prompt cho cả ba mức rồi lập bảng: tỉ lệ thành công, số token suy nghĩ và đầu ra, số lần gọi công cụ, độ trễ, tỉ lệ chạy xong, số lần vượt ngân sách. Nên tách bảng theo từng lĩnh vực, vì điểm trung bình cao có thể che một lĩnh vực đang tụt, và cũng không cho biết nhãn effort có được tuân theo hay không.

Có hai chỗ dễ nhầm. Lưới các teacher theo lĩnh vực và mức effort trong báo cáo là nguồn dữ liệu huấn luyện, chưa phải chín benchmark độc lập có thể so với nhau. Và nếu giám khảo có quy tắc về độ dài hay ngân sách, hãy kiểm tra quy tắc đó riêng với độ đúng, kẻo câu ngắn hơn bị tính thành câu tốt hơn. [KC1](lesson:kc-effort-budgets) phân biệt mức được yêu cầu với ngân sách thật sự tiêu. [KC3](lesson:kc-partial-rollouts) bổ sung cách đếm nhóm đã đủ điều kiện và nhóm còn đang chờ khi đánh giá hệ thống huấn luyện.

[[37 quiz]]
.qs
Q: Một agent thành công 95% số lần, các lần độc lập với nhau. Xác suất đúng cả 8 lần liền khoảng bao nhiêu?
A) 95%, vì mỗi lần vẫn là 95%
*B) Khoảng 66%
C) Gần 100%, vì có tới 8 cơ hội
D) Khoảng 5%
E: $0{,}95^8\approx0{,}66$. Cần đúng càng nhiều lần liên tiếp, xác suất càng giảm nhanh theo cấp số nhân. Phương án C lẫn sang pass@k.

Q: Vì sao không nên dùng cùng một LLM vừa làm reward trong RL vừa làm giám khảo đánh giá cuối cùng?
A) Vì tốn gấp đôi GPU
*B) Vì policy đã học cách chiều lòng giám khảo đó, nên điểm cao không còn nói lên chất lượng thật
C) Vì giám khảo không đọc được câu trả lời của policy
D) Vì RL không cần reward
E: Đây là một dạng của luật Goodhart (Bài B6): thước đo đã thành mục tiêu thì không còn đo tốt nữa.

Q: Vì sao chỉ đo tỉ lệ thành công là chưa đủ cho agent?
A) Vì tỉ lệ thành công quá khó tính
*B) Vì nó không cho thấy chi phí, số bước, khả năng hồi phục hay sức khái quát
C) Vì mọi agent đều đạt gần 1
D) Vì agent không thể chấm tự động
E: Hai agent cùng tỉ lệ thành công có thể chênh nhau nhiều lần về chi phí. Một con số không cho thấy đánh đổi ấy.

Q: Một phương pháp có bước tự phê bình tốn $3\times$ token và điểm cao hơn. So thế nào cho công bằng?
A) Ai điểm cao hơn thì thắng
*B) Đặt cạnh best-of-k được tiêu cùng ngân sách
C) Luôn chọn phương pháp có tự phê bình
D) Bỏ cột chi phí cho bảng dễ đọc
E: Thử nhiều lần cũng làm điểm tăng. Không so ở cùng chi phí, ta không biết phần hơn đến từ ý tưởng hay từ số token.

Q: Lỗi "tool-argument" là lỗi nào?
A) Chọn nhầm công cụ
*B) Chọn đúng công cụ nhưng truyền sai tham số
C) Dừng quá sớm
D) Lặp lại cùng một lệnh
E: Tách nó khỏi lỗi chọn nhầm công cụ giúp biết phải sửa gì: phần mô tả tham số, hay phần chọn công cụ.

[[/]]
