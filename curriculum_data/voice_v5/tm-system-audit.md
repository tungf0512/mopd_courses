@lesson tm-system-audit | TM3 | Chẩn đoán Engine Mismatch: Numerical Parity, Router Replay & Binary-KL Filtering
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.code.summary.reflist.quiz
@title
Hai máy lệch nhau: tìm nguyên nhân từng bước
@short
Tìm nguyên nhân hai máy lệch nhau
@lede
Điểm của router chỉ lệch một phần nghìn, vậy mà đầu ra nhảy từ $+10$ xuống $-10$. Trong cùng hệ thống ấy, những chỗ lệch khác lại hoàn toàn vô hại. Làm sao biết mình đang gặp loại nào?
@studio
- Vì sao một thay đổi rất nhỏ ở điểm router có thể đổi hẳn đầu ra của lớp MoE, nhưng ta vẫn chưa nói được logit cuối cùng lệch bao nhiêu?
- Tính KL hai ngả cho hai cặp xác suất cùng có tỉ số $2$ trong bài. Với $\phi=0{,}01$, cặp nào được giữ?
- Thiết kế một phép kiểm tra không cập nhật tham số, tách riêng được năm nguyên nhân: batch, cache, cách lấy mẫu, checkpoint cũ và bước học của actor.
@body

[[0 meaning]]
.why TM1 cho biết các xác suất là của ai, TM2 cho biết lọc token phải trả giá gì. Còn lại câu hỏi của người trực hệ thống: vì sao hai máy lệch nhau, và sửa ở đâu? Bài này dựng một quy trình tìm nguyên nhân trên dữ liệu cố định, rồi đọc cho đúng các chỉ số lọc.
.learn
- Chặn được log-xác suất lệch bao nhiêu khi logit lệch có giới hạn, và thấy vì sao router phá vỡ giới hạn ấy.
- Thiết kế phép so mỗi lần chỉ đổi một thứ: phiên bản, batch, cache, đường đi của router.
- Tính bộ lọc KL hai ngả của KPop, hiểu vì sao nó đối xử khác nhau với token hiếm và token thường, và nó không thấy gì.
.pre TM1 về các tỉ số; TM2 về cái giá của việc lọc; S3 về sai số làm tròn; MX5 về router đổi expert; SD8 về log-xác suất lúc sinh; KL1 về KL sau khi gộp.
.next Bài 6 về nhiều teacher; U3 quay lại chuyện lệch hai máy với số đo thực tế và các cách sửa.
[[/]]

## TM3.1 | "Khớp nhau" nghĩa là khớp cái gì?

Hai người cãi nhau: một người bảo hệ thống đã khớp, một người bảo chưa. Rất có thể họ đang nói về hai tính chất khác nhau. Có bốn tính chất dễ lẫn:

- **Khớp số học:** cùng một phép tính, hai máy cho số bằng nhau hoặc gần nhau trong mức cho phép.
- **Cùng phân phối:** hai quá trình gán cùng xác suất cho mọi kết quả.
- **Lặp lại được:** chạy lại cùng thiết lập thì ra cùng kết quả.
- **Không phụ thuộc batch:** kết quả của một câu không đổi khi những câu nằm chung batch thay đổi.

Có tính chất này chưa có nghĩa là có tính chất kia. Một bộ lấy mẫu tất định có thể lặp lại hoàn hảo một xác suất sai.

Để điều tra, trước hết hãy đóng băng dữ liệu. Chọn một tập câu cố định, lưu mã token của prompt và phần trả lời, vị trí, mặt nạ attention, mặt nạ câu trả lời và EOS. Ghi kèm trọng số và adapter, tokenizer và template, kiểu số, cách tính attention, cách chia máy, chế độ cache, các biến đổi khi lấy mẫu. Cả hai máy chấm đúng những mã token đó; đừng đổi ra chữ rồi tách lại. So log-xác suất sau cùng một cách chuẩn hóa. Khi sự kiện và phiên bản đã khớp, chênh lệch còn lại mới thật sự là manh mối về hai máy.

[[4 anim]]
% scene=numerics id=anim-tm-system-audit-1
.lens Cộng một số rất nhỏ vào $1$ mà kết quả không đổi. Hãy nghĩ xem hàng triệu phép cộng như thế, làm theo hai thứ tự khác nhau, sẽ đi tới đâu.
[[/]]

[[5 conceptlab]]
% model=importance id=tm-system-audit-lab-1
.lens Hai phân phối lệch nhau thì trọng số bắt đầu chênh lệch. Lệch tới mức nào thì chỉ còn vài mẫu quyết định kết quả?
[[/]]

## TM3.2 | Khi logit lệch ít, xác suất lệch được bao nhiêu?

Đo được chênh lệch rồi, bạn cần biết cỡ nào là bình thường. Ta bắt đầu với trường hợp dễ chịu, cũng là phép tính ở cuối bài S3. Máy huấn luyện có logit $z$, máy sinh câu có $z+e$, và không logit nào lệch quá $\delta$. Mỗi số hạng $\exp(z_j)$ bị nhân với một số nằm giữa $e^{-\delta}$ và $e^{\delta}$, nên tổng ở mẫu số của softmax cũng vậy: log của nó đổi không quá $\delta$. Tử số cũng đổi không quá $\delta$. Cộng hai phần:

[[8 formula]]
% công thức (giữ nguyên): \|e\|_\infty\le\delta\;\Longrightarrow\;|\log\operatorname{softmax}(z+e)_j-\log\operatorname{softmax}(z)_j|\le2\delta.
.cap Nếu mọi logit cuối lệch không quá $\delta$, thì mọi log-xác suất lệch không quá $2\delta$.
[[/]]

:::slow Khi nào thì lệch gần trọn $2\delta$?
Cho logit của một token tăng $\delta$, mọi logit khác giảm $\delta$. Nếu token ấy hiếm, mẫu số gần như toàn do các token khác góp nên giảm khoảng $\delta$. Tử tăng $\delta$, mẫu giảm $\delta$, log-xác suất tăng gần $2\delta$. Nếu token ấy chiếm gần hết xác suất, mẫu số gần như là chính nó: tử và mẫu cùng tăng, log-xác suất hầu như không đổi. Token hiếm đi sát trần hơn, nhưng cái trần vẫn là $2\delta$.
:::

Với $\delta=0{,}01$, tỉ số xác suất của **mọi** token nằm trong khoảng $[e^{-0{,}02};\,e^{0{,}02}]$, tức lệch khoảng $2\%$ trở lại. Token hiếm một phần triệu cũng thế. Vậy khi bạn thấy một token hiếm có tỉ số gấp mười, đừng giải thích bằng "nó hiếm nên dễ lệch". Phải có logit cuối nào đó đã lệch nhiều hơn mức ấy.

Vài điểm cần nhớ khi dùng cận này. Nó tính từ logit cuối, chưa nói gì về việc sai số ở một lớp giữa lan ra sao qua cả mạng. Cộng cùng một hằng số vào mọi logit thì softmax không đổi, dù từng logit đã đổi, nên cận có thể rộng hơn thực tế. Còn cắt ngưỡng hay cộng $\epsilon$ vào **xác suất** là phép biến đổi khác, cận này không áp dụng.

## TM3.3 | Router phá vỡ sự dễ chịu ấy

Cận ở trên chỉ có ích khi logit cuối lệch ít. Mạng MoE có một chỗ dễ phá hỏng điều đó, bạn đã gặp ở B5 và MX5: router phải chọn hẳn expert này hoặc expert kia, không có mức ở giữa. Cho hai expert với điểm $(0;\,-0{,}001)$, router chọn expert đầu. Bây giờ điểm lệch đi $(-0{,}001;\,+0{,}001)$, thành $(-0{,}001;\,0)$. Router chọn expert thứ hai. Nếu hai expert trả về $+10$ và $-10$, đầu ra đã nhảy $20$ đơn vị vì một thay đổi cỡ một phần nghìn.

Khoảng cách từ đây tới logit cuối vẫn còn nhiều lớp, nên ví dụ chưa cho biết logit cuối nhảy bao nhiêu. Điều nó cho thấy là: bạn không được lấy mức lệch của điểm router làm $\delta$ trong công thức ở trên. $\delta$ phải là mức lệch của **logit cuối**, và router có thể làm nó lớn hơn nhiều.

Phương pháp R3 (Rollout Routing Replay, trùng tên với bài R3 của khóa nhưng không liên quan) trong [bài báo gốc, §4.1](https://arxiv.org/html/2510.11370v1#S4.SS1) chữa đúng chỗ này. Lúc sinh câu, hệ thống ghi lại những expert nào được chọn. Lúc huấn luyện, nó dùng lại đúng những lựa chọn ấy, nhưng **tính lại** trọng số trộn từ logit của máy huấn luyện. Nó không chép mọi giá trị trung gian, cũng không chép trọng số trộn của máy sinh câu. Nhờ vậy một nguồn lệch lớn được bớt đi, còn kernel, kiểu số và cache vẫn phải kiểm tra riêng. Hãy cẩn thận với chỉ số lớp, chỉ số token và nguồn gốc của cache: gắn đúng expert vào sai vị trí thì còn tệ hơn không gắn.

Còn một điểm khi đọc loss. Chấm theo đường đi đã ghi và chấm theo đường đi mà router hiện tại tự chọn là hai lần chấm khác nhau, dù cùng checkpoint, cùng mã token. Khi so log-xác suất hay gradient, hãy nói rõ bạn đang chấm theo đường nào, và những phần nào của expert với trọng số trộn còn được học.

## TM3.4 | Mỗi lần chỉ đổi một thứ

Phép tính, router, cache, phiên bản: nguyên nhân nào cũng hiện ra thành một con số $k$ lệch khỏi $1$. Muốn tách chúng, làm như người thợ sửa mạch điện, kiểm tra từng đoạn dây. Một thứ tự hợp lý là:

1. Chạy hai lần trên cùng một máy, cùng đầu vào. Nếu đã khác nhau, sửa chỗ này trước.
2. Giữ nguyên câu cần chấm, đổi những câu chung batch.
3. So hai máy ở cùng checkpoint và cùng cách chấm.
4. Lần lượt đổi kiểu số, cách tính attention, có cache hay chấm lại từ đầu, có ép đường đi của router hay không. Mỗi lần một thứ.

Tất cả đều chạy trên cùng một tập câu cố định, để bạn không nhầm việc dữ liệu đổi với việc phép tính đổi.

Ở mỗi bước, hãy ghi hiệu log-xác suất có dấu, trị tuyệt đối trung bình, các phân vị, giá trị lớn nhất và số điểm bất thường; thêm KL trên cả từ điển nếu có đủ logit. Nếu chỉ có xác suất của token đã chọn, nói rõ các token đó lấy từ đâu. Và cẩn thận với tỉ lệ token bị lọc: nó có thể giảm trong khi độ lệch tăng, vì vùng chấp nhận và phân bố xác suất đều có thể thay đổi. [KL3](lesson:kl-estimation-audit) nói thêm về sai số và những đóng góp hiếm.

[[17 anim]]
% scene=ratioband id=anim-tm-system-audit-2
.lens Dải lọc ở đây dùng chung một độ rộng cho mọi token. Mục sau hỏi xem như vậy đã công bằng chưa.
[[/]]

## TM3.5 | KPop coi mỗi token như một đồng xu

Dải tỉ số của IcePop đối xử như nhau với mọi token. Nhưng tăng từ $0{,}1\%$ lên $0{,}2\%$ và tăng từ $40\%$ lên $80\%$, cùng là gấp đôi, có đáng lo như nhau không?

KPop trả lời bằng một câu hỏi đơn giản hơn: ra token này, hay ra token khác? Với xác suất $u=o(a\mid h)$ và $v=b(a\mid h)$, ta có hai đồng xu $(u,\,1-u)$ và $(v,\,1-v)$. Token được giữ khi KL giữa hai đồng xu, tính **cả hai chiều**, đều không vượt $\phi$:

[[20 formula]]
% công thức (giữ nguyên): d(u\Vert v)=u\log\frac uv+(1-u)\log\frac{1-u}{1-v},\qquad M=\mathbf1[\max\{d(u\Vert v),d(v\Vert u)\}\le\phi].
.cap Lấy chiều KL lớn hơn trong hai chiều rồi so với ngưỡng. Lấy tổng hai chiều thì cần một ngưỡng khác.
[[/]]

Giờ thử hai cặp có cùng tỉ số $2$:

- $u=0{,}002$, $v=0{,}001$: chiều lớn hơn khoảng $0{,}000387$ nat.
- $u=0{,}8$, $v=0{,}4$: chiều lớn hơn khoảng $0{,}381909$ nat.

Hai con số chênh nhau gần nghìn lần. Với $\phi=0{,}01$, KPop giữ cặp đầu và bỏ cặp sau. Dải $[0{,}5;\,2]$ tính cả hai đầu mút thì giữ cả hai. Như vậy hai bộ lọc có hai quan niệm khác nhau về "lệch nhiều". Quan niệm nào giúp mô hình học tốt hơn thì phải thí nghiệm mới biết.

Mức xác suất lọt vào phép đo qua mẫu số. Khi $u=v+\Delta$ với $\Delta$ nhỏ, KL hai ngả xấp xỉ $\Delta^2/[2v(1-v)]$, nên độ lệch cho phép phụ thuộc $v$. Xấp xỉ này kém dần khi $v$ sát $0$ hoặc $1$; các con số ở trên tính bằng công thức chính xác. Cũng nhớ rằng KPop chỉ thấy hai ô. Bên trong "mọi token khác", hai máy có thể chia xác suất khác hẳn nhau mà bộ lọc không hay biết, đúng như phép gộp ở [KL1](lesson:kl-partitions).

:::far KPop đang dùng thước Fisher
Mẫu số $v(1-v)$ ở trên trông quen vì $\frac{1}{v(1-v)}$ là thông tin Fisher của một đồng xu, và $\Delta^2/[2v(1-v)]$ là số hạng bậc hai của KL ở [KL2](lesson:kl-trust-geometry). Ở đó ta hỏi: với ngân sách $\delta$, đồng xu được đi bao xa? Ở đây $\phi$ là ngân sách, và mỗi token được phép lệch chừng $\sqrt{2\phi\,v(1-v)}$. Còn IcePop đo bằng tỉ số, nên cho phép độ lệch tỉ lệ thẳng với $v$. Hai bộ lọc là hai cây thước đặt lên cùng một chênh lệch.
:::

## TM3.6 | Công thức là một chuyện, mã chạy là chuyện khác

[Ring-2.6 §3.2.3](https://arxiv.org/html/2606.15079v1#S3.SS2.SSS3) định nghĩa điều kiện giữ token bằng KL hai ngả. Điều kiện ấy chưa phải toàn bộ loss. Khi mở mã, hãy tìm thêm: token được giữ có nhân tỉ số không, đại lượng nào tách khỏi gradient, dấu so sánh là $\le$ hay $<$, xác suất có bị chặn dưới để khỏi chia cho $0$ không, và mẫu số đếm những token nào. Bản AReaL được dẫn trong bài dùng cả hai chiều KL và có chặn xác suất. Đó là lựa chọn của phiên bản mã đó, công thức KL gốc không hề có bước chặn.

Một đợt kiểm tra tốt kết thúc bằng một bảng nhỏ: đã đối chiếu những sự kiện và phiên bản nào, độ lệch nào đã giảm, nhóm token nào bị lọc, và chất lượng nhiệm vụ đo trên tập nào. Phép so không cập nhật tham số cho biết phép tính có khớp không. Nó không cho biết huấn luyện có hội tụ không. Và giảm được lệch cũng chưa chắc đã nhanh hơn: hãy tính cả thông lượng, chi phí chấm lại, chi phí ép đường đi của router, rồi hỏi mỗi đơn vị ngân sách mua được bao nhiêu tiến bộ.

[[26 code]]
.title TM3 · Cận của softmax, router đổi ý, và KL hai ngả
.prompt Đoạn mã có ba thí nghiệm nhỏ. Trước khi chạy, hãy tính $2\delta$ cho vector lệch $(0{,}01;\,-0{,}01;\,0{,}005)$, đoán cặp xác suất nào bị KPop bỏ, và đoán router chọn expert nào trước và sau khi điểm bị lệch.
.explain Hai cặp cùng tỉ số $2$ đều qua dải tỉ số, nhưng chỉ cặp hiếm qua được ngưỡng $\phi=0{,}01$. Log-xác suất lệch nhiều nhất khoảng $0{,}0176$, nằm dưới cận $0{,}02$. Router đổi từ expert đầu sang expert sau và đầu ra nhảy từ $10$ xuống $-10$. Thí nghiệm router chỉ nói về đầu ra của lớp đó, chưa phải mức lệch của logit cuối.
[[/]]

[[27 summary]]
.items
- Khớp số học, cùng phân phối, lặp lại được và không phụ thuộc batch là bốn tính chất khác nhau. Hãy nói rõ bạn đang kiểm tra tính chất nào.
- Dùng lại lựa chọn expert giúp bớt một nguồn lệch lớn. Trọng số trộn và logit cuối vẫn có thể khác.
- Bộ lọc KL hai ngả nhìn cả tỉ số lẫn mức xác suất, nhưng chỉ thấy hai ô. Nó không chặn được KL của cả từ điển.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Không logit cuối nào lệch quá $\delta$. Mỗi log-xác suất lệch nhiều nhất bao nhiêu?
A) $\delta^2$
*B) $2\delta$
C) $1/\delta$
D) Không giới hạn, nếu token đủ hiếm
E: Tử số đổi tối đa $\delta$, log của mẫu số đổi tối đa $\delta$. Độ hiếm của token không xuất hiện trong lập luận này.

Q: R3 dùng lại thứ gì từ lúc sinh câu?
A) Mọi giá trị trung gian của mạng
B) Toàn bộ trọng số của teacher
*C) Lựa chọn expert, còn trọng số trộn thì tính lại
D) Log-xác suất, để khỏi phải tính gradient
E: Ghi lại expert nào được chọn giữ cho đường đi giống nhau. Phép tính trong expert và trọng số trộn vẫn do máy huấn luyện làm, nên vẫn cần kiểm tra.

Q: KPop giữ một token khi nào?
*A) Khi cả hai chiều KL hai ngả đều không vượt $\phi$
B) Khi tổng hai chiều KL hai ngả không vượt $\phi$
C) Khi KL trên cả từ điển không vượt $\phi$
D) Khi $|\text{tỉ số}-1|$ không vượt $\phi$
E: Cả hai chiều đều phải qua ngưỡng, tức chiều lớn hơn không vượt $\phi$. Lấy tổng thì chặt hơn, và không phải là cách KPop định nghĩa.

Q: Cặp $u=0{,}002$, $v=0{,}001$ và cặp $u=0{,}8$, $v=0{,}4$ có cùng tỉ số $2$. Với $\phi=0{,}01$, KPop làm gì?
A) Giữ cả hai
B) Bỏ cả hai
C) Chỉ giữ cặp $0{,}8$ và $0{,}4$
*D) Chỉ giữ cặp $0{,}002$ và $0{,}001$
E: Chiều KL lớn hơn của hai cặp là khoảng $0{,}000387$ và $0{,}381909$ nat. Chỉ cặp đầu nằm dưới $0{,}01$.

Q: KL hai ngả của một token rất nhỏ. KL trên cả từ điển có chắc cũng nhỏ không?
A) Có, vì mọi token khác đã nằm trong ô thứ hai
*B) Không, xác suất trong ô "mọi token khác" có thể chia khác nhau
C) Có, nếu hai máy dùng chung từ điển
D) Có, vì hai đại lượng này luôn bằng nhau
E: KL sau khi gộp chỉ là cận dưới. Phần khác nhau bên trong ô thứ hai bị giấu đi, như đã thấy ở KL1.

Q: Tỉ lệ token bị lọc giảm. Có chắc hai máy đã khớp hơn không?
A) Có, vì bộ lọc đo trực tiếp độ lệch
B) Có, miễn là giữ nguyên $\alpha$ và $\beta$
*C) Không, loại token trong dữ liệu cũng có thể đã đổi
D) Có, nếu số token đủ lớn
E: Mô hình tự tin hơn sẽ sinh ra những token có xác suất khác, nên tỉ lệ lọc đổi theo. Muốn so, hãy chấm trên cùng một tập câu cố định.

[[/]]
