@lesson at-streaming | AT3 | Online Softmax & FlashAttention: Gộp Blocks với Đúng Mẫu Số
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Tính attention từng khối mà vẫn ra đúng kết quả
@short
Softmax theo khối và FlashAttention
@lede
Ma trận attention của một chuỗi dài có thể nặng vài GiB, chỉ để dùng một lần rồi bỏ. Liệu có thể tính từng khối nhỏ mà kết quả vẫn đúng? Được, nếu bạn nhớ mang theo ba con số.
@studio
- Một bạn chia hàng attention thành hai khối bằng nhau rồi lấy trung bình hai đầu ra. Giải thích vì sao cách đó sai dù hai khối cùng số phần tử.
- Tự suy phép gộp bộ ba $(m,l,u)$ và dùng nó để ra lại đầu ra $1{,}5$ cùng log-sum-exp $\ln4$. Một khối rỗng nên gộp như thế nào để không làm đổi kết quả?
- Khi ai đó báo cáo "kernel mới nhanh hơn và tốn ít bộ nhớ hơn", bạn cần hỏi những gì? Gợi ý: cùng phép tính không, mask và dropout ra sao, kiểu số nào, có trả về bản đồ attention không, chỉ forward hay cả backward, đo đỉnh bộ nhớ hay đo lưu lượng đọc ghi.
@body

[[0 meaning]]
.why Softmax cần mẫu số của cả hàng, nên trông như phải có đủ mọi điểm số mới tính được. Bài này cho bạn ba đại lượng đủ để tính dần từng khối mà vẫn chính xác. Đó là ý tưởng nền của FlashAttention, và cũng giúp bạn biết nó tiết kiệm cái gì, không tiết kiệm cái gì.
.learn
- Suy ra cách gộp hai khối bằng việc đưa chúng về cùng một thang đo.
- Tính ví dụ nhỏ ra đúng $1{,}5$, và thấy vì sao lấy trung bình lại ra $1$.
- Xử lý khối rỗng, và phân biệt "bằng nhau trên giấy" với "bằng nhau từng bit trên máy".
- Tách bốn thứ hay bị gộp làm một: số phép tính, lượng đọc ghi bộ nhớ, kết quả trung gian và KV cache.
.pre AT1 về một hàng attention và ví dụ $0$, $\ln3$ sẽ dùng lại; AT2 về số head K/V; IT9 về log-sum-exp; BP3 về tính lại thay vì lưu; P3 về cách gọi FlashAttention trong PyTorch.
.next KV2 về bộ nhớ của cache; S2 về cả hệ thống phục vụ.
[[/]]

## AT3.1 | Hai khối bằng nhau, lấy trung bình được không?

Cách cài attention thẳng thừng nhất là: tính một điểm số cho mỗi cặp query và key hợp lệ, lưu cả ma trận, lấy softmax, nhân với value. Chuỗi dài gấp đôi thì ma trận to gấp bốn. Với chuỗi dài, chỗ chứa và việc đọc ghi khối dữ liệu này trở thành gánh nặng lớn.

Ý nghĩ tự nhiên là cắt các key thành từng khối, xử lý lần lượt rồi ghép kết quả. Vướng mắc nằm ở mẫu số: softmax chia cho tổng của **cả hàng**, trong khi mỗi khối chỉ biết tổng của mình.

Thử với ví dụ quen thuộc ở [AT1](lesson:at-operator): điểm số $0$ và $\ln3$, value $0$ và $2$, đầu ra đúng là $1{,}5$. Cắt thành hai khối, mỗi khối một phần tử. Khối nào cũng chỉ có một key nên trọng số bằng 1, đầu ra lần lượt là $0$ và $2$. Lấy trung bình được $1$, lệch hẳn khỏi $1{,}5$.

Hai khối có cùng số phần tử, nhưng phần tử thứ hai "nặng" gấp ba phần tử thứ nhất vì $e^{\ln3}=3$. Khi mỗi khối tự chia cho mẫu số của mình, thông tin về độ nặng ấy biến mất. Muốn ghép đúng, mỗi khối phải kể lại nó đã góp bao nhiêu khối lượng, trên cùng một thang đo với khối kia.

[[4 anim]]
% scene=attn id=anim-at-streaming-1
.lens Hãy nhìn các trọng số của một hàng. FlashAttention tính ra đúng những con số này, chỉ là làm từng khối nhỏ một.
[[/]]

[[5 conceptlab]]
% model=attention id=at-streaming-lab-1
.lens Che bớt vài key và để ý mẫu số đổi theo. Tự hỏi: nếu chỉ thấy một nửa số key, bạn còn thiếu thông tin gì để ra đúng trọng số?
[[/]]

## AT3.2 | Ba con số cần mang theo

Đầu ra của cả hàng là một phân số: tử số cộng các value đã nhân trọng số thô, mẫu số cộng các trọng số thô. Cả hai đều là tổng, mà tổng thì cộng dần từng khối được. Vậy mỗi khối chỉ cần kể lại phần tử số và phần mẫu số của mình, cộng thêm cái mốc đã dùng để đo chúng. Với một nhóm key $A$ không rỗng, ba đại lượng ấy là:

$$m_A=\max_{j\in A} s_j,\qquad l_A=\sum_{j\in A}e^{s_j-m_A},\qquad u_A=\sum_{j\in A}e^{s_j-m_A}v_j$$

Đọc lần lượt: $m_A$ là điểm cao nhất trong khối, $l_A$ là mẫu số, $u_A$ là tử số (một vector nếu value là vector). Đầu ra của riêng khối là $O_A=u_A/l_A$. Ta trừ $m_A$ trước khi lấy mũ để tránh số quá lớn làm tràn; tử và mẫu cùng bị chia một lượng nên tỉ số không đổi.

:::slow Sao không cộng thẳng $e^{s_j}$, khỏi cần mốc?
Trên giấy thì được, và khi đó chẳng phải quy đổi gì. Trên máy thì hỏng: số thực 32 bit chỉ chứa được tới cỡ $e^{88}$. Hàng có điểm $100$ và $99$ đã cho hai số tràn thành vô cực, và vô cực chia vô cực là NaN. Trừ mốc $100$, hai điểm thành $0$ và $-1$, lấy mũ được $1$ và khoảng $0{,}37$. Điểm lớn nhất luôn thành $0$, nên không số nào vượt quá $1$.
:::

Đến lúc gộp hai khối $A$ và $B$, có một cái bẫy: $l_A$ và $l_B$ được đo bằng hai thước khác nhau, một bên lấy $m_A$ làm mốc, bên kia lấy $m_B$. Cộng thẳng chúng cũng như cộng mét với xăng-ti-mét. Trước hết phải chọn một mốc chung $m=\max(m_A,m_B)$. Vì $e^{s_j-m}=e^{s_j-m_A}\cdot e^{m_A-m}$, đổi khối $A$ sang mốc mới chỉ là nhân $l_A$ và $u_A$ với $e^{m_A-m}$. Khối $B$ thì nhân với $e^{m_B-m}$. Sau đó mới cộng.

[[9 formula]]
% công thức (giữ nguyên): m=\max(m_A,m_B),\quad l=e^{m_A-m}l_A+e^{m_B-m}l_B,\quad u=e^{m_A-m}u_A+e^{m_B-m}u_B,\quad O=u/l
.cap Quy hai khối về cùng một mốc $m$, cộng mẫu với mẫu, tử với tử, và chỉ chia một lần ở cuối.
[[/]]

Điều cốt yếu là phép chia để dành tới cuối cùng. Bộ ba này còn cho sẵn log-sum-exp của hàng, tức log của tổng mọi $e^{s_j}$ mà bạn đã gặp ở IT9. Tổng ấy bằng $e^m\,l$, nên log của nó là $m+\ln l$.

## AT3.3 | Thử lại ví dụ vừa làm sai

Khối đầu có điểm $0$ và value $0$, nên bộ ba là $(0,1,0)$. Khối sau có điểm $\ln3$ và value $2$, nên bộ ba là $(\ln3,1,2)$.

Mốc chung là $m=\ln3$. Khối đầu phải nhân với $e^{0-\ln3}=1/3$, khối sau nhân với $1$. Vậy:

- mẫu số mới là $\tfrac13\cdot1+1\cdot1=\tfrac43$;
- tử số mới là $\tfrac13\cdot0+1\cdot2=2$;
- đầu ra là $2:\tfrac43=1{,}5$.

Đúng kết quả của cả hàng, mà ta chưa lúc nào phải giữ vector trọng số. Log-sum-exp cũng khớp: $\ln3+\ln\tfrac43=\ln4$, đúng bằng log của tổng $1+3$.

Từ ví dụ này bạn rút ra được hai phép tự kiểm khi viết mã. Một là khi khối mới có điểm cao hơn mốc cũ, cả $l$ và $u$ cũ đều phải quy đổi; nếu chỉ cập nhật $m$, dữ liệu cũ vẫn nằm trên thước cũ. Hai là cộng cùng một số $c$ vào mọi điểm thì $m$ tăng $c$, còn $l$, $u$ và đầu ra đứng yên.

:::far Loss của microbatch cũng hỏng đúng kiểu này
Khi huấn luyện, batch lớn hay được chia thành nhiều microbatch. SF3 có một ví dụ hai phần: phần đầu 1 token, tổng loss $2$; phần sau 3 token, tổng loss $0$. Lấy trung bình của hai trung bình ra $1$, còn đáp số đúng là $2/4=0{,}5$. Tổng loss ở đó giữ vai $u$, số token giữ vai $l$, và cách chữa vẫn là cộng tử với tử, mẫu với mẫu rồi mới chia. Attention chỉ rắc rối hơn ở chỗ mỗi khối còn có mốc $m$ riêng.
:::

## AT3.4 | Khối rỗng và sai số làm tròn

Ví dụ trên quá sạch sẽ. Trong thực tế, một khối có thể nằm hoàn toàn trong tương lai của query, nên không có key nào hợp lệ. Cách xử lý đúng là coi nó góp khối lượng 0 và bỏ qua khi gộp. Nếu cứ máy móc tính $e^{-\infty-(-\infty)}$, bạn sẽ nhận NaN, và NaN lan sang mọi khối gộp sau đó. Còn khi *cả hàng* không có key nào thì vẫn không có phân phối để chuẩn hóa, và bạn phải chọn quy ước như [AT1](lesson:at-operator) đã bàn.

Trên giấy, chia khối kiểu gì cũng ra cùng một tổng. Trên máy thì cộng theo thứ tự khác nhau cho sai số làm tròn khác nhau, số quá nhỏ có thể mất hẳn, nên hai cách chia có thể lệch nhau chút ít. Khi người ta gọi FlashAttention là attention *chính xác* (exact), ý họ là nó tính cùng một hàm toán học, khác với các phương pháp xấp xỉ. Họ không hứa hai cách cài giống nhau từng bit.

Nếu có dropout, việc so sánh còn khó hơn. Hai lần chạy cùng xác suất dropout vẫn có thể xóa những ô khác nhau, trừ khi bạn kiểm soát cả bộ sinh số ngẫu nhiên.

## AT3.5 | FlashAttention tiết kiệm ở đâu?

Phép gộp đã đúng, giờ mới tới chuyện nó giúp máy chạy nhanh hơn ra sao. Trên GPU có một vùng nhớ nhỏ rất nhanh nằm ngay trong chip (SRAM) và một vùng lớn nhưng chậm hơn (HBM). FlashAttention cắt attention thành các khối vừa với SRAM, tính và cộng dồn ngay trong đó, không ghi cả ma trận điểm số hay xác suất ra HBM. Mẹo ba con số ở trên là thứ giúp nó làm vậy mà không mất chính xác.

Ở lượt backward, đường gradient đi qua softmax vẫn còn nguyên. Thay vì cất ma trận trọng số để dùng lại, nó lưu đầu ra cùng các số chuẩn hóa rồi tính lại điểm số của từng khối khi cần. Đây chính là đánh đổi giữa lưu và tính lại mà bạn đã gặp ở [BP3](lesson:bp-autograd).

Nhiều người nghe "attention nhanh hơn, tốn ít bộ nhớ hơn" rồi kết luận nó đã thành tuyến tính. Thật ra khi xử lý trọn một chuỗi, số cặp query và key vẫn tăng theo bình phương độ dài, và cặp nào cũng được tính. Chiều ngược lại, nói rằng thuật toán "chỉ đổi đường đọc ghi, số phép tính giữ y nguyên" cũng quá tay: tính lại làm tăng một số phép toán, còn FlashAttention 2 giảm các phép toán ngoài nhân ma trận và chia việc theo cách khác. Nhanh hơn bao nhiêu còn tùy shape, phần cứng, kiểu số, mask và backend.

## AT3.6 | Ba loại bộ nhớ, đừng gộp làm một

Khi ai đó nói "tiết kiệm bộ nhớ", hãy hỏi ngay: bộ nhớ nào?

- **Ma trận attention trung gian** tăng theo bình phương độ dài. Softmax theo khối giúp ở đây.
- **KV cache** tăng tuyến tính theo số token được giữ. GQA ở AT2 giúp ở đây, vì nó bớt số head K/V phải lưu.
- **Trọng số mô hình** phụ thuộc số tham số, không liên quan tới độ dài chuỗi.

Hai kỹ thuật đầu sửa hai chỗ khác nhau, nên một hệ thống có thể dùng cả hai. Bớt được ma trận trung gian lúc đọc prompt không có nghĩa là lúc sinh token bạn khỏi cần cache.

Cũng có lúc không tiết kiệm được. Nếu bạn yêu cầu hàm trả về toàn bộ bản đồ attention để vẽ hình, bản thân đầu ra đó đã có kích thước bậc hai. Vì vậy khi so sánh hai cách tính, hãy ghi rõ có trả bản đồ hay không, chỉ forward hay cả backward, đo đỉnh cấp phát hay đo lưu lượng, và tính cho những token nào.

Lab bên dưới chỉ kiểm tra phép gộp bằng số nhỏ, chưa đo tốc độ của kernel nào. [KV2](lesson:kv-layout) đi tiếp phần tính bộ nhớ, còn [S2](lesson:sys-inference) đặt tất cả vào một hệ thống phục vụ.

[[22 code]]
.title AT3 · Gộp hai khối softmax
.prompt Viết hàm tạo bộ ba $(m,l,u)$ cho một khối và hàm gộp hai bộ ba. Trước khi chạy, hãy ghi ra giấy kết quả gộp của hai khối trong bài, và kết quả của cách làm sai là lấy trung bình hai đầu ra.
.explain Kết quả gộp phải trùng với cách tính cả hàng: đầu ra $1{,}5$ và log-sum-exp $\ln4$. Cách lấy trung bình cho $1$. Dòng cuối gộp một khối rỗng, biểu diễn bằng `None`, để bạn thấy nó không làm đổi gì.
[[/]]

## AT3.7 | Ma trận attention $8192\times8192$ nặng bao nhiêu?

Ta đã nói "tốn bộ nhớ" khá nhiều, giờ đặt con số vào. Một chuỗi 8192 token tạo ra $8192^2\approx67$ triệu điểm số cho mỗi head. Với 2 byte mỗi số, đó là 128 MiB cho **một** head. Nhân 32 head thành 4 GiB, chỉ để chứa kết quả trung gian của một tầng trên một chuỗi.

Bây giờ xử lý mỗi lần 512 query. Lúc nào ta cũng chỉ giữ $512\times8192$ điểm, tức 8 MiB mỗi head. Tính softmax cho khối, nhân với V, ghi kết quả, rồi bỏ các điểm đi. Sau 16 khối là xong cả chuỗi. Số phép nhân không đổi, còn bộ nhớ đỉnh cho phần này giảm 16 lần.

Cắt theo query dễ như vậy vì mỗi hàng softmax độc lập với hàng khác, chẳng cần mẹo gì. Cắt tiếp theo key mới cần tới bộ ba $(m,l,u)$: mang theo mốc lớn nhất và các tổng tạm từ khối này sang khối sau. Kết hợp hai kiểu cắt, ta được những ô đủ nhỏ để nằm gọn trong bộ nhớ nhanh trên chip. Tốc độ của FlashAttention chủ yếu đến từ việc bớt đọc ghi bộ nhớ chậm, chứ không từ việc bớt phép tính.

[[27 summary]]
.items
- Muốn gộp hai khối softmax, hãy quy mẫu số và tử số về cùng một mốc rồi mới cộng. Chia để dành tới cuối.
- "Chính xác" nghĩa là cùng một hàm toán học. Kết quả trên máy vẫn có thể lệch chút ít do làm tròn, và tốc độ thì phải đo.
- Số cặp query–key vẫn tăng theo bình phương độ dài. Thứ được giảm là ma trận trung gian và lưu lượng đọc ghi; KV cache là một khoản khác.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Hai khối, mỗi khối một phần tử: điểm $0$ với value $0$, và điểm $\ln3$ với value $2$. Gộp đúng thì đầu ra là bao nhiêu?
A) $1$
B) $2$
*C) $1{,}5$
D) $3$
E: Trên cùng thang đo, hai khối lượng là $1$ và $3$, nên value $2$ nhận trọng số $3/4$. Lấy trung bình hai đầu ra sẽ được $1$, vì cách đó coi hai khối nặng như nhau.

Q: Hai khối có mốc $m$ khác nhau. Phải làm gì trước khi cộng $l$ và $u$?
A) Không cần gì, cứ cộng thẳng
B) Chia từng khối ra đầu ra riêng rồi lấy trung bình
C) Cập nhật $m$ thành số lớn hơn, giữ nguyên $l$ và $u$
*D) Nhân cả $l$ và $u$ của mỗi khối với hệ số quy về mốc chung
E: Mỗi bộ ba được đo so với mốc riêng. Chỉ đổi mốc mà không quy đổi thì số cũ và số mới lệch đơn vị.

Q: FlashAttention được gọi là chính xác. Kết quả của nó có giống từng bit với mọi cách cài attention đầy đủ không?
*A) Không, vì thứ tự cộng khác nhau cho sai số làm tròn khác nhau
B) Có, với mọi kiểu số
C) Có, miễn là tắt dropout
D) Có, miễn là shape giống nhau
E: Chính xác ở đây là tính cùng một hàm toán học, không dùng xấp xỉ. Phép cộng trên máy không hoàn toàn kết hợp nên vài bit cuối vẫn có thể khác.

Q: Chia khối có biến attention đầy đủ thành thuật toán tuyến tính theo độ dài không?
A) Có, vì mỗi khối có kích thước cố định
*B) Không, vì mọi cặp query–key vẫn được tính
C) Có, nếu dùng thêm GQA
D) Có, nếu không trả về bản đồ attention
E: Chia khối tránh phải lưu và đọc ghi cả ma trận. Số cặp cần tính vẫn tăng theo bình phương.

Q: Chia các query thành 16 khối. Bộ nhớ chứa điểm attention và số phép nhân thay đổi ra sao?
*A) Bộ nhớ giảm 16 lần, số phép nhân giữ nguyên
B) Cả hai cùng giảm 16 lần
C) Bộ nhớ giữ nguyên, số phép nhân giảm 16 lần
D) Cả hai đều giữ nguyên
E: Ta vẫn tính đủ từng ấy điểm số, chỉ là không giữ tất cả cùng một lúc.
[[/]]
