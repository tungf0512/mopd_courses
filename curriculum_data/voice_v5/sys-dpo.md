@lesson sys-dpo | S6 | DPO: Direct Preference Optimization
@sig meaning.p.h3.mathdeep.anim.conceptlab.h3.p.mathdeep.viz.key.code.h3.gpulab.h3.ul.summary.reflist.h3.p.p.p.h3.p.reflist.p.p.reflist.p.reflist.p.quiz
@title
DPO: học thẳng từ các cặp so sánh
@short
DPO
@lede
RLHF kiểu cũ huấn luyện một mô hình phần thưởng, rồi dùng PPO để chạy theo nó. DPO hỏi một câu táo bạo: nếu chính mô hình ngôn ngữ đã giấu sẵn một phần thưởng bên trong, ta có cần hai bước ấy không?
@studio
- Kể lại cho một người mới vào nhóm: DPO bỏ được bước nào của RLHF, nhờ mẹo gì, và các số `rewards/chosen`, `rewards/rejected`, margin, accuracy trong log nói lên điều gì? Kèm một ví dụ có số và một chỗ người nghe dễ hiểu sai.
- Bắt đầu từ mục tiêu "phần thưởng trừ KL", tự dựng lại loss DPO từng bước. Ở mỗi bước, ghi rõ nó là định nghĩa, là suy luận cần điều kiện, hay là xấp xỉ khi dùng mạng nơ-ron.
- Bạn phải chọn giữa DPO, IPO, SimPO và KTO cho một dự án có ít GPU (xem lại P3, P4; FW3 ở phần sau có thêm công cụ). Hãy nêu chi phí của từng cách, dự đoán một con số bạn sẽ đo được, và cho biết kết quả nào sẽ chứng tỏ bạn đã chọn sai.
@body

[[0 meaning]]
.why DPO biến bài toán "tối ưu theo sở thích con người" thành một bài phân loại hai lớp trên các cặp câu trả lời, không cần mô hình phần thưởng riêng và không cần PPO trong vòng huấn luyện chuẩn. Bài này cho bạn cái nhìn toàn cảnh: mẹo toán học, loss, cách chạy thật, và những chỗ dễ vấp.
.learn
- Hiểu "phần thưởng ngầm" $\beta\log(\pi/\pi_{\text{ref}})$ mà DPO tối ưu.
- Chạy DPO với LoRA bằng TRL và đọc các chỉ số `rewards/chosen`, `rewards/rejected`, margin, accuracy.
- Nắm một câu cho mỗi họ hàng: IPO tối đa tỉ lệ thắng kỳ vọng, SimPO dùng điểm trung bình cộng biên, KTO học từ nhãn đơn.
- Nhận ra ba cái bẫy: câu được chọn cũng có thể khó sinh hơn, mô hình lợi dụng độ dài, và dữ liệu cố định không phủ hết.
.pre HF2 về Bradley–Terry, HF3 về phần thưởng trừ KL. DP1–DP5 có phần suy luận chi tiết của từng mảnh, bài này ghép chúng lại.
.next IP1–IP2 về IPO, SP1–SP2 về SimPO, KT1–KT2 về KTO; PO1 đặt cả bốn cạnh nhau để chọn; FW3 đọc mã nguồn.
[[/]]

RLHF thường được viết thành một câu gọn: tối đa hóa phần thưởng kỳ vọng trừ đi $\beta$ lần $\mathrm{KL}(\pi\,\|\,\pi_{\text{ref}})$, với $\beta>0$. Phần thưởng kéo mô hình về phía câu người ta thích, KL kéo nó về gần mô hình tham chiếu $\pi_{\text{ref}}$ (ở các bài DP ta gọi nó là $q$). KL ở đây là một khoản phạt, chưa phải hàng rào cứng: mô hình vẫn đi xa được nếu phần thưởng đủ lớn.

Cách quen thuộc để giải bài toán này là huấn luyện mô hình phần thưởng rồi chạy PPO. DPO đi đường tắt, và đường tắt ấy bắt đầu từ chỗ bài toán có sẵn lời giải viết ra được. HF3 và DP1 trình bày đầy đủ các điều kiện, cũng như điều gì mất đi khi chuyển sang mạng nơ-ron với dữ liệu hữu hạn.

## S6.1 | Lời giải viết sẵn của bài toán phần thưởng trừ KL

Giả sử có ai đó cho ta biết phần thưởng $r(x,y)$ của mọi câu trả lời, và ta được tự do chọn policy. Cách chia xác suất tốt nhất rất dễ hình dung: mỗi câu bắt đầu với xác suất cũ của nó, rồi được nhân thêm một hệ số tùy theo phần thưởng.

[[3 mathdeep]]
% công thức (giữ nguyên): \pi_r(y\mid x) = \dfrac{1}{Z(x)}\,\pi_{\text{ref}}(y\mid x)\,\exp\!\Big(\dfrac{1}{\beta}r(x,y)\Big)
.name Policy tối ưu khi biết trước phần thưởng
.read
- Z(x)=\sum_y \pi_{\text{ref}}(y\mid x)\exp(r(x,y)/\beta) :: Hằng số chuẩn hóa, để các xác suất cộng lại bằng 1. Nó là tổng trên mọi câu trả lời có thể có nên rất khó tính. Tin vui là ở bước sau nó sẽ tự triệt tiêu.
- \exp(r(x,y)/\beta) :: Hệ số thưởng: câu có phần thưởng cao được nhân lên. Nhưng nó nhân vào $\pi_{\text{ref}}$, nên câu mà mô hình tham chiếu gần như không bao giờ nói thì vẫn khó được chọn.
.whole Lấy mô hình tham chiếu, nhân mỗi câu với một hệ số tùy phần thưởng, rồi chuẩn hóa lại. Đó là policy tốt nhất nếu ta được chọn tự do trong mọi phân phối, với $\beta>0$ và mô hình tham chiếu cho xác suất dương ở những câu đang xét. Một mạng nơ-ron học từ dữ liệu hữu hạn thì chưa chắc tới được đó.
.intuition Bây giờ đọc công thức theo chiều ngược lại. Lấy log hai vế rồi chuyển vế, ta viết được phần thưởng theo chính policy: $r(x,y)=\beta\log\dfrac{\pi_r(y\mid x)}{\pi_{\text{ref}}(y\mid x)}+\beta\log Z(x)$. Nhìn xem mô hình nâng một câu lên bao nhiêu so với điểm xuất phát, ta đoán được nó đang được thưởng ra sao. Đó là ý của câu "language model is secretly a reward model" trong tên bài báo.
.origin DPO (Rafailov và cộng sự, 2023), Appendix A. Nhóm tác giả dùng lời giải này để viết phần thưởng theo policy và mô hình tham chiếu, từ đó suy ra loss mà không cần PPO trong vòng huấn luyện chuẩn. Xem HF3 để theo từng bước trên tập hữu hạn.
[[/]]

[[4 anim]]
% scene=prefloss id=anim-sys-dpo-1
.lens Quả bóng là độ chênh điểm của một cặp, lăn trên đường loss. Với DPO, nó có bao giờ dừng hẳn không?
[[/]]

[[5 conceptlab]]
% model=dpo id=sys-dpo-lab-1
.lens Đổi khoảng cách điểm của policy, của mô hình tham chiếu, rồi $\beta$. Hãy thử tìm hai cách khác nhau cho cùng một loss.
[[/]]

## S6.2 | Từ phần thưởng tới một bài phân loại

Ta đã viết được phần thưởng theo policy, nhưng còn vướng $\beta\log Z(x)$ không tính nổi. Mô hình Bradley–Terry gỡ được chỗ vướng này, vì nó chỉ quan tâm tới **hiệu** hai phần thưởng: xác suất người chấm thích câu thắng $y_w$ hơn câu thua $y_l$ là $\sigma(r_w-r_l)$. Hai câu trả lời cùng một prompt nên mang cùng một $\beta\log Z(x)$, và nó biến mất trong phép trừ.

Thứ còn lại chỉ gồm các log-xác suất mà ta tính được. Đặt chúng vào loss log-sigmoid, loss bạn đã dùng để huấn luyện mô hình phần thưởng ở HF2, là có DPO. Phép triệt tiêu này đòi hai câu phải chung prompt và được chấm theo cùng một cách, đúng những điều DP3 kiểm tra kỹ.

[[8 mathdeep]]
% công thức (giữ nguyên): \mathcal{L}_{\text{DPO}}(\theta) = -\mathbb{E}_{(x,y_w,y_l)}\Big[\log\sigma\Big(\beta\log\dfrac{\pi_\theta(y_w\mid x)}{\pi_{\text{ref}}(y_w\mid x)} - \beta\log\dfrac{\pi_\theta(y_l\mid x)}{\pi_{\text{ref}}(y_l\mid x)}\Big)\Big]
.name Loss của DPO
.read
- y_w,\;y_l :: Câu được chọn (win) và câu bị loại (lose) trong một cặp mà người chấm đã so.
- \beta\log(\pi_\theta/\pi_{\text{ref}}) :: Phần thưởng ngầm: mô hình đã nâng câu này lên bao nhiêu so với mô hình tham chiếu. Nó chỉ có nghĩa khi so hai câu với nhau, chưa phải điểm chất lượng hay độ đúng sai.
- \sigma(\cdot) :: Hàm sigmoid, biến hiệu phần thưởng thành xác suất "cặp này được xếp đúng thứ tự".
.whole Với mỗi cặp, tính hai phần thưởng ngầm, lấy hiệu, rồi phạt nếu câu được chọn chưa hơn đủ nhiều. Trong vòng huấn luyện này không có mô hình phần thưởng riêng, cũng không phải sinh câu mới. Bạn vẫn phải trả chi phí thu cặp, nhiều bước SGD và đánh giá.
.intuition Mỗi cặp cần bốn log-xác suất: hai mô hình chấm hai câu. Gradient muốn câu được chọn tăng *tương đối* so với câu bị loại, và hệ số sigmoid làm lực đẩy yếu dần khi cặp đã tách rõ. Vì chỉ có hiệu được nhìn tới, cả hai câu vẫn có thể cùng tụt xác suất mà loss giảm.
.origin Rafailov và cộng sự, mục 4, Eq.7 và phần gradient ngay sau đó. "Một giai đoạn" ở đây nghĩa là gộp hai bước của RLHF thành một mục tiêu, chứ vẫn cần nhiều bước tối ưu. DP1 và DP4 xem lại các giả định và chuyện dữ liệu không phủ hết.
[[/]]

[[9 viz]]
[[/]]

:::key DPO đứng ở đâu cạnh PPO, GRPO và OPD?
DPO chuẩn học từ một tập cặp cố định, không cần mô hình tự sinh câu trong lúc huấn luyện. Các cặp có thể do người chấm, do mô hình phần thưởng, hoặc do một bộ kiểm tra đúng sai tạo ra, nên DPO dùng được cả cho bài toán suy luận có đáp án.

Cái giá phải trả nằm ở dữ liệu: nó phủ tới đâu, nhãn đúng tới đâu, và còn giống những gì mô hình hiện tại hay viết hay không. Các phương pháp lặp hoặc trực tuyến sinh cặp mới rồi tối ưu tiếp, có thể vẫn bằng chính loss DPO. Vì vậy hãy tách hai câu hỏi: *dữ liệu đến từ đâu* và *loss là gì*.
:::

[[11 code]]
.title Tính loss DPO từ bốn log-xác suất
.prompt Bạn có log-xác suất của câu được chọn và câu bị loại, mỗi câu theo mô hình đang học và mô hình tham chiếu. Hãy viết hàm trả về margin và loss, sao cho không bị tràn số khi margin âm rất lớn. Thử với bốn số $-2;\ -3;\ -4;\ -2$ và $\beta=0{,}1$ (hai số đầu cho câu được chọn, hai số sau cho câu bị loại; trong mỗi cặp số, mô hình đang học đứng trước).
.explain Margin dương nghĩa là mô hình đang nghiêng về câu được chọn, xác suất dự đoán trên $0{,}5$ và loss dưới $\ln2$. Lực đẩy theo khoảng cách log-xác suất là $\beta\sigma(-m)$: cặp càng xếp sai, lực càng gần $\beta$. Lực này đẩy *hiệu* tăng lên; xác suất của riêng câu được chọn có tăng hay không thì phải xem DP2.
[[/]]

## S6.3 | Tự chạy DPO trên GPU

[[13 gpulab]]
.goal Huấn luyện Qwen2.5-0.5B-Instruct bằng DPO với một adapter LoRA mới. Vì adapter là mới, chỉ cần tắt nó đi là có lại mô hình tham chiếu, khỏi giữ thêm một bản sao. Nếu bạn xuất phát từ một adapter SFT có sẵn thì phải chọn nhánh khác, như DP3 đã giải thích. Mã được viết theo phiên bản TRL đã ghim nhưng chưa được chạy trên GPU, cũng chưa kiểm tra đủ độ tương thích giữa các thư viện.
.expect Ở bước đầu, mô hình đang học trùng với mô hình tham chiếu, nên margin bằng 0 và loss bằng $\ln2$. Độ chính xác lúc này có thể hiện là 0 vì mọi cặp đều hòa, dù xác suất dự đoán là $0{,}5$. Đường học, bộ nhớ và tốc độ thì bạn phải tự đo, vì mã chưa được chạy. Khi xong, hãy đánh giá trên cặp giữ riêng, đọc câu mô hình sinh ra, và kiểm tra các kỹ năng cũ.
.map
- S6.2 · Dữ liệu :: `trl-lib/ultrafeedback_binarized` có ba cột `prompt`, `chosen`, `rejected`, đúng dạng cặp so sánh của mô hình Bradley–Terry (Bài B6).
- S6.1 · β :: $\beta$ cân giữa phần thưởng và KL trong lời giải lý tưởng. Trong gradient nó xuất hiện ở hai chỗ, $\beta\sigma(-\beta\delta)$ với $\delta$ là khoảng cách log-ratio, nên $\beta$ lớn hơn không có nghĩa là mọi gradient đều nhỏ đi hay mô hình được giữ chặt trong một bán kính KL. DP1 và DP2 tách hai vai trò này.
- B4/DP3 · Reference qua adapter có điều kiện :: Adapter mới trên phần nền đã chọn thì tắt adapter là có mô hình tham chiếu. Khi huấn luyện tiếp một adapter có sẵn, phiên bản được ghim giữ riêng một bản tham chiếu và có nhánh dự phòng tùy phiên bản. Hãy kiểm tra xem bạn có thật sự nhận lại đúng mô hình SFT mình muốn không.
- S6.4 · Đọc log :: Phần thưởng ngầm và margin được tính từ điểm của hai mô hình. `rewards/accuracies` đếm cặp có `chosen_reward > rejected_reward`, ca hòa không được tính là thắng. Con số này nói về cặp có sẵn, chưa nói câu mô hình sinh ra được người ta thích hơn; DP5 tách các tầng đánh giá.
[[/]]

## S6.4 | Những cái bẫy, và bốn người họ hàng

Chạy xong, bạn sẽ có vài đường cong trông rất đẹp. Phần lớn bất ngờ sau đó đến từ ba chuyện mà các đường cong ấy không kể.

- **Câu được chọn cũng có thể khó sinh hơn.** Loss chỉ giữ hiệu so với mô hình tham chiếu, nên cả hai câu cùng tụt mà loss vẫn giảm. DP4 dựng hai phân phối có cùng loss trên cặp mà phần xác suất dành cho câu chưa thấy khác hẳn nhau. Trong lần chạy của bạn có xảy ra không thì phải vẽ ra mới biết.
- **Độ dài có thể thành đường tắt.** Nếu câu được chọn thường dài hơn, mô hình có thể học "viết dài" thay vì "viết hay". Hãy so kết quả theo nhóm độ dài.
- **Dữ liệu cố định cũ dần.** Mô hình thay đổi còn cặp thì không. Có thể sinh và chấm cặp mới rồi huấn luyện tiếp, nhưng lợi ích phải cân với chi phí và chất lượng nhãn.

Các phương pháp họ hàng vẫn đi theo khung vừa rồi: chấm điểm mỗi câu, so với một thứ gì đó, rồi đưa phần chênh qua một hàm loss. Mỗi cái thay một mảnh trong khung ấy:

- **IPO** tối đa tỉ lệ thắng kỳ vọng trước một phân phối đối thủ $\mu$, vẫn giữ KL tới $q$. Khi học từ cặp, nó thành loss bình phương với mức đích $1/(2\tau)$ cho khoảng cách. IP1 và IP2 suy ra điều này và chỉ rõ mức đích hữu hạn chưa ngăn được mọi kiểu quá khớp.
- **SimPO** bỏ mô hình tham chiếu, dùng điểm trung bình mỗi token rồi trừ một biên $\gamma$. Đạt biên rồi nó vẫn đẩy tiếp, và chia cho độ dài sinh ra vài hệ quả riêng. SP1 và SP2 tính kỹ.
- **KTO** học từ từng câu có nhãn "nên" hoặc "không nên", vẫn cần mô hình tham chiếu $q$, và so mỗi câu với một điểm mốc. Câu thắng trong một cặp chưa chắc là câu "nên". KT1 và KT2 giải thích, kèm chuyện điểm mốc thực tế chỉ là một ước lượng lệch của KL.

[[16 summary]]
.items
- DPO tối ưu hiệu phần thưởng ngầm $\beta\log(\pi/\pi_{\text{ref}})$ giữa hai câu, nên xác suất của câu được chọn vẫn có thể giảm.
- Mô hình tham chiếu là một phần của bài toán: phải biết rõ trọng số, adapter và cách chấm điểm của nó, nhất là khi dùng mẹo tắt adapter hoặc dùng cache.
- IPO, SimPO và KTO thay đổi mục tiêu, cách tính điểm hoặc loại nhãn. Hãy chọn theo dữ liệu bạn có.
- DPO chuẩn học trên tập cặp cố định. Thu cặp mới theo vòng lặp có thể giúp phủ tốt hơn, đổi lại là thêm công gán nhãn và chi phí.
[[/]]

[[17 reflist]]
[[/]]

## S6.5 | Tính một loss DPO bằng tay

Muốn biết mình có đọc đúng log hay không, cách nhanh nhất là tự tính một dòng log trên giấy. Câu được chọn có log-xác suất $-2$ theo mô hình đang học và $-3$ theo mô hình tham chiếu. Câu bị loại có $-4$ và $-2$. Lấy $\beta=0{,}1$.

Phần thưởng ngầm của câu được chọn là $0{,}1\times(-2+3)=0{,}1$. Của câu bị loại là $0{,}1\times(-4+2)=-0{,}2$. Trong log, hai số này chính là `rewards/chosen` và `rewards/rejected`. Margin bằng $0{,}1-(-0{,}2)=0{,}3$, và loss là $\log(1+e^{-0{,}3})\approx0{,}554$. So với $\ln2\approx0{,}693$ khi margin bằng 0, mô hình đã nghiêng đúng hướng. Khi viết mã, hãy dùng `logaddexp` hoặc `logsigmoid` để không tràn số nếu margin âm rất lớn.

Bốn con số trên là log-xác suất của **cả câu trả lời**: tổng qua các token sau khi dịch chuỗi đích đúng một vị trí, đã che prompt và phần đệm. Mô hình tham chiếu phải chấm cùng văn bản, cùng tokenizer, cùng chat template.

Giờ thử tự kiểm tra. Hãy sửa bốn con số sao cho cả hai câu đều giảm log-xác suất theo mô hình đang học, nhưng câu bị loại giảm nhiều hơn. Margin tăng hay giảm? Nếu chỉ nhìn margin, bạn có nhận ra câu được chọn vừa khó sinh hơn không? Đó là lý do ta cần đánh giá thêm bên ngoài loss. Cách dùng cụ thể có trong [tài liệu DPO Trainer của TRL](https://huggingface.co/docs/trl/dpo_trainer).

## S6.6 | Học cùng video của Nathan Lambert

Nghe một người khác kể lại cùng câu chuyện là cách tốt để biết mình hiểu tới đâu. Trước khi bấm xem, hãy tự trả lời câu này ra giấy: mô hình tham chiếu và $\beta$ xuất hiện từ mục tiêu nào? Xem xong, so lại với câu trả lời của bạn và với các công thức ở trên.

[[24 reflist]]
[[/]]

Trong lúc xem, hãy để ý từng chỗ diễn giả dùng một giả định: phần thưởng cho trước, mọi phân phối đều được phép, hai câu chung một prompt. Chỗ nào không còn đúng khi ta huấn luyện một mạng nơ-ron trên số cặp hữu hạn?

Hai bài bạn đã học giúp trả lời: [HF3](lesson:hf-objective) nêu đủ điều kiện của lời giải lý tưởng, còn [HF5](lesson:hf-selection) tách loss DPO khỏi chuyện dữ liệu cố định, lặp nhiều vòng hay chọn câu tốt nhất trong $N$ câu.

[[27 reflist]]
[[/]]

Nếu có chỗ nào trong bài còn lơ mơ, bạn biết nên quay lại đâu. [DP1](lesson:dpo-objective) suy ra loss từng bước. [DP2](lesson:dpo-gradients) trả lời "cặp nào bị đẩy mạnh". [DP3](lesson:dpo-contracts) dựng bốn log-xác suất từ token. [DP4](lesson:dpo-coverage) chỉ ra điều dữ liệu không nói, và [DP5](lesson:dpo-noise-evaluation) bàn về nhãn bất đồng cùng cách đánh giá.

[[29 reflist]]
[[/]]

Còn nếu một trong các họ hàng khiến bạn tò mò, mỗi phương pháp có hai bài riêng: IPO ở [IP1](lesson:ipo-objective) và [IP2](lesson:ipo-estimation), SimPO ở [SP1](lesson:simpo-objective) và [SP2](lesson:simpo-contracts), KTO ở [KT1](lesson:kto-objective) và [KT2](lesson:kto-reference).

[[31 quiz]]
.qs
Q: Trong log DPO, `rewards/chosen` và `rewards/rejected` cùng giảm, mà loss vẫn giảm đều. Cách hiểu nào hợp lý nhất?
A) Mã đã tính ngược dấu của phần thưởng ngầm
*B) Câu bị loại đang tụt nhanh hơn câu được chọn
C) $\beta$ quá lớn nên đã kéo mọi phần thưởng xuống thấp
D) Nhãn được chọn và bị loại đã đảo cho nhau
>A) Hai phần thưởng cùng giảm nghe như lỗi dấu. Nhưng loss không đọc từng số, nó chỉ đọc khoảng cách giữa hai số, nên cả hai cùng tụt vẫn là chuyện bình thường.
>C) $\beta$ chỉ phóng to hay thu nhỏ log-tỉ số. Phần thưởng ngầm đi xuống là vì xác suất của câu tụt so với mô hình tham chiếu.
>D) Nếu nhãn bị đảo, log vẫn trông y như một lần chạy bình thường, vì mô hình chỉ học theo nhãn đảo ấy. Hai con số trong đề không tố cáo được lỗi này.
E: Loss chỉ nhìn hiệu hai phần thưởng, nên câu bị loại tụt mạnh hơn là đủ. Xác suất rời khỏi cả hai câu có thể chảy sang câu không có trong dữ liệu; DP4 có ví dụ tính tay. Muốn biết điều đó tốt hay xấu thì phải xem câu mô hình sinh ra.
S: S6.4

Q: SimPO khác DPO chuẩn ở những điểm nào?
A) Giữ mô hình tham chiếu, đổi sang loss bình phương có đích
*B) Bỏ mô hình tham chiếu, lấy điểm trung bình token, thêm biên
C) Giữ mô hình tham chiếu, học từ nhãn riêng của từng câu
D) Bỏ mô hình tham chiếu, giữ điểm tổng của cả câu, thêm biên
>A) Bạn đang tả IPO: vẫn giữ mô hình tham chiếu, và kéo khoảng cách tới một mức đích bằng loss bình phương.
>C) Học từ nhãn "nên" hay "không nên" của từng câu là cách của KTO. SimPO vẫn học từ cặp.
>D) Bạn đúng ở hai điểm: bỏ tham chiếu và có biên. Còn điểm của câu thì SimPO chia đều cho số token, không dùng tổng.
E: SimPO chấm bằng log-xác suất trung bình mỗi token rồi trừ biên $\gamma$ vào hiệu hai câu. Loss bình phương có mức đích là của IPO, nhãn riêng từng câu là của KTO. Lấy trung bình thay cho tổng cũng chưa loại hết thiên lệch theo độ dài.
S: S6.4

Q: So với RLHF dùng PPO, vòng huấn luyện DPO chuẩn bỏ được bước nào?
A) Thu các cặp so sánh có nhãn sở thích
*B) Học mô hình phần thưởng rồi chạy PPO
C) Chấm từng câu bằng mô hình tham chiếu
D) Giữ policy ở gần mô hình tham chiếu
>A) Không có cặp nào thì DPO không có gì để học. Thứ được bỏ là bước nằm giữa dữ liệu và policy.
>C) Mỗi cặp vẫn cần bốn log-xác suất, và hai trong số đó do mô hình tham chiếu chấm.
>D) Phần neo vẫn còn, chỉ đổi chỗ: nó nằm trong tỉ số $\pi_\theta/\pi_{\text{ref}}$ và hệ số $\beta$ của loss.
E: DPO gộp hai giai đoạn thành một loss trên cặp. Dữ liệu sở thích vẫn phải thu. Mô hình tham chiếu cũng vẫn nằm trong loss qua $\beta\log(\pi_\theta/\pi_{\text{ref}})$, nên phần neo của KL không mất đi.
S: S6.2

Q: Vì sao hằng số chuẩn hóa $Z(x)$ biến mất khỏi loss DPO?
A) Vì mô hình tham chiếu đã ước lượng sẵn $Z(x)$
*B) Vì hai câu chung prompt nên phép trừ khử nó
C) Vì nó rất nhỏ nên được bỏ như một xấp xỉ
D) Vì nó không chứa $\theta$ nên đạo hàm bằng 0
>A) $Z(x)$ là tổng trên mọi câu trả lời có thể có, không ai ước lượng sẵn nó cả. Mô hình tham chiếu chỉ cho xác suất của từng câu.
>C) Loss DPO không xấp xỉ gì ở bước này. $Z(x)$ có thể lớn hay nhỏ tùy thang phần thưởng, và nó vẫn biến mất trọn vẹn.
>D) Bạn đang nghĩ tới một hằng số đứng ngoài loss. $\log Z(x)$ thì nằm trong sigmoid, nên nếu không bị trừ hết, nó sẽ làm đổi độ mạnh của gradient.
E: Bradley–Terry chỉ dùng hiệu hai phần thưởng, nên phần $\beta\log Z(x)$ cộng chung cho cả hai câu bị khử chính xác. Lý do "đạo hàm bằng 0" không đủ: số hạng này nằm bên trong hàm sigmoid, nếu còn sót lại thì nó vẫn làm đổi gradient.
S: S6.2

Q: Một câu trả lời có log-xác suất $-5$ theo mô hình đang học và $-8$ theo mô hình tham chiếu, $\beta=0{,}1$. Phần thưởng ngầm của nó là bao nhiêu?
A) $-0{,}3$
*B) $0{,}3$
C) $3$
D) $-0{,}5$
>A) Bạn đã lấy tham chiếu trừ mô hình đang học. Log-xác suất $-5$ cao hơn $-8$, tức câu này đã được nâng lên, nên kết quả phải dương.
>C) Hiệu hai log-xác suất đúng là $3$. Bạn còn quên nhân với $\beta=0{,}1$.
>D) Bạn mới nhân $\beta$ với $-5$. Phần thưởng ngầm đo mức thay đổi so với mô hình tham chiếu, nên phải trừ $-8$ trước.
E: $0{,}1\times(-5-(-8))=0{,}3$: mô hình đang học đã nâng câu này lên so với tham chiếu. Ra $-0{,}5$ là quên mất mô hình tham chiếu, ra $3$ là quên $\beta$. Con số này dùng để so hai câu, chưa phải thước đo chất lượng.
S: S6.5
[[/]]
