@lesson mc-hard-targets | MC2 | Lấy Mẫu Khi Không Rút Trực Tiếp Được: Rejection, Trọng Số, Resampling & MCMC
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.h3.p.formula.p.p.h3.p.p.anim.h3.p.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Bốn cách lấy mẫu khi không rút trực tiếp được
@short
Bốn cách lấy mẫu khó
@lede
Đưa một câu trả lời, bạn chấm được ngay nó đáng bao nhiêu điểm. Nhưng làm sao rút ra một câu sao cho câu điểm cao xuất hiện nhiều hơn, theo đúng tỉ lệ bạn muốn? Có bốn cách, và mỗi cách trả giá ở một chỗ khác nhau.
@studio
- Trong rổ có ba loại trái cây nặng 1, 4 và 5 phần. Hãy giải thích cho một người chưa học xác suất bốn cách chọn trái cây sao cho loại nặng được chọn nhiều hơn theo đúng tỉ lệ, dù tay bạn chỉ biết bốc đều.
- Tự suy vì sao importance sampling tự chuẩn hóa với $N=1$ lại trả về trung bình theo $q$. Sau đó liệt kê chín cặp để tính kỳ vọng khi $N=2$.
- Bạn cần 500 câu theo phân phối $q\cdot\exp(r/\beta)$ và chỉ được sinh 5000 lần. Chọn cách nào, và con số nào sẽ báo cho bạn biết cách đó đã thất bại?
@body

[[0 meaning]]
.why Rất nhiều việc với LLM có cùng một dạng: bạn chấm điểm được từng câu nhưng không rút được câu theo điểm. Biết bốn cách xử lý và chỗ mỗi cách hay hỏng, bạn sẽ chọn đúng công cụ và nhận ra khi kết quả không còn đáng tin.
.learn
- Tính tỉ lệ giữ lại của rejection sampling và biết khi nào nó gần như không giữ được gì.
- Giải thích vì sao SNIS lệch khi $N$ nhỏ, và ESS không nhìn thấy điều gì.
- Kiểm tra cân bằng chi tiết của một chuỗi Metropolis ba trạng thái.
.pre MC1 về phương sai và PB2 về kỳ vọng.
.next HF5 về Best-of-N, SD7 về speculative sampling.
[[/]]

## MC2.1 | Chấm được điểm mà không rút được mẫu

Bạn có một policy $q$ đã huấn luyện xong và một hàm chấm điểm $r$. Bạn muốn những câu trả lời vẫn giống văn của $q$, nhưng nghiêng về phía điểm cao. Viết thành công thức, xác suất mong muốn là $p(y)\propto q(y)\exp(r(y)/\beta)$, với $\beta$ nhỏ thì nghiêng mạnh. Đưa một câu cụ thể, bạn tính được ngay vế phải. Nhưng để biến nó thành xác suất phải chia cho tổng trên *mọi câu có thể sinh ra*, và tổng ấy thì không ai cộng nổi.

[MC1](lesson:mc-design) giả sử ta rút mẫu được trực tiếp và chỉ lo giảm nhiễu. Bài này lo trường hợp còn lại. Có bốn cách: rút từ $q$ rồi loại bớt, rút từ $q$ rồi gắn trọng số, chọn lại theo trọng số, hoặc đi từng bước từ đáp án này sang đáp án khác. Khi đọc, bạn hãy để ý một điều: **cái giá của mỗi cách nằm ở đâu**.

Để so chúng công bằng, ta dùng một ví dụ nhỏ cho cả bài. Có ba kết quả $A$, $B$, $C$ với trọng số 1, 4, 5. Tổng là 10, nên phân phối đích là $(0{,}1;\,0{,}4;\,0{,}5)$. Trong tay ta chỉ có một cái máy bốc đều, mỗi kết quả xác suất $1/3$. Ở đây cộng được tổng nên đáp án biết trước, tiện để kiểm tra từng cách.

[[5 anim]]
% scene=mcmc id=anim-mc-hard-targets-1
.lens Xem trước cách thứ tư: đi bộ giữa ba trạng thái và ở lâu hơn ở chỗ nặng ký. Chạy lại vài lần và so thời gian nó ở mỗi chỗ với phân phối đích.
[[/]]

## MC2.2 | Cách một: bốc rồi vứt bớt

Cách tự nhiên nhất là bốc đều, rồi thỉnh thoảng vứt đi những kết quả nhẹ ký. Kết quả càng nặng thì càng dễ được giữ.

Để làm đúng, gọi $\tilde w(x)$ là trọng số đích và $\tilde q(x)$ là trọng số của nguồn (dấu ngã nghĩa là chưa chia cho tổng). Tìm một hằng số $M$ sao cho $\tilde w(x)\le M\,\tilde q(x)$ với mọi $x$, rồi giữ $x$ với xác suất $\tilde w(x)/(M\,\tilde q(x))$.

Trong ví dụ, $\tilde q=1$ và ta chọn $M=5$, nên $A$ được giữ với xác suất $1/5$, $B$ là $4/5$, còn $C$ luôn được giữ. Trung bình giữ được bao nhiêu?

[[8 formula]]
% công thức (giữ nguyên): P(\text{giữ})=\sum_x q(x)\frac{\tilde w(x)}{M\,\tilde q(x)}=\tfrac13\left(\tfrac15+\tfrac45+1\right)=\tfrac23
.cap Mỗi kết quả được bốc với xác suất $1/3$, rồi được giữ với xác suất riêng của nó. Cộng lại ra tỉ lệ giữ chung.
[[/]]

Vậy cứ $1{,}5$ lần bốc thì có một mẫu dùng được. Kiểm tra thử $A$: trong số được giữ, nó chiếm $(1/15)/(2/3)=0{,}1$, đúng bằng đích. Mẫu nào đã được giữ thì đúng phân phối, độc lập với nhau, không phải sửa gì thêm. Đó là điểm mạnh lớn nhất của **rejection sampling**.

Cái giá là số lần bốc, và nó tăng rất nhanh khi chuỗi dài. Giả sử mỗi token được giữ với xác suất $0{,}9$ và cả câu 50 token đều phải qua. Xác suất giữ được cả câu chỉ còn $0{,}9^{50}\approx0{,}0052$, tức khoảng 194 lần thử cho một câu. Vì vậy cách này hợp để lọc một điều kiện dễ đạt, như "đúng định dạng", và đuối dần khi đích lệch xa nguồn.

Có một lỗi âm thầm cần tránh: chọn $M$ quá nhỏ. Khi đó vài kết quả cần xác suất giữ lớn hơn 1. Mã cắt về 1 và chạy tiếp bình thường, còn phân phối bạn nhận được thì đã sai mà chẳng có cảnh báo nào.

## MC2.3 | Cách hai: giữ hết, nhưng cho mỗi mẫu một trọng số

Vứt mẫu đi thì tiếc. Ta có thể giữ tất cả, và cho mẫu thứ $i$ một trọng số $\tilde w_i=\tilde w(x_i)/\tilde q(x_i)$ khi tính trung bình. Vì không biết hằng số chuẩn hóa, ta chia luôn cho tổng các trọng số. Cách này tên là **self-normalized importance sampling** (SNIS).

[[13 formula]]
% công thức (giữ nguyên): \widehat{\mu}=\frac{\sum_i \tilde w_i f(x_i)}{\sum_i \tilde w_i},\qquad \mathrm{ESS}=\frac{(\sum_i \tilde w_i)^2}{\sum_i \tilde w_i^2}
.cap Bên trái là trung bình có trọng số của $f$. Bên phải là cỡ mẫu hiệu dụng: trọng số càng dồn vào ít mẫu thì ESS càng nhỏ.
[[/]]

Không vứt gì cả, vậy trả giá ở đâu? Thử với đúng một mẫu, $N=1$. Trọng số ở tử và ở mẫu triệt tiêu, chỉ còn $f(x_1)$. Trung bình của nó là trung bình theo $q$, như thể ta chưa hề chỉnh gì. Lấy $f$ là "kết quả có phải $C$ không": đáp án đúng là $0{,}5$, mà ta nhận được $1/3$.

Với $N=2$, liệt kê cả chín cặp cho kỳ vọng $0{,}4198$, gần hơn rồi. Độ lệch giảm dần khi $N$ tăng, nhưng với $N$ hữu hạn thì vẫn còn.

Để biết trọng số có dồn cục không, ta nhìn ESS. Ba mẫu với trọng số 1, 4, 5 cho $\mathrm{ESS}=100/42\approx2{,}38$, khá tốt trên tổng số 3. Nếu một mẫu chiếm gần hết, ESS xuống gần 1 dù bạn có hàng nghìn mẫu.

Nhưng ESS chỉ biết những mẫu *đã bốc được*. Nếu $q$ chưa từng sinh ra một vùng quan trọng, chẳng có trọng số nào nhắc bạn về vùng ấy. ESS vẫn đẹp, và kết quả vẫn sai.

## MC2.4 | Cách ba: nhân bản mẫu tốt, bỏ mẫu yếu

Nếu câu trả lời được sinh qua nhiều đoạn và đoạn nào cũng nhân thêm trọng số, chẳng mấy chốc một câu sẽ gánh gần hết. **Resampling** xử lý bằng cách bốc lại $N$ mẫu theo xác suất tỉ lệ với trọng số, rồi đặt mọi trọng số về bằng nhau. Mẫu nặng được chép thành nhiều bản, mẫu nhẹ thường biến mất. Tính trung bình, số bản sao của mỗi mẫu đúng bằng $N$ lần trọng số đã chuẩn hóa của nó.

Lặp lại "sinh thêm một đoạn, gắn trọng số, bốc lại", bạn có thuật toán sequential Monte Carlo.

Lần này cái giá là sự đa dạng. Với trọng số $(0{,}1;\,0{,}4;\,0{,}5)$ và 3 lần bốc độc lập, khả năng $C$ mất hẳn là $0{,}5^3=0{,}125$, dù nó là kết quả tốt nhất. Có những cách bốc theo hệ thống giúp bớt rủi ro này.

Khi sinh văn bản, sau vài lần bốc lại, nhiều câu trong tay bạn có thể chỉ là hậu duệ của cùng một phần mở đầu. Vì vậy chỉ nên bốc lại khi ESS xuống thấp, và hãy báo cả số phần mở đầu khác nhau bên cạnh số câu.

[[19 anim]]
% scene=importance id=anim-mc-hard-targets-2
.lens Chọn hai phân phối lệch xa nhau và xem trọng số dồn vào vài mẫu. Đó là lúc người ta nghĩ tới việc bốc lại.
[[/]]

## MC2.5 | Cách bốn: đi bộ và ở lâu hơn ở chỗ tốt

Ba cách trên đều bốc từ $q$. Cách cuối thì khác: bắt đầu ở một kết quả rồi đi dần sang những kết quả khác, sao cho chỗ nặng ký được ghé nhiều hơn. Đó là MCMC, và bản đơn giản nhất là thuật toán **Metropolis**.

Mỗi bước, bạn đề xuất một chỗ mới. Nếu đề xuất đối xứng (từ đây sang đó dễ như từ đó về đây), hãy chấp nhận với xác suất $\min(1,\,\tilde w(\text{mới})/\tilde w(\text{cũ}))$. Chỗ mới nặng hơn thì luôn đi, nhẹ hơn thì thỉnh thoảng mới đi. Tỉ số này không cần hằng số chuẩn hóa.

Nếu bị từ chối, ta **đứng yên và đếm chỗ cũ thêm một lần**. Nhiều người viết mã bỏ qua lượt đứng yên vì tưởng nó không có thông tin, và phân phối thu được bị sai.

Kiểm tra trên ví dụ, với đề xuất là chọn đều một trong hai chỗ còn lại. Từ $C$ sang $B$: $\tfrac12\times\tfrac45=0{,}4$. Từ $B$ sang $C$: $\tfrac12\times1=0{,}5$.

Giả sử đám đông đã phân bố đúng theo đích, $0{,}5$ ở $C$ và $0{,}4$ ở $B$. Mỗi bước có $0{,}5\times0{,}4=0{,}2$ đi từ $C$ sang $B$, và $0{,}4\times0{,}5=0{,}2$ đi ngược lại. Hai dòng bằng nhau nên phân bố đứng yên. Tính chất này gọi là cân bằng chi tiết, và [M3](lesson:math-markov) nói kỹ hơn về phân phối dừng.

Xuất phát từ $A$, sau một bước phân phối là $(0;\,0{,}5;\,0{,}5)$, sau hai bước là $(0{,}1125;\,0{,}3875;\,0{,}5)$, đã rất gần đích.

Cái giá ở đây là *sự phụ thuộc*: bước sau dính với bước trước, nên 1000 bước thường không đáng giá bằng 1000 mẫu độc lập. Tệ hơn, nếu hai vùng tốt cách nhau bởi một vùng điểm rất thấp, chuỗi có thể ở mãi một phía. Nhìn vào, bạn thấy nó ổn định lắm, chỉ là nó chưa hề biết còn phía bên kia.

## MC2.6 | Vậy nên chọn cách nào?

Hãy nhìn vào việc bạn cần làm, rồi chọn cái giá mà bạn chịu được:

- Đích gần nguồn, và bạn cần mẫu độc lập, đúng phân phối: dùng rejection. Báo kèm tỉ lệ giữ.
- Chỉ cần một con số trung bình: dùng SNIS. Báo kèm ESS, trọng số lớn nhất và $N$.
- Sinh theo từng đoạn, giữa chừng đã chấm được điểm: dùng resampling. Báo kèm số phần mở đầu khác nhau.
- Có sẵn một điểm xuất phát tốt và biết cách sửa nhỏ: dùng MCMC. Chạy từ nhiều điểm xuất phát rồi so chúng với nhau.

Bạn có thể thắc mắc: [Best-of-N](lesson:hf-selection), tức sinh $N$ câu rồi lấy câu điểm cao nhất, có phải cách thứ năm không? Nó trông giống, nhưng nhắm tới một đích khác. Khi $N$ tăng, nó dồn dần vào câu điểm cao nhất mà $q$ sinh ra được, chứ không tiến về $q\cdot\exp(r/\beta)$. Từ nay, khi gặp một phương pháp "lấy mẫu theo reward", hãy hỏi: cho nó ngân sách vô hạn thì nó tiến về phân phối nào?

[[27 code]]
.title MC2 · Bốn cách trên cùng một ví dụ
.prompt Tính tay trước: tỉ lệ giữ của rejection, kỳ vọng của SNIS khi $N=1$, ESS của trọng số 1, 4, 5, và phân phối của Metropolis sau hai bước từ $A$.

Sau đó đổi trọng số thành 1, 4, 50 (nhớ đổi cả $M$). Bạn đoán con số nào xấu đi nhanh nhất?
.explain Mã liệt kê mọi trường hợp bằng phân số nên kết quả khớp chính xác với bài. Các dòng SNIS cho thấy kỳ vọng bò dần từ $1/3$ về phía $0{,}5$ khi $N$ tăng. Các `assert` ở cuối là những phép kiểm bạn vừa làm bằng tay, nên nếu đổi trọng số thì chúng sẽ báo lỗi.
[[/]]

[[28 conceptlab]]
% model=importance id=clab-mc-hard-targets
.lens Kéo hai phân phối $p$ và $q$ ra xa nhau. Trung bình sau khi sửa vẫn đúng, nhưng 100 mẫu còn đáng giá bao nhiêu mẫu?
[[/]]

[[29 summary]]
.items
- Rejection cho mẫu độc lập và đúng phân phối, đổi lại số lần bốc tăng rất nhanh khi chuỗi dài hoặc đích xa nguồn.
- SNIS dùng mọi mẫu nhưng lệch khi $N$ nhỏ. ESS đẹp không nói gì về những vùng chưa từng được bốc trúng.
- Resampling giữ mẫu tốt nhưng làm nghèo sự đa dạng. MCMC cho các mẫu dính nhau và có thể kẹt ở một vùng.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Trọng số đích là 1, 4, 5, máy bốc đều trên ba kết quả và $M=5$. Rejection sampling giữ lại bao nhiêu phần?
A) $1/3$
*B) $2/3$
C) $1/2$
D) $9/10$
E: Ba xác suất giữ là $1/5$, $4/5$ và $1$. Trung bình của chúng là $2/3$.

Q: Bạn chọn $M$ quá nhỏ, và mã cắt mọi xác suất giữ lớn hơn 1 về đúng 1. Chuyện gì xảy ra?
*A) Mẫu sai phân phối mà không có báo lỗi
B) Mẫu vẫn đúng, chỉ tốn nhiều lần bốc hơn
C) Mẫu đúng phân phối nhưng phụ thuộc nhau
D) Mẫu vẫn đúng, vì trọng số tự chuẩn hóa
E: Những kết quả có trọng số vượt mức $M$ đáng lẽ phải được giữ nhiều hơn nữa, nhưng không thể. Chúng xuất hiện ít hơn mức cần có.

Q: Chạy SNIS với đúng một mẫu $x_1$. Bạn nhận được gì?
A) Trung bình đúng theo $p$
B) Luôn bằng 0
*C) Chính $f(x_1)$, nên tính trung bình thì ra kỳ vọng theo $q$
D) Hằng số chuẩn hóa của $p$
E: Trọng số vừa ở tử vừa ở mẫu nên triệt tiêu. Phải có nhiều mẫu thì trọng số mới có tác dụng so mẫu này với mẫu kia.

Q: Ba mẫu có trọng số 1, 4, 5. ESS xấp xỉ bao nhiêu?
A) $3$
B) $1{,}5$
C) $0{,}42$
*D) $2{,}38$
E: $(1+4+5)^2/(1+16+25)=100/42\approx2{,}38$. ESS bằng 3 chỉ khi ba trọng số bằng nhau, và không bao giờ nhỏ hơn 1.

Q: Trong Metropolis, một đề xuất bị từ chối. Bạn ghi lại thế nào?
A) Bỏ qua bước này, không đếm gì
*B) Đếm trạng thái hiện tại thêm một lần
C) Khởi động lại chuỗi từ đầu
D) Chuyển sang trạng thái có trọng số cao nhất
E: Việc nán lại lâu ở chỗ nặng ký chính là cách chuỗi cho chỗ đó tỉ lệ cao. Bỏ các lượt đứng yên là xóa mất phần ấy.

Q: Tăng $N$ mãi, Best-of-N tiến về phân phối nào?
A) $q\cdot\exp(r/\beta)$ với một $\beta$ cố định
B) Chính $q$
*C) Dồn vào câu có điểm cao nhất mà $q$ sinh ra được
D) Phân phối đều trên các câu
E: Càng nhiều lần thử, câu tốt nhất càng gần mức điểm cao nhất trong vùng $q$ phủ. Phân phối với $\beta$ cố định thì vẫn giữ lại cả những câu điểm vừa phải.
[[/]]
