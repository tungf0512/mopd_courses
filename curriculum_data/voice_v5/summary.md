@lesson summary | 11 | Tổng kết: từ nền tảng đến thiết kế và kiểm chứng post-training
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.mathdeep.p.h3.p.p.h3.p.p.h3.p.p.h3.p.anim.h3.p.formula.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Tổng kết: chọn phương pháp, rồi chứng minh là nó có ích
@short
Tổng kết & chặng tiếp theo
@lede
Bạn đã gặp rất nhiều cái tên: PPO, GRPO, DPO, OPD, MOPD. Nếu sáng mai có người đưa cho bạn một mô hình và nói "làm nó tốt hơn", bạn sẽ bắt đầu từ đâu, và làm sao biết là mình đã xong?
@studio
- Một nghiên cứu sinh mới vào nhóm hỏi: "Em nên dùng DPO, GRPO hay OPD?" Hãy trả lời bằng cách hỏi ngược lại xem bạn ấy có loại phản hồi nào. Cho một ví dụ cụ thể và một trường hợp lời khuyên của bạn sẽ sai.
- Không nhìn bài, hãy suy lại nghiệm tối ưu $p^*$ của bài toán reward trừ KL, rồi chứng minh khoảng cách tới tối ưu bằng $\beta\,\mathrm{KL}(p\,\|\,p^*)$. Chỉ ra bước nào cần $q$ dương và bước nào cần chọn $p$ tùy ý.
- Nhớ lại một lần bạn, hoặc một bài báo bạn đọc, kết luận "kỹ năng cũ vẫn giữ nguyên". Bằng chứng khi đó là gì? Đề xuất một biên chấp nhận, một đơn vị đo độ bất định và một kết quả có thể bác bỏ kết luận ấy.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Các chương trước cho bạn từng món đồ nghề. Chương này nối chúng thành một chuỗi quyết định: chọn tín hiệu học dùng được, viết rõ mục tiêu, cách ước lượng và optimizer, rồi đo xem mô hình tiến bộ ở đâu, có đánh mất gì không. Ta cũng tập phân biệt điều chứng minh được bằng toán, điều đọc được từ nguồn và điều phải đo mới biết.
.learn
- Chọn phương pháp dựa vào phản hồi bạn thật sự có, thay vì dựa vào tên thuật toán đang nổi.
- Suy ra khoảng cách tới tối ưu của bài toán reward trừ KL, và biết nó ngừng đúng ở đâu.
- Phân biệt điểm số đẹp, bằng chứng giữ được kỹ năng cũ, và bằng chứng tương đương.
- Ghi lại quá trình lựa chọn để kết luận không vượt quá những gì đã đo.
.pre Bài 1–10; CS1 (so sánh các thành phần cho công bằng), CS2 (đọc bảng benchmark) và NE1 (đếm chi phí). Loạt bài MR ngay sau đó mở từng câu hỏi còn bỏ ngỏ.
.next SY1 (chứng minh giữ được kỹ năng), SY2 (điểm của phương án được chọn còn đáng tin không), SY3 (từ bằng chứng tới quyết định); MR10 và D5 để làm capstone.
[[/]]

## 11.1 | Bốn câu hỏi cho mọi hệ thống post-training

Hai nhóm cùng nói "chúng tôi dùng OPD", mà hệ thống của họ có thể chẳng giống nhau mấy. Muốn biết họ thật sự làm gì, hãy hỏi bốn câu. Prefix (phần chữ đã viết ra tới lúc này) được sinh bởi policy nào? Phản hồi nhìn thấy được là gì: reward cuối, điểm từng bước, văn bản của teacher, log-xác suất của token đã chọn, hay cả phân phối? Mục tiêu trên giấy là gì? Và cách ước lượng cùng optimizer nào thật sự đang chạy? Đổi câu trả lời này thì ba câu kia vẫn có thể giữ nguyên, nên chỉ so tên thuật toán sẽ bỏ sót đúng phần quan trọng.

Thử với GRPO ở bài 2 và OPD ở bài 3. Câu thứ nhất, hai bên trả lời giống nhau: student tự viết. Tới câu thứ hai thì tách ra: GRPO nhận một điểm cho cả câu, OPD nhận ý kiến của teacher ở từng token. Mục tiêu và cách ước lượng khác nhau là do câu thứ hai mà ra.

Có hai cặp hay bị nhập làm một. Người ta dễ nghĩ student tự sinh prefix thì phải đi với reverse KL. Thật ra forward KL theo từng token vẫn tối ưu được trên prefix do student sinh: ai viết prefix và phạt chênh lệch theo chiều nào là hai núm vặn riêng.

Cặp thứ hai khó thấy hơn. Người ta dễ nghĩ rollout do student sinh thì gradient tự khắc là gradient chính xác của mục tiêu cả chuỗi. Nhưng khi tham số đổi, student cũng viết ra những prefix khác. Nếu bạn đã bỏ qua việc phân phối prefix đổi theo tham số, gradient ấy vẫn thiếu một phần. Cách tránh nhầm là ghi riêng ba thứ: ai sinh mẫu, loss là gì, chỗ nào bị ngắt gradient. Sau đó hãy nói rõ kết quả đúng tại một prefix cố định hay trên cả quỹ đạo. MR2 tính phần thiếu ấy trên một cái cây hai bước, còn R14 nhắc rằng loss giảm chưa phải là điểm tăng.

[[5 anim]]
% scene=opdloop id=anim-summary-1
.lens Nhìn lại vòng OPD lần cuối. Ở mỗi mũi tên, tự hỏi: nếu tham số của student đổi, mũi tên này có đổi theo không?
[[/]]

[[6 conceptlab]]
% model=evidence id=summary-lab-1
.lens Giữ nguyên mức cải thiện rồi kéo sai số chuẩn lên cao dần. Tới lúc nào thì kết luận "không kém hơn" không còn đứng được, dù con số ở giữa chưa hề đổi?
[[/]]

## 11.2 | Học từ teacher và học từ reward trả lời hai câu hỏi khác nhau

Trong bốn câu hỏi, câu về phản hồi chia các phương pháp ra rõ nhất. Distillation hỏi: "Teacher sẽ làm gì ở đây?" RL theo kết quả hỏi: "Làm vậy có thành công không?" Reward tập thể lại hỏi một câu khác nữa: "Cả đội có thành công không?" Vì thế reward tập thể không đồng nghĩa với có nhiều teacher.

Mỗi tín hiệu có điểm mù riêng. Một teacher giỏi trung bình vẫn có thể sai ở đúng prompt trước mặt. Một đội đạt reward cao cũng không cho biết thành viên nào đã tạo ra cải thiện. Vậy hãy chọn theo tín hiệu bạn có, chi phí bạn chịu được và lỗi bạn cần sửa.

Thêm nhiều teacher mở ra khả năng gộp nhiều kỹ năng vào một student, nhưng student không vì thế mà giữ trọn kỹ năng của từng người. Bộ chọn teacher, bộ kiểm tra, tokenizer, độ dài câu trả lời, xung đột gradient và trạng thái optimizer đều có thể làm kết quả đổi. Cũng vì vậy, những case study trong khóa học là bằng chứng có điều kiện của từng hệ thống, chưa nói được rằng mọi mô hình hàng đầu dùng cùng loss hay cùng hạ tầng. Khi cần một con số về tham số, ngữ cảnh hay benchmark, hãy mở đúng báo cáo kỹ thuật và đúng phiên bản được dẫn trong bài.

## 11.3 | Vượt teacher về reward: một ví dụ tính được bằng tay

Dùng chung hai loại tín hiệu thì gặp một câu người mới hay thắc mắc: nếu student học theo teacher, sao nó lại có thể giỏi hơn teacher? Ta thử với ví dụ nhỏ nhất: một tình huống, hai hành động, teacher phân vân hoàn toàn với $q=[0{,}5;\,0{,}5]$. Giả sử ta biết chính xác reward là $R=[1;\,0]$. Ta tìm phân phối $p$ làm lớn nhất reward kỳ vọng trừ đi $\beta$ lần khoảng cách reverse KL tới teacher, với $\beta=1$ và $p$ được chọn tự do.

Đây vẫn là bài toán reward trừ KL ở HF3, chỉ khác là người ngồi ở vị trí $q$ bây giờ là teacher chứ không phải mô hình SFT. Nghiệm viết ra được. Nó chỉ nói về một tình huống cố định; lỗi của mô hình reward hay chuyện phân phối prefix thay đổi khi huấn luyện LLM đều nằm ngoài.

[[12 mathdeep]]
% công thức (giữ nguyên): \max_p\ \mathbb E_p[R]-\beta D_{\rm KL}(p\Vert q),\qquad p^*(a)=\frac{q(a)e^{R(a)/\beta}}{\sum_bq(b)e^{R(b)/\beta}}
.name Phân phối tối ưu khi thưởng reward và phạt rời xa teacher
.whole Với $\beta>0$, reward hữu hạn và $q$ dương trên mọi hành động đang xét, ta viết Lagrangian với ràng buộc tổng của $p$ bằng 1, cho đạo hàm bằng 0 và giải ra nghiệm bên trên. Đây là kết quả suy ra bằng toán cho ví dụ này.
.intuition Teacher là điểm neo. Reward kéo xác suất nghiêng về hành động tốt hơn, còn KL là sợi dây giữ cho $p$ không trôi quá xa điểm neo. $\beta$ là độ chặt của sợi dây.
[[/]]

Thay số vào. Trọng số của hai hành động là $0{,}5e$ và $0{,}5$; chia cho tổng thì $0{,}5$ triệt tiêu, còn $p^*=[e/(e+1);\,1/(e+1)]\approx[0{,}731059;\,0{,}268941]$. Teacher có reward kỳ vọng $0{,}5$, còn $p^*$ có khoảng $0{,}731059$. Cái giá phải trả là $\mathrm{KL}(p^*\,\|\,q)\approx0{,}110944$, nên giá trị mục tiêu khoảng $0{,}620115$, vẫn cao hơn mức $0{,}5$ khi đứng yên tại $p=q$. Vậy là vượt được teacher.

Hãy thử tăng $\beta$ và xem $p^*$ bị kéo về gần $q$ ra sao. Có một điều cần nhớ: student vượt teacher theo **đúng cái reward đã viết ra**. Nếu reward đo sai, nó chỉ giỏi hơn trong việc khai thác chỗ sai ấy, như reward hacking ở B6.

## 11.4 | Kỹ năng code tăng, toán giảm: khoan đổ cho teacher

Từ một tình huống sang nhiều miền, mọi chuyện rối hơn. Kỹ năng code tăng, toán giảm, và phản xạ đầu tiên thường là "các teacher xung đột với nhau". Trước khi tin, hãy đo hai thứ đơn giản hơn.

Thứ nhất là trọng số: số prompt bằng nhau không có nghĩa là số token bằng nhau, và lấy trung bình loss theo mọi token cho kết quả khác với lấy trung bình theo từng miền. Miền nào viết dài thì tự khắc nặng ký hơn. Thứ hai là bước cập nhật thật: hai gradient có cosine không âm, tức là không chỉ về hai phía ngược nhau, vẫn có thể cho một bước AdamW làm hại một miền, vì bước ấy còn phụ thuộc trạng thái optimizer, clipping và weight decay. MR3–MR5 dạy cách đo từng tầng.

Đo xong mới tới so sánh. Hãy chốt bạn muốn ước lượng tác dụng của một thành phần hay của cả công thức huấn luyện, và trục ngân sách nào được giữ cố định. Một thay đổi trong hệ on-policy thường kéo theo thay đổi ở dữ liệu thu được, nên khó mà khóa mọi thứ cùng lúc. Khi báo cáo, đưa ra điểm từng nhiệm vụ, số token sinh ra và giữ lại, công việc của teacher và bộ chấm, thời gian chạy, độ bất định theo đơn vị phù hợp. CS1 và NE1 bàn kỹ về ngân sách và mốc so sánh; SY1 và SY2 thêm phần biên chấp nhận và quá trình lựa chọn.

## 11.5 | Bạn đã hiểu thật chưa?

Các mục trên toàn lời khuyên, và lời khuyên thì đọc xong rất dễ gật đầu. Đúng bảy trên mười câu quiz cho biết bạn nhớ bài, chưa cho biết bạn dùng được nó. Thay vào đó, hãy tự làm ba sản phẩm có thể kiểm tra:

- Giải một ví dụ số từ đầu, nêu đúng giả định và vùng xác suất khác 0.
- Viết hoặc sửa một đoạn code, rồi giải thích vì sao test của bạn bắt được lỗi.
- Thiết kế một ablation có thể bác bỏ chính ý tưởng bạn thích.

Vài ngày sau, làm lại với một biến thể khác. Khoảng nghỉ ấy giúp bạn phân biệt "mình nhớ ra được" với "mình vừa mới nhìn thấy công thức".

Nếu chưa biết tự hỏi gì, đây là vài câu để bắt đầu, kèm nơi tra lại sau khi đã thử:

- PPO clipping làm mất động lực học ở vùng nào, và vì sao tỉ số xác suất vẫn có thể vượt ra ngoài biên? (PG2)
- Baseline phụ thuộc vào chính mẫu đang xét thì gây ra chuyện gì? (PG3)
- KL theo từng token và KL theo cả chuỗi khác nhau ở đâu? (IT8)
- Khi teacher chỉ trả về văn bản, tỉ số log-xác suất nào bạn không thể thấy? (MR11)
- Pass@k với số mẫu hữu hạn nói được gì, và không nói được gì, về một xác suất thành công rất nhỏ? (C1, C2)

Với mỗi câu, hãy kèm một ví dụ hoặc phản ví dụ. Một câu trả lời trôi chảy mà không có ví dụ thường là dấu hiệu bạn mới thuộc lời.

## 11.6 | Từ bài học tới một nghiên cứu kiểm chứng được

Khi bước sang làm thật, hãy chọn một thiết lập nhỏ nhưng còn giữ nguyên cơ chế bạn quan tâm. Đọc mã nguồn, làm phần đại số và thử trên một batch cố định trước khi bỏ tiền chạy mô hình. Trên đường đi, bạn sẽ tạo ra những loại sản phẩm rất khác nhau: code chạy qua bước kiểm tra cú pháp, một phép tính hữu hạn cho đáp số đúng, và một phép đo trên mô hình thật. Đừng lấy loại này thay cho loại kia. Công thức chạy GPU còn đòi đúng phiên bản, dữ liệu và phần cứng, nên cài đặt thành công chưa nghĩa là bạn đã tái lập được kết quả của tác giả.

Với mỗi bài báo mới, hãy kẻ một bảng bốn cột: khẳng định, bằng chứng trực tiếp, giả định, và khi nào nó hỏng. Tách rõ ba nguồn thông tin là số tác giả báo cáo, số bạn tự tính và điều bạn suy luận. Khi công bố việc của mình, đưa ra cả lần thất bại, seed, config và đường cong, chứ đừng chỉ đưa điểm cao nhất. Một kết luận hẹp mà ai cũng kiểm tra lại được có ích hơn một kết luận rộng không ai kiểm được. Còn việc nó có đúng với tokenizer, miền hay quy mô khác không là một giả thuyết mới, cần dữ liệu mới.

## 11.7 | Bạn có loại phản hồi nào?

Giờ ta trả lời câu hỏi ở đầu bài: có người đưa bạn một mô hình và nói "làm nó tốt hơn", bạn bắt đầu từ đâu? Từ thứ bạn đang cầm trong tay.

**Bạn có văn bản mẫu.** SFT tăng xác suất của những câu mẫu ấy. Việc cần kiểm tra là tokenizer, phép dịch nhãn, mặt nạ và độ phủ của dữ liệu.

**Bạn có các cặp sở thích.** DPO, IPO và SimPO đều dùng được, nhưng mỗi cách có giả định riêng về mô hình tham chiếu và độ dài. Nếu nhãn chỉ là "được" hoặc "không được" cho từng câu riêng lẻ thì đó là đất của KTO. Đừng đổi tên cột xếp hạng thành "reward" rồi coi nó như điểm số thật. Các bài HF1–HF7 và nhánh DP, IP, SP, KT đi theo từng loại phản hồi này.

**Bạn chấm được kết quả và sinh được rollout.** Hãy viết mục tiêu RL trước, rồi chọn cách ước lượng: PPO với hàm giá trị, baseline theo nhóm, hay cách khác tùy phương sai và chi phí. RLVR cho biết reward kiểm chứng được; nó chưa quyết định giúp bạn PPO hay GRPO. VR4 đặt bốn lựa chọn baseline cạnh nhau.

**Bạn hỏi được xác suất của teacher ngay tại trạng thái của student.** OPD là một ứng viên. Có nhiều teacher thì bạn phải lo thêm việc chọn teacher, thông tin mỗi bên nhìn thấy và ngân sách. [KD4](lesson:kd-contracts), [MI1](lesson:mi-objectives) và [MR11](lesson:mr11) giúp bạn biết mục tiêu nào khả thi với những gì teacher chịu trả về.

Có hai giới hạn hay bị quên. Teacher hộp đen chỉ trả văn bản thì bạn không tính được tỉ số log-xác suất giữa student và teacher trên từng token. Còn nếu bạn chỉ có sẵn nhãn theo cặp mà không thu thêm được phản hồi, bạn chưa thể so với RL trực tuyến; muốn so thì phải có thêm quyền thu dữ liệu.

Vì vậy, trước khi chốt, hãy viết ra nhiệm vụ và quần thể, phản hồi đang có, baseline, mục tiêu dự định, và một phép đo phân biệt được các giả thuyết hỏng khác nhau.

[[25 anim]]
% scene=depgraph id=anim-summary-2
.lens Lần theo các mũi tên phụ thuộc: đổi một ô ở gốc thì những ô nào phía sau đổi theo?
[[/]]

## 11.8 | Làm sao biết một phân phối còn cách tối ưu bao xa?

Chọn xong phương pháp, bạn sẽ muốn biết nó còn cách đích bao xa. Với bài toán ở mục 11.3, câu này có lời đáp chính xác. Ta đã có $p^*$; giờ ai đó đưa bạn một phân phối $p$ bất kỳ, và bạn cần biết nó kém tối ưu bao nhiêu mà không phải thử mọi khả năng.

Đặt $Z=\sum_a q(a)\exp(R(a)/\beta)$, tức mẫu số của $p^*$. Vẫn cần $\beta>0$, $q$ đã chuẩn hóa và dương, reward hữu hạn. Lấy log của $p^*$ ta được $\log p^*(a)=\log q(a)+R(a)/\beta-\log Z$. Thay vào định nghĩa $\mathrm{KL}(p\,\|\,p^*)=\mathbb E_p[\log p-\log p^*]$, ta có

$$\mathrm{KL}(p\,\|\,p^*)=\mathrm{KL}(p\,\|\,q)-\frac{\mathbb E_p[R]}{\beta}+\log Z$$

Nhân cả hai vế với $\beta$ rồi chuyển vế, để $\mathbb E_p[R]-\beta\,\mathrm{KL}(p\,\|\,q)$ đứng một mình. Đó chính là mục tiêu của ta, gọi là $J(p)$:

[[28 formula]]
% công thức (giữ nguyên): J(p)=\mathbb E_p[R]-\beta D_{\rm KL}(p\Vert q)=\beta\log Z-\beta D_{\rm KL}(p\Vert p^*).
.cap Giá trị của $p$ bằng mức cao nhất có thể, $\beta\log Z$, trừ đi $\beta$ lần khoảng cách từ $p$ tới $p^*$.
[[/]]

KL không bao giờ âm, nên $J(p)\le\beta\log Z$, và chỉ bằng nhau khi $p=p^*$. Phần còn thiếu đúng bằng $J^*-J(p)=\beta\,\mathrm{KL}(p\,\|\,p^*)$. Kiểm tra với teacher: tại $p=q$ phần thiếu là $0{,}620115-0{,}5\approx0{,}1201$, và đó cũng là giá trị KL khi bạn tính trực tiếp. Công thức đúng cho mọi $p$, nên bạn không cần thử trên lưới để biết mình đã tới đích hay chưa.

Bây giờ xem nó ngừng đúng ở đâu. Nếu student là một mạng không biểu diễn nổi $p^*$, thì tốt nhất nó cũng chỉ tìm được điểm gần $p^*$ nhất theo $\mathrm{KL}(p\,\|\,p^*)$ trong khả năng của mình. Nếu $q(a)=0$ mà $p$ vẫn đặt xác suất dương vào $a$, reverse KL là vô hạn; bạn phải chọn giữa giới hạn vùng hành động và đổi mô hình tham chiếu. Cộng cùng một hằng số vào mọi reward thì $p^*$ không đổi, nhưng nhân reward lên mà giữ $\beta$ thì sự đánh đổi đổi hẳn. Và việc biết nghiệm chưa cho biết optimizer có đi tới đó khi huấn luyện LLM hay không.

:::far Bạn đã gặp đẳng thức này với tên khác
Ở IT6.5, $\log p_\theta(x)$ bằng ELBO cộng một KL, nên khoảng hở giữa ELBO và cái trần đúng bằng KL ấy. Ở đây $\beta\log Z$ bằng $J(p)$ cộng $\beta\,\mathrm{KL}(p\,\|\,p^*)$. Cùng một khuôn: một cái trần khó tính, một đại lượng tính được nằm dưới nó, và phần hở là KL tới lời giải tối ưu. Suy luận biến phân đi tìm posterior, RLHF đi tìm policy tốt nhất. Bạn thử chỉ ra: ai giữ vai $p^*$ trong IT6.5?
:::

## 11.9 | "Vẫn giữ được kỹ năng cũ": nói câu này cần gì?

Công thức trên đo khoảng cách tới một mục tiêu đã viết ra. Người dùng thì hỏi câu khác: những gì mô hình cũ làm được, mô hình mới còn làm được không? Một bảng checkpoint theo từng miền cho bạn thấy điểm tăng giảm ở đâu. Nó chưa đủ để nói kỹ năng cũ còn nguyên trên cả quần thể câu hỏi. Muốn nói vậy, bạn phải chọn **trước** một biên $\delta$ cho mỗi miền, tức là giảm bao nhiêu thì còn chấp nhận, rồi chọn mốc so sánh và đơn vị tính độ bất định. "Không thấy khác biệt có ý nghĩa thống kê" chưa phải là tương đương, vì có thể bạn chỉ đo quá ít.

[SY1](lesson:sy-retention-evidence) có hai ví dụ đáng nhớ. Trong ví dụ đầu, trung bình tăng $0{,}6$ điểm mà vẫn có một miền chưa qua được tiêu chuẩn. Trong ví dụ sau, mô hình giảm nhẹ và ta thấy rõ là nó giảm, vậy mà nó vẫn "không kém hơn" theo biên đã chọn. Giữ được điểm trên một bộ benchmark cũng chưa nói gì về những kỹ năng chưa đo hay những cách kết hợp mới. [MI3](lesson:mi-conditioning-composition) phân biệt gộp kỹ năng với kết hợp kỹ năng, còn [MR8](lesson:mr8) bàn chuyện phục hồi từ cùng một điểm xuất phát. Nếu student không đủ sức thỏa mọi ràng buộc, hãy báo sự đánh đổi qua điểm từng miền. Đừng lặng lẽ nới biên sau khi đã thấy mô hình yếu ở đâu.

## 11.10 | Checkpoint tốt nhất mang theo cả may mắn

Bạn chọn teacher, learning rate, trọng số reward và checkpoint, tất cả dựa trên cùng một tập validation, rồi báo điểm cao nhất. Trong con số ấy có phần giỏi thật và có phần nhiễu tình cờ có lợi. [SY2](lesson:sy-selection-validity) cho một ví dụ rất rõ: bốn mô hình có chất lượng thật đều bằng 50, mỗi lần đo ra 40 hoặc 60, thế mà điểm cao nhất kỳ vọng là $58{,}75$. Không mô hình nào tốt lên cả. SY2 tính con số ấy từng bước.

Bạn vẫn cứ tinh chỉnh; điều cần thêm là một lần xác nhận riêng và lịch sử tìm kiếm đầy đủ. Khóa tập đánh giá cuối trước khi nó kịp ảnh hưởng tới công thức huấn luyện. Báo chi phí của cả đợt thử, những lần hỏng và bỏ dở, cùng quy tắc chọn, bên cạnh chi phí của lần chạy được chọn.

Hai cái bẫy hay gặp. Nhìn lại khoảng tin cậy nhiều lần rồi dừng lúc đẹp thì mức tin cậy ghi trên giấy không còn đúng. Và không cho gradient chạy qua tập test chưa làm nó thành độc lập, nếu bạn đã dựa vào nó để quyết định. [NE1](lesson:ne-efficiency) về cách đo thời gian tới đích và [CS2](lesson:cs-benchmark-evidence) về mốc so sánh nên được dùng cùng với các ý này.

## 11.11 | Một capstone nhỏ mà đủ chuỗi bằng chứng

Ghép các mục trên lại, một capstone tốt đi từ một lỗi tới một câu kết luận mà không đứt đoạn nào ở giữa. Hãy chọn đúng một kiểu hỏng. Ví dụ: nhãn teacher gắn sai trạng thái, đổi cách lấy trung bình loss làm lệch trọng số giữa các miền, cắt tín hiệu làm đổi hướng gradient, hoặc rollout dở dang làm sai điều kiện vào nhóm. Bắt đầu bằng việc xác định chỗ đó trong mã nguồn và dựng một phản ví dụ nhỏ còn giữ nguyên cơ chế. Sau đó mới chọn baseline có kiểm soát, quần thể giữ riêng, trục ngân sách, biên giữ kỹ năng và kết quả nào sẽ bác bỏ bạn. Nếu cần chạy mô hình, thêm các đơn vị độc lập cho phù hợp. Nhớ rằng thử trên dữ liệu phát lại cố định và thử trọn vòng on-policy trả lời hai câu hỏi khác nhau.

Hồ sơ nộp gồm câu khẳng định, nguồn gốc dữ liệu, teacher và bộ chấm, mục tiêu và đồ thị tính toán, config và phiên bản, lệnh đã dự định và lệnh đã thật sự chạy, số liệu thô nếu có, sổ lựa chọn và giới hạn. Kết quả âm hoặc chưa ngã ngũ vẫn có ích nếu bạn đã cô lập được câu hỏi. [MR10](lesson:mr10), [CS1](lesson:cs-ablation-design) và [D5](lesson:g7-capstone) biến lộ trình này thành những project có thể bắt đầu nhỏ.

## 11.12 | Đổi một giả định, kết luận nào còn đứng?

Đây là cách tự học tốt nhất sau khi khóa học kết thúc. Giải lại một ví dụ mà không nhìn bài, rồi đổi một thứ: vùng xác suất, policy lấy mẫu, mặt nạ, mẫu số, quyền hỏi teacher, hay ngân sách. Kết luận nào còn đứng, kết luận nào đổ? Bạn sẽ thấy lại ba ranh giới quen thuộc: đúng tại một prefix chưa phải đúng cho cả chuỗi, biết nghiệm tối ưu chưa phải huấn luyện sẽ tới đó, và chép lại một câu trong bài báo chưa phải tái lập kết quả của nó.

Ít lâu sau, thử một biến thể mới và một phản ví dụ do người khác đặt ra. Bạn có thể nhờ AI góp ý, nhưng hãy kiểm lại giả định và đại số bằng một lời giải độc lập hoặc bằng nguồn gốc. Hai lời giải giống nhau vẫn có thể cùng sai nếu cùng dựa trên một giả định sai. Các bài HS và LS giúp bạn sắp lịch ôn và luyện chuyển giao. Còn thước đo thật là những thứ bạn tự làm ra và người khác kiểm tra được.

[[38 code]]
.title Tính nghiệm reward trừ KL và khoảng cách tới tối ưu
.prompt Với $q=[0{,}5;\,0{,}5]$, $R=[1;\,0]$ và $\beta=1$, hãy tính tay $p^*$, $\log Z$, $J(p)$ và phần thiếu $\beta\,\mathrm{KL}(p\,\|\,p^*)$ cho $p=q$ và cho $p=[0{,}8;\,0{,}2]$. Sau đó thử $p=[1;\,0]$ và giải thích vì sao số hạng có xác suất bằng 0 phải được tính là 0.
.explain Hai cột cuối trùng nhau ở mọi dòng, chỉ lệch ở chữ số thứ mười mấy do làm tròn. Phân phối $[0{,}8;\,0{,}2]$ chỉ thiếu khoảng $0{,}0129$, còn $[1;\,0]$ có reward cao nhất mà lại thiếu tới $0{,}3133$, vì nó rời teacher quá xa. Code tính $Z$ theo kiểu log-sum-exp để không bị tràn số.
[[/]]

[[39 summary]]
.items
- Chọn phương pháp theo phản hồi đang có và mục tiêu muốn đạt. Bộ lấy mẫu, cách ước lượng và optimizer là ba quyết định riêng, cần ghi riêng.
- Tại một tình huống cố định, $J(p)$ kém mức tối ưu đúng $\beta\,\mathrm{KL}(p\,\|\,p^*)$. Kết quả này đúng khi $p$ được chọn tự do; một mạng bị giới hạn có thể không tới được $p^*$.
- Muốn nói "giữ được kỹ năng cũ", cần quần thể, mốc so sánh, biên chấp nhận và độ bất định. Không thấy khác biệt chưa phải là tương đương.
- Chọn teacher, checkpoint hay chỉ số trên validation cũng là một phần của quy trình. Hãy báo cả lần xác nhận độc lập và chi phí của toàn đợt thử.
- SY1 và SY2 là bước chuẩn bị cho capstone. Điểm quiz hay cảm giác tự tin không thay được một sản phẩm kiểm tra được.
[[/]]

[[40 reflist]]
[[/]]

[[41 quiz]]
.qs
Q: API của teacher chỉ trả về văn bản. Bạn có tính được tỉ số log-xác suất teacher/student trên từng token không?
A) Có, cứ đếm tần suất từ trong văn bản là ra
*B) Chưa, vì văn bản không cho thấy xác suất teacher gán cho từng token
C) Có, chỉ cần đổi sang tokenizer của teacher
D) Có, nếu teacher đủ lớn
E: Một mẫu văn bản cho biết teacher đã chọn gì, chưa cho biết nó chắc chắn tới mức nào. Phương pháp cần xác suất thì phải có teacher chịu trả xác suất.

Q: Với $\beta>0$, $q$ dương và reward hữu hạn, phần thiếu $J^*-J(p)$ bằng gì?
A) $\mathrm{KL}(p\,\|\,q)$
B) $0$ với mọi $p$
*C) $\beta\,\mathrm{KL}(p\,\|\,p^*)$
D) Chênh lệch accuracy trên benchmark
E: Vì $J(p)=\beta\log Z-\beta\,\mathrm{KL}(p\,\|\,p^*)$ và mức cao nhất là $\beta\log Z$. Chú ý KL đo tới $p^*$, không đo tới teacher $q$.

Q: Kiểm định không bác bỏ được $\Delta=0$. Vậy có thể nói kỹ năng cũ đã được giữ chưa?
A) Được, vì không có khác biệt
*B) Chưa, cần một biên chấp nhận và dữ liệu đủ nhiều để loại trừ mức giảm vượt biên
C) Được, nếu ước lượng đúng bằng 0
D) Được, nếu đã chấm rất nhiều token
E: Đo quá ít hoặc quá nhiễu cũng dẫn tới "không bác bỏ được". Khi khoảng bất định còn chứa một mức giảm lớn, câu trả lời đúng là chưa biết.

Q: Checkpoint được chọn vì điểm validation cao nhất. Điểm ấy có phải là một xác nhận độc lập không?
A) Có, vì validation không dùng để tính gradient
B) Có, nếu cố định seed
*C) Không, vì chính điểm ấy đã được dùng để chọn, nên cần một tập khác
D) Có, nếu đó là seed tốt nhất
E: Lấy điểm cao nhất trong nhiều lần đo sẽ giữ lại cả nhiễu có lợi. Muốn biết chất lượng thật, đo checkpoint đã chọn trên dữ liệu chưa tham gia vào việc chọn.
[[/]]
