@lesson sd-decisions | SD6 | Chọn Giữa Nhiều Câu Trả Lời: Answer Mass, Self-consistency, Best-of-N & MBR
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.ul.p.p.summary.reflist.quiz
@title
Có nhiều câu trả lời rồi, chọn câu nào? Bỏ phiếu, best-of-N và MBR
@short
Bỏ phiếu, best-of-N, MBR
@lede
Bạn hỏi mô hình một câu năm lần và nhận năm lời giải. Nộp lời nào? Lời giải có xác suất cao nhất, đáp án xuất hiện nhiều nhất, hay lời được chấm điểm cao nhất? Ba cách này có thể cho ba câu trả lời khác nhau.
@studio
- Dùng một tập câu trả lời duy nhất để chỉ cho bạn mình thấy bốn "người thắng" có thể khác nhau: đường suy luận, đáp án, câu điểm cao nhất, và câu có lợi ích kỳ vọng lớn nhất.
- Tự tính khối lượng $0{,}6$ của đáp án B, mức $0{,}67232$ khi có người chấm hoàn hảo, và lợi ích $0{,}575$. Rồi dựng một ví dụ mà càng bỏ phiếu nhiều càng chắc chắn sai.
- Viết kế hoạch so sánh ba cách chọn trên tác vụ của bạn: câu trả lời sinh từ đâu, rút đáp án thế nào, ai chấm, xử lý hòa hoặc không có đáp án ra sao, tốn bao nhiêu lần gọi, và báo cáo con số nào.
@body

[[0 meaning]]
.why Sinh nhiều câu trả lời rồi chọn một là cách tăng chất lượng mà không cần huấn luyện lại. Nhưng mỗi cách chọn đang tối ưu một thứ khác nhau. Biết rõ mình đang tối ưu gì, bạn sẽ đoán trước được khi nào nó giúp và khi nào nó hại.
.learn
- Gộp xác suất của nhiều đường suy luận cùng dẫn tới một đáp án.
- Nêu điều kiện để bỏ phiếu có ích, và cách nó hỏng.
- Phân biệt "trong $N$ câu có ít nhất một câu đúng" với "hệ thống chọn được câu đúng".
- Tính lợi ích kỳ vọng và ước lượng nó từ mẫu mà không nhân trọng số thừa.
.pre SD1 về xác suất cả câu; SD4 về tìm chuỗi điểm cao nhất; PB2 về kỳ vọng. RM4 và N6 sẽ gặp lại chuyện chọn một câu trong nhiều câu.
.next SD8 về đánh giá và log-xác suất; VR6 là bài thực hành tổng hợp.
[[/]]

## SD6.1 | Sinh xong rồi vẫn còn một quyết định

Hãy tách công việc làm hai người. Người thứ nhất viết ra nhiều câu trả lời, bằng cách lấy mẫu hoặc tìm kiếm. Người thứ hai đọc chúng và chọn một câu để nộp. Đổi người thứ hai, chất lượng đầu ra đổi theo, dù trọng số mô hình không nhúc nhích. Vì vậy, khi thấy một con số độ chính xác, bạn cần hỏi ba điều: các câu được sinh từ phân phối nào, chọn theo luật nào, và tổng cộng tốn bao nhiêu.

Người thứ hai có vài phong cách quen thuộc. Họ có thể chọn chuỗi có xác suất cao nhất, tức sequence MAP mà SD4 đi tìm. Họ có thể bỏ phiếu theo đáp án, hoặc lấy câu được reward model hay bộ kiểm tra chấm cao nhất (best-of-N). Và họ có thể chọn câu có lợi ích kỳ vọng lớn nhất (minimum Bayes risk), cách này SD6.5 sẽ giảng.

Mỗi phong cách có điểm mù riêng. Chuỗi có xác suất cao nhất chưa chắc mang đáp án phổ biến nhất. Câu được chấm cao nhất cũng có thể chỉ là câu khai thác được lỗ hổng của bộ chấm; [RM4](lesson:rm-overoptimization) sẽ tính xem chuyện này tệ đi nhanh thế nào khi $N$ tăng.

[[4 anim]]
% scene=bestofn id=anim-sd-decisions-1
.lens Lấy câu điểm cao nhất trong $N$ câu. Mỗi lần tăng $N$, phần lợi thêm được nhỏ dần thế nào?
[[/]]

[[5 conceptlab]]
% model=bestofn id=sd-decisions-lab-1
.lens Đổi số lần thử và xác suất đúng mỗi lần. Rồi nghĩ xem phép tính này sai đi đâu nếu có những đề mà mô hình không bao giờ giải được.
[[/]]

## SD6.2 | Đáp án thắng dù không đường nào của nó thắng

Giả sử mô hình có ba đường suy luận $r_1,r_2,r_3$ với xác suất $0{,}4$; $0{,}35$; $0{,}25$. Đường $r_1$ ra đáp án A, hai đường kia đều ra B.

Hỏi "đường nào có xác suất cao nhất?", ta được $r_1$, tức đáp án A. Hỏi "đáp án nào có xác suất cao nhất?", ta phải gộp mọi đường cùng tới một đáp án: A có $0{,}4$, B có $0{,}35+0{,}25=0{,}6$. B thắng, dù không đường nào của nó đứng đầu. Phép gộp này trong xác suất gọi là lấy biên (marginalize) qua các đường suy luận. [CL3](lesson:cl-hmm) có đúng cặp câu hỏi ấy: Viterbi tìm một đường mạnh nhất, còn forward cộng mọi đường.

Trong thực tế ta không biết các xác suất ấy, nên lấy nhiều mẫu độc lập rồi đếm đáp án. Tần suất đếm được là ước lượng cho phân phối của đáp án **dưới chính phân phối bạn dùng để sinh**. Dùng temperature hay top-p thì đó không còn là phân phối đáp án của mô hình gốc $\pi$ nữa.

Cách rút đáp án cũng ảnh hưởng. $1/2$ và $0{,}5$ nên được tính là một, nhưng luật này phải đặt ra từ trước, và cần thử với những cặp trông giống nhau mà nghĩa khác. Bỏ đi các câu không rút được đáp án cũng làm đổi tập người bỏ phiếu.

## SD6.3 | Khi nào bỏ phiếu có ích?

Bỏ phiếu theo đáp án, hay self-consistency, nghe rất hợp lý: nhiều lời giải cùng ra một đáp số thì đáp số ấy đáng tin. Lập luận đó đúng, nhưng có điều kiện.

Nền của nó là luật số lớn ở [F1](lesson:g1-prob). Khi các mẫu độc lập và cách rút đáp án cố định, tỉ lệ phiếu của mỗi đáp án tiến về xác suất của đáp án ấy. Nếu đáp án đúng cũng là đáp án phổ biến nhất của mô hình, thì đủ phiếu là nó sẽ đứng đầu. Để ý là chỉ cần **nhiều phiếu nhất**, không cần quá 50%, khi có nhiều hơn hai đáp án.

Giờ đảo một điều kiện: đáp án phổ biến nhất của mô hình là một đáp án sai. Luật số lớn vẫn đúng nguyên như vậy, và thêm mẫu chỉ khiến kết quả bám chắc hơn vào đáp án sai đó. Các lời giải trông đa dạng, hay temperature lớn hơn 0, đều không cứu được.

Độc lập cũng dễ bị hiểu nhầm. Các lần bốc có thể độc lập về số ngẫu nhiên, mà vẫn cùng mắc một hiểu lầm vì đến từ một mô hình. Nếu các câu lại đến từ một phép tìm kiếm, hoặc vô tình dùng chung trạng thái ngẫu nhiên, thì ngay cả sự độc lập ban đầu cũng mất. Cuối cùng, hãy quyết định sẵn: hòa thì sao, không ai đủ phiếu thì có được phép bỏ trống không, câu không đọc được thì tính thế nào. Đó là một phần của thuật toán.

## SD6.4 | "Có một câu đúng" khác "chọn được câu đúng"

Best-of-N sinh $N$ câu rồi lấy câu được chấm cao nhất. Để biết nó có thể tốt tới đâu, tưởng tượng một người chấm hoàn hảo, luôn nhận ra câu đúng nếu có. Người ấy chỉ thất bại khi **cả** $N$ câu đều sai. Nếu mỗi lần đúng với xác suất $s$ và các lần độc lập, xác suất cả $N$ câu sai là $(1-s)^N$, nên

$$\text{pass@}N=1-(1-s)^N$$

Với $s=0{,}2$ và $N=5$, ta được $1-0{,}8^5=0{,}67232$. Một mô hình chỉ đúng 20% mỗi lần bỗng đạt 67%, nghe rất ấn tượng.

Nhưng con số ấy thuộc về người chấm hoàn hảo. Bộ chấm thật có thể bỏ qua câu đúng hoặc mê một câu sai. Vì vậy pass@$N$ là mức **trần** cho mọi bộ chọn làm việc trên cùng những câu ấy với cùng định nghĩa đúng sai, còn hệ thống bạn triển khai sẽ nằm ở đâu đó phía dưới. Khi báo cáo, hãy ghi kèm số câu sinh, số lần gọi bộ chấm và tổng số token. So hai hệ thống khác $N$ mà không nói chi phí thì rất dễ kết luận nhầm.

:::far Cùng công thức, lần này kẻ hưởng lợi là lỗi
$1-(1-s)^N$ là xác suất một chuyện xảy ra ít nhất một lần trong $N$ lần thử. Ở đây chuyện ấy là "có câu đúng" nên ta mừng. SD2 dùng nó cho một token vô lý lọt vào câu dài. [RM4](lesson:rm-overoptimization) dùng nó cho câu lách luật mà reward model chấm nhầm rất cao: mỗi lần chỉ 1%, nhưng $N=100$ thì khoảng 63% số lần câu được chọn chính là nó. Tăng $N$ cho câu đúng thêm cơ hội, và cho câu lách luật thêm y như vậy.
:::

## SD6.5 | Đặt điều mình muốn vào công thức

Các cách trên đều xem đáp án là đúng hoặc sai. Với dịch hay tóm tắt, một câu có thể gần đúng. Minimum Bayes risk, viết tắt MBR, xử lý chuyện này bằng một hàm lợi ích $u(a,r)$: nếu câu tốt thật sự là $r$ mà ta nộp $a$, ta được bao nhiêu điểm? Ta không biết $r$, chỉ có phân phối $q(r\mid x)$ trên các khả năng, nên chọn $a$ có lợi ích kỳ vọng lớn nhất:

$$a^\star=\arg\max_a\sum_r q(r\mid x)\,u(a,r)$$

Nếu gọi mất mát là âm của lợi ích, đây chính là làm nhỏ mất mát kỳ vọng, nên mới có chữ "risk". Các câu đem ra chọn và các câu dùng để tham chiếu không nhất thiết là cùng một tập.

Thử với ba khả năng A, B, C có xác suất $0{,}4$; $0{,}35$; $0{,}25$. Câu nào so với chính nó cũng được 1 điểm. B và C gần giống nhau, được $0{,}9$. A khác hẳn hai câu kia, được 0. Vậy nếu ta nộp B, có $0{,}35$ khả năng được trọn 1 điểm (sự thật là B), $0{,}25$ khả năng được $0{,}9$ (sự thật là C), còn lại được 0. Tính cho cả ba câu:

- $U(A)=0{,}4$
- $U(B)=0{,}35+0{,}9\times0{,}25=0{,}575$
- $U(C)=0{,}25+0{,}9\times0{,}35=0{,}565$

Xác suất cao nhất thuộc về A, nhưng luật này chọn B, vì nộp B thì gần như an toàn cả khi sự thật là C. Hai kết quả không mâu thuẫn: chúng trả lời hai câu hỏi khác nhau. Và B chỉ đáng chọn nếu hàm $u$ thật sự phản ánh điều bạn cần.

## SD6.6 | Đừng nhân xác suất hai lần

Trong đời thật ta không cộng được trên mọi $r$, nên thay bằng mẫu: bốc độc lập $r_1,\dots,r_m$ từ $q$ rồi lấy trung bình $u(a,r_j)$. Tới đây có một lỗi rất tự nhiên. Công thức gốc có $q(r)$, nên nhiều người nhân thêm $q(r_j)$ vào từng mẫu. Như vậy là tính hai lần: câu có xác suất cao vốn đã **xuất hiện nhiều hơn** trong mẫu rồi.

:::slow Đếm thử với mười mẫu
Sự thật là A với xác suất $0{,}8$, là B với $0{,}2$. Nộp A thì được 1 điểm nếu sự thật là A, được 0 nếu là B, nên lợi ích kỳ vọng của A là $0{,}8$. Bốc mười mẫu, giả sử ra đúng tám A và hai B. Trung bình thường là $8/10=0{,}8$, khớp. Còn nếu nhân mỗi mẫu với xác suất của nó rồi mới cộng, ta được $8\times0{,}8/10=0{,}64$. Con số $0{,}8$ đã có mặt trong tám lần xuất hiện, nhân thêm là bình phương nó.
:::

Lỗi ngược lại là xóa các câu trùng để "gọn" danh sách. Tần suất chính là thứ mang thông tin về $q$, xóa đi là mất, trừ khi bạn giữ số lần lặp làm trọng số.

Danh sách từ beam search cũng không thay cho mẫu được, vì như SD4 đã nói, chúng được chọn vì điểm cao. Nếu vẫn muốn dùng, hãy nói rõ bạn gán trọng số thế nào. Còn khi câu tham chiếu lấy từ một phân phối khác với phân phối bạn quan tâm, bạn cần thêm điều kiện về vùng phủ, sẽ bàn ở [SD8](lesson:sd-protocol). Và dù ước lượng chuẩn tới đâu, MBR cũng chỉ chọn được trong số câu bạn đưa cho nó.

## SD6.7 | So sánh ba cách chọn cho công bằng

Muốn so bỏ phiếu, best-of-N và MBR, hãy giữ nguyên mọi thứ ngoài luật chọn: cùng cách sinh, cùng prompt và khuôn mẫu, cùng ngân sách. Ghi lại cách rút đáp án, hàm chấm, luật hòa và cách xử lý câu hỏng. Nếu có tinh chỉnh gì, tinh chỉnh trên tập dev, để dành tập cuối cho lần chấm cuối. Về thời gian, $N$ câu không nhất thiết chậm gấp $N$ lần, vì chúng có thể chạy cùng một batch, dừng sớm, hoặc dài ngắn khác nhau, nên hãy đo thay vì đoán.

Lab bên dưới dùng lại đúng ba đường suy luận và bảng lợi ích ở trên. Làm xong, thử áp câu hỏi này vào một bài báo bất kỳ: khi họ nói độ chính xác tăng, hệ thống đang chọn đường, chọn đáp án hay chọn lợi ích kỳ vọng? Nếu chỉ luật chọn thay đổi thì mô hình chưa học thêm được gì.

[[24 code]]
.title SD6 · Ba đường suy luận, bốn cách chọn
.prompt Từ ba xác suất $2/5$, $7/20$, $1/4$, hãy tính khối lượng của mỗi đáp án, pass@5 với $s=1/5$, và lợi ích kỳ vọng của A, B, C. Sau đó hạ độ giống nhau giữa B và C từ $0{,}9$ xuống: tới mức nào thì A lại thắng?
.explain Mọi xác suất và bảng lợi ích đều cho sẵn, nên kết quả là chính xác, không có sai số lấy mẫu. Ngoài đời bạn phải ước lượng cả hai, và chất lượng bộ chấm thường là phần yếu nhất.
[[/]]

## SD6.8 | Bỏ phiếu giúp chỗ mạnh, làm hại chỗ yếu

SD6.3 nói bỏ phiếu bám vào đáp án phổ biến nhất. Ta đo xem mạnh tới đâu. Câu hỏi có hai đáp án, mỗi lần sinh đúng với xác suất $p$, các lần độc lập.

- $p=0{,}6$: một lần được $0{,}6$, ba phiếu được $0{,}648$, năm phiếu được $0{,}683$.
- $p=0{,}4$: một lần được $0{,}4$, ba phiếu còn $0{,}352$, năm phiếu còn $0{,}317$.

Con số $0{,}648$ gồm hai phần. Cả ba phiếu đúng: $0{,}6^3=0{,}216$. Đúng hai trong ba: $3\times0{,}6^2\times0{,}4=0{,}432$, với số 3 là ba cách chọn xem phiếu nào sai.

Bỏ phiếu khuếch đại xu hướng sẵn có. Ở những câu mô hình thường sai, thêm phiếu là thêm chắc chắn sai. Vì vậy điểm trung bình cả bộ đề có thể tăng trong khi nhóm câu khó tệ đi, và bạn chỉ thấy nếu tách riêng từng nhóm.

Khi các đáp án sai tản ra, tình hình dễ thở hơn. Đáp án đúng chiếm 40%, còn mỗi đáp án sai dưới 10%, thì với đủ phiếu, đáp án đúng vẫn dẫn đầu. Điều kiện là nó phải **phổ biến hơn từng đáp án sai**. Tuy nhiên các lần sinh từ cùng một mô hình hay chia sẻ cùng một hiểu lầm, nên lợi ích thật thường thấp hơn các con số tính theo giả định độc lập.

[[30 summary]]
.items
- Đường suy luận có xác suất cao nhất chưa chắc dẫn tới đáp án có xác suất cao nhất. Muốn so đáp án, phải gộp mọi đường cùng tới nó.
- Thêm phiếu làm kết quả ổn định hơn quanh đáp án phổ biến nhất, kể cả khi đáp án ấy sai.
- pass@$N$ là mức trần với người chấm hoàn hảo. Kết quả thật của best-of-N hay MBR còn tùy bộ chấm, hàm lợi ích và ngân sách.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Ba đường suy luận có xác suất $0{,}4$; $0{,}35$; $0{,}25$ và lần lượt ra đáp án A, B, B. Đáp án nào có xác suất cao nhất?
A) A, với $0{,}4$
*B) B, với $0{,}6$
C) B, với $0{,}35$
D) B, với $0{,}3$
>A) Bạn đã chọn theo đường có xác suất cao nhất. Đề hỏi đáp án, nên phải cộng mọi đường cùng tới một đáp án.
>C) Bạn chọn đúng đáp án nhưng chỉ lấy đường mạnh nhất của nó. Hai đường cùng ra B phải cộng lại.
>D) Bạn đã lấy trung bình hai đường của B. Hai đường là hai cách khác nhau cùng tới B, nên xác suất phải cộng.
E: Hai đường cùng ra B nên phải cộng lại: $0{,}35+0{,}25=0{,}6$, lớn hơn $0{,}4$ của A. Chỉ nhìn từng đường riêng lẻ mới thấy A dẫn đầu, dù không đường nào của B đứng đầu.
S: SD6.2

Q: Mỗi lần thử đúng với xác suất $0{,}2$, các lần độc lập. Người chấm hoàn hảo xem 5 câu thì chọn được câu đúng với xác suất bao nhiêu?
A) $0{,}2$
B) $1$
*C) $0{,}67232$
D) $0{,}32768$
>A) $0{,}2$ là xác suất đúng của một lần thử. Người chấm hoàn hảo được xem năm câu và chỉ cần một câu đúng.
>B) Bạn đã cộng $5\times0{,}2$. Các lần thử có thể cùng đúng, nên cộng thẳng là đếm trùng.
>D) $0{,}8^5$ là xác suất cả năm câu đều sai. Đề hỏi phần còn lại: $1-0{,}8^5$.
E: Người chấm hoàn hảo chỉ thất bại khi cả năm câu sai: $1-0{,}8^5=0{,}67232$. Đây là mức trần; bộ chấm thật có thể bỏ qua câu đúng hoặc mê một câu sai, nên sẽ đạt thấp hơn.
S: SD6.4

Q: $p(A,B,C)=(0{,}4;\,0{,}35;\,0{,}25)$. Mỗi câu giống chính nó 1 điểm, B và C giống nhau $0{,}9$, các cặp khác 0. Chọn theo lợi ích kỳ vọng thì được câu nào?
A) A, với $0{,}4$
B) B, với $0{,}6$
C) C, với $0{,}575$
*D) B, với $0{,}575$
>A) Đó là câu có xác suất cao nhất. Luật này cộng cả phần điểm kiếm được khi sự thật là câu khác, mà A không giống câu nào.
>B) Bạn đã coi B và C giống hệt nhau. Chúng chỉ giống $0{,}9$, nên phần của C chỉ góp $0{,}9\times0{,}25$.
>C) Bạn đã nhân $0{,}9$ vào xác suất của chính câu đang xét. So với chính nó thì được 1 điểm; $0{,}9$ chỉ dùng khi sự thật là câu kia.
E: $U(B)=0{,}35+0{,}9\times0{,}25=0{,}575$, nhỉnh hơn $U(C)=0{,}25+0{,}9\times0{,}35=0{,}565$ và $U(A)=0{,}4$. Chọn theo xác suất cao nhất thì lại ra A; hai luật trả lời hai câu hỏi khác nhau.
S: SD6.5

Q: Bạn bốc độc lập 10 câu tham chiếu từ $q$, trong đó câu $r_1$ xuất hiện 4 lần. Ước lượng $\mathbb{E}_q[u(a,r)]$ thế nào cho đúng?
*A) Trung bình $u(a,r_j)$ trên cả 10 mẫu
B) Giữ mỗi câu một lần rồi lấy trung bình
C) Lấy thứ hạng trong beam làm trọng số
D) Nhân mỗi mẫu với $q(r_j)$ rồi mới cộng
>B) Bốn lần xuất hiện của $r_1$ chính là thông tin về $q$. Xóa trùng là coi mọi câu nặng như nhau.
>C) Danh sách beam được chọn vì điểm cao, không phải mẫu bốc từ $q$. Thứ hạng của nó không cho biết tần suất.
>D) $r_1$ xuất hiện 4 lần vì $q(r_1)$ lớn. Nhân thêm $q(r_1)$ là tính xác suất ấy hai lần.
E: Câu có xác suất cao đã xuất hiện nhiều lần hơn trong mẫu, nên trung bình thường đã mang sẵn trọng số $q$. Nhân thêm $q$ là tính hai lần, còn bỏ mẫu trùng là xóa mất thông tin tần suất.
S: SD6.6

Q: Câu hỏi có hai đáp án, mỗi lần sinh đúng với xác suất $0{,}4$. Bỏ 5 phiếu độc lập thì độ chính xác là bao nhiêu?
A) $0{,}683$
B) $0{,}4$
C) $0{,}352$
*D) $0{,}317$
>A) $0{,}683$ là xác suất đáp án sai thắng, cũng là độ chính xác khi $p=0{,}6$. Ở đây đáp án đúng là phía thiểu số.
>B) $0{,}4$ là độ chính xác của một lần sinh. Bỏ phiếu đổi con số này theo hướng của đáp án phổ biến hơn.
>C) $0{,}352$ là kết quả với ba phiếu. Năm phiếu còn khuếch đại thêm, nên con số thấp hơn nữa.
E: Đáp án đúng cần ít nhất 3 trong 5 phiếu, xác suất khoảng $0{,}317$. Đáp án phổ biến hơn là đáp án sai, nên càng nhiều phiếu kết quả càng bị đẩy về phía sai. Số $0{,}683$ là của trường hợp $p=0{,}6$.
S: SD6.8
[[/]]
