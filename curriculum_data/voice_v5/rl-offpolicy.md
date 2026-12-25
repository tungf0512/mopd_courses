@lesson rl-offpolicy | R22 | Học Từ Dữ Liệu Của Policy Khác: Importance Sampling, V-trace & Retrace
@sig meaning.h3.p.p.anim.h3.p.p.p.h3.p.formula.p.h3.p.formula.p.ul.p.h3.p.formula.p.p.anim.h3.p.p.h3.p.ul.h3.p.code.conceptlab.summary.reflist.quiz
@title
Học từ dữ liệu của policy khác: từ importance sampling tới V-trace
@short
Off-policy, V-trace và Retrace
@lede
Có một công thức đúng tuyệt đối để dùng lại dữ liệu cũ, nhưng áp dụng vào chuỗi 10 bước thì sai số đã lớn gấp hơn chục lần đáp số. Vậy phải nhượng bộ ở đâu để nó dùng được?
@studio
- Một cuộc khảo sát phỏng vấn quá nhiều người trẻ, nên mỗi người già được nhân trọng số thật lớn. Dùng chuyện này để giải thích vì sao vài mẫu có thể gánh cả kết quả trung bình.
- Cho $\pi=(0{,}9;\ 0{,}1)$, $\mu=(0{,}5;\ 0{,}5)$ và mức cắt $\bar\rho=1{,}2$. Tính xem V-trace thật ra đang đánh giá policy nào.
- Bạn vận hành một hệ RL cho LLM mà dữ liệu đến trễ vài phiên bản. Thiết kế bảng theo dõi: đo những gì, và chia nhóm theo tuổi của dữ liệu ra sao?
@body

[[0 meaning]]
.why Sinh dữ liệu rất tốn, nên ta muốn dùng lại những gì policy cũ đã làm. Nhưng dữ liệu ấy phản ánh thói quen của policy cũ. Bài này chỉ cách hiệu chỉnh, cái giá của việc hiệu chỉnh cho thật đúng, và vì sao người ta cố ý cắt bớt.
.learn
- Tính được tích các tỉ số xác suất bùng lên nhanh cỡ nào theo độ dài chuỗi.
- Tách hai mức cắt $\bar\rho$ và $\bar c$ của V-trace: mỗi cái ảnh hưởng tới điều gì.
- Nói đúng mình đang đánh giá policy nào sau khi cắt.
.pre R14 về IS và PDIS trên chuỗi hai bước; PB2 và MC2 về importance sampling và cỡ mẫu hiệu dụng (ESS); R7 về $\lambda$-return.
.next R23 về option; AG7 về dữ liệu cũ trong hệ bất đồng bộ.
[[/]]

## R22.1 | Dùng dữ liệu của hôm qua để dạy policy của hôm nay

Bạn có một kho dữ liệu do policy cũ $\mu$ tạo ra, và muốn biết policy mới $\pi$ tốt cỡ nào. Nếu cứ lấy trung bình phần thưởng trong kho, bạn đo được $\mu$, chưa đo được $\pi$. Lý thuyết có câu trả lời chính xác: nhân mỗi mẫu với tỉ số xác suất giữa hai policy. Có điều, khi chuỗi hành động dài ra, câu trả lời chính xác ấy gần như không dùng được.

Bài này có hai cách đúng nhưng nhiễu, và một cách chịu lệch một chút để ổn định hơn nhiều. Tỉ số xác suất cũng nằm bên dưới PPO và các hệ RL bất đồng bộ như ở [AG7](lesson:ag-async).

[[4 anim]]
% scene=vtrace id=anim-rl-offpolicy-1
.lens Bước giữa truyền lại ít tin hơn khi hành động đó lạ với policy mới. Đổi tỉ số bước giữa giữa $0{,}2$, $0{,}5$ và 1 để xem hai đích phía trước thay đổi.
[[/]]

## R22.2 | Nhân dồn thì nổ

Ở mỗi bước, tỉ số là $\rho=\pi(a\mid s)/\mu(a\mid s)$. Hành động mà policy mới ưa hơn có $\rho>1$, hành động nó ít làm có $\rho<1$. Trọng số của cả một quỹ đạo là tích các tỉ số dọc đường. Nhân $\rho$ với xác suất $\mu$ sinh ra nó thì $\mu$ triệt tiêu, còn lại $\pi$, và $\pi$ cộng lại bằng 1. Vậy kỳ vọng của $\rho$ dưới $\mu$ bằng 1, và ước lượng không lệch. Nghe rất ổn, cho tới khi ta nhìn vào bình phương của nó, tức mức dao động.

Cho $\pi$ chọn hành động 0 với xác suất $0{,}9$, còn $\mu$ chọn đều $0{,}5$. Lần này $\mu\rho^2=\pi^2/\mu$, chỉ triệt tiêu được một nửa. Kỳ vọng của $\rho^2$ ở một bước là

$$\frac{0{,}9^2}{0{,}5}+\frac{0{,}1^2}{0{,}5}=1{,}64$$

Qua $T$ bước độc lập, nó nhân dồn thành $1{,}64^T$. Mười bước được 141. Hai mươi bước được khoảng 19.800. Về mặt hình ảnh, hầu hết quỹ đạo có trọng số gần 0, còn vài quỹ đạo gánh cả tổng.

:::slow Trung bình bằng 1 mà sao vẫn bùng?
Mỗi bước, tỉ số là $1{,}8$ hoặc $0{,}2$, mỗi bên một nửa số lần, nên trung bình là 1. Đi ba bước. Quỹ đạo chọn hành động 0 cả ba lần có trọng số $1{,}8^3\approx5{,}83$, và cứ tám quỹ đạo mới có một cái như vậy. Phần nó góp vào trung bình là $5{,}83/8\approx0{,}73$.

Một phần tám số mẫu gánh gần ba phần tư kết quả. Thêm bước thì phần gánh ấy dồn vào càng ít mẫu hơn.
:::

Trong lab, mỗi quỹ đạo dài mười bước và được 1 điểm mỗi lần chọn hành động 0, nên giá trị đúng của $\pi$ là $10\times0{,}9=9$. Dùng cả tích trọng số trên 8.000 quỹ đạo, độ lệch chuẩn của mỗi mẫu là 124.

## R22.3 | Chỉ nhân những tỉ số đã xảy ra

Cách trên phí ở một chỗ. Phần thưởng nhận ở bước 3 không thể phụ thuộc hành động ở bước 7, vì bước 7 chưa xảy ra. Vậy trọng số của phần thưởng ấy chỉ cần các tỉ số từ đầu tới bước 3. Nhân thêm những tỉ số về sau chỉ mang thêm nhiễu. Đây là PDIS mà bạn đã dùng ở R14 với chuỗi hai bước, và lý lẽ thì giống hệt reward-to-go ở R3: hành động hôm nay không sửa được phần thưởng hôm qua.

[[11 formula]]
% công thức (giữ nguyên): \hat V=\sum_{t}\gamma^t\Big(\prod_{k\le t}\rho_k\Big)r_t
.cap Mỗi phần thưởng $r_t$ mang trọng số riêng, là tích các tỉ số tính tới lúc nhận nó.
[[/]]

Ước lượng vẫn không lệch, và độ lệch chuẩn giảm từ 124 xuống 37. Khá hơn nhiều, nhưng đáp số chỉ là 9, nên 37 vẫn quá lớn. Muốn giảm mạnh nữa, ta phải chấp nhận lệch một chút.

## R22.4 | V-trace: cắt tỉ số một cách có chủ ý

Bài toán thực tế thúc đẩy bước này là [IMPALA](https://arxiv.org/abs/1802.01561): rất nhiều máy sinh dữ liệu cùng lúc, và policy trên các máy ấy luôn trễ vài phiên bản so với máy đang học. V-trace kết hợp hai ý. Thứ nhất, dùng hàm giá trị $V$ để không phải đi tới tận cuối chuỗi. Thứ hai, cắt các tỉ số lớn để chúng không nhân dồn.

[[15 formula]]
% công thức (giữ nguyên): v_t=V(s_t)+\sum_{k\ge t}\gamma^{k-t}\Big(\prod_{i=t}^{k-1}c_i\Big)\,\rho_k\,\big(r_k+\gamma V(s_{k+1})-V(s_k)\big)
.cap Đích $v_t$ là ước lượng cũ cộng các TD error phía sau. Mỗi TD error được nhân với tỉ số đã cắt của bước đó và tích các $c_i$ trên đường quay về.
[[/]]

Ở đây $\rho_k=\min(\bar\rho,\ \pi/\mu)$ và $c_i=\min(\bar c,\ \pi/\mu)$. Khung của công thức là $\lambda$-return ở R7: khi viết thành tổng các TD error, TD error cách $k$ bước mang trọng số $(\gamma\lambda)^k$. V-trace chỉ thay $\lambda$ cố định bằng một $c_i$ riêng cho từng bước, rồi nhân thêm $\rho_k$ vào mỗi TD error.

Hai mức cắt trông giống nhau nhưng làm hai việc khác nhau.

- $\bar c$ quyết định tin tức **đi ngược được xa bao nhiêu**. Nó đổi tốc độ học, không đổi đích đến.
- $\bar\rho$ quyết định **đích đến**. Nó đổi chính policy đang được đánh giá.

Ta tính tay ba bước, không chiết khấu, phần thưởng 1 ở cuối, mọi $V=0{,}5$, cả hai mức cắt bằng 1. Nếu dữ liệu đúng là của policy hiện tại thì mọi tỉ số bằng 1, và cả ba đích đều bằng 1, giống Monte Carlo.

Giờ cho bước giữa có tỉ số $0{,}2$: policy mới rất ít khi làm hành động ấy. Đi từ cuối về. Bước cuối có TD error $1-0{,}5=0{,}5$, nên đích là 1. Ở bước giữa, TD error của chính nó là $0+0{,}5-0{,}5=0$, còn phần tin từ phía sau bị nhân $0{,}2$, nên đích là $0{,}5+0{,}2\times0{,}5=0{,}6$. Bước đầu nhận nguyên phần tin $0{,}1$ ấy, đích cũng là $0{,}6$. V-trace đang nói: "thành công này đi qua một bước mà ta hiếm khi làm, nên ta chỉ tin một phần".

## R22.5 | Cắt thì lệch về đâu?

Chấp nhận một độ lệch thì hơi đáng lo, nhưng ở đây ta biết chính xác lệch về đâu. Khi cắt ở $\bar\rho$, V-trace hội tụ tới giá trị của một policy cụ thể nằm giữa $\mu$ và $\pi$:

[[21 formula]]
% công thức (giữ nguyên): \pi_{\bar\rho}(a\mid s)\propto\min\big(\bar\rho\,\mu(a\mid s),\ \pi(a\mid s)\big)
.cap Lấy số nhỏ hơn giữa $\bar\rho\mu$ và $\pi$ cho từng hành động, rồi chia cho tổng để thành xác suất.
[[/]]

Thử với $\pi=(0{,}9;\ 0{,}1)$ và $\mu=(0{,}5;\ 0{,}5)$. Cắt ở $\bar\rho=1$, ta có $\min(0{,}5;\ 0{,}9)=0{,}5$ và $\min(0{,}5;\ 0{,}1)=0{,}1$. Chia cho tổng $0{,}6$, policy đang được đánh giá là $(0{,}833;\ 0{,}167)$. Cắt ở $1{,}8$, đúng bằng tỉ số lớn nhất, thì không có gì bị cắt và ta được đúng $\pi$. Cắt ở $0{,}5$ thì được $(0{,}714;\ 0{,}286)$, gần $\mu$ hơn.

[Retrace](https://arxiv.org/abs/1606.02647) dùng ý tương tự cho hàm $Q$. Hệ số lan ngược của nó là $\lambda\min(1,\ \pi/\mu)$, và nó giữ được đích đúng là giá trị của $\pi$, vì phép cắt chỉ nằm trên đường lan ngược, không đụng vào TD error.

:::far Cắt hay lọc đều là đổi câu hỏi
Khi máy sinh và máy huấn luyện lệch nhau, người ta hay bỏ những token có tỉ số quá xa 1. [TM2](lesson:tm-selection-bias) tính cho thấy sau khi lọc, ta vẫn được một trung bình đàng hoàng, nhưng là trung bình của một thứ khác. V-trace làm nhẹ tay hơn, chặn tỉ số thay vì vứt mẫu, và kết cục cùng loại: một policy khác đang được chấm. Gặp phép cắt nào trên tỉ số, hãy thử viết ra xem đích mới của nó là gì.
:::

[[24 anim]]
% scene=importance id=anim-rl-offpolicy-2
.lens Kéo hai phân phối ra xa nhau. Khi một mẫu mang trọng số rất lớn, cả ước lượng gần như chỉ dựa vào mẫu đó.
[[/]]

## R22.6 | Bộ ba nguy hiểm

Cho tới giờ ta mới lo chuyện nhiễu và lệch. Còn một nguy cơ nặng hơn: giá trị học được có thể tăng mãi không dừng. Nó xuất hiện khi ba thứ gặp nhau: xấp xỉ hàm (dùng mạng thay cho bảng), bootstrap (học từ chính ước lượng của mình), và học off-policy. Từng thứ, hoặc từng cặp, thì thường ổn. Sutton và Barto gọi bộ ba này là *deadly triad*, ở chương 11.

Mỗi thứ góp một phần vào vòng xoáy. Bootstrap làm sai số nhỏ dần nếu các trạng thái được cập nhật đúng theo tần suất mà policy ghé chúng. Dữ liệu off-policy làm sai tần suất ấy. Và xấp xỉ hàm khiến một lần sửa ở chỗ này kéo giá trị ở chỗ khác đi theo. Ba điều cộng lại, sai số có thể tự nuôi nó lớn lên. [R9](lesson:rl-dqn) có một ví dụ phân kỳ tính được bằng tay. DQN có đủ cả ba mà vẫn chạy được trong thực tế nhờ target network và bộ nhớ replay lớn, nhưng không có định lý nào bảo đảm điều đó.

## R22.7 | Khi policy là một LLM

PPO cũng dùng tỉ số ở từng token và cũng cắt nó, nhưng với mục đích khác: giữ bước cập nhật không đi quá xa, chứ không sửa ước lượng giá trị. Vì thế khi dữ liệu trễ nhiều phiên bản, bạn cần nhìn cả hai chỗ: advantage được tính từ hàm giá trị nào, và phép cắt đang chặn bao nhiêu phần trăm token. Ba thói quen sau giúp bạn không bị bất ngờ:

- Lưu log-xác suất ngay lúc sinh, cho từng token hoặc từng lượt. Tính lại về sau vừa tốn vừa dễ lệch.
- Báo cáo số mẫu hiệu dụng (ESS) và tỉ lệ bị cắt, chia theo tuổi của dữ liệu.
- Khi ESS thấp, hãy giảm độ trễ trước. Làm vậy hiệu quả hơn ngồi tinh chỉnh công thức.

## R22.8 | Một bài tập nhỏ để nhớ lâu

Lấy lại ví dụ ba bước. Lần này đặt cả ba tỉ số bằng $1{,}8$ rồi cắt ở 1. V-trace cho đúng kết quả như khi dữ liệu là của chính policy hiện tại, dù hai policy khác nhau rõ rệt. Phép cắt chỉ chặn phía trên, nên nó không phân biệt được "policy mới thích hành động này hơn" với "hai policy như nhau".

Sau đó đổi tỉ số ở bước giữa thành $0{,}5$ và tính lại: hai đích đầu là $0{,}5+0{,}5\times0{,}5=0{,}75$. Tin tức bị giảm đúng theo mức mà policy mới còn muốn đi qua bước đó.

[[33 code]]
.title R22 · Ba cách hiệu chỉnh trên cùng dữ liệu
.prompt Tính tay $1{,}64^{10}$ và ba đích V-trace khi bước giữa có tỉ số $0{,}2$, rồi mới chạy. Sau đó thêm mức cắt $\bar\rho=1{,}2$ vào vòng lặp cuối và đoán policy hiệu dụng.
.explain Hai ước lượng không lệch dao động quanh 9 nhưng độ lệch chuẩn mỗi mẫu tới 124 và 37, nên trung bình của 8.000 mẫu vẫn chưa thật sát. Phần V-trace in $(0{,}6;\ 0{,}6;\ 1)$, và ba dòng cuối cho biết mỗi mức cắt đang đánh giá policy nào.
[[/]]

[[34 conceptlab]]
% model=importance id=clab-rl-offpolicy
.lens Kéo hai xác suất ra xa nhau. Trung bình sau khi nhân trọng số vẫn đúng, nhưng hãy xem cỡ mẫu hiệu dụng tụt nhanh thế nào.
[[/]]

[[35 summary]]
.items
- Tích các tỉ số cho ước lượng không lệch, nhưng phương sai tăng theo hàm mũ của độ dài chuỗi.
- Trong V-trace, $\bar c$ chỉnh tin tức đi ngược xa bao nhiêu, còn $\bar\rho$ quyết định ta đang đánh giá policy nào.
- Xấp xỉ hàm, bootstrap và dữ liệu off-policy cùng có mặt thì giá trị học được có thể phân kỳ.
[[/]]

[[36 reflist]]
[[/]]

[[37 quiz]]
.qs
Q: Kỳ vọng của $\rho^2$ ở mỗi bước là $1{,}64$. Qua 10 bước độc lập, nó thành bao nhiêu?
A) Khoảng 19.800
B) $1{,}64$
*C) Khoảng 141
D) $16{,}4$
E: Các bước độc lập thì nhân với nhau: $1{,}64^{10}\approx141$. Con số 19.800 ứng với 20 bước.

Q: Phần thưởng nhận ở bước 3 cần nhân với những tỉ số nào?
A) Chỉ tỉ số ở bước 3
B) Tỉ số của mọi bước trong quỹ đạo
C) Tỉ số của các bước sau bước 3
*D) Tỉ số từ bước đầu tới bước 3
E: Muốn tới được bước 3 phải qua các hành động trước đó. Hành động về sau không ảnh hưởng tới phần thưởng đã nhận.

Q: Trong V-trace, mức cắt nào làm thay đổi giá trị mà thuật toán hội tụ tới?
A) $\bar c$
B) Cả $\bar c$ và $\bar\rho$ như nhau
C) $\gamma$, vì nó cũng là một mức cắt
*D) $\bar\rho$
E: $\bar\rho$ đổi policy đang được đánh giá. $\bar c$ chỉ đổi việc tin tức đi ngược xa hay gần, tức nhanh hay chậm.

Q: $\pi=(0{,}9;\ 0{,}1)$, $\mu=(0{,}5;\ 0{,}5)$, cắt ở $\bar\rho=1$. Ta thật ra đang đánh giá policy nào?
*A) $(0{,}833;\ 0{,}167)$
B) $(0{,}714;\ 0{,}286)$
C) $(0{,}9;\ 0{,}1)$
D) $(0{,}5;\ 0{,}5)$
E: Lấy $\min(0{,}5;\ 0{,}9)=0{,}5$ và $\min(0{,}5;\ 0{,}1)=0{,}1$, rồi chia cho tổng $0{,}6$.

Q: Ba thành phần của *deadly triad* là gì?
*A) Xấp xỉ hàm, bootstrap, học off-policy
B) Replay, target network, $\varepsilon$-greedy
C) Actor, critic, reward
D) Cắt tỉ số, entropy, KL
E: Khi cả ba cùng có mặt, một lần sửa ở chỗ này có thể làm sai số ở chỗ khác lớn lên, và giá trị có thể phân kỳ.

Q: Số mẫu hiệu dụng thấp vì dữ liệu đã cũ. Bạn nên thử điều gì đầu tiên?
A) Tăng learning rate
*B) Giảm độ trễ của dữ liệu
C) Nâng mức cắt lên vô hạn
D) Bỏ các log-xác suất đã lưu
E: Hai policy càng gần nhau thì tỉ số càng gần 1. Chữa ở nguồn tốt hơn là chỉnh công thức để chịu đựng dữ liệu cũ.
[[/]]
