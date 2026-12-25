@lesson sd-protocol | SD8 | Hợp Đồng Sampling/Decoding: Behavior Log-probs, Reproducibility & Evaluation
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.h3.p.p.h3.p.p.h3.p.p.quiz
@title
Ghi chép khi sinh mẫu: log-xác suất nào, chạy lại được không, chấm ra sao
@short
Ghi chép khi sinh và chấm mẫu
@lede
Trong log có một cột tên `logprob`. Đó là xác suất theo mô hình gốc, hay theo phân phối đã thật sự bốc ra token? Hai con số ấy khác nhau, và nhầm chúng là một trong những lỗi khó tìm nhất khi làm RL với mô hình ngôn ngữ.
@studio
- Chọn một token và giải thích cho bạn mình vì sao nó có thể mang hai log-xác suất khác nhau, cả hai đều đúng, và mỗi số dùng vào việc gì.
- Tự tính phần chênh do chuẩn hóa, dựng lại ví dụ mà không trọng số nào cứu được, và kiểm tra con số $0{,}4$ của phép chấm theo nhóm con.
- Thiết kế một bản ghi rollout cho dự án của bạn: mã của mô hình, tokenizer và khuôn mẫu, chuỗi token, thứ tự các phép nắn, số ngẫu nhiên và lý do dừng, ngân sách, cùng định nghĩa rõ ràng cho từng điểm số.
@body

[[0 meaning]]
.why Các bài trước cho bạn nhiều cách nắn phân phối, tìm kiếm và chọn câu. Bài này gom lại thành một câu hỏi thực tế: phải ghi những gì để vài tháng sau, bạn hoặc người khác còn hiểu được một mẫu đã sinh ra thế nào và một con số đánh giá nghĩa là gì?
.learn
- Tính log-xác suất theo mô hình gốc và theo phân phối đã sinh mẫu, rồi giải thích phần chênh.
- Nhận ra khi nào importance sampling không thể cứu được vì thiếu vùng phủ.
- Phân biệt ba nghĩa của "tái lập": cùng phân phối, cùng kết quả khi chạy lại, và không phụ thuộc batch.
- Đọc pass@$k$ kèm theo cách sinh, luật dừng và ngân sách.
.pre SD3 về cắt rồi chia lại; SD7 về hai phân phối cho cùng một token; F1 về importance sampling; TK3 về việc một đoạn chữ có nhiều cách tách token. PG4 và KD2 sẽ dùng lại các log-xác suất được lưu ở đây.
.next VR6 và HF7 dùng các quy ước này khi đánh giá và làm dự án.
[[/]]

## SD8.1 | Một token, bốn điểm số

Giả sử bạn mở một rollout cũ (một câu mô hình đã sinh, kèm log) và muốn biết token A được sinh với xác suất bao nhiêu. Có ít nhất bốn con số có thể nằm trong file:

- $\log\pi$, log-xác suất theo mô hình gốc, tính từ logit chưa qua nắn sửa;
- $\log q$, log-xác suất theo phân phối đã thật sự bốc ra token, còn gọi là behavior log-prob;
- điểm tìm kiếm của beam, có thể đã cộng thưởng độ dài;
- điểm của reward model.

Nếu cả bốn cùng tên `logprob` hay `score`, sớm muộn sẽ có người dùng nhầm.

Hai số đầu dễ lẫn nhất, nên ta tính xem chúng chênh nhau bao nhiêu. Lấy top-k làm ví dụ. Như ở SD3, gọi $S$ là tập token được giữ và $Z_S$ là tổng xác suất của nó dưới $\pi$. Sau khi chia lại, $q_i=\pi_i/Z_S$, và log biến phép chia thành phép trừ:

$$\log q_i=\log\pi_i-\log Z_S$$

Với $\pi=(0{,}6;\,0{,}3;\,0{,}1)$ và top-2, ta có $Z_S=0{,}9$. Token A có $\log\pi=\log0{,}6$ nhưng $\log q=\log(2/3)$, chênh nhau đúng $-\log0{,}9\approx0{,}105$. Xóa các token bị cắt mà giữ nguyên log-xác suất cũ cho phần còn lại thì chưa đủ, vì bạn bỏ sót bước chia lại.

[[4 anim]]
% scene=cdfsample id=anim-sd-protocol-1
.lens Cùng một phân phối, số ngẫu nhiên khác thì token khác. Muốn chạy lại đúng y, bạn phải ghi cả hai.
[[/]]

[[5 conceptlab]]
% model=speculation id=sd-protocol-lab-1
.lens Ở đây một token cũng có hai xác suất: của mô hình nháp và của mô hình đích. Hãy đọc xem mỗi số được dùng ở bước nào.
[[/]]

## SD8.2 | Log-xác suất chỉ có nghĩa khi đi cùng hoàn cảnh

Bạn có thể nghĩ: không ghi cũng được, cần thì tính lại. Tính lại đúng khó hơn ta tưởng, vì một log-xác suất gắn với tiền tố, trọng số mô hình và adapter, tokenizer, khuôn mẫu, vị trí, mặt nạ, và mọi phép nắn. Chỉ một món lệch là số khác đi.

Hai cách lệch hay gặp nhất. Một là tính lại từ văn bản đã làm sạch: tách token lại có thể ra dãy khác với dãy đã sinh. Hai là dùng mô hình đã cập nhật để chấm rollout cũ. Con số ấy là của policy mới, không thể thay cho policy đã sinh dữ liệu. Khi có phạt lặp hay ngữ pháp, trạng thái của luật cũng phải khớp.

Ngay cả khi thư viện trả sẵn số liệu, cũng đừng đoán nghĩa theo tên. Một trường tên `scores` có thể chứa logit thô, điểm đã nắn, log-softmax, hoặc điểm beam. Tài liệu Transformers chẳng hạn tách riêng đầu ra khi sinh với bước chuẩn hóa điểm chuyển tiếp. Sang engine khác thì kiểm tra lại từ đầu; không phải API nào cũng trả đủ thông tin để hiệu chỉnh về sau.

## SD8.3 | Khi nào trọng số không cứu được?

Ghi đúng $\log q$ rồi, việc hay làm nhất với nó là hiệu chỉnh: bạn có mẫu từ $q$ nhưng muốn biết kỳ vọng dưới $\pi$. Importance sampling ở [F1](lesson:g1-prob) làm việc đó bằng cách nhân mỗi mẫu với trọng số $\pi(y)/q(y)$. Với cả một chuỗi, trọng số là tích các tỉ số ở từng bước; người ta cộng log của chúng để tích dài không bị tràn về 0. Trọng số lớn làm ước lượng dao động rất mạnh, nhưng đó là vấn đề có thể giảm bằng thêm mẫu.

Còn một vấn đề mà thêm bao nhiêu mẫu cũng vô ích. Vẫn $\pi=(0{,}6;\,0{,}3;\,0{,}1)$, và $q$ là top-2 của nó. Bạn muốn biết xác suất gặp token C, tức kỳ vọng của $f=\mathbf{1}[\text{token}=C]$. Đáp án đúng là $0{,}1$. Nhưng $q$ không bao giờ sinh ra C, nên mọi mẫu đều cho $f=0$, và nhân 0 với trọng số nào cũng ra 0.

Có một dấu hiệu để nhận ra. Trọng số của A là $0{,}6/(2/3)=0{,}9$, của B là $0{,}3/(1/3)=0{,}9$. Nếu $q$ phủ hết $\pi$ thì trung bình của trọng số phải bằng 1. Ở đây nó chỉ được $0{,}9$, và phần hụt $0{,}1$ đúng bằng xác suất của C. Chia các trọng số cho tổng của chúng sẽ làm phần hụt ấy biến mất khỏi màn hình, còn C thì vẫn thiếu.

Điều kiện cần ở đây là **vùng phủ** (support): chỗ nào $\pi$ có xác suất, $q$ cũng phải có. Các phép cắt như top-k, top-p rất dễ phá điều kiện ấy. Một lối thoát hợp lệ là đổi đích: tuyên bố rằng bạn tối ưu chính policy đã cắt. Khi đó phải nói rõ, vì đó là một mục tiêu khác. [PG4](lesson:pg-kl-gradients) và [KD2](lesson:kd-estimators) bàn tiếp xem gradient tương ứng với mục tiêu nào.

:::far Nút B chưa ai bấm
[O1](lesson:orl-intro) kể một bài toán có hai nút, mà dữ liệu chỉ toàn lần bấm A. Hai thế giới trái ngược về nút B cùng sinh ra đúng bộ dữ liệu ấy, nên không phép tính nào phân biệt được chúng. Token C bị top-k cắt chính là nút B. Offline RL gặp chuyện này vì dữ liệu do người khác thu. Bạn thì tự gây ra nó mỗi lần bật top-k rồi đem mẫu đi huấn luyện. Bù lại, bạn vẫn còn mô hình trong tay để sinh thêm mẫu không cắt.
:::

## SD8.4 | Greedy và beam làm dữ liệu cho RL

Từ góc nhìn vùng phủ, greedy là trường hợp cực đoan: với luật đồng hạng cố định, mỗi tiền tố chỉ có đúng một token khả dĩ. Danh sách beam thì như SD4 đã nói, chẳng phải các mẫu độc lập từ $\pi$. Vì vậy khi nghe "ta có rollout, có logit, vậy là on-policy", hãy hỏi thêm: ta đang tối ưu mô hình gốc, bộ sinh dùng khi triển khai, hay một mục tiêu thay thế có phép hiệu chỉnh riêng?

Các framework thường cố ý dùng $q$ khác $\pi$, để tiết kiệm hoặc để huấn luyện ổn định. Bản thân điều đó không phải lỗi. Lỗi xuất hiện khi người ta đọc mẫu từ $q$ như thể chúng đến từ $\pi$ mà không có lập luận nào đỡ. Muốn đánh giá một cách làm như vậy, hãy xem phân phối nào sinh mẫu, phân phối nào được cập nhật, vùng phủ ra sao và loss gộp thế nào.

## SD8.5 | "Chạy lại được" có ba nghĩa

Khi một người nói kết quả của họ tái lập được, họ có thể đang nói tới một trong ba điều.

- **Cùng phân phối**: hai thuật toán tuân cùng một luật xác suất, dù từng mẫu khác nhau. Speculative sampling ở SD7 thuộc loại này.
- **Cùng kết quả khi chạy lại**: cùng seed, cùng môi trường thì ra đúng từng token.
- **Không phụ thuộc batch**: câu trả lời cho yêu cầu của bạn không đổi khi nó được xếp chung với các yêu cầu khác.

Có loại này không có nghĩa là có loại kia. Người ta hay nghĩ temperature 0 thì chắc chắn chạy lại được. Greedy đúng là tất định **nếu logit giống hệt nhau**. Nhưng phép cộng số thực trong máy phụ thuộc thứ tự, thứ tự có thể đổi theo kích thước batch, và một sai khác rất nhỏ đủ để đổi token khi hai ứng viên gần hòa. Bài phân tích của Thinking Machines mô tả đúng cơ chế này trong một thiết lập inference cụ thể; ở hệ thống khác, nguyên nhân có thể nằm ở phần cứng, kiểu số hay cách xếp lịch.

Chiều ngược lại cũng cần để ý. Giả sử bên sinh và bên huấn luyện cho logit giống hệt nhau. Chỉ cần bên sinh dùng top-p và có cắt token nào đó, hai phân phối đã khác nhau và KL giữa chúng không còn bằng 0. Phần chênh ở SD8.1 cho biết ngay con số: với mọi token được giữ, $\log q_i-\log\pi_i$ đều bằng $-\log Z_S$, nên $\mathrm{KL}(q\,\|\,\pi)=-\log Z_S$. Chiều kia, $\mathrm{KL}(\pi\,\|\,q)$, là vô hạn, vì $q$ cho xác suất 0 ở chỗ $\pi$ vẫn có ([IT4](lesson:it-relative-entropy)).

## SD8.6 | Con số pass@1 còn thiếu gì?

Giả sử bạn đọc được câu: "Mô hình đạt 62% pass@1." Chừng ấy chưa đủ để chạy lại. Greedy hay temperature $0{,}8$? Tối đa bao nhiêu token? Bao nhiêu mẫu cho mỗi đề? Chữ pass@1 không hề quy định phải dùng greedy, nên người viết phải nói ra.

Với pass@$k$, có một cách ước lượng tiết kiệm. Ta sinh $n$ câu, có $c$ câu đúng, rồi hỏi: nếu lấy ngẫu nhiên $k$ câu trong số đó, xác suất có ít nhất một câu đúng là bao nhiêu? Lấy 1 trừ đi trường hợp cả $k$ câu đều sai:

$$1-\frac{\binom{n-c}{k}}{\binom{n}{k}}$$

Ví dụ $n=5$, $c=1$, $k=2$: có $\binom{4}{2}=6$ cặp toàn sai trong $\binom{5}{2}=10$ cặp, nên kết quả là $1-6/10=0{,}4$. Muốn hiểu con số này là "khả năng thành công nếu sinh mới $k$ câu độc lập", bạn cần giả định các câu đã sinh là mẫu độc lập từ cùng một thiết lập.

:::slow Sao không dùng luôn công thức pass@N ở SD6?
Thay $s=1/5$ vào $1-(1-s)^2$, ta được $0{,}36$, thấp hơn $0{,}4$. Công thức ấy coi như bốc xong lại bỏ vào, nên có thể bốc trúng cùng một câu sai hai lần. Thật ra bạn có năm câu khác nhau trên bàn. Đếm thẳng các cặp: câu đúng ghép với từng câu trong bốn câu sai cho 4 cặp có câu đúng, trên tổng số 10 cặp, tức $0{,}4$.
:::

[SD6](lesson:sd-decisions) đã tách pass@$k$, bỏ phiếu và chọn bằng bộ chấm. Hãy báo thêm tỉ lệ câu hỏng, lý do dừng, độ dài, độ trễ và tổng số token: nhờ chúng, người đọc thấy được điểm tăng vì mô hình tốt hơn hay vì ngân sách lớn hơn. Và đừng chỉnh bộ sinh ngay trên tập kiểm tra cuối. Chọn trên tập dev rồi khóa lại.

## SD8.7 | Bản ghi nhỏ nhất vẫn còn có ích

Mỗi mục ở trên đều đòi ghi thêm một thứ. Gom lại, danh sách tối thiểu của ta là:

- token của prompt và phần sinh ra, ở dạng ID chứ đừng chỉ lưu văn bản;
- mã phiên bản của mô hình, tokenizer, khuôn mẫu;
- các phép nắn theo đúng thứ tự, cùng tham số;
- lý do dừng;
- seed và cách dùng số ngẫu nhiên;
- một dòng nói rõ mỗi điểm số nghĩa là gì.

Nếu dùng beam hay speculative decoding, thêm nhánh cha hoặc độ dài phần nháp được nhận, và phân biệt token đã chạy qua mô hình với token mới bốc.

Lab dưới đây dựng lại ba phép tính của bài: phần chênh $-\log Z_S$, token C bị mất, và pass@2 theo nhóm con. Trước khi dùng một log-xác suất hay một con số pass@$k$ để kết luận điều gì, hãy tự hỏi: mẫu số là phân phối nào, và kết quả nào đang được chấm?

[[24 code]]
.title SD8 · Hai log-xác suất và một token bị mất
.prompt Tính tay $\log q(A)-\log\pi(A)$ khi giữ hai token đầu, rồi so với $-\log0{,}9$. Sau đó tính pass@2 khi có $c=2$ câu đúng trong 5 câu, và kiểm tra lại bằng hàm `subset_pass`.
.explain Dòng về token C là dòng đáng đọc nhất: kỳ vọng dưới $\pi$ là $1/10$, còn mọi mẫu từ phân phối đã cắt đều cho 0. Không phép nhân trọng số nào sửa được chuyện ấy.
[[/]]

[[25 summary]]
.items
- Khi bạn cắt rồi chia lại, log-xác suất của token được giữ tăng thêm đúng $-\log Z_S$. Phải ghi rõ mỗi con số là trước hay sau bước này.
- Token mà phân phối sinh mẫu không bao giờ bốc thì không trọng số nào khôi phục được.
- Cách nắn, luật dừng, số ngẫu nhiên, nghĩa của điểm số và ngân sách đều là một phần của kết quả đánh giá.
[[/]]

[[26 reflist]]
[[/]]

Ba mục cuối đi sâu vào ba tình huống hay làm người ta nhầm trong huấn luyện thật. Nếu muốn nhìn lại nền tảng, [IT9](lesson:it-measurement) phân biệt tổng chính xác, độ bất ngờ của một mẫu, histogram và các đại lượng của hỗn hợp; [IT4](lesson:it-relative-entropy) nối vùng phủ với các chặn trên xác suất của sự kiện.

## SD8.8 | Hai loại bản ghi cho hai mục đích

Chấm một văn bản có sẵn và ghi lại một câu vừa sinh là hai việc khác nhau, nên cần hai loại bản ghi. Khi chấm văn bản có sẵn, bạn cần log-xác suất của **mô hình** cho các token thật, cùng với cửa sổ ngữ cảnh. Khi ghi rollout, bạn cần log-xác suất của **phân phối đã sinh**, checkpoint, tiền tố và luật dừng.

Với $p=(0{,}6;\,0{,}3;\,0{,}1)$ và top-k bằng 2, phân phối sinh là $(2/3;\,1/3;\,0)$. Lấy $\log0{,}6$ làm log-xác suất hành động trong RL là sai. Chiều ngược lại, lấy $\log(2/3)$ để tính perplexity của mô hình gốc cũng sai: bạn đang đo phân phối đã cắt, đẹp lên ở token được giữ và vô hạn ngay khi gặp một token bị cắt.

Hãy ghi cả hai con số cạnh nhau, kèm tên phân phối. Trước khi dùng importance sampling, kiểm tra vùng phủ ở mọi tiền tố đã đi qua. [LM2](lesson:lm-likelihood-eval) sẽ nói kỹ về việc chấm mô hình gốc, kể cả trường hợp vài token chỉ dùng làm ngữ cảnh mà không tính điểm.

## SD8.9 | Trộn teacher vào thì ai là người sinh?

Từ đầu bài, mỗi token chỉ có một mô hình sinh ra nó. Trong một số cách chưng cất, ở mỗi token ta bốc từ teacher với xác suất $\lambda$ và từ student với xác suất $1-\lambda$. Ở mục này $q$ là teacher, còn $p$ là student. Token ra đời từ phân phối trộn $\mu=\lambda q+(1-\lambda)p$, nên log-xác suất đúng của nó là $\log\mu$.

Lỗi hay gặp là trộn hai log-xác suất: $\lambda\log q+(1-\lambda)\log p$. Thử với $p(A)=0{,}2$, $q(A)=0{,}8$, $\lambda=1/2$. Trộn xác suất cho $\mu(A)=0{,}5$, tức $\log0{,}5$. Trộn log thì ra $\log\sqrt{0{,}2\times0{,}8}=\log0{,}4$. Bất đẳng thức Jensen ở [M2](lesson:math-ineq) nói trước chiều lệch: trung bình của log không bao giờ vượt log của trung bình, nên cách trộn sai luôn ghi xác suất thấp hơn thật, hoặc cùng lắm là bằng.

Muốn hiệu chỉnh về $p$ sau này, hãy lưu $\lambda$, các phép nắn và phiên bản của cả hai mô hình ở từng tiền tố. Còn nếu ta chọn teacher hay student **một lần cho cả câu**, chuyện phức tạp hơn. Đọc càng nhiều token của câu, ta càng đoán được nó do ai viết, nên trọng số của hai nguồn thay đổi theo tiền tố. [OD2](lesson:od-state-coverage) tách riêng hai cách trộn này.

## SD8.10 | Lệch vì số học hay lệch vì đã cắt?

Khi log-xác suất bên sinh và bên huấn luyện không khớp, bạn sẽ nghi engine tính sai. Hãy khoan: có thể chẳng ai sai cả. Với top-2 của $(0{,}6;\,0{,}3;\,0{,}1)$, xác suất sinh token đầu là $2/3$ còn xác suất gốc là $0{,}6$, dù phép tính của máy chính xác tuyệt đối.

Vì vậy nên giữ hai con số cho hai việc. Để tìm lỗi số học, so điểm **gốc** của bên sinh với điểm gốc của bên huấn luyện, cùng checkpoint, cùng cách chấm. Để làm importance sampling, dùng xác suất **sau khi nắn**. Lấy tỉ số giữa điểm gốc bên này và điểm đã nắn bên kia là trộn hai nguyên nhân vào một con số, không tách ra được nữa.

[TM1](lesson:tm-policy-laws) thêm một lớp nữa, khi checkpoint sinh rollout khác checkpoint đang làm mốc. [TM3](lesson:tm-system-audit) dùng một bộ dữ liệu phát lại cố định để tách từng nguyên nhân.

[[37 quiz]]
.qs
Q: Mô hình gốc cho token A xác suất $0{,}6$. Top-2 giữ lại tổng khối lượng $0{,}9$. Token A thật sự được bốc với xác suất bao nhiêu?
A) $0{,}6$
B) $0{,}9$
C) $1$
*D) $2/3$
E: Sau khi cắt phải chia lại: $0{,}6/0{,}9=2/3$. Log-xác suất cũng phải đổi theo, tăng thêm $-\log0{,}9$.

Q: Phân phối sinh mẫu có $q(C)=0$, còn đích có $\pi(C)=0{,}1$. Nhân trọng số cho các mẫu từ $q$ có ước lượng được xác suất gặp C không?
*A) Không, vì C nằm ngoài vùng phủ của $q$
B) Có, nếu chạy đủ nhiều seed
C) Có, nếu đã lưu logit của các mẫu
D) Không cần, vì dưới $\pi$ kết quả cũng bằng 0
E: Mọi mẫu từ $q$ đều cho giá trị 0, nên trung bình có trọng số vẫn là 0, trong khi đáp án đúng là $0{,}1$.

Q: Có bắt buộc phải dùng greedy khi báo cáo pass@1 không?
A) Có
*B) Không, nhưng phải nói rõ đã sinh bằng cách nào
C) Chỉ khi dùng beam search
D) Chỉ khi temperature bằng 0
E: Pass@1 chỉ nói rằng mỗi đề được tính một câu trả lời. Greedy và lấy mẫu có thể cho hai con số khác nhau, nên thiếu thông tin này thì không so được.

Q: Sinh 5 câu, 1 câu đúng. Ước lượng pass@2 theo nhóm con là bao nhiêu?
A) $0{,}2$
B) $0{,}8$
*C) $0{,}4$
D) $1$
E: Trong 10 cặp có 6 cặp toàn câu sai, nên $1-6/10=0{,}4$. Số $0{,}2$ là pass@1.

[[/]]
