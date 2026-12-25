@lesson fn-binary-group | FN1 | Chỉ Khen, Chỉ Chê Hay Trừ Trung Bình: Phần Thưởng Nhị Phân Trong Một Nhóm
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.ul.p.h3.p.p.p.h3.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Chỉ khen, chỉ chê, hay trừ trung bình?
@short
Khen hay chê trong một nhóm
@lede
Mô hình gian lận, bạn tăng mức phạt lên gấp mười. Advantage không đổi một chữ số nào. Hình phạt của bạn đã biến đi đâu?
@studio
- Một bạn vừa nâng mức phạt từ $-3$ lên $-30$ và thắc mắc sao log advantage y như cũ. Bạn giải thích cho bạn ấy thế nào, không dùng công thức?
- Nhóm tám câu có năm câu đúng. Hãy tính trung bình, độ lệch chuẩn và hai mức advantage, rồi kiểm tra tổng lực kéo lên có bằng tổng lực đẩy xuống không.
- Bài này nêu giả thuyết rằng độ khó ban đầu quyết định "chỉ chê" hiệu quả hay sụp đổ. Hãy thiết kế một thí nghiệm tách ảnh hưởng của độ khó khỏi ảnh hưởng của cách chấm. Kết quả nào sẽ khiến bạn bỏ giả thuyết ấy?
@body

[[0 meaning]]
.why Trước khi tới được mô hình, phần thưởng $0/1$ phải đi qua một phép trừ trung bình và một phép chia độ lệch chuẩn. Ra khỏi đó, nó đã thành một thứ khác. Hiểu phép biến đổi này, bạn sẽ biết vì sao có những hình phạt nặng tới mấy cũng không ai nghe thấy.
.learn
- Tính advantage cho một nhóm tám câu có $n$ câu đúng.
- Chứng minh rằng trừ đi một hằng số không làm đổi gradient kỳ vọng.
- Nhận ra khi nào hình phạt mất hết tác dụng, và phải sửa ở đâu.
.pre Bài 2 về cách GRPO lấy trung bình nhóm làm mốc, F3 về lý do trừ mốc không làm lệch gradient, PG3 về độ lệch chuẩn của nhóm.
.next FN2 theo dõi từng đề một theo thời gian.
[[/]]

## FN1.1 | Hai câu đúng, sáu câu sai

Bạn cho mô hình viết tám câu trả lời cho cùng một đề. Hai câu đúng, được 1 điểm. Sáu câu sai, được 0. GRPO không dùng thẳng các điểm này. Nó trừ đi trung bình của nhóm rồi chia cho độ lệch chuẩn, và kết quả gọi là advantage: câu này hơn hay kém bạn cùng nhóm bao nhiêu.

Ta tính thử. Trung bình là $2/8=0{,}25$. Độ lệch chuẩn là $\sqrt{0{,}25\times0{,}75}\approx0{,}433$. Vậy mỗi câu đúng nhận $(1-0{,}25)/0{,}433\approx+1{,}73$, mỗi câu sai nhận $(0-0{,}25)/0{,}433\approx-0{,}58$.

Giờ cộng riêng từng phe. Lực kéo lên là $2\times1{,}73=3{,}46$. Lực đẩy xuống là $6\times0{,}58$, cũng bằng $3{,}46$ nếu không làm tròn giữa chừng. Lần nào cũng vậy, vì đã trừ trung bình thì tổng advantage trong nhóm luôn bằng 0. Nghĩa là với phần thưởng đúng/sai, GRPO luôn dùng một nửa sức để khen và một nửa để chê. Bài viết dài của [iykshani](https://x.com/iykshani/status/2132494929977065958) đặt ra một câu hỏi rất hay từ đây: nếu chỉ giữ lại một nửa thì sao?

[[4 anim]]
% scene=grouprew id=anim-fn-binary-group-1
.lens Đi tới bước cuối, nhân mọi điểm với 10. Trước khi bấm, hãy đoán các cột advantage sẽ cao lên bao nhiêu.
[[/]]

## FN1.2 | Ba cách chấm, một gradient kỳ vọng

Ta đặt tên cho ba cách chấm. "Chỉ khen": câu đúng được 1, câu sai được 0, không trừ gì cả. "Chỉ chê": câu đúng được 0, câu sai bị $-1$. Cách thứ ba là trừ trung bình như ở trên.

Trực giác bảo rằng khen và chê phải dạy ra hai mô hình khác nhau. Nhưng hãy để ý: "chỉ chê" chính là "chỉ khen" trừ đi 1, và cách thứ ba cũng chỉ là trừ một con số khác. Vậy câu hỏi rút lại thành: trừ một hằng số $b$ khỏi phần thưởng thì gradient trung bình có đổi không? Đây đúng là câu hỏi về baseline mà [F3](lesson:g1-grad) đã trả lời.

[[7 formula]]
% công thức (giữ nguyên): \mathbb E_{y\sim\pi}\big[(R(y)-b)\,\nabla\log\pi(y)\big]=\mathbb E_{y\sim\pi}\big[R(y)\,\nabla\log\pi(y)\big]\quad\text{với mọi hằng số } b
.cap Trừ bao nhiêu cũng được, gradient trung bình vẫn thế, miễn là các câu trả lời lấy từ chính policy $\pi$.
[[/]]

Gradient trung bình không đổi. Lý do là $\nabla\log\pi(y)$, hướng làm câu $y$ dễ xuất hiện hơn, có trung bình bằng 0 dưới chính $\pi$, nên phần nhân với $b$ biến mất.

:::slow Vì sao trung bình ấy bằng 0?
Lấy một đề chỉ có hai đáp án, mô hình chọn câu đúng với xác suất $0{,}25$, điều khiển bằng một tham số duy nhất. Gặp câu đúng, hướng đẩy là $1-0{,}25=+0{,}75$. Gặp câu sai, hướng đẩy là $-0{,}25$.

Trung bình là $0{,}25\times0{,}75-0{,}75\times0{,}25=0$. Câu hiếm có cú đẩy mạnh, câu hay gặp có cú đẩy nhẹ, và hai bên vừa đủ bù nhau. Thưởng thêm 100 điểm cho mọi câu thì cả hai cú đẩy cùng phóng to, trung bình vẫn là 0.
:::

Vì vậy nếu lấy mẫu đúng từ policy hiện tại, **cả ba cách có cùng gradient kỳ vọng**. Lab tính chính xác trên một bài toán tám đáp án: gradient kéo câu đúng lên bằng $0{,}1411$, dù chấm kiểu nào.

Chỗ khác nhau là phương sai, tức một mẫu riêng lẻ lệch khỏi trung bình ấy nhiều hay ít. Chỉ khen cho $0{,}120$. Chỉ chê cho $0{,}641$. Chấm $+\tfrac12$ và $-\tfrac12$ cho $0{,}178$. Trừ trung bình cho $0{,}094$, thấp nhất.

Vì sao chỉ chê lại nhiễu đến vậy? Ở đây xác suất đúng chỉ có 17%, nên phần lớn mẫu là câu sai. "Chỉ chê" vì thế đẩy mạnh ở hầu hết mọi mẫu, mỗi lần một hướng, và trông vào việc các cú đẩy ấy triệt tiêu lẫn nhau.

## FN1.3 | Lý thuyết nói giống nhau, thực nghiệm nói khác

Nếu chỉ tính trung bình thì chọn cách chấm nào cũng được. Nhưng hai thí nghiệm trên mô hình thật lại thấy khác biệt lớn, và chúng còn trái ngược nhau.

Trên một mô hình toán 7 tỉ tham số, bài [The Surprising Effectiveness of Negative Reinforcement](https://arxiv.org/abs/2506.01347) thấy "chỉ chê" cải thiện pass@k trên toàn dải tới $k=256$. (Pass@k là xác suất có ít nhất một câu đúng khi thử $k$ lần.) "Chỉ khen" thì tăng pass@1 nhưng giảm pass@k ở $k$ lớn, vì các câu trả lời kém đa dạng đi.

Trên một nhiệm vụ viết câu với mô hình 0,5 tỉ tham số, lúc đầu chỉ đúng 17%, tác giả bài viết ở FN1.1 thấy điều ngược lại. Trừ trung bình đạt 98 tới 99,5%. Chỉ khen đạt 86 tới 98,5%. Còn chỉ chê rơi về 0% ở cả ba seed.

Bài toán tám đáp án trong lab không giúp phân xử: cả bốn cách chấm đều tới khoảng 99%, và trong 200 seed không lần nào kẹt. Khác biệt ở mô hình thật vì thế phải đến từ những thứ nằm **ngoài** công thức kỳ vọng. Có vài ứng viên:

- **Bước học không nhỏ vô hạn.** Khi phương sai cao, một bước có thể lệch xa tới mức không quay về được, nhất là khi chính policy mới ấy lại sinh ra mẫu cho bước sau.
- **Không gian đáp án khổng lồ.** Đẩy một câu sai xuống thì xác suất của nó phải chảy sang câu khác. Trong bảng tám ô, nó dễ chảy trúng câu đúng. Giữa hàng tỉ câu, phần lớn chỗ nó chảy tới cũng là câu sai.
- **Điểm xuất phát.** Mô hình toán 7 tỉ đã đúng hơn 60%, nên đẩy câu sai xuống thường dồn sang câu đúng. Ở mức 17% thì không được như vậy.

Các ý này hợp với cả hai kết quả, nhưng hiện mới là giả thuyết. Muốn kiểm tra, hãy giữ nguyên mô hình và chỉ đổi độ khó của đề, sao cho tỉ lệ đúng ban đầu lần lượt là 17%, 40% và 65%.

## FN1.4 | Nhóm đồng nhất thì im lặng

Đến đây ta trở lại với hình phạt mất tích ở đầu bài. Khi cả tám câu cùng điểm, trừ trung bình xong ai cũng bằng 0. Với một đề có xác suất đúng $p$, chuyện này xảy ra với xác suất $p^8+(1-p)^8$.

Thử một cái bẫy. Đề có kèm một đáp án gợi ý, và gợi ý đúng 80% số lần. Mô hình học được cách chép cho nhanh. Bạn không thích, nên phạt $-3$ mỗi khi chép sai. Nếu 92% số câu là chép, thì 51% số nhóm chỉ có đúng một loại hành vi. Nếu 97% là chép, con số lên 78%. Trong một nhóm mà ai cũng chép và gợi ý lại sai, cả tám câu cùng nhận $-3$. Trung bình là $-3$, trừ đi còn 0. Hình phạt có trong log phần thưởng, nhưng không tới được mô hình. Đây chính là những nhóm "không có tín hiệu" mà [U18](lesson:u-searchrl) đếm được 15 trên 64 ngay ở lần cập nhật đầu tiên.

Còn nếu nhóm không đồng nhất thì phạt nặng hơn có ích không? Lab lấy một nhóm có bảy câu chép và một câu làm thật. Phạt $-3$ thì advantage là $-0{,}38$ và $+2{,}65$. Phạt $-30$ thì vẫn là $-0{,}38$ và $+2{,}65$. Khi nhóm chỉ có hai mức điểm, khoảng cách giữa hai mức lớn gấp mười thì độ lệch chuẩn cũng lớn gấp mười, chia nhau ra là hết.

Dù vậy đừng vội kết luận độ lớn vô dụng. Tác giả bài viết thấy mức phạt 30 vẫn thoát bẫy ở cả ba seed, có lẽ vì nó kịp tác động trước khi cả nhóm trở nên giống hệt nhau. Chỉ là cái cần gạt này không hoạt động theo cách ta tưởng.

:::far Dr. GRPO thì nghe thấy mức phạt
[Dr. GRPO](lesson:u-drgrpo) bỏ phép chia cho độ lệch chuẩn. Giả sử câu làm thật được 0 điểm, bảy câu chép bị $-3$. Chỉ trừ trung bình thì advantage là $+2{,}625$ và $-0{,}375$. Phạt $-30$ thì cả hai lớn gấp mười. Độ lớn đã tới được mô hình, và bạn phải tự lo cho bước học khỏi quá đà.

Nhưng nhóm mà cả tám câu cùng chép và cùng bị phạt vẫn cho toàn số 0, vì phép trừ còn đó. Hai chỗ mất tín hiệu này có hai nguyên nhân khác nhau.
:::

## FN1.5 | Vậy sửa bằng gì?

Advantage đo sự khác nhau trong nhóm, nên muốn hình phạt có tác dụng thì phải tạo ra khác biệt **trong nhóm**. Tác giả thử một cách rất thẳng: buộc ít nhất một câu mỗi nhóm không được thấy gợi ý. Tỉ lệ chép cuối cùng giảm từ khoảng 62% còn 14%. Thí nghiệm này nhỏ, nhưng cơ chế thì rõ ràng: có một câu làm thật đứng cạnh, những câu chép mới có cái để bị so.

Bạn có thể tạo khác biệt bằng cách khác. Chọn đề ở độ khó vừa phải, xem [AG10](lesson:ag-difficulty-dials). Dùng nhóm lớn hơn, xem [GR1](lesson:gr-group-design). Hoặc thay trung bình nhóm bằng một baseline học được, tức critic của [U8](lesson:u-value). Critic nhớ rằng đề này thường làm được bao nhiêu điểm, nên cả nhóm cùng tệ thì vẫn bị coi là tệ.

## FN1.6 | Bốn thứ nên vẽ từ ngày đầu

Cái khó chịu của lỗi này là đường phần thưởng trung bình không hề để lộ nó. Bạn chỉ thấy nếu đã vẽ sẵn những thứ sau:

- Tỉ lệ nhóm đồng nhất, tách riêng nhóm toàn đúng và nhóm toàn sai.
- Phân bố số câu đúng trong nhóm, từ 0 tới 8. Hai bộ đề có cùng trung bình có thể có hình dạng rất khác nhau.
- Phần thưởng **thô** đặt cạnh advantage. Nếu bạn vừa đổi mức phạt mà advantage đứng yên, nhìn hai đường này là hiểu ngay.
- Tỉ lệ của từng hành vi bạn quan tâm, đếm trực tiếp trên câu trả lời.

Lỗi của bộ chấm cũng chui qua đúng cánh cửa này. Giả sử mô hình chỉ đúng 1% và bộ chấm cho qua nhầm 2% câu sai. Trong 10.000 câu có khoảng 100 câu đúng, và $9\,900\times0{,}02=198$ câu sai được cho qua. Vậy khoảng hai phần ba số câu được khen là câu sai. Khi câu đúng còn hiếm, việc bộ chấm không cho qua nhầm (độ đặc hiệu) quan trọng hơn việc nó không bỏ sót câu đúng (độ nhạy). [VR2](lesson:vr-verifiers) dạy cách đo cả hai.

[[25 code]]
.title FN1 · Tám câu, hai mức điểm
.prompt Trước khi chạy, hãy tính tay advantage cho nhóm có 1 câu đúng và nhóm có 4 câu đúng trên tám. Rồi đoán: với nhóm bảy câu chép và một câu làm thật, nâng mức phạt lên mười lần sẽ đổi con số nào?
.explain Phần đầu in advantage theo số câu đúng, phần giữa tính chính xác gradient và phương sai của bốn cách chấm, phần cuối dựng lại cái bẫy chép đáp án. Mọi số đến từ một bảng tám đáp án tự đặt: nó cho thấy cơ chế, còn chuyện mô hình thật sụp hay không thì phải thử trên mô hình thật.
[[/]]

[[26 conceptlab]]
% model=group id=clab-fn-binary-group
.lens Ba câu đầu được 1 điểm, bạn chỉnh điểm của câu thứ tư. Khi nào hệ số của nó về 0, và khi nào nó đứng yên dù bạn vẫn đang đổi điểm?
[[/]]

[[27 summary]]
.items
- Chỉ khen, chỉ chê và trừ trung bình có cùng gradient kỳ vọng khi lấy mẫu đúng từ policy. Chúng khác nhau ở phương sai.
- Khi nhóm chỉ có hai mức điểm, phép chia độ lệch chuẩn xóa mất độ lớn của phần thưởng: phạt $-3$ hay $-30$ cho cùng một advantage.
- Nhóm đồng nhất cho advantage bằng 0. Muốn hình phạt có tác dụng, trong nhóm phải có câu khác để so.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Nhóm tám câu có hai câu đúng, chấm $0/1$. Sau khi trừ trung bình và chia độ lệch chuẩn, câu đúng có advantage bao nhiêu?
A) $+1{,}00$
B) $+0{,}75$
C) $+0{,}25$
*D) $+1{,}73$
E: Trung bình là $0{,}25$, độ lệch chuẩn là $0{,}433$, nên $(1-0{,}25)/0{,}433\approx1{,}73$. Số $0{,}75$ là kết quả khi quên chia.

Q: Bạn đổi cách chấm từ $\{0,1\}$ sang $\{-1,0\}$ và vẫn lấy mẫu từ policy hiện tại. Gradient kỳ vọng thay đổi thế nào?
A) Đổi dấu
*B) Không đổi
C) Về 0
D) Giảm một nửa
E: Bạn chỉ trừ 1 khỏi mọi phần thưởng. Vì $\nabla\log\pi$ có trung bình bằng 0 dưới chính policy, phần trừ thêm ấy tự biến mất.

Q: Nhóm có bảy câu chép và một câu làm thật. Tăng mức phạt từ $-3$ lên $-30$ thì advantage đã chuẩn hóa ra sao?
*A) Giữ nguyên
B) Lớn gấp mười
C) Đổi dấu
D) Lớn gấp căn mười
E: Khoảng cách giữa hai mức điểm và độ lệch chuẩn cùng tăng mười lần, chia cho nhau thì như cũ: $-0{,}38$ và $+2{,}65$.

Q: 97% số câu là chép. Xác suất để một nhóm tám câu chỉ có một loại hành vi gần bằng bao nhiêu?
*A) 78%
B) 24%
C) 3%
D) 97%
E: Hoặc cả tám câu cùng chép, hoặc cả tám cùng không: $0{,}97^8+0{,}03^8\approx0{,}784$.

Q: Cả nhóm đều chép nên hình phạt không có tác dụng. Cách nào sửa trúng nguyên nhân?
A) Phạt nặng hơn nữa
*B) Buộc ít nhất một câu phải làm mà không thấy gợi ý
C) Bỏ log-xác suất khỏi loss
D) Tăng temperature của bộ chấm
E: Advantage chỉ khác 0 khi trong nhóm có khác biệt. Phạt nặng hơn mà mọi câu cùng bị phạt thì trừ trung bình vẫn ra 0.

Q: Mô hình đúng 1%, bộ chấm cho qua nhầm 2% câu sai. Trong số câu được khen, khoảng bao nhiêu là câu sai?
A) 2%
B) 1%
*C) Hai phần ba
D) Một nửa
E: Câu sai lọt qua chiếm $0{,}99\times0{,}02=0{,}0198$, câu đúng chiếm $0{,}01$. Tỉ lệ là $0{,}0198/0{,}0298\approx66\%$.
[[/]]
