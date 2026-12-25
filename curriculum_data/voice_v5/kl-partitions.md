@lesson kl-partitions | KL1 | KL qua Phép Gộp: Partition Chain Rule, Top-k/Tail & Event Bounds
@sig frameworkmap.meaning.h3.p.p.formula.p.anim.conceptlab.h3.p.p.h3.p.p.p.h3.p.p.p.h3.p.p.code.summary.reflist.quiz
@title
Gộp token thành nhóm: KL còn thấy được bao nhiêu?
@short
KL khi gộp nhóm và cắt đuôi
@lede
Bảng theo dõi báo KL bằng 0, vậy mà mô hình đã đảo ngược hai token quan trọng nhất. Bảng không tính sai. Nó chỉ nhìn các token theo từng nhóm, và sự đảo lộn nằm gọn bên trong một nhóm.
@studio
- Một bạn chỉ lưu xác suất của top-k và gom phần còn lại vào một ô "đuôi". Hãy giải thích cho bạn ấy: KL tính từ những con số này thiếu đúng phần nào?
- Tự tính lại hai ví dụ bốn token trong bài. Sau đó đảo chiều KL và xem trọng số đứng trước KL bên trong mỗi nhóm đổi thành gì.
- Chọn một sự kiện bạn quan tâm, chẳng hạn "câu trả lời sai định dạng". Viết ràng buộc KL hai ngả cho nó, rồi nói rõ ràng buộc ấy chưa cho biết gì nếu sự kiện vốn rất hiếm.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Trong thực tế ta hiếm khi giữ đủ xác suất của mọi token. Ta lưu top-k, gom nhóm, hoặc chỉ theo dõi một sự kiện như "đáp án đúng". Bài này cho bạn một đẳng thức nói chính xác phần KL nào còn đo được sau khi gộp, và phần nào đã khuất.
.learn
- Tách KL thành phần giữa các nhóm và phần bên trong nhóm, rồi nói được khi nào phần thứ hai biến mất.
- Phân biệt việc gom đuôi vào một ô với việc bỏ đuôi rồi chuẩn hóa lại.
- Dùng KL để chặn xác suất của một sự kiện, và biết cận ấy yếu ở đâu.
.pre Bài 4 và IT4 về KL, PB1 về xác suất có điều kiện, OD3 về teacher chỉ cho xem vài token đầu bảng, KD2 về gradient khi cắt bớt từ điển.
.next KL2 xem KL trông ra sao khi hai phân phối ở rất gần nhau; MR13 quay lại top-k trong một quyết định gọi tool.
[[/]]

## KL1.1 | Chỉ biết tổng của từng nhóm thì đo được gì?

Lấy hai phân phối $p$ và $q$ trên cùng một từ điển hữu hạn, dùng logarit tự nhiên. Ta chia từ điển thành các nhóm, mỗi token thuộc đúng một nhóm $g$. Nhóm có thể là "đáp án đúng" và "đáp án sai". Cũng có thể mỗi token trong top-k đứng riêng thành một nhóm, còn cả phần đuôi là nhóm cuối.

Gọi $P_g$ và $Q_g$ là tổng xác suất của nhóm $g$ dưới $p$ và $q$. Giả sử bạn chỉ còn giữ các tổng này. Bạn vẫn tính được KL giữa $P$ và $Q$, nhưng con số đó chiếm bao nhiêu phần của KL thật giữa $p$ và $q$?

Ta bắt đầu từ một nhận xét đơn giản. Muốn bốc được token $i$, trước hết phải rơi vào nhóm $g$ của nó, rồi mới chọn $i$ trong nhóm. Vì vậy $p_i=P_g\,p(i\mid g)$ và $q_i=Q_g\,q(i\mid g)$. Đưa vào log-tỉ số, tích biến thành tổng:

$$\log\frac{p_i}{q_i}=\log\frac{P_g}{Q_g}+\log\frac{p(i\mid g)}{q(i\mid g)}$$

Giờ lấy trung bình theo $p$. Số hạng đầu giống nhau với mọi token trong nhóm, nên cộng cả nhóm lại được $P_g\log(P_g/Q_g)$. Số hạng sau trở thành KL giữa hai phân phối bên trong nhóm, nhân với $P_g$. Cộng qua mọi nhóm, ta có:

[[5 formula]]
% công thức (giữ nguyên): D(p\Vert q)=D(P\Vert Q)+\sum_{g:P_g>0}P_gD\big(p(\cdot|g)\Vert q(\cdot|g)\big).
.cap KL đầy đủ bằng KL giữa các nhóm, cộng trung bình có trọng số của KL bên trong từng nhóm.
[[/]]

Hai trường hợp ở rìa cũng cần nói cho rõ. Nhóm có $P_g>0$ mà $Q_g=0$ làm KL vô hạn. Nhóm có $P_g=0$ thì không góp gì, và ta cũng không cần định nghĩa $p(i\mid g)$ ở đó.

Phần bên trong nhóm không bao giờ âm, nên KL giữa các nhóm luôn là một **cận dưới** của KL đầy đủ. [IT4](lesson:it-relative-entropy) đã nói điều này dưới dạng "xử lý xong thì KL không tăng"; ở đây ta còn biết đúng nó hụt đi bao nhiêu. Hai số bằng nhau đúng khi mọi nhóm có $P_g>0$ được chia bên trong giống hệt nhau dưới $p$ và $q$. Nhờ vậy câu "gộp nhóm làm mất thông tin" có nghĩa rất cụ thể: thứ bị mất là khả năng phân biệt $p$ với $q$ ở bên trong mỗi nhóm, và nhóm nào $p$ hay ghé thì mất nhiều hơn.

Khi đảo chiều thành $D(q\Vert p)$, trọng số đứng trước phần bên trong cũng đổi từ $P_g$ sang $Q_g$. Vì thế đừng chỉ đổi chỗ hai chữ ở số hạng đầu rồi giữ nguyên phần còn lại.

:::far Cái cây hai bước ở OD1, nhìn lại
Ở [OD1](lesson:od-sequence-gradients), KL cả câu là $D_{\text{root}}+\alpha D_A+(1-\alpha)D_B$. Đặt cạnh đẳng thức vừa rồi, bạn sẽ thấy chúng là một: "chọn nhóm rồi chọn token trong nhóm" cũng là "chọn token đầu rồi chọn token sau". Cái sàn $0{,}310$ nat ở [KD5](lesson:kd-capacity) cũng nằm trong công thức này. Student ấy khớp đúng tổng của nhóm $\{A,B\}$, nên toàn bộ phần còn sai là KL bên trong nhóm, nhân $0{,}9$.
:::

[[7 anim]]
% scene=truncate id=anim-kl-partitions-1
.lens Phần đuôi bị cắt đi, phần giữ lại được chia lại cho đủ $1$. Để ý xem sau bước đó bạn còn biết đuôi từng chiếm bao nhiêu không.
[[/]]

[[8 conceptlab]]
% model=information id=kl-partitions-lab-1
.lens Giữ nguyên $p$ rồi kéo $q$. Phần nào của log-loss đứng yên vì nó thuộc về dữ liệu, phần nào tăng lên vì $q$ lệch khỏi $p$?
[[/]]

## KL1.2 | Hai ví dụ: một lần thấy hết, một lần không thấy gì

Phần bị khuất có thể bằng không, và cũng có thể là tất cả. Bốn token là đủ để gặp cả hai thái cực. Chia chúng thành $G=\{1,2\}$ và $H=\{3,4\}$.

Ví dụ thứ nhất: $p=(0{,}4;\,0{,}4;\,0{,}1;\,0{,}1)$ và $q=(0{,}1;\,0{,}1;\,0{,}4;\,0{,}4)$. Tổng theo nhóm là $P=(0{,}8;\,0{,}2)$ và $Q=(0{,}2;\,0{,}8)$. Bên trong mỗi nhóm, cả $p$ lẫn $q$ đều chia đôi $(1/2;\,1/2)$, nên phần bên trong bằng $0$. KL đầy đủ vì thế bằng KL giữa các nhóm:

$$0{,}8\ln4+0{,}2\ln\tfrac14=0{,}6\ln4\approx0{,}831777\text{ nat}$$

Chỉ lưu hai tổng mà không mất gì. Nếu bạn đảo chiều KL ở ví dụ này thì vẫn ra cùng một số, nhưng đó là do các con số được chọn đối xứng. KL nói chung không đối xứng.

Ví dụ thứ hai: $p=(0{,}45;\,0{,}05;\,0{,}25;\,0{,}25)$ và $q=(0{,}05;\,0{,}45;\,0{,}25;\,0{,}25)$, vẫn chia nhóm như cũ. Lần này $P$ và $Q$ đều là $(1/2;\,1/2)$, nên KL giữa các nhóm bằng đúng $0$. Nhưng nhìn vào trong $G$: $p$ chia $(0{,}9;\,0{,}1)$, còn $q$ chia $(0{,}1;\,0{,}9)$. KL giữa hai cách chia ấy là $0{,}9\ln9-0{,}1\ln9=0{,}8\ln9$, nhân với $P_G=\tfrac12$. KL đầy đủ là

$$\tfrac12\times0{,}8\ln9=0{,}4\ln9\approx0{,}878890\text{ nat}$$

Còn lớn hơn cả ví dụ đầu. Đây chính là bảng theo dõi ở đầu bài: nó chỉ lưu tổng của nhóm, nên không hề biết hai token đầu đã đổi chỗ cho nhau. Số $0$ của một phép đo đã gộp chỉ nói rằng các nhóm khớp.

## KL1.3 | "Top-k KL" có thể là ba thứ khác nhau

Khi ai đó nói đã tính "top-k KL", bạn nên hỏi lại họ làm gì với phần đuôi. Gọi $K$ là tập token được giữ.

**Gom đuôi vào một ô.** Mỗi token trong $K$ là một nhóm, phần còn lại là một nhóm. Biết xác suất từng token được giữ và tổng phần đuôi của cả $p$ lẫn $q$ là tính được. Theo đẳng thức ở trên, phần còn thiếu là $P_{\text{tail}}$ nhân với KL bên trong đuôi.

Hai teacher ở [OD3](lesson:od-query-design) là ví dụ có sẵn. Gom đuôi lại, cả hai đều thành $(0{,}8;\,0{,}2)$, nên KL gom đuôi từ student $(0{,}5;\,0{,}5)$ đều là $0{,}223$ nat. Với teacher thứ nhất, đó đã là KL đầy đủ. Với teacher thứ hai, còn thiếu $0{,}5\times0{,}830\approx0{,}415$ nat nằm trong đuôi, cộng lại mới ra $0{,}638$.

Nhiều người thấy phần giữ lại đã chiếm $99\%$ thì yên tâm bỏ qua phần thiếu. Đáng tiếc là tỉ lệ ấy chưa chặn được gì. Chỉ cần $q$ gán xác suất cực nhỏ cho một token trong đuôi mà $p$ vẫn hay dùng, log-tỉ số ở đó lớn tới mức nào cũng được, và phần thiếu lớn theo.

**Bỏ đuôi rồi chuẩn hóa lại.** Ta chia lại $p$ và $q$ trong $K$ cho đủ $1$ rồi mới tính KL. Cách này quên mất $p$ và $q$ dành tổng cộng bao nhiêu xác suất cho $K$. Muốn trở về KL đầy đủ phải cộng đủ ba phần: KL hai ngả giữa "trong $K$" và "ngoài $K$", cộng $P_K$ nhân KL bên trong $K$, cộng $P_{\text{tail}}$ nhân KL bên trong đuôi. Con số sau khi chuẩn hóa lại chỉ là KL bên trong $K$, chưa nhân $P_K$. Nó khác KL gom đuôi, và cũng không chắc là cận dưới của KL đầy đủ.

**KL đầy đủ** là thứ thứ ba, và thường là thứ ta tưởng mình đang có. Cách tránh nhầm rất đơn giản: viết hẳn biểu thức ra trước khi đặt tên cho nó.

Còn một chi tiết nữa khi dùng làm loss. Nếu $K$ là top-k của teacher tại từng tiền tố, nhóm được chia cố định theo teacher và đẳng thức áp dụng bình thường. Nếu $K$ được chọn theo student, nó đổi khi tham số đổi. Đẳng thức vẫn đúng về giá trị tại mỗi điểm, nhưng gradient thì phải nói rõ thêm: chỗ hai token bằng điểm xử lý ra sao, các token bị bỏ có nhận gradient không. [KD2](lesson:kd-estimators) bàn đường đi của gradient.

## KL1.4 | Từ một con số KL tới một câu hỏi có thể kiểm tra

"KL bằng $0{,}02$" nghe khá trừu tượng. Người dùng thì hỏi những câu cụ thể: xác suất trả lời sai định dạng thay đổi nhiều nhất là bao nhiêu? Phép gộp nối được hai câu này với nhau.

Chọn một sự kiện $A$ cố định và chỉ chia hai nhóm: $A$ và phần bù của nó. Đặt $a=p(A)$, $b=q(A)$. KL giữa hai nhóm này gọi là KL hai ngả:

$$d(a\Vert b)=a\log\frac ab+(1-a)\log\frac{1-a}{1-b}$$

Nó là KL giữa các nhóm, nên không vượt KL đầy đủ. Giả sử bạn đã chứng minh được KL đầy đủ không quá $\delta$. Khi ấy mọi cặp $(a,b)$ có $d(a\Vert b)>\delta$ đều bị loại. Biết $b$, bạn giải ra được khoảng mà $a$ có thể nằm trong đó, cho đúng sự kiện bạn quan tâm. Không có cách nào đổi KL thành một "phần trăm độ chính xác" chung cho mọi nhiệm vụ.

Muốn nhanh hơn, bất đẳng thức Pinsker cho $|a-b|\le\sqrt{\delta/2}$, với KL tính bằng nat. Khi $\delta=0{,}02$, xác suất của mọi sự kiện lệch nhau không quá $0{,}1$.

Cận $0{,}1$ có ích với một sự kiện xảy ra khoảng một nửa số lần. Với sự kiện hiếm thì nó gần như không nói gì. Từ $10^{-6}$ lên $10^{-3}$ chỉ lệch khoảng $0{,}001$, thoải mái nằm trong cận, nhưng sự kiện đã xảy ra nhiều gấp khoảng một nghìn lần. Nếu $A$ là một lỗi an toàn, con số bạn cần theo dõi là tỉ lệ tăng ấy.

:::slow Gấp nghìn lần mà KL vẫn nhỏ được sao?
Thay thẳng vào công thức hai ngả với $a=0{,}001$ và $b=0{,}000001$. Số hạng đầu là $0{,}001\times\ln1000\approx0{,}0069$. Số hạng sau khoảng $-0{,}001$. Tổng chừng $0{,}006$ nat, chưa tới một phần ba của $0{,}02$. Log-tỉ số thì lớn thật, gần $6{,}9$, nhưng nó bị nhân với $a$, mà sự kiện này một nghìn lần mới xảy ra một lần. KL là một trung bình, nên chuyện hiếm có thay đổi dữ dội cũng chỉ nhích nó lên một chút.
:::

Điều tương tự áp dụng cho reward. Nếu cùng một hàm reward nằm trong đoạn $[m,M]$, chênh lệch reward trung bình không vượt $(M-m)\times\mathrm{TV}$. TV ở đây là độ lệch xác suất lớn nhất trên mọi sự kiện, đúng thứ Pinsker vừa chặn cho ta. Chữ "cùng một hàm" rất đáng để ý: teacher và student được chấm bằng hai thang điểm khác nhau thì không dùng được. Reward không bị chặn cũng vậy, vì KL nhỏ không giữ được trung bình của một đại lượng có đuôi lớn.

## KL1.5 | Trước khi ghi một con số KL vào báo cáo

Hãy hình dung ba tháng sau bạn mở lại báo cáo và thấy "KL $=0{,}03$". Bạn cần biết gì để hiểu nó? Tập kết quả là gì, phân phối nào đứng trước, log cơ số mấy, chia nhóm ra sao, và các tiền tố lấy từ đâu. Ghi thêm tổng xác suất được giữ và phần bị bỏ. Nếu không có thông tin bên trong đuôi, hãy báo đúng thứ bạn tính được là KL đã gom đuôi, đừng gọi nó là KL đầy đủ.

Cách chia nhóm nên được chốt trước khi nhìn số. Nếu bạn đã lỡ dựa vào dữ liệu để chọn nhóm, hãy để dành một tập riêng để kiểm tra lại. Và hai phân phối phải đi qua **cùng một** phép gộp. Để mỗi mô hình tự chọn bộ lọc của nó thì bất đẳng thức ở trên không còn chỗ dựa.

Trường hợp hai mô hình dùng hai tokenizer khác nhau dễ sai nhất. Token số $500$ của bên này và token số $500$ của bên kia chẳng liên quan gì, nên gộp theo mã số là vô nghĩa. Phải dựng một tập sự kiện chung trước, chẳng hạn trên văn bản; [MR7](lesson:mr7) nói về việc này.

Cuối cùng, vẫn phải đo thẳng nhiệm vụ. Cận toán học cho biết KL có thể nói tới đâu, còn kết quả đo trên một số mẫu hữu hạn thì cần khoảng tin cậy và phạm vi bao phủ của riêng nó.

[[23 code]]
.title KL1 · Tách KL thành hai phần
.prompt Mã chạy hai ví dụ bốn token ở KL1.2 và in KL đầy đủ, KL giữa các nhóm, KL bên trong nhóm. Hãy viết ra sáu con số bạn chờ đợi trước khi chạy. Sau đó đổi cách chia nhóm của ví dụ thứ hai thành $\{1,3\}$ và $\{2,4\}$: phép đo đã gộp có thấy sự đảo chỗ nữa không?
.explain Ví dụ đầu cho $0{,}8318$, $0{,}8318$ và $0$. Ví dụ sau cho $0{,}8789$, $0$ và $0{,}8789$. Hiệu giữa KL đầy đủ và tổng hai phần bằng $0$, đúng như đẳng thức. Hàm `pmf` từ chối xác suất bằng $0$ để ta tập trung vào phép tách, chưa phải lo trường hợp KL vô hạn.
[[/]]

[[24 summary]]
.items
- KL sau khi gộp chỉ thấy khác biệt giữa các nhóm. Phần khuất là KL bên trong từng nhóm, nhân với xác suất nhóm dưới phân phối đứng trước.
- Gom đuôi vào một ô, bỏ đuôi rồi chuẩn hóa lại, và KL đầy đủ là ba con số khác nhau.
- KL nhỏ chặn được độ lệch xác suất của một sự kiện, nhưng gần như không nói gì về tỉ lệ tăng của một sự kiện hiếm.
[[/]]

[[25 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[26 quiz]]
.qs
Q: $p=(0{,}4;\,0{,}4;\,0{,}1;\,0{,}1)$, $q=(0{,}1;\,0{,}1;\,0{,}4;\,0{,}4)$, chia nhóm $\{1,2\}$ và $\{3,4\}$. KL đầy đủ $D(p\Vert q)$ bằng bao nhiêu?
A) $0$
*B) $0{,}6\ln4$
C) $0{,}8\ln4$
D) $\ln4$
>A) Phần bên trong nhóm bằng 0 thật, nhưng còn phần giữa các nhóm: $P=(0{,}8;0{,}2)$ khác hẳn $Q=(0{,}2;0{,}8)$.
>C) Bạn chỉ giữ nhóm đầu. Nhóm sau góp $0{,}2\ln\frac14$, một số âm, nên tổng nhỏ hơn.
>D) Bạn đã coi $\ln\frac14$ như $\ln4$. Ở nhóm sau $p$ nhỏ hơn $q$, nên log-tỉ số âm.
E: Trong mỗi nhóm, cả hai phân phối đều chia đôi, nên phần bên trong bằng $0$. Chỉ còn KL giữa hai nhóm: $0{,}8\ln4+0{,}2\ln\frac14=0{,}6\ln4\approx0{,}832$ nat.
S: KL1.2

Q: Tổng xác suất của mọi nhóm dưới $p$ và $q$ đều khớp nhau. KL đầy đủ có chắc bằng $0$ không?
A) Có, vì mỗi token đều thuộc đúng một nhóm
B) Có, miễn là cả hai phân phối đã chuẩn hóa
*C) Không, bên trong nhóm vẫn có thể chia khác
D) Có, nếu mỗi nhóm chỉ gồm đúng hai token
>A) Thuộc đúng một nhóm chỉ giúp tách KL thành hai phần. Tổng nhóm khớp mới làm phần đầu bằng 0, phần sau vẫn còn.
>B) Chuẩn hóa là điều kiện để có phân phối, không nói gì về cách chia trong nhóm. Phần bên trong vẫn có thể dương.
>D) Ví dụ thứ hai có đúng hai token mỗi nhóm, và hai token đầu đổi chỗ cho nhau: KL đầy đủ là $0{,}4\ln9$.
E: Ở ví dụ thứ hai, hai token $0{,}45$ và $0{,}05$ đổi chỗ cho nhau. Tổng nhóm giữ nguyên nên KL giữa các nhóm bằng 0, nhưng KL đầy đủ là $0{,}4\ln9$, tất cả nằm ở phần bên trong.
S: KL1.2

Q: Bạn giữ riêng từng token top-k và gom đuôi vào một ô. Phải cộng thêm gì để ra $D(p\Vert q)$ đầy đủ?
*A) $P_{\text{tail}}$ nhân KL bên trong đuôi
B) $Q_{\text{tail}}$ nhân KL bên trong đuôi
C) KL bên trong đuôi, chưa nhân trọng số
D) KL hai ngả giữa phần giữ và phần đuôi
>B) Trọng số là xác suất nhóm dưới phân phối đứng trước. Trong $D(p\Vert q)$ đó là $p$, nên phải dùng $P_{\text{tail}}$.
>C) Đẳng thức lấy trung bình theo $p$, nên KL bên trong mỗi nhóm được nhân với xác suất $p$ ghé nhóm ấy.
>D) Phần đó đã nằm sẵn trong KL gom đuôi, vì đuôi là một ô riêng. Thứ còn thiếu là cách chia bên trong ô ấy.
E: Token đứng riêng một nhóm thì không giấu gì. Chỉ có ô đuôi là chứa nhiều token, và ta chưa biết $p$ với $q$ chia nhau thế nào trong đó. Phần thiếu được nhân với $P_{\text{tail}}$ vì $p$ đứng trước.
S: KL1.3

Q: KL đầy đủ không quá $0{,}02$ nat. Theo Pinsker, xác suất của một sự kiện lệch nhiều nhất bao nhiêu?
A) $0{,}02$
B) $0{,}2$
C) $0{,}01$
*D) $0{,}1$
>A) Bạn lấy thẳng KL làm độ lệch. Pinsker đi qua căn bậc hai: $|a-b|\le\sqrt{\delta/2}$.
>B) Bạn đã nhân $0{,}02$ với 2 trước khi lấy căn. Công thức chia cho 2.
>C) Bạn chia cho 2 nhưng quên lấy căn. $\sqrt{0{,}01}=0{,}1$.
E: $\sqrt{0{,}02/2}=0{,}1$. Đây là độ lệch tuyệt đối. Một sự kiện hiếm vẫn có thể tăng gấp nghìn lần mà không vi phạm cận này.
S: KL1.4

Q: Bỏ đuôi, chuẩn hóa lại rồi tính KL. Kết quả có phải là KL gom đuôi không?
A) Có, hai cách chỉ khác nhau ở tên gọi
*B) Không, nó quên phần giữ lại chiếm bao nhiêu
C) Có, nếu phần giữ lại chiếm tới $99\%$
D) Có, vì cả hai đều là cận dưới của KL đầy đủ
>A) Hai cách xử lý đuôi khác nhau thật: một cách còn ô đuôi, cách kia xóa nó đi rồi chia lại cho đủ 1.
>C) Kể cả khi phần giữ lại chiếm $99\%$, bản chuẩn hóa lại vẫn thiếu phần so $P_K$ với $Q_K$ và chưa nhân $P_K$.
>D) Chỉ KL gom đuôi chắc chắn là cận dưới. Bản chuẩn hóa lại là KL bên trong $K$ chưa nhân $P_K$, không chắc nhỏ hơn.
E: Sau khi chuẩn hóa lại, ta không còn biết $P_K$ và $Q_K$. KL gom đuôi có thêm phần so hai tổng này, và nhân phần bên trong $K$ với $P_K$.
S: KL1.3

Q: Muốn dùng kết luận "gộp thì KL không tăng" để so hai mô hình, hai phân phối phải được xử lý thế nào?
*A) Đi qua cùng một phép gộp, trên cùng tập kết quả
B) Mỗi bên dùng bộ lọc top-k của chính mô hình đó
C) Gộp theo mã số token, kể cả khi khác tokenizer
D) Gộp xong thì bỏ đi các nhóm có xác suất nhỏ
>B) Hai bộ lọc khác nhau là hai phép gộp khác nhau. Bất đẳng thức chỉ so hai phân phối sau cùng một phép gộp.
>C) Token số 500 của hai tokenizer chẳng liên quan gì. Phải dựng một tập sự kiện chung trước, chẳng hạn trên văn bản.
>D) Bỏ nhóm là một bước cắt đuôi nữa, không còn là phép gộp giữ đủ xác suất. Đẳng thức không áp dụng cho nó.
E: Bất đẳng thức so hai phân phối sau cùng một phép biến đổi. Nếu mỗi bên lọc một kiểu, hay gộp theo mã số của hai tokenizer khác nhau, hai kết quả không còn mô tả cùng một loại sự kiện.
S: KL1.5
[[/]]
