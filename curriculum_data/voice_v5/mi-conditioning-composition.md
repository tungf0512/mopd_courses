@lesson mi-conditioning-composition | MI3 | Từ Integration tới Composition: Observable Routing, Hidden Context & Coverage của Kỹ năng Kết hợp
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.code.h3.p.summary.reflist.h3.p.quiz
@title
Giỏi từng kỹ năng đã đủ để phối hợp chúng chưa?
@short
Thông tin đầu vào và kỹ năng ghép
@lede
Mô hình giải toán đúng 90%, viết code đúng 90%. Đưa cho nó một đề vừa toán vừa code thì sao? Trước khi đoán, ta phải hỏi hai chuyện: student nhìn thấy gì trong prompt, và dữ liệu đã từng ghép hai kỹ năng ấy chưa.
@studio
- Bạn dùng nhãn miền để chọn teacher cho từng prompt, nhưng student không thấy nhãn. Giải thích cho đồng nghiệp vì sao có những prompt mà student không thể học đúng, dù hỏi teacher thêm bao nhiêu lần.
- Tự dựng lại hai quy tắc trên bốn đầu vào hai bit: cùng KL huấn luyện bằng $0$, nhưng trả lời ngược nhau ở hai đầu vào chưa gặp.
- Lập bảng đánh giá cho một mô hình của bạn, gồm kỹ năng đơn, tổ hợp quen, tổ hợp mới và tình huống phải sửa lỗi. Nhớ chỉ cho mô hình thấy những gì nó có khi triển khai.
@body

[[0 meaning]]
.why Loss huấn luyện chỉ ràng buộc student ở những đầu vào đã gặp, với những thông tin nó thật sự nhìn thấy. Hiểu hai giới hạn này, bạn sẽ biết khi nào điểm từng kỹ năng chưa nói được gì về bài toán kết hợp.
.learn
- Phân biệt "student thiếu thông tin" với "student có thông tin mà chưa biết dùng".
- Tính khoảng có thể của tỉ lệ thành công cả hai kỹ năng, từ tỉ lệ của từng kỹ năng.
- Dựng hai student cùng khớp hoàn hảo dữ liệu huấn luyện nhưng khác nhau ở tổ hợp mới.
.pre Chương 6 về nhiều teacher; xác suất có điều kiện ở PB1; KD5 về giới hạn của student; OD2 về những tiền tố student ghé qua.
.next MR8 về đo việc giữ và lấy lại kỹ năng cũ, MR9 về cách đánh giá cho đáng tin.
[[/]]

## MI3.1 | Người chọn teacher biết gì, student thấy gì?

Hai thầy cùng chấm một bài văn. Thầy A thích viết ngắn, thầy B thích viết dài. Hôm nay ai chấm thì chỉ phòng giáo vụ biết, còn học sinh không được báo. Em ấy nên viết ngắn hay dài? Học chăm tới mấy cũng không trả lời được, vì thông tin cần thiết không nằm trong tay em.

Pipeline nhiều teacher rất dễ tạo ra tình huống ấy. Bộ định tuyến, tức phần quyết định prompt nào gửi cho teacher nào, thường dựa vào nhãn miền, tên chuyên gia, đáp án ẩn hoặc mức suy nghĩ. Những thứ đó giúp *chọn teacher*, nhưng không tự chui vào prompt của *student*.

Thử với hai teacher ở MI2. Cùng một prompt $x$, một nửa số lần ta dùng teacher A, một nửa dùng teacher B. A cho $q_A(Y=1)=0{,}9$, B cho $q_B(Y=1)=0{,}1$. Student chỉ thấy $x$, nên nó chỉ có một phân phối $p(Y\mid x)$ cho cả hai trường hợp. Với forward KL, lựa chọn tốt nhất là trung bình cộng của hai đích: $p(Y=1\mid x)=\frac12\cdot0{,}9+\frac12\cdot0{,}1=1/2$. Nó không giống thầy nào cả, và loss kẹt ở mức sàn khoảng $0{,}368$ nat mà bạn đã tính.

Giờ thêm vào prompt một nhãn $Z$ cho biết đang theo A hay B, có mặt cả lúc huấn luyện lẫn lúc triển khai. Student đủ linh hoạt sẽ học hai phân phối riêng, khớp cả hai, và mức sàn về $0$ mà không cần mô hình to hơn.

Con robot ở [R12](lesson:rl-pomdp) từng kẹt y như vậy: trạm sạc chỉ nằm ở một phía hành lang, mà nhìn hai phía thì giống hệt nhau. Thứ cứu được nó là thêm thông tin, chứ không phải thêm sức tính. Vì vậy trước khi đổ cho năng lực của mô hình, hãy lập một bảng bốn cột: teacher, bộ định tuyến, student và người chấm, mỗi bên thấy những gì.

[[4 anim]]
% scene=route id=anim-mi-conditioning-composition-1
.lens Bộ định tuyến ở hoạt cảnh này chia token cho các chuyên gia bên trong một mô hình. Khi xem, hãy tự hỏi: nó dựa vào thông tin nào để chọn, và thông tin ấy có trong đầu vào không?
[[/]]

[[5 conceptlab]]
% model=teacher_mix id=mi-conditioning-composition-lab-1
.lens Kéo trọng số giữa hai teacher và nhìn đích chung dịch chuyển. Khi student không biết mình đang theo ai, một đích ở giữa là tất cả những gì nó học được.
[[/]]

## MI3.2 | Thiếu thông tin hay chưa biết dùng thông tin?

Hai kiểu hỏng này nhìn từ ngoài giống hệt nhau: student trả lời như nhau cho hai trường hợp đáng lẽ phải khác. Cách chữa thì khác hẳn.

Nếu nhãn $Z$ có trong prompt mà student vẫn lờ đi, hãy tìm lỗi ở optimizer, ở năng lực mô hình, hoặc ở dữ liệu. Nếu $Z$ không có lúc triển khai và cũng không suy ra được từ $x$, thì không thuật toán nào phân biệt nổi hai đích. Bạn có thể thêm nhãn vào bài test để xem hệ thống *được cấp thông tin* làm tốt tới đâu, một con số hữu ích, nhưng đừng báo nó như điểm của hệ thống thật.

Mức suy nghĩ (effort) là ví dụ hay gặp. Nó có thể là một token điều khiển mà student đọc được, có thể chỉ là ghi chú khi thu dữ liệu teacher, cũng có thể chỉ là ngân sách lúc đánh giá. Nếu teacher nghĩ lâu hơn mà prompt của student không ghi gì, student không có cách nào học được chuyện "khi nào nên nghĩ lâu". Phần suy luận ẩn của teacher cũng vậy, student không mặc nhiên xem được.

Khi điểm tăng, hãy chấm ở vài mức ngân sách token khác nhau. Nhờ đó bạn biết mô hình giỏi lên hay chỉ tập viết dài hơn.

## MI3.3 | 90% và 90% thì ra bao nhiêu?

Giả sử chuyện thông tin đã ổn, student thấy đủ những gì nó cần. Giờ mới tới câu hỏi ở đầu bài. Một student làm tốt đề toán, tốt đề code và biết nghe chỉ dẫn, mỗi thứ trong một đề riêng. Ta gọi đó là *tích hợp* kỹ năng. *Kết hợp* kỹ năng đòi hỏi nhiều hơn: trong cùng một đề phải suy ra công thức, viết code chạy đúng, rồi trả kết quả đúng định dạng cho công cụ. Điểm từng cột tăng chưa nói được đề kết hợp cũng tăng.

Gọi $A$ là "phần toán đúng", $B$ là "phần code đúng", cùng đo trên một bộ đề kết hợp. Ở MI2, ta tính tỉ lệ ít nhất một người đúng bằng cách cộng hai phần rồi trừ phần chung. Chuyển vế, phần chung là $P(A)+P(B)-P(A\cup B)$. Vì $P(A\cup B)$ không vượt quá $1$, phần chung ít nhất phải bằng $P(A)+P(B)-1$. Nó cũng không thể lớn hơn phần nhỏ hơn trong hai phần. Vậy nó bị kẹp như sau:

$$\max\big(0,\;P(A)+P(B)-1\big)\;\le\;P(A\cap B)\;\le\;\min\big(P(A),P(B)\big)$$

Với $P(A)=P(B)=0{,}9$, tỉ lệ cả hai cùng đúng nằm đâu đó từ $0{,}8$ tới $0{,}9$.

:::slow Đếm trên mười đề
Student làm mười đề, mỗi đề có phần toán và phần code. Toán sai đúng một đề, code cũng sai đúng một đề. Nếu toán sai ở đề 3 còn code sai ở đề 7 thì hỏng mất hai đề, còn tám đề trọn vẹn: $0{,}8$. Nếu cả hai cùng sai ở đề 3 thì chỉ hỏng một, còn chín đề: $0{,}9$. Hai bảng điểm từng phần giống hệt nhau trong cả hai trường hợp, nên chỉ nhìn chúng thì không biết mình đang ở đâu.
:::

Phép nhân $0{,}9\times0{,}9=0{,}81$ mà ta hay làm theo phản xạ chỉ đúng khi hai lỗi độc lập.

Còn nếu $90\%$ toán đo trên bộ đề toán và $90\%$ code đo trên bộ đề code thì sao? Khi đó ngay cả khoảng $[0{,}8;0{,}9]$ cũng không dùng được, vì hai con số không nói về cùng một bộ đề. Hãy định nghĩa thế nào là một đề kết hợp rồi đo thẳng trên nó.

## MI3.4 | Khớp hoàn hảo dữ liệu mà vẫn có hai cách hiểu

Đo thẳng trên đề kết hợp thì tốn công, nên dễ nảy ra ý tìm một đường tắt: cứ hạ KL huấn luyện về đúng $0$, student thành bản sao của teacher, mà teacher thì ghép được. Ta dựng một ví dụ nhỏ để thử xem đường tắt ấy có đi được không.

Đầu vào gồm hai bit $x=(u,v)$, có bốn khả năng. Dữ liệu huấn luyện chỉ chứa $00$ và $11$. Teacher cho xác suất $Y=1$ là $0{,}1$ ở $00$ và $0{,}9$ ở $11$. Hai student sau đều hợp lệ:

- Student thứ nhất nhìn bit đầu: $p_{\text{first}}(Y=1\mid u,v)=0{,}1+0{,}8u$.
- Student thứ hai nhìn bit sau: $p_{\text{second}}(Y=1\mid u,v)=0{,}1+0{,}8v$.

Trên $00$ và $11$ hai bit luôn bằng nhau, nên hai student trả lời y hệt teacher, KL bằng $0$ cả hai. Đưa đầu vào $10$: student thứ nhất nói $0{,}9$, student thứ hai nói $0{,}1$. Với $01$ thì đảo lại. Bên nào đúng còn tùy quy tắc thật dựa vào $u$ hay $v$, và dữ liệu huấn luyện không hé lộ điều đó.

Ví dụ này không nói rằng mạng nơ-ron không thể tổng quát hóa. Kiến trúc, cách huấn luyện hoặc chỉ một ví dụ $10$ có thể đẩy mô hình về đúng quy tắc. Nó chỉ cho thấy rằng loss huấn luyện bằng $0$ không phân xử được hai cách hiểu. Muốn biết student chọn cách nào, bạn phải hỏi nó ở $10$ và $01$.

:::far Hai cột luôn bằng nhau, vô số nghiệm
Trong dữ liệu huấn luyện, $u$ và $v$ là hai cột giống hệt nhau. [LA2](lesson:la-projection) đã gặp cảnh ấy: một phương trình cho hai ẩn thì có vô số nghiệm khớp hoàn hảo, và pseudoinverse chọn nghiệm ngắn nhất. Ở đây nghiệm ngắn nhất chia đều công, $0{,}1+0{,}4u+0{,}4v$. Nó cũng có KL huấn luyện bằng $0$, và trả lời $0{,}5$ tại $10$: một cách hiểu thứ ba. Cách chữa ở LA2 cũng là cách chữa ở đây, kiếm dữ liệu trong đó hai bit thay đổi riêng rẽ.
:::

## MI3.5 | On-policy có tự lấp chỗ trống không?

Bạn có thể hy vọng rằng on-policy sẽ lo việc ấy: student tự sinh thì ghé nhiều nơi hơn, chỗ trống dần được lấp. Hy vọng này đúng với tiền tố, còn với prompt thì không.

Rollout của student mở ra những *tiền tố* mới bên dưới các prompt đã có, trong đó có những đoạn viết dở và sai mà bài giải mẫu không bao giờ chứa. Đó là lợi ích thật. Nhưng nếu bộ lấy mẫu chưa từng đưa ra một *prompt* vừa toán vừa công cụ, student cũng chẳng tự nghĩ ra prompt ấy để luyện. Vậy nên hãy ghi riêng ba thứ: phủ được những prompt nào, phủ được những tiền tố nào, và ở đó teacher có trả lời được không. [OD2](lesson:od-state-coverage) nói kỹ về phân phối tiền tố và việc dùng lại dữ liệu cũ.

Khi đề đã là đề kết hợp, việc chọn teacher cũng khó hơn. Giao cả đề cho teacher toán thì chưa chắc nó chấm được phản hồi của công cụ. Đổi teacher theo từng token thì phần viết tiếp có thể thiếu nhất quán: ở [KD3](lesson:kd-mixtures), một teacher luôn viết AA, một teacher luôn viết BB, mà trộn từng token thì nửa số câu là AB và BA, thứ chẳng teacher nào viết. Nên xem kỹ nhãn của teacher ở những chỗ chuyển từ kỹ năng này sang kỹ năng kia, rồi so các cách định tuyến cứng, trộn đích và dạy theo giai đoạn trên cùng một bộ đề kết hợp.

## MI3.6 | Bảng đánh giá phải có những ô giao nhau

Từ các ví dụ trên, ta biết cần thêm gì vào bảng điểm. Ngoài các ô kỹ năng đơn, hãy có ô cho tổ hợp đã gặp, ô cho tổ hợp để riêng chưa từng huấn luyện, và ô cho tình huống phải gỡ lỗi giữa chừng. Chia dữ liệu theo mẫu đề hoặc họ bài toán, nếu không thì "tổ hợp mới" chỉ là đề cũ viết lại.

Ở mỗi ô, ghi tỉ lệ đạt **tất cả** yêu cầu cạnh điểm từng phần, và ghi xem kỹ năng nào làm hỏng cả bài. Nếu người chấm chỉ nhìn đáp án cuối, hãy nói rõ là các bước suy luận ở giữa và việc code chạy có đúng ý không chưa được kiểm.

Bài test phải cho student thấy đúng những gì nó có khi triển khai: không tên teacher, không phần suy luận ẩn, không nhãn định tuyến lấy từ đáp án. Muốn thử bản được cấp thêm thông tin thì cứ thử, nhưng để ở cột riêng. Khi so với mô hình gốc, một teacher, hay huấn luyện gộp từ đầu, cho tất cả cùng thông tin, cùng ngân sách, cùng cách sinh.

Cuối cùng là chuyện sai số. Sinh nhiều câu trả lời cho cùng một đề cho biết độ dao động khi *lấy mẫu*. Muốn biết độ dao động khi *huấn luyện*, bạn phải huấn luyện lại vài lần độc lập.

[[22 code]]
.title MI3 · Hai quy tắc trên bốn đầu vào
.prompt Tự điền bảng $2\times4$: hai student, bốn đầu vào $00$, $01$, $10$, $11$. Tính KL huấn luyện của từng student trước khi chạy.

Sau đó thêm $(1,0)$ vào `training`. Student nào còn giữ được KL bằng $0$?
.explain Cả hai student in ra KL huấn luyện $0$, còn ở hai đầu vào để riêng thì xác suất là $[0{,}9;0{,}1]$ và $[0{,}1;0{,}9]$. Trường hợp nhãn ẩn cho mức loss tối thiểu khoảng $0{,}368$ nat dù student đã chọn $1/2$. Mã coi quy tắc thứ nhất là teacher, nên thêm $(1,0)$ thì chỉ student thứ hai bị lộ.
[[/]]

## MI3.7 | Giữ được kỹ năng cũ chưa phải là ghép được chúng

Giả sử bạn đã làm rất cẩn thận: từng miền, từng mức suy nghĩ đều có số đo cho thấy kỹ năng được giữ. Bằng chứng ấy đúng, trong phạm vi những đề và thông tin đầu vào đã dùng để đo. Nó chưa nói gì về đề ghép hai miền mà mô hình chưa từng gặp, hoặc về một bản triển khai cho mô hình thấy ít thông tin hơn.

Khi chuyển sang hỏi về đề ghép, hãy coi đó là một câu hỏi mới, có đại lượng cần đo, chi phí và ngưỡng riêng, đặt ra trước khi đo. [SY1](lesson:sy-retention-evidence) bàn về phạm vi của một kết luận "giữ được". [SY2](lesson:sy-selection-validity) nhắc một lỗi âm thầm hơn: chỉnh mô hình nhiều lần trên bộ tổ hợp mới rồi vẫn gọi nó là bộ chưa từng đụng tới. Chia dữ liệu theo họ bài và hạn chế số lần mở tập test giúp tránh lỗi này. Thêm nhiều mẫu sẽ thu hẹp khoảng tin cậy, nhưng không bù được một loại đề còn thiếu.

[[25 summary]]
.items
- Thông tin mà bộ định tuyến hay teacher biết không tự có trong prompt của student. Thiếu nó, student chỉ học được một đích ở giữa.
- Hai kỹ năng cùng đạt $90\%$ trên một bộ đề kết hợp chỉ cho biết tỉ lệ cả hai cùng đúng nằm từ $80\%$ tới $90\%$. Muốn biết chính xác thì đo thẳng.
- Rollout on-policy thêm tiền tố mới dưới prompt cũ. Nó không thêm loại prompt chưa từng lấy mẫu.
[[/]]

[[26 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## MI3.8 | Dòng chữ "suy nghĩ kỹ" có thật sự điều khiển được mô hình?

Ta quay lại mức suy nghĩ để ráp các ý của bài vào một ví dụ. Cùng prompt $x$, teacher ở mức thấp trả lời một kiểu, ở mức cao nhất trả lời kiểu khác. Nếu student không thấy mức nào đang được dùng, nó gặp đúng tình huống hai thầy chấm văn ở đầu bài.

Đưa mức $e$ vào khuôn prompt thì student *có thể* phân biệt. Nó có làm thật không thì phải kiểm tra, trên prompt chưa gặp và với đúng cách ghép chuỗi khi triển khai. Người dùng chọn mức thấp cũng chưa bảo đảm số token thật sự thấp, càng chưa bảo đảm lời giải đúng. [KC1](lesson:kc-effort-budgets) tách hai vai: policy biết đổi cách trả lời theo mức, và bộ phân bổ quyết định chi bao nhiêu cho mỗi yêu cầu.

Hãy đánh giá riêng việc điều khiển mức suy nghĩ và việc ghép kỹ năng. Mô hình giải toán tốt ở mức cao nhất vẫn có thể lúng túng khi phải vừa làm agent, vừa gọi công cụ, vừa giữ ngân sách trong cùng một nhiệm vụ.

[[29 quiz]]
.qs
Q: Cùng một prompt $x$, một nửa số lần đích là $q_A(Y=1)=0{,}9$, một nửa là $q_B(Y=1)=0{,}1$, và student không biết đang theo ai. Với forward KL, nó nên chọn $p(Y=1\mid x)$ bằng bao nhiêu?
A) $0{,}9$
B) $0{,}1$
*C) $0{,}5$
D) $0{,}9$ hoặc $0{,}1$, tùy lần
>A) Bạn đang khớp riêng teacher A. Một nửa số lần đích là B, và ở đó $0{,}9$ bị phạt rất nặng.
>B) Bạn đang khớp riêng teacher B. Một nửa số lần đích là A, nên chọn $0{,}1$ thua nặng ở nửa ấy.
>D) Muốn đổi theo lần thì student phải biết lần này là A hay B. Nó chỉ thấy $x$, giống hệt nhau ở cả hai trường hợp.
E: Student chỉ có một phân phối cho $x$, và forward KL đẩy nó về trung bình cộng của hai đích: $\frac12(0{,}9+0{,}1)=0{,}5$. Không giống thầy nào cả. Thêm nhãn $Z$ vào prompt thì mâu thuẫn biến mất.
S: MI3.1

Q: Hai student cùng khớp teacher tuyệt đối ở $00$ và $11$. Chúng có buộc phải giống nhau ở $10$ và $01$ không?
*A) Không, dữ liệu chưa tách được $u$ với $v$
B) Có, vì cả hai cùng học từ một teacher
C) Có, vì KL huấn luyện của cả hai đều bằng 0
D) Có, nếu mạng đủ lớn để tổng quát hóa
>B) Teacher chỉ được hỏi ở $00$ và $11$. Ở $10$ và $01$ không có nhãn nào ràng buộc hai student.
>C) KL bằng 0 chỉ trên dữ liệu đã gặp. Student theo $u$ và student theo $v$ đều đạt 0, nhưng ngược nhau ở $10$.
>D) Kiến trúc có thể đẩy mô hình về một quy tắc, nhưng không có gì buộc quy tắc ấy là quy tắc thật. Phải hỏi thẳng ở $10$ và $01$.
E: $0{,}1+0{,}8u$ và $0{,}1+0{,}8v$ trùng nhau khi $u=v$ và ngược nhau khi $u\ne v$. Loss huấn luyện bằng 0 không phân xử được hai cách hiểu.
S: MI3.4

Q: Trên cùng một bộ đề kết hợp, $P(A)=P(B)=0{,}9$. Tỉ lệ cả hai cùng đúng nằm trong khoảng nào?
A) Đúng bằng $0{,}81$
B) $[0{,}81;\,0{,}9]$
C) $[0{,}9;\,1]$
*D) $[0{,}8;\,0{,}9]$
>A) $0{,}81$ chỉ đúng khi hai lỗi độc lập. Không có gì bảo đảm điều đó: lỗi có thể đi cùng nhau, hoặc tránh nhau.
>B) Phép nhân không phải cận dưới. Khi hai lỗi luôn rơi vào hai đề khác nhau, chỉ còn $1-0{,}1-0{,}1=0{,}8$.
>C) Cả hai cùng đúng không thể nhiều hơn từng phần đúng. Cận trên là $\min(0{,}9;0{,}9)=0{,}9$.
E: Cận dưới là $0{,}9+0{,}9-1=0{,}8$, khi hai lỗi không bao giờ trùng đề; cận trên là $0{,}9$, khi chúng luôn trùng. Con số $0{,}81$ cần thêm giả định hai lỗi độc lập.
S: MI3.3

Q: Toán đạt $0{,}9$ trên bộ đề toán, code đạt $0{,}9$ trên bộ đề code. Có suy ra được điểm đề kết hợp không?
A) Được, nếu hai lỗi độc lập với nhau
*B) Chưa được, hai số đo trên hai bộ đề khác
C) Được, nếu cả hai do cùng một mô hình làm
D) Được, dùng khoảng $[0{,}8;\,0{,}9]$ thay phép nhân
>A) Độc lập hay không là chuyện của hai lỗi trên cùng một đề. Ở đây hai con số đến từ hai bộ đề khác nhau.
>C) Cùng một mô hình chưa đủ. Đề kết hợp đòi hai kỹ năng trong một bài, thứ mà cả hai bộ đề riêng không đo.
>D) Khoảng ấy chỉ dùng được khi $A$ và $B$ đo trên cùng một bộ đề kết hợp. Ở đây điều kiện đó không có.
E: Phải định nghĩa đề kết hợp trước, rồi xem trên từng đề cả hai phần có cùng đúng không. Hai con số đo trên hai bộ đề riêng không nói về cùng một tập sự kiện.
S: MI3.3

Q: Student chỉ được rollout trên prompt $00$ và $11$. Việc đó có phủ luôn prompt $10$ và $01$ không?
A) Có, vì on-policy tự khám phá chỗ mới
B) Có, nếu câu trả lời sinh ra đủ dài
*C) Không, nó chỉ mở tiền tố dưới prompt cũ
D) Có, nếu lấy mẫu với top-k thật lớn
>A) On-policy mở ra tiền tố mới, những đoạn viết dở bên dưới prompt có sẵn. Prompt thì vẫn do bộ lấy mẫu đưa vào.
>B) Câu dài hơn chỉ là tiền tố dài hơn dưới cùng một prompt. Nó không đổi đề bài mà student nhận.
>D) Top-k lớn làm câu trả lời đa dạng hơn, vẫn dưới cùng prompt. Prompt $10$ phải có trong bộ lấy mẫu.
E: Rollout tạo ra tiền tố mới bên dưới prompt cũ. Prompt mới phải do bộ lấy mẫu đưa vào, nên hãy ghi riêng phần phủ prompt và phần phủ tiền tố.
S: MI3.5

Q: Bài test có gắn nhãn định tuyến lấy từ đáp án, còn khi triển khai thì không có nhãn. Nên hiểu điểm số ấy thế nào?
*A) Điểm của bản được cấp thêm thông tin, để cột riêng
B) Điểm dự kiến của hệ thống khi triển khai thật
C) Điểm thật, nếu nhãn chỉ ghi tên miền của đề
D) Vô dụng, nên bỏ hẳn khỏi báo cáo đánh giá
>B) Đầu vào lúc test khác đầu vào lúc triển khai. Hệ thống thật không có nhãn, nên phải đo lại không có nó.
>C) Nhãn nào lấy từ đáp án thì lúc triển khai cũng không có, dù trông vô hại. Bài test phải cho đúng những gì student thấy.
>D) Con số ấy có ích: nó cho biết thông tin kia đáng giá bao nhiêu. Chỉ đừng báo nó như điểm của hệ thống thật.
E: Đầu vào lúc test khác đầu vào lúc triển khai. Điểm này cho biết thông tin ấy đáng giá bao nhiêu, còn hệ thống thật thì phải đo lại không có nhãn.
S: MI3.6
[[/]]
