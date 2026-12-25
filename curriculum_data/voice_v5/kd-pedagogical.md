@lesson kd-pedagogical | KD8 | Pedagogical RL: Huấn Luyện Teacher Viết Lời Giảng Vừa Sức
@sig meaning.h3.p.p.p.anim.h3.p.h3.p.p.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Dạy thầy cách giảng bài: Pedagogical RL
@short
Thầy học cách giảng vừa sức
@lede
Thầy cầm sẵn đáp án, viết ra một lời giảng đúng từng chữ mà trò đọc xong vẫn không biết làm. Làm sao dạy chính người thầy ấy viết những bước mà trò có thể tự nghĩ ra?
@studio
- Chọn một đề toán nhỏ và viết hai lời giải, một lời đúng mà nhảy cóc, một lời vừa sức. Chỉ ra đúng chỗ mà người học sẽ vấp trong lời thứ nhất.
- Một lời giảng năm bước có xác suất $1/2$, $1/2$, $1/50$, $1/2$, $1/2$. Tính xác suất cả bài, rồi nói bước nào cần viết lại và vì sao.
- Lấy 20 mẫu SFT của bạn, xếp theo cú nhảy lớn nhất. Đọc năm mẫu đứng đầu: bạn sẽ viết lại, chia nhỏ hay bỏ đi?
@body

[[0 meaning]]
.why Cho teacher xem đáp án thì nó giải được nhiều bài hơn, nhưng cũng dễ viết ra những lời giải mà student không thể bắt chước. Bài báo này dùng RL để dạy teacher giảng cho vừa sức, và cách đo "vừa sức" của họ dùng được cả khi bạn không chạy RL.
.learn
- So ba cách đo một lời giảng có vừa sức hay không, và thấy hai cách đầu bị lừa ở đâu.
- Phân biệt một bước nhảy quá xa với một bước để lộ đáp án.
- Giải thích vì sao phải nhân hai phần thưởng thay vì cộng.
.pre KD4 về teacher biết nhiều hơn student, bài 3 về OPD, IT1 về độ bất ngờ.
.next KD9 kể về một dự án mà teacher viết, student chép, và chuyện gì hỏng theo; U9 đưa đáp án cho critic thay vì cho thầy.
[[/]]

## KD8.1 | Thầy biết đáp án, và đó là vấn đề

Một chuyến bay rời San Francisco lúc 21 giờ, tới Boston lúc 5 giờ sáng. Bay mấy tiếng? Trò trả lời 8, và sai. Thầy được cho xem đáp án là 5, liền viết lời giảng: "Đáp án là 5, vậy chuyến bay dài 5 tiếng." Không sai chữ nào. Nhưng trò chép theo thì học được một thói quen nguy hiểm: cứ nói ra một con số như thể nó hiển nhiên.

Giờ đọc lời giảng này: "Đồng hồ chênh 8 tiếng. Boston đi trước San Francisco 3 múi giờ. Vậy thời gian bay là $8-3=5$." Mỗi bước đều là thứ trò có thể tự nghĩ ra, chỉ là chưa nghĩ tới. Lần sau gặp chuyến bay khác, trò làm được.

Hai lời giảng đều đúng, và một bộ chấm đáp án sẽ cho chúng điểm bằng nhau. Bài [Pedagogical RL](https://oasys-lab.org/papers/pedagogical-rl.pdf) muốn phân biệt được chúng. Cách làm là lấy chính mô hình student, cho nó xem thêm đáp án để đóng vai thầy, rồi huấn luyện vai thầy ấy bằng RL. Từ đây "thầy" là teacher, "trò" là student. Phần thưởng đòi hai thứ cùng lúc: lời giảng phải đúng, và phải nằm trong tầm với của trò.

[[5 anim]]
% scene=teachsteps id=anim-kd-pedagogical-1
.lens Đổi qua ba lời giảng và theo dõi ba thước đo. Khi thêm hai mươi câu thừa, thước nào bỗng cho điểm đẹp dù cú nhảy vẫn còn nguyên?
[[/]]

## KD8.2 | Sao không để trò tự mò?

Đã có RL rồi, cho trò tự thử nhiều lần chẳng phải đơn giản hơn sao? Với bài quá khó thì thử bao nhiêu cũng trượt. Nếu trò chỉ giải được $0{,}5\%$ số lần, xác suất cả 16 lần thử đều hỏng là $0{,}995^{16}\approx0{,}92$. Ở [GR1](lesson:gr-group-design) bạn đã thấy nhóm như vậy cho tín hiệu bằng 0: 16 câu sai như nhau, trừ trung bình nhóm thì chẳng còn gì, và GRPO không biết khen câu nào.

Thầy được xem đáp án có thể đúng $60\%$. Khi đó 8 lần thử đều hỏng chỉ còn xác suất $0{,}4^8\approx0{,}0007$. Biết trước đáp án biến một bài toán gần như không có tín hiệu thành một bài đầy tín hiệu. Phần khó chuyển sang chỗ khác: làm sao trao lại điều đó cho người không được xem đáp án?

## KD8.3 | Đo "tầm với" thế nào cho đúng?

Muốn thưởng cho lời giảng vừa sức, trước hết phải đo được "vừa sức". Ta thử lần lượt ba cách.

**Cách một: xác suất trò tự viết ra cả lời giảng.** Nghe rất tự nhiên. Đem hai lời giảng ra so. Lời thứ nhất có một cú nhảy xác suất $1/100$ rồi chín bước hiển nhiên, xác suất $1$. Lời thứ hai có mười bước, bước nào cũng $1/2$. Nhân dọc theo từng lời, xác suất cả bài là $0{,}010$ và $(1/2)^{10}\approx0{,}00098$. Thước này chấm lời giảng cẩn thận thấp hơn mười lần, chỉ vì nó dài hơn.

**Cách hai: lấy trung bình theo token cho công bằng về độ dài.** Ta đo độ bất ngờ (surprisal), tức số đối của log xác suất, rồi chia cho số token. Lời có cú nhảy được $\ln100/10\approx0{,}461$, lời mười bước được $\ln2\approx0{,}693$. Số nhỏ là dễ theo, nên thước này lại chấm ngược. Tệ hơn nữa, thầy chỉ cần rắc thêm nhiều câu thừa dễ đoán là trung bình đẹp lên, trong khi cú nhảy vẫn nằm đó.

Nghĩ lại chuyện leo cầu thang. Bạn không ngã vì tổng chiều cao, cũng không ngã vì độ cao trung bình của bậc. Bạn ngã ở bậc cao bất thường. Điều cần đo là **chỗ gập ghềnh nhất**.

**Cách ba: tìm cú nhảy lớn nhất.** Ở mỗi token, lấy log xác suất của token trò thích nhất trừ log xác suất của token thầy viết, gọi là $d_t$. Thầy viết đúng thứ trò định viết thì $d_t=0$, dù xác suất ấy chỉ là $1/2$. Rồi ta gộp các $d_t$ bằng một phiên bản trơn của giá trị lớn nhất.

[[12 formula]]
% công thức (giữ nguyên): d_t=\log\pi_S(a_t^{\max})-\log\pi_S(\tau_t),\qquad G_{\text{jump}}=\exp\Big[-\frac{\lambda}{\beta}\log\Big(\frac1T\sum_{t}e^{\beta d_t}\Big)\Big]
.cap $\pi_S$ là trò, $\tau_t$ là token thầy viết, $a_t^{\max}$ là token trò thích nhất. $\beta$ càng lớn thì cú nhảy lớn nhất càng lấn át. $\lambda$ quyết định phạt nặng tới đâu. Điểm $1$ là không có cú nhảy nào.
[[/]]

Trong lab, tại cú nhảy, trò thích nhất một token có xác suất $0{,}60$. Với $\beta=2$ và $\lambda=1$, lời có cú nhảy được $0{,}053$, lời mười bước nhỏ được trọn $1{,}000$. Cuối cùng cũng có một thước chấm đúng ý ta.

:::slow Công thức dài thế, tính tay được không?
Được, vì với $\beta=2$, $\lambda=1$ nó rút gọn lại. $e^{d_t}$ là số lần token trò thích nhất hơn token thầy viết, và $G_{\text{jump}}$ bằng $1$ chia cho căn của trung bình các số lần ấy *bình phương*. Lời có cú nhảy: một chỗ hơn $0{,}60/0{,}01=60$ lần, chín chỗ hơn $1$ lần. Trung bình bình phương là $(3600+9)/10=360{,}9$, căn khoảng $19$, nên điểm là $1/19\approx0{,}053$. Một mình số $3600$ quyết định gần hết. $\beta$ lớn hơn thì mũ cao hơn, số lớn nhất càng lấn át.
:::

Sao không lấy thẳng giá trị lớn nhất cho gọn? Hãy thử một lời giảng có hai cú nhảy bằng nhau, mỗi chỗ hơn $12$ lần. Thầy sửa được một. Giá trị lớn nhất vẫn còn đó, điểm đứng yên ở $0{,}083$, và thầy không được khích lệ gì. Bản trơn thì đi từ $0{,}184$ lên $0{,}255$. RL chỉ học được từ những câu hơn kém nhau, nên một thước biết khen cho nửa đường giúp thầy tiến từng chút.

## KD8.4 | Dễ viết mà vẫn là gian lận

Thước đo trên có một điểm mù. Giả sử đề hỏi ai viết một cuốn sách, trò đang phân vân giữa hai tác giả. Thầy viết thẳng tên đúng. Trò cũng có thể tự đoán trúng tên ấy, nên $d_t$ nhỏ và không có cú nhảy nào. Nhưng thầy chọn tên ấy **vì đã xem đáp án**, và lời giảng không cho biết làm sao để chọn.

Bài báo gọi đó là rò rỉ, và đo nó bằng một câu hỏi khác: nếu cho trò xem đáp án, nó viết token này dễ hơn bao nhiêu? Token nào bỗng dễ hẳn lên là token dựa vào đáp án. Người ta trượt một cửa sổ vài token dọc lời giảng và lấy đoạn có mức tăng lớn nhất.

Trong lab, lời giảng theo múi giờ có cửa sổ tệ nhất chỉ tăng $0{,}17$ nat, được điểm $0{,}85$. Lời "đáp án là 5" tăng tới $1{,}82$ nat, còn $0{,}16$ điểm.

## KD8.5 | Nhân, đừng cộng

Giờ có hai phần thưởng: $R$ cho lời giảng đúng, $G$ cho lời giảng dễ theo. Phản xạ quen thuộc là cộng lại, $R+wG$, rồi chỉnh $w$. Lab cho thấy chuyện gì xảy ra với hai người thầy. Cả hai đều giải đúng một nửa số lần, và độ dễ hiểu trung bình đều là $0{,}5$. Thầy tốt dễ hiểu đúng những lúc giải đúng. Thầy dở thì dễ hiểu đúng những lúc giải sai, tức là giảng rất trôi chảy một điều không đúng.

Phép cộng cho hai người điểm bằng nhau ở mọi $w$, vì trung bình của tổng là tổng các trung bình, nên nó chỉ thấy hai số trung bình ấy. Phép nhân cho $0{,}45$ và $0{,}05$. Muốn có điểm $R\times G$, một lời giảng phải vừa đúng vừa dễ theo *trong cùng một lần*.

Nếu "đúng" và "dễ hiểu" chẳng liên quan gì nhau, trung bình của tích sẽ là $0{,}5\times0{,}5=0{,}25$. Thầy tốt hơn mức ấy $0{,}2$, thầy dở kém đúng $0{,}2$. Phần chênh này là hiệp phương sai ở [PB2](lesson:pb-moments): phép nhân thưởng cho việc hai thứ đi cùng nhau, còn phép cộng thì không nhìn thấy.

Khác biệt này không chỉ nằm trên giấy. Trong thí nghiệm mê cung của bài báo, trò học từ thầy được thưởng bằng phép nhân đạt $98\%$. Với phép cộng, tác giả thử sáu trọng số và cả sáu đều cho $0\%$. Thay cực đại trơn bằng trung bình cũng rơi về $0\%$ trong thiết lập chính.

## KD8.6 | Cho thầy một tờ nháp

Còn một lo ngại. Nếu mọi chữ thầy viết đều bị chấm là phải dễ hiểu, thầy sẽ không dám mò mẫm, thử sai hay lần ngược từ đáp án nữa. Mà đó lại là cách thầy tìm ra lời giảng hay.

Vì vậy thầy được một phần nháp riêng. Trong nháp, thầy tha hồ suy ngược từ đáp án. Viết nháp xong mới viết phần giảng. Chỉ phần giảng bị chấm độ dễ theo, và chỉ phần giảng tới tay trò. Gradient vẫn chạy qua cả hai phần, nên kiểu nháp nào dẫn tới lời giảng tốt cũng được củng cố.

Kết quả theo báo cáo của tác giả, trên bài tạo phân tử với Qwen3-14B, tỉ lệ đạt ngay trong một lần thử:

- Mô hình gốc: $2{,}27\%$.
- GRPO: $3{,}00\%$.
- Tự chưng cất có thêm thông tin riêng: $4{,}00\%$.
- Pedagogical RL: $11{,}05\%$.

Trên toán khó, pass@4 trung bình là 57,8%, so với 39,4% của GRPO. Tỉ lệ rò rỉ là 3%, so với 60% khi SFT thẳng trên lời giải của thầy chưa huấn luyện. Khi đọc hình theo dõi quá trình huấn luyện, để ý rằng riêng BrowseComp-Plus mỗi cấu hình chỉ có một seed, nên chưa biết kết quả dao động ra sao.

## KD8.7 | Đặt cạnh những cách chưng cất đã học

Ở [OPD](lesson:opd), trò viết bài, thầy chấm. Ở đây thầy viết bài mẫu, trò chép và học theo, còn độ khó của bài mẫu thì đo bằng chính trò. [KD4](lesson:kd-contracts) và [OD3](lesson:od-query-design) cũng gặp teacher được xem đáp án, nhưng teacher ở đó đứng yên. Điểm mới của bài này là **thầy cũng phải học**.

Chuyện trò gần như không nghĩ tới một token thì vừa gặp ở KD7. Bên ấy ta sửa loss cho khỏi bùng nổ. Bên này ta khiến thầy bớt viết ra những token như vậy.

Cái giá không nhỏ: vòng RL cho thầy rồi SFT cho trò lồng vào nhau, và mỗi lời giảng cần thêm một lượt chạy qua mô hình trò để chấm. Phương pháp cũng chỉ hữu ích khi biết đáp án thật sự giúp tìm ra cách làm. Có những bài nhìn đáp án xong vẫn không biết đi từ đâu; khi ấy thầy cũng bí như trò.

Dù chưa định chạy RL, bạn vẫn có thể mượn cây thước. Tính $d_t$ trên dữ liệu SFT đang có, mở 20 token gập ghềnh nhất ra đọc, rồi viết lại lời giải ở những chỗ đó. Việc này tốn đúng một lượt chạy mô hình, và nó cho bạn biết bộ dữ liệu của mình đang dạy suy luận hay đang dạy nói bừa một cách tự tin.

:::far Đáp án nên đưa cho ai?
Đáp án có sẵn lúc huấn luyện, trò thì không được xem. Bài này đưa nó cho thầy, nên phải canh chuyện rò rỉ. [U9](lesson:u-pvf) đưa nó cho critic, người đoán điểm. Critic chỉ làm mốc so sánh, nên mục tiêu RL không đổi, nhưng nó cũng không viết được bước nào cho trò học. Với bài mà trò luôn trượt, mốc chuẩn tới đâu cũng chưa đủ. Bài của bạn đang thiếu mốc tốt, hay thiếu lời giải để bắt chước?
:::

[[27 code]]
.title KD8 · Chấm điểm một lời giảng
.prompt Trước khi chạy, tính tay xác suất cả bài và độ bất ngờ trung bình của hai lời giảng đầu tiên. Đoán xem thước nào khen nhầm.

Sau đó thêm mười cặp `(1.0, 1.0)` vào lời có cú nhảy, giả làm mười câu thừa. Độ bất ngờ trung bình đổi ra sao, còn điểm cực đại thì sao?
.explain Bảng đầu so bốn lời giảng bằng bốn thước. Phần sau chấm rò rỉ cho hai lời giảng về chuyến bay, rồi so hai người thầy bằng phép cộng và phép nhân. Các xác suất đều do ta tự đặt để thấy cơ chế, không đo từ mô hình nào. Khi thêm mười câu thừa, độ bất ngờ trung bình giảm một nửa còn $0{,}230$, điểm cực đại đứng yên ở $0{,}017$. Điểm trơn cũng nhích từ $0{,}053$ lên $0{,}074$ vì công thức có chia cho $T$: nó khó bị lừa hơn trung bình, chứ không miễn nhiễm.
[[/]]

[[28 conceptlab]]
% model=information id=clab-kd-pedagogical
.lens Kéo $q(A)$ nhỏ dần trong khi dữ liệu vẫn hay cho A. Cross-entropy tăng chậm rồi vọt lên. Một cú nhảy trong lời giảng làm trò "đau" theo đúng kiểu ấy.
[[/]]

[[29 summary]]
.items
- Lời giảng khó theo vì một bước nhảy quá xa, nên hãy đo chỗ gập ghềnh nhất. Trung bình rất dễ làm đẹp bằng câu thừa.
- Rò rỉ là khi một token dễ viết hơn hẳn nhờ biết đáp án, kể cả khi trò cũng có thể đoán trúng.
- Nhân hai phần thưởng buộc lời giảng vừa đúng vừa dễ theo trong cùng một lần. Cộng thì không phân biệt được.
[[/]]

[[30 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[31 quiz]]
.qs
Q: Một lời giảng có một cú nhảy $1/100$, lời kia có mười bước $1/2$. Nếu chấm bằng xác suất trò viết ra cả bài, lời nào thắng?
A) Hai lời bằng nhau
*B) Lời có cú nhảy, dù khó theo hơn
C) Lời có mười bước nhỏ
D) Không so được vì độ dài khác nhau
E: $0{,}01$ so với $(1/2)^{10}\approx0{,}00098$. Thước này phạt lời giảng dài, bất kể từng bước có dễ hay không.

Q: Vì sao độ bất ngờ trung bình dễ bị lách?
*A) Thêm nhiều câu thừa dễ đoán là trung bình giảm
B) Vì nó phụ thuộc vào phần thưởng
C) Vì nó luôn bằng $0$
D) Vì phải biết đáp án mới tính được
E: Câu thừa kéo trung bình xuống mà cú nhảy vẫn còn nguyên. Trò vẫn vấp đúng chỗ cũ.

Q: Bài báo đo rò rỉ đáp án bằng cách nào?
A) Đo độ dài lời giảng
B) Đếm số lần thầy giải sai
C) Xem trò học nhanh hay chậm
*D) Xem token dễ viết hơn bao nhiêu khi trò được biết đáp án
E: Token nào chỉ dễ khi đã biết đáp án là token dựa vào đáp án. Người ta lấy cửa sổ vài token có mức tăng lớn nhất.

Q: Hai thầy có cùng tỉ lệ giải đúng và cùng độ dễ hiểu trung bình, chỉ khác là một người dễ hiểu lúc giải đúng, người kia dễ hiểu lúc giải sai. Thưởng $R+wG$ có phân biệt được họ không?
A) Có, khi $w$ đủ lớn
B) Có, khi $w=1$
*C) Không, với mọi $w$
D) Có, khi $w$ âm
E: Trung bình của tổng chỉ thấy hai trung bình riêng lẻ, mà chúng bằng nhau. Tích mới thấy "đúng" và "dễ hiểu" có xảy ra cùng lúc không.

Q: Phần nháp riêng của thầy được xử lý thế nào?
A) Gradient không đi qua nó
B) Nó được đưa vào dữ liệu SFT cho trò
*C) Nó không bị chấm độ dễ theo và không đưa cho trò
D) Nó bị phạt nặng gấp đôi phần giảng
E: Thầy cần chỗ để mò mẫm và suy ngược từ đáp án. Gradient vẫn đi qua phần nháp, nên cách nháp tốt cũng được củng cố.

Q: Trò giải được $0{,}5\%$ số lần. Xác suất cả 16 lần thử đều sai gần với số nào?
*A) $92\%$
B) $8\%$
C) $0{,}5\%$
D) $50\%$
E: $0{,}995^{16}\approx0{,}923$. Hầu hết các nhóm 16 câu không có câu nào đúng, nên RL trực tiếp gần như không có gì để học.
[[/]]
