@lesson sd-sequences | SD1 | Sampling trên Cả Chuỗi: Chain Rule, EOS, Stopping & Output Events
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.p.quiz
@title
Xác suất của cả một câu trả lời, tính cả lúc nó dừng
@short
Xác suất cả chuỗi và lúc dừng
@lede
Màn hình hiện chữ "A". Mô hình đã nói xong, hay bị cắt ngang giữa chừng? Hai trường hợp trông y hệt nhau mà xác suất chênh nhau hơn hai lần. Bài này dạy bạn đếm cho đúng.
@studio
- Hãy giải thích cho một người chưa học xác suất: "câu bắt đầu bằng A" và "câu chỉ có đúng chữ A" khác nhau thế nào, và vì sao cái sau luôn hiếm hơn.
- Vẽ cây lấy mẫu với giới hạn hai token. Tính lại tổng $0{,}64$ và tỉ trọng $0{,}625$, rồi ghi ở mỗi lá lý do dừng.
- Bạn nhận một file log từ nhóm khác. Liệt kê những gì phải có để tính lại được xác suất: token của prompt, token đã sinh, phân phối gốc và phân phối lấy mẫu, quy ước EOS và giới hạn, cách hiển thị, và sự kiện đang được chấm.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Một câu trả lời là kết quả của nhiều lần chọn token liên tiếp, và lần chọn "dừng lại" cũng là một trong số đó. Bài này giúp bạn tính xác suất của cả chuỗi, và nhận ra lúc nào hai đoạn chữ giống nhau lại là hai sự kiện khác nhau.
.learn
- Tách ba thứ: policy gốc của mô hình, phân phối thật sự dùng để lấy mẫu, và điểm dùng để chọn đầu ra.
- Tính xác suất của một phần đầu và của một câu trọn vẹn có EOS.
- Phân biệt câu tự dừng, câu bị cắt vì hết hạn mức, và nhóm câu còn lại sau khi chọn lọc.
- Nói rõ giả định về việc dừng và về cách biến token thành chữ.
.pre F8 về xác suất từng token và việc bị cắt ngang, PB1 về xác suất có điều kiện, TK3 về một đoạn chữ có nhiều cách tách token.
.next SD2 phóng to một lần chọn token. SD8 dùng lại các quy ước ở đây để ghi log và đánh giá.
[[/]]

## SD1.1 | Mô hình chấm điểm, bộ giải mã mới là người chọn

Ở mỗi bước, mô hình nhìn phần đã viết $h$ và cho mỗi token $i$ một logit $z_i$. Đưa qua softmax, ta được policy gốc $\pi(i\mid h)$. Nhưng token xuất hiện trên màn hình chưa chắc được bốc từ $\pi$. Ở giữa còn có bộ giải mã, có thể đổi temperature, phạt lặp, cắt bớt token hoặc luôn lấy token cao nhất.

Gọi $q(i\mid h)$ là phân phối thật sự dùng để chọn, sau mọi bước ấy. Nếu bạn lấy mẫu thẳng từ softmax gốc thì $q$ trùng $\pi$. Còn lại thì chúng thường khác nhau.

Phải tách hai ký hiệu vì có ba câu hỏi nghe na ná nhau. Mô hình đánh giá câu này cao tới đâu? Hệ thống sinh ra câu này với xác suất bao nhiêu? Ta chọn câu cuối cùng theo tiêu chí nào? Câu đầu hỏi về $\pi$, câu hai hỏi về $q$, câu ba có khi chẳng phải xác suất, chẳng hạn điểm của beam search hay điểm của reward model.

Cùng một xác suất có điều kiện ấy, [SF1](lesson:sft-objective) sẽ dùng để dạy mô hình, còn các bài SD theo chân nó khi mô hình viết.

[[5 anim]]
% scene=tokentree id=anim-sd-sequences-1
.lens Đi từ gốc tới một lá là viết xong một câu. Thử nhân các xác suất trên đường đi.
[[/]]

[[6 conceptlab]]
% model=prefix id=sd-sequences-lab-1
.lens Chỉ sửa trọng số cho token cuối, hay sửa cho cả đường đi? Xem phần đầu câu còn mang dấu vết của bộ lấy mẫu cũ ở chỗ nào.
[[/]]

## SD1.2 | Nhân dọc theo đường đi, nhân cả bước dừng

Muốn đi từ nhà tới trường qua ba ngã rẽ, xác suất đi đúng một con đường là tích các xác suất ở từng ngã. Câu trả lời cũng vậy. Với prompt $x$ và các token $y_1,\dots,y_T$, ta nhân xác suất từng token, mỗi token tính theo mọi thứ đứng trước nó. Token cuối $y_T$ là EOS, và nó cũng góp một thừa số.

[[9 formula]]
% công thức (giữ nguyên): q(y_{1:T}\mid x)=\prod_{t=1}^{T}q(y_t\mid x,y_{<t}),\qquad \log q(y_{1:T}\mid x)=\sum_{t=1}^{T}\log q(y_t\mid x,y_{<t})
.cap Nhân xác suất từng bước để có xác suất cả câu. Lấy log thì tích thành tổng, dễ tính và không bị tràn về 0.
[[/]]

Prompt không góp thừa số nào, vì nó được cho sẵn. Nó ảnh hưởng tới logit, nhưng mô hình không "chọn" ra nó.

Ta dựng một thế giới nhỏ xíu để tính tay. Từ vựng chỉ có chữ $A$ và EOS. Ở mọi bước, $q(A)=0{,}6$ và $q(\text{EOS})=0{,}4$. Câu rỗng, tức dừng ngay, có xác suất $0{,}4$. Câu có một chữ $A$ rồi dừng có xác suất $0{,}6\times0{,}4=0{,}24$. Hai chữ $A$ rồi dừng: $0{,}6\times0{,}6\times0{,}4=0{,}144$. Mỗi số bằng $0{,}6$ lần số trước, nên đây là một cấp số nhân. Cộng tất cả các câu hữu hạn lại, ta được $0{,}4\sum_{n\ge0}0{,}6^n=0{,}4\times\frac{1}{1-0{,}6}=1$. Kết quả đẹp như vậy là nhờ xác suất dừng luôn bằng $0{,}4$, điều mà mô hình ngôn ngữ thật không có.

:::slow Cộng vô hạn số, sao lại ra đúng 1?
Hãy theo phần chưa dừng thay vì phần đã dừng. Sau một lần chọn, $0{,}4$ số câu đã xong, còn $0{,}6$ đang viết dở. Sau hai lần, còn $0{,}6\times0{,}6=0{,}36$ viết dở, tức $0{,}64$ đã xong. Sau ba lần, còn $0{,}216$. Phần dở dang cứ nhân với $0{,}6$ nên teo dần về $0$, và phần đã xong vì thế tiến tới $1$.
:::

## SD1.3 | "Bắt đầu bằng A" và "chỉ có A"

Trong thế giới nhỏ ấy, câu bắt đầu bằng $A$ có xác suất $0{,}6$. Câu gồm đúng một chữ $A$ rồi kết thúc chỉ có $0{,}24$, vì sau $A$ mô hình còn phải chọn dừng.

Thế mà trên màn hình, cả hai có thể cùng hiện "A": một câu đã xong, hoặc một câu bị cắt khi mới viết được một chữ. Đây là cặp $0{,}5$ và $0{,}25$ bạn đã gặp ở F8.13, với những con số khác. Nếu log của bạn chỉ lưu chữ và bỏ token đặc biệt, bạn không còn cách nào biết phải dùng con số nào. Vì thế hãy lưu các mã token đã sinh cùng lý do dừng.

Lý do dừng có nhiều loại: gặp EOS, gặp token kết thúc lượt, khớp một chuỗi dừng, chạm giới hạn số token, hết giờ, hoặc một luật bên ngoài. Trong đó EOS do mô hình *chọn* nên có xác suất. Hết giờ thì không phải một token, đừng gán cho nó xác suất bằng 1 rồi nhân vào.

Chuỗi dừng còn một cái bẫy nữa. Hệ thống thường xóa phần đuôi trước khi trả về, nên có những token đã được sinh mà bạn không thấy. Lấy đoạn chữ đã cắt đem tách token lại, bạn có thể nhận được một dãy khác với dãy mô hình thật sự đã đi qua.

## SD1.4 | Chuyện gì xảy ra khi ta đặt giới hạn hai token?

Hệ thống thật nào cũng có giới hạn độ dài, nên ta thử cắt cái cây. Vẫn thế giới $A$ và EOS, giờ chỉ cho phép hai token mới, tính cả EOS. Có ba kết cục. Dừng ngay: $0{,}4$. Viết $A$ rồi dừng: $0{,}24$. Viết $A$, viết $A$, rồi bị cắt: $0{,}6\times0{,}6=0{,}36$. Tổng đúng bằng 1.

Hãy đọc kết cục thứ ba cho cẩn thận. $0{,}36$ là xác suất *sau hai lần chọn vẫn chưa dừng*. Câu trọn vẹn "hai chữ $A$ rồi kết thúc" chỉ có $0{,}144$ như ta vừa tính.

Người làm đánh giá thường thấy câu bị cắt thật vướng víu và bỏ chúng đi. Thử xem điều gì xảy ra. Các câu tự dừng chiếm $0{,}4+0{,}24=0{,}64$.

Trong nhóm ấy, câu rỗng chiếm $0{,}4/0{,}64=0{,}625$, trong khi lúc đầu nó chỉ có $0{,}4$. Bỏ câu bị cắt đã làm câu ngắn trông phổ biến hơn hẳn. Đó là kiểu lệch do chọn lọc mà F8.12 cảnh báo: thứ bị bỏ không ngẫu nhiên, nó toàn là câu dài. Khi so hai mô hình chỉ trên những câu không bị cắt, có thể bạn đang so chúng trên hai nhóm câu khác nhau.

## SD1.5 | Mỗi bước đều chuẩn, mà vẫn có thể viết mãi không dừng

Ở mỗi bước, các xác suất cộng lại bằng 1. Nghe như vậy thì mọi câu sớm muộn cũng phải kết thúc, nhưng điều đó chưa chắc. Chỉ cần bộ giải mã chặn EOS ở mọi bước, từng bước vẫn cộng thành 1 mà mô hình viết mãi.

Khi ấy một phần xác suất nằm ở các chuỗi dài vô hạn, và tổng trên các câu hữu hạn nhỏ hơn 1. Muốn nói "mọi câu trả lời đều kết thúc", bạn cần thêm một giả định về việc dừng. Đặt giới hạn độ dài giúp chương trình luôn trả kết quả, đổi lại bạn đã thay luật chơi.

:::far Bước nào cũng có thể dừng, mà nửa số câu không bao giờ dừng
Không cần cấm EOS, chuyện này vẫn xảy ra. Cho xác suất dừng ở các bước là $\tfrac14$, $\tfrac19$, $\tfrac1{16}$, cứ thế nhỏ dần. Phần còn viết dở sau từng bước là $\tfrac34$, rồi $\tfrac34\times\tfrac89=\tfrac23$, rồi $\tfrac23\times\tfrac{15}{16}=\tfrac58$. Nó giảm mãi nhưng chỉ tiến về $\tfrac12$. Khi không bước nào chắc chắn dừng, điều quyết định là tổng các xác suất dừng: tổng hữu hạn như ở đây thì còn sót, tổng vô hạn thì câu nào cũng kết thúc, trừ những trường hợp có xác suất 0.
:::

Các giới hạn khác cũng thay luật theo cách riêng. Độ dài tối thiểu thường chặn EOS trong vài bước đầu. Độ dài tối đa có thể ngắt ngang, hoặc ép token cuối thành EOS, và hai cách này cho log-xác suất khác nhau. Hãy ghi rõ giới hạn có tính prompt, token đặc biệt và EOS không, hay chỉ tính nội dung mới.

Khi sinh mã nguồn, chuyện này càng rõ: bị cắt giữa một biểu thức khác xa một chương trình ngắn mà chạy được. Hãy để lý do dừng đi kèm điểm số.

## SD1.6 | Nhiều đường đi, một đoạn chữ

Tới đây ta vẫn đếm theo token. Thứ mô hình lấy mẫu là một dãy token, còn thứ người dùng đọc là đoạn chữ, sau khi qua bộ ghép token, khuôn hội thoại và bước dọn dẹp. Từ dãy token sang đoạn chữ là đường nhiều về một: các cách tách token khác nhau, hoặc phần đuôi bị xóa khác nhau, có thể hiện ra cùng một dòng. Xác suất của *đoạn chữ* là tổng xác suất của mọi dãy dẫn tới nó.

Vì vậy xác suất tính trên một cách tách token chuẩn chưa chắc là xác suất của cả đoạn chữ. [TK3](lesson:tk-unigram) đã làm phép cộng này cho chuỗi "ab", vốn cắt được thành một mảnh hoặc hai mảnh.

Lab bên dưới vẽ lại cái cây hai token bằng phân số nên không có sai số làm tròn. Nó không gọi tokenizer hay mô hình nào, nên bạn có thể tính tay trước rồi đối chiếu từng con số. Một câu để nghĩ: cộng thêm $\log q(\text{EOS})$ vào log của một câu thì khi nào đúng, khi nào sai? [SD2](lesson:sd-categorical) phóng to một lần chọn token, còn [SD8](lesson:sd-protocol) đưa cả đường đi vào log và phép đánh giá.

[[23 code]]
.title SD1 · Vẽ cây hai token bằng phân số
.prompt Liệt kê ba kết cục khi giới hạn là 2, kèm lý do dừng và xác suất. Tính tổng các câu tự dừng và tỉ trọng của câu rỗng trong nhóm ấy. Sau đó tăng giới hạn lên 3 và đoán trước: tỉ lệ bị cắt còn bao nhiêu?
.explain Với giới hạn 2, các câu tự dừng chiếm $0{,}64$ và câu rỗng chiếm $0{,}625$ của nhóm đó. Với giới hạn 3, phần bị cắt là $0{,}6^3=0{,}216$. Cây được liệt kê chính xác bằng phân số, không có số ngẫu nhiên hay mô hình nào tham gia.
[[/]]

## SD1.7 | Một phần trăm quyết định độ dài

Cái cây nhỏ còn cho ta một công cụ ước lượng rất tiện. Giả sử ở mỗi bước mô hình dừng với xác suất $0{,}01$. Đây là bài toán chờ lần thành công đầu tiên, tức phân phối Geometric ở [M1](lesson:math-dist), với "thành công" là gặp EOS. Độ dài trung bình vì thế là $1/0{,}01=100$ token. Xác suất chưa dừng sau 300 bước là $0{,}99^{300}$, khoảng $4{,}9\%$. Nếu bạn cắt ở 256 token thì $0{,}99^{256}$, tức $7{,}6\%$ số câu, bị cắt trước khi xong.

Giờ giảm xác suất dừng từ $0{,}01$ xuống $0{,}005$. Thay đổi bé tới mức nhìn phân phối của một bước bạn khó mà nhận ra, vậy mà độ dài trung bình tăng gấp đôi. Đây là một lý do khiến mô hình sau RL đôi khi viết dài hẳn ra dù nội dung chẳng thêm bao nhiêu. Nó cũng giải thích một lỗi khó chịu: phạt lặp áp nhầm lên token kết thúc hoặc token xuống dòng có thể làm câu dài bất thường.

Và hãy nhớ lại SD1.4: câu bị cắt không giống câu tự dừng. Nếu chỉ chấm những câu đã xong, bạn bỏ mất các câu dài nhất, thường là của bài khó. Vì vậy luôn báo tỉ lệ bị cắt bên cạnh độ dài và điểm. Trong mô hình thật, xác suất dừng thay đổi theo vị trí và nội dung, nên phép tính với một hằng số chỉ là mốc để bạn suy luận.

[[28 summary]]
.items
- Xác suất của một câu trọn vẹn có thừa số EOS ở cuối. Phần đầu chưa dừng thì không có, nên hai con số khác nhau.
- Mỗi bước cộng lại bằng 1 chưa bảo đảm câu nào cũng kết thúc. Cần thêm giả định về việc dừng hoặc một giới hạn từ bên ngoài.
- Giới hạn độ dài, cách hiển thị và việc bỏ bớt mẫu cùng quyết định bạn đang chấm sự kiện nào.
[[/]]

[[29 reflist]]
[[/]]

Muốn đi theo hướng lý thuyết thông tin, [IT8](lesson:it-sequences) khai triển entropy và KL theo từng bước cho hai phân phối có cùng độ dài tối đa và cùng quy ước EOS. [IT1](lesson:it-coding) giải thích vì sao log-xác suất có thể đọc như số bit cần để mã hóa.

[[31 quiz]]
.qs
Q: Ở mọi bước, $q(A)=0{,}6$ và $q(\text{EOS})=0{,}4$. Câu gồm một chữ $A$ rồi tự kết thúc có xác suất bao nhiêu?
*A) $0{,}24$
B) $0{,}6$
C) $0{,}4$
D) $0{,}36$
E: Nhân hai lần chọn: $0{,}6\times0{,}4=0{,}24$. Con số $0{,}6$ là xác suất câu *bắt đầu* bằng $A$, chưa tính bước dừng.

Q: Giới hạn hai token. Kết cục "viết $A$, viết $A$, rồi bị cắt" có xác suất bao nhiêu?
A) $0{,}24$
*B) $0{,}36$
C) $0{,}144$
D) $0$
E: Hai lần chọn $A$ cho $0{,}6^2=0{,}36$. Ta chưa chọn EOS nên không nhân thêm $0{,}4$. Nhân thêm thì thành $0{,}144$, là xác suất của câu tự dừng sau hai chữ $A$.

Q: Với giới hạn hai token, chỉ giữ những câu tự dừng. Câu rỗng chiếm bao nhiêu trong nhóm này?
A) $0{,}4$
B) $0{,}5$
*C) $0{,}625$
D) $1$
E: Các câu tự dừng chiếm $0{,}4+0{,}24=0{,}64$, nên tỉ trọng là $0{,}4/0{,}64=0{,}625$. Bỏ câu bị cắt đã làm câu ngắn nặng ký hơn.

Q: Ở mỗi bước, xác suất các token cộng lại bằng 1. Vậy câu có chắc sẽ kết thúc không?
A) Chắc, vì xác suất đã chuẩn hóa
B) Chắc, nếu từ vựng hữu hạn
C) Chắc, nếu dùng softmax ở mọi bước
*D) Không chắc, cần giả định về việc dừng hoặc một giới hạn bên ngoài
E: Bộ giải mã có thể chặn EOS mãi mà từng bước vẫn cộng thành 1. Khi đó một phần xác suất nằm ở các chuỗi vô hạn.

Q: Xác suất kết thúc ở mỗi bước giảm từ $0{,}01$ xuống $0{,}005$. Độ dài trung bình thay đổi thế nào?
A) Tăng khoảng $0{,}5\%$
*B) Tăng gấp đôi
C) Giảm một nửa
D) Không đổi
E: Độ dài trung bình là nghịch đảo của xác suất dừng, nên đi từ $1/0{,}01=100$ lên $1/0{,}005=200$ token.
[[/]]
