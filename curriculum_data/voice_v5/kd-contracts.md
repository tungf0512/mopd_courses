@lesson kd-contracts | KD4 | Từ Student Rollout tới Teacher Scores: Shifting, Masks, Snapshots & Cache
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.h3.p.quiz
@title
Student viết, teacher chấm: làm sao để chấm đúng token?
@short
Teacher chấm đúng token
@lede
Công thức distillation có thể đúng từng ký hiệu mà mô hình vẫn học sai, chỉ vì điểm của teacher bị ghép lệch một ô. Bài này đi theo từng token, từ lúc student viết ra tới lúc teacher chấm xong và điểm được cất vào cache.
@studio
- Lấy một câu trả lời có cả EOS và PAD. Vẽ ba hàng thẳng cột: vị trí dự đoán, token đích, mask. Giải thích từng ô của hàng mask cho một bạn chưa học bài này.
- Tự tính $\log q-\log p$ cho hai token A và EOS trong ví dụ của bài. Vì sao cả hai hệ số cùng dương mà vẫn không mâu thuẫn với việc KL không âm?
- Bạn sắp lưu điểm của teacher để dùng lại trong nhiều vòng. Hãy viết danh sách thông tin phải ghi kèm: teacher phiên bản nào, thấy ngữ cảnh gì, câu do student phiên bản nào viết, khi nào phải chấm lại.
@body

[[0 meaning]]
.why Trước khi nối loss vào trainer, bạn phải chắc rằng teacher và student đang nói về cùng một token, sau cùng một đoạn trước đó. Lỗi ở khâu này hiếm khi làm chương trình dừng lại. Nó chỉ lặng lẽ cho ra những con số trông hợp lý nhưng sai nghĩa.
.learn
- Dựng được đầu vào, token đích và mask cho một chuỗi có prompt, EOS và PAD.
- Phân biệt việc chỉ cần điểm của một token với việc cần cả phân phối trên từ điển, và biết chi phí thật nằm ở đâu.
- Giải thích được `eval()` khác `no_grad()` chỗ nào, và teacher đóng băng khác teacher EMA hay bản sao đang học ra sao.
- Thiết kế khóa cache cho điểm của teacher, tách khỏi log-xác suất ghi lúc student sinh câu.
.pre B2 về tokenizer; SF2 về mặt nạ; R4 và HF4 về policy và rollout; KD1, KD2 về loss và ước lượng. MR7 và MR11 sẽ bàn về từ điển và quyền truy cập teacher.
.next FW3 lần theo một bản cài đặt thật; MR12 nói về teacher được xem thêm thông tin; MR3 nói về dữ liệu cũ đi theo thời gian.
[[/]]

## KD4.1 | Teacher đang chấm điều gì?

Trong on-policy distillation (OPD), student tự viết câu trả lời rồi teacher chấm lại từng token. Nghe thì đơn giản, nhưng câu hỏi đặt cho teacher phải thật chính xác: "Sau đúng đoạn mở đầu này, bạn cho token **mà student đã chọn** xác suất bao nhiêu?" Hỏi teacher sẽ viết token nào là một câu hỏi khác. Log-xác suất mà API trả kèm cho câu do chính teacher viết cũng không giúp được gì ở đây.

Vì vậy, trước khi gọi teacher, hãy chốt năm thứ: cách ghép prompt và câu trả lời thành chuỗi, tokenizer, phần tiền tố, vị trí token được chấm, và những gì teacher được thấy. [MR11](lesson:mr11) phân loại các mức truy cập teacher, còn [MR7](lesson:mr7) xử lý trường hợp hai mô hình có từ điển khác nhau. Ở đây ta giả sử hai bên đã dùng chung không gian token và chỉ lo việc chấm cho đúng.

Có một điều dễ chịu: teacher không phải chấm lần lượt từng token. Ta đưa cả câu trả lời của student vào teacher một lần (cách này gọi là teacher forcing), và một lượt forward cho ra dự đoán ở mọi vị trí.

Bạn có thể thắc mắc: đưa cả câu vào thì teacher có nhìn trộm phần sau không? Causal mask lo việc đó. Dự đoán ở mỗi vị trí chỉ được dùng những token đứng trước token cần đoán, dù các token phía sau nằm ngay trong cùng tensor. Nếu mask sai, điểm số vẫn hiện ra đều đặn, nhưng teacher đang chấm bài khi đã biết đáp án.

[[4 anim]]
% scene=shift id=anim-kd-contracts-1
.lens Nhìn hai hàng token lệch nhau một ô. Teacher và student phải cùng chấm một token, tại cùng một cột.
[[/]]

[[5 conceptlab]]
% model=masking id=kd-contracts-lab-1
.lens Hai tài liệu A và B được ghép chung một chuỗi. Hãy đổi attention mask và loss mask riêng rẽ, rồi tìm cấu hình đã bỏ nhãn ở ranh giới mà tài liệu B vẫn đọc được nội dung của A.
[[/]]

## KD4.2 | Dịch một ô, và chuyện của EOS với PAD

Phép dịch nhãn và che token bạn đã làm ở SFT (SF1, SF2) và với cặp câu của DPO (DP3). Lần này có thêm một mô hình cùng chấm, nên chỉ cần một bên lệch ô là điểm của hai bên không còn nói về cùng một token.

Ta làm thử trên chuỗi ngắn nhất có đủ mọi thành phần: `[BOS, Q, A, EOS, PAD]`. BOS mở đầu chuỗi, Q là prompt gồm một token, A là token đầu tiên student viết, EOS báo kết thúc, PAD chỉ để lấp chỗ trống.

Mô hình ngôn ngữ đọc tới một token rồi đoán token **kế tiếp**. Vì thế ta bỏ token cuối để lấy đầu vào `[BOS, Q, A, EOS]`, và bỏ token đầu để lấy đích `[Q, A, EOS, PAD]`. Ghép theo cột sẽ thấy: logit tại Q dùng để chấm A, logit tại A dùng để chấm EOS. Lỗi hay gặp là lấy logit tại A để chấm chính A. Lúc đó mô hình đã đọc A rồi, nên con số ấy không còn là xác suất chọn A nữa.

Bốn cột này không phải cột nào cũng được tính loss. Mask ở đây là $[0,1,1,0]$. Cột đầu có đích là Q, thuộc prompt, student không viết ra nó. Cột cuối có đích là PAD, cũng chẳng ai chọn. Còn EOS thì được tính: quyết định dừng lại là một hành động thật của student, và nó cần được dạy như mọi token khác.

Một cái bẫy khi viết mã: nhiều hàm đã tự dịch nhãn bên trong. Tài liệu của GPT-2 trong thư viện Transformers ghi rõ điều này. Nếu bạn dịch thêm lần nữa ở ngoài, mọi nhãn lệch một ô mà không có lỗi nào báo ra. Hãy đọc tài liệu của đúng hàm bạn đang gọi.

## KD4.3 | Một điểm lẻ, cả từ điển, và dấu của tín hiệu

Có chuỗi và mask rồi, giờ ta tính tín hiệu học. Gọi $q$ là xác suất của teacher, $p$ là xác suất của student lúc viết câu. Tại tiền tố kết thúc ở Q, giả sử $q(\text{A})=0{,}7$ còn $p(\text{A})=0{,}4$. Tại tiền tố có thêm A, giả sử $q(\text{EOS})=0{,}9$ còn $p(\text{EOS})=0{,}7$.

Hệ số cho mỗi token là $\log q-\log p$, chính là $A$ ở KD2.2, dương khi teacher thích token ấy hơn student:

- Token A: $\ln(0{,}7/0{,}4)=\ln1{,}75\approx0{,}5596$.
- Token EOS: $\ln(0{,}9/0{,}7)=\ln(9/7)\approx0{,}2513$.

Khi lấy trung bình, chỉ tính hai vị trí có mask bằng 1. Prompt và PAD đứng ngoài cả tử số lẫn mẫu số.

Nếu bạn nhớ rằng kỳ vọng của hệ số này bằng $-\mathrm{KL}(p\,\|\,q)$, tức không bao giờ dương, bạn sẽ giật mình khi thấy cả hai số đều dương. Không có mâu thuẫn nào ở đây. Kỳ vọng tính trên mọi token student có thể chọn, còn ta mới nhìn hai lần chọn cụ thể. Từng mẫu có thể mang dấu khác với trung bình.

:::slow Vậy phần âm nằm ở đâu?
Đứng ở tiền tố kết thúc bằng Q và giả sử từ điển chỉ có A và B. Khi đó $q(\text{B})=0{,}3$ còn $p(\text{B})=0{,}6$, nên nếu student viết B, hệ số là $\ln0{,}5\approx-0{,}69$. Lấy trung bình theo student: $0{,}4\times0{,}56-0{,}6\times0{,}69\approx-0{,}19$, một số âm. Lần này student viết A nên bạn chỉ thấy vế dương.
:::

Teacher trả về bao nhiêu thông tin cũng quyết định bạn làm được gì. Có cả phân phối trên từ điển, bạn tính được KL chính xác tại tiền tố ấy. Chỉ có log-xác suất của token được chọn thì chưa đủ để tính KL đó, dù vẫn dùng được cho cách ước lượng từ mẫu ở KD2.2.

Đổi lại, truyền và lưu một con số nhẹ hơn nhiều so với cả hàng xác suất. Nhưng đừng vội kết luận rằng teacher cũng chỉ phải tính một logit. Để biến logit thành xác suất, softmax thường phải cộng qua toàn bộ từ điển, nên phần tính toán tiết kiệm được còn tùy kiến trúc và kernel.

## KD4.4 | Đóng băng teacher gồm những việc gì?

"Teacher đã đóng băng" thường được nói như một thao tác, nhưng nó gồm mấy chuyện tách rời. Đóng băng nghĩa là trọng số không được cập nhật trong giai đoạn đang xét. Hai chuyện kia là hai công tắc bạn đã thử ở P2. `eval()` đổi cách chạy của dropout và batch normalization, nhưng autograd vẫn ghi đồ thị như thường. `no_grad()` tắt việc ghi đồ thị, nhưng dropout vẫn chạy nếu mô hình còn ở chế độ huấn luyện.

Nếu quên `eval()`, cùng một câu gửi hai lần có thể nhận hai điểm khác nhau vì dropout ngẫu nhiên. Hãy ghi teacher đang ở chế độ nào.

Phía student thì ngược lại: lượt forward tạo ra loss phải giữ gradient. Teacher có thể chạy không lưu đồ thị nếu nó thật sự là mục tiêu cố định. Trường hợp cần cẩn thận là khi bạn cố ý huấn luyện một phần nằm bên teacher, như soft prompt, adapter hay router. Đó là một giai đoạn khác với mục tiêu riêng, và tắt hết gradient thì những phần ấy đứng yên. [MR12](lesson:mr12) tách rõ hai giai đoạn: dựng teacher bằng soft prompt có thêm thông tin, rồi mới chưng cất sang student.

[[15 anim]]
% scene=opdloop id=anim-kd-contracts-2
.lens Đổi nguồn câu giữa student và teacher. Điểm chấm chỉ có ích khi nó rơi vào đúng những chỗ student thật sự đi qua.
[[/]]

## KD4.5 | Tự làm teacher cho chính mình

Nhiều hệ thống ghi teacher là "Self". Nghe như mô hình tự chấm bài của mình, nhưng có ít nhất ba cách hiểu, và chúng cho kết quả rất khác nhau.

Cách thứ nhất là chụp lại mô hình lúc bắt đầu, $q=\pi_{\theta_0}$, rồi giữ nguyên. Khi student thay đổi, bản chụp đứng yên và làm mốc neo.

Cách thứ hai là dùng chính mô hình đang học, với cùng đầu vào và cùng chế độ chạy. Lúc này $p$ trùng $q$, nên $\mathrm{KL}(p\,\|\,q)=0$ và gradient khớp tại đó cũng bằng 0. Mô hình trôi tới đâu thì "teacher" trôi theo tới đó, chẳng có gì kéo nó về điểm xuất phát.

Cách thứ ba là EMA, tức trung bình trượt của trọng số: một mục tiêu chuyển động chậm, đi theo lịch và hệ số riêng.

Còn một biến thể nữa: trọng số giống hệt nhau nhưng teacher được xem thêm thông tin. Khi đó hai phân phối lại có thể khác nhau. Vậy muốn biết "Self" có dạy được gì không, hãy hỏi cả hai câu: trọng số nào, và thấy ngữ cảnh gì.

Khi đọc báo cáo của một hệ thống mà nguồn chỉ ghi "Self", không nói lịch cập nhật, hãy ghi lại đó là điều chưa biết thay vì đoán là bản đóng băng. Ngay cả bản đóng băng cũng chỉ giữ được mô hình ở nơi có câu hỏi gửi tới teacher. Muốn biết kỹ năng cũ còn không, phải đo trực tiếp như [MR8](lesson:mr8) hướng dẫn.

## KD4.6 | Khi teacher biết nhiều hơn student

Giả sử lúc chấm, teacher được xem lời giải, còn student thì không. Phần thông tin dư ra ấy gọi là thông tin đặc quyền (privileged information). Dùng nó khi huấn luyện là chuyện bình thường, giống như nhãn vốn đã mang thêm thông tin. Bạn chỉ cần ghi rõ mỗi bên thấy gì, và student sẽ thấy gì khi triển khai.

Ranh giới nằm ở tập đánh giá. Nếu đáp án của đề kiểm tra lọt vào dữ liệu cập nhật trọng số, đề đó không còn đo được gì nữa. Nếu bạn dùng teacher biết đáp án trên tập validation chỉ để xem student lệch ở đâu, hãy ghi rõ đó là phép chẩn đoán.

Còn một khó khăn nữa đến từ phía student. Nó có thể đã viết một đoạn sai: gọi công cụ không tồn tại, hoặc lập luận tự mâu thuẫn. Teacher chấm token kế tiếp sau đoạn sai ấy, và cho điểm cao cho phần "viết tiếp nghe xuôi", trong khi việc cần làm là quay lại sửa. Có tín hiệu ở mọi token không có nghĩa là biết token nào gây ra lỗi.

Vì thế nên có một bộ kiểm tra riêng bắt đầu từ những tiền tố hỏng, xem student có phục hồi được không. [MR1](lesson:mr1), [MR2](lesson:mr2) và [A4](lesson:g6-credit) cho bạn nền tảng để phân tích phần này.

## KD4.7 | Khi nào được dùng lại điểm cũ?

Gọi teacher tốn kém, nên ai cũng muốn lưu điểm để dùng lại. Dùng lại được khi mọi thứ tạo ra điểm ấy còn nguyên: phiên bản trọng số của teacher, chuỗi đầu vào đã ghép, tokenizer và mẫu hội thoại, độ chính xác số học, chế độ chạy, và cấu hình chấm. Khóa cache phải gồm đủ các thứ đó. Student có đổi qua mười lần cập nhật thì điểm teacher cho cùng một tiền tố vẫn đúng.

Log-xác suất của student thì khác. Con số ghi lúc rollout thuộc về phiên bản student **đã viết câu đó**. Dán nhãn phiên bản mới lên nó không làm nó thành log-xác suất của mô hình mới. Hai chuyện "điểm teacher còn dùng được" và "rollout đã cũ" phải được theo dõi bằng hai trường riêng.

:::far Cùng một lời hứa với KV cache
[KV3](lesson:kv-validity) coi việc dùng lại cache là một lời hứa: tính lại từ đầu ngay bây giờ cũng ra đúng những con số này. Cache điểm teacher hứa y như vậy, nên khóa của nó gồm gần đúng những thứ ấy: dãy token, trọng số, adapter, mask. Khác nhau ở lúc hỏng. KV cache của student hỏng khi student cập nhật, điểm của teacher đóng băng thì không. Còn log-xác suất lúc rollout không hứa gì về hiện tại. Nó chỉ ghi lại một chuyện đã xảy ra.
:::

Lab bên dưới dựng các cặp đã dịch, mask, log-tỉ số và một khóa cache trên dữ liệu nhỏ nhân tạo. Nó không chạy tokenizer, attention, GPU hay API nào.

Làm xong, hãy thử thêm ba tình huống: một câu bị cắt vì hết giới hạn token, một teacher được xem thêm thông tin, và một bản chụp Self đóng băng. Với mỗi cái, ghi ra trường thông tin nào đổi, vị trí nào được chấm và mục tiêu nào còn hợp lệ. Hãy giữ tờ ghi đó để đối chiếu khi nối vào một framework thật.

[[25 code]]
.title KD4 · Dịch nhãn, che mask, tính hệ số
.prompt Cho chuỗi `[0, 1, 2, 3, 4]` ứng với BOS, Q, A, EOS, PAD và prompt dài 2. Trước khi mở lời giải, hãy viết ra đầu vào, đích và mask, rồi tính hai hệ số $\log q-\log p$. Sau đó đổi một thứ, ví dụ độ dài prompt hay chế độ của teacher, và đoán xem khóa cache có đổi không.
.explain Hàm bỏ hẳn các vị trí có mask bằng 0 thay vì tính rồi nhân với 0, vì $0\times\text{NaN}$ vẫn là NaN. Khóa cache băm cả cấu hình teacher lẫn chuỗi đầu vào, nên đổi bất kỳ phần nào cũng ra khóa khác. Dữ liệu ở đây đều là số đặt tay, không có mô hình nào được gọi.
[[/]]

[[26 summary]]
.items
- Teacher chấm đúng token student đã chọn, sau đúng tiền tố đó. EOS do student viết thì được tính loss, PAD thì không.
- Đóng băng trọng số, chế độ `eval()`, tắt gradient và ngữ cảnh teacher được xem là bốn quyết định riêng.
- Điểm của teacher có thể dùng lại qua nhiều lần cập nhật student. Log-xác suất cũ của student vẫn thuộc về phiên bản đã viết câu đó.
[[/]]

[[27 reflist]]
[[/]]

## KD4.8 | Ba phép thử để bắt lỗi lệch ô

Làm sao biết phần chấm điểm của mình đúng, khi nó chạy trơn tru và ra số đẹp? Hãy cài vào câu trả lời một token dễ nhận ra ở khoảng giữa, để teacher ở chế độ tất định, rồi thay đổi từng thứ một:

1. **Đổi một token phía sau.** Điểm của các token đứng trước phải giữ nguyên. Nếu thay đổi, mô hình đang nhìn thấy tương lai.
2. **Đổi chính token được chấm, giữ nguyên tiền tố.** Phân phối tại đó phải giữ nguyên, bạn chỉ đọc sang một ô khác của nó. Nếu cả phân phối thay đổi, bạn đang lấy nhầm vị trí.
3. **Đổi tiền tố.** Lần này cả phân phối được phép thay đổi.

Ba phép thử này bắt được ba lỗi phổ biến nhất: dịch nhãn sai, lộ token tương lai, và ghép điểm vào nhầm token.

Khi so hai lần chấm, hãy giữ nguyên đúng dãy token, đừng chỉ giữ nguyên đoạn chữ. Một đoạn chữ có thể được tách thành token theo nhiều cách: [TK3](lesson:tk-unigram) phân biệt đường token chuẩn với đoạn chữ nó biểu diễn, còn [EM1](lesson:em-lookup) chỉ ra rằng đánh số lại từ điển không làm đổi cách tách.

Cũng nhớ rằng trọng số đóng băng chưa xác định hết điểm số. Ngữ cảnh, adapter, chế độ dropout hay soft prompt khác đi thì điểm khác đi, nên tất cả phải có mặt trong khóa cache. Nếu teacher được xem thêm thông tin, hãy lưu riêng `teacher_input` và `student_input`, kèm bảng ghép vị trí giữa hai bên. [OD2](lesson:od-state-coverage) bàn tiếp về trường hợp teacher biết một điều mà student không có cách nào đoán ra từ đầu vào.

## KD4.9 | Hai log-xác suất, hai câu hỏi

Trong mỗi hàng dữ liệu có hai con số trông giống nhau và rất dễ lẫn. Log-xác suất của teacher trả lời: "teacher đánh giá token này ra sao?" Log-xác suất lúc rollout trả lời: "ai đã sinh ra token này, với xác suất bao nhiêu?"

Con số đầu dùng lại được chừng nào tiền tố, ngữ cảnh và phiên bản teacher chưa đổi. Con số sau là mẫu số khi bạn cần hiệu chỉnh dữ liệu cũ. Lấy số của teacher đặt vào chỗ mẫu số ấy là sai, vì tỉ số off-policy và log-tỉ số teacher/student phục vụ hai mục đích khác nhau.

Chuyện rắc rối hơn khi một câu được viết qua nhiều lần đồng bộ trọng số: đoạn đầu do student cũ viết, đoạn sau do student mới. Khi đó phải lưu theo từng đoạn: phiên bản nào viết, log-xác suất lúc viết, và mask tương ứng. Chấm lại cả câu bằng student mới nhất không khôi phục được xác suất đã thật sự sinh ra đoạn đầu.

[TM1](lesson:tm-policy-laws) tách riêng quy ước ở mức token và mức cả quỹ đạo. [TM2](lesson:tm-selection-bias) chỉ ra một chuyện dễ quên: token đã bị che khỏi loss chính vẫn có thể chịu tác động từ một loss phụ.

## KD4.10 | EMA lấy trung bình trọng số, không lấy trung bình xác suất

Để thấy các loại teacher "Self" khác nhau tới mức nào, ta thử với mô hình bé nhất có thể: một logit $z$, xác suất là $\sigma(z)$. Lúc khởi đầu $z_0=\ln4$, ứng với xác suất $0{,}8$. Sau huấn luyện, student chuyển sang $z=-\ln4$, ứng với $0{,}2$. Giờ mỗi loại teacher sẽ nói gì?

- Bản chụp lúc đầu vẫn nói $0{,}8$.
- EMA với hệ số $1/2$: sau một bước, logit là trung bình của $\ln4$ và $-\ln4$, bằng $0$, xác suất $0{,}5$. Thêm một bước, logit là $-\ln2$, xác suất $1/3$.
- Teacher là chính student đang học: nó nói $0{,}2$, y hệt student, nên tín hiệu khớp bằng 0.

Bốn con số $0{,}8$, $0{,}5$, $1/3$ và $0{,}2$ có thể cùng được dán nhãn "Self teacher". Ở mạng nơ-ron thật, trọng số trung bình còn đi qua nhiều lớp phi tuyến, nên đầu ra của EMA cũng không phải trung bình cộng các xác suất đầu ra.

Vì vậy mỗi hàng cache cần đi kèm: checkpoint teacher hoặc luật cập nhật EMA, chế độ chạy, ngữ cảnh, bước optimizer và phiên bản. Và muốn biết kỹ năng cũ có được giữ không, hãy đo trên chính những mảng cần giữ như [MR8](lesson:mr8), đừng chỉ nhìn các prompt mới đưa vào.

## KD4.11 | Đọc báo cáo: cái gì đã được nói, cái gì ta tự đoán?

Một bảng kết quả ghi teacher là "Self" chưa cho bạn biết mô hình được đóng băng lúc nào, có luật EMA hay không, checkpoint nào. Tương tự, điểm của teacher tính bằng engine suy luận, còn điểm của student tính bằng engine huấn luyện. Cùng kiến trúc, nhưng hai đường tính số học khác nhau vẫn có thể cho hai kết quả lệch nhau đôi chút.

Báo cáo GLM, mục §3.5, nói về engine họ chọn và một kế hoạch chuyển đổi trong tương lai. Khi ghi chép, hãy tách "đang dùng" khỏi "dự định", và ghi rõ bạn đọc phiên bản nào của báo cáo.

[Chương 7](lesson:mimo) có sẵn thẻ bằng chứng theo từng phương trình và từng mục. Nếu bạn muốn tự thử nghiệm việc giữ kỹ năng bằng Self, hãy chọn một loại bản chụp cụ thể và ghi đó là giả định thiết kế của bạn. Như vậy người đọc sau này không nhầm nó với điều tác giả đã công bố.

## KD4.12 | Lưu vector ẩn thay cho logit

Có một mẹo tiết kiệm: thay vì lưu cả hàng logit dài bằng từ điển, ta lưu vector ẩn ở lớp cuối rồi nhân lại với head khi cần. Với $N$ vị trí, chiều ẩn $d$, từ điển $V$ và $b$ byte cho mỗi số, lượng dữ liệu giảm từ $NVb$ xuống $Ndb$. Đổi lại, nơi nhận phải giữ một bản head, tốn $dVb$.

Nhưng vector ẩn chỉ có nghĩa khi đi cùng **đúng head của nó**. Lấy vector từ teacher A nhân với head của teacher B, kích thước vẫn khớp, chương trình vẫn chạy, và xác suất ra sai hoàn toàn. Vì vậy phải khóa cả những thứ này: vector được lấy ở đúng chỗ nào trong mạng, lớp chuẩn hóa và phép chiếu cuối, head, bias, adapter, thứ tự từ điển, kiểu số và hệ số co giãn, phiên bản teacher. Vị trí, mask và ngữ cảnh của tiền tố cũng là phần của khóa, như khi lưu log-xác suất.

[DS1](lesson:ds-full-vocab) tính kỹ các chi phí này và phân biệt cache vector ẩn với cache K/V của attention. Điểm teacher lưu kiểu này vẫn dùng lại được khi student cập nhật, miễn là đầu vào và hàm của teacher không đổi. Nó không thay được log-xác suất lúc rollout. Khi một yêu cầu bị ngắt rồi chạy tiếp, bạn vẫn cần lý lịch của từng đoạn như [DS2](lesson:ds-recovery) mô tả.

## KD4.13 | Mức suy nghĩ cũng thuộc về hồ sơ chấm điểm

Một số hệ thống chọn teacher theo cặp $(d,e)$: mảng $d$ của câu hỏi và mức nỗ lực suy nghĩ $e$. Ghi lại cặp ấy chưa đủ để chấm lại. Bạn còn cần biết student nhìn thấy mức $e$ được viết ra thế nào trong prompt, teacher nhận đầu vào gì, token và tiền tố nào được chấm, checkpoint teacher nào, và phiên bản student nào nằm ở mẫu số. Đổi chế độ suy nghĩ thì độ dài câu, mask và cách đếm ngân sách token cũng có thể đổi theo, nên khóa cache phải gồm cả điều kiện đó.

Khi một câu trả lời kéo dài qua nhiều vòng, phiên bản student được ghi theo từng đoạn, còn teacher có bản chụp riêng của mình. [KC3](lesson:kc-partial-rollouts) phân biệt hai mốc hay bị gộp: "đã chấm được điểm" và "cả nhóm đã xong để đem đi huấn luyện". Khoảng cách teacher/student ở từng token cũng chưa phải phần thưởng cuối của nhiệm vụ, và nó không cho biết cả câu có do policy mới nhất viết hay không.

[[45 quiz]]
.qs
Q: Chuỗi là `[BOS, Q, A, EOS, PAD]`, prompt dài 2 token. Sau khi dịch một ô, đích và mask là gì?
*A) Đích `[Q, A, EOS, PAD]`, mask $[0,1,1,0]$
B) Đích `[Q, A, EOS, PAD]`, mask $[0,1,0,0]$
C) Đích `[BOS, Q, A, EOS]`, mask $[0,0,1,1]$
D) Đích `[Q, A, EOS, PAD]`, mask $[0,1,1,1]$
>B) EOS là quyết định dừng do chính student chọn, nên nó cần được dạy như mọi token khác. Chỉ PAD mới không ai chọn.
>C) Bạn chưa dịch nhãn: đích đang trùng đầu vào, nên logit tại A bị dùng để chấm chính A, khi mô hình đã đọc A rồi.
>D) Cột cuối có đích là PAD, chỉ để lấp chỗ trống. Tính loss ở đó là dạy student viết PAD.
E: Bỏ token đầu để lấy đích, nên logit tại Q chấm A và logit tại A chấm EOS. Đích Q thuộc prompt, đích PAD không ai chọn, nên hai cột đó bị che. EOS vẫn được tính vì dừng lại là một hành động thật.
S: KD4.2

Q: Teacher là chính student đang học, cùng trọng số, đầu vào và chế độ chạy. Phần KL khớp teacher có kéo mô hình về checkpoint ban đầu không?
A) Có, vì "Self" nghĩa là bản chụp lúc bắt đầu
B) Có, miễn là teacher chạy dưới `no_grad()`
*C) Không, vì $p=q$ nên KL và gradient khớp đều bằng 0
D) Có, giống EMA, chỉ là kéo về chậm hơn
>A) "Self" có ít nhất ba cách hiểu. Đề nói rõ teacher dùng chính trọng số đang học, không phải một bản chụp.
>B) Chặn gradient phía teacher không đổi được chuyện $p=q$. KL đạt cực tiểu ở đó, nên gradient theo student vẫn bằng 0.
>D) EMA là trung bình trượt của trọng số cũ nên tụt lại sau student. Ở đây teacher trùng student ở mọi bước, không tụt lại chút nào.
E: Teacher trôi theo student từng bước nên không giữ lại gì. Muốn có mốc neo phải chụp lại và đóng băng một phiên bản; EMA hay teacher được xem thêm ngữ cảnh là những thiết kế khác.
S: KD4.5

Q: Bạn chạy teacher dưới `no_grad()` nhưng quên gọi `eval()`. Gửi cùng một câu hai lần, chuyện gì có thể xảy ra?
A) Hai lần cùng điểm, vì `no_grad()` đã cố định teacher
*B) Hai lần hai điểm khác nhau, vì dropout vẫn đang chạy
C) Chương trình báo lỗi, vì `no_grad()` đòi chế độ `eval()`
D) Trọng số teacher bị cập nhật, vì autograd vẫn ghi đồ thị
>A) `no_grad()` chỉ tắt việc ghi đồ thị. Nó không đụng tới dropout, nên đầu ra vẫn ngẫu nhiên khi mô hình còn ở chế độ huấn luyện.
>C) Hai lệnh độc lập với nhau. `no_grad()` chạy được ở chế độ nào cũng được, nên chương trình không báo lỗi gì.
>D) `no_grad()` đã tắt ghi đồ thị. Hơn nữa, trọng số chỉ đổi khi optimizer bước trên chúng, và gọi forward thì không làm việc đó.
E: `eval()` đổi cách chạy của dropout và batch normalization, còn `no_grad()` tắt việc ghi đồ thị. Thiếu `eval()`, dropout ngẫu nhiên làm cùng một câu nhận hai điểm khác nhau. Teacher cố định thường cần cả hai.
S: KD4.4

Q: Student vừa cập nhật trọng số, còn teacher, ngữ cảnh và tiền tố giữ nguyên. Việc nào vẫn hợp lệ?
A) Gắn nhãn phiên bản mới cho log-xác suất cũ của student
B) Coi rollout cũ là dữ liệu on-policy của student mới
C) Bỏ tokenizer và mẫu hội thoại ra khỏi khóa cache
*D) Dùng lại điểm của teacher trong cache, nếu khóa khớp
>A) Log-xác suất ghi lúc rollout thuộc về phiên bản đã viết câu. Đổi nhãn không biến nó thành xác suất của mô hình mới.
>B) Câu ấy do student cũ viết. Với student mới nó đã là dữ liệu off-policy, cần hiệu chỉnh bằng log-xác suất lúc viết.
>C) Đổi tokenizer hay mẫu hội thoại là đổi chuỗi teacher nhìn thấy. Thiếu chúng trong khóa, cache có thể trả về điểm của một chuỗi khác.
E: Điểm của teacher chỉ phụ thuộc teacher và đầu vào của nó, nên student đổi bao nhiêu lần thì điểm ấy vẫn đúng. Log-xác suất lúc rollout thì thuộc về phiên bản student đã viết câu, và phải theo dõi bằng một trường riêng.
S: KD4.7
[[/]]
