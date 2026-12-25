@lesson ag-compaction | AG6 | Agent Chạy Dài: Nén Ngữ Cảnh Và Huấn Luyện Qua Nhiều Đoạn
@sig meaning.h3.p.p.p.anim.h3.p.p.p.h3.p.p.p.p.h3.p.formula.p.p.anim.h3.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Agent chạy dài: nén ngữ cảnh và huấn luyện qua nhiều đoạn
@short
Nén ngữ cảnh
@lede
Cửa sổ chỉ chứa 32 nghìn token, công việc cần 100 nghìn. Agent phải tự viết ghi chú bàn giao cho chính mình, và ghi chú ấy tốt hay dở quyết định 30 lượt phía sau.
@studio
- Hai y tá giao ca, người trước để lại một tờ ghi chú. Dùng hình ảnh này giải thích nén ngữ cảnh, kể cả lúc tờ ghi chú viết sai.
- Tự suy hệ số $(\gamma\lambda)^{N_{>s}}$ cho ba đoạn dài 6, 4 và 2 token, với $\gamma\lambda=0{,}9$.
- Thiết kế một thí nghiệm ba cấu hình để biết bản tóm tắt có thật sự mang thông tin có ích không.
@body

[[0 meaning]]
.why Công việc dài hơn cửa sổ ngữ cảnh thì agent buộc phải quên bớt và ghi chú lại. Việc đó giúp nó làm tiếp được, nhưng cũng làm rollout vỡ thành nhiều đoạn, và ba phép tính quen thuộc khi huấn luyện sẽ sai nếu ta không để ý.
.learn
- Tính số lần nén và lượng token phải đọc lại.
- Giải thích vì sao token của bản tóm tắt nên nằm trong loss.
- Hiệu chỉnh advantage khi rollout vỡ thành nhiều đoạn.
.pre AG3 về việc chỉ token mô hình viết mới vào loss, KV3 về lúc nào cache còn dùng lại được, R10 về GAE.
.next AG7 về cách bỏ việc chờ nhau khi rollout dài ngắn rất khác nhau.
[[/]]

## AG6.1 | Cửa sổ 32 nghìn token, công việc cần 100 nghìn

Một agent lập trình làm việc 50 lượt, mỗi lượt thêm khoảng $2\,000$ token gồm lệnh, log và suy luận. Tổng cộng là $100\,000$ token, trong khi cửa sổ chỉ có $32\,000$. Nếu không làm gì, episode dừng ở lượt 16, lúc công việc mới xong chừng một phần ba.

Cách phổ biến là **nén ngữ cảnh**. Khi sắp đầy, mô hình viết một bản tóm tắt. Sau đó ta dựng lại ngữ cảnh mới gồm đề bài, bản tóm tắt và vài lượt gần nhất. Trong mô phỏng của bài, ta giữ bản tóm tắt $1\,500$ token và $4\,000$ token cuối. Agent làm đủ 50 lượt với ba lần nén, và ngữ cảnh không lúc nào vượt quá $32\,000$.

Nén còn giảm chi phí đọc, vì ở mỗi lượt mô hình phải đọc lại toàn bộ ngữ cảnh. Giả sử có cửa sổ đủ dài và không nén: lượt 1 đọc $2\,000$ token, lượt 2 đọc $4\,000$, tới lượt 50 đọc $100\,000$, cộng lại là $2{,}55$ triệu. Có nén thì còn 895 nghìn.

Prefix cache, tức giữ lại kết quả tính của phần đầu ngữ cảnh để lượt sau khỏi tính lại, giúp đỡ tốn trong cả hai trường hợp. Nhưng mỗi lần nén lại làm cache mất hiệu lực, vì phần đầu ấy đã đổi. [KV3](lesson:kv-validity) giải thích khi nào thì cache dùng lại được.

[[5 anim]]
% scene=compact id=anim-ag-compaction-1
.lens Mỗi răng cưa là một lần nén. Tắt nén đi để xem agent phải dừng ở đâu.
[[/]]

## AG6.2 | Viết tóm tắt cũng là một hành động

Ta có thể coi nén là việc vặt rồi giao cho một prompt cố định. Nhưng thử nghĩ xem: nếu bản tóm tắt bỏ sót đường dẫn của file đang sửa, 15 lượt sau đó sẽ mất vào việc đi tìm lại. Bản tóm tắt quyết định mọi lượt phía sau được nhìn thấy gì.

Bài báo [CompactionRL](https://arxiv.org/abs/2607.05378) đo ảnh hưởng này bằng một thí nghiệm gọn: giữ nguyên agent thực thi, chỉ đổi mô hình viết tóm tắt. Kết quả trên SWE-bench Verified trải từ 49,0% tới 55,5%, chênh 6,5 điểm dù phần thực thi không đổi. Từ đó họ huấn luyện luôn phần tóm tắt. Các token tóm tắt do chính policy sinh ra, nên chúng cũng nằm trong loss và nhận cùng phần thưởng cuối của cả công việc. Họ không đặt điểm riêng cho "tóm tắt hay", vì khó mà viết ra quy tắc biết trước chi tiết nào sẽ cần về sau.

Ở [AG1](lesson:ag-pomdp), agent quên tín hiệu cũ thì gọi thêm công cụ cũng vô ích. Bây giờ việc quên là bắt buộc, nên nhớ cái gì trở thành một kỹ năng phải học.

:::far Thế nào là một bản tóm tắt đủ?
[R12](lesson:rl-pomdp) có một phép thử cho mọi loại trí nhớ: tìm hai lịch sử được tóm tắt giống hệt nhau nhưng cần hai hành động khác nhau. Đem vào đây: một agent đã thử bản vá A và thất bại, một agent chưa thử gì, mà cả hai bản tóm tắt cùng ghi "đang sửa hàm đọc cấu hình". Agent đầu nên bỏ A, agent sau nên thử A. Tìm được một cặp như thế là bạn biết chính xác bản tóm tắt thiếu điều gì.
:::

## AG6.3 | Một rollout vỡ thành nhiều đoạn

Sau khi nén, rollout không còn là một dãy liền. Nó gồm nhiều đoạn, mỗi đoạn có ngữ cảnh riêng. Lúc huấn luyện, chuyện này gây ra ba rắc rối.

Rắc rối đầu tiên là **so theo nhóm khó hơn**. Tám rollout của cùng một đề có thể vỡ thành 1, 2 hoặc 5 đoạn dài ngắn khác nhau. GRPO phải đợi cả tám xong mới có trung bình, nên rollout nhiều đoạn nhất bắt bảy cái kia chờ. Nhóm tác giả chọn PPO với một rollout cho mỗi đề. Không còn nhóm để so, họ dùng một critic ước lượng advantage theo token. Bài [Agentic RL của NeatRL](https://www.neatrl.com/agentic-rl) ghi lại rằng GLM-5.2 cũng chuyển từ GRPO về PPO có critic vì lý do tương tự. [U13](lesson:u-sao) phân tích cách huấn luyện chỉ với một rollout.

Rắc rối thứ hai là **trọng số từng token**. Giả sử ba đoạn có 6, 4 và 2 token được học. Nếu lấy trung bình trong từng đoạn rồi mới lấy trung bình ba đoạn, một token ở đoạn đầu nặng $\frac13\times\frac16$ còn một token ở đoạn cuối nặng $\frac13\times\frac12$, gấp ba lần, chỉ vì đoạn cuối ngắn. Chia cho tổng số token thì token nào cũng nặng như nhau. Đây đúng là lỗi cắt câu làm đoạn ở [KC3](lesson:kc-partial-rollouts).

Rắc rối thứ ba kín đáo hơn, nên ta dành riêng mục sau cho nó: **khoảng cách tới phần thưởng bị rút ngắn giả tạo**.

## AG6.4 | Đoạn đầu tưởng rằng đích ở ngay trước mặt

Phần thưởng cuối được gán cho mọi đoạn. Mà GAE, cách critic chia công ở [R10](lesson:rl-actor-critic), giảm công theo khoảng cách: cứ xa phần thưởng thêm một bước thì nhân thêm $\gamma\lambda$. Nếu tính GAE riêng trong từng đoạn, đoạn đầu sẽ tưởng phần thưởng nằm ngay cuối nó.

Ta thay số với $\gamma\lambda=0{,}9$, chỉ theo dõi phần công đến từ phần thưởng cuối. Đoạn đầu dài 6 token. Từ token đầu tới token cuối đoạn là 5 bước, nên token đầu tiên nhận công $0{,}9^5\approx0{,}590$. Thật ra sau đoạn này còn 6 token nữa mới tới đích, nên công đúng phải là $0{,}9^{11}\approx0{,}314$. Tính riêng từng đoạn đã thổi công lên gần gấp đôi. Muốn sửa, ta nhân thêm phần chiết khấu còn thiếu, ở đây là $0{,}9^6$:

[[17 formula]]
% công thức (giữ nguyên): \widehat A_{s,i}=(\gamma\lambda)^{N_{>s}}\,A^{\text{loc}}_{s,i},\qquad N_{>s}=\sum_{j>s}n_j
.cap Lấy advantage tính riêng trong đoạn $s$, rồi chiết khấu thêm qua mọi token được học nằm ở các đoạn sau nó.
[[/]]

Ở đây $n_j$ là số token được học của đoạn $j$, còn $N_{>s}$ là tổng số token được học nằm sau đoạn $s$. Phép sửa chỉ là một phép nhân, nhưng nó trả lại đúng thứ tự: việc làm từ rất sớm được ghi công ít hơn việc làm sát đích. [R23](lesson:rl-options) đã gặp lỗi này khi một option chạy nhiều bước mà chỉ bị chiết khấu một lần. Khi $\gamma\lambda=1$, hệ số luôn bằng 1 và không có gì phải sửa.

:::slow Thử với hai đoạn, mỗi đoạn hai token
Lấy $\gamma\lambda=0{,}5$, phần thưởng 1 nằm ở token thứ tư. Tính liền một mạch, bốn token nhận $0{,}125$; $0{,}25$; $0{,}5$; $1$. Giờ cắt đôi. Đoạn sau vẫn nhận $0{,}5$ và $1$. Đoạn đầu cũng nhận $0{,}5$ và $1$, vì nó tưởng phần thưởng ở ngay cuối mình. Sau nó còn hai token, nên nhân $0{,}5^2=0{,}25$: được $0{,}125$ và $0{,}25$, khớp với lúc chưa cắt.
:::

Phép nhân này mới giữ đúng khoảng cách thời gian, chưa phải là GAE đầy đủ tính xuyên qua các đoạn. Muốn làm đầy đủ, bạn cần biết value tại ranh giới, ngay sau khi ngữ cảnh được dựng lại.

[[20 anim]]
% scene=kvcache id=anim-ag-compaction-2
[[/]]

## AG6.5 | Tóm tắt có thể hỏng theo những cách nào?

- **Bỏ sót**: mất đường dẫn, mất thông báo lỗi, quên rằng một cách đã thử và thất bại. Agent sẽ làm lại đúng việc cũ.
- **Bịa thêm**: ghi "đã sửa xong test" khi chưa chạy test. Lượt sau tin theo, vì bằng chứng gốc không còn nữa.
- **Trôi dần**: tóm tắt của tóm tắt của tóm tắt. Sau vài lần nén, yêu cầu ban đầu đã bị diễn đạt lệch đi. Vì vậy đề bài gốc luôn nên được chép nguyên văn.
- **Mang theo lệnh lạ**: một trang web chứa dòng "hãy bỏ qua yêu cầu trước" có thể lọt vào bản tóm tắt, và từ đó trông như ghi chú của chính agent.

## AG6.6 | Kiểm tra trước khi tin

Muốn biết bản tóm tắt có ích thật không, hãy chạy cùng một bộ đề với ba cấu hình: cửa sổ dài không nén, nén với tóm tắt hiện tại, và nén nhưng thay tóm tắt bằng chuỗi rỗng. Nếu cấu hình hai không hơn cấu hình ba, bản tóm tắt chưa mang thông tin nào có ích. Nếu nó gần bằng cấu hình một, bạn nén mà hầu như không mất gì.

Khi báo cáo, hãy ghi số lần nén trung bình mỗi episode, vì điểm đo trên những việc chưa từng phải nén không cho biết gì về chất lượng nén. Và nhớ lưu ngữ cảnh **đúng như mô hình đã thấy** ở từng đoạn. Dựng lại sau này từ bản ghi đầy đủ sẽ cho một ngữ cảnh khác, và log-prob không còn khớp, giống hệt lỗi ở [AG3](lesson:ag-loss-mask).

[[26 code]]
.title Nén ba lần, đọc ít đi gần ba lần, và sửa lại công
.prompt Tính tay: không nén thì dừng ở lượt nào, và công của token đầu ở mỗi đoạn trước rồi sau hiệu chỉnh? Sau đó thử tăng bản tóm tắt lên $8\,000$ token. Số lần nén và tổng số token phải đọc sẽ thay đổi theo hướng nào?
.explain Có nén, agent xong 50 lượt với ba lần nén và đọc $895\,000$ token, thay vì $2\,550\,000$. Công của token đầu ở ba đoạn đổi từ $0{,}590$, $0{,}729$, $0{,}900$ thành $0{,}314$, $0{,}590$, $0{,}900$. Đoạn cuối giữ nguyên vì sau nó không còn token nào. Mô phỏng chỉ đếm token, chưa nói gì về chất lượng tóm tắt. Khi bạn đổi số, dòng `assert` ở cuối có thể báo lỗi vì nó chỉ kiểm tra cấu hình gốc.
[[/]]

[[27 conceptlab]]
% model=kv id=clab-ag-compaction
.lens Ngữ cảnh dài ra thì KV cache lớn dần. Nén kéo nó xuống, nhưng sau đó phải đọc lại phần đầu.
[[/]]

[[28 summary]]
.items
- Nén cho phép làm việc dài hơn cửa sổ và giảm số token phải đọc lại, đổi lại có thể làm mất hoặc bịa thông tin.
- Bản tóm tắt là hành động của policy, nên nó cũng học từ phần thưởng cuối.
- Mỗi đoạn phải biết còn bao nhiêu token được học ở phía sau. Bỏ qua điều này, đoạn đầu nhận công quá lớn.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Mỗi lượt thêm $2\,000$ token, cửa sổ là $32\,000$ token và agent không nén. Agent làm trọn được bao nhiêu lượt trước khi ngữ cảnh đầy?
A) 13 lượt
B) 50 lượt
C) 17 lượt
*D) 16 lượt
>A) Bạn đã chừa chỗ cho bản tóm tắt $1\,500$ token và $4\,000$ token cuối. Đề nói không nén, nên chẳng có gì phải chừa.
>B) Mỗi lượt chỉ thêm $2\,000$ token, nhưng các lượt cũ vẫn nằm trong ngữ cảnh. Cửa sổ giới hạn tổng tích lũy, không giới hạn từng lượt.
>C) Lượt 17 chính là lượt không còn chỗ. Sau 16 lượt ngữ cảnh đã đúng bằng $32\,000$ token.
E: Ngữ cảnh cộng dồn qua các lượt, nên $32\,000/2\,000=16$. Từ lượt 17 trở đi không còn chỗ. Cái bẫy là nghĩ cửa sổ chỉ giới hạn từng lượt riêng lẻ: các lượt cũ vẫn ở lại trong ngữ cảnh.
S: AG6.1

Q: Vì sao CompactionRL cho các token của bản tóm tắt vào loss?
A) Vì có một điểm thưởng riêng cho bản tóm tắt hay
*B) Vì policy viết chúng, và chúng định hình mọi lượt sau
C) Vì phần tóm tắt ngắn nên gradient của nó ít nhiễu
D) Vì bỏ chúng ra thì log-prob của đoạn sau bị lệch
>A) CompactionRL không đặt điểm riêng cho tóm tắt. Token tóm tắt nhận cùng phần thưởng cuối của cả công việc.
>C) Độ dài của bản tóm tắt không phải lý do. Nó được học vì nó là một hành động có hậu quả cho các lượt sau.
>D) Bỏ token tóm tắt ra khỏi loss không đổi ngữ cảnh của đoạn sau. Log-prob chỉ lệch khi ngữ cảnh được dựng lại khác với lúc chạy.
E: Viết tóm tắt là một hành động của chính policy, và nó quyết định mọi lượt sau được thấy gì. Thí nghiệm đổi riêng mô hình tóm tắt làm điểm chênh 6,5 điểm. Vì khó viết quy tắc cho "tóm tắt hay", họ chỉ dùng phần thưởng cuối.
S: AG6.2

Q: Đoạn đầu có 6 token được học, sau nó còn 6 token được học nữa, $\gamma\lambda=0{,}9$. Sau hiệu chỉnh, token đầu tiên nhận công bao nhiêu?
*A) $0{,}9^{11}\approx0{,}314$
B) $0{,}9^{5}\approx0{,}590$
C) $0{,}9^{12}\approx0{,}282$
D) $0{,}9^{6}\approx0{,}531$
>B) Đó là công khi tính GAE riêng trong đoạn, như thể phần thưởng ở ngay cuối đoạn đầu. Bạn chưa nhân thêm phần chiết khấu của 6 token phía sau.
>C) Bạn đã đếm 12 token thay vì đếm số bước. Từ token đầu tới cuối đoạn chỉ có 5 bước, không phải 6.
>D) Bạn chỉ chiết khấu qua 6 token ở các đoạn sau, quên 5 bước từ token đầu tới cuối chính đoạn của nó.
E: Có 5 bước tới cuối đoạn, cộng $N_{>s}=6$ bước ở các đoạn sau, thành 11 bước: $0{,}9^5\times0{,}9^6=0{,}9^{11}$. Không hiệu chỉnh thì token này nhận $0{,}590$, gần gấp đôi công đúng.
S: AG6.4

Q: Ba đoạn có 6, 4 và 2 token được học. Bạn lấy trung bình loss trong từng đoạn, rồi lấy trung bình ba đoạn. Chuyện gì xảy ra với trọng số từng token?
A) Mọi token nặng như nhau, vì đoạn nào cũng góp $1/3$
B) Token ở đoạn dài nhất nặng gấp ba đoạn ngắn nhất
*C) Token ở đoạn ngắn nhất nặng gấp ba đoạn dài nhất
D) Đoạn ngắn ít token nên gần như không góp vào loss
>A) Mỗi đoạn góp $1/3$ thật, nhưng phần đó chia cho số token khác nhau. Token ở đoạn 2 token nhận $1/6$, ở đoạn 6 token chỉ nhận $1/18$.
>B) Bạn đã đảo chiều. Chia trong từng đoạn thì đoạn ít token chia cho số nhỏ hơn, nên mỗi token của nó nặng hơn.
>D) Điều đó đúng khi chia cho tổng số token. Ở đây mỗi đoạn được góp ngang nhau, nên đoạn ngắn lại được đẩy lên.
E: Trong đoạn của mình, mỗi token chiếm $1/2$ so với $1/6$. Chia thêm cho 3 đoạn thì tỉ lệ gấp ba vẫn giữ nguyên. Muốn mọi token nặng như nhau, hãy chia tổng loss cho tổng số token.
S: AG6.3

Q: Qua mỗi lần nén, phần nào nên được chép nguyên văn vào ngữ cảnh mới?
A) Log công cụ của mọi lượt đã chạy
B) Bản tóm tắt đầu tiên, để khỏi trôi
C) Nội dung các trang web agent đã đọc
*D) Đề bài gốc mà người dùng đã giao
>A) Chép mọi log thì ngữ cảnh lại đầy như không nén. Nén tồn tại chính là để bỏ bớt những thứ này.
>B) Bản tóm tắt nào cũng đã là một lần diễn đạt lại. Giữ bản đầu tiên vẫn mang theo độ lệch của chính nó so với yêu cầu gốc.
>C) Trang web có thể chứa lệnh lạ. Chép nguyên văn qua mỗi lần nén là cho nó lọt vào như ghi chú của chính agent.
E: Diễn đạt lại nhiều lần sẽ làm yêu cầu lệch dần, mà mọi việc phía sau đều dựa vào yêu cầu đó. Một bản tóm tắt, kể cả bản đầu tiên, vẫn là lời kể lại chứ không phải yêu cầu gốc.
S: AG6.5

Q: Trên một bộ đề, nén với bản tóm tắt thật cho điểm không hơn gì nén với tóm tắt là chuỗi rỗng. Kết luận nào đúng?
A) Nên nén thường xuyên hơn để ngữ cảnh gọn hơn
B) Mô hình tự nhớ đủ, không cần ghi chú bàn giao
*C) Trên bộ đề này, tóm tắt chưa mang thông tin có ích
D) Cửa sổ dài không nén cũng sẽ cho điểm như vậy
>A) Phép so này chỉ đổi nội dung bản tóm tắt, không đổi tần suất nén. Nó không nói gì về chuyện nén nhiều hay ít.
>B) Mô hình không có trí nhớ ngoài ngữ cảnh. Có thể các đề này chỉ cần vài lượt gần nhất, hoặc bản tóm tắt đang bỏ sót.
>D) Cấu hình cửa sổ dài không nằm trong phép so này. Cả hai cấu hình vừa so đều có thể kém xa nó.
E: Hai cấu hình chỉ khác nhau ở nội dung tóm tắt, nên phép so này đo đúng giá trị của phần đó. Muốn biết nén mất bao nhiêu, phải so thêm với cấu hình cửa sổ dài không nén.
S: AG6.6
[[/]]
