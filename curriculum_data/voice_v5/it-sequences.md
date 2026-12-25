@lesson it-sequences | IT8 | Entropy và KL Trên Chuỗi: Chain Rule, Prefix Occupancy, EOS & Reductions
@sig meaning.h3.p.formula.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.h3.p.p.p.code.summary.reflist.h3.p.p.quiz
@title
KL của cả câu: cộng từng token thế nào cho đúng?
@short
KL và entropy trên chuỗi token
@lede
Bạn đã biết tính KL ở một token. Với cả câu thì cứ cộng các token lại, phải không? Đúng, nhưng thiếu một chữ: cộng ở những vị trí nào, và ai là người đã đi tới đó?
@studio
- Giải thích cho một bạn đang nghĩ "KL của câu là trung bình KL của các token trong dataset". Chỉ ra chỗ hai đại lượng này tách nhau, dùng cây hai bước trong bài.
- Không nhìn bài, dựng lại bảng bốn câu có thể của $P$ và $Q$, rồi tính KL $0{,}238693$ theo hai cách và entropy $1{,}255482$.
- Mở một dashboard huấn luyện có đường tên là "KL". Tìm cho ra: prompt từ đâu, ai sinh tiền tố, ai sinh token, câu kết thúc ra sao, có trọng số hiệu chỉnh không, và chia cho cái gì?
@body

[[0 meaning]]
.why Khi huấn luyện mô hình ngôn ngữ, ta đo KL ở từng token nhưng lại muốn kết luận về cả câu. Cầu nối giữa hai mức là quy tắc chuỗi, và chỗ hay gãy là phân phối của phần tiền tố. Bài này dựng một cây nhỏ có thể tính hết bằng tay để bạn thấy đúng chỗ gãy.
.learn
- Suy quy tắc chuỗi cho entropy và KL của một câu có độ dài giới hạn.
- Tính KL của cả câu theo hai cách, trực tiếp và theo từng bước, rồi đối chiếu.
- Chỉ ra ai sinh prompt, ai sinh tiền tố, ai sinh token trong một phép đo.
- Xử lý token kết thúc, độ dài khác nhau và các cách lấy trung bình.
.pre IT2 cho quy tắc chuỗi của entropy, IT4 cho định nghĩa KL và câu hỏi "trung bình lấy theo ai". Phần chuỗi token thì bài tự giải thích; SD1 (lúc dừng), SD8 (ghi chép khi lấy mẫu), KD1 và PG4 sẽ đi sâu hơn.
.next MR2 phân loại các cách ước lượng; IT9 hướng dẫn đọc số liệu trên dashboard.
[[/]]

## IT8.1 | Quy tắc chuỗi, và phần hay bị bỏ quên

Hai mô hình $P$ và $Q$ sinh câu $Y=(Y_1,\dots,Y_T)$ từng token một. Xác suất cả câu là tích các xác suất có điều kiện, nên log-tỉ số $\log\frac{P(Y)}{Q(Y)}$ của một câu cụ thể đúng bằng tổng log-tỉ số ở từng token. Tới đây ai cũng đồng ý. Mỗi token được sinh ra sau khi mô hình đã thấy phần đứng trước nó. Ta gọi phần ấy là *tiền tố*, và viết $h_t$ cho tiền tố của bước $t$.

Bước tiếp theo mới là chỗ dễ trượt. KL là **trung bình** của log-tỉ số ấy, và như IT4 đã dặn, trung bình lấy theo phân phối đứng trước, tức trên các câu do $P$ sinh ra. Vì vậy ở bước $t$, mỗi tiền tố $h_t$ có mặt đúng với tần suất mà $P$ đi tới nó. Gọi phân phối của các tiền tố ấy là $d_{P,t}$. Ta được:

[[3 formula]]
% công thức (giữ nguyên): D(P\Vert Q)=\sum_{t=1}^{T}\mathbb E_{h_t\sim d_{P,t}}\left[D\big(P(\cdot\mid h_t)\Vert Q(\cdot\mid h_t)\big)\right]
.cap Ở mỗi bước, để $P$ tự đi tới một tiền tố, đo KL của token kế tiếp tại đó, lấy trung bình, rồi cộng qua các bước.
[[/]]

Phần trong ngoặc vuông là KL một token mà bạn đã quen. Phần hay bị quên là chỉ số nhỏ dưới $\mathbb E$. Nếu lấy trung bình trên tiền tố từ một dataset khác, bạn vẫn có một con số, vẫn có chữ KL bên trong, nhưng đó không còn là KL của cả câu.

Entropy cũng tách được y như vậy: $H_P(Y)=\sum_t\mathbb E_{d_{P,t}}H\big(P(\cdot\mid h_t)\big)$. Đây vẫn là quy tắc chuỗi $H(X_1,\dots,X_T)=\sum_t H(X_t\mid X_{<t})$ ở IT2, chỉ khác là phần "biết các biến đứng trước" giờ được viết rõ thành một trung bình trên tiền tố. Không cần giả định các token độc lập, vì sự phụ thuộc đã nằm trong phần "biết tiền tố". Nếu bạn cộng entropy của từng vị trí mà quên điều kiện này, thường bạn sẽ đếm thừa. Mục IT8.8 có một ví dụ thừa rất nhiều.

[[5 anim]]
% scene=tokentree id=anim-it-sequences-1
.lens Lần theo một đường từ gốc tới lá. Xác suất nhân với nhau dọc đường, nên log của chúng cộng lại.
[[/]]

[[6 conceptlab]]
% model=prefix id=it-sequences-lab-1
.lens Dữ liệu do policy cũ sinh ra. So hai cách hiệu chỉnh: chỉ sửa token cuối, hoặc sửa cả đường đi. Khi nào chúng cho cùng kết quả?
[[/]]

## IT8.2 | Một cây hai bước, tính hết bằng tay

Công thức trên sẽ rõ hơn nhiều với một cây thật nhỏ. Bước một chọn $A$ hoặc $B$, bước hai chọn $x$ hoặc $y$, rồi câu kết thúc.

- Bước một: $P$ chọn $A$, $B$ với xác suất $3/4$ và $1/4$. $Q$ chọn đều, $1/2$ và $1/2$.
- Bước hai, sau $A$: $P$ chọn $x$, $y$ đều nhau. $Q$ chọn với xác suất $3/4$ và $1/4$.
- Bước hai, sau $B$: cả hai đều chọn đều nhau.

Nhân dọc theo từng nhánh, bốn câu $Ax$, $Ay$, $Bx$, $By$ có xác suất $(3/8;\,3/8;\,1/8;\,1/8)$ dưới $P$ và $(3/8;\,1/8;\,1/4;\,1/4)$ dưới $Q$.

*Cách một, đi từng bước.* KL ở bước một là $D\big((\tfrac34,\tfrac14)\Vert(\tfrac12,\tfrac12)\big)\approx0{,}130812$. Ở bước hai, KL sau $A$ là $D\big((\tfrac12,\tfrac12)\Vert(\tfrac34,\tfrac14)\big)\approx0{,}143841$, còn sau $B$ bằng $0$. $P$ đi vào nhánh $A$ với xác suất $3/4$, nên bước hai góp $\tfrac34\times0{,}143841\approx0{,}107881$. Tổng là $0{,}238693$ nat.

*Cách hai, tính thẳng.* Coi bốn câu là bốn kết quả của một biến duy nhất, mỗi câu góp $P\ln\frac PQ$ với $P$, $Q$ là xác suất của chính câu ấy. $Ax$ góp $0$ vì hai bên bằng nhau. $Ay$ góp $\tfrac38\ln3$, vì $\tfrac38$ chia $\tfrac18$ được $3$. Hai câu còn lại mỗi câu góp $\tfrac18\ln\tfrac12$, một số âm. Cộng lại vẫn được $0{,}238693$.

Hai cách khớp nhau là nhờ con số $3/4$. Nó là xác suất **$P$ đi tới $A$**. Nó không phải $1/2$ vì có hai nhánh, cũng không phải $1/2$ vì $Q$ chọn vậy.

:::slow Vì sao nhánh $A$ lại nặng $3/4$?
Cho $P$ viết tám câu đúng theo tỉ lệ: ba câu $Ax$, ba câu $Ay$, một câu $Bx$, một câu $By$. KL của cả câu là trung bình log-tỉ số trên tám câu này. Nhìn riêng token thứ hai: sáu câu đang đứng sau $A$, hai câu đứng sau $B$. Khi lấy trung bình, nhánh $A$ được đếm sáu lần trong tám, tức $3/4$, chỉ vì $P$ hay đi lối ấy. Chẳng ai phải chọn trọng số cả. Nếu người viết là $Q$, sẽ có bốn câu sau $A$ và bốn câu sau $B$, và ta đang tính một đại lượng khác.
:::

## IT8.3 | Đổi người dẫn đường, đổi luôn đại lượng

Thử cố tình làm sai: lấy trung bình hai nhánh ở bước hai với trọng số bằng nhau. Bạn được $\tfrac12\times0{,}143841\approx0{,}071921$ thay vì $0{,}107881$. Con số $0{,}071921$ không vô nghĩa: nó trả lời câu hỏi "trung bình trên hai nhánh, hai mô hình khác nhau cỡ nào". Chỉ là nó không nằm trong KL của cả câu. Còn nếu bạn cần $D(Q\Vert P)$ của cả câu, phải để $Q$ dẫn đường **và** đổi cả chiều KL ở từng token.

Chuyện này gặp hằng ngày trong on-policy distillation, kiểu chưng cất mà student tự viết câu trả lời rồi teacher chấm. Student sinh tiền tố, rồi tại mỗi vị trí ta tính forward KL từ teacher sang student. Loss này rõ ràng và dùng được. Nhưng nó không phải forward KL của cả câu, vì đại lượng ấy đòi **teacher** dẫn đường.

Vậy mỗi loss kiểu này có hai lựa chọn độc lập: ai sinh tiền tố, và KL theo chiều nào. Bốn tổ hợp, bốn mục tiêu khác nhau. [KD1](lesson:kd-distributions) và [MR2](lesson:mr2) xếp các phương pháp vào bảng ấy, còn [PG4](lesson:pg-kl-gradients) thêm câu hỏi thứ ba: gradient có đi qua việc lấy mẫu tiền tố không.

## IT8.4 | Dùng cả từ điển thì hết nhiễu chưa?

Nhiều bản cài đặt tính KL trên toàn bộ từ điển ở mỗi vị trí, thay vì chỉ dùng token đã lấy mẫu. Tại một tiền tố cố định, kết quả là chính xác, không còn nhiễu do chọn token. Rất dễ nghĩ rằng thế là xong. Nhưng chính tiền tố ấy vẫn là một mẫu ngẫu nhiên: chạy lại rollout, bạn được những tiền tố khác và một con số khác. Nếu chỉ dùng log-tỉ số của token đã lấy mẫu, bạn có thêm một lớp nhiễu nữa chồng lên.

Rắc rối tăng khi dữ liệu do một policy cũ $b$ sinh ra mà ta muốn kết luận về $P$. Người ta hay nhân mỗi token với tỉ số $P/b$ tại vị trí đó, để token nào $P$ chuộng hơn $b$ thì được tính nặng hơn. Tỉ số này sửa được lựa chọn token, nhưng không sửa được chuyện $b$ đi tới các tiền tố với tần suất khác $P$. Muốn sửa cả hai, phải nhân tỉ số dọc theo toàn bộ đường đi. Và nếu có đường mà $P$ đi còn $b$ không bao giờ đi, chẳng trọng số nào cứu được, vì dữ liệu không có. [SD8](lesson:sd-protocol) có ví dụ về trường hợp này, còn [KD2](lesson:kd-estimators) bàn về các loại gradient tương ứng.

:::far Một tỉ số, gặp lại ở ba nơi
Tỉ số $P/b$ chính là trọng số $w=p/q$ ở [PB2](lesson:pb-moments), nơi ta mượn mẫu của phân phối khác. [TM1](lesson:tm-policy-laws) dựng một cái cây hai bước rất giống cây trong bài để cho thấy sửa đúng token mà quên tiền tố thì trung bình vẫn sai, rồi nhân dồn tỉ số từ đầu câu. [R22](lesson:rl-offpolicy) tính cái giá của việc nhân dồn: mức dao động lớn lên theo hàm mũ của độ dài. Tỉ số xác suất trong PPO ở [R4](lesson:rl-ppo) cũng thuộc họ này, tính cho từng hành động.
:::

## IT8.5 | Token kết thúc cũng là một quyết định

Câu thật dài ngắn khác nhau, trong khi công thức cộng tới $T$ cố định. Cách xử lý gọn là tưởng tượng rằng sau khi sinh token kết thúc (EOS), cả hai mô hình cứ lặp lại nó mãi với xác suất $1$. Những bước thừa ấy có log-tỉ số bằng $0$ nên không làm đổi tổng, miễn là hai mô hình dùng cùng quy ước.

Bản thân EOS thì phải được tính. Khi mô hình tự chọn dừng, đó là một lựa chọn có xác suất như mọi token khác. Bỏ log-xác suất của EOS ra khỏi tổng là bạn đang chấm "câu bắt đầu bằng đoạn này" thay vì "câu này, dừng ở đây".

Cũng đừng trộn ba kiểu kết thúc: mô hình tự dừng, bị cắt vì đạt độ dài tối đa, và hết thời gian chờ. [SD1](lesson:sd-sequences) cho thấy chúng là ba sự kiện khác nhau. Nếu một hệ thống coi EOS là token được sinh ra, còn hệ thống kia chỉ gắn nó vào sau, tổng KL của hai bên không so được. Và khi không giới hạn độ dài, còn phải kiểm tra mô hình có chắc chắn dừng không và tổng có hội tụ không, đúng như ví dụ vô hạn ở IT4.

## IT8.6 | Lấy trung bình trên cái gì?

Tới giờ ta mới xét một prompt. Nếu $P$ và $Q$ cùng nhận prompt từ phân phối $\mu(x)$, KL chung là trung bình của KL từng prompt: $\mathbb E_\mu D\big(P(\cdot\mid x)\Vert Q(\cdot\mid x)\big)$. Nếu nguồn prompt của hai bên khác nhau thì còn thêm phần KL giữa hai nguồn prompt. Đo trên một nhóm prompt chỉ cho biết về nhóm ấy.

Rồi tới độ dài câu. Giả sử có hai câu trả lời, một câu $2$ token và một câu $8$ token, mỗi câu có tổng KL bằng $0{,}4$. Báo cáo bao nhiêu?

- Trung bình của tổng mỗi câu: $0{,}4$.
- Tổng chia cho mọi token: $0{,}8/10=0{,}08$. Câu dài chiếm phần lớn số token nên kéo con số về phía nó.
- Tính trung bình từng câu rồi lấy trung bình hai câu: $(0{,}2+0{,}05)/2=0{,}125$.

Ba con số, cùng dữ liệu, đều có thể mang tên "KL trung bình". Không cách nào luôn tốt nhất; mỗi cách trả lời một câu hỏi. Điều cần tránh là báo con số mà không nói cách chia.

## IT8.7 | Khác chữ chưa chắc khác ý

Entropy của cây trong ví dụ là $H_P(Y)=H(\tfrac34,\tfrac14)+\ln2\approx1{,}255482$ nat. Đó là độ mơ hồ về **chuỗi token**. Nếu $Ax$ và $Ay$ là hai cách viết của cùng một đáp án, độ mơ hồ về **đáp án** nhỏ hơn: phải gộp các câu có cùng đáp án lại trước, rồi mới tính entropy.

Vì vậy entropy token giảm trong lúc huấn luyện RL có thể mang nhiều nghĩa. Mô hình có thể đã chọn được một cách viết ổn định cho đáp án đúng, hoặc bám chặt vào một lỗi. Muốn biết là trường hợp nào thì phải nhìn vào câu trả lời, quy tắc chuỗi không cho biết được.

## IT8.8 | Mỗi bước đều khó đoán mà cả câu lại dễ

Đây là ví dụ thừa mà mục đầu đã hứa. Tung một đồng xu cân đối đúng một lần, được $B$. Rồi in $B$ ở mọi vị trí: $Y_t=B$ với mọi $t$. Đứng riêng ở vị trí thứ $100$, bạn thấy ngửa hoặc sấp với xác suất như nhau, nên entropy của vị trí ấy là $\ln2$. Cộng $T$ vị trí được $T\ln2$.

Nhưng cả câu chỉ có hai khả năng, toàn ngửa hoặc toàn sấp, nên entropy thật của nó là $\ln2$, dài bao nhiêu cũng vậy. Sau token đầu, chẳng còn gì mới. Tính theo mỗi ký hiệu, $\ln2/T$ tiến về $0$. Đếm token ở từng vị trí rồi thấy phân bố đa dạng, bạn chưa thể kết luận mô hình đang khám phá ở từng bước.

Đại lượng thích hợp để nói về "độ mới trung bình mỗi ký hiệu" là *tốc độ entropy* (entropy rate), $\lim_T H(Y_1,\dots,Y_T)/T$. Nó có ý nghĩa gọn gàng khi quá trình sinh **dừng** theo nghĩa thống kê, tức quy luật không đổi theo vị trí. Văn bản do mô hình sinh thường không như vậy, phần mở bài và phần kết khác nhau nhiều, nên đừng mặc định có một tốc độ chung cho mọi vị trí.

Lab dưới đây liệt kê bốn câu của cây hai bước và tính KL theo cả hai cách. Khi quay lại với dashboard của bạn, hãy thử trả lời bốn câu: ai sinh tiền tố, ai sinh token, câu kết thúc thế nào, và con số cuối đã chia cho cái gì. Trả lời được cả bốn thì mới nên gọi nó là KL của câu.

[[28 code]]
.title IT8 · KL của một cây hai bước, tính theo hai đường
.prompt Lập bảng xác suất bốn câu cho $P$ và $Q$ từ các xác suất từng bước. Tính KL trực tiếp trên bốn câu, rồi tính lại bằng quy tắc chuỗi. Sau đó cố tình dùng trọng số $1/2$ cho hai nhánh ở bước hai và xem kết quả lệch bao nhiêu. Thử thêm: đổi xác suất $P$ chọn $A$ và đoán trước phần góp của bước hai tăng hay giảm.
.explain Hai cách đúng phải cùng cho khoảng $0{,}238693$. Bước hai góp $0{,}107881$ khi $P$ dẫn đường, và chỉ $0{,}071921$ nếu chia đều hai nhánh. Entropy tính trực tiếp và tính theo từng bước cũng khớp nhau, khoảng $1{,}255482$ nat.
[[/]]

[[29 summary]]
.items
- $D(P\Vert Q)$ của cả câu là tổng KL từng token, với tiền tố lấy theo tần suất mà $P$ đi tới.
- Tính KL trên cả từ điển chỉ xóa nhiễu do chọn token. Nhiễu do prompt và tiền tố vẫn còn.
- Cách xử lý token kết thúc, nguồn prompt và cách chia trung bình đều là một phần của định nghĩa, nên phải ghi ra khi báo cáo.
[[/]]

[[30 reflist]]
[[/]]

## IT8.9 | Khi tham số đổi, đường đi cũng đổi

Quy tắc chuỗi cho ta **giá trị** của KL. Khi huấn luyện, ta cần **gradient**, và ở đây có thêm một điều dễ quên. Nếu student là người dẫn đường, thay đổi tham số vừa làm đổi KL ở từng tiền tố, vừa làm đổi việc student hay ghé tiền tố nào. Một bước đi sớm có thể dẫn vào vùng mà hai mô hình bất đồng nhiều hơn.

Hậu quả khá lạ: [OD1](lesson:od-sequence-gradients) dựng một cây bốn lá mà ở gốc, hai mô hình có phân phối giống hệt nhau. KL tại gốc bằng $0$, vậy mà gradient đầy đủ ở gốc vẫn khác $0$, vì đổi lựa chọn ở gốc sẽ đổi phần KL phía sau. Nếu chỉ nhìn KL từng token bạn sẽ không thấy lực đẩy này.

Trước khi viết code cho mô hình thật, hãy thử nó trên một cây nhỏ như trong bài. Viết bảng xác suất của mọi câu, kiểm tra tổng bằng $1$, tính đáp án chính xác rồi so với code. Và mỗi khi đổi cách dừng, thêm EOS hay chia cho độ dài, hãy tính lại bảng ấy, vì bạn vừa đổi chính đại lượng cần đo.

[[34 quiz]]
.qs
Q: Trong quy tắc chuỗi của $D(P\Vert Q)$ cho cả câu, các tiền tố được lấy theo tần suất của ai?
*A) Của $P$
B) Của $Q$
C) Chia đều cho mọi tiền tố
D) Của dataset nào có sẵn cũng được
E: KL là trung bình trên các câu do $P$ sinh ra, nên tiền tố cũng xuất hiện với tần suất $P$ đi tới chúng.

Q: Trong cây hai bước, KL sau $A$ là $0{,}143841$, sau $B$ là $0$, và $P(A)=0{,}75$. Bước hai góp bao nhiêu vào $D(P\Vert Q)$?
A) $0{,}071921$
*B) $0{,}107881$
C) $0{,}143841$
D) $0{,}75$
E: Nhân với xác suất $P$ đi tới $A$: $0{,}75\times0{,}143841\approx0{,}107881$. Đáp án ‹A› là kết quả khi chia đều hai nhánh.

Q: KL của cả câu trong ví dụ ấy khoảng bao nhiêu nat?
A) $0{,}130812$
B) $0{,}143841$
*C) $0{,}238693$
D) $0$
E: Bước một góp $0{,}130812$, bước hai góp $0{,}107881$. Tính thẳng trên bốn câu cũng ra cùng kết quả.

Q: Tính KL trên toàn bộ từ điển tại một tiền tố lấy từ rollout. Cách này xóa được loại nhiễu nào?
A) Nhiễu do chọn prompt
B) Nhiễu do rollout đi tới tiền tố khác nhau
C) Sai số làm tròn của máy
*D) Nhiễu do lấy mẫu token tại tiền tố đó
E: Ta cộng qua mọi token nên không còn phụ thuộc token nào được chọn. Nhưng chạy lại rollout vẫn cho tiền tố khác, và con số vẫn dao động.
[[/]]
