@lesson ag-turn-credit | AG5 | GiGPO, ArCHer & Critic Theo Lượt: Bước Nào Đáng Khen?
@sig meaning.h3.p.p.anim.h3.p.p.formula.p.p.h3.p.p.h3.p.formula.p.p.h3.p.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Bước nào đáng khen? Chia công theo lượt với GiGPO và ArCHer
@short
Chia công theo lượt
@lede
Agent mở đúng file nhưng sửa sai. Có nên phạt cả hai bước không? Trên cùng bốn lần chạy, ba cách chia công cho ba câu trả lời khác nhau.
@studio
- Kể lại ví dụ bốn lần chạy cho một người bạn bằng hình ảnh đội bóng phối hợp rất đẹp rồi sút ra ngoài.
- Tính $\delta$ cho cả bốn quỹ đạo khi $\gamma=1$, rồi so với các giá trị $\gamma=0{,}9$ trong bài.
- Lấy log agent của bạn, đo tỉ lệ bước nằm trong một nhóm có ít nhất hai hành động khác nhau. Con số ấy gợi ý bạn nên dùng cách nào?
@body

[[0 meaning]]
.why Một điểm số duy nhất ở cuối phải nói cho hàng chục lượt biết lượt nào làm tốt, lượt nào làm hỏng. Bài này đặt ba cách chia công lên cùng bốn quỹ đạo nhỏ, để bạn thấy mỗi cách khen chê ai và nhầm ở đâu.
.learn
- Tính advantage theo quỹ đạo, theo trạng thái chung và theo TD error.
- Chỉ ra phần nhiễu mà việc gom nhóm chưa bỏ được.
- Chọn cách chia công dựa vào độ dài episode và mức lặp lại của trạng thái.
.pre A4 về các mức chia công trên một câu trả lời, R7 về TD error, R10 về critic.
.next AG6 về chia công khi một rollout vỡ thành nhiều đoạn, U19 về cách chọn critic.
[[/]]

## AG5.1 | Mở đúng file nhưng sửa sai: bị phạt cả hai bước?

Ta cho agent chạy bốn lần cùng một đề. Lần 1 mở đúng file rồi sửa đúng. Lần 2 mở đúng file rồi sửa sai. Lần 3 và 4 mở nhầm file. Chỉ lần 1 được điểm.

GRPO chuẩn hóa điểm theo cả quỹ đạo: lấy điểm trừ trung bình nhóm rồi chia cho độ lệch chuẩn. Trung bình ở đây là $0{,}25$, độ lệch chuẩn là $\sqrt{0{,}25\times0{,}75}\approx0{,}433$, nên lần 1 được $0{,}75/0{,}433\approx+1{,}73$ và ba lần còn lại nhận $-0{,}25/0{,}433\approx-0{,}58$. Vậy là mọi token trong lần 2 đều bị đẩy xuống, kể cả bước mở đúng file.

Nếu lấy trung bình qua rất nhiều lần chạy thì tín hiệu vẫn đúng hướng. Nhưng ta chỉ có bốn mẫu, và một bước tốt vừa bị phạt oan. [A4](lesson:g6-credit) đã đo loại nhiễu này trên một chuỗi 50 token, nơi 49 token vô can bị khen chê theo token duy nhất quyết định đúng sai. Lần này ta xem các thuật toán cụ thể xử lý nó thế nào.

[[4 anim]]
% scene=steptree id=anim-ag-turn-credit-1
.lens Nhìn quỹ đạo 2: bước đầu tốt, bước sau hỏng. Mỗi cách chia công đối xử với nó một kiểu.
[[/]]

## AG5.2 | Ý tưởng một: so những người đứng cùng một chỗ

Để ý kỹ, bốn lần chạy đều bắt đầu từ cùng một trạng thái. Hai lần trong đó còn cùng đi qua trạng thái "đang mở đúng file". Tức là ta có sẵn những phép so sánh công bằng ngay tại chỗ, không phải chạy thêm lần nào.

[GiGPO](https://arxiv.org/abs/2505.10978) khai thác đúng điều này. Nó gom các bước có trạng thái môi trường giống hệt nhau thành một nhóm. Với mỗi bước, nó tính return $R_t$, tức tổng phần thưởng từ bước ấy trở đi, trong đó phần thưởng cách $n$ bước bị nhân $\gamma^n$. Nó chuẩn hóa $R_t$ trong nhóm để được $A^S$, rồi cộng với advantage $A^E$ của cả quỹ đạo:

[[8 formula]]
% công thức (giữ nguyên): A(a_t^{(i)})=A^{E}(\tau_i)+\omega\,A^{S}(a_t^{(i)}),\qquad R_t^{(i)}=\sum_{k\ge t}\gamma^{k-t}r_k^{(i)}
.cap $i$ là số thứ tự quỹ đạo, $t$ là số thứ tự bước. Trọng số $\omega$ quyết định ta tin phần so sánh tại chỗ tới mức nào.
[[/]]

Thử tại trạng thái "đúng file". Nhóm này có hai bước: sửa đúng được 1, sửa sai được 0. Chuẩn hóa xong là $+1$ và $-1$, nên tín hiệu giờ chỉ thẳng vào bước quyết định. Còn tại "nhầm file", hai bước giống nhau và cùng return 0 nên đều nhận 0. Kết quả ấy hợp lý, vì ở đó không có gì để so.

Hệ số chiết khấu $\gamma$ còn cho thêm một tác dụng nhỏ. Hai quỹ đạo cùng thành công thì quỹ đạo tới đích sớm hơn có return cao hơn ở các bước đầu, nên đường ngắn được ưu tiên một chút.

## AG5.3 | Bước mở file của lần 2 vẫn bị oan

Phép so tại chỗ chỉ đúng vào cú sửa sai, nhưng bước đầu của lần 2 vẫn chưa được minh oan. Tại trạng thái gốc, với $\gamma=0{,}9$, bốn return là $0{,}9$; 0; 0; 0. Bước mở file của lần 2 có return 0, dưới trung bình, nên vẫn nhận $-0{,}58$. Lý do là GiGPO dùng return của chính mẫu đó, mà mẫu đó lại xui ở bước sau.

Nếu lấy trung bình theo hành động thì mở đúng file được $(1{,}73-0{,}58)/2\approx+0{,}58$ còn mở nhầm được $-0{,}58$, vậy hướng chung vẫn đúng, chỉ từng mẫu riêng lẻ là còn nhiễu. Gom nhóm bỏ được nhiễu do **điểm xuất phát khác nhau**, còn nhiễu do **chuyện xảy ra sau đó** thì vẫn nguyên.

## AG5.4 | Ý tưởng hai: hỏi xem chỗ vừa tới đáng giá bao nhiêu

Muốn bỏ phần nhiễu phía sau, đừng hỏi "lần này kết thúc ra sao" mà hãy hỏi "từ chỗ này, nói chung thì được bao nhiêu". Đại lượng đó là value, ký hiệu $V$, và mạng học cách đoán nó gọi là critic.

Trong ví dụ, từ chỗ đúng file ta sửa được một nửa số lần, nên $V(\text{đúng file})=0{,}5$. Đứng ở gốc thì còn cách chỗ ấy một bước, nên nó chỉ đáng $0{,}9\times0{,}5=0{,}45$, mà ta cũng chỉ tới được đó một nửa số lần; nửa kia vào nhầm file, đáng 0. Vậy $V(\text{gốc})=0{,}5\times0{,}45=0{,}225$. Công của một bước là phần nó làm tình hình tốt lên so với trước, đúng bằng TD error bạn gặp ở [R7](lesson:rl-td):

[[16 formula]]
% công thức (giữ nguyên): \delta_t=r_t+\gamma V(s_{t+1})-V(s_t)
.cap Thưởng vừa nhận, cộng giá trị của chỗ mới tới (đã chiết khấu), trừ giá trị của chỗ vừa rời đi.
[[/]]

Bước mở đúng file có $\delta=0{,}9\times0{,}5-0{,}225=+0{,}225$, **ở cả lần 1 lẫn lần 2**. Bước sửa sai có $\delta=0-0{,}5=-0{,}5$. Công và tội giờ nằm đúng chỗ. Cái giá phải trả là ta phải học $V$, và $V$ sai thì advantage cũng sai theo.

:::slow Thua trận mà đường chuyền vẫn được khen?
Đội bạn đang có 20% cơ hội ghi bàn. Một đường chuyền đẹp đưa cơ hội lên 60%. Cú sút ra ngoài kéo nó về 0. Đường chuyền có công $0{,}6-0{,}2=+0{,}4$, cú sút có công $0-0{,}6=-0{,}6$. Cộng lại là $-0{,}2$, đúng bằng kết quả cuối ($0$) trừ cơ hội lúc đầu ($0{,}2$). Tổng công tội của cả pha bóng không đổi, critic chỉ chia lại cho đúng người.
:::

[ArCHer](https://arxiv.org/abs/2402.19446) đi theo hướng này với hai tầng. Tầng trên học một critic coi mỗi lượt là một hành động, và dùng được cả dữ liệu cũ. Tầng dưới lấy giá trị đó để huấn luyện policy sinh từng token trong lượt. Nhờ tách hai tầng, critic chỉ phải lan tín hiệu qua vài chục lượt, thay vì hàng nghìn token. [R23](lesson:rl-options) cho khung lý thuyết phía sau: mỗi lượt là một option gồm nhiều token.

:::far Ba cách chia công là một phép trừ
Bỏ qua chuyện chia độ lệch chuẩn, cả ba đều là "kết quả trừ mốc". GRPO lấy điểm cuối trừ trung bình cả nhóm. GiGPO lấy return từ bước ấy trừ trung bình những bước đứng cùng chỗ, tức một ước lượng $V(s)$ từ vài mẫu. TD error dùng mốc $V(s)$ đã học, rồi thay luôn phần kết quả bằng lời đoán $r+\gamma V(s')$. Càng về sau càng ít may rủi và càng phải tin lời đoán, đúng sự đánh đổi giữa Monte Carlo và TD ở [R7](lesson:rl-td).
:::

## AG5.5 | Giống nhau tới mức nào thì được gom?

Critic thì phải học, còn gom nhóm thì miễn phí, miễn là trạng thái có lặp lại. Trong game chữ hay một trang mua hàng thu nhỏ, trạng thái lặp lại thường xuyên và chỉ cần so khóa băm là đủ. Kho mã nguồn thật thì khác. Sau vài bước, hai agent gần như không bao giờ còn có ổ đĩa và lịch sử giống hệt nhau. Khi đó mỗi nhóm chỉ có một phần tử, $A^S$ bằng 0 gần như khắp nơi, và ta quay về đúng GRPO.

Có người nới điều kiện, gom cả những trạng thái *gần* giống. Nhóm lớn hơn thật, nhưng phép so sánh bớt công bằng, vì hai trạng thái gần giống có thể đáng giá rất khác nhau. Dù chọn cách nào, bạn nên báo cáo **tỉ lệ bước nằm trong nhóm có từ hai hành động khác nhau trở lên**. Con số ấy cho biết thuật toán có đang làm việc hay chỉ mang tên.

Thêm một điều dễ sót: môi trường giống nhau chưa chắc lịch sử giống nhau. Hai agent cùng mở một file, nhưng một agent đã đọc log lỗi còn agent kia thì chưa. Với kiểu bài toán chỉ quan sát được một phần ở [AG1](lesson:ag-pomdp), hai tình huống đó có giá trị khác nhau.

## AG5.6 | Ba câu hỏi để chọn

- Episode dưới năm lượt và rollout rẻ? Advantage theo quỹ đạo với nhóm lớn thường là đủ.
- Trạng thái lặp lại nhiều và so được chính xác? Gom nhóm cho tín hiệu từng bước mà không cần critic.
- Episode dài, trạng thái không lặp, hoặc mỗi đề chỉ chạy được một lần? Bạn cần critic. [U19](lesson:u-critic-map) so các thiết kế critic với nhau.

Chọn xong, hãy thử trên một môi trường nhỏ mà bạn biết trước đáp án, như bốn quỹ đạo ở trên. Nếu tính trung bình mà thuật toán vẫn không cho điểm dương cho bước mở đúng file, đừng mang nó sang bài toán thật.

[[26 code]]
.title Bốn quỹ đạo, ba cách chia công
.prompt Trước khi chạy, tự điền bảng tám bước với ba cột: theo cả quỹ đạo, theo trạng thái trùng, theo $\delta$. Chú ý dòng 2.1, bước mở đúng file của lần 2. Sau đó đổi $\gamma$ thành 1 và đoán cột nào thay đổi.
.explain Ở dòng 2.1, hai cột đầu đều cho $-0{,}58$, chỉ cột cuối cho $+0{,}225$. Mã dùng đúng giá trị $V$ thật vì bài toán nhỏ và ta biết đáp án. Trong thực tế $V$ phải học từ dữ liệu, nên cột cuối sẽ không đẹp tới thế.
[[/]]

[[27 conceptlab]]
% model=gae id=clab-ag-turn-credit
.lens Kéo $\gamma\lambda$ để xem công từ phần thưởng cuối lan ngược về các lượt đầu được bao xa.
[[/]]

[[28 summary]]
.items
- Advantage tính theo cả quỹ đạo phạt oan bước tốt khi bước sau hỏng.
- GiGPO so các hành động tại cùng một trạng thái. Nó không cần critic, nhưng cần trạng thái lặp lại.
- Critic theo lượt đặt công đúng bước ngay trong một mẫu, đổi lại phải học được $V$.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Lần chạy 2 mở đúng file rồi sửa sai. Theo GRPO trong bài, hai bước của nó nhận advantage nào?
A) $+1{,}73$ cho cả hai bước
*B) $-0{,}58$ cho cả hai bước
C) $+0{,}225$ rồi $-0{,}5$
D) $-0{,}58$ rồi $-1$
>A) $+1{,}73$ thuộc về lần 1, lần duy nhất có điểm. Lần 2 mở đúng file nhưng kết quả cuối vẫn là 0.
>C) Đây là $\delta$ khi có critic, mỗi bước một số riêng. GRPO chỉ nhìn điểm cuối của cả lần chạy nên không tách được hai bước.
>D) Hai số khác nhau cho hai bước là dấu hiệu của cách so theo trạng thái. GRPO gán một số chung cho mọi bước trong quỹ đạo.
E: GRPO chỉ có một con số cho cả quỹ đạo, nên bước tốt và bước hỏng nhận như nhau; $+1{,}73$ là của lần 1, lần duy nhất được điểm. Cặp $-0{,}58$ rồi $-1$ là phần so theo trạng thái của GiGPO. Cặp $+0{,}225$ rồi $-0{,}5$ là $\delta$ khi dùng critic.
S: AG5.1

Q: GiGPO so bước "sửa đúng" của lần 1 với bước "sửa sai" của lần 2, nhưng không so với bước thứ hai của lần 3 và 4. Vì sao?
*A) Vì chỉ hai bước ấy bắt đầu từ cùng một trạng thái
B) Vì chỉ hai bước ấy nằm ở cùng một thứ tự lượt
C) Vì lần 3 và 4 được 0 điểm nên bị loại khỏi nhóm
D) Vì hai bước ấy có cùng return sau khi nhân chiết khấu
>B) Bước thứ hai của lần 3 và 4 cũng nằm ở lượt hai mà vẫn đứng ngoài. Thứ GiGPO đem so khớp là trạng thái ngay trước hành động.
>C) Lần 2 cũng được 0 điểm mà vẫn ở trong nhóm. Điểm số không quyết định ai được vào nhóm.
>D) Return của chúng khác nhau: sửa đúng được 1, sửa sai được 0. Chính vì khác nhau, phép so mới cho ra $+1$ và $-1$.
E: Lần 1 và 2 đang đứng ở chỗ "đúng file", lần 3 và 4 đứng ở chỗ "nhầm file". So hai hành động chỉ công bằng khi xuất phát từ cùng một chỗ. Thứ tự lượt không quyết định: cả bốn bước ấy đều là bước thứ hai.
S: AG5.2

Q: Cho $V(\text{đúng file})=0{,}5$, $V(\text{gốc})=0{,}225$, $\gamma=0{,}9$ và thưởng tức thời bằng 0. $\delta$ của bước mở đúng file là bao nhiêu?
A) $+0{,}450$
B) $+0{,}275$
*C) $+0{,}225$
D) $-0{,}225$
>A) Bạn mới tính giá trị của chỗ vừa tới, $0{,}9\times0{,}5$. Công của bước là phần tăng thêm, nên còn phải trừ $V(\text{gốc})$.
>B) Bạn lấy $0{,}5-0{,}225$, bỏ sót $\gamma$. Chỗ mới tới cách một bước nên giá trị của nó phải nhân với $0{,}9$.
>D) Độ lớn đúng nhưng dấu ngược: bạn lấy chỗ cũ trừ chỗ mới. Mở đúng file làm tình hình tốt lên nên $\delta$ phải dương.
E: $0+0{,}9\times0{,}5-0{,}225=0{,}225$. Ra $0{,}450$ là do quên trừ $V(\text{gốc})$, ra $0{,}275$ là do quên chiết khấu. Dấu âm xuất hiện khi lấy chỗ cũ trừ chỗ mới.
S: AG5.4

Q: Đã gom nhóm theo trạng thái mà bước mở đúng file của lần 2 vẫn nhận $-0{,}58$. Lý do là gì?
A) Nhóm ở trạng thái gốc trộn lẫn nhiều đề khác nhau
*B) Return của nó vẫn chứa cú sửa sai ở bước sau
C) Nhóm của nó chỉ có một phần tử nên không so được
D) Hệ số $\gamma$ trừ điểm các bước ở đầu quỹ đạo
>A) Cả bốn lần chạy cùng một đề và cùng xuất phát từ trạng thái gốc. Nhóm này không lẫn gì cả.
>C) Nhóm chỉ có một phần tử thì advantage phải bằng 0. Con số $-0{,}58$ cho thấy bước này có người để so.
>D) $\gamma$ chỉ làm phần thưởng ở xa nhỏ lại chứ không trừ điểm ai. Return của bước này vốn đã bằng 0, nhân với gì cũng vẫn là 0.
E: Return tính từ bước ấy tới hết quỹ đạo, nên chuyện xui ở bước sau vẫn đổ lên nó. Nhóm ở trạng thái gốc có đủ bốn bước, cùng một đề. Muốn bỏ loại nhiễu này, ta thay return bằng value của chỗ vừa tới.
S: AG5.3

Q: Trong một kho mã thật, gần như bước nào cũng có trạng thái riêng, không trùng với ai. GiGPO khi đó thế nào?
A) $A^S$ rất lớn, vì bước nào cũng đứng đầu nhóm mình
B) $A^S$ bằng $A^E$, nên công được tính thành hai lần
C) $A^S$ thành một critic cho riêng từng trạng thái
*D) $A^S$ gần như bằng 0, nên ta quay về GRPO
>A) Đứng đầu một nhóm chỉ có mình thì chẳng hơn ai. Lấy return trừ trung bình nhóm, tức trừ chính nó, ta được 0.
>B) $A^E$ so các quỹ đạo với nhau, $A^S$ so các bước cùng trạng thái. Không có ai cùng trạng thái thì $A^S$ không chép lại $A^E$ mà mất hẳn.
>C) Critic phải học từ nhiều lần chạy mới đoán được giá trị của một trạng thái. GiGPO không học thêm mạng nào, nó chỉ trừ trung bình nhóm.
E: Nhóm chỉ có một phần tử thì trung bình của nhóm chính là nó, hiệu bằng 0. Chỉ còn $A^E$, tức là advantage của GRPO. Vì vậy nên báo cáo tỉ lệ bước nằm trong nhóm có từ hai hành động khác nhau.
S: AG5.5

Q: Một episode có 20 lượt, mỗi lượt 500 token. Đặt critic ở mức lượt thay cho mức token thì critic được lợi gì?
A) Nó không phải học $V$, vì lượt nào cũng có thưởng
B) Nó cho mỗi token một giá trị riêng, chính xác hơn
C) Nó chấm được cả lượt mà không cần phần thưởng cuối
*D) Nó chỉ phải lan tín hiệu qua 20 bước, thay vì $10\,000$
>A) Phần thưởng vẫn chỉ đến ở cuối. Chính vì các lượt giữa không có thưởng mà ta mới cần học $V$.
>B) Critic theo lượt cho mỗi lượt một giá trị, tức là thưa hơn. Muốn mỗi token một giá trị thì phải đặt critic ở mức token.
>C) Critic học $V$ từ chính phần thưởng cuối. Bỏ phần thưởng ấy đi thì nó không còn gì để học theo.
E: Phần thưởng cuối phải lan ngược về đầu episode. Đi qua 20 lượt dễ học hơn nhiều so với đi qua $20\times500=10\,000$ token. Phần thưởng thì vẫn chỉ có ở cuối, còn việc chia tới từng token là của tầng dưới.
S: AG5.4

[[/]]
