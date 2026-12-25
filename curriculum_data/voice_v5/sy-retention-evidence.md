@lesson sy-retention-evidence | SY1 | Bằng chứng Cải thiện và Giữ Năng lực: Estimands, Noninferiority, Equivalence, Margins & Uncertainty
@sig frameworkmap.meaning.h3.p.anim.conceptlab.h3.p.formula.p.h3.p.h3.p.formula.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Mô hình mới tốt hơn, và không quên gì: chứng minh thế nào?
@short
Bằng chứng giữ kỹ năng cũ
@lede
"Điểm code giảm 0,4, nhưng không có ý nghĩa thống kê, nên coi như không sao." Câu này nghe rất quen. Nó sai ở chỗ nào, và phải nói gì thay vào đó?
@studio
- Giải thích cho một người bạn hai chuyện nghe như ngược đời: một mô hình giảm thật, thấy rõ là giảm, mà vẫn được coi là "không kém hơn"; và một mô hình có mức thay đổi ước lượng đúng bằng 0 mà vẫn chưa được kết luận gì.
- Tự tính lại cận dưới cho ba miền với $z\approx2{,}128$, trung bình tăng $0{,}6$ điểm, và số đơn vị độc lập cần thiết khoảng $99$. Ở mỗi bước, nói rõ bạn đang dùng giả định nào.
- Viết một phiếu "giữ kỹ năng cũ" cho một mô hình bạn quan tâm: so với ai, đo trên quần thể nào, đơn vị nào độc lập, biên bao nhiêu và vì sao, đã lựa chọn những gì, kỹ năng nào chưa đo.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Khi huấn luyện thêm, ta muốn mô hình giỏi lên ở chỗ này mà không yếu đi ở chỗ kia. Bài này dạy bạn viết ra điều cần chứng minh trước khi nhìn số, để không lấy câu "không thấy khác biệt" làm giấy chứng nhận rằng kỹ năng cũ còn nguyên.
.learn
- Phân biệt ba câu hỏi: điểm trên một benchmark cố định, chất lượng trên câu hỏi tương lai, và chất lượng của cả quy trình huấn luyện.
- Đọc bốn loại kết luận theo biên: tốt hơn, tốt hơn đáng kể, không kém hơn, tương đương.
- Tính cận dưới đồng thời cho nhiều miền và ước lượng cỡ mẫu trong mô hình phân phối chuẩn, biết rõ giả định đi kèm.
.pre Bài 11 (mục 11.9 đặt vấn đề), MC1 (đơn vị độc lập và so theo cặp), ST2 (khoảng tin cậy và p-value), CS2 (đọc bảng benchmark), MI1 (điểm theo từng miền). MR8 và MR9 sẽ dùng lại các định nghĩa ở đây.
.next SY2 (chuyện gì xảy ra khi mô hình được chọn sau khi nhìn điểm), SY3 (biến kết luận thành hành động), MR10 và D5 (dùng phiếu này trong đồ án).
[[/]]

## SY1.1 | "Tốt hơn" là tốt hơn về cái gì?

Câu "mô hình mới tốt hơn" có thể mang ba nghĩa. Nó có thể nói về một checkpoint trên đúng một bộ câu hỏi. Nó có thể nói về chất lượng kỳ vọng trên những prompt sẽ gặp sau này. Hoặc nó nói về cả quy trình huấn luyện: nếu chạy lại nhiều lần, trung bình có tốt hơn không? Mỗi nghĩa ứng với một đại lượng cần ước lượng khác nhau, thống kê gọi đại lượng ấy là *estimand*.

Nghĩa thứ nhất đơn giản nhất. Mô hình cố định, giải mã tất định (cùng prompt luôn ra cùng câu trả lời), chấm hết bộ câu hỏi thì điểm trung bình là một phép tính, không có gì để bất định. Vừa bước sang câu hỏi tương lai, bạn cần thêm giả định về cách lấy mẫu. Và đừng để số token đánh lừa: một nghìn token trong cùng một câu trả lời không phải là một nghìn quan sát độc lập.

Vì vậy, trước khi tính, hãy chốt năm thứ: so với mô hình nào, trên quần thể nào, bằng chỉ số gì, ngân sách giải mã bao nhiêu, và đơn vị độc lập là gì. Rồi đặt $\Delta=\text{mới}-\text{cũ}$. Với điểm số càng cao càng tốt, $\Delta$ dương là tiến bộ; với độ trễ hay chi phí thì phải đổi dấu.

Hãy so hai mô hình trên cùng từng prompt, và nếu được thì ghép cặp cả seed huấn luyện. Cách này trừ đi phần khó dễ chung của mỗi prompt, nên $\Delta$ bớt nhiễu. Nhiễu do chọn prompt, do bộ chấm và do lần huấn luyện là ba tầng khác nhau, đã gặp ở [MC1](lesson:mc-design), [CS2](lesson:cs-benchmark-evidence) và sẽ trở lại ở [MR9](lesson:mr9).

[[4 anim]]
% scene=ci id=anim-sy-retention-evidence-1
.lens Để ý cả khoảng chứ đừng chỉ nhìn chấm ở giữa: toàn bộ khoảng phải nằm trên biên chấp nhận thì mới nói được "không kém hơn".
[[/]]

[[5 conceptlab]]
% model=evidence id=sy-retention-evidence-lab-1
.lens Đặt mức cải thiện bằng 0 rồi kéo sai số chuẩn từ nhỏ tới lớn. Ở đâu bạn được phép nói "không kém hơn", và ở đâu bạn chỉ có thể nói "chưa biết"?
[[/]]

## SY1.2 | Ba vạch mốc: $0$, $\gamma$ và $-\delta$

Đã có $\Delta$, ta cần biết nó phải lớn tới đâu thì mỗi câu kết luận mới được phép nói ra. Hãy vẽ một trục số cho $\Delta$ và đặt lên đó ba vạch. Vạch $0$: vượt qua nó là **tốt hơn**. Vạch $\gamma>0$: mức cải thiện tối thiểu mà bạn thấy đáng công. Một mức tăng rất nhỏ có thể vượt vạch $0$ mà vẫn chưa tới $\gamma$. Vạch thứ ba nằm bên trái, ở $-\delta$, với $\delta>0$ là mức giảm lớn nhất bạn chấp nhận. Chứng minh $\Delta>-\delta$ gọi là chứng minh **không kém hơn** (noninferiority).

Ta không nhìn thấy $\Delta$ thật, chỉ có một ước lượng $\widehat\Delta$ lẫn nhiễu. Vì vậy ta lùi lại một đoạn cho an toàn và dùng *cận dưới tin cậy* $L$, tức con số mà ta khá chắc $\Delta$ không nằm dưới nó. Khi ước lượng có phân phối chuẩn, $L$ là $\widehat\Delta$ trừ đi $1{,}645$ lần sai số chuẩn, với mức tin cậy một phía 95%.

Nếu $L>-\delta$, dữ liệu ủng hộ kết luận không kém hơn. $L>0$ ủng hộ kết luận tốt hơn, còn $L>\gamma$ ủng hộ kết luận tốt hơn đáng kể. Trong ngôn ngữ kiểm định, giả thuyết không của ba câu này lần lượt là $\Delta\le-\delta$, $\Delta\le0$ và $\Delta\le\gamma$.

Lưu ý ta so **cận dưới** với vạch mốc, chứ không so điểm ước lượng. Ước lượng nằm trên $-\delta$ mà độ bất định lớn thì chưa nói được gì. Đơn vị cũng phải rõ: giảm 1 điểm phần trăm trên một tỉ lệ thành công khác với giảm 1% so với giá trị cũ.

[[8 formula]]
% công thức (giữ nguyên): \text{Retention target: }\Delta_d> -\delta_d,\qquad\text{evidence rule: }L_d> -\delta_d.
.cap Bên trái là điều ta muốn đúng ở miền $d$. Bên phải là điều phải thấy trong dữ liệu để được nói như vậy.
[[/]]

Biên $\delta$ do bạn quyết định, và phải quyết trước khi nhìn dữ liệu. Nếu cận dưới chạm đúng vạch thì theo quy tắc trên là chưa đạt, và lúc ấy mới nới biên cho vừa thì cả lập luận mất giá trị. Thống kê không chọn biên thay bạn được. Một lỗi nghiêm trọng đáng có biên hẹp hơn nhiều so với một benchmark tiện tay. Và nếu mốc so sánh yếu hay bộ chấm lệch thì "không kém hơn" chẳng nói được bao nhiêu.

Có hai cách hiểu nhầm cần gỡ. Thứ nhất, mức tin cậy 95% nói về *quy trình*: nếu lặp lại nhiều lần với dữ liệu mới, ít nhất 95% số lần cận dưới không vượt quá $\Delta$ thật. Nó không nói rằng với đúng bộ dữ liệu trước mặt, xác suất $\Delta\ge L$ là 95%. Thứ hai, không kém hơn chưa phải là đủ tốt. Hai policy cùng chỉ thành công 10% có thể không kém nhau một cách rất chắc chắn, và cả hai đều chưa dùng được. Nếu cần một mức sàn chất lượng, hãy đặt nó thành một điều kiện riêng.

:::far Lùi từng chút, bước nào cũng đạt
"Không kém hơn" luôn là không kém hơn *ai*. Giả sử biên là 1 điểm và mỗi phiên bản được so với bản ngay trước nó. Năm lần nâng cấp, lần nào cũng giảm $0{,}9$ điểm, đo đủ kỹ nên lần nào cũng đạt, thì bản cuối đã thấp hơn bản gốc $4{,}5$ điểm. Huấn luyện nhiều giai đoạn nối nhau như ở NE3 dễ gặp cảnh này, nên hãy giữ thêm một mốc cố định. Với mô hình của bạn, đó nên là bản nào?
:::

## SY1.3 | "Không có ý nghĩa thống kê" có hai nguyên nhân rất khác nhau

Quay lại câu nói ở đầu bài. Ta không bác bỏ được $\Delta=0$ vì một trong hai lý do: hiệu ứng thật sự nhỏ, hoặc ta đo quá ít. Hãy đặt hai ví dụ cạnh nhau, đều giả sử ước lượng có phân phối chuẩn với sai số chuẩn đã biết.

**Ví dụ A:** ước lượng $0$, sai số chuẩn $2$. Không thấy thay đổi gì, nhưng khoảng bất định rộng tới mức chưa loại được một cú giảm lớn. Câu trả lời đúng là chưa biết.

**Ví dụ B:** ước lượng $-0{,}5$, sai số chuẩn $0{,}2$. Cận dưới một phía 95% là $-0{,}5-1{,}645\times0{,}2\approx-0{,}829$. Với biên $\delta=1$, mô hình này đạt "không kém hơn". Thế nhưng khoảng hai phía 95%, lấy $1{,}96$ lần sai số chuẩn về mỗi bên, là $[-0{,}892;\,-0{,}108]$, nằm trọn dưới $0$: dữ liệu cho thấy mô hình có giảm. Hai kết luận không mâu thuẫn: nó có giảm, trong phạm vi bạn đã chấp nhận.

:::slow Hai cái cân
Bạn được phép sụt tối đa 1 kg. Cái cân thứ nhất rất cũ, mỗi lần cân xê dịch vài ký. Nó chỉ đúng con số tháng trước, nhưng bạn có thể đã sụt 3 kg mà nó không thấy: đó là ví dụ A. Cái cân thứ hai rất chuẩn, báo sụt nửa ký, sai số vài lạng. Bạn biết chắc mình có sụt, và cũng biết chắc chưa quá 1 kg: đó là ví dụ B. Cái cân nói rõ tới đâu thì ta kết luận tới đó.
:::

Còn nếu bạn muốn nói hai mô hình **tương đương**, tức là không giảm nhiều mà cũng không tăng nhiều? Lúc này phải chặn cả hai phía: $\Delta$ nằm giữa $-\delta_L$ và $\delta_U$, đều chốt trước. Cách làm quen thuộc là TOST (two one-sided tests), gồm hai kiểm định một phía, phải bác bỏ cả $\Delta\le-\delta_L$ lẫn $\Delta\ge\delta_U$. Với mô hình chuẩn đối xứng và $\alpha=0{,}05$, trong đó $\alpha$ là mức sai lầm cho phép, điều đó giống hệt việc kiểm tra khoảng tin cậy trung tâm **90%** có nằm trọn trong vùng tương đương không. Con số 90% hay làm người ta ngạc nhiên: mỗi phía được bỏ ra 5%, nên phần giữa còn 90%. Bài của Lakens trong phần nguồn trình bày kỹ về TOST và việc chọn biên trước.

## SY1.4 | Trung bình tăng, nhưng từng miền thì sao?

Tới giờ ta chỉ có một $\Delta$. Mô hình thật có nhiều kỹ năng, mỗi kỹ năng một $\Delta$. Giả sử mức thay đổi ước lượng ở ba miền là: toán $+2$, code $-0{,}4$, làm theo chỉ dẫn (IF) $+0{,}2$ điểm. Trung bình là $+0{,}6$. Nhưng đã đủ bằng chứng rằng **cả ba** miền đều không giảm quá 2 điểm chưa?

Giả sử sai số chuẩn đã biết là $0{,}45$, $0{,}6$ và $1{,}2$. Ba kết luận cùng lúc là ba cơ hội để nhầm, nên ta chia mức sai lầm $0{,}05$ cho 3 (cách của Bonferroni, SY2 sẽ nói vì sao cách này đúng). Phân vị chuẩn tại $1-0{,}05/3$ là khoảng $2{,}128$, lớn hơn mức $1{,}645$ quen thuộc. Cận dưới của từng miền:

$$2-2{,}128\times0{,}45\approx1{,}042,\quad -0{,}4-2{,}128\times0{,}6\approx-1{,}677,\quad 0{,}2-2{,}128\times1{,}2\approx-2{,}354$$

Toán và code đều nằm trên vạch $-2$. IF thì không, dù điểm ước lượng của nó *dương*. Lý do nằm ở sai số chuẩn quá lớn. Kết luận đúng là: chưa đủ bằng chứng để nói cả ba kỹ năng được giữ. Cũng đừng nói ngược lại rằng IF chắc chắn đã giảm hơn 2 điểm; cận dưới thấp chỉ có nghĩa là ta chưa loại trừ được chuyện đó. Các số này là ví dụ tự đặt, chưa phải kết quả của mô hình nào.

[[14 formula]]
% công thức (giữ nguyên): L_d=\widehat\Delta_d-z_{1-\alpha/D}\,\mathrm{SE}_d\quad\text{trong known-Normal toy, D fixed claims}.
.cap Càng nhiều miền $D$ thì $\alpha/D$ càng nhỏ, $z$ càng lớn và cận dưới càng bị kéo xuống thấp. Đó là giá của việc kết luận nhiều điều cùng lúc.
[[/]]

Nhờ cách chia này, bạn được báo cáo từng miền với một mức tin cậy chung cho cả nhóm. Cách của Bonferroni không đòi các miền độc lập với nhau. Tuy vậy, nó không chữa được sai số chuẩn tính sai, dữ liệu bị nhiễm hay việc chọn miền sau khi đã nhìn điểm. Và khi mẫu nhỏ hoặc sự kiện hiếm, hãy dùng phương pháp hợp với tình huống ấy, đừng mặc định lấy $z$.

## SY1.5 | Chỉ cần đúng một câu "tất cả đều đạt" thì có phải chia $\alpha$ không?

Bonferroni khắt khe vì nó trả tiền cho quyền nói về từng miền. Giả sử bạn không cần quyền ấy, chỉ có đúng một khẳng định, chốt từ trước: "mọi miền đều không kém hơn". Khi đó có thể kiểm định từng miền ở nguyên mức $\alpha$, và chỉ kết luận khi **tất cả** đều đạt. Cách này gọi là kiểm định giao-hợp (intersection-union).

Vì sao không phải chia? Hãy xét trường hợp khẳng định ấy sai. Khi đó có ít nhất một miền thật sự kém. Muốn kết luận nhầm, bạn phải kết luận nhầm ở *chính miền đó*, mà xác suất nhầm ở một miền chỉ tối đa $\alpha$. Đòi thêm các miền khác cùng đạt chỉ làm xác suất nhỏ đi. Lập luận này cũng không cần các miền độc lập.

Đổi lại, bạn không được dùng nó để báo cáo từng miền với mức tin cậy chung, cũng không được đợi xem kết quả rồi nhặt ra nhóm miền đã đạt. Vậy câu cần hỏi là: bạn cần một câu trả lời chung, hay cần nói về từng miền? Lab trong bài chọn cận dưới đồng thời vì nó cho thấy rõ miền nào yếu. [SY2](lesson:sy-selection-validity) bàn tiếp về việc chốt nhóm khẳng định trước khi dùng quy tắc nào.

## SY1.6 | Cần bao nhiêu dữ liệu để khỏi phải nói "chưa biết"?

IF ở trên không đạt vì đo quá nhiễu. Lẽ ra ta nên tính cỡ mẫu từ đầu. Giả sử hiệu số theo cặp có độ lệch chuẩn đã biết $\sigma$, thay đổi thật dự kiến là $\mu>-\delta$, và có $n$ đơn vị độc lập. Khi ấy sai số chuẩn là $\sigma/\sqrt n$, và ta kết luận được "không kém hơn" khi $\widehat\Delta-z_{1-\alpha}\,\sigma/\sqrt n>-\delta$. Vì $\widehat\Delta$ dao động quanh $\mu$, trừ $\mu$ rồi chia cho $\sigma/\sqrt n$ sẽ đưa nó về phân phối chuẩn tắc. Xác suất đạt được kết luận (gọi là power) vì thế là

$$\Phi\!\left(\frac{(\mu+\delta)\sqrt n}{\sigma}-z_{1-\alpha}\right)$$

Ở đây $\Phi$ là hàm phân phối tích lũy của phân phối chuẩn, còn $\mu+\delta$ là khoảng cách từ sự thật tới vạch mốc. Muốn đạt power $\pi$, phần trong ngoặc phải bằng ít nhất $z_\pi$. Giải ngược ra

$$n\ge\left[\frac{(z_{1-\alpha}+z_\pi)\,\sigma}{\mu+\delta}\right]^2$$

Thay $\sigma=4$, $\mu=0$, $\delta=1$, $\alpha=0{,}05$ và $\pi=0{,}8$: $(1{,}645+0{,}842)\times4\approx9{,}95$, bình phương rồi làm tròn lên được $99$ đơn vị. Ở ví dụ này, thu biên $\delta$ còn một nửa thì số đơn vị tăng gấp bốn, cùng lý do với F1: sai số chỉ giảm theo căn bậc hai của số mẫu.

Đây là công thức cho kiểm định một phía với $\sigma$ đã biết. Nếu $\sigma$ chỉ lấy từ một lần thử nhỏ, chính con số $99$ cũng còn bất định; nếu có nhiều khẳng định thì phân vị phải đổi theo. Quan trọng nhất là đơn vị: 99 cặp prompt không thay được 99 lần huấn luyện, khi câu hỏi của bạn là về quy trình huấn luyện. Và nếu cuối cùng vẫn "không đạt", hãy nhớ đó có thể là chưa đủ thông tin, chứ chưa hẳn là thuật toán kém.

## SY1.7 | Viết phiếu giữ kỹ năng cũ

Mọi con số trong bài đều dựa vào những điều phải chốt trước, nên ta gom chúng lại thành một phiếu ngắn, viết phần lớn **trước** khi có kết quả. Phiếu gồm:

- đại lượng muốn ước lượng, quần thể và mốc so sánh; nói về một mô hình cố định hay cả quy trình;
- chiều và đơn vị của chỉ số, biên của từng miền kèm lý do;
- cách ghép cặp và nhóm dữ liệu, loại khoảng tin cậy hoặc nhóm kiểm định;
- đã lựa chọn những gì, số đếm và chi phí.

Khi có kết quả, điền ước lượng cùng độ bất định, những chỗ vi phạm hoặc hỏng, và phần chưa đo.

Nếu dữ liệu quá ít, hãy viết thẳng: "đây là con số thăm dò", rồi đề xuất thí nghiệm tiếp theo. Đừng gán "đạt" hay "không đạt" theo cảm giác. Phiếu này cũng chỉ nói về những gì đã đo. Student có kết hợp được các kỹ năng ở nhiệm vụ mới, hay có an toàn ở ngoài bộ kiểm tra không, là chuyện của [MI3](lesson:mi-conditioning-composition) và [MR8](lesson:mr8).

[[22 code]]
.title Ba miền, ba cận dưới, và cỡ mẫu cần có
.prompt Tính tay cận dưới của toán, code và IF với $z\approx2{,}128$, rồi đoán miền nào không đạt. Sau đó giảm sai số chuẩn của IF từ $1{,}2$ xuống $0{,}6$: cận dưới mới bằng bao nhiêu, và kết luận chung có đổi không?
.explain Chạy ra $1{,}042$, $-1{,}677$ và $-2{,}354$: chỉ IF không vượt vạch $-2$, nên dòng "all pass" in `False` dù trung bình là $0{,}6$. Phần cuối in ra $99$ đơn vị. Mọi sai số chuẩn ở đây là số cho sẵn; với dữ liệu thật, bạn phải ước lượng chúng theo đúng cách thu mẫu.
[[/]]

[[23 summary]]
.items
- Điểm trung bình tăng, hay "không thấy khác biệt", đều chưa cho phép nói kỹ năng cũ được giữ. Cần cận dưới nằm trên biên $-\delta$ đã chọn trước.
- Không đạt tiêu chuẩn có thể chỉ là chưa đủ dữ liệu. Hãy chốt biên, mốc so sánh, quần thể và đơn vị độc lập trước khi đo.
- Báo cáo từng miền cần cận dưới đồng thời. Một khẳng định duy nhất "mọi miền đều đạt" có thể kiểm định từng miền ở nguyên mức $\alpha$.
[[/]]

[[24 reflist]]
[[/]]

[[25 quiz]]
.qs
Q: Điểm càng cao càng tốt, mức giảm chấp nhận được là $\delta>0$, cận dưới tin cậy là $L$. Khi nào ta được nói "không kém hơn"?
A) Khi $L>0$
*B) Khi $L>-\delta$
C) Khi điểm ước lượng lớn hơn $-\delta$
D) Khi không bác bỏ được $\Delta=0$
E: Cả khoảng bất định phải nằm trên vạch $-\delta$. Điều kiện $L>0$ chặt hơn mức cần thiết, đó là kết luận "tốt hơn". Còn hai cách sau bỏ qua độ bất định hoặc nhầm "chưa thấy" với "không có".

Q: Mức thay đổi ước lượng đúng bằng $0$, nhưng sai số chuẩn rất lớn. Có kết luận được hai mô hình tương đương không?
A) Có, vì ước lượng bằng $0$
B) Có, nếu đã chấm nhiều token
*C) Chưa, vì dữ liệu chưa loại được một mức tăng hay giảm đáng kể
D) Có, nếu benchmark nhỏ
E: Tương đương nghĩa là chắc rằng thay đổi nằm giữa hai biên. Khoảng quá rộng thì vẫn chứa những thay đổi lớn, nên câu trả lời là chưa biết.

Q: Ước lượng $-0{,}5$, sai số chuẩn $0{,}2$, cận dưới một phía 95% khoảng $-0{,}829$, biên $\delta=1$. Đọc thế nào cho đúng?
A) Hai mô hình bằng nhau
B) Không thể đạt, vì ước lượng âm
C) Mọi kỹ năng đều được giữ
*D) Đạt "không kém hơn" theo biên đã chọn, dù mô hình có giảm nhẹ thật
E: $-0{,}829>-1$ nên đạt. Khoảng hai phía 95% lại nằm hẳn dưới $0$, cho thấy có giảm. Không kém hơn nghĩa là giảm trong mức chấp nhận, chứ không có nghĩa là không giảm.

Q: Cận dưới của ba miền là $1{,}042$, $-1{,}677$ và $-2{,}354$; biên mỗi miền là $2$. Kết luận gì cho cả ba?
*A) Chưa đủ bằng chứng, vì miền IF chưa vượt vạch
B) Đã đạt, vì trung bình tăng $0{,}6$
C) IF chắc chắn đã giảm hơn 2 điểm
D) Đã đạt, vì hai trong ba miền đạt
E: Cận dưới $-2{,}354$ chỉ cho biết ta chưa loại trừ được mức giảm hơn 2. Nó chưa nói rằng mức giảm ấy đã xảy ra. Cần đo IF kỹ hơn.

Q: Trong mô hình chuẩn đối xứng, TOST với $\alpha=0{,}05$ tương ứng với việc khoảng nào nằm trọn trong vùng tương đương?
A) Vùng có xác suất hậu nghiệm 95%
*B) Khoảng tin cậy hai phía 90%
C) Khoảng tin cậy hai phía 99%
D) Khoảng nào cũng được
E: TOST gồm hai kiểm định một phía, mỗi phía dành $5\%$ sai lầm. Bỏ $5\%$ ở mỗi đuôi thì còn lại $90\%$ ở giữa.

Q: Bạn muốn biết một quy trình huấn luyện cho kết quả ổn định tới đâu. Có 99 cặp prompt chấm trên một checkpoint thì đủ thay 99 lần huấn luyện không?
A) Đủ, vì cùng là 99 mẫu
B) Đủ, nếu cùng một mô hình
*C) Không, vì prompt và lần huấn luyện là hai nguồn dao động khác nhau
D) Đủ, nếu dùng cùng seed
E: Chấm thêm prompt giúp biết rõ hơn về *một* checkpoint. Muốn biết các lần huấn luyện khác nhau ra sao thì phải huấn luyện nhiều lần.
[[/]]
