@lesson sd-speculation | SD7 | Speculative Sampling từ Probability Mass: Acceptance, Residual, Chunk & Cost
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.code.h3.p.formula.p.p.summary.reflist.quiz
@title
Speculative sampling: để mô hình nhỏ viết nháp mà không sai phân phối
@short
Speculative sampling: nháp rồi sửa
@lede
Một mô hình nhỏ viết nháp, mô hình lớn duyệt. Nghe như phải đánh đổi chất lượng lấy tốc độ. Vậy mà có một cách duyệt khiến đầu ra tuân đúng phân phối của mô hình lớn, không lệch chút nào.
@studio
- Một bạn chạy speculative sampling cùng seed với bản thường, thấy ra câu khác và kết luận thuật toán sai. Hãy giải thích "đúng phân phối" nghĩa là gì, và vì sao chuyện nhanh hay chậm lại là câu hỏi khác nữa.
- Tự chứng minh phần được nhận cộng phần bù ra đúng $Q$. Kiểm tra bằng ví dụ có $\alpha=0{,}6$, rồi tính lại ví dụ chậm hơn với tỉ số $0{,}875$.
- Đọc một bản cài đặt và lập danh sách kiểm tra: $P$ có đúng là phân phối đã sinh bản nháp không, $Q$ có cùng tiền tố và từ vựng không, phần bù tính ra sao, trạng thái nào được giữ hay quay lui, EOS và giới hạn độ dài xử lý thế nào, thời gian đo ở đâu.
@body

[[0 meaning]]
.why Speculative sampling là một trong những cách tăng tốc sinh văn bản được dùng nhiều nhất. Bài này giúp bạn tự chứng minh vì sao nó không làm lệch phân phối, rồi tự tính khi nào nó thật sự nhanh hơn.
.learn
- Chứng minh phần xác suất được nhận cộng với phần bù bằng đúng $Q$.
- Tính tỉ lệ chấp nhận từ hai phân phối, kể cả khi mô hình nháp cho xác suất 0 ở vài token.
- Theo dõi cả đoạn nháp: nhận tới đâu, sửa ở đâu, thưởng thêm token nào, và cache phải lùi về đâu.
- Tính số token kỳ vọng mỗi vòng, đặt cạnh chi phí để biết có lời không.
.pre SD2 về các cách gieo khác nhau mà cùng phân phối; SD3 và SD5 về phân phối sau khi nắn; MC2 về bốc rồi từ chối bớt; S2 về ý tưởng nháp và duyệt; KV1 và KV3 về cache khi quay lui; PB1 về xác suất.
.next SD8 về cách ghi chép khi lấy mẫu, rồi tới việc kiểm tra các bản cài đặt sinh rollout.
[[/]]

Mô hình lớn sinh từng token một, mỗi token tốn một lượt chạy. Nhưng nếu ai đó đưa sẵn cả một đoạn, nó có thể chấm mọi vị trí trong đoạn ấy chỉ bằng một lượt. Speculative sampling khai thác đúng chỗ này: cho một mô hình nhỏ viết nháp vài token, rồi để mô hình lớn duyệt cả cụm.

## SD7.1 | Ai là $P$, ai là $Q$?

Muốn duyệt cho đúng, ta phải so hai phân phối, nên trước hết hãy thống nhất ký hiệu. Các bài báo dùng ngược nhau. Trong bài này, $P$ là phân phối của mô hình nháp, $Q$ là phân phối đích ta muốn giữ, và cả hai đều xét tại cùng một tiền tố $h$. Khi đọc tài liệu khác, bạn có thể thấy $p$ chỉ đích còn $q$ chỉ nháp, nên hãy kiểm tra trước khi chép công thức.

Có một điều kiện rất dễ bị bỏ qua: $P$ phải là phân phối **đã thật sự sinh ra** token nháp, sau mọi phép nắn. Nếu bản nháp được bốc sau top-p thì $P$ là phân phối sau top-p. Tương tự, $Q$ là phân phối bạn muốn có ở đầu ra, có thể đã gồm temperature hoặc ràng buộc.

Một cách duyệt nghe hợp lý là "token nháp nằm trong top-k của mô hình lớn thì nhận". Cách ấy làm lệch phân phối: trong top-k, token nào mô hình nhỏ thích thì vẫn ra nhiều như mô hình nhỏ muốn. So khớp với token greedy của mô hình lớn thì đúng, nhưng chỉ khi đích của bạn là greedy. Với trường hợp lấy mẫu tổng quát, ta cần một luật dựa trên tỉ số xác suất.

[[4 anim]]
% scene=spec id=anim-sd-speculation-1
.lens Đổi vị trí token bị từ chối và đếm xem mỗi lượt của mô hình lớn thu về bao nhiêu token.
[[/]]

[[5 conceptlab]]
% model=speculation id=sd-speculation-lab-1
.lens Kéo cho hai phân phối lệch nhau. Tỉ lệ chấp nhận giảm, nhưng tổng hai phần có còn khớp với đích không?
[[/]]

## SD7.2 | Nhận một phần, bù phần còn thiếu

Hình dung hai biểu đồ cột $P$ và $Q$ chồng lên nhau. Ở token nào cột $P$ cao hơn $Q$, mô hình nháp đề xuất token ấy quá thường xuyên, nên ta phải từ chối bớt. Ở token nào $P$ thấp hơn $Q$, mô hình nháp đề xuất quá ít, nên ta nhận hết và tìm cách bù thêm. Luật nhận viết đúng ý ấy: bốc $X$ từ $P$, rồi nhận với xác suất

$$a(X)=\min\!\left(1,\frac{Q(X)}{P(X)}\right)$$

Phép chia luôn an toàn, vì token vừa được bốc từ $P$ thì chắc chắn có $P(X)>0$.

Token $i$ đi vào đầu ra qua đường "được nhận" khi nó được đề xuất rồi được duyệt, nên xác suất là $P_i\,a_i=P_i\min(1,Q_i/P_i)=\min(P_i,Q_i)$, tức phần chồng lên nhau của hai cột. Cộng mọi token lại, ta có tỉ lệ chấp nhận chung

$$\alpha=\sum_i\min(P_i,Q_i)=1-\mathrm{TV}(P,Q)$$

với $\mathrm{TV}$ là khoảng cách biến phân toàn phần bạn đã gặp ở [IT4](lesson:it-relative-entropy), bằng nửa tổng trị tuyệt đối của các chênh lệch. Hai phân phối càng giống nhau, $\alpha$ càng gần 1.

Khi bị từ chối, ta không bốc lại từ $Q$. Ta bốc từ **phần bù** (residual), chỉ gồm những chỗ $Q$ còn thiếu. Token $i$ thiếu $[Q_i-P_i]_+$, trong đó $[x]_+$ là $x$ nếu dương và 0 nếu âm. Tổng các phần thiếu bằng tổng $Q$ trừ đi phần chồng nhau, tức $1-\alpha$. Chia cho tổng ấy, ta được một phân phối: $R_i=[Q_i-P_i]_+/(1-\alpha)$.

Xác suất rơi vào nhánh từ chối cũng là $1-\alpha$, nên nó triệt tiêu với mẫu số, và nhánh này đóng góp đúng $[Q_i-P_i]_+$. Ghép hai nhánh lại:

[[9 formula]]
% công thức (giữ nguyên): P_i\min(1,Q_i/P_i)+(1-\alpha)R_i=\min(P_i,Q_i)+[Q_i-P_i]_+=Q_i
.cap Phần chồng nhau cộng với phần còn thiếu thì đầy đúng cột $Q_i$, dù $P_i$ cao hay thấp hơn.
[[/]]

:::slow Đếm 100 bản nháp với hai token
Mô hình nhỏ cho A và B ngang nhau, $P=(0{,}5;\,0{,}5)$. Mô hình lớn muốn $Q=(0{,}7;\,0{,}3)$. Trong 100 bản nháp có khoảng 50 A và 50 B. A bị đề xuất quá ít nên nhận cả 50. B bị đề xuất quá nhiều, mỗi lần chỉ nhận với xác suất $0{,}3/0{,}5=0{,}6$, nên còn 30, và 20 bản bị từ chối. Lúc này chỉ A đang thiếu, nên cả 20 bản ấy được sửa thành A. Kết quả là 70 A và 30 B, đúng ý mô hình lớn.
:::

Chứng minh không cần giả định mô hình nháp giỏi hay giống mô hình lớn. Nháp dở thì $\alpha$ nhỏ và chậm, nhưng kết quả vẫn đúng.

Còn hai trường hợp ở rìa. Nếu $\alpha=1$, hai phân phối trùng nhau và không bao giờ có từ chối, nên đừng cố chuẩn hóa một phần bù toàn số 0. Nếu có token mà $P$ cho xác suất 0 nhưng $Q$ thì không, mô hình nháp sẽ không bao giờ đề xuất nó, và nó chỉ có thể xuất hiện qua phần bù. Vì vậy khi tính phần bù, phải duyệt cả những token mà mô hình nháp bỏ qua.

:::far Bỏ bước bù thì ta được gì?
Đây là rejection sampling ở [MC2](lesson:mc-hard-targets) thêm bước bù. Giả sử bị từ chối thì ta chỉ bốc nháp lại, tới khi được nhận. Đầu ra khi ấy tỉ lệ với $\min(P_i,Q_i)$, chưa phải $Q$. [R22](lesson:rl-offpolicy) gặp đúng phân phối này: V-trace cắt tỉ số $\pi/\mu$ ở 1, và policy nó thật ra đánh giá tỉ lệ với $\min(\mu,\pi)$. Cùng một phép cắt tỉ số. V-trace chấp nhận lệch để bớt nhiễu, còn speculative sampling bù lại được vì nó biết trọn cả hai phân phối.
:::

## SD7.3 | Thử bằng ba token

Ta kiểm tra phép chứng minh bằng một bảng đủ nhỏ để cộng tay, rồi dùng chính bảng ấy để bắt lỗi cài đặt. Lấy $P=(0{,}6;\,0{,}3;\,0{,}1)$ và $Q=(0{,}2;\,0{,}3;\,0{,}5)$. Xác suất nhận từng token là $0{,}2/0{,}6=1/3$, rồi $1$ và $1$. Phần được nhận là $(0{,}2;\,0{,}3;\,0{,}1)$, cộng lại $\alpha=0{,}6$.

Phần bù chỉ còn ở token thứ ba, $0{,}5-0{,}1=0{,}4$. Vậy mỗi khi từ chối, ta luôn chọn token thứ ba. Kết quả cuối: $0{,}2$; $0{,}3$; và $0{,}1+0{,}4=0{,}5$. Đúng bằng $Q$.

Ví dụ này cũng cho thấy hai lỗi thường gặp trông như thế nào. Lỗi thứ nhất: khi từ chối, bốc lại thẳng từ $Q$. Token đầu nhận thêm $0{,}4\times0{,}2=0{,}08$, thành $0{,}28$ thay vì $0{,}2$. Lỗi thứ hai: bốc nháp sau top-p nhưng lại đưa $P$ của mô hình gốc vào tỉ số. Khi ấy bạn đang sửa lỗi cho một phân phối chưa từng sinh ra token nào. Cả hai lỗi đều không gây báo lỗi, nên hãy kiểm tra bằng một bảng nhỏ như thế này.

## SD7.4 | Từ một token sang cả đoạn nháp

Luật nhận và bù ở trên mới xét một token. Phần lời lớn đến từ việc duyệt cả cụm trong một lượt. Mô hình nháp viết liền $\gamma$ token, mỗi token dựa trên các token nháp trước đó. Mô hình lớn đọc cả đoạn trong một lượt và cho ra $Q$ ở mọi vị trí. Ta duyệt từ trái sang phải: nhận, nhận, nhận... tới token đầu tiên bị từ chối thì dừng, bốc một token sửa từ phần bù ở đúng vị trí đó, và vứt phần nháp phía sau. Phải vứt, vì chúng được viết dựa trên một token không còn trong câu.

Nếu cả đoạn được nhận, ta được thưởng thêm: mô hình lớn đã tính sẵn $Q$ cho vị trí ngay sau đoạn, nên có thể bốc thêm một token mà không tốn lượt chạy nào.

Phần khó nằm ở cache. Token sửa hoặc token thưởng vừa được bốc xong, chưa chạy qua mô hình lớn, nên **chưa có** K/V. Ngược lại, K/V của các token bị vứt thì phải xóa. [KV1](lesson:kv-lifecycle) và [KV3](lesson:kv-validity) giúp bạn theo dõi việc này.

Tại mỗi vị trí, lập luận ở SD7.2 vẫn đúng với tiền tố đã nhận, nên lặp lại từng bước thì cả câu cũng tuân đúng phân phối của mô hình lớn. "Đúng phân phối" không có nghĩa là cùng seed thì ra cùng câu, vì hai thuật toán tiêu số ngẫu nhiên theo cách khác nhau. Và lời hứa này đúng với phép tính chính xác. Trong máy, bạn vẫn phải lo sai số dấu phẩy động, từ vựng của hai mô hình có khớp nhau không, và trạng thái có được khôi phục đúng không.

## SD7.5 | Nhiều token mỗi vòng, mà vẫn chậm hơn

Đúng phân phối rồi, giờ tới tốc độ. Ta cần số token trung bình mỗi vòng thu được. Giả sử mỗi token nháp, khi tới lượt xét, được nhận với cùng xác suất $\alpha$, và bỏ qua EOS lẫn giới hạn độ dài. Vòng nào cũng có ít nhất một token, là token sửa hoặc token thưởng. Token nháp thứ $i$ chỉ góp mặt nếu cả $i$ token đầu đều được nhận, xác suất $\alpha^i$. Cộng lại:

$$1+\alpha+\dots+\alpha^\gamma=\frac{1-\alpha^{\gamma+1}}{1-\alpha}$$

khi $\alpha\ne1$, và bằng $\gamma+1$ khi $\alpha=1$. Ngoài đời xác suất nhận đổi theo từng chỗ trong câu, nên lấy một $\alpha$ trung bình rồi thay vào chỉ cho con số gần đúng.

Với $\alpha=0{,}5$ và $\gamma=2$, mỗi vòng được $1+0{,}5+0{,}25=1{,}75$ token. Dễ tưởng thế là nhanh hơn $1{,}75$ lần, nhưng ta chưa tính chi phí. Lấy một token sinh thường của mô hình lớn làm đơn vị. Hai bước nháp tốn tổng cộng $0{,}4$, lượt duyệt tốn $1{,}5$, việc quản lý tốn $0{,}1$. Một vòng tốn 2 đơn vị, nên tốc độ là $1{,}75/2=0{,}875$. **Chậm hơn** cách thường.

Con số hay bị quên là $1{,}5$. Lượt duyệt phải chạy nhiều vị trí cùng lúc, nên không phải lúc nào cũng rẻ bằng một lượt sinh một token.

## SD7.6 | Những chỗ công thức chưa nhìn thấy

Khi chạy thật, EOS có thể rơi vào giữa đoạn nháp, hoặc ngân sách token hết trước khi dùng xong cả đoạn. Số token đo được mỗi vòng vì thế thường thấp hơn công thức. Bộ đếm lặp, trạng thái parser và K/V phải cùng quay lui, như SD5 đã nhắc. Nếu cache dạng cửa sổ trượt đã ghi đè lên trạng thái cũ, cắt ngắn độ dài cũng không lấy lại được nó. Và khi nhiều yêu cầu chạy chung một batch, bộ nhớ và cách xếp lịch cũng ảnh hưởng tới độ trễ, không riêng gì tỉ lệ chấp nhận.

Vì vậy, khi ai đó nói phương pháp của họ "không mất mát gì", hãy hỏi hai câu tách biệt. Phân phối đích nào được giữ, và họ có đủ $P$ lẫn $Q$ để tính phần bù không? Rồi mới hỏi: nhanh hơn bao nhiêu, trên loại việc nào?

[[24 code]]
.title SD7 · Cộng xác suất để kiểm tra phép sửa
.prompt Với $P=(3/5;\,3/10;\,1/10)$ và $Q=(1/5;\,3/10;\,1/2)$, hãy viết ra phần được nhận, phần bù và tổng của chúng. Rồi đoán xem điều gì xảy ra với $P=(1;\,0)$ và $Q=(0;\,1)$, khi hai mô hình không đồng ý ở bất cứ đâu.
.explain Mã cộng xác suất bằng phân số thay vì bốc hàng nghìn mẫu, nên kết quả phải khớp $Q$ tuyệt đối. Phần cuối tính lại số token mỗi vòng và chi phí ở SD7.5; các chi phí ấy là số tự đặt, trên máy của bạn phải đo.
[[/]]

## SD7.7 | Nháp bao nhiêu token thì vừa?

SD7.5 dừng ở một cặp $\alpha$, $\gamma$ cho sẵn. Khi triển khai, $\gamma$ là thứ bạn được chọn, nên ta đi tìm độ dài nháp tốt nhất trong một mô hình đơn giản. Mỗi token nháp được nhận với xác suất $\alpha=0{,}8$, độc lập với nhau. Một lượt của mô hình nháp tốn $0{,}1$ lượt của mô hình chính, còn lượt duyệt tốn đúng 1. Tốc độ là số token trung bình chia cho chi phí:

[[27 formula]]
% công thức (giữ nguyên): S(\gamma)=\frac{(1-\alpha^{\gamma+1})/(1-\alpha)}{1+0{,}1\,\gamma}
.cap Tử số là số token thu được mỗi vòng, mẫu số là một lượt duyệt cộng $\gamma$ lượt nháp.
[[/]]

Thay số: $\gamma=2$ cho $2{,}03$; $\gamma=6$ cho $2{,}47$, mức cao nhất; $\gamma=12$ tụt về $2{,}15$. Nháp quá ngắn thì phí lượt duyệt. Nháp quá dài thì phần đuôi hiếm khi được dùng, vì chỉ một token bị từ chối là cả phần sau bỏ đi, trong khi tiền nháp đã trả rồi.

Nếu $\alpha$ chỉ còn $0{,}5$, mức tốt nhất lùi về $\gamma=2$, với tốc độ khoảng $1{,}46$; $\gamma=3$ kém một chút, khoảng $1{,}44$. Mà $\alpha$ lại thay đổi ngay trong một câu: đoạn mã lặp lại thì cao, đoạn suy luận mới thì thấp. Vì vậy nhiều hệ thống tự chỉnh $\gamma$ theo tỉ lệ chấp nhận đo được gần đây. Cũng nhớ rằng công thức này coi lượt duyệt luôn tốn 1. Khi GPU đã đầy tải, duyệt một đoạn dài có thể đắt hơn hẳn và phần lời teo lại.

[[30 summary]]
.items
- $P$ là phân phối đã thật sự sinh ra bản nháp, $Q$ là đích, xét tại cùng tiền tố. Đọc tài liệu khác thì đối chiếu lại ký hiệu.
- Nhận với xác suất $\min(1,Q/P)$ rồi bù bằng phần còn thiếu thì đầu ra tuân đúng $Q$, dù cùng seed vẫn có thể ra câu khác.
- Nhiều token mỗi vòng chưa phải là nhanh hơn. Phải chia cho chi phí, và nhớ cả EOS, giới hạn độ dài lẫn việc quay lui trạng thái.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: $P=(0{,}6;\,0{,}3;\,0{,}1)$, $Q=(0{,}2;\,0{,}3;\,0{,}5)$. Tỉ lệ chấp nhận $\alpha$ bằng bao nhiêu?
A) $0{,}4$
B) $0{,}8$
*C) $0{,}6$
D) $1$
E: Cộng phần chồng nhau của từng token: $0{,}2+0{,}3+0{,}1=0{,}6$. Số $0{,}4$ là xác suất bị từ chối.

Q: Vẫn ví dụ ấy, khi token nháp bị từ chối thì phân phối phần bù là gì?
A) Chính $Q$
B) Chính $P$
C) Phân phối đều
*D) $(0;\,0;\,1)$
E: Chỉ token thứ ba có $Q$ lớn hơn $P$, thiếu $0{,}4$. Chia cho $1-\alpha=0{,}4$ được 1.

Q: $\alpha=0{,}5$ và $\gamma=2$, chưa tính EOS hay giới hạn độ dài. Trung bình mỗi vòng được bao nhiêu token?
*A) $1{,}75$
B) $2$
C) $1{,}5$
D) $3$
E: Luôn có một token sửa hoặc thưởng, cộng token nháp đầu với xác suất $0{,}5$ và token nháp thứ hai với xác suất $0{,}25$.

Q: Một vòng tốn bằng 2 lần sinh một token thường và cho trung bình $1{,}75$ token. So với cách thường thì tốc độ là bao nhiêu?
A) Gấp $2$ lần
*B) Bằng $0{,}875$ lần, tức chậm hơn
C) Gấp $1{,}75$ lần
D) Luôn nhanh hơn vì mỗi vòng ra hơn một token
E: Lấy token chia chi phí: $1{,}75/2=0{,}875$. Con số $1{,}75$ chưa trừ tiền nháp và tiền duyệt.

Q: $\alpha=0{,}8$ và mỗi lượt nháp tốn $0{,}1$. Tăng $\gamma$ từ 6 lên 12 thì sao?
A) Nhanh gấp đôi
B) Không đổi
*C) Chậm đi, vì phần đuôi hiếm khi được nhận
D) Đầu ra bị sai phân phối
E: Tốc độ giảm từ $2{,}47$ xuống $2{,}15$. Độ dài nháp chỉ ảnh hưởng chi phí, không ảnh hưởng phân phối đầu ra.

[[/]]
