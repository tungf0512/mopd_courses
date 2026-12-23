@lesson sft-data | SF2 | Dữ liệu SFT: Chat Template, Roles/Tools, EOS, Spans, Quality & Splits
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.h3.p.p.quiz
@title
Dữ liệu SFT: từ cuộc hội thoại tới từng nhãn
@short
Dữ liệu chat và mặt nạ
@lede
Một cuộc hội thoại rất dễ đọc với người. Để mô hình học được từ nó, ta phải biến nó thành một dãy số và quyết định từng số một: chỗ này chấm, chỗ kia không. Trên đoạn đường ngắn ngủi ấy có khá nhiều chỗ để vấp.
@studio
- Lấy một cuộc hội thoại có trợ lý gọi công cụ thời tiết rồi trả lời. Chỉ ra cho một bạn mới học: đoạn nào chỉ là ngữ cảnh, đoạn nào được chấm, và vì sao kết quả công cụ khác với lời gọi công cụ.
- Tự lập bảng ba cột gồm vị trí, token, nhãn cho ví dụ tám token trong lab. Rồi cắt bảng ở vị trí thứ ba và nói xem chương trình nên làm gì với ví dụ còn lại.
- Bạn nhận một tập SFT gom từ ba nguồn. Hãy viết danh sách những gì phải kiểm tra trước khi huấn luyện: khuôn hội thoại, nguồn gốc, số token được chấm theo từng nguồn, tỉ lệ trộn, bản trùng và cách chia tập.
@body

[[0 meaning]]
.why Hai người dùng cùng một tập hội thoại vẫn có thể dạy ra hai mô hình khác nhau, chỉ vì khuôn, mặt nạ hoặc cách cắt không giống nhau. Bài này đi theo một mẫu dữ liệu từ lúc còn là lời thoại tới lúc thành nhãn, và dừng ở mỗi chỗ nó có thể hỏng.
.learn
- Phân biệt ba kiểu chấm: cả chuỗi, phần hoàn thành, và chỉ lời trợ lý.
- Đánh dấu đúng đoạn được chấm, kể cả khi có gọi công cụ và khi ranh giới token bị xô lệch.
- Xử lý việc cắt ngắn, ví dụ không còn nhãn, và ba token hay bị lẫn là EOS, EOT, PAD.
- Kiểm tra nguồn gốc, tỉ lệ trộn, bản trùng và cách chia tập, và biết kết quả "ít dữ liệu mà tốt" áp dụng tới đâu.
.pre B2, B4 và SF1. HF1 giúp bạn hiểu dữ liệu phản hồi và tiêu chí chấm.
.next SF3 ghép nhiều ví dụ vào một hàng và đếm token. SF4 bàn cách chọn công thức và đánh giá. FW3 có ví dụ khuôn hội thoại cụ thể.
[[/]]

## SF2.1 | Một mẫu dữ liệu cần nhiều hơn hai cột chữ

"Có, bạn nên uống." Câu trả lời này đúng hay sai? Không ai biết, nếu không thấy câu hỏi và hoàn cảnh. Dữ liệu SFT cũng thế. Một mẫu tốt phải giữ được nhiệm vụ, các lượt lời kèm vai (hệ thống, người dùng, trợ lý, công cụ), câu trả lời mẫu, và nguồn gốc của nó. Cùng một câu trả lời có thể đúng dưới chỉ dẫn hệ thống này mà sai dưới chỉ dẫn khác. Nếu trong lúc xử lý bạn làm rơi chỉ dẫn hay đổi mô tả công cụ, nhãn không còn nói điều mà người viết nó muốn nói. [HF1](lesson:hf-data) bàn về nguồn phản hồi và tiêu chí chấm, bài này lo phần từ hội thoại tới token.

Trên đường đi, một mẫu dữ liệu có ba hình dạng. Đầu tiên là danh sách lượt lời có cấu trúc. Khuôn hội thoại (*chat template*) biến danh sách ấy thành một chuỗi chữ có xen token đặc biệt. Rồi bộ tách token biến chuỗi thành dãy số. Mỗi họ mô hình có khuôn riêng, một mô hình cũng có thể học nhiều khuôn. Điều bạn cần giữ là khuôn lúc dùng khớp với khuôn lúc học, kể cả đoạn mở đầu báo cho mô hình "tới lượt bạn nói".

[[4 anim]]
% scene=shift id=anim-sft-data-1
.lens Theo dõi token kết thúc. Nếu nó bị che, mô hình không bao giờ được dạy lúc nào nên dừng.
[[/]]

[[5 conceptlab]]
% model=reduction id=sft-data-lab-1
.lens Giữ loss trung bình của từng câu, chỉ thay số token được chấm. Câu dài ảnh hưởng tới hai kiểu trung bình khác nhau thế nào?
[[/]]

## SF2.2 | Chấm cả chuỗi, chấm phần cuối, hay chỉ chấm trợ lý?

Lấy một cuộc hội thoại: người dùng hỏi thời tiết, trợ lý gọi công cụ, công cụ trả về nhiệt độ, trợ lý trả lời. Có ba cách chấm thường gặp:

- **Cả chuỗi:** mọi token đều được chấm, kể cả câu hỏi.
- **Phần hoàn thành:** mỗi mẫu chia thành prompt và phần còn lại, chỉ phần còn lại được chấm. Nếu phần ấy chứa cả lời gọi, kết quả công cụ lẫn câu trả lời thì tất cả đều bị chấm.
- **Chỉ trợ lý:** chỉ chấm những đoạn do trợ lý viết, có thể gồm nhiều đoạn rải rác, hoặc chỉ lượt cuối nếu bạn chọn vậy.

Khi hội thoại chỉ có một câu hỏi và một câu trả lời, hai cách sau trùng nhau, nên rất dễ tưởng chúng là một. Có công cụ chen vào giữa là chúng tách ra ngay. Kết quả nhiệt độ do công cụ viết, mô hình không phải học cách bịa ra nó, nên thường được che. Ngược lại, lời gọi công cụ với các tham số của nó đúng là việc của trợ lý, và cần được chấm dù trông không giống văn xuôi. Cũng nhớ từ SF1: che loss không xóa nội dung khỏi ngữ cảnh. Trợ lý vẫn đọc kết quả công cụ để trả lời.

## SF2.3 | Đánh dấu từ cấu trúc, đừng dò tìm trong chữ

Làm sao biết đoạn nào là của trợ lý? Cách nghĩ ra đầu tiên thường là tìm chữ "assistant" trong chuỗi. Cách này hỏng ngay khi người dùng dán một đoạn hội thoại khác vào câu hỏi của họ. Hãy để chính bước dựng khuôn, nơi vẫn còn biết lượt nào của ai, ghi lại vị trí từng đoạn.

Có một cái bẫy tinh vi hơn. Bạn tách token riêng phần prompt, đếm được bao nhiêu token thì che bấy nhiêu ở đầu chuỗi đầy đủ. Nghe hợp lý, nhưng bộ tách token có thể gộp ký tự cuối của prompt với ký tự đầu của câu trả lời thành một token. Khi ấy dãy số của prompt không còn là phần đầu của dãy số đầy đủ. Khuôn hội thoại đôi khi cũng dựng prompt đứng một mình hơi khác so với khi có câu trả lời theo sau.

Bản TRL mà bài này đọc xử lý bằng cách lấy phần đầu chung dài nhất của hai dãy, và cảnh báo khi prompt không phải là phần đầu của chuỗi đầy đủ. Khi gặp cảnh báo đó, đừng cộng thêm một độ lệch cho vừa kích thước. Lấy một hội thoại ngắn, có công cụ và có đoạn trích dẫn, in từng token kèm nhãn, rồi sửa ở bước dựng khuôn.

## SF2.4 | Ba token hay bị lẫn, và chuyện cắt ngắn

EOS báo hết cả chuỗi. EOT báo hết một lượt nói. PAD chỉ là miếng độn cho các hàng dài bằng nhau. Tùy mô hình, EOS và EOT có thể là một hoặc hai token, và nhiều khi người ta dùng luôn EOS làm PAD cho tiện. Lúc đó, nếu bạn che mọi vị trí có mã bằng mã của PAD, bạn che luôn EOS thật ở cuối câu trả lời. Mô hình học xong có thể nói mãi không dừng. Hãy che theo độ dài thật của từng hàng, đừng che theo mã token. Cũng kiểm tra xem khuôn đã tự thêm token kết thúc chưa, để khỏi thêm hai lần.

Khi chuỗi quá dài phải cắt, phần bị mất thường lại là câu trả lời, vì nó nằm cuối. Có mẫu mất hẳn câu trả lời và không còn gì để chấm. Bạn cần quyết định trước: bỏ mẫu ấy, hay giữ với loss bằng 0, nhưng đừng để phép chia cho 0 quyết định hộ. Có mẫu bị cắt giữa chừng, thậm chí giữa một đoạn JSON. Giữ lại cũng được, miễn là đừng dán thêm token kết thúc vào chỗ cắt, vì như thế là dạy mô hình dừng ngang câu. Sau cùng, đếm số mẫu và token trước và sau khi xử lý. Mẫu dài hay tập trung ở vài loại nhiệm vụ, nên bước cắt có thể lặng lẽ xóa gần hết một loại.

## SF2.5 | Thêm dữ liệu là thêm điều gì?

Nhân đôi một mẫu thì có thêm dữ liệu không? Số dòng tăng, nhưng mô hình chỉ gặp lại đúng mẫu ấy với trọng số gấp đôi. Vậy khi nói "nhiều dữ liệu hơn", hãy hỏi tiếp: nhiều hơn về loại nhiệm vụ, về người dùng, về ngôn ngữ, hay chỉ nhiều hơn về số dòng? Câu trả lời mẫu có đúng không? Và khi lọc trùng theo từng ký tự, những bài chỉ khác nhau vài con số trong cùng một khuôn vẫn lọt qua, rồi rơi vào cả tập huấn luyện lẫn tập kiểm định.

LIMA hay được dẫn ra để nói rằng ít mà tốt là đủ. Bài báo ấy cho thấy khoảng 1.000 mẫu chọn kỹ làm được khá nhiều việc với mô hình gốc và cách đánh giá của họ. Mô hình gốc của bạn yếu hơn, nhiệm vụ khó hơn, hoặc người dùng khác đi thì kết quả có thể khác. Thay vì tin hay bác khẩu hiệu, hãy làm một thí nghiệm nhỏ: thay đổi số mẫu, rồi thay đổi độ đa dạng, mỗi lần một thứ, và xem điểm kiểm định đi về đâu.

## SF2.6 | Tỉ lệ trộn chính là phân phối bạn dạy

Có hai nguồn, bạn bốc đều mỗi bên một nửa số mẫu. Mô hình có học hai nguồn ngang nhau không? Chưa chắc. Gọi $p_j$ là xác suất bốc nguồn $j$ và $T_j$ là số token được chấm trung bình của một mẫu trong nguồn ấy. Khi loss lấy trung bình trên mọi token, phần đóng góp của nguồn $j$ tỉ lệ với $p_jT_j$. Nguồn có câu trả lời dài gấp mười sẽ chiếm phần lớn loss dù số mẫu bằng nhau.

Dữ liệu đã qua chọn lọc cũng là một phân phối riêng. Nếu bạn sinh nhiều câu trả lời rồi giữ lại những câu được mô hình phần thưởng chấm cao, tập thu được phản ánh cả sở thích của bộ lọc, không giống phân phối câu hỏi ngoài đời. [HF5](lesson:hf-selection) phân biệt cách làm này với RL. Hãy lưu phiên bản của mô hình sinh, bộ lọc, bộ kiểm tra và tỉ lệ được giữ.

Cuối cùng là xung đột. Hai nguồn dạy hai kiểu trả lời trái ngược cho cùng một ngữ cảnh thì mô hình không có cách nào biết nên theo ai. Nó sẽ trộn lẫn, hoặc nghiêng về nguồn nặng hơn. Muốn nó phân biệt, ngữ cảnh phải chứa manh mối, chẳng hạn một chỉ dẫn hệ thống khác nhau cho mỗi kiểu.

## SF2.7 | Tên cờ nói một đằng, nhãn nói một nẻo

Trong bản TRL mà bài đọc, thư viện lấy mặt nạ của trợ lý khi khuôn hội thoại hỗ trợ, đặt nhãn $-100$ ở những chỗ không chấm, và có chốt kiểm tra cho dữ liệu tiền xử lý sẵn mang mặt nạ mà thiếu nhãn. Phiên bản khác hoặc bộ gom batch khác có thể làm khác. Vì vậy bật `assistant_only_loss` mới chỉ là nói ra ý muốn. Bằng chứng nằm ở dãy nhãn cuối cùng, sau khi đã dựng khuôn, tách token và cắt ngắn.

Lab bên dưới cho sẵn các mặt nạ rồi để bạn dựng nhãn, đếm số token được chấm, thử cắt ngắn và tính trọng số nguồn. Nó không chạy bộ tách token thật. Với dữ liệu của mình, bạn hãy làm một việc trước khi nghĩ tới learning rate hay số GPU: in ra một mẫu, chỉ vào từng token được chấm và nói vì sao nó được chấm. Nói trôi chảy được hết thì hãy huấn luyện.

[[24 code]]
.title SF2 · Dựng nhãn từ mặt nạ và đếm token được chấm
.prompt Có 8 token: ba token ngữ cảnh, hai token trợ lý, một token kết quả công cụ, rồi hai token trợ lý. Hãy đoán số token được chấm khi không che gì, khi chấm phần hoàn thành, và khi chỉ chấm trợ lý. Sau đó cắt chuỗi còn 3 token và đoán nhãn.
.explain Số token được chấm sau khi dịch nhãn lần lượt là 7, 5 và 4. Chênh lệch giữa 5 và 4 chính là token kết quả công cụ. Cắt còn 3 token thì mọi nhãn đều là $-100$, tức mẫu này không dạy gì nữa. Dòng áp chót cho thấy prompt có ba token nhưng chỉ hai token đầu khớp với chuỗi đầy đủ, đúng cái bẫy ở mục SF2.3.
[[/]]

[[25 summary]]
.items
- Muốn biết mô hình được dạy gì, hãy nhìn dãy nhãn cuối cùng sau khi dựng khuôn, tách token và cắt ngắn, đừng chỉ đọc tên cờ cấu hình.
- Khi EOS được dùng làm PAD, che theo mã token sẽ xóa luôn dấu dừng. Mẫu bị cắt hết câu trả lời cần được bỏ hoặc đếm riêng.
- Chất lượng, độ đa dạng, tỉ lệ trộn và cách chia tập đều phải xét theo nhiệm vụ. Con số 1.000 mẫu của LIMA thuộc về thiết lập của họ.
[[/]]

[[26 reflist]]
[[/]]

Hai bài về bộ tách token giúp bạn hiểu rõ hơn chuyện ranh giới bị xô lệch: [TK1](lesson:tk-text) nói về vị trí ký tự trước và sau khi chuẩn hóa văn bản, [TK2](lesson:tk-bpe) nói về cách BPE gộp token. Nếu bạn thêm token đặc biệt mới, [EM1](lesson:em-lookup) chỉ cách mở rộng bảng embedding và lớp đầu ra cho khớp.

## SF2.8 | Lọc trùng khi mỗi mẫu là một cuộc hội thoại

Bạn gặp hai dòng có cùng câu hỏi nhưng khác câu trả lời, do cùng một câu được giao cho hai người viết. Đây có phải bản trùng cần xóa không? Không hẳn, vì cả hai câu trả lời đều có thể tốt. Nhưng nếu một dòng vào tập huấn luyện, dòng kia vào tập kiểm định, thì câu hỏi kiểm định không còn mới nữa. Cách làm hợp lý là giữ cả hai và cho chúng vào *cùng một phía*. Với hội thoại nhiều lượt, hãy gom theo mã hội thoại hoặc theo khuôn mẫu gốc trước rồi mới chia. Lưu mã băm của danh sách lượt lời đã chuẩn hóa kèm phiên bản khuôn, để phân biệt hai mẫu trùng từ gốc với hai mẫu chỉ trùng nhau sau khi cắt ngắn.

Ở pretraining, lọc trùng thường nhắm vào cả tài liệu hoặc những đoạn chữ dài lặp lại. Ở SFT còn có vai người nói và nhãn chất lượng để cân nhắc. Nếu buộc phải chọn một trong hai câu trả lời, đừng mặc định câu dài hơn là tốt hơn. Hãy xem tiêu chí chấm, xem hai câu có bổ sung cho nhau không, và xem câu nào có nguy cơ dính tới tập đánh giá. [LM1](lesson:lm-corpus) áp dụng cùng cách nghĩ này cho kho dữ liệu pretraining.

[[31 quiz]]
.qs
Q: Phần hoàn thành của một mẫu chứa lời trợ lý, kết quả công cụ và một lượt người dùng. Chấm "phần hoàn thành" có giống "chỉ chấm trợ lý" không?
A) Có, vì cùng một chuỗi
*B) Không, vì phần hoàn thành gồm cả token không do trợ lý viết
C) Giống, chỉ khác tên trường dữ liệu
D) Có, vì kết quả công cụ luôn phải được chấm
E: Một bên cắt theo ranh giới prompt và phần còn lại, bên kia cắt theo người nói. Hai cách chỉ trùng nhau khi phần hoàn thành là đúng một câu trả lời của trợ lý.

Q: Vì sao dãy token của prompt đứng riêng có thể không phải là phần đầu của dãy token khi có thêm câu trả lời?
A) Vì mặt nạ nhân quả làm đổi bộ tách token
B) Chuyện này không bao giờ xảy ra
*C) Vì ký tự ở ranh giới có thể bị gộp token khác đi, hoặc khuôn dựng khác đi
D) Vì PAD luôn nằm bên trái
E: Bộ tách token nhìn cả chuỗi khi gộp. Hãy so hai dãy số thật, đừng đoán ranh giới bằng độ dài.

Q: PAD và EOS dùng chung một mã. Nếu che mọi vị trí có mã ấy thì hậu quả là gì?
*A) EOS thật cuối câu trả lời cũng bị che, mô hình không học được cách dừng
B) Không sao, kết quả luôn đúng
C) Mô hình dừng đúng lúc hơn
D) Kích thước từ điển giảm đi
E: Mã token cho biết đó là ký hiệu gì, không cho biết nó là dấu dừng thật hay miếng độn. Cần độ dài thật của từng hàng.

Q: Từ bài báo LIMA, ta rút ra được điều gì hợp lý nhất?
A) SFT không bao giờ dạy được kiến thức mới
B) Cứ có 1.000 mẫu là đủ
C) Số lượng dữ liệu không bao giờ có ích
*D) Ít mẫu chọn kỹ có thể rất hiệu quả trong thiết lập của họ, còn việc của bạn thì phải thử
E: Kết quả phụ thuộc vào mô hình gốc, dữ liệu và cách đánh giá. Hãy kiểm tra bằng thí nghiệm đổi số lượng và độ đa dạng.
[[/]]
