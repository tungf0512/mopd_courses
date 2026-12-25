@lesson mr6 | MR6 | MR6 · Endpoint vs Delta Distillation
@sig meaning.h3.p.mathdeep.anim.conceptlab.h3.ul.code.warn.reflist.h3.p.p.p.p.p.p.h3.p.p.h3.p.p.h3.p.h3.p.quiz.summary
@title
Học theo teacher, hay học phần teacher vừa thay đổi?
@short
Học đích cuối hay học độ dịch
@lede
Teacher nào cũng mang theo thói quen từ trước khi được huấn luyện thêm. Khi student bắt chước teacher, nó chép luôn cả những thói quen ấy. Có cách nào chỉ lấy phần teacher vừa học được không?
@studio
- Giải thích cho một người bạn vì sao "bắt chước teacher" và "học phần teacher đã thay đổi" cho hai đích khác nhau. Nói thêm vì sao cộng độ dịch của logit không giống cộng độ dịch của trọng số mạng.
- Tự tính lại hai con số $2/3$ và $0{,}8$ khi nhân đôi cùng một teacher rồi lấy trung bình hoặc lấy tổng. Sau đó thử hai độ dịch ngược nhau, và một độ dịch bằng 0.
- Thiết kế một phép so hai cách học trên cùng ngân sách: kiểm tra teacher và base có đúng cặp không, tọa độ có khớp không, nhân bản teacher thì sao, câu nào giao cho ai, và đo kết quả gì.
@body

[[0 meaning]]
.why Mỗi teacher thừa hưởng những sở thích riêng từ mô hình gốc của mình. Học theo đích cuối (endpoint) thì student nhận cả những sở thích đó, dù chẳng ai cần. $\Delta$-MOPD hỏi: sao không chỉ chuyển phần chênh giữa teacher và mô hình gốc?
.learn
- Phân biệt ba thứ: logit của teacher, độ dịch do RL tạo ra, và việc gắn độ dịch ấy vào điểm xuất phát của student.
- Hiểu vì sao gộp nhiều teacher trên cùng một đoạn văn khác với giao mỗi câu cho một teacher.
- So công bằng hai cách học khi teacher và cách giao việc được giữ nguyên.
.pre MR2 về KL tại từng token, MR4 về độ dịch của teacher như một dấu hiệu tin cậy, chương 6 về nhiều teacher cùng gốc.
.next MR7 khi hai bên không chung tokenizer nên hết trừ được logit, MR8 về giữ kỹ năng cũ, MR9 và MR10 về cách đánh giá và dựng một nghiên cứu.
[[/]]

## MR6.1 | Teacher mang theo cả hành lý cũ

Trong cách làm quen thuộc của MOPD, student được kéo về phân phối cuối cùng của teacher. Cứ nghĩ tới một đầu bếp giỏi vừa học thêm món mới. Nếu bạn chép toàn bộ thực đơn của anh ấy, bạn được món mới, kèm theo thói quen nêm mặn anh có từ hồi còn học việc. Teacher cũng vậy: nó được RL từ một mô hình gốc (base), nên đích cuối chứa cả những sở thích có từ trước RL.

$\Delta$-MOPD thử một lối khác. Lấy logit của teacher trừ logit của mô hình gốc, được *phần đã thay đổi*, rồi cộng phần ấy vào logit của student lúc khởi đầu, đã được đóng băng. Student giữ nền của mình và chỉ nhận thêm hướng dịch chuyển. TrustMOPD ở MR4 cũng đo một độ dịch như vậy, nhưng nó đi vào trọng số của từng teacher. Còn ở đây nó nằm ngay trong đích.

[[3 mathdeep]]
% công thức (giữ nguyên): z_{\Delta,k}(v\mid h)=z_{S_0}(v\mid h)+\left[z_{T_k}(v\mid h)-z_{B_k}(v\mid h)\right],\quad q_{\Delta,k}=\operatorname{softmax}(z_{\Delta,k})
.name Đích dựng từ độ dịch logit
.read
- z_{S_0} :: Logit của student lúc khởi đầu, giữ cố định suốt quá trình học.
- z_{T_k}-z_{B_k} :: Teacher thứ $k$ đã dịch bao xa so với đúng mô hình gốc của nó.
- q_{\Delta,k} :: Phân phối đích, sau khi đưa tổng qua softmax.
.whole Bắt đầu từ student, cộng thêm phần teacher đã đổi, rồi chuẩn hóa. Phần teacher vốn có từ trước không được đưa vào.
.intuition Nếu một sở thích cũ của teacher đang kéo ngược điều student đã biết, bỏ sở thích ấy đi có thể giảm bớt chuyển giao gây hại.
.origin Công thức viết ở dạng gọn để thấy ý tưởng. Khi cài đặt, hãy đọc bài báo để khớp đúng nhiệt độ, cách chuẩn hóa và các điều kiện đi kèm.
[[/]]

[[4 anim]]
% scene=pool id=anim-mr6-1
.lens Hoạt cảnh gộp hai teacher bất đồng theo hai kiểu trung bình. Để ý trung bình nhân: ta sẽ gặp lại nó khi cộng nhiều độ dịch logit ở MR6.5.
[[/]]

[[5 conceptlab]]
% model=teacher_mix id=mr6-lab-1
.lens Giữ hai teacher, kéo trọng số trộn. Trung bình cộng và trung bình nhân lệch nhau nhiều nhất khi nào? Chúng là đáp án của hai bài toán khác nhau.
[[/]]

## MR6.2 | Hỏi mọi teacher, hay mỗi câu hỏi một người?

Trước khi so hai loại đích, ta cần biết teacher được dùng ra sao. Có ba cách tổ chức hay bị gộp chung thành "nhiều teacher":

- **Gộp trên cùng một miền:** mọi teacher cùng chấm một đoạn văn, rồi các tín hiệu được gộp lại ngay tại đó.
- **Giao theo miền:** mỗi prompt, hoặc mỗi giai đoạn, chỉ có một teacher phụ trách. Lúc này thứ tự các giai đoạn và lịch huấn luyện cũng ảnh hưởng tới kết quả.
- **Xen kẽ hay lần lượt:** các miền được trộn vào nhau từng batch, hoặc học xong miền này mới sang miền kia. Bài báo cho thấy lợi ích của độ dịch phụ thuộc đáng kể vào lựa chọn này.

Tạm gác cách tổ chức sang một bên. Đoạn mã dưới đây tính hai loại đích trên một bộ từ vựng ba token.

[[8 code]]
.title Hai đích từ cùng một teacher
.prompt Mô hình gốc thích token đầu. RL chỉ nâng token thứ hai. Student ban đầu không thiên về token nào. Hãy đoán: mỗi loại đích sẽ dồn xác suất vào token nào?
.explain Đích cuối cho $(0{,}665;0{,}245;0{,}090)$, vẫn nghiêng về token đầu vì đó là thói quen của mô hình gốc. Đích theo độ dịch cho $(0{,}212;0{,}576;0{,}212)$, nghiêng về đúng token RL đã nâng. Student học theo đích nào làm bài tốt hơn thì đoạn mã này chưa trả lời được.
[[/]]

:::warn Chưa phải lúc nào cũng thắng
Có những thói quen thừa hưởng hoàn toàn vô hại. Khi các miền được học xen kẽ, $\Delta$-MOPD và học theo đích cuối có thể cho kết quả ngang nhau. Lúc so hai loại đích, hãy giữ nguyên teacher, reward, hàm loss và ngân sách huấn luyện.
:::

[[10 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## MR6.3 | Tính tay để thấy trong độ dịch có gì

Ta làm lại ví dụ của đoạn mã bằng bút. Logit của mô hình gốc là $(2,0,0)$, của teacher là $(2,1,0)$, của student ban đầu là $(0,0,0)$. Học theo đích cuối thì student nhắm tới $\operatorname{softmax}(2,1,0)\approx(0{,}665;0{,}245;0{,}090)$. Còn độ dịch là $(2,1,0)-(2,0,0)=(0,1,0)$. Cộng vào student được $(0,1,0)$, qua softmax thành $(0{,}212;0{,}576;0{,}212)$. RL chỉ đụng tới token thứ hai, và đích này cũng chỉ nâng token thứ hai. Việc thích token đầu là của mô hình gốc nên đã bị trừ đi. Các số này tính từ softmax trên ví dụ tự đặt, chưa phải số đo trên mô hình thật.

Có một cách viết khác giúp thấy rõ hơn. Logit của một mô hình chỉ hơn log-xác suất của nó một hằng số, chung cho mọi token. Vậy $z_T(v)-z_B(v)$ bằng $\log p_T(v)-\log p_B(v)$ cộng một hằng số, tức là log của tỉ số $p_T(v)/p_B(v)$. Softmax lấy mũ nên biến tổng các log thành tích. Nếu các mô hình dùng chung bộ token và cùng nhiệt độ, ta được

$$q_\Delta(v)\;\propto\;p_{S_0}(v)\cdot\frac{p_T(v)}{p_B(v)}$$

Trừ logit tương ứng với **chia xác suất**, rồi chuẩn hóa lại; các hằng số kia bị hấp thụ hết vào bước chuẩn hóa. Vậy ta không hề lấy hai phân phối trừ nhau, việc có thể ra số âm. Ta hỏi teacher thích token này gấp mấy lần mô hình gốc, rồi nhân tỉ số đó vào student.

:::slow Student đang ghét token mà teacher vừa học thích
Mô hình gốc cho hai token $(0{,}5;0{,}5)$. Sau RL, teacher cho $(0{,}8;0{,}2)$, tức nhân token đầu với $1{,}6$ và token sau với $0{,}4$. Student ban đầu là $(0{,}1;0{,}9)$. Nhân vào được $0{,}16$ và $0{,}36$, chia cho tổng $0{,}52$ còn khoảng $(0{,}31;0{,}69)$. Token đầu tăng gấp ba, nhưng student vẫn nghiêng về token sau. Học theo đích cuối thì nó bị kéo thẳng tới $0{,}8$.
:::

Cũng từ đây thấy một chỗ nguy hiểm: khi $p_B(v)$ cực nhỏ, tỉ số có thể vọt lên rất lớn. Nhiệt độ, mức cắt và cách hiệu chuẩn vì thế ảnh hưởng thật tới kết quả.

:::far Teacher để lại một reward ngầm
Viết $f=\log(p_T/p_B)$ thì đích thành $p_{S_0}\,e^{f}$ rồi chuẩn hóa, đúng phép nghiêng theo hàm mũ ở [IT6](lesson:it-variational). Còn [DP1](lesson:dpo-objective) đọc log-tỉ số giữa policy và mô hình tham chiếu như một reward ngầm, cho cả câu trả lời. Vậy có thể hiểu học theo độ dịch là đọc reward ngầm của teacher ở từng token, rồi đem nghiêng student. Guidance ở [DF7](lesson:df-guidance) cũng lấy một hiệu như thế, và còn nhân nó lên quá 1. Nhân độ dịch lên như vậy thì được gì, mất gì?
:::

Tới đây rất dễ nghĩ rằng độ dịch chính là "tri thức mà RL thêm vào". Thật ra nó chứa **mọi thứ** đã đổi giữa hai mô hình: kiến thức, văn phong, độ dài, cả mánh lách reward và nhiễu tối ưu. Giả sử mô hình gốc đã biết làm toán, còn RL chỉ dạy nó nói ngắn lại. Khi ấy độ dịch chuyển sang student là sự ngắn gọn, chẳng có kỹ năng toán nào. Muốn gọi đó là chuyển giao năng lực, bạn phải thấy điểm làm bài thay đổi, còn chỉ thấy logit thay đổi thì chưa đủ.

Cách tổ chức ở MR6.2 giờ mới lộ rõ vai trò. Khi mọi teacher cùng chấm một đoạn, ta cộng nhiều độ dịch vào một đích, nên phải quyết định co giãn ra sao theo số teacher và độ mạnh của từng độ dịch. Khi mỗi câu chỉ giao một teacher, student học các đích khác nhau ở những vùng dữ liệu khác nhau. Học lần lượt thì giai đoạn sau có thể kéo ngược giai đoạn trước, còn học xen kẽ thì các tín hiệu luân phiên nhau. Bởi vậy một kết quả "giảm ảnh hưởng của thứ tự" khi học lần lượt chưa cho ta biết điều gì về học xen kẽ.

Có ba sai sót nên chặn từ trước khi tốn tiền chạy rollout. Thứ nhất, trừ nhầm mô hình gốc: teacher A được RL từ base A, mà ta lấy checkpoint B để trừ, thì độ dịch lẫn cả khác biệt lúc pretraining. Thứ hai, để điểm tựa của student trôi theo quá trình học: đích cũng trôi theo, và bạn đang chạy một thuật toán khác. Thứ ba, các mô hình khác tokenizer: khi đó không thể trừ theo chỉ số. Cả ba đều kiểm tra được bằng metadata và vài unit test.

Một phép kiểm tra tối thiểu cần bốn nhánh: đích cuối, độ dịch với đúng mô hình gốc, độ dịch với mô hình gốc bị tráo, và chỉ giữ điểm tựa của student. Giữ nguyên cách giao câu, đoạn văn, số lần hỏi teacher và ngân sách optimizer. Đo điểm làm bài, KL tới teacher, KL tới điểm tựa, và mức giữ kỹ năng theo từng miền; đổi thứ tự giai đoạn rồi báo khoảng chênh lớn nhất. Nếu độ dịch chỉ làm KL tới điểm tựa nhỏ đi mà điểm làm bài đứng yên, bạn mới cho thấy hình dạng của đích thay đổi. Khi nó giữ được kết quả qua nhiều thứ tự mà không làm miền yếu nhất tụt xuống, lập luận về giảm chuyển giao gây hại mới có chỗ đứng.

## MR6.4 | Độ dịch lớn có nghĩa là học được nhiều?

Đã coi độ dịch là bài học, ta dễ đọc luôn độ lớn của nó thành lượng kiến thức. Thử với hai token, và một teacher có logit cao hơn mô hình gốc đúng $7$ ở cả hai. Độ dịch là $(7;7)$, nhìn rất to. Nhưng cộng cùng một hằng số vào mọi logit thì softmax không đổi, nên đích trùng khít với student ban đầu. Ngược lại, độ dịch $(+1;-1)$ trông nhỏ mà làm tỉ lệ cược của token đầu tăng gấp $\exp(2)$ lần. Cái đáng nhìn là chênh lệch *giữa các token*, còn mức cao chung thì vô nghĩa.

Kể cả khi tỉ lệ cược tăng mạnh, ta mới chỉ biết đích được dựng ra sao. Token ấy vẫn có thể là token sai, hoặc teacher đã nhìn một ngữ cảnh khác student. Để kiểm tra được, hãy ghi lại mô hình gốc của từng teacher, bản student khởi đầu đã đóng băng, nhiệt độ, và cách căn khớp các token. [OD3](lesson:od-query-design) giúp bạn kiểm tra xem những gì teacher trả về có đủ để dựng đích mình muốn hay không.

## MR6.5 | Khi mọi teacher cùng xuất phát từ một chỗ

MR6.3 để ngỏ một chuyện: khi mọi teacher cùng chấm một đoạn, các độ dịch cộng lại thành cái gì? Giả sử các teacher chung một điểm tham chiếu $z_0$. Trên một đoạn văn cố định, teacher thứ $k$ có $q_k=\operatorname{softmax}(z_0+d_k)$, với $d_k$ là độ dịch của nó. Lấy trung bình nhân có trọng số $w_k$, tổng bằng $1$, trên cùng tập token, ta được một kết quả gọn:

$$\operatorname{normalize}\Big(\prod_k q_k^{\,w_k}\Big)=\operatorname{softmax}\Big(z_0+\sum_k w_k d_k\Big)$$

Muốn thấy vì sao, hãy lấy log của tích: ta được tổng có trọng số các log-xác suất. Phần $z_0$ cộng lại vẫn là $z_0$ do các trọng số cộng bằng 1, còn hằng số chuẩn hóa của từng teacher giống nhau ở mọi token nên tự triệt tiêu. Vậy gộp độ dịch và lấy trung bình nhân là một, **trong đúng tình huống này**. Trung bình nhân cũng là đích mà tổng các reverse KL kéo student về, như MR4.8 đã viết ra. Đừng suy ra rằng mọi cách học theo độ dịch đều tương đương với lấy trung bình các đích cuối trong cả vòng huấn luyện.

Nếu các teacher có tham chiếu khác nhau, hoặc trọng số cũng được học, bạn phải viết lại cả đích lẫn đường đi của gradient. Và như MR6.4 đã thấy, $d_k$ to hay nhỏ không cho biết nó hữu ích hay đúng đắn. Muốn biết teacher có bù được cho nhau không, dùng kết quả từng bài như ở [MI2](lesson:mi-teacher-complementarity). Muốn biết student có ghép được các kỹ năng lại không, xem [MI3](lesson:mi-conditioning-composition).

## MR6.6 | Nhân đôi một teacher có làm student giỏi hơn không?

Nghe thì vô lý, nhưng đây là phép thử rất tốt cho mã của bạn. Student ban đầu cho hai token xác suất $(0{,}5;0{,}5)$. Một teacher có độ dịch $(\log2,0)$. Cộng vào, tỉ lệ cược thành $2:1$, token 1 được xác suất $2/3$. Giờ sao chép y nguyên teacher ấy thành hai bản. Nếu lấy **tổng** hai độ dịch, tỉ lệ cược thành $4:1$ và xác suất nhảy lên $0{,}8$. Nếu lấy **trung bình**, nó vẫn là $2/3$. Không có thông tin nào mới, vậy mà phép cộng làm student tự tin hơn. Cho nên trước khi khoe rằng gộp nhiều teacher giúp ích, hãy ghi rõ bạn lấy tổng hay trung bình, có bao nhiêu teacher, nhiệt độ là bao nhiêu.

Cộng độ dịch của logit cũng khác hẳn cộng độ dịch của *trọng số mạng* (kiểu model merging). Mạng nơ-ron không tuyến tính theo trọng số, nên tổng hai độ dịch trọng số không cho ra tổng hai độ dịch logit. Với trọng số, bạn còn cần cùng điểm khởi đầu, cùng kiến trúc, tham số tương ứng nhau, cách co giãn và cùng tokenizer. Hai ma trận cùng kích thước chưa chắc có các tọa độ mang cùng ý nghĩa, nhất là khi hai mô hình không chung dòng dõi.

## MR6.7 | Hai cách học, hai câu hỏi

Đặt cạnh nhau thì thấy rõ. Học theo đích cuối hỏi: *teacher bây giờ hành xử thế nào?* Học theo độ dịch hỏi: *teacher đã đổi thế nào so với trước?* Một thay đổi tốt cho teacher chưa chắc hợp với sức chứa hay hiện trạng của student. Và nếu mô hình tham chiếu khác điểm khởi đầu của student, bạn phải giải thích hai bên nối với nhau ra sao; trừ đi một mô hình bất kỳ không tự động gạt bỏ được thói quen xấu.

Bài báo $\Delta$-MOPD (bản v2) cũng tách gộp trên cùng miền khỏi giao theo miền và học lần lượt. Khi làm thí nghiệm bỏ bớt từng phần, hãy giữ nguyên cách co giãn, cách lấy tổng hay trung bình, router, dữ liệu, số lần hỏi teacher và bộ đo, chỉ đổi loại đích.

Trước khi chạy lớn, có ba phép thử làm được trên giấy: nhân đôi một teacher, cho độ dịch bằng 0, và cho hai độ dịch ngược nhau. Trường hợp cuối, hai độ dịch triệt tiêu và student đứng yên. Đừng vội kết luận hai teacher vô dụng. Có thể mỗi người đều biết điều hay, chỉ là phép cộng này không ghép được chúng.

[[28 quiz]]
.qs
Q: Học theo độ dịch (delta) nhắm vào phần thông tin nào của teacher?
A) Độ dài trung bình các câu trả lời
*B) Phần chênh giữa teacher và mô hình gốc, cộng vào điểm khởi đầu của student
C) Trạng thái Adam lúc teacher được huấn luyện
D) Nhãn do con người gán cho teacher
E: Lấy logit teacher trừ logit mô hình gốc, rồi gắn vào student ban đầu. Những sở thích teacher có từ trước RL vì thế bị trừ đi.

Q: Muốn so công bằng đích cuối với độ dịch, cần giữ nguyên điều gì?
A) Chỉ cần tên mô hình giống nhau
*B) Teacher, cách giao câu, và cách huấn luyện, đánh giá
C) Không cần, vì hai đích đã khác nhau sẵn
D) Chỉ cần thang màu trên biểu đồ
E: Nếu vừa đổi loại đích vừa đổi cách giao câu, bạn không biết cải thiện đến từ đâu.

Q: Student ban đầu cho hai token $(0{,}5;0{,}5)$. Một độ dịch $(\log2,0)$ được nhân đôi rồi lấy tổng. Token 1 có xác suất bao nhiêu?
A) $2/3$
B) $0{,}5$
*C) $0{,}8$
D) $1$
E: Tỉ lệ cược thành $2^2=4$, nên xác suất là $4/5$. Con số cao lên dù không có thông tin mới. Lấy trung bình thì vẫn là $2/3$.

Q: Cộng các độ dịch logit có giống cộng các độ dịch trọng số của mạng không?
A) Có, nhờ quy tắc chuỗi
B) Có, miễn là các ma trận cùng kích thước
C) Có, với mọi đầu vào
*D) Nói chung là không, vì mạng phi tuyến và các tọa độ phải tương ứng
E: Cộng trọng số cần thêm các điều kiện như chung dòng dõi và tham số khớp vị trí. Ví dụ hai token chỉ nói về không gian logit.

[[/]]

[[29 summary]]
.items
- Chọn teacher nào và dựng đích ra sao là hai quyết định độc lập. Mỗi thí nghiệm chỉ nên đổi một.
- Độ dịch chứa mọi thay đổi giữa teacher và mô hình gốc, cả hay lẫn dở, nên phải kiểm tra bằng điểm làm bài.
- Kết quả khi gộp teacher trên cùng miền chưa cho biết gì về học xen kẽ hay học lần lượt.
[[/]]
