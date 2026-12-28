@lesson mimo | 7 | MiMo-V2-Flash & GLM-5: Hợp nhất và phục hồi
@sig frameworkmap.meaning.p.h3.p.fig.note.note.anim.conceptlab.h3.p.p.formula.analogy.p.h3.p.fig.ul.key.h3.p.fig.p.p.h3.p.h3.cards2.p.h3.ul.p.h3.ul.anim.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
MiMo-V2-Flash và GLM-5: gộp kỹ năng và lấy lại kỹ năng
@short
MiMo và GLM-5
@lede
Hai mô hình lớn, hai nhóm tác giả, và cùng một nước đi ở cuối quá trình huấn luyện: để student học lại từ các teacher. Một bên muốn gộp nhiều kỹ năng, bên kia muốn lấy lại kỹ năng đã mòn. Họ làm khác nhau ở đâu, và báo cáo của họ thật sự cho ta biết những gì?
@studio
- Kể lại cho một bạn mới vào nhóm: MiMo và GLM-5 dùng teacher vào việc gì, ở lúc nào, và công thức của hai bên khác nhau ở số hạng nào? Kèm một điều mà bạn ấy dễ hiểu nhầm.
- Từ student $(0{,}5;0{,}5)$, teacher $(0{,}8;0{,}2)$ và phần thưởng $(0;1)$, tự suy hướng cập nhật khi trộn hai tín hiệu với hệ số $\alpha$. Ở giá trị nào của $\alpha$ thì hướng đổi dấu, và điều đó dựa trên những giả định nào?
- Bạn có ngân sách cho bốn lần huấn luyện. Hãy thiết kế một thí nghiệm cho biết phần thưởng kết quả có giúp thêm cho việc chưng cất hay không, ghi trước dự đoán của bạn và kết quả nào sẽ khiến bạn đổi ý.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Đây là lần đầu bạn đọc MOPD trong báo cáo của các mô hình thật. Đọc báo cáo khó hơn đọc giáo trình ở chỗ: công thức thì rõ, còn lý do nó hiệu quả thường là suy đoán của người đọc. Bài này tập cho bạn tách hai thứ ấy ra.
.learn
- Đọc đúng MiMo §4.4, Figure 6, Table 7 và GLM-5 §3.5, biết con số nào thuộc giai đoạn nào.
- Hiểu nhãn Self nói gì và không nói gì, và vì sao teacher điểm cao chưa chắc là teacher dạy tốt.
- Tính bằng tay xem tín hiệu từ teacher và tín hiệu từ phần thưởng kéo nhau ra sao.
- Giải thích vì sao chưng cất chạy được với nhóm một câu trả lời, còn GRPO thì không.
- Thiết kế một thí nghiệm bốn ô thay vì đoán nguyên nhân từ hai mô hình cuối.
.pre Chương 3 tới 6 về OPD và MOPD; KD2, KD4 về gradient và việc chấm đúng token; TM1, TM2 về các policy và mặt nạ; MI1 tới MI3 về gộp năng lực.
.next CS1 tách công từng thành phần, CS2 đọc bảng điểm; MR4 chọn teacher, MR8 đo quên, MR9 và MR10 về đánh giá và thiết kế nghiên cứu; chương 8 tới 10 đọc thêm ba báo cáo. OV11 đi tiếp tới MiMo-V2.6.
[[/]]

Tới giờ bạn đã biết cách một teacher chấm từng token mà student viết ra. Hai nhóm dưới đây dùng ý tưởng ấy trong thực tế. Xiaomi, với MiMo-V2-Flash, dùng nó để gộp nhiều teacher và cộng thêm tín hiệu từ phần thưởng. Z.ai, với GLM-5, dùng nó sau một chuỗi giai đoạn RL để phục hồi những gì các giai đoạn trước đã dạy. Hai bên khác nhau từ dữ liệu, mô hình gốc tới hệ thống, nên ta so sánh để hiểu các lựa chọn thiết kế, chứ chưa thể coi đây là một thí nghiệm có đối chứng.

## 7.1 | MiMo-V2-Flash: các teacher đến từ nhiều nguồn

Đường đi của MiMo khá dễ hình dung: huấn luyện SFT, rồi huấn luyện chuyên sâu theo từng miền, rồi tới một giai đoạn gộp mọi thứ lại. Trong Table 7, mỗi benchmark có ghi teacher giỏi nhất thuộc loại nào: RL, SFT hay Self. Cái nhãn đó chỉ nói ai đứng đầu ở dòng ấy. Nó chưa phải danh sách đầy đủ các teacher đã được dùng khi huấn luyện, và cũng chưa cho biết bản Self được cập nhật theo lịch nào. Khi đọc, bạn nên giữ riêng ba vai: teacher ứng viên, điểm xuất phát của student, và đối thủ để so điểm.

[[5 fig]]
[[/]]

:::note "Self" là ai?
Trong bảng của MiMo, **Self** là chính checkpoint của student, được đem ra so như một teacher. Nghe thì lạ, nhưng một bản chụp đóng băng của student có thể làm cái neo, giữ cho student không trôi khỏi những gì nó đang làm tốt. Còn bản chụp ấy được lấy lúc nào, có cập nhật hay không, thì phải tìm trong công thức huấn luyện cụ thể. Chữ "Self" không trả lời được.
:::

:::note Ai chấm câu nào?
Theo §4.4, teacher được chọn theo miền của prompt: đề toán thì teacher toán chấm, và teacher ấy chấm mọi token student viết ra cho đề đó. Đây là định tuyến cứng. Nó khác với cách lấy trung bình xác suất của tất cả teacher tại mỗi token. Muốn làm lại thí nghiệm, bạn còn cần biết chính xác miền nào đi với checkpoint nào.
:::

[[8 anim]]
% scene=forget id=anim-mimo-1
.lens Theo dõi điểm toán khi mô hình học sang kỹ năng khác. Rồi chọn "có" để xem bước phục hồi kéo nó lên tới đâu.
[[/]]

[[9 conceptlab]]
% model=interaction id=mimo-lab-1
.lens Hãy coi A là chưng cất từ teacher, B là phần thưởng kết quả. Tính phần tương tác từ bốn ô điểm trước khi nói công thuộc về bên nào.
[[/]]

## 7.2 | Vì sao bắt chước teacher vẫn chưa đủ?

Khi student cố khớp với teacher, thứ được tối ưu là khoảng cách giữa hai phân phối. Điều bạn quan tâm lại là làm đúng việc. Hai mục tiêu này thường đi cùng nhau, cho tới chỗ teacher sai: student học luôn cái sai ấy, kèm cả văn phong. Cách sửa tự nhiên là thêm một nguồn tín hiệu nữa, nhìn thẳng vào kết quả của câu trả lời.

MiMo làm đúng như thế trong Eq. 9. Hệ số học của mỗi token gồm phần chênh lệch với teacher, cộng thêm một phần lấy từ ORM, tức mô hình chấm phần thưởng theo kết quả. ORM cũng là một mô hình, nên nó cũng có lúc chấm sai. Bạn cần biết nó chấm tiêu chí gì, và đừng coi điểm của nó là đáp án chuẩn. Công thức trong báo cáo là:

[[13 formula]]
% công thức (giữ nguyên): \hat{A}_{i,t} = \hat{A}^{\text{OPD}}_{i,t} + \alpha\,\hat{A}^{\text{ORM}}_{i,t}
.cap $\alpha$ cho biết tín hiệu kết quả nặng bao nhiêu so với tín hiệu từ teacher. Phần §4.4 mà ta đọc không cho biết giá trị của $\alpha$ hay cách chuẩn hóa hai số hạng.
[[/]]

:::analogy Người dạy kèm và giám khảo
Bạn tập đàn. Người dạy kèm ngồi cạnh, sửa từng nốt theo cách họ sẽ chơi. Giám khảo chỉ nghe hết bài rồi cho một điểm. Có lúc hai người cùng ý, có lúc người dạy kèm bảo "chơi thế này" còn giám khảo lại thích kiểu khác. Nghe cả hai giúp bạn không lệ thuộc vào thói quen của một người, nhưng nếu giám khảo chấm sai thì bạn cũng bị kéo lệch theo.
:::

Có những phương pháp khác dựng hẳn một phân phối đích mới từ teacher và một mô hình tham chiếu, như ở MR6. Trên giấy, cả hai đều có log của tỉ số xác suất nên trông rất giống nhau, nhưng student học những điều khác nhau. HF3 đã giải bài toán "phần thưởng trừ KL" trong trường hợp lý tưởng, và mục 7.12 sẽ dùng lại nó.

## 7.3 | Thầy điểm cao nhất có phải thầy dạy hay nhất?

Table 7 đặt ba con số cạnh nhau cho mỗi benchmark: student trước khi chưng cất, teacher tốt nhất, và student sau khi chưng cất. Từ đó có hai khoảng cách để đọc. Sau trừ trước cho biết student tiến bộ bao nhiêu. Sau trừ teacher cho biết nó đã đuổi kịp chưa.

[[18 fig]]
[[/]]

- Trong 12 dòng, teacher tốt nhất thuộc loại RL ở 6 dòng, Self ở 5 dòng và SFT ở 1 dòng.
- Student sau chưng cất vượt teacher tốt nhất ở 8/12 dòng và thua ở 4 dòng. Chênh lệch lớn nhất theo hai phía là $+4{,}1$ ở Arena-Hard Hard Prompt và $-6{,}3$ ở BrowseComp.
- Mọi con số do tác giả tự đo theo quy trình của họ. Đếm số dòng thắng không cho biết sai số, cũng không cho biết dòng nào quan trọng với việc của bạn. Riêng dòng HLE là bản không dùng công cụ.

:::key Giỏi làm bài và giỏi dạy là hai việc
Table 7 không thử thay từng teacher trong cùng một quy trình, nên nó không trả lời được ai dạy tốt hơn. Muốn biết, bạn phải giữ nguyên student ban đầu, cách lấy dữ liệu, loss và ngân sách, rồi chỉ đổi teacher. Teacher có thể dạy tốt vì xác suất của nó đáng tin, vì văn phong gần với student, hay vì nó biết gỡ khi student đi sai. Đó đều là những giả thuyết hợp lý, và bảng này chưa kiểm được cái nào.
:::

## 7.4 | GLM-5: teacher là chính mình ở các giai đoạn trước

GLM-5 gặp một vấn đề khác, cùng kiểu với chuyện tiếng Lào và tiếng Thái ở KD9. Mô hình đi lần lượt qua ba giai đoạn RL: suy luận, rồi agent, rồi tổng quát. Học cái sau thì dễ mòn cái trước. Theo Figure 5 và §3.5, nhóm tác giả thêm một bước tinh chỉnh ở cuối: lấy checkpoint cuối của các giai đoạn trước làm teacher, lấy prompt từ chính tập huấn luyện RL của từng teacher rồi trộn lại. Tỉ lệ trộn cụ thể và danh sách checkpoint chính xác thì cần thêm nguồn khác mới biết.

[[23 fig]]
[[/]]

Hệ số cập nhật ở bước này là log của tỉ số giữa xác suất teacher (lấy từ hệ thống suy luận) và xác suất student (lấy từ hệ thống huấn luyện). Hệ số được giữ cố định, gradient không chảy qua nó. Báo cáo ghi mỗi prompt chỉ sinh một câu trả lời, tức nhóm có $G=1$, và batch là 1024. Hai con số này là của riêng bước chưng cất, đừng mang chúng sang các giai đoạn RL trước đó.

Đặt cạnh nhau, ta thấy chỗ khác rõ nhất: MiMo có thêm số hạng phần thưởng, còn công thức chưng cất của GLM thì không. Tuy vậy, giai đoạn RL tổng quát trước đó của GLM vẫn dùng nhiều loại phần thưởng. Vì thế ta chưa thể kết luận rằng teacher cùng dòng họ thì khỏi cần phần thưởng, hay teacher khác nguồn thì bắt buộc phải có.

## 7.5 | Một giai đoạn, hai mong muốn

Giai đoạn gộp của MiMo gánh cả hai việc: gom kỹ năng từ các teacher chuyên sâu, và giữ cho kỹ năng sẵn có khỏi tụt. Nghe hợp lý, nhưng mỗi mong muốn cần một bằng chứng riêng. Muốn nói Self đã giữ được một kỹ năng, bạn phải biết bản chụp nào được dùng, trên những prompt nào, và đo kỹ năng đó trước lẫn sau. Muốn nói ORM có công, bạn phải so hai lần huấn luyện chỉ khác nhau ở ORM. Tên teacher hay vài dòng điểm cao không thay được hai phép đo này.

## 7.6 | Đặt hai cách làm cạnh nhau

[[29 cards2]]
.cards
- Student xuất phát từ đâu :: MiMo đi từ SFT, qua các bản chuyên sâu, rồi gộp lại. GLM (Figure 5 và §3.5) đặt bước chưng cất sau một chuỗi giai đoạn RL. Điểm xuất phát đã khác, nên so điểm cuối giữa hai bên không nói được cách nào hơn.
- Ai làm teacher :: Table 7 của MiMo có ba loại nhãn RL, SFT, Self. GLM dùng checkpoint cuối của các giai đoạn trước. Cả hai chỗ này đều chưa phải danh sách teacher đầy đủ.
- Prompt đi về teacher nào :: MiMo (Eq. 5 tới 9) chọn teacher theo miền của prompt. GLM lấy prompt từ tập huấn luyện của chính teacher đó rồi trộn. Tỉ lệ trộn phải tìm trong mã hoặc cấu hình.
- Tín hiệu học :: MiMo cộng tín hiệu từ teacher với tín hiệu kết quả. GLM chỉ dùng tín hiệu từ teacher, với $G=1$. Cả hai đều có phần hiệu chỉnh khi mô hình sinh dữ liệu và mô hình đang học lệch nhau.
[[/]]

Phải chăng vì một bên muốn gộp, một bên muốn phục hồi nên công thức khác nhau? Đó là một giả thuyết đáng thử. MiMo đã cung cấp một phần dữ kiện, vì Figure 6 có ba đường: chỉ ORM, chỉ OPD, và cả hai. CS1 sẽ chỉ ra từ ba đường ấy tính được gì và còn thiếu gì.

## 7.7 | Những chỗ báo cáo để trống

- **Cách trộn của MiMo:** giá trị $\alpha$, cách chuẩn hóa tín hiệu kết quả, kích thước nhóm, và việc hai tín hiệu có dùng chung câu trả lời hay không. Eq. 9 không nói những điều này.
- **Self và định tuyến:** bản chụp được đóng băng lúc nào, có lấy trung bình trượt (EMA) không, miền nào đi với checkpoint nào. Nếu bạn tự chọn một phương án để thử, hãy ghi rõ đó là lựa chọn của bạn.
- **Chưng cất của GLM:** §3.5 cho biết $G=1$, batch 1024 và xác suất teacher lấy từ hệ thống suy luận. Báo cáo cũng nhắc tới dự định đổi hệ thống sau này. Dự định thì ghi là dự định.
- **Bằng chứng:** có đường ablation chưa có nghĩa là đủ bốn ô, đủ dữ liệu từng câu hỏi, hay đủ số lần huấn luyện lặp lại.

Mỗi lần đọc báo cáo kỹ thuật, bạn nên viết ra danh sách những thứ cần có để **tái lập** kết quả, rồi khoanh những thứ còn thiếu. Đề tài nghiên cứu tiếp theo thường bắt đầu từ đúng những chỗ khoanh ấy.

## 7.8 | Nếu bạn tự làm thì nên bắt đầu thế nào

- Chạy OPD không thêm gì trước. Đo từng kỹ năng, cả mới lẫn cũ, rồi mới quyết định có cần thêm thành phần không.
- Nếu có tín hiệu kết quả đáng tin, thử vài giá trị $\alpha$ với cùng thang đo, cùng ngân sách và một bộ chấm độc lập. Chọn $\alpha$ "vừa phải" vì thấy người khác dùng là chưa đủ.
- Muốn dùng Self làm neo thì quyết định trước: chụp lúc nào, cập nhật ra sao, hỏi trên prompt nào. Nếu teacher luôn trùng với student hiện tại thì nó chẳng neo được gì.
- Chọn teacher bằng cách cho dạy thử. Điểm benchmark hay độ tự tin chỉ giúp bạn lập danh sách ứng viên.

[[36 anim]]
% scene=depgraph id=anim-mimo-2
.lens Đi ngược từ mô hình cuối về mô hình gốc. Tìm cạnh mà báo cáo còn thiếu thông tin.
[[/]]

## 7.9 | Tác giả nói, ta tính, ta đoán

Muốn lấp những chỗ trống ấy mà không tự lừa mình, khi ghi chép hãy dùng ba nhãn. Nhãn thứ nhất là điều **tác giả công bố**: MiMo §4.4 cộng tín hiệu teacher với tín hiệu kết quả, Table 7 cho điểm trước, teacher và sau; GLM-5 §3.5 chưng cất từ các giai đoạn trước, prompt lấy từ tập huấn luyện tương ứng, nhóm bằng 1 và batch 1024. Nhãn thứ hai là điều **ta tính được** từ các con số đó, ví dụ mức chênh giữa hai cột. Nhãn thứ ba là điều **ta đoán** về lý do. Lẫn nhãn thứ ba vào nhãn thứ nhất là lỗi hay gặp nhất.

Cũng đừng rơi vào lỗi ngược lại, bỏ qua dữ kiện có sẵn. Figure 6 của MiMo có ba đường: chỉ dùng ORM, MOPD không có phần thưởng kết quả, và MOPD kết hợp. Như vậy là có ablation thật, không chỉ hai điểm số cuối cùng. Ba đường vẫn chưa đủ để tính phần tương tác, và chưa cho biết mức dao động giữa các lần huấn luyện. [CS1](lesson:cs-ablation-design) phân tích kỹ ô còn thiếu này.

## 7.10 | Khi teacher và phần thưởng kéo ngược nhau

Eq. 9 cộng hai tín hiệu, vậy khi chúng cãi nhau thì ai thắng? Ta thử một ví dụ tính tay được. Tại một vị trí chỉ có hai lựa chọn A và B. Student đang phân vân: $p=(0{,}5;\,0{,}5)$. Teacher nghiêng về A: $q=(0{,}8;\,0{,}2)$. Phần thưởng lại đứng về phía B: $R=(0;\,1)$. Một logit $z$ điều khiển xác suất chọn A, nên tăng $z$ là nghiêng về A. Đây là số tự đặt, không lấy từ MiMo hay GLM.

Tín hiệu từ teacher cho A là $\log(0{,}8/0{,}5)=\log1{,}6$, cho B là $\log(0{,}2/0{,}5)=\log0{,}4$. Đạo hàm của $\log p(\text{A})$ theo $z$ là $0{,}5$, của $\log p(\text{B})$ là $-0{,}5$. Lấy kỳ vọng nghĩa là với mỗi lựa chọn, nhân xác suất với tín hiệu và với đạo hàm, rồi cộng lại. Teacher đẩy $z$ với lực $0{,}5\cdot0{,}5\log1{,}6-0{,}5\cdot0{,}5\log0{,}4=\tfrac14(\log1{,}6-\log0{,}4)=\tfrac{\ln4}{4}\approx0{,}346574$, tức về phía A; bạn đã gặp đúng cặp phân phối này ở KD2. Phần thưởng chỉ có mặt ở B, nên góp $0{,}5\cdot(-0{,}5)\cdot1=-\tfrac14$, tức về phía B.

Trộn hai tín hiệu theo Eq. 9, lực tổng là $\tfrac{\ln4}{4}-\tfrac{\alpha}{4}$. Với $\alpha=0$ ta có $+0{,}346574$, với $\alpha=1$ còn $+0{,}096574$, và với $\alpha=2$ thành $-0{,}153426$. Hướng học đổi hẳn khi $\alpha$ vượt qua $\ln4\approx1{,}386$. Một con số trông như chi tiết cấu hình lại quyết định student nghe ai. Nếu ORM chấm đúng thì đó là điều tốt. Nếu ORM chấm sai, bạn vừa bảo student bỏ qua một teacher đang đúng.

Vì thế, đừng chép $\alpha$ từ bài này sang bài khác. Chỉ cần tín hiệu kết quả được chia cho độ lệch chuẩn của nhóm, hoặc phần thưởng đổi thang, thì cùng một giá trị $\alpha$ đã có tác dụng khác. Cắt ngưỡng và mặt nạ còn làm tỉ lệ giữa hai tín hiệu thay đổi theo từng token. Ví dụ trên trừ đi phần thưởng trung bình tính chính xác; khi trung bình và độ lệch chuẩn phải ước lượng từ một nhóm nhỏ, phép suy ra sẽ khác. [PG3](lesson:pg-group-statistics), [GR1](lesson:gr-group-design) và [TM2](lesson:tm-selection-bias) đi vào từng trường hợp.

## 7.11 | Nhóm một câu: chưng cất được, GRPO thì không

$G=1$ trong GLM-5 trông như lỗi in nếu bạn còn nhớ GR1. Ở GRPO, điểm của một câu có ý nghĩa nhờ so với các câu khác trong nhóm: lấy phần thưởng trừ trung bình rồi chia cho độ lệch chuẩn. Nhóm chỉ có một câu thì trung bình chính là nó, hiệu bằng 0, độ lệch chuẩn cũng bằng 0, và chẳng còn tín hiệu nào. Chưng cất không cần so các câu với nhau, vì teacher đã cho sẵn một mốc ở từng token. RL với $G=1$ vẫn làm được nếu có baseline từ bên ngoài hoặc một critic, nhưng đó là một cách ước lượng khác.

Do vậy kích thước nhóm phải ghi kèm giai đoạn. GLM-5 dùng $G=1$ ở bước chưng cất, còn giai đoạn RL suy luận của họ có cấu hình riêng với $G=32$. Với MiMo, §4.4 chưa cho biết kích thước nhóm, baseline, hay việc hai tín hiệu có chung câu trả lời không. Chỗ nào chưa biết thì ghi là chưa biết, đừng mượn số của nhóm này điền cho nhóm kia.

## 7.12 | Ba vai khác nhau cùng mang tên KL

Đọc tiếp GLM-5, bạn có thể thấy hai câu tưởng như chọi nhau: §3.2 bỏ số hạng KL trong công thức RL suy luận, vậy mà §3.5 lại đầy những log của tỉ số xác suất. Chúng không mâu thuẫn, vì chữ KL đang chỉ ba việc khác nhau. Việc thứ nhất là *giữ gần*: phạt student nếu nó trôi xa một mô hình tham chiếu. Đây là thứ §3.2 bỏ đi. Việc thứ hai là *học theo*: kéo student về phía teacher. Đây là thứ §3.5 dùng. Việc thứ ba là *hiệu chỉnh*: bù cho chuyện mô hình sinh ra dữ liệu không trùng hẳn với mô hình đang học.

Khi tự cài đặt §3.5, bạn cần thêm một điều cẩn thận: xác suất teacher đến từ hệ thống suy luận, còn xác suất student đến từ hệ thống huấn luyện. Hai bên phải chấm cùng token, cùng phần chữ đứng trước, cùng mặt nạ và cùng bộ từ vựng, nếu không thì hiệu của hai log chẳng có nghĩa gì. [TM1](lesson:tm-policy-laws) tách rõ các vai của policy sinh dữ liệu, policy cũ và policy hiện tại. [KD4](lesson:kd-contracts) làm điều tương tự cho teacher, mô hình tham chiếu và bộ nhớ đệm.

:::far "Học theo" và "giữ gần" có khi là một phép toán
Trong ví dụ lý tưởng ở 7.10, lực tổng chính là gradient của $\alpha\,\mathbb E_p[R]-\mathrm{KL}(p\,\|\,q)$. Đó là bài toán của [HF3](lesson:hf-objective), với teacher $q$ ngồi vào ghế mô hình tham chiếu và $\beta=1/\alpha$. Nghiệm tối ưu vì thế tỉ lệ với $q\,e^{\alpha R}$. Lấy $\alpha=\ln4$: A nặng $0{,}8$, B nặng $0{,}2\times4=0{,}8$, chia đều $50/50$, đúng chỗ student đang đứng. Cho nên lực bằng $0$ ở đó. Hai vai chỉ khác nhau ở người ta đặt vào mẫu số.
:::

## 7.13 | Đọc hai dòng trong Table 7

Ở AIME 2025, student tăng từ 89,3 lên 94,1, một bước tiến lớn. So với teacher tốt nhất ở mức 93,9 thì nó chỉ hơn $0{,}2$ điểm. Ở BrowseComp, student tăng từ 42,5 lên 45,4 nhưng vẫn cách teacher 51,7 khá xa. Cùng là "có tiến bộ", hai dòng kể hai chuyện: một bên đã bắt kịp, một bên còn đang đuổi. Khi trích số, bạn nhớ nói rõ đang so với ai. [CS2](lesson:cs-benchmark-evidence) dạy kỹ phần đơn vị, làm tròn và cách chọn người thắng.

Còn câu hỏi "teacher điểm cao có dạy tốt không" thì cần một thí nghiệm khác: cùng student ban đầu, cùng phân phối prompt, cùng ngân sách và cùng cách tính tín hiệu, chỉ thay teacher. Sau đó đo trên những tình huống mà student thật sự gặp và chưa từng dùng để huấn luyện. [MR4](lesson:mr4) và [MI2](lesson:mi-teacher-complementarity) hướng dẫn cách chọn nhóm teacher và đánh giá độ tin cậy của từng người.

## 7.14 | Muốn nói "đã phục hồi" thì phải đo những gì?

Hãy lập một bảng: mỗi hàng là một checkpoint sau từng giai đoạn, thêm một hàng trước và một hàng sau bước phục hồi; mỗi cột là một kỹ năng, luôn đo bằng cùng bộ đề. Nhìn dọc một cột, bạn thấy kỹ năng ấy lên tới đỉnh lúc nào, tụt bao nhiêu và lấy lại được bao nhiêu. Checkpoint ở đỉnh là một teacher hợp lý, nhưng đỉnh cũ không phải là trần, cũng không hứa rằng student sẽ quay lại được đó. [MR8](lesson:mr8) phân biệt các cách đo độ quên. [MI3](lesson:mi-conditioning-composition) nhắc rằng hai kỹ năng tốt riêng lẻ chưa chắc phối hợp được với nhau.

Cuối cùng, gói mọi thứ vào một tấm thẻ để người khác làm lại được: phiên bản báo cáo, số công thức, phần nào đóng băng và phần nào đang học, bảng định tuyến, hệ thống chạy teacher, tập prompt, cách chia nhóm, $\alpha$, mặt nạ, cách lấy trung bình và ngân sách. Ô nào nguồn không cho biết thì ghi "chưa rõ", kèm các phương án bạn định thử. Ví dụ nhỏ ở mục 7.10 giúp bạn hiểu cách tính. Nó không thay được một lần tái lập thật.

[[56 code]]
.title Hai tín hiệu kéo ngược nhau
.prompt Tính tay lực đẩy của riêng teacher, rồi của riêng phần thưởng, sau đó cộng lại với $\alpha=0$, $1$ và $2$. Chạy mã để đối chiếu. Tiếp theo, thử nhân đôi phần thưởng và đoán xem giá trị $\alpha$ làm đổi hướng sẽ là bao nhiêu.
.explain Mã chỉ tính đạo hàm tại một vị trí có hai lựa chọn, với số tự đặt, không huấn luyện mô hình nào. Kết quả cho thấy lực tổng đi qua 0 ở $\alpha\approx1{,}386$. Thêm chuẩn hóa theo nhóm, cắt ngưỡng hay mặt nạ thì ngưỡng này sẽ khác.
[[/]]

[[57 summary]]
.items
- MiMo cộng tín hiệu từ teacher với tín hiệu kết quả qua hệ số $\alpha$. Figure 6 có ba đường ablation, Table 7 có điểm trước, teacher và sau cho từng benchmark.
- GLM-5 dùng checkpoint của các giai đoạn trước làm teacher ở bước cuối, với $G=1$ và batch 1024. Đó là cấu hình của riêng bước này.
- Nhãn Self chưa cho biết bản chụp được lấy lúc nào. Teacher đứng đầu một benchmark cũng chưa chắc là teacher dạy tốt nhất.
- Muốn nói thành phần nào có công, bạn cần thí nghiệm đủ ô (CS1). Muốn đọc đúng một bảng điểm, bạn cần để ý đơn vị, làm tròn và cách chọn người thắng (CS2).
[[/]]

[[58 reflist]]
[[/]]

[[59 quiz]]
.qs
Q: Bước chưng cất cuối của GLM-5 (§3.5) được thêm vào để làm gì?
A) Thay các giai đoạn RL trước đó bằng dữ liệu có nhãn sẵn
*B) Lấy lại kỹ năng đã mòn nhờ checkpoint các giai đoạn trước
C) Gộp kỹ năng của các teacher chuyên sâu đến từ nguồn ngoài
D) Giữ student ở gần mô hình tham chiếu như một khoản phạt KL
>A) Bước này không thay các giai đoạn RL mà chạy sau chúng. Student vẫn tự sinh câu trả lời, và teacher chấm từng token.
>C) Đó là mục tiêu của MiMo. Teacher của GLM-5 là chính checkpoint cuối của các giai đoạn RL trước, không phải mô hình bên ngoài.
>D) Khoản phạt KL để giữ gần là thứ §3.2 bỏ đi. Ở §3.5, log tỉ số xác suất dùng để kéo student về phía teacher.
E: Ba giai đoạn RL nối tiếp nhau, học cái sau dễ làm mòn cái trước, nên GLM-5 nhờ chính các checkpoint cũ dạy lại. Có phục hồi được thật hay không thì vẫn phải đo từng kỹ năng trước và sau.
S: 7.4

Q: Eq. 9 của MiMo chỉ viết chữ $\alpha$. Bạn muốn làm lại thí nghiệm thì nên làm gì với hệ số này?
A) Đặt $\alpha=1$ và ghi đó là cấu hình của bài báo
B) Mượn $\alpha$ của một bài khác dùng cùng công thức
*C) Tìm $\alpha$ và cách chuẩn hóa, thiếu thì ghi "chưa rõ"
D) Dùng $\alpha\approx1{,}386$, ngưỡng tính tay trong bài này
>A) Bài báo không cho giá trị này. Ghi $\alpha=1$ là cấu hình của bài báo là trộn điều bạn đoán vào điều tác giả công bố.
>B) Cùng một $\alpha$ có tác dụng khác khi phần thưởng đổi thang hay được chuẩn hóa khác. Con số của bài khác không mang sang được.
>D) $1{,}386$ là ngưỡng của một ví dụ với số tự đặt: student, teacher và phần thưởng đều do ta chọn. Nó không phải cấu hình của MiMo.
E: Phần §4.4 mà ta đọc không cho $\alpha$ hay cách chuẩn hóa hai số hạng. Cùng một $\alpha$ có tác dụng khác nhau khi thang phần thưởng hay cách chuẩn hóa đổi, nên điền bừa một con số là làm một thí nghiệm khác. Hãy ghi "chưa rõ" kèm phương án bạn định thử.
S: 7.7

Q: Nhãn Self trong Table 7 cho bạn biết chắc điều gì về lịch cập nhật của teacher này?
A) Nó là trung bình trượt (EMA) của student theo thời gian
B) Nó là bản chụp student lúc bắt đầu, đóng băng suốt
C) Nó luôn trùng với student hiện tại ở mỗi bước học
*D) Chưa biết gì; phải tìm trong công thức huấn luyện
>A) EMA là một khả năng, nhưng nhãn Self không nói vậy. Phần ta đọc cũng chưa ghi có lấy trung bình trượt hay không.
>B) Bản chụp ban đầu là một khả năng hợp lý, nhưng chữ Self không cho biết bản chụp được lấy lúc nào.
>C) Nhãn không nói như vậy. Hơn nữa, teacher luôn trùng student hiện tại thì chẳng neo được gì.
E: Bản chụp ban đầu, bản chụp mới nhất, EMA hay chính student hiện tại đều có thể gọi là Self, và tác dụng của chúng rất khác nhau. Nhãn chỉ nói một checkpoint của student đứng đầu ở dòng ấy.
S: 7.1

Q: Trong giai đoạn gộp, MiMo kết hợp tín hiệu từ teacher với gì, và bằng phép nào?
A) Với các teacher khác, lấy trung bình xác suất ở mỗi token
*B) Với tín hiệu kết quả từ ORM, cộng vào sau khi nhân $\alpha$
C) Với mô hình tham chiếu, để dựng lại một phân phối đích mới
D) Với điểm ORM của cả câu, nhân thẳng vào tín hiệu teacher
>A) MiMo định tuyến cứng: mỗi prompt chỉ một teacher chấm, chọn theo miền của prompt. Không có phép lấy trung bình giữa các teacher.
>C) Dựng đích mới từ teacher và mô hình tham chiếu là một ý khác, MR6 bàn tới. Eq. 9 giữ nguyên tín hiệu teacher và cộng thêm.
>D) Eq. 9 là phép cộng, không phải phép nhân. Nhân thì một câu được 0 điểm sẽ xóa luôn tín hiệu của teacher.
E: Eq. 9 viết $\hat A=\hat A^{\text{OPD}}+\alpha\hat A^{\text{ORM}}$. Phép cộng cho student một nguồn thông tin ngoài teacher, nhưng cũng mang theo sai sót của mô hình chấm.
S: 7.2

Q: Vì sao teacher có điểm benchmark cao nhất chưa chắc là teacher dạy tốt nhất?
A) Vì teacher điểm cao tốn nhiều GPU hơn khi chấm từng token
*B) Vì khi dạy, nó phải chấm những câu do student viết ra
C) Vì student sau chưng cất đã vượt teacher ở 8/12 dòng
D) Vì teacher điểm cao thường cho phân phối quá nhọn
>A) Chi phí là chuyện khác. Câu hỏi là teacher có giúp student học tốt không, và điểm tự làm bài không trả lời được điều đó.
>C) Student vượt teacher cho biết kết quả cuối, không cho biết teacher nào đã giúp. Table 7 không thử thay từng teacher.
>D) Phân phối nhọn hay không là một giả thuyết chưa được kiểm. Lý do chắc chắn hơn là việc dạy khác việc tự làm bài.
E: Benchmark đo teacher tự làm bài. Khi chưng cất, teacher phải cho xác suất hữu ích trên những đoạn dở dang của student. Muốn biết ai dạy tốt thì giữ nguyên student, dữ liệu, loss và ngân sách, rồi chỉ đổi teacher.
S: 7.3

Q: Vì sao bước chưng cất của GLM-5 chạy được với nhóm $G=1$, còn GRPO thì không?
*A) Teacher đã cho sẵn một mốc để so ở từng token
B) Độ lệch chuẩn của nhóm một câu được quy ước là 1
C) Một critic làm baseline thay cho trung bình nhóm
D) Batch 1024 bù lại cho việc mỗi nhóm có một câu
>B) Không có quy ước nào như vậy. Với một câu, hiệu so với trung bình nhóm đã bằng 0, nên chia cho gì cũng vẫn bằng 0.
>C) Hệ số cập nhật ở bước này là log tỉ số xác suất teacher trên student. Nó không cần critic hay baseline nào.
>D) Batch lớn chỉ gom nhiều prompt. Trong mỗi nhóm một câu, phần thưởng trừ trung bình nhóm vẫn bằng 0, nên batch không cứu được GRPO.
E: GRPO lấy phần thưởng trừ trung bình nhóm, nên nhóm một câu cho hiệu bằng 0. Chưng cất lấy log xác suất teacher trừ log xác suất student ở từng token, nên một câu duy nhất vẫn có tín hiệu.
S: 7.11
[[/]]
