@lesson kc-partial-rollouts | KC3 | Partial Rollout Đúng Ngữ nghĩa: Completion Groups, Policy Versions, Chunk Weights & Return Boundaries
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Rollout dang dở: tạm dừng, chạy tiếp và học cho đúng
@short
Rollout dang dở: dừng, tiếp, học
@lede
Trong một đợt sinh dữ liệu, vài câu trả lời dài gấp nhiều lần phần còn lại. Bắt cả hệ thống ngồi chờ chúng thì phí, mà dừng giữa chừng thì phần dang dở kia tính sao đây?
@studio
- Một bạn hỏi: "Câu trả lời đầu tiên của đề P đã xong và đã có điểm, sao chưa đem ra học luôn?" Bạn giải thích cho bạn ấy thế nào, nếu thuật toán cần đủ $K$ câu cùng đề?
- Không nhìn bài, tính lại ba kết quả: Q đủ nhóm ở vòng 2 còn P ở vòng 3; trung bình token $0{,}5$ so với trung bình đoạn $1$; mục tiêu $0{,}9$ so với $0$. Mỗi cặp số khác nhau vì lý do gì?
- Bạn muốn thử nhiều giá trị $\lambda$ khác nhau. Hãy thiết kế bảng ghi chép và thí nghiệm: theo dõi hàng chờ, phiên bản policy của từng đoạn, nhóm nào đủ điều kiện, cờ kết thúc, và chi phí để đạt cùng một chất lượng.
@body

[[0 meaning]]
.why Khi rollout rất dài, ta buộc phải tạm dừng rồi chạy tiếp. Việc đó kéo theo ba quyết định khác nhau: khi nào ngừng sinh, mẫu nào đủ điều kiện để học, và phần thưởng tương lai được ước lượng ra sao. Bài này giúp bạn tách ba quyết định ấy ra trước khi nghĩ tới chuyện tối ưu tốc độ.
.learn
- Nhìn bảng thời điểm hoàn thành và nói được nhóm nào đã đủ $K$ câu, khác với việc bao nhiêu phần trăm câu đã xong.
- Viết đúng phân phối đã sinh ra một câu trả lời đi qua nhiều phiên bản trọng số, và giữ đúng tử số, mẫu số khi các đoạn dài ngắn khác nhau.
- Phân biệt một lần tạm nghỉ do hệ thống với một kết thúc thật của nhiệm vụ, và biết khi nào được phép ước lượng phần thưởng tương lai.
.pre Bài 10 về rollout của Kimi; PG3 về trung bình nhóm, PG5 về mẫu số; TM1 về policy đã sinh dữ liệu; R7 về bootstrap; NE2 và DS2 về lịch chạy và phục hồi.
.next A4 về chia công từng bước, A5 về agent, MR9 về đánh giá, cùng thuật toán tối ưu mà báo cáo Kimi dẫn nguồn.
[[/]]

## KC3.1 | Dừng việc sinh, hay học trên phần chưa xong?

Cô giáo hẹn hết tiết khi phần lớn lớp đã viết xong bài luận. Ai chưa xong thì giữ giấy, tiết sau viết tiếp, và không ai chấm nửa bài luận cả. Partial rollout thường mang đúng nghĩa đó: dừng giai đoạn **thu thập** khi đủ một phần câu trả lời đã hoàn tất, giữ các yêu cầu còn dở, rồi vòng sau chạy tiếp.

Đó cũng là cách làm của Kimi ở [bài 10](lesson:kimi) (mục 4.1.2 của báo cáo). Có $N$ prompt, mỗi prompt sinh $K$ câu trả lời. Khi một tỉ lệ $\lambda$ trong tổng số câu đã xong, giai đoạn sinh tạm dừng, và các câu còn dở được ưu tiên chạy tiếp ở vòng sau. Một prompt chỉ được chuyển đi học khi **đủ cả** $K$ câu trả lời của nó đã hoàn thành.

Chi tiết cuối rất dễ bị bỏ qua. Nghe "partial rollout", nhiều người hình dung hệ thống học ngay trên nửa đầu câu trả lời. Nhầm cũng dễ hiểu, vì có tới bốn kỹ thuật đều "chia nhỏ" một thứ gì đó:

- Chunked prefill chia phần tính toán của mô hình khi đọc prompt.
- Sinh từng phần chia thời gian thu thập dữ liệu.
- Truncated backpropagation chia đồ thị tính gradient.
- RL kiểu $n$-step hoặc bootstrap chia cách ước lượng tổng phần thưởng.

Bốn thứ có thể cùng xuất hiện trong một hệ thống nhưng không thay cho nhau. [NE2](lesson:ne-scheduling) đã lo lịch chạy, [DS2](lesson:ds-recovery) lo phục hồi, [KV3](lesson:kv-validity) lo cache. Bài này lo phần còn lại: nhóm mẫu, mẫu số và cách chia công cho từng đoạn.

[[3 anim]]
% scene=versions id=anim-kc-partial-rollouts-1
.lens Theo dõi một câu trả lời dài: nó bắt đầu với phiên bản trọng số này và kết thúc với phiên bản khác. Mỗi đoạn thuộc về phiên bản nào?
[[/]]

[[4 conceptlab]]
% model=reduction id=kc-partial-rollouts-lab-1
.lens Giữ nguyên loss trung bình của từng câu, chỉ đổi số token được tính loss. Trung bình theo token sẽ chạy, trung bình theo câu đứng yên. Vì sao?
[[/]]

## KC3.2 | Nhóm nào đã đủ để đem đi học?

Quy tắc "đủ $K$ câu" tạo ra vài cảnh trái ý. Lấy trường hợp nhỏ nhất: hai đề P và Q, mỗi đề cần $K=2$ câu trả lời. Câu thứ nhất của P xong ở vòng 1, câu thứ hai mãi tới vòng 3. Cả hai câu của Q xong ở vòng 2. Vậy Q được đem đi học ở vòng 2, còn P phải đợi tới vòng 3.

Câu đầu tiên của P xong sớm nhất, đã có điểm, mà phải nằm chờ hai vòng. Sao không lấy điểm của nó làm trung bình nhóm rồi học luôn? Vì trung bình của một câu chính là điểm của câu ấy, nên hiệu số "điểm trừ trung bình" luôn bằng 0. [PG3](lesson:pg-group-statistics) đã phân tích kỹ chuyện nhóm chỉ có một phần tử.

Bạn vẫn có thể thiết kế khác đi, chẳng hạn học từ tín hiệu của teacher trên từng mẫu (khi đó $K=1$ vẫn học được), hoặc dùng critic làm mốc so sánh. Chỉ cần nhớ đó đã là một thuật toán khác.

Cũng đừng vội coi câu xong sớm là câu dễ hay câu hay. Báo cáo nên kèm số câu còn trong hàng chờ và số câu không bao giờ xong do chạm giới hạn; thiếu hai số này, bạn chỉ đang nhìn những nhóm chạy nhanh.

## KC3.3 | Một câu trả lời, nhiều "tác giả"

Câu trả lời thứ hai của P được viết qua ba vòng, mà giữa các vòng trọng số có thể đã cập nhật. Vậy ai là tác giả của nó?

Nếu hệ thống ghim trọng số cho yêu cầu này từ đầu tới cuối, đó là policy đã ghim, cùng với cách giải mã và các tương tác công cụ tương ứng. Còn nếu trọng số đổi ở ranh giới giữa hai đoạn, xác suất của cả câu là tích: xác suất bản cũ viết đoạn đầu, nhân xác suất bản mới viết đoạn sau *khi đã có* đoạn đầu ấy. Đó là phân phối $b$ ở [TM1](lesson:tm-policy-laws), lấy theo đúng phiên bản ở từng đoạn. Gọi cả câu là "on-policy theo checkpoint mới nhất" thì sai.

Hệ quả thực tế là mỗi đoạn cần lưu đủ: các token đã lấy mẫu, log-xác suất thật lúc sinh, các phép biến đổi của bộ giải mã (nhiệt độ, top-p...), số phiên bản và vị trí bắt đầu.

Có log-xác suất rồi, ta nhân được tỉ số giữa policy đang học và policy đã sinh. Nhưng tỉ số ấy chỉ chỉnh lựa chọn tại **từng token**. Nó không chỉnh được việc policy mới có lẽ đã chẳng bao giờ đi tới đoạn đầu câu này, không tạo ra những token mà policy cũ chưa từng sinh, và cũng không bù cho việc chỉ những câu đã xong mới được chọn.

:::slow Tỉ số bằng 1 mà dữ liệu vẫn lệch
Một đề có hai cách mở bài. Bản cũ chọn mỗi cách một nửa, bản đang học chọn cách đầu 9 trên 10 lần. Sau phần mở bài, hai bản viết y hệt nhau.

Xét một token ở giữa câu: hai xác suất bằng nhau, tỉ số bằng 1, không có gì để sửa. Vậy mà trong 100 câu cũ có 50 câu mở bài theo cách sau, còn bản đang học chỉ viết khoảng 10. Muốn sửa, phải nhân cả tỉ số của phần mở bài: $0{,}9/0{,}5=1{,}8$ và $0{,}1/0{,}5=0{,}2$.
:::

Thêm nữa, các câu trong cùng một nhóm có thể đến từ những phiên bản khác nhau, nên giả định đằng sau mốc so sánh và việc chuẩn hóa theo nhóm cần được xem lại.

Báo cáo Kimi mô tả một dạng regularization theo từng token để chịu được dữ liệu cũ, nhưng lời mô tả ấy không bảo đảm rằng cũ bao nhiêu cũng ổn. Ngưỡng tỉ số, policy tham chiếu và mục tiêu bootstrap cũng chưa được công bố ở mục ấy, nên khi viết lại phương pháp, hãy để trống những chỗ đó.

## KC3.4 | Cắt câu ra làm đoạn, trọng số lặng lẽ thay đổi

Chỗ cắt giữa hai đoạn còn gây một lỗi khác, xảy ra cả khi trọng số không hề đổi. Cho một câu trả lời có bốn token hợp lệ, đóng góp của từng token vào loss là $f=(2,0,0,0)$. Trung bình theo token của cả câu là $2/4=0{,}5$.

Bây giờ câu này bị cắt thành hai đoạn, dài 1 và 3 token. Đoạn đầu có trung bình $2/1=2$, đoạn sau có trung bình $0/3=0$. Lấy trung bình hai đoạn được $(2+0)/2=1$, gấp đôi con số ban đầu. Dữ liệu và mô hình y nguyên, chỉ vì đoạn một token được coi ngang hàng với đoạn ba token.

Cách sửa là mang theo **cả tử số lẫn mẫu số**: cộng dồn tổng tử bằng 2 và tổng số token hợp lệ bằng 4, rồi chia một lần ở cuối. Đừng chia trong từng đoạn rồi mới lấy trung bình.

Nếu công thức huấn luyện của bạn muốn trung bình theo câu, hay theo nhóm cùng prompt, thì thứ bậc ấy cũng phải sống sót qua việc cắt đoạn. Một câu dài bị cắt làm năm đoạn vẫn chỉ là một câu, không được biến thành năm phiếu bầu.

Kết quả công cụ trả về thường không phải token do mô hình chọn, nên mặt nạ tính loss và bộ đếm ngân sách phải định nghĩa riêng. Cũng nhớ rằng tích lũy gradient với trọng số cố định khác với cập nhật ngay sau mỗi đoạn. [OP3](lesson:opt-training-step) bàn kỹ chuyện này.

:::far Bạn đã gặp đúng hai con số này
Ở [PG5](lesson:pg-weighting), $0{,}5$ và $1$ xuất hiện khi batch chia cho hai GPU. Ở [LM2](lesson:lm-likelihood-eval), lỗi tương tự làm sai perplexity khi gộp tài liệu dài với tài liệu ngắn. [PB2](lesson:pb-moments) đã nói điều kiện chung cho mọi cách chia nhóm: trung bình các nhóm chỉ ghép lại được khi nhân trọng số theo cỡ nhóm.
:::

## KC3.5 | Teacher chấm được ngay, còn điểm cuối thì chưa

Mẫu số đúng rồi, còn tử số: một đoạn dang dở đã có điểm gì để học? Teacher có thể chấm một token ngay khi token ấy và phần đứng trước nó đã có, không phải đợi kết cục của cả nhiệm vụ. Tuy vậy, tín hiệu ấy chưa cho biết token này ảnh hưởng tới phần sau ra sao, và báo cáo gửi nó đi học vào lúc nào lại là chuyện khác.

Phần thưởng "hoàn thành nhiệm vụ" thì chỉ biết ở cuối. Nhiều người viết mã sẽ điền 0 cho đoạn chưa xong, vì 0 trông như "chưa có gì". Nhưng số 0 ấy được mô hình đọc là "thất bại". Nếu mục tiêu vẫn là thành công cuối cùng, bạn vừa bịa ra một nhãn.

Cái giá của nó thấy được qua ví dụ hai bước. Bước đầu có phần thưởng 0, bước sau có phần thưởng 1, hệ số chiết khấu $\gamma=0{,}9$. Hệ thống tạm dừng sau bước đầu. Giá trị còn lại ở trạng thái kế tiếp là 1, vì bước sau chắc chắn mang về 1. Mục tiêu đúng cho bước đầu là phần thưởng vừa nhận cộng giá trị còn lại đã chiết khấu, tức phép bootstrap của TD(0) ở [R7](lesson:rl-td):

$$0+0{,}9\times1=0{,}9$$

Nếu lỡ ghi điểm tạm dừng này là "kết thúc", số hạng tương lai biến mất và mục tiêu tụt xuống 0. Một bước đi tốt bị dạy là vô giá trị.

Trong ví dụ, giá trị còn lại được cho sẵn. Ở mô hình thật, nó phải do một critic ước lượng, kèm theo sai số và độ trễ. Đây chỉ là ví dụ minh họa, đừng suy từ nó rằng OPD của Kimi có critic hay dùng đúng mục tiêu này.

## KC3.6 | Hết giờ là luật chơi, hay chỉ là hệ thống tạm nghỉ?

Từ ví dụ trên, có thể bạn định rút ra quy tắc "hễ dừng thì bootstrap". Trước đó phải hỏi ai đặt ra giới hạn thời gian.

Nếu bản thân nhiệm vụ yêu cầu xong trước hạn, chẳng hạn một ván cờ chớp, thì hết giờ là một kết cục thật. Lúc đó thời gian còn lại nên nằm trong trạng thái mà policy và hàm giá trị nhìn thấy, giống trận bóng 90 phút ở R7. Bootstrap vượt qua hạn chót nghĩa là tưởng tượng ra phần ván cờ không tồn tại, và bạn đã đổi bài toán.

Nếu giới hạn chỉ để hệ thống nghỉ tay còn nhiệm vụ vẫn tiếp diễn, coi lần nghỉ là kết thúc sẽ cắt cụt tổng phần thưởng, đúng như lỗi ở mục trước. Pardo và cộng sự phân tích sự khác nhau này, cùng cách bootstrap khi một lượt chơi bị cắt dở.

Agent dùng LLM còn có nhiều chiếc đồng hồ chạy song song: token sinh ra, lượt gọi công cụ, thời gian thực, vòng cập nhật optimizer. Chiết khấu $0{,}9$ mỗi token khác hẳn chiết khấu $0{,}9$ mỗi lượt gọi công cụ, nên hãy nói rõ đang đếm theo đồng hồ nào trước khi viết công thức GAE hay $n$-step.

Nếu bạn chưa định nghĩa được phần thưởng và giá trị cho từng đoạn, cứ đợi câu trả lời hoàn tất rồi hãy học. Đừng lấy hiệu log-xác suất giữa teacher và student rồi gọi nó là giá trị tương lai.

## KC3.7 | Muốn chạy tiếp, phải cất những gì?

Tạm dừng một câu trả lời giống như gấp lại một ván cờ đang chơi: phải cất đủ quân cờ, đúng vị trí, đúng lượt đi. Ở đây "đủ" gồm chuỗi token đã có, trạng thái mô hình và bộ giải mã, trạng thái sandbox, tất cả chụp tại **cùng một thời điểm**.

Riêng bộ nhớ đệm cần cẩn thận. KV cache, hay trạng thái hồi quy của KDA, được tính từ chuỗi token **và** bộ trọng số lúc đó. Trọng số cập nhật xong, chuỗi token trông vẫn y hệt, nhưng cache đã thuộc về mô hình cũ. Bạn có ba lựa chọn: ghim trọng số cũ cho yêu cầu này, xóa cache và tính lại, hoặc chấp nhận dùng cache cũ và ghi rõ điều đó. Lựa chọn cuối cho ra mô hình lai mà [DS3](lesson:ds-weight-sync) đã cảnh báo, không ứng với checkpoint nào. Cache điểm số của teacher thì phụ thuộc vào những thứ khác, nên có quy tắc hết hạn riêng.

Mục 5.3 của báo cáo Kimi kể ra những thứ họ đã xây cho việc này: vùng cache ngoài đặt ở CPU, vòng đời trạng thái của KDA và MLA được đồng bộ, cơ chế tự giảm tải, và sandbox chạy tiếp được. Chỉ thêm một hàng chờ vào trainer có sẵn thì chưa được như vậy.

Chạy tiếp đúng rồi vẫn còn một cái bẫy: cùng một câu có thể bị đưa đi học hai lần. [DS2](lesson:ds-recovery) chỉ cách tránh chuyện này bằng vị trí trong log và một con trỏ đánh dấu optimizer đã tiêu thụ tới đâu.

## KC3.8 | Kiểm tra bằng tay trước khi chạy lớn

Trước khi thuê máy, hãy lập một bảng cho vài chục yêu cầu, mỗi dòng ghi:

- mã yêu cầu, mã prompt, mã nhóm, số câu $K$ cần có và số câu đã xong;
- ranh giới giữa các vòng và các đoạn, phiên bản của policy đã sinh và của teacher;
- số token sinh ra và số token hợp lệ để tính loss;
- phần thưởng đã có chưa, cờ kết thúc thật, cờ bị cắt, và mã lần cập nhật đã dùng nó.

Với bảng cố định ấy, tự tính ba thứ: nhóm nào đủ điều kiện, mẫu số bằng bao nhiêu, mục tiêu là gì. Khớp rồi mới nghĩ tới thí nghiệm on-policy đầy đủ, theo dõi thêm tuổi hàng chờ, thời gian nhóm phải đợi, tỉ lệ câu quá giờ và kết quả trên từng nhiệm vụ dưới một ngân sách công bố trước.

Khi thử các giá trị $\lambda$, rất dễ hài lòng vì giai đoạn sinh ngắn lại. Nhưng $\lambda$ cũng đổi tuổi và thứ tự dữ liệu, đổi nhóm câu bị bỏ lại cuối cùng, nên chất lượng mô hình có thể đổi theo. So tốc độ trên cùng một khối việc và so chất lượng của cả quá trình huấn luyện là hai câu hỏi khác nhau, như [CS1](lesson:cs-ablation-design) đã tách.

[[19 code]]
.title KC3 · Ba phép tính nhỏ về rollout dang dở
.prompt Trước khi chạy, hãy tự viết ra giấy: vòng nào Q đủ nhóm, vòng nào P đủ nhóm, hai cách lấy trung bình cho bao nhiêu, và hai mục tiêu ở điểm tạm dừng. Sau đó đổi vòng hoàn thành của câu thứ hai của P thành 2 và cắt câu trả lời thành hai đoạn dài 2 và 2. Kết quả nào đổi, kết quả nào giữ nguyên?
.explain Vòng 1 chưa nhóm nào đủ, vòng 2 có Q, vòng 3 có P. Trung bình theo token là $0{,}5$ còn trung bình theo đoạn là $1$. Mục tiêu ở điểm tạm dừng là $0{,}9$, ghi nhầm thành kết thúc thì còn $0$. Đây là số học trên dữ liệu tự đặt, trong đó giá trị tương lai bằng 1 được cho sẵn; không có hệ thống bất đồng bộ hay sandbox nào chạy ở đây.
[[/]]

[[20 summary]]
.items
- Dừng sinh khi một phần câu đã xong là quyết định về lịch thu thập. Học trên đoạn chưa xong là một quyết định khác. Kimi chỉ gửi một prompt đi học khi đủ $K$ câu trả lời.
- Mỗi đoạn phải mang theo phiên bản đã sinh ra nó, nhóm, mặt nạ, tử số và mẫu số. Lấy trung bình của các trung bình đoạn sẽ làm lệch trọng số.
- Hệ thống tạm nghỉ thì nhiệm vụ chưa kết thúc. Muốn ước lượng phần tương lai, cần một mục tiêu và một hàm giá trị rõ ràng; độ lệch với teacher không thay được chúng.
[[/]]

[[21 reflist]]
[[/]]

[[22 quiz]]
.qs
Q: Mỗi đề cần $K=2$ câu. Hai câu của P xong ở vòng 1 và 3, hai câu của Q cùng xong ở vòng 2. Theo quy tắc đủ $K$ câu, mỗi đề được đem đi học ở vòng nào?
A) P ở vòng 1, Q ở vòng 2
*B) P ở vòng 3, Q ở vòng 2
C) Cả P và Q ở vòng 3
D) Cả P và Q ở vòng 2
>A) Bạn đã cho mỗi đề đi học ngay khi câu đầu tiên của nó xong. Lúc ấy nhóm P chỉ có một câu, và điểm trừ trung bình nhóm luôn bằng 0.
>C) Bạn đang đợi cả batch như huấn luyện đồng bộ. Quy tắc xét từng đề, nên Q đủ hai câu ở vòng 2 là đi được ngay.
>D) Đạt tỉ lệ $\lambda$ chỉ làm giai đoạn sinh tạm dừng. Câu thứ hai của P còn dở, nên P chưa được đem đi học.
E: Mỗi đề phải đợi câu chậm nhất của chính nó: Q đủ ở vòng 2, P đủ ở vòng 3. Câu đầu của P xong sớm, nhưng một mình nó không làm được mốc so sánh, vì điểm trừ trung bình của nhóm một câu luôn bằng 0. Tỉ lệ $\lambda$ chỉ quyết định khi nào ngừng sinh.
S: KC3.2

Q: Một câu trả lời bị cắt thành hai đoạn $[2]$ và $[0,0,0]$. Trung bình gộp theo token và trung bình của hai trung bình đoạn lần lượt bằng bao nhiêu?
A) $1$ và $0{,}5$
B) $0{,}5$ và $0{,}5$
*C) $0{,}5$ và $1$
D) $2$ và $0$
>A) Bạn đã đảo hai con số. Gộp theo token là $2/4$; chỉ khi lấy trung bình của hai trung bình đoạn mới ra $(2+0)/2$.
>B) Bạn nghĩ cắt đoạn không làm đổi gì. Nhưng đoạn đầu có trung bình $2/1=2$, đoạn sau là $0$, và trung bình hai số ấy là $1$.
>D) Đó là trung bình của từng đoạn riêng lẻ, $2/1$ và $0/3$. Đề hỏi hai cách gộp cho cả câu.
E: Gộp lại: $2/4=0{,}5$. Lấy trung bình hai đoạn: $(2+0)/2=1$. Đoạn chỉ có một token được tính nặng bằng đoạn ba token nên kết quả phồng lên gấp đôi, dù dữ liệu và mô hình không đổi.
S: KC3.4

Q: Hệ thống tạm dừng ngay sau một bước có phần thưởng $r_0=0$. Biết $\gamma=0{,}9$ và giá trị ở trạng thái kế tiếp bằng $1$. Mục tiêu bootstrap cho bước này là bao nhiêu?
A) $0$
B) $1$
C) $0{,}81$
*D) $0{,}9$
>A) Bạn đã coi lần tạm dừng là kết thúc nên bỏ mất số hạng tương lai. Nhiệm vụ vẫn còn tiếp diễn.
>B) Bạn đã cộng giá trị kế tiếp mà quên nhân với $\gamma$. Phần tương lai đến chậm một bước nên phải chiết khấu.
>C) Bạn đã chiết khấu hai lần. Giá trị ở trạng thái kế tiếp đã gồm phần thưởng của bước sau, chỉ cần nhân $\gamma$ một lần.
E: Nhiệm vụ còn tiếp diễn nên phải giữ số hạng tương lai: $0+0{,}9\times1=0{,}9$. Kết quả $0$ chỉ đúng nếu nhiệm vụ thật sự kết thúc ở đây; ghi nhầm lần tạm dừng là kết thúc sẽ dạy một bước tốt là vô giá trị.
S: KC3.5

Q: Một câu trả lời đang dở. Teacher đã chấm từng token đã sinh, nhưng chưa ai biết nhiệm vụ cuối có thành công không. Ô phần thưởng cuối của câu này nên ghi gì?
*A) Chưa gán, đợi câu xong hoặc dùng hàm giá trị
B) Ghi 0, vì câu chưa xong thì chưa có điểm nào
C) Thay bằng tổng điểm từng token teacher đã chấm
D) Ghi 0,5 cho trung lập, vì chưa biết thành hay bại
>B) Mô hình sẽ đọc số 0 là thất bại, trong khi ta chỉ chưa biết. Bạn vừa bịa ra một nhãn.
>C) Điểm từng token của teacher nói về việc bắt chước teacher, không nói nhiệm vụ cuối có thành công hay không.
>D) 0,5 vẫn là một nhãn bịa ra, chỉ đỡ cực đoan hơn. Mô hình sẽ học theo con số ấy như thể nó có thật.
E: Chưa biết kết quả thì chưa có nhãn để học. Hãy đợi câu trả lời hoàn tất, hoặc ước lượng phần tương lai bằng một hàm giá trị có định nghĩa rõ. Ghi 0 là bảo mô hình rằng câu này thất bại, và điểm so khớp với teacher cũng không thay được phần thưởng cuối.
S: KC3.5

Q: Phần đầu câu trả lời do phiên bản $v_1$ sinh, phần sau do $v_2$, còn mô hình đang học là $v_3$. Ghi chép thế nào thì đúng?
A) Ghi cả câu là của $v_3$, vì $v_3$ kế thừa hai bản kia
*B) Ghi từng đoạn kèm đúng phiên bản đã sinh ra nó
C) Chấm lại cả câu bằng $v_3$ rồi coi như on-policy
D) Ghi cả câu là của $v_2$, bản đã viết token cuối
>A) $v_3$ không chọn token nào trong câu này. Gọi nó là on-policy của $v_3$ là bỏ qua việc phần đầu do policy cũ quyết định.
>C) Chấm lại cho bạn xác suất theo $v_3$, nhưng token vẫn do $v_1$ và $v_2$ chọn. Đó vẫn là dữ liệu off-policy, chỉ thêm một con số.
>D) Phần sau do $v_2$ viết, nhưng nó viết tiếp trên nền phần đầu mà $v_1$ đã chọn. Mất dấu $v_1$ thì xác suất của cả câu bị tính sai.
E: Xác suất của cả câu là tích các xác suất có điều kiện, mỗi đoạn theo đúng phiên bản đã sinh ra nó. Chấm lại bằng $v_3$ chỉ thêm một con số, còn token vẫn do $v_1$ và $v_2$ chọn. Tỉ số ở từng token cũng chưa sửa được việc $v_3$ có thể hiếm khi đi tới phần đầu câu này.
S: KC3.3

Q: Một agent chơi cờ chớp, hết 5 phút là thua. Ở một ván khác, hệ thống dừng agent để gom dữ liệu dù ván cờ vẫn tiếp. Hai lần dừng này xử lý thế nào?
A) Cả hai đều bootstrap bằng giá trị trạng thái kế tiếp
B) Cả hai đều là kết thúc, bỏ hẳn số hạng tương lai
*C) Hết giờ cờ là kết thúc, lần gom dữ liệu thì bootstrap
D) Hết giờ cờ thì bootstrap, lần gom dữ liệu là kết thúc
>A) Hết giờ ở cờ chớp là luật chơi, ván đã thật sự kết thúc. Bootstrap qua đó là tưởng tượng ra phần ván không tồn tại.
>B) Lần dừng để gom dữ liệu chỉ là hệ thống nghỉ tay. Bỏ số hạng tương lai sẽ dạy mô hình rằng nước đi tốt là vô giá trị.
>D) Bạn đã đảo hai trường hợp. Ai đặt ra giới hạn mới là điều quyết định: luật chơi thì kết thúc, hệ thống thì chưa.
E: Hạn chót do nhiệm vụ đặt ra là một kết cục thật, sau nó không còn tương lai để cộng, và thời gian còn lại nên nằm trong trạng thái. Lần tạm dừng của hệ thống thì nhiệm vụ vẫn tiếp diễn, nên phải giữ phần tương lai bằng bootstrap. Coi nó là kết thúc thì cắt cụt tổng phần thưởng.
S: KC3.6
[[/]]
