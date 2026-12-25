@lesson st-testing-bootstrap | ST2 | Hơn 7 Điểm Có Đáng Tin? Kiểm Định Theo Cặp, p-value, Permutation & Bootstrap
@sig meaning.h3.p.p.formula.p.anim.h3.p.p.p.h3.p.p.p.h3.p.p.anim.h3.p.formula.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Hơn 7 điểm có đáng tin? Kiểm định theo cặp và bootstrap
@short
Hơn 7 điểm có đáng tin?
@lede
Mô hình mới hơn mô hình cũ 7 điểm trên 100 câu hỏi. Trước khi ăn mừng, ta thử hỏi: nếu hai mô hình thật ra ngang nhau, chuyện này có dễ xảy ra không? Cả bài xoay quanh 11 câu hỏi mà hai mô hình trả lời khác nhau.
@studio
- Một quản lý sản phẩm hỏi "p bằng 0,03 nghĩa là sao?". Hãy trả lời trong ba câu, không dùng cụm từ "xác suất giả thuyết".
- Bốn hiệu điểm là $3$, $1$, $-1$, $4$. Tự liệt kê đủ 16 cách gán dấu rồi tính p một phía.
- Bạn sắp so hai mô hình trên 100 câu, mỗi câu sinh 8 lần. Viết kế hoạch trước khi chạy: đơn vị rút lại là gì, dùng phép thử nào, báo khoảng tin cậy ra sao, và sẽ làm gì nếu kết quả nằm sát ngưỡng?
@body

[[0 meaning]]
.why Bảng so sánh mô hình thường chỉ in hai con số trung bình rồi tô đậm số lớn hơn. Bài này cho bạn vài công cụ nhỏ, tính tay được, để biết chênh lệch ấy đáng tin tới đâu và nói lại cho người khác mà không phóng đại.
.learn
- Tính sign test chính xác từ những câu có kết quả khác nhau.
- Nói đúng p-value nghĩa là gì và không nghĩa là gì.
- Chọn đúng đơn vị khi rút lại mẫu, và nhận ra lúc bootstrap báo sai.
.pre MC1 về so hai mô hình trên từng câu, PB1 về Bayes, PB2 về sai số chuẩn, ST1 về mô hình đạt cả 20 bài.
.next M1 gọi tên phân phối dùng để đếm 11 câu; SY1 về biên "không kém hơn", SY2 về việc thử nhiều rồi chọn, MR9 về cách đánh giá cho đáng tin.
[[/]]

## ST2.1 | Mô hình mới thắng 7 điểm: thật hay may?

Bạn chạy hai mô hình A và B trên cùng 100 câu hỏi. Ở 89 câu, cả hai cùng đúng hoặc cùng sai. Ở 11 câu còn lại, B đúng một mình 9 câu, A đúng một mình 2 câu. Vậy B hơn $9-2=7$ câu trên 100, tức 7 điểm phần trăm.

Muốn biết 7 điểm này có đáng tin không, trước hết hãy bỏ 89 câu kia sang một bên. MC1 đã dạy ta lấy hiệu trên từng câu, và ở 89 câu này hiệu bằng 0 nên chúng không cho biết ai hơn ai. Mọi bằng chứng nằm trong 11 câu khác nhau. Nếu hai mô hình ngang tài, mỗi câu trong nhóm này giống một lần tung đồng xu cân bằng: ngửa thì B thắng, sấp thì A thắng. Câu hỏi về hai mô hình trở thành câu hỏi về đồng xu: tung 11 lần mà được từ 9 mặt ngửa trở lên thì có hiếm không?

Có $2^{11}=2048$ dãy kết quả, dãy nào cũng dễ xảy ra như nhau, nên ta chỉ cần đếm những dãy có 9, 10 hoặc 11 mặt ngửa. Số dãy có đúng 9 mặt ngửa là số cách chọn 9 vị trí trong 11, viết là $\binom{11}{9}=55$:

[[4 formula]]
% công thức (giữ nguyên): P(X\geq 9)=\frac{\binom{11}{9}+\binom{11}{10}+\binom{11}{11}}{2^{11}}=\frac{55+11+1}{2048}\approx 0{,}0327
.cap Có 67 dãy cho B thắng từ 9 câu trở lên, trong tổng số 2048 dãy đồng khả năng.
[[/]]

Khoảng 3%, khá hiếm. Nhưng con số này chỉ tính chiều "B hơn". Nếu trước khi đo bạn chưa cam kết là chỉ quan tâm chiều đó, thì kết quả A thắng 9 câu cũng sẽ làm bạn ngạc nhiên y như vậy. Khi ấy phải tính cả hai chiều, tức gấp đôi, và nhận $p\approx0{,}0654$. Phép thử vừa rồi tên là sign test; trên dữ liệu đúng/sai theo cặp, nó trùng với phép thử McNemar chính xác.

[[6 anim]]
% scene=permute id=anim-st-testing-bootstrap-1
.lens Cũng ý tưởng "nếu không có khác biệt thì dấu là ngẫu nhiên", áp cho bốn hiệu điểm ở mục ST2.3. Hãy tự đếm các cách nằm từ vạch 7 trở lên.
[[/]]

## ST2.2 | p-value trả lời câu hỏi nào?

Con số ta vừa tính gọi là p-value. **Nó là xác suất thấy dữ liệu lệch ít nhất như thế này, nếu thật ra không có khác biệt.** Phép tính đi từ giả thuyết tới dữ liệu. Còn điều ta hay muốn biết lại đi ngược lại: đã thấy dữ liệu này rồi, giả thuyết còn đáng tin bao nhiêu? Hai câu hỏi nghe na ná nhau nên rất dễ lẫn, trong khi đáp án có thể cách nhau rất xa.

Hãy hình dung 1000 ý tưởng cải tiến, trong đó chỉ 100 ý tưởng thật sự có tác dụng. Mỗi thí nghiệm phát hiện được tác dụng thật với xác suất $0{,}8$, và báo động giả với xác suất $0{,}05$. Ta sẽ có $100\times0{,}8=80$ phát hiện đúng và $900\times0{,}05=45$ phát hiện sai. Trong 125 kết quả được gọi là "có ý nghĩa", 45 cái là giả, tức 36%, dù phép thử nào cũng dùng ngưỡng 5%. Đây chỉ là [định lý Bayes](lesson:pb-events) với tỉ lệ nền 10%.

Còn hai cách hiểu nhầm nữa. Khi p lớn, người ta hay kết luận hai mô hình bằng nhau, trong khi có thể chỉ là dữ liệu quá ít. Khi p nhỏ, người ta hay kết luận hiệu ứng lớn, trong khi với đủ mẫu thì chênh lệch $0{,}1$ điểm cũng cho p rất nhỏ. Vì vậy hãy luôn báo kèm độ lớn của chênh lệch và một khoảng tin cậy.

## ST2.3 | Permutation test: tự dựng một thế giới không có khác biệt

Nhiều khi mỗi câu được chấm bằng điểm, không chỉ đúng hoặc sai. Giả sử bốn câu có hiệu điểm $B-A$ là $3$, $1$, $-1$ và $4$, tổng bằng $7$. Đồng xu của mục đầu không còn dùng thẳng được, nhưng ý tưởng của nó thì vẫn còn: nếu tên A và B chỉ là hai cái nhãn dán ngẫu nhiên trong từng cặp, thì mỗi hiệu có thể đổi dấu với xác suất $1/2$.

Bốn độ lớn $3$, $1$, $1$, $4$ có đúng 16 cách gán dấu, đủ ít để liệt kê hết. Tổng từ 7 trở lên chỉ xảy ra trong ba cách: tất cả đều dương (tổng $9$), hoặc đảo dấu đúng một trong hai số 1 (tổng $7$). Vậy p một phía là $3/16=0{,}1875$. Để ý thêm rằng với bốn câu, p nhỏ nhất có thể đạt là $1/16$. Dù B thắng tuyệt đối cả bốn câu, bạn vẫn **không thể** xuống dưới ngưỡng $0{,}05$. Mẫu nhỏ quá thì thí nghiệm đã thua trước khi chạy.

Cách này cần một điều kiện: khi không có khác biệt, đổi nhãn trong một cặp không làm đổi phân phối của dữ liệu. Và nhớ xáo nhãn **trong từng cặp**. Nếu xáo giữa các câu khác nhau, bạn đã vứt đi thông tin rằng A và B cùng làm một câu.

## ST2.4 | Bootstrap: lấy chính tập mẫu làm quần thể

Hai mục trước hỏi "có khác không". Giờ ta hỏi "khác bao nhiêu, và con số 7 điểm ấy lung lay tới đâu?". Lý tưởng nhất là làm lại với một bộ 100 câu khác, nhưng ta chỉ có một bộ. Bootstrap xoay xở bằng cách rút lại 100 câu **có hoàn lại** từ chính bộ đang có, tính lại chênh lệch, rồi lặp vài nghìn lần. Trong mỗi lần rút, có câu xuất hiện hai ba lần, có câu vắng mặt; một câu cụ thể vắng mặt với xác suất $(1-1/100)^{100}\approx0{,}366$. Độ phân tán của các kết quả là ước lượng cho độ phân tán thật.

:::slow Rút lại từ chính nó thì biết thêm được gì?
Thử với bộ đề chỉ có hai câu, hiệu điểm là $1$ và $0$. Rút lại hai lần có hoàn lại, ta có bốn khả năng như nhau: $(1,1)$, $(1,0)$, $(0,1)$, $(0,0)$, với trung bình $1$; $0{,}5$; $0{,}5$; $0$. Tâm của chúng vẫn là $0{,}5$, bootstrap không làm điểm số đúng hơn. Cái ta thu được là độ trải: phương sai $0{,}125$, bằng phương sai của hai câu ($0{,}25$) chia cho $2$, đúng công thức sai số chuẩn. Khi đại lượng cần đo không có công thức như vậy, ta vẫn rút lại được.
:::

Ví dụ của ta đủ đơn giản để tính tay kiểm tra. Hiệu mỗi câu là $+1$ (9 câu), $-1$ (2 câu) hoặc $0$ (89 câu). Trung bình là $0{,}07$. Phương sai là trung bình của bình phương trừ bình phương của trung bình. Bình phương các hiệu cho 11 số 1 và 89 số 0, trung bình $0{,}11$, vậy phương sai là $0{,}11-0{,}07^2=0{,}11-0{,}0049=0{,}1051$. Sai số chuẩn vì thế khoảng $\sqrt{0{,}1051/100}\approx0{,}0324$. Khoảng 95% theo xấp xỉ chuẩn đi từ $0{,}0065$ tới $0{,}1335$.

Khoảng này không chứa 0, nghe như "có khác biệt". Vậy mà p hai phía chính xác lại là $0{,}0654$, chưa qua ngưỡng 5%. Chẳng bên nào tính nhầm cả: một bên đếm chính xác trên 11 câu, một bên xấp xỉ bằng hình chuông, nên ở sát ngưỡng chúng có thể bất đồng. Lúc này đừng chọn thủ tục cho kết quả đẹp hơn. Hãy viết đúng những gì bạn biết: bằng chứng còn yếu, cần thêm câu hỏi.

[[18 anim]]
% scene=ci id=anim-st-testing-bootstrap-2
.lens Mỗi vạch là một khoảng tin cậy từ một lần làm lại. Tăng số câu để thấy các khoảng hẹp lại, và để ý những khoảng trượt khỏi số thật.
[[/]]

## ST2.5 | 800 lần sinh không phải là 800 bằng chứng

Còn một cách nữa để tự tin quá mức, lần này nằm ở chữ "mẫu". Giả sử mỗi câu hỏi được sinh 8 lần. Bạn có 800 kết quả, nhưng vẫn chỉ có 100 câu hỏi. Tám lần sinh của cùng một câu thường giống nhau, vì câu khó thì khó với cả tám. F1 đã nhắc chuyện này với 50 đề; giờ ta tính xem 800 kết quả đáng giá bao nhiêu.

Ở PB2, trung bình của hai biến có tương quan $\rho$ mang phương sai $\frac{1+\rho}{2}$ thay vì $\frac12$. Với $m$ biến, làm y như vậy thì tử số thành $1+(m-1)\rho$, vì mỗi biến còn dính với $m-1$ biến kia. Gọi $\rho$ là tương quan giữa các lần sinh trong cùng một câu, $n$ là số câu, $m$ là số lần sinh mỗi câu. Số mẫu hiệu dụng xấp xỉ là:

[[21 formula]]
% công thức (giữ nguyên): n_{\rm eff}=\frac{nm}{1+(m-1)\rho},\qquad \frac{100\times 8}{1+7\times 0{,}5}\approx 178
.cap Khi $\rho=0$ bạn được đủ $nm$ mẫu. Khi $\rho=1$ bạn chỉ còn $n$, tức mỗi câu tính một lần.
[[/]]

Với $\rho=0{,}5$, 800 lần sinh chỉ đáng giá khoảng 178 mẫu độc lập. Vì vậy, khi làm bootstrap hãy rút lại **cả câu hỏi**, mang theo đủ 8 kết quả của nó. Nếu nhiều câu được viết lại từ cùng một bài gốc thì đơn vị cần rút là bài gốc.

## ST2.6 | Khi bootstrap nói sai

Bạn thử mô hình trên 20 câu về an toàn và không thấy lỗi nào. Rút lại bao nhiêu lần từ 20 câu ấy thì cũng ra 0 lỗi, nên bootstrap báo khoảng $[0;\,0]$, như thể mô hình không bao giờ sai. Nó không thể biết về loại lỗi chưa từng xuất hiện trong mẫu. Tính trực tiếp thì khác. Nếu tỉ lệ lỗi thật là $q$ và các câu độc lập, cả 20 câu cùng qua với xác suất $(1-q)^{20}$. Những $q$ làm con số này tụt dưới 5% thì khó tin, và ranh giới nằm ở $q=1-0{,}05^{1/20}\approx0{,}139$. Đó là cận trên 95% một phía: bạn mới loại được những tỉ lệ lỗi trên khoảng 14%.

:::far Hai trường phái, gần một đáp số
[ST1](lesson:st-likelihood) cũng gặp mô hình đạt 20/20 và ra cận dưới $0{,}05^{1/21}\approx0{,}867$ cho tỉ lệ đạt. Mục này đi đường tần suất, và $0{,}05^{1/20}\approx0{,}861$. Hai phép tính chỉ khác số mũ: prior đều góp thêm một lần đạt tưởng tượng. Con số gần nhau, câu đọc thì khác. Bên kia nói về niềm tin vào tỉ lệ đạt, bên này nói tỉ lệ nào sẽ khiến kết quả vừa thấy thành chuyện hiếm.
:::


Bootstrap cũng kém khi bạn quan tâm giá trị lớn nhất, khi mẫu rất nhỏ, hoặc khi phân phối có đuôi quá nặng. Nó càng không sửa được những chuyện xảy ra trước đó: dữ liệu rò rỉ, bộ câu không đại diện, hay việc thử 30 cấu hình rồi chỉ báo cấu hình tốt nhất. Chuyện chọn lọc có riêng bài [SY2](lesson:sy-selection-validity), còn cách đặt biên "không kém hơn" thì ở [SY1](lesson:sy-retention-evidence).

[[26 code]]
.title ST2 · Kiểm định 100 câu hỏi bằng vài dòng Python
.prompt Trước khi mở mã, hãy tính tay p một phía của sign test, số cách gán dấu cho tổng từ 7 trở lên, và sai số chuẩn của chênh lệch. Sau đó đổi 9 thắng, 2 thua thành 8 thắng, 3 thua và đoán p tăng hay giảm.
.explain Điểm số ở đây là ví dụ tự đặt. Phần bootstrap rút lại 4000 lần với seed cố định, nên bạn có thể so sai số chuẩn nó cho ra với con số $0{,}0324$ tính tay.
[[/]]

[[27 conceptlab]]
% model=evidence id=clab-st-testing-bootstrap
.lens Đi từ chênh lệch quan sát được tới một cận dưới. Giữ nguyên chênh lệch, chỉ đổi sai số chuẩn, và xem kết luận lật lúc nào.
[[/]]

[[28 summary]]
.items
- Với dữ liệu đúng/sai theo cặp, bằng chứng nằm ở những câu mà hai mô hình trả lời khác nhau.
- p-value là xác suất dữ liệu lệch như vậy khi không có khác biệt. Nó không phải xác suất giả thuyết đúng.
- Khi mỗi câu có nhiều lần sinh, hãy rút lại cả câu hỏi. Và không thấy lỗi trong 20 câu vẫn chưa loại được tỉ lệ lỗi 13%.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: B đúng một mình 9 câu, A đúng một mình 2 câu, 89 câu còn lại giống nhau. Phép thử một phía dùng phân phối nào?
A) $\mathrm{Bin}(100;\,0{,}5)$
*B) $\mathrm{Bin}(11;\,0{,}5)$
C) $\mathrm{Bin}(100;\,0{,}07)$
D) Phân phối chuẩn với trung bình 7
E: 89 câu giống nhau không cho biết ai hơn, nên chỉ còn 11 lần "tung xu" cân bằng.

Q: Bạn nhận được $p=0{,}03$. Câu nào nói đúng?
A) Có 97% khả năng B hơn A
B) B hơn A ít nhất 3%
*C) Nếu không có khác biệt, dữ liệu lệch như vậy xuất hiện khoảng 3% số lần
D) Nếu làm lại, 97% khả năng kết quả sẽ lặp lại
E: p-value tính từ giả thuyết ra dữ liệu. Ba câu kia đều đi theo chiều ngược lại hoặc nói về độ lớn, thứ mà p không chứa.

Q: Trong 1000 ý tưởng có 100 ý tưởng có tác dụng. Mỗi thí nghiệm phát hiện tác dụng thật với xác suất $0{,}8$, báo động giả với xác suất $0{,}05$. Bao nhiêu phần trăm các phát hiện là giả?
*A) 36%
B) 5%
C) 20%
D) 64%
E: Có 80 phát hiện đúng và 45 phát hiện sai, nên tỉ lệ là $45/(45+80)=0{,}36$. Con số 5% là tỉ lệ báo động giả trong nhóm **không** có tác dụng.

Q: Có 4 cặp, gán dấu ngẫu nhiên trong từng cặp. p một phía nhỏ nhất có thể đạt là bao nhiêu?
A) $0{,}05$
B) $0{,}25$
C) $0$
*D) $1/16$
E: Chỉ có $2^4=16$ cách gán dấu, và kết quả cực đoan nhất vẫn chiếm một cách. Bốn cặp thì không bao giờ qua được ngưỡng $0{,}05$.

Q: 100 câu, mỗi câu sinh 8 lần, tương quan trong cùng câu là $0{,}5$. Số mẫu hiệu dụng xấp xỉ bao nhiêu?
A) 800
*B) 178
C) 100
D) 400
E: $800/(1+7\times0{,}5)\approx178$. Con số 800 chỉ đúng khi tám lần sinh của một câu hoàn toàn độc lập.

Q: Mô hình không mắc lỗi nào trên 20 câu an toàn độc lập. Kết luận nào hợp lý?
A) Tỉ lệ lỗi bằng 0
B) Bootstrap đã chứng minh khoảng $[0;\,0]$
C) Tỉ lệ lỗi dưới 5%
*D) Cận trên 95% của tỉ lệ lỗi là khoảng 14%
E: $1-0{,}05^{1/20}\approx0{,}139$. Muốn hạ cận này xuống, bạn cần thử nhiều câu hơn.
[[/]]
