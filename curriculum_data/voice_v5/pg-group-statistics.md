@lesson pg-group-statistics | PG3 | Nền toán Group-Relative Advantages: Optimal Baseline, RLOO, Random Std & Zero Groups
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.formula.p.h3.p.p.p.h3.p.p.h3.p.code.summary.reflist.h3.p.reflist.p.h3.p.p.h3.p.p.quiz
@title
GRPO nhìn từ xác suất: trừ trung bình và chia độ lệch chuẩn làm gì với gradient?
@short
GRPO: baseline và độ lệch chuẩn
@lede
GRPO không cần critic. Nó cho mô hình trả lời một câu hỏi nhiều lần, rồi so các câu với nhau. Hai phép tính quen thuộc, trừ trung bình và chia độ lệch chuẩn, hóa ra làm hai việc rất khác nhau với gradient.
@studio
- Giải thích cho một người bạn ba chuyện hay bị gộp: baseline giữ nguyên kỳ vọng, baseline làm giảm nhiễu, và critic dùng để ước lượng phần tương lai.
- Tự suy baseline tối ưu $b^*$, rồi liệt kê chín cặp hành động để so gradient thô, gradient trừ trung bình, gradient leave-one-out và gradient chuẩn hóa.
- Viết quy ước cho một nhóm GRPO: các câu được sinh có độc lập không, reward gồm những phần nào, chia độ lệch chuẩn kiểu gì, xử lý nhóm một câu và nhóm bị lọc ra sao, tốn bao nhiêu.
@body

[[0 meaning]]
.why Công thức advantage của GRPO chỉ dài một dòng, nên dễ tưởng nó chỉ là REINFORCE đã đổi thang đo. Bài này tính tay trên những nhóm rất nhỏ để bạn thấy phép trừ trung bình giữ được hướng gradient, còn phép chia độ lệch chuẩn thì không.
.learn
- Suy baseline làm tổng phương sai nhỏ nhất, và thấy nó có thể khác giá trị $V^\pi$.
- Giải thích hệ số $(G-1)/G$ khi mỗi câu có mặt trong trung bình của chính nó, và cách leave-one-out bù lại.
- Liệt kê nhóm $G=2$ để thấy chuẩn hóa làm gradient đổi hướng.
- Xử lý nhóm toàn điểm bằng nhau, nhóm một câu, các kiểu tính độ lệch chuẩn, và chi phí để có được một nhóm có câu đúng lẫn câu sai.
.pre F3 về score và baseline; MC1 về control variate; R3 và R4 về policy gradient và PPO; PG2 về chuyện đổi baseline làm đổi gradient đã cắt.
.next PG5 về trọng số theo độ dài và theo prompt; bài 2 ghép phần này vào GRPO; VR4 so nó với RLOO; U1 về Dr. GRPO; VR5 về lọc prompt.
[[/]]

## PG3.1 | Đúng về trung bình, còn nhiễu thì sao?

Để biết một câu trả lời tốt hay dở, PPO hỏi critic, còn GRPO hỏi những câu trả lời khác cho cùng câu hỏi đó. [VR4](lesson:vr-estimators) sẽ cho thấy RLOO và phép trừ trung bình nhóm liên hệ với nhau ra sao, [U1](lesson:u-drgrpo) sẽ nói về ảnh hưởng của độ lệch chuẩn và độ dài.

Hôm nay ta đi thêm ba bước: đo xem baseline làm giảm nhiễu tới đâu, liệt kê hết một nhóm nhỏ để thấy hướng gradient bị bẻ, và hỏi xem một nhóm cho gradient bằng 0 có phải là nhóm vô dụng không.

Giữ cố định một prompt $x$. Mô hình sinh câu $y$ từ $\pi_\theta$ và nhận reward $R(y)$. Gọi $s(y)=\nabla_\theta\log\pi_\theta(y\mid x)$ là hướng làm câu $y$ dễ xảy ra hơn. Vì tổng xác suất luôn bằng 1, trung bình của $s$ bằng 0. Do đó trừ một hằng số $b$ khỏi reward không làm đổi gradient kỳ vọng: $\mathbb E[(R-b)s]=\mathbb E[Rs]$.

Đây là lập luận ở [F3](lesson:g1-grad), và điều kiện của nó là $b$ không phụ thuộc câu $y$ đang xét. Đẳng thức chỉ nói về trung bình. Nó chưa hứa rằng nhiễu sẽ giảm, và một baseline được tính từ chính batch đó có thể đã "nhìn thấy" $y$.

[[4 anim]]
% scene=groupadv id=anim-pg-group-statistics-1
.lens Chọn số câu đúng trong nhóm tám câu. Câu đúng càng hiếm thì được đẩy càng mạnh, còn nhóm toàn đúng hoặc toàn sai thì không câu nào bị đẩy.
[[/]]

[[5 conceptlab]]
% model=group id=pg-group-statistics-lab-1
.lens Ba câu đầu được 1 điểm, bạn chỉnh reward của câu thứ tư. Kéo nó tiến gần 1 và để ý hệ số của nó: chênh lệch nhỏ dần mà hệ số vẫn đứng yên, cho tới khi bằng hẳn 1 thì sụp về 0.
[[/]]

## PG3.2 | Baseline nào ít nhiễu nhất?

Mọi baseline hợp lệ đều cho cùng trung bình, vậy ta chọn cái ít dao động nhất. Phương sai bằng trung bình của bình phương trừ bình phương của trung bình. Vì trung bình không đổi, làm nhỏ tổng phương sai của gradient cũng là làm nhỏ $\mathbb E[(R-b)^2\|s\|^2]$. Đây là một hàm bậc hai theo $b$. Lấy đạo hàm và cho bằng 0: $-2\,\mathbb E[(R-b)\|s\|^2]=0$. Tách ra được $\mathbb E[R\|s\|^2]=b\,\mathbb E[\|s\|^2]$, rồi chia hai vế. Kết quả là một trung bình của reward, trong đó câu nào có $\|s\|$ lớn thì có tiếng nói lớn hơn:

[[8 formula]]
% công thức (giữ nguyên): b^*=\frac{\mathbb E[R\|s\|^2]}{\mathbb E[\|s\|^2]}
.cap Baseline ít nhiễu nhất là trung bình của reward, có trọng số là bình phương độ lớn của hướng đẩy.
[[/]]

F3 đã nêu công thức này, còn ở MC1 nó mang tên hệ số tốt nhất của control variate, với $s$ là đại lượng đã biết trung bình.

Thử lại với đồng xu ở F3.9: đúng hoặc sai, reward 1 hoặc 0, xác suất đúng $p=0{,}2$, một logit. Khi đúng, $s=1-p=0{,}8$; khi sai, $s=-p=-0{,}2$. Gradient kỳ vọng là $p(1-p)=0{,}16$. Công thức trên cho $b^*=1-p=0{,}8$, trong khi giá trị trung bình $V^\pi$ chỉ là $0{,}2$.

Dùng $b^*$: câu đúng cho $(1-0{,}8)\times0{,}8=0{,}16$, câu sai cho $(0-0{,}8)\times(-0{,}2)=0{,}16$. Hai trường hợp giống hệt nhau, phương sai bằng 0. Dùng $V^\pi$: hai số là $0{,}64$ và $0{,}04$, trung bình vẫn $0{,}16$ nhưng phương sai là $0{,}0576$.

Con số bằng 0 kia là nhờ bài toán quá đơn giản, và $b^*$ còn phụ thuộc cách ta chọn tọa độ cho tham số. Ta cũng chưa thể bỏ $V^\pi$ để dùng $b^*$ ở mọi nơi, vì muốn tính $b^*$ ta phải biết trước xác suất và reward, thứ mà ngoài đời ta đang đi tìm. Critic cũng làm nhiều việc hơn là trừ một con số: nó đoán phần thưởng của đoạn chưa sinh, tận dụng thông tin trong đoạn đã viết, và giúp chia công cho từng bước. [R10](lesson:rl-actor-critic) và [HF4](lesson:hf-ppo) là chỗ để ôn lại những việc đó.

:::far Baseline tốt nhất là một phép chiếu
Tìm $b$ sao cho $\mathbb E[(R-b)^2\|s\|^2]$ nhỏ nhất chính là least squares ở [LA2](lesson:la-projection): dự đoán reward bằng một hằng số, trong đó mẫu nào có $\|s\|$ lớn thì sai số bị tính nặng hơn. Điều kiện đạo hàm bằng 0 nói rằng phần dư $R-b$ vuông góc với hằng số, theo cách đo có trọng số ấy. Critic thay hằng số bằng một hàm của phần đã viết. Nếu dạy critic bằng least squares không trọng số, nó sẽ tiến về $V^\pi$ hay về baseline ít nhiễu nhất?
:::

## PG3.3 | Câu trả lời tự chấm mình trong trung bình nhóm

Baseline tự nhiên nhất của một nhóm là trung bình $\bar R$ của $G$ câu. Có một điểm lấn cấn: trung bình ấy chứa luôn cả $R_i$, nên nó phụ thuộc vào câu $i$.

Tính xem hậu quả ra sao khi các câu được sinh độc lập từ cùng policy. Trong $\mathbb E[\bar R\,s_i]$, những số hạng $R_j s_i$ với $j\ne i$ có trung bình bằng 0 nhờ độc lập và $\mathbb E[s_i]=0$. Chỉ còn số hạng của chính nó, nên $\mathbb E[(R_i-\bar R)s_i]=(1-1/G)\,\mathbb E[R_is_i]$. Hướng vẫn đúng, độ lớn hụt đi một phần $1/G$.

Muốn sửa, ta so câu $i$ với trung bình của $G-1$ câu còn lại, gọi là *leave-one-out*. Tổng của các câu còn lại là $G\bar R-R_i$; thay vào rồi quy đồng, bạn sẽ thấy hai cách chỉ khác nhau một hệ số:

[[13 formula]]
% công thức (giữ nguyên): A_i^{\mathrm{LOO}}=R_i-\frac{\sum_{j\ne i}R_j}{G-1}=\frac{G}{G-1}(R_i-\bar R)
.cap So với các bạn cùng nhóm, hay so với trung bình cả nhóm rồi nhân $G/(G-1)$: kết quả như nhau.
[[/]]

Với $G$ cố định, hệ số ấy chẳng khác gì đổi learning rate một chút. Tuy vậy hai lần huấn luyện vẫn có thể ra hai mô hình khác nhau, vì trạng thái của Adam, phép cắt và KL không co giãn theo cùng tỉ lệ.

Nếu mỗi prompt có $G$ riêng thì hệ số cũng khác nhau giữa các prompt, và lúc này nó đã thành một cách đặt trọng số.

Quan trọng nhất là giả định độc lập. Beam search, chọn câu thắng rồi mới lập nhóm, hay các câu dùng chung nguồn ngẫu nhiên đều phá phép suy ở trên. PG3.8 có một ví dụ hỏng hoàn toàn.

## PG3.4 | Chia độ lệch chuẩn bẻ hướng gradient

Trừ trung bình giữ được hướng. GRPO còn một bước nữa: chia cho độ lệch chuẩn của nhóm. Nghe như thêm một lần đổi thang đo. Ta thử nhóm hai câu, dùng độ lệch chuẩn chia cho $n$. Khi đó độ lệch chuẩn bằng $|R_1-R_2|/2$, và câu hơn luôn nhận đúng $+1$, câu kém luôn nhận đúng $-1$.

Hơn nhau 1 điểm hay 100 điểm cũng vậy. Phép chia đã biến "hơn bao nhiêu" thành "hơn hay kém". Hai câu bằng điểm thì ta quy ước cả hai nhận 0.

Giờ xem chuyện gì xảy ra với gradient. Policy chọn đều ba hành động có reward $[0;1;10]$, trung bình $11/3$. Gradient thô theo ba logit là $\tfrac13(R_j-\tfrac{11}{3})$, tức $[-11/9;\,-8/9;\,19/9]$. Hành động giữa được 1 điểm, kém xa trung bình, nên bị đẩy xuống.

Còn với nhóm hai câu đã chuẩn hóa, có chín cặp có thứ tự, mỗi cặp xác suất $1/9$. Hành động giữa thắng hành động 0 điểm trong hai cặp, thua hành động 10 điểm trong hai cặp, bù nhau vừa hết. Kết quả là $[-2/9;\,0;\,2/9]$. Hành động giữa từ bị đẩy xuống thành đứng yên. Không có learning rate nào biến vector thứ nhất thành vector thứ hai. Phép chia đã đổi trọng số của từng phép so sánh.

:::slow Con số $-2/9$ ở đâu ra?
Nhìn hành động 0 điểm. Nó gặp hành động khác trong bốn cặp có thứ tự, và cặp nào nó cũng thua, nhận $-1$. Mỗi cặp có xác suất $1/9$, và gradient của nhóm chia đều cho hai câu nên mỗi lần thua góp $\tfrac19\times\tfrac12\times(-1)$. Bốn lần là $-4/18=-2/9$. Phần $-p$ trong score không để lại gì, vì $+1$ và $-1$ trong mỗi cặp cộng lại bằng 0.
:::

Nhân bù như leave-one-out ở mục trước không cứu được ta ở đây, vì mẫu số cũng là một số ngẫu nhiên, đổi theo từng nhóm.

Chi tiết cài đặt cũng đáng để ý. Độ lệch chuẩn chia cho $G-1$ làm advantage nhỏ đi một hệ số $\sqrt{(G-1)/G}$ so với kiểu chia cho $G$. Cộng $\epsilon$ vào độ lệch chuẩn, cộng vào phương sai trước khi lấy căn, hay lấy $\max(\text{std},\epsilon)$ là ba công thức khác nhau. Khi không có $\epsilon$, nhân reward với $a>0$ rồi cộng $b$ không làm advantage đổi; có $\epsilon$ thì tính chất ấy hỏng dần khi độ lệch chuẩn gần 0. Trước khi so số với một bản cài đặt khác, hãy hỏi họ dùng kiểu nào.

## PG3.5 | Cả nhóm cùng điểm thì học được gì?

Phép chia còn có một chỗ kẹt. Bốn câu đều đúng, hoặc bốn câu đều sai, thì mỗi câu trừ trung bình đều bằng 0, độ lệch chuẩn cũng bằng 0, và công thức nguyên văn yêu cầu tính $0/0$. Mã phải có một nhánh riêng cho trường hợp này; nếu không, NaN sẽ lan khắp mô hình. Xử lý đúng thì phần gradient từ reward bằng 0, còn KL tham chiếu, thưởng entropy hay loss phụ vẫn tiếp tục đẩy.

Nhóm một câu còn ngặt hơn: không có ai để so. Bạn có thể dùng một baseline khác, giữ reward thô, hoặc bỏ tín hiệu, và phải nói rõ đã chọn cách nào, vì cái tên GRPO không quyết định giúp bạn.

Bao lâu ta mới có một nhóm hữu ích? Gọi $s$ là xác suất đúng của mỗi câu (đừng nhầm với hướng đẩy $s(y)$ ở trên). Cả nhóm cùng đúng có xác suất $s^G$, cùng sai có xác suất $(1-s)^G$, y như khi tính pass@$N$ ở HF5. Vậy nhóm có cả câu đúng lẫn câu sai với xác suất $1-s^G-(1-s)^G$. Với $s=1/2$ và $G=4$, đó là $1-1/16-1/16=7/8$. Với những prompt gần như luôn đúng hoặc luôn sai, con số này rất nhỏ. Tăng $G$ giúp được, nhưng phải trả thêm chi phí sinh và chấm.

Đừng vội vứt các nhóm đồng điểm: chúng cho bạn biết prompt nào quá dễ, prompt nào quá khó. Bỏ chúng khỏi huấn luyện cũng làm lệch phân phối đề bài. [VR5](lesson:vr-systems) bàn kỹ về cách chọn prompt động và tính chi phí.

## PG3.6 | Trước khi nói GRPO rẻ hơn PPO

"Bỏ critic nên rẻ hơn." Có thể, nhưng bạn đang trả bằng việc sinh nhiều câu cho mỗi prompt. Muốn so công bằng, hãy ghi rõ cách lập nhóm, các câu có độc lập không, reward gồm những phần nào, $G$ bằng bao nhiêu, cách tính trung bình và độ lệch chuẩn, mask, chỗ đặt KL, rồi so hai phương pháp dưới cùng ngân sách và cùng cách đánh giá.

Bài tập: trong ví dụ ba hành động, đổi reward của hành động giữa từ 1 thành 9. Tính lại gradient thô và gradient chuẩn hóa. Thứ hạng ba hành động không đổi; vậy vector nào đổi, vector nào giữ nguyên, và điều đó cho bạn biết GRPO nhóm hai câu nhìn thấy gì trong reward?

[[24 code]]
.title PG3 · Liệt kê nhóm nhỏ và so các gradient
.prompt Tự liệt kê chín cặp hành động trước khi chạy và cộng ra vector chuẩn hóa. Rồi đoán: với kiểu độ lệch chuẩn chia cho $G-1$, vector ấy sẽ đổi hướng hay chỉ đổi độ dài?
.explain Gradient trừ trung bình bằng đúng một nửa gradient thô (vì $G=2$), leave-one-out trả lại gradient thô, còn hai kiểu chuẩn hóa cùng cho hành động giữa bằng 0 và chỉ khác nhau độ dài. Phần Bernoulli cho phương sai $0{,}0576$ với baseline $0{,}2$ và gần 0 với baseline $0{,}8$. Mọi kết quả là tổng đầy đủ trên các nhóm sinh độc lập, không phải lấy mẫu hay huấn luyện.
[[/]]

[[25 summary]]
.items
- Baseline không phụ thuộc câu đang xét giữ nguyên gradient kỳ vọng. Baseline ít nhiễu nhất $b^*$ là chuyện khác, và critic còn có những việc riêng của nó.
- Trừ trung bình nhóm chỉ làm gradient ngắn lại theo $(G-1)/G$, khi các câu độc lập. Chia độ lệch chuẩn thì đổi cả hướng.
- Nhóm đồng điểm cần một nhánh xử lý $0/0$. Phần gradient từ reward bằng 0, nhưng KL và các loss phụ vẫn tác động.
[[/]]

[[26 reflist]]
[[/]]

## PG3.7 | Học cùng video của Nathan Lambert

Bạn đã tính tay xong phần lý thuyết. Bài giảng này cho bạn thấy các advantage ấy xuất hiện trong mã và trong thực hành như thế nào.

[[29 reflist]]
[[/]]

**Khi xem, hãy để ý** chỗ nào người ta trừ trung bình, chỗ nào chia độ lệch chuẩn, và đối chiếu với các kết quả bạn vừa suy. Rồi tự trả lời: bỏ critic thì tiết kiệm được chi phí nào, mất nguồn thông tin nào, và phải trả thêm ở đâu?

## PG3.8 | Khi các câu trong nhóm bắt chước nhau

Từ PG3.3 tới giờ, mọi phép suy đều dựa vào chữ "độc lập". Ta thử bỏ nó đi. Lấy nhóm hai câu, mỗi câu đúng với xác suất $p$, reward chính là đúng hay sai. Baseline của câu thứ nhất là reward của câu thứ hai. Nếu hai câu độc lập, mọi thứ như ở PG3.3.

Giờ giả sử bộ sinh dùng chung số ngẫu nhiên nên câu hai luôn giống hệt câu một. Hai reward luôn bằng nhau, advantage luôn bằng 0, và mô hình không học được gì, dù gradient đúng phải là $p(1-p)$. Kiểm tra riêng từng câu, bạn vẫn thấy tỉ lệ đúng bằng $p$ như mong đợi. Cái hỏng nằm ở mối liên hệ *giữa* hai câu.

Lỗi thật thường kín đáo hơn. Beam search cho những câu gần giống nhau, vài bộ sinh dùng chung đoạn đầu, có hệ thống chọn câu thắng rồi sinh biến thể từ nó, hay sinh lại khi thấy câu trước hỏng. Mỗi kiểu phụ thuộc làm sai một chỗ trong phép suy.

Cách phòng là viết phép suy cho cả nhóm với đúng cách sinh của bạn, rồi đo tỉ lệ nhóm có cả đúng lẫn sai và tỉ lệ nhãn hợp lệ để so với lý thuyết. [GR1](lesson:gr-group-design) tính kỳ vọng chính xác cho nhóm đúng/sai và so chi phí khi tăng $G$.

## PG3.9 | $G=1$ chạy được ở chỗ này, hỏng ở chỗ kia

PG3.5 nói nhóm một câu không có gì để so. Vậy mà đọc báo cáo của GLM, bạn sẽ gặp một bước distillation dùng $G=1$. Hai chuyện không mâu thuẫn, vì hai tín hiệu khác nhau. Trong distillation theo khoảng cách với teacher, mỗi token đã có sẵn phép so sánh: log-xác suất của teacher với của student. Một câu là đủ có tín hiệu.

Còn trong GRPO chấm theo kết quả cuối, reward trừ trung bình của một câu luôn bằng 0. Muốn dùng $G=1$ ở đây, bạn cần baseline từ bên ngoài hoặc một critic, và đó là một thuật toán khác, phải viết riêng.

Mục 3.5 của báo cáo GLM nói về $G=1$ cho bước distillation xuyên các giai đoạn; giai đoạn dạy suy luận dùng cấu hình khác. [Chương 7](lesson:mimo) giữ từng cấu hình đúng chỗ của nó. Nếu bạn trộn hai loại advantage trên cùng một batch rollout, hãy ghi cho từng loại: mã nhóm, cách sinh, cách chuẩn hóa và phần nào không cho gradient chạy qua. Có đủ những thông tin ấy rồi mới nên so hệ số trộn $\alpha$ của hai công thức huấn luyện.

[[37 quiz]]
.qs
Q: Xác suất đúng $p=0{,}2$, reward 1 khi đúng và 0 khi sai, policy chỉ có một logit. Baseline hằng số nào làm phương sai của gradient nhỏ nhất?
A) $0{,}2$
B) $0$
C) $0{,}5$
*D) $0{,}8$
>A) $0{,}2$ là $V^\pi$, trung bình reward. Với nó, câu đúng cho $0{,}64$ còn câu sai cho $0{,}04$, phương sai $0{,}0576$, chưa nhỏ nhất.
>B) Không trừ gì thì câu đúng cho $0{,}8$, câu sai cho 0: phương sai khoảng $0{,}10$, còn lớn hơn khi dùng $V^\pi$.
>C) Điểm giữa hai reward nghe công bằng, nhưng baseline tốt nhất cân reward theo $\|s\|^2$, mà câu đúng có $|s|=0{,}8$, gấp bốn câu sai.
E: $b^*=\mathbb E[Rs^2]/\mathbb E[s^2]=1-p=0{,}8$. Với nó, câu đúng cho $(1-0{,}8)\times0{,}8$ và câu sai cho $(0-0{,}8)\times(-0{,}2)$, cùng bằng $0{,}16$, nên không còn dao động. Lỗi hay gặp nhất là coi $V^\pi=0{,}2$ là baseline ít nhiễu nhất.
S: PG3.2

Q: Bốn câu sinh độc lập cho cùng một prompt. Bạn trừ trung bình của cả nhóm, gồm cả chính câu đó, và chưa chia gì. Gradient kỳ vọng bằng bao nhiêu lần gradient khi dùng reward thô?
A) $1/4$ lần
*B) $3/4$ lần
C) Bằng nhau
D) $4/3$ lần
>A) Câu đó chỉ mất phần $1/4$ do chính nó góp vào trung bình. Các câu khác độc lập nên không làm đổi kỳ vọng; phần còn lại là $3/4$.
>C) Baseline giữ nguyên kỳ vọng chỉ khi nó không phụ thuộc câu đang xét. Trung bình nhóm chứa $R_i$, nên số hạng $R_is_i/G$ không triệt tiêu.
>D) $4/3$ là hệ số để sửa lại, biến phép trừ trung bình thành leave-one-out. Bản thân phép trừ trung bình làm gradient ngắn đi chứ không dài ra.
E: Mỗi câu đóng góp $1/4$ vào trung bình của chính nó, nên $\mathbb E[(R_i-\bar R)s_i]=(1-1/4)\,\mathbb E[R_is_i]$. Nghĩ rằng gradient giữ nguyên là lỗi hay gặp nhất: điều đó chỉ đúng khi baseline không chứa $R_i$. Nhân lại với $4/3$ là được leave-one-out.
S: PG3.3

Q: Ba hành động chọn đều, reward $[0;1;10]$, nhóm $G=2$, độ lệch chuẩn chia cho $n$. Gradient chuẩn hóa kỳ vọng theo logit của hành động giữa là bao nhiêu?
*A) $0$
B) $-8/9$
C) $-4/9$
D) $-2/9$
>B) $-8/9$ là gradient thô, chưa chuẩn hóa. Sau khi chia độ lệch chuẩn, mỗi cặp chỉ còn "thắng $+1$" hoặc "thua $-1$", mức chênh 1 hay 10 điểm không còn.
>C) $-4/9$ là kết quả khi chỉ trừ trung bình nhóm hai câu, tức một nửa gradient thô. Phép chia độ lệch chuẩn còn đổi cả trọng số từng cặp.
>D) $-2/9$ là của hành động 0 điểm, thua trong cả hai cặp có so sánh. Hành động giữa thắng hai cặp và thua hai cặp.
E: Sau khi chuẩn hóa, mỗi cặp chỉ còn thắng hoặc thua. Hành động giữa thắng hành động 0 điểm hai lần, thua hành động 10 điểm hai lần, nên hai bên triệt tiêu. Gradient thô là $-8/9$, và không learning rate nào biến vector này thành vector kia.
S: PG3.4

Q: Mỗi câu đúng với xác suất $1/2$, nhóm bốn câu sinh độc lập. Xác suất nhóm có cả câu đúng lẫn câu sai là bao nhiêu?
A) $1/2$
B) $15/16$
*C) $7/8$
D) $1/8$
>A) $1/2$ là kết quả với nhóm hai câu: $1-1/4-1/4$. Với bốn câu, mỗi trường hợp toàn đúng hay toàn sai chỉ còn $1/16$.
>B) Bạn mới trừ một trường hợp. Nhóm toàn đúng và nhóm toàn sai đều không có gì để so, nên phải trừ cả hai.
>D) $1/8$ là xác suất nhóm *đồng điểm*, tức phần bị trừ đi. Đề hỏi phần còn lại.
E: Trừ đi hai trường hợp toàn đúng và toàn sai: $1-1/16-1/16=7/8$. Với prompt quá dễ hay quá khó, $s^G$ hoặc $(1-s)^G$ gần 1 nên con số này tụt rất nhanh.
S: PG3.5
[[/]]
