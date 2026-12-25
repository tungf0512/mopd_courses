@lesson mr3 | MR3 | MR3 · MOPD Failure Modes và ngân sách tối ưu
@sig meaning.h3.p.anim.conceptlab.h3.mathdeep.viz.h3.ol.code.warn.reflist.gpulab.h3.p.p.p.p.p.p.h3.p.h3.p.p.h3.p.p.h3.p.h3.p.h3.p.h3.p.quiz.summary
@title
Nhiều teacher mà vẫn quên: ngân sách token đi đâu mất?
@short
MOPD hỏng ở đâu, tốn vào đâu
@lede
Bạn cho student học cùng lúc một thầy toán và một thầy dạy làm theo chỉ dẫn, số bài bằng nhau. Cuối khóa nó giỏi toán hẳn lên, còn môn kia dậm chân tại chỗ. Thầy thứ hai dạy dở, hay là ít được nói?
@studio
- Giải thích cho một người bạn vì sao "phục hồi 80% khoảng cách" không phải là một xác suất, và vì sao một miền chiếm 93% số token chưa chắc đã gây ra 93% thay đổi của tham số.
- Tính $H=0{,}8$, rồi $H=1{,}6$ khi chỉ mốc so sánh trên cùng nhích đi một chút. Khi mẫu số bằng $0$ thì sao? Vì sao không được coi ba điểm số là ba phép đo độc lập?
- Lập sổ ngân sách cho một thí nghiệm MOPD của bạn: chọn một ràng buộc chính, đếm token sinh ra, token được chấm và token đầu vào, ghi lúc nào làm mới reward, rollout và nhãn, rồi báo điểm thô của từng miền.
@body

[[0 meaning]]
.why Khi học từ nhiều teacher bị hỏng, người ta hay đổ cho việc chọn nhầm teacher. Open-MOPD dựng một benchmark mà teacher luôn được chọn đúng, và student vẫn đánh mất kỹ năng. Trong thiết lập ấy, nguyên nhân nằm ở cách chia ngân sách token và ở những tín hiệu đã cũ. Bài này dạy bạn đo hai thứ đó.
.learn
- Phân biệt ba cách lấy trung bình loss: theo miền, theo câu trả lời và theo mọi token.
- Tính xem mỗi miền chiếm bao nhiêu phần token, và thực sự được cập nhật bao nhiêu.
- Thiết kế thí nghiệm tách riêng từng nguyên nhân gây mất cân bằng.
.pre MR2 về loss tại từng token, chương 6 về cách nhiều teacher cùng dạy một student, F4 về momentum và Adam, FW3 về đường đi của một batch trong trainer.
.next MR5 xét nghi phạm còn lại là bước cập nhật, MR9 bàn cách đánh giá cho đáng tin, MR10 lấy chính chỗ hỏng ở bài này làm đồ án.
[[/]]

## MR3.1 | 35,6% và 83,4%: hai con số này nói về điều gì?

Trước khi hỏi vì sao student nhiều thầy lại quên, ta cần một cách nói nó đã học được bao nhiêu. Bài báo Open-MOPD đặt hai cột mốc. Mốc dưới là một mô hình học SFT trên dữ liệu trộn mọi miền. Mốc trên là nhóm mô hình RL chuyên từng miền, với mỗi câu hỏi được đưa tới đúng chuyên gia. Student đi được bao nhiêu phần quãng đường giữa hai mốc thì gọi là phần khoảng cách được phục hồi:

$$\frac{\text{score}-\text{mixedSFT}}{\text{RouteRL}-\text{mixedSFT}}$$

Thử với số tự đặt: mốc dưới 50 điểm, mốc trên 60, student được 54. Quãng đường dài 10, student đi được 4, vậy là phục hồi 40%.

Còn đây là số của bài báo, đo với SmolLM3-3B-Base và oracle routing, nghĩa là mỗi câu hỏi luôn được giao cho đúng teacher. MOPD tiêu chuẩn phục hồi **35,6%**, cách làm mà bài báo đề xuất đạt **83,4%**. Mô hình khác, miền khác thì con số có thể khác hẳn. Điều đáng chú ý là teacher đã được chọn đúng mà cách làm tiêu chuẩn vẫn bỏ lại gần hai phần ba quãng đường. Phần ấy rơi đi đâu?

[[3 anim]]
% scene=budget id=anim-mr3-1
.lens Cùng một ngân sách, chia theo những cách khác nhau. Để ý miền có câu trả lời ngắn được phần bao nhiêu.
[[/]]

[[4 conceptlab]]
% model=cost id=mr3-lab-1
.lens Tăng số máy và chi phí truyền thông. Thời gian chờ có thể giảm trong khi tổng giờ máy phải trả lại tăng; tìm điểm mà thêm máy không còn đáng.
[[/]]

## MR3.2 | Cách lấy trung bình chính là một lựa chọn về mục tiêu

Chỗ đầu tiên đáng soi là dòng code gộp loss của cả batch thành một số. Dòng ấy thường chỉ là một lệnh `mean()`, nhưng nó quyết định miền nào được nghe nhiều hơn. [SF3](lesson:sft-packing) và [PG5](lesson:pg-weighting) đã soi đúng chữ `mean` này, khi phiếu được chia theo token hoặc theo câu trả lời. Có nhiều teacher thì thêm một tầng nữa là miền, và hai cách gộp sau hay được dùng:

[[6 mathdeep]]
% công thức (giữ nguyên): \mathcal L_{\mathrm{token}}=\frac{\sum_{d=1}^{D}\sum_{i=1}^{n_d}\sum_{t=1}^{T_{di}}\ell_{dit}}{\sum_{d=1}^{D}\sum_{i=1}^{n_d}T_{di}},\qquad \mathcal L_{\mathrm{domain}}=\frac{1}{D}\sum_{d=1}^{D}\frac{\sum_{i,t}\ell_{dit}}{\sum_i T_{di}}
.name Trung bình trên mọi token, và trung bình đều theo miền
.read
- d :: Chỉ số của miền, ví dụ toán hay làm theo chỉ dẫn.
- T_{di} :: Số token được tính loss trong câu trả lời thứ $i$ của miền $d$.
- \ell_{dit} :: Loss tại một token.
- \mathcal L_{\mathrm{domain}} :: Mỗi miền một phiếu như nhau. Bên trong một miền, câu dài vẫn nặng hơn câu ngắn.
.whole Công thức bên trái đổ mọi token vào một rổ rồi chia đều. Công thức bên phải tính trung bình cho từng miền trước, rồi mới lấy trung bình các miền.
.intuition Hai người cùng góp ý trong một cuộc họp, một người nói 2.000 từ, người kia 100 từ. Nếu tính theo số từ, cuộc họp gần như chỉ nghe người thứ nhất, dù mỗi người đều được mời đúng một lần.
.origin Phân tích này nối nhận xét của Open-MOPD về chênh lệch độ dài giữa các miền với kết quả của From Gradients to Capabilities về cách lấy trung bình loss.
[[/]]

Thay số nhỏ vào cho dễ thấy. Miền A có chín token, loss mỗi token là $1$. Miền B có đúng một token, loss $3$. Công thức bên trái cho $(9\times1+3)/10=1{,}2$, gần như chỉ nghe A. Công thức bên phải cho $(1+3)/2=2$, mỗi miền một nửa.

[[7 viz]]
% id=budget
[[/]]

## MR3.3 | Ba thủ phạm cần kiểm tra riêng

Độ dài câu trả lời mới là nghi phạm đầu tiên. Khi một miền bị bỏ quên, hãy lần lượt xem đủ ba nguyên nhân sau, vì mỗi nguyên nhân cần một cách chữa khác nhau.

1. **Độ dài.** Miền có câu trả lời dài hơn sẽ chiếm nhiều token hơn, nên chiếm phần lớn loss.
2. **Tốc độ học.** Các miền tiến bộ nhanh chậm khác nhau, trong khi ngân sách chia cố định từ đầu tới cuối.
3. **Reward đã cũ.** Trong OPD, reward của một token là log-ratio, tức log-xác suất teacher trừ log-xác suất student. Nó được tính lúc thu rollout rồi dùng lại qua nhiều bước cập nhật, trong khi student thì đổi sau mỗi bước. Chuyện này xảy ra cả khi trainer chạy đồng bộ.

Cả ba đều sạch thì mới tới lượt nghi các teacher kéo tham số về những hướng chống nhau. Nghi phạm ấy khó đo hơn nhiều, và MR5 dành riêng cho nó.

[[10 code]]
.title Mỗi miền được bao nhiêu phần tiếng nói?
.prompt Mỗi miền có 8 câu trả lời. Câu toán dài 1.600 token, câu làm theo chỉ dẫn dài 120 token. Tính tay phần token của mỗi miền khi lấy trung bình trên mọi token, rồi tính hệ số cần nhân vào loss để hai miền ngang nhau.
.explain Kết quả là toán chiếm $0{,}9302$, chỉ dẫn chiếm $0{,}0698$. Hệ số cân bằng là $0{,}5375$ và $7{,}1667$. Cho hai miền bằng nhau là một lựa chọn rõ ràng và dễ giải thích, nhưng chưa chắc tốt nhất: miền khó hơn có thể đáng được phần nhiều hơn.
[[/]]

:::warn Ngân sách token chưa phải lời giải thích cho mọi trường hợp
Trong benchmark của Open-MOPD, ngân sách token là nút thắt chính. Ở thiết lập khác, xung đột gradient hay xung đột giữa các bước cập nhật vẫn có thể là thủ phạm. Đừng mang các tỉ lệ phần trăm ở trên sang mô hình của bạn khi chưa tự đo.
:::

[[12 reflist]]
[[/]]

[[13 gpulab]]
.goal Huấn luyện một student tí hon bằng policy gradient, với hai teacher và hai miền có câu trả lời dài ngắn khác nhau. So hai cách lấy trung bình loss: trên mọi token và đều theo miền. Lab dùng SGD để hiệu ứng của trọng số lộ rõ, chạy được trên CPU, và không nhằm tái lập các con số của Open-MOPD.
.expect Khi lấy trung bình trên mọi token, miền ngắn còn cách teacher xa hơn hẳn: chạy với seed có sẵn trên CPU, KL của nó còn khoảng $0{,}031$, trong khi miền dài đã xuống khoảng $0{,}0001$. Đổi sang trung bình theo miền, cả hai đều dưới $0{,}001$. Hãy đổi seed vài lần để chắc rằng đó không phải do may rủi. Sau đó thay SGD bằng AdamW và đoán trước kết quả: khác biệt gần như biến mất, vì ở đây hai miền dùng tham số riêng và Adam tự chỉnh lại độ lớn bước đi. MR5 giải thích kỹ chuyện này.
.map
- Rollout student hiện tại :: `torch.multinomial` lấy token từ chính student ở mỗi bước. Không có câu trả lời nào của teacher được chuẩn bị sẵn.
- Reverse KL estimator :: Advantage là $\log p_{\text{teacher}}-\log p_{\text{student}}$ tại token vừa lấy, đã ngắt gradient, rồi nhân với $\log p_{\text{student}}$ theo kiểu score function.
- Loss reduction :: `global-token` lấy trung bình trên mọi token; `equal-domain` lấy trung bình từng miền rồi mới gộp.
- Diagnostic :: KL từ teacher tới student chỉ dùng để theo dõi. Mục tiêu đang tối ưu là chiều ngược lại.
[[/]]

## MR3.4 | Từ số token tới bước cập nhật thật

Ta làm chậm lại ví dụ trong code, bắt đầu với thủ phạm thứ nhất. Tám câu toán, mỗi câu 1.600 token, là 12.800 token. Tám câu chỉ dẫn, mỗi câu 120 token, là 960 token. Cả batch có 13.760 token. Khi lấy trung bình trên mọi token, toán chiếm $12\,800/13\,760\approx93{,}02\%$, chỉ dẫn được $6{,}98\%$. Đây là phần **trọng số trong loss**. Nó chưa phải phần thay đổi của tham số, vì các gradient có thể triệt tiêu nhau, optimizer có momentum, và hai miền dùng chung nhiều tham số.

Muốn hai miền ngang nhau thì mỗi miền phải góp nửa batch, tức nặng bằng $13\,760/2=6\,880$ token. Toán đang có 12.800 token, nên mỗi token toán chỉ được tính $6\,880/12\,800=0{,}5375$. Chỉ dẫn mới có 960 token, nên mỗi token phải tính thành $6\,880/960\approx7{,}1667$. Nhân hai hệ số ấy vào loss trước khi lấy trung bình cả batch là xong.

Còn một cách thứ ba là cho mỗi *câu trả lời* trọng số bằng nhau. Nó chỉ trùng với cách chia đều theo miền khi số câu ở các miền bằng nhau. Và ngay trong một miền, nếu câu dài ngắn chênh nhiều, trung bình theo token vẫn ưu ái câu dài. Vì vậy, khi viết "đã cân bằng", hãy ghi cả hai tầng: chia giữa các miền thế nào, chia bên trong miền thế nào.

Cân bằng xong số token, thủ phạm thứ hai vẫn còn đó. Giả sử student đã gần đuổi kịp thầy dạy chỉ dẫn mà toán còn xa. Chia đôi ngân sách lúc này là phí một nửa cho những gradient đã nhỏ. Nghe vậy, ta muốn dồn cho miền còn kém. Nhưng một miền đứng yên vì thiếu tín hiệu tốt thì rót thêm bao nhiêu cũng vậy. Muốn phân bổ theo khoảng cách còn lại, bạn cần một thước đo tiến bộ có ý nghĩa, cùng một mốc so sánh, và kiểm soát được nhiễu của validation. Miền có loss lớn nhất chưa chắc là miền đáng được ưu tiên nhất.

Thủ phạm thứ ba kín đáo hơn. Ta thường dùng lại một batch qua nhiều bước cập nhật cho đỡ tốn. Log-ratio giữa teacher và student được tính lúc thu rollout, còn student thì đã đổi sau mỗi bước, nên tín hiệu ngày càng cũ. Có ba cách chữa, mạnh nhẹ khác nhau. Nhẹ nhất là tính lại reward trên chính các token ấy: phần student trong tín hiệu được làm mới, nhưng prefix vẫn là prefix cũ. Mạnh hơn một chút là nhân thêm importance ratio, tức xác suất student hôm nay viết token này chia cho xác suất student lúc thu rollout. Đó chính là tỉ số của PPO ở [R4](lesson:rl-ppo), và nó sửa chuyện token được rút từ một policy đã cũ. Triệt để nhất, và cũng tốn nhất, là thu lại rollout mới. Ba cách chữa ba mức độ cũ khác nhau, nên khi báo cáo đừng gọi chung là "đã làm mới".

Muốn biết ai là thủ phạm trong hệ thống *của bạn*, hãy thêm từng thứ một. Đầu tiên, chỉ đổi cách lấy trung bình, giữ nguyên seed, prompt, teacher và tổng token. Rồi thêm lịch phân bổ động. Rồi mới thêm làm mới reward. Ở mỗi bậc, ghi số token thực sự được tính sau mặt nạ, độ lớn reward, gradient norm và đường học của từng miền. Báo cả miền kém nhất cạnh trung bình các miền, kẻo một miền lớn che mất cú tụt của miền nhỏ. Nếu cách mới gọi teacher nhiều hơn, baseline cũng phải được cấp cùng số lần gọi hoặc cùng thời gian chạy; cùng số bước optimizer chưa phải là cùng chi phí.

Cũng có lúc bạn sửa trọng số mà chẳng thấy gì đổi. Lab ở trên cho thấy một lý do: khi hai miền dùng hai nhóm tham số riêng, Adam gần như không quan tâm gradient bị nhân với hằng số nào. Nó chia trung bình của gradient cho căn của trung bình bình phương gradient; nhân gradient với $c$ thì tử và mẫu cùng lớn lên $c$ lần rồi triệt tiêu, như [OP2](lesson:opt-adaptive) đã tính. Khi các miền dùng chung nhiều tham số, momentum hay phép làm tròn BF16 lại có thể làm kết quả đổi theo hướng khác. Gặp trường hợp ấy, đừng vội kết luận ngân sách không quan trọng. Hãy đo tham số đã thực sự dịch bao xa, và xem miền kia còn gradient nào sống sót sau clipping và mặt nạ không. Có số đo rồi hãy nói về cơ chế.

## MR3.5 | Trước khi làm router thông minh, hãy chạy ba mốc đơn giản

Tìm ra chỗ hỏng rồi, ai cũng muốn chữa bằng một bộ chọn teacher cầu kỳ. Làm vậy ngay thì sau này khó biết nó có ích hay không, vì chẳng có gì để so. Hãy giữ nguyên teacher, prompt, ngân sách token và cách đánh giá, rồi chạy ba mốc: không cập nhật gì, chỉ dùng một teacher, và trộn các teacher theo tỉ lệ cố định. Tách chi phí gọi teacher và bộ kiểm tra khỏi chi phí cập nhật. Đừng dừng ở loss so với teacher; loss giảm chưa nói lên student làm việc tốt hơn. Đồ án về chọn teacher và giữ kỹ năng ở D5 dùng đúng các mốc này, và MR10 chỉ cách viết giả thuyết cùng đối chứng quanh chúng.

## MR3.6 | Cùng 10.000 nhãn, giá có thể khác xa

Cả hai mục trên đều dặn "giữ cùng ngân sách", nhưng đếm ngân sách bằng gì? Lấy hai công thức huấn luyện đều nhờ teacher gắn nhãn 10.000 vị trí. Công thức A chấm 100 chuỗi dài 100 token. Công thức B chấm 10 chuỗi dài 1.000 token. Trên giấy, số nhãn như nhau. Trên máy thì khác: attention, phần đệm, cách gom batch, cache và bộ nhớ đều phụ thuộc độ dài chuỗi, nên thời gian chờ có thể chênh nhiều. Nếu bạn chỉ hỏi teacher ở vài vị trí thưa, nằm trong những prefix rời rạc, phần xử lý prefix còn có thể phải lặp lại nhiều lần.

Vì vậy hãy ghi số token đầu vào của teacher, số vị trí được chấm, số yêu cầu, phần đệm, và thời gian thật nếu đã chạy. Khi muốn nói "cách này hỏi teacher hiệu quả hơn", đặt điểm nhiệm vụ cạnh chi phí teacher. [OD3](lesson:od-query-design) có ví dụ hai cách chọn vị trí cho cùng đóng góp trung bình mà phương sai khác nhau.

## MR3.7 | Hai núm vặn: chọn miền bao nhiêu lần, nhân loss bao nhiêu

Muốn một miền có trọng số lớn hơn, bạn có thể gọi nó ra thường xuyên hơn, hoặc nhân loss của nó lên. Gọi $\rho_d$ là xác suất chọn miền $d$ và $\lambda_d$ là hệ số nhân vào loss trung bình của miền ấy. Tính trung bình, trọng số thật là tích $\rho_d\lambda_d$. Muốn đạt trọng số $w_d$ thì đặt $\lambda_d=w_d/\rho_d$, miễn là miền ấy có được chọn. Chẳng hạn miền chỉ dẫn được chọn một phần mười số lần mà bạn muốn nó nặng một nửa, thì $\lambda=0{,}5/0{,}1=5$. Miền càng hiếm được chọn thì hệ số càng lớn, và phương sai tăng theo: lâu lâu mới có một batch, mà batch nào cũng đẩy rất mạnh.

Cũng đừng nhầm ba thứ nghe giống nhau. Chọn các miền đều nhau chưa cho số token bằng nhau, vì độ dài khác nhau. Trọng số bằng nhau cũng chưa cho tiến bộ bằng nhau.

Còn nếu để ngân sách tự chạy theo tiến bộ của từng miền, bạn đang lắp một bộ điều khiển. Hãy ghi nó nhìn chỉ số nào, trễ bao lâu, mỗi miền được bảo đảm tối thiểu bao nhiêu, và tín hiệu nhiễu tới đâu. Coi chừng một tín hiệu dễ hiểu lầm: KL của một miền đi ngang. Có thể miền ấy đã học xong. Cũng có thể các teacher bất đồng nên KL không xuống thấp hơn được, nhãn bị sai, hoặc student không đủ sức. [MI1](lesson:mi-objectives) tách các khả năng này, còn [MI2](lesson:mi-teacher-complementarity) tính được phần KL do teacher bất đồng.

:::far Một phép chia gặp ở bốn nơi
$w_d/\rho_d$ có dạng "muốn bao nhiêu, chia cho thực tế đã chọn bao nhiêu". [MT2](lesson:mt-data-mixtures) dùng nó để bù khi bốc lệch nguồn dữ liệu. [OD3](lesson:od-query-design) chia đóng góp cho xác suất được hỏi teacher. Importance weight ở F1 là $p/q$, còn PPO chia policy mới cho policy cũ. Vì chung một dạng nên chúng hỏng cùng một kiểu: mẫu số bằng 0 thì không bù được gì, mẫu số nhỏ thì đúng về trung bình mà rất ồn.
:::

## MR3.8 | "Tốt nhất" theo thước nào?

Tốt nhất sau 50 bước cập nhật, tốt nhất sau 10 triệu token sinh ra, và nhanh nhất chạm mục tiêu có thể là ba công thức huấn luyện khác nhau. Nên hãy chọn thước trước khi trao giải.

Với MOPD, chi phí chạy teacher phải tính vào chi phí tăng thêm. Nếu bạn nói về cả quy trình từ đầu tới cuối, hãy tính luôn chi phí tạo và chọn teacher, kèm cách chia phần dùng chung. Cũng đừng nhân mọi token với cùng một đơn giá, vì đọc prompt, sinh từng token và lan truyền ngược có tốc độ khác nhau.

[NE1](lesson:ne-efficiency) có ví dụ: tạo teacher tốn $C_T=900$, mỗi student tốn $C_S=100$. Làm một student thì giá là $1\,000$. Làm chín student thì mỗi student gánh $900/9+100=200$. Con số đẹp hơn nhiều, nhưng nó chỉ nói về cách chia tiền; các student có tốt như nhau không, cả quy trình có nhanh hơn không là chuyện khác. [NE2](lesson:ne-scheduling) giúp bạn phân biệt tổng công việc với thời gian chờ khi các công đoạn chạy gối lên nhau.

## MR3.9 | Thêm một chiều nữa: mức nỗ lực

Các mô hình gần đây cho chọn mức nỗ lực: thấp, cao, tối đa. Nếu bạn lấy cùng số prompt và số câu trả lời ở mỗi mức, trông rất công bằng. Thật ra câu ở mức tối đa dài hơn nhiều, nên số token sinh ra, số token được chấm và thời gian chạy lệch hẳn nhau. Lại đúng câu chuyện độ dài ở đầu bài, chỉ thay miền bằng mức nỗ lực.

Ở chương 10, Kimi đặt ngưỡng độ dài cho mỗi bài là $\tau b_0$: $b_0$ là số token mô hình ban đầu dùng cho bài ấy, $\tau$ là hệ số nới hay siết. Dùng cách này cho nhiều miền thì phải ghi $b_0$ và $\tau$ theo từng miền, kèm đơn vị; lượt gọi công cụ, kết quả công cụ trả về và công việc của bộ chấm cần đếm riêng. Trước khi nói "đã cân bằng", hãy ghi tỉ lệ lấy mẫu $\rho(d,e)$ của từng cặp miền $d$ và mức nỗ lực $e$, độ dài câu trả lời, và thứ tự lấy trung bình. [KC1](lesson:kc-effort-budgets) có bài toán chia ngân sách dưới ràng buộc để bạn tập, [KC2](lesson:kc-clipped-signals) cho chặn phần đuôi khi đặt ngưỡng cắt tín hiệu. Còn khi mỗi bước cập nhật rẻ đi mà phải chạy nhiều bước hơn, có lợi hay không là câu hỏi của [NE1](lesson:ne-efficiency).

## MR3.10 | Cẩn thận với một phân số có mẫu số nhỏ

Quay lại phần khoảng cách được phục hồi ở đầu bài. Viết gọn, $H=(S-B)/(O-B)$, với $B$ là điểm mốc dưới, $O$ là điểm mốc trên và $S$ là điểm của student, đo cùng một cách. Nó trông giống phần trăm nên dễ bị đọc như xác suất.

Thử $B=50$, $O=50{,}1$, $S=50{,}08$: $H=0{,}08/0{,}1=0{,}8$, tức phục hồi 80%. Giờ giả sử ta đo lại mốc trên và được $O=50{,}05$. Student không đổi gì cả, mà $H=0{,}08/0{,}05=1{,}6$. Còn nếu $O=B$ thì không tính được. Một sai số rất nhỏ ở mốc trên đủ làm tỉ lệ nhảy gấp đôi, vì mẫu số quá nhỏ.

Từ đó có ba thói quen nên giữ. Luôn báo điểm thô và mẫu số bên cạnh $H$. Nói rõ mốc trên được đo thế nào; oracle routing trong Open-MOPD là công cụ phân tích, chưa phải bộ chọn teacher triển khai được, cũng chưa phải giới hạn trên của mọi student. Và khi tính độ bất định của $H$, giữ nguyên việc ba điểm số cùng đo trên một bộ prompt; lấy mẫu lại từng điểm như thể chúng độc lập sẽ cho khoảng sai. MR9.8 sẽ gặp lại đúng phân số này, tính riêng cho từng miền.

## MR3.11 | Đổi ngân sách thì thật ra ta đang đổi cái gì?

Ta gom cả bài lại bằng cách đi từ núm vặn tới kết quả. Bạn vặn *trọng số loss*. Thứ thay đổi trong mô hình là *tham số*. Giữa hai thứ ấy có tham số dùng chung, gradient tương quan với nhau, clipping và momentum của Adam, nên hai miền được trọng số ngang nhau vẫn có thể kéo tham số đi với lực khác nhau. Nếu trọng số lại được tính từ student hiện tại, gradient đầy đủ còn có một đường qua chính trọng số; ngắt đường ấy đi là một cách cập nhật khác, như [RF1](lesson:rf-moving-objectives) đã phân tích.

Đồng hồ cũng có nhiều cái: reward, rollout và nhãn teacher có thể được làm mới ở những lúc khác nhau, và chấm lại một rollout cũ bằng reward mới không biến nó thành rollout của student hôm nay.

Vì vậy sổ ngân sách nên ghi token sinh ra, token được chấm, token đầu vào, số vị trí đã chọn, số lần gọi và số lần trúng cache, số bước cập nhật và thời gian thật. Chọn **một** cột làm ràng buộc chính để so sánh, các cột còn lại thì báo kèm. Lúc đó câu "ngân sách này tốt hơn" mới có nghĩa: tốt hơn theo chỉ số nào, dưới ràng buộc nào, trong vùng hoạt động nào đã đo.

[[37 quiz]]
.qs
Q: Hai miền có số prompt bằng nhau. Lấy trung bình loss trên mọi token thì hai miền có cân bằng không?
A) Có, vì số prompt bằng nhau
*B) Không, nếu câu trả lời của hai miền dài ngắn khác nhau
C) Có, nếu dùng đủ 8 teacher
D) Có, nếu learning rate như nhau
E: Mỗi token một phiếu, nên miền có câu dài được nhiều phiếu hơn. Trong ví dụ của bài, toán chiếm tới 93% dù hai miền có cùng 8 câu.

Q: Hai con số 35,6% và 83,4% trong bài nói về điều gì?
A) Mức cải thiện mà mọi mô hình đều đạt được khi dùng MOPD
*B) Phần khoảng cách được phục hồi trong benchmark của Open-MOPD
C) Tỉ lệ lỗi của GRPO
D) Phần token của teacher bị che bởi mặt nạ
E: Đó là quãng đường student đi được từ mốc SFT trộn tới mốc RL có định tuyến, đo với SmolLM3-3B-Base và oracle routing. Thiết lập khác thì phải đo lại.

Q: Mốc dưới $B=50$, mốc trên $O=50{,}05$, student $S=50{,}08$. Phần khoảng cách được phục hồi $H$ bằng bao nhiêu?
*A) $1{,}6$
B) $0{,}8$
C) Không thể lớn hơn $1$ nên phải là $1$
D) $0{,}03$
E: $H=0{,}08/0{,}05=1{,}6$. Tỉ lệ này vượt $1$ khi student cao điểm hơn mốc trên. Mẫu số ở đây rất nhỏ, nên hãy đọc nó cùng điểm thô.

Q: Bạn chấm lại các rollout cũ bằng phiên bản reward mới nhất. Chúng có trở thành on-policy với student hiện tại không?
A) Có, vì reward đã mới
*B) Không, vì các token ấy vẫn do student cũ sinh ra
C) Có, miễn là giữ nguyên prompt
D) Có, nếu KV cache vẫn còn
E: Reward mới chỉ đổi điểm số gắn vào rollout. Phân phối đã sinh ra rollout thì vẫn là của phiên bản student ngày trước. Muốn on-policy, phải sinh lại.
[[/]]

[[38 summary]]
.items
- Dùng oracle routing để loại nghi vấn chọn nhầm teacher. Lúc đó bạn mới nhìn rõ phần hỏng do chia ngân sách.
- Trước khi thay đổi mục tiêu, hãy đo ba thứ: mỗi miền chiếm bao nhiêu token, mỗi miền tiến bộ nhanh chậm ra sao, và reward đang dùng đã cũ bao nhiêu bước.
[[/]]
