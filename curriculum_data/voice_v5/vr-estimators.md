@lesson vr-estimators | VR4 | Estimator cho RLVR: RLOO, ReMax, GRPO & Vai trò của Critic
@sig meaning.h3.p.p.formula.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.h3.p.p.quiz
@title
So với ai? Bốn cách chọn mốc: RLOO, GRPO, ReMax và critic
@short
Chọn mốc: RLOO, GRPO, ReMax, PPO
@lede
Bạn được 1 điểm. Thế là giỏi hay thường? Còn tùy những người khác được mấy điểm. RLOO, GRPO, ReMax và PPO khác nhau trước hết ở câu hỏi ấy: so với ai?
@studio
- Lấy bốn câu trả lời với điểm $[1,0,0,0]$. Giải thích cho người chưa học: điểm thưởng, advantage và loss thay thế khác nhau thế nào, mỗi thứ dùng để làm gì?
- Tự chứng minh advantage của RLOO bằng $G/(G-1)$ lần điểm trừ trung bình. Rồi chỉ ra chỗ lập luận về kỳ vọng cần giả định các câu được lấy mẫu độc lập.
- Bạn phải so PPO, GRPO và ReMax với cùng một túi tiền. Lượt sinh greedy, việc huấn luyện critic và việc sinh nhiều câu cho mỗi đề, bạn tính chi phí ra sao cho công bằng?
@body

[[0 meaning]]
.why Cùng một bảng điểm, đổi mốc so sánh là đổi gradient. Bài này cho bạn tự tính advantage của từng phương pháp trên một nhóm bốn câu, để khi ai đó nói "hai cách này tương đương", bạn biết hỏi tương đương dưới giả định nào.
.learn
- Suy ra vì sao trừ một mốc không phụ thuộc câu trả lời vẫn giữ nguyên gradient trung bình.
- Tính bằng tay advantage của RLOO, của điểm trừ trung bình nhóm và của GRPO có chuẩn hóa.
- Giải thích mốc greedy của ReMax và lý do phải ngắt gradient qua mốc.
- So PPO với GRPO qua cách ước lượng, mặt nạ, cách lấy trung bình, KL và chi phí.
.pre R3 về policy gradient và R4 về PPO; R10 về critic và GAE; chương 2 về GRPO; B7 về đạo hàm nhiều biến.
.next U8 và U19 vẽ bản đồ critic; U1 bàn về chuẩn hóa; VR5 đi vào rollout và cách lấy trung bình loss.
[[/]]

## VR4.1 | Trừ đi một mốc mà không làm lệch hướng

Trong [VR1](lesson:vr-foundations), phần thưởng nhân thẳng vào gradient của log-xác suất. Với điểm 0 và 1, câu đúng được đẩy lên, còn câu sai thì... không có gì xảy ra, vì nhân với 0. Sẽ hợp lý hơn nếu câu sai bị đẩy xuống. Cách làm là trừ đi một mốc: câu nào trên mốc thì tăng, dưới mốc thì giảm.

Trừ như vậy có làm sai mục tiêu không? Ta kiểm tra. Đặt $s(y)=\nabla_\theta\log\pi_\theta(y\mid x)$. Tổng xác suất của mọi câu trả lời luôn bằng 1, nên đạo hàm của tổng ấy bằng 0: $\sum_y\nabla_\theta\pi_\theta(y\mid x)=0$. Mẹo đạo hàm của log ở VR1.3 cho phép thay $\nabla_\theta\pi_\theta(y\mid x)$ bằng $\pi_\theta(y\mid x)\,s(y)$. Tổng trở thành trung bình của $s(y)$ theo chính policy, tức là $\mathbb E[s(y)\mid x]=0$.

Bây giờ nhân với một mốc $b(x)$ chỉ phụ thuộc đề bài. Nó là hằng số khi $x$ đã cố định, nên trung bình của $b(x)s(y)$ vẫn là 0. Phần trừ đi biến mất sau khi lấy trung bình:

[[4 formula]]
% công thức (giữ nguyên): \mathbb E[(r(x,y)-b(x))s(y)\mid x]=\mathbb E[r(x,y)s(y)\mid x]
.cap Trừ mốc hay không trừ mốc, gradient trung bình vẫn như nhau. Thứ thay đổi là độ dao động quanh trung bình ấy.
[[/]]

:::slow Câu đúng bị trừ điểm, sao tổng vẫn như cũ?
Lấy lại bài toán hai lựa chọn ở VR1, $p=0{,}2$. Theo logit $z$, score $s$ của câu đúng là $1-p=0{,}8$, của câu sai là $-p=-0{,}2$. Không trừ mốc, trung bình là $0{,}2\times1\times0{,}8=0{,}16$, câu sai góp 0. Trừ mốc $0{,}5$, câu đúng chỉ còn góp $0{,}2\times0{,}5\times0{,}8=0{,}08$. Nhưng câu sai bắt đầu lên tiếng: $0{,}8\times(-0{,}5)\times(-0{,}2)=0{,}08$. Cộng lại vẫn là $0{,}16$.
:::

Lập luận này dựa vào hai điều. Mốc không được phụ thuộc vào chính câu trả lời đang chấm. Và khi viết mã, mốc phải được coi là một con số cố định: nó có thể được tính từ $\theta$, nhưng ta ngắt gradient qua nó. Nếu để autodiff chạy xuyên qua mốc, một số hạng lạ sẽ chui vào mà phép suy ở trên không hề tính tới.

Vậy trước khi hỏi "dùng thuật toán gì", hãy tách ba lớp: mục tiêu muốn tối ưu, cách ước lượng gradient từ dữ liệu, và loss thay thế thật sự nằm trong mã. Ở bài này phần thưởng chỉ có ở cuối câu, không phụ thuộc tham số, và chưa có KL, để ta nhìn rõ riêng cái mốc.

[[5 anim]]
% scene=groupadv id=anim-vr-estimators-1
.lens RLOO và GRPO đều lấy mốc từ những câu cùng nhóm. Để ý xem câu đang chấm có tự góp mặt vào mốc của chính nó không.
[[/]]

[[6 conceptlab]]
% model=group id=vr-estimators-lab-1
.lens Kéo điểm thứ tư lại gần ba điểm kia. Độ lệch chuẩn co dần về 0, còn advantage đã chuẩn hóa thì sao?
[[/]]

## VR4.2 | RLOO: so với các bạn cùng nhóm, trừ mình ra

Lấy mốc ở đâu bây giờ? Nếu mỗi đề ta sinh $G\ge2$ câu trả lời, có một ý rất tự nhiên: mốc của câu $i$ là điểm trung bình của $G-1$ câu **còn lại**. Đó là RLOO, viết tắt của REINFORCE leave-one-out.

Vì sao phải bỏ câu $i$ ra? Vì ở mục trước, mốc không được phụ thuộc vào câu đang chấm. Khi các câu được sinh độc lập từ cùng một policy, điểm của những câu khác không mang thông tin gì về câu $i$, và điều kiện được thỏa. Nếu nhóm đến từ beam search, hay từ việc sinh nhiều rồi chọn vài câu tốt nhất, các câu không còn độc lập và lập luận này đổ.

[[9 formula]]
% công thức (giữ nguyên): A_i^{\mathrm{LOO}}=r_i-\frac{1}{G-1}\sum_{j\ne i}r_j=\frac{G}{G-1}(r_i-\bar r)
.cap Vế giữa là định nghĩa. Vế phải cho thấy chỉ cần lấy điểm trừ trung bình cả nhóm rồi nhân với $G/(G-1)$.
[[/]]

Vế phải ra từ một phép thay. Tổng điểm cả nhóm là $G\bar r$, nên tổng điểm của các câu còn lại là $G\bar r-r_i$. Thay vào vế giữa rồi quy đồng: $\frac{(G-1)r_i-(G\bar r-r_i)}{G-1}=\frac{G\,r_i-G\bar r}{G-1}$.

Thử với $G=4$ và điểm $[1,0,0,0]$. Trung bình nhóm là $0{,}25$, nên điểm trừ trung bình là $[0{,}75;\,-0{,}25;\,-0{,}25;\,-0{,}25]$. Còn RLOO: câu đúng so với ba câu 0 điểm, được $1-0=1$. Mỗi câu sai so với nhóm có một câu đúng, được $0-1/3=-1/3$. Hai dãy số tỉ lệ với nhau, hệ số đúng bằng $4/3$.

Có thể bạn hỏi: lấy trung bình cả nhóm (có tính cả mình) thì sai à? Khi đó $1/G$ của mốc là điểm của chính bạn, nên bạn tự trừ mất $1/G$ tín hiệu của mình. Gradient trung bình bị nhân với $(G-1)/G$, tức hơi nhỏ hơn, còn hướng vẫn đúng. Điều này nói về kỳ vọng, dưới các giả định ở trên. Hai lần huấn luyện thật bằng hai cách vẫn có thể cho hai bộ trọng số khác nhau.

Bài gốc trình bày RLOO cho RLHF. Thay nguồn điểm bằng verifier thì phép tính mốc giữ nguyên, còn các chi tiết cài đặt khác vẫn phải kiểm tra lại.

## VR4.3 | GRPO: chia thêm cho độ lệch chuẩn

GRPO cũng lấy điểm trừ trung bình nhóm, nhưng sau đó chia cho độ lệch chuẩn của nhóm, rồi đưa vào một loss có tỉ số xác suất và clipping (hai thứ này để dành cho VR4.6).

Vẫn nhóm $[1,0,0,0]$. Phương sai là $(0{,}75^2+3\times0{,}25^2)/4=3/16$, nên độ lệch chuẩn là $\sqrt3/4$. Chia ra ta được $[\sqrt3;\,-1/\sqrt3;\,-1/\sqrt3;\,-1/\sqrt3]$. Đây là kết quả khi chia phương sai cho $G$ và không cộng $\epsilon$. Thư viện chia cho $G-1$ hoặc cộng $\epsilon$ vào mẫu số sẽ ra số khác, nên khi so kết quả hãy ghi rõ quy ước nào.

Bước chia trông vô hại, nhưng nó làm một việc mà RLOO không làm. Độ lệch chuẩn thay đổi theo từng đề, nên mỗi đề bị nhân với một hệ số riêng, và hệ số ấy lại phụ thuộc vào chính những câu vừa bốc được. Do đó đẳng thức đẹp của RLOO ở mục trước **không** cho phép ta nói rằng GRPO có chuẩn hóa vẫn ước lượng không chệch gradient của phần thưởng gốc.

Còn một trường hợp biên: cả nhóm cùng điểm. Tử số bằng 0, mẫu số cũng bằng 0, và nếu không phòng trước bạn sẽ nhận NaN. Quy ước thường dùng là cho advantage bằng 0. Nhóm ấy không dạy gì qua phần thưởng, dù số hạng KL hay entropy (nếu có) vẫn có thể tạo gradient.

## VR4.4 | ReMax: so với chính mình lúc không mạo hiểm

RLOO và GRPO cần sinh nhiều câu cho mỗi đề. ReMax hỏi một câu khác: nếu mô hình trả lời theo kiểu greedy, luôn chọn token có xác suất cao nhất, nó được mấy điểm? Điểm ấy làm mốc cho câu lấy mẫu ngẫu nhiên.

Mốc này thỏa điều kiện ở mục đầu, vì câu greedy do policy hiện tại và quy tắc phá hòa quyết định, không liên quan tới câu ngẫu nhiên đang chấm. Khi viết loss nhớ ngắt gradient qua nó. Bạn không phải huấn luyện một critic, nhưng phải trả thêm một lượt sinh và chấm cho câu greedy, nên hãy tính khoản đó vào chi phí.

Với điểm 0 và 1, có hai tình huống:

- Greedy sai (mốc 0): câu đúng được $+1$, câu sai được $0$. Mô hình học từ câu nó may mắn làm đúng.
- Greedy đúng (mốc 1): câu đúng được $0$, câu sai được $-1$. Mô hình học bằng cách tránh những lần lấy mẫu trượt.

Vậy khi greedy đã đúng, việc học chưa dừng lại. Cũng đừng nghĩ cứ có mốc là phương sai giảm. Phép suy ở mục đầu chỉ bảo đảm gradient trung bình không đổi. Độ dao động có thể giảm hoặc tăng tùy phân phối, và cách duy nhất để biết là đo.

:::far Mốc là một control variate
Thống kê có một mẹo cũ: muốn bớt nhiễu thì trừ đi một đại lượng đã biết trung bình. [MC1](lesson:mc-design) gọi nó là control variate, và ở đây nó là $b(x)s(y)$, trung bình 0. Nhìn vậy, "mốc nào tốt nhất" thành một bài toán có lời giải: ở đồng xu $p=0{,}2$, [PG3](lesson:pg-group-statistics) tính ra mốc $0{,}8$, chứ không phải điểm trung bình $0{,}2$. Điều kiện cũng lộ ra. Trung bình của $s$ chỉ bằng 0 khi mẫu đến từ chính policy đang tính gradient; [FN4](lesson:fn-score-centering) xem chuyện gì xảy ra khi nó lệch.
:::

## VR4.5 | Vậy còn cần critic không?

Đã có ba cách lấy mốc mà không cần mạng nơ-ron nào thêm, PPO với critic có vẻ thừa. Nhưng critic làm được một việc mà ba cách kia không làm: nó nhìn phần câu trả lời đã viết và ước lượng phần thưởng sắp tới, nên có thể cho **mỗi vị trí** một mốc riêng. Cùng với GAE, nó trải tín hiệu theo thời gian. RLOO, GRPO và ReMax chỉ có một mốc chung cho cả câu.

Với một bài toán ngắn, sự khác biệt có thể nhỏ. Với một nhiệm vụ nhiều lượt gọi công cụ, biết được mình bắt đầu sai từ lượt nào rất đáng giá. Vì vậy phần thưởng kiểm chứng được không làm critic trở nên vô ích; đây vẫn là bài toán cân giữa chi phí, độ chệch và phương sai. Bạn có thể đọc thêm [Actor–Critic và GAE](lesson:rl-actor-critic) và [bản đồ critic](lesson:u-critic-map).

Một cảnh báo cho lúc làm thí nghiệm. Khi viết "chỉ đổi cách tính advantage", bạn phải chắc rằng mọi thứ khác giữ nguyên: mặt nạ, chiết khấu, cách xử lý câu bị cắt, chỗ đặt KL, số vòng dùng lại dữ liệu, và cả cách lấy trung bình loss (theo câu hay theo token cho trọng số khác nhau). So một bản PPO có sẵn với một bản GRPO có sẵn thì gần như chắc chắn nhiều thứ trong danh sách này đã đổi cùng lúc.

## VR4.6 | Clipping giữ được gì, không giữ được gì?

Chọn mốc xong, trong loss của PPO và GRPO vẫn còn một bộ phận không liên quan gì tới mốc. Dữ liệu được sinh bởi policy cũ $\pi_{\text{old}}$, còn ta đang cập nhật $\pi_\theta$. Muốn dùng mẫu của người này để tính trung bình cho người kia, ta nhân mỗi token với tỉ số $\pi_\theta/\pi_{\text{old}}$, trong mã viết là $\exp(\log\pi_\theta-\log\pi_{\text{old}})$. Đây là trọng số của importance sampling ở [PB2](lesson:pb-moments), áp cho từng token.

Tỉ số quá lớn hay quá nhỏ thì phép mượn mẫu ấy không còn đáng tin. PPO và GRPO cắt tỉ số ấy trong một khoảng quanh 1: khi token đã được đẩy đủ xa, loss không thưởng thêm cho việc đẩy tiếp nữa.

Nhiều người hiểu nó như một hàng rào: xác suất không thể ra khỏi khoảng đã chọn. Nhưng clipping chỉ tắt động lực của từng số hạng. Token khác dùng chung tham số vẫn có thể kéo token này đi tiếp, và một bước optimizer vẫn có thể nhảy qua ngưỡng. Lặp nhiều epoch, batch nhỏ, hay bộ sinh khác bộ huấn luyện đều có thể làm policy trôi khá xa. Vì vậy hãy theo dõi tỉ lệ token bị cắt, một phép đo KL được định nghĩa rõ, và độ cũ của dữ liệu.

Bài tập trước khi mở mã: đổi điểm thành $[1,1,0,0]$, tự tính trung bình, độ lệch chuẩn và RLOO. Quan hệ tỉ lệ nào còn giữ? So với nhóm $[1,0,0,0]$, hệ số chuẩn hóa đã đổi ra sao?

[[23 code]]
.title VR4 · Một nhóm điểm, bốn cách tính advantage
.prompt Tính tay cho nhóm $[1,0,0,0]$ rồi $[1,1,0,0]$: điểm trừ trung bình, RLOO, GRPO chuẩn hóa, và ReMax khi greedy được 0 hoặc 1 điểm. Đoán xem nhóm $[1,1,1,1]$ cho gì ở mỗi cách. Cách nào vẫn còn tín hiệu khi cả nhóm cùng điểm, và vì sao?
.explain Nhóm $[1,1,0,0]$ cho RLOO $\pm2/3$ và GRPO $\pm1$. Nhóm $[1,1,1,1]$ cho toàn 0 ở ba cách đầu, riêng ReMax cho 1 khi greedy sai, vì mốc của nó nằm ngoài nhóm. Mã chỉ tính advantage của một batch. Phương pháp nào học nhanh hơn thì phải huấn luyện thật với nhiều seed mới biết.
[[/]]

[[24 summary]]
.items
- Mốc không phụ thuộc câu đang chấm và đã ngắt gradient thì không làm đổi gradient trung bình.
- RLOO bằng $G/(G-1)$ lần điểm trừ trung bình nhóm. Chia thêm cho độ lệch chuẩn thì mỗi đề có một hệ số ngẫu nhiên riêng, và phép suy ấy không còn dùng được.
- Phần thưởng kiểm chứng được vẫn không thay cho mặt nạ đúng, việc hiệu chỉnh khi policy đã đổi, hay một critic ở những nhiệm vụ dài.
[[/]]

[[25 reflist]]
[[/]]

## VR4.7 | Học cùng video của Nathan Lambert

Buổi giảng về động lực và toán học của RL đi lại đúng phép suy ở mục đầu. Trước khi xem, hãy viết ra giấy: với $G$ cố định, RLOO bằng bao nhiêu lần điểm trừ trung bình nhóm?

[[28 reflist]]
[[/]]

Khi xem tới phần baseline, hãy bấm dừng và tự nói ra hai điều kiện để gradient trung bình không đổi, rồi mới nghe tiếp.

Muốn đi xa hơn, [PG3](lesson:pg-group-statistics) tìm mốc làm phương sai nhỏ nhất, xét kỹ trường hợp $G=2$ và tính xác suất để một nhóm có cả đúng lẫn sai. [PG5](lesson:pg-weighting) nối các thống kê theo nhóm với cách gộp cả batch.

## VR4.8 | Đặt ba dãy số cạnh nhau

Gom lại những gì đã tính cho nhóm $[1,0,0,0]$ với trung bình $1/4$:

- Điểm trừ trung bình: $[3/4,\,-1/4,\,-1/4,\,-1/4]$.
- RLOO: $[1,\,-1/3,\,-1/3,\,-1/3]$.
- GRPO, chia cho độ lệch chuẩn $\sqrt3/4$: $[\sqrt3,\,-1/\sqrt3,\,-1/\sqrt3,\,-1/\sqrt3]$.

Ba dãy cùng hướng, chỉ khác độ dài. Nhìn thế dễ kết luận ba phương pháp là một. Giờ thêm nhóm thứ hai, $[1,1,0,0]$, với độ lệch chuẩn $1/2$. Với RLOO, hệ số so với điểm trừ trung bình vẫn là $4/3$ ở cả hai nhóm. Với GRPO, hệ số là $4/\sqrt3\approx2{,}31$ ở nhóm đầu và $2$ ở nhóm sau. Vậy GRPO dành thêm trọng số cho đề chỉ có một câu đúng. Sự khác nhau chỉ lộ ra khi có **từ hai nhóm** trở lên.

Trong thực tế còn các tầng phía sau. Nhân advantage với một hằng số dương thì trong một batch cố định, số hạng nào bị clip vẫn bị clip. Nhưng tỉ lệ giữa phần thưởng và KL đã đổi, việc cắt chuẩn gradient có thể kích hoạt khác đi, và trạng thái optimizer cũng khác. Nếu muốn quy công cho riêng cách tính advantage, hãy giữ cùng ngân sách và đổi từng thứ một. [GR1](lesson:gr-group-design) đi tiếp từ hai nhóm cụ thể tới kỳ vọng theo phân phối nhị thức.

[[34 quiz]]
.qs
Q: Nhóm bốn câu có điểm $[1,1,0,0]$. Advantage theo RLOO của một câu đúng là bao nhiêu?
A) $1/2$
*B) $2/3$
C) $1$
D) $3/4$
>A) Bạn đã trừ trung bình cả nhóm, có tính cả câu đang chấm. RLOO bỏ câu ấy ra, nên mốc là trung bình của ba câu còn lại, tức $1/3$.
>C) Bạn đã chia thêm cho độ lệch chuẩn của nhóm, bằng $1/2$. Đó là GRPO. RLOO chỉ trừ mốc, không chia.
>D) Bạn cộng điểm của ba câu còn lại nhưng lại chia cho $G=4$. Đã bỏ một câu ra thì phải chia cho $G-1=3$.
E: Ba câu còn lại có điểm $1,0,0$, trung bình $1/3$, nên $1-1/3=2/3$. Kiểm lại bằng công thức: điểm trừ trung bình nhóm là $1/2$, nhân $G/(G-1)=4/3$ ra $2/3$. Con số $1/2$ xuất hiện khi câu đang chấm góp mặt vào mốc của chính nó.
S: VR4.2

Q: Bạn đang viết loss và cần một mốc $b$. Mốc nào dưới đây giữ nguyên gradient trung bình?
A) Trung bình cả nhóm, tính cả câu đang chấm, đã ngắt gradient
B) Một mốc tính từ $\theta$, để autodiff chạy xuyên qua nó
*C) Điểm của câu greedy theo policy hiện tại, đã ngắt gradient
D) Trung bình các câu khác trong một nhóm sinh bằng beam search
>A) Câu đang chấm góp mặt vào mốc của chính nó, nên mốc phụ thuộc câu ấy. Gradient trung bình bị nhân với $(G-1)/G$: hướng còn đúng nhưng độ lớn đã đổi.
>B) Khi autodiff chạy qua mốc, đạo hàm của mốc chui vào loss thành một số hạng lạ. Phép suy $\mathbb E[b(x)s(y)\mid x]=0$ không hề tính tới số hạng ấy.
>D) Beam search sinh các câu phụ thuộc nhau, nên điểm của câu khác mang thông tin về câu đang chấm. Điều kiện độc lập mà RLOO cần đã mất.
E: Mốc phải không phụ thuộc câu đang chấm và phải là hằng số trong loss. Câu greedy do policy hiện tại quyết định, không dính gì tới câu lấy mẫu, nên thỏa cả hai điều kiện. Lấy trung bình cả nhóm nghe rất giống RLOO, nhưng đã để câu đang chấm tự góp vào mốc của mình.
S: VR4.1

Q: GRPO chia điểm trừ trung bình cho độ lệch chuẩn của nhóm. Kết quả có còn là ước lượng không chệch cho gradient của phần thưởng gốc không?
*A) Không chắc, vì mẫu số đổi theo chính các câu vừa bốc
B) Còn, vì nó chỉ là RLOO nhân thêm một hằng số dương
C) Còn, vì độ lệch chuẩn chỉ phụ thuộc đề bài $x$
D) Còn, miễn là ta ngắt gradient qua độ lệch chuẩn
>B) Hệ số $G/(G-1)$ của RLOO là hằng số. Hệ số của GRPO là $1/\text{std}$, đổi theo từng nhóm, nên mỗi đề bị nhân với một số ngẫu nhiên khác nhau.
>C) Độ lệch chuẩn được tính từ chính $G$ câu vừa bốc, kể cả câu đang chấm. Nó không phải một mốc chỉ theo $x$ như $b(x)$.
>D) Ngắt gradient chỉ bỏ đi số hạng đạo hàm qua mẫu số. Trọng số ngẫu nhiên $1/\text{std}$ nhân vào từng nhóm vẫn còn nguyên.
E: Đẳng thức của RLOO chỉ nói về điểm trừ trung bình nhân với hệ số cố định $G/(G-1)$. Chia cho độ lệch chuẩn là nhân mỗi nhóm với một số tính từ chính mẫu vừa bốc, nên phép suy không chệch không dùng được nữa. Trong một nhóm, GRPO trông như RLOO nhân hằng số; sang nhóm khác, hằng số ấy đã đổi.
S: VR4.3

Q: Câu greedy được 1 điểm. Bốn câu lấy mẫu cho cùng đề được $[1,0,0,0]$. Theo ReMax, advantage của một câu lấy mẫu bị 0 điểm là bao nhiêu?
A) $-1/4$
B) $-1/3$
C) $0$
*D) $-1$
>A) Bạn đã trừ trung bình của bốn câu lấy mẫu. Mốc của ReMax là điểm của câu greedy, không phải trung bình nhóm.
>B) Đó là mốc của RLOO, tức trung bình ba câu còn lại. ReMax không cần nhóm: nó so mỗi câu với câu greedy.
>C) Greedy đã đúng không có nghĩa là hết học. Câu lấy mẫu trượt vẫn kém mốc 1 điểm nên vẫn bị đẩy xuống.
E: ReMax lấy điểm câu greedy làm mốc, nên câu 0 điểm được $0-1=-1$. Mô hình học bằng cách bớt những lần lấy mẫu trượt, dù cách trả lời greedy đã đúng. Ba câu lấy mẫu còn lại không đổi gì ở đây.
S: VR4.4
[[/]]
