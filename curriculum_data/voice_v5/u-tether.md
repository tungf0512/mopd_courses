@lesson u-tether | U10 | TETHER: trộn baseline nhóm và critic, tin critic bao nhiêu thì tuỳ nó giỏi tới đâu
@sig meaning.h3.p.mathdeep.anim.conceptlab.h3.p.mathdeep.h3.p.h3.p.h3.p.viz.anim.h3.ul.h3.p.code.code.h3.gpulab.warn.summary.reflist.quiz
@title
TETHER: critic giỏi tới đâu thì tin tới đó
@short
TETHER: trộn nhóm và critic
@lede
Baseline nhóm thì đáng tin nhưng chấm rất thô. Critic nhìn được tới từng token, nhưng lúc mới học thì đoán còn tệ. Thay vì chọn một bên, TETHER trộn cả hai và để dữ liệu tự nói nên tin critic bao nhiêu.
@studio
- Kể lại TETHER như chuyện hai người chấm bài. Khi $\rho=0$ và $\rho=1$ thì ai đang được nghe? Cho một ví dụ có số mà trộn cả hai lại tốt hơn từng người.
- Từ $A_\rho=A_B-\rho\Delta$, tự suy ra nghiệm đóng của $\rho$. Giải thích vì sao kết quả không thể tệ hơn hai đầu mút, và điều đó đúng cho sai số nào, chưa chắc đúng cho đại lượng nào.
- Bạn có một pipeline GRPO với batch rất nhỏ và một critic đang thay đổi nhanh. Bạn sẽ chọn TETHER, EVPO hay chỉ baseline nhóm? Nêu một dự đoán có số và một phép thử có thể chứng minh bạn sai, với cùng ngân sách sinh mẫu.
@body

[[0 meaning]]
.why Thêm critic vào một pipeline GRPO đang chạy tốt là một canh bạc: lúc đầu critic còn đoán kém và có thể làm việc huấn luyện tệ hơn cả baseline trung bình, như bài báo thấy rõ ở Sudoku. TETHER là cách thử ít rủi ro. Nó khởi đầu giống hệt baseline nhóm, rồi chỉ dịch về phía critic khi critic chứng tỏ được rằng mình đoán return tốt hơn.
.learn
- Viết được baseline TETHER và nói được điều gì xảy ra ở hai đầu $\rho=0$, $\rho=1$.
- Suy ra nghiệm đóng của $\rho$ và hiểu vì sao hỗn hợp không bao giờ tệ hơn đầu mút tốt hơn.
- Giải thích vì sao không được khớp $\rho$ trên return của chính batch đang dùng, và tự đo độ lệch nếu làm sai.
- So sánh TETHER với lựa chọn "một trong hai" của EVPO, và biết lúc nào mỗi cách hợp hơn.
.pre U8 (baseline nhóm LOO, EV), U9 (điều kiện để baseline không làm lệch gradient), LA2 (chiếu và least squares), F1 (Monte Carlo).
.next U16 (AC2 cũng hỏi "tin critic tới đâu", nhưng hỏi riêng cho từng bài), A2 (so sánh hai cách huấn luyện cho công bằng), D5 (tự thiết kế thí nghiệm).
[[/]]

## U10.1 | Hai người chấm, mỗi người một tật

Ở U8 và U9 ta có hai cách lấy mốc so sánh cho phần thưởng. Cách thứ nhất là nhìn các câu trả lời khác của cùng đề bài rồi lấy trung bình. Cách thứ hai là nhờ critic đoán.

Critic chỉ đáng dùng khi nó khớp tốt. Vào lúc mới huấn luyện, nó mới thấy rất ít dữ liệu nên điều đó thường không đúng. Ta muốn một baseline làm được ba việc: khởi đầu gần trung bình nhóm, dịch dần sang giá trị ở mức từng token khi critic khá lên, và không bắt ta chỉnh tay một siêu tham số riêng cho mỗi nhiệm vụ.

TETHER làm cả ba bằng thứ đơn giản nhất có thể: lấy trung bình có trọng số của hai mốc, rồi để dữ liệu tự tính trọng số $\rho$.

[[3 mathdeep]]
% công thức (giữ nguyên): b^{\text{TETHER}}_{i,t}=(1-\rho)\,b^{\text{LOO}}_i+\rho\,V_{i,t},\qquad A^{\text{TETHER}}_{i,t}=R_i-b^{\text{TETHER}}_{i,t},\qquad \rho\in[0,1]
.name Baseline TETHER
.read
- b^{\text{LOO}}_i :: Baseline leave-one-out (Bài U8.3): trung bình phần thưởng của các câu khác cùng prompt. Đáng tin, nhưng mọi token trong câu dùng chung một số.
- V_{i,t} :: Điều critic đoán khi câu $i$ viết tới vị trí $t$. Mịn tới từng token, nhưng chỉ tốt khi critic khớp tốt.
- \rho=0 :: Chỉ nghe nhóm, quay về advantage LOO.
- \rho=1 :: Chỉ nghe critic, quay về advantage của value function.
.whole $\rho$ nhỏ thì dựa vào nhóm, $\rho$ lớn thì dựa vào critic. Ở giữa, phần của nhóm giữ cho những lần critic đoán sai không làm kết quả chao đảo quá mạnh.
.intuition Hãy nghĩ tới hai người chấm bài. Một người cẩn thận nhưng chỉ cho một điểm chung cho cả bài. Người kia nhận xét từng đoạn nhưng hay sai. Lấy trung bình hai người thường tốt hơn tin hẳn một người, nhất là khi họ sai theo những kiểu khác nhau.
.origin Bài báo Le Critique, mục 5.1. Phải có $K\ge2$ thì mới tính được baseline LOO, nên bài báo bỏ thiết lập Reasoning Gym $K=1$ khỏi các thí nghiệm TETHER.
[[/]]

[[4 anim]]
% scene=gae id=anim-u-tether-1
.lens Hai mốc so sánh nhiễu khác nhau. Để ý kết quả trộn nằm gần mốc ít nhiễu hơn.
[[/]]

[[5 conceptlab]]
% model=information id=u-tether-lab-1
.lens Giữ phân phối thật $p$ cố định rồi kéo dự đoán $q$. Loss có một phần không giảm được vì dữ liệu vốn bất định, và một phần do $q$ lệch khỏi $p$. Critic chỉ sửa được phần thứ hai.
[[/]]

## U10.2 | Để dữ liệu tự chọn $\rho$

Thế nào là một $\rho$ tốt? Baseline sinh ra để đoán return, vậy ta chọn $\rho$ sao cho nó đoán return sát nhất. Khi chỉ có phần thưởng ở cuối, mọi vị trí trong câu $i$ đều phải đoán cùng một số là $R_i$, nên ta tìm:

$$\hat\rho=\arg\min_{\rho\in[0,1]}\sum_{(i,t)}\big(R_i-b^{\text{TETHER}}_{i,t}(\rho)\big)^2$$

Biểu thức này gọn hẳn nếu đặt tên cho hai đại lượng. Gọi $A_B=R-b^{\text{LOO}}$ là phần baseline nhóm đoán hụt, và $\Delta=V-b^{\text{LOO}}$ là khoảng cách từ mốc của nhóm tới mốc của critic. Trộn với trọng số $\rho$ nghĩa là đứng ở mốc của nhóm rồi đi một phần $\rho$ quãng đường sang mốc của critic, nên phần đoán hụt còn lại là $A_\rho=A_B-\rho\Delta$.

Bình phương lên rồi lấy trung bình, ta có một parabol theo $\rho$. Đạo hàm của nó là $-2\,\mathbb{E}[A_B\Delta]+2\rho\,\mathbb{E}[\Delta^2]$. Cho bằng 0, chuyển vế, chia cho $\mathbb{E}[\Delta^2]$ là ra đáy:

[[8 mathdeep]]
% công thức (giữ nguyên): \mathcal{L}(\rho)=\mathbb{E}\big[A_B^2\big]-2\rho\,\mathbb{E}\big[A_B\Delta\big]+\rho^2\,\mathbb{E}\big[\Delta^2\big]\;\Rightarrow\;\rho^{\star}=\operatorname{clip}_{[0,1]}\!\Big(\dfrac{\mathbb{E}[A_B\Delta]}{\mathbb{E}[\Delta^2]}\Big),\qquad \mathbb{E}\big[A_{\rho^\star}^2\big]\le\min\!\big(\mathbb{E}[(R-B)^2],\,\mathbb{E}[(R-V)^2]\big)
.name Nghiệm đóng của $\rho$, không tệ hơn cả hai đầu mút
.read
- \mathbb{E}[A_B\Delta] :: Tử số hỏi: đi từ mốc của nhóm sang mốc của critic, ta có tiến lại gần return thật không?
- \mathbb{E}[\Delta^2] :: Mẫu số đo hai dự đoán cách nhau bao xa.
- \rho^{\star}\in[0,1] :: Đáy của parabol, cắt lại cho nằm trong $[0,1]$.
- \mathbb{E}[A_{\rho^\star}^2]\le\min(\cdot,\cdot) :: Ta tìm trên cả đoạn $[0,1]$, mà hai đầu mút cũng nằm trong đoạn đó, nên kết quả không thể tệ hơn đầu mút tốt hơn.
.whole $\rho$ chính là hệ số của một phép hồi quy một biến. Nó đo xem critic giúp đoán return tốt hơn baseline nhóm bao nhiêu, và rẻ tới mức tính lại được ở mọi bước huấn luyện.
.intuition Hỗn hợp thắng hẳn cả hai bên khi $\mathbb{E}[\Delta^2]>0$ và đáy parabol nằm hẳn bên trong $(0,1)$, tức là khi lỗi của hai baseline bù cho nhau. Trong bài báo, $\rho$ khớp được thường nằm hẳn bên trong chứ không dính vào hai đầu.
.origin Phụ lục C của bài báo. Cực tiểu ở đây là của sai số dự đoán return, tức trung bình của advantage bình phương. Nó chưa phải baseline tối ưu cho phương sai gradient, vì đại lượng ấy còn tùy $\lVert\nabla\log\pi\rVert^2$ mà TETHER không tính tới.
[[/]]

Thử với hai vị trí cho dễ thấy. Ở vị trí thứ nhất, $R=1$, nhóm đoán $0{,}6$, critic đoán $0{,}9$, nên $A_B=0{,}4$ và $\Delta=0{,}3$. Ở vị trí thứ hai, $R=0$, nhóm đoán $0{,}5$, critic đoán $0{,}6$, nên $A_B=-0{,}5$ và $\Delta=0{,}1$.

Tử số là $0{,}4\times0{,}3-0{,}5\times0{,}1=0{,}07$. Mẫu số là $0{,}09+0{,}01=0{,}10$. Vậy $\rho=0{,}7$.

Trộn như vậy có lợi thật không? Chỉ nghe nhóm, tổng sai số bình phương là $0{,}4^2+0{,}5^2=0{,}41$. Chỉ nghe critic thì được $0{,}1^2+0{,}6^2=0{,}37$. Khi trộn, hai phần hụt còn $0{,}4-0{,}7\times0{,}3=0{,}19$ và $-0{,}5-0{,}7\times0{,}1=-0{,}57$, tổng bình phương là $0{,}361$. Critic đoán khá sát ở vị trí đầu và sai nhiều hơn nhóm ở vị trí sau, nên giữ lại một phần tiếng nói của nhóm có lợi hơn là bỏ hẳn.

:::far Bạn đã tính con số này ở LA2
Xếp ví dụ trên thành hai vector, $\Delta=(0{,}3;\,0{,}1)$ và $A_B=(0{,}4;\,-0{,}5)$. Trước khi cắt, $\rho$ là $\Delta^\top A_B/\Delta^\top\Delta$, đúng hệ số chiếu $a^\top b/a^\top a$ ở [LA2](lesson:la-projection): ta chiếu phần nhóm đoán hụt lên hướng mà critic đề nghị sửa. [MC1](lesson:mc-design) cũng tìm đáy của một parabol như thế để biết nên trừ control variate mạnh tay cỡ nào, và dặn rằng ước lượng hệ số ấy từ chính dữ liệu đang đo thì bảo đảm không lệch mất chỗ dựa. Mục sau gặp đúng chuyện này.
:::

## U10.3 | Đừng dùng return của batch này để chọn $\rho$ cho chính nó

Công thức đã có, nhưng nếu lắp nó vào vòng huấn luyện theo cách tự nhiên nhất thì bạn sẽ mắc lỗi. Cách tự nhiên nhất là: nhận batch, khớp $\rho$ trên batch đó, rồi dùng luôn $\rho$ ấy để tính advantage.

Vấn đề nằm ở chỗ $\rho$ được khớp từ các return $R_i$. Dùng nó cho chính batch này thì baseline của câu $i$ đã ngầm chứa $R_i$. Điều đó vi phạm điều kiện hợp lệ ở Bài U8.5: baseline không được biết trước kết quả của chính câu mà nó đang chấm. Gradient sẽ lệch.

:::slow Lệch về phía nào?
Lấy batch nhỏ nhất, chỉ một vị trí. Nhóm đoán $0{,}5$, critic đoán $0{,}9$. Nếu $R=1$, critic gần hơn, nên khớp ra $\rho=1$, baseline $0{,}9$, advantage $0{,}1$. Nếu $R=0$, nhóm gần hơn, nên $\rho=0$, baseline $0{,}5$, advantage $-0{,}5$.

Giờ khóa $\rho=0{,}5$ từ trước. Baseline luôn là $0{,}7$, hai advantage là $0{,}3$ và $-0{,}7$, cách nhau đúng 1 điểm như phần thưởng. Còn baseline khớp tại chỗ thì chạy theo kết quả, nên khen và chê chỉ cách nhau $0{,}6$. Tín hiệu học bị co lại.
:::

Cách chữa là để $\rho$ **đi chậm một nhịp**. Advantage của batch $k$ được tính bằng $\rho_{k-1}$, con số đã có trước khi batch $k$ xuất hiện. Xong xuôi ta mới lấy return của batch $k$ để khớp $\hat\rho_k$, dành cho batch $k+1$.

Mỗi batch hữu hạn lại cho một $\hat\rho_k$ khá nhiễu, nên ta làm mượt nó bằng trung bình trượt mũ (EMA):

$$\rho_k=d\,\rho_{k-1}+(1-d)\,\hat\rho_k,\qquad d=0{,}95,\quad \rho_0=0$$

Với $d=0{,}95$, mỗi batch chỉ góp $5\%$ tiếng nói. Nếu batch đầu tiên cho $\hat\rho=0{,}18$ thì $\rho$ mới nhích từ $0$ lên $0{,}009$. Critic phải tỏ ra hữu ích qua nhiều batch liên tiếp mới được tin. Đây là đánh đổi bạn đã gặp với bandit ở [R5](lesson:rl-bandits): nhớ dài thì con số êm, nhưng chậm nhận ra tình hình đã khác.

## U10.4 | Vì sao phải bỏ câu đang chấm ra khỏi trung bình nhóm?

Cùng một nguyên tắc ấy giải thích luôn chữ "leave-one-out". Trung bình của cả nhóm có chứa $R_i$, nên khi dùng nó làm mốc cho câu $i$, một phần kết quả của câu $i$ đã lẫn vào mốc. Trung bình của các câu còn lại, $\{R_j\}_{j\ne i}$, thì không, vì chúng được sinh độc lập.

Nhìn theo cách của U9, TETHER là một PVF (critic được xem thông tin mà policy không thấy) rất đơn giản. Phần thưởng của các câu cùng nhóm là thông tin đặc quyền của câu $i$. LOO rút gọn chúng thành một con số, rồi TETHER nội suy con số ấy với critic thường.

Thí nghiệm CodeIO ở U9, nơi critic được xem ba câu khác trong nhóm, dùng cùng ý tưởng nhưng linh hoạt hơn nhiều. Critic ở đó đọc cả chuỗi suy nghĩ viết dở lẫn toàn bộ các câu cùng nhóm kèm phần thưởng, và tự học xem nên để ý điều gì. TETHER thì chỉ học đúng một số là $\rho$.

## U10.5 | Trộn mềm hay chọn hẳn một bên?

TETHER không phải phương pháp duy nhất kết hợp critic với baseline nhóm. EVPO (Pan và cộng sự, 2026) chọn cứng: trên mỗi batch, tính explained variance của critic, tức phần dao động của return mà critic giải thích được. Số ấy dương thì dùng critic, ngược lại thì dùng trung bình nhóm.

Nếu coi hai baseline là cố định và biết chính xác phân phối dữ liệu, trộn mềm không bao giờ đoán return tệ hơn đầu mút tốt hơn, và tốt hơn hẳn khi nghiệm nằm bên trong. Nghe như TETHER thắng tuyệt đối, nhưng dữ liệu thật thì hữu hạn. $\rho$ khớp từ một batch có thể quá khớp với batch đó, nên bảo đảm trên không nhất thiết đúng ở từng lần cập nhật.

Chính bài báo cũng chỉ ra khi nào EVPO có thể hợp hơn: khi nghiệm tối ưu nằm sát một đầu mút, khi batch quá nhỏ để ước lượng một hệ số liên tục, hoặc khi critic thay đổi quá nhanh so với một hệ số vừa được làm mượt vừa đi chậm một nhịp.

[[15 viz]]
% id=tether
[[/]]

[[16 anim]]
% scene=runmean id=anim-u-tether-2
[[/]]

## U10.6 | Bài báo thu được gì

Đoán return tốt hơn trên giấy chưa chắc đã huấn luyện tốt hơn. Để kiểm tra, bài báo so TETHER với từng "đầu mút" của nó, tức baseline critic thường (VF) và baseline trung bình nhóm.

- **So với critic thường:** TETHER hơn ở cả bốn thiết lập, gồm Reasoning Gym $K=8$, CodeIO, Sudoku và MiniF2F.
- **So với trung bình nhóm:** TETHER hơn ở Reasoning Gym và MiniF2F, ngang ở CodeIO. Ở Sudoku nó chưa bắt kịp hoàn toàn, nhưng giảm mạnh khoảng thua mà VF để lại.
- **MiniF2F** là môi trường mới so với U9: chứng minh định lý bằng Lean qua nhiều lượt, tối đa 3 lần thử, sau mỗi lượt policy nhận phản hồi của trình biên dịch. Ở đây bài báo dùng Qwen3.5-4B vì Qwen3-4B-Instruct-2507 không thu được tín hiệu huấn luyện nào.

Đường đi của $\rho$ cũng đáng xem. Mọi lần chạy đều bắt đầu ở $\rho=0$, rồi rời khỏi 0 khi critic bắt đầu giải thích được phần dao động của return mà trung bình nhóm bỏ sót. Nó dừng ở đâu thì tùy nhiệm vụ.

Bất ngờ nằm ở Sudoku. Đây là nơi baseline VF yếu nhất, vậy mà $\rho$ lại hội tụ về trọng số critic lớn nhất. Các tác giả đoán rằng nếu dựa hẳn vào critic khi nó còn kém, việc học bị cản ngay từ đầu và thiệt hại cộng dồn. TETHER tránh được đoạn đó vì lúc đầu nó nghe nhóm, đợi critic giỏi lên rồi mới tin.

## U10.7 | Một $\rho$ chung cho mọi token có hợp lý không?

Dùng một $\rho$ duy nhất tức là giả định critic hơn hay kém baseline nhóm như nhau ở mọi vị trí. Sudoku cho thấy điều đó khó đúng. Khi lưới gần đầy, critic chỉ cần xác nhận vài ô cuối. Khi lưới còn trống, nó phải ngầm lấy trung bình trên vô số cách điền tiếp.

Bài báo gợi ý một hướng chưa thử là **chia xô theo vị trí token**: chia các vị trí thành $M$ xô, mỗi xô có $\rho_m$ và EMA riêng. Chỗ cần cân nhắc là cỡ xô. Xô quá nhỏ thì ít mẫu, và ước lượng $\rho_m$ lại nhiễu. AC2 ở U16 sẽ chia theo chiều khác: hỏi riêng từng bài toán xem critic đã đáng tin chưa.

Giờ ta quay về hai điều đã khẳng định trong bài và kiểm tra bằng mã. Thí nghiệm đầu xem $\rho$ có tăng theo chất lượng critic không. Thí nghiệm sau đo cái giá của việc khớp $\rho$ trên chính batch đang dùng.

[[21 code]]
.title Critic giỏi dần thì $\rho$ đi đâu?
.prompt Mỗi batch có 4.096 prompt, mỗi prompt $K=8$ câu, tỉ lệ đúng thật của prompt là $p\sim\text{Beta}(2,2)$. Critic đoán $p$ nhưng bị cộng nhiễu $\sigma$. Với nhiều mức $\sigma$, hãy tính $\rho^\star$ bằng nghiệm đóng, rồi so sai số bình phương của LOO, VF và TETHER. Sau đó cho critic giỏi dần theo thời gian và chạy EMA với $d=0{,}95$. Đoán trước: ở mức $\sigma$ nào thì trộn có lợi nhất so với chọn một bên?
.explain Khi $\sigma$ giảm từ $0{,}5$ xuống $0{,}02$, $\rho^\star$ tăng từ $0{,}20$ lên $0{,}98$. TETHER không bao giờ tệ hơn bên tốt hơn, và lợi rõ nhất khi hai bên ngang tài. Ở $\sigma=0{,}20$, LOO sai $0{,}2301$, VF sai $0{,}2360$, còn TETHER chỉ $0{,}2169$. Ở phần thứ hai, $\hat\rho$ của từng batch đi từ $0{,}18$ lên $0{,}96$ sau 300 bước (khi $\sigma$ giảm từ $0{,}53$ xuống $0{,}04$). Giá trị EMA thật sự được dùng luôn đuổi theo phía sau: $0{,}000$ ở bước đầu, $0{,}946$ ở bước 300. Độ trễ ấy là chủ ý, vì $\rho_{k-1}$ mới là số được dùng cho batch $k$.
[[/]]

[[22 code]]
.title Khớp $\rho$ trên chính batch thì lệch bao nhiêu?
.prompt Policy chọn $a\sim\text{Bernoulli}(0{,}4)$ và nhận $R\sim\text{Bernoulli}(0{,}2+0{,}6a)$, nên gradient đúng theo logit là $0{,}4\cdot0{,}6\cdot0{,}6=0{,}144$. Critic chỉ biết $h$, không thấy $a$. Hãy lấy $\rho$ theo hai cách, từ một batch khác (như $\rho_{k-1}$) và từ chính batch đang tính advantage, rồi so gradient trung bình ở nhiều cỡ batch.
.explain Khi $\rho$ đến từ batch khác, gradient đúng ở mọi cỡ batch: $0{,}1433$, $0{,}1442$, $0{,}1437$, $0{,}1440$, với sai số mô phỏng cỡ $\pm0{,}001$ quanh giá trị đúng $0{,}1440$. Khi $\rho$ khớp trên chính batch, gradient bị kéo xuống: $0{,}1196$ ở batch $1\times4$ (thiếu khoảng $17\%$), $0{,}1287$ ở $2\times4$. Độ lệch tan dần khi batch lớn, còn $0{,}1438$ ở $64\times8$. Batch thật có hàng trăm prompt nên độ lệch nhỏ. Dù vậy, chỉ cần gọi đúng thứ tự là đã có một chứng minh bảo đảm không lệch, nên chẳng có lý do gì để trông vào may mắn.
[[/]]

## U10.8 | Đóng gói thành một lớp dùng lại được

Từ hai thí nghiệm trên, bạn đã có đủ mảnh để viết một lớp dùng thật. Điều quan trọng nhất khi thiết kế nó là khiến lỗi ở U10.3 khó xảy ra: tính advantage và khớp $\rho$ phải là hai lời gọi riêng, theo một thứ tự rõ ràng.

[[24 gpulab]]
.goal Viết lớp `TetherBaseline` bằng PyTorch, chạy được trên CPU hay GPU. Lớp có hai phương thức tách bạch: `advantages` dùng $\rho$ cũ, `update` khớp $\rho$ mới sau đó. Rồi cho nó chạy trên dữ liệu giả có critic giỏi dần để xem $\rho$ tăng.
.expect Chạy trên CPU, $\hat\rho$ của từng batch tăng từ khoảng $0{,}17$ lên $0{,}97$, còn $\rho$ đang dùng đi sau một nhịp, từ $0{,}000$ tới khoảng $0{,}944$ ở bước 300. MSE của TETHER giảm từ $0{,}226$ xuống khoảng $0{,}20$, trong khi MSE của LOO đứng quanh $0{,}23$. Trên máy bạn các số sẽ xê dịch chút ít. Dòng cuối kiểm tra advantage trung bình xấp xỉ $0$ khi $\rho=0$.
.map
- U10.1 · Công thức :: `advantages` dựng $b=(1-\rho)\,b_{\text{LOO}}+\rho V$ rồi trả về $(R-b)\cdot\text{mask}$. Hàm `loo` cho mỗi câu một mốc riêng: lấy tổng của nhóm, trừ chính nó, chia cho $K-1$.
- U10.2 · Nghiệm đóng :: `update` cộng $\sum A_B\Delta$ và $\sum\Delta^2$ trên các token thật (nhờ mask), chia cho nhau rồi cắt vào $[0,1]$.
- U10.3 · Thứ tự gọi :: Trong `main`, `advantages` chạy trước `update`. Batch này dùng $\rho$ cũ (`rho_used`), $\rho$ mới chỉ có tác dụng từ batch sau. Đảo hai dòng ấy là mắc đúng lỗi vừa đo ở trên.
- U10.3 · EMA :: `self.rho = decay * self.rho + (1 - decay) * rho_hat`, với `decay` là $0{,}95$ và giá trị khởi đầu là 0.
- Khi dùng thật :: TRL mặc định không có critic. Muốn dùng `TetherBaseline`, bạn cần một value head và quy trình đánh giá trước rồi mới huấn luyện như ở U8.8. Mã nguồn `prime-values` của bài báo, xây trên PRIME-RL, là một ví dụ.
[[/]]

:::warn Ba chỗ hay hiểu nhầm
**"$\rho$ cao nghĩa là critic rất giỏi."** $\rho$ chỉ so critic với baseline nhóm, và còn tùy $K$, độ khó của đề, lẫn độ trễ của EMA. Nhóm mà yếu thì critic trung bình cũng có thể được $\rho$ cao.

**"Khớp $\rho$ trên batch hiện tại thì chính xác hơn."** Chính xác hơn về mặt đoán return, đúng. Nhưng baseline lúc ấy đã biết return của chính batch, và gradient lệch như bài tập thứ hai cho thấy.

**"TETHER là baseline tối ưu."** Nó tối ưu cho sai số đoán return. Nó không nhìn độ lớn của score nên chưa phải baseline tối ưu cho phương sai gradient.
:::

[[26 summary]]
.items
- TETHER dùng $b=(1-\rho)\,b^{\text{LOO}}+\rho V$. Bắt đầu ở $\rho=0$ nghĩa là bắt đầu bằng baseline LOO. Như thế ít rủi ro hơn, nhưng chưa bảo đảm huấn luyện an toàn, và cũng không có nghĩa là giống GRPO trong mọi chi tiết.
- $\rho$ có nghiệm đóng $\operatorname{clip}(\mathbb{E}[A_B\Delta]/\mathbb{E}[\Delta^2])$. Kết quả không tệ hơn đầu mút tốt hơn, và tốt hơn hẳn khi lỗi của hai baseline bù cho nhau.
- Advantage của batch này phải dùng $\rho$ từ các batch trước, làm mượt bằng EMA với $d=0{,}95$. Khớp trên chính batch thì gradient lệch: $0{,}1196$ thay vì $0{,}1440$ ở batch $1\times4$.
- Phải dùng LOO chứ không dùng trung bình cả nhóm, vì trung bình cả nhóm chứa phần thưởng của câu đang chấm.
- Trong bài báo, TETHER hơn critic thường ở cả bốn thiết lập, và hơn hoặc ngang baseline trung bình ở ba trong bốn. EVPO chọn cứng một bên, hợp hơn khi batch nhỏ hoặc nghiệm nằm sát đầu mút.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Vì sao advantage của batch $k$ dùng $\rho_{k-1}$, chứ không dùng $\rho$ vừa khớp trên chính batch $k$?
A) Để bớt một lần tính, giúp vòng huấn luyện chạy nhanh hơn
*B) Vì khớp trên batch $k$ khiến baseline biết trước return của batch đó, làm gradient lệch
C) Vì $\rho_{k-1}$ luôn gần nghiệm tối ưu của batch $k$ hơn
D) Vì EMA chỉ định nghĩa được trên các batch đã qua
E: Baseline hợp lệ không được phụ thuộc kết quả của chính câu nó đang chấm. Ở batch $1\times4$, làm sai chỗ này kéo gradient từ $0{,}1440$ xuống $0{,}1196$.

Q: Với $A_B=R-b^{\text{LOO}}$ và $\Delta=V-b^{\text{LOO}}$, nghiệm bình phương tối thiểu của $\rho$ là gì?
A) Luôn là $0{,}5$ vì hai baseline có vai trò như nhau
*B) $\mathbb{E}[A_B\Delta]/\mathbb{E}[\Delta^2]$, cắt vào $[0,1]$
C) Số bước đã chạy chia cho tổng số bước
D) Bằng đúng explained variance của critic
E: Sai số là một parabol theo $\rho$, có đáy tại tỉ số trên. Cắt vào $[0,1]$ để không bao giờ đi quá hai đầu mút.

Q: Khi nào trộn mềm như TETHER đoán return tốt hơn hẳn việc chọn một trong hai như EVPO?
A) Luôn luôn, với mọi cỡ batch
*B) Khi lỗi của hai baseline bù cho nhau, nên nghiệm nằm hẳn trong $(0,1)$
C) Khi critic đã bị loại hẳn khỏi baseline
D) Khi nghiệm tối ưu trùng đúng với một đầu mút
E: Lúc đó một điểm ở giữa có sai số thấp hơn cả hai đầu. Nếu nghiệm sát đầu mút hoặc batch quá nhỏ để ước lượng $\rho$, bài báo cho rằng EVPO có thể hợp hơn.

Q: TETHER lấy trung bình của các câu khác trong nhóm, không lấy trung bình cả nhóm. Vì sao?
A) Vì chia cho $K-1$ nhanh hơn chia cho $K$
*B) Vì trung bình cả nhóm chứa return của chính câu đang chấm
C) Vì trung bình cả nhóm không tính được khi $K>1$
D) Vì hai cách cho cùng kết quả, chọn cách nào cũng được
E: Phần thưởng của các câu khác độc lập với token đang xét nên hợp lệ. Còn $R_i$ thì phụ thuộc vào chính token ấy, để nó lọt vào baseline là vi phạm điều kiện ở U9.
[[/]]
