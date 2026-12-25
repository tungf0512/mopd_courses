@lesson u-ac2 | U16 | AC2: tin critic đủ để bỏ phần thưởng cuối — action chunk và local readiness
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.ol.h3.p.p.h3.p.anim.h3.ul.h3.p.ul.h3.ul.h3.code.summary.reflist.quiz
@title
AC2: khi nào được tin critic mà không cần chờ reward cuối
@short
AC2: tin critic theo từng bài
@lede
Một thầy giáo giỏi chỉ cần đọc nửa trang lời giải là biết học trò sắp đúng hay sắp sai. Critic của ta cũng vậy, nhưng chỉ ở vài bài. AC2 (Stanford, 9/2026) tìm cách nhận ra những bài ấy, rồi cập nhật policy ngay trên một đoạn ngắn thay vì đợi viết xong 50 nghìn token.
@studio
- Giải thích cho một bạn đã biết GRPO: $\lambda=0$ và $\lambda=1$ khác nhau ở chỗ nào, vì sao hầu hết mọi người chọn $\lambda\approx1$, và AC2 đổi điều gì?
- Từ $\hat A_i=v_i-\frac1g\sum_j v_j$, tự viết lại hai trường hợp: bài đã sẵn sàng và bài chưa sẵn sàng. Trung bình nhóm thay được cho $V^\pi(s)$ khi nào, và khi nào thì không?
- Bạn có một critic rất giỏi với bài hình học nhưng dở với bài số học. Hãy vẽ vòng lặp AC2 cho tình huống này: bài nào chạy ngắn, bài nào chạy hết, kiểm toán ở đâu? Dự đoán số token tiết kiệm được, và nói kết quả nào sẽ cho thấy dự đoán ấy sai.
@body

[[0 meaning]]
.why Ở [U8](lesson:u-value) ta thấy khi $\lambda\approx1$ critic chỉ là mốc so sánh, còn reward cuối vẫn quyết định advantage. AC2 đi hẳn sang đầu kia, $\lambda=0$, nhưng **chỉ trên những bài mà critic đã chứng tỏ mình đoán chuẩn**. Bạn sẽ gặp lại một nếp nghĩ quen: MIRA-AC (U12) gọi critic ở mỗi quyết định, TEMPO (U17) gọi ở mỗi macro-step, TETHER (U10) thì critic giỏi tới đâu tin tới đó. Phần riêng của AC2 là một công tắc bật tắt cho từng bài.
.learn
- Viết advantage ở hai đầu $\lambda=0$ và $\lambda=1$, rồi nói vì sao phần lớn các phương pháp RL dựa trên đáp án kiểm chứng được dùng $\lambda\approx1$.
- Kể lại vòng lặp AC2: lấy bài từ buffer, cắt tiền tố, sinh một nhóm đoạn, kiểm toán.
- Nêu ba điều kiện để một bài được coi là "sẵn sàng", và sai số critic $\varepsilon$ được đo ra sao.
- Hiểu lời giải tham chiếu giúp critic thế nào, và vì sao đoạn dài 10 nghìn token lại hơn đoạn 2 nghìn.
.pre U8 (GAE và hai đầu của $\lambda$), U9 (critic được xem đáp án khi nào thì hợp lệ), U10 (tin critic tới mức nó xứng đáng), U12 (critic trả lời bằng token).
.next U17 (cũng chấm giữa đường, nhưng mỗi chặng gồm nhiều vòng tương tác) và U19 (đặt mọi critic lên một bản đồ).
[[/]]

## U16.1 | Reward cuối hay lời đoán của critic?

Muốn khen chê một hành động trước khi có reward cuối, ta phải biết nó đáng giá bao nhiêu ngay lúc này. Với mô hình ngôn ngữ, câu hỏi đó quy hẳn về critic. Gọi trạng thái $s$ là đề bài cộng phần đã viết. Chọn token $a$ thì trạng thái kế tiếp chắc chắn là chuỗi $s$ nối thêm $a$, viết là $s\cdot a$, không có may rủi nào chen vào.

Phương trình Bellman ở [R2](lesson:rl-value) nói giá trị của hành động là reward nhận ngay cộng $\gamma$ lần giá trị của trạng thái kế tiếp. Ở đây bài chưa viết xong nên chưa có reward nào, và ta lấy $\gamma=1$. Còn lại đúng một số hạng: $Q^\pi(s,a)=V^\pi(s\cdot a)$. Advantage là $Q$ trừ $V$, vậy

$$A^\pi(s,a)=V^\pi(s\cdot a)-V^\pi(s)$$

Đọc bằng lời: hành động này làm tình thế khá lên hay xấu đi bao nhiêu? Công thức không hề đòi $a$ phải là một token. Nó vẫn đúng khi $a$ là cả một **đoạn** (chunk) hàng nghìn token liên tiếp, và cả bài này dựa vào điều đó.

:::slow Sao cả nghìn token lại gộp được thành một hành động?
Lấy ba token cho gọn. Trước khi viết, critic đoán khả năng giải đúng là $0{,}5$. Sau từng token nó đoán $0{,}6$, rồi $0{,}4$, rồi $0{,}7$. Advantage của ba token là $+0{,}1$, $-0{,}2$ và $+0{,}3$, cộng lại được $0{,}2$.

Lấy cuối trừ đầu, $0{,}7-0{,}5$, cũng ra $0{,}2$. Mỗi giá trị ở giữa được cộng một lần rồi trừ một lần nên biến mất. Muốn biết cả đoạn giúp được bao nhiêu, ta chỉ cần hỏi critic ở hai đầu.
:::

Trong thực tế ta không có $V^\pi$ thật, chỉ có critic $V$. GAE, cách cộng dồn các "bất ngờ" bạn đã gặp ở [U8](lesson:u-value), cho một thanh trượt $\lambda$ giữa hai cách ước lượng:

- Ở đầu $\lambda=0$: $\hat A_t=V(s_t\cdot a_t)-V(s_t)$. Chỉ cần critic, không cần biết kết cục.
- Ở đầu $\lambda=1$: $\hat A_t=R(x,y)-V(s_t)$. Reward thật quyết định, critic chỉ là mốc để trừ đi.

Đây vẫn là lựa chọn ở [R7](lesson:rl-td): sửa lời đoán ngay sau một bước như TD, hay đợi hết ván như Monte Carlo. RLHF kiểu PPO cổ điển dùng $\lambda\approx0{,}95$. Các phương pháp RL với reward kiểm chứng được (RLVR) hiện nay gần như đều đứng ở $\lambda\approx1$, vì ở đó critic có sai cũng không làm hỏng hướng cập nhật. Cái giá là mọi quỹ đạo phải chạy tới cùng mới có tín hiệu. AC2 lật ngược câu hỏi: ở những bài ta **biết** critic đoán chuẩn, vì sao phải chờ?

[[3 anim]]
% scene=credit id=anim-u-ac2-1
.lens So "chỉ chấm cuối" với "chấm từng bước". Critic đoán chuẩn cho phép ta chấm giữa đường, và một action chunk là một "bước" to gồm nhiều token.
[[/]]

[[4 conceptlab]]
% model=reduction id=u-ac2-lab-1
.lens Coi A và B là hai đoạn dài ngắn khác nhau. Lấy trung bình theo token thì đoạn dài nặng ký hơn; kéo cho hai độ dài bằng nhau rồi so lại, vì AC2 cũng lấy các đoạn trong nhóm dài bằng nhau.
[[/]]

## U16.2 | Advantage cho cả một đoạn

Muốn dừng ở giữa đường thì phải có cách chấm một đoạn viết dở. Giả sử mô hình đang suy nghĩ, đã viết được tiền tố $s$. Từ đó ta cho nó viết tiếp $g$ lần độc lập, được $g$ đoạn $c_1,\dots,c_g$ cùng độ dài. Critic đọc tới cuối mỗi đoạn và cho một con số $v_i=V^\pi_\theta(s\cdot c_i)$. Đoạn nào tình cờ đã viết xong lời giải thì khỏi đoán, lấy luôn reward thật: $v_i=r_i$.

Advantage của đoạn $i$ là nó hơn trung bình nhóm bao nhiêu:

$$\hat A_i=v_i-\frac1g\sum_{j=1}^{g}v_j$$

Chẳng hạn bốn đoạn được chấm $0{,}8$, $0{,}6$, $0{,}6$ và $0{,}4$ thì trung bình là $0{,}6$, advantage lần lượt là $0{,}2$, $0$, $0$ và $-0{,}2$. Trông y hệt GRPO, chỉ khác là các con số này có được khi chưa đoạn nào viết xong.

Trung bình nhóm ở đây làm thay việc của $V(s)$. Nếu critic chấm cuối đoạn đúng bằng giá trị thật và các đoạn được lấy từ chính policy hiện tại, trung bình ấy là ước lượng không lệch của $V^\pi(s)$. Critic học được thì không hoàn hảo, nên trung bình nhóm mang theo cả sai số của nó. Còn chuyện trung bình này chứa luôn $v_i$ thì bạn đã tính ở U8.3: advantage chỉ ngắn đi còn $(g-1)/g$ lần, hướng không đổi.

Nhờ vậy hai loại bài dùng chung một công thức. Với bài mà critic đã đáng tin, $v_j$ là lời đoán và ta ở đầu $\lambda=0$. Với bài mà critic chưa đáng tin, ta chạy tới hết, mọi $v_j$ là reward thật, và ta ở đầu $\lambda=1$. AC2 gọi loại thứ nhất là bài đã **sẵn sàng**. Nhãn ấy là công tắc chọn $\lambda$ cho từng bài, và U16.4 sẽ nói nó được bật khi nào.

## U16.3 | Một vòng huấn luyện của AC2

Ta cần các tiền tố viết dở để bắt đầu. AC2 lấy chúng bằng cách cắt những lời giải cũ. Một vòng đi như sau:

1. **Lấy bài.** Giữ một replay buffer $\mathcal{B}$, là hàng đợi vào trước ra trước với dung lượng cố định, chứa các lời giải hoàn chỉnh của những bài đã gặp, đúng hay sai đều được. Mỗi bước lấy $n_{\text{refill}}$ bài mới và $n_{\text{batch}}$ quỹ đạo từ buffer.
2. **Cắt tiền tố.** Mỗi quỹ đạo lấy từ buffer bị cắt ở một vị trí ngẫu nhiên sau đề bài; phần đứng trước chỗ cắt là trạng thái $s$. Mỗi bài mới thì chạy **một** lời giải đầy đủ rồi cất vào buffer, lời giải này không dùng để tính loss.
3. **Sinh nhóm.** Từ mỗi tiền tố viết tiếp $g$ đoạn. Bài chưa sẵn sàng: viết tới hết để lấy reward cuối. Bài đã sẵn sàng: mỗi đoạn viết tối đa $b$ token rồi dừng.
4. **Tính advantage.** Dùng $\hat A_i=v_i-\text{mean}_j(v_j)$, với $v_i$ là reward cuối hoặc lời đoán của critic ở cuối đoạn.
5. **Cập nhật actor.** Một bước policy gradient có clip, chỉ trên các token **mới sinh**. Tiền tố phát lại chỉ là ngữ cảnh, không chịu loss, vì nó có thể do một policy cũ viết ra.
6. **Cập nhật critic.** Dạy $V^\pi_\theta(s)$ khớp với trung bình nhóm của tiền tố đó. Bài chưa sẵn sàng thì đây là trung bình reward thật. Bài đã sẵn sàng thì đây là trung bình các lời đoán của chính critic.

Bước 6 có một chỗ đáng lo. Với bài đã sẵn sàng, critic đang học từ chính mình. Ở [U14](lesson:u-bpco) bạn đã thấy một critic tự ra đáp án rồi tự chấm: chỉ số của nó đẹp gần tuyệt đối trong khi nó chẳng biết gì về reward thật. Nếu critic của AC2 bắt đầu lệch, ai sẽ nhắc?

## U16.4 | Ba điều kiện để được tin, và người kiểm toán

Chỉ reward thật mới nhắc được. Muốn biết critic có đáng tin không, ta so lời đoán của nó với những lần đã chạy tới cùng. Mỗi khi một nhóm từ tiền tố $s$ được chạy tới reward cuối, AC2 ghi lại sai số

$$\varepsilon=\big|V^\pi_\theta(s)-\text{mean}_i(r_i)\big|$$

Một bài được coi là sẵn sàng (ready) khi ba điều kiện cùng đúng:

1. Critic nhìn chung đang khỏe: trung bình $\varepsilon$ trên mọi tiền tố đã lấy trong 5 bước gần nhất nhỏ hơn ngưỡng chung $\tau_{\text{global}}$.
2. Critic giỏi đúng ở bài này: sai số ghi được ở lần gần nhất của chính bài nhỏ hơn một ngưỡng chặt hơn, $\tau_{\text{local}}$.
3. Policy đã từng tìm ra ít nhất một lời giải đúng cho bài.

Khi chưa đủ bằng chứng, mặc định là chưa sẵn sàng.

Nhưng bật công tắc xong lại sinh ra rắc rối mới. Một bài đã sẵn sàng thì chỉ chạy đoạn ngắn, nên không còn reward thật để đo $\varepsilon$ nữa. AC2 giữ một bước **kiểm toán** (auditing): với tỉ lệ $\alpha$ các bài đã sẵn sàng, thường $\alpha=1/4$, vẫn chạy lời giải đầy đủ, vừa để đo lại sai số vừa để critic được học từ sự thật. Bài báo cũng có một thí nghiệm riêng tắt hẳn kiểm toán, $\alpha=0$.

Cổng này không hoàn hảo. Sai số được đo trên một nhóm nhỏ, nên một critic kém có thể ăn may và lọt qua. Ví dụ bằng mã ở cuối bài cho thấy chuyện đó xảy ra thường xuyên cỡ nào. Vì thế AC2 đòi cả ba điều kiện cùng lúc thay vì chỉ một.

:::far Kiểm toán là một kiểu khám phá
Agent ở [R1](lesson:rl-basics) thỉnh thoảng chọn bừa, vì nếu chỉ làm điều đang tin là tốt thì không bao giờ biết mình tin sai. AC2 gặp đúng vòng ấy: tin critic ở bài nào là mất luôn dữ liệu để kiểm tra nó ở bài đó, và $\alpha$ là cái giá trả để giữ dữ liệu ấy. [R5](lesson:rl-bandits) còn nhắc rằng thế giới thay đổi thì bằng chứng cũ hết hạn, mà policy ở đây đổi sau mỗi bước. Vậy nên kiểm toán đều các bài, hay dồn vào những bài lâu chưa đo lại?
:::

## U16.5 | Critic cũng là mô hình ấy, chỉ khác câu hỏi

Từ đầu bài ta nói "critic" như một người thứ hai. Thật ra critic của AC2 không có đầu dự đoán riêng. Nó là chính mô hình ngôn ngữ đang giải bài, dùng chung tham số $\theta$, chỉ được hỏi bằng một **prompt** khác: đây là đề, đây là lời giải đang viết dở, theo bạn khả năng thành công là bao nhiêu? Mô hình trả lời bằng một giá trị trong $\{0;0{,}1;\dots;1\}$, cùng tinh thần với critic sinh ở [U12](lesson:u-miraac). Khác ở cách đọc câu trả lời: U12 lấy trung bình các mức theo xác suất, AC2 lấy đúng một mức mà mô hình viết ra.

Prompt này còn có một trợ thủ. Nếu bài đã từng được giải đúng, AC2 đưa luôn **lời giải đúng** ấy vào cho critic xem. Chấm bài khi có đáp án trong tay thì dễ hơn nhiều, và bài báo báo cáo rằng sai số critic quả thật thấp hơn. Đây là thông tin đặc quyền như ở [U9](lesson:u-pvf): người chấm được xem, người làm bài thì không. U9 cho một phép thử để biết thông tin nào hợp lệ, là hỏi xem policy viết khác đi ở bước này thì nó có đổi không. Lời giải cũ đã nằm sẵn trong kho nên không đổi.

[[14 anim]]
% scene=vla id=anim-u-ac2-2
.lens Robot làm 4 bước rồi mới nhìn lại, giống AC2 viết hết một đoạn rồi mới hỏi critic. Đoạn dài thì đỡ tốn lần nhìn, nhưng phát hiện sai muộn hơn.
[[/]]

## U16.6 | Đổi lại được gì?

Dừng sớm thì tiết kiệm token, nhưng tín hiệu từ critic có đủ tốt để học không? Bài báo so AC2 với GRPO, cách luôn chờ reward cuối.

- **Thiết lập.** Huấn luyện Qwen3-4B-Thinking-2507 trên FineProofs-RL, đánh giá trên IMO-ProofBench. Mỗi đoạn tối đa 10 nghìn token, một lời giải đầy đủ tối đa 50 nghìn.
- **Nhanh hơn.** AC2 vượt mức đỉnh của GRPO (điểm trung bình 18,50%) với FLOP giải mã ít hơn 2,5 lần. Có hai nguồn tiết kiệm: AC2 cần 90 bước thay vì 120, bớt 25% số bước; và mỗi bước sinh ít token hơn vì không phải viết hết mọi lời giải.
- **Cao hơn.** Đỉnh trung bình của AC2 là 20,57%, so với 18,50% của GRPO.
- **Bỏ bớt từng phần.** Bỏ điều kiện sẵn sàng cho từng bài thì điểm sớm đi ngang, vì critic bị dùng cả ở những bài nó đoán sai. Rút đoạn từ 10 nghìn xuống 2 nghìn token cũng đi ngang sớm hơn.
- **Hai biến thể ngang sức.** Một là chỉ lấy **một** đoạn cho mỗi bài sẵn sàng, với $\hat A=V(s\cdot c)-V(s)$. Hai là lấy tiền tố từ một buffer rất cũ.
- **Chỗ cần tự tra thêm.** Bài này không nêu giá trị của $\tau_{\text{global}}$, $\tau_{\text{local}}$ và các bảng số của phần thử bỏ bớt. Muốn làm lại thí nghiệm, bạn cần mở mục 4 và phụ lục của bài báo.

## U16.7 | Những gì chỉ thấy khi mở mã nguồn

Đọc bài báo xong ta hiểu ý tưởng. Muốn cài lại thì còn cả tá câu hỏi nhỏ, và kho mã của tác giả (WhenWen/AC2, xây trên verl 0.8.0) trả lời khá nhiều:

- **Critic trả lời ra sao.** Mô hình đọc đề, lời giải dở và lời giải tham chiếu nếu có, rồi **giải mã tham lam** ra một giá trị trên lưới $\{0;0{,}1;\dots;1\}$; mã nguồn đọc con số từ đoạn chữ đó. Loss của critic là loss **phân loại**, dạy lời đoán ở tiền tố khớp với trung bình nhóm.
- **Critic được cập nhật ra sao.** Việc khớp $V^\pi_\theta(s)$ với $\text{mean}_i(v_i)$ dùng một **optimizer thứ hai** trên cùng bộ trọng số, xen kẽ với các minibatch PPO của actor, với lịch **giảm một nửa** learning rate theo thời gian.
- **Advantage.** Tính theo kiểu GRPO nhưng **không chia cho độ lệch chuẩn**, áp lên giá trị cuối đoạn. Một cơ chế điều chỉnh entropy thích ứng được bật ở mọi lần chạy và quyết định cận trên của clip trong PPO.
- **Reward.** Mỗi bài chứng minh được một mô hình giám khảo (DeepSeek-V4-Flash, chạy cùng các nút huấn luyện) chấm từ 0 đến 7 điểm, reward là điểm chia cho 7. Khi huấn luyện, giám khảo chỉ thấy đề và bài làm. Khi kiểm định, nó còn có lời giải tham chiếu và thang chấm riêng cho từng bài.
- **Dữ liệu và cấu hình chính.** Huấn luyện trên FineProofs-RL, khoảng 5.200 bài chứng minh olympic. Kiểm định trên IMO-ProofBench gồm 60 bài, 16 mẫu mỗi bài, cứ 10 bước một lần. Hệ số KL bằng 0, mỗi câu trả lời tối đa 50.000 token. Lần chạy chính dùng nhóm $g=16$, đoạn $b=10\,000$ token, kiểm toán $\alpha=1/4$, đủ cả hai cổng sẵn sàng chung và riêng, buffer ban đầu rỗng.
- **Đối thủ.** GRPO với learning rate $2\times10^{-6}$ được chọn ($10^{-6}$ và $4\times10^{-6}$ được thử ở phụ lục A.1). Và **Prefix GRPO**: cũng dùng replay buffer của AC2, nhưng viết tiếp tới hết và lấy advantage từ reward cuối, không có critic. Đối thủ này trả lời một câu hỏi rất đáng hỏi: phần lợi đến từ critic, hay chỉ từ việc bắt đầu giữa chừng?
- **Các biến thể ngang sức.** AC2 không kiểm toán. AC2 không kiểm toán và không nhóm (mỗi bài sẵn sàng lấy 16 tiền tố, mỗi tiền tố 1 đoạn). AC2 với buffer rất cũ (cứ 10 bước mới tạo buffer từ 1.920 rollout).
- **Các thay đổi làm tệ đi.** Bỏ cùng lúc nhóm, kiểm toán **và** cổng riêng cho từng bài, chỉ còn cổng chung. Buffer chỉ giữ lời giải đúng (từ 6/7 điểm trở lên). Đoạn 2 nghìn token.
- **Khám sức khỏe critic.** Tác giả lấy critic của lần chạy chính ở các bước 40, 57, 80 và 160, viết tiếp 16 lần từ mỗi tiền tố, chấm điểm, rồi so với lời critic đoán. Cách tính FLOP giải mã nằm ở phụ lục B. Còn một mô-đun tùy chọn tên cascade attention cho thêm chút tốc độ.

Để ý một chi tiết: bỏ cả nhóm lẫn kiểm toán thì vẫn ngang sức, nhưng bỏ thêm cổng riêng cho từng bài nữa thì tệ đi. Cái giữ cho AC2 đứng vững có vẻ nằm ở cổng ấy.

## U16.8 | Bảng thuật ngữ

- **Action chunk:** một đoạn token liên tiếp, được coi như **một** hành động.
- **Endpoint value, $v_i$:** giá trị ở cuối đoạn, do critic đoán hoặc là reward thật nếu lời giải đã xong.
- **Prefix replay:** lấy phần đầu của một lời giải cũ trong buffer làm điểm xuất phát.
- **Local readiness (sẵn sàng theo từng bài):** quyết định có tin critic hay không, xét riêng mỗi bài dựa trên sai số đã đo.
- **Auditing (kiểm toán):** vẫn chạy hết lời giải ở một phần các bài đã sẵn sàng, để còn đo được $\varepsilon$.
- **Decoding FLOPs:** số phép tính dùng để sinh token. Bài báo dùng nó làm thước đo chi phí vì mỗi thí nghiệm chạy trên số GPU khác nhau.
- **Reference solution (lời giải tham chiếu):** một lời giải đúng từng tìm được, đưa cho critic xem khi chấm.
- **FIFO replay buffer:** hàng đợi vào trước ra trước, dung lượng cố định.

## U16.9 | Thử dựng một cái cổng và xem nó lọc ra sao

Nói "tin critic khi critic giỏi" thì dễ. Khó ở chỗ ta chỉ đo được độ giỏi qua một nhúm mẫu nhiễu. Đoạn mã dưới đây dựng 4.000 bài giả, một nửa có critic giỏi, một nửa có critic dở, rồi để cái cổng tự phân loại.

[[23 code]]
.title Reward cuối, critic, hay để cái cổng chọn?
.prompt Mỗi bài có một tiền tố $s$ và $g=8$ đoạn viết tiếp với giá trị thật $V^*_j$. Một nửa số bài có critic chính xác (nhiễu $0{,}02$), nửa còn lại có critic kém (nhiễu $0{,}60$). Hãy so ba cách ước lượng $\hat A_j$:

- luôn dùng reward cuối;
- luôn dùng critic ở cuối đoạn;
- dùng cổng: đo $\varepsilon=|\text{mean}(v)-\text{mean}(R)|$ trên nhóm kiểm toán, dưới $0{,}15$ thì tin critic.

Đo sai số bình phương trung bình (MSE) so với advantage thật, tương quan, và số token giải mã trung bình (đoạn 10 nghìn, lời giải đầy đủ 50 nghìn, kiểm toán $\alpha=1/4$). Trước khi chạy, thử đoán cổng sẽ nhận nhầm bao nhiêu phần trăm bài có critic kém.
.explain Khoảng 40% số bài được coi là sẵn sàng. Trong số đó 76% đúng là bài có critic giỏi. Nhìn từ phía kia, 18,9% số bài critic kém lọt qua cổng.

MSE là $0{,}1737$ khi luôn dùng reward cuối, $0{,}1593$ khi luôn dùng critic và $0{,}1306$ khi dùng cổng. Tương quan lần lượt là $0{,}224$, $0{,}218$ và $0{,}247$. Cổng thắng cả hai, dù nó còn nhầm.

Chi phí cũng tính tay được. Bài sẵn sàng tốn $10\,000+\frac14\times50\,000=22\,500$ token, bài còn lại tốn $50\,000$, nên trung bình khoảng 38.900 token mỗi mẫu, so với 50.000 và 10.000 của hai cách kia.

Đây là ví dụ tự đặt để thấy cơ chế chọn lọc và cách tính chi phí, không phải số của bài báo. Nhiễu của critic ở đây độc lập giữa các đoạn; critic thật thường sai có hệ thống, và điều đó khó phát hiện hơn.
[[/]]

[[24 summary]]
.items
- Ở $\lambda=1$ critic chỉ là mốc so sánh, ở $\lambda=0$ advantage dựa hẳn vào critic. Các phương pháp RLVR gần như đều ở $\lambda\approx1$; AC2 chuyển sang $\lambda=0$ riêng cho từng bài đã sẵn sàng.
- Advantage của một đoạn là $v_i-\text{mean}_j(v_j)$, với $v_i$ là giá trị ở cuối đoạn. Trung bình nhóm thay được cho $V(s)$ mà không lệch khi critic chấm đúng; critic sai thì nó mang theo cái sai đó.
- Một bài sẵn sàng khi sai số chung thấp, sai số của riêng nó thấp hơn nữa, và policy đã từng giải đúng nó. Một phần các bài sẵn sàng vẫn được chạy hết để kiểm toán.
- Critic chính là mô hình đang giải bài, được hỏi bằng prompt khác và có thể được xem một lời giải đúng cũ. Đoạn 10 nghìn token tốt hơn đoạn 2 nghìn.
- Với Qwen3-4B trên IMO-ProofBench, AC2 vượt đỉnh của GRPO bằng FLOP giải mã ít hơn 2,5 lần. Mã nguồn cho biết thêm: critic giải mã tham lam, có optimizer thứ hai, giám khảo chấm từ 0 đến 7 điểm.
[[/]]

[[25 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[26 quiz]]
.qs
Q: Một bài đã sẵn sàng. AC2 tính advantage của một đoạn thế nào?
A) Lấy reward cuối của đoạn trừ trung bình reward của nhóm
*B) Lấy $v_i$ trừ trung bình các $v_j$, với $v_i$ do critic chấm ở cuối đoạn
C) Lấy $v_i$ chia cho số token của đoạn
D) Lấy reward cuối trừ $V(s)$ do critic đoán ở tiền tố
E: Đây là dạng $\lambda=0$ với mốc so sánh lấy từ nhóm, nên không cần chờ reward cuối. Ở bài chưa sẵn sàng, công thức vẫn vậy nhưng mọi $v_j$ là reward thật, tức $\lambda=1$.

Q: Bài đã sẵn sàng rồi, sao AC2 vẫn chạy hết lời giải ở 1/4 số bài ấy?
A) Để buffer luôn đầy các lời giải đúng
*B) Để có reward thật mà đo lại $\varepsilon$ và dạy critic
C) Để số token sinh ra ở mỗi bước không đổi
D) Vì công thức advantage theo nhóm bắt buộc phải có reward cuối
E: Chỉ chạy đoạn ngắn thì critic học từ chính lời đoán của mình. Không có reward thật thì không ai biết nó đã bắt đầu lệch hay chưa.

Q: Điều nào dưới đây **không** nằm trong ba điều kiện để một bài được coi là sẵn sàng?
A) Sai số trung bình của critic trong 5 bước gần nhất dưới ngưỡng chung
B) Sai số lần gần nhất của chính bài đó dưới một ngưỡng chặt hơn
C) Policy đã từng tìm được ít nhất một lời giải đúng cho bài
*D) Mỗi đoạn viết tiếp chỉ dài tối đa 2 nghìn token
E: Độ dài đoạn là một lựa chọn thiết kế riêng. AC2 dùng 10 nghìn token, và rút xuống 2 nghìn làm kết quả kém đi.

Q: Trong ví dụ bằng mã, vì sao dùng cổng lại cho MSE thấp nhất?
A) Vì cổng loại được toàn bộ các bài có critic kém
*B) Vì nó dùng critic ở nơi critic có vẻ chuẩn, còn lại quay về reward cuối
C) Vì nó sinh nhiều token hơn cả hai cách kia
D) Vì nó lấy trung bình của hai cách ước lượng
E: Cổng vẫn nhận nhầm 18,9% số bài critic kém, nhưng MSE là $0{,}1306$, thấp hơn $0{,}1737$ (luôn reward cuối) và $0{,}1593$ (luôn critic).

Q: Theo mã nguồn AC2, advantage của các đoạn được chuẩn hóa ra sao?
A) Chia cho độ lệch chuẩn của nhóm như GRPO gốc
*B) Chỉ trừ trung bình nhóm, không chia cho độ lệch chuẩn
C) Trừ trung bình rồi chia độ lệch chuẩn của toàn batch
D) Chia cho khoảng return còn lại của từng bài
E: Đúng như công thức $\hat A_i=v_i-\text{mean}_j(v_j)$. Phần thích ứng nằm ở chỗ khác: cơ chế điều chỉnh entropy quyết định cận trên của clip.
[[/]]
