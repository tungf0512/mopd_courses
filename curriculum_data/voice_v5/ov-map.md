@lesson ov-map | OV1 | Bản Đồ Các Biến Thể OPD: Hai Công Thức, Sáu Núm Vặn
@sig meaning.h3.p.p.p.anim.h3.p.p.formula.p.p.formula.p.h3.p.ul.h3.p.p.p.p.p.p.p.h3.p.p.p.p.h3.p.ul.p.h3.ul.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Bản đồ các biến thể OPD: hai công thức, sáu núm vặn
@short
Bản đồ OPD: sáu núm vặn
@lede
Hàng chục bài báo cùng mang đuôi "-OPD", mỗi bài đổi một thứ. Lấy một chỗ phân vân giữa "51", "41" và "30", vặn từng núm một, và xem con số nào nhúc nhích.
@studio
- Một bạn nói: "OPD là reverse KL trên token lấy mẫu." Hãy tách câu ấy thành ba lựa chọn và cho mỗi lựa chọn một phương án khác.
- Student cho $(0{,}5;\,0{,}3;\,0{,}2)$, teacher cho $(0{,}2;\,0{,}3;\,0{,}5)$. Tự tính ba phần của dạng A, ba điểm của dạng B, rồi kiểm tra hai bên khớp nhau.
- Chọn một bài báo OPD bạn vừa thấy, chưa có trong chương. Nó vặn những núm nào? Viết ra ô thí nghiệm bạn cần thêm để biết công thuộc về núm nào.
@body

[[0 meaning]]
.why Tên gọi của các biến thể OPD nhiều hơn số ý tưởng thật. Có một tấm bản đồ, bạn đọc được bài báo mới trong vài phút: nó đổi chỗ nào của công thức, và phần nào vẫn là OPD bạn đã học ở bài 3.
.learn
- Tính loss dạng A và điểm dạng B trên cùng một chỗ, và chỉ ra vì sao chúng khớp nhau.
- Xếp một biến thể OPD vào đúng núm nó vặn, và nhận ra khi nó vặn hơn một núm.
- Tách ba câu hỏi: ai viết tiền tố, chiều KL nào, tính từ mẫu hay từ cả phân phối.
.pre Bài 3 về OPD, KD2 về gradient từ token lấy mẫu, bài 4 về hai chiều KL, CS1 về ablation bốn ô.
.next OV2 tới OV9 đi sâu từng núm, OV10 xem khi nào OPD hỏng, OV11 dùng bản đồ để chọn núm theo triệu chứng.
[[/]]

## OV1.1 | Một phép nhân, cả chục tên gọi

Student đang làm bài và vừa viết "$17\times3=$". Nó phân vân: 55% viết "51", 40% viết "41", 5% viết "30" để tách thành $30+21$. Teacher nhìn cùng chỗ ấy và cho 60%, 10%, 30%. Bạn sẽ sửa student thế nào?

Riêng năm 2026 có hàng chục bài báo trả lời câu này, bài nào cũng mang tên kiểu "X-OPD". Đọc liền năm bài là rối, vì mỗi bài đổi một thứ và gọi thứ mình đổi bằng một từ riêng. Bài này đưa bạn một tấm bản đồ để đọc chúng: hai cách viết công thức và sáu chỗ có thể vặn. Gặp một cái tên lạ, hãy hỏi: nó vặn núm nào, và có giữ nguyên năm núm kia không?

Ý chia thành sáu núm lấy từ một bản tổng hợp được chia sẻ trên Xiaohongshu. Còn chi tiết về từng phương pháp trong chương này được đối chiếu lại với chính các bài báo. Hầu hết là bản in trước, chưa được nhiều nhóm làm lại.

[[5 anim]]
% scene=ov1knobs id=anim-ov-map-1
.lens Theo dõi token “30”: teacher muốn 30%, còn student bắt đầu ở 5%. Đổi núm rồi xem nó đi tới đâu, và hướng đẩy ở bước đầu có báo trước điều đó không.
[[/]]

## OV1.2 | Cùng một chỗ, hai cách tính

Ký hiệu chung cho cả chương: $x$ là đề bài, $\hat y$ là câu student viết, $\pi_\theta$ là student, $\pi_T$ là teacher, $c_T$ là những gì teacher được nhìn thấy.

**Dạng A tính trên cả phân phối.** Phần chữ đứng trước chỗ đang xét gọi là tiền tố, viết là $\hat y_{<t}$. Sau mỗi tiền tố, ta so hai bộ xác suất trên một tập token $V_t$ rồi cộng lại.

[[9 formula]]
% công thức (giữ nguyên): L=\mathbb E_{\hat y\sim\pi_\theta}\Big[\frac1{|\hat y|}\sum_t\sum_{v\in V_t}\text{phần của }v\text{ trong }D(\pi_\theta\,\|\,\pi_T)\Big]
.cap Để student viết câu, tới mỗi chỗ thì cộng phần lệch của từng token trong $V_t$, rồi lấy trung bình theo độ dài câu.
[[/]]

Với reverse KL, phần của một token là $p\ln(p/q)$, trong đó $p$ là xác suất student cho, $q$ là xác suất teacher cho. Ba phần ở đây là $-0{,}048$ cho "51", $+0{,}555$ cho "41" và $-0{,}090$ cho "30". Tổng bằng $0{,}417$. Gần như cả khoảng cách nằm ở "41".

**Dạng B chỉ chấm token vừa viết.** Student viết token nào thì lấy điểm của đúng token đó, rồi dùng điểm ấy như advantage trong policy gradient, không cho gradient chảy qua nó.

[[12 formula]]
% công thức (giữ nguyên): \hat A_t=\log\pi_T(\hat y_t\mid c_T,\hat y_{<t})-\log\pi_\theta(\hat y_t\mid x,\hat y_{<t})
.cap Điểm dương khi teacher thích token này hơn student, âm khi ngược lại. Hai bên đọc cùng tiền tố, nhưng teacher có thể được xem ngữ cảnh khác.
[[/]]

Viết "51" được $+0{,}087$. Viết "41" bị $-1{,}386$. Viết "30" được $+1{,}792$. Giờ lấy trung bình ba điểm theo tần suất student viết chúng:

$$0{,}55\times0{,}087-0{,}40\times1{,}386+0{,}05\times1{,}792=-0{,}417$$

Đó là dạng A đổi dấu. [KD2](lesson:kd-estimators) đã chứng minh gradient của chúng cũng bằng nhau về trung bình. Dạng B rẻ hơn nhưng nhiễu: 95% số lần student không viết "30", nên lời khen $+1{,}792$ hiếm khi được nói ra.

## OV1.3 | Sáu chỗ có thể vặn

Đọc lại hai công thức, bạn sẽ gặp đủ sáu chỗ.

- **① Ai viết tiền tố, và hỏi teacher ở đâu.** Câu do student hiện tại viết, do student ban đầu viết, hay có teacher viết hộ một đoạn. Chấm mọi câu, mọi token, hay chỉ vài chỗ.
- **② Tập token $V_t$.** Cả từ vựng, vài token đứng đầu, hay đúng một token vừa viết. Dạng B chính là đầu mút của núm này.
- **③ Chiều và dạng của $D$.** Reverse KL, forward KL, trộn hai chiều, hoặc chỉ giữ thứ tự xếp hạng.
- **④ Teacher từ đâu ra.** Một mô hình lớn, nhiều chuyên gia, checkpoint cũ của chính mình, và nó có quen với kiểu viết của student không.
- **⑤ Teacher nhìn thấy gì.** Đó là $c_T$: chỉ đề bài, thêm lời giải mẫu, thêm một lời góp ý, hoặc bớt đi phần lịch sử gây nhiễu.
- **⑥ Điểm và phần thưởng thật $R$.** Giữ nguyên log-tỉ số, chặn nó, đổi thước đo, hay để kết quả đúng sai can thiệp.

## OV1.4 | Vặn từng núm trên cùng một chỗ

Giờ ta giữ nguyên student 55%, 40%, 5% và mỗi lần chỉ đổi một thứ. Đây là số đồ chơi, lab ở cuối bài in ra đủ.

**Núm ①.** Cho teacher viết tiền tố, tức là tách sẵn $17=10+7$ rồi mới tới phép nhân. Ở đó student cho 30%, 10%, 60%, teacher cho 25%, 5%, 70%. Khoảng cách tụt từ $0{,}417$ xuống $0{,}032$. Student không giỏi lên. Ta chỉ dời tới chỗ nó ít sai, nên tật viết "41" không còn được sửa. Đây là chuyện thiếu cảnh ở [OD2](lesson:od-state-coverage).

**Núm ②.** Chỉ so hai token student thích nhất, "51" và "41". Tổng thành $0{,}507$ nếu cộng thẳng, $0{,}257$ nếu thêm hai số hạng $-p+q$ như ở KD2.5, và $0{,}228$ nếu chia lại cho đủ 1. Ba con số khác nhau cùng mang tên "top-2", đúng cảnh báo của [KL1](lesson:kl-partitions). Cả ba đều không nhắc gì tới "30".

**Núm ③.** Đổi sang forward KL. Ta so lực kéo lên logit. Reverse KL kéo "51" lên $0{,}277$ và "30" lên $0{,}110$. Forward KL kéo "51" lên $0{,}050$ còn "30" lên $0{,}250$. Phần lực đẩy lên dành cho "30" đi từ 28% tới 83%. Forward KL lo cho token teacher thích mà student gần như bỏ quên, vì lực của nó là $q-p$, không bị nhân với $p$.

**Núm ④.** Thay bằng một teacher gần giống student: 60%, 35%, 5%. Khoảng cách còn $0{,}0056$. Không cãi nhau, và cũng không có gì để học.

**Núm ⑤.** Vẫn teacher cũ, nhưng cho xem lời giải viết theo lối $30+21$. Nó đổi thành 25%, 5%, 70%. Khoảng cách tăng lên $1{,}133$. Để ý điểm của "51": từ $+0{,}087$ thành $-0{,}788$. Đáp án đúng bị phạt, chỉ vì lời giải mẫu đi đường khác.

**Núm ⑥.** Student viết "30" và được khen $+1{,}792$, nhưng cuối cùng cả câu sai. Nếu cộng thêm điểm kết quả $-1$ như cách của MiMo ở [bài 7](lesson:mimo), token này còn $+0{,}792$, vẫn được khen. Nếu dựng một cái cổng "câu sai thì chỉ được phạt", nó nhận 0. Cùng là đưa $R$ vào, hai cách cho hai bài học.

## OV1.5 | Học mãi ở đây thì về đâu?

Lực ở bước đầu mới là một nửa câu chuyện. Cho student học tới khi đứng yên. Bản gốc và bản forward KL cùng dừng ở đúng 60%, 10%, 30% của teacher, chỉ khác đường đi: sau năm bước, "30" đạt 8,7% với reverse KL và 17,5% với forward KL.

Bản hai token, loại chia lại cho đủ 1, thì không tới được đó. Nó chỉnh cho tỉ số giữa "51" và "41" bằng 6 như teacher, rồi dừng, và "30" tụt từ 5% xuống 3,6%. Token ấy vắng mặt trong phép so, nên bị phần còn lại lấn chỗ. Bản có lời giải thì dừng ở 25%, 5%, 70%.

:::slow Không ai đụng tới "30", sao nó vẫn tụt?
Softmax chia phần theo trọng số $e^{z}$, với $z$ là logit. Lúc đầu ba trọng số là 55, 40 và 5, tổng 100, nên "30" được 5%.

Hai token kia bị chỉnh cho tới khi tỉ số bằng 6. Một bên được kéo lên bao nhiêu thì bên kia bị kéo xuống bấy nhiêu, và chúng thành khoảng 115 và 19. Trọng số của "30" vẫn là 5. Nhưng tổng giờ là 139, nên phần của nó chỉ còn $5/139\approx3{,}6\%$.
:::

Vậy có núm chỉ đổi đường đi và độ nhiễu, có núm đổi luôn đích đến.

:::far Sáu núm chưa phải sáu chiều độc lập
Nhìn từ công thức, ④ và ⑤ đều chỉ thay $q$ bằng một $q$ khác. Nếu hai cách cho cùng một $q$ tại mọi chỗ, student có cách nào phân biệt không?

Núm ⑥ cũng có khi nhập vào đó. Nếu $R$ chấm được từng token, cộng $\alpha R$ vào điểm giống hệt đổi teacher thành phân phối tỉ lệ với $q\,e^{\alpha R}$, như hộp ở mục 7.12. Còn cái cổng thì sao? Bạn thử tìm một $q$ thay được cho nó.
:::

## OV1.6 | Ba câu hỏi hay bị trộn làm một

Câu "OPD nghĩa là reverse KL trên token lấy mẫu" gộp ba lựa chọn rời nhau.

- **Ai viết tiền tố?** Chữ "on-policy" chỉ nói về điều này, tức núm ①.
- **Chiều KL nào?** Núm ③. [Bài 3](lesson:opd) ở mục 3.3 đã tách nó khỏi câu trên, và [bài 4](lesson:kl) so hai chiều.
- **Tính từ mẫu hay từ cả phân phối?** Núm ②. Nó quyết định nhiễu và bộ nhớ.

Nhầm như vậy là tự nhiên, vì bản cài đặt phổ biến chọn cùng lúc student, reverse và một token, nên ba thứ luôn đi chung. Nhưng bạn có thể lấy tiền tố của student, dùng forward KL và tính trên cả từ vựng. Giai đoạn đầu của BOPD, một phương pháp bạn sẽ gặp ở [OV7](lesson:ov-self-distill), làm đúng như thế.

## OV1.7 | Tra nhanh: ai vặn núm nào

Bạn chưa cần nhớ các tên dưới đây. Hãy đọc lướt để biết mỗi núm có những câu trả lời kiểu gì, rồi quay lại tra khi học tới bài tương ứng.

- **① [OV2](lesson:ov-rollouts), học ở câu nào, token nào?** Semi-OPD viết câu một lần bằng student ban đầu rồi dùng lại. SR-OPD chỉ xét những đề mà student có cả câu đúng lẫn câu sai, và gửi teacher một câu sai của mỗi đề. DIAL-OPD chỉ học một phần token, hạ ưu tiên những token mà cả hai bên đều cho xác suất rất thấp.
- **② [OV3](lesson:ov-vocabulary), giữ token nào mà không mất phép sửa?** SparseOPD tính phép sửa trên cả từ vựng rồi mới chọn chỗ sửa mạnh. Khi hai bên khác tokenizer, một bài báo chỉ dạy ở những chỗ hai bên cắt chữ trùng nhau.
- **③ [OV4](lesson:ov-divergence), so bằng thước nào?** EOPD thêm forward KL ở chỗ teacher phân vân. DrOPD thêm nó ở chỗ hai bên lệch nhau nhiều; nó vặn thêm ②, vì chỉ so trên các token đứng đầu của hai bên gộp lại. O3PD chỉ dạy thứ tự các token đứng đầu của teacher.
- **④ [OV5](lesson:ov-teacher-fit) và [OV6](lesson:ov-teacher-pool), thầy nào?** Prep-OPD luyện teacher viết tiếp bài dở của student. MOPD-Router chia trọng số teacher ở từng token. Agentic-OPD lấy checkpoint cũ của chính lần chạy RL làm thầy; nó vặn thêm ①, vì chỉ dạy trên những câu student làm sai.
- **⑤ [OV7](lesson:ov-self-distill) và [OV8](lesson:ov-agents), cho thầy xem gì?** OPSD cho chính mô hình xem lời giải để tự dạy. BOPD dùng cách đó để tạo teacher, rồi dạy lại một student mới mà không cần lời giải nữa. State-OPD giấu phần suy nghĩ cũ của student khỏi teacher. HINT đưa một lời góp ý ngắn cho từng lượt.
- **⑥ [OV9](lesson:ov-rewards), hướng và độ lớn của điểm do ai quyết?** OPDVR dùng cổng như ở trên. Residual Advantage để bộ chấm định điểm cả câu, teacher chỉ chia lại giữa các token. SD-OPD không dùng bộ chấm: độ lớn lấy từ những gì student đã học được so với mô hình gốc của nó, teacher chỉ có quyền chặn.

## OV1.8 | Vặn ba núm thì khen ai?

DrOPD và Agentic-OPD không phải ngoại lệ. State-OPD vừa đổi $c_T$, vừa đổi chỗ lấy thêm câu trả lời. Prep-OPD vừa luyện teacher, vừa cho teacher viết hộ vài đoạn, nên nó vặn cả ④ lẫn ①.

Prep-OPD hơn OPD thường 8,28 điểm trung bình trên tám bộ đề toán, với teacher 4B và student 1,7B. Nhìn tên bài, ta dễ khen hết cho phần luyện teacher. Bảng tách của bài báo nói khác: riêng phần luyện teacher thêm 1,90 điểm, riêng phần viết hộ thêm 5,98 điểm. [OV5.8](lesson:ov-teacher-fit) đi qua từng ô.

Nói được câu đó là nhờ có đủ bốn ô, tức thiết kế hai nhân hai ở [CS1](lesson:cs-ablation-design). Vì vậy trước khi chép một công thức, hãy tìm bảng bật tắt từng núm. Không có thì ghi "chưa biết công của ai", và chạy thêm đúng ô còn thiếu.

[[40 code]]
.title OV1 · Vặn sáu núm trên ba token
.prompt Lab này tính lại mọi con số của bài từ ba dãy xác suất. Trước khi chạy, hãy tự tính điểm dạng B của "41" và đoán: dùng forward KL thì "30" được kéo mạnh hơn bao nhiêu lần so với reverse KL?
.explain Điểm của "41" là $-1{,}386$. Lực kéo "30" đi từ $0{,}110$ lên $0{,}250$, gấp khoảng 2,3 lần. Nhìn kỹ phần cuối: sau 5.000 bước, chỉ bản hai token không về được chỗ của teacher. Ba dãy xác suất là số tự đặt, không đo từ mô hình nào.
[[/]]

[[41 conceptlab]]
% model=kl_gradient id=clab-ov-map
.lens Đặt student ở $0{,}05$ và teacher ở $0{,}30$, như token "30" trong bài. So hai gradient rồi đẩy student về gần 0: chiều nào vẫn còn kéo?
[[/]]

[[42 summary]]
.items
- Dạng A cộng trên cả tập token, dạng B chỉ chấm token vừa viết. Trung bình của dạng B theo student đúng bằng dạng A đổi dấu.
- Sáu núm: tiền tố do ai viết, tập token, chiều của $D$, teacher nào, teacher thấy gì, và phần thưởng thật.
- Có núm chỉ đổi đường đi, có núm đổi luôn đích. Chỉ so hai token thì token thứ ba tụt từ 5% xuống 3,6% dù teacher muốn 30%.
- "On-policy" nói về người viết tiền tố. Nó không bắt buộc reverse KL, cũng không bắt buộc lấy mẫu một token.
- Khi một phương pháp vặn nhiều núm, chỉ bảng bật tắt đủ ô mới cho biết công thuộc về núm nào.
[[/]]

[[43 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[44 quiz]]
.qs
Q: Student cho token "41" xác suất $0{,}40$, teacher cho $0{,}10$. Student vừa viết "41". Điểm dạng B của token này là bao nhiêu?
A) $+1{,}386$, từ $\ln(0{,}40/0{,}10)$
*B) $-1{,}386$, từ $\ln(0{,}10/0{,}40)$
C) $-0{,}555$, từ $0{,}40\ln(0{,}10/0{,}40)$
D) $-0{,}300$, từ $0{,}10-0{,}40$
>A) Bạn đã đảo tử và mẫu. Teacher đứng trên, student đứng dưới, nên token teacher ít thích phải có điểm âm.
>C) Đó là phần của "41" trong dạng A, đổi dấu. Dạng B không nhân thêm $p$, vì việc student hay viết token nào đã nằm trong khâu lấy mẫu.
>D) Bạn lấy hiệu xác suất. Đó là lực kéo của forward KL lên logit, còn dạng B lấy hiệu của hai log.
E: Dạng B là log của teacher trừ log của student: $\ln0{,}25\approx-1{,}386$. Âm nghĩa là teacher muốn thấy token này ít hơn.
S: OV1.2

Q: Một phương pháp để student hiện tại viết câu, rồi tại mỗi chỗ tính forward KL trên cả từ vựng. Gọi nó là on-policy có đúng không?
A) Không, on-policy phải đi với reverse KL
B) Không, tính cả từ vựng là off-policy
C) Đúng, nhưng chỉ khi teacher cùng họ
*D) Đúng, vì student hiện tại viết câu
>A) Hai thứ này hay đi chung trong bản cài đặt phổ biến, nhưng chiều KL là núm ③, còn on-policy là núm ①.
>B) Tính trên bao nhiêu token là núm ②. Nó đổi nhiễu và bộ nhớ, không đổi việc ai đã viết câu.
>C) Teacher cùng họ hay khác họ là chuyện của núm ④. Chữ on-policy không hỏi gì về teacher.
E: On-policy chỉ nói về người viết tiền tố. Chiều KL và tập token là hai núm khác, chọn sao cũng không đổi câu trả lời này.
S: OV1.6

Q: Chỉ so hai token đứng đầu của student rồi chia lại cho đủ 1. Token thứ ba teacher cho 30%, student cho 5%. Học rất lâu ở chỗ này thì token ấy ra sao?
*A) Tụt nhẹ, còn dưới 5%
B) Tăng dần tới 30%
C) Giữ đúng mức 5%
D) Tụt hẳn về 0%
>B) Muốn tới 30% thì phải có lực kéo nó lên. Token này không có mặt trong phép so, nên teacher nghĩ gì về nó loss không hề biết.
>C) Logit của nó đứng yên thật, nhưng xác suất còn chia cho tổng. Hai token kia đổi thì tổng cũng đổi.
>D) Không có lực nào đẩy nó xuống mãi. Khi hai token kia đạt đúng tỉ số của teacher, mọi thứ dừng lại.
E: Nó không nhận lực nào, còn hai token kia chỉnh nhau làm mẫu số lớn lên một chút. Trong ví dụ của bài, nó dừng ở khoảng 3,6%.
S: OV1.5

Q: Cho teacher xem lời giải mẫu viết theo lối $30+21$. Điểm của token "51", vốn là đáp án đúng, đổi từ $+0{,}087$ thành $-0{,}788$. Cách hiểu nào hợp lý nhất?
A) Lời giải mẫu tính sai kết quả
B) Teacher phát hiện "51" là sai
*C) Teacher giờ thích lối viết khác
D) Teacher phân vân hơn lúc trước
>A) Lời giải vẫn ra 51, chỉ là đi qua $30+21$. Điểm đổi vì token đầu tiên của hai lối viết khác nhau.
>B) Teacher không chấm đúng sai. Nó chỉ cho biết ở chỗ này mình sẽ viết token nào với xác suất bao nhiêu.
>D) Ngược lại: nó dồn 70% vào "30", tức là chắc hơn trước. Phần của "51" giảm vì bị dồn chỗ.
E: Teacher dồn xác suất sang "30" vì lời giải viết như vậy, nên phần dành cho "51" giảm. Điểm âm ở đây nói về lối viết, chưa nói gì về đúng sai.
S: OV1.4

Q: Một bài báo vừa cho teacher viết hộ vài đoạn, vừa luyện teacher riêng, rồi báo hơn OPD thường 8 điểm. Cần thêm gì để biết phần luyện teacher đáng bao nhiêu?
A) Thêm nhiều bộ đề toán khó hơn
*B) Bản chỉ bật một trong hai núm
C) Thêm ba seed cho bản đầy đủ
D) Một teacher to gấp đôi để so
>A) Đề mới cho biết con số 8 có giữ được ở chỗ khác không. Nó vẫn là công chung của cả hai núm.
>C) Thêm seed làm con số 8 chắc hơn, nhưng cả ba lần chạy đều bật hai núm cùng lúc.
>D) Bạn vừa thêm một thứ thứ ba bị đổi. Giờ còn khó chia công hơn trước.
E: Phải có các ô chỉ khác nhau đúng một núm. Khi ấy hiệu của hai ô mới thuộc về riêng núm đó, trong hoàn cảnh của hai ô ấy.
S: OV1.8

Q: Hai kỹ sư cùng nói "tôi dùng top-2 KL" mà một người ra $0{,}507$, người kia ra $0{,}228$ trên cùng xác suất. Vì sao có thể như vậy?
A) Một người đã dùng nhầm chiều KL
B) Chỉ một người có lấy mẫu token
C) Có một người đã cộng sai số
*D) Họ xử lý phần bị cắt khác nhau
>A) Cả hai con số trong bài đều là reverse KL trên "51" và "41". Khác nhau nằm ở chỗ khác.
>B) Không ai lấy mẫu ở đây. Cả hai đều cộng trên cùng hai token với xác suất biết trước.
>C) Cả hai phép cộng đều đúng. Chúng là hai công thức khác nhau cùng mang một cái tên.
E: Cộng thẳng hai phần được $0{,}507$, chia lại cho đủ 1 rồi mới tính được $0{,}228$. Đó là hai loss khác nhau, nên phải viết hẳn công thức ra.
S: OV1.4

[[/]]
