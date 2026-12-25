@lesson u-miraac | U12 | MIRA-AC: critic sinh ở ranh giới quyết định và actor–critic dùng chung tham số
@sig meaning.h3.p.anim.conceptlab.h3.mathdeep.h3.p.h3.p.h3.p.h3.p.mathdeep.h3.mathdeep.h3.p.h3.p.ul.p.h3.code.h3.p.gpulab.warn.summary.reflist.quiz
@title
MIRA-AC: một mô hình vừa chọn việc, vừa đoán việc đó đáng giá bao nhiêu
@short
MIRA-AC: critic sinh
@lede
Nghiên cứu xong, sản phẩm tốt hơn hẳn. Trong hai mươi quyết định đã đưa ra, công thuộc về quyết định nào? MIRA-AC dùng chính mô hình ngôn ngữ đang ra quyết định để dự báo mình còn tiến xa được bao nhiêu, rồi dựa vào đó mà chia công.
@studio
- Giải thích cho một người bạn làm sao một mô hình ngôn ngữ, vốn chỉ biết đoán token kế tiếp, lại đưa ra được một con số dự báo như $0{,}23$. Vì sao không cần gắn thêm một đầu hồi quy?
- Với $\lambda=1$ và $\gamma=1$, tự suy ra $\hat A_t=G_t-v_t$ từ công thức GAE có cầu nối. Chỉ ra đúng chỗ $B_t$ làm các phiên bản critic triệt tiêu nhau, và điều gì còn sót lại nếu bỏ nó đi.
- Bạn muốn huấn luyện một agent sửa lỗi phần mềm theo kiểu MIRA-AC. Chọn token nào nhận loss, token nào bị che? Nêu một dự đoán có số so với cách hồi quy từng bước (Step regression), và kết quả nào sẽ khiến bạn đổi ý.
@body

[[0 meaning]]
.why U11 đã đặt bài toán, bài này dạy mô hình giải nó. Bạn sẽ gặp lại nhiều thứ quen: critic dự báo return, GAE, tỉ lệ importance có mask, huấn luyện bất đồng bộ. Cái mới là cách ghép: chia công theo từng quyết định, critic nói bằng chính các token của LLM, actor và critic dùng chung một bộ tham số. Nếu bạn định làm RL cho agent chạy dài, đây là một bản thiết kế cụ thể để tham khảo.
.learn
- Mô tả được critic sinh: các nhãn một token, chuẩn hóa lại trên tập nhãn, giá trị là kỳ vọng.
- Tự cài phép chiếu two-hot, kiểm tra nó giữ nguyên kỳ vọng và cho loss tương đương cross-entropy.
- Hiểu vì sao GAE cần một "cầu nối" khi critic đổi phiên bản giữa chừng, và kiểm tra trường hợp $\lambda=1$.
- Phân biệt loss theo quyết định với loss theo từng token, và nói được vì sao phần thực thi bị che.
.pre U11 (quyết định, kỷ lục và return), U8 (GAE và critic), R21 (học cả một phân phối trên lưới cố định), R4 (clip và tỉ lệ), U3 (tỉ lệ lệch vì phiên bản).
.next U13 (bỏ nhóm, bất đồng bộ cho agent viết mã), A4 (các mức gán công), D5, và đề tài của chính bạn nếu nó có agent chạy dài.
[[/]]

## U12.1 | Kết quả tức thì hay đánh lừa ta

Ở U11 ta thưởng mỗi khi kỷ lục được nâng lên. Nếu chỉ nhìn phần thưởng ấy để khen chê, ta sẽ sai ở cả hai chiều. Một thí nghiệm thất bại nhận 0 điểm, dù nó vừa loại được một giả thuyết sai và mở đường cho mọi tiến bộ về sau. Một cải thiện nhỏ thì được khen ngay, dù nó dẫn cả cuộc nghiên cứu vào ngõ cụt.

Ta cần ai đó nhìn vào tình hình hiện tại và nói: từ đây, còn có thể tiến thêm bao nhiêu? MIRA huấn luyện một critic làm đúng việc ấy. Nó dự báo $V^\pi(o_t)=\mathbb{E}_\pi[G_t\mid o_t]$, **một lần cho mỗi quyết định**, từ đúng quan sát mà policy được thấy.

Hãy để ý điều nó không làm. Critic đánh giá tiềm năng của tình hình hiện tại. Nó không xếp hạng các lệnh làm việc mà policy đang cân nhắc.

[[3 anim]]
% scene=credit id=anim-u-miraac-1
.lens Công được chia tại ranh giới giữa các quyết định. Những gì nằm giữa hai ranh giới, tức cả một lần điều tra, chỉ tính là một bước.
[[/]]

[[4 conceptlab]]
% model=return id=u-miraac-lab-1
.lens Critic phải đoán tổng phần thưởng từ hiện tại tới cuối. Bài này dùng $\gamma=1$: kéo hệ số chiết khấu về 1 và xem phần thưởng đến muộn còn giữ nguyên trọng lượng không.
[[/]]

## U12.2 | Để mô hình ngôn ngữ nói ra một con số

Critic thường gặp là một mạng có đầu hồi quy, nhả ra một số thực. Mô hình ngôn ngữ thì chỉ giỏi một việc: cho biết token nào có khả năng xuất hiện tiếp theo. Thay vì gắn thêm đầu mới, MIRA-AC biến câu hỏi "còn tiến được bao nhiêu" thành câu hỏi "token kế tiếp là gì".

Cách làm giống một đề trắc nghiệm có 11 đáp án. Mỗi đáp án là đúng một token, ứng với một mức return $0{,}0;\ 0{,}1;\ \dots;\ 1{,}0$. Ta đọc xem mô hình tin mỗi đáp án tới đâu, rồi lấy trung bình có trọng số.

[[6 mathdeep]]
% công thức (giữ nguyên): p_\phi(z_i\mid o_t)=\dfrac{\exp \ell_{\phi,i}(o_t)}{\sum_{k=1}^{K}\exp \ell_{\phi,k}(o_t)},\qquad V_\phi(o_t)=\sum_{i=1}^{K}p_\phi(z_i\mid o_t)\,z_i,\qquad z_i\in\{0.0,0.1,\dots,1.0\}
.name Critic sinh trên các nhãn một token
.read
- \ell_{\phi,i}(o_t) :: Logit mà mô hình gán cho nhãn $i$ ở vị trí token kế tiếp. Mỗi nhãn là một token, đại diện cho một mức return.
- \exp\ell/\sum_k\exp\ell :: Softmax chỉ trên $K$ nhãn. Phần còn lại của từ điển bị bỏ qua.
- V_\phi=\sum p_i z_i :: Giá trị dự báo là trung bình của các mức, theo niềm tin của mô hình. Với phản hồi proxy, lưới là $0{,}0$ tới $1{,}0$. Với gold-binary, chỉ có hai nhãn $\{0,1\}$.
.whole Mô hình dùng đúng giao diện "đoán token kế tiếp" để nói niềm tin của nó về tương lai, dưới dạng cả một phân phối thay vì một số. Nó dự báo return trung bình nếu cứ đi tiếp theo policy hiện tại, không phải mức tốt nhất có thể đạt được.
.intuition Nhờ vậy ta dùng lại được nguyên vẹn mô hình, tokenizer và hạ tầng suy luận sẵn có. Ý tưởng đi theo hướng "verifier sinh" (Zhang và cộng sự, 2025) và hướng biểu diễn giá trị bằng một phân phối (Bellemare và cộng sự, 2017).
.origin Mục 4.1 của bài báo, dựa trên Samanta và cộng sự (2026b) về cách đọc niềm tin của LLM qua log-xác suất của các nhãn một token.
[[/]]

Chẳng hạn mô hình dồn $0{,}6$ xác suất vào nhãn $0{,}2$ và $0{,}4$ xác suất vào nhãn $0{,}4$. Con số đọc ra là $0{,}6\times0{,}2+0{,}4\times0{,}4=0{,}28$, dù trong 11 đáp án không có $0{,}28$.

## U12.3 | Dạy critic trả lời $0{,}23$ khi đề chỉ có $0{,}2$ và $0{,}3$

Episode kết thúc, ta biết return thật $G_t$ của từng quyết định và muốn critic học theo. Có một chỗ vướng: $G_t$ là số thực bất kỳ, còn critic chỉ có 11 đáp án. Nếu $G_t=0{,}23$ thì đáp án đúng là gì?

Làm tròn về $0{,}2$ thì mất thông tin. MIRA-AC **chiếu** $G_t$ lên hai mức nằm kề hai bên và chia trọng số theo khoảng cách: gần mức nào hơn thì mức đó được nhiều hơn. Nếu $z_j<G_t<z_{j+1}$, nhãn mục tiêu $y$ là

$$y_j=\frac{z_{j+1}-G_t}{z_{j+1}-z_j},\qquad y_{j+1}=\frac{G_t-z_j}{z_{j+1}-z_j}$$

và bằng 0 ở mọi mức khác. Kiểu nhãn chỉ có hai ô khác 0 này gọi là two-hot. Với $G_t=0{,}23$ ta được $y_j=0{,}07/0{,}1=0{,}7$ cho mức $0{,}2$ và $y_{j+1}=0{,}03/0{,}1=0{,}3$ cho mức $0{,}3$. Lấy trung bình lại: $0{,}7\times0{,}2+0{,}3\times0{,}3=0{,}23$. Không mất gì cả.

Có nhãn mục tiêu rồi, ta kéo phân phối của critic về phía nó bằng loss $D_{\mathrm{KL}}\big(y(G_t)\,\|\,p_\phi(\cdot\mid o_t)\big)$. Như ở F2, KL bằng cross-entropy trừ entropy của $y$, mà entropy của $y$ không phụ thuộc tham số. Phần còn lại để tối ưu, $-\sum_i y_i\log p_\phi(z_i\mid o_t)$, chính là cross-entropy quen thuộc khi huấn luyện mô hình ngôn ngữ. SFT đặt cả xác suất lên một token đích, ở đây ta chia cho hai token. Critic vì vậy học bằng đúng loại loss mà LLM vẫn dùng.

:::far Phép chia này đến từ C51
Trong [R21](lesson:rl-distributional), C51 cũng có một lưới cố định, cũng chia mỗi khối rơi giữa hai mắt lưới theo khoảng cách để giữ trung bình, rồi cũng học bằng cross-entropy. Khác ở thứ được chiếu: C51 chiếu cả phân phối của bước sau, đã co và dời theo Bellman, còn MIRA-AC chỉ chiếu một return thật. Lời dặn của R21 về mép lưới vẫn còn nguyên: return vượt ra ngoài lưới thì không nhãn nào nói được. MIRA-AC tránh được vì $q_t$ đã nằm sẵn trong $[0,1]$.
:::

## U12.4 | Kinh nghiệm ở môi trường này có dùng được ở môi trường khác?

Critic cần dữ liệu, mà mỗi episode nghiên cứu lại rất đắt. Nếu môi trường nào cũng học lại từ đầu thì không kham nổi.

Các môi trường nghiên cứu khác nhau về sản phẩm, công cụ và mục tiêu. Nhưng một cuộc nghiên cứu đang bế tắc có lẽ trông cũng hao hao nhau ở mọi nơi. Bài báo kiểm tra điều này bằng cách **chừa lại một môi trường** (leave-one-environment-out): huấn luyện trước critic trên mọi môi trường còn lại, cho nó làm quen với một ít episode của môi trường đích, rồi đánh giá trên những episode được giữ riêng.

Kết quả ở mục 6.2 gồm hai phần, đo bằng RMSE, tức căn của sai số bình phương trung bình. Về thiết kế, họ thử critic scalar (đoán thẳng một số), critic có đầu phân loại và critic sinh, ở cả cấp quyết định lẫn cấp token. Critic sinh cấp quyết định có RMSE thấp nhất, thấp hơn bản sinh cấp token $0{,}110$ (chênh lệch tuyệt đối).

Về chuyển giao, critic học trước trên nhiều môi trường dự báo tốt hơn ngay khi chưa thấy môi trường đích, và thích nghi nhanh hơn so với học trước từ một nguồn hoặc không học trước. Sau 5 episode đích, RMSE của nó thấp hơn $0{,}053$ so với critic chỉ học trên môi trường đích.

## U12.5 | Hai vai, một bộ não

Có critic rồi, câu hỏi tiếp theo là đặt nó ở đâu. MIRA-AC không nuôi hai mô hình. Một mô hình với tham số chung $\theta$ đóng cả hai vai. Khi làm actor, nó viết quyết định theo $\pi_\theta$. Khi làm critic, phân phối của nó trên các nhãn cho ra $V_\theta$.

Mô hình chung này xuất phát từ checkpoint critic đã huấn luyện trước ở mục trên. Mỗi vai có trạng thái optimizer riêng, nhưng cả hai cùng cập nhật một bộ trọng số. Điều đó dẫn tới khác biệt lớn nhất so với actor–critic tách rời: học dự báo giá trị cũng làm thay đổi những biểu diễn mà mô hình dùng để ra quyết định tiếp theo.

Bài báo nhìn loss của critic như một nhiệm vụ phụ có kết quả thật làm giám sát, giúp phần biểu diễn của policy nhận ra bằng chứng nào báo hiệu tiến bộ. Cách giải thích này hợp lý, nhưng khi đọc kết quả hãy nhớ rằng bài báo so cả thiết kế MIRA-AC trọn gói, chưa tách riêng tác dụng của việc chia sẻ tham số.

## U12.6 | Khi cái thước bị thay giữa lúc đo

Giờ tới việc chia công. Ở U8 ta dùng GAE: lấy chênh lệch dự báo giữa hai thời điểm liền nhau rồi cộng dồn. Cách ấy ngầm giả định cả hai dự báo do cùng một critic đưa ra; R2.7 đã ghi chú điều này khi giới thiệu GAE, và lúc đó nó có vẻ hiển nhiên.

Trong MIRA-AC, giả định đó hỏng. Một episode kéo dài nhiều giờ, trong lúc ấy mô hình vẫn được cập nhật, nên quyết định thứ ba và quyết định thứ tư có thể được chấm bởi hai phiên bản critic khác nhau. Giống như đo chiều cao đứa trẻ hai lần bằng hai cái thước lệch nhau rồi kết luận nó cao thêm hai phân.

Ta đặt tên cho các mảnh. Gọi $c_t$ là phiên bản critic có mặt ở quyết định $t$. Lúc chạy, hệ thống ghi lại hai số của phiên bản này: baseline tại chỗ $v_t=V_{\theta^{c_t}}(o_t)$ và dự báo cho bước sau $\tilde{v}^{(c_t)}_{t+1}=V_{\theta^{c_t}}(o_{t+1})$. Cả hai dùng chung một cái thước, nên sai số TD sau đây là phép đo sạch:

$$\delta_t=r_t+\gamma(1-d_t)\tilde{v}^{(c_t)}_{t+1}-v_t$$

Vấn đề chỉ nằm ở chỗ nối sang bước $t+1$, nơi phiên bản mới chấm cùng quan sát $o_{t+1}$ và ra số $v_{t+1}$ khác. Hiệu giữa hai số ấy là $B_t=v_{t+1}-\tilde{v}^{(c_t)}_{t+1}$. Nếu phiên bản không đổi, hoặc episode đã kết thúc, thì $B_t=0$. Cộng $B_t$ vào đúng chỗ nối là xong.

[[15 mathdeep]]
% công thức (giữ nguyên): \hat{A}_t=\delta_t+\gamma\lambda_T(1-d_t)\big(\hat{A}_{t+1}+B_t\big),\qquad \gamma=1,\quad \lambda_T=1-\dfrac{1}{\alpha T}
.name Advantage theo quyết định, có cầu nối giữa các phiên bản critic
.read
- B_t=v_{t+1}-\tilde{v}^{(c_t)}_{t+1} :: Cầu nối: critic mới và critic cũ chấm cùng quan sát $o_{t+1}$ lệch nhau bao nhiêu.
- \lambda_T=1-\tfrac{1}{\alpha T} :: $\lambda$ tùy theo số quyết định $T$ của episode, cùng tinh thần với cách chỉnh theo độ dài ở Bài U8.4. $\alpha$ là siêu tham số cố định.
- d_t :: Chỉ khi episode kết thúc thật thì việc truyền giá trị mới dừng. Đặt lại ngữ cảnh không làm nó dừng.
.whole Cầu nối chỉnh cho các baseline khớp thước với nhau và không động gì tới mục tiêu Monte Carlo của critic. Khi $\lambda=1$, advantage bằng đúng $G_t-v_t$, tức return thật trừ dự báo đã ghi lúc ra quyết định, dù critic đổi bao nhiêu lần ở giữa.
.intuition Không có cầu nối, chênh lệch giữa hai cái thước sẽ bị tính nhầm thành công hay tội của một quyết định. Bài tập ở U12.10 kiểm tra điều này bằng số.
.origin Phương trình (2) của bài báo. Cách dựng lại episode được nói thêm ở Phụ lục I, còn giá trị cụ thể của $\alpha$ nằm ở Bảng 3 và Phụ lục H.
[[/]]

Bạn có thể tự thấy phép triệt tiêu ấy. Đặt $\gamma=\lambda=1$ và xét một bước chưa kết thúc:

$$\hat A_t=r_t+\tilde v_{t+1}-v_t+\hat A_{t+1}+v_{t+1}-\tilde v_{t+1}=r_t-v_t+(\hat A_{t+1}+v_{t+1})$$

Số đo của thước cũ $\tilde v_{t+1}$ xuất hiện hai lần, ngược dấu, và biến mất. Chuyển $v_t$ sang trái thì thấy ngay quy luật: $\hat A_t+v_t=r_t+(\hat A_{t+1}+v_{t+1})$. Mỗi bước chỉ góp thêm phần thưởng của nó. Đi tới cuối episode, $\hat A_t+v_t$ bằng tổng các phần thưởng từ $t$, tức $G_t$, nên $\hat A_t=G_t-v_t$.

:::slow Hai quyết định, hai cái thước
Quyết định 1 không được thưởng, quyết định 2 được $0{,}6$ rồi hết. Lúc ở quyết định 1, critic cũ đoán $v_1=0{,}3$ và đoán cho chỗ kế tiếp $\tilde v_2=0{,}4$. Tới nơi, critic mới lạc quan hơn: $v_2=0{,}6$.

Ta có $\delta_1=0+0{,}4-0{,}3=0{,}1$ và $\hat A_2=0{,}6-0{,}6=0$. Bỏ cầu nối, $\hat A_1=0{,}1+0=0{,}1$. Đáng ra phải là $0{,}6-0{,}3=0{,}3$. Phần thiếu $0{,}2$ đúng bằng khoảng lệch hai thước, $B_1=0{,}6-0{,}4$.
:::

## U12.7 | Chỉ người ra quyết định mới phải học

Mỗi quyết định giờ đã có một điểm công $\hat A_t$. Nhưng một quyết định là cả đoạn văn dài, gồm phần suy luận và lệnh làm việc. MIRA-AC chia theo cách đơn giản: mọi token trong phản hồi quyết định nhận chung một advantage. GRPO cũng chép một điểm cho mọi token như vậy, chỉ khác là GRPO chép cho cả câu trả lời, còn ở đây mỗi quyết định trong episode có điểm riêng.

Phần còn lại của loss lo chuyện an toàn. Dữ liệu được sinh từ phiên bản cũ, nên token nào có xác suất đã thay đổi quá nhiều thì không còn đáng tin để học theo.

[[17 mathdeep]]
% công thức (giữ nguyên): \mathcal{L}_{\text{actor}}=\dfrac{1}{N}\sum_{t=1}^{N}\dfrac{1}{L_t}\sum_{j=1}^{L_t}\Big[-m_{t,j}\,\tau_A\,\hat{A}_t\,\rho_{t,j}+\tau_{KL}\,(\log\rho_{t,j})^2\Big],\quad m_{t,j}=\mathbf{1}\big[1-\epsilon_{\text{low}}\lt\rho_{t,j}\lt1+\epsilon_{\text{high}}\big]
.name Loss actor theo quyết định, che những token lệch quá xa
.read
- \hat{A}_t :: Một advantage duy nhất cho quyết định $t$, dùng chung cho mọi token của phản hồi, cả suy luận lẫn lệnh làm việc hoặc lệnh dừng.
- \rho_{t,j} :: Xác suất của token $j$ theo policy hiện tại, chia cho xác suất theo phiên bản đã sinh ra nó.
- m_{t,j} :: Mask bằng 1 nếu tỉ lệ nằm trong khoảng cho phép. Token ra ngoài khoảng bị loại khỏi phần policy gradient, nhưng vẫn chịu phần phạt.
- \tau_{KL}(\log\rho)^2 :: Phạt bình phương log-tỉ lệ, giữ policy ở gần phiên bản đã sinh dữ liệu, kể cả ở những token bị che.
.whole Công thức gần với DPPO + KL của PRIME-RL và cùng họ với các cơ chế mask ở Chương 5, U2 và U3. Khác biệt là đơn vị: một advantage cho cả phản hồi. Chỉ phản hồi quyết định được huấn luyện. Prompt, quan sát, những gì executor viết, lời gọi công cụ và thí nghiệm đều bị che.
.intuition Qua bốn lần huấn luyện riêng cho từng môi trường (400 episode), phản hồi quyết định chỉ chiếm $25{,}8\%$ số token đầu ra được tính, và chỉ chúng nhận loss actor. Mô hình học chọn việc mà không phải tối ưu trực tiếp phần thực thi dài hơn nhiều.
.origin Phương trình (3) của bài báo. Giá trị thật của $\tau_A$, $\tau_{KL}$ và $\epsilon$ nằm ở Bảng 3 và Phụ lục H. Mã trong bài này dùng giá trị minh họa.
[[/]]

## U12.8 | Không ai phải chờ ai

Lần điều tra này mất mười phút, lần kia mất ba giờ. Nếu bắt cả nhóm episode xong cùng lúc rồi mới cập nhật, phần lớn máy sẽ ngồi chơi.

MIRA-AC thu episode ngay khi chúng hoàn tất và đưa vào hai bộ đệm, một cho actor, một cho critic. Bộ đệm nào đầy thì kích hoạt cập nhật trên mô hình chung. Nếu cả hai cùng sẵn sàng, critic cập nhật trước, actor cập nhật sau, gói trong một giao dịch nguyên tử, rồi tham số mới được phát hành một lần.

Episode đang chạy chỉ nhận tham số mới khi tới ranh giới quyết định kế tiếp. Vì thế một episode có thể đi qua nhiều phiên bản mô hình, và đó chính là lý do ta cần cầu nối ở U12.6.

Cách làm này theo hướng tối ưu bất đồng bộ với một rollout mỗi episode (Hou và cộng sự, 2026), mà bạn sẽ học kỹ ở U13. Bài báo chỉ huấn luyện các bộ điều hợp LoRA (những ma trận nhỏ gắn thêm vào mô hình, bài B4), không huấn luyện toàn bộ tham số.

## U12.9 | Kết quả: đọc cả những chỗ thua

Bài báo huấn luyện policy trên bốn môi trường: BNLearn (khám phá quan hệ nhân quả), Physics Discovery, SRBench (symbolic regression, tức tìm công thức khớp dữ liệu) và HillClimbBench-CPU (nghiên cứu kiến trúc trên CPU). Mọi vai trong MIRA đều dùng Qwen-27B, mỗi rollout tối đa 20 vòng.

Lượng dữ liệu rất khiêm tốn. Mỗi lần huấn luyện riêng cho một môi trường chỉ đi một lượt qua 100 episode cố định. Lần huấn luyện chéo môi trường dùng 300 episode. Đây là vài kết quả theo điểm gold ở Bảng 2:

- **Symbolic regression:** số bài giải được tăng từ 50 với MIRA chưa huấn luyện lên 60 với MIRA-AC học từ phản hồi proxy.
- **Physics Discovery:** tăng từ 8 lên 10 bài.
- **HillClimbBench-CPU:** khi ghép cặp với MIRA chưa huấn luyện, MIRA-AC thắng 58 lần (50 nhiệm vụ, mỗi nhiệm vụ hai rollout khởi tạo độc lập).
- **BNLearn:** ở đây câu chuyện đảo ngược. MIRA chưa huấn luyện giải được 76 bài. MIRA-AC huấn luyện riêng cho BNLearn chỉ giải được 48 bài (proxy) hoặc 56 bài (gold-binary), tức là **kém đi**. Biến thể đơn giản hơn mà bài báo gọi là "Step regression" (hồi quy từng bước) lại đạt 84.

BNLearn còn một chi tiết nữa. Policy huấn luyện chéo môi trường cũng đạt 84, bằng Step regression, dù actor của nó chưa từng được cập nhật trên BNLearn. Trước khi gọi đó là chuyển giao trọn vẹn, hãy nhớ critic của nó đã thấy BNLearn trong lúc huấn luyện trước.

Gộp cả bốn môi trường, nơi nào cũng có ít nhất một biến thể huấn luyện vượt MIRA chưa huấn luyện, nhưng không phải biến thể nào cũng vượt. Lợi thế của critic sinh so với hồi quy một số ở cấp quyết định cũng tùy nơi. Critic đoán chuẩn hơn ở U12.4 vì thế chưa bảo đảm policy tốt hơn; bạn đã thấy một phiên bản nhỏ của chuyện này ở U9, khi advantage bớt dao động mà gradient lại nhiễu hơn.

Bài báo còn nhờ một LLM so 400 cặp quỹ đạo để xem hành vi khác đi ra sao. Nó nghiêng về MIRA-AC ở 203 cặp, về MIRA chưa huấn luyện ở 131 cặp, còn 66 cặp hòa hoặc không rõ. Tính riêng các cặp có kết luận thì MIRA-AC được $203/334\approx60{,}8\%$.

Có hai thay đổi rõ nhất. Tỉ lệ quỹ đạo có phép thử phân biệt các ý tưởng cạnh tranh tăng từ $16{,}8\%$ lên $28{,}0\%$. Tỉ lệ quỹ đạo cứ lặp lại các biến thể nhỏ của một ý tưởng không hiệu quả giảm từ $33{,}5\%$ xuống $18{,}8\%$. Bài báo nhấn mạnh đây là mô tả: nó không cho biết hành vi nào tạo ra khác biệt về kết quả.

## U12.10 | Tự kiểm tra ba mảnh ghép

Cả ba ý chính của bài đều đủ nhỏ để thử bằng NumPy: phép chiếu two-hot, cầu nối phiên bản và loss theo quyết định.

[[25 code]]
.title Ba mảnh của MIRA-AC, kiểm tra từng mảnh bằng số
.prompt Phần 1: cài phép chiếu two-hot lên lưới $0{,}0;\ 0{,}1;\ \dots;\ 1{,}0$, kiểm tra nó giữ nguyên kỳ vọng, và $\mathrm{KL}(y\,\|\,p)$ chỉ khác cross-entropy một hằng số. Phần 2: cài GAE có cầu nối rồi cho critic đổi phiên bản ở mọi quyết định. Với $\lambda=1$, kết quả có đúng bằng $G_t-v_t$ không? Phần 3: cài loss actor có mask theo tỉ lệ, dùng các giá trị minh họa $\epsilon=0{,}2$, $\tau_A=1$, $\tau_{KL}=0{,}001$, và đoán trước token nào bị che.
.explain Phần 1: $G=0{,}23$ được đặt lên hai mức $0{,}2$ (trọng số $0{,}7$) và $0{,}3$ (trọng số $0{,}3$), kỳ vọng vẫn đúng $0{,}23$. Trên 10.000 mục tiêu ngẫu nhiên, sai lệch lớn nhất chỉ cỡ $10^{-16}$, tức sai số làm tròn. $\mathrm{KL}(y\,\|\,p)=1{,}7942$, trùng với cross-entropy trừ entropy của $y$. Phần 2: có cầu nối, $\hat A_t$ khớp $G_t-v_t$ ở cả sáu quyết định dù critic đổi liên tục. Khi chỉ có một phiên bản ($B_t=0$) thì cũng khớp. Phần 3: token thứ ba có tỉ lệ $0{,}80/0{,}50=1{,}6$, vượt $1{,}2$ nên bị che, mask là $[1,1,0,1]$. Nó không còn đẩy policy đi đâu, nhưng phần phạt vẫn kéo nó về gần phiên bản cũ.
[[/]]

## U12.11 | Critic sinh gặp critic scalar trên một LLM thật

Bài báo nói critic sinh dự báo tốt hơn critic scalar. Bạn có thể tự dựng lại phép so ấy ở cỡ nhỏ trên B300.

Để biết được critic nào đúng tới đâu, ta tự chế ra dữ liệu. Mỗi "quan sát nghiên cứu" là một đoạn văn ngắn, ghi số quyết định còn lại, chất lượng proxy tốt nhất và ba lần cải thiện gần nhất. Return còn lại là một hàm đã biết của các số đó cộng thêm nhiễu.

Nhờ vậy ta biết trước hai cột mốc. Dự báo giỏi nhất có thể cũng còn RMSE khoảng $0{,}03$, vì đó là nhiễu. Còn đoán bừa một hằng số thì RMSE khoảng $0{,}107$. Critic sinh trả lời bằng 11 nhãn một token và học từ mục tiêu two-hot. Critic scalar dùng một đầu tuyến tính trên trạng thái ẩn cuối và học bằng MSE.

[[28 gpulab]]
.goal Huấn luyện hai critic từ cùng một LLM nhỏ trên dữ liệu tổng hợp, rồi so RMSE của chúng trên tập kiểm tra với mức tốt nhất có thể và với cách đoán hằng số.
.expect Phần dữ liệu đã được kiểm tra: return $G$ có trung bình khoảng $0{,}18$, độ lệch chuẩn khoảng $0{,}107$, và hồi quy tuyến tính trên đặc trưng đúng đạt RMSE khoảng $0{,}030$. Vậy bài toán học được. Phần LLM thì mới là dự kiến: cả hai critic nên kéo RMSE xuống dưới hẳn $0{,}107$. Bên nào thắng thì không có gì bảo đảm. Bài báo thấy critic sinh cấp quyết định thắng trên dữ liệu thật của họ, còn đây là bài toán đồ chơi. Hãy đổi `--steps` và seed vài lần trước khi kết luận.
.map
- U12.2 · Nhãn một token :: `label_ids` chọn 11 token đơn (chữ số 0 tới 9 và chữ "a"), rồi dùng `assert` kiểm tra mỗi nhãn đúng một token. Nếu bạn thay mô hình và có nhãn bị tách thành nhiều token, lab dừng ngay tại đây thay vì âm thầm chạy sai.
- U12.2 · Chuẩn hóa lại trên nhãn :: `forward` chỉ tính 11 logit nhãn bằng `hidden @ W[ids].T`, không tính cho cả từ điển, rồi `log_softmax` trên 11 nhãn đó. Giá trị là $\sum p_i z_i$.
- U12.3 · Two-hot và KL :: `project` chiếu return lên hai mức kề bên. Loss là `-(Y * logp).sum(-1).mean()`, tức cross-entropy, chỉ khác KL một hằng số.
- U12.5 · Một mô hình, hai vai :: Lab chỉ minh họa vai critic. Trong MIRA-AC, vai actor dùng cùng trọng số ấy. Trọng số giữ ở fp32, tính toán dùng autocast bf16 (Bài S3).
- U12.4 · Critic scalar để đối chiếu :: `kind="scalar"` thêm `nn.Linear(hidden, 1)` trên trạng thái ẩn cuối cùng và dùng MSE, đại diện cho kiểu critic scalar mà bài báo so sánh.
[[/]]

:::warn Trước khi bạn trích dẫn hay áp dụng
**"Critic sinh luôn tốt hơn critic scalar."** Nó dự báo tốt nhất trong các thiết kế được thử. Nhưng xét kết quả của policy, Step regression vẫn thắng MIRA-AC huấn luyện riêng ở BNLearn.

**"Học từ proxy thì gold chắc chắn tăng."** Bài báo chỉ cho thấy điều đó ở những môi trường đã thử. Khi nào nó hỏng, và một proxy lệch có hệ thống gây hại ra sao, vẫn là câu hỏi mở.

**"Kết quả 84 bài ở BNLearn là chuyển giao hoàn toàn."** Critic đã được thấy BNLearn. Muốn khẳng định mạnh như vậy, cần thử trên môi trường vắng mặt ở cả hai giai đoạn, như chính bài báo đề nghị.

**"Các siêu tham số trong lab là của bài báo."** $\alpha$, $\tau$, $\epsilon$ và ngưỡng bộ đệm thật nằm trong phụ lục bài báo. Ở đây chúng chỉ để minh họa.
:::

[[30 summary]]
.items
- Critic sinh dự báo return còn lại một lần cho mỗi quyết định. Nó đọc xác suất của 11 nhãn một token, chuẩn hóa lại rồi lấy trung bình.
- Return thật được chiếu lên hai mức kề bên (giữ nguyên kỳ vọng), và critic học bằng KL, tương đương cross-entropy với nhãn two-hot. Học trước trên các môi trường khác giúp dự báo tốt hơn và thích nghi nhanh hơn.
- Actor và critic là một mô hình, mỗi vai có trạng thái optimizer riêng. Học dự báo cũng định hình phần biểu diễn dùng để ra quyết định.
- GAE theo quyết định dùng $\gamma=1$, $\lambda_T=1-1/(\alpha T)$ và một cầu nối giữa các phiên bản critic. Khi $\lambda=1$, advantage bằng đúng $G_t-v_t$ dù critic đã đổi phiên bản.
- Loss actor gán một advantage cho cả phản hồi quyết định, che token có tỉ lệ ngoài khoảng và phạt bình phương log-tỉ lệ. Chỉ khoảng $25{,}8\%$ token đầu ra nhận loss.
- Kết quả không đồng đều: BNLearn hợp với Step regression hơn. Phân tích hành vi bằng LLM chấm là mô tả, chưa nói được nguyên nhân.
[[/]]

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[32 quiz]]
.qs
Q: Return thật là $G=0{,}23$ nhưng lưới chỉ có các mức $0{,}0;\ 0{,}1;\ \dots;\ 1{,}0$. Phép chiếu two-hot làm gì?
A) Đặt toàn bộ trọng số lên $0{,}2$, mức gần nhất
*B) Đặt $0{,}7$ lên mức $0{,}2$ và $0{,}3$ lên mức $0{,}3$
C) Đặt $0{,}3$ lên mức $0{,}2$ và $0{,}7$ lên mức $0{,}3$
D) Trải đều trọng số lên cả 11 mức
E: $0{,}23$ gần $0{,}2$ hơn nên mức ấy được phần lớn. Kiểm tra lại: $0{,}7\times0{,}2+0{,}3\times0{,}3=0{,}23$, kỳ vọng được giữ nguyên. Phương án ‹C› cho $0{,}27$.

Q: Critic đổi phiên bản ba lần trong một episode. Với $\gamma=\lambda=1$ và có cầu nối, advantage của quyết định $t$ bằng gì?
A) Luôn bằng 0, vì các phiên bản triệt tiêu nhau
*B) $G_t-v_t$, với $v_t$ là dự báo đã ghi lúc ra quyết định
C) $G_t-v_t$ cộng ba khoảng lệch giữa các phiên bản
D) Phần thưởng tức thời $r_t$
E: Cầu nối $B_t$ khử đúng khoảng lệch giữa thước cũ và thước mới ở mỗi chỗ nối, nên số lần đổi phiên bản không ảnh hưởng gì.

Q: Vì sao chỉ khoảng một phần tư số token đầu ra trong MIRA-AC nhận loss actor?
A) Vì phần còn lại bị mask do tỉ lệ ra ngoài khoảng cho phép
*B) Vì chỉ phản hồi quyết định được huấn luyện, phần thực thi bị che
C) Vì mỗi batch chỉ lấy mẫu ngẫu nhiên một phần tư số token
D) Vì phần còn lại đã dùng để huấn luyện critic
E: Bài báo đo được $25{,}8\%$. Những gì executor viết, lời gọi công cụ và thí nghiệm đều thuộc về môi trường, nên không nhận gradient.

Q: Câu nào đúng về kết quả trên BNLearn?
A) MIRA-AC huấn luyện riêng cho BNLearn đạt kết quả cao nhất
*B) MIRA-AC huấn luyện riêng còn kém hơn MIRA chưa huấn luyện
C) Mọi biến thể có huấn luyện đều vượt bản chưa huấn luyện
D) Step regression và MIRA-AC huấn luyện riêng cho kết quả như nhau
E: MIRA chưa huấn luyện giải 76 bài, MIRA-AC huấn luyện riêng chỉ 48 hoặc 56 bài. Step regression và policy huấn luyện chéo môi trường cùng đạt 84. Nếu chỉ đọc phần tóm tắt, bạn dễ bỏ sót chỗ thua này.
[[/]]
