@lesson foundations | 1 | Nền tảng: Ngôn ngữ của Post-training
@sig frameworkmap.meaning.p.h3.p.p.formula.viz.analogy.anim.conceptlab.h3.p.ul.note.h3.p.formula.key.h3.p.fig.ul.p.anim.h3.cards2.p.h3.ol.summary.reflist.h3.p.reflist.p.h3.p.h3.p.p.p.p.h3.p.quiz
@title
Dạy tiếp một mô hình đã đọc rất nhiều
@short
Nền tảng post-training
@lede
Một mô hình vừa pre-train xong đã đọc rất nhiều văn bản, nhưng chưa chắc biết trả lời bạn cho ra đầu ra đuôi. Dạy nó thêm bằng cách nào? Chương này xây những khái niệm đầu tiên để trả lời câu hỏi đó, từ con số 0.
@studio
- Một người bạn chưa từng huấn luyện LLM hỏi: "Token, logit và policy là gì?" Hãy giải thích bằng một câu cụ thể mà mô hình đang viết dở. Mô hình và phân phối nó đưa ra khác nhau ở đâu?
- Bắt đầu từ quy tắc nhân xác suất có điều kiện và hàm softmax, hãy tự suy ra vì sao một mô hình chỉ đoán từng token lại gán được xác suất cho cả một câu.
- Lấy prompt "2+3=?" và lần lượt dạy bằng câu mẫu, bằng điểm thưởng, bằng một mô hình thầy. Mỗi lần đổi nguồn phản hồi, điều gì trong cách học thay đổi, điều gì giữ nguyên?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Các chương sau dùng đi dùng lại vài từ: token, logit, policy, phản hồi, mô hình tham chiếu, KL. Bài này giải thích từng từ, rồi theo cùng một câu hỏi đi qua SFT, GRPO và OPD để bạn thấy dữ liệu đến từ đâu và mô hình học từ tín hiệu nào.
.learn
- Dùng đúng bốn từ nền: token, logit, policy, KL.
- Kể được các giai đoạn post-training và nói được "bập bênh năng lực" là gì.
- Dùng ba câu hỏi để xếp loại bất kỳ phương pháp post-training nào bạn gặp.
.pre Không cần gì trước. Phần toán và học sâu được dựng ngay sau bài này.
.next B1, bài kế tiếp, mở phần toán. Chương 2 (GRPO), Chương 3 (OPD) và Chương 6 (MOPD) dùng các từ này nhiều nhất.
[[/]]

Khóa học xoay quanh một việc: **huấn luyện tiếp một mô hình ngôn ngữ sau khi nó đã được pre-train**, gọi là post-training. Muốn nói chuyện về việc đó, ta cần thống nhất vài từ, bắt đầu từ cách mô hình viết một câu.

## 1.1 | Mô hình viết từng mẩu chữ một

Câu trả lời hiện dần trên màn hình vì mô hình đúng là viết như vậy: nó sinh từng **token**, tức một mẩu chữ, có thể là cả một từ hoặc một phần của từ. Ở mỗi bước, mô hình nhìn phần đã viết rồi cho *mọi* token trong từ điển một điểm số thô. Điểm thô đó gọi là **logit**.

Điểm thô có thể âm, có thể lớn tùy ý nên chưa dùng ngay được. Hàm softmax biến cả dãy điểm thành một **phân phối xác suất**: các số không âm, cộng lại bằng 1, cho biết token nào nên đến tiếp theo với xác suất bao nhiêu. Cách làm là lấy $e$ mũ từng điểm rồi chia cho tổng. Ba token có điểm $2$, $1$, $0$ sẽ nhận xác suất khoảng $0{,}67$, $0{,}24$ và $0{,}09$.

Vậy mô hình là một hàm: đưa vào phần văn bản đã có, nhận về phân phối của token tiếp theo. Trong khóa này ta gọi hàm đó là ==policy==, ký hiệu $\pi$. Nó phụ thuộc vào các tham số $\theta$ (những con số được chỉnh khi huấn luyện), nên ta viết $\pi_\theta$.

[[6 formula]]
% công thức (giữ nguyên): \pi_\theta(y_t \mid x, y_{<t})
.cap Xác suất mà policy $\pi_\theta$ gán cho token $y_t$, **khi đã biết** câu hỏi $x$ và các token viết trước đó $y_{<t}$. Dấu gạch đứng đọc là "khi đã biết".
[[/]]

Gần như mọi công thức sau đều được ghép từ công thức này. Ở hình dưới có năm token với điểm thô cố định. Bạn thử kéo nhiệt độ $T$, con số mà mọi điểm được chia cho trước khi qua softmax, và xem phân phối nhọn lên hay phẳng ra.

[[7 viz]]
% id=softmax
[[/]]

:::analogy Một nhạc công đang ứng tấu
Policy giống một nhạc công ứng tấu. Dựa vào những nốt vừa chơi, họ thấy vài nốt hợp tai hơn các nốt khác: nốt Sol 40%, nốt Mi 25%, nốt Đô 10%, và cứ thế. Mỗi lần chơi, họ chọn một nốt theo các tỉ lệ ấy, nên hai lần ứng tấu có thể ra hai giai điệu khác nhau.
:::

[[9 anim]]
% scene=rlloop id=anim-foundations-1
.lens Vòng lặp này sẽ quay lại nhiều lần: mô hình viết, có người hoặc có máy chấm, mô hình chỉnh lại. Thử chỉ ra policy nằm ở đâu trong hình.
[[/]]

[[10 conceptlab]]
% model=information id=foundations-lab-1
.lens Giữ nguyên phân phối đích $p$ và thay đổi phân phối $q$ của mô hình. Loss giảm tới đâu thì dừng? Phần còn lại là độ bất định của chính dữ liệu, mô hình có giỏi mấy cũng không xóa được.
[[/]]

## 1.2 | Sau pre-training, người ta dạy mô hình thêm bằng cách nào?

Pre-training dạy mô hình đoán token kế tiếp trên một kho văn bản lớn. Mô hình thu được, gọi là base model, có thể biết rất nhiều. Nhưng nếu bạn hỏi nó một câu, nó có thể viết tiếp thêm ba câu hỏi nữa, vì trong văn bản thật các câu hỏi hay đi thành danh sách. Muốn nó cư xử như một trợ lý, ta cần dạy thêm. Có mấy cách thường gặp:

- **SFT (Supervised Fine-Tuning):** dạy bằng bài mẫu. Ta cho mô hình xem nhiều cặp "câu hỏi, câu trả lời tốt" và bảo nó bắt chước. Đây thường là bước nền.
- **RL (Reinforcement Learning):** mô hình *tự viết* câu trả lời, nhận điểm thưởng (reward), rồi tự chỉnh để lần sau được điểm cao hơn. Không cần bài mẫu, chỉ cần cách chấm.
- **RLHF (RL from Human Feedback):** cũng là RL, nhưng điểm thưởng được học từ *sở thích của con người*. Người ta dùng nó để mô hình hữu ích và an toàn hơn.
- **RLVR (RL with Verifiable Rewards):** RL trên những bài mà *máy kiểm tra được đúng sai*, như toán và lập trình. Chỉ cần so đáp án hoặc chạy thử mã.

:::note Nên học RL trước khi đi tiếp
Hai phương pháp chính của khóa là GRPO và OPD. GRPO tối ưu bằng policy gradient, một kỹ thuật của RL. OPD để mô hình trò (student) tự viết, rồi học từ phân phối mà mô hình thầy (teacher) đưa ra trên chính bài viết đó, không cần mô hình chấm điểm riêng.

Module RL sẽ giải thích các từ như advantage (câu này hơn mức trung bình bao nhiêu) và clipping (đi đủ xa thì thôi thưởng thêm).
:::

## 1.3 | Đo xem hai phân phối khác nhau bao nhiêu

OPD cho trò học theo thầy, vậy làm sao biết trò còn cách thầy bao xa? Cả hai đều đưa ra phân phối trên cùng một từ điển, nên ta cần một thước đo giữa hai phân phối. Khóa học dùng **KL divergence**.

Lấy những kết quả $y$ mà phân phối $P$ hay sinh ra. Với mỗi kết quả, hỏi $P$ gán cho nó xác suất gấp mấy lần $Q$, lấy log của tỉ số ấy, rồi tính trung bình.

[[17 formula]]
% công thức (giữ nguyên): \mathrm{KL}[\,P \,\|\, Q\,] = \mathbb{E}_{y \sim P}\!\left[\log \frac{P(y)}{Q(y)}\right]
.cap Đọc là "KL từ $P$ đến $Q$". Ký hiệu $\mathbb{E}_{y\sim P}$ nghĩa là **lấy trung bình theo $P$**: chỗ nào $P$ hay sinh ra thì chỗ đó được tính nặng.
[[/]]

Trên một từ điển hữu hạn, KL bằng 0 khi hai phân phối giống hệt nhau. Ở đầu kia, nếu có một kết quả mà $P$ có thể sinh ra còn $Q$ lại cho xác suất đúng bằng 0, KL bằng vô hạn: $Q$ đã tuyên bố điều đó không thể xảy ra, thế mà nó xảy ra.

Bạn đã tính thử thước đo này ở HS.7. Với hai bảng $(0{,}9;\,0{,}1)$ và $(0{,}5;\,0{,}5)$, lấy trung bình theo bảng đầu được khoảng $0{,}368$ nat, theo bảng sau được khoảng $0{,}511$ nat (nat là đơn vị khi dùng log tự nhiên). Chương 4 bàn kỹ hệ quả của sự khác nhau này.

:::key KL có chiều, nên luôn hỏi: trung bình theo ai?
Đổi chỗ $P$ và $Q$ là đổi phân phối làm trọng số, và có thể đổi cả gradient lẫn những chỗ KL vô hạn. Hai chiều có khi bằng nhau, nhưng chỉ là tình cờ. Khi so hai số KL, hãy chắc chúng cùng chiều, cùng cách lấy trung bình và cùng cơ số log.
:::

## 1.4 | Giỏi toán lên, viết mã kém đi: cái bập bênh

Giả sử bạn vừa dạy mô hình giải toán bằng RLVR và điểm toán tăng rõ. Bạn có dám chắc nó vẫn viết mã tốt như trước không? Mọi năng lực dùng chung một bộ tham số, nên đẩy một phía lên có thể làm phía kia hạ xuống, như trò bập bênh.

[[21 fig]]
% id=seesaw
[[/]]

Cách duy nhất để biết là đo. Hãy giữ cố định một bộ bài kiểm tra gồm nhiều lĩnh vực và chấm mô hình trước, sau mỗi bước dạy. Vài câu hỏi đáng đo:

- Sau RLVR chuyên toán, độ chính xác, độ dài câu trả lời và khả năng viết mã thay đổi ra sao, khi cho cùng mức token lúc sinh?
- Dạy theo phong cách trò chuyện dễ chịu có làm mô hình kém tuân thủ các định dạng chặt không?
- Dạy dùng công cụ có giúp ích cho bài STEM chưa từng thấy không? Kết quả có đổi khi lúc kiểm tra không cho dùng công cụ?

Câu trả lời tùy vào dữ liệu, teacher và mục tiêu huấn luyện. Đây cũng là lý do MOPD ra đời: OPD cho một teacher chỉ dẫn trên bài viết của student, còn MOPD dùng nhiều teacher để gom nhiều năng lực vào một mô hình. Nó giữ được bao nhiêu còn phụ thuộc teacher giỏi những gì và mỗi câu hỏi được giao cho teacher nào, nên vẫn phải đo từng lĩnh vực.

[[24 anim]]
% scene=klfit id=anim-foundations-2
[[/]]

## 1.5 | Ba câu hỏi để hiểu mọi phương pháp

Khóa học có hàng chục phương pháp với những cái tên viết tắt rất giống nhau. Gặp cái tên nào, hãy hỏi ba câu này trước.

[[26 cards2]]
.cards
- 1 · Dữ liệu đến từ đâu? :: Nếu chính mô hình hiện tại viết ra dữ liệu (on-policy), nó được luyện trên những tình huống gần với lúc dùng thật. Lệch giữa luyện và dùng giảm đi, dù chưa hết hẳn, và mô hình vẫn có thể quên kỹ năng cũ. Dữ liệu có sẵn (offline) khác ở độ phủ, độ cũ và chi phí lấy mẫu.
- 2 · Tín hiệu dày hay thưa? :: Chấm từng token hay từng bước cho nhiều thông tin hơn một điểm cho cả bài. Nhưng tín hiệu dày vẫn có thể sai, hoặc khen chê nhầm chỗ. Nó có giúp học bằng ít mẫu hơn không còn tùy chất lượng của teacher hay cách chấm.
- 3 · Được đi xa mô hình gốc bao nhiêu? :: KL tới một mô hình tham chiếu, clipping và tự lấy mình làm teacher là ba cách kìm khác nhau. LoRA chỉ giới hạn dạng của phần cập nhật (hạng thấp), không giới hạn độ lớn của nó. Dù dùng cách nào, hãy đo mô hình đã đổi bao nhiêu và còn giữ được gì.
[[/]]

Thử áp dụng ngay. **GRPO**: dữ liệu do mô hình tự viết thành từng nhóm, tín hiệu thường là một điểm cho cả câu, so với các câu khác trong nhóm; có thêm KL tới mô hình tham chiếu hay không là tùy cấu hình. **MOPD**: dữ liệu cũng do student viết, nhưng teacher cho tín hiệu trên từng token; mỗi câu hỏi có thể giao cho một teacher hoặc gộp tín hiệu của nhiều teacher. **DPO chuẩn**: dữ liệu là các cặp hơn kém đã thu từ trước, và mô hình được so với một mô hình tham chiếu, với hệ số $\beta$ điều chỉnh mức neo.

## 1.6 | Nên học theo thứ tự nào?

Đây là bản rút gọn của bản đồ LT, xếp để bài sau dùng được kiến thức của bài trước:

1. **Nền toán và mô hình:** đi theo menu từ B1 và CA1, qua F1–F8 cùng MC1, ST1, rồi tới LM1–LM2. Các bài thực hành P1–P4, N1, N2 và N5 nằm xen giữa.
2. **RL nền tảng:** R1–R4.
3. **Lõi của khóa học:** Chương 2 (GRPO) → 3 (OPD) → 4 (KL) → 5 (IcePop) → 6 (MOPD) → các case study 7–10 → C1.
4. **Nghiên cứu gần đây:** U1–U7 về cải tiến GRPO, ổn định và quên. U8–U12 về value function và agent nghiên cứu dài hạn. U13–U19 về RL bất đồng bộ, critic và search agent. Sau đó là A1–A6.
5. **Mở rộng theo sở thích:** Offline RL (O1–O6), World Models (W1–W6), Diffusion (D1–D5), Hệ thống (S1–S6), Toán (M1–M4).
6. **Kết thúc:** Chương 11 (Tổng kết) và D5, nơi bạn tự làm một nghiên cứu nhỏ.

[[30 summary]]
.items
- Policy nhận phần văn bản đã có và trả về phân phối của token kế tiếp. Khi sinh thật, bộ giải mã có thể chỉnh lại phân phối ấy.
- Trước khi so hai phương pháp, tách riêng ba thứ: ai viết dữ liệu, ai cho tín hiệu học, và mô hình được neo vào đâu.
- Muốn biết mô hình có quên gì không, hãy đo từng lĩnh vực trên cùng một bộ bài kiểm tra, trước và sau khi dạy.
[[/]]

[[31 reflist]]
[[/]]

## 1.7 | Xem thêm: bài giảng mở đầu của Nathan Lambert

Bài giảng này kể toàn cảnh post-training, hợp để xem sau khi bạn đã quen các từ ở trên. Trước khi bấm xem, hãy thử tự trả lời: mô hình chấm điểm, policy và mô hình tham chiếu, mỗi cái làm việc gì?

[[34 reflist]]
[[/]]

**Khi xem, để ý** RLHF và RLVR nằm ở đâu trong chuỗi các bước sau pre-training. Xem xong, quay lại câu trả lời của bạn và sửa chỗ còn thiếu.

## 1.8 | Nếu bạn muốn đi sâu vào phản hồi của con người

RLHF nghe gọn, nhưng từ "người ta thích câu này hơn" tới một mô hình tốt hơn là cả một chuỗi quyết định. Bảy bài sau đi hết chuỗi đó:

[HF1](lesson:hf-data) thu dữ liệu sở thích → [HF2](lesson:hf-reward) học mô hình chấm điểm → [HF3](lesson:hf-objective) đặt mục tiêu tối ưu → [HF4](lesson:hf-ppo) chạy PPO trên token → [HF5](lesson:hf-selection) chọn câu tốt nhất hay tối ưu → [HF6](lesson:hf-ai-feedback) dùng AI thay người chấm → [HF7](lesson:hf-evaluation) đánh giá.

Trước khi vào HF4, bạn nên đọc R3, R4 và R10.

## 1.9 | Một câu hỏi, ba cách dạy

Ta thử ba câu hỏi ở 1.5 trên cùng một prompt, "2+3=?", với ba phương pháp. Tại vị trí ngay trước đáp án, mô hình đang cho token "5" xác suất $0{,}4$, còn $0{,}6$ dành cho một token khác. Nó đang nghiêng về câu sai.

**Với [SFT](lesson:sft-objective)**, bài mẫu đã ghi sẵn đáp án "5". Loss tại vị trí này là $-\ln(0{,}4)\approx0{,}916$ nat, và gradient đẩy xác suất của "5" lên. Mô hình không cần tự viết ra "5" lần nào. Phần văn bản đứng trước cũng lấy từ bài mẫu.

**Với [GRPO](lesson:grpo)**, mô hình tự viết một nhóm câu trả lời, rồi một bộ kiểm tra chấm đúng sai. Giả sử bốn câu được điểm $(1,0,0,1)$. Trung bình là $0{,}5$. Lấy điểm trừ trung bình, ta có advantage $(+0{,}5;\,-0{,}5;\,-0{,}5;\,+0{,}5)$: câu trên trung bình được tăng xác suất, câu dưới bị giảm. Nhiều biến thể còn chia tiếp cho độ lệch chuẩn. Tín hiệu này chỉ nói cả câu đúng hay sai, không nói từng token nên có xác suất bao nhiêu.

**Với [OPD](lesson:opd)**, mô hình cũng tự viết, nhưng lần này có teacher đọc theo. Tại vị trí ấy, nếu teacher cho "5" xác suất $0{,}8$, ta có $\ln(0{,}8/0{,}4)=\ln2$, một số dương: teacher thích token này hơn student, nên tăng nó lên. Ở vị trí khác tín hiệu có thể âm. [KD2](lesson:kd-estimators) chỉ ra khi nào điểm tính trên một token được lấy mẫu như vậy thật sự cho gradient của KL.

:::far Ba cách dạy, một khuôn cập nhật
Cả ba đều sửa $\log\pi$ của các token, chỉ khác con số nhân phía trước. SFT nhân $1$ cho mọi token của bài mẫu. GRPO nhân advantage: mọi token của câu thứ hai cùng nhận $-0{,}5$. Một dạng OPD thường gặp nhân số riêng cho từng token, ở đây là $\ln2$. [R3](lesson:rl-pg) lập hẳn một bảng theo cách nhìn này, và nhắc rằng công thức giống nhau chưa chắc tối ưu cùng một thứ.
:::

Có một chỗ dễ lẫn: teacher là nguồn chỉ dẫn, còn mô hình tham chiếu là cái neo để không đi quá xa. Một checkpoint có thể giữ cả hai vai, nhưng khi viết loss, hãy tách chúng ra.

Quay lại bập bênh: giả sử một báo cáo ghi điểm toán tăng 3, điểm code giảm 2. Hai con số trung bình ấy chưa đủ để kết luận học toán đã làm hỏng code. Hãy đo trên cùng câu hỏi, cùng mức token khi sinh. Rồi thử một can thiệp, chẳng hạn bỏ một teacher mà giữ nguyên student và lượng dữ liệu, và so từng câu. Bài [B3](lesson:b-general) nói khi nào thì nên gọi kết quả đó là "quên".

## 1.10 | Bài tiếp theo của bạn là bài nào?

Nếu tensor và đạo hàm còn lạ, hãy mở [B1](lesson:b-linalg) và [B7](lesson:b-calculus) trước, để đọc được tích vô hướng và quy tắc chuỗi. Sau đó là [F1](lesson:g1-prob) tới [F3](lesson:g1-grad), kèm [MC1](lesson:mc-design) và [ST1](lesson:st-likelihood) để phân biệt nhiễu do lấy mẫu với việc suy luận từ dữ liệu.

F4 và F5 trả lời hai câu: gradient đi từ đâu ra, và optimizer dùng nó thế nào. Menu đã xếp [B2](lesson:b-token) trước F6–F8 để bạn biết văn bản biến thành ID token ra sao. Qua [LM1](lesson:lm-corpus) và [LM2](lesson:lm-likelihood-eval) nữa là bạn sẵn sàng sang RL, SFT, GRPO hay OPD. Khi muốn viết mã, các bài N, từ [N1](lesson:n-ml) tới [N6](lesson:n-reason), luôn ở đó để thực hành.

[[45 quiz]]
.qs
Q: Hai nhóm cùng dạy một mô hình giải toán. Nhóm một dùng MOPD, giao mỗi câu hỏi cho một teacher. Nhóm hai dùng GRPO, có bộ kiểm tra chấm đúng sai. Cách học của hai nhóm khác nhau ở đâu?
*A) MOPD có tín hiệu trên từng token, GRPO có một điểm cho cả câu
B) MOPD học từ dữ liệu có sẵn, GRPO học từ câu mô hình tự viết
C) MOPD chỉ chấm đáp án cuối, GRPO chấm lần lượt từng bước giải
D) MOPD cần bài mẫu do người viết, GRPO cần điểm do người chấm
>B) Bạn đang nghĩ tới dữ liệu có sẵn như của SFT hay DPO. Với MOPD, chính student viết câu trả lời rồi teacher mới đọc theo.
>C) Hai vai bị đổi chỗ: teacher của MOPD nói ở từng token, còn bộ kiểm tra của GRPO chỉ nhìn kết quả cuối.
>D) Không có con người ở cả hai phía. Teacher của MOPD là một mô hình, còn nhóm hai chấm bằng bộ kiểm tra tự động.
E: Teacher của MOPD chỉ dẫn ở từng token, còn bộ kiểm tra của GRPO cho mỗi câu một điểm rồi so trong nhóm. Chỗ dễ nhầm là nguồn dữ liệu: ở cả hai cách, chính mô hình đang học viết ra câu trả lời. Chúng khác nhau ở tín hiệu.
S: 1.5

Q: Mô hình đã đọc "2+3=" và sắp viết tiếp. Ở bước này, policy $\pi_\theta$ trả về thứ gì?
A) Token có điểm cao nhất, được chọn sẵn để viết ra
*B) Xác suất của từng token có thể đứng tiếp theo
C) Điểm thô của từng token, có thể âm hoặc rất lớn
D) Điểm thưởng dự kiến khi câu trả lời viết xong
>A) Đây là một cách chọn token, làm sau khi đã có phân phối. Nếu policy chỉ trả về một token, hai lần hỏi cùng một câu sẽ luôn ra y hệt nhau.
>C) Bạn dừng sớm một bước. Điểm thô là logit; qua softmax, chúng mới thành xác suất không âm và có tổng bằng $1$.
>D) Điểm thưởng do bộ chấm đưa ra sau khi câu đã viết. Policy chỉ cho biết token nào dễ đến tiếp theo, không đoán câu ấy được mấy điểm.
E: Policy nhận phần văn bản đã có và trả về cả một phân phối, tức là $\pi_\theta(y_t\mid x,y_{<t})$ cho mọi token. Điểm thô là logit, còn phải qua softmax mới thành xác suất. Chọn token nào từ phân phối ấy là việc của bước sinh, làm sau đó.
S: 1.1

Q: Từ điển chỉ có hai token. $P$ cho mỗi token xác suất $0{,}5$, còn $Q$ cho token đầu $1$ và token sau $0$. Hai chiều KL bằng bao nhiêu?
A) Cả hai chiều cùng bằng $\ln2$, vì vẫn là hai phân phối ấy
B) $\mathrm{KL}(P\,\|\,Q)$ bằng $\ln2$, còn $\mathrm{KL}(Q\,\|\,P)$ vô hạn
*C) $\mathrm{KL}(P\,\|\,Q)$ vô hạn, còn $\mathrm{KL}(Q\,\|\,P)$ bằng $\ln2$
D) Cả hai chiều cùng vô hạn, vì có một xác suất bằng $0$
>A) Vẫn là hai phân phối ấy, nhưng trọng số khi lấy trung bình đã khác. Theo $P$, một nửa số lần bạn gặp token sau, nơi $Q$ cho xác suất $0$.
>B) Bạn tính đúng hai con số nhưng gắn ngược chiều. $\mathrm{KL}(P\,\|\,Q)$ lấy trung bình theo $P$, và $P$ có sinh ra token mà $Q$ cấm.
>D) Số $0$ nằm ở $Q$. Khi lấy trung bình theo $Q$, token sau có trọng số $0$ nên không góp gì, và chiều ấy vẫn hữu hạn.
E: Lấy trung bình theo $P$ thì token sau có xuất hiện, mà $Q$ bảo nó không thể xảy ra, nên KL vô hạn. Lấy trung bình theo $Q$ thì chỉ gặp token đầu, và ta được $\ln(1/0{,}5)=\ln2$. Một số $0$ chỉ gây vô hạn khi nó nằm ở phân phối đứng sau, tại chỗ phân phối đứng trước có thể sinh ra.
S: 1.3

Q: Sau một đợt RLVR, điểm toán tăng rõ. Muốn biết các năng lực khác có bị kéo xuống không, bạn làm gì?
A) Xem loss huấn luyện có còn giảm đều qua từng bước không
B) Chấm lại phần toán bằng một bộ đề dài và khó hơn trước
C) Chấm các lĩnh vực sau khi dạy, rồi so với một mô hình khác
*D) Chấm các lĩnh vực trước và sau khi dạy, trên cùng bộ đề
>A) Loss này chỉ đo việc học toán. Nó vẫn có thể giảm đều trong lúc khả năng viết mã đang tụt.
>B) Đề toán khó hơn cho bạn biết thêm về toán. Phía bên kia của bập bênh, như viết mã hay theo định dạng, vẫn chưa được đo.
>C) Bạn đã đo đủ lĩnh vực nhưng thiếu điểm trước khi dạy. Kém hơn một mô hình khác có thể là chuyện có từ đầu, không phải do đợt dạy này.
E: Bập bênh là thay đổi của chính mô hình này, nên phải có điểm của nó trước khi dạy và giữ nguyên cách đo. So với một mô hình khác chỉ cho biết ai giỏi hơn, chưa cho biết đợt dạy vừa rồi làm mất gì. Loss và điểm toán thì không nhìn thấy các lĩnh vực còn lại.
S: 1.4
[[/]]
