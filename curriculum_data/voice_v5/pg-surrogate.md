@lesson pg-surrogate | PG1 | Từ Expected Return tới PPO Surrogate: Performance Difference, Occupancy & Local Gradient
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.formula.p.p.h3.p.p.p.h3.p.p.h3.p.code.summary.reflist.h3.p.p.h3.p.p.quiz
@title
PPO tối ưu một bản thay thế của return: đúng ở đâu, sai ở đâu?
@short
Từ return tới surrogate của PPO
@lede
PPO không tối ưu thẳng phần thưởng của policy mới. Nó tối ưu một đại lượng khác, tính được từ dữ liệu cũ. Khi nào hai thứ này đi cùng nhau, và khi nào một bên tăng mà bên kia lại giảm?
@studio
- Giải thích cho một người bạn: đẳng thức chính xác lấy trung bình trên những trạng thái nào, còn surrogate lấy trung bình trên những trạng thái nào?
- Tự suy $J-L=(x-1/2)(u-1/2)$ cho cây hai bước, rồi tìm một cặp $x,u$ khác khiến surrogate tăng mà return giảm.
- Lấy một batch PPO thật và ghi ra từng bước xấp xỉ, đi từ return của policy mới tới con số loss trên màn hình.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Rollout rất đắt, nên ai cũng muốn dùng lại một batch cho nhiều bước cập nhật. Nhân thêm tỉ số xác suất hành động giúp làm được điều đó, nhưng chỉ sửa một nửa vấn đề: nó sửa cách chọn hành động, còn nơi policy đi tới thì vẫn tính theo policy cũ. Bài này cho bạn thấy cái nửa còn thiếu ấy bằng một cây nhỏ tính tay được.
.learn
- Suy đẳng thức chênh lệch return giữa hai policy bằng cách cộng dồn và triệt tiêu.
- Phân biệt phân phối trạng thái của policy mới với phân phối cũ bị đóng băng trong surrogate.
- Tính một cây hai bước mà surrogate tăng trong khi return giảm.
- Phân biệt tỉ số của một hành động, của cả đoạn đầu và của cả quỹ đạo, cùng điều kiện để chúng dùng được.
.pre R2 về $V$, $Q$ và advantage; R3 về policy gradient; R4 giới thiệu PPO; F1 về importance weight; CA1 về xấp xỉ bằng đường thẳng. Đọc thêm R14 nếu bạn muốn so với bài toán đánh giá policy từ dữ liệu cũ.
.next PG2 bàn về phép cắt tỉ số; MR2 và KD2 gặp lại chuyện phân phối trạng thái trong distillation.
[[/]]

## PG1.1 | Dùng lại một batch, cái giá là gì?

Ở [R3](lesson:rl-pg), policy gradient cho ta hướng đi để tăng return kỳ vọng. Theo đúng lý thuyết, đi một bước xong là phải vứt batch và sinh rollout mới, vì policy đã đổi. Với một LLM, làm thế thì quá phí.

PPO muốn dùng lại batch cũ qua nhiều bước cập nhật, và nó nhân mỗi hành động với tỉ số xác suất mới trên cũ để bù. Tỉ số ấy chính là importance weight ở [F1](lesson:g1-prob): mẫu lấy từ phân phối này, trung bình tính cho phân phối kia. Nghe có vẻ đủ rồi. Nhưng nếu đủ thì loss trên batch cũ đã bằng đúng return của policy mới, và ở PG1.4 bạn sẽ thấy một ví dụ mà hai số ấy đi ngược chiều nhau. Cách đi của bài là bắt đầu từ một đẳng thức chính xác, rồi xem PPO bỏ bớt cái gì.

Để ký hiệu gọn, ta xét một nhiệm vụ có $H$ bước, trạng thái đầu và môi trường không phụ thuộc policy, return là tổng reward không chiết khấu. Trạng thái $s_t$ có thể chứa cả lịch sử, chẳng hạn toàn bộ đoạn chữ LLM đã viết, nên ta không cần giả vờ một quan sát đơn lẻ là đủ.

Gọi $\mu$ là policy cũ, $\pi$ là policy mới. $V_t^\mu$ và $Q_t^\mu$ là giá trị tính dưới policy cũ, và advantage $A_t^\mu=Q_t^\mu-V_t^\mu$ cho biết hành động này hơn mức trung bình của $\mu$ bao nhiêu.

Mọi kỳ vọng trong bài là kỳ vọng thật; chuyện batch hữu hạn và critic gần đúng để sau.

[[5 anim]]
% scene=trust id=anim-pg-surrogate-1
.lens Cùng một độ dịch logit, KL tăng nhanh hay chậm tùy điểm xuất phát. Surrogate chỉ đáng tin khi policy mới còn ở gần policy cũ, và KL là cách đo chữ "gần" ấy.
[[/]]

[[6 conceptlab]]
% model=ppo id=pg-surrogate-lab-1
.lens Lab này xem một mẫu của PPO. Đổi dấu advantage rồi kéo tỉ số xác suất ra khỏi hai biên cắt, và đoán trước lúc nào mục tiêu thôi thay đổi. PG2 sẽ giải thích kỹ phần cắt.
[[/]]

## PG1.2 | Policy mới hơn policy cũ bao nhiêu?

Cho policy mới $\pi$ chạy, và nhờ policy cũ làm giám khảo ở mỗi bước: "nếu là tôi thì từ đây trung bình được bấy nhiêu, còn hành động anh vừa chọn hơn hay kém mức ấy?" Đó chính là $A_t^\mu$. Nếu cộng mọi lời nhận xét dọc đường đi của $\pi$, ta được đúng phần $\pi$ hơn $\mu$. Lý do như sau.

$Q_t^\mu$ là reward vừa nhận cộng giá trị của nơi tới tiếp, tính trung bình. Trừ $V_t^\mu$ đi, trung bình của advantage bằng trung bình của $r_t+V_{t+1}^\mu(s_{t+1})-V_t^\mu(s_t)$. Cộng qua mọi bước, $V_1^\mu$ xuất hiện một lần với dấu cộng và một lần với dấu trừ nên biến mất, $V_2^\mu$ cũng vậy, cứ thế tới cuối. Chỉ còn tổng reward, giá trị ở bước kết thúc (bằng 0), và $-V_0^\mu(s_0)$. Tổng reward trung bình là return của $\pi$; trung bình của $V_0^\mu$ là return của $\mu$. Vậy ta có:

[[9 formula]]
% công thức (giữ nguyên): J(\pi)-J(\mu)=\mathbb E_{\tau\sim\pi}\left[\sum_{t=0}^{H-1}A_t^\mu(s_t,a_t)\right]
.cap Policy mới hơn policy cũ đúng bằng tổng advantage của $\mu$, cộng dọc theo những quỹ đạo do $\pi$ đi.
[[/]]

:::slow Các giá trị ở giữa đi đâu mất?
Lấy hai bước, bỏ qua may rủi. Policy cũ định giá điểm xuất phát là 3, điểm giữa đường là 5. Policy mới nhận reward 1 rồi 2. Nhận xét ở bước một: $1+5-3=3$. Nhận xét ở bước hai: $2+0-5=-3$. Cộng lại bằng 0, đúng bằng tổng reward $1+2$ trừ đi 3 điểm mà policy cũ chờ đợi. Con số 5 được cộng ở bước một và bị trừ lại ở bước hai, nên nó lớn nhỏ ra sao cũng không ảnh hưởng.
:::

Hãy để ý ký hiệu dưới dấu kỳ vọng: $\tau\sim\pi$. Muốn dùng đẳng thức này, bạn phải đi trên những quỹ đạo của policy mới, thứ mà ta chưa có. Đây là phiên bản hữu hạn, không chiết khấu, của đẳng thức chênh lệch return mà TRPO dựa vào.

Với bài toán vô hạn có chiết khấu, bạn phải mang theo hệ số chiết khấu và cách định nghĩa phân phối trạng thái tương ứng. Khi một episode bị cắt giữa chừng, giá trị ở cuối cũng không còn bằng 0; [R10](lesson:rl-actor-critic) đã xử lý chuyện ấy, còn ở đây mọi episode đều kết thúc trọn vẹn.

## PG1.3 | Bước xấp xỉ: đóng băng nơi policy đi tới

Đẳng thức vừa rồi đòi quỹ đạo của $\pi$, còn ta chỉ có rollout của $\mu$. Gọi $d_t^\mu$ là phân phối của trạng thái ở bước $t$ khi $\mu$ chạy. Surrogate làm một việc đơn giản: ở mỗi bước, nó lấy trạng thái từ $d_t^\mu$ thay vì $d_t^\pi$, nhưng vẫn tính hành động theo $\pi$. Phần hành động thì sửa được bằng tỉ số $\rho_t=\pi(a_t\mid s_t)/\mu(a_t\mid s_t)$, miễn là $\mu$ có xác suất dương với mọi hành động mà $\pi$ có thể chọn. Cộng thêm $J(\mu)$ để hai bên khớp nhau tại policy cũ, ta được:

[[13 formula]]
% công thức (giữ nguyên): L_\mu(\pi)=J(\mu)+\sum_t\mathbb E_{s_t\sim d_t^\mu,\ a_t\sim\mu}\left[\rho_t A_t^\mu(s_t,a_t)\right]
.cap Trạng thái và hành động đều lấy từ policy cũ. Tỉ số $\rho_t$ chỉ sửa phần hành động.
[[/]]

Tỉ số $\rho_t$ đổi trọng số của hành động tại một trạng thái đã tới. Nó không đổi được khả năng tới trạng thái ấy.

Surrogate vẫn dùng được là vì ở ngay tại $\pi=\mu$, nó có cùng gradient với return thật. Khi lấy đạo hàm return, có một phần đến từ việc phân phối trạng thái thay đổi, và phần đó nhân với advantage trung bình tại mỗi trạng thái. Khi $\pi$ còn trùng với $\mu$, advantage trung bình ấy bằng 0, vì $V$ chính là trung bình của $Q$ theo $\mu$. Cả phần ấy vì thế biến mất. Hai đường cong tiếp xúc nhau tại policy cũ, và càng đi xa chúng càng tách ra. Chữ "cục bộ" hay gắn với surrogate là vì vậy.

Một trainer thật còn thêm nhiều phép thay thế nữa. Advantage chính xác được thay bằng ước lượng từ critic hay GAE, có sai lệch và nhiễu riêng. Chia theo độ dài câu, chuẩn hóa theo độ lệch chuẩn của nhóm, cắt tỉ số: mỗi thao tác lại sửa mục tiêu thêm một chút. Khi đọc mã, hãy đánh dấu từng chỗ thay. Đẳng thức ở PG1.2 nói về đại lượng ban đầu, nó không bảo đảm cho cả dây chuyền phía sau.

## PG1.4 | Một cái cây đủ nhỏ để thấy surrogate sai

"Tiếp xúc rồi tách ra" vẫn còn là lời nói. Ta dựng một nhiệm vụ nhỏ để đo xem hai bên tách nhau bao nhiêu. Bước một, policy chọn Go với xác suất $x$, hoặc Stop và nhận 0 điểm. Nếu Go, nó tới bước hai: chọn Success với xác suất $u$ và được 1 điểm, hoặc Fail và được 0. Chỉ có một đường ăn điểm là Go rồi Success, nên $J=xu$.

Policy cũ có $x=u=1/2$, return là $1/4$. Giá trị ở bước hai là $1/2$, vậy đi Go đáng $1/2$ còn trung bình ở gốc là $1/4$. Suy ra advantage ở gốc là $+1/4$ cho Go và $-1/4$ cho Stop; ở bước hai là $+1/2$ cho Success và $-1/2$ cho Fail.

Tính surrogate cho policy mới. Gốc luôn được ghé, nên nó đóng góp $x/4-(1-x)/4=x/2-1/4$. Bước hai thì policy cũ chỉ ghé với xác suất $1/2$, và surrogate cứ dùng con số ấy: đóng góp là $(1/2)(u-1/2)$.

Cộng thêm $J_{\text{old}}=1/4$, ta được $L_{\text{old}}=(x+u)/2-1/4$. So với return thật $xu$, chênh lệch là $J-L_{\text{old}}=(x-1/2)(u-1/2)$. Nếu chỉ một trong hai xác suất thay đổi, surrogate vẫn đúng tuyệt đối. Nó sai khi cả hai cùng đổi, vì lúc đó tần suất ghé bước hai và chất lượng ở bước hai cùng khác trước.

Giờ chọn $x=0{,}9$, $u=0{,}2$. Surrogate bằng $(0{,}9+0{,}2)/2-0{,}25=0{,}30$, cao hơn mốc $0{,}25$: "policy tốt lên rồi!" Return thật bằng $0{,}9\times0{,}2=0{,}18$, thấp hơn mốc. Chuyện gì đã xảy ra? Policy mới lao vào bước hai nhiều hơn hẳn, đúng cái chỗ nó vừa trở nên kém đi, còn surrogate vẫn tính như thể bước hai chỉ được ghé một nửa số lần.

Ví dụ này cho thấy đẩy surrogate đi xa không kiểm soát thì có thể hại. Phép cắt của PPO và các phương pháp vùng tin cậy ra đời để ghìm bước đi lại, và chính chúng cũng có giới hạn mà [PG2](lesson:pg-clipping) sẽ chỉ ra.

:::far Surrogate là mặt phẳng tiếp xúc
Hàm $J=xu$ có độ dốc $1/2$ theo mỗi biến tại $(1/2,1/2)$. Dựng mặt phẳng tiếp xúc ở đó, ta được $1/4+(x-1/2)/2+(u-1/2)/2$, đúng bằng $L_{\text{old}}$. Phần sai là tích của hai độ lệch, nhỏ bậc hai như phần $h^2$ ở [CA1](lesson:ca-limits). [CS1](lesson:cs-ablation-design) gọi đúng loại số hạng này là *tương tác*: tác dụng của hai thay đổi cùng lúc trừ đi tổng tác dụng của từng thay đổi. Với nhiệm vụ ba bước, bạn đoán có thêm những số hạng nào?
:::

## PG1.5 | Ba loại tỉ số, ba việc khác nhau

Phần sai đến từ xác suất tới bước hai, nên câu hỏi tự nhiên là có sửa luôn được nó không. Trong cây trên, tỉ số tại bước hai chỉ đổi Success/Fail *khi đã tới nơi*. Bạn phải nhân thêm tỉ số của hành động Go trước đó. Tích các tỉ số từ đầu tới một thời điểm là tỉ số của đoạn đầu, nó cho biết policy mới hay đi tới đoạn ấy gấp mấy lần. Nhân tới hết quỹ đạo rồi nhân với tổng reward thì được importance sampling đầy đủ: không lệch nếu dữ liệu cũ phủ đủ, nhưng tích của nhiều tỉ số dao động rất mạnh. [R14](lesson:rl-evaluation) trình bày các ước lượng kiểu này.

Vì thế, tỉ số từng token của PPO chưa phải một cách đánh giá policy mới.

Với LLM, chuyện này xảy ra ở từng token. Hai checkpoint cùng nhận một prompt nhưng sẽ viết ra những đoạn đầu khác nhau. Khi bạn đưa câu trả lời cũ cho actor mới tính lại log-xác suất, bạn biết actor mới *đánh giá* câu cũ ra sao, chứ nó chưa tự viết câu nào.

Temperature, top-p hay sai khác giữa máy sinh và máy huấn luyện còn làm mẫu số của tỉ số lệch khỏi phân phối đã sinh ra dữ liệu. Nếu rollout của bạn chạy bất đồng bộ, hãy đọc [U3](lesson:u-mismatch) trước khi nhân tỉ số.

## PG1.6 | Đọc một loss PPO như đọc một bản khai

Bao nhiêu phép thay thế như vậy thì dễ quên mất mình đang ở đâu. Lần tới khi mở một trainer PPO, thử điền sáu dòng: return $J$ ta thật sự muốn, policy $\mu$ sinh dữ liệu, advantage nào được đóng băng, trạng thái được đặt trọng số ra sao, tỉ số tính trên hành động nào, và bước nào bị cắt. Bên cạnh mỗi dòng, ghi thêm nó là đẳng thức chính xác, là ước lượng từ batch, hay là thứ do optimizer làm ra. Lab dưới đây liệt kê cả ba quỹ đạo của cây rồi cộng chính xác, nên bạn có thể kiểm tra từng dòng.

Bài tập: tìm một cặp $x,u$ làm cả surrogate lẫn return cùng tăng, rồi tìm một cặp khác khiến chúng ngược chiều. Với mỗi cặp, giải thích bằng một câu về tần suất ghé bước hai.

[[25 code]]
.title PG1 · Cây hai bước, cộng tay từng quỹ đạo
.prompt Trước khi chạy, tính return và surrogate cho $x=u=0{,}8$. Surrogate sẽ cao hơn hay thấp hơn return thật? Gợi ý: nhìn dấu của $(x-1/2)(u-1/2)$.
.explain Tại $x=u=0{,}8$, return là $0{,}64$ còn surrogate chỉ $0{,}55$: lần này nó đánh giá thấp. Tại $x=0{,}9$, $u=0{,}2$ thì ngược lại, $0{,}18$ so với $0{,}30$. Cộng advantage dọc theo quỹ đạo của policy mới luôn cho đúng phần chênh lệch, như đẳng thức ở PG1.2. Đây là phép cộng chính xác trên ba quỹ đạo, không có policy nào được huấn luyện.
[[/]]

[[26 summary]]
.items
- Return của policy mới trừ return của policy cũ bằng tổng advantage cũ, cộng trên quỹ đạo của policy mới. Surrogate thay các trạng thái ấy bằng trạng thái của policy cũ.
- Tại policy cũ, với advantage chính xác, hai bên có cùng gradient. Đi càng xa thì càng có thể lệch, tới mức surrogate tăng mà return giảm.
- Tỉ số của một hành động chỉ sửa lựa chọn tại chỗ. Muốn sửa khả năng tới được chỗ đó, phải nhân cả các tỉ số trước nó.
[[/]]

[[27 reflist]]
[[/]]

## PG1.7 | Đổi hành động hay đổi nơi ghé?

Ở cây Go/Success, cả hai bước cùng đổi. Thử một ví dụ mà chỉ bước một đổi. Ở bước một, policy cũ rẽ vào nhánh $B$ với xác suất $0{,}1$, policy mới là $0{,}4$. Từ đó về sau, hai policy hành xử y hệt nhau. Tỉ số hành động ở bước hai vì thế bằng 1, và nếu chỉ nhìn con số ấy bạn sẽ tưởng không có gì thay đổi. Thật ra policy mới ghé nhánh $B$ gấp $0{,}4/0{,}1=4$ lần.

Một thống kê chỉ xuất hiện sau $B$, nếu nhân trọng số 1, vẫn được tính theo tần suất ghé cũ. Tỉ số của đoạn đầu, bằng 4, mới phản ánh đúng thay đổi, với điều kiện môi trường không đổi và policy cũ có ghé $B$.

Nghe như mâu thuẫn với PG1.4, nơi chỉ đổi một bước thì surrogate vẫn đúng tuyệt đối. Không hẳn: riêng return thì surrogate vẫn đúng, vì ở bước hai policy không đổi nên advantage trung bình bằng 0, ghé nhiều hay ít cũng không cộng thêm gì. Những đại lượng khác đo sau $B$, như độ dài câu hay KL, không có may mắn ấy.

Bài tập nhỏ: kẻ ba cột cho tỉ số đoạn đầu, tỉ số hành động và tỉ số cả quỹ đạo, điền cho ví dụ này, rồi với mỗi đại lượng bạn muốn đo, khoanh cột cần dùng. PPO chấp nhận dùng tần suất cũ và kiểm soát sai số bằng cách không đi quá xa. Muốn ước lượng return của policy mới thì phải dùng trọng số tính đến cả lịch sử. Khi kiểm tra sự khớp giữa máy huấn luyện và máy sinh, [GR3](lesson:gr-update-audit) cũng tách các vai này ra theo cùng một cách.

## PG1.8 | KL trung bình nhỏ có thể giấu một chỗ thay đổi lớn

Cả bài dặn "đừng đi quá xa", vậy phải đo khoảng cách. Giả sử trạng thái $h_A$ chiếm $0{,}99$ số lần ghé và policy ở đó không đổi, KL bằng 0. Trạng thái $h_B$ chỉ chiếm $0{,}01$, nhưng policy ở đó đổi mạnh, KL bằng 1 nat. Trung bình là $0{,}99\times0+0{,}01\times1=0{,}01$ nat, một con số rất yên tâm. Giá trị lớn nhất lại là 1. Và nếu policy mới ghé $h_B$ thường xuyên hơn trước, trung bình tính theo tần suất của policy mới sẽ là một số khác nữa.

Điều này quan trọng vì có những định lý về cải thiện policy cần KL *lớn nhất* trên mọi trạng thái, trong khi thứ ta hay log là KL trung bình. Thay cái này bằng cái kia thì lời bảo đảm không còn. [KL2](lesson:kl-trust-geometry) dẫn xuất bước đi tự nhiên và chỉ ra chỗ TRPO chuyển từ giá trị lớn nhất sang trung bình.

Khi theo dõi PPO hay GRPO, hãy lưu trung bình, vài phân vị, và KL riêng của những nhóm trạng thái mà bạn không muốn mô hình thay đổi.

[[34 quiz]]
.qs
Q: Cây Go/Success, policy cũ $x=u=1/2$, policy mới $x=0{,}9$, $u=0{,}2$. Return thật và surrogate (đã cộng mốc) là bao nhiêu?
*A) $0{,}18$ và $0{,}30$
B) $0{,}18$ và $0{,}18$
C) $0{,}30$ và $0{,}18$
D) $0{,}25$ và $0{,}25$
E: $J=xu=0{,}18$, còn $L_{\text{old}}=(x+u)/2-1/4=0{,}30$. So với mốc $0{,}25$, một bên giảm một bên tăng, vì surrogate vẫn dùng tần suất cũ để ghé bước hai.

Q: Tỉ số của một hành động tại trạng thái lấy từ rollout cũ sửa được điều gì?
A) Tần suất ghé mọi trạng thái về sau
B) Reward của nhiệm vụ
*C) Trọng số của các hành động tại chính trạng thái đó
D) Những hành động mà policy cũ chưa bao giờ chọn
E: Trạng thái vẫn đến từ policy cũ. Muốn sửa khả năng tới được đó, phải nhân thêm các tỉ số ở những bước trước.

Q: Theo phép suy trong bài, khi nào surrogate có cùng gradient với return thật?
A) Ở mọi policy, gần hay xa
B) Bất cứ khi nào dùng PPO
C) Khi advantage đã được chuẩn hóa
*D) Tại đúng policy cũ, với advantage chính xác
E: Ở đó advantage trung bình của mỗi trạng thái bằng 0, nên phần gradient do phân phối trạng thái thay đổi bị triệt tiêu. Rời khỏi điểm ấy thì không còn gì bảo đảm.

Q: Policy cũ không bao giờ chọn một hành động, nhưng policy mới cho nó xác suất dương. Điều nào đúng?
A) Cộng một số nhỏ vào mẫu số là lấy lại được thông tin
*B) Dữ liệu cũ không cho biết phần đóng góp của hành động ấy
C) Phép cắt tỉ số sẽ tự bù phần thiếu
D) Không sao, vì chỉ cần log-xác suất của policy mới
E: Chưa từng thử thì không có kết quả nào để cân lại trọng số. Sửa mẫu số giúp phép chia chạy được, nhưng không tạo ra dữ liệu.
[[/]]
