# tc-schema
## Mô hình viết chữ, người khác bấm nút
Bạn hỏi trợ lý: "Mai Hà Nội có mưa không?". Vài giây sau nó trả lời có, kèm nhiệt độ. Trông như mô hình vừa mở một trang thời tiết. Thật ra nó chỉ viết ra dòng này rồi dừng:

`{"name": "get_forecast", "arguments": {"city": "Hà Nội", "day": 1}}`

Một chương trình bình thường đứng bên ngoài đọc dòng chữ ấy, gọi dịch vụ thời tiết, rồi dán kết quả vào ngữ cảnh. Mô hình đọc tiếp và viết câu trả lời. Nó học được cả việc lúc nào nên viết dòng ấy, như [Toolformer](https://arxiv.org/abs/2302.04761) đã thử với máy tính, công cụ tìm kiếm và lịch. [A5](lesson:g6-agent) đã kể vòng lặp này từ phía agent. Hôm nay ta ngồi vào ghế của chương trình bên ngoài. Nó nhận được một chuỗi token, và phải quyết định xem chuỗi ấy có phải một lời gọi hay không.

Làm sao mô hình biết có công cụ `get_forecast`? Vì ta đã viết sẵn vào prompt: tên công cụ, một câu mô tả, và danh sách tham số kèm kiểu dữ liệu. Phần tham số thường viết bằng [JSON Schema](https://json-schema.org/understanding-json-schema/about), một cách mô tả hình dạng của dữ liệu JSON. Chẳng hạn `city` là chuỗi, `day` là số nguyên, cả hai đều bắt buộc.

## Ba cánh cửa và sáu lời gọi
Chương trình bên ngoài kiểm lần lượt ba điều. Đoạn chữ có đọc được thành JSON không? JSON ấy có khớp schema không? Và lời gọi có đúng điều người dùng muốn không? Ta cho sáu lời gọi, viết cho cùng câu hỏi về Hà Nội, đi qua ba cánh cửa ấy:

- Thiếu dấu ngoặc cuối: hỏng ngay cửa một.
- `"day": "mai"`: đọc được, nhưng schema đòi số nguyên.
- Quên hẳn `day`: thiếu tham số bắt buộc.
- Gọi `check_rain`: nghe rất hợp lý, chỉ có điều không ai cài công cụ ấy cả.
- `"day": 0`: qua hai cửa đầu, rồi trả về thời tiết hôm nay thay vì ngày mai.
- `"day": 1`: đúng.

Vậy có 5/6 đoạn đọc được, 2/6 khớp schema, 1/6 đúng ý. Trường hợp thứ tư, bịa ra công cụ, xảy ra cả với mô hình lớn. Bài báo [Gorilla](https://arxiv.org/abs/2305.15334) nêu hai điểm yếu của GPT-4 lúc đó khi viết lời gọi API: điền tham số không chính xác và bịa ra cách dùng API không có thật.

Hai cửa đầu là việc của máy: có luật, kiểm được từng ký tự. Vậy sao phải đợi mô hình viết xong mới kiểm? Ta có thể chặn ngay lúc nó đang viết.

## Một máy trạng thái đứng cạnh, che những token sai luật
Lấy một định dạng thật nhỏ: `{"day":`, rồi một hay nhiều chữ số, rồi `}`. Một máy trạng thái là danh sách các tình huống có thể xảy ra cùng luật đi từ tình huống này sang tình huống kia. Ở đây, sau dấu hai chấm chỉ được viết chữ số. Khi đã có ít nhất một chữ số thì được viết thêm chữ số, hoặc đóng ngoặc.

Mỗi khi mô hình sắp chọn token, máy cho biết token nào còn đi tiếp được. Những token khác bị đặt xác suất về 0, phần còn lại được chia lại cho đủ 1. Đây chính là phép cấm ở [SD5](lesson:sd-constraints), giờ dùng cho lời gọi công cụ. Lời gọi viết xong trọn vẹn thì chắc chắn khớp định dạng.

Kiểm cả từ điển hàng trăm nghìn token ở mỗi bước thì rất chậm. [Willard và Louf](https://arxiv.org/abs/2307.09702) nhận xét rằng câu trả lời chỉ phụ thuộc trạng thái đang đứng, nên có thể lập sẵn một bảng tra: ở trạng thái này, những token nào được phép. Lúc sinh chỉ còn việc tra bảng. Với ngoặc lồng nhau nhiều tầng, một danh sách trạng thái hữu hạn không đủ, vì phải nhớ đang nợ bao nhiêu dấu đóng. Khi ấy cần thêm một ngăn xếp, và bài báo cũng bàn tới loại ngữ pháp này.

## Token không dừng đúng chỗ dấu ngoặc
Luật JSON viết theo từng ký tự, còn mô hình viết theo từng token. Hai loại ranh giới này không trùng nhau. Ở [TK2](lesson:tk-bpe) bạn đã thấy BPE gộp những ký tự hay đứng cạnh nhau, và trong mã nguồn thì `{"` hay `":` đứng cạnh nhau suốt.

Trong từ điển 15 token của lab, chuỗi `{"day":12}` có tới 18 cách cắt. Riêng đoạn `12}` đã có ba: `12` rồi `}`; `1`, `2` rồi `}`; hoặc `1` rồi `2}`. Bộ kiểm tra phải chấp nhận cả ba, vì không biết trước mô hình sẽ đi đường nào.

Chỗ dễ sai là chỉ nhìn ký tự đầu của token. Sau `{"day":1`, token `2,` bắt đầu bằng một chữ số nên trông hợp lệ. Nhưng dấu phẩy phía sau mở ra một trường mà schema không có. Phải cho **cả token** đi qua máy trạng thái, từng ký tự một, rồi mới kết luận.

Còn chiều ngược lại: chặn `2}` vì "token này lạ quá" thì ta cấm oan một cách viết đúng, và ép mô hình vào kiểu cắt nó ít gặp lúc huấn luyện.

## Tính tay: bốn token, hai bị che
Tới chỗ khó nhất của bài. Mô hình vừa viết xong `"name": "` và sắp chọn tên công cụ. Bốn khả năng, theo xác suất của nó (số đồ chơi do ta đặt):

- `check_rain`: 0,40, công cụ bịa.
- `get_weather`: 0,30, thời tiết lúc này.
- `get_forecast`: 0,20, dự báo theo ngày.
- `Mai`: 0,10, viết lạc sang văn xuôi.

Token đầu và token cuối bị che. Còn lại 0,30 + 0,20 = 0,50. Chia lại, `get_weather` được 0,60 và `get_forecast` được 0,40.

Bạn có thể nghĩ: vậy là ta đang lấy mẫu từ mô hình gốc, chỉ bỏ các lời gọi hỏng. Nghĩ thế rất tự nhiên, vì ở riêng bước này phép chia lại đúng là xác suất có điều kiện. Nhưng "token này được phép" khác với "cả lời gọi viết xong hợp lệ". Giả sử sau `get_weather`, mô hình hay viết đơn vị là "độ C" trong khi schema chỉ nhận `c` hoặc `f`, nên tự viết xong hợp lệ chỉ 20% số lần. Sau `get_forecast` thì được 90%. Nhân lại:

$$0{,}30\times0{,}2=0{,}06,\qquad 0{,}20\times0{,}9=0{,}18,\qquad \frac{0{,}18}{0{,}06+0{,}18}=0{,}75$$

Trong các lời gọi hợp lệ mà mô hình **tự** viết được, `get_forecast` chiếm 75%. Che từng bước lại cho nó 40%. Thứ hạng đảo ngược, và công cụ bị đẩy lên là công cụ sai. [Grammar-Aligned Decoding](https://arxiv.org/abs/2405.21047) gọi đây là sự méo phân phối của cách che thông thường, rồi đề xuất một thuật toán ước lượng dần phần "tương lai còn hợp lệ bao nhiêu" từ những lần sinh trước.

Muốn đúng tuyệt đối thì cứ để mô hình viết tự do và bỏ câu hỏng. Ở đây tổng hai phần là 0,24, nên chỉ 24% số lần viết ra lời gọi hợp lệ, tức trung bình khoảng 4,2 lần viết cho một lần dùng được. Che thì một lần là xong. Bạn trả giá bằng thời gian hoặc bằng độ méo.

## Phần bị che là một tín hiệu, đừng vứt đi
Hợp lệ khác với đúng. Sau khi bật ràng buộc, cả sáu lời gọi ở mục 2 sẽ khớp schema, và biểu đồ "lỗi định dạng" về 0. Mô hình thì vẫn chưa biết nên gọi công cụ nào. Lỗi chỉ đổi chỗ, từ loại kêu to sang loại im lặng.

Vì vậy hãy ghi lại Z, tổng xác suất còn lại sau khi che. Ở ví dụ trên Z = 0,50, và −ln Z = 0,693 nat chính là KL giữa phân phối sau che và phân phối gốc tại bước đó. Đây là phép "bỏ đuôi rồi chuẩn hóa lại" ở [KL1](lesson:kl-partitions), chỉ khác là đuôi do ngữ pháp chọn thay vì do thứ hạng. Z nhỏ nghĩa là mô hình đang muốn viết một thứ khác hẳn, có thể vì mô tả công cụ khó hiểu, hoặc vì công cụ nó cần chưa có.

Khi dùng các mẫu này để học bằng RL còn một cái bẫy nữa. Giả sử bạn lưu log-prob sau khi che, 0,60 cho `get_weather`, rồi lúc huấn luyện tính lại từ mô hình không che, 0,30. Ratio ra 0,50 dù trọng số chưa đổi một chữ số nào. Cùng loại ratio giả bạn sẽ gặp ở [AG3](lesson:ag-loss-mask) khi mã hóa lại chữ thành token. Hai phía phải dùng cùng một mặt nạ.

Câu hỏi còn mở: nếu lúc luyện luôn che, mô hình không bao giờ thấy hậu quả của việc bịa công cụ, nên có thể không bao giờ bỏ được thói quen ấy. Bạn sẽ che từ đầu, che muộn, hay không che lúc luyện?

## Bảng mô tả nằm trong ngữ cảnh ở mọi lượt
Mô tả công cụ cũng là token. Lấy 20 công cụ, mỗi cái 150 token: 3.000 token trước khi người dùng nói câu nào. Trong cửa sổ 32.000 token, đó là 9,4%.

Ở [AG6](lesson:ag-compaction), một agent thêm 2.000 token mỗi lượt đầy cửa sổ sau 16 lượt. Trừ 3.000 token mô tả đi, chỉ còn 14 lượt trọn vẹn. Agent làm 30 lượt nhờ nén dọc đường thì, nếu không có cache, phải đọc lại tổng cộng 90.000 token mô tả. Với KV cache thì phần đầu giống nhau được dùng lại, nhưng nó vẫn chiếm chỗ. Và nếu giữa chừng bạn thêm một công cụ vào đầu prompt, mọi thứ phía sau phải tính lại, theo đúng lý do ở [KV3](lesson:kv-validity).

Có hai trăm công cụ thì sao? Một cách là tìm trước vài công cụ có vẻ liên quan rồi chỉ đưa mô tả của chúng vào, như Gorilla ghép mô hình với một bộ tìm tài liệu. Đổi lại, nếu bộ tìm bỏ sót đúng công cụ cần dùng, mô hình có giỏi mấy cũng không gọi được. Khi tính ngân sách kiểu [S1](lesson:sys-accounting), hãy cho bảng mô tả một dòng riêng, nhân với số lượt.

# tc-training-eval
## Hai trăm yêu cầu và năm kiểu trượt
Một mô hình gọi công cụ được khoe "đúng 93%". Bạn hỏi: 93% của cái gì? Hóa ra là của 100 lời gọi mà nó đã viết, trên những yêu cầu thật sự cần công cụ. Bộ thử thì có 200 yêu cầu: 120 cái cần công cụ, 80 cái không nên gọi. Toàn bộ số trong bài là bảng đồ chơi do ta đặt, nhưng cách đếm thì dùng được cho mô hình thật.

Trong 120 yêu cầu cần công cụ, 20 lần mô hình tự trả lời luôn. Trong 80 yêu cầu còn lại, 12 lần nó vẫn gọi. Tính đủ cả hai phía thì đúng 93 + 68 = 161 trên 200, tức 80,5%. Để biết phải sửa gì, ta đếm riêng năm kiểu lỗi:

- **Quên gọi**: 20 lần. Hỏi tỉ giá hôm nay, mô hình đáp theo trí nhớ.
- **Gọi thừa**: 12 lần.
- **Sai tham số**: 4 lần.
- **Sai công cụ**: 2 lần.
- **Bịa công cụ**: 1 lần. Ràng buộc ở [TC1](lesson:tc-schema) chặn được loại này, nhưng giúp được rất ít cho bốn loại kia.

Bảng lỗi của [A6](lesson:g6-eval) đã có sai công cụ và sai tham số. Hai loại lớn nhất ở đây lại nằm trước cả lời gọi: nên gọi hay không. Trong 12 lần gọi thừa có 9 lần vì yêu cầu thiếu thông tin. Người dùng nói "đặt vé cho tôi" mà không nói đi đâu, mô hình tự điền Đà Nẵng. Có 30 yêu cầu kiểu ấy, nó hỏi lại 21 lần, tức 70%. Con số này nên có một dòng riêng trong báo cáo.

## Làm dữ liệu: chạy thật rồi mới giữ
Muốn dạy thì cần nhiều vết gọi công cụ, gồm câu hỏi, lời gọi, kết quả, câu trả lời. Viết tay thì chậm, nên người ta nhờ một mô hình mạnh viết rồi lọc. [ToolLLM](https://arxiv.org/abs/2307.16789) thu 16.464 API thật và dùng ChatGPT để viết yêu cầu rồi tìm chuỗi lời gọi giải được. [APIGen](https://arxiv.org/abs/2406.18518) cho mỗi mẫu qua ba bước: kiểm định dạng, chạy thật, kiểm ý nghĩa.

Vì sao phải đủ ba? Thử với 1.000 vết đồ chơi, 700 đúng và 300 sai. Kiểm định dạng loại 100 vết sai. Chạy thật loại thêm 120 vết sai. Còn 780 vết, đúng 89,7%. Những vết sai sót lại đều **chạy được**: tham số hợp lệ, công cụ có trả lời, chỉ là trả lời cho một câu hỏi khác. Bước đọc lại ý nghĩa loại 60 vết như vậy, đồng thời bỏ oan 35 vết đúng. Cuối cùng còn 685 vết, đúng 97,1%. Đây là phép tính precision ở [MT5](lesson:mt-reasoning-data), và lỗ hổng còn lại nguy hiểm theo cách của [SI2](lesson:rsi-self-training): loại lỗi nào lần nào cũng lọt thì được dạy đi dạy lại.

Có một thiên lệch dễ bỏ sót hơn. Dây chuyền này xuất phát từ danh sách API, nên vết nào cũng có lời gọi. Vết "không cần gọi" thì chẳng có gì để chạy, và bộ lọc không giữ được nó. Dạy trên dữ liệu ấy, mô hình học rằng câu hỏi nào cũng cần công cụ. Bạn phải tự thêm những ví dụ trả lời thẳng và những ví dụ hỏi lại.

## Loss đẹp mà quyết định vẫn sai
Một vết có 30 token lời gọi, 200 token kết quả và 40 token trả lời. Chỉ 70 token do mô hình viết được tính loss. Quên che thì kết quả công cụ chiếm 74,1% loss, đúng cái bẫy ở [SF2](lesson:sft-data) và [AG3](lesson:ag-loss-mask).

Giả sử bạn đã che đúng. Trong 70 token ấy, đa số rất dễ đoán: ngoặc, tên trường, chữ thường. Cho chúng xác suất 0,98 mỗi token. Riêng token mở lời gọi, nơi mô hình quyết định có gọi hay không, chỉ được 0,3. Loss của token ấy là 1,204, còn loss trung bình cả vết chỉ 0,037. Dạy tới khi nó đạt 0,9, loss trung bình xuống 0,021.

Nhìn đồ thị, 0,037 hay 0,021 đều trông như đã học xong. Nhưng ở mức đầu, mô hình quên gọi 70% số lần. Vậy hãy ghi riêng loss tại token quyết định, tại tên công cụ và tại giá trị tham số.

## Chấm bằng cách so hai cây
Giờ chấm 100 lời gọi. Cách thứ nhất: phân tích lời gọi thành cây cú pháp (AST), gồm tên hàm ở gốc và từng tham số ở nhánh, rồi so từng nút với đáp án. Cách này rẻ, không cần mạng, không gây hậu quả gì. [Bảng xếp hạng BFCL của Berkeley](https://gorilla.cs.berkeley.edu/blogs/8_berkeley_function_calling_leaderboard.html) dùng nó bên cạnh cách chạy thật, và bỏ qua vài khác biệt vô hại như chữ hoa hay thứ tự khóa.

Trong ví dụ của ta, bộ so nghiêm ngặt báo 88 lời gọi khớp, 12 khác. Mở 12 cái ấy ra, bạn thấy `"lan"` thay cho `"Lan"`, hoặc `limit=10` được viết rõ trong khi đáp án để mặc định cũng là 10. Khác chữ, cùng một việc. Chấm trượt chúng là loại oan, giống chuyện "1/2" và "0,5" ở [VR2](lesson:vr-verifiers).

## Chấm bằng cách chạy thật
Cách thứ hai: chạy cả lời gọi lẫn đáp án rồi so kết quả. Trong 12 lời gọi khác cú pháp, 7 cái chạy ra đúng kết quả. Điểm thành 88 + 7 = 95%.

Cao hơn, và nhiều người dừng ở đây vì "chạy thật thì sao sai được". Hãy đọc kỹ 7 cái ấy. Năm cái đúng là viết khác lời. Hai cái còn lại quên lọc: đề hỏi các đơn đã trả của Lan, mô hình lấy **mọi** đơn của Lan. Trong dữ liệu thử, Lan chỉ có đơn đã trả, nên hai kết quả trùng nhau. Đổi sang bộ dữ liệu thứ hai, nơi Lan có thêm một đơn đang chờ, hai lời gọi này lộ ra. Còn 93.

Vậy con số thật là 93: so cây báo thiếu, chạy một lần báo dư. Cách chữa là chạy trên nhiều thế giới, như bốn database ở [AG2](lesson:ag-environment). Cái giá là phải có công cụ chạy được thật: [API-Bank](https://arxiv.org/abs/2304.08244) dựng 73 công cụ chạy được cho hệ thống đánh giá của mình.

Chạy thật còn mù với những gì không nằm trong giá trị trả về. Gửi cùng một email hai lần, lần nào cũng nhận "ok". Với công cụ có thay đổi thế giới, hãy so trạng thái sau cùng. [τ-bench](https://arxiv.org/abs/2406.12045) làm vậy: hết cuộc trò chuyện, nó so database với trạng thái đích đã ghi sẵn.

## Nhiều lời gọi: cái nào chờ cái nào?
"Gửi cho khách Lan bảng tổng kết đơn hàng và điểm thưởng, quy ra đô la." Cần năm lời gọi: tìm mã khách, lấy đơn hàng, lấy điểm thưởng, lấy tỉ giá, gửi thư. Làm từng cái thì mất năm lượt. Nhưng tỉ giá chẳng phụ thuộc ai, còn đơn hàng và điểm thưởng chỉ chờ mã khách. Xếp lại, lượt một gọi hai cái, lượt hai gọi hai cái, lượt ba gửi thư. Số lượt ít nhất bằng độ dài chuỗi phụ thuộc dài nhất, ở đây là 3.

Tham lam gọi hết trong một lượt thì sao? Mô hình chưa có mã khách, nên phải bịa một mã để điền vào. Lời gọi vẫn khớp schema.

Khi chấm, các lời gọi trong cùng một lượt là một tập hợp, đừng bắt đúng thứ tự. Nếu thiếu một cái là trượt cả đề, mỗi lời gọi đúng 95% thì năm cái cùng đúng chỉ còn 77,4%. Cùng phép nhân ấy làm passᵏ rơi nhanh ở [A6](lesson:g6-eval).

## Thưởng cho cả việc không gọi
Có bộ chấm chạy được thì có thể dùng nó làm phần thưởng, đúng tinh thần [VR1](lesson:vr-foundations). Nhưng nếu chỉ thưởng khi lời gọi chạy ra đúng, im lặng không bao giờ được điểm, và policy sẽ học gọi càng nhiều càng tốt. Phần thưởng phải có giá cho cả bốn ô: gọi đúng, gọi thừa, quên gọi, im lặng đúng.

Giá ấy quyết định mô hình nên mạnh dạn tới đâu. Gọi q là xác suất yêu cầu này thật sự cần công cụ. Gọi luôn thì thiệt trung bình (1 − q) lần giá gọi thừa, không gọi thì thiệt q lần giá quên gọi. Hai bên bằng nhau tại:

$$q^*=\frac{c_{\text{thừa}}}{c_{\text{thừa}}+c_{\text{quên}}}$$

Tra thời tiết: thừa mất 1, quên mất 4, nên q* = 0,20, hơi nghi là cứ gọi. Chuyển tiền: thừa mất 19, quên mất 1, nên q* = 0,95. Đây là ngưỡng hành động ở [SY3](lesson:sy-decision-analysis). Cùng một mô hình nên có hai độ dạn khác nhau cho hai công cụ, nên một con số "tỉ lệ gọi thừa" chung dễ gây hiểu nhầm.

Hai lời gọi gặp may ở mục 5 cũng quay lại đây. Dùng một bộ dữ liệu làm bộ chấm, chúng được thưởng như lời gọi đúng, và RL sẽ nuôi thói quên lọc.

## Khi chưng cất, bài học nằm ở một token
Bạn có một teacher gọi công cụ rất chừng mực và muốn student học theo. Với câu chúc sinh nhật, teacher cho token mở lời gọi xác suất rất nhỏ, còn student thích nó. Nếu chỉ giữ top-k của teacher, token ấy rơi ra ngoài. [MR13](lesson:mr13) kể lại một phép đo hiện tượng này trên mô hình thật, và chỉ ra rằng nếu cắt rồi chuẩn hóa lại cả hai bên thì lực đẩy ở token ấy đúng bằng 0.

Nối với mục 3, bạn thấy hai lỗi cùng một gốc: một quyết định lớn nằm gọn ở một token, còn các con số trung bình thì tính trên hàng chục token khác. Và quyết định ấy lặp lại ở mỗi lượt. Gọi thừa 5% mỗi lượt nghe nhỏ, nhưng sau 10 lượt độc lập thì 40,1% cuộc trò chuyện có ít nhất một lần gọi thừa.

Câu hỏi mang theo: teacher và student cùng đạt 93% trên các lời gọi đã viết, nhưng một bên quên gọi, một bên gọi thừa. Bạn sẽ chọn dữ liệu nào để nhìn ra điều đó, trước khi tốn một đợt chưng cất?
