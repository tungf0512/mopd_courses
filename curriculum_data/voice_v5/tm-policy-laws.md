@lesson tm-policy-laws | TM1 | Train–Inference Mismatch từ Các Laws: Behavior, Proximal, Current & Prefix Correction
@sig frameworkmap.meaning.h3.p.p.formula.p.anim.conceptlab.h3.p.p.p.h3.p.formula.p.anim.h3.p.p.h3.p.p.p.code.summary.reflist.h3.p.quiz
@title
Xác suất này là của ai? Bốn policy trong một lần cập nhật
@short
Bốn policy và tỉ số của tiền tố
@lede
Trong mã có một biến tên `old_logprobs`. "Old" ở đây là mô hình đã sinh câu, hay là mốc cũ của máy huấn luyện? Hai người trong cùng một nhóm có thể trả lời khác nhau, và loss vẫn chạy như không có chuyện gì.
@studio
- Giải thích cho một bạn mới vào nhóm: vì sao cùng một biến `old_logprobs` lại có thể mang nghĩa khác nhau ở hai thư viện, và nhầm thì hỏng chỗ nào.
- Với cây hai bước trong bài, tự tính lại hai trung bình $0{,}5$ và $0{,}75$. Sau đó đổi xác suất nhánh L của $b$ thành $0{,}4$ và làm lại.
- Một câu trả lời có nửa đầu do trọng số cũ sinh, nửa sau do trọng số mới sinh, lấy mẫu top-k, và loss còn có KL tới mô hình tham chiếu. Hãy lập bảng ghi rõ mỗi xác suất là của ai.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Trong RL và OPD, ta liên tục chia xác suất này cho xác suất kia. Viết đúng phép chia thì dễ, biết hai con số đến từ mô hình nào mới khó. Bài này tập cho bạn hỏi nguồn gốc của từng xác suất, để biết một phép nhân trọng số đang sửa token, sửa tiền tố, hay sửa cả câu.
.learn
- Phân biệt phân phối đã sinh dữ liệu, mốc cũ, mô hình đang học, và teacher hoặc mô hình tham chiếu.
- Tách tỉ số thành hai phần trước khi cắt ngưỡng, và nhận ra khi thiếu phần của tiền tố.
- Biết cần lưu gì về bộ lấy mẫu và phiên bản trọng số để tính lại được xác suất.
.pre Bài 5 về tỉ số $k$ của IcePop; F1 và PB2 về importance sampling; PG1 về mục tiêu của PPO; SD8 về log-xác suất lúc sinh.
.next TM2 về việc lọc token làm lệch trung bình, TM3 về cách tìm nguyên nhân trong hệ thống.
[[/]]

## TM1.1 | Bốn xác suất cho cùng một token

Bài 5 đã dùng ba chữ $b$, $o$, $p_\theta$. Giờ ta định nghĩa chúng cho chặt, và thêm một chữ thứ tư. Ta đứng ở một tiền tố $h$, tức prompt cộng những token đã viết, và nhìn token tiếp theo $a$. Có bốn xác suất đáng quan tâm:

- $b(a\mid h)$: phân phối đã **thật sự sinh ra** token này.
- $o(a\mid h)$: mốc cũ, được giữ cố định để đo xem mô hình đi xa tới đâu.
- $p_\theta(a\mid h)$: mô hình đang học.
- $q(a\mid h)$: teacher hoặc mô hình tham chiếu, tùy mục tiêu.

Rất dễ nhầm vì một checkpoint có thể đóng nhiều vai. Trong vòng PPO đơn giản, mô hình sinh câu cũng là mốc cũ, nên $b=o$ và chẳng ai cần phân biệt. Khi việc sinh câu và việc huấn luyện chạy song song, sự trùng hợp ấy mất đi. Các token trong cùng một câu còn có thể do những phiên bản khác nhau viết. Vì vậy, trước khi trừ hai log-xác suất, hãy kiểm tra chúng có cùng tiền tố không và mỗi số thuộc phiên bản nào.

Khi $b$ và $o$ khác nhau, ta tách phép chia thành hai chặng. $k=o/b$ sửa độ lệch có sẵn trong dữ liệu. $r=p_\theta/o$ đo mô hình đã rời mốc bao xa. Nhân lại, mốc $o$ triệt tiêu:

[[5 formula]]
% công thức (giữ nguyên): k_t=\frac{o(a_t|h_t)}{b(a_t|h_t)},\quad r_t=\frac{p_\theta(a_t|h_t)}{o(a_t|h_t)},\quad k_tr_t=\frac{p_\theta(a_t|h_t)}{b(a_t|h_t)}.
.cap Đi từ $b$ tới $o$, rồi từ $o$ tới $p_\theta$. Nhân hai chặng lại thì ra quãng đường đi thẳng.
[[/]]

Tỉ số giữa teacher và student không nằm trong hai chặng này. Nó là tín hiệu dạy. Và một mô hình tham chiếu đã đóng băng cũng không thay được cho $b$, dù cả hai cùng đứng yên.

Nhân lại vẫn ra một số, vậy mà ta vẫn phải tách, vì ở giữa có phép cắt ngưỡng của PPO. Lấy $b(A)=0{,}5$, $o(A)=0{,}6$, $p_\theta(A)=0{,}66$. Ta có $k=1{,}2$, $r=1{,}1$, tích là $1{,}32$. Với khoảng clip $[0{,}8;\,1{,}2]$, $r=1{,}1$ còn nằm trong. Nhưng tích $1{,}32$ đã vượt. Cắt $r$ rồi nhân $k$ cho $1{,}32$ khi $A=1$; cắt thẳng tích thì chỉ còn $1{,}2$. Đó là hai loss khác nhau.

Khi $k\ge0$ và được giữ cố định, bạn có thể đưa $k$ vào trong: $k\min(rA,\operatorname{clip}(r)A)=\min(krA,\,k\operatorname{clip}(r)A)$. Nhánh bị cắt là $k$ nhân $\operatorname{clip}(r)$, khác với $\operatorname{clip}(kr)$. Phép cắt sinh ra để giữ mô hình đừng rời mốc quá xa, nên nó chỉ nên nhìn vào $r$; đưa cả $kr$ vào thì độ lệch của hai máy cũng ăn mất một phần khoảng cho phép.

[[7 anim]]
% scene=versions id=anim-tm-policy-laws-1
.lens Trọng số đổi khi câu còn viết dở. Với mỗi token, hãy chỉ ra phải lấy $b$ từ phiên bản nào.
[[/]]

[[8 conceptlab]]
% model=prefix id=tm-policy-laws-lab-1
.lens Bật tắt phần hiệu chỉnh cho tiền tố. Khi chỉ sửa token hiện tại, trung bình còn mang dấu vết của $b$ ở chỗ nào?
[[/]]

## TM1.2 | Sửa đúng token mà vẫn sai trung bình

Gọi đúng tên rồi, ta kiểm tra xem $k$ sửa được tới đâu. Cố định một tiền tố $h$, rút token $a$ từ $b$. Gọi $f$ là đóng góp của token ấy vào trung bình cần tính, chẳng hạn advantage của nó. Nhân $k$ vào $f$, ta được trung bình theo $o$: $\mathbb E_b[kf]=\mathbb E_o[f]$, miễn là $b$ có thể rút ra mọi token mà $o$ dùng. Nhưng đẳng thức chỉ nói về token tại $h$, còn chuyện $h$ xuất hiện bao nhiêu lần trong dữ liệu thì vẫn do $b$ quyết định.

Một cây hai bước cho thấy rõ. Ở bước đầu, $b$ chọn nhánh L hoặc R với xác suất $1/2$ mỗi bên, còn $o$ chọn L với xác suất $3/4$ và R với $1/4$. Ở bước hai, cả hai đều tung đồng xu cân bằng để chọn hành động $0$ hoặc $1$. Cho $f=1$ nếu đang ở L và $f=0$ nếu đang ở R.

Ở bước hai, hai phân phối giống hệt nhau nên $k_2=1$. Không có gì để sửa, và $\mathbb E_b[k_2f]=1/2$. Nhưng trung bình đúng theo $o$ là $3/4$.

Chỗ thiếu nằm ở bước đầu. Tỉ số của nó là $k_1=1{,}5$ trên L và $0{,}5$ trên R. Nhân thêm vào: $\mathbb E_b[k_1k_2f]=\frac12\times1{,}5=3/4$. Khớp.

:::slow Đếm bằng $400$ câu
Để $b$ sinh $400$ câu: chừng $200$ câu vào L, $200$ câu vào R. Nếu $o$ là người sinh thì phải là $300$ và $100$. Ở bước hai mọi câu đều có $k_2=1$, nên đếm lại vẫn $200$ và $200$. Chỉ khi mỗi câu ở L được đếm $1{,}5$ lần và mỗi câu ở R được đếm nửa lần, ta mới có $300$ và $100$.
:::

Phép sửa ở bước hai hoàn toàn đúng, chỉ là nó sửa sai chỗ. Trong mô hình ngôn ngữ, trạng thái chính là các token đã viết, nên chuyện này xảy ra ngay từ token thứ hai. Cộng qua cả từ điển cũng không giúp: khi ấy $f(h)$ không còn phụ thuộc việc rút token hiện tại, nhưng tỉ số của các token trước vẫn cần, và những tiền tố chưa ai ghé vẫn chưa có dữ liệu. [OD1](lesson:od-sequence-gradients) đi tiếp khi chính phân phối các tiền tố cũng thay đổi theo tham số.

## TM1.3 | Nhân dồn tỉ số từ đầu câu

Cây hai bước chỉ cần nhân thêm một tỉ số. Với câu dài hơn, giả sử hai bên dùng cùng phân phối prompt, cùng môi trường, cùng quy tắc dừng và độ dài hữu hạn. Khi đó tỉ số xác suất của câu là tích tỉ số của từng bước. Nếu đóng góp $f_t$ chỉ nhìn vào những gì xảy ra tới bước $t$, ta chỉ cần nhân tới bước $t$. Các tỉ số phía sau có trung bình bằng $1$ dù đoạn trước ra sao, nên nhân vào chỉ thêm nhiễu.

[[15 formula]]
% công thức (giữ nguyên): W_{1:t}=\prod_{j=1}^{t}\frac{o(a_j|h_j)}{b(a_j|h_j)},\qquad \mathbb E_b[W_{1:t}f_t(h_t,a_t)]=\mathbb E_o[f_t(h_t,a_t)].
.cap Nhân tỉ số của mọi bước từ đầu câu tới bước $t$, ta đổi được cả tiền tố lẫn token hiện tại từ $b$ sang $o$.
[[/]]

Bạn đã gặp đúng công thức này ở R14 dưới tên PDIS: mỗi reward chỉ nhân các tỉ số tới lúc nó xảy ra. Ở đó hai policy là cũ và mới, ở đây là máy sinh câu và mốc của máy huấn luyện. Nếu $f_t$ còn chứa reward của các bước sau, bạn không được tùy tiện bỏ các tỉ số phía sau. Phải lập luận lại cho return hoặc cho hàm giá trị.

Đẳng thức này nói về **giá trị** của một trung bình, khi hai phân phối đã cố định, $b$ phủ hết $o$ và kỳ vọng tồn tại. Một bản cài đặt thật còn có clip, mặt nạ, chia theo độ dài và advantage tách khỏi gradient, mỗi thứ một ảnh hưởng, nên đừng suy từ đây ra rằng gradient của nó không chệch. Nếu công cụ hay môi trường của hai bên cũng khác nhau, tỉ số của mô hình thôi là chưa đủ. [R14](lesson:rl-evaluation) dành riêng cho việc đánh giá một policy bằng dữ liệu của policy khác.

Nhân dồn hàng trăm tỉ số còn có cái giá đã thấy ở [R22](lesson:rl-offpolicy): đúng về trung bình nhưng trọng số nổ rất nhanh. Đó là một lý do người ta hay chỉ sửa từng token, và chấp nhận rằng tiền tố vẫn thuộc về $b$.

[[17 anim]]
% scene=importance id=anim-tm-policy-laws-2
.lens Nhân nhiều tỉ số lại thì trọng số dễ chênh nhau rất xa. Đếm xem còn bao nhiêu mẫu thật sự có tiếng nói.
[[/]]

## TM1.4 | $b$ là phân phối sau khi đã nắn

Mọi đẳng thức ở trên đòi $b$ rút được những gì $o$ dùng. Điều kiện ấy hỏng dễ hơn bạn tưởng. Mô hình cho ba token xác suất $(0{,}6;\,0{,}3;\,0{,}1)$, và bạn lấy mẫu với top-2. Khi ghi $b$, nhiều người chép luôn ba số ấy. Nhưng thứ thật sự sinh ra dữ liệu là phân phối **sau** khi cắt, chia lại cho tổng $0{,}9$: $(2/3;\,1/3;\,0)$.

Nếu $o$ là phân phối gốc, tỉ số ở hai token còn lại đều bằng $0{,}9$, vì $0{,}6:\frac23=0{,}3:\frac13=0{,}9$. Trung bình của tỉ số theo $b$ cũng là $0{,}9$ thay vì $1$. Phần $0{,}1$ biến mất chính là token thứ ba. $b$ không bao giờ rút nó, nên không có cách đánh trọng số nào trên các mẫu đã có cho biết chuyện gì xảy ra với nó. Đây là thiếu dữ liệu, không phải sai số làm tròn.

Temperature, mặt nạ ngữ pháp, repetition penalty, hay trộn thêm teacher vào lúc sinh đều tạo ra một $b$ mới. Lưu log-xác suất gốc rất tiện để so hai máy. Nhưng khi chia để hiệu chỉnh, mẫu số phải là xác suất mà bộ lấy mẫu đã thật sự dùng. Cái tên `old_logprobs` không nói cho bạn biết nó là số nào. [SD8](lesson:sd-protocol) liệt kê những gì cần ghi khi lấy mẫu, còn [GR3](lesson:gr-update-audit) có bảng tỉ số cho một lần cập nhật.

## TM1.5 | Tỉ số lệch, nhưng lệch vì đâu?

Giả sử $k=o/b$ lớn bất thường. Riêng con số ấy không chỉ ra nguyên nhân, nên ta chèn thêm vài lần chấm ở giữa, như cách chèn mốc $o$ để tách $k$ khỏi $r$. Gọi $v$ là checkpoint đã sinh câu, $u$ là mốc cũ, $\theta$ là mô hình hiện tại. Trên cùng các mã token:

- Máy huấn luyện chấm bằng $v$, so với máy sinh câu dùng $v$ và cùng cách chấm: đây là lệch giữa **hai máy**.
- Máy huấn luyện chấm bằng $u$, so với bằng $v$: đây là lệch do **khác phiên bản**.
- Máy huấn luyện chấm bằng $\theta$, so với bằng $u$: đây là phần mô hình **đã học**.
- Xác suất gốc của máy sinh câu, so với xác suất sau temperature và top-k: đây là lệch do **cách lấy mẫu**.

Với câu được sinh thành nhiều đoạn, đoạn đầu có thể do $v_1$ viết, đoạn sau do $v_2$. Xác suất của cả câu dưới $b$ phải dùng đúng phiên bản ở từng bước. Ghi phiên bản cuối cho cả câu nghĩa là đang chia cho một quá trình chưa từng xảy ra. Hãy lưu ranh giới các đoạn, log-xác suất lúc sinh và lý do dừng. Còn nếu bạn chỉ sửa từng token trên các tiền tố có sẵn thì nói đúng như vậy, đừng gọi đó là hiệu chỉnh cả câu.

Sau bài này, bạn thử lập một phiếu tỉ số cho hệ thống của mình: tử số là ai, mẫu số là ai, checkpoint nào, lấy mẫu ra sao, tiền tố từ đâu, sửa ở mức nào, đại lượng nào tách khỏi gradient. Rồi trả lời ba câu: tỉ số này sửa cái gì, chỗ nào bị cắt ngưỡng, và trung bình cuối cùng đại diện cho dữ liệu của ai? Phiếu khớp giúp bạn tìm ra lỗi trong hệ thống. Dữ liệu có tốt không và điểm có tăng không thì vẫn phải đo riêng.

[[25 code]]
.title TM1 · Cây hai bước và top-2
.prompt Đoán ba số ở dòng đầu trước khi chạy: trung bình khi chỉ sửa token hiện tại, khi sửa cả tiền tố, và trung bình đúng theo $o$. Sau đó đổi `old_root` thành $(0{,}5;\,0{,}5)$. Lúc này việc bỏ quên tiền tố còn gây hại không?
.explain Dòng đầu là $0{,}5$, $0{,}75$ và $0{,}75$: chỉ khi nhân thêm tỉ số của nhánh ta mới tới đích. Dòng thứ hai là $k=1{,}2$, $r=1{,}1$, tích $1{,}32$, đúng bằng $p_\theta/b$. Phần cuối cho trung bình tỉ số $0{,}9$ và phần đích bị thiếu $0{,}1$ do top-2 cắt mất. Mọi số được cộng chính xác trên cây, không có lấy mẫu ngẫu nhiên.
[[/]]

[[26 summary]]
.items
- $k=o/b$ sửa độ lệch của dữ liệu, $r=p_\theta/o$ đo việc học. Cắt ngưỡng $r$ rồi nhân $k$ khác với cắt ngưỡng tích.
- Sửa token hiện tại chưa sửa được việc tiền tố nào hay xuất hiện. Muốn vậy phải nhân tỉ số của các bước trước.
- $b$ là phân phối sau temperature, top-k và mọi mặt nạ, theo đúng phiên bản trọng số đã viết từng đoạn.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## TM1.6 | Một câu trả lời, hai tác giả

Một câu đang viết dở bằng trọng số $v_1$ thì hệ thống nạp $v_2$ và viết tiếp. Xác suất thật của câu là tích các xác suất có điều kiện, mỗi đoạn theo đúng phiên bản đã viết nó. Lấy câu hai token: $v_1$ viết token đầu với xác suất $0{,}5$, $v_2$ viết token sau với xác suất $0{,}4$, thì $b$ của câu là $0{,}5\times0{,}4=0{,}2$. Chấm lại toàn bộ bằng phiên bản mới nhất $v_3$ cho bạn một con số hữu ích, nhưng nó không thay đổi được lịch sử: những token kia vẫn do $v_1$ và $v_2$ viết ra.

Nhân tỉ số của từng token cũng chưa đủ, vì tiền tố nào xuất hiện, và câu nào kịp viết xong để vào batch, vẫn chịu ảnh hưởng của các phiên bản cũ. Hệ thống có thể giữ nguyên một phiên bản cho tới hết câu, hoặc cho phép đổi giữa chừng. Đó là hai thiết kế khác nhau, và phải biết mình đang dùng cái nào. [KC3](lesson:kc-partial-rollouts) chỉ ra những gì cần ghi cho từng đoạn: token, log-xác suất, phiên bản, và nhóm nào đủ điều kiện để học.

Một số báo cáo thêm một phần phạt trên từng token để huấn luyện ổn định hơn khi dữ liệu hơi cũ. Đó là lý do hợp lý để giữ ổn định, nhưng nó không biến dữ liệu cũ thành dữ liệu của checkpoint mới nhất. Nó cũng không làm cache tính bằng trọng số cũ dùng tiếp được sau khi đã nạp trọng số mới.

[[30 quiz]]
.qs
Q: $b(A)=0{,}5$, $o(A)=0{,}6$, $p_\theta(A)=0{,}66$. Hai tỉ số $k$ và $r$ bằng bao nhiêu?
A) $1{,}1$ và $1{,}2$
B) $0{,}83$ và $0{,}91$
*C) $1{,}2$ và $1{,}1$
D) $1$ và $1{,}32$
>A) Bạn đã đảo hai tỉ số. $k$ là chặng từ $b$ tới $o$, tức $0{,}6/0{,}5$; còn $r$ là chặng từ $o$ tới $p_\theta$.
>B) Bạn đã chia ngược, lấy mẫu số làm tử. $k=o/b$ và $r=p_\theta/o$, ở đây cả hai đều lớn hơn 1.
>D) Bạn đã coi $b=o$ như trong vòng PPO đơn giản. Ở đây $b(A)=0{,}5$ còn $o(A)=0{,}6$, nên $k$ khác 1.
E: $k=o/b=0{,}6/0{,}5=1{,}2$ và $r=p_\theta/o=0{,}66/0{,}6=1{,}1$. Tích $1{,}32$ là tỉ số đi thẳng từ $b$ tới $p_\theta$, và mốc $o$ triệt tiêu khi nhân hai chặng.
S: TM1.1

Q: $k=1{,}2$, $r=1{,}1$, $A=1$, trần của clip là $1{,}2$. Cắt $r$ rồi nhân $k$, so với cắt thẳng tích $kr$, cho hai kết quả nào?
*A) $1{,}32$ và $1{,}2$
B) $1{,}2$ và $1{,}32$
C) $1{,}1$ và $1{,}2$
D) $1{,}2$ và $1{,}2$
>B) Bạn đã đổi chỗ hai cách. Cắt $r$ trước thì $r=1{,}1$ còn trong khoảng, nhân $k$ mới ra $1{,}32$.
>C) Ở cách thứ nhất bạn quên nhân $k$ sau khi cắt $r$. Con số $1{,}1$ mới chỉ là $\operatorname{clip}(r)$.
>D) Bạn đã cắt thêm một lần sau khi nhân $k$. Ở cách thứ nhất chỉ $r$ bị đem đi cắt, còn $k$ nhân vào sau.
E: $r=1{,}1$ chưa chạm trần nên giữ nguyên, nhân $k$ được $1{,}32$. Tích $1{,}32$ thì đã vượt trần nên bị cắt về $1{,}2$. Nhánh bị cắt đúng là $k$ nhân $\operatorname{clip}(r)$, không phải $\operatorname{clip}(kr)$.
S: TM1.1

Q: Ở bước đầu $b(L)=0{,}5$, $o(L)=0{,}75$. Bước hai thì $b$ và $o$ giống nhau, và $f=1$ khi ở nhánh L. Chỉ nhân tỉ số của bước hai, trung bình có thành $0{,}75$ không?
A) Có, vì bước hai đã được sửa đúng
*B) Không, trung bình vẫn là $0{,}5$
C) Có, nếu cộng qua cả từ điển ở bước hai
D) Có, nếu dùng thêm logit của teacher
>A) Bước hai được sửa đúng, nhưng ở đó $b$ và $o$ vốn giống nhau nên $k_2=1$. Độ lệch nằm ở bước đầu: $b$ ghé nhánh L ít hơn $o$.
>C) Cộng cả từ điển bỏ được việc rút token ở bước hai, nhưng tần suất ghé nhánh L vẫn do $b$ quyết định.
>D) Teacher không dính tới phép đổi từ $b$ sang $o$. Tỉ số với teacher là tín hiệu dạy, không phải phép hiệu chỉnh.
E: Ở bước hai $k_2=1$ nên $\mathbb E_b[k_2f]=1/2$, trong khi trung bình đúng theo $o$ là $3/4$. Muốn tới đó phải nhân thêm $k_1=1{,}5$ trên nhánh L: $\frac12\times1{,}5=3/4$. Phép sửa ở bước hai đúng, chỉ là nó sửa sai chỗ.
S: TM1.2

Q: Tại mỗi tiền tố $h_t$, bạn cộng qua cả từ điển để có $f(h_t)$. Muốn đổi trung bình từ $b$ sang $o$ thì nhân gì?
A) Không cần nhân gì, vì đã cộng cả từ điển
B) Chỉ tỉ số của token hiện tại $a_t$
C) Tích tỉ số từ đầu câu tới cả token $t$
*D) Tích tỉ số của các token trước $t$
>A) Cộng cả từ điển chỉ bỏ được lần rút token ở bước $t$. Tiền tố $h_t$ vẫn do $b$ sinh ra.
>B) Ở bước $t$ bạn đã cộng qua mọi token, không còn token nào được rút để mà sửa. Thứ cần sửa là tiền tố.
>C) Bước $t$ không còn token nào được rút, nên không có tỉ số nào cho nó. Chỉ các bước trước $t$ mới là mẫu từ $b$.
E: Token hiện tại không còn được rút ngẫu nhiên nên không cần sửa. Nhưng tiền tố $h_t$ vẫn do các token trước đó tạo ra theo $b$, nên phải nhân tích tỉ số của các bước $1$ tới $t-1$.
S: TM1.3

Q: Top-k đã cắt bỏ những token chiếm $0{,}1$ xác suất dưới $o$. Đánh trọng số lại các mẫu đã có, ta có khôi phục được phần ấy không?
*A) Không, vì không mẫu nào chứa những token ấy
B) Có, nếu nới rộng khoảng clip của tỉ số
C) Có, nếu cộng $\epsilon$ vào mẫu số của tỉ số
D) Có, nếu chia cho xác suất gốc thay vì $b$
>B) Clip chỉ giới hạn độ lớn của tỉ số trên những mẫu đã có. Token bị top-k cắt chưa từng xuất hiện để mà có tỉ số.
>C) $\epsilon$ chỉ tránh chia cho 0. Nó không tạo ra mẫu nào của những token chưa từng được rút.
>D) Chia cho xác suất gốc là dùng sai mẫu số, vì bộ lấy mẫu đã dùng phân phối sau top-k. Dù vậy, các token bị cắt vẫn không có mẫu nào.
E: Trọng số chỉ khuếch đại những gì đã có trong dữ liệu. $b$ không bao giờ rút các token bị cắt, nên trung bình tỉ số chỉ còn $0{,}9$ và phần $0{,}1$ là thiếu dữ liệu, không phải sai số làm tròn. Phải đổi cách lấy mẫu hoặc thu thêm dữ liệu.
S: TM1.4

Q: Một câu viết nửa đầu bằng $v_1$, nửa sau bằng $v_2$, còn mô hình mới nhất là $v_3$. Nên ghi $b$ thế nào?
A) Dùng $v_2$ cho cả câu, vì nó viết token cuối
B) Dùng $v_3$ mới nhất, chấm lại cho cả câu
*C) Mỗi đoạn dùng đúng phiên bản đã viết nó
D) Dùng mốc cũ $o$ của máy huấn luyện làm $b$
>A) Nửa đầu do $v_1$ rút. Ghi $v_2$ cho cả câu là chia cho một quá trình chưa từng xảy ra.
>B) Chấm lại bằng $v_3$ cho một con số hữu ích, nhưng không đổi được lịch sử: token vẫn do $v_1$ và $v_2$ viết.
>D) $o$ là mốc để đo mô hình đã đi xa bao nhiêu. Nó chỉ trùng $b$ khi chính nó đã sinh câu, mà ở đây thì không.
E: Xác suất của câu dưới $b$ là tích các xác suất có điều kiện, và mỗi thừa số phải là của phiên bản đã thật sự rút token đó. Vì vậy cần lưu ranh giới các đoạn và log-xác suất lúc sinh. Chấm lại bằng phiên bản mới nhất không đổi được việc ai đã viết.
S: TM1.5
[[/]]
