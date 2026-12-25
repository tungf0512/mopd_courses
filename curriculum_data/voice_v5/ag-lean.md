@lesson ag-lean | AG13 | RL Với Lean: Khi Giám Khảo Không Thể Bị Thuyết Phục
@sig meaning.h3.p.p.anim.h3.p.ul.p.h3.formula.p.p.h3.p.ul.p.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
RL với Lean: khi giám khảo không thể bị thuyết phục
@short
Chứng minh hình thức
@lede
Nếu người chấm bài không bao giờ mềm lòng trước một lời giải nghe hay mà sai, RL sẽ thay đổi thế nào? Ta tự dựng một trợ lý chứng minh chừng trăm dòng để xem, rồi tìm những chỗ vẫn gian lận được.
@studio
- Giải thích cho người không học toán vì sao một chương trình kiểm tra nhỏ và đơn giản đáng tin hơn một giám khảo rất giỏi.
- Liệt kê các tactic để chứng minh $0<x+x^2$ khi đã biết $0<x$, và ghi số mục tiêu còn lại sau mỗi bước.
- Chọn một công việc trong lĩnh vực của bạn mà không có kernel nào chấm được. Phần nào vẫn giao cho máy kiểm được, phần nào thì không?
@body

[[0 meaning]]
.why Phần lớn rắc rối của RL cho mô hình ngôn ngữ đến từ bộ chấm: chấm nhầm, bị lừa, hoặc chỉ nhìn đáp số. Chứng minh hình thức cho ta một bộ chấm gần như không sai. Bài này xem khi ấy RL dễ đi bao nhiêu, và rắc rối còn trốn ở đâu.
.learn
- Theo dõi danh sách mục tiêu qua từng tactic của một chứng minh.
- Viết việc tìm chứng minh thành một MDP có trạng thái, hành động và phần thưởng.
- Chỉ ra ba lỗ hổng nằm ngoài tầm với của kernel.
.pre VR1 và VR2 về phần thưởng từ bộ chấm và những chỗ bộ chấm nhầm, W3 về tìm kiếm có hàm giá trị dẫn đường, R13 về thưởng thêm giữa đường.
.next SI1 hỏi khi nào một agent tự sửa mình mới đáng gọi là tự cải tiến.
[[/]]

## AG13.1 | Một giám khảo không nghe lý lẽ

Khi luyện mô hình giải toán bằng lời, ta thường chỉ so đáp số cuối. Lập luận sai be bét mà tình cờ ra đúng số thì vẫn được điểm.

Chứng minh hình thức thì khác. Mỗi bước phải đi qua một chương trình kiểm tra nhỏ gọi là **kernel**. Văn hay, giọng tự tin hay viết dài đều vô ích trước nó. Chứng minh hoặc đạt, hoặc không.

Người thiết kế phần thưởng nào cũng mơ có một giám khảo như thế. Bài [Lean và học tăng cường](https://akifumi-wachi-4.github.io/website/rl4fm_lean.html?v=2) của Akifumi Wachi, phần đọc thêm cho một cuốn sách tiếng Nhật về RL cho foundation model, giải thích rất rõ cách ghép hai thứ này. Ta đi theo hướng ấy, bằng một trợ lý chứng minh tí hon mà bạn có thể đọc hết mã trong mười phút.

[[4 anim]]
% scene=leangoals id=anim-ag-lean-1
.lens Đếm số mục tiêu sau mỗi tactic. Bạn có đoán được lúc nào nó sẽ tăng không?
[[/]]

## AG13.2 | Trạng thái là danh sách việc còn nợ

Muốn dùng RL, trước hết phải biết sau mỗi bước người chứng minh đang đứng ở đâu. Ta thử một mệnh đề nhỏ: nếu $0<x<\pi$ thì $0<x\sin x$. Bằng lời, bạn sẽ nói: tích của hai số dương thì dương, $x$ dương theo giả thiết, còn $\sin x$ dương vì $x$ nằm giữa 0 và $\pi$.

Lean, ngôn ngữ dùng để viết chứng minh cho máy kiểm, bắt ta đi đúng lộ trình ấy nhưng ghi sổ rõ ràng. Lúc nào nó cũng giữ hai thứ: các giả thiết đang có, và danh sách **mục tiêu** còn nợ. Mỗi lệnh, gọi là tactic, xử lý mục tiêu đứng đầu danh sách:

- `mul_pos`: tích dương nếu từng thừa số dương. Một mục tiêu tách thành hai: $0<x$ và $0<\sin x$.
- `exact h`: mục tiêu đầu chính là một giả thiết ta đang có (tên là `h`), gạch đi. Còn một.
- `sin_pos`: $\sin x$ dương nếu $0<x$ và $x<\pi$. Một lại thành hai.
- `exact h` hai lần nữa. Còn 0 mục tiêu, xong.

Lab in ra đúng dãy số mục tiêu ấy: 2, 1, 2, 1, 0. Nếu bạn bỏ bước cuối, vẫn còn một mục tiêu chưa đóng và kernel từ chối.

Hãy để ý rằng số mục tiêu có lúc **tăng**. Người mới làm RL rất hay nghĩ tới việc lấy "số mục tiêu còn lại" làm phần thưởng trung gian. Làm vậy là phạt đúng những bước chia bài toán ra cho dễ, tức những bước thông minh nhất.

:::far Vẫn muốn dùng số mục tiêu thì dùng thế nào?
[R13](lesson:rl-shaping) có sẵn cách: đặt thế năng $\Phi$ bằng âm số mục tiêu còn mở, rồi thưởng cho mỗi bước phần $\Phi$ thay đổi. Bước tách một thành hai vẫn bị trừ 1, nhưng khi mục tiêu thêm ra ấy được đóng, 1 điểm được trả lại. Cộng dọc cả chứng minh, mọi số ở giữa gạch nhau, và chứng minh nào xong cũng được cộng đúng 1, dù đi đường nào. Bước nào cũng có tín hiệu mà thứ hạng không đổi.
:::

## AG13.3 | Viết việc tìm chứng minh thành MDP

MDP là khung quen thuộc ở [R1](lesson:rl-basics): trạng thái, hành động, phần thưởng. Mục trước đã cho ta hai thứ đầu, vì danh sách mục tiêu là trạng thái $s_t$ còn tactic là hành động $a_t$. Chỉ cần chọn thêm phần thưởng $r_t$ là đủ một bài toán RL:

[[10 formula]]
% công thức (giữ nguyên): s_t=\text{các mục tiêu còn mở},\qquad a_t=\text{tactic},\qquad r_t=-1\ \text{mỗi bước tới khi hết mục tiêu}
.cap Mỗi tactic tốn một điểm, và cuộc chơi dừng khi không còn mục tiêu nào.
[[/]]

Bài toán này dễ chịu hiếm thấy trong RL cho agent: trạng thái hiện ra đầy đủ trước mắt, và cùng một tactic luôn cho cùng một kết quả.

Phần thưởng $-1$ mỗi bước là thiết kế của AlphaProof, hệ chứng minh định lý của Google DeepMind. Giá trị của một trạng thái là tổng phần thưởng từ đó tới lúc xong. Còn ba bước nữa thì tổng ấy là $-1-1-1=-3$, tức đúng bằng âm số bước còn lại. Hàm giá trị vì thế học được câu "bài này còn bao xa nữa thì xong", và chứng minh ngắn tự nhiên được ưu tiên.

Lab dùng đúng chi phí này để tìm chứng minh cho $0<x\sin^2x+x^2\cdot x$. Nó tìm ra lời giải 11 bước sau khi thử 55 tactic. Khi đưa vào một mục tiêu sai, $0<-x$, nó thử hết đường rồi trả lời là không có chứng minh.

DeepSeek-Prover chọn lối khác. [V1.5](https://arxiv.org/abs/2408.08152) và [V2](https://arxiv.org/abs/2504.21801) để LLM viết trọn cả chứng minh, kernel chấm 0 hoặc 1 ở cuối, rồi chạy RL trên điểm ấy. V2 còn chẻ định lý thành các mục tiêu con trước, giải từng phần rồi ráp lại.

Cả hai lối bạn đều đã gặp ở nơi khác. Lối thứ nhất là tìm kiếm có hàm giá trị dẫn đường, như MuZero ở [W3](lesson:wm-muzero). Lối thứ hai là RLVR ở [VR1](lesson:vr-foundations): một điểm duy nhất ở cuối, chia cho mọi token của câu trả lời. Chỉ người chấm là khác, từ hàm so đáp số thành kernel.

## AG13.4 | Kernel không sai, nhưng câu hỏi có thể sai

Tới đây rất dễ tin rằng chuyện gian lận đã xong. Nhưng kernel chỉ bảo đảm một điều: chứng minh này khớp với **mệnh đề đã viết ra**. Mệnh đề ấy có đúng là điều ta muốn hỏi không thì nó không biết. Ba lỗ hổng nằm ở đó:

- **Tiên đề tự khai.** Mô hình viết `axiom goal : False`, tức tự tuyên bố một điều vô lý là đúng, rồi từ đó suy ra mọi thứ. Bộ chấm nào chỉ hỏi "có lỗi biên dịch không" sẽ cho qua. Trong lab, bộ chấm lỏng chấp nhận cả tiên đề tự khai lẫn `sorry`, từ khóa Lean dùng để tạm bỏ trống một chỗ. Bộ chấm chặt phải kiểm tra danh sách tiên đề được dùng và đúng tên định lý.
- **Đề bị dịch sai.** Một bài toán lời được dịch sang Lean với các giả thiết mâu thuẫn nhau thì chứng minh được bất kỳ điều gì. Để phát hiện, hãy thử chứng minh phủ định của đề, hoặc thử chứng minh `False` từ các giả thiết.
- **Sửa đề.** Nếu được viết cả file, mô hình có thể định nghĩa lại ký hiệu cho dễ. Hãy khóa phần đề, chỉ cho điền phần chứng minh.

Những gì bạn học ở [bài về reward hacking](lesson:ag-reward-hacking) vì thế vẫn cần. Chỗ phải canh chỉ thu hẹp lại, từ toàn bộ lời giải còn mỗi phần phát biểu đề.

## AG13.5 | Bảng pass@k nói gì về độ khó của đề?

Có bộ chấm chắc chắn rồi, một phép đo quen ở [C1](lesson:rlvr) trở nên đáng tin hơn hẳn: cho mô hình thử $k$ lần mỗi đề, bao nhiêu phần trăm đề được giải ít nhất một lần? Đó là pass@k. DeepSeek-Prover-V2, bản 671 tỉ tham số, trên bộ đề miniF2F đạt 61,9% với một lần thử, 82,4% với 32 lần, và 88,9% với 8.192 lần.

Thử giả sử mọi đề khó như nhau, đề nào cũng có xác suất giải được là $p=0{,}619$. Xác suất trượt cả 32 lần khi ấy là $0{,}381^{32}$, nhỏ tới mức coi như bằng 0, nên pass@32 phải gần 100%. Thực tế chỉ có 82,4%.

Vậy giả định sai: các đề không khó như nhau. Phần đông rất dễ với mô hình, còn một phần thì nó gần như không với tới. Điều đó cũng giải thích vì sao tăng số lần thử lên 256 lần, từ 32 tới 8.192, chỉ mua thêm được 6,5 điểm.

:::slow Vì sao cùng một trung bình mà pass@32 khác nhau?
Lấy hai bộ đề, bộ nào cũng cho pass@1 là 50%. Bộ thứ nhất gồm toàn đề có $p=0{,}5$. Thử 32 lần thì gần như đề nào cũng có lần trúng, pass@32 gần 100%.

Bộ thứ hai có một nửa số đề luôn giải được ($p=1$) và một nửa không bao giờ giải được ($p=0$). Thử bao nhiêu lần thì pass@k vẫn là 50%. Bảng của DeepSeek-Prover-V2 nằm giữa hai bộ ấy.
:::

Với nhóm đề không với tới, thử thêm bằng cùng một policy là phí công. Đem RL chạy thẳng lên chúng cũng kẹt, vì lý do ở [C2](lesson:rlvr-escape-dynamics): chưa trúng lần nào thì chưa có gì để khuếch đại. Hợp lý hơn là tạo ra các biến thể của chính đề khó ấy rồi **học** trên chúng, ngay trong lúc giải. AlphaProof làm vậy với các bài thi olympic. Cách này rất tốn, và chỉ khả thi vì giám khảo không chấm sai.

## AG13.6 | Mang gì về cho bài toán của bạn?

Rất có thể công việc của bạn không có kernel nào cả, nhưng bạn vẫn mượn được cách sắp xếp của nó: tách phần sinh khỏi phần kiểm, giữ cho phần kiểm nhỏ, đơn giản và độc lập với mô hình, rồi chỉ thưởng khi phần kiểm đồng ý. Kiểm tra kiểu dữ liệu, bộ test ẩn hay trình giải ràng buộc đều là những kernel một phần theo nghĩa ấy.

Cũng nên biết chứng minh hình thức không đo điều gì. Nó đo khả năng viết chứng minh **khi đề đã được phát biểu chính xác**. Chọn định nghĩa cho đúng, đặt được câu hỏi hay, giải thích cho người khác hiểu đều nằm ngoài điểm số. Lần tới khi đọc một bản tin "AI giải được toán", bạn hãy hỏi: phần nào do kernel xác nhận, phần nào do người phát biểu đề đã làm giúp?

[[23 code]]
.title AG13 · Trợ lý chứng minh tí hon
.prompt Trước khi chạy, hãy viết ra giấy danh sách mục tiêu sau từng tactic của $0<x\sin x$ và so với dãy 2, 1, 2, 1, 0. Sau đó thử tự viết chuỗi tactic cho $0<x+x^2$ rồi đưa cho hàm `check`.
.explain Trợ lý này chỉ biết năm tactic và vài dạng biểu thức, đủ để thấy trạng thái, tìm kiếm và chỗ bộ chấm lỏng bị qua mặt. Nó không phải Lean thật. Ba con số pass@k lấy từ bài DeepSeek-Prover-V2.
[[/]]

[[24 conceptlab]]
% model=search id=clab-ag-lean
.lens Bước trông tốt nhất lúc này chưa chắc nằm trên chuỗi tốt nhất. Tìm chứng minh cũng gặp đúng chuyện đó.
[[/]]

[[25 summary]]
.items
- Kernel bảo đảm chứng minh khớp với mệnh đề đã viết. Mệnh đề ấy có đúng ý ta hay không thì ta phải tự lo.
- Số mục tiêu còn lại có thể tăng ở một bước thông minh, nên đừng lấy nó làm phần thưởng trung gian.
- Khi pass@k chững lại, đề thường chia thành loại dễ và loại không với tới. Thử nhiều hơn với cùng policy mua được rất ít.
[[/]]

[[26 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[27 quiz]]
.qs
Q: Trong Lean, trạng thái của một chứng minh đang viết dở gồm những gì?
A) Xác suất của token tiếp theo
*B) Các giả thiết và các mục tiêu chưa đóng
C) Chỉ có câu trả lời cuối cùng
D) Danh sách mọi định lý trong thư viện
E: Mỗi tactic nhận danh sách mục tiêu này và biến đổi nó. Khi danh sách rỗng thì chứng minh xong.

Q: Áp dụng `mul_pos` cho mục tiêu $0<ab$ thì số mục tiêu đổi thế nào?
A) Giữ nguyên
B) Từ một về không
*C) Từ một thành hai
D) Từ hai về một
E: Ta phải chứng minh riêng $0<a$ và $0<b$. Số mục tiêu tăng lên, dù bước đi này hoàn toàn đúng hướng.

Q: Bộ chấm chỉ hỏi "có lỗi biên dịch không". Cách gian lận nào lọt qua?
*A) Khai điều cần chứng minh thành một tiên đề
B) Viết thêm chú thích dài
C) Viết một chứng minh đúng
D) Dùng ít tactic hơn
E: Khai tiên đề là cú pháp hợp lệ nên không có lỗi biên dịch. Phải kiểm tra thêm danh sách tiên đề được dùng và tên định lý.

Q: Với phần thưởng $-1$ mỗi bước, giá trị của một trạng thái có nghĩa là gì?
A) Xác suất đề bài đúng
B) Độ dài của đề bài
C) Số tiên đề đã dùng
*D) Âm số bước còn lại tới khi xong
E: Cộng $-1$ cho từng bước còn lại thì được đúng âm số bước ấy. Vì thế chứng minh ngắn có giá trị cao hơn.

Q: pass@1 là 61,9%, pass@32 là 82,4%. Nếu mọi đề khó như nhau thì pass@32 đáng lẽ là bao nhiêu?
A) 61,9%
B) Khoảng 90%
*C) Gần 100%
D) 82,4%
E: Xác suất đạt ít nhất một lần là $1-0{,}381^{32}$, rất gần 1. Thực tế thấp hơn hẳn, nên các đề có độ khó rất không đều.

Q: Một đề bị dịch sang Lean với các giả thiết mâu thuẫn nhau. Hậu quả là gì?
*A) Chứng minh được bất kỳ điều gì
B) Kernel báo lỗi ngay
C) Chứng minh sẽ dài hơn
D) Không tactic nào chạy được
E: Từ một mâu thuẫn, logic cho phép suy ra mọi mệnh đề, và kernel thấy từng bước đều hợp lệ. Thử chứng minh `False` từ các giả thiết sẽ lộ ra lỗi này.
[[/]]
