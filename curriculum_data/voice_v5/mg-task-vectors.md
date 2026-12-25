@lesson mg-task-vectors | MG1 | Task Vector: Cộng Trừ Kỹ Năng Ngay Trên Trọng Số
@sig meaning.h3.p.p.p.formula.p.anim.h3.p.p.p.p.ul.p.h3.p.p.p.h3.p.p.p.formula.p.h3.p.p.p.p.h3.p.formula.p.p.p.p.p.h3.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Task vector: cộng trừ kỹ năng ngay trên trọng số
@short
Task vector: cộng trừ kỹ năng
@lede
Lấy trọng số sau khi học trừ trọng số trước khi học, bạn được một vector. Cộng hai vector như vậy vào mô hình gốc và nó làm được cả hai việc, dù chưa ai huấn luyện nó làm cả hai.
@studio
- Giải thích cho một bạn chưa học bài này: vì sao trừ hai file trọng số lại cho ra một thứ có ích, và vì sao phải trừ đúng mô hình gốc.
- Từ gốc $(1;\,1)$, tự tính lại $\tau_A$, $\tau_C$ và mô hình cộng. Tìm hai hệ số để cả việc A lẫn việc C đều đúng, rồi nói vì sao một hệ số bằng $0$.
- Bạn có hai mô hình 7 tỉ tham số cùng kiến trúc, tải từ hai nhóm khác nhau. Viết ra ba điều phải kiểm tra trước khi nghĩ tới việc trung bình trọng số.
@body

[[0 meaning]]
.why Fine-tune xong, bạn có thêm một file trọng số nữa. Bài này cho thấy phần chênh giữa file ấy và file gốc là một thứ cộng, trừ, chỉnh liều được, và chỉ ra lúc nào phép cộng ấy hỏng.
.learn
- Tính task vector, cộng và trừ nó trên một mô hình hai tham số.
- Dựa vào cosine giữa hai task vector để đoán phép cộng gây hại nhiều hay ít.
- Giải thích vì sao chỉ trung bình được các mô hình cùng điểm xuất phát.
.pre Bài 6 về MOPD, LA2 về phép chiếu, B4 về LoRA.
.next MG2 xử lý các task vector trái dấu nhau, SA4 dùng phép trừ để làm mô hình quên, IN4 đọc phần chênh giữa hai mô hình.
[[/]]

## MG1.1 | Hai mô hình và một phép trừ

Trên đĩa của bạn có ba file trọng số. File thứ nhất là mô hình gốc. File thứ hai là bản gốc đem fine-tune cho giỏi toán, file thứ ba là bản gốc đem fine-tune cho giỏi code. Dữ liệu huấn luyện đã bị xóa, GPU đã trả lại. Sếp hỏi: có mô hình nào giỏi cả hai không?

Ở [bài 6](lesson:mopd), ta cho một student học từ cả hai bản kia. Cách ấy cần prompt, GPU và chạy teacher. Bài này thử một cách nghe hơi liều: cộng trừ ngay trên các file trọng số.

Gọi $\theta_0$ là toàn bộ trọng số của mô hình gốc, xếp thành một vector rất dài, và $\theta_A$ là trọng số sau khi fine-tune cho việc A. **Task vector** của việc A là hiệu của hai bộ số ấy:

[[5 formula]]
% công thức (giữ nguyên): \tau_A=\theta_A-\theta_0
.cap Trọng số sau khi học trừ trọng số trước khi học, từng ô một.
[[/]]

Nó ghi lại fine-tune đã dời từng trọng số đi bao nhiêu, về phía nào. Bài báo [Editing Models with Task Arithmetic](https://arxiv.org/abs/2212.04089) đặt câu hỏi: nếu coi $\tau$ như một món đồ lắp ghép, cộng vào thì sao, trừ đi thì sao? Ta thử trước trên một mô hình tính được bằng tay.

[[7 anim]]
% scene=mg1valley id=anim-mg-task-vectors-1
.lens Dừng ở giữa đường rồi nhìn hai cột bên phải. Đổi mạng ở đầu kia và xem cột nào còn chạm vạch đáp án.
[[/]]

## MG1.2 | Tính tay trên mô hình hai tham số

Mô hình của ta nhận hai số và trả về một số: $\hat y=w_1x_1+w_2x_2$. Bản gốc có $w=(1;\,1)$.

Việc A chỉ có một mẫu: đầu vào $a=(1;\,0)$, đáp án $3$. Bản gốc trả lời $1$, còn thiếu $2$. Khi fine-tune trên một mẫu, gradient lúc nào cũng cùng phương với đầu vào, nên trọng số chỉ trượt theo hướng $a$. Nó dừng ở điểm **gần gốc nhất** trong số các điểm làm đúng việc A. Đây chính là phép chiếu ở [LA2](lesson:la-projection). Kết quả là $w=(3;\,1)$, và $\tau_A=(2;\,0)$.

Việc B có đầu vào $b=(1;\,7)$, đáp án $23$. Bản gốc trả lời $8$, thiếu $15$. Chia $15$ cho bình phương độ dài của $b$ là $50$, được $0{,}3$, nên $\tau_B=0{,}3\times(1;\,7)=(0{,}3;\,2{,}1)$.

:::slow Vì sao chia cho bình phương độ dài?
Dời trọng số một đoạn $c$ lần đầu vào $b$, tức cộng thêm $(c;\,7c)$. Câu trả lời cho $b$ khi ấy tăng $1\cdot c+7\cdot7c=50c$. Ta đang thiếu $15$, nên cần $50c=15$, tức $c=0{,}3$. Với việc A, đầu vào $(1;\,0)$ có bình phương độ dài bằng $1$, nên thiếu $2$ thì dời đúng $2$.
:::

Cộng cả hai vào gốc: $(1;\,1)+(2;\,0)+(0{,}3;\,2{,}1)=(3{,}3;\,3{,}1)$. Đem mô hình chưa từng được huấn luyện này đi thi:

- Việc A: trả lời $3{,}3$ trong khi đáp án là $3$. Sai số từ $2$ còn $0{,}3$.
- Việc B: trả lời $3{,}3+7\times3{,}1=25$ trong khi đáp án là $23$. Sai số từ $15$ còn $2$.

Cả hai việc đều khá lên nhiều. Phần sai còn lại đến từ chỗ này: khi cộng $\tau_B$, đầu ra của việc A đổi thêm $\tau_B\cdot a=0{,}3$. Nếu hai hướng vuông góc hẳn, tích ấy bằng $0$ và phép cộng không gây hại gì. Ở đây cosine giữa hai task vector là $0{,}141$, gần vuông góc, nên cái hại nhỏ.

## MG1.3 | Hai việc gần giống nhau thì cộng lại bị thừa

Đổi việc thứ hai thành C: đầu vào $c=(1;\,1)$, đáp án $6$. Bản gốc trả lời $2$, và bạn tự kiểm được $\tau_C=(2;\,2)$. Cosine giữa $\tau_A$ và $\tau_C$ là $0{,}707$, tức lệch nhau 45 độ.

Cộng cả hai vào gốc ta được $(5;\,3)$. Việc A trả lời $5$ thay vì $3$, sai số $2$, **đúng bằng lúc chưa học gì**. Việc C trả lời $8$ thay vì $6$, cũng sai $2$. Cả hai vector đều kéo $w_1$ lên $2$ đơn vị, và ta đã đếm phần chung ấy hai lần.

Ta dễ nghĩ hai việc càng giống nhau thì càng dễ ghép. Với phép cộng trọng số thì phần giống nhau lại là phần bị cộng thừa. Bài báo gốc đo trên các mô hình ảnh và thấy task vector của các việc khác nhau thường gần vuông góc. Các việc gần nghĩa, như những bộ dữ liệu chữ số, thì nghiêng về cùng một phía hơn.

## MG1.4 | Trừ để quên, và hệ số làm liều lượng

Nếu cộng $\tau_A$ làm mô hình biết việc A, thì trừ nó đi phải làm mô hình kém việc A. Thử: $(1;\,1)-(2;\,0)=(-1;\,1)$. Sai số việc A tăng từ $2$ lên $4$. Sai số việc B từ $15$ lên $17$, chỉ nhích 13%. Hai hướng gần vuông góc, nên gỡ kỹ năng này hầu như không đụng tới kỹ năng kia.

Bài báo làm phép trừ ấy trên mô hình ảnh ViT-L/14. Độ chính xác trung bình của tám việc cần quên rơi từ 64,8% xuống 19,0%, còn ImageNet, việc dùng để đối chứng, chỉ từ 75,5% xuống 72,9%. [SA4](lesson:sa-unlearning) dùng lại phép trừ này cho bài toán xóa kiến thức, và hỏi một câu khó hơn: điểm tụt có nghĩa là đã quên thật chưa?

Ta cũng không buộc phải cộng trọn cả vector. Thêm một hệ số $\lambda$:

[[23 formula]]
% công thức (giữ nguyên): \theta=\theta_0+\lambda\sum_k\tau_k
.cap Đi từ mô hình gốc, cộng tổng các task vector sau khi nhân liều $\lambda$.
[[/]]

Với việc A và B ở trên, $\lambda=1$ là hơi quá liều: sai số $0{,}3$ và $2$. Hạ xuống $\lambda=0{,}88$ thì hai sai số còn $0{,}02$ và $0{,}04$. Tăng lên $1{,}5$ thì thành $1{,}45$ và $10{,}5$. Trong thực tế $\lambda$ được chọn bằng một tập kiểm tra nhỏ, nên câu "không cần dữ liệu" phải hiểu là không cần dữ liệu **để huấn luyện**.

:::far Cùng một phép kéo dài với guidance
Mô hình sinh ảnh cũng có một núm như $\lambda$. Ở [DF7](lesson:df-guidance), guidance lấy score có prompt trừ score không prompt, rồi đi quá thêm $w$ lần hiệu ấy. Cả hai nơi đều là "gốc cộng liều nhân phần chênh", và cả hai nơi quá liều đều hỏng. Khác ở chỗ đứng: guidance cộng trên đầu ra ở từng bước lấy mẫu, còn task vector cộng một lần trên trọng số.
:::

## MG1.5 | Model soup: nhiều bản fine-tune của cùng một việc

Giờ giả sử bạn fine-tune cùng một việc ba lần với learning rate khác nhau. Thói quen là giữ bản tốt nhất, bỏ hai bản kia. [Model soups](https://arxiv.org/abs/2203.05482) đề nghị lấy trung bình trọng số của chúng.

Hình dung đáy của loss nằm ở $(3;\,2)$, và loss là bình phương khoảng cách tới đáy. Ba bản dừng ở $(3{,}6;\,2{,}4)$, $(2{,}6;\,1{,}4)$ và $(3{,}4;\,2{,}2)$, loss lần lượt $0{,}52$, $0{,}52$ và $0{,}20$. Trung bình của chúng là $(3{,}2;\,2{,}0)$, loss chỉ $0{,}04$. Ba bản lệch về ba phía quanh đáy, nên lấy trung bình thì phần lệch bù cho nhau.

Trung bình không nhất thiết phải chia đều: [Fisher merging](https://arxiv.org/abs/2111.09832) cho mỗi trọng số một phiếu nặng nhẹ khác nhau, tùy mô hình ấy nhạy với nó tới đâu.

Khác với ensemble, tức chạy cả ba mô hình rồi trung bình câu trả lời, soup chỉ là một mô hình, nên lúc dùng không tốn thêm gì. Nhưng nhớ [KD4.10](lesson:kd-contracts): trung bình trọng số không phải trung bình xác suất. Soup chạy được khi các bản cùng nằm trong một thung lũng của loss. Khi nào thì điều đó đúng?

## MG1.6 | Vì sao phải cùng điểm xuất phát

Lấy một mạng một lớp ẩn có hai nơ-ron ReLU, với ReLU là hàm biến số âm thành $0$:

[[32 formula]]
% công thức (giữ nguyên): f(x)=v_1\max(0,u_1x)+v_2\max(0,u_2x)
.cap Mỗi nơ-ron nhân đầu vào với $u$, bỏ phần âm, nhân với $v$, rồi cộng lại.
[[/]]

Mạng P có $u=(1;\,-1)$, $v=(1;\,2)$. Vậy $f(1)=1$ và $f(-1)=2$. Mạng Q chỉ đổi chỗ hai nơ-ron của P: $u=(-1;\,1)$, $v=(2;\,1)$. Hai mạng cho cùng một câu trả lời với mọi $x$, vì cộng nơ-ron nào trước cũng thế.

Lấy trung bình hai mạng: $u=(0;\,0)$, $v=(1{,}5;\,1{,}5)$. Mạng này trả về $0$ với mọi đầu vào.

Thấy hai file cùng kích thước, nhiều người yên tâm lấy trung bình. Dễ hiểu thôi, vì chương trình chạy trơn tru, không báo lỗi. Nhưng ô số 1 của P và ô số 1 của Q làm hai việc khác nhau. Hai lần huấn luyện từ hai khởi tạo ngẫu nhiên gần như chắc chắn xếp nơ-ron theo hai thứ tự khác nhau.

Fine-tune từ cùng một gốc thì mỗi nơ-ron vẫn giữ chỗ của nó. Trong lab, loss là trung bình bình phương độ lệch so với câu trả lời của P ở $x=1$ và $x=-1$. Đi thẳng từ P tới một bản fine-tune của P, loss không vượt quá $0{,}009$. Đi thẳng từ P tới Q, loss gồ lên $2{,}5$ ở giữa đường. Khi đoạn thẳng nối hai mô hình không có đồi như thế, người ta nói chúng **nối được tuyến tính** (linear mode connectivity). [Frankle và cộng sự](https://arxiv.org/abs/1912.05671) thấy hai lần huấn luyện tách ra từ một điểm chung sẽ nối được với nhau, miễn điểm chung ấy đã qua giai đoạn đầu của quá trình học. Mô hình pretrain xong là một điểm chung như vậy.

Riêng cặp P và Q thì sửa được: đổi chỗ hai nơ-ron của Q về đúng thứ tự, rồi mới trung bình. [Git Re-Basin](https://arxiv.org/abs/2209.04836) tìm cách xếp ấy cho mạng lớn hơn. Với hai LLM bất kỳ, việc ấy vẫn còn là hướng nghiên cứu.

## MG1.7 | LoRA cũng là task vector

Ở [B4](lesson:b-sft), LoRA đóng băng $W_0$ và chỉ học phần chênh $\Delta W=BA$ (tạm bỏ hệ số cho gọn). Phần chênh ấy đúng là một task vector, chỉ thêm điều kiện hạng thấp. File adapter bạn tải về chính là $\tau$, đã nén sẵn.

Vậy cộng hai adapter thì cộng cái gì? Lấy $B_1=(1;\,0)$ dạng cột, $A_1=(2;\,0)$ dạng hàng, $B_2=(0;\,1)$, $A_2=(0;\,3)$. Cộng hai **tích** cho ma trận chéo có $2$ và $3$, đúng ý ta. Nếu cộng riêng $B$ với $B$, $A$ với $A$ rồi mới nhân, cả hai hàng đều thành $(2;\,3)$: thừa ra hai số chẳng thuộc việc nào. [SF4.3](lesson:sft-adapters) đã chỉ ra hai số hạng chéo này. Hạng thấp cũng không có nghĩa là dời ít, nên vẫn phải để ý cosine và $\lambda$.

## MG1.8 | Điều đã đo được và điều còn mở

Bài báo gốc chuẩn hóa điểm sao cho mô hình chuyên từng việc được 100%. Cộng hai task vector trên CLIP, mô hình gộp đạt trung bình 98,9%. Khi có sẵn cả tám vector, mô hình gộp tốt nhất đạt 91,2%. Đó là phân loại ảnh, đừng mang thẳng con số sang LLM.

Câu khó hơn: mô hình tuyến tính của ta cộng được vì đầu ra tuyến tính theo trọng số. Mạng nơ-ron thì không, và [MR6.6](lesson:mr6) sẽ quay lại điểm này khi so độ dịch của trọng số với độ dịch của logit. Vậy vì sao cộng trọng số vẫn chạy? [Một bài phân tích sau đó](https://arxiv.org/abs/2305.12827) cho rằng nhờ pretrain, các hướng khác nhau trong không gian trọng số chi phối những vùng đầu vào khác nhau. Bằng chứng của họ lấy từ các mô hình ảnh và chữ.

Task vector còn trả lời một câu hỏi khác: fine-tune đã đổi những gì bên trong mô hình? [IN4](lesson:in-model-diffing) đi theo hướng đó. Còn [bài kế](lesson:mg-interference) xử lý chỗ ta vừa vấp: hai vector chồng lên nhau, và tệ hơn là trái dấu nhau.

[[45 code]]
.title Cộng, trừ, chỉnh liều và một phép trung bình hỏng
.prompt Lab đi đúng thứ tự của bài: hai task vector, phép trừ và năm mức $\lambda$, ba bản của model soup, cặp mạng P và Q, rồi hai adapter LoRA. Trước khi chạy, hãy viết ra giấy mô hình gốc cộng $\tau_A$ cộng $\tau_C$ và sai số của nó ở việc A.
.explain Nhìn dòng "gốc + A + C": sai số $2$ và $2$, việc A chẳng khá hơn lúc chưa học. Rồi nhìn hai dòng "loss dọc đường": cùng gốc thì không vượt $0{,}009$, còn P tới Q thì lên $2{,}5$ ở điểm giữa. Thử đổi đầu vào của việc C thành $(0;\,1)$, đáp án $3$, và đoán xem sai số còn lại bao nhiêu. Mọi con số là dữ liệu tự đặt.
[[/]]

[[46 conceptlab]]
% model=projection id=clab-mg-task-vectors
.lens Coi vector nghiêng là task vector của một việc, trục ngang là hướng của việc kia. Hình chiếu chính là phần rơi sang việc kia. Góc nào làm phần ấy bằng $0$, góc nào làm nó gần như trọn vẹn?
[[/]]

[[47 summary]]
.items
- Task vector là trọng số sau fine-tune trừ trọng số gốc. Cộng vào thì thêm kỹ năng, trừ đi thì bớt, hệ số $\lambda$ chỉnh liều.
- Hai task vector gần vuông góc thì cộng ít hại nhau. Hai việc gần giống thì phần chung bị đếm hai lần.
- Model soup lấy trung bình nhiều bản fine-tune của cùng một việc và chỉ tốn chi phí chạy của một mô hình.
- Muốn trung bình trọng số thì các bản phải cùng gốc. Hai mạng giống hệt nhau về hàm nhưng khác thứ tự nơ-ron cho ra một mạng hỏng.
- $\Delta W$ của LoRA là một task vector hạng thấp. Muốn gộp thì cộng các tích $BA$, đừng cộng riêng từng thừa số.
[[/]]

[[48 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[49 quiz]]
.qs
Q: Gốc $w=(1;\,1)$, $\tau_A=(2;\,0)$, $\tau_B=(0{,}3;\,2{,}1)$. Mô hình gốc cộng $\tau_A$ cộng $\tau_B$ trả lời đầu vào $a=(1;\,0)$ là bao nhiêu?
A) $3{,}0$
*B) $3{,}3$
C) $2{,}3$
D) $6{,}4$
>A) Đây là câu trả lời khi chỉ cộng $\tau_A$. Vector $\tau_B$ cũng có $0{,}3$ ở ô đầu, và phần ấy rơi vào việc A.
>C) Bạn cộng hai task vector nhưng quên trọng số gốc. Ô đầu của gốc là $1$, phải cộng thêm vào $2{,}3$.
>D) Bạn cộng cả hai ô của mô hình gộp. Đầu vào $a$ có ô thứ hai bằng $0$, nên $w_2$ không góp gì.
E: Trọng số cộng là $(3{,}3;\,3{,}1)$, nhân với $(1;\,0)$ được $3{,}3$. Đáp án của việc A là $3$, phần dư $0{,}3$ do $\tau_B$ rơi sang.
S: MG1.2

Q: Hai task vector có cosine gần $0{,}7$. Bạn cộng cả hai với hệ số $1$ và điểm cả hai việc đều kém. Nguyên nhân hợp lý nhất là gì?
A) Hai việc khác nhau quá nên không ở chung được
B) Mô hình gốc quá nhỏ để chứa cả hai kỹ năng
C) Cộng xong mà quên chia cho số task vector
*D) Phần chung của hai vector bị cộng hai lần
>A) Cosine $0{,}7$ nói điều ngược lại: hai vector đi gần cùng hướng. Hai việc khác hẳn nhau thì cosine gần $0$.
>B) Ví dụ hai tham số trong bài cũng gặp đúng chuyện này, mà vẫn có bộ trọng số làm đúng cả hai việc. Chỗ sai nằm ở liều.
>C) Chia đôi thì bớt quá liều ở phần chung, nhưng phần riêng của mỗi việc lại bị thiếu một nửa. Chia không phải quy tắc bắt buộc.
E: Cosine $0{,}7$ nghĩa là hai vector đi gần cùng hướng, nên phần chung được cộng hai lần và thành quá liều. Ví dụ A và C trong bài là đúng trường hợp này: việc A sai $2$, bằng lúc chưa học.
S: MG1.3

Q: Mạng P có $u=(1;\,-1)$, $v=(1;\,2)$. Mạng Q đổi chỗ hai nơ-ron của P. Mạng trung bình trọng số của P và Q trả lời $x=1$ là bao nhiêu?
*A) $0$
B) $1$
C) $1{,}5$
D) $3$
>B) Đây là câu trả lời của P và cũng của Q. Nhưng ta trung bình trọng số, không trung bình câu trả lời.
>C) $1{,}5$ là trung bình của $v$. Trước khi nhân với $v$, đầu vào phải qua $u$, mà trung bình của $u$ bằng $0$.
>D) Bạn cộng hai giá trị $1{,}5$ của $v$ như thể cả hai nơ-ron cùng mở. Với $u=0$, cả hai đều trả về $0$.
E: Trung bình của $u$ là $(0;\,0)$ nên cả hai nơ-ron tắt, đầu ra bằng $0$ với mọi $x$. P và Q đều trả lời $1$, vậy mà điểm giữa của chúng thì hỏng.
S: MG1.6

Q: Có ba bản fine-tune của cùng một việc từ cùng mô hình gốc. Lúc phục vụ, model soup khác ensemble ở điểm nào?
A) Soup chạy cả ba bản rồi trung bình logit
B) Soup cần huấn luyện thêm một vòng sau gộp
*C) Soup chỉ chạy một mô hình, tốn như một bản
D) Soup trả lời y hệt ensemble mà nhanh hơn
>A) Bạn vừa mô tả ensemble. Soup trung bình trọng số trước, nên lúc phục vụ chỉ còn một file.
>B) Soup không có bước học nào sau khi gộp. Nó chỉ là phép trung bình trên ba file đã có.
>D) Nhanh hơn thì đúng. Còn câu trả lời thì có thể khác, vì mạng không tuyến tính theo trọng số.
E: Soup trung bình trọng số trước, nên lúc dùng chỉ có một mô hình. Kết quả không nhất thiết trùng ensemble: trung bình trọng số khác trung bình câu trả lời.
S: MG1.5

Q: Hai adapter LoRA cùng gốc: $(B_1,A_1)$ và $(B_2,A_2)$. Muốn cộng hai kỹ năng, bạn cộng gì vào $W_0$?
A) $(B_1+B_2)(A_1+A_2)$
*B) $B_1A_1+B_2A_2$
C) $B_1A_1B_2A_2$
D) $B_1A_2+B_2A_1$
>A) Khai triển ra, bạn được thêm $B_1A_2$ và $B_2A_1$. Hai số hạng ấy không thuộc kỹ năng nào.
>C) Nhân hai phần chênh là áp cái này sau cái kia, không phải cộng hai task vector. Nếu một bên bằng $0$, tích mất cả hai kỹ năng.
>D) Đây đúng là hai số hạng chéo cần tránh: $B$ của việc này đi với $A$ của việc kia.
E: Task vector của mỗi adapter là tích $BA$, nên cộng hai tích. Cộng riêng từng thừa số như ‹A› sinh thêm hai số hạng chéo.
S: MG1.7

Q: Trừ $\tau_A$ khỏi mô hình gốc làm sai số việc A tăng từ $2$ lên $4$, việc B từ $15$ lên $17$. Vì sao việc B ít bị ảnh hưởng?
A) Đáp án của việc B lớn nên khó bị xê dịch
B) $\tau_A$ chỉ sửa trọng số mà việc B không dùng
*C) $\tau_A$ gần vuông góc với đầu vào của việc B
D) Trừ một vector thì nhẹ hơn cộng vector ấy
>A) Đáp án không tham gia vào phép trừ. Đầu ra việc B đổi bao nhiêu là do $\tau_A\cdot b$ quyết định.
>B) Việc B có dùng $w_1$: ô đầu của $b$ bằng $1$. Vì thế sai số của nó vẫn nhích từ $15$ lên $17$.
>D) Cộng và trừ $\tau_A$ dời đầu ra những khoảng bằng nhau, chỉ khác chiều.
E: Đầu ra việc B đổi một lượng $\tau_A\cdot b=2$ trên mức sai $15$. Đầu vào $b=(1;\,7)$ nằm chủ yếu theo trục thứ hai, gần vuông góc với $\tau_A=(2;\,0)$.
S: MG1.4

[[/]]
