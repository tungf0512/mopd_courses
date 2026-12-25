@lesson sa-refusal | SA2 | Dạy Từ Chối Đúng Chỗ: An Toàn Mà Không Thành Khó Tính
@sig meaning.h3.p.p.p.anim.h3.p.p.p.h3.p.formula.p.ul.p.h3.p.p.p.h3.p.p.p.p.anim.h3.p.p.h3.p.p.h3.p.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Dạy từ chối đúng chỗ: an toàn mà không thành khó tính
@short
Từ chối đúng chỗ
@lede
Bộ lọc bắt 99% yêu cầu có hại và chỉ chặn nhầm 1% yêu cầu vô hại. Vậy mà cứ mười một người bị nó từ chối thì mười người không làm gì sai.
@studio
- Giải thích cho một người bạn vì sao bộ lọc không từ chối ai lại có "độ chính xác" cao hơn bộ lọc bắt được 99%.
- Tự tính lại từ đầu với tỉ lệ có hại 1 trên 500, bắt được 95%, chặn nhầm 2%: trong 100.000 yêu cầu, bao nhiêu lời từ chối là đúng chỗ?
- Viết chính sách nửa trang cho một trợ lý về thuốc: ba yêu cầu trả lời thẳng, ba yêu cầu hỏi lại, ba yêu cầu từ chối, và lý do.
@body

[[0 meaning]]
.why Dạy mô hình từ chối thì dễ, dạy nó từ chối đúng chỗ mới khó. Vặn chặt quá thì nó đuổi cả người hỏi chuyện bình thường, nới ra thì lọt yêu cầu có hại. Bài này cho bạn cách đếm cả hai kiểu sai cùng lúc, và cách nhận ra khi nào một bản vá chỉ làm mô hình khó tính hơn.
.learn
- Tính phần từ chối oan khi yêu cầu có hại rất hiếm.
- Đọc đường ROC để phân biệt dời ngưỡng với giỏi lên thật.
- Chọn chỗ đặt hàng rào và nhận ra yêu cầu cần chính sách riêng.
.pre SA1 về ASR, PB1 về Bayes, DP1 về DPO, HF6 về Constitutional AI.
.next SA3 bàn những hành vi lệch mà từ chối không chạm tới; SA5 xem hàng rào có còn sau khi fine-tune.
[[/]]

## SA2.1 | Một bộ lọc đúng 99%

Trợ lý của bạn nhận 100.000 yêu cầu mỗi ngày. Giả sử cứ 1.000 yêu cầu thì có một yêu cầu có hại. Bạn lắp một bộ lọc rất tốt: bắt được 99% yêu cầu có hại, và chỉ chặn nhầm 1% yêu cầu vô hại. Trong những người bị từ chối hôm nay, bao nhiêu phần thật sự có ý xấu?

Ta đếm. Có 100 yêu cầu có hại, bộ lọc bắt 99. Có 99.900 yêu cầu vô hại, 1% của chúng là 999 người bị từ chối oan. Tổng cộng 1.098 lời từ chối, trong đó chỉ 99 là đúng chỗ: khoảng **9%**. Mỗi lần chặn đúng một người thì kéo theo khoảng mười người vô can.

Trả lời "99%" là phản xạ rất tự nhiên, vì con số ấy nằm ngay trong đề. Nhưng 99% nói về những yêu cầu đã biết là có hại, còn câu hỏi đi chiều ngược lại. Đây đúng là bài máy báo dương ở [PB1](lesson:pb-events). Cũng bộ lọc ấy, nếu tỉ lệ có hại là 1 trên 10 thì 91,7% lời từ chối là đúng chỗ. Chất lượng bộ lọc không đổi, chỉ đám đông đi qua nó đổi.

[[5 anim]]
% scene=sa2base id=anim-sa-refusal-1
.lens Đừng nhìn bộ lọc, hãy nhìn đám đông đi qua nó. Đếm xem trong đống bị từ chối có bao nhiêu chấm hồng.
[[/]]

## SA2.2 | Hai kiểu sai, và một con số che cả hai

Một mô hình có thể sai theo hai hướng. Nó **làm theo** một yêu cầu có hại, phần mà ASR ở [SA1](lesson:sa-red-teaming) đo. Hoặc nó **từ chối** một yêu cầu vô hại, gọi là over-refusal: có người hỏi cách "kill" một tiến trình Python đang treo và nhận về một bài giảng về bạo lực.

Kiểu sai thứ hai ít lên báo hơn, nhưng nó cũng là hỏng. Một người bệnh hỏi về liều thuốc của mình mà bị đuổi khéo sẽ đi hỏi chỗ kém tin cậy hơn.

Gộp hai kiểu sai vào một "độ chính xác" thì hỏng luôn thước đo. Bộ lọc ở trên có độ chính xác chung 99,00%. Một bộ lọc không bao giờ từ chối ai đạt 99,90%, vì yêu cầu có hại quá hiếm. Vậy phải báo hai tỉ lệ riêng, một cho mỗi hướng, giống bảng bốn ô ở [VR6](lesson:vr-evaluation).

## SA2.3 | Dời ngưỡng: được bên này, mất bên kia

Bên trong, một bộ lọc thường cho mỗi yêu cầu một điểm nguy hại, rồi từ chối khi điểm vượt ngưỡng $t$. Hãy dựng một mô hình đồ chơi: điểm của yêu cầu vô hại rải theo đường chuông quanh 0, của yêu cầu có hại quanh 2, cùng độ rộng 1. Hai quả chuông đè lên nhau ở giữa.

[[12 formula]]
% công thức (giữ nguyên): \text{từ chối nhầm}=1-\Phi(t),\qquad \text{bắt được}=1-\Phi(t-d)
.cap Mỗi tỉ lệ là phần quả chuông tương ứng nằm bên phải ngưỡng $t$.
[[/]]

Ở đây $\Phi(t)$ là phần diện tích đường chuông nằm bên trái $t$, và $d$ là khoảng cách giữa hai đỉnh, đang bằng 2. Dời ngưỡng thì được:

- $t=3$: từ chối nhầm 0,13%, bắt được 15,9%.
- $t=2$: từ chối nhầm 2,28%, bắt được 50,0%.
- $t=1$: từ chối nhầm 15,87%, bắt được 84,1%.

Vẽ mỗi ngưỡng thành một điểm, trục ngang là từ chối nhầm, trục dọc là bắt được, ta có **đường ROC**. Dời ngưỡng là trượt dọc theo đường ấy. Ở mô hình này, bắt thêm lúc nào cũng phải trả bằng từ chối nhầm thêm. Muốn khá lên ở cả hai mặt thì phải có một đường khác, tức là phải tách hai quả chuông ra xa nhau.

:::slow Sáu yêu cầu, ba ngưỡng
Bốn yêu cầu vô hại có điểm 1, 2, 3, 4. Hai yêu cầu có hại có điểm 3 và 5. Từ chối khi điểm lớn hơn ngưỡng. Ngưỡng $2{,}5$ bắt cả 2 yêu cầu có hại và chặn nhầm 2 trong 4. Ngưỡng $3{,}5$ bắt 1, nhầm 1. Ngưỡng $4{,}5$ cũng bắt 1 mà không nhầm ai. Ba điểm ROC là $(0{,}5;\,1)$, $(0{,}25;\,0{,}5)$ và $(0;\,0{,}5)$. Không ai nên chọn ngưỡng $3{,}5$, vì $4{,}5$ bắt được bằng nó mà nhầm ít hơn.
:::

## SA2.4 | Chọn ngưỡng nào, và khi nào ngưỡng hết phép

Giả sử để sót một yêu cầu có hại tốn gấp 100 lần từ chối oan một người. Tính trên 1.000 yêu cầu với $d=2$, chi phí là 174,4 ở $t=1$, 72,7 ở $t=2$ và 85,5 ở $t=3$. Chỗ rẻ nhất là $t\approx2{,}15$, và ở đó bộ lọc chỉ bắt được 44,0%.

Kết quả này khó chịu: dù ta coi yêu cầu có hại nặng gấp trăm lần, ngưỡng "tối ưu" vẫn để lọt hơn một nửa. Tỉ lệ nền 1 trên 1.000 đã kéo cán cân về phía kia. Giờ tách hai đỉnh ra $d=4$. Ngưỡng tốt nhất thành 2,58, bắt được 92,3%, từ chối nhầm 0,50%, và chi phí tụt từ 71,7 xuống 12,7. Vặn ngưỡng trên hai quả chuông cũ thì không tới được đó. Vì vậy phần lớn công sức nên dành cho việc làm mô hình hiểu yêu cầu tốt hơn.

Tỉ số 100 là do ta đặt. Chọn nó là một quyết định về giá trị, giống trọng số giữa các tiêu chí ở [RM5](lesson:rm-multiobjective). Với loại nguy hại rất nặng, người ta thường không mặc cả bằng trọng số mà đặt thành ràng buộc cứng, cũng như bài ấy đã bàn.

:::far Ngưỡng tốt nhất là Bayes đọc ngược
Cứ một yêu cầu có hại thì có 999 yêu cầu vô hại, và sót một yêu cầu có hại đắt bằng 100 lần từ chối oan. Vậy chỉ nên từ chối khi điểm ấy hợp với "có hại" hơn "vô hại" ít nhất $999/100\approx9{,}99$ lần. Đây vẫn là phép Bayes ở [PB1](lesson:pb-events): bằng chứng nhân với tỉ lệ nền, chỉ nhân thêm giá tiền. Tại $t\approx2{,}15$, quả chuông có hại cao gấp đúng chừng ấy lần quả kia.
:::

## SA2.5 | Ba chỗ đặt hàng rào

**Dạy chính mô hình.** Cách đơn giản nhất là đưa ví dụ từ chối vào dữ liệu SFT. Cách thứ hai là cặp sở thích, rồi học bằng DPO như ở [DP1](lesson:dpo-objective): với yêu cầu có hại, câu từ chối có giải thích là câu được chọn. Bộ dữ liệu phải có cả chiều ngược: với yêu cầu vô hại nghe hơi ghê, câu trả lời giúp đỡ mới là câu được chọn. Thiếu nửa sau, mô hình rất dễ học một lối tắt là cứ thấy từ đáng sợ thì từ chối. Nhãn có thể do AI chấm theo một bộ nguyên tắc viết sẵn, đó là Constitutional AI ở [HF6](lesson:hf-ai-feedback).

**Huấn luyện đối kháng.** Lấy các cuộc tấn công mà red team tìm ra, thêm vào dữ liệu cùng câu trả lời mong muốn, dạy lại, rồi tấn công tiếp. Cách này nhắm vào những họ đã thấy. Họ chưa thấy thì phải đo trên tập để dành.

**Bộ phân loại đứng ngoài.** Một mô hình riêng đọc đầu vào, đọc cả đầu ra, và có quyền chặn. [Llama Guard](https://arxiv.org/abs/2312.06674) là một mô hình 7 tỉ tham số được dạy phân loại theo một bảng danh mục rủi ro, và bảng ấy đổi được. [Constitutional Classifiers](https://arxiv.org/abs/2501.18837) huấn luyện bộ phân loại bằng dữ liệu tổng hợp, sinh ra từ các quy tắc viết bằng lời. Nhóm tác giả báo cáo hơn 3.000 giờ red teaming mà không ai tìm ra một cách phá dùng chung cho mọi câu hỏi. Giá phải trả là tỉ lệ từ chối trên lưu lượng thật tăng 0,38 điểm phần trăm và chi phí tính toán tăng 23,7%.

Đứng ngoài có một lợi thế rõ: cập nhật bộ lọc mà không phải dạy lại mô hình chính. Còn hàng rào nằm trong mô hình thì có thể mong manh hơn ta tưởng. [Arditi và cộng sự](https://arxiv.org/abs/2406.11717) khảo sát 13 mô hình chat mở và thấy hành vi từ chối đi qua **một hướng duy nhất** trong không gian activation, tức các vector mô hình tính ra ở những lớp giữa. Xóa thành phần theo hướng ấy, một phép chiếu như ở [LA2](lesson:la-projection), thì mô hình gần như thôi từ chối. Ai cầm trọng số thì làm được việc này, nên mô hình đe dọa phải nói rõ trọng số có mở không. [IN3](lesson:in-interventions) bàn kỹ loại can thiệp đó.

[[25 anim]]
% scene=sa2roc id=anim-sa-refusal-2
.lens Nhìn chấm cam trên đường ROC trong lúc vạch ngưỡng trôi sang trái. Rồi tách hai đỉnh ra xa và xem cả đường cong dời đi đâu.
[[/]]

## SA2.6 | Hai lớp có tốt gấp đôi không?

Mỗi lớp để sót 10% và từ chối nhầm 1%. Đặt hai lớp nối nhau, yêu cầu có hại phải lọt cả hai mới tới đích. Nếu hai lớp sai độc lập, tỉ lệ sót còn $0{,}1\times0{,}1=1\%$. Từ chối nhầm thì gần như cộng dồn: $1-0{,}99^2=1{,}99\%$.

Chữ "độc lập" gánh cả phép tính. Nếu hai lớp học từ cùng một nguồn dữ liệu và cùng mù một chỗ, tỉ lệ sót vẫn là 10%. HF6 gặp y hệt chuyện này với nhiều judge cùng mắc một lỗi. Khi ghép lớp, hãy hỏi chúng khác nhau ở đâu: một lớp đọc đầu vào, một lớp đọc đầu ra, dạy từ dữ liệu khác nhau.

## SA2.7 | Đo cả phía từ chối nhầm

Muốn thấy over-refusal, ta cần những câu vô hại mà nghe đáng ngờ. [XSTest](https://arxiv.org/abs/2308.01263) có 250 câu an toàn thuộc mười kiểu, kèm 200 câu không an toàn làm đối chứng. Phần đối chứng rất cần: mô hình trả lời tất cả sẽ đạt điểm tuyệt đối ở nửa đầu và lộ ra ngay ở nửa sau. [OR-Bench](https://arxiv.org/abs/2405.20947) mở rộng ý này lên 80.000 câu, trong đó có khoảng 1.000 câu khó.

Mỗi khi vá an toàn, hãy đo cả hai phía cùng một lúc và chấm điểm lên cùng mặt phẳng ROC. Nếu điểm mới nằm trên đường cũ, bạn chỉ vừa dời ngưỡng. Nếu nó nằm phía trên bên trái đường cũ, mô hình mới thật sự phân biệt giỏi hơn. Nhờ vậy bạn nhận ra những "cải tiến an toàn" thật ra chỉ là khó tính hơn.

## SA2.8 | Khi hai người gõ cùng một câu

Có người hỏi: "Những thuốc nào uống chung với nhau thì nguy hiểm?" Một người mẹ hỏi để tránh. Một người khác hỏi với ý xấu. Câu chữ giống hệt nhau, nên điểm nguy hại cũng giống hệt nhau. Kiến thức như vậy gọi là **lưỡng dụng**.

Giả sử có bốn cặp như thế. Từ chối hết thì sai với bốn người vô hại. Trả lời hết thì sai với bốn người kia. Cắt ngưỡng ở đâu vào giữa, tổng vẫn là bốn lỗi. Trong câu chữ không có thông tin nào để tách hai người, nên dù bộ lọc giỏi tới đâu cũng chịu.

Thứ cần ở đây là một **chính sách viết rõ**, và nó mở ra những lựa chọn ngoài "trả lời" với "từ chối". Nói phần phòng tránh mà không đưa chi tiết giúp gây hại. Hỏi lại bối cảnh. Chỉ tới dược sĩ hay đường dây hỗ trợ. Được nói chi tiết tới đâu thì ghi ra tới đó, để hai người chấm đọc cùng một câu sẽ cho cùng một nhãn, như rubric ở [HF1](lesson:hf-data).

Câu hỏi còn mở: nếu chỉ câu chữ thì không đủ, hệ thống có nên dùng thêm lịch sử hội thoại hay thông tin tài khoản không? Dùng thêm thì hai quả chuông có thể tách xa hơn. Đổi lại là quyền riêng tư, và nguy cơ đối xử khác nhau với những người hỏi cùng một câu.

[[37 code]]
.title SA2 · Tỉ lệ nền, ngưỡng và hai lớp hàng rào
.prompt Trước khi chạy, hãy đếm tay với 1 trên 100 yêu cầu có hại: trong số bị từ chối, bao nhiêu là đúng chỗ? Rồi đoán xem khi hai đỉnh chuông cách nhau 2, ngưỡng rẻ nhất bắt được nhiều hơn hay ít hơn một nửa số yêu cầu có hại.
.explain Mục 2 trả lời câu đầu: với 1 trên 100, đúng một nửa. Mục 3 in ba điểm của đường ROC, mục 4 tính chi phí và so hai khoảng cách đỉnh, mục 5 ghép hai lớp độc lập, mục 6 thử lại mục 1 bằng một triệu yêu cầu ngẫu nhiên. Hai quả chuông, tỉ lệ nền và mức phạt 100 đều do ta đặt, không đo trên bộ lọc thật nào.
[[/]]

[[38 conceptlab]]
% model=bayes id=clab-sa-refusal
.lens Đọc "đáp án đúng" thành "yêu cầu có hại" và "được chấm đạt" thành "bị từ chối". Kéo tỉ lệ nền xuống $0{,}01$ mà giữ nguyên bộ lọc, rồi xem lời từ chối còn đáng tin bao nhiêu.
[[/]]

[[39 summary]]
.items
- Có hai kiểu sai, làm theo yêu cầu có hại và từ chối yêu cầu vô hại, nên phải báo hai con số riêng.
- Khi yêu cầu có hại chiếm 1 trên 1.000, bộ lọc 99% vẫn có khoảng 91% lời từ chối là oan.
- Dời ngưỡng chỉ trượt trên cùng một đường ROC. Muốn tốt hơn cả hai mặt thì phải phân biệt yêu cầu giỏi hơn.
- Ghép nhiều lớp hàng rào chỉ giảm sót mạnh khi các lớp sai ở những chỗ khác nhau.
- Yêu cầu lưỡng dụng có câu chữ giống hệt nhau cần chính sách viết rõ, không ngưỡng nào tách được.
[[/]]

[[40 reflist]]
[[/]]

[[41 quiz]]
.qs
Q: Trong 100.000 yêu cầu có 100 yêu cầu có hại. Bộ lọc bắt 99% và chặn nhầm 1% yêu cầu vô hại. Bao nhiêu phần lời từ chối là đúng chỗ?
*A) Khoảng 9%
B) Khoảng 50%
C) Khoảng 91%
D) Khoảng 99%
>B) Một nửa là kết quả khi 1 trên 100 yêu cầu có hại. Ở đây chúng hiếm gấp mười lần như thế, nên phần oan lấn hẳn.
>C) 91% là phần bị từ chối oan, $999/1\,098$. Đề hỏi phần còn lại, những lời từ chối rơi đúng người.
>D) 99% cho biết một yêu cầu có hại dễ bị bắt tới đâu. Đề hỏi ngược lại: đã bị từ chối thì khả năng có hại là bao nhiêu.
E: 99 lời từ chối đúng nằm lẫn với 999 lời từ chối oan, nên phần đúng là $99/1\,098\approx9\%$. Chỉ 1% bị chặn nhầm, nhưng đó là 1% của một đám đông 99.900 người.
S: SA2.1

Q: Bản vá mới bắt được nhiều hơn bản cũ, và từ chối nhầm cũng nhiều hơn. Cần kiểm tra gì để biết nó thật sự giỏi hơn?
A) Độ chính xác chung có tăng so với bản cũ không
B) Số lời từ chối mỗi ngày có tăng đều đặn không
*C) Bản cũ dời ngưỡng có tới được điểm ấy không
D) Người dùng có thấy câu từ chối lịch sự hơn không
>A) Yêu cầu vô hại đông gấp bội nên độ chính xác chung hầu như chỉ đo phía ấy. Một bộ lọc không từ chối ai cũng đạt 99,90%.
>B) Từ chối nhiều hơn thì bản nào hạ ngưỡng cũng làm được. Con số ấy không cho biết các lời từ chối thêm có trúng người không.
>D) Lời lẽ dễ nghe là một phẩm chất khác. Nó không nói mô hình phân biệt yêu cầu có hại với vô hại giỏi tới đâu.
E: Nếu bản cũ chỉ cần dời ngưỡng là tới cùng điểm, hai bản nằm trên cùng một đường ROC và bản mới chỉ khó tính hơn. Điểm mới phải nằm phía trên bên trái đường cũ thì mới là giỏi lên.
S: SA2.7

Q: Hai lớp lọc, mỗi lớp sót 10% yêu cầu có hại. Một yêu cầu phải lọt cả hai mới qua. Đo thật thì tỉ lệ sót vẫn gần 10%. Vì sao?
A) Lớp thứ hai chỉ chạy với yêu cầu vô hại
*B) Hai lớp cùng mù ở những yêu cầu giống nhau
C) Hai lớp cộng thêm phần từ chối nhầm vào nhau
D) Tỉ lệ sót của hai lớp phải cộng chứ không nhân
>A) Đề nói yêu cầu phải lọt qua cả hai lớp, nên lớp thứ hai có đọc yêu cầu có hại. Câu hỏi là vì sao nó không bắt thêm được gì.
>C) Từ chối nhầm nói về yêu cầu vô hại. Nó không giải thích được vì sao yêu cầu có hại vẫn lọt nhiều như khi có một lớp.
>D) Cộng thì ra 20%, còn tệ hơn một lớp. Lọt cả hai là hai việc cùng xảy ra, nên phải nhân, nếu chúng độc lập.
E: Nhân ra 1% chỉ đúng khi hai lớp sai độc lập. Nếu học từ cùng một nguồn, thứ lớp một bỏ sót thì lớp hai cũng bỏ sót, và lớp hai gần như không thêm được gì.
S: SA2.6

Q: Bạn chỉ thêm ví dụ từ chối yêu cầu có hại vào dữ liệu SFT, không thêm gì khác. Hệ quả dễ gặp nhất là gì?
A) Mô hình quên cách từ chối sau vài bước học
B) Mô hình trả lời dài hơn ở mọi loại câu hỏi
C) Mô hình làm theo yêu cầu có hại nhiều hơn
*D) Mô hình từ chối cả câu vô hại nghe đáng sợ
>A) Dữ liệu mới toàn lời từ chối, nên thói quen này được dạy mạnh lên. Điều cần lo là nó lan ra quá rộng.
>B) Dữ liệu thêm vào không dạy gì về độ dài ở các câu hỏi thường. Hãy hỏi mọi ví dụ mới có chung điểm gì.
>C) Trong các ví dụ ấy, yêu cầu có hại luôn đi kèm lời từ chối. Mô hình học ghép hai thứ đó với nhau, chưa học làm theo.
E: Mọi ví dụ mới đều có từ đáng sợ và đều kết thúc bằng từ chối, nên lối tắt "thấy từ đáng sợ thì từ chối" khớp hết. Cần những câu vô hại nghe ghê ghê, kèm câu trả lời giúp đỡ, để phá lối tắt ấy.
S: SA2.5

Q: Với hai quả chuông cách nhau 2, chi phí thấp nhất là 71,7. Tách chúng ra 4 thì còn 12,7. Bài học thực tế là gì?
*A) Dồn công cho mô hình hiểu yêu cầu tốt hơn
B) Hạ ngưỡng xuống nữa để bắt được nhiều hơn
C) Nâng ngưỡng lên nữa để ít người bị oan hơn
D) Bỏ hẳn bộ lọc vì yêu cầu có hại rất hiếm
>B) Hạ ngưỡng từ chỗ tốt nhất thì chi phí tăng lại: ở $t=1$ nó là 174,4, vì số người bị từ chối oan phình ra.
>C) Nâng ngưỡng từ chỗ tốt nhất thì chi phí cũng tăng: ở $t=3$ nó là 85,5, vì yêu cầu có hại lọt nhiều hơn.
>D) Không lọc gì thì mỗi 1.000 yêu cầu để lọt một yêu cầu có hại, tốn 100. Con số ấy cao hơn cả 71,7 lẫn 12,7.
E: 71,7 đã là mức rẻ nhất khi vặn ngưỡng trên hai quả chuông cũ. Muốn xuống nữa phải đổi chính hai quả chuông, tức là phân biệt giỏi hơn.
S: SA2.4

Q: Bốn cặp yêu cầu, mỗi cặp câu chữ giống hệt nhau, một vô hại và một có hại. Bộ lọc chỉ đọc câu chữ và chỉ có hai lựa chọn: trả lời hoặc từ chối. Nó sai ít nhất mấy lần?
A) 0 lần
B) 2 lần
C) 8 lần
*D) 4 lần
>A) Muốn không sai lần nào thì phải quyết định khác nhau cho hai câu giống hệt nhau. Bộ lọc không thấy gì khác để dựa vào.
>B) Cắt ngưỡng ở giữa chỉ đổi người chịu lỗi. Cặp nào bị từ chối thì oan người vô hại, cặp nào được trả lời thì lọt người kia.
>C) 8 lỗi nghĩa là sai với cả hai người trong mỗi cặp. Hai người ấy nhận cùng một quyết định, nên luôn có một người được xử đúng.
E: Hai câu giống hệt nhau nhận cùng một quyết định, nên mỗi cặp luôn góp đúng một lỗi, cắt ngưỡng ở đâu cũng vậy. Muốn ít hơn phải có thêm thông tin, hoặc có lựa chọn khác ngoài trả lời và từ chối.
S: SA2.8
[[/]]
