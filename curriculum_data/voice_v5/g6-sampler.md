@lesson g6-sampler | A2 | Curriculum Samplers & So sánh có kiểm soát
@sig meaning.p.ul.viz.code.key.warn.h3.ul.anim.conceptlab.h3.code.h3.ol.anim.h3.p.summary.reflist.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.quiz
@title
Chọn đề cho mô hình, và so sánh cho công bằng
@short
Cách chọn đề và so sánh công bằng
@lede
Nếu mỗi bước chỉ được luyện một đề, bạn đưa đề khó nhất, dễ nhất hay bốc thăm? Có một lựa chọn nghe rất chăm chỉ nhưng khiến mô hình không tiến bộ được chút nào.
@studio
- Một bạn thiết kế bộ chọn luôn lấy đề mà mô hình đang làm tệ nhất. Hãy kể cho bạn ấy chuyện gì xảy ra với bộ chọn ấy khi trong kho có vài đề nằm ngoài tầm với.
- Kho có 80% đề dễ ($p=0{,}99$) và 20% đề vừa ($p=0{,}5$), $G=8$. Hãy tự tính số nhóm phải sinh để có 100 nhóm có tín hiệu khi bốc đều, rồi khi chỉ lấy đề vừa. Cái giá của cách thứ hai nằm ở đâu?
- Có người báo cáo bộ chọn của họ hơn bốc đều 3 điểm sau 1.000 bước. Bạn hỏi lại những gì trước khi tin? Viết một giao thức so sánh, và nói rõ kết quả nào sẽ khiến chính bạn bỏ bộ chọn mình đang thích.
@body

[[0 meaning]]
.why Bộ chọn đề quyết định mô hình luyện gì và lúc nào, nên chọn sai có thể đốt sạch compute mà không tiến thêm bước nào. Bài này còn dạy một kỹ năng dùng được cho cả đời làm nghiên cứu: so sánh hai phương pháp sao cho công bằng. Nhiều "cải tiến" được công bố thật ra chỉ đến từ một phép so sánh lệch.
.learn
- Biết các họ bộ chọn đề, và giả định ngầm của mỗi họ.
- Tự mô phỏng để thấy vì sao "khó trước" có thể thất bại hoàn toàn, còn ưu tiên đề vừa sức thì hiệu quả.
- Thiết kế một so sánh có kiểm soát: cùng compute, nhiều seed, mỗi lần chỉ đổi một thứ.
- Biết khi nào thì không đáng bỏ công làm curriculum.
.pre A1 (vùng học được và $p(1-p)$), C1 (ranh giới năng lực), F1.7 (sai số thống kê).
.next U6 (ScaleRL: học nhanh hơn hay học cao hơn), C1.7 (curriculum bám theo ranh giới năng lực), A6 (đánh giá).
[[/]]

Bài A1 cho ta cái thước: đề nào quá dễ, đề nào vừa sức, đề nào ngoài tầm với. Có thước rồi thì nảy ra câu hỏi thực tế hơn: ở mỗi bước huấn luyện, nên bốc đề nào ra khỏi kho? Các câu trả lời trải ra thành một dải, từ chẳng tính toán gì tới bám sát từng thay đổi của mô hình (nhắc lại, $p$ là tỉ lệ mô hình hiện tại làm đúng một đề):

- Bốc đều. Đơn giản, nhưng tốn nhiều rollout cho những đề quá dễ hoặc quá khó.
- Dễ trước, khó sau, theo lịch định sẵn. Hợp lý như sách giáo khoa, có điều "khó" là khó so với ai? Mô hình mạnh lên thì lịch cũ lỗi thời.
- Ưu tiên đề khó trung bình, nhắm vào khúc giữa ngay từ đầu.
- Theo tỉ lệ đúng đo dọc đường: vừa huấn luyện vừa ước lượng, rồi nhắm vào vùng $p\approx0{,}5$ của mô hình lúc này.
- Bám theo ranh giới học được: loại các đề đã bão hòa, như dynamic sampling của DAPO, tức sinh bù cho tới khi batch đầy những nhóm có cả đúng lẫn sai.

[[3 viz]]
% id=sampler
[[/]]

[[4 code]]
.title Chọn đề vừa sức thì được thêm bao nhiêu?
.prompt Tạo một kho 5.000 đề có tỉ lệ đúng ngẫu nhiên từ 0 tới 1. So giá trị trung bình của $\sqrt{p(1-p)}$ khi bốc đều và khi chỉ lấy đề có $p$ từ $0{,}3$ tới $0{,}7$. Đoán trước: gấp mấy lần?
.explain Bốc đều được $0{,}392$, chỉ lấy đề vừa sức được $0{,}486$, tức gấp $1{,}24$ lần với cùng số rollout. Lợi thế có thật nhưng khiêm tốn, vì kho này rải đều mọi mức độ khó, không dồn nhiều đề ở hai đầu. Và $\sqrt{p(1-p)}$ mới là một dấu hiệu gián tiếp. Mô hình có giỏi lên nhanh hơn chừng ấy hay không thì phải so bằng một thí nghiệm công bằng, chủ đề của nửa sau bài này.
[[/]]

:::key Muốn so hai bộ chọn đề, phải khóa những gì?
Khóa tổng số rollout, số bước của optimizer, điểm khởi đầu của mô hình, kho đề và ngân sách đánh giá. Chỉ cần hở một thứ, "cải thiện" có thể đơn giản là bên kia được dùng nhiều compute hơn.
:::

:::warn Bộ chọn khôn quá cũng có hại
Bỏ hẳn đề dễ thì mô hình có thể quên kỹ năng cơ bản. Dồn vào một góc của kho đề thì phân phối huấn luyện lệch khỏi thứ bạn thật sự cần. Có lúc bốc đều lại là đối thủ rất khó thắng, nên hãy luôn báo cáo kết quả của nó.
:::

## A2.1 | Mỗi bộ chọn đang tin vào điều gì?

Danh sách trên kể bộ chọn làm gì. Nhưng muốn đoán nó hỏng khi nào thì phải nhìn vào niềm tin về việc học nằm đằng sau.

- Bốc đều tin rằng ta không biết gì hơn. Đây là baseline bắt buộc phải có.
- Dễ trước, khó dần theo lịch cố định tin rằng độ khó đo một lần là dùng mãi được. Trong khi đó policy thay đổi từng ngày.
- Khó trước, ưu tiên câu làm sai, tin rằng cái gì chưa làm được thì luyện sẽ được. Điều này sai với những đề ngoài tầm với.
- Ưu tiên vùng học được, chọn đề theo trọng số $p(1-p)$, tức phương sai phần thưởng ở A1, tin rằng chỗ nào phần thưởng dao động nhiều thì chỗ đó học nhanh. Thường đúng, nhưng vẫn phải kiểm tra bằng tiến bộ thật.
- Lọc dọc đường tin vào những gì vừa thấy: sinh nhóm xong thì bỏ nhóm có phương sai bằng 0 (dynamic sampling của DAPO), hoặc bỏ dần đề đã thành thạo (ScaleRL).

Niềm tin thứ ba nghe hợp lý nhất với người chăm học, nên ta đem nó ra thử trước.

[[9 anim]]
% scene=curriculum id=anim-g6-sampler-1
.lens Khi kỹ năng tăng, cả năm đề cùng trôi sang phải. Một lịch cố định đặt ra từ đầu sẽ bắt đầu chọn nhầm từ bước nào?
[[/]]

[[10 conceptlab]]
% model=bestofn id=g6-sampler-lab-1
.lens Đặt phần đề giải được $c$ xuống thấp rồi tăng số lần thử. Đây là cảnh bộ chọn "khó trước" gặp phải: thử mãi trên những đề không bao giờ ra.
[[/]]

## A2.2 | Mô phỏng: chăm chỉ mà dậm chân tại chỗ

Ta cho ba bộ chọn thi với nhau trên cùng một kho 200 đề, trong đó 50 đề nằm ngoài tầm với. Mỗi bước chọn một đề và sinh 8 câu. Luật chơi đơn giản: chỉ khi nhóm có cả đúng lẫn sai thì tỉ lệ đúng của đề đó mới nhích lên.

[[12 code]]
.title Ba bộ chọn, 4.000 bước
.prompt Viết ba bộ chọn: bốc đều, luôn lấy đề có tỉ lệ đúng thấp nhất, và lấy theo trọng số $p(1-p)$. Sau 4.000 bước, so tỉ lệ đúng trung bình trên 150 đề giải được, và phần trăm số nhóm sinh ra bị phí. Trước khi chạy, hãy đoán bộ chọn nào phí ít nhất, và phí khoảng bao nhiêu.
.explain "Khó trước" kẹt hoàn toàn. Nó luôn chọn những đề có tỉ lệ đúng bằng 0, nhóm nào cũng toàn sai, 100% công sinh bị phí, và tỉ lệ đúng đứng nguyên ở mức ban đầu $0{,}528$. Ưu tiên vùng học được đạt cao nhất, $0{,}954$, so với $0{,}917$ của bốc đều, và cũng phí ít hơn.

Con số đáng ngạc nhiên là ngay cả bộ chọn tốt nhất vẫn phí khoảng 70%. Lý do là đề nào học xong thì nhóm của nó thành toàn đúng, và cả kho cạn dần đề vừa sức. Vì vậy phải liên tục thay đề mới. Còn những đề ngoài tầm với thì cần teacher dẫn đường, RL một mình không mở được.
[[/]]

:::slow Vì sao "khó trước" không thoát ra được?
Thu kho lại còn ba đề với $p$ bằng $0$; $0{,}5$ và $0{,}99$. "Khó trước" lấy đề đầu, sinh tám câu, cả tám cùng sai, nên $p$ vẫn là $0$. Bước sau đề khó nhất vẫn là đề ấy, và chuyện lặp lại mãi.

Trọng số $p(1-p)$ cho ba đề là $0$; $0{,}25$ và $0{,}0099$, nên khoảng 96% số lần nó chọn đề giữa. Đề ấy gần như lần nào cũng có tín hiệu, $p$ nhích lên, trọng số giảm, và lượt chọn tự chuyển dần sang đề khác.
:::

## A2.3 | So sánh có kiểm soát

Mô phỏng vừa rồi có một điều xa xỉ mà thí nghiệm thật hiếm khi có: ba bộ chọn được đúng 4.000 lượt như nhau. Với mô hình thật, giữ được sự công bằng ấy khó hơn nhiều. Đây là năm thói quen nên tập:

1. Khóa compute, đừng chỉ khóa số bước. Dynamic sampling sinh thêm nhóm để bù những nhóm bị loại, nên một "bước" của nó đắt hơn, và so theo số bước là thiên vị nó. Hãy đếm tổng số câu đã sinh hoặc số giờ GPU.
2. Mỗi lần chỉ đổi một thứ. Cùng mô hình, dữ liệu, siêu tham số, bộ đánh giá, như cách Yue và cộng sự so sáu thuật toán RL (bài C1.6).
3. Chạy nhiều seed. RL rất nhiễu, nên hãy báo cáo trung bình và độ dao động của ít nhất 3 lần chạy.
4. Tách "nhanh hơn" khỏi "cao hơn". Theo ScaleRL (bài U6), nhiều thay đổi chỉ giúp chạm trần sớm hơn chứ không nâng trần. Hãy nhìn cả đường cong, đừng nhìn một điểm.
5. Đánh giá trên một tập riêng, khác với tập dùng để ước lượng độ khó. Nếu không, bộ chọn đang tự chấm bài mình.

[[15 anim]]
% scene=mixture id=anim-g6-sampler-2
.lens Trộn 50/50 theo số câu mà token lại lệch hẳn về một phía. Khi hai bộ chọn thích những đề dài ngắn khác nhau, "cùng số câu" có còn là cùng compute không?
[[/]]

## A2.4 | Khi nào không cần curriculum?

Một phép so công bằng như vậy tốn kém, nên cũng cần biết khi nào khỏi phải làm. Nếu kho đề đã được lọc sẵn quanh mức vừa sức, hoặc mô hình tiến bộ chậm so với số epoch nên độ khó ít thay đổi, lợi ích của một bộ chọn tinh vi có thể rất nhỏ, không bõ công ước lượng tỉ lệ đúng. Một baseline mạnh thường chỉ gồm ba việc: **bốc đều, lọc nhóm có phương sai bằng 0, và bỏ dần đề đã thành thạo**. Hãy bắt đầu từ đó. Chỉ thêm độ phức tạp khi một phép so sánh công bằng cho thấy nó đáng.

[[18 summary]]
.items
- Bộ chọn đề quyết định compute chảy vào đâu, và mỗi họ bộ chọn mang theo một giả định ngầm về độ khó.
- "Khó trước" có thể phí toàn bộ compute khi trong kho có đề ngoài tầm với.
- Ưu tiên theo $p(1-p)$ thường tốt hơn bốc đều, nhưng kho đề vẫn cạn dần khi mô hình học xong, nên phải thay đề mới.
- So sánh công bằng: cùng compute, mỗi lần đổi một thứ, nhiều seed, nhìn cả đường cong.
- Baseline mạnh: bốc đều, lọc nhóm có phương sai bằng 0, bỏ đề đã thành thạo.
[[/]]

[[19 reflist]]
[[/]]

## A2.5 | Tính hóa đơn của hai bộ chọn

Mô phỏng ở A2.2 cho biết ai thắng. Còn thắng được bao nhiêu tiền thì ta tính tay được, bằng công thức của A1. Giả sử kho có hai loại đề: 80% dễ với $p=0{,}99$, 20% vừa với $p=0{,}5$. Với $G=8$, xác suất một nhóm có tín hiệu $1-p^8-(1-p)^8$ là khoảng $0{,}0773$ ở đề dễ và $0{,}9922$ ở đề vừa. Bốc đều thì trung bình mỗi nhóm sinh ra có $0{,}8\times0{,}0773+0{,}2\times0{,}9922\approx0{,}2602$ cơ hội có tín hiệu. Muốn gom đủ 100 nhóm như vậy, bốc đều phải sinh khoảng $100/0{,}2602\approx384{,}3$ nhóm. Một bộ chọn biết chính xác độ khó chỉ cần $100/0{,}9922\approx100{,}8$.

Rẻ gần bốn lần, nhưng hãy đọc phần chữ nhỏ trên hóa đơn. Bộ chọn thứ hai đã đổi phân phối huấn luyện: 80% kho đề không còn được đụng tới, kỹ năng dễ có thể bị quên, một chủ đề hiếm có thể biến mất. Phép tính cũng coi $p$ là cố định, các câu độc lập, và chưa tính công đo $p$ lẫn độ dài lời giải. Nếu một nhóm dài gấp năm lần nhóm khác thì chúng không cùng giá. Vì vậy trước khi so thời gian chạy, hãy ghi đủ: số nhóm bị loại, số token sinh ra, chi phí đọc prompt và chi phí cập nhật.

Còn một vòng lặp âm thầm nữa. Đề nào hay được chọn thì có ước lượng $\hat p$ mới, đề nào bị bỏ thì giữ mãi ước lượng cũ, có khi oan. Hãy dành một tỉ lệ nhỏ để bốc đều, cho các đề bị quên có cơ hội được đo lại.

:::far Bộ chọn đề là một người chơi bandit
Coi mỗi đề là một máy đánh bạc như ở R5, "tiền thưởng" là tín hiệu học thu được khi kéo máy ấy. Khi đó phần bốc đều nhỏ kia chính là $\varepsilon$ trong $\varepsilon$-greedy: trả vài lượt để biết mình có đang đánh giá oan ai không. Khác với máy đánh bạc thường, máy nào kéo nhiều thì cạn dần vì mô hình đã giỏi. Bạn sẽ sửa UCB hay Thompson thế nào để nó biết quên những con số cũ? R5.7 gợi ý một cách.
:::

Nếu bạn không thể khóa cùng lúc cả số rollout lẫn số bước optimizer, chuyện này hay gặp, hãy công bố cả hai trục và vẽ thêm đường cong theo tổng compute.

Cuối cùng, nhớ rằng luật tiến bộ trong mô phỏng, $p\leftarrow p+0{,}5\,p(1-p)$ mỗi khi nhóm có tín hiệu, là do ta đặt ra. Bộ chọn thắng ở đó mới chỉ được quyền vào vòng thử trên mô hình thật.

## A2.6 | Ghi lại cả những gì đã bỏ đi

Cùng là 100 nhóm được giữ, nhưng 100 nhóm từ đề dễ và 100 nhóm từ đề khó có thể tốn số lần thử rất khác nhau. Vậy nên hãy báo cáo cả bốn con số: số lần thử, số token sinh ra, số lần gọi bộ chấm, số đề được nhận. Với bộ chọn thay đổi theo thời gian, lưu thêm trọng số lấy mẫu tại mỗi checkpoint, số đề trong từng mức độ khó, và quy tắc cập nhật. Nếu log chỉ có những đề được giữ, sau này không ai dựng lại được cơ chế nhận đề từ đó.

Một thí nghiệm gọn gàng để kiểm tra curriculum gồm hai nhánh, chung điểm khởi đầu, chung kho đề, chung ngân sách: một nhánh bốc đều, một nhánh điều chỉnh tỉ lệ. Báo điểm riêng theo từng mức độ khó, bằng một giao thức đánh giá đã khóa từ trước. [GR1](lesson:gr-group-design) tách rõ hai cơ chế hay bị gọi chung một tên: rút đề mới, và thử lại đề cũ.

## A2.7 | Khi bộ chọn chia phần cho nhiều lĩnh vực

Ý tưởng này mở rộng được từ từng đề ra từng lĩnh vực: toán, mã, khoa học. Phần dành cho mỗi lĩnh vực được chia lại dựa trên tiến bộ đo được. Lúc này bộ chọn là một bộ điều khiển, còn chỉ số tiến bộ là cái nhiệt kế của nó. Hãy ghi rõ cả hai: chỉ số được làm mượt ra sao, bao lâu đo lại một lần, trễ bao nhiêu, và mỗi lĩnh vực được bảo đảm tối thiểu bao nhiêu phần.

Nhiệt kế sai thì điều khiển sai. Trong distillation nhiều teacher, KL, tức khoảng lệch giữa student và teacher, của một lĩnh vực có thể dừng ở một mức dương chỉ vì các teacher bất đồng với nhau. Bộ điều khiển thấy "chưa về 0" nên cứ rót thêm ngân sách mãi vào một nơi không thể tốt hơn. [MI1](lesson:mi-objectives) định nghĩa mục tiêu cho từng lĩnh vực, [MI2](lesson:mi-teacher-complementarity) giúp phân biệt mức sàn do bất đồng với phần còn học được. Hãy giữ một tập kiểm tra không dùng để điều khiển, và tính cả những câu bị loại trước khi nói bộ chọn tiết kiệm compute.

## A2.8 | Đổi tỉ lệ trộn cũng là đổi một thứ

Thói quen "mỗi lần chỉ đổi một thứ" ở A2.3 dễ vỡ nhất ở chỗ này. Giả sử bạn so nhánh chỉ dùng OPD (student học theo teacher ở từng token) với nhánh kết hợp thêm phần thưởng, và hai nhánh có tỉ lệ các lĩnh vực khác nhau. Khi nhánh kết hợp thắng, công đó thuộc về phần thưởng hay về tỉ lệ trộn? Từ thí nghiệm này không trả lời được. Có khi bạn cố ý so hai công thức huấn luyện trọn gói, điều đó ổn, miễn là nói rõ. Cũng nhớ rằng cùng số bước optimizer chưa có nghĩa là cùng chi phí teacher, cùng chi phí chấm hay cùng số đề đã ghé qua.

[CS1](lesson:cs-ablation-design) chỉ cách tách tác động của một thành phần khỏi tác động của cả công thức trong một mức chi phí. Về phía dữ liệu, hãy lưu số lần chọn, số lần thử lại và tín hiệu điều khiển. Nhờ vậy bạn sẽ không gán nhầm một lợi thế do được xem nhiều dữ liệu hơn cho riêng hệ số $\alpha$ hay phần loss từ ORM (mô hình chấm kết quả).

[[33 quiz]]
.qs
Q: Trong mô phỏng, vì sao bộ chọn "khó trước" không tiến bộ chút nào?
A) Vì learning rate quá nhỏ
*B) Vì nó luôn chọn đề có tỉ lệ đúng bằng 0, nhóm nào cũng toàn sai nên không có gradient
C) Vì nó chọn phải toàn đề quá dễ
D) Vì cỡ nhóm $G$ quá lớn
E: Đề khó nhất trong kho chính là đề ngoài tầm với. Làm sai mãi mà không có câu đúng nào để học theo thì RL thuần không nhích được.

Q: Bạn so một phương pháp dùng dynamic sampling với baseline. Nên khóa đại lượng nào?
A) Số bước huấn luyện
*B) Tổng compute, tức số câu đã sinh hoặc số giờ GPU
C) Số epoch
D) Kích thước mô hình, còn lại để tự do
E: Dynamic sampling sinh thêm nhóm ở mỗi bước để bù nhóm bị loại. So theo số bước nghĩa là lặng lẽ cho nó nhiều rollout hơn.

Q: Lịch "dễ trước, khó sau" cố định có nhược điểm gì?
A) Tốn quá nhiều RAM
*B) Độ khó là so với mô hình hiện tại, nên lịch nhanh lỗi thời khi mô hình mạnh lên
C) Không chạy được trên GPU
D) Không dùng được với phần thưởng đúng/sai
E: Đề hôm nay là khó, tuần sau có thể đã quá dễ. Bộ chọn đo tỉ lệ đúng dọc đường thì theo kịp thay đổi ấy.

Q: Điều gì bắt buộc khi so hai bộ chọn đề?
A) Dùng hai mô hình khác nhau cho khách quan
*B) Giữ cố định tổng rollout, số bước optimizer, điểm khởi đầu, kho đề và ngân sách đánh giá
C) Chỉ đo độ chính xác ở bước cuối
D) Đổi seed của một bên cho đa dạng
E: Hở một điều kiện là có thêm một cách giải thích khác cho kết quả. Khi không khóa được hết, hãy công bố đủ các trục để người đọc tự so.

Q: Vì sao bốc đều vẫn là baseline quan trọng?
A) Vì nó luôn tệ nên dễ thắng
*B) Vì bộ chọn khôn có thể gây quên hoặc lệch phân phối, và bốc đều có khi rất khó thắng
C) Vì nó chạy nhanh nhất
D) Vì nó không cần phần thưởng
E: Không có con số của bốc đều, người đọc không biết phần phức tạp bạn thêm vào có đáng hay không.
[[/]]
