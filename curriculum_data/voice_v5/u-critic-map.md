@lesson u-critic-map | U19 | Bản đồ critic cho LLM RL: từ PPO tới TEMPO, và công cụ kiểm tra công thức
@sig meaning.h3.ol.anim.conceptlab.h3.ul.h3.cards2.h3.ol.h3.ul.anim.h3.ul.h3.code.h3.p.gpulab.summary.reflist.h3.p.p.quiz
@title
Bản đồ các phương pháp có critic
@short
Bản đồ critic và cách soát lỗi
@lede
Mười một bài vừa qua cho bạn cả một túi phương pháp có critic, và chúng bắt đầu lẫn vào nhau. Hôm nay ta trải chúng lên một tấm bản đồ, rồi viết một chương trình nhỏ biết soát lỗi thiết kế thay ta.
@studio
- Một bạn mới vào nhóm hỏi: "Critic trong EasyPPO và critic trong AC2 khác gì nhau, chẳng phải đều đoán phần thưởng sao?" Bạn sẽ dùng bốn câu hỏi của bài để trả lời thế nào?
- Không nhìn lại bài, hãy lập bảng từ một triệu chứng sang nguyên nhân rồi sang cách sửa cho ba lỗi bạn thấy dễ gặp nhất. Với mỗi lỗi, chỉ số nào trên màn hình sẽ báo cho bạn biết?
- Lấy một cấu hình huấn luyện có critic mà bạn biết (hoặc tự bịa ra), khai báo nó cho `audit`. Đoán trước các cảnh báo, rồi nghĩ một lỗi mà bộ quy tắc này chưa bắt được và cách thử để lộ ra lỗi ấy.
@body

[[0 meaning]]
.why Biết nhiều phương pháp rồi thì khó khăn lại nằm ở chỗ khác: cái nào sửa lỗi nào, cái nào thay được cho cái nào, cái nào ghép được với nhau. Bài này gom lại những gì bạn đã học thành ba thứ dùng được hằng ngày: một bản đồ để định vị, một bảng tra lỗi, và một công cụ tự động soát cấu hình. Cuối bài có thêm danh sách câu hỏi khi đọc một bài báo RL, vì các nguồn trong chuỗi này mạnh yếu rất khác nhau về bằng chứng.
.learn
- Định vị một phương pháp bằng bốn câu hỏi: critic để làm gì, gán công theo đơn vị nào, vì sao tin được critic, và dữ liệu đến ra sao.
- Đi từ một triệu chứng khi huấn luyện tới nguyên nhân có thể có, và tới bài dạy cách sửa.
- Dùng bộ soát cấu hình để bắt những lỗi thiết kế đã biết.
- Đọc một bài báo RL mới với một danh sách câu hỏi trong tay.
.pre U8 (GAE, EV và phần tín hiệu còn giữ được), U9–U10 (thông tin hợp lệ, trộn critic với nhóm), U13–U15 (giữ critic đứng vững), U12, U16 và U17 (critic thay reward cuối), U18 (đọc số liệu để tìm bệnh).
.next FN1 mổ xẻ họ không cần critic, bắt đầu từ một nhóm chỉ có đúng và sai. D5 cho bạn tự làm một nghiên cứu từ đầu tới cuối, FW3 có lab GRPO.
[[/]]

## U19.1 | Bốn câu hỏi để đặt một phương pháp lên bản đồ

Critic là một mô hình đoán trước phần thưởng. Nói vậy thì mọi phương pháp từ U8 tới U17 đều giống nhau. Chúng chỉ tách ra khi bạn hỏi kỹ hơn, và bốn câu hỏi sau là đủ để phân biệt.

1. **Critic dùng để làm gì?** Có khi nó chỉ là baseline: advantage vẫn dựa trên phần thưởng cuối, critic chỉ giúp giảm phương sai ($\lambda\approx1$). Có khi nó thay hẳn một phần phần thưởng cuối bằng ước lượng của mình ($\lambda$ nhỏ). Cách thứ hai gọi là bootstrap.
2. **Công được gán theo đơn vị nào?** Có thể là từng token, từng lượt, từng đoạn, từng macro-step gồm nhiều vòng, hay cả một quyết định nghiên cứu.
3. **Vì sao ta tin được critic?** Câu trả lời có thể là kỹ thuật tối ưu (chặn đầu ra, chuẩn hóa nhiễu), trộn với baseline của nhóm (TETHER), một công tắc bật riêng cho từng bài toán khi critic đã đủ giỏi, tiền huấn luyện trên nhiều môi trường, hoặc cho critic suy nghĩ lâu hơn lúc chấm.
4. **Dữ liệu đến thế nào?** Đồng bộ hay bất đồng bộ, mỗi prompt một rollout hay cả một nhóm.

:::slow Làm mốc và đứng thay khác nhau ra sao?
Critic đoán $0{,}4$ trước một đoạn và $0{,}7$ sau đoạn ấy. Chạy tới cùng thì bài sai, reward là $0$.

Critic làm mốc: advantage là $0-0{,}4=-0{,}4$, đoạn này bị chê. Critic đứng thay: advantage là $0{,}7-0{,}4=+0{,}3$, đoạn này được khen, và ta không cần biết kết cục. Nếu $0{,}7$ là lời đoán chuẩn thì khen là phải, bài chỉ hỏng ở phần sau. Nếu critic đoán bừa thì ta vừa khen nhầm. Vì vậy câu 3 bên trên quan trọng nhất với loại thứ hai.
:::

[[3 anim]]
% scene=gae id=anim-u-critic-map-1
.lens Chọn $\lambda=1$ rồi $\lambda=0$ và đếm số hạng còn lại. $\lambda$ càng nhỏ, advantage càng dựa vào lời đoán của critic. Đó chính là câu hỏi thứ nhất.
[[/]]

[[4 conceptlab]]
% model=return id=u-critic-map-lab-1
.lens Giữ nguyên một quỹ đạo rồi đổi hệ số chiết khấu. Phần thưởng ở xa mờ đi nhanh tới mức nào? Đó là thứ critic đang phải học để đoán.
[[/]]

## U19.2 | Tám phương pháp, mỗi phương pháp một chỗ đứng

Đem bốn câu hỏi ấy đi hỏi từng phương pháp, mỗi cái sẽ có một chỗ đứng riêng. Danh sách dưới đây không phải để học thuộc. Hãy che phần giải thích, tự trả lời câu 1 và câu 2 trước, rồi mới đọc.

- **PVF (U9) và TETHER (U10), cùng từ bài Le Critique.** Critic chỉ làm baseline, đích là kết quả Monte Carlo ($\lambda=1$), gán công theo token. PVF cho critic xem thêm thông tin đặc quyền, miễn là hợp lệ. TETHER trộn baseline của các câu còn lại trong nhóm với critic, theo hệ số $\rho$ khớp từ dữ liệu của từng batch. Hai điều làm ta yên tâm: mục tiêu RL gốc giữ nguyên, và $\rho$ bắt đầu từ 0.
- **SAO (U13).** Mỗi prompt chỉ có **một** rollout và hệ thống chạy bất đồng bộ, nên critic vừa làm baseline vừa bootstrap qua LA-GAE, tức GAE có $\lambda$ co giãn theo độ dài, với $\alpha=1{,}5$. GAE nhảy qua các token quan sát, những chữ do môi trường viết. Mặt nạ DIS bỏ các token mà xác suất đã đổi quá xa so với lúc sinh, theo cả hai phía. Mỗi bước của policy đi kèm 2 bước của critic, và phần attention của critic được đóng băng.
- **BPCO (U14).** Critic cũng vừa làm baseline vừa bootstrap cho advantage của policy qua LA-GAE, với $\alpha=0{,}4$, theo token. Nhưng đích để dạy critic vẫn là Monte Carlo ($\lambda_V=1$). Đi kèm là DPPO (cho mọi token cùng một khoảng đi lại), đầu ra bị chặn bằng arctan, advantage không chuẩn hóa, và tùy chọn cho critic xem thông tin đặc quyền.
- **EasyPPO (U15).** Critic làm baseline với $\lambda=1$. Rollout bị cắt cụt chỉ bị lọc ở actor. Critic học bằng hồi quy có chuẩn hóa nhiễu, chia 4 mini-batch và cắt gradient ở mỗi mini-batch.
- **AC2 (U16).** Critic thay hẳn phần thưởng cuối ($\lambda=0$), nhưng **chỉ** trên những bài toán nó đã chứng tỏ là đoán giỏi. Đơn vị là một đoạn hành động dài 10k token. Có công tắc sẵn sàng cho từng bài và có khâu kiểm toán.
- **TEMPO (U17).** Kết quả của một đoạn bằng phần thưởng trong đoạn cộng với ước lượng của một critic biết viết ra lời suy luận, và được phép tính toán thêm lúc chấm. Đơn vị là macro-step gồm $H$ vòng. Cùng một mô hình đổi vai giữa actor và critic.
- **MIRA-AC (U12).** Critic sinh ra nhãn dài đúng một token, đơn vị là một quyết định nghiên cứu. GAE có cầu nối giữa các phiên bản critic, với $\lambda_T=1-1/(\alpha T)$. Actor và critic dùng chung tham số.

Đọc lại một lượt, bạn sẽ thấy phương pháp nào để critic thay phần thưởng cuối càng nhiều thì càng phải trả lời câu 3 kỹ hơn.

:::far Teacher trong OPD đứng ở đâu trên bản đồ này?
Thử hỏi [bài 3](lesson:opd) bốn câu ấy. Hệ số log-tỉ số giữa teacher và student nằm đúng chỗ của advantage, nên teacher đứng thay phần thưởng cuối. Đơn vị là token. Dữ liệu chỉ cần một câu mỗi đề, vì teacher đã cho sẵn mốc tại từng chỗ.

Câu khó vẫn là câu 3. Critic được đối chiếu với phần thưởng thật, còn hệ số của teacher chỉ nói student có giống teacher không. [MR4](lesson:mr4) dành cả bài để kiểm tra một teacher trước khi tin.
:::

## U19.3 | Bệnh nào, nguyên nhân nào, chữa ở bài nào

Lúc 2 giờ sáng, thứ bạn có trên màn hình là một triệu chứng chứ không phải tên phương pháp. Vì vậy ta lật tấm bản đồ lại: bắt đầu từ cái nhìn thấy được, rồi lần ngược về nguyên nhân.

[[8 cards2]]
.cards
- Critic đoán ra ngoài khoảng phần thưởng :: Đầu tuyến tính không có gì chặn, nên nó cho ra giá trị vô lý, kéo theo advantage vô lý. Hãy chặn đầu ra bằng arctan, hoặc dùng sigmoid với BCE. Xem U14 và U8.7.
- EV cao mà huấn luyện vẫn chao đảo :: Đích của critic chứa chính critic cũ ($\lambda_V$ nhỏ hơn 1), nên khớp đích thì dễ mà chẳng nói gì về phần thưởng. Đặt $\lambda_V=1$ và đo EV theo phần thưởng thật. Xem U14.
- Phần thưởng cuối không tới được token đầu :: Giữ $\lambda$ cố định nhỏ hơn 1 trên chuỗi dài thì tín hiệu bị nuốt dần. Dùng $\lambda$ co giãn theo độ dài để giữ lại khoảng $e^{-1/\alpha}$, hoặc chỉnh thành $0{,}4^{1/L}$. Xem U8.4 và U14.
- Policy gần tối ưu rồi mà cập nhật vẫn mạnh :: Chuẩn hóa advantage theo batch phóng to phần nhiễu còn lại. Dùng advantage thô. Xem U14.
- Phần thưởng của các câu hoàn thành tăng, nhưng tỉ lệ bị cắt cụt cũng tăng :: Rollout bị cắt cụt đang bị lọc ở cả actor lẫn critic. Chỉ lọc ở actor thôi. Xem U15.
- Vài prompt nhiều nhiễu lấn át critic, gặp ngoại lệ là sụp :: Hồi quy với trọng số $1/\max(\sigma,\varepsilon)$ để chuẩn hóa nhiễu, chia mini-batch nhỏ cho critic và cắt gradient. Xem U15.
- Critic còn non nên lúc đầu thua cả GRPO :: Trộn với baseline của nhóm bằng $\rho$ lấy từ batch trước (TETHER), hoặc chỉ bật critic cho bài nào nó đã sẵn sàng (AC2). Xem U10 và U16.
- Chạy bất đồng bộ được vài trăm bước thì sụp :: Dữ liệu đến từ nhiều phiên bản $\pi_{\text{old}}$ mà ta không theo dõi nổi. Dùng DIS: so với log-xác suất đã lưu lúc sinh, và chặn tỉ số ở cả hai phía. Xem U13 và U3.
- Agent nhiều lượt: critic phải đoán cả lời của môi trường :: Cho GAE nhảy qua token quan sát, và không gán advantage cho token do môi trường viết. Xem U13.
- Muốn tận dụng đáp án hay lời giải có sẵn :: Đưa chúng cho **critic**, đừng đưa cho policy, và chỉ khi chúng độc lập có điều kiện với token hiện tại. Xem U9, U14 và U16.
[[/]]

Có những bệnh không nằm trong bảng này vì lỗi không ở critic. U18 chẳng có critic nào mà vẫn gặp reward cao nhất đi cùng F1 thấp nhất, và thói gọi công cụ sai mẫu lan ra gần như mọi episode. Cả hai chỉ lộ ra khi có người mở rollout ra đọc, nên hãy làm việc đó trước khi đi chỉnh critic.

## U19.4 | Bảy nguyên tắc còn lại khi quên hết tên phương pháp

Vài năm nữa có thể không ai còn dùng những cái tên ở trên. Nhưng lý do khiến chúng ra đời thì vẫn còn đó, và gói lại được thành bảy câu.

1. **Đo critic bằng phần thưởng thật,** đừng đo bằng cái đích có chứa chính nó (U14). Khi đọc EV, nhớ rằng phần thưởng đúng/sai có một trần riêng do nhiễu Bernoulli (U8.6).
2. **Thông tin phụ phải hợp lệ:** không chứa token tương lai, không chứa phần thưởng của chính quỹ đạo đang xét (U9). Khớp tham số của baseline ngay trên batch đang dùng cũng là một kiểu rò rỉ (U10).
3. **Giữ đủ tín hiệu cuối cho token đầu,** và đo việc đó bằng $\lambda^{L}$, đừng nhìn riêng $\lambda$ (U8.4, U14). Một giá trị nghe rất gần 1 như $0{,}99$ vẫn có thể nuốt sạch tín hiệu trên chuỗi dài.
4. **Biết mình đang tối ưu cái gì.** Mỗi lần lọc dữ liệu, dù là lọc câu bị cắt cụt hay nhóm đồng điểm, bạn có thể đã đổi hàm mục tiêu. Hãy viết ra kỳ vọng mà gradient thật sự đang ước lượng (U15).
5. **Tin critic tới đâu thì phải đo tới đó.** Hệ số trộn $\rho$, công tắc sẵn sàng, tính toán thêm lúc chấm đều là những cách để lòng tin tăng dần theo bằng chứng (U10, U16, U17).
6. **Phương sai của advantage khác phương sai của gradient.** Giảm được cái trước chưa chắc giảm được cái sau (U9).
7. **Đơn vị gán công nên khớp với đơn vị ra quyết định.** Với agent làm việc dài hơi, một quyết định hay một đoạn thường hợp lý hơn một token (U12, U16, U17).

## U19.5 | Đọc một bài báo RL mới: năm câu nên hỏi

Bài báo tiếp theo về critic có lẽ sẽ ra trong tuần này, với một đường cong đi lên rất đẹp. Trước khi tin, hãy hỏi:

- **Có tắt thử từng thành phần không,** hay chỉ so "phương pháp đầy đủ" với baseline? SAO, BPCO và EasyPPO đều có ablation. Blog dots thì chỉ có con số nằm trong chú thích biểu đồ.
- **Chạy bao nhiêu seed, có báo độ dao động không?** Hình 4 của EasyPPO là một lần chạy cho mỗi phương pháp, nên chỉ mang tính gợi ý. Hãy tìm xem bài có phần riêng về độ nhạy với seed không.
- **Hai bên có tốn cùng lượng tính toán không?** Critic ngốn thêm GPU. Le Critique và BPCO tự nói rõ những chỗ họ chưa khớp được.
- **Kết luận có đi xa hơn thí nghiệm không?** Một mô hình nền, một họ bài toán, một độ dài tối đa: các bài báo trong chuỗi đều tự nêu giới hạn này.
- **Bằng chứng thuộc tầng nào?** Lời của nhà phát triển, bản tin kể lại và kiểm chứng độc lập là ba mức khác nhau. Cũng đừng lấy thành tích của cả một hệ thống bao quanh mô hình để ghi công cho riêng phương pháp huấn luyện.

[[13 anim]]
% scene=groupadv id=anim-u-critic-map-2
.lens Đây là họ còn lại trên bản đồ: baseline lấy từ nhóm, không cần critic. Đổi số câu đúng trong nhóm và tìm lúc tín hiệu biến mất.
[[/]]

## U19.6 | Bảng từ để tra nhanh

Nếu một mục phía trên có chữ nào làm bạn khựng lại, có lẽ nó nằm trong bảy dòng này.

- **Baseline và bootstrap:** critic làm mốc để trừ ($\lambda\approx1$) khác với critic đứng thay phần thưởng cuối ($\lambda$ nhỏ).
- **Đơn vị gán công:** token, lượt, đoạn, macro-step hay quyết định.
- **Thông tin hợp lệ:** thông tin phụ độc lập có điều kiện với token hiện tại, nên đưa vào baseline mà không làm lệch gradient.
- **Phần tín hiệu còn giữ được, $\lambda^{L}$:** phần thưởng cuối còn lại bao nhiêu khi về tới token đầu của một chuỗi dài $L$.
- **EV (explained variance):** $1-\operatorname{Var}(R-V)/\operatorname{Var}(R)$, tức critic giải thích được bao nhiêu phần dao động của phần thưởng.
- **Lọc cả hai hay chỉ lọc actor:** rollout bị cắt cụt bị bỏ ở cả hai mô hình, hay critic vẫn được học từ nó.
- **Sẵn sàng (readiness):** critic đã đủ chính xác trên một bài toán cụ thể để được phép dùng.

## U19.7 | Lab 1: để máy soát lỗi giúp ta

Bảng tra lỗi ở U19.3 có một điểm yếu: bạn phải nhớ mở nó ra. Nhưng phần lớn các dòng trong đó có dạng "nếu cấu hình thế này thì coi chừng thế kia", tức là viết được thành lệnh `if`, và ta có thể giao việc nhớ cho máy.

[[17 code]]
.title Hàm audit: soát một cấu hình có critic
.prompt Viết một dataclass mô tả cấu hình huấn luyện: độ dài tối đa, $\lambda$ của policy và của critic, cách chuẩn hóa advantage, loại đầu ra của critic, cách lọc câu bị cắt cụt, thông tin đặc quyền, cách khớp $\rho$, có nhiều lượt hay bất đồng bộ không. Rồi viết hàm `audit` trả về danh sách cảnh báo, mỗi cảnh báo chỉ tới bài giải thích nó. Chạy trên bảy cấu hình, trong đó có hai cấu hình chỉ điền những trường mà bài báo nói rõ. Đoán trước: PPO kiểu RLHF cổ điển sẽ nhận mấy cảnh báo?
.explain PPO kiểu RLHF cổ điển ($\lambda=0{,}95$) nhận ba cảnh báo: đích của critic có bootstrap, advantage chuẩn hóa theo batch, đầu ra không bị chặn.

Cấu hình giả định "lọc cả hai phía, $\lambda$ cố định $0{,}99$" nhận tới năm. Nặng nhất là lỗi lọc ở cả actor lẫn critic. Đáng nhớ nhất là $\lambda^L\approx1{,}8\cdot10^{-36}$ với chuỗi 8.192 token: token đầu coi như không nghe thấy gì.

BPCO và EasyPPO, khi chỉ điền những trường bài báo nêu, không bị cảnh báo. Ba cấu hình còn lại bị bắt đúng lỗi được cài sẵn: critic được xem `own_reward`, GAE đi qua token quan sát trong khi chạy bất đồng bộ và clip theo $\pi_{\text{old}}$, và $\rho$ khớp trên chính batch đang dùng.

Bộ quy tắc này chỉ bắt được lỗi ta đã biết. Một cấu hình không bị cảnh báo vẫn có thể hỏng theo cách chưa ai ghi lại.
[[/]]

## U19.8 | Lab 2: tự huấn luyện một critic nhỏ

Lab trước soát giấy tờ. Lab này cho bạn thấy critic học thật, với ba ý của U14 và U15: chặn đầu ra, chuẩn hóa nhiễu và chia mini-batch.

Bài toán được thu nhỏ để chạy rất nhanh. Mỗi prompt có 16 đặc trưng, và xác suất trả lời đúng $p(x)$ là một hàm của chúng, nên ta biết chính xác đáp án mà critic phải tìm. Khoảng 56% số prompt có $p\lt0{,}1$ hoặc $p>0{,}9$, tức kết quả gần như chắc chắn và ít nhiễu. Phần còn lại nằm gần $0{,}5$ hơn và nhiễu nhiều. Mỗi prompt có một nhóm 8 rollout đúng/sai.

Critic là một MLP nhỏ, học thẳng từ kết quả Monte Carlo ($\lambda_V=1$). Bạn sẽ so bốn cấu hình, mỗi lần đổi thêm một thứ: đầu tuyến tính, đổi sang đầu arctan, thêm chuẩn hóa nhiễu, rồi chia bốn mini-batch.

[[20 gpulab]]
.goal Huấn luyện cùng một MLP với bốn cấu hình, rồi so bốn thứ: sai số RMSE so với xác suất thật $p(x)$, EV theo phần thưởng, khoảng giá trị mà critic đoán ra, và tương quan giữa chuẩn gradient của từng prompt với độ lệch chuẩn kết quả trong nhóm.
.expect Về dữ liệu: 56% prompt có $p\lt0{,}1$ hoặc $p>0{,}9$, trung bình của $p$ là $0{,}498$. Trọng số nhiễu có trung bình $1{,}000$ và nằm giữa $0{,}481$ và $1{,}359$: nhóm đồng nhất nhận khoảng $1{,}36$, nhóm 4/8 nhận khoảng $0{,}48$.

Về critic: chạy trên CPU với 600 bước và 5 seed, đầu arctan luôn giữ $V$ trong $(0,1)$, còn đầu tuyến tính đoán ra cả số âm lẫn số lớn hơn 1. Chuẩn hóa nhiễu làm tương quan giữa chuẩn gradient và độ nhiễu của nhóm yếu đi, từ khoảng $0{,}45$ xuống khoảng $0{,}29$.

Bạn có thể bất ngờ ở cột RMSE: trên bài toán đồ chơi này, đầu tuyến tính lại sát $p(x)$ nhất (khoảng $0{,}03$, các cấu hình arctan khoảng $0{,}04$ tới $0{,}06$), còn EV của cả bốn gần như bằng nhau, quanh $0{,}60$. Hai kỹ thuật ấy được đặt ra để chống ngoại lệ và sụp đổ, mà ở đây thì không có gì sụp cả. Hãy thử thêm seed và tự làm bài toán khó hơn trước khi chọn phe.
.map
- U14.3 · Đầu chặn :: `Critic.forward` với `head="arctan"` trả về $\tfrac12+\arctan(z)/\pi$, luôn nằm trong $(0,1)$. Nhìn cột "V nhỏ nhất / lớn nhất" để thấy đầu tuyến tính đi ra ngoài $[0,1]$.
- U14.4 · Mục tiêu Monte Carlo :: Mỗi mẫu là một cặp prompt và rollout, nhãn là phần thưởng đúng/sai thật $R_{ij}$. Không có bootstrap nên EV được đo thẳng theo phần thưởng.
- U15.3 · Trọng số nhiễu :: `noise_weights` tính $1/\max(\text{std nhóm},\varepsilon)$ với $\varepsilon=\Delta/(2\sqrt n)$, rồi chia để trung bình bằng 1. Nhóm đồng nhất (0/8 hoặc 8/8) nặng hơn nhóm 4/8 khoảng $2{,}83$ lần.
- U15.4 · Mini-batch :: `perm.chunk(n_mb)` chia mẫu thành `n_mb` phần. Mỗi phần có một bước tối ưu riêng, kèm `clip_grad_norm_(…, 1.0)`.
- U15 · Chẩn đoán :: `grad_norm_corr` tính tương quan giữa chuẩn gradient của từng prompt (có và không có trọng số) với độ lệch chuẩn kết quả của nhóm. Đây là phép chẩn đoán ở Hình 3 của EasyPPO.
[[/]]

[[21 summary]]
.items
- Bốn câu hỏi định vị một phương pháp: critic làm baseline hay thay phần thưởng cuối, gán công theo đơn vị nào, vì sao tin được critic, dữ liệu đến ra sao.
- Đi từ triệu chứng về nguyên nhân: giá trị ngoài khoảng, EV cao giả, $\lambda$ nuốt tín hiệu, chuẩn hóa advantage, lọc câu cắt cụt, nhiễu không đều, critic còn non, bất đồng bộ, token quan sát.
- Đo critic bằng phần thưởng thật, chỉ dùng thông tin hợp lệ, và viết ra mục tiêu mà gradient đang thật sự tối ưu.
- Trước khi tin một bài báo, xem ablation, số seed, lượng tính toán hai bên, phạm vi kết luận và tầng bằng chứng.
- Hàm `audit` bắt lỗi đã biết, còn `critic_recipe.py` là chỗ để bạn tự thử từng thành phần.
[[/]]

[[22 reflist]]
[[/]]

## U19.9 | Thêm một phương pháp mới vào bản đồ

Bản đồ này sẽ cũ đi, nên bạn cần biết tự vẽ tiếp. Khi gặp một phương pháp chưa có ở đây, hãy điền cho nó một dòng. Ngoài bốn câu hỏi ban đầu, ghi thêm những chi tiết quyết định công thức: critic được nhìn thấy gì, đích là Monte Carlo hay TD, có thông tin đặc quyền không. Ghi cả hai mặt nạ mà R7 đã tách: một cái cho biết có được cộng lời đoán ở bước sau không, một cái cho biết vết của GAE có đi tiếp không.

Tách riêng hai cột "làm baseline" và "bootstrap", vì một phương pháp có thể làm cả hai. Mỗi ô nên trỏ về một công thức, một dòng mã hay một đoạn trong nguồn gốc. Hai đoạn mã cùng có biến tên `advantage` chưa chắc đang tính cùng một thứ.

Có một bài tập nhỏ để thử xem mình đã hiểu chưa. Lấy bảng tính tay ở R4 hoặc Chương 2, chọn một phương pháp trên bản đồ, tạo một buffer ba dòng có một chỗ kết thúc quỹ đạo nằm ở giữa. Rồi đoán: nếu đặt nhầm mặt nạ GAE ở chỗ ấy, con số nào sẽ sai đầu tiên? Làm được bài này nghĩa là bạn đã nắm phép truy hồi. Từ đó tới việc tái lập được cả phương pháp thì vẫn còn một quãng dài.

[[26 quiz]]
.qs
Q: Phương pháp nào để critic đứng thay phần thưởng cuối, nhưng chỉ trên những bài toán mà critic đã chứng tỏ là đoán giỏi?
A) BPCO
*B) AC2, với $\lambda=0$ trên bài đã sẵn sàng
C) EasyPPO
D) SAO
E: SAO và BPCO cũng bootstrap qua LA-GAE, nhưng vẫn thu phần thưởng cuối để làm đích huấn luyện. AC2 đi xa hơn: nó có thể cập nhật từ một đoạn chưa đi tới kết quả cuối, nên cần công tắc sẵn sàng.

Q: Trong các lựa chọn sau, cái nào bị `audit` coi là lỗi thiết kế vì nó làm đổi mục tiêu đang tối ưu?
A) Chỉ lọc câu bị cắt cụt ở actor
*B) Lọc câu bị cắt cụt ở cả actor và critic
C) Dùng đầu arctan
D) Dùng $\lambda$ co giãn theo độ dài
E: Khi cả hai mô hình cùng không thấy câu bị cắt cụt, mục tiêu trở thành "phần thưởng với điều kiện đã viết xong". Mô hình không còn bị phạt khi viết quá dài (U15).

Q: Chạy `audit` không thấy cảnh báo nào. Vì sao vẫn chưa thể nói cấu hình này tốt?
A) Vì công cụ này luôn báo sai
*B) Vì nó chỉ biết những lỗi rút ra từ các bài báo đã đọc, lỗi khác thì nó không thấy
C) Vì nó chỉ chạy được trên cấu hình của PPO
D) Vì nó chỉ kiểm tra tên của các trường
E: Mỗi quy tắc là một lỗi đã có người gặp và ghi lại. Lỗi chưa ai ghi lại thì không có dòng `if` nào chờ nó.

Q: Bằng chứng nào yếu nhất trong bốn loại sau?
A) Ablation từng thành phần với nhiều seed
*B) Một con số nằm trong chú thích biểu đồ, không có bảng, số seed hay độ dao động
C) Một phép suy toán học kiểm tra được bằng sai phân hữu hạn
D) Một kết quả đã được nhóm khác tái lập
E: Thiếu thiết lập, số lần chạy và độ dao động thì không biết con số ấy đáng tin tới đâu. Cũng phải công bằng khi đọc: blog gốc của TEMPO có nêu 25 game và hai lần chạy cho mỗi mô hình trên mỗi game, chỉ thiếu khoảng tin cậy và seed huấn luyện.
[[/]]
