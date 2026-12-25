@lesson nemotron | 8 | Nemotron-Cascade 2: Ổn định giữa pipeline
@sig frameworkmap.meaning.p.ul.p.fig.analogy.h3.p.p.ol.anim.conceptlab.h3.p.warn.p.h3.p.ul.h3.ul.p.h3.p.h3.p.key.h3.p.h3.p.formula.formula.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Nemotron-Cascade 2: chưng cất ở giữa đường
@short
Nemotron-Cascade 2
@lede
Dạy một mô hình lần lượt nhiều kỹ năng thì học cái sau dễ mòn cái trước. MiMo và GLM-5 đợi tới cuối mới sửa. Nemotron-Cascade 2 dừng lại ngay giữa đường, gọi các phiên bản cũ của chính mình về dạy lại, rồi mới đi tiếp.
@studio
- Kể cho một bạn mới vào nhóm: Nemotron-Cascade 2 đặt bước chưng cất ở đâu, ai làm teacher, và vì sao đây không phải là chép lại trọng số cũ? Kèm một ví dụ bằng số.
- Từ định nghĩa của chênh lệch với teacher và tỉ số xác suất, tự tính hệ số của một token có tỉ số $2{,}5$. Nó khác gì với cách cắt tỉ số về 2?
- Bạn có một mô hình đã học toán rồi học viết, và điểm toán đang tụt. Hãy thiết kế một bước phục hồi, dự đoán bằng số điểm toán và điểm viết sau đó, và nói kết quả nào sẽ cho thấy bạn đoán sai.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Bài này cho bạn thấy MOPD được dùng như một bước cân bằng ở giữa quá trình huấn luyện, thay vì ở cuối. Báo cáo cũng công bố công thức loss đủ chi tiết để ta tính tay từng token, và một bảng điểm rất đáng để tập đọc cẩn thận.
.learn
- Phân biệt thứ tự các giai đoạn với nguồn gốc của teacher, và phục hồi kỹ năng với việc nạp lại trọng số cũ.
- Đọc được Eq. 2 tới 4: chênh lệch với teacher, hệ số không cho gradient đi qua, và bộ lọc theo tỉ số xác suất.
- So hai cột Hard và Creative riêng biệt, và không lẫn số bước với số token, chi phí hay thời gian.
- Đề xuất một phép đo phục hồi có cùng điểm xuất phát, cùng ngân sách và nhiều kỹ năng.
.pre Chương 3 tới 6 về OPD, hai chiều KL, IcePop và MOPD; TM1 về tỉ số của tiền tố, TM2 về cái giá của việc lọc token; MI1 tới MI3 về gộp năng lực và chọn teacher; CS1 tới CS3 về cách đọc bằng chứng trong báo cáo.
.next NE1 về chi phí thật sau con số bước, NE2 về lịch chạy, NE3 về chọn checkpoint và điểm dừng; MR8 đo sự quên, MR9 bàn về đánh giá, còn chương 9 đi tiếp phía hạ tầng.
[[/]]

Hãy hình dung bạn ôn thi ba môn, mỗi tuần một môn. Tới tuần thứ ba, môn thứ nhất đã rơi rụng khá nhiều. Mô hình ngôn ngữ cũng gặp chuyện tương tự khi được huấn luyện qua nhiều giai đoạn nối nhau. Ở mục §4.4, nhóm Nemotron ghi lại hai kiểu trôi như thế trong các thiết lập của họ:

- Một số lần chạy RLVR, tức RL với phần thưởng kiểm chứng được, đi kèm với entropy thấp hơn, chuỗi suy luận ngắn hơn và điểm toán tụt. Ba điều này xuất hiện cùng nhau, còn cái nào gây ra cái nào thì chưa tách được.
- Tối ưu theo hướng RLHF, tức theo sở thích của người dùng, có lúc làm giảm khả năng làm đúng chỉ dẫn. Mức giảm tùy vào chỉ số, chế độ suy luận và giai đoạn đang xét.

MiMo và GLM-5 ở [chương 7](lesson:mimo) đặt bước chưng cất ở cuối. Nemotron cũng dùng MOPD, tức student tự viết còn mỗi teacher chấm từng token trong miền của mình, nhưng đặt nó ở giữa: sau RL về làm theo chỉ dẫn và RL đa miền, trước các giai đoạn chuyên sâu tiếp theo. Báo cáo mô tả một lần dừng lại như vậy. Nó chưa cho biết dừng ở đây có phải là chỗ tốt nhất, hay có nên dừng định kỳ hay không.

[[5 fig]]
[[/]]

:::analogy Mời lại thầy cũ
Bạn không thể quay về làm con người của năm ngoái, nhưng bạn có thể mời lại thầy dạy toán cũ. Bạn làm bài theo cách của mình hôm nay, thầy ngồi cạnh nhận xét từng dòng. Bước MOPD giữa đường hoạt động như vậy: student tự viết, checkpoint cũ chấm, trọng số đi tiếp từ chỗ hiện tại. Không ai chép trọng số cũ đè lên. Vì thế kỹ năng có quay lại đủ không, và có giữ được qua giai đoạn sau không, thì vẫn phải đo.
:::

## 8.1 | Ngay trước MOPD: trộn ba loại việc vào một giai đoạn

Trước khi tới bước chưng cất, mô hình đi qua một giai đoạn RL đa miền. Theo §4.3, dữ liệu gồm khoảng 55% câu hỏi trắc nghiệm khoa học, 30% việc gọi công cụ kiểu agent và 15% đầu ra có cấu trúc. Ba tỉ lệ này chỉ mô tả dữ liệu của giai đoạn ấy. Bạn đừng đọc chúng thành trọng số của các teacher ở bước sau.

Nếu học nối tiếp dễ làm mòn kỹ năng cũ, sao không học cùng lúc? Đó là ý của giai đoạn này, và báo cáo đưa ra hai lý do:

1. Trên các benchmark họ theo dõi, trộn ba loại việc không làm kỹ năng nào tụt, còn MMLU-Pro, $\tau^2$-Bench và IFBench đều tăng. Kết quả này là của thiết lập họ đã thử.
2. Ba loại việc có độ dài câu trả lời và thời gian chấm gần nhau, nên các máy ít phải ngồi chờ nhau hơn. Ít hơn chứ chưa hết: vẫn có câu chạy rất lâu, vẫn có lúc tranh nhau tài nguyên. NE2 tính cụ thể chuyện này.

[[11 anim]]
% scene=forget id=anim-nemotron-1
.lens Tìm lúc từng kỹ năng lên tới đỉnh. Checkpoint ở đỉnh ấy là ứng viên tự nhiên để làm teacher cho kỹ năng đó.
[[/]]

[[12 conceptlab]]
% model=cost id=nemotron-lab-1
.lens Kéo số máy từ 1 lên 8. Thời gian giảm tới đâu thì ngừng? Rồi nhân thời gian với số máy để thấy tổng chi phí đi theo hướng khác.
[[/]]

## 8.2 | Ba teacher, trong đó có một lựa chọn bất ngờ

Giờ tới câu hỏi ai dạy. §4.4 nêu ba teacher theo ba miền. Teacher RLHF là một checkpoint đã tối ưu theo RLHF. Teacher RLVR, lo những việc có đáp án kiểm chứng được, lấy từ đoạn đầu của RL chỉ dẫn cộng RL đa miền. Còn teacher toán là checkpoint SFT ban đầu, tức là phiên bản có trước khi mọi giai đoạn RL bắt đầu.

:::warn Đừng vội kết luận "RL làm hỏng toán"
Teacher toán là bản SFT nghe hơi lạ, vì ta quen nghĩ bản mới hơn thì giỏi hơn. Điều nó cho thấy là một checkpoint cũ, chưa bị chuyên biệt hóa, có thể rất hữu ích để phục hồi. Nó chưa cho thấy RL về toán là có hại nói chung, và báo cáo cũng không nói rằng tác giả đã thử mọi cách RL cho toán rồi loại bỏ. Một chỗ dễ nhầm nữa: ở đây student vẫn tự viết câu trả lời và teacher chấm từng token, chứ không phải đem dữ liệu SFT cũ ra học lại.
:::

Về cách chọn, tác giả lấy những checkpoint mạnh trên bộ validation của từng nhóm việc, tất cả đều đi ra từ cùng một gốc SFT nên có chung tokenizer và bộ từ vựng. Prompt lấy từ các kho dữ liệu RL và từ AceReason-Math. Nếu bạn muốn làm lại, hãy ghi rõ prompt nào đi với teacher nào và teacher được chọn trên phần dữ liệu nào.

## 8.3 | Mô hình học nhanh cỡ nào?

Figure 3 và Table 3 vẽ điểm số theo số bước cập nhật. Đây là hai kết quả đáng nhớ nhất:

- **Toán, AIME25 (Figure 3c, chỉ huấn luyện toán):** GRPO đi từ 89,9 lên 91,0 sau 25 bước. MOPD đạt 92,0 trong 30 bước, trở lại mức của teacher. Điểm ở đây là trung bình của 64 lần giải mỗi bài (avg@64).
- **ArenaHard V2 (Table 3):** MOPD ở bước 52 đạt 85,5 ở Hard và 71,0 ở Creative. Hard và Creative là hai cột điểm riêng của bộ đo này. RLHF ở bước 100 đạt 81,7 và 68,6, ở bước 160 đạt 80,7 và 71,2. So với bước 160, MOPD hơn ở Hard nhưng kém một chút ở Creative.

Trục ngang ở cả hai nơi là *số bước*. Vài chục bước nghe rất rẻ, nhưng một bước của phương pháp này có thể nặng gấp nhiều lần một bước của phương pháp kia. Mục 8.12 sẽ quay lại chuyện này.

## 8.4 | Muốn biết kỹ năng trôi vì sao thì đo thế nào?

- Sau mỗi giai đoạn, đo mọi kỹ năng trên cùng một bộ đề, với cùng ngân sách suy luận. Nếu bộ đề hay cách chấm thay đổi, bạn không biết kỹ năng tụt hay thước đo đổi.
- Đo entropy trên một tập đoạn văn cố định, tách khỏi entropy trên những câu mà mô hình tự sinh ra, vì tập câu tự sinh cũng thay đổi theo mô hình. Và entropy thấp hay suy luận ngắn chưa chắc đã là xấu.
- Muốn nói "ngắn đi nên kém toán", hãy chủ động can thiệp vào độ dài, từ cùng điểm xuất phát và với cùng ngân sách. Hai thứ cùng giảm trước và sau một giai đoạn thì chưa đủ để kết luận.

Tín hiệu từ teacher tạo ra một lực kéo về phía kỹ năng cũ, ở những miền và những tình huống được lấy mẫu. Lực kéo thì khác với sợi dây buộc: không có gì trong công thức chặn cứng student ở gần mọi teacher, hay hứa rằng giai đoạn sau sẽ không làm mòn tiếp. Vì vậy sau bước phục hồi, hãy đo lại từng kỹ năng và cả những việc cần nhiều kỹ năng cùng lúc, như MR8 và MI3 hướng dẫn.

## 8.5 | Ghép việc có thời lượng gần nhau thì đỡ chờ

Mục 8.1 nêu lý do thứ hai để trộn ba loại việc: chúng tốn thời gian gần như nhau. Khi cả batch phải đợi nhau, một câu chạy lâu giữ chân tất cả. Trộn các loại việc có thời lượng tương tự giúp giảm cảnh đó. Nhưng đỡ chờ bao nhiêu còn tùy bạn đặt điểm đợi ở đâu. Nếu mỗi câu sinh xong được chấm ngay, thời gian của batch là câu có tổng *sinh cộng chấm* lớn nhất. Nếu phải đợi mọi câu sinh xong rồi mới bắt đầu chấm, thời gian là câu sinh lâu nhất cộng với câu chấm lâu nhất, và hai câu ấy có thể là hai câu khác nhau. Câu trả lời ngắn cũng chưa chắc chấm nhanh. NE2 làm hẳn một ví dụ với hai lịch, rồi chỉ ra rằng việc nào xong trước dùng trước còn làm lệch cả tỉ lệ dữ liệu.

## 8.6 | Có phải nhờ tín hiệu dày?

Trở lại mấy chục bước ở mục 8.3. Tác giả giải thích tốc độ ấy bằng mật độ tín hiệu: với phần thưởng kết quả, cả một câu dài chỉ nhận được một điểm; với teacher, mỗi token đều có một nhận xét. Đây là bài toán chia công ở [GR2](lesson:gr-credit-design), chỉ khác là bây giờ teacher chia hộ. Lời giải thích này hợp lý, nhưng hai công thức huấn luyện đang so còn khác nhau ở nhiều chỗ khác, như quyền truy cập teacher, batch, learning rate và dữ liệu. Muốn kiểm tra riêng mật độ tín hiệu, bạn cần các bản chạy cùng điểm xuất phát, đo chi phí để đạt một mức điểm chung, kèm sai số và điều kiện giữ các kỹ năng khác. Khi chưa có số đo thời gian, cũng đừng đổi "vài chục bước" thành "nhanh hơn bao nhiêu lần".

:::key Giữ lại các checkpoint cũ, rồi thử xem ai dạy được
Bài học thực hành dễ mang theo nhất là: đừng xóa checkpoint SFT. Nó có thể trở thành teacher khi một kỹ năng bị mòn. Còn nó có dạy tốt hay không thì phải thử. Có bốn thứ cần đo riêng: điểm của teacher trên bộ validation, student học được bao nhiêu từ nó, bảng kỹ năng trước và sau khi phục hồi, và chi phí để đạt mức mong muốn.
:::

## 8.7 | Teacher RLHF từ đâu ra, khi RLHF nằm sau MOPD?

Đọc kỹ, bạn sẽ thấy một chỗ khó hiểu. §4.1 ghi đường chính là: RL chỉ dẫn, RL đa miền, MOPD, RLHF, ngữ cảnh dài, code, rồi SWE. Vậy mà §4.4 lại nói bước MOPD có một teacher RLHF. Chẳng lẽ teacher đến từ tương lai?

Không cần tới chuyện đó. Thứ tự các giai đoạn và nguồn gốc của teacher là hai đồ thị khác nhau. Teacher RLHF chỉ cần là một checkpoint đã tối ưu theo RLHF ở đâu đó, chẳng hạn từ một nhánh chạy thử có sẵn, và không nhất thiết là cái nút RLHF nằm sau MOPD trên đường chính. Báo cáo không cung cấp đủ thông tin để vẽ lại mọi nhánh, nên ta giữ nguyên hai câu ấy, đừng tự vẽ thêm mũi tên hay đoán rằng họ lặp lại cả chuỗi nhiều vòng.

Khi tự làm, bạn tránh được sự mơ hồ này bằng một bảng lý lịch cho mỗi teacher: mã băm của checkpoint, nó đi ra từ đâu, dạy miền nào, được chọn trên dữ liệu nào, có sẵn từ lúc nào, prompt lấy ở đâu, chạy bằng hệ thống nào. Chung gốc SFT bảo đảm teacher và student nói cùng một bộ từ vựng. Nó chưa bảo đảm teacher cho lời khuyên tốt ở mọi đoạn student viết dở. Cũng nhớ chọn teacher trên validation rồi báo cáo trên một bộ kiểm tra khác. [CS2](lesson:cs-benchmark-evidence) và [MI2](lesson:mi-teacher-complementarity) bàn kỹ vì sao điểm cao nhất chưa phải là dạy tốt nhất.

## 8.8 | Mở loss ra xem từng token

Tới phần công thức. Ta theo dõi một token. Student (bản chạy trên hệ thống suy luận) viết ra token $y_t$ sau đoạn $s_t=(x,y_{<t})$, gồm đề bài và những gì đã viết. Teacher của miền $d$ đọc cùng đoạn đó và cho biết nó sẽ viết $y_t$ với xác suất bao nhiêu. Lấy log xác suất của teacher trừ log xác suất của student, ta được chênh lệch $a_t$. Nếu $a_t>0$, teacher thích token này hơn student, và student nên tăng xác suất cho nó. Con số ấy đứng đúng chỗ của advantage trong policy gradient ở [R3](lesson:rl-pg): dương thì đẩy xác suất lên, âm thì kéo xuống. Khác nhau ở nguồn gốc, một bên đến từ phần thưởng, một bên đến từ teacher.

Teacher chỉ cần gửi về một con số cho mỗi token thay vì cả bảng xác suất, nhưng để có con số đó, nó vẫn phải đọc hết đoạn văn, nên chi phí chạy teacher vẫn còn.

Còn một rắc rối nữa. Bản student sinh ra câu trả lời chạy trên hệ thống suy luận, bản đang được huấn luyện chạy trên hệ thống khác, và xác suất của hai bên có thể lệch nhau. Tỉ số $r_t$ đo độ lệch này. Bạn đã gặp nó dưới tên $k$ ở [bài 5](lesson:icepop), và khoảng từ 0,5 tới 2 bên dưới giữ vai của dải $[\alpha,\beta]$ ở bài ấy:

[[32 formula]]
% công thức (giữ nguyên): a_t=\log q_d(y_t\mid s_t)-\log p_{\rm train}(y_t\mid s_t),\qquad r_t={p_{\rm train}(y_t\mid s_t)\over p_{\rm inf}(y_t\mid s_t)}.
.cap $a_t$ cho biết teacher thích token này hơn hay kém student. $r_t$ cho biết bản đang huấn luyện và bản đã sinh câu lệch nhau bao nhiêu.
[[/]]

[[33 formula]]
% công thức (giữ nguyên): w_t=\operatorname{sg}(r_t)\,\mathbf1[0.5\leq r_t\leq2],\qquad L=-\mathbb E\left[{1\over|V(y)|}\sum_{t\in V(y)}w_t\operatorname{sg}(a_t)\log p_{\rm train}(y_t\mid s_t)\right].
.cap Mỗi token được nhân với $r_t$ nếu $r_t$ nằm trong khoảng từ 0,5 tới 2, ngoài khoảng đó thì nhân với 0. Sau đó lấy trung bình trên các token hợp lệ của câu.
[[/]]

$V(y)$ là tập các vị trí hợp lệ trong câu trả lời; nếu tập này rỗng thì không có gì để lấy trung bình. Ký hiệu $\operatorname{sg}$ nghĩa là chặn gradient: $a_t$ và $r_t$ được coi như những con số cho sẵn, còn gradient chỉ chảy qua $\log p_{\rm train}$.

Chỗ dễ nhầm nhất là khoảng $[0{,}5;\,2]$. Một token có $r_t=2{,}5$ bị **bỏ hẳn**, tức nhân với 0. Nó không được giữ lại với hệ số 2 như khi cắt ngưỡng. Hai cách làm này cho hai gradient khác nhau, và mã ở cuối bài tính cho bạn thấy khác bao nhiêu.

Vậy loss này có phải là KL không? Có một trường hợp rất gọn: nếu hai bản student trùng nhau, không token nào bị lọc và mọi xác suất đều dương, thì mỗi token $v$ được rút với xác suất $p(v)$ và mang về $\log q_d(v)-\log p(v)$. Trung bình của $a_t$ tại một đoạn cố định vì thế là $\sum_v p(v)\log\frac{q_d(v)}{p(v)}$, đúng bằng $-\mathrm{KL}(p\,\|\,q_d)$.

:::slow Thử với một vị trí chỉ có hai token
Student cho mỗi token xác suất $1/2$, teacher cho $1/4$ và $3/4$. Rút trúng token đầu, $a=\ln\frac{1/4}{1/2}\approx-0{,}69$. Rút trúng token sau, $a=\ln\frac{3/4}{1/2}\approx0{,}41$. Mỗi token được rút một nửa số lần, nên trung bình khoảng $-0{,}14$. Tính thẳng KL của student so với teacher, bạn được $0{,}14$, chỉ khác dấu. Giờ giả sử bộ lọc luôn bỏ token đầu: những gì còn lại có trung bình $0{,}41$, và con số ấy không còn là trừ KL nữa.
:::

Ra khỏi trường hợp đó, mọi thứ lỏng dần. Khi hai bản student lệch nhau hoặc có token bị lọc, trung bình bạn vẽ lên đồ thị không còn là KL nữa. Một token có $a_t>0$ chỉ cho biết teacher thích nó hơn, chưa cho biết đáp án đúng. Và loss giảm chưa có nghĩa KL của cả câu đang giảm, vì tỉ số ở từng token không sửa được việc các đoạn đứng trước đã được sinh từ một phân phối khác. [TM1](lesson:tm-policy-laws) giải thích điểm cuối này, còn [TM2](lesson:tm-selection-bias) bàn về độ lệch và mẫu số sau khi lọc token.

## 8.9 | Các con số cấu hình, và cách đọc chúng

§4.4 dùng mặc định 128 prompt, mỗi prompt $G=4$ câu trả lời, tức 512 câu mỗi lần cập nhật. Sau đó họ thử 512 prompt với $G=1$. Số câu vẫn là 512, kết quả cuối tương tự, và quá trình tối ưu ổn định hơn một chút theo báo cáo. Cùng số câu nhưng cách sau gặp nhiều đề hơn. Và $G=1$ ở đây không gây ra vấn đề gì: teacher cho nhận xét ở từng token, nên không cần so các câu trong nhóm. Với phần thưởng chuẩn hóa theo nhóm như GRPO ở [bài 2](lesson:grpo) thì khác, vì một câu đứng một mình luôn bằng trung bình của chính nó và có advantage bằng 0.

Learning rate là $2\times10^{-6}$, khởi động từ $2\times10^{-7}$ và tăng dần trong 30 bước. Đặt cạnh việc cả lần chạy chỉ có vài chục bước, bạn sẽ thấy giai đoạn khởi động chiếm phần lớn số bước. Vì thế khi so hai đường cong, hãy ghi cả lịch learning rate, số bước thành công và số bước bị bỏ qua, số lần dùng lại dữ liệu, và tỉ lệ token bị lọc bởi khoảng $[0{,}5;\,2]$. Đây là những con số tác giả đã dùng cho mô hình của họ, đừng coi là giá trị tốt nhất cho mô hình của bạn. [GR1](lesson:gr-group-design) và [OP3](lesson:opt-training-step) giúp bạn kiểm tra xem mỗi con số đang đếm theo đơn vị nào.

## 8.10 | Tập đọc Table 3 mà không tự lừa mình

Ban đầu mô hình đạt 71,5 ở Hard và 40,6 ở Creative. Sau 52 bước MOPD, nó đạt 85,5 và 71,0, tức tăng 14,0 và 30,4 điểm. Riêng cột Creative thì đó là một bước nhảy rất lớn. Giờ so với RLHF. Ở bước 100, RLHF đạt 81,7 và 68,6, thấp hơn MOPD ở cả hai cột. Nhưng ở bước 160, nó đạt 80,7 và 71,2. So với checkpoint này, MOPD hơn $4{,}8$ điểm ở Hard và kém $0{,}2$ điểm ở Creative.

Vậy câu "MOPD vượt RLHF ở cả hai chỉ số" đúng hay sai? Đúng nếu so với bước 100, sai nếu so với bước 160. Lỗi hay gặp là lấy cột Hard từ checkpoint này, cột Creative từ checkpoint kia, rồi ghép thành một đối thủ không có thật, giống "đội tuyển" teacher ở [CS2](lesson:cs-benchmark-evidence).

Còn mức $-0{,}2$, bạn đừng tự làm tròn thành "hòa", cũng đừng gọi là "thua đáng kể", vì bảng không cho kết quả từng câu hay mức dao động giữa các lần chạy. Cuối cùng, đường cong AIME25 ở Figure 3 thuộc một thiết lập chỉ có toán, đo bằng trung bình 64 lần giải. Nó là một thí nghiệm khác với Table 3, nên đừng gộp hai nơi thành một câu chuyện.

## 8.11 | Tự thiết kế một phép thử phục hồi

Giả sử bạn muốn biết bước phục hồi có thật sự làm được việc. Hãy bắt đầu mọi bản chạy từ cùng một checkpoint đang bị mòn, và lập bảng checkpoint theo từng kỹ năng. Rồi chọn đối thủ theo câu hỏi. Nếu hỏi "chưng cất có giúp phục hồi không", so với việc không làm gì và với việc ôn lại dữ liệu cũ bằng SFT. Nếu hỏi "nên vận hành cách nào", thêm một bản RL đa miền có cùng ngân sách.

Mục tiêu nên là nhiều ngưỡng cùng lúc, ví dụ toán đạt ít nhất 90 *và* làm theo chỉ dẫn đạt ít nhất 80, tại cùng một checkpoint. Đừng lấy trung bình hai phần trăm của hai benchmark khác nhau, vì toán 100 và chỉ dẫn 70 cũng cho trung bình 85. Điểm của các teacher là cột mốc để so. Chưa ai hứa rằng một student duy nhất đạt được mọi đỉnh cùng lúc.

Nếu bạn còn muốn thử giả thuyết "entropy thấp hoặc câu ngắn làm toán kém đi", hãy giữ nguyên bộ chấm và ngân sách suy luận, đo entropy theo cách ở mục 8.4, chia kết quả theo độ dài câu. Sau đó mới can thiệp, từ cùng điểm xuất phát với cùng ngân sách, và kiểm tra lại điểm toán lẫn các kỹ năng khác. Entropy giảm có thể vì mô hình đã biết chắc cách làm đúng, cũng có thể vì nó đánh mất những cách làm khác, và nhìn mỗi con số entropy thì không phân biệt được. [U4](lesson:u-entropy), [MR8](lesson:mr8) và [CS1](lesson:cs-ablation-design) giúp bạn làm từng phần.

## 8.12 | Từ số bước tới hiệu quả thật

Ta trở lại câu hỏi bỏ ngỏ ở mục 8.3: MOPD chỉ cần vài chục bước, vậy có rẻ hơn không? Từ báo cáo, ta chưa trả lời được bằng giờ GPU. Muốn vậy cần biết số token đã sinh và đã giữ lại, số lượt chạy teacher, thời gian chấm, số lần chạy lại, loại phần cứng, và đồng hồ được bấm từ lúc nào tới lúc nào. [NE1](lesson:ne-efficiency) có một ví dụ trong đó 30 bước tốn nhiều token và nhiều thời gian hơn 100 bước, kèm cách tính cả chi phí tạo ra teacher.

Chuyện ghép các miền có thời lượng gần nhau cũng vậy, là một ý hợp lý để thử và cần được đo. [NE2](lesson:ne-scheduling) đưa ra hai lịch cho cùng những công việc: một lịch xong sau 10 giây, lịch kia mất 18 giây, chỉ vì đặt điểm đợi khác nhau. Bài đó còn cho thấy khi chạy bất đồng bộ, tỉ lệ các miền trong dữ liệu có thể tự thay đổi. Vì thế hãy báo cáo kết quả học cùng với nhật ký lập lịch. GPU bận rộn chưa nói lên rằng mô hình đang học tốt.

[[43 code]]
.title Lọc token theo tỉ số: bỏ hẳn hay cắt ngưỡng?
.prompt Tại một vị trí có hai token, hãy tính tay chênh lệch với teacher và tỉ số $r$ cho từng token. Token nào bị lọc? So lực đẩy khi giữ đủ hai token với lực đẩy sau khi lọc. Rồi sửa mã để cắt $r$ về 2 thay vì bỏ, và xem kết quả nằm ở đâu.
.explain Tỉ số của hai token là $0{,}625$ và $2{,}5$, nên token thứ hai bị bỏ. Lực đẩy giảm từ $0{,}346574$ xuống $0{,}117501$, còn khoảng một phần ba, dù hướng vẫn như cũ. Các xác suất là số tự đặt tại một vị trí duy nhất. Mã không huấn luyện mô hình và không mô phỏng cả câu.
[[/]]

[[44 summary]]
.items
- Nemotron-Cascade 2 đặt MOPD ở giữa đường để phục hồi kỹ năng. Trọng số đi tiếp từ chỗ hiện tại, và việc kỹ năng có được giữ hay không vẫn cần đo.
- Thứ tự giai đoạn và nguồn gốc teacher là hai chuyện riêng. Teacher gồm bản SFT ban đầu cho toán, một bản RLHF, và một bản từ đoạn đầu của RL kiểm chứng được.
- Mỗi token học theo chênh lệch log xác suất với teacher, nhân với tỉ số $r_t$. Ngoài khoảng 0,5 tới 2 thì token bị bỏ hẳn.
- Trong Table 3, MOPD ở bước 52 hơn RLHF ở bước 160 về Hard và kém 0,2 điểm về Creative. Bảng chưa cho biết sai số hay nguyên nhân.
- Số bước chưa phải là chi phí. NE1 dạy cách tính chi phí thật, NE2 dạy cách tính thời gian khi các việc chờ nhau.
[[/]]

[[45 reflist]]
[[/]]

[[46 quiz]]
.qs
Q: MOPD ở bước 52 đạt 85,5 (Hard) và 71,0 (Creative). RLHF ở bước 160 đạt 80,7 và 71,2. Câu nào đọc đúng?
A) MOPD cao hơn ở cả hai cột
*B) MOPD hơn 4,8 ở Hard, kém 0,2 ở Creative
C) MOPD hơn 4,8 ở Creative, bằng ở Hard
D) RLHF thấp hơn ở mọi checkpoint
E: $85{,}5-80{,}7=4{,}8$ và $71{,}0-71{,}2=-0{,}2$. Bảng không kèm sai số, nên cũng chưa nói được mức $-0{,}2$ có ý nghĩa hay không.

Q: Một phương pháp cần 30 bước cập nhật, phương pháp kia cần 100 bước. Phương pháp đầu có rẻ hơn không?
A) Có, vì chưng cất luôn rẻ hơn
B) Có, nếu hai bên dùng cùng loại GPU
*C) Chưa biết, còn tùy mỗi bước nặng bao nhiêu
D) Có, vì ít lượt lan truyền ngược hơn
E: Số token, số lượt chạy teacher và mức điểm cần đạt đều có thể khác nhau. NE1 có ví dụ 30 bước tốn hơn 100 bước.

Q: Teacher toán của Nemotron là checkpoint SFT ban đầu. Từ đó bạn rút ra được gì?
A) Mọi RL về toán đều có hại
*B) Một checkpoint cũ có thể giúp phục hồi kỹ năng
C) Bước MOPD chỉ học lại nhãn của dữ liệu SFT
D) Teacher không cần đọc câu do student viết
E: Báo cáo cho biết họ đã dùng teacher ấy. Muốn nói nó tốt hơn những teacher khác thì cần thí nghiệm thay teacher.

Q: Theo công thức $w_t$, một token có $r_t=2{,}5$ nhận hệ số bao nhiêu?
A) 2
B) 2,5
C) 1
*D) 0
E: $2{,}5$ nằm ngoài khoảng $[0{,}5;\,2]$ nên token bị bỏ hẳn. Nếu hệ số là 2 thì đó là cắt ngưỡng, một cách làm khác.

Q: Việc thứ nhất cần 9 giây sinh và 1 giây chấm, việc thứ hai cần 1 và 9. Có đủ máy cho cả hai. Sinh xong chấm ngay, so với đợi cả hai sinh xong mới chấm, thì mất bao lâu?
*A) 10 giây so với 18 giây
B) 18 giây so với 10 giây
C) Cả hai cách đều 1 giây
D) Cả hai cách đều 18 giây
E: Chấm ngay thì mỗi việc mất $9+1=10$ giây và chạy song song. Đợi nhau thì mất 9 giây cho phần sinh, rồi 9 giây cho phần chấm.
[[/]]
