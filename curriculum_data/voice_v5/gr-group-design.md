@lesson gr-group-design | GR1 | Nhóm GRPO từ đầu: Kích thước Nhóm, Tín hiệu Kỳ vọng & Chi phí Lấy mẫu
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.p.p.h3.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.p.h3.p.quiz
@title
Một nhóm GRPO nên có bao nhiêu câu trả lời?
@short
Cỡ nhóm, tín hiệu và chi phí
@lede
Bạn đủ tiền sinh 400 câu trả lời. Nên chia thành 200 nhóm hai câu hay 100 nhóm bốn câu? Nhóm lớn dễ có cả câu đúng lẫn câu sai hơn, nhưng bạn lại có ít nhóm hơn. Ta sẽ tính xem được mất ra sao.
@studio
- Hai đội cùng tuyên bố "chỉ giữ nhóm có cả đúng lẫn sai". Đội một rút đề mới mỗi lần thử, đội hai thử lại đúng đề cũ cho tới khi được. Giải thích vì sao dữ liệu huấn luyện của họ khác nhau.
- Không nhìn bài, tự suy ra cập nhật kỳ vọng sau chuẩn hóa cho phần thưởng 0/1 với $G=2$ và $G=4$, tại $p=1/2$.
- Thiết kế một thí nghiệm so hai cỡ nhóm với cùng số token. Bạn sẽ kiểm tra bộ chấm bằng cách nào, và tách kết quả theo những nhóm đề nào?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why GRPO chỉ học được từ phần thưởng khi các câu trong nhóm khác điểm nhau. Cỡ nhóm $G$ quyết định chuyện đó xảy ra thường xuyên tới đâu, và cũng quyết định bạn còn đủ tiền cho bao nhiêu đề. Bài này cho bạn cách tính cả hai bằng tay.
.learn
- Tính xác suất một nhóm có cả đúng lẫn sai, rồi tính cập nhật kỳ vọng sau khi chuẩn hóa.
- Cân cỡ nhóm với số đề trong cùng một ngân sách.
- Phân biệt rút đề mới, thử lại đề cũ, và trường hợp các câu trong nhóm phụ thuộc nhau.
.pre Bài 2 về loss của GRPO, PB2 về kỳ vọng và ước lượng, PG3 về trung bình nhóm và nhóm đồng điểm. VR5 sẽ áp dụng vào một lần chạy đầy đủ.
.next GR2 xét công trạng ở từng đoạn của lời giải; GR3 ghi lại thống kê nhóm khi truy vết một lần cập nhật.
[[/]]

## GR1.1 | Có tín hiệu hay không, và tín hiệu mạnh bao nhiêu

Nhắc lại cách GRPO làm việc: lấy $G$ câu trả lời cho cùng một prompt, chấm từng câu, rồi dùng trung bình và độ lệch chuẩn của nhóm để quyết định đẩy câu nào lên, kéo câu nào xuống. Ở đây có hai câu hỏi nghe na ná nhau. Một nhóm có cho tín hiệu khác 0 không? Và tính trung bình qua rất nhiều nhóm, mô hình được đẩy theo hướng nào, mạnh bao nhiêu? [PG3](lesson:pg-group-statistics) đã bàn về baseline, độ lệch chuẩn và nhóm đồng điểm. Hôm nay ta tính ra số cho cả hai câu hỏi.

Để tính được hết, ta thu nhỏ bài toán. Mô hình chỉ có một quyết định: trả lời đúng ($R=1$) với xác suất $p=\operatorname{sigmoid}(z)$, hoặc sai ($R=0$). Phần thưởng chính là $R$. Ta lấy $G$ lần độc lập, bỏ qua độ dài, KL, phép cắt và $\epsilon$, dùng độ lệch chuẩn tổng thể, và quy ước nhóm đồng điểm có advantage bằng 0.

Gọi một nhóm là "hỗn hợp" nếu nó có cả câu đúng lẫn câu sai. Xác suất cả nhóm cùng đúng là $p^G$, cùng sai là $(1-p)^G$, vậy xác suất nhóm hỗn hợp là $1-p^G-(1-p)^G$. Với $G=2$, biểu thức rút về $2p(1-p)$, đúng xác suất gặp một "cặp có ích" ở [PO2](lesson:po-online-iterative). DPO hay GRPO thì cũng cần một câu hơn và một câu kém mới có gì để học.

Vậy là xong câu hỏi thứ nhất. Câu hỏi thứ hai cần thêm một chút công.

[[5 anim]]
% scene=groupadv id=anim-gr-group-design-1
.lens Đổi số câu đúng trong nhóm. Với những giá trị nào thì tín hiệu biến mất hoàn toàn?
[[/]]

[[6 conceptlab]]
% model=bestofn id=gr-group-design-lab-1
.lens Tăng số lần thử rồi hạ phần đề giải được. Thử bao nhiêu lần cũng không vượt được mức trần nào? Lab giả định các lần thử độc lập, điều mà mục GR1.5 sẽ xét lại.
[[/]]

## GR1.2 | Cộng hết mọi khả năng

Ta tính cho một nhóm trước, rồi mới lấy trung bình qua mọi nhóm. Gọi $K$ là số câu đúng trong nhóm và $q=K/G$ là tỉ lệ đúng. Điểm trong nhóm có trung bình $q$ và độ lệch chuẩn $\sqrt{q(1-q)}$, nên với nhóm hỗn hợp, advantage của câu thứ $i$ là $A_i=(R_i-q)/\sqrt{q(1-q)}$. Đạo hàm của log-xác suất theo $z$ bằng $1-p$ khi câu đúng và $-p$ khi câu sai, viết gọn là $R_i-p$.

Cập nhật của nhóm là trung bình của $A_i(R_i-p)$. Vì các $A_i$ cộng lại bằng 0, phần $-p$ biến mất, chỉ còn trung bình của $A_iR_i$. Chỉ những câu đúng góp vào đó: chúng chiếm tỉ lệ $q$, mỗi câu có advantage $(1-q)/\sqrt{q(1-q)}$. Nhân hai số ấy ta được $\sqrt{q(1-q)}$, tức là mỗi nhóm đóng góp đúng bằng độ lệch chuẩn của điểm trong nó.

Việc còn lại là lấy trung bình theo số câu đúng $K$, vốn tuân theo phân phối nhị thức. Hai đầu $K=0$ và $K=G$ đóng góp 0 nên tổng chạy từ 1 tới $G-1$. Ta gọi kết quả là $g_{\mathrm{std}}$, cập nhật kỳ vọng khi dùng điểm đã chuẩn hóa trong nhóm:

$$g_{\mathrm{std}}(p,G)=\sum_{k=1}^{G-1}{G\choose k}p^k(1-p)^{G-k}\sqrt{(k/G)(1-k/G)}.$$

Thay $p=1/2$, $G=4$. Có đúng một câu đúng hoặc đúng ba câu đúng: mỗi trường hợp có xác suất $1/4$ và đóng góp $\sqrt3/4$. Có hai câu đúng: xác suất $3/8$, đóng góp $1/2$. Cộng lại được $\sqrt3/8+3/16\approx0{,}4040$. Để so sánh, gradient của phần thưởng kỳ vọng khi không chuẩn hóa là $p(1-p)=0{,}25$. Còn với $G=2$, công thức lại cho đúng $p(1-p)$.

:::slow Chạy công thức với nhóm hai câu
Với $G=2$, tổng chỉ còn một số hạng, $k=1$: một câu đúng, một câu sai. Chuyện đó xảy ra theo hai thứ tự, mỗi thứ tự có xác suất $p(1-p)$. Khi ấy $q=1/2$, nên nhóm đóng góp $\sqrt{1/2\times1/2}=1/2$. Nhân lại: $2p(1-p)\times1/2=p(1-p)$. Các nhóm đồng điểm đóng góp 0, nhưng vẫn được đếm khi lấy trung bình.
:::

Trong bài toán một tham số này, chuẩn hóa chỉ đổi độ lớn chứ không đổi hướng. Đừng mang nhận xét ấy sang mạng nhiều tham số: [PG3](lesson:pg-group-statistics) có ví dụ ba mức thưởng mà hướng cũng đổi.

Có thêm một chỗ hay làm hai người cãi nhau. Nếu chỉ tính trên các nhóm hỗn hợp, trung bình là $0{,}4040/0{,}875\approx0{,}4617$. Nếu tính trên mọi nhóm đã sinh thì là $0{,}4040$. Cả hai đều đúng, chỉ khác câu hỏi. Khi huấn luyện với nhiều đề, nhóm đồng điểm vốn góp gradient bằng 0, nên bỏ nó không đổi hướng đi trong một batch. Cái đổi là mẫu số: batch nào bị bỏ nhiều nhóm thì cả bước đi được phóng to, nên qua nhiều batch các đề không còn nặng như nhau, và sức nặng tương đối của KL hay các loss phụ cũng đổi theo.

## GR1.3 | Trở lại với 400 câu trả lời

Với $p=0{,}5$, nhóm hai câu có xác suất hỗn hợp $0{,}5$, nhóm bốn câu là $0{,}875$. Nhìn vậy thì nhóm bốn thắng rõ. Nhưng hãy tính trên cùng 400 lượt sinh, với các đề khó như nhau. Cỡ 2 cho 200 nhóm, kỳ vọng 100 nhóm hỗn hợp. Cỡ 4 cho 100 nhóm, kỳ vọng $87{,}5$ nhóm hỗn hợp. Từng đề dễ có tín hiệu hơn, còn tổng số nhóm có tín hiệu lại ít đi. Dù vậy đừng chọn $G$ chỉ dựa vào con số này, vì độ nhiễu của gradient, số đề khác nhau được ghé và độ dài câu trả lời cũng đổi theo $G$.

Nhiều hệ thống tìm cách khác: thấy nhóm đồng điểm thì bỏ và lấy lại, gọi là "lấy mẫu động". Cái tên ấy che hai cơ chế khác nhau. Gọi $D(x)$ là phân phối đề và $a(x)$ là xác suất một nhóm của đề $x$ được giữ.

- **Mỗi lần thử rút một đề mới.** Đề được giữ lại có phân phối tỉ lệ với $D(x)a(x)$. Đề quá dễ hoặc quá khó dần vắng mặt.
- **Chọn sẵn danh sách đề, thử lại từng đề tới khi được.** Nếu $a(x)>0$ và không giới hạn số lần, đề nào cũng giữ được chỗ, nhưng trung bình cần $1/a(x)$ lần thử. Đề càng khó có tín hiệu càng ngốn tiền.

Nếu chỉ cho phép tối đa $M$ lần thử độc lập, xác suất một đề lấp được chỗ của mình là $1-(1-a(x))^M$. Vậy khi đọc "chúng tôi dùng lấy mẫu động", hãy hỏi ngay: động theo kiểu nào?

[[15 anim]]
% scene=curriculum id=anim-gr-group-design-2
.lens Đề có tỉ lệ đúng quanh một nửa cho nhiều tín hiệu nhất. Nếu chỉ giữ các nhóm hỗn hợp, loại đề nào sẽ dần biến mất khỏi dữ liệu?
[[/]]

:::far Lọc nhóm cũng là rejection sampling
Rút một đề, sinh một nhóm, giữ lại với xác suất $a(x)$: đó là phép bốc rồi vứt bớt ở [MC2](lesson:mc-hard-targets). Ở MC2, ta chủ động chọn xác suất giữ để thu được đúng phân phối đích. Còn ở đây chẳng ai chọn cả. Chính policy hiện tại quyết định $a(x)$, nên phân phối đề bạn học đổi theo từng bước huấn luyện. Con số $1/a(x)$ lần thử cũng là kỳ vọng của phân phối Geometric ở M1.
:::

## GR1.4 | Một câu đúng hiếm hoi được khen mạnh tới đâu?

Giả sử cả nhóm chỉ có đúng một câu đúng, tức $q=1/G$. Thay vào công thức, câu đúng ấy nhận advantage $\sqrt{G-1}$, mỗi câu sai nhận $-1/\sqrt{G-1}$. Nếu ngược lại chỉ có một câu sai, các con số đổi vai và đổi dấu. Nhóm càng lớn, câu hiếm càng nhận hệ số cao. Nhìn log thấy advantage lớn vọt lên, bạn dễ lo gradient bùng nổ. Nhưng hệ số ấy còn bị chia cho $G$ khi lấy trung bình nhóm, rồi nhân với gradient của log-xác suất. Advantage lớn nhất trong batch vì thế không cho biết gradient dài bao nhiêu hay chỉ về đâu.

Khi cân nhắc cỡ nhóm, hãy ghi ít nhất bốn thứ: tỉ lệ nhóm hỗn hợp, đóng góp ước lượng của mỗi nhóm, số đề khác nhau, và số token đã sinh. Bốn số này canh chừng lẫn nhau. Chẳng hạn một hệ thống giữ được tỉ lệ hỗn hợp rất đẹp nhờ thử lại liên tục ở đề khó, và cái giá hiện ra ở số đề khác nhau tụt xuống.

Nếu có điều kiện, hãy lấy nhiều nhóm độc lập cho cùng một đề để đo độ dao động giữa các nhóm, và để riêng một tập đề mới để đo khả năng áp dụng sang chỗ khác. Khi các nhóm có độ dài rất khác nhau, tách thêm kết quả theo độ dài, dùng cùng kiểu trung bình đã chọn ở PG5.

## GR1.5 | Cùng tỉ lệ đúng, khác hẳn số nhóm hỗn hợp

Từ đầu tới giờ ta giả định các câu trong nhóm độc lập. PG3.8 đã cho thấy trường hợp hỏng hẳn: hai câu luôn giống hệt nhau thì advantage luôn bằng 0. Ngoài đời, sự phụ thuộc thường nhẹ hơn và khó thấy hơn.

Xét hai hệ thống cùng có tỉ lệ đúng $0{,}5$. Hệ thứ nhất tung đồng xu riêng cho từng câu. Hệ thứ hai tung một đồng xu chung cho cả nhóm: ngửa thì mọi câu có $p=0{,}2$, sấp thì mọi câu có $p=0{,}8$, sau đó từng câu mới lấy độc lập. Với $G=4$, hệ thứ nhất có tỉ lệ hỗn hợp $0{,}875$. Hệ thứ hai chỉ có $1-0{,}2^4-0{,}8^4=0{,}5888$ (hai mặt đồng xu cho cùng kết quả), vì cả nhóm bị kéo về cùng một phía.

Đồng xu chung trong một hệ thống thật có thể là một cách diễn đạt đề, một đoạn mở đầu dùng chung, hay một phần của môi trường được giữ nguyên. Ngược lại, thấy nhiều câu giống hệt nhau thì chưa kết luận được là chúng phụ thuộc: một mô hình rất tự tin cũng lặp lại chính mình khi lấy mẫu độc lập.

Log nên lưu mã đề, cách đặt seed cho từng mẫu, chiến lược lấy mẫu, phần mở đầu dùng chung, luật thử lại, phiên bản bộ chấm và checkpoint. Đếm riêng nhóm toàn đúng, toàn sai, hỗn hợp và không hợp lệ, kèm tổng số lần thử.

Cũng đừng vội mừng khi thấy nhiều nhóm hỗn hợp. Nếu mọi câu đều sai mà bộ chấm cho qua nhầm với tỉ lệ $0{,}1$, bạn vẫn có nhóm hỗn hợp, và mô hình đang học từ lỗi của bộ chấm. Kiểm tra bộ chấm như ở [VR2](lesson:vr-verifiers) giúp phân biệt "điểm khác nhau" với "chất lượng khác nhau". Lab bên dưới tính lại toàn bộ con số trong bài.

[[22 code]]
.title GR1 · 400 câu trả lời, hai cách chia nhóm
.prompt Trước khi chạy, tính tay cho $p=0{,}5$: tỉ lệ nhóm hỗn hợp, cập nhật kỳ vọng và số nhóm hỗn hợp trên 400 lượt sinh, với $G=2$ rồi $G=4$. Sau đó đổi $p$ thành $0{,}9$. Cỡ nhóm nào được lợi hơn khi đề trở nên quá dễ?
.explain Kết quả với $G=2$ là $0{,}5$; $0{,}25$; 100 nhóm. Với $G=4$ là $0{,}875$; $0{,}4040$; $87{,}5$ nhóm. Dòng cuối là trường hợp đồng xu chung, $0{,}5888$. Mọi số đều được tính chính xác bằng cách cộng hết các khả năng, không có lấy mẫu ngẫu nhiên.
[[/]]

[[23 summary]]
.items
- Xác suất nhóm có tín hiệu và độ lớn của cập nhật kỳ vọng là hai con số khác nhau. Hãy báo cả hai.
- Tăng $G$ làm từng đề dễ có tín hiệu hơn, nhưng cùng ngân sách thì bạn ghé được ít đề hơn.
- Cách thử lại, sự phụ thuộc giữa các câu và lỗi của bộ chấm đều đổi phân phối điểm trong nhóm, dù tỉ lệ đúng trung bình vẫn thế.
[[/]]

[[24 reflist]]
[[/]]

## GR1.6 | Dùng chung mẻ câu trả lời, hay mỗi tín hiệu một mẻ?

Khi vừa học từ teacher vừa học từ phần thưởng, bạn có hai cách sắp xếp. Cách một chấm cả hai tín hiệu trên cùng những câu trả lời. Cách hai lấy hai mẻ riêng. Chúng khác nhau về sự phụ thuộc giữa hai tín hiệu, về chi phí gọi teacher, và về những trạng thái được ghé. Một công thức như $A_{\text{OPD}}+\alpha A_{\text{ORM}}$, tức hệ số từ teacher cộng $\alpha$ lần hệ số từ bộ chấm kết quả, không nói tác giả đã chọn cách nào, và số câu mỗi prompt ở một giai đoạn khác của bài báo cũng không cho phép ta đoán.

[Chương 7](lesson:mimo) tách rõ điều GLM đã báo cáo về $G=1$ với những điều chưa biết trong cách trộn của MiMo. [CS1](lesson:cs-ablation-design) phân biệt so sánh trên mẻ dữ liệu cố định với tác động của cả quy trình chạy thật. Để biết "cùng ngân sách" nghĩa là gì, hãy lưu số đề khác nhau, số câu mỗi nhóm, số token đã sinh và số lần gọi bộ chấm.

## GR1.7 | Nhóm một câu có học được gì không?

Theo GRPO thì không: trung bình của nhóm một câu là chính nó, nên $r_i$ trừ trung bình bằng 0. Vậy mà có hệ thống OPD vẫn chạy với $G=1$, và PG3.9 đã nói lý do. Tín hiệu của OPD đến từ teacher, $\log q_{\text{teacher}}(y_t\mid s_t)-\log p_{\text{student}}(y_t\mid s_t)$, tính được ngay trên từng token mà không cần câu nào khác để so. Tính chất "một câu thì hết tín hiệu" thuộc về cách trừ trung bình nhóm, không thuộc về mọi thuật toán có sinh mẫu.

Lấy hai cách chia: 128 prompt với $G=4$, và 512 prompt với $G=1$. Cả hai đều tốn 512 câu trả lời. Cách sau ghé nhiều đề hơn và không có các câu cùng đề phụ thuộc nhau; việc xếp lịch cũng khác. Cùng số câu chưa phải cùng số token, vì chi phí cho teacher chấm còn tùy độ dài prompt và câu trả lời. [Chương 8](lesson:nemotron) ghi lại đúng hai cấu hình mà báo cáo đã nêu, còn [NE1](lesson:ne-efficiency) cho bạn các trục chi phí để so riêng độ đa dạng của mẫu, số lần cập nhật và công của teacher.

[[30 quiz]]
.qs
Q: Nhóm $G$ câu có $K$ câu đúng, $q=K/G$, và là nhóm hỗn hợp. Trong bài toán một tham số của bài, nhóm này đóng góp bao nhiêu vào cập nhật?
A) $\sqrt{(1-q)/q}$
B) $p(1-p)$
*C) $\sqrt{q(1-q)}$
D) $q(1-q)$
>A) Đó là advantage của riêng một câu đúng. Các câu đúng chỉ chiếm tỉ lệ $q$ trong nhóm, nên bạn còn phải nhân thêm $q$.
>B) Số này là gradient khi không chuẩn hóa, tính theo xác suất $p$ của mô hình. Đề hỏi một nhóm đã có sẵn $K$ câu đúng, nên kết quả phải viết theo $q$.
>D) Bạn dừng ở phương sai của điểm trong nhóm. Advantage đã chia cho độ lệch chuẩn, nên còn phải chia cho $\sqrt{q(1-q)}$.
E: Các $A_i$ cộng lại bằng 0 nên chỉ còn trung bình của $A_iR_i$, bằng $q(1-q)/\sqrt{q(1-q)}$. Biểu thức $\sqrt{(1-q)/q}$ là advantage của một câu đúng, chưa nhân với tỉ lệ $q$ các câu đúng. Còn $p(1-p)$ là gradient kỳ vọng khi không chuẩn hóa.
S: GR1.2

Q: Với $p=0{,}5$ và $G=4$, xác suất nhóm hỗn hợp là $0{,}875$. Từ 400 lượt sinh, bạn kỳ vọng bao nhiêu nhóm hỗn hợp?
A) $350$
*B) $87{,}5$
C) $100$
D) $12{,}5$
>A) Bạn đã nhân $0{,}875$ với số câu trả lời. Xác suất ấy tính cho một nhóm, mà mỗi nhóm dùng hết bốn câu.
>C) 100 là tổng số nhóm bốn câu. Trong đó vẫn có vài nhóm toàn đúng hoặc toàn sai.
>D) Đây là số nhóm đồng điểm, tức phần còn lại sau khi bỏ các nhóm hỗn hợp.
E: 400 lượt sinh chỉ tạo ra 100 nhóm, rồi mới nhân với $0{,}875$. Ra 350 là do nhân thẳng vào số câu trả lời. Còn $12{,}5$ là số nhóm đồng điểm.
S: GR1.3

Q: Tỉ lệ đúng chung vẫn là $0{,}5$, nhưng mỗi nhóm dùng chung một chế độ có $p=0{,}2$ hoặc $p=0{,}8$. Với $G=4$, tỉ lệ nhóm hỗn hợp là bao nhiêu?
A) $0{,}8750$
B) $0{,}4112$
C) $0{,}9375$
*D) $0{,}5888$
>A) Bạn lấy $p$ trung bình bằng $0{,}5$ rồi mới tính. Nhưng không nhóm nào sống ở mức $0{,}5$: cả bốn câu cùng chịu $0{,}2$, hoặc cùng chịu $0{,}8$.
>B) $0{,}2^4+0{,}8^4=0{,}4112$ là xác suất cả nhóm cùng điểm. Nhóm hỗn hợp là phần ngược lại.
>C) Bạn tính $1-0{,}5^4$, tức mới trừ một kiểu đồng điểm. Nhóm toàn đúng và nhóm toàn sai đều phải trừ, và $p$ của nhóm cũng không phải $0{,}5$.
E: Tính trong từng chế độ rồi lấy trung bình: cả hai đều cho $1-0{,}2^4-0{,}8^4$. Lấy $p$ trung bình bằng $0{,}5$ rồi mới tính sẽ ra $0{,}875$, tức là coi các câu độc lập. Ở đây các câu nghiêng về cùng một phía nên nhóm dễ đồng điểm hơn.
S: GR1.5

Q: Mỗi lần thử rút một đề $x$ mới từ $D$ rồi giữ lại với xác suất $a(x)$. Các đề được giữ có phân phối thế nào?
*A) Tỉ lệ với $D(x)a(x)$
B) Vẫn đúng bằng $D(x)$
C) Tỉ lệ với riêng $a(x)$
D) Tỉ lệ với $D(x)/a(x)$
>B) Điều này đúng khi bạn bám lấy một đề và thử tới khi được. Ở đây trượt là đổi đề, nên đề khó giữ cứ mất chỗ dần.
>C) Bạn quên bước đầu: đề phải được rút trúng đã. Một đề rất hiếm trong $D$ thì dễ giữ tới đâu cũng ít khi có mặt.
>D) $1/a(x)$ là số lần thử trung bình khi bám lấy một đề, tức là chi phí. Còn ở đây, đề có $a(x)$ nhỏ phải xuất hiện ít đi, không phải nhiều lên.
E: Để có mặt, một đề phải vừa được rút trúng vừa được giữ, nên hai xác suất nhân với nhau. Đề ít khi cho nhóm hỗn hợp sẽ dần vắng mặt. Phân phối $D(x)$ chỉ được giữ nguyên khi bạn chọn sẵn danh sách đề và thử lại từng đề tới khi được.
S: GR1.3
[[/]]
