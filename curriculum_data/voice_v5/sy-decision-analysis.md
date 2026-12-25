@lesson sy-decision-analysis | SY3 | Từ Bằng Chứng tới Quyết Định: Ngưỡng Hành Động, Giá Trị Thông Tin & Triển Khai Một Phần
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.h3.p.ul.p.p.h3.p.p.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Triển khai ngay hay thử thêm một lần nữa?
@short
Từ bằng chứng tới quyết định
@lede
Bạn tin 60% rằng mô hình mới tốt hơn. Triển khai luôn, hay chạy thêm một thí nghiệm? Khoảng tin cậy không trả lời được câu này, nhưng một cái cây vẽ trên nửa trang giấy thì được.
@studio
- Giải thích "giá trị của thông tin" bằng chuyện xem dự báo thời tiết trước khi quyết định mang ô. Khi nào thì xem dự báo chẳng có ích gì?
- Tính lại giá trị của thí nghiệm trong bài khi thiệt hại tăng từ $12$ lên $30$. Ngưỡng mới là bao nhiêu, và quyết định nào bị lật?
- Viết bản ghi quyết định dài một trang cho một lần nâng cấp mô hình, có phương án triển khai 5% và ngưỡng quay lui.
@body

[[0 meaning]]
.why Hai bài trước giúp bạn biết mình *biết* gì. Bài này giúp bạn quyết định *làm* gì với điều đó. Chỉ bằng vài phép nhân, ta sẽ thấy khi nào nên hành động ngay, khi nào nên bỏ tiền chạy thêm thí nghiệm, và trả tối đa bao nhiêu cho nó.
.learn
- Tính ngưỡng hành động từ cái lợi khi đúng và cái thiệt khi sai.
- Tính xem một thí nghiệm không hoàn hảo đáng giá bao nhiêu.
- Nhận ra những thí nghiệm không thể làm bạn đổi ý, để khỏi chạy.
.pre SY1 (cận dưới và biên), SY2 (thăm dò rồi xác nhận), PB1 (công thức Bayes).
.next MR1 (mở loạt bài nghiên cứu về học từ nhiều teacher), MR10 và D5 (chọn thí nghiệm nào đáng chạy trong đồ án).
[[/]]

## SY3.1 | Có bằng chứng rồi, vậy làm gì?

[SY1](lesson:sy-retention-evidence) và [SY2](lesson:sy-selection-validity) trả lời câu "ta biết gì". Người phụ trách sản phẩm lại hỏi câu khác: đổi sang mô hình mới luôn, hay chờ thêm một thí nghiệm nữa? Khoảng tin cậy không tự trả lời được, vì nó không biết sai theo hướng nào thì đắt hơn. Muốn quyết định, ta phải đặt cái lợi và cái thiệt bên cạnh xác suất.

Cả bài sẽ dùng đúng một ví dụ. Bạn tin 60% rằng mô hình mới tốt hơn thật. Nếu đúng và bạn triển khai, bạn được lợi 10 đơn vị. Nếu sai mà vẫn triển khai, bạn thiệt 12 đơn vị, vì phải quay lui và mất lòng tin của người dùng. Giữ mô hình cũ thì được 0, không hơn không kém.

[[4 anim]]
% scene=evtree id=anim-sy-decision-analysis-1
.lens Dựng cây từng nhánh một. Ở mỗi ngã rẽ, hỏi xem đây là chỗ *bạn* chọn hay chỗ *may rủi* chọn.
[[/]]

## SY3.2 | Nếu buộc phải quyết ngay bây giờ

Trước hết, xem ta sẽ làm gì khi không được hỏi thêm. Triển khai thì 60% số lần được $10$, 40% số lần mất $12$. Tính trung bình, ta được $0{,}6\times10-0{,}4\times12=6-4{,}8=1{,}2$. Con số này lớn hơn $0$, nên nếu phải quyết ngay, hãy triển khai.

Vậy niềm tin phải xuống tới đâu thì ta đổi ý? Tới mức hai phương án ngang nhau. Gọi $p$ là xác suất mô hình mới tốt, $b$ là lợi khi đúng, $c$ là thiệt khi sai. Hòa vốn nghĩa là $pb=(1-p)c$. Chuyển hết $p$ về một bên thành $p(b+c)=c$, rồi chia. Kết quả gọi là $p^*$; ở đây nó là một con số ngưỡng, khác với phân phối tối ưu $p^*$ ở bài 11:

[[7 formula]]
% công thức (giữ nguyên): p^*=\frac{c}{b+c}=\frac{12}{10+12}\approx 0{,}545
.cap Ngưỡng hành động: thiệt khi sai chia cho tổng của lợi và thiệt. Niềm tin trên mức này thì triển khai, dưới mức này thì giữ cũ.
[[/]]

Ngưỡng ở đây là $0{,}545$. Nó không phải $0{,}5$ như trực giác "nghiêng về bên nào thì theo bên đó", cũng không phải $0{,}95$ như thói quen lấy từ sách thống kê. Nếu quay lui chỉ mất vài phút thì $c$ nhỏ và ngưỡng thấp, cứ thử đi. Nếu hành động không đảo ngược được thì $c$ rất lớn và ngưỡng leo lên gần $1$. **Cần bao nhiêu bằng chứng là tùy hậu quả**, chẳng có con số nào dùng chung cho mọi việc.

## SY3.3 | Biết trước tương lai đáng giá bao nhiêu?

Muốn biết một thí nghiệm đáng giá bao nhiêu, hãy tìm mức trần trước. Giả sử có một nhà tiên tri biết chắc mô hình mới tốt hay không, và bạn được hỏi trước khi quyết định. 60% số lần, bà ấy nói tốt, bạn triển khai và được $10$. Những lần còn lại, bạn giữ mô hình cũ và được $0$ thay vì mất $12$. Trung bình bạn được $0{,}6\times10=6$. So với $1{,}2$ khi không hỏi, lời tiên tri đáng giá $6-1{,}2=4{,}8$ đơn vị.

Con số này có ích ngay. Không thí nghiệm nào nói chính xác hơn nhà tiên tri, nên không thí nghiệm nào đáng giá quá $4{,}8$. Ai đó đề xuất một thí nghiệm tốn 5 đơn vị thì bạn từ chối được luôn, chưa cần đọc bản thiết kế.

:::far Cùng một bất đẳng thức với lời nguyền của người thắng
Không hỏi, bạn chọn hành động có trung bình cao nhất: $\max$ của các trung bình, bằng $1{,}2$. Hỏi rồi mới chọn, bạn được trung bình của các $\max$, bằng $6$. Trung bình của $\max$ không bao giờ nhỏ hơn $\max$ của trung bình. Ở SY2, đúng khoảng chênh ấy, $58{,}75$ so với $50$, là ảo, vì ta chọn theo nhiễu. Ở đây nó là lợi thật, vì ta chọn theo sự thật. Vậy một thí nghiệm nửa nhiễu nửa thật nằm ở đâu?
:::

## SY3.4 | Một thí nghiệm có thể sai thì sao?

Nhà tiên tri không có thật, còn thí nghiệm thì hay nhầm. Giả sử thí nghiệm của ta báo "đạt" với xác suất $0{,}8$ khi mô hình tốt thật, và vẫn báo "đạt" với xác suất $0{,}1$ khi mô hình không tốt. Ta dùng [công thức Bayes](lesson:pb-events) để xem mỗi kết quả làm niềm tin đổi ra sao.

- **Báo đạt** xảy ra với xác suất $0{,}6\times0{,}8+0{,}4\times0{,}1=0{,}48+0{,}04=0{,}52$. Niềm tin tăng lên $0{,}48/0{,}52\approx0{,}923$, vượt xa ngưỡng, nên triển khai.
- **Báo không đạt** xảy ra với xác suất $1-0{,}52=0{,}48$, trong đó mô hình tốt mà bị báo nhầm chiếm $0{,}6\times0{,}2=0{,}12$. Niềm tin giảm còn $0{,}12/0{,}48=0{,}25$, dưới ngưỡng $0{,}545$, nên giữ mô hình cũ.

:::slow Đếm 100 lần nâng cấp thay vì nhân xác suất
Hình dung 100 lần nâng cấp giống lần này: 60 lần mô hình tốt thật, 40 lần không. Thí nghiệm báo đạt cho 48 trong 60 lần tốt, và báo nhầm cho 4 trong 40 lần không tốt. Vậy có 52 tờ giấy ghi "đạt", 48 tờ nói đúng: $48/52\approx0{,}923$. Còn lại 48 tờ ghi "không đạt", trong đó 12 tờ oan cho mô hình tốt: $12/48=0{,}25$. Công thức Bayes chỉ làm đúng việc đếm này.
:::

Vậy ta chỉ triển khai khi báo đạt. Trung bình trên cả hai kết quả, phần lợi là $0{,}48\times10$, phần thiệt là $0{,}04\times12$, còn lại $4{,}8-0{,}48=4{,}32$. So với $1{,}2$, thí nghiệm đáng giá $3{,}12$ đơn vị. Nếu nó tốn $2$ thì nên chạy; nếu tốn $4$ thì quyết định luôn còn hơn.

Lần theo xem $3{,}12$ đến từ đâu thì chỉ thấy một chỗ: nhánh "không đạt". Ở nhánh "đạt", có thí nghiệm hay không bạn vẫn triển khai. Ở nhánh "không đạt", nếu cứ triển khai thì trung bình bạn nhận $0{,}25\times10-0{,}75\times12=-6{,}5$; nhờ thí nghiệm bạn giữ mô hình cũ và nhận $0$. Nhánh này có xác suất $0{,}48$, và $0{,}48\times6{,}5=3{,}12$. **Thông tin chỉ có giá khi nó có thể làm bạn đổi quyết định.** Nếu kết quả ra sao bạn cũng triển khai, thí nghiệm ấy đáng giá $0$ cho quyết định này, dù nó hay tới mấy về mặt khoa học. Vì thế, trước khi chạy, hãy viết sẵn: kết quả nào sẽ khiến mình làm khác đi?

## SY3.5 | Chạy lại lần nữa cho chắc?

Một lần thử đáng $3{,}12$, vậy hai lần có đáng gấp đôi không? Giả sử khi đã biết chất lượng thật thì lỗi của hai lần thử độc lập với nhau. Trường hợp đáng bàn là một lần đạt, một lần không. Nó có hai thứ tự, đạt trước hoặc đạt sau, nên có thêm hệ số 2. Xác suất chuyện đó xảy ra cùng với mô hình tốt là $0{,}6\times2\times0{,}8\times0{,}2=0{,}192$, cùng với mô hình không tốt là $0{,}4\times2\times0{,}1\times0{,}9=0{,}072$. Niềm tin khi ấy là $0{,}192/(0{,}192+0{,}072)\approx0{,}727$, vẫn trên ngưỡng.

Vậy chỉ cần ít nhất một lần đạt là ta triển khai. Mô hình tốt lọt qua với xác suất $0{,}6\times(1-0{,}2^2)=0{,}576$, mô hình không tốt với $0{,}4\times(1-0{,}9^2)=0{,}076$, nên giá trị kỳ vọng là $5{,}76-0{,}912=4{,}848$. So với một lần thử, ta chỉ thêm được $0{,}528$. Lần đầu đáng $3{,}12$, lần hai chỉ còn khoảng $0{,}53$.

Mà đó là khi hai lần thử độc lập. Nếu cả hai dùng cùng một bộ câu hỏi đã rò rỉ vào dữ liệu huấn luyện, chúng sẽ sai giống hệt nhau, và lần hai đáng giá đúng $0$. Đây là chuyện đơn vị độc lập ở SY1, giờ tính được ra tiền. Vì vậy, một phép đo **khác loại**, chẳng hạn thử trên người dùng thật với lưu lượng nhỏ, thường đáng tiền hơn lần chạy thứ năm của cùng một benchmark.

## SY3.6 | Con số 60% lấy ở đâu ra?

Mọi phép tính trên đều bắt đầu từ niềm tin 60%, và bạn có quyền nghi ngờ nó. Nó có thể đến từ tỉ lệ thành công của những lần nâng cấp trước, cũng có thể chỉ là cảm giác. Thay vì cãi nhau xem nên là 55% hay 65%, hãy tìm xem quyết định bắt đầu lật ở đâu. Với một thí nghiệm giá $2$ đơn vị, chạy code trong bài cho niềm tin ban đầu từ $0{,}3$ tới $0{,}8$: thí nghiệm đáng chạy khi niềm tin là $0{,}5$ hay $0{,}6$, và không còn đáng khi niềm tin là $0{,}3$ hoặc từ $0{,}7$ trở lên. Ở hai đầu, bạn đã khá chắc nên câu trả lời của thí nghiệm ít khi làm bạn đổi ý. Nếu quyết định giữ nguyên trên cả khoảng mà mọi người thấy hợp lý, cuộc tranh luận về con số có thể dừng ở đây.

Lợi và thiệt cũng không phải lúc nào cũng đo được bằng cùng một thước. Một lỗi an toàn và một lần trả lời chậm thêm 50 ms khó mà cộng trừ cho nhau. Khi không muốn quy đổi, hãy đặt điều kiện cứng trước, ví dụ tỉ lệ lỗi an toàn không được vượt mức hiện tại. Sau đó chỉ tối ưu phần còn lại trong những phương án đã qua điều kiện.

## SY3.7 | Còn lựa chọn thứ ba: triển khai một phần

Từ đầu bài, ta cứ làm như chỉ có "tất cả" hoặc "không gì". Thực tế, bạn có thể đưa mô hình mới cho 5% người dùng. Nếu nó tệ, thiệt hại nhỏ hơn nhiều; trong lúc đó bạn lại thu được đúng loại bằng chứng quý nhất, từ người dùng thật. Vì vậy cách này thường hơn cả hai lựa chọn kia. Đây cũng là một liều khám phá nhỏ như với bandit ở R5: chịu mất một ít để biết thêm.

Hãy chốt trước ba thứ: theo dõi chỉ số nào, xấu tới mức nào thì quay lui, và khi nào thì quyết định bước tiếp. Ngồi nhìn bảng điều khiển mỗi giờ rồi dừng lúc con số đẹp là đúng lỗi dừng tùy ý trong [SY2](lesson:sy-selection-validity).

Cuối cùng, hãy ghi lại quyết định trên một trang: các phương án, lợi và thiệt, niềm tin cùng nguồn gốc của nó, ngưỡng, kết quả nào sẽ làm đổi ý, ai chịu trách nhiệm. Ba tháng sau, trang giấy ấy giúp bạn tách chất lượng của **quyết định** khỏi may rủi của **kết quả**. Trong ví dụ của ta, triển khai ngay là lựa chọn hợp lý mà vẫn có 40% khả năng gặp kết quả xấu. Gặp kết quả xấu chưa có nghĩa là bạn đã quyết định sai.

[[25 code]]
.title Thêm một thí nghiệm đáng giá bao nhiêu?
.prompt Tính tay ba con số trước khi chạy: giá trị khi quyết ngay, giá trị của thông tin hoàn hảo, giá trị của lần thử đầu. Sau đó đổi `LOSS` từ $12$ thành $30$ và đoán xem quyết định "triển khai ngay" có còn đúng không.
.explain Code liệt kê mọi kết quả có thể của một, hai và ba lần thử. Phần thêm của mỗi lần giảm dần: $3{,}12$, rồi $0{,}528$, rồi $0{,}394$. Nếu lần hai lặp lại y hệt lỗi của lần đầu, phần thêm là $0$. Các xác suất và lợi, thiệt là số tự đặt để bạn luyện phép tính.
[[/]]

[[26 conceptlab]]
% model=risk id=clab-sy-decision-analysis
.lens Đổi ngân sách và hệ số phạt rồi xem phương án nào được chọn. Tìm chỗ mà chỉ nhích hệ số phạt một chút là quyết định lật.
[[/]]

[[27 summary]]
.items
- Cần bao nhiêu bằng chứng là tùy hậu quả. Ngưỡng hành động là $c/(b+c)$, với $b$ là lợi khi đúng và $c$ là thiệt khi sai.
- Một thí nghiệm có giá khi kết quả của nó có thể làm bạn đổi hành động, và không bao giờ đáng hơn thông tin hoàn hảo.
- Lặp lại cùng một phép đo thì mỗi lần thêm được ít hơn, và không thêm được gì nếu các lần sai giống hệt nhau.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Triển khai đúng thì lợi $10$, triển khai sai thì thiệt $12$. Niềm tin phải vượt mức nào thì nên triển khai?
A) $0{,}5$
B) $0{,}95$
C) $0{,}833$
*D) $0{,}545$
E: Ngưỡng là $c/(b+c)=12/22\approx0{,}545$. Vì sai đắt hơn đúng một chút, ngưỡng nhích lên trên $0{,}5$ một chút.

Q: Niềm tin là $0{,}6$ và quyết định ngay cho giá trị $1{,}2$. Biết chắc sự thật trước khi quyết thì đáng giá thêm bao nhiêu?
A) $1{,}2$
*B) $4{,}8$
C) $6$
D) $10$
E: Biết trước thì được $0{,}6\times10=6$. Trừ đi $1{,}2$ vốn đã có khi không biết, phần tăng thêm là $4{,}8$. Đó là mức giá trần cho mọi thí nghiệm.

Q: Kết quả thí nghiệm ra sao thì bạn cũng triển khai. Với quyết định này, thí nghiệm đáng giá bao nhiêu?
*A) $0$
B) Bằng đúng chi phí của nó
C) $4{,}8$
D) Tùy p-value
E: Thông tin sinh ra giá trị bằng cách khiến bạn làm khác đi. Không có gì đổi thì giá trị cho quyết định này bằng $0$, dù thí nghiệm có thể vẫn đáng làm vì lý do khác.

Q: Trong ví dụ của bài, lần thử thứ hai (độc lập với lần đầu) thêm được khoảng bao nhiêu?
A) $3{,}12$
B) $4{,}8$
*C) $0{,}53$
D) $0$
E: Từ $4{,}32$ lên $4{,}848$, tức thêm $0{,}528$. Lần đầu đã loại phần lớn rủi ro nên lần sau còn ít việc để làm.

Q: Hai lần thử dùng cùng bộ câu hỏi bị rò rỉ và luôn sai giống hệt nhau. Lần thứ hai thêm được bao nhiêu?
A) $0{,}53$
B) $3{,}12$
C) Gấp đôi lần đầu
*D) $0$
E: Bạn đã biết trước kết quả lần hai ngay khi có lần đầu. Muốn thêm thông tin, hãy đo bằng một cách khác.

Q: Vì sao đưa mô hình mới cho 5% người dùng thường là lựa chọn tốt?
A) Vì nó loại bỏ mọi rủi ro
*B) Vì nếu sai thì thiệt ít, mà vẫn thu thêm bằng chứng
C) Vì không cần chọn chỉ số theo dõi
D) Vì có kết quả ngay lập tức
E: Rủi ro nhỏ lại chứ không biến mất, nên vẫn phải chốt trước chỉ số, ngưỡng quay lui và thời điểm quyết định tiếp.
[[/]]
