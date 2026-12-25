@lesson rl-multi-agent | R24 | Nhiều Tác Tử: Cân Bằng, Tự Chơi Và Vòng Lặp Oẳn Tù Tì
@sig meaning.h3.p.p.anim.h3.p.p.formula.p.h3.p.p.p.h3.p.p.p.h3.p.p.h3.p.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Nhiều tác tử: cân bằng, tự chơi và vòng lặp oẳn tù tì
@short
Nhiều tác tử và tự chơi
@lede
Phiên bản nào của agent cũng thắng phiên bản trước 100%, vậy mà đấu với cả nhóm thì mãi vẫn 50%. Nó giỏi lên hay đang chạy vòng?
@studio
- Hai quán cà phê cạnh nhau cứ canh giá của nhau mà chỉnh. Dùng chuyện này để giải thích cân bằng Nash, và vì sao điểm cân bằng chưa chắc là điều cả hai quán mong muốn.
- Một người chơi oẳn tù tì ra búa, bao, kéo với tỉ lệ $(0{,}5;\ 0{,}3;\ 0{,}2)$. Đối thủ giỏi nhất nên ra gì, và mỗi ván thắng trung bình được bao nhiêu?
- Bạn huấn luyện hai mô hình, một bên tấn công, một bên phòng thủ. Thiết kế một nhóm đối thủ đóng băng để biết bên nào thật sự mạnh lên.
@body

[[0 meaning]]
.why Từ đầu khóa, môi trường luôn đứng yên chờ agent học. Khi trong môi trường có những agent khác cũng đang học, cả chữ "tối ưu" lẫn chữ "tiến bộ" đều phải định nghĩa lại. Bài này làm việc đó bằng trò oẳn tù tì.
.learn
- Nhận ra khi tự chơi đang chạy vòng dù con số thắng bản trước rất đẹp.
- Tính mức bị khai thác của một chiến lược, và hiểu cân bằng Nash hứa điều gì.
- Giải thích ý tưởng huấn luyện chung, chạy riêng trong bài toán hợp tác.
- Nhận ra những "trò chơi" ẩn trong việc huấn luyện LLM.
.pre R8 về SARSA và Q-learning, cùng các điều kiện để chúng hội tụ.
.next R25 suy ngược phần thưởng từ hành vi; SI4 về mô hình tự ra đề cho mình; RF2 về cách chia công khi cả đội chung một điểm; W3 về tìm kiếm trên cây trong các trò chơi như cờ vây.
[[/]]

## R24.1 | Luôn thắng bản trước, mà vẫn không giỏi lên

Bạn dạy agent chơi oẳn tù tì bằng cách cho nó luyện để thắng phiên bản mới nhất của chính nó. Bản đầu chỉ ra búa. Bản hai học ra bao, thắng 100%. Bản ba học ra kéo, lại thắng 100%. Bản bốn ra búa. Ta đã trở về chỗ cũ.

Nếu bạn vẽ đồ thị "tỉ lệ thắng bản trước", nó nằm ở 100% suốt, trông tuyệt vời. Nhưng cho từng bản đấu với cả nhóm gồm búa, bao và kéo, bản nào cũng được đúng 50%. Khi có nhiều tác tử, câu hỏi **"tốt hơn ai?"** quan trọng không kém câu "tốt hơn bao nhiêu".

[[4 anim]]
% scene=rpscycle id=anim-rl-multi-agent-1
.lens Luyện với bản mới nhất, chiến lược nhảy vòng quanh ba góc tam giác. Đổi sang luyện với trung bình lịch sử và xem nó tiến vào giữa.
[[/]]

## R24.2 | Môi trường giờ có người khác trong đó

Cách học ấy đã chạy tốt ở mọi bài trước, giờ lại chạy vòng, vì mặt đất dưới chân agent đang chuyển động. Khi nhiều agent cùng học, môi trường của mỗi agent gồm cả những agent còn lại. Hôm nay ra bao là hay, ngày mai đối thủ đổi sang kéo thì ra bao lại dở. [R7](lesson:rl-td) và [R8](lesson:rl-control) sửa value dần dần về một con số đúng, và ngầm giả định con số ấy đứng yên trong lúc ta sửa. Giả định đó không còn nữa.

Người ta mở rộng MDP thành *Markov game*. Vẫn có một trạng thái chung, nhưng mỗi agent $i$ chọn hành động $a^i$ của mình và nhận phần thưởng $r^i$ của mình.

[[8 formula]]
% công thức (giữ nguyên): s'\sim P(\cdot\mid s,a^1,\ldots,a^n),\qquad r^i=R^i(s,a^1,\ldots,a^n)
.cap Trạng thái kế tiếp và phần thưởng của mỗi người đều phụ thuộc hành động của tất cả $n$ agent. Chữ $i$ ở trên là số thứ tự, không phải số mũ.
[[/]]

Phần thưởng của các agent có thể quan hệ theo ba kiểu. Hợp tác hoàn toàn: cả đội chung một phần thưởng. Đối kháng hoàn toàn: người này được bao nhiêu thì người kia mất bấy nhiêu, tổng bằng 0. Còn lại là hỗn hợp, vừa có lợi ích chung vừa có xung đột. Phần lớn chuyện ngoài đời thuộc kiểu thứ ba.

## R24.3 | "Tối ưu" nghĩa là gì khi có người khác?

Hỏi "ra gì là tốt nhất trong oẳn tù tì?" thì không ai trả lời được, vì điều đó tùy đối thủ ra gì. Không còn một policy tốt nhất đứng một mình. Khái niệm thay thế là **cân bằng Nash**: một bộ policy mà không ai có lợi khi tự ý đổi trong lúc những người khác giữ nguyên.

Với oẳn tù tì, cân bằng là ra mỗi thứ $1/3$ số lần. Chiến lược này không thắng nhiều, nhưng cũng không ai lợi dụng được nó. Từ đó ta có một thước đo hay hơn tỉ lệ thắng: **mức bị khai thác**, tức đối thủ giỏi nhất có thể thắng ta trung bình bao nhiêu. Tại cân bằng của trò này, con số ấy bằng 0. Thước đo này không phụ thuộc vào việc hôm nay bạn gặp ai.

:::slow Tính thử mức bị khai thác
Bạn ra búa hơi nhiều: búa $0{,}4$, bao $0{,}3$, kéo $0{,}3$. Thắng được 1, thua mất 1, hòa 0. Tính xem mỗi lựa chọn của đối thủ được trung bình bao nhiêu:

- Bao: thắng búa của bạn $0{,}4$, thua kéo $0{,}3$, được $0{,}1$.
- Búa: thắng kéo $0{,}3$, thua bao $0{,}3$, được $0$.
- Kéo: thắng bao $0{,}3$, thua búa $0{,}4$, mất $0{,}1$.

Đối thủ giỏi nhất chọn bao, nên mức bị khai thác là $0{,}1$. Kéo ba con số về $1/3$ thì cả ba dòng đều bằng 0.
:::

Đừng nhầm "cân bằng" với "tốt cho mọi người". Trong bài toán tù nhân, hai người bị hỏi cung riêng, mỗi người chọn im hoặc khai. Dù người kia làm gì, khai vẫn có lợi hơn cho bản thân. Thế nên cân bằng là cả hai cùng khai, tổng điểm 2, trong khi cùng im thì tổng được 6. Chuyện tương tự có thể xảy ra khi huấn luyện nhiều agent: mỗi agent tối ưu phần thưởng riêng, và cả nhóm trôi tới một chỗ tệ.

## R24.4 | Cách chữa: nhớ cả lịch sử đối thủ

Quay lại cái vòng búa, bao, kéo. Agent chạy vòng vì nó chỉ nhớ đối thủ gần nhất. Vậy hãy cho nó đáp lại **trung bình** của mọi bản từng gặp. Cách này gọi là *fictitious play*.

Trong lab, sau 10 lượt, chiến lược trung bình còn lệch và bị khai thác $0{,}18$. Sau 100 lượt còn $0{,}07$. Sau 10.000 lượt chỉ còn $0{,}004$, rất gần $(1/3;\ 1/3;\ 1/3)$. Hãy để ý thứ hội tụ là *trung bình* của lịch sử. Chiến lược mới nhất vẫn nhảy qua lại giữa ba lựa chọn. Kết quả hội tụ này đúng cho trò chơi hai người có tổng bằng 0. Với trò chơi tổng quát thì không có bảo đảm.

Các hệ thống lớn dùng cùng ý tưởng: giữ một kho đối thủ cũ, thỉnh thoảng lấy ra đấu lại, và thêm những đối thủ chuyên đi tìm điểm yếu. Bạn có thể thắc mắc: cờ vây cũng tự chơi mà sao tiến bộ đều? Ở cờ vây, người mạnh hơn thường thắng gần như mọi người yếu hơn, nên ít có vòng tròn kiểu búa, bao, kéo. Tìm kiếm cây bù thêm phần còn thiếu, và [W3](lesson:wm-muzero) nói về phần đó.

## R24.5 | Huấn luyện chung, chạy riêng

Giờ chuyển sang phía hợp tác. Một đội robot cùng khiêng đồ, mỗi con chỉ thấy phần trước mặt mình. Lúc chạy thật, mỗi con phải tự quyết. Nhưng lúc huấn luyện, ta có quyền cho critic nhìn hết: trạng thái chung và hành động của mọi con. Critic biết đồng đội vừa làm gì, nên nó không còn thấy môi trường "tự dưng đổi". Mỗi actor vẫn chỉ dùng quan sát của mình, nên sau này chạy độc lập được. Cách tổ chức này rất phổ biến.

Vẫn còn một câu hỏi khó: cả đội được 1 điểm, công của ai? Một cách trả lời là so với điều đã không xảy ra: nếu agent này làm khác đi còn những người khác giữ nguyên, điểm của đội sẽ thay đổi bao nhiêu? Đây vẫn là phép trừ baseline ở R3, với một baseline riêng cho từng người; [RF2](lesson:rf-collective-credit) viết nó thành công thức. Ở [AG5](lesson:ag-turn-credit) bạn sẽ gặp lại câu hỏi này, chỉ thay chữ "ai" bằng "lượt nào".

:::far Người chấm được nhìn nhiều hơn người làm
Critic nhìn hết còn actor chỉ thấy phần của mình: cách tổ chức này không riêng gì cho nhiều agent. [U9](lesson:u-pvf) dùng nó cho một LLM duy nhất, khi critic được xem đáp án của đề toán còn mô hình đang giải thì không. Cả hai nơi dựa vào cùng một lý do: critic chỉ có mặt lúc huấn luyện. U9 còn trả lời một câu mà ở đây ta bỏ qua, là critic được xem những gì thì gradient vẫn đúng.
:::

## R24.6 | LLM cũng đang ở trong những trò chơi

Bạn có thể nghĩ chuyện này xa với LLM. Thật ra nó xuất hiện khá thường xuyên:

- Người ra đề và người giải ở [SI4](lesson:rsi-self-proposing) là hai vai có phần thưởng kéo ngược chiều nhau.
- Mô hình và reward model: một bên tìm điểm yếu của bên kia. Cập nhật luân phiên hai bên giống hệt tự chơi, và cũng có thể chạy vòng.
- Nhiều agent cùng sửa một kho mã: hợp tác, mỗi agent thấy một phần, chung một kết quả.

Trong mọi trường hợp, hãy giữ một nhóm đối thủ **đóng băng** để đo. Nếu chỉ đo với đối thủ đang cùng học, bạn không phân biệt được "ta mạnh lên" với "nó yếu đi". Điểm Elo cũng dễ đánh lừa khi quan hệ thắng thua là vòng tròn, vì nó ép mọi người lên một thang duy nhất. Reward model học từ so sánh cặp cũng chịu giới hạn này, như [RM2](lesson:rm-observations) sẽ chỉ ra. Muốn đọc sâu hơn, cuốn [Multi-Agent Reinforcement Learning](https://www.marl-book.com/) của Albrecht, Christianos và Schäfer được phát hành miễn phí, đi từ trò chơi ma trận tới các thuật toán dùng mạng sâu.

Để bắt đầu, hãy làm lại ví dụ oẳn tù tì với một thay đổi nhỏ: ai thắng bằng búa thì được 2 điểm, và người thua mất 2. Mới nghe, có lẽ bạn đoán nên ra búa nhiều hơn. Tính tay thì cân bằng lại là búa $1/4$, bao $1/2$, kéo $1/4$: ai cũng biết búa lời nên bao trở thành lựa chọn đáng giá nhất. Hãy sửa bảng điểm trong lab và xem fictitious play có tìm ra điều đó không.

[[26 code]]
.title R24 · Oẳn tù tì: đuổi bản mới nhất hay nhớ cả lịch sử
.prompt Trước khi chạy, hãy viết ra bảy nước đi đầu tiên của agent chỉ biết thắng bản mới nhất. Sau đó sửa bảng `PAY` để thắng bằng búa được 2 điểm (kéo mất 2), rồi so chiến lược trung bình sau 10.000 lượt với đáp số tính tay.
.explain Dòng đầu lặp lại vòng búa, bao, kéo. Ba dòng tiếp theo cho mức bị khai thác giảm từ $0{,}18$ xuống $0{,}004$. Phần cuối là bài toán tù nhân: khai luôn là câu đáp tốt nhất, dù tổng chỉ được 2 so với 6.
[[/]]

[[27 conceptlab]]
% model=interaction id=clab-rl-multi-agent
.lens Lab này đo hiệu ứng "cái này còn tùy cái kia" bằng điểm số của hai cải tiến. Đổi mức tương tác và để ý: lợi ích của A khi có B khác lợi ích của A khi đứng một mình.
[[/]]

[[28 summary]]
.items
- Khi các agent cùng học, môi trường của mỗi agent không còn đứng yên, và tỉ lệ thắng bản trước có thể luôn 100% mà chẳng ai giỏi lên.
- Ở cân bằng Nash, không ai có lợi khi tự ý đổi. Điều đó không có nghĩa là kết quả tốt cho cả nhóm.
- Đáp lại trung bình lịch sử giúp hội tụ trong trò chơi hai người tổng bằng 0. Ở trò chơi khác thì không có bảo đảm.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Đối thủ luôn ra búa. Bạn nên đáp lại thế nào?
A) Luôn ra kéo
B) Ra đều mỗi thứ 1/3
C) Luôn ra búa
*D) Luôn ra bao
E: Bao thắng búa mọi ván. Ra đều 1/3 thì an toàn nhưng bỏ lỡ cơ hội khai thác một đối thủ dễ đoán.

Q: Bản nào cũng thắng bản trước 100%, nhưng đấu với cả nhóm thì chỉ thắng 50%. Nên hiểu thế nào?
A) Có lỗi tính điểm
B) Nhóm đối thủ quá yếu
*C) Agent đang chạy vòng, chưa tiến bộ
D) Agent tiến bộ rất nhanh
E: Quan hệ thắng thua ở đây là vòng tròn. Luôn thắng bản liền trước vẫn có thể đưa ta về đúng điểm xuất phát.

Q: Cân bằng Nash của oẳn tù tì là gì?
A) Chỉ dùng búa và bao, mỗi thứ 1/2
B) Bắt chước nước đi trước của đối thủ
C) Luôn ra búa
*D) Ra mỗi thứ với xác suất 1/3
E: Khi ra đều, đối thủ chọn gì cũng chỉ hòa về trung bình. Bất kỳ độ lệch nào cũng cho họ một chỗ để khai thác.

Q: Trong fictitious play, với trò chơi hai người tổng bằng 0, thứ gì hội tụ?
A) Tỉ lệ thắng bản trước
*B) Trung bình các chiến lược trong lịch sử
C) Learning rate
D) Chiến lược mới nhất
E: Câu đáp mới nhất vẫn nhảy giữa búa, bao, kéo. Chỉ có trung bình tiến về cân bằng.

Q: Cân bằng trong bài toán tù nhân cho ta thấy điều gì?
*A) Cân bằng có thể tệ cho cả hai bên
B) Có trò chơi không tồn tại cân bằng
C) Hợp tác luôn tự xuất hiện
D) Cân bằng luôn tối ưu cho cả nhóm
E: Cả hai cùng khai được tổng 2, trong khi cùng im được 6. Mỗi người đều chọn hợp lý cho mình mà cả hai cùng thiệt.

Q: Huấn luyện với critic nhìn thấy mọi agent, còn khi chạy thì mỗi actor tự quyết. Cách này giúp gì?
A) Mỗi agent không còn cần quan sát
*B) Critic biết người khác làm gì, nên môi trường không còn đổi khó hiểu
C) Không cần phần thưởng nữa
D) Actor được thấy mọi thứ khi chạy
E: Critic chỉ dùng lúc huấn luyện nên được phép nhìn hết. Actor vẫn chỉ dựa vào quan sát của mình, nhờ vậy chạy độc lập được.
[[/]]
