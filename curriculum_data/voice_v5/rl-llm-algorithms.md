@lesson rl-llm-algorithms | R27 | Từ REINFORCE Tới DPPO: Một Công Thức, Bốn Núm Vặn
@sig meaning.h3.p.formula.p.anim.h3.p.p.p.p.h3.p.ul.p.p.h3.p.anim.h3.ul.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Từ REINFORCE tới DPPO: một công thức, bốn núm vặn
@short
Bản đồ thuật toán RL cho LLM
@lede
REINFORCE, GRPO, DAPO, DPPO... mười cái tên, cứ như mười ý tưởng khác nhau. Đưa cho chúng cùng tám câu trả lời, bạn sẽ thấy chúng chỉ khác nhau ở bốn chỗ.
@studio
- Bạn của bạn mới chỉ biết REINFORCE. Hãy giải thích bốn núm vặn cho bạn ấy, mỗi núm bằng một câu hỏi đời thường.
- Tính trọng số mà GRPO và RLOO gán cho câu đúng và câu sai khi 2 trong 8 câu đúng.
- Chọn một bài báo mới về RL cho LLM. Điền bốn ô: mốc, điều kiện cho qua, trọng số, mẫu số. Phần nào thật sự mới, phần nào bạn đã gặp?
@body

[[0 meaning]]
.why Mỗi tháng lại có một thuật toán RL mới cho LLM, và đọc từng bài riêng lẻ thì rất dễ ngợp. Bài này cho bạn một tấm bản đồ: một công thức chung với bốn chỗ để chỉnh. Có bản đồ rồi, gặp tên mới bạn chỉ cần hỏi nó chỉnh núm nào.
.learn
- Điền bốn ô cho một thuật toán bất kỳ: mốc so sánh, điều kiện cho qua, trọng số, mẫu số.
- Tính trọng số của năm thuật toán trên cùng một nhóm tám câu.
- Đoán được token nào bị PPO, DAPO, CISPO hay DPPO chặn lại, và vì sao.
- Nghi ngờ đúng chỗ khi một bài báo khoe điểm cao hơn.
.pre R3 về REINFORCE và hệ số nhân với từng token; R4 về baseline, tỉ số xác suất và phép cắt của PPO.
.next R28 giải thích MaxRL từ đâu ra; bài 2 và PG3 mổ xẻ GRPO; U1 và U2 mổ xẻ Dr. GRPO, GSPO, CISPO.
[[/]]

## R27.1 | Mười cái tên, một công thức

REINFORCE, RLOO, PPO, GRPO, Dr. GRPO, DAPO, CISPO, GSPO, DPPO, MaxRL. Đọc mười bài báo riêng lẻ, bạn thấy mười thuật toán. Đặt chúng cạnh nhau, bạn thấy cùng một công thức với vài núm vặn. Bài tổng hợp [State of RL for reasoning LLMs](https://aweers.de/blog/2026/rl-for-llms/) của Alexander Weers sắp xếp chúng theo đúng cách đó. Ta sẽ dựng lại bản đồ ấy, rồi cho cùng một nhóm câu trả lời chạy qua từng thuật toán.

Phần chung là ý tưởng của REINFORCE ở [R3](lesson:rl-pg): câu trả lời nào tốt thì tăng xác suất các token của nó. Hướng tăng của mỗi token là $\nabla\log\pi_\theta$, và thuật toán nào cũng dùng đúng hướng ấy. Chúng chỉ khác nhau ở con số nhân vào trước. Tách con số đó thành từng phần, ta có:

[[3 formula]]
% công thức (giữ nguyên): \nabla J\approx \frac{1}{Z}\sum_{i,t}\underbrace{M_{i,t}}_{\text{cho qua?}}\;\underbrace{w_{i,t}}_{\text{hiệu chỉnh}}\;\underbrace{\hat A_i}_{\text{tốt hơn gì?}}\;\nabla\log\pi_\theta(y_{i,t}\mid\cdot)
.cap Chỉ số $i$ chạy qua các câu trả lời, $t$ chạy qua các token. $M$ bằng 0 thì token đó không được học.
[[/]]

Bốn ký hiệu ứng với bốn câu hỏi. $\hat A_i$: câu này tốt hơn **mốc** nào? $M_{i,t}$: token này có được **cho qua** không? $w_{i,t}$: **hiệu chỉnh** trọng số ra sao khi dữ liệu do policy cũ sinh? Và $Z$: cuối cùng **chia** cho cái gì?

[[5 anim]]
% scene=advmap id=anim-rl-llm-algorithms-1
.lens Đổi số câu đúng từ 1 sang 4 rồi 7, và so chiều cao các cột. Thuật toán nào thay đổi thái độ nhiều nhất giữa đề khó và đề dễ?
[[/]]

## R27.2 | Núm một: so với mốc nào?

Lấy một đề, sinh tám câu trả lời, câu đúng được 1 điểm, câu sai được 0. Mỗi thuật toán chọn một mốc rồi trừ đi, có khi còn chia thêm. Kết quả là câu đúng được đẩy lên bao nhiêu, câu sai bị kéo xuống bao nhiêu.

Xét đề khó, chỉ 1 trong 8 câu đúng. Trung bình nhóm là $1/8=0{,}125$, độ lệch chuẩn là $\sqrt{0{,}125\times0{,}875}\approx0{,}331$. Mỗi dòng dưới đây ghi trọng số của câu đúng, rồi của một câu sai:

- REINFORCE không dùng mốc: $+1$ và $0$.
- RLOO so mỗi câu với trung bình bảy câu còn lại: $+1{,}00$ và $-0{,}14$.
- Dr. GRPO trừ trung bình cả nhóm: $+0{,}88$ và $-0{,}13$.
- GRPO trừ trung bình rồi chia cho độ lệch chuẩn: $+2{,}65$ và $-0{,}38$.
- MaxRL trừ trung bình rồi chia cho tỉ lệ đúng: $+7$ và $-1$.

Để ý hai dòng RLOO và Dr. GRPO: dòng trên bằng dòng dưới nhân $8/7$, cho cả câu đúng lẫn câu sai. Khi cỡ nhóm cố định, hai thuật toán này chỉ khác nhau một hệ số chung.

Giờ sang đề dễ, 7 trong 8 câu đúng. GRPO cho $+0{,}38$ và $-2{,}65$: nó dồn sức phạt câu sai duy nhất. MaxRL cho $+0{,}14$ và $-1$. Dr. GRPO cho $+0{,}13$ và $-0{,}88$.

Muốn biết mỗi đề được dành bao nhiêu sức, ta cộng độ lớn của tám trọng số. Với GRPO, đề có 1, 4, 7 câu đúng nhận $5{,}29$, $8{,}00$, $5{,}29$. Đề gần xong được quan tâm y như đề rất khó. Dr. GRPO cũng cân hai phía, nhưng nghiêng về đề ở giữa rõ hơn: $1{,}75$, $4{,}00$, $1{,}75$. MaxRL cho $14{,}0$ với đề khó và chỉ $2{,}0$ với đề dễ.

Ở R3 và R4, ta gặp mốc như một mẹo giảm nhiễu, trừ đi mà gradient trung bình không đổi. Các con số trên cho thấy khi có thêm phép chia, nó còn quyết định **đề nào được học nhiều nhất**. [U1](lesson:u-drgrpo) và [PG3](lesson:pg-group-statistics) đi sâu vào từng phép chia.

## R27.3 | Núm hai và ba: token nào được qua, với trọng số bao nhiêu?

Sinh câu trả lời rất tốn, nên người ta thường cập nhật vài bước trên cùng một batch. Sau vài bước, policy đang học $\pi$ đã khác policy sinh ra dữ liệu. Tỉ số $\rho$ giữa xác suất mới và xác suất cũ của một token, chính là tỉ số importance sampling ở [R4](lesson:rl-ppo), làm hai việc cùng lúc. Nó là trọng số để sửa chuyện dữ liệu cũ, và nó cho biết token đã đi xa bao nhiêu để quyết định có chặn không. Token bị chặn thì gradient bằng 0. Ta thử ba token có advantage dương, tức đang được đẩy lên, và xem bốn thuật toán xử lý ra sao:

- **Token hiếm**, xác suất từ $0{,}01$ lên $0{,}03$, $\rho=3$. PPO và DAPO chặn vì tỉ số quá lớn. CISPO cho qua với trọng số cắt ở $1{,}28$. DPPO cho qua với trọng số 3, vì xác suất thật ra chỉ nhích $0{,}02$.
- **Token phổ biến**, từ $0{,}6$ lên $0{,}75$, $\rho=1{,}25$. PPO chặn vì vượt $1{,}2$. DAPO cho qua vì ngưỡng trên của nó là $1{,}28$, và CISPO cũng cho qua. DPPO thì chặn, vì xác suất đã đổi tới sát ngưỡng $0{,}15$.
- **Token ấy đi xa hơn chút nữa**, lên $0{,}78$, $\rho=1{,}3$. Chỉ còn CISPO cho qua.

Trường hợp đầu đáng nhớ nhất: PPO chặn đúng token mà DPPO cho qua. PPO hỏi "tỉ số có lớn không?". DPPO hỏi "phân phối có đổi nhiều không?". Với một token hiếm, tỉ số có thể nhảy gấp ba trong khi cả phân phối hầu như đứng yên. Từ vựng có cả trăm nghìn token, nên token hiếm xuất hiện rất thường. Vùng tin cậy vốn đặt ra để policy mới đừng khác policy cũ quá nhiều, và [DPPO](https://arxiv.org/abs/2602.04879) lập luận rằng câu hỏi thứ hai mới đúng với tinh thần ấy. CISPO chọn đường khác: không chặn ai, chỉ giới hạn trọng số. [U2](lesson:u-gspo) giải thích kỹ hơn về CISPO và GSPO.

Các ngưỡng ở đây lấy theo bảng tóm tắt của bài tổng hợp, và lab là bản rút gọn ở mức một token. Trường hợp thứ hai nằm đúng ngay mép: $0{,}75-0{,}6=0{,}15$. Chỉ cần xác suất mới thấp hơn $0{,}75$ một chút là DPPO cho qua, nên đừng coi nó là quy luật cho mọi token phổ biến.

## R27.4 | Núm bốn: chia cho cái gì?

Núm cuối trông buồn tẻ nhất, vậy mà đây là chỗ hai bản cài đặt cùng tên hay khác nhau nhất. Lấy một câu dài 1.000 token và một câu dài 100 token.

Nếu lấy trung bình trong từng câu trước, mỗi câu có một phiếu. Câu dài phải xẻ phiếu ấy cho 1.000 token, nên mỗi token của nó nhẹ bằng một phần mười token của câu ngắn. Nếu lấy trung bình trên cả 1.100 token, câu dài chiếm 91% số phiếu. Chia cho một hằng số thì tránh được cả hai hiệu ứng, đổi lại bước cập nhật to nhỏ theo độ dài trung bình của batch. Còn trung bình theo đề thì mỗi đề có một phiếu.

Không cách nào đúng tuyệt đối, nên hãy mở code ra xem họ chia cho gì, đừng dừng ở tên thuật toán. [PG5](lesson:pg-weighting) có bài tập tính cho từng cách.

[[18 anim]]
% scene=ppoclip id=anim-rl-llm-algorithms-2
.lens Quay lại núm "cho qua" của PPO. Đổi dấu advantage và xem đường cong nằm ngang ở phía nào, vì ở đoạn nằm ngang gradient bằng 0.
[[/]]

## R27.5 | Đọc bản đồ theo thời gian

Nhìn lại mười cái tên theo thứ tự ra đời, ta thấy câu hỏi của cả cộng đồng thay đổi dần.

- **PPO**: có critic, cắt đối xứng hai phía, tốn bộ nhớ.
- **GRPO, RLOO**: bỏ critic, lấy các câu trả lời cho cùng một đề làm mốc.
- **Dr. GRPO, DAPO**: sửa những phép chuẩn hóa và phép cắt gây lệch.
- **CISPO, GSPO, DPPO**: bàn lại nên giới hạn *điều gì*.
- **MaxRL**: bàn lại nên tối ưu *điều gì*.
- **ScaleRL** ([U6](lesson:u-scalerl)): so các lựa chọn khi lượng tính toán tăng dần, thay vì chỉ ở một điểm.

Bài tổng hợp ấy, viết tháng 3/2026, nhận xét rằng critic có vẻ không cần cho LLM. Với bài toán một lượt, điều đó hợp với số liệu. Nhưng cũng trong năm ấy, các hệ agent nhiều lượt lại quay về dùng critic, vì những lý do ở [AG6](lesson:ag-compaction) và [U13](lesson:u-sao). Mỗi khi đọc "X không cần thiết", hãy hỏi thêm: không cần thiết cho loại nhiệm vụ nào?

## R27.6 | Khi gặp thuật toán thứ mười một

Bản đồ có ích nhất khi gặp một cái tên chưa có trên đó. Điền bốn ô: mốc, điều kiện cho qua, trọng số, mẫu số. Rồi tính tay trên tám câu với số câu đúng $k=1,\ 4,\ 7$. Nếu cả bốn ô giống một thuật toán cũ, cái mới nằm ở hệ thống hoặc dữ liệu, không nằm ở mục tiêu. Nếu điểm cao hơn, hãy hỏi baseline đã được chỉnh learning rate chưa. Bạn vừa thấy tổng lực đẩy giữa các thuật toán chênh nhau nhiều lần, và điều đó có tác dụng y như đổi learning rate.

Còn khi tự viết code, hãy ghi log bốn ô này trong mỗi lần chạy: loại mốc, tỉ lệ token bị chặn, trọng số lớn nhất và mẫu số thật đã dùng. Sáu tháng sau, bốn dòng ấy cho biết hai lần chạy khác nhau ở đâu nhanh hơn nhiều so với đọc lại cả file cấu hình.

:::far SFT và chưng cất cũng có chỗ trên bản đồ
Bảng hệ số ở R3 xếp SFT vào cùng khung này: token nào cũng nhận hệ số 1, chỉ khác là câu do người khác viết. On-policy distillation ở [bài 3](lesson:opd) giữ câu student tự viết, và thay $\hat A_i$ bằng $\log\pi_T-\log\pi_S$, tức teacher chuộng token ấy hơn student bao nhiêu. Hệ số lúc này khác nhau từng token, trong khi GRPO phát cho cả câu chung một điểm. Bạn thử điền ba ô còn lại xem.
:::

[[25 code]]
.title R27 · Một nhóm tám câu qua năm mốc và bốn kiểu chặn
.prompt Tính tay trọng số của RLOO, GRPO và MaxRL khi 1 trong 8 câu đúng trước khi chạy. Sau đó đổi nhóm thành 16 câu với 1 câu đúng, rồi đoán trọng số của thuật toán nào tăng mạnh nhất.
.explain Ba khối đầu in trọng số câu đúng, câu sai và tổng độ lớn lực đẩy. Khối cuối cho biết mỗi token còn được học với hệ số bao nhiêu, số 0 là bị chặn. Ở dòng thứ hai, máy tính ra $0{,}6\times1{,}25-0{,}6$ nhỉnh hơn $0{,}15$ một chút vì làm tròn, nên DPPO chặn.
[[/]]

[[26 conceptlab]]
% model=ppo id=clab-rl-llm-algorithms
.lens Đặt advantage dương rồi tăng dần tỉ số. Tìm điểm mà phần đóng góp ngừng tăng, sau đó đổi advantage sang âm và tìm lại.
[[/]]

[[27 summary]]
.items
- Hầu hết thuật toán RL cho LLM là một công thức với bốn chỗ chỉnh: mốc, điều kiện cho qua, trọng số, mẫu số.
- Chọn mốc là chọn đề nào được học nhiều nhất. MaxRL dồn sức cho đề khó, GRPO cho đề gần xong và đề rất khó phần bằng nhau.
- PPO nhìn tỉ số, DPPO nhìn mức đổi của xác suất, và hai cách trái nhau ở token hiếm. Nhiều khác biệt giữa các bản cài đặt lại nằm ở mẫu số.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Có 1 trong 8 câu đúng. GRPO cho câu đúng trọng số khoảng bao nhiêu?
A) $+7{,}00$
*B) $+2{,}65$
C) $+0{,}88$
D) $+1{,}00$
E: Trung bình nhóm là $0{,}125$, độ lệch chuẩn khoảng $0{,}331$, nên trọng số là $(1-0{,}125)/0{,}331$. Con số $+7$ là của MaxRL, vì nó chia cho $0{,}125$.

Q: Có 7 trong 8 câu đúng. Thuật toán nào phạt câu sai mạnh nhất?
A) Dr. GRPO
B) REINFORCE không dùng mốc
C) RLOO
*D) GRPO
E: GRPO cho $-2{,}65$, so với $-0{,}88$ của Dr. GRPO, $-1$ của RLOO và $0$ của REINFORCE. Nhóm gần như đồng đều thì độ lệch chuẩn nhỏ, chia cho nó làm lực phạt phình lên.

Q: Một token hiếm có xác suất từ $0{,}01$ lên $0{,}03$, advantage dương. PPO và DPPO xử lý thế nào?
*A) PPO chặn, DPPO cho qua
B) PPO cho qua, DPPO chặn
C) Cả hai chặn
D) Cả hai cho qua
E: Tỉ số bằng 3 nên PPO chặn. Nhưng xác suất chỉ đổi $0{,}02$, phân phối gần như đứng yên, nên DPPO vẫn cho học.

Q: CISPO làm gì với một token có tỉ số rất lớn?
A) Đảo dấu gradient
B) Bỏ hẳn gradient của nó
*C) Vẫn cho học, với trọng số bị cắt
D) Nhân thêm entropy
E: Trọng số được cắt ở một mức trần và được coi như hằng số khi tính gradient, nên token vẫn đóng góp vào việc học.

Q: Lấy trung bình trong từng câu trước, rồi mới trung bình giữa các câu. Điều đó có tác dụng gì?
*A) Mỗi token của câu dài nhẹ hơn
B) Mọi token nặng như nhau
C) Các câu ngắn bị bỏ qua
D) Câu dài chiếm nhiều phần hơn
E: Mỗi câu có đúng một phiếu. Câu dài phải chia phiếu ấy cho nhiều token hơn.

Q: Một bài báo điền ra bốn ô giống hệt GRPO nhưng điểm cao hơn. Bạn nên nghi ngờ điều gì trước?
A) GRPO vốn sai
*B) Khác biệt nằm ở dữ liệu, hệ thống hoặc learning rate
C) Đây là một mục tiêu hoàn toàn mới
D) Họ có thêm một critic
E: Bốn ô giống nhau thì mục tiêu giống nhau. Phần lợi phải đến từ chỗ khác, và đó là chỗ cần đọc kỹ.
[[/]]
