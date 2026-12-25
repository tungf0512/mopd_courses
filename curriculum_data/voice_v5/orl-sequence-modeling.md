@lesson orl-sequence-modeling | O9 | Offline RL qua Sequence Modeling: Decision Transformer, RvS & Hindsight Conditioning
@sig meaning.h3.p.p.h3.p.p.h3.p.p.anim.conceptlab.h3.p.p.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.conceptlab.h3.p.p.code.summary.reflist.quiz
@title
Offline RL như đoán chuỗi: Decision Transformer và RvS
@short
Decision Transformer và RvS
@lede
Nếu mô hình ngôn ngữ đoán được từ kế tiếp, liệu một mô hình tương tự có đoán được hành động kế tiếp của một người chơi đạt 8 điểm? Ta chỉ cần ghi "8 điểm" vào đầu vào. Cách này chạy được tới đâu, và khi nào nó học nhầm người trúng số?
@studio
- Giải thích cho một bạn vừa học Q-learning: đoán "hành động nào thường đi kèm với điểm cao" khác "hành động nào làm điểm cao" ở chỗ nào? Dùng ví dụ an toàn và xổ số.
- Không nhìn bài, tính lại nhãn return-to-go $6,5,3$, mục tiêu còn lại $8,7,5$, và chứng minh policy bắt chước lượt trúng thưởng chỉ có kỳ vọng $0{,}1$.
- Lập kế hoạch so sánh BC, BC chỉ giữ lượt tốt, MLP có điều kiện, Decision Transformer và một phương pháp dựa trên value. Bạn chia dữ liệu thế nào, chọn mục tiêu return bằng cách nào, và cho mỗi phương pháp ngân sách ra sao?
@body

[[0 meaning]]
.why Các bài trước đều vật lộn với critic đoán sai ở hành động lạ. Decision Transformer và RvS đi đường khác: bỏ critic, biến việc ra quyết định thành bài toán đoán hành động có điều kiện. Đường này gọn và dễ huấn luyện, nhưng có một cái bẫy về may rủi mà mô hình lớn tới đâu cũng không tự thoát được.
.learn
- Tính return-to-go khi huấn luyện, cập nhật mục tiêu còn lại khi chạy, và kiểm tra mô hình không nhìn trộm đáp án.
- Chỉ ra bằng một ví dụ vì sao yêu cầu điểm cao chưa chắc nhận được điểm cao.
- Thiết kế phép so sánh tách được công của việc đặt điều kiện, của kiến trúc và của việc lọc dữ liệu.
.pre O1 về ghép đoạn; O2 về bắt chước có lọc và tấm vé số ở O2.12; O4 để so cách ghép đoạn; F7, F8 về Transformer và dịch vị trí khi huấn luyện; SF1, SF2 về mask; R12 nếu dùng lịch sử.
.next W4 tự cài một Decision Transformer nhỏ; R14 về đánh giá policy; R19 dùng cùng mẹo gắn lại mục tiêu sau khi đã biết kết quả.
[[/]]

## O9.1 | Đổi câu hỏi: từ "hành động nào tốt nhất" sang "người đạt điểm này đã làm gì"

Trừ BC, mọi phương pháp từ đầu chương đều xoay quanh một câu hỏi: hành động này đáng giá bao nhiêu? BC thì không hỏi gì về điểm, nên chép cả phần dở. Ta thử một câu hỏi nằm giữa hai bên. Trong dữ liệu có những lượt chơi đạt điểm cao và những lượt đạt điểm thấp. Hãy cho mô hình biết điểm cuối cùng của mỗi lượt, rồi bảo nó đoán hành động ở từng bước. Khi dùng thật, ta ghi vào đó một điểm số cao và để mô hình tự đoán.

**Decision Transformer (DT)** làm việc này bằng một Transformer đọc chuỗi gồm return còn lại, trạng thái và hành động. **RvS** nghiên cứu cùng ý tưởng với policy có điều kiện trên mục tiêu hoặc reward, và cho thấy trong các thiết lập của họ, phần lợi ích của việc đặt điều kiện cần được tách khỏi lựa chọn kiến trúc Transformer.

Loss bây giờ là loss có giám sát quen thuộc, không còn max, cũng không còn bootstrap (lấy chính dự đoán của critic làm mục tiêu cho critic). Bài toán ra quyết định thì vẫn còn đó. Dữ liệu có thể đầy những lượt chơi dở, môi trường có thể ngẫu nhiên, và điểm bạn yêu cầu có thể chưa ai đạt được. Mô hình đoán hành động rất giỏi vẫn có thể chơi tệ, và phần còn lại của bài giải thích vì sao.

## O9.2 | Khi huấn luyện là nhãn, khi chạy là mục tiêu

Con số đưa vào mô hình gọi là return-to-go (RTG), tức tổng reward từ bước hiện tại tới hết ván: $G_t=\sum_{k=t}^{T-1}r_k$. Cùng một ô đầu vào, nhưng nó mang hai ý nghĩa ở hai giai đoạn.

Khi huấn luyện, ván chơi đã xong nên ta tính được chính xác. Với reward $(1,2,3)$, cộng từ cuối lên ta có $3$, rồi $2+3=5$, rồi $1+5=6$, vậy nhãn RTG là $(6,5,3)$.

Khi chạy thật, ta chưa biết tương lai. Ta tự đặt một mục tiêu, chẳng hạn $8$, rồi sau mỗi bước trừ đi reward vừa nhận: $G_{\text{next}}=G-r$. Nếu nhận $1$ rồi $2$, mục tiêu đi qua $8,7,5$. Đây là số điểm ta *còn muốn*, và nó khác dãy $6,5,3$ dù reward nhận được giống nhau.

Có một lỗi nhỏ rất dễ mắc nếu bài toán dùng chiết khấu. Khi đó $G_t=r_t+\gamma G_{t+1}$. Chuyển $r_t$ sang trái rồi chia cho $\gamma$, ta được $G_{t+1}=(G_t-r_t)/\gamma$ (với $\gamma>0$). Vậy mục tiêu mới là $(G-r)/\gamma$; trừ $r$ thôi thì chưa đủ. Với $\gamma=0{,}5$ và ba reward trên, $G_0=2{,}75$, và bước sau là $(2{,}75-1)/0{,}5=3{,}5$. Mục tiêu tính theo trung bình hoặc đã chuẩn hóa lại có công thức khác nữa, ta sẽ gặp ở O9.8.

## O9.3 | Đừng để mô hình nhìn thấy đáp án

Có nhãn và có loss rồi, chỗ dễ hỏng tiếp theo là cách xếp chuỗi. DT trải một ván chơi thành chuỗi các bộ ba $(G_t,s_t,a_t)$. Khi đoán $a_t$, mô hình được nhìn $G_t$, $s_t$ và mọi thứ trước đó, còn chính $a_t$ thì phải bị che. Nghe hiển nhiên, nhưng chỉ cần lấy đầu ra lệch một vị trí là $a_t$ lọt vào đầu vào. Loss tụt rất đẹp trong khi mô hình chẳng học được gì.

Causal mask, tức mặt nạ chỉ cho mỗi vị trí nhìn về phía trước nó, lo phần thứ tự. Phần chọn đúng vị trí đầu ra thì bạn phải tự kiểm tra. Chỗ đệm, số thứ tự bước và ranh giới giữa các ván cũng cần xử lý cho đúng.

Bạn có thể thắc mắc: $G_t$ chứa reward tương lai, vậy có phải nhìn trộm không? Khi huấn luyện thì không, vì $G_t$ là điều kiện của câu hỏi "ở lượt đạt điểm này, người ta đã làm gì". Lúc chạy ta thay nó bằng mục tiêu tự đặt, nên không cần biết tương lai.

Những thứ sau mới là rò rỉ thật: đưa trạng thái hoặc hành động tương lai vào đầu vào, để các đoạn của cùng một ván nằm ở cả tập train lẫn test, hoặc chọn mục tiêu return bằng chính điểm trên tập test. [F8](lesson:g1-sampling), SF1 và SF2 có các bài tập giúp bạn soi lỗi dịch vị trí và lỗi mask.

[[10 anim]]
% scene=rtg id=anim-orl-sequence-modeling-1
.lens Theo dõi thanh mục tiêu: mỗi lần nhận reward, nó ngắn đi đúng bằng ấy. Bước nào reward bằng $0$ thì thanh đứng yên.
[[/]]

[[11 conceptlab]]
% model=masking id=orl-sequence-modeling-lab-3
.lens Phòng thí nghiệm này dùng hai tài liệu văn bản để tách hai loại mask. Hãy coi mỗi tài liệu như một ván chơi. DT thật còn cần phân biệt token return, trạng thái và hành động, phần đó không có ở đây.
[[/]]

## O9.4 | Bắt chước người trúng số

Mask đúng, đơn vị đúng, mô hình học hoàn hảo: vẫn còn một cách để thua. Bạn đã gặp tấm vé số này ở O2.12, khi lọc cứng giữ nhầm người may mắn. Đặt điều kiện theo điểm không vứt lượt nào đi, vậy nó có thoát được không?

Có hai lựa chọn. "An toàn" luôn cho $0{,}5$ điểm. "Xổ số" cho $1$ điểm với xác suất $0{,}1$, còn lại $0$ điểm. Dữ liệu chọn mỗi bên một nửa số lần. Bạn muốn điểm cao nên yêu cầu $G=1$.

Mô hình học tốt sẽ nhìn lại các lượt đạt đúng $1$ điểm. Lựa chọn an toàn không bao giờ cho $1$, nên toàn bộ các lượt ấy là xổ số: $P(\text{xổ số}\mid G=1)=1$. Vì vậy nó sẽ luôn mua xổ số, và nhận trung bình $0{,}1$ điểm, thua xa $0{,}5$ của lựa chọn an toàn.

:::slow Những lượt trượt đi đâu mất rồi?
Đếm thử trên $1000$ lượt. An toàn có $500$ lượt, tất cả nằm ở ngăn "$0{,}5$ điểm". Xổ số có $500$ lượt: $50$ lượt trúng vào ngăn "$1$ điểm", $450$ lượt trượt vào ngăn "$0$ điểm". Dữ liệu vẫn còn đủ $450$ lượt trượt, và mô hình đã học chúng. Nhưng khi bạn gõ $G=1$, bạn chỉ mở đúng một ngăn, nơi có $50$ lượt và cả $50$ đều là xổ số. Câu hỏi của bạn đã bỏ qua ngăn kia.
:::

Tăng số tham số hay thêm dữ liệu đều không cứu được, vì mô hình đã trả lời đúng câu được hỏi. Câu hỏi "trong những lượt trúng, người ta làm gì" lọc ra người may mắn. Câu ta cần là "nếu tôi làm việc này thì trung bình được bao nhiêu", viết là $\mathbb{E}[G\mid do(a),s]$. Ký hiệu $do(a)$ nhấn mạnh ta chủ động chọn hành động $a$, thay vì quan sát ai đó đã chọn nó và may mắn thành công.

Ví dụ này bác bỏ một điều: "cứ yêu cầu điểm cao là kỳ vọng sẽ cao". Trong môi trường tất định, nơi cùng hành động luôn cho cùng kết quả, không có may mắn để lọc nhầm, và cách đặt điều kiện có thể rất hữu ích.

:::far Cánh cửa mười phần trăm ở R19
Hindsight nghĩa là nhìn lại sau khi đã biết kết quả. HER ở [R19](lesson:rl-goals-hindsight) cũng làm vậy: chơi xong mới gắn cho lượt chơi cái mục tiêu mà nó tình cờ đạt được. Và nó hỏng ở đúng chỗ này. Cánh cửa chỉ mở $10\%$ số lần, nhưng trong nhóm được gắn mục tiêu "phòng bên" thì lần nào đẩy cửa cũng thành công. Khi nhãn được chọn sau khi thấy kết quả, hãy hỏi phần may rủi đã chui vào nhãn chưa.
:::

[[15 conceptlab]]
% model=return_conditioning id=orl-sequence-modeling-lab-1
.lens Kéo xác suất trúng xổ số từ thấp lên cao. Tìm điểm mà tại đó bắt chước lượt đạt $1$ điểm bắt đầu có lợi hơn chọn an toàn.
[[/]]

## O9.5 | Điểm tăng là nhờ đâu?

Giả sử Decision Transformer của bạn vượt BC. Rất dễ kết luận "attention giỏi thật". Nhưng so với BC, bạn đã đổi bốn thứ cùng lúc: thêm thông tin về điểm mong muốn, chú trọng các lượt tốt, cho nhìn lịch sử dài, và đổi sang Transformer. Công thuộc về thứ nào?

RvS cho ta một mốc so sánh rất đáng có: policy có điều kiện dùng mạng đơn giản, không cần Transformer trên chuỗi, vẫn đạt được cải thiện trên các bộ bài được nghiên cứu. Vì vậy hãy chạy thêm BC thường, BC chỉ học từ các lượt điểm cao, và một MLP nhận mục tiêu return hoặc đích đến. Mỗi mốc bớt đi một thay đổi, và bạn sẽ thấy phần tăng nằm ở đâu.

Còn vài chi tiết lặng lẽ đổi cả mục tiêu huấn luyện. Lấy mẫu đều theo ván khác lấy mẫu đều theo bước, vì ván dài sẽ chiếm nhiều chỗ hơn (O6.10). Trung bình loss theo token cũng khác trung bình theo ván. Đoạn ngữ cảnh ngắn có thể cắt mất thông tin về nhiệm vụ, còn mô hình lớn có thể thuộc lòng từng ván, nên hãy chia train và test theo nguyên ván.

## O9.6 | Ghép hai nửa đường tốt thành một đường tốt

Bỏ critic đi, ta có đánh mất gì không? O1 hứa rằng quy hoạch động có thể *ghép* (stitching) hai đoạn đường tốt thành một đường chưa ai đi trọn. Hãy xem lời hứa ấy còn lại bao nhiêu. Dữ liệu có một ván đi tốt nửa đầu rồi hỏng, và một ván khác khởi đầu dở nhưng nửa sau rất tốt, hai ván gặp nhau ở giữa. Bellman nối được chúng: giá trị cao của nửa sau truyền ngược về trạng thái chung, rồi về tới điểm xuất phát, dù chưa ván nào đi trọn con đường tốt.

Mô hình có điều kiện gặp khó ở đây vì một lý do cụ thể. Ở điểm xuất phát, dữ liệu chưa từng có lượt nào đạt điểm cao, nên cặp (trạng thái đầu, mục tiêu cao) là một đầu vào nó chưa từng thấy. Nó phải ngoại suy. Khả năng tổng quát hóa hoặc kiến trúc có thể giúp, và cũng có thể không. Vì thế hãy nghi ngờ cả hai câu bạn sẽ gặp trên mạng: "DT không bao giờ ghép được" và "DT ghép tốt như [IQL](lesson:orl-iql)".

Khi muốn thử, hãy kiểm tra xem hai ván có thật sự gặp nhau ở cùng một trạng thái không. Nếu mỗi ván theo một mục tiêu ẩn khác nhau, "cùng trạng thái" trong mắt mô hình có thể là hai tình huống khác. Cũng nên thống kê những cặp trạng thái và mục tiêu nào có trong dữ liệu. Đây lại là câu chuyện độ phủ của O1 và [O7](lesson:orl-policy-constraints), chỉ thêm một chiều mới là mục tiêu.

## O9.7 | Ai chọn con số mục tiêu?

Khi đọc bảng kết quả của DT, hãy tìm xem mục tiêu return được chọn thế nào. Nó là một siêu tham số có sức ảnh hưởng lớn, và nếu ai đó thử hai mươi giá trị rồi báo giá trị tốt nhất trên chính tập đánh giá, con số ấy đã được chọn lọc. Cách làm đúng: chọn bằng ngân sách kiểm định riêng, khóa lại, rồi mới đánh giá lần cuối. Hãy báo cáo cả phân phối điểm đạt được bên cạnh mục tiêu đã yêu cầu, độ dài ván và cách lấy hành động.

Yêu cầu điểm thật cao cũng không miễn phí. Vượt quá những gì có trong dữ liệu, mục tiêu trở thành một đầu vào lạ, và hành vi khi đó khó đoán. Nếu bạn được thu thêm dữ liệu thật để tinh chỉnh cách đặt mục tiêu, hãy gọi đúng tên: đó là quy trình từ offline sang online, đã có thêm thông tin.

Người học LLM sẽ thấy quen: chỉ giữ các lời giải đúng rồi huấn luyện SFT cũng là một dạng học theo kết quả tốt. Sự tương đồng này gợi ý được nhiều câu hỏi hay, ví dụ lời giải đúng nhờ đoán mò thì sao. Nhưng nhãn của bộ kiểm tra, đích token và cách sinh câu đều khác, nên đừng mang nguyên phản ví dụ xổ số sang để kết luận rằng mọi phương pháp RL với bộ kiểm tra đều có một trần cố định.

## O9.8 | Lỗi đơn vị: trừ nhầm một điểm thành âm

Để mạng dễ học, người ta thường chia return cho một hằng số, ví dụ $g=G/10$. Mục tiêu $8$ điểm trở thành $g=0{,}8$. Giờ bạn nhận reward $1$. Mục tiêu mới là bao nhiêu?

Reward cũng phải đổi sang cùng đơn vị: $0{,}8-1/10=0{,}7$. Nếu quên và trừ thẳng, bạn được $0{,}8-1=-0{,}2$, một đầu vào mô hình có lẽ chưa thấy bao giờ. Chương trình không báo lỗi, policy chỉ âm thầm chơi dở. Có người thấy số âm thì kẹp về $0$ cho gọn; làm vậy là thay đổi luôn cách điều khiển, và phải ghi lại.

Nếu mục tiêu là reward *trung bình* trên mỗi bước còn lại thì phép trừ lại khác. Ví dụ cần $8$ điểm trong $4$ bước, mục tiêu trung bình là $2$. Nhận $1$ điểm ở bước đầu, bạn còn $7$ điểm phải kiếm trong $3$ bước, tức $7/3$ mỗi bước, cao hơn trước chứ không tụt xuống $2-1=1$.

Viết tổng quát: với $n$ bước còn lại và mục tiêu $g$, tổng còn cần là $ng$. Nhận $r$ rồi thì còn $ng-r$, chia cho $n-1$ bước, được $(ng-r)/(n-1)$ khi $n>1$. Ở bước cuối cùng thì không còn bước nào để chia nữa. Tên cột là "return" thì chưa đủ; hãy ghi rõ đó là tổng hay trung bình, có chiết khấu không, và chia cho bao nhiêu.

[[28 conceptlab]]
% model=rtg id=orl-sequence-modeling-lab-2
.lens Giữ mục tiêu $8$ điểm và đổi hệ số chia. Trước khi xem kết quả, hãy tự tính mục tiêu còn lại sau khi nhận $1$ điểm.
[[/]]

## O9.9 | Gom lại bằng một phép so sánh

Đoạn mã dưới đây dựng nhãn RTG, dãy mục tiêu còn lại, xác suất có điều kiện của ví dụ xổ số, và liệt kê những gì mô hình được nhìn khi đoán $a_1$. Nó không huấn luyện Transformer nào. Hãy kiểm từng số bằng tay, rồi tự tạo một lỗi: chia sai đơn vị, hoặc để $a_1$ lọt vào đầu vào, và nói xem lỗi ấy lộ ra ở đâu.

Sau đó viết một phiếu so sánh gồm BC, BC lọc lượt tốt, MLP có điều kiện, DT và một phương pháp dựa trên value. Chốt trước họ dữ liệu, cách đặt điều kiện, độ dài lịch sử, số tham số, ngân sách tính toán và người đánh giá độc lập. Mục đích của phiếu là để khi thấy điểm tăng, bạn chỉ ra được thí nghiệm nào cho biết nó tăng vì điều gì.

[[32 code]]
.title O9 · Return-to-go, mục tiêu còn lại và ví dụ xổ số
.prompt Tính trước: RTG của $(1,2,3)$; dãy mục tiêu khi bắt đầu từ $8$ và nhận $1$ rồi $2$; bước cập nhật khi $\gamma=0{,}5$ và $G_0=2{,}75$; và xác suất chọn xổ số khi biết điểm đạt được bằng $1$.
.explain Bạn sẽ thấy $(6,5,3)$, $(8,7,5)$, $3{,}5$ và xác suất đúng bằng $1$. Dòng cuối liệt kê $G_0,s_0,a_0,G_1,s_1$: đủ mọi thứ trước $a_1$ và không có $a_1$. Các số do ta đặt để minh họa, không phải điểm trên một benchmark.
[[/]]

[[33 summary]]
.items
- DT và RvS học đoán hành động khi biết kết quả mong muốn. Muốn biết lợi ích đến từ điều kiện hay từ kiến trúc, phải thử tách từng thứ.
- Lúc huấn luyện, return-to-go là kết quả đã xảy ra; lúc chạy, nó là mục tiêu ta tự đặt. Mask, đơn vị và công thức cập nhật phải khớp nhau giữa hai giai đoạn.
- Khi kết quả có may rủi, bắt chước các lượt điểm cao có thể là bắt chước người may mắn. Yêu cầu điểm cao chưa bảo đảm nhận được điểm cao.
[[/]]

[[34 reflist]]
[[/]]

[[35 quiz]]
.qs
Q: Một ván đã xong có reward $(1,2,3)$, không chiết khấu. Nhãn return-to-go ở ba bước là gì?
A) $(1,3,6)$
*B) $(6,5,3)$
C) $(3,2,1)$
D) $(8,7,5)$
E: Return-to-go cộng từ bước hiện tại tới cuối ván: $1+2+3=6$, rồi $2+3=5$, rồi $3$. Dãy $(1,3,6)$ là tổng cộng từ đầu, ngược chiều.

Q: Lúc chạy, bạn đặt mục tiêu $8$ rồi nhận reward $1$, tiếp theo là $2$. Mục tiêu mô hình đọc lần lượt là gì?
A) $6,5,3$
B) $8,6,4$
*C) $8,7,5$
D) $1,2,3$
E: Mỗi lần trừ đi reward vừa nhận: $8-1=7$, $7-2=5$. Dãy $6,5,3$ là nhãn của ván trong dữ liệu, còn đây là điều ta đang yêu cầu.

Q: "An toàn" luôn cho $0{,}5$. "Xổ số" cho $1$ với xác suất $0{,}1$, còn lại $0$. Mô hình học đúng hoàn toàn từ các lượt đạt $1$ điểm sẽ chọn gì?
A) Luôn chọn an toàn
B) Chọn hai bên ngang nhau
C) Không học được vì không lượt nào đạt $1$ điểm
*D) Chọn xổ số, và chỉ đạt kỳ vọng $0{,}1$ khi chạy
E: Mọi lượt đạt $1$ điểm đều là xổ số trúng thưởng. Điều kiện này lọc theo may mắn nên mô hình học đúng câu hỏi mà vẫn chọn kém.

Q: Khi mô hình kiểu DT đoán $a_t$, đầu vào của lượt đoán ấy có được chứa chính $a_t$ không?
*A) Không, $a_t$ là đáp án nên phải che và phải lấy đúng vị trí đầu ra
B) Có, teacher forcing cần như vậy
C) Có, nếu đã có return-to-go
D) Có, nếu chuỗi có phần đệm
E: Có causal mask rồi mà lấy đầu ra lệch một vị trí thì mô hình vẫn thấy đáp án. Loss sẽ rất thấp trong khi policy không dùng được.

Q: Đặt RvS cạnh Decision Transformer giúp trả lời câu hỏi nào?
A) Cần bao nhiêu GPU
*B) Phần cải thiện từ việc đặt điều kiện có cần tới Transformer không
C) Policy đã tối ưu chưa
D) Mục tiêu return càng lớn có càng tốt không
E: RvS cũng đặt điều kiện theo kết quả nhưng dùng mạng đơn giản hơn. Khi mọi thứ khác giống nhau, chênh lệch còn lại mới nói về kiến trúc.

Q: Ta cứ tăng mục tiêu return lên mãi. Điểm đạt được có chắc cũng tăng theo không?
A) Có, vì mô hình được yêu cầu nhiều hơn
B) Có, nếu dữ liệu đủ nhiều
*C) Không, mục tiêu có thể vượt khỏi dữ liệu và còn bị lệch do may rủi
D) Có, nếu attention đúng nhân quả
E: Mục tiêu quá cao là đầu vào lạ đối với mô hình. Vì vậy cách chọn mục tiêu cũng là một phần của thuật toán và phải được đánh giá cùng.

[[/]]
