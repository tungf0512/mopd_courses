@lesson lm-corpus | LM1 | Dữ liệu Pretraining: Corpus, Deduplication, Mixtures & Document Boundaries
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.code.h3.p.formula.p.p.summary.reflist.quiz
@title
Dữ liệu pretraining: từ trang web thô tới token được tính loss
@short
Dữ liệu cho pretraining
@lede
Bạn trộn hai nguồn dữ liệu theo tỉ lệ một nửa, một nửa. Tới lúc huấn luyện, một nguồn lại chiếm 80% số token được học. Không có lỗi nào trong mã cả. Vậy 30 điểm phần trăm chênh lệch từ đâu ra?
@studio
- Giải thích cho một bạn mới vào nhóm: hai nguồn có cùng số tài liệu, vì sao một nguồn vẫn ảnh hưởng tới mô hình nhiều hơn hẳn?
- Tính tỉ lệ token khi trộn $4:1$ hai nguồn có trung bình 100 và 400 token được chấm. Rồi đổi độ dài thành 100 và 900 và tìm tỉ lệ trộn để hai nguồn ngang nhau.
- Thiết kế bảng kê cho một corpus nhỏ gồm hai nguồn, một bản sao đăng lại, và một nhóm tài liệu giữ riêng để kiểm tra. Cột nào giúp bạn phát hiện bản sao nằm ở cả hai phía?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Mô hình ngôn ngữ học từ những token thật sự được tính loss, chứ không học từ danh sách nguồn trong bài báo. Bài này theo một tài liệu đi hết đường ống, để bạn thấy từng bước xử lý đã lặng lẽ đổi điều mô hình học.
.learn
- Ghi lại nguồn gốc, phiên bản, các bộ lọc và họ hàng của mỗi tài liệu.
- Phân biệt trộn theo số tài liệu với trộn theo số token được chấm.
- Nhận ra bốn chỗ dễ sai: ranh giới tài liệu, đóng gói, rò rỉ sang tập kiểm tra, và số lần đọc lại.
.pre B2 về token, TK1 về việc cùng một đoạn chữ có thể tách thành những dãy token khác nhau, F8 về loss đoán token kế tiếp. PB1 nếu bạn muốn nhớ lại công thức Bayes trước mục LM1.6.
.next LM2 đo xem mô hình dự đoán văn bản giữ riêng tốt tới đâu, vẫn theo các quy ước của bài này. SF3 gặp lại chuyện ghép chuỗi và mẫu số của loss, MT2 gặp lại chuyện trộn nguồn.
[[/]]

## LM1.1 | Dữ liệu cũng là một phần của mục tiêu huấn luyện

Hai nhóm huấn luyện cùng một kiến trúc, cùng optimizer, cùng số token, mà ra hai mô hình khác hẳn. Khác biệt thường nằm ở dữ liệu: lấy từ đâu, tách token thế nào, trộn ra sao, đoạn nào được đọc nhiều lần. Loss của pretraining luôn là "đoán token kế tiếp", nhưng đoán token **nào** thì do đường ống dữ liệu quyết định. Bài này nối tiếp [TK1](lesson:tk-text), [F8](lesson:g1-sampling) và [SF3](lesson:sft-packing), và tập trung vào mô hình gốc, nơi gần như mọi token trong văn bản đều là đích để đoán.

Việc đầu tiên là lập bảng kê: mỗi tài liệu từ nguồn nào, phiên bản nào, đủ để sau này chia lại đúng tập như cũ. Rồi tách hai việc hay bị gộp chung. Trích chữ từ HTML hoặc PDF là một việc, và một bộ trích bỏ qua bảng biểu sẽ làm mất dữ liệu có cấu trúc. Lọc là việc khác, và mỗi bộ lọc có nạn nhân riêng: bộ nhận diện ngôn ngữ có thể loại văn bản Việt pha Anh, bộ lọc độ dài thường loại các ví dụ mã ngắn.

Muốn biết bộ lọc thật sự làm gì, hãy đếm tỉ lệ giữ và bỏ theo nguồn, ngôn ngữ và độ dài, rồi lấy vài mẫu **bị loại** ra đọc. [Dolma](https://aclanthology.org/2024.acl-long.840/) là một corpus công bố cả quy trình, rất đáng đọc để xem người ta cân nhắc và đo đạc thế nào, dù đó chỉ là một trong nhiều cách làm.

[[5 anim]]
% scene=textpipe id=anim-lm-corpus-1
.lens Bắt đầu với 100 phần dữ liệu. Tầng nào làm bạn mất nhiều nhất?
[[/]]

[[6 conceptlab]]
% model=mixture id=lm-corpus-lab-1
.lens Hai nguồn góp số tài liệu bằng nhau nhưng dài ngắn khác nhau. Đoán tỉ lệ token trước khi kéo thanh trượt.
[[/]]

## LM1.2 | Trùng lặp, và những câu hỏi thi bị lộ

Web đầy bản sao. Lọc trùng tuyệt đối tìm những tài liệu giống nhau từng byte, sau khi đã chuẩn hóa theo một cách nào đó. Lọc gần trùng thì so "dấu vân tay" của hai tài liệu, tức một bản tóm rất ngắn tính ra từ nội dung, hoặc đếm số n-gram chung, tức số cụm $n$ từ liền nhau mà cả hai cùng có. Nhờ vậy nó bắt được cả những bản chỉ sửa nhẹ. Cách sau mạnh hơn nhưng có hai kiểu nhầm: gom các trang dùng chung một khuôn mà nội dung khác nhau, và bỏ sót bản dịch hay bản viết lại.

Vì sao trùng lặp nguy hiểm khi đánh giá? Giả sử một bài viết có bản gốc và một bản sửa vài chữ. Nếu bạn xáo mọi dòng rồi mới chia, bản gốc rơi vào tập huấn luyện, bản sửa rơi vào tập kiểm tra, và mô hình được chấm trên bài nó đã học. Cách tránh là **gom trước, chia sau**: xếp các tài liệu gần trùng hoặc cùng gốc vào một nhóm, rồi đưa cả nhóm về một phía.

Một câu hỏi họ hàng là dữ liệu huấn luyện có chứa đề của các benchmark không. Hãy ghi rõ thế nào thì tính là khớp, và giữ nhật ký để người khác kiểm tra được. Khi công cụ báo "không tìm thấy", bạn mới biết là luật ấy không tìm thấy; đề thi vẫn có thể nằm đó dưới dạng diễn đạt khác, hoặc ở một nguồn mà bảng kê bỏ sót. Chia theo thời gian cũng giúp, nhưng không chặn được bài đăng lại, trang sao chép và ngày tháng ghi sai.

## LM1.3 | Một nửa tài liệu, bốn phần năm số token

Đây là lời giải cho câu đố đầu bài. Nguồn A có tài liệu dài trung bình 100 token được chấm, nguồn B dài 400. Mỗi lần ta tung đồng xu để chọn nguồn. Sau rất nhiều lần, cứ một tài liệu A thì có một tài liệu B. Một cặp như thế mang $100+400=500$ token, trong đó 400 là của B, nên phần token của B là

$$\frac{400}{100+400}=0{,}8$$

Muốn hai nguồn góp số token bằng nhau, phải chọn A thường xuyên gấp bốn lần: A với xác suất $0{,}8$, B với $0{,}2$. Kiểm tra lại: $0{,}8\times100=0{,}2\times400=80$. Trong thực tế còn có đóng gói, cắt bỏ phần thừa và trọng số loss, nên cách chắc chắn nhất là đếm ngay tại nơi optimizer nhận dữ liệu. Hãy giữ bốn cột riêng: số tài liệu, số token thô, số token đã đọc, và số token có loss.

:::slow Vì sao lại là chọn A gấp bốn lần?
Đếm trên mười lần bốc. Bốc đều thì được 5 tài liệu A và 5 tài liệu B, tức $500$ token của A so với $2000$ token của B. Bốc 8 lần A và 2 lần B thì được $800$ so với $800$. Tài liệu của B dài gấp bốn, nên A phải xuất hiện nhiều gấp bốn mới theo kịp.
:::

Đọc lại một nguồn nhỏ nhiều lần làm nó ảnh hưởng nhiều hơn, nhưng không làm nó giàu nội dung hơn. Vì vậy khi báo cáo, hãy ghi mỗi nguồn đã được đọc bao nhiêu lượt. Và khi thử nghiệm tỉ lệ trộn, đừng đổi hai thứ cùng lúc. Nếu bạn vừa tăng phần mã nguồn vừa huấn luyện lâu hơn, bạn sẽ không biết điểm tăng nhờ cái nào. Giữ nguyên mô hình và số token, rồi nhìn cả những nhóm **không** được tăng phần, vì chúng thường là bên trả giá.

## LM1.4 | Chỗ hai tài liệu chạm nhau

Để khỏi phí chỗ trống, người ta ghép nhiều tài liệu ngắn vào một chuỗi dài. Lấy hai tài liệu tí hon: `[BOS, a, EOS]` và `[BOS, b, EOS]`. Đứng riêng, mỗi tài liệu cho hai đích để đoán: `a` rồi `EOS`, `b` rồi `EOS`.

Khi ghép lại, có thêm một bước chuyển mới từ `EOS` của tài liệu đầu sang `BOS` của tài liệu sau. Che loss ở bước này thì xong phần đích. Nhưng còn một thứ dễ bị quên: khi đoán `b`, attention vẫn nhìn thấy toàn bộ tài liệu trước. Đích giống hệt lúc đứng riêng, ngữ cảnh thì đã khác. Muốn giống thật sự, bạn phải chặn cả attention, đặt lại vị trí cho phù hợp, và chia loss cho cùng số đích.

Không phải ai cũng muốn tách. Nhiều đường ống pretraining cố ý coi `EOS` như một dấu ngăn và để attention đi qua. Cách nào cũng dùng được, miễn bạn ghi rõ và khi đánh giá thì làm giống như vậy.

Thứ tự đọc cũng đáng để ý. Xáo trong một bộ đệm nhỏ không giống xáo toàn bộ. Nếu các shard xếp theo nguồn, đầu và cuối quá trình huấn luyện sẽ thấy hai loại văn bản khác nhau. Và khi phải chạy tiếp từ checkpoint, hãy khôi phục cả phiên bản corpus, thứ tự shard, trạng thái ngẫu nhiên và vị trí đang đọc, cùng với optimizer. Nếu bộ nạp bắt đầu lại từ đầu trong khi bộ đếm bước cứ chạy tiếp, mô hình sẽ học lại phần đã học mà không ai hay.

[[16 anim]]
% scene=mixture id=anim-lm-corpus-2
[[/]]

## LM1.5 | Tập bắt lỗi trên một corpus tí hon

Trước khi chạy với hàng tỉ token, hãy tự làm một corpus vài dòng: hai nguồn giả, một bản đăng lại, một tài liệu quá dài. Ghi nguồn gốc, nhóm trùng, thuộc tập nào, tokenizer, cách xử lý ranh giới, và tỉ lệ token trước và sau khi che loss. Rồi so các tỉ lệ ấy với số đếm trong batch thật.

Tiếp theo, chọn đúng một token ở ngay ranh giới và liệt kê những token mà attention cho nó nhìn thấy. Làm việc này trước khi hỏi loss có đúng không, vì loss trông vẫn bình thường cả khi ngữ cảnh sai. Khi chuyển sang dữ liệu thật, ghi luôn giấy phép, tài liệu nhạy cảm và thời hạn lưu trữ vào bảng kê, vì chúng quyết định bạn được dùng mô hình vào việc gì.

[[19 code]]
.title LM1 · Tỉ lệ token và các vị trí được chấm
.prompt Tính tỉ lệ token khi trộn $1:1$ và $4:1$ với độ dài 100 và 400. Rồi với hai tài liệu, mỗi tài liệu ba token ghép liền nhau, hãy liệt kê những vị trí được tính loss trước khi chạy.
.explain Hàm `target_positions` chỉ chọn chỗ tính loss. Nó không chặn attention nhìn sang tài liệu bên cạnh, nên một mình nó chưa đủ để tách hai tài liệu.
[[/]]

## LM1.6 | Bộ lọc giữ 90% trang tốt, mà gần nửa tập giữ lại là rác

Lọc dữ liệu là một bài toán Bayes giống hệt bài xét nghiệm ở [PB1](lesson:pb-events): bộ lọc là tín hiệu, còn tỉ lệ trang tốt ban đầu là tỉ lệ nền. Giả sử trong số trang web thu về, chỉ 20% là trang tốt. Bộ lọc của bạn giữ được 90% trang tốt và chỉ giữ nhầm 20% trang kém. Nghe khá ổn. Ta đếm thử trên 1000 trang: có 200 trang tốt và 800 trang kém, nên bộ lọc giữ lại 180 trang tốt cùng 160 trang kém.

[[22 formula]]
% công thức (giữ nguyên): \text{precision}=\frac{180}{180+160}\approx 0{,}529
.cap Precision là phần trang tốt trong số trang được giữ lại. Ở đây chỉ khoảng 53%.
[[/]]

Lý do là trang kém đông gấp bốn từ đầu, nên một tỉ lệ nhỏ của đám đông ấy vẫn là một con số lớn. Vậy nên chỉnh cái gì? Hạ tỉ lệ giữ nhầm từ 20% xuống 5% thì chỉ còn 40 trang kém lọt qua, và precision lên $0{,}818$. Còn nếu cố vớt cho hết trang tốt, từ 90% lên 100%, precision chỉ nhích tới $0{,}556$. **Ở nguồn nhiều rác, siết phần giữ nhầm lợi hơn vớt thêm trang tốt.**

:::far Cùng ba con số ấy còn quay lại nhiều lần
Tỉ lệ nền, tỉ lệ giữ đúng và tỉ lệ giữ nhầm cũng quyết định chất lượng của dữ liệu suy luận tổng hợp ở [MT5](lesson:mt-reasoning-data), và của một vòng tự huấn luyện có bộ lọc ở [SI2](lesson:rsi-self-training). Ở đâu có một bộ chấm đứng trước dữ liệu huấn luyện, ở đó bạn nên hỏi ngay ba con số này.
:::

Siết ngưỡng cũng có giá của nó. Trang viết bằng phương ngữ, hoặc thuộc lĩnh vực hiếm, hay bị bộ lọc cho điểm thấp, và chúng sẽ biến mất đầu tiên. Vì vậy, như đã nói ở đầu bài, hãy đọc cả phần bị loại, chia theo ngôn ngữ và lĩnh vực.

[[25 summary]]
.items
- Trích chữ, lọc, tách token và trộn đều góp phần quyết định mô hình học gì, nên chúng phải có mặt trong bảng kê.
- Tỉ lệ tài liệu và tỉ lệ token được chấm có thể cách nhau rất xa. Hãy đếm tại nơi tính loss.
- Che loss ở ranh giới và chặn attention qua ranh giới là hai việc riêng. Làm một việc chưa đủ để tách hai tài liệu.
[[/]]

[[26 reflist]]
[[/]]

[[27 quiz]]
.qs
Q: Mỗi lần lấy mẫu, bạn chọn nguồn A với xác suất $0{,}6$ và B với xác suất $0{,}4$. Tài liệu A trung bình có 100 token được chấm, B có 300. B chiếm khoảng bao nhiêu phần số token được chấm?
A) 40%
B) 75%
C) 33%
*D) 67%
>A) 40% là tỉ lệ tài liệu của B. Mỗi tài liệu B dài gấp ba tài liệu A, nên phần token của nó lớn hơn nhiều.
>B) Bạn đã tính $300/(100+300)$ như khi hai nguồn được chọn đều nhau. Ở đây A được chọn thường hơn, nên phải nhân độ dài với xác suất chọn.
>C) 33% là phần của A, $60/180$. Câu hỏi hỏi phần của B.
E: Trung bình mỗi lần lấy, A góp $0{,}6\times100=60$ token, B góp $0{,}4\times300=120$ token. Phần của B là $120/180\approx67\%$, dù B chỉ chiếm 40% số tài liệu.
S: LM1.3

Q: Bạn muốn điểm trên tập kiểm tra phản ánh khả năng xử lý tài liệu thật sự mới. Trước khi chia tập, bước nào là cần?
*A) Gom bản gốc với bản gần trùng rồi chia theo nhóm
B) Xáo kỹ mọi dòng để hai tập có cùng phân phối
C) Lọc trùng tuyệt đối từng byte là đủ
D) Chia theo thời gian, lấy bài mới nhất làm tập kiểm tra
>B) Xáo mọi dòng rồi chia chính là cách đưa bản gốc vào tập huấn luyện và bản sửa vào tập kiểm tra. Mô hình được chấm trên bài nó đã học.
>C) Lọc trùng tuyệt đối bỏ sót các bản sửa vài chữ. Cần lọc gần trùng, rồi đưa cả nhóm về một phía.
>D) Chia theo thời gian có giúp, nhưng bài đăng lại, trang sao chép và ngày tháng ghi sai vẫn lọt sang tập kiểm tra.
E: Gom trước, chia sau: xếp tài liệu gần trùng hoặc cùng gốc vào một nhóm rồi đưa cả nhóm về một phía. Nếu xáo dòng rồi mới chia, bản gốc và bản sửa rơi về hai phía, và điểm kiểm tra đẹp hơn thực tế.
S: LM1.2

Q: Hai tài liệu được ghép chung một chuỗi, và ta đã che loss ở bước chuyển giữa chúng. Khi đoán token của tài liệu sau, mô hình còn nhìn thấy tài liệu trước không?
A) Không, vì đã có `EOS` ngăn giữa hai bên
B) Không, vì loss ở ranh giới đã bị che
*C) Có, trừ khi ta chặn luôn cả attention
D) Không, vì vị trí đã được đánh lại từ 0
>A) `EOS` chỉ là một token như mọi token khác. Nhiều đường ống còn cố ý để attention đi qua nó, coi nó như dấu ngăn.
>B) Che loss chỉ quyết định token nào được chấm. Token nào được nhìn thấy là việc của attention.
>D) Đặt lại vị trí chỉ đổi số thứ tự của token. Mặt nạ attention vẫn cho tài liệu sau nhìn thấy tài liệu trước.
E: Che loss quyết định token nào được chấm, còn attention mới quyết định token nào được nhìn thấy. Đích giống hệt lúc đứng riêng nhưng ngữ cảnh đã khác. Muốn tách thật sự, phải chặn attention, đặt lại vị trí và chia loss cho cùng số đích.
S: LM1.4

Q: Bạn đọc một nguồn nhỏ cố định nhiều lượt hơn trước. Số tài liệu khác nhau mà mô hình được học có tăng không?
A) Có, số tài liệu khác nhau tăng theo số lượt
*B) Không, chỉ tăng ảnh hưởng của nguồn ấy
C) Có, vì mỗi lượt xáo ra một thứ tự mới
D) Không, và nó không đổi điều mô hình học
>A) Đọc lại thì gặp lại đúng những tài liệu cũ. Số tài liệu khác nhau vẫn giữ nguyên.
>C) Thứ tự mới không tạo ra nội dung mới. Mô hình vẫn chỉ thấy những tài liệu ấy, theo một trình tự khác.
>D) Tần suất gặp đổi thì điều mô hình học cũng đổi: nguồn đọc nhiều lượt có ảnh hưởng lớn hơn. Vì thế báo cáo phải ghi số lượt đọc.
E: Mô hình gặp lại đúng những tài liệu cũ, thường xuyên hơn. Tần suất đổi nên điều nó học cũng đổi, nhưng không có nội dung mới nào.
S: LM1.3

Q: Nguồn có 25% trang tốt. Bộ lọc giữ được 80% trang tốt và giữ nhầm 10% trang kém. Trong số trang được giữ lại, khoảng bao nhiêu phần là trang tốt?
A) $0{,}80$
B) $0{,}89$
C) $0{,}20$
*D) $0{,}73$
>A) $0{,}80$ là phần trang tốt được giữ lại. Câu hỏi đi chiều ngược: trong đống được giữ, bao nhiêu là trang tốt.
>B) Bạn đã tính $0{,}8/(0{,}8+0{,}1)$, coi trang tốt và trang kém đông như nhau. Trang kém đông gấp ba, nên 10% của chúng vẫn nhiều.
>C) Bạn đã chia 200 trang tốt được giữ cho cả 1000 trang. Mẫu số phải là số trang được giữ, $200+75$.
E: Trên 1000 trang: 250 trang tốt, giữ được 200; 750 trang kém, giữ nhầm 75. Precision là $200/275\approx0{,}73$. Trang kém đông gấp ba từ đầu, nên một tỉ lệ giữ nhầm nhỏ vẫn để lọt khá nhiều.
S: LM1.6
[[/]]
