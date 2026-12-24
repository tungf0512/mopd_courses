@lesson po-online-iterative | PO2 | Preference Optimization Trực Tuyến: Cặp Có Ích, Judge Lệch & Vòng Lặp Khuếch Đại
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.formula.ul.p.h3.p.formula.p.anim.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Học từ sở thích theo vòng lặp: khi nào giỏi lên, khi nào lệch dần
@short
Online DPO và judge bị lệch
@lede
Cho mô hình tự viết câu trả lời, nhờ một giám khảo chọn câu hay hơn, học theo, rồi lặp lại. Cách này sửa được những lỗi vừa mới xuất hiện. Nhưng nếu giám khảo hơi lệch thì sau vài vòng, chuyện gì sẽ xảy ra?
@studio
- Một bạn cứ làm đi làm lại đề thi năm ngoái và thắc mắc vì sao điểm không tăng nữa. Hãy dùng câu chuyện đó để giải thích vì sao dữ liệu cũ không sửa được lỗi mới của mô hình.
- Tự suy ra $p'=p^2+2p(1-p)a$ từ việc rút hai câu. Sau đó tìm những giá trị $p$ đứng yên sau một vòng, và xem câu trả lời thay đổi thế nào theo $a$.
- Lên kế hoạch chạy ba vòng online DPO: khi nào thì dừng, lấy đâu ra tập câu để kiểm tra judge, và cho phép mô hình đi xa mô hình gốc bao nhiêu tính theo KL?
@body

[[0 meaning]]
.why Bộ dữ liệu sở thích thu một lần sẽ cũ đi ngay khi mô hình bắt đầu học. Để mô hình hiện tại tự sinh cặp mới thì dữ liệu luôn bám sát lỗi hiện tại, nhưng mọi thiên lệch của judge cũng được chép lại qua từng vòng. Bài này cho bạn vài phép tính ngắn để biết mình đang ở phía nào.
.learn
- Tính xác suất để một cặp câu trả lời thật sự dạy được điều gì đó.
- Theo dõi tỉ lệ câu đạt qua các vòng khi judge đúng $100\%$, $50\%$ hoặc $40\%$.
- Giải thích vì sao tham chiếu di động khiến hệ số phạt KL yếu dần theo số vòng.
.pre PO1; HF5 về cách lựa chọn và HF6 về AI làm giám khảo.
.next OD2 bàn về dữ liệu thu theo vòng, SI2 về tự huấn luyện.
[[/]]

## PO2.1 | Dữ liệu cũ chỉ dạy sửa lỗi cũ

Giả sử bạn huấn luyện DPO trên các cặp câu do mô hình tháng trước sinh ra. Sau vài trăm bước, những lỗi có trong dữ liệu gần như biến mất. Rồi một kiểu lỗi khác xuất hiện, chẳng hạn mô hình bắt đầu trả lời dài dòng. Bạn lục lại dữ liệu và không thấy cặp nào nhắc tới chuyện đó. Chạy thêm vài epoch nữa thì mô hình chỉ càng chắc chắn về những điều nó đã biết, giống một học sinh làm lại mãi đề năm ngoái.

Muốn sửa lỗi hôm nay thì phải có ví dụ của hôm nay. Vòng lặp trực tuyến làm đúng việc đó: để **mô hình hiện tại** sinh ra các câu trả lời, nhờ người hoặc một mô hình làm giám khảo (gọi là judge) chọn câu hay hơn, cập nhật mô hình, rồi lặp lại. Nếu bạn đã học [OPD](lesson:opd), bạn sẽ nhận ra cùng một ý: phản hồi phải nằm ở nơi mô hình đang thật sự đi tới.

[[4 anim]]
% scene=judgeloop id=anim-po-online-iterative-1
.lens Đổi độ chính xác của judge. Có một mốc mà ở dưới nó, càng lặp mô hình càng tệ. Bạn thử tìm xem mốc đó ở đâu.
[[/]]

## PO2.2 | Không phải cặp nào cũng dạy được điều gì

Mỗi vòng ta sinh rất nhiều cặp, nhưng bao nhiêu cặp trong số đó có ích? Để tính được, ta đơn giản hóa: mỗi câu trả lời hoặc *đạt* hoặc *không đạt*, và mô hình sinh ra câu đạt với xác suất $p$. Rút hai câu độc lập. Nếu cả hai cùng đạt hoặc cùng hỏng thì judge chẳng có gì để phân biệt. Cặp chỉ có ích khi một câu đạt và một câu không. Có hai thứ tự để chuyện đó xảy ra, mỗi thứ tự có xác suất $p(1-p)$, nên:

[[7 formula]]
% công thức (giữ nguyên): P(\text{cặp có ích})=2p(1-p)
.cap Xác suất câu đầu đạt, câu sau hỏng, cộng với trường hợp ngược lại.
[[/]]

Với $p=0{,}5$, một nửa số cặp có ích. Với $p=0{,}95$ chỉ còn $9{,}5\%$, và với $p=0{,}02$ chỉ còn $3{,}9\%$. Prompt quá dễ hay quá khó đều gần như không dạy được gì, dù bạn vẫn trả đủ tiền sinh câu và tiền chấm.

Rút nhiều câu hơn cho mỗi prompt thì sao? Có đỡ hơn. Một nhóm $N$ câu dùng được nếu trong đó có ít nhất một câu đạt và ít nhất một câu hỏng. Ta lấy 1 trừ đi hai trường hợp vô ích, tức là tất cả cùng đạt hoặc tất cả cùng hỏng. Với $p=0{,}95$ và $N=8$, kết quả là $1-0{,}95^8-0{,}05^8\approx0{,}337$. Từ $9{,}5\%$ lên khoảng một phần ba là đáng kể, nhưng bạn phải sinh gấp bốn lần số câu. [Cách chọn nhóm trong GRPO](lesson:gr-group-design) cũng dựa trên đúng phép tính này. Bài học chung là hãy chọn prompt vừa sức trước khi nghĩ tới việc sinh thêm.

## PO2.3 | Vòng lặp khuếch đại điều judge tin

Giờ đến câu hỏi ở đầu bài: judge không hoàn hảo thì sao? Ta xét một vòng thật đơn giản. Rút hai câu, judge chọn một, rồi mô hình học để bắt chước hoàn hảo câu được chọn. Gọi $a$ là xác suất judge chọn đúng khi hai câu khác nhau.

Tỉ lệ câu đạt ở vòng sau, ký hiệu $p'$, đến từ hai nguồn. Hoặc cả hai câu cùng đạt, xác suất $p^2$, khi đó chọn câu nào cũng được. Hoặc hai câu khác nhau, xác suất $2p(1-p)$, và judge phải chọn đúng. Cộng lại:

[[11 formula]]
% công thức (giữ nguyên): p'=p^2+2p(1-p)\,a
.cap Số hạng đầu là phần chắc ăn, số hạng sau là phần phụ thuộc vào judge.
[[/]]

Bắt đầu từ $p=0{,}2$ và thử ba vị giám khảo:

- Judge hoàn hảo, $a=1$: tỉ lệ đạt đi $0{,}2\to0{,}36\to0{,}590\to0{,}832\to0{,}972$. Bốn vòng là gần xong.
- Judge tung đồng xu, $a=0{,}5$: thay vào công thức ta được $p'=p$. Lặp bao nhiêu vòng cũng đứng yên, chỉ tốn tiền.
- Judge hơi lệch, $a=0{,}4$: $0{,}2\to0{,}168$. **Vòng lặp làm mô hình tệ đi**, và mỗi vòng sau lại tệ thêm.

Cùng một cơ chế vừa giúp mô hình tiến bộ nhanh, vừa có thể làm nó hỏng nhanh. Nếu judge thích câu dài, độ dài sẽ tăng ở mỗi vòng. Với một bộ dữ liệu cố định, thiên lệch ấy chỉ tác động một lần, còn trong vòng lặp nó được nhân lên. Vì vậy bạn cần một tập kiểm định nhỏ do người chấm, và sau mỗi vòng phải đo lại **độ chính xác của judge trên các câu mới**. Một judge từng chấm tốt câu của mô hình cũ vẫn có thể chấm kém câu của mô hình mới, vì câu bây giờ đã khác.

## PO2.4 | Tham chiếu đứng yên hay đi theo?

Còn một lựa chọn nữa mà người ta hay bỏ qua vì trông như chi tiết kỹ thuật. DPO luôn có một mô hình tham chiếu để giữ mô hình đang học không đi quá xa. Khi lặp nhiều vòng, tham chiếu nên là mô hình gốc hay là mô hình của vòng trước?

Xét bài toán lý tưởng với reward $r$ và hệ số phạt KL là $\beta$. Nghiệm của một vòng là lấy tham chiếu nhân với $\exp(r/\beta)$ rồi chuẩn hóa. Nếu tham chiếu luôn là mô hình gốc $\pi_0$ thì giải lại bao nhiêu lần cũng ra cùng một nghiệm. Nếu sau mỗi vòng ta lấy nghiệm vừa tìm được làm tham chiếu mới, các hệ số nhân sẽ dồn lại. Sau $T$ vòng:

[[16 formula]]
% công thức (giữ nguyên): \pi_T(y)\propto \pi_0(y)\exp\!\left(\frac{T\,r(y)}{\beta}\right)
.cap Mỗi vòng nhân thêm một lần $\exp(r/\beta)$, nên $T$ vòng đưa $T$ lên số mũ.
[[/]]

So với nghiệm một vòng, đây đúng là nghiệm của bài toán gốc nhưng với hệ số phạt chỉ còn $\beta/T$. Mười vòng với $\beta=1$ tương đương một lần tối ưu với $\beta=0{,}1$. Từng bước chân trông rất thận trọng, còn tổng quãng đường thì không. Vì vậy khi báo cáo, hãy ghi KL tới **mô hình gốc**, đừng chỉ ghi KL của từng vòng.

[[18 anim]]
% scene=bestofn id=anim-po-online-iterative-2
.lens Sinh nhiều câu hơn rồi giữ câu điểm cao nhất. Để ý xem điểm tăng nhanh hay chậm so với số câu bạn phải trả tiền.
[[/]]

## PO2.5 | Giữ lại bao nhiêu dữ liệu cũ?

Nếu mỗi vòng vứt hết dữ liệu cũ, mô hình có thể quên những lỗi đã sửa. Nếu giữ tất cả, dữ liệu mới bị loãng dần. Một cách thường dùng là cửa sổ trượt: giữ vài vòng gần nhất, cộng thêm một phần cố định gồm các cặp do người chấm. Với mỗi cặp, hãy lưu checkpoint đã sinh ra nó, phiên bản judge, prompt và thời điểm. Thiếu những thông tin này, khi biểu đồ đi lên bạn sẽ không biết mô hình giỏi hơn hay chỉ là judge đã đổi.

Có một trường hợp cần để ý riêng: cùng một mô hình vừa viết vừa tự chấm, như trong Self-Rewarding Language Models. Lúc đó sai lầm của người viết và người chấm có thể trùng nhau. Một câu sai mà mô hình tin là đúng sẽ được chính nó thưởng, và không ai trong vòng lặp nhận ra. Muốn phát hiện thì phải có một nguồn đánh giá độc lập từ bên ngoài.

## PO2.6 | Biết dừng đúng lúc

Vòng lặp không tự biết dừng, nên bạn hãy đặt điều kiện trước khi chạy. Dừng khi điểm trên tập kiểm định do người chấm không tăng trong hai vòng liên tiếp, khi độ chính xác của judge trên câu mới xuống dưới ngưỡng đã định, hoặc khi KL tới mô hình gốc vượt ngân sách. Điểm do judge chấm vẫn tăng thì chưa phải lý do để chạy tiếp, vì đó chính là thứ mô hình đang học cách làm hài lòng. Để biết vòng lặp có đáng công hay không, hãy so nó với một lần DPO duy nhất dùng cùng tổng số nhãn và cùng tổng chi phí sinh câu.

Khi trình bày kết quả, bạn chỉ cần một biểu đồ với ba đường theo số vòng: điểm judge, điểm người chấm và KL tới mô hình gốc. Nếu đường thứ nhất vẫn đi lên mà đường thứ hai đã nằm ngang, mô hình không còn học điều bạn muốn nữa. Nó đang học thói quen của judge.

[[25 code]]
.title PO2 · Cặp có ích và ba vị giám khảo
.prompt Trước khi mở lời giải, hãy tính tay tỉ lệ cặp có ích với $p=0{,}95$ và $p$ sau một vòng khi judge đúng $40\%$. Sau đó đổi $a$ thành một giá trị khác và đoán xem mô hình sẽ đi lên hay đi xuống.
.explain Đoạn mã tính tỉ lệ cặp có ích, chạy vòng lặp với ba mức chính xác của judge, rồi kiểm tra rằng mười vòng tham chiếu di động với $\beta=1$ trùng với một lần tối ưu $\beta=0{,}1$. Đây là các con số tự đặt để thử công thức, chưa phải kết quả đo trên mô hình thật.
[[/]]

[[26 conceptlab]]
% model=bradley id=clab-po-online-iterative
.lens Mỗi vòng ta lại hỏi judge câu nào hay hơn. Mô hình Bradley–Terry đổi chênh lệch điểm thành xác suất judge chọn: hãy xem chênh lệch phải lớn cỡ nào thì judge mới gần như chắc chắn.
[[/]]

[[27 summary]]
.items
- Một cặp chỉ có ích khi hai câu khác nhau về chất lượng, nên prompt quá dễ hoặc quá khó dạy được rất ít.
- Nếu judge chọn đúng dưới $50\%$ số cặp khác nhau, mỗi vòng lặp làm mô hình tệ thêm.
- Cập nhật tham chiếu sau mỗi vòng thì $T$ vòng tương đương hệ số phạt $\beta/T$. Hãy đo KL tới mô hình gốc.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Mô hình trả lời đạt với xác suất $p=0{,}95$. Rút hai câu, xác suất được một cặp có ích là bao nhiêu?
A) $95\%$
B) $50\%$
*C) $9{,}5\%$
D) $90{,}25\%$
E: Cần một câu đạt và một câu hỏng, theo hai thứ tự: $2\times0{,}95\times0{,}05=0{,}095$. Còn $90{,}25\%$ là xác suất cả hai câu cùng đạt.

Q: Judge chỉ chọn đúng $50\%$ khi hai câu khác nhau. Chạy nhiều vòng thì tỉ lệ câu đạt ra sao?
*A) Giữ nguyên
B) Tăng chậm
C) Tiến về 1
D) Tiến về 0
E: Thay $a=0{,}5$ vào công thức: $p^2+2p(1-p)\times0{,}5=p$. Judge tung đồng xu không đưa thêm thông tin nào vào vòng lặp.

Q: Bắt đầu từ $p=0{,}2$ với judge đúng $40\%$. Sau một vòng, $p$ bằng bao nhiêu?
A) $0{,}36$
B) $0{,}2$
C) $0{,}24$
*D) $0{,}168$
E: $p^2=0{,}04$ và $2p(1-p)=0{,}32$, nên $p'=0{,}04+0{,}32\times0{,}4=0{,}168$. Mô hình tệ hơn lúc đầu.

Q: Chạy 10 vòng với $\beta=1$, mỗi vòng lấy mô hình vừa học làm tham chiếu mới. Cách này tương đương $\beta$ nào nếu chỉ tối ưu một lần từ mô hình gốc?
A) $10$
*B) $0{,}1$
C) $1$
D) $0{,}5$
E: Mười hệ số $\exp(r)$ nhân lại thành $\exp(10r)=\exp(r/0{,}1)$. Hình phạt thật sự chỉ còn một phần mười.

Q: Dấu hiệu nào cho thấy nên dừng vòng lặp?
A) Điểm do judge chấm vẫn đang tăng
B) Loss vẫn còn giảm
*C) Judge chấm các câu mới kém chính xác, dưới ngưỡng đã đặt
D) Độ dài câu trả lời ổn định
E: Vòng lặp chỉ tốt khi judge còn đáng tin. Điểm judge tăng thì không nói được gì, vì đó là thứ đang được tối ưu.

Q: Vì sao nên lưu phiên bản judge cho từng cặp?
*A) Để phân biệt mô hình giỏi lên với việc judge đã thay đổi
B) Để giảm bộ nhớ khi huấn luyện
C) Để không cần giữ mô hình gốc nữa
D) Để sinh được nhiều câu hơn mỗi prompt
E: Hai nguyên nhân này tạo ra cùng một đường đi lên trên biểu đồ. Không có phiên bản judge thì bạn không tách được chúng.
[[/]]
