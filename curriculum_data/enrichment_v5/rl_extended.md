# rl-exploration
## Mười lần đúng liên tiếp mới thấy phần thưởng
Một hành lang có 10 ô. Phần thưởng lớn nằm ở ô cuối. Ở mỗi ô có hai nút: tiến một ô, hoặc quay về đầu và nhận ngay 0,01 điểm. Agent chưa biết gì. Nó bấm bừa, và cơ hội tới đích trong một lần chạy là 1 trên 1.024.

Tệ hơn, nó sớm học được rằng nút quay về cho 0,01 điểm. ε-greedy sẽ chọn nút đó gần như luôn luôn, chỉ thỉnh thoảng thử nút kia. Trong mô phỏng của bài, sau 3.000 lần chạy nó vẫn chưa một lần tới đích. Thêm một cách tính thưởng cho điều mới lạ, agent tới đích sau khoảng 7 lần.

[R5](lesson:rl-bandits) dạy khám phá khi mỗi lựa chọn cho kết quả ngay. Ở đây phải thử **cả một chuỗi** mới có thông tin. Người ta gọi đó là khám phá sâu.

## Thưởng cho chỗ ít ghé
Ý đơn giản nhất: đếm số lần n(s, a) đã thử một hành động ở một trạng thái, rồi cộng thêm phần thưởng giảm dần theo số đếm.

$$r^{+}(s,a)=r(s,a)+\frac{\beta}{\sqrt{n(s,a)}}$$

Dạng căn bậc hai đến từ sai số thống kê: sau n lần đo, sai số của trung bình giảm theo 1/√n. Vậy phần cộng thêm nói rằng "chỗ này có thể tốt hơn ta tưởng chừng này". Hành động chưa từng thử được coi là tốt nhất có thể.

Điều quyết định là phần thưởng này phải được **lan ngược** qua Bellman, như phần thưởng thật. Nhờ vậy ô thứ ba trở nên hấp dẫn vì nó *dẫn tới* ô thứ tư chưa ai ghé. Nếu chỉ cộng phần thưởng khám phá vào bước hiện tại mà không lập kế hoạch, agent không có lý do đi qua chỗ quen để tới chỗ lạ.

## Khi không đếm được
Trong game Atari hay trong văn bản, gần như không có hai trạng thái giống hệt nhau. Mọi số đếm đều bằng 1. Cần một cách đo "đã quen chưa" biết khái quát.

[Random Network Distillation](https://arxiv.org/abs/1810.12894) làm việc này rất gọn. Lấy một mạng ngẫu nhiên, đóng băng. Lấy mạng thứ hai, dạy nó đoán đầu ra của mạng thứ nhất trên những trạng thái đã gặp. Sai số đoán là phần thưởng khám phá.

$$b(s)=\lVert \hat f_\phi(s)-f_{\text{ngẫu nhiên}}(s)\rVert^2$$

Trạng thái gặp nhiều thì đoán đúng, sai số nhỏ. Trạng thái lạ thì đoán sai. Trong ví dụ, mỗi lần gặp làm sai số còn 64% (0,8 bình phương). Sau 10 lần còn 1,15%, còn trạng thái chưa gặp vẫn giữ nguyên 100%. Đó là một bộ đếm mềm, không cần ô nhớ cho từng trạng thái.

## Bẫy chiếc tivi nhiễu
Tại sao không đơn giản đoán khung hình tiếp theo rồi thưởng cho sai số? Hãy đặt trong phòng một chiếc tivi phát nhiễu. Khung hình tiếp theo hoàn toàn ngẫu nhiên, nên sai số không bao giờ giảm. Trong code, đoán một đồng xu 4.000 lần vẫn còn sai số 0,25. Agent sẽ ngồi xem tivi mãi.

Có hai loại không chắc chắn. Loại thứ nhất do **chưa biết**, học thêm thì hết. Loại thứ hai do **thế giới vốn ngẫu nhiên**, học bao nhiêu cũng còn. Chỉ loại đầu đáng khám phá. RND tránh được phần lớn cái bẫy vì mục tiêu của nó là một hàm cố định, không có nhiễu: nhìn cùng một khung hình thì luôn có cùng đáp án. Tuy vậy, nếu tivi phát ra những khung hình *mới* không ngừng, thì với RND chúng vẫn là trạng thái lạ.

## Bốn điều cần chú ý khi làm thật
- **Thang đo**: sai số RND đầu quá trình có thể lớn gấp nhiều lần phần thưởng thật. Cần chia cho độ lệch chuẩn đang chạy.
- **Phần thưởng thay đổi**: cùng một trạng thái hôm nay được thưởng, mai thì không. Vì thế paper dùng hai đầu value, một cho phần thưởng thật, một cho phần thưởng khám phá, với hai hệ số chiết khấu riêng.
- **Ranh giới episode**: phần thưởng khám phá thường được tính xuyên qua lúc chết, vì nếu chết là mất hết điều mới lạ thì agent sẽ sợ thử.
- **Đánh giá**: khi báo điểm, tắt phần thưởng khám phá. Ta quan tâm phần thưởng thật.

## Với LLM thì sao?
Model ngôn ngữ đã được huấn luyện trước nên không bắt đầu từ số 0. "Bấm bừa" của nó vốn đã khá hợp lý. Khó khăn là chiều ngược lại: nó quá chắc chắn, và RL càng làm nó hẹp lại.

Các đòn bẩy vì vậy cũng khác: lấy nhiều mẫu hơn, giữ entropy ở mức vừa ([U4](lesson:u-entropy)), đặt model vào giữa đường bằng tiền tố lời giải ([AG4](lesson:ag-cold-start)), hoặc đổi mục tiêu sang giải được ít nhất một lần ([R28](lesson:rl-maxrl)). Đếm số lần gặp token không có nhiều nghĩa. Đếm số *cách giải* khác nhau thì có. Muốn đọc kỹ hơn, xem chương 2 của Sutton và Barto, rồi phần intrinsic reward trong [cuốn tổng quan của Murphy](https://arxiv.org/abs/2412.05265).

# rl-goals-hindsight
## Đá trượt khung thành này, nhưng trúng một khung thành khác
Bạn nhắm góc trái và bóng bay vào góc phải. Với mục tiêu ban đầu, đó là thất bại. Nhưng bạn vừa có một ví dụ hoàn hảo về cách sút vào góc phải. Con người học được từ cả hai. Agent chỉ thấy phần thưởng 0.

[Hindsight Experience Replay](https://arxiv.org/abs/1707.01495) (HER) biến ý này thành một dòng code: sau mỗi episode, lưu thêm một bản với **mục tiêu được thay bằng nơi đã thật sự tới**.

## Value có thêm một đầu vào là mục tiêu
Thay vì học một policy cho mỗi nhiệm vụ, ta học một policy nhận cả trạng thái và mục tiêu.

$$Q(s,a,g),\qquad r_g(s')=\mathbf 1[s'=g]$$

Điều kiện quan trọng: phần thưởng phải tính lại được cho *bất kỳ* mục tiêu nào mà không cần chạy lại môi trường. Với "tay robot chạm điểm g", chỉ cần so tọa độ. Với "người dùng hài lòng" thì không.

Điều kiện thứ hai là thuật toán off-policy, vì dữ liệu với mục tiêu mới không do policy có mục tiêu đó tạo ra. DQN, DDPG, SAC dùng được. PPO thì không dùng thẳng được.

## Ví dụ lật bit
Trạng thái là chuỗi n bit. Mỗi hành động lật một bit. Mục tiêu là một chuỗi cho trước. Phần thưởng chỉ có khi trùng hoàn toàn.

Với n = 5 có 32 trạng thái, agent thường vẫn đôi lần trúng nhờ may. Trong lab, Q-learning thường đạt 53% ở cuối, còn có HER đạt 77% với cùng số episode. Khi n tăng, khoảng cách trở thành tuyệt đối: n = 40 có hơn một nghìn tỉ mục tiêu, và agent thường không bao giờ thấy phần thưởng đầu tiên. Với HER, **mọi** episode đều có ít nhất một mục tiêu đã đạt.

Lab dùng bảng Q, nên mỗi cặp trạng thái và mục tiêu phải học riêng. Dùng mạng nơ-ron, việc học tới mục tiêu này còn giúp mục tiêu gần đó.

## Vì sao điều này hợp lệ?
Động lực của môi trường không phụ thuộc vào mục tiêu. Lật bit số 3 cho cùng kết quả dù bạn đang nhắm chuỗi nào. Vậy bộ (s, a, s′) là dữ kiện đúng với mọi g, chỉ phần thưởng cần tính lại. Q-learning chỉ cần những dữ kiện như vậy.

Lập luận gãy khi mục tiêu ảnh hưởng tới môi trường, chẳng hạn đối thủ nhìn thấy bạn đang nhắm đâu, hoặc đề bài làm thay đổi công cụ được cấp.

## Thiên lệch khi thế giới có may rủi
Một cánh cửa mở với xác suất 10%. Agent thử đi qua. Khi cửa mở, agent tới phòng bên kia, và HER lưu "mục tiêu: phòng bên kia, thành công". Khi cửa đóng, agent đứng yên, và HER lưu một mục tiêu khác.

Nếu chỉ nhìn các mẫu được gắn lại mục tiêu "phòng bên kia", lần nào hành động đẩy cửa cũng thành công. Ước lượng là 1,00 trong khi sự thật là 0,10. Ta đã chọn mục tiêu *sau khi* nhìn kết quả, nên mẫu không còn đại diện. Vì vậy cần giữ một tỉ lệ mẫu với mục tiêu gốc, và cẩn thận khi môi trường ngẫu nhiên mạnh. Trong môi trường tất định thì vấn đề này biến mất.

## Chọn mục tiêu nào để gắn lại?
- **Trạng thái cuối**: đơn giản nhất, mỗi episode thêm một mục tiêu.
- **Trạng thái tương lai trong cùng episode**: chọn vài điểm sau bước đang xét. Đây là lựa chọn thường dùng, vì cho mục tiêu ở nhiều khoảng cách.
- **Trạng thái bất kỳ trong bộ nhớ**: đa dạng nhưng phần lớn không đạt được từ bước đang xét.

HER tạo ra một chương trình học ngầm. Lúc đầu agent chỉ đi loanh quanh gần chỗ xuất phát, nên mục tiêu gắn lại đều dễ. Khi giỏi hơn, nó tới được nơi xa hơn, và mục tiêu cũng xa dần.

## Có dùng được cho LLM không?
Có một phiên bản trực tiếp: model viết một chương trình không qua đề bài gốc, nhưng chương trình ấy vẫn làm đúng *một việc nào đó*. Ta có thể viết lại đề bài cho khớp với việc nó đã làm, rồi dùng cặp này để học. Với nhiệm vụ có ràng buộc, chẳng hạn "viết đoạn văn 120 từ", một đoạn 90 từ là lời giải đúng của đề "viết 90 từ".

Hai điều cần giữ. Đề mới phải tự nhiên, nếu không model học làm những việc không ai yêu cầu. Và không được viết lại đề toán theo đáp số sai: lời giải sai của "17 × 24" không trở thành lời giải đúng của đề nào cả, vì các bước ở giữa vẫn sai. HER chỉ cứu được những thất bại mà *hành động vẫn đúng với một mục tiêu khác*.

## Một phép thử trước khi tin kết quả
Chạy bài lật bit với ba cấu hình: không HER, HER chỉ dùng mục tiêu gắn lại, và HER trộn cả mục tiêu gốc. Cấu hình hai có thể học nhanh lúc đầu rồi thiếu kinh nghiệm về đúng loại mục tiêu cần làm. Sau đó thêm may rủi: mỗi lần lật có 20% khả năng không xảy ra. Đo hai số cạnh nhau, giá trị Q dự đoán và tỉ lệ thành công thật khi chạy lại từ đầu. Nếu Q cao hơn hẳn tỉ lệ thật, bạn đang nhìn thấy độ lệch của cánh cửa 10% ở trên. Phép so này rẻ, và nó áp dụng được cho bất kỳ cách gắn lại nhãn nào, kể cả với LLM.

# rl-dqn-family
## Sáu mảnh ghép quanh DQN
[R9](lesson:rl-dqn) xây DQN với replay, target network và Double DQN. Trong vài năm sau đó, nhiều nhóm sửa từng chỗ yếu khác nhau. [Rainbow](https://arxiv.org/abs/1710.02298) ghép sáu cải tiến lại rồi gỡ từng cái ra để xem cái nào quan trọng: Double, Dueling, Prioritized Replay, n-step, Distributional và Noisy Nets. Bài này tính tay ba mảnh trong số đó. Distributional có [bài riêng](lesson:rl-distributional).

Điều nên mang theo không phải là danh sách tên, mà là câu hỏi: **mỗi mảnh sửa chỗ yếu nào?**

## Dueling: tách "chỗ này tốt" khỏi "nút này tốt"
Khi lái xe trên đường trống, bấm trái hay phải gần như không khác nhau. Điều đáng học là đường trống thì tốt. DQN thường phải học lại điều đó cho từng hành động riêng. [Dueling network](https://arxiv.org/abs/1511.06581) tách đầu ra làm hai nhánh, V cho trạng thái và A cho lợi thế của từng hành động.

Cộng thẳng Q = V + A thì có một rắc rối. V = 10 với A = (1, −1, 0) và V = 5 với A = (6, 4, 5) cho ra cùng một Q. Mạng không biết phải chia thế nào, nên hai nhánh trôi tùy ý. Cách sửa là trừ trung bình:

$$Q(s,a)=V(s)+A(s,a)-\frac1{|\mathcal A|}\sum_{a'}A(s,a')$$

Bây giờ V chính là trung bình của Q trên các hành động, và cách tách là duy nhất.

Lợi ích hiện ra ở cách học. Ban đầu mọi Q = 10. Ta thấy một mẫu cho hành động đầu tiên với đích 14. Sau một bước, hành động đó lên 10,667. Hai hành động **chưa hề được thử** cũng lên 10,267, vì V đã tăng. Thông tin về trạng thái được chia cho mọi hành động. Với nhiều hành động gần giống nhau, điều này tiết kiệm rất nhiều mẫu.

## Prioritized replay: ôn chỗ sai nhiều nhất
Bộ nhớ có một triệu bước, phần lớn đã học kỹ. Lấy mẫu đều thì phí. [Prioritized Experience Replay](https://arxiv.org/abs/1511.05952) chọn theo độ lớn của TD error:

$$P(i)=\frac{(|\delta_i|+\epsilon)^{\alpha}}{\sum_k(|\delta_k|+\epsilon)^{\alpha}},\qquad w_i=\big(N\,P(i)\big)^{-\beta}$$

Với bốn mẫu có TD error 4, 1, 1, 0 và α = 0,6, xác suất chọn là 0,526; 0,230; 0,230; 0,014. Mẫu sai nhiều được ôn gấp 38 lần mẫu đã đúng.

Nhưng chọn lệch thì trung bình cũng lệch. Q-learning cần kỳ vọng theo đúng tần suất của môi trường. Trọng số w trả lại điều đó. Trong code, trung bình có trọng số vẫn đúng bằng 1,5 như khi lấy đều. Nếu bỏ trọng số, một chuyển trạng thái hiếm và nhiễu sẽ được ôn mãi, vì TD error của nó không bao giờ về 0. Đây là chiếc tivi nhiễu của [R18](lesson:rl-exploration) trong hình dạng khác.

Trong thực tế β bắt đầu nhỏ rồi tăng tới 1, và trọng số được chia cho giá trị lớn nhất để bước học không vọt lên.

## n-step: đưa tin nhanh hơn
Với backup một bước, tin về phần thưởng đi mỗi lượt quét được một ô. Hành lang 12 ô cần 12 lượt để ô đầu tiên biết tin. Dùng 3 bước thì cần 4 lượt, 6 bước thì cần 2.

$$y_t=\sum_{k=0}^{n-1}\gamma^k r_{t+k}+\gamma^n\max_a Q_{\bar\theta}(s_{t+n},a)$$

Cái giá có hai phần. Phương sai tăng, vì cộng nhiều phần thưởng ngẫu nhiên hơn. Và có độ lệch off-policy: n hành động ở giữa do policy cũ chọn, còn ta muốn giá trị của policy mới. Rainbow dùng n = 3 và chấp nhận độ lệch này mà không hiệu chỉnh. [R22](lesson:rl-offpolicy) chỉ cách hiệu chỉnh khi cần.

## Các mảnh có cộng lại được không?
Không hẳn. Kết quả gỡ từng mảnh trong Rainbow cho thấy prioritized replay và n-step đóng góp nhiều nhất trên Atari, còn bỏ Double hay Dueling thì điểm trung vị thay đổi ít hơn. Đừng đọc thành "Double DQN vô dụng". Các mảnh sửa những chỗ yếu chồng lên nhau. Khi giá trị đã bị giới hạn trong một khoảng do phần distributional, lỗi ước lượng cao mà Double DQN chữa cũng nhỏ đi.

Bài học chung cho mọi nghiên cứu gỡ bỏ: kết quả "bỏ X không ảnh hưởng" luôn kèm vế "khi đã có những thứ còn lại".

## Tự làm lại
- Bắt đầu từ bản DQN một file, ví dụ của [CleanRL](https://github.com/vwxyzjn/cleanrl), để thấy hết mọi dòng.
- Thêm một mảnh mỗi lần, giữ nguyên seed và số bước môi trường.
- Viết kiểm thử nhỏ cho từng mảnh: hai nhánh dueling có duy nhất không, trọng số replay có trả lại đúng trung bình không, n-step có dừng đúng ở cuối episode không.
- Báo ít nhất năm seed. Trên game nhỏ, chênh lệch giữa các seed thường lớn hơn chênh lệch giữa các mảnh.

## Noisy Nets, mảnh hay bị bỏ quên
ε-greedy thử ngẫu nhiên ở mọi trạng thái với cùng một mức, dù chỗ đó đã quen hay còn lạ. Noisy Nets thay bằng cách cộng nhiễu vào **trọng số** của các lớp cuối, với độ lớn của nhiễu cũng được học. Ở vùng đã hiểu rõ, mạng có thể học giảm nhiễu. Ở vùng chưa rõ, nhiễu còn lớn nên hành động đổi nhiều hơn.

Có một khác biệt nữa. Nhiễu trên trọng số có thể giữ nguyên trong một đoạn, nên hành vi thử mang tính nhất quán qua vài bước thay vì giật từng bước. Cách này vẫn chưa phải khám phá sâu có mục đích như [R18](lesson:rl-exploration), nhưng bỏ được lịch giảm ε phải chỉnh tay.

# rl-distributional
## Hai lựa chọn cùng trung bình 5 điểm
Phương án một luôn cho 5 điểm. Phương án hai cho 0 hoặc 10, mỗi bên một nửa. Q-learning gán cho cả hai giá trị 5 và coi chúng như nhau. Nếu 0 điểm nghĩa là xe đâm vào tường, bạn sẽ không đồng ý.

RL phân phối học cả **hình dạng** của return thay vì chỉ trung bình. Điều đáng ngạc nhiên là trên Atari, học hình dạng giúp điểm tăng ngay cả khi cuối cùng ta vẫn chọn hành động theo trung bình.

## Bellman cho cả phân phối
Gọi Z(s, a) là return ngẫu nhiên. Trung bình của nó là Q(s, a). Phương trình Bellman viết lại cho chính biến ngẫu nhiên:

$$Z(s,a)\overset{D}{=}R(s,a)+\gamma\,Z(S',A')$$

Dấu bằng có chữ D nghĩa là hai vế có cùng phân phối, không phải cùng giá trị trong mỗi lần chạy. Đọc bằng lời: lấy phân phối ở trạng thái sau, co lại γ lần, dời đi r. Có ba thao tác: co, dời, và trộn các trạng thái sau theo xác suất.

[Bellemare, Dabney và Munos](https://arxiv.org/abs/1707.06887) chứng minh rằng với một policy cố định, phép này là một phép co theo khoảng cách Wasserstein, nên lặp lại sẽ hội tụ. Nhưng khi chọn hành động tốt nhất ở mỗi bước, phân phối có thể không ổn định dù trung bình vẫn hội tụ.

## C51: chia khối lượng lên một lưới cố định
Máy tính cần biểu diễn hữu hạn. C51 đặt 51 điểm cố định và học xác suất ở mỗi điểm. Sau khi co và dời, các điểm rơi vào giữa lưới, nên phải chiếu trở lại.

Tính tay với lưới 0, 1, 2, 3, 4. Phân phối cũ: 0 và 4, mỗi bên 0,5. Với r = 0,5 và γ = 0,5, điểm 0 tới 0,5 và điểm 4 tới 2,5. Cả hai nằm giữa hai mắt lưới, nên mỗi khối lượng 0,5 chia đôi cho hai bên. Kết quả: 0,25 ở mỗi điểm 0, 1, 2, 3.

Trung bình mới là 1,5, đúng bằng 0,5 + 0,5 × 2. Phép chiếu tuyến tính giữ nguyên trung bình, miễn là không có điểm nào rơi ra ngoài lưới. Hình dạng thì có bị nhòe. Huấn luyện dùng cross-entropy giữa phân phối đã chiếu và dự đoán.

Khoảng của lưới là một siêu tham số thật sự. Nếu return có thể tới 100 mà lưới dừng ở 10, mọi khối lượng dồn vào mép và model không thể biểu diễn sự thật.

## Hồi quy phân vị: đảo ngược cách chia
[QR-DQN](https://arxiv.org/abs/1710.10044) làm ngược lại: cố định xác suất, học vị trí. Ta học N con số, mỗi con số là một phân vị. Loss của phân vị τ phạt không đối xứng:

$$\rho_\tau(u)=u\,\big(\tau-\mathbf 1[u<0]\big),\qquad u=\text{đích}-\text{dự đoán}$$

Với τ = 0,9, đoán thấp bị phạt nặng gấp chín lần đoán cao, nên dự đoán bị đẩy lên tới chỗ 90% số mẫu nằm dưới. Trong code, phương án may rủi cho phân vị 10% là 0 và phân vị 90% là 10. Phương án chắc chắn cho cả hai là 5. Không cần chọn khoảng lưới trước.

## Vì sao học hình dạng lại giúp cả trung bình?
Chưa có câu trả lời duy nhất. Có vài cách giải thích được bàn nhiều. Dự đoán 51 con số là một nhiệm vụ phụ phong phú, buộc phần thân của mạng học đặc trưng tốt hơn. Cross-entropy cho gradient có độ lớn bị chặn, ổn định hơn sai số bình phương khi đích thay đổi mạnh. Và khi hai kết cục rất khác nhau, trung bình của chúng là một giá trị không bao giờ xảy ra, một đích khó học.

Ý thứ hai đang được dùng lại trong LLM: nhiều critic hiện nay dự đoán giá trị bằng phân loại trên các khoảng thay vì hồi quy một số. [U8](lesson:u-value) có liên quan trực tiếp.

## Quyết định theo rủi ro
Khi đã có phân phối, ta có thể chọn theo tiêu chí khác trung bình. CVaR 20% là trung bình của 20% kết cục tệ nhất: 5 cho phương án chắc chắn, 0 cho phương án may rủi. [R17](lesson:rl-constraints-risk) dùng chính số đo này.

Cần nhớ hai điều. Phân phối ở đây là sự ngẫu nhiên của **môi trường và policy**, không phải mức thiếu hiểu biết của model. Một trạng thái chưa từng gặp vẫn có thể nhận một dự đoán rất hẹp và rất sai. Và CVaR tính ở từng bước không tự động cho ra policy tối ưu CVaR của cả episode.

Với agent LLM, phân phối của điểm số trên nhiều lần chạy thường đáng xem hơn trung bình. Một agent 60% trên mọi đề khác với một agent 100% trên 60% số đề. Để đi xa hơn, cuốn [Distributional Reinforcement Learning](https://www.distributional-rl.org/) của Bellemare, Dabney và Rowland được phát hành miễn phí.

## Ba phép thử cho code của bạn
Đưa vào một trạng thái cuối, r = 1. Phân phối đích phải dồn hết vào điểm 1, không phụ thuộc γ. Đưa vào một phân phối bất kỳ với r = 0 và γ = 1. Phép chiếu phải trả lại đúng phân phối cũ. Lấy một phân phối ngẫu nhiên nằm trọn trong lưới, so trung bình trước và sau khi chiếu: hai số phải bằng nhau tới sai số làm tròn. Ba phép thử này bắt được gần hết các lỗi chỉ số, chẳng hạn khi đích rơi đúng vào một mắt lưới và khối lượng bị cộng hai lần hoặc biến mất.

# rl-offpolicy
## Dùng dữ liệu của hôm qua để dạy policy của hôm nay
Dữ liệu do policy cũ μ tạo ra. Ta muốn biết policy mới π tốt cỡ nào. Nếu cứ lấy trung bình, ta đo μ chứ không đo π. Lý thuyết có câu trả lời chính xác: nhân với tỉ số xác suất. Thực tế có một vấn đề: câu trả lời chính xác ấy gần như không dùng được khi chuỗi dài.

Bài này xây ba cách sửa, từ đúng nhưng nhiễu tới lệch nhưng ổn định. Đây là nền của V-trace, của PPO, và của mọi hệ RL bất đồng bộ như ở [AG7](lesson:ag-async).

## Nhân dồn thì nổ
Mỗi bước có tỉ số ρ = π(a|s)/μ(a|s). Trọng số của cả quỹ đạo là tích các tỉ số. Kỳ vọng của mỗi ρ dưới μ bằng 1, nên ước lượng không lệch. Nhưng hãy nhìn bình phương của nó.

Cho π chọn hành động 0 với xác suất 0,9 còn μ chọn đều 0,5. Kỳ vọng ρ² mỗi bước là 0,9²/0,5 + 0,1²/0,5 = 1,64. Qua T bước độc lập, nó nhân dồn thành 1,64ᵀ. Mười bước được 141, hai mươi bước được khoảng 19.800. Hầu hết quỹ đạo có trọng số gần 0, và vài quỹ đạo gánh cả tổng.

Trong lab, giá trị đúng là 9. Ước lượng theo cả quỹ đạo từ 8.000 mẫu có độ lệch chuẩn mỗi mẫu là 124.

## Từng bước: chỉ dùng tỉ số đã xảy ra
Phần thưởng ở bước 3 không phụ thuộc hành động ở bước 7. Vậy trọng số của nó chỉ cần các tỉ số từ đầu tới bước 3.

$$\hat V=\sum_{t}\gamma^t\Big(\prod_{k\le t}\rho_k\Big)r_t$$

Vẫn không lệch, và độ lệch chuẩn giảm từ 124 xuống 37. Tốt hơn nhưng vẫn quá lớn. Muốn giảm mạnh hơn nữa phải chấp nhận một chút lệch.

## V-trace: cắt tỉ số, có chủ ý
[IMPALA](https://arxiv.org/abs/1802.01561) cần học từ rất nhiều máy sinh dữ liệu chạy trễ vài phiên bản. V-trace kết hợp hai ý: dùng value để rút ngắn chuỗi, và cắt tỉ số để nó không nhân dồn.

$$v_t=V(s_t)+\sum_{k\ge t}\gamma^{k-t}\Big(\prod_{i=t}^{k-1}c_i\Big)\,\rho_k\,\big(r_k+\gamma V(s_{k+1})-V(s_k)\big)$$

với ρₖ = min(ρ̄, π/μ) và cᵢ = min(c̄, π/μ). Hai mức cắt làm hai việc khác nhau, và đây là chỗ hay bị trộn.

- **c̄** quyết định tin tức đi ngược xa bao nhiêu. Nó ảnh hưởng tốc độ học, không đổi đích đến.
- **ρ̄** quyết định đích đến. Nó đổi chính policy đang được đánh giá.

Tính tay ba bước, phần thưởng 1 ở cuối, mọi V = 0,5. Khi on-policy, mọi tỉ số bằng 1 và cả ba đích đều là 1, giống Monte Carlo. Bây giờ cho bước giữa có tỉ số 0,2: hành động ấy rất lạ với policy mới. Hai đích đầu tụt còn 0,6, còn đích cuối vẫn là 1,0. V-trace nói rằng "thành công này đi qua một bước mà ta sẽ hiếm khi làm, nên chỉ tin một phần".

## Cắt thì lệch về đâu?
Cắt ρ không chỉ thêm sai số mơ hồ. Điểm hội tụ là giá trị của một policy cụ thể, nằm giữa μ và π:

$$\pi_{\bar\rho}(a\mid s)\propto\min\big(\bar\rho\,\mu(a\mid s),\ \pi(a\mid s)\big)$$

Với π = (0,9; 0,1) và μ = (0,5; 0,5), cắt ở ρ̄ = 1 thì ta đang đánh giá policy (0,833; 0,167). Cắt ở 1,8, đúng bằng tỉ số lớn nhất, ta được đúng π. Cắt ở 0,5 thì được (0,714; 0,286). Biết được mình đang ước lượng policy nào thì tốt hơn nhiều so với việc chỉ biết rằng "có lệch".

[Retrace](https://arxiv.org/abs/1606.02647) dùng ý tương tự cho hàm Q, với hệ số vết λ·min(1, π/μ), và giữ được đích đúng.

## Bộ ba nguy hiểm
Ba thứ sau, dùng riêng từng thứ hoặc từng cặp thì thường ổn. Dùng cả ba thì value có thể phân kỳ: xấp xỉ hàm, bootstrap, và học off-policy. Sutton và Barto gọi đó là *deadly triad*, ở chương 11.

Nguyên nhân: bootstrap co sai số nếu các trạng thái được cập nhật theo đúng tần suất mà policy ghé chúng. Dữ liệu off-policy đổi tần suất ấy, và xấp xỉ hàm làm một cập nhật ở chỗ này kéo giá trị ở chỗ khác đi. [R9](lesson:rl-dqn) có một ví dụ phân kỳ tính được bằng tay. DQN có đủ cả ba và vẫn chạy được nhờ target network và replay lớn, nhưng không có định lý nào bảo đảm.

## Với LLM
PPO dùng tỉ số ở từng token và cắt nó. Đó là một cách sửa khác, nhắm vào bước cập nhật chứ không nhắm vào ước lượng giá trị. Khi dữ liệu trễ nhiều phiên bản, cần kiểm tra cả hai: advantage tính từ value nào, và ratio đang cắt bao nhiêu phần trăm token.

- Lưu log-prob tại lúc sinh, cho từng token hoặc từng lượt.
- Báo ESS và tỉ lệ bị cắt theo độ cũ của dữ liệu.
- Khi ESS thấp, bớt trễ sẽ hiệu quả hơn tinh chỉnh công thức.

## Bài tập nhỏ để nhớ lâu
Đặt cả ba tỉ số bằng nhau và bằng 1,8, rồi cắt ở 1. V-trace cho đúng kết quả on-policy, dù hai policy khác nhau rõ rệt. Đó là vì cắt một phía không thấy những hành động mà policy mới thích hơn. Giờ đổi tỉ số ở bước giữa thành 0,5 và tính lại: hai đích đầu là 0,75. Tin tức bị giảm đúng theo mức policy mới còn muốn đi qua bước đó.

# rl-options
## Bạn không lên kế hoạch bằng từng thớ cơ
"Đi ra sân bay" gồm hàng nghìn cử động. Khi lập kế hoạch, bạn nghĩ "gọi xe, tới nơi, làm thủ tục". Mỗi mục là một hành vi kéo dài, có lúc bắt đầu và lúc kết thúc. RL phân cấp cho agent khả năng tương tự, và khung lý thuyết quen thuộc nhất là **option**, do [Sutton, Precup và Singh](https://people.cs.umass.edu/~barto/courses/cs687/Sutton-Precup-Singh-AIJ99.pdf) đưa ra năm 1999.

Một option gồm ba phần: tập trạng thái được phép bắt đầu, một policy bên trong, và xác suất dừng ở mỗi trạng thái. Một hành động thường là option đặc biệt, dừng sau đúng một bước. Vì vậy khung này mở rộng MDP mà không bỏ gì.

## Bellman phải biết thời gian đã trôi
Giả sử option o chạy k bước, thu tổng phần thưởng chiết khấu R rồi dừng ở s′.

$$Q(s,o)=\mathbb E\big[R+\gamma^{k}\max_{o'}Q(s',o')\big]$$

Điểm mấu chốt là γᵏ, không phải γ. Quá trình ở mức option gọi là semi-MDP, vì các bước có độ dài khác nhau.

So hai option với γ = 0,9. Option dài đi năm bước rồi tới chỗ đáng giá 10: 0,9⁵ × 10 = 5,905. Option ngắn nhận 2 ngay, rồi sau hai bước tới chỗ đáng giá 4: 2 + 0,81 × 4 = 5,24. Hai bên khá gần nhau. Nếu quên thời gian và chiết khấu mỗi bên một lần, ta được 9,0 so với 5,6 và tưởng option dài bỏ xa. Với những option rất dài, lỗi này làm agent luôn chọn việc kéo dài.

## Ba lợi ích, mỗi cái có điều kiện
**Tin tức đi nhanh hơn.** Hành lang 60 ô, phần thưởng ở cuối. Value iteration với bước đơn cần 60 lượt quét để ô đầu biết tin. Thêm một option đi 10 ô, chỉ cần 6 lượt, và giá trị tìm được vẫn đúng như cũ vì hành động đơn còn đó.

**Khám phá có hướng.** Bấm bừa ở mức option đưa agent đi xa, thay vì lắc quanh một chỗ. Điều này chỉ đúng khi option đi tới những nơi có ích. Option tệ làm khám phá kém đi.

**Dùng lại.** "Mở cửa" học ở phòng này dùng được ở phòng khác. Muốn vậy, policy bên trong phải nhìn những đặc trưng chung, không nhớ tọa độ.

## Tự học option, và hai cách nó sụp
[Option-Critic](https://arxiv.org/abs/1609.05140) học cả ba phần bằng gradient từ phần thưởng của nhiệm vụ. Vấn đề là không có gì trong phần thưởng yêu cầu option phải *có nghĩa*. Hai kiểu sụp hay gặp:

- Option dừng ngay sau mỗi bước. Khi đó phân cấp biến mất, chỉ còn policy thường. Chọn lại ở mỗi bước không bao giờ tệ hơn về mặt lý thuyết, nên gradient đẩy về phía này.
- Một option chạy suốt episode và làm mọi việc.

Xác suất dừng b cho độ dài trung bình 1/b: b = 0,2 cho năm bước, b = 0,01 cho một trăm bước. Người ta thường cộng một chi phí nhỏ mỗi lần đổi option để giữ độ dài hợp lý. Hãy luôn báo phân bố độ dài option và mức sử dụng từng option. Nếu thấy độ dài gần 1, bạn đang trả tiền cho một phân cấp không tồn tại.

## Agent LLM vốn đã phân cấp
Nhìn một agent lập trình qua lăng kính này. Một episode có 12.000 token, 40 lượt, và khoảng 5 mục tiêu con: đọc lỗi, tìm chỗ sai, sửa, chạy test, viết tóm tắt. Mỗi lượt là một option trên token. Mỗi mục tiêu con là một option trên lượt.

Ở mức token, công phải lan qua 12.000 bước. Ở mức mục tiêu con, chỉ năm bước. Đây là lý do [ArCHer](https://arxiv.org/abs/2402.19446) đặt critic ở mức lượt, và [U16](lesson:u-ac2), [U17](lesson:u-tempo) gom nhiều bước thành một khối. Gọi một agent con cũng là chọn một option: agent chính quyết định *giao việc gì*, agent con lo phần thực thi, rồi trả về một bản tóm tắt.

Ba câu hỏi từ lý thuyết option giúp soi các hệ này:
- Ai quyết định lúc dừng? Nếu agent con chạy tới hết ngân sách, nó có điều kiện dừng quá yếu.
- Thời gian có được tính không? Một agent con dùng 50 lượt phải đắt hơn một agent con dùng 2 lượt.
- Khi đang chạy dở mà tình hình đổi, có được ngắt không? Về lý thuyết, cho phép ngắt khi có lựa chọn tốt hơn thì không làm giảm giá trị.

## Khi nào không nên phân cấp
Nếu nhiệm vụ ngắn, hoặc phần thưởng dày, policy phẳng đơn giản hơn và dễ gỡ lỗi hơn. Phân cấp thêm một tầng quyết định, thêm một nguồn mất ổn định: tầng trên học trong lúc tầng dưới còn đang đổi, nên cùng một lựa chọn hôm nay và ngày mai cho kết quả khác nhau. Hãy thử policy phẳng trước, đo xem công có thật sự lan không tới không, rồi mới thêm tầng.

Có một phép thử rẻ. Viết tay hai hoặc ba option hợp lý cho môi trường của bạn, rồi cho agent chọn giữa chúng. Nếu option viết tay còn không giúp nhanh hơn, option tự học sẽ khó làm được, và chỗ nghẽn nằm ở nơi khác.

# rl-multi-agent
## Luôn thắng bản trước, mà vẫn không giỏi lên
Bạn huấn luyện agent chơi oẳn tù tì bằng cách cho nó luyện để thắng phiên bản mới nhất của chính nó. Bản đầu ra búa. Bản hai học ra bao và thắng 100%. Bản ba ra kéo, thắng 100%. Bản bốn ra búa. Ta đã về chỗ cũ.

Đồ thị "tỉ lệ thắng bản trước" luôn là 100%. Khi đấu với cả nhóm búa, bao, kéo, mọi bản đều đúng 50%. Tiến bộ là ảo. Đây là bài học đầu tiên về nhiều tác tử: **tốt hơn ai?** quan trọng không kém "tốt hơn bao nhiêu".

## Từ MDP sang trò chơi
Khi có nhiều agent cùng học, môi trường của mỗi agent gồm cả những agent khác. Nhìn từ phía một agent, luật chơi đổi liên tục, vì đối thủ đang đổi. Giả định đứng yên mà [R7](lesson:rl-td) và [R8](lesson:rl-control) dựa vào không còn.

Mô hình chuẩn là Markov game: trạng thái chung, mỗi agent một hành động, mỗi agent một phần thưởng.

$$s'\sim P(\cdot\mid s,a^1,\ldots,a^n),\qquad r^i=R^i(s,a^1,\ldots,a^n)$$

Ba kiểu quan hệ cần tách: hợp tác hoàn toàn (chung một phần thưởng), đối kháng hoàn toàn (tổng bằng 0), và hỗn hợp. Phần lớn đời thật là loại ba.

## "Tối ưu" nghĩa là gì khi có người khác?
Không còn một policy tốt nhất đứng một mình, vì điều tốt nhất phụ thuộc người khác làm gì. Khái niệm thay thế là **cân bằng Nash**: một bộ policy mà không ai có lợi khi tự ý đổi.

Với oẳn tù tì, cân bằng là ra mỗi thứ 1/3. Nó không thắng nhiều, nhưng không ai khai thác được. Độ "bị khai thác" đo khoảng cách tới cân bằng: đối thủ giỏi nhất có thể thắng ta bao nhiêu. Đó là thước đo tuyệt đối, tốt hơn tỉ lệ thắng trước một đối thủ cụ thể.

Cân bằng không có nghĩa là tốt cho mọi người. Trong bài toán tù nhân, khai luôn là lựa chọn tốt hơn cho từng người dù người kia làm gì. Nên cân bằng là cả hai cùng khai, tổng điểm 2, trong khi cùng im được 6. Khi huấn luyện nhiều agent, mỗi agent tối ưu phần thưởng riêng có thể đưa cả nhóm tới chỗ tệ.

## Cách chữa: nhớ cả lịch sử đối thủ
Thay vì chỉ luyện với bản mới nhất, hãy đáp lại **trung bình** của mọi bản từng gặp. Cách này gọi là fictitious play. Trong code, sau 10 lượt chiến lược trung bình còn lệch và bị khai thác 0,18. Sau 100 lượt còn 0,07. Sau 10.000 lượt còn 0,004, rất gần (1/3, 1/3, 1/3).

Chú ý thứ hội tụ là **trung bình** của lịch sử, không phải chiến lược mới nhất. Bản mới nhất vẫn nhảy qua lại. Kết quả hội tụ này đúng cho trò chơi hai người tổng bằng 0. Trò chơi tổng quát thì không có bảo đảm.

Các hệ lớn dùng cùng ý: giữ một kho đối thủ cũ, thỉnh thoảng lấy ra đấu lại, và thêm những đối thủ chuyên đi tìm điểm yếu. Cờ vây tự chơi ít gặp vòng lặp hơn vì trò chơi gần như có thứ tự mạnh yếu, và tìm kiếm cây bù thêm phần còn thiếu. [W3](lesson:wm-muzero) nói về phần tìm kiếm.

## Huấn luyện chung, chạy riêng
Trong bài toán hợp tác, một cách phổ biến là khi huấn luyện, critic được nhìn mọi thứ: trạng thái chung và hành động của mọi agent. Khi chạy thật, mỗi actor chỉ dùng phần quan sát của mình. Critic nhìn đủ nên không thấy môi trường "tự dưng đổi", và actor vẫn chạy độc lập được.

Còn lại là chia công: cả đội được 1 điểm, ai làm? Một câu trả lời là so với phản thực: nếu agent này làm khác đi còn những người khác giữ nguyên, điểm đội thay đổi bao nhiêu? Đây là cùng câu hỏi với [AG5](lesson:ag-turn-credit), chỉ thay "lượt nào" bằng "ai".

## LLM có ở trong trò chơi không?
Có, thường xuyên hơn ta nghĩ.
- Người ra đề và người giải ở [SI4](lesson:rsi-self-proposing) là hai vai với phần thưởng kéo ngược chiều.
- Model và reward model: một bên tìm điểm yếu của bên kia. Cập nhật luân phiên giống tự chơi và có thể chạy vòng.
- Nhiều agent chia nhau một kho mã: hợp tác, quan sát riêng, chung phần thưởng.

Trong mọi trường hợp, hãy giữ một nhóm đối thủ **đóng băng** để đo. Nếu chỉ đo với đối thủ đang cùng học, bạn không phân biệt được "ta mạnh lên" với "nó yếu đi". Hệ số Elo cũng dễ lừa khi có quan hệ vòng tròn như oẳn tù tì, vì nó ép mọi người lên một thang duy nhất. Cuốn [Multi-Agent Reinforcement Learning](https://www.marl-book.com/) của Albrecht, Christianos và Schäfer miễn phí và đi từ trò chơi ma trận tới thuật toán sâu.

Bước đầu hợp lý là làm lại ví dụ oẳn tù tì với một thay đổi nhỏ: cho thắng bằng búa được 2 điểm. Cân bằng không còn là 1/3 mỗi thứ. Tính tay sẽ ra búa 1/4, bao 1/2, kéo 1/4. Rồi xem fictitious play có tìm ra không.

# rl-inverse
## Nhìn người khác làm, đoán họ muốn gì
Bạn theo dõi một người đi làm mỗi ngày. 60% số ngày họ đi qua công viên, dù đường đó dài hơn hai phút. Bạn không hỏi được, nhưng có thể suy ra: họ thích công viên, và thích tới mức đáng bỏ thêm vài phút.

Đó là **inverse reinforcement learning** (IRL). RL thường cho phần thưởng rồi tìm hành vi. IRL cho hành vi rồi tìm phần thưởng.

Vì sao không chép thẳng hành vi? Vì khi đường bị chặn, người chỉ biết chép sẽ không biết làm gì. Người biết *mục đích* thì tính lại được. Phần thưởng là cách mô tả ngắn gọn và dễ chuyển sang hoàn cảnh mới hơn.

## Bài toán có vô số đáp án
Phần thưởng bằng 0 ở mọi nơi giải thích được mọi hành vi, vì mọi hành vi đều tối ưu như nhau. Cộng một hằng số vào mọi đường đi không đổi lựa chọn nào. Vậy từ hành vi không thể suy ra phần thưởng duy nhất. Phải thêm nguyên tắc để chọn.

[MaxEnt IRL](https://cdn.aaai.org/AAAI/2008/AAAI08-227.pdf) chọn nguyên tắc sau: trong mọi phân phối có đặc trưng trung bình khớp với người thật, hãy lấy phân phối **ít giả định thêm nhất**, tức là entropy lớn nhất. Kết quả là:

$$P_\theta(\tau)=\frac{\exp(\theta^\top f(\tau))}{\sum_{\tau'}\exp(\theta^\top f(\tau'))},\qquad \nabla_\theta\log P(\text{mẫu})=\bar f_{\text{người}}-\mathbb E_{P_\theta}[f]$$

Gradient rất dễ đọc: nếu người đi qua công viên nhiều hơn model, tăng điểm cho công viên.

## Tính với bốn con đường
Mỗi đường có hai đặc trưng: số phút và có qua công viên không. Đường lớn (10, 0), công viên (12, 1), vòng xa (20, 1), kẹt xe (18, 0). Người đi 30% đường lớn, 60% công viên, 10% vòng xa. Đặc trưng trung bình: 12,2 phút và 70% qua công viên.

Sau khi khớp, θ của mỗi phút là −0,275 và của công viên là +1,397. Chia hai số: một lần qua công viên đáng giá khoảng 5,1 phút. Đây là con số có thể kiểm tra: nếu mở một công viên khác dài hơn 4 phút, model dự đoán người này vẫn hay chọn nó.

Policy khớp được là 27%, 63%, 7% và 3% cho kẹt xe. Người thật chưa bao giờ đi đường kẹt xe, nhưng model vẫn để 3%. MaxEnt chỉ hứa khớp **trung bình đặc trưng**, không hứa khớp từng con đường. Nếu 3% đó quan trọng, ta thiếu một đặc trưng.

## GAIL: bỏ qua bước viết ra phần thưởng
Trong bài toán lớn, IRL phải giải một bài RL đầy đủ ở mỗi bước cập nhật θ. [GAIL](https://arxiv.org/abs/1606.03476) thay bằng một bộ phân biệt D, học tách hành vi của người khỏi hành vi của agent. Agent được thưởng khi đánh lừa được D.

$$D^*(s,a)=\frac{p_{\text{người}}(s,a)}{p_{\text{người}}(s,a)+p_{\text{agent}}(s,a)}$$

Với bốn đường và agent đang chọn đều, D* là 0,545; 0,706; 0,286; 0. Đường công viên được thưởng nhiều nhất vì người đi nó nhiều hơn agent. Khi agent khớp hoàn toàn, D* = 0,5 khắp nơi và không còn tín hiệu.

Điểm khác biệt với chép hành vi: GAIL so các cặp trạng thái và hành động mà agent **tự đi tới**. Nên nó cũng học cách quay lại khi lạc, điều mà BC không có. Cái giá là phải tương tác với môi trường, và việc huấn luyện hai mạng đối kháng vốn khó ổn định.

## Đặt cạnh các phương pháp đã học
- **Behavior cloning** ([O2](lesson:orl-bc)): chép hành động ở trạng thái của người. Rẻ, nhưng lỗi cộng dồn.
- **DAgger** ([OD2](lesson:od-state-coverage)): agent đi, người ghi nhãn tại chỗ agent tới. Cần hỏi được người.
- **On-policy distillation** ([3](lesson:opd)): như DAgger, nhưng teacher là model và cho cả phân phối.
- **IRL và GAIL**: chỉ cần mẫu, không cần hỏi, nhưng cần môi trường để thử.
- **Reward model trong RLHF** ([HF2](lesson:hf-reward)): cũng học phần thưởng từ người, nhưng từ **so sánh** thay vì từ minh họa. Mô hình Bradley–Terry và MaxEnt IRL có chung dạng hàm mũ của điểm số.

## Những điều IRL không cho bạn
Người không tối ưu. Họ có thói quen, có lúc mệt, có lúc không biết đường khác. IRL gán mọi điều đó cho "sở thích". Nếu người đi công viên vì không biết đường lớn, phần thưởng suy ra sẽ sai.

Phần thưởng học được chỉ đáng tin quanh vùng có mẫu. Khi đem cho một agent mạnh tối ưu, nó sẽ tìm tới những chỗ mà người chưa từng đi, nơi phần thưởng là phép ngoại suy. Đó là cùng cái bẫy với reward model ở [RM4](lesson:rm-overoptimization). Vì vậy hãy kiểm tra phần thưởng bằng cách thay đổi môi trường và xem dự đoán hành vi có còn hợp lý, trước khi dùng nó để huấn luyện.

## Kiểm tra bằng cách đổi thế giới
Trong ví dụ bốn đường, hãy thử hai thay đổi. Thêm một đường mới 11 phút có qua công viên: θ đã học dự đoán đường này sẽ được chọn nhiều nhất, khoảng 45%, và ta có thể chờ xem người thật có làm vậy không. Sau đó bỏ đặc trưng công viên rồi khớp lại. Model chỉ còn số phút để giải thích, nên nó đoán đường lớn được chọn 49% số lần trong khi người thật chỉ 30%, và gán hơn 10% cho đường kẹt xe chưa ai đi. Khớp kém như vậy là dấu hiệu ta thiếu đặc trưng, không phải dấu hiệu người đó lạ lùng.

# rl-optimism
## Ổ khóa số tám vòng
Một ổ khóa có tám bước, mỗi bước hai nút. Bấm sai một lần là phải làm lại từ đầu. Bấm bừa, cơ hội mở được là 1 trên 256. Một người có trí nhớ thì làm khác: thử nút trái ở bước một, sai thì lần sau thử nút phải. Nhiều nhất chín lần là mở được.

Khoảng cách giữa 256 và 9 là khoảng cách giữa hàm mũ và hàm tuyến tính. Lý thuyết RL hỏi: **thuật toán nào bảo đảm nằm ở phía tuyến tính, trên mọi bài toán?** Bài này giới thiệu ba công cụ chính của lý thuyết đó mà không cần chứng minh dài.

## Đo việc học bằng regret
Chơi K episode, mỗi episode dùng policy πₖ. Regret là tổng phần thưởng mất đi so với việc biết trước policy tốt nhất.

$$\text{Regret}(K)=\sum_{k=1}^{K}\big(V^*(s_1)-V^{\pi_k}(s_1)\big)$$

Nếu regret tăng đều theo K, agent không học. Nếu regret chia K tiến về 0, agent dần đạt tối ưu. Thước đo này tính cả cái giá của việc thử, điều mà "điểm cuối" bỏ qua. Bạn đã gặp nó ở [R5](lesson:rl-bandits), giờ thêm chiều thời gian.

## Lạc quan khi chưa chắc
Nguyên tắc: nếu chưa biết một hành động tốt cỡ nào, hãy cho rằng nó **tốt nhất trong mức còn hợp lý**. Rồi cứ làm theo kế hoạch tốt nhất.

Có hai kết cục và cả hai đều có lợi. Nếu hành động thật sự tốt, ta được thưởng. Nếu nó tệ, ta học được điều đó và không bị lừa lần nữa. Lạc quan sai thì tự sửa, vì nó dẫn ta tới đúng chỗ có dữ liệu để sửa. Bi quan sai thì không tự sửa, vì ta tránh chỗ đó mãi mãi.

Trong lab, agent coi điều chưa thử là đáng giá 1 mở được khóa sau trung bình 7,4 lần. Agent coi điều chưa thử là đáng giá 0 cần trung bình 346 lần. Hai agent dùng cùng dữ liệu, cùng thuật toán lập kế hoạch, chỉ khác một con số mặc định.

Đây là điểm đối lập thú vị với offline RL. [O3](lesson:orl-cql) dạy **bi quan** với điều chưa thấy. Lý do là ở đó ta không được thử, nên lạc quan sai không bao giờ được sửa. Cùng một sự thiếu hiểu biết, hai cách xử lý ngược nhau, tùy ta có được phép hỏi thêm môi trường không.

## Thuật toán và con số
UCBVI thực hiện nguyên tắc này trong MDP dạng bảng: ước lượng mô hình từ số đếm, cộng thêm phần thưởng cỡ 1/√n, rồi chạy value iteration. [Azar và cộng sự](https://arxiv.org/abs/1703.05449) chứng minh cận regret:

$$\tilde O\big(\sqrt{HSAT}+H^2S^2A+H\sqrt T\big)$$

H là độ dài episode, S số trạng thái, A số hành động, T tổng số bước. Dấu ngã giấu các thừa số log. Khi T đủ lớn, số hạng đầu là chính. Đọc nó như sau: muốn sai số trung bình giảm một nửa, cần gấp bốn dữ liệu. Muốn học thế giới có gấp đôi trạng thái với cùng chất lượng, cần khoảng gấp đôi dữ liệu.

Cũng nên thấy điều con số này nói về LLM: S là số trạng thái khác nhau. Với văn bản, S khổng lồ và cận trở nên vô nghĩa. Lý thuyết dạng bảng cho ta **nguyên tắc**, không cho ta số mẫu cần để huấn luyện một model.

## Bổ đề mô phỏng: mô hình sai một chút thì sao?
Giả sử ta học được mô hình với sai số chuyển trạng thái ε ở mỗi bước. Kế hoạch lập trên mô hình đó lệch bao nhiêu khi đem dùng thật?

$$\big|V^{\pi}_{\hat M}-V^{\pi}_{M}\big|\ \lesssim\ \tfrac12\,\varepsilon\,H^2$$

Lý do có bình phương: ở mỗi bước ta có thể rẽ sai với xác suất cỡ ε, và một khi đã rẽ sai thì mất phần thưởng của tất cả các bước còn lại. Với ε = 0,001 và H = 10, sai lệch khoảng 0,05 trên thang 10. Với H = 100, là 5 trên thang 100, tức 5%. Episode dài gấp mười làm sai số tuyệt đối gấp một trăm.

Đây là phiên bản có công thức của điều bạn đã thấy ở world model ([W1](lesson:wm-intro)), ở BC, và ở agent nhiều lượt: lỗi nhỏ mỗi bước, hậu quả theo bình phương độ dài.

## Lý thuyết giúp gì cho người làm thực hành?
- Nó cho biết điều gì **không thể**: không thuật toán nào tránh được việc phải thử mỗi cặp trạng thái và hành động vài lần, nếu các trạng thái không liên quan gì tới nhau. Muốn tốt hơn thì phải có cấu trúc để khái quát.
- Nó cho một phép thử nhanh: đưa thuật toán của bạn vào ổ khóa số. Nếu số lần thử tăng theo hàm mũ của độ dài, đừng mong nó tự khám phá ở bài toán thật.
- Nó tách ba nguồn lỗi: chưa đủ dữ liệu, không đủ sức biểu diễn, và tối ưu chưa xong.

Muốn học bài bản, đọc [RL Theory](https://rltheorybook.github.io/) của Agarwal, Jiang, Kakade và Sun. Phần bandit thì cuốn của [Lattimore và Szepesvári](https://tor-lattimore.com/downloads/book/book.pdf) rất dễ theo. Cả hai miễn phí.

# rl-llm-algorithms
## Mười cái tên, một công thức
REINFORCE, RLOO, GRPO, Dr. GRPO, DAPO, CISPO, GSPO, DPPO, MaxRL. Đọc mười paper riêng lẻ thì thấy mười thuật toán. Đặt cạnh nhau, chúng là một công thức với vài núm vặn. Bài tổng hợp [State of RL for reasoning LLMs](https://aweers.de/blog/2026/rl-for-llms/) của Alexander Weers sắp chúng theo đúng cách đó. Bài này dựng lại bản đồ, rồi tính cùng một batch qua từng thuật toán.

$$\nabla J\approx \frac{1}{Z}\sum_{i,t}\underbrace{M_{i,t}}_{\text{cho qua?}}\;\underbrace{w_{i,t}}_{\text{hiệu chỉnh}}\;\underbrace{\hat A_i}_{\text{tốt hơn gì?}}\;\nabla\log\pi_\theta(y_{i,t}\mid\cdot)$$

Bốn câu hỏi: so với **mốc** nào, **cho qua** token nào, **hiệu chỉnh** trọng số ra sao, và **chia** cho gì.

## Núm một: mốc so sánh
Tám câu trả lời, k câu đúng. Bảng dưới đây ghi trọng số của câu đúng và câu sai.

Khi chỉ 1 câu đúng trong 8: REINFORCE không mốc cho +1 và 0. RLOO cho +1,00 và −0,14. Dr. GRPO cho +0,88 và −0,13. GRPO chia thêm độ lệch chuẩn nên cho +2,65 và −0,38. MaxRL chia cho tỉ lệ đúng nên cho +7 và −1.

Khi 7 trên 8 đúng: GRPO cho +0,38 và **−2,65**. MaxRL cho +0,14 và −1. Dr. GRPO cho +0,13 và −0,88.

Hãy cộng tổng lực đẩy của cả nhóm. GRPO cho 5,29 ở cả hai trường hợp: đề gần xong được quan tâm y như đề rất khó. Dr. GRPO cũng cân hai phía, 1,75 và 1,75, nhưng nhỏ hơn đề ở giữa (4,00). MaxRL cho 14,0 với đề khó và 2,0 với đề dễ. Chọn mốc tức là chọn **đề nào được học nhiều nhất**. [U1](lesson:u-drgrpo) và [PG3](lesson:pg-group-statistics) đi sâu vào từng phép chia.

## Núm hai và ba: token nào được qua, với trọng số nào
Sau vài bước cập nhật trên cùng một batch, π đã khác policy sinh dữ liệu. Tỉ số ρ đo độ lệch. Bốn cách xử lý, thử trên ba token có advantage dương:

- **Token hiếm**, p từ 0,01 lên 0,03, ρ = 3. PPO và DAPO chặn. CISPO cho qua với trọng số cắt ở 1,28. DPPO cho qua với trọng số 3, vì xác suất thật ra chỉ đổi 0,02.
- **Token phổ biến**, p từ 0,6 lên 0,75, ρ = 1,25. PPO chặn vì vượt 1,2. DAPO cho qua vì cận trên là 1,28. DPPO chặn, vì xác suất đã đổi đúng ngưỡng 0,15.
- **Token phổ biến hơn chút**, lên 0,78, ρ = 1,3. Chỉ CISPO còn cho qua.

PPO hỏi "tỉ số có lớn không". DPPO hỏi "phân phối có đổi nhiều không". Với từ vựng một trăm nghìn token, hai câu hỏi này cho đáp án ngược nhau ở token hiếm. [DPPO](https://arxiv.org/abs/2602.04879) lập luận rằng câu thứ hai mới là điều vùng tin cậy muốn nói. CISPO chọn đường khác: không chặn ai, chỉ giới hạn trọng số. [U2](lesson:u-gspo) giải thích CISPO và GSPO kỹ hơn.

Các ngưỡng ở đây lấy theo bảng tóm tắt của bài tổng hợp. Code là bản rút gọn ở mức một token để bạn thấy quyết định của từng phương pháp.

## Núm bốn: chia cho cái gì
Trung bình trong từng câu trước thì token của câu dài nhẹ đi. Trung bình trên mọi token thì câu dài chiếm nhiều phần hơn. Chia cho một hằng số thì không có hai hiệu ứng ấy, đổi lại độ lớn bước phụ thuộc độ dài trung bình. Trung bình theo đề thì mỗi đề có một phiếu. Đây là chỗ hai bản cài đặt cùng tên hay khác nhau nhất, nên hãy đọc code chứ đừng chỉ đọc tên. [PG5](lesson:pg-weighting) có bài tập tính.

## Đọc bản đồ theo thời gian
- **PPO**: có critic, clip đối xứng, cần nhiều bộ nhớ.
- **GRPO, RLOO**: bỏ critic, lấy các câu cùng đề làm mốc.
- **Dr. GRPO, DAPO**: sửa các phép chuẩn hóa và phép cắt gây lệch.
- **CISPO, GSPO, DPPO**: bàn lại nên giới hạn điều gì.
- **MaxRL**: bàn lại nên tối ưu điều gì.
- **ScaleRL** ([U6](lesson:u-scalerl)): so các lựa chọn khi compute tăng, thay vì ở một điểm.

Bài tổng hợp viết tháng 3/2026 nhận xét rằng critic có vẻ không cần cho LLM. Với bài toán một lượt, điều đó hợp với số liệu. Nhưng cũng trong năm đó, các hệ agent nhiều lượt quay lại dùng critic, vì lý do ở [AG6](lesson:ag-compaction) và [U13](lesson:u-sao). Bài học: kết luận "X không cần thiết" luôn đi kèm loại nhiệm vụ mà nó được đo.

## Khi gặp thuật toán thứ mười một
Điền bốn ô: mốc, điều kiện cho qua, trọng số, mẫu số. Rồi tính bằng tay trên tám câu với k = 1, 4, 7. Nếu bốn ô giống một thuật toán cũ, bạn đang đọc một thay đổi về hệ thống hoặc dữ liệu, không phải về mục tiêu. Nếu kết quả tốt hơn, hãy hỏi baseline đã được chỉnh learning rate chưa: khác tổng lực đẩy cũng có tác dụng như khác learning rate.

Một gợi ý cuối cho người viết code: ghi log bốn ô này ngay trong mỗi lần chạy, gồm loại mốc, tỉ lệ token bị chặn, trọng số lớn nhất và mẫu số thật đã dùng. Sáu tháng sau, chúng cho biết hai lần chạy khác nhau ở đâu nhanh hơn việc đọc lại cả cấu hình.

# rl-maxrl
## Giải đúng 90% ở đề này, 2% ở đề kia
Hai chính sách, hai đề. Chính sách nhọn: 90% và 2%. Chính sách rộng: 75% và 15%. Trung bình một lần thử, chính sách nhọn nhỉnh hơn: 46% so với 45%.

Bây giờ cho mỗi đề 16 lần thử và chỉ cần đúng một lần. Chính sách nhọn được 64%, chính sách rộng được 96%. RL thông thường tối đa hóa con số thứ nhất, nên nó chọn chính sách nhọn. Nếu bạn định dùng model với nhiều lần thử, bạn đang tối ưu nhầm mục tiêu.

[MaxRL](https://arxiv.org/abs/2602.02710) (Maximum Likelihood RL) đi từ một câu hỏi khác: nếu coi "trả lời đúng" là dữ liệu quan sát được, maximum likelihood sẽ tối ưu cái gì?

## Từ log p tới pass@k
Gọi p là xác suất trả lời đúng một đề. RL tối đa hóa p. Maximum likelihood tối đa hóa log p. Khai triển logarit cho:

$$\log p=-\sum_{k=1}^{\infty}\frac{(1-p)^k}{k}$$

Mỗi số hạng (1 − p)ᵏ là xác suất **trượt cả k lần**, tức 1 − pass@k. Vậy log p là tổng của mọi pass@k, trọng số 1/k. Số hạng đầu, k = 1, là p trừ 1: chính là mục tiêu của RL thông thường. RL là maximum likelihood bị cắt sau số hạng đầu tiên.

Cắt ở T số hạng ta được một họ mục tiêu nằm giữa hai đầu:

$$J^{(T)}=-\sum_{k=1}^{T}\frac{(1-p)^k}{k},\qquad \frac{dJ^{(T)}}{dp}=\frac{1-(1-p)^T}{p}$$

## Mục tiêu nào quan tâm đề khó?
Đạo hàm cho biết một chút cải thiện ở p đáng giá bao nhiêu. So đề khó p = 0,05 với đề dễ p = 0,95.

- T = 1 (RL): 1,00 và 1,00. Hai đề như nhau.
- T = 4: 3,71 và 1,05. Đề khó đáng giá gấp 3,5.
- T = 8: 6,73 và 1,05. Gấp 6,4.
- T = 64: 19,25 và 1,05. Gấp 18.
- T vô hạn: 1/p, tức 20 và 1,05. Gấp 19.

Có điều cần nói rõ. T = 1 cho hai đề trọng số bằng nhau theo p. Nhưng gradient theo tham số còn nhân thêm p(1 − p), nên đề gần 0 vẫn học rất chậm, như [C2](lesson:rlvr-escape-dynamics) đã tính. Nhân với 1/p triệt tiêu đúng thừa số p đó. MaxRL giúp đề khó thoát khỏi vùng phẳng nhanh hơn, miễn là đã có ít nhất một câu đúng.

## Ước lượng: chỉ sửa một dòng
Sinh N câu cho một đề, K câu đúng. Lấy **trung bình trên các câu đúng**, không phải trên cả N:

$$\hat g=\frac1K\sum_{i:\,r_i=1}\nabla\log\pi_\theta(y_i\mid x)\quad(K\ge1),\qquad \hat g=0\quad(K=0)$$

Kỳ vọng của ước lượng này đúng bằng gradient của mục tiêu cắt ở T = N. Code kiểm tra bằng phép tính chính xác: với p = 0,05 và N = 8, cả hai đều là 6,7316.

Vì sao N xuất hiện? Khi K = 0 ta không nhận được gì, và xác suất chuyện đó là (1 − p)ᴺ. Phần thiếu này chính là phần đuôi bị cắt của chuỗi. Do vậy tăng N có hai tác dụng: giảm nhiễu, và **đổi mục tiêu** tới gần maximum likelihood hơn. Với RL thường, tăng N chỉ có tác dụng đầu.

Để giảm phương sai, trừ đi trung bình điểm số của cả nhóm. Trọng số thành (rᵢ − r̂)/r̂ chia N, với r̂ = K/N. So với GRPO, ta chia cho trung bình thay vì chia cho độ lệch chuẩn. Thay đổi trong code đúng một dòng.

## Điều MaxRL không làm được
**Không tạo ra câu đúng từ con số 0.** Nếu K = 0, gradient bằng 0, giống mọi phương pháp khác. Paper [POPE](https://arxiv.org/abs/2601.18779) báo cáo rằng tối ưu trực tiếp pass@k không giải quyết được những đề mà model chưa từng làm đúng. Lúc đó cần tiền tố hoặc chương trình học, như ở [AG4](lesson:ag-cold-start).

**Nhạy với bộ chấm sai.** Đề có K = 1 trong 8 nhận trọng số 7. Nếu câu "đúng" duy nhất đó là do bộ chấm nhầm, ta học mạnh nhất từ đúng lỗi ấy. Đề khó là nơi báo nhầm chiếm tỉ lệ cao nhất: khi p thật bằng 0 và bộ chấm nhầm 2%, mọi câu "đúng" đều là giả.

**Phần thưởng phải là đúng hoặc sai.** Lập luận likelihood dựa trên việc coi "đúng" là một sự kiện. Phần thưởng liên tục cần diễn giải khác.

## Chọn mục tiêu theo cách dùng
- Người dùng chỉ thấy một câu trả lời, không có cách kiểm tra: pass@1 là đúng việc.
- Có bộ test hoặc trình chứng minh để lọc nhiều câu: pass@k quan trọng hơn, nên giữ độ rộng.
- Đang huấn luyện vòng giữa, còn học tiếp sau đó: độ rộng cũng đáng giữ, vì vòng sau cần thứ để khuếch đại.

Dù chọn gì, hãy báo cả pass@1 và pass@k trên cùng một bộ đề, và vẽ theo từng nhóm độ khó. Con số trung bình duy nhất đã che mất khác biệt giữa hai chính sách ở đầu bài. [C1](lesson:rlvr) bàn về cách đo pass@k cho đúng.

Muốn thử nhanh, hãy lấy log của một lần chạy GRPO cũ, tính lại trọng số theo (r − r̂)/r̂, rồi xem tỉ trọng gradient chuyển sang những đề nào. Nếu các đề đó phần lớn có lời giải được chấm đúng thật, bạn có lý do để chạy thử một lần đầy đủ.

# rl-local-practice
## Một chiếc máy tính xách tay thì học RL được tới đâu?
Tới khá xa, nếu chọn đúng bài. Bạn không huấn luyện được model tiên phong. Nhưng bạn có thể tự viết môi trường, chạy vòng RL thật với model 1,5 tới 7 tỉ tham số, và nhìn thấy tận mắt cold start, reward hacking, nhóm không có tín hiệu. Khóa mở [RL on Apple Silicon](https://bsbarkur.github.io/explainers/rl-on-apple-silicon/) chọn đúng phạm vi đó cho máy Mac 64 GB. Bài này làm phần tính toán để bạn biết cấu hình nào vừa máy trước khi chạy.

Máy Mac dùng **bộ nhớ chung**: CPU và GPU chia nhau cùng một khối RAM. Lợi là model lớn vẫn nạp được. Hại là hệ điều hành, trình duyệt và tiến trình chạy test cũng ăn vào đó. Đừng tính 64 GB. Hãy tính khoảng 48.

## Bốn khoản chi bộ nhớ
Lấy một model 3 tỉ tham số có cấu hình như [Qwen2.5-3B](https://huggingface.co/Qwen/Qwen2.5-3B/blob/main/config.json): 36 lớp, 2 đầu KV, mỗi đầu 128 chiều.

**Trọng số.** 3,09 tỉ × 2 byte ≈ 6,2 GB ở 16 bit, khoảng 1,5 GB ở 4 bit.

**KV cache.** Mỗi token cần:

$$2\times 36\times 2\times 128\times 2\ \text{byte}=36.864\ \text{byte}$$

Tám rollout dài 4.096 token cần 1,2 GB. Ba mươi hai rollout dài 8.192 token cần 9,7 GB, hơn cả trọng số. Khoản này tăng theo tích của số rollout và độ dài, nên agent nhiều lượt ăn bộ nhớ rất nhanh.

**LoRA và optimizer.** Với rank 16 trên bốn ma trận mỗi lớp, khoảng 0,15 GB kể cả gradient và trạng thái Adam. Nếu huấn luyện toàn bộ trọng số, riêng khoản này sẽ là vài chục GB. Đây là lý do gần như ai làm trên máy cá nhân cũng dùng LoRA.

**Activation lúc huấn luyện.** Ước lượng thô 5 GB cho một câu 4.096 token. Đây là khoản khó đoán nhất và hay làm tràn bộ nhớ nhất. Giảm bằng cách tích lũy gradient với batch 1, hoặc tính lại activation khi lan ngược.

Cộng lại, cấu hình 16 bit với 8 rollout vào khoảng 12 GB. Cấu hình 32 rollout dài gấp đôi khoảng 26 GB. Cả hai vừa máy, nếu bộ sinh và bộ huấn luyện **dùng chung** một bản trọng số. Nạp hai bản thì cộng thêm.

## Thời gian mới là giới hạn thật
Giả sử đo được tốc độ sinh 150 token mỗi giây cho cả lô, và tốc độ học 400 token mỗi giây. Đây là số giả định, hãy thay bằng số đo của bạn. Bốn đề, tám câu mỗi đề, 600 token mỗi câu là 19.200 token. Sinh mất 2,1 phút, học 0,8 phút, chấm 0,1 phút. Hai trăm bước mất khoảng 10 giờ.

Vậy mỗi thí nghiệm là một đêm. Bạn có khoảng bảy thí nghiệm mỗi tuần, nên chọn kỹ quan trọng hơn chạy nhiều. Cắt số token mỗi câu thường là đòn bẩy lớn nhất: câu trả lời JSON 80 token rẻ hơn bài toán 600 token hơn bảy lần.

## Trước đêm đầu tiên: năm phép thử ngắn
- **Bộ chấm**: lời giải chuẩn qua 100%, lời giải rỗng qua 0%.
- **Model gốc**: đo tỉ lệ đúng trên 100 đề. Nếu là 2%, chỉ 15% số nhóm tám câu có tín hiệu. Nếu 20%, là 83%. Nếu 0 trên 100, làm SFT ngắn trước.
- **Tỉ số bằng 1**: tính lại log-prob khi chưa cập nhật, so với lúc sinh.
- **Học thuộc một đề**: lặp trên đúng một đề. Phần thưởng phải tăng rõ sau vài chục bước. Nếu không, có lỗi trong vòng lặp.
- **Rò bộ nhớ**: chạy 20 bước rồi xem bộ nhớ có tăng dần không. Khi máy bắt đầu dùng ổ đĩa làm bộ nhớ, tốc độ rơi hàng chục lần mà không báo lỗi.

## Nhìn gì trong lúc chạy
Phần thưởng trung bình đứng yên mà tỉ lệ nhóm có tín hiệu thấp: đề quá khó hoặc quá dễ. Phần thưởng tăng mà điểm trên test ẩn không tăng: đọc ngay các câu điểm cao, rất có thể là gian lận ([AG8](lesson:ag-reward-hacking)). Độ dài câu trả lời tăng đều: kiểm tra mẫu số của loss. Entropy rơi nhanh trong vài chục bước đầu: learning rate quá lớn. Mỗi ngày đọc 20 câu bất kỳ. Không biểu đồ nào thay được việc này.

## Lộ trình đọc sách đi kèm
Sách cho bạn khung, thực hành cho bạn câu hỏi. Một thứ tự hợp lý:

- **Tuần 1–4**: [Sutton và Barto](https://incompleteideas.net/book/RLbook2020.pdf), chương 3 tới 6 và 13, song song với bài R1 tới R8. Xem kèm [bài giảng của David Silver](https://davidstarsilver.wordpress.com/teaching/).
- **Tuần 5–8**: [Spinning Up](https://spinningup.openai.com/en/latest/) và [CS285](https://rail.eecs.berkeley.edu/deeprlcourse/) cho phần học sâu. Tự viết REINFORCE, PPO, DQN, đối chiếu với [CleanRL](https://github.com/vwxyzjn/cleanrl) và [NeatRL](https://www.neatrl.com/).
- **Tuần 9–12**: [RLHF Book](https://rlhfbook.com/) của Nathan Lambert cho LLM, rồi làm một môi trường của riêng bạn theo [AG2](lesson:ag-environment).
- **Khi cần**: [cuốn tổng quan của Murphy](https://arxiv.org/abs/2412.05265) để tra nhanh, [Szepesvári](https://sites.ualberta.ca/~szepesva/RLBook.html) cho bản ngắn gọn có toán, [RL Theory](https://rltheorybook.github.io/) cho chứng minh.

Mục tiêu đầu tiên nên thật nhỏ: một môi trường sửa JSON hoặc SQL, model nhỏ nhất có thể, một biểu đồ phần thưởng trên test ẩn đi lên. Ai đã tự làm được điều đó một lần sẽ đọc các paper lớn với con mắt khác.
