@lesson cs-ablation-design | CS1 | Từ Case Study tới Component Effect: Factorial Ablations, Interaction, Budgets & Replication
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.summary.reflist.quiz
@title
Thành phần nào thật sự có công? Thiết kế ablation bốn ô
@short
Ablation bốn ô và tương tác
@lede
Một mô hình có thêm hai cải tiến và điểm tăng 15. Mỗi cải tiến góp bao nhiêu? Câu hỏi nghe đơn giản, nhưng nếu chỉ có điểm trước và điểm sau thì không ai trả lời được. Bài này chỉ bạn cần chạy thêm những gì.
@studio
- Một bạn hỏi: "Rốt cuộc phần thưởng kết quả giúp tăng 4 điểm hay 7 điểm?" Hãy giải thích vì sao cả hai con số đều đúng.
- Từ bốn điểm trung bình 50, 58, 54 và 65, tự tính tác dụng của từng thành phần trong mỗi hoàn cảnh, rồi tính phần tương tác bằng 3.
- Thiết kế một ablation cho OPD và phần thưởng kết quả: ô gốc làm gì trong thời gian huấn luyện, ngân sách đo bằng gì, chạy lặp mấy lần, và kết quả nào sẽ bác bỏ lời giải thích của bạn?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Đọc xong hai báo cáo hay, ta rất dễ kể một câu chuyện trơn tru về việc thành phần nào làm nên thành công. Bài này cho bạn công cụ để kiểm tra câu chuyện ấy: bốn ô thí nghiệm, một phép trừ, và vài câu hỏi về ngân sách.
.learn
- Tính tác dụng của một thành phần trong từng hoàn cảnh, và tính phần tương tác giữa hai thành phần.
- Nhận ra khi nào ba đường ablation vẫn còn thiếu ô thứ tư.
- Chọn ngân sách để so cho công bằng, và phân biệt so một bước cập nhật với so cả quá trình huấn luyện.
.pre Chương 7 về ba đường trong Figure 6; MI1 về việc giữ điểm từng miền; MC1 về cách so hai mô hình cho ít nhiễu.
.next CS2 về đọc bảng benchmark; MR9 và MR10 dùng lại cách thiết kế này cho cả một nghiên cứu.
[[/]]

## CS1.1 | Trước khi so sánh, bạn đang hỏi câu gì?

Ở chương trước ta gặp MiMo-V2-Flash, trộn OPD với phần thưởng kết quả (ORM), và GLM-5, chỉ dùng tín hiệu từ teacher ở bước chưng cất. Rất dễ buột miệng: "So hai bên là biết ORM có ích không." Nhưng hai hệ thống khác nhau từ mô hình gốc, dữ liệu, teacher, loss tới hạ tầng. Chênh lệch giữa chúng là của tất cả những thứ đó cộng lại.

Ngay cả khi chỉ có một hệ thống, câu "ORM có giúp không" cũng còn mơ hồ. Bạn muốn hỏi về chất lượng cuối cùng với một ngân sách cố định, về tốc độ đạt tới một mức điểm, hay về hướng của một bước cập nhật trên cùng một batch? Ba câu hỏi này có thể cho ba đáp án khác nhau mà không hề mâu thuẫn.

Vậy ta đặt tên cho rõ. Gọi $o$ là công tắc của teacher, tức phần OPD (bật là 1, tắt là 0), $r$ là công tắc của phần thưởng kết quả. $Y_{or}$ là điểm đánh giá trung bình của công thức huấn luyện ứng với hai công tắc đó, đo trên cùng bộ đề và cùng cách chấm. Chỉ số viết theo thứ tự teacher trước, phần thưởng sau, nên $Y_{10}$ là "có teacher, không phần thưởng". Đây là điểm cuối cùng mà bạn đã chọn từ trước, đừng nhầm với training loss hay advantage của một token.

Muốn đọc hiệu của hai ô thành "tác dụng của một thành phần", hai ô ấy phải thật sự chỉ khác nhau ở thành phần đó, và phải được chạy đủ số lần. Gọi thí nghiệm là "ablation" chưa làm cho nó có được những điều kiện này.

[[5 anim]]
% scene=factorial id=anim-cs-ablation-design-1
.lens Dừng lại khi mới thấy hai ô và thử đoán công thuộc về ai. Sau đó đổi kiểu tương tác để thấy cùng hai ô ấy có thể kể hai câu chuyện khác nhau.
[[/]]

[[6 conceptlab]]
% model=interaction id=cs-ablation-design-lab-1
.lens Kéo thanh $\delta$ và để ý: ba ô đầu đứng yên, chỉ ô "cả hai" thay đổi. Tính phần tương tác bằng tay rồi mới xem đáp án.
[[/]]

## CS1.2 | Bốn ô, và một thành phần có hai tác dụng

Hai công tắc có bốn tổ hợp. Thiết kế thử đủ cả bốn gọi là factorial $2\times2$. Giả sử bạn chạy đủ và được các điểm trung bình sau (số tự đặt): không bật gì $Y_{00}=50$, chỉ teacher $Y_{10}=58$, chỉ ORM $Y_{01}=54$, bật cả hai $Y_{11}=65$.

ORM giúp được bao nhiêu? Nếu chưa có teacher, nó nâng điểm từ 50 lên 54, tức 4 điểm. Nếu đã có teacher, nó nâng từ 58 lên 65, tức 7 điểm. Teacher cũng vậy: 8 điểm khi đứng một mình, 11 điểm khi có ORM. Vì thế câu "ORM tăng bao nhiêu" chỉ có nghĩa khi bạn nói thêm "trong hoàn cảnh nào". Viết thành công thức:

[[9 formula]]
% công thức (giữ nguyên): \Delta_{R|O=0}=Y_{01}-Y_{00},\quad\Delta_{R|O=1}=Y_{11}-Y_{10},\quad I=Y_{11}-Y_{10}-Y_{01}+Y_{00}.
.cap Hai số đầu là tác dụng của ORM khi chưa có và khi đã có teacher. Phần tương tác $I$ là hiệu của hai số đó.
[[/]]

Với số ở trên, $I=65-58-54+50=3$. Có một cách khác để thấy con số này. Nếu hai thành phần chỉ đơn giản cộng dồn, bạn sẽ chờ $50+8+4=62$. Kết quả thật là 65, dư ra 3 điểm nhờ hai thứ đi cùng nhau.

:::slow Vậy 15 điểm tăng thêm chia cho ai?
Đi từ 50 lên 65 có hai đường. Bật teacher trước: teacher được 8, ORM bật sau được 7. Bật ORM trước: ORM được 4, teacher bật sau được 11. Cả hai đường đều cộng thành 15, nhưng chia công khác nhau, và chỗ xê dịch đúng bằng 3 điểm tương tác. Ba điểm ấy cần cả hai công tắc cùng bật mới có, nên nó không thuộc riêng ai. Câu trả lời trung thực gồm ba con số: 8 cho riêng teacher, 4 cho riêng ORM, 3 cho việc đi cùng nhau.
:::

Bạn cũng hay gặp cách viết $Y_{or}=\beta_0+\beta_O\,o+\beta_R\,r+\beta_{OR}\,or$, với bốn hệ số lần lượt là 50, 8, 4 và 3. Các hệ số ấy đúng với cách mã hóa công tắc là 0 và 1. Phần mềm thống kê đôi khi mã hóa là $-1$ và $+1$, khi đó hệ số ra số khác và phải quy đổi trước khi đọc.

Đừng đọc quá tay con số 3. Nó cho biết trên thang điểm này, hai tác dụng không cộng thẳng vào nhau. Nó chưa giải thích vì sao, và cũng không nói rằng hai gradient lúc nào cũng cùng hướng. Đổi thang đo, chẳng hạn lấy log của điểm, thì phần tương tác có thể khác đi.

Chiều ngược lại cũng thế: $I=0$ trên điểm trung bình không có nghĩa là không miền nào có tương tác, vì một miền dư 5 và một miền thiếu 5 sẽ triệt tiêu nhau. Do đó hãy giữ điểm theo từng miền, như [MI1](lesson:mi-objectives) đã khuyên.

:::far Phần tương tác là một đạo hàm bậc hai
Coi điểm là hàm $Y(o,r)$ của hai núm vặn. $Y_{01}-Y_{00}$ là "đạo hàm" theo $r$ khi $o=0$, $Y_{11}-Y_{10}$ là đạo hàm ấy khi $o=1$, và $I$ là hiệu của chúng: đạo hàm theo $r$ đổi bao nhiêu khi vặn $o$. Đó là vai của phần tử *ngoài đường chéo* trong ma trận Hessian ở [CA2](lesson:ca-curvature). Ở đó, xem từng trục một thì bỏ sót hướng chéo. Ở đây cũng thế: bật từng thành phần riêng thì không bao giờ thấy $I$.
:::

## CS1.3 | Ba đường chưa phải là bốn ô

Chạy đủ bốn ô thì tốn, nên nhiều bài báo chỉ vẽ ba đường: chỉ ORM, chỉ OPD, và cả hai. Trông rất đầy đủ, nhưng đó là các ô 01, 10 và 11. Từ chúng bạn tính được hai hiệu, $Y_{11}-Y_{10}$ và $Y_{11}-Y_{01}$, miễn là ba lần chạy so được với nhau. Phần tương tác thì chưa tính được, vì còn thiếu $Y_{00}$.

Cách chữa cháy hay gặp là lấy điểm của mô hình gốc ở một bảng khác điền vào. Làm thế không ổn: ba ô kia đã được huấn luyện thêm một thời gian, còn mô hình gốc thì không. Hãy nói rõ ô gốc làm gì trong khoảng thời gian ấy. Nó giữ nguyên trọng số, tối ưu một loss phụ, hay chạy một baseline khác? Mỗi lựa chọn cho một ý nghĩa khác của chữ "tác dụng".

Figure 6 của MiMo là đúng trường hợp này: có ba đường chỉ ORM, MOPD không có phần thưởng, và MOPD kết hợp. Vậy nói báo cáo không có ablation là sai, mà nói nó đã tách trọn vẹn công của từng phần thì cũng quá lời. Muốn đi xa hơn, bạn cần biết dữ liệu, lịch huấn luyện, số seed, trọng số và ngân sách của từng đường. Còn so MiMo với GLM thì yếu hơn nữa, vì đó là hai công trình khác nhau. [Chương 7](lesson:mimo) đã tách phần tác giả công bố, phần ta tự tính và phần chưa rõ.

## CS1.4 | "Cùng ngân sách" là cùng cái gì?

Cùng số bước cập nhật nghe rất công bằng, cho tới khi bạn nhìn hóa đơn. Bản có OPD phải chạy thêm teacher. Bản có ORM phải trả cho mô hình chấm. Bản kết hợp trả cả hai. Giữ cho mọi loại chi phí bằng nhau cùng lúc thường là bất khả thi, nên bạn phải chọn một loại làm chuẩn rồi báo cáo các loại còn lại: số token sinh ra và được chấm, số lần gọi teacher và ORM, số bước cập nhật, thời gian thật. Nếu bạn bớt số prompt của bản đắt để cân tổng GPU-giờ, thì hai bản đã khác nhau cả về lượng dữ liệu. Chuyện đó chấp nhận được, miễn là bạn ghi rõ mình đang so hai công thức dưới cùng một chi phí.

Có nên cho mọi bản học trên cùng những câu trả lời không thì còn tùy câu hỏi. Nếu muốn so hướng gradient hay hành vi của optimizer, một kho câu trả lời đóng băng là lựa chọn rất tốt. Nếu muốn so cả quá trình huấn luyện on-policy, mỗi bản phải tự sinh dữ liệu bằng policy của mình, vì dữ liệu thay đổi theo policy cũng là một phần tác dụng của công thức. Bắt mọi bản học mãi trên câu trả lời của một bản duy nhất, bạn đã lặng lẽ đổi đề tài sang học off-policy, với đủ những rắc rối ở [R22](lesson:rl-offpolicy). Hai bản không cần có rollout giống hệt nhau. Cái cần giữ giống nhau là cách thu dữ liệu, tập prompt và phiên bản mã.

## CS1.5 | Chạy lặp ở tầng nào?

Bốn điểm 50, 58, 54, 65 ở trên được coi như chính xác tuyệt đối. Điểm thật thì dao động, và phải biết nó dao động vì cái gì. Bạn có một checkpoint và cho nó trả lời 1.000 lần. Con số 1.000 ấy cho biết checkpoint dao động ra sao khi sinh câu, chứ không cho biết nếu huấn luyện lại từ đầu thì điểm có còn như vậy không. Muốn biết điều sau, bạn phải huấn luyện lại nhiều lần độc lập. Ở KD10 bạn đã thấy SDPO rơi từ 6,70% xuống 2,53% khi đi từ một seed lên ba seed.

Có một mẹo để giảm nhiễu là cho các ô dùng chung mô hình ban đầu và chung seed. Đây là cách so theo cặp ở [MC1](lesson:mc-design), mang từ cấp câu hỏi lên cấp lần huấn luyện. Nó chỉ khớp được một phần: vừa khác nhau vài token, hai lần chạy sẽ rẽ sang hai hướng. Hãy lưu mã số của từng lần chạy và cách bạn ghép cặp chúng.

Mỗi ô một lần chạy thì ta không biết mức dao động của ô đó, vì chẳng có gì để so. Một cái bẫy tinh vi hơn: khớp mô hình bốn hệ số ở mục CS1.2 vào bốn điểm trung bình, lúc nào bạn cũng được một kết quả khớp hoàn hảo. Bốn ẩn, bốn số, không còn dư ra gì để ước lượng nhiễu. Khớp hoàn hảo ở đây chỉ là đại số. Bạn vẫn có thể tính sai số từ các câu hỏi trong bộ đề, nhưng sai số đó trả lời câu "nếu đổi bộ đề thì sao", chưa trả lời câu "nếu huấn luyện lại thì sao". [MR9](lesson:mr9) phân biệt hai loại sai số này.

## CS1.6 | Biến lời giải thích thành điều có thể sai

Giả sử ablation cho thấy ORM giúp tăng điểm. Bốn ô nói *bao nhiêu*, chưa nói *vì sao*, và mỗi "vì sao" cần một phép thử riêng:

- "ORM sửa lỗi của teacher": lấy những câu teacher trả lời sai (đã kiểm chứng độc lập) xem student có khá lên không, rồi nhìn cả những câu teacher đúng xem student có tệ đi không.
- "Bản chụp Self chống trôi": thay nó bằng một cái neo khác, trên cùng những prompt và cùng lịch huấn luyện.
- "Checkpoint cũ giúp phục hồi": đo từng kỹ năng trước và sau, bên cạnh hai baseline là không cập nhật gì và chỉ ôn lại dữ liệu cũ.

Điểm trung bình toàn bộ bộ đề tăng lên thì phù hợp với cả ba lời giải thích, nên nó không chọn được cái nào.

Hãy chọn trước những hiệu số bạn sẽ báo cáo, trước khi nhìn vào bộ kiểm tra cuối. Ghi lại cả chi phí dò siêu tham số, quy tắc chọn checkpoint và những bản chạy thất bại. Nếu một thành phần giúp miền này mà hại miền kia, hãy viết đúng như vậy, đừng đổi trọng số gộp sau khi đã thấy kết quả để có một con số đẹp.

[[24 code]]
.title CS1 · Bốn ô và phần tương tác
.prompt Tính tay bốn tác dụng, phần tương tác và mức điểm nếu chỉ cộng dồn. Sau đó sửa $Y_{11}$ thành 62 rồi thành 60, và đoán trước phần tương tác sẽ ra sao. Dấu âm nghĩa là gì?
.explain Mã nhận bốn điểm trung bình tự đặt rồi làm các phép trừ trong mục CS1.2, và từ chối chạy nếu thiếu ô. Kết quả là 4 và 7 cho ORM, 8 và 11 cho OPD, tương tác 3, mức cộng dồn 62. Bốn con số này chưa cho biết điểm dao động bao nhiêu giữa các lần huấn luyện.
[[/]]

## CS1.7 | Chọn kết quả đẹp nhất sau khi đã nhìn

Còn một cách tự lừa mình rất phổ biến. Bạn chạy đúng thiết kế, đo trên hai mươi miền, rồi thấy tương tác lớn nhất ở miền thứ mười ba và viết cả bài về nó. Phép tính cho miền ấy vẫn đúng. Nhưng một con số được chọn vì nó lớn nhất trong hai mươi con số thì thường cao hơn sự thật, và phải được đọc khác với một con số bạn đã hẹn trước. Nhóm tiếng Lào ở KD9 cũng cần viết quy tắc chọn trước khi nhìn điểm vì đúng lý do ấy.

Vì vậy hãy ghi trước hiệu số chính, mức chênh bao nhiêu mới đáng kể trong thực tế, kỹ năng cũ được phép tụt tới đâu, và lịch sử những gì bạn đã nhìn. [SY2](lesson:sy-selection-validity) chỉ cách tách giai đoạn khám phá khỏi giai đoạn xác nhận độc lập. [SY1](lesson:sy-retention-evidence) chỉ cách đặt tiêu chí thành công có biên. Cả hai đều cần tới điều bạn vừa học: so sánh có cùng ngân sách, để không nhầm tác dụng của cả công thức thành tác dụng của một thành phần.

[[27 summary]]
.items
- Hai hệ thống khác nhau nhiều chỗ thì chênh lệch điểm là của tất cả những chỗ đó. Muốn tách công, cần các ô chỉ khác nhau một thành phần.
- Một thành phần có thể có tác dụng khác nhau tùy hoàn cảnh. Phần tương tác đo sự khác nhau đó, trên đúng thang điểm bạn đã chọn.
- Trước khi tin một ablation, hãy hỏi: ô gốc làm gì, ngân sách tính theo cái gì, và có bao nhiêu lần huấn luyện độc lập.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Cho $Y_{00}=50$, $Y_{10}=58$, $Y_{01}=54$, $Y_{11}=65$ (chỉ số đầu là OPD, chỉ số sau là ORM). Khi đã có OPD, thêm ORM được bao nhiêu điểm?
A) 4
*B) 7
C) 8
D) 15
E: Giữ OPD bật và chỉ đổi ORM: $Y_{11}-Y_{10}=65-58=7$. Số 4 là tác dụng khi chưa có OPD.

Q: Với bốn điểm ấy, phần tương tác $I=Y_{11}-Y_{10}-Y_{01}+Y_{00}$ bằng bao nhiêu?
A) 0
B) 7
C) 15
*D) 3
E: $65-58-54+50=3$. Cũng chính là $7-4$: ORM giúp thêm được 3 điểm nhờ có OPD đi cùng.

Q: Một bài báo chỉ có ba ô 01, 10 và 11. Bạn tính được phần tương tác chưa?
*A) Chưa, còn thiếu một ô $Y_{00}$ so được với ba ô kia
B) Được, chỉ cần đếm số benchmark thắng
C) Được, nếu ba ô dùng cùng một tên mô hình
D) Được, lấy điểm mô hình gốc ở một bảng khác là xong
E: Ô gốc phải có cùng ngân sách và cùng cách đo. Điểm mô hình gốc ở bảng khác thường chưa trải qua khoảng thời gian huấn luyện tương ứng.

Q: So một bước cập nhật trên dữ liệu đóng băng, và so cả quá trình huấn luyện on-policy. Hai cách này có trả lời cùng một câu hỏi không?
A) Có, vì cả hai cùng đo một loss trên cùng mô hình
B) Có, chỉ khác nhau ở seed
*C) Không, ở cách sau dữ liệu đổi theo policy
D) Có, nếu hai bên dùng cùng $\alpha$
E: Trong huấn luyện on-policy, công thức khác nhau dẫn tới dữ liệu khác nhau. Đóng băng dữ liệu là đã bỏ phần tác dụng đó ra ngoài.

Q: Mỗi ô chỉ chạy một lần, rồi bạn khớp mô hình bốn hệ số và thấy khớp hoàn hảo. Bạn biết được mức dao động giữa các lần huấn luyện chưa?
A) Rồi, khớp hoàn hảo nghĩa là không có dao động
*B) Chưa, không còn dư dữ kiện nào để đo nhiễu
C) Rồi, miễn là mỗi câu trả lời đủ dài
D) Rồi, vì đã có đủ bốn ô
E: Bốn ẩn với bốn dữ kiện lúc nào cũng khớp. Muốn biết dao động, bạn phải huấn luyện lặp lại.

Q: OPD và bản kết hợp chạy cùng số bước cập nhật. Tổng chi phí tính toán có bằng nhau không?
A) Có, vì số lượt lan truyền ngược bằng nhau
B) Có, nếu cùng batch size
C) Có, nếu cùng student
*D) Chưa chắc, mỗi bước có thể nặng nhẹ khác nhau
E: Bước cập nhật chỉ là một khoản, bên cạnh teacher, mô hình chấm và số token sinh ra. Chọn một loại ngân sách làm chuẩn, rồi báo cáo những khoản còn lại để người đọc tự đánh giá.
[[/]]
