@lesson rl-optimism | R26 | Lý Thuyết RL Cho Người Thực Hành: Lạc Quan, Regret & Bổ Đề Mô Phỏng
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.p.p.p.h3.p.formula.p.p.h3.p.formula.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Lý thuyết RL cho người thực hành: lạc quan, regret và bổ đề mô phỏng
@short
Lạc quan, regret và lý thuyết
@lede
Một ổ khóa tám vòng, bấm bừa thì trung bình 256 lần mới mở. Một agent lạc quan và nhớ được mình đã thử gì cần nhiều nhất 9 lần. Khoảng cách ấy từ đâu ra?
@studio
- Bạn vừa chuyển tới khu phố mới và chưa biết quán nào ngon. Dùng chuyện chọn quán ăn để giải thích vì sao lạc quan mà sai thì tự sửa được, còn bi quan mà sai thì không.
- Theo bổ đề mô phỏng, kế hoạch lệch khoảng bao nhiêu khi $\varepsilon=0{,}002$ và $H=50$? So nó với tổng phần thưởng tối đa.
- Đưa một thuật toán khám phá bạn đang dùng vào ổ khóa số với $H=4,\ 6,\ 8,\ 10$. Vẽ số lần thử theo $H$ và nói nó thuộc phía hàm mũ hay phía tuyến tính.
@body

[[0 meaning]]
.why Lý thuyết RL thường hiện ra dưới dạng những bất đẳng thức dài và dễ bị bỏ qua. Nhưng đằng sau chúng là vài ý rất dùng được: đo cái giá của việc thử, vì sao nên lạc quan, và lỗi nhỏ của mô hình lớn lên nhanh thế nào.
.learn
- Định nghĩa regret cho bài toán nhiều bước và đọc được nó.
- Giải thích vì sao lạc quan tự sửa sai, còn bi quan thì không.
- Ước lượng một kế hoạch lệch bao nhiêu khi biết sai số mô hình và độ dài ván.
- Biết lý thuyết dạng bảng nói được gì, và không nói được gì, về LLM.
.pre R5 về regret và UCB với máy đánh bạc; R18 về khoản thưởng cho chỗ ít ghé.
.next R27 vẽ bản đồ các thuật toán RL cho LLM; O3 làm điều ngược lại, bi quan với chỗ chưa thấy, vì offline RL không được thử thêm.
[[/]]

## R26.1 | Ổ khóa số tám vòng

Một ổ khóa có tám bước, mỗi bước hai nút. Bấm sai một lần là phải làm lại từ đầu. Nếu bấm bừa, cơ hội mở được trong một lượt là $(1/2)^8$, tức 1 trên 256. Người có trí nhớ thì làm khác. Ở bước một, họ thử nút trái. Hỏng thì lượt sau thử nút phải, và từ đó không bao giờ sai ở bước một nữa. Mỗi lượt hỏng loại được một nút sai, nên nhiều nhất là tám lượt hỏng, rồi lượt thứ chín mở được.

Thêm một vòng khóa, người bấm bừa mất gấp đôi thời gian, còn người có trí nhớ chỉ mất thêm một lượt. Đó là khác biệt giữa hàm mũ và hàm tuyến tính. Lý thuyết RL hỏi: **thuật toán nào bảo đảm nằm ở phía dễ chịu ấy trên mọi bài toán, chứ không riêng ổ khóa này?** Bài này mượn của nó ba công cụ, bỏ qua phần chứng minh: regret, nguyên tắc lạc quan, và bổ đề mô phỏng.

[[4 anim]]
% scene=lock id=anim-rl-optimism-1
.lens Mỗi lượt hỏng loại được đúng một nút. Đếm số lượt tới khi mở khóa, rồi thử mã khóa xấu nhất và mã may mắn.
[[/]]

## R26.2 | Đo cả cái giá của việc thử

Muốn so các thuật toán, ta cần một thước đo. Điểm ở cuối quá trình học thì chưa đủ, vì nó bỏ qua mọi thứ đã mất trên đường tới đó. Regret tính cả phần mất ấy. Agent chơi $K$ ván, ván thứ $k$ dùng policy $\pi_k$. Gọi $s_1$ là trạng thái xuất phát, $V^{\pi_k}(s_1)$ là tổng thưởng trung bình của ván đó, còn $V^*(s_1)$ là mức của policy tốt nhất. Ta lấy hiệu của hai số ở từng ván rồi cộng lại.

[[7 formula]]
% công thức (giữ nguyên): \text{Regret}(K)=\sum_{k=1}^{K}\big(V^*(s_1)-V^{\pi_k}(s_1)\big)
.cap Tổng phần thưởng đã bỏ lỡ so với một người biết trước policy tốt nhất ngay từ ván đầu.
[[/]]

Thử với ổ khóa, mở được thì thưởng 1, nên $V^*=1$. Người có trí nhớ hỏng nhiều nhất 8 ván, sau đó ván nào cũng mở được, nên regret dừng ở 8 dù chơi bao lâu. Người bấm bừa mỗi ván mất trung bình $255/256$, chơi 1.000 ván là mất khoảng 996.

Vậy regret tăng đều theo $K$ nghĩa là ván nào cũng mất như nhau, agent không học gì. Regret chia cho $K$ mà tiến về 0 thì phần mất trung bình mỗi ván biến dần, và agent tiến tới tối ưu. Đây vẫn là regret của các máy đánh bạc ở [R5](lesson:rl-bandits), chỉ khác là mỗi "lượt kéo" giờ là cả một ván nhiều bước.

## R26.3 | Lạc quan khi chưa chắc

Thử theo cách nào thì regret nhỏ? Nguyên tắc nổi tiếng nhất nghe như một lời khuyên sống: chưa biết một hành động tốt cỡ nào thì hãy cho rằng nó **tốt nhất trong mức còn hợp lý**, rồi cứ làm theo kế hoạch tốt nhất. UCB ở R5 đã làm vậy với từng máy.

Có hai khả năng. Hành động ấy tốt thật thì ta được thưởng. Nó tệ thì ta biết ngay và không bị lừa lần nữa. Lạc quan mà sai thì tự sửa, vì nó dẫn ta tới đúng nơi có dữ liệu để sửa. Bi quan mà sai thì cứ sai mãi, vì ta tránh nơi ấy và không bao giờ biết mình nhầm.

Trong lab, một agent coi điều chưa thử là đáng giá 1. Nó mở khóa sau trung bình 7,4 lần. Một agent khác coi điều chưa thử là đáng giá 0, và cần trung bình 346 lần. Cả hai có cùng trí nhớ, cùng cách lập kế hoạch, chỉ khác đúng một con số mặc định. Con số 346 cùng cỡ với 256 của người bấm bừa: agent thứ hai có nhớ, nhưng không dùng được điều mình nhớ.

:::slow Nhớ hết rồi, sao vẫn như bấm bừa?
Lấy khóa hai bước. Agent đã biết ở bước một nút phải đúng, nút trái hỏng; bước hai chưa thử gì. Giá trị một nút là cơ hội đi tiếp nhân với giá trị bước sau.

Coi điều chưa thử bằng 0: nút phải được $1\times0=0$, nút trái $0\times0=0$. Hai nút hòa, agent lại tung đồng xu ở chỗ đã biết đáp án.

Coi điều chưa thử bằng 1: nút phải được $1\times1=1$, nút trái vẫn $0$. Agent đi đúng, rồi thử tiếp ở bước hai.
:::

[O3](lesson:orl-cql) sẽ dạy điều ngược hẳn: hãy **bi quan** với những gì chưa thấy. Hai lời khuyên không mâu thuẫn. Trong offline RL, ta chỉ có một tập dữ liệu cố định và không được thử thêm, nên lạc quan sai sẽ không bao giờ được sửa. Cùng là chưa biết, nên lạc quan hay bi quan tùy vào việc ta còn được hỏi môi trường nữa hay không.

## R26.4 | Từ nguyên tắc tới con số

Nguyên tắc nghe hay, nhưng nó bảo đảm được tới đâu? UCBVI đưa nó vào MDP dạng bảng, tức là ít trạng thái và hành động tới mức kẻ được bảng để đếm. Nó ghép ba mảnh bạn đã biết: đếm để ước lượng mô hình, cộng khoản thưởng cỡ $1/\sqrt n$ cho chỗ ít thử như ở [R18](lesson:rl-exploration), rồi chạy value iteration của [R6](lesson:rl-dp). [Azar và cộng sự](https://arxiv.org/abs/1703.05449) chứng minh regret của nó không vượt quá cỡ

[[16 formula]]
% công thức (giữ nguyên): \tilde O\big(\sqrt{HSAT}+H^2S^2A+H\sqrt T\big)
.cap $H$ là độ dài ván, $S$ là số trạng thái, $A$ là số hành động, $T$ là tổng số bước. Dấu ngã giấu các thừa số log.
[[/]]

Khi $T$ đủ lớn, số hạng đầu là chính, và ta chỉ cần đọc nó. Chia cho $T$ thì được phần mất trung bình mỗi bước: $\sqrt{HSAT}/T=\sqrt{HSA/T}$. Chữ $T$ nằm dưới căn, nên muốn phần mất giảm một nửa, ta cần gấp bốn dữ liệu, đúng nhịp của sai số Monte Carlo ở [F1](lesson:g1-prob). Còn $S$ nằm trên tử, nên một thế giới có gấp đôi trạng thái cần khoảng gấp đôi dữ liệu để giữ nguyên chất lượng.

Đem sang LLM thì mỗi đoạn văn bản dở dang là một trạng thái, nên $S$ khổng lồ và cận trở nên vô nghĩa. Lý thuyết dạng bảng cho ta **nguyên tắc** để suy nghĩ, còn cần bao nhiêu mẫu để huấn luyện một mô hình ngôn ngữ thì nó không trả lời được.

## R26.5 | Bổ đề mô phỏng: mô hình sai một chút thì sao?

UCBVI lập kế hoạch trên mô hình tự ước lượng, mà mô hình ấy luôn sai chút ít. Giả sử ở mỗi bước, mô hình đoán sai trạng thái kế tiếp với mức $\varepsilon$. Cùng một policy $\pi$, điểm tính trong mô hình lệch bao nhiêu so với điểm khi đem ra thế giới thật?

[[21 formula]]
% công thức (giữ nguyên): \big|V^{\pi}_{\hat M}-V^{\pi}_{M}\big|\ \lesssim\ \tfrac12\,\varepsilon\,H^2
.cap Khoảng cách giữa giá trị tính trong mô hình $\hat M$ và giá trị thật trong $M$, khi phần thưởng mỗi bước nằm trong khoảng từ 0 tới 1.
[[/]]

Chữ $H$ bình phương đến từ đâu? Ở mỗi bước, ta có thể rẽ sai với xác suất cỡ $\varepsilon$. Đã rẽ sai thì mất phần thưởng của tất cả các bước còn lại. Rẽ sai ở bước đầu mất tới $H$, ở bước cuối gần như không mất gì, trung bình khoảng $H/2$. Có $H$ cơ hội rẽ sai, mỗi lần mất khoảng $H/2$, nên tổng cộng là $\tfrac12\varepsilon H^2$.

Thay số vào. Với $\varepsilon=0{,}001$ và $H=10$, sai lệch khoảng $0{,}05$ trên tổng tối đa 10. Với $H=100$, sai lệch khoảng 5 trên tổng tối đa 100, tức 5%. Ván dài gấp mười thì sai số tuyệt đối gấp một trăm.

Chặn ở [R15](lesson:rl-model-based) cũng thuộc họ này: thừa số $1/(1-\gamma)$ giữ chỗ của độ dài, và nó cũng bị bình phương. World model ([W1](lesson:wm-intro)) sẽ gặp lại chuyện ấy khi tưởng tượng quá xa.

:::far Student lệch teacher cũng tính như thế
Thay "mô hình rẽ sai" bằng "student làm khác teacher", bạn có bài toán của [OD2](lesson:od-state-coverage). Sau $T$ bước, chặn ở đó cũng cỡ $\varepsilon T^2$: số cơ hội sai nhân với số bước hỏng theo sau. Vì thế có hai cách chữa. Hạ $\varepsilon$, hoặc như DAgger, dạy student quay về được sau khi lỡ sai, để một lần sai không kéo hỏng cả đoạn còn lại.
:::

## R26.6 | Mang được gì về bàn làm việc?

Bạn sẽ hiếm khi tính một cận regret trong công việc hằng ngày. Cái dùng được là thói quen suy nghĩ đi kèm, ở ba chỗ:

- Biết điều gì **không thể**. Nếu các trạng thái không liên quan gì tới nhau, không thuật toán nào tránh được việc phải thử mỗi cặp trạng thái và hành động vài lần. Muốn nhanh hơn, bài toán phải có cấu trúc để ta khái quát.
- Có một phép thử nhanh. Đưa thuật toán của bạn vào ổ khóa số. Nếu số lần thử tăng theo hàm mũ của độ dài, đừng mong nó tự khám phá được ở bài toán thật.
- Tách ba nguồn lỗi khi kết quả không tốt: chưa đủ dữ liệu, mạng không đủ sức biểu diễn, hoặc tối ưu chưa xong. Mỗi nguồn có một cách chữa riêng.

Muốn học bài bản, hãy đọc [RL Theory](https://rltheorybook.github.io/) của Agarwal, Jiang, Kakade và Sun. Riêng phần bandit, cuốn của [Lattimore và Szepesvári](https://tor-lattimore.com/downloads/book/book.pdf) rất dễ theo. Cả hai đều miễn phí.

[[27 code]]
.title R26 · Ổ khóa số: lạc quan đấu với coi như bằng 0
.prompt Đoán trước số lần thử nhiều nhất của agent lạc quan với khóa tám vòng, và sai lệch của kế hoạch khi $H=10$ và $H=100$. Sau đó đổi độ dài khóa (nhớ đổi cả danh sách `code`) rồi xem con số nào tăng đều, con số nào tăng vọt.
.explain Agent lạc quan cần trung bình 7,4 lần và không lần nào vượt quá 9. Agent coi điều chưa thử bằng 0 cần trung bình khoảng 346 lần. Dòng cuối là một phép tính thêm về regret khi thử đều hai máy rồi chốt một máy.
[[/]]

[[28 conceptlab]]
% model=model_bias id=clab-rl-optimism
.lens Ở đây mô hình lạc quan quá mức về hành động B, và người lập kế hoạch tin theo. Chỉnh mức phạt cho sự thiếu chắc chắn và xem khi nào planner đổi ý. Đây là phía bi quan mà bài vừa nhắc tới.
[[/]]

[[29 summary]]
.items
- Regret cộng cả cái giá của việc thử. Nó chia cho số ván mà tiến về 0 thì agent đang tiến tới tối ưu.
- Lạc quan dẫn agent tới đúng nơi có dữ liệu để sửa sai. Khi không được thử thêm, như trong offline RL, phải đổi sang bi quan.
- Sai số nhỏ ở mỗi bước của mô hình khiến kế hoạch lệch theo bình phương độ dài ván.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Ổ khóa có 8 bước, mỗi bước 2 nút. Bấm bừa thì mở được trong một lượt với xác suất bao nhiêu?
A) 1/64
*B) 1/256
C) 1/16
D) 1/9
E: Phải đúng cả tám lần, mỗi lần xác suất $1/2$, nên là $(1/2)^8$.

Q: Regret chia cho số ván tiến về 0. Điều đó cho biết gì?
*A) Agent dần đạt mức của policy tối ưu
B) Agent đang chọn ngẫu nhiên
C) Phần thưởng luôn bằng 0
D) Agent đã ngừng học
E: Phần mất trung bình mỗi ván biến dần. Nếu agent không học, tỉ số này sẽ đứng yên ở một mức dương.

Q: Vì sao lạc quan mà sai thì tự sửa được?
A) Vì nó bỏ qua dữ liệu mới
B) Vì nó làm giảm $\gamma$
C) Vì nó khiến agent đứng yên
*D) Vì nó dẫn agent tới chỗ có dữ liệu để sửa
E: Agent đi thử điều nó tưởng là tốt, thấy kết quả tệ và cập nhật. Bi quan sai thì agent tránh chỗ ấy mãi nên không bao giờ biết.

Q: Vì sao offline RL lại chọn bi quan?
A) Vì không có hàm giá trị
B) Vì phần thưởng thường âm
*C) Vì không được thử thêm, nên lạc quan sai không bao giờ được sửa
D) Vì dữ liệu offline luôn tốt
E: Cùng là thiếu hiểu biết, nhưng ở đây không còn cách hỏi lại môi trường. Tránh điều chưa thấy là lựa chọn an toàn hơn.

Q: Sai số mô hình mỗi bước giữ nguyên, độ dài ván tăng 10 lần. Theo bổ đề mô phỏng, sai lệch của kế hoạch tăng khoảng bao nhiêu?
A) 10 lần
B) $\sqrt{10}$ lần
C) Không đổi
*D) 100 lần
E: Cận tỉ lệ với $H^2$. Ván dài hơn vừa có thêm cơ hội rẽ sai, vừa mất nhiều hơn mỗi khi rẽ sai.

Q: Cận regret cho MDP dạng bảng nói được gì về việc huấn luyện LLM?
A) Chứng minh rằng LLM sẽ hội tụ
*B) Cho nguyên tắc để suy nghĩ, không cho số mẫu cần dùng
C) Cho đúng số mẫu cần dùng
D) Hoàn toàn không liên quan
E: Số trạng thái của văn bản quá lớn để thay vào cận. Các ý như lạc quan khi còn được thử thì vẫn dùng được.
[[/]]
