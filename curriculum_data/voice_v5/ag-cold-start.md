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
.pre 3 về GRPO, C2 về vùng $p$ gần 0.
.next AG5 về chia công theo lượt, R28 về MaxRL.
[[/]]

## AG4.1 | 0 trên 100 thì RL học từ đâu?

Bạn có môi trường tốt, bộ chấm chắc chắn, và một mô hình 3 tỉ tham số. Trước khi huấn luyện, bạn cho nó làm thử 100 đề. Nó giải được 0. Bạn vẫn bấm chạy, vì nghĩ rằng RL sẽ tự khám phá. Sáng hôm sau mở ra xem, mọi đường đồ thị nằm ngang.

Chẳng có gì hỏng cả. GRPO học từ **sự khác nhau** giữa các câu trả lời trong một nhóm. Nếu cả tám câu đều 0 điểm, trung bình nhóm bằng 0 và mọi advantage cũng bằng 0. Cả tám câu đều được 1 điểm thì cũng vậy. Một nhóm chỉ dạy được điều gì đó khi nó có cả câu đúng lẫn câu sai. Gọi $p$ là xác suất mỗi câu đúng và $G$ là số câu trong nhóm. Ta lấy 1 trừ đi hai trường hợp vô ích, toàn đúng và toàn sai:

[[4 formula]]
% công thức (giữ nguyên): P(\text{có tín hiệu})=1-p^{G}-(1-p)^{G}
.cap $p^G$ là xác suất cả nhóm đều đúng, $(1-p)^G$ là xác suất cả nhóm đều sai. Phần còn lại là các nhóm có ích.
[[/]]

Mà giải được 0 trên 100 cũng chưa có nghĩa là $p=0$. Với 100 lần thử toàn trượt, cận trên 95% của $p$ là khoảng 3%. Nghe thì còn hy vọng, nhưng thử thay $p=2\%$ và $G=8$ vào công thức: chỉ khoảng 15% số nhóm có ích. 85% công sức sinh ra bị bỏ đi.

[[6 anim]]
% scene=horizon id=anim-ag-cold-start-1
.lens Hai đường tụt xuống ở hai chỗ khác nhau. Kéo kỹ năng mỗi lượt lên và xem chúng dời sang phải bao xa.
[[/]]

## AG4.2 | Chuỗi càng dài, xác suất sụp càng nhanh

Vì sao mô hình đang ổn ở việc một lượt lại về 0 khi làm agent? Giả sử lượt nào cũng phải đúng, và mỗi lượt đúng với xác suất $q$, độc lập với các lượt khác. Khi đó episode dài $T$ lượt thành công với xác suất $q^T$.

Lấy $q=0{,}8$, một mức không tệ. Năm lượt cho $0{,}328$, gần như nhóm nào cũng có tín hiệu. Mười lượt cho $0{,}107$, còn khoảng 60% số nhóm. Hai mươi lượt chỉ còn $0{,}012$, và 91% số nhóm không dạy được gì. Ở từng lượt, mô hình không kém đi chút nào. Chỉ có độ dài thay đổi.

Phép lũy thừa ấy cũng có mặt tốt. Nâng $q$ từ $0{,}8$ lên $0{,}95$ sẽ đưa thành công ở 20 lượt từ $0{,}012$ lên $0{,}358$, tức gấp 31 lần. Vậy thêm một chút kỹ năng nền ở từng lượt đáng giá hơn nhiều so với cảm giác ban đầu. Ba cách dưới đây đều tận dụng điều này, mỗi cách từ một phía.

## AG4.3 | Cách một: SFT để dạy "ngữ pháp" của hành động

Lượt đầu tiên thường hỏng vì một lý do rất tầm thường: mô hình viết sai định dạng gọi công cụ, nên chưa có lệnh nào được chạy cả. Vài trăm ví dụ mẫu là sửa được. SFT ở đây chính là behaviour cloning, bắt chước theo mẫu. Nó dạy mô hình dùng bàn phím, chứ chưa dạy nó giải bài.

Đừng để SFT chạy quá lâu trên các quỹ đạo hoàn hảo. Trong mẫu hoàn hảo không ai gõ nhầm, nên mô hình không biết phải làm gì khi chính nó vừa gõ nhầm. [O2](lesson:orl-bc) phân tích vì sao lỗi cộng dồn khi mô hình bước ra ngoài những gì mẫu từng cho thấy. Bạn nên giữ lại vài quỹ đạo có lỗi rồi sửa được. Và khi tỉ lệ thành công đã đủ khác 0 thì dừng SFT, phần còn lại để RL lo.

## AG4.4 | Cách hai: bắt đầu ngắn rồi kéo dài

Nếu độ dài là thủ phạm, hãy đổi độ dài. [AgentGym-RL](https://arxiv.org/abs/2509.08755) đề xuất tăng dần số lượt tối đa theo từng giai đoạn. Lúc đầu mô hình được ít lượt, nên nó tập làm chắc các bước cơ bản. Sau đó ngân sách tăng lên để nó học lập kế hoạch và quay lui khi đi nhầm.

Phần mã ở cuối bài có một mô hình đồ chơi cho thấy cơ chế này. Kỹ năng mỗi lượt bắt đầu ở $0{,}7$ và chỉ tăng khi nhóm có tín hiệu. Nếu lúc nào cũng dùng 20 lượt, sau 300 bước kỹ năng mới nhích tới $0{,}72$, và tỉ lệ thành công vẫn quanh $0{,}001$. Với lịch $5\to10\to20$ lượt, kỹ năng lên tới $0{,}999$. Đừng mang hai con số này sang mô hình thật, vì ở đây ta giả định kỹ năng học được từ việc ngắn dùng lại nguyên vẹn cho việc dài. Thứ đáng nhớ là hình dạng của chúng: hoặc đứng im, hoặc bứt lên rất nhanh.

Cách này có một điều kiện: phải có những nhiệm vụ thật sự giải được trong ít lượt. Nếu mọi đề đều cần 15 lượt thì giới hạn năm lượt chỉ bảo đảm thất bại. Khi đó phải chọn đề ngắn hơn, chứ đừng cắt ngắn episode của đề dài.

[[18 anim]]
% scene=propose id=anim-ag-cold-start-2
[[/]]

## AG4.5 | Cách ba: đặt mô hình vào giữa đường

Còn khi không có đề ngắn nào để chọn thì sao? Ta có thể cho mô hình một đoạn đầu của lời giải đúng, rồi để nó tự làm nốt. Với đề cần 20 bước, nếu 15 bước đã có sẵn thì chỉ còn năm bước phải tự làm, và xác suất thành công trở lại mức $0{,}8^5\approx0{,}328$. Sau đó ta rút dần phần cho sẵn.

[POPE](https://arxiv.org/abs/2601.18779) dùng ý này cho các bài toán khó: thêm tiền tố của lời giải mẫu vào đề để mô hình có phần thưởng khác 0. Cái hay nằm ở chỗ dữ liệu học vẫn là on-policy. Ta không bắt mô hình chép lời giải, mọi token được học đều do chính nó sinh ra. Nhóm tác giả cũng báo cáo rằng tăng entropy, nới clip hay tối ưu pass@k không giải quyết được chuyện này, còn trộn đề dễ với đề khó thì làm đề khó tiến bộ chậm hơn.

Với agent, "cho sẵn đoạn đầu" phức tạp hơn việc dán thêm vài dòng chữ. Muốn bắt đầu từ bước 15, môi trường phải ở đúng trạng thái sau 14 bước. Bạn phải chạy lại 14 lệnh đó, hoặc nạp một bản chụp trạng thái.

## AG4.6 | Vậy nên chọn cách nào?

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
Q: Cho $p=2\%$ và $G=8$. Khoảng bao nhiêu phần số nhóm có tín hiệu?
A) Khoảng 50%
B) Khoảng 85%
C) Khoảng 2%
*D) Khoảng 15%
E: $1-0{,}98^8-0{,}02^8\approx0{,}149$. Con số 85% là phần nhóm toàn trượt.

Q: Mỗi lượt đúng 80% và các lượt độc lập. Xác suất xong một việc cần 10 lượt là bao nhiêu?
*A) Khoảng 10,7%
B) Khoảng 80%
C) Khoảng 1,2%
D) Khoảng 32,8%
E: $0{,}8^{10}\approx0{,}107$. Con số 32,8% là của 5 lượt, còn 1,2% là của 20 lượt.

Q: Cả tám câu trong nhóm đều đúng. GRPO học được gì?
A) Giảm xác suất cả tám câu
B) Tăng đều cả tám câu
C) Tăng câu ngắn nhất
*D) Không học được gì
E: Điểm nào cũng bằng trung bình nhóm nên mọi advantage bằng 0. Nhóm toàn đúng cũng im lặng như nhóm toàn sai.

Q: Mô hình trượt chủ yếu vì viết sai định dạng gọi công cụ. Bạn bắt đầu từ đâu?
A) Tăng số bước RL
B) Tăng entropy
*C) Sửa prompt và SFT ngắn
D) Tăng số lượt tối đa
E: Chưa có lệnh nào chạy được thì RL chưa có gì để thưởng. Vài trăm ví dụ mẫu sửa đúng chỗ hỏng này.

Q: Khi nào giảm số lượt tối đa không giúp được gì?
A) Khi mô hình nhỏ
*B) Khi mọi đề đều cần nhiều lượt hơn giới hạn
C) Khi đề có nhiều cách giải
D) Khi có nhiều GPU
E: Lúc đó giới hạn chỉ bảo đảm mọi lần thử đều trượt. Phải chọn đề ngắn hơn thay vì cắt đề dài.

Q: Con số nào cho biết mô hình thật sự làm được việc?
A) Tỉ lệ thành công khi được cho sẵn 15 trong 20 bước
*B) Tỉ lệ thành công khi không có tiền tố gợi ý
C) Số nhóm đã sinh
D) Loss của SFT
E: Khi có gợi ý, một phần công lao thuộc về người viết gợi ý. Lúc dùng thật thì không ai cho sẵn cả.

[[/]]
