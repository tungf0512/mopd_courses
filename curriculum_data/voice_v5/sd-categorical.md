@lesson sd-categorical | SD2 | Một Bước Lấy Mẫu: Categorical, Inverse CDF, Gumbel-max & Random State
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Gieo một token: máy tính tung con xúc xắc lệch như thế nào?
@short
Gieo một token
@lede
Mô hình bảo ba token có xác suất 20%, 30% và 50%. Máy tính chỉ biết tạo ra một con số ngẫu nhiên giữa 0 và 1. Làm sao biến con số ấy thành một token, đúng theo tỉ lệ? Có hai cách, và cả hai đều đẹp.
@studio
- Một bạn đọc tên hàm `torch.multinomial` và đoán nó trả về số lần mỗi token xuất hiện. Hãy giải thích cho bạn ấy sự khác nhau giữa một chỉ số, một bảng đếm và hai lần bốc không hoàn lại.
- Vẽ đoạn thẳng từ 0 tới 1 cho ba xác suất trong bài và chọn token cho từng số ngẫu nhiên cho trước. Sau đó tự suy ra tốc độ của từng người trong cuộc đua mũ.
- Viết bản mô tả cho một bộ lấy mẫu để người khác cài lại được: trọng số hợp lệ, cách xử lý điểm biên, có hoàn lại không, nhiễu co giãn ra sao, hòa thì chọn ai, trạng thái số ngẫu nhiên, và gradient được ước lượng bằng cách nào.
@body

[[0 meaning]]
.why Mỗi token mô hình viết ra đều qua một lần gieo. Biết bên trong lần gieo ấy có gì, bạn sẽ đọc được tài liệu thư viện, hiểu vì sao cùng seed mà ra chữ khác, và không đặt temperature nhầm chỗ.
.learn
- Chia đoạn từ 0 tới 1 thành các khoảng đúng bằng xác suất, và xử lý đúng các điểm biên.
- Phân biệt một lần chọn, bảng đếm sau nhiều lần chọn, và bốc có hay không hoàn lại.
- Hiểu mẹo Gumbel-max qua một cuộc đua, và biết đặt temperature vào đâu.
- Phân biệt chọn rời rạc với bản xấp xỉ mềm, và "cùng phân phối" với "chạy lại ra y hệt".
.pre SD1 về phân phối $q$ ở mỗi bước, PB1 và PB3 về xác suất có điều kiện và biến liên tục, F2 về softmax, CA3 về các cách lấy gradient qua phép gieo.
.next SD3 nắn phân phối trước khi gieo. SD6 gieo nhiều câu độc lập rồi chọn. SD8 ghi lại những gì cần để tính lại được lần gieo.
[[/]]

## SD2.1 | Chọn một, theo trọng số

Trong túi có bi đỏ, bi xanh, bi vàng với số lượng khác nhau, nhắm mắt bốc một viên. Đó là phân phối categorical. Ta không cần xác suất đã chuẩn hóa, chỉ cần các trọng số $w_i$ không âm, rồi $p_i=w_i/\sum_j w_j$. Điều kiện là mọi trọng số hữu hạn và tổng phải dương.

Gặp số âm, NaN, vô hạn hoặc tổng bằng 0, chương trình nên dừng lại và báo. Nếu cứ cho qua, bạn sẽ giấu mất một lỗi thật ở phía trước, chẳng hạn logit hỏng hoặc mặt nạ đã chặn hết mọi token.

Kết quả của một lần bốc là *một chỉ số*. Trong sách xác suất, từ "multinomial" lại thường chỉ một *bảng đếm*: bốc $N$ lần độc lập thì mỗi loại ra mấy lần. Vì thế tên hàm `torch.multinomial` dễ gây hiểu lầm. Theo tài liệu PyTorch 2.15, hàm này trả về các chỉ số được chọn từ từng hàng trọng số, không trả bảng đếm. Gặp một API lạ, hãy đọc kiểu trả về và quy định có hoàn lại hay không trước khi tin vào cái tên.

[[4 anim]]
% scene=cdfsample id=anim-sd-categorical-1
.lens Giữ nguyên sáu số ngẫu nhiên, chỉ đổi temperature. Lần chọn nào đổi token, và vì sao đúng những lần ấy?
[[/]]

[[5 conceptlab]]
% model=softmax id=sd-categorical-lab-1
.lens Giữ nguyên các logit, đổi temperature. Thứ hạng có đổi không? Xác suất thì sao?
[[/]]

## SD2.2 | Cách thứ nhất: ném phi tiêu vào một đoạn thẳng

Máy tính không có túi bi, nó chỉ có một hàm trả về số ngẫu nhiên giữa 0 và 1. Lấy một đoạn dài đúng 1 và chia nó theo xác suất $(0{,}2;\ 0{,}3;\ 0{,}5)$. Token thứ nhất nhận khoảng $[0;\ 0{,}2)$, token thứ hai nhận $[0{,}2;\ 0{,}5)$, token thứ ba nhận $[0{,}5;\ 1)$. Giờ ném một phi tiêu rơi đều vào đoạn ấy, gọi vị trí là $u$. Rơi vào khoảng nào thì chọn token đó. Khoảng dài gấp đôi thì trúng nhiều gấp đôi, nên xác suất chọn đúng bằng độ dài khoảng.

Thử vài số: $u=0{,}1$ chọn token thứ nhất, $u=0{,}25$ chọn token thứ hai, $u=0{,}9$ chọn token thứ ba. Các mốc $0{,}2$; $0{,}5$; $1$ chính là xác suất cộng dồn (CDF), và cách này có tên là nghịch đảo CDF.

Khi phi tiêu rơi đúng vạch $0{,}2$, theo quy ước ở trên vạch thuộc về khoảng bên phải, nên ta chọn token thứ hai. Trên giấy, một điểm đơn lẻ có xác suất 0, chẳng cần bận tâm. Trên máy tính thì cần. Số ngẫu nhiên chỉ có hữu hạn giá trị, và tổng cộng dồn có thể dừng ở $0{,}9999999$ thay vì 1. Mã phải dùng một kiểu so sánh thống nhất và có cách xử lý phần cuối.

Lỗi kinh điển là viết $\le$ thay cho $<$: khi $u=0$, một token có trọng số 0 bỗng được chọn.

## SD2.3 | Bốc hai lần, có bỏ lại vào túi không?

Một câu văn cần hàng trăm lần gieo, nên phải nói rõ các lần ấy liên quan với nhau thế nào. Hai token $A$ và $B$, mỗi token xác suất $0{,}5$. Bốc hai lần độc lập, ta có bốn khả năng $AA$, $AB$, $BA$, $BB$, mỗi khả năng $0{,}25$. Nếu bốc không hoàn lại, $AA$ và $BB$ không thể xảy ra. Đó đã là một phân phối khác.

Khi mô hình viết văn bản, mỗi bước có một phân phối mới dựa trên phần đã viết. Chữ $A$ vừa dùng không biến mất khỏi túi. Muốn cấm lặp, bạn phải thêm ràng buộc ấy một cách có chủ đích.

Cũng đừng lẫn "bốc nhiều token từ một hàng xác suất" với "sinh nhiều câu trả lời". Trong một câu, bước sau phụ thuộc bước trước. Nhiều câu độc lập thì cùng xuất phát từ một prompt, cùng một $q$, nhưng mỗi câu phải dùng dòng số ngẫu nhiên riêng. Đặt lại cùng một seed trước mỗi câu, bạn có thể nhận mười bản sao của một câu và tưởng mình có mười ý kiến. [SD6](lesson:sd-decisions) cần đúng giả định độc lập này khi bàn về bỏ phiếu và pass@k.

## SD2.4 | Cách thứ hai: cho các token chạy đua

Cách thứ hai làm thẳng trên logit, khỏi cần tính softmax hay xác suất cộng dồn. Ta cộng cho mỗi token một lượng nhiễu ngẫu nhiên rồi chọn token điểm cao nhất. Lấy $U_i$ phân phối đều trong khoảng từ 0 tới 1, độc lập với nhau, đặt $G_i=-\log(-\log U_i)$, gọi là nhiễu Gumbel, rồi chọn $\arg\max_i(z_i+G_i)$, tức chỉ số có tổng lớn nhất. Nghe như phép thuật: cộng nhiễu, lấy lớn nhất, và kết quả đúng bằng gieo từ softmax của $z$.

Một cuộc đua sẽ giải thích vì sao. Đặt $E_i=-\log U_i$, đây là thời gian chờ có phân phối mũ với tốc độ 1. Cho token $i$ thời gian về đích là $E_i/\exp(z_i)$, tức là nó chạy với tốc độ $\exp(z_i)$. Với các thời gian chờ kiểu mũ, xác suất về nhất tỉ lệ với tốc độ, nên bằng $\exp(z_i)/\sum_j\exp(z_j)$, đúng là softmax.

Còn phải nối thời gian với điểm số. Lấy $-\log$ của thời gian về đích: $-\log E_i+z_i$, mà $-\log E_i$ chính là $G_i$, nên ta được $z_i+G_i$. Dấu trừ đảo thứ tự, vì vậy về sớm nhất cũng là có điểm lớn nhất.

:::slow Vì sao xác suất về nhất tỉ lệ với tốc độ?
Cho $A$ chạy tốc độ $1$, $B$ tốc độ $3$. Thay $B$ bằng một đội ba người, ai cũng tốc độ $1$, và tính giờ của đội theo người về đầu tiên. Với thời gian chờ kiểu mũ, đội ấy cư xử y hệt một người tốc độ $3$: ba cái chuông cùng chờ reo thì tiếng reo đầu tiên tới nhanh gấp ba. Giờ sân có bốn người giống hệt nhau, mỗi người về nhất với xác suất $1/4$. $A$ thắng $1/4$, đội $B$ thắng $3/4$.
:::

Muốn gieo theo temperature $\tau>0$ thì chia *logit*, không chia nhiễu: $\arg\max_i(z_i/\tau+G_i)$. Viết cách khác là $\arg\max_i(z_i+\tau G_i)$, nghĩa là temperature chỉnh độ mạnh của nhiễu so với logit.

Rất nhiều người viết nhầm thành $\arg\max_i\,(z_i+G_i)/\tau$. Chia cả hai cho cùng một số dương thì người đứng đầu vẫn là người ấy, nên $\tau$ chẳng làm gì cả. Nhầm lẫn này hay đến từ việc trộn temperature của phép lấy mẫu với temperature của bản xấp xỉ mềm ở mục sau.

:::far Người chấm so hai câu cũng là một cuộc đua hai người
Cho hai câu trả lời có điểm $r_A$ và $r_B$, cộng nhiễu Gumbel vào mỗi điểm rồi chọn bên cao hơn. Theo công thức vừa rồi, $A$ thắng với xác suất $e^{r_A}/(e^{r_A}+e^{r_B})$. Chia tử và mẫu cho $e^{r_A}$ thì được sigmoid của $r_A-r_B$, đúng là mô hình Bradley–Terry mà [HF2](lesson:hf-reward) dùng để học điểm từ các cặp so sánh. Có thể hình dung người chấm nhìn đúng điểm nhưng mỗi lần nhìn lại rung tay một chút.
:::

## SD2.5 | Gumbel-max có giúp lan truyền gradient không?

Tên "Gumbel" xuất hiện nhiều trong các bài báo về đạo hàm, nên dễ nghĩ rằng cứ cộng nhiễu Gumbel là đạo hàm được qua bước chọn. Hãy thử nhích một logit lên một chút xíu. Với cùng bộ nhiễu, token thắng cuộc gần như luôn giữ nguyên, nên kết quả không đổi và đạo hàm bằng 0. Thỉnh thoảng nó nhảy hẳn sang token khác. Một hàm bậc thang như vậy không cho đạo hàm có ích.

Gumbel-softmax sửa bằng cách thay phép chọn cứng bằng softmax, cho ra một vectơ mềm, với temperature riêng của nó. Temperature này càng nhỏ thì vectơ càng giống one-hot (một số 1, còn lại toàn 0), nhưng chừng nào nó còn dương thì vectơ ấy vẫn chưa phải là hành động rời rạc thật. Cách "straight-through", tức là chọn cứng ở lượt đi và dùng gradient mềm ở lượt về, lại là một bộ ước lượng khác nữa.

Trong RL, ta thường đi đường khác: gradient theo điểm số (score function) không cần đạo hàm qua token được chọn. [CA3](lesson:ca-expectations) và [PG1](lesson:pg-surrogate) suy ra cách ấy. Vì thế, thấy có nhiễu Gumbel trong công thức, bạn đừng vội coi gradient là không lệch hay bỏ qua phần tính toán của policy gradient.

## SD2.6 | Cùng seed mà ra chữ khác

Viết hai bộ lấy mẫu, một bộ ném phi tiêu, một bộ chạy đua. Đặt cùng seed. Chúng cho hai token khác nhau, mà cả hai đều đúng. Bộ thứ nhất dùng một số ngẫu nhiên mỗi bước, bộ thứ hai dùng một số cho mỗi token. Thứ tự batch, số lần gieo trước đó, thiết bị và phần mềm chạy cũng có thể làm lệch dòng số.

Muốn lặp lại y hệt, hãy ghi bộ sinh số ngẫu nhiên cùng trạng thái hoặc quy tắc seed, thuật toán, cách xử lý khi hòa và môi trường chạy. Còn nếu chỉ cần cùng *phân phối* thì không ai đòi hai lần chạy phải khớp từng token.

Ngay cả việc sắp xếp lại cũng đủ gây khác biệt. Đảo thứ tự token và mang trọng số đi theo, xác suất của từng token vẫn như cũ. Nhưng các khoảng trên đoạn thẳng đã đổi chỗ, nên cùng một $u$ có thể trúng token khác. Một lần dọn mã, thêm bước sắp xếp hay đổi cách ghép batch, vì thế có thể làm chữ ra khác mà phân phối vẫn đúng.

Lab bên dưới dùng các số $u$ cho sẵn để bạn dò từng bước, không gieo ngẫu nhiên và không đo tần suất. Hãy tính tay trước rồi so. Thử thêm một token có trọng số 0 và giải thích vì sao nó không bao giờ thắng.

Rồi nghĩ tiếp: nếu ai đó đề nghị bốc không hoàn lại dọc theo một câu để văn bản đa dạng hơn, bạn sẽ nói gì? [SD3](lesson:sd-transforms) lùi lại một bước, xem phân phối được nhào nặn thế nào trước khi gieo.

[[22 code]]
.title SD2 · Hai cách gieo với số ngẫu nhiên cho sẵn
.prompt Với trọng số $(1/5;\ 3/10;\ 1/2)$, đoán token được chọn cho $u$ bằng $0$; $0{,}1$; $0{,}2$; $0{,}25$; $0{,}9$. Để ý vạch $0{,}2$. Sau đó tính điểm Gumbel cho ba logit với bộ nhiễu cố định ở temperature $0{,}5$; $1$; $2$, và đoán xem token thắng có đổi không.
.explain Token có trọng số 0 không được chọn dù $u=0$, vì mã dùng dấu $<$. Ở phần Gumbel, cả ba temperature cùng chọn token cuối, do nó vừa có logit cao nhất vừa gặp nhiễu lớn nhất. Đó là kết quả của một bộ nhiễu cố định, chưa phải tần suất. Muốn thấy temperature có tác dụng, hãy thử bộ $u$ khác.
[[/]]

## SD2.7 | Một phần nghìn có hiếm không?

Biết gieo một lần rồi, ta quay lại cả câu với hàng trăm lần gieo. Một token có xác suất $0{,}001$ ở mỗi bước, nghe như chẳng bao giờ gặp. Cho mô hình viết 1000 token, giả sử các bước độc lập và xác suất không đổi. Xác suất không gặp lần nào là $0{,}999^{1000}\approx0{,}368$, nên xác suất gặp ít nhất một lần là $1-0{,}999^{1000}\approx0{,}632$. Hiếm ở một bước đã thành chuyện thường ở một câu dài. Phép tính này giống hệt $0{,}99^{300}$ ở SD1.7, chỉ đổi "chưa gặp EOS" thành "chưa gặp token hiếm".

Bây giờ thay "một token" bằng cả cái đuôi gồm những token vô lý, tổng cộng $0{,}5\%$ mỗi bước. Câu 20 token dính ít nhất một token vô lý với xác suất khoảng $9{,}5\%$. Câu 1000 token thì $99{,}3\%$. Đó là lý do người ta cắt đuôi bằng top-p hoặc min-p khi viết dài.

Còn một chỗ dễ nhầm nữa. Trong 1000 bước, trung bình token kia xuất hiện $1000\times0{,}001=1$ lần. Nghe như câu nào cũng có một lần, nhưng ta vừa tính $36{,}8\%$ số câu không gặp lần nào. Những câu gặp hai, ba lần đã kéo trung bình lên.

[[27 summary]]
.items
- Chia đoạn từ 0 tới 1 thành các khoảng dài đúng bằng xác suất rồi ném một số ngẫu nhiên vào. Token có trọng số 0 không bao giờ được chọn nếu xử lý đúng điểm biên.
- Bốc không hoàn lại tạo ra một phân phối khác. Gumbel-max là cách gieo chính xác từ softmax, nhưng vẫn là phép chọn rời rạc nên không tự cho gradient.
- Hai bộ lấy mẫu có cùng phân phối vẫn có thể cho chữ khác nhau với cùng seed, vì chúng dùng số ngẫu nhiên theo cách khác nhau.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Xác suất là $(0{,}2;\ 0{,}3;\ 0{,}5)$, số ngẫu nhiên $u=0{,}25$, mỗi khoảng lấy đầu trái và bỏ đầu phải. Chỉ số nào được chọn, đếm từ 0?
A) 0
*B) 1
C) 2
D) Không chọn được
E: Các mốc cộng dồn là $0{,}2$; $0{,}5$; $1$. Số $0{,}25$ nằm trong khoảng $[0{,}2;\ 0{,}5)$, tức khoảng thứ hai, có chỉ số 1.

Q: Bốc hai lần độc lập, mỗi lần $A$ có xác suất $0{,}5$. Xác suất được $AA$ là bao nhiêu?
A) $0$
B) $0{,}5$
*C) $0{,}25$
D) $1$
E: Hai lần độc lập nên nhân: $0{,}5^2=0{,}25$. Nếu bốc không hoàn lại thì mới ra 0, và đó là phân phối khác.

Q: Muốn gieo từ softmax của $z/\tau$ bằng nhiễu Gumbel chuẩn $G$. Biểu thức nào đúng?
A) $\arg\max\,(z+G)/\tau$
B) $\arg\max\,(z+G)$ với mọi $\tau$
C) $\arg\max\,z/\tau$, không cần nhiễu
*D) $\arg\max\,(z/\tau+G)$
E: Chỉ logit được chia cho $\tau$, tương đương $\arg\max(z+\tau G)$. Nếu chia cả tổng thì người đứng đầu không đổi, và $\tau$ thành vô dụng.

Q: Gumbel-max có cho ta đạo hàm thông thường xuyên qua token được chọn không?
*A) Không, muốn vậy phải chọn thêm bản mềm hoặc straight-through
B) Có, và luôn không lệch
C) Có, nếu cố định seed
D) Có, nếu từ vựng đủ lớn
E: Nhích logit một chút thì token thắng thường giữ nguyên, nên đạo hàm bằng 0 gần như khắp nơi. Bản mềm và gradient theo điểm số là những cách làm khác.

Q: Một token có xác suất $0{,}001$ mỗi bước, sinh 1000 bước độc lập. Xác suất gặp nó ít nhất một lần là bao nhiêu?
*A) Khoảng $63\%$
B) Đúng $100\%$
C) $0{,}1\%$
D) Khoảng $37\%$
E: $1-0{,}999^{1000}\approx0{,}632$. Con số $37\%$ là xác suất *không* gặp lần nào.
[[/]]
