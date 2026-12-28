@lesson ov-rollouts | OV2 | Ai Viết Tiền Tố, Và Hỏi Teacher Ở Đâu: Semi-OPD, SR-OPD, DIAL-OPD
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.p.h3.p.p.p.p.h3.p.p.p.formula.p.h3.p.ul.p.p.h3.p.p.formula.p.p.ul.p.h3.p.p.h3.p.ul.p.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Ai viết tiền tố, và hỏi teacher ở đâu: Semi-OPD, SR-OPD, DIAL-OPD
@short
Viết câu nào, hỏi câu nào, học token nào
@lede
Mười hai câu trả lời, 8.500 token teacher phải đọc. Ba bài báo cắt hóa đơn ấy ở ba chỗ khác nhau, và một trong ba thật ra không bớt cho teacher token nào.
@studio
- Giải thích cho một bạn vì sao DIAL-OPD giữ 40% token mà teacher vẫn đọc đủ 100%.
- Câu sai dài của đề B dài bao nhiêu token thì hai câu sai bằng điểm nhau? Lập phương trình từ công thức điểm rồi thử lại bằng lab.
- Bạn có 2.000 đề, một teacher đắt, và student đúng 95% số đề. Chọn một trong ba cách, ước lượng tỉ lệ nhóm hỗn hợp, và viết ra ba điều phải đo trước khi tin kết quả.
@body

[[0 meaning]]
.why Teacher thường là phần đắt nhất của OPD, và người ta hay trả tiền cho nó mà không hỏi khoản nào đáng. Bài này tách hóa đơn thành ba khoản, rồi xem ba bài báo mỗi bài bỏ khoản nào, chọn bằng tín hiệu gì, và để mất những gì.
.learn
- Nói được Semi-OPD, SR-OPD và DIAL-OPD mỗi bên bỏ khoản nào trong vòng OPD, chọn bằng tín hiệu gì.
- Tính tay điểm chọn câu của SR-OPD và điểm chọn token của DIAL-OPD.
- Lập hóa đơn token teacher cho một batch, và chỉ ra phần dữ liệu không còn ai đại diện.
.pre Bài 3 về vòng OPD, KD2 về gradient từ token lấy mẫu, OD2 về dữ liệu cũ và mới, OD3 về chia cho xác suất được hỏi, KD6 về chọn token theo mức bất đồng.
.next OV3 hỏi câu tiếp theo: tại một vị trí đã chọn, so bao nhiêu token của từ vựng. OV5 dùng lại độ trùng top-k để chọn teacher.
[[/]]

## OV2.1 | Ba lần mở ví

Batch của bạn có ba đề, student viết bốn câu cho mỗi đề, và teacher phải đọc cả đề lẫn câu trước khi chấm. Với độ dài mà ta sẽ dùng suốt bài này, một lượt như thế tốn 8.500 token đầu vào của teacher.

Vòng OPD ở [bài 3](lesson:opd) mở ví ở ba chỗ. Student viết câu mới ở mỗi bước, teacher đọc mọi câu, loss tính trên mọi token. Ba bài báo ra trong tháng 10 năm 2026, mỗi bài hỏi về một chỗ: khoản này có cần không? Semi-OPD bỏ việc viết lại, SR-OPD chỉ gửi vài câu, DIAL-OPD chỉ học vài token.

Đây là núm ① trên bản đồ ở [OV1](lesson:ov-map): ai viết tiền tố, và hỏi teacher ở đâu. Cả ba đều là bản in trước, chưa được nhiều nhóm làm lại.

[[5 anim]]
% scene=ov2dial id=anim-ov-rollouts-1
.lens Dừng ở bước hai rồi vặn $\beta$ từ từ. Nhìn E và F: một token rớt sớm vì cả hai bên đều coi là hiếm, token kia chỉ rớt khi bạn vặn quá tay.
[[/]]

## OV2.2 | Viết một lần, học nhiều lượt

Trước khi huấn luyện, student ban đầu, gọi là $\pi_0$, viết sẵn một câu cho mỗi đề. Teacher chấm hết một lần rồi được tắt đi. Từ đó tới cuối, student học trên đúng chồng câu cũ ấy.

[[8 formula]]
% công thức (giữ nguyên): \hat A_t=\log\pi_T(\hat y_t\mid x,\hat y_{<t})-\log\pi_\theta(\hat y_t\mid x,\hat y_{<t}),\qquad \hat y\sim\pi_0
.cap Điểm của token thứ $t$: log-xác suất teacher cho nó, trừ log-xác suất student hiện tại cho nó. Câu $\hat y$ thì do student ban đầu viết.
[[/]]

Loss vẫn là loss của OPD, chỉ khác người viết câu $\hat y$. Số hạng thứ hai thuộc về student hiện tại nên được tính lại ở mỗi bước, và tín hiệu dạy vẫn đổi dần. Số hạng thứ nhất đứng yên, vì teacher đóng băng và tiền tố không đổi. [KD4](lesson:kd-contracts) đã nói về kho điểm như thế: student cập nhật bao nhiêu lần, điểm của teacher đóng băng vẫn dùng lại được.

Lượt đầu qua batch, teacher vẫn đọc đủ 8.500 token như OPD. Từ lượt thứ hai, nó không phải đọc gì nữa.

[OD2](lesson:od-state-coverage) đã cảnh báo cái giá: dữ liệu cũ phản ánh những chỗ student *từng* đi tới. Ở đó ta cân nhắc trộn cũ với mới, còn Semi-OPD chỉ dùng cái cũ nhất.

## OV2.3 | Vì sao câu cũ lại thắng?

Tác giả so hai cách trên 17 cặp teacher và student, lấy trung bình trên AIME 2024, 2025, 2026 và HMMT tháng 2 năm 2026. Semi-OPD hơn ở 14 cặp. Ví dụ Qwen3-1.7B học từ Qwen3-4B-Instruct-2507 với cùng giới hạn 4.096 token mỗi câu: tới bước cuối, Semi-OPD cao hơn OPD 9,5 điểm phần trăm.

Theo họ, câu do student hiện tại viết chưa chắc hợp với teacher. Trong 15 trên 16 cặp được đo, câu của OPD ngày một dài ra, tới cuối dài hơn câu của Semi-OPD từ 7% tới 113%. Teacher phải chấm những đoạn ngày càng lạ với nó. Câu của $\pi_0$ ngắn hơn mà vẫn đi trọn từ đề tới đáp án.

Để đoán trước ai thắng, họ đo **độ trùng top-k**: ở mỗi vị trí lấy 64 token đứng đầu của mỗi bên, xem bao nhiêu phần có mặt ở cả hai. Độ trùng càng thấp, Semi-OPD càng lợi (tương quan $-0{,}73$). Ba cặp nó thua ở bước cuối có độ trùng 72,0%, 86,8% và 89,3%, thua từ 0,1 tới 2,6 điểm. Đó không phải vạch cứng: ở cặp 73,9% nó lại thắng. [OV5](lesson:ov-teacher-fit) sẽ mổ kỹ thước đo này.

Rất dễ đọc kết quả này thành "student tự viết là thừa", vì câu mới đã thua câu cũ. Nhưng câu cũ cũng do student viết. Thay chúng bằng câu của teacher thì điểm kém đi. Và nếu $\pi_0$ là mô hình base, câu đầu tiên quá yếu, Semi-OPD thua OPD.

Còn con số "nhanh hơn 11,4 lần" so bên viết tối đa 4.096 token với bên 16.384. Khi OPD cũng bị cắt ở 4.096, cùng cặp ấy chỉ còn chênh 2,3 lần.

## OV2.4 | Gửi câu nào cho teacher đọc?

SR-OPD vẫn cho student viết câu mới, nhưng chọn câu trước khi teacher đọc chữ nào. Mỗi đề có bốn câu, được một bộ chấm tự động ghi đúng hay sai, rồi qua hai cửa.

Cửa thứ nhất chọn đề: chỉ giữ đề có cả câu đúng lẫn câu sai. Đó là "nhóm hỗn hợp" ở [GR1](lesson:gr-group-design), nhưng lý do khác. Ở GR1, nhóm đồng điểm cho advantage bằng 0. Ở đây teacher vẫn dạy được trên một đề toàn sai, chỉ là cửa thứ hai cần một câu đúng để so.

Cửa thứ hai chọn câu, và chỉ **một** câu sai cho mỗi đề được đi tiếp. Lấy vector ẩn của student tại 16 mốc cách đều trên câu sai, so với 16 mốc trên câu đúng, được độ giống $s$ từ 0 tới 1. Rồi xem câu sai tụt bao nhiêu so với mức giống nhất nó từng đạt.

[[21 formula]]
% công thức (giữ nguyên): d_j=\max_{i\le j}s_i-s_j,\qquad A_n=\frac1{M-1}\sum_{j=1}^{M-1}\frac{d_j+d_{j+1}}2,\qquad S_n=A_n\,\frac{C_{\min}}{C_n}
.cap Từ trái sang: phần tụt tại mốc $j$, diện tích của phần tụt trên $M$ mốc, và điểm chọn câu sau khi giảm giá cho câu dài.
[[/]]

$A_n$ là diện tích của phần tụt ở câu $n$, đừng lẫn với advantage $\hat A_t$. $C_n$ là số token teacher phải đọc, gồm cả đề, còn $C_{\min}$ là giá của câu sai rẻ nhất trong đề ấy. Câu có $S_n$ cao nhất được gửi.

## OV2.5 | Tính tay: hai câu sai, một suất

Trong batch đồ chơi của ta, mỗi đề dài 100 token. Đề A đúng cả bốn câu, dài 300, 400, 300, 400. Đề C sai cả bốn, dài 900, 1.000, 800, 900. Đề B đúng hai câu dài 400 và 500, sai hai câu dài 500 và 900. Chỉ đề B qua cửa thứ nhất. Đo ở năm mốc cho gọn:

- Câu sai ngắn: $s=0{,}9;\ 0{,}9;\ 0{,}5;\ 0{,}9;\ 0{,}9$. Phần tụt là $0;\ 0;\ 0{,}4;\ 0;\ 0$, diện tích $0{,}100$. Teacher phải đọc 600 token.
- Câu sai dài: $s=0{,}9;\ 0{,}9;\ 0{,}7;\ 0{,}6;\ 0{,}5$. Phần tụt là $0;\ 0;\ 0{,}2;\ 0{,}3;\ 0{,}4$, diện tích $0{,}175$. Teacher phải đọc 1.000 token.

:::slow Con số 0,100 và 0,175 cộng ra thế nào?
Năm mốc chia câu thành bốn đoạn bằng nhau. Ở mỗi đoạn, lấy trung bình phần tụt của hai đầu, rồi lấy trung bình bốn đoạn. Câu ngắn: $0;\ 0{,}2;\ 0{,}2;\ 0$, cộng được $0{,}4$, chia 4 ra $0{,}100$. Câu dài: $0;\ 0{,}1;\ 0{,}25;\ 0{,}35$, cộng được $0{,}7$, chia 4 ra $0{,}175$. Câu ngắn tụt rất sâu nhưng chỉ dính vào hai đoạn. Câu dài đã tụt thì không lên lại, nên ba đoạn cuối đều góp.
:::

Chỗ tụt sâu nhất của hai câu bằng nhau, đều $0{,}4$. Diện tích mới phân biệt được câu tự sửa với câu lạc hẳn. Nhân với giá: câu ngắn được $0{,}100\times600/600=0{,}100$, câu dài được $0{,}175\times600/1\,000=0{,}105$. Câu dài được gửi. Nếu nó dài 1.000 token, điểm còn $0{,}0955$ và câu ngắn thắng.

Trong thí nghiệm của bài báo, trên ba cặp mô hình và sáu bộ đề toán, teacher chỉ đọc 3,46% tới 5,02% số token đầu vào so với OPD thường, còn điểm trung bình lệch không quá 0,09 điểm. Diện tích có hơn khoảng cách trung bình đơn giản hay không thì ba lần chạy chưa đủ để nói. Hóa đơn ấy cũng chưa tính công viết bốn câu, chấm đúng sai và so vector ẩn.

## OV2.6 | Đọc hết rồi thì học ở token nào?

DIAL-OPD chọn sau khi teacher đã chấm mọi token. Nó giả định student nhỏ không học nổi mọi tín hiệu nhiễu: với Qwen3-0.6B, bỏ bừa 20% token đã đưa MATH-500 từ 30,2% lên 38,4%.

Chọn có chủ ý thì cách tự nhiên là lấy chỗ hai bên bất đồng nhất. Gọi $p$ là xác suất student cho token, $q$ là của teacher, và $r=\log q-\log p$. Ta lấy những token có $|r|$ lớn. [KD6.11](lesson:paper-kl-free-opd) chọn theo kiểu này, và đã nhắc: đây là tỉ số, nên token cực hiếm ở cả hai mô hình vẫn có thể lọt vào.

Cặp $(p;\,q)=(0{,}08;\,0{,}8)$ và cặp $(0{,}0001;\,0{,}001)$ có cùng $r\approx2{,}303$. Ở cặp đầu, teacher ủng hộ thật sự. Ở cặp sau, cả hai cùng coi token là gần như không thể. Khi giữ 10% token có $|r|$ lớn nhất, loại sau (cả hai cho không quá 1%) chiếm 20,6% số token mà tới 49,8% tổng $|r|$.

[[31 formula]]
% công thức (giữ nguyên): s_\beta=L(p,q)^{\beta}\,|r|=|r|^{1-\beta}\,|q-p|^{\beta},\qquad L(p,q)=\frac{q-p}{\log q-\log p}
.cap Điểm chọn token: độ lớn của log-tỉ số, nhân với một thước đo xem token này thường hay hiếm, nâng lên lũy thừa $\beta$.
[[/]]

$L$ là trung bình logarit, một con số nằm giữa $p$ và $q$, nên nó nhỏ khi cả hai cùng nhỏ. $\beta$ là núm: $\beta=0$ chỉ nhìn tỉ số, $\beta=1$ nhìn hiệu xác suất.

Thử với sáu token tự đặt, ghi $p$ rồi $q$, và chỉ giữ hai:

- A: $0{,}08$ và $0{,}8$
- B: $0{,}0001$ và $0{,}002$
- C: $0{,}6$ và $0{,}3$
- D: $0{,}9$ và $0{,}85$
- E: $0{,}004$ và $0{,}00002$
- F: $0{,}5$ và $0{,}000001$

Với $\beta=0$, hai điểm cao nhất là F ($13{,}12$) và E ($5{,}30$), mà E thì cả hai đều cho dưới 1%. Với $\beta=1$, được giữ là A ($0{,}72$) và F ($0{,}50$), còn E rơi xuống $0{,}004$. Với $\beta=2$, được giữ là A và C, còn F tụt xuống $0{,}019$.

Mất F mới đáng lo: student đặt nửa niềm tin vào một thứ teacher coi là vô lý, đúng loại "rất tự tin mà sai" ở [OD3](lesson:od-query-design). Trong bài báo, điểm thi cũng cao nhất ở quanh $\beta=1$.

## OV2.7 | Một con số đẹp, đọc cho kỹ

Giữ 40% token, DIAL-OPD hơn OPD thường ở cả bốn cặp Qwen3 trên trung bình bảy bộ toán, nhiều nhất là 5,25 điểm (teacher 4B, student 0.6B, $\beta=1$). Con số hay được kể lại là AIME25 Pass@16, tỉ lệ đề có ít nhất một lần đúng trong 16 lần viết: từ 13,33% lên 26,67%, ở riêng cặp teacher 8B, student 1.7B, với $\beta=1{,}2$.

AIME25 có 30 đề, nên đó là từ 4 đề lên 8 đề. Cùng chỉ số, cùng $\beta$, cặp teacher 4B và student 0.6B lại đi từ 10,0% xuống 3,3%, tức từ 3 đề còn 1. Chênh vài đề thì hãy đặt khoảng tin cậy như ở [ST2](lesson:st-testing-bootstrap) trước khi tin. Mọi student ở đây đều xuất phát từ bản base.

## OV2.8 | Bốn hóa đơn, và phần không ai đại diện

Cho batch của ta chạy hai lượt, giả sử độ dài và kết quả chấm không đổi:

- OPD thường: teacher đọc 17.000 token, mỗi lượt 7.300 token vào loss.
- Semi-OPD: đọc 8.500, vào loss 7.300.
- SR-OPD: đọc 2.000, vào loss 900.
- DIAL-OPD giữ 40%: đọc 17.000, vào loss 2.920.

DIAL-OPD không bớt cho teacher một token nào. OD3.5 đã nói trước: teacher vẫn phải đọc cả câu, và ở đây còn phải chấm hết mới biết giữ chỗ nào.

OD3 cho phép hỏi thưa, miễn là tung đồng xu với xác suất biết trước rồi chia cho xác suất ấy. Ở đây SR-OPD và DIAL-OPD chọn theo luật cứng, không có xác suất nào để chia. Trên sáu token vừa rồi, trung bình $r$ là $-2{,}31$, còn trung bình của hai token được giữ ở $\beta=1$ là $-5{,}41$. Chọn hai token ngẫu nhiên thì trung bình qua mọi cặp trở về đúng $-2{,}31$.

Semi-OPD thì lấy token từ $\pi_0$ nhưng không nhân tỉ số $\pi_\theta/\pi_0$. Khi student đã đổi, phép trung bình ở [KD2.2](lesson:kd-estimators) không còn cho đúng gradient của KL.

:::far Prioritized replay cũng ưu tiên chỗ sai nhiều, và có trả nợ
[R20](lesson:rl-dqn-family) kể cách DQN ôn lại những bước đi có sai số lớn. Tín hiệu chọn giống DIAL-OPD: chỗ nào lệch nhiều thì học trước. Nhưng ở đó việc chọn vẫn ngẫu nhiên, chỉ là xác suất không đều, nên mỗi mẫu đi kèm một trọng số để kéo trung bình về gần chỗ cũ. DIAL-OPD lấy hẳn nhóm đứng đầu, nên không có xác suất để tính trọng số. Nếu rút token với xác suất tăng theo $s_\beta$ rồi chia lại thì được gì, mất gì?
:::

Cả ba đã rời mục tiêu "khớp teacher ở mọi nơi student đang đi qua". Semi-OPD khớp ở nơi student cũ từng đi, hai cách kia khớp ở nơi ta cho là đáng. Hãy ghi rõ phần bị bỏ: đề mà student luôn sai không bao giờ được SR-OPD gửi đi, và đó có thể là đề bạn muốn nó học nhất.

SR-OPD để ngỏ việc ghép chọn câu với chọn token. Nếu ghép thật, tín hiệu nào chọn trước, và làm sao biết hai bộ lọc không cùng vứt đi một loại lỗi?

[[46 code]]
% code (giữ nguyên, rút gọn):
% """OV2: ai viết tiền tố, hỏi teacher ở câu nào, học ở token nào. Mọi số liệu là đồ chơi tự đặt."""
% from math import log
% 
% # --- Một batch nhỏ: ba đề, mỗi đề bốn câu. Mỗi câu ghi (độ dài, đúng hay sai). Đề nào cũng dài 100 token.
% PROMPT = 100
% BATCH = {
%     'A': [(300, 1), (400, 1), (300, 1), (400, 1)],
%     'B': [(400, 1), (500, 1), (500, 0), (900, 0)],
%     'C': [(900, 0), (1000, 0), (800, 0), (900, 0)],
% }
% 
% # Độ giống giữa vector ẩn của câu sai và của câu đúng, đo ở năm mốc 0%, 25%, 50%, 75%, 100% của câu.
% ALIGN = {'B3': [.9, .9, .5, .9, .9], 'B4': [.9, .9, .7, .6, .5]}
% 
% 
% def departure(s):
%     """Diện tích lệch kéo dài (PDA): mức giống cao nhất đã đạt trừ mức hiện tại, lấy diện tích hình thang."""
%     best, d = 0, []
%     for x in s:
%         best = max(best, x)
%         d.append(best - x)
%     return d, sum((a + b) / 2 for a, b in zip(d, d[1:])) / (len(d) - 1)
% 
% 
% print('1) SR-OPD chọn câu nào của đề B?')
% cost = {'B3': PROMPT + 500, 'B4': PROMPT + 900}
% cmin = min(cost.values())
% score = {}
% for name, s in ALIGN.items():
%     d, area = departure(s)
%     score[name] = area * cmin / cost[name]
%     print(f'   {name}: lệch lớn nhất {max(d):.2f}, diện tích {area:.3f}, giá {cost[name]} token, điểm {score[name]:.4f}')
% pick = max(score, key=score.get)
% print('   câu được gửi:', pick)
% area4 = departure(ALIGN['B4'])[1]
% print(f'   nếu B4 dài 1.000 token: điểm {area4 * 600 / 1100:.4f}, B3 thắng')
% 
% print('\n2) Hóa đơn token đầu vào của teacher, sau một và hai lượt qua batch')
% full = sum(PROMPT + n for g in BATCH.values() for n, _ in g)
% answer = sum(n for g in BATCH.values() for n, _ in g)
% sr = cost[pick]
% rows = [('OPD thường', full, full, answer), ('Semi-OPD', full, 0, answer),
%         ('SR-OPD', sr, sr, sr - PROMPT), ('DIAL-OPD giữ 40%', full, full, round(.4 * answer))]
% for name, first, later, loss in rows:
%     print(f'   {name:17s} lượt 1: {first:6d}   hai lượt: {first + later:6d}   token vào loss mỗi lượt: {loss}')
.title OV2 · Hóa đơn, câu được gửi, token được giữ
.prompt Lab có năm phần theo đúng thứ tự của bài. Trước khi chạy, hãy đoán hai dòng: SR-OPD tốn bao nhiêu phần trăm token teacher so với OPD ở lượt đầu, và ở $\beta=1{,}3$ thì F còn được giữ không.
.explain Nhìn hai chỗ. Ở phần 1, chỗ tụt sâu nhất của hai câu bằng nhau mà diện tích thì khác. Ở phần 3, cặp được giữ đổi từ "A và F" sang "A và C" ngay khi $\beta$ đi từ $1{,}2$ sang $1{,}3$. Batch và sáu token là số tự đặt. Chỉ hai tỉ lệ AIME25 ở phần 5 lấy từ bài báo.
[[/]]

[[47 conceptlab]]
% model=resampling id=clab-ov-rollouts
.lens Kéo độ ưu tiên $w$ lên từ 1 và xem trung bình rời khỏi giá trị thật bao xa. SR-OPD và DIAL-OPD cũng ưu tiên một loại câu, một loại token, và không bù lại độ lệch này.
[[/]]

[[48 summary]]
.items
- Semi-OPD học trên câu do student ban đầu viết sẵn, nên từ lượt thứ hai teacher không phải đọc gì. Nó hay thắng khi độ trùng top-k thấp, và cần student ban đầu đủ tốt.
- SR-OPD chỉ gửi một câu sai của mỗi đề vừa có câu đúng vừa có câu sai: câu lạc lâu nhất tính trên mỗi token phải đọc.
- DIAL-OPD chấm hết rồi mới chọn token. Nhân thêm độ lớn của xác suất giúp tránh những token mà cả hai mô hình đều coi là gần như không thể.
- Không phương pháp nào nhân lại trọng số cho phần bị bỏ, nên mục tiêu đã đổi. Hãy ghi rõ loại đề, loại token nào không còn ai đại diện.
[[/]]

[[49 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[50 quiz]]
.qs
Q: Batch có hai đề, mỗi đề hai câu, mỗi câu dài 400 token, đề dài 100 token. Chạy bốn lượt với cùng độ dài. Teacher đọc bao nhiêu token với OPD thường và với Semi-OPD?
A) 8.000 và 8.000
*B) 8.000 và 2.000
C) 2.000 và 8.000
D) 6.400 và 1.600
>A) Bạn cho Semi-OPD chấm lại ở mỗi lượt. Câu và teacher đều đứng yên, nên điểm của lượt đầu được dùng lại.
>C) Bạn đã đổi chỗ hai phương pháp. OPD thường mới là bên có câu mới ở mỗi lượt, nên teacher phải đọc lại.
>D) Bạn quên phần đề. Teacher đọc cả đề lẫn câu, tức 500 token cho mỗi câu chứ không phải 400.
E: Mỗi lượt là $4\times(100+400)=2\,000$ token. OPD đọc bốn lượt, Semi-OPD chỉ đọc lượt đầu rồi cất điểm lại.
S: OV2.2

Q: Trong SR-OPD, câu sai M có diện tích tụt $0{,}20$ và tốn 500 token, câu sai N có diện tích $0{,}30$ và tốn 1.000 token. Câu nào được gửi?
A) N, vì nó lạc lâu hơn hẳn câu M
B) Cả hai, vì đề này là đề hỗn hợp
C) Không câu nào, vì cả hai đều sai
*D) M, vì lạc nhiều trên mỗi token
>A) Bạn mới so diện tích. Điểm còn nhân với $C_{\min}/C_n$, nên câu đắt gấp đôi phải lạc hơn gấp đôi mới thắng.
>B) Qua cửa thứ nhất mới là được xét. Ở cửa thứ hai, mỗi đề chỉ có một câu sai được gửi.
>C) Câu sai chính là câu SR-OPD muốn gửi. Câu đúng chỉ ở lại làm mốc để so vector ẩn.
E: So $A_n/C_n$: M được $0{,}20/500=0{,}0004$, N được $0{,}30/1\,000=0{,}0003$. M thắng dù diện tích nhỏ hơn.
S: OV2.5

Q: Student sai cả bốn câu của một đề rất khó. SR-OPD làm gì với đề ấy?
*A) Bỏ qua, vì không có câu đúng để so
B) Gửi câu sai rẻ nhất để tiết kiệm token
C) Gửi cả bốn câu, vì câu nào cũng có lỗi
D) Viết thêm câu tới khi có một câu đúng
>B) Giá chỉ được xét ở cửa thứ hai. Đề này dừng ở cửa thứ nhất vì thiếu câu đúng.
>C) Nghe hợp lý, vì teacher vẫn dạy được ở đây. Nhưng luật cần một câu đúng để đo câu sai lạc bao xa.
>D) SR-OPD không viết thêm. Nó chỉ chọn trong số câu đã có, mỗi đề bốn câu.
E: Cửa thứ nhất chỉ giữ đề có cả câu đúng lẫn câu sai. Vì vậy đề mà student luôn sai không được dạy bằng cách này, dù đó có thể là đề cần dạy nhất.
S: OV2.4

Q: Token X có $p=0{,}001$ và $q=0{,}01$. Token Y có $p=0{,}05$ và $q=0{,}5$. DIAL-OPD với $\beta=0$ và với $\beta=1$ xếp hạng hai token ra sao?
A) Y hơn ở $\beta=0$, bằng nhau ở $\beta=1$
B) X hơn ở $\beta=0$, Y hơn ở $\beta=1$
*C) Bằng nhau ở $\beta=0$, Y hơn ở $\beta=1$
D) Bằng nhau ở cả $\beta=0$ lẫn $\beta=1$
>A) Bạn đã đổi vai hai mức. $\beta=0$ chỉ nhìn tỉ số, $\beta=1$ mới nhìn hiệu xác suất.
>B) X hiếm hơn, nhưng $\beta=0$ không biết điều đó. Hãy tính $q/p$ của từng token.
>D) Ở $\beta=1$, điểm là $|q-p|$. Hai token có cùng tỉ số nhưng hiệu thì khác nhau rất xa.
E: Cả hai có tỉ số 10 nên $|r|$ bằng nhau. Với $\beta=1$, điểm là $|q-p|$: $0{,}009$ cho X và $0{,}45$ cho Y.
S: OV2.6

Q: Bạn giữ 40% token theo điểm của DIAL-OPD. Chi phí token đầu vào của teacher thay đổi thế nào so với OPD thường?
A) Còn khoảng 40%
*B) Giữ nguyên
C) Còn khoảng 16%
D) Tăng thêm 40%
>A) 40% là phần token đi vào loss. Muốn biết giữ token nào, teacher đã phải chấm hết cả câu rồi.
>C) Bạn nhân 40% hai lần, một lần cho lượt đọc và một lần cho loss. Lượt đọc không hề giảm.
>D) Điểm chọn token tính từ $p$ và $q$ đã có sẵn, nên không phải gọi teacher thêm lần nào.
E: Phải chấm mọi token thì mới tính được điểm để chọn. Chỉ số token đi vào loss là giảm.
S: OV2.8

Q: Bạn luôn giữ hai token có điểm cao nhất trong sáu token, rồi chia tổng loss cho hai. Kết quả so với trung bình của cả sáu thì sao?
A) Bằng đúng con số ấy, vì đã chia cho hai
B) Bằng nhau nếu nhân thêm với tỉ lệ $2/6$
C) Bằng nhau về kỳ vọng, khác ở phương sai
*D) Là trung bình của phần được chọn, hay lệch
>A) Chia cho hai cho bạn trung bình của hai token ấy. Bốn token kia không góp mặt ở đâu cả.
>B) Tỉ lệ $2/6$ là số token được giữ, không phải xác suất chọn. Token đứng đầu luôn được chọn, token cuối không bao giờ.
>C) Điều đó đúng khi chọn ngẫu nhiên đều. Ở đây không có đồng xu nào, nên lần nào cũng lệch về cùng một phía.
E: Luật cứng không có xác suất chọn để chia như ở OD3. Trong bài, trung bình của phần được giữ là $-5{,}41$, còn của cả sáu là $-2{,}31$.
S: OV2.8

[[/]]
