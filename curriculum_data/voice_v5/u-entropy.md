@lesson u-entropy | U4 | Sụp đổ Entropy: Khi model tự tin quá sớm
@sig meaning.p.analogy.h3.p.mathdeep.viz.anim.conceptlab.h3.mathdeep.h3.p.ul.p.key.code.h3.ul.summary.reflist.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.quiz
@title
Sụp đổ entropy: khi mô hình tự tin quá sớm
@short
Sụp đổ entropy
@lede
Trong hầu hết các lần chạy RL cho suy luận, entropy của policy tụt rất nhanh ngay từ đầu, rồi hiệu năng cũng chững lại theo. Một nghiên cứu năm 2025 khớp được chuyện này bằng một công thức ngắn, và tìm ra cách làm nó chậm lại.
@studio
- Một bạn nhìn biểu đồ entropy giảm và nói: "Hỏng rồi, mô hình sắp hết khả năng học." Hãy dùng một ví dụ hai đáp án để cho bạn ấy thấy entropy giảm có lúc là tin vui, có lúc là tin buồn, và cần nhìn thêm gì để phân biệt.
- Bắt đầu từ $p=\operatorname{softmax}(z)$, tự suy ra vì sao entropy đổi theo $-\operatorname{Cov}(\log p,\Delta z)$. Chỉ rõ lúc nào được thay $\Delta z$ bằng advantage, lúc nào không.
- Lần chạy của bạn có entropy tụt một nửa sau 200 bước, còn điểm thì đứng yên. Hãy chọn một núm vặn trong bài, dự đoán bằng số chuyện sẽ xảy ra, và thiết kế phép so sánh cùng ngân sách có thể bác bỏ dự đoán ấy.
@body

[[0 meaning]]
.why RL học bằng cách thử. Nếu mô hình sớm chỉ còn thử một cách, nó không còn gì mới để học. Entropy là con số theo dõi chuyện đó, nhưng rất dễ đọc sai: thấp chưa hẳn là xấu, cao chưa hẳn là tốt. Bài này giúp bạn hiểu entropy giảm theo cơ chế nào, và khi nào thì nên can thiệp.
.learn
- Đọc đường khớp $R=-a\,e^{\mathcal{H}}+b$ đúng mức: nó mô tả các lần chạy đã đo, chưa phải cái trần của mọi mô hình.
- Suy ra entropy tăng hay giảm khi logit nhích đi một chút.
- Biết các núm vặn thực tế để giữ entropy, và cách theo dõi chúng.
.pre F2 về entropy, F3 về policy gradient, PB2 về hiệp phương sai, R4.5 và VR5 về phép nới trần cắt của DAPO.
.next A3 về những token rẽ nhánh, nơi entropy cao. D4 về một mô hình né token khó đoán và cái giá phải trả.
[[/]]

Entropy (F2) đo mức độ phân vân của mô hình khi chọn token tiếp theo. Entropy cao nghĩa là còn nhiều hướng được cân nhắc; entropy thấp nghĩa là mô hình gần như luôn chọn một đáp án. Muốn RL tìm ra cách giải mới, mô hình phải còn **khám phá**, tức là còn giữ một mức phân vân nào đó.

:::analogy Người mới vào nghề
Một đầu bếp mới thử đủ kiểu nêm nếm. Sau vài lần được khen, anh chỉ còn nấu đúng một công thức. Nếu đó là công thức ngon nhất thì tốt. Nếu nó chỉ tình cờ được khen sớm, anh sẽ không bao giờ biết có món ngon hơn.

Nhìn từ ngoài, hai trường hợp giống hệt nhau: anh đều ít thử món mới. Entropy cũng thế. Nó đếm xem mô hình còn thử nhiều hay ít, chứ không nói những thứ đang thử có đáng thử không.
:::

## U4.1 | Một đường cong khớp đến ngạc nhiên

Cui và cộng sự (2025) chạy RL rất nhiều lần mà không can thiệp gì vào entropy. Lần nào entropy cũng giảm mạnh từ đầu, và trong lúc nó giảm thì hiệu năng tăng. Đáng chú ý là hai đại lượng đi cùng nhau rất đều, tới mức một công thức hai hệ số là đủ để mô tả:

[[5 mathdeep]]
% công thức (giữ nguyên): R=-a\,e^{\mathcal{H}}+b\qquad\Rightarrow\qquad \text{khi }\mathcal{H}=0:\;R=b-a
.name Quan hệ giữa entropy và hiệu năng
.read
- \mathcal{H} :: Entropy của policy. Muốn so hai lần chạy, phải đo nó theo cùng một cách: cùng loại prefix, cùng kiểu lấy trung bình, cùng cơ số log.
- R :: Hiệu năng trên tập kiểm định.
- a,\;b :: Hai hệ số, khớp riêng từ dữ liệu của từng lần chạy.
- b-a :: Hiệu năng mà đường cong dự báo khi entropy cạn hẳn.
.whole Entropy giảm thì $e^{\mathcal{H}}$ giảm và $R$ tăng, nhưng mỗi phần entropy tiêu đi lại đổi được ít điểm hơn phần trước. Khi $\mathcal{H}=0$ thì hết thứ để đổi, và đường cong dừng ở $b-a$.
.intuition Có thể coi entropy như một khoản tiền mà quá trình huấn luyện đem đổi lấy điểm. Hình ảnh này hợp với các lần chạy đã đo. Đổi bài toán, mô hình, phần thưởng hay optimizer thì đường cong cũng đổi, nên $b-a$ là một dự báo, chưa phải giới hạn của mọi cách huấn luyện. Chính bài báo (§2.6) cũng nêu những thiết lập có kiểu entropy khác.
.origin Đây là quy luật thực nghiệm, giống scaling law: nó đến từ việc khớp rất sát trên nhiều mô hình và bộ dữ liệu, không được suy ra thuần từ lý thuyết.
[[/]]

[[6 viz]]
[[/]]

[[7 anim]]
% scene=entropyc id=anim-u-entropy-1
.lens Mọi cách giải ở đây đều được thưởng như nhau. Chạy không có khuyến khích đa dạng rồi bật nó lên, và so entropy còn lại sau sáu vòng.
[[/]]

[[8 conceptlab]]
% model=information id=u-entropy-lab-1
.lens Giữ nguyên $p$, chỉ kéo $q$. Entropy của $p$ đứng yên, còn phần KL tăng khi mô hình đoán lệch. Hai thứ này rất hay bị gọi lẫn.
[[/]]

## U4.2 | Khi nào entropy giảm? Hãy nhìn hiệp phương sai

Đường cong ở trên cho biết chuyện gì xảy ra. Giờ ta hỏi vì sao. Đứng tại một prefix cố định, mỗi lần cập nhật làm các logit nhích đi một chút. Nếu những token vốn đã nhiều khả năng lại được nâng lên, phân phối nhọn thêm và entropy giảm. Nếu token hiếm được nâng, phân phối dàn ra và entropy tăng. Vậy ta cần một con số trả lời câu "token nhiều khả năng có hay được nâng không". Hiệp phương sai ở PB2 làm đúng việc đó: nó dương khi hai đại lượng hay cùng cao hoặc cùng thấp so với trung bình của mình, và âm khi cái này cao thì cái kia thấp. Hai đại lượng ở đây là $\log\pi$ của token và mức nhích logit của nó.

[[10 mathdeep]]
% công thức (giữ nguyên): \Delta H_s\approx-\operatorname{Cov}_{a\sim\pi(\cdot|s)}\big(\log\pi(a|s),\Delta z_{s,a}\big)
.name Entropy đổi thế nào khi logit nhích một chút
.read
- \Delta z :: Mức nhích thật sự của từng logit tại prefix này. Nó không mặc nhiên bằng $\eta$ nhân advantage.
- \operatorname{Cov}_{a\sim\pi} :: Hiệp phương sai tính với trọng số là chính policy trước khi cập nhật.
- \Delta H_s :: Thay đổi entropy tại một prefix, tính gần đúng bậc một. Muốn ra con số trung bình trên dữ liệu, còn phải tính xem mỗi prefix được ghé nhiều hay ít.
.whole Dấu của hiệp phương sai quyết định entropy tăng hay giảm. Nếu ta tự đặt quy tắc cập nhật là $\Delta z=\eta A$ thì công thức thành $-\eta\operatorname{Cov}(\log\pi,A)$. Với Adam, với policy gradient thông thường hay với tham số dùng chung giữa các prefix, phải lấy mức nhích thật.
.intuition Lấy $p=(0{,}8;\,0{,}2)$. Nâng logit của token đầu thì entropy giảm. Nâng logit của token thứ hai thì entropy tăng. Còn khi phân phối đều, thay đổi bậc một bằng 0, và chỉ bước đi đủ lớn mới làm entropy đổi.
.origin Mục 3.1 và 3.2 của Cui và cộng sự xét lần lượt mức nhích logit tổng quát, policy gradient dạng bảng, và natural policy gradient. Bài IT9 có lab với các ví dụ tính tay.
[[/]]

:::slow Công thức này đoán có trúng không?
Thử với $p=(0{,}8;\,0{,}2)$, entropy khoảng $0{,}5004$. Nâng logit đầu thêm $0{,}1$. Token đầu vốn đã mạnh lại được nâng, nên hiệp phương sai dương, và tính ra bằng khoảng $0{,}0222$. Công thức đoán entropy giảm $0{,}0222$. Giờ tính thật: softmax lại, xác suất thành $(0{,}8155;\,0{,}1845)$, entropy còn khoảng $0{,}4781$, tức giảm $0{,}0223$. Bước nhỏ thì đoán rất sát. Bước càng lớn, sai số càng rõ.
:::

## U4.3 | Clip-Cov và KL-Cov: kìm đúng những token đang rút cạn entropy

Phản xạ đầu tiên khi thấy entropy tụt là cộng thêm một số hạng entropy vào loss. SAC ở [R11](lesson:rl-continuous) làm vậy cho robot. Với LLM, cách này khó chỉnh và có thể làm hại hiệu năng, vì nó đẩy mọi token như nhau. Công thức vừa rồi gợi ý một cách khéo hơn: chỉ **một nhóm nhỏ token có hiệp phương sai lớn** gây ra phần lớn chuyện tụt entropy. Vậy ta chỉ can thiệp vào nhóm đó:

- **Clip-Cov** chọn ngẫu nhiên một phần nhỏ trong số các token có hiệp phương sai dương và lớn, rồi ngắt gradient của chúng.
- **KL-Cov** không ngắt hẳn mà đặt thêm hình phạt KL lên những token có hiệp phương sai lớn nhất, để chúng thay đổi chậm lại.

Bài báo cho thấy hiệu năng có cải thiện trên các mô hình và bài toán họ thử. Muốn biết nó có giúp bạn không, hãy ghim đúng mã nguồn và cấu hình của tác giả, rồi so với bản gốc dưới cùng một ngân sách.

:::key Giữ khả năng khám phá: một ý, nhiều bài
Bạn đã gặp ý này ở [VR5](lesson:vr-systems), khi DAPO nới trần cắt để token hiếm có cơ hội tăng (clip-higher). Bạn sẽ gặp lại nó ở [A3](lesson:g6-tokent), nơi tín hiệu học tập trung vào khoảng 20% token có entropy cao, và ở [D4](lesson:g7-flextrap), nơi mô hình né token khó đoán rồi mất dần khả năng khám phá. Bài này thêm vào đó một đường khớp định lượng và một cơ chế.
:::

[[16 code]]
.title Bài toán năm hành động: dự đoán entropy sẽ đổi bao nhiêu
.prompt Có 5 hành động với phần thưởng cố định, policy ban đầu chia đều. Mỗi bước ta tự cập nhật logit theo quy tắc $\Delta z=\eta A$ với $\eta=0{,}3$. Hãy so mức đổi entropy thật với dự đoán $-\eta\operatorname{Cov}(\log\pi,A)$.

Trước khi chạy, đoán xem dự đoán ở bước 0 bằng bao nhiêu.
.explain Ở bước 0 phân phối còn đều nên dự đoán bằng đúng 0, trong khi entropy thật vẫn giảm $0{,}0061$ do hiệu ứng bậc hai. Các bước sau dự đoán bám sát dần: ở bước 5 nó cho $-0{,}0494$, so với mức thật $-0{,}0520$. Cả sáu bước, entropy đều giảm nhanh hơn dự đoán một chút.

Quy tắc cập nhật ở đây là do ta tự đặt. Với mô hình thật chạy Adam và dùng chung tham số, bạn phải đo $\Delta z$ thật rồi mới đưa vào công thức.
[[/]]

## U4.4 | Những núm vặn để giữ entropy

Clip-Cov và KL-Cov là hai cách mới. Đặt chúng cạnh những cách bạn đã biết thì thấy mỗi cách vặn vào một chỗ khác nhau: lúc lấy mẫu, trong phép cắt, trong loss, hay ở dữ liệu.

- **Nhiệt độ khi sinh câu.** Tăng nhiệt độ làm mẫu lấy ra đa dạng hơn, nhưng logit gốc của mô hình vẫn y nguyên. Nhớ ghi log-xác suất theo đúng phân phối đã lấy mẫu.
- **Clip-higher.** Chỉ nới trần trên $\varepsilon_{\text{high}}$ (DAPO dùng khoảng $0{,}28$ so với $0{,}2$), để token xác suất thấp mà có advantage dương được tăng nhiều hơn (R4.5, VR5).
- **Clip-Cov và KL-Cov.** Can thiệp vào nhóm nhỏ token có hiệp phương sai lớn, như ở U4.3.
- **Entropy bonus.** Cộng thẳng entropy vào mục tiêu. Đơn giản, nhưng khó chỉnh, dễ làm hại hiệu năng hoặc khiến entropy bùng lên.
- **Chọn dữ liệu.** Bỏ những prompt quá dễ (Bài A1.5). Chúng tiêu entropy mà gần như không dạy được gì.
- **Theo dõi cho đúng.** Ghi rõ entropy của policy gốc hay của phân phối đã lấy mẫu, đơn vị gì, lấy trung bình trên những prefix nào, và đường cong được khớp trên khoảng nào. Đổi công thức huấn luyện hay lĩnh vực thì khớp lại.

[[19 summary]]
.items
- $R=-a\,e^{\mathcal{H}}+b$ khớp rất sát trong các lần chạy đã nghiên cứu. Giá trị $b-a$ là dự báo của đường cong, chưa phải trần chung cho mọi cách huấn luyện.
- Tại một prefix, entropy đổi xấp xỉ $-\operatorname{Cov}(\log\pi,\Delta z)$: nâng token vốn đã mạnh thì entropy giảm, nâng token yếu thì entropy tăng.
- Nhiệt độ, clip-higher, Clip-Cov, KL-Cov, chọn dữ liệu và entropy bonus đều là lựa chọn cần so dưới cùng ngân sách. Entropy cao hay thấp chưa cho biết câu trả lời đúng hay sai.
[[/]]

[[20 reflist]]
[[/]]

Muốn đào sâu phần đo đạc, bạn có ba bài đi kèm: [IT1](lesson:it-coding) tách entropy khỏi độ đúng, [IT8](lesson:it-sequences) bàn về trọng số theo prefix và độ dài, [IT9](lesson:it-measurement) phân biệt các loại entropy và suy ra công thức hiệp phương sai.

## U4.5 | Tự suy công thức hiệp phương sai

Ở U4.2 ta đã dùng công thức như một món đồ có sẵn. Giờ ta dựng lại nó. Đi từ $p=\operatorname{softmax}(z)$. Nâng một logit $z_j$ thì xác suất $p_j$ tăng, còn mọi token khác giảm theo tỉ lệ: $\partial p_k/\partial z_j=p_k(\mathbf 1[k=j]-p_j)$. Thay vào $H=-\sum_kp_k\log p_k$ và gom lại, đạo hàm của entropy theo từng logit là $\partial H/\partial z_j=-p_j\big(\log p_j-\mathbb{E}_p\log p\big)$. Nhân với mức nhích $\Delta z_j$ rồi cộng theo $j$, ta được đúng định nghĩa hiệp phương sai: $\Delta H\approx-\operatorname{Cov}_p(\log p,\Delta z)$.

Mọi thứ diễn ra tại một prefix, với bước nhỏ. Trong mạng thật, các logit không tự do nhích riêng lẻ mà cùng phụ thuộc một bộ tham số, nên $\Delta z$ phải lấy từ hai lần chạy mô hình, trước và sau khi cập nhật.

Thay số cho $p=(0{,}8;\,0{,}2)$. Nhích logit đầu thêm $\epsilon$, entropy đổi $-0{,}16\ln4\cdot\epsilon$, với $0{,}16=0{,}8\times0{,}2$. Nhích logit thứ hai thêm $\epsilon$ thì được đúng con số ấy với dấu ngược lại. Còn tại $p=(0{,}5;\,0{,}5)$, đạo hàm bằng 0 theo mọi hướng. Nhưng ta đang đứng ở đỉnh của entropy, nên bước hẳn sang bên nào cũng đi xuống. Dự đoán bậc một bằng 0 không có nghĩa là entropy đứng yên, và đó là điều bạn vừa thấy ở bước 0 của bài lập trình.

:::far Phần thưởng cũng đổi theo một hiệp phương sai
Phép tính trên không riêng gì entropy. Với điểm $A$ cố định cho từng token, làm y như vậy ta được $\Delta\mathbb E_p[A]\approx\operatorname{Cov}_p(A,\Delta z)$. Chọn $\Delta z=\eta A$ thì vế phải thành $\eta\operatorname{Var}_p(A)$, không bao giờ âm. Còn entropy đổi theo $-\eta\operatorname{Cov}_p(\log p,A)$, dấu nào cũng có thể. Vậy phần thưởng tăng không buộc entropy giảm. Entropy chỉ giảm khi thứ được khen cũng là thứ mô hình vốn hay chọn.
:::

Còn một cái bẫy khi đọc biểu đồ. Entropy trung bình trên các câu vừa sinh có thể đổi vì policy đổi, mà cũng có thể vì tập prefix đã khác: prompt khác, câu dài hơn, cách lấy mẫu khác.

Thứ tự lấy trung bình cũng quan trọng. Lấy hai prefix, mỗi prefix mô hình chắc chắn chọn một token, nhưng là hai token khác nhau. Entropy tại từng prefix bằng 0, trung bình vẫn 0. Nếu trộn hai phân phối trước rồi mới tính, ta lại được $\ln2$. Vậy thấy entropy trên màn hình tăng, hãy hỏi nó được tính theo cách nào trước khi mừng là mô hình khám phá nhiều hơn; IT8 và IT9 cho định nghĩa đầy đủ. Và khi so các phương pháp giữ entropy với nhau, hãy so bằng điểm của bài toán dưới cùng ngân sách, đừng so bằng chính entropy.

## U4.6 | Entropy giảm: tin vui hay tin buồn?

Xét một prefix chỉ có hai kết cục. Xác suất của đáp án đúng tăng từ $0{,}5$ lên $0{,}9$: entropy giảm, tỉ lệ thành công tăng. Ở một prefix khác, xác suất $0{,}9$ ấy lại dồn vào đáp án sai: entropy giảm y như vậy, còn chất lượng đi xuống. Trên biểu đồ entropy trung bình, hai chuyện này là một. Muốn phân biệt, hãy đặt cạnh nó phần thưởng của mẫu, độ chính xác chấm độc lập, số đáp án khác nhau, độ dài và tỉ lệ câu bị cắt cụt, tất cả trên cùng nhóm dữ liệu.

Nếu lấy mẫu có nhiệt độ hoặc top-p, nên ghi hai cột: entropy từ logit gốc và entropy của phân phối thật sự đã lấy mẫu. Trước khi gọi tên "sụp đổ", kiểm tra thêm hai nghi phạm dễ bỏ sót: cấu hình giải mã có đổi không, và con số trung bình có đang bị vài câu rất dài lấn át không. [IT9](lesson:it-measurement) nói kỹ về cách đo, [GR3](lesson:gr-update-audit) ghép các chỉ số theo từng batch.

## U4.7 | Cùng tự tin, nhưng tự tin vào điều gì?

Nếu có teacher, bạn có thêm một công cụ để trả lời câu hỏi ở mục trước, là KL tới teacher. Cho teacher $q=(0{,}9;\,0{,}1)$ và student ban đầu $p=(1/2;\,1/2)$. Xét hai cách cập nhật: $p_A=(0{,}9;\,0{,}1)$ và $p_B=(0{,}1;\,0{,}9)$. Cả hai có cùng entropy, đều thấp hơn lúc đầu. Nhưng $\mathrm{KL}(p_A\,\|\,q)=0$, còn $\mathrm{KL}(p_B\,\|\,q)=0{,}8\ln9$. Một student đã học đúng teacher, một student tự tin y như thế vào điều ngược lại. Entropy không phân biệt được hai người này.

Vì vậy khi theo dõi entropy, hãy kèm theo độ đúng, xác suất tại vài prefix cụ thể, và khoảng cách tới teacher hay mô hình tham chiếu nếu có. [KL1](lesson:kl-partitions) tách KL theo từng sự kiện, còn [KL3](lesson:kl-estimation-audit) nhắc rằng ước lượng KL từ vài token lấy mẫu có thể rất nhiễu.

## U4.8 | Giữ nguyên bộ prefix khi so hai giai đoạn

Quay lại cái bẫy ở U4.5, lần này với cách gỡ. Giả sử entropy trung bình ở giai đoạn B thấp hơn giai đoạn A. Có thể policy đã đổi, cũng có thể mô hình chỉ đang đi tới những đoạn văn khác, dài ngắn khác. Cách tách hai khả năng là chuẩn bị sẵn một bộ prefix cố định, dùng cùng tokenizer, cùng nhiệt độ, cùng trọng số theo vị trí, rồi đo entropy của cả hai giai đoạn trên bộ ấy. Con số này nói về policy. Entropy trên các câu tự sinh nói về những nơi mô hình thật sự đi tới. Hai phép đo trả lời hai câu hỏi, nên giữ cả hai.

Nếu độ chính xác môn toán giảm cùng lúc với entropy và độ dài suy luận, đó mới là một mối tương quan cần kiểm tra. Khi can thiệp bằng cách đổi ngân sách độ dài, cách lấy mẫu hay số hạng điều chuẩn, bạn cũng đổi luôn lượng tính toán, vậy hãy cho các nhánh xuất phát từ cùng một điểm và ghi lại mọi thứ đã đổi. [Chương 8](lesson:nemotron) là một báo cáo có những quan sát kiểu này, và [CS1](lesson:cs-ablation-design) chỉ cách dựng thí nghiệm để hỏi thẳng vào nguyên nhân.

[[34 quiz]]
.qs
Q: Clip-higher của DAPO giúp giữ entropy bằng cách nào?
A) Giảm learning rate khi entropy tụt
*B) Nới riêng trần trên của khoảng cắt, để token xác suất thấp có advantage dương được tăng nhiều hơn mỗi vòng
C) Tăng số GPU để sinh nhiều câu hơn
D) Bỏ số hạng KL khỏi loss
E: Với khoảng cắt đối xứng $0{,}2$, mục tiêu thôi khuyến khích tăng thêm khi tỉ số vượt $1{,}2$. Token hiếm vì thế lên rất chậm. Xác suất thật vẫn có thể tăng hơn mức đó, do các mẫu khác và tham số dùng chung.

Q: Đường khớp $R=-a\,e^{\mathcal{H}}+b$ cho biết điều gì?
A) Entropy càng cao thì hiệu năng luôn càng thấp, với mọi mô hình
*B) Trong thiết lập đã khớp, khi entropy cạn thì hiệu năng được dự báo là $b-a$
C) Entropy không liên quan tới hiệu năng
D) Hiệu năng cuối cùng luôn bằng 1
E: Thay $\mathcal{H}=0$ thì $e^{0}=1$ nên $R=b-a$. Đây là dự báo từ dữ liệu của chính những lần chạy ấy. Mục 2.6 của bài báo có nêu các thiết lập với kiểu entropy khác.

Q: Tại một prefix cố định với softmax, logit nhích đi một lượng nhỏ $\Delta z$. Entropy đổi thế nào ở bậc một?
A) Luôn giảm
*B) Đổi một lượng $-\operatorname{Cov}_\pi(\log\pi,\Delta z)$, có thể dương hoặc âm
C) Luôn bằng $-\eta\operatorname{Cov}(\log\pi,A)$, dù dùng optimizer nào
D) Không phụ thuộc vào cách cập nhật
E: Nâng token vốn đã mạnh thì entropy giảm, nâng token yếu thì tăng. Chỉ được thay $\Delta z$ bằng $\eta A$ khi quy tắc cập nhật đúng là như vậy.

Q: Clip-Cov khác cách cộng entropy bonus thông thường ở đâu?
A) Không khác gì, chỉ đổi tên
*B) Chỉ nhắm vào một nhóm nhỏ token có hiệp phương sai cao, thay vì tác động lên mọi token
C) Đẩy entropy tăng mãi
D) Bỏ advantage ra khỏi gradient của mọi token
E: Phần lớn chuyện tụt entropy do một nhóm nhỏ token gây ra, nên kìm đúng nhóm ấy ít ảnh hưởng tới phần còn lại hơn. Nó có thắng entropy bonus trên bài toán của bạn không thì vẫn phải so dưới cùng ngân sách.
[[/]]
