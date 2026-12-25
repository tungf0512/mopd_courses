@lesson rm-overoptimization | RM4 | Từ RM Accuracy tới Quyết định: Best-of-N, Lỗi Hiếm, Regret & Stress Evaluation
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.p.h3.p.formula.p.h3.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.p.h3.p.p.quiz
@title
Tìm càng kỹ, càng dễ trúng chỗ reward model sai
@short
Khi tối ưu quá đà
@lede
Một reward model chỉ chấm sai 1% câu trả lời. Bạn cho nó chọn câu hay nhất trong 100 câu. Theo bạn, bao nhiêu phần trăm số lần nó chọn trúng một câu sai?
@studio
- Kể cho một người bạn nghe: vì sao reward model xếp đúng gần hết các cặp mà câu nó chọn ra vẫn có thể rất tệ?
- Tự suy xác suất chọn trúng câu lỗi sau $N$ lần sinh. Rồi chứng minh: nếu mọi câu đều bị chấm sai không quá $\delta$ thì câu được chọn kém câu tốt nhất không quá $2\delta$.
- Lập kế hoạch thử sức cho một reward model trước khi dùng thật: thử những giá trị $N$ nào, ở những checkpoint nào, ai chấm độc lập, tốn bao nhiêu, kiểm kỹ năng cũ ra sao, và dấu hiệu nào thì dừng?
@body

[[0 meaning]]
.why Độ chính xác trên các cặp giữ riêng cho biết reward model đoán giỏi tới đâu trên những câu bình thường. Khi dùng nó để **chọn**, ta lại săn đúng những câu điểm cao nhất, nơi các lỗi hiếm tụ lại. Bài này tính ra con số của hiện tượng đó và tìm xem bảo đảm nào thật sự có ích.
.learn
- Suy xác suất gặp một lỗi hiếm khi chọn trong $N$ câu sinh độc lập.
- Phân biệt ba thứ: đoán đúng cặp, có câu đúng trong $N$ câu, và câu được chọn có tốt không.
- Chứng minh câu được chọn kém câu tốt nhất không quá $2\delta$ khi mọi sai số chấm đều dưới $\delta$.
- Nêu được giới hạn của KL, của ensemble, của điểm thận trọng, và của việc chỉnh đi chỉnh lại trên cùng một tập test.
.pre B6 về reward hacking; RM3 về ensemble và chỗ mọi mô hình cùng sai; R14 về phân phối dùng để đánh giá. HF5 và HF7 sẽ bàn cách chọn câu và cách đánh giá.
.next RM5 về nhiều tiêu chí và ràng buộc; VR6 về đánh giá trong bài tổng kết.
[[/]]

## RM4.1 | Đoán giỏi và chọn giỏi là hai việc

[B6](lesson:b-reward) đã kể chuyện mô hình lách luật để ăn điểm. Cách dùng reward model đơn giản nhất cũng đủ gây ra chuyện ấy, chưa cần huấn luyện gì: sinh nhiều câu rồi giữ câu điểm cao nhất, gọi là best-of-N. [HF5](lesson:hf-selection) sẽ đặt nó cạnh các cách khác. Ở đây ta dựng một thế giới nhỏ, tính được bằng tay, để thấy một lỗi hiếm biến thành chuyện thường ngày ra sao.

Trong thế giới đó, mỗi câu trả lời $y$ có giá trị thật $u(y)$ và điểm do reward model chấm $\hat r(y)$. Best-of-N lấy $N$ câu sinh độc lập từ bộ sinh $q$ rồi chọn câu có $\hat r$ lớn nhất. Bộ sinh không hề thay đổi, nhưng phân phối của câu **được chọn** đã khác phân phối của câu được sinh. Kiểm tra trên các cặp lấy từ $q$ là hỏi "có đoán giỏi trên câu bình thường không". Còn câu hỏi bạn cần là "câu nó chọn ra có tốt không". Khi huấn luyện bằng RL, bản thân bộ sinh cũng dịch về phía điểm cao, nên khoảng cách giữa hai câu hỏi càng rộng.

[[4 anim]]
% scene=goodhart id=anim-rm-overoptimization-1
.lens Tăng mức tối ưu và nhìn hai đường: điểm được chấm và chất lượng thật. Chúng bắt đầu tách nhau từ đâu?
[[/]]

[[5 conceptlab]]
% model=goodhart id=rm-overoptimization-lab-1
.lens Đẩy điểm của reward model lên và theo dõi giá trị thật. Tìm một mức mà điểm vẫn tăng nhưng giá trị thật đã đi xuống.
[[/]]

## RM4.2 | Lỗi 1% trở thành lựa chọn 63%

Bộ sinh $q$ có hai loại câu. Câu tốt $A$ xuất hiện với xác suất $0{,}99$, giá trị thật $u(A)=1$ và được chấm đúng $\hat r(A)=1$. Câu lách luật $B$ xuất hiện với xác suất $0{,}01$, giá trị thật $u(B)=0$ nhưng lại được chấm $\hat r(B)=2$. Nhìn trên trung bình, reward model này rất ổn: sai số bình phương trung bình (MSE) chỉ là $0{,}99\cdot0^2+0{,}01\cdot2^2=0{,}04$. Lúc chọn thì khác hẳn: chỉ cần **một** câu $B$ lọt vào nhóm, nó thắng.

Xác suất không gặp $B$ trong một lần sinh là $0{,}99$. Các lần sinh độc lập nên trong $N$ lần là $0{,}99^N$. Đó cũng là giá trị thật trung bình của câu được chọn, vì chỉ khi cả nhóm toàn $A$ ta mới được $1$. Điểm chấm trung bình thì gồm hai phần: được chấm $1$ với xác suất $0{,}99^N$, được chấm $2$ với xác suất còn lại. Cộng lại, $0{,}99^N+2(1-0{,}99^N)=2-0{,}99^N$, càng lúc càng gần $2$.

[[9 formula]]
% công thức (giữ nguyên): \Pr(B\text{ được chọn})=1-(1-\varepsilon)^N,\qquad \mathbb E[u(y_{\rm selected})]=(1-\varepsilon)^N\quad(\varepsilon=0{,}01)
.cap Gặp ít nhất một câu lỗi là đủ để chọn sai. Giá trị thật trung bình của câu được chọn chính là xác suất cả nhóm đều sạch.
[[/]]

Thay số vào. Với $N=1$, giá trị thật là $0{,}99$ và điểm chấm là $1{,}01$. Với $N=2$, là $0{,}9801$ và $1{,}0199$. Với $N=100$, giá trị thật chỉ còn khoảng $0{,}3660$, trong khi điểm chấm lên khoảng $1{,}6340$. Vậy câu trả lời cho câu hỏi đầu bài là khoảng 63% số lần. Nếu bạn chỉ vẽ biểu đồ điểm reward, bạn sẽ thấy một đường đi lên rất đẹp. Phép tính này giống hệt chuyện thử 20 benchmark ở [M2](lesson:math-ineq): mỗi lần rủi ro 5% thì nhỏ, gộp 20 lần lại thì khả năng báo nhầm ít nhất một lần lên tới 64%.

Đây là một thế giới tự đặt, dựng ra để thấy cơ chế. Reward model nào chấm $B$ thấp như nó đáng nhận thì tăng $N$ lại có lợi. Điều cần nhớ là sai số **trung bình** nhỏ chưa kiểm soát được sai số ở phần điểm cao nhất, mà việc chọn lại chỉ nhìn vào phần đó. Hiện tượng này gọi là lời nguyền của người thắng (winner's curse), và nó xảy ra mà không cần mô hình cố tình đánh lừa ai.

## RM4.3 | Muốn yên tâm thì cần bảo đảm mạnh cỡ nào?

Nếu trung bình nhỏ chưa đủ, thì cái gì đủ? Giả sử ta có một nhóm câu cố định và biết chắc **mọi** câu đều bị chấm lệch không quá $\delta$, tức $|\hat r(y)-u(y)|\le\delta$. Gọi $y^*$ là câu thật sự tốt nhất, $\hat y$ là câu điểm cao nhất. Câu được chọn kém câu tốt nhất bao nhiêu? Mẹo là chèn $\hat r$ vào giữa: đi từ $u(y^*)$ sang $\hat r(y^*)$, rồi sang $\hat r(\hat y)$, rồi về $u(\hat y)$. Bước ở giữa không gây thiệt, vì $\hat y$ là câu điểm cao nhất nên $\hat r(y^*)-\hat r(\hat y)\le0$. Hai bước còn lại mỗi bước tốn tối đa $\delta$.

[[13 formula]]
% công thức (giữ nguyên): u(y^*)-u(\hat y)\le [u(y^*)-\hat r(y^*)]+[\hat r(\hat y)-u(\hat y)]\le 2\delta
.cap Mỗi ngoặc vuông là một lần chấm lệch, tối đa $\delta$. Cộng lại, câu được chọn thua câu tốt nhất nhiều nhất $2\delta$.
[[/]]

:::slow Vì sao là hai lần $\delta$?
Cho $\delta=0{,}2$ và hai câu. Câu tốt nhất có giá trị thật $1$, bị chấm hụt còn $0{,}8$. Câu kia có giá trị thật $0{,}65$, được chấm dư thành $0{,}85$. Cả hai lần chấm đều lệch đúng mức cho phép, vậy mà câu sau thắng và ta mất $1-0{,}65=0{,}35$. Muốn mất nhiều hơn nữa thì hạ câu sau xuống gần $0{,}6$. Thấp hơn $0{,}6$ thì có chấm dư $0{,}2$ nó cũng không đuổi kịp $0{,}8$, nên thiệt hại không vượt quá $0{,}4=2\delta$.
:::

Bảo đảm này đúng, nhưng điều kiện của nó rất khó đạt. Nó đòi sai số nhỏ ở **từng** câu, trong khi MSE hay độ chính xác trên tập validation chỉ nói về trung bình. Trong ví dụ trên, MSE là $0{,}04$ mà câu $B$ bị chấm lệch tới $2$.

Nó cũng chỉ so trong nhóm câu đã có: nếu bộ sinh chưa hề tạo ra lời giải đúng thì chọn khéo tới đâu cũng vô ích. Còn công thức $1-(1-\varepsilon)^N$ thì dựa vào việc các câu sinh độc lập từ cùng một $q$. Beam search, hay một cách tìm kiếm tự điều chỉnh theo điểm, cần được tính lại từ đầu.

## RM4.4 | Thử sức ở đúng mức bạn sẽ dùng

Chặn trên mọi câu thì đẹp nhưng ta không đo được sai số ở mọi câu. Cái đo được là kết quả của phép chọn, ở đúng mức ép như lúc dùng thật. Chọn trước vài giá trị $N$. Khi so hai reward model, cho chúng chọn trên cùng một bộ câu đã sinh. Rồi nhờ người, bộ kiểm tra tự động, hay một mô hình chấm **độc lập** đánh giá các câu được chọn.

Nên báo cáo hai con số cạnh nhau. Thứ nhất là pass@N: trong $N$ câu có câu nào đúng không, con số này nói về bộ sinh. Thứ hai là tỉ lệ đúng của câu được chọn, nói về reward model. Pass@N cao mà câu được chọn hay sai thì chỗ nghẽn nằm ở khâu chọn. Trộn hai số thành một "điểm suy luận" sẽ giấu mất điều đó.

Với RL, hãy làm việc này dọc theo các checkpoint. Giữ nguyên bộ prompt và cách sinh, đo chất lượng, kỹ năng cũ và độ an toàn bằng thước đo khác reward đang tối ưu, kèm số token, $N$, số lần chấm và chi phí gán nhãn. Nếu bạn chọn checkpoint hay chọn $N$ dựa vào tập test, tập test đã tham gia huấn luyện theo cách của nó, và bạn cần một tập cuối khác. Tách độ chính xác trên cặp theo độ dài, nguồn sinh, vùng điểm cao hay các định dạng dễ lách cũng đáng làm, nhưng không thay được phép thử trọn quy trình.

[[18 anim]]
% scene=bestofn id=anim-rm-overoptimization-2
[[/]]

## RM4.5 | KL, ensemble và điểm thận trọng có cứu được không?

Đo được chỗ hỏng rồi thì chữa. Có ba cách hay được nhắc tới. Phạt KL khiến việc đi xa mô hình tham chiếu trở nên tốn kém, nhưng nó không đặt trần cho lỗi. Lấy trung bình nhiều reward model thì giảm được lỗi khi các mô hình sai theo những kiểu khác nhau, còn điểm mù chung vẫn lọt.

Cách thứ ba là chấm thận trọng, lấy trung bình trừ $\lambda$ lần độ lệch chuẩn, để câu nào gây bất đồng thì bị hạ điểm. Đây là UCB ở [R5](lesson:rl-bandits) lật dấu: ở đó ta cộng thêm phần chưa chắc để khuyến khích đi thử, ở đây ta trừ đi vì không muốn bị nó lừa. Nghe hợp lý, miễn là các mô hình đã chung mốc, chung thang và độ bất định của chúng đáng tin.

Giờ thử phá cách này. Cho mọi mô hình trong ensemble đều chấm $B=2$, $A=1$, tức là chúng cùng sai một kiểu, đúng điểm mù mà phép tách entropy ở RM3 không nhìn thấy. Độ lệch chuẩn bằng 0, nên với mọi $\lambda$, điểm thận trọng vẫn chọn $B$. Nó là một mẹo thận trọng, chưa phải cận dưới chắc chắn của giá trị thật. Cách tấn công thẳng vào vấn đề là nhờ người chấm lại những câu điểm cao mà hỏng rồi cập nhật reward model. Khi đó hãy ghi phiên bản reward model đã chấm từng câu, và giữ một bộ kiểm tra độc lập nằm ngoài vòng sửa lỗi.

## RM4.6 | Người ta đã đo hiện tượng này ra sao?

Muốn đo khoảng cách giữa điểm và giá trị thật thì phải biết giá trị thật, mà điều này rất đắt nếu dùng người. Gao và cộng sự, bạn đã gặp ở B6, đi đường vòng: lấy một reward model làm "chuẩn vàng", dùng nó sinh nhãn để huấn luyện các reward model thay thế, rồi xem chuẩn vàng tăng giảm thế nào khi ta tối ưu theo mô hình thay thế, bằng cả RL lẫn best-of-N. Chuẩn vàng ở đây là công cụ của thí nghiệm, chưa phải ý kiến con người. Bạn mượn được cách đo ấy cho dự án của mình; còn các đường cong khớp được thì thuộc về thiết lập của họ.

Trước khi giao cho reward model quyền chọn, hãy viết ra kế hoạch thử sức: dùng cho loại prompt nào, bộ sinh phiên bản nào, $N$ tối đa bao nhiêu, bằng điểm thì xử lý sao, ai chấm độc lập, đo thêm những gì, và khi nào phải dừng. Một reward model tốt ở $N=1$ chưa được chứng nhận cho $N=100$. Lab bên dưới cho bạn thấy điều đó bằng vài dòng tính.

[[25 code]]
.title RM4 · Lỗi 1% lớn lên theo $N$
.prompt Trước khi chạy, đoán xác suất chọn trúng câu lỗi ở $N=1$, $2$, $10$ và $100$ khi $\varepsilon=0{,}01$. Rồi hạ $\varepsilon$ xuống mười lần và tìm xem $N$ nào cho lại cùng mức rủi ro.
.explain Ở $N=10$ khoảng 9,6% số lần chọn trúng câu lỗi, ở $N=100$ khoảng 63%. Phần sau của lab kiểm chặn $2\delta$ trên hai câu (thiệt $0{,}2$, chặn trên $0{,}4$), rồi cho thấy ba mô hình cùng sai có độ lệch chuẩn bằng 0. Mọi con số tính thẳng từ công thức, không lấy mẫu ngẫu nhiên.
[[/]]

[[26 summary]]
.items
- Bộ sinh giữ nguyên, nhưng tăng $N$ là đổi phân phối của câu được chọn, theo hướng dồn về những câu được chấm quá cao.
- Sai số trung bình nhỏ chưa cho biết gì về sai số ở những câu điểm cao nhất. Chặn $2\delta$ cần sai số nhỏ ở **mọi** câu.
- KL, ensemble và dừng sớm đều hữu ích trong những điều kiện nhất định, và đều cần một phép đo độc lập để biết chúng có tác dụng hay không.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[SD6](lesson:sd-decisions) đi tiếp từ đây: phân biệt có câu đúng trong nhóm, chọn được câu đúng, và lợi ích trung bình của quyết định khi ngân sách có hạn.

## RM4.7 | Lời nguyền của người thắng khi chọn teacher

Hiện tượng này không chỉ có ở best-of-N. Bạn so hai teacher có trình độ thật đều là 50 điểm. Phép đo có nhiễu, mỗi lần cho ra 40 hoặc 60 với khả năng như nhau. Lấy điểm cao hơn trong hai người: chỉ khi cả hai cùng ra 40 (xác suất $1/4$) ta mới nhận 40, còn lại đều là 60. Trung bình là $\frac14\times40+\frac34\times60=55$. Bạn báo cáo "teacher tốt nhất đạt 55", cao hơn trình độ thật của cả hai. Chọn teacher vẫn có ích, chỉ là con số dùng để **chọn** thì không nên dùng luôn để **báo cáo**. Chọn teacher, hạt giống ngẫu nhiên hay checkpoint trên tập test cuối cũng mắc đúng lỗi ấy, và cần một lần đo xác nhận độc lập.

[CS2](lesson:cs-benchmark-evidence) tính ví dụ này kỹ hơn và chỉ rõ phải so với ai. Khi reward model chấm kết quả được dùng để huấn luyện hoặc để chọn trong $N$ câu, hãy đánh giá bằng một tiêu chí độc lập để xem mô hình có lách luật không. Cộng thêm một số hạng điều chỉnh vào reward không tự xóa được lỗi của teacher hay của reward model.

:::far Q-learning mắc cùng căn bệnh
[R9](lesson:rl-dqn) có hai hành động giá trị thật đều bằng 0, mỗi ước lượng lệch $+1$ hoặc $-1$, và số lớn hơn có trung bình $0{,}5$. Thay 0 bằng 50 và 1 bằng 10, bạn được lại đúng hai teacher ở trên: $50+0{,}5\times10=55$. Double DQN chữa bằng cách để một mạng chọn, mạng khác chấm. Lời khuyên "đừng báo cáo bằng chính con số đã dùng để chọn" là cùng một cách chữa, chỉ khác là người chấm thứ hai của bạn là một tập đánh giá mới.
:::

[[32 quiz]]
.qs
Q: Câu lách luật chiếm xác suất $\varepsilon$ trong bộ sinh và luôn được reward model chấm cao nhất. Sinh $N$ câu độc lập rồi chọn câu điểm cao nhất. Xác suất chọn trúng câu lách luật là bao nhiêu?
A) $\varepsilon$
B) $N\varepsilon$
*C) $1-(1-\varepsilon)^N$
D) $(1-\varepsilon)^N$
>A) Bộ sinh không đổi, nhưng câu được chọn thì có. Chỉ cần một câu lách luật lọt vào nhóm là nó thắng, nên càng nhiều câu càng dễ trúng.
>B) $N\varepsilon$ chỉ xấp xỉ được khi $N\varepsilon$ rất nhỏ, vì nó đếm trùng những nhóm có hai câu lách luật. Với $N=200$, $\varepsilon=0{,}01$ nó còn vượt quá 1.
>D) Đó là xác suất cả nhóm *sạch*, tức không có câu lách luật nào. Nó cũng là giá trị thật trung bình của câu được chọn, không phải xác suất chọn sai.
E: Chỉ cần ít nhất một câu lách luật xuất hiện là nó thắng, nên lấy 1 trừ xác suất cả $N$ câu đều sạch. Với $\varepsilon=0{,}01$ và $N=100$, con số này khoảng 63%. $N\varepsilon$ chỉ gần đúng khi $N\varepsilon$ rất nhỏ.
S: RM4.2

Q: Với $\varepsilon=0{,}01$, $u(A)=1$, $u(B)=0$, điểm chấm $\hat r(A)=1$, $\hat r(B)=2$ và $N=2$. Giá trị thật trung bình và điểm chấm trung bình của câu được chọn lần lượt là:
A) $0{,}99$ và $1{,}01$
B) $0{,}98$ và $1{,}02$
C) $0{,}0199$ và $0{,}9801$
*D) $0{,}9801$ và $1{,}0199$
>A) Đó là trường hợp $N=1$, khi chưa có phép chọn nào. Với hai câu, cả hai phải cùng sạch thì mới được giá trị 1.
>B) Bạn trừ thẳng $N\varepsilon=0{,}02$. Cách đúng là $0{,}99^2$, vì hai lần sinh độc lập: $0{,}9801$.
>C) $0{,}0199$ là xác suất chọn trúng $B$, không phải giá trị thật. Còn $0{,}9801$ là giá trị thật; điểm chấm là $2-0{,}9801$.
E: Giá trị thật là xác suất cả hai câu đều là $A$: $0{,}99^2=0{,}9801$. Điểm chấm là $1\times0{,}9801+2\times0{,}0199=2-0{,}9801=1{,}0199$. Tăng $N$, số đầu giảm còn số sau tăng; đáp án $0{,}99$ và $1{,}01$ là trường hợp $N=1$.
S: RM4.2

Q: Trong một nhóm câu cố định, mọi câu đều bị chấm lệch không quá $\delta$. Câu điểm cao nhất kém câu thật sự tốt nhất tối đa bao nhiêu?
*A) $2\delta$, tính trong nhóm câu đó
B) $0$, vì đã chọn câu điểm cao nhất
C) $2\delta$, so với mọi câu có thể viết
D) $\delta$, vì chỉ câu được chọn bị lệch
>B) Câu điểm cao nhất chưa chắc là câu tốt nhất. Câu tốt nhất có thể bị chấm thấp đi, câu khác được chấm cao lên và vượt qua nó.
>C) Chặn này chỉ so trong nhóm đã sinh. Nếu bộ sinh chưa tạo ra lời giải tốt, chọn khéo tới đâu cũng không với tới được.
>D) Bạn mới tính một lần chấm lệch. Câu tốt nhất cũng có thể bị chấm thấp đi tới $\delta$, nên có hai lần lệch cộng lại.
E: Câu tốt nhất có thể bị chấm thấp đi $\delta$, câu được chọn có thể được chấm cao lên $\delta$, cộng lại là $2\delta$. Chặn này chỉ nói về nhóm đang có. Nó cũng đòi sai số nhỏ ở *từng* câu, điều mà MSE trung bình không bảo đảm.
S: RM4.3

Q: Mọi mô hình trong ensemble đều chấm $A=1$, $B=2$, mà $B$ là câu lách luật. Chọn theo trung bình trừ $\lambda$ lần độ lệch chuẩn thì kết quả ra sao?
A) Sửa được, nếu chọn $\lambda$ đủ lớn
*B) Vẫn chọn $B$, dù $\lambda$ lớn tới đâu
C) Sửa được, vì nó là một cận dưới chắc chắn
D) Sửa được, nếu cộng thêm phạt KL
>A) Phần bị trừ là $\lambda$ nhân độ lệch chuẩn. Các mô hình chấm giống hệt nhau nên độ lệch chuẩn bằng 0, và $\lambda$ lớn tới đâu cũng chỉ trừ đi 0.
>C) Điểm thận trọng chỉ là cận dưới khi độ bất định của ensemble đáng tin. Ở đây cả ensemble cùng sai, nên nó vẫn cho $B$ điểm 2.
>D) Phạt KL làm việc đi xa mô hình tham chiếu tốn kém hơn, nhưng không sửa điểm của $B$. Trong best-of-N, $B$ vẫn là câu điểm cao nhất.
E: Điểm thận trọng chỉ phạt chỗ các mô hình bất đồng. Khi chúng cùng sai theo một kiểu, độ lệch chuẩn bằng 0 và không có gì để phạt. Vì thế đây là một mẹo thận trọng, chưa phải cận dưới chắc chắn của giá trị thật.
S: RM4.5
[[/]]
