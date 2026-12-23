@lesson mc-design | MC1 | Thiết kế Monte Carlo: Phân tầng, Paired Samples & Control Variates
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.formula.p.h3.p.p.code.h3.p.ul.p.p.summary.reflist.quiz
@title
Đo khéo hơn với cùng số lần chạy
@short
Thiết kế phép đo Monte Carlo
@lede
Bạn chỉ còn đủ tiền cho 100 lần chấm nữa. Chấm câu nào, chấm mấy lần, và so hai mô hình ra sao để 100 lần ấy nói được nhiều nhất?
@studio
- Một bạn định cho mô hình trả lời mỗi câu 100 lần để "có thật nhiều mẫu". Hãy giải thích bằng lời vì sao việc đó không thay được việc thêm câu hỏi mới, và khi nào thì sinh nhiều lần vẫn có ích.
- Tính lại ví dụ 80% bài dễ, 20% bài khó. Sau đó tự khai triển phương sai của $Y-bC$ rồi lấy đạo hàm theo $b$ để tìm hệ số tốt nhất.
- Viết một tấm thẻ kế hoạch để so hai decoder trên cùng bộ prompt: đơn vị lấy mẫu là gì, trọng số từng nhóm bao nhiêu, và bạn dừng khi nào? Quy tắc dừng phải viết ra trước khi thấy kết quả.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Thêm mẫu là cách giảm nhiễu dễ nghĩ ra nhất và cũng tốn nhất. Cùng một ngân sách, bạn có thể chọn mẫu khéo hơn, so theo cặp, hoặc trừ bớt phần nhiễu đã biết trước. Bài này dạy bạn thiết kế phép đo trước khi tiêu ngân sách.
.learn
- Lấy mẫu theo nhóm rồi ghép lại đúng trọng số, và tính phương sai của kết quả.
- So hai mô hình theo từng prompt, và phân biệt ba cấp: prompt, lần sinh, seed huấn luyện.
- Giảm nhiễu bằng control variate và bằng trung bình có điều kiện.
.pre F1 và PB2: kỳ vọng, phương sai, hiệp phương sai, LLN và CLT.
.next F3 dùng ý tưởng này làm baseline cho gradient, B3 bàn về độ tin cậy của đánh giá.
[[/]]

## MC1.1 | Hai cách tiêu cùng một ngân sách

Bạn muốn biết decoder mới có hơn decoder cũ không. Có thể sinh thêm câu trả lời, hoặc thêm prompt, hoặc cho cả hai làm cùng một bộ prompt. Mỗi lựa chọn làm giảm một nguồn nhiễu khác nhau, nên phải trả lời vài câu trước đã: bạn muốn kết luận về tập câu hỏi nào, đo đại lượng gì, đơn vị lấy mẫu là gì, và mỗi mẫu tốn bao nhiêu? [F1](lesson:g1-prob) và [PB2](lesson:pb-moments) đã cho ta công cụ tính sai số. Giờ ta dùng chúng để *lên kế hoạch*.

Mốc so sánh là cách làm thẳng: lấy trung bình $N$ mẫu độc lập, phương sai là $\operatorname{Var}(Y)/N$. Muốn sai số chuẩn từ 2 điểm xuống 1 điểm thì cần khoảng gấp bốn số mẫu.

Có một cách đo khác chỉ có nửa phương sai mỗi mẫu, nhưng mỗi mẫu tốn gấp ba. Nên đổi không? Với cùng ngân sách, bạn có một phần ba số mẫu, nên phương sai của trung bình là $\tfrac12\times3=1{,}5$ lần cách cũ. Vậy là lỗ. Bởi thế khi báo cáo, hãy ghi số lần gọi mô hình, số token và số đơn vị độc lập. Số dòng trong bảng kết quả một mình nó không nói lên nhiều.

[[5 anim]]
% scene=ci id=anim-mc-design-1
.lens Đổi số câu và nhìn khoảng tin cậy co giãn. Để ý khoảng ngắn đi chậm thế nào khi số câu đã lớn, đó là lý do ta tìm cách thiết kế khéo hơn.
[[/]]

[[6 conceptlab]]
% model=mc id=mc-design-lab-1
.lens Thử giảm sai số một nửa bằng hai cách: lấy gấp bốn số mẫu, hoặc giảm $\sigma$ một nửa. Cả bài này đi tìm cách thứ hai.
[[/]]

## MC1.2 | Lấy nhiều bài khó mà không làm sai điểm chung

Người dùng của bạn gửi 80% câu dễ và 20% câu khó. Mô hình đúng $0{,}9$ ở câu dễ, $0{,}4$ ở câu khó, nên điểm thật là $0{,}8\times0{,}9+0{,}2\times0{,}4=0{,}80$. Bạn muốn nhìn kỹ câu khó, nên chọn 50 câu mỗi loại. Nếu cứ thế lấy trung bình 100 câu, bạn được khoảng $0{,}65$, và tưởng mô hình tệ đi.

Mô hình vẫn vậy, chỉ có bộ đề đã khác. Cách sửa rất gọn: tính tỉ lệ đúng *riêng từng nhóm*, rồi ghép bằng trọng số thật $0{,}8$ và $0{,}2$. Kết quả trở về $0{,}80$, mà bạn vẫn có 50 câu khó để soi. Cách làm này gọi là **phân tầng**.

Vậy nên lấy bao nhiêu câu mỗi nhóm? Gọi $W_h$ là trọng số thật của nhóm $h$, $\sigma_h$ là độ lệch chuẩn trong nhóm, $n_h$ là số mẫu. Khi các mẫu độc lập, phương sai của điểm ghép là $\sum_h W_h^2\sigma_h^2/n_h$. Nếu mỗi mẫu tốn như nhau, cách chia tốt nhất là **$n_h$ tỉ lệ với $W_h\sigma_h$**: dồn công vào nhóm vừa đông vừa khó đoán.

Bạn không biết trước $\sigma_h$, nên hãy chạy thử một ít để ước lượng, và luôn giữ mức tối thiểu cho mỗi nhóm quan trọng. Còn nếu bộ đề đã cố định và bạn chấm hết mọi câu, thì chẳng có nhiễu nào do chọn đề để phải tính.

## MC1.3 | So từng câu một

Giờ so hai mô hình. Bốn prompt, kết quả $A=[1,1,0,0]$ và $B=[1,0,1,1]$. Thay vì tính hai trung bình rồi mới so, ta lấy hiệu trên từng prompt: $B-A=[0,-1,1,1]$, trung bình $0{,}25$.

Mọi phép tính sai số sau đó làm trên bốn hiệu này. Vì sao nên làm vậy? Hãy nhìn phương sai:

$$\operatorname{Var}(B-A)=\operatorname{Var}(A)+\operatorname{Var}(B)-2\operatorname{Cov}(A,B)$$

Prompt nào khó thì thường khó với cả hai, prompt dễ thì cả hai cùng đúng. Hiệp phương sai khi đó dương, và phần nhiễu do độ khó bị trừ đi.

Nếu hai mô hình lại hay trái ngược nhau, hiệp phương sai âm và phép so theo cặp nhiễu hơn. Dù vậy, dùng chung prompt vẫn cho một câu hỏi rõ ràng: *trên cùng câu này, ai tốt hơn?*

Thường thì mỗi prompt còn được sinh nhiều lần, chẳng hạn tám. Hãy gộp tám lần đó thành một điểm cho mỗi mô hình trên mỗi prompt rồi mới so. Khi làm bootstrap, bốc nguyên cả prompt, kéo theo mọi lần sinh của cả hai mô hình.

Nếu bạn chỉ muốn biết kết quả dao động ra sao trên đúng bộ đề này, thì thứ được bốc lại là các lần sinh. Prompt, lần sinh và seed huấn luyện là ba cấp khác nhau. Tám câu trả lời của một mô hình không cho biết gì về việc huấn luyện lại nó tám lần sẽ ra sao.

## MC1.4 | Trừ đi phần nhiễu mà ta đã biết

Đôi khi một phần nhiễu là thứ ta biết rõ. Giả sử $Y$ đắt, còn $C$ thì rẻ, dao động cùng nhịp với $Y$, và ta biết trước trung bình $\mu_C=\mathbb{E}[C]$.

Lần này $C$ cao hơn trung bình? Vậy chắc $Y$ cũng đang bị đẩy lên một chút, ta trừ bớt đi. Cụ thể, thay $Y$ bằng $Y-b(C-\mu_C)$. Phần trừ thêm có trung bình 0, nên với $b$ cố định, kỳ vọng không đổi.

Đại lượng $C$ dùng như vậy gọi là **control variate**. Còn lại câu hỏi: trừ mạnh tay cỡ nào?

[[15 formula]]
% công thức (giữ nguyên): \operatorname{Var}(Y-bC)=\operatorname{Var}(Y)+b^2\operatorname{Var}(C)-2b\operatorname{Cov}(Y,C),\qquad b^*=\frac{\operatorname{Cov}(Y,C)}{\operatorname{Var}(C)}.
.cap Phương sai là một parabol theo $b$, và $b^*$ là đáy của nó. Hằng số $b\mu_C$ không ảnh hưởng tới phương sai nên không xuất hiện.
[[/]]

Thử một ví dụ. $C$ là đồng xu cân đối 0/1, và $Y=2+3C+\text{nhiễu}$, với nhiễu có trung bình 0, độc lập với $C$. Chọn $b=3$, ta được $Y-3(C-0{,}5)=3{,}5+\text{nhiễu}$. Phần dao động do $C$, bằng $3^2\times0{,}25=2{,}25$, biến mất. Phần nhiễu riêng thì vẫn còn, vì $C$ không biết gì về nó.

Chọn $b$ quá xa giá trị tốt nhất thì phương sai có thể còn tăng. Cũng cần cẩn thận nếu bạn ước lượng $b$ từ chính dữ liệu dùng để đo: lúc đó $b$ không còn cố định, và lập luận "kỳ vọng không đổi" mất chỗ dựa. Cách dễ kiểm nhất là tìm $b$ trên một ít dữ liệu riêng rồi khóa lại. [F3](lesson:g1-grad) dùng đúng ý này khi trừ baseline khỏi gradient.

## MC1.5 | Tính thay vì bốc, và biết khi nào nên dừng

Nếu một phần ngẫu nhiên tính được bằng tay thì khỏi bốc mẫu. Chẳng hạn ở một vị trí chỉ có bốn hành động hợp lệ, bạn cộng cả bốn theo xác suất thay vì bốc thử vài lần. Nói gọn, ta thay $Y$ bằng $\mathbb{E}[Y\mid X]$. Kỳ vọng giữ nguyên, còn phần phương sai $\mathbb{E}[\operatorname{Var}(Y\mid X)]$ được bỏ đi.

Nhưng nếu tính trung bình ấy phải chạy thêm một mô hình lớn thì hãy so theo tổng chi phí, và ghi rõ trong báo cáo phần nào tính chính xác, phần nào vẫn là ước lượng.

Còn hai cái bẫy khi đọc kết quả. Thứ nhất là *đuôi nặng*: với importance sampling, vài trọng số khổng lồ có thể quyết định tất cả. Nếu batch ngắn chưa gặp chúng, sai số chuẩn sẽ trông nhỏ một cách giả tạo. Hãy ghi trọng số lớn nhất, mức độ dồn trọng số, và hai phân phối phủ nhau tới đâu. Cắt bớt trọng số thì đỡ nhiễu nhưng thường thêm độ lệch.

Thứ hai là *dừng lúc đẹp*: chạy tới khi khoảng tin cậy vừa rời khỏi 0 rồi dừng. Làm vậy, bạn đã cho may rủi rất nhiều cơ hội để thắng, và con số 95% không còn đúng. Hãy chốt $N$ từ đầu, hoặc dùng một thiết kế tuần tự có kiểm soát sai số.

Lab dưới đây liệt kê hết mọi trường hợp nên kết quả không có may rủi.

[[20 code]]
.title MC1 · Phân tầng, so cặp, trừ nhiễu
.prompt Tính tay ba thứ trước khi mở mã: điểm sau khi ghép đúng trọng số, trung bình của hiệu theo cặp, và phương sai của $Y$ trước và sau khi trừ control variate (nhiễu ở đây là $\pm1$).

Sau đó đổi $b=3$ thành $b=6$. So với lúc chưa trừ gì, phương sai sẽ tăng, giảm hay giữ nguyên?
.explain Trong mã, phương sai của $Y$ là $2{,}25+1=3{,}25$. Trừ đúng hệ số thì chỉ còn 1, tức phần nhiễu riêng, và trung bình vẫn là $3{,}5$. Với $b=6$, phần do $C$ đổi dấu chứ không mất đi, nên bạn quay lại đúng $3{,}25$.
[[/]]

## MC1.6 | Chia 100 lần chấm cho hai nhóm bài

Trở lại câu hỏi ở đầu bài với số cụ thể. Một nửa bộ đánh giá là bài khó, điểm có độ lệch chuẩn $0{,}5$. Nửa còn lại là bài dễ, độ lệch chuẩn $0{,}2$. Bạn có 100 lần chấm. Dùng công thức $\sum_h W_h^2\sigma_h^2/n_h$ với $W_h=0{,}5$ để so ba cách chia:

- Chia đều 50/50: $0{,}25\times0{,}25/50+0{,}25\times0{,}04/50=0{,}00145$.
- Nghiêng về nhóm khó, 71/29: khoảng $0{,}00123$.
- Chia ngược, 29/71: khoảng $0{,}00230$.

Quy tắc $n_h$ tỉ lệ với $W_h\sigma_h$ cho tỉ lệ $0{,}5\times0{,}5$ so với $0{,}5\times0{,}2$, tức 5:2, chính là cách chia 71/29. Điểm của nhóm dễ ít dao động nên chấm thêm cũng không biết thêm bao nhiêu.

Lợi được bao nhiêu? Khoảng 16% phương sai, ngang với được tặng chừng 18 lần chấm. Không nhiều, và bạn phải ước lượng $\sigma$ trước. Nếu nhầm nhóm nào khó, bạn rơi vào dòng thứ ba, tệ hơn hẳn chia đều. Một cách làm an toàn: chấm thử 10 lần mỗi nhóm, rồi mới chia phần còn lại, và luôn chừa mức tối thiểu cho từng nhóm.

[[26 summary]]
.items
- Trước khi lấy mẫu, chốt đơn vị lấy mẫu và trọng số thật của từng nhóm. Lấy lệch cũng được, miễn là ghép lại đúng trọng số.
- So theo từng prompt thì phần nhiễu chung của hai mô hình tự trừ nhau, khi chúng cùng thấy khó hoặc cùng thấy dễ.
- Control variate trừ phần nhiễu có trung bình đã biết, còn trung bình có điều kiện bỏ hẳn phần nhiễu tính được. Cả hai cần đúng con số trung bình ấy.
[[/]]

[[27 reflist]]
[[/]]

[[28 quiz]]
.qs
Q: Bạn lấy số câu dễ và câu khó bằng nhau, tỉ lệ đúng là $0{,}9$ và $0{,}4$. Thực tế người dùng gửi 80% câu dễ, 20% câu khó. Nên báo điểm chung là bao nhiêu?
A) $0{,}65$
*B) $0{,}80$
C) $0{,}90$
D) $0{,}50$
E: Ghép theo trọng số thật: $0{,}8\times0{,}9+0{,}2\times0{,}4=0{,}80$. Số $0{,}65$ là điểm trên bộ đề nửa dễ nửa khó mà bạn tự tạo ra.

Q: Hai mô hình làm cùng một bộ prompt. Để tận dụng điều đó, bạn tính sai số trên đại lượng nào?
*A) Hiệu điểm của hai mô hình trên từng prompt
B) Điểm của từng mô hình, sau khi xáo trộn riêng thứ tự prompt
C) Điểm của từng token, để có thật nhiều mẫu
D) Hiệu của hai điểm trung bình, coi hai mô hình là độc lập
E: Lấy hiệu trên cùng prompt thì phần khó dễ chung bị trừ đi. Xáo trộn hoặc coi hai bên độc lập là vứt bỏ đúng thông tin đó.

Q: $Y=2+3C+\text{nhiễu}$ và bạn biết $\mathbb{E}[C]$. Chọn hệ số nào để xóa hết dao động do $C$ gây ra?
A) $0$
B) $2$
*C) $3$
D) $\mathbb{E}[C]$
E: Trừ $3(C-\mathbb{E}[C])$ thì số hạng $3C$ bị khử, còn trung bình vẫn giữ nguyên vì phần trừ có trung bình 0.

Q: Thay $Y$ bằng $\mathbb{E}[Y\mid X]$ tính chính xác. Điều gì xảy ra với trung bình và phương sai?
A) Trung bình lệch đi, phương sai giảm
B) Trung bình giữ nguyên, phương sai tăng
C) Cả hai đều không đổi
*D) Trung bình giữ nguyên, phương sai không tăng
E: Trung bình của các trung bình nhóm bằng trung bình chung. Phương sai mất đi phần dao động bên trong mỗi nhóm.

Q: Hai nhóm cùng trọng số, $\sigma=0{,}5$ và $0{,}2$, chi phí mỗi mẫu như nhau. Nên chia số mẫu theo tỉ lệ nào?
A) 1:1
*B) 5:2
C) 25:4
D) 2:5
E: Số mẫu tỉ lệ với $W_h\sigma_h$. Trọng số bằng nhau nên chỉ còn tỉ lệ độ lệch chuẩn. Đáp án 25:4 là nhầm sang phương sai.
[[/]]
