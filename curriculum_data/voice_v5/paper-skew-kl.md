@lesson paper-skew-kl | KD7 | DistiLLM & Skew KL: Chặn Tỉ Số Cực Lớn và Cái Giá ở Token Bị Bỏ Quên
@sig meaning.h3.p.formula.p.anim.h3.p.ul.p.h3.p.formula.p.p.h3.p.anim.h3.p.p.h3.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Skew KL: giữ loss khỏi bùng nổ, và cái giá phải trả
@short
DistiLLM và skew KL
@lede
Pha thêm một chút teacher vào mẫu số, loss vô hạn bỗng trở thành hữu hạn. Nghe như được cho không. Ta sẽ tính tay để tìm xem hóa đơn nằm ở đâu.
@studio
- Giải thích cho một bạn đã biết KL: vì sao chỉ cần pha $10\%$ teacher vào mẫu số là loss không thể vô hạn nữa?
- Tự suy đạo hàm theo logit, rồi cho $q_j$ tiến dần về $0$. Lực kéo của skew KL và của forward KL đi về đâu?
- Bài báo đưa ra cùng lúc loss mới và cách dùng lại câu cũ. Hãy thiết kế bốn lần chạy để biết mỗi thứ đóng góp bao nhiêu, có tính giờ máy và có một mốc forward KL được chỉnh tử tế.
@body

[[0 meaning]]
.why Forward KL có thể nổ tung chỉ vì một token mà student gần như chưa nghĩ tới. DistiLLM sửa mẫu số để chặn chuyện đó. Bài này giúp bạn thấy phép sửa ấy được gì, và tín hiệu nào lặng lẽ biến mất theo.
.learn
- Tìm ra mức trần $-\ln\alpha$ và tính skew KL cho hai token.
- Suy gradient theo logit rồi đặt cạnh gradient của forward KL.
- Tách công của loss mới khỏi công của việc dùng lại dữ liệu cũ.
.pre IT4 về lúc KL thành vô hạn, IT5 về Jensen–Shannon và phép so với một hỗn hợp, KD2 về gradient qua softmax.
.next KD6 thay hẳn độ lớn bằng một dấu; OD2 bàn về tỉ lệ trạng thái khi trộn dữ liệu cũ; KC2 chặn thẳng điểm của teacher.
[[/]]

## KD7.1 | Khi mẫu số gần bằng 0

Teacher $p$ cho một token xác suất $0{,}3$. Student $q$ thì gần như chưa bao giờ nghĩ tới token đó. (Coi chừng: ở KD6 hai chữ này đổi vai, $p$ là student và $q$ là teacher.) Forward KL phải tính $\log(p/q)$, và mẫu số bé xíu kia đẩy kết quả lên rất lớn, có khi vô hạn. Một token như thế đủ sức kéo lệch cả batch.

[IT5](lesson:it-divergences) đã cho ta một mẹo khi dựng Jensen–Shannon: đừng so $p$ thẳng với $q$, hãy so nó với một hỗn hợp có chứa chính $p$. DistiLLM (Ko và cộng sự, 2024) đưa mẹo ấy vào chưng cất và gọi loss mới là **skew KL**.

[[3 formula]]
% công thức (giữ nguyên): \mathrm{SKL}_\alpha(p,q)=D_{\rm KL}\big(p\,\Vert\,\alpha p+(1-\alpha)q\big)
.cap Vẫn là KL từ teacher, nhưng thay vì đứng trước student, teacher đứng trước một bản student đã pha thêm $\alpha$ phần teacher.
[[/]]

Gọi hỗn hợp đó là $m=\alpha p+(1-\alpha)q$. Dù student cho token xác suất $0$, trong $m$ vẫn còn ít nhất $\alpha p$. Vậy tỉ số $p/m$ không bao giờ vượt $p/(\alpha p)=1/\alpha$, và log của nó không vượt $\ln(1/\alpha)=-\ln\alpha$. Loss là trung bình của các log ấy theo $p$, mà trung bình thì không thể vượt số lớn nhất, nên loss cũng có cùng cái trần. Với $\alpha=0{,}1$, trần là khoảng $2{,}303$ nat. Cho $\alpha=0$, ta quay về forward KL như cũ.

Cũng có bản đảo chiều, gọi là skew reverse KL: so $q$ với $\alpha q+(1-\alpha)p$. Ý tưởng y hệt, chỉ đổi vai hai bên.

[[5 anim]]
% scene=skew id=anim-paper-skew-kl-1
.lens Theo dõi hai đường khi xác suất của student trượt về gần $0$. Đường nào còn kéo, đường nào xẹp xuống?
[[/]]

## KD7.2 | Thử với hai token

Lấy teacher $p=(0{,}8;0{,}2)$, student $q=(0{,}2;0{,}8)$ và $\alpha=0{,}1$. Student đang hiểu gần như ngược hẳn teacher. Mẫu số tại token đầu là $0{,}1\times0{,}8+0{,}9\times0{,}2=0{,}26$, nên $m=(0{,}26;0{,}74)$, vẫn gần với student. Giờ cộng hai số hạng:

- Token đầu: $0{,}8\ln(0{,}8/0{,}26)\approx0{,}899$.
- Token sau: $0{,}2\ln(0{,}2/0{,}74)\approx-0{,}262$.
- Tổng: $\mathrm{SKL}\approx0{,}637$ nat, trong khi forward KL là khoảng $0{,}832$ nat.

Ở ca này hai loss chưa khác nhau nhiều. Sự khác biệt lộ ra khi hai phân phối tách hẳn: teacher chỉ nói token đầu, $p=(1;0)$, student chỉ nói token sau, $q=(0;1)$. Forward KL vô hạn. Skew KL dừng ở $\ln10\approx2{,}303$, đúng mức trần vừa tìm.

Skew KL và Jensen–Shannon giống nhau ở chỗ cùng so với một hỗn hợp. JS cộng hai vế, mỗi vế có trọng số; skew KL chỉ giữ một vế và không nhân trọng số. Khi đọc bảng số liệu, nhớ đừng so giá trị skew KL ở hai mức $\alpha$ khác nhau. Mỗi $\alpha$ là một cây thước có vạch chia riêng.

## KD7.3 | Student nhận được lời nhắn gì?

Loss đã có trần, còn lực đẩy thì sao? Student học từ gradient, nên ta phải xem phép sửa mẫu số làm gì với gradient. Giữ tiền tố và teacher cố định, viết $q=\operatorname{softmax}(z)$.

Đi từng chặng. Trong loss, $q_i$ chỉ có mặt ở số hạng $-p_i\ln m_i$, và khi $q_i$ nhích một chút thì $m_i$ nhích theo $(1-\alpha)$ phần. Vậy đạo hàm theo $q_i$ là $g_i=-(1-\alpha)p_i/m_i$. Chặng sau là softmax: lấy số của mình trừ trung bình, rồi nhân với xác suất của mình, đúng dạng $p_j(r_j-E_p r)$ ở KD6:

[[12 formula]]
% công thức (giữ nguyên): \frac{\partial\,\mathrm{SKL}_\alpha}{\partial z_j}=q_j\left(g_j-\sum_i q_i g_i\right)
.cap Trong ngoặc: token $j$ cần được đẩy mạnh hơn mức trung bình bao nhiêu. Bên ngoài: xác suất hiện tại của chính token ấy, và đây là chỗ cần để mắt.
[[/]]

Thay số vào ví dụ. Ta có $g_1\approx-2{,}769$ và $g_2\approx-0{,}243$. Trung bình theo $q$ là khoảng $-0{,}748$. Vậy đạo hàm theo logit đầu là $0{,}2\times(-2{,}769+0{,}748)\approx-0{,}404$. Forward KL cho $q_1-p_1=-0{,}6$. Đạo hàm âm nghĩa là giảm loss thì phải tăng logit. Cả hai cùng bảo tăng token đầu, skew KL nói nhẹ hơn.

Phần được: vì $p_i/m_i\le1/\alpha$, mỗi $g_i$ có độ lớn không quá $(1-\alpha)/\alpha=9$. Không token nào làm gradient bùng nổ nữa.

Phần mất nằm ở thừa số $q_j$ đứng ngoài ngoặc. Giả sử teacher rất thích một token mà student cho xác suất gần $0$. Trong ngoặc là một số có giới hạn, nhân với $q_j$ gần $0$, kết quả cũng gần $0$. Skew KL gần như im lặng, đúng ở chỗ student cần được nhắc nhất. Forward KL ở đó vẫn kéo với lực gần bằng $p_j$. Tăng $\alpha$ thì loss càng êm, và vùng im lặng cũng càng rộng.

:::slow Ngoặc rất lớn mà lực kéo lại nhỏ?
Vẫn teacher $(0{,}8;0{,}2)$, $\alpha=0{,}1$, nhưng student chỉ cho token đầu $0{,}01$. Mẫu số là $0{,}08+0{,}009=0{,}089$, nên $g_1=-0{,}9\times0{,}8/0{,}089\approx-8{,}09$, đã sát trần $9$. Trừ trung bình, trong ngoặc còn khoảng $-7{,}81$. Nhân với $q_1=0{,}01$, chỉ còn $-0{,}078$. Forward KL ở đúng chỗ ấy cho $0{,}01-0{,}8=-0{,}79$, mạnh gấp mười. Ngoặc có trần nên không bù nổi khi $q_1$ nhỏ dần.
:::

Hóa đơn mà ta đi tìm từ đầu bài nằm ở đây: sự ổn định được trả bằng **tín hiệu ở những token bị bỏ quên**. Jensen–Shannon ở IT5 cũng trả đúng giá ấy, vì cùng thừa số đứng ngoài.

## KD7.4 | Cái trần có ích khi phải lấy mẫu

Mức trần còn một lợi ích khác, thấy rõ khi ta không cộng được hết mọi trường hợp mà phải ước lượng bằng mẫu. Rút mẫu từ phân phối này để tính trung bình theo phân phối kia, nhờ nhân trọng số, là importance sampling ở [PB2](lesson:pb-moments). Nếu mẫu rút từ $m$, trọng số $p/m$ của mỗi mẫu không quá $1/\alpha$, nên phương sai của trọng số hữu hạn và có cận biết trước. Với tỉ số $p/q$ thì không ai hứa như vậy: một mẫu hiếm mang trọng số khổng lồ có thể quyết định cả batch.

Khi nào cần tới điều này? Nếu tại mỗi tiền tố bạn đã có đủ xác suất trên cả từ vựng, cứ cộng chính xác, không cần lấy mẫu token. Nhưng bản thân các tiền tố thì vẫn là mẫu, và ở đó lập luận trên vẫn đáng nhớ.

[[17 anim]]
% scene=jsmix id=anim-paper-skew-kl-2
.lens Đây là Jensen–Shannon, người họ hàng của skew KL. Chọn mức "tách hẳn" và xem vì sao không chỗ nào phải chia cho $0$.
[[/]]

:::far Pha loãng nguồn, hay cắt trọng số?
Sợ trọng số quá lớn, người ta có hai lối. V-trace ở [R22](lesson:rl-offpolicy) cắt thẳng tỉ số: đỡ nhiễu, nhưng sau khi cắt, ta đang đánh giá một policy khác với policy mình định hỏi. Pha đích vào nguồn mẫu như ở đây thì trọng số tự có trần mà trung bình vẫn đúng đích. Đổi lại, phải rút được mẫu từ hỗn hợp, tức teacher phải viết một phần. Nếu teacher chỉ chấm chứ không viết, bạn chọn lối nào?
:::

## KD7.5 | Nửa còn lại của DistiLLM: dùng lại câu cũ

Loss mới chỉ là một nửa bài báo. Nửa kia lo về thời gian. Chưng cất on-policy bắt student sinh câu mới liên tục, và sinh câu thì chậm. Tác giả đề xuất dùng lại một phần các câu student đã sinh ở những bước trước, với tỉ lệ thay đổi theo diễn biến huấn luyện.

Câu cũ là do một student cũ viết, vậy dùng lại chúng thì lệch chỗ nào? Tại từng tiền tố, loss vẫn đúng, vì teacher và student *hiện tại* cùng chấm lại tiền tố ấy. Thứ bị lệch là **trọng số giữa các tiền tố**. Giống như ôn đề kiểm tra năm ngoái: đáp án vẫn đúng, nhưng có dạng bạn không còn gặp nữa, còn dạng mới thì thiếu.

[OD2](lesson:od-state-coverage) đã đếm thử độ lệch ấy trên một ví dụ: trộn đều hai vòng dữ liệu thì vùng trạng thái lỗi chiếm 25%, trong khi student hiện tại chỉ gặp nó 10% số lần. Muốn tự kiểm tra, hãy ghi tuổi của mỗi câu bằng số bước cập nhật từ lúc nó được sinh ra, rồi xem chất lượng theo từng nhóm tuổi.

## KD7.6 | Bốn câu nên hỏi bài báo

- **Hai thay đổi có được tách ra không?** Loss mới và cách dùng lại câu cũ cùng xuất hiện. Phải có bảng đủ bốn tổ hợp có/không thì mới biết mỗi thứ góp bao nhiêu, theo cách làm ở [CS1](lesson:cs-ablation-design).
- **Đối thủ có được chỉnh tử tế không?** Forward KL với learning rate thấp hơn, hoặc có cắt gradient, cũng tránh được bùng nổ. So với một forward KL để mặc cho nổ thì thắng dễ quá.
- **"Nhanh hơn" đo bằng gì?** Sinh ít câu hơn thì đỡ giờ máy. Hãy tìm biểu đồ chất lượng theo giờ máy, đừng chỉ xem biểu đồ theo số bước.
- **Quy mô nào?** Kết quả trên một cặp teacher và student cụ thể chưa nói gì về mô hình vài trăm tỉ tham số hay về những bài suy luận dài.

Đặt bài này cạnh [KD6](lesson:paper-kl-free-opd), bạn sẽ thấy hai cách chữa cho cùng một chứng bệnh: vài token có tỉ số cực lớn có thể lấn át toàn bộ gradient. KD6 vứt độ lớn đi, chỉ giữ dấu. Skew KL giữ nguyên KL và sửa mẫu số.

Nếu định dùng thử, có một con số rẻ mà đáng ghi: trong những token teacher cho ít nhất $5\%$, $q_j$ nhỏ nhất là bao nhiêu? Con số ấy sát $0$ nghĩa là student đang đứng trong vùng skew KL gần như không nói gì.

[[25 code]]
.title KD7 · Đi tìm vùng im lặng của skew KL
.prompt Tự tính $m$, loss và đạo hàm theo logit đầu trước khi chạy. Rồi đoán: khi $q$ của token đầu giảm từ $0{,}1$ xuống $0{,}000001$, hai cột gradient sẽ đi về đâu?

Sau đó đổi $\alpha$ từ $0{,}1$ thành $0{,}3$ trong vòng lặp và xem cột skew KL im lặng sớm hơn hay muộn hơn.
.explain Ở cột skew KL, gradient đi từ khoảng $-0{,}36$ về gần $0$, còn forward KL tiến tới $-0{,}8$, tức $-p_1$. Vài dòng cuối tính lại đạo hàm bằng cách nhích logit một chút rồi so với công thức, nên nếu bạn sửa công thức sai, `assert` sẽ báo ngay. Các con số là ví dụ tự đặt.
[[/]]

[[26 conceptlab]]
% model=js_mixture id=clab-paper-skew-kl
.lens Kéo hai nguồn ra xa nhau rồi đổi $\lambda$: JS chạm một mức trần chứ không vô hạn. Mức trần $-\ln\alpha$ của skew KL cũng sinh ra từ hỗn hợp như vậy.
[[/]]

[[27 summary]]
.items
- Skew KL so teacher với một hỗn hợp có chứa chính teacher, nên không bao giờ vượt $-\ln\alpha$.
- Gradient cũng có trần, nhưng tắt dần ở những token student gần như bỏ quên. Forward KL thì vẫn kéo ở đó.
- DistiLLM gồm hai phần: loss mới và cách dùng lại câu cũ. Muốn biết phần nào có công, phải chạy đủ bốn tổ hợp.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Với $\alpha=0{,}1$, skew KL lớn nhất có thể là bao nhiêu?
A) $0{,}1$ nat
B) $\ln2$
*C) $\ln10\approx2{,}303$ nat
D) Vô hạn
E: Trong mẫu số luôn còn $\alpha p$, nên $p/m\le1/\alpha=10$ và loss không vượt $\ln10$.

Q: $p=(0{,}8;0{,}2)$, $q=(0{,}2;0{,}8)$, $\alpha=0{,}1$. Mẫu số tại token đầu là bao nhiêu?
*A) $0{,}26$
B) $0{,}5$
C) $0{,}74$
D) $0{,}2$
E: $0{,}1\times0{,}8+0{,}9\times0{,}2=0{,}08+0{,}18=0{,}26$.

Q: Teacher thích token $j$ nhưng $q_j$ của student tiến về $0$. Gradient của skew KL theo $z_j$ đi về đâu?
A) Về $-p_j$
B) Bùng nổ
C) Về $-\ln\alpha$
*D) Về $0$
E: Gradient là $q_j$ nhân với một số có giới hạn, nên $q_j$ tắt thì nó tắt theo. Phương án ‹A› là của forward KL.

Q: Dùng lại câu do student cũ sinh ra làm lệch thứ gì?
A) Điểm teacher chấm tại mỗi tiền tố
*B) Mức nặng nhẹ giữa các tiền tố
C) Kích thước từ vựng
D) Công thức softmax
E: Teacher và student hiện tại vẫn chấm lại từng tiền tố nên loss tại chỗ vẫn đúng. Chỉ có tần suất gặp mỗi tiền tố là của student cũ.

Q: Bạn muốn biết riêng skew KL đóng góp bao nhiêu vào kết quả của DistiLLM. Cần xem gì?
A) Điểm của mô hình cuối cùng
B) Đường loss skew KL theo thời gian
*C) Bốn lần chạy: có hoặc không có loss mới, có hoặc không dùng lại câu cũ
D) Kết quả với $\alpha$ lớn hơn
E: Hai thay đổi đi cùng nhau trong mô hình cuối. Chỉ bảng đủ bốn tổ hợp mới tách được công của từng thứ.

Q: Một lần chạy có skew KL là $0{,}5$ ở $\alpha=0{,}1$, lần khác là $0{,}4$ ở $\alpha=0{,}3$. Student nào tốt hơn?
A) Lần thứ hai, vì loss nhỏ hơn
B) Bằng nhau sau khi chia cho $3$
C) Lần thứ nhất, vì $\alpha$ nhỏ hơn
*D) Chưa biết được, hai loss dùng hai thang đo
E: Mỗi $\alpha$ có mẫu số và mức trần riêng. Muốn so hai student, hãy đo cả hai bằng cùng một thước.
[[/]]
