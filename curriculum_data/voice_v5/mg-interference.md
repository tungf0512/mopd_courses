@lesson mg-interference | MG2 | Khi Các Task Vector Giẫm Chân Nhau: TIES, DARE Và SLERP
@sig meaning.h3.p.ul.p.p.p.anim.h3.p.p.ul.p.p.formula.p.p.h3.p.ul.p.p.h3.p.p.p.formula.p.h3.p.p.p.h3.p.formula.p.p.p.h3.p.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Khi các task vector giẫm chân nhau: TIES, DARE và SLERP
@short
Giẫm chân nhau: TIES, DARE, SLERP
@lede
Ba kỹ năng cùng bỏ phiếu cho một trọng số: $-0{,}6$, $0{,}8$ và $0{,}9$. Chọn theo phe mạnh hơn thì điểm trung bình đẹp lên, và một kỹ năng biến mất hoàn toàn.
@studio
- Giải thích cho người mới vì sao trong DARE phải chia phần tử sống sót cho $1-p$, dùng ví dụ $\delta=0{,}02$ và $p=0{,}9$.
- Đổi ô 2 của việc 1 từ $-0{,}6$ thành $-2$ rồi làm lại cả ba bước TIES. Ai thắng phiếu, và việc nào mất nhiều nhất?
- Bạn gộp bốn mô hình và điểm trung bình tăng 3 điểm. Viết bảng điểm và ngưỡng mà bạn cần xem trước khi đồng ý phát hành.
@body

[[0 meaning]]
.why Cộng hai task vector thường ổn, cộng năm cái thì không. Bài này mổ từng ô trọng số để thấy chúng triệt tiêu nhau ra sao, và ba cách chữa phổ biến đang hy sinh điều gì.
.learn
- Làm tay ba bước của TIES trên ba vector sáu phần tử.
- Tính kỳ vọng và phương sai của DARE, rồi nói khi nào nó hỏng.
- Chọn hệ số gộp bằng điểm của từng việc thay vì điểm trung bình.
.pre MG1 về task vector, B3 về dropout, OD3 về cách hỏi một phần rồi nhân bù.
.next MG3 đặt gộp trọng số cạnh chưng cất nhiều thầy và lấy bản gộp làm điểm xuất phát.
[[/]]

## MG2.1 | Ba vector, sáu ô

Bạn vừa cộng hai kỹ năng và thấy ổn. Hôm sau bạn cộng cái thứ ba, và điểm của cả ba cùng tụt. Chuyện gì xảy ra bên trong? Ta thu nhỏ mô hình còn sáu trọng số để nhìn từng ô. Đây là số tự đặt, chọn cho dễ thấy:

- Việc 1: $\tau_1=(0{,}9;\,-0{,}6;\,0{,}5;\,0{,}1;\,0{,}1;\,-0{,}2)$
- Việc 2: $\tau_2=(0{,}7;\,0{,}8;\,-0{,}1;\,-0{,}6;\,0{,}1;\,0{,}1)$
- Việc 3: $\tau_3=(-0{,}1;\,0{,}9;\,0{,}1;\,0{,}2;\,-0{,}7;\,0{,}4)$

Lấy trung bình thẳng, ta được $(0{,}50;\,0{,}37;\,0{,}17;\,-0{,}10;\,-0{,}17;\,0{,}10)$. Nhìn hai ô đầu là thấy hai kiểu hỏng khác nhau.

Ở ô 1, việc 1 và việc 2 muốn khoảng $0{,}8$. Việc 3 chẳng quan tâm, chỉ để lại một chút $-0{,}1$. Vậy mà trung bình tụt còn $0{,}50$, vì một phiếu gần như trống vẫn được chia đều. Đó là nhiễu từ các **phần tử nhỏ không cần thiết**.

Ở ô 2, việc 1 muốn $-0{,}6$, hai việc kia muốn $0{,}8$ và $0{,}9$. Cộng lại, chúng **triệt tiêu nhau**. Đó là nhiễu do trái dấu.

[[7 anim]]
% scene=mg2vote id=anim-mg-interference-1
.lens Chỉ nhìn ô 2, chỗ được tô nền. Phần xanh dương mờ đi ở bước bầu dấu là phần việc 1 bị gạt ra.
[[/]]

## MG2.2 | TIES: cắt, bầu dấu, rồi mới lấy trung bình

[TIES-Merging](https://arxiv.org/abs/2306.01708) chữa từng kiểu hỏng bằng một bước riêng.

**Bước một, cắt.** Mỗi vector chỉ giữ những phần tử có độ lớn cao nhất, còn lại đặt về $0$. Ta giữ một nửa, tức ba ô mỗi việc:

- Việc 1 còn $(0{,}9;\,-0{,}6;\,0{,}5;\,0;\,0;\,0)$
- Việc 2 còn $(0{,}7;\,0{,}8;\,0;\,-0{,}6;\,0;\,0)$
- Việc 3 còn $(0;\,0{,}9;\,0;\,0;\,-0{,}7;\,0{,}4)$

**Bước hai, bầu dấu.** Ở mỗi ô, cộng các số còn lại rồi lấy dấu của tổng. Ô 2 có $-0{,}6+0{,}8+0{,}9=1{,}1$, nên dấu dương thắng. Đây là cuộc bầu theo độ lớn: một số $-2$ sẽ thắng hai số $0{,}8$ và $0{,}9$.

**Bước ba, trung bình trong phe thắng.** Chỉ những số cùng dấu với phe thắng mới được tính, và mẫu số là số thành viên của phe ấy:

[[14 formula]]
% công thức (giữ nguyên): \tau_i=\frac{1}{|A_i|}\sum_{k\in A_i}\hat\tau_{k,i},\qquad A_i=\{k:\ \operatorname{sign}(\hat\tau_{k,i})=\operatorname{sign}\big(\textstyle\sum_j\hat\tau_{j,i}\big)\}
.cap Ở ô $i$, chỉ các việc cùng dấu với tổng được góp số, và ta chia cho số việc trong phe ấy.
[[/]]

Trong đó $\hat\tau$ là vector sau khi cắt, $i$ là số thứ tự của ô, $A_i$ là phe thắng ở ô ấy. Ô 1 có hai phiếu $0{,}9$ và $0{,}7$, ra $0{,}8$. Ô 2 có $0{,}8$ và $0{,}9$, ra $0{,}85$. Bốn ô cuối mỗi ô một phiếu. Kết quả là $(0{,}80;\,0{,}85;\,0{,}50;\,-0{,}60;\,-0{,}70;\,0{,}40)$.

Bạn có thể ngại chuyện cắt: xóa một nửa trọng số thì mô hình còn gì? Nỗi lo ấy hợp lý với phép tỉa ở [QZ3](lesson:qz-pruning), nơi trọng số bị đặt thẳng về $0$. Ở đây ta cắt trên **phần chênh**. Ô nào về $0$ thì ô ấy trở lại đúng giá trị của mô hình gốc. Trong thí nghiệm của bài báo, giữ 20% phần tử lớn nhất cho kết quả ngang với giữ tất cả.

## MG2.3 | Trung bình đẹp hơn, một việc mất trắng

TIES có tốt hơn trung bình thẳng không? Ta đặt một thước đo đơn giản. Với mỗi việc, chỉ nhìn ba ô lớn của nó. Lấy tổng bình phương chênh lệch giữa bản gộp và điều nó muốn, chia cho tổng bình phương của điều nó muốn, rồi lấy $1$ trừ đi. Được 100% là giữ trọn. Kết quả âm thì ghi 0%.

- Trung bình thẳng: việc 1 giữ 15%, việc 2 giữ 68%, việc 3 giữ 55%. Trung bình 46%.
- TIES: việc 1 giữ **0%**, việc 2 giữ 99%, việc 3 giữ 100%. Trung bình 66%.

Tính thử con số 0% ấy. Ô 1 lệch $0{,}1$, ô 3 khớp, nhưng ô 2 là $0{,}85$ trong khi việc 1 cần $-0{,}6$, lệch $1{,}45$. Bình phương lên đã là $2{,}10$, lớn hơn cả tổng bình phương $1{,}42$ của việc 1.

Vậy bản gộp có điểm trung bình cao hơn và một khách hàng rất giận. Nếu để trống ô 2, ba việc giữ được 74%, 56% và 45%: trung bình 58%, thấp hơn TIES, nhưng không ai mất trắng. Bạn đang đứng trước đúng bảng điểm nhiều cột của [MI1](lesson:mi-objectives). Mỗi quy tắc bầu là một cách chọn ai được ưu tiên, chỉ là lần này không ai nói ra.

## MG2.4 | DARE: bỏ ngẫu nhiên rồi nhân bù

[DARE](https://arxiv.org/abs/2311.03099) đi một đường khác hẳn: không nhìn độ lớn, cứ gieo xúc xắc. Mỗi phần tử của $\tau$ bị xóa với xác suất $p$. Phần tử nào sống sót thì được chia cho $1-p$.

Lấy một phần tử $\delta=0{,}02$ và $p=0{,}9$. Chín trên mười lần nó về $0$, một lần còn lại nó thành $0{,}02/0{,}1=0{,}2$. Trung bình là $0{,}1\times0{,}2=0{,}02$, đúng giá trị cũ. Vì sao phải nhân bù? Nếu không, trung bình chỉ còn $0{,}002$, và cả task vector bị giảm liều mười lần mà ta không hay. Dropout ở [B3](lesson:b-general) khi cài đặt cũng nhân bù như vậy. Điểm khác là dropout tắt nơ-ron tạm thời trong lúc học, còn DARE xóa phần chênh một lần rồi thôi.

:::slow Mười ô, chỉ một ô sống
Mười phần tử đều bằng $0{,}02$, cộng lại được $0{,}2$. DARE với $p=0{,}9$ để sống trung bình một ô, và ô ấy thành $0{,}2$. Tổng vẫn là $0{,}2$. Nhưng đó là trung bình: có lần sống hai ô, tổng thành $0{,}4$; có lần chẳng ô nào sống, tổng bằng $0$. Trung bình qua nhiều lần gieo thì đúng, còn từng lần thì rung.
:::

Giữ được trung bình thì phải trả bằng độ rung:

[[26 formula]]
% công thức (giữ nguyên): \mathbb E[\tilde\delta]=\delta,\qquad \operatorname{Var}(\tilde\delta)=\delta^2\,\frac{p}{1-p}
.cap Sau khi bỏ và nhân bù, trung bình không đổi; phương sai tăng theo tỉ số giữa phần bỏ và phần giữ.
[[/]]

Với $p=0{,}9$, phương sai là $9\delta^2$, độ lệch chuẩn $0{,}06$, gấp ba lần chính $\delta$. Công thức này bạn đã gặp ở [OD3.3](lesson:od-query-design): hỏi teacher ở một phần các hàng rồi chia cho xác suất được hỏi. Chỉ cần thay xác suất được hỏi bằng $1-p$.

## MG2.5 | Rung gấp ba lần mà sao vẫn sống?

Vì đầu ra không đọc từng trọng số riêng lẻ. Mỗi nơ-ron cộng hàng nghìn tích lại, và các độ rung độc lập bù nhau. Với 100 phần tử bằng nhau, nhiễu tương đối của tổng là $3/\sqrt{100}$, tức 30%. Với 10.000 phần tử, còn 3%. Đây là quy tắc giảm theo căn bậc hai của [F1](lesson:g1-prob), mang từ số mẫu sang số trọng số.

Nó cũng cho biết DARE hỏng khi nào: khi $\delta$ lớn, hoặc khi việc học dồn vào vài trọng số. Nhóm tác giả báo cáo bỏ được 90%, có khi 99% phần chênh, ở những mô hình có phần chênh thường dưới $0{,}002$. Họ cũng gặp một mô hình code có phần chênh hay vượt $0{,}01$: mới bỏ 10%, điểm đã rơi về $0$.

Còn chuyện giẫm chân nhau? Với $p=0{,}9$, hai việc cùng còn sống ở một ô chỉ ở 1% số ô, thay vì 100%. Nghe rất hay. Nhưng hãy nghĩ thêm một bước: kỳ vọng của bản DARE bằng đúng bản cộng thường. Vậy tính trung bình, phần triệt tiêu ở ô 2 vẫn nguyên đó. Trong bảng của bài báo, DARE nâng điểm toán của TIES khi gộp một mô hình ngôn ngữ với một mô hình toán, nhưng lại làm giảm vài tổ hợp khác. Khi nào thưa ngẫu nhiên thật sự giúp là câu hỏi còn mở.

## MG2.6 | SLERP: đi theo cung tròn

Với đúng hai mô hình còn một cách nữa. Lấy hai vector dài $1$ và vuông góc, $(1;\,0)$ và $(0;\,1)$. Trung bình thẳng là $(0{,}5;\,0{,}5)$, chỉ dài $0{,}707$. Ta đã cắt ngang qua lòng đường tròn nên vector ngắn lại. **SLERP** đi dọc theo cung:

[[34 formula]]
% công thức (giữ nguyên): \operatorname{slerp}(u,v;t)=\frac{\sin((1-t)\Omega)}{\sin\Omega}\,u+\frac{\sin(t\Omega)}{\sin\Omega}\,v
.cap Hai hệ số không cộng lại bằng $1$. Chúng được chọn để điểm trộn luôn nằm trên cung nối $u$ với $v$.
[[/]]

với $\Omega$ là góc giữa hai vector, $t$ là tỉ lệ đã đi. Ở $t=0{,}5$ ta được $(0{,}707;\,0{,}707)$, dài đúng $1$.

Lợi bao nhiêu còn tùy góc. Điểm giữa của dây cung dài $\cos(\Omega/2)$: góc 60 độ còn $0{,}866$, góc 120 độ còn $0{,}5$, nhưng góc 10 độ là $0{,}996$. Hai bản fine-tune cùng gốc thường gần như song song, vì phần gốc chung lớn hơn hẳn phần chênh. Vậy SLERP trên **cả bộ trọng số** gần như trùng với trung bình thẳng. Trên task vector thì khác hẳn.

:::far SLERP cũng là một cách vặn liều
Khi hai vector dài bằng nhau, điểm giữa của SLERP chính là trung bình thẳng nhân với $1/\cos(\Omega/2)$. Vậy nó cùng hướng với trung bình thẳng, chỉ dài hơn. Đó đúng là núm $\lambda$ của [MG1](lesson:mg-task-vectors), được góc giữa hai vector vặn giùm. Muốn khoe SLERP hơn trung bình thẳng, hãy so với trung bình thẳng đã chỉnh $\lambda$.
:::

## MG2.7 | Càng gộp nhiều, mỗi việc càng tụt

Trong lab, mỗi việc là một hướng ngẫu nhiên trong không gian 40 chiều, nên các vector gần vuông góc. Gộp 2 việc, sai số tương đối của mỗi việc khoảng $0{,}17$. Gộp 4 việc là $0{,}28$, 8 việc là $0{,}42$, 16 việc là $0{,}62$. Nhiễu tăng theo căn của số việc còn lại, dù chẳng cặp nào xung đột rõ rệt.

Bài TIES đo trên T5-Large với bảy việc. Mỗi việc một mô hình riêng thì đạt trung bình 88,8. Trung bình thẳng được 59,6, cộng task vector 73,5, TIES 74,4. Có thêm tập kiểm tra để chọn hệ số, TIES lên 76,9. Hơn hẳn trung bình thẳng, nhưng vẫn cách mô hình riêng một quãng dài.

Có vài núm phải chọn: tỉ lệ giữ lại, $p$, và $\lambda$. Cách làm gọn gàng là để riêng vài chục tới vài trăm câu cho **từng việc**, thử một lưới nhỏ, rồi nhìn cả cột điểm chứ đừng nhìn mỗi trung bình. Tập dùng để chọn thì không dùng để báo cáo, [SY2](lesson:sy-selection-validity) giải thích vì sao. Bộ công cụ [mergekit](https://arxiv.org/abs/2403.13257) có sẵn các phương pháp trong bài này.

## MG2.8 | Cùng một chuyện, chỉ khác thời điểm

[MR5](lesson:mr5), ở phần nghiên cứu cuối khóa, kể về hai nhiệm vụ kéo cùng một tham số về hai phía trong lúc huấn luyện. Ở đó ta phát hiện được mâu thuẫn ngay trong từng bước, sửa bước đi, rồi đo lại. Ô 2 của bài này cũng là mâu thuẫn ấy, nhưng ta gặp nó khi hai lần huấn luyện đã xong. Mỗi bên đã đi hết đường của mình, và tất cả những gì còn lại là hai con số trái dấu.

Lúc huấn luyện chung, mô hình có thể tìm một ô khác để chứa kỹ năng thứ hai. Gộp sau thì không còn dịp tìm nữa, chỉ còn chọn bên nào thắng. Bài [MG3](lesson:mg-merge-or-distill) cho mô hình cơ hội tìm lại, và tính xem cơ hội ấy giá bao nhiêu.

[[45 code]]
.title TIES, DARE, SLERP và cái giá của việc gộp nhiều
.prompt Lab chạy ba bước TIES trên đúng ba vector của bài, chấm phần giữ được của từng việc theo bốn cách chọn ô 2, rồi gieo DARE 200.000 lần. Trước khi chạy, hãy đoán: đổi ô 2 sang $-0{,}6$ để chiều việc 1 thì trung bình ba việc còn bao nhiêu?
.explain Bốn dòng "phần giữ được" là chỗ nên nhìn lâu nhất: trung bình 46%, 66%, 58%, 33%, và chỉ dòng "bỏ trống ô 2" là không việc nào dưới 40%. Ở phần DARE, độ lệch chuẩn đo được khớp công thức: $0{,}020$ với $p=0{,}5$ và $0{,}060$ với $p=0{,}9$. Các vector đều tự đặt hoặc gieo ngẫu nhiên, không lấy từ mô hình thật.
[[/]]

[[46 conceptlab]]
% model=interaction id=clab-mg-interference
.lens Coi A và B là hai task vector đem cộng, phần tương tác âm là lúc chúng giẫm chân nhau. Kéo về mức thấp nhất: gộp cả hai lúc ấy có hơn gì chỉ thêm một mình B không?
[[/]]

[[47 summary]]
.items
- Cộng nhiều task vector hỏng vì hai lẽ: các phần tử nhỏ kéo loãng trung bình, và các phần tử trái dấu triệt tiêu nhau.
- TIES cắt phần tử nhỏ, bầu dấu theo tổng, rồi chỉ lấy trung bình trong phe thắng. Phe thua có thể mất trắng.
- DARE xóa ngẫu nhiên và nhân bù $1/(1-p)$. Kỳ vọng giữ nguyên, phương sai là $\delta^2p/(1-p)$.
- SLERP giữ độ dài khi hai hướng lệch nhau nhiều. Trên hai bộ trọng số gần song song, nó gần trùng trung bình thẳng.
- Càng gộp nhiều việc thì mỗi việc càng tụt. Hãy chọn hệ số bằng tập kiểm tra riêng của từng việc.
[[/]]

[[48 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[49 quiz]]
.qs
Q: Sau khi cắt, một ô có ba số $0{,}3$, $0{,}4$ và $-0{,}9$. TIES cho ô ấy giá trị nào?
A) $0{,}35$
B) $-0{,}07$
*C) $-0{,}90$
D) $0{,}00$
>A) Bạn đếm đầu người, hai phiếu dương thắng một phiếu âm. TIES bầu theo tổng: $0{,}3+0{,}4-0{,}9$ ra số âm.
>B) Đây là trung bình của cả ba số. Bầu dấu xong, TIES chỉ lấy trung bình trong phe thắng.
>D) TIES không bỏ trống khi có trái dấu. Nó chọn một phe, và phe thua bị gạt ra.
E: Tổng là $-0{,}2$ nên dấu âm thắng, dù bên dương có hai phiếu. Phe thắng chỉ có một thành viên là $-0{,}9$, nên trung bình của phe là chính nó.
S: MG2.2

Q: Phần tử $\delta=0{,}01$, DARE dùng $p=0{,}8$. Nếu sống sót thì nó thành bao nhiêu?
*A) $0{,}05$
B) $0{,}01$
C) $0{,}002$
D) $0{,}0125$
>B) Bạn giữ nguyên phần tử sống sót. Khi ấy trung bình chỉ còn $0{,}2\times0{,}01$, và cả task vector bị giảm liều năm lần.
>C) Bạn nhân với $1-p$ thay vì chia. Phần tử sống phải to lên để bù cho những phần tử đã mất.
>D) Bạn chia cho $p$. Mẫu số phải là xác suất sống, tức $1-p=0{,}2$.
E: Chia cho $1-p=0{,}2$ được $0{,}05$. Kiểm lại trung bình: $0{,}2\times0{,}05=0{,}01$, đúng bằng $\delta$.
S: MG2.4

Q: Với $\delta=0{,}01$ và $p=0{,}8$, độ lệch chuẩn của phần tử sau DARE là bao nhiêu?
A) $0{,}01$
B) $0{,}04$
C) $0{,}005$
*D) $0{,}02$
>A) Độ lệch chuẩn bằng đúng $\delta$ khi $p=0{,}5$. Ở $p=0{,}8$, tỉ số $p/(1-p)$ là $4$ chứ không phải $1$.
>B) Bạn nhân $\delta$ với $4$. Số $4$ nằm trong phương sai, nên phải lấy căn trước khi nhân.
>C) Bạn đảo tỉ số thành $(1-p)/p$. Bỏ càng nhiều thì rung càng mạnh, không phải yếu đi.
E: Phương sai là $\delta^2\times0{,}8/0{,}2=4\delta^2$, nên độ lệch chuẩn bằng $2\delta=0{,}02$.
S: MG2.4

Q: Bản TIES có điểm trung bình 66%, bản trung bình thẳng 46%. Bạn cần xem gì trước khi chọn TIES?
A) Số phần tử bị cắt về $0$ ở từng vector
*B) Điểm của từng việc, nhất là việc thấp nhất
C) Độ dài vector gộp so với các vector đầu vào
D) Tỉ lệ ô mà cả ba việc cùng một dấu
>A) Cắt bao nhiêu là cách làm, chưa phải kết quả. Cùng một mức cắt có thể cứu việc này và giết việc kia.
>C) Độ dài cho biết liều mạnh hay nhẹ. Nó không cho biết kỹ năng nào đã mất.
>D) Con số này gợi ý chỗ có xung đột, nhưng không nói ai thua ở chỗ ấy. Muốn biết phải chấm từng việc.
E: Trong ví dụ của bài, trung bình 66% đi kèm một việc giữ được 0%. Điểm trung bình không cho thấy điều đó, phải nhìn cả cột.
S: MG2.3

Q: Hai vector dài $1$ lệch nhau 120 độ. Điểm giữa của trung bình thẳng và của SLERP lần lượt dài bao nhiêu?
A) $0{,}866$ và $1$
B) $0{,}5$ và $0{,}5$
C) $1$ và $0{,}5$
*D) $0{,}5$ và $1$
>A) $0{,}866$ là $\cos30^\circ$, ứng với góc 60 độ. Ở đây một nửa của góc là 60 độ.
>B) Số đầu đúng. Nhưng SLERP đi dọc cung tròn, nên độ dài không co lại như dây cung.
>C) Bạn đổi chỗ hai cách. Trung bình thẳng cắt ngang lòng đường tròn nên mới là cách bị ngắn đi.
E: Trung bình thẳng dài $\cos60^\circ=0{,}5$. SLERP đi trên cung tròn nên vẫn dài $1$.
S: MG2.6

Q: Hai task vector trái dấu nhau ở một ô. Vì sao DARE không tự giải quyết được chuyện ấy?
A) Vì phần tử bị xóa thường là phần tử dương
*B) Vì trung bình của nó vẫn bằng bản cộng thường
C) Vì nó giữ đúng những phần tử có độ lớn cao nhất
D) Vì nó cần nhãn từng việc để tìm ô trái dấu
>A) DARE không nhìn dấu. Phần tử âm và dương bị xóa với cùng một xác suất $p$.
>C) Giữ theo độ lớn là bước cắt của TIES. DARE gieo xúc xắc, không nhìn phần tử lớn hay nhỏ.
>D) Ô trái dấu nhìn vào các vector là thấy, chẳng cần nhãn. DARE đơn giản là không đi tìm chúng.
E: Nhân bù làm mỗi phần tử giữ nguyên trung bình, nên tính trung bình thì hai số trái dấu vẫn triệt tiêu nhau như cũ. Trong một lần gieo, chúng chỉ ít gặp nhau hơn.
S: MG2.5

[[/]]
