@lesson g7-masked | D2 | Discrete & Masked Diffusion cho văn bản
@sig meaning.p.h3.p.mathdeep.anim.conceptlab.h3.p.viz.code.key.h3.mathdeep.h3.gpulab.h3.ul.summary.reflist.h3.p.p.p.quiz
@title
Masked diffusion: khuếch tán trên văn bản
@short
Masked diffusion
@lede
Với ảnh, "nhiễu" là những hạt lấm tấm. Với chữ, nhiễu là gì? Masked diffusion trả lời thật gọn: nhiễu là che chữ đi. Và sinh văn bản là mở dần một trang đang bị che kín.
@studio
- Giải thích cho một bạn mới vào nhóm vì sao loss của masked diffusion chỉ là cross-entropy trên token bị che, và trọng số $1/t$ để làm gì. Dùng một chuỗi 8 ký tự làm ví dụ.
- Bắt đầu từ quy tắc che token, tự dựng lại bộ lấy mẫu: mỗi bước đoán gì, mở những vị trí nào, và vì sao các token mở cùng bước có thể mâu thuẫn với nhau?
- Bạn có một ngân sách tính toán cố định để so mô hình tự hồi quy ở F8 với masked diffusion. Thiết kế phép so công bằng, viết ra một dự đoán bằng số, và nói kết quả nào sẽ khiến bạn đổi ý.
@body

[[0 meaning]]
.why D1 để lại một câu hỏi: token không cộng nhiễu Gaussian được, vậy khuếch tán trên văn bản nghĩa là gì? Bài này đi từ câu trả lời "che bằng [MASK]" tới một mô hình chạy được trên GPU. Dọc đường, bạn sẽ thấy mục tiêu huấn luyện của nó chính là trò điền chỗ trống của BERT, có thêm trọng số.
.learn
- Hiểu vì sao loss của masked diffusion là cross-entropy trên token bị che, với trọng số $1/t$.
- Tự huấn luyện một masked diffusion LM ký tự trên GPU và sinh văn bản bằng cách mở mặt nạ.
- So các chiến lược mở mặt nạ, và hiểu đánh đổi giữa số bước với chất lượng.
- Đặt được masked diffusion vào đúng chỗ giữa BERT và mô hình tự hồi quy.
.pre D1 (vì sao chữ không cộng nhiễu được), N5 (GPT từ đầu, để so), F2 (cross-entropy), B2 (token).
.next D3 (mô hình hàng tỉ tham số và chi phí thật), D4 (khi tự do chọn thứ tự thành cái bẫy), D6 (lịch mở và cách che lại để sửa).
[[/]]

Có hai hướng đưa diffusion sang văn bản. Hướng thứ nhất giữ nguyên nhiễu Gaussian nhưng đổi chỗ thêm nhiễu: **Diffusion-LM** (Li và cộng sự, 2022) khuếch tán trong không gian embedding liên tục, rồi làm tròn về token gần nhất. Cách này mạnh khi cần sinh có điều khiển, nhưng bước làm tròn luôn gây thêm sai số. Hướng thứ hai chấp nhận rằng văn bản rời rạc và định nghĩa lại chính khái niệm nhiễu. Hướng này đang thắng thế, và cả bài hôm nay nói về nó.

## D2.1 | Nhiễu của chữ là gì?

Muốn làm hỏng dần một câu, bạn có thể đổi chữ hoặc giấu chữ. **D3PM** (Austin và cộng sự, 2021) gom cả hai vào một khung chung: mỗi bước, một token có xác suất nào đó bị đổi sang trạng thái khác, theo một ma trận chuyển cho trước. Kiểu *uniform* đổi token thành một token ngẫu nhiên khác. Kiểu *absorbing* đổi token thành [MASK], và một khi đã thành [MASK] thì ở lì đó luôn, nên gọi là trạng thái hấp thụ.

Kiểu thứ hai đưa ta tới một chỗ rất quen. Chuỗi bị nhiễu gồm những token sạch xen lẫn [MASK], và mô hình phải điền lại các chỗ bị che dựa trên ngữ cảnh ở cả hai phía. Đó chính là masked language modeling, cách luyện BERT mà bạn đã gặp ở [TF1](lesson:tf-architectures). Quá trình che cũng gọn: muốn biết câu trông ra sao ở mức nhiễu $t$, ta che một lần là xong, khỏi đi từng bước.

[[4 mathdeep]]
% công thức (giữ nguyên): q(x_t^{\ell}\mid x_0^{\ell})=\mathrm{Cat}\big(x_t^{\ell};\;\alpha_t\,x_0^{\ell}+(1-\alpha_t)\,\mathbf{m}\big)
.name Quá trình che của masked diffusion
.read
- x_0^{\ell} :: Token gốc ở vị trí $\ell$, viết dạng one-hot.
- \mathbf{m} :: Vector one-hot của token [MASK], tức trạng thái hấp thụ.
- \alpha_t :: Xác suất giữ được token gốc. Phần còn lại, $1-\alpha_t$, là xác suất bị che.
.whole Ở mức nhiễu $t$, mỗi vị trí tung một đồng xu riêng: với xác suất $\alpha_t$ thì giữ token gốc, với xác suất $1-\alpha_t$ thì thay bằng [MASK].
.intuition Ở $t=0$ chưa che gì, ở $t$ lớn thì gần như che hết. Đi ngược lại nghĩa là lần lượt mở các [MASK], mỗi lần đoán token đúng từ ngữ cảnh hai phía.
.origin MDLM (Sahoo và cộng sự, 2024) rút gọn quá trình thêm nhiễu thành việc che từng token độc lập. Nhờ vậy huấn luyện đơn giản hẳn, và đây là nền của nhiều diffusion LLM hiện đại.
[[/]]

[[5 anim]]
% scene=reveal id=anim-g7-masked-1
.lens Đổi lịch lộ rồi tìm hai ô không khớp nhau. Chúng được mở cùng lúc hay lần lượt?
[[/]]

[[6 conceptlab]]
% model=diffusion id=g7-masked-lab-1
.lens Tua từng bước để đếm số vị trí đã lộ. Lab chỉ minh họa lịch mở mặt nạ, chưa có mô hình nào thật sự đoán chữ.
[[/]]

## D2.2 | Sinh văn bản là mở mặt nạ nhiều lần

Muốn viết ra một câu mới, ta đi ngược quá trình che: bắt đầu từ một chuỗi toàn [MASK] và đi $K$ bước. Ở mỗi bước, mô hình nhìn những gì đã lộ, đoán cho mọi chỗ còn che, rồi mở một số vị trí cùng lúc. So với mô hình tự hồi quy có hai điểm khác: token lộ ra theo thứ tự bất kỳ, và mô hình nhìn được cả bên trái lẫn bên phải của chỗ cần điền.

[[9 viz]]
% id=unmask
[[/]]

[[10 code]]
.title Tỉ lệ che và lịch mở mặt nạ
.prompt Che một chuỗi 2.000 vị trí với vài mức $\alpha_t$ rồi đếm: tỉ lệ bị che có gần $1-\alpha_t$ không? Sau đó dựng một lịch $K$ bước, mỗi bước lộ khoảng $L/K$ token, và đoán trước con số sau bước đầu tiên.
.explain Tỉ lệ che đếm được bám sát $1-\alpha_t$: chẳng hạn với $\alpha_t=0{,}3$, kỳ vọng là $0{,}70$ và lần chạy này đếm được $0{,}684$. Với $K=8$, mỗi bước lộ thêm 250 token cho tới khi đủ 2.000. Vì $K$ nhỏ hơn $L$ rất nhiều, nhiều token được sinh song song trong một bước. Bài D3 bàn xem điều đó có thật sự nhanh hơn không.
[[/]]

:::key Giống BERT ở đâu, khác ở đâu?
Cả hai cùng điền [MASK] từ ngữ cảnh hai phía. Khác ở chỗ BERT thường chỉ tập điền vài chỗ trống, còn masked diffusion tập ở mọi mức che và có hẳn một lịch mở mặt nạ lặp lại nhiều lần. Nhờ vậy nó viết được một đoạn mới từ một trang che kín.
:::

:::far Vẫn là một bước ngược của DDPM
Ở [DF2](lesson:df-ddpm), mạng đoán $x_0$ rồi công thức Bayes cho biết nên lùi bao xa. Với mặt nạ, phép Bayes ấy chỉ là đếm. Giả sử đang che $50\%$ và muốn lùi về mức che $25\%$. Cứ $50$ chỗ đang che thì $25$ chỗ ở mức kia vẫn còn che, nên mỗi chỗ được mở với xác suất $1/2$. Mô hình đoán hết mọi chỗ, còn lịch quyết định mở bao nhiêu.
:::

## D2.3 | Loss: trò điền chỗ trống có trọng số

Bộ lấy mẫu gặp mọi mức che, từ trang kín tới lúc gần xong, nên mô hình cũng phải được luyện ở mọi mức. Ta chọn ngẫu nhiên một tỉ lệ che $t$ (so với ký hiệu ở D2.1 thì $\alpha_t=1-t$), che chuỗi theo tỉ lệ ấy, rồi phạt mô hình ở những chỗ nó đoán sai. Chỉ có một chi tiết cần giải thích là hệ số $1/t$ đứng phía trước.

[[13 mathdeep]]
% công thức (giữ nguyên): \mathcal{L}=\mathbb{E}_{t\sim\mathcal{U}(0,1)}\,\mathbb{E}_{x_t}\left[\dfrac{1}{t}\sum_{i:\,x_t^i=[\text{MASK}]}-\log p_\theta\big(x_0^i\mid x_t\big)\right]
.name NELBO: cận trên của negative log-likelihood, với lịch che tuyến tính
.read
- t :: Tỉ lệ che, rút ngẫu nhiên. Mỗi token bị thay bằng [MASK] với xác suất $t$.
- \sum_{i:\,x_t^i=[\text{MASK}]} :: Chỉ cộng loss ở những vị trí bị che, giống hệt masked language modeling của BERT.
- 1/t :: Trọng số cân bằng. Khi $t$ nhỏ, chỉ có ít token bị che, nên mỗi token được tính nặng hơn.
.whole Che ngẫu nhiên, đoán lại, lấy cross-entropy ở các chỗ bị che rồi chia cho tỉ lệ che. Kết quả là một cận trên của negative log-likelihood. Nhờ vậy ta có thể đặt nó cạnh perplexity của mô hình tự hồi quy, miễn là nhớ rằng một bên là cận, một bên là giá trị chính xác.
.intuition BERT gốc luyện với khoảng 15% token bị làm hỏng, và không kèm sẵn một quy trình sinh từ trang che kín. (Người ta vẫn thiết kế được bộ lấy mẫu lặp cho nó, nên nói BERT không thể sinh văn bản là quá lời.) Masked diffusion luyện ở mọi tỉ lệ từ gần 0 tới 100%, nên học được cả việc khó nhất là đoán khi chưa thấy gì.
.origin Dạng đơn giản này do Sahoo và cộng sự (MDLM, 2024) cùng Shi và cộng sự (2024) đưa ra. Nó nối tiếp D3PM (Austin và cộng sự, 2021) với trạng thái hấp thụ [MASK].
[[/]]

:::slow Vì sao lại chia cho $t$?
Lấy chuỗi $100$ token. Ở $t=0{,}1$ có khoảng $10$ chỗ bị che, ở $t=0{,}5$ có khoảng $50$. Nếu chỉ cộng cross-entropy, mức thứ hai góp gấp năm lần mức thứ nhất chỉ vì có nhiều chỗ để cộng. Chia cho $t$: $10/0{,}1=100$ và $50/0{,}5=100$. Mức che nào giờ cũng nặng như cả chuỗi. Con số nhận được vì vậy có cùng cỡ với log-loss của $100$ token, nên mới đặt cạnh mô hình tự hồi quy được.
:::

## D2.4 | Tự huấn luyện một masked diffusion LM

Công thức chỉ có một dòng, và mã huấn luyện cũng ngắn không kém. Trong lab này, bạn dạy một Transformer nhỏ điền chữ trên văn bản Shakespeare, rồi xem nó viết khi được mở mặt nạ trong 8, 32 và 128 bước.

[[15 gpulab]]
.goal Huấn luyện một Transformer hai chiều (khoảng 10 triệu tham số) đoán lại token gốc ở các vị trí bị che, với tỉ lệ che thay đổi ngẫu nhiên. Sau đó sinh văn bản bằng cách mở mặt nạ dần với 8, 32 và 128 bước.
.expect Hãy theo dõi hai thứ: loss có giảm đều không, và văn bản sinh với 8, 32, 128 bước (cùng một seed) khác nhau ra sao. Bài chưa kèm số đo từ một lần chạy thật, nên không có mức loss mẫu để bạn so. Mã chỉ in loss trên dữ liệu huấn luyện. Muốn biết mô hình có học thuộc lòng không, hãy tự tách một phần văn bản ra làm tập validation. Cũng nhớ rằng loss này là ước lượng ngẫu nhiên của một cận trên, có cắt $t$ ở gần 0, nên đừng đem so thẳng với NLL của GPT ở N5 rồi kết luận kiến trúc nào hơn.
.map
- D2.1 · Trạng thái hấp thụ :: `MASK = V` là một token thêm vào từ điển. Bảng embedding có `V + 1` hàng nhưng đầu ra chỉ có `V` lớp, nên mô hình không bao giờ đoán ra [MASK].
- D2.3 · Mục tiêu :: `mdlm_loss` rút một tỉ lệ che `t` cho mỗi chuỗi, che token, tính cross-entropy ở các chỗ bị che rồi nhân với $1/t$, đúng như công thức ở D2.3.
- D3 · Hai chiều :: Khác với GPT ở bài N5, attention ở đây dùng `is_causal=False`, nên mỗi vị trí nhìn được cả trái lẫn phải. Nhờ vậy ta sinh được theo thứ tự bất kỳ, và cũng vì vậy ta mất KV cache kiểu tự hồi quy (D3).
- D2.5 · Mở mặt nạ :: `sample` bắt đầu từ chuỗi toàn [MASK]. Mỗi bước, nó đoán mọi vị trí, lấy mẫu token, rồi chỉ mở những chỗ mô hình **tự tin nhất**. Số chỗ cần mở được chia đều cho các bước còn lại.
[[/]]

## D2.5 | Mở chỗ nào trước, và mở trong bao nhiêu bước?

Mô hình đã đoán cho mọi chỗ trống, nhưng mỗi bước ta chỉ mở một ít. Chọn chỗ nào, và mở nhanh hay chậm, là hai quyết định của bộ lấy mẫu chứ không nằm trong mô hình:

- **Mở ngẫu nhiên.** Đúng với lý thuyết, nhưng dễ mở nhằm những chỗ mô hình còn đang phân vân.
- **Mở theo độ tự tin**, như trong lab và LLaDA. Chỗ có xác suất cao nhất được mở trước, chỗ khó để lại sau, khi đã có thêm ngữ cảnh. Cách này thường cho chất lượng tốt hơn. Nó cũng là gốc của "cái bẫy linh hoạt" ở D4, vì mô hình có thể né mãi những token khó.
- **Số bước.** Mở nhiều token một lúc thì nhanh, nhưng các token mở cùng bước được lấy mẫu độc lập, không token nào biết token kia đã chọn gì. Chúng dễ mâu thuẫn, ví dụ hai vị trí cùng chọn một từ. Ít bước thì nhanh nhưng kém mạch lạc. [D6](lesson:d-masked-sampling) đo cái giá này bằng thông tin tương hỗ.

[[18 summary]]
.items
- Loss của masked diffusion là cross-entropy trên token bị che với trọng số $1/t$. Nó là một cận trên của NLL, rất gần với cách luyện BERT nhưng quét mọi tỉ lệ che.
- Mô hình dùng attention hai chiều và không bao giờ đoán ra [MASK]. Sinh văn bản là mở dần một chuỗi toàn [MASK].
- Mở theo độ tự tin thường tốt hơn mở ngẫu nhiên. Ít bước thì nhanh, nhưng các token mở cùng lúc có thể mâu thuẫn.
- Ở quy mô nhỏ, loss của masked diffusion thường cao hơn mô hình tự hồi quy cùng cỡ. Khi đọc con số ấy, nhớ rằng đó là cận trên chứ chưa phải NLL chính xác.
[[/]]

[[19 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## D2.6 | Ba chỗ dễ sai khi tự viết mã

Loss và bộ lấy mẫu là hai thiết kế riêng, và mỗi bên có cái bẫy của nó.

Bắt đầu với loss. Lấy chuỗi 8 ký tự và $t=0{,}25$, số vị trí bị che kỳ vọng là $8\times0{,}25=2$. Giả sử đúng hai chỗ bị che và cross-entropy ở mỗi chỗ là $1{,}5$ nat. Tổng có trọng số là $(2\times1{,}5)/0{,}25=12$, chia cho 8 ký tự được $1{,}5$ nat mỗi ký tự. Lỗi hay gặp là lấy trung bình trên số chỗ bị che rồi vẫn nhân thêm $1/t$. Làm vậy bạn đã cân bằng hai lần, và trọng số giữa các mức nhiễu không còn như công thức nữa.

Tiếp theo là vùng $t$ gần $0$. Có lúc cả chuỗi không có chỗ nào bị che. Khi ấy tổng loss bằng $0$, và đó là giá trị hợp lệ, chỉ cần xử lý batch cho nhất quán. Người ta cũng hay cắt $t$ ở một mức nhỏ $\varepsilon$ cho ổn định. Làm được, nhưng phải ghi rõ, vì bỏ đi khoảng gần $0$ có thể khiến con số không còn đúng nghĩa là cận trên. Khi báo perplexity, hãy lấy $\exp$ của cận trên đo trên dữ liệu giữ riêng, ghi rõ đơn vị token, và đừng so mô hình mức ký tự với mô hình mức subword.

Cuối cùng là bộ lấy mẫu. Trong lab, token đã mở thì khóa luôn, nên mô hình không tự sửa được nó ở các bước sau. Attention hai chiều cho phép nhìn, chưa cho phép sửa; muốn sửa thì phải che lại. Với $L=128$ và $K=8$, mỗi bước mở khoảng 16 vị trí, và cả 16 chỗ đều đoán từ cùng một ngữ cảnh cũ. Đừng bật causal mask cho mạng này theo thói quen từ GPT, vì nó được luyện để dùng cả hai phía.

Còn khi so tốc độ với mô hình tự hồi quy, hãy nhớ mỗi bước khử nhiễu phải tính lại cả chuỗi, nên đừng lấy $128/8$ làm mức tăng tốc thật.

[[24 quiz]]
.qs
Q: Vì sao loss của masked diffusion có trọng số $1/t$?
A) Để bước huấn luyện chạy nhanh hơn
*B) Để cân lại những mức che ít token, đúng theo cận NELBO
C) Vì BERT gốc cũng dùng trọng số này
D) Vì $t$ luôn bằng 1 nên trọng số không ảnh hưởng gì
E: Với lịch che tuyến tính, đây chính là trọng số trong NELBO. Ít token bị che thì mỗi token được tính nặng hơn, và loss trở thành một cận trên của negative log-likelihood.

Q: Vì sao mở nhiều token trong cùng một bước có thể làm văn bản mâu thuẫn?
A) Vì GPU không xử lý được nhiều vị trí cùng lúc
*B) Vì chúng được lấy mẫu độc lập, không biết nhau đã chọn gì
C) Vì token [MASK] bị mất trong lúc sinh
D) Vì attention chỉ nhìn được một phía
E: Mở thành nhiều bước hơn thì token sau được chọn khi đã thấy token trước.

Q: "Trạng thái hấp thụ" (absorbing state) trong D3PM là gì?
A) Token biến thành một token ngẫu nhiên khác
*B) Token biến thành [MASK] rồi ở lì trạng thái đó
C) Token bị xóa hẳn khỏi chuỗi
D) Token được nhân đôi
E: Chuỗi bị nhiễu khi ấy gồm token sạch xen [MASK], nên đi ngược lại chính là điền chỗ trống như BERT. Phương án ‹A› là kiểu uniform.

Q: Quá trình ngược của masked diffusion làm gì?
A) Che thêm token sau mỗi bước
*B) Mở dần các [MASK], theo thứ tự bất kỳ
C) Sắp xếp lại thứ tự các token
D) Dịch câu sang ngôn ngữ khác rồi dịch lại
E: Nó bắt đầu từ chuỗi toàn [MASK] và qua $K$ bước điền dần nhiều vị trí song song, mỗi lần dựa vào ngữ cảnh hai phía.

Q: Masked diffusion khác masked language modeling của BERT ở điểm nào quan trọng nhất?
A) Nó không dùng token [MASK]
*B) Nó luyện ở mọi mức che và có lịch mở mặt nạ để sinh cả chuỗi
C) Nó không dùng Transformer
D) Nó chỉ áp dụng cho ảnh
E: BERT luyện với một tỉ lệ che nhỏ và cố định. Masked diffusion luyện cả ở mức che kín, nên viết được từ một chuỗi toàn [MASK].
[[/]]
