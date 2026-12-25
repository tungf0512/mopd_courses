@lesson g1-optim | F4 | Optimization: SGD, Momentum, Adam, AdamW
@sig meaning.p.mathdeep.viz.key.code.note.h3.mathdeep.anim.conceptlab.h3.p.h3.p.h3.ul.h3.p.anim.h3.ul.h3.p.h3.p.code.warn.reflist.h3.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Từ gradient tới bước đi: SGD, momentum, Adam và AdamW
@short
SGD, momentum, Adam, AdamW
@lede
Gradient chỉ cho bạn biết dốc nghiêng về phía nào. Bước dài bao nhiêu, có nhớ những bước trước không, có đi khác nhau ở từng chiều không: đó là việc của optimizer, và mỗi optimizer trả lời một kiểu.
@studio
- Một bạn nói: "Gradient đã tính đúng thì trọng số chắc chắn đi đúng hướng." Dùng momentum, clipping và weight decay để chỉ ra vì sao bước đi thật có thể khác gradient.
- Hai microbatch có gradient $2$ và $-1$, ngưỡng clip là $1$. Tự tính kết quả khi clip trước rồi mới trung bình, và khi trung bình trước rồi mới clip. Vì sao hai số khác nhau?
- Viết sổ ghi chép cho một lần huấn luyện có gộp microbatch: gradient chia cho cái gì, clip ở bước nào, một bước optimizer ứng với bao nhiêu token, lịch learning rate đếm theo đồng hồ nào. Đánh dấu những chỗ bạn chưa kiểm tra trong mã.
@body

[[0 meaning]]
.why Cùng một mô hình, cùng dữ liệu, chỉ đổi optimizer hay learning rate là kết quả có thể khác hẳn. Bài này đi một vòng qua mọi khâu biến gradient thành bước đi, đủ để đọc log huấn luyện và biết nghi ngờ đúng chỗ.
.learn
- Giải thích vì sao learning rate bị chặn trên, và vì sao thung lũng hẹp làm gradient descent chậm.
- Phân biệt gradient, momentum, trung bình bình phương gradient, và bước đi thật của tham số.
- Chỉ ra vì sao L2 và weight decay trùng nhau trong SGD thường nhưng khác nhau trong Adam.
- Để ý thứ tự gộp gradient, clip và bước optimizer, cũng như lịch learning rate đếm theo cái gì.
- Tính tay một ví dụ nhỏ cho từng ý trên để tự kiểm tra.
.pre F1 đến F3, hiểu gradient là gì, đại số tuyến tính cơ bản (Bài B1).
.next OP1 về momentum, OP2 về hai bộ nhớ của Adam, OP3 về một bước huấn luyện trọn vẹn; P2 và P3 viết vòng ấy bằng PyTorch; SF3 về mẫu số khi tinh chỉnh.
[[/]]

Cách đơn giản nhất để đi xuống dốc là **SGD**: mỗi lần nhích ngược hướng gradient $g$ một chút, $\theta\leftarrow\theta-\eta\,g$, trong đó learning rate $\eta$ quyết định bước dài hay ngắn. Nhưng bề mặt loss hay có dạng thung lũng hẹp, rất dốc theo chiều này và gần như phẳng theo chiều kia. Ở đó SGD lắc qua lắc lại giữa hai vách mà tiến về đáy rất chậm.

Momentum nhớ lại các bước trước, nên những cú lắc ngược chiều tự triệt tiêu còn hướng đi chung được cộng dồn. **Adam** làm thêm một việc: chia bước đi của mỗi tham số cho độ lớn gradient thường gặp của chính tham số đó. Adam nhớ bằng *trung bình trượt*: mỗi bước giữ phần lớn con số cũ, pha thêm một ít con số mới.

[[2 mathdeep]]
% công thức (giữ nguyên): m_t=\beta_1 m_{t-1}+(1-\beta_1)g_t,\;\; v_t=\beta_2 v_{t-1}+(1-\beta_2)g_t^2,\;\; \theta_t=\theta_{t-1}-\eta\,\dfrac{\hat{m}_t}{\sqrt{\hat{v}_t}+\varepsilon}
.name Một bước cập nhật của Adam
.read
- m_t :: Trung bình trượt của gradient. Nó giữ hướng đi chung qua nhiều bước.
- v_t :: Trung bình trượt của gradient bình phương. Nó cho biết gradient ở chiều này thường lớn cỡ nào.
- \hat{m}_t=m_t/(1-\beta_1^t),\;\hat{v}_t=v_t/(1-\beta_2^t) :: Cả $m$ và $v$ khởi đầu bằng 0 nên mấy bước đầu bị nhỏ hơn thật. Hai phép chia này bù lại.
- \hat{m}_t/(\sqrt{\hat{v}_t}+\varepsilon) :: Hướng đi chia cho độ lớn thường gặp, nên mỗi chiều có độ dài bước của riêng nó.
.whole Adam giữ hai bộ nhớ cho mỗi tham số, sửa phần khởi đầu từ 0, rồi lấy tỉ số của chúng làm bước đi. Tỉ số này không còn là gradient, nên không có gì bảo đảm nó dẫn thẳng tới điểm tốt nhất.
.intuition Một chiều có gradient cỡ hàng trăm và một chiều có gradient cỡ phần nghìn sẽ nhận bước dài xấp xỉ nhau, nếu gradient của chúng đều ổn định về dấu. Điều đó giúp ích trong nhiều trường hợp, nhưng $\varepsilon$, lịch sử gradient và bản thân bài toán cũng góp phần quyết định. OP2 tính tay hai bước cho bạn thấy.
.origin Adam ghép momentum với RMSProp, rồi thêm phép bù cho những bước đầu.
[[/]]

[[3 viz]]
% id=optim
[[/]]

:::key Ba thứ thường đi kèm Adam
**AdamW** tách weight decay ra khỏi hai bộ nhớ $m$ và $v$. Đó là một luật cập nhật khác, tốt hơn hay không còn tùy bài toán. **Gradient clipping** chặn những gradient quá lớn. **Lịch learning rate** quyết định bước dài hay ngắn ở từng giai đoạn. Khi ghi lại một lần huấn luyện, hãy ghi cả ngưỡng clip và lịch đếm theo bước hay theo token.
:::

[[5 code]]
.title Tự cài một bước Adam
.prompt Cài Adam rồi chạy trên $f(w)=w^2$, xuất phát từ $w_0=5$. Trước khi chạy, hãy đoán bước đầu tiên dài bao nhiêu khi learning rate là $0{,}1$. Bạn có cần biết gradient để trả lời không?
.explain Sau 200 bước, $w$ về rất gần 0. Bài toán một chiều này quá dễ nên chưa cho thấy lợi thế của Adam; phần đáng xem là phép chia $\sqrt{\hat v}$, thứ sẽ tạo khác biệt khi các chiều có độ dốc chênh nhau nhiều.
[[/]]

:::note Một câu hỏi nghiên cứu nên giữ trong đầu
Khi nói optimizer này "tốt hơn", bạn đang nói nó giảm loss huấn luyện **nhanh hơn**, hay mô hình cuối cùng làm **tốt hơn trên dữ liệu mới**? Hai chuyện này không phải lúc nào cũng đi cùng nhau: có khi SGD tổng quát hóa tốt hơn Adam dù chạy chậm hơn. Hãy báo cáo riêng từng thứ.
:::

## F4.1 | Vì sao gradient descent đôi khi rất chậm

Ta đã nói SGD lắc qua lại trong thung lũng hẹp. Giờ hãy tính xem nó chậm cỡ nào, trên một hàm đủ đơn giản để viết ra được chính xác từng bước.

[[8 mathdeep]]
% công thức (giữ nguyên): \mathcal L(\theta)=\tfrac12\sum_i\lambda_i\theta_i^2,\quad 0<\lambda_{\min}\le\lambda_i\le\lambda_{\max},\quad \theta_i\leftarrow(1-\eta\lambda_i)\theta_i,\quad 0<\eta<2/\lambda_{\max},\quad \kappa=\lambda_{\max}/\lambda_{\min}
.name Gradient descent trong một thung lũng bậc hai
.read
- \lambda_i :: Độ cong theo hướng thứ $i$, tức trị riêng của ma trận Hessian. Vách dốc đứng có $\lambda$ lớn, lòng thung lũng thoai thoải có $\lambda$ nhỏ.
- (1-\eta\lambda_i) :: Sau mỗi bước, khoảng cách tới đáy theo hướng $i$ được nhân với số này. Càng gần 0 càng nhanh.
- \eta\lt 2/\lambda_{\max} :: Vượt mức này, hướng dốc nhất bị nhân với một số có trị tuyệt đối lớn hơn 1, tức là càng đi càng xa đáy.
- \kappa :: Tỉ số giữa độ cong lớn nhất và nhỏ nhất, gọi là condition number. Càng lớn, thung lũng càng hẹp và dài.
.whole Hướng dốc nhất quyết định learning rate được phép lớn tới đâu, còn hướng thoải nhất quyết định bạn phải đi bao lâu. Trên hàm bậc hai có mọi độ cong dương và learning rate cố định, cứ $0<\eta<2/\lambda_{\max}$ là hội tụ từ mọi điểm xuất phát. Đừng mang nguyên khoảng này sang optimizer khác hay loss không lồi.
.intuition Cho $\lambda=(10;\,0{,}1)$, tức $\kappa=100$. Learning rate phải nhỏ hơn $0{,}2$. Với $\eta=0{,}19$, hướng phẳng mỗi bước chỉ co lại theo hệ số $1-0{,}019$, nên cần khoảng 240 bước để sai số giảm 100 lần. Với $\eta=0{,}21$, hướng dốc phân kỳ ngay.
.origin Tính chính xác được vì trên hàm bậc hai, mỗi hướng riêng tiến hóa độc lập. Loss của mạng nơ-ron chỉ giống thế ở phạm vi nhỏ quanh một điểm. CA2 và OP1 nói tiếp về độ cong cục bộ và momentum.
[[/]]

:::slow Sao giới hạn lại có số 2?
Lấy $f=\theta^2/2$, độ cong 1, đứng ở $\theta=1$. Gradient bằng $1$, nên một bước đưa bạn tới $1-\eta$.

Với $\eta=1$, bạn tới đúng đáy. Với $\eta=1{,}5$, bạn nhảy sang $-0{,}5$: qua bên kia, nhưng vẫn gần đáy hơn. Với $\eta=2$, bạn đáp xuống $-1$, xa đáy y như cũ, và cứ thế nhảy mãi. Quá $2$ thì mỗi cú nhảy một xa hơn. Độ cong gấp $\lambda$ lần thì gradient cũng gấp bấy nhiêu, nên giới hạn co lại còn $2/\lambda$.
:::

[[9 anim]]
% scene=descent id=anim-g1-optim-1
.lens Thử bốn learning rate: đi đều, tới đáy trong một bước, nhảy qua lại, và bật ra xa dần. Trước mỗi lần, hãy tính hệ số $1-\eta$ để đoán.
[[/]]

[[10 conceptlab]]
% model=gradient id=g1-optim-lab-1
.lens Đổi learning rate hoặc độ cong. Tìm một bước làm loss giảm đều, một bước nhảy sang bên kia đáy mà loss vẫn giảm, và một bước làm loss tăng.
[[/]]

## F4.2 | Nhiễu mini-batch: thêm dữ liệu thì bớt nhiễu bao nhiêu?

Trong thực tế ta không tính gradient trên toàn bộ dữ liệu, chỉ trên một batch nhỏ, nên hướng đi lúc nào cũng hơi rung. Ở F3, gradient rung vì câu trả lời được bốc ngẫu nhiên; ở đây nó rung vì dữ liệu được bốc ngẫu nhiên. Cả hai đều là trung bình của mẫu, nên theo cùng một luật. Nếu $B$ mẫu được bốc độc lập từ cùng một phân phối, tại cùng một $\theta$, và gradient từng mẫu có hiệp phương sai $\Sigma$, thì gradient trung bình của batch có hiệp phương sai $\Sigma/B$. Gấp bốn batch thì hiệp phương sai còn một phần tư, và độ rung, tính theo độ lệch chuẩn, giảm một nửa. Con số này sẽ khác đi nếu bạn bốc không hoàn lại, nếu các mẫu là những đoạn liền nhau của cùng một văn bản, hoặc nếu có lớp tính toán dựa trên cả batch.

Nhiều người từ đó suy ra "batch gấp đôi thì learning rate cũng gấp đôi". Đây là một kinh nghiệm dùng được trong một số thiết lập và vẫn phải tinh chỉnh, không phải hệ quả của công thức $\Sigma/B$. Chuyện nhiễu giúp thoát điểm yên ngựa hay tổng quát hóa tốt hơn cũng vậy: có lúc thấy, có lúc không.

## F4.3 | Momentum: quả bóng lăn xuống dốc

Một quả bóng lăn không dừng lại rồi chọn hướng mới ở mỗi bước; nó mang theo vận tốc. Momentum làm đúng như thế. Bắt đầu với $v_0=0$, mỗi bước ta tính

$$v_t=\beta v_{t-1}+g_t,\qquad \theta_t=\theta_{t-1}-\eta v_t$$

Nếu gradient cứ giữ nguyên bằng $g$, vận tốc cộng dồn thành $g+\beta g+\beta^2g+\dots$, lớn dần tới $g/(1-\beta)$. Nghe như được tăng tốc miễn phí, nhưng khi địa hình thay đổi, vận tốc cũ cũng có thể đẩy bạn quá đà.

Khi đọc mã, bạn sẽ gặp vài biến thể. Dạng EMA, tức trung bình trượt như $m$ của Adam, nhân thêm $1-\beta$ trước gradient. Có bản đặt learning rate vào trong bộ nhớ, có bản dùng dampening hoặc Nesterov. Cùng một $\beta$ trong hai bản có thể ra hai đường đi khác nhau, nhất là khi learning rate thay đổi theo thời gian. OP1 tính hai quy ước bằng số để bạn so.

## F4.4 | Adam, từng thành phần một

Momentum chỉ có một bộ nhớ. Adam có thêm bộ nhớ thứ hai, và gần như mảnh nào trong công thức ở đầu bài cũng hay bị hiểu nhầm.

- $v$ của Adam (khác vận tốc ở F4.3) trông giống phương sai, nhưng nó chưa trừ bình phương của trung bình nên chưa phải, và nó cũng không phải độ cong. Người ta hay nói bộ nhớ dài khoảng $1/(1-\beta)$ bước; đó là một cách ước chừng, vì gradient cũ mờ dần chứ không biến mất hẳn.
- $\varepsilon$ trông như chi tiết kỹ thuật, nhưng khi gradient rất nhỏ thì nó quyết định cả mẫu số. Cũng vì thế, câu "Adam luôn đi mỗi bước đúng $\eta$" không đúng nói chung.
- Phép chia cho $1-\beta^t$ bù lại việc $m$ và $v$ khởi đầu bằng 0, khi phân phối gradient tương đối ổn định. Sau khi bù, tỉ số $\hat m/\sqrt{\hat v}$ vẫn là một hàm phi tuyến, nên đừng đọc nó là một ước lượng không lệch của gradient.
- Thử bước đầu với $g=0{,}5$: $\hat m=0{,}5$, $\hat v=0{,}25$, tỉ số đúng bằng $1$ nếu $\varepsilon=0$, và gần bằng $1$ nếu $\varepsilon$ nhỏ so với $0{,}5$. Thay $g$ bằng số dương nào khác, tỉ số vẫn là $1$. Từ bước hai trở đi thì không còn gọn như vậy, và OP2 tính tiếp từ đó.

## F4.5 | Vì sao L2 khác weight decay trong Adam

Có hai cách giữ trọng số khỏi lớn quá. Phạt L2 thêm $\tfrac{\lambda}{2}\lVert\theta\rVert^2$ vào loss, nên gradient có thêm $\lambda\theta$. Weight decay thì mỗi bước co thẳng trọng số lại một chút. Với SGD thường, không momentum, chúng là một:

$$\theta-\eta(g+\lambda\theta)=(1-\eta\lambda)\theta-\eta g$$

Với Adam thì hai cách tách ra. Phạt L2 nằm trong loss nên phần $\lambda\theta$ của nó đi vào cả $m$ lẫn $v$, rồi ảnh hưởng tới các bước sau. AdamW chỉ cho gradient của dữ liệu vào hai bộ nhớ ấy, còn việc co trọng số làm riêng. Người ta hay tóm gọn rằng "L2 bị chia cho $\sqrt v$". Câu đó mới đúng một nửa, vì nó bỏ quên phần lịch sử. ST1 đọc phạt L2 như một prior Gauss lên trọng số; cách đọc ấy cần phần phạt nằm trong loss, nên đừng gán nó cho AdamW.

Khi dùng weight decay, hãy ghi lại những tham số nào được miễn (thường là bias và các lớp norm) và tổng số bước, vì trọng số bị co theo số bước chứ không theo số mẫu.

[[19 anim]]
% scene=ravine id=anim-g1-optim-2
.lens Cùng một thung lũng, ba cách đi. Xem gradient descent lắc ngang, momentum làm dịu cú lắc, rồi thử chia theo độ cong từng trục.
[[/]]

## F4.6 | Lịch learning rate: warmup, cosine, WSD

Lúc mới chạy và lúc gần đích cần những bước dài khác nhau, nên learning rate hiếm khi giữ nguyên từ đầu tới cuối. Bạn sẽ gặp nhiều nhất ba kiểu lịch.

- **Warmup** tăng learning rate dần từ nhỏ lên lớn. Lúc đầu trọng số còn thô và bộ nhớ của optimizer gần như trống, nên đi chậm thường ổn định hơn. Cần warmup dài hay ngắn thì tùy kiến trúc, cách khởi tạo, optimizer và dữ liệu.
- **Cosine** giảm learning rate theo một đường cong mượt tới mức tối thiểu đã chọn. Đường cong ấy tính theo phần trăm ngân sách đã dùng, nên bạn phải nói rõ ngân sách đếm bằng số bước hay số token.
- **Warmup–Stable–Decay (WSD)** giữ learning rate không đổi suốt một giai đoạn dài rồi mới giảm. Nếu bạn huấn luyện tiếp từ một checkpoint ở giữa, hãy ghi nó thuộc giai đoạn nào và ngân sách còn lại bao nhiêu.

Còn bản thân con số thì không suy được từ cái tên SFT, LoRA hay RL. Nó tùy cách lấy trung bình loss, kích thước mô hình, optimizer và ngân sách.

## F4.7 | Gradient clipping và những cú loss vọt lên

Thỉnh thoảng một batch cho gradient cực lớn: dữ liệu bất thường, một vùng loss rất dốc, hoặc lỗi số học. Chỉ một bước như vậy cũng đủ phá hỏng nhiều ngày huấn luyện. **Clipping theo chuẩn toàn cục** xử lý khá đơn giản: nếu chuẩn của cả vector gradient vượt ngưỡng, thường là $1{,}0$, thì co cả vector lại cho vừa ngưỡng. Hướng của gradient giữ nguyên, chỉ độ dài bị chặn.

Có một điều cần nhớ khi dùng cùng Adam: clipping chặn gradient đi vào, chưa chặn bước đi ra. Momentum và phép chia cho $\sqrt{\hat v}$ mới quyết định tham số dịch bao xa. Dù vậy, chuẩn gradient vẫn là một trong những đường đáng theo dõi nhất trên bảng log, vì nó thường tăng vọt trước khi loss vọt lên.

## F4.8 | Optimizer cũng tốn bộ nhớ

Adam lưu thêm $m$ và $v$ cho mỗi tham số. Nếu cả hai ở dạng fp32 thì riêng chúng đã tốn 8 byte cho mỗi tham số, chưa kể gradient, bản thân trọng số, bản sao độ chính xác cao và các vùng nhớ tạm. Vì vậy có nhiều hướng tìm cách tiết kiệm: lượng tử hóa trạng thái, phân tích nó thành các ma trận nhỏ hơn, hoặc đổi hẳn luật cập nhật. Mỗi hướng đổi cả bộ nhớ lẫn phép toán, nên khi so sánh hãy ghi kiểu số, bản cài đặt và ngân sách.

[[26 code]]
.title Condition number giới hạn learning rate thế nào
.prompt Chạy gradient descent trên $\mathcal{L}=\tfrac12(10\,\theta_1^2+0{,}1\,\theta_2^2)$ với vài learning rate và đếm số bước để sai số dưới 1%. Hãy đoán trước: tăng learning rate từ $0{,}05$ lên $0{,}15$ thì số bước giảm mấy lần? Phần sau kiểm tra phép bù ở bước đầu của Adam.
.explain Càng gần giới hạn $0{,}2$ càng nhanh: 919, 305, rồi 241 bước. Nhích qua giới hạn một chút, $0{,}21$, là phân kỳ. Số bước do hướng phẳng ($\lambda=0{,}1$) quyết định. Ở Adam, nếu không bù thì $m$ sau bước đầu chỉ bằng $0{,}1$ lần gradient; bù xong, bước đầu dài đúng bằng learning rate.
[[/]]

:::warn Những hiểu lầm thường gặp
"Adam tự chỉnh nên khỏi chọn learning rate." Vẫn phải chọn, và giá trị tốt còn đổi theo bài toán.

"Batch càng lớn càng tốt." Batch lớn bớt nhiễu nhưng tốn thêm tính toán cho mỗi bước, nên chưa chắc lợi với cùng ngân sách.

"L2 với weight decay là một." Chỉ đúng với SGD thường, không momentum.

Khi có gì lạ, đừng đoán vội. Hãy in gradient, trạng thái optimizer, bước đi thật, learning rate và số bước đã đếm, rồi mới tìm nguyên nhân.
:::

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## F4.9 | Gradient đúng mà loss vẫn tăng?

Chuyện này vẫn xảy ra, và không nhất thiết là do mã sai. Gradient chỉ hứa về một bước vô cùng nhỏ, còn optimizer thì đi một bước hữu hạn, lại pha thêm momentum, phép chia thích ứng và weight decay. Vì vậy hướng đi thật có thể khác hẳn hướng ngược gradient. Khi gặp lỗi, hãy in cả chuẩn gradient lẫn chuẩn bước đi, đo loss trước và sau trên cùng một batch, rồi mới nghi tới kiến trúc hay dữ liệu.

Bài tập nhỏ, dùng lại hồi quy ở B7 với $g=[-1,-4]$. Một bước gradient descent dài $\eta$ làm loss đổi khoảng $-\eta\lVert g\rVert^2=-17\eta$ theo xấp xỉ bậc nhất. Nếu đo thật mà loss lại tăng khi $\eta$ lớn, hãy cộng thêm số hạng độ cong $\tfrac12\Delta\theta^\top H\Delta\theta$ và xem nó thắng lúc nào. Giảm $\eta$ để hai con số khớp nhau là một phép chẩn đoán tốt. Nhưng nó chưa nói rằng learning rate nhỏ là lựa chọn tốt khi ngân sách có hạn.

Muốn đi sâu hơn về hình học, [LA3](lesson:la-spectrum) tách condition number khỏi tính ổn định, còn [CA2](lesson:ca-curvature) chứng minh giới hạn learning rate cho hàm bậc hai và bàn về việc co giãn từng tọa độ.

Về phía optimizer, [OP1](lesson:opt-dynamics) theo dõi momentum qua nhiều bước, [OP2](lesson:opt-adaptive) mổ xẻ trạng thái của Adam, và [OP3](lesson:opt-training-step) giữ cho mẫu số, thứ tự và đồng hồ trong một bước huấn luyện khớp nhau.

## F4.10 | Hai hướng cùng độ dốc, một hướng nổ tung

Lấy $L(x,y)=(100x^2+y^2)/2$ và đứng ở điểm $(0{,}01;\,1)$. Gradient là $(1;\,1)$: nhìn vào nó, hai hướng y hệt nhau. Nhưng sau mỗi bước, $x$ được nhân với $1-100\eta$, còn $y$ được nhân với $1-\eta$. Với $\eta=0{,}01$, $x$ về đúng 0 ngay bước đầu còn $y$ bò xuống theo hệ số $0{,}99$. Tăng lên $\eta=0{,}025$, hệ số của $x$ thành $-1{,}5$: ban đầu nó rất nhỏ, nhưng mỗi bước lại đổi dấu và lớn thêm. Clip gradient có thể làm bước ngắn lại lúc nó kích hoạt, song không khiến hai hướng co đều nhau.

Nếu biết trước độ cong, ta có thể chia riêng từng hướng: nhân gradient với $\operatorname{diag}(1/100,\,1)$ rồi đi với $\eta=1$ là tới đáy trong đúng một bước. Adam cũng chia riêng từng tọa độ, nhưng dựa vào độ lớn gradient đã gặp chứ không dựa vào độ cong thật, nên đừng chờ đợi nó làm được như vậy. [CA2](lesson:ca-curvature), [OP1](lesson:opt-dynamics) và [OP2](lesson:opt-adaptive) phân tích sự khác nhau này. Khi xem log thật, hãy đặt chuẩn gradient, chuẩn bước đi, trạng thái optimizer và learning rate cạnh nhau.

## F4.11 | Gộp trước hay clip trước?

Khi batch không vừa bộ nhớ, ta chia nó thành các microbatch rồi gộp gradient. Giả sử hai microbatch cùng cỡ có gradient $2$ và $-1$, ngưỡng clip là $1$. Gộp trước: trung bình là $0{,}5$, chưa tới ngưỡng, kết quả $0{,}5$. Clip trước: số $2$ bị cắt còn $1$, trung bình $(1-1)/2=0$. Cùng dữ liệu, một thứ tự cho mô hình đi, thứ tự kia cho nó đứng yên. Với Adam, sự khác nhau này còn lưu lại trong $m$ và $v$ của những bước sau.

Số token cũng là một cái bẫy tương tự. Nếu các microbatch có số token khác nhau mà bạn lấy trung bình của các trung bình, token trong microbatch ngắn sẽ được tính nặng hơn, và bạn đang tối ưu một mục tiêu khác. Hãy ghi rõ thứ tự bỏ scale, gộp, clip và bước, và cả chuyện một bước bị bỏ qua vì gradient vô hạn có làm lịch learning rate nhích lên hay không. [OP3](lesson:opt-training-step) đi vào chi tiết.

## F4.12 | Nhân loss với một hằng số có vô hại không?

Nhân loss với $c>0$ thì điểm tốt nhất vẫn ở chỗ cũ, nhưng gradient lớn gấp $c$ lần. Với SGD thường, chia learning rate cho $c$ là đi lại đúng đường cũ. Thêm clipping, weight decay, $\varepsilon$, một loss phụ hay lịch sử optimizer vào là phép bù ấy có thể không còn đúng, vì mỗi thứ phản ứng với độ lớn gradient theo một cách. Đổi đơn vị của một tham số cũng làm đường đi của gradient descent thay đổi. Vì thế, khi chép lại công thức huấn luyện của người khác, chép mỗi con số learning rate là chưa đủ: hãy xem loss của họ lấy tổng hay trung bình, và nếu có thể thì so cả độ dài bước đi thật.

[[41 summary]]
.items
- Trên hàm bậc hai, độ cong lớn nhất chặn learning rate ở $2/\lambda_{\max}$, còn tỉ số độ cong $\kappa$ quyết định phải đi bao lâu.
- Gradient trung bình của $B$ mẫu độc lập có hiệp phương sai $\Sigma/B$. Bớt nhiễu là có thật, lợi ích cuối cùng thì phải đo.
- Momentum và Adam có bộ nhớ, nên bước đi thật có thể khác hướng ngược gradient hiện tại.
- AdamW để weight decay ngoài hai bộ nhớ $m$, $v$. L2 và weight decay chỉ trùng nhau với SGD thường.
- Ghi rõ gradient chia cho cái gì, clip ở đâu, lịch đếm theo gì, và khi chạy tiếp thì khôi phục những trạng thái nào.
- Gộp rồi clip khác clip rồi gộp. Nhân loss với một hằng số cũng có thể đổi đường đi của optimizer thích ứng.
[[/]]

[[42 quiz]]
.qs
Q: Hàm bậc hai có hai độ cong $10$ và $0{,}1$. Để gradient descent hội tụ từ mọi điểm, learning rate cố định phải nằm dưới giới hạn nào?
A) $20$
B) $0{,}1$
*C) $0{,}2$
D) $0{,}02$
>A) Bạn thế độ cong nhỏ nhất vào $2/\lambda$. Với $\eta$ gần $20$, hướng cong $10$ bị nhân với khoảng $-199$ mỗi bước.
>B) Mức $1/\lambda_{\max}$ đưa hướng dốc về đáy ngay trong một bước. Đi quá đó nó nhảy sang bên kia nhưng vẫn lại gần đáy, tới $0{,}2$ mới hỏng.
>D) Có lẽ bạn lấy $2$ chia cho $\kappa=100$. Tỉ số $\kappa$ cho biết đi lâu hay mau, còn giới hạn bước chỉ do $\lambda_{\max}$ đặt ra.
E: Giới hạn là $2/\lambda_{\max}=2/10$, do hướng cong nhất đặt ra. Dùng nhầm độ cong nhỏ nhất thì ra $20$, và hướng dốc sẽ phân kỳ. Mức $0{,}1=1/\lambda_{\max}$ đưa hướng dốc về đáy trong một bước, nhưng đi quá mức ấy một chút vẫn còn hội tụ.
S: F4.1

Q: Bạn thêm phạt L2 vào loss rồi chạy Adam. Phần gradient $\lambda\theta$ của nó đi vào đâu?
A) Chỉ vào $m$, nên nó đổi hướng mà không đổi mẫu số
*B) Vào cả $m$ lẫn $v$, nên nó còn theo sang các bước sau
C) Thẳng vào trọng số, nên không dính tới $m$ và $v$
D) Chỉ vào $v$, nên nó đổi mẫu số mà không đổi hướng
>A) Adam không tách riêng nguồn của gradient. Phần nào đã cộng vào $g$ thì cũng được bình phương vào $v$.
>C) Bạn đang tả AdamW. Khi phạt nằm trong loss, nó là một phần của gradient và phải đi qua hai bộ nhớ.
>D) $v$ nhận gradient bình phương, nhưng cùng gradient ấy cũng vào $m$ trước. Cả hướng lẫn mẫu số đều bị ảnh hưởng.
E: Phạt nằm trong loss thì gradient của nó hòa chung với gradient dữ liệu, rồi cùng vào hai bộ nhớ. Đi thẳng vào trọng số là cách của AdamW. Vì thế trong Adam, L2 và weight decay là hai luật khác nhau.
S: F4.5

Q: Hai tham số có gradient giữ nguyên dấu và độ lớn, một bên $100$, một bên $0{,}001$, đều lớn hơn $\varepsilon$ rất nhiều. Với Adam, bước đi của hai tham số so với nhau thế nào?
A) Bên $100$ đi dài hơn khoảng $100\,000$ lần
*B) Hai bên đi dài gần như bằng nhau
C) Bên $100$ đi dài hơn khoảng $316$ lần
D) Bên $0{,}001$ đi dài hơn, vì mẫu số nhỏ
>A) Đó là bước của SGD, dài theo đúng gradient. Adam chia cho $\sqrt{\hat v}$, tức chính độ lớn thường gặp của gradient ấy.
>C) Số này đến từ việc chia cho căn của gradient. $v$ đã giữ gradient bình phương, nên $\sqrt{\hat v}$ cỡ bằng gradient chứ không bằng căn của nó.
>D) Mẫu số bên ấy đúng là nhỏ, nhưng tử số cũng nhỏ y như vậy. Tỉ số của cả hai bên đều gần $1$.
E: $\hat v$ là trung bình của gradient bình phương, nên $\sqrt{\hat v}$ cỡ đúng bằng gradient và tỉ số ở hai bên đều gần $1$. Chênh $100\,000$ lần là bước của SGD. Con số $316=\sqrt{100\,000}$ xuất hiện nếu bạn quên rằng $v$ giữ gradient đã bình phương.
S: F4.4

Q: Một trọng số có gradient dữ liệu bằng $0$ ở mọi bước, nên $m$ và $v$ của nó đều bằng $0$. AdamW có learning rate $\eta$ và weight decay $\lambda$ làm gì với trọng số này?
A) Để nó đứng yên, vì $m$ và $v$ đều bằng $0$
*B) Nhân nó với $1-\eta\lambda$ sau mỗi bước
C) Kéo nó về $0$ với những bước dài cỡ $\eta$
D) Làm nó nhảy mạnh, vì mẫu số gần bằng $0$
>A) Phần Adam đúng là đứng yên. Nhưng AdamW còn phép co trọng số chạy riêng ở mỗi bước, không cần có gradient.
>C) Bước cỡ $\eta$ xuất hiện khi phạt L2 đi qua phép chia $\sqrt{\hat v}$. AdamW không chia, nên trọng số nhỏ chỉ bị co một lượng nhỏ.
>D) Mẫu số gần $0$ nhưng tử số $\hat m$ bằng đúng $0$, và còn có $\varepsilon$ đỡ. Phần này cho bước dài $0$.
E: AdamW co trọng số bằng một phép nhân riêng, không cần hỏi tới $m$ và $v$. Những bước dài cỡ $\eta$ là chuyện của Adam có phạt L2: khi ấy gradient phạt đi qua phép chia $\sqrt{\hat v}$ nên bị đưa về cỡ $1$.
S: F4.5

Q: Lịch "warmup rồi cosine" đưa learning rate đi thế nào từ đầu tới cuối?
A) Giảm dần ngay từ bước đầu, rồi giữ ở mức thấp
*B) Tăng dần từ mức nhỏ, rồi giảm theo đường cong
C) Giữ cố định một thời gian dài, rồi mới giảm dần
D) Bắt đầu ở mức cao nhất, rồi giảm theo đường cong
>A) Thế thì thiếu hẳn đoạn warmup. Từ này nghĩa là khởi động: đi chậm lúc đầu rồi mới tăng tốc.
>C) Giữ cố định một đoạn dài rồi giảm là kiểu WSD. Cosine giảm theo đường cong ngay sau khi warmup xong.
>D) Bạn tả đúng cosine nhưng bỏ mất warmup. Lúc đầu trọng số còn thô, nên người ta không bắt đầu ngay ở mức cao nhất.
E: Warmup là đoạn tăng dần lúc đầu, khi trọng số còn thô và bộ nhớ của optimizer gần như trống. Bắt đầu ngay ở mức cao nhất là cosine không có warmup. Đoạn giữ cố định kéo dài là đặc điểm của WSD.
S: F4.6

Q: Hai microbatch cùng cỡ có gradient $2$ và $-1$, ngưỡng clip $1$. Clip rồi trung bình, và trung bình rồi clip, lần lượt cho kết quả gì?
A) $0{,}5$ và $0{,}5$
B) $0{,}5$ và $0$
*C) $0$ và $0{,}5$
D) $0$ và $1$
>A) Bạn coi hai thứ tự là như nhau. Clip trước thì số $2$ bị cắt còn $1$ trước khi gặp $-1$, nên kết quả khác.
>B) Hai con số đúng nhưng đảo thứ tự. Clip trước cho $(1-1)/2=0$, trung bình trước mới cho $0{,}5$.
>D) Vế đầu đúng. Ở vế sau bạn lấy tổng $2-1=1$; trung bình còn phải chia $2$, được $0{,}5$ và chưa chạm ngưỡng.
E: Clip trước biến $2$ thành $1$, nên trung bình là $(1-1)/2=0$. Trung bình trước được $0{,}5$, chưa chạm ngưỡng nên giữ nguyên. Nếu ra $1$ ở vế sau, bạn đã cộng hai gradient mà quên chia $2$. Clip là phép phi tuyến nên không đổi chỗ với phép trung bình được.
S: F4.11

Q: Bạn nhân loss với $c=10$ rồi chia learning rate cho $10$, mọi thứ khác giữ nguyên. Cách huấn luyện nào chắc chắn đi lại đúng đường cũ?
A) Adam với $\varepsilon$ rất nhỏ
B) SGD có clip gradient
C) SGD có weight decay riêng
*D) SGD thường, không clip
>A) Adam chia gradient cho độ lớn của chính nó, nên nhân loss với $10$ gần như không đổi bước. Chia learning rate thì bước ngắn đi $10$ lần.
>B) Ngưỡng clip vẫn như cũ trong khi gradient lớn gấp $10$. Nhiều bước trước đây không bị cắt thì nay bị cắt.
>C) Phần co trọng số là $1-\eta\lambda$. Bạn chia $\eta$ cho $10$ nên trọng số bị co yếu đi, dù phần gradient đã bù đúng.
E: Với SGD thường, bước đi là $\eta g$ nên hai phép triệt tiêu nhau. Bước của Adam gần như không đổi khi gradient lớn gấp $10$, vì vậy chia learning rate chỉ làm nó đi ngắn lại. Clip có ngưỡng cố định và weight decay co theo $\eta\lambda$ cũng phản ứng khác trước.
S: F4.12
[[/]]
