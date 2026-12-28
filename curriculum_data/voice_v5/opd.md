@lesson opd | 3 | Từ GRPO đến On-Policy Distillation
@sig frameworkmap.meaning.p.h3.mathdeep.p.fig.anim.conceptlab.h3.p.p.analogy.h3.p.cards2.key.code.viz.h3.mathdeep.code.h3.p.h3.p.h3.ul.h3.p.summary.reflist.h3.p.reflist.p.p.h3.p.reflist.p.h3.p.p.p.h3.p.p.p.quiz
@title
Từ GRPO tới on-policy distillation: đổi người chấm điểm
@short
Từ GRPO tới OPD
@lede
Với GRPO, mô hình viết cả bài rồi mới nhận một điểm. Nếu có một người thầy ngồi cạnh, chấm từng chữ ngay trên bài của chính bạn thì sao? Đó là ý tưởng của on-policy distillation, và nó dùng lại được rất nhiều thứ bạn đã học.
@studio
- Giải thích cho một bạn mới học: vì sao phải để student tự viết trước rồi teacher mới chấm? Nếu teacher viết mẫu cho student chép thì thiếu điều gì?
- Từ một tiền tố cố định, tự suy ra hệ số $\log\pi_T-\log\pi_S$. Rồi giải thích vì sao khi tính KL trên cả câu, mỗi token còn phải chịu trách nhiệm cho những gì xảy ra phía sau nó.
- So sánh ba cách dạy: DAgger, OPD với reverse KL, và forward KL trên tiền tố do student viết. Với mỗi cách, ai sinh ra trạng thái, ai cho trọng số các token?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why GRPO cần nhiều câu trả lời cho cùng một đề để biết câu nào hơn. OPD thay điểm số ấy bằng ý kiến của teacher tại từng token, trên chính câu student vừa viết. Bài này giúp bạn thấy phần nào của bộ máy RL được giữ lại, phần nào phải làm mới, và một tín hiệu như vậy đi được tới đâu.
.learn
- Chứng minh hệ số log-tỉ số cho đúng gradient của reverse KL tại một tiền tố cố định, và biết vì sao KL trên cả câu cần thêm reward-to-go.
- Giải thích vì sao một câu trả lời mỗi đề ($G=1$) đã đủ để tính tín hiệu, và vì sao "tính được" chưa có nghĩa là "chính xác" hay "nhanh nhất".
- Tự tính hệ số cho từng token từ xác suất của teacher và student.
- Nắm các điều kiện khi triển khai (token phải khớp nhau, chi phí teacher) và giới hạn lớn nhất: student học cả lỗi của teacher.
.pre Bài 2 (GRPO) về mốc của nhóm, KD2 về gradient từ token lấy mẫu, F2 về KL, F3 và R3 về policy gradient, F8.3 về exposure bias.
.next OD1–OD3 đi sâu vào gradient trên cả câu, cách thu trạng thái và cách hỏi teacher. Chương 4–6 bàn về chiều KL, trường hợp hai bên không khớp và nhiều teacher. OV1 vẽ bản đồ các biến thể.
[[/]]

Ở bài 2, GRPO cho mô hình viết nhiều câu trả lời cho cùng một đề, chấm từng câu, rồi lấy trung bình nhóm làm mốc: câu nào trên mốc thì được đẩy lên. Cách đó chạy tốt, nhưng cả câu dài chỉ nhận một con số. Đoạn nào hay, đoạn nào hỏng, mô hình phải tự mò.

Giờ giả sử ta có một mô hình mạnh hơn làm teacher. Student vẫn tự viết, nhưng sau đó teacher đọc lại và cho biết: tại đúng chỗ này, tôi sẽ chọn token ấy với xác suất bao nhiêu? So hai xác suất, ta có tín hiệu riêng cho từng token. Đưa tín hiệu ấy vào đúng chỗ GRPO vẫn dùng cho điểm số, ta được một biến thể của **on-policy distillation** (OPD).

OPD là tên của cả một họ phương pháp. GKD cho phép chọn nhiều loại divergence, MiniLLM tính gradient trên cả câu với vài kỹ thuật giảm nhiễu riêng. Ta bắt đầu từ biến thể gần GRPO nhất, vì nó dễ thấy nhất.

## 3.1 | Thay điểm số bằng ý kiến của teacher

Student viết token $y_{i,t}$. Ta lấy log-xác suất teacher cho token đó, trừ đi log-xác suất student đã cho. Hiệu ấy chính là tín hiệu học.

[[4 mathdeep]]
.name Hệ số log-tỉ số tại từng token
.read
- \hat{A}_{i,t} :: Tín hiệu tại token $t$ của câu $i$. Nó nằm vào chỗ mà GRPO đặt advantage. Khi cài đặt, hãy ghi rõ student ở đây là phiên bản nào và bao lâu thì cập nhật lại.
- \pi_{\text{teacher}} :: Xác suất teacher cho đúng token mà student vừa viết, sau đúng đoạn mở đầu đó.
- \pi_{\text{student}} :: Xác suất student cho cùng token ấy.
- \log(\cdot/\cdot) :: Dương khi teacher thích token này hơn student, âm khi ngược lại. Nó so hai ý kiến với nhau, chưa cho biết token đúng hay sai.
- \operatorname{sg}[\cdot] :: Stop-gradient: coi cả hệ số là một con số cố định. Ta chặn gradient ở cả teacher lẫn phần log-xác suất student nằm bên trong hệ số.
.whole Tại token student đã chọn, teacher đồng ý hơn hay kém student bao nhiêu? Một hệ số chỉ nói về một lần chọn. Lấy trung bình theo đúng xác suất của student, tại một tiền tố cố định, ta được $-\mathrm{KL}(\text{student}\,\|\,\text{teacher})$.
.intuition Hãy nghĩ tới thầy giáo cầm bút đỏ đi dọc bài làm: chỗ này nên mạnh dạn hơn, chỗ kia nên bớt lại. Mức mạnh yếu nằm ở độ lớn, còn hướng nằm ở dấu.
.origin Thinking Machines Lab trình bày một bản cài đặt lấy mẫu theo token như thế này. GKD và MiniLLM chọn khác về divergence, cách lấy mẫu và gradient.
[[/]]

Dấu của hệ số có nghĩa gì khi học? Xét riêng một token và một bước rất nhỏ: hệ số dương thì đẩy log-xác suất của token đó lên, âm thì đẩy xuống. Nhưng mô hình không học từng token riêng lẻ. Gradient từ các vị trí khác, clipping, tham số dùng chung và optimizer đều góp phần, nên sau cả bước cập nhật, xác suất của một token cụ thể có thể đi khác với dấu của nó.

[[6 fig]]
[[/]]

[[7 anim]]
% scene=opdloop id=anim-opd-1
.lens Cho student tự viết, rồi đổi sang câu mẫu của teacher. Khoảng cách lớn giữa hai bên nằm ở đâu trong mỗi trường hợp?
[[/]]

[[8 conceptlab]]
% model=kl_gradient id=opd-lab-1
.lens Giữ teacher và student cố định, so hai chiều KL. Giá trị loss khác nhau bao nhiêu, và gradient theo logit của student khác nhau bao nhiêu?
[[/]]

## 3.2 | Vì sao gọi là "on-policy", và vì sao một câu là đủ?

"On-policy" nói về nguồn dữ liệu: câu được chấm do chính student hiện tại viết ra, và teacher chấm trên những đoạn mở đầu ấy. Nếu bạn lấy mẫu bằng top-p, trộn teacher vào lúc sinh, hay cho teacher viết tiếp một đoạn, phân phối sinh câu đã khác đi và cần được ghi lại. Một batch dùng đi dùng lại nhiều lần cũng cũ dần, vì student đã thay đổi còn dữ liệu thì chưa.

Còn chuyện số câu mỗi đề? GRPO cần cả nhóm vì điểm số chỉ có nghĩa khi so với trung bình nhóm. Ở đây teacher đã cho sẵn mốc so sánh tại từng token, nên **một câu mỗi đề** ($G=1$) là hợp lệ. Dùng một hay nhiều câu để chạy nhanh nhất lại là câu hỏi khác, còn tùy cách gom batch, giá của teacher và số đề bạn có.

:::analogy Học lái xe
Xem băng ghi hình tay lái giỏi, bạn chỉ thấy những tình huống mà người giỏi rơi vào. Họ không bao giờ lệch bánh ra lề, nên bạn chẳng biết phải làm gì khi mình lệch. Có thầy ngồi cạnh thì khác: bạn lệch ở đâu, thầy chỉ ở đó, dù có những cú lệch mà thầy cũng chịu. Hình ảnh này nói về **tình huống do ai tạo ra**, còn dùng chiều KL nào là một lựa chọn khác.
:::

## 3.3 | Hai câu hỏi thường bị gộp làm một

Người ta hay nói "on-policy thì dùng reverse KL, off-policy thì dùng forward KL". Thật ra ở đây có hai câu hỏi độc lập. Câu thứ nhất: đoạn mở đầu do ai viết, student, teacher hay một tập dữ liệu có sẵn? Câu thứ hai: tại mỗi đoạn, ta dùng loss nào để so hai phân phối? Bạn có thể ghép hai câu trả lời theo nhiều cách.

[[15 cards2]]
.cards
- Student tự viết (OPD) :: Teacher chấm dọc theo câu của student, nên việc học diễn ra đúng trên những gì student hay viết. Biến thể trong bài dùng **reverse KL**. GKD còn dùng forward KL hoặc JSD trên cùng loại tiền tố này.
- Teacher hoặc tập dữ liệu viết (distillation off-policy) :: Student học trên những câu đã có sẵn. Cách quen thuộc là bắt chước cả câu bằng cross-entropy, nhưng nếu có thêm điểm của teacher thì vẫn dùng được loss khác. Nguồn câu không quyết định chiều KL.
[[/]]

:::key Giữ lại được gì từ bộ máy GRPO?
Phần sinh câu, cập nhật actor, gom batch và chạy phân tán có thể dùng lại. Phần phải làm mới là chấm điểm bằng teacher, căn đúng vị trí token, lưu phiên bản và cache, rồi chọn cách ước lượng và lấy trung bình. Đừng để tên biến `advantage` đánh lừa: cùng nằm trong một tensor, nhưng hai mục tiêu có thể rất khác nhau.
:::

Phần chính viết thành mã chỉ có một phép trừ.

[[17 code]]
.title Hệ số OPD cho từng token
.prompt Bạn có log-xác suất của teacher (`logp_teacher`) và của student (`logp_student`) trên cùng ba token mà student vừa viết. Hãy tính $\operatorname{sg}[\log(\pi_{\text{teacher}}/\pi_{\text{student}})]$ cho từng token, nhớ ngắt gradient. Trước khi chạy, đoán xem token nào bị kéo xuống.
.explain Token 0 và 2 được teacher cho điểm cao hơn nên hệ số dương. Token 1 student khá tự tin còn teacher thì không, nên hệ số âm. `.detach()` bọc cả hệ số. Gradient sẽ đi qua một log-xác suất khác, phần nhân với hệ số này trong loss.
[[/]]

[[18 viz]]
[[/]]

## 3.4 | Vì sao phép trừ ấy lại đúng là gradient của KL?

Tới giờ hệ số log-tỉ số nghe hợp lý, nhưng hợp lý chưa phải là lý do. Nếu cứ nhân nó với gradient log-xác suất rồi cập nhật, mô hình đang tối ưu cái gì? Câu trả lời là âm của reverse KL. KD2 đã thấy điều này khi xuất phát từ KL. Giờ ta nhìn nó như một công thức policy gradient.

[[20 mathdeep]]
.name Gradient của reverse KL viết dưới dạng policy gradient
.read
- \mathbb{E}_{y\sim\pi_\theta} :: Trung bình trên những gì student sinh ra. $y$ có thể là một token tại tiền tố cố định, hoặc là cả câu.
- \log\pi_T-\log\pi_\theta :: Giữ vai "phần thưởng" của mẫu $y$: dương khi teacher đánh giá $y$ cao hơn student.
- \nabla\log\pi_\theta :: Hướng làm tăng xác suất của $y$, giống hệt trong mọi công thức policy gradient.
.whole Lấy đạo hàm của kỳ vọng, ta được hai phần. Phần đạo hàm nằm trong log của student có trung bình bằng 0, vì tổng xác suất luôn bằng 1. Còn lại phần thưởng nhân với score, tức $\nabla\log\pi_\theta$. Nếu $y$ là cả câu, phần thưởng là log-tỉ số của cả câu. Công thức cần teacher cố định và mọi token student có thể sinh đều được teacher cho xác suất dương.
.intuition Với cả câu, mỗi token nhận phần thưởng tính từ nó trở về sau (reward-to-go), vì chọn nó làm thay đổi những gì student gặp tiếp theo. Nhiều bản cài đặt chỉ dùng log-tỉ số của chính token đó. Cách này sửa cách chọn tại chỗ, nhưng bỏ qua ảnh hưởng lên các tiền tố phía sau. MR2 và KD2 nói kỹ hơn.
.origin Đây là đẳng thức score-function quen thuộc của REINFORCE. GKD dùng loss tại từng tiền tố và ngắt gradient qua phần lấy mẫu. MiniLLM làm việc với reverse KL cả câu và tách nó thành phần một bước và phần dài hạn.
[[/]]

Tin công thức là một chuyện, thấy hai con số khớp nhau vẫn thích hơn. Đoạn mã sau tính gradient theo hai con đường độc lập.

[[21 code]]
.title Hai con đường tới cùng một gradient
.prompt Cho teacher cố định trên 4 token và một student softmax. Hãy tính gradient của $-D_{KL}(S\Vert T)$ theo logit bằng sai phân hữu hạn. Sau đó lấy 400.000 mẫu từ student và tính trung bình của $(\log T-\log S)\cdot\nabla\log S$. Hai kết quả gần nhau tới đâu?
.explain Tại một tiền tố cố định, và khi mẫu lấy đúng từ student, trung bình của ước lượng bằng gradient thật. Với số mẫu hữu hạn thì hai bên chỉ gần nhau, lệch chút ít do ngẫu nhiên. Ví dụ dừng ở một token, nên chưa có phần ảnh hưởng lên các tiền tố phía sau. Phần đó nằm ở KD2 và MR2.
[[/]]

## 3.5 | Nhiều tín hiệu hơn, nhưng tín hiệu nói điều gì?

Một phần thưởng đúng/sai cho cả câu chỉ có hai giá trị. Teacher thì cho một con số ở mỗi token. Tín hiệu dày hơn hẳn, và nó chỉ thẳng vào vị trí. Tín hiệu có tốt hay không lại tùy teacher có hiểu đoạn student vừa viết không.

Cũng đừng nghĩ rằng phần thưởng cả câu buộc phải có nhiều câu mỗi đề. REINFORCE hay critic vẫn học được từ một câu. Điểm khác biệt là OPD không cần nhóm để tính ra $\log\pi_T-\log\pi_S$. Nhiễu, độ phủ và tốc độ thì vẫn phải đo.

Có một cái bẫy riêng của tín hiệu dày. Giả sử student chọn sai phương pháp ngay từ dòng đầu. Sau dòng ấy, teacher vẫn chấm token kế tiếp, và có thể cho điểm cao cho việc viết tiếp thật trôi chảy theo hướng sai. Từng chữ được khen, cả bài vẫn hỏng.

## 3.6 | Tính tay một lần

Lấy ngay con số trong đoạn mã trên. Tại một tiền tố, teacher cho bốn token xác suất $q=(0{,}50;\,0{,}30;\,0{,}15;\,0{,}05)$, còn student cho $p\approx(0{,}247;\,0{,}368;\,0{,}183;\,0{,}202)$.

Student lấy trúng token đầu: hệ số là $\ln(0{,}50/0{,}247)\approx+0{,}71$, teacher muốn thấy token này nhiều hơn. Student lấy trúng token cuối: hệ số là $\ln(0{,}05/0{,}202)\approx-1{,}40$, teacher muốn bớt đi, và ý kiến còn mạnh hơn.

Như đã nói ở 3.1, $0{,}71$ và $-1{,}40$ mới là lực đẩy. Xác suất hai token đổi thật bao nhiêu còn tùy phần còn lại của batch và optimizer.

## 3.7 | Bốn quyết định khi đem ra chạy thật

Trên giấy chỉ có một phép trừ. Khi cài đặt, bạn sẽ phải trả lời bốn câu hỏi:

- **Hai bên có nói về cùng một token không?** Phép trừ chỉ có nghĩa khi teacher và student chấm cùng một token, sau cùng một ngữ cảnh. Chung tokenizer là dễ nhất. Khác tokenizer thì phải căn chỉnh lại hoặc đổi sang mục tiêu cho cả câu, vì cùng một ID có thể là hai chữ khác nhau.
- **Teacher tốn bao nhiêu?** Teacher không phải viết lại câu, chỉ cần một lượt forward để chấm nhiều vị trí. Chi phí thật còn tùy cỡ mô hình, độ dài câu, bộ nhớ và hạ tầng, nên không có tỉ lệ tiết kiệm nào dùng chung được. API chỉ trả một con số cho mỗi token cũng không có nghĩa là bên trong chỉ tính một logit.
- **Chỉ dùng log-tỉ số của chính token đó, hay cộng cả phía sau?** Gradient chính xác của KL cả câu có cộng các log-tỉ số ở những token sau, giống reward-to-go ở Bài R3.5. Nhiều bản cài đặt bỏ phần này cho đơn giản và ít nhiễu. Đó là một lựa chọn thiết kế, và OD1 sẽ tính xem nó bỏ lại bao nhiêu.
- **Một token, cả từ điển, hay một phần?** Cộng trên cả từ điển loại bỏ độ nhiễu do lấy mẫu token tại mỗi tiền tố. Nó không chữa được dữ liệu cũ hay sai lệch do cắt bớt từ điển. Nếu dùng loss thưa, hãy ghi đúng công thức, ví dụ phương trình (5) của bài báo MOPD có thêm các số hạng $-p+q$.

## 3.8 | Giống thầy chưa phải là làm đúng

Hãy đọc lại mục tiêu: student được thưởng khi **giống teacher**. Không chỗ nào trong công thức hỏi câu trả lời có đúng không. Teacher tính sai, nói dài dòng hay có kiểu lập luận kém, student học theo tất.

Bài báo MOPD mô tả hai cách đi xa hơn. Một là cộng thêm advantage từ phần thưởng kết quả, như MiMo-V2-Flash. Hai là ngoại suy: nhìn xem teacher đã tiến bộ theo hướng nào so với một mô hình tham chiếu, rồi đi tiếp theo hướng ấy, như ExOPD. Chương 6 sẽ nói kỹ.

Còn một giới hạn thực tế hơn. Công thức cần log-xác suất của teacher cho token **student đã viết**. Nếu API chỉ trả văn bản, bạn vẫn có thể cho student bắt chước cả câu, hoặc nhờ teacher sửa tiếp đoạn student viết dở, chỉ là không tính được hệ số trong bài này. MR11 bàn về trường hợp đó.

:::far Vẫn là mục tiêu của RLHF, đổi người đứng bên phải
Mục tiêu ở [HF3](lesson:hf-objective) là reward trừ $\beta\,\mathrm{KL}(\pi\,\|\,q)$, với $q$ là mô hình tham chiếu. Bỏ reward, đặt teacher vào chỗ $q$, ta có mục tiêu của bài này. KL ở RLHF giữ mô hình gần nơi xuất phát, KL ở đây kéo nó tới chỗ teacher. Cộng thêm reward thì đích là teacher được cân lại theo điểm, như nghiệm ở HF3.
:::

[[30 summary]]
.items
- Hệ số $\log\pi_T-\log\pi_S$ cho đúng gradient của reverse KL tại một tiền tố cố định. KL trên cả câu còn cần phần ảnh hưởng lên các tiền tố phía sau.
- Student tự viết nên được dạy đúng ở những chỗ nó hay đi tới. Những chỗ nó chưa tới, hoặc sẽ tới sau khi cập nhật, vẫn có thể bị bỏ sót.
- Teacher chấm từng token nên $G=1$ là hợp lệ. Tín hiệu hữu ích tới đâu và chạy nhanh tới đâu thì phải đo.
- Teacher và student phải chấm cùng một token sau cùng một ngữ cảnh. Dùng một token, cả từ điển hay loss thưa là lựa chọn riêng, cần ghi rõ.
- Student học cả điểm yếu của teacher. Phần thưởng kết quả hoặc ngoại suy có thể bổ sung, và không có định lý nào nói điểm của student phải thua teacher.
[[/]]

[[31 reflist]]
[[/]]

## 3.9 | Xem thêm cùng Nathan Lambert

Bài giảng dưới đây đặt distillation cạnh dữ liệu tổng hợp và các cách huấn luyện sau pretraining. Bạn sẽ được nhiều hơn nếu thử trả lời câu hỏi bên dưới trước khi bấm xem.

[[34 reflist]]
[[/]]

**Xem để:** thấy on-policy distillation liên quan thế nào tới việc dùng AI để góp ý cho AI. **Tự hỏi trước:** khi ước lượng reverse KL bằng cách lấy mẫu, token được rút ra từ phân phối của ai?

**Có một chỗ tác giả đã đính chính:** log-tỉ số tại một token do student rút ra là một mẫu Monte Carlo của reverse KL. Nó chưa phải cả kỳ vọng, và cũng chưa phải toàn bộ gradient của OPD. Xem [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

## 3.10 | Muốn tự cài đặt thì học gì tiếp?

Bạn đã có bức tranh chung. Nếu bạn học theo menu thì KD1–KD5 đã ở sau lưng, và đây là lúc mở lại những mảnh cần cho việc viết mã. Còn nếu bạn nhảy thẳng vào bài này, hãy đi theo thứ tự [KD1](lesson:kd-distributions) → [KD2](lesson:kd-estimators) → [KD3](lesson:kd-mixtures) → [KD4](lesson:kd-contracts) → [KD5](lesson:kd-capacity). Nếu chỉ có thời gian cho một bài, chọn KD2: nó tách rõ ba thứ hay bị lẫn là giá trị KL ước lượng bằng mẫu, loss dùng để lấy gradient, và loss thưa của MOPD. MR2 tiếp tục với phần ảnh hưởng lên các tiền tố trên cả câu.

[[39 reflist]]
[[/]]

Sau đó có thể đọc [KD6 · BinaryOPD và C-MOPD](lesson:paper-kl-free-opd). Bài này xem xét chuyện chỉ dùng dấu của log-tỉ số, thử bỏ những token hai bên bất đồng mạnh, và cho nhiều teacher quyền phủ quyết khi không đồng thuận, kèm giới hạn của các thí nghiệm.

## 3.11 | Bài tính tay: từ hai xác suất tới một gradient

Mục này đáng để bạn lấy giấy bút. Ta chỉ có hai token A và B. Student cho $p(\text{A})=1/4$, teacher cho $q(\text{A})=3/4$. Hệ số $\log(q/p)$ bằng $+\ln3$ nếu student rút A, và $-\ln3$ nếu rút B.

**Giá trị KL.** Reverse KL lấy trung bình $\log(p/q)$ theo student:

$$\tfrac14(-\ln3)+\tfrac34\ln3=\tfrac{\ln3}{2}\approx0{,}549306$$

Phần thưởng trung bình là số đối của nó, tức là âm, dù những lần rút trúng A vẫn được thưởng dương. Nếu bạn thấy phần thưởng trung bình âm trong log huấn luyện, đừng vội tìm lỗi.

**Gradient.** Gọi $z$ là logit của A. Đạo hàm của log-xác suất theo $z$ là $1-p(\text{A})=3/4$ khi rút A, và $-p(\text{A})=-1/4$ khi rút B. Nhân với phần thưởng rồi lấy trung bình:

$$\tfrac14(\ln3)\tfrac34+\tfrac34(-\ln3)\left(-\tfrac14\right)=\tfrac{3\ln3}{8}\approx0{,}411980$$

Số dương nghĩa là nên tăng $z$, tức tăng xác suất A, đúng hướng về phía teacher. Để ý cả hai lần rút đều đẩy cùng hướng: rút A thì khen A, rút B thì chê B. Một batch gồm một A và ba B, đúng tỉ lệ của student, cho ra đúng trung bình này.

**Một lỗi rất dễ mắc.** Nếu lấy trung bình $\log p-\log q$ trên các token đã rút rồi gọi `backward` luôn thì sao? Đạo hàm kỳ vọng là $\frac14\cdot\frac34+\frac34\cdot(-\frac14)=0$. Loss có giá trị, in ra đẹp đẽ, mà trung bình chẳng dạy được gì. Ở F3, score có trung bình 0 là lý do ta trừ được baseline; ở đây chính nó xóa sạch tín hiệu. Chương trình coi các token đã rút như cho sẵn, không hề biết rằng đổi $z$ thì tỉ lệ rút A, B cũng đổi.

Cách viết đúng là đóng băng phần thưởng $r=\operatorname{sg}(\log q-\log p_{\text{snapshot}})$ rồi cực tiểu $-r\log p_{\text{current}}$ trên các token hợp lệ. Ở đây $p_{\text{snapshot}}$ là student đã dùng để tính phần thưởng, $p_{\text{current}}$ là student đang nhận gradient. Lúc đầu hai bản này giống nhau. Khi bạn dùng lại batch qua vài bước, chúng tách ra, và phải ghi rõ mỗi log-xác suất là của bản nào.

## 3.12 | Đi cùng một câu trả lời qua cả vòng học

Giờ ta ghép mọi thứ lại, theo chân câu `[BOS, a, b, EOS, PAD]`. Logit của student tại BOS, a, b dùng để chấm ba đích a, b, EOS. PAD không phải lựa chọn của ai nên không tính. Teacher đọc cùng prompt và cùng các tiền tố, rồi chấm đúng ba đích ấy trong một lượt nhờ causal attention.

Có một lỗi rất tự nhiên: cho teacher viết câu của nó, rồi lấy log-xác suất ở cùng số thứ tự. Lúc đó token thứ hai của teacher đứng sau một đoạn khác hẳn, và con số nhận được không trả lời câu hỏi của ta.

Mỗi khâu cần giữ lại vài thứ:

- **Khi sinh câu:** ID các token, lịch sử hội thoại, attention mask, mask của phần trả lời, và cách lấy mẫu thật sự đã dùng.
- **Khi chấm:** phiên bản teacher, tokenizer, ngữ cảnh thêm nếu có, log-xác suất của các token được chọn.
- **Khi học:** phần thưởng đã ngắt gradient, log-xác suất hiện tại còn giữ gradient, xác suất cũ nếu dùng tỉ số, và mẫu số để lấy trung bình. Có clipping hay trọng số mẫu thì viết thẳng vào công thức loss.

Mẫu số nghe nhỏ nhặt nhưng thay đổi ai được dạy nhiều. Hai câu dài 2 và 4 token: lấy trung bình trong từng câu trước thì mỗi câu được chia một nửa, nên mỗi token của câu ngắn nặng $1/4$, của câu dài chỉ $1/8$. Lấy trung bình trên cả sáu token thì ai cũng nặng $1/6$. Khi student đổi độ dài câu, các trọng số này đổi theo. Đây đúng là chuyện trung bình theo câu hay theo token ở [PG5](lesson:pg-weighting); đổi điểm số thành ý kiến của teacher không làm nó biến mất.

Cập nhật xong, hãy cho student viết câu **mới** rồi mới đo chất lượng, trên những nhóm đề chưa dùng để học, kể cả khả năng tự phục hồi khi lỡ sai. KL đo trên các tiền tố cũ chỉ cho biết student đã khớp ở những chỗ cũ ấy.

Ba bài tiếp theo mỗi bài mở rộng một khâu: [OD1](lesson:od-sequence-gradients) đi hết phần toán trên cả câu, [OD2](lesson:od-state-coverage) theo dõi trạng thái và dữ liệu dùng lại qua nhiều vòng, [OD3](lesson:od-query-design) bàn cách tiêu ngân sách hỏi teacher.

[[49 quiz]]
.qs
Q: Bạn dùng loss lấy mẫu tại một tiền tố cố định: hệ số log-tỉ số teacher/student nhân với log-xác suất hiện tại của token đã rút. Nên cho gradient đi qua đâu?
A) Ngắt ở cả hai, vì teacher đã đứng yên
*B) Ngắt ở hệ số, giữ ở log-xác suất hiện tại
C) Giữ ở hệ số, ngắt ở log-xác suất hiện tại
D) Bỏ log-xác suất, `backward` thẳng qua log-tỉ số
>A) Ngắt cả hai thì loss không còn đường nào nối tới tham số của student. Teacher đứng yên chỉ là lý do để ngắt ở phía teacher.
>C) Bạn đã đảo vai hai phần. Hệ số chỉ nói đẩy mạnh bao nhiêu nên phải đứng yên, còn log-xác suất hiện tại mới nối tới tham số.
>D) Cách này coi token đã rút như có sẵn. Nó quên rằng tham số đổi thì tỉ lệ rút ra token ấy cũng đổi, và đó mới là chỗ cần học.
E: Hệ số chỉ cho biết đẩy mạnh bao nhiêu, còn gradient đi qua log-xác suất nhân với nó. Lựa chọn ‹C› và ‹D› đều chỉ lấy đạo hàm bên trong log-tỉ số. Làm như ‹D›, đạo hàm kỳ vọng bằng 0: loss vẫn in ra số mà trung bình chẳng dạy được gì.
S: 3.11

Q: Vì sao chỉ với một câu mỗi đề ($G=1$) đã tính được hệ số OPD?
A) Vì câu của teacher đóng vai câu thứ hai trong nhóm
*B) Vì teacher đã cho mốc so sánh tại từng token
C) Vì log-tỉ số không có nhiễu nên một mẫu là đủ
D) Vì trung bình nhóm được thay bằng trung bình các token
>A) Teacher không viết câu nào ở đây. Nó đọc chính câu của student và cho xác suất của từng token.
>C) Câu ấy do student rút ngẫu nhiên, nên tín hiệu từ nó vẫn nhiễu. Một câu đủ để tính ra hệ số, chưa chắc đủ để ổn định.
>D) OPD không trừ trung bình nào, dù theo nhóm hay theo token. Mỗi token được so thẳng với ý kiến của teacher tại chỗ đó.
E: GRPO cần nhóm để biết câu nào trên mức trung bình. Ở đây hiệu hai log-xác suất đã có sẵn dấu và độ lớn. Teacher chỉ chấm câu của student chứ không viết câu riêng. Tín hiệu từ một câu vẫn có nhiễu; tính được chưa có nghĩa là chính xác.
S: 3.2

Q: Nhóm bạn có sẵn hệ thống GRPO chạy tốt và muốn đổi sang OPD. Phần nào buộc phải làm mới?
A) Phần cho student sinh câu trả lời
*B) Phần chấm điểm và định nghĩa loss
C) Phần gom batch và chạy phân tán
D) Phần cập nhật tham số của actor
>A) Student vẫn tự viết câu y như khi chạy GRPO, nên phần này để nguyên được.
>C) Khâu gom batch và chia việc không quan tâm điểm từ đâu tới. Bạn cần thêm chỗ cho teacher, nhưng khung chạy thì dùng lại.
>D) Actor vẫn học bằng gradient của log-xác suất nhân với một hệ số. Thứ thay đổi là cách tính ra hệ số ấy.
E: Sinh câu, gom batch và cập nhật actor dùng lại được. Phần chấm phải thay bằng log-xác suất của teacher, căn đúng vị trí token, rồi chọn cách ước lượng và lấy trung bình. GKD, MiniLLM và các biến thể MOPD khác nhau chính ở phần này.
S: 3.3

Q: Tại token student vừa rút, teacher cho xác suất cao hơn student. Ta biết chắc điều gì?
*A) Hệ số log-tỉ số tại token này dương
B) Xác suất token này tăng sau bước cập nhật
C) Token này đúng hơn các token khác
D) Reverse KL tại tiền tố này đang âm
>B) Dấu dương chỉ là một lực đẩy lên. Các token khác cũng kéo trên cùng bộ tham số, nên cộng lại token này vẫn có thể đi xuống.
>C) Teacher thích token này hơn student, chỉ vậy thôi. Teacher cũng có thể nhầm, và phép trừ không hề kiểm tra đúng sai.
>D) Bạn đã lấy một mẫu lẻ thay cho cả trung bình. $\log(\pi_S/\pi_T)$ âm ở token này, nhưng cộng đủ mọi token theo trọng số của student thì KL không âm.
E: Dấu của hệ số chỉ so hai ý kiến tại một token. Bước cập nhật thật còn cộng gradient từ mọi token khác, qua tham số dùng chung, clipping và optimizer. Còn reverse KL là trung bình trên mọi token, nên không âm dù một mẫu lẻ có cho $\log(\pi_S/\pi_T)$ âm.
S: 3.1

Q: Bạn chỉ sinh một câu cho mỗi đề. GRPO theo đúng công thức trừ trung bình nhóm, và OPD, còn nhận được tín hiệu gì?
A) Cả hai đều mất tín hiệu vì không có câu để so
*B) GRPO mất tín hiệu, OPD vẫn có ở từng token
C) GRPO vẫn giữ điểm của câu, OPD thì mất tín hiệu
D) Cả hai vẫn còn, chỉ là nhiễu hơn khi có nhiều câu
>A) Bạn đã áp cách nghĩ của GRPO cho cả hai. OPD so student với teacher ngay tại từng token, không cần câu nào khác.
>C) Bạn đã đảo hai bên. Nhóm chỉ có một câu thì điểm của câu trừ trung bình nhóm luôn ra 0.
>D) Với GRPO, đây không phải chuyện nhiễu nhiều hay ít. Advantage bằng đúng 0, dù câu được điểm nào.
E: Trung bình của nhóm một câu là chính nó, nên trừ đi bằng 0. OPD lấy tín hiệu từ hiệu log-xác suất với teacher nên không cần câu nào khác. Một câu là đủ để tính, còn đủ ổn định và đủ nhanh hay không thì tùy cấu hình.
S: 3.2
[[/]]
