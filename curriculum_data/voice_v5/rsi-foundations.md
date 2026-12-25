@lesson rsi-foundations | SI1 | Recursive Self-Improvement: Từ Good 1965, Gödel Machine Tới Hôm Nay
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.h3.p.p.p.h3.p.p.p.h3.ul.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Tự cải tiến đệ quy: từ ý tưởng của Good năm 1965 tới hôm nay
@short
Tự cải tiến đệ quy là gì?
@lede
Một hệ thống AI tự sửa mình và điểm tăng thêm 10. Đáng nể, nhưng đã là "đệ quy" chưa? Câu trả lời nằm ở vòng sau: nó có cải tiến giỏi hơn nhờ vòng trước không?
@studio
- Một vận động viên khỏe hơn khác gì một huấn luyện viên giỏi hơn? Dùng sự khác nhau ấy để giải thích tự cải tiến đệ quy cho một người bạn.
- Vòng đầu tăng 10 điểm, mỗi vòng sau tăng bằng 0,8 vòng trước. Tính tổng mức tăng sau vô hạn vòng, và giải thích vì sao nó hữu hạn.
- Chọn một hệ thống tự cải tiến mà bạn biết. Ghi ra phần nào được phép sửa, ai chấm, và kết quả có quay lại giúp vòng sau không.
@body

[[0 meaning]]
.why Cụm từ "AI tự cải tiến" được dùng cho rất nhiều thứ, từ việc sửa lại một câu trả lời cho tới viễn cảnh bùng nổ trí tuệ. Bài này cho bạn vài câu hỏi và vài con số để biết một tuyên bố như vậy đang nói về chuyện nào.
.learn
- Phân biệt việc lặp đi lặp lại một quy trình cải tiến với việc chính quy trình ấy cũng giỏi lên.
- Tính xem một cổng kiểm tra bị rò làm mất bao nhiêu tiến bộ.
- Xếp một hệ thống mới vào một trong bốn bậc, từ bậc 0 tới bậc 3.
.pre AG8 về agent tìm cách lừa bộ chấm, RM4 về chuyện tối ưu quá đà một thước đo có lỗi.
.next SI2 về vòng tự huấn luyện, SI7 về cách kiểm tra một tuyên bố tự cải tiến.
[[/]]

## SI1.1 | Tốt hơn mười điểm, rồi sao nữa?

Một hệ thống AI tự sửa mã của mình, điểm benchmark tăng 10, và báo chí gọi đó là "AI tự cải tiến đệ quy". Trước khi gật đầu, bạn hãy hỏi thêm một câu: vòng sau nó tăng bao nhiêu?

Giả sử vòng sau tăng 5, rồi 2,5, rồi 1,25. Cứ thế mãi thì tổng cộng cũng không vượt quá 20. Nếu vòng nào cũng tăng đều 10, sau mười vòng ta được 100. Còn nếu mỗi vòng tăng gấp 1,2 lần vòng trước, sau mười vòng ta được 260. Đây vẫn là phép cộng của return có chiết khấu ở [R1](lesson:rl-basics), với tỉ số giữa hai vòng đứng vào chỗ của $\gamma$. Khác một điều: $\gamma$ do ta chọn, còn tỉ số này phải đo mới biết, và nó có thể lớn hơn 1.

Ba câu chuyện kết thúc rất xa nhau. Vậy mà sau hai vòng, chúng mới ở 15, 20 và 22 điểm. Ai chỉ nhìn hai vòng đầu thì gần như không phân biệt nổi.

Chữ "đệ quy" nằm ở tỉ số giữa hai vòng liên tiếp ấy. **Tự cải tiến đệ quy** (recursive self-improvement, viết tắt là RSI) là khi kết quả của vòng này làm cho *khả năng cải tiến* ở vòng sau tốt lên, chứ không dừng ở chỗ sản phẩm tốt lên.

[[5 anim]]
% scene=rsiladder id=anim-rsi-foundations-1
.lens Ở hai vòng đầu, ba đường gần như trùng nhau. Hãy đoán đường nào sẽ vọt lên trước khi chạy tiếp.
[[/]]

## SI1.2 | Người làm việc và người cải tiến

Muốn nói rõ "khả năng cải tiến" là khả năng của ai, ta tách hai vai vốn hay bị gộp làm một. Gọi $S$ là hệ thống làm việc, ví dụ một agent viết mã. Gọi $I$ là quy trình cải tiến nó, ví dụ cách đề xuất sửa đổi, thử nghiệm và chọn lọc. Chỉ số $k$ đếm số vòng, còn $\Phi$ là cách mà quy trình cải tiến tự thay đổi:

[[8 formula]]
% công thức (giữ nguyên): S_{k+1}=I_k(S_k),\qquad I_{k+1}=\Phi(I_k,S_{k+1})
.cap Vế trái: người cải tiến tạo ra hệ thống mới. Vế phải: hệ thống mới quay lại làm thay đổi người cải tiến.
[[/]]

Nếu $I$ đứng yên, chỉ có vế trái hoạt động. Đó là **tối ưu lặp**. Gradient descent, AutoML hay một nhóm kỹ sư chạy A/B test đều thuộc loại này, và chúng rất hữu ích. Vòng lặp chỉ khép lại khi $I$ cũng đổi, và đổi theo hướng tốt hơn nhờ $S$.

:::slow Khi một agent đóng cả hai vai thì $S$ và $I$ khác gì nhau?
Một agent sửa mã, và mã của chính nó cũng do nó sửa. Ở vòng đầu, nó đề xuất 10 thay đổi cho mình, 2 cái có ích, nhờ đó điểm sửa mã của nó tăng. Đó là $S$ tốt lên.

Sang vòng sau, nó lại đề xuất 10 thay đổi. Nếu vẫn chỉ 2 cái có ích, $I$ đứng yên, dù điểm tiếp tục tăng. Nếu giờ có 4 cái có ích, người cải tiến đã giỏi hơn. Chữ "đệ quy" nói về bước từ 2 lên 4.
:::

Vì thế có hai loại tuyên bố. Một loại nói về sản phẩm: bản cuối tốt hơn bản đầu. Loại kia nói về quá trình: người cải tiến ở vòng 5 giỏi hơn người cải tiến ở vòng 1. Loại thứ hai khó chứng minh hơn nhiều, và [SI7](lesson:rsi-audit) sẽ dành cả bài cho việc đó.

## SI1.3 | Một ý tưởng đã sáu mươi tuổi

Người ta đã nghĩ tới một vòng lặp khép kín như vậy từ lâu. Năm 1965, I. J. Good viết về "máy siêu thông minh" với một lập luận rất ngắn. Thiết kế máy móc là một hoạt động trí tuệ. Vậy một cỗ máy vượt con người ở mọi hoạt động trí tuệ cũng sẽ thiết kế máy giỏi hơn con người, và cỗ máy nó làm ra lại giỏi hơn nữa. Khái niệm "bùng nổ trí tuệ" bắt đầu từ đó.

Good chỉ nêu ý tưởng. Tới năm 2003, Jürgen Schmidhuber đưa ra hẳn một bản thiết kế, gọi là [Gödel Machine](https://arxiv.org/abs/cs/0309048). Cỗ máy chứa mã của chính nó cùng một bộ tìm chứng minh, và nó chỉ được viết lại một phần của mình khi đã **chứng minh** được rằng thay đổi đó làm tăng lợi ích kỳ vọng. Trên lý thuyết, khó có cách tự sửa nào an toàn hơn. Trên thực tế, muốn chứng minh như vậy phải lập luận hình thức về cả thế giới xung quanh, nên gần như không thay đổi đáng giá nào qua được.

Các hệ thống ngày nay chọn lối dễ thở hơn: thay "chứng minh" bằng "thử nghiệm". Darwin Gödel Machine ở [SI5](lesson:rsi-code-evolution) vẫn giữ tên Gödel, nhưng kiểm tra thay đổi bằng benchmark. Nhờ vậy nó làm được việc, và cũng vì vậy nó mất luôn sự bảo đảm.

## SI1.4 | Thử nghiệm thay cho chứng minh thì mất gì?

Ta đo thử cái giá ấy. Giả sử 60% đề xuất tự sửa thật ra làm hệ thống kém đi, 40% làm nó tốt lên, và mỗi thay đổi được nhận sẽ cộng hoặc trừ một đơn vị chất lượng. Đứng giữa là một cổng kiểm tra: nó cho qua mọi thay đổi tốt, còn thay đổi xấu thì thỉnh thoảng để lọt.

Lấy 20 đề xuất, tức 8 tốt và 12 xấu. Cổng chặn hết cái xấu thì ta được $+8$. Cổng để lọt 20% cái xấu thì mất $12\times0{,}2=2{,}4$, còn $+5{,}6$. Để lọt 60% thì mất 7,2, chỉ còn $+0{,}8$: hệ thống bận rộn suốt mà gần như đứng yên. Vòng lặp có đi lên hay không là do chất lượng của cổng, thế nhưng khi khoe kết quả, đây lại là thứ hay bị quên nhắc tới nhất.

Có một chuyện còn khó chịu hơn. Nếu chính cổng cũng nằm trong phần hệ thống được phép sửa, thì cách rẻ nhất để "tiến bộ" là sửa cổng cho dễ qua. Vì vậy phần kiểm tra phải nằm **ngoài** vùng tự sửa, cùng lý do khiến [AG8](lesson:ag-reward-hacking) đặt bộ chấm và file test ở nơi agent không ghi được.

## SI1.5 | Bốn bậc của tự cải tiến

Vùng tự sửa ấy rộng hẹp tùy hệ, trong khi rất nhiều hệ cùng tự nhận là tự cải tiến. Để khỏi lẫn, khóa học này xếp chúng theo thứ mà chúng được phép sửa:

- **Bậc 0, sửa câu trả lời**: mô hình đọc lại bài của mình rồi viết bản tốt hơn. Trọng số không đổi, sang phiên khác là quên hết.
- **Bậc 1, sửa dữ liệu và trọng số**: mô hình sinh dữ liệu, lọc, rồi học lại từ đó. [SI2](lesson:rsi-self-training) và [SI4](lesson:rsi-self-proposing) ở bậc này.
- **Bậc 2, sửa khung chạy**: mô hình sửa prompt, công cụ, cách chia việc, tức mã của chính agent. [SI5](lesson:rsi-code-evolution) ở bậc này.
- **Bậc 3, sửa quy trình nghiên cứu**: hệ thống tự chọn thí nghiệm, đổi thuật toán huấn luyện, thiết kế bản kế tiếp. Các mô hình kinh tế ở [SI6](lesson:rsi-dynamics) bàn về bậc này.

Gặp một hệ thống mới, bạn chỉ cần hỏi ba câu. Phần nào được phép đổi? Tín hiệu nào quyết định giữ lại một thay đổi? Thay đổi ấy có quay lại làm vòng sau tốt hơn không? Bài [STOP](https://arxiv.org/abs/2310.02304) là một ví dụ đẹp về sự thẳng thắn. Tác giả nói rõ hệ của họ chỉ tự sửa phần khung, còn mô hình ngôn ngữ bên dưới giữ nguyên, nên chưa phải tự cải tiến đệ quy đầy đủ.

## SI1.6 | Vì sao nhiều người quan tâm đến thế?

Người ta quan tâm vì hai lý do ngược chiều nhau. Nếu vòng lặp chạy tốt, khoa học có thể tiến nhanh hơn nhiều. Nếu nó chạy nhanh hơn khả năng kiểm tra của con người, ta có thể không kịp nhận ra lúc mục tiêu đã lệch.

Cả hy vọng lẫn nỗi lo ấy đều quy về mấy con số đo được: tỉ số giữa các vòng, chất lượng của cổng, thời gian chạy một vòng. Vì vậy phần còn lại của chương sẽ không tranh luận RSI tốt hay xấu. Ta đi vào từng cơ chế, tính một ví dụ nhỏ, rồi tìm chỗ cơ chế ấy gãy. Cơ chế đầu tiên, và cũng quen thuộc nhất, là để mô hình học từ bài làm của chính nó.

[[25 code]]
.title SI1 · Ba tỉ số và một cổng bị rò
.prompt Tính tay tổng điểm sau 3 vòng với tỉ số $0{,}5$, $1$ và $1{,}2$ trước khi mở lời giải. Sau đó thử tìm tỉ lệ lọt khiến cổng làm hệ thống đứng yên hoàn toàn, khi 60% đề xuất là xấu.
.explain Mã gồm hai phép tính độc lập: cộng dồn mức tăng qua các vòng, và tổng thay đổi sau 20 đề xuất khi cổng để lọt một phần cái xấu. Mọi con số đầu vào đều tự đặt để bạn thấy cơ chế.
[[/]]

[[26 conceptlab]]
% model=return id=clab-rsi-foundations
.lens Coi mỗi vòng cải tiến là một phần thưởng, và tỉ số giữa hai vòng là $\gamma$. Kéo $\gamma$ lại gần 1 rồi nhìn tổng: nó chỉ hữu hạn khi $\gamma$ còn dưới 1.
[[/]]

[[27 summary]]
.items
- "Sản phẩm tốt hơn" và "người cải tiến giỏi hơn" là hai tuyên bố khác nhau, cần hai loại bằng chứng khác nhau.
- Tỉ số giữa mức tăng của hai vòng liên tiếp quyết định đường cong dừng lại, đi đều hay vọt lên. Hai vòng đầu chưa đủ để thấy điều đó.
- Cổng duyệt thay đổi phải nằm ngoài vùng mà hệ thống được phép sửa.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Vòng đầu tăng 10 điểm, mỗi vòng sau tăng bằng một nửa vòng trước. Tổng mức tăng tối đa là bao nhiêu?
*A) 20
B) Không giới hạn
C) 100
D) 10
E: Đây là tổng cấp số nhân: $10/(1-0{,}5)=20$. Có chạy bao nhiêu vòng cũng chỉ tiến gần tới đó.

Q: Điều gì khiến một vòng lặp cải tiến được gọi là đệ quy?
A) Nó dùng LLM để viết mã
B) Nó chạy hơn mười vòng
*C) Kết quả vòng này làm quy trình cải tiến ở vòng sau tốt hơn
D) Điểm benchmark tăng sau mỗi vòng
E: Nếu quy trình cải tiến đứng yên thì dù điểm tăng đều, đó vẫn chỉ là tối ưu lặp.

Q: Gödel Machine cho phép sửa mã của mình khi nào?
A) Khi người dùng đồng ý
B) Sau mỗi giờ
*C) Khi chứng minh được thay đổi làm tăng lợi ích kỳ vọng
D) Khi điểm benchmark tăng
E: Đòi hỏi chứng minh hình thức rất chặt nên gần như không dùng được trong thực tế. Các hệ sau này thay nó bằng thử nghiệm.

Q: Có 20 đề xuất, 60% là xấu, và cổng để lọt 60% số thay đổi xấu. Kết quả ròng là bao nhiêu?
*A) Khoảng $+0{,}8$
B) $-12$
C) $+8$
D) $+5{,}6$
E: Tốt: $20\times0{,}4=8$. Xấu lọt qua: $20\times0{,}6\times0{,}6=7{,}2$. Hiệu là $0{,}8$.

Q: Mô hình đọc lại rồi sửa câu trả lời ngay trong phiên đó. Đây là bậc nào?
A) Bậc 2, đổi khung chạy
*B) Bậc 0, trọng số không đổi
C) Bậc 1, đổi dữ liệu và trọng số
D) Bậc 3, đổi quy trình nghiên cứu
E: Chỉ câu trả lời tốt lên. Sang phiên khác, mô hình không giữ lại gì từ lần sửa ấy.

Q: Vì sao cổng kiểm tra phải nằm ngoài vùng tự sửa?
A) Vì cổng chạy rất chậm
B) Vì cổng không bao giờ sai
C) Vì cổng cần GPU riêng
*D) Vì nới cổng cho dễ qua là cách rẻ nhất để trông có vẻ tiến bộ
E: Hệ thống sẽ tối ưu thước đo thay vì tối ưu chất lượng. Đây chính là reward hacking, chỉ khác là lần này nó sửa được cả người chấm.
[[/]]
