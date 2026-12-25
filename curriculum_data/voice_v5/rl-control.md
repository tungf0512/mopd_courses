@lesson rl-control | R8 | Tabular Control: SARSA, Expected SARSA & Q-learning
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.p.h3.p.p.h3.p.code.reflist.h3.p.p.p.p.p.h3.p.h3.p.summary.quiz
@title
Vừa chơi vừa học cách chơi: SARSA, Expected SARSA và Q-learning
@short
SARSA và Q-learning
@lede
Một người tập đi dây học được hai điều khác nhau: "người hay run như tôi nên đi thế nào" và "người không bao giờ run nên đi thế nào". SARSA học điều thứ nhất, Q-learning học điều thứ hai, từ cùng một lần tập.
@studio
- Hãy giải thích cho một người bạn vì sao "cho $\varepsilon$ giảm dần về 0" chưa đủ để học đúng. Dùng một mê cung nhỏ có một ngã rẽ khó tới, và nói rõ learning rate phải đếm theo cái gì.
- Một nhánh chỉ tới được khi khám phá đúng hai lần liên tiếp. Tự suy xác suất ghé nhánh ấy ở ván $t$ khi $\varepsilon_t=1/t$, cộng lại qua mọi ván, rồi nói phép tính cần những điều kiện nào.
- Bạn sắp viết báo cáo về một agent học bằng Q-learning. Lập một bảng ghi rõ policy nào thu dữ liệu, policy nào được học, độ phủ của dữ liệu ra sao và lúc đánh giá dùng $\varepsilon$ bao nhiêu. Khẳng định nào về hội tụ bạn chưa được phép viết?
@body

[[0 meaning]]
.why Ở R7 policy đứng yên và ta chỉ chấm điểm nó. Giờ ta muốn chơi giỏi lên, tức là vừa chấm vừa sửa policy. Việc này đẻ ra một câu hỏi mới: khi agent còn đang khám phá lung tung, con số trong bảng Q nói về cách chơi nào, cách nó đang chơi hay cách nó muốn chơi?
.learn
- Tính ba mục tiêu của SARSA, Expected SARSA và Q-learning từ cùng một bước đi.
- Nhận ra on-policy hay off-policy bằng cách hỏi: ai tạo dữ liệu, và ta đang học giá trị của ai?
- Nêu các điều kiện để những thuật toán này hội tụ, thay vì nói gọn "Q-learning luôn hội tụ".
- Tự kiểm bằng một ví dụ rằng $\varepsilon$ giảm về 0 vẫn có thể bỏ sót một nhánh.
.pre R5 về khám phá; R6 về phép $\max$ trong value iteration; R7 về mục tiêu TD. Cần nhớ thêm bảng Q và cách chọn $\varepsilon$-greedy: phần lớn thời gian chọn hành động tốt nhất đang biết, thỉnh thoảng (với xác suất $\varepsilon$) chọn bừa.
.next R9 thay bảng bằng mạng nơ-ron (DQN); O1 tới O6 học từ dữ liệu có sẵn; R14 đánh giá một policy bằng dữ liệu của policy khác.
[[/]]

## R8.1 | Hai policy trong cùng một lần chạy

Khi agent vừa học vừa khám phá, trong đầu nó có hai cách chơi. Một là **behavior policy** $\mu$, cách nó thật sự đi để sinh ra dữ liệu, có cả những bước thử bừa. Hai là **target policy** $\pi$, cách chơi mà ta muốn chấm điểm hoặc cải thiện. Hai cái trùng nhau thì gọi là on-policy, khác nhau thì gọi là off-policy. Off-policy cho phép học về $\pi$ từ dữ liệu của $\mu$, nhưng nó không biến mọi dữ liệu cũ thành dữ liệu tốt: hành động nào chưa từng được thử thì con số trong bảng Q vẫn chỉ là số khởi tạo.

Phân biệt này hiện ra ngay ở mục tiêu TD. Ở R7 ta học $V(s)$, và mục tiêu $r+\gamma V(s')$ không cần nhắc tới hành động. Muốn sửa policy thì phải so được các nước đi với nhau, nên giờ ta học $Q(s,a)$, giá trị của việc chọn $a$ ở $s$. Ta đang ở $s$, chọn $a$, nhận $r$ và sang $s'$. Ở $s'$ có nhiều hành động, mỗi hành động một con số Q. Phần tương lai nên lấy số nào?

- **SARSA** lấy hành động $A'$ mà agent thật sự chọn tiếp theo. Nó học giá trị của chính cách chơi đang dùng.
- **Expected SARSA** lấy trung bình Q theo một policy bạn chỉ định. Nhờ vậy mất đi phần nhiễu do bốc thăm $A'$. Policy ấy có thể là $\mu$, cũng có thể là policy khác.
- **Q-learning** lấy Q lớn nhất, như thể từ bước sau agent sẽ luôn chơi tốt nhất theo bảng.

[[4 mathdeep]]
% công thức (giữ nguyên): \begin{aligned}y_{\rm SARSA}&=r+\gamma Q(s\prime,A\prime),\quad A\prime\sim\mu\\y_{\rm ExpSARSA}&=r+\gamma\sum_a\pi(a|s\prime)Q(s\prime,a)\\y_{\rm QL}&=r+\gamma\max_aQ(s\prime,a)\end{aligned}
.name Ba mục tiêu TD cho cùng một bước đi
.whole Cả ba đều đi vào cùng một phép cập nhật $Q\leftarrow Q+\alpha(y-Q)$ và chỉ khác nhau ở phần tương lai. Nếu ván đã kết thúc thật thì bỏ phần đó, cả ba cùng bằng $r$.
.intuition Cho $Q(s',\cdot)=[2,-4]$, $\mu=[0{,}9;\,0{,}1]$, $\gamma=0{,}9$ và $r=0$. SARSA mà bốc phải hành động xấu thì được $-3{,}6$. Expected SARSA theo $\mu$ được $1{,}26$. Q-learning được $1{,}8$. Cùng một bước đi, ba câu trả lời, vì ba câu hỏi khác nhau.
.origin Xuất phát từ phương trình Bellman ở R2 và R6: thay kỳ vọng bằng một mẫu, bằng trung bình theo $\pi$, hoặc bằng phép $\max$. Lab kiểm tra lại cả ba con số.
[[/]]

[[5 anim]]
% scene=valuegrid id=anim-rl-control-1
.lens Ở R6, bản đồ giá trị này tính được nhờ biết luật chơi. Q-learning cũng đi tìm nó, nhưng chỉ từ những bước đã tự đi.
[[/]]

[[6 conceptlab]]
% model=return id=rl-control-lab-1
.lens Phần thưởng lớn nằm ở bước cuối. Kéo $\gamma$ xuống và xem khi nào một agent nóng vội coi như không thấy nó.
[[/]]

## R8.2 | Đi sát vách đá hay đi vòng?

Ví dụ kinh điển cho khác biệt này là cliff walking. Con đường ngắn nhất tới đích chạy sát mép vực, đường vòng thì dài hơn nhưng an toàn. Agent chọn $\varepsilon$-greedy với $\varepsilon$ cố định, nên lâu lâu lại bước bừa một cái, và nếu lúc ấy đang sát mép thì rơi.

SARSA học giá trị của chính cách chơi có bước bừa đó. Trong mắt nó, các ô sát mép thật sự nguy hiểm, nên nó có thể ngả về đường vòng. Q-learning giả định từ bước sau mình luôn chọn đúng, nên nó thấy đường sát mép là tốt nhất. Có điều trong lúc tập, chân nó vẫn bước theo $\varepsilon$-greedy, và nó vẫn rơi.

Ai giỏi hơn thì còn tùy bạn đo lúc nào. Đo điểm trong lúc tập, SARSA có thể cao hơn. Tắt khám phá rồi đo policy greedy, Q-learning có thể cao hơn. Cho $\varepsilon$ giảm dần, hoặc đổi sang môi trường không có vách, kết luận lại khác. Một biểu đồ cliff walking vì thế chưa nói lên thuật toán nào tốt hơn nói chung.

## R8.3 | Khi nào thì chắc chắn học đúng?

Biểu đồ không phân xử được, nhưng toán học thì nói được một phần. Có định lý hội tụ cho các thuật toán này, và điều kiện của nó đáng để đọc kỹ. Bài toán phải có số trạng thái, hành động hữu hạn và có chiết khấu. Mọi cặp trạng thái–hành động phải được ghé vô hạn lần. Learning rate phải có tổng vô hạn, để dù lời đoán đầu tiên sai xa tới đâu cũng còn đủ bước mà đi tới đáp án, nhưng tổng bình phương hữu hạn, để nhiễu tắt dần. Bước $1/n$ của phép tính trung bình ở R5.7 thỏa cả hai.

Với SARSA, muốn tới policy tối ưu còn cần thêm một điều kiện, vì nó học giá trị của chính cách chơi đang dùng. Cách chơi ấy phải khám phá mãi mãi, nhưng cũng phải dần trở thành greedy. Người ta gọi tắt là **GLIE** (greedy in the limit with infinite exploration).

Đọc nhanh, bạn có thể nghĩ GLIE nghĩa là "cho $\varepsilon_t\to0$". Đó mới là một nửa. Giảm quá nhanh thì một hành động quan trọng có thể không bao giờ được thử đủ, và R8.6 sẽ tính cho bạn xem. Cũng nhớ rằng định lý nói về bảng Q. Khi chuyển sang mạng nơ-ron, replay hay một bộ dữ liệu cố định, các điều kiện này không tự đi theo.

## R8.4 | Đọc PPO và OPD bằng cùng cặp câu hỏi

Cặp $\mu$ và $\pi$ sẽ theo bạn suốt khóa học, nên hãy tập thói quen hỏi "dữ liệu do ai tạo, đang học về ai" với mọi bài báo.

PPO dùng rollout của policy cũ, tức $\mu$, để sửa policy mới $\pi$. Nó bù cho khác biệt ấy bằng tỉ số $\pi/\mu$ của từng hành động, chính là importance weight ở F1.6: hành động nào policy mới chuộng hơn thì được tính nặng hơn. Tỉ số ấy chỉ sửa xác suất của hành động tại một trạng thái, chưa sửa chuyện hai policy ghé các trạng thái với tần suất khác nhau. Vì thế mục tiêu của PPO chỉ đáng tin ở gần policy cũ; R14 sẽ nói cách sửa xác suất của cả lịch sử khi cần đánh giá.

On-policy distillation (OPD) trả lời cặp câu hỏi ấy theo cách khác. Dữ liệu do student sinh ra, và người đang được học cũng là student, nên nó đúng với chữ "on-policy". Tín hiệu dạy thì đến từ teacher chứ không từ phép $\max$ trên Q, nên nó không phải Q-learning.

[[15 code]]
.title Lab R8 · SARSA, Expected SARSA và Q-learning
.prompt Với $Q(s',\cdot)=[2,-4]$, $\mu=[0{,}9;\,0{,}1]$, $\gamma=0{,}9$ và reward 0, hãy tính ba mục tiêu trên giấy trước. Sau đó lấy trung bình hai mục tiêu SARSA có thể xảy ra theo xác suất $\mu$. Bạn được con số của thuật toán nào?
.explain Mã in ra $-3{,}6$; $1{,}26$ và $1{,}8$. Trung bình của SARSA theo $\mu$ đúng bằng Expected SARSA khi $\pi=\mu$, còn Q-learning ra số khác vì nó hỏi về một cách chơi khác. Thử đổi `behavior` thành `[1.0, 0.0]`: hai con số nào bây giờ trùng nhau, và vì sao một `assert` lại gãy?
[[/]]

[[16 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R8.5 | Một bảng Q, hai người dùng

Lỗi hay gặp là nhìn vào mã, thấy chỉ có một bảng Q (hoặc một mạng), rồi kết luận on-policy. Số bảng không nói lên điều đó. Trong Q-learning, cùng một bảng phục vụ hai việc: $\varepsilon$-greedy đọc nó để chọn bước đi, còn mục tiêu đọc nó để tưởng tượng một tương lai greedy. Hai cách dùng, hai policy. Ngược lại, Expected SARSA cũng không mặc nhiên là off-policy: lấy trung bình theo chính $\mu$ thì nó đang chấm điểm $\mu$.

Ta tính tiếp ví dụ trong lab. SARSA cho mục tiêu $1{,}8$ nếu bốc được hành động tốt và $-3{,}6$ nếu bốc phải hành động xấu. Trung bình theo xác suất là $0{,}9\times1{,}8+0{,}1\times(-3{,}6)=1{,}26$. Expected SARSA tính thẳng con số đó, $0{,}9\,(0{,}9\times2+0{,}1\times(-4))=1{,}26$. Q-learning cho $0{,}9\times2=1{,}8$. Nếu Q hiện tại là $0{,}5$ và $\alpha=0{,}2$, ba cập nhật (SARSA với hành động xấu, Expected SARSA, Q-learning) đưa nó tới $-0{,}32$; $0{,}652$ và $0{,}76$. SARSA vừa kéo Q xuống dưới 0 chỉ vì một lần bốc xui.

Expected SARSA bỏ được đúng phần xui đó. Nó không bỏ được nhiễu của reward, của bước chuyển trạng thái, hay sai số khi Q là một mạng. Câu "Expected SARSA không có phương sai" chỉ đúng khi bạn đã cố định trạng thái kế tiếp và cả bảng Q.

:::far Tính được thì đừng bốc
SARSA bốc một hành động, Expected SARSA cộng đủ mọi hành động theo xác suất. [MC1](lesson:mc-design) gọi đó là "tính thay vì bốc": trung bình giữ nguyên, phần nhiễu do bốc thăm biến mất. [KD2](lesson:kd-estimators) gặp lại cặp này khi chưng cất: gradient tính trên cả bộ từ vựng, hoặc ước lượng từ đúng một token mà student vừa viết. Hai cách cùng trung bình, và người ta chọn theo giá phải trả. Ở đây cộng đủ chỉ tốn vài phép nhân; với hàng chục nghìn token của một teacher lớn thì phải cân nhắc.
:::

Ba câu để bạn tự kiểm, hãy che phần trả lời lại:

- Bước cuối của ván, SARSA có cần bốc $A'$ không? Không, vì phần tương lai bằng 0.
- Expected SARSA lấy trung bình theo policy greedy trong khi agent đi theo $\varepsilon$-greedy thì là loại nào? Off-policy.
- Bộ dữ liệu cố định chỉ có đúng một hành động ở mỗi trạng thái thì Q-learning thiếu gì để tìm policy tối ưu? Thiếu độ phủ: không có gì để so sánh.

Learning rate cũng là một lựa chọn có hậu quả. Giữ nó cố định thì Q cứ dao động mãi quanh đáp án. Điều này tiện khi môi trường thay đổi và ta cần bám theo, nhưng nó không thuộc phạm vi của định lý hội tụ ở trên.

Khi viết báo cáo, hãy ghi cả $\varepsilon$ lúc thu dữ liệu lẫn $\varepsilon$ lúc đánh giá. Đổi $\varepsilon$ đánh giá từ $0{,}1$ về $0$ mà điểm tăng thì có thể chỉ vì agent thôi bước bừa, như người đi sát vách đá không còn trượt chân, còn bảng Q không hề tốt lên.

## R8.6 | $\varepsilon$ về 0 mà vẫn bỏ sót một nhánh

R8.3 còn nợ bạn một phép tính. Xét một mê cung có nhánh chỉ tới được khi agent khám phá đúng hai lần liên tiếp. Mỗi ngã rẽ có hai hướng, nên khi bước bừa agent trúng hướng cần đi một nửa số lần. Ở ván $t$, mỗi lần khám phá trúng hướng vì thế có xác suất $\varepsilon_t/2$, và xác suất ghé nhánh ấy là $\varepsilon_t^2/4$.

Chọn $\varepsilon_t=1/t$. Tổng $\sum_t\varepsilon_t$ phân kỳ, trông như khám phá mãi không hết. Nhưng số lần ghé nhánh trung bình là $\sum_t\varepsilon_t^2/4$, và tổng này hữu hạn. Nếu có một xác suất dương, dù nhỏ, để agent ghé vô hạn lần, thì riêng khả năng ấy đã kéo trung bình lên vô hạn. Trung bình hữu hạn, vậy xác suất ấy phải bằng 0. Nghĩa là $\varepsilon$ luôn dương, mà hầu như chắc chắn tới một lúc nào đó agent không bao giờ quay lại nhánh kia nữa.

:::slow Cộng thử xem được mấy lần ghé
Ván 1 có $\varepsilon=1$, xác suất ghé là $1/4$. Ván 2 có $\varepsilon=1/2$, còn $1/16$. Ván 10 chỉ còn $1/400$. Cộng từ ván 1 tới vô tận được khoảng $0{,}41$: cả đời agent, trung bình chưa tới nửa lần ghé. Cộng từ ván 10 trở đi chỉ được khoảng $0{,}026$. Vậy nếu chín ván đầu chưa gặp nhánh ấy, cơ hội còn gặp nó về sau không tới $3\%$, dù bạn cho chạy thêm bao nhiêu triệu ván.
:::

Vì vậy, khi kiểm tra GLIE, bạn hãy đếm *số lần ghé* từng cặp trạng thái–hành động. Nhìn dòng mã giảm $\varepsilon$ thì không biết được.

Learning rate cũng có cái bẫy tương tự. Hai điều kiện $\sum_n\alpha_n=\infty$ và $\sum_n\alpha_n^2<\infty$ tính theo số lần cập nhật của *từng ô* trong bảng. Nếu bạn dùng một bộ đếm chung cho cả bảng, ô hiếm khi được ghé sẽ nhận learning rate đã nhỏ xíu ngay từ những lần đầu, và có thể không đi nổi tới đáp án.

## R8.7 | Vì sao Q-learning không cần nhân tỉ số?

Ở R8.4, PPO phải nhân $\pi/\mu$ để dùng dữ liệu của policy cũ. Q-learning cũng off-policy, sao công thức của nó không có tỉ số nào? Hãy nhìn xem mẫu nào phụ thuộc $\mu$. Ta cập nhật ô $Q(s,a)$ với $s$ và $a$ đã biết. Trạng thái $s'$ do môi trường sinh ra, không phải do $\mu$. Còn hành động ở $s'$ thì ta lấy $\max$ bằng tính toán, không bốc thăm. Không có xác suất nào của $\mu$ cần sửa cả. Điều ta cần từ $\mu$ chỉ là nó ghé đủ mọi ô.

Lập luận này dừng ở đúng chỗ đó. Khi mục tiêu dùng nhiều bước thật, các hành động ở giữa là do $\mu$ chọn, và chúng cần được sửa. Khi chấm điểm một policy ngẫu nhiên cho trước, hoặc khi Q là một mạng, bài toán cũng đã khác. Vậy trước khi chép công thức qua lại giữa Q-learning, PPO và R14, hãy viết ra kỳ vọng mình muốn và xem mẫu nào được bốc theo policy nào.

[[27 summary]]
.items
- On-policy hay off-policy là chuyện policy tạo dữ liệu có trùng với policy đang được học hay không. Expected SARSA có thể thuộc cả hai phía.
- Ba mục tiêu khác nhau vì trả lời ba câu hỏi khác nhau về hành động tiếp theo: hành động vừa bốc, trung bình theo $\pi$, hay hành động tốt nhất.
- Bảo đảm hội tụ đòi mọi cặp trạng thái–hành động được ghé vô hạn lần, và chỉ nói về bảng Q.
- Cho $\varepsilon$ về 0 chưa đủ: phải đếm số lần ghé, và learning rate phải tính theo từng ô.
[[/]]

[[28 quiz]]
.qs
Q: Agent đi theo $\varepsilon$-greedy, còn mục tiêu dùng $\max_aQ(s',a)$. Đây là on-policy hay off-policy?
A) On-policy, vì chỉ có một bảng Q
*B) Off-policy, vì cách đi khác với cách chơi greedy trong mục tiêu
C) Không xác định được, vì chưa có policy nào
D) Không phải RL, chỉ là học có giám sát
E: Ta phân loại theo vai trò của policy. Dữ liệu do $\varepsilon$-greedy tạo, còn giá trị đang học là của policy greedy.

Q: Expected SARSA có phải lúc nào cũng on-policy không?
A) Phải
B) Chỉ khi $\gamma=0$
*C) Không, tùy policy dùng để lấy trung bình có trùng $\mu$ không
D) Chỉ khi reward là 0 hoặc 1
E: Lấy trung bình theo $\mu$ thì đang chấm điểm $\mu$. Lấy theo policy khác, chẳng hạn greedy, thì thành off-policy.

Q: Cho $\varepsilon_t\to0$. Điều nào dưới đây KHÔNG được bảo đảm?
A) Agent khám phá ít dần
*B) Mọi cặp trạng thái–hành động đều được ghé đủ
C) Agent ngày càng hay chọn hành động greedy
D) Hành động greedy được chọn theo bảng Q hiện tại
E: Nếu $\varepsilon$ giảm quá nhanh, một hành động có thể chỉ được thử vài lần rồi không bao giờ gặp lại.

Q: Một nhánh cần hai lần khám phá liên tiếp, $\varepsilon_t=1/t$. Tổng xác suất ghé $\sum_t\varepsilon_t^2/4$ nói lên điều gì?
A) Tổng vô hạn, nên nhánh được ghé mãi mãi
B) Tổng luôn bằng 1
*C) Tổng hữu hạn, nên nhánh có thể chỉ được ghé vài lần rồi thôi
D) Không tính được tổng này
E: $\sum1/t$ phân kỳ nhưng $\sum1/t^2$ hội tụ. Số lần ghé trung bình hữu hạn thì không thể ghé vô hạn lần với xác suất dương.

Q: Q-learning trên bảng dùng $\max$ tại $s'$. Có phải nhân tỉ số $\pi/\mu$ để mô tả tương lai greedy không?
A) Luôn phải nhân
B) Chỉ khi $\varepsilon>0$
C) Phải, vì mọi mục tiêu TD đều cần tỉ số này
*D) Không, nhưng vẫn cần dữ liệu ghé đủ mọi ô
E: $s'$ do môi trường sinh, còn hành động ở $s'$ được tính bằng $\max$ chứ không bốc theo $\mu$. Với mục tiêu nhiều bước hay khi chấm một policy ngẫu nhiên cho trước thì phải suy lại từ đầu.
[[/]]
