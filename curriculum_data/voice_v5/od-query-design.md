@lesson od-query-design | OD3 | Thiết kế Teacher Queries: Interface, Tail Information & Inverse-Probability Weighting
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.h3.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.p.quiz
@title
Hỏi teacher ít mà vẫn học đúng
@short
Ngân sách hỏi teacher
@lede
Teacher giỏi thường đắt, và bạn chỉ có tiền hỏi một phần nhỏ số câu. Nên hỏi ở đâu, và làm sao để phần được hỏi vẫn đại diện cho phần còn lại?
@studio
- Giải thích cho một bạn khác: "teacher tự viết một token" và "teacher chấm token do student viết" cho hai loại thông tin nào, và mỗi loại dùng được cho loss nào?
- Với $c=(1,3)$ và $a=(1,1/4)$, liệt kê mọi trường hợp hỏi hay không hỏi, rồi tính trung bình và phương sai của tổng có trọng số.
- Lập một tấm thẻ cho đợt hỏi teacher sắp tới: hỏi ở đâu, xác suất chọn từng hàng, phiên bản teacher, phần ngân sách dành cho chạy thử và kiểm tra, và chỉ số nhiệm vụ sẽ đo.
@body

[[0 meaning]]
.why Với ngân sách có hạn, bạn không thể hỏi teacher ở mọi token. Chọn khéo thì tiết kiệm được, chọn vội thì kết quả lệch mà không ai hay. Bài này cho bạn biết teacher trả về thứ gì thì tính được thứ gì, và cách chọn ngẫu nhiên có ghi chép để con số cuối cùng vẫn đáng tin.
.learn
- Chọn đúng cách ước lượng tùy teacher cho token tự viết hay chấm được token bất kỳ.
- Dựng hai teacher có cùng lựa chọn hàng đầu mà KL khác nhau gần ba lần.
- Suy ra trung bình và phương sai khi chỉ hỏi ngẫu nhiên một phần dữ liệu.
.pre Bài 3 và KD1–KD2 về loss và gradient từ mẫu, KD4 về việc chấm đúng token, PB2 về trọng số khi lấy mẫu lệch. MR11 và MR13 sẽ bàn tiếp khi chỉ gọi được teacher qua API.
.next MR3 về chi phí, MR4 về độ tin cậy của teacher, MR9 về cách đánh giá kỹ năng được truyền. OV2 chọn câu và chọn token theo luật cứng thay vì tung đồng xu.
[[/]]

## OD3.1 | Teacher cho bạn xem tới đâu?

Trước khi nghĩ xem nên hỏi ở đâu, hãy xem teacher chịu trả lời kiểu gì. Có bốn mức thường gặp: chỉ trả một đoạn viết tiếp; trả log-xác suất của vài token đứng đầu; chấm được bất kỳ token nào bạn đưa; hoặc trả cả phân phối trên từ điển. Bốn mức này chứa lượng thông tin rất khác nhau, và mỗi mức mở ra vài cách học, đóng lại vài cách khác. [MR11](lesson:mr11) có bản đồ đầy đủ, [KD4](lesson:kd-contracts) lo chuyện chấm đúng token, còn [MR13](lesson:mr13) phân tích việc cắt bớt từ điển.

Bắt đầu từ mức nghèo nhất. Student viết tới tiền tố $h$, ta gửi $h$ cho teacher và nhận về đúng một token $a$. Ta vẫn dùng được nó: lấy $-\log p(a\mid h)$ làm loss, y như SFT ở [SF1](lesson:sft-objective), chỉ khác là nhãn do teacher viết ra tại chỗ student đang đứng. Gradient theo logit là $p$ trừ đi vector có số 1 ở ô $a$. Nếu $a$ thật sự được rút từ phân phối $q(\cdot\mid h)$ của teacher, lấy trung bình qua nhiều lần rút thì vector ấy thành $q$, và ta được $p-q$, đúng gradient của forward cross-entropy trên cả phân phối. Mỗi lần hỏi cho một mẫu nhiễu, nhiều lần hỏi cho kết quả đúng.

Điều kiện "thật sự được rút" rất dễ bị vi phạm mà không ai để ý. Nếu API luôn trả token có xác suất cao nhất (greedy), bạn không còn học phân phối của teacher, mà học một nhãn cứng: luôn chọn token này. Teacher có đang phân vân 60/40 hay chắc chắn 99%, bạn cũng không biết. Đó là một mục tiêu khác.

[[4 anim]]
% scene=opdloop id=anim-od-query-design-1
.lens Mỗi cột cam là một lần hỏi teacher. Nếu chỉ được hỏi vài chỗ trong câu này, bạn sẽ chọn chỗ nào?
[[/]]

[[5 conceptlab]]
% model=cost id=od-query-design-lab-1
.lens Ở đây ta chia việc cho nhiều máy. Tăng số máy và chi phí liên lạc, rồi so hai con số: chờ bao lâu, và tổng thời gian máy phải trả tiền. Con số nào khiến bạn đổi ý trước?
[[/]]

## OD3.2 | Cùng một lựa chọn đầu bảng, hai teacher khác nhau

Lên một mức: API cho biết token đứng đầu và xác suất của nó. Nghe đã khá nhiều thông tin, nhưng hai teacher sau trông y hệt nhau:

- $q_1=(0{,}8;\,0{,}1;\,0{,}1)$
- $q_2=(0{,}8;\,0{,}19;\,0{,}01)$

Cả hai đều nói "token 1, $0{,}8$", và đều để lại $0{,}2$ cho phần đuôi. Nhưng cho student $p=(0{,}5;\,0{,}25;\,0{,}25)$, reverse KL tới $q_1$ khoảng $0{,}223144$ nat, tới $q_2$ khoảng $0{,}638326$ nat, gần gấp ba. Lý do là token thứ ba: student cho nó $0{,}25$, còn $q_2$ chỉ cho $0{,}01$, nên riêng nó góp $0{,}25\ln25\approx0{,}80$ nat (hai token kia cộng lại hơi âm). Bất đồng lớn nhất nằm đúng ở chỗ API không nói. [KL1](lesson:kl-partitions) sẽ tách riêng phần bị giấu ấy ra thành một con số.

Vậy từ một hàng "đứng đầu" như thế, bạn không tính được loss đầy đủ, và cũng không biết hai token đuôi nên tăng hay giảm. Mức thứ ba trong danh sách thì khác. Teacher chấm được đúng token student chọn, kể cả khi token ấy nằm ngoài nhóm đứng đầu, và đó là con số bạn cần cho cách ước lượng tức thì ở chương 3.

Còn một trường hợp rìa. Khi teacher cho xác suất đúng bằng 0 ở một token mà student có thể chọn, reverse KL là vô hạn. Cộng thêm một $\varepsilon$ nhỏ cho khỏi lỗi thì chương trình chạy tiếp, nhưng bạn đã đổi sang mục tiêu khác, hãy ghi ra. Cũng có khi số 0 ấy chỉ do làm tròn, còn teacher thật ra cho một xác suất rất nhỏ. Vì vậy với API trả vài token đầu bảng, hãy lưu cả ngưỡng cắt lẫn độ chính xác của con số.

## OD3.3 | Hỏi một phần, tính ra toàn phần

Giờ tới chuyện tiết kiệm. Bạn có một batch tiền tố đã cố định. Nếu hỏi teacher ở hàng $i$, nó sẽ đóng góp một con số $c_i$ vào loss hoặc vào một tọa độ gradient. Tiền không đủ hỏi hết. Bỏ qua vài hàng thì tổng bị hụt. Làm sao để không hụt?

Ý tưởng giống cách làm khảo sát. Nếu chỉ hỏi một phần tư số người trong một nhóm, mỗi người được hỏi sẽ đại diện cho bốn người. Với mỗi hàng, ta tung một đồng xu với xác suất $a_i>0$ để quyết định có hỏi không. Gọi $Z_i$ là 1 nếu hỏi, 0 nếu không. Khi hỏi, ta chia đóng góp cho $a_i$. Đây là importance weight ở [PB2](lesson:pb-moments) mặc áo khác: chỗ nào bị lấy ít hơn thực tế bao nhiêu lần thì nhân lên bấy nhiêu lần.

Lấy trung bình trên các lần tung, ta có $a_i\times\frac{c_i}{a_i}=c_i$, trở về đúng con số thật. Trung bình của bình phương là $a_i\times\frac{c_i^2}{a_i^2}=\frac{c_i^2}{a_i}$; trừ đi $c_i^2$ thì được phương sai. Vậy là đúng, nhưng nhiễu hơn:

[[11 formula]]
% công thức (giữ nguyên): \mathbb E[Z_i c_i/a_i\mid\mathrm{row}_i]=c_i,\qquad \operatorname{Var}(Z_ic_i/a_i\mid\mathrm{row}_i)=c_i^2\frac{1-a_i}{a_i}.
.cap Vế trái: chia cho xác suất được hỏi thì trung bình không lệch. Vế phải: cái giá phải trả, càng ít hỏi thì càng nhiễu.
[[/]]

Bạn được chọn $a_i$ dựa trên thứ gì đó rẻ, như entropy của student hay mảng kiến thức, miễn là quyết định **trước** khi biết teacher nói gì, ghi lại con số ấy, và thật sự tung đồng xu theo đúng nó.

Thử với hai hàng: $c=(1;3)$, $a=(1;1/4)$. Hàng đầu luôn được hỏi, hàng sau một phần tư số lần, nên trung bình ta hỏi $1{,}25$ hàng.

- **Có chia cho $a_i$:** kỳ vọng của tổng là $1+3=4$, đúng bằng tổng thật.
- **Không chia:** kỳ vọng chỉ còn $1+3\times\frac14=1{,}75$, hụt hơn một nửa.
- **Phương sai** khi có chia: hàng đầu không nhiễu, hàng sau cho $9\times\frac{0{,}75}{0{,}25}=27$. Lần nào hỏi trúng, đóng góp của nó nhảy lên 12.

:::slow Con số 27 từ đâu ra?
Chỉ nhìn hàng sau, và tung bốn lần theo đúng tỉ lệ: một lần trúng, ba lần trượt. Bạn ghi được $12,\,0,\,0,\,0$. Trung bình là $12/4=3$, đúng con số thật. Độ lệch so với 3 lần lượt là $9,\,-3,\,-3,\,-3$. Bình phương lên được $81,\,9,\,9,\,9$, cộng lại 108, chia 4 ra 27. Hỏi thưa đi thì lần trúng phải gánh thay nhiều lần trượt hơn, nên nó nhảy cao hơn và phương sai lớn hơn.
:::

Phương sai 27 trong khi tổng thật là 4 nghe đáng sợ, nhưng ít ra nó nằm ở chỗ bạn nhìn thấy được. Tệ hơn là đặt $a_i=0$ cho một loại hàng vì "chắc không quan trọng". Lúc ấy không trọng số nào cứu được, vì dữ liệu không hề có gì về loại hàng đó, như nút B chưa ai từng bấm ở [O1](lesson:orl-intro). Nếu bạn chỉ quan tâm một phần dữ liệu, cứ nói thẳng rằng mục tiêu của mình là phần đó.

## OD3.4 | Nên dồn câu hỏi vào đâu?

Công thức phương sai gợi ý ngay một câu trả lời. Nếu mỗi lần hỏi tốn như nhau, và ngân sách trung bình cố định, thì nhiễu nhỏ nhất khi $a_i$ tỉ lệ với $|c_i|$, chặn ở mức 1: chỗ nào đóng góp lớn thì hỏi nhiều. [MC1](lesson:mc-design) đã có quy tắc cùng kiểu khi chia số lần chấm cho các nhóm đề, dồn vào nhóm nặng và khó đoán. Khi $c_i$ là một vector gradient và ta cộng phương sai trên các tọa độ, thay $|c_i|$ bằng độ dài của vector theo cách đo bạn chọn.

Nhưng có một vòng luẩn quẩn: muốn biết $c_i$ lớn hay nhỏ, ta phải hỏi teacher trước đã. Nên ngoài thực tế ta chỉ có dấu hiệu gián tiếp, hoặc một đợt hỏi thử nhỏ. Đợt thử ấy cũng tốn tiền và phải tính vào ngân sách. Hãy dành riêng một phần dữ liệu để kiểm tra xem dấu hiệu bạn dùng có thật sự đi cùng với $c_i$ không.

Dấu hiệu hay được dùng nhất là entropy của student: chỗ nào nó phân vân thì hỏi. Nghe hợp lý, và có hai chỗ dễ hỏng. Student có thể phân vân vì câu hỏi vốn có nhiều cách trả lời đều đúng, khi đó hỏi teacher cũng không học thêm được bao nhiêu. Ngược lại, chỗ nguy hiểm nhất lại là khi nó **rất tự tin mà sai**: entropy thấp, không ai hỏi, và teacher có lẽ phản đối dữ dội.

Vì vậy nếu có điều kiện, hãy so ba cách trên cùng một tập tiền tố: chọn ngẫu nhiên, chọn theo entropy của student, và một cách "gian lận" biết trước đóng góp thật để làm mức trần. Với nhiệm vụ thật, đừng chỉ nhìn KL. Hãy đếm số lần gọi công cụ thừa, số lần quên gọi, tỉ lệ đúng, và kỹ năng cũ còn không. [MR13](lesson:mr13) có ví dụ mà một token ở đuôi phân phối của teacher lại quyết định cả hành động.

[[16 anim]]
% scene=budget id=anim-od-query-design-2
.lens Đổi kế hoạch khi teacher đắt gấp đôi. Phần nào bị cắt đầu tiên, và bạn có đồng ý không?
[[/]]

## OD3.5 | Hỏi ít token hơn có thật sự rẻ hơn?

Hai mục vừa rồi ngầm coi mỗi lần hỏi tốn như nhau. Giả định ấy cần xem lại. Giả sử bạn chỉ chấm 10% số token, hóa đơn chưa chắc giảm còn 10%. Teacher chấm mọi vị trí trong một câu chỉ với một lượt forward. Dù bạn chỉ cần một phần mười vị trí, nó vẫn phải đọc cả câu, và phần tốn kém nhất gần như còn nguyên. Tương tự, API chỉ trả một con số cho token được chọn, nhưng bên trong có thể vẫn phải tính trên toàn từ điển để ra con số đó.

Vì vậy đếm số vị trí hay số yêu cầu API chưa đủ để biết chi phí. Hãy ghi cả bảng: số vị trí cần chấm, số token vào và ra của teacher, token đệm, số lượt forward và số khúc, thời gian chạy, và checkpoint.

Bù lại, có chỗ tiết kiệm được thật. Nhiều câu trả lời cùng chung phần mở đầu có thể dùng chung cache của teacher, nếu teacher chạy tất định và cách đánh số vị trí giống nhau. Nhãn lưu qua nhiều phiên bản teacher thì khóa phải gồm đủ phiên bản, toàn bộ ngữ cảnh, tokenizer, luật vị trí và temperature.

Phần ngữ cảnh ẩn hay bị quên nhất. Nếu teacher được xem thêm đáp án hoặc đoạn tài liệu tìm được, phần đó cũng thuộc về khóa. Chỉ so chữ trong prompt rồi lấy điểm từ một yêu cầu khác, bạn sẽ nhận những xác suất trông hoàn toàn hợp lệ nhưng thuộc về một tình huống khác.

## OD3.6 | Khi nào phép chia cho $a_i$ không còn đúng?

Phép suy ở trên dựa vào hai điều: các đóng góp $c_i$ đã cố định, và xác suất chọn $a_i$ là con số biết trước. Hãy thử làm hỏng từng điều.

Nếu chính tham số đang học ảnh hưởng tới dữ liệu nào được sinh ra, hoặc tới cách chọn hàng, thì gradient còn có thêm những đường khác, phải tính riêng. Nếu bạn chặn trọng số để nó đừng quá lớn, nhiễu giảm nhưng trung bình lệch đi, một đánh đổi có thể chấp nhận được miễn là ghi rõ. Còn nếu bạn chọn hàng theo luật cứng, chẳng hạn "lấy 20% hàng có điểm cao nhất", rồi đặt $a_i=0{,}2$ cho đẹp, phép chia không còn ý nghĩa gì. Chẳng có đồng xu nào được tung ở đây cả.

Lab liệt kê hai teacher có cùng lựa chọn đầu bảng và bốn trường hợp hỏi hay không hỏi, để bạn đối chiếu trung bình và phương sai đã tính tay. Từ đó, hãy lập một tấm thẻ thí nghiệm: teacher cho xem gì, đang ước lượng đại lượng nào, chọn hàng ra sao, phần để kiểm tra, chi phí, và chỉ số nhiệm vụ. Nhớ có một bản đối chứng hỏi ngẫu nhiên đều với cùng ngân sách. Thiếu nó, bạn không biết cách chọn cầu kỳ của mình có hơn tung đồng xu hay không.

[[23 code]]
.title OD3 · Phần đuôi bị giấu và phép chia theo xác suất
.prompt Trước khi chạy, hãy tính tay reverse KL từ $p=(0{,}5;\,0{,}25;\,0{,}25)$ tới hai teacher trong bài, rồi trung bình và phương sai của tổng với $c=(1;3)$, $a=(1;1/4)$. Sau đó tăng $a_2$ lên $1/2$ và đoán phương sai còn bao nhiêu.
.explain Hàm `selected_total_moments` duyệt mọi tổ hợp hỏi hay không hỏi nên cho kết quả chính xác, không cần mô phỏng. Nó báo lỗi khi gặp xác suất bằng 0, vì lúc đó tổng thật không khôi phục được. Mã không gọi teacher nào.
[[/]]

[[24 summary]]
.items
- Teacher cho xem gì sẽ quyết định bạn tính được loss nào. Token do teacher tự viết và điểm cho token của student là hai loại thông tin khác nhau.
- Biết xác suất của token đầu bảng chưa đủ để biết KL. Hai teacher giống nhau ở đầu có thể khác hẳn nhau ở đuôi.
- Chia cho xác suất được hỏi giữ trung bình đúng, với điều kiện xác suất ấy dương, biết trước, và các đóng góp đã cố định. Đổi lại là nhiễu lớn hơn.
[[/]]

[[25 reflist]]
[[/]]

## OD3.7 | Thêm một teacher có đáng tiền không?

Bạn có thêm một ít ngân sách và phân vân giữa hai cặp teacher: A cùng B, hay A cùng C. Đếm số bài mà ít nhất một teacher trong cặp giải được, cặp A+C thắng. Chọn luôn chứ? Khoan, nếu C dài dòng, lớn hơn, hoặc cần gọi verifier nhiều hơn, thì phần thắng ấy có thể đắt hơn hẳn. Hãy so khi hai cặp tiêu cùng một ngân sách, hoặc vẽ chất lượng theo chi phí và để riêng từng loại chi phí trên từng trục.

Việc chọn cặp teacher cũng tiêu câu hỏi. Nếu bạn dùng một tập thử để chọn, đánh giá cuối phải làm trên những bài chưa hề dùng để chọn. Và nếu cách hỏi thích ứng của bạn không bao giờ chạm tới một nhóm trạng thái, đừng suy đoán về giá trị của teacher ở nhóm đó từ những gì đã hỏi ở nơi khác. [MI2](lesson:mi-teacher-complementarity) đặt việc phân tích chỗ các teacher cùng sai cạnh kết quả thật sau khi student đã học.

[[29 quiz]]
.qs
Q: Tại tiền tố do student viết, teacher rút một token $a\sim q$ và ta dùng cross-entropy với đích $a$. Gradient kỳ vọng theo logit của student là gì?
*A) $p-q$
B) $q-p$
C) $p-e_{\arg\max q}$
D) $\nabla\,\mathrm{KL}(p\,\|\,q)$
>B) Bạn đã lật dấu. Gradient của loss $-\log p(a)$ theo logit là $p$ trừ one-hot của $a$, nên $p$ đứng trước.
>C) Đó là khi teacher trả token greedy. Ở đây $a$ được rút từ $q$, nên trung bình của one-hot là cả vector $q$.
>D) Trung bình ra gradient của forward cross-entropy tới $q$, không phải reverse KL. Hai mục tiêu này khác nhau.
E: Với một mẫu, gradient là $p$ trừ vector one-hot của $a$. Trung bình của one-hot khi $a$ rút từ $q$ chính là $q$. Nếu teacher trả token greedy thì one-hot luôn rơi vào một chỗ và ta học một nhãn cứng.
S: OD3.1

Q: Hai teacher cùng cho token đầu bảng xác suất $0{,}8$, trên cùng một từ điển. Reverse KL của cùng một student tới chúng có thể khác nhau không?
A) Không, vì phần đuôi đều cộng lại bằng $0{,}2$
B) Có, nhưng chỉ khi hai teacher khác từ điển
*C) Có, vì phần đuôi có thể chia theo cách khác
D) Có, nhưng chỉ khi $p$ của student chưa chuẩn hóa
>A) Tổng đuôi bằng nhau chưa đủ. KL nhìn từng token: student cho $0{,}25$ ở chỗ teacher chỉ cho $0{,}01$ thì bị phạt nặng.
>B) Đề đã cho cùng một từ điển. Ngay trong ba token, hai teacher vẫn cho KL chênh gần ba lần.
>D) Student đã là một phân phối hợp lệ. Khác biệt đến từ teacher, ở phần đuôi mà API không trả về.
E: Với $p=(0{,}5;0{,}25;0{,}25)$, teacher $(0{,}8;0{,}1;0{,}1)$ cho khoảng $0{,}223$ nat, còn $(0{,}8;0{,}19;0{,}01)$ cho khoảng $0{,}638$ nat. Bất đồng lớn nhất nằm đúng ở chỗ API không nói.
S: OD3.2

Q: $c=(1,3)$ và $a=(1,1/4)$. Kỳ vọng của tổng có chia cho xác suất chọn là bao nhiêu?
A) $1{,}75$
*B) $4$
C) $1{,}25$
D) $13$
>A) Bạn đã quên chia cho $a_i$: $1+3\times\frac14$. Khi có chia, hàng sau trung bình trả về đúng 3.
>C) $1{,}25$ là số hàng được hỏi trung bình, tức tổng các $a_i$. Đề hỏi kỳ vọng của tổng đóng góp.
>D) Bạn lấy $1+12$, tức coi như hàng sau lần nào cũng được hỏi. Nó chỉ được hỏi một phần tư số lần.
E: Mỗi hàng, tính trung bình, trả về đúng $c_i$, nên tổng là $1+3=4$. Con số $1{,}75$ là khi quên chia cho xác suất được hỏi.
S: OD3.3

Q: Vẫn hai hàng đó, chọn độc lập. Phương sai của tổng có trọng số bằng bao nhiêu?
A) $36$
B) $6{,}75$
C) $1{,}69$
*D) $27$
>A) $9/0{,}25=36$ là kỳ vọng của bình phương. Còn phải trừ bình phương của kỳ vọng, $3^2=9$.
>B) Bạn nhân $9$ với $1-a_2=0{,}75$ nhưng quên chia cho $a_2$. Trọng số $1/a_2$ làm phương sai lớn lên.
>C) Đó là phương sai khi không chia cho $a_2$: $9\times\frac14\times\frac34$. Có chia thì mỗi lần trúng nhảy lên 12, nhiễu hơn nhiều.
E: Hàng đầu luôn được hỏi nên không nhiễu. Hàng sau cho $c_2^2(1-a_2)/a_2=9\times0{,}75/0{,}25=27$. Ai ra 36 là đã quên trừ bình phương của kỳ vọng.
S: OD3.3

Q: Cả một nhóm trạng thái có $a_i=0$. Ta nói được gì về trung bình của toàn bộ dữ liệu?
*A) Không khôi phục được, vì nhóm ấy không có dữ liệu
B) Ước lượng chắc hơn, vì phương sai ở đó bằng 0
C) Vẫn khôi phục được nếu chuẩn hóa lại trọng số
D) Khôi phục được nếu chia cho một $a_i$ nhỏ thay 0
>B) Phương sai bằng 0 vì nhóm ấy không bao giờ góp gì, kể cả phần đúng của nó. Trung bình bị lệch.
>C) Chuẩn hóa lại chỉ chia lại sức nặng giữa các hàng đã hỏi. Nó không sinh ra thông tin về nhóm chưa hỏi.
>D) Phép chia chỉ đúng khi đồng xu thật sự được tung với xác suất ấy. Ở đây không có hàng nào của nhóm được hỏi.
E: Không trọng số nào tạo ra thông tin từ chỗ chưa hỏi. Hoặc cho nhóm ấy một xác suất dương, hoặc nói rõ mục tiêu chỉ là phần còn lại.
S: OD3.3

Q: Bạn chỉ cần teacher chấm 10% số vị trí trong mỗi câu. Phần tính toán của teacher có giảm còn khoảng 10% không?
A) Có, trả ít con số thì teacher tính ít hơn
*B) Chưa chắc, teacher vẫn phải đọc cả câu
C) Có, nếu đếm theo số yêu cầu gửi tới API
D) Có, khi các câu dùng chung phần mở đầu
>A) Một lượt forward đã chấm mọi vị trí cùng lúc. Bỏ bớt con số trả về không bỏ được lượt forward ấy.
>C) Số yêu cầu không phản ánh lượng tính. Mỗi yêu cầu vẫn có thể phải đọc cả câu và tính trên cả từ điển.
>D) Cache chung phần mở đầu tiết kiệm thật, nhưng là nhờ dùng lại, không phải nhờ chấm ít vị trí đi.
E: Teacher vẫn phải đọc cả câu, và thường vẫn phải tính trên cả từ điển để ra một xác suất. Lượng dữ liệu trả về và lượng tính toán là hai chuyện khác nhau, nên hãy ghi số lượt forward và số token thật.
S: OD3.5
[[/]]
