@lesson rl-average-reward | R16 | Continuing RL: Average Reward, Gain, Differential Value & Poisson Equation
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Khi công việc không có hồi kết: chấm điểm theo trung bình mỗi bước
@short
Reward trung bình mỗi bước
@lede
Một máy chủ phục vụ suốt ngày đêm thì không có lúc nào "hết ván" để cộng điểm. Vậy ta so hai cách vận hành nó bằng con số nào?
@studio
- Có hai dòng reward: một dòng cho 10 rồi 0 mãi, một dòng cho 1 mỗi bước. Dùng chúng để giải thích cho một người bạn: gain đo gì, bias đo gì, và vì sao cần cả hai.
- Tự giải lại hệ hai trạng thái trong bài: tìm phân phối dừng $(2/3,\,1/3)$, gain $1$, bias $(0,\,5)$ khi neo ở trạng thái đầu, rồi nghiệm có trung bình bằng $0$.
- Chọn một hệ thống chạy liên tục mà bạn biết. Viết ra: khi nào nó bị khởi động lại, mỗi hành động tốn bao lâu, nó có quên được trạng thái ban đầu không, và bạn sẽ đo trong khoảng thời gian nào.
@body

[[0 meaning]]
.why Ở các bài trước, chiết khấu $\gamma<1$ giữ cho tổng reward vô hạn vẫn là một con số. Khi công việc kéo dài mãi, ta còn một cách hỏi khác, tự nhiên hơn: về lâu dài, mỗi bước được bao nhiêu? Bài này định nghĩa câu hỏi đó cho chặt, và chỉ ra phần thông tin mà con số trung bình bỏ sót.
.learn
- Phân biệt ba mục tiêu: tổng có chiết khấu, tổng trong một ván, và trung bình dài hạn.
- Tự giải gain và bias của một hệ hai trạng thái bằng tay.
- Hiểu vì sao đặt thẳng $\gamma=1$ thì phương trình cũ không giải được nữa.
- Nhận ra khi nào phải chia cho thời gian chứ không chia cho số quyết định.
.pre R1 và R2 về return có chiết khấu; R6 về phương trình Bellman khi biết luật chơi; R7 về TD error; M3 về phân phối dừng; LA1 và B1 để giải hệ phương trình tuyến tính.
.next R17 lo phần mà mọi con số trung bình đều giấu đi: chi phí và những sự cố hiếm. R23 gặp lại chuyện mỗi lựa chọn kéo dài một khác.
[[/]]

Từ đầu khóa tới giờ, bạn hay cộng reward từ đầu tới cuối ván. Hôm nay ta bỏ đi chữ "cuối" và xem phải thay phép cộng ấy bằng gì.

## R16.1 | Cộng mãi thì được vô hạn, vậy cộng để làm gì?

Lấy một công việc cho đều 1 điểm mỗi bước và không bao giờ dừng. Tổng điểm là vô hạn. Việc khác cho 2 điểm mỗi bước, tổng cũng vô hạn. Việc sau rõ ràng tốt hơn, nhưng tổng không nói được điều ấy.

Bạn đã biết một lối thoát: nhân điểm ở tương lai với $\gamma^t$ để tổng $\mathbb E[\sum_t\gamma^t r_t]$ hữu hạn. Lối thoát thứ hai là chia cho thời gian. Ta lấy trung bình của $T$ bước đầu, rồi cho $T$ lớn dần:

$$g_\pi=\lim_{T\to\infty}\frac1T\,\mathbb E_\pi\Big[\sum_{t=0}^{T-1}r_t\Big]$$

Con số $g_\pi$ gọi là **gain**, tức tốc độ kiếm điểm dài hạn của policy $\pi$, tính trên mỗi bước. Dĩ nhiên giới hạn ấy phải tồn tại, và ta phải nói rõ hệ xuất phát từ đâu.

Hai lối thoát này có thể chọn ra hai kẻ thắng khác nhau. Dòng A cho 10 điểm ngay lúc đầu rồi 0 mãi mãi. Dòng B cho 1 điểm mỗi bước. Gain của A là 0, của B là 1, nên theo trung bình thì B hơn. Tính theo chiết khấu $\gamma=0{,}5$: A được 10, B được $1+0{,}5+0{,}25+\dots=1/(1-0{,}5)=2$, và A hơn. Đổi sang $\gamma=0{,}95$: A vẫn 10, B lên 20, và B lại hơn.

Không ai tính sai ở đây, chỉ là mỗi con số trả lời một câu hỏi khác. Ví dụ cũng gợi ý rằng $\gamma$ gần 1 thì giống với trung bình dài hạn. Gợi ý ấy đúng tới đâu, ta sẽ xem ở R16.5.

[[3 anim]]
% scene=valuegrid id=anim-rl-average-reward-1
.lens Đổi discount giữa $0{,}9$ và $0{,}5$ rồi xem giá trị của ô đích lan xa tới đâu. Đây là cách nhìn có chiết khấu, để bạn so với cách lấy trung bình.
[[/]]

[[4 conceptlab]]
% model=average_reward id=rl-average-reward-lab-1
.lens Kéo hai xác suất nhảy qua lại. Trước khi xem gain, hãy đoán về lâu dài hệ ở trạng thái có thưởng bao nhiêu phần thời gian.
[[/]]

## R16.2 | Về lâu dài, hệ ở đâu bao nhiêu phần thời gian?

Muốn biết mỗi bước trung bình được mấy điểm, ta cần biết hệ hay ở những trạng thái nào. Hãy thả một hệ hữu hạn chạy thật lâu dưới một policy cố định rồi đếm tỉ lệ thời gian ở từng trạng thái. Nếu từ trạng thái nào cũng có thể đi tới mọi trạng thái khác (gọi là *irreducible*), các tỉ lệ này tiến tới một phân phối duy nhất $d_\pi$. Đó là **phân phối dừng** ở M3, nơi ta thả một nghìn người đi dạo rồi đếm xem bao nhiêu người ở mỗi chỗ. Biết tỉ lệ thời gian rồi thì gain chỉ còn là một trung bình có trọng số:

$$g_\pi=\sum_s d_\pi(s)\,r_\pi(s)$$

Ở đây $r_\pi(s)$ là reward trung bình của một bước đi từ $s$ khi theo $\pi$. Kết quả không phụ thuộc nơi xuất phát. Hệ có thể đi theo chu kỳ, chẳng hạn luân phiên hai trạng thái chẵn lẻ. Khi ấy xác suất ở từng thời điểm cứ dao động, nhưng trung bình theo thời gian vẫn có thể ổn định.

Điều kiện "đi đâu cũng tới" đáng để kiểm tra. Hình dung một ngã ba một chiều: rẽ trái vào khu cho 1 điểm mỗi bước, rẽ phải vào khu cho 3 điểm, và đã vào thì không ra được. Lúc này gain tùy vào bạn rẽ hướng nào, nên không có một con số chung cho mọi điểm xuất phát.

Còn một nhầm lẫn khác, giữa công việc và cách ta thu dữ liệu. Cắt một dòng chạy liên tục thành từng đoạn 1.000 bước để huấn luyện thì công việc vẫn là liên tục. Ngược lại, một ván cờ có luật kết thúc thì vẫn là việc theo ván, dù bạn chơi một triệu ván. Hãy ghi rõ lúc nào bắt đầu lại và thời gian đếm thế nào, vì các định lý về trung bình dài hạn dựa vào những điều đó. Chúng cũng không tự áp dụng cho một mạng actor–critic bất kỳ.

## R16.3 | Phần thông tin mà con số trung bình bỏ sót

Một quán cà phê lúc đông lúc vắng, về lâu dài được 1 điểm mỗi bước. Bạn nhận quán đúng lúc đang đông, người khác nhận lúc đang vắng. Bạn có lợi hơn trong vài bước đầu, vậy mà gain của hai người bằng nhau. Ta cần thêm một đại lượng đo lợi thế tạm thời của từng trạng thái **so với** tốc độ chung.

Đại lượng ấy ký hiệu $h_\pi(s)$, gọi là *bias* hay *differential value*. (Chữ *bias* này chỉ trùng tên với độ lệch của một ước lượng.) Nó gắn với gain qua một phương trình rất giống Bellman, gọi là phương trình Poisson:

$$g_\pi+h_\pi(s)=r_\pi(s)+\sum_{s'}P_\pi(s'\mid s)\,h_\pi(s')$$

Vế phải quen thuộc: reward bước này cộng giá trị trung bình của nơi sắp tới, không có $\gamma$. Vế trái có thêm $g_\pi$. Chuyển nó sang phải thành $r_\pi(s)-g_\pi$ thì dễ đọc hơn: mỗi bước, ta trừ đi phần điểm "đương nhiên được hưởng", chỉ giữ lại phần hơn kém. Advantage ở R2 cũng ra đời từ một phép trừ như vậy, với mốc là value của trạng thái đang đứng thay cho tốc độ chung.

Thử cộng cùng một hằng số $C$ vào mọi $h$. Hai vế cùng tăng $C$, nên phương trình vẫn đúng. Vậy $h$ chỉ xác định được tới một hằng số cộng, giống độ cao phải chọn mốc mặt biển. Ta tự chọn mốc, ví dụ đặt $h(s_{\text{ref}})=0$ cho một trạng thái, rồi chỉ đọc các hiệu $h(s)-h(u)$.

Có thể bạn muốn định nghĩa $h$ bằng cách cộng $\sum_t(r_t-g)$ dọc theo một lần chạy. Cẩn thận: tổng ấy trên một lần chạy thường dao động mãi chứ không hội tụ. Phải lấy kỳ vọng rồi lấy giới hạn thích hợp, hoặc giải thẳng phương trình trên.

:::far Những con số chỉ có hiệu mới có nghĩa
Bạn sẽ còn gặp loại đại lượng này. Ở [HF2](lesson:hf-reward), cộng 10 điểm cho mọi câu trả lời của một prompt thì các cặp so sánh vẫn y nguyên, nên điểm của reward model cũng không có gốc. Ở [R20](lesson:rl-dqn-family), một mạng phải tự chọn mốc cho nhánh advantage thì mới tách được $Q$. Mỗi lần thấy một điểm số do mô hình học ra, hãy thử cộng một hằng số vào tất cả. Nếu không có gì đổi, đừng đọc giá trị tuyệt đối của nó.
:::

## R16.4 | Giải tay một hệ hai trạng thái

Hai phương trình vừa rồi đủ để giải trọn một hệ nhỏ. Hệ có hai trạng thái $s_0$, $s_1$, reward lần lượt là 0 và 3, policy cố định, và

$$P=\begin{bmatrix}0{,}8&0{,}2\\0{,}4&0{,}6\end{bmatrix}$$

**Bước 1, phân phối dừng.** Về lâu dài, lượng đi từ $s_0$ sang $s_1$ phải bằng lượng đi ngược lại: $0{,}2\,d_0=0{,}4\,d_1$. Cùng với $d_0+d_1=1$, ta được $d=(2/3,\,1/3)$.

**Bước 2, gain.** $g=\tfrac23\times0+\tfrac13\times3=1$.

**Bước 3, bias.** Chọn mốc $h_0=0$. Phương trình ở $s_0$ là $1+0=0+0{,}8\times0+0{,}2\,h_1$, suy ra $h_1=5$. Ta chưa dùng phương trình ở $s_1$, nên dùng nó để kiểm tra: vế trái $1+5=6$, vế phải $3+0{,}6\times5=6$. Khớp.

Nếu bạn thích mốc khác, chẳng hạn đòi trung bình $\sum_s d_s h_s=0$, nghiệm là $(-5/3,\,10/3)$. Hiệu vẫn là 5, gain vẫn là 1. Hai bộ số trông khác nhau nhưng kể cùng một chuyện: đứng ở $s_1$ có lợi hơn đứng ở $s_0$ tương đương 5 điểm, trong khi tổng điểm từ cả hai nơi đều vô hạn.

:::slow Con số 5 ấy gom từ những bước nào?
Cho hai người xuất phát, một ở $s_1$, một ở $s_0$. Bước đầu, người ở $s_1$ hơn 3 điểm. Bước sau, họ đang ở $s_1$ với xác suất $0{,}6$ và $0{,}2$, chênh $0{,}4$, nên trung bình hơn $3\times0{,}4=1{,}2$ điểm. Bước sau nữa chỉ còn chênh $0{,}16$, tức $0{,}48$ điểm. Lợi thế cứ nhân $0{,}4$ sau mỗi bước, và cộng hết lại được $3/(1-0{,}4)=5$.

Số $0{,}4$ là trị riêng thứ hai của $P$, thứ đo tốc độ "quên điểm xuất phát" ở [M3](lesson:math-markov).
:::

Còn một phép thử rất tiện. Nhân phương trình Poisson với $d$ rồi cộng lại, ta được $g+d\cdot h=d\cdot r+dP\cdot h$. Vì $dP=d$ nên hai phần chứa $h$ triệt tiêu, chỉ còn $g=d\cdot r$. Nếu ai đó đưa bạn một cặp $(g,h)$ mà không thỏa điều này, có chỗ tính sai, bất kể họ chọn mốc nào. Phép thử chỉ soi được lỗi tính toán. Ma trận $P$ có đúng với thế giới thật hay không là việc khác.

## R16.5 | Sao không cứ đặt gamma bằng 1?

Tới đây nhiều người hỏi: thêm $g$ với $h$ làm gì, sao không dùng luôn phương trình cũ với $\gamma=1$? Bài toán có chiết khấu là $V=r+\gamma PV$, chuyển vế thành $(I-\gamma P)V=r$ rồi giải. Đặt $\gamma=1$ thì thành $(I-P)V=r$, và máy sẽ báo ma trận suy biến. Lý do: mỗi hàng của $P$ cộng lại bằng 1, nên $P$ nhân với vectơ toàn số 1 cho lại chính nó. Vì vậy $I-P$ biến vectơ ấy thành 0 và không đảo ngược được. Về ý nghĩa, phần điểm trung bình $g$ cứ cộng dồn mãi, không có $V$ hữu hạn nào chứa nổi. Thêm ẩn $g$ và chọn một mốc cho $h$ chính là cách tách phần cộng dồn đó ra ngoài.

Vậy lấy $\gamma=0{,}999$ thì sao? Ma trận đảo được, và trong ví dụ hai trạng thái, bạn thấy một mối nối rất gọn. Khi $\gamma\to1$, $(1-\gamma)V_\gamma(s)$ tiến tới gain bằng $1$, còn hiệu $V_\gamma(s_1)-V_\gamma(s_0)$ tiến tới $5$. Lab cuối bài cho hiệu ấy là $4{,}69$ khi $\gamma=0{,}9$ và $4{,}997$ khi $\gamma=0{,}999$.

Cái giá là cả hai giá trị đều phình lên gần 1.000 trong khi thứ ta cần chỉ là hiệu khoảng 5. Một critic đoán số 1.000 mà sai nửa phần trăm đã nuốt mất cả phần chênh lệch ấy. Thêm nữa, hai giới hạn vừa nêu chỉ đúng cho một policy cố định và mô hình đã biết. Khi vừa ước lượng từ dữ liệu ít ỏi vừa tối ưu policy, việc cho $\gamma$ tiến tới 1 trước hay sau có thể cho kết quả khác nhau.

## R16.6 | Học gain và bias từ dữ liệu

Ngoài đời ta không có sẵn $P$, chỉ có từng bước đi. TD error ở R7 là $r+\gamma V(s')-V(s)$. Nó vẫn dùng được, với một sửa đổi: thay vì chiết khấu tương lai, ta trừ đi tốc độ chung đang ước lượng $\hat g$.

$$\delta=r-\hat g+\hat V(s')-\hat V(s)$$

Đọc bằng lời: bước này được hơn hay kém mức thường, tính cả việc chỗ mới tốt hơn chỗ cũ bao nhiêu. Vì đã trừ $\hat g$, bảng $\hat V$ ở đây ước lượng $h$ chứ không ước lượng tổng điểm.

Khó khăn nằm ở chỗ có hai thứ cùng được học. $\hat g$ sai thì $\delta$ sai, $\delta$ sai lại làm lệch $\hat V$, và ngược lại. Lấy TD cũ, đặt $\gamma=1$ rồi trừ trung bình mẫu của reward chưa đủ để thừa hưởng một định lý hội tụ. Wan, Naik và Sutton nghiên cứu các thuật toán differential với điều kiện cụ thể về MDP, về việc ghé các trạng thái và về bước học. Khi dùng mạng nơ-ron, hoặc khi policy cũng đang đổi, cả tốc độ lẫn giá trị tương đối đều là đích di động.

Vì vậy, khi gặp cái tên "average-reward PPO", hãy đọc tiếp xem họ cập nhật $\hat g$ thế nào, neo giá trị ra sao và dữ liệu lấy từ policy nào. Và đừng nhầm $\hat g$ với một khoản phạt rủi ro: policy có tốc độ cao vẫn có thể thỉnh thoảng gây sự cố lớn, chuyện mà [R17](lesson:rl-constraints-risk) sẽ bàn.

## R16.7 | Chia cho số quyết định hay chia cho thời gian?

Một nhân viên có hai cách làm. Cách nhanh được 1 điểm trong 1 phút. Cách gom việc được 3 điểm trong 5 phút. Tính trên mỗi quyết định, gom việc thắng, 3 so với 1. Tính trên mỗi phút khi lặp lại cả ngày, cách nhanh thắng, 1 so với $3/5=0{,}6$.

Từ đầu bài ta vẫn chia cho số bước, và làm vậy chỉ ổn khi các bước dài như nhau. Khi mỗi hành động tốn thời gian khác nhau, bạn cần mô hình có tính thời gian, thường gọi là semi-Markov. [R23](lesson:rl-options) dùng đúng loại mô hình ấy khi gói nhiều bước vào một lựa chọn.

Đo đạc cũng cần kỷ luật. Trước khi chạy, hãy chốt sẵn: mẫu số là gì, bỏ bao nhiêu bước khởi động, đo trong khoảng nào, tính độ bất định theo đơn vị nào. Nếu nhìn đồ thị xong mới chọn "100 bước cuối" vì chỗ ấy đẹp, bạn đã làm lệch kết quả. Và một lần chạy dài vẫn có thể gây hiểu lầm: hệ chuyển trạng thái rất chậm có thể chưa hề ghé những vùng quan trọng, dù số bước đã rất lớn.

## R16.8 | Trung bình của các tỉ số khác với tỉ số của các tổng

Đã chọn chia cho thời gian rồi, vẫn còn một cách chia sai, và đây là lỗi hay gặp nhất khi báo cáo tốc độ. Một công việc lặp theo chu kỳ độc lập. Một nửa số chu kỳ cho 1 điểm trong 1 phút, nửa kia cho 3 điểm trong 9 phút.

Cách thứ nhất: tính tốc độ từng chu kỳ rồi lấy trung bình, được $0{,}5\times1+0{,}5\times\tfrac39=\tfrac23$. Cách thứ hai: lấy điểm trung bình chia cho thời gian trung bình, được $2/5=0{,}4$.

Con số nào đúng với câu "mỗi phút được bao nhiêu"? Hãy tưởng tượng làm 100 chu kỳ: tổng 200 điểm trong 500 phút, tức $0{,}4$. Cách thứ nhất cho chu kỳ một phút và chu kỳ chín phút cùng một phiếu, dù chu kỳ sau chiếm gần hết thời gian. Muốn ước lượng tốc độ từ dữ liệu, hãy lấy **tổng điểm chia tổng thời gian**. Ước lượng này vẫn lệch đôi chút khi mẫu ít, và bạn phải quyết định xử lý chu kỳ dở dang ở cuối thế nào. [PG5](lesson:pg-weighting) gặp lại y nguyên lỗi này trong một loss: mỗi GPU tự lấy trung bình theo số token của mình, rồi ta lấy trung bình các con số ấy.

Tính đúng tốc độ rồi vẫn còn một điều phải hỏi. Một policy mất 100 điểm lúc khởi động rồi kiếm 1 điểm mỗi bước có cùng gain với policy kiếm 1 điểm ngay từ đầu. Nếu hệ chạy nhiều năm, 100 điểm ấy chẳng đáng gì. Nếu dự án kết thúc sau 50 bước, nó quyết định tất cả. Khi quan tâm tới giai đoạn đầu, bạn phải nói ra: so thêm bias giữa các policy cùng gain, hoặc chuyển hẳn sang mục tiêu có thời hạn.

## R16.9 | Chọn thước đo theo câu hỏi

Vậy trung bình dài hạn hợp khi hệ chạy mãi và bạn quan tâm tới tốc độ ổn định. Thời gian phản hồi lúc đầu, thời hạn, hay những sự cố hiếm đều nằm ngoài tầm nhìn của nó, nên hãy báo chúng thành những con số riêng bên cạnh. Khi điểm sớm quý hơn điểm muộn, hoặc khi công việc có hồi kết tự nhiên, cách tính ở R1, R2 và R13 vẫn hợp hơn.

[[21 code]]
.title R16 · Kiểm tra lời giải tay bằng máy
.prompt Tự tính phân phối dừng, gain và bias của hệ hai trạng thái trước khi chạy. Sau đó đoán xem hiệu $V_\gamma(s_1)-V_\gamma(s_0)$ sẽ tăng hay giảm khi $\gamma$ đi từ $0{,}5$ tới $0{,}999$.
.explain Dòng đầu in phần dư của phương trình Poisson, và cả hai đều bằng 0, tức lời giải tay khớp. Các dòng sau cho thấy $(1-\gamma)V_\gamma$ tiến về $1$ và hiệu hai giá trị tiến về $5$. Đoạn mã giải hệ phương trình với $P$ cho trước, nó chưa học gì từ dữ liệu ngẫu nhiên.
[[/]]

[[22 summary]]
.items
- Gain là tốc độ kiếm điểm dài hạn. Nó hữu hạn cả khi tổng điểm vô hạn, và có thể xếp hạng khác với tổng có chiết khấu.
- Phương trình Poisson tách tốc độ chung $g$ khỏi lợi thế tạm thời $h$. Bản thân $h$ cần chọn mốc, chỉ hiệu giữa hai trạng thái mới có nghĩa.
- Điểm mỗi quyết định và điểm mỗi phút là hai mục tiêu khác nhau. Khi đo tốc độ, lấy tổng điểm chia tổng thời gian.
[[/]]

[[23 reflist]]
[[/]]

[[24 quiz]]
.qs
Q: Một policy cho đều 1 điểm mỗi bước, không bao giờ dừng. Tổng không chiết khấu và gain của nó là bao nhiêu?
A) Cả hai đều bằng 1
B) Tổng bằng 0, gain bằng 1
*C) Tổng vô hạn, gain bằng 1
D) Tổng hữu hạn, gain bằng 0
E: Cộng 1 mãi mãi thì tổng không có giới hạn. Chia tổng của $T$ bước cho $T$ thì luôn được 1.

Q: Hệ có $P=\begin{bmatrix}0{,}8&0{,}2\\0{,}4&0{,}6\end{bmatrix}$ và reward $(0,\,3)$. Phân phối dừng và gain là gì?
A) $(0{,}5;\ 0{,}5)$ và $1{,}5$
B) $(1;\ 0)$ và $0$
C) $(0{,}2;\ 0{,}8)$ và $2{,}4$
*D) $(2/3;\ 1/3)$ và $1$
E: Lượng đi qua lại phải cân nhau: $0{,}2\,d_0=0{,}4\,d_1$, nên $d_0$ gấp đôi $d_1$. Gain là $\tfrac13\times3=1$.

Q: Trong hệ trên, chọn mốc $h_0=0$ và biết $g=1$. Phương trình Poisson cho $h_1$ bằng bao nhiêu?
*A) 5
B) 1
C) 3
D) 0
E: Ở trạng thái đầu: $1=0{,}2\,h_1$, nên $h_1=5$. Kiểm tra ở trạng thái sau: $1+5=3+0{,}6\times5$.

Q: Cộng cùng một hằng số $C$ vào mọi $h$. Gain có đổi không?
A) Có, tăng thêm $C$
*B) Không, hai vế cùng tăng $C$ nên triệt tiêu
C) Có, vì policy sẽ đổi theo
D) Có, vì $P$ không còn là ma trận xác suất
E: Mỗi hàng của $P$ cộng lại bằng 1 nên $P$ giữ nguyên hằng số $C$. Đó là lý do ta phải tự chọn mốc cho $h$.

Q: Việc gom cho 3 điểm trong 5 phút, việc nhanh cho 1 điểm trong 1 phút. Tính theo điểm mỗi phút thì nên chọn việc nào?
A) Việc gom, vì 3 lớn hơn 1
B) Hai việc như nhau
*C) Việc nhanh, vì 1 lớn hơn 0,6
D) Chưa đủ thông tin về thời gian
E: Việc gom chỉ được $3/5=0{,}6$ điểm mỗi phút. Xếp hạng theo quyết định và theo thời gian ngược nhau.

Q: Với một policy cố định, giá trị có chiết khấu tiến về gain và bias khi $\gamma\to1$. Điều này có bảo đảm cho một thuật toán average-reward dùng mạng nơ-ron không?
A) Có, vì cả hai cùng một giới hạn
B) Có, nếu batch đủ lớn
C) Có, nếu thuật toán có critic
*D) Không, việc học và tối ưu cần điều kiện riêng
E: Giới hạn ấy là đại số khi đã biết mô hình và giữ nguyên policy. Khi vừa ước lượng vừa đổi policy, chuyện hội tụ phải được xét riêng.
[[/]]
