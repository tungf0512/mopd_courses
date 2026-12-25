@lesson rm-process | RM6 | Outcome và Process Reward Models: Target, Step Boundaries, Aggregation & Critic
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.formula.p.h3.p.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Chấm cả bài hay chấm từng bước?
@short
Chấm kết quả và chấm từng bước
@lede
Một bài toán giải mười bước, sai ở bước ba nhưng may mắn ra đúng đáp số. Thầy chấm đáp số cho điểm tối đa, thầy chấm từng bước thì không. Reward model của bạn nên giống thầy nào, và điểm các bước cộng lại thành điểm cả bài ra sao?
@studio
- Lấy một lời giải đang viết dở. Bốn mô hình cùng nhìn nó: mô hình sở thích, mô hình đoán đúng sai, mô hình chấm từng bước và critic. Mỗi mô hình đang trả lời câu hỏi gì?
- Tự suy quy tắc chuỗi cho xác suất mọi bước đều đúng. Rồi tính trung bình, nhỏ nhất và tích cho $[0{,}99;\,0{,}51]$ và $[0{,}70;\,0{,}70]$, và xem chuyện gì xảy ra khi chẻ một bước thành ba.
- Bạn muốn thuê người chấm từng bước cho 500 lời giải. Hãy viết quy ước: thế nào là một bước, người chấm được xem tới đâu, bước "trung tính" và bước chưa chấm lưu ra sao, và cuối cùng đo thành công bằng gì?
@body

[[0 meaning]]
.why Điểm từng bước nghe có vẻ chi tiết hơn nên tốt hơn. Nhưng "bước này đúng" khác "bài này sẽ đúng", và cách gộp điểm các bước có thể đảo ngược thứ hạng. Bài này giúp bạn biết chính xác mỗi con số đang nói về điều gì trước khi dùng nó.
.learn
- Phân biệt bốn mục tiêu: được thích hơn, đáp án đúng, bước này hợp lệ, và khả năng thành công về sau.
- Đặt ranh giới các bước mà không nhìn trước tương lai, và xử lý nhãn thiếu, nhãn trung tính.
- Suy quy tắc chuỗi, và chặn được xác suất mọi bước đều đúng khi chỉ biết từng xác suất riêng.
- Tính thứ hạng theo tích, theo nhỏ nhất, theo trung bình, và thấy thưởng từng bước có thể đổi mục tiêu ra sao.
.pre R13 về thưởng dọc đường; RM1 về vị trí đọc điểm; RM4 về việc tối ưu quá đà. VR2, VR4 và A4 sẽ gặp lại chuyện chấm và chia công theo từng bước.
.next A4 về phân bổ công trạng; VR6 về bài tổng kết trọn quy trình; KD2 về gradient của mục tiêu thay thế.
[[/]]

## RM6.1 | Hai câu hỏi trước khi chọn loss

Nói tới "reward model cho toán", người ta hay tranh luận nên chấm cuối bài hay chấm từng bước. Đó mới là một câu hỏi, về **độ mịn** của nhãn. Còn một câu nữa nằm phía sau: nhãn nói về **điều gì**. [A4](lesson:g6-credit) sẽ bàn cách chia công trạng cho cả chuỗi, cho từng token hay từng bước, tức là câu hỏi thứ nhất. Ở đây ta tập trung vào câu hỏi thứ hai: mô hình chấm được dạy để đoán điều gì.

Lấy riêng trường hợp chấm một điểm ở cuối bài. Một mô hình có thể học từ nhãn "đáp án đúng / sai" bằng entropy chéo nhị phân. Mô hình khác học Bradley–Terry từ những phép so sánh "tôi thích lời giải này hơn". Cả hai đều cho ra một số ở cuối câu trả lời, nhưng số đầu nói về đúng sai, số sau nói về sở thích. Cụm "ORM" (outcome reward model, mô hình chấm kết quả) trong từng bài báo có thể chỉ một trong hai, nên gặp nó hãy xem họ huấn luyện bằng nhãn gì.

[[4 anim]]
% scene=credit id=anim-rm-process-1
.lens Cùng một lời giải sai, hai cách chấm. Tìm xem cách nào chỉ ra được bước hỏng đầu tiên.
[[/]]

[[5 conceptlab]]
% model=goodhart id=rm-process-lab-1
.lens Đẩy điểm chấm lên và theo dõi giá trị thật. Hãy nghĩ tới điểm từng bước: một lời giải có thể ăn điểm ở mọi bước bằng cách nào mà vẫn không giải được bài?
[[/]]

## RM6.2 | Người chấm bước 3 có được xem bước 4 không?

Mô hình chấm từng bước, gọi là PRM (process reward model), học từ nhãn đặt ở cuối mỗi bước: đúng, sai, hoặc trung tính. So với RM1, nó vẫn là một head đọc điểm, chỉ khác là đọc ở nhiều vị trí thay vì một. Muốn dùng nó **trong lúc** lời giải đang được viết, nó chỉ được phép nhìn phần đã viết. May là ta không phải chạy nó nhiều lần: với mặt nạ nhân quả, một lượt chạy trên cả lời giải cho ra điểm ở mọi bước mà không bước nào thấy tương lai. Ngược lại, một mô hình đọc hai chiều đã xem cả lời giải. Nó có thể chấm giỏi hơn, nhưng điểm của nó không thay được điểm của mô hình chỉ thấy phần đầu khi bạn đang tìm kiếm từng bước.

Có vài điều nhỏ mà thiếu là hỏng: quy tắc cắt lời giải thành bước, ranh giới nằm ở token nào, nhãn trung tính nghĩa là gì. Và một bẫy lớn hơn là nhãn bị thiếu. Trong *Let's Verify Step by Step*, có lựa chọn chỉ chấm tới lỗi đầu tiên rồi dừng. Các bước sau lỗi để trống vì **không ai chấm**, chứ không phải vì chúng sai. Điền "sai" vào đó là bạn tự bịa nhãn, cùng một lỗi với việc điền số 0 vào ô trống ở RM5. Nếu nhãn do một mô hình khác sinh ra, hãy ghi rõ và đo độ chính xác của nó, đừng để chung cột với nhãn của người.

## RM6.3 | Bước đúng và bước có tương lai

Xét một lời giải viết dở mà mọi bước đều đúng. Nếu một policy giỏi viết tiếp, khả năng ra đáp án đúng là $0{,}9$. Nếu một policy yếu viết tiếp, chỉ còn $0{,}2$. Phần đã viết không đổi một chữ, tính đúng của nó cũng không đổi, nhưng tương lai thì khác hẳn. Critic ở [R10](lesson:rl-actor-critic) dự đoán chính tương lai ấy, tức tổng phần thưởng còn nhận được. Phần thưởng ở đây chỉ có $1$ hoặc $0$ ở cuối bài, mà trung bình của một biến 0/1 là xác suất nó bằng 1. Vậy giá trị của critic là $V^\pi(\text{phần đầu})=P_\pi(\text{thành công}\mid\text{phần đầu})$, và nó phụ thuộc vào policy $\pi$. PRM thì trả lời câu hỏi "bước này có hợp lệ không", chẳng cần biết ai sẽ viết tiếp.

Hai điều này có thể đi ngược nhau. Suy luận sai vẫn có khi trúng đáp số. Mọi bước đều đúng vẫn có khi đi vào ngõ cụt. Vì thế, "đáp án đúng", "bước hợp lệ" và "bước giúp tiến gần lời giải" là ba tiêu chí riêng. Critic học từ kết quả của những lần viết tiếp, PRM học từ bảng tiêu chí của người chấm. Có người đem điểm PRM đặt vào chỗ của advantage. Mã vẫn chạy, nhưng advantage hỏi "bước này làm khả năng thành công tăng hay giảm bao nhiêu", còn PRM chưa từng được dạy để trả lời câu ấy.

## RM6.4 | Nhân điểm các bước với nhau: khi nào được phép?

Có điểm từng bước rồi, phản xạ tự nhiên là nhân chúng lại để được xác suất cả bài đúng. Gọi $C_t$ là sự kiện "bước $t$ hợp lệ". Xác suất mọi bước đều hợp lệ tính theo quy tắc chuỗi: bước 1 đúng, rồi bước 2 đúng **khi biết** bước 1 đã đúng, và cứ thế.

[[14 formula]]
% công thức (giữ nguyên): P\left(\bigcap_{t=1}^T C_t\right)=\prod_{t=1}^T P\left(C_t\mid\bigcap_{j<t}C_j\right)
.cap Mỗi thừa số là xác suất bước $t$ hợp lệ khi các bước trước đều hợp lệ. Phép nhân này đúng mà không cần giả định các bước độc lập.
[[/]]

Mô hình ngôn ngữ tính xác suất một câu cũng bằng quy tắc này: mỗi token có xác suất riêng *khi biết* mọi token đứng trước. Nếu PRM thật sự ước lượng đúng các xác suất có điều kiện như thế, tích có nghĩa. Còn nếu mỗi điểm chỉ là xác suất riêng của từng bước thì tích có thể sai. Lấy hai bước, mỗi bước đúng với xác suất $0{,}9$. Nếu hai bước luôn sai cùng lúc, xác suất cả hai đúng là $0{,}9$. Nếu chúng không bao giờ sai cùng lúc, hai phần lỗi $0{,}1$ tách rời và xác suất cả hai đúng chỉ là $0{,}8$. Phép nhân cho $0{,}81$, ứng với một trường hợp ở giữa.

:::slow Đếm trên 100 lời giải
Bước 1 sai ở 10 bài, bước 2 cũng sai ở 10 bài. Số bài hỏng còn tùy hai nhóm ấy chồng lên nhau tới đâu. Chồng khít thì chỉ hỏng 10 bài, còn 90 bài sạch. Rời hẳn nhau thì hỏng 20 bài, còn 80. Nếu hai lỗi không liên quan gì tới nhau, trong 10 bài sai bước 1 sẽ có khoảng 1 bài sai luôn bước 2, tức hỏng 19 bài, còn 81. Con số $0{,}9$ của từng bước không cho biết ta đang ở trường hợp nào.
:::

Với $T$ bước, lập luận vẫn thế. Các lỗi chồng khít nhất thì xác suất cả bài đúng bằng xác suất của bước yếu nhất, $\min_t p_t$. Các lỗi rời hẳn nhau thì ta lấy 1 trừ đi tổng các phần lỗi: $1-\sum_t(1-p_t)=\sum_t p_t-(T-1)$, và không xuống dưới 0. Khi chỉ biết các xác suất riêng $p_t$, điều chắc chắn duy nhất ta nói được là đáp án nằm giữa $\max(0,\sum_t p_t-(T-1))$ và $\min_t p_t$. Mà ngay cả khoảng này cũng cần $p_t$ là xác suất thật, không phải điểm chưa hiệu chuẩn.

## RM6.5 | Trung bình, nhỏ nhất hay tích?

Dù có hiểu là xác suất hay không, khi chọn lời giải ta vẫn phải gộp các điểm thành một số. Thử hai lời giải: $A=[0{,}99;\,0{,}51]$ có một bước rất chắc và một bước đáng ngờ, $B=[0{,}70;\,0{,}70]$ đều đều. Trung bình chọn $A$ ($0{,}75$ so với $0{,}70$). Lấy điểm nhỏ nhất thì chọn $B$ ($0{,}70$ so với $0{,}51$), vì cách này chấm bài theo mắt xích yếu nhất. Tích lại nghiêng về $A$ một chút ($0{,}5049$ so với $0{,}49$). Cùng những điểm ấy mà ba cách gộp chia thành hai phe. Muốn biết cách nào hợp với bài của bạn thì phải thử trên nhiều bài có đáp án, đừng quyết từ một ví dụ đẹp.

Tích còn một tính nết khác: nó phạt lời giải nhiều bước. Ba bước cùng $0{,}9$ cho $0{,}729$, thua một bước $0{,}8$. Nếu các xác suất có điều kiện đều đúng, chuyện này hợp lý, vì thêm bước là thêm cơ hội sai. Nhưng nếu chỉ do người ta chẻ nhỏ cùng một ý ra làm ba, ta đang phạt cách trình bày. Khi cài đặt, cộng log thay cho nhân để tránh tràn số về 0, thứ hạng vẫn giữ nguyên. Còn chia tổng log cho số bước thì đã là một tiêu chí khác. Đổi "bước" thành "token" thì đây là chuyện của beam search ở [SD4](lesson:sd-search): tổng log-xác suất nghiêng về câu ngắn, và chia cho độ dài là đổi mục tiêu tìm kiếm.

Bước trung tính cũng ảnh hưởng: coi nó là đúng hay là sai sẽ cho hai bộ chấm khác nhau. *Let's Verify Step by Step* so cả tích lẫn nhỏ nhất, kết hợp với hai cách xử lý bước trung tính, trong thiết lập của họ. Khi mượn kết quả ấy, hãy mượn kèm cả cách họ định nghĩa điểm: ORM của họ chấm ở token cuối, PRM học từ nhãn từng bước.

## RM6.6 | Thưởng từng bước có thể dạy mô hình viết dài

Chọn lời giải là một chuyện, dùng điểm từng bước làm phần thưởng cho RL lại rủi ro hơn. Cứ mỗi bước hợp lệ được $+1$ thì cách dễ nhất để tăng điểm là viết nhiều bước hơn, hoặc chẻ một bước thành hai. Lời giải 2 bước được 2 điểm, viết lại thành 4 bước được 4 điểm, trong khi đáp số không đổi. [R13](lesson:rl-shaping) đã cho thấy một khoản thưởng nhỏ mỗi bước đủ làm đảo thứ hạng hai đường đi. Muốn thêm thưởng dọc đường mà không đổi policy tối ưu, bài ấy dựng phần thưởng từ một hàm thế năng, sao cho phần cộng lúc tới và phần trừ lúc rời triệt tiêu nhau dọc đường, kèm điều kiện ở điểm cuối. Cộng một con số dương bất kỳ thì không có bảo đảm đó. Và như ở RM4, policy cũng có thể học cách lách điểm từng bước, nên phải thử ở mức tối ưu bạn định dùng.

Trước khi dùng một PRM, hãy ghi lại: nhãn nói về sự kiện nào, mô hình được nhìn tới đâu, bước được cắt ra sao, nhãn thiếu và nhãn trung tính xử lý thế nào, gộp điểm bằng cách nào, và nó dùng để chọn bài hay để huấn luyện. Rồi đánh giá ở hai mức: chấm từng bước có đúng không, và bài được chọn có giải đúng không, với cùng số lời giải được sinh. Mức thứ hai mới là thứ bạn cần, và điểm cao ở mức đầu chưa kéo theo mức sau.

[[23 code]]
.title RM6 · Cùng điểm từng bước, ba cách gộp
.prompt Xếp hạng $[0{,}99;\,0{,}51]$ và $[0{,}70;\,0{,}70]$ theo ba cách gộp trước khi chạy. Tính tay khoảng chứa xác suất cả hai bước đúng khi mỗi bước đúng $0{,}9$. Sau đó tự tìm một cặp lời giải mà tích và nhỏ nhất cùng chọn một bài, còn trung bình chọn bài kia.
.explain Lab in ra ba kiểu gộp, khoảng $[0{,}8;\,0{,}9]$, giá trị critic $0{,}9$ và $0{,}2$ của cùng một phần đầu, và phần thưởng $2$ so với $4$ khi số bước tăng gấp đôi. Điểm từng bước được cho sẵn, không có PRM nào được huấn luyện ở đây.
[[/]]

## RM6.7 | Nhãn tự động cho từng bước cũng rung

Thuê người chấm từng bước thì đắt. Có một cách thay thế: từ mỗi bước, cho mô hình viết tiếp 8 lần rồi đếm số lần ra đáp án đúng. Đây là ước lượng Monte Carlo của giá trị $V^\pi$, như ở [R7](lesson:rl-td): chơi tới hết rồi lấy trung bình. Giả sử xác suất thật là $0{,}25$. Tỉ lệ đếm được sẽ dao động quanh đó với sai số chuẩn $\sqrt{p(1-p)/n}=\sqrt{0{,}25\times0{,}75/8}\approx0{,}153$.

Giờ bạn đo được bước này $2/8$, bước kế tiếp $1/8$. Rất muốn kết luận "bước sau làm hỏng bài". Nhưng chênh lệch chỉ là $0{,}125$, nhỏ hơn cả sai số của **một** phép đo. Muốn sai số còn $0{,}05$, tức nhỏ đi khoảng ba lần, thì số mẫu phải tăng khoảng chín lần, lên khoảng 75 lần viết tiếp cho mỗi bước. Một lời giải 20 bước sẽ ngốn 1500 lượt sinh.

Vì vậy đừng so hai bước liền nhau rồi gán nhãn cứng. Hãy giữ lại số đếm và dùng nhãn mềm, hoặc tìm nhị phân để khoanh vùng nơi tỉ lệ tụt hẳn về gần 0. Và nhớ xem nhãn này đang đo gì: nó hỏi "viết tiếp từ đây thì mô hình có cứu được không". Đó là câu hỏi của critic ở RM6.3. Một bước sai vẫn có thể được tỉ lệ cao, nếu mô hình giỏi tự sửa lỗi.

[[28 summary]]
.items
- "Bước này hợp lệ" và "từ đây sẽ thành công" là hai câu hỏi. Câu sau phụ thuộc vào policy viết tiếp.
- Nhân điểm các bước cho ra xác suất cả bài đúng chỉ khi mỗi điểm là xác suất **có điều kiện** trên các bước trước.
- Cách cắt bước, nhãn trung tính, nhãn thiếu, cách gộp điểm và cách thưởng dọc đường đều có thể đổi lời giải được chọn.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Hai bước, mỗi bước đúng với xác suất $0{,}9$. Xác suất cả hai đúng có chắc là $0{,}81$ không?
A) Có, vì luôn được nhân hai xác suất
B) Có, vì đó là xác suất do mô hình báo
*C) Không, nó có thể nằm đâu đó từ $0{,}8$ tới $0{,}9$
D) Không, nó luôn bằng $0{,}9$
E: Nhân hai xác suất riêng cần giả định độc lập. Hai bước luôn sai cùng lúc cho $0{,}9$, không bao giờ sai cùng lúc cho $0{,}8$.

Q: Điểm từng bước của $A$ là $[0{,}99;\,0{,}51]$, của $B$ là $[0{,}7;\,0{,}7]$. Gộp theo trung bình, nhỏ nhất và tích thì lần lượt chọn bài nào?
A) Cả ba chọn $B$
B) Cả ba chọn $A$
C) $B$, $A$, $B$
*D) $A$, $B$, $A$
E: Trung bình $0{,}75>0{,}7$, nhỏ nhất $0{,}51<0{,}7$, tích $0{,}5049>0{,}49$. Cách gộp là một phần của bộ chấm.

Q: Cùng một phần đầu lời giải, mọi bước đều đúng. Policy này viết tiếp thành công $0{,}9$, policy kia $0{,}2$. Giá trị critic của phần đầu ấy là gì?
*A) Tùy policy viết tiếp: $0{,}9$ hoặc $0{,}2$
B) Luôn bằng $1$ vì mọi bước đều đúng
C) Bằng điểm của bước cuối cùng
D) Trung bình $0{,}55$ cho mọi policy
E: Critic dự đoán phần thưởng sẽ nhận về sau khi đi tiếp theo một policy cụ thể. Bước hợp lệ hay không là một nhãn khác.

Q: Người chấm dừng ở lỗi đầu tiên nên các bước sau không có nhãn. Khi huấn luyện, nên xử lý chúng ra sao?
A) Gán hết là sai, vì đã có lỗi phía trước
*B) Che chúng khỏi loss theo đúng cách đã thu thập nhãn
C) Gán hết là trung tính rồi coi trung tính là đúng
D) Cho mô hình nhìn cả lời giải để tự đoán nhãn
E: Trống nghĩa là chưa ai chấm. Gán nhãn thay người chấm sẽ dạy mô hình một điều không có trong dữ liệu.

Q: Từ mỗi bước cho viết tiếp 8 lần, xác suất đúng thật khoảng $0{,}25$. Hai bước liền nhau đo được $2/8$ và $1/8$. Bạn kết luận gì?
A) Bước sau chắc chắn sai
B) Bước đầu sai
C) Phải thay reward model
*D) Chưa kết luận được, chênh lệch nằm trong mức nhiễu
E: Sai số chuẩn mỗi phép đo khoảng $0{,}153$, lớn hơn chênh lệch $0{,}125$.
[[/]]
