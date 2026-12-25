@lesson orl-model-based | O8 | Model-based Offline RL: Model Exploitation, MOPO/MOReL & Uncertainty Contracts
@sig meaning.h3.p.p.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Offline RL dùng mô hình môi trường: MOPO, MOReL và cái bẫy lạc quan
@short
Offline RL dùng mô hình môi trường
@lede
Không được chạm vào môi trường thật, ta dựng một bản mô phỏng từ dữ liệu cũ rồi luyện trong đó. Nhưng bản mô phỏng có chỗ sai, và một planner giỏi sẽ tìm ra đúng những chỗ sai có lợi cho nó.
@studio
- Kể lại cho một người chưa học RL: vì sao lập kế hoạch càng giỏi trong một mô hình sai thì kết quả thật có thể càng tệ? Dùng hai hành động A và B trong bài làm ví dụ.
- Tự tính lại từ đầu: giá trị thật $(6,1)$, giá trị theo mô hình $(6,9)$, điểm sau khi phạt bằng sai số thật và bằng sai số ước lượng, rồi cận sai lệch sau $H$ bước. Ở mỗi bước, nói rõ bạn đang dùng giả định nào.
- Bạn được giao đánh giá một agent học từ nhật ký của nhà máy. Hãy viết một phiếu về độ bất định của mô hình: nó đã được kiểm tra ở vùng nào, rollout dài bao nhiêu và bắt đầu từ đâu, con số bất định là cận thật hay chỉ là dấu hiệu, và ai đánh giá độc lập.
@body

[[0 meaning]]
.why Khi không thể thử thêm ngoài đời, học một mô hình môi trường rồi luyện trong đó là ý tưởng rất hấp dẫn: bạn có thể sinh ra bao nhiêu kinh nghiệm cũng được. Điều cần học là phần kinh nghiệm ấy đáng tin tới đâu, và khi không chắc thì nên phạt thế nào.
.learn
- Tính được một ví dụ nhỏ trong đó lập kế hoạch chính xác lại chọn nhầm hành động.
- Dùng khoảng cách TV để chặn sai số của giá trị kỳ vọng, và phân biệt một cận thật với một dấu hiệu bất định.
- Hiểu MOPO và MOReL xây một bài toán bi quan ra sao, và vì sao nhiều mô hình cùng đồng ý vẫn có thể cùng sai.
- Biết cần ghi lại những gì về rollout, dữ liệu mô phỏng và cách đánh giá.
.pre O1 về chỗ dữ liệu im lặng; O3 về critic bi quan; O7 về phạt mềm và cấm cứng; R15 về mô hình môi trường, planner và tưởng tượng ngắn.
.next O9 học policy bằng mô hình chuỗi; W1 dùng mô hình khi được phép tương tác thật; RM4 gặp cùng căn bệnh ở reward model; R14 về cách đánh giá policy.
[[/]]

Bài trước giữ policy an toàn bằng cách giới hạn những hành động nó được chọn. Cái giá là policy không bao giờ được tập những chuỗi hành động chưa ai làm. Hôm nay ta thử một hướng khác: dùng chính dữ liệu ấy để học xem môi trường phản ứng thế nào, rồi cho policy luyện tập trong bản sao đó.

## O8.1 | Luyện trong bản mô phỏng có còn là offline không?

Cách làm gồm hai bước. Trước hết, từ dữ liệu cố định, ta học một mô hình dự đoán trạng thái kế tiếp và reward. Sau đó ta dùng mô hình để lập kế hoạch, hoặc để sinh thêm các bước chuyển tưởng tượng cho policy học. Trong suốt quá trình này không có tương tác thật nào được thu thêm, nên đây vẫn là offline RL.

Các bước chuyển tưởng tượng ấy là kết quả tính toán từ những gì mô hình tin. Sinh thêm một triệu bước cũng không cho bạn thêm một quan sát mới nào về thế giới. Cái được là policy có thể thử những chuỗi hành động chưa ai làm; cái mất là nó cũng có thêm cơ hội lợi dụng chỗ mô hình sai. [R15](lesson:rl-model-based) đã giải thích vai trò của mô hình (đoán chuyện gì xảy ra), critic (đoán được bao nhiêu điểm) và planner (dùng mô hình để tính trước). Câu hỏi riêng của bài này là: khi không có phản hồi thật để sửa sai, ta nên tin mô hình *ở vùng nào*?

Kiểm tra trên dữ liệu giữ lại chưa trả lời được câu ấy. Dữ liệu giữ lại cũng do policy cũ tạo ra, nên sai số thấp ở đó chỉ nói mô hình đúng trên đường đi cũ. Policy mới có thể rẽ sang đường khác.

## O8.2 | Chỉ một bước đi cũng đủ để bị lừa

Có hai hành động A và B. Mỗi hành động dẫn tới trạng thái tốt, đáng $10$ điểm, hoặc trạng thái xấu, đáng $0$ điểm. Xác suất tới trạng thái tốt ngoài đời là $(0{,}6;\ 0{,}1)$, còn mô hình tin là $(0{,}6;\ 0{,}9)$. Nó đúng về A và quá lạc quan về B.

Nhân xác suất với $10$ điểm, giá trị kỳ vọng thật là $(6,1)$, còn giá trị theo mô hình là $(6,9)$. Một planner tính toán hoàn hảo sẽ chọn B và nhận về trung bình $1$ điểm thay vì $6$. Planner không làm sai phép tính nào cả; nó trả lời đúng câu hỏi, nhưng câu hỏi được đặt trong một thế giới không có thật.

Hiện tượng này gọi là model exploitation, tức khai thác lỗi của mô hình. Phép max luôn đi tìm con số lớn nhất, mà chỗ mô hình đoán lố lại chính là nơi có con số lớn. Bạn đã thấy phép max nhặt lỗi như vậy ở O1, khi $Q$ quá lạc quan về hành động lạ. Lần này lỗi nằm ở mô hình thay vì ở critic, và hệ quả vẫn trái trực giác: tối ưu mạnh hơn chưa chắc đã tốt hơn. Nếu chỉ nhìn điểm số do mô hình báo về, bạn sẽ không bao giờ phát hiện ra.

[[7 anim]]
% scene=rollouterr id=anim-orl-model-based-1
.lens So hai cách dùng mô hình: tưởng tượng một mạch dài, hoặc cứ hai bước lại quay về một trạng thái có thật. Trong offline RL, trạng thái có thật ấy phải lấy từ dữ liệu cũ.
[[/]]

[[8 conceptlab]]
% model=model_bias id=orl-model-based-lab-1
.lens Phạt B theo sai số ước lượng, rồi đổi sang sai số thật. Cùng một công thức phạt, khi nào planner mới chịu quay về A?
[[/]]

## O8.3 | Sai số nào của mô hình thật sự làm hại policy?

Mô hình nào cũng sai chỗ này chỗ kia, nên ta cần biết sai kiểu nào thì đáng lo. Gọi $V(s')$ là giá trị của trạng thái kế tiếp. Với việc ra quyết định, thứ đáng lo là độ lệch giữa hai giá trị kỳ vọng, một tính trong thế giới thật $P$, một tính trong mô hình $\hat P$:

$$\mathbb{E}_{s'\sim P}[V(s')]-\mathbb{E}_{s'\sim\hat P}[V(s')]$$

Đoán đúng trạng thái trung bình vẫn chưa đủ, vì $V$ thường không tuyến tính. Giữa hai kết quả "rơi xuống vực bên trái" và "rơi xuống vực bên phải", trạng thái trung bình lại là đi giữa đường, giống chiếc xe và cột điện ở R15.4.

Có một cách chặn gọn gàng, dùng khoảng cách total variation (TV) đã gặp ở R15.5: một nửa tổng chênh lệch tuyệt đối giữa hai phân phối. Nếu $V$ nằm trong một khoảng có bề rộng $S$, độ lệch trên không vượt quá $S\cdot\mathrm{TV}(P,\hat P)$.

:::slow Vì sao là bề rộng nhân với TV?
Hãy coi xác suất như $100$ hạt đậu chia vào hai cốc "tốt" và "xấu". Với B, thế giới thật để $10$ hạt ở cốc tốt, mô hình để $90$. Muốn sửa mô hình cho đúng, bạn phải dời $80$ hạt, tức $0{,}8$ tổng số đậu. Con số $0{,}8$ ấy chính là TV. Mỗi lần dời, giá trị đổi nhiều nhất bằng khoảng cách giữa cốc tốt nhất và cốc tệ nhất, ở đây là $10$. Vậy độ lệch không quá $10\times0{,}8=8$.
:::

Trong ví dụ của ta $S=10$, TV của A và B là $(0;\ 0{,}8)$. Trừ $10\times\mathrm{TV}$ khỏi giá trị theo mô hình, ta được $(6,\ 9-8)=(6,1)$. Planner quay lại chọn A.

Nhưng ai cho ta biết con số $0{,}8$? Trong bài, ta biết vì tự đặt ra thế giới thật. Ngoài đời, ta chỉ có một ước lượng. Giả sử nó báo sai số $0{,}05$ cho cả hai hành động. Mỗi bên bị trừ $10\times0{,}05=0{,}5$, điểm sau phạt thành $(5{,}5;\ 8{,}5)$, và planner vẫn chọn B. Công thức phạt không đổi, chỉ con số đưa vào là sai. Muốn gọi một điểm bất định là **cận của sai số**, bạn phải có giả định, có kiểm định hoặc có dữ liệu ở đúng vùng đó làm chỗ dựa.

## O8.4 | MOPO phạt điểm, MOReL dựng hàng rào

Hai bài báo dưới đây đều cố tình làm cho thế giới tưởng tượng kém hấp dẫn đi ở những chỗ mô hình không chắc. Cách làm thì khác nhau, và bạn sẽ nhận ra cặp "phạt mềm hay cấm cứng" của O7, lần này áp lên thế giới thay vì áp lên policy.

MOPO trừ thẳng vào reward: bước chuyển nào mô hình thấy bất định thì reward bị giảm, theo một hệ số do ta chọn. Phần lý thuyết của bài nối sai số động lực học với chênh lệch giá trị, theo tinh thần của mục vừa rồi. Khi cài đặt, độ bất định được lấy từ một nhóm mô hình, và phép đo ấy chưa chắc thỏa các giả định của định lý.

MOReL chia không gian thành vùng "đã biết" và "chưa biết". Hễ rollout bước vào vùng chưa biết, nó rơi vào một trạng thái hấp thụ với kết quả xấu và không đi tiếp được nữa. Chất lượng của cách này dựa vào bộ phát hiện vùng chưa biết và ngưỡng ta đặt; nhãn "đã biết" là phán đoán của thuật toán, nó vẫn có thể nhầm.

Hai cách đều giúp policy bớt liều. Không cách nào tạo ra được thông tin mà dữ liệu cũ vốn không có.

## O8.5 | Hai chuyên gia cùng nói một câu, và cùng sai

Cách phổ biến để đo độ bất định là huấn luyện vài mô hình rồi xem chúng bất đồng tới đâu. Suy luận nghe rất hợp lý: nếu tất cả cùng nói một điều thì chắc là đúng. Thử với hành động B: hai mô hình cùng dự đoán xác suất tốt là $0{,}9$. Độ bất đồng bằng $0$. Còn xác suất thật là $0{,}1$.

Chuyện này xảy ra vì các mô hình thường học từ cùng một bộ dữ liệu, cùng kiến trúc, cùng cách tối ưu, nên chúng chia sẻ cùng một định kiến. Độ bất đồng đo xem các mô hình khác nhau bao nhiêu, còn cả nhóm cách sự thật bao xa thì nó không thấy.

Bạn có thể kiểm tra thêm bằng likelihood trên dữ liệu giữ lại, phân phối của sai số, độ hiệu chuẩn (khi mô hình nói "chắc $90\%$" thì có đúng khoảng $90\%$ số lần không), và các nhóm dữ liệu cố ý lấy xa vùng quen thuộc. Nếu mọi phép kiểm tra đều nằm gần đường đi cũ, hãy viết thẳng điều đó trong báo cáo. Vùng nào không có dữ liệu để kiểm tra thì kết luận là "chưa biết", đừng để độ bất định ở đó mặc định thành $0$.

[[18 conceptlab]]
% model=coverage id=orl-model-based-lab-2
.lens Hai thế giới đều khớp hoàn toàn với dữ liệu nhưng cho reward của B trái dấu nhau. Hãy nghĩ xem mười mô hình học từ dữ liệu này có cách nào biết mình đang ở thế giới nào không.
[[/]]

:::far Thay mô hình môi trường bằng reward model
Đổi "mô hình môi trường" thành "reward model", đổi "planner" thành "RLHF hoặc best-of-$N$", bạn có nguyên câu chuyện của [RM4](lesson:rm-overoptimization): tối ưu đi tìm chỗ bộ chấm cho điểm lố. Cách chữa cũng giống, lấy trung bình của một nhóm mô hình rồi trừ độ lệch chuẩn. Và nó hỏng theo cùng một kiểu: ở RM4.5, mọi reward model cùng chấm câu lách luật cao hơn, độ lệch bằng $0$, khoản trừ cũng bằng $0$.
:::

## O8.6 | Tưởng tượng bao nhiêu bước thì vừa?

Ta mới xét một bước. Rollout nhiều bước thì sai số cộng dồn. Giả sử ở mỗi bước, dù lịch sử trước đó là gì, phân phối mô hình cũng lệch phân phối thật không quá $\varepsilon$ theo TV. Hãy cho đường tưởng tượng và đường thật đi song song. Ở mỗi bước, khả năng hai đường tách nhau tối đa là $\varepsilon$, nên khả năng chúng đã tách ở đâu đó trong $H$ bước tối đa là $H\varepsilon$. Vì vậy phân phối của cả đường đi lệch không quá $\min(1,H\varepsilon)$, bởi TV không bao giờ vượt quá $1$.

Thay $\varepsilon=0{,}1$. Đi một bước, cận là $0{,}1$. Đi $5$ bước, cận đã là $0{,}5$. Đi $20$ bước, cận chạm $1$, nghĩa là ta không còn bảo đảm được gì. Nhớ rằng $\varepsilon$ ở đây là một cận đúng ở mọi bước. Bạn không được lấy độ bất đồng giữa các mô hình thế vào rồi gọi kết quả là cận.

Vì vậy nhiều phương pháp chọn rollout ngắn, bắt đầu từ các trạng thái có thật trong dữ liệu. Policy ít bị kéo vào vùng tưởng tượng xa xôi hơn, đổi lại nó học trên một phân phối trạng thái khác và tầm nhìn cũng ngắn hơn.

Khi viết báo cáo, hãy ghi rõ trạng thái xuất phát, độ dài rollout, bao lâu cập nhật mô hình một lần, hệ số phạt, và tỉ lệ dữ liệu thật so với dữ liệu mô phỏng trong mỗi batch. Số bước mô phỏng phải để ở một cột riêng, đừng cộng chung với số bước thật.

## O8.7 | Những phần dễ quên của một mô hình môi trường

Mô hình đoán trạng thái rất chuẩn mà policy vẫn tệ, lỗi có thể nằm ở đâu? Trước hết là reward: chấm sai thì policy học sai mục tiêu, dù động lực học (cách trạng thái chuyển từ bước này sang bước kế) hoàn toàn đúng. Kế đến là tín hiệu kết thúc. Bỏ sót một trạng thái kết thúc thật thì giá trị tương lai bị cộng nhầm; báo kết thúc quá sớm thì reward đến muộn bị cắt mất.

Lỗi cũng có thể nằm ở cách biểu diễn trạng thái. Nếu một quan sát đơn lẻ không đủ, mô hình cần nhìn cả lịch sử. Tái tạo lại hình ảnh đẹp chưa cho biết biểu diễn ẩn có giữ đủ thông tin để điều khiển hay không. Các câu hỏi về giới hạn thời gian và biến ẩn ở O1 vẫn còn nguyên ở đây; học thêm một mô hình không làm chúng biến mất.

Khi trộn dữ liệu mô phỏng vào bộ nhớ, hãy giữ ranh giới giữa các episode và đánh dấu nguồn gốc từng dòng. Cách đổi thang reward, hệ số chiết khấu và nhịp thời gian cũng phải khớp với bài toán thật.

## O8.8 | Mô hình có sai số lớn hơn lại hữu ích hơn

Có thể bạn vẫn muốn chọn mô hình bằng MSE, vì nó là con số quen thuộc nhất. Hãy xem ví dụ này trước. Trạng thái kế tiếp thật là $(x,z)=(1,0)$, và giá trị chỉ phụ thuộc tọa độ đầu: $V(x,z)=x$. Mô hình A đoán $(1,10)$, mô hình B đoán $(0,0)$.

Sai số bình phương của A là $10^2=100$, của B là $1^2=1$. Theo thước đo này B hơn hẳn. Nhưng tính $V$ thì A cho $1$, đúng tuyệt đối, còn B cho $0$, lệch $1$. A sai rất nặng ở một tọa độ chẳng ảnh hưởng gì tới điểm số.

Ví dụ này chưa đủ để bỏ MSE. Ngoài đời ta thường chưa biết $V$, và biểu diễn ẩn còn thay đổi cùng policy, nên khó biết trước tọa độ nào quan trọng. Điều nên làm là nói rõ thước đo của bạn liên hệ với nhiệm vụ ra sao. Cũng cần ghi cách chuẩn hóa tọa độ, vì đổi đơn vị của $z$ thôi cũng đủ đảo thứ hạng hai mô hình, hoặc làm khoản phạt nặng nhẹ khác đi. Ở W3 bạn sẽ gặp MuZero, một hệ thống đi hẳn theo hướng của mô hình A: chỉ học những gì giúp đoán reward, value và policy.

## O8.9 | Chọn phiên bản nào để đem ra dùng?

Huấn luyện xong, bạn có vài phiên bản policy và phải chọn một. Lấy cái có điểm cao nhất trong mô hình thì ta rơi lại đúng cái bẫy ở mục O8.2. Dùng mô hình để đánh giá policy từ dữ liệu cũ có thể có ích, nhưng nếu đó là chính mô hình đã dùng để huấn luyện thì hai con số cùng mang một định kiến, chúng không xác nhận cho nhau được.

Một phép so sánh công bằng đặt phương pháp dùng mô hình cạnh phương pháp không dùng mô hình, với cùng dữ liệu và cùng tài nguyên. Chi phí học mô hình phải được tính vào. Nếu bạn có chạy thử vài lần ngoài môi trường thật để chọn phiên bản, hãy ghi số lần ấy ra. Khi chuyển sang giai đoạn được thu thêm dữ liệu, ghi tiếp số tương tác thật, và kiểm tra lại mô hình trên dữ liệu mới.

Đoạn mã dưới đây tính lại toàn bộ ví dụ hai hành động và cận theo số bước. Sau khi đối chiếu, bạn thử tự đặt một ví dụ mới, trong đó ba mô hình đồng ý hoàn toàn mà vẫn dẫn tới lựa chọn sai.

[[31 code]]
.title O8 · Hai hành động, hai cách phạt
.prompt Tính trước trên giấy: giá trị thật và giá trị theo mô hình của A và B, TV của mỗi hành động, điểm sau khi phạt bằng sai số thật và bằng con số $0{,}05$. Sau đó tính $\min(1,H\varepsilon)$ với $\varepsilon=0{,}1$ và $H=1,5,20$.
.explain Kết quả in ra gồm $(6,1)$ so với $(6,9)$; phạt bằng sai số thật cho $(6,1)$, phạt bằng ước lượng cho $(5{,}5;\ 8{,}5)$. Hai mô hình cùng nói $0{,}9$ nên khoảng chênh in ra bằng $0$, dù xác suất thật là $0{,}1$. Các xác suất do ta đặt sẵn, mã không huấn luyện mô hình nào.
[[/]]

[[32 summary]]
.items
- Lập kế hoạch chính xác trong một mô hình sai vẫn có thể chọn hành động tệ, vì phép max tìm tới đúng chỗ mô hình đoán lố.
- MOPO trừ reward ở chỗ bất định, MOReL chặn đường vào vùng chưa biết. Cả hai tốt tới đâu là do ước lượng bất định tốt tới đó, và các mô hình cùng đồng ý vẫn có thể cùng sai.
- Bước chuyển mô phỏng không phải quan sát mới. Hãy ghi riêng dữ liệu thật, dữ liệu mô phỏng và ngân sách đánh giá.
[[/]]

[[33 reflist]]
[[/]]

[[34 quiz]]
.qs
Q: Xác suất tới trạng thái tốt ngoài đời là $(0{,}6;\ 0{,}1)$ cho A và B, mô hình tin là $(0{,}6;\ 0{,}9)$. Trạng thái tốt đáng $10$, xấu đáng $0$. Planner dùng mô hình sẽ chọn gì?
A) A, và nhận đúng $6$ điểm thật
B) B, và nhận đúng $9$ điểm thật
*C) B, vì mô hình báo $9$, dù giá trị thật chỉ là $1$
D) Chọn cái nào cũng như nhau
E: Planner so $6$ với $9$ nên chọn B. Phép tính của nó đúng, nhưng dựa trên xác suất sai.

Q: $V$ nằm trong $[0,10]$ và $\mathrm{TV}(P,\hat P)\le\delta$. Giá trị kỳ vọng sau một bước lệch nhau nhiều nhất bao nhiêu?
A) $\delta/10$
B) $\delta^2$
C) Luôn bằng $0$
*D) $10\delta$
E: Với TV là một nửa tổng chênh lệch tuyệt đối, cận bằng bề rộng khoảng giá trị nhân với TV. Bề rộng ở đây là $10$.

Q: Hai mô hình trong nhóm dự đoán giống hệt nhau, nên độ bất đồng bằng $0$. Ta biết được gì?
*A) Chỉ biết hai mô hình đồng ý, chúng vẫn có thể cùng sai
B) Mô hình đã đúng với thế giới thật
C) Dữ liệu đã phủ đủ vùng này
D) Policy sẽ an toàn
E: Các mô hình học cùng dữ liệu và cùng kiến trúc dễ chung một định kiến. Trong bài, cả hai nói $0{,}9$ trong khi sự thật là $0{,}1$.

Q: Mô hình sinh thêm một triệu bước chuyển. Ta có thêm bằng chứng độc lập về môi trường thật không?
A) Có, dữ liệu nhiều hơn thì bằng chứng nhiều hơn
*B) Không, chúng chỉ lặp lại những gì mô hình đã tin
C) Có, nếu dùng nhiều seed
D) Có, nếu mô hình có tính ngẫu nhiên
E: Mọi bước chuyển đều suy ra từ mô hình, mà mô hình học từ dữ liệu cũ. Vì vậy phải báo số bước thật và số bước mô phỏng riêng ra.

Q: MOPO và MOReL xử lý vùng bất định của mô hình khác nhau thế nào?
A) Cả hai bỏ mô hình đi
B) Cả hai dùng một bộ mô phỏng chính xác
*C) MOPO trừ vào reward, MOReL cho rollout dừng với kết quả xấu khi vào vùng chưa biết
D) Cả hai chỉ là behavior cloning
E: Cả hai đều làm thế giới tưởng tượng kém hấp dẫn đi ở chỗ không chắc. Chúng vẫn dựa vào một ước lượng, và ước lượng đó có thể sai.

Q: Lấy độ bất đồng giữa các mô hình làm $\varepsilon$ rồi dùng cận $\min(1,H\varepsilon)$ thì có đúng không?
A) Đúng, cận này áp dụng cho mọi con số bất định
B) Đúng, nếu $\varepsilon$ nhỏ
C) Đúng, nếu nhóm có nhiều mô hình
*D) Không, $\varepsilon$ phải thật sự chặn được sai số ở mỗi bước
E: Cận được suy từ giả định TV ở mỗi bước không vượt quá $\varepsilon$. Độ bất đồng có thể bằng $0$ trong khi sai số thật rất lớn.

[[/]]
