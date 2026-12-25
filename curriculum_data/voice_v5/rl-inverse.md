@lesson rl-inverse | R25 | Inverse RL, MaxEnt & GAIL: Đoán Mục Đích Từ Hành Vi
@sig meaning.h3.p.p.p.anim.h3.p.p.formula.p.h3.p.p.p.h3.p.formula.p.p.h3.ul.h3.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Inverse RL: đoán mục đích từ hành vi
@short
Suy ngược phần thưởng
@lede
Có người cứ đi làm vòng qua công viên dù đường ấy dài hơn. Không cần hỏi, ta vẫn tính được với họ công viên đáng giá chừng năm phút. Bằng cách nào?
@studio
- Xem một người bạn gọi món nhiều lần, bạn đoán được họ thích gì. Dùng chuyện đó để giải thích inverse RL, rồi chỉ ra một trường hợp bạn sẽ đoán sai.
- Tự suy gradient của log-likelihood trong MaxEnt IRL, và nói bằng lời vì sao nó dừng lại khi hai trung bình bằng nhau.
- Mô hình trong bài vẫn cho đường kẹt xe 3%. Hãy đề xuất một đặc trưng mới để sửa, rồi nêu cách kiểm tra xem đặc trưng ấy có thật sự đúng.
@body

[[0 meaning]]
.why Trong RL, ai đó phải viết ra phần thưởng. Nhiều khi ta không viết nổi, nhưng lại có người làm rất tốt để mình quan sát. Bài này đi ngược chiều: từ hành vi của họ, đoán ra họ đang tối ưu điều gì.
.learn
- Giải thích vì sao cùng một hành vi có thể ứng với vô số phần thưởng.
- Khớp MaxEnt IRL trên bốn con đường và đọc được ý nghĩa của từng trọng số.
- So sánh behavior cloning, DAgger, GAIL và reward model: mỗi cách cần gì, cho gì.
- Biết khi nào không nên tin phần thưởng đã học.
.pre R1 về policy và phần thưởng; R13 về những cách sửa phần thưởng mà không đổi hành vi; IT6 về entropy cực đại.
.next O2 học thẳng hành vi thay vì phần thưởng; HF2 học phần thưởng từ so sánh thay vì từ việc làm mẫu; R26 về lý thuyết khám phá.
[[/]]

## R25.1 | Nhìn người khác làm, đoán họ muốn gì

Bạn theo dõi một người đi làm mỗi ngày. 60% số ngày họ đi qua công viên, dù đường đó dài hơn hai phút. Bạn không hỏi họ được, nhưng vẫn đoán ra: họ thích công viên, thích tới mức chịu bỏ thêm vài phút.

Suy luận ấy có tên là **inverse reinforcement learning**, viết tắt IRL. RL thường cho phần thưởng rồi đi tìm hành vi. IRL cho hành vi rồi đi tìm phần thưởng.

Sao không chép thẳng hành vi cho nhanh? Thử nghĩ tới hôm con đường quen bị rào lại. Người chỉ biết chép sẽ đứng ngẩn ra. Người biết *mục đích* thì tính lại được đường khác. Phần thưởng là cách mô tả ngắn gọn hơn, và dễ mang sang hoàn cảnh mới hơn.

[[5 anim]]
% scene=irl id=anim-rl-inverse-1
.lens Để model nhìn thấy cả số phút lẫn công viên, rồi bỏ đặc trưng công viên đi. Xem nó khớp kém ở những con đường nào.
[[/]]

## R25.2 | Bài toán có vô số đáp án

Nghe hợp lý, nhưng có một rắc rối ngay từ đầu. Giả sử phần thưởng bằng 0 ở mọi nơi. Khi đó hành vi nào cũng tối ưu như nhau, nên phần thưởng rỗng tuếch này giải thích được *mọi* hành vi. Một ví dụ khác: cộng 7 điểm vào mọi con đường thì không lựa chọn nào thay đổi. R13 đã cho ví dụ thứ ba, khi thưởng thêm theo potential mà policy tốt nhất vẫn y nguyên; lúc ấy đó là tin vui, còn bây giờ nó là rắc rối. Vậy nhìn hành vi không đủ để xác định phần thưởng. Ta phải thêm một nguyên tắc để chọn trong vô số đáp án.

[MaxEnt IRL](https://cdn.aaai.org/AAAI/2008/AAAI08-227.pdf) mô tả mỗi đường đi $\tau$ bằng một vài đặc trưng $f(\tau)$, ví dụ số phút và có qua công viên không. Nguyên tắc của nó là: trong mọi cách phân bổ xác suất có đặc trưng trung bình khớp với người thật, hãy lấy cách **ít giả định thêm nhất**, tức là có entropy lớn nhất. Đó là nguyên lý entropy cực đại ở IT6, nơi ta đoán một con xúc xắc khi chỉ biết trung bình của nó. Lời giải ở đây cũng cùng dạng, một softmax trên điểm $\theta^\top f(\tau)$ của từng đường:

[[9 formula]]
% công thức (giữ nguyên): P_\theta(\tau)=\frac{\exp(\theta^\top f(\tau))}{\sum_{\tau'}\exp(\theta^\top f(\tau'))},\qquad \nabla_\theta\log P(\text{mẫu})=\bar f_{\text{người}}-\mathbb E_{P_\theta}[f]
.cap $\theta$ cho biết mỗi đặc trưng đáng giá bao nhiêu điểm. Gradient là trung bình đặc trưng của người trừ trung bình của mô hình.
[[/]]

Hai số hạng của gradient đến từ hai phần của $\log P$. Tử số cho $\theta^\top f(\tau)$, đạo hàm theo $\theta$ là $f$ của đường mà người đã đi. Mẫu số cho $-\log\sum\exp$, đạo hàm là trừ đi trung bình của $f$ theo chính mô hình. Đây là "nhãn trừ dự đoán" quen thuộc của cross-entropy ở IT3, chỉ đổi token thành con đường.

Nhờ vậy gradient đọc được thành lời. Người đi qua công viên nhiều hơn mô hình thì tăng điểm cho công viên. Mô hình đi đường dài nhiều hơn người thì trừ điểm cho mỗi phút. Khi hai trung bình bằng nhau, việc học dừng lại.

:::far Cùng một công thức, đi hai chiều
[HF3](lesson:hf-objective) cho trước phần thưởng $r$ và tìm policy tốt nhất khi phải ở gần mô hình tham chiếu $q$. Nghiệm là $\pi^*(y)$ tỉ lệ với $q(y)\,e^{r(y)/\beta}$. Cho $q$ đều và $\beta=1$, bạn được đúng softmax vừa rồi, với $r=\theta^\top f$. RLHF đi từ phần thưởng tới xác suất, MaxEnt IRL đứng ở xác suất và hỏi ngược lại phần thưởng. Vì thế một chỗ mơ hồ ở chiều này, như hằng số cộng thêm, lại vô hại ở chiều kia.
:::

## R25.3 | Tính với bốn con đường

Ta đưa số vào. Mỗi đường có hai đặc trưng, số phút và có qua công viên không: đường lớn $(10,\,0)$, công viên $(12,\,1)$, vòng xa $(20,\,1)$, kẹt xe $(18,\,0)$. Người này đi đường lớn 30% số ngày, công viên 60%, vòng xa 10%. Trung bình là $0{,}3\times10+0{,}6\times12+0{,}1\times20=12{,}2$ phút, và 70% số ngày có qua công viên.

Khớp xong, ta được $\theta=-0{,}275$ cho mỗi phút và $+1{,}397$ cho công viên. Bản thân hai con số khó cảm nhận, nhưng chia chúng cho nhau thì ra $1{,}397/0{,}275\approx5{,}1$: một lần qua công viên đáng giá khoảng 5,1 phút. Đây là lời đoán có thể kiểm chứng. Nếu có thêm một đường qua công viên mà dài hơn đường lớn 4 phút, mô hình dự đoán người này vẫn thích nó hơn đường lớn, vì 4 còn nhỏ hơn $5{,}1$.

Phân phối mà mô hình khớp được là 27% đường lớn, 63% công viên, 7% vòng xa và 3% kẹt xe. Khoan, người thật chưa bao giờ đi đường kẹt xe, 3% ấy ở đâu ra? MaxEnt chỉ hứa khớp **trung bình đặc trưng**, không hứa khớp từng con đường. Nếu 3% đó quan trọng với bạn, tức là bộ đặc trưng còn thiếu điều gì đó.

## R25.4 | GAIL: bỏ qua bước viết ra phần thưởng

Với bốn con đường, tính trung bình của mô hình là chuyện một dòng code. Trong bài toán lớn, mỗi lần đổi $\theta$ ta phải giải lại cả một bài RL. [GAIL](https://arxiv.org/abs/1606.03476) tìm một lối tắt: huấn luyện một bộ phân biệt $D$ để tách hành vi của người khỏi hành vi của agent, rồi thưởng cho agent khi nó khiến $D$ tưởng nhầm là người.

[[17 formula]]
% công thức (giữ nguyên): D^*(s,a)=\frac{p_{\text{người}}(s,a)}{p_{\text{người}}(s,a)+p_{\text{agent}}(s,a)}
.cap Bộ phân biệt tốt nhất trả về phần đóng góp của người trong tổng tần suất hai bên ở cặp $(s,a)$.
[[/]]

Cho agent ban đầu chọn đều bốn đường, mỗi đường $0{,}25$. Với đường công viên, $D^*=0{,}6/(0{,}6+0{,}25)=0{,}706$. Ba đường còn lại: đường lớn $0{,}545$, vòng xa $0{,}286$, kẹt xe $0$. Công viên được thưởng nhiều nhất vì người đi nó nhiều hơn agent. Khi agent khớp hoàn toàn, $D^*=0{,}5$ ở mọi nơi và không còn tín hiệu để học thêm. Như vậy phần thưởng của GAIL thay đổi theo agent. Với $\theta$ ở trên, bạn còn thử mang được sang một thành phố khác; còn $D$ chỉ nói "lúc này agent khác người ở đâu".

So với việc chép hành vi, GAIL có một lợi thế: nó chấm những trạng thái mà agent **tự đi tới**. Lỡ lạc sang chỗ lạ, agent bị trừ điểm ở đó và học cách quay về, điều mà behavior cloning không dạy. Cái giá là phải tương tác với môi trường, và huấn luyện hai mạng đối đầu nhau vốn khó ổn định.

## R25.5 | Đặt cạnh các phương pháp đã học

Tới đây bạn đã biết khá nhiều cách học từ người hoặc từ mô hình giỏi hơn. Xếp chúng cạnh nhau, điểm khác nhau chính là *cần xin gì* từ người thầy.

- Behavior cloning ([O2](lesson:orl-bc)): chép hành động ở những trạng thái người đã đi qua. Rẻ, nhưng lỗi nhỏ cộng dồn.
- DAgger ([OD2](lesson:od-state-coverage)): agent đi, người ghi nhãn ngay tại chỗ agent tới. Phải hỏi được người.
- On-policy distillation ([bài 3](lesson:opd)): giống DAgger, nhưng người thầy là một mô hình và cho cả phân phối thay vì một hành động.
- IRL và GAIL: chỉ cần mẫu hành vi, không cần hỏi thêm, nhưng cần môi trường để thử.
- Reward model trong RLHF ([HF2](lesson:hf-reward)): cũng học phần thưởng từ người, nhưng từ việc **so sánh** hai câu trả lời thay vì từ việc làm mẫu. Bradley–Terry và MaxEnt IRL đều dùng hàm mũ của điểm số.

## R25.6 | Những điều IRL không cho bạn

Quay lại người đi làm. Giả sử họ đi qua công viên chỉ vì không biết có đường lớn. IRL vẫn kết luận họ thích công viên. Nó gán mọi thói quen, mệt mỏi và thiếu thông tin cho "sở thích", vì nó giả định người ta chọn gần đúng theo điều mình muốn.

Cái bẫy thứ hai nguy hiểm hơn khi bạn đem phần thưởng ấy đi dùng. Nó chỉ đáng tin quanh vùng có mẫu. Giao cho một agent mạnh tối ưu, agent sẽ tìm tới những nơi chưa ai từng đi, và ở đó phần thưởng chỉ là phép ngoại suy. Bạn sẽ gặp lại đúng cái bẫy này với reward model ở [RM4](lesson:rm-overoptimization). Vì vậy, trước khi dùng một phần thưởng đã học để huấn luyện, hãy thử thay đổi môi trường rồi xem hành vi nó dự đoán có còn hợp lý không.

## R25.7 | Kiểm tra bằng cách đổi thế giới

Ta thử ngay với bốn con đường, bằng hai thay đổi. Thay đổi đầu tiên: mở thêm một đường 11 phút có qua công viên. Với $\theta$ đã học, mô hình đoán đường này sẽ được chọn nhiều nhất, khoảng 45%. Giờ chỉ việc chờ xem người thật có làm vậy không.

Thay đổi thứ hai: bỏ đặc trưng công viên rồi khớp lại từ đầu. Mô hình chỉ còn số phút để giải thích mọi chuyện. Nó đoán đường lớn được chọn 49% số lần, trong khi người thật chỉ 30%, và gán hơn 10% cho đường kẹt xe chưa ai đi. Gặp một kết quả khớp tệ như vậy, đừng vội kết luận người này kỳ lạ. Thường là ta đã quên hỏi về công viên.

[[27 code]]
.title R25 · Khớp MaxEnt IRL trên bốn con đường
.prompt Tính tay đặc trưng trung bình của người và bốn giá trị $D^*$ trước khi chạy. Sau đó thêm vào `paths` một đường mới 11 phút có qua công viên, giữ nguyên `theta` đã học, rồi xem phân phối mới.
.explain Trọng số hội tụ về $-0{,}275$ mỗi phút và $+1{,}397$ cho công viên, đổi ra khoảng $5{,}1$ phút. Đặc trưng trung bình khớp với người, trong khi đường kẹt xe vẫn giữ 3%. Dòng "cộng 7" cho thấy hằng số chung không đổi tỉ lệ giữa hai đường.
[[/]]

[[28 conceptlab]]
% model=softmax id=clab-rl-inverse
.lens MaxEnt IRL biến điểm của các con đường thành xác suất bằng đúng hàm softmax này. Coi mỗi token là một con đường, tăng điểm của B và xem các đường khác mất bao nhiêu xác suất.
[[/]]

[[29 summary]]
.items
- IRL đi từ hành vi về phần thưởng. Vì có vô số phần thưởng hợp với cùng một hành vi, luôn phải thêm một nguyên tắc để chọn.
- MaxEnt khớp trung bình của các đặc trưng, không khớp từng hành vi. Khớp kém thường báo hiệu thiếu đặc trưng.
- Phần thưởng học được chỉ đáng tin quanh vùng có mẫu. Hãy đổi môi trường để thử trước khi cho agent tối ưu nó.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Cộng cùng một hằng số vào phần thưởng của mọi con đường. Lựa chọn của người đi thay đổi thế nào?
*A) Không đổi
B) Nghiêng về đường ngắn
C) Nghiêng về đường dài
D) Trở thành chọn đều
E: Mọi đường cùng tăng như nhau nên thứ tự hơn kém giữ nguyên. Đây là một lý do hành vi không xác định được phần thưởng duy nhất.

Q: Gradient của MaxEnt IRL là hiệu giữa hai đại lượng nào?
A) Phần thưởng thật và phần thưởng đoán
B) Loss của actor và loss của critic
C) Hai learning rate
*D) Đặc trưng trung bình của người và của mô hình
E: Người có nhiều đặc trưng nào hơn mô hình thì điểm của nó tăng. Hai trung bình bằng nhau thì gradient bằng 0.

Q: Trọng số học được là $-0{,}275$ cho mỗi phút và $+1{,}397$ cho công viên. Đi qua công viên đáng giá khoảng bao nhiêu phút?
A) $12{,}2$ phút
B) $0{,}2$ phút
*C) $5{,}1$ phút
D) $1{,}4$ phút
E: Số phút phải bỏ thêm để triệt tiêu $1{,}397$ điểm là $1{,}397/0{,}275\approx5{,}1$. Con số $12{,}2$ là số phút đi trung bình mỗi ngày.

Q: Người không bao giờ đi đường kẹt xe, vậy mà mô hình vẫn cho nó 3%. Vì sao?
A) Vì dữ liệu bị ghi sai
*B) Vì MaxEnt chỉ khớp trung bình đặc trưng
C) Vì đó là đường ngắn nhất
D) Vì softmax phải cho ra số 0
E: Softmax luôn để lại một ít xác suất cho mọi lựa chọn. Muốn đẩy 3% này xuống, cần thêm đặc trưng nói lên điều người ta ghét ở con đường ấy.

Q: Trong GAIL, khi agent hành xử giống hệt người, $D^*$ bằng bao nhiêu?
A) 0
B) $0{,}95$
*C) $0{,}5$
D) 1
E: Hai tần suất bằng nhau nên tỉ số là một nửa. Bộ phân biệt chỉ còn đoán mò, và agent không còn tín hiệu để học thêm.

Q: Khác biệt chính của GAIL so với behavior cloning là gì?
A) Không cần mẫu của người
*B) Học trên những trạng thái agent tự đi tới
C) Không cần mạng nơ-ron
D) Không cần môi trường
E: Behavior cloning chỉ thấy những nơi người đã đi. GAIL cho agent chạy thử và chấm cả chỗ nó đi lạc, nên agent học được cách quay về.
[[/]]
