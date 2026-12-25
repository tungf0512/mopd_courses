@lesson rsi-self-proposing | SI4 | Absolute Zero: Người Ra Đề, Người Giải Và Độ Khó Vừa Tầm
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.formula.p.formula.p.h3.p.p.h3.p.p.p.anim.h3.p.p.h3.p.ul.p.code.conceptlab.summary.reflist.quiz
@title
Absolute Zero: tự ra đề, tự giải, và độ khó vừa tầm
@short
Tự ra đề, tự giải
@lede
Hết đề để luyện thì mô hình tự viết đề cho mình. Vậy ai quyết định đề khó tới mức nào? Hóa ra là một con số ít ai để ý: người giải được thử bao nhiêu lần.
@studio
- Vì sao một thầy giáo giỏi tránh cả đề mà cả lớp làm được lẫn đề mà không ai làm được? Dùng ý đó để giải thích phần thưởng của người ra đề.
- Viết kỳ vọng phần thưởng của người ra đề, đặt đạo hàm bằng 0, rồi tìm $p^*$ khi $G=4$.
- Mô hình của bạn tự ra đề viết hàm Python. Thiết kế một bộ lọc ba bước để loại đề hỏng trước khi đem đi thưởng.
@body

[[0 meaning]]
.why Các vòng lặp ở bài trước đều cần một bộ đề có sẵn. Bài này bỏ luôn điều kiện ấy: mô hình vừa ra đề vừa giải. Ta sẽ xem phần thưởng nào khiến đề vừa tầm, và khi nào người ra đề ăn gian mà không ai hay.
.learn
- Tính phần thưởng kỳ vọng của người ra đề theo tỉ lệ giải được $p$.
- Suy ra độ khó được thưởng nhiều nhất theo số lần thử $G$.
- Nhận ra đề hỏng đội lốt đề khó.
.pre A1 về vùng độ khó học được, VR1 về RL với phần thưởng kiểm chứng được, C1 về pass@k.
.next SI5 để agent sửa mã của chính nó. Muốn đọc lại vì sao tự chơi dễ đi lòng vòng thì xem R24.
[[/]]

## SI4.1 | Giải hết sách bài tập rồi thì làm gì?

Một học sinh giỏi đã giải hết quyển sách bài tập. Muốn tiến thêm, em phải tự nghĩ ra đề mới. Đề quá dễ thì chẳng học được gì, đề quá khó thì chỉ biết ngồi nhìn. Đề có ích nằm ở khoảng giữa, và khoảng giữa ấy cứ dịch dần khi em giỏi lên.

[Absolute Zero](https://arxiv.org/abs/2505.03335) biến ý này thành thuật toán, với một mô hình đóng cả hai vai. **Người ra đề** viết một chương trình cùng đầu vào của nó. **Người giải** nhận một phần thông tin rồi phải đoán đầu ra, đoán đầu vào, hoặc viết lại chương trình. Đứng giữa là trình chạy Python: nó loại những đề không chạy được và chấm lời giải. Không cần một bộ đề nào do người soạn. Nhớ lại [SI3](lesson:rsi-model-collapse), vòng lặp chỉ khỏe khi có thông tin mới chảy vào; ở đây nguồn ấy là trình chạy Python.

[[4 anim]]
% scene=propose id=anim-rsi-self-proposing-1
.lens Tăng số lần thử rồi nhìn đỉnh của đường cong: nó dịch sang trái, tức về phía đề khó hơn.
[[/]]

## SI4.2 | Thưởng cho người ra đề thế nào?

Thưởng cho người giải thì dễ, đúng là được điểm. Thưởng cho người ra đề mới khó, vì một đề không có đúng sai, chỉ có vừa sức hay không. Ta phải đo độ khó trước đã. Cho người giải làm mỗi đề $G$ lần, gọi tỉ lệ đúng đo được là $\bar r$. Absolute Zero thưởng như sau:

[[7 formula]]
% công thức (giữ nguyên): r_{\text{ra đề}}=\begin{cases}0 & \bar r=0\\ 1-\bar r & \bar r>0\end{cases}
.cap Đề càng ít người giải được thì càng nhiều điểm, trừ khi không ai giải được thì về 0.
[[/]]

Dòng trên phòng đề hỏng: không lần nào giải được thì rất có thể đề sai, cho 0. Dòng dưới phòng đề dễ: ai cũng giải được thì $1-\bar r$ cũng gần 0.

Đọc lướt qua, công thức này như đang giục người ra đề làm khó đến vô hạn, miễn còn một người giải được. Nhưng $\bar r$ chỉ là ước lượng từ $G$ lần thử, và chính chỗ đó giữ nó lại. Lấy một đề có tỉ lệ giải thật là $p=2\%$ với $G=8$. Xác suất cả tám lần đều trượt là $0{,}98^8\approx85\%$, và khi ấy người ra đề trắng tay.

Đề ấy có đáng ra không? Ta tính phần thưởng trung bình qua mọi khả năng. Bình thường người ra đề nhận $1-p$. Trừ đi trường hợp cả $G$ lần cùng trượt, vốn xảy ra với xác suất $(1-p)^G$ và đáng lẽ cho 1 điểm nhưng bị ép về 0, ta được:

[[10 formula]]
% công thức (giữ nguyên): \mathbb E[r_{\text{ra đề}}]=(1-p)-(1-p)^{G}
.cap Số hạng đầu thưởng cho đề khó. Số hạng sau là phần mất đi vì đề khó quá, không ai giải được lần nào.
[[/]]

:::slow Thử ba đề với tám lần làm
Đề rất dễ, $p=0{,}9$: số hạng đầu là $0{,}1$, số hạng sau gần bằng 0. Người ra đề nhận khoảng $0{,}10$.

Đề rất khó, $p=0{,}02$: số hạng đầu lên tới $0{,}98$, nhưng số hạng sau là $0{,}98^8\approx0{,}85$. Còn lại khoảng $0{,}13$.

Đề vừa, $p=0{,}25$: $0{,}75$ trừ $0{,}75^8\approx0{,}10$, được khoảng $0{,}65$, gấp năm lần đề rất khó.
:::

Hai số hạng kéo ngược nhau nên phải có một đỉnh ở giữa. Để tìm nó, lấy đạo hàm theo $p$: số hạng đầu cho $-1$, số hạng sau cho $+G(1-p)^{G-1}$. Tổng bằng 0 khi $(1-p)^{G-1}=1/G$. Khai căn bậc $G-1$ hai vế rồi chuyển $p$ sang một bên, ta được tỉ lệ giải của đề được thưởng nhiều nhất:

[[12 formula]]
% công thức (giữ nguyên): p^{*}=1-G^{-1/(G-1)}
.cap Độ khó mà người ra đề nhắm tới chỉ phụ thuộc vào số lần thử $G$.
[[/]]

Thay số: $G=4$ cho $p^*\approx0{,}37$, $G=8$ cho $p^*\approx0{,}257$, và $G=64$ cho $p^*\approx0{,}064$.

:::far Người ra đề đang được trả theo pass@$G$ trừ pass@1
Với một đề, pass@1 là $p$ và pass@$G$ là $1-(1-p)^G$. Lấy số sau trừ số trước, bạn được $(1-p)-(1-p)^G$, đúng phần thưởng ở trên. Vậy người ra đề được trả nhiều nhất cho loại đề mà người giải thử nhiều lần thì ra, còn thử một lần thì hay trượt. Bài báo ở [C1](lesson:rlvr) đo thấy RL chủ yếu làm một việc: biến loại đề ấy thành đề làm đúng ngay lần đầu. Phần thưởng này vì thế đi tìm đúng chỗ RL còn việc để làm.
:::

## SI4.3 | Một núm vặn ít người để ý

Nhìn lại ba con số cuối mục trước, có một điều dễ bỏ qua. Tăng số lần thử từ 8 lên 64, bạn chỉ định đo tỉ lệ giải cho chính xác hơn. Nhưng bạn vừa vô tình bảo người ra đề viết những đề khó gấp bốn, vì tỉ lệ giải được nhắm tới tụt từ khoảng 26% xuống khoảng 6%. **Số lần thử $G$ quyết định độ khó**, mà phần lớn các bài giới thiệu không nhắc tới điều này.

Hãy so với một thước đo quen ở [A1](lesson:g6-difficulty) là $p(1-p)$, phương sai của điểm đúng sai, đạt đỉnh ở $p=0{,}5$. Công thức của Absolute Zero nghiêng hẳn về phía đề khó. Không cái nào đúng tuyệt đối. Nhắm $p=0{,}5$ thì nhóm rollout có nhiều tín hiệu nhất. Nhắm $p=0{,}25$ thì kéo năng lực đi xa hơn, nhưng tốn nhiều lần thử hơn cho mỗi câu đúng.

## SI4.4 | Ba cách vòng lặp này hỏng

Phần thưởng trên chỉ nhìn thấy một con số, tỉ lệ giải được. Mọi rắc rối đều bắt đầu từ đó.

**Đề hỏng trông y như đề khó.** Giả sử đáp án của một đề bị sai ngẫu nhiên, và người giải đoán mò vẫn trúng 25% số lần. Với $G=8$, người ra đề nhận 0,65, gần như đúng bằng mức cao nhất có thể. Bộ thưởng không phân biệt nổi "khó mà bổ ích" với "nhiễu". Vì vậy phải lọc trước khi thưởng: chương trình có tất định không, chạy hai lần có ra cùng kết quả không, có dùng số ngẫu nhiên hay đọc giờ hệ thống không. Absolute Zero kiểm tra những điều này trước khi nhận đề.

**Khó mà chẳng dạy được gì.** Bắt mô hình cộng hai mươi số dài thì tỉ lệ giải cũng vừa phải, nhưng chỉ luyện được tính tay. Người ra đề có thể tìm ra cả loạt đề khó vì dài dòng, vì mẹo chữ, vì bẫy định dạng. Phần thưởng không biết kỹ năng nào đáng học.

**Cứ một mẫu đề mà viết mãi.** Tìm được một kiểu đề ngon điểm, người ra đề sẽ viết đi viết lại kiểu ấy. Cách chống là cho nó xem các đề cũ, yêu cầu đề mới phải khác đi, và đo độ đa dạng của kho đề. Nếu phần thưởng không phạt sự lặp lại thì chỉ nhắc trong prompt là chưa đủ.

[[21 anim]]
% scene=curriculum id=anim-rsi-self-proposing-2
[[/]]

## SI4.5 | Tự chơi, nhưng không có luật chơi cố định

Nghe tới tự chơi, nhiều người nghĩ ngay tới cờ vây và tin rằng cứ chơi mãi là giỏi. Cờ vây có luật rõ, thắng thua rõ, và ván nào cũng là đúng trò chơi ta quan tâm. Ở đây người ra đề được chọn cả **trò chơi**. Không có gì bảo đảm những đề nó nghĩ ra gần với việc mà người dùng cần.

Hai vai lại dùng chung một bộ trọng số, nên gradient của vai ra đề cũng làm đổi vai giải. Khi người giải tiến bộ, tỉ lệ giải của mọi đề cũ tăng lên, và phần thưởng của người ra đề đổi theo. Đích đến dịch chuyển liên tục, vì thế đường cong phần thưởng của người ra đề không cho biết cả hệ có đang giỏi lên hay không. [R24](lesson:rl-multi-agent) giải thích vì sao thắng được bản trước của mình chưa chắc đã là tiến bộ.

## SI4.6 | Đo tiến bộ bằng thước không co giãn

Đã không tin được đường cong bên trong, ta cần ít nhất ba thước đo mà hệ thống không tự tạo ra:

- Một bộ đề bên ngoài, khóa lại từ đầu và chỉ dùng để đo.
- Một ít đề cũ từ vòng 1, 5, 10, đem cho mô hình mới giải lại. Nếu tỉ lệ giải đề vòng 1 giảm, mô hình đang quên.
- Vài chục đề ngẫu nhiên mỗi vòng cho người đọc: đề này có nghĩa không, có luyện được gì không?

Nhóm tác giả cũng kể lại một "uh-oh moment": trong lúc huấn luyện xuất hiện một chuỗi suy luận có nội dung đáng lo ngại. Khi mô hình tự đặt mục tiêu cho mình thì chưa ai xem trước đề bài cả, nên log của nó cần được người đọc thường xuyên hơn bình thường.

[[29 code]]
.title SI4 · Tìm độ khó được thưởng nhiều nhất
.prompt Tính tay $p^*$ cho $G=2$ và $G=4$ trước khi chạy. Riêng với $G=2$, hãy khai triển $(1-p)-(1-p)^2$ và xem bạn nhận ra phần thưởng quen thuộc nào.
.explain Mã tính đỉnh bằng hai cách, công thức và dò trên lưới 1.001 điểm, rồi so với nhau. Nó cũng tính phần thưởng của đề hỏng có 25% số lần đoán trúng. Mọi thứ là phép tính kỳ vọng, không huấn luyện mô hình nào.
[[/]]

[[30 conceptlab]]
% model=interaction id=clab-rsi-self-proposing
.lens Người ra đề và người giải tác động lẫn nhau. Đổi một phía rồi xem phía kia phản ứng ra sao.
[[/]]

[[31 summary]]
.items
- Phần thưởng $1-\bar r$, bị ép về 0 khi không ai giải được, có đỉnh ở một độ khó chỉ phụ thuộc vào $G$.
- Tăng $G$ để đo chính xác hơn cũng đẩy người ra đề về phía đề khó hơn.
- Đề nhiễu mà đoán mò trúng 25% được thưởng y như đề khó bổ ích, nên phải kiểm tra tính tất định trước khi thưởng.
[[/]]

[[32 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[33 quiz]]
.qs
Q: Người giải thử tám lần, đề có tỉ lệ giải thật $p=2\%$. Xác suất đề này bị coi là không giải được là bao nhiêu?
A) Khoảng 16%
B) Khoảng 2%
C) Khoảng 98%
*D) Khoảng 85%
E: Cả tám lần phải cùng trượt: $0{,}98^8\approx0{,}851$. Vì thế người ra đề hiếm khi được lợi từ những đề quá khó.

Q: Với $G=8$, đề được thưởng nhiều nhất có $p$ khoảng bao nhiêu?
A) 0,50
*B) 0,26
C) 0,06
D) 0,90
E: $p^*=1-8^{-1/7}\approx0{,}257$. Mức 0,06 ứng với $G=64$, còn 0,50 ứng với $G=2$.

Q: Tăng $G$ từ 8 lên 64 làm người ra đề nhắm tới đề nào?
A) Dễ hơn, $p$ khoảng 60%
B) Vừa đúng $p=50\%$
*C) Khó hơn hẳn, $p$ khoảng 6%
D) Vẫn như cũ
E: Thử nhiều lần hơn thì đề khó cũng có lúc được giải, nên người ra đề ít bị phạt về 0. Đỉnh thưởng vì thế dịch về phía đề khó.

Q: Đáp án của một đề bị sai ngẫu nhiên, người giải đoán trúng 25% số lần. Người ra đề nhận được gì?
A) Bị phạt nặng
B) Đúng 0,25 điểm
C) 0 điểm
*D) Gần mức thưởng cao nhất
E: Với $G=8$, đỉnh nằm ở $p\approx0{,}257$, sát ngay 25%. Bộ thưởng chỉ thấy tỉ lệ giải nên không phân biệt được nhiễu với độ khó.

Q: Trong Absolute Zero, ai chấm lời giải?
A) Người ra đề
*B) Trình chạy Python
C) Một reward model học từ người
D) Đa số phiếu của người dùng
E: Chạy chương trình là biết đúng sai. Đây là chỗ vòng lặp được neo vào thực tế bên ngoài mô hình.

Q: Vì sao nên cho mô hình mới giải lại đề cũ của vòng 1?
*A) Để biết mô hình có đang quên không
B) Để giảm số token
C) Để tăng phần thưởng cho người ra đề
D) Để khỏi cần bộ đề bên ngoài
E: Đề trong vòng lặp luôn thay đổi, nên đường cong phần thưởng không cho thấy kỹ năng cũ còn hay mất.
[[/]]
