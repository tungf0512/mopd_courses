@lesson dpo-coverage | DP4 | Giới hạn DPO Offline: Comparison Graph, Unseen Mass, Support & Separable Labels
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.formula.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.quiz
@title
Những điều dữ liệu cặp không nói cho DPO biết
@short
DPO: chỗ dữ liệu không phủ tới
@lede
Hai mô hình có loss DPO giống hệt nhau. Một mô hình trả lời ổn, mô hình kia dồn hơn chín phần mười xác suất vào một câu trả lời tệ. Làm sao chuyện đó xảy ra được?
@studio
- Có ba thứ dễ lẫn: các cặp so sánh nối với nhau ra sao, mô hình tham chiếu cho xác suất dương ở đâu, và dữ liệu có nhãn ở đâu. Hãy giải thích từng thứ bằng một ví dụ nhỏ.
- Tự tính độ hữu ích của $\pi_t=[2t;\,t;\,1-3t]$ khi ba câu trả lời đáng giá $[1;\,0;\,-1]$. Sau đó thêm một cặp so sánh $B$ với $C$ và xem $\pi_t$ còn được tự do tới đâu.
- Bạn có ngân sách để gán nhãn thêm một ít cặp. Bạn sẽ chọn cặp nào, đo điều gì để biết mô hình có hỏng ở vùng chưa có dữ liệu, và giả định nào bạn vẫn phải chấp nhận?
@body

[[0 meaning]]
.why Loss DPO chỉ nhìn vào các cặp có trong dữ liệu. Bài này dùng những phân phối nhỏ, tính tay được, để thấy rõ loss ấy buộc mô hình phải làm gì và bỏ ngỏ điều gì. Biết chỗ bỏ ngỏ, bạn sẽ biết phải đo thêm ở đâu.
.learn
- Nhìn các cặp so sánh như một đồ thị và chỉ ra phần xác suất mà dữ liệu không quyết định được.
- Dựng hai policy có cùng loss nhưng độ hữu ích khác hẳn nhau.
- Phân biệt "mô hình tham chiếu cho xác suất dương" với "dữ liệu có nhãn".
- Giải thích vì sao nhãn chỉ có một chiều có thể đẩy margin ra vô hạn.
.pre DP1 về phần thưởng ngầm; DP2 về lực đẩy và bão hòa; HF2 về việc điểm số chỉ xác định tới một hằng số; HF5 về offline và lặp nhiều vòng.
.next DP5 về nhãn bất đồng và đánh giá; PO2 về việc cho mô hình tự sinh cặp mới.
[[/]]

## DP4.1 | Loss chỉ biết những cặp nó từng thấy

DPO chuẩn học từ một tập cặp có sẵn. [HF5](lesson:hf-selection) đã cho thấy margin tăng được cả khi hai câu trong cặp cùng khó sinh ra hơn. [HF2](lesson:hf-reward) thì chỉ ra rằng hai nhóm câu chưa từng được so với nhau có thể lệch điểm tùy ý. Bài này ghép hai ý đó lại và hỏi: phần xác suất rời khỏi các cặp chạy đi đâu, và dữ liệu có biết không?

Để vẽ được ra giấy, ta giữ một prompt và một tập nhỏ các câu trả lời có thể có. Mỗi câu là một đỉnh. Hễ dữ liệu có so hai câu với nhau thì ta nối chúng bằng một cạnh. Nhãn cho biết bên nào thắng, nhưng lúc này ta chỉ cần biết ai được nối với ai.

Mỗi cạnh $A$–$B$ cho DPO đúng một ràng buộc, đặt lên margin quen thuộc của DP1, tức hiệu hai phần thưởng ngầm:

$$m(A,B)=\beta\log\frac{\pi_A}{q_A}-\beta\log\frac{\pi_B}{q_B}$$

trong đó $q$ là mô hình tham chiếu và mọi $q$ đều dương. Đây là một *hiệu*. Nó nói $A$ được nâng hơn $B$ bao nhiêu so với điểm xuất phát, và không nói gì về việc $A$ tốt tới đâu, hay những câu ngoài hai câu ấy ra sao.

[[4 anim]]
% scene=ood id=anim-dpo-coverage-1
.lens Dữ liệu chỉ phủ một phần. Hãy để ý phần còn lại: mô hình đi đâu trong đó cũng không bị ai sửa.
[[/]]

[[5 conceptlab]]
% model=coverage id=dpo-coverage-lab-1
.lens Dữ liệu chỉ thấy một lựa chọn. Kéo xác suất sang lựa chọn chưa thấy và xem hai thế giới cùng khớp dữ liệu cho hai kết quả trái ngược.
[[/]]

## DP4.2 | Khi đồ thị vỡ thành hai mảnh

Bạn biết An cao hơn Bình 5 cm, và Chi cao hơn Dũng 3 cm. Vậy An hay Chi cao hơn? Không trả lời được, vì chưa ai đo hai nhóm với nhau. Đồ thị so sánh cũng vậy. Nếu nó tách thành hai mảnh, ta có thể cộng cùng một hằng số vào mọi điểm của một mảnh mà các hiệu bên trong mảnh vẫn y nguyên. Với policy, cộng một hằng số vào điểm là nhân xác suất của cả mảnh với cùng một hệ số. Khối xác suất chuyển từ mảnh này sang mảnh kia, chuẩn hóa lại, và dữ liệu không phản đối gì.

Nếu đồ thị liền một mảnh, dữ liệu đủ nhiều và nhất quán theo mô hình Bradley–Terry, thì điểm số được xác định tới một hằng số chung. Kết hợp với $q$ và điều kiện tổng bằng 1, ta có đúng một policy. Như vậy ta mới trả lời xong một câu hỏi: dữ liệu có đủ để chỉ ra một đáp án duy nhất không. Còn chuyện tối ưu có tìm ra nó không, mạng nơ-ron có biểu diễn được nó không, và nghiệm có hữu hạn không thì là những câu hỏi khác. Câu cuối cùng ta sẽ gặp ở DP4.6.

Trên thực tế, mô hình vẫn chọn một nghiệm nào đó cho phần bỏ ngỏ. Lựa chọn ấy đến từ điểm khởi tạo, từ việc các câu dùng chung tham số, hoặc từ một loss phụ. Nó có thể hợp lý, nhưng nó là thiên hướng của mô hình chứ không đến từ một nhãn nào cả.

:::far Đếm phần bỏ ngỏ bằng đại số tuyến tính
Ở [LA1](lesson:la-spaces), hạt nhân của một ma trận là những hướng đi mà đầu ra không nhúc nhích. Phép "lấy hiệu điểm trên từng cạnh" cũng là một ma trận. Đồ thị liền một mảnh thì hạt nhân của nó chỉ có hướng $(1,1,\dots,1)$, tức cộng đều cho mọi câu. Tách thành hai mảnh thì có thêm một hướng nữa: cộng cho mảnh này, giữ yên mảnh kia. Số mảnh rời bằng số chiều của hạt nhân. Thử kiểm tra với năm câu, ba câu một mảnh và hai câu một mảnh.
:::

## DP4.3 | Cùng một loss, hai số phận

Đồ thị vỡ mảnh nhỏ nhất có thể là một cặp cộng với một câu đứng riêng, và nó đủ để trả lời câu hỏi ở đầu bài. Có ba câu $A,B,C$, mô hình tham chiếu cho chúng xác suất đều nhau, và $\beta=1$. Dữ liệu chỉ có một loại cặp: $A$ thắng $B$. Xét cả một họ policy

$$\pi_t=[2t;\ t;\ 1-3t],\qquad 0<t<\tfrac13$$

Dù $t$ bằng bao nhiêu, $A$ vẫn gấp đôi $B$. Vì $q$ đều và $\beta=1$, margin chỉ còn $\ln(2t/t)=\ln2$, và loss là $\operatorname{softplus}(-\ln2)=\ln(1+\tfrac12)=\ln(3/2)\approx0{,}4055$. Không còn chữ $t$ nào trong hai con số ấy. Thử hai giá trị:

- $t=0{,}30$: xác suất là $[0{,}60;\ 0{,}30;\ 0{,}10]$.
- $t=0{,}03$: xác suất là $[0{,}06;\ 0{,}03;\ 0{,}91]$.

Loss DPO không phân biệt nổi hai mô hình này. Giả sử thêm rằng ba câu thật ra đáng giá $[1;\,0;\,-1]$. Mô hình đầu đạt trung bình $0{,}60-0{,}10=0{,}50$, mô hình sau đạt $0{,}06-0{,}91=-0{,}85$. Thang giá trị ấy do ta đặt ra để minh họa; dữ liệu không hề nói $C$ tốt hay xấu.

[[12 formula]]
% công thức (giữ nguyên): \pi_t=(2t,t,1-3t),\quad m(A,B)=\log2,\quad\ell(A\succ B)=\log(3/2)
.cap Biến $t$ xuất hiện trong policy nhưng biến mất khỏi margin và loss. Đó chính là phần dữ liệu không nhìn thấy.
[[/]]

Ví dụ này không có nghĩa là mọi lần chạy DPO đều sẽ dồn xác suất vào $C$. Nó chỉ cho thấy loss trên các cặp không ngăn được chuyện đó. Muốn biết có xảy ra hay không, bạn phải cho mô hình sinh câu trả lời rồi đọc, hoặc thu thêm dữ liệu có mặt $C$.

## DP4.4 | Đừng đọc phần thưởng ngầm như điểm chất lượng

Khi đi từ $t=0{,}30$ xuống $t=0{,}03$, cả $\pi_A$ lẫn $\pi_B$ đều giảm mười lần mà margin đứng yên. Nếu $B$ giảm nhanh hơn $A$ một chút, margin còn *tăng*, trong khi câu được chọn ngày càng khó sinh ra. Trên biểu đồ, trông như mô hình đang tiến bộ.

Con số `rewards/chosen` trong log vì thế nên được đọc đúng như định nghĩa: log-ratio của câu được chọn so với mô hình tham chiếu, nhân với $\beta$. Nó có thể tụt chỉ vì xác suất chảy sang một câu thứ ba, và nó không nói câu ấy hay dở ra sao trong mắt con người.

Bạn có thể can thiệp bằng cách cộng thêm loss SFT trên câu được chọn, phạt trực tiếp độ lệch phân phối, hoặc bổ sung dữ liệu có $C$. Mỗi cách đều thay bài toán đang giải, nên hãy ghi nó vào báo cáo và so với một lần chạy không có nó, thay vì gộp hết công cho "DPO". [DP2](lesson:dpo-gradients) cũng đã phân biệt chiều của gradient trên điểm số với điều thật sự xảy ra sau một bước cập nhật tham số chung.

## DP4.5 | "Có thể sinh ra" khác với "đã có nhãn"

Nghe tới đây, có người sẽ cãi: mô hình tham chiếu cho $C$ xác suất dương, vậy $C$ đâu có nằm ngoài tầm với. Chỗ vướng là từ "phủ" đang bị dùng cho hai chuyện khác nhau.

Chuyện thứ nhất là về mô hình tham chiếu: câu $y$ có $q(y)>0$ hay không. Nếu $q(y)=0$ mà $\pi(y)>0$, số hạng KL thành vô hạn, và nghiệm tối ưu ở DP1 chỉ xét những câu mà $q$ cho phép. Có người chữa bằng cách nâng $q$ lên một mức sàn nhỏ. Làm vậy là đổi mô hình tham chiếu, tức đổi bài toán, và không sinh thêm nhãn nào.

Chuyện thứ hai là về dữ liệu: đã có ai so sánh $y$ với câu nào chưa. Softmax hầu như luôn cho xác suất dương, nên về lý thuyết mọi câu đều "có thể". Nhưng phần lớn trong số đó chưa bao giờ xuất hiện trong một cặp nào. Trong hệ thống thật còn có mặt nạ cứng, giải mã có ràng buộc và số quá nhỏ bị làm tròn về 0, khiến hai chuyện càng xa nhau.

Khi mô hình học, nó bắt đầu mắc những kiểu lỗi mà bộ sinh dữ liệu ban đầu chưa từng tạo ra. Sinh mẫu mới từ chính mô hình rồi gán nhãn lại có thể lấp chỗ trống ấy, với điều kiện nhãn mới đủ đúng và chi phí chấp nhận được. [O1](lesson:orl-intro) gặp đúng cảnh này trong RL offline: mạng $Q$ vẫn đưa ra một con số cho hành động chưa ai từng thử, và không có trải nghiệm mới nào để sửa nó.

## DP4.6 | Nhãn chỉ một chiều và margin chạy ra vô hạn

Tới giờ ta lo cho câu không có nhãn. Ngay trên cặp có nhãn cũng còn một chỗ hở. DP1 cho ta một nghiệm hữu hạn đẹp đẽ, thế mà nhiều người chạy DPO lại thấy margin tăng mãi. Lấy trường hợp đơn giản nhất: dữ liệu chỉ có $A$ thắng $B$, lặp đi lặp lại. Loss là $\operatorname{softplus}(-m)$, càng gần 0 khi $m$ càng lớn, và không có giá trị hữu hạn nào của $m$ là đủ. Bạn đã thấy điều này ở [ST1](lesson:st-likelihood): tung đồng xu ba lần đều ngửa thì likelihood đòi xác suất ngửa bằng 1, và logit phải chạy ra vô hạn.

Bạn có thể nghĩ $\beta$ sẽ giữ lại. Nhưng $\beta$ chỉ nhân vào margin. Với hai câu $A,B$ và $q$ đều, policy $[1-\varepsilon;\ \varepsilon]$ cho loss tiến về 0 khi $\varepsilon$ tiến về 0, với *mọi* $\beta$ hữu hạn dương. Trong lúc đó KL tới $q$ cứ tăng dần tới $\ln2$ mà loss không hề nhắc tới.

:::slow Tăng $\beta$ lên thì có phanh được không?
Giả sử muốn loss xuống khoảng $0{,}007$, tức cần $m=5$. Với $\beta=1$, tỉ số log giữa $A$ và $B$ phải bằng 5, nên $B$ còn khoảng $0{,}7\%$. Với $\beta=2$, tỉ số log chỉ cần $2{,}5$, nên $B$ còn khoảng $7{,}6\%$. Vậy $\beta$ lớn giúp policy đi ít hơn cho *cùng một* margin. Nhưng loss chưa bằng 0, nó sẽ đòi tiếp $m=10$, rồi $m=20$. $\beta$ đổi độ dài mỗi chặng, còn đường thì vẫn không có đích.
:::

Kết quả này không mâu thuẫn với DP1. Ở đó, phần thưởng là một con số hữu hạn cho trước. Ở đây, chính khoảng cách phần thưởng cũng đang được học, và nhãn một chiều kéo nó lớn mãi. Nhãn một chiều lại rất dễ gặp: dù xác suất $A$ được thích thật ra chỉ là $0{,}8$, một mẫu nhỏ vẫn có thể tình cờ toàn $A$ thắng.

Dừng sớm, thêm phạt, dùng nhãn mềm hay đổi sang một loss khác đều là cách xử lý. Mỗi cách mang theo giả định riêng, và DP5 sẽ xem kỹ vài cách trong số đó.

## DP4.7 | Vậy nên thu và đo dữ liệu thế nào?

Không ai chấm được mọi câu trả lời có thể có, và cũng không cần: mô hình có khả năng suy rộng từ cặp đã thấy sang câu mới. Điều cần làm là đừng coi khả năng ấy là hiển nhiên. Hãy bắt đầu bằng cách viết ra những loại việc bạn muốn phục vụ, rồi soi dữ liệu: câu trả lời đến từ nguồn nào, đồ thị so sánh có mảnh nào rời ra, có bao nhiêu cặp trùng nhau.

Khi chia tập huấn luyện, phát triển và kiểm tra, hãy chia theo prompt hoặc theo nguồn. Nếu chia theo từng cặp, các biến thể của cùng một prompt sẽ rơi vào cả hai phía và điểm kiểm tra sẽ đẹp hơn thực tế. Cũng nên có ít nhất một thước đo độc lập với loss.

Lab bên dưới tính họ $\pi_t$, tìm các mảnh của đồ thị và vẽ trường hợp nhãn một chiều. Sau đó, hãy thêm một cạnh $B$–$C$, tự chọn một tỉ lệ thích giữa hai câu, rồi suy ra $t$ bị buộc vào giá trị nào. Nếu ngoài kia còn một câu $D$ chưa ai so, điều gì vẫn chưa biết? Trong báo cáo, hãy tách riêng bốn chuyện: khớp dữ liệu, độ phủ, khả năng suy rộng và độ hữu ích khi triển khai.

[[25 code]]
.title DP4 · Cùng loss, khác policy
.prompt Tính tay margin, loss và độ hữu ích của $\pi_t$ tại $t=0{,}30$ và $t=0{,}03$. Sau đó viết hàm tìm các mảnh liên thông của đồ thị so sánh, và đoán loss của $[1-\varepsilon;\ \varepsilon]$ thay đổi ra sao khi $\varepsilon$ nhỏ dần.
.explain Hai giá trị $t$ phải cho cùng margin và loss, nhưng độ hữu ích khác nhau. Ở phần nhãn một chiều, loss giảm về 0 còn KL tiến tới $\ln2$. Tất cả là số học trên phân phối tự đặt, không phải tỉ lệ hỏng đo trên một mô hình thật.
[[/]]

[[26 summary]]
.items
- Mỗi cặp so sánh chỉ ràng buộc một tỉ số xác suất. Phần xác suất dành cho câu chưa ai so thì loss không nhìn thấy.
- $\beta>0$ không tự giữ margin hữu hạn khi mọi nhãn của một cặp đều cùng chiều.
- Mô hình có thể suy rộng tốt sang câu mới, nhưng bạn phải kiểm tra điều đó bằng thứ khác ngoài loss trên cặp.
[[/]]

[[27 reflist]]
[[/]]

[IP1](lesson:ipo-objective) và [IP2](lesson:ipo-estimation) đưa ra một mức đích hữu hạn cho margin, nhờ đó chữa được chuyện chạy ra vô hạn. Khi đọc, bạn hãy tự hỏi: mức đích ấy có giúp gì cho câu $C$ chưa có nhãn không?

[[29 quiz]]
.qs
Q: Mô hình tham chiếu đều trên ba câu, $\beta=1$, dữ liệu chỉ có cặp $A$ thắng $B$. Xét họ $\pi_t=[2t;\,t;\,1-3t]$. Khi $t$ đi từ $0{,}30$ xuống $0{,}03$, margin và loss DPO thay đổi ra sao?
A) Thay đổi theo $t$, cùng chiều với độ hữu ích
*B) Đứng yên ở margin $\ln2$ và loss bằng $\ln(3/2)$
C) Đứng yên ở margin 0 và loss $\ln2$, vì $q$ đều
D) Thay đổi, vì $\pi_A$ tự nó giảm khi $t$ giảm
>A) Độ hữu ích tụt từ $0{,}50$ xuống $-0{,}85$, nhưng loss chỉ nhìn tỉ số $\pi_A/\pi_B$, mà tỉ số ấy luôn bằng 2.
>C) $q$ đều làm phần tham chiếu triệt tiêu, chứ không làm margin bằng 0. Margin còn lại là $\log(\pi_A/\pi_B)=\ln2$.
>D) $\pi_A$ giảm thật, nhưng $\pi_B$ giảm cùng tỉ lệ. Margin là một hiệu log nên nó đứng yên.
E: Tỉ số $\pi_A/\pi_B$ luôn là 2 nên margin là $\ln2$ và loss là $\operatorname{softplus}(-\ln2)=\ln(3/2)$, bất kể $t$. Trong khi đó xác suất của $C$ đi từ $0{,}10$ lên $0{,}91$ mà loss không thấy gì.
S: DP4.3

Q: Dữ liệu có nhiều cặp giữa $A$, $B$, $C$ và nhiều cặp giữa $D$, $E$, nhãn trong mỗi nhóm rất nhất quán, nhưng chưa cặp nào nối hai nhóm. Dữ liệu có cho biết hai nhóm chia nhau bao nhiêu xác suất không?
A) Có, chỉ cần chuẩn hóa tổng xác suất bằng 1
B) Có, vì log-ratio đã so mỗi câu với tham chiếu
C) Có, nếu mỗi mảnh có đủ nhiều cặp nhất quán
*D) Không, cần thêm giả định hay cặp nối hai mảnh
>A) Chuẩn hóa chỉ buộc tổng bằng 1. Chuyển một khối xác suất từ nhóm này sang nhóm kia vẫn giữ tổng bằng 1 và giữ nguyên mọi hiệu bên trong.
>B) Log-ratio so từng câu với $q$, nhưng loss chỉ dùng hiệu của hai log-ratio trong cùng một cặp. Hằng số cộng chung cho cả nhóm bị triệt tiêu.
>C) Nhiều nhãn chỉ xác định chắc hơn thứ hạng bên trong mỗi nhóm. Không có cặp nào nhìn sang nhóm kia thì vẫn chưa ai đo hai nhóm với nhau.
E: Cộng một hằng số vào điểm của mọi câu trong một nhóm không làm đổi hiệu nào bên trong nhóm đó, nên dữ liệu không phân biệt được. Giống như biết An cao hơn Bình, Chi cao hơn Dũng, mà không biết An với Chi ai cao hơn.
S: DP4.2

Q: Dữ liệu chỉ có cặp $A$ thắng $B$, lặp lại nhiều lần, $\beta=0{,}1$. Bạn thấy margin tăng mãi không dừng. Điều gì giải thích hiện tượng này?
*A) Loss chỉ về 0 khi margin vô hạn, $\beta$ chỉ nhân vào
B) Mô hình tham chiếu gán xác suất 0 cho câu $B$
C) Hệ số $\beta$ không xuất hiện trong margin của DPO
D) Learning rate quá lớn nên bước cập nhật vượt đích
>B) Nếu $q_B=0$ thì KL mới thành vô hạn. Ở đây $q$ dương ở cả hai câu, vấn đề nằm ở chính hình dạng của loss.
>C) $\beta$ có mặt trong margin, $m=\beta\delta$. Nhưng nó chỉ nhân vào, nên $\delta$ lớn mãi thì $m$ vẫn lớn mãi.
>D) Giảm learning rate chỉ làm chậm lại. Loss $\operatorname{softplus}(-m)$ không có điểm dừng hữu hạn, nên margin vẫn tăng.
E: Loss $\operatorname{softplus}(-m)$ càng gần 0 khi $m$ càng lớn, và không giá trị hữu hạn nào là đủ. $\beta$ chỉ đổi thang của margin, không đặt ra mức đích. Ở DP1 phần thưởng là số hữu hạn cho trước; ở đây khoảng cách phần thưởng cũng được học, và nhãn một chiều kéo nó lớn mãi.
S: DP4.6

Q: Đồng nghiệp nói: "Mô hình tham chiếu cho câu $y$ xác suất dương, vậy dữ liệu DPO đã phủ $y$." Câu $y$ chưa từng có mặt trong cặp nào. Bạn đáp thế nào?
A) Đúng, vì $q$ được học từ chính dữ liệu cặp ấy
B) Đúng, miễn là $q(y)$ không quá nhỏ
*C) Chưa, $q(y)>0$ chỉ nói $y$ sinh ra được
D) Đúng, nếu nâng $q$ lên một mức sàn nhỏ
>A) $q$ là mô hình xuất phát, không học từ các cặp so sánh. Mà dù có học từ dữ liệu, xác suất dương vẫn không phải là nhãn.
>B) Độ lớn của $q(y)$ không đổi được chuyện chưa ai so $y$ với câu nào. Loss DPO chỉ ràng buộc những câu nằm trong cặp.
>D) Nâng $q$ lên mức sàn là đổi mô hình tham chiếu, tức đổi bài toán. Nó không sinh thêm nhãn nào cho $y$.
E: "Phủ" có hai nghĩa: $q(y)>0$ nói $y$ được phép sinh ra, còn nhãn nói đã có ai so $y$ với câu khác chưa. Softmax gần như luôn cho xác suất dương, nên phần lớn câu "sinh ra được" chưa từng có nhãn.
S: DP4.5
[[/]]
