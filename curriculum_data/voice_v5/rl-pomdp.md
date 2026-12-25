@lesson rl-pomdp | R12 | Partial Observability: POMDP, Belief States và Memory của Agent
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.p.h3.p.p.note.code.reflist.h3.p.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Khi agent không thấy hết: POMDP, niềm tin và trí nhớ
@short
POMDP, niềm tin và trí nhớ
@lede
Bạn quay lại bàn làm việc và thấy trang web đang hiện nút "Gửi đơn hàng". Bấm hay không? Nhìn màn hình thì không trả lời được: còn tùy năm phút trước bạn đã bấm hay chưa.
@studio
- Một bạn nói: "Cứ cho mô hình ngữ cảnh thật dài là nó nhớ hết." Hãy dùng ví dụ hai đơn hàng để giải thích khi nào một trí nhớ là *đủ*, và khi nào nên bỏ công đi quan sát thêm.
- Dựng hai lịch sử có cùng một bản tóm tắt nhưng cần hai hành động ngược nhau. Tự suy xem policy chỉ đọc bản tóm tắt mất ít nhất bao nhiêu điểm, và bạn đã giả định gì về tần suất của hai lịch sử.
- Thiết kế một bộ kiểm tra trí nhớ cho agent của bạn: các cặp tình huống giống nhau ở quan sát cuối, khác nhau ở manh mối đầu. Lúc chạy thật agent được thấy những gì, và làm sao để bộ kiểm tra không vô tình cho nó thấy nhiều hơn?
@body

[[0 meaning]]
.why Từ R1 tới giờ ta luôn giả định agent thấy trọn trạng thái. Ngoài đời hiếm khi được vậy: robot chỉ có camera, agent web chỉ thấy trang hiện tại. Cùng một thứ nhìn thấy có thể ứng với hai tình huống cần hai hành động trái ngược. Bài này dạy cách suy luận khi thiếu thông tin, và cách nhận ra một trí nhớ có giữ đủ những gì cần giữ hay không.
.learn
- Phân biệt trạng thái ẩn, quan sát và lịch sử.
- Tính một bước cập nhật niềm tin bằng công thức Bayes, đủ cả dự đoán, nhân và chuẩn hóa.
- Tìm ra hai lịch sử khác nhau bị một bản tóm tắt gộp làm một, và biết khi nào thông tin thêm cho critic không cứu được actor.
- Tính xem một lần quan sát thêm có đáng chi phí của nó không.
.pre R1 về giả định Markov; PB1 về định lý Bayes; CL3 về trạng thái ẩn và thuật toán forward.
.next W2 thay niềm tin bằng một trạng thái ẩn học được; AG1 viết agent dùng công cụ thành một POMDP; U9 cho critic xem thêm thông tin.
[[/]]

## R12.1 | Thứ có thật và thứ nhìn thấy

Một robot đứng giữa hành lang. Bên trái và bên phải trông y hệt nhau, nhưng trạm sạc chỉ nằm ở một phía. Robot biết phải đi đâu *nếu* nhớ lúc nãy mình rẽ từ hướng nào tới. Nhìn ảnh hiện tại thì hai tình huống không phân biệt được. Chuyện hai trạng thái khác nhau cho cùng một hình ảnh có tên là **state aliasing**.

Bài toán như vậy gọi là **POMDP** (MDP quan sát một phần). Vẫn có trạng thái $s_t$ tuân theo luật Markov như ở R1, chỉ là agent không thấy nó. Agent nhận quan sát $o_t$, và tất cả những gì nó có là lịch sử $h_t=(o_0,a_0,\dots,o_t)$. Nếu reward cũng tiết lộ điều gì đó về trạng thái thì reward cũng thuộc về lịch sử. Hai lịch sử có thể kết thúc bằng cùng một quan sát mà vẫn cần hai hành động khác nhau.

Người ta hay thử ghép vài khung hình liền nhau, dùng mạng hồi quy (RNN), hoặc gắn thêm bộ nhớ. Những cách này giúp được khi chúng *giữ lại đúng* thông tin quyết định. Thêm một RNN mà nó không học cách nhớ cú rẽ kia thì robot vẫn mù như cũ.

Vậy từ một lịch sử dài, ta cần giữ lại cái gì? Có một câu trả lời đẹp: với mỗi trạng thái ẩn, ghi lại xác suất rằng mình đang ở đó, tính theo mọi thứ đã thấy. Phân phối ấy gọi là **niềm tin** (belief), ký hiệu $b_t$. Robot ở hành lang có thể mang niềm tin "80% là phía trái, 20% là phía phải". Mỗi lần có quan sát mới, niềm tin được sửa bằng công thức Bayes.

[[4 mathdeep]]
% công thức (giữ nguyên): b_{t+1}(s\prime)=\frac{O(o_{t+1}|s\prime,a_t)\sum_s T(s\prime|s,a_t)b_t(s)}{\sum_{u}O(o_{t+1}|u,a_t)\sum_s T(u|s,a_t)b_t(s)}
.name Cập nhật niềm tin bằng Bayes
.whole Làm theo ba bước. Dự đoán: đẩy niềm tin cũ qua luật chuyển $T$ để biết trạng thái có thể đã đi tới đâu. Nhân: trạng thái nào giải thích tốt quan sát mới thì được nhân số lớn ($O$ là xác suất thấy $o_{t+1}$ nếu đang ở đó, còn gọi là likelihood). Chuẩn hóa: chia cho tổng để cộng lại bằng 1. Nếu có reward và nó mang thông tin, đưa nó vào cùng chỗ với $O$.
.intuition Thám tử không biết ai là thủ phạm, nhưng mỗi manh mối làm danh sách nghi phạm đổi trọng số. Nếu mẫu số bằng 0 thì theo mô hình của bạn, điều vừa thấy không thể xảy ra. Đừng vá bằng cách cộng một số nhỏ; hãy xem lại mô hình.
.origin Định lý Bayes cộng với giả định Markov: khi đã biết $s'$ và $a_t$, quan sát mới không cần nhìn lại quá khứ. Lab kiểm tra bằng số.
[[/]]

[[5 anim]]
% scene=belief id=anim-rl-pomdp-1
.lens Không ai cho agent biết cửa nào đúng. Hãy xem niềm tin dịch dần sau mỗi lần nghe, rồi thử chuỗi có hai tín hiệu trái ngược.
[[/]]

[[6 conceptlab]]
% model=bayes id=rl-pomdp-lab-1
.lens Giữ nguyên hai đặc tính của bộ kiểm tra, chỉ kéo tỷ lệ đúng ban đầu. Cùng một tín hiệu "đạt", vì sao có lúc rất đáng tin, có lúc không?
[[/]]

## R12.2 | Nghe hai lần thì tin hơn bao nhiêu?

Công thức trên có ba bước, ta tập hai bước sau trước. Cho trạng thái ẩn là trái hoặc phải và đứng yên theo thời gian, nên chưa cần dự đoán gì. Ban đầu ta không biết gì, niềm tin là $[0{,}5;\,0{,}5]$. Cảm biến báo "trái". Nó báo như vậy với xác suất $0{,}8$ khi đúng là trái, và $0{,}2$ khi thật ra là phải. Nhân rồi chuẩn hóa, niềm tin thành $[0{,}8;\,0{,}2]$.

Cảm biến báo "trái" lần nữa, độc lập với lần đầu. Nhân tiếp: $0{,}8\times0{,}8=0{,}64$ và $0{,}2\times0{,}2=0{,}04$, chuẩn hóa thành $[16/17;\,1/17]$. Còn nếu lúc đầu ta đã nghiêng về phải vì một lịch sử khác, cùng một tiếng "trái" sẽ cho kết quả khác. Cùng quan sát, khác niềm tin: đó là lý do policy chỉ nhìn quan sát hiện tại thì chưa đủ.

Niềm tin đáng giữ vì khi mô hình $T$ và $O$ đúng, nó tóm gọn được mọi thứ trong lịch sử mà việc lập kế hoạch cần tới. Bạn có thể quên hết những gì đã thấy, chỉ giữ $b_t$, và vẫn quyết định tốt như người nhớ tất cả. Cái khó là $b_t$ là một vector liên tục, nên tìm policy tối ưu trên nó thường rất tốn. Vì vậy trong thực tế người ta thay nó bằng một vector ẩn học được hoặc một đoạn tóm tắt bằng chữ. Tiện hơn nhiều, nhưng từ lúc đó bạn không còn bảo đảm nào nữa, và phải tự kiểm tra xem có gì quan trọng bị bỏ mất.

:::far Bạn đã tính niềm tin ở CL3 rồi
Thuật toán forward ở [CL3](lesson:cl-hmm) cũng làm đúng nhịp này ở mỗi bước: cộng qua mọi trạng thái cũ theo bảng chuyển, rồi nhân với khả năng phát ra tín hiệu mới. Chia mỗi hàng $\alpha_t$ cho tổng của nó, bạn có xác suất của từng trạng thái ẩn khi biết các tín hiệu tới lúc ấy, tức là $b_t$. HMM là một POMDP mà không ai được bấm nút. Thêm hành động vào, bảng chuyển phụ thuộc $a_t$, và niềm tin trở thành thứ dùng để ra quyết định.
:::

## R12.3 | Agent LLM nhớ gì, và critic được nhìn trộm

Một agent LLM không tính $b_t$ bằng công thức nào cả. Thứ nó mang theo là chính lịch sử: toàn bộ cuộc trò chuyện cùng kết quả công cụ. Khi cửa sổ ngữ cảnh bị cắt, phần đầu biến mất, và phần còn lại có thể không đủ để quyết định. Một bản tóm tắt đọc rất trôi chảy vẫn có thể bỏ mất đúng chi tiết cần thiết. Vì vậy khi thiết kế bộ nhớ, hãy ưu tiên giữ những dữ kiện quyết định đã được kiểm chứng, rồi mới tới văn hay. [AG6](lesson:ag-compaction) bàn riêng về việc nén ngữ cảnh như vậy.

Lúc huấn luyện, ta có thể cho critic xem thêm thông tin mà actor không có, chẳng hạn trạng thái thật trong cơ sở dữ liệu. Critic ấy đóng vai baseline như ở R10, nên chấm chuẩn hơn thì gradient đỡ nhiễu. Nhưng lúc chạy thật, actor vẫn chỉ thấy những gì nó thấy. Critic có tinh mắt tới đâu cũng không làm actor bớt mù.

Muốn biết agent có thật sự nhớ hay không, hãy cho nó những tình huống *cùng* quan sát hiện tại mà *khác* lịch sử. Một bộ câu hỏi rời rạc không thử được điều này.

:::note Nhiều nguồn bất định có thể có mặt cùng lúc
Không thấy trạng thái là một chuyện. Reward nhiễu, bước chuyển ngẫu nhiên, hay chưa biết tham số của môi trường (như bandit ở R5) là những chuyện khác. Gọi bài toán của bạn là POMDP không làm ba nguồn kia biến mất.
:::

[[14 code]]
.title Lab R12 · Cập nhật niềm tin
.prompt Tính tay niềm tin sau một và hai lần nghe "trái". Rồi bắt đầu từ $[0{,}1;\,0{,}9]$ và nghe "trái" một lần. So hai kết quả: một policy chỉ đọc quan sát cuối sẽ xử lý hai trường hợp này ra sao?
.explain Mã in $[0{,}8;\,0{,}2]$ sau một lần, khoảng $[0{,}941;\,0{,}059]$ sau hai lần, và khoảng $[0{,}308;\,0{,}692]$ khi xuất phát nghiêng về phải. Cùng nghe "trái" mà một bên tin là trái, một bên vẫn tin là phải. Đoạn cuối đưa vào một quan sát bất khả thi: hàm báo lỗi rõ ràng thay vì lặng lẽ trả về `nan`.
[[/]]

[[15 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R12.4 | Từ niềm tin tới quyết định

Giờ ta làm đủ cả ba bước, rồi dùng niềm tin để chọn hành động. Lần này trạng thái có thể đổi: robot ở bên trái thì ở lại trái với xác suất $0{,}9$; ở bên phải thì trượt sang trái với xác suất $0{,}2$. Bắt đầu từ $[0{,}5;\,0{,}5]$, sau một bước:

1. **Dự đoán.** Trái: $0{,}5\times0{,}9+0{,}5\times0{,}2=0{,}55$. Phải: $0{,}45$.
2. **Nhân với quan sát "trái".** $0{,}55\times0{,}8=0{,}44$ và $0{,}45\times0{,}2=0{,}09$.
3. **Chuẩn hóa.** Tổng là $0{,}53$, nên niềm tin là $[44/53;\,9/53]\approx[0{,}8302;\,0{,}1698]$.

Thứ tự ở đây là thứ tự của sự việc: robot di chuyển trước, cảm biến đọc sau. Đảo lại, nhân trước rồi mới đẩy qua luật chuyển, bạn sẽ ra con số khác, và con số ấy trả lời cho một câu chuyện khác.

Niềm tin chỉ có ích khi nó đổi được hành động. Giả sử robot buộc phải chọn một phía, đi đúng được $+1$, đi nhầm bị $-2$. Đi trái kỳ vọng được $0{,}8302-2\times0{,}1698\approx0{,}4906$. Đi phải được $0{,}1698-2\times0{,}8302\approx-1{,}4906$. Vậy đi trái.

Hay là nghe thêm một lần nữa rồi mới đi, tốn $0{,}1$? Nó đáng nếu kết quả có thể làm ta *đổi ý* đủ thường xuyên để tránh những cú $-2$. Thử trường hợp xấu nhất: nghe thấy "phải". Niềm tin vào trái còn $\tfrac{44\times0{,}2}{44\times0{,}2+9\times0{,}8}=0{,}55$, và ta vẫn đi trái. Vậy ở đây nghe thêm một lần chẳng đổi được gì, và $0{,}1$ là tiền mất. Giá trị của thông tin nằm ở điểm số nó cứu được, chứ không ở việc ta thấy chắc chắn hơn.

:::slow Vậy khi nào nghe thêm mới đáng?
Quay về lúc chưa nghe gì, niềm tin là $[0{,}5;\,0{,}5]$. Đi bừa một phía được trung bình $0{,}5-2\times0{,}5=-0{,}5$. Nếu chịu nghe một lần rồi đi theo tiếng nghe được, xác suất đi đúng là $0{,}8$, và điểm trung bình thành $0{,}8-2\times0{,}2=0{,}4$. Lần nghe ấy cứu được $0{,}9$ điểm, gấp chín lần giá của nó. Khác biệt với ví dụ trên nằm ở chỗ: lúc này nghe "trái" thì đi trái, nghe "phải" thì đi phải, nên tiếng nghe được có quyền quyết định.
:::

Quay lại chuyện đơn hàng. Hai lịch sử, một đã gửi đơn, một chưa, cùng dẫn tới một trang web giống hệt. Bản tóm tắt bỏ mất chi tiết "đã gửi" thì agent có thể gửi lần hai. Trong lúc huấn luyện critic đọc được cơ sở dữ liệu nên biết rõ, nhưng nó không nói cho actor nghe được.

Các phép tính trên dựa vào hai điều kiện dễ bị quên. Nhân likelihood hai lần chỉ đúng khi hai lần đo độc lập *khi đã biết trạng thái ẩn*. Nếu cảm biến bị lệch và lần nào cũng lệch cùng một kiểu, nghe mười lần cũng gần như nghe một lần. Và nếu mọi likelihood đều bằng 0, cộng một số nhỏ rồi chuẩn hóa chỉ giấu đi việc mô hình đang sai; hãy báo lỗi và tìm nguyên nhân.

Muốn đo trí nhớ, hãy tạo những cặp ván có ảnh cuối giống hệt nhưng manh mối đầu trái ngược. Agent nhớ đúng phải chọn khác nhau. Rồi thử xóa manh mối đi. Nếu điểm không giảm, có lẽ agent đang dựa vào một lối tắt trong ảnh hay reward, và bài kiểm tra chưa hề đo trí nhớ.

## R12.5 | Bài dễ hay bài khó?

Trạng thái ẩn không nhất thiết là một vị trí. Trong ví dụ gần với LLM hơn này, trạng thái ẩn là bài toán *dễ* hay *khó*, mỗi bên $0{,}5$. Nhìn vào thì mọi bài đều hiện cùng một ký hiệu "?". Sau đó agent nhận một tín hiệu "cao", xuất hiện với xác suất $0{,}8$ nếu bài khó và $0{,}2$ nếu bài dễ. Niềm tin vào "khó" thành $0{,}8$. Policy nào quên tín hiệu ấy ở bước sau thì không thể có niềm tin này, dù nó thông minh tới đâu.

Khi huấn luyện, ta có thể cho critic biết luôn nhãn khó/dễ. Có một điều kiện phải giữ, vẫn là điều kiện của baseline ở R3: muốn critic không làm lệch gradient, con số của nó không được phụ thuộc vào hành động vừa bốc, khi đã biết những gì actor thấy. Thông tin đặc quyền lỡ chứa dấu vết của chính hành động ấy thì điều kiện này hỏng. [U9](lesson:u-pvf) nói kỹ hơn và so với critic chỉ dùng quan sát thường.

## R12.6 | Thế nào là nhớ *đủ*?

Các mục trước nhiều lần nói một trí nhớ "đủ" hay "thiếu" mà chưa định nghĩa. Dài chưa chắc đã đủ. Có một phép thử đơn giản cho mọi loại trí nhớ: tìm hai lịch sử cho ra cùng một bản tóm tắt nhưng cần hai hành động khác nhau. Tìm được một cặp như vậy là bản tóm tắt thiếu thông tin cho nhiệm vụ này. Với niềm tin tính đúng từ mô hình đúng, không có cặp nào như thế. Với vector ẩn của một mạng, "không có cặp nào" chỉ là điều ta hy vọng, và phải đi kiểm tra.

Nới ngữ cảnh giúp giữ được nhiều manh mối hơn, nhưng mô hình có thật sự tìm lại và dùng manh mối ấy không lại là chuyện khác.

Hai điểm nữa để bạn khỏi nhầm. Nếu cả luật chơi cũng chưa biết, sự không chắc chắn về luật cũng phải nằm trong niềm tin. Một policy chọn hành động rất ngẫu nhiên không có nghĩa là nó *biết* mình chưa biết gì. Và với những agent được phép đi hỏi thêm, như gọi một công cụ, hãy so chi phí với phần điểm có thể cứu được như ở R12.4, đừng gọi chỉ để giảm bất định.

## R12.7 | Khi thông tin bị rò

R12.5 đòi critic không được biết hành động vừa bốc. Điều kiện ấy hay hỏng theo một cách khá kín. Giả sử thứ ta đưa cho critic là một bản ghi được viết *sau* khi actor hành động, và bản ghi ấy chứa luôn hành động vừa chọn. Trên giấy tờ nó vẫn được gọi là "thông tin thêm lúc huấn luyện". Nhưng lúc này critic biết actor vừa chọn gì, và phép triệt tiêu làm cho baseline vô hại không còn đúng nữa. RF2 có một ví dụ tính tay cho đúng trường hợp này.

Kiểu rò thứ hai xảy ra lúc đánh giá. Nếu môi trường thử vô tình cho actor thấy nhiều hơn lúc chạy thật, chẳng hạn một trường ẩn trong trang web hay quyền đọc rộng hơn, điểm sẽ tăng. Agent không giỏi lên, chỉ là đề thi đã khác. Trước khi tin một con số, hãy liệt kê chính xác những gì actor được thấy và so với lúc triển khai.

[[29 summary]]
.items
- Quan sát hiện tại có thể không đủ để quyết định. Lịch sử thì đủ, và niềm tin tính từ mô hình đúng cũng đủ.
- Cập nhật niềm tin: đẩy qua luật chuyển, nhân với likelihood, rồi chuẩn hóa. Mẫu số bằng 0 là dấu hiệu mô hình sai.
- Kiểm tra trí nhớ bằng những cặp tình huống giống nhau ở cuối, khác nhau ở đầu. Critic được xem thêm không làm actor thấy nhiều hơn.
- Quan sát thêm chỉ đáng khi nó cứu được nhiều điểm hơn chi phí bỏ ra.
[[/]]

[[30 quiz]]
.qs
Q: Hai agent dùng cùng một mô hình $T$ và $O$, và vừa nhận đúng cùng một quan sát. Niềm tin của chúng có buộc phải giống nhau không?
A) Có, vì niềm tin mới chỉ phụ thuộc vào quan sát mới
*B) Không, vì niềm tin cũ của hai agent có thể khác nhau
C) Có, vì cả hai cập nhật bằng cùng một mô hình $T$ và $O$
D) Có, vì bước chuẩn hóa đưa hai niềm tin về cùng một chỗ
>A) Niềm tin mới bằng niềm tin cũ nhân với likelihood rồi chuẩn hóa. Quan sát mới chỉ là một thừa số trong phép nhân đó.
>C) Cùng mô hình nhưng khác lịch sử thì niềm tin cũ khác, và nhân với cùng một likelihood vẫn ra hai kết quả khác nhau.
>D) Chuẩn hóa chỉ làm tổng bằng 1, nó giữ nguyên tỉ lệ giữa các trạng thái. Tỉ lệ ấy vẫn mang dấu vết của niềm tin cũ.
E: Xuất phát từ $[0{,}5;\,0{,}5]$, nghe "trái" một lần cho $[0{,}8;\,0{,}2]$. Xuất phát từ $[0{,}1;\,0{,}9]$, cùng tiếng "trái" chỉ cho khoảng $[0{,}308;\,0{,}692]$. Cùng quan sát, khác lịch sử thì khác niềm tin.
S: R12.2

Q: Robot ở trái thì ở lại trái với xác suất $0{,}9$, ở phải thì trượt sang trái với xác suất $0{,}2$. Cảm biến báo "trái" với xác suất $0{,}8$ nếu đúng là trái, $0{,}2$ nếu là phải. Từ niềm tin $[0{,}5;\,0{,}5]$, robot đi một bước rồi nghe "trái". Niềm tin vào trái là bao nhiêu?
A) $0{,}44$
B) $0{,}76$
*C) $0{,}83$
D) $0{,}80$
>A) Đó là $0{,}55\times0{,}8$, chưa chia cho tổng $0{,}53$. Thiếu bước chuẩn hóa thì hai niềm tin không cộng lại bằng 1.
>B) Bạn đã nhân với quan sát trước rồi mới đẩy qua luật chuyển. Robot đi trước, cảm biến đọc sau, nên phải dự đoán trước.
>D) Bạn đã bỏ bước dự đoán, coi như robot đứng yên. Phía phải có xác suất $0{,}2$ trượt sang trái, nên phải đẩy qua luật chuyển trước.
E: Dự đoán: trái $0{,}5\times0{,}9+0{,}5\times0{,}2=0{,}55$. Nhân: $0{,}55\times0{,}8=0{,}44$ và $0{,}45\times0{,}2=0{,}09$. Chuẩn hóa: $0{,}44/0{,}53\approx0{,}83$. Làm ngược thứ tự, nhân trước rồi mới dự đoán, sẽ ra $0{,}76$.
S: R12.4

Q: Lúc huấn luyện, critic được đọc trạng thái thật trong cơ sở dữ liệu, còn actor chỉ thấy trang web. Khi triển khai, actor quyết định dựa trên gì?
*A) Những gì nó quan sát và nhớ được, như lúc huấn luyện
B) Trạng thái thật, vì critic đã truyền nó qua gradient
C) Quan sát của nó cộng với điểm critic chấm từng bước
D) Trạng thái thật, nếu critic đã học đủ chính xác
>B) Gradient từ critic chỉ chỉnh tham số của actor. Đầu vào của actor lúc chạy vẫn là quan sát và trí nhớ, nên nó không đọc được cơ sở dữ liệu.
>C) Critic là công cụ của lúc huấn luyện, dùng để làm tín hiệu học bớt nhiễu. Actor lúc triển khai không nhận điểm nào từ nó.
>D) Critic chính xác tới đâu thì cũng chỉ giúp gradient bớt nhiễu. Nó không đổi được thứ actor nhìn thấy.
E: Critic chỉ giúp tín hiệu học bớt nhiễu. Lúc chạy thật, đầu vào của actor vẫn là những gì nó quan sát và nhớ được, nên critic tinh mắt tới đâu cũng không làm actor bớt mù.
S: R12.3

Q: Agent đặt hàng tóm tắt lịch sử thành "đang ở trang xác nhận đơn". Ở lịch sử thứ nhất nó đã bấm gửi, ở lịch sử thứ hai thì chưa, và hành động đúng ở hai bên ngược nhau. Bản tóm tắt này thế nào?
A) Đủ, vì nó mô tả đúng trang mà cả hai đang thấy
B) Đủ, nếu ngữ cảnh đủ dài để chứa được trọn bản tóm tắt
*C) Thiếu, vì nó gộp hai tình huống cần xử lý khác nhau
D) Đủ, nếu nó là vector ẩn của một RNN đã huấn luyện
>A) Mô tả đúng trang hiện tại chưa đủ. Trí nhớ đủ phải phân biệt được những lịch sử cần hành động khác nhau.
>B) Ngữ cảnh dài chỉ giúp khi chi tiết "đã gửi" còn được giữ. Bản tóm tắt này đã bỏ mất nó, nên ngữ cảnh dài bao nhiêu cũng vậy.
>D) Vector ẩn chỉ đủ khi nó học được cách giữ manh mối quyết định. Ở đây hai lịch sử đã cho cùng một bản tóm tắt, tức là phép thử đã thất bại.
E: Đọc bản tóm tắt thì hai tình huống là một, nên policy buộc phải xử lý giống nhau và sai ở ít nhất một bên. Tìm được một cặp lịch sử như vậy là đủ để kết luận bản tóm tắt thiếu thông tin cho nhiệm vụ này.
S: R12.6

Q: Niềm tin vào trái đang là $0{,}83$; đi đúng phía được $+1$, đi nhầm bị $-2$. Nghe thêm một lần tốn $0{,}1$, và kể cả khi nghe thấy "phải", niềm tin vào trái vẫn còn $0{,}55$. Có nên nghe thêm?
A) Nên, vì nghe thêm làm niềm tin của ta chắc chắn hơn
B) Nên, vì một lần đi nhầm phía mất tới 2 điểm
C) Nên, vì chi phí $0{,}1$ nhỏ hơn điểm kỳ vọng $0{,}49$
*D) Không, vì nghe được gì thì ta vẫn đi trái như cũ
>A) Chắc chắn hơn chỉ có giá trị khi nó đổi được hành động. Ở đây hành động sau khi nghe vẫn là đi trái.
>B) Cú $-2$ chỉ được tránh khi lần nghe làm ta đổi sang đi phải. Không kết quả nào của lần nghe làm vậy.
>C) Điểm kỳ vọng hiện tại không phải thứ cần so. Phải so chi phí với phần điểm mà lần nghe cứu được, ở đây bằng 0.
E: Nghe "trái" thì càng đi trái; nghe "phải" thì niềm tin vào trái còn $0{,}55$, đi trái vẫn hơn. Lần nghe không đổi được quyết định nào, nên nó cứu được 0 điểm và $0{,}1$ là tiền mất. Giá trị của thông tin nằm ở điểm nó cứu được, không ở độ chắc chắn.
S: R12.4
[[/]]
