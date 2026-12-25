@lesson tk-unigram | TK3 | Unigram Tokenization: Viterbi, Evidence, Sampling & Token/Text Likelihood
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.p.p.h3.p.p.h3.p.p.formula.p.p.h3.p.p.h3.p.code.summary.reflist.p.quiz
@title
Unigram: khi mỗi cách cắt câu có một xác suất
@short
Unigram và xác suất cách cắt
@lede
Cùng một chuỗi chữ có thể cắt thành token theo nhiều cách. Nên chọn cách tốt nhất, cộng hết mọi cách, hay bốc ngẫu nhiên một cách? Ba lựa chọn cho ba con số khác nhau, và nhầm chúng với nhau là lỗi rất hay gặp.
@studio
- Dùng chuỗi "ab" để giải thích cho một bạn: chọn cách cắt tốt nhất, cộng mọi cách cắt và lấy mẫu một cách cắt khác nhau ra sao? Rồi cho biết vì sao xác suất của một dãy token chưa phải là xác suất của đoạn văn bản.
- Tự dựng công thức quy hoạch động cho tổng và cho cực đại. Kiểm tra bằng số: xác suất hậu nghiệm $81/121$, xác suất văn bản $0{,}5$ và $0{,}72135$ bit trên byte.
- Hai nhóm so hai mô hình dùng hai tokenizer khác nhau. Viết ra danh sách những điều họ phải thống nhất trước: văn bản, ngữ cảnh, token kết thúc, cách giải mã và đơn vị. Bỏ sót mục nào thì kết luận dễ sai nhất?
@body

[[0 meaning]]
.why BPE cho mỗi câu đúng một cách cắt. Unigram nhìn khác: mọi cách cắt đều có thể, mỗi cách có một trọng số. Cách nhìn này giúp bạn hiểu lấy mẫu cách cắt để làm giàu dữ liệu, và hiểu vì sao loss trên token chưa phải là xác suất của văn bản.
.learn
- Tính tổng trọng số, xác suất hậu nghiệm và cách cắt tốt nhất bằng quy hoạch động.
- Phân biệt lấy mẫu một cách cắt với lấy mẫu một câu trả lời từ mô hình.
- Tính được xác suất của một dãy token và xác suất của văn bản, rồi thấy chúng khác nhau.
- Báo cáo bit trên byte kèm đủ điều kiện để người khác so sánh được.
.pre TK2 cho cách cắt duy nhất của BPE để đối chiếu, TK1 cho đơn vị byte. F1 về Bayes, F2 về log, nat và bit. CL3 đã dùng đúng cặp phép tính ở đây: cộng mọi đường, hoặc giữ đường tốt nhất.
.next EM1 về từ điển và bảng embedding, KD4 về chấm điểm khi hai tokenizer khác nhau, F8 về đơn vị đánh giá.
[[/]]

## TK3.1 | Một chuỗi, nhiều cách cắt

Ở TK2, BPE đi theo một danh sách quy tắc và luôn ra đúng một kết quả. Unigram bắt đầu từ câu hỏi khác: nếu mỗi mảnh trong từ điển có một xác suất, cách cắt nào hợp lý hơn?

Gọi $q(v)>0$ là xác suất của mảnh $v$, tổng trên cả từ điển bằng 1. Một cách cắt $z=(z_1,\dots,z_m)$ ghép lại thành văn bản $x$ có trọng số là tích các mảnh:

$$w(z)=\prod_i q(z_i)$$

Gọi $S(x)$ là tập mọi cách cắt của $x$. Từ đây ta làm được ba việc:

- **Chọn** cách có $w(z)$ lớn nhất.
- **Cộng** mọi cách lại, được $Z(x)=\sum_{z\in S(x)}w(z)$, gọi là evidence của $x$.
- **Lấy mẫu** một cách theo xác suất hậu nghiệm $w(z)/Z(x)$, tức phần của cách ấy trong tổng.

HMM ở [CL3](lesson:cl-hmm) cũng giấu một thứ, là chuỗi trạng thái của cỗ máy. Ở đây thứ bị giấu là đường cắt, còn chữ thì ai cũng thấy.

Các xác suất $q$ này chỉ phục vụ việc cắt câu. Chúng chưa phải là một mô hình ngôn ngữ: không có token kết thúc, cũng không nói câu nào tự nhiên hơn câu nào.

[[4 anim]]
% scene=tokentree id=anim-tk-unigram-1
.lens Cây này vẽ các từ nối tiếp nhau, nhưng cách tính y hệt cho các mảnh: nhân dọc theo từng đường rồi so. Đường mở đầu mạnh nhất có thắng không?
[[/]]

[[5 conceptlab]]
% model=bpe id=tk-unigram-lab-1
.lens Ôn lại BPE để so sánh: mỗi số lần gộp cho đúng một cách cắt. Vừa kéo vừa nghĩ xem "abab" còn những cách cắt nào mà BPE không nhắc tới.
[[/]]

## TK3.2 | Tính tay cho chuỗi "ab"

Từ điển có ba mảnh: "a" với xác suất $0{,}45$, "b" với $0{,}45$ và "ab" với $0{,}10$. Chuỗi "ab" cắt được hai cách:

- $[\text{ab}]$ có trọng số $0{,}10$;
- $[\text{a},\text{b}]$ có trọng số $0{,}45\times0{,}45=0{,}2025$.

Cách thứ hai thắng, dù dùng nhiều token hơn. Trực giác "cắt càng ít mảnh càng tốt" không đúng ở đây, vì ta đang so tích xác suất. Evidence là $Z=0{,}3025$, và xác suất hậu nghiệm của $[\text{a},\text{b}]$ là $0{,}2025/0{,}3025=81/121\approx0{,}6694$.

Với chuỗi dài, số cách cắt tăng theo cấp số nhân nên không thể liệt kê. May là ta không cần. Gọi $F_j$ là tổng trọng số của mọi cách cắt cho $j$ ký tự đầu. Mảnh cuối cùng phải là một mảnh $v$ nào đó kết thúc tại $j$. Bỏ nó đi, phần còn lại là một đoạn ngắn hơn, và tổng của đoạn ấy ta đã tính rồi.

[[9 formula]]
% công thức (giữ nguyên): F_j=\sum_{v:\,x_{j-|v|:j}=v}F_{j-|v|}q(v),\qquad F_0=1
.cap Muốn tới vị trí $j$, xét mọi mảnh có thể là mảnh cuối, lấy tổng đã có ở chỗ nó bắt đầu nhân với xác suất của nó, rồi cộng lại.
[[/]]

:::slow Điền các ô $F_j$ cho "ab" thì trông ra sao?
Bắt đầu với $F_0=1$, vì chưa cắt gì thì chưa nhân gì. Ô $F_1$ chỉ có một đường tới: mảnh "a", nên $F_1=1\times0{,}45=0{,}45$. Ô $F_2$ có hai đường. Mảnh cuối là "b" thì đi từ $F_1$, góp $0{,}45\times0{,}45=0{,}2025$. Mảnh cuối là "ab" thì đi thẳng từ $F_0$, góp $1\times0{,}10$. Cộng lại được $0{,}3025$, đúng bằng evidence vừa liệt kê. Chuỗi dài thêm một chữ thì thêm một ô, và ô ấy chỉ nhìn lại vài ô ngay trước.
:::

Đây là phép forward của CL3. Ở đó ta gộp mọi câu chuyện cùng dừng ở một trạng thái, ở đây ta gộp mọi cách cắt cùng dừng ở một vị trí.

Thay dấu tổng bằng cực đại, ta được thuật toán **Viterbi** tìm cách cắt tốt nhất. Chỉ cần nhớ thêm tại mỗi vị trí mảnh nào đã thắng để lần ngược lại. Với văn bản dài, tích của nhiều số nhỏ sẽ bị làm tròn về 0, nên người ta tính bằng logarit. Và nhớ dùng thống nhất một đơn vị vị trí, byte hoặc mã ký tự, như TK1 đã nhắc.

Tới đây các $q(v)$ được cho sẵn. Muốn học chúng từ kho chữ, bài báo của Kudo dùng thuật toán EM. Với chuỗi "ab", ta không biết nó "thật ra" được cắt thế nào, nên đếm theo tỉ lệ. Cách $[\text{a},\text{b}]$ chiếm $81/121$, vậy mảnh "a" được tính $81/121$ lần và "b" cũng thế. Cách $[\text{ab}]$ chiếm phần còn lại, nên mảnh "ab" được $40/121$ lần. Cộng cả ba, trung bình chuỗi này gồm $202/121\approx1{,}6694$ mảnh.

Lấy các số đếm lẻ ấy trên toàn kho chữ để ước lượng lại $q$, rồi lặp. Bảng trách nhiệm ở CL2 và các số đếm kỳ vọng của Baum–Welch ở CL3 cũng làm đúng việc này: không biết đáp án thì chia một lần đếm cho nhiều khả năng, theo xác suất của từng khả năng.

Huấn luyện thật còn phải chọn mảnh nào ở lại từ điển, nên phức tạp hơn ví dụ này. Cũng đừng quên SentencePiece là bộ công cụ hỗ trợ cả BPE lẫn Unigram với nhiều cấu hình, nên hai file SentencePiece khác nhau có thể cắt khác nhau.

## TK3.3 | Bốc ngẫu nhiên một cách cắt để làm gì?

Còn việc thứ ba, lấy mẫu. Nếu lúc nào cũng thấy một cách cắt duy nhất, mô hình có thể lúng túng khi gặp một từ bị cắt khác đi vì lỗi gõ. Kudo đề xuất *subword regularization*: mỗi lần đọc một câu, lấy mẫu một cách cắt theo xác suất hậu nghiệm, có thể làm phân phối nhọn hoặc bẹt hơn. Bài báo đánh giá ý tưởng này trên dịch máy, nên với nhiệm vụ của bạn thì cần thử lại. Lúc dùng mô hình, ta cũng không bắt buộc phải cắt ngẫu nhiên. Nếu làm, hãy lưu phiên bản tokenizer, quy tắc lấy mẫu và seed.

Có hai chỗ dễ lẫn. Thứ nhất, lấy mẫu một *cách cắt* cho văn bản có sẵn khác hẳn lấy mẫu một *câu trả lời* từ mô hình: một bên chữ đã cố định, một bên chữ chưa có.

Thứ hai, trung bình của $-\log$ xác suất trên các cách cắt nói chung không bằng $-\log$ của tổng xác suất, vì logarit không phải hàm tuyến tính. Do đó loss tính trên một cách cắt vừa bốc được chưa phải là loss chính xác của văn bản. CL2 vấp đúng chỗ này khi logarit đứng ngoài một tổng, và EM là cách đi vòng.

## TK3.4 | Xác suất của dãy token và xác suất của văn bản

Nãy giờ xác suất là của tokenizer. Đổi sang xác suất của mô hình ngôn ngữ, câu hỏi "một cách cắt hay mọi cách cắt" quay lại nguyên vẹn. Đưa một văn bản cho mô hình chấm, tokenizer chọn một cách cắt gọi là cách cắt chuẩn, và ta tính xác suất của đúng dãy token ấy. Nhưng mô hình sinh ra từng token, nên nó cũng có thể viết ra cùng đoạn chữ bằng một dãy token *khác*.

Gọi $E(x)$ là cách cắt chuẩn, kể cả token kết thúc nếu có, và $D(z)$ là phép giải mã. Xác suất mô hình viết ra đúng văn bản $x$ phải cộng mọi dãy giải mã thành $x$. Mỗi dãy ở đây đều đã kết thúc; đừng cộng lẫn một đoạn còn dở dang vào.

[[18 formula]]
% công thức (giữ nguyên): P_\theta(D(Z)=x)=\sum_{z:\,D(z)=x}P_\theta(z)\ \ge\ P_\theta(E(x))
.cap Cách cắt chuẩn chỉ là một số hạng trong tổng, nên xác suất của nó không bao giờ vượt quá xác suất của văn bản. Bất đẳng thức cần giải mã $E(x)$ ra lại đúng $x$.
[[/]]

Lấy một ví dụ, với một tokenizer khác mục trước. Cách cắt chuẩn là $[\text{ab},\text{EOS}]$, mô hình cho nó xác suất $0{,}3$. Dãy $[\text{a},\text{b},\text{EOS}]$ có xác suất $0{,}2$ và cũng giải mã thành "ab". Nếu chỉ có hai dãy đó thì:

- xác suất văn bản: $0{,}3+0{,}2=0{,}5$;
- loss của cách cắt chuẩn: $-\ln0{,}3\approx1{,}2040$;
- loss của văn bản: $-\ln0{,}5\approx0{,}6931$.

Chênh lệch ở mô hình thật có thể nhỏ hơn nhiều; các con số trên chọn cho dễ thấy. Nếu khâu chuẩn hóa làm mất thông tin, "văn bản" ở đây phải hiểu là văn bản sau chuẩn hóa.

Ta không phải bỏ cách tính loss thông thường vì chuyện này. Loss trên cách cắt chuẩn vẫn là một chỉ số tốt để huấn luyện và theo dõi. Chỉ cần gọi đúng tên nó, và nhớ rằng khi đổi tokenizer thì cách cắt chuẩn cũng đổi theo.

:::far Loss quen thuộc là một cái cận của biến ẩn
IT6 có một biến ẩn $z$ và một lời đoán về nó; đoán chưa trúng thì loss tính ra lớn hơn $-\log$ evidence. Ở đây $z$ là dãy token, còn lời đoán là "chắc chắn cắt theo cách chuẩn". Khoảng hở bằng $-\ln$ của xác suất hậu nghiệm mà cách chuẩn thật sự có. Kiểm lại bằng số: cách chuẩn chiếm $0{,}3/0{,}5=0{,}6$, và $-\ln0{,}6\approx0{,}51$, đúng bằng $1{,}2040-0{,}6931$. Mô hình càng dồn xác suất vào cách chuẩn, khoảng hở càng khép lại.
:::

## TK3.5 | Đổi sang bit trên byte để so sánh

Loss trên mỗi token không so được giữa hai tokenizer, vì cùng một đoạn văn, bên nhiều bên ít token. Số byte thì cố định, nên ta chia cho số byte, đúng như phép đổi đơn vị ở cuối B2:

$$\text{BPB}=\frac{\text{tổng loss tính bằng nat}}{N_{\text{byte}}\cdot\ln2}$$

Ví dụ 10 nat trên 20 byte cho khoảng $0{,}72135$ bit trên byte.

Phép chia này chỉ chữa được chuyện đơn vị. Để so cho công bằng, hai bên còn phải dùng cùng văn bản, cùng quy tắc chuẩn hóa, cùng độ dài ngữ cảnh và cùng cách tính token kết thúc. Chấm cả tài liệu một lượt và chấm từng đoạn rời cũng cho kết quả khác. Và nó vẫn chỉ xét cách cắt chuẩn, chưa cộng các dãy khác như ở mục trên.

Còn một cái bẫy: tokenizer bỏ dấu hoặc gộp khoảng trắng sẽ "nén" rất đẹp, vì nó đã vứt bớt thứ phải dự đoán. Với tiếng Việt hay mã nguồn, đó là đổi đề bài. Vì vậy khi chọn tokenizer, hãy báo cả chi phí lẫn chất lượng trên nhiệm vụ, và giữ bộ kiểm tra tách khỏi văn bản dùng để chỉnh từ điển.

## TK3.6 | Ba câu hỏi nghe giống nhau

Lab tính evidence và cách cắt tốt nhất bằng quy hoạch động, rồi so xác suất dãy token với xác suất văn bản trên ví dụ vừa rồi. Nó không huấn luyện SentencePiece và cũng không gọi mô hình nào.

Sau khi chạy, bạn thử trả lời câu này bằng lời của mình: "ít token nhất", "cách cắt có trọng số lớn nhất" và "văn bản có xác suất lớn nhất" là ba câu hỏi khác nhau ở chỗ nào? Chuỗi "ab" trong bài đã cho hai câu đầu hai đáp án khác nhau, bạn có thể bắt đầu từ đó.

[[26 code]]
.title TK3 · Cộng mọi cách cắt và tìm cách cắt tốt nhất
.prompt Tính tay evidence và cách cắt tốt nhất của "ab" với ba xác suất trong bài. Sau đó tăng $q(\text{ab})$ lên và giảm đều hai mảnh kia: từ mức nào thì $[\text{ab}]$ bắt đầu thắng?
.explain Mã in evidence $0{,}3025$, cách cắt tốt nhất $[\text{a},\text{b}]$ có trọng số $0{,}2025$ và xác suất hậu nghiệm khoảng $0{,}6694$. Điểm hòa là nghiệm của $q(\text{ab})=\left(\frac{1-q(\text{ab})}{2}\right)^2$, tức khoảng $0{,}1716$. Mã nhân trực tiếp các xác suất nên chỉ hợp với chuỗi ngắn; chuỗi dài phải tính bằng logarit.
[[/]]

[[27 summary]]
.items
- Viterbi chọn một cách cắt có trọng số lớn nhất. Evidence cộng trọng số của mọi cách cắt.
- Xác suất của các mảnh chỉ dùng để cắt câu, chưa phải một mô hình ngôn ngữ biết sinh câu trọn vẹn.
- Bit trên byte đưa hai tokenizer về cùng đơn vị, nhưng không cộng thay bạn các dãy token khác nhau và cũng không sửa được khác biệt về dữ liệu hay ngữ cảnh.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Chuyện dãy nào đã kết thúc, dãy nào còn dở hay bị cắt vì quá dài được bàn kỹ ở [SD1](lesson:sd-sequences). Còn [SD8](lesson:sd-protocol) cho biết vì sao nên giữ đúng ID đã lấy mẫu và điểm số của chúng, trước khi văn bản được giải mã và dọn dẹp.

[[30 quiz]]
.qs
Q: $q(\text{a})=q(\text{b})=0{,}45$ và $q(\text{ab})=0{,}1$. Với chuỗi "ab", evidence và cách cắt tốt nhất là gì?
A) $0{,}1$ và $[\text{ab}]$
B) $0{,}2025$ và $[\text{ab}]$
*C) $0{,}3025$ và $[\text{a},\text{b}]$
D) $1$ và $[\text{a},\text{b}]$
E: Hai trọng số là $0{,}1$ và $0{,}2025$. Evidence là tổng của chúng, còn cách cắt tốt nhất là cách có trọng số lớn hơn.

Q: Cách cắt chuẩn có xác suất $0{,}3$. Một dãy token khác, giải mã ra cùng văn bản $x$, có xác suất $0{,}2$. Nếu chỉ có hai dãy ấy cho $x$, xác suất của văn bản là bao nhiêu?
A) $0{,}3$
B) $0{,}2$
C) $0{,}06$
*D) $0{,}5$
E: Hai dãy token là hai sự kiện không thể cùng xảy ra, và sự kiện nào cũng cho ra văn bản $x$. Vì vậy ta cộng chứ không nhân.

Q: Lấy mẫu một cách cắt cho văn bản có sẵn có phải là lấy mẫu một câu trả lời từ mô hình không?
*A) Không, một bên chữ đã cố định, một bên chữ chưa có
B) Có, vì cả hai đều tạo ra token
C) Có, nếu dùng cùng seed
D) Không, vì cách cắt không bao giờ được lấy mẫu
E: Lấy mẫu cách cắt dùng phân phối của tokenizer để làm giàu dữ liệu huấn luyện. Lấy mẫu câu trả lời dùng phân phối của mô hình ngôn ngữ. Khi ghi chép, hãy ghi riêng thiết lập của hai bên.

Q: Đổi loss trên token sang bit trên byte giải quyết được chuyện gì?
A) Mọi khác biệt về bộ dữ liệu
*B) Khác biệt về đơn vị khi hai tokenizer cắt ra số token khác nhau
C) Mọi bước chuẩn hóa ẩn
D) Tự tính luôn xác suất chính xác của văn bản
E: Mẫu số bây giờ là số byte, giống nhau cho cả hai bên. Văn bản, ngữ cảnh, token kết thúc và cách cắt chuẩn vẫn phải do bạn giữ cho khớp.
[[/]]
