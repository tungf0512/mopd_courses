@lesson rl-dqn-family | R20 | Họ DQN: Dueling, Prioritized Replay, n-step & Rainbow
@sig meaning.h3.p.p.anim.h3.p.p.formula.p.p.h3.p.formula.p.p.p.h3.p.formula.p.h3.p.p.h3.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Họ DQN: từ Dueling và Prioritized Replay tới Rainbow
@short
Họ DQN và Rainbow
@lede
Rainbow ghép sáu cải tiến của DQN vào một chỗ. Nhớ sáu cái tên thì dễ, hiểu mỗi mảnh chữa bệnh gì mới khó. Ta sẽ tính tay ba mảnh để thấy.
@studio
- Bạn vào một quán món nào cũng ngon. Dùng chuyện chọn món ở quán đó để giải thích vì sao dueling học nhanh hơn DQN thường.
- Bốn mẫu có TD error 4, 1, 1, 0. Tính xác suất chọn từng mẫu khi $\alpha=1$ và khi $\alpha=0$. Hai đầu này ứng với kiểu lấy mẫu nào?
- Bạn được chạy một game nhỏ với năm seed. Lập kế hoạch gỡ lần lượt từng mảnh của Rainbow: giữ cố định những gì, báo cáo con số nào?
@body

[[0 meaning]]
.why DQN chạy được nhưng có nhiều chỗ yếu: học chậm, phí mẫu, tin tức lan chậm. Mỗi cải tiến trong bài chữa một chỗ. Hiểu từng mảnh, bạn sẽ biết khi nào cần nó và khi nào nó thừa.
.learn
- Tách $Q$ thành $V$ và $A$ sao cho cách tách là duy nhất.
- Tính xác suất chọn mẫu và trọng số hiệu chỉnh của prioritized replay.
- Nêu được cái lợi và cái giá của backup $n$ bước.
.pre R9 về DQN và Double DQN; R7 về backup $n$ bước; PB2 về importance sampling, thứ sẽ trả lại sự công bằng cho prioritized replay.
.next R21 học cả phân phối của return; R22 sửa độ lệch mà backup $n$ bước để lại.
[[/]]

## R20.1 | Sáu mảnh ghép quanh DQN

Ở [R9](lesson:rl-dqn), bạn đã dựng DQN với bộ nhớ replay, target network (bản sao đứng yên dùng để tính đích) và Double DQN (một mạng chọn hành động, mạng kia chấm). Trong vài năm sau đó, mỗi nhóm nghiên cứu sửa thêm một chỗ yếu. [Rainbow](https://arxiv.org/abs/1710.02298) ghép sáu cải tiến lại, rồi gỡ từng cái ra để xem cái nào quan trọng: Double, Dueling, Prioritized Replay, $n$-step, Distributional và Noisy Nets.

Bài này tính tay ba mảnh: Dueling, Prioritized Replay và $n$-step, rồi ghé qua Noisy Nets. Distributional có [bài riêng](lesson:rl-distributional). Khi đọc, bạn không cần cố nhớ danh sách, chỉ cần hỏi mỗi mảnh: **nó sửa chỗ yếu nào?**

[[4 anim]]
% scene=dueling id=anim-rl-dqn-family-1
.lens Ta chỉ thử một hành động, nhưng hãy nhìn hai hành động còn lại: giá trị của chúng cũng tăng dù chưa ai thử. Đổi sang "$Q$ riêng từng hành động" để thấy khác biệt.
[[/]]

## R20.2 | Dueling: tách "chỗ này tốt" khỏi "nút này tốt"

Lái xe trên đường trống, bạn đánh lái hơi trái hay hơi phải cũng gần như nhau. Điều đáng học là "đường trống thì tốt". DQN thường có một đầu ra riêng cho mỗi hành động, nên nó phải học lại điều đó nhiều lần, mỗi nút một lần. [Dueling network](https://arxiv.org/abs/1511.06581) chia đầu ra thành hai nhánh: $V(s)$ cho biết trạng thái tốt cỡ nào, $A(s,a)$ cho biết từng hành động hơn kém nhau bao nhiêu.

Ghép lại bằng phép cộng $Q=V+A$ thì sinh ra một rắc rối. Lấy $V=10$ với $A=(1,-1,0)$, hoặc $V=5$ với $A=(6,4,5)$: cả hai cho cùng một $Q=(11,9,10)$. Mạng không biết nên chọn cách nào, và hai nhánh có thể trôi ngược chiều nhau tùy ý. Bệnh này bạn đã gặp ở R16, nơi $h$ cộng thêm hằng số nào cũng được và ta phải tự đặt mốc. Mốc ở đây là: trung bình của $A$ bằng 0. Muốn vậy, ta trừ đi trung bình ấy:

[[8 formula]]
% công thức (giữ nguyên): Q(s,a)=V(s)+A(s,a)-\frac1{|\mathcal A|}\sum_{a'}A(s,a')
.cap Giá trị của trạng thái, cộng phần hơn kém của hành động so với mức trung bình. $|\mathcal A|$ là số hành động.
[[/]]

Lấy trung bình hai vế theo mọi hành động, phần $A$ triệt tiêu, chỉ còn $V$. Vậy $V$ chính là trung bình của $Q$, và mỗi $Q$ chỉ có một cách tách. So với advantage ở R2 thì có một chỗ khác: ở đó mức trung bình tính theo xác suất của policy, còn ở đây mọi hành động được tính đều nhau.

Giờ xem nó học thế nào. Ban đầu cả ba hành động có $Q=10$. Ta gặp một mẫu cho hành động đầu tiên, đích là 14, bước học $0{,}1$. Sai số là 4. Nhánh $V$ tăng $0{,}1\times4=0{,}4$, và cả ba hành động cùng được hưởng. Nhánh $A$ cũng nhận $0{,}4$, nhưng phép trừ trung bình lấy lại một phần ba của nó từ mỗi hành động. Hành động đầu vì vậy tăng thêm khoảng $0{,}267$, hai hành động kia giảm khoảng $0{,}133$. Cộng lại, hành động đầu lên $10{,}667$, còn hai hành động **chưa hề được thử** cũng lên $10{,}267$.

Tin "chỗ này tốt hơn ta tưởng" đã được chia cho mọi hành động. Càng nhiều hành động gần giống nhau, cách này càng tiết kiệm mẫu.

## R20.3 | Prioritized replay: ôn chỗ sai nhiều nhất

Chỗ yếu tiếp theo nằm ở bộ nhớ. Trong một triệu bước đã lưu, phần lớn mạng đã học kỹ. Lấy mẫu đều cũng giống học sinh ôn lại những bài đã thuộc. [Prioritized Experience Replay](https://arxiv.org/abs/1511.05952), gọi tắt là PER, ưu tiên những bước có TD error $\delta$ lớn, tức những chỗ mạng đang đoán sai nhiều:

[[13 formula]]
% công thức (giữ nguyên): P(i)=\frac{(|\delta_i|+\epsilon)^{\alpha}}{\sum_k(|\delta_k|+\epsilon)^{\alpha}},\qquad w_i=\big(N\,P(i)\big)^{-\beta}
.cap Vế trái là xác suất chọn mẫu $i$. Vế phải là trọng số trả lại sự công bằng khi tính loss. $N$ là số mẫu trong bộ nhớ.
[[/]]

Số mũ $\alpha$ chỉnh mức thiên vị, còn $\epsilon$ nhỏ để mẫu đã đúng vẫn có cơ hội được ôn. Với bốn mẫu có TD error 4, 1, 1, 0 và $\alpha=0{,}6$, xác suất chọn là $0{,}526$; $0{,}230$; $0{,}230$; $0{,}014$. Mẫu sai nhiều nhất được ôn gấp khoảng 38 lần mẫu đã đúng.

Nhưng chọn thiên vị thì trung bình cũng bị lệch, trong khi Q-learning cần kỳ vọng theo đúng tần suất của môi trường. Trọng số $w_i$ sửa chỗ này: mẫu nào được chọn quá nhiều thì mỗi lần chỉ tính một phần. Đây là trọng số $p/q$ của importance sampling ở PB2, với $p=1/N$ là lấy đều và $q=P(i)$ là cách ta thật sự lấy; khi $\beta=1$ thì $w_i$ đúng bằng $p/q$.

Thử với bốn mẫu trên. Trung bình, mẫu $i$ góp $P(i)\,w_i\,\delta_i=\delta_i/4$. Xác suất $P(i)$ đã triệt tiêu, nên trong lab trung bình có trọng số vẫn bằng đúng $(4+1+1+0)/4=1{,}5$ như khi lấy đều. Trong thực tế, người ta cho $\beta$ bắt đầu nhỏ rồi tăng dần tới 1, và chia mọi trọng số cho giá trị lớn nhất để bước học không vọt lên.

Nếu bỏ trọng số, một bước hiếm và có phần thưởng nhiễu sẽ được ôn mãi, vì TD error của nó không bao giờ về 0. Bạn có nhận ra chiếc tivi nhiễu của [R18](lesson:rl-exploration) không?

## R20.4 | Backup nhiều bước: đưa tin nhanh hơn

Hai mảnh trên giúp dùng mẫu tốt hơn. Mảnh thứ ba nói về tốc độ lan tin. Với backup một bước, mỗi lượt quét chỉ đưa tin về phần thưởng lùi được một ô. Hành lang 12 ô cần 12 lượt để ô đầu tiên biết có thưởng ở cuối. Nhìn xa 3 bước thì cần 4 lượt, 6 bước thì cần 2.

[[19 formula]]
% công thức (giữ nguyên): y_t=\sum_{k=0}^{n-1}\gamma^k r_{t+k}+\gamma^n\max_a Q_{\bar\theta}(s_{t+n},a)
.cap Cộng $n$ phần thưởng thật đã thấy, rồi mới dùng ước lượng của target network cho phần còn lại.
[[/]]

Có hai cái giá. Một là phương sai tăng, vì ta cộng nhiều phần thưởng ngẫu nhiên hơn. Hai là dữ liệu bị lệch theo policy: các hành động ở giữa đoạn $n$ bước do policy cũ chọn, trong khi ta muốn biết giá trị của policy hiện tại. Q-learning một bước không vướng chuyện này, vì như R8 đã tính, nó không cần biết ai chọn hành động; cứ thêm một bước thật là thêm một lựa chọn của người khác. Rainbow dùng $n=3$ và chấp nhận độ lệch này mà không sửa. Khi cần sửa, [R22](lesson:rl-offpolicy) sẽ chỉ cách.

## R20.5 | Ghép sáu mảnh thì lợi ích có cộng lại không?

Ba mảnh vừa rồi chữa ba chỗ khác nhau, nên ta dễ chờ đợi lợi ích của chúng cộng dồn. Thực tế không hẳn vậy. Khi gỡ từng mảnh khỏi Rainbow trên Atari, nhóm tác giả thấy prioritized replay và $n$-step đóng góp nhiều nhất. Bỏ Double hay Dueling thì điểm trung vị thay đổi ít hơn.

Đọc nhanh, bạn dễ kết luận "Double DQN vô dụng". Nhưng các mảnh sửa những chỗ yếu chồng lên nhau. Phần distributional giới hạn giá trị trong một khoảng định sẵn, nên lỗi đánh giá quá cao mà Double DQN chữa cũng nhỏ đi. Có thuốc A rồi thì thuốc B trông bớt cần thiết.

Mọi thí nghiệm gỡ bỏ đều phải đọc như thế. Câu "bỏ X không ảnh hưởng" luôn có một vế ngầm đi kèm: "khi đã có những thứ còn lại". Muốn đo phần chồng lấn giữa hai mảnh thay vì đoán, bạn cần cả bốn ô: không có gì, chỉ mảnh này, chỉ mảnh kia, và cả hai. [CS1](lesson:cs-ablation-design) sẽ dựng bảng bốn ô ấy cho teacher và phần thưởng kết quả trong post-training.

## R20.6 | Nếu muốn tự làm lại

Cách hiểu chắc nhất là tự ghép từng mảnh. Làm theo thứ tự này thì mỗi khi điểm đổi, bạn biết ngay là do đâu:

- Bắt đầu từ một bản DQN gói trong một file, ví dụ của [CleanRL](https://github.com/vwxyzjn/cleanrl), để nhìn thấy mọi dòng.
- Mỗi lần chỉ thêm một mảnh, giữ nguyên seed và số bước môi trường.
- Viết phép thử nhỏ cho từng mảnh. Trung bình của $Q$ có bằng $V$ không? Trọng số replay có trả lại đúng trung bình không? Backup $n$ bước có dừng đúng ở cuối ván không?
- Báo cáo ít nhất năm seed. Trên game nhỏ, chênh lệch giữa các seed thường lớn hơn chênh lệch giữa các mảnh.

## R20.7 | Noisy Nets, mảnh hay bị bỏ quên

Trong danh sách sáu mảnh còn một cái ít được nhắc tới, và nó chữa cách khám phá. Với $\varepsilon$-greedy, agent thử bừa ở mọi trạng thái với cùng một mức, dù chỗ đó đã quen hay còn lạ. Noisy Nets cộng nhiễu vào **trọng số** của các lớp cuối, và độ lớn của nhiễu cũng được học. Ở vùng đã hiểu rõ, mạng có thể tự giảm nhiễu. Ở vùng chưa rõ, nhiễu còn lớn nên hành động thay đổi nhiều hơn.

Cách này còn một lợi ích nữa. Nhiễu trên trọng số có thể giữ nguyên trong một đoạn, nên agent thử theo một kiểu nhất quán qua vài bước thay vì giật từng bước. Nó vẫn chưa phải khám phá sâu có chủ đích như ở [R18](lesson:rl-exploration), nhưng bạn bỏ được cái lịch giảm $\varepsilon$ phải chỉnh tay.

[[29 code]]
.title R20 · Tính ba mảnh: dueling, PER và backup nhiều bước
.prompt Tính tay trước ba kết quả: $Q$ mới của ba hành động sau một mẫu, xác suất chọn bốn mẫu với $\alpha=0{,}6$, và số lượt quét của hành lang 12 ô. Sau đó đổi `beta` từ 1 xuống 0 và đoán trung bình có trọng số sẽ lệch về phía nào.
.explain Dòng dueling cho $10{,}667$ và hai lần $10{,}267$: một mẫu dạy cho cả ba hành động. Dòng replay cho thấy trọng số kéo trung bình về đúng $1{,}5$. Dòng cuối là 12, 4 và 2 lượt quét.
[[/]]

[[30 conceptlab]]
% model=doubleq id=clab-rl-dqn-family
.lens Double DQN là mảnh bạn đã học ở R9. Cho mạng online thích hành động này, còn mạng target chấm hành động kia cao hơn, rồi xem đích được tính theo ai.
[[/]]

[[31 summary]]
.items
- Dueling tách giá trị của trạng thái khỏi phần hơn kém của hành động, nhờ đó một mẫu nâng được cả những hành động chưa thử.
- Prioritized replay ôn chỗ sai nhiều hơn, và phải kèm trọng số để trung bình không lệch.
- Backup $n$ bước đưa tin nhanh hơn, đổi lại phương sai lớn hơn và có độ lệch do dữ liệu của policy cũ.
[[/]]

[[32 reflist]]
[[/]]

[[33 quiz]]
.qs
Q: Vì sao dueling phải trừ đi trung bình của $A$?
A) Để $Q$ luôn dương
*B) Để mỗi $Q$ chỉ có một cách tách thành $V$ và $A$
C) Để giảm số tham số
D) Để không cần target network
E: Không trừ thì có thể cộng 5 vào $V$ và bớt 5 ở mọi $A$ mà $Q$ vẫn y nguyên. Hai nhánh sẽ trôi tùy ý.

Q: Ba hành động đều có $Q=10$. Một mẫu cho thấy hành động đầu tốt hơn dự đoán. Trong dueling, $Q$ của hai hành động chưa thử thay đổi thế nào?
A) Về 0
B) Giữ nguyên
*C) Tăng nhẹ vì $V$ tăng
D) Giảm mạnh
E: Trong ví dụ, chúng tăng từ 10 lên $10{,}267$. Phần $V$ dùng chung nên tin tốt được chia cho mọi hành động.

Q: PER chọn mẫu theo TD error. Nếu bỏ trọng số hiệu chỉnh thì chuyện gì xảy ra?
A) Bộ nhớ đầy nhanh hơn
*B) Trung bình của các cập nhật bị lệch
C) Không có gì thay đổi
D) Mọi mẫu được chọn đều nhau
E: Mẫu sai nhiều xuất hiện dày hơn thực tế, nên kỳ vọng không còn theo tần suất của môi trường.

Q: Hành lang 12 ô, dùng backup 3 bước. Cần mấy lượt quét để tin về phần thưởng tới ô đầu?
*A) 4
B) 36
C) 12
D) 3
E: Mỗi lượt tin lùi được 3 ô, nên cần $12/3=4$ lượt.

Q: Độ lệch off-policy của backup $n$ bước đến từ đâu?
A) Từ hệ số $\gamma$ quá nhỏ
B) Từ bộ nhớ quá lớn
C) Từ việc cắt phần thưởng
*D) Từ các hành động ở giữa do policy cũ chọn
E: Tổng phần thưởng của $n$ bước phản ánh cách chơi cũ, trong khi ta muốn đánh giá policy hiện tại.

Q: Gỡ Dueling khỏi Rainbow, điểm trung vị ít đổi. Kết luận nào hợp lý?
A) Dueling làm hỏng DQN
B) Dueling vô dụng ở mọi nơi
C) Rainbow không cần replay
*D) Dueling ít thêm lợi ích khi đã có các mảnh kia
E: Kết quả gỡ bỏ luôn có điều kiện. Khi những mảnh còn lại đã chữa một phần cùng căn bệnh, phần đóng góp riêng trông nhỏ đi.
[[/]]
