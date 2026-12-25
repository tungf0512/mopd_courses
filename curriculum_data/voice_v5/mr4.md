@lesson mr4 | MR4 | MR4 · Teacher Reliability, Routing & Verification
@sig meaning.h3.p.viz.mathdeep.anim.conceptlab.h3.ul.code.anim.reflist.warn.h3.p.p.p.p.p.p.h3.p.reflist.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.h3.p.quiz.summary
@title
Nên tin teacher nào, và tin tới mức nào?
@short
Chọn và kiểm tra teacher
@lede
Teacher code giỏi nhất nhóm vẫn có thể viết sai một bài code cụ thể. Vậy khi có nhiều teacher trong tay, dựa vào đâu để quyết định ai được dạy student ở câu này, thậm chí ở token này?
@studio
- Teacher giải đúng bài toán từ đề gốc, còn student đã viết sai hai dòng đầu. Dùng ví dụ này để giải thích cho một người bạn ba việc khác nhau: chọn teacher, kiểm tra đáp án của teacher, và đánh giá lời dạy của teacher ngay tại đoạn viết dở ấy.
- Tự tính lại tỉ lệ đúng trong số đáp án được chấp nhận khi teacher đúng 60%, rồi 10%, rồi một tỉ lệ bạn tự chọn. Sau đó nói xem vì sao không thể làm phép tính tương tự với độ dịch chuyển của teacher.
- Thiết kế một đợt kiểm tra độ tin cậy cho nhóm teacher của bạn: làm gì khi không teacher nào đạt, ghi lại những phiên bản nào, ai được nhìn đáp án, và đo student trên bộ câu hỏi nào.
@body

[[0 meaning]]
.why Student chỉ giỏi lên khi lời dạy đáng tin. Bài này so ba cách chọn lời dạy: giao teacher theo nhãn miền, cho teacher qua một bộ kiểm tra, và gán trọng số tới từng token. Mỗi cách tốn một kiểu chi phí và dựa trên một giả định riêng.
.learn
- Phân biệt giao cứng một teacher, trộn teacher theo trọng số, và chỉ nhận teacher đã qua kiểm tra.
- Biết khi nào một điểm tin cậy đáng gọi là xác suất đúng, và cách hiệu chuẩn nó.
- Đo khoảng cách từ router của bạn tới cách chọn lý tưởng, và xem kết quả nhạy với lỗi của bộ kiểm tra ra sao.
.pre MR2 về KL tại từng token, MR3 về cách chia ngân sách giữa các miền, chương 6 về các kiểu trộn thầy, B6 về bộ chấm có thể bị lách.
.next MR6 bàn về việc nên học gì từ teacher, MR9 về cách đánh giá, MR10 về cách biến thắc mắc thành nghiên cứu.
[[/]]

## MR4.1 | Teacher giỏi trung bình vẫn có thể sai ở câu này

Cách đơn giản nhất để dùng nhiều teacher là nhìn nhãn miền: câu toán thì hỏi teacher toán, câu code thì hỏi teacher code. Người ta gọi đó là giao cứng (hard routing). Cách này tiện, nhưng nhãn "toán" chỉ cho biết ai *thường* giỏi, không cho biết ai đúng ở câu đang xét.

Hai công trình gần đây thử nhìn kỹ hơn, mỗi bên một hướng. MT-SDPO kiểm tra đáp án rồi mới cho teacher dạy, và thêm một điểm tựa lấy từ chính student (self-anchor). TrustMOPD thì đo xem trên đoạn student đang viết dở, teacher đã dịch chuyển bao xa so với một mô hình tham chiếu sau khi học RL, và coi độ dịch chuyển đó là dấu hiệu tin cậy. Hai bài toán gần nhau, nhưng tín hiệu họ dùng khác hẳn, nên đừng gộp hai kết quả làm một.

Nếu không muốn chọn hẳn một người, ta có thể trộn lời của mọi teacher, ai đáng tin hơn thì được góp nhiều hơn. Công thức dưới đây viết ý ấy ra.

[[3 viz]]
% id=routing
[[/]]

[[4 mathdeep]]
% công thức (giữ nguyên): q(v\mid h)=\sum_{k=1}^{K} w_k(h)\,\pi_{T_k}(v\mid h),\qquad w_k(h)\ge0,\quad\sum_k w_k(h)=1
.name Trộn các teacher theo độ tin cậy tại từng đoạn dở
.read
- h :: Đoạn student đã viết tới lúc này (prefix).
- w_k(h) :: Phần góp của teacher thứ $k$. Nó có thể đổi theo từng đoạn dở.
- q :: Phân phối mục tiêu sau khi trộn, dùng được khi các teacher có chung bộ từ vựng.
.whole Phép trộn thì dễ, cái khó là chọn trọng số. Cũng nên nhớ rằng trộn phân phối ở từng token khác với bốc thăm một teacher rồi để người ấy dạy cả câu trả lời.
.intuition Một câu hỏi code giữa chừng có thể rẽ sang lập luận toán. Trọng số đổi theo $h$ cho phép teacher toán lên tiếng đúng lúc đó.
.origin Đây là khung chung để so ba kiểu chọn teacher: giao cứng, kiểm tra theo từng câu, và gán trọng số theo từng token. Công thức cụ thể của TrustMOPD khác, ta sẽ gặp ở MR4.8.
[[/]]

Lấy một token làm ví dụ. Teacher toán cho nó xác suất $0{,}9$, teacher code cho $0{,}2$. Nếu ở đoạn này ta tin teacher toán gấp ba, trọng số là $0{,}75$ và $0{,}25$, và đích là $0{,}75\times0{,}9+0{,}25\times0{,}2=0{,}725$.

[[5 anim]]
% scene=route id=anim-mr4-1
.lens Hoạt cảnh này mượn router của mô hình MoE: nó chia token cho các chuyên gia. Hãy thử hình dung mỗi chuyên gia là một teacher. Khi mọi việc dồn về một người, những người còn lại đóng góp được gì?
[[/]]

[[6 conceptlab]]
% model=routing id=mr4-lab-1
.lens Kéo tỉ lệ bài loại A và trọng số của teacher 1. Tìm một tình huống mà trộn mềm thua hẳn việc hỏi đúng người.
[[/]]

## MR4.2 | Đáng tin chưa chắc đã đúng

Trọng số ấy lấy ở đâu ra? Ta muốn biết "teacher có đúng không", nhưng thứ đo được thường chỉ là dấu hiệu gián tiếp. Có bốn chỗ dấu hiệu và sự thật hay tách nhau:

- **Teacher tự tin.** Log-xác suất cao không có nghĩa là lời giải đúng, nhất là khi câu hỏi khác xa dữ liệu teacher từng học.
- **Bộ kiểm tra gật đầu.** Nó có thể nhận nhầm câu sai và loại nhầm câu đúng. Nó còn khiến dữ liệu nghiêng về những dạng bài dễ kiểm tra.
- **Teacher dịch chuyển nhiều so với tham chiếu.** Đó là dấu hiệu của sự chuyên môn hóa. Muốn đọc nó thành xác suất đúng thì phải hiệu chuẩn trước.
- **Hai teacher khác tokenizer.** Khi đó không thể cộng thẳng logit theo chỉ số, phải căn chỉnh đã. MR7 sẽ nói kỹ.

Đoạn mã dưới đây cho thấy cái giá của việc chọn không chuẩn. Hai teacher làm bốn câu, mỗi câu một mức giỏi khác nhau. Khoảng cách từ cách chọn của bạn tới cách chọn lý tưởng gọi là **regret** (phần nuối tiếc). [R5](lesson:rl-bandits) dùng cùng chữ này cho người chọn máy đánh bạc: lấy điểm của lựa chọn tốt nhất trừ điểm của lựa chọn mình đã theo.

[[9 code]]
.title Router của bạn còn cách lý tưởng bao xa?
.prompt Bảng điểm có bốn câu và hai teacher. Trước khi chạy, hãy tính tay điểm trung bình của ba cách: giao cứng, trộn mềm theo trọng số, và luôn chọn người giỏi hơn. Các điểm này là số giả lập, không lấy từ bài báo nào.
.explain Bạn sẽ thấy giao cứng được $0{,}7$, trộn mềm được $0{,}66$, chọn lý tưởng được $0{,}825$. Regret lần lượt là $0{,}125$ và $0{,}165$. Ở bảng này trộn mềm thua giao cứng; đổi trọng số thì thứ tự có thể đảo lại. Và đây mới là điểm của teacher. Muốn biết student học được bao nhiêu, bạn vẫn phải huấn luyện rồi đo chính student.
[[/]]

[[10 anim]]
% scene=verify id=anim-mr4-2
.lens Chuyển bộ kiểm tra từ so chuỗi thô sang chuẩn hóa. Có mấy đáp án đúng đã bị loại oan?
[[/]]

[[11 reflist]]
% khối giữ nguyên, không sửa
[[/]]

:::warn Kết quả benchmark nói được tới đâu
Một dấu hiệu tin cậy giúp tăng điểm trên benchmark của bài báo có thể mất tác dụng ở nơi khác: khi miền thay đổi, khi bộ kiểm tra kém, hoặc khi các teacher bất đồng một cách có hệ thống. Hãy kiểm tra lại trong điều kiện của bạn.
:::

## MR4.3 | Bộ kiểm tra 90% có đủ tốt không?

Router theo miền trả lời câu "ai thường hợp với loại bài này". Bộ kiểm tra trả lời câu "đáp án cụ thể này có đạt không". Hai câu trả lời có thể ngược nhau mà chẳng bên nào vô lý: teacher code mạnh nhất vẫn viết sai ở một trường hợp biên, còn teacher toán yếu hơn có lúc giải đúng. Vì vậy ta thêm một cánh cổng trước khi cho teacher dạy. Nhưng cổng tốt tới đâu thì phải đo riêng. Lấy chính độ tự tin của teacher làm cổng là đi vòng tròn: teacher tin nên teacher đúng.

Ta thử với số giả định. Có 100 đáp án của teacher, một bộ test độc lập cho biết 60 đúng và 40 sai. Bộ kiểm tra nhận ra 90% đáp án đúng (độ nhạy) và chặn được 80% đáp án sai (độ đặc hiệu). Nó cho qua $0{,}9\times60=54$ đáp án đúng, cùng $0{,}2\times40=8$ đáp án sai, tổng cộng 62. Tỉ lệ đúng trong số được cho qua là $54/62\approx87{,}1\%$. Khá hơn mức 60% ban đầu, nhưng vẫn còn $12{,}9\%$ lời dạy sai, và 6 đáp án đúng bị loại oan.

Giờ giữ nguyên bộ kiểm tra, chỉ đổi sang một miền khó mà teacher chỉ đúng 10%. Trong 100 câu, nó cho qua 9 đáp án đúng và $0{,}2\times90=18$ đáp án sai. Tỉ lệ đúng rơi xuống $9/27\approx33{,}3\%$. Cùng một bộ kiểm tra, vậy mà ở đây phần lớn thứ nó cho qua lại là sai, đơn giản vì đáp án sai quá nhiều. Bạn đã gặp chuyện này ở [PB1](lesson:pb-events) khi kéo tỉ lệ nền xuống thật thấp: độ nhạy và tỉ lệ báo nhầm giữ nguyên, mà một lần báo dương mất dần giá trị.

Bởi thế một con số chính xác chung chưa đủ. Bạn cần bảng nhầm lẫn theo từng miền và từng kiểu lỗi, đo đúng ở ngưỡng đang dùng. Với code, hãy hỏi thêm: các unit test có phủ hết yêu cầu của đề, hay chỉ chạy vài ví dụ dễ? Kiểu lỗi đáng xem riêng vì hai bộ kiểm tra sai nhiều như nhau vẫn có thể hại khác nhau. [SI2](lesson:rsi-self-training) cho thấy khi lọc qua nhiều vòng, lỗi nhầm ngẫu nhiên tự vơi đi, còn một lỗ hổng cố định, luôn cho qua đúng một kiểu sai, thì cứ lớn dần.

Độ dịch chuyển của teacher là một câu chuyện khác. Nó hỏi: ở đoạn này, teacher đã đổi bao nhiêu so với mô hình tham chiếu? Đổi nhiều có thể vì giỏi chuyên môn, cũng có thể vì học vẹt hay lách reward. Đổi ít có thể vì không biết thêm gì, hoặc vì mô hình gốc vốn đã đúng. Muốn dùng nó, bạn phải nói rõ tham chiếu là ai, đo bằng gì, hiệu chuẩn thế nào, rồi xem nó có đi cùng đúng/sai trên một tập chưa từng dùng để dựng trọng số hay không. Chưa làm các bước ấy thì đừng gọi nó là "xác suất teacher đúng".

Quay lại công thức trộn. Trọng số không âm, cộng bằng 1, bảo đảm $q$ là một phân phối hợp lệ. Nó không bảo đảm $q$ là một lời dạy tốt: hai teacher có thể cùng sai một chỗ, hoặc mỗi người một ý khiến câu ghép ra đầu Ngô mình Sở. Bốc thăm một teacher cho cả câu thì giữ được mạch văn, đổi lại kết quả dao động nhiều hơn giữa các câu.

Kiểu trộn còn phụ thuộc loss, kể cả khi trong mã bạn chỉ viết "lấy trung bình các loss". Với forward KL và trọng số cố định, việc ấy kéo student về trung bình cộng của các teacher. Với reverse KL, đích lại là **trung bình nhân**: nhân các xác suất với nhau (mỗi cái lũy thừa theo trọng số của nó) rồi chia lại cho tổng bằng 1. Đích này chỉ tồn tại khi các teacher có trọng số dương cùng chấp nhận ít nhất một token. Lấy $q_1=(1,0)$ và $q_2=(0,1)$: nhân lại được 0 ở mọi token, không chuẩn hóa được, và tổng reverse KL vô hạn. Softmax thường cho mọi token xác suất dương nên ít gặp chuyện này, nhưng cắt top-k hoặc che cứng token thì tạo ra đúng tình huống đó.

:::slow Vì sao chỉ một số 0 cũng đủ hỏng cả tích?
Token X được teacher 1 cho $0{,}9$, teacher 2 cho $0$, trọng số bằng nhau. Trung bình cộng là $0{,}45$: có một người thích là X còn chỗ. Trung bình nhân là $\sqrt{0{,}9\times0}=0$: có một người cấm là X biến mất. Vậy phép cộng hỏi "có ai muốn token này không", phép nhân hỏi "có phải ai cũng chịu được nó không". Khi token nào cũng bị ít nhất một người cấm, chẳng còn token nào để chia lại xác suất.
:::

Muốn biết một dấu hiệu tin cậy có ích thật không, hãy so bốn cách chọn teacher với **cùng số lần hỏi teacher**: chọn lý tưởng (biết trước đúng sai, chỉ để phân tích), giao cứng theo miền, chọn theo dấu hiệu, và chọn ngẫu nhiên. Đo student sau huấn luyện, ở cả miền quen lẫn miền mới. Tính riêng chi phí kiểm tra và chi phí distillation, kèm số mẫu bị loại, độ đa dạng mất đi và điểm của nhóm yếu nhất. Nếu cách của bạn chỉ thắng khi bộ kiểm tra gần như hoàn hảo, thì kết luận đúng là "cần bộ kiểm tra mạnh", chưa phải một cách chung để gộp teacher bất kỳ.

## MR4.4 | Nghe thêm Nathan Lambert về dữ liệu phản hồi

Câu hỏi "lời dạy này có đáng tin không" cũng là câu hỏi của người đi thu dữ liệu phản hồi, chỉ khác là người chấm đứng vào chỗ của teacher. Bài giảng dưới đây nói về phía ấy. Thử trả lời câu tự kiểm tra trước khi bấm xem.

[[22 reflist]]
% khối giữ nguyên, không sửa
[[/]]

**Khi xem, để ý:** phản hồi đa dạng tới đâu và tốt tới đâu. **Tự kiểm tra:** ngoài độ tự tin của chính teacher, bạn cần đo thêm gì trước khi giao việc cho teacher đó?

Nếu đoạn về trung bình cộng và trung bình nhân ở MR4.3 còn mới với bạn, [KD3](lesson:kd-mixtures) suy từng bước hai đẳng thức KL có trọng số, và cả trọng số khi nhìn trên nguyên chuỗi. Lấy trung bình các loss chỉ tương đương với trộn cộng các phân phối trong một số trường hợp, và bài ấy chỉ rõ là trường hợp nào.

## MR4.5 | Được phép dạy và được hỏi tới là hai chuyện

Từ đầu bài ta coi như muốn hỏi teacher lúc nào cũng được. Giả sử teacher đủ tin cậy ở một câu, nhưng ngân sách hôm nay đã hết. Câu ấy không được hỏi. Vậy có hai xác suất khác nhau: teacher có **đủ tư cách** dạy câu này không, và ta có **bỏ tiền ra hỏi** câu này không. Nếu bạn quyết định hỏi dựa trên một dấu hiệu có trước khi thấy nhãn, hãy ghi lại xác suất hỏi và để dành một tập nhỏ hỏi ngẫu nhiên. Nhờ tập đó bạn mới thấy việc chọn lọc đã làm lệch dữ liệu ra sao.

[OD3](lesson:od-query-design) cho một cách sửa: chia mỗi đóng góp cho xác suất được hỏi thì khôi phục được trung bình của cả tập, miễn là mọi xác suất đều dương và ghi đúng với cách chọn thật. Đây vẫn là phép bù $\lambda_d=w_d/\rho_d$ ở MR3.7, chỉ thay "miền được chọn" bằng "câu được hỏi". Nhưng nếu quy tắc gạt hẳn một nhóm trạng thái, xác suất của nhóm ấy bằng 0 và không phép chia nào cứu được. Bởi vậy tập kiểm tra cần có cả những câu hiếm khi được hỏi.

## MR4.6 | Thêm teacher thứ hai: chọn người giỏi hay người bù được chỗ yếu?

Teacher A và B cùng đúng $6/8$ bài và sai đúng hai bài giống nhau. Teacher C chỉ đúng $4/8$, nhưng đúng cả hai bài A sai. Bạn đã có A, nên thêm ai? Nếu mỗi bài đều chọn được người đúng, A cùng B vẫn chỉ phủ $6/8$, còn A cùng C phủ $8/8$. Nhìn điểm trung bình thì bạn sẽ chọn B và chẳng được thêm gì. Thứ còn thiếu là thông tin hai người có sai **trùng nhau** không. [MI2](lesson:mi-teacher-complementarity) tính phần trùng lặp này và so việc bỏ phiếu với việc chọn lý tưởng.

Con số $8/8$ giả định rằng ta biết ai đúng ở từng bài, điều mà lúc chạy thật không ai biết. Vì vậy chỉ dùng nó khi phân tích. Với dấu hiệu bạn thực sự dùng, hãy thử trên các trạng thái mới của student và tính cả chi phí hỏi lẫn chi phí kiểm tra. Cũng cẩn thận khi các teacher đồng thanh: nếu họ cùng sai, chuẩn hóa trọng số khéo tới đâu cũng không biến lỗi ấy thành đúng.

## MR4.7 | Người giải giỏi nhất có phải người dạy giỏi nhất?

Cả MR4.6 vẫn chọn người theo bài họ giải được. Bảng benchmark cũng vậy, nó so xem ai *làm bài* tốt. Câu ta cần lại là ai *dạy* tốt cho student này. Muốn trả lời, bạn phải huấn luyện: giữ nguyên student, cách lấy prompt và trạng thái, cách ước lượng mục tiêu, và ngân sách, rồi mỗi lần chỉ đổi teacher. Nếu người giải giỏi nhất lại dạy kém, có thể do họ hiệu chuẩn tệ, không biết gỡ từ một đoạn viết sai, hoặc văn phong quá xa student. Đó là những giả thuyết, và mỗi cái cần dữ liệu riêng để kiểm tra.

[CS1](lesson:cs-ablation-design) chỉ cách dựng một phép so có kiểm soát, còn [CS2](lesson:cs-benchmark-evidence) giải thích vì sao người thắng trong một bảng điểm nhiễu thường trông giỏi hơn thực lực. Và một lỗi cần tránh: đừng dùng đáp án của bộ đánh giá để chọn teacher, vì khi triển khai bạn không có thông tin đó.

## MR4.8 | Mở nắp hai phương pháp ra xem

Trước khi so độ tin cậy của hai phương pháp, ta cần biết bên trong mỗi bên dữ liệu chảy thế nào.

MT-SDPO v1 lấy điểm tựa từ những câu trả lời đúng trong chính nhóm rollout của student, cộng với phản hồi của các teacher có đáp án được bộ kiểm tra chấp nhận. Một bản trung bình động (EMA) của student được đọc tất cả những thứ đó, rồi dạy lại cho student. Đây không đơn thuần là trộn phân phối của nhiều teacher đóng băng. Có ba bên đọc ba thứ khác nhau: student lúc trả lời, bản EMA lúc dạy, và bộ kiểm tra. Bản EMA được nhìn thêm thông tin khi dạy, còn student khi triển khai thì không được nhìn đáp án.

TrustMOPD v4 đo độ dịch chuyển của teacher so với tham chiếu, chỉnh lại độ lớn, rồi dùng làm dấu hiệu tin cậy. Nó cho biết teacher đã đổi bao nhiêu theo quy trình của phương pháp, chưa phải xác suất token kế tiếp là đúng. Một điểm nữa hay bị bỏ qua: teacher giải đúng từ đề gốc không có nghĩa là mọi lời viết tiếp của teacher trên đoạn student **đã viết sai** đều hay. Đáp án đủ tư cách, lời dạy tại đoạn dở, và student sau khi cập nhật là ba thứ phải đánh giá riêng.

Chi tiết cài đặt của v4 cũng đáng biết. Phương pháp lấy 128 token đứng đầu của student làm tập ứng viên chung. Khi tính gradient, trạng thái và tập ứng viên được giữ cố định, điểm của teacher và trọng số phân bổ được tách khỏi đồ thị, còn các hệ số hiệu chuẩn thì ước lượng trước rồi đóng băng. Đích được tạo bằng cách trộn **log-xác suất** rồi chuẩn hóa, tức là trung bình nhân, khác với phép trộn cộng ở MR4.1.

Khi trọng số $w_k$, điểm teacher $q_k$ và tập ứng viên đều cố định, ta có một đẳng thức gọn, trong đó $p$ là student, $q_{\text{geo}}$ là đích trung bình nhân và $Z$ là hằng số chuẩn hóa của nó:

$$\sum_k w_k\,\mathrm{KL}(p\,\|\,q_k)=\mathrm{KL}(p\,\|\,q_{\text{geo}})-\log Z$$

Vì sao có nó? Trong vế trái, các teacher chỉ xuất hiện qua $\sum_k w_k\log q_k$, mà trung bình của các log là log của một tích. Chia tích ấy cho tổng $Z$ của nó thì được $q_{\text{geo}}$, còn $\log Z$ bị tách ra ngoài. Vậy tổng các KL chỉ lệch khỏi $\mathrm{KL}(p\,\|\,q_{\text{geo}})$ một hằng số. Hai loss cho giá trị khác nhau, nhưng gradient theo student thì giống hệt. Nếu bạn để gradient chảy qua trọng số hoặc qua bước chọn tập ứng viên, $Z$ không còn là hằng số và kết luận này mất hiệu lực.

## MR4.9 | Nếu không teacher nào đạt thì sao?

Đến đây ta tách bạch được hai quyết định. Chọn teacher (routing) là quyết định ai dạy, với trọng số bao nhiêu. Kiểm tra (verification) là dùng một tiêu chí để nhận hay loại một đáp án. Mỗi bên có điểm mù riêng: bộ kiểm tra chỉ nhìn đáp số sẽ cho qua một lời giải lập luận sai mà tình cờ ra đúng.

Rồi sẽ có câu mà mọi teacher đều trượt. "Lấy trung bình các teacher" không giúp gì, vì chẳng còn ai để lấy trung bình. Bạn phải quyết định trước: bỏ qua câu ấy, quay về điểm tựa của chính student, dùng mô hình tham chiếu, hay thu thập lại. Mỗi lựa chọn làm đổi phân phối dữ liệu và chi phí, nên hãy ghi nó vào thiết kế thí nghiệm.

Khi gỡ lỗi, thử chụp lại trọn một dòng dữ liệu: prompt, đoạn dở của student, các đáp án ứng viên, kết quả và phiên bản của bộ kiểm tra, mã của teacher và tham chiếu, trọng số cuối cùng. Rồi tự hỏi: với đoạn dở này, trọng số có phụ thuộc student hiện tại không? Nếu có, gradient sẽ có thêm một nhánh, như [RF1](lesson:rf-moving-objectives) phân tích.

Cuối cùng, thước đo của một cách chọn teacher là kết quả của **student** trên các prompt chưa thấy, gồm cả những đoạn dở hiếm hoặc đang hỏng, cùng cái giá của việc nhận nhầm và loại nhầm. Còn từ lời dạy tới student vẫn phải qua optimizer, và MR5 sẽ xem chặng ấy có thể làm hỏng một lời dạy tốt ra sao.

[[38 quiz]]
.qs
Q: TrustMOPD dựa vào đâu để ước lượng độ tin cậy của teacher tại từng chỗ?
A) Nhãn miền được gán sẵn cho mỗi câu hỏi
*B) Độ dịch chuyển của teacher sau RL so với một tham chiếu chung
C) Độ dài câu trả lời của teacher
D) Điểm BLEU giữa teacher và student
E: Phương pháp đo xem teacher đã rời tham chiếu bao xa ở đoạn đang xét, rồi hiệu chuẩn độ lớn. Nhãn miền chỉ cho biết ai thường giỏi, không cho biết chỗ này có đáng tin hay không.

Q: Bộ kiểm tra hay nhận nhầm và loại nhầm thì chuyện gì xảy ra?
A) Không sao, vì sai hai chiều sẽ bù cho nhau
*B) Teacher sai được cấp quyền dạy, và dữ liệu bị lệch
C) Chi phí tính toán chắc chắn giảm
D) Trọng số của mạng teacher bị xóa
E: Nhận nhầm đưa lời dạy sai vào. Loại nhầm lấy mất lời dạy đúng, thường ở những dạng bài khó kiểm tra. Hai lỗi này làm hỏng dữ liệu theo hai cách, không bù cho nhau.

Q: Teacher giải đúng từ đề gốc. Student đã viết sai hai dòng đầu. Lời viết tiếp của teacher trên đoạn sai ấy có chắc là tốt không?
A) Có, vì teacher đã được kiểm tra đáp án
B) Có, nếu ta trộn cộng nhiều teacher
*C) Không, vì đáp án đúng và khả năng dạy tại đoạn dở là hai chuyện
D) Có, nếu teacher cho entropy thấp
E: Bộ kiểm tra chỉ chấm đáp án teacher viết từ đề gốc. Nó chưa từng xem teacher làm gì khi phải tiếp nối một đoạn đã sai.

Q: Nên hiểu độ dịch chuyển trong TrustMOPD thế nào?
A) Là xác suất token kế tiếp đúng, đã hiệu chuẩn sẵn
B) Là bằng chứng teacher này dạy tốt nhất
C) Là mức độ phân vân của student
*D) Là dấu hiệu gián tiếp, tính so với tham chiếu, dựa trên giả định của phương pháp
E: Bước hiệu chuẩn của phương pháp chỉnh độ lớn để so được các teacher với nhau. Muốn nói về đúng sai, bạn vẫn phải đối chiếu với đáp án thật.

[[/]]

[[39 summary]]
.items
- Teacher là ai, teacher có đúng câu này không, dấu hiệu tin cậy nói gì, và ai được giao dạy: đó là bốn câu hỏi riêng.
- Cùng một bộ kiểm tra, tỉ lệ đúng của phần được nhận có thể rơi từ $87{,}1\%$ xuống $33{,}3\%$ chỉ vì teacher yếu hơn ở miền mới.
- Đánh giá bằng kết quả của student, kèm chi phí kiểm tra và khả năng dùng được ở miền khác.
[[/]]
