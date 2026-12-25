@lesson rl-constraints-risk | R17 | Reward, Cost và Risk trong RL: CMDP, Lagrangian, Chance Constraints & CVaR
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Giỏi việc mà vẫn trong ngân sách: ràng buộc và rủi ro trong RL
@short
Ràng buộc, chi phí và rủi ro
@lede
Agent của bạn giải bài rất giỏi, nhưng thỉnh thoảng đốt sạch ngân sách gọi công cụ. Trừ bớt điểm mỗi lần tốn kém có đủ để nó biết giữ chừng không?
@studio
- Một sự cố hiếm gây thiệt hại $100$ với xác suất $0{,}001$. Dùng nó để giải thích ba kiểu yêu cầu: chi phí trung bình thấp, xác suất vượt mức thấp, và không lần nào được vượt.
- Tự tính lại ba con số trong bài: tỉ lệ trộn $x=0{,}2$ với reward $1{,}4$, mức phạt $\eta=4$ khiến hai policy hòa nhau, và CVaR $0{,}6$ của một phần tư kết cục tệ nhất.
- Viết một trang đặc tả cho agent của bạn: đo reward và chi phí bằng đơn vị gì, ngân sách áp cho trung bình hay cho từng lần chạy, kiểm tra trên dữ liệu nào, và điều gì bạn vẫn chưa biết chắc.
@body

[[0 meaning]]
.why Gộp mọi mong muốn vào một điểm số thì tiện, nhưng "điểm trung bình cao" có thể che đi những lần chạy vượt ngân sách hoặc hỏng nặng. Bài này giúp bạn nói rõ mình muốn gì: phạt cho đắt, đặt trần chi phí, hay chăm lo cho những kết cục xấu nhất.
.learn
- Phân biệt phạt trong reward với ba loại ràng buộc: trên trung bình, trên xác suất, trên từng lần chạy.
- Giải tay một bài toán trộn hai policy dưới ngân sách, và hiểu hệ số Lagrange tăng giảm ra sao.
- Tính CVaR ở đuôi xấu cho một phân phối có các khối xác suất rời rạc mà không lấy nhầm khối ở biên.
- Đọc một con số chi phí và biết nó chưa bảo đảm điều gì.
.pre R1 và R2 về return kỳ vọng; R13 về phần thưởng thêm; R14 về cách đánh giá policy; CA2 về nhân tử Lagrange; F4 về bước gradient. R16 nếu công việc chạy liên tục.
.next R21 học cả phân phối của return nên tính được CVaR cho từng hành động. HF3 dùng khoản phạt KL, cùng kiểu đổi chác với hệ số phạt ở đây.
[[/]]

## R17.1 | Ba cách nói "đừng tốn quá nhiều"

Giả sử bạn huấn luyện một agent biết gọi công cụ. Nó đạt điểm cao, nhưng gọi quá nhiều lần, trả lời quá chậm, hoặc lâu lâu gây ra một lỗi hiếm mà nặng. Bạn muốn sửa điều đó. Trước khi chọn thuật toán, hãy để ý rằng câu "đừng tốn quá nhiều" có thể mang ba nghĩa.

Nghĩa thứ nhất là *đổi chác*: tốn một chút cũng được nếu điểm tăng đủ nhiều. Ta trừ chi phí vào reward với một hệ số phạt. Nghĩa thứ hai là *giới hạn*: chỉ xét những policy có chi phí không vượt trần, rồi chọn cái giỏi nhất trong đó. Nghĩa thứ ba là *lo cho đuôi xấu*: hai policy cùng trung bình, ta chọn cái có những lần tệ nhất đỡ tệ hơn.

Để viết cho gọn, gọi $J_r(\pi)$ là reward kỳ vọng, $J_c(\pi)$ là chi phí kỳ vọng và $d$ là ngân sách. Reward và chi phí phải được đo cùng một kiểu: cùng cộng có chiết khấu, cùng cộng trong một ván, hoặc cùng tính trung bình dài hạn. So điểm của cả ván với chi phí mỗi bước là so hai thứ khác đơn vị.

Có hai điều nên nhớ ngay từ đầu. Chi phí *kỳ vọng* nhỏ vẫn cho phép vài lần chạy rất đắt. Và trung bình đo được từ vài lần chạy nằm dưới $d$ chưa có nghĩa là kỳ vọng thật nằm dưới $d$.

[[3 anim]]
% scene=pareto id=anim-rl-constraints-risk-1
.lens Mỗi hệ số phạt chọn ra một điểm trên đường biên. Tăng dần hệ số và xem bạn phải trả bao nhiêu điểm hữu ích để bớt vi phạm.
[[/]]

[[4 conceptlab]]
% model=risk id=rl-constraints-risk-lab-1
.lens Kéo xác suất chọn policy mạo hiểm và để ý hai chuyện khác nhau: chi phí kỳ vọng còn trong ngân sách không, và điểm sau khi phạt đang ưa bên nào.
[[/]]

## R17.2 | Đặt ngân sách vào đề bài

Hãy viết nghĩa thứ hai thành toán. Một MDP có thêm tín hiệu chi phí và ngân sách gọi là *constrained MDP*, viết tắt CMDP:

$$\max_\pi J_r(\pi)\quad\text{với điều kiện}\quad J_c(\pi)\le d$$

Bạn có thể đặt nhiều ràng buộc cùng lúc. Những policy thỏa hết các ràng buộc tạo thành tập **khả thi**, và câu hỏi đầu tiên luôn là tập này có rỗng không. Nếu công việc cần ít nhất ba lần gọi công cụ mà ngân sách chỉ cho hai, chạy thêm một triệu bước cập nhật cũng vô ích, phải quay lại sửa đề.

Chi phí cũng khó đo như reward. Nó có thể ngẫu nhiên, đến muộn, hoặc phụ thuộc vào thứ agent không nhìn thấy. Nó cần đơn vị, nguồn đo và cách đánh giá riêng. Ràng buộc đúng trong môi trường huấn luyện cũng có thể sai khi đem ra dùng thật.

Với agent LLM có một chỗ dễ sót. Khi tính loss, ta thường che các token do công cụ trả về, vì mô hình không sinh ra chúng. Che như vậy chỉ có nghĩa là không tính gradient ở đó. Lần gọi công cụ ấy vẫn tốn tiền và thời gian, nên vẫn phải cộng vào chi phí.

## R17.3 | Hệ số phạt không biết ngân sách của bạn là bao nhiêu

Trần ngân sách nghe rườm rà hơn khoản phạt, nên rất nhiều người nghĩ: cứ phạt chi phí thật nặng là sẽ nằm trong ngân sách. R13 đã nghi ngờ câu ấy bằng một ví dụ nhỏ. Ta lấy lại đúng ví dụ đó, tính cho hết, và tìm xem khoản phạt trượt ở đâu.

Có hai policy. Policy an toàn được reward 1, chi phí 0. Policy mạo hiểm được reward 3, chi phí $0{,}5$. Đầu mỗi ván, ta tung xúc xắc: chọn mạo hiểm với xác suất $x$, ngược lại chọn an toàn, rồi giữ nguyên lựa chọn cho tới hết ván. Reward kỳ vọng là $1+2x$, chi phí kỳ vọng là $0{,}5x$.

Ngân sách $d=0{,}1$ đòi $0{,}5x\le0{,}1$, tức $x\le0{,}2$. Reward tăng theo $x$, nên trong nhóm này tốt nhất là $x=0{,}2$, được $1{,}4$ điểm.

Giờ bỏ ràng buộc và dùng hệ số phạt $\eta$, tức tối đa hóa $J_r-\eta J_c$. Policy an toàn được $1$, policy mạo hiểm được $3-0{,}5\eta$. Hai bên hòa khi $\eta=4$.

- $\eta<4$: luôn chọn mạo hiểm, chi phí $0{,}5$, vượt xa ngân sách.
- $\eta>4$: luôn chọn an toàn, bỏ phí phần ngân sách còn lại.
- $\eta=4$: mọi $x$ đều ngang điểm, kể cả những $x$ vượt ngân sách.

Không có giá trị $\eta$ nào tự chỉ ra $x=0{,}2$. Hệ số phạt cho biết một đơn vị chi phí đáng giá bao nhiêu điểm, còn ngân sách nói về tổng số được tiêu. Muốn đạt đúng tỉ lệ trộn, thuật toán phải nhìn vào $d$.

:::slow Vì sao phạt kiểu gì cũng chỉ ra hai đầu?
Viết điểm sau khi phạt theo $x$: $1+2x-\eta\times0{,}5x=1+(2-0{,}5\eta)\,x$. Đó là một đường thẳng. Với $\eta=3$ nó dốc lên, độ dốc $0{,}5$, nên chỗ cao nhất là $x=1$. Với $\eta=5$ nó dốc xuống, độ dốc $-0{,}5$, nên chỗ cao nhất là $x=0$. Với $\eta=4$ nó nằm ngang.

Đường thẳng không có đỉnh ở giữa. Muốn dừng ở $0{,}2$, phải có một bức tường chặn ngay tại đó, và bức tường ấy là ràng buộc.
:::

Một chi tiết: ở đây ta trộn hai policy *trọn ván*. Trộn xác suất hai bên ở từng token hay từng bước sẽ sinh ra những đường đi khác, và chi phí kỳ vọng nói chung không còn là $0{,}5x$.

## R17.4 | Để hệ số phạt tự điều chỉnh

Một $\eta$ cố định không biết $d$ là bao nhiêu, vậy ta cho nó nhìn thấy $d$: tăng khi tiêu quá tay, giảm khi còn dư. Đây là nhân tử Lagrange ở CA2, nơi ta tìm điểm tốt nhất trên một đường biên. Phương pháp này đưa khoản vượt ngân sách vào thẳng mục tiêu:

$$L(\pi,\eta)=J_r(\pi)-\eta\,\big(J_c(\pi)-d\big),\qquad \eta\ge0$$

Hai bên chơi ngược chiều nhau. Policy tìm cách làm $L$ lớn lên với $\eta$ hiện tại. Còn $\eta$ được cập nhật để kéo $L$ xuống. Đạo hàm của $L$ theo $\eta$ là $-(J_c-d)$, nên đi ngược đạo hàm một bước dài $\alpha$ nghĩa là cộng thêm $\alpha(J_c-d)$:

$$\eta_{\text{mới}}=\max\big(0,\ \eta+\alpha\,(J_c-d)\big)$$

Kiểm tra dấu bằng lời: chi phí vượt ngân sách thì $J_c-d>0$, $\eta$ tăng, vi phạm bị phạt nặng hơn. Chi phí thấp hơn ngân sách thì $\eta$ giảm. Phép $\max$ với 0 giữ cho hệ số không âm, vì nếu âm thì agent sẽ được *thưởng* khi tiêu nhiều.

Trên giấy thì gọn, nhưng khi policy là mạng nơ-ron, vòng lặp này có thể dao động: $\eta$ tăng muộn, policy sợ quá mức, $\eta$ giảm, policy lại tiêu quá tay. Gradient nhiễu, ước lượng chi phí đã cũ, và ràng buộc không khả thi đều làm chuyện này tệ hơn. Với bài toán hữu hạn, nơi ta tối ưu trên tần suất ghé trạng thái và hành động, có định lý đối ngẫu mạnh: giải theo $\eta$ cho đúng đáp số của bài toán có trần. Định lý ấy không tự chuyển sang mạng nơ-ron.

CPO (Constrained Policy Optimization) là một phương pháp cụ thể cho bài toán này. Khi đọc, hãy để ý bảo đảm lý thuyết của nó cần giả định gì, và bản cài đặt đã thay phép tính nào bằng xấp xỉ.

:::far Cố định hệ số, hay cố định mức trần?
Câu hỏi này xếp gọn được nhiều phương pháp. [HF3](lesson:hf-objective) trừ $\beta$ lần KL với $\beta$ cho trước: đó là dạng phạt. TRPO ở [R4](lesson:rl-ppo) đòi KL không vượt quá $\delta$: đó là dạng trần. Nhiều bản SAC ở [R11](lesson:rl-continuous) chọn mức entropy đích rồi để $\alpha$ tự chỉnh theo, đúng kiểu vòng lặp của $\eta$ vừa rồi. Cố định hệ số thì bạn không biết trước mình sẽ đi xa bao nhiêu, còn cố định mức trần thì không biết trước mình phải trả giá bao nhiêu.
:::

## R17.5 | Trung bình thấp, xác suất thấp, hay không bao giờ?

Quay lại ràng buộc $\mathbb E[C]\le d$. Nó chỉ nói về trung bình. Hãy xét một sự cố gây thiệt hại 100, xảy ra với xác suất $0{,}001$. Trung bình chỉ là $0{,}1$, trông rất hiền, nhưng lần xảy ra vẫn mất đủ 100.

Nếu điều bạn sợ là *có hay không có* sự cố, hãy định nghĩa $C$ bằng 1 khi ván đó có vi phạm và bằng 0 khi không. Kỳ vọng của một biến như vậy chính là xác suất vi phạm. Khi đó $\mathbb E[C]\le d$ trở thành ràng buộc trên xác suất, thường gọi là *chance constraint*. Còn nếu $C$ là tổng thiệt hại, giới hạn trên trung bình không nói gì chắc chắn về xác suất hay mức thiệt hại lớn nhất.

Yêu cầu mạnh nhất là "không lần chạy nào được vi phạm". Loại này phải được cưỡng chế, chẳng hạn chặn hẳn các hành động bị cấm. Ngay cả cách chặn cũng chỉ dựa trên thông tin lúc đó. Nó không biết một hành động trông vô hại có dẫn tới rắc rối ở vài bước sau hay không.

Vì vậy, hãy chọn thước đo theo nỗi lo của bạn: xác suất, mức độ nặng nhẹ, hay trường hợp xấu nhất.

## R17.6 | Cùng trung bình, khác những ngày xấu

Còn nghĩa thứ ba ở đầu bài, lo cho đuôi xấu, thì đo bằng gì? Policy A luôn được 1. Policy B được 0 hoặc 2, mỗi bên một nửa số lần. Trung bình đều là 1. Nhưng nếu chỉ nhìn một phần tư số lần tệ nhất, A vẫn được 1 còn B được 0.

Phép đo "trung bình của phần tệ nhất" này gọi là **CVaR**. Với reward $R$ và phần đuôi có khối lượng $\alpha$ (chữ này từ đây không còn là bước học của R17.4), nó được viết gọn thành

$$\mathrm{CVaR}_\alpha(R)=\max_z\Big\{z-\frac{\mathbb E[(z-R)_+]}{\alpha}\Big\}$$

Công thức trông lạ, nhưng cách tính bằng tay thì đơn giản: xếp kết cục từ xấu tới tốt, lấy đúng khối lượng $\alpha$ đầu tiên, rồi tính trung bình.

Thử với $R=0$ có xác suất $0{,}1$, $R=1$ có xác suất $0{,}9$, và $\alpha=0{,}25$. Phần tư tệ nhất gồm toàn bộ $0{,}1$ ở giá trị 0, còn thiếu $0{,}15$ thì lấy tiếp từ giá trị 1. Trung bình là $0{,}15/0{,}25=0{,}6$.

Công thức cho cùng con số. Trong đó $z$ là một ngưỡng để thử, còn $(z-R)_+$ là phần $R$ thiếu so với ngưỡng, bằng 0 nếu không thiếu. Đặt $z=1$: chỉ kết cục 0 bị thiếu, thiếu 1 điểm với xác suất $0{,}1$, nên ta được $1-0{,}1/0{,}25=0{,}6$.

Chỗ hay sai là khối ở biên. Phân vị 25% của phân phối này bằng 1, nên nếu viết "trung bình các kết cục không lớn hơn phân vị", bạn gom luôn cả khối $0{,}9$ và được $0{,}9$. Đó là trung bình của toàn bộ, không còn là đuôi nữa. Lab bên dưới tính theo cả hai lối, xếp thứ tự và công thức $\max$, để bạn thấy chúng khớp.

Khi đọc bài báo, nhớ xem họ nói về reward hay về tổn thất. Với tổn thất, đuôi xấu nằm ở phía *lớn*, và người ta thường ghi mức tin cậy $1-\alpha$ thay vì $\alpha$.

## R17.7 | Chiết khấu và đơn vị có thể đổi nghĩa của ngân sách

Trong RL ta quen tay nhân $\gamma^t$ vào mọi thứ. Với chi phí, thói quen này có thể làm hỏng ràng buộc. Giả sử agent chắc chắn gây sự cố ở bước $T=100$ và $\gamma=0{,}9$. Chi phí có chiết khấu là $0{,}9^{100}$, nhỏ hơn $0{,}001$, dù xác suất sự cố là 1. Bạn được phép dùng chi phí có chiết khấu nếu thật sự muốn, nhưng đừng báo cáo nó như xác suất vi phạm.

Đơn vị cũng cần chú ý. Đổi chi phí từ giây sang mili giây tức là $c'=kc$. Đổi ngân sách theo, $d'=kd$ với $k>0$, thì tập policy khả thi không đổi. Hệ số phạt thì phải chia lại: $\eta'=\eta/k$. Giữ nguyên con số $\eta$ cũ, bạn đã phạt nặng gấp $k$ lần mà không hay. Bước học của $\eta$ cũng phải chỉnh nếu muốn quá trình tối ưu giống như trước.

Còn khi $\eta$ cứ tăng mãi, đừng vội nghĩ agent đang học cẩn thận hơn. Có ba khả năng: ngân sách không thể đạt được, ngân sách đạt được nhưng lớp policy bạn dùng không biểu diễn nổi, hoặc ước lượng chi phí quá nhiễu nên chưa biết thuộc trường hợp nào. Ba bệnh này có ba cách chữa khác nhau, nên hãy báo cáo tách ra.

## R17.8 | Làm sao biết ràng buộc thật sự được giữ?

Chạy 50 ván không thấy sự cố nào, bạn có thể yên tâm chưa? Nếu sự cố xảy ra một lần trong 1.000 ván thì 50 ván chỉ có khoảng 5% cơ hội bắt gặp nó. Muốn nói về chuyện hiếm, bạn cần rất nhiều mẫu hoặc một cách thử nhắm thẳng vào nó. Bộ đo chi phí bỏ sót một loại vi phạm thì con số đẹp cũng chỉ nói về những loại nó nhìn thấy.

Do đó, trước khi nhìn kết quả, hãy chốt: đánh giá trên tập nào, cần tin cậy tới mức nào, và những lần chạy lỗi hoặc thiếu dữ liệu tính ra sao. Rồi đo trên dữ liệu chưa dùng để huấn luyện. Loss giảm hay $\eta$ tăng là diễn biến lúc huấn luyện, chưa trả lời được câu hỏi này.

CVaR còn có một cái bẫy riêng. CVaR của *tổng* điểm cả ván khác với việc lấy CVaR ở *từng bước* rồi cộng lại. Lựa chọn hôm nay nên thận trọng tới đâu còn tùy bạn đã được bao nhiêu điểm trước đó, nên khi đưa vào phương trình Bellman, người ta thường phải thêm thông tin vào trạng thái. Bài này dừng ở định nghĩa và ví dụ hữu hạn, chưa cài một thuật toán tối ưu CVaR hay CPO.

## R17.9 | Khi nào phần cộng thêm vào reward làm đổi mục tiêu?

Ở [R13](lesson:rl-shaping), bạn đã gặp potential shaping: cộng thêm một phần thưởng đặc biệt mà, dưới các điều kiện của nó, thứ tự hơn kém giữa các policy vẫn giữ nguyên. Khoản phạt chi phí thì khác. Nói chung nó tạo ra một mục tiêu mới, và đó chính là điều bạn muốn.

KL tới mô hình tham chiếu trong RLHF, mà HF3 sẽ đưa vào mục tiêu, cũng là một khoản đổi chác kiểu này. Nó giữ mô hình ở gần điểm xuất phát, chứ không kiểm tra câu trả lời có đúng sự thật hay công cụ có bị dùng sai. Vì vậy, khi báo cáo một lần huấn luyện agent, hãy để bốn con số đứng cạnh nhau với đơn vị rõ ràng: điểm nhiệm vụ, chi phí tài nguyên, độ lệch khỏi mô hình tham chiếu, và các lỗi hiếm. Gộp chúng thành một điểm duy nhất thì không ai còn nhìn ra bạn đã đổi cái gì lấy cái gì.

[[21 code]]
.title R17 · Trộn hai policy và đo phần đuôi xấu
.prompt Tính tay trước: tỉ lệ trộn tốt nhất với ngân sách $0{,}1$, điểm của hai policy khi $\eta=3,4,5$, và CVaR ở mức $\alpha=0{,}25$ của ba phân phối. Rồi đổi ngân sách và đoán xem con số nào không đổi.
.explain Khi $\eta$ qua mốc 4, lựa chọn nhảy thẳng từ mạo hiểm sang an toàn, không dừng ở mức trộn $0{,}2$. Với phân phối cuối, cả hai cách tính CVaR đều ra $0{,}6$. Đoạn mã chỉ tính trên các con số cho sẵn, không huấn luyện policy.
[[/]]

[[22 summary]]
.items
- Hệ số phạt định giá chi phí, còn ngân sách giới hạn tổng chi. Phạt nặng không tự đưa bạn tới đúng ngân sách.
- Trung bình, xác suất và từng lần chạy là ba loại ràng buộc khác nhau. Phương pháp Lagrange tăng $\eta$ khi vượt ngân sách, nhưng với mạng nơ-ron nó có thể dao động.
- CVaR lấy trung bình đúng khối lượng $\alpha$ kết cục tệ nhất, kể cả khi phải cắt một khối xác suất ở biên. CVaR từng bước khác CVaR của tổng điểm.
[[/]]

[[23 reflist]]
[[/]]

[[24 quiz]]
.qs
Q: Policy an toàn có reward 1, chi phí 0. Policy mạo hiểm có reward 3, chi phí $0{,}5$. Ngân sách chi phí kỳ vọng là $0{,}1$. Nên chọn mạo hiểm với xác suất $x$ bằng bao nhiêu?
*A) $0{,}2$, được reward $1{,}4$
B) $1$, được reward $3$
C) $0$, vì chỉ policy an toàn mới khả thi
D) $0{,}5$, được reward $2$
E: Ngân sách đòi $0{,}5x\le0{,}1$ nên $x\le0{,}2$. Reward $1+2x$ tăng theo $x$, vậy lấy $x$ lớn nhất được phép.

Q: Vẫn hai policy đó, giờ dùng hệ số phạt $\eta$. Với $\eta$ nào thì hai bên hòa điểm?
A) $\eta=1$
*B) $\eta=4$
C) $\eta=0{,}1$
D) $\eta=0$
E: Giải $1=3-0{,}5\eta$. Tại $\eta=4$ mọi tỉ lệ trộn đều ngang điểm, nên hệ số phạt không tự chỉ ra $x=0{,}2$.

Q: Chi phí đo được đang cao hơn ngân sách. Bước cập nhật Lagrange làm gì với $\eta$?
A) Giảm $\eta$ để policy dễ học hơn
B) Đưa $\eta$ về 0
*C) Tăng $\eta$ thêm $\alpha(J_c-d)$
D) Giữ nguyên $\eta$ và xóa reward
E: Vượt ngân sách thì $J_c-d>0$, nên $\eta$ tăng và vi phạm bị phạt nặng hơn. Với ước lượng nhiễu, vòng lặp này vẫn có thể dao động.

Q: Ràng buộc $\mathbb E[C]\le d$ trở thành giới hạn trên xác suất vi phạm khi $C$ là gì?
A) Tổng thiệt hại của cả ván
B) Thời gian phản hồi
C) Bình phương của gradient
*D) Biến bằng 1 nếu ván có vi phạm, bằng 0 nếu không
E: Kỳ vọng của một biến chỉ nhận 0 và 1 chính là xác suất nó bằng 1.

Q: $R=0$ với xác suất $0{,}1$ và $R=1$ với xác suất $0{,}9$. CVaR của một phần tư kết cục tệ nhất là bao nhiêu?
*A) $0{,}6$
B) $0{,}9$
C) $0$
D) $1$
E: Lấy hết $0{,}1$ ở giá trị 0, thêm $0{,}15$ ở giá trị 1, rồi chia cho $0{,}25$. Đáp số $0{,}9$ xuất hiện khi lấy nhầm cả khối ở biên.

Q: Tính CVaR ở từng bước rồi cộng lại, ta có được CVaR của tổng điểm cả ván không?
A) Có, vì CVaR là một dạng trung bình
*B) Không, hai đại lượng này nói chung khác nhau
C) Có, nếu trung bình mỗi bước bằng 1
D) Có, nếu không dùng chiết khấu
E: Những bước xấu nhất chưa chắc rơi vào cùng những ván xấu nhất, và mức thận trọng nên có còn tùy điểm đã tích được. Rủi ro của cả ván cần một cách viết riêng.
[[/]]
