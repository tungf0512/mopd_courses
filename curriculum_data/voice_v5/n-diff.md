@lesson n-diff | N4 | Diffusion thực hành: DDPM, flow matching và classifier-free guidance
@sig meaning.p.h3.ol.mathdeep.anim.conceptlab.h3.p.h3.mathdeep.h3.p.h3.p.viz.gpulab.summary.reflist.h3.p.p.p.h3.p.p.quiz
@title
Diffusion thực hành: DDPM, flow matching và classifier-free guidance
@short
Diffusion: từ DDPM tới flow matching
@lede
Làm sao từ một màn hình nhiễu trắng xóa lại hiện ra được một bức ảnh? Bạn sẽ dạy một mạng nhỏ gỡ nhiễu từng chút một, rồi tìm cách đi con đường ấy thẳng hơn và bắt nó nghe theo câu lệnh.
@studio
- Một bạn hỏi: "Sao không bảo mạng gỡ sạch nhiễu trong một lần cho nhanh?" Hãy trả lời bằng ví dụ dữ liệu có hai cụm và cho biết mẫu sinh ra sẽ rơi vào đâu.
- Từ công thức thêm nhiễu, tự suy cách tính $x_0$ khi biết $\epsilon$, rồi kiểm tra với $x_0=2$, $\bar\alpha_t=0{,}75$, $\epsilon=-1$. Vì sao mạng không làm được phép tính ấy một cách chắc chắn?
- Hai nhóm cùng khoe bộ lấy mẫu "20 bước", nhưng một nhóm có dùng guidance. Bạn thiết kế phép so sánh thế nào cho công bằng, và số nào sẽ khiến bạn nói hai bên ngang nhau?
@body

[[0 meaning]]
.why Ý tưởng chỉ có một câu: thêm nhiễu vào dữ liệu, rồi học cách gỡ. Bài này đi trọn con đường: huấn luyện và lấy mẫu theo DDPM, chuyển sang flow matching như Stable Diffusion 3 và FLUX, rồi dùng guidance để mẫu bám sát điều kiện. Cuối bài bạn biết so các cách lấy mẫu bằng chất lượng, số lần gọi mạng và thời gian.
.learn
- Tự cài phần huấn luyện và lấy mẫu của DDPM.
- Hiểu trường vận tốc trong flow matching, và điều gì quyết định cần bao nhiêu bước.
- Dùng classifier-free guidance và thấy cái giá của nó: bám điều kiện hơn thì kém đa dạng hơn.
.pre F1 về phân phối Gaussian, PB2 về lời đoán tốt nhất theo sai số bình phương, N2 về mạng nơ-ron, P2 về vòng lặp huấn luyện.
.next DF1 tới DF9 về phần toán đứng sau, D2 về masked diffusion, bản dành cho văn bản.
[[/]]

Mô hình sinh học cách tạo ra dữ liệu mới trông giống dữ liệu huấn luyện. Diffusion làm việc này một cách rất kiên nhẫn: bắt đầu từ nhiễu thuần túy và **gỡ nhiễu từng chút một** cho tới khi thành một mẫu dữ liệu. Ở mỗi bước, một mạng nơ-ron trả lời đúng một câu hỏi: đang đứng ở đây, với mức nhiễu này, nên đi hướng nào để giống dữ liệu thật hơn?

## N4.1 | DDPM: phá đi để học cách dựng lại

Mạng học trả lời câu hỏi ấy bằng cách nào, khi không ai có sẵn đáp án? Mẹo là tự tạo ra đáp án: lấy dữ liệu sạch, tự tay thêm nhiễu vào, rồi hỏi mạng xem mình vừa thêm gì. Ta biết chính xác lượng nhiễu đã thêm, nên chấm điểm được ngay. Mô hình ngôn ngữ cũng tự có nhãn theo lối ấy: giấu token kế tiếp đi rồi bắt mạng đoán.

1. Lấy một mẫu sạch $x_0$ và chọn ngẫu nhiên một mức nhiễu $t$.
2. Tạo bản nhiễu trong một phép tính: $x_t=\sqrt{\bar{\alpha}_t}\,x_0+\sqrt{1-\bar{\alpha}_t}\,\epsilon$, với $\epsilon$ là nhiễu Gaussian. Mức $\bar\alpha_t$ càng nhỏ thì tín hiệu còn lại càng ít. N4.7 thay số vào công thức này, còn DF2 giải thích vì sao gộp được $t$ lần thêm nhiễu thành một.
3. Đưa $x_t$ và $t$ cho mạng, bảo nó đoán $\epsilon$. Loss là sai số bình phương.
4. Lặp lại rất nhiều lần với dữ liệu và mức nhiễu khác nhau.

Học xong, ta dùng mạng theo chiều ngược lại: bắt đầu từ nhiễu ở $t=T$ và lùi dần từng bước. Công thức lùi cần thêm hai ký hiệu. $\beta_t$ là lượng nhiễu (phương sai) mà riêng bước $t$ thêm vào, và $\alpha_t=1-\beta_t$ là phần tín hiệu bước ấy giữ lại. Nhân các $\alpha$ từ bước 1 tới bước $t$ thì được $\bar\alpha_t$ ở trên.

[[4 mathdeep]]
% công thức (giữ nguyên): x_{t-1}=\dfrac{1}{\sqrt{\alpha_t}}\left(x_t-\dfrac{\beta_t}{\sqrt{1-\bar{\alpha}_t}}\,\epsilon_\theta(x_t,t)\right)+\sigma_t z,\qquad z\sim\mathcal{N}(0,I),\;\sigma_t^2=\beta_t
.name Một bước lấy mẫu ngược của DDPM
.read
- \epsilon_\theta(x_t,t) :: Phần nhiễu mà mạng đoán là đang có trong $x_t$.
- x_t-\tfrac{\beta_t}{\sqrt{1-\bar\alpha_t}}\epsilon_\theta :: Trừ bớt **một phần** nhiễu đoán được, tiến một bước nhỏ về phía dữ liệu sạch.
- 1/\sqrt{\alpha_t} :: Bù lại việc tín hiệu đã bị co nhỏ khi thêm nhiễu.
- \sigma_t z :: Rắc thêm một chút nhiễu mới, trừ ở bước cuối cùng. Nhờ vậy quá trình vẫn ngẫu nhiên và mẫu vẫn đa dạng.
.whole Mỗi bước gồm bốn việc: đoán nhiễu, trừ bớt, bù tỉ lệ, rắc thêm nhiễu mới. Lặp từ $t=T$ về $t=1$ thì ra một mẫu.
.intuition Người phục chế tranh cũ lau từng lớp bụi mỏng, sau mỗi lượt lại nhìn kỹ rồi mới lau tiếp. Mạng cũng vậy: ở mức nhiễu cao nó chỉ đoán được dáng chung, càng gần cuối nó càng thấy rõ để đoán chi tiết.
.origin Ho, Jain và Abbeel (2020) xuất phát từ một cận dưới của log-likelihood. Viết cận dưới ấy theo nhiễu thì được một tổng sai số bình phương có trọng số theo từng mức $t$. Bỏ trọng số đi, họ có mục tiêu huấn luyện đơn giản mà ta vừa dùng.
[[/]]

[[5 anim]]
% scene=denoise id=anim-n-diff-1
.lens Theo dõi 46 điểm đi từ nhiễu về hai cụm dữ liệu. Sau đó chọn một bước duy nhất và xem chúng dừng ở đâu.
[[/]]

[[6 conceptlab]]
% model=diffusion id=n-diff-lab-1
.lens Đây là phiên bản cho văn bản: mỗi bước mở ra vài vị trí đang bị che. Lịch mở chỉ cho biết ô nào mở trước; đoán chữ gì vào ô đó mới là việc của mô hình đã huấn luyện.
[[/]]

## N4.2 | Có phải đi đủ từng bước không?

Lùi từng bước nhỏ thì chắc chắn nhưng chậm. DDPM trong lab đi 200 bước, tức gọi mạng 200 lần cho một mẫu. [DDIM](https://arxiv.org/abs/2010.02502) cho thấy vẫn mạng đã huấn luyện ấy có thể lấy mẫu trên một lịch thưa hơn. Nó còn có một chế độ tất định: cùng nhiễu ban đầu thì luôn ra cùng một mẫu. Bao nhiêu bước là đủ thì tùy mô hình và mức chất lượng bạn cần.

Có một cách nhìn khác giúp hiểu vì sao cùng một mạng dùng được cho nhiều cách lấy mẫu. Khi nhiễu là Gaussian, mạng đoán nhiễu tốt nhất theo sai số bình phương, gọi là $\epsilon^*$, liên hệ trực tiếp với **score**, tức hướng mà mật độ của dữ liệu đã nhiễu tăng nhanh nhất:

$$\nabla_{x_t}\log p_t(x_t)=-\frac{\epsilon^*(x_t,t)}{\sqrt{1-\bar\alpha_t}}$$

Dấu trừ rất dễ nhớ: đi ngược hướng nhiễu là đi về nơi có nhiều dữ liệu. DF3 sẽ chứng minh công thức này. Biết hướng ấy ở mọi mức nhiễu rồi thì đi bước dài hay bước ngắn, có rắc thêm nhiễu hay không, là lựa chọn của cách lấy mẫu.

## N4.3 | Flow matching: nối dữ liệu với nhiễu bằng một đường thẳng

Nếu mục đích chỉ là đi từ nhiễu về dữ liệu, sao không nối hai đầu bằng một đường thẳng rồi học vận tốc trên đường đó? Flow matching ở dạng đơn giản nhất làm đúng như vậy. Thử với số: dữ liệu $x_0=2$, nhiễu $\epsilon=-1$. Vận tốc đi từ dữ liệu tới nhiễu là $\epsilon-x_0=-3$. Đứng ở nhiễu $-1$ và đi ngược trọn một đơn vị thời gian, ta về $-1-(-3)=2$, đúng chỗ dữ liệu.

[[10 mathdeep]]
% công thức (giữ nguyên): x_t=(1-t)\,x_0+t\,\epsilon,\qquad \mathcal{L}=\mathbb{E}_{t,x_0,\epsilon}\big\lVert v_\theta(x_t,t)-(\epsilon-x_0)\big\rVert^2,\qquad x_{t-\Delta t}=x_t-\Delta t\,v_\theta(x_t,t)
.name Rectified flow, dạng đường thẳng của flow matching
.read
- x_t=(1-t)x_0+t\epsilon :: Điểm nằm trên đoạn **thẳng** nối dữ liệu $x_0$ (ở $t=0$) với nhiễu $\epsilon$ (ở $t=1$).
- \epsilon-x_0 :: Vận tốc dọc đoạn thẳng đó, không đổi theo thời gian.
- v_\theta :: Mạng học dự đoán vận tốc này khi chỉ thấy $x_t$ và $t$.
- x_{t-\Delta t}=x_t-\Delta t\,v_\theta :: Lấy mẫu bằng phương pháp Euler: bắt đầu từ nhiễu ở $t=1$ và đi ngược vận tốc, mỗi lần một đoạn $\Delta t$.
.whole Chọn một điểm trên đường nối, bảo mạng đoán vận tốc ở đó. Khi lấy mẫu thì đi ngược theo vận tốc mạng đoán.
.intuition Với một cặp dữ liệu và nhiễu, đường đi thẳng nên một bước là tới. Nhưng có rất nhiều cặp, và các đoạn thẳng của chúng cắt nhau. Tại giao điểm, mạng chỉ thấy vị trí chứ không biết mình đang đi trên đoạn nào, nên nó học vận tốc **trung bình**. Đi theo vận tốc trung bình ấy thì đường thật có thể cong, và Euler với bước quá dài sẽ trượt ra ngoài. Cần bao nhiêu bước là tùy cách ghép cặp, cách huấn luyện và cách giải. Kỹ thuật reflow có thể làm đường thẳng hơn.
.origin Lipman và cộng sự (Flow Matching, 2022), Liu và cộng sự (Rectified Flow, 2022). Stable Diffusion 3 (Esser và cộng sự, 2024) dùng rectified flow ở quy mô lớn, và FLUX cũng dựa trên flow matching.
[[/]]

:::slow Hai đoạn thẳng cắt nhau thì mạng trả lời sao?
Dữ liệu chỉ có hai điểm, $-1$ và $+1$, khả năng ngang nhau. Bạn đứng ở nhiễu $\epsilon=0{,}3$, lúc $t=1$. Ghép với $+1$ thì vận tốc là $0{,}3-1=-0{,}7$. Ghép với $-1$ thì nó là $0{,}3+1=1{,}3$.

Mạng không biết mình thuộc cặp nào nên trả lời trung bình, $0{,}3$. Đi ngược trọn một bước, bạn tới $0{,}3-0{,}3=0$, giữa hai điểm, nơi không có dữ liệu. Đi từng bước ngắn thì sau mỗi bước, một bên dần hợp lý hơn bên kia, và vận tốc nghiêng về bên ấy.
:::

## N4.4 | Classifier-free guidance: bắt mẫu bám sát câu lệnh

Tới đây mô hình sinh được mẫu đẹp, nhưng là mẫu bất kỳ. Bạn muốn "một con mèo đội mũ" cơ. Việc đầu tiên là đưa thêm điều kiện $c$, một nhãn hay một câu mô tả, vào mạng. Nhưng nếu mạng nghe câu lệnh hơi hời hợt thì sao? Ta cần một núm vặn để nó nghe kỹ hơn.

**Classifier-free guidance** (Ho và Salimans, 2022) tạo ra núm vặn ấy rất gọn. Khi huấn luyện, thỉnh thoảng, chẳng hạn 10–20% số lần, ta giấu điều kiện đi. Cùng một mạng vì thế biết cả hai kiểu dự đoán: có điều kiện và không điều kiện. Khi lấy mẫu, ta lấy hiệu của hai dự đoán, đó chính là "phần do câu lệnh gây ra", rồi phóng to nó lên:

$$\tilde{v}=v_{\text{không đk}}+s\,(v_{\text{có đk}}-v_{\text{không đk}})$$

Ví dụ một chiều: không có câu lệnh, mạng đoán $1$; có câu lệnh, mạng đoán $1{,}5$. Với $s=1$ ta được đúng $1{,}5$. Với $s=3$ ta được $1+3\times0{,}5=2{,}5$, đi xa hơn hẳn về phía câu lệnh. Mẫu bám điều kiện sát hơn, đổi lại các mẫu giống nhau hơn vì đều bị đẩy về cùng một hướng.

:::far Lấy hiệu để tách riêng một ảnh hưởng
Hiệu của hai dự đoán bỏ đi mọi thứ chúng có chung, chỉ còn phần do câu lệnh. [MR6](lesson:mr6) làm đúng như vậy với teacher trong chưng cất: lấy logit của teacher trừ logit của mô hình gốc để tách riêng phần teacher vừa học được, rồi cộng phần ấy vào student. Ở đó phần chênh được cộng nguyên, còn guidance phóng nó lên $s$ lần. Phóng to một độ chênh thì an toàn tới đâu là câu hỏi của [DF7](lesson:df-guidance).
:::

## N4.5 | Latent diffusion: gỡ nhiễu trong không gian nén

Guidance làm mỗi bước phải tính mạng hai lần, nên giá của một lần tính càng đáng để ý. Một ảnh $1024\times1024$ có hơn một triệu pixel, mà mỗi bước gỡ nhiễu lại phải xử lý tất cả. Nhiều công sức đổ vào những chi tiết li ti mà mắt ta khó nhận ra. **Latent diffusion** (Rombach và cộng sự, 2022, nền của Stable Diffusion) dùng một autoencoder nén ảnh thành một "latent" nhỏ hơn nhiều lần, chạy toàn bộ quá trình diffusion trên latent, rồi giải nén ra ảnh ở bước cuối. Câu mô tả được đưa vào mạng qua cross-attention.

Còn văn bản thì sao? Token là những ký hiệu rời rạc, không thể cộng thêm chút nhiễu Gaussian cho chữ "mèo". Ý tưởng tương ứng là che chữ đi rồi đoán lại, và đó là masked diffusion ở các bài D2 tới D4. Trước khi vào lab, hãy dùng hình dưới để xem dữ liệu tan dần vào nhiễu.

[[15 viz]]
% id=fwddiff
[[/]]

[[16 gpulab]]
.goal Huấn luyện hai mô hình cùng kiến trúc trên dữ liệu 8 cụm: một mô hình đoán nhiễu theo DDPM, một mô hình đoán vận tốc theo flow matching. Sau đó so chất lượng mẫu theo số bước và xem guidance làm được gì.
.expect Với mỗi cách lấy mẫu, hãy ghi tỉ lệ mẫu nằm gần cụm, số cụm được phủ và số lần gọi mạng. DDPM chạy 200 bước, flow matching chạy 5, 20 và 100 bước; phép so này chưa cho biết DDPM có cần đủ 200 bước hay không. Với guidance, code in tỉ lệ mẫu rơi đúng cụm; bạn hãy đo thêm độ phân tán trong cụm để thấy cái giá phải trả. Thời gian chạy tùy máy, và lab chưa có số đo nào trên B300.
.map
- N4.1 · Huấn luyện DDPM :: Nhánh `kind == "ddpm"` làm đúng bốn việc trong bài: chọn $t$, tạo $x_t$, đoán nhiễu, tính sai số bình phương.
- N4.1 · Lấy mẫu DDPM :: `sample_ddpm` đi theo từng phần của công thức: trừ nhiễu đoán được, chia $\sqrt{\alpha_t}$, cộng $\sqrt{\beta_t}z$, riêng bước cuối thì không cộng.
- N4.3 · Flow matching :: Nhánh còn lại nối thẳng dữ liệu với nhiễu và lấy $\epsilon-x_0$ làm đích. `sample_fm` đi ngược bằng Euler với số bước bạn chọn.
- N4.4 · Guidance :: Lúc huấn luyện, 20% nhãn được thay bằng nhãn "trống" `K`. Lúc lấy mẫu, `v_u + s * (v - v_u)` là núm vặn: $s=0$ bỏ qua điều kiện, $s=1$ dùng điều kiện bình thường, $s=3$ là tăng cường.
- Đánh giá :: `quality` đo hai thứ: tỉ lệ mẫu nằm gần một cụm thật, và số cụm được phủ. Số thứ hai giúp phát hiện mode collapse, khi mô hình chỉ sinh đi sinh lại vài cụm.
[[/]]

[[17 summary]]
.items
- DDPM học đoán phần nhiễu ta vừa thêm vào, rồi dùng chính dự đoán ấy để lùi từng bước từ nhiễu về dữ liệu.
- Flow matching học vận tốc trung bình của các đường thẳng nối dữ liệu với nhiễu. Đường đi thật có thể cong, nên số bước cần thiết phải đo.
- Classifier-free guidance học cả dự đoán có và không có điều kiện, rồi phóng to phần chênh lệch khi lấy mẫu.
- Latent diffusion chạy trong không gian nén để đỡ tốn tính toán.
[[/]]

[[18 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## N4.6 | "20 bước" chưa chắc là 20 lần gọi mạng

Có hai mô hình và vài cách lấy mẫu trong tay, việc tự nhiên là đem so. Người ta hay kể số bước, nhưng một bước Euler có guidance phải tính cả dự đoán có điều kiện lẫn không điều kiện. Vậy 20 bước có guidance là 40 lượt tính mạng cho mỗi mẫu, gấp đôi 20 bước không guidance. Ghép hai nhánh vào chung một batch thì trong code chỉ còn một lần gọi hàm, còn khối lượng tính vẫn gấp đôi. So sánh công bằng là báo số lượt tính mạng cho mỗi mẫu, hoặc thời gian đo thật, đặt cạnh chất lượng mẫu.

Đo chất lượng cũng có bẫy. Trong lab 8 cụm, nếu chỉ đếm mẫu nằm gần một tâm, một mô hình đặt mọi mẫu vào đúng một tâm sẽ được điểm tuyệt đối. Vì thế ta đếm thêm số cụm được phủ. Vẫn chưa hết: thử một bộ mẫu lặp đi lặp lại đúng tám tâm, và một bộ mẫu thật có nhiễu $0{,}08$ quanh mỗi tâm. Cả hai đều gần cụm và phủ đủ tám cụm, trong khi bộ đầu chẳng có chút đa dạng nào bên trong mỗi cụm. Bạn thử nghĩ xem cần thêm chỉ số nào để tách hai bộ này ra.

Phần lý thuyết đầy đủ của flow matching nằm trong [bài báo của Lipman và cộng sự](https://arxiv.org/abs/2210.02747).

## N4.7 | Theo một mẫu qua bước thêm nhiễu, bằng số

Công thức thêm nhiễu ở N4.1 và chữ "trung bình" ở N4.3 gặp nhau trên một con số duy nhất. Cho $x_0=2$, $\bar\alpha_t=0{,}75$ và nhiễu $\epsilon=-1$. Bản nhiễu là

$$x_t=\sqrt{0{,}75}\times2+\sqrt{0{,}25}\times(-1)=\sqrt3-0{,}5\approx1{,}232$$

Nếu biết chính xác $\epsilon=-1$, ta giải ngược được ngay: $x_0=(x_t-\sqrt{1-\bar\alpha_t}\,\epsilon)/\sqrt{\bar\alpha_t}=2$. Nhưng mạng đâu có biết. Nó chỉ thấy $1{,}232$ và mức nhiễu $t$. Con số ấy có thể đến từ $x_0=2$ với nhiễu $-1$, mà cũng có thể đến từ một $x_0$ nhỏ hơn với nhiễu dương. Bị chấm bằng sai số bình phương, câu trả lời tốt nhất là trung bình của mọi khả năng, tức kỳ vọng có điều kiện $\mathbb{E}[\epsilon\mid x_t,t]$. [PB2](lesson:pb-moments) đã chứng minh điều này cho mọi phép đoán, và critic trong RL cũng học một trung bình như thế. Đây cũng là lý do gỡ hết nhiễu trong một bước cho ra một điểm nằm lưng chừng giữa các cụm.

Flow matching có cùng câu chuyện. Trên mỗi đoạn thẳng, vận tốc là nhiễu trừ dữ liệu, nhưng thứ mạng học được là vận tốc trung bình tại từng vị trí, tùy theo cách ta ghép dữ liệu với nhiễu. Từng đoạn thì thẳng, còn quỹ đạo đi theo trường vận tốc đã học có thể cong. Muốn biết cần bao nhiêu bước, hãy so các cách lấy mẫu với cùng số lượt tính mạng và cùng một tiêu chuẩn chất lượng.

[[26 quiz]]
.qs
Q: Tại cùng một $x_t$ và $t$, nửa số cặp huấn luyện có $\epsilon=-1$, nửa còn lại có $\epsilon=+0{,}6$. Chấm bằng sai số bình phương, mạng tốt nhất trả lời gì?
A) $0$, vì nhiễu Gaussian có trung bình bằng $0$
*B) $-0{,}2$, vì đó là trung bình của hai khả năng
C) $-1$, vì đoán lệch nhiễu lớn bị phạt nặng hơn
D) $-1$ hoặc $+0{,}6$, tùy mẫu ấy vốn từ cặp nào
>A) Trung bình bằng $0$ là khi chưa biết gì về $x_t$. Ở đây ta đã thấy $x_t$, và những khả năng còn lại có trung bình khác $0$.
>C) Phạt nặng lỗi lớn không có nghĩa là ngả theo số lớn. Đoán $-1$ thì nửa số cặp kia lệch tới $1{,}6$, và loss trung bình gấp đôi so với đoán $-0{,}2$.
>D) Mạng chỉ nhận $x_t$ và $t$, giống hệt nhau ở cả hai loại cặp. Cùng đầu vào thì nó chỉ cho ra được một câu trả lời.
E: Mạng chỉ thấy $x_t$ và $t$, nên hai loại cặp ấy với nó là một. Sai số bình phương nhỏ nhất ở kỳ vọng có điều kiện $\mathbb{E}[\epsilon\mid x_t,t]=(-1+0{,}6)/2=-0{,}2$. Trung bình bằng $0$ là khi chưa nhìn thấy $x_t$.
S: N4.7

Q: Một mô hình flow matching cho mẫu đẹp với 20 bước Euler, nhưng đi 1 bước thì hỏng. Từng cặp huấn luyện đều nối bằng đoạn thẳng, vậy vì sao?
A) Vì Euler cần nhiều bước, kể cả khi vận tốc không đổi
*B) Vì dòng mà mạng học được có thể cong, dù từng đoạn thẳng
C) Vì một bước thì chưa kịp rắc thêm nhiễu mới như ở DDPM
D) Vì vận tốc trên mỗi đoạn thẳng thay đổi theo thời gian
>A) Vận tốc không đổi thì Euler đi một bước là tới, như ví dụ $-1-(-3)=2$ trong bài. Một bước mà hỏng thì vận tốc phải thay đổi dọc đường.
>C) Rắc nhiễu mới là chuyện của DDPM. Bộ lấy mẫu Euler đi 20 bước cũng không rắc nhiễu lần nào mà mẫu vẫn đẹp.
>D) Trên một đoạn thẳng, vận tốc là $\epsilon-x_0$ ở mọi $t$. Thứ thay đổi là vận tốc trung bình mà mạng trả lời tại từng vị trí.
E: Ở chỗ các đoạn cắt nhau, mạng trả lời bằng vận tốc trung bình, nên quỹ đạo lúc sinh có thể uốn cong và một bước dài sẽ trượt ra ngoài. Nếu vận tốc thật sự không đổi thì Euler đi một bước là tới. Trên từng đoạn, vận tốc $\epsilon-x_0$ đúng là không đổi.
S: N4.3

Q: Bạn dùng classifier-free guidance và tăng $s$ từ 1 lên 3, vẫn giữ 20 bước. Mẫu sinh ra thay đổi thế nào?
A) Bám điều kiện hơn, nhưng số lượt tính mạng gấp ba
*B) Bám điều kiện hơn, nhưng các mẫu giống nhau hơn
C) Bám điều kiện hơn, và các mẫu cũng đa dạng hơn
D) Đa dạng hơn, nhưng các mẫu xa điều kiện hơn
>A) Vế đầu đúng. Nhưng $s$ chỉ là số đem nhân với hiệu của hai dự đoán, nên $s$ lớn tới đâu thì mỗi bước cũng chỉ cần hai dự đoán.
>C) Vế đầu đúng. Còn độ đa dạng thì giảm, vì mọi mẫu cùng bị đẩy mạnh về một hướng nên dồn lại gần nhau.
>D) Đây là điều xảy ra khi bạn giảm $s$. Tăng $s$ là phóng to phần do câu lệnh gây ra, nên mẫu tiến lại gần điều kiện.
E: Hệ số $s$ phóng to phần chênh lệch do câu lệnh gây ra, nên mọi mẫu bị đẩy mạnh về cùng một hướng. Mỗi bước chỉ cần hai dự đoán, có và không có điều kiện. $s$ là số đem nhân nên không thêm lượt tính nào theo nó.
S: N4.4
[[/]]
