@lesson it-coding | IT1 | Information và Entropy: Surprisal, Units, Prefix Codes & Compression
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Thông tin và entropy: đo độ bất ngờ bằng bit
@short
Độ bất ngờ, entropy và mã hóa
@lede
"Mặt trời mọc ở hướng đông" chẳng cho bạn biết thêm gì. "Vé số nhà mình trúng giải nhất" thì cho rất nhiều. Làm sao biến cảm giác ấy thành một con số, và con số ấy liên quan gì tới việc nén một file?
@studio
- Lấy một biến có ba kết quả và giải thích bốn chuyện khác nhau: thông tin của một kết quả, độ bất ngờ, entropy của cả phân phối, và việc câu trả lời đúng hay sai.
- Với $p=(1/2;\,1/4;\,1/4)$, tự tính entropy $1{,}5$ bit, tổng Kraft bằng $1$, chi phí khi dùng nhầm phân phối đều, và phần hao tối đa mỗi ký hiệu khi mã theo khối.
- Bạn đọc thấy câu "entropy của mô hình là $2{,}1$". Hãy liệt kê những gì phải hỏi thêm trước khi tin con số ấy: biến nào, phân phối nào, cơ số log, loại mã, độ dài hay độ chính xác?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Entropy hay bị gọi mơ hồ là "lượng kiến thức" hoặc "độ thông minh". Bài này cho nó một nghĩa cụ thể có thể kiểm tra bằng tay: trung bình cần bao nhiêu bit để ghi lại kết quả của một biến ngẫu nhiên. Có nghĩa ấy rồi, bạn sẽ đọc loss của mô hình ngôn ngữ dễ hơn nhiều.
.learn
- Tính độ bất ngờ của một kết quả, entropy của một phân phối, và đổi giữa bit với nat.
- Giải thích vì sao phân phối đều có entropy lớn nhất trên một tập hữu hạn.
- Dựng một bộ mã nhỏ, kiểm tra bằng bất đẳng thức Kraft và chặn độ dài trung bình của nó.
- Phân biệt chi phí lý tưởng, độ dài mã thật, và chuyện nội dung có đúng hay không.
.pre F1 và PB1 về biến ngẫu nhiên và phân phối. F2 đã định nghĩa entropy, cross-entropy và KL; bài này cho chúng một nghĩa đếm được. TK3 ở phần sau tính tiếp trên văn bản thật.
.next IT2 xét nhiều biến cùng lúc; IT3 dùng log-loss để học; IT7 bàn về độ chính xác khi biến là số thực.
[[/]]

## IT1.1 | Bất ngờ bao nhiêu thì vừa?

Trước khi đo, phải biết đang đo cái gì. Ta cần một biến ngẫu nhiên và phân phối của nó: có những kết quả nào, mỗi kết quả xảy ra với xác suất bao nhiêu. Khi kết quả $x$ có xác suất $p(x)>0$ xảy ra, *độ bất ngờ* (surprisal) của nó là $-\log p(x)$. Kết quả chắc chắn có độ bất ngờ $0$; kết quả càng hiếm thì con số càng lớn.

Lý do chọn logarit thì F2 đã nói: hai kết quả độc lập có xác suất $p$ và $q$ cùng xảy ra với xác suất $pq$, còn độ bất ngờ ta muốn cộng lại, và $-\log(pq)=-\log p-\log q$ làm đúng việc đó. Bài này đi tìm xem con số ấy đếm cái gì.

Đơn vị phụ thuộc cơ số. Log cơ số $2$ cho *bit*, log tự nhiên cho *nat*, và $1$ nat bằng $1/\ln2\approx1{,}443$ bit. Chuyện này có hậu quả thật: nếu bạn chép hệ số phạt từ một bản cài đặt tính KL bằng nat sang bản tính bằng bit mà không đổi lại, mức phạt thực tế đã nặng lên $1{,}443$ lần.

Từ "thông tin" ở đây cũng hẹp hơn nghĩa đời thường. Một chuỗi ký tự gõ bừa rất bất ngờ và rất khó nén, nhưng không giúp ích gì cho ai. Độ bất ngờ chỉ cho biết mô hình xác suất ngạc nhiên cỡ nào, chưa nói nội dung quan trọng hay đúng.

[[5 anim]]
% scene=codelen id=anim-it-coding-1
.lens Mỗi lần rẽ nhánh tốn một bit. Từ nào hay gặp được đặt gần gốc cây, và vì sao làm vậy lại tiết kiệm?
[[/]]

[[6 conceptlab]]
% model=information id=it-coding-lab-1
.lens Giữ phân phối thật $p$, chỉ kéo phân phối mô hình $q$. Số nào đứng yên? Số nào tăng khi $q$ lệch xa $p$?
[[/]]

## IT1.2 | Entropy là trung bình, không phải của một lần quan sát

Độ bất ngờ thuộc về **một kết quả**. Để mô tả **cả phân phối**, ta lấy trung bình, mỗi kết quả góp theo xác suất của nó:

$$H(p)=-\sum_i p_i\log p_i$$

Kết quả có xác suất $0$ góp $0$, vì $x\log x$ tiến về $0$ khi $x$ tiến về $0$.

Lấy $p=(1/2;\,1/4;\,1/4)$. Độ bất ngờ của ba kết quả là $1$, $2$ và $2$ bit. Trung bình là $\tfrac12\cdot1+\tfrac14\cdot2+\tfrac14\cdot2=1{,}5$ bit. Để ý rằng không có kết quả nào cho đúng $1{,}5$ bit. Khi bạn thấy kết quả thứ hai và nhận $2$ bit, entropy của phân phối vẫn là $1{,}5$, giống như một học sinh được điểm 9 không làm điểm trung bình của lớp thành 9.

Entropy có thể nằm trong khoảng nào? Với $K$ kết quả, $0\le H(p)\le\log K$. Nó bằng $0$ khi một kết quả chắc chắn xảy ra, và bằng $\log K$ khi mọi kết quả ngang nhau. Cận trên suy ra nhanh từ KL. So $p$ với phân phối đều, nơi mọi xác suất bằng $1/K$: $D(p\Vert\text{đều})=\sum_i p_i\log(Kp_i)=\log K-H(p)$. KL không âm, nên $H(p)$ không vượt quá $\log K$.

Khi tính $K$, chỉ đếm những kết quả thật sự có thể xảy ra. Nếu từ điển có 1.000 token nhưng ngữ pháp chỉ cho phép 8 token, cận đúng là $\log 8$. Còn khi tập kết quả là vô hạn đếm được, cận này biến mất và entropy có thể vô hạn.

## IT1.3 | Biến entropy thành một bộ mã thật

Tới giờ entropy vẫn là một trung bình trên giấy. Ta gắn nó với việc cụ thể: gửi cho bạn bè một dãy kết quả bằng các bit $0$ và $1$, sao cho càng ngắn càng tốt.

Bộ mã cần thỏa một điều: khi các từ mã nối liền nhau, người nhận vẫn biết chỗ nào kết thúc. Cách đơn giản là không để từ mã nào là phần đầu của một từ mã khác. Bộ mã như vậy gọi là *mã tiền tố* (prefix code), và người nhận đọc từ trái sang phải là tách được ngay.

Yêu cầu ấy có giá của nó: không thể cho mọi kết quả từ mã ngắn. Nếu dùng từ mã "0" cho một kết quả, mọi từ mã bắt đầu bằng 0 đều bị khóa, tức mất nửa cây. **Bất đẳng thức Kraft** viết ngân sách này thành công thức: với độ dài $l_i$ là các số nguyên không âm, mã tiền tố tồn tại khi và chỉ khi $\sum_i 2^{-l_i}\le1$.

Trở lại $p=(1/2;\,1/4;\,1/4)$, chọn ba từ mã "0", "10", "11". Tổng Kraft là $\tfrac12+\tfrac14+\tfrac14=1$, vừa hết ngân sách. Độ dài trung bình là $\tfrac12\cdot1+\tfrac14\cdot2+\tfrac14\cdot2=1{,}5$ bit, bằng đúng entropy.

:::slow Vì sao từ mã ngắn lại đắt?
Giới hạn từ mã ở tối đa $3$ bit, ta có một cây với $8$ chiếc lá, từ 000 tới 111. Dùng "0" làm từ mã là khóa mọi lá bắt đầu bằng 0, tức $4$ lá. "10" khóa thêm $2$ lá, "11" khóa nốt $2$ lá cuối. Hết chỗ. Nếu tham lấy cả "0" lẫn "1", bạn cũng tiêu hết $8$ lá mà mới đặt tên được cho hai kết quả. Tổng Kraft chính là số lá bị khóa chia cho $8$.
:::

Kết quả đẹp như vậy vì các xác suất đều là lũy thừa của $1/2$, nên $-\log_2p_i$ ra số nguyên. Với xác suất $0{,}9$, độ bất ngờ là $0{,}15$ bit, mà không từ mã nào dài $0{,}15$ bit cả. Khi đó entropy là mức sàn cho độ dài trung bình, và mã từng ký hiệu thường phải nằm trên sàn một chút.

## IT1.4 | Cao hơn mức sàn bao nhiêu, và cách hạ xuống

"Một chút" là bao nhiêu? Gọi $L^*$ là độ dài trung bình nhỏ nhất của mã tiền tố nhị phân. Với tập hữu hạn ta có $H\le L^*<H+1$, trường hợp một kết quả chắc chắn thì xử lý riêng theo quy ước. Muốn đạt cận trên, chỉ cần làm tròn lên: cho kết quả $i$ từ mã dài $\lceil-\log_2p_i\rceil$. Từ mã này dài ít nhất $-\log_2p_i$, nên tổng Kraft không quá $\sum_ip_i=1$ và bộ mã dựng được. Mỗi từ mã lại chỉ dư chưa tới $1$ bit, nên trung bình cũng dư chưa tới $1$ bit. Thuật toán Huffman còn làm tốt hơn, nó tìm đúng bộ mã tối ưu cho phân phối đã cho. Nhớ rằng cận này nói về **trung bình**; một từ mã riêng lẻ trong bộ mã tối ưu vẫn có thể dài hơn độ bất ngờ của nó quá $1$ bit.

Hao gần $1$ bit nghe ít, nhưng với $p=(0{,}9;\,0{,}1)$ thì entropy chỉ có $0{,}469$ bit, còn mã từng ký hiệu phải tốn ít nhất $1$ bit, hơn gấp đôi. Mẹo là mã nhiều ký hiệu một lúc. Gộp hai ký hiệu độc lập thành một khối, có bốn khối với xác suất $0{,}81$; $0{,}09$; $0{,}09$; $0{,}01$. Cho chúng từ mã dài $1$, $2$, $3$, $3$ thì trung bình là $1{,}29$ bit mỗi khối, tức $0{,}645$ bit mỗi ký hiệu.

Gộp càng dài, phần hao càng mỏng. Khối $n$ ký hiệu độc lập có entropy $nH$ và hao dưới $1$ bit cho cả khối, nên mỗi ký hiệu hao dưới $1/n$ bit. Nhờ vậy những con số lẻ như $0{,}469$ bit mỗi ký hiệu có ý nghĩa thực tế: mã theo khối đủ dài thì tới gần được. Lập luận này dựa vào tính độc lập. Các chữ trong một câu phụ thuộc nhau rất mạnh, nên entropy của cả câu không phải là $n$ lần entropy một chữ, và [IT2](lesson:it-dependence) sẽ xử lý chuyện đó.

## IT1.5 | Dùng nhầm bảng xác suất thì tốn thêm bao nhiêu?

Mọi bộ mã ở trên đều giả định ta biết đúng $p$. Thực tế ta chỉ có một mô hình $q$. Dữ liệu đến từ $p$, còn mã được thiết kế theo $q$, nên chi phí lý tưởng trung bình là $H(p,q)=-\sum_i p_i\log q_i$. Đó chính là cross-entropy ở F2, và phần tốn thêm so với khi biết đúng $p$ là $D(p\Vert q)$. Độ bất ngờ bây giờ là độ dài từ mã: bạn cấp từ mã theo niềm tin $q$, rồi trả tiền theo tần suất thật $p$.

Thử với $p=(1/2;\,1/4;\,1/4)$ và một mô hình lười biếng coi ba kết quả như nhau. Chi phí lý tưởng là $\log_2 3\approx1{,}585$ bit mỗi ký hiệu, tốn thêm khoảng $0{,}085$ bit so với entropy $1{,}5$.

Nhưng nếu ai đó cài đặt bằng cách ghi mỗi ký hiệu cố định $2$ bit, phần tốn thêm là $0{,}5$ bit. Cùng một dữ liệu, cùng ý tưởng "coi như đều", hai con số khác nhau. Cross-entropy là chi phí lý tưởng mà bộ mã tốt tiến gần tới; kích thước file thật còn chịu làm tròn, chia khối và phần thông tin đi kèm. Đừng lấy cross-entropy nhân số ký hiệu rồi ngạc nhiên khi file to hơn.

Có một lỗi không sửa được bằng cách gộp khối: $q$ gán xác suất $0$ cho một kết quả có thể xảy ra. Khi kết quả ấy tới, mô hình không có từ mã hữu hạn nào cho nó, và chi phí là vô hạn.

:::far Huấn luyện mô hình ngôn ngữ là học cách nén
Loss của mô hình ngôn ngữ là cross-entropy, tức chi phí trung bình khi mã văn bản theo xác suất của nó. Loss giảm thì lá thư gửi đi ngắn lại. [IT10](lesson:it-compression) làm thật việc này: gộp khối tới mức cả văn bản là một khối, và số bit thật chỉ hơn tổng độ bất ngờ chừng hai bit. Từ đó có một câu hỏi mở mà IT10 bàn tiếp: nén giỏi hơn thì có thông minh hơn không?
:::

## IT1.6 | Entropy thấp có phải là hiểu bài?

Ở mỗi vị trí, mô hình ngôn ngữ cho một phân phối trên token tiếp theo, và ta tính được entropy của phân phối đó. Rất dễ đọc entropy thấp thành "mô hình biết đáp án". Hãy thử hai trường hợp.

Một mô hình khẳng định thủ đô của Úc là Sydney với xác suất $0{,}99$. Entropy rất thấp, và nó sai. Một mô hình khác phân vân giữa "Thủ đô là Canberra", "Canberra là thủ đô", "Đó là Canberra". Entropy cao, và mọi lựa chọn đều đúng. Entropy của token đo mức phân vân về **cách viết tiếp**. Đúng hay sai, đa dạng ý hay chỉ đa dạng chữ, phải đo bằng những chỉ số khác.

Đơn vị cũng gây nhầm. Đổi tokenizer là đổi luôn "một token" nghĩa là gì, nên hai con số tính theo token từ hai tokenizer không so thẳng được. [TK3](lesson:tk-unigram) và [SD1](lesson:sd-sequences) nói kỹ về văn bản, token kết thúc và đơn vị của likelihood.

Vì thế, khi báo cáo một entropy hãy ghi kèm: biến nào, biết trước ngữ cảnh gì, phân phối nào, cơ số log nào, lấy trung bình trên cái gì. Lab dưới đây tính lại toàn bộ ví dụ ba kết quả. Sau đó [IT2](lesson:it-dependence) đi sang nhiều biến phụ thuộc nhau, và [IT3](lesson:it-logloss) dùng cross-entropy làm mục tiêu để học.

[[22 code]]
.title IT1 · Một bộ mã ba từ và cái giá của nó
.prompt Với $p=(1/2;\,1/4;\,1/4)$ và bộ mã "0", "10", "11", hãy tính bằng tay tổng Kraft, entropy và độ dài trung bình. Rồi tính chi phí khi coi ba kết quả như nhau, một lần theo lý tưởng, một lần theo mã cố định $2$ bit. Sau đó thử đổi $p$ thành $(0{,}9;\,0{,}05;\,0{,}05)$: độ dài trung bình còn bằng entropy không?
.explain Các con số cần thấy: tổng Kraft $1$, entropy và độ dài trung bình cùng $1{,}5$ bit, hai mức tốn thêm khoảng $0{,}085$ và $0{,}5$ bit. Chương trình chỉ cộng vài số, không nén file nào. Khi đổi $p$, bạn sẽ thấy độ dài trung bình vượt entropy vì từ mã phải dài một số nguyên bit.
[[/]]

## IT1.7 | Trò chơi 20 câu hỏi và cái giá của một token hiếm

Bạn hẳn đã chơi trò đoán đồ vật bằng các câu hỏi có/không. Câu hỏi tốt nhất chia đôi số khả năng còn lại, nên hai mươi câu phân biệt được tới $2^{20}=1\,048\,576$ đáp án. Bit có nghĩa đời thường như thế: số câu hỏi có/không cần dùng, khi mỗi câu chia đều phần xác suất còn lại.

Giờ thay đồ vật bằng ba token liên tiếp mà mô hình phải đoán. Nó gán cho ba token đúng các xác suất $0{,}9$; $0{,}6$ và $0{,}01$. Số bit lần lượt là $0{,}15$; $0{,}74$ và $6{,}64$, tổng cộng $7{,}53$. Riêng token thứ ba chiếm $88\%$. Loss trung bình của một đoạn văn thường như vậy: phần lớn con số đến từ vài token bất ngờ, còn đa số token gần như miễn phí.

Từ đó có một cách đọc loss rất hữu ích. Thay vì chỉ nhìn trung bình, hãy tô màu từng token theo số bit rồi xem những token đắt nhất. Chúng có thể là tên riêng, kết quả một phép tính, một lỗi gõ trong dữ liệu, hoặc chỗ mô hình thật sự chưa hiểu. Bốn nguyên nhân ấy cần bốn cách xử lý khác nhau, mà con số trung bình thì không phân biệt được.

[[27 summary]]
.items
- Độ bất ngờ là của một kết quả; entropy là trung bình độ bất ngờ theo phân phối. Không số nào cho biết nội dung đúng hay sai.
- Mã tiền tố phải nằm trong ngân sách Kraft, và độ dài trung bình tốt nhất nằm từ $H$ tới dưới $H+1$ bit. Mã theo khối làm phần hao mỏng dần.
- Cross-entropy là chi phí lý tưởng khi mã theo mô hình $q$ mà dữ liệu đến từ $p$. File thật còn chịu làm tròn và phần phụ.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Một biến có ba kết quả với xác suất $1/2$, $1/4$ và $1/4$. Trung bình mỗi lần quan sát mang bao nhiêu bit?
*A) $1{,}5$ bit
B) $1{,}67$ bit
C) $1{,}585$ bit
D) $5$ bit
>B) Bạn đã cộng ba độ bất ngờ $1$, $2$, $2$ rồi chia đều cho 3. Entropy lấy trung bình theo xác suất, nên kết quả có xác suất $1/2$ góp nặng hơn.
>C) $\log_2 3\approx1{,}585$ là entropy của phân phối đều trên ba kết quả. Phân phối này lệch về kết quả đầu nên entropy thấp hơn.
>D) Bạn đã cộng ba độ bất ngờ $1+2+2$ mà chưa nhân mỗi số với xác suất của kết quả ấy.
E: Độ bất ngờ là $1$, $2$, $2$ bit. Lấy trung bình theo xác suất được $\tfrac12\cdot1+\tfrac14\cdot2+\tfrac14\cdot2=1{,}5$ bit. Chia đều cho 3 thì kết quả hay gặp nhất bị coi nhẹ như kết quả hiếm.
S: IT1.2

Q: Bộ mã "0", "10", "11" có tổng Kraft đúng bằng $1$. Bạn cần thêm kết quả thứ tư mà vẫn giữ mã tiền tố. Làm thế nào?
A) Thêm từ mã "111", vì nó dài hơn mọi từ mã cũ
*B) Đổi "11" thành "110", rồi dùng "111" cho kết quả mới
C) Thêm từ mã "01", vì chưa có từ mã nào trùng với nó
D) Thêm từ mã "1", vì từ ngắn như vậy vẫn còn bỏ trống
>A) "11" là phần đầu của "111", nên đọc tới "11" người nhận chưa biết đã hết từ mã hay chưa. Tổng Kraft lúc ấy là $1{,}125$, vượt ngân sách.
>C) "0" là phần đầu của "01", nên mã không còn là mã tiền tố. Ba từ mã cũ đã tiêu hết ngân sách Kraft.
>D) "1" là phần đầu của cả "10" lẫn "11". Từ mã càng ngắn càng tốn ngân sách: một mình nó đã chiếm $1/2$.
E: Tổng Kraft đã bằng $1$, nên muốn thêm kết quả phải lấy bớt chỗ của một từ mã cũ. Tách "11" thành "110" và "111" là chia đôi phần $1/4$ của nó: tổng vẫn là $1/2+1/4+1/8+1/8=1$.
S: IT1.3

Q: Từ điển có 1.000 token, nhưng ở một vị trí, ngữ pháp chỉ cho phép 8 token. Entropy của phân phối ở vị trí ấy lớn nhất là bao nhiêu?
A) $9{,}97$ bit
B) $8$ bit
*C) $3$ bit
D) $2{,}08$ bit
>A) $\log_2 1000\approx9{,}97$: bạn đã đếm cả từ điển. Chỉ những kết quả có thể xảy ra mới tính vào $K$.
>B) 8 là số kết quả $K$, chưa phải entropy. Entropy lớn nhất là $\log_2 K$.
>D) $\ln 8\approx2{,}08$ là đáp số tính bằng nat. Đổi sang bit thì chia cho $\ln2$, được $3$.
E: Chỉ 8 token có thể xảy ra nên $H\le\log_2 8=3$ bit, và chạm mức ấy khi 8 token ngang nhau. Các token xác suất $0$ góp $0$, nên từ điển lớn cỡ nào cũng không nâng được cận này.
S: IT1.2

Q: Dữ liệu đến từ $p=(1/2;\,1/4;\,1/4)$. Bạn coi ba kết quả như nhau và ghi mỗi ký hiệu bằng mã cố định $2$ bit. Với 1.000 ký hiệu, file dài hơn mức entropy bao nhiêu bit?
A) $85$ bit
B) $415$ bit
C) $2\,000$ bit
*D) $500$ bit
>A) 85 bit là phần tốn thêm theo lý tưởng, $1000\cdot(\log_2 3-1{,}5)$. Mã cố định $2$ bit không đạt được mức lý tưởng ấy.
>B) Bạn đã so với cross-entropy $\log_2 3$. Đề hỏi so với entropy $1{,}5$ bit, mức sàn khi biết đúng $p$.
>C) 2.000 bit là độ dài cả file. Đề hỏi phần dài hơn so với mức entropy $1{,}5$ bit mỗi ký hiệu.
E: Mã cố định tốn $2$ bit mỗi ký hiệu, entropy là $1{,}5$, nên 1.000 ký hiệu tốn thêm $500$ bit. Cross-entropy chỉ báo $85$ bit tốn thêm: đó là chi phí lý tưởng, còn file thật chịu làm tròn từng từ mã.
S: IT1.5

Q: Mô hình gán cho ba token đúng các xác suất $0{,}9$; $0{,}6$; $0{,}01$. Token nào chiếm phần lớn tổng số bit, và khoảng bao nhiêu?
*A) Token thứ ba, khoảng $88\%$
B) Token thứ ba, khoảng $97\%$
C) Token đầu tiên, khoảng $60\%$
D) Token thứ ba, khoảng $66\%$
>B) Bạn đã lấy $1/p$ làm chi phí. Số bit là $-\log_2 p$, nên token hiếm đắt hơn nhiều nhưng không đắt gấp trăm lần.
>C) 60% là phần xác suất của token đầu, không phải phần số bit. Xác suất cao thì tốn ít bit.
>D) Bạn đã lấy $1-p$ làm chi phí. Token xác suất $0{,}01$ tốn $6{,}64$ bit, không phải $0{,}99$.
E: Ba token tốn $0{,}15$; $0{,}74$ và $6{,}64$ bit, tổng $7{,}53$. Token thứ ba chiếm $6{,}64/7{,}53\approx88\%$. Chi phí tăng khi xác suất giảm, nhưng theo log chứ không theo $1/p$.
S: IT1.7
[[/]]
