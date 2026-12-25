@lesson u-razor | U7 | RL’s Razor: Vì sao RL "quên" ít hơn SFT
@sig meaning.p.analogy.h3.p.mathdeep.viz.anim.conceptlab.h3.p.key.note.code.anim.h3.ul.summary.reflist.h3.p.h3.p.p.quiz
@title
RL’s Razor: vì sao RL quên ít hơn SFT
@short
RL’s Razor
@lede
Dạy mô hình một kỹ năng mới, nó thường quên bớt kỹ năng cũ. Nhưng khi đã giỏi kỹ năng mới ngang nhau, mô hình học bằng RL lại quên ít hơn hẳn mô hình học bằng SFT. Lời giải thích hóa ra gói gọn trong một con số.
@studio
- Một bạn kết luận: "Vậy muốn khỏi quên thì cứ dùng RL." Hãy kể cho bạn ấy thí nghiệm SFT với dữ liệu được chọn riêng, và sửa lại câu kết luận cho đúng.
- Dựng lại ví dụ năm đáp án bằng giấy bút: hai phân phối cùng đúng khoảng $95\%$, một cái giữ tỉ lệ cũ giữa hai đáp án đúng, một cái dồn hết vào một đáp án. Vì sao KL của chúng khác nhau nhiều như vậy? Ví dụ này chưa nói được gì về mô hình thật?
- Bạn sắp fine-tune một mô hình đa năng để viết SQL. Hãy lập kế hoạch theo dõi mức quên: đo KL trên dữ liệu nào, kiểm tra trực tiếp những kỹ năng cũ nào, và kết quả nào sẽ cho thấy KL đã đánh lừa bạn?
@body

[[0 meaning]]
.why Fine-tune xong, bạn thường chỉ kiểm tra kỹ năng vừa dạy. Mô hình đã đánh rơi thứ gì trên đường thì không ai hay. RL’s Razor cho một dấu hiệu cảnh báo rẻ tiền: đo KL giữa mô hình mới và mô hình gốc trên dữ liệu nhiệm vụ mới. Bài này giúp bạn dùng nó cho đúng, và biết lúc nào nó không đủ.
.learn
- Hiểu mức quên và KL được đo trên dữ liệu nào, trong điều kiện nào.
- Giải thích được vì sao RL hay tìm tới lời giải ở gần mô hình gốc, và vì sao đó là xu hướng chứ chưa phải bảo đảm.
- Thiết kế một bộ kiểm tra kỹ năng cũ đi kèm chỉ số KL.
.pre Chương 4 về hai chiều KL, Chương 3 về OPD, KD9 về ca tiếng Lào và tiếng Thái, B4.6 về LoRA quên ít hơn, Chương 8 về việc Nemotron neo lại giữa pipeline.
.next U8 về việc chia công cho từng token, chuyện mà KL không đụng tới. MR8 về cách lập bảng theo dõi từng kỹ năng cũ.
[[/]]

Ở [KD9](lesson:kd-language-gap), hai lần chạy cùng dạy tiếng Lào với số câu gần như nhau, một mô hình mất hẳn tiếng Thái, mô hình kia chỉ mòn đi chút ít. **Catastrophic forgetting**, hay quên thảm họa, là vấn đề kinh điển ấy: fine-tune mô hình cho nhiệm vụ mới, nó giỏi lên ở đó nhưng kém đi ở những việc trước đây vẫn làm tốt. Shenfeld, Pari và Agrawal (MIT, 2025) cho SFT và RL cùng dạy một nhiệm vụ mới rồi so sánh. Họ thấy rằng kể cả khi đạt cùng độ chính xác ở nhiệm vụ mới, RL vẫn giữ kiến thức cũ tốt hơn hẳn. Cùng giỏi như nhau mà quên khác nhau, vậy khác biệt nằm ở đâu?

:::analogy Sửa nhà hay chuyển nhà
Bạn muốn có thêm một phòng làm việc. Bạn có thể sửa căn nhà đang ở: kê lại vài món đồ, mọi thứ khác gần như giữ nguyên. Bạn cũng có thể chuyển sang một căn nhà khác đã có sẵn phòng làm việc. Cả hai đều đạt mục tiêu, nhưng ở cách thứ hai, mọi thứ quen thuộc bị xáo trộn. RL thường giống cách đầu. SFT có thể dẫn mô hình đi theo cách sau.
:::

## U7.1 | Con số nào đoán được mức quên?

Nhóm tác giả thử lần lượt các nghi phạm hợp lý: trọng số thay đổi nhiều hay ít (đo bằng nhiều loại chuẩn), cập nhật có thưa không, gradient có hạng thấp không. Không cái nào giải thích được. Thứ giải thích được lại là **độ lệch KL giữa mô hình gốc và mô hình sau fine-tune, đo trên chính dữ liệu của nhiệm vụ mới**. Vẽ mức quên theo đại lượng này, các phương pháp khác nhau gần như rơi vào cùng một đường cong. Có thể coi đó là một "định luật quên" rút ra từ thực nghiệm.

KL có hai chiều, nên phải nói rõ chiều nào. Ở đây mô hình gốc $\pi_0$ đứng trước, tức ta lấy trung bình trên những gì mô hình gốc hay nói. Theo [Chương 4](lesson:kl), đó là chiều "sợ bỏ sót": KL phình lên khi mô hình mới gần như không còn nói điều mà mô hình gốc vẫn hay nói.

[[5 mathdeep]]
% công thức (giữ nguyên): \text{Mức quên}\;\approx\;f\Big(\mathbb{E}_{x\sim\mathcal{D}_{\text{mới}}}\big[D_{KL}\big(\pi_0(\cdot\mid x)\,\Vert\,\pi_\theta(\cdot\mid x)\big)\big]\Big)
.name "Định luật quên" ở dạng khái niệm
.read
- \pi_0 :: Mô hình gốc, trước khi fine-tune.
- \pi_\theta :: Mô hình sau khi fine-tune cho nhiệm vụ mới.
- x\sim\mathcal{D}_{\text{mới}} :: Đo trên các prompt của nhiệm vụ MỚI, không cần dữ liệu của nhiệm vụ cũ.
- f(\cdot) :: Một hàm tăng: KL càng lớn thì quên càng nhiều.
.whole Trong các thí nghiệm của bài báo, mức quên kỹ năng cũ chủ yếu đi theo việc mô hình đã rời xa chính nó bao nhiêu trên nhiệm vụ mới, dù rời đi bằng thuật toán nào.
.intuition Nghe hơi lạ: đo ở nhiệm vụ mới mà đoán được chuyện ở nhiệm vụ cũ. Một cách hiểu là mọi kỹ năng dùng chung một bộ tham số. Mô hình càng phải đổi cách trả lời nhiều để làm việc mới, các kỹ năng khác càng dễ bị kéo lệch theo.
.origin Tên "RL’s Razor" mượn từ "dao cạo Occam": trong vô số cách giải được nhiệm vụ mới, RL nghiêng về cách GẦN mô hình gốc nhất, tính theo KL.
[[/]]

[[6 viz]]
[[/]]

[[7 anim]]
% scene=forget id=anim-u-razor-1
.lens Theo dõi điểm toán trong lúc mô hình học kỹ năng khác. So với đỉnh cũ, nó mất bao nhiêu? Bật bước phục hồi rồi so lại.
[[/]]

[[8 conceptlab]]
% model=bestofn id=u-razor-lab-1
.lens Tạm rời chuyện quên để nhớ lại một giới hạn: thử nhiều lần chỉ giúp với những prompt mô hình vốn có cơ hội làm đúng. Đổi phần prompt giải được và xem đường cong dừng ở đâu.
[[/]]

## U7.2 | Vì sao RL hay tìm lời giải "gần nhà"

Vậy vì sao RL lại hay ra KL thấp? Hãy nghĩ xem mỗi phương pháp học từ đâu. RL on-policy học trên **chính những câu mô hình vừa sinh ra**: câu nào được thưởng thì tăng xác suất, câu nào bị phạt thì giảm. Nó sắp xếp lại những gì mô hình vốn đã có thể nói, nên trong thiết lập của bài báo, lời giải tìm được thường nằm gần điểm xuất phát. SFT thì kéo mô hình về phía một phân phối **bên ngoài**, gồm các câu trả lời mẫu do người hoặc mô hình khác viết, và phân phối ấy có thể ở rất xa.

Đây là một xu hướng. RL không có sợi dây nào buộc KL phải nhỏ (trừ khi bạn cộng thêm số hạng KL như ở [HF3](lesson:hf-objective)), nên chạy đủ lâu hoặc đủ mạnh thì nó vẫn có thể đi xa.

:::key SFT cũng quên ít nếu có dữ liệu phù hợp
Nếu KL thật sự là thủ phạm, thì SFT với KL nhỏ cũng phải quên ít. Tác giả kiểm tra đúng điều này. Họ dựng một tập dữ liệu SFT "lý tưởng", được chọn sao cho KL tới mô hình gốc nhỏ nhất trong mọi cách đạt $100\%$ độ chính xác. SFT trên tập ấy khiến mô hình quên **còn ít hơn cả RL**. Vậy trong các thí nghiệm này, yếu tố quyết định là KL. RL có lợi thế vì nó tự nhiên hay tìm tới lời giải có KL thấp.
:::

:::note Liên hệ với on-policy distillation
Đây là một lý do khiến OPD và MOPD (Chương 3, 6) hấp dẫn. Chúng cũng huấn luyện trên chính câu trả lời của student, nên có cùng xu hướng ở "gần nhà" như RL, lại thêm tín hiệu dày theo từng token từ teacher. Một nghiên cứu cùng thời ("Retaining by Doing", 2025) cũng đi tới kết luận tương tự rằng dữ liệu on-policy giúp giảm quên. Chuyện này nối thẳng với tình trạng "bập bênh" giữa các năng lực mà Chương 1 đã nêu: giỏi toán lên thì viết mã kém đi.
:::

[[13 code]]
.title Ví dụ nhỏ: cùng độ chính xác, KL khác xa nhau
.prompt Mô hình gốc có một phân phối trên 5 đáp án, và nhiệm vụ mới coi đáp án 1 và 2 là đúng. So hai cách đạt khoảng $95\%$ độ chính xác: (a) kiểu RL, tăng xác suất các đáp án đúng theo phần thưởng; (b) kiểu SFT, dồn gần hết xác suất vào một đáp án mẫu. Đo KL từ mô hình gốc tới mỗi phân phối. Đoán trước xem bên nào lớn hơn, lớn hơn mấy lần.
.explain Cả hai đều đúng khoảng $95\%$. KL của kiểu RL là $0{,}688$, của kiểu SFT là $1{,}6956$, lớn hơn khoảng $2{,}46$ lần. Kiểu RL giữ nguyên tỉ lệ giữa đáp án 1 và 2 như ở mô hình gốc. Kiểu SFT gần như xóa đáp án 1, dù nó cũng đúng, và đó là chỗ KL tăng vọt.

Ví dụ này cho thấy hai phân phối có thể xa gốc khác nhau dù cùng độ chính xác. Nó không đo kiến thức nào bị quên cả.
[[/]]

:::slow Xóa một đáp án đúng thì đắt tới đâu?
Mỗi đáp án góp vào KL một lượng $\pi_0\ln(\pi_0/\pi_\theta)$. Đáp án 1 có xác suất gốc $0{,}30$. Kiểu SFT đẩy nó xuống $0{,}01$, nên riêng nó góp $0{,}30\ln30\approx1{,}02$. Kiểu RL lại nâng nó lên khoảng $0{,}52$, phần góp thành $-0{,}16$. Chênh nhau gần $1{,}2$ chỉ ở một đáp án. Mô hình gốc càng hay nói điều gì, làm mất điều đó càng tốn KL.
:::

[[14 anim]]
% scene=trust id=anim-u-razor-2
.lens Cùng một bước đi trong không gian tham số, KL lại khác nhau tùy điểm xuất phát. Vì sao đo quãng đường của trọng số không thay được cho KL?
[[/]]

## U7.3 | Đem KL ra dùng trong thực tế

Con số này rẻ, nên dùng được ở nhiều chỗ:

- **Đo trong lúc huấn luyện.** Lâu lâu tính KL giữa mô hình đang học và mô hình gốc trên một nhóm nhỏ prompt của nhiệm vụ *mới*. Phép đo này rẻ, không đòi dữ liệu cũ, và theo RL’s Razor thì nó báo trước được mức quên.
- **Chọn điểm dừng.** Hai checkpoint cùng độ chính xác ở nhiệm vụ mới thì nghiêng về bản có KL thấp hơn.
- **Chọn phương pháp.** Khi không muốn quên, ưu tiên dữ liệu on-policy (RL, OPD), LoRA (Bài B4.6), hoặc dữ liệu SFT gần với phân phối của mô hình, chẳng hạn những câu do chính mô hình sinh ra rồi lọc lại.
- **Thả neo.** Teacher "Self" của MiMo, tức một bản chụp của chính student (Chương 6.5), và việc neo lại giữa pipeline của Nemotron (Chương 8) đều là cách chủ động giữ KL thấp.

[[17 summary]]
.items
- Ở cùng độ chính xác trên nhiệm vụ mới, RL quên ít hơn SFT trong các thí nghiệm của bài báo, và mức quên đi theo KL giữa mô hình gốc và mô hình mới.
- Dữ liệu, điểm khởi đầu, mục tiêu và cách tối ưu cùng quyết định mô hình đi xa tới đâu. SFT với dữ liệu được chọn cho KL nhỏ nhất còn quên ít hơn cả RL.
- Dùng KL như chuông báo sớm, rồi kiểm tra trực tiếp kỹ năng cũ theo từng lĩnh vực với cùng ngân sách.
[[/]]

[[18 reflist]]
[[/]]

## U7.4 | Khi KL nhỏ mà mô hình vẫn quên

Chuông báo nào cũng có lúc im khi đáng ra phải kêu. Bạn đo KL trên prompt của nhiệm vụ mới, và nó nhỏ. Điều đó cho biết hai mô hình cư xử giống nhau *trên những prompt ấy*. Ở một lĩnh vực cũ chẳng dính dáng gì tới nhiệm vụ mới, chúng vẫn có thể khác nhau nhiều. Mối liên hệ giữa KL và mức quên đã được kiểm chứng trong các thiết lập của bài báo, còn trong hệ thống của bạn thì chưa ai kiểm chứng. Vậy nếu vẫn còn dữ liệu cũ, hãy giữ riêng một tập để đo trực tiếp phần bị tụt.

Cũng cần đọc ví dụ năm đáp án cho đúng mức: phân phối "kiểu RL" ở đó được dựng thẳng từ công thức policy tối ưu ở [HF3](lesson:hf-objective). Một optimizer RL thật có đi tới đúng phân phối ấy hay không còn tùy mục tiêu và cách huấn luyện.

:::far Giá tối thiểu để đúng $95\%$
[KL1](lesson:kl-partitions) tách KL thành hai phần: giữa các nhóm và bên trong từng nhóm. Lấy hai nhóm "đúng" và "sai". Mô hình gốc đúng $55\%$, nên muốn lên $95\%$, phần giữa hai nhóm tốn $0{,}688$, dù đi đường nào. Kiểu RL giữ nguyên tỉ lệ bên trong nhóm nên chỉ trả đúng chừng ấy. Kiểu SFT trả thêm khoảng $1$ nữa cho việc xáo trộn bên trong, thứ mà nhiệm vụ mới không hề đòi hỏi.
:::

## U7.5 | Bạn muốn giữ lại điều gì?

Trước khi đo, hãy viết ra điều mình muốn giữ. "Vẫn dịch tốt tiếng Pháp" thì cần bài kiểm tra tiếng Pháp. "Vẫn vừa làm toán vừa theo đúng định dạng" thì cần bài kiểm tra có cả hai yêu cầu cùng lúc, vì giữ được từng kỹ năng riêng chưa chắc giữ được khả năng phối hợp chúng. KL chỉ nói về những prompt bạn đã đưa vào.

Cái neo cũng cần được gọi tên cho rõ: teacher Self là bản đóng băng, bản trung bình trượt (EMA), hay bản đang học? Neo mà di chuyển theo mô hình thì KL tới neo có thể luôn nhỏ trong khi cả hai cùng trôi xa khỏi điểm xuất phát.

Để biến ý này thành thói quen, [MR8](lesson:mr8) hướng dẫn lập bảng theo dõi từng kỹ năng cũ qua các giai đoạn, còn [MI3](lesson:mi-conditioning-composition) thêm các bài kiểm tra phối hợp kỹ năng. KL giúp bạn biết khi nào nên lo. Những bài kiểm tra này mới cho biết mô hình đã mất gì.

[[24 quiz]]
.qs
Q: Hai checkpoint có cùng độ chính xác trên nhiệm vụ mới. Theo RL’s Razor, nên chọn cái nào để ít quên nhất?
A) Cái được huấn luyện lâu hơn
*B) Cái có KL tới mô hình gốc thấp hơn, đo trên dữ liệu nhiệm vụ mới
C) Cái có trọng số thay đổi ở ít lớp hơn
D) Cái có loss huấn luyện thấp hơn
E: Trong các thí nghiệm của bài báo, KL trên dữ liệu mới đoán được mức quên ở nhiệm vụ cũ, còn mức thay đổi trọng số thì không. Nếu có dữ liệu cũ, hãy kiểm tra thêm bằng cách đo trực tiếp.

Q: Đại lượng nào dự đoán tốt mức quên kỹ năng cũ?
A) Số tham số thay đổi
*B) KL giữa mô hình gốc và mô hình sau fine-tune, đo trên dữ liệu của nhiệm vụ MỚI
C) Learning rate đã dùng
D) Số epoch huấn luyện
E: Vẽ mức quên theo KL này, các phương pháp khác nhau gần như nằm trên cùng một đường cong. Các ứng viên khác không làm được như vậy.

Q: Vì sao RL có xu hướng đi xa mô hình gốc ít hơn SFT?
A) Vì RL dùng ít GPU hơn
*B) Vì RL học trên câu trả lời của chính mô hình và sắp xếp lại chúng, còn SFT kéo mô hình về một phân phối bên ngoài
C) Vì RL không cần tính gradient
D) Vì loss của RL luôn có một số hạng KL giữ mô hình lại
E: RL giống "sửa nhà", SFT có thể thành "chuyển nhà". Xu hướng này đến từ dữ liệu on-policy, chứ RL không có ràng buộc nào bắt KL phải nhỏ.

Q: Thí nghiệm SFT trên dữ liệu có KL tối thiểu cho thấy điều gì?
A) SFT lúc nào cũng quên nhiều hơn
*B) Khi dữ liệu được chọn cho KL nhỏ nhất, SFT quên còn ít hơn RL, nên yếu tố quyết định là KL chứ không phải tên thuật toán
C) RL luôn là lựa chọn tốt nhất
D) KL không liên quan tới mức quên
E: Thí nghiệm này tách được hai thứ vốn hay đi cùng nhau: dùng RL và có KL thấp. Khi SFT cũng có KL thấp, lợi thế của RL biến mất.
[[/]]
