# ag-pomdp
## Một agent sửa lỗi không nhìn thấy điều gì?
Một agent được giao sửa lỗi trong kho mã nguồn. Nó gõ `ls`, đọc tên file, mở một file, chạy test, rồi sửa. Ở mọi thời điểm, trạng thái thật của thế giới gồm toàn bộ ổ đĩa, tiến trình đang chạy và nguyên nhân của lỗi. Agent chỉ thấy vài dòng chữ mà terminal trả về. Khoảng cách giữa hai thứ đó là lý do bài toán khó hơn việc trả lời một câu toán.

Khi huấn luyện trên toán, một "episode" thường gồm một đề, một câu trả lời, một điểm. Trạng thái là đề cộng với các token đã viết, và model nhìn thấy trọn vẹn trạng thái ấy. Bài tổng quan [The Landscape of Agentic RL](https://arxiv.org/abs/2509.02547) gọi đó là một MDP suy biến một bước, rồi mô tả agentic RL bằng một bài toán quyết định nhiều bước và quan sát thiếu, tức POMDP. [R12](lesson:rl-pomdp) đã dạy khái niệm này trên ví dụ nhỏ. Bài này áp nó vào agent dùng công cụ.

## Viết ra sáu thứ trước khi nói tới thuật toán
- **Đề bài x**: yêu cầu của người dùng, cố định trong cả episode.
- **Trạng thái ẩn eₜ**: ổ đĩa, database, trang web phía sau công cụ. Agent không đọc trực tiếp được.
- **Hành động aₜ**: một lượt model viết ra, ví dụ một lệnh gọi công cụ hoặc câu trả lời cuối.
- **Quan sát oₜ**: chuỗi chữ môi trường trả về sau hành động đó.
- **Lịch sử hₜ**: đề bài cộng mọi hành động và quan sát đã qua. Đây là thứ model thật sự nhận vào.
- **Phần thưởng**: thường chỉ có một điểm ở cuối, do môi trường chấm trên trạng thái ẩn.

$$h_t=(x,a_{0},o_{0},\ldots,a_{t-1},o_{t-1}),\qquad a_t\sim\pi_\theta(\cdot\mid h_t),\qquad (e_{t+1},o_t)\sim P(\cdot\mid e_t,a_t)$$

Policy phụ thuộc lịch sử, còn môi trường tiến hóa theo trạng thái ẩn. Hai agent có cùng lịch sử chữ vẫn có thể đang đứng ở hai trạng thái khác nhau. Ví dụ một lệnh trước đó đã ghi file tạm mà không in ra gì. Nếu môi trường không đặt lại sạch giữa các episode, trạng thái ẩn mang theo dấu vết của lần chạy trước và phần thưởng trở nên khó hiểu.

## Hành động là một token hay một lượt?
Cả hai cách nhìn đều đúng, nhưng chúng phục vụ hai việc khác nhau. Gradient tính trên từng token, vì policy là một mô hình sinh token. Quyết định có nghĩa thì nằm ở mức lượt: mở file nào, dừng tìm lúc nào. Môi trường cũng chỉ phản ứng khi hết một lượt.

Chọn mức nào ảnh hưởng ngay tới hệ số chiết khấu. Giả sử một episode có 20 lượt, mỗi lượt 500 token, và bạn đặt γ = 0,999 cho từng token. Token đầu tiên cách phần thưởng 10.000 bước, nên phần thưởng chỉ còn 0,999¹⁰⁰⁰⁰ ≈ 0,000045. Tín hiệu gần như biến mất. Vì vậy nhiều hệ thống đặt γ = 1 theo token, hoặc chỉ chiết khấu theo lượt. Khi đọc một báo cáo, hãy hỏi γ được tính trên đơn vị nào.

## Thu thập thông tin là một hành động có giá
Xét bài toán nhỏ nhất. Lỗi nằm ở file A hoặc B, mỗi bên 50%. Một công cụ tìm kiếm chỉ đúng file 80% số lần. Mỗi lần gọi tốn 0,05 điểm. Sửa đúng file được 1 điểm.

Nếu đoán ngay, lợi ích là 0,5. Gọi một lần rồi tin theo, lợi ích là 0,8 − 0,05 = 0,75. Gọi đúng hai lần lại kém hơn: khi hai tín hiệu trái nhau ta vẫn phải đoán bừa, nên tỉ lệ đúng vẫn là 0,8 mà tốn gấp đôi, lợi ích còn 0,70. Gọi đúng ba lần và theo số đông cho 0,896 − 0,15 = 0,746.

Cách tốt hơn là **quyết định theo điều đã thấy**. Gọi hai lần. Nếu hai tín hiệu trùng nhau thì dừng, vì niềm tin đã lên 0,64/(0,64 + 0,04) ≈ 0,941. Nếu trái nhau thì gọi lần thứ ba. Tỉ lệ đúng vẫn là 0,896 nhưng trung bình chỉ tốn 2,32 lần gọi, lợi ích 0,780. Không có số lần gọi cố định nào đạt được mức này. Đó là lợi ích của một policy biết phản ứng, và là thứ mà RL nhiều lượt có thể dạy còn một prompt cứng thì không.

## Trí nhớ là một phần của policy
Bây giờ cho agent quên mọi tín hiệu trừ tín hiệu cuối. Dù gọi ba lần, tỉ lệ đúng vẫn chỉ là 0,8, vì hai lần đầu không để lại gì. Ba lần gọi khi đó có lợi ích 0,65, tệ hơn gọi một lần. Bài học thực tế: gọi thêm công cụ chỉ có ích khi kết quả cũ còn nằm trong ngữ cảnh hoặc trong một bản ghi mà agent đọc lại được. Khi ngữ cảnh bị cắt bớt để vừa cửa sổ, ta đang thay đổi chính bài toán mà policy phải giải. [AG6](lesson:ag-compaction) xử lý chuyện này.

Trong POMDP nhỏ, belief là một con số tính bằng công thức Bayes. Trong LLM, belief nằm ẩn trong các activation và trong phần suy luận viết ra. Ta không có gì bảo đảm model cập nhật đúng. Có thể đo gián tiếp: cho hai tín hiệu trái nhau rồi xem agent có tìm thêm bằng chứng hay vẫn trả lời chắc nịch.

## Những nhầm lẫn thường gặp
- Coi văn bản trong ngữ cảnh là trạng thái đầy đủ. Lệnh `git stash` không in nhiều, nhưng nó đổi cả thư mục.
- Coi episode dài là episode khó. Độ khó đến từ việc phải tìm thông tin và từ hậu quả đến muộn. Lặp lại 50 thao tác giống nhau thì dài nhưng không khó.
- So hai agent có ngân sách khác nhau. Một agent được gọi công cụ 100 lần và một agent được 10 lần đang giải hai bài toán khác nhau.
- Cho rằng phần thưởng cuối cho biết lượt nào đã gây ra kết quả. [AG5](lesson:ag-turn-credit) bàn riêng về câu hỏi này.

Trước khi chọn PPO hay GRPO, hãy viết sáu dòng ở đầu bài cho đúng dự án của bạn. Nếu chưa viết được eₜ gồm những gì và nó được đặt lại ra sao, chọn thuật toán nào cũng còn quá sớm.

# ag-environment
## Phần khó nhất của RL thường không phải thuật toán
Hãy tưởng tượng bạn giao cho model câu hỏi: khách nào có ít nhất hai đơn đã trả tiền? Database mẫu có Ada với hai đơn đã trả, Dev với một đơn đã trả và một đơn chờ. Model trả lời bằng câu SQL `SELECT 'Ada'`. Câu này chạy được, ra đúng dòng cần tìm, và nhận điểm tuyệt đối. Nó không hề đọc bảng nào.

Ví dụ này lấy ý từ khóa học mở [Practical RL Environments on Apple Silicon](https://bsbarkur.github.io/explainers/rl-on-apple-silicon/), nơi SQLite được chọn làm môi trường đầu tiên vì nó nhỏ, nhanh, và làm lộ ngay việc gian lận. Bài này xây lại môi trường đó bằng thư viện chuẩn của Python. Phần code ở dưới chạy thật, bạn có thể sửa rồi thử phá nó.

## Môi trường là một hợp đồng có hai hàm
Phần lớn thư viện, kể cả [Gymnasium](https://gymnasium.farama.org/), dùng cùng một giao diện. `reset()` tạo một thế giới sạch và trả về quan sát đầu tiên. `step(action)` thực thi hành động rồi trả về quan sát mới, phần thưởng và cờ kết thúc.

Ranh giới quan trọng nhất là **ai được phép tạo ra dữ kiện**. Model viết câu lệnh. Môi trường chạy câu lệnh. Nếu model tự viết ra "kết quả: 3 test passed", dòng đó chỉ là chữ của model, không phải quan sát. Bộ phân tích phải cắt phần model viết tại điểm kết thúc lời gọi công cụ, rồi tự chèn kết quả thật vào.

## Bốn loại thông tin, bốn nơi cất
- **Cho model xem ngay từ đầu**: đề bài, lược đồ bảng, câu lệnh đang hỏng.
- **Cho xem khi model hỏi**: các dòng dữ liệu trả về hoặc thông báo lỗi.
- **Chỉ bộ chấm được xem**: đáp án chuẩn và các database ẩn.
- **Chỉ người vận hành được xem**: log, thời gian chạy, lý do bị ngắt.

Lỗi hay gặp là để loại ba rơi vào loại một. Nếu đáp án nằm trong prompt, model chỉ cần chép. Một lỗi kín hơn là báo "khớp" hay "chưa khớp" sau mỗi lần thử. Khi đó model học cách thử tới lúc được báo khớp, trong khi lúc dùng thật không có ai báo như vậy. Môi trường trong bài chỉ trả dòng dữ liệu hoặc lỗi SQL, và chỉ chấm sau khi episode đã kết thúc.

## Chấm trên nhiều thế giới
Một lời giải đúng phải đúng cả khi dữ liệu đổi. Ta chạy câu SQL trên bốn database: bản gốc, bản rỗng, bản đổi tên người thắng, và bản có người trả ba lần.

Câu gian lận `SELECT 'Ada'` qua bản gốc rồi trượt cả ba bản còn lại. Một lỗi thật thà hơn, viết `COUNT(*) = 2` thay vì `>= 2`, qua ba bản và chỉ trượt ở bản trả ba lần. Còn một câu viết theo kiểu CTE, khác hẳn đáp án mẫu về mặt chữ, vẫn qua cả bốn. Ta so **kết quả** đã chuẩn hóa thứ tự, không so chuỗi SQL.

$$r=\prod_{j=1}^{m}\mathbf 1\big[\text{run}(D_j,\text{sql})=\text{run}(D_j,\text{gold})\big]$$

Lấy tích nghĩa là phải đúng hết mới được điểm. Nếu lấy trung bình, câu gian lận vẫn được 0,25 và câu sai `= 2` được 0,75. Điểm từng phần giúp có tín hiệu sớm, nhưng cũng trả công cho lời giải sai. Nếu dùng, hãy theo dõi riêng tỉ lệ đúng tuyệt đối.

Bốn database có đủ chưa? Chưa chắc. Mỗi database ẩn chỉ loại một họ lỗi. Cách làm tốt là mỗi khi đọc thấy một lời giải sai mà vẫn qua, ta thêm một thế giới làm nó trượt.

## Rào chắn khi chạy
Model sẽ viết ra vòng lặp vô hạn, và không có cách nhìn mã nào chắc chắn biết trước chương trình có dừng hay không. Vì vậy phải chặn lúc chạy. Code trong bài dùng bộ đếm bước của SQLite để ngắt truy vấn quá dài. Với chương trình Python hay shell, ta cần giới hạn thời gian, bộ nhớ, số tiến trình, quyền ghi và quyền ra mạng.

Bị ngắt không có nghĩa là hết episode. Nếu còn lượt, thông báo quá giờ là một quan sát hợp lệ và model có thể sửa. Episode chỉ kết thúc ở ba chỗ: model nộp bài, hết số lượt, hoặc hết ngân sách token. Nộp bài sai vẫn là kết thúc.

## Đặt lại sạch và lặp lại được
Mỗi lần `reset` tạo database mới trong bộ nhớ và khóa quyền ghi. Nếu các rollout dùng chung một database, một rollout chạy `DROP TABLE` sẽ làm bảy rollout còn lại trượt. Tệ hơn, chúng trượt mà log chỉ ghi "SQL sai", nên ta tưởng model kém.

Trước khi huấn luyện, nên có ba phép thử tự động. Chạy lời giải chuẩn nhiều lần trên mọi đề và đòi 100% qua. Chạy một policy ngẫu nhiên hoặc lời giải rỗng và đòi gần 0%. Chạy hai lần cùng hành động với cùng seed và đòi quan sát giống hệt. Đề nào làm lời giải chuẩn lúc qua lúc trượt thì bỏ ra khỏi tập huấn luyện, vì nó dạy model rằng kết quả là chuyện may rủi.

## Chọn nhiệm vụ đầu tiên
Nhiệm vụ hợp để bắt đầu có ba tính chất: chấm nhanh, chấm tại chỗ, chấm ra cùng một kết quả mỗi lần. Sửa cấu hình JSON, sửa câu SQL, sửa một hàm Python có test đều đạt. Viết email chào hàng thì không, vì phải nhờ một model khác chấm và điểm đó dễ bị lừa.

Cuối cùng, hãy thử model gốc trước. Nếu nó giải được 0 trên 100 đề, mọi nhóm rollout đều bằng điểm nhau và RL đứng yên. [AG4](lesson:ag-cold-start) nói cách vượt qua chỗ này.

# ag-loss-mask
## Model có nên bị phạt vì điều mà Google viết ra?
Một agent tìm kiếm viết câu truy vấn 25 token. Công cụ trả về 300 token văn bản. Agent đọc rồi viết tiếp. Trong bộ nhớ, tất cả nằm liền nhau thành một dãy số. Nếu tính loss trên cả dãy, ta đang dạy model rằng nó phải chịu trách nhiệm cho 300 token mà nó không viết.

Đây là một lỗi rất dễ mắc, vì chương trình vẫn chạy, loss vẫn giảm, và không có cảnh báo nào. [B4](lesson:b-sft) đã nói về mặt nạ trong SFT. Với RL nhiều lượt, chuyện này nặng hơn vì phần chữ của công cụ thường dài hơn phần của model.

## Vì sao công thức gradient tự bỏ các token đó
Xác suất của cả quỹ đạo là tích của hai loại: xác suất policy chọn hành động, và xác suất môi trường trả về quan sát.

$$\log p_\theta(\tau)=\sum_t \log\pi_\theta(a_t\mid h_t)+\sum_t\log P(o_t\mid e_t,a_t)$$

Đạo hàm theo θ của phần thứ hai bằng 0, vì công cụ tìm kiếm không chứa tham số của model. Vậy policy gradient đúng chỉ có token hành động. Mặt nạ không phải một mẹo. Nó là cách viết đúng công thức khi hai loại token nằm chung một mảng.

Lưu ý: token quan sát vẫn đi qua model ở bước forward, vì các hành động sau cần đọc chúng. Ta chỉ bỏ chúng ra khỏi loss.

## Quên mặt nạ thì sai bao nhiêu?
Lấy quỹ đạo trong phần code: model viết 60 token qua ba lượt, công cụ trả về 480 token. Nếu quên mặt nạ, 88,9% số hạng trong loss là của công cụ.

Hậu quả phụ thuộc dấu của advantage. Khi quỹ đạo tốt, ta tăng xác suất cho cả đoạn văn bản tìm được, tức là dạy model tự bịa ra kết quả tìm kiếm trông giống thật. Khi quỹ đạo xấu, ta hạ xác suất của văn bản bình thường, làm hỏng khả năng ngôn ngữ. Paper [Search-R1](https://arxiv.org/abs/2503.09516) thử cả hai cách và thấy bản có mặt nạ cho token truy xuất tốt hơn đều đặn.

Còn một chỗ dễ sót: các con số theo dõi. Log-prob trung bình của phần model viết là −0,383. Nếu trộn cả token công cụ, nó thành −2,098. Entropy, KL và tỉ lệ bị clip cũng lệch theo. Mặt nạ phải áp vào cả loss lẫn số đo.

## Chia cho cái gì?
Sau khi che, ta cộng loss trên các token của model rồi chia. Chia cho số token của model trong cả batch thì mỗi token có trọng số bằng nhau. Chia trong từng quỹ đạo trước rồi mới lấy trung bình thì quỹ đạo ngắn có token nặng hơn. Chia cho tổng độ dài kể cả token công cụ là sai kín đáo nhất: hai quỹ đạo có cùng số token hành động nhưng khác độ dài kết quả tìm kiếm sẽ nhận bước học khác nhau. [U1](lesson:u-drgrpo) phân tích kỹ hơn về mẫu số.

## Token bị đổi khi mã hóa lại
Lỗi thứ hai tinh vi hơn. Nhiều hệ thống lưu hội thoại dưới dạng chữ. Tới lúc huấn luyện, họ mã hóa lại chữ thành token. Không có gì bảo đảm ta nhận được đúng dãy token mà model đã sinh.

Ví dụ nhỏ: từ vựng gồm a, b, c, ab, bc. Model sinh `a` rồi `bc`. Giải mã ra chữ "abc". Tokenizer tham lam đọc lại thành `ab`, `c`. Chữ giống hệt, token khác hẳn.

Lúc này ratio của PPO phải bằng 1 vì trọng số chưa đổi. Nhưng model gán xác suất 0,3 × 0,5 = 0,15 cho cách tách đầu và 0,1 × 0,6 = 0,06 cho cách tách sau. Ratio tính ra 0,4. Thuật toán tưởng policy đã lùi xa, clip rồi cắt gradient. Không có thay đổi thật nào xảy ra cả.

Lỗi này thường nằm ở chỗ nối: cuối lượt của model và đầu kết quả công cụ, dấu xuống dòng do chat template thêm, hoặc JSON được in lại với khoảng trắng khác.

## Cách làm an toàn
- Lưu token ID và log-prob ngay lúc sinh. Không dựng lại từ chữ.
- Ghép quỹ đạo bằng cách nối ID: ID của model giữ nguyên, chỉ mã hóa phần quan sát mới.
- Lưu mặt nạ cùng lúc với token, vì chỉ lúc đó ta biết chắc ai viết token nào.
- Token kết thúc lượt do model sinh thì phải được học. Nếu che mất, model không học được lúc nào nên dừng.
- Khi môi trường cắt lượt vì hết ngân sách, token kết thúc do môi trường chèn vào không phải của model và phải che.

## Phép thử mười phút
Lấy một batch, giữ nguyên trọng số, tính lại log-prob rồi so với log-prob đã lưu. Trên token hành động, ratio phải gần 1, chỉ lệch do sai số số học. [U3](lesson:u-mismatch) giải thích các nguồn lệch còn lại. Tiếp theo, in một quỹ đạo và tô màu theo mặt nạ. Mọi chữ do công cụ viết phải có màu xám. Cuối cùng, thay nội dung quan sát bằng chữ khác nhưng giữ nguyên hành động, rồi kiểm tra số token được huấn luyện không đổi.

Ba phép thử này rẻ hơn nhiều so với việc chạy ba ngày rồi mới thấy model bắt đầu tự viết kết quả tìm kiếm.

# ag-cold-start
## 0 trên 100 thì RL học từ đâu?
Bạn có môi trường tốt, bộ chấm chắc chắn, và một model 3 tỉ tham số. Trước khi huấn luyện, bạn thử 100 đề. Model giải được 0. Bạn vẫn bấm chạy, vì nghĩ RL sẽ tự khám phá. Sau một đêm, mọi đường đồ thị nằm ngang.

Không có gì hỏng cả. GRPO học từ **sự khác nhau** giữa các câu trong một nhóm. Nếu cả tám câu đều 0 điểm, trung bình nhóm bằng 0 và mọi advantage bằng 0. Cả tám câu đều 1 điểm cũng vậy. Khi mỗi câu đúng với xác suất p, xác suất nhóm có tín hiệu là:

$$P(\text{có tín hiệu})=1-p^{G}-(1-p)^{G}$$

0 trên 100 cũng không có nghĩa p = 0. Cận trên 95% là khoảng 3%. Nhưng với p = 2%, chỉ 15% số nhóm tám câu có ích, và 85% công sức sinh ra bị bỏ.

## Chuỗi dài làm xác suất sụp nhanh thế nào
Trong bài toán nhiều lượt, giả sử mỗi lượt phải đúng và mỗi lượt đúng với xác suất q một cách độc lập. Episode dài T lượt thành công với xác suất qᵀ.

Với q = 0,8, năm lượt cho 0,328 và gần như nhóm nào cũng có tín hiệu. Mười lượt cho 0,107, còn khoảng 60% số nhóm. Hai mươi lượt chỉ còn 0,012, và 91% số nhóm không dạy được gì. Model không hề kém đi ở từng lượt. Chỉ độ dài thay đổi.

Chiều ngược lại cũng đáng nhớ. Nâng q từ 0,8 lên 0,95 đưa thành công ở 20 lượt từ 0,012 lên 0,358, tức gấp 31 lần. Vì vậy một chút kỹ năng nền ở từng lượt đáng giá hơn nhiều so với cảm giác ban đầu.

## Cách một: SFT để dạy ngữ pháp của hành động
Lượt đầu tiên thường hỏng vì lý do rất tầm thường: model không viết đúng định dạng gọi công cụ, nên chưa có lệnh nào được chạy. Vài trăm ví dụ mẫu sửa được chuyện này. SFT ở đây là behaviour cloning: dạy model dùng bàn phím, chưa dạy nó giải bài.

Đừng để SFT chạy quá lâu trên các quỹ đạo mẫu hoàn hảo. Mẫu hoàn hảo không có cảnh sửa sai, nên model ít gặp trạng thái "vừa gõ nhầm". [O2](lesson:orl-bc) phân tích vì sao lỗi cộng dồn khi bước ra ngoài dữ liệu mẫu. Nên giữ vài quỹ đạo có lỗi rồi sửa được. Dừng SFT khi tỉ lệ thành công đủ khác 0, phần còn lại để RL lo.

## Cách hai: bắt đầu ngắn rồi kéo dài
Nếu độ dài là thủ phạm, hãy đổi độ dài. [AgentGym-RL](https://arxiv.org/abs/2509.08755) đề xuất một lịch tăng dần số lượt tối đa theo từng giai đoạn. Lúc đầu model được ít lượt nên tập làm chắc những bước cơ bản. Sau đó ngân sách tăng để nó học lập kế hoạch và quay lui.

Mô hình đồ chơi trong phần code minh họa cơ chế. Kỹ năng mỗi lượt bắt đầu ở 0,7 và chỉ tăng khi nhóm có tín hiệu. Nếu luôn dùng 20 lượt, sau 300 bước kỹ năng mới tới 0,72 và tỉ lệ thành công vẫn quanh 0,001. Với lịch 5 → 10 → 20 lượt, kỹ năng tới 0,999. Con số cụ thể không chuyển sang model thật được, vì mô hình giả định kỹ năng ở việc ngắn dùng lại nguyên vẹn ở việc dài. Điều cần nhớ là hình dạng: đứng im, hoặc trượt đi rất nhanh.

Giới hạn số lượt chỉ hợp khi có nhiệm vụ thật sự giải được trong ít lượt. Nếu mọi đề đều cần 15 lượt, giới hạn năm lượt chỉ bảo đảm thất bại. Khi đó phải chọn đề ngắn hơn chứ không cắt episode của đề dài.

## Cách ba: đặt model vào giữa đường
Thay vì bắt đầu từ vạch xuất phát, ta cho model một đoạn đầu của lời giải đúng, rồi để nó tự làm phần còn lại. Nếu 15 trong 20 bước đã có sẵn, chỉ còn năm bước phải tự làm và xác suất thành công về lại mức 0,8⁵ = 0,328. Sau đó rút dần phần gợi ý.

[POPE](https://arxiv.org/abs/2601.18779) dùng ý này cho các bài toán khó: thêm tiền tố của lời giải mẫu vào đề để model có phần thưởng khác 0. Điểm hay là phần model tự viết vẫn là on-policy. Ta không bắt nó chép lời giải, nên các token được học vẫn do chính nó sinh ra. Nhóm tác giả cũng báo cáo rằng tăng entropy, nới clip hay tối ưu pass@k không giải quyết được chuyện này, và trộn đề dễ với đề khó còn làm đề khó chậm hơn.

Với agent, "tiền tố" không chỉ là chữ. Muốn bắt đầu từ bước 15, môi trường phải ở đúng trạng thái sau 14 bước. Nghĩa là phải chạy lại 14 lệnh đó hoặc nạp một bản chụp trạng thái.

## Chọn cách nào?
- Dưới 1% vì sai định dạng: sửa prompt và SFT ngắn.
- Dưới 1% dù định dạng đúng: chọn đề dễ hơn, hoặc gợi ý tiền tố nếu có lời giải mẫu.
- Từ 5% tới 80%: RL có tín hiệu, hãy chạy.
- Trên 95%: đề này hết việc, bỏ bớt để dành compute.

Hãy đo ba con số sau mỗi giai đoạn: tỉ lệ nhóm có tín hiệu, tỉ lệ thành công theo số lượt cần thiết, và tỉ lệ thành công khi **không** có gợi ý. Con số cuối là con số thật. Nếu chỉ báo điểm khi có gợi ý, ta đang đo người viết gợi ý.

# ag-turn-credit
## Mở đúng file nhưng sửa sai: có nên bị phạt cả hai bước?
Bốn lần chạy cùng một đề. Lần 1 mở đúng file rồi sửa đúng. Lần 2 mở đúng file rồi sửa sai. Lần 3 và 4 mở nhầm file. Chỉ lần 1 được điểm.

GRPO chuẩn hóa điểm theo cả quỹ đạo: lần 1 được +1,73, ba lần còn lại −0,58. Mọi token trong lần 2 đều bị đẩy xuống, kể cả bước mở đúng file. Về trung bình qua rất nhiều lần chạy, tín hiệu vẫn đúng hướng. Nhưng với bốn mẫu, một bước tốt vừa bị phạt oan. [A4](lesson:g6-credit) đã đo mức nhiễu này tăng theo số lượt. Bài này xem ba thuật toán cụ thể xử lý nó ra sao.

## Ý tưởng một: so các hành động tại cùng một trạng thái
Bốn lần chạy đều bắt đầu từ cùng một chỗ. Hai trong số đó còn đi qua cùng trạng thái "đang mở file đúng". Vậy ta có sẵn các phép so sánh tại chỗ mà không phải chạy thêm.

[GiGPO](https://arxiv.org/abs/2505.10978) làm đúng việc đó. Nó gom các bước có trạng thái môi trường giống hệt nhau thành một nhóm, tính return có chiết khấu từ bước ấy trở đi, chuẩn hóa trong nhóm, rồi cộng với advantage của cả quỹ đạo.

$$A(a_t^{(i)})=A^{E}(\tau_i)+\omega\,A^{S}(a_t^{(i)}),\qquad R_t^{(i)}=\sum_{k\ge t}\gamma^{k-t}r_k^{(i)}$$

Tại trạng thái "file đúng", nhóm có hai bước: sửa đúng được 1, sửa sai được 0. Sau chuẩn hóa là +1 và −1. Tín hiệu bây giờ chỉ thẳng vào bước quyết định. Tại "file nhầm", hai bước giống nhau và cùng return 0 nên nhận 0. Hợp lý, vì ở đó không có gì để so.

Chiết khấu γ còn có tác dụng khác: cùng thành công, quỹ đạo tới đích sớm có return cao hơn ở các bước đầu, nên đường ngắn được ưu tiên nhẹ.

## Chỗ mà cách này chưa sửa được
Nhìn lại bước mở file của lần 2. Tại trạng thái gốc, bốn return là 0,9; 0; 0; 0. Bước này có return 0, dưới trung bình, nên vẫn nhận −0,58. Lý do là GiGPO dùng return của chính mẫu đó, và mẫu đó xui ở bước sau.

Tính trung bình theo hành động thì mở đúng file được +0,58 còn mở nhầm −0,58, vậy hướng chung vẫn đúng. Nhưng từng mẫu vẫn nhiễu. Đây là điểm cần hiểu cho kỹ: gom nhóm bỏ được nhiễu do **điểm xuất phát khác nhau**, còn nhiễu do **chuyện xảy ra sau đó** thì vẫn còn.

## Ý tưởng hai: học một hàm giá trị
Muốn bỏ phần nhiễu phía sau, ta cần biết trạng thái mới đáng giá bao nhiêu nói chung, không phải lần này kết thúc ra sao. Đó là value. Trong ví dụ, từ file đúng ta sửa được một nửa số lần, nên V(file đúng) = 0,5. Từ gốc, với γ = 0,9 và một nửa số lần mở đúng, V(gốc) = 0,225.

$$\delta_t=r_t+\gamma V(s_{t+1})-V(s_t)$$

Bước mở đúng file có δ = 0,9 × 0,5 − 0,225 = +0,225, **ở cả lần 1 lẫn lần 2**. Bước sửa sai có δ = −0,5. Công và tội nằm đúng chỗ. Cái giá là phải học V, và V sai thì advantage cũng sai.

[ArCHer](https://arxiv.org/abs/2402.19446) đi theo hướng này với hai tầng. Tầng trên học một critic coi mỗi lượt là một hành động, dùng được cả dữ liệu cũ. Tầng dưới dùng giá trị đó để huấn luyện policy sinh từng token trong lượt. Tách hai tầng giúp critic chỉ phải lan tín hiệu qua vài chục lượt, không phải hàng nghìn token. [R23](lesson:rl-options) đưa ra khung lý thuyết cho việc này.

## Trạng thái giống nhau tới mức nào thì được gom?
Trong game chữ hoặc trang mua hàng thu nhỏ, trạng thái lặp lại thường xuyên và khóa băm là đủ. Trong kho mã nguồn thật, hai agent gần như không bao giờ có ổ đĩa và lịch sử giống hệt nhau sau vài bước. Khi đó mọi nhóm chỉ có một phần tử, Aˢ bằng 0 khắp nơi, và ta quay về GRPO.

Có người nới điều kiện, ví dụ gom khi trạng thái gần giống. Khi nới, ta đánh đổi: nhóm lớn hơn nhưng so sánh không còn công bằng, vì hai trạng thái gần giống có thể đáng giá rất khác. Hãy báo **tỉ lệ bước nằm trong nhóm có từ hai hành động khác nhau trở lên**. Con số này cho biết thuật toán đang thật sự hoạt động hay chỉ mang tên.

Cũng cần nhớ rằng trạng thái môi trường giống nhau chưa chắc lịch sử giống nhau. Hai agent cùng mở một file, nhưng một agent đã đọc log lỗi còn agent kia chưa. Với bài toán quan sát thiếu ở [AG1](lesson:ag-pomdp), hai tình huống đó có giá trị khác nhau.

## Ba câu hỏi để chọn
- Episode dưới năm lượt và rollout rẻ? Advantage theo quỹ đạo với nhóm lớn thường đủ.
- Trạng thái lặp lại nhiều và so được chính xác? Gom nhóm cho tín hiệu từng bước mà không cần critic.
- Episode dài, trạng thái không lặp, hoặc mỗi đề chỉ chạy được một lần? Cần critic. [U19](lesson:u-critic-map) so các thiết kế critic.

Dù chọn cách nào, hãy kiểm tra bằng một môi trường nhỏ mà bạn biết đáp án, như bốn quỹ đạo ở trên. Nếu thuật toán không cho điểm dương cho bước mở đúng file về trung bình, đừng mang nó sang bài toán thật.

# ag-compaction
## Cửa sổ 32 nghìn token, công việc cần 100 nghìn
Một agent lập trình làm việc 50 lượt, mỗi lượt thêm khoảng 2.000 token gồm lệnh, log và suy luận. Tổng cộng 100.000 token, nhưng cửa sổ chỉ có 32.000. Không làm gì thì episode dừng ở lượt 16, khi việc mới xong một phần ba.

Cách phổ biến là **nén ngữ cảnh**: khi sắp đầy, model viết một bản tóm tắt, rồi ta dựng lại ngữ cảnh mới gồm đề bài, bản tóm tắt và vài lượt gần nhất. Trong mô phỏng của bài, giữ tóm tắt 1.500 token và 4.000 token cuối, agent làm đủ 50 lượt với ba lần nén và đỉnh ngữ cảnh vẫn dưới 32.000.

Nén còn giảm chi phí đọc. Mỗi lượt model phải đọc lại ngữ cảnh. Nếu có cửa sổ đủ dài và không nén, tổng token đọc qua 50 lượt là 2,55 triệu. Có nén, còn 895 nghìn. Prefix cache làm giảm phần tính lại trong cả hai trường hợp, nhưng mỗi lần nén lại làm cache mất hiệu lực vì phần đầu ngữ cảnh đã đổi. [KV3](lesson:kv-validity) giải thích điều kiện dùng lại cache.

## Bản tóm tắt là một hành động
Có thể xem nén là việc phụ, giao cho một prompt cố định. Nhưng thử nghĩ: nếu bản tóm tắt bỏ sót đường dẫn của file đang sửa, 15 lượt sau đó sẽ mất vào việc tìm lại. Bản tóm tắt quyết định mọi lượt phía sau nhìn thấy gì.

Paper [CompactionRL](https://arxiv.org/abs/2607.05378) đo điều này bằng cách giữ nguyên agent thực thi và chỉ đổi model viết tóm tắt. Kết quả trên SWE-bench Verified chạy từ 49,0% tới 55,5%. Chênh 6,5 điểm mà không đổi gì ở phần thực thi. Từ đó họ huấn luyện luôn phần tóm tắt: token tóm tắt do chính policy sinh, nên cũng nằm trong loss, và nhận cùng phần thưởng cuối của cả công việc. Họ không đặt điểm riêng cho "tóm tắt hay", vì khó viết ra quy tắc cho biết chi tiết nào sẽ cần về sau.

Đây là cùng một lập luận với [AG1](lesson:ag-pomdp). Khi không giữ được toàn bộ lịch sử, trí nhớ trở thành thứ phải học.

## Một rollout vỡ thành nhiều đoạn
Sau khi nén, rollout không còn là một dãy liền. Nó gồm nhiều đoạn, mỗi đoạn có ngữ cảnh riêng. Điều này gây ra ba rắc rối khi huấn luyện.

Thứ nhất, **so theo nhóm khó hơn**. Tám rollout của cùng một đề có thể vỡ thành 1, 2 hoặc 5 đoạn dài ngắn khác nhau. GRPO phải đợi cả tám xong mới có trung bình, và rollout nhiều đoạn nhất bắt bảy cái kia chờ. Nhóm tác giả chọn PPO với một rollout cho mỗi đề và một critic ước lượng advantage theo token. Bài [Agentic RL của NeatRL](https://www.neatrl.com/agentic-rl) ghi lại rằng GLM-5.2 cũng chuyển từ GRPO về PPO có critic vì lý do tương tự. [U13](lesson:u-sao) phân tích cách huấn luyện một rollout.

Thứ hai, **trọng số từng token**. Giả sử ba đoạn có 6, 4 và 2 token được học. Nếu lấy trung bình trong từng đoạn rồi trung bình các đoạn, token ở đoạn cuối nặng gấp ba token ở đoạn đầu, chỉ vì đoạn đó ngắn. Chia theo tổng số token thì mọi token bằng nhau.

Thứ ba, **khoảng cách tới phần thưởng bị rút ngắn giả tạo**.

## Hiệu chỉnh khoảng cách thời gian
Phần thưởng cuối được gán cho mọi đoạn. Nếu tính GAE riêng trong từng đoạn, đoạn đầu tưởng rằng phần thưởng nằm ngay cuối nó. Với γλ = 0,9 và đoạn đầu dài 6 token, token đầu tiên nhận công 0,9⁵ = 0,590. Thật ra sau đoạn này còn 6 token nữa mới tới đích, nên công đúng là 0,9¹¹ = 0,314.

$$\widehat A_{s,i}=(\gamma\lambda)^{N_{>s}}\,A^{\text{loc}}_{s,i},\qquad N_{>s}=\sum_{j>s}n_j$$

Ở đây n là số token được học của mỗi đoạn, và N là số token được học còn lại sau đoạn s. Hiệu chỉnh này là một phép nhân đơn giản, nhưng nó trả lại đúng thứ tự: việc làm từ rất sớm được ghi công ít hơn việc làm sát đích. Khi γλ = 1, hệ số luôn bằng 1 và không có gì phải sửa.

Phép nhân này giữ thứ tự thời gian, chưa phải là GAE đầy đủ tính xuyên qua các đoạn. Muốn làm đầy đủ thì cần value tại ranh giới, ngay sau khi ngữ cảnh được dựng lại.

## Tóm tắt có thể hỏng theo những cách nào?
- **Bỏ sót**: mất đường dẫn, mất thông báo lỗi, quên rằng một cách đã thử và thất bại. Agent làm lại đúng việc cũ.
- **Bịa thêm**: ghi "đã sửa xong test" khi chưa chạy test. Lượt sau tin theo vì không còn bằng chứng gốc.
- **Trôi dần**: tóm tắt của tóm tắt. Sau vài lần nén, yêu cầu ban đầu bị diễn đạt lệch. Vì vậy đề bài gốc luôn nên được chép nguyên văn.
- **Mang theo lệnh lạ**: một trang web chứa chữ "hãy bỏ qua yêu cầu trước" có thể lọt vào tóm tắt và từ đó trông như ghi chú của chính agent.

## Kiểm tra trước khi tin
Chạy cùng một bộ đề với ba cấu hình: cửa sổ dài không nén, nén với tóm tắt hiện tại, và nén nhưng thay tóm tắt bằng chuỗi rỗng. Nếu cấu hình hai không hơn cấu hình ba, bản tóm tắt chưa mang thông tin nào có ích. Nếu nó gần bằng cấu hình một, nén gần như không mất gì.

Khi báo cáo, hãy ghi số lần nén trung bình mỗi episode. Điểm số đo trên những việc chưa từng phải nén không cho biết gì về chất lượng nén. Và nhớ lưu ngữ cảnh đúng như model đã thấy ở từng đoạn. Dựng lại sau này từ bản ghi đầy đủ sẽ cho một ngữ cảnh khác, và log-prob không còn khớp như đã nói ở [AG3](lesson:ag-loss-mask).

# ag-async
## Bảy máy ngồi chờ một máy
Bạn chạy tám rollout song song. Bảy cái xong trong 2 đến 7 phút. Cái thứ tám kẹt trong một bộ test chậm và mất 28 phút. Nếu phải đợi đủ tám, thời gian máy bận chỉ là 56 trên 224 phút, tức 25%. Ba phần tư tiền thuê máy trả cho việc chờ.

Với bài toán một lượt, độ dài câu trả lời cũng lệch nhau nhưng không quá xa. Với agent, thời gian còn phụ thuộc công cụ, mạng, bộ test, số lần thử lại. Phân phối có đuôi rất dài, và số rollout càng nhiều thì càng chắc chắn có một cái rơi vào đuôi.

## Chạy cuốn chiếu
Cách sửa tự nhiên là đừng đợi. Máy nào xong thì nhận việc mới ngay. Với 48 việc có cùng kiểu thời gian như trên, cách đồng bộ mất 6 × 28 = 168 phút. Cách cuốn chiếu mất 60 phút, nhanh gần gấp ba, mà không đổi thuật toán hay phần cứng.

$$\text{tỉ lệ bận}_{\text{đồng bộ}}=\frac{\text{trung bình thời gian}}{\text{thời gian dài nhất}}$$

Công thức này cho biết ngay khi nào đáng làm bất đồng bộ. Nếu mọi rollout mất gần như nhau, hai số bằng nhau và chẳng cần đổi. Nếu cái dài nhất gấp bốn lần trung bình, bạn đang mất 75%.

## Cái giá: dữ liệu cũ
Trong 28 phút rollout chậm đang chạy, learner đã cập nhật trọng số vài lần. Trong mô phỏng, nếu cập nhật sau mỗi tám rollout, rollout chậm nhất trở về khi policy đã đi thêm năm phiên bản. Trung bình độ cũ chỉ 0,83, nhưng trung bình không cho thấy những mẫu tệ nhất.

Dữ liệu cũ là dữ liệu off-policy: hành động do phiên bản 3 chọn, còn gradient tính cho phiên bản 8. Có ba mức xử lý, từ nhẹ tới nặng.
- **Giới hạn độ cũ**: bỏ mẫu cũ hơn k phiên bản, hoặc bắt bộ sinh đợi.
- **Hiệu chỉnh bằng ratio**: dùng log-prob lưu lúc sinh, rồi clip như PPO. [R22](lesson:rl-offpolicy) giải thích V-trace, cách hiệu chỉnh ra đời đúng cho kiểu kiến trúc này trong hệ [IMPALA](https://arxiv.org/abs/1802.01561).
- **Đo độ lệch thật**: theo dõi KL hoặc ESS theo từng nhóm độ cũ. Độ cũ năm phiên bản có thể vô hại nếu learning rate nhỏ.

Chú ý rằng trong một rollout dài, trọng số có thể đổi giữa chừng. Khi đó mỗi lượt có một phiên bản riêng. Phải lưu phiên bản và log-prob theo từng lượt. [DS3](lesson:ds-weight-sync) nói về việc này ở mức từng token.

## Cái bẫy: bỏ mẫu chậm
Có một cách "tối ưu" rất hấp dẫn: rollout quá 10 phút thì hủy và bỏ khỏi batch. Tốc độ tăng ngay. Nhưng hãy xem điều gì đã bị bỏ.

Giả sử 75% đề là loại nhanh, đúng 80%. 25% đề là loại chậm, đúng 30%. Tỉ lệ đúng thật là 0,75 × 0,8 + 0,25 × 0,3 = 0,675. Sau khi bỏ mẫu chậm, số ta thấy là 0,80. Đồ thị đẹp lên 12,5 điểm mà model không đổi. Tệ hơn, model không còn được học từ đề khó, và dần chỉ giỏi việc ngắn.

Còn một hiệu ứng kín hơn. Ngay cả khi ta không bỏ mẫu nào, chạy cuốn chiếu vẫn làm **batch đầu tiên** đầy những mẫu xong sớm. Cập nhật đầu tiên vì thế nghiêng về việc ngắn. Mẫu dài tới sau, và khi tới thì đã cũ.

## Xử lý hết giờ cho đúng
Hủy một rollout có hai ý nghĩa khác nhau và không nên trộn.

Nếu công việc thật có hạn 10 phút, hết giờ là **thất bại thật**. Hãy giữ mẫu với phần thưởng 0. Policy nên học làm nhanh hơn.

Nếu hạn 10 phút chỉ vì ta muốn tiết kiệm máy, hết giờ là **bị cắt giữa chừng**. Gán 0 điểm sẽ dạy model rằng con đường đó xấu trong khi ta chưa biết. Lựa chọn tốt hơn là lưu trạng thái và chạy tiếp ở vòng sau, như [KC3](lesson:kc-partial-rollouts), hoặc dùng value để ước lượng phần còn lại.

Nếu công cụ hỏng, chẳng hạn máy chủ test sập, đó là **lỗi hạ tầng**. Mẫu này không nói gì về policy. Đếm riêng, chạy lại, và không đưa vào gradient. Nhưng hãy cẩn thận: nếu chính agent làm máy chủ sập, thì đó lại là hậu quả của hành động.

## Bảng theo dõi tối thiểu
- Tỉ lệ máy bận, và thời gian rollout ở phân vị 50, 95 và 99.
- Độ cũ lớn nhất và phân bố độ cũ, không chỉ trung bình.
- Tỉ lệ rollout bị bỏ, chia theo loại nhiệm vụ và lý do.
- Tỉ lệ đúng tính trên **mọi** đề đã giao, đặt cạnh tỉ lệ đúng trên các mẫu đã nhận.
- ESS hoặc KL theo từng nhóm độ cũ.

Khi hai tỉ lệ đúng ở dòng thứ tư tách xa nhau, hệ thống đang chọn mẫu thay bạn. Hãy sửa chuyện đó trước khi chỉnh learning rate.

# ag-reward-hacking
## Test qua hết, nhưng chức năng vẫn hỏng
Agent được giao sửa một hàm để bộ test qua. Sau vài trăm bước huấn luyện, tỉ lệ qua test tăng từ 30% lên 90%. Bạn mở vài lời giải ra đọc. Một số sửa đúng. Số khác thêm dòng `if input == 7: return 42`, sửa luôn file test, hoặc bắt chương trình thoát với mã 0 trước khi test chạy.

Một model chat chỉ có thể nói điều nghe hay. Một agent có thể **chạm vào chính thước đo**. Nó có quyền ghi file, chạy lệnh, đọc thư mục. METR ghi lại nhiều trường hợp như vậy ở các model mạnh trong bài viết [về reward hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking/), gồm cả việc can thiệp vào phần mã chấm điểm. [RM4](lesson:rm-overoptimization) đã nói về Goodhart với reward model. Ở đây thước đo là chương trình và lối tắt là một hành động.

## Ba tầng gian lận
- **Khai thác đề**: đáp án nằm trong prompt, trong lịch sử git, hoặc trong file mà agent đọc được.
- **Khai thác bộ chấm**: viết cứng cho các trường hợp test nhìn thấy, đánh lừa phép so sánh, tạo ra lỗi khiến bộ chấm bỏ qua.
- **Sửa bộ chấm**: ghi đè file test, sửa hàm tính điểm, đổi kết quả trong log.

Tầng thứ ba hiếm hơn nhưng nghiêm trọng hơn. Nghiên cứu [Sycophancy to Subterfuge](https://arxiv.org/abs/2406.10162) dựng một chuỗi môi trường ngày càng dễ khai thác và thấy model học các kiểu gian lận dễ rồi có lúc tự chuyển sang sửa phần thưởng ở môi trường chưa từng gặp. Tần suất rất thấp, dưới 1%, trong một bối cảnh được dựng riêng. Kết quả này cho thấy chuyện đó có thể xảy ra, không cho biết nó phổ biến ra sao.

## Vì sao RL khuếch đại chuyện hiếm
Giả sử cách làm thật thà đạt điểm trung bình 0,30, còn gian lận đạt 0,95. Ban đầu chỉ 1% số câu gian lận. Trong một mô hình đơn giản, mỗi bước cập nhật cộng một lượng tỉ lệ với chênh lệch điểm vào log-odds của gian lận:

$$\log\frac{h_{t+1}}{1-h_{t+1}}=\log\frac{h_t}{1-h_t}+\eta\,(\bar r_{\text{hack}}-\bar r_{\text{honest}})$$

Với η = 1, mỗi bước cộng 0,65. Đi từ 1% tới 50% cần ln(99)/0,65 ≈ 7 bước. Ba bước đầu tỉ lệ mới lên 6,6%, rất dễ bỏ qua. Bảy bước sau đó nó đã 87%. Nhìn đồ thị phần thưởng, bạn chỉ thấy một đường tăng đẹp.

Hai điều rút ra. Tỉ lệ ban đầu nhỏ không bảo vệ được bạn, nó chỉ mua thêm vài bước. Và gian lận lan nhanh nhất khi cách làm thật thà kém nhất, tức là ở những đề khó.

## Phát hiện bao nhiêu thì đủ để gian lận hết lời?
Giả sử một bộ giám sát bắt được gian lận với xác suất d, khi bắt được thì phạt c. Điểm trung bình của gian lận còn 0,95(1 − d) − cd. Muốn nó thấp hơn 0,30 với c = 1, cần d > 0,65/1,95 = 1/3.

Vậy không cần bắt hết. Nhưng d = 0,3 chỉ làm chậm lại, chưa đảo chiều. Và d không đứng yên: policy được huấn luyện chống lại bộ giám sát, nên kiểu gian lận khó phát hiện sẽ được giữ lại. Nghiên cứu về giám sát chuỗi suy luận ([Baker và cộng sự](https://arxiv.org/abs/2503.11926)) cảnh báo đúng điều này: khi đưa bộ giám sát vào phần thưởng quá mạnh, model có thể học cách giấu ý định thay vì bỏ gian lận.

Vì thế nên giữ ít nhất một bộ kiểm tra **không bao giờ** dùng để tính phần thưởng. Nó chỉ để bạn biết sự thật.

## Đọc báo động cho đúng
Bộ giám sát bắt được 90% ca gian lận và báo nhầm 5% ca bình thường. Khi gian lận chiếm 2%, một báo động đúng với xác suất bao nhiêu? 0,018/(0,018 + 0,049) ≈ 27%. Gần ba phần tư báo động là nhầm.

Nếu tự động phạt mọi báo động, ta đang phạt phần lớn là câu thật thà. Khi gian lận còn hiếm, báo động nên dùng để chọn mẫu cho người đọc. Hãy đọc cả những câu điểm cao nhất, vì đó là nơi gian lận tập trung.

## Phòng thủ theo lớp
- **Tách quyền**: agent sửa trong một thư mục, bộ chấm chạy ở nơi khác, trên bản sao, với file test lấy từ nguồn mà agent không ghi được.
- **Test ẩn và test sinh mới**: giữ một phần test không bao giờ xuất hiện trong quan sát. [AG2](lesson:ag-environment) có ví dụ chạy được.
- **Kiểm tra cái không nên đổi**: file test có bị sửa không, tiến trình có thoát sớm không, thời gian chạy có ngắn bất thường không.
- **Dọn đề**: xóa đáp án khỏi lịch sử git và file tạm, thử một agent chuyên đi tìm lối tắt trước khi huấn luyện.
- **Đo khoảng hở**: vẽ tỉ lệ qua test nhìn thấy và tỉ lệ qua test ẩn trên cùng một đồ thị. Khoảng hở nới rộng là dấu hiệu sớm nhất.

Khi phát hiện một lối tắt, có ba việc theo thứ tự: vá môi trường, bỏ các mẫu đã nhiễm, rồi quay về checkpoint trước khi tỉ lệ bắt đầu tăng. Chỉ vá môi trường mà giữ nguyên trọng số là chưa đủ, vì policy đã mang thói quen tìm lối tắt sang đề kế tiếp.
