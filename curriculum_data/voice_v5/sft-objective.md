@lesson sft-objective | SF1 | SFT từ Likelihood tới Gradient: Teacher Forcing, Masked CE & Prompt Context
@sig frameworkmap.meaning.h3.p.p.formula.p.anim.conceptlab.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.summary.reflist.p.p.h3.p.p.quiz
@title
SFT thật sự tối ưu điều gì?
@short
Loss và gradient của SFT
@lede
Loss giảm đều đặn, mọi thứ trông ổn, vậy mà mô hình không biết dừng khi trả lời xong. Hóa ra mặt nạ lệch đúng một ô. Để bắt được lỗi như thế, ta cần biết chính xác SFT đang chấm token nào và gradient đi về đâu.
@studio
- Giải thích cho một bạn mới học: vì sao lúc huấn luyện ta đút sẵn câu trả lời mẫu cho mô hình đọc, và khi dùng thật thì có gì khác đi?
- Tự suy đạo hàm của cross-entropy theo logit, rồi dùng ví dụ $z=wu$ để chỉ ra phần câu hỏi vẫn nhận gradient dù loss ở đó đã bị che.
- Mở mã SFT bạn đang dùng và trả lời năm câu: chấm những token nào, có chấm token kết thúc không, ai dịch nhãn đi một ô, chia cho mẫu số nào, và sẽ đo chất lượng câu trả lời bằng cách gì?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Lỗi ở mặt nạ hay phép dịch nhãn hiếm khi làm chương trình dừng. Mô hình vẫn học, loss vẫn giảm, chỉ là nó học một mục tiêu khác. Bài này giúp bạn viết ra được mục tiêu ấy và lần theo gradient của nó.
.learn
- Viết loss của một câu trả lời khi biết câu hỏi, kể cả token kết thúc.
- Phân biệt việc đút sẵn đáp án lúc học với việc mô hình tự sinh lúc dùng.
- Tính gradient của cross-entropy và chỉ ra đường nó chảy về phần câu hỏi.
- Dịch nhãn và mặt nạ đúng một lần, không thừa không thiếu.
.pre B4 về SFT, F8 về đoán token tiếp theo, B7 và TF1 về mô hình ngôn ngữ và Transformer, F2 về likelihood.
.next SF2 về dữ liệu và khuôn hội thoại, SF3 về ghép chuỗi và mẫu số, SF4 về adapter.
[[/]]

## SF1.1 | Cho câu hỏi, học câu trả lời

[B4](lesson:b-sft) đã kể SFT dùng để làm gì, còn [F8](lesson:g1-sampling) đã kể mô hình đoán từng token ra sao. Giờ ta ghép hai câu chuyện lại. Có một câu hỏi $x$ và một câu trả lời mẫu $y=(y_1,\dots,y_T)$, trong đó token cuối là dấu hiệu "tôi nói xong rồi" (EOS, hoặc token kết thúc lượt). Ta muốn mô hình cho câu trả lời mẫu này xác suất cao.

Mô hình sinh từng token một, mỗi token dựa trên câu hỏi và những gì đã viết trước đó. Xác suất cả câu vì thế là tích của các xác suất nhỏ. Lấy logarit thì tích thành tổng, đổi dấu thì thành loss:

[[5 formula]]
% công thức (giữ nguyên): -\log p_\theta(y|x)=-\sum_{t=1}^T\log p_\theta(y_t|x,y_{<t})
.cap Loss của cả câu trả lời bằng tổng loss của từng token, mỗi token được đoán khi đã biết câu hỏi và phần trả lời đứng trước nó.
[[/]]

Tổng này sau đó còn được chia cho số token, số câu hay số batch. Chia kiểu nào là một quyết định riêng, và [SF3](lesson:sft-packing) dành cả bài cho nó.

Hai chi tiết đáng dừng lại. Thứ nhất, nếu bạn quên chấm token kết thúc, mô hình chỉ học cách viết tiếp chứ không học lúc nào nên dừng. Thứ hai, một cuộc hội thoại nhiều lượt chứa nhiều câu trả lời của trợ lý, xen giữa là lời người dùng và kết quả công cụ. Hãy nói rõ những đoạn nào được chấm. Trong bài này ta xét SFT cho chat với mô hình nhân quả và chỉ chấm phần trợ lý, tuy SFT nói chung có thể chọn khác.

[[7 anim]]
% scene=shift id=anim-sft-objective-1
.lens Mỗi nhãn lùi một ô so với đầu vào, còn phần câu hỏi thì bị che. Nhãn đầu tiên được chấm nằm ở vị trí nào?
[[/]]

[[8 conceptlab]]
% model=reduction id=sft-objective-lab-1
.lens Giữ nguyên loss trung bình của từng câu rồi đổi số token được chấm. Hai kiểu lấy trung bình bắt đầu lệch nhau từ lúc nào?
[[/]]

## SF1.2 | Đút sẵn đáp án khi học

Khi học, mô hình đoán token thứ năm thì bốn token trước đó lấy ở đâu? Lấy từ câu trả lời mẫu, dù mô hình có đoán sai bốn token ấy. Cách này gọi là *teacher forcing*. Vì toàn bộ câu mẫu đã biết trước, một lượt chạy tính được logit ở mọi vị trí cùng lúc, và mặt nạ nhân quả lo việc không cho vị trí nào nhìn trộm tương lai.

Cũng vì các token đều đã có sẵn, ta lấy đạo hàm thẳng qua log-softmax. Không có bước lấy mẫu ngẫu nhiên nào nằm giữa đường, nên không cần tới những mẹo như REINFORCE.

Khi đem ra dùng thì khác. Lúc này phần đứng trước do chính mô hình viết. Nếu nó lỡ viết sai một chỗ, nó rơi vào một ngữ cảnh chưa từng gặp trong dữ liệu, và lỗi có thể kéo theo lỗi. Đây là chỗ hay bị hiểu nhầm: gradient của teacher forcing hoàn toàn đúng cho mục tiêu "cho câu mẫu xác suất cao". Vấn đề nằm ở chỗ mục tiêu ấy chưa bao gồm những ngữ cảnh do mô hình tự tạo ra. Thu dữ liệu từ chính mô hình giúp phủ thêm các ngữ cảnh đó, đổi lại bạn phải có nhãn mới cho chúng và tốn thêm chi phí.

## SF1.3 | Gradient của cross-entropy: xác suất trừ đáp án

Tại một vị trí, mô hình cho ra vector logit $z$, softmax biến nó thành xác suất $p$, và đáp án là token $k$. Loss là $\ell=\log\sum_j e^{z_j}-z_k$. Đạo hàm của số hạng đầu theo $z_j$ đúng bằng $p_j$, còn số hạng sau chỉ đóng góp khi $j=k$. Kết quả gọn tới bất ngờ:

[[14 formula]]
% công thức (giữ nguyên): \frac{\partial\ell}{\partial z_j}=p_j-\mathbf1[j=k]
.cap Xác suất mô hình đang cho, trừ đi 1 ở đúng vị trí của đáp án.
[[/]]

Lấy logit $[0;\ln2;0]$. Softmax cho $[1/4;\,1/2;\,1/4]$. Nếu đáp án là token ở giữa, loss bằng $\ln2$ và gradient là $[1/4;\,-1/2;\,1/4]$. Đi ngược gradient, logit của đáp án được nâng lên, hai logit kia bị hạ xuống, và ba con số cộng lại bằng 0. Khi cập nhật thật, mọi vị trí dùng chung tham số nên xác suất không thay đổi độc lập từng cái như trên giấy.

Giờ thêm mặt nạ $m_t\in\{0,1\}$ và chia cho mẫu số $C>0$ cố định của cả batch. Gradient ở vị trí $t$ được nhân thêm $m_t/C$. Vị trí bị che có $m_t=0$, nên hàng logit ở đó không nhận gradient trực tiếp. Có phải vậy là phần câu hỏi hoàn toàn đứng ngoài việc học?

## SF1.4 | Che loss ở câu hỏi, gradient vẫn tới câu hỏi

Ta thử với một mô hình nhỏ hết cỡ. Biểu diễn của câu hỏi là một số $u$. Ở vị trí trả lời, mô hình tính $z=wu$ và phải chọn giữa hai đáp án, trong đó đáp án đúng ứng với $z$ lớn. Loss là $\operatorname{softplus}(-z)$. Phần câu hỏi không có loss nào cả.

Đạo hàm theo $u$ bằng $-w\,\sigma(-z)$. Với $u=w=1$, nó bằng khoảng $-0{,}2689$, rõ ràng khác 0. Lý do đơn giản: muốn trả lời đúng hơn thì hiểu câu hỏi tốt hơn cũng là một cách, và gradient tìm ra cách đó. Trong Transformer thật, đường này đi qua attention, từ vị trí trả lời ngược về các vị trí của câu hỏi.

Đây là quy tắc chuỗi trên một ví dụ tí hon, nên đừng suy ra embedding nào của câu hỏi cũng đổi sau mỗi bước. Có một trường hợp gần giống sẽ gặp ở [SF4](lesson:sft-adapters): khi đóng băng trọng số gốc để học adapter, trọng số ấy không thay đổi, nhưng gradient vẫn phải *đi xuyên qua* chúng để tới các adapter ở lớp dưới.

## SF1.5 | Lỗi lệch một ô

Lỗi này đáng sợ vì nó im lặng. Lấy chuỗi `[BOS, U, A, EOT]`, trong đó `U` là lời người dùng, `A` là câu trả lời, `EOT` là token kết thúc lượt. Ta muốn chấm `A` và `EOT`, nên đánh dấu `[0, 0, 1, 1]`.

Mô hình nhân quả đọc token này để đoán token kế tiếp, nên đầu vào là `ids[:-1]` và nhãn là `ids[1:]`. Mặt nạ phải đi theo *nhãn*, tức `raw_mask[1:]`, bằng `[0, 1, 1]`. Đọc lại cho chắc: logit ở `U` đoán `A`, được chấm; logit ở `A` đoán `EOT`, được chấm.

Nếu lỡ cắt đầu kia, `raw_mask[:-1]` cho `[0, 0, 1]`. Kích thước vẫn khớp, chương trình vẫn chạy, nhưng token `A` đầu tiên của câu trả lời biến mất khỏi loss. Nhìn kích thước tensor sẽ không bao giờ phát hiện ra.

Nhiều thư viện tự dịch nhãn bên trong. Khi đó bạn để nhãn thẳng hàng với `input_ids` và đánh dấu chỗ không học bằng giá trị bỏ qua. Dịch thêm lần nữa ở phần chuẩn bị dữ liệu là thành lệch hai ô. Cũng tương tự, hàm cross-entropy có sẵn thường nhận logit và tự lo log-softmax, nên đừng đưa cho nó xác suất đã qua softmax.

## SF1.6 | Loss giảm thì mô hình tốt lên ở điểm nào?

Loss huấn luyện giảm chỉ cho biết mô hình tái tạo câu mẫu giỏi hơn. Nó có thể đang học định dạng, học kiến thức, tìm được đường tắt, hoặc học thuộc. Và nếu câu mẫu sai, mô hình được thưởng vì chép lại cái sai ấy. Bạn sẽ nghe câu "SFT chỉ dạy phong cách": đó là kết luận từ vài nghiên cứu cụ thể, và có thể khác đi khi dữ liệu, mô hình hay ngân sách khác đi.

Loss còn khắt khe theo kiểu của nó. Một câu trả lời hay nhưng diễn đạt khác câu mẫu vẫn bị chấm thấp. Vì thế loss kiểm định rất tiện để phát hiện học chưa tới hay học quá tay, miễn là bộ tách token, mặt nạ và dữ liệu giữ nguyên. Còn chất lượng câu trả lời thì phải cho mô hình trả lời prompt mới rồi chấm riêng. Đọc vài mẫu lấy từ tập huấn luyện thấy trôi chảy thì chưa đủ để chọn checkpoint. [SF2](lesson:sft-data) và SF4 sẽ dựng cách đánh giá cụ thể.

## SF1.7 | Tự kiểm tra từng hàng

Trước khi mở lab, hãy kẻ một bảng cho chuỗi bốn token ở trên. Mỗi hàng ghi: đọc tới token nào, phải đoán token nào, có bị chấm không, và lúc đoán mô hình đã biết những gì. Ba hàng ấy chứa gần như toàn bộ bài học. Sau đó vẽ thêm một mũi tên gradient đi từ câu trả lời về câu hỏi. Lab kiểm tra lại ba thứ bạn vừa làm: gradient của cross-entropy, phép dịch nhãn, và ví dụ $z=wu$.

[[27 code]]
.title SF1 · Cross-entropy, phép dịch nhãn và gradient về câu hỏi
.prompt Tính trên giấy gradient với logit $[0;\ln2;0]$, viết ra đầu vào, nhãn và mặt nạ của chuỗi bốn token, rồi tính đạo hàm theo $u$ khi $u=w=1$. Sau đó thử đánh dấu cả token của người dùng và đoán mặt nạ mới.
.explain Mã in ra gradient $[0{,}25;\,-0{,}5;\,0{,}25]$, mặt nạ nhãn `[0, 1, 1]` và đạo hàm $-0{,}2689$ theo $u$. Con số cuối là bằng chứng nhỏ cho điều quan trọng nhất của bài: câu hỏi không bị chấm mà vẫn nhận gradient. Các công thức đạo hàm được viết thẳng ra, không gọi thư viện nào.
[[/]]

[[28 summary]]
.items
- Teacher forcing cho mô hình đọc sẵn câu mẫu, nhờ đó tính được likelihood và gradient một cách trực tiếp, không cần lấy mẫu.
- Che loss ở câu hỏi chỉ bỏ phần chấm điểm trực tiếp. Gradient từ câu trả lời vẫn chảy về câu hỏi qua ngữ cảnh.
- Token kết thúc, mặt nạ, phép dịch nhãn và mẫu số cùng quyết định mục tiêu thật sự. Sai một trong bốn, loss vẫn giảm nhưng mô hình học thứ khác.
[[/]]

[[29 reflist]]
[[/]]

Câu hỏi "khi nào thì dừng" kéo theo nhiều chuyện hơn ta tưởng. [SD1](lesson:sd-sequences) tách phân phối trên các câu khỏi quy tắc dừng, còn [SD8](lesson:sd-protocol) phân biệt likelihood của mô hình với điểm của bộ tìm kiếm và điểm thưởng.

Nếu muốn hiểu vì sao log-loss là thước đo trung thực, và vì sao phải nói rõ tập các khả năng, hãy đọc [IT3](lesson:it-logloss). [IT9](lesson:it-measurement) chỉ ra logit, log-xác suất và cách lấy trung bình khác nhau thế nào trong các API.

## SF1.8 | Student viết phần đầu, teacher đưa đáp án

Từ đầu bài tới giờ, cả ngữ cảnh lẫn đáp án đều lấy từ câu mẫu. Có thể tách hai thứ này ra. Để student tự viết phần đầu, rồi hỏi teacher: "tới đây thì token tiếp theo nên là gì?". Token teacher đưa ra trở thành nhãn. Nếu teacher lấy mẫu theo phân phối $q$ của nó, thì tính trung bình qua nhiều lần hỏi, gradient khớp với cross-entropy giữa $q$ và student tại đúng ngữ cảnh ấy. Phần đầu do student viết chỉ làm ngữ cảnh và không bị chấm, nhưng như ở SF1.4, gradient vẫn chảy qua biểu diễn của nó.

Nếu teacher không dừng ở một token mà viết tiếp cả câu, thì từ token thứ hai trở đi, ngữ cảnh đã có phần của teacher, không còn là nơi student tự đi tới. Khi ghi dữ liệu, hãy đánh dấu token nào được chấm trên ngữ cảnh của student, token nào trên ngữ cảnh do teacher viết tiếp. [OD2](lesson:od-state-coverage) cho một ví dụ về trộn hai loại ngữ cảnh, [OD3](lesson:od-query-design) bàn việc bạn được hỏi teacher những gì thì ước lượng được những gì.

[[35 quiz]]
.qs
Q: Chuỗi là `[BOS, U, A, EOT]`, mặt nạ gốc là `[0, 0, 1, 1]`. Đầu vào là `ids[:-1]`, nhãn là `ids[1:]`. Mặt nạ của nhãn là gì?
*A) `[0, 1, 1]`
B) `[0, 0, 1]`
C) `[1, 1, 0]`
D) `[0, 1, 0]`
>B) Bạn cắt phần tử cuối của mặt nạ, trong khi nhãn bỏ phần tử đầu. Vì thế nhãn `A` rơi vào ô 0 và không được chấm.
>C) Đặt mặt nạ này cạnh nhãn `[U, A, EOT]`: nó chấm lời người dùng và bỏ EOT. Ta cần ngược lại ở hai đầu ấy.
>D) `A` được chấm rồi, còn EOT thì bị bỏ. Mặt nạ gốc đánh dấu cả hai, và thiếu EOT thì mô hình không học được lúc dừng.
E: Mặt nạ đi theo nhãn nên cắt cùng một kiểu với nhãn: `raw_mask[1:]`. Phương án `[0, 0, 1]` là do cắt nhầm đầu kia: kích thước vẫn khớp, nhưng token trả lời đầu tiên mất khỏi loss. Còn `[0, 1, 0]` bỏ quên EOT, nên mô hình không được dạy lúc nào nên dừng.
S: SF1.5

Q: Bạn che hết loss ở phần câu hỏi. Khi lan truyền ngược, biểu diễn của câu hỏi nhận được gì?
A) Không nhận gradient, vì mặt nạ ở đó bằng 0
*B) Vẫn nhận gradient, do loss của câu trả lời truyền về
C) Không nhận gradient, vì mô hình nhân quả không nhìn ngược
D) Chỉ nhận gradient ở những token lặp lại trong câu trả lời
>A) Mặt nạ bằng 0 chỉ xóa loss tại các vị trí ấy. Loss của câu trả lời vẫn phụ thuộc biểu diễn câu hỏi, như $z=wu$ phụ thuộc $u$.
>C) Mặt nạ nhân quả cấm token trước đọc token sau. Câu trả lời đứng sau nên được đọc câu hỏi, và gradient đi ngược theo đúng đường đọc đó.
>D) Đường gradient đi qua attention, không cần chữ trùng nhau. Token nào của câu hỏi được câu trả lời đọc tới thì có thể nhận gradient.
E: Mặt nạ chỉ bỏ phần chấm trực tiếp tại câu hỏi. Câu trả lời đọc câu hỏi qua attention, nên gradient đi ngược đúng đường ấy về câu hỏi. Tính nhân quả chỉ cấm một vị trí nhìn các token đứng sau nó, không cấm gradient chảy từ sau về trước.
S: SF1.4

Q: Logit là $[0;\ln2;0]$, đáp án là token ở giữa. Gradient của cross-entropy theo logit là gì?
A) $[-1/4;1/2;-1/4]$
B) $[1/4;1/2;1/4]$
*C) $[1/4;-1/2;1/4]$
D) $[0;-1/2;0]$
>A) Đây là đáp án trừ xác suất, dấu bị đảo hết. Đó là hướng để đi khi cập nhật, còn gradient là $p$ trừ đáp án.
>B) Bạn dừng ở xác suất sau softmax. Còn phải trừ $1$ ở vị trí đáp án, và khi trừ xong ba số cộng lại bằng 0.
>D) Hai token kia cũng nhận gradient, vì mỗi token góp vào mẫu số của softmax. Thử cộng ba số: gradient đúng phải có tổng bằng 0.
E: Softmax cho $[1/4;1/2;1/4]$, rồi trừ 1 ở vị trí đáp án. Đảo hết dấu là lấy đáp án trừ xác suất, tức hướng cập nhật chứ chưa phải gradient. Hai token còn lại cũng có gradient khác 0, vì muốn nâng đáp án thì phải hạ chúng.
S: SF1.3

Q: Token là rời rạc, vậy mà khi học trên câu mẫu ta không cần REINFORCE để lấy gradient của likelihood. Vì sao?
A) Vì embedding biến token thành vector để đạo hàm đi qua
B) Vì mặt nạ nhân quả chặn gradient đi qua bước lấy mẫu
C) Vì lấy đủ nhiều câu mẫu thì nhiễu của gradient tự mất
*D) Vì token đã cho sẵn, không có bước lấy mẫu nào ở giữa
>A) Embedding đúng là vector, nhưng việc chọn token nào vẫn là một bước nhảy rời rạc. Ở đây ta khỏi đạo hàm qua bước ấy vì không phải chọn gì.
>B) Mặt nạ nhân quả chỉ quy định ai đọc được ai. Trong teacher forcing không có bước lấy mẫu nào để nó phải chặn.
>C) Thêm câu mẫu chỉ làm trung bình ổn định hơn. Ngay với một câu duy nhất, gradient của likelihood đã tính được chính xác.
E: Câu mẫu cố định, nên loss là một hàm trơn của logit và ta đạo hàm thẳng qua log-softmax. REINFORCE chỉ cần khi tham số quyết định token nào được rút ra. Embedding đúng là vector, nhưng ta không hề đạo hàm qua việc chọn token.
S: SF1.2
[[/]]
