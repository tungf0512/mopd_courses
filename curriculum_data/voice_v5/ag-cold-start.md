@lesson ag-cold-start | AG4 | Khi Model Giải Được 0 Trên 100: SFT, Độ Dài Tăng Dần & Tiền Tố
@sig meaning.h3.p.p.formula.p.anim.h3.p.p.p.h3.p.p.h3.p.p.p.anim.h3.p.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Khi mô hình giải được 0 trên 100: làm sao để RL bắt đầu học?
@short
Khởi động nguội
@lede
Cả tám lần thử đều trượt thì GRPO không có gì để học, dù máy vẫn chạy hết công suất. Ta sẽ tính xem khi nào chuyện này xảy ra, rồi thử ba cách thoát ra.
@studio
- Một lớp có tám bài kiểm tra, tất cả đều 0 điểm. Dùng hình ảnh này giải thích vì sao GRPO không học được gì từ một nhóm như vậy.
- Với $p=5\%$, tính tỉ lệ nhóm có tín hiệu khi $G=4$, 8 và 16. Sau đó so chi phí bỏ ra cho mỗi nhóm có ích.
- Lập kế hoạch đưa một mô hình từ 0/100 lên 20% trong việc sửa câu SQL. Ở mỗi giai đoạn, dấu hiệu nào cho bạn biết là nên dừng để sang bước kế?
@body

[[0 meaning]]
.why Bạn có thể làm đúng mọi thứ mà đồ thị vẫn nằm ngang, chỉ vì mô hình chưa từng thành công lần nào để học theo. Bài này giúp bạn nhận ra tình huống ấy bằng một phép tính ngắn, rồi chọn đúng cách khởi động.
.learn
- Tính tỉ lệ nhóm có tín hiệu theo $p$, $G$ và số lượt.
- Chọn giữa ba cách: SFT, độ dài tăng dần, và tiền tố lời giải.
- Báo cáo tỉ lệ thành công khi không có gợi ý.
.pre 2 về cách GRPO so với trung bình nhóm, C2 về lý do RL gần như đứng yên khi $p$ gần 0.
.next AG5 về việc khen chê từng lượt khi nhóm đã có cái đạt, cái trượt; R28 về MaxRL, cách tăng sức nặng cho đề khó nhưng vẫn cần ít nhất một câu đúng.
[[/]]

## AG4.1 | 0 trên 100 thì RL học từ đâu?

Bạn có môi trường tốt, bộ chấm chắc chắn, và một mô hình 3 tỉ tham số. Trước khi huấn luyện, bạn cho nó làm thử 100 đề. Nó giải được 0. Bạn vẫn bấm chạy, vì nghĩ rằng RL sẽ tự khám phá. Sáng hôm sau mở ra xem, mọi đường đồ thị nằm ngang.

Chẳng có gì hỏng cả. GRPO học từ **sự khác nhau** giữa các câu trả lời trong một nhóm: advantage của một câu là điểm của nó trừ đi trung bình nhóm. Nếu cả tám câu đều 0 điểm, trung bình bằng 0 và mọi advantage cũng bằng 0. Cả tám câu đều được 1 điểm thì cũng vậy.

Vậy một nhóm chỉ dạy được điều gì đó khi nó có cả câu đúng lẫn câu sai. Chuyện này xảy ra thường xuyên cỡ nào? Gọi $p$ là xác suất mỗi câu đúng và $G$ là số câu trong nhóm. Ta lấy 1 trừ đi hai trường hợp vô ích, toàn đúng và toàn sai:

[[4 formula]]
% công thức (giữ nguyên): P(\text{có tín hiệu})=1-p^{G}-(1-p)^{G}
.cap $p^G$ là xác suất cả nhóm đều đúng, $(1-p)^G$ là xác suất cả nhóm đều sai. Phần còn lại là các nhóm có ích.
[[/]]

Giải được 0 trên 100 cũng chưa có nghĩa là $p=0$. Ngay cả khi $p=3\%$, khả năng trượt sạch 100 lần vẫn còn $0{,}97^{100}\approx5\%$, nên cận trên 95% của $p$ là khoảng 3%. Nghe thì còn hy vọng, nhưng thử thay $p=2\%$ và $G=8$ vào công thức: chỉ khoảng 15% số nhóm có ích, 85% công sức sinh ra bị bỏ đi.

[[6 anim]]
% scene=horizon id=anim-ag-cold-start-1
.lens Khả năng xong cả việc tụt trước, khả năng nhóm có tín hiệu tụt sau. Kéo kỹ năng mỗi lượt lên và xem chúng trụ được tới việc dài bao nhiêu lượt.
[[/]]

## AG4.2 | Chuỗi càng dài, xác suất sụp càng nhanh

Mô hình ấy có thể vẫn ổn ở những việc một lượt. Nó về 0 khi làm agent vì các lượt nhân dồn vào nhau. Giả sử lượt nào cũng phải đúng, và mỗi lượt đúng với xác suất $q$, độc lập với các lượt khác. Khi đó episode dài $T$ lượt thành công với xác suất $q^T$.

Lấy $q=0{,}8$, một mức không tệ, và hình dung 100 lần chạy: sau lượt đầu còn 80 lần chưa hỏng, sau lượt hai còn 64, sau lượt ba còn khoảng 51. Năm lượt cho $0{,}328$, gần như nhóm nào cũng có tín hiệu. Mười lượt cho $0{,}107$, còn khoảng 60% số nhóm. Hai mươi lượt chỉ còn $0{,}012$, và 91% số nhóm không dạy được gì. Ở từng lượt, mô hình không kém đi chút nào, chỉ có độ dài thay đổi. [C2](lesson:rlvr-escape-dynamics) đã tính bản hai bước của chuyện này.

Phép lũy thừa ấy cũng có mặt tốt. Nâng $q$ từ $0{,}8$ lên $0{,}95$ sẽ đưa thành công ở 20 lượt từ $0{,}012$ lên $0{,}358$, tức gấp 31 lần. Trong $q^T$ chỉ có hai thứ để vặn: tăng $q$ hoặc giảm $T$. Cách thứ nhất dưới đây nâng $q$, hai cách sau giảm $T$, mỗi cách một kiểu.

## AG4.3 | Cách một: SFT để dạy "ngữ pháp" của hành động

Lượt đầu tiên thường hỏng vì một lý do rất tầm thường: mô hình viết sai định dạng gọi công cụ, nên chưa có lệnh nào được chạy cả. Vài trăm ví dụ mẫu là sửa được. SFT ở đây chính là behaviour cloning, bắt chước theo mẫu. Nó dạy mô hình dùng bàn phím, chứ chưa dạy nó giải bài.

Đừng để SFT chạy quá lâu trên các quỹ đạo hoàn hảo. Trong mẫu hoàn hảo không ai gõ nhầm, nên mô hình không biết phải làm gì khi chính nó vừa gõ nhầm. Đây là chuyện người học lái ở [O2](lesson:orl-bc): băng hình chỉ có cảnh xe đi giữa làn, nên khi lỡ lệch ra mép, bạn không biết đánh lái ra sao và càng lệch thêm. Bạn nên giữ lại vài quỹ đạo có lỗi rồi sửa được. Và khi tỉ lệ thành công đã đủ khác 0 thì dừng SFT, phần còn lại để RL lo.

## AG4.4 | Cách hai: bắt đầu ngắn rồi kéo dài

Nếu độ dài là thủ phạm, hãy đổi độ dài. [AgentGym-RL](https://arxiv.org/abs/2509.08755) đề xuất tăng dần số lượt tối đa theo từng giai đoạn. Lúc đầu mô hình được ít lượt, nên nó tập làm chắc các bước cơ bản. Sau đó ngân sách tăng lên để nó học lập kế hoạch và quay lui khi đi nhầm.

Phần mã ở cuối bài có một mô hình đồ chơi cho thấy cơ chế này. Kỹ năng mỗi lượt bắt đầu ở $0{,}7$ và chỉ tăng khi nhóm có tín hiệu. Nếu lúc nào cũng dùng 20 lượt, sau 300 bước kỹ năng mới nhích tới $0{,}72$, và tỉ lệ thành công vẫn quanh $0{,}001$. Với lịch $5\to10\to20$ lượt, kỹ năng lên tới $0{,}999$. Đừng mang hai con số này sang mô hình thật, vì ở đây ta giả định kỹ năng học được từ việc ngắn dùng lại nguyên vẹn cho việc dài. Thứ đáng nhớ là hình dạng của chúng: hoặc đứng im, hoặc bứt lên rất nhanh, vì kỹ năng tăng thì nhiều nhóm có tín hiệu hơn, và nhờ tín hiệu ấy kỹ năng lại tăng tiếp.

Cách này có một điều kiện: phải có những nhiệm vụ thật sự giải được trong ít lượt. Nếu mọi đề đều cần 15 lượt thì giới hạn năm lượt chỉ bảo đảm thất bại. Khi đó phải chọn đề ngắn hơn, chứ đừng cắt ngắn episode của đề dài.

[[18 anim]]
% scene=propose id=anim-ag-cold-start-2
[[/]]

## AG4.5 | Cách ba: đặt mô hình vào giữa đường

Còn khi không có đề ngắn nào để chọn thì sao? Ta có thể cho mô hình một đoạn đầu của lời giải đúng, rồi để nó tự làm nốt. Với đề cần 20 bước, nếu 15 bước đã có sẵn thì chỉ còn năm bước phải tự làm, và xác suất thành công trở lại mức $0{,}8^5\approx0{,}328$. Sau đó ta rút dần phần cho sẵn.

[POPE](https://arxiv.org/abs/2601.18779) dùng ý này cho các bài toán khó: thêm tiền tố của lời giải mẫu vào đề để mô hình có phần thưởng khác 0. Cái hay nằm ở chỗ dữ liệu học vẫn là on-policy, tức do chính mô hình đang học viết ra. Đoạn cho sẵn được coi như một phần đề bài, chỉ để đọc, giống token công cụ ở [AG3](lesson:ag-loss-mask); mô hình không phải chép lại lời giải. Nhóm tác giả cũng báo cáo rằng tăng entropy, nới clip hay tối ưu pass@k không giải quyết được chuyện này, còn trộn đề dễ với đề khó thì làm đề khó tiến bộ chậm hơn.

Với agent, "cho sẵn đoạn đầu" phức tạp hơn việc dán thêm vài dòng chữ. Muốn bắt đầu từ bước 15, môi trường phải ở đúng trạng thái sau 14 bước. Bạn phải chạy lại 14 lệnh đó, hoặc nạp một bản chụp trạng thái.

:::far Khi mọi lần thử đều 0 điểm, sửa được những chỗ nào?
Ba cách trong bài sửa ba chỗ khác nhau: SFT đổi policy, lịch tăng dần đổi độ dài, tiền tố đổi điểm xuất phát. Còn chỗ thứ tư là đổi mục tiêu. HER ở [R19](lesson:rl-goals-hindsight) ghi lại một ván trượt như thể nơi agent vừa tới chính là đích, nên ván trượt cũng dạy được. Điều kiện là đích phải phát biểu lại được: "đi tới một ô khác" thì dễ, còn "sửa lỗi để test qua" thì đổi thành đích gì?
:::

## AG4.6 | Vậy nên chọn cách nào?

Đo tỉ lệ thành công trước, rồi hỏi vì sao nó thấp:

- Dưới 1% vì sai định dạng: sửa prompt và SFT ngắn.
- Dưới 1% dù định dạng đúng: chọn đề dễ hơn, hoặc cho sẵn tiền tố nếu có lời giải mẫu.
- Từ 5% tới 80%: RL đã có tín hiệu, cứ chạy.
- Trên 95%: đề này hết việc rồi, bỏ bớt để dành compute.

Sau mỗi giai đoạn, hãy đo ba con số: tỉ lệ nhóm có tín hiệu, tỉ lệ thành công chia theo số lượt cần thiết, và tỉ lệ thành công khi **không** có gợi ý. Con số cuối mới cho biết mô hình làm được gì. Nếu chỉ báo điểm khi có gợi ý, ta đang chấm luôn cả người viết gợi ý.

[[26 code]]
.title Ba lịch huấn luyện, ba số phận
.prompt Với $q=0{,}8$ và $q=0{,}95$, tính tay tỉ lệ thành công ở 5, 10, 20 lượt cùng tỉ lệ nhóm có tín hiệu. Chú ý $q=0{,}95$ với 5 lượt: vì sao nó ít tín hiệu hơn 10 lượt? Sau đó đoán xem lịch nào trong ba lịch sẽ đứng im.
.explain Lịch luôn 20 lượt dừng ở kỹ năng $0{,}722$. Hai lịch còn lại, tăng dần độ dài và cho sẵn 15 bước rồi rút dần, đều lên khoảng $0{,}999$. Kỹ năng trong mã tăng theo một quy tắc ta tự đặt, nên hãy đọc nó như một hình minh họa, đừng xem là dự báo cho mô hình thật.
[[/]]

[[27 conceptlab]]
% model=group id=clab-ag-cold-start
.lens Cho cả nhóm cùng một điểm rồi nhìn mọi advantage về 0. Khởi động nguội là như thế.
[[/]]

[[28 summary]]
.items
- Nhóm toàn sai hoặc toàn đúng cho advantage bằng 0. Tỉ lệ nhóm có tín hiệu là $1-p^G-(1-p)^G$.
- Xác suất thành công qua $T$ lượt giảm như $q^T$, nên một chút kỹ năng ở mỗi lượt đáng giá rất nhiều.
- SFT ngắn, độ dài tăng dần và tiền tố lời giải chữa ba nguyên nhân khác nhau.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Mô hình trượt cả 100 đề, nên bạn lấy $p=3\%$, cận trên 95%, cho trường hợp lạc quan. Với $G=8$, khoảng bao nhiêu phần số nhóm có tín hiệu?
A) Khoảng 24%
B) Khoảng 78%
C) Khoảng 3%
*D) Khoảng 22%
>A) Bạn đã nhân $8\times3\%$. Cộng thẳng xác suất như vậy đếm trùng những nhóm có nhiều câu đúng; phải đi qua phần bù $0{,}97^8$.
>B) $78\%$ là xác suất cả nhóm đều trượt, $0{,}97^8$. Đề hỏi phần còn lại, những nhóm có cả câu đúng lẫn câu sai.
>C) $3\%$ là xác suất một câu đúng. Một nhóm tám câu có nhiều cơ hội hơn thế để chứa ít nhất một câu đúng.
E: $1-0{,}97^8-0{,}03^8\approx1-0{,}784\approx0{,}216$. Gần 80% số nhóm toàn trượt và không dạy được gì, ngay cả với con số lạc quan. Với $p=2\%$ như ví dụ trong bài, con số này chỉ còn khoảng $0{,}149$.
S: AG4.1

Q: Mỗi lượt đúng với xác suất $0{,}9$ và các lượt độc lập. Xác suất xong một việc cần 10 lượt đều đúng là bao nhiêu?
*A) Khoảng 35%
B) Khoảng 90%
C) Gần 0%
D) Khoảng 65%
>B) $90\%$ là xác suất đúng của một lượt. Việc cần cả 10 lượt đều đúng, nên phải nhân mười lần: $0{,}9^{10}$.
>C) Bạn đã trừ thẳng $10\times10\%$. Mỗi lượt chỉ làm mất $10\%$ của phần còn lại, nên xác suất giảm theo lũy thừa chứ không về 0.
>D) $65\%$ là xác suất có ít nhất một lượt sai, tức là thất bại. Đề hỏi xác suất xong việc.
E: $0{,}9^{10}\approx0{,}349$. Mỗi lượt giữ lại $90\%$ phần thành công còn lại, nên sau 10 lượt còn khoảng $35\%$. Cũng mô hình ấy mà cần 20 lượt thì chỉ còn khoảng $12\%$.
S: AG4.2

Q: Cả tám câu trong một nhóm đều đúng. Phần thưởng của nhóm này dạy GRPO điều gì?
A) Giảm nhẹ xác suất cả tám câu để tránh quá tự tin
B) Tăng đều xác suất cả tám câu, vì câu nào cũng đúng
C) Tăng câu ngắn nhất, vì nó đúng với ít token nhất
*D) Không dạy được gì, vì mọi advantage đều bằng 0
>A) Không có gì kéo xuống cả. Điểm câu nào cũng bằng trung bình nhóm, nên advantage bằng 0 chứ không âm.
>B) Muốn tăng thì advantage phải dương. Ở đây mỗi câu bằng đúng trung bình nhóm, nên advantage của cả tám câu đều bằng 0.
>C) Phần thưởng ở đây không nhìn độ dài. Tám câu cùng điểm thì cùng có advantage bằng 0, dài hay ngắn cũng vậy.
E: Điểm nào cũng bằng trung bình nhóm nên mọi advantage bằng 0. Nhóm toàn đúng cũng im lặng như nhóm toàn sai; KL hay entropy, nếu có, vẫn có thể tạo gradient riêng.
S: AG4.1

Q: Mô hình trượt chủ yếu vì viết sai định dạng gọi công cụ, nên chưa lệnh nào được chạy. Bạn bắt đầu từ đâu?
A) Chạy RL lâu hơn để mô hình tự mò ra định dạng đúng
B) Tăng entropy để mô hình thử nhiều cách viết lệnh hơn
*C) Sửa prompt và SFT ngắn trên vài trăm ví dụ mẫu
D) Tăng số lượt tối đa để mô hình có thêm cơ hội sửa
>A) Chưa lệnh nào chạy được thì mọi nhóm đều 0 điểm và advantage bằng 0. Chạy lâu hơn chỉ lặp lại đúng tình trạng ấy.
>B) Thử nhiều cách viết hơn mà xác suất trúng định dạng vẫn gần 0 thì nhóm vẫn toàn trượt, và vẫn không có tín hiệu.
>D) Thêm lượt không giúp khi lượt đầu đã hỏng vì sai định dạng. Lượt nào cũng sẽ hỏng theo cùng một kiểu.
E: Chưa có lệnh nào chạy được thì RL chưa có gì để thưởng. Vài trăm ví dụ mẫu dạy mô hình "ngữ pháp" của hành động. Khi tỉ lệ thành công đã khác 0 thì dừng SFT, phần còn lại để RL lo.
S: AG4.3

Q: Bạn định dùng lịch $5\to10\to20$ lượt cho một bộ đề. Trường hợp nào lịch này không giúp gì?
A) Khi mô hình còn nhỏ, chỉ khoảng 3 tỉ tham số
*B) Khi mọi đề đều cần nhiều hơn 5 lượt mới xong
C) Khi mỗi đề có nhiều cách giải khác nhau
D) Khi mỗi lượt chỉ đúng với xác suất $0{,}7$
>A) Lịch tăng dần không phụ thuộc cỡ mô hình. Nó cần có những đề giải được trong ít lượt để giai đoạn đầu có tín hiệu.
>C) Nhiều cách giải không cản gì, miễn là có cách xong trong 5 lượt. Vấn đề chỉ đến khi không đề nào ngắn được như thế.
>D) Mô hình đồ chơi trong bài bắt đầu đúng ở $0{,}7$ mỗi lượt và vẫn bứt lên nhờ lịch này. Kỹ năng thấp chính là lúc lịch phát huy tác dụng.
E: Giai đoạn 5 lượt chỉ có ích nếu có đề giải được trong 5 lượt. Nếu đề nào cũng cần 15 lượt, giới hạn ấy chỉ bảo đảm mọi lần thử đều trượt. Khi đó phải chọn đề ngắn hơn, chứ đừng cắt episode của đề dài.
S: AG4.4

Q: Bạn huấn luyện có dùng tiền tố lời giải. Con số nào cho biết mô hình thật sự làm được việc?
A) Tỉ lệ thành công khi được cho sẵn 15 trong 20 bước
*B) Tỉ lệ thành công khi không có tiền tố gợi ý nào
C) Tỉ lệ nhóm có tín hiệu trong lần chạy cuối cùng
D) Loss của SFT trên tập quỹ đạo mẫu giữ riêng
>A) Khi được cho sẵn 15 bước, phần lớn công việc đã do lời giải mẫu làm. Con số ấy chấm luôn cả người viết gợi ý.
>C) Tỉ lệ nhóm có tín hiệu cho biết RL còn học được không. Nó cao nhất khi mô hình đúng khoảng một nửa, không phải khi mô hình giỏi.
>D) Loss SFT thấp chỉ nói mô hình bắt chước mẫu tốt. Nó chưa cho biết mô hình tự làm xong việc trong môi trường thật.
E: Khi có gợi ý, một phần công lao thuộc về người viết gợi ý. Lúc dùng thật không ai cho sẵn đoạn đầu, nên chỉ tỉ lệ thành công khi không có gợi ý mới nói mô hình làm được gì.
S: AG4.6
[[/]]
