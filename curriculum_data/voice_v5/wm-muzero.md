@lesson wm-muzero | W3 | MuZero: lập kế hoạch với mô hình value-equivalent
@sig meaning.p.h3.cards2.key.anim.conceptlab.h3.p.mathdeep.viz.h3.ul.h3.p.h3.code.h3.p.h3.ol.p.h3.p.h3.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
MuZero: tính trước nhiều nước mà không cần biết luật
@short
MuZero
@lede
AlphaZero tính trước được nhiều nước vì nó thuộc luật cờ. Nếu không ai đưa luật cho bạn thì tính trước bằng gì? MuZero tự học một "luật chơi" trong đầu, chỉ giữ lại những gì cần để chọn nước đi, rồi tìm kiếm trên đó.
@studio
- Giải thích cho một người biết chơi cờ: ba hàm $h$, $g$, $f$ của MuZero làm gì? Vì sao nó vẫn cần biết nước nào hợp lệ ở thế cờ hiện tại, dù bên trong cây tìm kiếm nó tự đoán mọi thứ?
- Tự làm lại phép backup với reward $1$ và $2$, giá trị ở lá $3$, $\gamma=0{,}9$. Tính $Q=4{,}41$, rồi đổi số lượt thăm $[1,3]$ thành xác suất ở hai mức nhiệt độ.
- Bạn muốn biết điểm tăng nhờ tìm kiếm hay nhờ mạng policy vốn đã giỏi. Thiết kế thí nghiệm cho câu hỏi đó, ghi rõ ngân sách và nhãn lấy từ đâu. Sau đó bịa ra một hàm value khiến hai mô hình đang tương đương trở nên khác nhau.
@body

[[0 meaning]]
.why W2 dùng mô hình để luyện sẵn phản xạ. MuZero dùng mô hình để suy nghĩ ngay trước mỗi nước đi. Mô hình của nó không cố vẽ lại thế giới, nó chỉ học reward, value và policy. Bài này theo dõi ba câu hỏi: nó học tín hiệu nào, việc tìm kiếm tạo ra nhãn huấn luyện ra sao, và khi mô hình sai thì tìm kiếm giúp hay hại.
.learn
- Nói được vai trò của ba hàm $h$, $g$, $f$, và tách thời gian thật khỏi độ sâu của cây tưởng tượng.
- Tự tính một lần backup có chiết khấu, cập nhật số lượt thăm và đổi lượt thăm thành policy.
- Hiểu "value-equivalent" là tương đương với những gì, và mất tương đương khi nào.
- Phân biệt gợi ý của mạng, kết quả tìm kiếm và nước đi thật; biết nhãn cũ được tính lại bằng gì.
.pre W1 về mô hình latent và kế hoạch có giá trị cuối đoạn; R2 về value và policy; R5 về UCB; R15.8 về ai được chọn ở mỗi loại nút; O8 về mô hình bị khai thác chỗ sai.
.next W4 bỏ cả value lẫn tìm kiếm, chỉ đoán hành động; CS1 về cách tách nguyên nhân bằng thí nghiệm bốn ô; AG13 dùng tìm kiếm có hàm giá trị để chứng minh định lý; A5 về trạng thái công cụ của agent.
[[/]]

Người ta hay tóm tắt MuZero là "chơi giỏi mà không biết luật". Câu này đúng ở một nghĩa hẹp: khi tính trước, nó không gọi tới bộ mô phỏng chính xác nào. Nó vẫn chơi thật để lấy dữ liệu, vẫn nhìn thấy bàn cờ, vẫn nhận kết quả, và với các trò cờ trong bài báo, nó còn được cho biết nước nào hợp lệ ở thế cờ đang đứng.

## W3.1 | Ba hàm đủ để suy nghĩ trong đầu

Hãy nghĩ xem bạn cần gì để tính trước vài nước. Bạn phải hiểu thế cờ trước mặt, phải hình dung được đi nước này thì thành thế nào, và phải biết thế ấy đáng mừng hay đáng lo. MuZero học đúng ba việc đó bằng ba mạng:

[[3 cards2]]
.cards
- $h$: nhìn vào và hiểu :: $s_0=h(o)$. Nén các quan sát đã có thành một trạng thái latent, làm gốc cho cây tìm kiếm.
- $g$: nếu đi nước này thì sao? :: $s_{k+1},r_k=g(s_k,a_k)$. Từ latent và một hành động giả định, đoán latent kế tiếp và reward. Mọi thứ diễn ra trong đầu.
- $f$: thế này là tốt hay xấu? :: $p_k,v_k=f(s_k)$. Từ latent, đưa ra gợi ý nước đi $p$ và giá trị $v$ của thế hiện tại.
[[/]]

:::key Trạng thái latent không cần giống bàn cờ
Dreamer ở W2 dùng việc tái tạo quan sát để ép latent giữ thông tin. MuZero thì không: không có loss nào bắt $s_k$ phải vẽ lại được bàn cờ hay khớp với trạng thái thật. Mạng được tự do giữ bất cứ thứ gì giúp nó đoán đúng reward, value và policy. Cái giá là nó cũng có thể bỏ đi những thông tin mà hôm nay chưa cần, còn nhiệm vụ ngày mai lại cần.
:::

[[5 anim]]
% scene=mcts id=anim-wm-muzero-1
.lens Xem số lượt thăm dồn dần về đâu. Hoạt cảnh dùng ba nước đi có sẵn xác suất thắng; MuZero làm việc tương tự trên những trạng thái nó tự tưởng tượng.
[[/]]

[[6 conceptlab]]
% model=model_bias id=wm-muzero-lab-1
.lens Trước khi dựng cả cây, thử với hai hành động và một mô hình lạc quan nhầm về B. Câu hỏi để mang theo: nếu điểm số sai ngay từ đầu, tìm kiếm thêm có sửa được không?
[[/]]

## W3.2 | Thử nhánh nào tiếp theo? Luật pUCT

Mỗi thế cờ có thể có hàng chục nước đi, mỗi nước lại mở ra hàng chục nước nữa. Không thể thử hết, nên phải chọn lọc. Monte Carlo Tree Search (MCTS) lặp đi lặp lại một động tác nhỏ: đi từ gốc xuống một nhánh, thêm một nút mới, hỏi mạng xem nút ấy đáng giá bao nhiêu, rồi mang câu trả lời ngược lên.

Câu hỏi quan trọng là lần tới nên đi xuống nhánh nào. Nhánh đang có điểm cao thì đáng đi tiếp, nhưng nhánh mới thử một lần cũng đáng được thêm cơ hội. Đây vẫn là bài toán chọn máy của UCB ở R5.2: trung bình đã thấy, cộng khoản thưởng cho máy ít được thử. Luật **pUCT** giữ hai phần ấy và thêm một thứ mà người chơi máy đánh bạc không có, là gợi ý của mạng policy về nhánh nào đáng xem:

[[9 mathdeep]]
.name Luật chọn nhánh pUCT
.read
- Q(s,a) :: Điểm trung bình của nhánh qua những lần đã thử. Số hạng này kéo ta về nhánh đang tốt.
- P(s,a) :: Gợi ý ban đầu của mạng $f$, có từ trước khi tìm kiếm.
- \dfrac{\sqrt{\sum_b N(s,b)}}{1+N(s,a)} :: Phần thưởng cho nhánh ít được ghé. $N(s,a)$ nhỏ thì phần này lớn.
- c_{\text{puct}} :: Núm chỉnh: lớn thì tò mò hơn, nhỏ thì trung thành với nhánh đang tốt.
.whole Chọn nhánh có tổng "điểm hiện có" và "đáng để thử" lớn nhất. Bản MuZero đầy đủ còn cho hệ số $c$ thay đổi theo số lượt thăm và chuẩn hóa $Q$; ở đây ta giữ $c$ cố định cho dễ nhìn.
.intuition Mỗi lần ghé một nhánh, mẫu số của nhánh ấy tăng nên nó bớt hấp dẫn. Tử số thì tăng theo tổng số lượt, nên nhánh bị bỏ quên lâu sẽ dần đáng chú ý trở lại. Vì vậy phần thưởng này lên xuống theo thời gian, không chỉ giảm.
.origin MuZero kế thừa cách làm của AlphaZero: để mạng policy thu hẹp số nhánh đáng xét, và dùng mạng value chấm thế cờ thay vì chơi thử tới cuối ván.
[[/]]

:::slow Chọn một lần bằng tay
Hai nhánh có $Q=(0{,}4;\ 0{,}5)$, gợi ý $P=(0{,}5;\ 0{,}5)$, số lượt đã thăm $N=(1;\ 3)$, và $c=1$. Tổng số lượt là $4$, căn của nó là $2$. Phần thưởng của nhánh một là $0{,}5\times2/(1+1)=0{,}5$; của nhánh hai là $0{,}5\times2/(1+3)=0{,}25$. Cộng với $Q$: $0{,}9$ so với $0{,}75$. Lượt tới đi xuống nhánh một, dù điểm hiện có của nó thấp hơn, vì nó mới được hỏi một lần.
:::

[[10 viz]]
[[/]]

## W3.3 | Bốn thế hệ, mỗi thế hệ được cho ít hơn

Ba hàm và một luật chọn nhánh không xuất hiện cùng lúc. Nhìn lại dòng họ này, bạn sẽ thấy từng thứ được cho sẵn lần lượt bị lấy đi:

- AlphaGo học từ ván đấu của con người rồi tự chơi, và tìm kiếm trên bộ mô phỏng biết luật.
- AlphaZero bỏ dữ liệu con người, chỉ tự chơi, vẫn dùng luật cờ có sẵn khi tìm kiếm.
- MuZero bỏ luật khỏi cây tìm kiếm và thay bằng mô hình tự học. Quan sát, kết quả thật và nước hợp lệ ở gốc thì vẫn được cung cấp.
- EfficientZero tập trung vào việc học từ ít dữ liệu hơn, bằng cách thêm các kỹ thuật về biểu diễn và mục tiêu học. Khi đọc kết quả Atari của nó, hãy nhìn cả số khung hình đã dùng lẫn lượng tính toán.

## W3.4 | Vẽ một tấm bản đồ chỉ có những gì cần để đi

Bản đồ tàu điện ngầm vẽ sai khoảng cách, sai cả hình dáng thành phố, mà vẫn dẫn bạn tới đúng ga. Mô hình của MuZero cũng theo tinh thần ấy: chỉ cần đúng ở những gì ảnh hưởng tới reward và value. Bạn đã thấy vì sao điều này hợp lý ở O8.8, nơi mô hình sai rất nặng ở một tọa độ vô ích lại cho đúng giá trị, còn mô hình có MSE đẹp thì không.

Ý tưởng này có một tên chính thức là value equivalence, và nó luôn đi kèm câu hỏi "tương đương để làm gì". Bản đồ tàu điện sẽ vô dụng nếu bạn định đi bộ. Mục W3.14 dựng một ví dụ bằng số cho đúng chuyện này.

## W3.5 | Khi gợi ý ban đầu sai, tìm kiếm có sửa được không?

pUCT nghe theo gợi ý $P$ của mạng. Mạng mới học thì gợi ý hay sai, nên ta muốn biết cần bao nhiêu lượt thử để tự thoát ra. Cho nó một gợi ý sai và đếm thử:

[[16 code]]
.title Ba nước đi, một gợi ý sai và luật pUCT
.prompt Ba nước đi có giá trị thật $[0{,}40;\ 0{,}55;\ 0{,}50]$, nhưng gợi ý ban đầu lại là $[0{,}10;\ 0{,}30;\ 0{,}60]$, nghiêng về nước thứ ba. Mỗi lượt thử trả về giá trị thật cộng nhiễu Gauss có độ lệch chuẩn $0{,}1$. Viết luật chọn pUCT với $c=1{,}25$, chạy $10$, $100$ và $1000$ lượt, rồi in tỉ lệ lượt thăm. Trước khi chạy, đoán xem cần cỡ bao nhiêu lượt để nước thứ hai vượt lên.
.explain Với seed trong mã, sau $10$ lượt tỉ lệ là $(0;\ 0{,}4;\ 0{,}6)$, sau $100$ lượt là $(0{,}07;\ 0{,}35;\ 0{,}58)$, vẫn nghe theo gợi ý. Tới $1000$ lượt thì thành $(0{,}024;\ 0{,}622;\ 0{,}354)$ và nước thứ hai dẫn đầu.

Tìm kiếm sửa được gợi ý ở đây vì mỗi lượt thử đều cho thông tin về giá trị *thật*. MuZero không có đặc quyền ấy: nó hỏi mô hình tự học, và nếu mô hình lệch thì hỏi nghìn lần vẫn lệch. Ví dụ này cũng chỉ có một tầng, chưa có $h$, $g$, $f$ hay cây nhiều tầng.
[[/]]

## W3.6 | Suy nghĩ chậm để dạy phản xạ nhanh

Sau khi tìm kiếm, ta có một phân phối lượt thăm thường tốt hơn gợi ý ban đầu. Ta dùng luôn nó làm nhãn để dạy lại mạng policy. Lần sau mạng gợi ý tốt hơn, tìm kiếm bắt đầu từ chỗ tốt hơn, và cứ thế lặp lại. Khuôn mẫu này gọi là expert iteration.

Nhãn tốt tới đâu thì vẫn do mô hình, bộ chấm và ngân sách tìm kiếm quyết định, nên cần một bài đánh giá độc lập để biết vòng lặp có thật sự đi lên không.

:::far Teacher là chính mình, chỉ khác là được nghĩ lâu hơn
Expert iteration rất gần với chưng cất: tìm kiếm là teacher, mạng policy là student. Nó còn giống OPD ở [bài 3](lesson:opd) một điểm nữa: các thế cờ được chấm do chính student hiện tại chơi ra, nên lời chỉ dẫn rơi đúng chỗ nó hay đứng. Điểm khác là không có mô hình lớn hơn nào cả, teacher chỉ là student cộng thêm thời gian suy nghĩ. Với LLM, ta cũng có thể tìm nhiều lời giải rồi huấn luyện theo lời giải tốt; SI2 xét khi nào vòng ấy hỏng.
:::

## W3.7 | Một lượt mô phỏng, chậm từng bước

Ví dụ ba nước đi chỉ có một tầng. Trong một cây thật, mỗi lượt mô phỏng gồm bốn việc:

1. **Chọn.** Bắt đầu từ gốc, đi xuống theo luật pUCT cho tới khi gặp một nhánh chưa mở.
2. **Mở rộng.** Dùng $g$ để tạo trạng thái latent mới và reward dự đoán, dùng $f$ để có gợi ý nước đi cho nút mới.
3. **Đánh giá.** Lấy luôn giá trị $v$ do $f$ đưa ra. MCTS cổ điển phải chơi thử tới hết ván ở bước này; ở đây thì không.
4. **Mang kết quả ngược lên.** Đi từ lá về gốc, cộng reward và nhân chiết khấu ở mỗi tầng, rồi cập nhật số lượt thăm và điểm trung bình của từng cạnh đã qua.

Lúc huấn luyện, người ta còn trộn một vector xác suất ngẫu nhiên (nhiễu Dirichlet) vào gợi ý ở gốc để những nước bị mạng coi thường cũng có cơ hội. Số lượt có hạn nên vẫn không chắc nước nào cũng được thử. Khi so kết quả giữa hai bản cài đặt, hãy xem lúc đánh giá có bật nhiễu không, nhiệt độ chọn nước đi là bao nhiêu, và $Q$ được tính theo góc nhìn của người chơi nào.

## W3.8 | Reanalyse: chấm lại bài cũ bằng con mắt mới

Dữ liệu trong bộ nhớ được gán nhãn bởi MuZero của tuần trước, lúc nó còn chơi kém. Bỏ đi thì phí. Reanalyse lấy lại những thế cờ ấy, cho mạng *hiện tại* tìm kiếm lại, rồi thay nhãn cũ bằng nhãn mới. Bạn tận dụng được dữ liệu nhiều lần hơn mà không phải chơi thêm. Nhưng những nước chưa từng đi thì vẫn chưa từng đi: nhãn mới là ý kiến mới, còn dữ kiện thì vẫn cũ. Trong giới hạn của dữ liệu cũ, ta trở lại đúng hoàn cảnh offline của O1. EfficientZero đi xa hơn với loss tự giám sát giữ cho latent nhất quán và vài kỹ thuật khác.

## W3.9 | Gumbel MuZero: chỉ được suy nghĩ vài lượt thì nghĩ sao cho đáng?

Trong ví dụ ở W3.5, một trăm lượt vẫn chưa đủ để sửa gợi ý sai. Nếu ngân sách chỉ có vài lượt, tìm kiếm kiểu cũ có khi còn chẳng ghé hết các nước đáng thử. Gumbel MuZero (Danihelka và cộng sự, ICLR 2022) chọn các ứng viên bằng cách lấy mẫu không lặp lại, rồi phân chia số lượt ít ỏi cho chúng theo một quy trình có tính toán. Bài báo chỉ ra khi nào policy sau tìm kiếm tốt hơn policy trước đó. Kết quả ấy tính theo các giá trị đang được dùng trong cây; nếu mô hình đánh giá sai thì điểm ngoài đời vẫn có thể không tăng.

## W3.10 | Biết luật ở gốc, tự đoán trong cây

Câu "không biết luật" ở đầu bài cần được nói cho chính xác. AlphaZero mở rộng cây bằng luật cờ thật: đi quân này thì bàn cờ thành thế kia, chắc chắn. MuZero mở rộng bằng $g$, tức bằng phỏng đoán. Riêng ở nút gốc, tức thế cờ đang có thật trước mặt, bài báo vẫn dùng môi trường để loại các nước không hợp lệ. Xuống sâu trong cây thì không ai nhắc nữa, mô hình phải tự học rằng nước vô lý chẳng đi tới đâu. Các trò Atari và trò cờ hai người còn khác nhau về reward, chiết khấu và cách tính lượt.

Để tránh nhầm, hãy tách hai loại thời gian. Chỉ số $t$ đếm bước ngoài đời. Chỉ số $k$ trong $s^k$ đếm độ sâu của suy nghĩ: "nếu đi thế này, rồi thế này nữa". $s^k$ là một vector do mạng tạo ra, không có gì bảo đảm nó tương ứng với một thế cờ có thật. Ở những nhánh ít gặp trong dữ liệu, $g$ có thể trả lời rất trơn tru mà sai, và loss huấn luyện thấp sẽ không cho bạn thấy điều đó.

## W3.11 | Ba bài kiểm tra ở mỗi bước

MuZero học ba hàm ấy bằng cách nào khi không ai cho nó xem trạng thái latent đúng? Nó lấy một vị trí $t$ trong dữ liệu, tính $s^0$ bằng $h$, rồi cho $g$ đi theo đúng những hành động *đã thật sự xảy ra* trong $K$ bước. Ở mỗi bước nó làm ba bài kiểm tra: reward đoán có khớp reward đã nhận, gợi ý nước đi có khớp kết quả tìm kiếm $\pi$, và giá trị có khớp return mục tiêu $z$ không. Mỗi bài kiểm tra là một loss $\ell$; dấu mũ chỉ lời đoán của mạng. Cộng lại qua mọi bước:

$$\mathcal{L}_t=\sum_{k=0}^{K}\Big[\ell_r(\hat r^{\,k},r_{\text{target}})+\ell_v(\hat v^{\,k},z_{\text{target}})+\ell_p(\hat p^{\,k},\pi_{\text{target}})\Big]$$

thường kèm thêm phần điều chuẩn trọng số. Latent không có nhãn riêng; nó được định hình vì phải giúp cả ba bài kiểm tra ở mọi bước.

Để ý nguồn của từng nhãn. Reward là sự thật quan sát được. $\pi$ là sản phẩm của một lần tìm kiếm, nên nó tốt ngang với mô hình và ngân sách lúc đó, chưa phải nước đi tối ưu. $z$ thường có phần bootstrap từ một phiên bản mạng nào đó.

Muốn tái lập kết quả, bạn cần biết thêm vài quy ước: ở gốc chưa có reward thì điền gì, ván kết thúc giữa đoạn $K$ bước thì đệm ra sao, loss được chia trung bình thế nào, giá trị được đoán như một số hay một phân phối. Đổi số lượt tìm kiếm hay nhiệt độ lúc đánh giá cũng là đổi luôn người chơi đang được đo.

## W3.12 | Tính tay một lần mang kết quả ngược lên

Cây tìm kiếm trông phức tạp, nhưng bước backup chỉ là cộng và nhân. Lấy bài toán một người chơi, $\gamma=0{,}9$. Một lượt mô phỏng đi qua hai cạnh có reward dự đoán $1$ và $2$, rồi dừng ở lá có giá trị $3$. Tính từ dưới lên: cạnh thứ hai được $2+0{,}9\times3=4{,}7$. Cạnh ở gốc được $1+0{,}9\times4{,}7=5{,}23$. Đây là return cộng từ cuối lên, y như $\lambda$-return ở W2.14 khi $\lambda=1$.

Mỗi cạnh tăng số lượt $N$ thêm $1$, cộng return của *chính nó* vào tổng $W$, và điểm trung bình là $Q=W/N$. Giả sử cạnh ở gốc trước đó có $N=2$, $W=8$, tức $Q=4$. Sau lượt này $N=3$, $W=8+5{,}23=13{,}23$, $Q=13{,}23/3=4{,}41$. Lỗi hay gặp là mang nguyên con số $3$ ở lá cộng cho mọi tầng, bỏ quên reward và chiết khấu dọc đường.

Với cờ hai người, điều tốt cho bạn là điều xấu cho đối thủ. Giá trị thường được ghi theo góc nhìn của người sắp đi, nên khi đi ngược lên phải đổi dấu đúng chỗ đổi lượt. Đừng chép dấu trừ ấy sang một trò chơi một người.

Còn trong môi trường có may rủi, một hành động có thể dẫn tới nhiều kết quả. Ở R15.8, chỗ ấy là một nút may rủi, nơi ta lấy trung bình. Một cây latent tất định không có loại nút đó: nó chỉ đi theo một nhánh cho mỗi hành động. Muốn tính đủ các khả năng thì cần phương pháp mô hình hóa yếu tố ngẫu nhiên.

## W3.13 | Ba con số dễ lẫn: gợi ý, điểm, và số lượt thăm

Tại mỗi nhánh có ba con số đi cùng nhau. $P(s,a)$ là ý kiến của mạng *trước* khi suy nghĩ. $Q$ là điểm trung bình thu được *trong khi* suy nghĩ. $N$ là số lần đã suy nghĩ về nhánh đó. Luật pUCT dùng cả ba để chọn nhánh cho lượt tiếp theo.

Có một góc khuất ở lượt đầu tiên: tổng số lượt bằng $0$, tử số trong căn cũng bằng $0$, nên phần thưởng của mọi nhánh đều bằng $0$. Gợi ý $P$ khi ấy không có tiếng nói nào, và nước được thử đầu tiên là do cách khởi tạo và quy tắc phá hòa trong mã. Đoạn mã ở W3.5 cộng thêm $1$ vào trong căn, nhờ vậy gợi ý có tác dụng ngay từ lượt đầu.

Nghĩ xong thì đi nước nào? MuZero dựa vào số lượt thăm. Nhiệt độ $\tau$ quyết định độ dứt khoát: xác suất tỉ lệ với $N^{1/\tau}$. Với lượt thăm $[1,3]$ và $\tau=1$, ta được $[0{,}25;\ 0{,}75]$. Với $\tau=0{,}5$ thì số mũ là $2$, trọng số thành $[1^2,3^2]=[1,9]$, và xác suất là $[0{,}1;\ 0{,}9]$. Cho $\tau$ tiến về $0$ thì gần như luôn chọn nước được thăm nhiều nhất. Nó giống temperature lúc LLM sinh chữ (SD3): coi $\log N$ là logit thì $N^{1/\tau}$ chính là softmax của logit chia cho $\tau$.

Nhãn để dạy mạng policy cũng lấy từ số lượt thăm, nên hãy ghi rõ nhiệt độ dùng khi tạo nhãn và khi đi nước thật, hai con số ấy có thể khác nhau.

## W3.14 | Tương đương với ai, và tương đương trong việc gì?

Ở W3.4 ta nói bản đồ tàu điện chỉ đúng khi đi tàu. Giờ làm lại bằng số. Có hai trạng thái kế tiếp $x$ và $y$. Mô hình thứ nhất đưa ta tới $x$, mô hình thứ hai đưa tới $y$. Nếu hàm value hiện tại là $V_0(x)=V_0(y)=0$, hai mô hình cho cùng một kết quả Bellman, và ta nói chúng tương đương *đối với* $V_0$. Bây giờ policy thay đổi, value thành $V_1(x)=0$ và $V_1(y)=10$. Hai mô hình lập tức cách nhau $10$ điểm.

Vì vậy định nghĩa của value equivalence luôn kèm một tập policy và một tập hàm value: hai mô hình tương đương khi cho cùng cập nhật Bellman trên các tập ấy. Tập càng rộng, yêu cầu càng chặt.

MuZero lấy cảm hứng từ ý tưởng này, nhưng huấn luyện bằng các loss gần đúng trên dữ liệu đã thấy, nên không có chứng nhận tương đương nào kèm theo. Rủi ro cụ thể là thế này: hai tình huống đang đáng giá như nhau dưới policy hôm nay bị nén vào cùng một latent, rồi khi policy khá lên và cần phân biệt chúng thì thông tin đã mất. Vì thế khi đem latent của MuZero sang nhiệm vụ khác, bạn phải đo lại. Nó có thể dùng được, cũng có thể không.

## W3.15 | Suy nghĩ lâu hơn trên một điều sai

Ở W3.5, thử nhiều lượt giúp sửa gợi ý sai, vì mỗi lượt đều chạm vào giá trị thật. Bây giờ bỏ chỗ dựa ấy đi. Giả sử nước A thật ra đáng $1$, nước B đáng $0$, nhưng mô hình tin B đáng $2$. Tìm kiếm càng lâu, lượt thăm càng dồn về B, và nước đi cuối cùng càng tự tin. Suy nghĩ chỉ sửa được lỗi của gợi ý ban đầu; lỗi nằm ngay trong mô hình thì chỉ có trải nghiệm thật mới sửa.

Khi điểm tăng, bạn sẽ muốn biết phần nào nhờ tìm kiếm. Hãy so ba người chơi dùng cùng mạng: đi ngay theo policy, tìm kiếm trên mô hình đã học, và nếu có thể, tìm kiếm trên bộ mô phỏng chính xác. Khoảng cách giữa hai người đầu cho biết tìm kiếm giúp bao nhiêu; khoảng cách giữa hai người sau cho biết mô hình học còn thiếu bao nhiêu. Giữ cố định số lần chơi thật, số lần gọi mô hình, các seed và cách chọn checkpoint. Thứ hạng của ba người chơi có thể thay đổi theo trò chơi.

## W3.16 | Ghi lại nhãn này do ai chấm, chấm khi nào

Khi dùng Reanalyse, một thế cờ có thể mang nhãn của năm phiên bản khác nhau. Vì vậy mỗi nhãn nên kèm lý lịch: checkpoint nào chấm, bao nhiêu lượt tìm kiếm, có nhiễu ở gốc không, bootstrap từ đâu. Mới hơn chưa chắc tốt hơn, nhất là khi mạng vừa trải qua một đoạn huấn luyện xấu. Và đừng chấm lại nhãn trên tập đánh giá rồi chọn checkpoint theo những nhãn ấy, vì như vậy bạn đã dùng đề thi để ôn tập.

Đem ý tưởng tìm kiếm sang LLM agent, có một khác biệt cần nhớ. Trong cây văn bản, mô hình có thể viết "đã mở cửa" và nhánh ấy trông rất hứa hẹn. Cánh cửa thật thì vẫn đóng. Đoạn văn bản và trạng thái của công cụ là hai lớp riêng, chỉ phản hồi từ công cụ hoặc bộ kiểm tra mới nối được chúng. Chưng cất kết quả tìm kiếm vẫn hữu ích, miễn là bạn biết nhãn nào do mô hình tự nghĩ ra và nhãn nào đã được thế giới xác nhận.

[[47 code]]
.title W3 · Backup, lượt thăm và value equivalence
.prompt Tính tay: return của hai cạnh khi reward là $[1,2]$, lá bằng $3$, $\gamma=0{,}9$; giá trị $N$, $W$, $Q$ mới của cạnh ở gốc khi trước đó $N=2$, $W=8$; xác suất từ lượt thăm $[1,3]$ ở nhiệt độ $1$ và $0{,}5$.
.explain Mã cho $(5{,}23;\ 4{,}7)$, rồi $3$, $13{,}23$ và $4{,}41$, rồi $(0{,}25;\ 0{,}75)$ và $(0{,}1;\ 0{,}9)$. Hai dòng cuối là ví dụ $x$, $y$: với $V_0$ hai mô hình cho cùng $0$, với $V_1$ chúng cho $0$ và $10$. Đây là bài một người chơi nên không có chỗ nào phải đổi dấu.
[[/]]

[[48 summary]]
.items
- Trong cây tìm kiếm, MuZero dùng mô hình tự học thay cho luật chính xác. Nó vẫn cần dữ liệu chơi thật, và với trò cờ vẫn được biết nước hợp lệ ở gốc.
- $h$, $g$, $f$ được huấn luyện để đoán reward, value và policy. Không vẽ lại ảnh là một lựa chọn; nó không bảo đảm latent đủ dùng cho mọi nhiệm vụ.
- Backup phải cộng reward, nhân chiết khấu và dùng đúng góc nhìn người chơi. Gợi ý của mạng, số lượt thăm và nước đi thật là ba thứ khác nhau.
- Tìm kiếm sửa được gợi ý sai khi các đánh giá đáng tin, và làm mô hình sai thêm tự tin khi chúng không đáng tin. Nhãn tính lại phải ghi rõ do phiên bản nào chấm.
- Ví dụ ba nước đi trong bài dùng giá trị thật cộng nhiễu, để minh họa cách phân bổ lượt thử. Nó không phải một MuZero thu nhỏ.
[[/]]

[[49 reflist]]
[[/]]

[[50 quiz]]
.qs
Q: Reanalyse cho ta thêm điều gì, và không cho điều gì?
A) Thay hẳn việc chơi thật, nhãn không tốn gì
*B) Cho nhãn mới trên dữ liệu cũ, không cho kết quả thật của những nước chưa từng đi
C) Biến mọi nước chưa đi thành nước đã quan sát
D) Bảo đảm nhãn mới là tối ưu
E: Mạng mới tìm kiếm lại trên thế cờ cũ nên ý kiến có thể khá hơn. Ngoài đời thì không có gì mới xảy ra, nên dữ kiện vẫn như trước.

Q: Khi nói hai mô hình là value-equivalent, ta phải nói rõ điều gì?
*A) Chúng cho cùng cập nhật Bellman trên tập policy và hàm value nào
B) Vector latent của chúng có cùng số chiều không
C) Ảnh tái tạo có giống nhau từng điểm không
D) Giá trị hiện tại của một trạng thái là bao nhiêu
E: Với $V_0(x)=V_0(y)=0$, đi tới $x$ hay $y$ đều như nhau. Đổi sang $V_1(y)=10$ là hai mô hình khác hẳn, nên phải biết đang xét những hàm nào.

Q: Đoạn mã pUCT với ba nước đi có phải là một MuZero thu nhỏ không?
A) Phải, và $1000$ lượt chứng nhận cây đã tối ưu
B) Phải, vì bài toán bandit nào cũng là world model
C) Không, vì pUCT không dùng được cho cây
*D) Không, mỗi lượt thử nhận giá trị thật cộng nhiễu, không có mô hình tự học hay cây nhiều tầng
E: Nhờ được hỏi giá trị thật nên thử nhiều thì sửa được gợi ý sai. MuZero phải hỏi mô hình của chính nó, và mô hình ấy có thể lệch.

Q: Nói MuZero "không biết luật" thì ở gốc cây nó có được biết nước nào hợp lệ không?
A) Không, và nó cũng không nhận reward
B) Không cần, vì ở gốc nước nào cũng hợp lệ
*C) Có, với trò cờ trong bài báo; luật chính xác chỉ vắng mặt bên trong cây
D) Không, nó còn không được nhìn quan sát
E: Ở gốc là thế cờ có thật nên môi trường cho biết nước hợp lệ. Từ đó đi xuống, mọi bước chuyển đều do hàm $g$ đoán.

Q: Ba hàm $h$, $g$, $f$ lần lượt làm gì?
A) Mô phỏng trạng thái thật, trả reward chính xác, cho policy hoàn hảo
*B) Nén quan sát thành gốc, đoán latent kế tiếp và reward, đoán policy và value
C) Giải mã ảnh, phân biệt thật giả, tách token
D) Chọn hành động, tối ưu tham số, lưu dữ liệu
E: $h$ chạy một lần để tạo gốc. $g$ chạy mỗi khi cây đi thêm một bước, và $f$ chấm điểm nút mới cùng gợi ý nước đi.

Q: Phần thưởng khám phá của một nhánh trong pUCT phụ thuộc vào những gì?
*A) Gợi ý của mạng, hệ số $c$, tổng số lượt và số lượt của chính nhánh đó
B) Chỉ điểm trung bình $Q$
C) Chỉ reward vừa nhận
D) Số tham số của mô hình
E: Gợi ý $P$ nhân với $c$ và với tỉ số giữa căn của tổng lượt và $1+N(s,a)$. Khi tổng lượt bằng $0$ phần này bằng $0$, nên lượt đầu phải có quy tắc riêng.

Q: Một người chơi, reward dọc đường là $[1,2]$, lá có giá trị $3$, $\gamma=0{,}9$. Return ở gốc bằng bao nhiêu?
A) $6$
B) $3$
C) $4{,}7$
*D) $5{,}23$
E: Đi từ dưới lên: $2+0{,}9\times3=4{,}7$, rồi $1+0{,}9\times4{,}7=5{,}23$. Con số $4{,}7$ là return của cạnh thứ hai, còn $6$ là khi quên chiết khấu.

Q: Cạnh ở gốc đang có $N=2$, $W=8$ và nhận thêm return $5{,}23$. Bộ $N$, $W$, $Q$ mới là gì?
A) $2$; $13{,}23$; $6{,}615$
B) $5{,}23$; $8$; $1$
*C) $3$; $13{,}23$; $4{,}41$
D) $3$; $5{,}23$; $1{,}743$
E: Thêm một lượt nên $N=3$, tổng $W=8+5{,}23=13{,}23$, trung bình $13{,}23/3=4{,}41$. Chia cho $2$ là quên đếm lượt vừa rồi.

Q: Lượt thăm là $[1,3]$, nhiệt độ $0{,}5$. Xác suất chọn hai nước là gì?
A) $[1;\ 0]$
*B) $[0{,}1;\ 0{,}9]$
C) $[0{,}25;\ 0{,}75]$
D) $[0{,}5;\ 0{,}5]$
E: Số mũ là $1/0{,}5=2$, trọng số thành $[1,9]$, chia cho $10$. Kết quả $[0{,}25;\ 0{,}75]$ ứng với nhiệt độ $1$.

Q: Mô hình tự học chấm quá cao một nước thật ra rất kém. Tăng số lượt tìm kiếm thì sao?
*A) Không chắc tốt hơn; lượt thăm có thể càng dồn vào nước sai ấy
B) Sai số của mô hình sẽ tự hết dù không có thêm dữ liệu thật
C) Cây sẽ trở thành môi trường chính xác
D) Mọi nước sẽ được thử số lần bằng nhau
E: Tìm kiếm chỉ hỏi lại chính mô hình đó, nên lỗi được lặp lại chứ không bị phát hiện. Cần trải nghiệm thật để sửa mô hình.

[[/]]
