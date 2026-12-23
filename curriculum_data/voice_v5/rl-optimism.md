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
.pre R5 về UCB, R18 về khám phá sâu.
.next R27 vẽ bản đồ các thuật toán RL cho LLM; O3 dùng sự bi quan trong offline RL.
[[/]]

## R26.1 | Ổ khóa số tám vòng

Một ổ khóa có tám bước, mỗi bước hai nút. Bấm sai một lần là phải làm lại từ đầu. Nếu bấm bừa, cơ hội mở được trong một lượt là $(1/2)^8$, tức 1 trên 256. Người có trí nhớ thì làm khác. Ở bước một, họ thử nút trái. Hỏng thì lượt sau thử nút phải, và từ đó không bao giờ sai ở bước một nữa. Mỗi lượt hỏng loại được một nút sai, nên nhiều nhất là tám lượt hỏng, rồi lượt thứ chín mở được.

Thêm một vòng khóa, người bấm bừa mất gấp đôi thời gian, còn người có trí nhớ chỉ mất thêm một lượt. Đó là khác biệt giữa hàm mũ và hàm tuyến tính. Lý thuyết RL hỏi: **thuật toán nào bảo đảm nằm ở phía dễ chịu ấy trên mọi bài toán, chứ không riêng ổ khóa này?** Ta sẽ làm quen với ba công cụ để nói về câu hỏi đó, mà không cần chứng minh dài.

[[4 anim]]
% scene=lock id=anim-rl-optimism-1
.lens Mỗi lượt hỏng loại được đúng một nút. Đếm số lượt tới khi mở khóa, rồi thử mã khóa xấu nhất và mã may mắn.
[[/]]

## R26.2 | Đo cả cái giá của việc thử

Muốn so các thuật toán, ta cần một thước đo. Điểm ở cuối quá trình học thì chưa đủ, vì nó bỏ qua mọi thứ đã mất trên đường tới đó. Regret tính cả phần mất ấy: chơi $K$ ván, ván thứ $k$ dùng policy $\pi_k$, và ta cộng khoảng cách giữa mỗi ván với policy tốt nhất.

[[7 formula]]
% công thức (giữ nguyên): \text{Regret}(K)=\sum_{k=1}^{K}\big(V^*(s_1)-V^{\pi_k}(s_1)\big)
.cap Tổng phần thưởng đã bỏ lỡ so với một người biết trước policy tốt nhất ngay từ ván đầu.
[[/]]

Cách đọc rất đơn giản. Nếu regret tăng đều theo $K$, ván nào cũng mất như nhau, agent không học gì. Nếu regret chia cho $K$ tiến về 0, phần mất trung bình mỗi ván biến dần, và agent tiến tới tối ưu. Bạn đã gặp regret ở [R5](lesson:rl-bandits) với các máy đánh bạc. Ở đây chỉ khác là mỗi ván gồm nhiều bước.

## R26.3 | Lạc quan khi chưa chắc

Làm sao để regret nhỏ? Nguyên tắc nổi tiếng nhất nghe như một lời khuyên sống: chưa biết một hành động tốt cỡ nào thì hãy cho rằng nó **tốt nhất trong mức còn hợp lý**, rồi cứ làm theo kế hoạch tốt nhất.

Vì sao cách này an toàn? Xét hai khả năng. Nếu hành động ấy tốt thật, ta được thưởng. Nếu nó tệ, ta biết ngay điều đó và không bị lừa lần nữa. Lạc quan mà sai thì tự sửa, vì nó dẫn ta tới đúng nơi có dữ liệu để sửa. Bi quan mà sai thì cứ sai mãi, vì ta tránh nơi ấy và không bao giờ biết mình nhầm.

Trong lab, một agent coi điều chưa thử là đáng giá 1. Nó mở khóa sau trung bình 7,4 lần. Một agent khác coi điều chưa thử là đáng giá 0, và cần trung bình 346 lần. Cả hai có cùng trí nhớ, cùng cách lập kế hoạch, chỉ khác đúng một con số mặc định. Agent thứ hai cũng nhớ những gì đã xảy ra, nhưng khi mọi lựa chọn đều trông như bằng 0 thì nó chẳng có lý do gì để ưu tiên nút chưa thử.

Có lẽ bạn nhớ rằng [O3](lesson:orl-cql) lại dạy điều ngược hẳn: hãy **bi quan** với những gì chưa thấy. Hai lời khuyên không mâu thuẫn. Trong offline RL, ta chỉ có một tập dữ liệu cố định và không được thử thêm, nên lạc quan sai sẽ không bao giờ được sửa. Cùng là chưa biết, nhưng nên lạc quan hay bi quan tùy vào việc ta còn được hỏi môi trường nữa hay không.

## R26.4 | Từ nguyên tắc tới con số

Nguyên tắc nghe hay, nhưng nó bảo đảm được tới đâu? UCBVI đưa nó vào MDP dạng bảng: đếm để ước lượng mô hình, cộng thêm khoản thưởng cỡ $1/\sqrt n$ cho những chỗ ít thử, rồi chạy value iteration. [Azar và cộng sự](https://arxiv.org/abs/1703.05449) chứng minh regret của nó không vượt quá cỡ

[[16 formula]]
% công thức (giữ nguyên): \tilde O\big(\sqrt{HSAT}+H^2S^2A+H\sqrt T\big)
.cap $H$ là độ dài ván, $S$ là số trạng thái, $A$ là số hành động, $T$ là tổng số bước. Dấu ngã giấu các thừa số log.
[[/]]

Khi $T$ đủ lớn, số hạng đầu là chính, và ta chỉ cần đọc nó. Chia cho $T$, phần mất trung bình mỗi bước có cỡ $\sqrt{HSA/T}$. Muốn nó giảm một nửa, ta cần gấp bốn dữ liệu. Muốn học một thế giới có gấp đôi trạng thái mà vẫn giữ chất lượng, ta cần khoảng gấp đôi dữ liệu.

Giờ thử đem công thức này sang LLM. $S$ là số trạng thái khác nhau, mà với văn bản thì con số ấy khổng lồ, nên cận trở nên vô nghĩa. Lý thuyết dạng bảng cho ta **nguyên tắc** để suy nghĩ. Nó không cho biết cần bao nhiêu mẫu để huấn luyện một mô hình ngôn ngữ.

## R26.5 | Bổ đề mô phỏng: mô hình sai một chút thì sao?

Công cụ thứ ba dành cho những ai lập kế hoạch trên một mô hình học được. Giả sử ở mỗi bước, mô hình đoán sai trạng thái kế tiếp với mức $\varepsilon$. Kế hoạch trông tốt trong mô hình sẽ lệch bao nhiêu khi đem ra thế giới thật?

[[21 formula]]
% công thức (giữ nguyên): \big|V^{\pi}_{\hat M}-V^{\pi}_{M}\big|\ \lesssim\ \tfrac12\,\varepsilon\,H^2
.cap Khoảng cách giữa giá trị tính trong mô hình $\hat M$ và giá trị thật trong $M$, khi phần thưởng mỗi bước nằm trong khoảng từ 0 tới 1.
[[/]]

Chữ $H$ bình phương đến từ đâu? Ở mỗi bước, ta có thể rẽ sai với xác suất cỡ $\varepsilon$. Đã rẽ sai thì mất phần thưởng của tất cả các bước còn lại. Rẽ sai ở bước đầu mất tới $H$, ở bước cuối gần như không mất gì, trung bình khoảng $H/2$. Có $H$ cơ hội rẽ sai, mỗi lần mất khoảng $H/2$, nên tổng cộng là $\tfrac12\varepsilon H^2$.

Thay số vào. Với $\varepsilon=0{,}001$ và $H=10$, sai lệch khoảng $0{,}05$ trên tổng tối đa 10. Với $H=100$, sai lệch khoảng 5 trên tổng tối đa 100, tức 5%. Ván dài gấp mười thì sai số tuyệt đối gấp một trăm. Bạn đã thấy chuyện này ở world model ([W1](lesson:wm-intro)), ở behavior cloning và ở agent nhiều lượt: lỗi mỗi bước rất nhỏ, còn hậu quả lớn theo bình phương độ dài.

## R26.6 | Mang được gì về bàn làm việc?

Bạn sẽ hiếm khi tính một cận regret trong công việc hằng ngày. Nhưng ba công cụ vừa rồi giúp bạn ở ba chỗ:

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
