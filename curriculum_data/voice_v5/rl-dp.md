@lesson rl-dp | R6 | Dynamic Programming: Policy Evaluation, Policy Iteration & Value Iteration
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.p.mathdeep.h3.p.p.code.reflist.h3.p.p.p.p.p.h3.p.h3.p.summary.quiz
@title
Lập trình động: từ chấm điểm policy đến tìm policy tốt nhất
@short
Lập trình động cho RL
@lede
Nếu có trong tay toàn bộ luật chơi, bạn có tính ra được cách chơi tốt nhất mà không cần chơi thử ván nào không? Có, và chỉ cần lặp hai việc: chấm điểm cách chơi hiện tại, rồi sửa nó theo bảng điểm vừa có.
@studio
- Hãy phân biệt ba câu cho một người mới học: "thuật toán đã giải xong", "mô hình của ta đúng với thực tế", và "policy này chơi tốt". Cho ví dụ có câu đầu đúng mà câu cuối sai.
- Tự suy chặn trên $2\gamma\varepsilon/(1-\gamma)$ cho policy tham lam, rồi thay sai số value bằng Bellman residual. Mỗi bước cần giả định gì?
- Bạn phải viết điều kiện dừng cho một chương trình lập kế hoạch dùng mô hình học được. Bạn sẽ kiểm tra những gì để biết nó giải đủ chính xác, và những gì để biết mô hình có đáng tin không?
@body

[[0 meaning]]
.why Ở R2 bạn đã viết phương trình Bellman và tính tay giá trị của một policy có sẵn. Còn thiếu một bước: dùng những giá trị đó để có policy tốt hơn, rồi biết lúc nào thì dừng lại được. Các thuật toán trong bài là bản gốc mà Q-learning, actor–critic và nhiều phương pháp khác tìm cách bắt chước khi không có luật chơi.
.learn
- Phân biệt phương trình Bellman để chấm một policy với phương trình Bellman để tìm policy tốt nhất.
- Tự viết policy iteration và value iteration trên một MDP nhỏ.
- Dùng Bellman residual để biết value còn sai bao nhiêu, thay vì nhìn policy thấy hợp lý thì dừng.
- Tách ba loại sai số: giải chưa xong, mô hình sai, và policy chọn nhầm vì value sai.
.pre R1 (MDP); R2 (phương trình Bellman, bản lấy trung bình và bản lấy $\max$); nhân ma trận và kỳ vọng có điều kiện.
.next R7 và R8 thay luật chơi bằng các lần chơi thử; W1 lập kế hoạch bằng một mô hình tự học.
[[/]]

## R6.1 | Biết luật chơi nghĩa là biết những gì?

"Biết luật chơi" ở đây có nghĩa rất cụ thể. Với mọi trạng thái $s$ và hành động $a$, bạn có sẵn xác suất chuyển $P(s'\mid s,a)$ và phần thưởng trung bình $r(s,a)$. Số trạng thái hữu hạn, phần thưởng bị chặn, $\gamma<1$. Trạng thái kết thúc được viết như một cái hố: vào rồi thì ở mãi đó và nhận 0.

Có đủ những thứ ấy, ta không cần chơi thử. Mỗi lần cập nhật một trạng thái, ta lấy trung bình trên *mọi* chuyện có thể xảy ra, theo đúng xác suất. Nếu bạn chỉ chạy một quỹ đạo rồi dùng kết quả của nó thì đó đã là phương pháp lấy mẫu, chuyện của R7.

Việc đầu tiên là chấm điểm một policy cố định. Trộn $P$ và $r$ theo xác suất chọn hành động của $\pi$, ta được $P^\pi$ và $r^\pi$, và bài toán rút về một hệ phương trình tuyến tính. Bạn có thể giải thẳng, hoặc đoán đại rồi cập nhật nhiều lần. Hai cách tốn công khác nhau nhưng cùng về một đáp án.

[[4 mathdeep]]
% công thức (giữ nguyên): V^\pi=r^\pi+\gamma P^\pi V^\pi,\quad V^\pi=(I-\gamma P^\pi)^{-1}r^\pi,\quad \|T^\pi u-T^\pi v\|_\infty\leq\gamma\|u-v\|_\infty
.name Chấm điểm một policy, và vì sao cách lặp chạy được
.whole Vế đầu là phương trình Bellman viết cho mọi trạng thái cùng lúc. Vế giữa là nghiệm giải thẳng. Vế cuối nói về phép cập nhật $T^\pi$ (lấy phần thưởng cộng $\gamma$ nhân giá trị bước sau). Ký hiệu $\|u-v\|_\infty$ là chỗ lệch lớn nhất giữa hai bảng giá trị, xét trên mọi trạng thái. Lấy hai lời đoán bất kỳ, sau một lần cập nhật chỗ lệch ấy chỉ còn tối đa $\gamma$ lần lúc trước.
.intuition Vì mọi lời đoán cứ xích lại gần nhau, cuối cùng chúng tụ về đúng một điểm. Bắt đầu từ đâu cũng được. Với $\gamma=0{,}9$, mỗi lượt bớt ít nhất 10% sai số; với $\gamma$ sát 1 thì có thể phải chờ rất lâu, và với $\gamma=1$ thì lập luận này không còn dùng được.
.origin Bạn có thể tự chứng minh: lấy hiệu hai vế, các phần thưởng triệt tiêu, còn lại $\gamma$ nhân một trung bình của $u-v$, mà trung bình thì không vượt quá giá trị lớn nhất.
[[/]]

[[5 anim]]
% scene=valuegrid id=anim-rl-dp-1
.lens Mỗi lượt cập nhật, thông tin về ô đích lan xa thêm đúng một ô. Đếm xem ô xa nhất phải chờ mấy lượt.
[[/]]

[[6 conceptlab]]
% model=return id=rl-dp-lab-1
.lens Kéo $\gamma$ và xem return của cùng một chuỗi phần thưởng thay đổi. Hãy nhớ lại cảm giác này khi tới ví dụ ở R6.3.
[[/]]

## R6.2 | Chấm điểm, sửa, rồi chấm lại

Đã có bảng điểm $V^\pi$, làm sao cho policy khá hơn? Đứng ở từng trạng thái và hỏi: nếu bước này mình chọn khác đi, còn về sau vẫn chơi như cũ, thì được bao nhiêu? Câu trả lời là

$$Q^\pi(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)V^\pi(s')$$

Gọi $\pi'$ là policy chọn hành động có $Q^\pi$ lớn nhất ở mỗi trạng thái. Đi theo $\pi'$ một bước rồi quay về $\pi$ thì chắc chắn không thua: $Q^\pi(s,\pi'(s))\ge V^\pi(s)$, vì số lớn nhất không thể nhỏ hơn trung bình. Tới trạng thái kế tiếp, ta lại đi theo $\pi'$ thêm một bước nữa, và cũng vì lý do ấy mà không thua cách vừa rồi. Kéo dài mãi, ta được một người chơi theo $\pi'$ từ đầu tới cuối. Vậy $V^{\pi'}\ge V^\pi$ ở mọi trạng thái. Sửa theo kiểu tham lam như thế không bao giờ làm policy tệ đi, miễn là bảng điểm được tính đúng.

Lặp hai việc "chấm" và "sửa" cho tới khi policy không đổi nữa, ta có **policy iteration**. Một chi tiết khi viết code: nếu hai hành động bằng điểm, hãy luôn chọn theo cùng một quy tắc, kẻo chương trình đổi qua đổi lại mãi.

Cũng không nhất thiết phải chấm thật chính xác rồi mới sửa. Ý tưởng để hai việc xen kẽ nhau, việc nào cũng có thể làm dở, gọi là *generalized policy iteration*, và gần như mọi thuật toán RL đều là một dạng của nó. Actor–critic là ví dụ dễ thấy: critic chấm, actor sửa, chẳng bên nào đợi bên kia làm xong.

Đi tới cùng, ta gộp luôn hai việc vào một phép tính: mỗi lần cập nhật đều lấy hành động tốt nhất. Đó là **value iteration**. Bạn đã thấy một phép thay giống hệt ở CL3, khi forward đổi phép cộng mọi đường thành phép lấy đường tốt nhất và trở thành Viterbi.

[[10 mathdeep]]
% công thức (giữ nguyên): V_{k+1}(s)=\max_a\left[r(s,a)+\gamma\sum_{s\prime}P(s\prime|s,a)V_k(s\prime)\right],\quad \|V-V^*\|_\infty\leq\frac{\|T^*V-V\|_\infty}{1-\gamma}
.name Value iteration, và cách biết mình còn sai bao nhiêu
.whole Vế trái giống phép cập nhật ở trên, chỉ thay trung bình theo policy bằng $\max$. Vế phải cho ta một thước đo: cập nhật $V$ thêm một lần bằng $T^*$, xem nó đổi bao nhiêu (gọi là Bellman residual), rồi chia cho $1-\gamma$.
.intuition Nghiệm đúng thì cập nhật xong không đổi gì. Nếu còn đổi ít thì ta đã ở gần. Nhờ công thức này, bạn biết mình sai tối đa bao nhiêu mà không cần biết đáp án.
.origin Cận này suy từ tính co lại ở mục trước, áp cho $T^*$. Nó nói về sai số của value. Policy rút ra từ value ấy thiệt bao nhiêu thì cần thêm một bước, ở R6.5.
[[/]]

:::far Lời đáp cho câu đố ở bài K-means
[CL1](lesson:cl-kmeans) xếp K-means, EM và policy iteration cạnh nhau: giữ một nửa, sửa nửa kia, không bao giờ thụt lùi. Bài ấy để ngỏ vì sao hai thuật toán đầu có thể kẹt, còn policy iteration thì không. Lý do là thế này. Khi không trạng thái nào còn sửa được, value của policy thỏa phương trình Bellman có $\max$, và phương trình ấy chỉ có một nghiệm là $V^*$. K-means thì có nhiều chỗ đứng yên, chỗ nào cũng làm nó dừng.
:::

## R6.3 | Kẹo nhỏ bây giờ hay kẹo to lát nữa?

Lấy một ví dụ nhỏ đủ để tính nhẩm. Ở trạng thái 0 bạn có hai lựa chọn: thoát ngay và nhận $0{,}4$, hoặc đi sang trạng thái 1, chưa nhận gì, rồi bước sau nhận 1. Với $\gamma=0{,}9$, đường dài đáng giá $0{,}9\times1=0{,}9$, hơn hẳn $0{,}4$. Ai chỉ nhìn phần thưởng trước mắt sẽ chọn sai.

Đổi $\gamma$ xuống $0{,}2$ thì đường dài chỉ còn $0{,}2$, và thoát ngay lại đúng. Thuật toán không hề hỏng. Đề bài đã đổi, nên đáp án đổi theo.

Với ví dụ nhỏ này, lập trình động cho ngay đáp án. Đem ra ngoài, nó có hai điểm yếu. Nếu luật chơi bạn đưa vào bị sai, nó sẽ giải rất chính xác một bài toán khác. Và nếu số trạng thái quá lớn, như số câu văn có thể viết ra, thì không thể đi qua hết. Phần còn lại của RL tìm cách sống chung với hai điểm yếu này: học từ mẫu, xấp xỉ bằng mạng nơ-ron, và học luôn cả mô hình của thế giới, nhưng phần lớn vẫn dựa vào phương trình Bellman.

[[14 code]]
.title Giải một MDP nhỏ bằng hai con đường
.prompt Code có đúng ví dụ ở trên, thêm một hành động "lặp lại" bị trừ $0{,}1$ ở trạng thái 1. Hãy giải bằng cả policy iteration và value iteration. Trước khi chạy, viết ra giấy: $V^*$ của hai trạng thái là bao nhiêu, và policy ban đầu (thoát sớm, lặp mãi) sẽ được sửa ở đâu trước?
.explain Hai cách phải gặp nhau ở $V^*=(0{,}9;\ 1;\ 0)$, và residual gần bằng 0. Sau đó đổi phần thưởng thoát sớm hoặc $\gamma$ rồi đoán policy mới. Khi bạn đổi đề, dòng `assert` ghi sẵn đáp số cũ sẽ báo lỗi, và đó là chuyện đúng.
[[/]]

[[15 reflist]]
[[/]]

## R6.4 | Bao giờ thì dừng được?

Chạy value iteration, bạn thấy các con số đổi ngày càng ít. Dừng ở đâu là đủ? Muốn trả lời, ta tách ba thứ đang có trong chương trình. *Mô hình* mô tả thế giới. *Policy* chọn hành động. *Value* là lời đoán xem policy ấy được bao nhiêu. Chấm điểm chỉ sửa value, còn cải thiện thì sửa policy. Vì vậy value còn đổi chưa chắc policy còn đổi, và policy đứng yên cũng chưa chắc value đã chính xác.

Đi lại ví dụ trên theo từng vòng để thấy điều đó. Gọi hai trạng thái là $s$ và $u$. Tại $s$: thoát nhận $0{,}4$, hoặc đi tới $u$. Tại $u$: kết thúc và nhận 1, hoặc lặp lại và nhận $-0{,}1$. Policy ban đầu chọn thoát ở $s$ và lặp ở $u$.

Chấm điểm policy này. Tại $u$, $V(u)=-0{,}1+0{,}9V(u)$, giải ra $V(u)=-1$. Khi ấy đi từ $s$ sang $u$ chỉ đáng $0{,}9\times(-1)=-0{,}9$, nên thoát vẫn hơn. Lần sửa đầu tiên chỉ đổi được hành động ở $u$: thôi lặp, chuyển sang kết thúc.

Chấm lại, $V(u)=1$. Bây giờ đi sang $u$ đáng $0{,}9$, và lần sửa thứ hai mới đổi được hành động ở $s$. Một sai lầm ở phía sau đã che mất cơ hội ở phía trước, nên phải mất hai vòng mới sửa hết.

Giờ tới tiêu chí dừng. Giả sử residual là $0{,}01$. Với $\gamma=0{,}9$, value sai tối đa $0{,}01/(1-0{,}9)=0{,}1$. Cùng residual ấy mà $\gamma=0{,}99$ thì chặn trên thành $1$. Con số $0{,}01$ trông đều nhỏ, ý nghĩa lại khác nhau mười lần. Vì vậy hãy quyết định bạn chấp nhận value sai bao nhiêu trước, rồi suy ngược ra ngưỡng residual. Và nhớ tính residual trên chính bảng value mà bạn sẽ trả về, đừng lấy chênh lệch của hai vòng trước đó.

:::slow Vì sao lại chia cho $1-\gamma$?
Lấy $\gamma=0{,}5$ cho dễ cộng. Cập nhật $V$ thêm một lần, bạn thấy nó đổi $1$. Phép cập nhật co mọi khoảng cách còn một nửa, nên lần kế đổi nhiều nhất $0{,}5$, lần sau nữa $0{,}25$, và cứ thế. Cộng cả quãng đường tới đáp án, nhiều nhất là $1+0{,}5+0{,}25+\cdots=2$, đúng bằng $1/(1-0{,}5)$. Khi $\gamma$ sát 1, mỗi bước chỉ ngắn hơn bước trước một chút, nên quãng đường còn lại có thể rất dài.
:::

Có một trường hợp mọi kiểm tra đều đẹp mà kết quả vẫn sai: mô hình sai. Giả sử thực tế đi từ $s$ chỉ tới được $u$ với xác suất $0{,}1$, còn mô hình ghi 1. Residual vẫn bằng 0, mọi `assert` vẫn qua, và chương trình tự tin chọn con đường tệ. Residual chỉ cho biết bạn đã giải xong bài toán *được viết ra*.

Hai câu để tự kiểm. Với $\gamma=0{,}2$ và $u$ đã chơi tối ưu, ở $s$ nên làm gì? Thoát, vì $0{,}2<0{,}4$. Nếu trạng thái kết thúc cứ phát ra phần thưởng 1 ở mỗi bước, có đặt giá trị của nó bằng 0 được không? Không, vì khi đó nó không còn là điểm kết thúc, mà là một việc kéo dài mãi với tổng $1/(1-\gamma)$.

Khi viết code cho bài của mình, bạn nên thêm một phép thử rẻ tiền: đổi tên hai hành động cho nhau, kèm theo phần thưởng và xác suất chuyển của chúng. $V^*$ phải y nguyên, còn chỉ số trong policy phải đổi theo. Phép thử này bắt được lỗi nhầm chỉ số mà một lần so đáp số có thể bỏ sót. Nếu bước chuyển có ngẫu nhiên, hãy kiểm tra thêm mỗi hàng xác suất cộng lại bằng 1.

## R6.5 | Value sai một chút thì policy thiệt bao nhiêu?

Thứ ta đem đi dùng là policy, nên cần dịch "value sai $\varepsilon$" thành "policy kém bao nhiêu". Giả sử $\lVert V-V^*\rVert_\infty\le\varepsilon$, và $\pi$ chọn tham lam theo $V$.

Điểm của một hành động là $r(s,a)$ cộng $\gamma$ nhân giá trị trung bình của trạng thái sau. Phần thưởng thì đúng, chỉ $V$ là sai, nên điểm ấy lệch tối đa $\gamma\varepsilon$. Trường hợp xấu nhất, hành động tốt bị chấm thấp đi $\gamma\varepsilon$, đồng thời hành động kém được chấm cao lên $\gamma\varepsilon$. Vậy ở *mỗi bước*, chọn nhầm chỉ thiệt nhiều nhất $2\gamma\varepsilon$. Nhưng policy có thể nhầm ở mọi bước, bước sau chiết khấu thêm $\gamma$. Cộng hết lại:

$$\lVert V^*-V^\pi\rVert_\infty\le2\gamma\varepsilon\,(1+\gamma+\gamma^2+\cdots)=\frac{2\gamma\varepsilon}{1-\gamma}$$

Trong thực tế ta không biết $\varepsilon$, chỉ đo được residual $\delta=\lVert T^*V-V\rVert_\infty$. Mục trước cho $\varepsilon\le\delta/(1-\gamma)$. Thay vào, chặn trên trở thành $2\gamma\delta/(1-\gamma)^2$. Với $\gamma=0{,}9$ và $\delta=0{,}01$, nó bằng $1{,}8$, khá lớn so với phần thưởng tối đa là 1 trong ví dụ của ta.

Chặn này tính cho trường hợp xấu nhất nên thường rộng hơn thiệt hại thật rất nhiều, nhất là khi $\gamma$ gần 1. Nó cũng chỉ nói về return có chiết khấu, không nói gì về an toàn hay độ chính xác theo thước đo khác. Và nếu residual được tính bằng một mô hình tự học, chặn trên cũng chỉ đúng trong thế giới của mô hình đó. [R15](lesson:rl-model-based) sẽ tách riêng phần sai do mô hình và phần sai do lập kế hoạch.

## R6.6 | Khi chỉ có mẫu, đừng đo residual như cũ

Từ R7 trở đi ta mất bảng xác suất, chỉ còn từng lần chơi thử. Mỗi mẫu vẫn cho một ước lượng đúng về trung bình của vế phải phương trình Bellman, với điều kiện mẫu được lấy theo đúng luật chơi. Bạn dễ nghĩ rằng cứ lấy trị tuyệt đối của sai lệch rồi tìm số lớn nhất, như cách ta tính residual, là xong.

Cách ấy hỏng ngay cả khi $V$ đã hoàn toàn đúng. Từng mẫu vẫn lệch lên lệch xuống do may rủi. Trị tuyệt đối làm mọi độ lệch thành dương, phép $\max$ lại chọn độ lệch lớn nhất, đúng cái bẫy ở R2.6. Bạn vẫn đọc ra một residual khác 0, và con số ấy đo nhiễu chứ không đo sai số của $V$.

Một thay đổi khác là không phải trạng thái nào cũng được cập nhật đều. Lập luận co lại cần mọi trạng thái được ghé đủ nhiều; chỗ nào bị bỏ quên thì giá trị ở đó đứng yên với lời đoán ban đầu. Khi đặt điều kiện dừng, bạn hãy ghi lại ba thứ: phép cập nhật nào, đã đi qua những trạng thái nào, và bảng value nào được trả về. R7 bắt đầu từ chính chỗ này.

[[26 summary]]
.items
- Chấm điểm thì giữ policy và sửa value. Cải thiện thì dùng value để đổi policy. Lặp hai việc này là policy iteration; gộp vào một phép $\max$ là value iteration.
- Với $\gamma<1$ và mô hình hữu hạn, mỗi lượt cập nhật làm sai số co lại ít nhất theo hệ số $\gamma$, nên đoán từ đâu cũng về cùng một nghiệm.
- Residual chia cho $1-\gamma$ là chặn trên của sai số value. Residual bằng 0 chỉ nói bài toán được viết ra đã giải xong, không nói mô hình đúng.
- Value sai $\varepsilon$ thì policy tham lam thiệt tối đa $2\gamma\varepsilon/(1-\gamma)$, trong thế giới mà mô hình mô tả.
[[/]]

[[27 quiz]]
.qs
Q: Khi chấm điểm một policy (policy evaluation), thứ gì được giữ nguyên?
*A) Policy $\pi$
B) Mọi value, đều bằng 0
C) Hành động tham lam, tính lại ở mỗi vòng
D) Seed của môi trường
E: Ta đang hỏi "chơi theo cách này thì được bao nhiêu", nên cách chơi phải đứng yên. Nếu đổi hành động tham lam giữa chừng thì đã sang việc cải thiện.

Q: Thoát ngay nhận $0{,}4$, hoặc đi tiếp để bước sau nhận 1, với $\gamma=0{,}9$. Chọn gì?
A) Thoát ngay
*B) Đi tiếp
C) Hai lựa chọn bằng nhau
D) Không tính được, dù đã biết luật chơi
E: Đi tiếp đáng giá $0{,}9$, lớn hơn $0{,}4$. Nếu $\gamma=0{,}2$ thì đường dài chỉ còn $0{,}2$ và câu trả lời đảo lại.

Q: Lập luận "sau mỗi lượt, sai số chỉ còn tối đa $\gamma$ lần" cần $\gamma<1$. Với một công việc kéo dài mãi và $\gamma=1$ thì sao?
A) Mọi kết quả trong bài vẫn giữ nguyên
B) Không cần phần thưởng nữa
*C) Phải tìm lập luận khác, vì hệ số co không còn nhỏ hơn 1
D) Policy iteration sẽ không cần mô hình
E: Với $\gamma=1$, hai lời đoán không nhất thiết xích lại gần nhau, và tổng phần thưởng có thể vô hạn. Phần thưởng trung bình mỗi bước, hay bài toán chắc chắn kết thúc, cần cách chứng minh riêng.

Q: Value sai tối đa $\varepsilon$ và $\pi$ chọn tham lam theo value đó. Policy thiệt tối đa bao nhiêu trong MDP hữu hạn có chiết khấu?
A) $\varepsilon$
B) $2\varepsilon$
*C) $2\gamma\varepsilon/(1-\gamma)$
D) $0$
E: Mỗi bước chọn nhầm thiệt nhiều nhất $2\gamma\varepsilon$. Sai lầm có thể lặp lại ở mọi bước sau, nên cộng theo cấp số nhân và được thêm $1/(1-\gamma)$.

Q: Tính trên một mô hình tự học, Bellman residual bằng đúng 0. Value có đúng với thế giới thật không?
A) Có, vì residual bằng 0
B) Có, nếu hệ phương trình được giải chính xác
C) Có, nếu đã lặp đủ nhiều lượt
*D) Chưa chắc, vì mô hình có thể sai
E: Residual bằng 0 nghĩa là đã giải xong bài toán mà mô hình mô tả. Mô hình có giống thực tế hay không là câu hỏi khác, phải kiểm tra bằng dữ liệu thật.
[[/]]
