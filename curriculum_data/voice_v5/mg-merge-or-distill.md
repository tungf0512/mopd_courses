@lesson mg-merge-or-distill | MG3 | Gộp Trọng Số Hay Chưng Cất Nhiều Thầy?
@sig meaning.h3.p.p.anim.h3.p.p.p.h3.p.ul.p.p.formula.p.h3.p.p.p.h3.p.p.p.h3.p.p.p.h3.p.ul.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Gộp trọng số hay chưng cất nhiều thầy?
@short
Gộp trọng số hay chưng cất?
@lede
Một cách xong trong buổi chiều trên CPU, một cách tốn vài ngày GPU. Trên một ví dụ hai tham số, cách rẻ làm một việc tệ hơn cả lúc chưa gộp, còn cách đắt làm đúng cả hai.
@studio
- Giải thích cho một người quản lý không rành kỹ thuật: vì sao gộp trọng số rẻ, và rẻ thì thiếu mất điều gì.
- Từ gốc $(1;\,1)$, đổi đáp án việc B thành $6$. Tính lại teacher B, bản cộng, bản TIES và giao điểm của hai đường. Lần này TIES có hỏng không?
- Nhóm bạn có ba teacher cùng gốc, 300 prompt mỗi lĩnh vực và một GPU trong hai ngày. Viết kế hoạch từng bước, kèm điều kiện dừng.
@body

[[0 meaning]]
.why Gộp trọng số và MOPD cùng hứa một mô hình nhiều kỹ năng, với cái giá rất khác nhau. Bài này cho cả hai làm cùng một bài toán tính tay được, để bạn thấy phần đắt hơn mua được gì, và khi nào không cần mua.
.learn
- So sai số của cộng task vector, TIES và chưng cất trên cùng một ví dụ tính tay.
- Chọn giữa gộp, chưng cất và huấn luyện đa nhiệm theo dữ liệu, gốc và ngân sách.
- Dựng một quy trình lai: gộp để có điểm xuất phát, chưng cất để chữa.
.pre MG1 và MG2 về gộp trọng số, bài 6 về MOPD, MI1 về Pareto.
.next KD6 tới KD10 đọc các bài báo và thí nghiệm chưng cất cụ thể. MR8 đo việc giữ kỹ năng cũ sau khi gộp.
[[/]]

## MG3.1 | Hai đường tới cùng một chỗ

Nhóm bạn có năm bản chuyên môn, và tuần sau phải giao một mô hình duy nhất. Người thứ nhất nói: tải năm file về, chạy TIES trên CPU, chiều nay xong. Người thứ hai nói: chạy MOPD như [bài 6](lesson:mopd), cần cụm GPU và vài ngày. Ai đúng?

Cả hai đều muốn "một mô hình, nhiều kỹ năng". Khác nhau ở chỗ họ được nhìn thấy gì. Gộp trọng số chỉ nhìn các **con số trong file**. Chưng cất nhìn **câu trả lời** của các teacher trên đầu vào thật. Ta dựng một ví dụ nhỏ để thấy sự khác nhau ấy đáng giá bao nhiêu.

[[4 anim]]
% scene=mg3lines id=anim-mg-merge-or-distill-1
.lens Hai cột sai số cho biết từng việc còn cách đường của nó bao xa. Thử xuất phát từ bản TIES: việc A lùi lại trước khi cả hai cùng tới đích.
[[/]]

## MG3.2 | Vẽ mỗi việc thành một đường thẳng

Vẫn là mô hình hai tham số của [MG1](lesson:mg-task-vectors), gốc ở $(1;\,1)$. Việc A có đầu vào $(1;\,0)$, đáp án $3$. Mọi bộ trọng số có $w_1=3$ đều làm đúng việc A, nên trên giấy nó là một đường thẳng đứng. Việc B có đầu vào $(1;\,1)$, đáp án $-1$. Nó là đường $w_1+w_2=-1$.

Fine-tune từng việc là đi từ gốc tới điểm gần nhất trên từng đường. Teacher A dừng ở $(3;\,1)$, teacher B dừng ở $(-0{,}5;\,-0{,}5)$. Hai task vector là $\tau_A=(2;\,0)$ và $\tau_B=(-1{,}5;\,-1{,}5)$. Ở $w_1$, chúng trái dấu nhau.

Hai đường thẳng cắt nhau tại $(3;\,-4)$. Ở đó cả hai việc đều đúng hoàn toàn. Câu hỏi là cách nào tìm ra nó.

## MG3.3 | Ba cách, ba kết quả

Trước hết là mốc: mô hình gốc sai $2$ ở việc A và sai $3$ ở việc B. Đây là độ lớn của phần sai, không kể dấu.

- **Cộng hai task vector** ra $(1{,}5;\,-0{,}5)$. Việc A sai $1{,}5$, việc B sai $2$. Khá hơn gốc một chút ở cả hai.
- **TIES** (ở đây không cắt gì). Ở $w_1$, $2$ thắng $-1{,}5$ nên ô này nhận $2$. Ở $w_2$ chỉ có một phiếu $-1{,}5$. Ra $(3;\,-0{,}5)$. Việc A đúng tuyệt đối, việc B sai $3{,}5$, **tệ hơn cả mô hình gốc**.
- **Chưng cất từ hai teacher.** Bắt đầu ở đâu đó, đưa cho student đầu vào của việc A và so với teacher A, đưa đầu vào của việc B và so với teacher B, rồi đi ngược gradient của tổng hai loss. Nó hội tụ về $(3;\,-4)$, sai số $0$ và $0$.

Vì sao chưng cất tìm ra? Nó không cố giống trọng số của ai cả. Teacher A có $w_2=1$, còn student cuối cùng có $w_2=-4$, xa mọi teacher. Nó chỉ cần **trả lời giống** từng teacher ở đúng loại câu hỏi của teacher ấy. Phần trọng số mà A không dùng tới được đem đi phục vụ B. Mỗi câu hỏi chỉ nghe một thầy, đúng kiểu phân công theo lĩnh vực ở [KD3.6](lesson:kd-mixtures).

:::slow Đi theo hai lực kéo
Đứng ở bản cộng $(1{,}5;\,-0{,}5)$. Hỏi câu của A: student nói $1{,}5$, thầy nói $3$, nên $w_1$ bị kéo **lên**. Hỏi câu của B: student nói $1$, thầy nói $-1$, nên cả $w_1$ lẫn $w_2$ bị kéo **xuống**. Lặp lại nhiều vòng, $w_1$ giằng co rồi dừng ở $3$. Còn $w_2$ chỉ có B kéo, nên nó cứ xuống tới khi B hài lòng: $3+w_2=-1$, tức $w_2=-4$.
:::

Đây là loss cộng theo trọng số $\alpha$ mà [MI1](lesson:mi-objectives) đã viết, với hai teacher:

[[14 formula]]
% công thức (giữ nguyên): L(w)=\alpha\,(w\cdot a-w_A\cdot a)^2+(1-\alpha)\,(w\cdot b-w_B\cdot b)^2
.cap Mỗi số hạng so câu trả lời của student với một teacher, trên đúng đầu vào của teacher ấy.
[[/]]

Trong đó $a$ và $b$ là hai đầu vào, $w_A$ và $w_B$ là trọng số hai teacher. Mô hình đồ chơi này không có tiền tố, nên nó chưa cho thấy cái lợi của việc student tự viết rồi mới được chấm. Phần đó nằm ở [bài 3](lesson:opd) và [OD2](lesson:od-state-coverage): teacher chỉ chữa được lỗi mà student thật sự gặp.

## MG3.4 | Gộp là chọn một điểm mà nhắm mắt

Có người sẽ cãi: vặn hệ số là được. Đúng, trong ví dụ này nếu lấy $3{,}5$ lần $\tau_A$ cộng $3{,}33$ lần $\tau_B$ thì ra đúng $(3;\,-4)$. Nhưng làm sao biết phải là $3{,}5$ và $3{,}33$? Không có gì trong hai file trọng số nói cho bạn. Phải có vài câu hỏi thật để đo, và khi đã đo thì bạn không còn gộp mù nữa. [Một bài báo gần đây](https://arxiv.org/abs/2512.21288) đi hẳn theo hướng ấy: họ viết lại bài toán gộp thành chưng cất nhiều thầy trên một ít dữ liệu không nhãn.

MI1 dạy ta coi gộp năng lực là bài toán nhiều mục tiêu, có một đường biên Pareto gồm những phương án không ai hơn hẳn. Ta hay hình dung mỗi công thức gộp là một điểm trên đường biên ấy. Thực ra còn lỏng hơn: công thức gộp chọn một điểm **mà không nhìn loss nào**, nên điểm ấy chưa chắc nằm trên đường biên. Bản cộng $(1{,}5;\,-0{,}5)$ thua hẳn $(3;\,-4)$ ở cả hai việc.

Cũng đừng vội kết luận chưng cất thắng mọi lúc. Cho hai teacher trái ý nhau trên **cùng một đầu vào**: A muốn $3$, B muốn $-1$. Với $\alpha=0{,}5$ student trả lời $1$, sai $2$ ở mỗi bên. Với $\alpha=0{,}75$ nó trả lời $2$, sai $1$ và $3$. Đây là ví dụ $\theta=\pm1$ của MI1 mặc áo khác. Thêm GPU không gỡ được nó. Muốn gỡ, prompt phải cho student biết đang phục vụ ai, như [MI3](lesson:mi-conditioning-composition) đã bàn.

## MG3.5 | Mỗi bên đòi gì, tốn gì

**Gộp trọng số** đòi các bản cùng kiến trúc và cùng gốc, vì lý do hoán vị nơ-ron ở MG1. Đổi lại, nó không cần dữ liệu huấn luyện và chạy được trên CPU. Khi kết quả tệ, bạn chỉ có vài hệ số để vặn.

**MOPD** không đòi teacher cùng kiến trúc. Teacher chỉ cần chấm được đúng token mà student đã viết, theo các quy ước ở [KD4](lesson:kd-contracts). [MiMo-V2-Flash](https://arxiv.org/html/2601.02780v2) dùng lẫn bản RL, bản SFT và cả chính student làm teacher. Khác tokenizer thì khó hơn, và [MR7](lesson:mr7) có vài cây cầu. Nó tốn rollout và lượt hỏi teacher. Tính nhẩm: 5 lĩnh vực, mỗi lĩnh vực 2.000 prompt, mỗi câu 800 token là 8.000.000 token student phải viết và teacher phải đọc, chỉ cho một lượt. Hỏi ít vị trí hơn cũng chưa chắc rẻ hơn, xem [OD3.5](lesson:od-query-design). Nó cũng không bảo đảm thành công, nhưng khi một lĩnh vực tụt, bạn thấy nó tụt và có dữ liệu để dạy thêm.

**Huấn luyện đa nhiệm** từ đầu là mốc thứ ba hay bị quên. Nếu còn dữ liệu của mọi việc, hãy trộn lại và huấn luyện một mô hình. Trong thí nghiệm bảy việc trên T5-Large của [bài TIES](https://arxiv.org/abs/2306.01708), cách này đạt 88,1, còn TIES cao nhất là 76,9. Gộp trọng số có ích nhất khi dữ liệu ấy không còn hoặc không được phép dùng chung.

## MG3.6 | Gộp trước, chưng cất sau

Hai đường không loại trừ nhau. Gộp gần như miễn phí, vậy lấy bản gộp làm điểm xuất phát rồi chưng cất ngắn để chữa phần bị nhiễu. Trong lab, đưa cả hai sai số xuống dưới $0{,}1$ cần 57 bước nếu đi từ mô hình gốc, 51 bước từ bản cộng, 47 bước từ TIES, và 22 bước từ bản cộng với hệ số $3$.

Để ý cặp ở giữa. Bản cộng và bản TIES có cùng tổng sai số $3{,}5$, vậy mà số bước khác nhau. Điểm lúc xuất phát không nói hết quãng đường còn lại. Một bài báo tháng 9 năm 2026, [No Pain, More Gain](https://arxiv.org/abs/2609.34745), gặp đúng chuyện này trên LLM thật. Họ khởi tạo student của MOPD bằng bản gộp các teacher cùng gốc, và thấy điểm ban đầu không cho biết chắc khởi tạo nào sẽ tốt sau khi chưng cất. Có lúc hệ số tốt cộng lại vượt $1$, tức nằm ngoài phép trung bình thông thường.

Cách họ đề xuất là gộp đều để bắt đầu, rồi trong lúc chưng cất, việc nào phục hồi chậm thì cộng thêm một ít task vector của việc ấy. Mức phục hồi được tính bằng 0 ở mô hình gốc và 100 khi ngang teacher. Với Qwen3-4B và năm lĩnh vực, họ báo cáo trung bình 42,8 khi chưng cất từ gốc, 53,8 từ bản gộp đều, 59,0 từ một chặng SFT, và 86,9 với cách của họ. Đó mới là một thiết lập, và bài còn rất mới. Trước đó, [Representation Surgery](https://arxiv.org/abs/2402.02705) cũng gộp xong rồi học thêm một phần nhỏ để kéo biểu diễn bên trong về gần từng mô hình riêng.

:::far Đường zíc zắc trong máy chụp cắt lớp
Ở sân chơi dưới đây, mỗi chặng chiếu student xuống đường của một thầy, rồi lại chiếu xuống đường của thầy kia. Đó là phương pháp Kaczmarz để giải hệ phương trình tuyến tính. Các máy chụp CT đời đầu dựng ảnh theo cùng ý ấy, mỗi tia X là một phương trình. Hai đường càng gần song song thì đường zíc zắc càng dài, giống bài toán nhạy ở [LA3](lesson:la-spectrum).
:::

## MG3.7 | Chọn đường theo điều bạn đang có

Hãy đi từ trên xuống và dừng ở dòng đầu tiên khớp với bạn:

- **Còn đủ dữ liệu mọi việc và còn ngân sách:** huấn luyện đa nhiệm, hoặc ít nhất dùng nó làm mốc so sánh.
- **Các teacher khác gốc hoặc khác kiến trúc:** bỏ qua gộp trọng số. Chưng cất.
- **Cùng gốc, không GPU, không prompt:** gộp trọng số. Xin cho được vài chục câu mỗi việc để chọn hệ số và để biết việc nào hỏng.
- **Cùng gốc, có prompt, GPU ít:** gộp trước, đo từng việc, rồi chỉ chưng cất thêm cho những việc tụt, kèm một ít prompt của các việc còn lại để chúng khỏi bị quên.
- **Cần cam kết "không việc nào tụt quá 2 điểm":** không cách nào hứa trước được. Chọn đường có vòng đo và sửa, tức có chưng cất, và viết ngưỡng ra trước như [MI1.6](lesson:mi-objectives) đã làm.

Trước cả danh sách ấy có một câu phải hỏi: các teacher có bù cho nhau không? Ở [MI2](lesson:mi-teacher-complementarity), hai teacher sai trùng y hệt nhau thì ghép lại cũng không phủ thêm được bài nào.

Và trong mọi trường hợp, bản gộp là đối thủ rẻ nhất để đặt vào bảng so sánh. Nếu một lần chạy MOPD vài ngày không hơn bản gộp làm trong một buổi chiều, bạn cần biết điều đó.

## MG3.8 | Câu hỏi để ngỏ

Chưng cất tìm ra $(3;\,-4)$ vì hai đường thẳng có giao điểm. Với một mạng thật và năm teacher, có tồn tại bộ trọng số khớp cả năm không? [KD5](lesson:kd-capacity) nói về lúc student không đủ sức chứa, nhưng với mô hình của bạn thì chỉ có thử mới biết.

Và một câu nữa. Nếu bản gộp đáng chọn là bản dễ học tiếp chứ không phải bản có điểm cao, thì đo "dễ học tiếp" bằng gì mà không phải chưng cất thử? Tôi chưa thấy thước đo nào được mọi người thống nhất dùng.

[[36 code]]
.title Cộng, TIES và chưng cất trên cùng hai đường thẳng
.prompt Lab dựng hai teacher từ gốc $(1;\,1)$, in sai số của từng cách gộp, rồi đếm số bước chưng cất từ bốn điểm xuất phát. Trước khi chạy, hãy đoán: bản cộng và bản TIES có tổng sai số bằng nhau, vậy số bước có bằng nhau không?
.explain Ở phần 2, so dòng TIES với dòng gốc: việc B sai $3{,}5$ so với $3$. Ở phần 3, bản cộng cần 51 bước còn TIES cần 47, dù tổng sai số đều là $3{,}5$. Thử đổi đáp án việc B từ $-1$ thành $6$ để hai task vector cùng dấu, rồi xem TIES. Đây là hồi quy tuyến tính hai tham số, nên số bước chỉ có nghĩa trong ví dụ này.
[[/]]

[[37 conceptlab]]
% model=teacher_mix id=clab-mg-merge-or-distill
.lens Đây là trộn hai teacher ở câu trả lời, không phải ở trọng số. Kéo trọng số trộn và so với việc cộng hai task vector: bên nào cho bạn thấy ngay hai teacher bất đồng ở đâu?
[[/]]

[[38 summary]]
.items
- Gộp trọng số chỉ nhìn các con số trong file. Chưng cất nhìn câu trả lời của teacher trên đầu vào thật.
- Trong ví dụ đồ chơi, TIES làm việc B sai $3{,}5$ so với $3$ của mô hình gốc, còn chưng cất đưa cả hai sai số về $0$.
- Công thức gộp chọn một điểm mà không nhìn loss, nên điểm ấy chưa chắc nằm trên đường biên Pareto.
- Khi hai teacher trái ý trên cùng một đầu vào, chưng cất cũng chỉ dung hòa được.
- Có thể gộp trước rồi chưng cất ngắn. Điểm lúc xuất phát không dự đoán chắc chắn điểm lúc kết thúc.
[[/]]

[[39 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[40 quiz]]
.qs
Q: Việc A đúng khi $w_1=3$, việc B đúng khi $w_1+w_2=-1$. Bản TIES là $(3;\,-0{,}5)$. Việc B sai bao nhiêu?
A) $0$
B) $1{,}5$
C) $2{,}5$
*D) $3{,}5$
>A) TIES làm đúng việc A, vì $w_1=3$. Việc B còn cần $w_2=-4$, mà ở đây $w_2$ mới là $-0{,}5$.
>B) Bạn lấy đáp án $-1$ cộng thêm $-0{,}5$ mà quên $w_1$. Câu trả lời của student là $w_1+w_2$.
>C) $2{,}5$ là câu trả lời của student. Sai số là khoảng cách từ nó tới đáp án $-1$.
E: Student trả lời $3-0{,}5=2{,}5$, trong khi đáp án là $-1$, nên lệch $3{,}5$. Mô hình gốc chỉ lệch $3$.
S: MG3.3

Q: Hai teacher có kiến trúc khác nhau, đều chấm được token của student. Bạn chọn cách nào?
*A) Chưng cất nhiều thầy
B) TIES với mật độ thấp
C) SLERP trên trọng số
D) DARE rồi trung bình
>B) TIES bầu dấu ở từng ô trọng số. Hai kiến trúc khác nhau thì không có ô nào tương ứng với ô nào.
>C) SLERP cần hai vector cùng chiều, và mỗi tọa độ phải mang cùng ý nghĩa. Ở đây cả hai điều đều thiếu.
>D) DARE làm thưa phần chênh so với một gốc chung. Hai kiến trúc khác nhau thì không có gốc chung ấy.
E: Ba cách gộp đều cần các ô trọng số tương ứng nhau. Chưng cất chỉ cần teacher chấm được token của student.
S: MG3.5

Q: Trong ví dụ, student chưng cất dừng ở $(3;\,-4)$, xa trọng số của cả hai teacher. Vì sao nó vẫn đúng cả hai việc?
A) Vì nó là trung bình có trọng số của hai teacher
B) Vì điểm càng xa mô hình gốc thì loss càng thấp
*C) Vì loss chỉ so câu trả lời, không so trọng số
D) Vì hai teacher trả lời giống nhau ở mọi đầu vào
>A) Trung bình của $1$ và $-0{,}5$ không thể ra $-4$. Điểm ấy nằm ngoài đoạn nối hai teacher.
>B) Xa gốc không tự làm loss thấp. Đi xa theo hướng khác, ví dụ $(-3;\,4)$, thì việc A sai nặng.
>D) Ở đầu vào của việc A, teacher A trả lời $3$ còn teacher B trả lời $-0{,}5$. Student chỉ cần nghe đúng thầy ở từng loại câu.
E: Student chỉ cần trả lời giống từng teacher trên đúng loại câu hỏi của teacher ấy, nên được tự do dùng phần trọng số còn lại.
S: MG3.3

Q: Trên cùng một đầu vào, teacher A muốn $3$ và teacher B muốn $-1$. Trọng số loss của A là $0{,}75$. Student trả lời bao nhiêu?
A) $1$
*B) $2$
C) $3$
D) $0$
>A) Đây là điểm dung hòa khi hai trọng số bằng nhau. Ở đây A nặng gấp ba, nên câu trả lời phải nghiêng về $3$.
>C) Bạn để A thắng hẳn. B vẫn có trọng số $0{,}25$, đủ để kéo câu trả lời lùi lại một đơn vị.
>D) Bạn gán $0{,}75$ cho B: $0{,}25\times3-0{,}75=0$. Đề cho trọng số ấy là của A.
E: $0{,}75\times3+0{,}25\times(-1)=2$. Việc A sai $1$, việc B sai $3$. Đây là dung hòa, chưa phải giải quyết.
S: MG3.4

Q: Bạn còn đủ dữ liệu của cả bốn việc và còn GPU. Mốc nào cho biết bản gộp trọng số đang bỏ lỡ bao nhiêu?
*A) Một mô hình huấn luyện trên dữ liệu trộn
B) Bản DARE với tỉ lệ bỏ $p$ cao nhất
C) Teacher có điểm trung bình cao nhất
D) Mô hình gốc trước mọi lần fine-tune
>B) Đây lại là một bản gộp khác. So hai bản gộp với nhau không cho biết dữ liệu mua thêm được gì.
>C) Một teacher chỉ giỏi việc của nó. Trung bình của nó trên bốn việc thường thấp, nên là mốc quá dễ vượt.
>D) Mốc này cho biết gộp đã thêm được gì, tức chặn dưới. Câu hỏi là còn cách phía trên bao xa.
E: Có đủ dữ liệu thì huấn luyện đa nhiệm là lựa chọn tự nhiên. Trong thí nghiệm bảy việc của bài TIES, nó đạt 88,1 so với 76,9 của bản gộp tốt nhất.
S: MG3.5

Q: Bản gộp X có điểm ban đầu cao hơn bản gộp Y. Bạn định chưng cất tiếp từ một trong hai. Nên làm gì?
A) Chọn X, vì điểm đầu cao thì điểm cuối cũng cao
B) Chọn Y, vì điểm thấp thì còn nhiều chỗ để học
*C) Chưng cất thử ngắn cả hai rồi so điểm sau đó
D) Chọn bản nào cũng được, chưng cất sẽ san bằng
>A) Trực giác này tự nhiên, nhưng bài No Pain, More Gain thấy điểm ban đầu không cho biết chắc bản nào sẽ tốt.
>B) Còn nhiều chỗ để học không có nghĩa là học dễ. Điểm thấp có thể vì bản ấy đứng ở chỗ khó đi tiếp.
>D) Trong lab, bản cộng và TIES cùng tổng sai số mà vẫn cần 51 và 47 bước. Với ngân sách ngắn, điểm xuất phát có ảnh hưởng.
E: Điểm lúc xuất phát không nói hết quãng đường còn lại, nên cách chắc nhất là thử ngắn. Hai bản có cùng tổng sai số trong lab đã cần số bước khác nhau.
S: MG3.6

[[/]]
