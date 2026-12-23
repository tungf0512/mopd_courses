@lesson kl-trust-geometry | KL2 | KL và Hình học Tối ưu: Fisher, Natural Gradient, Trust Region & Moving Anchors
@sig meaning.h3.p.formula.p.anim.conceptlab.h3.p.formula.p.p.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Một bước cập nhật dài bao nhiêu, nếu đo bằng KL?
@short
KL, Fisher và natural gradient
@lede
Cùng dịch tham số đi 0,1, có lúc mô hình gần như không đổi, có lúc nó đổi hẳn cách trả lời. Vậy muốn mỗi lần học chỉ thay đổi hành vi một chút, ta nên đo bước đi bằng thước nào?
@studio
- Vì sao cộng $0{,}01$ vào xác suất của một token hiếm lại "đắt" hơn cộng $0{,}01$ vào một token phổ biến, nếu tính tiền bằng KL?
- Với $u=0{,}25$, tự tính Fisher của phân phối hai kết quả theo xác suất và theo logit. Rồi đổi hai hướng natural gradient về cùng thước xác suất và kiểm tra chúng trùng nhau.
- Bạn được giao thiết kế nhật ký cho một vòng huấn luyện có giới hạn KL. Mỗi lần cập nhật cần ghi gì để về sau phân biệt được KL dự đoán, KL thật, checkpoint của vòng trước và mốc tham chiếu dài hạn?
@body

[[0 meaning]]
.why Nhiều thuật toán RL cho LLM có chung một mong muốn: học từ reward nhưng đừng để policy đổi quá nhanh. Bài này dựng cây thước cho chữ "nhanh", suy ra bước đi tốt nhất theo cây thước ấy, và chỉ ra chỗ phép tính gần đúng hết dùng được.
.learn
- Suy ra vì sao KL ở khoảng cách nhỏ là một hàm bậc hai, và ma trận Fisher từ đâu mà có.
- Tính natural gradient của phân phối hai kết quả trong hai hệ tọa độ.
- Phân biệt bốn thứ hay bị gộp làm một: quả cầu KL cục bộ, nghiệm nghiêng theo reward, mốc đổi theo từng vòng, mốc cố định.
.pre Chương 4, IT5 và IT6; gradient và dạng toàn phương.
.next PG1–PG4 dùng những ý này cho PPO và GRPO, HF3 bàn mốc tham chiếu trong RLHF, OP1 bàn optimizer.
[[/]]

## KL2.1 | Dịch một token hiếm thì đắt hơn

Bạn có phân phối $p$ trên một tập hữu hạn, mọi $p_i$ đều dương, và muốn dịch nó đi một chút thành $q=p+\Delta$. Vì tổng xác suất vẫn phải bằng $1$, các $\Delta_i$ cộng lại bằng $0$. Dịch như vậy tốn bao nhiêu KL?

Viết $D(p\Vert q)=-\sum_i p_i\log(1+\Delta_i/p_i)$ rồi khai triển log quanh $0$. Hạng bậc nhất là $-\sum_i\Delta_i$, mà tổng này bằng $0$ nên nó tự biến mất. Hạng bậc hai mới là phần đáng kể đầu tiên:

[[3 formula]]
% công thức (giữ nguyên): D(p\Vert p+\Delta)=\frac12\sum_i\frac{\Delta_i^2}{p_i}+o(\|\Delta\|^2),\qquad\sum_i\Delta_i=0.
.cap Gần điểm xuất phát, KL là tổng bình phương độ dịch, và mỗi độ dịch được chia cho xác suất ban đầu.
[[/]]

Nếu dùng thước kẻ thông thường, dịch $0{,}01$ ở đâu cũng như nhau. Với KL thì mẫu số $p_i$ làm thay đổi tất cả: cùng độ dịch ấy, token càng hiếm càng đắt. Đảo chiều KL cũng cho đúng hạng bậc hai này, dù khi bước đi đủ dài hai chiều sẽ khác nhau.

Công thức chỉ đáng tin khi mỗi $\Delta_i$ nhỏ **so với** $p_i$. Dịch $0{,}01$ khi $p_i=0{,}5$ là nhỏ, còn khi $p_i=0{,}001$ thì đã gấp mười lần chính nó, và phép xấp xỉ có thể sai nhiều. Tệ hơn, một bước quá tay có thể đẩy xác suất xuống dưới $0$, lúc đó $q$ không còn là phân phối nữa. Vì vậy trước khi chấp nhận một bước đi thật, hãy tính KL thật.

[[5 anim]]
% scene=trust id=anim-kl-trust-geometry-1
.lens Vùng xanh là ngân sách KL. Đổi điểm xuất phát từ $50\%$ sang $95\%$ rồi xem logit được phép dịch thêm bao xa.
[[/]]

[[6 conceptlab]]
% model=information id=kl-trust-geometry-lab-1
.lens Kéo $q$ ra xa $p$ từng nấc đều nhau. KL tăng đều hay tăng nhanh dần? So với hình ảnh một hàm bậc hai.
[[/]]

## KL2.2 | Ma trận Fisher, cây thước của tham số

Trong thực tế ta không cầm trực tiếp từng xác suất. Ta chỉnh tham số $\theta$, rồi phân phối $p_\theta$ đổi theo. Câu hỏi vì thế trở thành: dịch $\theta$ một đoạn $v$ thì tốn bao nhiêu KL?

Đại lượng cần tới là *score*, tức gradient của log-xác suất: $s_\theta(x)=\nabla_\theta\log p_\theta(x)$. Nó cho biết kết quả $x$ dễ xảy ra hơn hay khó xảy ra hơn khi $\theta$ nhích đi. Trung bình của score luôn bằng $0$, vì tổng xác suất không đổi. Trung bình của tích $s\,s^\top$ thì khác $0$, và chính nó là ma trận Fisher:

[[9 formula]]
% công thức (giữ nguyên): F(\theta)=\mathbb E_{x\sim p_\theta}[s_\theta(x)s_\theta(x)^\top],\qquad D(p_\theta\Vert p_{\theta+v})=\tfrac12v^\top F(\theta)v+o(\|v\|^2).
.cap Bên trái là định nghĩa Fisher. Bên phải nói rằng nó chính là độ cong của KL tại điểm đang đứng.
[[/]]

Phép suy này cần họ phân phối trơn, có cùng tập kết quả khả dĩ khi $\theta$ thay đổi, và cho phép đổi thứ tự giữa đạo hàm với tổng. Softmax trên từ điển hữu hạn với logit hữu hạn thỏa mãn cả ba. Một họ mà tập kết quả khả dĩ co giãn theo $\theta$ thì phải xét lại từ đầu.

Với softmax, khi $\theta$ chính là vector logit $z$, score của token $i$ là $e_i-p$ và $F_z=\operatorname{diag}(p)-pp^\top$. Hãy thử cộng cùng một số vào mọi logit: softmax không đổi, tức KL bằng $0$ dù $z$ đã dịch đi. Vậy ma trận này có một hướng "miễn phí" và **không có nghịch đảo**. Khi cần nghịch đảo, bạn cố định một logit làm mốc, chọn các tọa độ độc lập, hoặc dùng giả nghịch đảo trên không gian phù hợp. Mạng nơ-ron còn có thể có thêm nhiều hướng thừa khác.

Chữ "Fisher" trong bài báo và trong mã nguồn đôi khi chỉ những thứ khác nhau: Fisher tính chính xác từ phân phối, trung bình tích gradient từ một ít mẫu, hoặc Hessian của KL. Cũng đừng đồng nhất nó với Hessian của training loss, vì nói chung hai ma trận ấy khác nhau. Với một policy hoạt động ở nhiều trạng thái, còn phải nói các trạng thái được lấy trung bình với trọng số nào.

## KL2.3 | Cùng một đồng xu, hai cách đặt tham số

Lấy policy chỉ có hai hành động và gọi $u$ là xác suất chọn hành động $1$. Bạn có thể coi $u$ là tham số, hoặc coi logit $z$ là tham số với $u=\sigma(z)$. Đồng xu vẫn là một, chỉ có cách gọi tên khác nhau. Ta mong một phương pháp tốt sẽ đi cùng một bước dù chọn tên nào.

Đặt $u=1/4$. Fisher theo $u$ là $1/[u(1-u)]=16/3$. Fisher theo $z$ là $u(1-u)=3/16$. Lấy reward trung bình $J(u)=u$, gradient theo $u$ là $1$, theo $z$ là $3/16$.

Natural gradient nhân nghịch đảo Fisher vào gradient. Theo $u$ ta được $\frac{3}{16}\times1=\frac{3}{16}$. Theo $z$ ta được $\frac{16}{3}\times\frac{3}{16}=1$. Hai số trông khác hẳn, nhưng chúng đo bằng hai thước khác nhau. Đổi hướng thứ hai về xác suất bằng $du/dz=3/16$, ta lại được $3/16$. Hai cách đặt tham số chỉ về cùng một thay đổi của đồng xu.

Gradient thường không có tính chất này. Với cùng learning rate $\eta$, đi theo $u$ làm xác suất tăng $\eta$, còn đi theo $z$ chỉ làm xác suất tăng khoảng $\eta\times(3/16)^2$.

Sự trùng khớp vừa rồi chỉ đúng với bước vô cùng nhỏ. Bước có độ dài thật sẽ gặp độ cong, và hai cách đặt tham số bắt đầu tách nhau. Một optimizer dùng Fisher xấp xỉ với learning rate lớn vì vậy vẫn phụ thuộc vào cách đặt tham số.

## KL2.4 | Bước đi tốt nhất khi có ngân sách KL

Giờ ta có thước, hãy dùng nó. Bạn được tiêu nhiều nhất $\delta$ nat KL. Đi hướng nào để mục tiêu tăng nhiều nhất?

Ở gần điểm đang đứng, mục tiêu tăng khoảng $g^\top v$ với $g$ là gradient, còn chi phí là $\frac12v^\top Fv$. Dùng nhân tử Lagrange, điều kiện tối ưu cho biết $v$ phải cùng hướng với $F^{-1}g$. Đó chính là natural gradient. Còn độ dài thì cứ kéo cho tới khi tiêu hết ngân sách:

[[17 formula]]
% công thức (giữ nguyên): v^*=\sqrt{\frac{2\delta}{g^\top F^{-1}g}}\,F^{-1}g.
.cap $F^{-1}g$ cho biết hướng đi. Phần căn bậc hai cho biết đi bao xa để dùng vừa hết ngân sách $\delta$.
[[/]]

Công thức cần $F$ xác định dương trong các tọa độ độc lập và $g$ khác $0$. Nếu bạn đang giảm loss thì đổi dấu gradient. Nếu $F$ không có nghịch đảo như ở mục KL2.2, phải thu bài toán về không gian con thích hợp trước.

Đây là lời giải chính xác của một bài toán gần đúng, cho nên bước đi thật có thể vượt $\delta$, hoặc làm mục tiêu giảm. [TRPO](https://arxiv.org/html/1502.05477v5) đối phó bằng cách lấy hướng từ phép xấp xỉ, rồi dò lùi dọc theo hướng đó, mỗi lần kiểm tra lại mục tiêu thay thế và KL thật.

Bài báo TRPO còn tách hai kiểu ràng buộc: lập luận lý thuyết dùng KL **lớn nhất** qua mọi trạng thái, bản thực hành dùng KL **trung bình**. Trung bình nhỏ vẫn có thể giấu một trạng thái hiếm bị đổi rất mạnh, nên khi đọc một bảo đảm về KL, bạn hãy xem nó nói về trung bình hay về từng trạng thái.

## KL2.5 | Mốc đứng yên và mốc biết đi

Có một bài toán gần giống mà lần này giải được chính xác, không cần xấp xỉ. Trong mọi phân phối $p$, hãy tìm $p$ làm $\sum_ip_ir_i-\beta D(p\Vert q)$ lớn nhất, với $q$ cố định, $\beta>0$, reward hữu hạn, và $p$ chỉ dùng những kết quả mà $q$ có. Nghiệm là

$$p_i^*=\frac{q_i\exp(r_i/\beta)}{Z}$$

Tức là lấy $q$ rồi nghiêng nó về phía reward cao. Nhưng $q$ là ai?

Thử với $q=(1/2;\,1/2)$, reward chênh nhau $\ln3$, $\beta=1$. Tỉ lệ giữa hai hành động được nhân với $3$, nên xác suất hành động tốt là $3/4$. Giải lại bài toán lần nữa:

- Nếu $q$ là một mốc cố định, chẳng hạn mô hình SFT ban đầu, đáp án vẫn là $3/4$. Giải bao nhiêu lần cũng vậy.
- Nếu $q$ là policy của vòng trước, mốc giờ là $3/4$. Tỉ lệ lại nhân với $3$ thành $9$, và xác suất lên $9/10$. Vòng sau còn đi tiếp.

Cùng một công thức mà hai cuộc hành trình khác hẳn nhau. Mốc cố định giữ mô hình trong tầm của điểm xuất phát. Mốc biết đi chỉ giới hạn tốc độ mỗi vòng, còn sau nhiều vòng thì đi xa tới đâu cũng được.

Vài điều dễ nhầm khi áp dụng. Giữ $\beta$ cố định khác với giữ bán kính KL cố định: KL thực tế còn tùy $q$, tùy chênh lệch reward và khả năng của mô hình. Cộng một hằng số vào mọi reward không làm $p^*$ đổi, nhưng nhân reward lên thì bước đi mạnh hơn. Và một mạng nơ-ron có thể không biểu diễn được đúng $p^*$. [HF3](lesson:hf-objective) suy nghiệm này cho mốc cố định, [PG1](lesson:pg-surrogate) bàn vì sao mục tiêu thay thế cục bộ khác với return thật.

## KL2.6 | Mang cây thước vào vòng huấn luyện

PPO hay được mô tả là "giữ policy mới ở gần policy cũ". Nhìn kỹ thì phần clip của nó chỉ tác động lên tỉ số xác suất của những hành động đã được lấy mẫu. Nó không bắt mọi token, hay KL ở mọi trạng thái, phải nằm trong một quả cầu. Dừng sớm khi KL đo được vượt ngưỡng là một cách bổ sung, miễn là bạn biết mình đang đo chiều nào, trên mẫu lấy từ đâu, và sai số bao nhiêu.

Một thủ thuật khác là thay $F$ bằng $F+\lambda I$ để giải cho ổn định. Phần $\lambda I$ chính là cây thước Euclid quen thuộc được trộn thêm vào. Nó giúp phép tính dễ chịu hơn, đồng thời đổi luôn hướng đi, nên $\lambda$ là một lựa chọn cần ghi lại.

Với mỗi lần cập nhật, một dòng nhật ký có ích sẽ trả lời: checkpoint vòng trước là gì, mốc tham chiếu là gì, trạng thái lấy từ đâu, KL chiều nào, cộng hay lấy trung bình theo token, $\delta$ hoặc $\beta$ bao nhiêu, dùng phép xấp xỉ gì và quy tắc chấp nhận bước ra sao. Có những thông tin ấy, bạn so được KL dự đoán bởi hàm bậc hai với KL thật trên cùng một tập trạng thái cố định, và biết ngay xấp xỉ còn dùng được không.

Sau đó mới tới câu hỏi lớn hơn: chất lượng có tăng không, và ở các trạng thái chưa dùng để huấn luyện, mô hình trôi đi bao xa? Bước đi vừa vặn mà reward sai thì vẫn là đi sai chỗ.

[[25 code]]
.title KL2 · Đồng xu, bước đi và hai loại mốc
.prompt Trước khi chạy, hãy tính tay Fisher tại $u=0{,}25$ theo hai cách đặt tham số. Rồi đoán: với ngân sách $\delta=0{,}001$, KL thật sau một bước sẽ lớn hơn hay nhỏ hơn dự đoán? Cuối cùng, tính xác suất hành động tốt sau hai vòng nếu mốc biết đi.
.explain Fisher là $16/3$ và $3/16$, và hai hướng quy về xác suất đều bằng $0{,}1875$. Bước đi được dự đoán tốn $0{,}001$ nat, thực tế tốn khoảng $0{,}000968$: gần, nhưng không trùng. Phần cuối cho $3/4$ ở vòng đầu và $9/10$ khi vòng hai lấy kết quả vòng đầu làm mốc.
[[/]]

[[26 summary]]
.items
- Gần điểm xuất phát, KL là hàm bậc hai với ma trận Fisher làm độ cong. Xấp xỉ này cần xác suất dương và bước đi nhỏ so với chính các xác suất ấy.
- Natural gradient cho hướng tăng nhanh nhất trên mỗi nat KL. Nghịch đảo Fisher chỉ có nghĩa sau khi bỏ các hướng thừa, và thêm $\lambda I$ thì hướng đi cũng đổi.
- Mốc cố định giữ mô hình gần điểm xuất phát. Mốc lấy từ vòng trước chỉ giới hạn tốc độ của từng vòng.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Dịch logit theo hướng nào thì softmax không đổi, nên Fisher theo logit bằng $0$ ở hướng đó?
A) Mọi hướng
B) Chỉ hướng của token đích
*C) Cộng cùng một số vào mọi logit
D) Không có hướng nào như vậy
E: Cộng hằng số $c$ thì tử và mẫu của softmax cùng nhân $e^c$, triệt tiêu nhau. Vì có hướng miễn phí này, ma trận Fisher của toàn bộ logit không có nghịch đảo.

Q: Với $u=1/4$, Fisher theo xác suất $u$ và theo logit $z$ lần lượt bằng bao nhiêu?
*A) $16/3$ và $3/16$
B) $3/16$ và $16/3$
C) $1$ và $1$
D) $4$ và $4$
E: Theo $u$ là $1/[u(1-u)]=16/3$. Theo $z$ là $u(1-u)=3/16$.

Q: Công thức natural gradient trong bài giải chính xác bài toán nào?
A) Bước đi tối ưu cho mọi mạng nơ-ron, dài bao nhiêu cũng được
B) Bài toán giữ chất lượng trên mọi nhiệm vụ
C) Bài toán tối đa return ban đầu
*D) Bài toán đã xấp xỉ quanh một điểm, khi Fisher có nghịch đảo
E: Ta đã thay mục tiêu bằng hàm bậc nhất và KL bằng hàm bậc hai. Đi một bước thật thì phải kiểm tra lại cả hai, như TRPO làm khi dò lùi.

Q: $q=(0{,}5;\,0{,}5)$, reward chênh $\ln3$, $\beta=1$. Giải xong, lấy kết quả làm mốc mới rồi giải lần nữa. Xác suất hành động tốt lần lượt là bao nhiêu?
A) $0{,}75$ rồi $0{,}75$
*B) $0{,}75$ rồi $0{,}9$
C) $0{,}9$ rồi $0{,}75$
D) $0{,}5$ rồi $1$
E: Mỗi vòng, tỉ lệ giữa hai hành động nhân thêm $3$: từ $1$ lên $3$ rồi lên $9$. Nếu mốc đứng yên ở $q$ ban đầu thì đáp án là $0{,}75$ mãi.

Q: KL trung bình qua các trạng thái rất nhỏ. KL tại từng trạng thái có chắc cũng nhỏ không?
A) Có, trung bình đại diện cho tất cả
B) Có, nếu số trạng thái ít
*C) Không, một trạng thái hiếm vẫn có thể đổi rất mạnh
D) Có, nếu temperature bằng $1$
E: Trạng thái hiếm có trọng số nhỏ nên gần như không làm trung bình nhúc nhích, dù KL của riêng nó rất lớn.

Q: Thay $F$ bằng $F+\lambda I$ để giải cho ổn định thì hướng đi thế nào?
*A) Hướng đi đổi, vì cây thước đã trộn thêm phần Euclid
B) Hướng đi giữ nguyên, chỉ độ dài đổi
C) Phần clip của PPO trở thành ràng buộc cứng
D) Không còn cần xác suất dương nữa
E: Khi $\lambda$ lớn, hướng đi nghiêng dần về gradient thường, vốn phụ thuộc cách đặt tham số. Đây là một lựa chọn có ảnh hưởng, nên hãy ghi $\lambda$ vào nhật ký.

[[/]]
