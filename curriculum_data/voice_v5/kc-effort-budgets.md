@lesson kc-effort-budgets | KC1 | Effort-Conditioned Policies và Phân bổ Compute: Relative Budgets, Constraints, Frontiers & Controllers
@sig frameworkmap.meaning.h3.p.anim.conceptlab.h3.p.h3.p.formula.p.h3.p.h3.p.h3.p.h3.p.code.h3.p.summary.reflist.quiz
@title
Nghĩ nhiều hay nghĩ ít: chia ngân sách suy luận cho từng câu hỏi
@short
Mức nỗ lực và ngân sách
@lede
Câu dễ mà nghĩ một nghìn token thì phí, câu khó mà nghĩ mười token thì hỏng. Ai là người quyết định câu nào đáng nghĩ lâu, và làm sao biết quyết định ấy tốt?
@studio
- Một bạn nói: "Có teacher cho cả ba mức nỗ lực thì student sẽ tự biết phân bổ sức lực." Hãy dùng ví dụ một học sinh làm bài thi có giờ để chỉ ra điều còn thiếu.
- Tự tính lại: luôn chọn low đạt chất lượng bao nhiêu, chọn low cho câu dễ và high cho câu khó đạt bao nhiêu và tốn bao nhiêu? Rồi tính phần thưởng $0{,}8$ và $0{,}7$ của hai chiến lược A và B.
- Bạn phải đánh giá một bộ chọn mức nỗ lực trước khi triển khai. Nó được nhìn thấy gì khi quyết định, đếm token ra sao, và bạn đo số lần vượt ngân sách, thời gian chờ và chất lượng thế nào?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Một mô hình nghe lời "hãy nghĩ kỹ" khác với một mô hình biết khi nào cần nghĩ kỹ. Bài này tách hai chuyện đó, định nghĩa rõ "ngân sách" là gì, rồi giải một ví dụ nhỏ để thấy chia sức cho đúng chỗ lợi tới đâu.
.learn
- Phân biệt bốn thứ cùng được gọi là ngân sách: ngưỡng tương đối theo bài, phạt khi vượt, phí theo từng token, và giới hạn cứng cho mỗi yêu cầu.
- Tính chất lượng và chi phí của một cách phân bổ, và nói được ví dụ ấy đã giả định những gì.
- Lập một phép đánh giá theo lĩnh vực và mức nỗ lực, dùng chi phí thật và tính cả lỗi của bộ chọn.
.pre Bài 10 về lưới teacher và ngân sách của Kimi, MI1 về đường biên Pareto, MI3 về nhãn mà student phải thấy, NE1 về cách tính chi phí. N6 sẽ bàn kỹ chuyện nghĩ thêm thì được gì.
.next KC2 về tín hiệu bị chặn và KC3 về rollout viết dở; SD6 về cách chọn giữa nhiều câu trả lời; MR9 về đánh giá cho đáng tin.
[[/]]

## KC1.1 | Nghe lời và tự quyết là hai chuyện

[Bài 10](lesson:kimi) để lại một chỗ hở: Kimi dạy student làm theo mức nỗ lực được yêu cầu, còn ai yêu cầu thì chưa nói. Giả sử mô hình nhận prompt $x$ kèm nhãn $e$ là low, high hoặc max, rồi viết câu trả lời theo $p(y\mid x,e)$. Cùng một bộ trọng số, nó học được nhiều cách tiêu token. Vậy ai điền $e$? Có thể là người dùng, chương trình gọi API, một mô hình nhỏ đứng trước để phân loại, hoặc chính mô hình tự quyết định viết tiếp hay dừng. Việc huấn luyện với teacher theo từng mức không trả lời câu hỏi này giúp bạn.

Ngay cả phần nghe lời cũng cần điều kiện. Nếu trong lúc học, cùng một prompt được dạy bởi teacher low rồi teacher max mà student không hề thấy nhãn, nó chỉ có thể học một kiểu lưng chừng. [MI3](lesson:mi-conditioning-composition) phân tích tình huống thiếu thông tin này. Có nhãn rồi thì vẫn phải thử xem nhãn có tác dụng thật không: độ dài, tỉ lệ đúng, cách gọi công cụ có đổi theo ý bạn không? Đổi chữ low thành max chưa chắc làm mô hình giải được bài khó hơn, có khi nó chỉ viết dài hơn.

[[4 anim]]
% scene=budget id=anim-kc-effort-budgets-1
.lens Tổng số đơn vị không đổi. Chọn trường hợp teacher đắt gấp đôi và xem phần nào phải nhường chỗ.
[[/]]

[[5 conceptlab]]
% model=cost id=kc-effort-budgets-lab-1
.lens Cho nhiều máy làm song song là một cách tiêu ngân sách khác. Tăng số máy và xem lúc nào chi phí phối hợp nuốt hết phần nhanh lên. Nhớ rằng tổng thời gian máy vẫn tăng.
[[/]]

## KC1.2 | Ngân sách bao nhiêu, đếm bằng gì?

"Ngân sách 200 token" nghe rõ ràng cho tới khi bạn hỏi: token nào? Theo §4.1.2 của báo cáo Kimi, general tasks đếm token suy nghĩ, còn việc của agent đếm toàn bộ phần sinh ra, gồm suy luận và tham số gọi công cụ. Con số 200 ở hai bên vì thế không so thẳng được. Phần công cụ trả về cũng không tự động nằm trong ngân sách, trừ khi bạn quy định như vậy.

Đếm gì đã rõ, còn bao nhiêu thì Kimi lấy mốc riêng cho từng bài: đo xem mô hình ban đầu dùng khoảng bao nhiêu token cho bài $x$, gọi là $b_0(x)$, rồi đặt ngưỡng $\tau b_0(x)$. Với $\tau=2$, bài có $b_0=100$ được dùng tới 200 token, bài có $b_0=400$ được dùng tới 800. Cùng một hệ số $\tau$ mà ngưỡng thật khác nhau, đúng như ta muốn. Tổng số token đã dùng $T(y)$ vượt ngưỡng thì phần thưởng bị ghi đè thành $-1$.

Điểm yếu của cách này là $b_0$ cũng chỉ là một ước lượng, có nhiễu, và có thể lệch ở vài lĩnh vực. Hãy ghi lại bạn đo $b_0$ thế nào, bằng phiên bản mô hình nào, và $\tau$ thay đổi ra sao. Gặp bài có $b_0$ bằng 0 hoặc bị thiếu thì phải định cách xử lý riêng, đừng thay bằng một số thật nhỏ cho xong.

## KC1.3 | Ba kiểu "đừng tiêu quá tay"

Bố mẹ có thể giữ con khỏi tiêu quá tay bằng ba cách: vượt mức thì phạt, tiêu đồng nào trừ điểm đồng ấy, hoặc khóa thẻ khi chạm mức. Với mô hình cũng vậy, và ba cách cho ba hành vi khác nhau. [R17](lesson:rl-constraints-risk) đã gặp chuyện này khi hỏi câu "đừng tốn quá nhiều" có những nghĩa gì; ở đây chi phí là số token.

Kiểu thứ nhất là ghi đè phần thưởng. Gọi $Y$ là kết quả đúng hay sai (1 hoặc 0), $T$ là số token, $B$ là ngưỡng. Trong ngưỡng thì nhận $Y$, vượt ngưỡng thì nhận $-1$ dù đúng hay sai. Lấy trung bình hai trường hợp, với $\mathbf1(T\le B)$ là công tắc bằng 1 khi còn trong ngưỡng và bằng 0 khi đã vượt:

[[10 formula]]
% công thức (giữ nguyên): \mathbb E[r_B]=\mathbb E[Y\mathbf1(T\leq B)]-\Pr(T>B)\quad\text{với binary base reward và over-budget override }-1.
.cap Số hạng đầu là xác suất vừa đúng vừa trong ngưỡng. Số hạng sau là xác suất vượt ngưỡng, bị trừ thẳng.
[[/]]

Kiểu thứ hai là tính phí đều, $\mathbb E[Y]-\lambda\,\mathbb E[T]$: token nào cũng bị trừ $\lambda$, kể cả khi còn xa ngưỡng. Kiểu thứ ba là giới hạn cứng, $\Pr(T>B)=0$: không câu nào được phép vượt.

Nhiều người nghĩ kiểu thứ nhất với mức phạt $-1$ là đủ để mô hình luôn ở trong ngưỡng. Ta thử hai chiến lược. Chiến lược A: 90% số lần làm đúng và trong ngưỡng, 10% số lần vượt ngưỡng. Phần thưởng trung bình là $0{,}9-0{,}1=0{,}8$. Chiến lược B: không bao giờ vượt, đúng 70% số lần, phần thưởng $0{,}7$.

Huấn luyện theo phần thưởng này sẽ chọn A, dù cứ mười yêu cầu lại có một lần vượt ngân sách. Điều này không lạ. Lúc bắt đầu viết, mô hình chưa biết lời giải sẽ dài bao nhiêu. Nghĩ kỹ thì đúng nhiều hơn nhưng thỉnh thoảng lố tay, và mức phạt $-1$ chưa đủ đắt để bỏ phần lợi ấy.

Vậy sao không cắt ngang khi chạm ngưỡng? Cắt được, nhưng câu trả lời có thể dừng giữa chừng, chưa có đáp án. Như thế cũng khác với để câu viết xong rồi mới phạt.

## KC1.4 | Một ví dụ tính tay: chia sức cho câu dễ và câu khó

Biết luật chơi rồi, giờ ta đóng vai người quyết định. Có 75% câu dễ, 25% câu khó. Mức low, high, max tốn 1, 3 và 6 đơn vị. Xác suất làm đúng câu dễ lần lượt là $0{,}8$, $0{,}9$, $0{,}92$. Với câu khó là $0{,}2$, $0{,}8$, $0{,}85$. Các số này do ta đặt ra, không phải kết quả của Kimi.

Trước hết, thử dùng một mức cho mọi câu:

- Luôn low: chi phí $1$, chất lượng $0{,}75\times0{,}8+0{,}25\times0{,}2=0{,}65$.
- Luôn high: chi phí $3$, chất lượng $0{,}875$.
- Luôn max: chi phí $6$, chất lượng $0{,}9025$.

Từ high lên max tốn gấp đôi mà chỉ thêm chưa tới 3 điểm phần trăm. Bây giờ thử low cho câu dễ và high cho câu khó. Chi phí là $0{,}75\times1+0{,}25\times3=1{,}5$, chất lượng là $0{,}75\times0{,}8+0{,}25\times0{,}8=0{,}8$.

Vì sao cách này lời? Nâng từ low lên high luôn tốn thêm 2 đơn vị. Với câu dễ, số tiền đó mua được $0{,}1$ chất lượng. Với câu khó, nó mua được $0{,}6$. Có cùng một đồng thì tiêu vào chỗ được nhiều hơn.

:::slow Đếm bằng 100 câu hỏi
Có 75 câu dễ, 25 câu khó, và 150 đơn vị để tiêu. Cho tất cả mức low: hết 100 đơn vị, đúng $60+5=65$ câu.

Còn 50 đơn vị. Mỗi lần nâng một câu từ low lên high tốn 2, vậy được nâng 25 câu. Nâng 25 câu dễ, mỗi câu thêm $0{,}1$ cơ hội đúng, được thêm khoảng $2{,}5$ câu. Nâng 25 câu khó, mỗi câu thêm $0{,}6$, được thêm 15 câu. Tổng là 80 câu đúng, chính là chất lượng $0{,}8$ ở trên.
:::

Nếu chi phí trung bình không được quá $1{,}5$, đây là cách tốt nhất trong cả 9 cách gán mức cho hai loại câu.

Trước khi áp dụng, hãy nhìn lại những gì ví dụ đã cho không. Ta biết chắc câu nào khó *trước khi* trả lời. Ta biết chính xác các xác suất. Ngoài đời, bộ phân loại sẽ đoán sai, bản thân nó cũng tốn compute và phải tính vào chi phí. Thêm nữa, trung bình $1{,}5$ không có nghĩa câu nào cũng dưới $1{,}5$: mỗi câu khó vẫn tốn 3. Nếu yêu cầu là giới hạn cho từng câu thì cách này không đạt.

## KC1.5 | Vẽ các lựa chọn lên một tấm bản đồ

Ở mục trên ngân sách $1{,}5$ được cho sẵn. Thường thì chưa ai chốt con số ấy, và bạn muốn nhìn mọi lựa chọn trước khi chốt. Mỗi cách phân bổ là một điểm: trục ngang là chi phí, trục dọc là chất lượng. Một điểm bị coi là thua hẳn nếu có điểm khác không đắt hơn, không kém hơn, và tốt hơn thật sự ở ít nhất một mặt. Bỏ hết những điểm thua hẳn, phần còn lại gọi là đường biên chất lượng và chi phí, tức đường biên Pareto ở [MI1](lesson:mi-objectives) với hai trục mới. Nó cho bạn thấy: muốn thêm chất lượng thì phải trả thêm bao nhiêu.

Đường biên phụ thuộc vào tập câu hỏi, cách đo và loại chi phí bạn chọn. Thêm giới hạn thời gian chờ hay số lần gọi công cụ, đường biên có thể đổi. Cũng đừng cộng phần trăm của các benchmark khác nhau thành một điểm khi chưa giải thích vì sao chúng nặng bằng nhau.

Có người chọn điểm trên đường biên bằng cách tối đa hóa $Q-\lambda C$, với $\lambda$ là giá bạn sẵn lòng trả cho mỗi đơn vị chi phí. Cách này tiện, nhưng khi chỉ có vài lựa chọn rời rạc, có những điểm nằm trên đường biên mà không giá trị $\lambda$ nào chọn tới. Bảng số ở KC1.4 có sẵn một điểm như thế: low cho câu dễ, max cho câu khó, chi phí $2{,}25$, chất lượng $0{,}8125$. Không cách nào vừa rẻ bằng nó vừa tốt hơn. Vậy mà nó nằm dưới đoạn thẳng nối hai điểm bên cạnh, $(1{,}5;\,0{,}8)$ và $(3;\,0{,}875)$, nên quét $\lambda$ kiểu gì cũng nhảy qua. Nếu bạn thật sự có một ngân sách cố định, hãy giải thẳng bài toán với ngân sách ấy.

Ta cũng có thể tung đồng xu giữa hai điểm bên cạnh kia. Chi phí *trung bình* cũng là $2{,}25$ mà chất lượng lên $0{,}8375$. Dĩ nhiên từng yêu cầu riêng lẻ vẫn có thể vượt hạn.

## KC1.6 | Nghĩ dài hơn, thử nhiều lần, hay kiểm tra kỹ hơn?

Từ đầu bài, mỗi mức nỗ lực chỉ là một cái giá kèm một tỉ lệ đúng, và ta chưa hỏi số token ấy được dùng vào việc gì. Bạn có thể viết một lời giải dài hơn, viết nhiều lời giải ngắn rồi bỏ phiếu, hoặc tìm kiếm có người kiểm tra. Cùng số token, ba cách cho kết quả khác nhau.

Với cách thử nhiều lần, có một con số hay làm người ta lạc quan quá mức: pass@k, tức xác suất có ít nhất một lời giải đúng trong $k$ lời giải. Nó giả định ai đó chỉ ra được lời giải đúng cho bạn. Ngoài thực tế bạn phải tự chọn, và chọn có thể sai. Các lời giải từ cùng một mô hình còn hay sai giống nhau, nên thêm phiếu bầu có khi chỉ làm đáp án sai thắng đậm hơn. [SD6](lesson:sd-decisions), [N6](lesson:n-reason) và [VR6](lesson:vr-evaluation) tách riêng chi phí và chất lượng của khâu chọn.

Một cách linh hoạt hơn là vừa viết vừa quyết định: nhìn phần đã có, rồi viết tiếp, kiểm tra lại hoặc dừng. Khi đó một nhãn $e$ ở đầu không mô tả hết được hành vi. Mô hình cần biết mình còn bao nhiêu ngân sách, và cần ước lượng được "nghĩ thêm thì lợi bao nhiêu". Đây là một hướng để bạn tìm hiểu tiếp, báo cáo Kimi không nói họ dùng bộ điều khiển kiểu này.

## KC1.7 | Kiểm tra một mô hình có nhiều mức nỗ lực

Hãy kẻ bảng: hàng là lĩnh vực, cột là mức nỗ lực, mọi ô dùng cùng một bộ câu hỏi giữ riêng. Mỗi ô ghi chất lượng, số token suy nghĩ và số token sinh ra theo đơn vị đã chốt, số lần gọi công cụ, thời gian chờ ở vài phân vị, tỉ lệ vượt ngân sách và tỉ lệ viết xong, cộng cả chi phí của bộ chọn và teacher. Rồi đọc bảng theo hai câu hỏi.

Câu thứ nhất: nhãn có điều khiển được không? Giữ nguyên prompt, chỉ đổi $e$, xem trung bình có tăng dần theo mức không. Từng câu riêng lẻ có thể không theo thứ tự, đó là chuyện bình thường, nhưng hãy ghi lại.

Câu thứ hai: student có học được từ teacher không? So ở cùng nhãn là một phép so, so ở cùng số token thật là phép so khác. Student giỏi hơn nhờ viết dài gấp đôi thì chưa chắc đã giỏi hơn khi ngân sách bằng nhau.

Nếu bạn tuyên bố hệ thống *tự* phân bổ, bộ chọn phải được đánh giá riêng: nó nhìn thấy gì, hay sai ở đâu, và ra sao khi loại câu hỏi thay đổi. Bài của Snell và cộng sự trong phần nguồn nghiên cứu việc phân bổ compute theo độ khó. Bảng số ở mục KC1.4 là của khóa học, không lấy từ bài đó. Bạn có thể mang bảng này quay lại [Chương 10](lesson:kimi) và đọc lưới teacher của Kimi lần nữa.

:::far Bộ chọn mức là một contextual bandit
Nhìn câu hỏi, chọn một trong ba mức, nhận về đúng hay sai trừ đi chi phí. Đó là contextual bandit ở [R5](lesson:rl-bandits): mỗi lượt được xem thêm thông tin trước khi chọn.

Nó cũng mang theo cái khó của bandit. Bạn chỉ thấy kết quả của mức đã chọn. Câu này dùng low mà sai thì dùng high có đúng không, nhật ký không nói. Vì vậy bộ chọn phải thỉnh thoảng thử mức mà nó đang chê.
:::

[[20 code]]
.title KC1 · Thử hết chín cách chia sức
.prompt Có hai loại câu và ba mức, nên có 9 cách gán. Hãy đoán cách nào tốt nhất khi chi phí trung bình không quá $1{,}5$, rồi chạy để kiểm tra. Sau đó nâng ngân sách lên 3, hoặc đổi tỉ lệ câu khó, và đoán lại.
.explain Chương trình duyệt cả 9 cách và chọn low cho câu dễ, high cho câu khó: chất lượng $0{,}8$, chi phí $1{,}5$. Hai con số cuối là phần thưởng $0{,}8$ của chiến lược hay vượt ngân sách và $0{,}7$ của chiến lược luôn trong ngưỡng. Mọi xác suất đều được cho sẵn, nên phần khó nhất ngoài đời, là đoán câu nào khó, chưa có ở đây.
[[/]]

## KC1.8 | Đường biên đẹp quá thì nên nghi

Bạn thử năm mươi bộ chọn, chấm trên cùng một tập kiểm tra, rồi vẽ đường biên từ những bộ tốt nhất. Đường ấy gần như chắc chắn đẹp hơn sự thật, vì trong số những bộ được chọn có những bộ chỉ gặp may. Ví dụ ở KC1.4 không có chuyện này do ta biết sẵn mọi xác suất. Với dữ liệu thật, hãy chọn trên một tập và xác nhận trên một tập khác, như [SY2](lesson:sy-selection-validity) hướng dẫn.

Nếu yêu cầu là "giảm compute mà không giảm chất lượng", hãy định trước mức giảm chấp nhận được cho từng lĩnh vực và tỉ lệ vượt ngân sách tối đa, theo cách của [SY1](lesson:sy-retention-evidence). Trung bình chung đạt yêu cầu vẫn có thể che một lĩnh vực đang tụt.

[[23 summary]]
.items
- Mô hình làm theo nhãn nỗ lực được yêu cầu chưa phải là mô hình biết chọn nhãn. Việc chọn cần được học và đo riêng.
- Giới hạn chi phí trung bình, giới hạn từng yêu cầu, cắt ngang khi đang viết, và phạt khi vượt là bốn luật chơi khác nhau. Phạt $-1$ vẫn để lọt những lần vượt ngân sách.
- Nên tiêu thêm compute ở chỗ mỗi đơn vị mua được nhiều chất lượng nhất. Kết quả tốt nhất trong một bảng số cho sẵn chưa nói gì về bộ chọn phải tự đoán độ khó.
[[/]]

[[24 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[25 quiz]]
.qs
Q: Một mô hình đã học $p(y\mid x,e)$ rất tốt. Nó đã biết chọn $e$ phù hợp cho từng câu hỏi chưa?
A) Rồi, vì hai việc là một
*B) Chưa chắc, làm theo mức và chọn mức phải được kiểm tra riêng
C) Rồi, nếu có đủ 9 teacher
D) Rồi, chỉ cần luôn đặt $e$ là max
E: Mô hình nghe lời khi được yêu cầu một mức. Quyết định mức nào đáng dùng là việc khác, và có thể chưa ai dạy nó.

Q: Hai bài có $b_0$ là 100 và 400, hệ số $\tau=2$. Ngưỡng của chúng là bao nhiêu?
A) 100 và 400
B) 200 và 400
*C) 200 và 800
D) Đều là 200
E: Ngưỡng là $\tau b_0(x)$, tính riêng cho từng bài. Cùng hệ số nhưng bài cần nhiều token hơn thì được cấp nhiều hơn.

Q: Chiến lược A có 90% số lần đúng và trong ngưỡng, 10% số lần vượt ngưỡng và bị ghi đè thành $-1$. Phần thưởng trung bình bằng bao nhiêu?
A) $0{,}9$
B) $0{,}7$
C) $1$
*D) $0{,}8$
E: $0{,}9\times1+0{,}1\times(-1)=0{,}8$. Con số này cao hơn một chiến lược không bao giờ vượt nhưng chỉ đúng 70%.

Q: 75% câu dễ dùng mức low giá 1, 25% câu khó dùng mức high giá 3. Chi phí trung bình bằng bao nhiêu?
*A) $1{,}5$
B) $3$
C) $1$
D) $2{,}5$
E: $0{,}75\times1+0{,}25\times3=1{,}5$. Riêng từng câu khó vẫn tốn 3.

Q: Cách chia ở câu trên có thỏa yêu cầu "mỗi yêu cầu không quá $1{,}5$" không?
A) Có, vì trung bình đúng bằng $1{,}5$
*B) Không, vì mỗi câu khó tốn 3
C) Có, vì chất lượng đạt $0{,}8$
D) Có, nếu phân loại luôn chính xác
E: Giới hạn trung bình và giới hạn cho từng yêu cầu là hai luật khác nhau. Phân loại đúng cũng không làm câu khó rẻ đi.

Q: Ta đã tìm được cách gán tốt nhất trong bảng số cho sẵn. Bộ chọn khi triển khai có chắc cũng tối ưu không?
A) Có, vì đã thử hết mọi cách
B) Có, nếu dùng cùng các nhãn nỗ lực
*C) Chưa, vì ngoài đời phải đoán độ khó và ước lượng các xác suất
D) Có, nếu cách ấy nằm trên đường biên
E: Bảng số cho ta biết trước câu nào khó và xác suất làm đúng. Bộ chọn thật không có những thứ đó, và loại câu hỏi còn thay đổi theo thời gian.
[[/]]
