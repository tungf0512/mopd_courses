@lesson hf-objective | HF3 | Objective RLHF: KL tới Reference, Nghiệm tối ưu, Support & Reward Scale
@sig meaning.h3.p.p.formula.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.p.anim.h3.p.formula.p.h3.p.p.code.h3.p.reflist.p.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Mục tiêu của RLHF: tăng điểm nhưng đừng đi quá xa
@short
Reward trừ KL
@lede
Nếu cứ thưởng là chạy theo, mô hình sẽ tìm ra những câu kỳ quặc được chấm điểm rất cao. Vậy phải buộc nó vào điểm xuất phát bằng một sợi dây dài bao nhiêu? Ta sẽ giải bài toán này chính xác tới từng con số.
@studio
- Mô hình tham chiếu, mô hình đã sinh dữ liệu và mô hình đang học: giải thích vai trò của từng mô hình, rồi nói vì sao mục tiêu cho một lượt trả lời chưa đủ cho một cuộc trò chuyện dài.
- Tự suy $\beta_{\text{bits}}=\beta_{\text{nats}}\ln2$, rồi chỉ ra vì sao số hạng $-\beta$ biến mất trong gradient. Cho hai câu dài 2 và 5 token, so việc trừ một khoản cố định ở cuối với việc trừ phí mỗi token.
- Bạn bàn giao một lần chạy RLHF cho đồng nghiệp. Viết bản ghi gồm thang reward, $\beta$, mô hình tham chiếu, bộ prompt và lịch trộn dữ liệu cũ, rồi nói rõ khi nào loss PPO không còn đi đúng theo mục tiêu ban đầu.
@body

[[0 meaning]]
.why Gần như mọi phương pháp ở phần sau, từ PPO tới DPO, đều bắt đầu từ mục tiêu "reward trừ $\beta$ lần KL". Trong một thế giới nhỏ, ta giải được nó bằng giấy bút. Có lời giải ấy rồi, bạn sẽ thấy khi huấn luyện thật ta đang làm gần đúng ở những chỗ nào.
.learn
- Suy policy tối ưu $\pi^*$ khi số câu trả lời hữu hạn, và biết cần giả định gì.
- Giải trọn ví dụ hai câu trả lời, đổi KL giữa nats và bits kèm hệ số tương ứng.
- Phân biệt ba vai trò: mô hình đang học, mô hình đã sinh dữ liệu, mô hình tham chiếu; và hai cách đưa KL vào huấn luyện.
- Tách bốn thứ hay bị gộp: hằng số cộng theo prompt, phí theo token, neo KL, và trộn dữ liệu cũ.
.pre HF2 về mốc và thang của reward; CA2 về nhân tử Lagrange; IT4 và IT6 về giá đỡ của phân phối và log-partition; R3 và R4 về hàm score và mục tiêu thay thế.
.next HF4 đưa mọi thứ vào một batch token; PG4 và PG5 về gradient của KL và cách lấy trung bình; DP1 đi ngược từ policy về reward; R12 và A5 về bài toán nhiều lượt.
[[/]]

## HF3.1 | Vì sao phải buộc mô hình lại?

Ta đã có reward model. Bước tiếp theo nghe hiển nhiên: tối đa điểm trung bình. Nhưng RM4 đã cho thấy đi tìm điểm cao cũng là đi tìm chỗ reward model chấm sai. Cứ tối đa điểm, policy sẽ dồn hết xác suất vào đúng những chỗ đó. Vì thế ta trừ đi một khoản phí khi policy rời xa một mô hình **tham chiếu** $q$, thường là checkpoint SFT. Phí được đo bằng KL. Nó nói rằng ta *thích* ở gần $q$, còn $q$ vẫn có thể sai hoặc chưa an toàn.

Để giải được bằng tay, ta thu nhỏ bài toán. Cố định một prompt. Tập câu trả lời $y$ là hữu hạn, $q(y)>0$ ở những câu ta xét, reward $r(y)$ hữu hạn, $\beta>0$, và $\pi$ được phép là **bất kỳ** phân phối nào. Mạng nơ-ron học bằng SGD không được tự do như thế, nên hãy xem nghiệm sắp tìm là một mốc để đối chiếu, chưa phải nơi huấn luyện chắc chắn sẽ tới.

[[4 formula]]
% công thức (giữ nguyên): J(\pi)=\sum_y\pi(y)r(y)-\beta\sum_y\pi(y)\log\frac{\pi(y)}{q(y)}
.cap Tổng đầu là điểm trung bình khi trả lời theo $\pi$. Tổng sau là $\mathrm{KL}(\pi\,\|\,q)$, nhân $\beta$ thành phí đi xa.
[[/]]

[[5 anim]]
% scene=trust id=anim-hf-objective-1
.lens Phạt KL giữ mô hình gần điểm xuất phát. Khoảng cách được đo giữa hai phân phối câu trả lời, không phải giữa hai bộ tham số.
[[/]]

[[6 conceptlab]]
% model=kl_gradient id=hf-objective-lab-1
.lens Coi $S$ là policy, $T$ là mô hình tham chiếu. Bài này phạt $\mathrm{KL}(S\,\|\,T)$, chiều còn lại chỉ để so sánh. Kéo $S$ ra xa $T$ và xem chiều nào kéo lại mạnh hơn. Lab chỉ xét một lựa chọn hai khả năng, chưa phải cả chuỗi token.
[[/]]

## HF3.2 | Giải ra policy tối ưu

Ta muốn tìm $\pi$ làm $J$ lớn nhất, với điều kiện các xác suất cộng lại bằng 1. Đưa điều kiện ấy vào bằng một nhân tử Lagrange $\eta$ (CA2), rồi lấy đạo hàm theo từng $\pi(y)$: $r(y)-\beta\left(\log\frac{\pi(y)}{q(y)}+1\right)+\eta$. Cho bằng 0 và chuyển vế, ta được $\log\frac{\pi(y)}{q(y)}=\frac{r(y)}{\beta}+\text{hằng số}$. Lấy mũ hai vế: $\pi(y)$ tỉ lệ với $q(y)e^{r(y)/\beta}$. Chia cho tổng $Z$ để thành xác suất, đừng quên bước này khi cần một con số cụ thể.

[[9 formula]]
% công thức (giữ nguyên): \pi^*(y)=\frac{q(y)e^{r(y)/\beta}}{Z},\qquad Z=\sum_yq(y)e^{r(y)/\beta}
.cap Bắt đầu từ mô hình tham chiếu, nhân xác suất mỗi câu với một hệ số tăng theo reward, rồi chuẩn hóa lại. $\beta$ nhỏ thì hệ số chênh nhau dữ dội.
[[/]]

Đạo hàm bằng 0 đã đủ để gọi là lớn nhất chưa? Lấy log hai vế công thức trên, ta được $r(y)=\beta\log\frac{\pi^*(y)}{q(y)}+\beta\log Z$. Thay vào $J$, các $\log q$ triệt tiêu và còn lại $J(\pi)=\beta\log Z-\beta\,\mathrm{KL}(\pi\,\|\,\pi^*)$. Số hạng đầu không phụ thuộc $\pi$, số hạng sau không bao giờ dương và chỉ bằng 0 khi $\pi=\pi^*$. Vậy $\pi^*$ đúng là tốt nhất.

Dòng viết $r$ theo $\pi^*$ ở trên cũng là chỗ DPO xuất phát ([S6](lesson:sys-dpo)). Còn hai việc khó thì công thức không làm hộ: ta vẫn chưa biết $r$ có đúng không, và với LLM thì không thể cộng qua mọi câu để tính $Z$.

## HF3.3 | Hai câu trả lời, tính tới con số cuối

Dùng lại bộ số của IT6: $q(A)=q(B)=1/2$, $r(A)=0$, $r(B)=\ln3$, $\beta=1$. Trọng số chưa chuẩn hóa là $\frac12e^0=\frac12$ và $\frac12e^{\ln3}=\frac32$. Tổng $Z=2$, nên $\pi^*(A)=1/4$, $\pi^*(B)=3/4$. Reward trung bình là $0{,}75\ln3\approx0{,}8240$, KL khoảng $0{,}1308$, hiệu hai số là $\ln2\approx0{,}6931$, đúng bằng $\beta\log Z$. Để ý rằng $B$ hơn hẳn $A$ mà policy vẫn chừa lại một phần tư cho $A$. Dồn hết vào $B$ thì reward lên $\ln3\approx1{,}0986$, nhưng phí KL cũng lên $\ln2$, chỉ còn $0{,}4055$.

Giờ kéo dây chặt hơn, $\beta=2$. Xác suất của $B$ thành $\sqrt3/(1+\sqrt3)\approx0{,}6340$, gần lại mức $0{,}5$ của mô hình tham chiếu. Ngược lại, khi $\beta$ tiến dần về 0, policy dồn về câu có reward cao nhất trong những câu mà $q$ cho phép. Đừng thay thẳng $\beta=0$ vào công thức vì ta đang chia cho nó. Nếu có vài câu cùng đạt reward cao nhất, chúng chia nhau xác suất theo tỉ lệ của $q$, nên "tham lam" ở đây chưa chắc là một câu duy nhất.

## HF3.4 | Ba mô hình dễ bị gọi chung là "mô hình cũ"

Trong một lần chạy RLHF có ba policy cùng xuất hiện. **Mô hình tham chiếu** $q$ dùng để tính phí KL. **Mô hình đã sinh dữ liệu** là mô hình tạo ra batch hiện tại, và xác suất của nó nằm ở mẫu số tỉ lệ trong PPO. **Mô hình đang học** thì nhận gradient. Cả ba thường khởi đầu từ cùng một bộ trọng số, nên lúc đầu lẫn lộn cũng chẳng lộ ra. Sau vài vòng thì khác: mô hình tham chiếu thường đứng yên, mô hình sinh dữ liệu đổi theo mỗi lượt lấy dữ liệu mới, mô hình đang học đổi ở từng bước. Lấy nhầm mô hình tham chiếu làm mẫu số của PPO là bạn đang tối ưu một thứ khác.

Ba vai trò không buộc phải là ba bản sao nằm cùng lúc trong bộ nhớ. Bạn có thể lưu sẵn log-xác suất cũ, dùng chung thân mô hình, hoặc bật tắt adapter. Nếu giữa chừng bạn thay mô hình tham chiếu, mục tiêu cũng thay theo, nên cần ghi lại lúc nào và thay bằng gì.

[[17 anim]]
% scene=goodhart id=anim-hf-objective-2
[[/]]

## HF3.5 | Từ cả câu xuống từng token

Tới giờ $y$ là một câu hoàn chỉnh. Nhưng LLM sinh từng token, nên ta cần biết phí KL chia về từng bước ra sao. Xác suất cả câu là tích các xác suất token, và log biến tích thành tổng.

[[20 formula]]
% công thức (giữ nguyên): \log\frac{\pi(y|x)}{q(y|x)}=\sum_t\log\frac{\pi(y_t|x,y_{<t})}{q(y_t|x,y_{<t})}
.cap Log-tỉ lệ của cả câu bằng tổng log-tỉ lệ ở từng token. Lấy trung bình trên các câu do $\pi$ sinh ra thì được KL.
[[/]]

Với một câu cụ thể, tổng này có thể **âm**. Nhìn thấy số âm trong log, nhiều người tưởng có lỗi vì "KL không âm mà". KL là trung bình, còn từng mẫu thì được phép âm. Một chỗ hay nhầm khác là đem so "KL bằng $0{,}1$" giữa hai lần chạy, trong khi bên này cộng theo câu, bên kia chia theo token. Hãy ghi rõ mẫu số, mặt nạ và câu được lấy từ đâu.

Bộ sinh dùng top-k hay cắt độ dài cũng gây lệch, vì phân phối thật sự sinh ra câu đã khác softmax đầy đủ. Và nếu $q(y)=0$ mà $\pi(y)>0$ thì phí là vô hạn: câu nào mô hình tham chiếu không bao giờ viết, policy tối ưu cũng không bao giờ viết.

## HF3.6 | Nhân đôi reward thì chuyện gì xảy ra?

Reward model học từ so sánh nên thang và mốc của nó khá tùy tiện. Vậy lời giải có phụ thuộc vào chúng không? Mốc thì không: cộng $c(x)$ vào mọi câu của cùng một prompt chỉ cộng một hằng số vào $J$. Thang thì có. Nghiệm chỉ nhìn tỉ số $r/\beta$, nên nhân reward với $a>1$ mà giữ $\beta$ là nới lỏng dây, còn với $0<a<1$ là siết lại. Muốn giữ nguyên lời giải thì nhân cả $\beta$ với $a$. Trong ví dụ hai câu, nhân đôi reward và đổi $\beta$ từ $1$ thành $2$, ta vẫn có $\pi^*(B)=0{,}75$. Xác suất Bradley–Terry ở [HF2](lesson:hf-reward) thì không có $\beta$ để bù, nên vẫn đổi khi đổi thang.

Một câu hỏi nữa hay gặp: chọn $\beta$ rồi thì có chắc KL không vượt mức mình muốn không? Không chắc. Phí và trần có liên hệ với nhau trong lý thuyết tối ưu, nhưng một $\beta$ chọn tùy ý không giữ được một mức KL chính xác qua từng bước huấn luyện. Phép cắt của PPO cũng không làm thay, vì nó so với mô hình đã sinh dữ liệu chứ không so với mô hình tham chiếu. [HF4](lesson:hf-ppo) sẽ đặt từng đại lượng này vào một batch token.

[[25 code]]
.title HF3 · Giải chính xác bài toán hai câu trả lời
.prompt Tính tay $\pi^*(B)$ với $\beta=1$ và $\beta=2$. Đoán xem kết quả đổi hay không khi nhân đôi cả reward lẫn $\beta$, khi cộng 7 vào mọi reward, và khi $q(B)=0$ nhưng $r(B)=100$.
.explain Hai phép biến đổi đầu cho lại đúng $0{,}25$ và $0{,}75$. Trường hợp cuối, $B$ vẫn nhận xác suất $0$ dù reward khổng lồ, vì mô hình tham chiếu không cho phép. Lab cộng qua mọi câu nên kết quả là chính xác, điều không làm được với một LLM thật.
[[/]]

## HF3.7 | Xem thêm: vì sao RL khái quát còn SFT hay quên

Nathan Lambert có một buổi giảng về regularization, rất hợp để xem ngay sau phần tính toán vừa rồi. Trước khi bấm xem, hãy tự trả lời câu này rồi lát nữa so lại: khi đổi thang reward hoặc đổi đơn vị đo KL, $\beta$ phải đổi theo ra sao?

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Trong lúc xem, để ý chỗ ông đặt KL và mô hình tham chiếu vào câu chuyện khái quát hóa. Công thức vừa suy ở HF3.2 còn được dùng lại ở nhiều nhánh khác của khóa học, bạn có thể rẽ theo hướng mình đang quan tâm.

Nếu quan tâm tới DPO: [DP1](lesson:dpo-objective) đi ngược từ policy tối ưu về reward rồi khử hằng số trong Bradley–Terry, còn [DP2](lesson:dpo-gradients) tách $\beta$ trong nghiệm tối ưu khỏi $\beta$ trong gradient.

Nếu muốn xem người ta thay reward bằng gì: [IP1](lesson:ipo-objective) dùng xác suất thắng trung bình, còn [KT1](lesson:kto-objective) phân biệt phân phối tham chiếu với điểm tham chiếu, hai thứ trùng tên mà khác nghĩa.

Nếu đang loay hoay với reward: [RM1](lesson:rm-scorer) tách việc dời điểm khỏi việc đổi thang, và [RM5](lesson:rm-multiobjective) cho thấy đổi đơn vị của một tiêu chí làm đổi cả mục tiêu.

Nếu thích phần toán: [IT6](lesson:it-variational) suy ra cùng dạng nghiệm từ log-partition, còn [IT4](lesson:it-relative-entropy) nói kỹ về giá đỡ và cách chặn một kỳ vọng.

:::far Đặt teacher vào chỗ mô hình tham chiếu
Trong $J(\pi)$, thử bỏ reward và cho $q$ là một teacher. Còn lại đúng một việc: giảm $\mathrm{KL}(\pi\,\|\,q)$ trên những câu do chính $\pi$ viết ra. Đó là mục tiêu của on-policy distillation ở [bài 3](lesson:opd). Giữ cả reward lẫn teacher thì nghiệm vẫn là $q(y)e^{r(y)/\beta}$ chia cho $Z$, và [bài 6](lesson:mopd) sẽ dùng nó. Vậy RLHF và distillation chung một công thức, khác nhau ở chỗ ai ngồi vào vị trí $q$ và có phần thưởng hay không.
:::

## HF3.8 | KL nhỏ thì hứa được điều gì?

Giả sử với một prompt cố định, ta biết chắc $\mathrm{KL}(\pi\,\|\,q)\le\delta$ trên phân phối cả câu. Bất đẳng thức Pinsker cho một lời hứa thật: nếu reward nằm trong $[m,M]$, reward trung bình dưới $\pi$ và dưới $q$ chênh nhau không quá $(M-m)\sqrt{\delta/2}$. Xác suất của một sự kiện bất kỳ cũng được chặn tương tự. Nhưng nếu bạn chỉ biết KL **trung bình qua các prompt** không quá $\delta$, lời hứa cũng chỉ còn ở mức trung bình, từng prompt riêng có thể lệch xa hơn nhiều. Còn con số KL ước lượng từ vài token trong log thì chưa phải một cận, nên chưa hứa được gì.

Lời hứa ấy cũng yếu ở đúng chỗ ta lo nhất. Một sự cố rất hiếm có thể tăng gấp nhiều lần mà xác suất tuyệt đối vẫn chỉ nhích một chút, và cận trên không hề bị vi phạm. KL cũng không biết mô hình tham chiếu có sẵn lỗi gì, hay reward model có đang bị lách luật không. [KL1](lesson:kl-partitions) tách KL theo từng sự kiện để nhìn rõ chuyện này, [KL2](lesson:kl-trust-geometry) phân biệt cái neo cố định với vùng tin cậy đi theo policy.

## HF3.9 | Cùng hệ số, khác thang

Có bài báo viết mục tiêu theo kiểu khác: $\alpha\,\mathbb E[R]-\mathrm{KL}$. Chia cả $J$ cho $\beta$ là ra dạng này, nên nhìn qua thì chỉ cần $\alpha=1/\beta$. Điều đó đúng khi $R$ là reward gốc. Trong nhiều trainer, thứ được nhân với $\alpha$ lại là advantage đã trừ trung bình và chia độ lệch chuẩn trong nhóm. Thử nhân $R$ với 10: phép chia độ lệch chuẩn xóa sạch con số 10 ấy, còn nhân $\alpha$ với 10 thì tác dụng vẫn nguyên. Hai việc tưởng như một lại cho hai kết quả. Thêm mặt nạ và phép cắt vào thì quan hệ càng rối, nên đừng mang công thức $qe^{r/\beta}$ ra để giải thích mọi cách cộng advantage.

[Bài 7](lesson:mimo) có một ví dụ tính được bằng tay, nơi việc bắt chước teacher và phần thưởng nhiệm vụ kéo mô hình về hai hướng ngược nhau, và hướng thắng tùy vào $\alpha$. Khi báo cáo gốc không công bố $\alpha$, hãy ghi là chưa biết. Một giá trị "vừa phải" chỉ có nghĩa sau khi bạn đã biết thang của hai vế và thử trên tập validation.

## HF3.10 | Một lượt trả lời chưa phải một cuộc trò chuyện

Từ đầu bài, prompt $x$ được cho sẵn và $y$ là một câu trả lời trọn vẹn. Ngoài đời, câu trả lời của bạn làm người kia hỏi câu tiếp theo. Trợ lý trả lời cụt lủn có thể vẫn được điểm cao ở lượt này, rồi khiến người dùng phải hỏi lại ba lần. Tối ưu từng lượt trên những prompt đã ghi sẵn không nhìn thấy điều đó, vì chính policy đang làm đổi phân phối của câu hỏi sau. Muốn tối ưu cả cuộc trò chuyện, bạn phải nói rõ kéo dài bao nhiêu lượt, người dùng phản ứng ra sao, và công lao chia về lượt nào.

Dùng công cụ cũng tương tự. Kết quả công cụ trả về nằm chung chuỗi token với câu trả lời, nhưng nó do môi trường viết, không phải do mô hình chọn. Ta có thể gọi cả phiên là một chuỗi dài, miễn là tách đúng đâu là hành động, đâu là quan sát. [R12](lesson:rl-pomdp), [RM6](lesson:rm-process) và [A5](lesson:g6-agent) mở rộng theo hướng này. Nghiệm $qe^{r/\beta}$ của bài hôm nay là lời giải cho một lần chọn duy nhất, nó không thay được phương trình Bellman khi các lựa chọn nối tiếp nhau.

## HF3.11 | Ba câu hỏi khi thấy một con số KL

Thấy ai đó báo "KL bằng $0{,}02$", hãy hỏi ba câu. *Chiều nào?* Bài này dùng $\mathrm{KL}(\pi\,\|\,q)$. *Lấy mẫu từ đâu?* Các đoạn đầu và token tiếp theo đều phải do $\pi$ sinh ra. Dùng đoạn đầu của mô hình khác thì bạn đang đo một thứ khác. *Phân phối nào?* Softmax gốc, softmax đã chỉnh nhiệt độ và phân phối sau top-p là ba phân phối khác nhau.

Câu hỏi phụ là đơn vị. Log cơ số $e$ cho nats, log cơ số 2 cho bits, và $\mathrm{KL}_{\text{bits}}=\mathrm{KL}_{\text{nats}}/\ln2$. Muốn tổng phí không đổi thì $\beta_{\text{bits}}=\beta_{\text{nats}}\ln2$. Với $\beta_{\text{nats}}=1$, hệ số theo bits là khoảng $0{,}6931$. Ai đổi sang log cơ số 2 mà vẫn để hệ số bằng 1 thì đã lặng lẽ siết dây chặt hơn. Việc cộng hay lấy trung bình theo token lại là một thay đổi riêng, đừng gộp vào chuyện đổi đơn vị.

## HF3.12 | Vì sao được phép coi reward đã trừ KL là một hằng số?

Trong HF4 bạn sẽ thấy người ta tính reward đã trừ KL một lần, đóng băng, rồi huấn luyện như reward thường. Nhưng KL phụ thuộc vào $\pi$, sao lại đóng băng được? Ta lấy đạo hàm của $J$ xem. Đạo hàm của $\pi\log(\pi/q)$ theo $\pi$ là $\log(\pi/q)+1$. Số 1 ấy, nhân với $-\beta$, sinh thêm một số hạng, và gradient là $\mathbb E_\pi[(r-\beta\log(\pi/q)-\beta)\nabla\log\pi]$. Số hạng $-\beta$ ở cuối nhân với $\mathbb E_\pi[\nabla\log\pi]$. Mà các xác suất luôn cộng lại bằng 1, nên kỳ vọng ấy bằng đạo hàm của 1, tức là 0. Còn lại $\mathbb E_\pi[(r-\beta\log(\pi/q))\nabla\log\pi]$, đúng dạng "reward nhân hàm score" của R3, với reward đã trừ KL đứng ngoài đạo hàm.

:::slow Kiểm bằng hai câu trả lời
Cho $\pi(B)=0{,}6$, $\pi(A)=0{,}4$. Nâng logit của $B$ lên một chút thì $\log\pi(B)$ tăng với tốc độ $0{,}4$, còn $\log\pi(A)$ giảm với tốc độ $0{,}6$. Lấy trung bình theo $\pi$: $0{,}6\times0{,}4-0{,}4\times0{,}6=0$. Cộng cùng một số vào reward của mọi câu là cộng một bội của số 0 này, nên gradient đứng yên. Đó cũng là lý do trừ baseline ở F3 không làm lệch gradient.
:::

Kết quả này đúng tại chính policy đang được lấy mẫu. Khi batch do $\pi_{\text{old}}$ sinh ra, gradient khớp ở bước đầu tiên, lúc $\pi=\pi_{\text{old}}$. Sang epoch thứ hai, thứ ba, policy đã dịch đi và lại có thêm phép cắt, nên ta đang tối ưu một mục tiêu thay thế gần đúng. Cách khác là để KL thẳng trong loss và cho gradient chảy qua nó. Cách nào cũng được, nhưng đưa trọn KL vào cả reward lẫn loss là bạn đang **tính phí hai lần**. [PG4](lesson:pg-kl-gradients) so sánh kỹ hai con đường này.

## HF3.13 | Trừ một lần hay trừ mỗi token?

Ở HF3.6 ta nói cộng hằng số vào reward thì vô hại. Có người nghe vậy bèn trừ $0{,}1$ vào reward của **mỗi token**, nghĩ rằng cũng chỉ là một hằng số. Thử với hai câu cùng được điểm nhiệm vụ là 1, dài 2 và 5 token. Trừ một lần ở cuối thì cả hai còn $0{,}9$, vẫn hòa. Trừ mỗi token thì còn $1-0{,}1\times2=0{,}8$ và $1-0{,}1\times5=0{,}5$. Câu ngắn bỗng thắng. Bạn vừa tạo ra một sở thích mới về độ dài, theo công thức $R-cT$ khi $\gamma=1$. R13 và RM6 đã gặp chiều ngược lại, khi thưởng mỗi bước làm đường dài vượt lên.

Ngay cả khoản cộng một lần ở cuối cũng chỉ vô hại với lời giải lý tưởng. Trong huấn luyện thật, nó vẫn có thể ảnh hưởng tới phương sai của ước lượng, tới việc critic học nhanh hay chậm, tới phép cắt và chuẩn hóa. Còn nếu $\gamma<1$ và các câu dài ngắn khác nhau, khoản cộng ở cuối bị chiết khấu khác nhau nên cũng phụ thuộc độ dài. Mỗi lần đổi quy tắc tính reward, hãy tính lại tổng cho hai câu dài ngắn khác nhau như trên.

## HF3.14 | Giữ kỹ năng cũ: neo KL hay trộn dữ liệu cũ?

Sau RLHF, mô hình trả lời dễ mến hơn nhưng có thể quên vài thứ. Phản xạ đầu tiên là tăng $\beta$. Có điều, KL chỉ được đo trên những prompt bạn đưa vào. Mô hình có thể bám rất sát bản SFT trên prompt hội thoại mà vẫn trôi đi ở phần dịch thuật, nơi không ai đo. Trộn dữ liệu cũ thì làm việc khác: thêm loss likelihood trên một **nguồn dữ liệu khác**, chẳng hạn văn bản pretraining. InstructGPT dùng cách này dưới tên PPO-ptx và báo rằng nó giảm bớt một số chỗ thụt lùi trong thiết lập của họ. Tỉ lệ trộn của họ không phải con số vàng cho mọi mô hình.

Dùng cách nào thì cũng hãy ghi thang reward, mô hình tham chiếu, tỉ lệ prompt và $\beta$ theo thời gian, rồi kiểm từng kỹ năng bằng bài kiểm tra riêng. [KL1](lesson:kl-partitions) cho thấy vì sao KL trung bình nhỏ vẫn giấu được một sự cố hiếm, [SY1](lesson:sy-retention-evidence) bàn cách đo việc giữ kỹ năng cũ, và [RM5](lesson:rm-multiobjective) nói về những ràng buộc bắt buộc.

[[55 code]]
.title HF3 · Đổi đơn vị KL, kiểm gradient, tính phí token
.prompt Với $\pi=[0{,}4;\,0{,}6]$, $q=[0{,}5;\,0{,}5]$, hãy đoán KL lớn hay nhỏ, rồi đổi sang bits. Tự kiểm rằng bỏ số hạng $-\beta$ không làm gradient thay đổi. Sau đó thêm một câu thứ ba dài 10 token vào phần tính phí.
.explain KL khoảng $0{,}020$ nats hay $0{,}029$ bits, và hai cách tính phí cho cùng một số khi hệ số đổi đúng. Gradient đầy đủ và gradient đã bỏ $-\beta$ trùng nhau, khoảng $0{,}166$. Dấu dương nghĩa là vẫn nên tăng xác suất của $B$, khớp với nghiệm tối ưu $0{,}75$.
[[/]]

[[56 summary]]
.items
- Với số câu trả lời hữu hạn, nghiệm tối ưu là $q(y)e^{r(y)/\beta}$ chia cho tổng $Z$. Câu nào $q$ cho xác suất 0 thì nghiệm cũng cho 0.
- Một con số KL chỉ có nghĩa khi biết chiều, nơi lấy mẫu, phân phối và đơn vị. Mô hình tham chiếu cũng khác mô hình đã sinh dữ liệu.
- Coi reward đã trừ KL là hằng số cho gradient đúng tại policy đã sinh dữ liệu. Dùng lại batch nhiều epoch thì chỉ còn gần đúng.
- Cộng hằng số theo prompt không đổi lời giải, trừ phí mỗi token thì có. Neo KL và trộn dữ liệu cũ bảo vệ hai vùng khác nhau.
[[/]]

[[57 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[58 quiz]]
.qs
Q: $q=[1/2,1/2]$, reward $[0,\ln3]$ cho $A$ và $B$, $\beta=1$. Policy tối ưu cho $B$ xác suất bao nhiêu?
A) $1/2$
B) $1$
*C) $3/4$
D) $1/4$
>A) Đây là xác suất của tham chiếu, tức là như thể reward không có tác dụng gì. $B$ được cộng $\ln3$ nên trọng số của nó phải gấp ba.
>B) Dồn hết vào $B$ là nghiệm khi không có phí KL. Với $\beta=1$, phần reward được thêm ở đoạn cuối không bù nổi phí.
>D) Bạn đã lấy nhầm phần của $A$. Trọng số của $B$ là $\frac32$ trên tổng 2, còn $\frac12$ là của $A$.
E: Trọng số là $\frac12$ và $\frac12\times3=\frac32$. Chia cho tổng $2$ được $1/4$ cho $A$ và $3/4$ cho $B$. Dồn hết vào $B$ là lời giải khi bỏ phí KL; còn phí thì $A$ vẫn giữ lại một phần tư.
S: HF3.3

Q: Bạn nhân đôi reward và nhân đôi luôn $\beta$. Nghiệm tối ưu lý tưởng thay đổi ra sao?
*A) Giữ nguyên, vì cả mục tiêu chỉ nhân với 2
B) Gần tham chiếu hơn, vì phí KL tăng gấp đôi
C) Dồn vào câu điểm cao hơn, vì reward gấp đôi
D) Giữ nguyên, và xác suất Bradley–Terry cũng vậy
>B) Bạn mới tính một nửa. Phí gấp đôi thật, nhưng reward cũng gấp đôi, nên cán cân giữa hai bên không nghiêng.
>C) Điều này đúng nếu $\beta$ đứng yên. Ở đây $\beta$ cũng gấp đôi, nên $r/\beta$ và cả nghiệm vẫn như cũ.
>D) Vế đầu đúng. Bradley–Terry thì không có $\beta$ để bù: chênh 1 điểm thành chênh 2 điểm, xác suất từ $0{,}73$ lên $0{,}88$.
E: Nghiệm chỉ phụ thuộc $r/\beta$, mà tỉ số này không đổi. Xác suất Bradley–Terry thì vẫn đổi, vì nó nhìn hiệu điểm, và hiệu điểm đã gấp đôi.
S: HF3.6

Q: Sau nhiều vòng RLHF, bạn tính tỉ lệ của PPO cho batch vừa sinh. Mẫu số là xác suất của mô hình nào?
A) Bản SFT đứng yên dùng để tính phí KL
B) Mô hình đang học, sau bước vừa rồi
C) Mô hình của vòng lấy dữ liệu trước đó
*D) Mô hình đã sinh ra chính batch này
>A) Bản SFT là mốc để tính phí KL. Nó không viết ra batch này, nên chia cho nó thì tỉ lệ không còn đo độ trôi kể từ lúc lấy mẫu.
>B) Mô hình đang học nằm ở tử số. Đặt nó ở cả mẫu số thì tỉ lệ luôn bằng 1 và phép cắt chẳng còn gì để canh.
>C) Vòng trước đã sinh ra batch khác. Mẫu số phải đi cùng đúng batch đang dùng, nên mỗi lần lấy dữ liệu mới thì nó cũng đổi.
E: Tỉ lệ của PPO đo xem policy đã đổi bao nhiêu kể từ lúc lấy mẫu, nên phải chia cho nơi đã sinh mẫu. Bản SFT có việc khác là làm mốc tính phí KL. Hai mô hình trùng nhau lúc đầu nên nhầm ở vòng một không lộ ra, về sau mới sai.
S: HF3.4

Q: Trong log có một mẫu với $\log(\pi/q)$ âm, trong khi KL thì không bao giờ âm. Bạn nên hiểu thế nào?
A) Mã đã đảo tử số với mẫu số của tỉ số
*B) Bình thường, chỉ trung bình mới không âm
C) Mẫu này được sinh từ $q$, không phải từ $\pi$
D) Policy vừa tiến lại gần $q$ hơn vòng trước
>A) Đảo tử với mẫu cũng cho số âm, nhưng một số âm lẻ chưa đủ để kết tội mã. Mã đúng vẫn thường xuyên cho ra số âm như vậy.
>C) Mẫu sinh từ $\pi$ vẫn có thể là câu mà $q$ thích hơn, khi đó log-tỉ lệ âm. Con số này không cho biết ai đã sinh mẫu.
>D) Một mẫu lẻ không cho biết khoảng cách giữa hai phân phối. Muốn nói gần hay xa, phải lấy trung bình trên nhiều mẫu.
E: Mẫu do $\pi$ sinh vẫn có thể là câu mà $q$ cho xác suất cao hơn, và khi đó log-tỉ lệ âm. Chỉ trung bình theo $\pi$ mới chắc chắn không âm. Một số âm lẻ vì thế chưa cho biết mã sai hay mẫu lấy từ đâu.
S: HF3.5

Q: Biết $\mathrm{KL}_{\text{bits}}=\mathrm{KL}_{\text{nats}}/\ln2$ và $\beta_{\text{nats}}=1$. Chọn $\beta_{\text{bits}}$ nào để phí không đổi?
A) $1$
B) $\log_{10}2\approx0{,}3010$
*C) $\ln2\approx0{,}6931$
D) $1/\ln2\approx1{,}4427$
>A) Đổi sang bits thì con số KL lớn lên khoảng $1{,}44$ lần. Để nguyên hệ số 1 thì phí cũng tăng chừng ấy.
>B) Bạn đã dùng log cơ số 10. Bits dùng cơ số 2, và hệ số quy đổi từ nats là $\ln2$.
>D) Bạn đã quy đổi hệ số cùng chiều với KL. KL lớn lên thì hệ số phải nhỏ lại, tích của hai số mới giữ nguyên.
E: Cần $\beta_{\text{bits}}\,\mathrm{KL}_{\text{bits}}=\beta_{\text{nats}}\,\mathrm{KL}_{\text{nats}}$. KL tính bằng bits là con số lớn hơn, nên hệ số phải nhỏ lại, bằng cách nhân với $\ln2$. Chọn $1/\ln2$ là phóng to cả hệ số lẫn KL, và phí phình lên.
S: HF3.11

Q: Hai câu cùng điểm nhiệm vụ 1, dài 2 và 5 token. Trừ $0{,}1$ cho mỗi token. Reward cuối cùng của hai câu lần lượt là bao nhiêu?
A) $0{,}2$ và $0{,}5$
*B) $0{,}8$ và $0{,}5$
C) $0{,}9$ và $0{,}9$
D) $1$ và $1$
>A) $0{,}1\times2$ và $0{,}1\times5$ là khoản bị trừ. Còn phải lấy điểm nhiệm vụ 1 trừ đi nó.
>C) Bạn đã trừ một lần cho cả câu. Đề nói trừ ở mỗi token, nên câu 5 token bị trừ năm lần.
>D) Đây là điểm trước khi trừ phí. Khoản $0{,}1$ mỗi token phụ thuộc vào độ dài nên không thể bỏ qua như một hằng số chung.
E: $1-0{,}1\times2=0{,}8$ và $1-0{,}1\times5=0{,}5$, nên câu ngắn bỗng được ưu tiên. Cặp $0{,}2$ và $0{,}5$ mới là khoản phí, còn $0{,}9$ và $0{,}9$ là khi chỉ trừ một lần ở cuối. Hằng số chỉ vô hại khi mọi câu bị cộng cùng một lượng.
S: HF3.13

Q: Khi lấy gradient của $J$, vì sao số hạng $-\beta$ nhân với hàm score được bỏ đi?
*A) Vì trung bình của hàm score theo $\pi$ bằng 0
B) Vì $\beta$ là hằng số nên đạo hàm của nó bằng 0
C) Vì trung bình của $\log(\pi/q)$ theo $\pi$ bằng 0
D) Vì $\beta$ đã được gộp vào learning rate
>B) Ở đây $\beta$ đứng làm hệ số nhân, không đứng một mình để lấy đạo hàm. Số 5 cũng là hằng số, mà đạo hàm của $5x$ vẫn là 5.
>C) Trung bình của $\log(\pi/q)$ theo $\pi$ chính là KL, và nó chỉ bằng 0 khi hai phân phối trùng nhau.
>D) Learning rate nhân vào cả gradient, nó không xóa riêng một số hạng nào. Số hạng này tự bằng 0 khi lấy trung bình.
E: Các xác suất luôn cộng lại bằng 1, nên $\mathbb E_\pi[\nabla\log\pi]$ là đạo hàm của 1, tức bằng 0. Đúng là $\beta$ không đổi, nhưng ở đây nó là hệ số nhân với hàm score, nên riêng điều đó chưa làm số hạng biến mất.
S: HF3.12

Q: Câu trả lời của trợ lý làm người dùng đổi câu hỏi tiếp theo. Bạn vẫn tối ưu từng lượt trên bộ prompt ghi sẵn. Mục tiêu ấy bỏ sót điều gì?
A) Điểm của reward model cho lượt đang trả lời
B) Khoảng cách từ policy tới mô hình tham chiếu
C) Xác suất của mô hình đã sinh ra câu trả lời
*D) Tác động của policy lên các lượt hỏi sau
>A) Điểm của lượt đang trả lời có trong mục tiêu từng lượt, đó chính là thứ đang được tăng.
>B) Phí KL tới tham chiếu vẫn tính được ở mỗi lượt như thường. Thứ thiếu nằm ngoài lượt ấy.
>C) Xác suất lúc sinh mẫu được lưu cùng batch và dùng ở mẫu số của tỉ lệ. Tối ưu từng lượt vẫn có đủ con số này.
E: Policy làm đổi phân phối của những prompt sẽ gặp, còn bộ prompt ghi sẵn thì đứng yên. Muốn tối ưu cả cuộc trò chuyện, bạn phải mô hình hóa các lượt sau và phản ứng của người dùng. Ba thứ còn lại đều đã có mặt khi tối ưu từng lượt.
S: HF3.10

Q: Bạn chạy RLHF với phí KL so với bản SFT, chỉ tính trên prompt hội thoại. KL đo được rất nhỏ, vậy mà khả năng dịch thuật tụt hẳn so với bản SFT. Giải thích nào hợp lý nhất?
A) $\beta$ quá nhỏ nên policy rời xa bản SFT khi hội thoại
B) KL tính bằng bits nên con số trông nhỏ hơn thật
*C) KL chưa hề được đo trên các prompt dịch thuật
D) Bản SFT vốn dịch kém nên KL kéo policy về mức ấy
>A) Đề cho biết KL trên hội thoại rất nhỏ, vậy ở đó policy vẫn bám sát. Chỗ trôi đi là nơi không có ai đo.
>B) Đổi từ nats sang bits thì con số lớn lên khoảng $1{,}44$ lần. Đơn vị cũng không làm khả năng dịch tụt đi được.
>D) Đề nói dịch thuật tụt so với chính bản SFT. Nếu KL kéo policy về bản SFT ở phần dịch thì điểm phải gần bằng, không tụt.
E: KL chỉ giữ mô hình ở những prompt được đưa vào tính. Vùng dịch thuật không ai đo nên policy trôi đi mà con số vẫn đẹp. Trộn dữ liệu cũ tác động lên một vùng khác, vì thế tăng $\beta$ không thay được nó. Còn đổi sang bits thì con số lớn lên, không nhỏ đi.
S: HF3.14
[[/]]
