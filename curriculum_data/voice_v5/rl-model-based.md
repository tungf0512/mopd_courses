@lesson rl-model-based | R15 | Model-based RL và Dyna: Planning, Learned Models, Model Error & Computation Budgets
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Học trong đầu trước khi làm thật: model-based RL và Dyna
@short
Model-based RL và Dyna
@lede
Trước khi rẽ vào một con đường lạ, bạn thử hình dung nó dẫn tới đâu. Agent cũng làm được vậy nếu có một mô hình của thế giới. Nhưng khi mô hình ấy tưởng tượng sai thì nghĩ càng kỹ lại càng dễ lạc.
@studio
- Hãy phân biệt bốn thứ cho một người mới học: mô hình môi trường, critic, replay và bước đi tưởng tượng. Dùng một bài toán chỉ có hai trạng thái.
- Tự tính lại ba con số của bài: $Q(s_0)$ đi từ $0$ lên $0{,}9$ nhờ planning, thành $1{,}8$ khi mô hình sai, và chặn trên $1{,}9$ của sai số value. Mỗi con số cần giả định gì?
- Bạn muốn dùng một mô hình học được để huấn luyện robot. Viết một trang kế hoạch: dữ liệu thật phủ những đâu, mô hình có trả về phân phối không, tưởng tượng dài mấy bước, tốn bao nhiêu tương tác thật và bao nhiêu tính toán, và một tình huống bạn nghĩ nó sẽ hỏng.
@body

[[0 meaning]]
.why Từ R7 tới R14, agent học thẳng từ những gì nó trải qua. Mỗi bước đi thật tốn thời gian, tiền bạc, có khi hỏng cả robot. Nếu học được một mô hình của môi trường, agent có thể tập thêm trong đầu. Bài này cho thấy việc đó tiết kiệm được gì, và một mô hình sai có thể làm hại ra sao.
.learn
- Phân biệt replay, mô hình môi trường, bộ lập kế hoạch và critic; tính tay một lần cập nhật kiểu Dyna.
- Suy ra chặn trên cho sai số value khi mô hình sai một chút, và thấy các giả định của nó mạnh tới mức nào.
- So sánh các cách dùng mô hình theo số tương tác thật, lượng tính toán, và nguy cơ khai thác lỗi của mô hình.
.pre R6 về giải bài toán khi biết luật chơi; R8 về Q-learning; R9 về replay và bootstrap bằng mạng. R12 có ích khi agent chỉ thấy một phần trạng thái.
.next W1 mở đầu chặng World model, nơi mô hình là một mạng nơ-ron; O8 dùng mô hình khi chỉ có dữ liệu có sẵn.
[[/]]

## R15.1 | Mô hình, critic, planning: ai làm việc gì?

Thứ mà agent sắp tự học lấy, một phiên bản của $P$ và $r$ ở R6, gọi là **mô hình môi trường**. Nó trả lời câu "nếu làm $a$ ở $s$ thì chuyện gì xảy ra?" bằng cách đưa ra phân phối $\hat P(s'\mid s,a)$ và reward $\hat r(s,a)$, dấu mũ nhắc rằng đây là bản tự đoán. Critic trả lời câu khác: "từ đây thường được bao nhiêu điểm?". Biết điểm cao hay thấp chưa cho bạn biết bước kế tiếp sẽ tới đâu, nên critic không thay được mô hình. Một LLM teacher có logit cũng vậy: nó cho biết nên nói gì tiếp, không cho biết thế giới sẽ đáp lại ra sao.

**Planning** là dùng mô hình để tính trước hậu quả. **Learning** là dùng trải nghiệm thật để sửa những gì mình đang tin. **Model-based RL** là khi mô hình, có sẵn hay tự học, tham gia vào việc quyết định hoặc huấn luyện. Trong một thuật toán, cả ba có thể chạy xen kẽ.

Nếu biết luật chơi thật, ta đã có lập trình động ở R6. Khi chỉ có mẫu, ta học một mô hình rồi chạy đúng những thuật toán ấy trên nó. Lời giải lúc này có thể chính xác, nhưng là chính xác *cho thế giới của mô hình*. Nó cách thế giới thật bao xa còn tùy mô hình sai chỗ nào, và policy mới có đi vào những chỗ ấy không. Loss dự đoán thấp hay bộ lập kế hoạch đã hội tụ đều chưa trả lời câu đó.

[[3 anim]]
% scene=rollouterr id=anim-rl-model-based-1
.lens Mỗi bước tưởng tượng chỉ sai một chút. Đếm xem sau mấy bước thì đường tưởng tượng rời hẳn đường thật, rồi thử cách quay về thực tế thường xuyên.
[[/]]

[[4 conceptlab]]
% model=model_bias id=rl-model-based-lab-1
.lens Mô hình tưởng hành động B rất ngon. Kéo mức sai số mà ta *ước lượng* và xem khi nào planner chịu bỏ B. Rồi thử cho nó biết sai số *thật*.
[[/]]

## R15.2 | Dyna: một bước thật, nhiều bước trong đầu

Sau mỗi bước đi thật $(s,a,r,s')$, thuật toán kiểu Dyna làm ba việc. Nó cập nhật Q từ bước đi ấy như bình thường. Nó cập nhật mô hình. Rồi nó chọn vài cặp $(s,a)$ cũ, hỏi mô hình "chuyện gì sẽ xảy ra?", và cập nhật Q từ câu trả lời, như thể vừa đi thật. Việc thứ ba lặp bao nhiêu lần cũng được, chỉ tốn máy tính.

Nghe thì giống replay ở R9, và chúng khác nhau ở nguồn của câu trả lời. Replay phát lại một bước *đã xảy ra*. Mô hình có thể trả lời bằng một bước *chưa từng xảy ra*, do nó suy ra. Vì vậy hãy đánh dấu nguồn gốc của từng mẫu: mẫu tưởng tượng mang theo cả lỗi của mô hình.

Cũng đừng đếm nhầm. Đi 2 bước thật rồi nghĩ thêm 100 lần không cho bạn 102 quan sát về thế giới. Bạn vẫn chỉ có 2 quan sát, được dùng kỹ hơn. Khi báo cáo, tách riêng số tương tác thật, dữ liệu dùng để học mô hình, số bước tưởng tượng, số bước gradient và thời gian chạy.

Còn nên nghĩ lại về trạng thái nào? Chọn khéo thì vài lần là đủ, chọn bừa thì phần lớn công sức đổ vào chỗ không có gì để học. R15.7 quay lại chuyện này.

## R15.3 | Hai trạng thái, thấy cả lợi lẫn hại

Chuỗi ngắn nhất có thể: $s_0\to s_1$ được $0$, rồi $s_1\to$ kết thúc được $1$. Mỗi trạng thái chỉ có một hành động, $\gamma=0{,}9$, Q ban đầu bằng 0, learning rate $\alpha=1$.

Đi thật một ván. Ở $s_0$, mục tiêu là $0+0{,}9\times0=0$, chưa học được gì. Ở $s_1$, mục tiêu là $1$, nên $Q(s_1)=1$. Ván kết thúc, và $Q(s_0)$ vẫn bằng 0 dù ta vừa biết phía sau nó có điểm. Nếu chỉ học từ bước đi thật, phải đợi ván sau.

Bây giờ nghĩ lại một lần: hỏi mô hình về $s_0$, nó nói "sang $s_1$, được $0$". Cập nhật: $Q(s_0)=0{,}9\times1=0{,}9$. Đúng giá trị thật, không tốn thêm bước nào. Planning không tìm ra điểm thưởng mới. Nó mang tin tức đã có tới nơi cần tin ấy.

Giờ làm mô hình sai: nó tưởng bước cuối được $2$. Planning cho $Q(s_1)=2$ và $Q(s_0)=1{,}8$. Phương trình Bellman *của mô hình* khớp hoàn toàn, sai số bằng 0, mà giá trị thật ở $s_0$ chỉ là $0{,}9$. Nếu có hành động khác để chọn, agent sẽ lao về phía số $2$ không có thật ấy. Và bộ lập kế hoạch càng giỏi thì càng khéo tìm ra những chỗ mô hình đoán quá cao. Bạn đã gặp chuyện này hai lần: phép $\max$ ở R9 chọn trúng Q bị nhiễu đẩy lên, actor ở R11 leo lên đỉnh ảo của critic. [RM4](lesson:rm-overoptimization) sẽ gặp lại nó với reward model: càng tối ưu mạnh theo một thước đo có lỗi thì càng dễ rơi vào chỗ lỗi.

## R15.4 | Trung bình của hai tương lai có thể là một tương lai không có thật

Mô hình ở mục trước sai vì nhớ nhầm reward. Có một kiểu sai khó thấy hơn, đến từ chính cách ta huấn luyện nó. Học bằng bình phương sai số thì lời đoán tốt nhất là số trung bình, nên mô hình trả về trạng thái kế tiếp *trung bình*. Có khi điều đó tai hại. Giả sử một chiếc xe gặp cột điện giữa đường, một nửa số lần né sang trái ($-1$), một nửa né sang phải ($1$). Trung bình là $0$: đâm thẳng vào cột.

Tính cho rõ: với $V(s)=s^2$, giá trị trung bình thật là $\mathbb{E}[V(S')]=\tfrac12\cdot1+\tfrac12\cdot1=1$. Đưa trạng thái trung bình vào thì được $V(\mathbb{E}[S'])=V(0)=0$. Đây là ví dụ mở đầu bất đẳng thức Jensen ở M2.2, giờ có thêm cây cột điện. Hai con số chỉ bằng nhau trong những trường hợp đặc biệt, như khi $V$ là hàm tuyến tính. Vậy khi môi trường có ngẫu nhiên, mô hình nên trả về một phân phối, hoặc ít nhất là lấy mẫu được.

Khi agent chỉ thấy một phần, như ở R12, còn thêm một câu hỏi: mô hình dự đoán từ quan sát hiện tại thì có đủ thông tin không? Có những mô hình vẽ lại từng điểm ảnh rất đẹp mà bỏ sót một công tắc nhỏ, đúng thứ quyết định reward. Ngược lại, một mô hình ẩn vẽ ảnh không giống lắm vẫn có thể đủ để lập kế hoạch. Đừng chấm mô hình bằng mắt; hãy xem nó có giữ những gì ảnh hưởng tới quyết định không.

:::far Student cũng có thể đứng giữa hai quả đồi
[Bài 4](lesson:kl) có đúng cảnh này trong chưng cất: teacher là hai quả đồi, student chỉ được là một quả đồi và học bằng forward KL. Tâm tốt nhất của student nằm ngay giữa, chỗ teacher hiếm khi tới, như chiếc xe đâm vào cột. Bệnh chung là họ mô hình quá nghèo để diễn tả "hoặc bên này, hoặc bên kia". Cho mô hình trả về một hỗn hợp, hoặc cho nó sinh mẫu, thì ở cả hai bài chỗ giữa ấy không còn hấp dẫn nữa.
:::

## R15.5 | Mô hình sai $1\%$ thì value sai bao nhiêu?

Mô hình học được thì luôn sai một chút. Muốn biết "một chút" ấy đắt cỡ nào, ta tính được, nếu chấp nhận vài giả định mạnh. Xét một policy cố định, MDP hữu hạn, $0\le\gamma<1$, reward kỳ vọng thỏa $|r|\le R_{\max}$. Giả sử ở **mọi** cặp trạng thái–hành động cần xét, reward của mô hình lệch không quá $\varepsilon_r$, và phân phối chuyển lệch không quá $\varepsilon_P$ theo khoảng cách total variation:

$$\mathrm{TV}(P,\hat P)=\tfrac12\sum_{s'}|P(s')-\hat P(s')|$$

Trừ hai phương trình Bellman, thật và của mô hình, ta thấy sai số đến từ ba nơi.

1. Reward lệch: nhiều nhất $\varepsilon_r$.
2. Phân phối chuyển lệch, nhân với value. IT4.6 đã cho: một điểm số nằm trong $[-M,M]$ thì trung bình của nó lệch không quá $2M\cdot\mathrm{TV}$. Ở đây điểm số là $V^\pi$, và $|V^\pi|\le R_{\max}/(1-\gamma)$ vì đó là tổng $R_{\max}(1+\gamma+\gamma^2+\cdots)$. Nhân thêm $\gamma$ của bước sau, phần này nhiều nhất $2\gamma\varepsilon_PR_{\max}/(1-\gamma)$.
3. Sai số value ở bước sau dội về: nhiều nhất $\gamma\|V^\pi-\hat V^\pi\|_\infty$.

Chuyển phần thứ ba sang trái rồi chia cho $1-\gamma$:

$$\|V^\pi-\hat V^\pi\|_\infty\le\frac{\varepsilon_r}{1-\gamma}+\frac{2\gamma R_{\max}\varepsilon_P}{(1-\gamma)^2}$$

Thay số: $\gamma=0{,}9$, $R_{\max}=1$, $\varepsilon_r=\varepsilon_P=0{,}01$. Phần đầu là $0{,}1$, phần sau là $1{,}8$, tổng là $1{,}9$. Mô hình chỉ sai cỡ $1\%$ mà chặn trên đã là $1{,}9$, trong khi value lớn nhất có thể mới là $10$. Thủ phạm là $(1-\gamma)^2$ ở mẫu: sai số xảy ra ở mọi bước và cộng dồn theo cả đường dài.

:::slow Hai lần chia cho $1-\gamma$ từ đâu ra?
Với $\gamma=0{,}9$, chia cho $1-\gamma$ là nhân với $10$, cỡ như nhìn xa mười bước.

Lần thứ nhất: mô hình đưa bạn tới nhầm chỗ, và chỗ ấy có thể kém chỗ đúng rất nhiều, vì value lớn tới $10$. Nên chỉ một bước với $\varepsilon_P=0{,}01$ đã có thể tốn $2\times0{,}9\times0{,}01\times10=0{,}18$.

Lần thứ hai: bước nào cũng có thể tốn như vậy, mà ta nhìn xa mười bước. $0{,}18\times10=1{,}8$. Reward lệch thì chỉ bị nhân một lần, $0{,}01\times10=0{,}1$, vì nhận nhầm điểm ở một bước không đẩy bạn đi lạc.
:::

Đọc con số này cho đúng: đây là trường hợp xấu nhất, không phải sai số đo được của một mô hình nào. Và chữ "mọi" ở giả định là chữ nặng nhất. Loss dự đoán trung bình thấp không cho bạn $\varepsilon_P$, vì trung bình có thể che đi vài chỗ sai rất lớn. Ở những trạng thái không có dữ liệu, bạn còn không biết $\varepsilon_P$ là bao nhiêu.

## R15.6 | Ba cách dùng một mô hình không hoàn hảo

Nếu sai số cộng dồn theo độ dài, cách phòng thân tự nhiên là đừng tưởng tượng quá xa.

**MPC** (model-predictive control) làm giống người lái xe trong sương mù: lên kế hoạch vài bước, chỉ thực hiện *bước đầu*, nhìn lại, rồi lên kế hoạch mới. So với việc nhắm mắt làm hết cả kế hoạch, sai số ít có dịp tích lại hơn. Nhưng nhìn gần thì dễ bỏ lỡ phần thưởng ở xa, nên người ta gắn thêm một lời đoán value ở cuối kế hoạch, và lời đoán ấy lại là một giả định nữa. Và nếu mô hình sai ngay tại chỗ bạn đang đứng thì lên kế hoạch lại bao nhiêu lần cũng vẫn sai.

**Tưởng tượng ngắn để huấn luyện.** Dyna dùng bước tưởng tượng để học Q hoặc policy. MBPO, trong thiết lập của bài báo, bắt đầu từ những trạng thái *thật* đã gặp rồi tưởng tượng tiếp vài bước ngắn từ đó.

**Tìm kiếm.** Dùng mô hình ngay lúc quyết định để xét nhiều nhánh. Expert iteration còn đi thêm một bước: dạy lại cho policy những gì tìm kiếm đã tìm ra.

Ba cách đều "có mô hình", nhưng chúng tiết kiệm những thứ khác nhau và hỏng theo những kiểu khác nhau. Khi so sánh, ghi rõ độ sâu kế hoạch, số lần hỏi mô hình, số lần cập nhật policy và value dùng ở cuối.

## R15.7 | Nghĩ lại chỗ nào, và khi thế giới đổi thì sao?

R15.2 còn để lại câu hỏi nên nghĩ lại về trạng thái nào. Trong ví dụ ở R15.3, nghĩ lại về $s_0$ thì có ích, vì giá trị phía sau nó vừa thay đổi. Từ đó có một mẹo: ưu tiên những trạng thái có Bellman error lớn. Mẹo hay, nhưng nhớ rằng error lớn cũng có thể vì mô hình sai ở đó, và nghĩ thêm bao nhiêu lần cũng vô ích. Mức không chắc chắn của mô hình là một dấu hiệu khác, nó bảo bạn nên đi *xem thật*.

Rồi có ngày thế giới thay đổi. Một lối tắt bị xây tường chắn. Mô hình vẫn nhớ lối cũ, và agent cứ lên kế hoạch đi qua đó. Muốn biết, nó phải thỉnh thoảng quay lại kiểm tra ngoài đời, và việc đó tốn tương tác thật. Vậy câu "model-free tốn dữ liệu, model-based thì không" là tính thiếu một khoản.

Vì thế khi so hai phương pháp, hãy vẽ hai đồ thị. Một đồ thị theo số tương tác thật, cho biết ai dùng dữ liệu khéo hơn. Một đồ thị theo tổng tính toán, cho biết ai tốn ít máy hơn. Người thắng ở hai đồ thị có thể khác nhau. Kèm theo đó, ghi phiên bản mô hình, dữ liệu thật phủ những đâu, cách chọn trạng thái để nghĩ lại, độ dài tưởng tượng, tỉ lệ mẫu thật và mẫu tưởng tượng, rồi đánh giá trên môi trường độc lập với mô hình. Giữ lại cả những lần thất bại, vì mô hình dự đoán chính xác hơn chưa chắc đã cho policy tốt hơn.

## R15.8 | Trong cây tìm kiếm, ai được quyền chọn?

Trong ba cách dùng mô hình ở R15.6, tìm kiếm là cách dễ viết sai nhất, nên ta nhìn kỹ nó. Cây tìm kiếm có hai loại nút. Ở **nút quyết định**, agent chọn hành động, nên ta lấy $\max$. Ở **nút may rủi**, môi trường tung xúc xắc, nên ta lấy trung bình theo xác suất.

Lẫn hai loại này là lỗi rất dễ mắc. Lấy $\max$ ở nút may rủi nghĩa là cho agent chọn luôn mặt xúc xắc: nó sẽ thấy tờ vé số nào cũng trúng. Ngược lại, lấy trung bình các hành động ở nút quyết định thì bạn đang chấm một người chơi bốc thăm, chứ không tìm nước đi tốt nhất. Đọc thấy chữ "search value" ở đâu, hãy hỏi phép toán ở từng loại nút là gì.

Khi cây phải dừng, ta đặt một giá trị ở lá. Giá trị ấy cũng gắn với một policy: $V^\pi$ nói "từ đây chơi tiếp theo $\pi$ thì được bao nhiêu", không tự nhiên thành $V^*$. Nếu cách chơi về sau khác với $\pi$, đó là một phép xấp xỉ và nên ghi ra. Cho cây sâu hơn hoặc mô phỏng nhiều hơn giúp bớt nhiễu lấy mẫu. Nó không bảo đảm con số tiến gần tới giá trị thật, vì nếu mô hình sai thì ta đang tiến rất đều về một đáp án sai.

## R15.9 | Mang gì theo từ bài này?

Bạn có thể đọc hầu hết các hệ model-based bằng ba câu hỏi. Phép toán nào đang được dùng, trung bình hay $\max$? Câu trả lời ở [R6](lesson:rl-dp). Hàm xấp xỉ và bootstrap có làm nó mất ổn định không? Xem lại [R9](lesson:rl-dqn). Con số báo cáo đến từ dữ liệu của ai và đánh giá ra sao? Đó là chuyện của [R14](lesson:rl-evaluation).

Chặng World model sẽ đi vào những mô hình học bằng mạng nơ-ron và lập kế hoạch trong không gian ẩn. Còn nếu bạn định cho student học theo một bộ lập kế hoạch, hãy kiểm tra trước rằng hai bên dùng cùng định nghĩa trạng thái, cùng tập hành động và cùng cách giao tiếp với môi trường. KD4 và KD5 bàn chuyện tương tự khi teacher là một mô hình ngôn ngữ: chấm đúng chỗ student đang đứng, và student có đủ thông tin để làm theo không.

[[21 code]]
.title Lab R15 · Một lần nghĩ lại, và một mô hình sai
.prompt Viết ra giấy $Q(s_0)$ và $Q(s_1)$ sau hai bước thật, sau một lần planning, và khi mô hình tưởng reward cuối là $2$. Sau khi đối chiếu, đổi $\gamma$ thành $0{,}99$ và đoán xem chặn trên $1{,}9$ sẽ tăng cỡ nào.
.explain Mã in $(0;\,1)$, rồi $(0{,}9;\,1)$, rồi $(1{,}8;\,2)$ cho mô hình sai, cặp $1$ và $0$ cho ví dụ $V(s)=s^2$, và chặn trên $1{,}9$. Hai mức sai số $0{,}01$ là số ta tự cho vào công thức, không phải đo từ mô hình nào. Với $\gamma=0{,}99$ chặn trên vọt lên $199$, gấp hơn một trăm lần, trong khi value lớn nhất chỉ tăng mười lần.
[[/]]

[[22 summary]]
.items
- Lập kế hoạch chính xác trên một mô hình học được chỉ là chính xác cho mô hình ấy. Policy có tốt ngoài đời không thì phải thử ngoài đời.
- Dyna dùng bước tưởng tượng để đưa tin tức đã có đi khắp bảng Q. Mẫu tưởng tượng không phải là quan sát mới về thế giới.
- Chặn trên của sai số value đòi mô hình đúng gần đều ở *mọi* chỗ cần xét. Loss trung bình thấp hay một điểm bất định thấp không bảo đảm điều đó.
[[/]]

[[23 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[24 quiz]]
.qs
Q: Bạn có một critic Q rất tốt. Nó có cho biết xác suất chuyển trạng thái $P$ không?
*A) Không, nó đoán tổng điểm về sau, không đoán trạng thái kế tiếp
B) Có, vì Q được tính từ $P$
C) Có, nếu critic là mạng nơ-ron
D) Có, nếu critic học từ replay
E: Nhiều môi trường khác nhau có thể cho cùng một Q. Biết điểm số thì chưa dựng lại được chuyện gì sẽ xảy ra.

Q: Sau hai bước thật, $Q(s_1)=1$ và $Q(s_0)=0$, với $\gamma=0{,}9$, $\alpha=1$. Nghĩ lại một lần về bước $s_0\to s_1$ (reward $0$) thì $Q(s_0)$ bằng bao nhiêu?
A) $0$
*B) $0{,}9$
C) $1$
D) $1{,}8$
E: Mục tiêu là $0+0{,}9\times Q(s_1)=0{,}9$, và $\alpha=1$ nên ta nhận luôn con số đó. Không cần thêm bước đi thật nào.

Q: Mô hình tưởng reward cuối là $2$ nên cho $Q(s_0)=1{,}8$, và phương trình Bellman của mô hình khớp hoàn toàn. Reward thật là $1$. Kết luận nào đúng?
A) Giá trị thật của $s_0$ là $1{,}8$
B) Mô hình đã được kiểm chứng, vì sai số bằng 0
*C) Giá trị thật của $s_0$ là $0{,}9$; lời giải đúng, nhưng cho một mô hình sai
D) Không còn reward nào để học
E: Sai số bằng 0 chỉ cho biết ta đã giải xong bài toán được giao. Bài toán ấy có giống thế giới thật không là câu hỏi khác.

Q: $S'$ bằng $-1$ hoặc $1$ với xác suất bằng nhau, $V(s)=s^2$. $\mathbb{E}[V(S')]$ và $V(\mathbb{E}[S'])$ lần lượt bằng bao nhiêu?
A) $0$ và $0$
B) $1$ và $1$
C) $0$ và $1$
*D) $1$ và $0$
E: Hai tương lai đều có giá trị $1$, nhưng trung bình của chúng là trạng thái $0$, có giá trị $0$. Mô hình chỉ trả về trung bình sẽ làm mất chênh lệch này.

Q: $\gamma=0{,}9$, $R_{\max}=1$, $\varepsilon_r=0{,}01$, $\varepsilon_P=0{,}01$. Chặn trên của sai số value là bao nhiêu?
*A) $1{,}9$
B) $0{,}01$
C) $0{,}9$
D) $0$
E: $\dfrac{0{,}01}{0{,}1}+\dfrac{2\times0{,}9\times0{,}01}{0{,}1^2}=0{,}1+1{,}8$. Đây là trường hợp xấu nhất dưới giả định sai số đều ở mọi nơi, không phải sai số đo được.

Q: Sau khi lên kế hoạch từ quan sát hiện tại, MPC thường làm gì?
A) Thực hiện trọn kế hoạch rồi mới nhìn lại
*B) Thực hiện hành động đầu tiên, quan sát, rồi lên kế hoạch lại
C) Bỏ mô hình và chọn ngẫu nhiên
D) Chờ mô hình hết sai số rồi mới hành động
E: Nhìn lại sau mỗi bước giúp sai số ít tích lại. Nếu mô hình sai ngay tại chỗ đang đứng thì lên kế hoạch lại vẫn sai.
[[/]]
