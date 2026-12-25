@lesson g7-diffusion | D1 | Nền tảng Diffusion: khử nhiễu để sinh dữ liệu
@sig frameworkmap.meaning.p.mathdeep.viz.code.warn.h3.cards2.p.anim.conceptlab.h3.p.h3.ul.h3.p.summary.reflist.h3.p.p.p.quiz
@title
Nền tảng diffusion: khử nhiễu để sinh dữ liệu
@short
Nền tảng diffusion
@lede
Làm hỏng một bức ảnh thì dễ: cứ rắc nhiễu vào cho tới khi chỉ còn hạt trắng. Diffusion học đi ngược con đường ấy, mỗi lần gỡ bớt một chút nhiễu, và nhờ vậy vẽ được ảnh mới từ hạt trắng.
@studio
- Một bạn mới vào nhóm hỏi: "Khử nhiễu, score và ODE là ba mô hình khác nhau à?" Hãy trả lời bằng một ví dụ, và nói thêm một chỗ mà ba góc nhìn không hoàn toàn trùng nhau.
- Tự viết lại công thức thêm nhiễu và loss của DDPM từ đầu. Sau đó giải thích vì sao loss ấy ổn định hơn trò chơi đối kháng của GAN, và vì sao như vậy vẫn chưa bảo đảm phủ hết mọi mode.
- Bạn có một mô hình diffusion chạy 50 lần gọi mạng và muốn giảm mười lần. Chọn một cách tăng tốc, viết ra một dự đoán có thể sai về chất lượng, và thiết kế phép so với cùng ngân sách tính toán để kiểm tra dự đoán ấy.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Diffusion đang dẫn đầu ở ảnh, video và âm thanh, và đang được đưa sang văn bản để cạnh tranh với mô hình tự hồi quy. Bài này dựng cái nền cho các bài D tiếp theo: ba cách nhìn về cùng một mô hình, lý do nó vượt GAN, và cái giá lớn nhất là lấy mẫu chậm. Bài N4 có lab chi tiết cho DDPM và flow matching, chương DF đi vào phần toán của từng mảnh, còn ở đây ta xếp các mảnh cạnh nhau và tập trung vào ý tưởng.
.learn
- Hiểu ba góc nhìn về diffusion: khử nhiễu (DDPM), score (SDE) và dòng chảy tất định (ODE).
- Giải thích vì sao diffusion vượt GAN về độ ổn định và ít bỏ sót mode hơn.
- Kể được các cách lấy mẫu nhanh hơn: DDIM, distillation, consistency models.
- Sẵn sàng cho diffusion trên dữ liệu rời rạc ở D2.
.pre N4 (DDPM, flow matching), DF2 tới DF4 (đoán nhiễu, score, ODE và SDE), F1 (Gaussian), F4 (tối ưu).
.next D2 (masked diffusion cho văn bản), D3 (dLLM quy mô lớn), W5 (diffusion policy cho robot).
[[/]]

Từ đầu khóa tới giờ, mọi mô hình ngôn ngữ bạn gặp đều là **tự hồi quy** (autoregressive, viết tắt là AR): viết từ trái sang phải, mỗi bước một token, như ở bài F8. Diffusion sinh dữ liệu theo một lối khác hẳn. Ta định nghĩa trước một quá trình thêm nhiễu, từng chút một biến dữ liệu sạch $x_0$ thành nhiễu Gaussian. Rồi ta dạy mạng đi theo chiều ngược lại, khử nhiễu từng bước. Học xong, chỉ cần đưa cho nó một nắm nhiễu ngẫu nhiên là nó dựng được một mẫu mới.

Chiều thêm nhiễu và bài tập của mạng gói trong hai công thức sau. Nếu vừa đi qua [DF2](lesson:df-ddpm), bạn sẽ nhận ra ngay: đây là phép nhảy thẳng tới bước $t$ và loss đoán nhiễu, viết theo lối các bài báo hay dùng.

[[3 mathdeep]]
% công thức (giữ nguyên): q(x_t\mid x_0)=\mathcal{N}\!\big(x_t;\,\sqrt{\bar{\alpha}_t}\,x_0,\,(1-\bar{\alpha}_t)\mathbf{I}\big),\qquad \mathcal{L}=\mathbb{E}_{t,x_0,\epsilon}\big[\lVert \epsilon-\epsilon_\theta(x_t,t)\rVert^2\big]
.name Thêm nhiễu và mục tiêu huấn luyện của DDPM
.read
- \sqrt{\bar{\alpha}_t}\,x_0 :: Phần còn lại của tín hiệu gốc. Nó co dần theo $t$, vì $\bar{\alpha}_t$ giảm về $0$.
- (1-\bar{\alpha}_t)\mathbf{I} :: Phương sai của nhiễu. Nó tăng dần cho tới khi lấn át tín hiệu.
- \epsilon_\theta(x_t,t) :: Câu trả lời của mạng: nhìn $x_t$ ở bước $t$, đoán xem nhiễu $\epsilon$ đã thêm vào là gì.
.whole Công thức bên trái cho phép nhảy thẳng từ $x_0$ tới $x_t$ ở bất kỳ mức nhiễu nào, không cần đi qua từng bước. Công thức bên phải là bài tập giao cho mạng: đoán phần nhiễu, sai bao nhiêu thì phạt bình phương bấy nhiêu.
.intuition Biết phần nào là nhiễu thì gỡ bớt được nó, lùi lại một bước về phía dữ liệu sạch. Bắt đầu từ nhiễu trắng và lùi như vậy nhiều lần, ta có một mẫu mới.
.origin Sohl-Dickstein (2015) đặt nền cho ý tưởng này. DDPM (Ho và cộng sự, 2020) mô tả quá trình ngược qua việc dự đoán nhiễu, nhờ đó mục tiêu huấn luyện trở nên đơn giản và ổn định.
[[/]]

[[4 viz]]
% id=fwddiff
[[/]]

[[5 code]]
.title Thêm nhiễu và tỉ số tín hiệu trên nhiễu (SNR)
.prompt Trong $x_t=\sqrt{\bar{\alpha}_t}\,x_0+\sqrt{1-\bar{\alpha}_t}\,\epsilon$, tỉ số giữa phần tín hiệu và phần nhiễu là $\text{SNR}=\bar{\alpha}_t/(1-\bar{\alpha}_t)$. Dùng lịch nhiễu 1.000 bước trong mã, hãy tính SNR ở vài bước và kiểm tra xem nó có luôn giảm không. Đoán trước: tới bước nào thì nhiễu bắt đầu lấn tín hiệu?
.explain Ở $t=200$, SNR còn khoảng $1{,}91$, tín hiệu vẫn trội hơn. Tới $t=500$ chỉ còn $0{,}084$, và ở $t=900$ thì gần như bằng $0$. Mạng phải học đi ngược toàn bộ con dốc này, từ chỗ hầu như không còn tín hiệu.
[[/]]

:::warn Văn bản thì sao?
Diffusion ra đời cho dữ liệu liên tục như ảnh. Token văn bản lại rời rạc: bạn không cộng được một chút nhiễu Gaussian vào chữ "mèo". Có hai lối đi. Một là khuếch tán trong không gian embedding liên tục, như Diffusion-LM. Hai là khuếch tán ngay trên token bằng cách che dần chúng, gọi là masked diffusion. Bài D2 đi theo lối thứ hai.
:::

## D1.1 | Ba góc nhìn về cùng một mô hình

Mở ba bài báo về diffusion, bạn có thể gặp ba bộ ký hiệu khác nhau và tưởng mình đang đọc ba phương pháp. Thật ra chúng kể cùng một câu chuyện từ ba chỗ đứng:

[[8 cards2]]
.cards
- Khử nhiễu (DDPM) :: Quá trình là một chuỗi bước rời rạc. Mỗi bước thêm một ít nhiễu, còn mạng học đoán nhiễu để đi ngược lại (Ho và cộng sự, 2020; bài N4.1 và DF2).
- Score và SDE :: Chia bước nhỏ mãi, chuỗi ấy trở thành một phương trình vi phân ngẫu nhiên. Mạng học score $\nabla_x\log p_t(x)$, tức hướng làm mật độ tăng nhanh nhất, để chạy ngược (Song và cộng sự, 2021; bài DF3 và DF4).
- Dòng chảy tất định (ODE) :: Mỗi SDE có một ODE đi kèm, tên là "probability flow", cho cùng phân phối ở từng thời điểm. Nhờ nó ta lấy mẫu được mà không cần nhiễu mới. Đây là nền của DDIM và flow matching (bài N4.2, N4.3, DF4 và DF5).
[[/]]

Cả ba dùng chung được một mạng đã huấn luyện, chỉ khác ở cách lấy mẫu từ nó. Biết điều này, bạn sẽ bớt rối khi đọc bài báo: "dự đoán nhiễu", "dự đoán score" và "dự đoán vận tốc" là những cách tham số hóa đổi qua lại được cho nhau. Từ nhiễu đoán được $\epsilon_\theta$, chẳng hạn, bạn đổi dấu rồi chia cho $\sqrt{1-\bar\alpha_t}$ là có score. Mục D1.5 ở cuối bài sẽ nói rõ hơn chỗ nào chúng trùng nhau, chỗ nào không.

[[10 anim]]
% scene=denoise id=anim-g7-diffusion-1
.lens So sáu bước nhỏ với một bước lớn. Cách nào về gần dữ liệu hơn?
[[/]]

[[11 conceptlab]]
% model=diffusion id=g7-diffusion-lab-1
.lens Tua từng bước để xem các vị trí lộ dần. Lab chỉ minh họa lịch lộ, chưa có mô hình khử nhiễu nào được huấn luyện phía sau.
[[/]]

## D1.2 | Vì sao diffusion vượt GAN?

Trước diffusion, GAN là ông vua của sinh ảnh. GAN cho hai mạng đấu nhau: generator vẽ, discriminator bắt lỗi. Ảnh rất sắc nét, nhưng cuộc đấu này bấp bênh, và generator hay tìm ra một mẹo: chỉ vẽ vài kiểu ảnh chắc ăn. Hiện tượng đó gọi là **mode collapse**, mô hình chỉ sinh ra một phần của phân phối.

Diffusion bỏ hẳn cuộc đấu. Nó chỉ giải một bài hồi quy đơn giản và ổn định, có liên hệ gần với likelihood. Trong các thiết lập được thử, mode collapse thường nhẹ đi, dù không có gì bảo đảm mọi mode đều được phủ. Về chất lượng ảnh, Dhariwal và Nichol (2021) cho thấy diffusion cùng classifier guidance vượt các GAN tốt nhất trên ImageNet.

Bạn đã gặp sự khác biệt này ở [bài 4](lesson:kl) dưới dạng hai chiều của KL. Tối đa likelihood cũng là làm nhỏ forward KL từ dữ liệu tới mô hình, và chiều này phạt nặng việc bỏ sót. Mục tiêu kiểu đối kháng thì dễ bám vào vài mode.

:::far Chưng cất xong, bệnh cũ quay lại
Teacher diffusion học bằng hồi quy nên ít bỏ sót. Nhưng khi ép nó xuống một bước bằng DMD ở [DF8](lesson:df-distill), ta đổi sang reverse KL trên mẫu của student, và student lại dễ bỏ mode. Cách chữa hay dùng còn có cả một loss đối kháng, tức một mảnh của GAN. Vậy khi nghe "mô hình này là diffusion nên đa dạng", hãy hỏi thêm: nó đã qua chưng cất chưa, và bằng loss nào?
:::

## D1.3 | Cái giá là lấy mẫu chậm

GAN vẽ một ảnh bằng một lần chạy mạng. DDPM có thể cần tới hàng nghìn bước cho một ảnh. Vì vậy cả một hướng nghiên cứu ra đời chỉ để rút ngắn con đường này. Hai lối đầu và cuối đổi cách đi, hai lối giữa dạy một mạng mới biết nhảy xa:

- **Bộ giải tốt hơn.** DDIM và các bộ giải ODE bậc cao giảm từ hàng nghìn xuống vài chục bước mà không phải huấn luyện lại (DF6).
- **Distillation.** Progressive distillation (Salimans và Ho, 2022) dạy một student làm trong 1 bước việc mà teacher làm trong 2 bước, rồi lặp lại nhiều lần (DF8).
- **Consistency models** (Song và cộng sự, 2023). Mạng học nhảy thẳng từ bất kỳ điểm nào trên quỹ đạo về điểm cuối, nên có thể sinh trong 1 tới 2 bước (DF8).
- **Đường đi thẳng hơn.** Flow matching và rectified flow nhắm tới những quỹ đạo gần thẳng, nên cần ít bước Euler hơn (bài N4.3 và DF6).

## D1.4 | Từ liên tục sang rời rạc

Mọi thứ ở trên dựa vào một giả định thầm lặng: "thêm một chút nhiễu" là việc có nghĩa. Với điểm ảnh hay âm thanh thì đúng, tăng độ sáng lên một phần trăm vẫn là một bức ảnh. Với văn bản thì không, vì chẳng có thứ gì là "một nửa chữ a". Bài D2 định nghĩa lại việc làm hỏng dữ liệu cho token: che dần chúng bằng [MASK]. Đi theo hướng ấy, ta sẽ gặp một người quen, vì huấn luyện masked diffusion rất gần với huấn luyện BERT.

[[18 summary]]
.items
- DDPM, score và ODE là ba cách nhìn liên hệ chặt với nhau. Nếu score chính xác và các điều kiện toán học thỏa, SDE đảo ngược và probability flow ODE có cùng phân phối ở từng thời điểm. Khi chạy với số bước hữu hạn, mỗi cách có sai số riêng.
- Diffusion thay cuộc đấu của GAN bằng một bài hồi quy ổn định. Nó thường ít bỏ sót mode hơn, nhưng không bảo đảm phủ hết.
- Lấy mẫu chậm được chữa bằng bộ giải tốt hơn, distillation, consistency models và quỹ đạo thẳng hơn.
- Văn bản rời rạc cần một định nghĩa khác cho việc thêm nhiễu, và đó là nội dung của D2.
[[/]]

[[19 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## D1.5 | Đoán lại ảnh sạch, và chỗ sai số phình ra

Đoán được nhiễu thì suy ra được ảnh sạch, chỉ cần đảo công thức thêm nhiễu khi $\bar\alpha_t>0$:

$$\hat x_0=\frac{x_t-\sqrt{1-\bar\alpha_t}\,\hat\epsilon}{\sqrt{\bar\alpha_t}}$$

Vậy sao không làm một lần cho xong? Vì ở mức nhiễu cao, rất nhiều ảnh sạch khác nhau có thể dẫn tới cùng một $x_t$. Mạng chỉ đưa ra được một dự đoán, và học bằng sai số bình phương thì dự đoán ấy là trung bình của các ảnh kia, tức một ảnh nhòe. Muốn ra một ảnh cụ thể, bộ lấy mẫu phải đi từng bước và chọn dần dọc đường. Thêm nữa, phép chia cho một $\sqrt{\bar\alpha_t}$ rất nhỏ làm mọi sai số phình lên.

Hãy xem bằng số, trong một chiều, với $\bar\alpha=0{,}64$, $x_0=2$, $\epsilon=-1$. Ta có $x_t=0{,}8\times2+0{,}6\times(-1)=1$. Giả sử mạng đoán $\hat\epsilon=-0{,}8$ thay vì $-1$. Khi đó $\hat x_0=(1-0{,}6\times(-0{,}8))/0{,}8=1{,}85$: đoán nhiễu lệch $0{,}2$ thì ảnh sạch lệch $-0{,}15$, đúng bằng $-0{,}2$ nhân $0{,}6/0{,}8$.

Giờ cũng sai số $0{,}2$ ấy, nhưng ở $\bar\alpha=0{,}01$. Hệ số khuếch đại là $\sqrt{0{,}99}/0{,}1\approx9{,}95$, nên ảnh sạch lệch khoảng $-1{,}99$. Vì thế việc chọn trọng số theo mức nhiễu, và chọn cho mạng đoán đại lượng nào, ảnh hưởng thật tới việc học. DF2.4 có cả bảng so đoán $\epsilon$ với đoán $v$ theo mức nhiễu.

Quay lại lời hứa ở D1.1: ba góc nhìn trùng nhau tới đâu? SDE đảo ngược và probability flow ODE có cùng phân phối ở từng thời điểm, nhưng đi theo những quỹ đạo khác nhau, và khi chia thành hữu hạn bước thì mỗi bên lệch một kiểu. DDIM, consistency và distillation cũng là họ hàng, chưa phải là một.

Vì vậy, khi giảm số lần gọi mạng mười lần, không có gì bảo đảm FID hay chất lượng sử dụng giữ nguyên. Bạn phải vẽ đường chất lượng theo chi phí trên cùng dữ liệu và cùng mô hình. Độ phủ cũng thế: tên của mục tiêu huấn luyện không cho biết các mode hiếm có được giữ lại hay không, phải đo bằng một thước đo độ phủ phù hợp.

[[24 quiz]]
.qs
Q: DDPM, score SDE và probability flow ODE khác nhau chủ yếu ở đâu?
A) Ở kiến trúc của mạng
*B) Ở cách lấy mẫu từ cùng một mô hình
C) Ở dữ liệu dùng để huấn luyện
D) Ở số tham số của mô hình
E: Dự đoán nhiễu, score hay vận tốc đổi qua lại được cho nhau. Có mạng rồi, bạn chọn đi về bằng bước ngẫu nhiên hay bước tất định.

Q: Vì sao diffusion thường ít bị mode collapse hơn GAN?
A) Vì nó được huấn luyện với nhiều GPU hơn
*B) Vì nó giải một bài hồi quy ổn định, gần với likelihood
C) Vì nó học được mà không cần nhiều dữ liệu
D) Vì discriminator của nó lớn hơn
E: Mục tiêu gần likelihood giống forward KL: bỏ sót dữ liệu thì bị phạt nặng. Diffusion không có discriminator để tìm mẹo qua mặt. Dù vậy, điều này chưa bảo đảm phủ hết mọi mode.

Q: Diffusion sinh ra một mẫu mới bằng cách nào?
A) Viết từng phần từ trái sang phải như mô hình tự hồi quy
*B) Bắt đầu từ nhiễu trắng rồi khử nhiễu dần qua nhiều bước
C) Tìm mẫu gần nhất trong dữ liệu huấn luyện
D) Nội suy tuyến tính giữa hai mẫu có sẵn
E: Chiều thêm nhiễu biến dữ liệu thành Gaussian. Mạng học chiều ngược lại, nên bắt đầu từ Gaussian nó đi về được dữ liệu.

Q: Loss đơn giản của DDPM bắt mạng làm việc gì?
A) Cực đại likelihood của từng token
*B) Đoán nhiễu $\epsilon$ đã thêm vào $x_t$
C) Phân loại ảnh thật và ảnh giả
D) Giảm KL tới phân phối đều
E: Mạng $\epsilon_\theta(x_t,t)$ đoán phần nhiễu và bị phạt theo sai số bình phương. Phương án ‹C› là việc của discriminator trong GAN.

Q: Vì sao không áp thẳng DDPM cho văn bản được?
A) Vì văn bản thường quá dài
*B) Vì token rời rạc, không cộng nhiễu Gaussian vào được
C) Vì mô hình ngôn ngữ thiếu GPU
D) Vì văn bản không có phần thưởng
E: Phải chuyển sang không gian embedding liên tục, hoặc định nghĩa lại nhiễu thành việc che token như ở D2.
[[/]]
