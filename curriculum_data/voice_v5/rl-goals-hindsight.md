@lesson rl-goals-hindsight | R19 | Hindsight Experience Replay: Biến Thất Bại Thành Ví Dụ Đúng
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.ul.p.h3.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Hindsight Experience Replay: biến thất bại thành ví dụ đúng
@short
Học từ thất bại với HER
@lede
Bạn nhắm góc trái, bóng lại bay vào góc phải. Một cú sút hỏng, hay một bài mẫu hoàn hảo về cách sút góc phải? HER chọn cách nhìn thứ hai.
@studio
- Giải thích HER cho một người đang tập ném phi tiêu: mũi nào trượt hồng tâm vẫn dạy được điều gì, và điều đó được ghi lại ra sao?
- Đếm số mục tiêu của bài lật bit với $n=10,\ 20,\ 30$. Dựa vào đó, nói vì sao agent thường bó tay từ rất sớm.
- Tìm một việc của LLM mà ta có thể viết lại đề cho khớp với kết quả đã làm ra, và một việc mà làm thế là sai. Khác nhau ở đâu?
@body

[[0 meaning]]
.why Khi phần thưởng chỉ có lúc trúng đích, phần lớn lần chạy cho toàn số 0 và agent không học được gì. HER cứu lại những lần chạy ấy bằng cách hỏi: nếu mục tiêu là nơi mình vừa tới thì sao?
.learn
- Viết hàm giá trị và phần thưởng có thêm mục tiêu làm đầu vào.
- Giải thích khi nào được phép thay mục tiêu trong bộ nhớ, khi nào không.
- Tính độ lệch mà HER gây ra khi môi trường có may rủi.
.pre R8 về Q-learning, thuật toán học được từ hành động do người khác chọn; R9 về bộ nhớ replay.
.next R20 sửa tiếp bộ nhớ và mạng Q; AG4 dùng một cách khác để qua giai đoạn chưa có phần thưởng.
[[/]]

## R19.1 | Trượt khung thành này, nhưng trúng khung thành khác

Bạn nhắm góc trái và bóng bay vào góc phải. So với mục tiêu ban đầu thì đó là thất bại. Nhưng nếu ngày mai ai đó nhờ bạn sút góc phải, cú sút hôm nay chính là ví dụ bạn cần. Con người học được từ cả hai phía. Agent RL thì chỉ thấy phần thưởng 0 và bỏ qua.

[Hindsight Experience Replay](https://arxiv.org/abs/1707.01495), viết tắt HER, dạy cho agent thói quen ấy bằng gần như một dòng code. Sau mỗi ván, ngoài bản ghi bình thường, ta lưu thêm một bản nữa với **mục tiêu được thay bằng nơi agent thật sự đã tới**. Chữ *hindsight* nghĩa là "nhìn lại sau khi chuyện đã xảy ra".

[[4 anim]]
% scene=bitflip id=anim-rl-goals-hindsight-1
.lens Chuỗi hành động giữ nguyên, chỉ mục tiêu được thay. Để ý phần thưởng xuất hiện ở bước nào.
[[/]]

## R19.2 | Hàm giá trị cần biết ta đang nhắm đâu

Muốn làm vậy, agent phải hiểu khái niệm "mục tiêu". Thay vì học một policy cho mỗi nhiệm vụ, ta học một policy duy nhất nhận cả trạng thái lẫn mục tiêu $g$. Phần thưởng cũng tính theo $g$: tới đúng nơi thì được 1, còn lại là 0.

[[7 formula]]
% công thức (giữ nguyên): Q(s,a,g),\qquad r_g(s')=\mathbf 1[s'=g]
.cap $Q$ có thêm đầu vào $g$. Ký hiệu $\mathbf 1[\cdot]$ bằng 1 khi điều trong ngoặc đúng, bằng 0 khi sai.
[[/]]

Có hai điều kiện để mẹo này chạy được. Thứ nhất, bạn phải tính lại được phần thưởng cho *bất kỳ* mục tiêu nào mà không cần chạy lại môi trường. Với việc "tay robot chạm vào điểm $g$", chỉ cần so tọa độ là xong. Với "người dùng hài lòng" thì chịu, vì không ai quay lại hỏi được người dùng về một mục tiêu khác.

Thứ hai, thuật toán phải là off-policy, tức học được từ dữ liệu do một policy khác tạo ra. Bản ghi với mục tiêu mới đúng là loại dữ liệu ấy: khi chọn hành động, agent đang nhắm mục tiêu cũ. DQN, DDPG và SAC dùng được. PPO thì không dùng thẳng được, vì nó đòi dữ liệu do chính policy đang cập nhật sinh ra.

## R19.3 | Bài lật bit, nơi agent thường mù hoàn toàn

Để thấy HER giúp được bao nhiêu, ta dùng một trò chơi tí hon. Trạng thái là một chuỗi $n$ bit. Mỗi hành động lật một bit. Mục tiêu là một chuỗi cho trước, và chỉ khi trùng khớp hoàn toàn mới được thưởng.

Với $n=5$ có 32 trạng thái, agent thường thỉnh thoảng vẫn trúng nhờ may, và từ đó học dần. Trong lab, Q-learning thường đạt 53% ở cuối, thêm HER thì đạt 77% với cùng số ván. Giờ tăng $n$ lên 40. Số mục tiêu vượt một nghìn tỉ, nên agent thường gần như không bao giờ gặp phần thưởng đầu tiên. Không có phần thưởng thì không có gì để học. Với HER, ván nào cũng có ít nhất một mục tiêu đã đạt được, chính là nơi nó dừng lại.

Lab dùng bảng $Q$, nên mỗi cặp trạng thái và mục tiêu phải học riêng. Khi thay bảng bằng mạng nơ-ron, học cách tới một mục tiêu còn giúp ích cho những mục tiêu gần đó.

## R19.4 | Thay mục tiêu như vậy có gian lận không?

Kết quả thì đẹp, nhưng cách làm nghe hơi giống bắn tên xong mới vẽ bia. Ta cần biết vì sao nó hợp lệ, và khi nào thì không.

Hãy nhìn vào một bước $(s,a,s')$. Lật bit số 3 cho ra cùng một chuỗi mới, dù trong đầu bạn đang nhắm chuỗi nào. Nói chung, môi trường phản ứng với hành động chứ không phản ứng với ý định. Vì thế $(s,a,s')$ là một sự thật đúng với mọi $g$, chỉ có phần thưởng cần tính lại.

Q-learning chỉ cần những sự thật như vậy để học. R8 đã giải thích: nó cập nhật ô $Q(s,a)$ khi $s$ và $a$ đã biết, còn $s'$ do môi trường sinh ra, nên không cần hỏi ai đã chọn $a$ và chọn vì lý do gì. "Nhắm một mục tiêu khác" chỉ là một lý do trong số đó.

Lập luận này hỏng khi mục tiêu làm môi trường thay đổi. Đối thủ nhìn ra bạn đang nhắm góc nào thì sẽ chạy tới chắn góc ấy. Một đề bài khác có thể khiến agent được cấp bộ công cụ khác. Lúc đó, thay mục tiêu xong thì $s'$ cũ không còn đáng tin nữa.

## R19.5 | Cánh cửa mười phần trăm

Còn một trường hợp hỏng kín đáo hơn. Có một cánh cửa mà khi đẩy, nó chỉ mở với xác suất 10%. Agent thử đẩy. Lần nào cửa mở, nó sang được phòng bên, và HER ghi: "mục tiêu là phòng bên, thành công". Lần nào cửa kẹt, nó đứng yên tại chỗ, và HER ghi một mục tiêu khác.

Giờ gom riêng những mẫu được gắn mục tiêu "phòng bên". Trong đó, lần nào đẩy cửa cũng thành công. Ước lượng là $1{,}00$, sự thật là $0{,}10$. Lỗi nằm ở chỗ ta chọn mục tiêu *sau khi* đã thấy kết quả, nên những lần thất bại bị loại ra khỏi nhóm.

Cách giảm bớt là giữ một tỉ lệ mẫu mang mục tiêu gốc, vì mục tiêu gốc được chọn trước khi biết kết quả. Môi trường càng nhiều may rủi thì càng phải cẩn thận. Nếu môi trường tất định, tức cùng hành động luôn cho cùng kết quả, độ lệch này biến mất.

:::slow Đếm mười lần đẩy cửa
Agent nhắm phòng bên và đẩy cửa mười lần: một lần mở, chín lần kẹt. Bản ghi gốc có mười mẫu mang mục tiêu "phòng bên", trong đó một mẫu thành công, đúng 10%.

HER chỉ gắn thêm nhãn "phòng bên" cho lần cửa mở. Nếu học riêng từ mẫu gắn lại, ta thấy 1 trên 1. Trộn cả hai thì được 2 trên 11, khoảng 18%. Vẫn cao hơn sự thật, nhưng chín lần kẹt đã có tiếng nói. Bỏ mục tiêu gốc đi là bỏ mất chín lần ấy.
:::

:::far Chọn người thắng sau khi biết kết quả
[O2](lesson:orl-bc) có một phiên bản khác của cánh cửa này: chỉ giữ những lần đạt điểm cao nhất để bắt chước, và mô hình học được rằng nên mua vé số. Hai nơi cùng một lỗi, là dùng kết quả để quyết định mẫu nào được vào nhóm, rồi quên rằng nhóm ấy không còn đại diện cho hành động nữa. Khi bạn lọc lời giải đúng để làm dữ liệu SFT, câu cần hỏi cũng là: lời giải này đúng nhờ cách làm, hay nhờ may?
:::

## R19.6 | Nên gắn lại mục tiêu nào?

Nơi dừng lại cuối cùng là lựa chọn dễ nghĩ ra nhất, nhưng dọc đường agent còn đi qua nhiều chỗ khác. Có ba cách chọn hay dùng:

- Trạng thái cuối ván: đơn giản nhất, mỗi ván thêm được một mục tiêu.
- Trạng thái ở phía sau trong cùng ván: với mỗi bước, chọn vài điểm mà agent tới sau bước đó. Cách này được dùng nhiều, vì nó cho cả mục tiêu gần lẫn mục tiêu xa.
- Trạng thái bất kỳ trong bộ nhớ: rất đa dạng, nhưng phần lớn không đạt được từ bước đang xét nên phần thưởng vẫn là 0.

Dù chọn cách nào, HER cũng tạo ra một chương trình học mà không ai phải soạn. Lúc đầu agent chỉ loanh quanh gần chỗ xuất phát, nên các mục tiêu gắn lại đều dễ. Khi giỏi hơn, nó đi được xa hơn, và mục tiêu cũng xa dần theo.

## R19.7 | Mang HER sang LLM

Giả sử mô hình viết một chương trình không đạt yêu cầu của đề. Chương trình ấy vẫn làm đúng *một việc nào đó*. Ta có thể viết lại đề cho khớp với việc nó đã làm, rồi dùng cặp đề và lời giải này để học. Với ràng buộc đo được thì càng dễ: một đoạn văn 90 từ là lời giải hỏng của đề "viết 120 từ", nhưng là lời giải đúng của đề "viết 90 từ".

Có hai điều cần giữ. Đề mới phải là đề mà người ta thật sự có thể hỏi, nếu không mô hình học làm những việc không ai cần. Và phải chắc rằng mọi bước đi vẫn đúng với đề mới. Lời giải sai của $17\times24$ không thể cứu bằng cách sửa đề theo đáp số, vì các bước tính ở giữa vẫn sai. HER chỉ cứu được những thất bại mà *hành động vốn đúng, chỉ là đúng với mục tiêu khác*.

## R19.8 | Một phép thử trước khi tin kết quả

Bạn có thể tự kiểm tra hai lo ngại ở trên ngay trên bài lật bit. Chạy ba cấu hình: không dùng HER, HER chỉ với mục tiêu gắn lại, và HER trộn thêm mục tiêu gốc. Cấu hình thứ hai có thể học nhanh lúc đầu, rồi thiếu kinh nghiệm về đúng loại mục tiêu ta cần.

Sau đó thêm may rủi: mỗi lần lật có 20% khả năng không xảy ra. Đo hai con số cạnh nhau, một là giá trị $Q$ dự đoán, hai là tỉ lệ thành công thật khi cho agent chạy lại từ đầu. Phần thưởng tối đa là 1 và chiết khấu chỉ làm giá trị nhỏ đi, nên $Q$ đúng không thể lớn hơn tỉ lệ thành công. Nếu $Q$ cao hơn hẳn, bạn đang nhìn thấy cánh cửa 10% ở trên. Phép so này rẻ, và dùng được cho mọi kiểu gắn lại nhãn, kể cả với LLM.

[[28 code]]
.title R19 · Lật bit có và không có HER
.prompt Trước khi chạy, hãy đếm số mục tiêu khi $n=5,\ 20,\ 40$, rồi đoán tỉ lệ thành công của hai phiên bản. Chạy xong, thử bỏ mục tiêu gốc `g` khỏi danh sách `goals` và xem kết quả đổi ra sao.
.explain Với $n=5$, tỉ lệ tới đích ở 300 ván cuối tăng từ $0{,}53$ lên $0{,}77$ nhờ thêm đúng một mục tiêu gắn lại mỗi ván. Dòng cuối cho thấy cánh cửa: tỉ lệ mở thật là $0{,}10$, nhưng tính trên các lần được gắn lại đích thì thành $1{,}00$.
[[/]]

[[29 conceptlab]]
% model=td id=clab-rl-goals-hindsight
.lens Khi agent chạm mục tiêu gắn lại, ván coi như kết thúc tại đó. Chọn "ván kết thúc thật" và xem đích TD chỉ còn lại phần thưởng, không cộng thêm giá trị phía sau.
[[/]]

[[30 summary]]
.items
- HER dùng lại nguyên bước $(s,a,s')$, chỉ thay mục tiêu bằng nơi đã tới rồi tính lại phần thưởng.
- Nó cần một thuật toán off-policy và một phần thưởng tính được cho mọi mục tiêu.
- Khi kết quả có may rủi, chọn mục tiêu sau khi đã thấy kết quả khiến ước lượng lạc quan quá mức. Trộn thêm mục tiêu gốc giúp giảm bớt.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Với một bước $(s,a,s')$ đã lưu trong bộ nhớ, HER thay đổi phần nào?
A) Hành động
*B) Mục tiêu và phần thưởng
C) Tất cả mọi phần
D) Trạng thái kế tiếp
E: Môi trường phản ứng với hành động, không phản ứng với ý định. Vì vậy $(s,a,s')$ giữ nguyên, chỉ mục tiêu và phần thưởng tương ứng được viết lại.

Q: Vì sao PPO không dùng thẳng được HER?
A) Vì PPO không dùng mạng nơ-ron
*B) Vì hành động không do policy với mục tiêu mới chọn ra
C) Vì PPO cần mục tiêu ngẫu nhiên
D) Vì PPO không dùng phần thưởng
E: PPO học từ dữ liệu của chính policy đang được cập nhật. Dữ liệu gắn lại mục tiêu là dữ liệu off-policy.

Q: Bài lật bit với $n=40$ có bao nhiêu mục tiêu khác nhau?
*A) Hơn một nghìn tỉ
B) Khoảng một triệu
C) 40
D) 1.600
E: Mỗi bit có hai lựa chọn, nên có $2^{40}\approx1{,}1\times10^{12}$ chuỗi.

Q: Cửa chỉ mở 10% số lần. Nếu chỉ nhìn các mẫu được gắn lại mục tiêu "phòng bên", ta ước lượng xác suất thành công là bao nhiêu?
*A) $1{,}00$
B) $0{,}90$
C) $0{,}10$
D) $0{,}50$
E: Mục tiêu "phòng bên" chỉ được gắn khi cửa đã mở, nên nhóm mẫu này không chứa lần thất bại nào.

Q: Phần thưởng phải thỏa điều kiện nào thì mới dùng được HER?
A) Do con người chấm
B) Luôn dương
*C) Tính lại được cho mọi mục tiêu mà không cần chạy lại
D) Chỉ xuất hiện ở bước đầu tiên
E: Khi thay mục tiêu trong bộ nhớ, ta phải biết ngay phần thưởng mới. Không tính được thì không có gì để ghi.

Q: Mô hình giải sai một bài toán. Ta sửa đề cho khớp với đáp số sai rồi cho nó học cặp này. Có ổn không?
A) Có, đó chính là HER
B) Có, nếu bỏ phần thưởng đi
C) Có, nếu đáp số là số nguyên
*D) Không, vì các bước suy luận ở giữa vẫn sai
E: HER chỉ cứu những chuỗi hành động vốn đúng với một mục tiêu khác. Lời giải sai thì không đúng với đề nào.
[[/]]
