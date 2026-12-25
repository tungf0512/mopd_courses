@lesson vr-foundations | VR1 | RLVR từ đầu: Nhiệm vụ, Verifier, Reward & Policy Objective
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.formula.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.quiz
@title
RLVR từ đầu: khi phần thưởng đến từ một chương trình chấm
@short
RLVR: thưởng từ bộ chấm
@lede
Lời giải viết rất trơn tru, lập luận nghe rất ổn, chỉ có đáp số là sai. Nếu máy tự kiểm được đáp số, ta có thể dùng chính kết quả ấy để dạy mô hình không?
@studio
- Chọn một việc cụ thể, chẳng hạn viết hàm sắp xếp. Hãy kể cho một người bạn: nhiệm vụ là gì, điểm đến từ đâu, và thuật toán nào dùng điểm ấy để sửa mô hình.
- Tự suy lại $J=p$ và đạo hàm $p(1-p)$. Sau đó giải thích vì sao trừ đi một mốc cố định khỏi reward vẫn cho cùng gradient trung bình.
- Đóng vai kẻ gian: viết một câu trả lời lừa được một bộ chấm đơn giản. Rồi đổi vai, đề xuất một phép đo độc lập bắt được câu ấy.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Tên RLVR nói về nơi phần thưởng sinh ra, còn PPO hay GRPO nói về cách cập nhật mô hình. Lẫn hai chuyện này thì đọc bài báo nào cũng rối. Bài này tách chúng ra, rồi cùng bạn viết mục tiêu RLVR đầu tiên, nhỏ tới mức tính được bằng tay.
.learn
- Xếp RLHF, RLAIF, RLVR và PPO, GRPO vào đúng trục: nguồn chấm điểm hay thuật toán cập nhật.
- Suy ra mục tiêu và gradient khi phần thưởng chỉ có ở cuối câu trả lời.
- Phân biệt bốn thứ hay bị gộp làm một: được bộ chấm nhận, làm đúng nhiệm vụ, học từ bài mẫu, và thử nhiều lần rồi chọn.
.pre R1 tới R3 về phần thưởng, policy và mẹo đạo hàm của log; F1 và F3 về kỳ vọng và cách ước lượng gradient của nó; B6 về chuyện điểm số lệch khỏi điều ta muốn.
.next VR2 viết quy ước cho bộ chấm, VR3 theo dõi dữ liệu qua từng vòng, C1 hỏi RLVR có dạy được điều mới không.
[[/]]

## VR1.1 | Điểm số đến từ đâu?

Muốn mô hình giải toán tốt lên, ta cần một tín hiệu nói rằng câu trả lời này đáng khuyến khích, câu kia thì không. Thuê người đọc từng lời giải thì chậm và đắt. Nhưng với nhiều nhiệm vụ, một chương trình có thể tự kiểm: so đáp số theo quy tắc đã công bố, chạy bộ kiểm thử của một bài lập trình trong môi trường cô lập, hay kiểm tra một chứng minh hình thức.

Dùng kết quả kiểm tra ấy làm phần thưởng để huấn luyện, đó là **Reinforcement Learning with Verifiable Rewards**, viết tắt là RLVR. Chương trình chấm gọi là verifier. Chữ "verifiable" nghe rất chắc chắn, song nó chỉ có nghĩa là có một quy tắc chấm chạy được. Quy tắc ấy có đo đúng điều bạn quan tâm không lại là câu hỏi khác, và ta sẽ quay lại nó ở mục 4.

Trước hết hãy gỡ một chỗ rối về tên gọi. Có ba thứ độc lập với nhau: nhiệm vụ cần làm, nguồn chấm điểm, và thuật toán cập nhật policy (trong RL, policy là tên gọi của chính mô hình, nhìn như một bộ máy chọn câu trả lời). RLHF lấy điểm từ đánh giá của con người, RLAIF lấy từ một AI khác, RLVR lấy từ bộ kiểm tra. Còn PPO, GRPO và REINFORCE nói về cách dùng điểm để sửa mô hình.

Vì thế câu "RLVR đã thay PPO" so hai thứ không cùng loại, giống như hỏi nên đi bằng xe máy hay đi Đà Nẵng. Một hệ thống RLVR hoàn toàn có thể dùng PPO với critic, và một hệ thống cũng có thể trộn cả ba nguồn điểm.

[[5 anim]]
% scene=verify id=anim-vr-foundations-1
.lens Câu trả lời đứng yên, chỉ đổi quy tắc so đáp án. Xem điểm thưởng đổi theo ra sao.
[[/]]

[[6 conceptlab]]
% model=goodhart id=vr-foundations-lab-1
.lens Tăng dần điểm mà bộ chấm nhìn thấy, và để mắt tới đường lợi ích thật. Lợi ích thật bắt đầu quay đầu ở đâu?
[[/]]

## VR1.2 | Viết mục tiêu cho một bài toán tí hon

Ta gọi tên từng thứ trước. Đề bài $x$ được lấy từ phân phối $D$. Câu trả lời $y$ do mô hình sinh, với xác suất $\pi_\theta(y\mid x)$. Verifier trả về kết quả $v(x,y)$, và hàm $r$ đổi kết quả ấy thành một con số phần thưởng.

Điều ta muốn rất đơn giản: trung bình trên mọi đề và mọi câu trả lời mô hình có thể sinh, phần thưởng càng cao càng tốt.

[[9 formula]]
% công thức (giữ nguyên): J(\theta)=\mathbb E_{x\sim D,\;y\sim\pi_\theta(\cdot|x)}[r(x,y)]
.cap Bốc một đề, để mô hình trả lời, chấm điểm, rồi lấy trung bình trên rất nhiều lần như thế.
[[/]]

Nếu bạn còn muốn thêm số hạng KL (khoản phí khi mô hình đi xa bản ban đầu), phí cho mỗi token hay điểm định dạng, hãy viết chúng thành những số hạng riêng, đừng giấu vào $r$.

Giờ thu nhỏ bài toán tới mức tính được bằng tay. Chỉ có một đề và hai kiểu trả lời: đúng, với xác suất $p$, được 1 điểm; sai, với xác suất $1-p$, được 0 điểm. Khi đó

$$J=p\cdot1+(1-p)\cdot0=p$$

Vậy trong bài toán này, mục tiêu chính là xác suất trả lời đúng. Mô hình không chỉnh thẳng $p$ mà chỉnh một logit $z$, rồi hàm sigmoid $\sigma$ ép $z$ vào khoảng từ 0 tới 1: $p=\sigma(z)$. Đạo hàm của sigmoid là $\sigma(z)(1-\sigma(z))$, nên $dJ/dz=p(1-p)$. Tại $p=0{,}2$ nó bằng $0{,}2\times0{,}8=0{,}16$.

Thừa số $p$ đứng đó có một hệ quả đáng nhớ: mô hình càng hiếm khi làm đúng thì gradient càng nhỏ, tức là càng yếu càng học chậm. [C2](lesson:rlvr-escape-dynamics) sẽ tính xem chậm tới mức nào.

Hãy để ý điều công thức **không** nói. Nó thưởng cho đáp án đúng, và không hề nhìn vào từng bước suy nghĩ dẫn tới đáp án ấy.

## VR1.3 | Một điểm ở cuối câu, chia cho hàng trăm token

Câu trả lời thật có hàng trăm token, còn phần thưởng chỉ xuất hiện sau token cuối cùng. Vậy mỗi token nhận tín hiệu gì?

Ta đi hai bước. Bước đầu dùng lại mẹo ở [R3](lesson:rl-pg): $\nabla\pi=\pi\,\nabla\log\pi$. Nhờ nó, gradient của phần thưởng trung bình viết được thành một trung bình khác, trong đó mỗi câu góp phần thưởng của nó nhân với gradient của log-xác suất cả câu.

Bước sau là tách log-xác suất ấy ra. Xác suất của cả câu là tích xác suất từng token, mỗi token tính theo phần đứng trước nó. Lấy log thì tích thành tổng, nên phần thưởng cuối câu nhân vào từng số hạng của tổng đó:

[[13 formula]]
% công thức (giữ nguyên): \nabla_\theta J=\mathbb E\left[r(x,y)\sum_{t=1}^{T}\nabla_\theta\log\pi_\theta(y_t|x,y_{<t})\right]
.cap Câu nào được điểm cao thì mọi token trong câu cùng được đẩy lên, với cùng một hệ số $r(x,y)$.
[[/]]

Nhờ vậy mô hình học được chỉ từ một đáp số cuối. Cái giá là nó không biết token nào thật sự làm nên thành công. Nếu những lời giải đúng hay bắt đầu bằng một câu mào đầu thừa thãi, câu mào đầu ấy cũng được thưởng theo. [A4](lesson:g6-credit) so sánh thưởng theo kết quả, chấm từng bước và ước lượng giá trị.

:::slow Token vô can bị đẩy oan thì có sao không?
Lấy câu hai token: "Ừm" rồi "42". Xác suất cả câu là $0{,}5\times0{,}4=0{,}2$, và $\ln0{,}2=\ln0{,}5+\ln0{,}4$. Câu đúng được 1 điểm, điểm ấy nhân vào cả hai số hạng, nên "Ừm" được đẩy lên cùng "42". Lần khác, "À" rồi "42" cũng đúng, và tới lượt "À" được đẩy. Nếu lời mào đầu thật sự không ảnh hưởng tới đáp số, các cú đẩy ấy bù nhau khi lấy trung bình. Trong một batch nhỏ thì chúng chưa kịp bù hết, và phần dư đó là nhiễu.
:::

Công thức này có điều kiện đi kèm: đổi được thứ tự đạo hàm và kỳ vọng, và $r$ không phụ thuộc trực tiếp vào $\theta$. Nếu bạn nhét một số hạng KL phụ thuộc policy vào phần thưởng, phải suy lại từ đầu, vì đạo hàm giờ có thêm phần đi qua chính số hạng đó.

Tổng trong công thức cũng chỉ gồm những token do mô hình tự chọn. Prompt và kết quả công cụ trả về là thứ mô hình đọc, không phải thứ nó quyết định, nên cần một mặt nạ để loại chúng ra.

## VR1.4 | Được chấm đúng chưa chắc đã đúng

Đây là lúc quay lại chữ "verifiable". Gọi $C$ là sự kiện câu trả lời thật sự đúng yêu cầu, $V$ là sự kiện verifier chấp nhận. Ta quan tâm tới $C$, nhưng quá trình huấn luyện chỉ nhìn thấy $V$.

Hai sự kiện này lệch nhau rất dễ. Giả sử verifier chỉ tìm xem có "42" ở đâu đó trong câu trả lời. Mô hình có thể in ra một loạt số và vẫn được thưởng, đó là nhận nhầm (false positive). Ngược lại, nếu verifier chỉ nhận đúng chuỗi "1/2", câu trả lời "0.5" bị loại oan, đó là bỏ sót (false negative). Optimizer không biết ý định của bạn, nó chỉ tối ưu đúng quy tắc bạn đã viết. Đây lại là luật Goodhart ở [B6](lesson:b-reward): một thước đo tốt bắt đầu hỏng khi nó trở thành thứ duy nhất được theo đuổi.

Sai sót kiểu này còn lớn dần theo thời gian. Lúc đầu, câu trả lời in một loạt số có thể hiếm tới mức bạn kiểm tra mà không gặp. Nhưng mỗi lần xuất hiện nó lại được thưởng, nên sau vài nghìn bước nó có thể thành thói quen. Nhiều người nghĩ bỏ mô hình reward bằng mạng nơ-ron đi thì hết chuyện lách luật. Chương trình chấm luôn cho cùng kết quả với cùng đầu vào thật, song một quy tắc sai chạy ổn định thì vẫn sai.

Do đó hãy luôn có một phép kiểm tra độc lập và ghi lại phiên bản verifier. [VR2](lesson:vr-verifiers) sẽ dạy bạn viết quy ước chấm cho chặt, kể cả khi chính bộ chấm bị hỏng.

[[18 anim]]
% scene=rlloop id=anim-vr-foundations-2
.lens Bốn hành động mà chỉ lần cuối có điểm, giống một câu trả lời nhiều token với một phần thưởng ở cuối. Bước nào được ghi công?
[[/]]

## VR1.5 | RLVR, SFT, và mẹo thử nhiều lần

Dùng verifier chưa chắc đã là làm RL. Có bốn việc hay bị kể lẫn vào nhau, và tách chúng ra thì bạn mới biết lúc nào mô hình thật sự học.

SFT đưa cho mô hình bài mẫu và tăng xác suất của bài mẫu ấy. RLVR để mô hình tự viết, chấm, rồi cập nhật tham số theo điểm. Best-of-N cho mô hình viết $N$ bản lúc sử dụng rồi chọn một; trọng số đứng yên, mô hình không học gì. Còn rejection sampling giữ lại các bản được chấm đúng để làm bài mẫu cho một lượt SFT mới. Một công thức huấn luyện có thể dùng cả bốn, mỗi thứ với dữ liệu và chi phí riêng.

Thử nhiều lần có sức mạnh đáng nể. Cho một đề mà mô hình giải đúng với xác suất $0{,}2$, các lần thử độc lập với nhau. Xác suất cả bốn lần đều sai là $0{,}8^4=0{,}4096$, nên xác suất có ít nhất một lần đúng là

$$1-0{,}8^4=0{,}5904$$

Từ $20\%$ lên gần $60\%$ mà không cập nhật một tham số nào. Vì vậy khi thấy ai đó báo điểm tăng, hãy hỏi ngay số lần thử và số token đã dùng. Cũng nhớ rằng có một câu đúng trong bốn câu chưa có nghĩa là ta nhặt được đúng câu đó. [C1](lesson:rlvr) đi sâu vào cách đọc pass@k, tên gọi của xác suất ta vừa tính.

:::far RLVR nhìn như SFT trên bài mình tự viết
Với điểm 0 và 1, câu sai biến mất khỏi gradient ở VR1.3. Mỗi câu đúng góp $\nabla_\theta\log\pi_\theta(y\mid x)$, hệt như SFT trên câu ấy, đúng cách nhìn ở [R3](lesson:rl-pg). Hai bên khác nhau ở nguồn bài: SFT học bài người khác viết, RLVR học bài mô hình vừa viết, nên mỗi lần cập nhật cũng đổi luôn nguồn bài. Hệ quả là chưa tự viết được câu đúng nào thì chưa có gì để học, còn SFT thì không vướng chỗ này.
:::

## VR1.6 | Bài nào thì học được bằng RLVR?

Một nhiệm vụ hợp với RLVR cần đề bài rõ ràng, câu trả lời chấm được, và phân phối đề giống với việc bạn sẽ dùng thật. Toán có đáp số, lập trình có kiểm thử, làm theo chỉ dẫn có ràng buộc đếm được đều là những ví dụ tốt. Dù vậy, loại nào cũng còn một phần ý nghĩa nằm ngoài tầm mắt của bộ chấm. Yêu cầu "viết một bài giải hay" cần thêm định nghĩa về chữ "hay", và đếm số từ không thay được định nghĩa ấy. Ngay cả chứng minh hình thức cũng chỉ bảo đảm cho mệnh đề đã được viết lại dưới dạng hình thức, dưới các giả định đã nhận.

Độ khó cũng phải vừa sức. Nếu mô hình gần như không bao giờ đúng, phần thưởng toàn số 0 và chẳng có gì để khuyến khích. Ở đầu kia, nếu mọi câu trong nhóm đều đúng, GRPO lấy điểm trừ trung bình nhóm được toàn số 0, và nhóm ấy cũng không dạy gì. Điều sau là đặc điểm của cách GRPO chọn mốc so sánh; một thuật toán dùng mốc khác vẫn có thể có gradient trên cùng dữ liệu.

Vậy nên trước khi thuê thêm GPU, hãy đo thử mô hình ban đầu giải được bao nhiêu phần trăm số đề, và phần trăm ấy trải ra thế nào giữa đề dễ và đề khó.

## VR1.7 | Tự tay viết hai bộ quy tắc chấm

Bài tập này nhỏ mà lộ ra gần như mọi ý của bài. Nhiệm vụ là "trả lời bằng một phân số tối giản". Thế nào là đúng: chỉ cần đúng giá trị, hay phải đúng cả dạng tối giản?

Hãy viết hai bộ quy tắc cho hai cách hiểu, rồi tìm một câu trả lời được bộ này nhận mà bộ kia loại. Sau đó tách phần thưởng làm hai: một phần cho giá trị, một phần cho dạng viết. Giả sử sau huấn luyện tổng phần thưởng tăng, và bạn phát hiện toàn bộ phần tăng đến từ dạng viết. Bạn sẽ viết gì về khả năng giải toán của mô hình? Câu trả lời tốt chỉ ra đúng con số cần đo thêm, thay vì nói chung chung rằng mô hình "suy luận tốt hơn".

Các bài sau trong cụm lần lượt đi qua [bộ chấm](lesson:vr-verifiers), [dữ liệu và công thức huấn luyện](lesson:vr-recipe), [mốc so sánh và cách ước lượng gradient](lesson:vr-estimators), [vận hành rollout](lesson:vr-systems), rồi [đánh giá độc lập](lesson:vr-evaluation). Học xong, bạn có thể tự thiết kế và kiểm tra một thí nghiệm nhỏ. Các báo cáo lớn còn cần thêm hạ tầng, dữ liệu và ngân sách mà từng nguồn gốc có mô tả.

[[28 code]]
.title VR1 · Bài toán hai lựa chọn, tính chính xác
.prompt Với $p=0{,}2$, hãy tự tính phần thưởng trung bình, gradient, và xác suất có ít nhất một lần đúng trong bốn lần thử. Sau đó đoán xem gradient đổi thế nào khi trừ khỏi phần thưởng một mốc cố định $0$, $0{,}5$ hoặc $1$. Chạy xong, đổi $p$ thành $0{,}5$ rồi $0{,}9$: gradient lớn nhất ở đâu?
.explain Cả ba mốc đều cho gradient $0{,}16$, trùng với $p(1-p)$, vì phần thêm vào do mốc có trung bình bằng 0. Bốn lần thử cho $0{,}5904$. Chương trình liệt kê đủ hai khả năng nên kết quả là chính xác, không có mô hình nào được huấn luyện hay lấy mẫu.
[[/]]

[[29 summary]]
.items
- RLVR nói phần thưởng đến từ một bộ kiểm tra chạy được. Thuật toán dùng phần thưởng ấy có thể là PPO, GRPO hay thứ khác.
- Phần thưởng ở cuối câu đẩy mọi token với cùng hệ số, nên nó không chỉ ra token nào thật sự có công.
- Mô hình học để được bộ chấm chấp nhận. Muốn biết nó có làm đúng việc hay không, cần một phép đo độc lập.
[[/]]

[[30 reflist]]
[[/]]

## VR1.8 | Học cùng video của Nathan Lambert

Bài giảng dưới đây kể về làn sóng các mô hình suy luận, nơi RLVR trở nên phổ biến. Trước khi bấm xem, hãy tự trả lời: nguồn chấm điểm và optimizer khác nhau ở điểm nào? Xem xong, thử sửa lại câu trả lời của bạn.

[[33 reflist]]
[[/]]

Trong lúc xem, hãy dừng ở mỗi mô hình được nhắc tới và hỏi: phần thưởng của nó do ai chấm, và chấm theo quy tắc nào?

[[35 quiz]]
.qs
Q: Một nhóm lấy kết quả chạy kiểm thử làm phần thưởng và cập nhật mô hình bằng PPO có critic. Đây có phải RLVR không?
*A) Có, vì phần thưởng đến từ một bộ kiểm tra chạy được
B) Có, vì critic của PPO kiểm chứng lại từng phần thưởng
C) Không, vì RLVR cập nhật bằng GRPO và không có critic
D) Không, vì kiểm thử vẫn có thể để lọt lời giải sai
>B) Kết luận đúng nhưng lý do chưa khớp. Critic chỉ đoán xem phần thưởng sẽ được bao nhiêu, nó không chạy kiểm thử và không xác nhận đáp án.
>C) GRPO hay đi cùng RLVR nên dễ bị coi là một. Đổi GRPO thành PPO chỉ đổi cách cập nhật, còn điểm vẫn do bộ kiểm thử đưa ra.
>D) Để lọt lời giải sai là chuyện bộ chấm tốt hay dở. Chữ "verifiable" chỉ đòi một quy tắc chấm chạy được, không đòi quy tắc ấy hoàn hảo.
E: Tên RLVR nói về nguồn chấm điểm, còn PPO, GRPO hay REINFORCE nói về cách cập nhật. Critic chỉ ước lượng giá trị để làm mốc so sánh, nó không kiểm chứng đáp án. Kiểm thử còn sót lỗi thì vẫn là RLVR, chỉ là RLVR với một bộ chấm chưa tốt.
S: VR1.1

Q: Mô hình chỉ có hai lựa chọn, $p=\sigma(z)$ là xác suất trả lời đúng, đúng được 1 và sai được 0. Tại $p=0{,}2$, $dJ/dz$ bằng bao nhiêu?
A) $0{,}2$
B) $0{,}8$
*C) $0{,}16$
D) $1$
>A) $0{,}2$ là giá trị của $J$ tại điểm này. Đề hỏi $J$ đổi nhanh tới đâu khi nhích $z$.
>B) $1-p=0{,}8$ là đạo hàm của $\log p$ theo $z$. Với $J=p$, bạn còn phải nhân thêm $p$.
>D) $dJ/dp=1$ thì đúng, nhưng mô hình chỉnh $z$ chứ không chỉnh thẳng $p$. Còn một đoạn đi qua sigmoid nữa.
E: Ở đây $J=p$, mà đạo hàm của sigmoid là $p(1-p)=0{,}2\times0{,}8=0{,}16$. Ra $1$ là lấy đạo hàm theo $p$ và quên đoạn từ $z$ tới $p$. Ra $0{,}8$ là đạo hàm của $\log p$, còn thiếu thừa số $p$.
S: VR1.2

Q: Mô hình viết bốn câu trả lời cho một đề, trong đó đúng một câu là đúng. Hệ thống chọn một câu để đưa cho người dùng. Ta nói được gì về câu ấy?
A) Nó đúng, vì pass@4 của đề này đã bằng $1$
*B) Nó đúng hay không còn tùy cách hệ thống chọn
C) Nó đúng với xác suất $1-0{,}8^4=0{,}5904$
D) Nó sai, vì ba câu sai chiếm đa số khi bỏ phiếu
>A) pass@4 bằng 1 chỉ báo rằng trong bốn câu có câu đúng. Nó không cho biết hệ thống đã nhặt trúng câu ấy hay chưa.
>C) Con số ấy là khả năng có ít nhất một câu đúng, tính trước khi viết. Ở đây ta đã biết có đúng một câu đúng, và câu hỏi là ai được chọn.
>D) Đề không nói hệ thống bỏ phiếu. Mà có bỏ phiếu thì ba câu sai vẫn có thể ra ba đáp số khác nhau, không gộp thành đa số.
E: Có câu đúng trong tập và nhận ra được câu đúng là hai khả năng khác nhau. pass@4 chỉ nói về khả năng thứ nhất, và $0{,}5904$ cũng vậy. Bỏ phiếu cũng chưa chắc hỏng, vì ba câu sai có thể ra ba đáp số khác nhau.
S: VR1.5

Q: Một lời giải được bộ chấm so đáp số cho điểm 1. Chỉ từ con số ấy, ta biết chắc điều gì?
A) Các bước lập luận trong lời giải đều hợp lệ
B) Lời giải viết ra khớp với cách mô hình tính
C) Token nào cũng góp công tạo nên đáp số
*D) Đáp số thỏa quy tắc so của bộ chấm
>A) Bộ chấm này chưa đọc bước nào cả. Hai chỗ sai bù cho nhau vẫn ra đáp số đúng và vẫn được 1 điểm.
>B) Lời giải viết ra và phép tính bên trong mạng là hai thứ khác nhau. So đáp số không nhìn vào cả hai.
>C) Mọi token cùng được nhân với $r(x,y)$ là do cách chia điểm. Một câu mào đầu thừa cũng nhận đúng hệ số ấy.
E: Bộ chấm chỉ nhìn kết quả cuối theo quy tắc của nó. Hai lỗi sai triệt tiêu nhau vẫn cho đáp số đúng, nên muốn nói về từng bước phải kiểm tra riêng từng bước. Mọi token cùng nhận hệ số $r(x,y)$ là do công thức chia đều, chưa phải vì token nào cũng có công.
S: VR1.4
[[/]]
