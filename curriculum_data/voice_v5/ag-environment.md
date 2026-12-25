@lesson ag-environment | AG2 | Xây Môi Trường: reset, step, Bộ Chấm Và Dữ Liệu Ẩn
@sig meaning.h3.p.p.anim.h3.p.p.h3.ul.p.h3.p.p.formula.p.p.h3.p.p.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Tự dựng một môi trường RL mà mẹo vặt không qua được
@short
Tự dựng môi trường RL
@lede
Đề hỏi khách nào mua nhiều. Mô hình viết thẳng tên người thắng vào câu SQL, chẳng đọc bảng nào, và vẫn được điểm tuyệt đối. Ta sẽ dựng một môi trường thật, nhỏ thôi, rồi sửa nó cho tới khi mẹo ấy hết tác dụng.
@studio
- Giải thích cho người chưa biết SQL vì sao một câu lệnh chỉ in ra đúng một cái tên lại được điểm.
- Thêm một database ẩn làm trượt câu lệnh quên điều kiện "đã trả tiền", nhưng câu đúng vẫn qua.
- Thiết kế một môi trường sửa file cấu hình JSON: agent nhìn thấy gì, chấm ra sao, và phải chặn những gì?
@body

[[0 meaning]]
.why RL sẽ tối ưu đúng thứ mà môi trường chấm, kể cả khi thứ đó không phải điều bạn muốn. Bài này dựng một môi trường nhỏ chạy được thật, để bạn thấy một mẹo gian lận qua mặt bộ chấm ra sao và làm cách nào để bịt nó.
.learn
- Viết giao diện `reset` và `step` với ranh giới rõ ràng giữa mô hình và môi trường.
- Chọn các database ẩn sao cho mỗi bản loại được một họ lời giải sai.
- Chạy ba phép thử môi trường trước khi huấn luyện.
.pre AG1 về lịch sử và trạng thái ẩn, VR2 về cách viết bộ chấm (verifier) và soát lỗi của nó.
.next AG3 về việc token nào được đưa vào loss, AG8 về các kiểu gian lận tinh vi hơn.
[[/]]

## AG2.1 | Phần khó nhất của RL thường không nằm ở thuật toán

Bạn giao cho mô hình một câu hỏi: khách nào có ít nhất hai đơn đã trả tiền? Database mẫu có Ada với hai đơn đã trả, Dev với một đơn đã trả và một đơn chờ. Mô hình phải trả lời bằng một câu SQL, tức một câu lệnh hỏi dữ liệu trong bảng. Nó viết `SELECT 'Ada'`, nghĩa là "in ra chữ Ada". Câu này chạy được, in ra đúng dòng cần tìm, và nhận điểm tuyệt đối. Nó không hề đọc bảng nào.

Mô hình không làm gì sai so với luật chơi, chính luật chơi có lỗ. Ví dụ này lấy ý từ khóa học mở [Practical RL Environments on Apple Silicon](https://bsbarkur.github.io/explainers/rl-on-apple-silicon/). Khóa ấy chọn SQLite làm môi trường đầu tiên vì nó nhỏ, nhanh, và làm lộ chuyện gian lận ngay lập tức. Ta sẽ xây lại môi trường đó bằng thư viện chuẩn của Python. Phần mã ở cuối bài chạy thật, nên bạn cứ sửa rồi thử phá nó.

[[4 anim]]
% scene=sqlenv id=anim-ag-environment-1
.lens Mỗi database lật ra một họ lỗi. Đổi cách tính điểm để xem câu gian lận còn vớt được bao nhiêu.
[[/]]

## AG2.2 | Hai hàm, và câu hỏi ai được tạo ra dữ kiện

Phần lớn thư viện, kể cả [Gymnasium](https://gymnasium.farama.org/), dùng chung một giao diện chỉ có hai hàm. `reset()` tạo một thế giới sạch và trả về quan sát đầu tiên. `step(action)` thực thi hành động rồi trả về quan sát mới, phần thưởng và cờ báo đã kết thúc hay chưa. Đối chiếu với AG1: trạng thái ẩn $e_t$ nằm bên trong môi trường, `step` nhận $a_t$ và chỉ đưa ra $o_t$.

Giao diện thì đơn giản, chỗ dễ sai là ranh giới bên trong: **ai được phép tạo ra dữ kiện**. Mô hình viết câu lệnh, môi trường chạy câu lệnh. LLM rất giỏi viết tiếp cho trọn câu chuyện, nên nó có thể tự viết luôn "kết quả: 3 test passed". Dòng đó chỉ là chữ của mô hình, chưa có test nào chạy cả. Vì vậy chương trình phải cắt phần mô hình viết ngay tại điểm kết thúc lời gọi công cụ, rồi tự chèn kết quả thật vào.

## AG2.3 | Bốn loại thông tin, bốn nơi cất

Môi trường giữ dữ kiện thì cũng phải quyết định cho ai xem dữ kiện nào. Trước khi viết dòng mã đầu tiên, hãy xếp mọi thứ vào bốn ngăn:

- Cho mô hình xem ngay từ đầu: đề bài, lược đồ bảng, câu lệnh đang hỏng.
- Cho xem khi mô hình hỏi: các dòng dữ liệu trả về hoặc thông báo lỗi.
- Chỉ bộ chấm được xem: đáp án chuẩn và các database ẩn.
- Chỉ người vận hành được xem: log, thời gian chạy, lý do bị ngắt.

Lỗi hay gặp là để loại thứ ba lọt sang loại thứ nhất. Đáp án nằm trong prompt thì mô hình chỉ việc chép. Có một kiểu rò rỉ kín đáo hơn: sau mỗi lần thử, môi trường tốt bụng báo "khớp" hoặc "chưa khớp". Khi đó mô hình học cách thử mãi tới lúc được báo khớp, trong khi lúc dùng thật chẳng có ai báo như thế. Môi trường của ta chỉ trả về dòng dữ liệu hoặc lỗi SQL, và chỉ chấm sau khi episode đã kết thúc.

## AG2.4 | Chấm trên nhiều thế giới khác nhau

Làm sao phân biệt người hiểu bài với người học thuộc đáp án? Đổi số trong đề. Một lời giải đúng phải đúng cả khi dữ liệu thay đổi, nên ta chạy câu SQL trên bốn database: bản gốc, bản rỗng, bản đổi tên người thắng, và bản có người trả tiền ba lần.

Câu gian lận `SELECT 'Ada'` qua bản gốc rồi trượt cả ba bản còn lại. Ở bản rỗng chẳng hạn, câu chuẩn không in ra dòng nào, còn nó vẫn in "Ada". Một lỗi thật thà hơn, viết `COUNT(*) = 2` (đếm được đúng 2) thay vì `>= 2`, qua được ba bản và chỉ lộ ra ở bản trả ba lần.

Còn một câu viết theo kiểu CTE, tức đặt tên cho một truy vấn phụ rồi dùng lại nó, nhìn khác hẳn đáp án mẫu mà vẫn qua cả bốn. Được vậy là vì ta so **kết quả chạy ra** sau khi sắp lại thứ tự, chứ không so chuỗi SQL.

Muốn được điểm, câu của mô hình phải khớp câu chuẩn (gold) trên mọi database. Viết thành công thức:

[[14 formula]]
% công thức (giữ nguyên): r=\prod_{j=1}^{m}\mathbf 1\big[\text{run}(D_j,\text{sql})=\text{run}(D_j,\text{gold})\big]
.cap Trên mỗi database $D_j$, chạy câu của mô hình và câu chuẩn: giống nhau thì được 1, khác thì 0. Nhân tất cả lại.
[[/]]

Dùng tích nghĩa là phải đúng hết mới được điểm. Nếu lấy trung bình thì sao? Câu gian lận vẫn vớt được $0{,}25$, còn câu sai `= 2` được tới $0{,}75$. Điểm từng phần cho tín hiệu sớm hơn, nhưng nó cũng trả công cho lời giải sai. Nếu bạn chọn dùng nó, hãy theo dõi riêng tỉ lệ đúng tuyệt đối.

Bốn database chưa chắc đã đủ, vì mỗi database ẩn chỉ loại được một họ lỗi. Cách làm bền là cứ mỗi lần đọc thấy một lời giải sai mà vẫn qua, ta thêm một thế giới làm nó trượt.

:::far Học thuộc và tổng quát hóa, lần này trong SQL
`SELECT 'Ada'` là hình ảnh cực đoan của việc học thuộc ở B3: đúng trên dữ liệu đã thấy, sai ngay khi dữ liệu đổi. Database ẩn làm việc của đề thi chưa ai thấy. Có một chỗ khác cần nhớ: ở đây điểm trên database ẩn chính là reward, nên RL vẫn tối ưu theo chúng qua hàng nghìn lần chấm. Theo cách gọi của B3, chúng đã thành bài tập về nhà. Muốn biết mô hình thật sự giỏi SQL, hãy giữ riêng vài đề và vài database không bao giờ dùng để thưởng.
:::

## AG2.5 | Rào chắn khi chạy mã của mô hình

Sớm muộn gì mô hình cũng viết ra một vòng lặp vô hạn, và không có cách đọc mã nào luôn biết trước một chương trình có dừng hay không. Vì thế phải chặn ngay lúc chạy. Mã trong bài dùng bộ đếm bước của SQLite để ngắt truy vấn quá dài. Với chương trình Python hay shell, bạn cần giới hạn thời gian, bộ nhớ, số tiến trình, quyền ghi và quyền ra mạng.

Bị ngắt chưa có nghĩa là hết episode. Nếu còn lượt, thông báo quá giờ cũng là một quan sát bình thường, và mô hình có thể đọc nó rồi sửa. Episode chỉ kết thúc ở ba chỗ: mô hình nộp bài, hết số lượt, hoặc hết ngân sách token. Nộp bài sai thì vẫn là kết thúc.

## AG2.6 | Đặt lại sạch, chạy lại phải ra như cũ

AG1 đã cảnh báo về trạng thái ẩn mang dấu vết của lần chạy trước. Ở đây nó xảy ra thật. Giả sử tám rollout dùng chung một database, và một trong số đó chạy `DROP TABLE`. Bảy rollout còn lại trượt oan. Tệ hơn, log chỉ ghi "SQL sai", nên ta tưởng mô hình kém. Để tránh chuyện này, mỗi lần `reset` ta tạo một database mới trong bộ nhớ và khóa quyền ghi.

Trước khi huấn luyện, hãy để máy tự chạy ba phép thử. Thứ nhất, chạy lời giải chuẩn nhiều lần trên mọi đề và đòi 100% qua. Thứ hai, chạy một policy ngẫu nhiên hoặc lời giải rỗng và đòi gần 0%. Thứ ba, chạy cùng một chuỗi hành động hai lần với cùng seed và đòi quan sát giống hệt. Đề nào làm lời giải chuẩn lúc qua lúc trượt thì đưa ra khỏi tập huấn luyện, vì nó dạy mô hình rằng kết quả là chuyện may rủi.

## AG2.7 | Nên bắt đầu bằng nhiệm vụ nào?

Một nhiệm vụ đầu tiên dễ sống có ba tính chất: chấm nhanh, chấm tại chỗ, và chấm bao nhiêu lần cũng ra cùng một kết quả. Sửa cấu hình JSON, sửa câu SQL, sửa một hàm Python có test đều đạt cả ba. Viết email chào hàng thì không, vì phải nhờ một mô hình khác chấm, mà điểm kiểu đó dễ bị lừa.

Chọn xong, đừng vội huấn luyện. Hãy cho mô hình gốc làm thử trước. Nếu nó giải được 0 trên 100 đề, mọi rollout trong nhóm đều bằng điểm nhau, đúng cảnh nhóm im lặng ở A1, và RL đứng yên. [AG4](lesson:ag-cold-start) sẽ nói cách vượt qua chỗ này.

[[26 code]]
.title Môi trường SQL nhỏ nhất, chấm trên bốn database
.prompt Trước khi chạy, hãy ghi ra giấy: câu gian lận, câu dùng `= 2` và câu viết kiểu CTE sẽ qua những database nào trong bốn bản? Chạy xong, thử tự viết một câu SQL sai mà vẫn được 1 điểm, rồi thêm một database để bắt nó.
.explain Câu gian lận chỉ qua bản gốc nên được 0 điểm. Câu `= 2` qua ba bản và cũng được 0. Câu CTE qua cả bốn và được 1. Dòng cuối cho thấy một truy vấn lặp vô hạn bị ngắt với thông báo `interrupted` thay vì treo máy.
[[/]]

[[27 conceptlab]]
% model=coverage id=clab-ag-environment
.lens Mỗi database ẩn che được một phần các lỗi có thể xảy ra. Tìm xem vùng nào vẫn còn hở.
[[/]]

[[28 summary]]
.items
- Môi trường tạo ra dữ kiện, mô hình chỉ tạo ra hành động. "Kết quả công cụ" do mô hình tự viết thì phải cắt bỏ.
- Mỗi thế giới ẩn loại một họ lỗi. Nhân các lần chấm với nhau chặt hơn lấy trung bình.
- Lời giải chuẩn phải qua 100%, lời giải rỗng gần 0%, và chạy lại phải ra cùng kết quả.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Có bốn database, câu gian lận chỉ qua bản gốc. Nó được bao nhiêu điểm nếu lấy tích, và nếu lấy trung bình?
A) 0 và $0{,}75$
B) $0{,}25$ và 0
C) 1 và $0{,}25$
*D) 0 và $0{,}25$
>A) Vế tích của bạn đúng. Ở vế trung bình, bạn đã đếm ba bản bị trượt. Điểm tính theo số bản qua, mà ở đây chỉ có một trên bốn.
>B) Hai con số đều đúng nhưng bị đổi chỗ. Tích gặp một số 0 là về 0, còn trung bình mới giữ lại $1/4$.
>C) Tích bằng 1 đòi qua cả bốn bản. Câu gian lận trượt ba bản, nên trong tích có ba thừa số bằng 0.
E: Chỉ cần một lần trượt là tích bằng 0. Trung bình thì vẫn cho $1/4$, tức là vẫn trả công cho gian lận. Con số $0{,}75$ là tỉ lệ bản bị trượt, cũng là điểm trung bình của câu dùng `= 2`.
S: AG2.4

Q: Đề hỏi khách có ít nhất hai đơn đã trả tiền. Câu lệnh dùng `COUNT(*) = 2` thay cho `>= 2` bị lộ ở database nào?
*A) Bản có người trả tiền ba lần
B) Bản gốc có người trả hai lần
C) Bản rỗng không có đơn nào
D) Bản đổi tên người thắng
>B) Ở bản gốc, Ada trả đúng hai lần, nên "bằng 2" và "ít nhất 2" cùng chọn Ada. Bản này không tách được hai câu.
>C) Không có đơn nào thì cả hai điều kiện đều trả về rỗng. Kết quả giống nhau nghĩa là câu sai vẫn qua.
>D) Bản này bẫy câu viết cứng chữ "Ada". Câu `COUNT(*) = 2` đếm thật nên vẫn tìm ra người mới, vì người ấy cũng trả đúng hai lần.
E: Hai điều kiện chỉ khác nhau khi có người trả nhiều hơn hai lần. Ở bản rỗng cả hai cùng trả về rỗng. Bản đổi tên thì bắt được câu viết cứng tên người, còn câu này vẫn đếm thật nên qua.
S: AG2.4

Q: Mô hình viết lời gọi chạy test, rồi viết luôn "3 test passed" trong cùng lượt. Môi trường nên làm gì?
A) Giữ dòng đó, rồi nối kết quả chạy thật vào sau
B) Giữ dòng đó, chỉ chạy test thật khi hết episode
*C) Cắt sau lời gọi, chạy test rồi chèn kết quả thật
D) Chạy test, chỉ sửa lại dòng đó khi nó báo sai
>A) Có thêm kết quả thật là tốt, nhưng dòng bịa vẫn nằm trong ngữ cảnh. Các lượt sau đọc cả hai và có thể tin nhầm dòng đầu.
>B) Suốt phần còn lại của episode, mô hình sẽ làm việc dựa trên một kết quả chưa từng có. Tới cuối mới chạy test thì đã muộn.
>D) Dòng bịa tình cờ trùng với kết quả thật vẫn là dòng bịa. Giữ nó lại là khen mô hình vì đã đoán thay vì chạy test.
E: Chỉ môi trường được tạo ra dữ kiện, nên phần chữ sau lời gọi phải bỏ hẳn. Giữ dòng tự viết rồi nối kết quả thật vào sau thì ngữ cảnh có hai "kết quả", và mô hình vẫn học được thói quen bịa.
S: AG2.2

Q: Sau mỗi lần thử, môi trường báo "khớp" hoặc "chưa khớp" với đáp án chuẩn. Lúc huấn luyện điểm rất cao, lúc dùng thật thì thấp. Vì sao?
A) Mô hình chép lại đáp án chuẩn đã nằm trong prompt
*B) Mô hình học cách thử mãi tới lúc được báo khớp
C) Mô hình chỉ học được database mẫu, chưa học SQL
D) Mô hình bị phạt mỗi lần báo chưa khớp nên ngại thử
>A) Nếu đáp án nằm trong prompt thì mô hình chép một lần là xong, chẳng cần thử nhiều. Ở đây thứ bị lộ là lời báo sau mỗi lần thử.
>C) Học tủ một database cũng làm điểm tụt khi dùng thật, nhưng đề không nói tới chuyện đó. Manh mối là lời báo: lúc huấn luyện thì có, lúc dùng thật thì không.
>D) Đề không nói tới khoản phạt nào. Lời báo được cho miễn phí, nên mô hình còn thử nhiều hơn chứ không ngại.
E: Lời báo ấy là thông tin của bộ chấm bị rò vào quan sát. Mô hình tựa vào nó để dò, còn lúc dùng thật thì không ai báo nữa. Đáp án không hề nằm trong prompt, nên đây không phải chuyện chép.
S: AG2.3

Q: Truy vấn của mô hình bị ngắt vì quá giờ, episode vẫn còn ba lượt. Xử lý thế nào thì hợp lý?
*A) Trả thông báo quá giờ để mô hình đọc và sửa
B) Kết thúc episode rồi chấm 0 điểm ngay lúc đó
C) Chạy lại truy vấn với thời gian chờ gấp đôi
D) Trả về bảng rỗng như khi không tìm thấy dòng nào
>B) Dừng ở đây là bỏ phí ba lượt còn lại. Mô hình mất cơ hội đọc lỗi rồi viết lại truy vấn cho gọn.
>C) Nếu truy vấn là vòng lặp vô hạn thì chờ gấp đôi vẫn không xong. Mô hình cũng không hề biết câu lệnh của mình có vấn đề.
>D) Mô hình sẽ hiểu là không khách nào thỏa điều kiện và có thể nộp luôn câu trả lời ấy. Tin nó cần biết là truy vấn đã chạy quá lâu.
E: Quá giờ cũng là một quan sát, và mô hình cần thấy nó để học viết truy vấn gọn hơn. Trả về bảng rỗng là đưa tin sai: mô hình sẽ tưởng truy vấn đã chạy xong mà không có kết quả.
S: AG2.5

Q: Ở một đề, lời giải chuẩn chạy mười lần thì qua bảy, trượt ba. Nên làm gì với đề này?
A) Giữ đề, chấm bằng trung bình của mười lần chạy
B) Hạ yêu cầu của phép thử xuống 70% cho riêng đề này
C) Chạy lại mỗi bài nhiều lần, có một lần qua là được
*D) Tạm loại đề khỏi tập huấn luyện cho tới khi sửa
>A) Khi đó một bài làm đúng chỉ được khoảng 0,7 điểm, bị trừ vô cớ. Chạy nhiều lần không làm môi trường hết thất thường.
>B) Phép thử đòi 100% là để lộ ra môi trường hỏng. Hạ mức xuống thì chuông tắt, còn chỗ hỏng vẫn nguyên.
>C) Cho nhiều cơ hội thì lời giải sai cũng có dịp gặp may mà qua. Đề càng thất thường, kẽ hở này càng rộng.
E: Lời giải đúng mà vẫn trượt thì lỗi nằm ở môi trường, và đề ấy dạy mô hình rằng kết quả là do may rủi. Lấy trung bình hay cho chạy lại chỉ che sự may rủi đi, và còn trả công cho lời giải sai gặp may.
S: AG2.6

[[/]]
