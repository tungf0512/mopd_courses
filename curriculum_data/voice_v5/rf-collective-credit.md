@lesson rf-collective-credit | RF2 | Nền tảng Collective RL: Joint Likelihood, Counterfactual Credit & Baseline Leakage
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.h3.p.anim.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Chia công trong đội: từ một điểm chung tới gradient đúng
@short
Chia công khi cả đội chung điểm
@lede
Hai người cùng làm một việc, chỉ được điểm khi cả hai làm đúng. Bạn chỉ thấy điểm cuối. Ta sẽ tính tay xem mỗi người nên học được gì, làm sao để bớt nhiễu, và vì sao một cách giảm nhiễu nghe rất hợp lý lại làm cả đội ngừng học.
@studio
- Giải thích cho một bạn vì sao điểm của đội được nhân với tổng score của mọi hành động, và vì sao cùng một tin nhắn lại được đối xử khác nhau ở người viết và người đọc.
- Che bài đi và tính lại bốn con số của ví dụ hai người: gradient $0{,}25$, phương sai $3/16$, phương sai sau khi dùng baseline phản thực $1/32$, và return ước lượng $0{,}25$ khi nhân ratio của cả hai.
- Lấy một đội agent làm việc nối tiếp. Lập bảng: ai hành động, trước đó đã thấy gì, baseline của mỗi người dùng thông tin nào, dữ liệu do phiên bản nào sinh. Khoanh những baseline bị rò rỉ từ phía sau.
@body

[[0 meaning]]
.why Khi nhiều agent dùng chung một policy và cùng nhận một phần thưởng, công thức gradient vẫn là REINFORCE bạn đã biết. Nhưng có vài chỗ rất dễ cài sai: hành động nào được tính, baseline được nhìn thấy gì, dữ liệu cũ phải hiệu chỉnh ra sao. Bài này làm rõ từng chỗ bằng một ví dụ hai người đủ nhỏ để tính hết trên giấy.
.learn
- Suy ra vì sao gradient của cả đội cộng score của mọi hành động, theo thứ tự nhân quả.
- Tính chính xác trung bình và phương sai của gradient khi có và không có baseline phản thực, rồi xem một phản ví dụ khi các agent hành động nối tiếp.
- Phân biệt mặt nạ loss với đóng băng, và importance ratio của cả đội với ratio của một người.
.pre R3 về REINFORCE và baseline; R4 về tỉ số của PPO; PG3 về baseline theo nhóm; PG5 về tử số và mẫu số; MR15 về thưởng cho cả đội; xác suất có điều kiện ở B2.
.next Đọc lại bảng kết quả của MR15 với tờ ghi chú ở RF2.9 trong tay; MR9, SY1 và SY2 về cách chứng minh một hệ thống thật sự tốt lên.
[[/]]

## RF2.1 | Nhiều lần gọi, một policy, một xác suất chung

Một đội có CEO và vài chuyên gia, tất cả là cùng một mô hình với trọng số $\theta$. Ta muốn tăng điểm trung bình của đội. REINFORCE bảo: hãy viết xác suất của toàn bộ những gì đã xảy ra, lấy log, rồi lấy đạo hàm. Vậy ta viết xác suất ấy ra.

Mỗi quyết định thứ $j$ do một agent đưa ra khi đã thấy lịch sử $h_j$ và đang đóng một vai, với xác suất $\pi_\theta(a_j\mid h_j,\text{vai}_j)$. Xếp mọi quyết định theo thứ tự thời gian. Xác suất của cả lần chạy là tích của các xác suất này, nhân với phần của môi trường. Tin nhắn của người trước nằm trong lịch sử của người sau, nên ta không cần giả định các agent độc lập với nhau.

Lấy log, tích thành tổng. Nếu phần của môi trường không chứa $\theta$, đạo hàm của nó bằng 0. Áp mẹo log-derivative như ở [R3](lesson:rl-pg), tức lấy điểm nhân với đạo hàm của log-xác suất (đạo hàm ấy gọi là score), ta còn lại

$$\nabla_\theta\,\mathbb E[R]=\mathbb E\Big[R\sum_j\nabla_\theta\log\pi_\theta(a_j\mid h_j)\Big]$$

Tổng này chạy qua *mọi* agent. Dùng chung trọng số không cho phép ta bỏ phần của các chuyên gia rồi chỉ cập nhật CEO, nếu mục tiêu là dạy cả đội. Nếu chỉ CEO được học và chuyên gia đứng yên thì đó là một bài toán khác, với tổng ngắn hơn. Còn nếu việc thuê ai, gọi ai trước cũng do một policy ngẫu nhiên đang được học quyết định, những quyết định ấy cũng vào tổng.

Phép suy luận trên dựa vào hai điều ngầm. Một là $R$ chỉ phụ thuộc vào những gì đã xảy ra. Nếu reward model cũng chứa $\theta$ và bạn cho gradient chạy qua nó, sẽ có thêm số hạng $\mathbb E[\nabla_\theta R_\theta]$. Hai là môi trường không học. Nếu mô hình chuyển trạng thái hay bộ điều phối có tham số đang được huấn luyện, đừng bỏ chúng ra khỏi tích.

[[3 anim]]
% scene=credit id=anim-rf-collective-credit-1
.lens Thay "bước" bằng "người trong đội". Khi chỉ chấm kết quả cuối, người làm đúng cũng bị phạt cùng người làm sai. RF2.3 sẽ tìm cách tách họ ra.
[[/]]

[[4 conceptlab]]
% model=interaction id=rf-collective-credit-lab-1
.lens Điểm khi có cả A và B không cho biết mỗi người góp bao nhiêu. Chỉnh phần tương tác rồi thử chia công: chia kiểu nào cũng thấy có một phần không thuộc riêng ai. Lab này so bốn ô điểm, chưa phải ước lượng gradient.
[[/]]

## RF2.2 | Hai người, bốn khả năng, một gradient

Công thức trên nói điểm chung vẫn dạy được mọi người. Muốn tin, ta tính trọn một trường hợp, với đội nhỏ nhất có thể. Hai người A và B hành động cùng lúc và độc lập, mỗi người chọn 1 với xác suất $p$, chọn 0 với xác suất $1-p$. Cả hai dùng chung một logit $z$, với $p=\sigma(z)$. Đội được điểm khi cả hai cùng chọn 1, tức $R=AB$.

Tính thẳng trước. Điểm trung bình là $J=p^2$. Đạo hàm của $p$ theo $z$ là $p(1-p)$, nên $dJ/dz=2p\cdot p(1-p)=2p^2(1-p)$. Tại $p=0{,}5$, gradient thật bằng $0{,}25$.

Giờ xem REINFORCE có tìm ra con số ấy không. Khi A chọn 1, score là đạo hàm của $\log p$ theo $z$, bằng $1-p$. Khi A chọn 0, nó là đạo hàm của $\log(1-p)$, bằng $-p$. Viết gọn cả hai là $A-p$. Của B tương tự là $B-p$, nên mỗi lần chạy cho ước lượng $R[(A-p)+(B-p)]$. Có bốn khả năng, mỗi khả năng xác suất $0{,}25$:

- $(0,0)$, $(0,1)$ và $(1,0)$: điểm bằng 0 nên ước lượng bằng $0$.
- $(1,1)$: điểm bằng 1 nên ước lượng bằng $0{,}5+0{,}5=1$.

Trung bình là $0{,}25$, đúng bằng gradient thật. Vậy điểm chung dạy được, đúng về kỳ vọng. Nhưng nhìn từng lần chạy: ba phần tư thời gian ta không học được gì, phần còn lại nhận một cú đẩy lớn gấp bốn lần giá trị thật. Phương sai là trung bình của bình phương trừ bình phương của trung bình: $0{,}25\times1^2-0{,}25^2=3/16$.

Còn một chuyện nữa: ở lần $(1,0)$, A đã làm đúng phần của mình mà không nhận được tín hiệu nào. Gọi phần thưởng là "tập thể" không làm loại nhiễu ấy biến mất.

Các công thức thực tế như GRPO hay CISPO còn chuẩn hóa theo nhóm, chặn ratio, lọc mẫu và dùng lại dữ liệu cũ, mỗi bước đều làm ước lượng khác đi, nên tính đúng về kỳ vọng ở đây không tự động chuyển sang chúng. Những con số này tính trọn trên ví dụ hai người, không phải phương sai đo từ Avalon.

## RF2.3 | "Nếu tôi làm khác đi thì sao?"

Muốn bớt nhiễu, ta lấy điểm của đội trừ đi một baseline, như đã làm ở R3. Cái mới là mỗi người có baseline của riêng mình. Baseline tốt cho A nên trả lời câu hỏi: nếu B vẫn làm như vừa rồi, còn A hành động ngẫu nhiên theo policy, thì đội được bao nhiêu? Phần chênh so với mức ấy mới là do lựa chọn của A.

Viết tổng quát cho agent $i$, giữ hành động $a_{-i}$ của người khác và lấy trung bình theo hành động của $i$:

$$b_i=\sum_{a_i'}\pi_i(a_i'\mid o_i)\,Q(s,(a_{-i},a_i'))$$

Vì $b_i$ không phụ thuộc vào hành động mà $i$ thật sự đã chọn, nhân nó với score rồi lấy trung bình thì ra 0. Trừ nó đi không làm lệch gradient. Đây là ý tưởng của COMA; phương pháp này học một critic tập trung để ước lượng $Q$.

Trong ví dụ của ta, $Q(A,B)=AB$ đã biết chính xác. Giữ nguyên $B$ và để A chọn lại: với xác suất $p$ A chọn 1 và đội được $B$ điểm, còn lại đội được 0. Vậy baseline của A là $b_A=pB$, và tương tự của B là $b_B=pA$. Tính lại bốn khả năng với $p=0{,}5$:

- $(0,0)$: $0$.
- $(1,0)$ và $(0,1)$: mỗi trường hợp cho $0{,}25$. Lấy $(1,0)$: phần của A bằng 0 vì B đã hỏng nên A làm gì cũng thế; phần của B là $(0-0{,}5)(0-0{,}5)=0{,}25$, tức B nên chọn 1 nhiều hơn.
- $(1,1)$: $0{,}5\times0{,}5+0{,}5\times0{,}5=0{,}5$.

:::slow Hai số âm nhân nhau, sao lại thành "nên chọn 1"?
Xét B ở lần $(1,0)$: B đã chọn 0. Thừa số thứ hai là score, $0-0{,}5=-0{,}5$. Dấu âm nghĩa là muốn lựa chọn vừa rồi dễ xảy ra hơn thì phải *hạ* logit, vì lựa chọn ấy là 0. Thừa số thứ nhất, $0-0{,}5=-0{,}5$, nói kết quả kém hơn mức đáng chờ đợi, nên ta làm ngược lại. Ngược của hạ là nâng: tích $+0{,}25$ nâng logit, và B sẽ chọn 1 nhiều hơn.
:::

Trung bình vẫn là $0{,}25$. Phương sai còn $(0{,}25^2+0{,}25^2+0{,}5^2)/4-0{,}25^2=1/32$, nhỏ hơn 6 lần so với $3/16$. Lần chạy thất bại giờ cũng dạy được điều gì đó, và dạy đúng người.

Đừng vội tin rằng lúc nào cũng thế. Ta đang biết $Q$ một cách hoàn hảo; ngoài thực tế critic phải học và có sai số, agent chỉ thấy một phần trạng thái, đội đông hơn và việc dài hơn. Ngay trong ví dụ này, chỉ cần đổi $p$ là câu chuyện có thể đảo ngược, và lab cuối bài sẽ cho bạn thấy.

## RF2.4 | Một baseline nghe hợp lý làm đội ngừng học

Ở trên, baseline của A dùng hành động của B, và mọi thứ ổn. Vậy cứ thông tin của người khác là dùng được? Ta đổi một chi tiết: B không còn hành động cùng lúc, mà đọc lựa chọn của A rồi lặp lại y nguyên. Vậy $B=A$, và điểm cuối cùng là $R=A$.

Gradient thật theo logit của A là đạo hàm của $p$, tức $p(1-p)$, bằng $0{,}25$ khi $p=0{,}5$. Giờ dùng $b=B$ làm baseline cho A. Ước lượng là $(R-B)(A-p)$. Nhưng $R=A=B$, nên hiệu đầu tiên luôn bằng 0. Lần chạy nào cũng cho 0, nên A không bao giờ học được gì, mà chương trình cũng chẳng báo lỗi.

Chỗ hỏng nằm ở quan hệ nhân quả. Câu của B là hệ quả của A, nên biết B là biết A đã làm gì. Trừ đi B là trừ luôn công của A. Khi hai người hành động cùng lúc, chuyện này không xảy ra. Khi các agent LLM nói chuyện nối tiếp hoặc bất đồng bộ, nó xảy ra thường xuyên.

Vì vậy đừng bê nguyên công thức "giữ hành động người khác cố định" của COMA vào một cuộc trò chuyện nhiều lượt. Hãy hỏi: tại lúc A quyết định, thông tin này đã có chưa? Nếu chưa, muốn dùng nó thì phải có một critic hoặc một phép can thiệp phản thực được thiết kế cho đúng trình tự ấy. [PG3](lesson:pg-group-statistics) có một kiểu rò rỉ họ hàng, xảy ra khi các mẫu trong nhóm tương quan với nhau.

:::far Critic được xem đáp án, sao lại không sao?
Ở [U9](lesson:u-pvf), critic cầm cả đáp án của đề bài mà gradient vẫn không lệch. Nghe thì đó là thông tin "mạnh" hơn nhiều so với lời của B. Khác biệt nằm ở chỗ thông tin ấy có thay đổi theo hành động không. Đáp án đã có từ trước, A viết gì nó cũng vậy, nên trừ nó đi vẫn ra 0 về trung bình. Lời của B thì đổi theo A. U9 xếp những token phía sau của chính câu đang chấm vào loại không hợp lệ, cũng vì lý do này.
:::

## RF2.5 | Baseline đúng về xác suất, vẫn có thể sai trong mã

Giả sử baseline của bạn chỉ dùng thông tin có trước hành động. Về xác suất thì ổn rồi. Nhưng baseline thường do một critic tính ra, và critic hay dùng chung thân mạng với policy. Hãy nhìn loss mà bạn định gọi `backward`:

$$(R-b_\theta(h))\,\log\pi_\theta(a\mid h)$$

Nếu không tách gradient của $b_\theta$, quy tắc đạo hàm của tích cho thêm số hạng $-\log\pi_\theta\cdot\nabla b_\theta$, thứ chẳng liên quan gì tới policy gradient. Cách làm quen thuộc là tách baseline trong loss của policy, rồi cho critic học bằng một loss riêng. Thân mạng chung nhận tổng của hai gradient, đúng như bạn đã thiết kế.

Vậy có hai câu hỏi độc lập cho mỗi baseline. Nó có biết trước hành động đang xét không? Và gradient có chạy qua nó ngoài ý muốn không? Tách gradient sửa được câu thứ hai nhưng không cứu được ví dụ B lặp lại A ở mục trước. Ngược lại, baseline hợp lệ về xác suất mà quên tách thì gradient vẫn sai. [RF1](lesson:rf-moving-objectives) dùng cùng cách đọc sơ đồ này cho router và teacher.

[[13 anim]]
% scene=groupadv id=anim-rf-collective-credit-2
.lens Đây là baseline đơn giản hơn: trung bình của nhóm. Chọn 1 trên 8 đúng rồi 3 trên 8 đúng. Câu đúng được thưởng nhiều hơn ở trường hợp nào, và vì sao?
[[/]]

## RF2.6 | Cùng một tin nhắn, hai cách đối xử

Baseline xong rồi, còn lại câu hỏi ở RF2.1: hành động nào được cộng vào tổng? B viết cho A: "Hàm này thiếu trường hợp danh sách rỗng." Với B, mỗi token là một hành động, có score và được tính loss. Với A, đó là thứ đọc được, giống như kết quả của một công cụ. Nếu bạn gộp nhật ký của hai người rồi tính loss trên mọi token, tin nhắn này bị đếm hai lần.

A không bị chấm trên tin nhắn ấy, nhưng những gì A viết *sau khi đọc nó* thì có. Gradient từ các token đó chạy ngược qua attention, qua embedding của tin nhắn, về trọng số chung. Vì vậy mặt nạ loss bằng 0 không có nghĩa là phần ấy bị đóng băng.

Để không nhầm, mỗi đoạn trong nhật ký nên mang theo: ai viết, ai nhận, đang đóng vai gì, là hành động hay quan sát, do phiên bản policy nào sinh, lịch sử có trước nó, và điểm được tính cho phạm vi nào. Mẫu số cũng cần chú ý: chia trung bình theo số agent hay theo số token hành động cho ra hai mức trọng số khác nhau, và chỉ một trong hai đúng với mục tiêu của bạn. [MR15](lesson:mr15) cho thấy Avalon-M1 đặt mặt nạ ra sao, còn [PG5](lesson:pg-weighting) nói kỹ về tử số và mẫu số.

## RF2.7 | Dùng dữ liệu cũ: nhân ratio của cả đội

Đội cũ chơi với $p=0{,}25$. Ta muốn biết đội mới, với $p=0{,}5$, sẽ được bao nhiêu điểm mà không cần chạy lại. Đáp số thật là $0{,}5^2=0{,}25$. Có thể suy ra nó từ dữ liệu cũ không?

Chỉ trường hợp $(1,1)$ có điểm. Đội cũ rơi vào đó với xác suất $0{,}25^2=1/16$. Đội mới dễ rơi vào đó hơn, và importance ratio cho biết hơn bao nhiêu lần. Vì *cả hai* người đều đổi policy, ratio là tích $(0{,}5/0{,}25)\times(0{,}5/0{,}25)=4$. Nhân lại: $1/16\times4=0{,}25$, đúng đáp số.

Nếu chỉ lấy ratio của A, bằng 2, ta được $1/16\times2=0{,}125$. Con số này chỉ còn một nửa, vì nó trả lời câu hỏi khác: chuyện gì xảy ra nếu một mình A đổi policy. Dùng chung trọng số không cho phép chọn một "đại diện" rồi lấy ratio của người ấy.

Tổng quát, ratio của cả lần chạy là tích các ratio ở mọi hành động do policy đang học đưa ra, với điều kiện môi trường không đổi và đội cũ có khả năng đi tới mọi nơi đội mới đi. Đây là cùng một phép nhân với tỉ số của cả câu ở [TM1](lesson:tm-policy-laws), nơi mỗi token góp một thừa số; ở đây thừa số đến từ nhiều người. Với đội đông hay lần chạy dài, tích của hàng nghìn số như vậy sẽ dồn trọng số vào vài lần chạy. Vì thế khi huấn luyện LLM người ta thường chặn ratio hoặc chỉ dùng ratio từng token. Các cách ấy đổi cả độ lệch lẫn phương sai, nên hãy gọi chúng là mục tiêu thay thế. Ví dụ ở đây chỉ cho biết phép hiệu chỉnh đúng trông ra sao, chưa khuyên bạn dùng nguyên tích ấy để huấn luyện.

## RF2.8 | Khi số người trong đội cũng thay đổi

Trong ví dụ của ta, đội luôn có hai người. Ở một tổ chức agent thật, số người, số tin nhắn và số lần gọi công cụ do chính policy quyết định. Khi đó, thuê thêm một người và dừng lại đúng lúc cũng là hành động, có score và có chi phí nếu nhiệm vụ tính chi phí.

Điều này làm việc so sánh hai tổ chức khó hơn. Bên cạnh điểm số, cần ghi tổng token sinh ra và token được chấm, thời gian của chuỗi việc dài nhất (đo thật hay suy ra), hao phí phối hợp, quyền dùng công cụ, và ai là người chấm. Đội đông hơn hay nói chuyện nhiều hơn mà điểm cao hơn thì mới là tương quan; muốn nói đó là nguyên nhân thì phải can thiệp ở cùng ngân sách.

Bạn cũng có thể gặp GKPO trong Avalon-M1. Đó là một cách tính advantage theo nhóm trên log-return, cộng thêm vào những gì đã học ở đây. Nó không thay thế phép suy gradient của đội, và cũng không định nghĩa RLCR. Mẫu số của nó là trung bình của một nhóm ngẫu nhiên, rồi còn hệ số nhân, việc chặn và mặt nạ tác động lên bản cập nhật. [MR15](lesson:mr15) suy ra các cận và giới hạn khi $\beta\to0$. Những tính chất ấy không hứa rằng thảm họa hiếm gặp sẽ không xảy ra.

## RF2.9 | Tờ ghi chú trước khi bạn tin một kết quả của đội

Các mục trên gom lại thành những câu hỏi nên trả lời trước khi huấn luyện:

- Vai nào dùng chung trọng số, vai nào đứng yên? Những sự kiện nào được tính là hành động?
- Môi trường và bộ điều phối tuân theo quy luật nào? Điểm được định nghĩa và chiết khấu ra sao?
- Baseline nhìn thấy gì? Tách ba loại: điều có *trước* hành động, hành động *cùng lúc* của người khác, và *hệ quả* của chính hành động ấy.
- Nhóm được chia và lấy trung bình theo quy tắc nào? Dữ liệu do phiên bản nào sinh?

Nếu một lần chạy kéo qua nhiều vòng huấn luyện, hãy lưu mã của những mẫu mà optimizer đã dùng, như ở [DS2](lesson:ds-recovery) và [KC3](lesson:kc-partial-rollouts), để không mẫu nào bị học hai lần.

Lab dưới đây liệt kê bốn khả năng của đội hai người và kiểm lại mọi con số trong bài: trung bình và phương sai của hai ước lượng, ví dụ B lặp lại A, và phép hiệu chỉnh dữ liệu cũ.

Trước khi viết câu "đội agent của tôi biết hợp tác", hãy giữ bốn câu hỏi riêng nhau: gradient có đúng không, phương sai có giảm trong thực tế không, tổ chức có hiệu quả không, và con người có còn giám sát được không.

[[22 code]]
% code (giữ nguyên, rút gọn):
% p = .5
% for a, b in product([0, 1], repeat=2):
%     raw = reward * ((a-p) + (b-p))
%     counterfactual = (reward-p*b) * (a-p) + (reward-p*a) * (b-p)
.title RF2 · Liệt kê hết bốn khả năng của đội hai người
.prompt Lập bảng bốn dòng cho $(A,B)$ và tính tay hai ước lượng ở mỗi dòng, rồi trung bình và phương sai. Sau đó đổi $p$ thành $0{,}9$ và đoán: baseline phản thực còn giúp giảm nhiễu không?
.explain Kết quả khớp với bài: hai ước lượng cùng trung bình $0{,}25$, phương sai $0{,}1875$ so với $0{,}03125$. Khi B lặp lại A, ước lượng bằng $0$ trong khi gradient thật là $0{,}25$. Với dữ liệu cũ, ratio của cả đội cho $0{,}25$, ratio của một người chỉ cho $0{,}125$. Còn với $p=0{,}9$, phương sai lại *tăng* từ khoảng $0{,}006$ lên $0{,}092$: khi một người lỡ tay, baseline đẩy người kia một cú rất mạnh. Vậy baseline phản thực không lệch, nhưng giảm nhiễu hay không còn tùy chỗ đang đứng.
[[/]]

[[23 summary]]
.items
- Dùng chung trọng số thì gradient vẫn phải cộng score của mọi hành động đang được học, theo đúng thứ tự nhân quả.
- Baseline phản thực không gây lệch chỉ khi nó không biết hành động đang xét, và nó giảm nhiễu nhiều hay ít còn tùy tình huống. Lời của agent khác có thể là hệ quả của hành động ấy.
- Điểm chung, việc chặn ratio, đánh giá bằng dữ liệu cũ và phương sai thực tế là những câu hỏi khác nhau. Trả lời được một câu chưa trả lời được các câu còn lại.
[[/]]

[[24 reflist]]
[[/]]

[[25 quiz]]
.qs
Q: Cả đội dùng chung $\theta$. Gradient của điểm trung bình dùng score của những hành động nào?
A) Chỉ của CEO, vì CEO quyết định
B) Chỉ của agent hành động cuối cùng
*C) Của mọi hành động do policy đang học đưa ra
D) Không cần score, vì điểm là chung
E: Log-xác suất của cả lần chạy là tổng log-xác suất của từng hành động. Phần môi trường không chứa $\theta$ nên biến mất khi lấy đạo hàm.

Q: A và B độc lập, cùng xác suất $p$ và chung một logit $z$, $R=AB$. Tại $p=0{,}5$, $dJ/dz$ bằng bao nhiêu?
A) $0{,}5$
B) $0$
C) $1$
*D) $0{,}25$
E: $J=p^2$ và $dp/dz=p(1-p)$, nên $dJ/dz=2p^2(1-p)=2\times0{,}25\times0{,}5=0{,}25$.

Q: Trong ví dụ, baseline phản thực đưa phương sai từ $3/16$ xuống $1/32$. Vậy COMA luôn giảm phương sai ở mọi ứng dụng?
*A) Không, kết quả ấy gắn với một ví dụ và một giá trị $p$
B) Có, vì phép tính là chính xác
C) Có, nếu các agent dùng chung mô hình
D) Có, nếu đội đủ đông
E: Phép tính chính xác, nhưng chỉ cho hai người, $p=0{,}5$ và một $Q$ biết trước. Với $p=0{,}9$, phương sai còn tăng lên. Khi critic phải học và có sai số, lợi ích càng cần được đo.

Q: A chọn ngẫu nhiên với xác suất $p$, B lặp lại A, và $R=A$. Dùng $B$ làm baseline cho score của A thì được gì?
A) Ước lượng vẫn không lệch
*B) Ước lượng luôn bằng $0$, trong khi gradient thật là $p(1-p)$
C) Gradient thật tăng lên
D) Không ảnh hưởng gì
E: $R-B$ luôn bằng 0. B là hệ quả của A nên trừ B là trừ mất công của A. Tách gradient không sửa được chuyện này.

Q: Kết quả công cụ là quan sát nên không có loss trực tiếp. Vậy phần context ấy có bị đóng băng không?
A) Có, vì mặt nạ bằng 0
B) Có, nhưng chỉ phần embedding
*C) Không, loss của các hành động sau đó vẫn truyền gradient qua nó
D) Không, và cả mô hình cũng không có gradient
E: Mặt nạ chỉ nói token nào được chấm. Những token viết sau khi đọc context vẫn phụ thuộc vào cách mô hình xử lý context ấy.

Q: Dữ liệu cũ sinh với $p=0{,}25$, đội mới có $p=0{,}5$, $R=AB$. Return ước lượng là bao nhiêu nếu dùng ratio của cả đội, và nếu chỉ dùng ratio của A?
A) $0{,}125$ và $0{,}25$
B) $0{,}5$ và $0{,}5$
C) $0$ và $0$
*D) $0{,}25$ và $0{,}125$
E: Đội cũ đạt $(1,1)$ với xác suất $1/16$. Nhân với ratio chung $4$ được $0{,}25$, đúng bằng $0{,}5^2$. Nhân với ratio của riêng A là $2$ thì chỉ được $0{,}125$.
[[/]]
