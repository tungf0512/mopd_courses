@lesson lm-objective-variants | LM4 | Biến Thể Mục Tiêu Pretraining: Fill-in-the-Middle & Multi-Token Prediction
@sig meaning.h3.p.p.anim.h3.p.p.formula.p.p.h3.ul.h3.p.formula.p.p.h3.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Điền vào giữa và đoán xa hơn: hai cách đổi mục tiêu pretraining
@short
Điền vào giữa, đoán nhiều token
@lede
Con trỏ của bạn nằm giữa file mã, phía trên và phía dưới đều đã có chữ. Một mô hình chỉ biết viết từ trái sang phải thì làm sao đọc được phần phía dưới? Câu trả lời khéo tới mức gần như không phải sửa mô hình.
@studio
- Giải thích fill-in-the-middle cho một bạn chưa học máy, bằng việc điền câu còn thiếu giữa hai đoạn văn.
- Với ví dụ XOR ba bit, tự tính độ bất định ở từng bước theo cả hai thứ tự. Tổng có đổi không, và phần khó nằm ở đâu?
- Thiết kế thí nghiệm bốn nhóm: có hoặc không có FIM, có hoặc không có MTP. Chọn chỉ số riêng cho viết tiếp, điền giữa và tốc độ sinh.
@body

[[0 meaning]]
.why Mục tiêu "đoán token kế tiếp" đơn giản và rất mạnh, nhưng không phải lựa chọn duy nhất. Bài này xét hai thay đổi nhỏ, để bạn biết mỗi thay đổi dạy thêm kỹ năng gì, tốn gì, và chỗ nào dễ bị hiểu nhầm là có lợi.
.learn
- Dùng quy tắc chuỗi để giải thích vì sao đảo thứ tự tài liệu vẫn hợp lệ.
- Chỉ ra điều mà các đầu dự đoán độc lập không thể biểu diễn.
- Tách hai loại lợi ích: biểu diễn tốt hơn và sinh nhanh hơn.
.pre LM1 về token nào được chấm, LM2 về perplexity, IT2 về entropy có điều kiện và thông tin tương hỗ, SD7 về luật chấp nhận bản nháp.
.next N5 để tự xây một GPT, S2 về suy luận nhanh, D6 gặp lại chuyện đoán nhiều vị trí cùng lúc.
[[/]]

## LM4.1 | Đoán token kế tiếp không phải bài toán duy nhất

Mô hình ngôn ngữ học bằng cách đọc từ trái sang phải và đoán chữ kế tiếp. Với việc viết tiếp một câu chuyện, vậy là đủ. Nhưng khi bạn sửa mã, con trỏ thường nằm giữa file. Đoạn cần viết phải nối được với phần trên lẫn phần dưới, mà mô hình quen đọc từ trái sang phải thì không có chỗ nào để nhìn phần dưới.

Bài này xét hai cách đổi mục tiêu pretraining. **Fill-in-the-middle** (FIM) xếp lại thứ tự văn bản để xử lý đúng tình huống này. **Multi-token prediction** (MTP) bắt mô hình đoán xa hơn một bước. Cả hai gần như giữ nguyên kiến trúc, nên câu hỏi cho mỗi cách là: mô hình học thêm được gì, và ta phải trả giá gì?

[[4 anim]]
% scene=fim id=anim-lm-objective-variants-1
.lens Ba mảnh mã đổi chỗ cho nhau, còn mô hình vẫn viết từ trái sang phải như cũ.
[[/]]

## LM4.2 | FIM: đảo tài liệu, giữ nguyên mô hình

Mẹo ở đây là nếu mô hình chỉ nhìn được bên trái, ta đem phần dưới đặt sang bên trái. Cắt tài liệu tại hai điểm ngẫu nhiên thành đoạn đầu, đoạn giữa và đoạn cuối. Rồi xếp lại, chen vào các token đánh dấu: `<PRE> prefix <SUF> suffix <MID> middle <EOT>`. Ba dấu đầu báo sắp tới đoạn nào, còn `<EOT>` báo đã viết xong. Huấn luyện đoán token kế tiếp như thường. Khi viết tới đoạn giữa, mô hình đã đọc cả hai đầu.

Đảo lộn tài liệu như vậy nghe như phá hỏng dữ liệu, nhưng về xác suất thì vẫn hợp lệ. Quy tắc chuỗi bạn vẫn dùng để tách câu thành từng token cho phép khai triển xác suất chung theo thứ tự nào cũng được, trái sang phải chỉ là một lựa chọn. Gọi $p$, $m$, $s$ là đoạn đầu, giữa và cuối:

[[8 formula]]
% công thức (giữ nguyên): P(p,m,s)=P(p)\,P(m\mid p)\,P(s\mid p,m)=P(p)\,P(s\mid p)\,P(m\mid p,s)
.cap Hai cách viết cùng một xác suất. Cách bên phải chứa đúng thứ ta cần: đoán đoạn giữa khi đã biết hai đầu.
[[/]]

Vậy nếu xác suất chung không đổi, mô hình học thêm được gì? Ba đồng xu ở [IT2](lesson:it-dependence) đủ để trả lời. $X_1$ và $X_2$ là hai đồng xu cân bằng, tung độc lập, còn $X_3=X_1\oplus X_2$ (XOR: bằng 1 khi hai bit khác nhau). Ta đo xem ở mỗi bước mô hình còn mơ hồ bao nhiêu bit.

Đọc từ trái sang phải, $X_1$ là một đồng xu nên tốn 1 bit, $X_2$ cũng 1 bit. Biết cả hai thì $X_3$ chắc chắn, 0 bit. Giờ coi $X_2$ là đoạn giữa và đọc theo thứ tự $X_1$, $X_3$, $X_2$. $X_1$ vẫn là 1 bit. Chỉ biết $X_1$ thì $X_3$ vẫn như một đồng xu cân bằng, vì nó còn tùy vào $X_2$ mà ta chưa thấy: 1 bit. Biết cả hai thì $X_2$ được xác định hoàn toàn, 0 bit.

Tổng vẫn là 2 bit, nhưng bài tập đã khác. Theo thứ tự đầu, mô hình tập suy ra $X_3$ từ hai bit đứng trước. Theo thứ tự sau, nó tập suy ra $X_2$ từ **hai phía**. Lượng thông tin không đổi, kỹ năng được luyện thì đổi.

Cái giá trực tiếp khá nhỏ: ba token đánh dấu đoạn trong một tài liệu 1000 token là $0{,}3\%$. Bavarian và cộng sự còn báo cáo rằng trong các thí nghiệm của họ, trộn FIM vào pretraining không làm giảm đáng kể khả năng viết từ trái sang phải. Điều này phải đo mới biết. Quy tắc chuỗi chỉ nói hai thứ tự cùng mô tả một phân phối, không nói một mạng có sức chứa hữu hạn sẽ học cả hai tốt như nhau.

## LM4.3 | Ba lỗi hay gặp với FIM

Ý tưởng gọn như vậy, nhưng khi làm thật có ba chỗ dễ vấp.

- **Chỉ cắt ở ranh giới token.** Người dùng đặt con trỏ ở bất kỳ đâu, kể cả giữa một từ. Nếu lúc huấn luyện ta luôn cắt đúng ranh giới token, mô hình sẽ lạ lẫm với những mảnh từ dở dang khi dùng thật. Vì vậy nên cắt theo ký tự, rồi mới tách token từng đoạn.
- **Không biết dừng.** Mô hình viết xong đoạn giữa rồi viết luôn lại cả đoạn cuối. Token kết thúc phải được tính loss, và khi đánh giá phải xem chỗ nối với đoạn cuối có khớp không.
- **Chấm nhầm bài.** Perplexity trên tài liệu đã đảo và perplexity trên tài liệu bình thường đo hai việc khác nhau, nên đừng đặt cạnh nhau. Hãy chấm riêng việc điền giữa và việc viết tiếp.

## LM4.4 | MTP: bắt mô hình nhìn xa hơn

FIM đổi thứ tự đọc. MTP để nguyên thứ tự, nhưng hỏi thêm. Tại vị trí $t$, mô hình có trạng thái $h_t$, vector tóm tắt mọi thứ nó đã đọc. Bình thường ta chỉ hỏi: token kế tiếp là gì? Giờ ta gắn thêm vài đầu dự đoán và hỏi luôn token ở $t+2$, $t+3$, rồi cộng các loss ấy với một trọng số nhỏ $\lambda$. Hy vọng là để trả lời được, biểu diễn $h_t$ phải mang thông tin về cả đoạn sắp tới.

[[15 formula]]
% công thức (giữ nguyên): \mathcal L=\mathcal L_1+\lambda\sum_{k=2}^{K}\mathcal L_k,\qquad \mathcal L_k=-\log q_k(x_{t+k}\mid h_t)
.cap Số hạng đầu là loss quen thuộc. Mỗi số hạng sau là loss của một đầu nhìn xa thêm một bước.
[[/]]

Có một giới hạn rất dễ bỏ qua. Giả sử đoạn kế tiếp là "AB" hoặc "CD", mỗi khả năng $1/2$. Đầu thứ nhất học được: A hoặc C, mỗi thứ $1/2$. Đầu thứ hai học được: B hoặc D, mỗi thứ $1/2$. Xét riêng, cả hai đều đúng hoàn toàn. Nhưng nếu để hai đầu tự bốc độc lập, một nửa số lần bạn sẽ nhận "AD" hoặc "CB", những cặp không bao giờ có trong dữ liệu. Hai đầu không nói chuyện với nhau, nên không biết phải đi thành cặp.

:::slow Cả hai đầu đều đúng, sao ghép lại thành sai?
An và Bình hẹn trưa nay cùng ăn phở hoặc cùng ăn cơm, một đồng xu chung quyết định. Hỏi riêng An: "một nửa khả năng tôi ăn phở". Hỏi riêng Bình cũng vậy. Hai câu đều đúng. Nhưng nếu mỗi bạn về nhà tự tung đồng xu của mình, một nửa số trưa họ sẽ ngồi ở hai quán khác nhau. Đồng xu *chung* là thứ bị mất khi ta chỉ giữ hai câu trả lời riêng.
:::

Ta đo được phần mất mát này. Cặp "AB" có xác suất thật $1/2$, còn hai đầu độc lập chỉ cho nó $1/2\times1/2=1/4$, nên log-tỉ số là $\ln2$. Cặp "CD" cũng vậy. Lấy trung bình theo phân phối thật, KL giữa phân phối thật và tích của hai đầu là $\ln2\approx0{,}693$ nat. IT2 đã đặt tên cho đúng KL này: thông tin tương hỗ giữa hai token.

Có hai cách xử lý. Gloeckle và cộng sự dùng các đầu song song chủ yếu để có biểu diễn tốt hơn; khi cần sinh nhanh, họ coi chúng là bản nháp để đầu chính kiểm tra lại. DeepSeek-V3 thì nối các module theo thứ tự: module sau nhận thêm embedding của token đứng ngay trước vị trí nó phải đoán. Trong ví dụ trên, khi biết token đầu là A, module sau chắc chắn đáp B, không còn gì bất định.

:::far Diffusion LLM vấp đúng chỗ này
Masked diffusion sinh văn bản bằng cách bắt đầu từ một dãy ô bị che rồi lộ dần nhiều ô cùng lúc. Các ô lộ chung một lượt cũng được chọn độc lập, y như các đầu MTP song song. [D6](lesson:d-masked-sampling) dùng lại chính ví dụ "AB" và "CD" và cũng đo phần sai bằng KL giữa phân phối chung và tích. Cách chữa ở đó khác một chút: lộ từng phần cho ô sau thấy ô trước, hoặc che lại một ô rồi đoán lần nữa.
:::

## LM4.5 | Đổi các đầu phụ thành tốc độ

Các đầu phụ còn giúp ích lúc sinh. Cho một đầu phụ viết nháp một token, rồi đầu chính kiểm tra nó ngay trong lượt chạy kế tiếp. Mỗi lượt luôn được một token từ đầu chính, cộng thêm token nháp nếu nó được chấp nhận với xác suất $\alpha$. Trung bình là $1+\alpha$ token, tức $1{,}8$ token khi $\alpha=0{,}8$.

Con số ấy là mức trần, chưa trừ chi phí của đầu phụ và việc quản lý cache. Và nếu bạn muốn đầu ra vẫn tuân đúng phân phối của đầu chính, hãy dùng luật chấp nhận trong [SD7](lesson:sd-speculation). Ở đó đầu phụ giữ vai phân phối nháp $P$, đầu chính giữ vai phân phối đích $Q$. Chỉ so xem hai token có giống nhau không thì chưa đủ khi bạn đang lấy mẫu.

## LM4.6 | Một mục tiêu phụ có đáng không?

Muốn trả lời, hãy so với một mô hình nền có cùng số token, cùng giờ máy và cùng tokenizer. Đừng so tổng loss: ta đã cộng thêm số hạng nên con số ấy không còn cùng nghĩa. Hãy tách riêng loss của đầu chính ra mà so. Thử vài giá trị $\lambda$, vì quá nhỏ thì chẳng có tác dụng, quá lớn thì các đầu phụ giành mất sức chứa của đầu chính.

Rồi tách hai loại lợi ích bằng một phép thử đơn giản. **Bỏ** đầu phụ lúc suy luận mà chất lượng vẫn cao hơn mô hình nền: biểu diễn đã tốt lên. **Giữ** đầu phụ và mô hình sinh nhanh hơn: đó là lợi ích về giải mã. Một phương pháp có thể đạt điều này mà không đạt điều kia, nên khi đọc một bài báo, hãy tìm xem họ đang nói về loại nào.

[[22 code]]
.title LM4 · Ba bit XOR và hai đầu không nói chuyện
.prompt Viết trước độ bất định từng bước cho hai thứ tự $(X_1,X_2,X_3)$ và $(X_1,X_3,X_2)$, rồi so với mã. Sau đó đổi `pairs` thành bốn cặp AB, AD, CB, CD, mỗi cặp $0{,}25$ (nhớ bỏ dòng `assert` cuối): KL giữa phân phối thật và hai đầu giờ bằng bao nhiêu, vì sao?
.explain Hàm `step_entropies` tính entropy có điều kiện bằng cách lấy hiệu entropy trước và sau khi đọc thêm một biến. Phần sau cộng xác suất của các cặp không tồn tại khi hai đầu bốc độc lập.
[[/]]

[[23 conceptlab]]
% model=masking id=clab-lm-objective-variants
.lens Nhiều mục tiêu huấn luyện chỉ khác nhau ở hai lựa chọn: token nào được tính loss, và token nào được nhìn thấy. Thử tắt mở từng thứ.
[[/]]

[[24 summary]]
.items
- FIM đổi thứ tự dự đoán chứ không đổi tổng thông tin. Nhờ vậy mô hình được tập dùng ngữ cảnh cả hai phía.
- Các đầu MTP độc lập có thể ghép ra những cặp token không hề tồn tại. Nối các module theo thứ tự thì tránh được.
- Bỏ đầu phụ mà chất lượng vẫn tăng là nhờ biểu diễn. Giữ đầu phụ để sinh nhanh là nhờ giải mã.
[[/]]

[[25 reflist]]
[[/]]

[[26 quiz]]
.qs
Q: FIM thay đổi điều gì khi tính xác suất của một tài liệu?
A) Tổng lượng thông tin tăng lên
*B) Thứ tự khai triển, còn xác suất chung vẫn vậy
C) Mô hình phải trở thành encoder hai chiều
D) Quy tắc dây chuyền không còn dùng được
E: Quy tắc dây chuyền đúng với mọi thứ tự. Ta chỉ chọn thứ tự nào để mô hình được tập đoán đoạn giữa khi biết hai đầu.

Q: $X_3=X_1\oplus X_2$. Khi đã biết $X_1$ và $X_3$, còn bao nhiêu bit bất định về $X_2$?
*A) $0$
B) $0{,}5$
C) $1$
D) $2$
E: Hai bit kia xác định $X_2$ hoàn toàn: $X_2=X_1\oplus X_3$.

Q: Khi tạo dữ liệu FIM, nếu chỉ cắt ở ranh giới token thì gặp vấn đề gì?
A) Số tham số tăng lên
B) Không huấn luyện causal được nữa
*C) Mô hình không quen với con trỏ nằm giữa một từ
D) Token kết thúc bị mất
E: Người dùng đặt con trỏ ở bất kỳ ký tự nào. Mô hình chỉ thấy các vết cắt gọn gàng thì sẽ lúng túng với từ dở dang.

Q: Đoạn kế tiếp là "AB" hoặc "CD", mỗi khả năng $1/2$. Hai đầu bốc độc lập thì ra một cặp sai với xác suất bao nhiêu?
A) $0$
B) $1/4$
C) $1$
*D) $1/2$
E: "AD" và "CB" mỗi cặp có xác suất $1/2\times1/2=1/4$, cộng lại là $1/2$.

Q: Các module MTP nối tuần tự khác các đầu song song ở điểm nào?
A) Chúng không cần loss
*B) Chúng nhận thêm token đứng ngay trước vị trí cần đoán
C) Chúng luôn nhanh gấp đôi
D) Chúng thay thế đầu chính
E: Biết token đứng trước, module sau mới biết phải đi thành cặp nào. Các đầu song song thiếu đúng thông tin này.

Q: Mỗi lượt nháp một token, được chấp nhận với xác suất $0{,}8$. Trung bình mỗi lượt sinh được bao nhiêu token?
A) $0{,}8$
B) $1{,}25$
*C) $1{,}8$
D) $2$
E: Luôn có một token từ đầu chính, cộng token nháp với xác suất $0{,}8$, nên trung bình là $1+0{,}8$.

[[/]]
