@lesson icepop | 5 | Khoảng cách Train–Inference & IcePop
@sig frameworkmap.meaning.p.analogy.h3.p.formula.note.key.code.viz.mathdeep.anim.conceptlab.h3.ul.h3.p.code.h3.p.mathdeep.h3.p.h3.cards2.p.h3.ul.h3.p.summary.reflist.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.quiz
@title
Khi máy sinh câu và máy huấn luyện chấm lệch nhau: IcePop
@short
Lệch train–inference và IcePop
@lede
Cùng một bộ trọng số, cùng một câu, cùng một token. Máy sinh câu nói xác suất là 1%, máy huấn luyện nói 0,1%. Ta nên tin ai, và nên làm gì với token đó?
@studio
- Kể lại cho một bạn chưa học bài này: vì sao hai máy chạy cùng một mô hình lại có thể cho hai xác suất khác nhau, và vì sao chuyện đó ảnh hưởng tới việc học.
- Bắt đầu từ importance sampling với phân phối sinh $b$ và phân phối đích $o$. Suy ra trọng số $k=o/b$, rồi nói rõ việc bỏ những token ngoài dải $[\alpha,\beta]$ làm kỳ vọng đổi thành gì.
- Hệ thống của bạn dùng nhiều teacher như MOPD, và dữ liệu có thể do trọng số cũ sinh ra. Hãy đề xuất một chỉ số theo dõi độ lệch, và nói nó phân biệt được những nguyên nhân nào.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Trong RL cho LLM, một hệ thống sinh câu trả lời và một hệ thống khác tính gradient. Nếu hai bên không đồng ý về xác suất của cùng một token, công thức cập nhật đang dùng sai một con số mà không ai báo lỗi. IcePop là một cách xử lý: hiệu chỉnh những token lệch ít, bỏ những token lệch quá nhiều. Bài này nói rõ nó sửa được gì và ta trả giá gì.
.learn
- Phân biệt bốn phân phối hay bị gọi chung là "policy": phân phối đã sinh dữ liệu, mốc cũ, mô hình đang học, teacher.
- Viết đúng trọng số của Ring-1T là $w=kM$, và biết nó khác gì so với chỉ nhân mặt nạ $M$.
- Tính các ví dụ nhỏ cho thấy lệch từng token cộng dồn ra sao, và việc lọc làm lệch trung bình thế nào.
- Lập một phép kiểm tra hai máy mà không cập nhật tham số, rồi xếp TIS, R3, GSPO, KPop vào đúng tầng của chúng.
.pre Bài 2 về tỉ số mới trên cũ; F1 và PB2 về importance sampling; SD8 về log-xác suất lúc sinh; S3 về sai số làm tròn; B5 về router của MoE.
.next TM1 gọi tên từng policy, TM2 tính cái giá của việc lọc, TM3 tìm nguyên nhân; U2 và U3 so các cách sửa khác; bài 6 về nhiều teacher.
[[/]]

Ở bài 2, công thức cập nhật chia xác suất mới cho xác suất cũ, và ta coi "xác suất cũ" là một con số có sẵn. Hôm nay ta hỏi con số ấy do ai tính. Máy sinh câu được tối ưu để chạy nhanh, máy huấn luyện được tối ưu để tính gradient, nên cùng một checkpoint chúng vẫn **có thể** trả về hai xác suất khác nhau. Muốn đổ lỗi cho số học thì trước hết phải chắc mọi thứ khác đã khớp: mã token, vị trí, mặt nạ, cách chấm và phiên bản trọng số. Temperature khác nhau hay checkpoint cũ hơn cũng gây lệch, nhưng phải chữa cách khác.

:::analogy Hai chiếc cân
Bạn cân cùng một túi gạo trên hai chiếc cân và thấy lệch nhau. Nếu lệch chút ít, bạn có thể tính ra hệ số quy đổi. Nếu một túi lệch tới mười lần, bạn nghi có trục trặc và gạt túi đó ra. IcePop làm đúng hai việc ấy với từng token. Nhưng gạt túi gạo ra không cho bạn biết chiếc cân nào đúng, và nếu những túi bị gạt toàn là loại gạo quý thì sổ sách của bạn đã lệch.
:::

## 5.1 | IcePop: lệch ít thì hiệu chỉnh, lệch nhiều thì bỏ

Với mỗi token đã sinh, đặt $k$ là xác suất theo mốc cũ của máy huấn luyện chia cho xác suất mà máy sinh câu đã thật sự dùng. Hai máy đồng ý thì $k=1$. Nhân mỗi token với $k$ chính là importance sampling ở F1: mẫu do phân phối này sinh, nhưng ta muốn trung bình theo phân phối kia. Token bị rút quá nhiều thì đếm nhẹ đi, rút quá ít thì đếm nặng lên.

IcePop thêm một bước. Ta chọn trước một dải $[\alpha,\beta]$ quanh $1$ và gọi $M$ là mặt nạ: $M=1$ nếu $k$ nằm trong dải, $M=0$ nếu nằm ngoài. Trọng số đầy đủ của Ring-1T là $w=kM$, và nhiều người viết thiếu ở đây. Token trong dải vẫn được **nhân với $k$**, token ngoài dải nhận $0$. Nếu mã của bạn chỉ nhân $M$ mà không có $k$ ở chỗ nào khác trong loss, bạn đang chạy một biến thể khác.

[[6 formula]]
% công thức (giữ nguyên): -\mathbb E_{y\sim b}\!\left[\frac1G\sum_i\frac1{T_i}\sum_t w_{i,t}\min\!\left(r_{i,t}\widehat A_{i,t},\operatorname{clip}(r_{i,t},1-\varepsilon,1+\varepsilon)\widehat A_{i,t}\right)\right],\quad k=\frac{o}{b},\quad r=\frac{p_\theta}{o},\quad w=k\mathbf1[\alpha\le k\le\beta].
.cap Vẫn là loss của PPO, thêm trọng số $w$ trước mỗi token. $b$ là phân phối đã sinh câu, $o$ là mốc cũ của máy huấn luyện, $p_\theta$ là mô hình đang học. Trong một lần cập nhật, $k$, mặt nạ và advantage đứng yên, chỉ $r$ thay đổi. Phần KL tới mô hình tham chiếu trong Eq.1 của Ring-1T nằm ngoài ngoặc này.
[[/]]

:::slow Vì sao có tới hai tỉ số?
Theo một token: lúc sinh xác suất là $0{,}20$, máy huấn luyện chấm lại được $0{,}30$, học vài bước thành $0{,}36$. $k=0{,}30/0{,}20=1{,}5$ là hai máy bất đồng. $r=0{,}36/0{,}30=1{,}2$ là mô hình đã học. IcePop canh đoạn đầu, clip của PPO canh đoạn sau.
:::

:::note Mỗi mẹo ổn định chữa một chỗ
Tính KL trên cả từ điển giúp khỏi phải lấy mẫu token tại một tiền tố, nhưng không làm hai máy khớp nhau, cũng không đổi việc các tiền tố do ai sinh ra. Cắt ngưỡng reward lấy từ teacher thì chỉnh tín hiệu dạy. IcePop so mốc cũ với phân phối đã sinh câu. Khi đọc báo cáo, hãy tìm xem mỗi mẹo nằm ở đâu trong loss.
:::

:::key IcePop và phần clip của Kimi: hai mẹo dễ lẫn
**IcePop** lọc theo chênh lệch giữa *máy huấn luyện và máy sinh câu*. **Kimi** (bài 10) cắt ngưỡng reward của OPD theo chênh lệch giữa *teacher và student*. Một bên lo về phép đo, một bên lo về lời dạy.
:::

[[9 code]]
.title Mặt nạ và trọng số đầy đủ của IcePop, tính trong miền log
.prompt Có năm token, mỗi token kèm xác suất theo mốc cũ và xác suất lúc sinh. Trước khi chạy, hãy khoanh những token sẽ bị loại với dải $[0{,}5;\,2]$, rồi viết trọng số $w=kM$ của các token còn lại. Năm token này có thể đến từ năm tiền tố khác nhau, nên đừng mong xác suất của chúng cộng lại bằng $1$.
.explain Token thứ hai có tỉ số $2{,}5$, token thứ tư có tỉ số $0{,}1$, nên cả hai nhận trọng số $0$. Ba token còn lại nhận đúng tỉ số của mình: $0{,}968$, $1{,}034$ và $0{,}952$, không phải $1$. Mã báo lỗi khi gặp xác suất bằng $0$. Đó là chủ ý: xác suất $0$ cần được tìm nguyên nhân, cộng thêm $\epsilon$ chỉ giấu nó đi.
[[/]]

[[10 viz]]
% id=icepop
[[/]]

[[11 mathdeep]]
% công thức (giữ nguyên): -\mathbb E_{y\sim b}\!\left[\frac1G\sum_i\frac1{T_i}\sum_t w_{i,t}\min\!\left(r_{i,t}\widehat A_{i,t},\operatorname{clip}(r_{i,t},1-\varepsilon,1+\varepsilon)\widehat A_{i,t}\right)\right],\quad k=\frac{o}{b},\quad r=\frac{p_\theta}{o},\quad w=k\mathbf1[\alpha\le k\le\beta].
.name Loss của PPO có thêm trọng số hiệu chỉnh
.read
- k=o/b :: Mốc cũ chia cho phân phối đã sinh câu. Nó đo độ lệch có sẵn trước khi học, và có thể gộp cả lệch số học, lệch cách lấy mẫu lẫn lệch phiên bản.
- r=p_\theta/o :: Mô hình đang học chia cho mốc cũ. Đây là tỉ số mà PPO cắt ngưỡng, vì nó đo mô hình đã đi bao xa trong lần cập nhật này.
- w=k\mathbf1[\alpha\le k\le\beta] :: Trọng số đầy đủ: hiệu chỉnh bằng $k$ khi còn trong dải, bằng $0$ khi ra ngoài. Bài báo Ring-1T dùng ký hiệu $M(k)$ cho chính đại lượng này.
.whole Loss lấy trung bình theo token trong từng câu rồi theo câu, mỗi token có trọng số riêng. Nó hiệu chỉnh từng token tại tiền tố đã sinh ra. Nó chưa hiệu chỉnh xác suất của cả câu.
.intuition Nhân $k$ trả lại tiếng nói đúng mức cho token mà máy sinh câu rút quá nhiều hoặc quá ít. Bỏ token ngoài dải tránh được vài trọng số khổng lồ, đổi lại trung bình bị lệch. Cũng đừng gộp $k$ với $r$ rồi mới cắt ngưỡng: kết quả sẽ là một loss khác.
.origin Ring-1T §2.3.2, Eq.1–3: $M(k)=k$ trong dải và $0$ ngoài dải, KL tới mô hình tham chiếu nằm ngoài phần hiệu chỉnh. Áp dụng cho OPD hay công thức huấn luyện khác thì phải ghi lại mặt nạ của từng phần loss.
[[/]]

[[12 anim]]
% scene=ratioband id=anim-icepop-1
.lens Thu hẹp dải rồi nhìn trung bình của các token còn lại. Bỏ thêm vài token thì nó dịch đi bao nhiêu?
[[/]]

[[13 conceptlab]]
% model=importance id=icepop-lab-1
.lens Kéo hai phân phối ra xa nhau. Trung bình vẫn được sửa đúng, nhưng có bao nhiêu mẫu thật sự còn tiếng nói?
[[/]]

## 5.2 | Độ lệch chui vào từ đâu?

Hai máy cùng nạp một file trọng số mà vẫn cho kết quả khác. Có bốn cửa để độ lệch đi vào:

- **Phép tính và batch.** Cộng số thực trên máy tính phụ thuộc thứ tự cộng. Nhân ma trận, attention và phép cộng gộp chạy theo đường khác nhau thì chữ số cuối khác nhau, kể cả khi chỉ đổi những câu nằm chung batch.
- **Độ chính xác và cách chia máy.** Kiểu số, lượng tử hóa, cách tích lũy và cách cộng song song đều có thể khác. Hãy so ở cùng một checkpoint.
- **Router của MoE.** Khi hai expert gần bằng điểm, một sai khác nhỏ xíu cũng đủ để chọn sang expert khác. Ép dùng lại lựa chọn cũ vẫn chưa bảo đảm mọi phép tính bên trong trùng nhau.
- **Phiên bản và cách lấy mẫu.** Checkpoint cũ hơn, hoặc temperature và top-k khác, tạo ra một phân phối khác thật sự. Đây không phải lỗi làm tròn.

Nhiều người muốn có một ngưỡng kiểu "lệch dưới $5\%$ là an toàn". Không có con số chung như vậy. Cùng một mức lệch, có thiết lập vẫn ổn, có thiết lập thì hỏng.

## 5.3 | Lệch 2% mỗi token, sau 100 token thì sao?

Lệch chút xíu ở mỗi token nghe vô hại. Nhưng xác suất của cả câu là tích các xác suất từng token, nên tỉ số của cả câu cũng là tích các tỉ số. Nếu các sai lệch cùng chiều, $1{,}02$ nhân với chính nó $100$ lần cho khoảng $7{,}2$. Trong miền log, đó là một tổng cứ dài thêm theo câu.

Người ta hay nghĩ token càng hiếm thì tỉ số càng dễ rất lớn. S3 đã cho thấy không hẳn: nếu mọi logit cuối chỉ lệch tối đa $\delta$ thì mỗi log-xác suất lệch tối đa $2\delta$, dù token hiếm tới đâu. Muốn lệch nhiều hơn, chính các logit cuối phải lệch nhiều hơn. Router đổi expert là một cách để điều đó xảy ra, và TM3 đi qua từng tầng.

[[18 code]]
.title Tích các tỉ số của hai đồng xu đã chuẩn hóa
.prompt Mỗi bước, máy sinh câu tung đồng xu $b=(0{,}5;\,0{,}5)$, còn mốc cũ là $o=(0{,}51;\,0{,}49)$. Các bước độc lập với nhau. Hãy đoán ba thứ trước khi chạy: trung bình của $k$ theo $b$, dấu của trung bình $\log k$, và log-tỉ số của câu $100$ token toàn chọn A.
.explain Trung bình của $k$ đúng bằng $1$, còn trung bình của $\log k$ là khoảng $-0{,}0002$ mỗi bước, tức đúng bằng $-\mathrm{KL}(b\Vert o)$. Câu $100$ token toàn A có log-tỉ số khoảng $1{,}98$, còn câu cân bằng chỉ $-0{,}02$. Phương sai của tổng tăng tỉ lệ với số bước vì các lần tung độc lập. Token trong câu thật phụ thuộc lẫn nhau, nên đừng mang nguyên quy luật này sang.
[[/]]

## 5.4 | IcePop ra đời ở đâu và viết thế nào

Nhóm Ling của Ant giới thiệu IcePop trong một bài blog ngày 19/9/2025, sau đó trong báo cáo Ring-1T. Ý tưởng gồm hai phần đi cùng nhau: một dải chấp nhận chặn cả hai phía, và phép nhân tỉ số cho token được giữ. Khi đọc bài báo hoặc mã nguồn, tách hai phần ấy ra thì dễ theo dõi hơn nhiều. Các ngưỡng $\alpha$, $\beta$ trong báo cáo là lựa chọn của lần chạy đó, không phải hằng số dùng cho mọi nơi.

[[21 mathdeep]]
% công thức (giữ nguyên): k_t=\dfrac{\pi_{\text{train}}(y_t\mid x,y_{\lt t})}{\pi_{\text{infer}}(y_t\mid x,y_{\lt t})},\qquad w_t=k_t\cdot\mathbf{1}\big[\alpha\le k_t\le\beta\big]
.name Trọng số của từng token trong IcePop
.read
- k_t :: Xác suất của máy huấn luyện chia cho xác suất lúc sinh, tại cùng token và cùng tiền tố. Muốn nó chỉ đo lệch số học, hai bên phải dùng cùng checkpoint và cùng cách chấm.
- \mathbf{1}[\alpha\le k_t\le\beta] :: Công tắc bật hoặc tắt token. Token bị tắt không đóng góp trực tiếp vào phần loss này, nhưng xác suất của nó vẫn có thể đổi vì mọi token dùng chung tham số.
- k_t\cdot :: Token còn bật được nhân với tỉ số của nó, đúng tinh thần importance sampling: rút quá nhiều thì giảm tiếng nói, rút quá ít thì tăng.
.whole Trọng số bằng $k_t$ trong dải và bằng $0$ ngoài dải. Việc hiệu chỉnh diễn ra ở từng token. Tiền tố nào hay xuất hiện, và các phần loss phụ dùng mặt nạ gì, là chuyện phải nói riêng.
.intuition Bỏ token lệch nặng giúp vài trọng số lớn khỏi lấn át cả batch, nhưng gradient trung bình cũng đổi theo. Bỏ ít token chưa chắc đã mất ít: mục 5.14 và TM2 có ví dụ bằng số.
.origin Ring-1T Eq.2 viết $M(k)=k$ trong dải và $0$ ngoài dải. Nếu gặp một nơi chỉ ghi mặt nạ, hãy xem tỉ số $k$ có nằm ở chỗ khác trong loss không. Hai cách viết trông giống nhau vẫn có thể cho hai gradient khác nhau.
[[/]]

## 5.5 | Làm thử với năm token

Năm token dưới đây chính là dữ liệu trong đoạn mã ở trên. Với dải $[0{,}5;\,2]$, ta đi từng token, chia xác suất theo mốc cũ cho xác suất lúc sinh:

- $0{,}30/0{,}31\approx0{,}968$: giữ, trọng số $0{,}968$.
- $0{,}05/0{,}02=2{,}5$: vượt $2$, bỏ.
- $0{,}60/0{,}58\approx1{,}034$: giữ, trọng số $1{,}034$.
- $0{,}001/0{,}01=0{,}1$: dưới $0{,}5$, bỏ.
- $0{,}20/0{,}21\approx0{,}952$: giữ, trọng số $0{,}952$.

Cả hai token bị bỏ đều có xác suất nhỏ. Đó là do ta chọn số như vậy cho dễ nhìn, chưa đủ để kết luận rằng mọi token hiếm đều lệch nhiều.

## 5.6 | Các cách khác, và chỗ chúng ra tay

IcePop không phải lời giải duy nhất. Bốn nhóm phương pháp dưới đây can thiệp ở những chỗ khác nhau:

[[25 cards2]]
.cards
- TIS: cắt trần :: Dùng trọng số $\min(k,C)$. Token có tỉ số quá lớn bị ghìm ở mức $C$ nhưng vẫn được học, token có tỉ số nhỏ giữ nguyên. Trung bình thường bị lệch, và phần xác suất mà máy sinh câu không bao giờ rút vẫn thiếu.
- IcePop / MIS: loại bỏ :: Token, hoặc cả câu, nằm ngoài dải thì không đóng góp trực tiếp vào loss. Khi so các kết quả báo cáo, hãy xem ngưỡng, trọng số và mẫu số của từng thiết lập.
- Ép lại đường đi của router (R2, R3) :: Dùng lại lựa chọn expert đã ghi, nên bớt được một nguồn lệch ngay từ gốc. Trọng số trộn, phép tính trong expert và cache vẫn có thể khác; TM3 tách từng phần.
- GSPO và kernel không phụ thuộc batch :: GSPO dùng trung bình nhân của tỉ số trên cả câu, khác với tích chính xác. Kernel không phụ thuộc batch chữa một nguyên nhân số học cụ thể, chưa bảo đảm hai máy khớp hoàn toàn.
[[/]]

Các cách này **dùng chung được**. Bạn có thể ép lại đường đi của router để giảm lệch từ gốc, rồi để IcePop chặn những token còn lệch nặng.

## 5.7 | Trong lúc huấn luyện, nhìn vào đâu?

Bộ lọc chạy âm thầm, nên bạn phải chủ động nhìn vào nó:

- **Bộ lọc giữ lại gì:** số token trước và sau khi lọc, tỉ lệ giữ, tổng trọng số còn lại, chia theo lĩnh vực, vị trí trong câu và mức xác suất.
- **Hai máy lệch bao nhiêu:** hiệu log-xác suất có dấu và không dấu, các phân vị, những token lệch nhất; tính KL trên cả từ điển nếu có đủ logit. Luôn so ở cùng tiền tố, cùng phiên bản.
- **Lần cập nhật ra sao:** độ lớn gradient, bao nhiêu token rơi vào nhánh clip, tham số thật sự dịch bao xa, các loss phụ dùng mặt nạ nào. Hai đường cong cùng lên chưa cho biết cái nào gây ra cái nào.
- **Ngưỡng có hợp lý không:** chọn $\alpha$, $\beta$ trên tập dev, rồi kiểm tra chất lượng trên dữ liệu **chưa lọc** để dành riêng. Ghi cả tốc độ và chi phí chấm lại.

Tỉ lệ giữ là con số dễ đọc sai nhất: nó đổi khi hai máy khớp hơn, và cũng đổi khi loại token trong dữ liệu khác đi.

## 5.8 | KPop: vì sao một dải tỉ số cố định chưa vừa ý

Tỉ số $2$ ở một token xác suất $0{,}001$ và tỉ số $2$ ở một token xác suất $0{,}4$ có đáng lo như nhau không? IcePop xử lý hai trường hợp này y hệt. Trong blog KPop (26/5/2026), nhóm Ring báo cáo rằng dải tỉ số cố định lọc token xác suất cao và thấp chưa hợp với mức nhiễu họ quan sát.

**KPop** nhìn mỗi token như một đồng xu: hoặc ra token này, hoặc ra phần còn lại của từ điển. Token được giữ khi KL hai ngả giữa xác suất của máy huấn luyện và máy sinh câu, **tính theo cả hai chiều**, không vượt ngưỡng $\phi$. Trong các thí nghiệm mixed reasoning và viết mã dài của mình, nhóm báo cáo huấn luyện ổn định mà không cần ép lại đường đi của router. Mô hình và hệ thống khác thì phải thử lại. Công thức mặt nạ nằm ở báo cáo Ring-2.6 §3.2.3, còn AReaL có sẵn lựa chọn `metric=binary_kl`.

[[31 summary]]
.items
- Khi hai xác suất khác nhau, hãy tìm nguyên nhân trước: số học, cách lấy mẫu, hay checkpoint cũ.
- Trọng số đầy đủ của Ring-1T là $w=k\,\mathbf1[\alpha\le k\le\beta]$ với $k$ là mốc cũ chia cho phân phối đã sinh câu. Chỉ nhân mặt nạ là một biến thể khác.
- Với phân phối đã chuẩn hóa và $b$ phủ hết $o$, trung bình của $k$ theo $b$ bằng $1$, còn trung bình của $\log k$ bằng $-\mathrm{KL}(b\Vert o)$, không dương.
- Lọc token làm trung bình lệch đi và đổi luôn mẫu số. Token bị lọc vẫn có thể thay đổi xác suất qua tham số dùng chung.
- TIS, R3, GSPO và KPop can thiệp ở những tầng khác nhau. Hãy kiểm tra riêng ba thứ: hai máy có khớp không, dữ liệu nào bị lọc, và chất lượng có tăng không.
[[/]]

[[32 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## 5.9 | Lưu gì để sau này còn điều tra được?

Muốn tính được $k$ sau này, bạn phải ghi đủ dữ liệu từ lúc sinh câu, và đây là chỗ dễ sai đầu tiên khi tự cài đặt. Với mỗi câu trả lời, hãy lưu phiên bản mô hình, phiên bản tokenizer, cấu hình lấy mẫu, phiên bản trọng số lúc sinh, mã token, mặt nạ và log-xác suất lúc sinh. Sau đó máy huấn luyện chấm lại **đúng những mã token ấy**. Đừng đổi ra chữ rồi tách token lại: chuỗi có thể khác đi, và tỉ số không còn đo độ lệch giữa hai máy nữa.

Nếu phát hiện phiên bản trọng số không khớp, đó là manh mối để điều tra, chưa phải thứ để tính ra trọng số hiệu chỉnh. Muốn hiệu chỉnh, bạn cần xác suất mà bộ lấy mẫu đã thật sự dùng, sau temperature và sau khi cắt top-k. Khi đọc mã của người khác, hãy ghi riêng hai cột: dòng nào giữ dữ liệu cho khớp, dòng nào hiệu chỉnh và vì thế đánh đổi giữa lệch với nhiễu. Và một ví dụ năm token tự gõ tay thì chưa cho biết hệ thống của bạn đã khớp hay chưa.

## 5.10 | Token nào cũng trong dải, cả câu vẫn lệch

Giả sử ở cả $100$ vị trí, tỉ số giữa hai máy đều bằng $1{,}01$. Nhìn từng token thì chẳng ai buồn lọc. Nhân lại, $1{,}01^{100}\approx2{,}705$: xác suất cả câu đã lệch gần ba lần. Dải cho phép ở từng token không hề giới hạn tỉ số của cả câu. Ngược lại, có câu nhiều token lệch mạnh nhưng trái dấu nhau, và tích của chúng lại gần $1$. Khi báo độ lệch, bạn nhớ nói đang tính theo token hay theo câu.

Một điểm nữa về mặt nạ. IcePop quyết định giữ hay bỏ mà không nhìn tới teacher; điểm của teacher so với student là tín hiệu dạy, nằm ở chỗ khác. Khi một token bị bỏ, hãy ghi rõ nó còn được đếm trong mẫu số của phần actor và phần KL hay không. Mặt nạ là một cách đánh trọng số mới, nên hãy xem ảnh hưởng của nó theo từng lĩnh vực, nhất là ở những token quyết định đáp án. [OD3](lesson:od-query-design) có một cách chọn ngẫu nhiên giữ được trung bình đúng, nhờ chia cho xác suất được chọn. Mặt nạ của IcePop tất định theo độ lệch, nên không hưởng được tính chất ấy.

## 5.11 | Đặt từng tỉ số vào đúng chỗ

Ta có ba phân phối: $b$ đã sinh token, $o$ là mốc cũ của máy huấn luyện, $p_\theta$ là mô hình đang học. Từ đó có hai tỉ số. $k=o/b$ đo độ lệch **trước khi** học. $r=p_\theta/o$ đo mô hình đã đi bao xa **trong khi** học. Với $M=\mathbf1[\alpha\le k\le\beta]$ và $w=kM$, mục tiêu cần tăng là $\mathbb E_b[w\min(rA,\operatorname{clip}(r)A)]$, thêm dấu trừ nếu bạn đang giảm loss.

Lỗi dễ mắc là lấy $p_\theta/b$ làm $k$. Khi đó, mô hình học càng nhiều thì càng nhiều token bị coi là "lệch máy" và bị bỏ, và hai chuyện hoàn toàn khác nhau trộn vào một con số. Trong một lần cập nhật, $k$, mặt nạ và advantage phải đứng yên, chỉ $r$ đổi theo tham số.

Còn một cái bẫy về ký hiệu. $M(k)$ trong Ring-1T §2.3.2 đã bao gồm tỉ số: bằng $k$ trong dải và $0$ ngoài dải. Khóa học này dùng $M$ cho công tắc bật tắt và $w$ cho trọng số đầy đủ. Hai bản mã bỏ cùng một tập token vẫn có thể cho hai gradient khác nhau, nếu một bản quên nhân $k$. [TM1](lesson:tm-policy-laws) có bảng đối chiếu các tỉ số cùng một ví dụ hai bước.

## 5.12 | Ba căn bệnh, một triệu chứng

Bạn thấy tỉ số $o/b$ lớn bất thường. Có thể hai máy tính khác nhau trên cùng trọng số, có thể câu được sinh bằng checkpoint cũ hơn mốc, cũng có thể bộ lấy mẫu đã dùng temperature hay cắt top-k. Nếu cả ba cùng xảy ra mà bạn chỉ báo "hai máy lệch nhau", sẽ không ai biết phải sửa gì. Để tách chúng, hãy cho máy huấn luyện chấm lại bằng đúng checkpoint đã sinh câu và cùng cách chấm thô, đồng thời lưu xác suất thật sau khi lấy mẫu. Mã token, vị trí, mặt nạ và dữ liệu cache đầu vào cũng phải khớp.

Có hai thứ mà nhân tỉ số không chữa được. Thứ nhất, nếu top-k hay một mặt nạ ngữ pháp đã cắt bỏ hẳn một số token, máy sinh câu không bao giờ rút chúng, và không trọng số nào tạo ra dữ liệu chưa từng có. Thứ hai, nhân tỉ số của token hiện tại không đổi được việc các tiền tố do $b$ sinh ra. IcePop vì vậy là một phép hiệu chỉnh cục bộ có ích, còn cách nói "huấn luyện giờ đã hoàn toàn on-policy" là quá lời. [SD8](lesson:sd-protocol) và [R14](lesson:rl-evaluation) giữ rõ hai mức token và câu.

## 5.13 | Trung bình bằng 1, vậy mà đa số lại nhỏ hơn 1

Lấy một tiền tố cố định và hai phân phối dương đã chuẩn hóa $o$, $b$. Theo $b$, trung bình của $k$ là $\sum b\cdot\frac ob=\sum o=1$. Đây chính là phép tính đã cho $k_3$ kỳ vọng đúng ở KL3. Còn trung bình của $\log k$ bằng $-\mathrm{KL}(b\Vert o)\le0$, vì đổi dấu nó thì ra đúng định nghĩa KL. Vì thế, mô phỏng $\log k$ bằng nhiễu Gauss có trung bình $0$ là không khớp với bất kỳ cặp phân phối khác nhau nào. Bạn có thể dùng nhiễu ấy để minh họa phép cộng dồn, nhưng đừng gọi nó là tỉ số của hai policy. Trong bài này ta dùng hai đồng xu $b=(0{,}5;\,0{,}5)$, $o=(0{,}51;\,0{,}49)$, nên hai tỉ số $1{,}02$ và $0{,}98$ đều có nguồn gốc rõ ràng.

Mỗi bước, $\log k$ có trung bình $\frac12\ln1{,}02+\frac12\ln0{,}98=\frac12\ln(1-0{,}02^2)$. Sau $T$ bước độc lập, tổng log-tỉ số có trung bình $\frac T2\ln(1-0{,}02^2)$, giảm dần theo $T$. Trong khi đó, trung bình của tích vẫn đúng bằng $1$. Hai điều này cùng đúng vì phần lớn các câu có tích nhỏ hơn $1$, còn một ít câu có tích rất lớn kéo trung bình trở lại.

:::far Vẫn là chuyện "đúng về trung bình"
Ở [KL3](lesson:kl-estimation-audit), hơn $90\%$ số lần đo KL ra một số âm, và vài lần rất cao giữ cho trung bình đúng. Ở đây, đa số câu có trọng số nhỏ hơn $1$, và vài câu nặng ký giữ cho trung bình bằng $1$. Trọng số theo cả câu vì vậy đúng trên lý thuyết mà dễ hỏng trong thực tế: batch của bạn có thể không gặp câu nặng ký nào. [MC2](lesson:mc-hard-targets) dùng ESS để đo mức dồn cục ấy, và cũng chỉ ra điều ESS không nhìn thấy.
:::

Độ lệch chuẩn của tổng tăng theo $\sqrt T$ chỉ khi các bước độc lập và phương sai mỗi bước như nhau. Nếu log-tỉ số tương quan với nhau thì phải cộng thêm các hiệp phương sai. Độ dài câu phụ thuộc nội dung, hay policy phụ thuộc trạng thái, cũng buộc ta viết lại các giả định này.

## 5.14 | Bỏ một nửa số token mà vẫn giữ $80\%$ của đích

Lấy hai kết quả A, B với $b=(0{,}5;\,0{,}5)$ và $o=(0{,}8;\,0{,}2)$. Hai tỉ số là $1{,}6$ và $0{,}4$, nên dải $[0{,}5;\,2]$ chỉ giữ A. Trong số token rút được, ta giữ $50\%$. Nhưng kết quả đầu chiếm $80\%$ xác suất dưới $o$. Tỉ lệ token giữ lại và phần của đích giữ lại là hai con số khác nhau, và ở ví dụ khác chiều lệch có thể ngược lại.

Giờ gán mỗi kết quả một đóng góp, $f=(1;\,3)$. Trung bình thật theo $o$ là $1{,}4$. Sau khi lọc chỉ còn phần của A, $0{,}5\times1{,}6\times1=0{,}8$. Có người thấy hụt nên chia cho tỉ lệ token giữ lại, được $1{,}6$. Người khác chia cho phần đích giữ lại, được $1$. Không ai ra $1{,}4$. [TM2](lesson:tm-selection-bias) chặn được độ lệch này, và cho thấy mặt nạ còn có thể làm baseline hết triệt tiêu.

Cũng nên nhớ rằng token bị lọc chưa bị đóng băng. Tham số dùng chung, các token khác, KL phụ, loss của router và optimizer vẫn có thể đổi xác suất của nó. Trong Eq.1 của Ring-1T, KL tới mô hình tham chiếu nằm ngoài phần bị lọc. Công thức huấn luyện của bạn có thể chọn khác, miễn là ghi rõ mặt nạ của actor, của teacher và của KL.

## 5.15 | Đọc bảng theo dõi cho tỉnh táo

Tuần này tỉ lệ token bị lọc giảm từ $5\%$ xuống $2\%$. Tin vui? Có thể hai máy đã khớp hơn. Cũng có thể mô hình tự tin hơn, sinh nhiều token dễ hơn, còn độ lệch ở các token khó vẫn nguyên. Để phân biệt, hãy nhìn cả số token trước và sau khi lọc, tổng trọng số còn lại, thống kê log-tỉ số có dấu và không dấu, các phân vị, ESS của trọng số quan sát được, rồi cắt theo lĩnh vực, vị trí và mức xác suất. Tốt hơn nữa, chạy riêng một phép so hai máy trên dữ liệu cố định mà **không cập nhật tham số**, tách hẳn khỏi thí nghiệm huấn luyện. Ghi thêm tốc độ và chi phí chấm lại.

[TM3](lesson:tm-system-audit) đi tiếp ba câu chuyện: cận khi logit lệch có giới hạn, ví dụ router đổi expert, và vùng chấp nhận của KPop. KL hai ngả của KPop gộp cả từ điển thành hai ô, nên nó chỉ thấy một phần khác biệt và không chặn trên được KL của cả từ điển. Những cải thiện mà một nhóm đo trên hệ thống của họ là gợi ý tốt để thử, còn áp dụng cho hệ thống của bạn thì phải đo lại.

## 5.16 | Cùng gọi "kiểu IcePop" mà tử số khác nhau

Nemotron §4.4 cũng dùng dải $[0{,}5;\,2]$ và bỏ token ngoài dải. Nhưng tử số của họ là policy **đang huấn luyện** hiện tại, chia cho phân phối đã sinh câu, và tỉ số này được tách khỏi gradient. Ring-1T thì dùng **mốc cũ** ở tử số, và cần thêm tỉ số của PPO để mô tả việc mô hình di chuyển. Đừng gộp hai tử số ấy thành một chữ "old".

Thử bằng số: $b=(0{,}8;\,0{,}2)$, máy huấn luyện cho $(0{,}5;\,0{,}5)$. Hai tỉ số là $0{,}625$ và $2{,}5$, nên token thứ hai bị bỏ. Lab ở Chương 8 giữ một tiền tố cố định để bạn thấy bước cập nhật tại chỗ khác nhau ra sao; nó không nói về việc hiệu chỉnh cả câu. Còn ba việc cần kiểm tra riêng: trọng số và bộ giải mã đã đồng bộ chưa, checkpoint cũ bao nhiêu, và những câu chưa sinh xong bị loại thế nào. Đọc tiếp [TM1](lesson:tm-policy-laws), [TM2](lesson:tm-selection-bias) và [NE2](lesson:ne-scheduling).

[[56 quiz]]
.qs
Q: Mỗi bước, máy sinh câu dùng $b=(0{,}5;\,0{,}5)$ còn mốc cũ là $o=(0{,}51;\,0{,}49)$, các bước độc lập. Với câu dài $100$ token, nhận xét nào về tỉ số $k$ là đúng?
A) Trung bình của $\log k$ bằng $0$, nên tỉ số của mọi câu đều gần $1$
*B) Trung bình của $k$ bằng $1$, mà câu toàn A vẫn có tỉ số cỡ $7{,}2$
C) Trung bình của $k$ lớn hơn $1$, nên câu càng dài tỉ số càng tăng
D) Mỗi token chỉ lệch $2\%$, nên tỉ số của cả câu cũng lệch chừng $2\%$
>A) Trung bình của $\log k$ bằng $-\mathrm{KL}(b\Vert o)$, hơi âm chứ không bằng 0. Mà trung bình gần 0 cũng không giữ cho từng câu ở gần 1.
>C) Tính thử một bước: $0{,}5\times1{,}02+0{,}5\times0{,}98=1$. Nhân nhiều bước độc lập, trung bình vẫn là 1, dù câu dài tới đâu.
>D) Bạn đã dừng ở một token. Xác suất của câu là tích, nên một trăm lần lệch cùng chiều được nhân dồn vào nhau.
E: Tỉ số của câu là tích các tỉ số, và $1{,}02^{100}\approx7{,}2$. Theo $b$, trung bình của $k$ đúng bằng $1$, còn trung bình của $\log k$ hơi âm. Ý "cũng lệch chừng $2\%$" quên rằng sai lệch cùng chiều sẽ nhân dồn qua từng token.
S: 5.3

Q: Một token có $k=0{,}1$. TIS đặt trần $C=2$, IcePop dùng dải $[0{,}5;\,2]$. Hai cách xử lý token này ra sao?
A) TIS bỏ token, IcePop cũng bỏ token
*B) TIS giữ trọng số $0{,}1$, IcePop bỏ token
C) TIS nâng trọng số lên $2$, IcePop bỏ token
D) TIS bỏ token, IcePop giữ trọng số $0{,}1$
>A) TIS không bỏ token nào, nó chỉ ghìm tỉ số quá lớn xuống trần. Tỉ số $0{,}1$ còn cách trần rất xa.
>C) Trần là mức cao nhất được phép, không phải mức sàn. Tỉ số nhỏ hơn trần thì TIS để nguyên.
>D) Bạn đã đổi vai hai phương pháp. Bên có dải hai phía và loại token ngoài dải là IcePop.
E: TIS dùng $\min(k,C)$, nên chỉ ghìm tỉ số quá lớn; $\min(0{,}1;\,2)$ vẫn là $0{,}1$. IcePop chặn cả hai phía và $0{,}1$ nằm dưới $0{,}5$. Trần $C$ là mức tối đa, nó không kéo trọng số nhỏ lên $2$.
S: 5.6

Q: IcePop được đưa ra để xử lý loại chênh lệch nào?
A) Teacher và student cho cùng một token hai xác suất quá xa nhau
*B) Máy sinh câu và máy huấn luyện lệch xác suất ở cùng một token
C) Mô hình đang học đi quá xa mốc cũ trong một lần cập nhật
D) Điểm thưởng của các câu trong cùng một nhóm dao động quá mạnh
>A) Chênh lệch giữa teacher và student là chuyện của phần clip trong OPD của Kimi. IcePop không đọc xác suất của teacher.
>C) Mô hình đi xa mốc cũ được đo bằng $r=p_\theta/o$, và phần clip của PPO lo việc đó. IcePop xét một độ lệch đã có trước khi học.
>D) Điểm thưởng dao động trong nhóm thì đã có trung bình và độ lệch chuẩn của nhóm xử lý. IcePop so hai xác suất, không so điểm.
E: IcePop so mốc cũ của máy huấn luyện với phân phối đã sinh câu, rồi hiệu chỉnh hoặc bỏ từng token. Việc mô hình đi xa mốc cũ được đo bằng $r=p_\theta/o$ và do phần clip của PPO lo. Hai tỉ số này rất dễ lẫn.
S: 5.1

Q: Mốc cũ của máy huấn luyện cho một token xác suất $0{,}3$, còn lúc sinh xác suất ấy là $0{,}2$. Với dải $[0{,}5;\,2]$, trọng số đầy đủ của Ring-1T cho token này là bao nhiêu?
A) $1$
*B) $1{,}5$
C) $0$
D) $0{,}67$
>A) Bạn mới bật công tắc $M=1$. Token nằm trong dải còn được nhân với chính tỉ số $k$ của nó.
>C) Trọng số 0 dành cho token ngoài dải. Tỉ số ở đây vẫn nằm giữa $0{,}5$ và $2$.
>D) Bạn đã chia ngược. Mốc cũ của máy huấn luyện nằm ở tử số, xác suất lúc sinh nằm ở mẫu số.
E: $k=0{,}3/0{,}2=1{,}5$ nằm trong dải, nên $M=1$ và $w=kM=1{,}5$. Ra $1$ là chỉ nhân mặt nạ mà quên hiệu chỉnh. Ra $0{,}67$ là lấy ngược tỉ số, chia xác suất lúc sinh cho mốc cũ.
S: 5.1

Q: Máy sinh câu và máy huấn luyện cho một token cùng xác suất, nhưng teacher và student bất đồng rất mạnh ở token ấy. Cơ chế nào sẽ can thiệp?
A) Cả mặt nạ của IcePop lẫn phần clip của Kimi
*B) Phần clip của Kimi, còn IcePop để yên token
C) Mặt nạ của IcePop, còn Kimi để yên token
D) Không cơ chế nào, vì hai máy đã khớp nhau
>A) IcePop chỉ so hai máy với nhau. Chúng cho cùng xác suất, nên token này nằm ngay giữa dải.
>C) Bạn đã đổi vai hai cơ chế. Mặt nạ của IcePop không hề nhìn tới teacher.
>D) Hai máy khớp chỉ khiến IcePop đứng yên. Bất đồng giữa teacher và student vẫn còn đó, và có một cơ chế nhìn đúng vào chỗ ấy.
E: Hai máy khớp thì $k=1$, IcePop không có lý do gì để bỏ token. Phần clip của Kimi nhìn chênh lệch giữa teacher và student, nên nó mới là bên ghìm tín hiệu lại. Hai máy khớp nhau không có nghĩa là teacher và student đồng ý.
S: 5.1

[[/]]
