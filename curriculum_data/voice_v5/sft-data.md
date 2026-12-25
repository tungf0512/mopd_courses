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
.pre SF1 về mặt nạ và phép dịch nhãn một ô, B2 về cách chữ bị tách thành token, B4 về khuôn hội thoại.
.next SF3 ghép nhiều ví dụ vào một hàng và đếm token. SF4 bàn cách chọn công thức và đánh giá. FW3 có ví dụ khuôn hội thoại cụ thể, HF1 nói về dữ liệu phản hồi và tiêu chí chấm.
[[/]]

## SF2.1 | Một mẫu dữ liệu cần nhiều hơn hai cột chữ

"Có, bạn nên uống." Câu trả lời này đúng hay sai? Không ai biết, nếu không thấy câu hỏi và hoàn cảnh. Dữ liệu SFT cũng thế. Một mẫu tốt phải giữ được nhiệm vụ, các lượt lời kèm vai (hệ thống, người dùng, trợ lý, công cụ), câu trả lời mẫu, và nguồn gốc của nó. Nếu trong lúc xử lý bạn làm rơi chỉ dẫn hệ thống hay đổi mô tả công cụ, nhãn không còn nói điều mà người viết nó muốn nói. [HF1](lesson:hf-data) bàn về nguồn phản hồi và tiêu chí chấm, bài này lo phần từ hội thoại tới token.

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

SF1 cho sẵn mặt nạ `[0, 0, 1, 1]`. Bây giờ ta phải tự quyết định đặt số 1 vào đâu. Lấy một cuộc hội thoại: người dùng hỏi thời tiết, trợ lý gọi công cụ, công cụ trả về nhiệt độ, trợ lý trả lời. Có ba cách chấm thường gặp:

- **Cả chuỗi:** mọi token đều được chấm, kể cả câu hỏi.
- **Phần hoàn thành:** mỗi mẫu chia thành prompt và phần còn lại, chỉ phần còn lại được chấm. Nếu phần ấy chứa cả lời gọi, kết quả công cụ lẫn câu trả lời thì tất cả đều bị chấm.
- **Chỉ trợ lý:** chỉ chấm những đoạn do trợ lý viết, có thể gồm nhiều đoạn rải rác, hoặc chỉ lượt cuối nếu bạn chọn vậy.

Khi hội thoại chỉ có một câu hỏi và một câu trả lời, hai cách sau trùng nhau, nên rất dễ tưởng chúng là một. Có công cụ chen vào giữa là chúng tách ra ngay. Kết quả nhiệt độ do công cụ viết, mô hình không phải học cách bịa ra nó, nên thường được che. Ngược lại, lời gọi công cụ với các tham số của nó đúng là việc của trợ lý, và cần được chấm dù trông không giống văn xuôi. Cũng nhớ từ SF1: che loss không xóa nội dung khỏi ngữ cảnh. Trợ lý vẫn đọc kết quả công cụ để trả lời.

## SF2.3 | Đánh dấu từ cấu trúc, đừng dò tìm trong chữ

Đã chọn chỉ chấm trợ lý, ta cần biết đoạn nào là của trợ lý. Cách nghĩ ra đầu tiên thường là tìm chữ "assistant" trong chuỗi. Cách này hỏng ngay khi người dùng dán một đoạn hội thoại khác vào câu hỏi của họ. Hãy để chính bước dựng khuôn, nơi vẫn còn biết lượt nào của ai, ghi lại vị trí từng đoạn.

Có một cái bẫy tinh vi hơn. Bạn tách token riêng phần prompt, đếm được bao nhiêu token thì che bấy nhiêu ở đầu chuỗi đầy đủ. Nghe hợp lý, nhưng bộ tách token có thể gộp ký tự cuối của prompt với ký tự đầu của câu trả lời thành một token. Khi ấy dãy số của prompt không còn là phần đầu của dãy số đầy đủ. Khuôn hội thoại đôi khi cũng dựng prompt đứng một mình hơi khác so với khi có câu trả lời theo sau.

:::slow Một dấu cách nuốt mất câu trả lời
Prompt kết thúc bằng `Đáp:` rồi một dấu cách, câu trả lời là `Có`. Tách riêng prompt, giả sử ta được hai token: `Đáp:` và `␣` (dấu cách). Bạn ghi nhớ "che hai token đầu". Tách cả chuỗi, dấu cách dính vào chữ sau, cũng được hai token: `Đáp:` và `␣Có`. Che hai token đầu là che luôn câu trả lời, mẫu này không dạy gì nữa. Đếm đúng mà che sai, vì hai lần tách không cắt ở cùng một chỗ.
:::

Bản TRL mà bài này đọc xử lý bằng cách lấy phần đầu chung dài nhất của hai dãy, và cảnh báo khi prompt không phải là phần đầu của chuỗi đầy đủ. Khi gặp cảnh báo đó, đừng cộng thêm một độ lệch cho vừa kích thước. Lấy một hội thoại ngắn, có công cụ và có đoạn trích dẫn, in từng token kèm nhãn, rồi sửa ở bước dựng khuôn.

## SF2.4 | Ba token hay bị lẫn, và chuyện cắt ngắn

Token đáng canh nhất trong phần được chấm là token cuối cùng, vì nó dạy mô hình dừng. Khổ nỗi có ba token trông giống nhau. EOS báo hết cả chuỗi, EOT báo hết một lượt nói, còn PAD chỉ là miếng độn cho các hàng dài bằng nhau. Tùy mô hình, EOS và EOT có thể là một hoặc hai token, và nhiều khi người ta dùng luôn EOS làm PAD cho tiện.

Lúc đó, nếu bạn che mọi vị trí có mã bằng mã của PAD, bạn che luôn EOS thật ở cuối câu trả lời. Mô hình học xong có thể nói mãi không dừng. Hãy che theo độ dài thật của từng hàng, đừng che theo mã token. Cũng kiểm tra xem khuôn đã tự thêm token kết thúc chưa, để khỏi thêm hai lần.

Dấu dừng còn có thể mất theo cách khác. Khi chuỗi quá dài phải cắt, phần bị mất thường lại là câu trả lời, vì nó nằm cuối. Có mẫu mất hẳn câu trả lời và không còn gì để chấm. Bạn cần quyết định trước: bỏ mẫu ấy, hay giữ với loss bằng 0, nhưng đừng để phép chia cho 0 quyết định hộ. Có mẫu bị cắt giữa chừng, thậm chí giữa một đoạn JSON. Giữ lại cũng được, miễn là đừng dán thêm token kết thúc vào chỗ cắt, vì như thế là dạy mô hình dừng ngang câu.

Sau cùng, đếm số mẫu và token trước và sau khi xử lý. Mẫu dài hay tập trung ở vài loại nhiệm vụ, nên bước cắt có thể lặng lẽ xóa gần hết một loại.

## SF2.5 | Thêm dữ liệu là thêm điều gì?

Nhân đôi một mẫu thì có thêm dữ liệu không? Số dòng tăng, nhưng mô hình chỉ gặp lại đúng mẫu ấy với trọng số gấp đôi. Vậy khi nói "nhiều dữ liệu hơn", hãy hỏi tiếp: nhiều hơn về loại nhiệm vụ, về người dùng, về ngôn ngữ, hay chỉ nhiều hơn về số dòng? Câu trả lời mẫu có đúng không? Và khi lọc trùng theo từng ký tự, những bài chỉ khác nhau vài con số trong cùng một khuôn vẫn lọt qua, rồi rơi vào cả tập huấn luyện lẫn tập kiểm định.

LIMA hay được dẫn ra để nói rằng ít mà tốt là đủ. Bài báo ấy cho thấy khoảng 1.000 mẫu chọn kỹ làm được khá nhiều việc với mô hình gốc và cách đánh giá của họ. Mô hình gốc của bạn yếu hơn, nhiệm vụ khó hơn, hoặc người dùng khác đi thì kết quả có thể khác. Thay vì tin hay bác khẩu hiệu, hãy làm một thí nghiệm nhỏ: thay đổi số mẫu, rồi thay đổi độ đa dạng, mỗi lần một thứ, và xem điểm kiểm định đi về đâu.

## SF2.6 | Tỉ lệ trộn chính là phân phối bạn dạy

Có hai nguồn, bạn bốc đều mỗi bên một nửa số mẫu. Mô hình có học hai nguồn ngang nhau không? Chưa chắc. Gọi $p_j$ là xác suất bốc nguồn $j$ và $T_j$ là số token được chấm trung bình của một mẫu trong nguồn ấy. Khi loss lấy trung bình trên mọi token, phần đóng góp của nguồn $j$ tỉ lệ với $p_jT_j$. Bốc đều, nguồn A có câu trả lời 40 token, nguồn B 400 token: $0{,}5\times40=20$ so với $0{,}5\times400=200$, tức B chiếm $200/220\approx91\%$ của loss. Đây đúng là phép tính ở [LM1](lesson:lm-corpus), chỉ đổi tài liệu thành cuộc hội thoại.

Dữ liệu đã qua chọn lọc cũng là một phân phối riêng. Nếu bạn sinh nhiều câu trả lời rồi giữ lại những câu được mô hình phần thưởng chấm cao, tập thu được phản ánh cả sở thích của bộ lọc, không giống phân phối câu hỏi ngoài đời. [HF5](lesson:hf-selection) phân biệt cách làm này với RL. Hãy lưu phiên bản của mô hình sinh, bộ lọc, bộ kiểm tra và tỉ lệ được giữ.

Cuối cùng là xung đột. Hai nguồn dạy hai kiểu trả lời trái ngược cho cùng một ngữ cảnh thì mô hình không có cách nào biết nên theo ai. Nó sẽ trộn lẫn, hoặc nghiêng về nguồn nặng hơn. Muốn nó phân biệt, ngữ cảnh phải chứa manh mối, chẳng hạn một chỉ dẫn hệ thống khác nhau cho mỗi kiểu.

:::far Hai nguồn cãi nhau cũng là hai teacher cãi nhau
Cross-entropy kéo mô hình tới phân phối của dữ liệu. Nếu 70% dữ liệu trả lời A và 30% trả lời B cho cùng một câu hỏi, đích là $(0{,}7;\,0{,}3)$, chẳng phải A cũng chẳng phải B. [KD3](lesson:kd-mixtures) tính đúng như vậy khi trộn forward KL từ nhiều teacher: đích là trung bình cộng của họ. Điều đáng ngẫm là loss thấp nhất vẫn dương dù mô hình đã khớp hoàn hảo. Bạn có thể tính mức sàn ấy bằng entropy ở F2.
:::

## SF2.7 | Tên cờ nói một đằng, nhãn nói một nẻo

Các thư viện SFT có sẵn cờ để làm hộ bạn những việc trên. Trong bản TRL mà bài đọc, thư viện lấy mặt nạ của trợ lý khi khuôn hội thoại hỗ trợ, đặt nhãn $-100$ (giá trị quy ước mà hàm loss sẽ bỏ qua) ở những chỗ không chấm, và có chốt kiểm tra cho dữ liệu tiền xử lý sẵn mang mặt nạ mà thiếu nhãn. Phiên bản khác hoặc bộ gom batch khác có thể làm khác. Vì vậy bật `assistant_only_loss` mới chỉ là nói ra ý muốn. Bằng chứng nằm ở dãy nhãn cuối cùng, sau khi đã dựng khuôn, tách token và cắt ngắn.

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
Q: Sau câu hỏi về thời tiết là ba đoạn: lời gọi công cụ, kết quả công cụ và câu trả lời. Bạn đổi từ chấm "phần hoàn thành" sang chấm mọi đoạn do trợ lý viết. Điều gì thay đổi?
A) Không gì cả, vì cả ba đoạn đều nằm sau prompt
*B) Kết quả công cụ thôi được chấm, hai đoạn kia vẫn chấm
C) Chỉ còn câu trả lời được chấm, hai đoạn kia thì không
D) Kết quả công cụ bị xóa khỏi ngữ cảnh mà trợ lý đọc
>A) Đúng là cả ba đoạn nằm sau prompt, nhưng cách chấm mới hỏi ai viết chứ không hỏi đoạn nằm ở đâu. Kết quả công cụ không do trợ lý viết.
>C) Bạn đã bỏ sót lời gọi công cụ. Nó trông không giống văn xuôi, nhưng chính trợ lý viết ra tên công cụ và các tham số.
>D) Bạn đang gộp "không chấm" với "không cho đọc". Nhãn bị che chỉ mất phần loss, còn trợ lý vẫn đọc nhiệt độ để trả lời.
E: Một bên cắt theo ranh giới giữa prompt và phần còn lại, bên kia cắt theo người viết. Kết quả công cụ không do trợ lý viết nên được che, còn lời gọi công cụ đúng là việc của trợ lý nên vẫn được chấm. Che loss cũng không xóa gì khỏi ngữ cảnh.
S: SF2.2

Q: Bạn tách token riêng phần prompt, đếm được $n$ token, rồi che $n$ token đầu của chuỗi đầy đủ. Vì sao cách này có thể che sai chỗ?
A) Vì mặt nạ nhân quả làm bộ tách token đọc ranh giới khác đi
B) Vì phép dịch nhãn làm prompt dài thêm một token
*C) Vì chữ ở ranh giới có thể bị gộp thành token khác
D) Vì BPE học lại các phép gộp mỗi khi gặp chuỗi mới
>A) Mặt nạ nhân quả nằm trong attention của mô hình. Lúc chữ được tách thành token, mô hình còn chưa chạy.
>B) Dịch nhãn chỉ đổi việc ô nào đoán token nào, nó không thêm token vào prompt. Chỗ hỏng có từ trước đó, ngay lúc tách chữ.
>D) Bảng gộp của BPE đã cố định từ khi huấn luyện bộ tách token. Cùng một bảng ấy vẫn cho kết quả khác khi chữ đứng cạnh nhau thay đổi.
E: Bộ tách token nhìn cả chuỗi khi gộp, nên ký tự cuối của prompt có thể dính với ký tự đầu của câu trả lời. Khuôn hội thoại cũng có khi dựng prompt đứng riêng hơi khác. Các luật gộp của BPE thì đã cố định từ trước; thứ thay đổi là chữ đứng cạnh nhau. Hãy so hai dãy số thật thay vì đếm độ dài.
S: SF2.3

Q: PAD và EOS dùng chung một mã, và bạn che mọi vị trí có mã ấy. Mô hình học xong dễ gặp chuyện gì?
*A) Viết mãi không dừng, vì EOS thật cũng bị che
B) Dừng quá sớm, vì PAD được học như dấu kết thúc
C) Chèn PAD vào giữa câu, vì miếng độn vẫn được chấm
D) Không sao cả, vì EOS thật vẫn còn trong ngữ cảnh
>B) Điều này xảy ra khi bạn quên che PAD. Ở đây PAD bị che hết, nên không ô đệm nào dạy mô hình dừng.
>C) Miếng độn đã bị che cùng với EOS nên không góp gì vào loss. Mô hình không được dạy viết PAD ở đâu cả.
>D) Có mặt trong ngữ cảnh mới là để đọc. Muốn biết lúc nào phải dừng, mô hình cần được chấm khi đoán đúng token EOS ấy.
E: Mã token không cho biết đó là dấu dừng thật hay miếng độn, nên cả hai cùng mất khỏi loss và không ai dạy mô hình dừng. EOS còn nằm trong chuỗi cũng không giúp gì, vì mô hình chỉ học đoán những token được chấm. Hãy che theo độ dài thật của từng hàng.
S: SF2.4

Q: Đọc xong bài báo LIMA, một bạn đề nghị chỉ giữ 1.000 mẫu chọn kỹ cho dự án của nhóm. Bạn nên trả lời thế nào?
A) Đồng ý, vì bài báo cho thấy 1.000 mẫu là đủ cho SFT
B) Từ chối, vì càng nhiều dòng dữ liệu thì mô hình càng tốt
C) Từ chối, vì kết quả ấy nói về pretraining, không phải SFT
*D) Thử đổi số mẫu và độ đa dạng, rồi xem điểm kiểm định
>A) Bạn đang mang con số 1.000 ra khỏi thiết lập của nó. Mô hình gốc và cách đánh giá trong bài báo có thể khác hẳn dự án của nhóm.
>B) Chép mỗi dòng thành hai thì số dòng gấp đôi mà mô hình không gặp thêm điều gì mới. Số dòng một mình chưa nói lên chất lượng.
>C) LIMA đúng là một thí nghiệm về SFT, nên lý do này không đứng được. Điều cần ngại là mô hình và nhiệm vụ của bạn khác với của họ.
E: LIMA cho thấy ít mẫu chọn kỹ có thể làm được nhiều việc, với mô hình gốc và cách đánh giá của họ. Mô hình hay nhiệm vụ của nhóm khác đi thì kết quả có thể khác, nên phải thử. Thêm dòng cũng chưa chắc tốt hơn: nhân đôi một mẫu chỉ làm trọng số của nó gấp đôi.
S: SF2.5
[[/]]
