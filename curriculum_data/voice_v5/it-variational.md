@lesson it-variational | IT6 | Góc Nhìn Biến Phân: KL, Exponential Tilt, Maximum Entropy & ELBO
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.p.quiz
@title
Cách nhìn biến phân: thay một phép tính khó bằng một cuộc tìm kiếm
@short
Biến phân, exponential tilt và ELBO
@lede
Có những con số ta không tính thẳng được, nhưng luôn tìm được những số nhỏ hơn nó. Đẩy các số nhỏ ấy lên cao dần, tới lúc không lên được nữa, là ta đã chạm vào con số cần tìm. Mẹo này nối RLHF, entropy cực đại và ELBO vào cùng một phép tính.
@studio
- Chỉ dùng phân phối có hai kết quả, hãy giải thích cho một bạn khác ba thứ: exponential tilt, cận biến phân của KL, và ELBO. Cả ba dùng chung một đẳng thức nào?
- Tự tính lại không nhìn bài: $Z=2$, giá trị biến phân $0{,}130812$, rồi ELBO $-0{,}916291$ và khoảng hở $0{,}223144$.
- Bạn đọc một phương pháp tự nhận là "tối đa hóa một cận biến phân". Lập danh sách câu hỏi: đang tối ưu theo biến nào, phân phối gốc là gì, họ mô hình có bị giới hạn không, và kỳ vọng được tính đúng hay ước lượng từ mẫu?
@body

[[0 meaning]]
.why Ba công thức hay gặp trong khóa này trông chẳng liên quan gì tới nhau: nghiệm $q\,e^{r/\beta}$ của RLHF, nguyên lý entropy cực đại, và ELBO của mô hình có biến ẩn. Thật ra chúng cùng đi ra từ một dòng khai triển KL. Nắm được dòng ấy, bạn sẽ bớt phải học thuộc và biết mỗi công thức cần điều kiện gì.
.learn
- Suy cận biến phân của KL và chỉ ra hàm nào làm cận ấy khít.
- Tính hằng số chuẩn hóa $Z$ và phân phối nghiêng theo hàm mũ trên ví dụ nhỏ.
- Phân biệt nghiệm trong không gian mọi phân phối với thứ mà một policy thật đạt được.
- Suy ELBO và giải thích khoảng hở giữa nó với log-evidence.
.pre IT4 về KL không âm và lúc nó bằng $0$, IT3 về cross-entropy, PB1 về prior và posterior. CL2 ở phần sau dùng đúng ý này cho mô hình có biến ẩn.
.next HF3 dùng nghiệm này cho reward và KL; IT7 bàn về ràng buộc với biến liên tục; IT9 về ước lượng từ mẫu hữu hạn.
[[/]]

## IT6.1 | Nghiêng một phân phối theo điểm số

Bạn có một phân phối gốc $q$ trên vài kết quả, và một điểm số $f_i$ cho mỗi kết quả. Bạn muốn ưu ái những kết quả điểm cao, nhưng vẫn tôn trọng $q$. Một cách tự nhiên là nhân mỗi $q_i$ với $e^{f_i}$ rồi chia lại cho tổng bằng $1$:

$$q_f(i)=\frac{q_i\,e^{f_i}}{Z},\qquad Z=\sum_i q_i\,e^{f_i}$$

Phép này gọi là *exponential tilt*, nghiêng theo hàm mũ. Số $Z$ giữ cho tổng bằng $1$. Có lúc nó là hằng số đối với biến bạn đang tối ưu nên bỏ qua được, nhưng khi cần xác suất thật thì không thể bỏ.

Giờ tới dòng khai triển mà cả bài dựa vào. Lấy một phân phối $p$ bất kỳ và đo KL từ $p$ tới $q_f$. Vì $\log q_f=\log q+f-\log Z$, log-tỉ số bên trong là $\log\frac{p}{q_f}=\log\frac pq-f+\log Z$. Lấy trung bình theo $p$, ba số hạng cho:

$$D(p\Vert q_f)=D(p\Vert q)-\mathbb E_p f+\log Z$$

Vế trái là một KL, nên không âm. Chuyển $\mathbb E_pf$ và $\log Z$ sang bên kia, nhớ rằng $Z=\mathbb E_q e^f$, ta được với **mọi** hàm điểm $f$:

$$\mathbb E_p f-\log\mathbb E_q e^f\le D(p\Vert q)$$

Bất đẳng thức này là cách nhìn biến phân của KL (cận Donsker–Varadhan). Mỗi $f$ cho một con số không vượt quá KL. Chọn $f$ càng khéo, số ấy càng lên cao. Khi $p$, $q$ đều dương, lấy $f_i=\log\frac{p_i}{q_i}+c$ thì $q_f$ trùng đúng $p$, vế trái của đẳng thức bằng $0$, và cận khít hoàn toàn. Hằng số $c$ là gì cũng được vì nó tự triệt tiêu.

Nếu $f$ là một mạng nơ-ron chỉ biểu diễn được một số hàm, có thể nó không chạm tới hàm tốt nhất. Khi đó bạn có một số nằm dưới KL, chứ chưa phải KL.

[[4 anim]]
% scene=klfit id=anim-it-variational-1
.lens Chọn reverse KL, chiều mà suy luận biến phân dùng. Khi chỉ được phép là một quả đồi, phân phối xấp xỉ dừng ở đâu?
[[/]]

[[5 conceptlab]]
% model=information id=it-variational-lab-1
.lens Đặt $p(A)=0{,}75$ và $q(A)=0{,}5$. Con số KL bạn thấy chính là cái trần mà mục sau sẽ leo tới.
[[/]]

## IT6.2 | Leo lên cái trần bằng tay

Ta chọn số đủ nhỏ để tính trên giấy: $q=(1/2;\,1/2)$ và đích $p=(3/4;\,1/4)$. KL giữa hai phân phối này đã được tính ở IT3 và IT4: $D(p\Vert q)\approx0{,}130812$ nat. Giả vờ chưa biết số này và đi tìm nó bằng các hàm $f$.

- Chọn $f=(0;\,0)$: cận cho $0$. Đúng, nhưng vô dụng.
- Chọn $f=(2;\,0)$: $\tfrac34\cdot2-\ln\frac{e^2+1}{2}\approx1{,}5-1{,}434=0{,}066$. Đã khá hơn.
- Chọn $f=(\ln3;\,0)$: $Z=\tfrac12\cdot3+\tfrac12\cdot1=2$, phân phối nghiêng là $(3/4;\,1/4)$, đúng bằng $p$. Cận cho $\tfrac34\ln3-\ln2\approx0{,}130812$. Chạm trần.

Vì sao $\ln3$? Đó là chênh lệch giữa hai log-tỉ số, $\ln\frac{0{,}75}{0{,}5}-\ln\frac{0{,}25}{0{,}5}$. Cộng thêm $7$ vào cả hai thành phần của $f$ thì phân phối nghiêng và giá trị cận đều y nguyên.

Ở đây mọi kỳ vọng được tính chính xác. Ngoài đời, người ta thường ước lượng $\log\mathbb E_q e^f$ từ một ít mẫu rồi tối ưu $f$ trên chính các mẫu đó. Khi ấy $f$ có thể học thuộc mẫu, và con số thu được có thể **vượt** cả KL thật. Lời hứa "cận dưới" chỉ có khi các kỳ vọng được tính đúng, không tự truyền sang ước lượng. [IT9](lesson:it-measurement) giải thích vì sao lấy log của một trung bình mẫu gây lệch.

## IT6.3 | Cùng dòng khai triển ấy cho ta nghiệm của RLHF

Vẫn đẳng thức cũ, nhưng đổi vai: lần này giữ $f$ cố định và đi tìm $p$ tốt nhất. Vì $D(p\Vert q_f)\ge0$ và bằng $0$ khi $p=q_f$, ta có

$$\log\mathbb E_q e^f=\sup_p\big\{\mathbb E_p f-D(p\Vert q)\big\}$$

và người thắng là $p=q_f$. Đọc vế phải thành lời: hãy kiếm điểm cao, nhưng mỗi bước rời xa $q$ phải trả phí. Kết quả này tên là *nguyên lý biến phân Gibbs*.

:::slow Thử ba người chơi
Vẫn $q=(1/2;\,1/2)$ và $f=(\ln3;\,0)$. Người thứ nhất ở yên tại $q$: điểm $\tfrac12\ln3\approx0{,}549$, phí $0$, còn $0{,}549$. Người thứ hai dồn hết vào kết quả đầu: điểm $\ln3\approx1{,}0986$, nhưng phí là $\ln2\approx0{,}6931$, còn $0{,}4055$. Người thứ ba chọn $(3/4;\,1/4)$: điểm $0{,}824$, phí $0{,}131$, còn $0{,}693$. Đó là $\ln2=\log Z$, và không phân phối nào khác vượt được.
:::

Nếu $q$ là phân phối đều trên $K$ kết quả thì $D(p\Vert q)=\log K-H(p)$, và bài toán trở thành "điểm cao cộng entropy cao". Với $q$ không đều, phạt KL có thêm một phần phụ thuộc $\log q$, nên thưởng entropy và phạt KL về tham chiếu nói chung là hai chuyện khác nhau.

RLHF viết đúng bài toán ấy với reward $r$ và hệ số $\beta>0$: tối đa $\mathbb E_p r-\beta D(p\Vert q)$. Chia cho $\beta$ rồi áp dụng kết quả trên, nghiệm là $p^*(i)\propto q_i\,e^{r_i/\beta}$. Với $q=(1/2;\,1/2)$ và $r=(\ln3;\,0)$: $\beta=1$ cho $(0{,}75;\,0{,}25)$, còn $\beta=2$ kéo nghiệm về gần $q$ hơn, khoảng $(0{,}63;\,0{,}37)$. Vì $r$ được chia cho $\beta$, nhân đôi mọi reward cũng giống như chia đôi $\beta$. Con số $\beta$ chỉ có nghĩa khi biết thang đo của reward.

Hãy nhớ nghiệm này sống trong không gian **mọi** phân phối. Policy thật là một mạng có giới hạn, tối ưu trong thời gian có hạn, trên reward lấy từ mẫu, nên có thể không tới được đó. [HF3](lesson:hf-objective) đem công thức vào post-training và xử lý các chi tiết này.

Có một điều phép nghiêng không làm được: hồi sinh số $0$. Nếu $q_i=0$ thì nhân với $e^{f_i}$ hữu hạn nào cũng vẫn là $0$. Reward cao tới đâu, $\beta$ nhỏ tới đâu, câu trả lời mà mô hình gốc coi là không thể sẽ vẫn không thể. Muốn mở nó ra, phải thay $q$.

:::far Softmax với temperature cũng là một phép nghiêng
Lấy $q$ đều trên từ điển và $f=z/\tau$, với $z$ là các logit. Phân phối nghiêng khi ấy chính là softmax ở temperature $\tau$. Theo mục này, nó là lời giải của "logit trung bình cao, cộng $\tau$ lần entropy", nên $\tau$ lớn thì trải rộng, $\tau$ nhỏ thì dồn vào logit cao nhất. [SD3](lesson:sd-transforms) chứng minh entropy tăng theo $\tau$. Vậy $\beta$ của RLHF và temperature lúc sinh chữ giữ cùng một vai, chỉ khác phân phối gốc.
:::

## IT6.4 | Entropy cực đại: ngẫu nhiên nhất trong phạm vi cho phép

Mục trước cho sẵn điểm số rồi tìm phân phối. Có khi ta không có điểm số nào, chỉ biết vài điều về dữ liệu. Bạn biết một con xúc xắc có trung bình $4{,}5$ thay vì $3{,}5$, ngoài ra không biết gì khác. Nên đoán phân phối nào? Nguyên lý entropy cực đại khuyên: trong mọi phân phối khớp điều đã biết, chọn cái mơ hồ nhất, vì như vậy bạn không lén thêm điều mình không biết.

Nếu ngoài "tổng bằng $1$" không có ràng buộc nào, đáp án trên tập hữu hạn là phân phối đều. Thêm ràng buộc về trung bình như ví dụ xúc xắc, đáp án (khi các ràng buộc thỏa được và không quá sát biên) là phân phối đều bị nghiêng theo hàm mũ, lại chính là phép nghiêng ở đầu bài. Những phân phối kiểu này tạo thành *họ mũ*.

Phần quyết định nằm ở ràng buộc. Đổi ràng buộc là đổi đáp án, nên "entropy cực đại" không có nghĩa là mô hình lúc nào cũng nên ngẫu nhiên. Với biến liên tục phải cẩn thận hơn: trên cả trục số, chỉ đòi tổng bằng $1$ thì entropy tăng mãi không có trần. Cố định trung bình và phương sai thì mới có đáp án, và đó là phân phối Gauss. Cận $\log K$ của trường hợp rời rạc không dùng được ở đây; [IT7](lesson:it-continuous) nói rõ entropy liên tục phụ thuộc đơn vị đo ra sao.

[[16 anim]]
% scene=jensen id=anim-it-variational-2
[[/]]

## IT6.5 | ELBO: cùng một mẹo cho biến ẩn

Giờ tới công thức thứ ba. Ta có một mô hình sinh dữ liệu $x$ qua một biến ẩn $z$ không quan sát được, chẳng hạn $z$ là chủ đề của một bài báo, $x$ là các từ trong bài. Để huấn luyện, ta cần $\log p_\theta(x)$, gọi là *log-evidence*. Tính nó phải cộng qua mọi $z$ có thể, và thường là quá nhiều.

Mẹo cũ dùng lại được: tìm một con số nhỏ hơn rồi đẩy lên. Chọn một phân phối $v(z)$ mà ta tính được, coi như lời đoán về $z$ khi đã thấy $x$. Quy tắc nhân cho $\log p_\theta(x)=\log p_\theta(x,z)-\log p_\theta(z\mid x)$ với mọi $z$. Lấy trung bình theo $v$, rồi trừ và cộng $\log v(z)$ để mỗi nửa thành một đại lượng có nghĩa. Khi các kỳ vọng hữu hạn và $v$ không đặt xác suất vào nơi posterior bằng $0$:

$$\log p_\theta(x)=\underbrace{\mathbb E_v\big[\log p_\theta(x,z)-\log v(z)\big]}_{\text{ELBO}}+D\big(v(z)\,\Vert\,p_\theta(z\mid x)\big)$$

KL không âm, nên ELBO luôn nằm dưới log-evidence. Khoảng hở đúng bằng KL từ lời đoán $v$ tới posterior thật $p_\theta(z\mid x)$. Đoán trúng posterior thì hở bằng $0$.

Vì $v$, phân phối đang được tối ưu, đứng trước nên người ta gọi đây là reverse KL. Tên giống với reverse KL trong distillation, nhưng ở đó KL nằm giữa các **câu trả lời** của student và teacher, còn ở đây giữa hai phân phối của **biến ẩn**. Nếu $v$ bị giới hạn trong một họ đơn giản, nó có thể bỏ sót vài đỉnh của posterior. Điều đó hay xảy ra, chứ không phải lúc nào cũng vậy, và leo ELBO cũng có thể dừng ở một đỉnh cục bộ. [CL2](lesson:cl-em) và [W1](lesson:wm-intro) cho bạn hai nơi dùng biến ẩn trong khóa này.

## IT6.6 | Hai KL trong hai cách viết, đừng tráo cho nhau

Mở một bài báo khác, bạn có thể thấy ELBO được viết trông chẳng giống trên. Vì $p_\theta(x,z)=p_\theta(z)\,p_\theta(x\mid z)$, tách log ra ta được cách viết thứ hai:

$$\text{ELBO}=\mathbb E_v\log p_\theta(x\mid z)-D\big(v(z)\,\Vert\,p_\theta(z)\big)$$

Đọc là: hãy chọn $z$ giải thích tốt dữ liệu, nhưng đừng rời xa prior. KL ở đây đi tới **prior** và là một phần của ELBO. KL ở mục trước đi tới **posterior** và là khoảng hở nằm ngoài ELBO. Tráo hai cái cho nhau là mất luôn số hạng likelihood.

Viết như thế này, ta thấy ELBO chính là cận ở IT6.1. Lấy $q$ là prior và điểm số $f(z)=\log p_\theta(x\mid z)$. Khi đó $Z=\sum_zp_\theta(z)\,p_\theta(x\mid z)=p_\theta(x)$, phân phối nghiêng $q_f$ là posterior, và $\mathbb E_vf-D(v\Vert q)\le\log Z$ đọc thành "ELBO không vượt quá log-evidence". Vậy công thức Bayes cũng là một phép nghiêng: nghiêng prior theo log-likelihood. Policy tối ưu của RLHF và posterior có cùng dạng, một bên lấy reward chia $\beta$ làm điểm, một bên lấy log-likelihood.

Cách viết theo khoảng hở còn giải thích vì sao thuật toán EM không bao giờ đi lùi. Bước E: đặt $v$ bằng đúng posterior ở $\theta_{\text{old}}$, khoảng hở về $0$. Bước M: tìm $\theta_{\text{new}}$ làm ELBO không giảm, giữ nguyên $v$. Khi đó

$$\log p_{\text{new}}(x)\ge\text{ELBO}(v,\theta_{\text{new}})\ge\text{ELBO}(v,\theta_{\text{old}})=\log p_{\text{old}}(x)$$

Mỗi dấu trong dòng ấy dựa vào một điều kiện: posterior chính xác, kỳ vọng chính xác, cùng dữ liệu, và bước M thật sự không làm ELBO giảm. Thay posterior bằng xấp xỉ hoặc ước lượng từ ít mẫu thì lời bảo đảm không còn. Và "không đi lùi" cũng chưa phải là tới được đỉnh cao nhất.

## IT6.7 | Đi hết một ví dụ: prior, evidence, posterior

Các khái niệm trên dễ lẫn khi chỉ nhìn ký hiệu, nên ta thay số một lượt. Biến ẩn $z$ có hai giá trị với prior $(1/2;\,1/2)$. Dữ liệu $x$ có likelihood $p(x\mid0)=0{,}8$ và $p(x\mid1)=0{,}2$.

Nhân prior với likelihood được $0{,}4$ và $0{,}1$. Tổng của chúng là evidence, $0{,}5$, nên log-evidence bằng $\ln0{,}5\approx-0{,}693147$. Chia mỗi số cho evidence, posterior là $(0{,}8;\,0{,}2)$.

Đoán lười trước: lấy $v$ bằng luôn prior. KL tới prior bằng $0$, nên ELBO $=0{,}5\ln0{,}8+0{,}5\ln0{,}2\approx-0{,}916291$. Khoảng hở là $-0{,}693147-(-0{,}916291)=0{,}223144$, đúng bằng KL từ $v$ tới posterior. Giờ đoán khéo, $v$ bằng posterior: ELBO lên đúng $-0{,}693147$ và khoảng hở biến mất.

Lab bên dưới tính lại cả hai ví dụ của bài. Trước khi dùng từ "biến phân" để giải thích một loss, bạn hãy tự hỏi: ta đang tối ưu theo $f$, theo $p$, hay theo $v$? Ba công thức chỉ khác nhau ở câu trả lời. Và nhớ rằng evidence cao cho biết mô hình khớp dữ liệu tốt; việc nó có làm tốt tác vụ của bạn không thì phải đo riêng.

[[26 code]]
.title IT6 · Phân phối nghiêng và khoảng hở của ELBO
.prompt Phần một: với $q=(0{,}5;\,0{,}5)$ và $f=(\ln3;\,0)$, tính $Z$, phân phối nghiêng, giá trị cận và so với KL. Phần hai: với prior đều và likelihood $(0{,}8;\,0{,}2)$, tính ELBO khi $v$ là prior rồi khi $v$ là posterior. Trước khi chạy, cho biết hai lần ấy tổng ELBO cộng khoảng hở có khác nhau không.
.explain Ở phần một, giá trị cận và KL trùng nhau tại khoảng $0{,}1308$ vì $f$ là hàm tốt nhất. Ở phần hai, ELBO cộng khoảng hở luôn bằng log-evidence, khoảng $-0{,}6931$, dù $v$ là gì. Thử đổi $f$ thành $(1;\,0)$ để xem cận tụt xuống dưới KL.
[[/]]

[[27 summary]]
.items
- Mỗi hàm $f$ cho một số không vượt quá KL, và hàm tốt nhất là $\log(p/q)$ cộng một hằng số. Họ hàm bị giới hạn thường chỉ cho một cận chưa khít.
- Nghiệm $q\,e^{r/\beta}$ là lời giải khi được chọn tự do trong mọi phân phối, với $q$ và reward cố định. Nó không tạo xác suất ở nơi $q$ bằng $0$.
- Khoảng hở của ELBO là KL từ $v$ tới posterior. Đừng lẫn với KL tới prior nằm trong ELBO, hay KL giữa student và teacher.
[[/]]

[[28 reflist]]
[[/]]

## IT6.8 | Mỏ neo đứng yên hay đi theo thuyền?

Còn một chi tiết nhỏ mà gây khác biệt lớn khi huấn luyện nhiều vòng: phân phối $q$ trong công thức có thay đổi không? Lấy $q=(1/2;\,1/2)$, reward $(\ln3;\,0)$, $\beta=1$. Vòng một cho $p^*=(3/4;\,1/4)$, tức tỉ lệ $3:1$.

Vòng hai có hai cách làm. Nếu vẫn dùng $q$ ban đầu, bài toán y hệt nên đáp án vẫn là $(3/4;\,1/4)$: mỏ neo giữ thuyền tại chỗ. Nếu lấy $p^*$ vừa tìm được làm $q$ mới, tỉ lệ lại được nhân thêm $3$, thành $9:1$, tức $(9/10;\,1/10)$. Cứ thế, dù $\beta$ không đổi, policy trôi mãi về phía reward cao.

Hai quy trình có cùng công thức cho một bước, chỉ khác checkpoint nào làm mỏ neo. Vì vậy khi ai đó nói "$\beta$ lớn nên mô hình không đi xa", hãy hỏi $q$ là mô hình gốc hay là mô hình của vòng trước. Ví dụ này tính trên phân phối tự do; một mạng thật có thể chưa đi hết mỗi bước. [KL2](lesson:kl-trust-geometry) nối kiểu cập nhật nhân này với hình học của vùng tin cậy.

[[32 quiz]]
.qs
Q: Phân phối gốc $(0{,}5;\,0{,}5)$ và điểm số $f=(\ln3;\,0)$. $Z$ và phân phối nghiêng là gì?
A) $1$ và $(0{,}5;\,0{,}5)$
*B) $2$ và $(0{,}75;\,0{,}25)$
C) $3$ và $(1;\,0)$
D) $4$ và $(0{,}75;\,0{,}25)$
E: Trước khi chuẩn hóa ta có $0{,}5\cdot3=1{,}5$ và $0{,}5\cdot1=0{,}5$. Tổng là $2$, chia ra được $(0{,}75;\,0{,}25)$.

Q: Khi mọi xác suất dương, hàm $f$ nào làm cận Donsker–Varadhan khít với KL?
A) $p-q$
B) $\log p+\log q$
*C) $\log(p/q)$ cộng một hằng số
D) Một hằng số bất kỳ
E: Với hàm ấy, nghiêng $q$ theo $f$ cho đúng $p$, nên phần thừa $D(p\Vert q_f)$ bằng $0$. Một hằng số bất kỳ chỉ cho cận bằng $0$.

Q: Prior $(0{,}5;\,0{,}5)$, likelihood $(0{,}8;\,0{,}2)$. Evidence và posterior là gì?
A) $0{,}4$ và $(0{,}5;\,0{,}5)$
B) $0{,}8$ và $(0{,}8;\,0{,}2)$
C) $0{,}5$ và $(0{,}5;\,0{,}5)$
*D) $0{,}5$ và $(0{,}8;\,0{,}2)$
E: Prior nhân likelihood cho $0{,}4$ và $0{,}1$. Tổng $0{,}5$ là evidence; chia cho nó được posterior.

Q: Khoảng hở giữa log-evidence và ELBO là gì?
*A) KL từ $v$ tới posterior
B) KL từ posterior tới prior
C) Entropy của prior
D) Chênh lệch accuracy giữa hai mô hình
E: Log-evidence bằng ELBO cộng $D(v\Vert\text{posterior})$. Họ phân phối của $v$ càng gần được posterior thì cận càng khít.
[[/]]
