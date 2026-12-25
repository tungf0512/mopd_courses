@lesson rl-td | R7 | Model-Free Prediction: Monte Carlo, TD(0), n-step & Eligibility Traces
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.mathdeep.h3.p.p.warn.code.reflist.h3.p.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Học giá trị từ các lần chơi thử: Monte Carlo, TD và những cách ở giữa
@short
Monte Carlo, TD và TD(lambda)
@lede
Bạn đang lái xe về nhà và đoán còn 30 phút nữa. Vừa rẽ vào đường lớn thì thấy kẹt cứng. Bạn đợi về tới nhà mới sửa lời đoán, hay sửa ngay bây giờ? Monte Carlo chọn đợi, TD chọn sửa ngay, và bài này xem mỗi cách phải trả giá gì.
@studio
- Một bạn nói: "TD thì cũng là hạ gradient của bình phương Bellman error thôi." Hãy giải thích cho bạn ấy semi-gradient khác ở đâu, dùng một bài toán nhỏ chỉ có một trạng thái.
- Lấy trạng thái tự quay về chính nó với reward $1$, $\gamma=0{,}9$. Tự suy hai bước cập nhật $\alpha\delta$ và $0{,}1\,\alpha\delta$, rồi nói rõ phép tính dựa vào những điều kiện nào.
- Bạn nhận một buffer gồm nhiều episode, có ván kết thúc thật, có ván bị cắt vì hết giờ. Lập một bảng ghi: mỗi hàng bootstrap hay không, trace đi tiếp hay dừng, và bạn đang giả định gì về reward và độ dài ván. Chỗ nào chưa kiểm chứng được thì đánh dấu.
@body

[[0 meaning]]
.why Ở R2 bạn đã gặp công thức của Monte Carlo, TD và GAE. Ở R6 bạn tính được $V^\pi$, nhưng phải biết trước luật chơi. Bài này bỏ điều kiện đó đi: ta chỉ có các lần chơi thử, và phải học $V^\pi$ từ chúng. Trên đường đi, bạn sẽ thấy việc dùng lời đoán để sửa lời đoán được gì, mất gì, và vì sao chỗ kết thúc của một ván lại hay gây lỗi đến thế.
.learn
- Viết được mục tiêu của Monte Carlo, TD(0), n-step và $\lambda$-return, kể cả khi ván kết thúc giữa chừng.
- Giải thích eligibility trace, và kiểm tra rằng nhìn tới trước hay nhìn ngược lại đều cho cùng tổng cập nhật khi value được giữ cố định.
- Phân biệt ba chuyện dễ lẫn: ván kết thúc thật, ván bị cắt từ bên ngoài, và sai lệch do lời đoán chưa chính xác.
- Chỉ ra cập nhật TD khác việc hạ gradient của bình phương Bellman error, bằng một ví dụ tính tay.
.pre R2 về $V^\pi$, phương trình Bellman và GAE; R6 về phép cập nhật khi biết luật chơi. Trong cả bài, policy được giữ nguyên; ta chỉ chấm điểm nó.
.next R8 bắt đầu sửa policy. R10 dùng chuỗi TD error của bài này để tính advantage cho actor.
[[/]]

## R7.1 | Đợi hết ván, hay sửa ngay sau một bước?

Muốn biết $V^\pi(s)$ mà không biết luật chơi, cách thẳng nhất là chơi thật. Bắt đầu từ $s$, đi theo $\pi$ tới hết ván, ghi lại return (tổng reward đã chiết khấu của ván ấy), rồi kéo $V(s)$ về phía con số đó. Đó là **Monte Carlo** (MC), cùng một ý với chuyện đo chiều cao vài trăm em ở F1: rút mẫu rồi lấy trung bình. Nếu policy cố định và ván kết thúc đàng hoàng, mỗi return là một mẫu không thiên lệch của $V^\pi(s)$: từng ván có may rủi, nhưng trung bình thì đúng.

"Kéo về phía" là một phép tính bạn đã gặp ở R5.7, lúc cập nhật trung bình mà không phải nhớ mọi kết quả cũ:

$$V(s)\leftarrow V(s)+\alpha\,[\text{mục tiêu}-V(s)]$$

Trong đó $\alpha$ là learning rate, nói mỗi lần dịch bao nhiêu phần của khoảng cách. Các thuật toán trong bài này đều dùng đúng dòng ấy. Chúng khác nhau ở con số đặt vào chỗ "mục tiêu", và với MC thì đó là return.

Có một chi tiết nhỏ khi ván đi qua cùng một trạng thái nhiều lần. Bạn có thể chỉ tính lần ghé đầu (first-visit) hoặc tính mọi lần ghé (every-visit). Các return trong cùng một ván thường tương quan với nhau, nên đừng đếm chúng như những mẫu độc lập.

MC phải đợi, còn **TD(0)** thì không. Sau một bước, nó đã có reward $r$ và trạng thái mới $s'$, nên lấy luôn $r+\gamma V(s')$ làm mục tiêu. Đây là vế phải của phương trình Bellman ở R2, trong đó trung bình trên mọi $s'$ được thay bằng đúng một $s'$ vừa gặp. Dùng lời đoán $V(s')$ của chính mình để tạo mục tiêu gọi là **bootstrap**. Còn khoảng chênh giữa mục tiêu và lời đoán cũ,

$$\delta=r+\gamma V(s')-V(s),$$

gọi là TD error. Nó cho biết bước vừa rồi tốt hay tệ hơn ta tưởng bao nhiêu, giống lúc bạn rẽ vào đường lớn, thấy kẹt xe và phải cộng thêm 20 phút vào lời đoán.

Lời đoán $V(s')$ có thể sai, nên mục tiêu cũng sai theo. Nhưng đừng vội kết luận TD học ra kết quả sai. Với bảng value, dữ liệu do chính policy đang xét sinh ra, mọi trạng thái được ghé đủ nhiều và learning rate giảm đúng cách, TD hội tụ về $V^\pi$. Lời đoán sai lúc đầu được sửa dần, và mục tiêu cũng đúng dần.

Giữa hai cực còn cả một dải lựa chọn: đi $n$ bước thật rồi mới bootstrap.

[[4 mathdeep]]
% công thức (giữ nguyên): G_t^{(n)}=\sum_{k=0}^{n-1}\gamma^k r_{t+k}+\gamma^n V(s_{t+n}),\quad V(s_t)\leftarrow V(s_t)+\alpha\,[G_t^{(n)}-V(s_t)]
.name Mục tiêu n-step
.whole Cộng $n$ reward đã thấy, rồi thêm lời đoán cho phần còn lại, chiết khấu $\gamma^n$. Sau đó kéo $V(s_t)$ một đoạn $\alpha$ về phía mục tiêu. Ở đây $r_t$ là reward nhận được khi đi từ $s_t$ sang $s_{t+1}$. Nếu ván kết thúc trước khi đủ $n$ bước thì dừng tổng ở đó và bỏ phần bootstrap.
.intuition $n$ nhỏ nghĩa là tin critic (bộ phận đoán value) sớm. $n$ lớn nghĩa là tin reward đã thấy nhiều hơn, đổi lại phải chờ lâu và con số thường nhiễu hơn.
.origin Suy thẳng từ định nghĩa return: tách tổng làm hai khúc, giữ khúc đầu là reward thật, thay khúc sau bằng $V$. Lab trong bài kiểm tra lại bằng số.
[[/]]

[[5 anim]]
% scene=gae id=anim-rl-td-1
.lens Mỗi cột là "bất ngờ" ở một bước. TD chỉ dùng bất ngờ đầu tiên, Monte Carlo cộng tất cả. Đổi $\lambda$ để thấy những mức ở giữa.
[[/]]

[[6 conceptlab]]
% model=td id=rl-td-lab-1
.lens Giữ nguyên giá trị của trạng thái kế tiếp, chỉ đổi lý do dừng: ván kết thúc thật hay chỉ hết giờ thu dữ liệu. Đoán mục tiêu trước khi mở đáp án.
[[/]]

## R7.2 | Không chọn được $n$ thì trộn hết

Mục tiêu n-step bắt ta chọn một con số $n$, mà không có $n$ nào hợp với mọi bài toán. Có thể khỏi chọn: lấy trung bình có trọng số của mọi mục tiêu $G^{(n)}$, và mỗi lần $n$ tăng 1 thì trọng số nhân thêm $\lambda$, một số từ 0 tới 1. Kết quả gọi là **$\lambda$-return**, và $\lambda$ ở đây chính là núm vặn của GAE ở R2. Khi ván còn $H$ bước:

$$G^\lambda=(1-\lambda)\sum_{n=1}^{H-1}\lambda^{n-1}G^{(n)}+\lambda^{H-1}G^{(H)}$$

Số hạng cuối trông hơi lạc loài, nhưng nó có lý do. Theo công thức cấp số nhân, $1+\lambda+\dots+\lambda^{H-2}=(1-\lambda^{H-1})/(1-\lambda)$. Nhân với $1-\lambda$ đứng ngoài, các trọng số trong tổng cộng lại mới được $1-\lambda^{H-1}$. Phần còn thiếu dồn hết cho $G^{(H)}$ để tổng vừa đúng bằng 1.

Thử hai đầu mút. $\lambda=0$ chỉ còn $G^{(1)}$, tức TD một bước. $\lambda=1$ chỉ còn $G^{(H)}$, tức return tới hết ván. Có một điều cần để ý: nếu rollout bị cắt giữa chừng thì ngay cả $G^{(H)}$ cũng còn một lời đoán ở cuối, nên $\lambda=1$ lúc đó chưa phải là Monte Carlo trọn vẹn.

Công thức trên nhìn tới trước, nên phải đợi các bước sau mới tính được. Muốn cập nhật ngay khi từng bước xảy ra, ta phải làm ngược lại: nhớ xem mình vừa đi qua những đâu, và khi có TD error mới thì gửi nó về cho những chỗ ấy.

[[9 mathdeep]]
% công thức (giữ nguyên): e_t(s)=\gamma\lambda e_{t-1}(s)+\mathbf{1}\{s_t=s\},\qquad \Delta V(s)=\alpha\,\delta_t e_t(s)
.name Nhìn ngược lại: eligibility trace
.whole Mỗi trạng thái mang một "dấu vết" $e_t(s)$: cộng 1 khi được ghé, rồi phai đi theo hệ số $\gamma\lambda$ sau mỗi bước. Khi có một TD error mới $\delta_t$, mọi trạng thái còn dấu vết đều được sửa theo, dấu càng đậm sửa càng nhiều. Nếu giữ cố định bảng value trong lúc tính, tổng các cập nhật này bằng đúng tổng của cách nhìn tới trước. Nếu $V$ đổi sau từng bước thì hai bên không còn tự động bằng nhau; muốn khớp phải thêm điều kiện, hoặc dùng thuật toán true-online riêng.
.intuition Giống như nghe tin vui rồi cảm ơn những người vừa giúp mình, người giúp gần đây được nhớ rõ hơn. Trạng thái được ghé hai lần thì dấu vết cộng dồn, gọi là accumulating trace. Có một biến thể khác đặt lại dấu về 1 mỗi lần ghé (replacing trace), và đó là một thuật toán khác.
.origin Viết $\lambda$-return trừ $V$ thành tổng các TD error có trọng số $(\gamma\lambda)^k$, rồi đổi thứ tự cộng. Lab trong bài kiểm tra đẳng thức này trên một ván có trạng thái lặp lại.
[[/]]

## R7.3 | Hết ván thật và hết giờ là hai chuyện khác nhau

Mọi mục tiêu ở trên đều có câu "nếu ván kết thúc thì bỏ phần bootstrap". Chữ "kết thúc" ấy phải hiểu cho chặt, và đây là chỗ nhiều đoạn mã RL sai mà không báo lỗi. Một ván có thể dừng vì hai lý do. Hoặc bài toán thật sự kết thúc (termination): robot đã ngã, ván cờ đã xong, và sau đó không còn gì để nhận, nên giá trị phía sau bằng 0. Hoặc ta ngừng thu dữ liệu vì đủ số bước (truncation): robot vẫn đang đi, chỉ là máy quay tắt. Khi đó tương lai vẫn còn, và ta phải bootstrap bằng value của quan sát cuối cùng, *trước khi* môi trường reset. Lấy nhầm quan sát sau reset là đã nối đuôi ván này vào đầu ván khác.

Thử với số: lấy $r=1$, $\gamma=0{,}9$ và $V(s')=4$. Nếu ván kết thúc thật, mục tiêu là $1$. Nếu chỉ bị cắt, mục tiêu là $1+0{,}9\times4=4{,}6$.

Còn khi thời hạn là luật của chính bài toán, như một trận bóng 90 phút? Lúc đó hết giờ là kết thúc thật. Nhưng vị trí trên sân ở phút 5 và phút 89 có giá trị khác nhau, nên thời gian còn lại phải nằm trong trạng thái thì trạng thái mới đủ thông tin (giữ tính Markov).

:::warn "MC đúng, TD sai" là câu nói quá tay
Câu này nghe gọn nên dễ nhớ, nhưng bỏ mất điều kiện. Muốn nói về độ lệch, hãy nói rõ: đang chấm policy nào, dữ liệu do ai sinh ra, xét critic ở thời điểm này hay nghiệm sau khi học lâu, và value là một bảng hay một mạng. Trường hợp dữ liệu do policy khác sinh ra nằm ở R8 và R14.
:::

[[14 code]]
.title Lab R7 · Monte Carlo, TD, n-step và trace
.prompt Một ván ba bước đi qua trạng thái 0, rồi 1, rồi quay lại 0. Hãy tính tổng cập nhật bằng hai cách: nhìn tới trước ($\lambda$-return trừ $V$) và nhìn ngược lại (trace). Giữ bảng value cố định và kiểm tra hai kết quả trùng nhau. Xong rồi, giả sử bước cuối chỉ là hết giờ, bạn phải cộng thêm gì vào mục tiêu?
.explain Hai cách đều cho $2{,}90784$ ở trạng thái 0 và $1{,}568$ ở trạng thái 1, còn return Monte Carlo từ đầu ván là $2{,}52$. Trạng thái 0 được ghé hai lần nên con số của nó gồm hai phần đóng góp. Thử đổi dòng `trace[state] += 1` thành `trace[state] = 1` và xem phép kiểm tra nào gãy, rồi giải thích vì sao.
[[/]]

[[15 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R7.4 | Một ván chơi, nhiều mục tiêu

Ta gom mọi thứ lại trên một ví dụ duy nhất. Ván có ba bước với reward $[0,1,2]$, $\gamma=0{,}9$, value hiện tại của ba trạng thái ghé qua là $[0{,}4;\,0{,}8;\,0{,}4]$, và sau bước ba ván kết thúc thật. Từ trạng thái đầu, ta có ba mục tiêu:

- MC: $0+0{,}9\times1+0{,}81\times2=2{,}52$.
- Một bước: $0+0{,}9\times0{,}8=0{,}72$.
- Hai bước: $0+0{,}9\times1+0{,}81\times0{,}4=1{,}224$.

Ba con số khác xa nhau, dù cùng một ván. Định nghĩa return không đổi; hai mục tiêu sau thấp hơn vì chúng tin vào một critic còn đang đoán thấp. Mục tiêu chỉ là con số ta kéo $V$ về phía nó ở bước này, còn value thật là trung bình trên mọi ván.

Vì mục tiêu còn nhiễu, ta chỉ kéo một đoạn. Với $\alpha=0{,}1$, cập nhật MC cho lần ghé đầu là $0{,}4+0{,}1\,(2{,}52-0{,}4)=0{,}612$. Ta không gán thẳng $V=2{,}52$, vì đó mới là kết quả của một ván.

Giờ trộn chúng với $\lambda=0{,}7$. Còn $H=3$ bước nên trọng số của mục tiêu một bước, hai bước và return đầy đủ lần lượt là $0{,}3$, $0{,}21$ và $0{,}49$, cộng lại đúng bằng 1. Ta được

$$0{,}3\times0{,}72+0{,}21\times1{,}224+0{,}49\times2{,}52=1{,}70784$$

Trừ $V=0{,}4$ còn sai số $1{,}30784$. Lab in ra $2{,}90784$ cho trạng thái này, vì nó được ghé lại ở bước cuối và lần ghé đó góp thêm $2-0{,}4=1{,}6$. Nếu bạn xóa dấu vết của lần ghé cũ, phần $1{,}30784$ sẽ bị tính hụt.

:::slow Dấu vết ra cùng con số ấy bằng đường nào?
Tính ba TD error trước. Bước một: $0+0{,}9\times0{,}8-0{,}4=0{,}32$. Bước hai: $1+0{,}9\times0{,}4-0{,}8=0{,}56$. Bước ba kết thúc: $2-0{,}4=1{,}6$.

Dấu vết để lại từ lần ghé đầu là $1$, rồi phai thành $0{,}63$ và $0{,}3969$, vì $\gamma\lambda=0{,}9\times0{,}7=0{,}63$. Nhân từng cặp rồi cộng:

$$0{,}32+0{,}63\times0{,}56+0{,}3969\times1{,}6=1{,}30784$$

Đúng sai số vừa tính, mà ta không cần ba mục tiêu nào cả, chỉ cần từng bất ngờ khi nó tới.
:::

Bây giờ thử đổi cách ván dừng lại. Giả sử bước cuối chỉ là hết giờ và value của quan sát cuối là $4$. Mục tiêu tại bước đó là $2+0{,}9\times4=5{,}6$, trong khi kết thúc thật thì chỉ là $2$. Nếu buffer tự động reset, hãy lưu riêng quan sát cuối, vì quan sát mới thuộc về ván khác.

Một phép thử nhanh cho mã n-step của bạn: đặt $n$ lớn hơn số bước còn lại. Nếu ván kết thúc thật, kết quả phải tự rút về đúng return MC, không đọc quá cuối mảng. Còn khi có cả ván bị cắt, một cờ `done` duy nhất là chưa đủ, vì có hai câu hỏi cần trả lời riêng. Mục sau nói về hai câu hỏi đó.

## R7.5 | Hai cái mask cho cùng một bước bị cắt

Lấy một bước có reward $1$, $V(s)=2$, và value của quan sát cuối là $5$, với $\gamma=0{,}9$. Nếu ván chỉ bị cắt vì giới hạn thu dữ liệu, TD error là $\delta=1+0{,}9\times5-2=3{,}5$. Nếu ván kết thúc thật, $\delta=1-2=-1$. Đến cả dấu cũng đổi.

Nhưng dù là trường hợp nào, nếu hàng kế tiếp trong buffer đã thuộc ván mới thì trace phải dừng ở đây. Vậy ta cần hai mask. Mask thứ nhất hỏi: *sau bước này còn giá trị không?* Nó quyết định bootstrap. Mask thứ hai hỏi: *hàng sau có thuộc cùng ván không?* Nó quyết định trace. Bước bị cắt trả lời "còn" cho câu đầu và "không" cho câu sau, nên gộp làm một cờ thì chắc chắn sai một bên.

Bạn có thể tự bắt lỗi này. Tạo buffer có hai ván, đặt TD error ở hàng đầu của ván thứ hai thật lớn, rồi tính advantage của ván thứ nhất. Con số ấy phải không đổi. Sau đó thử đổi value của quan sát cuối trước reset: chỉ ván được phép bootstrap mới bị ảnh hưởng. [R10](lesson:rl-actor-critic) dùng lại đúng hai mask này cho GAE.

## R7.6 | TD không phải là hạ gradient của Bellman error

Tới đây ta cập nhật bằng công thức "kéo về phía mục tiêu" mà chưa hỏi nó có đang làm giảm một loss nào không. Nhìn $\alpha\,[r+\gamma V(s')-V(s)]$, ta dễ nghĩ đây là một bước gradient descent trên bình phương của phần trong ngoặc. Thử trên bài toán nhỏ nhất có thể: một trạng thái tự quay về chính nó, reward $1$, $\gamma=0{,}9$, value là một tham số $V_w(s)=w$. Khi đó TD error là $1+0{,}9w-w=1-0{,}1w$.

TD coi mục tiêu $1+0{,}9w$ như một con số cố định, nên bước cập nhật là $w\leftarrow w+\alpha(1-0{,}1w)$. Vì chỉ lấy đạo hàm qua một nửa biểu thức, nó được gọi là **semi-gradient**. Còn nếu hạ gradient thật của $\tfrac12[1+0{,}9w-w]^2$, đạo hàm đi qua cả hai chỗ có $w$ và cho hệ số $-0{,}1$, nên bước chỉ còn $0{,}1\,\alpha(1-0{,}1w)$.

Hai cách cùng dừng ở $w=10$, nhưng một bên đi nhanh gấp mười lần. Khi nhiều trạng thái dùng chung đặc trưng và bước chuyển có ngẫu nhiên, khác biệt không còn gói gọn trong một hệ số nhân như vậy. Hạ gradient của bình phương Bellman error *kỳ vọng* còn vướng thêm một chuyện: gradient của nó là tích của hai kỳ vọng, nên muốn ước lượng không lệch bạn cần hai mẫu $s'$ độc lập từ cùng một trạng thái (vấn đề double sampling). Bình phương TD error của từng mẫu rồi lấy trung bình lại là một mục tiêu khác nữa.

Vì vậy ta không thể chứng minh TD hội tụ bằng câu "mỗi bước đều làm giảm một loss như học có giám sát". R9 có một ví dụ tính tay cho thấy với hàm tuyến tính và dữ liệu off-policy, cập nhật này còn có thể đẩy $w$ ra xa mãi.

Cho gradient đi qua mục tiêu hay chặn nó lại là một quyết định bạn còn gặp nhiều lần. DQN ở R9 chặn. Trong chưng cất, [RF1](lesson:rf-moving-objectives) có hai đoạn mã in ra cùng một loss, chỉ khác một chữ `detach`, mà một bên học còn một bên đứng yên.

## R7.7 | "Ván nào cũng kết thúc" vẫn chưa đủ

Còn MC thì sao? Nó lấy trung bình return thật nên không vướng chuyện semi-gradient, nhưng có một điều kiện dễ bỏ qua khi dùng $\gamma=1$. Nghe nói ván nào cũng chắc chắn kết thúc, ta yên tâm rằng return trung bình là một con số đàng hoàng. Nhưng có những trò chơi luôn dừng mà số bước trung bình vẫn vô hạn, vì thỉnh thoảng lại có một ván dài kinh khủng. Khi đó trung bình của return có thể không tồn tại, hoặc phương sai của nó vô hạn, và lời hứa "chơi nhiều thì trung bình đúng" không còn chỗ dựa.

Vì thế, muốn phát biểu gì về độ lệch hay phương sai của MC, bạn cần giả định thêm về độ dài ván và độ lớn của reward, chẳng hạn ván có số bước tối đa và reward bị chặn. Không cờ `done` nào thay được giả định ấy. Và dù bạn dùng một bước, $n$ bước hay $\lambda$-return, chỗ kết thúc và chỗ bị cắt vẫn phải xử lý như trên.

[[29 summary]]
.items
- MC lấy return đã quan sát, TD lấy một bước rồi tin lời đoán của mình, còn n-step và $\lambda$-return là cả dải nằm giữa.
- Trace đưa TD error hiện tại về cho các trạng thái vừa đi qua. Nó khớp với cách nhìn tới trước khi value được giữ cố định trong lúc tính.
- Bị cắt không phải là kết thúc: hãy bootstrap bằng quan sát cuối trước khi reset, nhưng đừng để trace chạy sang ván sau.
- TD là semi-gradient, không phải hạ gradient của Bellman error. Và muốn nói về trung bình hay phương sai của return, bạn cần giả định về độ dài ván và reward.
[[/]]

[[30 quiz]]
.qs
Q: Ta ngừng thu dữ liệu vì hết giờ, ván vẫn còn dở. Với $r=1$, $\gamma=0{,}9$, $V(s')=4$, mục tiêu TD một bước là bao nhiêu?
A) $1$
*B) $4{,}6$
C) $0$
D) $-4$
E: Bài toán chưa kết thúc nên tương lai vẫn đáng giá: $1+0{,}9\times4=4{,}6$. Con số $1$ chỉ đúng khi ván kết thúc thật.

Q: Ván kết thúc thật và giá trị sau đó bằng 0. Khi $\lambda=1$, ta đang kéo $V$ về phía con số nào?
*A) Return tính tới cuối ván
B) Mục tiêu TD một bước
C) Reward của riêng bước này
D) Giá trị của trạng thái sau khi reset
E: Cộng các TD error với $\lambda=1$, mọi $V$ ở giữa triệt tiêu từng cặp, chỉ còn return trừ đi $V$ của trạng thái đang xét.

Q: Trong lab, cách nhìn tới trước và cách dùng trace cho cùng kết quả nhờ điều kiện nào?
A) Value được cập nhật sau mỗi bước
B) Không dùng chiết khấu
*C) Bảng value giữ cố định trong lúc cộng các cập nhật
D) Dữ liệu do một policy khác sinh ra
E: Nếu $V$ đổi giữa chừng thì các TD error về sau được tính từ một bảng khác, và hai tổng nói chung không còn bằng nhau.

Q: Một trạng thái tự quay về chính nó, reward $1$, $\gamma=0{,}9$, $V=w$. Cập nhật TD cộng vào $w$ bao nhiêu?
*A) $\alpha(1-0{,}1w)$
B) $0{,}1\,\alpha(1-0{,}1w)$
C) $\alpha w$
D) $0$
E: TD coi mục tiêu là hằng số nên chỉ nhân $\delta$ với $\nabla V=1$. Lựa chọn ‹B› là bước hạ gradient của nửa bình phương Bellman error, trong đó đạo hàm còn đi qua cả mục tiêu.

Q: Biết rằng ván nào cũng chắc chắn kết thúc. Đã đủ để nói return Monte Carlo có trung bình và phương sai hữu hạn chưa?
A) Đủ rồi
*B) Chưa, còn cần giả định về độ dài ván và độ lớn của reward
C) Đủ, nếu $\gamma=1$
D) Đủ, nếu dữ liệu có cờ `done`
E: Ván luôn dừng vẫn có thể có số bước trung bình vô hạn. Khi đó return cũng có thể không có trung bình hữu hạn.
[[/]]
