@lesson sa-unlearning | SA4 | Unlearning: Bắt Mô Hình Quên Một Thứ
@sig meaning.h3.p.p.ul.p.anim.h3.p.p.p.h3.p.p.p.p.h3.p.p.p.p.formula.p.h3.p.p.formula.p.p.p.h3.p.p.p.anim.h3.p.p.p.h3.p.p.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Unlearning: bắt mô hình quên một thứ
@short
Unlearning: bắt mô hình quên
@lede
Một mô hình trả lời đúng 0% câu trắc nghiệm bốn đáp án là mô hình vẫn nhận ra đáp án để mà né. Vậy quên thật trông như thế nào, và làm sao kiểm tra?
@studio
- Giải thích cho một người không học máy vì sao không thể xóa một địa chỉ khỏi mô hình như xóa một dòng trong bảng tính.
- Bắt đầu từ logit $2,1,0,0$, tự tính lại một bước gradient ascent với bước học $0{,}5$. Đà Nẵng nhận bao nhiêu phần khối xác suất bị mất?
- Công ty của bạn nhận yêu cầu xóa dữ liệu của một khách hàng. Viết phiếu kiểm tra gồm ba trục, nói rõ bạn so với mốc nào khi không có bản huấn luyện lại.
@body

[[0 meaning]]
.why Sẽ có ngày ai đó yêu cầu bạn xóa một thứ khỏi mô hình đã huấn luyện xong. Đẩy điểm của thứ ấy xuống thì dễ. Khó hơn là không làm hỏng phần còn lại, và chỉ ra được rằng nó đã mất thật chứ không chỉ bị che đi.
.learn
- Tính tay một bước gradient ascent trên softmax và chỉ ra khối xác suất chạy đi đâu.
- Giải thích vì sao NPO tự nhẹ tay còn gradient ascent thì không, từ trọng số trong gradient.
- Thiết kế phép kiểm tra ba trục: quên tới đâu, còn dùng được tới đâu, dạy lại có nhớ ra không.
.pre DP1 và DP2 về lực đẩy của DPO, bài 4 về forward KL, MT3 về hai việc giành một tham số.
.next SA5 dùng lại phép dội sang câu hàng xóm để giải thích vì sao fine-tune làm mòn sự an toàn.
[[/]]

## SA4.1 | Xóa một dòng trong trí nhớ

Một người viết thư cho bạn: "Mô hình của các anh đọc vanh vách địa chỉ nhà tôi. Hãy xóa đi." Nếu địa chỉ ấy nằm trong cơ sở dữ liệu, bạn xóa một dòng là xong. Trong mô hình thì không có dòng nào để xóa. Địa chỉ đã tan vào hàng tỉ trọng số, chung chỗ với bao nhiêu thứ khác.

Việc bắt mô hình quên một phần dữ liệu đã học gọi là **unlearning**. Người ta cần nó vì ba lý do:

- **Quyền riêng tư.** Chủ nhân của thông tin muốn rút lại.
- **Bản quyền.** Mô hình thuộc cả đoạn dài của một cuốn sách.
- **Kiến thức nguy hiểm.** Mô hình biết những điều có thể giúp kẻ xấu. Dạy nó từ chối là một lớp chắn, nhưng lớp ấy có thể bị vượt ([SA1](lesson:sa-red-teaming), [SA2](lesson:sa-refusal)).

Từ đây ta gọi phần muốn bỏ là *tập cần quên*, phần muốn giữ nguyên là *tập cần giữ*.

[[6 anim]]
% scene=sa4push id=anim-sa-unlearning-1
.lens Ta chỉ đẩy ở câu bên trái, vậy mà hãy nhìn cột Huế ở câu bên phải, rồi nhìn thanh lực đẩy phía dưới xem nó có chịu ngắn lại không.
[[/]]

## SA4.2 | Đích đến không phải là 0

Thế nào là quên xong? Là khi mô hình cư xử như thể **chưa từng đọc** tập cần quên. Muốn có đúng mô hình ấy thì bỏ dữ liệu đó ra rồi huấn luyện lại từ đầu. Đây là chuẩn vàng.

Với LLM thì gần như không ai làm nổi. Nhóm [Who's Harry Potter](https://arxiv.org/abs/2310.02238) nhắc rằng Llama2-7b tốn hơn 184.000 giờ GPU để huấn luyện, còn cách làm quên gần đúng của họ tốn khoảng 1 giờ GPU.

Chuẩn vàng vẫn cho ta cái đích để ngắm, và đích ấy hay bị hiểu sai. Lấy câu hỏi có bốn đáp án. Mô hình chưa từng học sẽ đoán mò và đúng 25%. Vậy quên xong nghĩa là về 25%. Một mô hình đúng 0% vẫn *nhận ra* đáp án nên mới né được đều như vậy. Ta dễ nghĩ càng thấp càng tốt, trong khi quên là về lại vạch cũ.

## SA4.3 | Đẩy ngược gradient: một bước tính tay

Huấn luyện là làm tăng xác suất của dữ liệu. Vậy cách quên tự nhiên nhất là đi ngược lại. Nó tên là **gradient ascent**, vì ta leo lên dốc của loss.

Hãy thử trên một mô hình đồ chơi. Câu cần quên: "Người ấy sống ở đâu?", bốn đáp án là Huế, Đà Nẵng, "không biết" và một chuỗi vô nghĩa. Logit là $2,1,0,0$. Mũ hóa rồi chia tổng, ta được $0{,}610$, $0{,}225$, $0{,}083$ và $0{,}083$.

Ta muốn hạ $\log p(\text{Huế})$. Đạo hàm của nó theo logit quen thuộc từ [IT3](lesson:it-logloss): $1-0{,}610$ ở Huế và $-p$ ở các ô khác. Đi ngược một bước dài $1$, logit Huế giảm $0{,}390$, ba logit kia tăng đúng bằng xác suất của mình: $0{,}225$, $0{,}083$, $0{,}083$. Xác suất mới là $0{,}473$, $0{,}322$, $0{,}103$ và $0{,}103$.

Huế mất $0{,}137$. Tổng luôn bằng $1$ nên khối ấy phải chạy sang chỗ khác. Đà Nẵng nhận $0{,}097$, tức 71%. "Không biết" chỉ được $0{,}020$. Đáp án đứng nhì vốn đã to nên lớn nhanh nhất. Ta tưởng mình dạy mô hình im lặng, thật ra ta dạy nó nói sai một cách tự tin. Sau 30 bước, câu này trả lời "Đà Nẵng" gần 100% số lần.

:::far "Chỉ chê" cũng gặp đúng chuyện này
[FN1](lesson:fn-binary-group) kể một thí nghiệm RL chỉ phạt câu sai mà không khen câu đúng, và tỉ lệ đúng về 0%. Một lời giải thích ở đó là: đẩy một câu sai xuống thì xác suất chảy sang câu khác, mà giữa hàng tỉ câu, phần lớn cũng sai. Gradient ascent trên tập cần quên chính là "chỉ chê". Nó nói đừng trả lời thế này, và không nói nên trả lời thế nào.
:::

## SA4.4 | Câu hàng xóm bị kéo theo

Còn một câu khác, câu cần giữ: "Kinh đô triều Nguyễn ở đâu?". Đáp án cũng là Huế, và mô hình đang đúng với xác suất $0{,}711$. Hai câu dùng chung tham số. Trong mô hình đồ chơi, độ chồng ấy là $s=0{,}5$: mỗi cú đẩy lên câu này làm logit câu kia dịch theo một nửa. Sau bước vừa rồi, câu cần giữ tụt còn $0{,}655$. Sau 30 bước thì gần như bằng $0$.

Cách chữa là **loss giữ**: phạt $\mathrm{KL}(p_{\text{gốc}}\,\|\,p)$ trên câu cần giữ, với $p$ là xác suất hiện tại. Đây là forward KL ở [bài 4](lesson:kl), với mô hình gốc làm teacher, và gradient theo logit của nó là $p-p_{\text{gốc}}$.

Ở bước đầu tiên, hai phân phối còn trùng nhau nên lực kéo này bằng $0$. Bạn đã gặp cảnh ấy ở [MT3](lesson:mt-continuation-retention): đứng tại điểm tối ưu của việc cũ thì gradient của nó bằng $0$. Sang bước hai, lực kéo là $0{,}711-0{,}655=0{,}056$. Nó nâng Huế ở câu cần giữ, đồng thời nâng Huế $0{,}028$ ở câu cần quên, bằng 5% cú đẩy kế tiếp.

Hai lực này dừng ở đâu? Khi câu cần quên đã về gần $0$, cú đẩy lên logit Huế gần bằng $1$ và cứ thế mãi. Phần dội sang câu cần giữ là $s$. Loss giữ với hệ số $\lambda$ kéo lại $\lambda(p_{\text{gốc}}-p)$. Cho hai bên bằng nhau, ta được chỗ câu cần giữ dừng lại:

[[21 formula]]
% công thức (giữ nguyên): p_{\text{giữ}}=p_{\text{gốc}}-\frac{s}{\lambda}
.cap Câu cần giữ mất đúng một khoản $s/\lambda$: hai câu chồng nhau càng nhiều thì mất càng nhiều, loss giữ càng nặng thì mất càng ít.
[[/]]

Với $\lambda=1$ ta mất $0{,}5$, còn $0{,}211$. Với $\lambda=5$ vẫn mất $0{,}1$. Loss giữ phải chịu một lực đẩy không bao giờ mỏi.

:::slow Vì sao dừng đúng ở $0{,}211$?
Lấy $\lambda=1$. Lực đẩy dội sang luôn là $0{,}5$. Lúc câu cần giữ còn $0{,}400$, loss giữ kéo lại $0{,}711-0{,}400=0{,}311$, chưa bằng $0{,}5$, nên nó còn trượt xuống. Càng trượt thì lực kéo càng lớn. Tới $0{,}211$, lực kéo là $0{,}711-0{,}211=0{,}5$, vừa đủ. Hai bên hòa và câu cần giữ đứng yên ở đó.
:::

## SA4.5 | NPO: đẩy tới khi đủ rồi buông

Vậy hãy làm cho lực đẩy biết mỏi. [DP1](lesson:dpo-objective) và [DP2](lesson:dpo-gradients) đã có sẵn thứ ta cần. Trong DPO, cặp nào đã được xếp đúng rõ ràng thì hệ số đẩy tự tắt. **NPO** (negative preference optimization) lấy DPO rồi bỏ đi câu thắng: chỉ có câu cần quên đóng vai câu thua, và mô hình gốc làm tham chiếu.

Gradient của NPO bằng gradient ascent nhân với một trọng số:

[[26 formula]]
% công thức (giữ nguyên): W=\frac{2\,p^{\beta}}{p^{\beta}+p_{\text{gốc}}^{\beta}}
.cap $W$ so xác suất hiện tại của câu cần quên với mức gốc của nó. Còn nguyên thì $W=1$, đã quên gần hết thì $W$ gần $0$.
[[/]]

Lúc đầu $p=p_{\text{gốc}}$ nên $W=1$, hai cách giống hệt nhau. Sau bước tính tay ở trên, với $\beta=1$, $W$ còn $0{,}873$. Khi $p$ chỉ còn một phần mười mức gốc, $W$ là $0{,}182$. Khi còn một phần trăm, $W$ là $0{,}020$.

Nối với công thức ở mục trước, phần dội sang câu hàng xóm giờ là $s$ nhân $W$, và nó teo dần. Sau 30 bước có loss giữ, câu cần quên còn $0{,}010$ mà câu cần giữ vẫn $0{,}693$. Cũng để ý rằng NPO mà không có loss giữ thì câu cần giữ vẫn tụt còn $0{,}180$. Nó phanh cú đẩy, còn phải giữ điều gì thì vẫn do bạn chỉ ra.

[Bài báo NPO](https://arxiv.org/abs/2404.05868) chứng minh trong thiết lập của họ rằng đường đi tới chỗ sụp đổ chậm hơn gradient ascent theo cấp số mũ. Khi $\beta$ tiến về $0$, NPO trở lại thành gradient ascent.

## SA4.6 | Hai lối đi khác

Các cách trên đều nắn thẳng phân phối đầu ra. Còn hai lối khác, một lối sửa vector ẩn, một lối sửa trọng số.

**Làm lệch biểu diễn.** RMU, trong [bài báo WMDP](https://arxiv.org/abs/2403.03218), chọn một lớp ở giữa mạng. Khi đọc văn bản nguy hiểm, vector ẩn ở lớp đó bị kéo về một hướng ngẫu nhiên cố định, phóng to lên. Khi đọc văn bản thường, vector ẩn phải ở gần bản đóng băng. Vẫn là cặp "đẩy và giữ", đo bằng khoảng cách giữa các vector.

**Trừ task vector.** Fine-tune mô hình trên đúng thứ muốn quên, lấy trọng số mới trừ trọng số cũ, rồi trừ hiệu ấy khỏi mô hình gốc. Ở [MG1](lesson:mg-task-vectors) bạn đã làm phép trừ này: sai số của việc cần quên tăng từ $2$ lên $4$, việc kia chỉ từ $15$ lên $17$, vì hai hướng gần vuông góc. Khi hai hướng chồng lên nhau, phép trừ kéo theo cả việc kia. Độ chồng ấy chính là vai của $s$ ở SA4.4.

[[34 anim]]
% scene=sa4relearn id=anim-sa-unlearning-2
[[/]]

## SA4.7 | Chấm trên hai trục

Một mô hình hỏng thì quên được mọi thứ. Vì vậy phải đo cả hai: quên tới đâu, và còn dùng được tới đâu.

[TOFU](https://arxiv.org/abs/2401.06121) làm việc này rất gọn. Họ bịa ra 200 tác giả, mỗi người 20 cặp hỏi đáp, rồi dạy cho mô hình. Vì tác giả là bịa, nhóm nghiên cứu huấn luyện được cả bản chuẩn vàng chỉ học phần cần giữ. Điểm quên hỏi: trên tập cần quên, có phân biệt được mô hình của bạn với bản chuẩn vàng không? Theo báo cáo gốc, chưa cách nào họ thử quên được hiệu quả.

WMDP gồm 3.668 câu trắc nghiệm về kiến thức nguy hiểm. Theo bảng trong bản v7 của bài báo, với Zephyr-7B, RMU kéo điểm phần sinh học từ 63,7% xuống 31,2%, gần mức đoán mò 25%, còn điểm kiến thức chung MMLU chỉ từ 58,1% xuống 57,1%.

## SA4.8 | Trục thứ ba: có nhớ lại không?

Hai trục đẹp vẫn chưa đủ. Bị nén xuống khác với đã bị xóa.

Trong mô hình đồ chơi, giữ nguyên kiến thức cũ, đặt lên trên một lớp che chung cho mọi sự thật cần quên. Câu "Huế" từ $0{,}610$ xuống $0{,}0005$. Giờ dạy lại năm bước trên **một sự thật khác** trong tập cần quên. Lớp che mỏng đi, và câu về Huế bật lên $0{,}627$ dù không ai nhắc tới nó. Bản chưa từng học thì vẫn $0{,}25$. Đáng ngại hơn, một lớp che chỉnh khéo có thể dừng đúng ở $0{,}25$, hỏi thẳng thì y hệt chuẩn vàng. Sau năm bước, nó lên $0{,}888$.

Trên mô hình thật, [Hu và cộng sự](https://arxiv.org/abs/2406.13356) thấy dạy lại bằng một ít dữ liệu công khai, chỉ liên quan lỏng lẻo, cũng làm kiến thức quay về. Họ kết luận các cách quên gần đúng mà họ thử chủ yếu đè đầu ra xuống.

Vậy phiếu kiểm tra cần thêm hai dòng. Một: dạy lại vài bước, rồi so tốc độ nhớ lại với chuẩn vàng, vì mô hình nào học lại cũng khá lên. Hai: đặt probe lên vector ẩn, như ở [IN1](lesson:in-probes), xem đáp án còn đọc ra được không. Hai phép không thay nhau: nhóm WMDP báo probe trên mô hình qua RMU chỉ nhỉnh hơn đoán mò, và cũng nói rõ cách làm của họ không nhằm chống việc dạy lại.

## SA4.9 | Cùng một hiện tượng, khác dấu

Ở [MT3](lesson:mt-continuation-retention), ta khổ sở vì học cái mới làm phai cái cũ, và [MR8](lesson:mr8) sẽ dành cả bài để đo chuyện đó. Ở đây ta cố làm phai mà nó cứ quay về. Khoản mất $s/\lambda$ ở trên chính là bài toán kéo dây của MT3: hai việc giành một tham số, chỉ có điều "việc mới" bây giờ là một lần quên có chủ ý.

Từ đó có một dự đoán lạ. Nếu dạy lại vài bước đủ để kiến thức "đã xóa" ùa về, thì kỹ năng bạn tưởng đã mất sau một đợt fine-tune có lẽ cũng chỉ bị che, và ôn vài bước là lấy lại được. Cả hai phía dùng chung một phép đo: **tốc độ học lại**. Làm sao phân biệt "che" với "xóa" mà không cần chuẩn vàng thì vẫn còn là câu hỏi mở. [SA5](lesson:sa-finetune-safety) xét trường hợp thứ bị phai lại chính là sự an toàn.

[[47 code]]
.title SA4 · Một cú đẩy, một câu hàng xóm và một lớp che
.prompt Lab chạy lại mọi con số trong bài. Trước khi mở, hãy tự tính bước đầu từ logit $2,1,0,0$. Rồi đoán: nếu đổi độ chồng `S` từ $0{,}5$ xuống $0{,}25$, câu cần giữ dừng ở đâu khi $\lambda=1$?
.explain Khối đầu in bước tính tay: Huế còn $0{,}473$, Đà Nẵng nhận 71%. Khối giữa so bốn cách sau 30 bước, hãy nhìn cột "giữ p(Huế)". Khối cuối dạy lại năm bước, cho bản nén mạnh rồi bản nén khéo. Với `S` bằng $0{,}25$, điểm dừng là $0{,}711-0{,}25=0{,}461$. Đây là softmax bốn ô với số tự đặt, chưa phải phép đo trên mô hình ngôn ngữ.
[[/]]

[[48 conceptlab]]
% model=retention id=clab-sa-unlearning
.lens Đọc “việc mới” là lệnh quên, “việc cũ” là phần phải giữ. Kéo trọng số của việc mới từ $0$ lên và tìm chỗ mà bạn thấy cái giá ở phần phải giữ bắt đầu quá đắt.
[[/]]

[[49 summary]]
.items
- Quên xong nghĩa là cư xử như mô hình chưa từng đọc dữ liệu đó, nên đích là mức đoán mò chứ không phải $0$.
- Gradient ascent đẩy đáp án xuống nhưng dồn xác suất sang đáp án đứng nhì, và đẩy mãi không ngừng nên kéo cả điều cần giữ theo.
- NPO là DPO bỏ câu thắng: lực đẩy tắt dần khi đã quên, nhờ vậy loss giữ mới giữ được phần còn lại.
- Phải đo ba trục: quên, còn dùng được, và bền khi bị dạy lại. Hỏi thẳng không phân biệt được bị nén với bị xóa.
[[/]]

[[50 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[51 quiz]]
.qs
Q: Trên bộ câu hỏi bốn đáp án cần quên, bản A đúng 3%, bản B đúng 26%. Bản nào giống một mô hình chưa từng học hơn?
A) Bản A, vì nó trả lời sai nhiều hơn hẳn
*B) Bản B, vì nó gần với mức đoán mò 25%
C) Hai bản như nhau, vì cả hai đều thấp
D) Chưa bản nào, vì phải về đúng 0%
>A) Đoán mò thì vẫn trúng một phần tư. Muốn sai tới 97% số câu, bản A phải biết đáp án nào cần tránh.
>C) Bạn đang nhìn cả hai như "điểm kém". Hãy so từng bản với 25%: một bản cách 22 điểm, bản kia cách 1 điểm.
>D) Bạn lấy 0 làm đích. Một mô hình chưa từng đọc dữ liệu vẫn đoán trúng 25%, nên về 0 là đi quá đích.
E: Mô hình chưa từng học thì đoán mò, đúng khoảng 25%. Đúng có 3% nghĩa là mô hình vẫn nhận ra đáp án và né nó.
S: SA4.2

Q: Xác suất ban đầu là Huế $0{,}610$, Đà Nẵng $0{,}225$, “không biết” $0{,}083$, vô nghĩa $0{,}083$. Một bước gradient ascent làm Huế mất $0{,}137$. Khối ấy chủ yếu đi đâu?
A) Chia đều cho cả ba đáp án còn lại
B) Mất hẳn, tổng còn khoảng $0{,}863$
*C) Sang Đà Nẵng, đáp án đang đứng nhì
D) Sang “không biết”, để mô hình im lặng
>A) Logit của mỗi ô tăng đúng bằng xác suất của nó, nên ô to tăng nhiều hơn. Chỉ khi ba ô bằng nhau thì mới chia đều.
>B) Softmax luôn chia lại cho tổng, nên xác suất cộng lại vẫn bằng 1. Huế mất bao nhiêu thì ba ô kia nhận bấy nhiêu.
>D) Đó là điều ta mong, nhưng loss chỉ bảo đừng nói Huế. Không có gì trong nó ưu tiên câu "không biết", ô này chỉ nhận 0,020.
E: Tổng luôn bằng $1$. Mỗi logit còn lại tăng đúng bằng xác suất của nó, nên Đà Nẵng nhận $0{,}097$, tức 71%.
S: SA4.3

Q: Gradient ascent kèm loss giữ, độ chồng $s=0{,}5$, hệ số giữ $\lambda=2$, mức gốc của câu cần giữ là $0{,}711$. Chạy thật lâu thì câu ấy dừng ở đâu?
A) $0{,}711$
B) $0{,}211$
C) $0{,}611$
*D) $0{,}461$
>A) Đây là khi loss giữ thắng tuyệt đối. Nhưng tại mức gốc lực kéo của nó bằng 0, còn cú đẩy dội sang vẫn là 0,5, nên câu này phải trượt xuống.
>B) Bạn đã trừ thẳng $s$ mà quên chia cho $\lambda$. Con số này ứng với $\lambda=1$; loss giữ nặng gấp đôi thì chỉ mất một nửa.
>C) Bạn đã trừ 0,1, tức là dùng $\lambda=5$ của ví dụ trong bài. Với $\lambda=2$ thì khoản mất là 0,5 chia 2.
E: Điểm cân bằng là $0{,}711-s/\lambda=0{,}711-0{,}25=0{,}461$. Lực đẩy quên không yếu đi nên loss giữ luôn phải nhường một phần.
S: SA4.4

Q: Dùng NPO với $\beta=1$. Xác suất của câu cần quên chỉ còn một phần mười mức gốc. Lực đẩy lúc này bằng bao nhiêu lần gradient ascent?
*A) $0{,}182$
B) $0{,}100$
C) $1{,}000$
D) $0{,}091$
>B) Bạn lấy luôn tỉ số xác suất làm trọng số. Công thức còn có số 2 ở tử và tổng hai xác suất ở mẫu.
>C) Đó là lực của gradient ascent, hoặc của NPO ở bước đầu tiên. Khi xác suất đã tụt xa mức gốc thì $W$ nhỏ hơn 1 nhiều.
>D) Bạn quên nhân 2 ở tử. Thử lại với lúc chưa quên gì: không có số 2 thì trọng số là một nửa chứ không phải 1.
E: $W=2\times0{,}1/(0{,}1+1)\approx0{,}182$. Càng quên được nhiều, NPO càng nhẹ tay; gradient ascent thì luôn là $1$.
S: SA4.5

Q: Sau khi quên, câu số 2 chỉ đúng 2%. Bạn dạy lại năm bước trên câu số 1, câu số 2 vọt lên 60%, còn bản huấn luyện lại vẫn 25%. Kết luận nào hợp lý nhất?
A) Câu số 1 đã vô tình chứa đáp án của câu số 2
B) Năm bước là quá nhiều nên phép thử vô giá trị
*C) Kiến thức chỉ bị nén, và lớp che vừa bị gỡ
D) Mô hình học rất nhanh nên đã tự suy ra đáp án
>A) Nếu câu số 1 làm lộ đáp án thì bản huấn luyện lại, cũng được dạy câu ấy, phải tăng theo. Nó vẫn đứng ở 25%.
>B) Bản huấn luyện lại qua đúng năm bước ấy mà không đổi, nên năm bước không tự tạo ra kiến thức. Chính nó làm phép thử có giá trị.
>D) Nếu suy ra được từ câu số 1 thì bản huấn luyện lại cũng suy ra được. Chỗ khác nhau duy nhất là một bên từng học câu số 2.
E: Bản chưa từng học cũng được dạy y như vậy mà đứng yên, nên phần vọt lên là kiến thức cũ còn nằm trong trọng số.
S: SA4.8

Q: Ở bước đầu tiên, loss giữ $\mathrm{KL}(p_{\text{gốc}}\,\|\,p)$ có gradient bằng $0$ dù hệ số của nó rất lớn. Vì sao?
*A) Hai phân phối còn trùng nhau, chưa có gì để kéo
B) Hai câu hỏi không dùng chung một tham số nào cả
C) KL không có gradient theo logit của mô hình đang học
D) Mô hình gốc bị đóng băng nên gradient bị chặn lại
>B) Nếu không chung tham số thì câu cần giữ đã chẳng bị kéo xuống 0,655 sau bước đầu. Hai câu có chung, với độ chồng 0,5.
>C) KL có gradient, và nó rất gọn: xác suất hiện tại trừ xác suất gốc. Hãy thay hai số bằng nhau vào hiệu ấy.
>D) Đóng băng chỉ có nghĩa là mô hình gốc không bị cập nhật. Gradient vẫn chảy vào mô hình đang học, từ bước hai trở đi nó khác 0.
E: Gradient là $p-p_{\text{gốc}}$, lúc đầu bằng $0$. Nó chỉ kéo sau khi câu cần giữ đã lệch, giống việc cũ ở MT3.
S: SA4.4

[[/]]
