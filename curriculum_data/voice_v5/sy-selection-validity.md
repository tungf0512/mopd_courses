@lesson sy-selection-validity | SY2 | Đánh giá Sau Lựa chọn: Winner’s Curse, Holdout Reuse, Multiple Comparisons, Stopping & Search Budgets
@sig meaning.h3.p.anim.conceptlab.h3.p.formula.p.h3.p.formula.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Chọn cái tốt nhất rồi thì điểm của nó còn đáng tin không?
@short
Đánh giá sau khi đã lựa chọn
@lede
Bốn đồng xu công bằng, mỗi đồng tung vài lần, và bạn khoe đồng xu ra nhiều mặt ngửa nhất. Chọn checkpoint có điểm validation cao nhất rồi báo chính điểm ấy cũng hơi giống như vậy.
@studio
- Một bạn nói: "Mình đâu có cho gradient chạy qua tập test, nên nó vẫn sạch." Hãy giải thích vì sao câu này chưa đủ, bằng một ví dụ cụ thể.
- Tự suy ra điểm cao nhất kỳ vọng $58{,}75$ của bốn mô hình ngang tài, và xác suất $1-0{,}95^{20}\approx0{,}6415$. Con số nào cần các phép đo độc lập, và nếu chúng phụ thuộc nhau thì chặn nào vẫn còn đúng?
- Lập một cuốn sổ cho đợt tìm kiếm sắp tới của bạn: chia dữ liệu ra sao, thử những phương án và chỉ số nào, khi nào dừng, lần hỏng ghi thế nào, đơn vị độc lập là gì, tổng chi phí tính ra sao.
@body

[[0 meaning]]
.why Thử nhiều phương án rồi giữ cái tốt nhất là việc ai cũng làm, và nên làm. Chuyện rắc rối bắt đầu khi ta lấy luôn điểm cao nhất ấy làm bằng chứng. Bài này cho bạn thấy con số bị thổi lên bao nhiêu, và cách ghi lại quá trình lựa chọn để kết luận vẫn đứng vững.
.learn
- Tính điểm cao nhất kỳ vọng và xác suất báo động nhầm trong hai ví dụ nhỏ giải được chính xác.
- Phân biệt kiểm soát sai lầm cho một nhóm câu hỏi cố định với chuyện vừa nhìn dữ liệu vừa đổi câu hỏi; phân biệt validation với một lần xác nhận thật sự còn mới.
- Ghi lại cách chọn lồng nhau, quy tắc dừng và chi phí tìm kiếm cho khớp với câu hỏi nghiên cứu.
.pre Chương 11, CS1, CS2, MR9 và NE1; SY1 về biên chấp nhận và phạm vi của kết luận.
.next MR10 và D5, nơi bạn viết phần thăm dò và phần xác nhận cho nghiên cứu của mình.
[[/]]

## SY2.1 | Người chọn cũng là một phần của thí nghiệm

Hãy kể lại một tuần làm việc bình thường. Bạn thử 10 learning rate, vài nhóm teacher, hàng chục checkpoint, rồi báo điểm của cái tốt nhất. Không có gì gian dối. Nhưng "cái tốt nhất" được chọn nhờ chính những con số ấy, nên điểm của nó đã phụ thuộc vào dữ liệu đánh giá.

Nhiều người yên tâm vì không có gradient nào chạy qua tập đánh giá. Thông tin vẫn lọt qua một đường khác: qua bạn. Mỗi lần bạn nhìn điểm rồi đổi công thức huấn luyện, chọn seed, chọn chỉ số, chọn nhóm câu hỏi để khoe hay chọn lúc dừng, tập ấy đã góp phần tạo ra mô hình cuối. Một cái tên file là `test` không ngăn được điều đó.

Validation sinh ra để phục vụ việc này, cứ dùng nó. Chỉ là điểm validation của phương án được chọn chưa thể làm con số cuối cùng. Bạn cần một tập còn mới, không dính gì tới việc chọn, và một quy trình đã khóa. Cũng nên tách hai câu hỏi: checkpoint này tốt cỡ nào, và cả quy trình tìm ra nó đáng tin cỡ nào. Bài của Dwork và cộng sự trong phần nguồn nghiên cứu sâu chuyện phân tích thích nghi; ở đây ta không cài thuật toán holdout dùng lại của họ.

[[3 anim]]
% scene=bestofn id=anim-sy-selection-validity-1
.lens Mười sáu lần đo có cùng chất lượng thật. Nhìn xem lấy số cao nhất thì được một con số đẹp tới đâu.
[[/]]

[[4 conceptlab]]
% model=evidence id=sy-selection-validity-lab-1
.lens Kéo sai số chuẩn lên và tưởng tượng bạn đo lại nhiều lần rồi chỉ giữ lần đẹp nhất. Sai số càng lớn, lần đẹp nhất càng dễ đánh lừa bạn.
[[/]]

## SY2.2 | Lời nguyền của người thắng, tính bằng tay

Con số bị thổi lên bao nhiêu? Ta dựng một ví dụ nhỏ tới mức liệt kê hết được. Có $M$ mô hình, chất lượng thật đều là $50$. Mỗi lần đo cho ra $40$ hoặc $60$ với xác suất một nửa, các lần đo độc lập. Bạn đo mỗi mô hình một lần và công bố điểm cao nhất.

Điểm cao nhất chỉ bằng $40$ khi *mọi* mô hình đều xui, xác suất là $2^{-M}$. Còn lại nó bằng $60$. Vậy kỳ vọng là $60-20\cdot2^{-M}$. Một mô hình cho $50$, đúng sự thật. Hai mô hình cho $55$. Bốn mô hình cho $58{,}75$. Điểm công bố cứ tăng dù chẳng mô hình nào khá lên, chỉ vì bạn thử nhiều hơn. Hiện tượng này gọi là *lời nguyền của người thắng* (winner's curse).

Giờ lấy đúng mô hình thắng cuộc và đo lại một lần mới, độc lập. Kỳ vọng của lần đo mới lại là $50$. Cái làm nên khác biệt là lần đo này **không tham gia vào việc chọn**. Đổi tên chỉ số thì không có tác dụng ấy.

[[7 formula]]
% công thức (giữ nguyên): \mathbb E[\max_i\widehat Q_i]=60-20\cdot2^{-M}\quad\text{trong independent two-point toy}.
.cap Điểm cao nhất kỳ vọng sau khi thử $M$ mô hình ngang tài nhau. $M$ càng lớn, nó càng tiến gần $60$, trong khi chất lượng thật vẫn là $50$.
[[/]]

Ngoài đời, các mô hình có chất lượng khác nhau, nên việc chọn vẫn giúp bạn tìm ra cái tốt. Điểm cao nhất khi ấy gồm hai phần trộn lẫn: phần giỏi thật và phần nhiễu gặp may. Lần đo xác nhận cho biết sau khi may mắn bay đi thì còn lại bao nhiêu. Ví dụ trên cho thấy cơ chế, còn mức thổi phồng trên benchmark LLM của bạn thì phải đo mới biết.

Seed cũng dễ rơi vào bẫy này. Chạy năm seed rồi báo seed đẹp nhất như thể đó là kết quả thường gặp của phương pháp cũng là chọn người thắng. Hãy báo cả phân bố của các lần chạy hợp lệ, cùng quy tắc loại lần hỏng.

## SY2.3 | Hỏi hai mươi câu thì dễ báo động nhầm

Cùng một ý, nhìn từ phía kiểm định. Bạn kiểm tra $20$ điều, và thật ra chẳng điều nào có hiệu ứng. Mỗi kiểm định có $5\%$ khả năng báo nhầm. Nếu chúng độc lập, xác suất không báo nhầm lần nào là $0{,}95^{20}$, nên xác suất có ít nhất một báo động nhầm là $1-0{,}95^{20}\approx0{,}6415$. Mức $5\%$ của từng câu đã thành gần hai phần ba cho cả buổi tìm kiếm.

Cách sửa đơn giản nhất là của Bonferroni: mỗi câu chỉ được dùng $\alpha/M$. Với $20$ câu, mỗi câu dùng $0{,}05/20=0{,}0025$, và trong ví dụ độc lập, xác suất có báo nhầm giảm còn khoảng $0{,}04883$. Nếu các kiểm định phụ thuộc nhau thì phép nhân $0{,}95^{20}$ không còn dùng được, nên đừng mang con số 64% gán cho mọi đợt đánh giá. Nhưng chặn dưới đây vẫn đúng:

[[11 formula]]
% công thức (giữ nguyên): \Pr\left(\bigcup_i\mathrm{false\ rejection}_i\right)\leq\sum_i\Pr(\mathrm{false\ rejection}_i).
.cap Xác suất có ít nhất một báo động nhầm không vượt quá tổng các xác suất báo nhầm. Điều này đúng dù các kiểm định có liên quan với nhau hay không.
[[/]]

Với mỗi số hạng bên phải tối đa $\alpha/M$, cộng $M$ số hạng lại được tối đa $\alpha$. Điều kiện là từng kiểm định phải hợp lệ và danh sách câu hỏi phải chốt trước. Bonferroni không cứu được sai số chuẩn tính sai. Nó cũng không cứu được trường hợp bạn thử một trăm ý, vừa thử vừa đổi, rồi chỉ khai báo năm.

Vậy "danh sách câu hỏi" gồm những gì: các miền, các mô hình ứng viên, các chỉ số, hay các lần nhìn giữa chừng? Hãy chốt trước khi phân tích, vì nó tùy vào điều bạn muốn bảo vệ. Nếu chỉ cần một câu "mọi miền đều giữ được", [SY1](lesson:sy-retention-evidence) cho thấy có cách không phải chia $\alpha$. Và nhớ rằng p-value không cho biết xác suất giả thuyết không là đúng, cũng không cho biết hiệu ứng lớn bao nhiêu.

## SY2.4 | Chia dữ liệu làm ba, và khi nào cần chia lồng nhau

Quy trình cơ bản thì quen thuộc: tập huấn luyện để khớp mô hình, validation để chọn checkpoint, siêu tham số và teacher, tập test giữ riêng cho lần xác nhận cuối. Phần khó là chia sao cho đúng nghĩa. Nếu hai câu hỏi gần như trùng nhau nằm ở hai bên, tập giữ riêng trở nên dễ dãi. Hãy chia theo họ prompt, theo nguồn, theo người dùng hoặc theo thời gian, tùy bạn muốn mô hình suy rộng tới đâu. Với benchmark công khai còn một rủi ro nữa: "chưa dùng trong lần chạy này" không có nghĩa là mô hình chưa từng gặp nó lúc pretraining.

Đôi khi câu hỏi là về **cả quy trình chọn**: nếu giao công thức tìm kiếm này cho dữ liệu khác, nó có thường chọn được mô hình tốt không? Khi ấy ta dùng đánh giá lồng nhau. Vòng ngoài giữ riêng một phần để chấm; vòng trong chạy lại toàn bộ việc chọn trên phần còn lại, và không được nhìn kết quả vòng ngoài. Các lần chia vòng ngoài vẫn dùng chung nhiều dữ liệu huấn luyện, nên chúng chưa phải các lần lặp độc lập. Cách này tốn kém, chỉ nên dùng khi đúng là bạn đang hỏi câu đó.

Còn nếu lỡ nhìn tập test rồi quay lại sửa thiết kế? Từ lúc ấy nó thành dữ liệu phát triển cho vòng sau. Hãy nói thẳng rằng kết quả là thăm dò, và tìm một tập mới để xác nhận. Điều không nên làm là chỉ lưu config của checkpoint đẹp nhất rồi im lặng về những gì đã thử. [MR9](lesson:mr9) và [MR10](lesson:mr10) chỉ cách nối mỗi khẳng định với hồ sơ và với kết quả có thể bác bỏ nó.

## SY2.5 | Nhìn liên tục rồi dừng lúc đẹp

Có một kiểu chọn khó nhận ra hơn: chọn *thời điểm*. Bạn đang thu dữ liệu test, cứ mỗi giờ lại tính khoảng tin cậy 95%, và dừng ngay khi nó nằm trên $0$. Mỗi khoảng, xét riêng, được tính đúng cách. Nhưng bạn đã cho mình nhiều cơ hội gặp may, và luôn dừng đúng vào lúc gặp may. Mức 95% ghi trên giấy không còn là 95% nữa.

Dừng sớm dựa vào validation thì khác, đó là một quy tắc chọn và có thể thiết kế đàng hoàng. Nếu muốn nhìn giữa chừng trên dữ liệu kết luận, bạn có thể định trước số lần nhìn rồi chia $\alpha$ như ở mục trước, hoặc dùng các phương pháp tuần tự được thiết kế riêng cho việc này. Gọi khoảng tin cậy thường nhiều lần không biến nó thành phương pháp tuần tự.

Trong capstone, cách đơn giản là khóa quy tắc dừng theo validation, rồi làm một lần xác nhận độc lập trước khi viết báo cáo. [NE1](lesson:ne-efficiency) phân biệt lần đầu chạm đích với chạm đích ổn định; đòi hai lần chạm liên tiếp có ích, nhưng cũng chưa thay được một phương pháp tuần tự. Những lần chạy hỏng, quá giờ hoặc bỏ dở phải có mặt trong báo cáo. Nếu chỉ lấy trung bình các lần vượt ngưỡng, bạn lại đang chọn người thắng.

## SY2.6 | Cuốn sổ của đợt tìm kiếm

Lần chạy bạn chọn tốn $C$. Để tìm ra nó, bạn đã chạy $M$ lần, gọi teacher và bộ chấm, chịu vài lần hỏng và nhiều lượt đánh giá. Chi phí của cả đợt là tổng tất cả những thứ ấy. Người muốn làm lại từ đầu cần con số này. Người chỉ muốn triển khai mô hình thì quan tâm chi phí biên. Báo cả hai, và nói rõ chi phí tạo teacher dùng chung được chia thế nào theo quy ước ở [NE1](lesson:ne-efficiency).

Với mỗi lần thử, sổ ghi config và phiên bản mã, phiên bản của teacher, dữ liệu và bộ chấm, ngân sách dự định, chỉ số đo được, quyết định đưa ra sau đó, lý do dừng hoặc hỏng, và lần đó có nhìn tập test không. Seed và phiên bản mã giúp người khác chạy lại *một* lần chạy. Chúng không giúp họ đánh giá kết luận của bạn nếu dấu vết lựa chọn đã mất.

Bộ chấm hoặc dữ liệu được cập nhật có thể khiến điểm cũ và điểm mới không còn so được. Và một file CSV với số đã làm tròn thường không đủ để tính lại độ bất định, nên hãy lưu kết quả thô theo từng cặp khi có thể. Việc nào chưa chạy thì ghi là chưa chạy.

## SY2.7 | Thăm dò trước, xác nhận sau

Đọc tới đây, bạn có thể thấy mọi thứ đều đáng ngờ. Không cần như vậy. Thăm dò tự do là cách ta tìm ra kiểu hỏng và giả thuyết mới, chỉ cần dán đúng nhãn. Một phản ví dụ rõ ràng cũng đủ để bác bỏ một khẳng định "luôn luôn", dù bạn chưa biết hiện tượng ấy phổ biến tới đâu khi triển khai. Ngược lại, điểm trung bình tăng trên một phần dữ liệu đã chọn chưa cho biết nguyên nhân, cũng chưa cho biết điều đó còn đúng với tokenizer, miền hay họ mô hình khác. [CS1](lesson:cs-ablation-design) và [CS2](lesson:cs-benchmark-evidence) bàn từng loại câu hỏi này.

Trước khi kết luận, hãy thử viết đúng một câu có đủ: so với ai, trên quần thể nào, với chi phí bao nhiêu, độ bất định và cách chọn ra sao, giới hạn ở đâu. Bằng chứng tới đâu thì câu dừng ở đó: có phép tính hữu hạn thì nói về phép tính, đã đọc mã nguồn thì nói về mã nguồn, đã đo mô hình thì ghi rõ số lần chạy và ngân sách.

[[21 code]]
.title Điểm cao nhất kỳ vọng và xác suất báo nhầm
.prompt Trước khi chạy, tính tay $60-20\cdot2^{-M}$ cho $M$ bằng $1$, $2$, $4$ và $10$. Rồi đoán xem hai mươi kiểm định độc lập ở mức $0{,}05$ báo nhầm ít nhất một lần với xác suất bao nhiêu, trước và sau khi chia cho 20.
.explain Với $M=10$, điểm cao nhất kỳ vọng đã là $59{,}98$, gần chạm trần, trong khi mọi mô hình vẫn chỉ đáng $50$. Xác suất báo nhầm giảm từ $0{,}6415$ xuống $0{,}04883$ sau khi chia, vừa dưới mức chặn $0{,}05$. Hai con số cuối cần giả định độc lập, còn mức chặn thì không.
[[/]]

[[22 summary]]
.items
- Dùng validation để chọn là đúng việc của nó. Chỉ có điều, điểm của phương án được chọn đã lẫn may mắn, nên cần thêm một lần đo mới.
- Bonferroni kiểm soát báo động nhầm cho một danh sách câu hỏi chốt trước, với từng kiểm định hợp lệ. Nó không sửa được sai số tính sai, dữ liệu nhiễm hay việc đổi câu hỏi giữa chừng.
- Báo đúng những gì đã diễn ra: phần nào thăm dò, phần nào xác nhận, đã nhìn dữ liệu bao nhiêu lần và cả đợt tìm kiếm tốn bao nhiêu.
[[/]]

[[23 reflist]]
[[/]]

[[24 quiz]]
.qs
Q: Bốn mô hình có chất lượng thật đều là $50$, mỗi lần đo độc lập cho $40$ hoặc $60$ với xác suất như nhau. Điểm cao nhất kỳ vọng là bao nhiêu?
A) $50$
*B) $58{,}75$
C) $60$
D) $55$
E: Cả bốn cùng ra $40$ với xác suất $1/16$, nên kỳ vọng là $60-20/16=58{,}75$. Chất lượng thật vẫn là $50$; phần dôi ra là do chọn.

Q: Hai mươi kiểm định độc lập, thật ra không cái nào có hiệu ứng, mỗi cái báo nhầm với xác suất $0{,}05$. Xác suất có ít nhất một báo động nhầm?
A) $0{,}05$
B) $1$
*C) $1-0{,}95^{20}\approx0{,}6415$
D) $0{,}05/20$
E: Xác suất cả hai mươi cùng im lặng là $0{,}95^{20}$, và ta lấy phần bù. Phép nhân này cần các kiểm định độc lập.

Q: Cách chia $\alpha$ của Bonferroni cần điều kiện gì để có tác dụng?
A) Các kiểm định phải độc lập với nhau
B) Mọi p-value phải nhỏ
C) Mỗi kiểm định phải có cùng cỡ mẫu
*D) Danh sách câu hỏi chốt trước và từng kiểm định hợp lệ
E: Chặn tổng xác suất không cần độc lập. Nhưng nếu từng kiểm định tính sai, hoặc bạn thêm bớt câu hỏi sau khi nhìn dữ liệu, chia $\alpha$ cũng không cứu được.

Q: Bạn nhìn điểm trên tập test nhiều lần để chỉnh công thức huấn luyện. Lúc này tập test đang làm nhiệm vụ gì?
*A) Nó đã thành dữ liệu phát triển của vòng ấy
B) Nó vẫn là lần xác nhận độc lập
C) Không ảnh hưởng gì, vì không có gradient chạy qua
D) Nó chỉ là bộ nhớ đệm
E: Thông tin từ tập test đã đi vào mô hình qua các quyết định của bạn. Muốn xác nhận, bạn cần một tập khác chưa từng nhìn.

Q: Cứ mỗi giờ bạn tính khoảng tin cậy 95% và dừng ngay khi nó nằm trên $0$. Mức 95% còn đúng không?
A) Còn, vì mỗi khoảng đều tính đúng
*B) Không, vì bạn chọn thời điểm dừng dựa trên chính kết quả
C) Còn, nếu đòi hai lần liên tiếp nằm trên $0$
D) Còn, nếu giữ nguyên seed
E: Mức tin cậy ấy được tính cho một cỡ mẫu định trước. Nhìn nhiều lần rồi dừng lúc đẹp làm tăng xác suất báo nhầm. Hãy chốt lịch nhìn trước, hoặc dùng phương pháp tuần tự.

Q: Lần chạy được chọn tốn $C$. Chi phí của cả đợt tìm kiếm có phải là $C$ không?
A) Phải, vì chỉ dùng lần chạy ấy
B) Phải, nếu chỉ báo seed thắng
*C) Không, còn các lần thử khác, teacher, bộ chấm và những lần hỏng
D) Phải, nếu có báo điểm cao nhất
E: $C$ là chi phí của riêng lần chạy được giữ lại. Người muốn lặp lại cả quy trình phải trả cho mọi thứ đã giúp bạn tìm ra nó.
[[/]]
