@lesson simpo-objective | SP1 | SimPO từ Mean Log-Probability tới Margin: β, γ, Gradient & Reference-Free
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.ul.p.p.summary.reflist.quiz
@title
SimPO: chấm điểm theo trung bình và đòi thắng cách biệt
@short
SimPO: trung bình và biên thắng
@lede
Hai câu trả lời, một câu hay hơn. Nên dạy mô hình phân biệt chúng tới mức nào thì vừa? SimPO trả lời bằng hai thay đổi nhỏ: chấm điểm theo trung bình mỗi token, và đòi câu hay phải thắng cách biệt.
@studio
- Một bạn nói: "Biên $\gamma$ của SimPO cũng giống mức đích $c$ của IPO, và cũng chỉ là cộng thêm một hằng số vào hai phần thưởng." Bạn sẽ sửa hai ý này cho bạn ấy thế nào?
- Tự suy đạo hàm của loss theo điểm trung bình, rồi theo từng token. Sau đó thay $\beta=2$, $\gamma=0{,}6$ vào ví dụ trong bài để kiểm tra.
- Mở một bản cài đặt SimPO và lập bảng: ký hiệu trong bài báo ứng với tham số nào trong mã? Chỗ nào là loss gốc, chỗ nào là phần thêm như label smoothing, hinge hay SFT?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why DPO phải chấm mỗi câu thêm một lần bằng mô hình tham chiếu (bản đóng băng, thường là mô hình sau SFT), và nó cộng log-xác suất của cả câu nên độ dài câu ảnh hưởng thẳng tới điểm. SimPO bỏ mô hình tham chiếu và chia đều theo số token. Bài này giúp bạn hiểu cái được, cái mất và ý nghĩa thật của biên $\gamma$.
.learn
- Tính điểm trung bình mỗi token và nói được vì sao nó không phải là xác suất của cả câu.
- Đổi qua lại giữa $\gamma$ và $\gamma/\beta$ để không nhập nhầm tham số khi đọc mã nguồn.
- Suy gradient theo từng token và giải thích vì sao $\gamma$ không phải là điểm dừng.
- Phân biệt ba thứ dễ lẫn: điểm số đã trừ biên, xác suất lựa chọn thật, và ràng buộc KL.
.pre DP2 về lực đẩy của một cặp; DP3 về cách dựng điểm cho cả câu; IP2 về loss bình phương có mức đích, để so với biên của SimPO.
.next SP2 bàn tiếp về độ dài câu, phần tiền tố chung, mặt nạ và cách đọc các chỉ số trong mã nguồn.
[[/]]

Bạn đã gặp DPO ở các bài trước: đưa cho mô hình một cặp câu trả lời, bảo nó tăng điểm câu được chọn và giảm điểm câu bị loại. SimPO giữ nguyên ý tưởng ấy và chỉ thay hai chi tiết. Nhỏ thôi, nhưng cả bài này lẫn bài sau đều để tính xem chúng kéo theo những gì.

## SP1.1 | Hai thay đổi nhỏ so với DPO

Hãy nghĩ tới một câu trả lời dài 200 token và một câu dài 20 token. Nếu cộng log-xác suất của từng token, câu dài thường có tổng âm hơn nhiều, dù từng chữ của nó đều hợp lý. So hai tổng như vậy chẳng khác nào đếm lỗi chính tả của bạn viết mười trang rồi đem so với bạn viết một trang.

SimPO chữa chuyện này theo cách quen thuộc: lấy điểm trung bình. Với câu trả lời $y$ gồm $T$ token được chấm, ta đặt

$$a_\theta(y)=\frac{\log\pi_\theta(y\mid x)}{T}$$

Nếu token nào cũng có log-xác suất $-1$ thì tổng của hai câu là $-200$ và $-20$, còn điểm trung bình của cả hai đều là $-1$. [DP3](lesson:dpo-contracts) đã cho thấy hai cách tính này có thể đảo ngược cả dấu của khoảng cách giữa hai câu, nên đây không phải chuyện trình bày.

Thay đổi thứ hai là đòi câu được chọn phải thắng với một khoảng cách nhất định, gọi là biên $\gamma$. Dữ liệu thì vẫn là các cặp câu trả lời cho cùng một prompt như trước. Loss gốc cũng không còn cần tới mô hình tham chiếu. [S6](lesson:sys-dpo) mới chỉ nhắc qua mấy điều này trong danh sách họ hàng của DPO; giờ ta tính cho ra số.

Một lưu ý trước khi đi tiếp: $a_\theta(y)$ là một **điểm số**, chưa phải xác suất. Nếu lấy $\exp(a_\theta)$, bạn được trung bình nhân của các xác suất token. Xác suất của cả câu vẫn là $\exp(T a_\theta)$. Vì vậy một câu có điểm trung bình cao chưa chắc là câu mô hình hay sinh ra nhất, và càng chưa chắc là câu con người thích nhất.

[[5 anim]]
% scene=prefloss id=anim-simpo-objective-1
.lens Chọn SimPO rồi để ý đường cong: biên $\gamma$ dời nó sang phải, nên cặp đã xếp đúng vẫn còn bị đẩy thêm.
[[/]]

[[6 conceptlab]]
% model=simpo id=simpo-objective-lab-1
.lens Kéo hai thanh: khoảng cách điểm trung bình giữa hai câu, và biên $\gamma$. Hãy đoán trước xem thanh nào làm loss đổi nhanh hơn.
[[/]]

:::far Điểm trung bình chính là perplexity
[F8](lesson:g1-sampling) lấy trung bình của âm log-xác suất rồi lấy mũ, và gọi kết quả là perplexity. Vậy perplexity của một câu trả lời đúng bằng $\exp(-a_\theta(y))$: điểm $-1$ ứng với perplexity khoảng $2{,}72$, điểm $-1{,}4$ ứng với khoảng $4{,}06$. SimPO đang bảo mô hình: hãy thấy câu được chọn ít bất ngờ hơn câu bị loại, tính trên mỗi token. Và lời dặn của [LM2](lesson:lm-likelihood-eval), đếm đúng mẫu số trước khi tin perplexity, sẽ quay lại nguyên vẹn ở SP2.
:::

## SP1.2 | Ghép lại thành loss, và một cái bẫy về tên tham số

Có điểm rồi, ta biến yêu cầu "thắng cách biệt" thành một con số để tối ưu. Gọi $W$ là câu được chọn, $L$ là câu bị loại. Khoảng cách điểm giữa chúng là $d=a_\theta(W)-a_\theta(L)$. Nhân với hệ số $\beta>0$ ta được khoảng cách phần thưởng $\beta d$. Trừ đi biên $\gamma\ge 0$ thì còn lại $m=\beta d-\gamma$, tức phần thắng **vượt quá** mức yêu cầu.

Đoạn cuối giống hệt DPO: đưa $m$ vào hàm $\operatorname{softplus}(-m)=\log(1+e^{-m})$, nên $m$ càng lớn thì loss càng nhỏ.

[[9 formula]]
% công thức (giữ nguyên): L_{\rm SimPO}=\operatorname{softplus}(-m),\quad m=\beta\left[\frac{\log\pi_\theta(W|x)}{T_W}-\frac{\log\pi_\theta(L|x)}{T_L}\right]-\gamma
.cap Hai phân số là điểm trung bình của câu được chọn và câu bị loại. Mỗi câu chia cho đúng độ dài của nó.
[[/]]

DPO cần bốn điểm số cho mỗi cặp, vì mỗi câu phải được chấm bởi cả mô hình đang học lẫn mô hình tham chiếu. SimPO chỉ cần hai. Bạn bớt được một nửa số lần chấm, còn chi phí gán nhãn, tách token hay đánh giá thì vẫn như cũ.

Ta thử với số. Cho $a_W=-1$, $a_L=-1{,}4$, $\beta=2$ và $\gamma=0{,}6$. Khi đó $d=0{,}4$, $m=2\times0{,}4-0{,}6=0{,}2$, và loss xấp xỉ $0{,}5981$. Nếu $d$ tụt xuống đúng $\gamma/\beta=0{,}3$ thì $m=0$ và loss bằng $\ln 2$.

Nhiều người đọc tới đây sẽ coi $d=0{,}3$ là đích, tới nơi thì thôi. Nhưng tại $m=0$ gradient vẫn khác 0, nên mô hình tiếp tục bị đẩy. Phương pháp biết dừng là IPO: loss bình phương $(h-c)^2$ ở [IP2](lesson:ipo-estimation) có đáy tại đúng mức đích $h=c$, vượt qua thì bị kéo lại.

Có một cái bẫy khi chuyển từ bài báo sang mã. Đưa $\beta$ ra ngoài ngoặc, ta viết lại được $m=\beta(d-\gamma')$ với $\gamma'=\gamma/\beta$. Bài báo nói về $\gamma$, còn mã nguồn SimPO dùng trong bài lại nhận tham số `gamma_beta_ratio`, tức là $\gamma'$. Nếu bạn điền $0{,}5$ vào ô đó mà trong đầu nghĩ là $\gamma$, bạn đang huấn luyện một mục tiêu khác, trừ khi $\beta=1$. Cách an toàn là luôn đối chiếu qua công thức, đừng tin vào tên biến.

## SP1.3 | Mỗi token bị đẩy mạnh cỡ nào?

Loss cho biết mô hình sai bao nhiêu. Gradient cho biết nó sẽ làm gì tiếp theo, nên ta suy ra nó từng bước. Đạo hàm của $\operatorname{softplus}(-m)$ theo $m$ là $-\sigma(-m)$. Khi $d$ tăng 1 thì $m$ tăng $\beta$, nên đạo hàm theo $d$ là $-\beta\sigma(-m)$. Còn $d$ là hiệu của hai điểm trung bình, mỗi điểm là một log-xác suất chia cho độ dài câu. Nối ba mắt xích ấy lại:

[[14 formula]]
% công thức (giữ nguyên): \nabla_\theta L=-\beta\sigma(-m)\left[\frac{\nabla_\theta\log\pi_\theta(W|x)}{T_W}-\frac{\nabla_\theta\log\pi_\theta(L|x)}{T_L}\right]
.cap Phần trước ngoặc là một con số: cặp này cần đẩy mạnh tới đâu. Phần trong ngoặc cho biết đẩy theo hướng nào.
[[/]]

Che hai mẫu số $T_W$, $T_L$ đi, bạn nhận ra gradient của DPO ở [DP2](lesson:dpo-gradients), với cùng hệ số đẩy $\beta\sigma(-m)$. Hai phương pháp chỉ khác nhau ở cách tính $m$ và ở phép chia cho độ dài.

Nhìn riêng từng token sẽ dễ hình dung hơn. Mỗi token của câu được chọn nhận đạo hàm $-\beta\sigma(-m)/T_W$, mỗi token của câu bị loại nhận $+\beta\sigma(-m)/T_L$. Câu càng dài, lực đẩy chia cho mỗi token càng mỏng.

Quay lại ví dụ trên: $\beta\sigma(-0{,}2)\approx0{,}9003$. Nếu $T_W=2$ và $T_L=4$, mỗi token của câu được chọn nhận lực khoảng $0{,}4502$, mỗi token của câu bị loại nhận khoảng $0{,}2251$. Các con số này nói về từng log-xác suất riêng lẻ. Khi cập nhật thật, mọi token dùng chung một bộ tham số, nên không có gì chắc chắn rằng xác suất của mọi token được chọn đều tăng.

Công thức này cũng cho biết biên làm được gì. Tăng $\gamma$ trong khi mô hình đứng yên thì $m$ nhỏ đi, hệ số $\sigma(-m)$ lớn lên, và cùng một cặp câu giờ đẩy mạnh hơn. Nghe có vẻ tốt, nhưng dữ liệu luôn có vài cặp gán nhầm nhãn. Những cặp đó cũng được đẩy mạnh hơn, đúng vào lúc mô hình đang phản đối chúng một cách có lý.

## SP1.4 | $\sigma(m)$ không phải xác suất người chấm chọn câu $W$

Hàm $\sigma$ cho ra số giữa 0 và 1, nên rất dễ đọc $\sigma(m)$ thành "xác suất người chấm thích câu $W$". Ta kiểm tra thử bằng một tình huống đơn giản: hai câu ngang điểm, $d=0$, nên $m=-\gamma$. Nếu gọi câu thứ nhất là $W$, công thức cho $\sigma(-\gamma)$. Đổi vai, gọi câu thứ hai là $W$, công thức vẫn cho $\sigma(-\gamma)$. Với $\gamma=0{,}6$, mỗi lần được khoảng $0{,}354$, cộng lại mới khoảng $0{,}709$. Người chấm chỉ có hai lựa chọn, nên hai xác suất thật phải cộng thành 1.

Lý do là biên $\gamma$ luôn trừ vào câu được gọi là câu thắng, bất kể đó là câu nào. Muốn có một mô hình xác suất đàng hoàng, bạn phải nói rõ độ lệch đó đến từ đâu, chẳng hạn người chấm có xu hướng thiên vị câu hiện ra trước.

Vì vậy trong bài này ta đọc $\sigma(m)$ đơn giản là một đại lượng giúp huấn luyện. Điều này cũng giải thích một chuyện hay gây bối rối khi đọc log. Mã nguồn SimPO tính độ chính xác bằng cách hỏi "câu được chọn có điểm cao hơn không", chứ không hỏi "có hơn quá $\gamma$ không". Một cặp thắng sít sao vẫn được tính là đúng, trong khi $m$ của nó còn âm và loss của nó còn cao.

## SP1.5 | Bỏ mô hình tham chiếu nghĩa là bỏ những gì?

"Không cần mô hình tham chiếu" nghe như thể chỉ việc xóa hai số hạng khỏi công thức DPO. Thử làm vậy xem: bạn còn lại hai tổng log-xác suất, vẫn chưa chia cho độ dài và vẫn chưa có $\gamma$. Đó chưa phải SimPO.

Một cách hiểu khác cũng không đúng hẳn, là coi SimPO như DPO với mô hình tham chiếu đều (mọi câu có xác suất như nhau). Khi các câu dài ngắn khác nhau, bạn phải nói rõ "đều" trên tập câu nào và chuẩn hóa ra sao thì cách hiểu ấy mới có nghĩa. Kết quả đẹp ở [DP1](lesson:dpo-objective), nhìn policy là đọc ra được phần thưởng ngầm $\beta\log(\pi/q)$, cũng không tự động áp dụng cho một điểm số tùy ý: ở đây chẳng còn $q$ nào để so.

Bỏ mô hình tham chiếu còn kéo theo một hệ quả thực tế: loss gốc của SimPO không có số hạng KL nào giữ mô hình ở gần điểm xuất phát. Nó vẫn khởi đầu với những gì đã học, nhưng nó đi xa tới đâu là do tốc độ học, số epoch, dữ liệu và optimizer quyết định. Bạn nên tự đo KL hoặc kiểm tra xem các kỹ năng cũ còn không. Bài báo báo cáo kết quả tốt trong các thiết lập của họ; con số tiết kiệm bộ nhớ và chất lượng trên hệ thống của bạn thì phải đo lại.

## SP1.6 | Loss nhỏ dần nhưng không bao giờ về 0

Không có mô hình tham chiếu, vậy chính loss có tự hãm lại không? Hãy tưởng tượng mô hình đã phân biệt một cặp câu rất rõ. Với đường cong logistic, nó vẫn còn học từ cặp ấy, chỉ là ít dần: $m$ càng lớn loss càng nhỏ, nhưng không có giá trị hữu hạn nào của $m$ làm loss về đúng 0. [DP4](lesson:dpo-coverage) đã gặp chuyện này ở DPO, khi nhãn chỉ một chiều và margin chạy ra vô hạn. SimPO thừa hưởng nguyên hành vi ấy. Nếu mô hình đủ linh hoạt để dìm điểm câu bị loại xuống mãi, loss cứ thế giảm mãi, và biên $\gamma$ không tạo ra cái đáy nào.

Mã nguồn đi kèm còn vài nhánh khác: label smoothing, hinge, và cộng thêm loss SFT khi trọng số dương. Mỗi nhánh có hành vi riêng, nên khi báo cáo "đã chạy SimPO" hãy ghi rõ nhánh nào. Những nhánh này ở đây mới chỉ được đọc trong mã, chưa được chạy thử.

Lab bên dưới tính loss, hệ số gradient và phép đổi giữa $\gamma$ và $\gamma'$ của nhánh gốc. Có một bài tập đáng làm: giữ nguyên $d$ rồi tăng $\beta$, một lần giữ $\gamma$ cố định, một lần giữ $\gamma'$ cố định. Hai lần cho hai đường khác nhau. Thử giải thích vì sao, và nghĩ xem ngoài độ chính xác trên các cặp huấn luyện, bạn còn cần nhìn chỉ số nào.

[[25 code]]
.title SP1 · Tính tay một cặp SimPO
.prompt Trước khi mở lời giải, hãy tính $m$, loss và lực đẩy trên mỗi token cho ví dụ trong bài. Sau đó đổi một con số tùy ý và đoán xem kết luận nào còn đúng.
.explain Lab chỉ tính loss và đạo hàm theo điểm số, bằng số học thông thường. Nó giúp bạn thấy cơ chế, chứ không huấn luyện mô hình nào.
[[/]]

## SP1.7 | Chỉnh $\gamma$ thì cặp nào bị đẩy thêm?

SP1.3 nói tăng $\gamma$ thì mọi cặp đều được đẩy mạnh hơn. Mạnh hơn bao nhiêu thì còn tùy cặp. Lấy một cặp đã xếp đúng, với $\beta d=0{,}8$. Trọng số gradient $\sigma(-m)$ của nó là $\sigma(\gamma-0{,}8)$:

- $\gamma=0$: trọng số $0{,}310$.
- $\gamma=0{,}6$: trọng số $0{,}450$.
- $\gamma=2$: trọng số $0{,}769$.

Trọng số tăng hơn gấp đôi. Giờ lấy một cặp mô hình đang xếp sai nặng, $\beta d=-3$. Ba trọng số là $0{,}953$, $0{,}973$ và $0{,}993$, gần như không đổi, vì cặp này vốn đã được đẩy gần hết cỡ. Vậy $\gamma$ chủ yếu tác động lên các cặp **đã đúng nhưng chưa rõ ràng**. Nó giống một giáo viên không hài lòng với câu trả lời vừa đủ điểm và bắt học sinh làm lại cho chắc.

Vì không có mô hình tham chiếu kéo lại, dùng $\gamma$ lớn trong thời gian dài có thể đẩy mô hình đi khá xa. Khi tăng $\gamma$, hãy theo dõi ba thứ: tỉ lệ cặp đã vượt biên, log-xác suất trung bình của câu được chọn, và chất lượng ở những việc nằm ngoài dữ liệu sở thích. Cũng đừng quên $\beta$ và $\gamma$ đi cùng nhau: tăng gấp đôi $\beta$ mà giữ $\gamma$ thì biên tính theo $d$ chỉ còn một nửa.

[[31 summary]]
.items
- Loss gốc của SimPO là $\operatorname{softplus}(-[\beta(a_W-a_L)-\gamma])$, trong đó $a$ là log-xác suất trung bình mỗi token của câu trả lời.
- Khi câu được chọn thắng đúng bằng biên, loss bằng $\ln2$ và gradient vẫn khác 0, nên mô hình còn bị đẩy tiếp.
- Bỏ mô hình tham chiếu giúp nhẹ hơn, nhưng cũng bỏ luôn thứ giữ mô hình ở gần điểm xuất phát. Lấy trung bình cũng chưa loại hết thiên lệch theo độ dài.
[[/]]

[[32 reflist]]
[[/]]

[[33 quiz]]
.qs
Q: Cho $a_W=-1$, $a_L=-1{,}4$, $\beta=2$, $\gamma=0{,}6$. Phần thắng vượt biên $m$ bằng bao nhiêu?
A) $0{,}8$
*B) $0{,}2$
C) $0{,}4$
D) $1{,}4$
E: $m=\beta(a_W-a_L)-\gamma=0{,}8-0{,}6=0{,}2$.

Q: Chuyện gì xảy ra khi $a_W-a_L$ bằng đúng $\gamma/\beta$?
A) Loss và gradient cùng bằng 0
B) Loss vô hạn
C) Tình huống này không thể xảy ra
*D) Loss bằng $\ln2$, đạo hàm theo khoảng cách điểm là $-\beta/2$
E: Lúc này $m=0$. Biên chỉ dời đường cong logistic sang phải, không tạo ra đáy như loss bình phương của IPO, nên mô hình vẫn bị đẩy.

Q: Mã nguồn nhận `gamma_beta_ratio` bằng $k$. Vậy $\gamma$ trong bài báo bằng bao nhiêu?
*A) $\beta k$
B) $k/\beta$
C) $k$, với mọi $\beta$
D) $\beta/k$
E: Mã tính $\beta(d-k)$. Nhân ra được $\beta d-\beta k$, nên $\gamma=\beta k$.

Q: Hai câu ngang điểm ($d=0$) và $\gamma>0$. Lần lượt coi mỗi câu là câu thắng rồi cộng hai giá trị $\sigma$ lại, ta được gì?
A) Luôn bằng 1
B) Luôn bằng 2
*C) $2\sigma(-\gamma)$, nhỏ hơn 1, nên không thể đọc chúng như hai xác suất bù nhau
D) Đúng tỉ lệ người chấm chọn mỗi câu
E: Biên luôn bị trừ vào câu được gọi là câu thắng. Vì thế $\sigma(m)$ là công cụ để huấn luyện, chưa phải xác suất lựa chọn thật.

Q: Tăng $\gamma$ tác động mạnh nhất lên cặp nào?
*A) Cặp đã xếp đúng nhưng chênh lệch chưa lớn
B) Cặp đang sai rất nặng
C) Cặp không có nhãn
D) Mọi cặp như nhau
E: Với chênh lệch $0{,}8$, trọng số tăng từ $0{,}310$ lên $0{,}769$. Với chênh lệch $-3$ thì gần như không đổi.
[[/]]
