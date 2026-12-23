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
.pre A4 về credit assignment, R10 về actor–critic.
.next AG6 về nén ngữ cảnh, U19 về bản đồ critic.
[[/]]

## AG5.1 | Mở đúng file nhưng sửa sai: bị phạt cả hai bước?

Ta cho agent chạy bốn lần cùng một đề. Lần 1 mở đúng file rồi sửa đúng. Lần 2 mở đúng file rồi sửa sai. Lần 3 và 4 mở nhầm file. Chỉ lần 1 được điểm.

GRPO chuẩn hóa điểm theo cả quỹ đạo: lần 1 được $+1{,}73$, ba lần còn lại nhận $-0{,}58$. Vậy là mọi token trong lần 2 đều bị đẩy xuống, kể cả bước mở đúng file. Nếu lấy trung bình qua rất nhiều lần chạy thì tín hiệu vẫn đúng hướng. Nhưng ta chỉ có bốn mẫu, và một bước tốt vừa bị phạt oan. [A4](lesson:g6-credit) đã đo mức nhiễu này tăng theo số lượt ra sao. Lần này ta xem các thuật toán cụ thể xử lý nó thế nào.

[[4 anim]]
% scene=steptree id=anim-ag-turn-credit-1
.lens Nhìn quỹ đạo 2: bước đầu tốt, bước sau hỏng. Mỗi cách chia công đối xử với nó một kiểu.
[[/]]

## AG5.2 | Ý tưởng một: so những người đứng cùng một chỗ

Để ý kỹ, bốn lần chạy đều bắt đầu từ cùng một trạng thái. Hai lần trong đó còn cùng đi qua trạng thái "đang mở đúng file". Tức là ta có sẵn những phép so sánh công bằng ngay tại chỗ, không phải chạy thêm lần nào.

[GiGPO](https://arxiv.org/abs/2505.10978) khai thác đúng điều này. Nó gom các bước có trạng thái môi trường giống hệt nhau thành một nhóm. Với mỗi bước, nó tính return có chiết khấu $R_t$ từ bước ấy trở đi, chuẩn hóa trong nhóm để được $A^S$, rồi cộng với advantage $A^E$ của cả quỹ đạo:

[[8 formula]]
% công thức (giữ nguyên): A(a_t^{(i)})=A^{E}(\tau_i)+\omega\,A^{S}(a_t^{(i)}),\qquad R_t^{(i)}=\sum_{k\ge t}\gamma^{k-t}r_k^{(i)}
.cap $i$ là số thứ tự quỹ đạo, $t$ là số thứ tự bước. Trọng số $\omega$ quyết định ta tin phần so sánh tại chỗ tới mức nào.
[[/]]

Thử tại trạng thái "đúng file". Nhóm này có hai bước: sửa đúng được 1, sửa sai được 0. Chuẩn hóa xong là $+1$ và $-1$, nên tín hiệu giờ chỉ thẳng vào bước quyết định. Còn tại "nhầm file", hai bước giống nhau và cùng return 0 nên đều nhận 0. Kết quả ấy hợp lý, vì ở đó không có gì để so.

Hệ số chiết khấu $\gamma$ còn cho thêm một tác dụng nhỏ. Hai quỹ đạo cùng thành công thì quỹ đạo tới đích sớm hơn có return cao hơn ở các bước đầu, nên đường ngắn được ưu tiên một chút.

## AG5.3 | Bước mở file của lần 2 vẫn bị oan

GiGPO đã minh oan cho lần 2 chưa? Ta xem lại bước đầu của nó. Tại trạng thái gốc, với $\gamma=0{,}9$, bốn return là $0{,}9$; 0; 0; 0. Bước mở file của lần 2 có return 0, dưới trung bình, nên vẫn nhận $-0{,}58$. Lý do là GiGPO dùng return của chính mẫu đó, mà mẫu đó lại xui ở bước sau.

Nếu lấy trung bình theo hành động thì mở đúng file được $+0{,}58$ còn mở nhầm được $-0{,}58$, vậy hướng chung vẫn đúng. Chỉ từng mẫu riêng lẻ là còn nhiễu. Nói gọn lại, gom nhóm bỏ được nhiễu do **điểm xuất phát khác nhau**, còn nhiễu do **chuyện xảy ra sau đó** thì vẫn nguyên.

## AG5.4 | Ý tưởng hai: hỏi xem chỗ vừa tới đáng giá bao nhiêu

Muốn bỏ phần nhiễu phía sau, đừng hỏi "lần này kết thúc ra sao" mà hãy hỏi "từ chỗ này, nói chung thì được bao nhiêu". Đại lượng đó là value, ký hiệu $V$. Trong ví dụ, từ chỗ đúng file ta sửa được một nửa số lần, nên $V(\text{đúng file})=0{,}5$. Từ gốc, một nửa số lần mở đúng file và còn chiết khấu một bước, nên $V(\text{gốc})=0{,}5\times0{,}9\times0{,}5=0{,}225$. Công của một bước là phần nó làm tình hình tốt lên so với trước:

[[16 formula]]
% công thức (giữ nguyên): \delta_t=r_t+\gamma V(s_{t+1})-V(s_t)
.cap Thưởng vừa nhận, cộng giá trị của chỗ mới tới (đã chiết khấu), trừ giá trị của chỗ vừa rời đi.
[[/]]

Bước mở đúng file có $\delta=0{,}9\times0{,}5-0{,}225=+0{,}225$, **ở cả lần 1 lẫn lần 2**. Bước sửa sai có $\delta=0-0{,}5=-0{,}5$. Công và tội giờ nằm đúng chỗ. Cái giá phải trả là ta phải học $V$, và $V$ sai thì advantage cũng sai theo.

[ArCHer](https://arxiv.org/abs/2402.19446) đi theo hướng này với hai tầng. Tầng trên học một critic coi mỗi lượt là một hành động, và dùng được cả dữ liệu cũ. Tầng dưới lấy giá trị đó để huấn luyện policy sinh từng token trong lượt. Nhờ tách hai tầng, critic chỉ phải lan tín hiệu qua vài chục lượt, thay vì hàng nghìn token. Nếu muốn xem khung lý thuyết phía sau, bạn đọc [R23](lesson:rl-options).

## AG5.5 | Giống nhau tới mức nào thì được gom?

Trong game chữ hay một trang mua hàng thu nhỏ, trạng thái lặp lại thường xuyên và chỉ cần so khóa băm là đủ. Kho mã nguồn thật thì khác. Sau vài bước, hai agent gần như không bao giờ còn có ổ đĩa và lịch sử giống hệt nhau. Khi đó mỗi nhóm chỉ có một phần tử, $A^S$ bằng 0 gần như khắp nơi, và ta quay về đúng GRPO.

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
Q: Trong bốn quỹ đạo của bài, quỹ đạo mở đúng file nhưng sửa sai nhận advantage GRPO nào?
A) $+0{,}58$ rồi $-0{,}58$
*B) $-0{,}58$ cho cả hai bước
C) $+1{,}73$ cho cả hai bước
D) 0 cho cả hai bước
E: GRPO chỉ có một con số cho cả quỹ đạo, nên bước tốt và bước hỏng nhận như nhau.

Q: GiGPO gom nhóm theo điều gì?
*A) Các bước có cùng trạng thái môi trường
B) Các token có cùng entropy
C) Các câu có cùng độ dài
D) Các quỹ đạo có cùng phần thưởng
E: So hai hành động chỉ công bằng khi chúng xuất phát từ cùng một chỗ.

Q: Cho $V(\text{đúng file})=0{,}5$, $V(\text{gốc})=0{,}225$, $\gamma=0{,}9$ và thưởng tức thời bằng 0. $\delta$ của bước mở đúng file là bao nhiêu?
A) $+0{,}45$
B) $-0{,}58$
*C) $+0{,}225$
D) $-0{,}5$
E: $0+0{,}9\times0{,}5-0{,}225=0{,}225$. Kết quả $0{,}45$ là do quên trừ $V(\text{gốc})$.

Q: Gom nhóm theo trạng thái rồi thì nhiễu nào vẫn còn?
A) Nhiễu do đề khác nhau
*B) Nhiễu do các bước phía sau
C) Nhiễu do điểm xuất phát khác nhau
D) Không còn nhiễu nào
E: Return của mẫu vẫn chứa mọi may rủi xảy ra sau bước đang xét. Muốn bỏ nó phải dùng value.

Q: Trong kho mã thật, hai agent hiếm khi có cùng trạng thái. Khi đó phần advantage theo bước của GiGPO ra sao?
A) Lớn hơn hẳn
B) Luôn âm
C) Bằng phần thưởng cuối
*D) Bằng 0 ở hầu hết các bước
E: Nhóm chỉ có một phần tử thì không có gì để so, nên thuật toán gần như trở về GRPO.

Q: Vì sao ArCHer đặt critic ở mức lượt?
A) Để không cần phần thưởng
B) Để mọi lượt dài bằng nhau
C) Vì token không có xác suất
*D) Vì tín hiệu chỉ phải lan qua vài chục bước thay vì hàng nghìn
E: Chuỗi lan truyền ngắn hơn thì critic dễ học hơn. Tầng dưới vẫn lo phần token.

[[/]]
