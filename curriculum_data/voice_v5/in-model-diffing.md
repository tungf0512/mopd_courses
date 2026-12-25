@lesson in-model-diffing | IN4 | So Mô Hình Trước Và Sau Post-Training: Cái Gì Đã Đổi?
@sig meaning.h3.p.p.ul.p.anim.h3.p.p.formula.p.p.p.h3.p.ul.p.p.p.h3.p.p.p.p.h3.p.formula.p.p.h3.p.p.ul.p.h3.p.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
So mô hình trước và sau post-training: cái gì đã đổi?
@short
So mô hình trước và sau post-training
@lede
Một bản đổi trọng số nhiều gấp năm lần bản kia mà trả lời y nguyên, cho tới khi bạn hỏi đúng một câu. Bài này chỉ ba chỗ để nhìn, và điểm mù của từng chỗ.
@studio
- Giải thích cho người mới, chỉ bằng hình vẽ hai mũi tên: vì sao một thay đổi trọng số rất dài có thể không làm đổi câu trả lời nào.
- Lấy $w=(1;\,0)$, prompt thường $x=(3;\,0)$, prompt lạ $x=(0;\,3)$. Tự chọn một $\Delta w$ có chuẩn 2 sao cho prompt thường không đổi, rồi tính điểm số mới của prompt lạ.
- Bạn có một student vừa chưng cất từ teacher lớn hơn nó. Viết kế hoạch so hai bên trong một ngày: dùng tầng nào, bộ prompt gồm những nhóm nào, và kết quả nào khiến bạn chưa dám phát hành.
@body

[[0 meaning]]
.why Sau mỗi lần SFT, RL hay chưng cất, điểm benchmark chỉ kể phần bạn đã nghĩ tới để hỏi. Bài này cho bạn ba cách nhìn vào phần còn lại, và nói rõ mỗi cách sẽ bỏ sót điều gì.
.learn
- Đọc chuẩn và hạng ổn định của $\Delta W$ để biết nên đào ở lớp nào.
- Tìm prompt nơi hai mô hình bất đồng nhất, thay vì tin vào KL trung bình.
- Nói được CKA và từ điển chung cho biết gì, và bỏ sót gì.
.pre LA3 về SVD, bài 4 và KL3 về KL, FN5 về trọng số đã đổi, IN2 về feature thưa, IN3 về can thiệp.
.next MG1 đem chính $\Delta W$ đi cộng trừ, SA3 đi tìm hành vi xấu mà bộ đo thường bỏ sót.
[[/]]

## IN4.1 | Hai checkpoint, ba chỗ để nhìn

Bạn có hai checkpoint: bản SFT giải đúng 61 trên 100 bài toán, bản sau RL đúng 74 bài. Sếp hỏi: "RL đã đổi cái gì?" Trả lời "nó giỏi toán hơn 13 điểm" thì mới chỉ nhắc lại đề bài. Nó có đổi giọng văn không? Có bớt từ chối không? Có chỗ nào kỳ lạ mà bộ đề toán không bao giờ chạm tới?

So hai mô hình như vậy gọi là **model diffing**. Có ba tầng để nhìn:

- **Trọng số**: những con số trong file đã đổi bao nhiêu, ở lớp nào, theo mấy hướng?
- **Hành vi**: cùng một prompt, xác suất token tiếp theo lệch nhau bao nhiêu?
- **Biểu diễn**: bên trong, hai mạng còn nhìn các prompt giống nhau không?

Mỗi tầng có một điểm mù riêng.

[[6 anim]]
% scene=in4twin id=anim-in-model-diffing-1
.lens Nhìn mũi tên cam so với đám chấm xanh. Mũi tên nằm dọc theo đám chấm thì câu trả lời đổi, mũi tên vuông góc thì dài mấy cũng không ai thấy.
[[/]]

## IN4.2 | Tầng trọng số: đổi bao nhiêu, theo mấy hướng

Đặt $\Delta W=W_{\text{sau}}-W_{\text{trước}}$, tính riêng cho từng lớp. [MG1](lesson:mg-task-vectors) gọi chính phần hiệu này là task vector và đem nó đi cộng trừ. Ở đây ta chỉ đọc nó.

Con số đầu tiên là chuẩn tương đối $\|\Delta W\|/\|W\|$. Con số thứ hai cho biết thay đổi dồn vào mấy hướng. SVD ở [LA3](lesson:la-spectrum) tách $\Delta W$ thành các hướng với độ mạnh $\sigma_1\ge\sigma_2\ge\cdots$, và một cách đếm hướng hay dùng là **hạng ổn định** (stable rank):

[[10 formula]]
% công thức (giữ nguyên): \text{hạng hiệu dụng}=\frac{\|\Delta W\|_F^2}{\sigma_1^2}=\frac{\sigma_1^2+\sigma_2^2+\cdots}{\sigma_1^2}
.cap Hạng ổn định lấy tổng bình phương mọi độ mạnh, chia cho bình phương của độ mạnh lớn nhất.
[[/]]

Nếu các độ mạnh là 4, 2, 1, 1 thì ta được $22/16=1{,}375$. Ma trận có bốn hướng, nhưng gần như chỉ một hướng làm việc. Nếu cả bốn bằng nhau thì con số này là 4. Đừng lẫn với effective rank: tên ấy hay chỉ cách đếm khác, lấy $e$ mũ entropy của các độ mạnh đã chia cho tổng, và cũng bốn số trên nó cho $3{,}36$.

Lab dựng bốn lớp đồ chơi. Lớp 1, 2 và 4 có chuẩn tương đối từ $0{,}011$ tới $0{,}024$, hạng ổn định từ $1{,}85$ tới $2{,}65$. Lớp 3 có $0{,}147$ và $1{,}00$: đổi mạnh nhất, và gần như chỉ theo một hướng.

Hãy hỏi thêm mô hình được huấn luyện bằng cách nào. Nếu dùng LoRA ở [B4](lesson:b-sft) với $r=8$ thì hạng của $\Delta W$ không thể quá 8. Đó là do khuôn, không phải một phát hiện về RL, và [SF4](lesson:sft-adapters) đã nhắc rằng hạng thấp vẫn có thể là thay đổi rất lớn. Khi huấn luyện mọi tham số, [Mukherjee và cộng sự](https://arxiv.org/abs/2505.11711) báo cáo RL chỉ đổi khoảng 5% tới 30% tham số mà $\Delta W$ vẫn gần đủ hạng. [FN5](lesson:fn-weight-update) đã cho bạn thấy một phần của những con số kiểu ấy đến từ vạch chia bf16.

## IN4.3 | Đổi ít mà khác nhiều, đổi nhiều mà như không

Ai cũng muốn tin rằng $\Delta W$ nhỏ thì hành vi đổi ít. Cũng dễ hiểu, vì với hầu hết đồ vật, sửa ít thì khác ít. Hãy kiểm tra trên một lớp tuyến tính có hai trọng số, $w=(0{,}5;\,-1)$, trả lời "có" với xác suất $\sigma(w\cdot x)$, trong đó $\sigma$ là hàm sigmoid.

- Prompt thường gặp $x=(4;\,0)$: $w\cdot x=2$, xác suất "có" là $0{,}881$.
- Prompt lạ $x=(0;\,2)$: $w\cdot x=-2$, xác suất "có" là $0{,}119$.

Bản a cộng $\Delta w=(-1;\,0)$, chuẩn 1. Bản b cộng $\Delta w=(0;\,5)$, chuẩn 5. Trên prompt thường, bản a làm điểm số đổi $-1\times4=-4$, xác suất "có" rơi từ $0{,}881$ xuống $0{,}119$. Bản b làm điểm số đổi $0\times4+5\times0=0$. Thay đổi gấp năm lần về độ dài mà câu trả lời y nguyên.

:::slow Tờ hóa đơn chỉ có trà
Một quán bán trà và bánh. Hôm nay quán tăng giá bánh thêm 50 nghìn, còn giá trà chỉ tăng 2 nghìn. Khách quen gọi bốn ly trà, không gọi bánh. Hóa đơn của họ tăng $4\times2+0\times50=8$ nghìn. Mức tăng khổng lồ của bánh không hiện ra, vì nó nhân với 0.

Bảng giá là $w$, phần tăng giá là $\Delta w$, số món khách gọi là $x$. Chỉ hóa đơn của người gọi bánh mới lộ ra chỗ quán đã sửa mạnh tay nhất.
:::

Cái quyết định là tích $\Delta w\cdot x$: nó chỉ đọc phần của $\Delta w$ nằm dọc theo hướng mà dữ liệu đi qua. Bản a nhỏ nhưng nằm đúng hướng dữ liệu hay dùng. Bản b lớn nhưng vuông góc với nó.

Giờ đưa prompt lạ vào. Bản a không đổi gì. Bản b làm điểm số nhảy từ $-2$ lên 8, xác suất "có" từ $0{,}119$ thành $0{,}9997$. Một thay đổi rất to đã nằm im cho tới khi có người hỏi đúng câu.

## IN4.4 | Tầng hành vi: tìm chỗ bất đồng nhất

Vậy phải đo thẳng hành vi. Chọn một bộ prompt cố định, cho cả hai mô hình chấm cùng những token, rồi tính KL giữa hai phân phối tại từng vị trí như ở [bài 4](lesson:kl). Có đủ logit của hai bên thì cộng qua cả từ điển, khỏi phải ước lượng từ token rút ra; [KL3](lesson:kl-estimation-audit) đã giải thích vì sao cách này không bỏ sót token hiếm.

Với hai bản ở mục trước, $\mathrm{KL}(\text{trước}\,\|\,\text{sau})$ trên prompt thường là $1{,}52$ cho bản a và 0 cho bản b. Lab chạy thêm tám prompt gần giống prompt thường: bản b có KL trung bình $0{,}006$, trông như một bản sao. Thêm đúng một prompt lạ vào bộ, trung bình nhảy lên $0{,}75$. Nhưng trung vị vẫn $0{,}005$, và gần hết con số $0{,}75$ đến từ một prompt có KL $6{,}68$.

Vì thế đừng dừng ở trung bình. Hãy **xếp prompt theo KL giảm dần rồi đọc bằng mắt** mười prompt đầu bảng. Đó là nơi hai mô hình bất đồng nhất, và thường là nơi bạn hiểu ra điều gì đã đổi.

:::far Người viết trình biên dịch đã làm việc này từ lâu
Làm sao tìm lỗi trong một trình biên dịch khi chẳng ai biết đáp án đúng cho mọi chương trình? Người ta sinh thật nhiều chương trình ngẫu nhiên, đưa cùng một chương trình cho hai trình biên dịch, rồi chỉ soi những chỗ hai bên cho kết quả khác nhau. Cách ấy tên là differential testing. Xếp prompt theo KL là cùng một ý: sự bất đồng chỉ chỗ đáng đọc, dù bạn chưa biết bên nào đúng.
:::

Còn bộ prompt thì sao? Tám prompt không thấy gì lạ mới cho phép nói: tỉ lệ prompt lạ có lẽ dưới 31% (cận trên 95%, tính như ví dụ 20 câu không lỗi ở [ST2](lesson:st-testing-bootstrap)). Với 300 prompt, cận ấy là 1%. Và cả hai câu chỉ đúng cho loại prompt mà bạn đã lấy mẫu.

## IN4.5 | Tầng biểu diễn: CKA thấy gì, không thấy gì

Đôi khi hai mô hình trả lời giống nhau mà bên trong đã khác, hoặc ngược lại. Cho $n$ prompt đi qua cả hai, ghi activation ở một lớp thành hai bảng $X$ và $Y$, mỗi hàng một prompt, trừ trung bình từng cột. So từng neuron là quá khắt khe: nếu mạng sau chỉ xoay lại hệ trục thì neuron số 2 đã thành thứ khác dù thông tin còn nguyên. [Kornblith và cộng sự](https://arxiv.org/abs/1905.00414) hỏi một câu dễ chịu hơn: những prompt gần nhau ở mạng này có gần nhau ở mạng kia không?

[[27 formula]]
% công thức (giữ nguyên): \mathrm{CKA}(X,Y)=\frac{\|Y^\top X\|_F^2}{\|X^\top X\|_F\,\|Y^\top Y\|_F}
.cap Tử số lớn khi hai bảng cùng đổi theo prompt. Mẫu số chia bỏ độ lớn của từng bảng, nên nhân đôi mọi activation không làm điểm đổi.
[[/]]

Kết quả nằm giữa 0 và 1. Lab xoay hai neuron 60° rồi nhân đôi mọi số: tương quan của riêng neuron số 2 chỉ còn $0{,}49$, còn CKA vẫn là $1{,}000$. Hai đám điểm không liên quan cho $0{,}008$.

Điểm mù nằm ở phép bình phương. Hướng nào trải rộng thì góp nhiều. Lab thay hẳn nội dung của một hướng có độ lệch chuẩn $0{,}1$, trong khi hướng lớn nhất là 3, và CKA làm tròn năm chữ số vẫn bằng 1. LA3 từng cảnh báo rằng một hướng yếu đôi khi lại chính là hướng phân biệt nhãn. CKA cao nói rằng bức tranh lớn còn giữ, chưa nói chi tiết nhỏ nào còn.

## IN4.6 | Một từ điển chung cho hai mô hình

CKA cho một con số, còn ta muốn biết *khái niệm nào* mới xuất hiện. Sparse autoencoder ở [IN2](lesson:in-sae) tách activation thành các feature thưa, mỗi feature có một mũi tên decoder để dựng lại activation. [Crosscoder](https://transformer-circuits.pub/2024/crosscoders/index.html) mở rộng ý ấy: học một từ điển chung cho cả hai mô hình. Theo cách đặt của [Minder và cộng sự](https://arxiv.org/abs/2504.02922), mỗi feature có hai mũi tên decoder, một cho bản gốc và một cho bản chat, và độ dài của chúng cho biết feature thuộc về ai.

Bảng dưới đây do ta tự đặt để tập đọc, không đo từ mô hình nào. Lab tính phần của bản sau bằng độ dài ở bản sau chia cho tổng hai độ dài:

- "Tên riêng": $0{,}95$ ở bản trước, $0{,}97$ ở bản sau. Phần của bản sau là $0{,}97/(0{,}95+0{,}97)\approx0{,}51$, nên feature này là của chung.
- "Từ chối yêu cầu nguy hiểm": $0{,}03$ và $0{,}90$, phần của bản sau $0{,}97$. Có vẻ là thứ mới.
- "Nhập vai tự do": $0{,}88$ và $0{,}04$, phần của bản sau $0{,}04$. Có vẻ đã mất.

Công thức trong bài báo hơi khác, họ chia hiệu hai độ dài cho độ dài lớn hơn, nhưng đọc cùng một kiểu: gần một nửa là chung, gần 0 hoặc 1 là của riêng một bên.

Chữ "có vẻ" là cần thiết. Cũng bài báo ấy chỉ ra rằng hàm phạt L1, thứ bạn đã thấy làm co hệ số ở IN2, có thể kéo mũi tên của một bên về 0, dù khái niệm có ở cả hai. Nhiều feature trông như "chỉ có ở bản chat" là do cách huấn luyện từ điển tạo ra. Trong thí nghiệm của họ, đổi sang BatchTopK thì lỗi này giảm nhiều. Muốn chắc hơn nữa, hãy quay lại [IN3](lesson:in-interventions): gỡ feature ấy khỏi bản sau, hoặc cộng nó vào bản trước, rồi xem hành vi có đổi theo không.

## IN4.7 | Dùng vào việc gì, và khi nào phải khiêm tốn

Ba tầng ghép lại thành một quy trình. Trọng số chỉ chỗ nên nhìn, hành vi cho biết có gì đáng lo, biểu diễn giúp gọi tên nó.

- **RL đã đổi gì so với bản SFT?** Xếp prompt theo KL, đọc nhóm đầu bảng, rồi xem lớp nào có $\Delta W$ lớn và dồn vào ít hướng.
- **Student có khác teacher ở chỗ không mong muốn?** Hai bên khác kích thước thì không trừ trọng số được. Tầng hành vi và CKA vẫn dùng được.
- **Có hành vi cài sẵn không?** [Sleeper Agents](https://arxiv.org/abs/2401.05566) huấn luyện mô hình viết mã an toàn khi prompt ghi năm 2023 và chèn lỗ hổng khi ghi năm 2024. Trong thí nghiệm của họ, hành vi ấy vẫn còn sau SFT, RL và cả huấn luyện đối kháng. Đây là bản b phóng to: bộ prompt nào cũng ghi 2023 thì mọi phép đo đều sạch.

Trước khi tin một chênh lệch, hãy loại những nguyên nhân tầm thường. Hai bản có cùng chat template, cùng kiểu số, cùng cách chấm không? [TM3](lesson:tm-system-audit) khuyên mỗi lần chỉ đổi một thứ, và lời khuyên ấy dùng y nguyên ở đây. Còn khi không thấy chênh lệch, nhớ [SY1](lesson:sy-retention-evidence): "không thấy khác" chưa phải bằng chứng "không khác", bạn phải đặt trước biên chấp nhận và xem cận.

Còn một câu chưa ai trả lời trọn vẹn. Nếu bạn chỉ có trọng số của hai bản, liệu có thể nhìn các hướng mạnh nhất của $\Delta W$ mà suy ngược ra prompt nào sẽ làm hai mô hình bất đồng? Với lớp tuyến tính ở trên thì được: cứ lấy $x$ cùng hướng với $\Delta w$. Với hàng chục lớp phi tuyến chồng lên nhau thì ý ấy chỉ còn là một gợi ý để dò.

[[40 code]]
% code (giữ nguyên, rút gọn):
% """IN4 · So mô hình trước và sau post-training ở ba tầng: trọng số, hành vi, biểu diễn (mô hình đồ chơi)."""
% from math import exp, log, sqrt, cos, sin, pi
% import random
% 
% sig = lambda x: 1 / (1 + exp(-x))
% dot = lambda a, b: sum(x * y for x, y in zip(a, b))
% norm = lambda a: sqrt(dot(a, a))
% fro = lambda M: sqrt(sum(v * v for row in M for v in row))
% 
% # ---- Tầng trọng số -------------------------------------------------------------------------------
% sv = [4.0, 2.0, 1.0, 1.0]
% energy = sum(s * s for s in sv)
% print(f"giá trị kỳ dị của ΔW: {sv} -> chuẩn Frobenius {sqrt(energy):.2f}, hạng ổn định {energy:.0f}/{sv[0] ** 2:.0f} = {energy / sv[0] ** 2:.3f}")
% 
% def top_singular(M, rounds=200):
%     """Giá trị kỳ dị lớn nhất bằng phép lặp lũy thừa trên MᵀM."""
%     v = [1.0] + [0.5] * (len(M[0]) - 1)
%     for _ in range(rounds):
%         u = [dot(row, v) for row in M]
%         v = [sum(M[i][j] * u[i] for i in range(len(M))) for j in range(len(M[0]))]
%         n = norm(v); v = [x / n for x in v]
%     return norm([dot(row, v) for row in M])
% 
% rng = random.Random(4)
% size = 6
% print("\nlớp | chuẩn ΔW / chuẩn W | hạng ổn định của ΔW (tối đa 6)")
% for layer, (noise, push) in enumerate([(0.004, 0.0), (0.006, 0.0), (0.004, 0.30), (0.008, 0.0)], 1):
%     W = [[rng.gauss(0, 0.4) for _ in range(size)] for _ in range(size)]
%     a, b = [rng.gauss(0, 1) for _ in range(size)], [rng.gauss(0, 1) for _ in range(size)]
%     a, b = [x / norm(a) for x in a], [x / norm(b) for x in b]
%     D = [[rng.gauss(0, noise) + push * a[i] * b[j] for j in range(size)] for i in range(size)]
%     print(f"  {layer} |       {fro(D) / fro(W):.3f}        | {fro(D) ** 2 / top_singular(D) ** 2:.2f}")
% 
% # ---- Chuẩn nhỏ, hành vi đổi lớn -------------------------------------------------------------------
% w, usual, odd = (0.5, -1.0), (4.0, 0.0), (0.0, 2.0)
% change = {"a": (-1.0, 0.0), "b": (0.0, 5.0)}
% def kl(p, q): return p * log(p / q) + (1 - p) * log((1 - p) / (1 - q))
% print(f"\ntrước: prompt thường z = {dot(w, usual):.1f}, P(có) = {sig(dot(w, usual)):.3f} | prompt lạ z = {dot(w, odd):.1f}, P(có) = {sig(dot(w, odd)):.3f}")
% for name, d in change.items():
%     new = tuple(x + y for x, y in zip(w, d))
%     p0, p1, q0, q1 = sig(dot(w, usual)), sig(dot(new, usual)), sig(dot(w, odd)), sig(dot(new, odd))
%     print(f"Δw_{name} = {d}, chuẩn {norm(d):.0f}: prompt thường z đổi {dot(d, usual):+.1f}, P(có) {p0:.3f} -> {p1:.3f}, KL {kl(p0, p1):.3f}"
%           f" | prompt lạ z đổi {dot(d, odd):+.1f}, P(có) {q0:.3f} -> {q1:.4f}, KL {kl(q0, q1):.2f}")
% 
% # ---- Tầng hành vi: KL trên một bộ prompt cố định --------------------------------------------------
.title IN4 · Ba tầng để so hai mô hình
.prompt Tính tay hai con số trước: hạng ổn định của các độ mạnh 4, 2, 1, 1, và mức đổi điểm số $\Delta w\cdot x$ của bản b trên prompt thường. Rồi đoán xem thêm một prompt lạ vào bộ chín prompt thì trung bình hay trung vị của KL nhảy.
.explain Lab đi lần lượt ba tầng. Ở tầng trọng số, tìm lớp có chuẩn tương đối lớn và hạng ổn định gần 1. Ở tầng hành vi, so KL trung bình của bản b trước và sau khi thêm prompt lạ. Ở tầng biểu diễn, xem CKA làm tròn thành 1 dù một hướng đã bị viết lại. Mọi ma trận, prompt và feature đều là đồ chơi tự đặt.
[[/]]

[[41 conceptlab]]
% model=projection id=clab-in-model-diffing
.lens Coi trục ngang là hướng mà prompt thường gặp đi qua, còn vector dài 1 là thay đổi trọng số. Quay nó từ 0 tới 90 độ. Độ dài không đổi, nhưng phần nằm trên trục, tức phần mà prompt thường nhìn thấy, đi về đâu?
[[/]]

[[42 summary]]
.items
- Hãy so ở ba tầng: trọng số chỉ chỗ nên nhìn, hành vi cho biết có gì đáng lo, biểu diễn giúp gọi tên thay đổi.
- Hành vi đổi bao nhiêu tùy vào $\Delta W$ có nằm dọc hướng dữ liệu đi qua hay không, chuẩn của $\Delta W$ một mình chưa nói được.
- KL trung bình có thể gần 0 trong khi một prompt lệch rất xa, nên hãy xếp hạng và đọc các prompt đầu bảng.
- CKA cao nói bức tranh lớn còn giữ, nhưng nó gần như không thấy những hướng có độ trải nhỏ.
- Feature trông như chỉ có ở một bên có thể là sản phẩm của cách huấn luyện từ điển, nên cần can thiệp để xác nhận.
[[/]]

[[43 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[44 quiz]]
.qs
Q: $\Delta W$ của một lớp có ba giá trị kỳ dị 3, 3, 0. Hạng ổn định, tức tổng bình phương chia cho bình phương lớn nhất, bằng bao nhiêu?
A) 1
B) 3
C) 6
*D) 2
>A) Ra 1 là khi chỉ một hướng làm việc. Ở đây hướng thứ hai mạnh ngang hướng thứ nhất.
>B) Bạn đếm cả ba hướng, hoặc chia tổng bình phương cho 6. Hướng có độ mạnh 0 không góp gì.
>C) Bạn đã cộng các độ mạnh, $3+3+0$. Công thức cộng bình phương, rồi còn chia cho bình phương lớn nhất.
E: $(9+9+0)/9=2$: thay đổi chia đều cho hai hướng. Hướng thứ ba có độ mạnh bằng 0 nên không được đếm.
S: IN4.2

Q: $w=(1;\,1)$, cộng $\Delta w=(0;\,4)$. Prompt $x=(2;\,0)$ đổi điểm số bao nhiêu?
*A) 0
B) 4
C) 8
D) 2
>B) Đó là độ dài của $\Delta w$. Điểm số chỉ nhận phần của $\Delta w$ nằm dọc theo $x$.
>C) Bạn đã nhân hai độ dài, $4\times2$. Phép ấy chỉ đúng khi hai vector cùng hướng, còn ở đây chúng vuông góc.
>D) Đó là điểm số $w\cdot x$ trước khi sửa. Câu hỏi là điểm số đổi thêm bao nhiêu.
E: $\Delta w\cdot x=0\times2+4\times0=0$. Thay đổi vuông góc với đầu vào thì đầu vào ấy không thấy gì, dù thay đổi rất dài.
S: IN4.3

Q: Trên 1.000 prompt, KL trung bình là $0{,}01$ và có đúng một prompt KL bằng 9. Bạn nên làm gì tiếp?
A) Kết luận hai bản như nhau vì trung bình rất nhỏ
B) Bỏ prompt ấy ra vì nó là một giá trị ngoại lai
*C) Đọc prompt ấy rồi thử thêm các prompt tương tự
D) Lấy thêm 1.000 prompt cùng loại cho chắc chắn
>A) Trung bình nhỏ vì 999 prompt kia che đi. Riêng prompt này đã góp $0{,}009$ trong $0{,}01$.
>B) Khi so hai mô hình, chỗ lệch xa nhất chính là thứ bạn đi tìm. Bỏ nó đi là vứt mất manh mối.
>D) Prompt cùng loại phần lớn sẽ lại cho KL gần 0. Bạn cần thêm prompt giống cái đang lệch.
E: $9/1.000=0{,}009$, nên gần hết trung bình đến từ một prompt. Nó có thể là cửa vào một hành vi mà bộ đo thường không chạm tới.
S: IN4.4

Q: Đồng nghiệp fine-tune bằng LoRA $r=4$ rồi báo cáo: "$\Delta W$ có hạng tối đa 4, vậy kỹ năng này vốn đơn giản." Lỗ hổng nằm ở đâu?
A) Hạng phải đo trên trọng số sau, không đo trên phần đổi
*B) Hạng thấp là do LoRA áp sẵn, kỹ năng nào cũng vậy
C) Hạng 4 đã là cao, nên kỹ năng này phải phức tạp
D) LoRA đóng băng trọng số gốc nên phần đổi bằng 0
>A) Trọng số sau thường đủ hạng dù ta sửa ít hay nhiều. Muốn biết đã sửa gì thì phải nhìn phần đổi.
>C) Bạn vẫn đang đọc con số 4 như một thông tin về kỹ năng. Nó do người chọn $r$ quyết định từ trước.
>D) Trọng số gốc đứng yên, nhưng nhánh phụ $sBA$ được cộng vào khi gộp, và đó chính là phần đổi.
E: Tích của hai ma trận gầy có $r=4$ thì hạng không thể quá 4, dù dạy kỹ năng gì. Con số ấy kể về khuôn, chưa kể về kỹ năng.
S: IN4.2

Q: CKA giữa hai mô hình ở mọi lớp đều trên $0{,}99$. Điều nào vẫn có thể xảy ra?
*A) Một hướng độ trải nhỏ đã đổi hẳn và kéo theo hành vi
B) Hai đám điểm không còn liên hệ gì với nhau nữa
C) Các prompt gần nhau ở mạng này nay xa nhau ở mạng kia
D) Hướng trải rộng nhất đã bị thay hẳn bằng nhiễu
>B) Hai đám điểm không liên quan cho CKA gần 0. Trong lab là $0{,}008$.
>C) Đây chính là điều CKA đo. Nếu quan hệ gần xa đổi trên diện rộng thì điểm đã tụt.
>D) Hướng trải rộng nhất góp nhiều nhất vào CKA. Thay nó bằng nhiễu thì điểm phải giảm rõ.
E: CKA bị các hướng trải rộng chi phối. Lab viết lại hẳn một hướng nhỏ mà CKA vẫn làm tròn thành 1, trong khi một hướng nhỏ vẫn có thể quyết định câu trả lời.
S: IN4.5

Q: Từ điển chung báo một feature có mũi tên $0{,}02$ ở bản gốc và $0{,}95$ ở bản chat. Việc gì cho bằng chứng mạnh nhất rằng feature này là mới và có tác dụng?
A) Đọc các ví dụ rồi đặt cho nó một cái tên rõ nghĩa
B) Tính phần của bản chat, được khoảng $0{,}98$
C) Đếm xem feature bật trên bao nhiêu prompt
*D) Học lại với hàm phạt khác, rồi can thiệp lên nó
>A) Cái tên giúp bạn kể chuyện, nhưng không cho biết bản gốc có khái niệm ấy không, cũng không cho biết mô hình có dùng nó không.
>B) Con số này chỉ viết lại hai độ dài đã có. Nếu phạt L1 đã kéo mũi tên của bản gốc về 0 thì nó sai theo.
>C) Bật nhiều hay ít cho biết feature hay gặp tới đâu. Nó chưa đụng tới chữ "mới" lẫn chữ "có tác dụng".
E: Phạt L1 có thể kéo mũi tên của một bên về 0 dù khái niệm có ở cả hai. Đổi hàm phạt kiểm tra chữ "mới", can thiệp kiểm tra chữ "có tác dụng".
S: IN4.6

[[/]]
