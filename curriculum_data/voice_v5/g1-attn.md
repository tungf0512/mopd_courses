@lesson g1-attn | F6 | Scaled Dot-Product Attention
@sig meaning.p.mathdeep.viz.key.code.h3.p.anim.conceptlab.h3.p.h3.p.ol.p.h3.mathdeep.code.h3.ul.h3.p.h3.p.warn.reflist.h3.p.p.h3.p.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Attention: mỗi token hỏi, cả câu trả lời
@short
Attention từ gốc
@lede
Đọc tới chữ "nó" trong một câu, bạn tự nhiên liếc lại phía trước xem "nó" là ai. Attention là cách cho mô hình làm việc ấy bằng vài phép nhân ma trận. Bài này tính tay trọn một lượt, rồi trả lời hai câu hỏi hay gặp: vì sao phải chia cho căn của số chiều, và mask thật ra thay đổi điều gì.
@studio
- Lấy hai value là $2$ và $10$. Vì sao đầu ra của một head luôn nằm giữa chúng, và khi nào điều đó không còn đúng? Nếu mọi key đều bị che thì đầu ra là gì?
- Tự tính lại ví dụ ba token trên giấy. Sau đó giải thích bằng công thức vì sao một hàng bị che hết cho ra $0/0$, và phải thêm quy ước nào thì phép tính mới có nghĩa.
- Viết một trang mô tả attention đủ để người khác cài lại được: shape, trục softmax, mask, dropout, và một phép thử đổi token tương lai để chắc rằng quá khứ không bị ảnh hưởng. Đánh dấu những chỗ bạn chưa kiểm tra.
@body

[[0 meaning]]
.why Attention là phép tính nằm giữa mọi LLM, và cũng là chỗ sinh ra phần lớn chi phí: tăng theo bình phương độ dài ngữ cảnh, cần KV cache khi sinh chữ, cần FlashAttention khi huấn luyện. Hiểu nó làm gì và vì sao công thức có đúng hình dạng ấy, kể cả hệ số $1/\sqrt{d_k}$ trông rất nhỏ nhặt, bạn sẽ đọc được mọi biến thể về sau.
.learn
- Kể được attention ra đời để gỡ khó khăn nào của mô hình dịch máy đời trước.
- Tính tay trọn một lượt attention với ba token.
- Chứng minh vì sao chia cho $\sqrt{d_k}$, và thấy chuyện gì xảy ra nếu không chia.
- Phân biệt self-attention với cross-attention, hiểu KV cache và vai trò của thông tin vị trí.
- Nói được khi nào đầu ra nằm giữa các value, và phải làm gì khi không còn key nào để nhìn.
.pre B1 (tích vô hướng, ma trận), F2 (softmax, entropy), F5 (gradient).
.next F7 (multi-head, RoPE, GQA), P3 (FlashAttention, SDPA), S2 (KV cache, PagedAttention), N5 (tự viết GPT), D2 và D3 (attention hai chiều trong diffusion LLM).
[[/]]

Mỗi token tạo ra ba vector. **Query** $q$ nói nó đang tìm gì, **key** $k$ nói nó có gì để người khác tìm thấy, còn **value** $v$ là nội dung nó sẽ đưa ra khi được chọn. Muốn biết token $i$ nên nghe token $j$ tới đâu, ta tính tích vô hướng $q_i\cdot k_j$: hai vector càng cùng hướng, điểm càng cao. Softmax đổi các điểm thành trọng số cộng lại bằng $1$, rồi ta trộn các $v$ theo trọng số ấy.

[[2 mathdeep]]
% công thức (giữ nguyên): \operatorname{Attn}(Q,K,V)=\operatorname{softmax}\!\Big(\dfrac{QK^{\top}}{\sqrt{d_k}}\Big)V
.name Công thức attention
.read
- QK^{\top} :: Bảng điểm: hàng là query, cột là key, mỗi ô cho biết hai bên hợp nhau tới đâu.
- 1/\sqrt{d_k} :: Kéo điểm số về cỡ vừa phải khi vector có nhiều chiều. Lý do nằm ở F6.4.
- \operatorname{softmax}(\cdot) :: Biến mỗi hàng thành các trọng số không âm có tổng bằng $1$, chỉ tính trên những key được phép nhìn.
- (\cdots)V :: Trộn các value theo trọng số, ra đầu ra của từng token.
.whole Với mỗi query: chấm điểm mọi key, che những key không được nhìn, đổi điểm thành trọng số, rồi lấy trung bình có trọng số của các value.
.intuition Nếu các thành phần của $q$ và $k$ độc lập, trung bình $0$, phương sai $1$, thì tích vô hướng có phương sai $d_k$, và chia cho $\sqrt{d_k}$ đưa phương sai về $1$. Sau khi huấn luyện, $q$ và $k$ không còn giữ đúng giả định này nữa. Hệ số ấy cho một điểm xuất phát tốt, và nó không ngăn được mọi trường hợp softmax quá nhọn.
.origin Vaswani và cộng sự (2017) thêm $1/\sqrt{d_k}$ để softmax không bị bão hòa khi $d_k$ lớn.
[[/]]

[[3 viz]]
% id=attn
[[/]]

:::key Mask nhân quả và chi phí bình phương
Khi sinh văn bản, token ở vị trí $i$ chỉ được nhìn các vị trí $j\le i$, vì nó đang phải đoán token $i+1$. Điểm của các vị trí tương lai bị che **trước** softmax. Về chi phí, mỗi query phải so với mọi key, nên câu dài gấp đôi thì số cặp gấp bốn. Các bản cài đặt nhanh tránh được việc lưu cả bảng điểm, nhưng vẫn phải tính từng cặp. TF1 và TF2 bàn tiếp về cách ghép nhãn và về lượt backward.
:::

[[5 code]]
.title Tự viết attention có mask nhân quả
.prompt Viết hàm attention có mask nhân quả rồi kiểm tra hai điều: mỗi hàng trọng số cộng lại bằng $1$, và mọi ô phía trên đường chéo, tức là phần tương lai, đều bằng $0$. Thử chuyển mask ra *sau* softmax xem điều nào hỏng trước.
.explain Mỗi hàng là một phân phối nên có tổng bằng $1$. Mask đặt điểm tương lai thành $-10^9$, softmax biến chúng thành $0$ và chia lại toàn bộ trọng số cho những token còn được nhìn. Mọi lớp Transformer đều lặp lại khối tính toán này.
[[/]]

## F6.1 | Trước attention: nhét cả câu vào một vector

Trước 2014, máy dịch bằng mạng nơ-ron gồm hai nửa: một RNN đọc hết câu nguồn rồi nén nó vào **một vector duy nhất**, một RNN khác nhìn vector ấy mà viết ra câu dịch. Hãy hình dung bạn phải đọc một đoạn văn dài, gấp sách lại, rồi dịch từ trí nhớ. Câu ngắn thì được, câu dài thì rơi rụng. Bahdanau, Cho và Bengio (2014) cho mô hình *mở sách ra*: ở mỗi bước dịch, nó được nhìn lại mọi vị trí của câu nguồn và tự quyết định nên chú ý chỗ nào. Cơ chế ấy được gọi là attention.

Tới 2017, Vaswani và cộng sự đi thêm một bước trong bài "Attention Is All You Need": bỏ hẳn RNN, dựng cả mô hình bằng attention và MLP. Kiến trúc ấy tên là Transformer.

[[8 anim]]
% scene=attn id=anim-g1-attn-1
.lens Một query đi qua bốn việc: chấm điểm, che, chia lại, trộn.
[[/]]

[[9 conceptlab]]
% model=attention id=g1-attn-lab-1
.lens Đổi mask và query. Đoán xem query đọc được những key nào trước khi nhìn trọng số, rồi thử che hết mọi key.
[[/]]

## F6.2 | Tra từ điển, nhưng tra mềm

Trong Python, `d[key]` tìm đúng một key khớp rồi trả về đúng một value. Không khớp thì báo lỗi. Attention làm điều tương tự một cách rộng lượng hơn: so $q$ với *mọi* key, key nào càng giống thì value của nó càng được tính nhiều, và kết quả là **trung bình có trọng số của tất cả các value**. Tra mềm như vậy có một cái lợi lớn: mọi bước đều có đạo hàm. Nhờ thế mô hình tự học được cách đặt câu hỏi và cách tự giới thiệu, thông qua ba ma trận $W_Q$, $W_K$, $W_V$ biến mỗi token thành query, key và value.

## F6.3 | Tính tay với ba token

Để con số nhỏ gọn, ta lấy $d_k=2$. Query là $q=(1,0)$. Ba key là $k_1=(1,0)$, $k_2=(0,1)$, $k_3=(1,1)$, ba value là $v_1=(1,0)$, $v_2=(0,2)$, $v_3=(3,1)$. Trước khi tính, thử đoán: query này giống key nào nhất?

1. **Chấm điểm.** Tích vô hướng là $1$, $0$, $1$. Chia cho $\sqrt2\approx1{,}414$ được $(0{,}707;\,0;\,0{,}707)$.
2. **Softmax.** $e^{0{,}707}\approx2{,}028$ và $e^0=1$, tổng là $5{,}056$. Chia ra, trọng số là $(0{,}401;\,0{,}198;\,0{,}401)$.
3. **Trộn.** $0{,}401\cdot(1,0)+0{,}198\cdot(0,2)+0{,}401\cdot(3,1)=(1{,}604;\,0{,}797)$.

Key thứ nhất và thứ ba thắng, còn key thứ hai dù điểm bằng $0$ vẫn góp gần một phần năm. Với softmax, điểm hữu hạn nào cũng cho trọng số dương. Muốn trọng số đúng bằng $0$ thì cần mask, dropout hay một biến thể attention thưa. Trên máy, điểm quá thấp cũng có thể bị làm tròn về $0$.

## F6.4 | Vì sao phải chia cho $\sqrt{d_k}$?

Ở bước 1 vừa rồi ta chia điểm cho $\sqrt2$ mà chưa giải thích. Với hai chiều thì chia hay không cũng chẳng khác mấy. Với hàng trăm chiều, tích vô hướng là tổng của hàng trăm số hạng, và tổng ấy dao động mạnh tới mức nào thì tính được.

[[17 mathdeep]]
% công thức (giữ nguyên): q\cdot k=\sum_{i=1}^{d_k}q_ik_i,\quad q_i,k_i\stackrel{\text{iid}}{\sim}(0,1)\;\Rightarrow\;\operatorname{Var}(q\cdot k)=\sum_{i=1}^{d_k}\operatorname{Var}(q_ik_i)=d_k\;\Rightarrow\;\operatorname{Var}\!\Big(\dfrac{q\cdot k}{\sqrt{d_k}}\Big)=1
.name Tích vô hướng dao động mạnh cỡ nào?
.read
- \operatorname{Var}(q_ik_i)=1 :: Tích của hai số độc lập có trung bình $0$, phương sai $1$ cũng có phương sai $1$.
- \operatorname{Var}(q\cdot k)=d_k :: Cộng $d_k$ số hạng độc lập thì phương sai cộng lại (Bài F1).
- /\sqrt{d_k} :: Chia cho độ lệch chuẩn đưa phương sai về $1$, trong đúng mô hình đang giả định.
.whole Vector càng nhiều chiều, tích vô hướng càng dao động mạnh, dù từng thành phần vẫn nhỏ. Với $d_k=128$, độ lệch chuẩn là $\sqrt{128}\approx11{,}31$. Hai key chênh nhau cỡ ấy thì softmax gần như dồn hết trọng số cho một key. Chia cho $\sqrt{d_k}$ giữ độ chênh ở cỡ $1$, bất kể số chiều.
.intuition Khi một trọng số gần bằng $1$ và các trọng số khác gần $0$, softmax nằm ở vùng phẳng: nhích điểm một chút không đổi được gì, nên gradient rất nhỏ và mô hình khó sửa sai. Giữ điểm ở cỡ vừa phải lúc mới bắt đầu giúp nó tránh vùng ấy. Trong quá trình học, điểm vẫn có thể lớn lên. AT1 và TF2 bàn kỹ hơn.
.origin Lập luận này có trong chính bài báo Transformer (Vaswani và cộng sự, 2017). Một số mô hình sau này còn chuẩn hóa cả $q$ lẫn $k$, gọi là QK-norm, để giữ điểm số ổn định khi huấn luyện ở quy mô rất lớn.
[[/]]

:::slow "Vùng phẳng" của softmax là gì?
Lấy hai key có điểm $1$ và $0$. Softmax cho $0{,}73$ và $0{,}27$. Hạ điểm đầu xuống $0$, trọng số của nó tụt còn $0{,}5$: nhích điểm là thấy ngay. Giờ lấy điểm $10$ và $0$, trọng số đầu là $0{,}99995$. Hạ xuống $9$, nó vẫn là $0{,}99988$. Cũng một cú nhích dài $1$ mà gần như không có gì đổi, nên gradient đi qua đó gần như bằng $0$. Chia cho $\sqrt{d_k}$ là để lúc mới học ta đứng ở chỗ thứ nhất.
:::

[[18 code]]
.title Kiểm tra ví dụ tay, rồi bỏ phép chia để xem softmax bão hòa
.prompt (1) Tính lại ví dụ ở F6.3 bằng code. (2) Với $d$ bằng $16$, $128$ và $1024$, sinh ngẫu nhiên các query, mỗi query có $64$ key. Đo độ lệch chuẩn của tích vô hướng, và trọng số lớn nhất tính trung bình, khi có và không chia cho $\sqrt d$.
.explain Phần (1) cho đúng trọng số $(0{,}401;\,0{,}198;\,0{,}401)$ và đầu ra $(1{,}604;\,0{,}797)$. Phần (2): độ lệch chuẩn tăng theo $\sqrt d$, từ $4$ lên $11$ rồi $32$. Không chia thì trọng số lớn nhất tiến dần tới $1$, tức mỗi query chỉ còn nghe một key. Có chia thì nó đứng quanh $0{,}1$ với mọi $d$.
[[/]]

## F6.5 | Self, cross, chi phí và KV cache

- **Self-attention:** query, key và value cùng lấy từ một chuỗi, mỗi token nhìn các token khác trong chính câu ấy. LLM kiểu decoder-only dùng loại này.
- **Cross-attention:** query từ một chuỗi, key và value từ chuỗi khác. Bộ giải mã dịch máy nhìn câu nguồn theo cách này, mô hình sinh ảnh nhìn câu mô tả cũng vậy (Bài N4).
- **Chi phí:** với độ dài $L$, bảng điểm có $L^2$ ô, tốn $O(L^2d)$ phép tính, và $O(L^2)$ bộ nhớ nếu lưu cả bảng. FlashAttention (Bài P3) không lưu bảng này.
- **KV cache:** khi sinh từng chữ, key và value của các token cũ không đổi, miễn là phần đầu câu, vị trí và mask giữ nguyên. Ta cất chúng lại, mỗi bước chỉ tính một query mới so với $t$ key: $O(td_{\text{head}})$ cho mỗi head, thay cho $O(t^2d_{\text{head}})$ nếu tính lại mọi query từ đầu. Các phép chiếu và MLP là chi phí riêng. Cái giá là bộ nhớ cache dài thêm theo từng token. KV1 tới KV3 kể tiếp, kể cả lúc nào phải bỏ cache đi.

## F6.6 | Bản thân attention không biết thứ tự

Đảo các từ trong câu thì sao? Nếu không có mask và không có thông tin vị trí, đầu ra của self-attention chỉ bị đảo theo đúng cách ấy, vì tích vô hướng và phép trộn không hề nhắc tới vị trí. "Chó cắn người" và "người cắn chó" cho mỗi từ cùng một biểu diễn. Mask nhân quả thay đổi điều đó một phần: token thứ năm nhìn được năm token, token thứ hai chỉ hai, nên thứ tự đã để lại dấu vết. Nhiều kiến trúc vẫn thêm mã hóa vị trí hoặc RoPE để mô hình thấy rõ *khoảng cách* giữa các token. Bạn có thể nói mô hình cần thông tin vị trí, nhưng đừng suy từ lập luận này rằng mọi mô hình nhân quả phải dùng cùng một loại.

## F6.7 | Bản đồ attention có giải thích được mô hình không?

Những hình vẽ trọng số attention rất cuốn hút: đường đậm nối từ "nó" tới "con mèo", và ta muốn nói ngay rằng mô hình quyết định nhờ từ đó. Jain và Wallace (2019), trong bài "Attention is not Explanation", cho thấy có thể thay đổi mạnh trọng số attention mà dự đoán gần như không đổi. Lý do là đầu ra còn phụ thuộc độ lớn của value, phụ thuộc nhiều head, nhiều lớp chồng lên nhau, và cả đường residual đi vòng. Hãy coi bản đồ attention như một manh mối để đặt câu hỏi. Muốn trả lời, bạn cần can thiệp vào mô hình rồi xem dự đoán thay đổi ra sao.

:::warn Những chỗ hay hiểu lầm
**"Trọng số attention luôn dương."** Đúng với softmax trên các điểm hữu hạn không bị che. Mask, dropout, attention thưa và làm tròn số đều có thể cho ra $0$. **"Attention luôn là phần tốn nhất."** Với câu ngắn, MLP có thể tốn hơn; điều này tùy kích thước mô hình và độ dài. **"Không chia $\sqrt{d_k}$ thì mô hình không học được."** Hệ số ấy có lý do rõ ràng về phương sai, nhưng lập luận dựa trên giả định, và nó không khẳng định chắc chắn mô hình học được hay không.
:::

[[26 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## F6.8 | Từ công thức tới code có thể kiểm tra

Công thức trên giấy chỉ có hai trục, code thì có bốn: batch, head, vị trí query, vị trí key. Với self-attention trên cả câu, $Q$, $K$, $V$ có shape $[B,H,T,D_h]$ và bảng điểm có shape $[B,H,T,T]$. Softmax chạy theo trục key, tức trục cuối. Hệ số chia là $\sqrt{D_h}$, số chiều của *một head*, chứ không phải số chiều $D$ của cả token. Nhầm trục softmax hay nhầm hệ số đều vẫn cho ra tensor đúng shape, nên shape khớp chưa nói lên gì.

Có hai phép thử đáng tin hơn. Một là viết bản ngây thơ bằng vòng lặp, tính từng tích vô hướng trên đầu vào nhỏ, rồi so với bản vector hóa với cùng mask và cùng kiểu số. Hai là thử tính nhân quả: đặt mô hình ở chế độ eval, đổi một token ở tương lai, và kiểm tra logit ở *mọi vị trí trước đó* có y nguyên không. Nếu bạn chỉ nhìn đầu ra cuối cùng thì không phát hiện được rò rỉ, vì vị trí cuối vốn được phép nhìn cả câu.

## F6.9 | Mask khi đã có cache

Lúc huấn luyện, mask là một tam giác vuông vắn $T\times T$. Lúc sinh chữ với cache thì số hàng và số cột khác nhau. Giả sử cache đã có $L$ token và ta đưa vào thêm $T$ token. Query nằm ở các vị trí $L,\dots,L+T-1$, còn key trải từ $0$ tới $L+T-1$. Quy tắc vẫn như cũ: cấm key có vị trí lớn hơn vị trí của query. Dùng lại tam giác $T\times T$ của lúc huấn luyện, bạn sẽ bỏ quên cả phần cache hoặc cấm nhầm chỗ. Lab Transformer cho bạn thử cả hai kiểu, thêm từng token và thêm cả cụm, rồi so với cách tính lại từ đầu.

Đây là một bài tập tốt để làm một mình. Viết attention theo mô tả, không nhìn mã mẫu, rồi giải thích ba lỗi sau gây ra hậu quả gì: softmax theo trục query, chia cho $\sqrt D$ thay vì $\sqrt{D_h}$, và mask ngược chiều. Hãy bắt đầu với dropout bằng $0$, float64 trên CPU và câu ngắn để dễ dò lỗi. Khi chuyển sang bản tính nhanh hoặc độ chính xác thấp, nới sai số cho phép một cách hợp lý, đừng đòi các bản khớp nhau từng bit.

Khung bài tập có sẵn trong [lab mini-GPT ở N5](lesson:n-llm), kèm mã mẫu và phép so với bản attention của thư viện.

Còn muốn đọc tiếp phần lý thuyết, [TF1](lesson:tf-architectures) nối self-attention, cross-attention với các kiến trúc encoder và decoder, [TF2](lesson:tf-attention-backward) suy lượt backward và các ca số học khó.

Nhóm bài AT đi sâu hơn nữa: [AT1](lesson:at-operator) về hệ số chia, softmax và quyền nhìn, [AT2](lesson:at-heads) về GQA và mask khi thêm cả cụm token, [AT3](lesson:at-streaming) về cách tính softmax dần từng phần mà vẫn ra đúng kết quả.

## F6.10 | Che trước hay che sau softmax?

Hai cách trông giống nhau, nhưng thử số là thấy khác. Lấy hai điểm $0$ và $\ln3$, hai value là $2$ và $10$. Không che, softmax cho $1/4$ và $3/4$, đầu ra là $2\cdot\tfrac14+10\cdot\tfrac34=8$. Che key thứ hai **trước** softmax: key thứ nhất nhận trọn trọng số $1$, đầu ra là $2$. Còn nếu tính softmax xong mới nhân trọng số thứ hai với $0$, trọng số còn lại vẫn là $1/4$ và đầu ra tụt xuống $0{,}5$, nhỏ hơn mọi value được phép nhìn. Lỗi nằm ở mẫu số: nó vẫn còn đếm một key đã bị cấm. Vì vậy trước khi so hai bản cài đặt có padding hay cache, hãy liệt kê ra từng query được nhìn những key nào.

Một key ảnh hưởng tới đầu ra bằng hai lối: qua điểm số và qua value. Giữ các value cố định, đạo hàm của đầu ra $o$ theo điểm $z_j$ là $w_j(v_j-o)$. Tăng điểm của key $j$ thì đầu ra dịch về phía $v_j$, và dịch nhiều hay ít tùy $v_j$ cách mức trung bình hiện tại $o$ bao xa. Nếu mọi value đều bằng $2$ thì $v_j-o=0$, bạn đổi điểm số thế nào đầu ra cũng y nguyên, dù bản đồ attention thay đổi hẳn. Đây lại là một lý do để thận trọng với những hình vẽ ở F6.7. [TF2](lesson:tf-attention-backward) suy đạo hàm đầy đủ, còn [KV1](lesson:kv-lifecycle) đưa phép thử tính nhân quả sang lúc sinh chữ.

:::far Trừ đi trung bình: một công thức gặp ở nhiều nơi
Thay value bằng phần thưởng, thay trọng số attention bằng xác suất chọn hành động của một policy softmax. Đầu ra $o$ thành phần thưởng trung bình, và $w_j(v_j-o)$ thành "xác suất nhân với phần hơn mức trung bình", tức advantage ở R2. GRPO cũng so mỗi câu trả lời với trung bình của nhóm. Lý do chung nằm ở softmax: tổng trọng số luôn bằng $1$, nên chỉ phần chênh so với trung bình mới có tác dụng.
:::

## F6.11 | Đầu ra bị kẹp giữa các value, nhưng chỉ tới một chỗ

Lấy trung bình có trọng số không âm, tổng bằng $1$, thì kết quả không thể vượt ra ngoài các số đem trộn. Với hai value $2$ và $10$, đầu ra của head phải nằm trong $[2,10]$. Đây là một phép kiểm nhanh rất tiện, nhưng nó chỉ đúng *trước* dropout và phép chiếu đầu ra. Phép chiếu nhân với $-2$ sẽ đưa kết quả vào $[-20,-4]$. Dropout xóa vài trọng số rồi phóng to phần còn lại, nên tổng của hàng có thể khác $1$.

Với vector, "nằm giữa" nghĩa là nằm trong bao lồi của các value: vùng nhỏ nhất, không lõm chỗ nào, chứa hết chúng. Từ góc nhìn này bạn cũng thấy lại hai điều: hai value giống hệt nhau thì chia trọng số cho chúng kiểu gì cũng ra một kết quả, còn một key có trọng số nhỏ mà value rất dài vẫn có thể kéo đầu ra đi xa. Muốn đo ảnh hưởng thật của một token, hãy nói rõ bạn thay đổi cái gì (điểm, value hay đầu vào) và giữ nguyên những gì.

## F6.12 | Khi không còn key nào để nhìn

Chuyện gì xảy ra nếu mask che hết mọi key của một query? Mọi điểm đều là $-\infty$, mọi $e^{-\infty}$ đều bằng $0$, và softmax trở thành $0/0$. Không có phân phối nào trên một tập rỗng cả. Tình huống này không hiếm: các hàng padding rất dễ rơi vào đó. Mỗi thư viện xử lý một kiểu, nên bạn phải tự chọn quy ước, thường là loại hẳn các query ấy khỏi đầu ra và loss. Đừng để NaN xuất hiện rồi mới nhân với $0$: $0$ nhân NaN vẫn là NaN, và phép tính hỏng còn có thể lan vào lượt backward. [TF2](lesson:tf-attention-backward) và [AT3](lesson:at-streaming) có cách làm cụ thể.

[[43 summary]]
.items
- Attention ra đời để mô hình dịch máy khỏi phải nhét cả câu vào một vector.
- Nó là phép tra cứu mềm: so query với mọi key được phép nhìn, đổi điểm thành trọng số, rồi trộn các value.
- Chia cho $\sqrt{d_k}$ giữ điểm số ở cỡ vừa phải khi vector nhiều chiều. Lập luận dựa trên giả định độc lập, đúng nhất lúc mới khởi tạo.
- Số cặp cần so tăng theo bình phương độ dài. KV cache tránh tính lại phần cũ, đổi lấy bộ nhớ.
- Khi không có mask, attention không biết thứ tự. Mask nhân quả và mã hóa vị trí bổ sung điều đó. Bản đồ attention là manh mối, chưa phải lời giải thích.
- Mask phải đặt trước softmax. Đầu ra của head nằm giữa các value cho tới khi gặp dropout hoặc phép chiếu, và hàng bị che hết cần một quy ước riêng.
[[/]]

[[44 quiz]]
.qs
Q: Các thành phần của $q$ và $k$ độc lập, trung bình $0$, phương sai $1$. Với $d_k=64$, tích vô hướng $q\cdot k$ có độ lệch chuẩn bằng bao nhiêu?
A) $1$
*B) $8$
C) $64$
D) $0$
>A) Bạn lấy con số sau khi đã chia cho $\sqrt{d_k}$. Đề hỏi tích vô hướng còn nguyên, chưa chia.
>C) $64$ là phương sai, vì phương sai của 64 số hạng cộng lại. Độ lệch chuẩn là căn bậc hai của nó.
>D) $0$ là trung bình của tích vô hướng. Trung bình bằng $0$ vẫn có thể dao động mạnh quanh đó, và độ lệch chuẩn đo mức dao động ấy.
E: Phương sai bằng $d_k=64$, nên độ lệch chuẩn là $\sqrt{64}=8$. Con số $64$ là phương sai, $0$ là trung bình, còn $1$ là độ lệch chuẩn sau khi đã chia cho $\sqrt{d_k}$.
S: F6.4

Q: Khi sinh từng chữ, KV cache giúp phần attention như thế nào?
A) Giữ trọng số attention cũ, mỗi bước chỉ chạy lại softmax
*B) Giữ key và value cũ, mỗi bước chỉ chấm điểm query mới
C) Giữ query cũ, mỗi bước chỉ so chúng với key vừa thêm
D) Giữ logit cũ, mỗi bước chỉ chạy lại lớp cuối cùng
>A) Trọng số cũ thuộc về các query cũ. Token mới có query riêng, nên phải chấm điểm lại từ đầu với mọi key.
>C) Hai vai bị đổi chỗ. Vị trí cũ đã xong việc và không được nhìn key mới, chỉ có query mới cần nhìn lại các key cũ.
>D) Logit cũ chỉ dùng để chọn các token cũ. Muốn đoán token tiếp theo, mô hình cần key và value của phần trước ở mọi lớp.
E: Key và value của token cũ không đổi, nên mỗi head chỉ tốn $O(td_{\text{head}})$ cho query mới, thay cho $O(t^2d_{\text{head}})$ khi tính lại từ đầu. Query cũ thì không cần giữ, vì các vị trí ấy đã có đầu ra rồi. Cái giá là bộ nhớ cache dài thêm theo từng token.
S: F6.5

Q: Một mô hình mới khởi tạo có $d_k=1024$, và bạn bỏ phép chia cho $\sqrt{d_k}$. Trọng số attention thường trông ra sao?
A) Gần như chia đều cho mọi key, đầu ra bị nhòe đi
*B) Dồn gần hết vào một key, và gradient rất nhỏ
C) Mỗi hàng cộng lại lớn hơn $1$ rất nhiều lần
D) Có nhiều số âm, vì tích vô hướng có thể âm
>A) Chia đều xảy ra khi các điểm sát nhau. Ở đây điểm dao động cỡ $\pm32$, chênh lệch lớn như vậy làm softmax dồn về một key.
>C) Softmax luôn chia cho tổng của hàng, nên hàng nào cũng cộng lại bằng $1$, dù điểm số lớn cỡ nào.
>D) Điểm số thì có thể âm, nhưng softmax lấy $e$ mũ điểm số, nên trọng số không bao giờ âm.
E: Tích vô hướng dao động với độ lệch chuẩn $\sqrt{1024}=32$, nên điểm cao nhất bỏ xa các điểm còn lại và softmax nằm ở vùng phẳng. Softmax vẫn cho trọng số không âm có tổng bằng $1$. Phép chia giữ độ chênh ở cỡ $1$ lúc mới khởi tạo.
S: F6.4

Q: Một câu có $5$ token đi qua self-attention với mask nhân quả, vị trí đếm từ $1$. Query ở vị trí $3$ được nhìn những key nào?
A) Vị trí $1$, $2$
*B) Vị trí $1$, $2$, $3$
C) Vị trí $3$, $4$, $5$
D) Vị trí $1$, $2$, $3$, $4$
>A) Bạn đã che cả chính token $3$. Nó là đầu vào đã biết, thứ phải đoán là token $4$.
>C) Mask bị lật chiều: $4$ và $5$ là tương lai, đúng phần phải che. Vị trí $3$ chỉ nhìn các token đứng trước và chính nó.
>D) Token $4$ chính là đáp án mà vị trí $3$ phải đoán. Cho nhìn nó thì mô hình chỉ việc chép lại.
E: Vị trí $i$ nhìn được mọi $j\le i$, kể cả chính nó, vì token thứ $3$ là đầu vào đã biết. Thứ nó phải đoán là token thứ $4$, nên từ đó trở đi bị che. Nhìn được $3$, $4$, $5$ là dấu hiệu mask bị lật ngược chiều.
S: F6.6

Q: Một bản attention lưu cả bảng điểm. Giữ nguyên số head, tăng độ dài câu $L$ lên gấp ba thì bộ nhớ cho bảng ấy tăng mấy lần?
A) $3$ lần
*B) $9$ lần
C) $6$ lần
D) $27$ lần
>A) Bạn mới tính số hàng tăng lên. Mỗi hàng cũng dài gấp ba, vì số key tăng theo cùng câu ấy.
>C) Hai chiều cùng gấp ba thì nhân với nhau, không cộng. Thử câu 2 token lên 6 token: bảng từ 4 ô thành 36 ô.
>D) $27$ là mũ ba. Bảng điểm chỉ có hai chiều theo độ dài, query và key. Số head thì đề giữ nguyên.
E: Mỗi query có một hàng, mỗi key một cột, nên bảng có $L\times L$ ô và tăng $3^2=9$ lần. Con số $3$ là coi bảng chỉ dài thêm một chiều, còn $6$ là cộng hai chiều thay vì nhân. FlashAttention tránh chỗ nghẽn này bằng cách không lưu cả bảng.
S: F6.5

Q: Một head trộn hai value vô hướng $2$ và $10$, có ít nhất một key được nhìn, chưa qua dropout và phép chiếu. Miền hẹp nhất chắc chắn chứa đầu ra là gì?
A) Đoạn $[0,12]$
B) Đoạn $[0,1]$
*C) Đoạn $[2,10]$
D) Đúng số $6$
>A) Muốn ra $12$ thì cả hai trọng số phải cùng bằng $1$. Softmax buộc chúng cộng lại bằng $1$, nên cùng lắm bạn được $10$.
>B) Đoạn này là miền của trọng số. Đầu ra là trung bình của các value, mà value nhỏ nhất đã là $2$.
>D) $6$ là khi hai trọng số bằng nhau. Trọng số còn tùy điểm số, nên đầu ra có thể nằm ở bất cứ đâu giữa hai value.
E: Trung bình có trọng số không thể vượt ra ngoài các số đem trộn. Đoạn $[0,12]$ là quên rằng hai trọng số phải cộng lại bằng $1$, còn $[0,1]$ là miền của trọng số. Đầu ra chỉ bằng $6$ khi hai trọng số bằng nhau, và sau phép chiếu thì giới hạn này không còn.
S: F6.11

Q: Mọi điểm số của một query đều bị mask thành $-\infty$. Theo đúng công thức, softmax cho ra gì?
A) Phân phối đều, vì mọi điểm số bằng nhau
B) Một hàng toàn số $0$, nên đầu ra bằng $0$
C) Trọng số như khi chưa che, vì mọi điểm giảm như nhau
*D) $0/0$, không xác định nếu chưa có quy ước
>A) Các điểm bằng nhau chia đều được khi $e$ mũ của chúng khác $0$. Ở đây mọi số hạng đều bằng $0$, không có gì để chia.
>B) Tử số đúng là $0$, nhưng mẫu số cũng là $0$. Kết quả $0$ chỉ có khi bạn tự đặt ra quy ước đó.
>C) Trừ cùng một số hữu hạn khỏi mọi điểm thì softmax không đổi. Còn $-\infty$ xóa hết khác biệt giữa các điểm, nên không có đường quay lại.
E: Mọi $e^{-\infty}$ đều bằng $0$, nên cả tử lẫn mẫu bằng $0$. Các điểm bằng nhau chỉ cho phân phối đều khi chúng hữu hạn. Thư viện có thể trả về NaN hoặc $0$, nhưng đó là quy ước của người viết thư viện.
S: F6.12
[[/]]
