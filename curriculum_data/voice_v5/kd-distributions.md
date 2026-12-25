@lesson kd-distributions | KD1 | Loss Distillation từ đầu: Hard/Soft Targets, Cross-Entropy, KL & Temperature
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.formula.p.p.h3.p.formula.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.p.h3.p.p.h3.p.p.h3.p.p.quiz
@title
Học từ một teacher: nhãn cứng, nhãn mềm và temperature
@short
Loss distillation từ đầu
@lede
Một thầy chỉ nói "đáp án là A". Một thầy khác nói "A hợp lý 80%, B cũng được 20%". Thầy thứ hai cho bạn nhiều thông tin hơn. Bài này biến khác biệt ấy thành loss và gradient, tính tay trên hai token.
@studio
- Lấy một câu đang viết dở, chẳng hạn "Hôm nay trời". Dùng nó để giải thích cho một bạn nhãn cứng, nhãn mềm, cross-entropy và KL khác nhau chỗ nào.
- Tự suy ra gradient $T(p_T-q_T)$, chỉ rõ mỗi hệ số $T$ từ đâu ra. Rồi tính với $T=1$ và $T=2$ trước khi mở lời giải.
- Viết đặc tả một trang cho loss distillation của bạn: hai mô hình có chung bộ token không, nhận logit hay log-xác suất, temperature của teacher, cách lấy mẫu, và lấy trung bình trên cái gì.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Mọi phương pháp distillation trong khóa, từ KD cổ điển tới OPD và MOPD, đều xây trên một viên gạch: ở một chỗ đang viết dở, làm sao kéo phân phối token kế tiếp của student về phía teacher. Ta sẽ hiểu thật kỹ viên gạch đó trước khi thêm việc sinh mẫu và nhiều teacher.
.learn
- Phân biệt teacher truyền cho bạn cái gì: một câu trọn vẹn, một phân phối token hay biểu diễn bên trong, và khi nào hai phân phối so được với nhau.
- Tính cross-entropy, entropy của teacher và hai chiều KL trên cùng một ví dụ.
- Suy ra gradient $T(p_T-q_T)$, hiểu hệ số $T^2$ để làm gì và nó không làm được gì.
- Đọc một bản cài đặt mà không nhầm log-xác suất với xác suất, hay cách lấy trung bình.
.pre F2 về entropy, cross-entropy và KL; F3 về ước lượng gradient; B7 về quy tắc chuỗi; B2 về tokenizer. MR1 có thể đọc như một tấm bản đồ.
.next KD2 bàn giá trị và gradient khi phải lấy mẫu; KD3 trộn nhiều teacher; MR14 khớp chênh lệch logit.
[[/]]

## KD1.1 | Teacher truyền lại cái gì?

Distillation là để một mô hình (student) học từ tín hiệu của mô hình khác (teacher). Nghe hai chữ thầy trò, ta dễ hình dung thầy to trò nhỏ. Nén mô hình đúng là công dụng phổ biến nhất, nhưng student không bắt buộc phải nhỏ hơn: MOPD chẳng hạn có thể gộp nhiều checkpoint chuyên biệt cùng kiến trúc vào một mô hình.

Điều cần hỏi trước khi chọn loss là teacher đưa ra thứ gì. Có thể là một câu trả lời trọn vẹn, là phân phối của token kế tiếp, là biểu diễn ở một tầng bên trong, hoặc một lời nhận xét về kết quả. [MR1](lesson:mr1) đã phân loại các họ này. Ở đây ta chọn thứ thứ hai và cố định một đoạn đang viết dở, gọi là $h$. Tại $h$, teacher có phân phối $q$ và student có phân phối $p$ trên các token kế tiếp.

Để so $q$ với $p$, mỗi vị trí trong hai vector phải chỉ cùng một token. Hai vector dài bằng nhau chưa đủ: với hai tokenizer khác nhau, token số 100 bên này có thể chẳng liên quan gì token số 100 bên kia, mà phép trừ thì vẫn chạy ngon lành. [MR7](lesson:mr7) xử lý trường hợp đó. Teacher cũng có thể được xem thêm thông tin mà student không thấy, miễn là bạn ghi rõ mỗi bên thấy gì.

[[5 anim]]
% scene=klfit id=anim-kd-distributions-1
.lens Teacher có hai đỉnh, student chỉ có một. Đổi giữa forward và reverse KL để thấy cùng một teacher mà hai loss dẫn student tới hai chỗ khác nhau.
[[/]]

[[6 conceptlab]]
% model=information id=kd-distributions-lab-1
.lens Coi $p$ trong lab là teacher, $q$ là student. Giữ teacher yên và kéo student. Phần nào của cross-entropy thay đổi, phần nào đứng im?
[[/]]

## KD1.2 | Nhãn cứng và nhãn mềm

Cách học đơn giản nhất là cho teacher viết một câu, rồi student học lại câu đó bằng cross-entropy. Ở mỗi vị trí, mục tiêu là đúng một token, gọi là nhãn cứng. Nhãn mềm thì dùng cả phân phối $q$, nên student còn biết teacher coi những lựa chọn khác hợp lý tới đâu. Hai cách nói cùng một ý có thể được teacher chia $60/40$, và nhãn cứng làm mất thông tin ấy. Nhưng nhãn mềm cũng chép luôn cả sự tự tin sai chỗ của teacher. Nhiều số hơn chưa chắc nhiều kiến thức đúng hơn; muốn biết loại nào tốt hơn, hãy so chúng trên cùng dữ liệu, cùng những đoạn $h$ và cùng ngân sách.

Khi có thêm nhãn thật $a^*$, người ta thường trộn: $\alpha$ lần cross-entropy với nhãn thật, cộng $(1-\alpha)$ lần loss distillation có temperature, với $\alpha\in[0,1]$. Hai nguồn có thể cãi nhau, và $\alpha$ là câu trả lời của bạn cho việc nghe ai nhiều hơn, nên hãy báo cáo nó. Đừng thay nhãn thật bằng token mạnh nhất của teacher rồi vẫn gọi là cùng thí nghiệm. Cũng nhớ rằng với SFT, nhãn cứng chỉ nói "câu mẫu đi hướng này". Những cách viết khác bị chấm 0 trong loss, dù ngoài đời chúng có thể hoàn toàn đúng.

## KD1.3 | Cross-entropy và KL chỉ khác nhau một hằng số

Có nhãn mềm rồi, đo khoảng cách giữa student và teacher bằng gì? Bạn sẽ thấy hai cái tên thay nhau xuất hiện, cross-entropy và forward KL. Chúng gần như là một.

[[11 formula]]
% công thức (giữ nguyên): H(q,p)=-\sum_vq_v\log p_v,\qquad D_{\mathrm{KL}}(q\Vert p)=H(q,p)-H(q)
.cap Cross-entropy gồm hai phần: độ phân vân vốn có của teacher, $H(q)$, và phần student đoán lệch, chính là KL.
[[/]]

Tại một $h$ cố định với teacher đứng yên, $H(q)$ không phụ thuộc student. Đạo hàm của nó bằng 0, nên hai loss cho cùng một gradient. Con số thì khác: khi student khớp hoàn toàn ($p=q$), KL bằng 0 còn cross-entropy vẫn bằng $H(q)$. Vì vậy thấy cross-entropy ở lĩnh vực văn cao hơn ở lĩnh vực toán thì chưa thể nói student kém văn. Có thể chỉ vì teacher vốn phân vân hơn khi viết văn.

Ta tính một ví dụ và sẽ dùng nó tới cuối bài: $q=[0{,}8;\,0{,}2]$, $p=[0{,}5;\,0{,}5]$. Student cho token nào cũng $0{,}5$, nên cross-entropy là $-\ln0{,}5=\ln2\approx0{,}6931$. Entropy của teacher là $H(q)=-0{,}8\ln0{,}8-0{,}2\ln0{,}2\approx0{,}5004$. Trừ đi được forward KL $\approx0{,}1927$. Đảo chiều, reverse KL khoảng $0{,}2231$, khác cả giá trị lẫn gradient.

Với nhãn mềm, gradient theo logit của student là $p-q=[-0{,}3;\,+0{,}3]$, tức "student trừ teacher". Bạn đã gặp nó ở SFT dưới dạng "xác suất trừ đáp án" (SF1.3): SFT là trường hợp teacher dồn hết xác suất vào một token. Với nhãn cứng chọn token đầu như thế, gradient là $[-0{,}5;\,+0{,}5]$, kéo mạnh hơn và không chừa phần nào cho token thứ hai. Nếu nhãn cứng được rút ngẫu nhiên từ chính $q$, trung bình nhiều lần sẽ về lại nhãn mềm; mục KD1.8 tính cụ thể.

:::far Trộn hai loss là trộn hai nhãn
Quay lại loss có $\alpha$ ở KD1.2, khi chưa dùng temperature. Cross-entropy cộng thẳng theo nhãn, nên $\alpha$ phần với nhãn thật cộng $1-\alpha$ phần với teacher đúng bằng một cross-entropy duy nhất, có nhãn là hỗn hợp của hai nhãn theo cùng tỉ lệ. Với $q=[0{,}8;\,0{,}2]$, nhãn thật là token đầu và $\alpha=0{,}5$, đích chung là $[0{,}9;\,0{,}1]$. [KD3](lesson:kd-mixtures) dùng đúng nhận xét này cho hai teacher, rồi hỏi: đảo chiều KL thì còn vậy không?
:::

## KD1.4 | Temperature và hệ số $T^2$

Teacher giỏi thường rất tự tin: token đầu $0{,}999$, phần còn lại gần như 0. Lúc đó nhãn mềm chẳng khác nhãn cứng bao nhiêu. Temperature giúp phần thông tin nhỏ ấy hiện ra. Ta chia logit của cả hai mô hình cho $T>0$ trước khi lấy softmax: $q_T=\operatorname{softmax}(z_{\text{Teacher}}/T)$ và $p_T=\operatorname{softmax}(z_{\text{Student}}/T)$. $T$ càng lớn, phân phối càng phẳng.

Loss thường dùng là $T^2\,\mathrm{KL}(q_T\,\|\,p_T)$, với teacher đứng yên. Vì sao lại nhân $T^2$? Theo mục trước, đạo hàm của KL theo logit *đã chia* là $p_T-q_T$. Logit gốc bị chia cho $T$, nên quy tắc chuỗi cho thêm $1/T$. Nhân với $T^2$ ở ngoài thì còn lại một $T$:

[[16 formula]]
% công thức (giữ nguyên): \frac{\partial\,[T^2D_{\mathrm{KL}}(q_T\Vert p_T)]}{\partial z_{S,j}}=T\,(p_{T,j}-q_{T,j})
.cap Vẫn là "student trừ teacher" ở từng token, nay tính trên hai phân phối đã làm phẳng và nhân với $T$.
[[/]]

Thử với logit teacher $[\ln4;\,0]$ và student $[0;\,0]$. Ở $T=1$ ta có lại $q=[0{,}8;\,0{,}2]$. Ở $T=2$, $q_T=[2/3;\,1/3]$ còn $p_T$ vẫn $[1/2;\,1/2]$, và gradient đã nhân là $[-1/3;\,+1/3]$. So với $[-0{,}3;\,+0{,}3]$ thì gần nhưng không bằng. Khi $T$ lớn, $p_T-q_T$ co lại xấp xỉ theo $1/T$, nên nhân thêm $T$ giữ cho gradient không teo mất. Đó là công việc của $T^2$: giữ độ lớn ở cùng cỡ. Nó không làm cho mọi temperature cho cùng một gradient.

:::slow Vì sao chênh lệch co lại theo $1/T$?
Hai logit của teacher cách nhau $\ln4\approx1{,}39$. Chia cho $T=4$, khoảng cách chỉ còn $0{,}35$. Softmax của hai số gần bằng nhau thì gần như chia đều: teacher cho token đầu khoảng $0{,}586$, student vẫn $0{,}5$. Hiệu giữa họ là $0{,}086$, nhỏ hơn hiệu $0{,}3$ lúc đầu khoảng $3{,}5$ lần. Nhân lại với $T=4$ thì được $0{,}34$, trở về cùng cỡ.
:::

Từ "temperature" còn xuất hiện ở một nơi khác, và đây là chỗ hay lẫn nhất. Temperature trong loss đổi hình dạng của mục tiêu. Temperature (hay top-p) lúc sinh câu đổi những đoạn $h$ mà bạn thu được. Hai con số có thể khác nhau, nhưng phải ghi cả hai. Nếu câu được sinh bằng một phân phối đã biến đổi mà log-xác suất lại chấm ở $T=1$, giả định "mẫu lấy từ chính student" cần được xem lại. Khi có nhiều teacher, chỉnh temperature riêng cho từng người trước khi trộn sẽ đổi cả ý nghĩa của mục tiêu chung, như bạn sẽ thấy ở [KD3](lesson:kd-mixtures).

[[19 anim]]
% scene=cdfsample id=anim-kd-distributions-2
.lens Đây là temperature lúc sinh câu. Hạ $T$ rồi nhìn đoạn của token mạnh nhất dài ra, trong khi thứ tự các token không đổi.
[[/]]

## KD1.5 | Từ công thức tới mã: ba cái bẫy số học

Bẫy đầu tiên là tính softmax trước, lấy log sau. Một xác suất quá nhỏ bị làm tròn về 0, và log của nó là âm vô cùng. Hãy tính thẳng log-softmax, bên trong trừ đi logit lớn nhất trước khi lấy mũ.

Bẫy thứ hai là thứ tự tham số. `KLDivLoss` của PyTorch nhận tham số đầu là log-xác suất của student, còn mục tiêu theo quy ước của `log_target`. Đảo hai tham số thì kích thước vẫn khớp, chương trình vẫn chạy, và bạn đang tối ưu một thứ khác. Tên biến trong thư viện cũng không tuân theo chữ $p$, $q$ trong sách, nên hãy mở tài liệu đúng phiên bản, xem luôn cách nó lấy trung bình.

Bẫy thứ ba là tưởng khớp logit cũng như khớp phân phối. Logit $[2;1]$ và $[12;11]$ cho cùng một softmax, vì cộng một hằng số vào mọi logit chẳng đổi gì. Nhưng sai số bình phương giữa hai bộ logit ấy lại rất lớn. Muốn dùng nó, bạn phải quyết định có trừ trung bình, chuẩn hóa hay thêm lớp chiếu không. [MR14](lesson:mr14) đi tiếp với chênh lệch logit theo cặp và Concrete Score Distillation. Khi giảm độ chính xác số học để tiết kiệm, cũng nhớ ghi kiểu dữ liệu: phần đuôi của teacher có thể đổi đáng kể dù token đứng đầu vẫn thế.

## KD1.6 | Từ một chỗ tới cả batch

Mọi phép tính ở trên dành cho *một* đoạn $h$, cộng trên cả bộ từ vựng. Trong mã thật còn một loạt phép trung bình phía sau. Lỡ chia thêm cho kích thước từ vựng $V$ là gradient nhỏ đi $V$ lần. Lấy trung bình theo token hay theo câu sẽ cho câu dài và câu ngắn trọng lượng khác nhau. Token đệm và token của prompt phải được che *trước* khi gộp, và mặt nạ không chữa được một giá trị NaN hay Inf đã lỡ xuất hiện. [MR3](lesson:mr3) nối chuyện này với ngân sách token từng lĩnh vực và với optimizer.

Hãy để ý chữ "cố định" ta dùng suốt từ đầu. Nếu chính student viết ra $h$ và ta lấy đạo hàm qua cả việc nó đi tới đâu, thì $H(q(\cdot\mid h))$ không còn là hằng số: student có thể rẽ sang những chỗ teacher ít phân vân hơn. Khi đó cross-entropy và forward KL không nhất thiết cùng gradient nữa. Nếu ta coi các đoạn $h$ là dữ liệu có sẵn và không lấy đạo hàm qua chúng, hai loss lại trùng. [KD2](lesson:kd-estimators) dựng một ví dụ nhỏ để thấy rõ hai cấp này.

[[26 code]]
.title KD1 · Hai token, ba temperature
.prompt Với logit teacher $[\ln4;\,0]$ và student $[0;\,0]$, hãy tính tay cross-entropy, entropy của teacher, hai chiều KL và gradient ở $T=1$, rồi gradient ở $T=2$. Trước khi chạy $T=10$, đoán xem gradient sẽ teo về 0 hay dừng lại quanh một giá trị nào đó.
.explain Ở $T=1$ mã cho $0{,}6931$; $0{,}5004$; $0{,}1927$; $0{,}2231$ và gradient $\mp0{,}3$. Ở $T=2$ gradient là $\mp0{,}3333$, ở $T=10$ là khoảng $\mp0{,}346$. Trong lúc đó KL chưa nhân đã tụt xuống khoảng $0{,}0024$, nên bạn thấy rõ $T^2$ đang giữ lại điều gì. Hai dòng cuối xác nhận logit $[2;1]$ và $[12;11]$ cho cùng một phân phối.
[[/]]

[[27 summary]]
.items
- Khi đoạn viết dở và teacher đều cố định, cross-entropy và forward KL cho cùng gradient. Khi student tự chọn mình đi tới đâu, điều đó không còn chắc nữa.
- $T^2$ giữ gradient ở cùng cỡ khi temperature tăng, nhưng mỗi temperature vẫn là một mục tiêu khác.
- Chung bộ token, đúng không gian log và đúng cách lấy trung bình cũng là một phần của loss. Sai ở đây thì chương trình vẫn chạy mà không báo gì.
[[/]]

[[28 reflist]]
[[/]]

## KD1.7 | Ôn lại cùng Nathan Lambert

Nếu cross-entropy và KL vẫn còn hơi xa lạ, bài giảng này là chỗ ôn tốt. Phần temperature thì bạn đã có ví dụ ở trên.

[[31 reflist]]
[[/]]

**Để ý khi xem:** cross-entropy và KL được giới thiệu theo thứ tự nào. **Tự hỏi:** hai đại lượng ấy hơn kém nhau bao nhiêu, và khi nào phần chênh đó không phụ thuộc student?

**Một đính chính của chính tác giả:** KL không đối xứng, nên khi nghe gọi nó là "khoảng cách", hãy nhớ đổi chiều là đổi giá trị. [Hỏi đáp 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

Muốn đi xa hơn, [IT3](lesson:it-logloss) đặt cross-entropy vào bức tranh rộng hơn về cách chấm điểm dự báo, BCE và cách lấy trung bình. [IT8](lesson:it-sequences) dùng quy tắc chuỗi để đi từ một token tới cả câu.

## KD1.8 | Nếu teacher chỉ đưa cho bạn một token

Nhiều khi teacher nằm sau một API và chỉ trả về chữ, không trả phân phối. Ta học được gì? Quay lại $q=(0{,}8;\,0{,}2)$ và $p=(0{,}5;\,0{,}5)$, với gradient nhãn mềm là $(-0{,}3;\,+0{,}3)$. Nếu API luôn trả token mạnh nhất, mỗi lần gradient đều là $(-0{,}5;\,+0{,}5)$, và student học rằng teacher chắc chắn $100\%$. Nếu API rút token ngẫu nhiên đúng theo $q$, thì $80\%$ số lần gradient là $(-0{,}5;\,+0{,}5)$, $20\%$ là $(+0{,}5;\,-0{,}5)$. Trung bình là $(-0{,}3;\,+0{,}3)$, đúng bằng nhãn mềm. Vậy đủ nhiều nhãn cứng có thể thay nhãn mềm, với điều kiện teacher thật sự rút theo $q$ và đoạn $h$ không đổi.

Nếu teacher được đặt temperature 2 thì tỉ số hai xác suất chỉ còn $\sqrt4=2$, tức $q_T=(2/3;\,1/3)$. Với loss $T^2\mathrm{KL}$, gradient là $2(p_T-q_T)=(-1/3;\,+1/3)$. Student giờ học một teacher đã được làm dịu. Vì thế hãy tách ba con số trong ghi chép: temperature của loss, cách teacher sinh mẫu, và cách student sinh mẫu. [OD3](lesson:od-query-design) xét xem mỗi kiểu truy cập teacher cho ta biết được những gì.

## KD1.9 | Có nhân $T^2$ hay không thì khác gì?

Bạn sẽ gặp cả hai cách viết. Gọi temperature là $\tau$, logit teacher là $a$, logit student là $z$. Không nhân gì, đạo hàm của forward KL theo $z$ là $(p_\tau-q_\tau)/\tau$. Nhân $\tau^2$, nó thành $\tau(p_\tau-q_\tau)$. Với một $\tau$ cố định, hai loss chỉ hơn nhau một hệ số dương, nên chúng có cùng điểm tối ưu và chỉ khác độ lớn gradient. Nếu loss chỉ có mỗi số hạng này, chỉnh learning rate là bù được.

Đổi chính $\tau$ lại là chuyện khác, vì mục tiêu $q_\tau$ đã khác. Không learning rate nào bù được. Và nếu mẫu được sinh ở một temperature còn chấm ở temperature khác, hãy ghi phân phối thật sự đã sinh ra mẫu. [KL2](lesson:kl-trust-geometry) nói về độ cong của KL theo từng hệ tọa độ, [KL3](lesson:kl-estimation-audit) giúp bạn đo cẩn thận khi xác suất rất nhỏ.

## KD1.10 | Nhiều teacher, mỗi người một temperature

Khi có nhiều teacher, bạn dễ đặt hệ số bằng nhau rồi yên tâm rằng họ có tiếng nói ngang nhau. Nếu mỗi người dùng một temperature, các phân phối đưa vào loss đã bị làm phẳng khác nhau. Entropy của từng teacher, trạng thái của student và độ lớn gradient cũng khác. Hãy ghi rõ xác suất của từng teacher đang ở temperature nào, mẫu do ai sinh, và hệ số nhân của từng phần.

Hệ số có thể thay đổi kết quả chứ không riêng tốc độ. Ví dụ bậc hai ở [MI1](lesson:mi-objectives) cho thấy nhân một teacher lên 100 lần làm dời hẳn điểm tối ưu, vì mọi teacher phải chia nhau cùng một bộ tham số. Nếu bạn dùng $\tau^2$, hãy ghi nó vào quy ước chung của hệ thống. Câu "cả hai đều dùng KL" chưa đủ để hai người cài đặt ra cùng một thứ.

[[44 quiz]]
.qs
Q: Teacher $q=[0{,}8;\,0{,}2]$, student $p=[0{,}5;\,0{,}5]$. Cross-entropy $H(q,p)$ và forward KL lần lượt xấp xỉ bao nhiêu?
A) $0{,}1927$ và $0{,}6931$
B) $0{,}5004$ và $0{,}1927$
*C) $0{,}6931$ và $0{,}1927$
D) $0{,}6931$ và $0{,}2231$
>A) Bạn tính đúng cả hai số rồi đổi chỗ chúng. Cross-entropy còn chứa phần phân vân của teacher, nên nó là số lớn hơn.
>B) $0{,}5004$ là entropy của riêng teacher, chưa có mặt student. Cross-entropy lấy trọng số theo $q$ nhưng lấy log của $p$.
>D) Cross-entropy đúng rồi. Còn $0{,}2231$ là KL theo chiều ngược lại, với trọng số lấy theo student.
E: Cross-entropy là $\ln2\approx0{,}6931$. Trừ đi phần teacher vốn đã phân vân, $H(q)\approx0{,}5004$, còn lại KL. Số $0{,}2231$ là reverse KL. Vì $H(q)$ không âm nên cross-entropy không bao giờ nhỏ hơn forward KL.
S: KD1.3

Q: Tại một đoạn cố định, gradient của $T^2\,\mathrm{KL}(q_T\,\|\,p_T)$ theo logit của student là gì?
*A) $T(p_T-q_T)$
B) $T^2(p_T-q_T)$
C) $T(q_T-p_T)$
D) $(p_T-q_T)/T$
>B) Bạn đã giữ nguyên $T^2$ ở ngoài. Logit còn bị chia cho $T$ bên trong softmax, và quy tắc chuỗi lấy đi một hệ số $T$.
>C) Độ lớn đúng, dấu ngược. Khi student cho một token quá nhiều, gradient phải dương để gradient descent kéo logit ấy xuống.
>D) Đây là gradient của KL khi chưa nhân gì. Loss trong đề đã có $T^2$ đứng trước.
E: Đạo hàm theo logit đã chia là $p_T-q_T$, việc chia logit cho $T$ cho thêm $1/T$, nhân với $T^2$ ở ngoài còn lại $T$. Lựa chọn ‹B› quên hệ số $1/T$ ở giữa, còn ‹D› quên $T^2$ ở ngoài.
S: KD1.4

Q: Bạn giữ nguyên temperature trong loss, chỉ hạ temperature lúc student sinh câu. Ở bước huấn luyện kế tiếp, điều gì thay đổi trực tiếp?
A) Mức làm phẳng áp lên phân phối của teacher
B) Hệ số $T^2$ nhân ở phía trước loss
C) Thứ hạng các token của student tại mỗi đoạn
*D) Những đoạn viết dở mà student ghé tới
>A) Mức làm phẳng teacher do temperature trong loss quyết định, và đề nói con số đó giữ nguyên.
>B) $T^2$ đi theo temperature trong loss. Núm bạn vừa vặn là núm lúc sinh câu, hai núm này tách rời nhau.
>C) Chia mọi logit cho cùng một số dương không đổi thứ tự của chúng. Token đứng đầu vẫn đứng đầu, chỉ được rút nhiều hơn.
E: Temperature lúc sinh câu quyết định bạn thu được những đoạn $h$ nào. Mức làm phẳng đích và hệ số $T^2$ thuộc về temperature trong loss, vốn được giữ nguyên. Hạ temperature cũng không đổi thứ hạng token, chỉ làm token mạnh nhất hay được chọn hơn.
S: KD1.4

Q: Cộng thêm 7 vào mọi logit của student thì chuyện gì xảy ra?
A) Softmax nhọn hơn, vì mọi logit đều lớn lên
*B) Softmax giữ nguyên, sai số bình phương logit có thể đổi
C) Softmax và sai số bình phương logit đều giữ nguyên
D) Softmax phẳng hơn, vì các logit gần nhau hơn về tỉ lệ
>A) Bạn đang nghĩ tới việc nhân logit lên. Cộng cùng một số thì chênh lệch giữa các logit y nguyên, mà softmax chỉ nhìn chênh lệch.
>C) Nửa đầu đúng. Nhưng sai số bình phương so từng logit với logit của teacher, nên dời cả bộ đi 7 đơn vị thì nó nhìn thấy ngay.
>D) Softmax không nhìn tỉ lệ giữa các logit. Cộng 7 là nhân mọi $e^{z}$ với cùng $e^7$, và phép chia cho tổng xóa nó đi.
E: Softmax chỉ nhìn chênh lệch giữa các logit, và chênh lệch không đổi khi cộng cùng một số. Muốn softmax nhọn hơn thì phải nhân logit lên, cộng thì không. Sai số bình phương so thẳng với logit teacher nên vẫn thấy hằng số ấy.
S: KD1.5
[[/]]
