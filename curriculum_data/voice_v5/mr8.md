@lesson mr8 | MR8 | MR8 · Continual Learning và Capability Retention
@sig meaning.h3.p.mathdeep.code.anim.conceptlab.h3.ol.reflist.h3.p.p.p.p.p.p.p.h3.p.p.h3.p.reflist.p.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.h3.p.h3.p.quiz.h3.p.summary
@title
Học điều mới mà không quên điều cũ
@short
Quên và giữ kỹ năng cũ
@lede
Student học toán xong thì học code, học code xong thì học làm theo chỉ dẫn. Đến cuối, nó còn làm toán được như hồi mới học không? Muốn trả lời, ta phải biết đo sự quên cho đúng.
@studio
- Cùng một checkpoint đóng băng mà điểm bỗng giảm. Hãy giải thích cho một người bạn ba khả năng: mô hình quên, thước đo đã đổi, và bộ đọc đáp án lúc triển khai bị hỏng. Làm sao phân biệt?
- Vẽ một dòng thời gian ghi phiên bản của prompt, trạng thái và nhãn teacher. Dùng nó để chỉ ra vì sao ôn lại đúng những prompt cũ vẫn có thể là học theo một mục tiêu khác.
- Lập kế hoạch đánh giá việc học nối tiếp: mức cần đạt cho kỹ năng mới, mức tụt cho phép ở kỹ năng cũ, một đối chứng không cập nhật, các trạng thái hiếm, và chi phí ôn lại.
@body

[[0 meaning]]
.why Người ta kỳ vọng dạy student bằng nhiều teacher sẽ giảm cảnh "được cái này mất cái kia". Nhưng giảm không có nghĩa là miễn nhiễm. Bài này dạy bạn lập bảng theo dõi từng kỹ năng qua nhiều thứ tự học và nhiều cách huấn luyện, để thấy sự quên khi nó xảy ra.
.learn
- Tính mức quên và mức ảnh hưởng ngược từ bảng điểm theo giai đoạn.
- So học lần lượt, học có ôn lại, học xen kẽ và MOPD.
- Thiết kế thí nghiệm không lẫn ảnh hưởng của thứ tự học với ảnh hưởng của cách giao teacher.
.pre B3 về học thật và học thuộc, U7 về lý do RL quên ít hơn SFT, O1 về những chỗ dữ liệu không phủ tới, MR3 đến MR6 về ngân sách, teacher, bước cập nhật và loại đích. OV6 về lấy lại kỹ năng từ checkpoint cũ.
.next MR9 dạy cách hỏi vặn từng con số trong bảng này, MR10 biến một miền đứng yên thành thí nghiệm.
[[/]]

## MR8.1 | Vừa học được cái mới, vừa giữ được cái cũ

Ai từng học hai ngoại ngữ liền nhau đều biết cảm giác này: tiếng mới vào thì tiếng cũ mòn đi. Mô hình cũng phải cân bằng giữa **dẻo** (học được cái mới) và **ổn định** (giữ được cái cũ). Với toán, code, làm theo chỉ dẫn và agent cùng nằm trong một bộ tham số, điểm trung bình có thể đẹp trong khi một kỹ năng đang sụp. Vì vậy ta theo dõi vài con số cùng lúc: điểm tốt nhất từng đạt, điểm cuối cùng, ảnh hưởng ngược lên việc cũ, điểm của miền yếu nhất, và diện tích dưới đường học. Con số đầu tiên cần định nghĩa cẩn thận là *mức quên*. Ở [NE3](lesson:ne-stage-selection), bạn đã đo nó cho từng kỹ năng qua ba công đoạn: đỉnh từng đạt trừ điểm hiện tại. Ở đây ta lấy trung bình của nó trên mọi nhiệm vụ cũ:

[[3 mathdeep]]
% công thức (giữ nguyên): F=\frac1{D-1}\sum_{d=1}^{D-1}\left(\max_{d\le t\le D}R_{t,d}-R_{D,d}\right),\qquad D>1.
.name Mức quên trung bình, đo từ đỉnh tới cuối
.read
- R_{t,d} :: Điểm của nhiệm vụ $d$ sau khi học xong giai đoạn $t$.
- \max_t R_{t,d} :: Điểm cao nhất của nhiệm vụ $d$, tính từ lúc nó được học ($t=d$) tới giai đoạn cuối $D$.
- R_{D,d} :: Điểm của nhiệm vụ $d$ ở cuối cùng.
.whole Với mỗi nhiệm vụ cũ, lấy đỉnh trừ điểm cuối, rồi tính trung bình. Mốc ở đây là *đỉnh*, khác với điểm đo ngay sau khi học, nên con số này không phải là ảnh hưởng ngược đổi dấu. Cần $D>1$, điểm càng cao càng tốt, và nói rõ thứ tự học.
.intuition Điểm trung bình của mọi nhiệm vụ có thể tăng trong khi một nhiệm vụ đã rơi rất xa khỏi đỉnh của nó.
.origin Nghiên cứu về học nối tiếp đã bàn nhiều về cân bằng ổn định và dẻo. MOPD là một cách có thể giúp, và có giúp thật hay không thì phải thử.
[[/]]

[[4 code]]
.title Tính mức quên từ bảng điểm
.prompt Mỗi hàng là một giai đoạn học, mỗi cột là một nhiệm vụ, ô trống là nhiệm vụ chưa học tới. Trước khi chạy, tự tìm đỉnh của cột 1 và cột 2 rồi trừ đi điểm cuối. Miền nào yếu nhất ở cuối?
.explain Hai nhiệm vụ đầu quên $0{,}19$ và $0{,}04$, trung bình $0{,}115$, và miền yếu nhất còn $0{,}61$. Bảng này chỉ có một thứ tự học và một lần chạy. Muốn kết luận về phương pháp, bạn cần thêm nhiều seed và nhiều thứ tự.
[[/]]

[[5 anim]]
% scene=forget id=anim-mr8-1
.lens Nhìn dấu ghi lại đỉnh của môn toán. Điểm cuối vẫn cao hơn lúc ban đầu, vậy mà đã quên mất bao nhiêu?
[[/]]

[[6 conceptlab]]
% model=retention id=mr8-lab-1
.lens Kéo trọng số dành cho việc mới từ 0 lên 1. Việc cũ bắt đầu trả giá từ lúc nào, và giá ấy tăng nhanh ra sao?
[[/]]

## MR8.2 | Năm nhánh để biết công thuộc về ai

Giả sử MOPD giữ kỹ năng cũ tốt hơn. Nhờ có nhiều teacher, nhờ dữ liệu được trộn đều, hay nhờ thứ tự học may mắn? Ta cần các nhánh đủ gần nhau để tách từng lý do:

1. Học lần lượt từng chuyên môn, mỗi giai đoạn cùng tổng chi phí tính toán.
2. Học lần lượt, có ôn lại một tập dữ liệu cũ cố định.
3. Học xen kẽ các nhiệm vụ, lịch lấy mẫu cân bằng.
4. MOPD giao theo miền và $\Delta$-MOPD, chạy cả hai thứ tự giai đoạn.
5. Với mọi nhánh, báo điểm miền yếu nhất, mức giữ kỹ năng, và đường đánh đổi giữa chất lượng và chi phí.

[[9 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## MR8.3 | Đọc một bảng điểm như đọc bệnh án

Student học lần lượt A, B rồi C. Sau mỗi giai đoạn, ta kiểm tra lại mọi thứ nó đã học và ghi thành bảng: mỗi hàng một checkpoint, mỗi cột một nhiệm vụ. Một con số duy nhất ở cuối giống như chỉ xem nhiệt độ lúc ra viện: bạn không biết A bắt đầu tụt từ khi nào, hay B đã từng tốt tới đâu. Mức quên của A là đỉnh từng đạt sau khi học A, trừ điểm A ở cuối. Hãy ghi rõ được tìm đỉnh ở những mốc nào. Nếu bạn dò đỉnh trên tập test hết lần này tới lần khác, chính việc dò ấy làm con số bị lệch: số lớn nhất trong nhiều lần đo nhiễu thường cao hơn thực lực, đúng "lời nguyền của người thắng" ở [SY2](lesson:sy-selection-validity).

Đọc bảng trong đoạn mã, tính theo điểm phần trăm. A đạt 80 sau giai đoạn đầu, còn 73 sau khi học B, còn 61 sau khi học C. Vậy A quên $80-61=19$ điểm. B đạt 76, cuối cùng còn 72, quên 4 điểm. Trung bình là $(19+4)/2=11{,}5$ điểm, và điểm thấp nhất ở cuối là 61. Bây giờ thêm một chi tiết: trước khi học gì, student chỉ được 40 ở A. Vậy 61 vẫn là tiến bộ. *Đã quên* và *vẫn giỏi hơn lúc đầu* cùng đúng một lúc. Báo cáo chỉ khoe mức tăng so với ban đầu sẽ giấu mất 19 điểm kia.

Cách chống quên quen thuộc nhất là ôn lại (replay): trộn dữ liệu cũ vào khi học cái mới. Một cách khác là thêm loss giữ student gần phân phối của mô hình cũ hoặc teacher cũ. Cả hai đều phải chọn prompt nào để ôn. Nếu chỉ ôn vài câu dễ, KL nhỏ ở mấy câu ấy chẳng nói gì về cả miền rộng. Kho ôn tập giống bộ dữ liệu của offline RL ở [O1](lesson:orl-intro): nó im lặng ở những chỗ nó không phủ, còn mô hình thì vẫn đổi ở đó.

Có khi dữ liệu cũ không giữ được, vì chi phí hoặc vì quyền truy cập. Hãy nói rõ bạn đang ôn bằng dữ liệu thật, dữ liệu tổng hợp, hay chỉ còn teacher cũ để hỏi. Đó là ba bài toán khác nhau.

MOPD có thêm một thứ quý: kho checkpoint teacher. Nhưng có teacher trong kho chưa đủ. Nếu suốt giai đoạn C bạn không hỏi teacher A lần nào, tham số dùng chung vẫn bị đẩy đi và student vẫn quên A. Còn nếu bạn hỏi A bằng những câu của miền C, câu trả lời có thể chẳng đụng tới kỹ năng cần giữ. Chọn prompt nào, hỏi ai, dựng đích ra sao: ba quyết định ấy cộng lại mới cho biết vùng nào được neo giữ. Thêm chính student cũ vào danh sách teacher cũng vậy, nó là một thiết kế cần đo, chưa phải tấm bảo hiểm.

Vì sao điểm trung bình hay đánh lừa ta? Phương pháp X đạt 90, 90 và 30, trung bình 70. Phương pháp Y đạt 68 ở cả ba, trung bình 68. X thắng về trung bình, nhưng nếu nhiệm vụ thứ ba là bắt buộc thì bạn sẽ chọn Y. Hãy báo cả trung bình, điểm miền yếu nhất và từng cột, rồi để người đọc tự cân nhắc. Khi các điểm có thang đo khác nhau, đừng cộng thẳng. Chọn một cách chuẩn hóa, công khai nó, và đừng đổi trọng số sau khi đã nhìn kết quả.

Còn một thứ nữa không hiện trong bảng là thứ tự học. Ít nhất hãy chạy A→B→C và C→B→A, cùng ngân sách mỗi miền, cùng các bản teacher, cùng cách chọn checkpoint. Thêm nhánh học xen kẽ để tách ảnh hưởng của lịch học khỏi ảnh hưởng của loại đích. Nếu một phương pháp chỉ thắng ở một thứ tự, coi chừng nó chỉ đang hưởng lợi từ miền học sau cùng. Cũng đánh giá lại một mô hình không hề cập nhật để biết riêng phép đo dao động bao nhiêu.

Khi tính sai số, dùng bootstrap theo cặp trên các prompt khi so hai checkpoint, và nhiều seed huấn luyện để biết việc học dao động ra sao. Đó là hai nguồn bất định riêng, đừng nhét chung vào một thanh sai số.

Trong thực tế, hãy chốt trước ba thứ: kỹ năng nào bắt buộc phải giữ, cho phép tụt bao nhiêu, và ôn lại tốn tối đa bao nhiêu. Khi huấn luyện, dùng một tập validation nhỏ để chọn lịch và điểm dừng. Chỉ mở tập test khi công thức huấn luyện đã khóa. Nếu KL trên prompt mới đi cùng với mức quên, nó có thể làm chuông báo động rẻ tiền, nhưng vẫn phải định kỳ kiểm tra lại việc cũ. Và khi viết kết luận, hãy nói đúng phần đã đo: các kỹ năng này được giữ, theo quy trình này.

## MR8.4 | Một ví dụ cố tình không thể giữ cả hai

Để nhìn sự quên ở dạng trần trụi nhất, ta thu nhỏ mô hình còn đúng một tham số $\theta$. Miền A có logit $\theta$, miền B có logit $-\theta$. A càng dễ thành công thì B càng khó, hai xác suất luôn cộng lại bằng 1. Trong dự án mẫu ở MR10, ta học A trước: xác suất thành công của A lên khoảng $0{,}79$. Rồi học B: B lên $0{,}69$, còn A rơi xuống $0{,}31$. Nếu lúc học B vẫn dành 25% để ôn A, kết quả là khoảng $0{,}45$ cho A và $0{,}55$ cho B. Ôn lại giữ được một phần A, và B phải trả giá. [MT3](lesson:mt-continuation-retention) đã vẽ cùng một cảnh bằng hai parabol trên một tham số, với phần dữ liệu cũ là lực kéo ngược lại. Ví dụ này được dựng cho hai miền giành nhau một tham số. Mô hình thật rộng hơn nhiều, nên đừng đọc nó như bằng chứng rằng MOPD luôn phải quên như thế.

Khi chuyển sang mô hình thật, bảng cần có là checkpoint nhân với miền, kèm một đối chứng không cập nhật, các lịch học một miền và học xen kẽ, và nhánh ôn lại, tất cả cùng ngân sách. Ghi cả những miền mà ôn lại làm tệ đi. Cũng để riêng ba loại số: xác suất tính từ ví dụ nhỏ, số câu đúng đếm được trên mô hình thật, và khoảng bất định từ bootstrap. Một xác suất ra từ hàm sigmoid không phải là độ chính xác trên benchmark.

## MR8.5 | Nghe Nathan Lambert bàn về regularization

Vì sao SFT hay làm mô hình quên, còn RL thì có vẻ ít hơn? U7 trả lời bằng khoảng cách KL: RL thường tìm được lời giải nằm gần mô hình gốc hơn. Bài giảng dưới đây bàn thêm về câu này. Trước khi xem, hãy thử viết ra dự đoán của bạn.

[[23 reflist]]
% khối giữ nguyên, không sửa
[[/]]

**Khi xem, để ý:** các giả thuyết về regularization và việc giữ kỹ năng, rồi nghĩ cách kiểm tra từng cái. **Tự kiểm tra:** muốn so mức quên sau SFT với sau RL, bạn sẽ giữ cố định những gì?

## MR8.6 | Ít ngã hơn hay đứng dậy giỏi hơn?

Bảng checkpoint nhân với miền vẫn có thể giấu một kiểu quên, vì mỗi ô gộp hai khả năng khác nhau. Một agent trước đây hay mở nhầm thư mục nhưng biết quay lại. Sau đợt huấn luyện mới, nó hiếm khi mở nhầm, và điểm trung bình tăng. Tuy nhiên, nếu lỡ mở nhầm, nó lại không biết quay lại nữa. Điểm chung không cho bạn thấy điều đó. Hãy giữ một bộ kiểm tra gồm sẵn những tình huống đã lỡ sai, bên cạnh việc chạy thử như khi triển khai. Bộ đầu đo khả năng gỡ lỗi, bộ sau đo cả hai thứ trộn lại.

Còn một cái bẫy trong kho ôn tập. Khi teacher được cập nhật mà nhãn cũ vẫn nằm trong kho, bạn đang dạy theo hai người thầy. Ghi phiên bản teacher cho từng dòng. Khi điểm tụt, hãy tách ba nguyên nhân: nhãn đổi, trạng thái không được ghé tới, hay mô hình hết sức chứa. [OD2](lesson:od-state-coverage) có một bảng tính xem mỗi nhóm trạng thái chiếm bao nhiêu ảnh hưởng giữa dữ liệu mới và dữ liệu ôn.

## MR8.7 | Giữ gần ai, và giữ ở đâu?

"Giữ student gần mô hình cũ" nghe rõ ràng cho tới khi bạn hỏi: cũ là bản nào? Có thể là bản khởi đầu đóng băng, bản của giai đoạn trước, bản trung bình động (EMA), hoặc chính bản đang học. Mục 6.5 đã gặp bốn kiểu này khi teacher là chính student, và chúng hành xử khác nhau. EMA đi theo student nên sau nhiều bước có thể đã rời xa điểm khởi đầu. Còn neo vào chính bản đang học thì hai bên luôn trùng nhau, chẳng tạo ra lực kéo nào. Vậy trước khi gọi một teacher là "neo", hãy chốt ba điều: giữ ở miền và trạng thái nào, điểm neo được cập nhật theo lịch nào, cho phép tụt bao nhiêu.

Cũng đừng lẫn giữ kỹ năng với ghép kỹ năng. Làm tốt từng việc cũ chưa cho biết student có làm được việc cần cả hai kỹ năng cùng lúc hay không. [MI3](lesson:mi-conditioning-composition) tách các ô kỹ năng đơn khỏi những tổ hợp chưa từng thấy. Nếu muốn khẳng định cả hai, hãy báo cả bảng checkpoint theo miền lẫn bộ nhiệm vụ ghép.

## MR8.8 | Tăng 10 điểm mà vẫn quên 10 điểm

Một nhiệm vụ đạt 70 ngay sau khi học, sau đó nhích lên 90, cuối cùng dừng ở 80. Nó có bị quên không? Còn tùy mốc bạn chọn. **Ảnh hưởng ngược** (backward transfer, BWT) lấy điểm ngay sau khi học làm mốc: $80-70=+10$, tức là học thêm việc khác lại giúp nó. **Mức quên** lấy đỉnh làm mốc: $90-80=10$. Hai con số không cãi nhau, chúng đo hai quãng đường khác nhau. Lấy trung bình trên các nhiệm vụ cũ, với $D>1$:

$$\mathrm{BWT}=\frac{1}{D-1}\sum_{d<D}\left(R_{D,d}-R_{d,d}\right)$$

Có cả chiều ngược lại: học việc trước có giúp việc *chưa học* không? Đó là ảnh hưởng xuôi (forward transfer). Với $R_{0,d}$ là điểm trước khi học gì, một quy ước là lấy trung bình của $R_{d-1,d}-R_{0,d}$ qua $d=2,\dots,D$. Nghĩa là chấm nhiệm vụ $d$ ngay trước khi tới lượt nó. Khi $D=1$, các trung bình chia cho $D-1$ không xác định; cộng một số nhỏ vào mẫu để ra con số cho đẹp là tự lừa mình. Các điểm $R$ cũng phải đến từ việc đo thật.

Quy ước cho hai đại lượng này lấy từ [GEM §2](https://arxiv.org/html/1706.08840v6#S2), tính trên cùng bảng điểm theo giai đoạn. Mức quên từ đỉnh thì được định nghĩa riêng trong bài này. Khi viết báo cáo, luôn ghi mốc để người đọc không nhầm hai thứ.

## MR8.9 | Muốn đo phục hồi, hãy xuất phát cùng một vạch

Hai phương pháp phục hồi kỹ năng đua nhau. Phương pháp thứ nhất xuất phát từ mô hình sau SFT, phương pháp thứ hai từ mô hình sau RL. Ai về trước cũng chẳng nói lên điều gì, vì vạch xuất phát đã khác. Mọi nhánh cần bắt đầu từ **cùng một checkpoint** sau giai đoạn chuyên môn hóa. Lưu bảng điểm trước và sau, ghi rõ kho teacher và tập prompt. Rồi so với đối thủ hợp lý, cùng ngân sách: không cập nhật gì, ôn lại dữ liệu trộn, hoặc dùng một điểm neo.

[Chương 7](lesson:mimo) kể hai trường hợp MiMo và GLM. Hãy đọc chúng như hai câu chuyện riêng, vì hai hệ thống không được dựng để làm hai nhánh của một thí nghiệm. Và phục hồi từng miền chưa cho biết student có ghép được các kỹ năng theo cách mới không, điều [MI3](lesson:mi-conditioning-composition) đã phân tích.

## MR8.10 | Chạm ngưỡng một lần đã tính là xong chưa?

Đặt mục tiêu 80 điểm. Ở mức chi phí 0, 10, 20, 30, điểm đo được là 70, 81, 79, 83. Lần đầu chạm ngưỡng là ở chi phí 10. Nhưng ngay sau đó điểm tụt xuống 79. Nếu đòi hai lần đo liên tiếp đều đạt, thì tới chi phí 30 vẫn chưa có. Cú nhảy đầu có thể chỉ là nhiễu. Bạn chọn quy tắc nào cũng được, miễn là chọn **trước** khi nhìn đường cong. Quy tắc ấy cũng chưa cho bạn khoảng tin cậy; phần dao động của phép đo và của việc huấn luyện vẫn phải tính riêng.

Khi có hai yêu cầu, chẳng hạn toán $\ge90$ và làm theo chỉ dẫn $\ge80$, cả hai phải đạt tại **cùng một checkpoint**, với cùng ngân sách sinh chữ và cùng tập câu hỏi. Từng teacher riêng đạt được mỗi mức không có nghĩa là một student đạt được cả hai. [NE1](lesson:ne-efficiency) giải thích cách xử lý những lần chạy chưa tới đích và các cách tính chi phí. [Chương 8](lesson:nemotron) báo kết quả thành nhiều cột, nên một kỹ năng tụt xuống không bị điểm trung bình che đi.

## MR8.11 | Mô hình quên, hay cái cân bị chỉnh?

Checkpoint không đổi một bit nào mà điểm giảm 5 điểm. Trước khi than rằng mô hình quên, hãy xem lại cái cân: mẫu prompt, bộ đọc đáp án, hay phiên bản bộ kiểm tra có vừa đổi không? Có cả trường hợp ngược lại. Cái cân giữ nguyên, còn mô hình đổi cách trình bày nên bị chấm sai dù nội dung vẫn đúng. Nếu hệ thống của bạn cần đúng định dạng ấy để chạy, đây vẫn là một lỗi thật khi triển khai. Vậy câu cần hỏi là bạn muốn đo năng lực bên trong hay hành vi mà người dùng nhận được.

Để tách hai chuyện, hãy giữ một checkpoint đóng băng và cho nó chạy qua đúng quy trình đánh giá mỗi lần, cùng với một bộ mẫu thử có đánh phiên bản. Nếu điểm của bản đóng băng cũng đổi, cái cân đã đổi. So đầu ra trước và sau, đếm số lần đọc đáp án thất bại, và cho người đọc thử nội dung. Nếu bạn sửa bộ đọc sau khi đã xem kết quả test, hãy ghi lại việc đó. Với teacher cũng vậy: lưu phiên bản nhãn, vì ôn lại prompt cũ bằng teacher mới là học theo một người thầy khác.

## MR8.12 | Ôn đủ nhiều chưa chắc đã ôn đúng chỗ

Bạn dành 25% dữ liệu để ôn miền cũ. Nghe chắc chắn. Nhưng trong 25% ấy có những đoạn student tự viết sai không? Có các chuỗi dài, có những lần công cụ hỏng hiếm hoi không? Đúng miền chưa có nghĩa là đúng trạng thái. Với mỗi mẫu ôn, hãy ghi: trạng thái từ đâu ra, rollout đã cũ tới đâu, teacher nào chấm, xác suất được chọn, và loss chia cho cái gì. Ôn nhiều hay ít cũng làm đổi mục tiêu thật mà mô hình đang tối ưu. Nếu dùng trọng số để bù lại, bạn cần chắc rằng mọi vùng đều có cơ hội được chọn và phương sai không quá lớn.

Muốn khẳng định đã giữ được kỹ năng, hãy đặt mức tụt cho phép ở từng miền **từ trước**, đánh giá trên các đơn vị độc lập và tính bất định như [SY1](lesson:sy-retention-evidence) hướng dẫn. Câu "chúng tôi không thấy khác biệt" có khi chỉ vì dữ liệu quá ít. Báo riêng ba thứ: loss khớp teacher, chất lượng làm việc cũ, và hành vi ở những lỗi hiếm. Loss khớp teacher có thể nhỏ trong khi năng lực vẫn tụt vì sức chứa, cách sinh chữ hoặc bộ chấm. Một báo cáo trọn vẹn có phần học được, phần giữ được, tổng chi phí hỏi teacher và ôn lại, cùng danh sách những năng lực *chưa được đo*.

[[44 quiz]]
.qs
Q: Điểm trung bình của mô hình tăng. Nó có thể vẫn đang quên không?
A) Không, trung bình tăng nghĩa là mọi miền đều tăng
*B) Có, một miền có thể đã tụt mạnh
C) Chỉ có thể với mô hình diffusion
D) Chỉ khi không dùng Adam
E: Hai miền tăng mạnh đủ che một miền tụt sâu. Phải nhìn từng cột và so với đỉnh của chính nó.

Q: Muốn kết luận về ảnh hưởng của thứ tự học, bạn cần làm gì?
A) Chạy thật kỹ một thứ tự
*B) Chạy nhiều thứ tự và nhiều seed
C) Bỏ nhánh đối chứng cho nhanh
D) Giảm bớt số nhiệm vụ được đo
E: Chỉ khi đổi thứ tự mà giữ mọi thứ khác, bạn mới thấy kết quả phụ thuộc thứ tự bao nhiêu. Nhiều seed cho biết phần dao động ngẫu nhiên.

Q: Trọng số mô hình giữ nguyên, bộ đọc đáp án vừa được cập nhật, và điểm giảm. Bạn kết luận gì?
A) Mô hình đã quên nghiêm trọng
B) Mô hình đã giỏi lên
*C) Cần chạy lại bản đóng băng để tách thay đổi của thước đo khỏi mô hình
D) Phiên bản bộ đọc không liên quan
E: Mô hình không đổi thì không thể quên. Dù vậy, nếu sản phẩm thật dùng bộ đọc mới, sự cố này vẫn cần xử lý.

Q: Ôn lại đúng các prompt cũ, nhưng nhãn lấy từ phiên bản teacher mới. Lời dạy cũ có được giữ nguyên không?
A) Có, vì prompt không đổi
B) Có, vì vẫn cùng miền
C) Có, nếu dùng cùng seed
*D) Không, vì nhãn và cách lấy mẫu ôn có thể đã đổi
E: Cùng câu hỏi nhưng thầy khác thì bài học khác. Những đoạn dở do student viết cũng có thể không còn như trước.

[[/]]

## MR8.13 | "Gần như không đổi" cần bao nhiêu bằng chứng?

Quay lại câu khẳng định khó nhất: kỹ năng cũ đã được giữ. Với mỗi miền, đặt $\Delta_d$ là điểm mô hình mới trừ điểm mô hình cũ, và chốt mức tụt chấp nhận được $\delta_d$ trước khi đo. Từ dữ liệu, tính cận dưới $L_d$ của $\Delta_d$. Nếu $L_d>-\delta_d$, ta có cơ sở để nói miền $d$ không kém hơn quá mức cho phép. Còn nếu $\Delta_d$ ước lượng gần 0 mà khoảng bất định rất rộng, bạn vẫn chưa biết gì nhiều.

:::slow Tụt 1 điểm thì đạt, không tụt điểm nào thì chưa?
Cho phép tụt $\delta=3$ điểm, và lấy cận dưới một phía 95% như ở SY1. Miền toán đo được $-1$, sai số chuẩn $0{,}5$: cận dưới là $-1-1{,}645\times0{,}5\approx-1{,}8$, nằm trên $-3$, nên đạt. Miền code đo được đúng $0$, nhưng sai số chuẩn là $3$: cận dưới là $-1{,}645\times3\approx-4{,}9$, nên chưa đạt. Ta không phạt code. Ta chỉ thừa nhận rằng phép đo thô này chưa loại trừ được một cú tụt hơn 3 điểm.
:::

Trung bình các miền có thể tăng trong khi một miền chưa đủ bằng chứng. Chiều ngược lại cũng phải cẩn thận: không đạt tiêu chuẩn này chưa có nghĩa là miền đó đã tụt quá mức. [SY1](lesson:sy-retention-evidence) phân biệt bốn loại khẳng định: tốt hơn, không kém hơn, tương đương, và đúng cho nhiều miền cùng lúc. Giữ nguyên checkpoint, tập câu hỏi và điểm neo đã chọn, và đừng nới $\delta_d$ sau khi đã thấy đường cong đi xuống. Kết quả trên một bộ đề hữu hạn cũng chưa bao gồm các kỹ năng ghép nằm ngoài bộ đề.

[[47 summary]]
.items
- Theo dõi bằng bảng: mỗi giai đoạn một hàng, mỗi kỹ năng một cột. Điểm trung bình giấu mất miền yếu nhất.
- Mức quên đo từ đỉnh, ảnh hưởng ngược đo từ lúc vừa học xong. Cùng một nhiệm vụ có thể tăng 10 điểm theo mốc này mà quên 10 điểm theo mốc kia.
- Tách công của phương pháp khỏi thứ tự học, ngân sách và những thay đổi của chính thước đo.
[[/]]
