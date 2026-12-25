@lesson tc-schema | TC1 | Gọi Công Cụ: Từ Chuỗi Token Tới Một Lời Gọi Hợp Lệ
@sig meaning.h3.p.p.p.p.anim.h3.p.ul.p.p.h3.p.p.p.h3.p.p.p.p.h3.p.ul.p.p.formula.p.p.h3.p.p.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Gọi công cụ: từ chuỗi token tới một lời gọi hợp lệ
@short
Từ token tới lời gọi hợp lệ
@lede
Che hai token sai luật, mọi lời gọi đều khớp định dạng, và công cụ sai lại vượt lên trên công cụ đúng. Bài này theo dõi từng bước xem chuyện đó xảy ra thế nào.
@studio
- Giải thích cho một bạn chưa biết gì: khi trợ lý "tra thời tiết", ai viết, ai chạy, và ai đọc kết quả?
- Tự đặt bốn xác suất và hai tỉ lệ viết nốt hợp lệ, rồi tính hai phân phối. Tìm một bộ số khiến hai cách cho kết quả giống nhau và nói vì sao.
- Trợ lý của bạn có 200 công cụ và cửa sổ 32.000 token. Hãy quyết định đưa mô tả nào vào prompt, và cách phát hiện khi công cụ cần dùng bị bỏ sót.
@body

[[0 meaning]]
.why Một lời gọi công cụ chỉ là một đoạn chữ, nên nó có thể hỏng ở ngoặc, ở kiểu dữ liệu, hay ở chính ý định. Bài này cho bạn cách chặn hai loại hỏng đầu ngay lúc mô hình đang viết, và cho thấy cái giá của việc chặn ấy.
.learn
- Phân loại một lời gọi hỏng: không đọc được, sai schema, hay hợp lệ mà sai ý.
- Chỉ ra token nào được phép ở một trạng thái, kể cả token dài nhiều ký tự.
- Tính độ lệch giữa che từng bước và điều kiện hóa cả lời gọi.
.pre SD5 về ngữ pháp khi sinh, TK2 về cách cắt token, KL1 về cắt đuôi, A5 về vòng lặp agent.
.next TC2 dạy và chấm lời gọi, AG3 gặp lại ratio giả, AG6 trả giá cho ngữ cảnh dài.
[[/]]

## TC1.1 | Mô hình viết chữ, người khác bấm nút

Bạn hỏi trợ lý: "Mai Hà Nội có mưa không?". Vài giây sau nó trả lời có, kèm nhiệt độ. Trông như mô hình vừa mở một trang thời tiết. Thật ra nó chỉ viết ra dòng này rồi dừng:

`{"name": "get_forecast", "arguments": {"city": "Hà Nội", "day": 1}}`

Một chương trình bình thường đứng bên ngoài đọc dòng chữ ấy, gọi dịch vụ thời tiết, rồi dán kết quả vào ngữ cảnh. Mô hình đọc tiếp và viết câu trả lời. Nó học được cả việc lúc nào nên viết dòng ấy, như [Toolformer](https://arxiv.org/abs/2302.04761) đã thử với máy tính, công cụ tìm kiếm và lịch. [A5](lesson:g6-agent) đã kể vòng lặp này từ phía agent. Hôm nay ta ngồi vào ghế của chương trình bên ngoài. Nó nhận được một chuỗi token, và phải quyết định xem chuỗi ấy có phải một lời gọi hay không.

Làm sao mô hình biết có công cụ `get_forecast`? Vì ta đã viết sẵn vào prompt: tên công cụ, một câu mô tả, và danh sách tham số kèm kiểu dữ liệu. Phần tham số thường viết bằng [JSON Schema](https://json-schema.org/understanding-json-schema/about), một cách mô tả hình dạng của dữ liệu JSON. Chẳng hạn `city` là chuỗi, `day` là số nguyên, cả hai đều bắt buộc.

## TC1.2 | Ba cánh cửa và sáu lời gọi

Chương trình bên ngoài kiểm lần lượt ba điều. Đoạn chữ có đọc được thành JSON không? JSON ấy có khớp schema không? Và lời gọi có đúng điều người dùng muốn không? Ta cho sáu lời gọi, viết cho cùng câu hỏi về Hà Nội, đi qua ba cánh cửa ấy:

- Thiếu dấu ngoặc cuối: hỏng ngay cửa một.
- `"day": "mai"`: đọc được, nhưng schema đòi số nguyên.
- Quên hẳn `day`: thiếu tham số bắt buộc.
- Gọi `check_rain`: nghe rất hợp lý, chỉ có điều không ai cài công cụ ấy cả.
- `"day": 0`: qua hai cửa đầu, rồi trả về thời tiết hôm nay thay vì ngày mai.
- `"day": 1`: đúng.

Vậy có 5 trên 6 đoạn đọc được, 2 trên 6 khớp schema, 1 trên 6 đúng ý. Trường hợp thứ tư, bịa ra công cụ, xảy ra cả với mô hình lớn. Bài báo [Gorilla](https://arxiv.org/abs/2305.15334) nêu hai điểm yếu của GPT-4 lúc đó khi viết lời gọi API: điền tham số không chính xác và bịa ra cách dùng API không có thật.

Hai cửa đầu là việc của máy: có luật, kiểm được từng ký tự. Vậy sao phải đợi mô hình viết xong mới kiểm? Ta có thể chặn ngay lúc nó đang viết.

## TC1.3 | Một máy trạng thái đứng cạnh, che những token sai luật

Lấy một định dạng thật nhỏ: `{"day":`, rồi một hay nhiều chữ số, rồi `}`. Một máy trạng thái là danh sách các tình huống có thể xảy ra, cùng luật đi từ tình huống này sang tình huống kia. Ở đây, sau dấu hai chấm chỉ được viết chữ số. Khi đã có ít nhất một chữ số thì được viết thêm chữ số, hoặc đóng ngoặc.

Mỗi khi mô hình sắp chọn token, máy cho biết token nào còn đi tiếp được. Những token khác bị đặt xác suất về 0, phần còn lại được chia lại cho đủ 1. Đây chính là phép cấm ở [SD5](lesson:sd-constraints), giờ dùng cho lời gọi công cụ. Lời gọi viết xong trọn vẹn thì chắc chắn khớp định dạng.

Kiểm cả từ điển hàng trăm nghìn token ở mỗi bước thì rất chậm. [Willard và Louf](https://arxiv.org/abs/2307.09702) nhận xét rằng câu trả lời chỉ phụ thuộc trạng thái đang đứng, nên có thể lập sẵn một bảng tra: ở trạng thái này, những token nào được phép. Lúc sinh chỉ còn việc tra bảng. Với ngoặc lồng nhau nhiều tầng, một danh sách trạng thái hữu hạn không đủ, vì phải nhớ đang nợ bao nhiêu dấu đóng. Khi ấy cần thêm một ngăn xếp, và bài báo cũng bàn tới loại ngữ pháp này.

## TC1.4 | Token không dừng đúng chỗ dấu ngoặc

Luật JSON viết theo từng ký tự, còn mô hình viết theo từng token. Hai loại ranh giới này không trùng nhau. Ở [TK2](lesson:tk-bpe) bạn đã thấy BPE gộp những ký tự hay đứng cạnh nhau, và trong mã nguồn thì `{"` hay `":` đứng cạnh nhau suốt.

Trong từ điển 15 token của lab, chuỗi `{"day":12}` có tới 18 cách cắt. Riêng đoạn `12}` đã có ba: `12` rồi `}`; `1`, `2` rồi `}`; hoặc `1` rồi `2}`. Bộ kiểm tra phải chấp nhận cả ba, vì không biết trước mô hình sẽ đi đường nào.

Chỗ dễ sai là chỉ nhìn ký tự đầu của token. Sau `{"day":1`, token `2,` bắt đầu bằng một chữ số nên trông hợp lệ. Nhưng dấu phẩy phía sau mở ra một trường mà schema không có. Phải cho **cả token** đi qua máy trạng thái, từng ký tự một, rồi mới kết luận.

Còn chiều ngược lại: chặn `2}` vì "token này lạ quá" thì ta cấm oan một cách viết đúng, và ép mô hình vào kiểu cắt nó ít gặp lúc huấn luyện.

## TC1.5 | Tính tay: bốn token, hai bị che

Tới chỗ khó nhất của bài. Mô hình vừa viết xong `"name": "` và sắp chọn tên công cụ. Gọi $\pi(t)$ là xác suất nó dành cho token $t$. Có bốn khả năng, với số đồ chơi do ta đặt:

- `check_rain`: $0{,}40$, công cụ bịa.
- `get_weather`: $0{,}30$, thời tiết lúc này.
- `get_forecast`: $0{,}20$, dự báo theo ngày.
- `Mai`: $0{,}10$, viết lạc sang văn xuôi.

Token đầu và token cuối bị che. Tổng còn lại là $Z=0{,}30+0{,}20=0{,}50$. Chia lại, ta được phân phối mới $q(t)=\pi(t)/Z$: `get_weather` được $0{,}60$ và `get_forecast` được $0{,}40$.

[[6 anim]]
% scene=tc1mask id=anim-tc-schema-1
.lens Để ý hai công cụ `get_weather` và `get_forecast`. Đổi cách lấy lời gọi hợp lệ rồi xem công cụ nào vượt lên, và mỗi cách tốn mấy lần viết.
[[/]]

Bạn có thể nghĩ: vậy là ta đang lấy mẫu từ mô hình gốc, chỉ bỏ các lời gọi hỏng. Nghĩ thế rất tự nhiên, vì ở riêng bước này phép chia lại đúng là xác suất có điều kiện. Nhưng "token này được phép" khác với "cả lời gọi viết xong hợp lệ".

Gọi $f(t)$ là xác suất mô hình tự viết nốt cho hợp lệ sau khi đã chọn $t$. Giả sử sau `get_weather`, mô hình hay viết đơn vị là "độ C" trong khi schema chỉ nhận `c` hoặc `f`, nên $f$ chỉ bằng $0{,}2$. Sau `get_forecast` thì $f$ bằng $0{,}9$. Nhân $\pi(t)$ với $f(t)$:

[[26 formula]]
% công thức (giữ nguyên): 0{,}30\times0{,}2=0{,}06,\qquad 0{,}20\times0{,}9=0{,}18,\qquad \frac{0{,}18}{0{,}06+0{,}18}=0{,}75
.cap Phần chọn `get_weather` rồi viết xong hợp lệ, phần của `get_forecast`, và tỉ lệ của `get_forecast` trong tổng hai phần.
[[/]]

:::slow Đếm một trăm lần viết
Cho mô hình viết tự do 100 lần. Có 50 lần nó chọn token hỏng. 30 lần chọn `get_weather`, nhưng chỉ 6 lần viết nốt hợp lệ. 20 lần chọn `get_forecast`, và 18 lần viết nốt hợp lệ. Còn lại $6+18=24$ lời gọi dùng được, trong đó 18 là `get_forecast`, tức ba phần tư.

Giờ bật che cho cả 100 lần. Lần nào cũng ra một lời gọi hợp lệ: 60 lần `get_weather`, 40 lần `get_forecast`. Lẽ ra 24 trong số 30 lần chọn `get_weather` đã bị bỏ, thì giờ chúng được sửa cho đúng luật rồi giữ lại.
:::

Trong các lời gọi hợp lệ mà mô hình **tự** viết được, `get_forecast` chiếm 75%. Che từng bước lại cho nó 40%. Thứ hạng đảo ngược, và công cụ bị đẩy lên là công cụ sai. [Grammar-Aligned Decoding](https://arxiv.org/abs/2405.21047) gọi đây là sự méo phân phối của cách che thông thường, rồi đề xuất một thuật toán ước lượng dần phần "tương lai còn hợp lệ bao nhiêu" từ những lần sinh trước.

Muốn đúng tuyệt đối thì cứ để mô hình viết tự do và bỏ câu hỏng. Ở đây tổng hai phần là $0{,}24$, nên chỉ 24% số lần viết ra lời gọi hợp lệ, tức trung bình khoảng 4,2 lần viết cho một lần dùng được. Che thì một lần là xong. Bạn trả giá bằng thời gian hoặc bằng độ méo.

## TC1.6 | Phần bị che là một tín hiệu, đừng vứt đi

Hợp lệ khác với đúng. Sau khi bật ràng buộc, cả sáu lời gọi ở TC1.2 sẽ khớp schema, và biểu đồ "lỗi định dạng" về 0. Mô hình thì vẫn chưa biết nên gọi công cụ nào. Lỗi chỉ đổi chỗ, từ loại kêu to sang loại im lặng.

Vì vậy hãy ghi lại $Z$, tổng xác suất còn lại sau khi che. Ở ví dụ trên $Z=0{,}50$, và $-\ln Z\approx0{,}693$ nat chính là $\mathrm{KL}(q\,\|\,\pi)$, độ lệch giữa phân phối sau che và phân phối gốc tại bước đó. Đây là phép "bỏ đuôi rồi chuẩn hóa lại" ở [KL1](lesson:kl-partitions), chỉ khác là đuôi do ngữ pháp chọn thay vì do thứ hạng. $Z$ nhỏ nghĩa là mô hình đang muốn viết một thứ khác hẳn, có thể vì mô tả công cụ khó hiểu, hoặc vì công cụ nó cần chưa có.

:::far Nhân các $Z$ lại thì sửa được độ méo
Mỗi token của lời gọi có che được chọn với xác suất $\pi/Z$. Nhân qua mọi bước, tỉ số giữa xác suất gốc và xác suất lúc sinh của cả lời gọi đúng bằng tích các $Z$. Đó là trọng số importance sampling ở [F1](lesson:g1-prob). Lấy nhiều mẫu có che, cân mỗi mẫu bằng tích $Z$ của nó, ta có lại 25% và 75%. Vậy lưu $Z$ cho bạn cả một chuông báo lẫn một cách sửa, dù trọng số quá lệch thì ước lượng sẽ nhiễu.
:::

Khi dùng các mẫu này để học bằng RL còn một cái bẫy nữa. Giả sử bạn lưu log-prob sau khi che, ứng với $0{,}60$ cho `get_weather`, rồi lúc huấn luyện tính lại từ mô hình không che, ra $0{,}30$. Ratio thành $0{,}50$ dù trọng số chưa đổi một chữ số nào. Cùng loại ratio giả bạn sẽ gặp ở [AG3](lesson:ag-loss-mask) khi mã hóa lại chữ thành token. Hai phía phải dùng cùng một mặt nạ.

Câu hỏi còn mở: nếu lúc luyện luôn che, mô hình không bao giờ thấy hậu quả của việc bịa công cụ, nên có thể không bỏ được thói quen ấy. Bạn sẽ che từ đầu, che muộn, hay không che lúc luyện?

## TC1.7 | Bảng mô tả nằm trong ngữ cảnh ở mọi lượt

Mô tả công cụ cũng là token. Lấy 20 công cụ, mỗi cái 150 token: 3.000 token trước khi người dùng nói câu nào. Trong cửa sổ 32.000 token, đó là 9,4%.

Ở [AG6](lesson:ag-compaction), một agent thêm 2.000 token mỗi lượt đầy cửa sổ sau 16 lượt. Trừ 3.000 token mô tả đi, chỉ còn 14 lượt trọn vẹn. Nếu nén dọc đường để đi được 30 lượt mà không có cache, agent phải đọc lại tổng cộng 90.000 token mô tả. Với KV cache thì phần đầu giống nhau được dùng lại, nhưng nó vẫn chiếm chỗ. Và nếu giữa chừng bạn thêm một công cụ vào đầu prompt, mọi thứ phía sau phải tính lại, theo đúng lý do ở [KV3](lesson:kv-validity).

Có hai trăm công cụ thì sao? Một cách là tìm trước vài công cụ có vẻ liên quan rồi chỉ đưa mô tả của chúng vào, như Gorilla ghép mô hình với một bộ tìm tài liệu. Đổi lại, nếu bộ tìm bỏ sót đúng công cụ cần dùng, mô hình có giỏi mấy cũng không gọi được. Khi tính ngân sách kiểu [S1](lesson:sys-accounting), hãy cho bảng mô tả một dòng riêng, nhân với số lượt.

[[38 code]]
.title Sáu lời gọi, một máy trạng thái và bốn token
.prompt Trước khi chạy, hãy viết ra năm con số: bao nhiêu trong sáu lời gọi khớp schema, `{"day":12}` có mấy cách cắt, $Z$ bằng bao nhiêu, `get_forecast` chiếm mấy phần theo mỗi cách. Sau đó đổi tỉ lệ viết nốt của `get_weather` từ $0{,}2$ thành $0{,}9$: hai cách còn khác nhau không?
.explain Lab in 2 trên 6, 18 cách cắt, $Z=0{,}50$, rồi $0{,}40$ khi che và $0{,}75$ khi điều kiện hóa cả lời gọi. Phần mô phỏng 20.000 lời gọi cho lại $0{,}750$ và khoảng 4,14 lần viết mỗi lời gọi, sát với phép tính tay. Khi hai tỉ lệ viết nốt bằng nhau, hai cách trùng nhau ở $0{,}60$ và $0{,}40$; lệnh kiểm ở cuối file sẽ báo lệch vì nó giữ con số cũ. Mọi xác suất ở đây do ta tự đặt.
[[/]]

[[39 conceptlab]]
% model=bayes id=clab-tc-schema
.lens Đọc ví dụ bốn token bằng công thức Bayes. Coi "đáp án đúng" là chọn `get_forecast` và "đạt" là viết nốt hợp lệ. Đặt tỉ lệ ban đầu $0{,}40$, $\mathrm{TPR}=0{,}90$, $\mathrm{FPR}=0{,}20$: kết quả có ra $0{,}75$ như phép tính tay không?
[[/]]

[[40 summary]]
.items
- Mô hình chỉ viết ra đoạn chữ theo định dạng đã hẹn. Chương trình bên ngoài đọc, chạy và dán kết quả vào ngữ cảnh.
- Máy trạng thái che những token không đi tiếp được. Phải cho cả token đi qua máy, vì một token có thể chứa nhiều ký tự.
- Che từng bước bảo đảm định dạng nhưng cho một phân phối khác với các lời gọi hợp lệ mà mô hình tự viết được.
- Tổng xác suất còn lại sau khi che là một tín hiệu đáng ghi: nó nhỏ khi mô hình đang muốn viết thứ khác.
- Mô tả công cụ chiếm chỗ trong ngữ cảnh ở mọi lượt, kể cả khi có cache.
[[/]]

[[41 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[42 quiz]]
.qs
Q: Sau khi bật ràng buộc ngữ pháp, tỉ lệ lời gọi khớp schema tăng từ 60% lên 100%. Tỉ lệ khách hài lòng gần như đứng yên. Giải thích nào hợp nhất?
A) Bộ ràng buộc bị lỗi nên nhiều lời gọi vẫn sai kiểu dữ liệu
*B) Khớp schema không bảo đảm đúng công cụ và đúng giá trị
C) Mô hình cần temperature cao hơn để thoát khỏi ràng buộc
D) Schema quá chặt nên mô hình không viết nổi lời gọi nào
>A) Nếu còn lời gọi sai kiểu dữ liệu thì tỉ lệ khớp schema đã không lên tới 100%. Hai cửa đầu đang làm đúng việc.
>C) Temperature đổi độ nhọn của phân phối, còn token bị che vẫn có xác suất 0. Chẳng có cách nào "thoát" ra bằng đường này.
>D) Đề cho biết 100% lời gọi khớp schema, tức mô hình vẫn viết đều. Chỗ hỏng nằm ở ý của lời gọi.
E: Ràng buộc chỉ lo hai cửa đầu. Một lời gọi có `day` bằng 0 vẫn khớp schema dù người dùng hỏi về ngày mai. Lỗi đã chuyển từ loại báo ngay sang loại im lặng.
S: TC1.6

Q: Mô hình đã viết `{"day":1` và schema chỉ có một trường `day` kiểu số nguyên. Token nào phải bị che?
A) Token `2`, vì đã có một chữ số rồi
B) Token `}`, vì cần thêm một trường nữa
C) Token `2}`, vì nó gồm hai loại ký tự
*D) Token `2,`, vì dấu phẩy mở ra trường lạ
>A) Số nguyên được dài hơn một chữ số. Viết thêm `2` thì thành 12, vẫn đúng luật.
>B) Schema chỉ có một trường và nó đã có giá trị. Đóng ngoặc lúc này là cách kết thúc hợp lệ.
>C) Một token được phép chứa nhiều loại ký tự. Cho `2}` đi từng ký tự: thêm chữ số, rồi đóng ngoặc, cả hai bước đều đúng luật.
E: Cho từng token đi hết qua máy trạng thái. Chỉ `2,` hỏng, mà hỏng ở ký tự thứ hai, nên người chỉ nhìn ký tự đầu sẽ bỏ lọt nó.
S: TC1.4

Q: Bốn token có xác suất $0{,}40$; $0{,}30$; $0{,}20$; $0{,}10$. Token thứ nhất và thứ tư bị che. Token $0{,}30$ thành bao nhiêu?
*A) $0{,}60$
B) $0{,}30$
C) $0{,}55$
D) $0{,}75$
>B) Bạn che mà chưa chia lại. Hai token còn lại đang cộng thành $0{,}50$, chưa đủ 1.
>C) Bạn chia đều phần bị che cho hai token, mỗi bên thêm $0{,}25$. Chia lại phải giữ nguyên tỉ lệ $3:2$ giữa chúng.
>D) Bạn chia cho $0{,}40$, xác suất của token lớn nhất. Mẫu số phải là tổng của những token còn lại.
E: Phần còn lại là $0{,}30+0{,}20=0{,}50$, nên $0{,}30/0{,}50=0{,}60$. Token kia thành $0{,}40$, và tỉ lệ giữa hai token vẫn như cũ.
S: TC1.5

Q: Sau khi che, A có $0{,}5$ và B có $0{,}5$. Nếu viết tự do, mô hình viết nốt hợp lệ 30% số lần sau A và 90% sau B. Trong các lời gọi hợp lệ tự viết được, A chiếm bao nhiêu?
A) 50%
B) 30%
*C) 25%
D) 15%
>A) Đó là tỉ lệ khi che từng bước. Nó chưa tính tới việc đi theo A thì hay viết hỏng hơn đi theo B.
>B) 30% là khả năng viết nốt hợp lệ khi đã chọn A. Đề hỏi chiều ngược lại: trong số hợp lệ, bao nhiêu là A.
>D) $0{,}5\times0{,}3=0{,}15$ là phần vừa chọn A vừa hợp lệ, tính trên mọi lần viết. Còn phải chia cho tổng phần hợp lệ.
E: Phần của A là $0{,}5\times0{,}3=0{,}15$, của B là $0{,}5\times0{,}9=0{,}45$. A chiếm $0{,}15/0{,}60=25\%$.
S: TC1.5

Q: Rollout được sinh có che token, log-prob lưu theo phân phối sau che. Lúc huấn luyện lại tính log-prob không che. Trọng số chưa đổi. Chuyện gì xảy ra?
A) Ratio vẫn bằng 1, vì trọng số chưa đổi
*B) Ratio nhỏ hơn 1 ở những bước có token bị che
C) Ratio lớn hơn 1 ở những bước có token bị che
D) Ratio không tính được, vì có token xác suất 0
>A) Ratio so hai phân phối, và lần này hai phía dùng hai phân phối khác nhau. Trọng số giống nhau chưa đủ.
>C) Bạn đảo tử với mẫu. Số lúc sinh nằm ở mẫu, và nó lớn hơn vì đã được chia cho $Z$.
>D) Token được chọn luôn là token không bị che, nên cả hai xác suất của nó đều dương. Token bị che không bao giờ vào phép chia này.
E: Che làm token được chọn có xác suất lớn hơn, chẳng hạn $0{,}30$ thành $0{,}60$. Lấy $0{,}30$ chia $0{,}60$ ra $0{,}50$, một ratio giả. Ở mỗi bước nó đúng bằng $Z$.
S: TC1.6

Q: Có 40 công cụ, mỗi mô tả 200 token, cửa sổ 32.000 token, mỗi lượt thêm 2.000 token. Agent chạy được mấy lượt trọn vẹn trước khi đầy?
*A) 12 lượt
B) 16 lượt
C) 15 lượt
D) 4 lượt
>B) Bạn lấy 32.000 chia 2.000 và quên phần mô tả đã chiếm chỗ từ trước lượt đầu tiên.
>C) Bạn mới trừ mô tả của một công cụ, 200 token. Có 40 công cụ, và tất cả đều nằm trong prompt.
>D) Bạn lấy 8.000 chia 2.000, tức đếm số lượt mà phần mô tả chiếm mất. Đề hỏi số lượt còn lại.
E: Mô tả chiếm $40\times200=8\,000$ token. Còn $24\,000$, chia $2\,000$ được 12.
S: TC1.7
[[/]]
