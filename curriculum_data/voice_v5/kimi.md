@lesson kimi | 10 | Kimi K3: Chưng cất qua Domain × Nỗ lực suy luận
@sig frameworkmap.meaning.p.h3.p.ul.p.fig.analogy.anim.conceptlab.h3.p.mathdeep.key.p.ul.p.h3.p.h3.p.code.h3.p.h3.p.h3.p.anim.h3.p.h3.p.h3.p.h3.p.h3.p.summary.reflist.quiz
@title
Kimi K3: học từ chín teacher, theo lĩnh vực và mức nỗ lực
@short
Kimi K3
@lede
Cùng một câu hỏi, có lúc bạn muốn mô hình trả lời nhanh, có lúc muốn nó nghĩ thật kỹ. Kimi K3 huấn luyện riêng chuyên gia cho từng mức nỗ lực, rồi gộp tất cả vào một mô hình. Gộp bằng cách nào, và mô hình có tự biết lúc nào cần nghĩ kỹ không?
@studio
- Một bạn đọc lướt rồi nói: "Kimi có chín teacher theo mức nỗ lực, vậy là mô hình tự biết câu nào khó để nghĩ lâu hơn." Bạn sẽ chỉ ra bước nhảy trong lập luận đó thế nào? Hãy kèm một ví dụ đời thường.
- Tự suy lại từ đầu: khi chặn log-tỉ số trong khoảng $[-c,c]$, vì sao từng hệ số giữ nguyên dấu mà tổng gradient vẫn có thể quay đầu? Dùng hai tiền tố với trọng số $0{,}6$ và $0{,}4$ để kiểm tra.
- Bạn được đổi một chi tiết trong cách Kimi tạm dừng và viết tiếp các rollout dài. Chọn chi tiết ấy, dự đoán điều gì sẽ đổi trong dữ liệu mà trainer nhận được, và nghĩ ra phép đo có thể cho thấy bạn đoán sai.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Kimi K3 có chín chuyên gia, chia theo lĩnh vực và mức nỗ lực, một tín hiệu chưng cất bị chặn hai đầu, và cách sinh những câu trả lời rất dài qua nhiều vòng. Bài này đi qua từng phần và chỉ ra chỗ nào báo cáo đã nói rõ, chỗ nào ta dễ tự suy thêm.
.learn
- Hiểu ngân sách suy luận được đặt cho từng bài toán ra sao, và vì sao có teacher theo mức nỗ lực chưa có nghĩa là mô hình biết tự chọn mức.
- Tính tín hiệu chưng cất trước và sau khi chặn, và phân biệt nó với các kiểu "clip" khác trong RL.
- Giải thích khi nào một câu viết dở được đem đi học, và vì sao phải nhớ đoạn nào do phiên bản nào viết.
- Thiết kế một phép so sánh công bằng về chất lượng theo chi phí, và giữa rút token với top-k.
.pre Bài 3 về tín hiệu log-tỉ số và bài 6 về nhiều teacher; KD2 về gradient của tín hiệu ấy; MI3 về nhãn mà student phải nhìn thấy; TM1 về phiên bản đã sinh dữ liệu; NE2 về lịch sinh câu; DS2 và DS3 về câu viết dở. KD4, MI1, TM2 và NE1 giúp bạn đọc sâu hơn.
.next KC1 về mức nỗ lực và ngân sách, KC2 về tín hiệu bị chặn, KC3 về rollout viết dở; sau đó là MR9 và MR10. OV11 đặt Kimi cạnh bốn hệ thống khác để xem mỗi bên vặn chỗ nào.
[[/]]

Nhìn từ xa, Kimi K3 đi theo ba bước mà bạn đã quen: SFT để có một agent nền, RL để tạo ra các chuyên gia, rồi MOPD (chưng cất on-policy từ nhiều teacher) để gộp các chuyên gia ấy vào một mô hình. DeepSeek ở bài 9 cũng có chuyên gia theo lĩnh vực và mức nỗ lực. Kimi cho ta thấy kỹ hơn phần này: **các teacher được xếp theo hai trục thành một bảng**, và mỗi mức nỗ lực gắn với một ngân sách đo được. Ta bắt đầu từ cái bảng.

## 10.1 | Chín teacher trên một bảng $3\times3$

Trục thứ nhất là lĩnh vực. Kimi chia thành ba nhóm rộng:

- **General tasks:** trò chuyện chung, thị giác, suy luận, tính trung thực, tìm kiếm và công việc tri thức.
- **General agents:** việc trợ lý dài hơi, nghiên cứu sâu, viết ở mức đoạn văn.
- **Coding agents:** kỹ thuật phần mềm, trải nghiệm lập trình, viết kernel, phát triển web.

Trục thứ hai là mức nỗ lực suy luận: low, high, max. Theo §4.1.2, mỗi ô của bảng có một chuyên gia, vậy là 9. Khi một câu hỏi thuộc lĩnh vực $d$ được gán mức $e$, §4.1.3 chuyển nó tới đúng teacher $(d,e)$. Bảng này chưa cho biết mỗi ô nhận bao nhiêu phần dữ liệu. Đừng mặc định chín ô được chia đều.

[[7 fig]]
% id=kimigrid
[[/]]

:::analogy Một môn học, ba kiểu kèm
Hãy nghĩ tới một môn có ba gia sư: một người dạy cách làm nhanh, một người dạy cách làm kỹ, một người dạy cách đào tới cùng. Nếu mỗi buổi học đều ghi rõ "hôm nay làm nhanh", "làm kỹ" hay "đào tới cùng", bạn sẽ học được cả ba kiểu và làm theo yêu cầu.

Vào phòng thi, không ai ghi sẵn cho bạn câu nào nên làm nhanh. Biết cả ba kiểu là một chuyện, biết chọn kiểu nào là chuyện khác. Mô hình cũng vậy, và KC1 bàn riêng về việc chọn.
:::

[[9 anim]]
% scene=budget id=anim-kimi-1
.lens Tổng ngân sách là cố định. Đổi kế hoạch rồi xem, khi một phần nở ra thì phần nào phải co lại.
[[/]]

[[10 conceptlab]]
% model=ppo id=kimi-lab-1
.lens Đây là kiểu chặn của PPO, để lát nữa bạn so với kiểu chặn của Kimi. Đổi dấu advantage rồi kéo tỉ số qua hai biên: phép min chọn vế nào?
[[/]]

## 10.2 | Tín hiệu từ teacher, có chặn hai đầu

Biết teacher nào phụ trách câu nào rồi, giờ xem teacher ấy dạy bằng gì. Student đã viết ra token $y_t$, và ý kiến của teacher về nó là log của tỉ số giữa hai xác suất: dương nếu teacher thích token này hơn student, âm nếu ngược lại. Đây vẫn là hệ số ở [bài 3](lesson:opd), con số nằm vào đúng chỗ mà GRPO đặt advantage.

Phiền ở chỗ con số ấy không có giới hạn. Teacher chỉ cần gán xác suất cực nhỏ là ta có một số âm khổng lồ, đủ sức lấn át cả batch. Kimi vì thế thêm hai đầu chặn: Eq. 15 của báo cáo giữ nó trong khoảng $[-R_{\max},R_{\max}]$. Phần ta đọc không cho biết $R_{\max}$ bằng bao nhiêu, nên khóa học viết là $c$.

[[13 mathdeep]]
% công thức (giữ nguyên): \hat{a}_{t}=\operatorname{clip}\!\left(\operatorname{sg}\!\left[\log\frac{\pi_{\mathrm{teacher}}^{(d,e)}(y_t\mid x,y_{<t})}{\pi_\theta(y_t\mid e,x,y_{<t})}\right],-c,c\right)
.name Tín hiệu chưng cất bị chặn hai đầu, Eq. 15 của Kimi
.read
- \log(\pi_{\text{teacher}}/\pi_{\text{student}}) :: Teacher thích token này hơn student bao nhiêu. Cả hai phải chấm cùng một token, sau cùng một phần đã viết.
- \pi_{\mathrm{teacher}}^{(d,e)} :: Teacher phụ trách lĩnh vực $d$ và mức nỗ lực $e$. Mức $e$ được cho sẵn, không phải do teacher tự chọn.
- \mathrm{clip}(\cdot,-c,+c) :: Số nào vượt quá $c$ thì lấy $c$, dưới $-c$ thì lấy $-c$. Đây là $R_{\max}$ trong báo cáo.
.whole Mỗi token nhận một điểm: teacher ủng hộ hay phản đối nó, nhiều tới đâu, nhưng không quá $c$. Ký hiệu $\operatorname{sg}$ (stop-gradient) nghĩa là điểm này được coi như hằng số khi lấy đạo hàm. Công thức mới cho biết điểm, còn chia trung bình ra sao, che token nào, bù lệch phiên bản thế nào thì phải đọc thêm chỗ khác.
.intuition Giống một ban giám khảo quy định điểm chỉ từ $-c$ tới $c$: một giám khảo quá ghét một thí sinh cũng không thể một mình kéo cả bảng điểm xuống. Đổi lại, "ghét" và "cực kỳ ghét" giờ được ghi như nhau.
.origin §4.1.3 của báo cáo dùng điểm theo token được rút, có chặn, và cho biết không thấy lợi thế rõ rệt khi thử top-k trong thiết lập của họ. Việc chặn này không thay thế các cách bù lệch khác giữa lúc sinh và lúc học.
[[/]]

:::slow Thay số vào Eq. 15
Student cho token xác suất $0{,}5$, ngưỡng $c=1$. Xét ba teacher:

- Cho $0{,}9$: $\log(0{,}9/0{,}5)\approx0{,}59$. Khen vừa phải, chưa chạm ngưỡng, giữ nguyên.
- Cho $0{,}01$: $\log(0{,}01/0{,}5)\approx-3{,}9$. Chê rất nặng, bị kéo về $-1$.
- Cho $0{,}0001$: điểm khoảng $-8{,}5$, cũng bị kéo về $-1$.

Lời khen ở dòng đầu không mất gì. Hai lời chê sau vốn cách nhau xa, giờ thành một. Hãy nhớ sự bất cân xứng này, vì tới mục 10.9 nó làm gradient quay đầu.
:::

:::key Đừng nhầm với IcePop
Cả hai đều có một ngưỡng, nhưng chúng đo hai thứ khác nhau. Kimi chặn khoảng cách giữa **teacher và student**. IcePop nhìn tỉ số giữa **engine huấn luyện và engine sinh câu**, rồi bỏ những token lệch quá xa. Chặn điểm ở Eq. 15 không bỏ token nào, và cũng không cho biết Kimi có bỏ token ở bước khác hay không.
:::

Cũng ở mục này, báo cáo nói thêm hai điều:

- Dùng top-k thay cho một token được rút không giúp hội tụ nhanh hơn hay cho kết quả cuối tốt hơn một cách rõ ràng, trong thiết lập họ thử. Báo cáo không ghi đủ chi tiết để biết điều đó còn đúng ở hệ thống khác hay không.
- Teacher cho điểm từng token, nên tín hiệu này ghép được vào hệ thống RL có rollout viết dở. Ghép được chưa có nghĩa là đoạn nào vừa viết xong cũng đem đi học ngay. Mục 10.6 sẽ nói rõ hơn.

Cả quy trình nhắm tới một student làm được nhiều lĩnh vực và làm theo nhiều mức nỗ lực. Muốn biết nó học được tới đâu, bạn phải cho nó thấy mức nỗ lực trong đầu vào, rồi đo chất lượng từng lĩnh vực cùng số token nó thật sự dùng.

## 10.3 | Ngân sách tính theo từng bài, không phải một con số chung

Ta đã nói nhiều về "mức nỗ lực" mà chưa hỏi mức low khác mức max ở con số nào. "Suy luận ít thôi" nghĩa là bao nhiêu token? Một phép cộng cần vài chục, một bài hình khó cần vài nghìn, nên đặt chung một mức cho mọi bài thì không hợp. Kimi đo xem mô hình ban đầu dùng bao nhiêu token cho bài $x$, gọi là $b_0(x)$, rồi đặt ngưỡng $\tau b_0(x)$. Vượt ngưỡng thì phần thưởng của bài bị ghi đè thành $-1$, dù đáp án đúng. Với general tasks, họ đếm token suy nghĩ. Với agent, họ đếm toàn bộ token sinh ra, gồm cả suy luận lẫn tham số gọi công cụ.

Đây là một hình phạt chứ chưa phải bức tường: mô hình vẫn có thể vượt ngưỡng, và đôi khi vượt lại có lợi. Mục 10.7 sẽ trở lại chỗ này.

## 10.4 | Chặn hệ số có phải là chặn bước cập nhật không?

Quay lại ngưỡng $c$ ở mục 10.2. Rất dễ nghĩ rằng đã chặn trong $[-c,c]$ thì mỗi bước học cũng bị giới hạn. Thật ra ta mới giới hạn một thừa số. Con số đó còn nhân với gradient của log-xác suất, với các trọng số khác, được chia trung bình rồi đi qua optimizer. Hơn thế, khi nhiều token cùng kéo một tham số, chặn làm thay đổi tương quan lực giữa chúng. Ví dụ dưới đây cho thấy tổng lực có thể đổi hẳn chiều. Bạn thử đoán trước khi chạy: làm sao từng hệ số giữ nguyên dấu mà tổng lại đổi dấu?

[[22 code]]
.title Chặn hệ số làm gradient quay đầu
.prompt Hai tiền tố có trọng số $0{,}6$ và $0{,}4$, dùng chung một logit, student đang có $p(A)=0{,}5$. Teacher cho $q(A)=0{,}9$ ở tiền tố đầu và $0{,}01$ ở tiền tố sau. Tính lực kéo kỳ vọng lên logit khi không chặn, rồi khi chặn với $c=1$.
.explain Không chặn, lực kéo khoảng $-0{,}12993$, tức là giảm $p(A)$. Chặn với $c=1$, lực kéo khoảng $+0{,}06986$, tức là tăng $p(A)$. Chương trình cộng hết mọi trường hợp nên không có nhiễu lấy mẫu. Ví dụ và ngưỡng $c=1$ do ta tự đặt để thấy hiện tượng, không phải cấu hình của Kimi.
[[/]]

## 10.5 | Top-k không hơn rõ rệt: nên hiểu câu này tới đâu?

§4.1.3 chỉ nói rằng trong thiết lập của Kimi, top-k không cho lợi thế rõ về tốc độ hội tụ hay kết quả cuối. Từ đó tới "top-k vô ích" là một quãng xa. Trong khi đó DeepSeek ở [bài 9](lesson:deepseek) lại chọn tính trên toàn bộ từ vựng. Hai báo cáo có mâu thuẫn không? Chưa nói được, vì hai bên khác nhau cả teacher, dữ liệu lẫn quy mô. Muốn biết riêng cách ước lượng này ảnh hưởng ra sao, phải chạy hai nhánh xuất phát giống nhau, cùng ngân sách, và báo cáo cả độ bất định. Mục 10.12 sẽ phác thí nghiệm ấy.

## 10.6 | Khi một câu trả lời dài hơn cả một vòng huấn luyện

Agent viết code có thể chạy rất lâu mới xong một nhiệm vụ. Nếu vòng nào cũng đợi câu cuối cùng thì cả cụm GPU ngồi không. Theo §4.1.2, mỗi vòng có $N\times K$ câu đang chạy, tức $N$ prompt, mỗi prompt $K$ câu. Khi một tỉ lệ $\lambda$ trong số đó đã xong, việc sinh câu tạm dừng để nhường chỗ cho huấn luyện. Câu dở được để dành, và vòng sau được ưu tiên viết tiếp. Một prompt chỉ được đem đi học khi đủ $K$ câu của nó đã xong.

[DS3](lesson:ds-weight-sync) nêu ba cách xử lý câu viết dở khi trọng số mới tới: chờ nó xong, bỏ nó đi, hoặc để nhiều phiên bản cùng viết. Cách của Kimi rơi vào loại thứ ba. Câu dài không bị bỏ, nên dữ liệu không nghiêng về câu ngắn, nhưng đổi lại một câu sẽ kéo qua nhiều phiên bản mô hình. Báo cáo dùng một dạng ràng buộc theo từng token để giữ ổn định trong tình huống đó.

## 10.7 | Dạy mô hình tiêu ít token dần

Quay lại ngân sách ở mục 10.3 để xem nó được dùng ra sao. Kimi huấn luyện bản max trước, với ngân sách rộng nhưng vẫn có trần. Sau đó họ siết $\tau$ nhỏ dần để có bản high và low, chỉnh theo từng lĩnh vực với sự hướng dẫn của con người. Học làm được đã, rồi mới học làm gọn. Báo cáo không cho lịch siết $\tau$ bằng số, nên nếu dựng lại bạn phải tự thử.

Trong Eq. 15, mức $e$ nằm ở phía đầu vào của student. Vì vậy lúc huấn luyện và lúc triển khai phải ghi $e$ vào prompt theo cùng một cách. Bỏ $e$ đi thì ta gặp lại cảnh ở [MI3](lesson:mi-conditioning-composition): hai thầy, một người thích viết ngắn, một người thích viết dài, và học sinh không biết hôm nay ai chấm nên chỉ còn cách viết lưng chừng.

Còn câu hỏi ở đầu bài, mô hình có tự biết lúc nào cần nghĩ kỹ không? Eq. 15 không dạy điều đó. Student học $p(y\mid x,e)$, tức là *khi được bảo* mức $e$ thì viết thế nào. Việc chọn $e$ cho từng câu hỏi, sao cho chất lượng cao mà không tốn quá, là một bài toán khác và cần được học, đo riêng. [KC1](lesson:kc-effort-budgets) giải một ví dụ nhỏ của bài toán đó, và cho thấy ngay cả khi có hình phạt $-1$, một chiến lược thỉnh thoảng vượt ngân sách vẫn có thể được điểm cao hơn.

[[29 anim]]
% scene=curriculum id=anim-kimi-2
.lens Hoạt cảnh này nói về một kiểu giáo trình khác, chọn bài vừa sức theo tỉ lệ giải đúng. Hãy so nó với cách của Kimi: ở đó thứ thay đổi dần là ngân sách, không phải độ khó.
[[/]]

## 10.8 | Từ một token tới loss: cần ghi lại những gì?

Giả sử bạn phải cài Eq. 15 vào hệ thống của mình. Có ba vai rất dễ bị trộn làm một: teacher là đích, mô hình *đã sinh ra* token, và mô hình *đang được cập nhật*.

Khi hai vai sau là một, tức token được rút từ chính student $p$, và điểm không bị chặn, trung bình của điểm có ý nghĩa rất đẹp. Điểm là $\log(q/p)$, với $q$ là teacher, và $\mathbb E_p[\log(q/p)]=-\mathrm{KL}(p\,\|\,q)$: chính là KL ở [bài 4](lesson:kl), đổi dấu. Chặn vào thì đẳng thức này nói chung không còn. Token do phiên bản cũ sinh ra thì kỳ vọng phải lấy theo phiên bản cũ ấy.

Vì vậy với mỗi token, hãy ghi đủ cho từng vai. Về teacher: lĩnh vực, mức nỗ lực, teacher nào, teacher nhìn thấy gì. Về lúc sinh: đầu vào của student cùng phần đã viết, token được rút, log-xác suất và phiên bản đã sinh. Về lúc học: phiên bản student dùng để chấm, ngưỡng $c$, token có được tính không, và chia trung bình theo cái gì.

[KD2](lesson:kd-estimators) đi từng bước về ước lượng và gradient, [PG4](lesson:pg-kl-gradients) về đạo hàm của KL, còn [TM1](lesson:tm-policy-laws) về việc dữ liệu do policy nào sinh ra.

## 10.9 | Mổ xẻ ví dụ gradient quay đầu

Ta quay lại ví dụ ở mục 10.4 và tính tay. Student có $p(A)=0{,}5$, dùng chung một logit cho hai tiền tố. Teacher ở tiền tố đầu thích A ($q(A)=0{,}9$), teacher ở tiền tố sau gần như cấm A ($q(A)=0{,}01$).

Khi chỉ có hai lựa chọn A và B, lực kéo lên logit gọn lại thành $p(A)\,p(B)$ nhân với hiệu hai điểm, điểm của A trừ điểm của B. Ở đây $p(A)\,p(B)=\frac14$. Với tiền tố đầu, hiệu ấy là $\log\frac{0{,}9}{0{,}5}-\log\frac{0{,}1}{0{,}5}=\log 9$, vì hai số $0{,}5$ triệt tiêu. Tương tự, tiền tố sau cho $\log\frac{0{,}01}{0{,}99}=-\log 99$.

Không chặn, tiền tố đầu kéo logit lên với lực $0{,}6\cdot\frac{\log 9}{4}\approx0{,}330$, tiền tố sau kéo xuống với lực $0{,}4\cdot\frac{\log 99}{4}\approx0{,}460$. Phía xuống thắng, tổng là $-0{,}12993$.

Chặn với $c=1$. Lời phản đối gay gắt nhất nằm ở tiền tố sau, $\log(0{,}01/0{,}5)\approx-3{,}9$, nên nó bị cắt nhiều nhất. Tính lại hiệu hai điểm sau khi chặn: tiền tố đầu còn $0{,}588-(-1)=1{,}588$, tiền tố sau còn $-1-0{,}683=-1{,}683$. Nhân với trọng số rồi chia 4, hai lực giờ là $0{,}238$ lên và $0{,}168$ xuống. Phía lên thắng, tổng là $+0{,}06986$. Không hệ số nào đổi dấu, chỉ có tương quan lực thay đổi.

Vì vậy đừng coi chặn như giảm learning rate. Giảm learning rate làm bước ngắn lại, còn chặn có thể làm bước quay sang hướng khác. [KC2](lesson:kc-clipped-signals) suy ra một chặn trên cho độ lệch này.

Khi chạy thật, ngoài tỉ lệ token bị chặn, bạn hãy ghi cả phần vượt quá ngưỡng, tách riêng phía dương với phía âm, và chia theo lĩnh vực cùng mức nỗ lực.

## 10.10 | Đủ $K$ câu mới được học

Ở mục 10.6 có hai điều kiện dễ bị lẫn. Tỉ lệ $\lambda$ quyết định khi nào *tạm dừng sinh câu*. Đủ $K$ câu quyết định khi nào *một prompt được đem đi học*. Câu mới viết được nửa chừng chưa có kết quả cuối, nên chưa thể gán phần thưởng cho nó. Và nếu mỗi câu được so với trung bình của nhóm như GRPO ở [bài 2](lesson:grpo), nhóm mới có một câu thì chẳng có gì để so.

Điểm từ teacher thì khác, nó có ngay cho từng token, không cần đợi câu kết thúc. Vì thế nhiều người suy ra rằng các đoạn dở được học ngay. Có sẵn thông tin và thật sự dùng nó để cập nhật là hai chuyện, và báo cáo mô tả việc học theo nhóm đã đủ.

Còn câu kéo qua nhiều vòng thì sao? Đoạn đầu do phiên bản cũ viết, đoạn sau do phiên bản mới, nên phải ghi rõ từng đoạn. Ràng buộc theo token giúp ổn định trong thiết lập của họ, nhưng không có nghĩa là độ trễ bao lâu cũng chịu được. [KC3](lesson:kc-partial-rollouts) có bảng theo dõi từng câu và ví dụ về việc chia trung bình sai khi các đoạn dài ngắn khác nhau. [DS2](lesson:ds-recovery) nói về chuyện giữ đúng yêu cầu, môi trường và lần học.

## 10.11 | Cache và lượng tử hóa cũng thuộc về bài toán học

Một câu để dành qua mấy vòng thì KV cache của nó cất ở đâu? §5.3 mô tả huấn luyện và sinh câu chạy chung trên một cụm, một kho KV nằm trên CPU, cách quản lý vòng đời trạng thái của KDA (kiểu attention mang theo một trạng thái hồi quy) và MLA (kiểu nén K và V, đã nhắc ở [F7](lesson:g1-block)), cùng cơ chế tự giảm tải. Nghe như chuyện hậu trường, nhưng nếu trọng số đã đổi mà vẫn dùng cache cũ thì token tiếp theo không còn đến từ mô hình bạn nghĩ.

Tương tự, §4.1.4 cho biết lúc sinh và lúc học dùng cùng một cách lượng tử hóa để hai bên khớp nhau. Điều đó bớt được một nguồn lệch, còn kernel, bộ giải mã và độ trễ phiên bản thì vẫn cần kiểm tra.

Khi dựng lại hệ thống, hãy ghi rõ cache sống bao lâu, sandbox tạm dừng ở đâu, phiên bản đổi lúc nào, và còn bao nhiêu câu dang dở. Thay một trong những thứ này là dữ liệu huấn luyện đã khác, dù mã của loss không đổi dòng nào. [NE1](lesson:ne-efficiency), [NE2](lesson:ne-scheduling) và [KV3](lesson:kv-validity) chỉ cách đo từng thứ.

## 10.12 | Phác một phép so sánh công bằng

Giả sử bạn muốn tự trả lời: rút một token, rút một token có chặn, top-k, hay toàn bộ từ vựng, cách nào tốt hơn? Trước hết phải nói rõ "top-k" là gì. Giữ $k$ token rồi chuẩn hóa lại, giữ $k$ token mà không chuẩn hóa, hay gộp phần đuôi thành một nhóm là ba mục tiêu khác nhau, như [KL1](lesson:kl-partitions) đã chỉ ra. Báo cáo của Kimi không nêu đủ $k$, cách xử lý đuôi và mức compute để ta chép lại.

Rồi giữ mọi thứ khác bằng nhau: cùng teacher, cùng điểm xuất phát, cùng phân bố prompt và mức nỗ lực, cùng cách chia trung bình, và chọn trước ngân sách so sánh. Báo cáo số token đã sinh, số token đã chấm, chi phí teacher, tỉ lệ bị chặn, và chất lượng trên bài chưa thấy đặt cạnh chi phí thật. [CS1](lesson:cs-ablation-design) và [MR9](lesson:mr9) hướng dẫn cách thiết kế và báo cáo.

[[40 summary]]
.items
- Kimi có 9 chuyên gia theo ba lĩnh vực và ba mức nỗ lực. Student học làm theo mức được yêu cầu, còn tự chọn mức là một bài toán riêng.
- Ngân sách được đặt theo từng bài và phạt bằng cách ghi đè phần thưởng. Nó khác với cắt ngang lúc đang viết, và khác với giới hạn chi phí trung bình.
- Eq. 15 chặn điểm mà teacher cho từng token. Chặn như vậy chưa giới hạn được bước cập nhật và có thể làm gradient đổi hướng.
- Tạm dừng sinh câu và đem câu đi học là hai mốc khác nhau. Một prompt chỉ được học khi đủ $K$ câu, và mỗi đoạn phải nhớ phiên bản đã viết ra nó.
- Đi tiếp: KC1 tính chất lượng theo chi phí, KC2 tính độ lệch do chặn, KC3 theo dõi các câu viết dở.
[[/]]

[[41 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[42 quiz]]
.qs
Q: Việc chặn ở mức $c$ trong Eq. 15 giới hạn trực tiếp cái gì?
A) Độ lớn của mọi gradient tham số
*B) Log-tỉ số giữa teacher và student của từng token
C) Quãng đường optimizer đi mỗi bước
D) Tỉ số giữa engine huấn luyện và engine sinh câu
E: Con số đã chặn còn nhân với gradient của log-xác suất, với các trọng số khác, rồi đi qua optimizer. Những phần đó không bị $c$ giới hạn.

Q: Kimi có 9 teacher, trong đó có đủ ba mức nỗ lực. Vậy student đã biết tự chọn mức phù hợp cho từng câu hỏi chưa?
A) Rồi, vì đã học từ cả ba mức
B) Rồi, miễn là chín ô được lấy mẫu đều nhau
*C) Chưa chắc, việc chọn mức cần được học và đo riêng
D) Rồi, vì đã huấn luyện bằng MOPD
E: Student học cách viết khi được cho sẵn $e$. Chọn $e$ cho từng $x$ là một quyết định khác, có chi phí và sai số riêng.

Q: Theo §4.1.2, ngân sách của Kimi đếm loại token nào?
A) Mọi byte truyền qua mạng
B) Chỉ phần công cụ trả về
C) Một mức cố định chung cho mọi prompt
*D) Token suy nghĩ với general tasks, toàn bộ token sinh ra với agent
E: Với agent, phần sinh ra gồm cả suy luận lẫn tham số gọi công cụ. Mức ngưỡng còn tính riêng cho từng bài, nên hai con số ở hai lĩnh vực không so thẳng được.

Q: Trong cơ chế rollout viết dở, khi nào một prompt được đem đi học?
*A) Khi đủ $K$ câu trả lời của nó đã viết xong
B) Ngay khi có token đầu tiên
C) Khi có một câu xong, bất kể $K$
D) Khi mọi prompt trên cụm đều xong
E: Tỉ lệ $\lambda$ chỉ quyết định lúc nào tạm dừng sinh câu. Việc đem đi học thì xét theo từng prompt, và phải đủ nhóm.

Q: Báo cáo không thấy lợi thế rõ ràng của top-k. Ta nên rút ra điều gì?
A) Top-k luôn kém hơn rút một token
*B) Đó là quan sát trong thiết lập họ đã thử
C) Tính trên toàn bộ từ vựng là vô ích
D) Rút một token thì không cần teacher phủ đủ token
E: Chưa rõ $k$, cách xử lý phần đuôi và mức compute, nên kết quả ấy chưa nói được cho hệ thống khác. Muốn biết thì phải so trên cùng điều kiện.
[[/]]
