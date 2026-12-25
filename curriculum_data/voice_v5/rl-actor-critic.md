@lesson rl-actor-critic | R10 | Actor–Critic & GAE: từ TD Error tới Advantage đúng ranh giới episode
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.p.mathdeep.h3.p.p.code.reflist.h3.p.p.p.p.h3.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Actor và critic: một bên chơi, một bên chấm
@short
Actor–critic và GAE
@lede
Nếu chỉ biết điểm khi cả trận đã xong, bạn khó biết pha bóng nào đáng khen. Có một huấn luyện viên ngồi ngoài chấm từng pha thì học nhanh hơn hẳn, miễn là người ấy chấm không quá sai.
@studio
- Một bạn nói: "Critic sai cũng không sao, vì baseline đâu có làm lệch gradient." Câu này đúng khi nào và sai khi nào? Hãy trả lời bằng một ví dụ hai hành động.
- Hai hành động dẫn tới hai trạng thái có giá trị thật bằng nhau, nhưng critic chấm $2$ và $0$. Tự suy xem mục tiêu một bước tạo ra sự ưu ái giả lớn cỡ nào, và giả định nào làm cho phép tính ấy đúng.
- Bạn nhận mã của người khác, trong đó actor và critic dùng chung thân mạng. Bạn sẽ ghi lại những số nào để biết critic đang kéo policy đi đâu, và critic đoán đúng tới mức nào trên dữ liệu nó chưa thấy?
@body

[[0 meaning]]
.why Ở R3, policy gradient cần một con số cho biết hành động vừa rồi tốt hay dở. Ở R7, bạn đã biết cách học giá trị từ các lần chơi. Ghép hai thứ lại, ta có actor–critic: actor chọn hành động, critic cho điểm. Tín hiệu đỡ nhiễu hơn nhiều so với chờ hết ván, nhưng critic có thể sai, và bài này xem cái sai ấy chui vào đâu.
.learn
- Phân biệt loss của actor với loss của critic, và biết phải chặn gradient ở những chỗ nào.
- Tính GAE bằng một vòng lặp chạy ngược, rồi kiểm tra hai đầu mút $\lambda=0$ và $\lambda=1$.
- Dùng đúng hai mask khi một buffer chứa nhiều ván: một cho bootstrap, một cho việc truyền tiếp.
- Giải thích vì sao baseline sai không làm lệch gradient, mà bootstrap sai thì có thể.
.pre R3 (policy gradient, trừ baseline) và R7 (TD error, bootstrap, hai mask).
.next R11 sang điều khiển liên tục, nơi critic chỉ luôn hướng đi cho actor; U8 tới U19 nói về critic khi huấn luyện LLM. Nếu ở R4 bạn mới dùng GAE như một công thức có sẵn trong PPO, bài này là chỗ dựng nó lên.
[[/]]

## R10.1 | Hai vai, hai loss

Actor $\pi_\theta$ chọn hành động. Critic $V_\phi$ đoán xem từ một trạng thái, nếu cứ chơi theo policy hiện tại thì thường được bao nhiêu. Lấy kết quả thu được trừ đi lời đoán ấy, ta biết hành động vừa rồi hơn hay kém bình thường. Phần hơn kém đó là advantage ở R2, và dấu mũ trong $\hat A_t$ nhắc rằng ta chỉ có một ước lượng của nó.

R3 đã cho một tin tốt: trừ đi một baseline chỉ phụ thuộc trạng thái thì gradient trung bình không đổi, dù baseline ấy có sai. Nhiều người từ đó suy ra critic sai cũng vô hại. Chưa chắc. Critic còn được dùng ở một chỗ khác, là đoán phần tương lai khi ta bootstrap. Sai ở chỗ *đó* thì có thể làm lệch gradient. Hai cách dùng, hai hậu quả, và R10.7 sẽ tính cho bạn thấy.

Mỗi vai có một loss riêng.

[[4 mathdeep]]
% công thức (giữ nguyên): L_{\rm actor}=-\mathbb{E}_t[\log\pi_\theta(a_t|s_t)\operatorname{sg}(\hat A_t)],\qquad L_V=\mathbb{E}_t[(V_\phi(s_t)-\operatorname{sg}(\hat R_t))^2]
.name Loss của actor và loss của critic
.whole Actor tăng xác suất những hành động có advantage $\hat A_t$ dương, giảm những hành động có advantage âm. Critic học bằng bình phương sai số, kéo $V_\phi(s_t)$ về mục tiêu $\hat R_t$. Ký hiệu $\operatorname{sg}$ nghĩa là coi thứ bên trong như con số cho sẵn. Mục tiêu của critic thường lấy $\hat R_t=\hat A_t+V_{\text{old}}(s_t)$, với $V_{\text{old}}$ là critic được chụp lại lúc thu dữ liệu.
.intuition Vì sao phải chặn gradient qua $\hat A_t$? Nếu không, actor có một đường tắt: thay vì chơi hay hơn, nó sửa cái thước chấm điểm.
.origin Loss của actor đến từ policy gradient ở R3, loss của critic là hồi quy trên mục tiêu ở R7. Lab trong bài kiểm tra phần tính $\hat A_t$.
[[/]]

Có một chi tiết về chiết khấu mà nhiều mã nguồn lặng lẽ bỏ qua. Nếu mục tiêu là $J=\mathbb{E}\big[\sum_t\gamma^t r_t\big]$, gradient đúng có thêm hệ số $\gamma^t$ cho bước $t$: các bước muộn được tính nhẹ hơn. Có thể viết lại để hệ số ấy nằm trong phân phối trạng thái, nhưng nó không biến mất. Nhiều bản cài đặt bỏ hẳn nó đi và tính mọi bước như nhau. Làm vậy cũng được, miễn bạn biết và ghi rõ rằng mục tiêu đang tối ưu không còn đúng là $J$ ở trên nữa.

[[5 anim]]
% scene=gae id=anim-rl-actor-critic-1
.lens Mỗi cột là một bất ngờ $\delta$. Tăng $\lambda$ và xem những bất ngờ ở xa bắt đầu góp vào advantage của bước đầu.
[[/]]

[[6 conceptlab]]
% model=gae id=rl-actor-critic-lab-1
.lens Giữ reward và value như cũ, thử $\lambda$ khác nhau, rồi đổi ván "còn tiếp" thành "đã kết thúc". Lần theo $\delta_1$ để giải thích vì sao $A_0$ đổi.
[[/]]

## R10.2 | GAE: cộng dồn các bất ngờ

Cả hai loss ở trên đều đang chờ con số $\hat A_t$. Nguyên liệu thì R7 đã có: TD error $\delta_t$, tức "bất ngờ" ở một bước, bằng reward thật cộng lời đoán mới (đã chiết khấu), trừ lời đoán cũ. Dùng riêng nó thì ít nhiễu nhưng tin hết vào critic. GAE cộng thêm các bất ngờ về sau, càng xa càng nhẹ, mỗi bước nhân thêm $\gamma\lambda$:

$$\hat A_t=\delta_t+(\gamma\lambda)\,\delta_{t+1}+(\gamma\lambda)^2\delta_{t+2}+\dots$$

Đây cũng là $\lambda$-return của R7 trừ đi $V(s_t)$, viết bằng các TD error. Tính theo đúng công thức thì mỗi $t$ lại cộng một dãy dài. Nhưng nhìn kỹ, phần từ số hạng thứ hai trở đi chính là $\gamma\lambda\hat A_{t+1}$. Vậy chỉ cần đi ngược từ cuối lên, mang theo một biến, mỗi bước tốn đúng một phép cộng và một phép nhân.

[[10 mathdeep]]
% công thức (giữ nguyên): \delta_t=r_t+\gamma b_tV_{\rm old}(s_{t+1})-V_{\rm old}(s_t),\quad\hat A_t=\delta_t+\gamma\lambda c_t\hat A_{t+1}
.name GAE với hai mask
.whole $b_t$ là mask bootstrap: bằng $0$ khi ván kết thúc thật, bằng $1$ khi tương lai vẫn còn. $c_t$ là mask truyền tiếp: bằng $0$ khi hàng sau trong buffer không thuộc cùng đoạn chơi, dù lý do là ván kết thúc, bị cắt rồi reset, hay hết đoạn dữ liệu. Khi bị cắt vì hết giờ, $b_t=1$ mà $c_t=0$.
.intuition Bạn đang xem một trận bóng thì mất sóng. Bạn vẫn đoán được kết quả từ thế trận lúc ấy ($b=1$), nhưng không lấy bàn thắng của trận chiếu ngay sau đó để tính vào ($c=0$).
.origin Tách ra từ tổng trên bằng cách viết $\hat A_t$ theo $\hat A_{t+1}$. Hai mask là hai câu hỏi đã gặp ở R7.5.
[[/]]

Kiểm tra hai đầu mút. Với $\lambda=0$ chỉ còn $\delta_t$, đúng TD một bước. Với $\lambda=1$ và ván kết thúc thật, các $V$ ở giữa triệt tiêu từng cặp, còn lại return Monte Carlo trừ $V_{\text{old}}(s_t)$. Nếu rollout bị cắt giữa chừng, $\lambda=1$ vẫn còn một lời đoán ở cuối, nên nó chưa phải Monte Carlo.

:::slow Vì sao các $V$ ở giữa tự biến mất?
Lấy ván chỉ có hai bước rồi kết thúc, $\lambda=1$. Hai bất ngờ là $\delta_0=r_0+\gamma V(s_1)-V(s_0)$ và $\delta_1=r_1-V(s_1)$. Cộng lại, nhớ nhân $\gamma$ vào cái sau:

$$\delta_0+\gamma\delta_1=r_0+\gamma V(s_1)-V(s_0)+\gamma r_1-\gamma V(s_1)$$

$V(s_1)$ có mặt hai lần, một cộng một trừ, nên mất. Còn lại $r_0+\gamma r_1-V(s_0)$: điểm thật trừ lời đoán lúc đầu. Ván dài hơn cũng vậy, mỗi $V$ ở giữa được bước trước cộng vào rồi bị bước sau trừ đi.
:::

Chọn $\lambda$ bằng mấy thì tùy critic tốt tới đâu và reward nhiễu tới đâu; không có một số dùng được cho mọi bài toán.

## R10.3 | A2C, A3C, PPO: họ hàng, không phải một

Có actor, critic và GAE rồi, các thuật toán chỉ còn khác nhau ở cách thu và dùng lại dữ liệu. Ba cái tên sau vì thế hay bị dùng lẫn. **A2C** cho nhiều môi trường chạy song song, đợi tất cả xong một đoạn rồi mới cập nhật một lần. **A3C** để mỗi worker tự chạy và gửi gradient khi xong, không đợi ai, nên tham số một worker đang dùng có thể đã cũ. **PPO** thu một rollout rồi học lại vài epoch trên chính nó, với tỉ số xác suất và phép cắt (clip) để policy đừng đi quá xa. Từ epoch thứ hai, dữ liệu đã do một policy hơi khác sinh ra, nên gọi là on-policy hoàn toàn thì không chính xác.

Với LLM, có thêm nhiều loại token: phần đệm (padding), token kết thúc (EOS), và kết quả do công cụ trả về. Bỏ một token ra khỏi loss vì nó không phải hành động của mô hình thì hợp lý, nhưng việc đó không có nghĩa là ván đã kết thúc ở đó. Mask của loss và mask của ván phải được viết riêng.

Cũng đừng vội mừng khi loss của critic thấp. Critic đang được chấm bằng mục tiêu do chính nó góp phần tạo ra, giống TD loss của DQN ở R9. Khớp với mục tiêu ấy chưa cho biết nó đoán return thật tốt cỡ nào. U8, U14 và R14 bàn cách đo.

[[14 code]]
.title Lab R10 · GAE và hai mask
.prompt Kiểm tra hai đầu mút $\lambda=0$ và $\lambda=1$ trên một ván trọn vẹn. Rồi tính tay một buffer hai hàng: hàng đầu bị cắt vì hết giờ, có reward $1$, value kế tiếp $4$; hàng sau thuộc ván mới, reward $100$. Với value hiện tại bằng $0$, advantage của hàng đầu phải là bao nhiêu?
.explain Với $\lambda=0$ mã cho $[0{,}22;\,1{,}1;\,1]$, với $\lambda=1$ cho $[2{,}02;\,2;\,1]$, đúng bằng return trừ value. Hàng bị cắt nhận $4{,}6$, không dính gì tới con số $100$ của ván sau. Thử đặt `continuation` luôn bằng 1 và xem con số ấy nhảy tới đâu.
[[/]]

[[15 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R10.4 | Tính từng hàng

Ta chạy vòng lặp ngược bằng tay một lần. Lấy lại ba reward $[0,1,2]$ của R7 với $\gamma=0{,}9$. Value cũ là $[0{,}5;\,0{,}8;\,1]$, value kế tiếp là $[0{,}8;\,1;\,0]$ vì ván kết thúc thật ở cuối. Trước hết là ba bất ngờ:

- $\delta_0=0+0{,}9\times0{,}8-0{,}5=0{,}22$
- $\delta_1=1+0{,}9\times1-0{,}8=1{,}1$
- $\delta_2=2-1=1$

Chọn $\lambda=0{,}5$ nên $\gamma\lambda=0{,}45$. Đi ngược từ dưới lên: $\hat A_2=1$, rồi $\hat A_1=1{,}1+0{,}45\times1=1{,}55$, rồi $\hat A_0=0{,}22+0{,}45\times1{,}55=0{,}9175$. Mục tiêu cho critic ở trạng thái đầu là $0{,}9175+0{,}5=1{,}4175$. Còn với $\lambda=1$, $\hat A_0=2{,}52-0{,}5=2{,}02$, trong đó $2{,}52$ là return Monte Carlo bạn đã tính ở R7.

Trong mã, biến mang theo (carry) phải bắt đầu từ 0 ở cuối mỗi đoạn dữ liệu. Nếu bạn xử lý nhiều đoạn nối tiếp mà quên đặt lại, đoạn sau sẽ rò sang đoạn trước.

Một lỗi khác khó thấy hơn nằm ở mạng dùng chung thân. Dù đã chặn gradient qua $\hat A_t$, loss của critic vẫn sửa phần thân chung, và actor đọc đặc trưng từ chính phần ấy. Hãy xem riêng gradient của từng loss và hệ số nhân của chúng.

Với agent LLM, chỉ token do mô hình sinh ra mới có số hạng $\log\pi$. Kết quả công cụ không nhận loss của actor, nhưng nó làm trạng thái đổi. Đừng vì thế mà đặt mask bootstrap bằng 0 ở các token công cụ: cuộc chơi vẫn tiếp tục.

## R10.5 | Hai con số lạ trong một buffer

Giả sử log của bạn in ra advantage $94{,}6$ cho một bước chỉ có reward $1$. Con số này ở đâu ra?

Hàng ấy bị cắt vì hết giờ: reward $1$, value cũ $0$, value của quan sát cuối $4$, $\gamma=0{,}9$, nên $\delta=1+0{,}9\times4=4{,}6$. Hàng sau thuộc ván mới, kết thúc ngay với reward $100$ và value cũ $0$, nên $\delta=100$. Với mask truyền tiếp đúng ($c=0$), advantage của hàng đầu là $4{,}6$. Quên mask, với $\lambda=1$, nó thành $4{,}6+0{,}9\times1\times100=94{,}6$. Với $\lambda=0{,}5$ thì thành $4{,}6+0{,}45\times100=49{,}6$.

Hai con số sai khác nhau chỉ vì $\gamma\lambda$ quyết định bao nhiêu phần của ván sau bị rò sang. $\lambda$ nhỏ làm lỗi khó thấy hơn chứ không làm nó biến mất. Lúc bootstrap cũng vậy, phải dùng quan sát cuối của ván cũ, không dùng quan sát đầu của ván mới.

Và nếu thời hạn là luật của chính bài toán, hết giờ là kết thúc thật, mask bootstrap phải bằng 0. Đừng áp quy tắc "hết giờ thì bootstrap" một cách máy móc. Ví dụ mẫu rút dần ở cuối R10.2 đi lại công thức đệ quy cùng hai mask này. Hãy làm lại nó trên giấy, một lần với $\lambda=0$ và một lần với $\lambda=1$, rồi so hai kết quả. Còn [GRPO ở chương 2](lesson:grpo) bỏ hẳn critic, lấy trung bình của nhóm làm mốc, nên không có $\lambda$ hay mask bootstrap nào phải chỉnh.

## R10.6 | Một lỗi ở cuối chạy ngược lên tới đâu?

Cho ba bất ngờ trong cùng một ván là $[0;\,0;\,1]$, với $\gamma=0{,}9$ và $\lambda=0{,}8$, nên $\gamma\lambda=0{,}72$. Đi ngược lên ta được $[0{,}5184;\,0{,}72;\,1]$. Hai bước đầu chẳng có gì bất ngờ mà vẫn được khen, vì chúng đứng trước một chuyện tốt. Đây là dấu vết phai dần ở R7, nhìn từ phía hành động.

Giờ giả sử critic chấm nhầm và bất ngờ cuối thành $2$. Cả ba advantage tăng gấp đôi. Một lỗi ở cuối đã sửa điểm của cả ván. Lưu ý rằng con số $0{,}5184$ chỉ là hệ quả của cách cộng, nó không đo xem hành động đầu *thật sự* góp bao nhiêu vào kết quả.

Vì thế khi kiểm tra critic, sai số trung bình là chưa đủ. Critic có thể đúng ở hầu hết các bước mà sai có hệ thống ngay gần điểm quyết định, hoặc ở những trạng thái hay bị cắt vì hết giờ. Hãy vẽ sai số theo vị trí trong ván. Kỹ hơn nữa, lấy hai nhánh từ cùng một đoạn đầu rồi cho chơi tiếp cùng một cách, như [GR2](lesson:gr-credit-design) làm, và so critic với cách đơn giản là lấy trung bình nhóm, với cùng chi phí tính toán.

:::far Câu càng dài, $\lambda$ càng phải sát 1
Một LLM viết câu trả lời dài $L$ token và chỉ được chấm ở cuối. Với $\gamma=1$, lời khen về tới token đầu còn lại cỡ $\lambda^L$. Lấy $\lambda=0{,}95$: ván ba bước thì còn nhiều, câu 100 token thì còn chưa tới $1\%$. Cùng một con số $\lambda$ mà ở robot là "nhìn khá xa", ở LLM lại gần như không thấy điểm cuối. [U8](lesson:u-value) làm ngược lại: chọn trước phần tín hiệu muốn giữ rồi suy ra $\lambda$ theo độ dài câu.
:::

## R10.7 | Critic sai lúc nào thì vô hại?

Từ mục đầu ta đã nói critic sai ở vai baseline thì không sao, sai ở vai bootstrap thì có thể làm lệch gradient. Đây là ví dụ nhỏ nhất cho thấy cả hai vai cùng lúc. Hai hành động dẫn chắc chắn tới hai trạng thái $u$ và $v$. Reward tức thì bằng 0, giá trị thật của $u$ và $v$ đều là $1$. Vậy hai hành động tốt như nhau, và gradient đúng không được thiên về bên nào.

Critic lại chấm $\hat V(u)=2$ và $\hat V(v)=0$. Hệ số một bước là $r+\gamma\hat V(s')-\hat V(s)$. Phần $\hat V(s)$ giống nhau cho cả hai hành động, nó là baseline, sai bao nhiêu cũng không làm lệch gradient trung bình. Phần $\gamma\hat V(s')$ thì khác: $2\gamma$ cho hành động đầu, $0$ cho hành động sau. Actor thấy một chênh lệch rõ ràng và đổ dồn về $u$, dù sự chênh lệch ấy hoàn toàn do critic bịa ra. Không baseline chung nào xóa được nó.

Nếu thay bằng return Monte Carlo của ván chơi tới hết, lỗi ở $u$ và $v$ không còn đường chui vào kiểu này. Vậy câu "critic chỉ giảm phương sai" đúng khi critic làm baseline, và không còn đúng khi nó làm bootstrap. Đọc một thuật toán, hãy tìm xem $\hat V$ xuất hiện ở những chỗ nào.

## R10.8 | Hai người học cùng lúc

Các ví dụ trên để critic đứng yên cho dễ tính. Khi chạy thật, critic đang cố đoán giá trị của một policy, mà policy ấy lại đổi sau mỗi bước cập nhật. Actor đi nhanh quá thì critic luôn chấm theo cách chơi của hôm qua. Cho critic cập nhật nhiều lần hơn thường có ích, nhưng không đưa sai số về 0.

Dùng chung thân mạng thì hai người còn níu áo nhau. Ngay cả ở một token không có loss của actor, loss của critic vẫn có thể làm phân phối hành động thay đổi qua phần thân chung. Gọi là "hai mạng" nhưng thực ra chúng là một. Khi chạy thật, nên ghi lại bốn thứ: critic đang được học cho phiên bản policy nào, hệ số của từng loss, mask hành động thật sự được dùng, và sai số của critic trên dữ liệu giữ riêng.

[[32 summary]]
.items
- Actor và critic có hai loss riêng. Advantage và mục tiêu value được coi là con số cho sẵn trong bước cập nhật.
- GAE là tổng các TD error với trọng số $(\gamma\lambda)^k$, tính bằng một vòng lặp ngược.
- Ván bị cắt vì hết giờ: vẫn bootstrap bằng quan sát cuối, nhưng không truyền gì từ ván sau về.
- Critic sai khi làm baseline thì không làm lệch gradient trung bình; sai khi bootstrap thì có thể tạo ra sự ưu ái giả giữa các hành động. Dùng chung thân mạng còn thêm một đường ảnh hưởng nữa.
[[/]]

[[33 quiz]]
.qs
Q: Hàng $t$ là bước cuối của một ván bị cắt vì hết 200 bước, rồi môi trường reset và hàng $t+1$ thuộc ván mới. Bạn đặt mask bootstrap $b_t$ và mask truyền tiếp $c_t$ thế nào?
A) $b_t=0$ và $c_t=0$
B) $b_t=1$ và $c_t=1$
*C) $b_t=1$ và $c_t=0$
D) $b_t=0$ và $c_t=1$
>A) Bạn đã coi hết giờ là kết thúc thật. Ván chỉ bị cắt, tương lai vẫn còn giá trị, nên vẫn bootstrap bằng quan sát cuối.
>B) Bootstrap thì đúng, nhưng hàng sau thuộc ván khác. Để $c_t=1$ là cho reward của ván mới rò ngược về hàng này.
>D) Bạn đã đảo hai mask. Hàng sau không thuộc cùng ván nên phải cắt đường truyền, còn tương lai của ván cũ vẫn cần một lời đoán.
E: Ván chưa kết thúc thật nên vẫn bootstrap bằng $V_{\text{old}}$ của quan sát cuối trước reset. Hàng sau thuộc ván khác nên TD error của nó không được truyền về. Đặt cả hai bằng 1 là lỗi hay gặp nhất, và nó sinh ra con số lạ như $94{,}6$ ở R10.5.
S: R10.2

Q: Trong loss của actor, advantage được bọc trong $\operatorname{sg}$. Lý do chính là gì?
A) Để gradient của actor bớt nhiễu, như baseline vẫn làm
*B) Để actor không giảm loss bằng cách sửa thước chấm điểm
C) Để actor bước chậm lại, giống phép cắt trong PPO
D) Để loss của critic không chảy ngược sang policy
>A) Giảm nhiễu là việc của phép trừ baseline. Chặn gradient không đổi giá trị nào trong loss, nó chỉ đóng một đường đạo hàm.
>C) Phép cắt của PPO giới hạn tỉ số xác suất. $\operatorname{sg}$ không làm bước đi ngắn lại chút nào.
>D) $\operatorname{sg}$ nằm trong loss của actor, nên nó không chặn được loss của critic. Với thân mạng chung, loss của critic vẫn chạm tới policy.
E: Nếu gradient chảy qua $\hat A_t$, actor có thể làm loss giảm bằng cách đẩy critic chấm hành động của nó cao hơn, thay vì chơi hay hơn. Chặn gradient giữ hai vai tách bạch. Nó không có tác dụng giảm nhiễu: việc đó là của baseline.
S: R10.1

Q: Rollout bị cắt giữa chừng và bạn dùng GAE với $\lambda=1$. Advantage nhận được có phải return Monte Carlo trừ $V_{\text{old}}(s_t)$ không?
*A) Không, vì cuối đoạn còn một lời đoán của critic
B) Có, vì với $\lambda=1$ các giá trị $V$ ở giữa triệt tiêu
C) Không, vì $\gamma<1$ đã làm mờ đi các reward ở rất xa
D) Có, miễn là mask truyền tiếp được đặt cho đúng
>B) Các $V$ ở giữa triệt tiêu thật, nhưng còn sót $\gamma^k V_{\text{old}}$ của trạng thái cuối đoạn. Chỉ khi ván kết thúc thật số hạng ấy mới bằng 0.
>C) Return Monte Carlo cũng có chiết khấu $\gamma$. Chiết khấu không làm nó thôi là Monte Carlo.
>D) Mask truyền tiếp chỉ ngăn ván sau rò sang. Lời đoán ở cuối đoạn bị cắt vẫn nằm đó.
E: Với $\lambda=1$, phần giữa triệt tiêu từng cặp, nhưng ở cuối đoạn bị cắt vẫn còn một số hạng bootstrap. Muốn thành Monte Carlo thì ván phải chạy tới lúc kết thúc thật, khi giá trị phía sau bằng 0.
S: R10.2

Q: Từ $s$, hai hành động dẫn chắc tới $u$ và $v$. Reward tức thì bằng 0, giá trị thật của $u$ và $v$ đều là 1, nhưng critic chấm $\hat V(u)=2$, $\hat V(v)=0$. Dùng advantage một bước, actor sẽ ra sao?
A) Không thiên bên nào, vì lỗi critic chỉ thêm phương sai
B) Không thiên bên nào, vì $\hat V(s)$ trừ đi như nhau
*C) Thiên về hành động tới $u$, chênh lệch giả là $2\gamma$
D) Thiên về hành động tới $v$, vì nó bị chấm thấp hơn
>A) "Chỉ thêm phương sai" đúng khi critic làm baseline. Ở đây $\hat V(s')$ thay đổi theo hành động, nên nó làm lệch hẳn.
>B) Phần $\hat V(s)$ đúng là triệt tiêu. Nhưng $\gamma\hat V(s')$ bằng $2\gamma$ cho một bên và 0 cho bên kia, phần đó không triệt tiêu.
>D) Bạn đã đảo dấu. Lời đoán $\hat V(s')$ được cộng vào advantage, nên trạng thái bị chấm cao mới được ưu ái.
E: Advantage một bước là $r+\gamma\hat V(s')-\hat V(s)$. Phần $\hat V(s)$ chung cho hai hành động nên vô hại, nhưng $\gamma\hat V(s')$ là $2\gamma$ với $u$ và $0$ với $v$. Sự ưu ái ấy do critic bịa ra, và không baseline chung nào xóa được.
S: R10.7

Q: Actor và critic dùng chung thân mạng, advantage đã được chặn gradient. Một bước cập nhật chỉ dùng loss của critic có làm policy đổi không?
A) Không, vì advantage đã được chặn gradient rồi
B) Không, nếu mỗi bên có một đầu ra riêng của nó
C) Không, nếu ở các token ấy loss của actor bằng 0
*D) Có thể, vì loss critic sửa phần thân dùng chung
>A) Chặn gradient qua $\hat A_t$ chỉ đóng đường từ loss của actor sang critic. Đường từ loss của critic vào thân chung vẫn mở.
>B) Đầu ra riêng không đủ. Hai đầu cùng đọc đặc trưng từ phần thân, và loss của critic đang sửa chính phần thân ấy.
>C) Loss của actor bằng 0 thì actor không tự đẩy mình, nhưng phần thân chung vẫn bị loss của critic sửa, và phân phối hành động đổi theo.
E: Chặn gradient ở một chỗ chỉ đóng một con đường. Phần thân chung là con đường khác: loss của critic sửa đặc trưng, actor đọc đặc trưng ấy, nên phân phối hành động có thể đổi. Vì vậy nên xem riêng gradient và hệ số của từng loss.
S: R10.4
[[/]]
