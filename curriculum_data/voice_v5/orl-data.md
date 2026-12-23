@lesson orl-data | O6 | Tái cân bằng dữ liệu: ReD & ODPR (Yang Yue)
@sig meaning.p.key.h3.p.p.mathdeep.warn.viz.code.h3.p.code.h3.p.anim.conceptlab.h3.ul.h3.p.p.p.h3.p.p.h3.p.p.conceptlab.h3.p.p.p.h3.p.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Cân lại dữ liệu: ReD và ODPR
@short
Cân lại dữ liệu: ReD, ODPR
@lede
Bốn bài qua ta sửa policy, sửa critic, sửa cả kiến trúc mạng. Còn dữ liệu thì để nguyên, dù chín phần mười của nó có thể là hành vi dở. Nếu cho những đoạn hay xuất hiện nhiều hơn thì sao?
@studio
- Giải thích ba phân phối hay bị gộp làm một: những dòng có trong bộ dữ liệu, hành vi sau khi đã ưu tiên, và những nơi policy thật sự ghé qua khi chạy.
- Tự tính: trung bình $0{,}8$ khi ưu tiên kết quả tốt, trung bình $0$ sau khi hiệu chỉnh ngược, và advantage $\pm0{,}5$ khi xếp hạng đúng rồi bị đảo.
- Lập phiếu thí nghiệm cho một lần cân lại dữ liệu: lấy mẫu theo đơn vị nào, ưu tiên theo điểm gì, loss nào dùng dữ liệu nào, đánh giá bằng return ra sao.
@body

[[0 meaning]]
.why Mọi phương pháp ở O2–O4 đều bảo policy "ở gần dữ liệu". Lời khuyên ấy chỉ tốt bằng chính dữ liệu. Bài này xem ta có thể đổi *tần suất* nhìn thấy từng phần dữ liệu ra sao, được gì, và chỗ nào thì vô tình dạy critic điều sai.
.learn
- Tính phân phối sau khi cân lại, và nói đúng nó giữ gì, đổi gì.
- Hiểu vì sao ưu tiên theo advantage thật thì cải thiện được hành vi, còn ưu tiên theo điểm ước lượng thì chưa chắc.
- Biết vì sao ODPR dùng dữ liệu ưu tiên cho policy nhưng vẫn dùng dữ liệu đều cho critic.
- Tính số mẫu hiệu dụng và để ý đơn vị lấy mẫu.
.pre O1–O4; F1/MT2/PG5 về kỳ vọng, hiệu chỉnh importance và cách lấy trung bình.
.next O7–O9; TM2/A2 về chọn dữ liệu và curriculum, MR9 về đánh giá độc lập.
[[/]]

"Ở gần dữ liệu" nghe rất an toàn. Nhưng hãy thử tưởng tượng bạn học nấu ăn từ một trăm video, trong đó mười video của đầu bếp giỏi và chín mươi video của người đang tập. Càng bám sát trung bình của một trăm video, bạn càng nấu giống người đang tập. Bộ quy tắc bảo thủ không sai, chỉ là nó đang bảo thủ quanh một tâm điểm không tốt.

:::key Giữ tập điểm, đổi trọng tâm
Khi mọi dòng dữ liệu vẫn có xác suất dương, ta chưa thêm hành động lạ nào. **Support**, tức tập những điểm có thể được lấy, giữ nguyên. Chỉ có **mật độ** thay đổi: chỗ này xuất hiện dày hơn, chỗ kia thưa đi. Đó là toàn bộ ý tưởng. Cũng chính vì nó đơn giản như vậy mà ta dễ gán thêm cho nó những điều nó không hứa, như "policy sẽ không làm việc lạ" hay "critic vẫn học đúng như cũ".
:::

## O6.1 | Hai phương pháp: ReD và ODPR

**ReD** (Return-based Data Rebalance, 2022) làm điều trực tiếp nhất: quỹ đạo nào có return cao thì các bước của nó được lấy mẫu nhiều hơn. Phần còn lại của thuật toán giữ nguyên. Các tác giả báo cáo chi phí gắn thêm nhỏ và kết quả benchmark tốt hơn trong thiết lập của họ.

**ODPR** (arXiv:2306.05412v3) đi thêm một bước. Bài báo phân tích xem ưu tiên dữ liệu làm hành vi tốt lên khi nào, rồi đề xuất hai biến thể: một dùng advantage (A), một dùng return (R). Nếu bạn tìm bài này, hãy để ý phiên bản v4 ở phần tóm tắt lại dùng tên OPER và kho mã sail-sg/OPER. Mục O6.9 sẽ gỡ chuyện tên gọi.

[[6 mathdeep]]
.name Xác suất lấy mẫu theo return, bản đơn giản với số mũ $\beta$
.read
- G_i :: Return của quỹ đạo chứa bước $i$. Mọi bước trong cùng một quỹ đạo nhận cùng một điểm.
- p_{\text{base}} :: Một mức nền dương, để cả quỹ đạo tệ nhất vẫn còn cơ hội xuất hiện. Bài báo đặt mức nền bằng $0$ ở nhiều tác vụ và $0{,}2$ ở AntMaze. Khi mức nền bằng $0$, dòng có return thấp nhất biến mất hẳn khỏi tập được lấy mẫu.
- \beta :: Mức ưu tiên. $\beta=0$ là lấy mẫu đều; $\beta$ càng lớn thì xác suất càng dồn về return cao.
.whole Lấy return, trừ đi return thấp nhất cho khỏi âm, cộng mức nền, nâng lên lũy thừa $\beta$, rồi chuẩn hóa.
.intuition Bạn vẫn giữ nguyên chồng sách, chỉ đọc cuốn hay nhiều lần hơn. Đọc lại nhiều lần không sinh ra cuốn sách mới.
.origin Lý thuyết cần điểm ưu tiên tăng theo advantage **thật** của hành động. Advantage thật thì không ai có, nên thực tế dùng return của cả quỹ đạo hoặc advantage ước lượng để thay thế.
[[/]]

:::warn Chữ "decoupled" trong ODPR
Tên đầy đủ của phương pháp có chữ "tách rời", và đó là phần đáng học nhất. Dữ liệu ưu tiên chỉ dùng cho phần **cải thiện và ràng buộc policy**. Phần **đánh giá**, tức là học critic, vẫn dùng dữ liệu lấy mẫu đều. Lý do nằm ở O6.6 và O6.7: ưu tiên theo kết quả có thể dạy critic những giá trị sai. Đây là lựa chọn thiết kế của ODPR, và khi đọc phương pháp khác, bạn nên hỏi lại từng loss đang dùng nguồn dữ liệu nào.
:::

[[8 viz]]
% id=rebalance
[[/]]

[[9 code]]
.title Từ return tới xác suất lấy mẫu
.prompt Bốn quỹ đạo có return $0,0,6,12$, mức nền $0{,}5$ và $\beta=1$. Hãy tính trọng số của từng quỹ đạo, chia cho tổng, rồi kiểm tra rằng không xác suất nào bằng $0$. Quỹ đạo tốt nhất được nhìn thấy nhiều gấp mấy lần quỹ đạo tệ nhất?
.explain Xác suất là $[0{,}025;\,0{,}025;\,0{,}325;\,0{,}625]$, vậy quỹ đạo tốt nhất xuất hiện gấp 25 lần quỹ đạo tệ nhất. Thử đặt mức nền bằng $0$: hai quỹ đạo đầu sẽ biến mất.
[[/]]

## O6.2 | Bảo thủ quanh cái gì?

Quay lại bếp nấu và thay bằng con số. Trong 10.000 mẫu, 10% đến từ người giỏi, hành động quanh $+1$, cũng là chỗ tốt nhất. 90% còn lại quanh $-0{,}5$. Một policy bắt chước sẽ nghe theo số đông.

Bây giờ ta giữ y nguyên 10.000 mẫu ấy nhưng lấy mẫu lại, mẫu có return cao được ưu tiên hơn. Không có hành động mới nào được tạo ra. Ràng buộc "ở gần dữ liệu" cũng giữ nguyên từng chữ, chỉ có tâm của nó dời đi. Bạn hãy chạy thử xem nó dời bao xa.

[[12 code]]
.title Cùng một bộ dữ liệu, hai cách lấy mẫu
.prompt So lấy mẫu đều với lấy mẫu theo trọng số $e^{5\,(\text{return}-\max)}$. Hãy đoán ba con số trước khi chạy: tỉ lệ mẫu tốt trong batch, hành động mà BC học được, và giá trị của hành động ấy (tốt nhất là $0$).
.explain Lấy mẫu đều cho 10% mẫu tốt, hành động $-0{,}357$, giá trị $-1{,}842$. Sau khi cân lại, 94% mẫu là mẫu tốt, hành động $0{,}917$, giá trị $-0{,}007$. Ví dụ này ưu ái việc cân lại, vì return ở đây gần như chỉ ra đúng ai là người giỏi. O6.7 cho thấy khi return có phần may rủi thì khác hẳn.
[[/]]

## O6.3 | Dồn mạnh quá thì còn lại mấy mẫu?

Kết quả ấy khiến ta muốn tăng $\beta$ lên mãi. Cái giá là sự đa dạng. Giả sử bạn dồn gần hết xác suất vào ba quỹ đạo tốt nhất. Mỗi batch vẫn đủ 256 dòng, nhưng chúng là bản sao của vài đoạn đường, và mô hình sẽ học thuộc đúng những đoạn đó. Người ta đo chuyện này bằng **số mẫu hiệu dụng**: trọng số càng lệch, con số ấy càng nhỏ, dù bộ dữ liệu trên đĩa vẫn to như cũ.

Phần bị bỏ rơi cũng có thứ đáng học. Một quỹ đạo thất bại ở phút cuối có thể chứa cách tránh vật cản rất khéo. Vì vậy các phương pháp thực tế thường dùng trọng số **mềm**, có giới hạn, hoặc ưu tiên theo advantage của từng bước thay vì return của cả quỹ đạo.

Nếu bạn nhớ Bài F1.6, ở đó ta cũng nhân trọng số cho mẫu, nhưng mục đích ngược lại. Importance sampling dùng trọng số để *giữ nguyên* kỳ vọng cũ khi lấy mẫu từ nơi khác. Còn ở đây ta cố ý *đổi* kỳ vọng.

[[15 anim]]
% scene=mixture id=anim-orl-data-1
.lens Bộ dữ liệu không thêm dòng nào. Hãy để ý tỉ lệ giữa các quỹ đạo trong mỗi batch thay đổi ra sao.
[[/]]

[[16 conceptlab]]
% model=importance id=orl-data-lab-2
.lens Kéo phân phối dữ liệu và phân phối mong muốn ra xa nhau. Trọng số hiệu chỉnh vẫn cho kỳ vọng đúng, nhưng bao nhiêu mẫu đang thật sự gánh kết quả?
[[/]]

## O6.4 | Bạn đã cân lại dữ liệu cho LLM rồi, có thể mà không biết

Rất nhiều quyết định khi huấn luyện LLM là cân lại dữ liệu dưới một cái tên khác:

- **Trộn nguồn cho SFT**: bao nhiêu phần code, bao nhiêu phần toán, bao nhiêu phần hội thoại. Tỉ lệ này ảnh hưởng mạnh tới năng lực cuối cùng.
- **Rejection sampling**: chỉ giữ câu đúng. Đây là cân lại dạng cứng, câu sai có trọng số bằng $0$ (Bài O2.4).
- **Chọn prompt cho RL**: bỏ bớt prompt đã thành thạo, tập trung vào vùng còn học được (Bài A1–A2, U6). Điểm ưu tiên ở đây là mức hữu ích của tín hiệu.

Cả ba cùng chung một rủi ro mà ta vừa thấy: dồn quá mạnh thì mô hình giỏi hẹp, và quên dần những gì ít được nhìn thấy.

## O6.5 | Con số 9,45 không phải điểm của policy

Ta tính tiếp ví dụ bốn quỹ đạo, vì ở đây có một cách đọc nhầm rất phổ biến. Return là $[0,0,6,12]$, mức nền $0{,}5$, $\beta=1$. Trọng số chưa chuẩn hóa là $[0{,}5;\,0{,}5;\,6{,}5;\,12{,}5]$, tổng $20$, xác suất $[0{,}025;\,0{,}025;\,0{,}325;\,0{,}625]$. Return trung bình của dữ liệu tăng từ $4{,}5$ lên $0{,}325\times6+0{,}625\times12=9{,}45$.

Tăng hơn gấp đôi! Nhưng *cái gì* tăng? Đó là điểm trung bình của những thứ bạn chọn cho mô hình đọc, chưa phải điểm của mô hình. Policy còn phải học được từ chúng, rồi tự đi tới những trạng thái do chính nó dẫn tới. Đọc $9{,}45$ thành "policy đã tốt lên" cũng như khoe điểm trung bình của lớp chuyên khi bạn vừa chuyển vào đó.

Chữ "giữ support" cũng cần đọc kỹ. Dòng có xác suất $0{,}025$ vẫn *có thể* được chọn, nhưng trong một batch tám lần rút độc lập, xác suất nó vắng mặt là $0{,}975^8\approx0{,}817$. Đa số các batch không hề nhìn thấy nó.

Cuối cùng là một câu hỏi để tự kiểm tra. Bạn lấy mẫu theo phân phối ưu tiên $q$, nhưng rồi thấy áy náy vì lệch, nên nhân mỗi loss với $p/q$ cho đúng. Kết quả là gì? Trong kỳ vọng, bạn trở về đúng phân phối gốc $p$, và công cân lại coi như bỏ. Cân lại dữ liệu là *cố ý* đổi mục tiêu huấn luyện, và khi báo cáo nên nói thẳng như vậy, kèm return đo riêng, độ đa dạng và số mẫu hiệu dụng.

## O6.6 | Cân lại làm đổi nhiều thứ hơn bạn định đổi

Bạn chỉ định cho hành động tốt xuất hiện nhiều hơn. Hãy xem công thức có làm đúng chừng ấy không. Dữ liệu gốc có phân phối $p(s,a,r,s')$. Nhân với trọng số $w(s,a)>0$ rồi chuẩn hóa:

$$q(s,a,r,s')=\frac{p(s,a,r,s')\,w(s,a)}{\mathbb{E}_p[w]},\qquad \beta_w(a\mid s)=\frac{\beta(a\mid s)\,w(s,a)}{\mathbb{E}_\beta[w\mid s]}$$

Vế phải là hành vi mới tại mỗi trạng thái, đúng ý ta muốn. Nhưng tần suất các *trạng thái* cũng đổi theo: trạng thái nào có trọng số trung bình cao sẽ xuất hiện nhiều hơn. Tần suất ấy là kết quả của việc ta chọn dòng, không phải nơi mà $\beta_w$ sẽ ghé qua nếu được thả vào môi trường.

Chuyện nghiêm trọng hơn xảy ra khi trọng số phụ thuộc vào *kết quả*, như reward nhận được hay return của cả quỹ đạo. Lúc này ngay cả phân phối của $(r,s')$ khi đã biết $(s,a)$ cũng bị bóp méo: cùng một hành động, những lần gặp may được giữ lại nhiều hơn. Policy chỉ học *nên làm gì* nên còn chịu được. Critic thì học *làm việc đó đáng giá bao nhiêu*, và nó vừa được cho xem một thế giới may mắn hơn thật.

## O6.7 | Một đồng xu công bằng bỗng thành có lãi

Con số sẽ cho thấy độ méo ấy lớn cỡ nào. Có một hành động trả $+1$ hoặc $-1$, mỗi khả năng $0{,}5$. Giá trị thật là $0$. Ta gán trọng số $9$ cho lần thắng, $1$ cho lần thua. Sau khi cân lại, lần thắng chiếm $0{,}9$, lần thua chiếm $0{,}1$, và trung bình là $0{,}9-0{,}1=0{,}8$.

Không có dòng dữ liệu giả nào, không có hành động lạ nào, thế mà critic học bằng sai số bình phương trên dữ liệu này sẽ tin rằng đồng xu công bằng có lãi $0{,}8$ mỗi lần tung. Nhân lại với $p/q$ thì trung bình về đúng $0$, nhưng như O6.5 đã nói, khi ấy ta cũng mất luôn sự ưu tiên.

Giờ bạn thấy vì sao ODPR tách đôi. Cho critic dữ liệu đều để nó thấy đủ cả thắng lẫn thua. Cho policy dữ liệu ưu tiên để nó bám quanh hành vi tốt. Mỗi loss nhận loại dữ liệu hợp với câu hỏi của nó. Đây là một lựa chọn hợp lý, và bạn vẫn cần thử nó trên bài toán của mình.

[[29 conceptlab]]
% model=resampling id=orl-data-lab-1
.lens Tăng trọng số cho kết quả dương và nhìn trung bình của dữ liệu trôi khỏi giá trị thật. Bật hiệu chỉnh ngược lại: cái gì trở về, cái gì mất đi?
[[/]]

## O6.8 | Khi nào thì ưu tiên chắc chắn có lợi?

Sau từng ấy cảnh báo, ta cần một tin tốt có chứng minh. Đứng ở một trạng thái, gọi $A$ là advantage thật của hành động so với behavior policy $\beta$. Theo định nghĩa, $\mathbb{E}_\beta[A]=0$. Giả sử trọng số $w(A)$ không âm, có trung bình dương, và *không giảm* theo $A$. Advantage trung bình của hành vi mới là

$$\mathbb{E}_{\beta_w}[A]=\frac{\mathbb{E}_\beta[wA]}{\mathbb{E}_\beta[w]}=\frac{\operatorname{Cov}_\beta(w(A),A)}{\mathbb{E}_\beta[w]}\ge0$$

Vì sao hiệp phương sai không âm? Rút hai hành động độc lập với advantage $A$ và $A'$. Khi đó $2\operatorname{Cov}=\mathbb{E}[(w(A)-w(A'))(A-A')]$. Trọng số không giảm, nên hai thừa số luôn cùng dấu, và tích không bao giờ âm. Kết hợp với đẳng thức chênh lệch hiệu năng (performance difference), ta được: hành vi sau khi ưu tiên không tệ hơn hành vi cũ. Muốn tốt hơn *hẳn*, phải có những trạng thái mà nó thật sự ghé qua và ở đó advantage trung bình dương.

Thử với hai hành động có advantage $-1$ và $+1$, xuất hiện đều nhau. Trọng số $1$ và $3$ cho xác suất $(0{,}25;\,0{,}75)$, advantage trung bình $0{,}5$. Giờ giả sử critic ước lượng nhầm và đảo thứ hạng, trọng số thành $3$ và $1$. Advantage thật trung bình là $-0{,}5$: ta vừa cần mẫn dồn dữ liệu về phía tệ hơn. Định lý đứng vững nhờ hai chữ "advantage *thật*". Return trung bình của dữ liệu sau khi cân lại không cho biết thứ hạng của bạn có đúng hay không.

## O6.9 | ReD, ODPR, OPER: đọc đúng phiên bản

Khi đi tìm mã để chạy, bạn sẽ gặp ba cái tên và dễ lẫn. ReD là phương pháp ưu tiên theo return trong bài báo năm 2022. ODPR là tên trong bản arXiv:2306.05412v3. Bản v4 của chính bài ấy đổi tên thành OPER ở phần tóm tắt và trỏ tới kho sail-sg/OPER, trong khi thân bài HTML vẫn còn các đề mục ghi ODPR. Vì thế hãy ghi số phiên bản mỗi khi trích dẫn, và đừng mặc định mã trong kho khớp với công thức bạn đang đọc.

Trong phần phương pháp, ưu tiên theo advantage thật là công cụ của lý thuyết. Bản thực hành thay nó bằng advantage ước lượng từ sai số TD một bước, hoặc bằng return của quỹ đạo. Khi đối chiếu, để ý cả hệ số $\gamma$, cờ kết thúc và cách chuẩn hóa reward. Nếu một công thức in thiếu $\gamma$, hãy xem mã trước khi chép.

Công thức của bài này cũng khác bản gốc một chút. Theo phương trình 8 của v3, ODPR-R dùng trọng số tỉ lệ với $(G-G_{\min})/(G_{\max}-G_{\min})+p_{\text{base}}$, tức là chia return về khoảng $[0,1]$ rồi mới cộng mức nền. Bản của ta cộng mức nền vào return thô rồi lấy mũ $\beta$, cho dễ thấy hiện tượng dồn xác suất. Khác biệt này có hậu quả: với bản thô, nhân mọi return lên mười lần thì mức nền yếu đi mười lần so với phần còn lại, và xác suất thay đổi. Còn với bản của ODPR, nhớ xử lý trường hợp mọi return bằng nhau, vì khi đó mẫu số bằng $0$.

## O6.10 | Lấy mẫu theo quỹ đạo hay theo bước?

Ngay cả khi chưa ưu tiên gì, bạn đã chọn một kiểu cân rồi mà có thể không biết. Cho hai quỹ đạo dài $1$ và $9$ bước. Chọn đều trên các *bước* thì quỹ đạo dài chiếm $0{,}9$. Chọn đều quỹ đạo trước rồi chọn bước sau thì mỗi quỹ đạo chiếm $0{,}5$. Cùng gọi là "lấy mẫu đều", hai cách khác nhau tới mức ấy. Hãy ghi rõ đơn vị trước khi so return của hai phương pháp.

Khi báo cáo số mẫu hiệu dụng, công thức hay dùng là $(\sum w)^2/\sum w^2$. Với bốn trọng số của O6.5, nó cho $400/199\approx2{,}01$: bốn quỹ đạo, nhưng chỉ còn sức nặng của khoảng hai. Con số này đo mức *tập trung* của trọng số. Nó không biết những dòng ấy có độc lập với nhau hay không. Một episode được đọc lại một trăm lần vẫn chỉ là một lần trải nghiệm. Và nhớ rằng trọng số bằng $0$ là xóa hẳn, trong khi mức nền rất nhỏ thì trên lý thuyết vẫn giữ, còn trong một lần huấn luyện hữu hạn thì gần như xóa.

## O6.11 | Làm một thí nghiệm cân dữ liệu cho tử tế

Muốn nói "cân lại dữ liệu giúp được", bạn phải chắc rằng chỉ có dữ liệu thay đổi. Giữ nguyên cách chia tập, trọng số khởi tạo, ngân sách và bộ đánh giá. Đổi duy nhất cách ưu tiên, hoặc duy nhất việc loss nào dùng nguồn nào. Nếu cùng lúc bạn vừa lọc, vừa đổi loss của policy, vừa đổi target, thì phần cải thiện không thuộc về riêng ai. Bên cạnh return đo riêng, hãy báo tỉ lệ thật mà từng nguồn đã được dùng, phần dữ liệu gần như bị bỏ, độ đa dạng và số mẫu hiệu dụng.

Với LLM, danh sách ấy dùng được gần như nguyên vẹn khi bạn trộn prompt, lọc theo điểm hay đổi cách chia loss theo token. Riêng chứng minh ở O6.8 thì đừng mang theo, vì nó nói về behavior policy trong một MDP. [MT2](lesson:mt-data-mixtures) và [PG5](lesson:pg-weighting) bàn tiếp chuyện trộn và cân, còn [TM2](lesson:tm-selection-bias) nói kỹ về thiên lệch khi chọn dữ liệu.

[[44 code]]
.title O6 · Đồng xu có lãi và thứ hạng bị đảo
.prompt Tính tay ba kết quả: trung bình của đồng xu $\pm1$ sau khi gán trọng số $9$ và $1$; trung bình ấy sau khi nhân lại $p/q$; và advantage thật của hành vi mới khi trọng số là $(1;\,3)$, rồi $(3;\,1)$.
.explain Kết quả là $0{,}8$; rồi $0$; rồi $+0{,}5$ và $-0{,}5$. Hai con số cuối dùng cùng một mức ưu tiên, chỉ khác là thứ hạng đúng hay sai. Mọi giá trị ở đây tính chính xác từ xác suất, không cần sinh dữ liệu.
[[/]]

[[45 summary]]
.items
- Cân lại dữ liệu đổi tần suất, không thêm hành động mới. Khi mọi trọng số dương, tập các dòng có thể lấy được giữ nguyên, nhưng một batch vẫn có thể không thấy dòng hiếm.
- Nếu trọng số phụ thuộc kết quả, critic sẽ học trên một thế giới may mắn hơn thật. Vì vậy ODPR giữ dữ liệu đều cho critic.
- Ưu tiên theo advantage thật thì hành vi không tệ đi. Ưu tiên theo điểm ước lượng bị đảo hạng thì có thể tệ đi thật.
- Return trung bình của dữ liệu đã cân không phải return của policy. Hãy đo riêng.
- Ghi rõ đơn vị lấy mẫu, nguồn dữ liệu của từng loss, số mẫu hiệu dụng và phiên bản của phương pháp.
[[/]]

[[46 reflist]]
[[/]]

[[47 quiz]]
.qs
Q: Mọi dòng dữ liệu đều có trọng số dương. Điều gì chắc chắn được giữ?
A) Return của mọi policy
B) Policy khi chạy sẽ không làm việc lạ
*C) Tập các dòng có thể được lấy mẫu
D) Tần suất ghé thăm các trạng thái
E: Chỉ có khả năng xuất hiện là được giữ. Tần suất thì đổi, một batch cụ thể có thể thiếu dòng hiếm, và policy khi chạy là chuyện khác nữa.

Q: Trọng số phụ thuộc vào reward đã nhận được. Điều gì có thể xảy ra?
A) Không có gì đổi ngoài thứ tự các dòng
B) Chỉ thời gian chạy thay đổi
C) Sinh ra dữ liệu thật mới
*D) Phân phối reward của cùng một hành động bị lệch đi
E: Những lần may mắn được giữ lại nhiều hơn. Critic học từ dữ liệu ấy sẽ tưởng hành động tốt hơn thật.

Q: Lập luận "ưu tiên thì hành vi không tệ đi" cần điều kiện gì?
*A) Trọng số không giảm theo advantage thật
B) Trọng số theo return bất kỳ
C) Có nhiều dòng trùng nhau
D) Loss huấn luyện thấp
E: Khi trọng số và advantage cùng tăng, hiệp phương sai của chúng không âm. Điểm ước lượng có thể đảo thứ hạng, và khi đó lập luận không còn đứng.

Q: Chữ "tách rời" trong ODPR nghĩa là gì?
A) Chạy trên hai GPU riêng
*B) Dữ liệu ưu tiên cho policy, dữ liệu đều cho critic
C) Bỏ hẳn critic
D) Mọi loss đều được hiệu chỉnh importance
E: Policy cần bám quanh hành vi tốt, còn critic cần thấy cả lần thắng lẫn lần thua để ước lượng đúng giá trị.

Q: Số mẫu hiệu dụng tính từ trọng số có phải là số quỹ đạo độc lập không?
A) Luôn đúng
B) Đúng nếu mọi trọng số dương
*C) Không, nó chỉ đo mức tập trung của trọng số
D) Đúng nếu tổng trọng số bằng 1
E: Công thức chỉ nhìn các trọng số. Nó không biết các dòng có đến từ cùng một episode hay không, và cũng không biết chúng có phủ hết bài toán.

Q: Đồng xu trả $+1$ hoặc $-1$ đều nhau. Gán trọng số $9$ cho lần thắng, $1$ cho lần thua. Trung bình của dữ liệu mới là bao nhiêu?
*A) $0{,}8$
B) $0$
C) $1$
D) $-0{,}8$
E: Lần thắng chiếm $9/10$, lần thua chiếm $1/10$, nên trung bình là $0{,}9-0{,}1$. Giá trị thật vẫn là $0$.

Q: Hai hành động có advantage thật $-1$ và $+1$, xuất hiện đều nhau, trọng số $1$ và $3$. Advantage trung bình của hành vi mới là bao nhiêu?
A) $-0{,}5$
*B) $0{,}5$
C) $0$
D) $1$
E: Xác suất mới là $0{,}25$ và $0{,}75$, nên trung bình là $-0{,}25+0{,}75$. Đảo hai trọng số thì được $-0{,}5$.

Q: Hai quỹ đạo dài $1$ và $9$ bước. Lấy mẫu đều trên các bước thì mỗi quỹ đạo chiếm bao nhiêu?
A) $0{,}5$ và $0{,}5$
B) $1$ và $9$
*C) $0{,}1$ và $0{,}9$
D) $1$ và $1$
E: Quỹ đạo dài góp chín trong mười bước. Muốn hai quỹ đạo ngang nhau, bạn phải chọn quỹ đạo trước rồi mới chọn bước.
[[/]]
