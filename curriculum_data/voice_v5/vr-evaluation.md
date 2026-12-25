@lesson vr-evaluation | VR6 | Đánh giá RLVR: Verifier Audit, pass@k, Budget & Bằng chứng
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.h3.p.p.h3.p.h3.p.quiz
@title
Đánh giá RLVR: tin bộ chấm tới đâu, tin con số tới đâu
@short
Đánh giá RLVR và bài tổng kết
@lede
Bộ chấm chỉ nhận nhầm 5% số câu sai. Nghe rất ổn, cho tới khi bạn đếm lại và thấy một phần ba số câu được thưởng là câu sai. Hai con số ấy cùng đúng.
@studio
- Dùng ví dụ 1.000 câu trả lời, giải thích cho một người bạn vì sao "chỉ nhận nhầm 5% câu sai" không có nghĩa là "95% câu được thưởng là đúng".
- Tính lại pass@1, pass@2 và độ chính xác sau khi chọn trong ví dụ hai đề. Mỗi con số giả định điều gì về cách lấy mẫu và cách chọn?
- Lập hồ sơ cho một thí nghiệm RLVR nhỏ: kiểm tra bộ chấm, tập đề giữ riêng, chi phí, kỹ năng cũ. Viết thêm một kết quả mà nếu xảy ra, bạn sẽ phải rút lại kết luận của mình.
@body

[[0 meaning]]
.why Sau huấn luyện, câu hỏi khó nhất là "có thật sự tốt hơn không?". Phần thưởng tăng chưa trả lời được câu ấy, vì chính bộ chấm cũng có thể sai. Bài này cho bạn ba công cụ: kiểm tra bộ chấm bằng số, đọc đúng pass@k, và so hai mô hình dưới cùng ngân sách.
.learn
- Tính precision, recall, tỉ lệ nhận nhầm, và thấy tỉ lệ câu đúng ban đầu kéo chúng đi ra sao.
- Phân biệt pass@k, độ chính xác sau khi chọn, và hiệu quả theo ngân sách.
- Chọn đúng đơn vị khi tính sai số: theo đề hoặc họ bài; tách riêng dao động do seed huấn luyện.
- Hoàn thành một bài tổng kết có nguồn gốc rõ ràng, đo kỹ năng cũ và kể cả những chỗ thất bại.
.pre F1 về xác suất có điều kiện, ST2 về so theo cặp và bootstrap; VR1 tới VR5, nhất là quy ước chấm ở VR2 và sổ chi phí ở VR5. A6 và MR9 sẽ bàn sâu hơn về khoa học đánh giá.
.next C1 về pass@k và cuộc tranh luận năng lực; MR10 về một dự án nghiên cứu trọn vẹn.
[[/]]

## VR6.1 | Một chữ "tốt hơn", ba câu hỏi

Huấn luyện xong, phần thưởng đi lên. Bạn sắp viết "mô hình tốt hơn". Khoan, câu ấy đang gộp ba câu hỏi. Mô hình có làm việc tốt hơn không? Bộ chấm đáng tin tới đâu? Và phần cải thiện có đáng với chi phí không? Phần thưởng lúc huấn luyện chỉ cho biết một điều: bộ chấm ấy cho mô hình bao nhiêu điểm.

Vì vậy ta cần một cách đánh giá độc lập, chẳng hạn một bộ chấm viết lại từ đầu, các kiểm thử ẩn, hoặc một tập mẫu có người gán nhãn. Hãy nói rõ nó độc lập ở chỗ nào. Hai bộ chấm khác tên vẫn có thể dùng chung một hàm đọc chuỗi bị lỗi, hoặc chung một bộ dữ liệu đã lộ.

Kỷ luật thứ hai là chốt trước khi nhìn kết quả: tập đề, cấu hình lấy mẫu, ngân sách, thước đo chính, lịch chọn checkpoint và lúc nào dừng. Validation dùng khi phát triển, test để dành cho lần đo cuối. Đổi ngưỡng sau khi biết mô hình nào hưởng lợi, rồi viết như thể ngưỡng ấy có từ đầu, là tự lừa mình. Nếu buộc phải đổi vì phát hiện lỗi thật, hãy đánh số phiên bản mới và chấm lại **mọi** phương án. Thí nghiệm nhỏ cũng có ích, miễn là bạn nói thẳng nó nhỏ.

[[4 anim]]
% scene=bestofn id=anim-vr-evaluation-1
.lens Mô hình đứng yên, ta chỉ sinh thêm câu và giữ câu điểm cao nhất. Điểm tăng dù mô hình không giỏi hơn chút nào.
[[/]]

[[5 conceptlab]]
% model=evidence id=vr-evaluation-lab-1
.lens Giữ nguyên mức cải thiện đo được rồi tăng sai số chuẩn. Tới lúc nào ta chỉ còn nói được "chưa biết", và điều đó khác "không thua kém" ra sao?
[[/]]

## VR6.2 | Chấm lại bộ chấm bằng một bảng bốn ô

Câu hỏi dễ trả lời bằng số nhất trong ba câu là câu thứ hai: bộ chấm đáng tin tới đâu. Ta lấy 1.000 câu trả lời đã có nhãn độc lập: 100 câu đúng, 900 câu sai. Cho bộ chấm chạy qua. Nó nhận 90 trong 100 câu đúng, và nhận nhầm 45 trong 900 câu sai.

Bốn ô của bảng là: nhận đúng câu đúng ($\mathrm{TP}=90$), nhận nhầm câu sai ($\mathrm{FP}=45$), bỏ sót câu đúng ($\mathrm{FN}=10$), loại đúng câu sai ($\mathrm{TN}=855$). Từ đó có ba tỉ lệ:

- Recall, trong các câu đúng thì nhận được bao nhiêu: $90/100=90\%$.
- Tỉ lệ nhận nhầm, trong các câu sai thì nhận nhầm bao nhiêu: $45/900=5\%$.
- Precision, trong các câu **được nhận** thì bao nhiêu câu thật sự đúng: $90/(90+45)=90/135=2/3$.

Con số cuối mới là thứ mô hình cảm nhận, vì nó được thưởng ở đúng những câu được nhận. Một phần ba phần thưởng đang khuyến khích câu sai, dù tỉ lệ nhận nhầm chỉ có 5%. Lý do là mẫu số: 5% của một đám đông 900 câu sai vẫn là 45 câu, bằng nửa số câu đúng được nhận.

Nhầm hai tỉ lệ này rất tự nhiên, vì cả hai đều nói về "câu sai được nhận". Để đi từ tỉ lệ này sang tỉ lệ kia phải biết thêm câu đúng chiếm bao nhiêu phần ngay từ đầu. [PB1](lesson:pb-events) đã đếm đúng kiểu này với một nhãn hiếm: máy báo dương mà phần lớn là báo nhầm, vì nhóm không có nhãn quá đông. Viết phép đếm ấy thành công thức, ta có định lý Bayes:

[[9 formula]]
% công thức (giữ nguyên): P(C\mid V)=\frac{P(V\mid C)P(C)}{P(V\mid C)P(C)+P(V\mid\neg C)P(\neg C)}
.cap $C$ là câu trả lời đúng, $V$ là bộ chấm nhận. Tử số là các câu đúng được nhận, mẫu số là mọi câu được nhận.
[[/]]

Thử lại với bảng trên, nơi câu đúng chiếm $10\%$: tử số là $0{,}9\times0{,}1=0{,}09$, mẫu số là $0{,}09+0{,}05\times0{,}9=0{,}135$, và thương vẫn là $2/3$.

Giờ giữ nguyên bộ chấm, nhưng cho nó gặp một loại đề khó hơn, chỉ $1\%$ câu trả lời là đúng. Precision còn

$$\frac{0{,}9\times0{,}01}{0{,}9\times0{,}01+0{,}05\times0{,}99}=\frac{0{,}009}{0{,}009+0{,}0495}=\frac2{13}\approx15{,}38\%$$

Cứ mười ba câu được thưởng thì chỉ có hai câu đúng. Tín hiệu tệ nhất đúng ở những bài khó, nơi ta cần nó nhất.

Trong thực tế, recall và tỉ lệ nhận nhầm cũng đổi khi mô hình đổi cách viết, nên hãy lấy mẫu kiểm tra lại ở nhiều checkpoint. Hai lưu ý nhỏ khi báo cáo: nếu mẫu số bằng 0, ghi "không xác định", đừng ép thành 0 hay 1. Và nếu tập kiểm tra cố ý lấy nhiều ca khó, phải nhân trọng số lại mới ước lượng được tỉ lệ lúc vận hành.

:::far Ở đề khó, nên sửa kiểu sai nào trước?
Vẫn loại đề chỉ $1\%$ câu đúng, precision đang là $15{,}4\%$. Bỏ công sửa để không còn loại oan câu đúng nào, tức recall lên $100\%$, precision chỉ nhích tới $16{,}8\%$. Giảm tỉ lệ nhận nhầm từ $5\%$ xuống $1\%$ thì nó lên $47{,}6\%$. Vì vậy ở vùng khó, hãy siết chuyện nhận nhầm trước. Vùng ấy vốn đã học chậm: VR1 cho gradient $p(1-p)$, nhỏ dần theo $p$, và [C2](lesson:rlvr-escape-dynamics) sẽ tính thời gian chờ. Tín hiệu đã hiếm mà còn bẩn thì chờ lâu cũng khó ra.
:::

## VR6.3 | Có lời giải trong tay, nhưng có nhặt trúng không?

Bộ chấm ổn rồi, ta chuyển sang đo mô hình. Thước đo hay gặp nhất là pass@k: trong $k$ câu trả lời, có ít nhất một câu đúng hay không. Nếu đã sinh $n$ câu cho một đề và thấy $c$ câu đúng, ta ước lượng bằng $1-\binom{n-c}{k}/\binom{n}{k}$, với $n\ge k$. Ở đây $\binom{n}{k}$ là số cách chọn $k$ câu trong $n$ câu, còn $\binom{n-c}{k}$ là số cách chọn mà cả $k$ câu đều sai. Phân số ấy vì thế là xác suất bốc $k$ câu mà trượt cả $k$.

Thử với hai đề, mỗi đề bốn câu. Đề đầu có nhãn $[1,0,0,0]$, đề sau $[0,0,0,0]$.

- pass@1: đề đầu $1/4$, đề sau $0$, trung bình $0{,}125$.
- pass@2: đề đầu $1-\binom32/\binom42=1-3/6=0{,}5$, đề sau $0$, trung bình $0{,}25$.
- pass@4: đề đầu $1$, đề sau $0$, trung bình $0{,}5$.

:::slow Con số 3/6 của pass@2 từ đâu ra?
Gọi bốn câu là A, B, C, D, chỉ A đúng. Bốc hai câu thì có sáu cặp: AB, AC, AD, BC, BD, CD. Ba cặp cuối không có A, nên xác suất trượt là $3/6$. Còn nếu bạn tính $(3/4)^2$, bạn đang bốc một câu, trả lại, rồi bốc tiếp, và có lúc bốc trúng cùng một câu hai lần. Cách ấy cho pass@2 bằng $0{,}4375$, thấp hơn $0{,}5$. C1 sẽ giải thích vì sao nó kéo con số xuống một cách có hệ thống.
:::

Bây giờ giả sử sản phẩm của bạn có một bộ chọn, và nó luôn lấy câu cuối cùng. Độ chính xác sau khi chọn bằng $0$, trong khi pass@4 là $0{,}5$. Lời giải nằm ngay trong tập mà người dùng không bao giờ thấy.

pass@k ngầm giả định có ai đó nhận ra câu đúng. Bộ chọn thật chỉ có những tín hiệu nó được phép nhìn. Vì vậy nếu bạn dùng đáp án chuẩn để chọn, đừng báo kết quả ấy như độ chính xác khi triển khai. [C1](lesson:rlvr) bàn tiếp pass@k với $k$ lớn và cuộc tranh luận quanh nó.

## VR6.4 | So hai mô hình bằng cùng một túi tiền

Mô hình cũ được thử một lần, mô hình mới được thử tám lần rồi chọn câu hay nhất. Mô hình mới thắng. Ta học được gì? Gần như không gì cả về mô hình, vì phần thắng có thể đến từ bảy lần thử thêm.

Cách làm rõ là so ở nhiều mức ngân sách bằng nhau: greedy hoặc một mẫu trước, rồi tăng dần. Ghi số câu đã sinh, số token kể cả câu bị bỏ, số lượt gọi bộ chấm, thời gian và phần cứng nếu đã đo. Không cần ép tất cả thành một con số. Liệt kê từng loại chi phí là đủ và trung thực hơn. Với bài lập trình, thời gian chờ kiểm thử cũng là một phần ngân sách.

Sau điểm trung bình, hãy tách theo nhóm: họ bài, độ khó (định nghĩa trước, không dựa vào kết quả), ngôn ngữ, mức độ khác với dữ liệu huấn luyện. Trung bình tăng vẫn có thể che một nhóm quan trọng đang giảm. Thêm vài nhiệm vụ ngoài miền được thưởng để biết kỹ năng cũ còn không.

Còn câu hỏi "đề thi có lọt vào dữ liệu pretraining không?" thì khó trả lời trọn vẹn. Lọc trùng chuỗi chỉ bắt được bản sao y nguyên. Hãy ghi điều bạn đã kiểm tra và điều bạn không thể biết.

[[17 anim]]
% scene=ci id=anim-vr-evaluation-2
.lens Mỗi lần lấy một bộ đề khác, ta được một khoảng tin cậy khác. Có bao nhiêu khoảng trượt khỏi giá trị thật?
[[/]]

## VR6.5 | 100 câu trả lời cho một đề vẫn chỉ là một đề

Bạn có 50 đề, mỗi đề sinh 100 câu, vậy là 5.000 điểm dữ liệu? Để tính sai số thì không. Một trăm câu của cùng một đề cho biết rất rõ mô hình làm đề ấy ra sao, và không nói gì thêm về những đề khác. [ST2](lesson:st-testing-bootstrap) đã tính một trường hợp như vậy: 800 lần sinh trên 100 đề có khi chỉ đáng giá khoảng 178 mẫu độc lập. Chuyện 60 dòng mà thật ra chỉ có 12 bài gốc ở VR3 cũng cùng một lý do.

Khi so hai checkpoint trên cùng bộ đề, hãy giữ kết quả theo từng đề và so **theo cặp**, để độ khó của đề tác động lên cả hai bên như nhau và bị trừ đi. Bootstrap cũng vậy: bốc lại theo đề, và khi bốc trúng một đề thì mang theo mọi câu trả lời của cả hai checkpoint. Nếu các đề trong một họ rất giống nhau, bốc lại theo họ.

Khoảng tin cậy tính như thế trả lời "đổi bộ đề thì kết quả dao động bao nhiêu". Nó chưa trả lời "huấn luyện lại với seed khác thì sao". Đó là một nguồn dao động khác và phải chạy nhiều seed mới thấy.

Hai lỗi đọc kết quả rất hay gặp. Thấy khoảng tin cậy rộng và chứa 0, nhiều người viết "không có khác biệt". Đúng ra là "chưa đủ dữ liệu để biết". Lỗi còn lại là lấy seed tốt nhất của phương pháp mình so với trung bình mọi seed của phương pháp kia. Hãy báo số lần chạy, cách chọn checkpoint và những lần hỏng. Kết luận "chưa xác định được trong ngân sách này, cần đo thêm điều sau" hoàn toàn chấp nhận được.

## VR6.6 | Bài tổng kết: nộp một bộ hồ sơ

Đến lúc ghép cả cụm VR lại. Chọn nhiệm vụ số hữu tỉ ở VR2, hoặc một miền khác có bộ chấm độc lập. Hồ sơ của bạn gồm:

1. Quy ước chấm và kết quả kiểm tra bộ chấm.
2. Manifest chia tập theo họ bài, cùng sơ đồ checkpoint và dữ liệu.
3. Cách tính advantage, mặt nạ, cách lấy trung bình loss.
4. Chi phí của toàn bộ rollout, kể cả phần bị bỏ.
5. Bảng trước và sau dưới cùng ngân sách, kỹ năng cũ, và các ca thất bại.

Nếu bạn chỉ làm trên dữ liệu tổng hợp, ghi rõ đó là phân tích nhỏ. Chưa huấn luyện thì đừng viết như đã huấn luyện.

Trang cuối chỉ có ba câu: bằng chứng nào ủng hộ điều gì, giả định nào chưa được kiểm tra, và thí nghiệm nào có thể bác bỏ kết luận. Câu "precision của bộ chấm trên tập mẫu X đã tăng" nghe khiêm tốn hơn "phần thưởng giờ rất chuẩn", nhưng người đọc dùng được nó để quyết định bước tiếp theo. Làm xong, bạn đã biết thiết kế và bảo vệ một thí nghiệm RLVR. Lặp lại trọn vẹn một hệ thống lớn thì còn phải chạy và đối chiếu toàn bộ quy trình của hệ thống ấy.

[[24 code]]
.title VR6 · Bảng bốn ô và pass@k
.prompt Từ $\mathrm{TP}=90$, $\mathrm{FP}=45$, $\mathrm{FN}=10$, $\mathrm{TN}=855$, tự tính precision, recall và tỉ lệ nhận nhầm. Với hai đề $[1,0,0,0]$ và $[0,0,0,0]$, tính pass@1, pass@2, pass@4 cùng độ chính xác khi bộ chọn luôn lấy câu cuối. Sau đó cho bộ chọn lấy câu đầu: con số nào đổi, con số nào đứng yên?
.explain Ba tỉ lệ là $2/3$, $0{,}9$ và $0{,}05$. pass@k lần lượt là $0{,}125$, $0{,}25$, $0{,}5$, còn độ chính xác sau khi chọn bằng $0$ ở mọi $k$. Bộ chọn trong mã được định trước, không nhìn đáp án. Hai đề tự đặt chỉ đủ để kiểm tra công thức, chưa nói được gì về một mô hình.
[[/]]

[[25 summary]]
.items
- Tỉ lệ nhận nhầm thấp vẫn có thể đi cùng precision thấp, khi câu trả lời đúng còn hiếm.
- pass@k hỏi trong tập có câu đúng không. Độ chính xác sau khi chọn hỏi thêm bộ chọn có nhặt được câu ấy không.
- Trước khi nói mô hình giỏi lên, hãy đưa ra ngân sách, cách chia tập, sai số tính theo đề, kỹ năng cũ và những điều chưa biết.
[[/]]

[[26 reflist]]
[[/]]

## VR6.7 | Học cùng video của Nathan Lambert

Buổi giảng này kể cách đánh giá các mô hình hàng đầu đã thay đổi theo thời gian. Trước khi xem, hãy tự trả lời: khi câu đúng còn hiếm, tỉ lệ nhận nhầm thấp có bảo đảm phần lớn phần thưởng rơi vào câu đúng không?

[[29 reflist]]
[[/]]

Với mỗi benchmark được nhắc tới trong video, thử hỏi: ai chấm, và đã có ai kiểm tra người chấm ấy chưa?

[SD6](lesson:sd-decisions) và [SD8](lesson:sd-protocol) phân biệt bỏ phiếu, best-of-N và pass@k khi có người chấm hoàn hảo. Khi báo bất kỳ con số nào trong ba loại đó, hãy kèm cách giải mã, lý do dừng, số token đã sinh và phần ngân sách dành cho việc chọn.

## VR6.8 | Mô hình giỏi hơn, hay bộ chọn giỏi hơn?

Một đề, bốn câu trả lời, nhãn $[0,0,1,0]$. Với đề này pass@4 bằng $1$. Điểm của hệ thống thì bằng nhãn của câu mà bộ chọn lấy, và ba trong bốn lựa chọn cho $0$. Vậy cùng một mô hình, đổi bộ chọn là đổi điểm.

Muốn so hai bộ chọn, giữ nguyên các câu đã sinh rồi so theo cặp trên từng đề. Muốn so hai mô hình, giữ nguyên bộ chọn, ngân sách và cách giải mã. Nếu bạn đổi cả hai, kết quả vẫn đúng cho hệ thống mới, chỉ là không ai biết phần nào tạo ra khác biệt.

Kèm theo kết quả, hãy ghi số đề, các seed lấy mẫu, số token, số lượt gọi bộ chấm và cách xử lý lỗi. Checkpoint chọn nhờ tập dev thì phải đánh giá trên một tập khác. [MC1](lesson:mc-design) chỉ cách ghi dữ liệu theo cặp, [GR3](lesson:gr-update-audit) dùng một thước đo độc lập để đọc bảng theo dõi lúc huấn luyện.

## VR6.9 | Hết giờ có tính là trượt không?

Hãy hỏi người dùng. Nếu sản phẩm phải trả lời trong 10 giây, thì "đúng trong 10 giây" chính là điều cần đo, và một câu chưa xong là một lần trượt. Bỏ các câu quá giờ ra khỏi mẫu số, bạn đang đo thứ khác: tỉ lệ đúng **trong số những câu kịp xong**. Con số ấy luôn đẹp hơn hoặc bằng. Đặt nó cạnh điểm tính trên toàn bộ đề của mô hình khác là so sai.

Hãy giữ cả số câu đã gửi lẫn số câu quá giờ, cùng giới hạn của công cụ và bộ chấm.

Thời gian để đạt một mức điểm cũng cần định nghĩa kỹ: đo bằng gì, bao lâu đánh giá một lần, khi nào dừng, và lần chạy chưa bao giờ đạt thì tính ra sao. Chạm ngưỡng một lần rồi tụt xuống chưa phải là đạt bền vững. Đạt mục tiêu toán ở checkpoint này và mục tiêu làm theo chỉ dẫn ở checkpoint khác cũng chưa phải là đạt cả hai. [NE1](lesson:ne-efficiency) có ví dụ tính bằng số về lần chạm đầu tiên và những lần chạy bị dừng sớm, còn [NE2](lesson:ne-scheduling) cho thấy giới hạn độ trễ đổi tập câu được đánh giá.

## VR6.10 | Đọc bảng so sánh của các mô hình lớn

Khi mô hình A và mô hình B cùng được chạy ở chế độ "effort max", chúng có thể tiêu số token khác nhau, gọi công cụ số lần khác nhau, và bỏ công chọn đáp án khác nhau. Cùng một nhãn, hai túi tiền. Vì thế một bảng tốt ghi cả chế độ được yêu cầu lẫn chi phí đo được, kèm tỉ lệ thành công, quá giờ và vi phạm giới hạn.

Cũng cẩn thận với câu "mô hình được huấn luyện với phạt ngân sách". Phạt lúc huấn luyện kéo chi phí trung bình xuống, còn từng yêu cầu lúc triển khai vẫn có thể vượt trần. [KC1](lesson:kc-effort-budgets) có một phản ví dụ bằng số cho đúng chuyện này, cùng một bài toán phân bổ ngân sách nhỏ mà lời giải tốt nhất đã biết.

Trước khi tin rằng một mô hình dùng tính toán khôn ngoan hơn, hãy kiểm tra: cùng bộ đề, cùng cách giải mã, cùng bộ chấm, có báo sai số, và có nói rõ teacher hay bộ điều khiển nào đứng phía sau không.

[[39 quiz]]
.qs
Q: Bộ chấm có $\mathrm{TP}=90$, $\mathrm{FP}=45$, $\mathrm{FN}=10$, $\mathrm{TN}=855$. Precision bằng bao nhiêu?
A) $95\%$
B) $90\%$
C) $1/3$
*D) $2/3$
>A) Bạn đã lấy 100% trừ tỉ lệ nhận nhầm 5%. Tỉ lệ ấy chia cho 900 câu sai, còn precision chia cho 135 câu được nhận.
>B) $90\%$ là recall, $90/100$: trong các câu đúng thì nhận được bao nhiêu. Precision hỏi theo chiều ngược lại.
>C) $45/135=1/3$ là phần câu sai trong số câu được nhận. Precision là phần còn lại, phần câu đúng.
E: Precision $=90/(90+45)=2/3$: trong 135 câu được thưởng có 45 câu sai. Tỉ lệ nhận nhầm chỉ 5% vì nó chia cho cả 900 câu sai, một mẫu số lớn hơn nhiều.
S: VR6.2

Q: Hai đề, mỗi đề sinh bốn câu, có nhãn $[1,0,0,0]$ và $[0,0,0,0]$. pass@2 trung bình là bao nhiêu?
A) $0{,}125$
*B) $0{,}25$
C) $0{,}5$
D) $0{,}22$
>A) $0{,}125$ là pass@1 trung bình. Với $k=2$ ta bốc hai câu, nên cơ hội có câu đúng lớn hơn.
>C) $0{,}5$ là pass@2 của riêng đề đầu. Đề sau không có câu đúng nào, nên trung bình hai đề chỉ còn một nửa.
>D) Bạn đã tính $1-(3/4)^2$ cho đề đầu, tức bốc có hoàn lại. Công thức dùng tổ hợp: bốc hai câu khác nhau trong bốn câu đã sinh.
E: Đề đầu cho $1-\binom32/\binom42=1-3/6=0{,}5$, đề sau cho $0$. Trung bình là $0{,}25$.
S: VR6.3

Q: Bạn có 50 đề, mỗi đề sinh 100 câu trả lời. Khi tính khoảng tin cậy, có thể coi đây là 5.000 mẫu độc lập không?
*A) Không, vì các câu cùng đề phụ thuộc nhau qua chính đề ấy
B) Có, nếu mỗi câu được sinh với một seed lấy mẫu khác nhau
C) Có, miễn là ta bootstrap trên cả 5.000 câu trả lời đó
D) Có, nếu nhiệt độ lấy mẫu đủ cao để các câu thật khác nhau
>B) Seed khác làm các câu khác chữ, nhưng chúng vẫn chung một đề. Đề khó thì cả 100 câu cùng dễ sai.
>C) Bốc lại theo câu trả lời coi mỗi câu như một đề mới, nên khoảng tin cậy hẹp một cách giả tạo. Phải bốc lại theo đề hoặc họ bài.
>D) Nhiệt độ cao làm câu trả lời đa dạng hơn, nhưng độ khó của đề vẫn đè lên mọi câu. Để biết đổi bộ đề thì ra sao, bạn vẫn chỉ có 50 đề.
E: Một trăm câu cho biết rõ mô hình làm đề ấy ra sao, nhưng không nói gì thêm về đề khác. Đơn vị để tính sai số là đề, nên bootstrap phải bốc lại theo đề và mang theo mọi câu của đề đó.
S: VR6.5

Q: Đoạn mã của bài chỉ tính vài thước đo trên dữ liệu tự đặt, chưa huấn luyện gì. Bạn được phép kết luận điều gì từ nó?
A) Đã tái lập được kết quả RLVR của một bài báo
B) Bộ chấm đang dùng đã đủ tốt để đem đi huấn luyện
*C) Các công thức cho ra đúng những con số mong đợi
D) Bộ chọn lấy câu đầu nói chung tốt hơn lấy câu cuối
>A) Tái lập cần huấn luyện và đánh giá một mô hình thật theo cùng quy trình. Ở đây chưa có mô hình nào.
>B) Bảng bốn ô trong mã là số tự đặt. Muốn biết bộ chấm của bạn ra sao, phải chấm một tập có nhãn độc lập của chính bạn.
>D) Hai đề tự đặt chỉ đủ để kiểm công thức. Bộ chọn nào tốt hơn thì phải đo theo cặp trên nhiều đề thật.
E: Mã minh họa quy trình và phép tính trên số tự đặt. Muốn nói về một mô hình hay một bộ chấm, phải có kết quả huấn luyện và đánh giá trên dữ liệu thật của chúng.
S: VR6.6
[[/]]
