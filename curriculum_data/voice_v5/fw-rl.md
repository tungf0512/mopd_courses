@lesson fw-rl | FW2 | Framework RL: Gymnasium, Stable-Baselines3 và tự viết REINFORCE
@sig meaning.h3.p.ol.anim.conceptlab.h3.ul.note.h3.p.viz.gpulab.summary.reflist.h3.p.p.p.p.p.p.h3.p.p.quiz
@title
Framework RL: Gymnasium, Stable-Baselines3 và tự viết REINFORCE
@short
Framework RL
@lede
Một cây cột dựng trên xe đẩy, và chương trình của bạn phải giữ cho nó đừng đổ. Trò chơi vài phút này có đủ mọi thứ bạn sẽ gặp lại khi dùng RL cho LLM, kể cả một lỗi nhỏ ở bước cuối cùng có thể làm hỏng cả bài học.
@studio
- Một bạn viết `done = terminated or truncated` rồi quên luôn hai biến ban đầu. Hãy giải thích cho bạn ấy, bằng một ví dụ có số, khi nào cách viết này vô hại và khi nào nó làm sai giá trị mục tiêu.
- Tự viết loss của REINFORCE từ công thức return-to-go. Vì sao lấy mốc so sánh từ các episode trước thì gradient không bị lệch, còn lấy trung bình của chính episode này thì không chắc?
- Bạn nghi một wrapper của môi trường đang trả về quan sát của episode mới ở đúng bước bị cắt. Hãy thiết kế một đoạn chạy vài bước để xác nhận hoặc bác bỏ nghi ngờ đó.
@body

[[0 meaning]]
.why RL cổ điển là nơi luyện trực giác nhanh nhất: mỗi thí nghiệm chỉ vài phút, mà vẫn có đủ môi trường, episode, return, baseline và phương sai như RL cho LLM. Tự viết REINFORCE một lần ở đây, bạn sẽ thấy GRPO quen hơn nhiều.
.learn
- Dùng API của Gymnasium và phân biệt `terminated` với `truncated`.
- Huấn luyện PPO bằng Stable-Baselines3 để có một mốc đáng tin.
- Tự viết REINFORCE có baseline.
.pre R1 tới R4, từ vòng lặp agent–môi trường tới PPO; F3 về vì sao trừ một mốc làm gradient bớt nhiễu.
.next FW3 đưa cùng vòng lặp ấy lên LLM và nhiều GPU, AG2 về tự dựng môi trường cho agent.
[[/]]

## FW2.1 | Gymnasium: một cách nói chuyện chung cho mọi môi trường

Bài R1 vẽ vòng lặp quen thuộc: agent hành động, môi trường đáp lại bằng quan sát mới và phần thưởng. Nếu mỗi trò chơi cài vòng lặp ấy một kiểu, bạn sẽ phải viết lại agent cho từng trò. **Gymnasium**, bản kế tục của OpenAI Gym, giải quyết bằng cách bắt mọi môi trường dùng chung vài hàm. Trong CartPole, trò giữ cột thăng bằng, bạn sẽ gọi:

1. `obs, info = env.reset(seed=...)` để bắt đầu một episode mới.
2. `obs, reward, terminated, truncated, info = env.step(action)` để thực hiện một hành động.
3. Nhìn hai cờ báo kết thúc. **terminated** nghĩa là nhiệm vụ kết thúc thật, chẳng hạn cột đổ hoặc đã tới đích. **truncated** nghĩa là bị cắt ngang vì hết giờ, dù mọi thứ vẫn đang ổn. Sự khác nhau này quyết định cách tính giá trị ở bước cuối, và ta sẽ quay lại nó ở FW2.4.
4. Đọc `env.observation_space` và `env.action_space` để biết quan sát và hành động có dạng gì.

[[4 anim]]
% scene=rlloop id=anim-fw-rl-1
.lens Mỗi lần gọi hàm `step` của Gymnasium là đi trọn một vòng trong hình. Hãy chỉ ra đâu là đầu vào, đâu là những thứ được trả về.
[[/]]

[[5 conceptlab]]
% model=cost id=fw-rl-lab-1
.lens Chạy nhiều môi trường song song thì gom dữ liệu nhanh hơn, nhưng các tiến trình cũng phải chờ nhau. Đổi số tiến trình và chi phí giao tiếp, rồi so thời gian chờ với tổng giờ máy.
[[/]]

## FW2.2 | Dùng bản có sẵn hay đọc bản dễ hiểu?

Có môi trường rồi, giờ cần thuật toán. Bạn sẽ gặp hai kiểu thư viện với hai mục đích khác nhau, và biết mình đang cần kiểu nào sẽ đỡ mất thời gian.

- **Stable-Baselines3 (SB3)** cài cẩn thận các thuật toán kinh điển như PPO, SAC, DQN, A2C, và bạn dùng chúng bằng vài dòng code. Hãy dùng nó khi cần một mốc đáng tin trước khi thử ý tưởng của mình.
- **CleanRL** gói mỗi thuật toán trong một file duy nhất, đọc được từ đầu tới cuối. Hãy dùng nó khi muốn hiểu từng dòng, hoặc muốn sửa để nghiên cứu.
- **Mô phỏng trên GPU** như Isaac Lab hoặc Brax/MJX chạy hàng nghìn môi trường song song ngay trên GPU. Đây là lúc GPU thật sự phát huy sức mạnh trong RL cổ điển.

:::note Có GPU mà SB3 lại khuyên dùng CPU?
Với CartPole và một mạng MLP nhỏ, phần lớn thời gian nằm ở việc chạy môi trường trên CPU. Mạng nhỏ quá nên GPU không giúp được mấy, và dữ liệu lại phải chép qua chép về. Vì vậy SB3 khuyên chạy PPO với MlpPolicy trên CPU. GPU bắt đầu có lợi khi mạng lớn, chẳng hạn mạng xử lý ảnh, hoặc khi chính môi trường cũng chạy trên GPU.
:::

## FW2.3 | Tự viết REINFORCE

SB3 cho bạn PPO chạy được sau ba dòng, nhưng không cho bạn thấy bên trong có gì. Vì vậy ta tự viết thuật toán đơn giản nhất cùng họ. Ý của REINFORCE có thể nói bằng một câu: chơi hết một ván, hành động nào dẫn tới kết quả tốt hơn mong đợi thì lần sau làm nhiều hơn.

"Kết quả" của bước $t$ là tổng phần thưởng có chiết khấu từ bước đó tới cuối ván, gọi là return-to-go $G_t$. "Mong đợi" là một mốc so sánh $b$, tức baseline ở R4. Lấy phần chênh nhân với gradient của log-xác suất hành động đã chọn, ta có gradient cần đi theo. PyTorch thì chỉ biết *giảm* loss, nên ta viết ra một loss có đúng gradient ấy, đổi dấu:

$$\text{loss}=-\sum_t\gamma^t\,(G_t-b)\,\log\pi_\theta(a_t\mid s_t)$$

Trong công thức, $G_t-b$ được coi là một con số cố định, gradient chỉ chảy qua $\log\pi_\theta$. Còn $\gamma^t$ đứng phía trước là thừa số mà nhiều bản cài đặt bỏ đi; R3.11 cho thấy bỏ nó là đã đổi sang mục tiêu khác.

Thử một ván ba bước, mỗi bước được 1 điểm, $\gamma=0{,}99$. Tính ngược từ cuối: $G_2=1$, $G_1=1+0{,}99\times1=1{,}99$, $G_0=1+0{,}99\times1{,}99\approx2{,}97$. Các bước đầu có $G$ lớn hơn vì phía sau chúng còn nhiều điểm.

Mốc $b$ trong lab lấy từ các episode **trước**, nên nó không phụ thuộc hành động của ván đang xét. Nhiều đoạn code trên mạng làm khác: trừ trung bình rồi chia độ lệch chuẩn của chính ván này. Cách đó thường chạy được, nhưng khi ấy ta không còn được bảo đảm rằng gradient đúng về trung bình; FW2.4 sẽ nói vì sao. Lab cũng coi việc chạm giới hạn thời gian là hết ván thật, tức là đang giải một nhiệm vụ có độ dài hữu hạn.

[[11 viz]]
% id=return
[[/]]

[[12 gpulab]]
.goal Làm quen Gymnasium bằng một agent chơi bừa, huấn luyện PPO bằng SB3 để có mốc, rồi tự viết REINFORCE có baseline và so ba kết quả.
.expect Agent chơi bừa được khoảng 10–40 điểm. PPO của SB3 thường đạt gần 500 sau 100.000 bước. REINFORCE tự viết tăng từ vài chục lên vài trăm điểm qua 500 episode và dao động nhiều hơn PPO. Khoảng cách ấy cho thấy vì sao người ta thêm critic và clipping.
.map
- FW2.1 · Gymnasium :: `reset` trả về quan sát và thông tin phụ. `step` trả về 5 giá trị, trong đó `terminated` và `truncated` tách riêng. Agent chơi bừa thường chỉ giữ được cột khoảng 20 bước.
- FW2.2 · SB3 :: Ba dòng để huấn luyện PPO (bài R4), một dòng để đánh giá. CartPole-v1 cho tối đa 500 điểm mỗi episode.
- FW2.3 · REINFORCE :: Return-to-go được tính ngược từ cuối ván với $\gamma=0{,}99$. Baseline chỉ dùng các episode đã xong. Hệ số $\gamma^t$ có mặt vì mục tiêu là tổng phần thưởng chiết khấu tính từ $t=0$. Code không chuẩn hóa bằng trung bình hay độ lệch chuẩn của chính episode.
[[/]]

[[13 summary]]
.items
- Gymnasium cho mọi môi trường dùng chung `reset` và `step`, với hai cờ kết thúc `terminated` và `truncated` tách riêng.
- SB3 cho bạn một mốc đáng tin, CleanRL cho bạn code dễ đọc. Môi trường nhỏ thường nên chạy trên CPU.
- REINFORCE tự viết dùng return có chiết khấu, trừ một baseline lấy từ các episode trước, với loss là $-\sum_t\gamma^t\log\pi(a_t\mid s_t)\cdot\text{advantage}_t$. GRPO được xây trên cùng ý tưởng.
[[/]]

[[14 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## FW2.4 | Hết giờ có phải là thua không?

Ở FW2.1 ta hẹn quay lại với hai cờ kết thúc. Hãy nghĩ tới một robot đang đi rất tốt thì bạn tắt máy sau 200 bước để lưu dữ liệu. Nếu coi đó là "kết thúc", ta dạy cho robot rằng trạng thái ở bước 200 không còn tương lai, trong khi thật ra nó còn đi tiếp được rất xa. Trường hợp khác: luật chơi quy định đúng 200 bước, và agent biết mình còn bao nhiêu bước. Lúc đó hết bước 200 là hết thật. Hai bài toán này khác nhau, và Gymnasium không chọn giúp bạn; nó chỉ đưa ra hai cờ để bạn tự quyết định.

Muốn biết hai cách hiểu lệch nhau bao nhiêu, nhớ lại mục tiêu một bước ở R7: phần thưởng vừa nhận cộng giá trị ước lượng của phần còn lại, $r+\gamma V(s')$. Lấy một bước có $r=1$, $\gamma=0{,}9$, và critic (mạng ước lượng giá trị của trạng thái) đoán $V(s')=10$. Nếu nhiệm vụ kết thúc thật, phía sau không còn gì, mục tiêu cho bước này là $1$. Nếu chỉ bị cắt ngang, phần tương lai vẫn phải tính, nên mục tiêu là $1+0{,}9\times10=10$. Nhầm một cờ mà lệch tới 9 đơn vị.

REINFORCE thì không có critic để ước lượng phần tương lai. Khi gặp ván bị cắt, bạn hoặc chấp nhận mình đang giải bài toán có độ dài hữu hạn, hoặc chấp nhận sai lệch ở phần đuôi. Chọn cách nào cũng được, miễn là ghi ra.

:::far Câu trả lời của LLM cũng có hai cờ
Mô hình tự viết token kết thúc EOS thì giống `terminated`: nó đã chọn dừng. Câu bị ngắt vì chạm giới hạn số token thì giống `truncated`, và [SD1](lesson:sd-sequences) dặn đừng gán cho lần ngắt ấy một xác suất, vì mô hình không chọn nó. Câu hỏi khó cũng y như ở robot: giới hạn token là luật của đề bài, hay chỉ là chỗ hệ thống tạm nghỉ? [KC3](lesson:kc-partial-rollouts) trả lời riêng cho từng trường hợp.
:::

Mốc so sánh $b$ ở FW2.3 cũng còn một món nợ: vì sao trừ đi một con số lại không làm lệch gradient? Vì trung bình của $\nabla_\theta\log\pi_\theta(a\mid s)$ trên mọi hành động bằng 0, nên nhân nó với một hằng số *không phụ thuộc hành động* vẫn cho trung bình 0.

:::slow Kiểm tra bằng hai hành động
Policy chọn trái với xác suất $0{,}8$, phải với $0{,}2$, do một logit $z$ quyết định: $p=\operatorname{sigmoid}(z)=0{,}8$. Đạo hàm của $\log p$ theo $z$ là $1-p=0{,}2$, của $\log(1-p)$ là $-p=-0{,}8$. Lấy trung bình theo xác suất chọn: $0{,}8\times0{,}2+0{,}2\times(-0{,}8)=0$. Trừ mốc $b$ tức là trừ $b$ lần con số 0 ấy. Nhưng nếu $b$ lớn khi đi trái và nhỏ khi đi phải, hai phần không còn khử nhau nữa.
:::

Mốc lấy từ ván trước thỏa điều kiện này. Trung bình return của chính ván đang xét thì không, vì nó được tạo ra từ chính các hành động ấy. Chia thêm cho độ lệch chuẩn của ván còn đổi cả độ lớn của mỗi bước cập nhật theo cách ngẫu nhiên. Điểm vẫn có thể tăng, nhưng điểm tăng không cho bạn biết gradient có bị lệch hay không.

Mốc của GRPO là trung bình nhóm, trong đó có điểm của chính câu đang xét, nên cũng không thỏa điều kiện. Ở đó hậu quả nhẹ hơn: các câu trong nhóm được sinh độc lập, và [PG3](lesson:pg-group-statistics) cho thấy riêng phép trừ trung bình chỉ làm gradient nhỏ đi một chút, hướng vẫn đúng.

Tới lúc so PPO với REINFORCE, hãy chắc rằng hai bên được chấm như nhau: cùng định nghĩa phần thưởng, cùng giới hạn độ dài, cùng cách chọn hành động. Một policy bốc hành động ngẫu nhiên có thể ra điểm khác hẳn khi luôn lấy hành động xác suất cao nhất. Dùng seed đánh giá khác seed huấn luyện, chạy nhiều episode, báo cả trung bình lẫn độ dao động. Nếu bạn chọn checkpoint tốt nhất bằng chính các seed dùng để báo cáo, điểm báo cáo sẽ đẹp hơn thực tế. Thư viện cài PPO đúng cũng không cứu được một wrapper sai hay một phần thưởng bị nhân nhầm hệ số.

Trước khi giải thích bất cứ chênh lệch nào bằng critic hay clipping, bạn nên làm ba việc nhỏ. Ghi lại một bước `terminated` và một bước `truncated`, tính mục tiêu bằng tay rồi so với số trong bộ nhớ rollout. Cho agent chưa học chơi nhiều ván và lưu phân bố độ dài, để biết chơi bừa thì được bao nhiêu. Cuối cùng, tắt mọi phép chuẩn hóa phần thưởng, bật lại từng thứ một và xem đường học trên nhiều seed.

Trang [hướng dẫn xử lý giới hạn thời gian của Gymnasium](https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/) giải thích thêm về hai cờ này, kèm code.

## FW2.5 | Cái bẫy của wrapper tự khởi động lại

Biết phải cộng phần tương lai khi bị cắt ngang vẫn chưa đủ, vì còn phải lấy nó từ đúng chỗ. Thử lại với số khác: phần thưởng 1, $\gamma=0{,}9$, quan sát cuối cùng được ước lượng đáng giá 5. Kết thúc thật thì mục tiêu là $1$, bị cắt ngang thì là $1+0{,}9\times5=5{,}5$. Nhưng con số 5 ấy phải được tính trên **đúng** quan sát cuối của ván cũ. Nhiều wrapper chạy song song tự gọi `reset` ngay khi một ván xong, nên quan sát bạn nhận về ở bước đó có thể đã thuộc ván mới. Bạn sẽ lấy giá trị của cây cột vừa dựng lại, gán cho cây cột sắp đổ. Code không báo lỗi gì. Hãy đọc tài liệu của wrapper để biết nó cất quan sát cuối ở đâu.

Cách phát hiện rẻ nhất là chạy vài bước trước khi huấn luyện, in ra quan sát, hành động, phần thưởng, hai cờ và những gì wrapper đã thay đổi, rồi tính return bằng tay để so với code. Khi đánh giá, nói rõ môi trường, seed và cách chọn hành động. Trong CartPole, độ dài ván trùng với điểm số, nhưng ở môi trường khác thì không, nên đừng dùng độ dài thay cho return. [R10](lesson:rl-actor-critic) giải thích GAE xử lý chỗ kết thúc và chỗ cắt ra sao, còn [R14](lesson:rl-evaluation) hướng dẫn cách so sánh hai thuật toán cho đàng hoàng.

[[25 quiz]]
.qs
Q: Bạn muốn agent giữ cột càng lâu càng tốt, và agent không biết giới hạn thời gian. CartPole-v1 dừng ở bước 500 khi cột vẫn đứng vững. Bước cuối có $r=1$, $\gamma=0{,}99$, critic ước $V(s')=50$. Cờ nào bật, và mục tiêu cho bước này là bao nhiêu?
A) `terminated`, mục tiêu là $1$
*B) `truncated`, mục tiêu là $50{,}5$
C) `truncated`, mục tiêu là $1$
D) `truncated`, mục tiêu là $50{,}49$
>A) Cột chưa đổ, chỉ là hết giờ, nên đây không phải kết thúc thật. Cờ bật là `truncated`, và phần tương lai vẫn phải tính.
>C) Cờ đúng, nhưng bạn vẫn xử lý như kết thúc thật. Bị cắt ngang thì phải cộng thêm $\gamma V(s')=49{,}5$ vào phần thưởng.
>D) Bạn đã nhân $\gamma$ cho cả phần thưởng. Phần thưởng nhận ngay ở bước này; chỉ giá trị của trạng thái kế tiếp mới bị chiết khấu.
E: Hết giờ khi cột còn đứng là bị cắt ngang, nên `truncated` bật và trạng thái cuối vẫn còn tương lai: mục tiêu là $1+0{,}99\times50=50{,}5$. Coi nó là kết thúc thật thì mục tiêu chỉ còn 1, lệch gần 50 đơn vị.
S: FW2.4

Q: Bạn huấn luyện PPO với MlpPolicy trên CartPole bằng SB3. Chuyển từ CPU sang một GPU mạnh, tốc độ gần như không đổi, có khi còn chậm hơn. Vì sao?
A) Bản PPO của SB3 không thật sự chạy trên GPU
*B) Mạng nhỏ, thời gian nằm ở chạy môi trường trên CPU
C) GPU chỉ giúp thuật toán off-policy như SAC hay DQN
D) Batch của PPO quá lớn so với bộ nhớ của GPU
>A) SB3 chạy được PPO trên GPU. Vấn đề là với mạng nhỏ, GPU gần như không có việc gì để làm nhanh hơn.
>C) Kiểu thuật toán không quyết định chuyện này. Điều quyết định là mạng có đủ lớn không, hay môi trường có chạy trên GPU không.
>D) Mạng MLP nhỏ và dữ liệu CartPole rất nhẹ so với bộ nhớ GPU. Thời gian bị ăn bởi môi trường và việc chép dữ liệu qua lại.
E: Với CartPole và mạng nhỏ, phần lớn thời gian nằm ở việc chạy môi trường trên CPU, còn dữ liệu lại phải chép qua chép về. GPU chỉ có lợi khi mạng lớn, chẳng hạn mạng xử lý ảnh, hoặc khi chính môi trường cũng chạy trên GPU.
S: FW2.2

Q: Trong REINFORCE, bạn thay mốc lấy từ các episode trước bằng trung bình return của chính episode đang tính gradient. Bạn mất điều gì?
A) Khả năng làm giảm độ dao động của gradient
*B) Bảo đảm rằng gradient đúng về trung bình
C) Khả năng làm điểm số tăng qua các ván
D) Mọi tín hiệu học, vì gradient thành 0
>A) Trừ trung bình của ván vẫn có thể làm dao động nhỏ đi, và vì thế cách này thường chạy được. Thứ bị mất nằm ở chỗ khác.
>C) Cách này thường vẫn làm điểm tăng. Nhưng điểm tăng không cho bạn biết gradient có bị lệch hay không.
>D) Return-to-go khác nhau giữa các bước, nên trừ một trung bình chung không làm mọi số hạng bằng 0.
E: Mốc trừ đi chỉ giữ nguyên trung bình của gradient khi nó không phụ thuộc hành động, vì trung bình của $\nabla_\theta\log\pi_\theta(a\mid s)$ trên mọi hành động bằng 0. Trung bình return của chính ván được tạo ra từ các hành động ấy nên không thỏa điều kiện này. Dao động thì vẫn có thể giảm, và điểm vẫn có thể tăng.
S: FW2.4
[[/]]
