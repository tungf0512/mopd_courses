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
.pre AG3 về mặt nạ, KV3 về prefix cache, R10 về GAE.
.next AG7 về rollout bất đồng bộ.
[[/]]

## AG6.1 | Cửa sổ 32 nghìn token, công việc cần 100 nghìn

Một agent lập trình làm việc 50 lượt, mỗi lượt thêm khoảng $2\,000$ token gồm lệnh, log và suy luận. Tổng cộng là $100\,000$ token, trong khi cửa sổ chỉ có $32\,000$. Nếu không làm gì, episode dừng ở lượt 16, lúc công việc mới xong chừng một phần ba.

Cách phổ biến là **nén ngữ cảnh**. Khi sắp đầy, mô hình viết một bản tóm tắt. Sau đó ta dựng lại ngữ cảnh mới gồm đề bài, bản tóm tắt và vài lượt gần nhất. Trong mô phỏng của bài, ta giữ bản tóm tắt $1\,500$ token và $4\,000$ token cuối. Agent làm đủ 50 lượt với ba lần nén, và ngữ cảnh không lúc nào vượt quá $32\,000$.

Nén còn giảm chi phí đọc, vì ở mỗi lượt mô hình phải đọc lại toàn bộ ngữ cảnh. Giả sử có cửa sổ đủ dài và không nén, tổng số token đọc qua 50 lượt là $2{,}55$ triệu. Có nén thì còn 895 nghìn. Prefix cache giúp đỡ phải tính lại trong cả hai trường hợp, nhưng mỗi lần nén lại làm cache mất hiệu lực, vì phần đầu của ngữ cảnh đã đổi. [KV3](lesson:kv-validity) giải thích khi nào thì cache dùng lại được.

[[5 anim]]
% scene=compact id=anim-ag-compaction-1
.lens Mỗi răng cưa là một lần nén. Tắt nén đi để xem agent phải dừng ở đâu.
[[/]]

## AG6.2 | Viết tóm tắt cũng là một hành động

Ta có thể coi nén là việc vặt rồi giao cho một prompt cố định. Nhưng thử nghĩ xem: nếu bản tóm tắt bỏ sót đường dẫn của file đang sửa, 15 lượt sau đó sẽ mất vào việc đi tìm lại. Bản tóm tắt quyết định mọi lượt phía sau được nhìn thấy gì.

Bài báo [CompactionRL](https://arxiv.org/abs/2607.05378) đo ảnh hưởng này bằng một thí nghiệm gọn: giữ nguyên agent thực thi, chỉ đổi mô hình viết tóm tắt. Kết quả trên SWE-bench Verified trải từ 49,0% tới 55,5%, chênh 6,5 điểm dù phần thực thi không đổi. Từ đó họ huấn luyện luôn phần tóm tắt. Các token tóm tắt do chính policy sinh ra, nên chúng cũng nằm trong loss và nhận cùng phần thưởng cuối của cả công việc. Họ không đặt điểm riêng cho "tóm tắt hay", vì khó mà viết ra quy tắc biết trước chi tiết nào sẽ cần về sau.

Bạn có thấy quen không? Ở [AG1](lesson:ag-pomdp), agent quên tín hiệu cũ thì gọi thêm công cụ cũng vô ích. Khi không giữ được toàn bộ lịch sử, nhớ cái gì trở thành một kỹ năng phải học.

## AG6.3 | Một rollout vỡ thành nhiều đoạn

Sau khi nén, rollout không còn là một dãy liền. Nó gồm nhiều đoạn, mỗi đoạn có ngữ cảnh riêng. Lúc huấn luyện, chuyện này gây ra ba rắc rối.

Rắc rối đầu tiên là **so theo nhóm khó hơn**. Tám rollout của cùng một đề có thể vỡ thành 1, 2 hoặc 5 đoạn dài ngắn khác nhau. GRPO phải đợi cả tám xong mới có trung bình, nên rollout nhiều đoạn nhất bắt bảy cái kia chờ. Nhóm tác giả chọn PPO với một rollout cho mỗi đề, kèm một critic ước lượng advantage theo token. Bài [Agentic RL của NeatRL](https://www.neatrl.com/agentic-rl) ghi lại rằng GLM-5.2 cũng chuyển từ GRPO về PPO có critic vì lý do tương tự. [U13](lesson:u-sao) phân tích cách huấn luyện chỉ với một rollout.

Rắc rối thứ hai là **trọng số từng token**. Giả sử ba đoạn có 6, 4 và 2 token được học. Nếu lấy trung bình trong từng đoạn rồi mới lấy trung bình các đoạn, một token ở đoạn cuối sẽ nặng gấp ba một token ở đoạn đầu, chỉ vì đoạn cuối ngắn. Chia cho tổng số token thì token nào cũng nặng như nhau.

Rắc rối thứ ba kín đáo hơn, nên ta dành riêng mục sau cho nó: **khoảng cách tới phần thưởng bị rút ngắn giả tạo**.

## AG6.4 | Đoạn đầu tưởng rằng đích ở ngay trước mặt

Phần thưởng cuối được gán cho mọi đoạn. Nếu tính GAE riêng trong từng đoạn, đoạn đầu sẽ tưởng phần thưởng nằm ngay cuối nó. Ta thay số với $\gamma\lambda=0{,}9$ và đoạn đầu dài 6 token. Từ token đầu tới token cuối đoạn là 5 bước, nên token đầu tiên nhận công $0{,}9^5\approx0{,}590$. Thật ra sau đoạn này còn 6 token nữa mới tới đích, nên công đúng phải là $0{,}9^{11}\approx0{,}314$. Tính riêng từng đoạn đã thổi công lên gần gấp đôi. Muốn sửa, ta nhân thêm phần chiết khấu còn thiếu:

[[17 formula]]
% công thức (giữ nguyên): \widehat A_{s,i}=(\gamma\lambda)^{N_{>s}}\,A^{\text{loc}}_{s,i},\qquad N_{>s}=\sum_{j>s}n_j
.cap Lấy advantage tính riêng trong đoạn $s$, rồi chiết khấu thêm qua mọi token được học nằm ở các đoạn sau nó.
[[/]]

Ở đây $n_j$ là số token được học của đoạn $j$, còn $N_{>s}$ là tổng số token được học nằm sau đoạn $s$. Phép sửa chỉ là một phép nhân, nhưng nó trả lại đúng thứ tự: việc làm từ rất sớm được ghi công ít hơn việc làm sát đích. Khi $\gamma\lambda=1$, hệ số luôn bằng 1 và không có gì phải sửa.

Lưu ý rằng phép nhân này mới giữ đúng khoảng cách thời gian. Nó chưa phải là GAE đầy đủ tính xuyên qua các đoạn. Muốn làm đầy đủ, bạn cần biết value tại ranh giới, ngay sau khi ngữ cảnh được dựng lại.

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
Q: Mỗi lượt thêm $2\,000$ token, cửa sổ $32\,000$, không nén. Episode dừng quanh lượt nào?
A) Lượt 32
B) Lượt 50
C) Lượt 8
*D) Lượt 16
E: $32\,000/2\,000=16$. Từ lượt 17 trở đi không còn chỗ.

Q: Vì sao nên học cả token của bản tóm tắt?
A) Vì có điểm riêng cho bản tóm tắt
*B) Vì chính policy viết chúng, và chúng ảnh hưởng tới mọi lượt sau
C) Vì chúng luôn ngắn
D) Vì chúng do công cụ viết
E: Viết tóm tắt là một hành động như mọi hành động khác. CompactionRL cũng không đặt điểm riêng cho nó, chỉ dùng phần thưởng cuối.

Q: Đoạn đầu có 6 token, sau nó còn 6 token được học, $\gamma\lambda=0{,}9$. Công của token đầu tiên là bao nhiêu?
*A) $0{,}9^{11}\approx0{,}314$
B) $0{,}9^5\approx0{,}590$
C) 1
D) $0{,}9^6\approx0{,}531$
E: Có 5 bước tới cuối đoạn, cộng 6 bước ở các đoạn sau, thành 11 bước.

Q: Ba đoạn có 6, 4 và 2 token. Lấy trung bình trong từng đoạn rồi trung bình các đoạn thì chuyện gì xảy ra?
A) Mọi token nặng như nhau
B) Đoạn ngắn bị bỏ mất
*C) Token ở đoạn ngắn nhất nặng gấp ba token ở đoạn dài nhất
D) Token ở đoạn dài nặng hơn
E: Trong đoạn của mình, mỗi token chiếm $1/2$ so với $1/6$. Chia thêm cho 3 đoạn thì tỉ lệ gấp ba vẫn giữ nguyên.

Q: Phần nào nên được chép nguyên văn qua mỗi lần nén?
A) Mọi log của công cụ
B) Bản tóm tắt cũ nhất
C) Danh sách token bị che
*D) Đề bài gốc
E: Diễn đạt lại nhiều lần sẽ làm yêu cầu lệch dần, mà mọi việc phía sau đều dựa vào yêu cầu đó.

Q: Nén với tóm tắt thật không hơn gì nén với chuỗi rỗng. Kết luận nào đúng?
A) Nên nén thường xuyên hơn
B) Mô hình đã nhớ hết mọi thứ
*C) Trên bộ đề này, bản tóm tắt chưa mang thông tin có ích
D) Cửa sổ quá lớn
E: Hai cấu hình chỉ khác nhau ở nội dung tóm tắt, nên phép so này đo đúng giá trị của phần đó.

[[/]]
