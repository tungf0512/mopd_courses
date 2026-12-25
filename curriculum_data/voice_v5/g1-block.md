@lesson g1-block | F7 | Transformer Block: MHA, Norm, SwiGLU, RoPE
@sig meaning.p.h3.p.key.mathdeep.anim.conceptlab.h3.p.mathdeep.viz.code.cards2.h3.p.h3.mathdeep.h3.p.anim.h3.mathdeep.h3.p.h3.cards2.code.warn.reflist.h3.p.p.p.h3.p.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Bên trong một khối Transformer
@short
Một khối Transformer
@lede
Attention cho các token nói chuyện với nhau, nhưng một mình nó chưa thành mô hình. Cần thêm gì để có một khối mà bạn xếp chồng 12 hay 32 lần vẫn huấn luyện được? Ta sẽ lắp từng mảnh, rồi tự đếm tham số của GPT-2 xem có ra đúng con số công bố.
@studio
- Attention mask của bạn đúng, vậy mà mô hình vẫn nhìn thấy tương lai. Hãy kể cho một người bạn một ví dụ cụ thể khiến chuyện đó xảy ra, và vì sao phải xét cả khối chứ không riêng attention.
- Tự suy vì sao chuẩn hóa chung theo cả trục thời gian và trục đặc trưng làm đặc trưng của token cũ thay đổi khi nối thêm token mới. Với điều kiện nào thì KV cache vẫn cho kết quả đúng?
- Chọn một checkpoint, mở file cấu hình của nó và lập một thẻ gồm: số tham số, dung lượng KV cache cho độ dài bạn cần, và thời gian chạy đo được. Ghi rõ ô nào bạn tính ra và ô nào bạn chưa đo.
@body

[[0 meaning]]
.why Phần lớn LLM hiện nay là một khối lặp đi lặp lại: attention, MLP, đường residual và chuẩn hóa. Hiểu một khối, bạn sẽ tự trả lời được hai câu hỏi thực tế: mô hình này có bao nhiêu tham số, và nó cần bao nhiêu bộ nhớ khi sinh văn bản dài.
.learn
- Nhìn Transformer như một dòng chảy chung mà mỗi khối đọc từ đó rồi ghi thêm vào.
- Đếm tham số của một GPT bằng tay và đối chiếu với GPT-2 (124M).
- Tính KV cache nặng bao nhiêu và hiểu vì sao người ta nghĩ ra GQA, MQA, MLA.
- Đọc được cấu hình của một khối hiện đại, và biết RoPE giúp gì, chưa giúp gì khi kéo dài ngữ cảnh.
- Kiểm tra xem cả khối có lộ tương lai không, và phân biệt con số tính ra với con số đo được.
.pre F5 về residual và chuẩn hóa, F6 về attention, AT2 về các head dùng chung K/V.
.next PE1 đến PE3 về vị trí; TF3 suy đạo hàm của khối; S1 đếm FLOP; S2 về KV cache; N5 tự xây một GPT; B5 thay MLP bằng MoE.
[[/]]

Bạn đã có attention từ F6: mỗi token hỏi các token khác và mang thông tin về. Một khối Transformer lấy bước đó rồi thêm một bước thứ hai, **MLP**, để từng token tự xử lý những gì vừa thu được. Cả hai bước đều được bọc bởi một đường **residual** và một phép **chuẩn hóa**.

## F7.1 | Hai bước, hai lớp bọc

**Multi-head attention** chạy nhiều phép tra cứu song song, ghép các kết quả rồi chiếu về độ rộng ban đầu. Mỗi head được tự do học việc của mình; không có quy định head nào phải lo quan hệ ngôn ngữ nào.

Đường **residual** thì đơn giản tới bất ngờ: lấy đầu ra của mỗi bước *cộng* vào đầu vào của nó. Nhờ phép cộng ấy, gradient luôn có một lối đi thẳng qua khối, bên cạnh lối đi qua attention hoặc MLP. Lối thẳng này giúp mạng sâu dễ huấn luyện hơn nhiều, dù chưa đủ để hứa rằng gradient của cả mạng lúc nào cũng ổn.

Phép chuẩn hóa thì có hai chỗ để đặt, và chỗ đặt ảnh hưởng tới chính lối đi thẳng vừa nói. Gọi $h$ là vector của một token, $F$ là attention hoặc MLP, $N$ là phép chuẩn hóa.

:::key Đặt chuẩn hóa trước hay sau?
**Post-norm** tính $N(h+F(h))$: cộng xong mới chuẩn hóa, nên lối đi thẳng cũng phải chui qua $N$. **Pre-norm** tính $h+F(N(h))$: chuẩn hóa chỉ nằm trên nhánh phụ, còn $h$ đi thẳng không bị đụng tới.

Trong những thiết lập đã được nghiên cứu, khác biệt này ảnh hưởng tới việc tối ưu. Điều đó chưa có nghĩa cứ pre-norm là ổn định và khỏi cần warmup (giai đoạn đầu tăng dần learning rate). Bài TF3 suy đạo hàm của cả hai cách.
:::

Bước thứ hai, MLP, ngày nay hay dùng một biến thể có "cổng". Một nhánh tạo ra tín hiệu, nhánh kia quyết định cho bao nhiêu tín hiệu đi qua:

[[5 mathdeep]]
% công thức (giữ nguyên): \operatorname{FFN}_{\text{SwiGLU}}(x)=\big(\operatorname{Swish}(xW_1)\odot (xW_3)\big)W_2
.name MLP có cổng: SwiGLU
.read
- \operatorname{Swish}(z)=z\cdot\sigma(z) :: Hàm kích hoạt trơn, còn gọi là SiLU. Gần giống ReLU nhưng không gãy khúc ở 0.
- \odot :: Nhân từng phần tử với nhau. Đây chính là chiếc "cổng" trong tên GLU.
- xW_1,\;xW_3 :: Hai phép chiếu song song từ cùng một $x$: một bên làm cổng, một bên làm tín hiệu.
.whole Chiếu $x$ lên hai nhánh, cho một nhánh qua Swish, nhân hai nhánh với nhau rồi chiếu về độ rộng cũ. MLP thường chỉ có một nhánh qua ReLU.
.intuition Phép nhân cho phép một nhóm đặc trưng bật hoặc tắt nhóm khác tùy theo nội dung token. Vì có thêm một ma trận, người ta thu hẹp chiều ẩn từ $4D$ xuống khoảng $8D/3$ để tổng số tham số ngang nhau, rồi làm tròn cho hợp phần cứng. Shazeer (2020) thấy một số biến thể GLU tốt hơn trong các thí nghiệm với T5; đó là kết quả của thiết lập ấy, chưa phải bảng xếp hạng cho mọi mô hình.
.origin Shazeer (2020) thử nhiều biến thể GLU trong FFN; GEGLU và SwiGLU cho kết quả tốt nhất trong bài và sau đó được PaLM, LLaMA dùng.
[[/]]

[[6 anim]]
% scene=block id=anim-g1-block-1
.lens Đi theo đường chính từ trái sang phải và đếm số lần cộng. Mỗi lần cộng là một bước ghi thêm vào dòng chung.
[[/]]

[[7 conceptlab]]
% model=normalization id=g1-block-lab-1
.lens Đổi phương sai, $\varepsilon$ và hệ số tỉ lệ. Để ý rằng chỉ vector vừa chuẩn hóa mới có độ lớn được giữ cố định; đầu ra của cả mô hình thì không.
[[/]]

## F7.2 | Làm sao cho mô hình biết token nào đứng trước?

Khối vừa lắp còn thiếu một thứ. F6 đã cho thấy attention không có mask và không có vị trí thì không phân biệt nổi "chó cắn người" với "người cắn chó": xáo trộn đầu vào chỉ làm đầu ra xáo theo. Causal mask phá bớt sự đối xứng này, vì token sau nhìn được nhiều hơn token trước. Dù vậy, nhiều kiến trúc vẫn đưa vị trí vào rõ ràng hơn, bằng embedding học được, sóng sin hoặc RoPE.

RoPE làm một việc khá đẹp: nó **xoay** query và key một góc tỉ lệ với vị trí. Hai vector được xoay lệch nhau bao nhiêu là tùy chúng đứng cách nhau bao xa. Phép xoay không đổi độ dài, nên tích vô hướng của chúng chỉ còn phụ thuộc góc lệch: vị trí tuyệt đối tự triệt tiêu và chỉ còn lại khoảng cách.

[[10 mathdeep]]
% công thức (giữ nguyên): \langle \operatorname{RoPE}(q,m),\,\operatorname{RoPE}(k,n)\rangle = q^{\top} R_{\,n-m}\, k
.name RoPE: xoay vector để ghi khoảng cách
.read
- \operatorname{RoPE}(q,m) :: Xoay $q$ một góc tỉ lệ với vị trí $m$. Các tọa độ được chia thành từng cặp, cặp thứ $i$ xoay góc $m\theta_i$.
- R_{\,n-m} :: Phép xoay còn lại sau khi hai góc trừ nhau. Nó chỉ phụ thuộc $n-m$, còn điểm số thì vẫn phụ thuộc nội dung của $q$ và $k$.
- \theta_i=\text{base}^{-2i/D_r} :: Tốc độ xoay của cặp thứ $i$. $D_r$ là số chiều được xoay, phải chẵn và có thể nhỏ hơn chiều của head. Cách ghép cặp và base đi kèm với từng checkpoint.
.whole Với quy ước vector cột, $(R_mq)^\top(R_nk)=q^\top R_{n-m}k$. Dời cả hai token đi cùng một đoạn, điểm số giữa chúng giữ nguyên, miễn là $q$ và $k$ gốc không đổi.
.intuition Phép xoay không thêm tham số nào và giữ nguyên độ dài vector. Có hai điều nó *không* hứa: điểm số không nhất thiết giảm dần theo khoảng cách, và mô hình không tự nhiên giỏi ở độ dài chưa từng huấn luyện.
.origin Su và cộng sự (RoFormer, 2021) tìm một phép biến đổi $f$ sao cho $\langle f(q,m),f(k,n)\rangle$ chỉ phụ thuộc $q$, $k$ và $n-m$. Phép xoay đáp ứng đúng yêu cầu đó.
[[/]]

[[11 viz]]
% id=rope
[[/]]

[[12 code]]
.title RoPE: dời cả hai token, điểm số đứng yên
.prompt Viết hàm xoay RoPE cho một vector, rồi kiểm tra hai điều: hai cặp vị trí $(m,n)$ có cùng hiệu $m-n$ phải cho cùng điểm số, và độ dài vector không đổi sau khi xoay.
.explain Cặp $(3,5)$ và cặp $(10,12)$ đều có hiệu là $-2$, nên hai điểm số bằng nhau dù vị trí tuyệt đối khác hẳn. Dòng cuối xác nhận phép xoay giữ nguyên norm.
[[/]]

[[13 cards2]]
.cards
- Một tổ hợp hay gặp :: Nhiều decoder kết hợp pre-norm, RMSNorm, SwiGLU và RoPE. Hay gặp chưa phải là bắt buộc, nên hãy mở file cấu hình của đúng checkpoint bạn dùng.
- Vì sao cần biết :: Post-training, RLVR hay distillation chạy được trên nhiều kiến trúc khác nhau. Biết từng mảnh làm gì, bạn sẽ thấy phần nào của bài sau còn đúng khi đổi mô hình.
[[/]]

## F7.3 | Dòng chảy chung: khối nào cũng đọc và ghi vào một chỗ

Viết khối pre-norm ra đầy đủ, nó chỉ có hai dòng:

$$x\leftarrow x+\operatorname{Attn}(\operatorname{Norm}(x)),\qquad x\leftarrow x+\operatorname{MLP}(\operatorname{Norm}(x))$$

Hãy theo dõi vector $x$ của một token. Nó đi xuyên từ tầng đầu tới tầng cuối. Không tầng nào thay thế nó; mỗi tầng chỉ **đọc** nó qua phép chuẩn hóa rồi **cộng thêm** một phần. Bạn có thể hình dung một cuốn sổ chuyền tay: ai cũng đọc những gì đã viết và ghi tiếp vài dòng. Elhage và cộng sự (Anthropic, 2021) gọi cuốn sổ này là **residual stream**.

Nhìn như vậy, vai trò của hai bước tách bạch hẳn. Attention *chuyển thông tin giữa các token*, vì nó là chỗ duy nhất token này đọc được token khác. MLP *xử lý tại chỗ* thông tin của từng token, và được cho là nơi cất phần lớn kiến thức dạng sự kiện.

Cách nhìn này cũng là nền của lĩnh vực mechanistic interpretability, nơi người ta mổ xẻ xem từng phần của mạng đang làm gì. Một phát hiện nổi tiếng là "induction head": những head giúp mô hình chép tiếp một mẫu đã xuất hiện trước đó trong ngữ cảnh (Olsson và cộng sự, 2022).

## F7.4 | Tự đếm tham số của GPT-2

GPT-2 bản nhỏ được công bố là có 124 triệu tham số, và với những gì đã biết, bạn kiểm lại được bằng giấy bút. Chỉ cần số tầng $L=12$, độ rộng $d=768$, kích thước từ vựng $V$ và độ dài tối đa $T_{\max}$.

[[17 mathdeep]]
% công thức (giữ nguyên): \underbrace{4d^2}_{W_Q,W_K,W_V,W_O}+\underbrace{8d^2}_{\text{MLP }d\to4d\to d}=12d^2\;\text{mỗi khối}\qquad N\approx12\,L\,d^2+\underbrace{V d}_{\text{embedding}}+\underbrace{T_{\max}d}_{\text{vị trí (nếu học)}}
.name Số tham số gần đúng của một GPT
.read
- 4d^2 :: Bốn ma trận Q, K, V, O, mỗi ma trận $d\times d$. Chia thành $h$ head với $d_{\text{head}}=d/h$ thì con số này không đổi.
- 8d^2 :: MLP phình ra gấp 4 rồi thu lại: $d\cdot4d+4d\cdot d$.
- Vd :: Bảng embedding có $V$ token, mỗi token $d$ số. Nếu lớp đầu ra dùng chung bảng này thì chỉ đếm một lần.
.whole Mỗi khối tốn khoảng $12d^2$, nhân với số tầng, rồi cộng bảng embedding và bảng vị trí. Công thức bỏ qua bias và norm, và áp dụng cho attention đủ head K/V với MLP rộng $4d$. Có GQA, MLP có cổng, MoE hay đầu ra tách riêng thì phải đếm lại.
.intuition Thay số cho GPT-2 small: các khối chiếm $12\cdot12\cdot768^2\approx84{,}9$M, embedding chiếm $50\,257\cdot768\approx38{,}6$M, bảng vị trí chiếm $1\,024\cdot768\approx0{,}8$M. Tổng khoảng **124M**, khớp con số công bố. Ở mô hình nhỏ thế này, embedding chiếm gần 1/3. Mô hình càng lớn, phần $12Ld^2$ càng lấn át.
.origin Nhiều công thức ước lượng FLOP khi huấn luyện bắt đầu từ số tham số này, nhưng chúng cần thêm giả định riêng. Đừng dùng thẳng $N$ để suy ra chi phí của mọi kiểu inference.
[[/]]

## F7.5 | Vì sao SwiGLU dùng chiều ẩn $\tfrac{8}{3}d$

Con số $8/3$ trông lạ, nhưng nó đến từ một phép chia đơn giản. MLP thường đi $d\to4d\to d$ và có $8d^2$ trọng số. SwiGLU có **ba** ma trận thay vì hai. Gọi chiều ẩn là $d_{ff}$, nó tốn $3d\cdot d_{ff}$. Muốn hai bên ngang nhau, ta giải $3d\cdot d_{ff}=8d^2$ và được $d_{ff}=8d/3$.

Vậy đây là chuyện so sánh cho công bằng: cùng số tham số, xem cách nào tốt hơn. Shazeer (2020) trả lời bằng thí nghiệm trong thiết lập của bài báo đó, còn với mô hình của bạn thì phải thử. Chiều ẩn thật trong checkpoint thường được làm tròn cho chia hết, nên hãy đọc nó từ file cấu hình.

[[20 anim]]
% scene=rope id=anim-g1-block-2
[[/]]

## F7.6 | KV cache: phần bộ nhớ lớn dần theo độ dài

Trong lúc mô hình viết, tham số đứng yên nhưng có một thứ cứ lớn dần. Để khỏi tính lại từ đầu ở mỗi token mới, ta cất K và V của mọi token cũ. Chuỗi càng dài, kho này càng to, và với ngữ cảnh 128 nghìn token nó có thể nặng hơn cả trọng số mô hình. MQA và GQA ở AT2 ra đời để thu nhỏ đúng kho này.

[[22 mathdeep]]
% công thức (giữ nguyên): \text{KV payload}=2LB\,n_{kv}d_{head}T\,b
.name KV cache nặng bao nhiêu
.read
- 2 :: Một phần cho K, một phần cho V, ở đây cùng chiều và cùng số byte $b$ mỗi phần tử.
- B,T :: $B$ chuỗi, mỗi chuỗi giữ $T$ token. Công thức tính phần dữ liệu thuần, chưa kể bộ nhớ đặt trước và phần quản lý.
- n_{kv} :: Số head K/V thật sự được lưu. Với GQA và MQA, nó nhỏ hơn số head query.
.whole Lấy $L=32$, $d_{\text{head}}=128$, $b=2$, $B=1$ và $T=128\,000$. MHA với 32 head cần 62,5 GiB, GQA với 8 head cần 15,625 GiB, MQA với 1 head cần 1,953125 GiB (1 GiB là $2^{30}$ byte). Nếu $T=131\,072$ thì được các số tròn 64, 16 và 2 GiB. Đây là số tính trên giấy, chưa phải số đo trên máy.
.intuition Trong công thức, mọi đại lượng đều nhân với nhau, nên giảm $n_{kv}$ bốn lần là giảm cache bốn lần. Với điều kiện bạn đừng lưu bản đã lặp cho đủ số head query. Trọng số, vùng làm việc tạm và phần quản lý vẫn chiếm chỗ riêng.
.origin Bài báo GQA nghiên cứu cách chia nhóm head và huấn luyện thêm để chuyển từ MHA, với đánh đổi giữa chất lượng và tốc độ được đo bằng thực nghiệm. MLA nén K và V về một dạng khác, nên phải tính theo dạng nén đó.
[[/]]

## F7.7 | RoPE tính được ở mọi vị trí, nhưng mô hình đã quen chưa?

Bạn có thể tính góc xoay ở vị trí 100 nghìn dù mô hình chỉ học tới 8 nghìn. Chương trình không báo lỗi, nhưng mô hình chưa từng thấy những góc ấy.

Người ta có vài cách kéo dài. Position Interpolation thay vị trí $t$ bằng $t/s$ để nén chuỗi dài vào vùng góc đã quen, kèm một đoạn fine-tuning theo bài báo. Những cách khác chỉnh từng dải tần số một lượng khác nhau. Đổi base, đổi hệ số nén, đổi số chiều được xoay hay dùng quy tắc phụ thuộc độ dài hiện tại đều là đổi mô hình. Checkpoint và cache phải đi cùng đúng quy tắc của mình. [PE3](lesson:pe-context-extension) so ba cách trên cùng một ví dụ, còn [PE2](lesson:pe-rotary) tách rõ ba câu hỏi: công thức có tính được không, bộ nhớ và chỉ số có đủ không, và mô hình có thật sự dùng được ngữ cảnh dài không.

## F7.8 | Bốn lựa chọn của một khối hiện đại

Mở cấu hình của nhiều decoder gần đây, bạn sẽ gặp lại bốn mục sau. Với mỗi mục, hãy nhớ nó đem lại điều gì và còn phải kiểm tra gì.

[[26 cards2]]
.cards
- Pre-norm với RMSNorm :: Giữ một lối đi thẳng cho residual, và RMSNorm bỏ bước trừ trung bình cho gọn. Tốc độ, chất lượng và nhu cầu warmup vẫn tùy công thức huấn luyện.
- RoPE :: Điểm số mang thông tin khoảng cách mà không thêm tham số. Hai bên phải cùng quy ước tần số và cách ghép cặp. Chất lượng ở ngữ cảnh dài thì đo riêng.
- GQA (hoặc MLA) :: Cache nhẹ hơn vì lưu ít head K/V hơn; MLA nén theo cách khác nên có phép tính khác. Mất bao nhiêu chất lượng là con số phải đo.
- SwiGLU, không bias :: MLP có cổng, chiều ẩn chỉnh để ngang ngân sách tham số. Có bias hay không, dùng MoE hay không là lựa chọn trong cấu hình.
[[/]]

[[27 code]]
.title Đếm tham số GPT và tính KV cache
.prompt Viết hàm đếm tham số theo công thức ở F7.4 và đối chiếu với GPT-2 small (124M) và medium (355M). Sau đó tính KV cache cho 128 nghìn token của một mô hình 32 lớp, $d_{\text{head}}=128$, kiểu số bf16, với MHA, GQA và MQA. Đoán trước tỉ lệ giữa ba kết quả.
.explain Công thức cho 124,3M và 354,5M, khớp với con số công bố 124M và 355M. KV cache là khoảng 62,5 GiB cho MHA, 15,6 GiB cho GQA và 2,0 GiB cho MQA.

Thử đặt vào một GPU B300 có 288 GB. Trừ khoảng 16 GB trọng số bf16, phần còn lại chứa được khoảng 16 chuỗi 128 nghìn token với GQA, còn MHA chỉ khoảng bốn chuỗi. Nhìn hai con số này là hiểu vì sao GQA phổ biến đến vậy.
[[/]]

:::warn Ba chỗ hay nhầm
**Đếm tham số.** Con số $4d^2$ của attention chỉ đúng khi tổng độ rộng các head bằng $d$ và mỗi head query có K/V riêng.

**Bộ nhớ.** Công thức KV cho phần dữ liệu thuần. Bộ nhớ mà hệ thống đặt trước có thể lớn hơn, nhất là khi ngữ cảnh dài hoặc batch lớn.

**Cấu trúc khối.** Loại norm, cách mã hóa vị trí, cách chia head và kiểu MLP đều do từng mô hình chọn. Không có một tổ hợp bắt buộc cho mọi LLM.
:::

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## F7.9 | Tự lắp một khối: bản tối thiểu trước, rồi thêm RoPE và GQA

Lab của khóa bắt đầu từ khối pre-norm hai dòng ở F7.3. Bản đầu tiên dùng embedding vị trí học được. Bản thứ hai bỏ embedding ấy và xoay Q, K theo vị trí tuyệt đối. Trước khi so trọng số hay logit với một mô hình khác, hãy chắc rằng hai bên cùng cấu hình.

Ngay cả khi hai bên cùng ghi "RoPE", chi tiết vẫn có thể khác. Lab ghép các chiều chẵn và lẻ kề nhau thành một cặp. Mã nguồn nanochat, ở phiên bản khóa này ghim lại, dùng một quy ước khác. Cả hai đều tạo ra vị trí tương đối, nhưng chép checkpoint từ bên này sang bên kia mà không biến đổi tương ứng thì hỏng. Bạn thử tự suy lại một lần: vì sao dời vị trí của cả query và key cùng một đoạn thì tích vô hướng giữ nguyên?

GQA trong lab yêu cầu số head query chia hết cho số head K/V. Cache chỉ lưu $H_{kv}$ head. Lúc nhân ma trận, K và V được lặp lên cho khớp shape, nhưng đó là chuyện tạm thời, không cần lưu lại. Mỗi head query đọc K/V của nhóm mình, rồi phép chiếu đầu ra ghép mọi thứ về độ rộng $D$. Bài tập đi kèm: số phần tử trong cache tỉ lệ với $\text{số tầng}\times2\times B\times H_{kv}\times T\times D_h$. Phần nào lớn lên khi bạn tăng batch, phần nào khi kéo dài ngữ cảnh?

## F7.10 | Đầu vào và đầu ra có nên dùng chung một bảng?

Khi đếm GPT-2 ở trên, ta chỉ tính bảng embedding một lần, vì đầu vào và đầu ra dùng chung nó. Kỹ thuật ấy gọi là *weight tying*. TinyGPT của khóa cũng làm vậy để bạn thấy một tham số giữ hai vai trò. Còn nanochat, ở phiên bản được đọc, ghi rõ embedding và `lm_head` tách riêng.

Vì vậy khi đối chiếu N5 với nanochat, hãy so cơ chế, đừng mong chép được `state_dict` qua lại hay thấy gradient trùng khớp. LayerNorm và GELU trong bản nhỏ cũng là lựa chọn cho dễ học, khác với công thức đầy đủ của nanochat.

Một bài tập đáng làm: tách bảng chung thành hai tham số độc lập. Số tham số tăng bao nhiêu? Trước đây hai nguồn gradient nào được cộng vào cùng một tensor? Sau đó đổi embedding vị trí sang RoPE và kiểm tra rằng khi dùng cache, token mới nhận đúng vị trí của nó.

Bạn có thể thực hành ngay ở [lab N5](lesson:n-llm): chọn embedding vị trí hoặc RoPE cùng GQA trong cấu hình, rồi giải thích điều gì thay đổi. Muốn đào sâu phần toán, hãy đi theo chuỗi [TF1](lesson:tf-architectures), [TF2](lesson:tf-attention-backward) và [TF3](lesson:tf-block-geometry).

Hai chủ đề còn lại có bài riêng. [PE1](lesson:pe-families) so sánh các cách đưa vị trí vào, và [PE2](lesson:pe-rotary) suy kỹ RoPE cùng những gì phải lưu trong checkpoint. [KV2](lesson:kv-layout) tính cache đầy đủ hơn, kể cả phần hao hụt do chia trang.

## F7.11 | Đếm lại với một khối có GQA và SwiGLU

Phép đếm $12d^2$ là cho khối kiểu GPT-2. Ta làm lại với một khối hiện đại nhỏ xíu: độ rộng 128, 8 head query mỗi head 16 chiều, và chỉ 2 head K/V. Bỏ qua bias.

- Q cần $128\times128$, và phép chiếu đầu ra cũng $128\times128$.
- K và V chỉ phục vụ 2 head, tức 32 chiều, nên mỗi ma trận là $128\times32$.
- Tổng phần attention là $40\,960$ trọng số. Nếu dùng đủ 8 head K/V, con số là $65\,536$.
- SwiGLU với chiều ẩn 352 có ba ma trận, tổng $3\times128\times352=135\,168$.

Các hệ số của norm, bảng embedding và lớp đầu ra vẫn phải cộng riêng.

Lúc sinh văn bản, với cùng số tầng, ngữ cảnh, kiểu số và cách sắp xếp lý tưởng, cache của khối GQA này bằng $1/4$ so với MHA. Từ đó nhảy sang "chạy nhanh gấp bốn" thì quá vội. Vẫn có 8 head query phải tính điểm, và thời gian thật còn tùy kernel, cách gộp batch và băng thông bộ nhớ. [AT2](lesson:at-heads) đếm trọng số, [KV2](lesson:kv-layout) đếm byte của cache, [S1](lesson:sys-accounting) đếm phép tính: ba câu hỏi khác nhau.

## F7.12 | Mask đúng rồi mà vẫn lộ tương lai

Bạn đã kiểm tra causal mask rất kỹ. Vậy mà khi nối thêm một token vào cuối, kết quả ở các token *cũ* lại thay đổi.

Hãy nhìn sang phép chuẩn hóa. LayerNorm bình thường tính trung bình và phương sai trên $D$ đặc trưng của **từng token**. Giả sử ai đó lỡ chuẩn hóa trên cả $(T,D)$, tức gộp luôn trục thời gian. Trung bình giờ phụ thuộc mọi token, kể cả token tương lai. Thêm một token là thống kê đổi, kéo theo biểu diễn của mọi token trước nó. Mask của attention không ngăn được, vì thông tin đi theo một con đường khác. NM1 đã gặp chuyện này ở BatchNorm: những gì chung một trung bình thì nhìn thấy nhau.

:::slow Một trung bình làm lộ tương lai ra sao?
Token đầu là $(1,3)$. Chuẩn hóa riêng nó: trung bình $2$, trừ đi còn $(-1,1)$. Nối thêm token $(5,7)$, nó vẫn là $(-1,1)$. Giờ lỡ tay gộp cả hai token: trung bình bốn số là $4$, và token đầu thành $(-3,-1)$. Bạn chưa đụng tới token đầu mà nó đã đổi theo token sau.
:::

Hậu quả kép: khi huấn luyện, mô hình nhìn lén đáp án; khi sinh, KV cache cũ không còn khớp với cách tính lại từ đầu. Tính nhân quả thuộc về **cả đồ thị tính toán**, nên khi mô tả một decoder hãy ghi rõ quy ước vị trí, trục chuẩn hóa, dropout bật hay tắt, và mỗi bước nhỏ được nhìn những gì.

RoPE cũng cần cẩn thận tương tự: tính chất khoảng cách của nó chỉ dùng được khi Q và K gốc là đúng. [TF3](lesson:tf-block-geometry), [PE2](lesson:pe-rotary) và [KV1](lesson:kv-lifecycle) lần lượt gỡ từng phần.

## F7.13 | Bao nhiêu tham số, bao nhiêu bộ nhớ, nhanh cỡ nào?

Suốt bài ta đã đếm nhiều thứ, và rất dễ dùng con số này để trả lời câu hỏi kia. Số tham số và dung lượng cache thì tính được bằng giấy bút. Tốc độ và chất lượng thì phải đo, trên cùng tác vụ và cùng cấu hình.

Khi đọc một benchmark, hãy tìm riêng từng khoản: trọng số, cache, activation, vùng cấp phát tạm, và chạy trên thiết bị nào với kernel nào. Nếu báo cáo chỉ đưa một tỉ lệ như "cache giảm bốn lần", bạn vẫn chưa biết cả hệ thống nhanh lên bao nhiêu.

[[47 summary]]
.items
- Residual stream là dòng chảy chung. Attention chuyển thông tin giữa các token, MLP xử lý tại chỗ từng token, và cả hai chỉ cộng thêm vào dòng đó.
- Một khối kiểu GPT-2 có khoảng $12d^2$ trọng số khi bỏ bias và norm. Embedding, bảng vị trí và lớp đầu ra tách riêng thì đếm thêm.
- SwiGLU có ba ma trận, nên chiều ẩn $8d/3$ giúp nó ngang ngân sách $8d^2$ trước khi làm tròn.
- Dữ liệu KV cache nặng $2LB\,T\,H_{kv}D_h\,b$ byte. GQA và MQA giảm $H_{kv}$; cache dạng nén thì tính theo cách khác.
- RoPE ghi khoảng cách bằng góc xoay. Kéo dài ngữ cảnh cần đúng quy tắc vị trí và cần đánh giá riêng.
- Tính nhân quả phải đúng trên cả khối. Tỉ lệ bộ nhớ tính trên giấy chưa cho biết tốc độ thật.
[[/]]

[[48 quiz]]
.qs
Q: Một khối có bốn ma trận attention $d\times d$ và MLP hai ma trận với chiều ẩn $4d$, bỏ bias và norm. Khối có bao nhiêu trọng số?
A) $4d^2$
B) $8d^2$
*C) $12d^2$
D) $16d^2$
>A) Bạn mới đếm Q, K, V, O của attention. MLP còn hai ma trận nữa, và chúng nặng gấp đôi phần này.
>B) $8d^2$ là riêng của MLP: $d\cdot4d$ đi lên và $4d\cdot d$ đi về. Bốn ma trận attention vẫn chưa được cộng.
>D) Con số này ứng với MLP có ba ma trận rộng $4d$. Đề cho hai ma trận, nên MLP góp $8d^2$ chứ không phải $12d^2$.
E: Attention góp $4d^2$ cho Q, K, V, O. MLP góp $d\cdot4d+4d\cdot d=8d^2$. Dừng ở $4d^2$ là quên MLP, dừng ở $8d^2$ là quên attention, còn $16d^2$ là đếm MLP có ba ma trận như SwiGLU mà không thu hẹp chiều ẩn.
S: F7.4

Q: GQA làm KV cache nhỏ đi bằng cách nào?
A) Nén K và V của mọi head về một vector ẩn nhỏ
*B) Cho mỗi nhóm head query dùng chung một head K/V
C) Lưu K và V bằng kiểu số ít bit hơn trọng số
D) Chỉ giữ K và V của những token ở gần cuối
>A) Nén về một vector ẩn là cách của MLA. GQA giữ nguyên dạng K và V, chỉ lưu ít head hơn.
>C) Giảm số bit là lượng tử hóa cache. Nó dùng kèm GQA được, nhưng chữ "grouped" trong tên nói về việc gom các head query thành nhóm.
>D) Bỏ token cũ là attention theo cửa sổ. GQA vẫn nhớ mọi token, mỗi token chỉ tốn ít chỗ hơn.
E: Cache tỉ lệ với số head K/V được lưu. 32 head query dùng chung 8 head K/V thì cache giảm 4 lần. Các cách còn lại đều có thật nhưng mang tên khác, chẳng hạn nén về một dạng ẩn là ý tưởng của MLA.
S: F7.6

Q: Khối pre-norm tính $y=x+F(\operatorname{Norm}(x))$. Nếu $F$ và đạo hàm của nó gần bằng $0$, gradient đi ngược qua khối sẽ ra sao?
A) Gần như tắt, vì gradient phải đi qua $F$
*B) Gần như giữ nguyên, vì có lối thẳng qua $x$
C) Bị co giãn, vì lối nào cũng đi qua phép chuẩn hóa
D) Tăng gấp đôi, vì hai lối cùng cộng vào $x$
>A) Đi qua $F$ chỉ là một trong hai lối. Đạo hàm của $x+F$ theo $x$ là $1$ cộng đạo hàm của $F$, và số $1$ ấy vẫn còn khi $F$ tắt.
>C) Đó là khối post-norm, nơi phép chuẩn hóa bọc ngoài cả tổng. Ở pre-norm, $x$ được cộng thẳng, chuẩn hóa chỉ nằm trên nhánh $F$.
>D) Hai lối có cộng vào nhau thật, nhưng lối qua $F$ đang góp gần $0$. Một cộng gần không thì vẫn là gần một.
E: Phép cộng cho gradient một lối thẳng, bên cạnh lối qua $F$. Lối qua $F$ lúc này góp gần bằng $0$, nên chỉ còn lối thẳng. Chuyện lối nào cũng phải qua chuẩn hóa là của post-norm. Qua nhiều tầng, lối thẳng giúp ích nhưng chưa bảo đảm cả mạng ổn định.
S: F7.1

Q: So với MLP một nhánh dùng ReLU, SwiGLU thay đổi điều gì?
A) Cho mỗi token đọc thêm các token đứng trước nó
*B) Nhân một nhánh qua Swish với một nhánh tuyến tính
C) Cộng một nhánh qua Swish với một nhánh qua ReLU
D) Thay ReLU bằng Swish, vẫn giữ một nhánh như cũ
>A) Đọc token khác là việc của attention. MLP nào, kể cả SwiGLU, cũng xử lý từng token riêng.
>C) Cộng hai nhánh thì nhánh này không tắt được nhánh kia. Cổng cần phép nhân: một bên gần $0$ là tín hiệu bên kia bị chặn. SwiGLU cũng không có ReLU.
>D) Thay như vậy mới có hàm kích hoạt mới, chưa có cổng. SwiGLU cần thêm một phép chiếu thứ hai để nhân vào, vì thế nó có ba ma trận.
E: Phép nhân từng phần tử giữa hai nhánh là chiếc cổng trong tên GLU. Chỉ đổi ReLU thành Swish thì chưa có cổng nào. SwiGLU vẫn xử lý riêng từng token; việc đọc token khác thuộc về attention.
S: F7.1

Q: Dùng RoPE, giữ nguyên $q$ và $k$ gốc. Query ở vị trí $3$, key ở vị trí $5$, viết tắt là $(3,5)$. Cặp vị trí nào chắc chắn cho cùng điểm số?
A) $(5,3)$
*B) $(8,10)$
C) $(6,10)$
D) $(3,7)$
>A) Khoảng cách vẫn là $2$ nhưng chiều đã đảo: $n-m$ từ $2$ thành $-2$. Xoay ngược chiều thường cho điểm số khác, nên không có gì bảo đảm hai bên bằng nhau.
>C) Gấp đôi cả hai vị trí thì hiệu cũng gấp đôi, thành $4$. Muốn giữ điểm số, bạn phải cộng cùng một số vào hai vị trí.
>D) Query đứng yên còn key lùi thêm $2$ ô, nên hiệu thành $4$. Hai bên phải dời cùng một đoạn.
E: Hai góc xoay trừ nhau nên vị trí chỉ còn tác động qua hiệu $n-m$, ở đây là $2$. Cặp $(8,10)$ cũng có hiệu $2$. Đổi chỗ thành $(5,3)$ thì hiệu là $-2$, tức phép xoay ngược chiều, và gấp đôi cả hai vị trí thì hiệu cũng gấp đôi.
S: F7.2

Q: Causal mask của attention đúng, nhưng LayerNorm lại tính trên cả $(T,D)$. Nối thêm một token vào cuối thì biểu diễn của các token cũ thế nào?
*A) Đổi, vì thống kê chuẩn hóa giờ gộp cả token mới
B) Giữ nguyên, vì causal mask đã chặn mọi token sau
C) Giữ nguyên, vì mỗi token được chuẩn hóa riêng
D) Đổi, vì token mới làm lệch vị trí của token cũ
>B) Mask chỉ canh một cửa là attention. Trung bình tính trên cả trục $T$ là cửa thứ hai, và token mới đi vào qua đó.
>C) Bạn đang tả LayerNorm bình thường, tính trên $D$ của từng token. Đề nói nó tính trên cả $(T,D)$, tức là gộp mọi token.
>D) Nối vào cuối thì token cũ vẫn ở đúng vị trí cũ. Thứ thay đổi là trung bình và phương sai mà chúng dùng chung với token mới.
E: Trung bình và phương sai lúc này gộp cả các vị trí sau, nên thông tin tương lai đi qua phép chuẩn hóa, một đường mà attention mask không kiểm soát. KV cache cũ vì thế cũng không còn khớp với cách tính lại từ đầu. Chuẩn hóa riêng từng token là cách LayerNorm nên làm.
S: F7.12

Q: Chuyển từ MHA sang GQA làm dữ liệu KV giảm 4 lần. Thời gian sinh văn bản có giảm 4 lần theo không?
A) Có, vì mọi phép tính của attention đều đọc cache
*B) Chưa chắc, vì số head query phải tính vẫn như cũ
C) Có, vì số phép tính cũng giảm theo số head K/V
D) Không, thời gian giữ nguyên vì cache chỉ là chỗ chứa
>A) Đọc cache nhanh hơn không làm bớt số query. Mỗi head query vẫn phải chấm điểm với mọi vị trí, rồi còn MLP chạy như cũ.
>C) Số head K/V giảm chỉ bớt phép chiếu K và V. Bảng điểm có một bản cho mỗi head query, và số head query không đổi.
>D) Đọc cache tốn băng thông bộ nhớ, nên cache nhẹ đi có thể giúp nhanh hơn. Chỉ là không suy ra được đúng bao nhiêu lần.
E: Dung lượng là con số tính ra, thời gian là con số phải đo. Mỗi head query vẫn phải tính điểm số của mình, và thời gian còn tùy kernel, cách gộp batch, băng thông bộ nhớ. Cache nhẹ hơn vẫn có thể giúp chạy nhanh hơn, chỉ là không suy ra được bao nhiêu.
S: F7.11
[[/]]
