@lesson rs-distill-reasoning | RS4 | Chưng Cất Suy Luận: Học Đáp Án, Học Lời Giải, Hay Học Cách Tìm?
@sig meaning.h3.p.p.anim.h3.p.p.p.p.h3.p.p.p.ul.p.p.h3.p.p.p.p.h3.p.p.formula.p.anim.h3.p.p.h3.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Chưng cất suy luận: học đáp án, học lời giải, hay học cách tìm?
@short
Chưng cất suy luận
@lede
Một student nhỏ học theo lời giải chi tiết nhất của teacher và làm đúng 21%. Bạn của nó chỉ học đáp án mà đúng 30%. Lời giải nhiều thông tin hơn, vậy cái gì đã hỏng?
@studio
- Giải thích cho người mới vì sao lời giải chi tiết nhất có thể là lời giải dạy kém nhất.
- Student nhớ được 4 bước. Bài gốc 12 bước nhỏ, gộp ba thì mỗi bước đúng $0{,}88$, gộp hai thì $0{,}94$, bước ngoài sức nhớ nhân thêm $0{,}8$. Tự tính xem nên dạy bằng 4 bước hay 6 bước.
- Bạn có một bộ chấm tốt, một teacher chỉ có API trả văn bản, và một student 1 tỉ tham số. Thiết kế thí nghiệm so ba gói: đáp án, lời giải, kết quả tìm kiếm, ở cùng số token lúc chạy.
@body

[[0 meaning]]
.why Khi muốn một mô hình nhỏ biết suy luận, quyết định đầu tiên là đưa cho nó cái gì để học. Bài này đặt ba loại tài liệu cạnh nhau, tính xem mỗi loại dạy được bao nhiêu, và chỉ ra ba tình huống mà tài liệu nhiều thông tin hơn lại cho kết quả tệ hơn.
.learn
- So lượng tín hiệu khi student học đáp án và khi học cả lời giải.
- Chọn độ dài lời giải vừa với sức của một student cụ thể.
- Mô tả vòng tìm kiếm rồi chưng cất, và đoán khi nào nó đi xuống.
.pre RS3 về tìm kiếm và trần của bộ chấm, bài 3 về OPD, KD5 về giới hạn của student. RS2 cho phần cảnh báo ở cuối bài.
.next Khi tự làm distillation suy luận, bạn sẽ dùng lại bài này ở khâu chọn dữ liệu: gửi gói nào, dài bao nhiêu, lọc bằng gì.
[[/]]

## RS4.1 | Ba gói quà của người thầy

Đề bài: $17\times24$ bằng bao nhiêu? Một teacher giỏi có thể gửi cho student ba thứ. Gói thứ nhất chỉ ghi 408. Gói thứ hai ghi cả đường đi: $17\times20=340$, $17\times4=68$, cộng lại là 408. Gói thứ ba là kết quả của một đêm làm việc: thử 16 đường, chấm từng đường, và gửi những đường sống sót.

Gói nào cũng gọi là "chưng cất suy luận", nhưng chúng dạy ba điều khác nhau. Nhiều người cho rằng gói sau luôn tốt hơn gói trước, vì nó chứa nhiều hơn. Bài này đi tìm chỗ điều đó đúng, và ba chỗ nó sai.

[[4 anim]]
% scene=rs4reach id=anim-rs-distill-reasoning-1
.lens Nhìn đường xanh dương ngay sau khi nó bước vào vùng hồng. Đổi sức nhớ của student và xem lời giải nào lên đầu.
[[/]]

## RS4.2 | Vì sao lời giải dạy nhanh hơn

Trước hết đếm chữ. Có 500 ví dụ, đáp án dài 2 token, lời giải dài 60 token. Chỉ học đáp án, student được sửa ở 1.000 token. Học cả lời giải là 31.000 token, gấp 31 lần. Mỗi token ấy là một lần cross-entropy lên tiếng, như ở [SF1](lesson:sft-objective).

Gấp 31 lần token chưa phải gấp 31 lần bài học. Phần lớn token trong lời giải là chữ student vốn đã đoán được. Giả sử có 50 token quen, mỗi token bất ngờ $0{,}1$ nat, và 10 token thật sự mới, mỗi token 2 nat. Lời giải mang 25 nat, đáp án mang khoảng 5 nat. Đo bằng độ bất ngờ của [IT1](lesson:it-coding), cả bài chỉ gấp chừng 6 lần.

Phần hơn ấy giúp được gì? Thử một câu đố. Tôi có một quy tắc ẩn: lấy $x$ nhân $a$, cộng $b$, giữ chữ số cuối, với $a$ và $b$ từ 0 tới 9. Vậy có 100 quy tắc. Tôi cho bạn một ví dụ: $x=3$ ra 5. Với mỗi $a$ luôn có đúng một $b$ làm ra số 5, nên bạn còn **10** quy tắc không phân biệt nổi. Giờ tôi viết thêm bước giữa: nhân xong được 1, cộng xong được 5. Chỉ $a=7$ làm $3a$ tận cùng bằng 1, và $b$ phải là 4. Còn đúng **một** quy tắc. Bước giữa đã cắt đi những cách hiểu sai mà vẫn ra đáp số đúng.

Kết quả của [Distilling Step-by-Step](https://arxiv.org/abs/2305.02301) hợp với cách nghĩ này. Ở đó lời giải được dùng làm nhiệm vụ học thêm bên cạnh nhiệm vụ đoán nhãn. Trên một benchmark, mô hình T5 770 triệu tham số học với 80% dữ liệu vượt PaLM 540 tỉ tham số được nhắc bằng vài ví dụ, còn fine-tune thường thì có đủ 100% dữ liệu vẫn chưa tới.

## RS4.3 | Lời giải hay mà student không theo nổi

Chỗ thứ nhất: lời giải quá sức. [KD5](lesson:kd-capacity) nói có những thứ student không vẽ được dù dữ liệu nhiều tới đâu. Với suy luận, một giới hạn dễ hình dung là sức nhớ.

Dựng một student đồ chơi. Bài gốc có 12 bước nhỏ, mỗi bước nó làm đúng $0{,}98$. Gộp hai bước nhỏ thành một thì mỗi bước lớn đúng $0{,}94$. Nhảy thẳng tới đáp án thì đúng $0{,}30$. Student chỉ giữ chắc được vài bước đầu; bước nào nằm ngoài sức nhớ thì xác suất đúng bị nhân thêm $0{,}8$. Các con số này do ta tự đặt để thấy cơ chế, chưa ai đo chúng trên một mô hình thật.

Với sức nhớ 6 bước:

- Lời giải đủ 12 bước nhỏ: $0{,}98^{12}\times0{,}8^6\approx0{,}206$.
- Lời giải 6 bước vừa: $0{,}94^6\approx0{,}690$.
- Chỉ học đáp án: $0{,}30$.

Lời giải chi tiết nhất thua cả việc chỉ học đáp án. Đưa đúng lời giải ấy cho student nhớ được 12 bước thì nó đạt $0{,}98^{12}\approx0{,}785$ và thành cách tốt nhất. Cùng một bài giảng, đổi người học thì đổi thứ hạng. [KD8](lesson:kd-pedagogical) đo "vừa sức" bằng bước gập ghềnh nhất; ở đây có thêm một giới hạn thứ hai, là số bước. Chia nhỏ quá thì hết chỗ nhớ, gộp nhiều quá thì mỗi bước thành một cú nhảy.

Có một cách nhẹ hơn là gửi **nhiều** lời giải khác nhau cho cùng một đề. [Symbolic Chain-of-Thought Distillation](https://arxiv.org/abs/2306.14050), với student từ 125 triệu tới 1,3 tỉ tham số, và [Fine-tune-CoT](https://arxiv.org/abs/2212.10071) đều thấy việc này giúp rõ rệt. Một cách giải thích, là suy đoán của ta chứ không phải kết luận của hai bài báo: trong nhiều lời giải thì dễ có một cái hợp với student hơn.

## RS4.4 | Bài mẫu không có chỗ vấp

Chỗ thứ hai: huấn luyện SFT trên lời giải của teacher là học **off-policy**. Student chỉ thấy những trang do teacher viết. Mà teacher gửi đi toàn bài trơn tru, nên student chưa từng thấy mình viết sai một bước rồi phải làm gì tiếp.

Cho bài 10 bước, student lỡ sai 5% ở mỗi bước. Nếu nó không biết sửa, cả bài đúng $0{,}95^{10}\approx0{,}599$. Nếu nó nhận ra và sửa được một nửa số lỗi, mỗi bước chỉ còn hỏng $2{,}5\%$, và cả bài đúng $0{,}975^{10}\approx0{,}776$. Khoảng chênh $0{,}18$ ấy không nằm trong bất kỳ bài mẫu trơn tru nào. Đây đúng là chuyện mở nhầm thư mục ở [OD2](lesson:od-state-coverage).

Có hai lối ra. Một là để student tự viết, teacher chấm ngay trên trang student viết: đó là OPD ở [bài 3](lesson:opd). Hai là giữ lại những chỗ vấp trong bài mẫu, để nhánh sai và lúc quay lui cùng xuất hiện. Lối thứ hai vẫn là lỗi của teacher, không phải lỗi của student, nhưng còn hơn không có lỗi nào để xem.

Off-policy không có nghĩa là vô dụng. Theo [báo cáo DeepSeek-R1](https://arxiv.org/abs/2501.12948), các bản R1-Distill chỉ dùng SFT, trên khoảng 800 nghìn mẫu do R1 sinh ra. Bản 32 tỉ tham số đạt 72,6% ở đề AIME 2024, trong khi chạy RL thẳng trên một mô hình nền cùng cỡ đạt 47,0%. Đó là một phép so trong một thiết lập, và nó hợp với nhận định ở [C1](lesson:rlvr) rằng teacher đưa được vào những lối giải mà mô hình chưa có.

## RS4.5 | Tìm kiếm làm thầy cho vòng sau

Gói thứ ba có một điểm lạ: người gửi có thể là **chính student**. Cho nó tìm kiếm thật kỹ, giữ những lời giải được bộ chấm nhận, rồi học lại chúng để lần sau làm được ngay trong một lần. Sau đó tìm kiếm tiếp, từ một điểm xuất phát tốt hơn. [Anthony và cộng sự](https://arxiv.org/abs/1705.08439) gọi vòng này là **expert iteration** và dùng nó cho trò cờ Hex: tìm kiếm trên cây lo phần nghĩ chậm, mạng nơ-ron lo phần phản xạ. [W3](lesson:wm-muzero) dùng cùng khuôn ấy.

Lấy lại các con số của [RS3](lesson:rs-search): student đúng $s=0{,}10$, bộ chấm nhận $r=90\%$ câu đúng và $f=5\%$ câu sai. Nếu student học khớp hoàn toàn những câu được nhận, tỉ lệ đúng ngay lần đầu ở vòng sau là

[[25 formula]]
% công thức (giữ nguyên): s'=\frac{s\,r}{s\,r+(1-s)\,f}
.cap Tỉ lệ đúng vòng sau bằng phần câu đúng trong đống được nhận ở vòng này.
[[/]]

Công thức này bạn đã gặp: nó chính là trần của tìm kiếm ở RS3. Vòng một, $0{,}10$ lên $0{,}667$. Vòng hai, $0{,}973$. Tức là **trần của cuộc tìm kiếm hôm nay thành điểm xuất phát của ngày mai**. Mỗi vòng, tỉ số đúng trên sai được nhân với $0{,}90/0{,}05=18$, như phép nhân ở [SI2](lesson:rsi-self-training). Chưng cất ở đây chuyển tính toán lúc chạy vào trọng số: trả tiền tìm kiếm một lần lúc dạy, rồi mỗi câu hỏi sau chỉ tốn một lần viết.

:::slow Vì sao tỉ lệ đúng nhảy từ 10% lên 67% chỉ sau một vòng?
Student viết 1000 lời giải: 100 đúng, 900 sai, tức cứ 1 câu đúng thì 9 câu sai. Bộ chấm giữ 90 câu đúng và 45 câu sai, giờ cứ 2 câu đúng thì 1 câu sai. Student học lại đúng đống 135 câu ấy, nên lần sau nó viết theo tỉ lệ 2 trên 1, tức $2/3$. Không có lời giải mới nào được phát minh. Ta chỉ vứt bớt câu sai rồi cho nó học phần còn lại.
:::

[[27 anim]]
% scene=rs4rounds id=anim-rs-distill-reasoning-2
.lens Theo tỉ lệ đúng từ vòng này sang vòng sau. Rồi thêm câu lách và nhìn phần lách dày lên trong lúc tỉ lệ đúng vẫn còn đẹp.
[[/]]

:::far Vòng này là policy iteration có thêm một mạng nơ-ron
[R6](lesson:rl-dp) lặp hai việc: chấm policy, rồi sửa nó cho tốt hơn. Ở đây tìm kiếm giữ vai người sửa: từ policy hiện tại, nó cho ra một policy tốt hơn nhưng đắt. Bước chưng cất ép policy đắt ấy vào một mạng chạy một lần. Bảng trong R6 ghi lại được chính xác mọi thứ, còn mạng thì có thể không vẽ nổi. Vì vậy câu hỏi của KD5 xuất hiện lại ở đây: sau khi ép, phần cải thiện còn lại bao nhiêu?
:::

## RS4.6 | Một phần trăm lớn dần

Chỗ thứ ba nằm ngay trong vòng lặp ấy. Thêm vào 1% lời giải lách, sai mà lần nào cũng được nhận. Lab cho thấy vòng ba vẫn rất đẹp, đúng $0{,}878$. Rồi nó đi xuống: vòng mười còn $0{,}777$, vòng hai mươi còn $0{,}549$, và từ vòng 22 lời giải lách nhiều hơn lời giải đúng. Ở RS3 lỗ hổng này chỉ làm hỏng một lần nộp. Khi chưng cất, nó được viết vào trọng số và truyền cho vòng sau.

Vòng lặp cũng không tạo ra được thứ chưa từng có. Đề nào tìm kiếm cũng không ra lời giải đúng thì không có dòng dữ liệu nào, và lúc ấy ta cần một teacher bên ngoài.

## RS4.7 | Student nên nghĩ dài bao nhiêu?

Học lời giải là học luôn độ dài. Giả sử một nửa bài mẫu dài 300 token, 30% dài 700, 20% dài 1.500. Trung bình là 660. Nếu khi triển khai bạn đặt trần 512, một nửa số bài sẽ bị cắt trước khi có đáp án. Student không sai ở suy luận, nó chỉ học thói quen của một người giàu token hơn.

Cách sửa rẻ nhất nằm ở khâu chọn dữ liệu: lấy bốn lời giải đúng cho mỗi đề, giữ bài ngắn nhất. Nếu bốn bài độc lập, chỉ còn $0{,}5^4=6{,}25\%$ số đề không có bài nào dưới trần. Muốn giữ cả hai kiểu, hãy gắn nhãn mức nỗ lực và cho student thấy nhãn, như [KC1](lesson:kc-effort-budgets).

## RS4.8 | Chép được lời giải, đã học được cách nghĩ chưa?

[RS2](lesson:rs-faithfulness) cảnh báo rằng lời giải viết ra chưa chắc là lý do thật của đáp án. Teacher có thể đã nhận ra dạng đề rồi mới viết lời giải cho đẹp. Student chép theo sẽ học được giọng văn của một bài giải, còn cái mẹo nhận dạng thì không ai kể cho nó.

Vì vậy đừng chấm student bằng độ giống. Sửa một con số ở bước giữa rồi cho nó viết tiếp: đáp án có đổi theo không? Đổi đề sang dạng chưa có trong bài mẫu: nó còn đúng không? Rồi so với một student chỉ học đáp án, ở cùng số token lúc chạy.

Nếu phải chọn nhanh, hãy nhìn student trước. Nó đã làm được phần lớn các bước thì cho nó tự viết và chấm tại chỗ. Nó thiếu hẳn một lối giải thì gửi lời giải vừa sức. Có bộ chấm tốt mà không có teacher thì dùng tìm kiếm làm thầy. Còn một câu hỏi vẫn mở: khi chưng cất kết quả tìm kiếm, ta nên dạy cả cách tìm (thử, thấy sai, quay lui) hay chỉ dạy đường thẳng tới đích? Cách đầu dài và tốn token, cách sau ngắn nhưng xóa mất chỗ vấp.

[[38 code]]
.title RS4 · Ba gói bài học trên một student đồ chơi
.prompt Tính tay hai số trước khi chạy: student nhớ 6 bước đạt bao nhiêu với lời giải 12 bước nhỏ, và tỉ lệ đúng sau một vòng tìm kiếm rồi học lại. Rồi đổi `FADE` từ `0.8` thành `0.95`, tức là quên nhẹ hơn, và đoán xem lời giải 12 bước có vượt lời giải 6 bước không.
.explain Trong bảng ở phần 3, tìm ô lớn nhất của từng hàng: sức nhớ 3 thì chọn 3 bước, sức nhớ 6 và 8 chọn 6 bước, sức nhớ 12 chọn 12 bước. Phần 5 và 6 chạy cùng một vòng lặp, chỉ khác $1\%$ câu lách: một bên lên gần 1, bên kia đạt đỉnh ở vòng 3 rồi tụt. Mọi xác suất là số tự đặt, và bước học được coi là khớp hoàn toàn với dữ liệu.
[[/]]

[[39 conceptlab]]
% model=coverage id=clab-rs-distill-reasoning
.lens Coi hành động A là đi theo bài mẫu trơn tru, B là việc student phải làm khi đã lỡ sai. Dữ liệu của teacher không có B: tăng xác suất gặp B và xem hai thế giới cùng khớp dữ liệu tách nhau tới đâu.
[[/]]

[[40 summary]]
.items
- Lời giải cho nhiều token giám sát hơn, nhưng ích lợi thật nằm ở các bước loại được cách hiểu sai mà vẫn ra đúng đáp số.
- Lời giải tốt nhất tùy student. Quá nhiều bước thì hết sức nhớ, quá ít bước thì mỗi bước thành cú nhảy.
- SFT trên bài mẫu trơn tru là off-policy: student không thấy cách sửa lỗi của chính mình.
- Tìm kiếm rồi chưng cất biến trần của vòng này thành điểm xuất phát của vòng sau, và cũng khuếch đại lỗ hổng của bộ chấm.
- Student học cả độ dài lẫn giọng văn của teacher. Muốn biết nó học được cách nghĩ hay chưa thì phải thử riêng.
[[/]]

[[41 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[42 quiz]]
.qs
Q: Quy tắc ẩn: lấy $x$ nhân $a$, cộng $b$, giữ chữ số cuối, $a$ và $b$ từ 0 tới 9. Bạn chỉ thấy một ví dụ gồm $x$ và đáp án. Còn bao nhiêu quy tắc hợp với ví dụ ấy?
A) Đúng 1 quy tắc
B) Cả 100 quy tắc
*C) Đúng 10 quy tắc
D) Đúng 90 quy tắc
>A) Một quy tắc là khi bạn thấy thêm kết quả sau phép nhân. Chỉ có đáp án thì $a$ nào cũng tìm được một $b$ để bù lại.
>B) Ví dụ ấy vẫn loại được nhiều: với một $a$ cố định, chín trong mười giá trị $b$ cho ra chữ số khác.
>D) 90 là số quy tắc bị loại. Đề hỏi số quy tắc còn hợp với ví dụ.
E: Với mỗi $a$ trong 10 giá trị có đúng một $b$ làm ra đáp án ấy, nên còn 10 quy tắc. Muốn tách chúng ra, bạn cần thêm ví dụ, hoặc cần thấy bước giữa của chính ví dụ này.
S: RS4.2

Q: Student giữ chắc được 6 bước; mỗi bước nằm ngoài bị nhân thêm $0{,}8$. Mỗi bước nhỏ đúng $0{,}98$. Dạy bằng lời giải 12 bước nhỏ thì nó đúng khoảng bao nhiêu?
*A) Khoảng $0{,}21$
B) Khoảng $0{,}78$
C) Khoảng $0{,}26$
D) Khoảng $0{,}89$
>B) $0{,}98^{12}\approx0{,}785$ là khi nhớ được đủ 12 bước. Bạn chưa tính sáu bước nằm ngoài sức nhớ.
>C) Bạn mới tính phần phạt $0{,}8^6\approx0{,}262$. Mỗi bước vốn chỉ đúng $0{,}98$, nên còn phải nhân thêm $0{,}98^{12}$.
>D) $0{,}98^6\approx0{,}886$ là xác suất qua được sáu bước đầu. Bài còn sáu bước nữa, và chúng khó hơn.
E: Mười hai bước cho $0{,}98^{12}\approx0{,}785$. Sáu bước nằm ngoài sức nhớ nhân thêm $0{,}8^6\approx0{,}262$. Tích là khoảng $0{,}206$, thấp hơn cả $0{,}30$ của việc chỉ học đáp án.
S: RS4.3

Q: Bạn SFT student trên 100 nghìn lời giải trơn tru, đều đã kiểm đúng. Khi tự viết, nó lỡ sai một bước rồi cứ thế đi tiếp. Cách nào nhắm thẳng vào lỗi này?
A) Thêm 100 nghìn lời giải trơn tru nữa của teacher
B) Lọc lại dữ liệu ấy bằng một bộ chấm chặt hơn
C) Rút ngắn mọi lời giải xuống còn khoảng một nửa
*D) Cho nó tự viết, rồi nhờ teacher chấm bài ấy
>A) Thêm bài trơn tru thì student lỡ tay ít hơn một chút, nhưng vẫn chưa thấy trang nào chỉ cách làm sau khi đã sai.
>B) Dữ liệu vốn đã đúng cả. Thứ thiếu là những trang có lỗi của student, và lọc chỉ bớt đi chứ không thêm vào.
>C) Bài ngắn hơn thì ít chỗ để sai hơn, còn khi đã sai thì student vẫn không biết sửa.
E: Dữ liệu không sai, nó chỉ thiếu những trạng thái mà student tự gây ra. Để student viết rồi chấm trên chính bài ấy là cách duy nhất trong bốn cách tạo ra các trang như vậy. Đó là phần "on-policy" của OPD.
S: RS4.4

Q: Student đúng 25%. Bộ chấm nhận 80% câu đúng và 10% câu sai. Tìm kiếm, giữ các câu được nhận rồi học lại khớp hoàn toàn. Tỉ lệ đúng ngay lần đầu ở vòng sau là?
A) Khoảng 80%
*B) Khoảng 73%
C) Khoảng 20%
D) Khoảng 67%
>A) 80% là khả năng một câu đúng được nhận. Trong đống được nhận còn có câu sai lọt lưới, nên phải chia lại.
>C) $0{,}25\times0{,}8=0{,}2$ là phần câu đúng được giữ, tính trên mọi câu đã viết. Student chỉ học đống được giữ, nên phải chia cho cả đống ấy.
>D) 67% là kết quả với các con số trong bài: đúng 10%, nhận 90% và 5%. Đề đã đổi cả ba con số.
E: Phần đúng còn $0{,}25\times0{,}8=0{,}2$, phần sai còn $0{,}75\times0{,}1=0{,}075$. Chia lại: $0{,}2/0{,}275\approx0{,}73$. Đó cũng là trần của tìm kiếm ở vòng này.
S: RS4.5

Q: Bộ chấm luôn cho qua một loại lời giải lách, lúc đầu chỉ chiếm 1%. Bạn tìm kiếm rồi chưng cất ba vòng và thấy điểm tăng đẹp. Nên hiểu ba vòng ấy thế nào?
*A) Chưa yên tâm được, vì phần lách lớn chậm rồi mới lấn át
B) Lỗ hổng 1% quá nhỏ, nên các vòng sau sẽ dần xóa nó đi
C) Lời giải lách đã hết, nếu còn thì điểm phải giảm ngay
D) Điểm tăng nghĩa là bộ chấm cũng khá lên cùng student
>B) Mỗi vòng nhân phần lách với tỉ lệ lọt 100%, cao hơn 90% của câu đúng. Nhỏ tới đâu nó cũng lớn dần, chỉ là lâu hơn.
>C) Mấy vòng đầu, câu sai thường bị loại rất nhanh nên điểm vẫn tăng. Phần lách lớn lên bên dưới con số đẹp ấy.
>D) Bộ chấm không được huấn luyện ở vòng nào cả. Nó vẫn mang đúng lỗ hổng của ngày đầu.
E: Mỗi vòng, lời giải lách lọt 100% còn lời giải đúng chỉ 90%, nên tỉ số nghiêng dần về phía lách. Trong lab, đỉnh nằm ở vòng 3 và lách vượt lên từ vòng 22.
S: RS4.6

Q: Student viết lời giải giống teacher tới từng câu và đáp án cũng đúng. Phép thử nào cho biết đáp án có dựa vào lời giải không?
A) Đo độ giống giữa hai lời giải bằng một mô hình chấm
B) Đếm số token xem nó có nghĩ dài như teacher không
*C) Sửa một con số ở bước giữa rồi cho nó viết tiếp
D) Cho nó làm lại đề ấy nhiều lần rồi bỏ phiếu chọn
>A) Độ giống nói về cách viết. Một lời giải giống hệt vẫn có thể chỉ là phần trang trí cho một đáp án đã có sẵn.
>B) Dài như teacher có thể chỉ vì nó học thói quen viết dài. Độ dài không cho biết các bước có được dùng tới hay không.
>D) Bỏ phiếu cho biết đáp án ổn định tới đâu. Nó không đụng tới lời giải, nên không tách được hai khả năng.
E: Nếu bước giữa đã đổi mà đáp án vẫn giữ nguyên, lời giải có thể không gánh việc gì. Muốn biết thứ này có gây ra thứ kia không thì phải can thiệp vào nó, còn ba cách kia chỉ quan sát.
S: RS4.8

[[/]]
