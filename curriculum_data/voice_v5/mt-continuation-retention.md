@lesson mt-continuation-retention | MT3 | Tiếp tục Huấn luyện: Optimizer State, Rewarming, Replay & Forgetting
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.p.code.summary.reflist.quiz
@title
Học tiếp mà không quên: trạng thái optimizer, replay và cái giá phải trả
@short
Học tiếp và giữ kỹ năng cũ
@lede
Bạn tải một checkpoint về và bấm chạy tiếp. Trọng số giống hệt, nhưng bước đầu tiên có thể đi ngược hướng bạn chờ đợi. Và ngay cả khi mọi thứ đúng, học cái mới vẫn có thể làm phai cái cũ. Vì sao?
@studio
- Hai người cùng tải một bộ trọng số, cùng dữ liệu, mà bước cập nhật đầu tiên khác nhau. Hãy giải thích cho họ vai trò của momentum và lịch learning rate.
- Tự giải $\theta^*=2\alpha$ cho hai loss bậc hai trong bài. Tính loss cũ và loss mới khi $\alpha=0{,}5$ và $0{,}75$, rồi kiểm lại giá trị EMA $0{,}8$.
- Thiết kế một thí nghiệm học tiếp: giữ hay xóa trạng thái optimizer, ngân sách cố định ở đâu, lấy gì thay cho dữ liệu cũ, và ngưỡng nào thì coi là đã quên quá nhiều?
@body

[[0 meaning]]
.why Học tiếp từ một checkpoint nghe như chỉ cần tải file. Thật ra optimizer, lịch learning rate và vị trí trong dữ liệu đều mang theo ký ức. Hiểu chúng, bạn sẽ biết điểm tăng ở kỹ năng mới đến từ đâu và đã phải trả bằng gì ở kỹ năng cũ.
.learn
- Phân biệt khôi phục đúng một lần chạy bị ngắt với bắt đầu một đợt thích nghi mới, và kể được các trạng thái liên quan.
- Giải bài toán đánh đổi giữa việc mới và việc cũ bằng hai hàm bậc hai, rồi thấy vì sao "gradient không xung đột" chưa có nghĩa là an toàn.
- So replay khi cố định tổng ngân sách với khi cố định lượng dữ liệu mới, và biết regularization hay adapter giúp được tới đâu.
.pre MT2 về cách đếm token mới, token cũ và số lượt đọc. F4 về momentum và Adam; OP1 và OP2 cho thấy hai thứ ấy vẫn đẩy tham số đi khi gradient đã bằng 0.
.next MT4 gặp lại chuyện giữ kỹ năng cũ dưới dạng "đọc ngắn có kém đi không". MR8 đo việc quên khi học từ teacher, còn SY1 chỉ cách nói "đã giữ được" mà có bằng chứng.
[[/]]

## MT3.1 | Chạy tiếp và bắt đầu lại là hai chuyện

Máy sập ở bước 10.000. Bạn muốn hôm sau chạy tiếp như chưa có gì xảy ra. Để làm được vậy, tức là **khôi phục đúng** (exact resume), bạn cần nhiều thứ hơn trọng số. Bước kế tiếp đi về đâu còn tùy trạng thái optimizer và chỗ đang đứng trên lịch learning rate. Bước ấy học từ batch nào thì tùy vị trí đang đọc trong dữ liệu và trạng thái số ngẫu nhiên. Muốn ra đúng những con số cũ thì còn phải giữ hệ số co giãn loss của mixed precision, cách chia mô hình trên các máy và cấu hình tương ứng.

Tình huống thứ hai là **thích nghi từ checkpoint**: bạn cố ý đổi dữ liệu, mục tiêu hoặc cách cập nhật. Khi ấy chỉ có trọng số thường là đủ, vì bạn đang mở một đợt học mới. Chỉ cần đừng gọi đợt mới ấy là "chạy tiếp".

Với cả hai tình huống, hãy ghi gốc gác của checkpoint: mô hình gốc hay đã biết trò chuyện, trước hay sau khi hạ learning rate, dùng tokenizer nào, quy ước vị trí và token đặc biệt ra sao. Đổi dữ liệu không tự động bắt bạn phải xóa trạng thái optimizer. Xóa hay giữ là một lựa chọn cần so sánh. Nếu bạn thêm adapter hoặc thêm hàng mới vào bảng từ vựng, phải quyết định trạng thái của các tham số mới ấy khởi tạo thế nào, như SF4 và EM1 bàn kỹ.

[[4 anim]]
% scene=forget id=anim-mt-continuation-retention-1
.lens Kỹ năng cũ đã từng lên tới đâu? Theo dõi đỉnh ấy trong lúc mô hình học kỹ năng mới.
[[/]]

[[5 conceptlab]]
% model=retention id=mt-continuation-retention-lab-1
.lens Kéo trọng số của dữ liệu mới và đọc hai loss cùng lúc. Có mức nào mà cả hai cùng giảm không?
[[/]]

## MT3.2 | Hâm nóng learning rate

Mở một đợt học mới thì quyết định đầu tiên là đi bước dài bao nhiêu. Cuối đợt trước, learning rate thường đã hạ xuống rất nhỏ. Bước đi ngắn như vậy hợp để tinh chỉnh, nhưng gặp dữ liệu mới thì mô hình học rất chậm. Cách tự nhiên là tăng learning rate trở lại rồi cho nó giảm dần lần nữa, gọi là *rewarming*. Mô hình mềm dẻo hơn, đổi lại loss có thể vọt lên một lúc và kỹ năng cũ dễ phai hơn.

Bài báo *Simple and Scalable Strategies to Continually Pre-train LLMs* khảo sát cách làm này cùng với replay, kể cả khi học tiếp trên chính dữ liệu cũ. Họ cho bạn điểm bắt đầu tốt, chưa phải một mức đỉnh learning rate hay một tỉ lệ replay dùng được cho mọi nơi.

Khi đặt lịch, hãy tính theo ngân sách token của chính bạn. Chép learning rate từ một bài báo chỉ vì giai đoạn trùng tên là một lỗi hay gặp. Chẳng hạn, khởi động 1.000 bước sẽ ứng với số token khác nhau khi kích thước batch hay độ dài ngữ cảnh đổi.

So hai thí nghiệm thì báo cả số token mới, số token cũ và số bước cập nhật thật, vì "cùng số epoch" vẫn có thể khác nhau rất nhiều về lượng tính toán. Và nếu bạn còn định học tiếp về sau, hãy giữ cả checkpoint trước khi hạ learning rate lẫn checkpoint sau khi hạ; mục MT3.8 sẽ cho biết vì sao chúng có công dụng khác nhau.

## MT3.3 | Khi quán tính cãi lại gradient

Đã chọn xong độ dài bước, còn hướng thì sao? Một chiếc xe đang lăn về phía trước thì dù bạn kéo ngược lại, nó vẫn trôi thêm một đoạn. Momentum trong optimizer hoạt động đúng như thế. Nó giữ $m$, một trung bình trượt của các gradient đã gặp. Mỗi bước, nó giữ lại chín phần của trung bình cũ và trộn vào một phần gradient mới $g_{\text{new}}$: $m_{\text{new}}=0{,}9\,m_{\text{old}}+0{,}1\,g_{\text{new}}$. Tham số thì đi theo hướng $-m$.

Giả sử ký ức từ dữ liệu cũ là $m_{\text{old}}=1$, còn gradient trên dữ liệu mới là $g_{\text{new}}=-1$. Thay vào ta được $0{,}9-0{,}1=0{,}8$. Gradient âm bảo tham số phải tăng, mà $m$ vẫn dương nên bước đi theo $-m$ lại làm nó giảm. Nếu xóa ký ức, tức cho $m_{\text{old}}=0$, momentum là $-0{,}1$ và bước đi đổi chiều ngay.

:::slow Bao lâu thì chiếc xe quay đầu?
Giữ $g=-1$ và tính tiếp. Từ $1$, momentum lần lượt là $0{,}8$; $0{,}62$; $0{,}458$; $0{,}312$; $0{,}181$; $0{,}063$, rồi bước thứ bảy mới xuống $-0{,}043$. Vậy sáu bước đầu trên dữ liệu mới đều đi ngược ý của dữ liệu mới. Đợt học dài hàng nghìn bước thì chừng ấy có thể không đáng kể, còn đợt chỉ vài chục bước thì đáng kể.
:::

Adam còn mang theo trung bình của bình phương gradient, tức bộ nhớ thứ hai ở OP2, cùng bộ đếm bước dùng để hiệu chỉnh những bước đầu. Ví dụ này cho thấy trạng thái cũ có ảnh hưởng, không có nghĩa cứ đổi lĩnh vực là phải xóa.

Muốn biết giữ hay xóa tốt hơn, hãy so hai bên với cùng dữ liệu, mục tiêu, ngân sách và cách ghi log.

Cũng đừng vội kết luận khi thấy loss nhảy lên ở chỗ chuyển giai đoạn. Dữ liệu mới, learning rate vừa hâm nóng, trạng thái vừa xóa, mặt nạ vừa đổi hay bộ đánh giá khác phiên bản đều có thể gây ra nó. Hai phép kiểm giúp tách nguyên nhân: học tiếp trên chính dữ liệu cũ, và chạy đánh giá mà không cập nhật gì.

## MT3.4 | Kéo một sợi dây về hai phía

Quán tính rồi cũng phai, còn việc quên thì ở lại. Tới câu hỏi chính: vì sao học cái mới lại làm hỏng cái cũ, dù cả hai bộ dữ liệu đều đúng? Ta dựng một mô hình bé hết mức, chỉ có một tham số $\theta$. Việc cũ muốn $\theta=0$, với $L_{\text{old}}=\theta^2/2$. Việc mới muốn $\theta=2$, với $L_{\text{new}}=(\theta-2)^2/2$.

Ta trộn chúng theo tỉ lệ $\alpha$, phần nặng của dữ liệu mới: $\alpha L_{\text{new}}+(1-\alpha)L_{\text{old}}$. Đạo hàm của loss mới là $\theta-2$, của loss cũ là $\theta$, nên đạo hàm của tổng là $\alpha(\theta-2)+(1-\alpha)\theta=\theta-2\alpha$. Cho bằng 0 thì được $\theta^*=2\alpha$.

Với $\alpha=0{,}5$, $\theta^*=1$ và cả hai loss bằng $0{,}5$. Với $\alpha=0{,}75$, $\theta^*=1{,}5$: loss mới còn $0{,}125$ nhưng loss cũ lên $1{,}125$. Một tham số phải phục vụ hai chủ, nên ai được nhiều thì người kia mất. MI1.2 sẽ gặp lại đúng hình này và gọi các điểm nằm giữa là điểm Pareto.

Có một cái bẫy ở đây. Đứng tại $\theta=0$, gradient của việc cũ bằng 0. Nhiều người đo như vậy rồi kết luận hai việc không xung đột, cứ học thoải mái. Nhưng nhích đi bất kỳ đâu thì loss cũ cũng tăng theo $\theta^2/2$. Gradient chỉ nói về một bước vô cùng nhỏ. Khi đi một đoạn thật, cái hại đến từ độ cong, tức là loss cũ cong lên nhanh tới đâu quanh chỗ nó đang đứng.

Lab tính chính xác các điểm tối ưu này, không mô phỏng mạng neural nào. Mạng thật có hàng tỉ tham số và có thể quên vì nhiều lý do khác, nên đừng suy tỉ lệ dữ liệu cũ cần giữ từ hai đường parabol.

## MT3.5 | Replay "miễn phí"?

Trong hình hai parabol, muốn bớt quên thì tăng phần nặng $1-\alpha$ của việc cũ. Ngoài đời, việc ấy có tên là **replay**: vừa học cái mới vừa ôn lại một ít dữ liệu cũ. Bạn có thể đọc thấy câu "replay không tốn thêm tính toán". Câu ấy đúng theo một nghĩa hẹp. Cố định tổng ngân sách $C$ và dành phần $\rho$ cho dữ liệu cũ, thì dữ liệu mới còn $(1-\rho)C$.

Với 1000 token và $\rho=0{,}2$, bạn có 200 token ôn bài và 800 token mới. Tổng không đổi, nhưng bạn đã trả bằng 200 token học mới. Nếu nhất quyết giữ đủ 1000 token mới thì tổng phải là $1000/0{,}8=1250$. Đó là hai thí nghiệm khác nhau, và bài báo về học tiếp ở trên nói rõ họ so theo kiểu cùng lượng tính toán.

Nhiều khi bạn không còn dữ liệu tiền huấn luyện gốc và phải lấy một kho chung thay thế. Kho thay thế không chắc có cùng phân phối, nên hãy đo hai thứ riêng: loss trên phần ôn lúc huấn luyện, và năng lực cũ trên tập giữ riêng. MT2.4 cũng áp dụng nguyên vẹn ở đây: ôn mãi một kho nhỏ thì chỉ nhớ kỹ kho ấy.

Bạn cũng không nhất thiết phải giữ mọi thứ. Có những hành vi cũ chính là điều bạn muốn bỏ. Hãy chọn trước nhóm kỹ năng cần giữ và mức suy giảm chấp nhận được theo mục đích sử dụng, thay vì cố đẩy một điểm trung bình lên cao nhất.

[[18 anim]]
% scene=lrsched id=anim-mt-continuation-retention-2
[[/]]

## MT3.6 | KL, phạt tham số, LoRA: giữ được tới đâu?

Nếu không còn dữ liệu cũ để ôn, ta có thể buộc mô hình không đi quá xa. Có vài cách: thêm vào loss một số hạng KL, đo xem đầu ra đã lệch bao nhiêu so với một bản tham chiếu đóng băng; phạt khi tham số lệch khỏi chỗ cũ; hoặc chỉ cho học một phần nhỏ qua adapter. Mỗi cách chặn một thứ khác nhau, nên phải nói rõ bản tham chiếu nào, đo trên prompt nào, hệ số bao nhiêu và lấy trung bình ra sao.

KL đo trên một nhóm prompt nhỏ chỉ canh được quanh nhóm ấy, ra ngoài thì không ai canh. LoRA giảm số tham số được học, nhưng SF4 đã cho thấy hạng thấp không chặn được độ lớn của cập nhật, nên đầu ra vẫn có thể đổi nhiều.

Trực giác "tham số ít xê dịch thì mô hình ít thay đổi" cũng sai theo cả hai chiều. Một thay đổi bé ở đúng chỗ nhạy có thể làm phân phối đầu ra khác hẳn. Ngược lại, hai bộ tham số cách xa nhau vẫn có thể tính ra cùng một hàm, chẳng hạn khi chỉ đổi chỗ các nơ-ron. Điều bạn cần giữ là *hành vi*, nên hãy đo hành vi. [OP1](lesson:opt-dynamics) và [OP2](lesson:opt-adaptive) giải thích hình học của bước cập nhật, [MR5](lesson:mr5) có một ví dụ mà hai gradient chẳng hề chống nhau, vậy mà momentum cũ vẫn làm một nhiệm vụ thiệt, và [SY1](lesson:sy-retention-evidence) chỉ cách biến phép đo thành bằng chứng về giữ kỹ năng.

:::far Hai parabol này bạn đã gặp ở ridge
Nhìn lại $L_{\text{old}}=\theta^2/2$: nó phạt $\theta$ khi rời khỏi 0, y như khoản phạt của ridge ở LA2.6, và như prior Gauss ở ST1.4. Coi 0 là trọng số cũ thì "giữ kỹ năng cũ", "phạt tham số" và "tin vào prior" là một phép toán. Điều đó cũng cho thấy khoản phạt này thô tới đâu: nó phạt mọi hướng như nhau, trong khi việc cũ có hướng rất nhạy và có hướng chẳng quan tâm. Bạn sẽ đo độ nhạy từng hướng bằng gì?
:::

## MT3.7 | Để lại gì cho người chạy sau?

Mọi lựa chọn ở trên, giữ hay xóa, ôn bao nhiêu, phạt bằng gì, đều mất giá trị nếu không ai lần lại được. Ba tháng nữa, có người mở thư mục của bạn. Họ có thể muốn chạy tiếp đúng chỗ dừng, mở một đợt thích nghi mới, hoặc chỉ chấm lại điểm. Mỗi nhu cầu cần một bộ file khác nhau.

Hãy lưu phiên bản mô hình, tokenizer và cấu hình, danh sách tham số được học, cách xử lý trạng thái optimizer và lịch, danh sách dữ liệu cùng vị trí đã đọc, bộ đánh giá, và lịch sử chọn checkpoint. Tách riêng checkpoint để học tiếp với bản xuất ra để suy luận.

Ghi rõ như vậy còn tránh được một lần hiểu oan. Mô hình ở giữa quá trình có thể chưa biết khuôn hội thoại cuối cùng. Người dùng thử thấy nó trả lời lộn xộn, nhưng điều đó chưa cho biết nó có học được kiến thức mới hay không. Còn ngược lại, tải được file và loss có giảm cũng chưa trả lời câu hỏi lớn: đợt học thêm này có làm sản phẩm cuối tốt hơn với cái giá chấp nhận được không? MT6 dựng cách đánh giá chung và phép đối chứng sau hậu huấn luyện để trả lời.

## MT3.8 | Hạ learning rate, trộn checkpoint, rồi chọn cái nào?

Trong số checkpoint để lại, nên chọn cái nào? Khi learning rate về gần 0, mô hình gần như đứng yên. Nhìn đường loss phẳng lì, ta dễ nghĩ nó đã tới đích. Thật ra nó đứng yên vì bước đi quá ngắn; chưa có gì cho biết đó là điểm tối ưu, là tỉ lệ dữ liệu tốt nhất hay kỹ năng cũ còn nguyên. Checkpoint cuối hợp để đem dùng, còn checkpoint giữa chừng có khi lại hợp hơn để học tiếp. Nó chưa bị hạ learning rate, nên đỡ phải hâm nóng lại từ đầu. Chỉ so trọng số cuối mà bỏ qua lịch học và lượng dữ liệu đã đọc thì những khác biệt này bị che mất.

OLMo 2 còn mô tả việc lấy trung bình trọng số của nhiều checkpoint. Muốn làm được thì các mô hình phải cùng kiến trúc, tham số tương ứng nhau và cách trộn được nói rõ. Hai mô hình gần nhau về khoảng cách tham số cũng chưa chắc cho một bản trung bình tốt, vì chất lượng không cộng rồi chia đôi được như trọng số. Hãy coi việc trộn là một can thiệp cần đánh giá như mọi can thiệp khác.

Để chốt lại, bạn hãy tự viết hai tấm thẻ. Thẻ thứ nhất cho một lần chạy bị ngắt, cần khôi phục: phải nạp lại những gì, và lặp lại chính xác được tới mức nào? Thẻ thứ hai cho một đợt thích nghi mới: vì sao giữ hoặc xóa trạng thái, lịch mới ra sao, đếm dữ liệu từ đâu? Bạn sẽ thấy cùng một hành động, xóa trạng thái optimizer, là lỗi ở thẻ thứ nhất mà hoàn toàn có thể hợp lý ở thẻ thứ hai.

[[29 code]]
.title MT3 · Hai parabol, một ngân sách và một chút quán tính
.prompt Tính tay điểm tối ưu cùng hai loss khi $\alpha$ là $0{,}25$, $0{,}5$ và $0{,}75$. Tính số token mới còn lại khi replay chiếm $0{,}2$ của 1000 token. Cuối cùng, tính momentum tiếp theo khi giữ và khi xóa ký ức. Đổi hệ số $0{,}9$ thành $0{,}5$ thì hướng đi còn bị quán tính lấn át không?
.explain Các con số khớp với bài: loss cũ tăng dần khi $\alpha$ tăng, 800 token mới trên tổng 1000 hoặc cần tổng 1250, momentum là $0{,}8$ nếu giữ và $-0{,}1$ nếu xóa. Tất cả là phép tính trên hàm bậc hai và một trạng thái cho sẵn, không phải một lần huấn luyện mô hình ngôn ngữ.
[[/]]

[[30 summary]]
.items
- Chỉ tải trọng số là bắt đầu một đợt học mới. Muốn khôi phục đúng lần chạy cũ thì cần cả trạng thái optimizer, lịch, vị trí dữ liệu và số ngẫu nhiên.
- Hâm nóng, hạ dần learning rate và replay đều là lựa chọn phải thử trong thiết lập của bạn. Chưa có mức learning rate hay quy tắc xóa trạng thái nào đúng cho mọi nơi.
- Khi tổng ngân sách cố định, mỗi token ôn cũ là một token bớt học mới. Phạt tham số hay dùng adapter chưa bảo đảm giữ được kỹ năng, phải đo hành vi.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Bạn tải trọng số nhưng khởi tạo mới optimizer, lịch và thứ tự dữ liệu. Có phải khôi phục đúng lần chạy cũ không?
*A) Không, đây là một đợt thích nghi mới, có thể là cố ý
B) Phải, vì trọng số giống hệt nhau
C) Phải, miễn là cùng tokenizer
D) Phải, nếu learning rate đủ nhỏ
E: Bước cập nhật tiếp theo phụ thuộc cả momentum, lịch, dữ liệu và số ngẫu nhiên. Chỉ trọng số giống nhau thì bước kế tiếp vẫn có thể khác.

Q: Momentum cũ $m=1$, hệ số $\beta=0{,}9$, gradient mới $-1$. Momentum kế tiếp là bao nhiêu?
A) $-1$
*B) $0{,}8$
C) $0$
D) $-0{,}1$
E: $0{,}9\times1+0{,}1\times(-1)=0{,}8$. Ký ức cũ lấn át gradient mới, nên bước đi vẫn theo hướng cũ. Nếu xóa ký ức thì mới được $-0{,}1$.

Q: $L_{\text{old}}=\theta^2/2$, $L_{\text{new}}=(\theta-2)^2/2$, tỉ lệ dữ liệu mới $\alpha=0{,}75$. Điểm tối ưu của loss trộn là gì?
A) $0$
B) $1$
*C) $1{,}5$
D) $2$
E: Đạo hàm của loss trộn là $\theta-2\alpha$. Cho bằng 0 thì $\theta^*=2\times0{,}75=1{,}5$, nằm giữa hai điểm mà mỗi việc mong muốn.

Q: Tại $\theta=0$, gradient của việc cũ bằng 0. Vậy cập nhật theo việc mới có chắc là không gây quên không?
A) Chắc, vì không có xung đột gradient
B) Chắc, vì loss là hàm bậc hai
C) Chắc, nếu có thêm replay
*D) Không chắc, vì rời khỏi 0 là loss cũ tăng theo $\theta^2/2$
E: Gradient bằng 0 chỉ mô tả bước đi vô cùng nhỏ. Độ cong mới quyết định cái giá khi ta đi một đoạn thật.

Q: Tổng ngân sách cố định 1000 token, replay chiếm $0{,}2$. Còn bao nhiêu token cho dữ liệu mới?
*A) 800
B) 1000
C) 1200
D) 200
E: 200 token dành cho ôn lại, nên còn 800. Muốn giữ đủ 1000 token mới thì tổng phải lên 1250, và đó là một thí nghiệm khác.

Q: Dùng LoRA, hoặc thêm KL trên một nhóm prompt nhỏ, có bảo đảm giữ mọi năng lực cũ không?
A) Có, vì ít tham số được học
*B) Không, phải đo hành vi trên những năng lực cần giữ
C) Có, vì bản tham chiếu đã đóng băng
D) Có, nếu loss huấn luyện giảm đều
E: Ít tham số thay đổi vẫn có thể làm đầu ra đổi nhiều, còn KL chỉ canh quanh những prompt được đo. Bên ngoài vùng đó cần phép kiểm riêng.
[[/]]
