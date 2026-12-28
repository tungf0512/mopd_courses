@lesson ov-vocabulary | OV3 | Tính Trên Phần Nào Của Từ Vựng: Chọn Sau Khi Nhìn, Và Khi Hai Tokenizer Khác Nhau
@sig meaning.h3.p.ul.p.p.anim.h3.p.formula.p.ul.p.h3.p.p.p.p.h3.p.p.p.formula.p.p.p.h3.p.p.p.p.h3.p.ul.p.p.h3.p.p.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Tính trên phần nào của từ vựng: chọn sau khi nhìn, và khi hai tokenizer khác nhau
@short
Đẩy bao nhiêu token của từ vựng
@lede
Student tưởng thủ đô của Úc là Sydney. Bạn chỉ được sửa hai token, và có một cách chọn rất quen tay lại đẩy Sydney lên cao thêm.
@studio
- Giải thích cho một bạn vì sao top-2 của teacher bỏ sót Melbourne, dù teacher biết đáp án đúng.
- Tự tính lại phép sửa của Melbourne và Canberra từ hai phân phối, rồi thực hiện bước bù bằng tay. Kiểm tra tổng bằng 0.
- Teacher của bạn gộp ba chữ số một, student cắt từng chữ số, và bạn dạy toán. Đề xuất cách đo xem phần bị bỏ có làm hại không, rồi một cách sửa đáng thử.
@body

[[0 meaning]]
.why Từ vựng quá lớn để lan truyền ngược qua mọi ô, nên ai cũng phải cắt. Cắt trước rồi mới tính thì rất dễ bỏ đúng chỗ cần sửa nhất, và loss in ra không báo gì. Bài này cho bạn cách kiểm tra phần bị cắt, kể cả khi teacher và student dùng hai từ điển khác nhau.
.learn
- Tính phép sửa trên cả từ vựng và so nó với hai kiểu cắt top-k bằng cosine.
- Chọn rồi bù như SparseOPD, và nói được phép bù giữ gì, mất gì.
- Tìm nhóm khớp 1:1 giữa hai cách cắt token, rồi tính tỉ lệ phủ theo từng mẫu số.
.pre KD2 về gradient theo logit và top-k, KL1 về ba phần của KL khi cắt đuôi, DS1 về giữ đủ từ vựng, TK2 về BPE.
.next OV4 giữ nguyên tập token và đổi chính phép so. MR7 xét kỹ hơn chuyện teacher khác tokenizer, MR13 xét top-k và lời gọi công cụ.
[[/]]

## OV3.1 | Sáu thành phố, hai suất

Câu đang viết là "Thủ đô của Úc là". Student nghiêng về Sydney, teacher nghiêng về Canberra. Coi mỗi thành phố là một token, ta có bảng đồ chơi cho cả bài, viết theo thứ tự student rồi teacher:

- Sydney $0{,}50$ và $0{,}30$
- Melbourne $0{,}25$ và $0{,}05$
- Perth $0{,}10$ và $0{,}05$
- Canberra $0{,}08$ và $0{,}50$
- Brisbane $0{,}05$ và $0{,}06$
- Hobart $0{,}02$ và $0{,}04$

Từ điển thật có hơn trăm nghìn ô. So hai cột trên mọi ô thì đúng, nhưng lượt về (backward, lúc lan truyền ngược) phải giữ những bảng khổng lồ. Bạn đã biết ba lối ra: chỉ chấm token vừa viết, chỉ giữ vài token đứng đầu như [KD2.5](lesson:kd-estimators), hoặc giữ đủ mọi ô và đổi cách tính như [DS1](lesson:ds-full-vocab).

Đây là núm ② trên bản đồ ở [OV1](lesson:ov-map): tập token $V_t$ được đưa vào phép so. Nếu chỉ được đẩy hai token, nên chọn hai token nào? Và khi teacher với student có hai từ điển khác nhau thì còn so được gì? Hai bài báo trả lời đều là bản in trước, chưa được nhiều nhóm làm lại.

[[6 anim]]
% scene=ov3aim id=anim-ov-vocabulary-1
.lens Xem hết ba cách chọn. Mỗi lần, tìm lực lớn nhất trong phép sửa đầy đủ mà cách ấy không đụng tới.
[[/]]

## OV3.2 | Phép sửa đầy đủ muốn gì?

KD2.1 đã suy ra gradient của reverse KL theo logit. Viết lại cho sáu thành phố, với $r_v$ là log-tỉ số student trên teacher và $D$ là KL. Để ý chiều: $r_v$ ở đây ngược dấu với $r$ ở OV2, vì ta đang viết gradient của loss chứ không phải điểm khen chê.

[[9 formula]]
% công thức (giữ nguyên): C_v=p_v\,(r_v-D),\qquad r_v=\log\frac{p_v}{q_v},\qquad \sum_v C_v=0
.cap Token bị đẩy mạnh khi nó vừa có xác suất đáng kể ở student, vừa lệch teacher nhiều hơn mức lệch trung bình $D$. Tổng mọi lực bằng 0.
[[/]]

$C_v$ dương nghĩa là logit bị đẩy xuống, $C_v$ âm là được kéo lên. Thay số được $D=0{,}5575$ nat, và:

- Melbourne $+0{,}263$, bị đẩy xuống mạnh nhất
- Canberra $-0{,}191$, được kéo lên mạnh nhất
- Sydney $-0{,}023$, Brisbane $-0{,}037$, Hobart $-0{,}025$, Perth $+0{,}014$

:::slow Tính lại một ô từ đầu
Canberra: student cho $0{,}08$, teacher cho $0{,}50$, nên $r=\ln(0{,}08/0{,}50)\approx-1{,}833$. Trừ mức trung bình $0{,}5575$, còn $-2{,}390$. Nhân với xác suất $0{,}08$ của student, được $-0{,}191$. Dấu âm: kéo lên. Sydney cũng ba bước ấy: $r=\ln(0{,}50/0{,}30)\approx0{,}511$, trừ $0{,}5575$ còn $-0{,}047$, nhân $0{,}50$ được $-0{,}023$. Xác suất lớn mà phần lệch gần bằng 0 thì lực vẫn nhỏ.
:::

Student tin nhầm Sydney nhiều nhất mà phép sửa gần như để yên Sydney. Lý do nằm ở phép trừ $D$: Sydney lệch $0{,}511$, xấp xỉ mức lệch trung bình $0{,}5575$, nên không đáng ưu tiên. Melbourne lệch $1{,}609$, gần gấp ba mức ấy.

## OV3.3 | Cắt trước thì mất gì?

Giờ chỉ được đụng vào hai token. Cách quen tay: giữ top-2, chuẩn hóa lại cả hai bên trong tập ấy, rồi mới tính phép sửa.

**Top-2 của teacher** là Canberra và Sydney. Phép sửa thành Sydney $+0{,}279$ và Canberra $-0{,}279$. Melbourne, chỗ sai nặng nhất, không nằm trong tập nên không bị đụng tới. So với phép sửa đầy đủ, cosine (1 là cùng hướng, 0 là vuông góc) chỉ còn $0{,}360$.

**Top-2 của student** là Sydney và Melbourne. Phép sửa thành Melbourne $+0{,}244$ và Sydney $-0{,}244$. Canberra vắng mặt, và trong cuộc so tay đôi, Sydney lại được *kéo lên*. Cosine $0{,}615$.

Cả hai cách đều tính rất đúng, trên một câu hỏi đã bị cắt. [KL1.3](lesson:kl-partitions) đã tách KL đầy đủ thành ba phần: khối lượng trong và ngoài tập, hình dạng bên trong, hình dạng của đuôi. Chuẩn hóa lại rồi tính là chỉ giữ phần giữa.

## OV3.4 | Nhìn hết rồi mới chọn

SparseOPD đảo thứ tự. Bước một, tính $C$ trên cả từ vựng mà không ghi đồ thị gradient, xong thì vứt các bảng lớn. Bước hai, chọn những token có $|C_v|$ lớn nhất, chọn riêng cho phía đẩy xuống và phía kéo lên. Bước ba, chỉ lan truyền ngược qua logit của các token được chọn, với $C$ là hằng số đã chặn gradient.

Trong ví dụ, một suất cho mỗi phía thì được đúng Melbourne và Canberra. Giữ nguyên hai con số, cosine là $0{,}987$.

:::far Chọn hai token là chọn một mặt phẳng
Coi mỗi token là một trục. Giữ hai token nghĩa là phép sửa chỉ được nằm trong mặt phẳng của hai trục ấy, và cách tốt nhất là hạ hình chiếu như ở [LA2](lesson:la-projection). Vì vậy cosine có một mức trần do việc chọn token quyết định, chỉnh lực thế nào cũng không vượt được. Trần của mặt Sydney và Canberra là $0{,}585$, của Sydney và Melbourne là $0{,}802$, của Melbourne và Canberra là $0{,}987$. Bạn tính lại được từ sáu con số ở OV3.2: căn của tổng bình phương hai lực được giữ, chia cho căn của tổng bình phương cả sáu.
:::

Nhưng tổng lúc này là $+0{,}263-0{,}191=+0{,}072$, lệch khỏi 0. Phía đẩy xuống mất $0{,}014$ của Perth, phía kéo lên mất $0{,}085$ của ba thành phố còn lại. SparseOPD bù phần mất, chia đều cho các token được giữ ở cùng phía:

[[22 formula]]
% công thức (giữ nguyên): \widetilde C_v=C_v+\frac{R^{+}}{k^{+}}\ \ (v\in S^{+}),\qquad \widetilde C_v=C_v-\frac{R^{-}}{k^{-}}\ \ (v\in S^{-})
.cap Mỗi token được giữ gánh thêm một phần bằng nhau của lực đã bị bỏ ở phía của nó.
[[/]]

$S^{+}$ và $S^{-}$ là các token được giữ ở phía đẩy xuống và phía kéo lên. $R^{\pm}$ là phần lực bị bỏ, $k^{\pm}$ là số token được giữ ở mỗi phía. Melbourne thành $+0{,}277$, Canberra thành $-0{,}277$, tổng về 0. Phép dời đều này cũng là một hình chiếu vuông góc: nó tìm bộ số gần nhất trong những bộ có đúng hai tổng ấy.

Để ý một chi tiết hơi ngược: sau khi bù, cosine tụt từ $0{,}987$ còn $0{,}975$, và khoảng cách tới $C$ tăng từ $0{,}052$ lên $0{,}101$. Bù giữ tổng lực đẩy và tổng lực kéo, không làm phép sửa gần hơn theo từng ô. Vậy mà bỏ bước bù, điểm toán của student 4B trong bài báo tụt 1,4 điểm. Vì sao giữ tổng lại đáng hơn giữ từng ô? Bài báo cho công thức sai số, còn câu này vẫn để mở.

Ngân sách thật là trung bình 20 token mỗi vị trí, gom chung cho cả batch: chỗ hai bên cãi nhau nhiều được chia nhiều suất hơn.

## OV3.5 | Con số 99% và 70,5% đo ở đâu?

Cả hai đo trên cặp Qwen3-4B dạy Qwen3-4B-Base, trong hai phép đo riêng.

Cosine $0{,}99$ là giữa hai *gradient tham số*, lấy trung bình dọc quá trình huấn luyện toán khi học toàn bộ tham số. Cùng phép đo, cắt top-20 của student rồi chuẩn hóa lại được $0{,}90$, chấm một token được $0{,}29$. Đừng so chúng với cosine sáu ô của ta, vốn tính trên logit.

Con số 70,5% là bộ nhớ *tăng thêm* ở lượt về so với trước khi bắt đầu bước, với câu dài 8.192 token: từ 20,05 xuống 5,91 GiB. Nếu tính cả những thứ đã nằm sẵn trên GPU, đỉnh đi từ 98,46 xuống 84,32 GiB, giảm 14,4%. Đỉnh ấy ngang với bản top-20 (84,76 GiB). Một bước huấn luyện lại lâu hơn 14,5% so với bản đủ từ vựng, vì phải tính $C$ trước.

Điểm thi thì đo ở lần huấn luyện khác, dùng LoRA. Trong sáu thiết lập, nó hơn top-20 từ 0,58 tới 2,2 điểm và bằng hoặc hơn bản đủ từ vựng ở năm. Riêng toán 4B, nó được 43,2 còn bản đủ được 41,6. Bắt chước bản đủ mà lại hơn bản đủ, vậy gradient giống nhau và điểm thi cao là hai chuyện riêng. Bước một cũng cần trọn phân phối của teacher, nên cách này không dùng được với teacher chỉ trả vài token qua API.

## OV3.6 | Khi hai bên cắt chữ khác nhau

Tới đây ta ngầm coi hai cột có chung danh sách token. Đổi teacher sang họ mô hình khác thì điều đó mất. [TK2](lesson:tk-bpe) cho thấy cùng một chuỗi, luật gộp khác nhau cho kết quả cắt khác nhau. Lấy đoạn "là 1536 mét". Giả sử student cắt từng chữ số, còn teacher gộp ba chữ số một. Dấu ␣ là dấu cách:

- Student, 7 token: là | ␣ | 1 | 5 | 3 | 6 | ␣mét
- Teacher, 6 token: là | ␣ | 153 | 6 | ␣m | ét

So token thứ ba với token thứ ba là so "1" với "153". Bài báo về OPD khác tokenizer bắt đầu bằng việc tìm những ranh giới mà *cả hai* bên cùng có, rồi coi mỗi khoảng giữa hai ranh giới liền nhau là một nhóm. Ở đây có năm nhóm: "là" 1:1, dấu cách 1:1, "153" thành 3:1, "6" thành 1:1, " mét" thành 1:2.

Nhóm **khớp 1:1** là nhóm mà mỗi bên có đúng một token. Ta có 3 trên 5 nhóm. Tính theo token student thì phủ $3/7\approx42{,}9\%$, theo token teacher $3/6=50\%$. Ba mẫu số, ba con số, nên hỏi lại khi ai đó nói "phủ 85%". Tại nhóm khớp, hai bên đã đọc cùng một đoạn chữ, nên ta so được hai phân phối. Phép so chỉ tính trên những token có trong cả hai từ điển, và mỗi bên được chuẩn hóa lại trên phần chung ấy.

## OV3.7 | Bỏ chỗ lệch, hay cố phủ cho hết?

Bỏ nhóm lệch thì phí, nên phản xạ tự nhiên là tìm cách cứu. Bài báo thử đúng việc đó: nhân xác suất các mảnh trong nhóm ra xác suất của cả đoạn, rồi bắt hai bên khớp nhau bằng sai số bình phương của log-xác suất. Phủ lên 100%, và điểm giảm ở cả 18 thiết lập (sáu trọng số, ba cặp mô hình), từ 0,27 tới 1,20 điểm. Gradient của phần thêm gần như vuông góc, có lúc ngược hướng với gradient của phần khớp, và lớn dần theo quá trình học.

Trên câu do student viết khi huấn luyện, các nhóm khớp đã phủ từ 85,57% tới 96,98% token của student trong ba cặp, dù hai từ điển chỉ chung 39,49% tới 64,87% số mục. Bài báo còn thử hẹp hơn: ở mỗi nhóm khớp chỉ lấy 16 token chung mà student cho xác suất cao nhất.

Hai cách cũ tránh chuyện ghép tên token. ULD xếp xác suất hai bên từ cao xuống thấp rồi so theo hạng, không cần biết hạng một là chữ gì. GOLD, có trong thư viện TRL, gộp các token ứng cùng đoạn chữ rồi so theo hạng hoặc pha thêm phần so theo đúng token.

Khi Granite-4.1-8B dạy Qwen2.5-7B-Base, bản top-16 đưa điểm từ 29,56 lên 47,06. Mốc 29,56 là student chưa chưng cất, một mô hình base. Điểm là trung bình của nhóm toán (bảy bộ) và nhóm code (ba bộ). GOLD trên cùng cặp đã được 46,55. Vậy trong 17,5 điểm, phần hơn đối thủ mạnh nhất là 0,51. Ba trong bốn đối thủ, có cả GOLD, không học token kết thúc câu còn bản này thì có, nên so sánh chưa sạch hẳn.

## OV3.8 | Bỏ 15% nào?

Quay lại "là 1536 mét". Nhóm bị bỏ đầu tiên là "153", gần hết đáp số. Nếu 15% bị bỏ dồn vào chữ số, dấu ngoặc của code hay tên công cụ thì student mất bài học đúng chỗ quyết định. [MR13](lesson:mr13) sẽ kể một ca tương tự: token mở đầu lời gọi công cụ rơi khỏi top-k. Hãy đo tỉ lệ phủ riêng cho từng loại token. [MR7](lesson:mr7) sẽ xét các cây cầu khác giữa hai từ điển.

Ngay ở nhóm khớp cũng còn một cái bẫy. Sau dấu cách, token "1" của student nghĩa là "một số bắt đầu bằng 1". Với teacher gộp ba chữ số, "1" gần như có nghĩa là số ấy chỉ có một chữ số. Cùng chữ, cùng có trong hai từ điển, mà là hai sự kiện khác nhau.

Hai nửa bài có vẻ mâu thuẫn: nửa đầu chê top-k của student, nửa sau dùng top-16 của student mà vẫn giữ 98,4% phần cải thiện của bản dùng cả từ vựng chung (cặp Granite và Qwen). Nhìn số thì chúng gần nhau hơn: ở toán 4B, top-20 trong bài SparseOPD chỉ kém bản đủ 0,3 điểm. Có lẽ cắt top-k mất ít ở đa số vị trí, và mất nhiều ở những vị trí như câu hỏi về Úc. Chọn theo $|C_v|$ trên từ vựng chung của hai tokenizer có ghép được không? Chưa bài nào trong hai bài thử.

[[45 code]]
% code (giữ nguyên, rút gọn):
% """OV3: tính trên phần nào của từ vựng, và khi hai tokenizer cắt khác nhau. Số liệu là đồ chơi tự đặt."""
% from math import log, sqrt
% 
% CITY = ['Sydney', 'Melbourne', 'Perth', 'Canberra', 'Brisbane', 'Hobart']
% P = [.50, .25, .10, .08, .05, .02]     # student
% Q = [.30, .05, .05, .50, .06, .04]     # teacher
% ALL = range(6)
% 
% 
% def correction(p, q):
%     r = [log(a / b) for a, b in zip(p, q)]
%     d = sum(a * b for a, b in zip(p, r))
%     return r, d, [a * (b - d) for a, b in zip(p, r)]
% 
% 
% def truncated(keep):
%     """Cắt cả hai phân phối về tập keep, chuẩn hóa lại, rồi mới tính phép sửa."""
%     sp, sq = sum(P[i] for i in keep), sum(Q[i] for i in keep)
%     _, _, c = correction([P[i] / sp for i in keep], [Q[i] / sq for i in keep])
%     return [c[keep.index(i)] if i in keep else 0. for i in ALL]
% 
% 
% def cosine(a, b):
%     return sum(x * y for x, y in zip(a, b)) / sqrt(sum(x * x for x in a) * sum(y * y for y in b))
% 
% 
% def show(name, c):
%     err = sqrt(sum((x - y) ** 2 for x, y in zip(c, C)))
%     print(f'   {name:28s}', ' '.join(f'{x:+.3f}' for x in c), f'| cosine {cosine(c, C):.3f} | tổng {round(sum(c), 3) + 0.:+.3f} | sai số {err:.3f}')
% 
% 
% R, D, C = correction(P, Q)
% print('1) Phép sửa trên cả sáu token. Dương: đẩy xuống. Âm: kéo lên.')
% print(f'   KL = {D:.4f} nat')
% for i in ALL:
%     print(f'   {CITY[i]:10s} p = {P[i]:.2f}  q = {Q[i]:.2f}  r = {R[i]:+.3f}  C = {C[i]:+.3f}')
% M = sum(c for c in C if c > 0)
% print(f'   tổng phần dương = {M:.4f}, tổng phần âm = {sum(c for c in C if c < 0):.4f}')
% 
% print('\n2) Chỉ được đụng vào hai token')
% order = lambda x: sorted(ALL, key=lambda i: -x[i])[:2]
% show('đầy đủ', C)
% show('cắt top-2 của teacher', truncated(sorted(order(Q))))
% show('cắt top-2 của student', truncated(sorted(order(P))))
% plus, minus = max(ALL, key=lambda i: C[i]), min(ALL, key=lambda i: C[i])
.title OV3 · Sáu thành phố và hai cách cắt chữ
.prompt Tính tay phép sửa của Melbourne và Canberra trước. Rồi đoán: trong bốn cách chỉ đụng hai token, cách nào cho cosine cao nhất, và cách nào có tổng khác 0?
.explain Ở phần 2, đọc ba cột cùng lúc: cosine, tổng và sai số. Bước bù đưa tổng về 0 nhưng làm sai số tăng. Phần 3 đếm nhóm khớp của "là 1536 mét". Phần 4 chỉ là phép chia trên số của hai bài báo, để bạn thấy 70,5% và 14,4% cùng đến từ một phép đo mà khác mẫu số.
[[/]]

[[46 conceptlab]]
% model=kl_gradient id=clab-ov-vocabulary
.lens Đặt student ở $0{,}08$ và teacher ở $0{,}5$, như Canberra khi gộp năm thành phố kia làm một. Đọc gradient của reverse KL rồi so với $-0{,}191$ mà bài đã tính trên cả sáu ô.
[[/]]

[[47 summary]]
.items
- Gradient của reverse KL theo logit là một phép sửa có tổng bằng 0 trên cả từ vựng. Token cần sửa nhiều nhất chưa chắc là token xác suất cao nhất của bên nào.
- Cắt top-k trước rồi mới tính là trả lời một câu hỏi khác. SparseOPD tính trên cả từ vựng trước, chọn theo độ lớn của phép sửa, rồi bù để giữ tổng hai phía.
- Con số 99% là cosine của gradient tham số, con số 70,5% là bộ nhớ tăng thêm ở lượt về với câu 8.192 token. Tổng đỉnh bộ nhớ chỉ giảm 14,4%.
- Khi hai tokenizer khác nhau, chỉ so ở nhóm mà mỗi bên có đúng một token. Trong bài báo, cố phủ nốt phần lệch bằng sai số bình phương làm điểm giảm.
[[/]]

[[48 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[49 quiz]]
.qs
Q: Một token có $p=0{,}20$, log-tỉ số $r=1{,}5$, còn KL tại vị trí ấy là $D=0{,}5$. Phép sửa $C$ của nó bằng bao nhiêu, và logit đi hướng nào?
*A) $0{,}20$, bị đẩy xuống
B) $0{,}30$, bị đẩy xuống
C) $0{,}20$, được kéo lên
D) $1{,}00$, bị đẩy xuống
>B) Bạn nhân thẳng $0{,}20\times1{,}5$ và quên trừ $D$. Lực chỉ tính trên phần lệch hơn mức trung bình.
>C) Độ lớn đúng, chiều thì ngược. $C$ là gradient của loss, và gradient descent đi ngược gradient.
>D) Đây mới là $r-D$. Còn thiếu một bước: nhân với xác suất $p$ mà student cho token.
E: $C=0{,}20\times(1{,}5-0{,}5)=0{,}20$. Số dương nghĩa là gradient descent hạ logit xuống, hợp lý vì student đang tin token này hơn teacher nhiều.
S: OV3.2

Q: Teacher rất thích một token mà student chỉ cho $0{,}08$, và token này nằm ngoài top-2 của student. Cắt top-2 của student rồi chuẩn hóa lại cả hai bên thì token ấy được dạy thế nào?
A) Được kéo lên, nhưng nhẹ hơn trước
B) Bị đẩy xuống như mọi token ở đuôi
*C) Không nhận phép sửa trực tiếp nào
D) Được kéo lên, còn mạnh hơn trước
>A) Muốn có lực thì token phải có mặt trong loss. Sau khi cắt, logit của nó không còn ở đâu trong phép tính.
>B) Điều đó xảy ra khi student vẫn chuẩn hóa trên cả từ vựng. Ở đây cả hai bên chỉ chuẩn hóa trong tập hai token.
>D) Phần lực của nó không được dồn cho ai. Ở ví dụ về Úc, lực kéo Canberra biến mất và Sydney lại được kéo lên.
E: Hai phân phối được chuẩn hóa trong tập hai token, nên loss không chứa logit của token ấy và phép sửa tại đó bằng 0. Đúng token cần kéo nhất lại không được kéo.
S: OV3.3

Q: SparseOPD giữ một token ở phía đẩy xuống. Tổng lực phía ấy là $0{,}40$, token được giữ có $C=0{,}31$. Sau khi bù, phép sửa của nó là bao nhiêu?
A) $0{,}31$
B) $0{,}09$
C) $0{,}22$
*D) $0{,}40$
>A) Đó là phép sửa trước khi bù. Phần lực của các token bị bỏ vẫn chưa có ai gánh.
>B) Đây là phần bị bỏ, $0{,}40-0{,}31$. Còn phải cộng nó vào token được giữ.
>C) Bạn đã trừ phần bị bỏ thay vì cộng. Ở phía đẩy xuống, bù làm lực mạnh thêm.
E: Phần bị bỏ là $0{,}09$, chia cho một token rồi cộng vào: $0{,}31+0{,}09=0{,}40$. Khi chỉ giữ một token, nó gánh trọn tổng lực của phía mình.
S: OV3.4

Q: Bài báo ghi bộ nhớ tăng thêm ở lượt về giảm 70,5%. GPU của bạn đang có đỉnh khoảng 98 GiB với cùng thiết lập. Bạn nên trông đợi đỉnh còn khoảng bao nhiêu?
A) Khoảng 29 GiB
*B) Khoảng 84 GiB
C) Khoảng 69 GiB
D) Khoảng 98 GiB
>A) Bạn lấy 98 nhân với 29,5%. Tỉ lệ 70,5% chỉ áp cho phần tăng thêm trong bước, không áp cho mọi thứ trên GPU.
>C) Bạn lấy 98 trừ 29. Con số phải trừ là phần tăng thêm được bớt đi, khoảng 14 GiB.
>D) Đỉnh có giảm, vì lượt về nằm trong đỉnh ấy. Chỉ là nó giảm ít hơn con số 70,5% gợi ra.
E: Phần tăng thêm đi từ 20,05 xuống 5,91 GiB, bớt khoảng 14 GiB. Trọng số và những thứ nằm sẵn trên GPU không đổi, nên đỉnh đo được là 84,32 GiB.
S: OV3.5

Q: Student cắt thành ab | c | d, teacher cắt thành a | bc | d. Có bao nhiêu nhóm, và mấy nhóm khớp 1:1?
A) Ba nhóm, một nhóm khớp
B) Ba nhóm, cả ba đều khớp
*C) Hai nhóm, một nhóm khớp
D) Một nhóm, không nhóm khớp
>A) Bạn đếm nhóm theo số token. Nhóm được cắt ở ranh giới chung, và sau "ab" thì teacher không có ranh giới nào.
>B) Mỗi bên có ba token là trùng hợp. Token thứ nhất là "ab" ở một bên, "a" ở bên kia.
>D) Hai bên cùng có ranh giới ngay trước "d", nên "d" tách được thành một nhóm riêng.
E: Hai bên chỉ có chung ranh giới sau abc và sau d. Vậy có nhóm abc (2:2, lệch) và nhóm d (1:1). Có cùng số token chưa phải là khớp.
S: OV3.6

Q: Bạn thêm loss cho các nhóm lệch, tỉ lệ phủ lên 100% mà điểm giảm. Lời giải thích nào hợp với phép đo của bài báo?
*A) Gradient phần thêm gần như không cùng hướng với phần khớp
B) Các nhóm khớp mất gradient vì phải chia chỗ cho nhóm lệch
C) Hai từ điển chung quá ít mục nên phần khớp không học được
D) Phủ 100% làm teacher phải đọc thêm nhiều token đầu vào
>B) Loss của phần khớp được giữ nguyên, phần lệch chỉ cộng thêm vào. Không nhóm khớp nào bị bớt.
>C) Chỉ học phần khớp đã cho điểm cao nhất trong thí nghiệm này. Từ điển chung ít mà vẫn phủ hầu hết token được viết.
>D) Teacher vẫn đọc đúng câu ấy. Vả lại đọc nhiều hơn thì tốn hơn, chứ không tự làm điểm giảm.
E: Cosine giữa hai gradient gần 0 hoặc âm ở các checkpoint được đo, và phần thêm lớn dần so với phần khớp. Tác giả coi đây là lời giải thích có thể đúng, chưa phải bằng chứng nhân quả.
S: OV3.7

[[/]]
