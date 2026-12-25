@lesson rl-exploration | R18 | Khám Phá Sâu: Đếm, Tò Mò & Random Network Distillation
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.h3.p.p.formula.p.h3.p.p.anim.h3.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Khám phá sâu: thưởng cho điều mới lạ
@short
Khám phá sâu và RND
@lede
Phải bấm đúng mười nút liên tiếp mới thấy phần thưởng. Bấm bừa thì trung bình cả nghìn lần mới trúng một lần, còn agent biết tò mò chỉ cần vài lần chạy. Nó tò mò kiểu gì?
@studio
- Kể lại cái bẫy tivi nhiễu cho một người bạn không học kỹ thuật, sao cho bạn ấy hiểu vì sao có thứ nhìn mãi mà không học được gì.
- Tính hai con số: xác suất bấm bừa tới được ô 15, và số lần ghé cần thiết để $\beta/\sqrt n$ xuống dưới $0{,}1$ khi $\beta=0{,}5$.
- Bạn muốn khuyến khích LLM tìm nhiều cách giải toán khác nhau. Hãy nghĩ ra một thước đo "cách giải này có mới không" mà không dựa vào việc đếm token.
@body

[[0 meaning]]
.why Khi phần thưởng nằm sau một chuỗi dài hành động đúng, thử ngẫu nhiên gần như không bao giờ chạm tới nó, nên cũng chẳng có gì để học. Bài này cho agent một lý do để đi xa: tự thưởng khi gặp điều chưa biết.
.learn
- Tính cơ hội tới đích khi thử ngẫu nhiên, rồi so với cách thưởng theo số lần ghé.
- Giải thích RND hoạt động như một bộ đếm mềm.
- Phân biệt "mình chưa biết" với "thế giới vốn ngẫu nhiên" qua cái bẫy tivi nhiễu.
.pre R5 về UCB, khoản thưởng cho cái máy ít được kéo; R8 về Q-learning và $\varepsilon$-greedy.
.next R19 học từ những lần thất bại; R26 xem sự lạc quan được chứng minh thế nào.
[[/]]

## R18.1 | Mười lần đúng liên tiếp mới thấy phần thưởng

Hãy hình dung một hành lang có 10 ô, phần thưởng lớn nằm ở ô cuối. Ở mỗi ô có hai nút: một nút tiến thêm một ô, một nút đưa bạn về đầu và cho ngay $0{,}01$ điểm. Agent chưa biết gì nên bấm bừa. Muốn tới đích nó phải chọn đúng cả mười lần, nên cơ hội trong một lần chạy là $(1/2)^{10}$, tức 1 trên 1.024.

Chuyện còn tệ hơn khi agent bắt đầu học. Nó nhanh chóng biết rằng nút quay về cho $0{,}01$ điểm, còn nút tiến chưa cho gì. Thế là $\varepsilon$-greedy, vốn chọn nút đang có điểm cao nhất và lâu lâu mới thử bừa, bấm nút quay về gần như mọi lúc. Trong mô phỏng của bài, ta chạy nhiều lần rồi lấy lần đứng giữa: nó dùng hết 3.000 lượt vẫn chưa tới đích. Thêm một khoản thưởng cho điều mới lạ, con số này còn khoảng 7.

Ở [R5](lesson:rl-bandits), kéo một máy là biết kết quả ngay. Ở đây, một lần thử lẻ loi chẳng cho biết gì; phải thử **cả một chuỗi** mới có thông tin. Người ta gọi loại này là khám phá sâu.

[[5 anim]]
% scene=chainbonus id=anim-rl-exploration-1
.lens Chạy với "thưởng cho chỗ ít thử" trước và xem agent bị kéo dần về phía cuối hành lang. Sau đó đổi sang $\varepsilon$-greedy để thấy nó kẹt ở nút quay về.
[[/]]

## R18.2 | Thưởng cho chỗ ít ghé

Làm sao để agent muốn đi tới nơi nó chưa từng tới? Cách thẳng nhất là đếm. Gọi $n(s,a)$ là số lần đã thử hành động $a$ ở trạng thái $s$. Ta cộng vào reward một khoản thưởng, càng thử nhiều càng nhỏ:

[[8 formula]]
% công thức (giữ nguyên): r^{+}(s,a)=r(s,a)+\frac{\beta}{\sqrt{n(s,a)}}
.cap Reward thật, cộng thêm khoản thưởng cho sự mới lạ. Hệ số $\beta$ chỉnh mức tò mò.
[[/]]

Đây vẫn là khoản thưởng của UCB ở R5, bỏ phần logarit và gắn cho từng cặp trạng thái, hành động thay cho từng máy. Căn bậc hai cũng đến từ cùng một chỗ. Khi đo một đại lượng $n$ lần rồi lấy trung bình, sai số của trung bình giảm theo $1/\sqrt n$. Vậy khoản thưởng đang nói: "chỗ này có thể tốt hơn ta tưởng chừng này". Hành động chưa thử lần nào được coi là tốt nhất có thể.

Với bandit thì tới đây là xong. Với một hành lang thì chưa: khoản thưởng còn phải được **lan ngược** qua phương trình Bellman, y như reward thật. Khi đó ô thứ ba trở nên hấp dẫn vì nó *dẫn tới* ô thứ tư chưa ai ghé. Nếu agent chỉ nhìn khoản thưởng ở ngay bước hiện tại, nó không có lý do gì để đi xuyên qua những ô đã quen mà tới chỗ lạ.

:::slow Lan ngược làm ô quen đáng giá lên bao nhiêu?
Lấy ba ô liền nhau, $\beta=0{,}5$, $\gamma=0{,}9$, chưa thấy reward thật nào. Nút tiến ở ô 1 và ô 2 đã thử 100 lần, nên thưởng còn $0{,}5/10=0{,}05$. Nút tiến ở ô 3 mới thử một lần, thưởng $0{,}5$.

Chỉ nhìn trước mắt, nút tiến ở ô 1 đáng $0{,}05$. Cho lan ngược thì ô 3 đáng $0{,}5$, ô 2 đáng $0{,}05+0{,}9\times0{,}5=0{,}5$, và ô 1 cũng $0{,}5$. Gấp mười lần, dù bản thân nó chẳng còn gì mới.
:::

## R18.3 | Khi không đếm được

Hành lang 10 ô thì đếm dễ. Còn trong game Atari hay trong văn bản, gần như không có hai trạng thái nào giống hệt nhau, nên mọi số đếm đều bằng 1 và mất ý nghĩa. Ta cần một cách trả lời câu "chỗ này quen chưa?" mà biết coi hai trạng thái na ná nhau là gần như một.

[Random Network Distillation](https://arxiv.org/abs/1810.12894), viết tắt RND, có một mẹo rất gọn. Lấy một mạng nơ-ron với trọng số ngẫu nhiên rồi đóng băng nó. Lấy mạng thứ hai, dạy nó đoán đầu ra của mạng thứ nhất trên những trạng thái agent đã gặp. Đoán sai bao nhiêu thì thưởng bấy nhiêu.

[[14 formula]]
% công thức (giữ nguyên): b(s)=\lVert \hat f_\phi(s)-f_{\text{ngẫu nhiên}}(s)\rVert^2
.cap Khoản thưởng $b(s)$ là khoảng cách giữa điều mạng học đoán và điều mạng đóng băng trả ra.
[[/]]

Mạng ngẫu nhiên không biết điều gì hữu ích cả. Nó chỉ là một bài kiểm tra trí nhớ: trạng thái gặp nhiều thì mạng học đoán trúng, trạng thái lạ thì đoán trật. Trong ví dụ của bài, mỗi lần gặp làm khoảng cách còn $0{,}8$ lần, nên sai số bình phương còn $0{,}8^2=64\%$. Sau 10 lần gặp chỉ còn $1{,}15\%$, trong khi trạng thái chưa gặp vẫn nguyên $100\%$. Ta có một bộ đếm mềm mà không cần một ô nhớ cho từng trạng thái.

## R18.4 | Bẫy chiếc tivi nhiễu

Có lẽ bạn đang nghĩ: cần gì mạng ngẫu nhiên, cứ cho agent đoán khung hình tiếp theo rồi thưởng khi nó đoán sai là được. Ý này rất tự nhiên, và nó hỏng theo một cách đáng nhớ.

Đặt trong phòng một chiếc tivi chỉ phát nhiễu. Khung hình tiếp theo hoàn toàn ngẫu nhiên, nên đoán mãi vẫn sai, và phần thưởng không bao giờ cạn. Trong lab, sau 4.000 lần đoán một đồng xu, sai số vẫn là $0{,}25$. Agent sẽ ngồi xem tivi mãi.

R5 đã tách hai loại không chắc chắn, và chiếc tivi cho thấy hậu quả khi gộp chúng làm một. Loại thứ nhất do **chưa biết**, học thêm thì hết. Loại thứ hai do **thế giới vốn ngẫu nhiên**, học bao nhiêu cũng còn. Chỉ loại thứ nhất đáng để khám phá, mà sai số dự đoán thì đo cả hai cộng lại.

RND tránh được phần lớn cái bẫy, vì thứ nó phải đoán là một hàm cố định: cùng một khung hình thì luôn cùng một đáp án. Nhưng nếu chiếc tivi liên tục phát ra những khung hình *chưa từng có*, thì với RND chúng vẫn là trạng thái lạ, và cái bẫy còn đó.

:::far Phần loss học mãi không hết
[F2](lesson:g1-info) tách cross-entropy thành $H(p)+\mathrm{KL}(p\,\|\,q)$. Phần KL là chỗ mô hình còn đoán sai, học thì giảm. Phần $H(p)$ là độ ngẫu nhiên của chính dữ liệu, và đó là chiếc tivi. Vì vậy, một câu có loss cao chưa chắc là câu đáng học thêm: có thể mô hình còn yếu, cũng có thể câu ấy vốn đi tiếp kiểu nào cũng được. Lần tới khi định chọn dữ liệu huấn luyện theo loss, bạn hãy nhớ tới căn phòng này.
:::

[[19 anim]]
% scene=bandit id=anim-rl-exploration-2
.lens Nhìn lại khám phá ở mức một bước: thưởng cho máy ít thử giúp ta không bỏ rơi một máy tốt chỉ vì nó xui ở lần đầu.
[[/]]

## R18.5 | Bốn điều cần chú ý khi làm thật

Ý tưởng thì ngắn, nhưng khi cài đặt có bốn chỗ dễ vấp.

- Thang đo. Lúc đầu, sai số của RND có thể lớn gấp nhiều lần reward thật và lấn át nó. Hãy chia cho độ lệch chuẩn được cập nhật dần trong lúc chạy.
- Phần thưởng thay đổi theo thời gian. Cùng một trạng thái, hôm nay được thưởng, mai thì không. Bài báo xử lý bằng hai đầu value, một cho reward thật, một cho thưởng khám phá, mỗi đầu có hệ số chiết khấu riêng.
- Ranh giới ván chơi. Thưởng khám phá thường được cộng xuyên qua lúc agent chết. Nếu cứ chết là mất hết điều mới lạ phía sau, agent sẽ sợ thử.
- Lúc báo điểm. Tắt thưởng khám phá đi, vì nó không thuộc loại phần thưởng thêm được R13 bảo đảm giữ nguyên thứ hạng. Ta quan tâm agent làm nhiệm vụ giỏi tới đâu, không quan tâm nó thấy bao nhiêu thứ mới.

## R18.6 | Với LLM thì sao?

Agent ở hành lang bắt đầu từ con số không. Mô hình ngôn ngữ thì đã được huấn luyện trước, nên "bấm bừa" của nó vốn đã khá hợp lý. Khó khăn nằm ở chiều ngược lại: nó quá chắc chắn, và càng học RL thì càng chỉ còn vài kiểu trả lời quen thuộc.

Vì vậy, các cách khuyến khích khám phá cũng khác. Bạn có thể lấy nhiều mẫu hơn, giữ entropy ở mức vừa phải ([U4](lesson:u-entropy)), cho mô hình bắt đầu từ giữa một lời giải có sẵn ([AG4](lesson:ag-cold-start)), hoặc đổi hẳn mục tiêu sang "giải được ít nhất một lần" ([R28](lesson:rl-maxrl)). Đếm số lần gặp một token không nói lên nhiều. Đếm số *cách giải* khác nhau thì có.

Muốn đọc kỹ hơn, bạn có thể xem chương 2 của Sutton và Barto, rồi phần intrinsic reward (phần thưởng tự sinh) trong [cuốn tổng quan của Murphy](https://arxiv.org/abs/2412.05265).

[[25 code]]
.title R18 · Hành lang mười ô, RND thu nhỏ và tivi nhiễu
.prompt Trước khi chạy, tính xác suất bấm bừa tới đích và phần sai số RND còn lại sau 10 lần gặp. Sau đó đổi $\beta$ từ $0{,}5$ xuống $0{,}001$ rồi đoán: agent còn tới đích nhanh không?
.explain So hai con số trung vị: $\varepsilon$-greedy chạm trần 3.000 lượt, còn cách thưởng theo số đếm cần 7. Phần sau in sai số còn lại của RND và sai số đoán đồng xu, một bên cạn dần, một bên đứng yên quanh $0{,}25$.
[[/]]

[[26 conceptlab]]
% model=retention id=clab-rl-exploration
.lens Mạng học đoán của RND cũng có thể quên: khi nó bận học những chỗ mới, một chỗ lâu không ghé có thể trông "lạ" trở lại. Kéo trọng số của việc mới và xem việc cũ bị quên bao nhiêu.
[[/]]

[[27 summary]]
.items
- Thưởng khám phá chỉ kéo được agent đi xa khi nó lan ngược qua Bellman như reward thật.
- RND đo độ quen thuộc bằng sai số khi đoán đầu ra của một mạng ngẫu nhiên đã đóng băng.
- Thưởng theo sai số đoán tương lai sẽ kẹt ở nơi vốn ngẫu nhiên, vì sai số ở đó không bao giờ cạn.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Hành lang cần mười bước đúng liên tiếp, mỗi bước chọn một trong hai nút. Bấm bừa tới đích với xác suất bao nhiêu?
A) 1/512
B) 1/20
*C) 1/1024
D) 1/100
E: Mỗi bước đúng với xác suất $1/2$, mười bước độc lập thì nhân lại: $(1/2)^{10}$.

Q: Vì sao khoản thưởng khám phá có dạng $1/\sqrt n$?
A) Để khoản thưởng không bao giờ giảm
*B) Vì sai số của trung bình sau $n$ lần đo giảm theo $1/\sqrt n$
C) Để reward thật luôn bằng 0
D) Vì $n$ luôn là số chính phương
E: Khoản thưởng bằng đúng cỡ "có thể tốt hơn ta tưởng". Đo nhiều thì điều chưa biết còn ít, thưởng cũng ít.

Q: RND thưởng cho agent dựa trên sai số khi đoán cái gì?
A) Khung hình tiếp theo
*B) Đầu ra của một mạng ngẫu nhiên đã đóng băng
C) Hành động mà con người sẽ chọn
D) Reward thật của nhiệm vụ
E: Đáp án của mạng đóng băng không đổi, nên gặp đủ nhiều thì đoán trúng và phần thưởng cạn dần.

Q: Một agent được thưởng theo sai số đoán khung hình kế tiếp. Nó gặp chiếc tivi phát nhiễu. Chuyện gì xảy ra?
A) Nó bỏ đi ngay vì tivi không có ích
B) Nó không nhận được phần thưởng nào
C) Nó học cách đoán đúng rồi rời đi
*D) Nó đứng xem mãi vì sai số không giảm
E: Nhiễu vốn ngẫu nhiên, học bao nhiêu cũng không đoán được, nên phần thưởng không cạn.

Q: Mỗi lần ghé làm sai số đoán còn $0{,}8$ lần. Sau 10 lần ghé, sai số *bình phương* còn khoảng bao nhiêu?
*A) 1%
B) 11%
C) Đúng 0%
D) 80%
E: Bình phương thì mỗi lần nhân $0{,}8^2$, nên sau 10 lần còn $0{,}8^{20}\approx0{,}0115$. Đáp số 11% là sai số chưa bình phương.

Q: Khi báo cáo kết quả cuối cùng, ta nên làm gì với thưởng khám phá?
*A) Tắt đi, chỉ tính reward thật
B) Cộng vào điểm cho đầy đủ
C) Dùng nó thay cho reward thật
D) Nhân đôi để thấy rõ hơn
E: Thưởng khám phá là công cụ lúc huấn luyện. Người đọc kết quả muốn biết agent làm nhiệm vụ tốt tới đâu.
[[/]]
