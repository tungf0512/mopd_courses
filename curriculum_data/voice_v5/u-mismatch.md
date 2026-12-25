@lesson u-mismatch | U3 | Độ lệch Train–Inference: Khi "on-policy" không còn là on-policy
@sig meaning.p.analogy.h3.ul.anim.conceptlab.h3.mathdeep.cards2.p.viz.key.code.anim.h3.ol.p.summary.reflist.h3.p.p.h3.p.p.h3.p.p.h3.p.quiz
@title
Lệch giữa train và inference: khi on-policy không còn là on-policy
@short
Lệch train–inference
@lede
Cùng một bộ trọng số, chạy trên hai phần mềm, lại cho hai xác suất khác nhau. Chênh lệch bé xíu ấy có thể làm cả một lần huấn luyện RL sụp đổ. Bài này nối tiếp chương IcePop: lệch từ đâu ra, và người ta sửa nó bằng những cách nào.
@studio
- Một bạn thắc mắc: "Trọng số giống hệt nhau thì xác suất phải giống hệt nhau chứ?" Hãy giải thích bằng một phép cộng số thực và một ví dụ về MoE, rồi nói trong trường hợp nào thì bạn ấy đúng.
- Tự viết lại công thức TIS từ policy gradient thông thường. Chỉ ra phép cắt trần đổi điều gì về mặt kỳ vọng, và vì sao sửa ở từng token chưa phải là sửa cho cả câu.
- Lần chạy RL của bạn sụp ở bước 2.000. Bạn nghi do lệch engine, đồng nghiệp nghi do policy cũ. Hãy thiết kế một phép đo với ba cột log-xác suất để phân xử, và nói trước mỗi người thắng khi nào.
@body

[[0 meaning]]
.why RL cho LLM thường dùng hai phần mềm: một cái sinh câu trả lời thật nhanh, một cái tính gradient. Nếu chúng bất đồng về xác suất của cùng một token, thì dữ liệu "do chính mô hình sinh ra" thật ra đến từ một mô hình hơi khác. Bài này giúp bạn đo được độ lệch đó và chọn cách xử lý: hiệu chỉnh, lọc bỏ, hay sửa tận gốc.
.learn
- Kể được các nguồn gây lệch giữa hai engine.
- So sánh TIS, mask, R3 và kernel bất biến theo batch.
- Biết cách theo dõi độ lệch khi huấn luyện.
.pre Chương 5 về IcePop và tỉ số $k=o/b$ giữa hai máy, TM1 về bốn vai của policy, F8.8 về lý do hai lần chạy greedy vẫn khác nhau, U2 về Routing Replay.
.next U6 vì ScaleRL nâng trần nhờ tính LM head bằng FP32, A3.4 vì bộ lọc độ lệch dễ bỏ đúng các token đáng học.
[[/]]

Hệ thống RL cho LLM có hai nửa. Một nửa sinh câu trả lời, được tối ưu để chạy nhanh. Nửa kia chấm lại các câu ấy và tính gradient. Ta hay mặc định rằng hai nửa dùng chung trọng số thì cho chung xác suất. Nhưng chỉ cần khác độ chính xác số học, mặt nạ, cache, cách chuẩn hóa hay đường đi trong MoE là kết quả đã lệch. Độ lệch này không phải hệ thống nào cũng có, nên việc đầu tiên là đo: đưa cùng một chuỗi token qua cả hai nửa rồi so từng con số.

Đo xong mới tới lượt chọn: lúc nào nên lọc bỏ như IcePop, lúc nào nên nhân bù, và lúc nào đáng công đi sửa máy.

:::analogy Hai chiếc cân lệch nhau vài gam
Bạn cân gói hàng ở nhà rồi ra bưu cục cân lại, thấy lệch vài gam. Trước khi cãi nhau về cước, bạn cần biết hai chiếc cân lệch nhau bao nhiêu trên cùng một vật chuẩn, và con số nào được dùng để tính tiền.

RL cũng vậy: một phân phối đã sinh ra token, một phân phối đang được dùng để học. Ta có thể nhân bù cho độ lệch, hoặc bỏ hẳn những lần cân quá lệch, và mỗi cách có cái giá của nó.
:::

## U3.1 | Vì sao hai engine ra hai con số?

Trọng số giống nhau mới chỉ là đầu vào giống nhau. Từ đó tới xác suất còn hàng tỉ phép tính, và hai engine có thể khác nhau ở bốn chỗ:

- **Khác kernel tính toán.** Kernel là đoạn mã GPU thực hiện một phép như nhân ma trận hay attention. Engine sinh câu dùng các kernel tối ưu cho tốc độ, engine huấn luyện dùng kernel khác.
- **Cộng số thực trên máy phụ thuộc thứ tự.** Máy làm tròn sau mỗi phép cộng, nên cộng theo thứ tự khác thì kết quả hơi khác. Mà batch khác nhau lại dẫn tới thứ tự cộng khác nhau.
- **Khác độ chính xác.** Có chỗ dùng bf16, có chỗ dùng fp32 (Bài S3).
- **Router của MoE.** Router chọn $k$ expert có điểm cao nhất. Hai expert suýt soát điểm nhau thì một sai số tí hon cũng đủ đổi lựa chọn, và từ đó token đi qua một phần mạng khác. Đây là nguồn lệch quan trọng trong các thiết lập đã được nghiên cứu, dù không chắc là nguồn lớn nhất với mọi mô hình.

:::slow Cộng cùng mấy số, sao đổi thứ tự lại ra khác?
Tưởng tượng một chiếc máy tính chỉ giữ được ba chữ số. Cộng $100+0{,}4$ được $100{,}4$, máy làm tròn thành $100$. Cộng thêm $0{,}4$ nữa, vẫn $100$. Giờ đổi thứ tự: $0{,}4+0{,}4=0{,}8$, rồi $100+0{,}8=100{,}8$, làm tròn thành $101$. Cùng ba số, hai đáp số. GPU giữ nhiều chữ số hơn, nhưng cộng hàng nghìn số một lượt thì chuyện này vẫn xảy ra ở những chữ số cuối.
:::

[[5 anim]]
% scene=numerics id=anim-u-mismatch-1
.lens Đổi định dạng số và để ý khoảng cách giữa hai nấc. Mọi sai lệch nhỏ hơn khoảng này đều biến mất hoặc bị đẩy sang nấc bên cạnh.
[[/]]

[[6 conceptlab]]
% model=prefix id=u-mismatch-lab-1
.lens Sửa trọng số ở bước cuối rồi so với sửa cả đường đi. Phần nào của đoạn đầu vẫn mang dấu vết của policy đã sinh dữ liệu?
[[/]]

## U3.2 | Ba cách sửa

Đã biết có lệch, ta làm gì với những token bị lệch? Cách quen thuộc nhất là importance sampling ở F1.6: token nào engine huấn luyện cho là dễ xảy ra hơn thì tính nặng hơn, và ngược lại. Hệ số bù là tỉ số giữa hai xác suất, tức $k$ của Chương 5, kèm một cái trần để nó không vọt quá cao.

[[8 mathdeep]]
% công thức (giữ nguyên): g_t=\min\!\left(\dfrac{\pi_{\text{train}}(y_t)}{\pi_{\text{infer}}(y_t)},\;C\right)\cdot\hat{A}_t\,\nabla\log\pi_{\text{train}}(y_t)
.name Truncated Importance Sampling (TIS): nhân bù có trần
.read
- \pi_{\text{train}}/\pi_{\text{infer}} :: Cùng một token, xác suất ở engine huấn luyện chia cho xác suất ở engine sinh câu.
- \min(\cdot,C) :: Chặn tỉ số ở một hằng số $C$, để vài token lệch cực lớn không làm gradient bùng nổ.
- \hat{A}_t\nabla\log\pi :: Phần policy gradient quen thuộc: advantage nhân với hướng làm token này dễ xảy ra hơn.
.whole Mỗi token vẫn đóng góp vào gradient, với lực được nhân bù. Cái trần thường làm kỳ vọng lệch đi một chút so với importance sampling đầy đủ. Và đây là sửa tại từng token; muốn sửa cho cả câu thì phải suy ra thêm hệ số của đoạn đứng trước.
.intuition IcePop bỏ hẳn token lệch ra khỏi gradient. TIS vẫn giữ token ấy, chỉ "vặn nhỏ âm lượng" khi nó lệch quá nhiều.
.origin Yao và cộng sự (2025) chỉ ra rằng chính các framework RL tốc độ cao đã âm thầm biến việc huấn luyện thành off-policy, và đề xuất sửa bằng TIS.
[[/]]

[[9 cards2]]
.cards
- 1 · TIS: hiệu chỉnh :: Nhân gradient với tỉ số train/infer đã chặn trần. Token nào cũng được giữ, token lệch nhiều thì bớt ảnh hưởng.
- 2 · Mask: loại bỏ (IcePop, Chương 5) :: Token có tỉ số nằm ngoài một dải cho phép thì bỏ hẳn khỏi gradient.
- 3 · R3: sửa ở router :: Ghi lại expert mà engine sinh câu đã chọn, rồi bắt engine huấn luyện dùng đúng các expert đó. Trọng số của router vẫn được tính lại, nên xác suất cuối cùng gần nhau hơn chứ chưa chắc khớp hoàn toàn.
[[/]]

:::far Cái trần kéo ta về đâu?
Nhân với $\min(k,C)$ rồi lấy trung bình theo $\pi_{\text{infer}}$, mỗi token góp một lượng tỉ lệ với $\min(\pi_{\text{train}},\,C\,\pi_{\text{infer}})$. Tức là TIS vẫn nhắm tới một policy cụ thể, nằm giữa hai engine. Đây chính là phép cắt $\bar\rho$ của V-trace ở [R22](lesson:rl-offpolicy): ở đó dữ liệu lệch vì máy sinh chạy chậm vài phiên bản, ở đây lệch vì máy tính khác nhau, còn toán thì là một.
:::

Hai cách đầu xử lý token sau khi nó đã lệch. **Rollout Routing Replay (R3)** của Ma và cộng sự (2025) thì sửa ngay ở một nguồn gây lệch quan trọng của MoE. Theo báo cáo của họ, độ lệch KL giữa train và inference của mô hình MoE giảm xuống ngang mô hình dense, số token lệch cực đoan giảm khoảng một bậc độ lớn, còn tốc độ chỉ chậm đi $3{,}45\%$ trong cấu hình được đo. Về độ ổn định, R3 vượt cả GSPO lẫn TIS trong các thí nghiệm ấy, và nó dùng chung được với GRPO, GSPO và DAPO.

[[11 viz]]
[[/]]

:::key Vì sao lệch nhiều thì hỏng?
Phần thưởng được chấm cho cả câu, nhưng loss lại viết theo từng token. Bài "Formulation and Practices" (§2–3) giải thích hai thứ này nối với nhau thế nào: loss theo token là một xấp xỉ bậc một, dùng được khi policy đang học còn ở gần phân phối đã sinh dữ liệu. Có hai thứ đẩy chúng ra xa nhau: sai số tính toán giữa hai engine, và việc dữ liệu do một policy đã cũ sinh ra.

Phát lại đường đi của MoE làm nhỏ thứ nhất, nhưng cũng có thể kéo theo thiên lệch riêng (ta gặp lại ở U3.7). Lập luận này dành cho một mục tiêu và một kiểu gradient cụ thể, chưa phải cho mọi loss theo token.
:::

[[13 code]]
.title TIS và mask IcePop trên cùng các tỉ số
.prompt Cho một loạt tỉ số train/infer. Tính trọng số theo TIS với trần $C=2$, và mask theo IcePop, giữ token nếu tỉ số nằm trong $[0{,}5;\,2]$. Hai cách đối xử khác nhau với những token nào?
.explain Token có tỉ số $9{,}0$ được TIS giữ lại với trọng số $2{,}0$, còn IcePop bỏ hẳn. Token có tỉ số $0{,}3$ được TIS giữ với trọng số $0{,}3$, còn IcePop cũng bỏ. Một bên "vặn nhỏ âm lượng", một bên "tắt tiếng". R3 thì tìm cách để các tỉ số này gần 1 ngay từ đầu.
[[/]]

[[14 anim]]
% scene=versions id=anim-u-mismatch-2
.lens Còn một nguồn lệch nữa không liên quan tới làm tròn: trọng số được thay khi câu còn viết dở. So hai cách xử lý và xem mỗi token mang số phiên bản nào.
[[/]]

## U3.3 | Bốn tầng xử lý, từ hạ nguồn lên thượng nguồn

Nước đục thì có thể lọc ở vòi, hoặc lên tận nguồn mà sửa. Xếp theo thứ tự đó, ta có bốn tầng:

1. **Hiệu chỉnh gradient (TIS):** nhân với tỉ số đã chặn trần, giữ mọi token.
2. **Loại bỏ (IcePop, MIS):** bỏ token hoặc cả câu khi lệch quá nhiều (Chương 5).
3. **Sửa nguồn lệch của MoE (R2, R3):** phát lại lựa chọn expert.
4. **Sửa số học tận gốc:** dùng kernel bất biến theo batch, tức là kết quả của một câu không đổi khi nó được xếp chung batch với câu khác. Cách này bỏ được một nguồn lệch và chạy chậm hơn. Muốn KL giữa hai engine về đúng 0 thì còn phải cùng phép toán, độ chính xác, cách chia máy, trọng số và đường đi trong MoE (Bài F8.8). Tính LM head bằng FP32 như ScaleRL là một bước nhỏ theo hướng này.

Sửa càng gần nguồn, bạn càng ít phải vứt token đi. Đổi lại là công sức hạ tầng và tốc độ. Có thể kết hợp nhiều tầng, miễn là ghi lại đủ để hiểu chuyện gì đang diễn ra: bao nhiêu token được giữ, tổng trọng số còn lại, độ lệch số học và điểm của bài toán. Cũng đừng vội coi token có tỉ số lạ là token khó hay token quan trọng. Hãy mở vài token như thế ra xem.

[[18 summary]]
.items
- Hai engine cùng trọng số vẫn có thể cho xác suất khác nhau do kernel, thứ tự cộng, độ chính xác và router của MoE. Muốn đo, hãy cố định một checkpoint và chấm cùng một chuỗi token ở cả hai nơi.
- Bốn tầng xử lý: TIS nhân bù, IcePop/MIS loại bỏ, R2/R3 sửa router, kernel bất biến theo batch sửa số học.
- Sửa càng gần gốc càng giữ được nhiều tín hiệu học nhưng càng tốn hạ tầng. Dù chọn tầng nào, hãy luôn theo dõi độ lệch.
[[/]]

[[19 reflist]]
[[/]]

## U3.4 | Ba policy hay bị gọi lẫn tên

"Policy cũ" nghe tưởng rõ, nhưng trong một trainer có tới ba thứ có thể mang tên ấy. **Behavior** là phân phối thật sự đã sinh ra token. **Old** là bản đóng băng dùng làm mốc cho tỉ số trong PPO hay GRPO. **Reference** thường là bản mà số hạng KL kéo mô hình về gần. Trong thiết lập đơn giản cả ba trùng nhau nên rất dễ lẫn. Chúng tách nhau ra khi việc sinh câu chạy bất đồng bộ, khi một batch được dùng nhiều lần, hoặc khi hai engine dùng kernel khác nhau. [TM1](lesson:tm-policy-laws) gọi chúng là $b$, $o$ và $q$, bên cạnh $p_\theta$ là mô hình đang học. Lúc đọc một trainer có tính lại log-xác suất, hãy hỏi: con số này của phiên bản trọng số nào, sau những phép biến đổi nào khi lấy mẫu?

Một bài tập nhỏ mà đáng làm: lấy một dãy token, lập ba cột log-xác suất ứng với ba policy và ghi nguồn của từng cột. Nếu hệ thống không lưu log-xác suất của behavior, hãy ghi "thiếu". Lấy cột reference thế vào mẫu số sẽ cho một tỉ số trông rất bình thường mà vô nghĩa. Và nếu tỉ số ra gần 1, bạn mới biết lựa chọn tại các token ấy khớp nhau, chưa biết cả quá trình có on-policy trọn vẹn hay không; R14 giải thích chỗ này.

## U3.5 | Lệch vì engine hay lệch vì phiên bản?

Tỉ số lệch khỏi 1 có hai thủ phạm, và cách chữa khác hẳn nhau. Để tách chúng, lấy đúng một câu trả lời và chấm ba lần: log-xác suất ghi lại lúc sinh, log-xác suất của checkpoint cũ chạy qua engine huấn luyện, và log-xác suất của checkpoint hiện tại cũng qua engine huấn luyện. Giữ nguyên prompt, lịch sử, mã token và mặt nạ. Hiệu $\log(\text{old})-\log(\text{behavior})$ cho biết hai engine lệch nhau bao nhiêu; đó là $\log k$, thứ mà IcePop canh. Hiệu $\log(\text{current})-\log(\text{old})$ cho biết mô hình đã học đi bao xa; đó là $\log r$, thứ mà phép cắt của PPO canh.

Phép tách này chỉ đúng khi bản sinh câu và bản old là cùng một checkpoint. Nếu không, hiệu đầu tiên lẫn cả độ trễ phiên bản, và bạn phải chấm lại bằng đúng checkpoint đã sinh câu.

Hãy bắt đầu bằng một lần chạy nhỏ không cập nhật trọng số, với cùng quy ước giải mã ở hai bên. Lúc này mọi chênh lệch đều do engine. Khi logit đã khớp rồi mới thử đổi từng thứ một: kernel, kiểu số, cách phát lại đường đi. Nếu bạn lấy mẫu có cắt bớt như top-p, nhớ lưu log-xác suất sau khi cắt, vì đó mới là phân phối đã sinh ra token. [GR3](lesson:gr-update-audit) có một ví dụ đi qua từng bảng, tính cả tỉ số lẫn cỡ mẫu hiệu dụng.

## U3.6 | Tên biến giống nhau, ý nghĩa khác nhau

Trường `old_logprobs` ở framework này có thể là log-xác suất lúc sinh câu, ở framework kia lại là log-xác suất do engine huấn luyện tính lại. Để thấy nhầm lẫn này tai hại ra sao, lấy lại bộ số ở TM1. Cho một token $A$ có xác suất $b(A)=0{,}5$ lúc sinh, $o(A)=0{,}6$ theo bản old, $p(A)=0{,}66$ theo bản hiện tại. Hệ số sửa lệch engine là $k=0{,}6/0{,}5=1{,}2$. Tỉ số của PPO là $r=0{,}66/0{,}6=1{,}1$. Nhân lại ra $1{,}32$, đúng bằng hiện tại chia cho lúc sinh. Nếu cắt $r$ vào khoảng $[0{,}8;\,1{,}2]$ thì $1{,}1$ còn nguyên. Nếu cắt tích thì $1{,}32$ bị kéo xuống $1{,}2$. Cùng một khoảng cắt, hai kết quả, chỉ vì mã cắt nhầm biến. [TM1](lesson:tm-policy-laws) giải thích vì sao nên cắt $r$, và tính cả trọng số cho đoạn đứng trước.

Vì vậy khi đọc mã, hãy lần theo tensor từ lúc sinh ra tới lúc vào loss: checkpoint nào, qua những phép biến đổi nào của bộ giải mã, có bị ngắt gradient không. Với R3, phát lại đúng chỉ số expert chưa có nghĩa là trọng số router hay kernel cũng khớp; [TM3](lesson:tm-system-audit) hướng dẫn cách kiểm tra riêng phần số học. Với mask, hãy ghi rõ bạn chia cho số token ban đầu hay số token còn lại, vì [TM2](lesson:tm-selection-bias) dựng được ví dụ mà sau khi lọc, một baseline hằng số không còn tự triệt tiêu nữa.

## U3.7 | R2 và R3 lấy đường đi từ đâu?

Ở U3.3 ta gộp R2 với R3 vào một tầng. Hai cách khác nhau đúng ở chỗ vừa bàn: đường đi được phát lại là của policy nào. Theo cách phân loại của [Formulation and Practices §3.2](https://arxiv.org/html/2512.01374v1#S3.SS2), R2 phát lại đường đi mà bản old tính trong engine huấn luyện, còn R3 phát lại đường đi ghi được lúc sinh câu trong engine suy luận. R2 giữ cho tỉ số giữa bản hiện tại và bản old không nhảy vì đổi expert. R3 kéo engine huấn luyện về gần engine sinh câu. Cả hai có chung một cái giá: đường đi bị ép có thể khác đường mà router hiện tại tự chọn, nên ta đang tính gradient cho một policy hơi khác policy sẽ được đem dùng. Vì thế đường đi khớp nhau hơn chưa chắc kéo theo điểm bài toán cao hơn.

[[31 quiz]]
.qs
Q: Vì sao nên đo độ khớp số học giữa hai engine trước khi chọn ngưỡng mask?
A) Để khỏi phải đánh giá trên bài toán thật
*B) Để biết độ lệch đến từ đâu và bộ lọc đang bỏ đi những token nào
C) Vì sửa tận gốc luôn rẻ hơn lọc bỏ
D) Vì token bị mask chắc chắn là nhiễu
E: Nếu lệch do một nguồn sửa được, bạn có thể sửa nó và giữ lại token. Còn nếu phải lọc, bạn cần biết mình mất gì, vì token bị bỏ không phải ngẫu nhiên mà có.

Q: "Train–inference mismatch" là gì?
A) Mô hình được huấn luyện trên dữ liệu sai nhãn
*B) Engine sinh và engine huấn luyện cho xác suất khác nhau với cùng token, khiến huấn luyện "on-policy" thật ra thành off-policy
C) Hai bên dùng hai tokenizer khác nhau
D) Learning rate đặt quá cao so với lúc suy luận
E: Hai phần mềm tính toán hơi khác nhau; với MoE, chúng còn có thể chọn khác expert. Kết quả là dữ liệu đến từ một policy không hẳn là policy đang học.

Q: R3 khác TIS và IcePop ở điểm nào?
A) R3 tăng learning rate cho các token bị lệch
*B) R3 phát lại đúng lựa chọn expert của engine sinh khi huấn luyện, thay vì xử lý token sau khi đã lệch
C) R3 bỏ MoE và dùng mô hình dense
D) R3 chạy toàn bộ phần huấn luyện trên CPU
E: TIS và mask làm việc ở hạ nguồn. R3 chặn phần lệch do router ngay từ đầu, nên có ít token cần xử lý hơn.

Q: Theo phân tích trong "Formulation and Practices", mục tiêu viết theo token đáng tin khi nào?
A) Trong mọi trường hợp, vì tổng các token là cả câu
*B) Khi độ lệch train–inference nhỏ và policy sinh dữ liệu chưa quá cũ
C) Khi batch đủ lớn
D) Khi tính bằng fp8
E: Mục tiêu theo token là một xấp xỉ bậc một quanh policy đã sinh dữ liệu, nên chỉ tốt ở gần nó. Hiệu chỉnh importance, phép cắt và Routing Replay đều nhằm giữ ta ở trong vùng gần ấy.
[[/]]
