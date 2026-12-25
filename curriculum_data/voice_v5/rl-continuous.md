@lesson rl-continuous | R11 | Continuous Control & Maximum Entropy RL: DDPG, TD3 và SAC
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.p.mathdeep.h3.p.p.code.reflist.h3.p.p.p.p.p.h3.p.h3.p.summary.quiz
@title
Khi hành động là một con số liên tục: DDPG, TD3 và SAC
@short
DDPG, TD3 và SAC
@lede
Trong cờ vua, bạn có thể xét từng nước đi rồi chọn nước tốt nhất. Còn cánh tay robot có bảy khớp, mỗi khớp xoay được một góc bất kỳ, thì lấy đâu ra danh sách mà xét?
@studio
- Hãy giải thích cho một người chỉ quen xác suất rời rạc vì sao log-density có thể dương và entropy có thể âm. Rồi nói xem chuyện gì xảy ra với hai con số ấy khi đổi đơn vị của hành động.
- Cho $a=c+d\tanh(u)$. Tự suy $\log p_a(a)$ từ $\log p_u(u)$, rồi chỉ ra gradient của actor đi qua những đâu. Bước nào cần phép biến đổi khả nghịch, và cắt thẳng $a$ vào biên thì hỏng ở chỗ nào?
- Hai nhóm cùng báo cáo kết quả SAC trên một robot nhưng số liệu khác nhau. Bạn sẽ so những gì trước khi kết luận nhóm nào làm tốt hơn: cách co hành động, độ lớn reward, hay mức entropy mục tiêu?
@body

[[0 meaning]]
.why Q-learning cần lấy $\max$ trên mọi hành động. Khi hành động là một vector số thực, không ai liệt kê hết được. Bài này trả lời bằng một ý quen thuộc: để một mạng khác *học cách* tìm chỗ Q cao nhất. Từ ý đó sinh ra DDPG, TD3 và SAC, một nhánh actor–critic khác với PPO.
.learn
- Giải thích actor tất định học bằng cách leo dốc trên critic, và gradient đi qua đâu.
- Nói được ba sửa đổi của TD3, mỗi cái chữa bệnh gì, và SAC đổi *mục tiêu* ra sao.
- Tự suy policy tốt nhất khi có thêm thưởng entropy, trên một ví dụ ba hành động.
- Tính đúng log-density khi hành động đi qua $\tanh$, và biết vì sao cắt thẳng vào biên là chuyện khác.
.pre R8 và R9 về phép $\max$ và chuyện Q bị thổi phồng; R10 về actor và critic; PB3 về mật độ và đổi biến.
.next O2 ghép TD3 với học bắt chước (TD3+BC); O3 và O4 học critic từ dữ liệu có sẵn; W5 về robot nghe lời.
[[/]]

## R11.1 | Leo dốc thay vì liệt kê

Cách đầu tiên ai cũng nghĩ ra là chia lưới: mỗi khớp thử 10 góc. Một khớp thì ổn. Bảy khớp là $10^7$ tổ hợp, và phải làm lại ở *mỗi* bước.

DDPG làm khác. Nó học một actor tất định $a=\mu_\theta(s)$, đưa vào trạng thái là ra thẳng một hành động, cùng một critic $Q_\phi(s,a)$ học từ replay buffer theo mục tiêu Bellman như ở R9. Actor được huấn luyện để chọn hành động mà critic chấm cao. Vì $a$ là số thực và $Q_\phi$ là một mạng có đạo hàm theo $a$, ta hỏi được critic: "nhích hành động về phía nào thì điểm tăng?". Đạo hàm $\nabla_aQ$ là câu trả lời, và quy tắc chuỗi đưa nó về tham số của actor.

[[4 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta J_{\rm actor}\approx\mathbb{E}_{s\sim D}\left[\nabla_\theta\mu_\theta(s)\,\nabla_aQ_\phi(s,a)\big|_{a=\mu_\theta(s)}\right]
.name Gradient của actor tất định
.whole Ở mỗi trạng thái $s$ lấy từ buffer $D$: critic cho biết nên đẩy hành động theo hướng nào ($\nabla_aQ_\phi$), actor cho biết đổi $\theta$ ra sao thì hành động đi theo hướng đó ($\nabla_\theta\mu_\theta$). Trong bước này tham số $\phi$ đứng yên, nhưng gradient vẫn phải đi *xuyên qua* critic để tới $a$.
.intuition Với $Q(a)=-(a-2)^2$, đỉnh nằm ở $a=2$, và từ đâu gradient cũng đẩy $a$ về đó. Với critic học được, đỉnh có thể chỉ là một chỗ nó đoán sai.
.origin Quy tắc chuỗi áp vào $Q_\phi(s,\mu_\theta(s))$. Khác với REINFORCE ở R3, ở đây không có số hạng $\log\pi$ nào. REINFORCE chỉ biết hành động được bao nhiêu điểm, còn ở đây ta đi xuyên qua cả hàm chấm điểm, tức đường pathwise ở CA3.5. Token rời rạc thì không nhích một chút được, nên LLM thường phải dùng đường kia. Lab chạy đúng ví dụ có đỉnh ở $2$.
[[/]]

Dấu $\approx$ trong công thức có lý do. Trạng thái lấy từ buffer là dấu chân của nhiều policy cũ, và critic thì còn đang học. Điểm Q tăng chưa có nghĩa là return thật tăng. Ngoài ra, actor tất định thì không tự khám phá, nên lúc thu dữ liệu người ta cộng thêm nhiễu vào hành động. Phần nhiễu ấy là lựa chọn riêng của behavior policy, không nằm trong công thức trên.

[[5 anim]]
% scene=entropyc id=anim-rl-continuous-1
.lens Bật phần khuyến khích đa dạng rồi so với khi tắt. Đây là ý mà SAC đưa thẳng vào mục tiêu.
[[/]]

[[6 conceptlab]]
% model=doubleq id=rl-continuous-lab-1
.lens Lab này tính theo Double DQN. Với cùng các con số, hãy tự tính thêm mục tiêu kiểu TD3: một hành động cho sẵn, hai critic chấm, lấy điểm thấp hơn. Hai cách khác nhau ở đâu?
[[/]]

## R11.2 | TD3 vá ba chỗ, SAC đổi luôn mục tiêu

Actor của DDPG có một tật: nó leo lên bất cứ chỗ nào critic chấm cao, kể cả chỗ chấm nhầm. Đó vẫn là căn bệnh thổi phồng của phép $\max$ ở R9, nay chuyển sang actor. TD3 thêm ba sửa đổi, và mỗi cái có thể bật tắt để kiểm tra riêng.

- **Hai critic, lấy điểm thấp hơn** (clipped double Q). Khi tính mục tiêu, dùng $\min$ của hai target critic, nên một đỉnh ảo ở một critic không còn đủ để kéo mục tiêu lên.
- **Actor cập nhật chậm hơn critic** (delayed update). Để critic ổn định một chút rồi actor mới leo tiếp.
- **Làm nhòe hành động ở mục tiêu** (target policy smoothing). Cộng một chút nhiễu có chặn vào hành động kế tiếp rồi cắt vào giới hạn cho phép, để một đỉnh nhọn và hẹp không được hưởng lợi.

Lấy $\min$ có cái giá của nó: mục tiêu bớt lạc quan, nhưng có thể thành bi quan quá mức. Cũng đừng nhầm với Double DQN. Double DQN để một mạng chọn, một mạng chấm. TD3 thì hành động đã do actor chọn sẵn, hai critic cùng chấm và ta tin điểm thấp hơn.

SAC đi một đường khác. Thay vì vá cách học, nó đổi điều mà agent muốn: ngoài reward, agent còn được thưởng khi giữ cho hành động của mình đa dạng. Thước đo sự đa dạng là entropy $\mathcal{H}(\pi)=\mathbb{E}_{a\sim\pi}[-\log\pi(a)]$ ở F2, tức độ bất ngờ trung bình: dồn hết vào một hành động thì bằng 0, chia đều thì lớn nhất.

[[10 mathdeep]]
% công thức (giữ nguyên): J(\pi)=\mathbb{E}_\pi\!\left[\sum_t\gamma^t\{r_t+\alpha\mathcal{H}(\pi(\cdot|s_t))\}\right],\quad V^\pi(s)=\mathbb{E}_{a\sim\pi}[Q^\pi(s,a)-\alpha\log\pi(a|s)]
.name SAC: reward cộng thưởng entropy
.whole Ở mỗi bước, agent nhận reward cộng $\alpha$ nhân entropy $\mathcal{H}$ của policy tại trạng thái đó. Hệ số $\alpha>0$ quyết định sự đa dạng đáng giá bao nhiêu so với reward. Vì thế value cũng có thêm phần $-\alpha\log\pi(a\mid s)$.
.intuition Nếu hai cách cầm cốc đều ổn, SAC muốn giữ cả hai thay vì vội chốt một. Khác với việc học xong rồi mới cộng nhiễu, ở đây sự đa dạng nằm ngay trong điều được tối ưu, nên agent còn tìm tới những trạng thái mà ở đó nó có nhiều lựa chọn.
.origin Viết entropy thành $\mathbb{E}[-\log\pi]$ rồi gom vào phương trình Bellman. Với hành động liên tục, $\mathcal{H}$ là entropy vi phân, tính từ mật độ, và R11.4 sẽ cho thấy nó cư xử hơi khác entropy rời rạc.
[[/]]

## R11.3 | Với thưởng entropy, policy tốt nhất trông ra sao?

Không có thưởng entropy, policy tốt nhất dồn hết vào hành động có Q cao nhất. Thêm khoản thưởng ấy vào thì dồn hết không còn chắc là hay, vì ta mất trọn phần thưởng cho sự đa dạng. Xét hành động rời rạc với vector $Q$ và $\alpha$ cố định, ta tìm $\pi$ làm $\mathbb{E}_\pi[Q]+\alpha\mathcal{H}(\pi)$ lớn nhất. Đáp án rất gọn:

$$\pi=\operatorname{softmax}(Q/\alpha),\qquad \text{giá trị đạt được}=\alpha\log\sum_a\exp(Q_a/\alpha)$$

Để thấy vì sao, gọi $\pi^*$ là softmax ấy và $Z=\sum_a\exp(Q_a/\alpha)$. Khi đó $Q_a=\alpha\log\pi^*(a)+\alpha\log Z$. Thay vào điều ta muốn làm lớn rồi gom lại, được $\alpha\log Z-\alpha\,\mathrm{KL}(\pi\,\|\,\pi^*)$. Số hạng đầu không phụ thuộc $\pi$, còn KL không âm và chỉ bằng 0 khi $\pi=\pi^*$.

Hành động tốt vẫn được chọn nhiều hơn, nhưng các hành động khác không bị xóa sổ. Lab tính con số này bằng hai cách để bạn thấy chúng khớp.

:::slow Ba người chơi, cùng một đề
Hai hành động có $Q=[1,0]$, $\alpha=1$. Người thứ nhất luôn chọn hành động đầu: Q trung bình $1$, entropy $0$, tổng $1$. Người thứ hai tung xu: Q trung bình $0{,}5$, entropy $\ln2\approx0{,}693$, tổng $1{,}193$. Hơn cả người luôn chọn đúng! Người thứ ba theo softmax, chọn hành động đầu $73\%$: Q trung bình $0{,}731$, entropy $0{,}582$, tổng $1{,}313$. Nhường một ít Q để đổi lấy nhiều entropy là có lời, cho tới khi hai bên cân nhau.
:::

:::far SAC và RLHF giải cùng một bài toán
[HF3](lesson:hf-objective) đi tìm policy làm lớn "reward trừ $\beta$ lần KL tới mô hình tham chiếu", và nghiệm là mô hình tham chiếu nhân với $e^{r/\beta}$. Cho mô hình tham chiếu chia đều mọi lựa chọn, KL chỉ còn là một hằng số trừ entropy, và bạn nhận lại đúng softmax ở trên với $\alpha=\beta$. Khác nhau ở cái mốc: SAC thích ở gần sự ngẫu nhiên hoàn toàn, còn RLHF thích ở gần một mô hình đã biết viết.
:::

Sang hành động liên tục, policy của SAC thường là một Gauss đi qua hàm $\tanh$ để hành động nằm trong giới hạn. Phép $\tanh$ co trục số lại, mật độ đổi theo, nên khi tính $\log\pi(a\mid s)$ phải có thêm một số hạng bù cho độ co giãn (số hạng Jacobian, PB3.3 đã dựng nó). Bỏ nó đi thì bạn đang thưởng entropy cho một biến khác, chứ không phải cho hành động thật.

Khi đọc mã SAC cũng cần để ý phiên bản. Bản hay dùng hiện nay có hai critic Q, và mục tiêu lấy $\min$ của chúng trừ $\alpha\log\pi$ ở hành động kế tiếp. Bản trong bài báo ICML 2018 còn có thêm một mạng value riêng.

[[14 code]]
.title Lab R11 · Softmax từ thưởng entropy
.prompt Với $Q=[1,2,0]$ và $\alpha=0{,}5$, tính giá trị theo hai cách: $\mathbb{E}_\pi[Q-\alpha\log\pi]$ và công thức log-tổng-mũ. Sau đó đoán xem policy trông ra sao khi $\alpha=0{,}01$ rồi kiểm tra. Đoạn cuối cho $\theta$ leo dốc trên $Q(a)=-(a-2)^2$: sau 30 bước nó ở đâu?
.explain Policy ra khoảng $[0{,}1173;\,0{,}8668;\,0{,}0159]$, hai cách tính giá trị đều cho $2{,}0715$. Với $\alpha=0{,}01$, gần như toàn bộ xác suất dồn vào hành động tốt nhất. $\theta$ dừng ở khoảng $1{,}9975$, sát đỉnh $2$. Phần entropy ở đây dùng hành động rời rạc để thấy rõ công thức; SAC thật còn phải học critic và một policy liên tục.
[[/]]

[[15 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R11.4 | Mật độ không phải xác suất

Thêm thưởng entropy xong, vài con số trong log sẽ trông lạ. Ví dụ trong lab đã có một con số như vậy, ta tính tay nó trước. $Q=[1,2,0]$, $\alpha=0{,}5$, nên $Q/\alpha=[2,4,0]$. Trừ 4 cho gọn rồi lấy mũ: $[e^{-2},1,e^{-4}]$. Chuẩn hóa được policy $[0{,}1173;\,0{,}8668;\,0{,}0159]$. Giá trị là $2+0{,}5\log(1+e^{-2}+e^{-4})=2{,}0715$.

Con số này *lớn hơn* $\max Q=2$, dù critic không tìm ra hành động nào tốt hơn 2. Phần dư $0{,}0715$ là nhờ thưởng entropy. Cho $\alpha$ tiến về 0, phần dư ấy mất dần và ta quay lại $\max Q$.

Sang hành động liên tục thì có một cú vấp khác. Bạn in $\log\pi(a\mid s)$ ra, thấy số dương và nghĩ mã có lỗi. Mã không sai. Với biến liên tục, xác suất trúng *đúng* một điểm thường bằng 0, và $\pi(a\mid s)$ là **mật độ**. Xác suất là diện tích dưới mật độ trên một vùng. Rải đều trên một khoảng rộng $0{,}1$ thì mật độ phải bằng $10$ để diện tích bằng 1, nên log của nó dương và entropy vi phân âm. Mọi thứ vẫn hợp lệ. Nhưng thói quen đọc log-xác suất của token trong LLM, luôn không dương, thì không mang sang đây được. Đo góc bằng độ hay bằng radian cũng cho entropy khác nhau, nên đơn vị của hành động là một phần của thiết lập.

Với $a=\tanh(u)$ một chiều, đạo hàm của $\tanh$ là $1-\tanh^2u$, và công thức đổi biến cho $\log\pi_a(a)=\log\pi_u(u)-\log(1-\tanh^2u)$. Gần biên, cả một dải $u$ rất rộng bị ép vào một khoảng $a$ rất nhỏ, nên số hạng này càng lớn. Tính nó cũng cần khéo. Nếu đợi tính xong $a$ rồi mới lấy $\log(1-a^2)$, $a$ có thể đã bị làm tròn thành $1$ và bạn lấy $\log 0$. Hãy tính thẳng từ $u$: $\log(1-\tanh^2u)=2\,[\log2-u-\operatorname{softplus}(-2u)]$, trong đó $\operatorname{softplus}(x)=\log(1+e^x)$. Giá trị vẫn thế mà không gặp $\log 0$.

Quay lại phía actor tất định. Với $Q=-(a-2)^2$, tại $a=0$ gradient là $4$, learning rate $0{,}1$ đưa $a$ tới $0{,}4$. Đẹp, vì $Q$ ở đây chính là hàm thật. Với critic học được, mũi tên ấy có thể chỉ sai hướng, và giới hạn của hành động có thể chặn đường đi. Mã cũng hay sai ở đúng bước này: thấy "đóng băng critic", người ta gọi `detach` lên đầu ra của $Q$. Làm vậy là cắt luôn $\nabla_aQ$, tín hiệu duy nhất actor có. Chỉ đóng băng *tham số* của critic thôi.

Cuối cùng là chuyện độ lớn reward. Nhân mọi reward lên mười lần mà giữ $\alpha$, phần thưởng entropy bỗng nhẹ đi mười lần so với reward. Nhiều bản SAC tự chỉnh $\alpha$ để entropy bám một mức đích, nhưng mức đích ấy vẫn do bạn chọn, và nó không có cùng ý nghĩa giữa hai robot dùng đơn vị khác nhau. So hai cấu hình thì phải ghi cả cách biến đổi reward và cách tính log-density.

## R11.5 | Co bằng $\tanh$ và cắt vào biên: hai chuyện khác hẳn

Hàm $\tanh$ chỉ cho số trong $(-1,1)$, mà robot thường nhận hành động trong một khoảng khác, nên ta viết $a=c+d\tanh(u)$ với $d>0$. Mỗi chiều đóng góp thêm một số hạng:

$$\log p_a(a)=\log p_u(u)-\log d-\log(1-\tanh^2u)$$

Nhiều chiều thì cộng lại. Số hạng $-\log d$ là hằng số nên nhiều người bỏ đi cho gọn. Với $\alpha$ cố định, gradient của actor theo $\theta$ không đổi. Nhưng giá trị entropy thì đổi, nên nếu bạn đang tự chỉnh $\alpha$ theo một mức entropy đích, bỏ nó đi là đã dời mức đích. Và nếu $d$ cũng được học thì nó không còn là hằng số nữa.

Có người thấy vậy phức tạp quá, bèn lấy mẫu từ Gauss rồi cắt thẳng vào giới hạn. Hành động vẫn nằm trong khoảng cho phép, nhưng phân phối đã khác hẳn. Mọi mẫu vượt biên bị dồn vào đúng hai điểm biên, và hai điểm ấy giờ có xác suất dương. Công thức đổi biến ở trên đòi phép biến đổi khả nghịch, mà phép cắt thì không khả nghịch. Vì vậy đừng dùng mật độ Gauss hay công thức của $\tanh$ để chấm điểm một hành động đã bị cắt.

## R11.6 | Những kiểu "không chắc" đừng gộp làm một

Trong bài này có mấy thứ trông giống sự thận trọng hoặc bất định, và mỗi thứ làm một việc. $\min$ của hai critic làm mục tiêu thấp xuống, nhưng không ai bảo đảm nó là một cận dưới với độ tin cậy biết trước. Nhiễu cộng vào hành động của DDPG và TD3 dùng để đi thu dữ liệu. Tính ngẫu nhiên trong policy của SAC là thứ được tối ưu. Còn sự bất định của một mô hình môi trường học được lại là chuyện khác nữa.

Tách chúng ra thì bạn mới biết sửa ở đâu. Giả sử actor cứ chui vào một vùng gần như không có dữ liệu, nơi critic chấm rất cao. Giảm nhiễu khám phá sẽ không chữa được, vì cái sai nằm ở critic. Bạn cần xem buffer có gì ở vùng đó, và cho chạy thử vài lần để so Q với return thật.

[[26 summary]]
.items
- DDPG và TD3 học một actor tất định leo dốc trên critic, thay cho việc liệt kê hành động để lấy $\max Q$.
- TD3 gồm ba sửa đổi: lấy $\min$ của hai critic, cập nhật actor chậm hơn, làm nhòe hành động ở mục tiêu. Nó khác Double DQN.
- SAC đưa thưởng entropy vào mục tiêu. Độ lớn reward và cách tính log-density quyết định mức đánh đổi giữa hai phần.
- Đi qua $\tanh$ thì phải thêm số hạng Jacobian. Cắt thẳng vào biên tạo ra xác suất dương ở hai điểm biên, nên công thức ấy không dùng được.
[[/]]

[[27 quiz]]
.qs
Q: Điều nào KHÔNG thuộc ba sửa đổi của TD3?
A) Cập nhật actor thưa hơn critic
B) Cộng nhiễu có chặn vào hành động ở mục tiêu
C) Lấy $\min$ của hai target critic
*D) Bỏ hẳn critic
E: Actor của TD3 học bằng cách leo dốc trên critic, nên không có critic thì không còn gì để leo.

Q: Hành động rời rạc, $Q$ và $\alpha$ cho sẵn. Policy nào làm $\mathbb{E}_\pi[Q]+\alpha\mathcal{H}(\pi)$ lớn nhất?
*A) $\operatorname{softmax}(Q/\alpha)$
B) Luôn chọn đều mọi hành động
C) Luôn chọn hành động có $Q$ nhỏ nhất
D) Một policy không phụ thuộc $Q$
E: $\alpha$ lớn thì policy gần đều, $\alpha$ nhỏ thì gần greedy. Softmax là điểm cân bằng giữa hai phần thưởng.

Q: Policy là Gauss đi qua $\tanh$. Quên số hạng Jacobian thì sao?
A) Không sao, log-density vẫn đúng
*B) Log-density sai, và phần thưởng entropy sai theo
C) Thuật toán trở thành PPO
D) Log-density chính xác hơn vì bớt một số hạng
E: Mật độ của $a$ khác mật độ của $u$. Quên số hạng ấy là thưởng entropy cho $u$, biến trước khi co, chứ không phải cho hành động.

Q: Lấy mẫu từ Gauss rồi cắt thẳng vào biên. Có dùng được công thức mật độ của $\tanh$ không?
*A) Không, vì phép cắt dồn xác suất dương vào hai điểm biên
B) Dùng được, vì cả hai đều giới hạn hành động
C) Dùng được, nếu hai cách có cùng biên
D) Dùng được, nếu nhiễu đủ nhỏ
E: Công thức đổi biến cần phép biến đổi khả nghịch. Phép cắt đưa vô số giá trị về cùng một điểm, nên không khả nghịch.

Q: Hệ số co $d$ cố định làm log-density đổi thêm $-\log d$. Khi $\alpha$ được tự chỉnh theo entropy đích, có bỏ số hạng này được không?
A) Bỏ được trong mọi trường hợp
*B) Không nên tùy tiện, vì mức entropy đích sẽ mang nghĩa khác
C) Bỏ được, nếu $d>1$
D) Bỏ được, vì đó là xác suất của một token
E: Với $\alpha$ cố định, gradient của actor không đổi. Nhưng phần tự chỉnh $\alpha$ so entropy với một con số cụ thể, nên lệch một hằng số cũng ra $\alpha$ khác.
[[/]]
