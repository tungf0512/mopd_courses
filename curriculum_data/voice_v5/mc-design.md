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
.pre F1 về sai số chuẩn và khoảng tin cậy, PB2 về hiệp phương sai và cách tách phương sai theo nhóm.
.next F3 dùng ý tưởng control variate làm baseline cho gradient. B3 bàn về độ tin cậy của đánh giá khi chính bộ đề có thể đã bị lộ.
[[/]]

## MC1.1 | Hai cách tiêu cùng một ngân sách

Bạn muốn biết decoder mới có hơn decoder cũ không. Có thể sinh thêm câu trả lời, hoặc thêm prompt, hoặc cho cả hai làm cùng một bộ prompt. (Decoder ở đây là cách chọn token khi sinh, chẳng hạn luôn lấy token xác suất cao nhất hay bốc ngẫu nhiên.) Mỗi lựa chọn làm giảm một nguồn nhiễu khác nhau, nên phải trả lời vài câu trước đã: bạn muốn kết luận về tập câu hỏi nào, đo đại lượng gì, đơn vị lấy mẫu là gì, và mỗi mẫu tốn bao nhiêu? [F1](lesson:g1-prob) và [PB2](lesson:pb-moments) đã cho ta công cụ tính sai số. Giờ ta dùng chúng để *lên kế hoạch*.

Mốc so sánh là cách làm thẳng: lấy trung bình $N$ mẫu độc lập, phương sai là $\operatorname{Var}(Y)/N$. Muốn sai số chuẩn từ 2 điểm xuống 1 điểm thì cần khoảng gấp bốn số mẫu.

Giả sử có một cách đo khác chỉ có nửa phương sai mỗi mẫu, nhưng mỗi mẫu tốn gấp ba. Nên đổi không? Với cùng ngân sách, bạn chỉ lấy được $N/3$ mẫu. Phương sai của trung bình là $\tfrac12\operatorname{Var}(Y)$ chia cho $N/3$, tức $\tfrac12\times3=1{,}5$ lần cách cũ. Vậy là lỗ.

Bởi thế khi báo cáo, hãy ghi số lần gọi mô hình, số token và số đơn vị độc lập. Số dòng trong bảng kết quả một mình nó không nói lên nhiều.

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

Mô hình vẫn vậy, chỉ có bộ đề đã khác, đúng cái bẫy trọng số trong nghịch lý Simpson ở PB1.8. Cách sửa rất gọn: tính tỉ lệ đúng *riêng từng nhóm*, rồi ghép bằng trọng số thật $0{,}8$ và $0{,}2$. Kết quả trở về $0{,}80$, mà bạn vẫn có 50 câu khó để soi. Cách làm này gọi là **phân tầng**.

Nhìn từng câu một, bạn sẽ nhận ra importance sampling. Câu dễ chiếm $0{,}8$ ngoài đời nhưng chỉ $0{,}5$ trong mẫu, nên được nhân $0{,}8/0{,}5=1{,}6$; câu khó nhân $0{,}2/0{,}5=0{,}4$. Trung bình có trọng số là $0{,}5\times1{,}6\times0{,}9+0{,}5\times0{,}4\times0{,}4=0{,}80$, cùng đáp số.

Ta còn phải quyết định lấy bao nhiêu câu mỗi nhóm. Gọi $W_h$ là trọng số thật của nhóm $h$, $\sigma_h$ là độ lệch chuẩn trong nhóm, $n_h$ là số mẫu. Khi các mẫu độc lập, phương sai của điểm ghép là $\sum_h W_h^2\sigma_h^2/n_h$.

Thêm một mẫu vào nhóm $h$ làm phương sai giảm chừng $W_h^2\sigma_h^2/n_h^2$. Nếu nhóm nào đang cho mức giảm lớn hơn, hãy chuyển mẫu sang đó, cho tới khi mọi nhóm cho mức giảm bằng nhau. Lúc ấy $W_h\sigma_h/n_h$ như nhau ở mọi nhóm. Vậy khi mỗi mẫu tốn như nhau, cách chia tốt nhất là **$n_h$ tỉ lệ với $W_h\sigma_h$**: dồn công vào nhóm vừa đông vừa khó đoán.

Bạn không biết trước $\sigma_h$, nên hãy chạy thử một ít để ước lượng, và luôn giữ mức tối thiểu cho mỗi nhóm quan trọng. Còn nếu bộ đề đã cố định và bạn chấm hết mọi câu, thì chẳng có nhiễu nào do chọn đề để phải tính.

## MC1.3 | So từng câu một

Mục trước lo điểm của một mô hình. Khi cần so hai mô hình, ta còn một nguồn nhiễu nữa có thể bỏ: độ khó của đề. Lấy bốn prompt, kết quả $A=[1,1,0,0]$ và $B=[1,0,1,1]$. Thay vì tính hai trung bình rồi mới so, ta lấy hiệu trên từng prompt: $B-A=[0,-1,1,1]$, trung bình $0{,}25$.

Mọi phép tính sai số sau đó làm trên bốn hiệu này. Lý do nằm ở phương sai của một hiệu:

$$\operatorname{Var}(B-A)=\operatorname{Var}(A)+\operatorname{Var}(B)-2\operatorname{Cov}(A,B)$$

Prompt nào khó thì thường khó với cả hai, prompt dễ thì cả hai cùng đúng. Hiệp phương sai khi đó dương, và phần nhiễu do độ khó bị trừ đi.

Nếu hai mô hình lại hay trái ngược nhau, hiệp phương sai âm và phép so theo cặp nhiễu hơn. Dù vậy, dùng chung prompt vẫn cho một câu hỏi rõ ràng: *trên cùng câu này, ai tốt hơn?*

Thường thì mỗi prompt còn được sinh nhiều lần, chẳng hạn tám. Hãy gộp tám lần đó thành một điểm cho mỗi mô hình trên mỗi prompt rồi mới so. Khi làm bootstrap, tức bốc lại từ chính dữ liệu đã có nhiều lần để xem kết quả dao động ra sao, hãy bốc nguyên cả prompt, kéo theo mọi lần sinh của cả hai mô hình.

Nếu bạn chỉ muốn biết kết quả dao động ra sao trên đúng bộ đề này, thì thứ được bốc lại là các lần sinh. Prompt, lần sinh và seed huấn luyện là ba cấp khác nhau. Tám câu trả lời của một mô hình không cho biết gì về việc huấn luyện lại nó tám lần sẽ ra sao.

## MC1.4 | Trừ đi phần nhiễu mà ta đã biết

So theo cặp trừ được độ khó mà không cần biết nó là bao nhiêu. Đôi khi ta còn may hơn: một phần nhiễu là thứ ta biết rõ. Giả sử $Y$ đắt, còn $C$ thì rẻ, dao động cùng nhịp với $Y$, và ta biết trước trung bình $\mu_C=\mathbb{E}[C]$.

Khi thấy $C$ cao hơn trung bình, ta đoán $Y$ cũng đang bị đẩy lên một chút, và trừ bớt đi. Cụ thể, thay $Y$ bằng $Y-b(C-\mu_C)$. Phần trừ thêm có trung bình 0, nên với $b$ cố định, kỳ vọng không đổi.

Đại lượng $C$ dùng như vậy gọi là **control variate**. Còn lại câu hỏi: trừ mạnh tay cỡ nào? Khai triển phương sai của $Y-bC$ ta được một hàm bậc hai theo $b$. Cho đạo hàm $2b\operatorname{Var}(C)-2\operatorname{Cov}(Y,C)$ bằng 0 là tìm ra đáy:

[[15 formula]]
% công thức (giữ nguyên): \operatorname{Var}(Y-bC)=\operatorname{Var}(Y)+b^2\operatorname{Var}(C)-2b\operatorname{Cov}(Y,C),\qquad b^*=\frac{\operatorname{Cov}(Y,C)}{\operatorname{Var}(C)}.
.cap Phương sai là một parabol theo $b$, và $b^*$ là đáy của nó. Hằng số $b\mu_C$ không ảnh hưởng tới phương sai nên không xuất hiện.
[[/]]

Thử một ví dụ. $C$ là đồng xu cân đối 0/1, và $Y=2+3C+\text{nhiễu}$, với nhiễu có trung bình 0, độc lập với $C$. Chọn $b=3$, ta được $Y-3(C-0{,}5)=3{,}5+\text{nhiễu}$. Phần dao động do $C$, bằng $3^2\times0{,}25=2{,}25$, biến mất. Phần nhiễu riêng thì vẫn còn, vì $C$ không biết gì về nó.

:::slow Hai lần đo cụ thể
Lần đầu xu ra 1, nhiễu là $0{,}2$, nên $Y=2+3+0{,}2=5{,}2$. Lần sau xu ra 0, nhiễu là $-0{,}1$, nên $Y=1{,}9$. Hai số cách nhau $3{,}3$. Giờ chỉnh: lần đầu trừ $3\times0{,}5=1{,}5$, còn $3{,}7$; lần sau $C$ thấp hơn trung bình nên cộng $1{,}5$, thành $3{,}4$. Hai số chỉ còn cách nhau $0{,}3$, đúng bằng chênh lệch của hai lần nhiễu.
:::

Chọn $b$ quá xa giá trị tốt nhất thì phương sai có thể còn tăng. Cũng cần cẩn thận nếu bạn ước lượng $b$ từ chính dữ liệu dùng để đo: lúc đó $b$ không còn cố định, và lập luận "kỳ vọng không đổi" mất chỗ dựa. Cách dễ kiểm nhất là tìm $b$ trên một ít dữ liệu riêng rồi khóa lại.

:::far Baseline của RL cũng là control variate
Trong [F3](lesson:g1-grad), vai $C$ thuộc về score, hướng làm mẫu vừa bốc dễ xuất hiện hơn. Mẫu đến từ chính policy thì score có trung bình 0, nên trừ baseline nhân score không làm lệch gradient. Khi máy sinh lệch khỏi policy, trung bình ấy khác 0, và [FN4](lesson:fn-score-centering) chữa bằng cách trừ nó đi, cùng dạng với $C-\mu_C$ ở đây. Còn $b^*$ là hệ số least squares khi hồi quy $Y$ theo $C$ (cả hai đã trừ trung bình), tức một phép chiếu như ở [LA2](lesson:la-projection).
:::

## MC1.5 | Tính thay vì bốc, và biết khi nào nên dừng

Nếu một phần ngẫu nhiên tính được bằng tay thì khỏi bốc mẫu. Chẳng hạn ở một vị trí chỉ có bốn hành động hợp lệ, bạn cộng cả bốn theo xác suất thay vì bốc thử vài lần. Đây là mẹo ở cuối PB2: thay $Y$ bằng $\mathbb{E}[Y\mid X]$. Kỳ vọng giữ nguyên, còn phần phương sai $\mathbb{E}[\operatorname{Var}(Y\mid X)]$ được bỏ đi.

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

So với chia đều, cách này bớt được khoảng 16% phương sai, ngang với được tặng chừng 18 lần chấm. Không nhiều, và bạn phải ước lượng $\sigma$ trước. Nếu nhầm nhóm nào khó, bạn rơi vào dòng thứ ba, tệ hơn hẳn chia đều. Một cách làm an toàn: chấm thử 10 lần mỗi nhóm, rồi mới chia phần còn lại, và luôn chừa mức tối thiểu cho từng nhóm.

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
Q: Bạn chấm 50 câu dễ và 50 câu khó, tỉ lệ đúng là $0{,}9$ và $0{,}5$. Người dùng thật gửi $70\%$ câu dễ, $30\%$ câu khó. Nên báo điểm chung là bao nhiêu?
A) $0{,}70$
*B) $0{,}78$
C) $0{,}62$
D) $0{,}63$
>A) $0{,}70$ là trung bình trên bộ đề nửa dễ nửa khó mà bạn tự tạo. Người dùng thật gửi nhiều câu dễ hơn, nên phải ghép theo trọng số $0{,}7$ và $0{,}3$.
>C) Bạn đã đảo hai trọng số: nhân $0{,}3$ cho nhóm dễ và $0{,}7$ cho nhóm khó. Nhóm dễ mới là nhóm chiếm $70\%$.
>D) Bạn mới tính phần của nhóm dễ, $0{,}7\times0{,}9=0{,}63$, mà quên cộng phần của nhóm khó, $0{,}3\times0{,}5=0{,}15$.
E: Ghép theo trọng số thật: $0{,}7\times0{,}9+0{,}3\times0{,}5=0{,}63+0{,}15=0{,}78$. Con số $0{,}70$ là điểm trên bộ đề lấy lệch, không phải trên dòng câu hỏi thật. Lấy lệch để soi nhóm khó là được, miễn là ghép lại đúng trọng số.
S: MC1.2

Q: Hai mô hình làm cùng một bộ 200 prompt, mỗi prompt sinh 8 lần. Bạn tính sai số của phần chênh lệch trên đại lượng nào?
*A) Hiệu điểm trung bình của hai mô hình, tính riêng trên từng prompt
B) Điểm của từng mô hình, sau khi xáo riêng thứ tự prompt mỗi bên
C) Điểm của từng lần sinh, coi 1.600 lần sinh là mẫu độc lập
D) Hiệu hai điểm trung bình chung, coi hai mô hình là độc lập
>B) Xáo riêng thứ tự prompt là cắt đứt cặp. Bạn mất đúng phần nhiễu chung mà phép so theo cặp định trừ đi.
>C) Tám lần sinh trên cùng một prompt không độc lập với nhau. Coi chúng là 1.600 mẫu riêng sẽ cho sai số nhỏ một cách giả tạo.
>D) Hai mô hình làm cùng prompt nên điểm của chúng thường đi cùng nhau. Coi là độc lập là bỏ qua hiệp phương sai, và sai số bị thổi phồng.
E: Gộp tám lần sinh thành một điểm cho mỗi mô hình trên mỗi prompt, rồi lấy hiệu trên từng prompt. Khi hai mô hình cùng thấy khó hoặc cùng thấy dễ, hiệp phương sai dương và phần nhiễu chung bị trừ đi. Đơn vị lấy mẫu là prompt, nên bootstrap cũng bốc nguyên prompt.
S: MC1.3

Q: $C$ là đồng xu cân đối 0/1, $Y=3+2C+\text{nhiễu}$ với nhiễu độc lập với $C$. Hệ số $b$ nào trong $Y-b(C-\mu_C)$ xóa hết dao động do $C$?
A) $0{,}5$
B) $1$
*C) $2$
D) $3$
>A) Bạn đã lấy $\operatorname{Cov}(Y,C)=2\times0{,}25=0{,}5$ mà quên chia cho $\operatorname{Var}(C)=0{,}25$. Chia xong mới ra $b^*$.
>B) Số 1 là phần phương sai do $C$ gây ra, $2^2\times0{,}25$. Hệ số cần trừ là độ dốc của $Y$ theo $C$, không phải phần phương sai ấy.
>D) Số 3 là phần cố định của $Y$, không đi theo $C$. Dùng nó làm $b$ thì còn lại $(2-3)C$, vẫn dao động theo $C$.
E: $b^*=\operatorname{Cov}(Y,C)/\operatorname{Var}(C)=(2\times0{,}25)/0{,}25=2$. Trừ $2(C-0{,}5)$ thì số hạng $2C$ bị khử, còn lại $4+\text{nhiễu}$, và trung bình giữ nguyên vì phần trừ có trung bình 0. Phần nhiễu riêng vẫn còn, vì $C$ không biết gì về nó.
S: MC1.4

Q: Ở một vị trí chỉ có bốn hành động hợp lệ. Thay vì bốc một hành động rồi chấm, bạn cộng điểm cả bốn theo xác suất của chúng. So với cách bốc, ước lượng mới thế nào?
A) Lệch đi một chút, vì nó không còn là một mẫu ngẫu nhiên
B) Cùng trung bình, nhưng nhiễu hơn vì gộp nhiều điểm lại
C) Cùng trung bình, cùng phương sai, chỉ tốn thêm phép tính
*D) Cùng trung bình, phương sai không lớn hơn cách bốc
>A) Cộng theo đúng xác suất là tính chính xác $\mathbb{E}[Y\mid X]$. Trung bình của nó bằng trung bình của cách bốc, nên không có độ lệch nào.
>B) Gộp theo xác suất không thêm nhiễu mà bỏ bớt nhiễu: phần $\mathbb{E}[\operatorname{Var}(Y\mid X)]$ do bốc hành động đã biến mất.
>C) Phương sai chỉ giữ nguyên khi bốn hành động cho cùng một điểm. Còn không thì phần dao động do bốc đã được bỏ đi.
E: Thay $Y$ bằng $\mathbb{E}[Y\mid X]$ giữ nguyên kỳ vọng, và phương sai mất đúng phần $\mathbb{E}[\operatorname{Var}(Y\mid X)]$ do bốc hành động. Phần ấy không âm, nên phương sai không tăng. Nếu tính trung bình ấy phải chạy thêm một mô hình lớn, hãy so theo tổng chi phí.
S: MC1.5

Q: Nhóm A chiếm $75\%$ người dùng, điểm có $\sigma=0{,}2$. Nhóm B chiếm $25\%$, có $\sigma=0{,}6$. Mỗi lần chấm tốn như nhau. Nên chia số lần chấm cho A và B theo tỉ lệ nào?
A) 3:1
*B) 1:1
C) 1:9
D) 1:3
>A) Bạn mới chia theo trọng số, quên độ lệch chuẩn. Nhóm B ít câu nhưng điểm dao động gấp ba, nên cần nhiều mẫu hơn mức $25\%$.
>C) Bạn đã chia theo phương sai $\sigma_h^2$ và bỏ quên trọng số. Quy tắc là $W_h\sigma_h$, cả hai thừa số đều ở bậc một.
>D) Bạn mới chia theo độ lệch chuẩn, quên trọng số. Nhóm A chiếm $75\%$ điểm chung nên vẫn cần được đo kỹ.
E: Số mẫu tỉ lệ với $W_h\sigma_h$: $0{,}75\times0{,}2=0{,}15$ và $0{,}25\times0{,}6=0{,}15$, nên chia đều. Nhóm đông mà ít dao động và nhóm thưa mà dao động mạnh vừa khéo cân nhau. Chia theo phương sai thay vì độ lệch chuẩn sẽ dồn quá tay vào nhóm khó.
S: MC1.2
[[/]]
