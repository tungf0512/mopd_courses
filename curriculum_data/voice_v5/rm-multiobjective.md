@lesson rm-multiobjective | RM5 | Multi-Objective Reward Modeling: Rubric Heads, Scalarization, Units & Người dùng
@sig meaning.h3.p.p.formula.p.anim.conceptlab.h3.p.p.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.code.summary.reflist.h3.p.p.quiz
@title
Nhiều tiêu chí, nhiều người dùng, một điểm số
@short
Reward nhiều tiêu chí
@lede
Một câu trả lời rất dễ hiểu nhưng có chỗ sai. Câu kia chính xác nhưng đọc muốn ngủ. Ai quyết định câu nào hơn? Khi ép tất cả vào một con số, quyết định ấy vẫn được đưa ra, chỉ là không ai nhìn thấy nữa.
@studio
- Một ứng dụng báo "điểm chất lượng 8,2". Liệt kê những câu bạn sẽ hỏi để biết con số ấy đang gộp những tiêu chí nào và ý kiến của những ai.
- Tự suy ngưỡng trọng số mà tại đó $A$ và $B$ hòa điểm. Rồi nhân tiêu chí thứ hai với 10, xem thứ hạng đổi ra sao và phải sửa trọng số thế nào để giữ nguyên kết quả.
- Bạn làm trợ lý học tập cho cả học sinh lớp 6 lẫn sinh viên. Hãy viết bản mô tả reward: tiêu chí nào, đơn vị gì, thiếu nhãn thì xử lý ra sao, điều nào là ràng buộc bắt buộc, và đổi trọng số thì kết quả nhạy tới đâu?
@body

[[0 meaning]]
.why Cộng nhiều tiêu chí thành một điểm là việc ai cũng làm và ít ai ghi lại. Trọng số, đơn vị đo, chỗ thiếu nhãn, sự khác nhau giữa người với người đều lặng lẽ đổi kết quả. Bài này lật từng lớp ấy ra bằng những phép tính nhỏ.
.learn
- Tính điểm gộp và nhận ra câu trả lời nào thua ở mọi mặt (bị trội Pareto).
- Suy ngưỡng trọng số khiến lựa chọn đổi chiều, và thấy đổi đơn vị cũng làm được y như vậy.
- Xử lý nhãn bị thiếu cho đúng, và phân biệt nó với chuyện mọi người bất đồng.
- Biết khi nào cần một ràng buộc thật sự thay vì một khoản phạt cộng vào điểm.
.pre HF1 về bảng tiêu chí và người chấm; HF2 và RM1 về mốc và thang của điểm; RM3 về các kiểu bất đồng. KT1 sẽ dùng nhãn đạt / không đạt để học thẳng.
.next RM6 về chấm cả bài hay chấm từng bước; HF7 về đánh giá theo nhóm và đánh giá trọn quy trình.
[[/]]

## RM5.1 | Con số ấy đang gộp những gì?

Khi người chấm nói "tôi thích câu này hơn", trong đầu họ đã cân đo nhiều thứ: có ích không, có đúng không, dễ đọc không, có phạm điều cấm không. [HF1](lesson:hf-data) đã nói về bảng tiêu chí và sự khác nhau giữa những người chấm. Reward model học từ lựa chọn cuối cùng ấy chỉ thấy kết quả của phép cân, không thấy từng quả cân. Nếu ta tự đặt tên một chiều bên trong mô hình là "tính trung thực", cái tên đó chưa có gì bảo đảm. Muốn nó đúng nghĩa thì phải có nhãn riêng cho tính trung thực.

Vậy hãy giữ các tiêu chí tách ra. Gọi $r_j(x,y)$ là điểm theo tiêu chí thứ $j$. Cách gộp đơn giản nhất là cộng có trọng số, với $w_j\ge0$.

[[4 formula]]
% công thức (giữ nguyên): R_w(x,y)=\sum_{j=1}^J w_j r_j(x,y)
.cap Mỗi trọng số $w_j$ nói một đơn vị của tiêu chí $j$ đổi được bao nhiêu điểm chung. Đổi đơn vị đo thì ý nghĩa của trọng số cũng đổi.
[[/]]

Các $w_j$ là một **lựa chọn đánh đổi** do ai đó đưa ra. Chúng không đo được "tính chính xác quan trọng gấp mấy lần tính dễ đọc" trong lòng con người. Một ví dụ nghiên cứu theo hướng này là ArmoRM: mô hình có các đầu ra chấm riêng từng tiêu chí, rồi học cách gộp chúng tùy theo prompt từ dữ liệu sở thích. Trong bài, ta dùng vài vector nhỏ tự đặt để nhìn rõ phần toán, không chạy lại thí nghiệm của họ.

[[6 anim]]
% scene=pareto id=anim-rm-multiobjective-1
.lens Trên đường biên không có điểm nào thắng mọi mặt. Đổi trọng số và xem điểm được chọn trượt đi đâu.
[[/]]

[[7 conceptlab]]
% model=risk id=rm-multiobjective-lab-1
.lens Tăng tỉ lệ chọn phương án mạo hiểm. Theo dõi riêng lợi ích trung bình và chi phí trung bình, rồi so hai cách kiềm lại: đặt trần chi phí và trừ điểm phạt.
[[/]]

## RM5.2 | Trọng số nào thì $A$ thắng?

Có ba câu trả lời, mỗi câu được chấm theo hai tiêu chí, càng cao càng tốt: $A=[0{,}9;\,0{,}4]$, $B=[0{,}6;\,0{,}9]$, $C=[0{,}4;\,0{,}3]$. Câu $C$ thua cả $A$ lẫn $B$ ở cả hai mặt. Ta nói $C$ bị trội Pareto, và có thể gạt nó đi mà không cần bàn tới trọng số. Những câu còn lại sau khi gạt, không câu nào thua câu nào ở mọi mặt, làm thành đường biên Pareto.

Giữa $A$ và $B$ thì phải bàn, vì $A$ hơn ở mặt này, $B$ hơn ở mặt kia. Với trọng số $[0{,}8;\,0{,}2]$, $A$ được $0{,}8$ còn $B$ được $0{,}66$. Đổi thành $[0{,}2;\,0{,}8]$, $A$ được $0{,}5$ còn $B$ được $0{,}84$.

Điểm đổi chiều nằm ở đâu? Cho tiêu chí đầu trọng số $w$, tiêu chí sau $1-w$. Ở tiêu chí đầu $A$ hơn $0{,}3$, ở tiêu chí sau $A$ kém $0{,}5$, nên hiệu điểm là $R_A-R_B=0{,}3w-0{,}5(1-w)=-0{,}5+0{,}8w$. Vậy $A$ thắng khi $w>0{,}625$, $B$ thắng khi $w<0{,}625$. Đúng tại $0{,}625$ hai câu hòa điểm, dù chúng vẫn khác hẳn nhau. Đó là thứ con số gộp che mất, nên khi báo cáo hãy in cả điểm từng tiêu chí bên cạnh điểm chung.

Loại câu bị trội là việc đường biên Pareto làm được. Chọn điểm nào trên đường biên thì nó không trả lời thay bạn. Có một chi tiết hay bị quên: khi tập lựa chọn không lồi, có những điểm nằm trên đường biên mà **không bộ trọng số cố định nào** chọn tới. Quét $w$ từ $0$ tới $1$ rồi tưởng đã thấy hết mọi đánh đổi là chưa đủ.

:::slow Nằm trên đường biên mà không bao giờ được chọn?
Cho ba câu $X=[1;\,0]$, $Y=[0;\,1]$ và $M=[0{,}4;\,0{,}4]$. Câu $M$ không thua ai ở cả hai mặt: nó hơn $X$ ở tiêu chí sau, hơn $Y$ ở tiêu chí đầu. Giờ cộng điểm. $X$ được $w$, $Y$ được $1-w$, còn $M$ luôn được $0{,}4$. Trong hai số $w$ và $1-w$, số lớn hơn không bao giờ dưới $0{,}5$. Vậy với mọi $w$, $M$ đều thua một trong hai câu kia, dù có người dùng thích đúng kiểu vừa phải ấy nhất.
:::

## RM5.3 | Đổi đơn vị cũng là đổi trọng số

Trọng số còn có thể bị đổi mà không ai động tới con số $w$. Một đồng nghiệp chấm tiêu chí thứ hai theo thang 10 thay vì thang 1, nên $A$ được $4$ và $B$ được $9$. Thứ hạng riêng của tiêu chí ấy không đổi chút nào. Nhưng giữ nguyên trọng số $[0{,}8;\,0{,}2]$, điểm gộp thành $A=0{,}72+0{,}8=1{,}52$ và $B=0{,}48+1{,}8=2{,}28$. $B$ thắng, trong khi trước đó $A$ thắng.

Muốn giữ kết quả cũ, phải chia trọng số của tiêu chí ấy cho 10, tức dùng $[0{,}8;\,0{,}02]$. Sau đó nếu chuẩn hóa lại để tổng trọng số bằng 1, mọi điểm chỉ nhân với cùng một hằng số dương. Thứ hạng giữ nguyên, nhưng như HF2 đã tính, nhân điểm với một số khác 1 thì xác suất Bradley–Terry đổi, và cán cân với KL cũng đổi, nên vẫn phải xem lại.

Còn mốc 0 của mỗi tiêu chí? Nếu mỗi tiêu chí chỉ học từ so sánh, như ở RM1, ta không biết mốc thật của nó. Giả sử điểm thật của tiêu chí $j$ bị cộng dư một lượng $c_j$. Khi trọng số chỉ phụ thuộc prompt, mọi câu trả lời cho prompt ấy được cộng cùng một lượng $w_jc_j$ và phần đó khử nhau khi so sánh. Nhưng nếu bạn cho trọng số phụ thuộc cả vào **câu trả lời**, mỗi câu được cộng dư một kiểu, phần lệch mốc không còn khử nữa, và bạn phải neo mốc cho từng tiêu chí trước. Trong nguồn được dẫn, ArmoRM tính trọng số từ đặc trưng của prompt, nên họ thuộc trường hợp đầu.

## RM5.4 | Thiếu nhãn, và những người không giống nhau

Dữ liệu thật hiếm khi đủ cột. Có câu được chấm độ chính xác, có câu chỉ được chấm văn phong. Ô trống phải được che đi khi tính loss, **đừng điền số 0**, vì số 0 nghĩa là "đã chấm và rất tệ". Che xong vẫn còn một lựa chọn, giống chuyện prompt sáu cặp và prompt một cặp ở HF1. Giả sử tiêu chí một có 100 nhãn, tiêu chí hai có 10. Lấy trung bình trên mọi ô có nhãn thì tiêu chí một chiếm gần hết tiếng nói. Lấy trung bình riêng từng tiêu chí rồi mới trung bình hai con số thì hai bên ngang nhau. Đây là hai mục tiêu khác nhau. Cũng nên hỏi vì sao nhãn bị thiếu, vì có khi người ta chỉ bỏ trống ở những câu khó.

Con người cũng không giống nhau. Cho một nửa người chấm thích $A$ với xác suất $0{,}9$, nửa còn lại chỉ $0{,}1$. Gộp lại được $0{,}5$, và một reward model chung sẽ học rằng hai câu ngang nhau. Trong khi đó, chẳng có ai trong số họ thấy hai câu ngang nhau cả. Nếu biết ngữ cảnh, loại việc hay mục tiêu của người dùng, bạn có thể cho mô hình chấm theo điều kiện đó. Đừng suy sở thích của một người từ nhóm dân số của họ. [RM3](lesson:rm-uncertainty) đã giúp ta phân biệt kiểu bất đồng này với chuyện mô hình chưa học đủ.

Có hai cái bẫy đi kèm. Lấy trung bình reward của hai nhóm rồi đổi ra xác suất thì không được trung bình của hai xác suất, vì sigmoid cong; RM3 đã thấy hai con số ấy lệch nhau thế nào với hai mô hình. Và độ chính xác chung cao có thể che một nhóm nhỏ bị phục vụ rất tệ. Cá nhân hóa giúp được phần nào nhưng kéo theo câu hỏi về riêng tư và cách đánh giá. Nếu có điều nào là yêu cầu chung cho tất cả, hãy tách nó ra, đừng để nó lặng lẽ tan vào phép trung bình sở thích. Hãy viết rõ hệ thống phục vụ ai và ai được quyền chọn.

## RM5.5 | Điều bắt buộc thì đừng đem ra mặc cả

Làm sao tách một yêu cầu chung ra khỏi phép cộng? Ta viết nó thành ràng buộc: tối đa lợi ích $R$ với điều kiện chi phí an toàn trung bình $C$ không vượt mức $b$. Dạng quen thuộc trong mã là $R-\lambda(C-b)$. Trong những điều kiện phù hợp, hai cách viết gặp nhau tại một $\lambda$ đúng. Còn nếu bạn chọn $\lambda$ theo cảm tính, đây chỉ là một khoản phạt: lợi ích đủ lớn thì mô hình vẫn "mua" được quyền vi phạm. Hãy đo $C$ riêng trong suốt quá trình huấn luyện để biết ràng buộc có được giữ hay không. [R17](lesson:rl-constraints-risk) đã tính một ví dụ mà không hệ số phạt nào tự tìm ra đúng mức chi tiêu mong muốn, vì $\lambda$ chỉ là giá của một đơn vị vi phạm, còn $b$ là tổng mức được phép. Bạn sẽ gặp lại cặp này ở HF3, khi KL bị phạt bằng hệ số $\beta$ mà không có trần.

Muốn đặt ngưỡng đạt / không đạt cũng cần cẩn thận. Điểm an toàn học từ so sánh cặp không có mốc cố định. Cộng $0{,}5$ vào mọi điểm thì thứ hạng y nguyên, nhưng số câu vượt ngưỡng lại đổi. Vì vậy so sánh cặp chưa đủ để ra quyết định tuyệt đối. Bạn cần những nhãn nói thẳng "câu này vi phạm" để biết ngưỡng ứng với mức rủi ro nào. KTO ở bài KT1 dùng nhãn đạt / không đạt và cũng gặp đúng sự khác biệt này.

## RM5.6 | Viết quyết định ra giấy

Nhìn lại, ta đã gặp ít nhất năm chỗ mà kết quả đổi trong khi dữ liệu vẫn vậy: trọng số, đơn vị, mốc, cách che nhãn thiếu, và cách gộp người dùng. Hãy ghi cả năm vào bản mô tả reward, kèm các ràng buộc đã đo. Khi báo cáo, in điểm từng tiêu chí, điểm của các nhóm quan trọng, điểm gộp, và cho thấy kết luận có đổi không khi trọng số nhích một chút. Điểm gộp tăng có thể chỉ do một tiêu chí tăng mạnh trong khi tiêu chí khác tụt. Lab bên dưới tính lại từng ví dụ. Nó không trả lời được nên dùng bộ trọng số nào, vì câu ấy phải do người chịu trách nhiệm về sản phẩm trả lời.

[[24 code]]
.title RM5 · Đổi trọng số, đổi thang, đổi người thắng
.prompt Tính tay điểm gộp của $A$ và $B$ với hai bộ trọng số, rồi ngưỡng để hai câu hòa. Đoán xem khi nhân tiêu chí hai với 10 thì ai thắng. Sau khi chạy, thử thêm một câu $D$ nằm trên đường biên mà không trọng số nào chọn tới.
.explain Kết quả khớp với phần tính ở trên: ngưỡng $0{,}625$, đổi thang mà quên sửa trọng số thì $B$ vượt lên. Dòng cuối về nhãn thiếu cho 100 nhãn có loss $0$ và 10 nhãn có loss $1$: trung bình theo ô khoảng $0{,}09$, trung bình theo tiêu chí là $0{,}5$.
[[/]]

[[25 summary]]
.items
- Điểm gộp ghi lại một lựa chọn đánh đổi, với đơn vị cụ thể. Hãy báo cáo cả điểm từng tiêu chí.
- Đổi thang đo, đổi cách che nhãn thiếu, hay cho trọng số phụ thuộc câu trả lời đều đổi mục tiêu. Ô trống không phải là số 0.
- Tỉ lệ gộp $0{,}5$ có thể là mọi người đều lưỡng lự, cũng có thể là hai nhóm trái ngược. Điểm từ so sánh cặp chưa cho được ngưỡng đạt / không đạt.
[[/]]

[[26 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## RM5.7 | Nhiều teacher cũng là nhiều tiêu chí

Khi distill từ vài teacher cùng lúc, bạn gặp lại đúng bài toán này. Mỗi teacher từng được huấn luyện theo một reward, một đơn vị, một bảng tiêu chí riêng, còn student thì sẽ được chấm theo việc nó phải làm sau này. Cho các loss KL trọng số bằng nhau nghe có vẻ công bằng, nhưng thang của các loss vốn đã khác nhau, nên "bằng nhau" ở đây không có nghĩa là các kỹ năng quan trọng như nhau. Hãy ghi thang của từng loss, đo riêng từng kỹ năng, và đặt ràng buộc cho những kỹ năng bắt buộc phải giữ.

[MI1](lesson:mi-objectives) giải tiếp chuyện các mục tiêu phải thỏa hiệp vì dùng chung một bộ tham số, và chỉ ra khi nào cực tiểu của tổng có trọng số dương nằm trên đường biên Pareto. Nhớ rằng kết quả đó nói về cực tiểu toàn cục. Chỗ mà quá trình huấn luyện dừng lại chưa chắc là nơi tốt nhất, và quét trọng số tuyến tính cũng chưa chắc đi qua hết đường biên, như ta đã thấy ở RM5.2.

[[30 quiz]]
.qs
Q: $A=[0{,}9;\,0{,}4]$, $B=[0{,}6;\,0{,}9]$. Tiêu chí đầu có trọng số $w$, tiêu chí sau $1-w$. Khi nào $A$ thắng?
A) Với mọi $w$
*B) $w>0{,}625$
C) $w<0{,}625$
D) $w=0$
E: $R_A-R_B=-0{,}5+0{,}8w$, dương khi $w>0{,}625$. Không câu nào trội hẳn câu kia nên kết quả phải phụ thuộc $w$.

Q: Nhân điểm tiêu chí thứ hai với 10 và giữ trọng số $[0{,}8;\,0{,}2]$. Thứ hạng theo điểm gộp có được giữ nguyên không?
A) Có, vì thứ hạng riêng của tiêu chí ấy không đổi
B) Có, vì đường biên Pareto không đổi
*C) Không chắc, muốn giữ phải chia trọng số của nó cho 10
D) Không, và cũng không có cách nào khôi phục
E: Trọng số gắn với đơn vị đo. Trong ví dụ của bài, $A$ từ chỗ thắng $0{,}8$ so với $0{,}66$ thành thua $1{,}52$ so với $2{,}28$.

Q: Một câu trả lời chưa được chấm tiêu chí "chính xác". Khi tính loss, bạn nên làm gì?
*A) Che ô đó đi và ghi rõ cách lấy trung bình
B) Điền điểm $0$
C) Bỏ cả bộ dữ liệu
D) Coi như bị chê
E: Thiếu nhãn khác với bị điểm thấp. Sau khi che, trung bình theo ô và trung bình theo tiêu chí vẫn cho hai mức ưu tiên khác nhau.

Q: Hai nhóm người đông bằng nhau thích $A$ với xác suất $0{,}9$ và $0{,}1$. Tỉ lệ gộp $0{,}5$ cho bạn biết điều gì?
A) Mọi người đều thấy hai câu ngang nhau
B) Mọi người đều chấm sai
C) Không cần biết ai sẽ dùng hệ thống
*D) Riêng nó chưa phân biệt được "ai cũng lưỡng lự" với "hai nhóm trái ngược"
E: Phép trung bình xóa mất cấu trúc. Phải xem riêng từng nhóm hoặc từng ngữ cảnh mới thấy.
[[/]]
