@lesson wm-intro | W1 | Model-based RL & World Models
@sig frameworkmap.meaning.p.h3.cards2.p.viz.anim.conceptlab.h3.p.cards2.key.viz.code.h3.cards2.h3.code.p.h3.p.h3.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
World model: học cách thế giới phản ứng rồi mới hành động
@short
World model là gì?
@lede
Trước khi bước xuống một bậc thang tối, bạn đã hình dung bàn chân chạm vào đâu. Một agent cũng có thể làm vậy: học xem hành động dẫn tới điều gì, rồi thử trong đầu trước khi thử ngoài đời. Vấn đề là trí tưởng tượng ấy đúng được bao xa.
@studio
- Hai quả bóng ở cùng một vị trí, một quả lăng sang trái, một quả lăng sang phải. Dùng hình ảnh này giải thích trạng thái, quan sát và belief cho một người chưa học RL, rồi nói encoder phải giữ lại thông tin gì.
- Tự tính phương sai $2$ của hỗn hợp hai mô hình, và điểm $10$ so với $2$ của hai hành động khi có giá trị cuối đoạn. Sau đó giải thích vì sao hai mô hình đồng ý với nhau chưa chứng tỏ chúng đúng.
- Bạn nhận được một world model cho robot kèm video dự đoán rất đẹp. Hãy viết kế hoạch kiểm tra nó: dự đoán từng bước, dự đoán liền mạch, điều khiển thật, cách chia episode, độ dài dự đoán và ngân sách tính toán.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Học bằng thử sai ngoài đời thì chậm, tốn kém và đôi khi nguy hiểm. World model mở ra một lối đi khác: học cách thế giới đáp lại hành động, rồi luyện tập hoặc tính trước trong đó. Bài này cho bạn bộ khái niệm để dùng nó một cách tỉnh táo, từ chỗ agent thật sự nhìn thấy gì cho tới cách kiểm tra mô hình có giúp được việc hay không.
.learn
- Phân biệt trạng thái ẩn, quan sát, lịch sử và belief, và biết khi nào một vector latent chưa đủ để dự đoán tương lai.
- Mô tả đầy đủ một bước chuyển, và nói được vì sao đoán giỏi từng bước chưa chắc đoán giỏi cả đoạn dài.
- Tính phương sai tổng của một nhóm mô hình, và điểm của một kế hoạch có giá trị cuối đoạn.
- Chọn cách đánh giá phù hợp: vùng dữ liệu, độ bất định, và kết quả thật của nhiệm vụ.
.pre R1 về MDP; R12 về niềm tin khi chỉ thấy một phần; R15 về Dyna và cách dùng một mô hình không hoàn hảo; F1, F2 về phân phối có điều kiện; O8 về planner khai thác chỗ mô hình sai.
.next W2 học hành vi trong tưởng tượng; W3 dùng mô hình để tìm kiếm; W4 bàn policy có điều kiện; W5 và W6 bàn về điều khiển robot và kiểm tra quy luật vật lý.
[[/]]

Phần lớn agent bạn đã gặp học bằng cách làm rồi xem được bao nhiêu điểm. **Model-based RL**, mà R15 và O8 đã mở đầu, thêm một bước ở giữa: xây một mô hình về cách môi trường phản ứng, rồi dùng nó để lập kế hoạch hoặc để luyện policy và value. Mô hình có thể được cho sẵn, như luật cờ, hoặc phải học từ dữ liệu.

Có mô hình tốt, agent có thể cần ít lần thử thật hơn ở một số bài toán. Đổi lại ta tốn công huấn luyện và tính toán với mô hình, và phải sống chung với những chỗ nó sai.

## W1.1 | Ba nỗi lo khi tin vào trí tưởng tượng

Mô hình nào cũng sai, nên trước khi dùng ta cần biết cái sai ấy làm hại mình theo những đường nào. Có ba đường, và cả bài sẽ quay lại từng đường một.

[[4 cards2]]
.cards
- Sai số cộng dồn :: Mỗi bước dự đoán dựa trên bước trước, nên sai một chút ở đầu có thể thành lệch nhiều ở cuối. Nhanh hay chậm còn tùy hệ có ổn định không và mô hình được học ở vùng nào.
- Bị khai thác chỗ sai :: Planner đi tìm điểm cao nhất, và mô hình đoán lố ở đâu thì điểm cao ở đó. Dùng nhiều mô hình hay phạt chỗ bất định có giúp, nhưng chúng cũng dựa trên giả định.
- Đẹp chưa chắc có ích :: Vẽ lại hình ảnh giúp mô hình học biểu diễn, còn điều khiển lại cần thông tin khác. Dreamer có phần tái tạo quan sát; MuZero và TD-MPC2 lập kế hoạch mà không cần bộ giải mã ảnh.
[[/]]

Biết vậy rồi, ta vẫn muốn dùng mô hình để ra quyết định. Cách phổ biến là Model Predictive Control (MPC), kiểu lái xe trong sương mù ở R15.6: tại mỗi bước, tìm một chuỗi hành động ngắn cho điểm tốt nhất *trong mô hình*, chỉ thực hiện hành động đầu tiên, nhìn lại thế giới, rồi tính lại từ đầu.

Để tìm chuỗi hành động, cách đơn giản nhất là thử ngẫu nhiên thật nhiều chuỗi, gọi là random shooting. **Cross-Entropy Method (CEM)** khéo hơn một chút: lấy mẫu, giữ lại nhóm tốt nhất, dời phân phối lấy mẫu về phía nhóm ấy, rồi lặp lại.

Cách nào cũng vướng một câu hỏi: nhìn xa bao nhiêu bước? Gần quá thì thiển cận, xa quá thì ta đang tin vào phần tưởng tượng sai nhiều nhất.

[[6 viz]]
[[/]]

[[7 anim]]
% scene=rollouterr id=anim-wm-intro-1
.lens Cho mô hình tưởng tượng một mạch tám bước, rồi so với việc cứ hai bước lại quay về trạng thái thật. Độ lệch cuối cùng khác nhau ra sao?
[[/]]

[[8 conceptlab]]
% model=model_bias id=wm-intro-lab-1
.lens Hãy đọc ba con số riêng ra: điểm mô hình hứa, điểm sau khi phạt, và điểm nhận được ngoài đời. Chế độ phạt theo "sai số thật" chỉ có vì bài toán này do ta tự đặt; mục W1.12 bàn về những gì ta có trong thực tế.
[[/]]

## W1.2 | Một agent học lái trong giấc mơ (Ha & Schmidhuber, 2018)

Để thấy các mảnh ghép với nhau, ta xem một công trình cụ thể. World Models (2018) chia agent thành ba phần: một phần để nhìn, một phần để nhớ và đoán, một phần để hành động. Cả ba làm việc trong không gian latent, tức một không gian vector nhỏ gọn thay cho ảnh gốc. Model-based RL có từ lâu trước đó; bài báo này là một mốc quen thuộc của nhánh dùng mạng nơ-ron và latent.

[[11 cards2]]
.cards
- V, phần nhìn (VAE) :: Nén mỗi khung hình $x_t$ thành một vector nhỏ $z_t$, huấn luyện bằng ELBO của VAE.
- M, phần nhớ (MDN-RNN) :: Dự đoán latent kế tiếp $z_{t+1}$ dưới dạng hỗn hợp nhiều phân phối Gauss. Nhiệt độ $\tau$ điều chỉnh giấc mơ ngẫu nhiên nhiều hay ít.
- C, phần hành động :: Một mạng tuyến tính nhỏ nhận $z_t$ và trạng thái ẩn của M rồi đưa ra hành động. Nó được huấn luyện bằng chiến lược tiến hóa CMA-ES.
[[/]]

:::key Huấn luyện ngay trong giấc mơ
Ở thí nghiệm với game Doom, phần C được huấn luyện hoàn toàn trong môi trường do M sinh ra, rồi đem về game gốc. Không cần vẽ lại hình ảnh cho mỗi quyết định; bộ giải mã chỉ dùng khi con người muốn xem giấc mơ trông thế nào.

Agent cũng từng tìm ra mánh lợi dụng chỗ M đoán sai. Tăng nhiệt độ để giấc mơ khó đoán hơn giúp giảm một số mánh như vậy trong thí nghiệm của bài báo: giấc mơ càng ngẫu nhiên thì một mánh dựa vào lỗi của M càng khó lặp lại. Dù vậy, nhiệt độ càng cao không có nghĩa giấc mơ càng giống thật.
:::

[[13 viz]]
[[/]]

[[14 code]]
.title Hai đường đi tách nhau rồi lại gặp nhau
.prompt Thế giới thật đi theo $x_{t+1}=0{,}95\,x_t$, mô hình tin là $x_{t+1}=0{,}90\,x_t$, cùng bắt đầu từ $x_0=1$. Hãy viết hàm tính độ lệch sau từng bước, trong $8$ bước. Trước khi chạy, đoán xem nếu đi tiếp rất lâu thì độ lệch tăng mãi hay quay đầu.
.explain Tám giá trị tăng từ $0{,}05$ lên $0{,}233$. Nhưng sau $h$ bước, hai đường là $0{,}95^h$ và $0{,}90^h$, và cả hai đều tiến về $0$. Vì vậy độ lệch lên cao nhất quanh bước $13$, khoảng $0{,}259$, rồi giảm dần về $0$. Sai số tăng theo cấp số nhân không phải là quy luật chung; nó tùy vào hệ đang xét.
[[/]]

## W1.3 | Tính trước, hoặc luyện trước

MPC ở W1.1 và phần C của World Models dùng mô hình theo hai kiểu khác hẳn nhau. Một bên suy nghĩ ngay lúc phải quyết định, một bên tập từ trước để tới lúc thì phản xạ. Gần như mọi phương pháp trong chương này rơi vào một trong hai kiểu ấy.

[[16 cards2]]
.cards
- Dùng mô hình để tính trước :: Ngay lúc cần quyết định, agent thử nhiều chuỗi hành động trong mô hình. MPC làm bước đầu rồi tính lại; MCTS tìm trên một cái cây. Kết quả kém có thể do mô hình sai, cũng có thể do tìm chưa kỹ.
- Dùng mô hình để luyện trước :: Dyna, MBPO và Dreamer lấy kinh nghiệm tưởng tượng để cập nhật policy hoặc value. Lúc chạy thật chỉ cần gọi policy. Policy vẫn phải được đánh giá ngoài môi trường thật, và tiết kiệm lần thử không đồng nghĩa tiết kiệm tính toán.
[[/]]

## W1.4 | Đo sai số qua một trăm bước

Dù tính trước hay luyện trước, ta đều phải để mô hình tự đi nhiều bước. Ở ví dụ trong W1.2, độ lệch lên cao nhất rồi giảm. Lần này ta thử một hệ không chịu lắng về $0$ nhanh như thế.

[[18 code]]
.title Lệch một chút ở hệ số, lệch bao nhiêu sau 100 bước?
.prompt Lấy một hệ tuyến tính hai chiều xoay chậm quanh gốc. Tạo một mô hình sai bằng cách cộng nhiễu Gauss có độ lệch chuẩn $0{,}01$ vào từng hệ số, rồi giữ cố định. In khoảng cách giữa hai đường đi ở các bước $1,5,20,50,100$. Để ý rằng cộng $0{,}01$ vào hệ số $0{,}10$ là sai cỡ $10\%$, không phải $1\%$.
.explain Với seed trong mã, độ lệch đi từ $0{,}0065$ ở bước đầu lên $0{,}0303$, $0{,}0656$, $0{,}1557$ và $0{,}2597$ ở bước $100$. Đổi seed, bạn sẽ được những con số khác, và hệ khác có thể cho dáng đường cong khác hẳn. MBPO chọn rollout ngắn cho thuật toán của họ; một đường cong ở đây chưa đủ để kết luận mọi agent nên dùng cùng độ dài ấy.
[[/]]

Nhìn dãy số trên, bạn có thể tự nghĩ ra vài cách giảm thiệt hại: bắt đầu tưởng tượng từ những trạng thái có thật trong bộ nhớ, đi ít bước hơn và ước lượng phần còn lại bằng một hàm value, hoặc theo dõi xem mình đã ra khỏi vùng quen thuộc chưa. Dự đoán trong latent cũng giúp bỏ bớt chi tiết thừa, với rủi ro là bỏ nhầm một chi tiết quan trọng.

## W1.5 | Planner giỏi tìm ra chỗ mô hình ngây thơ

Sai số cộng dồn là chuyện mô hình tự đi lạc. Nỗi lo thứ hai tệ hơn, vì có người chủ động đi tìm chỗ sai. Khi mô hình lạc quan nhầm về một hành động, planner sẽ chọn đúng hành động đó. Bạn đã thấy nó ở O8.2 với cái tên **model exploitation**. Nó cùng họ với critic đoán lố ở hành động lạ (O1), và với chuyện policy lách luật để ăn điểm reward model mà phần sau của khóa sẽ kể (B6). Cả ba đều là tối ưu quá mạnh một thứ chỉ gần đúng, khác nhau ở chỗ cái gì bị sai. MOPO xử lý bằng cách trừ reward ở nơi mô hình bất định; [O8](lesson:orl-model-based) giải thích cách này cần những giả định nào.

## W1.6 | Mô hình ngôn ngữ có phải là world model không?

Để đoán từ kế tiếp cho giỏi, một LLM phải nhặt được khá nhiều hiểu biết về thế giới từ văn bản. Nhưng "biết nhiều về thế giới" khác với "dự đoán đúng chuyện gì xảy ra *nếu tôi làm việc này*". Muốn dùng LLM làm bộ mô phỏng, bạn phải nói rõ hành động là gì, trạng thái và phản hồi là gì, rồi thử thay đổi hành động xem dự đoán có đổi đúng không. Bài W6 sẽ tách riêng ba khả năng: dự đoán giỏi, tuân theo vật lý, và giúp điều khiển.

## W1.7 | Sai số tăng nhanh hay chậm là do hệ

Hai thí nghiệm bằng mã vừa rồi cho hai dáng đường cong khác nhau. Có cách nào biết trước không? Gọi $e_t$ là độ lệch sau $t$ bước. Ở mỗi bước có hai nguồn: độ lệch cũ được hệ thật khuếch đại nhiều nhất $L$ lần ($L$ là hệ số Lipschitz), cộng với sai số mới của mô hình, nhiều nhất $\varepsilon$. Bất đẳng thức tam giác cho $e_{t+1}\le L\,e_t+\varepsilon$.

Bắt đầu từ $e_0=0$ và thay dần: $e_1\le\varepsilon$, rồi $e_2\le L\varepsilon+\varepsilon$, rồi $e_3\le L^2\varepsilon+L\varepsilon+\varepsilon$. Mỗi sai số mới gây ra ở bước nào thì bị nhân thêm $L$ ở mỗi bước sau đó. Tổng này là một cấp số nhân, nên

$$e_t\le\varepsilon\,\frac{L^t-1}{L-1}\quad(L\ne1),\qquad e_t\le t\,\varepsilon\quad(L=1)$$

:::slow Thử với $L=2$ và $\varepsilon=1$
Mỗi bước, độ lệch cũ gấp đôi rồi cộng thêm $1$. Từ $0$ ta được $1$, rồi $2\times1+1=3$, rồi $2\times3+1=7$. Công thức cho $2^3-1=7$, khớp. Trong số $7$ ấy, bước sai đầu tiên góp tới $4$, bước hai góp $2$, bước cuối chỉ góp $1$. Vậy trong một hệ khuếch đại, lỗi mắc sớm mới là lỗi đắt. Nếu $L$ nhỏ hơn $1$ thì ngược lại, lỗi cũ phai dần và lỗi mới nhất nặng nhất.
:::

Giờ lấy những con số gần thực tế hơn. Khi $L=0{,}9$ và $\varepsilon=0{,}01$, ta có $e_1\le0{,}01$, $e_2\le0{,}9\times0{,}01+0{,}01=0{,}019$, và cận không bao giờ vượt $\varepsilon/(1-L)=0{,}1$. Hệ tự dập tắt sai số cũ. Khi $L=1{,}1$ với cùng $\varepsilon$, cận sau $10$ bước đã là $0{,}01(1{,}1^{10}-1)/0{,}1\approx0{,}1594$ và còn tăng nhanh.

Đây là cận trên: nó cho biết trường hợp xấu nhất, còn sai số thật có thể nhỏ hơn, thậm chí giảm. Nó cũng chỉ đúng khi mô hình sai không quá $\varepsilon$ ở *mọi nơi* mà đường đi ghé qua, kể cả những nơi chưa có dữ liệu.

MPC chống sai số bằng cách nhìn lại thế giới sau mỗi hành động, nên độ lệch không kịp tích lại. Cách này rất hiệu quả, trừ khi hành động đầu tiên đã đẩy robot xuống cầu thang; sau đó tính lại giỏi mấy cũng muộn. Tăng công sức tìm kiếm cũng có mặt trái: khi mô hình chưa đáng tin, tìm kỹ hơn có thể chỉ là tìm ra chỗ sai kỹ hơn.

Tất cả những điều này đòi mô hình phải nhận hành động làm đầu vào. Một bộ sinh video rất đẹp mà không nhận hành động của agent thì chưa dùng để lập kế hoạch được, vì nó không trả lời được câu "nếu tôi chọn khác đi thì sao".

## W1.8 | Một bức ảnh không nói cho bạn quả bóng đang lăn về đâu

Tới giờ ta giả sử agent biết mình đang ở đâu. Thường thì không. Hãy nhìn tấm ảnh một quả bóng ở giữa sân: bạn không biết nó đang lăn sang trái hay sang phải, mà thủ môn thì phải biết. Thứ đủ để dự đoán bước tiếp theo, gồm cả vị trí và vận tốc, gọi là trạng thái $s$. Thứ bạn nhìn thấy gọi là quan sát $o$. Mạng to hơn cũng không đọc được vận tốc từ một tấm ảnh không chứa nó.

Phải nhìn vào lịch sử $H_t$, gồm các quan sát, hành động và phản hồi đã có. Từ đó ta giữ một phân phối về trạng thái ẩn, gọi là belief: $b_t(s)=P(s_t=s\mid H_t)$. Đây chính là "niềm tin" mà [R12](lesson:rl-pomdp) đã dạy cách cập nhật bằng Bayes; W2 sẽ dùng một bộ nhớ học được để xấp xỉ nó.

Trong thực tế ta nén lịch sử bằng một encoder $e$ thành $z_t=e(H_t)$ rồi học $p(z_{t+1}\mid z_t,a_t)$. Đặt tên $z$ là "trạng thái" không làm nó đủ thông tin. Nếu encoder bỏ mất vận tốc, mô hình sẽ dự đoán "nửa trái, nửa phải". Dự đoán ấy hợp lý với những gì còn lại trong $z$, nhưng thủ môn không dùng được.

Vì thế khi mô hình tỏ ra không chắc, hãy hỏi nguyên nhân nào: quan sát thiếu thông tin, bản thân môi trường ngẫu nhiên, hay mô hình chưa thấy đủ dữ liệu. Mỗi nguyên nhân cần một cách chữa khác.

## W1.9 | Ghi lại một bước cho đúng thứ tự

Rất nhiều lỗi của world model không nằm ở mạng nơ-ron mà ở cách ghi dữ liệu. Ta chốt quy ước: ở thời điểm $t$, agent biết $H_t$, chọn $a_t$, rồi mới nhận $r_t$ và $o_{t+1}$. Một mô hình đầy đủ dự đoán trạng thái kế tiếp, reward và việc ván có kết thúc không. Reward có thể phụ thuộc trạng thái *sau* khi hành động, nên đừng mặc định rằng chỉ cần nhìn trạng thái trước.

Mỗi dòng dữ liệu nên có mã episode, thời gian, hành động thật sự đã thực thi, quan sát trước và sau, reward, và hai cờ riêng cho kết thúc thật và hết giờ. Lệnh đã phát ra nhưng chưa tới động cơ thì chưa thể là nguyên nhân của quan sát kế tiếp.

Nhịp thời gian cũng là một cái bẫy. Giả sử cảm biến cập nhật $10$ Hz còn bộ điều khiển chạy $20$ Hz: cứ hai lần điều khiển thì có một lần thấy lại ảnh cũ. Mô hình "đoán ảnh kế tiếp" không biết $\Delta t$ (khoảng thời gian giữa hai ảnh) sẽ học lẫn lộn giữa chuyển động thật và ảnh lặp.

Với nhiệm vụ có giới hạn thời gian, thời gian còn lại cũng có thể là một phần của trạng thái. [O1](lesson:orl-intro) đã phân biệt kết thúc thật với hết giờ thu dữ liệu; ở đây nhớ thêm rằng ảnh sau khi reset thuộc về ván mới, đừng nối nó vào đuôi ván cũ.

## W1.10 | Dự đoán giỏi khác với biết nguyên nhân

Mô hình thường được huấn luyện để gán xác suất cao cho những gì đã xảy ra. Nếu dùng MSE, tức ngầm giả định nhiễu Gauss có phương sai cố định, dự đoán tốt nhất là giá trị trung bình. Với quả bóng có thể lăn trái hoặc phải, trung bình là một quả bóng đứng yên ở giữa, nơi nó không bao giờ tới. Cái bẫy này bạn đã gặp hai lần: chiếc xe lao vào cây ở O2.7 và cột điện ở R15.4. Bởi vậy lấy một mẫu từ các tương lai có thể khác hẳn với lấy trung bình các tương lai.

Khó hơn nữa là câu hỏi nhân quả. Trong nhật ký, tài xế chỉ phanh khi thấy vật cản. Mô hình sẽ thấy phanh hay đi cùng va chạm, và có thể kết luận ngược rằng phanh nguy hiểm. Nếu có một yếu tố ẩn vừa ảnh hưởng tới lựa chọn của người thu dữ liệu, vừa ảnh hưởng tới kết quả, mà lịch sử $H_t$ không ghi lại, thì dự đoán khớp dữ liệu vẫn có thể sai khi ta chủ động đổi hành động.

Còn hành động chưa ai thử thì dữ liệu im lặng hoàn toàn, dù likelihood ở các hành động khác cao tới đâu. [O7](lesson:orl-policy-constraints) và [O8](lesson:orl-model-based) đi sâu vào hai cách sống chung với giới hạn này.

## W1.11 | Đúng từng bước, và đúng khi tự đi

Có hai cách kiểm tra mô hình, giống hai cách học bơi: có người đỡ sau mỗi sải tay, và tự bơi hết bể. Cách thứ nhất, teacher forcing, đưa trạng thái *thật* vào ở mỗi bước rồi so dự đoán kế tiếp, y như khi huấn luyện mô hình ngôn ngữ ở F8. Cách thứ hai, open-loop, chỉ cho một đoạn đầu rồi để mô hình đi tiếp bằng chính dự đoán của nó, như khi LLM tự sinh cả câu. Khi tưởng tượng, agent ở trong tình huống thứ hai, nên hãy đo cả hai với cùng chuỗi hành động và cùng độ dài.

Cũng đừng chia ngẫu nhiên các khung hình liền nhau của một episode vào train và test. Hai khung cách nhau một phần mười giây gần như giống hệt, và điểm kiểm tra sẽ đẹp một cách giả tạo.

Nên giữ riêng nhiều con số: chất lượng tái tạo, độ đúng của reward và tín hiệu kết thúc, sai số sau nhiều bước, và điểm thật khi planner dùng mô hình ngoài đời. Sai số pixel dễ bị phông nền chi phối, trong khi sai một chút ở cái nút cần bấm lại làm hỏng cả nhiệm vụ. Nếu môi trường ngẫu nhiên, so một tương lai tưởng tượng với một tương lai đã xảy ra cũng chưa công bằng; hãy dùng likelihood, kiểm tra khoảng dự đoán, hoặc sinh nhiều tương lai nếu bộ mô phỏng cho phép.

## W1.12 | Không chắc vì đời ngẫu nhiên, hay vì chưa học đủ?

Mô hình nên biết lúc nào nó không chắc, để ta bớt tin nó ở đó. Nhưng "không chắc" có hai kiểu. Tung một đồng xu công bằng, bạn không đoán được mặt nào dù đã tung cả triệu lần: đó là bất định aleatoric, nằm trong bản thân sự việc với thông tin đang có. Còn khi gặp một đồng xu lạ, bạn chưa biết nó có lệch không, và tung thêm sẽ biết: đó là bất định epistemic, do ta chưa đủ dữ liệu.

Ranh giới này tùy vào những gì ta quan sát được. Đo được vận tốc rồi thì hướng lăn của quả bóng không còn là ngẫu nhiên nữa. Và nếu mô hình thuộc loại sai, thêm dữ liệu cũng chưa chắc chữa được.

Với một nhóm mô hình, ta có thể tách hai phần bằng một phép cộng. Mô hình thứ $i$ dự đoán trung bình $\mu_i$ và phương sai $\sigma_i^2$. Trộn đều chúng lại, phương sai tổng bằng $\operatorname{mean}(\sigma_i^2)+\operatorname{Var}(\mu_i)$: phần mỗi mô hình tự nhận là nhiễu, cộng phần các mô hình cãi nhau.

Lấy hai mô hình có trung bình $0$ và $2$, mỗi cái phương sai $1$. Trung bình chung là $1$. Phần thứ nhất là $1$. Phần thứ hai là $\frac{(0-1)^2+(2-1)^2}{2}=1$. Tổng bằng $2$. Nếu gộp thành một phân phối Gauss trung bình $1$, phương sai $1$, bạn đã lặng lẽ xóa mất nửa số bất định.

PETS dùng một nhóm mô hình xác suất và rải nhiều quỹ đạo mẫu qua đó khi lập kế hoạch, nhờ vậy cả hai kiểu bất định đều ảnh hưởng tới điểm của kế hoạch. Dù vậy, độ bất đồng là một dấu hiệu, không phải thước đo chuẩn của sự thiếu hiểu biết. Các mô hình học chung dữ liệu có thể cùng tự tin và cùng sai, như hai chuyên gia ở O8.5. Hãy kiểm tra độ hiệu chuẩn ở đúng vùng mà rollout sẽ đi qua.

:::far Phép tách này bạn đã làm ở F1.10
Ở F1.10, ta tách nhiễu của một điểm benchmark thành phần *trong* mỗi loại đề và phần *giữa* các loại đề. Ở đây "loại đề" đổi thành "mô hình nào trong nhóm", còn đẳng thức thì y nguyên: phương sai chung bằng trung bình các phương sai cộng phương sai của các trung bình. RM3.4 làm lại lần nữa cho reward model, thay phương sai bằng entropy. Phần nào xóa được bằng thêm dữ liệu, phần nào không, luôn là câu nên hỏi đầu tiên.
:::

## W1.13 | Kế hoạch ngắn cần một lời nhắc về tương lai xa

Nếu chỉ nhìn vài bước trước mặt, làm sao agent biết đường nào dẫn tới kho báu ở xa? Người ta cộng vào cuối kế hoạch $H$ bước một giá trị ước lượng $\gamma^H V(z_H)$ thay cho mọi thứ nằm ngoài tầm nhìn. Đó vẫn là bootstrap ở R7: đi vài bước, rồi hỏi critic phần còn lại đáng bao nhiêu.

Lấy ví dụ một bước, $\gamma=0{,}9$. Hành động A cho reward $1$ rồi tới nơi có $V=10$; hành động B cho reward $2$ rồi tới nơi có $V=0$. Có giá trị cuối, A được $1+0{,}9\times10=10$, B được $2$. Bỏ nó đi, planner chỉ thấy $1$ và $2$ nên chọn B, tham một điểm trước mắt. Ở đây ta giả sử $V$ đúng tuyệt đối. Ngoài đời, nhìn ngắn thì đỡ phải tin mô hình nhưng phải tin $V$ nhiều hơn.

CEM tìm quanh nhóm tốt nhất nên có thể kẹt ở một phương án khá thay vì phương án tốt nhất. MPC thì sửa sai bằng quan sát mới sau mỗi hành động. Khi so hai planner, hãy ghi số lần gọi mô hình, số ứng viên, số vòng lặp, số hạt, độ dài nhìn trước và cách ước lượng giá trị cuối. Chữ "simulation" trong MCTS và một quỹ đạo trong CEM tốn công rất khác nhau, nên so theo số lượng của mỗi bên là không công bằng.

## W1.14 | Tấm bản đồ các phương pháp

Giờ bạn đã đủ khái niệm để xếp các phương pháp hay gặp vào chỗ của chúng. PETS học động lực học có xác suất rồi lập kế hoạch bằng MPC ngay lúc chạy. MBPO sinh rollout ngắn để bổ sung dữ liệu cho một thuật toán học khác. Dreamer học actor và value trong tưởng tượng. MuZero học đúng những tín hiệu mà tìm kiếm cần, không vẽ lại ảnh. TD-MPC2 cũng bỏ bộ giải mã: nó học một latent nhất quán theo thời gian, dự đoán reward và value, và dùng một policy để gợi ý cho MPC.

Muốn xếp loại một phương pháp lạ, hãy hỏi ba câu tách rời: biểu diễn trạng thái bằng gì, mô hình được huấn luyện để đoán gì, và hành động được chọn ra sao. Chỉ hỏi "có dùng latent không" thì quá thô.

Khi ai đó nói hệ thống của họ có world model, dù đó là một LLM, một mô hình điều khiển robot hay một bộ sinh video, bạn cũng có sẵn vài câu để hỏi. Nó nhận hành động nào? Nó giữ lịch sử hay trạng thái gì? Nó dự đoán phản hồi nào? Và người ta đã thử thay đổi hành động để kiểm tra nó chưa? Những câu này cho biết mô hình dùng được vào việc gì, còn chuyện nó có "hiểu" thế giới hay không là một câu hỏi khác.

[[50 code]]
.title W1 · Belief, phương sai hỗn hợp và giá trị cuối đoạn
.prompt Tính tay ba thứ. Belief về hướng lăn khi ban đầu hai hướng ngang nhau, và dấu hiệu quan sát được có likelihood $0{,}9$ với hướng trái, $0{,}1$ với hướng phải. Phương sai tổng của hai mô hình có trung bình $0$ và $2$, phương sai $1$. Điểm của A và B khi có và không có giá trị cuối.
.explain Belief thành $(0{,}9;\ 0{,}1)$. Trung bình chung $1$, phương sai $1+1=2$. Chỉ tính reward thì B thắng $2$ so với $1$; thêm giá trị cuối thì A thắng $10$ so với $2$. Các con số đều do ta đặt sẵn nên bạn kiểm được từng bước, không có mô hình nào được huấn luyện ở đây.
[[/]]

[[51 summary]]
.items
- Mô tả một world model thì phải nói rõ nó giữ lịch sử hay trạng thái gì, nhận hành động nào, đoán reward và kết thúc ra sao, và mỗi bước dài bao lâu.
- Có thể dùng mô hình để tính trước lúc hành động, hoặc để luyện policy trong tưởng tượng. Cả hai có thể bớt lần thử thật nhưng tốn thêm tính toán.
- Sai số rollout tăng nhanh hay chậm là do hệ và do vùng dữ liệu. Độ dài nhìn trước, giá trị cuối đoạn và độ bất định phải được chọn cùng nhau.
- Đoán giỏi, đúng vật lý và điều khiển tốt ngoài đời là ba phép đo khác nhau. Có cái này chưa có nghĩa đã có cái kia.
[[/]]

[[52 reflist]]
[[/]]

[[53 quiz]]
.qs
Q: Hai tấm ảnh quả bóng giống hệt nhau, nhưng một quả đang lăn trái, một quả lăn phải. Vì sao nén một tấm ảnh thành latent có thể chưa đủ để điều khiển?
*A) Tấm ảnh không cho biết hướng lăn, phải nhìn thêm lịch sử
B) Mọi vector latent đều đã là một trạng thái đầy đủ
C) Chỉ cần tái tạo ảnh nét hơn là được
D) Vì không thể dùng world model cho bóng
E: Hai trạng thái khác nhau cho cùng một quan sát. Thông tin về vận tốc không có trong ảnh, nên encoder nào chỉ nhìn ảnh đó cũng không lấy ra được.

Q: Planner luôn chọn hành động có điểm dự đoán cao nhất, nhưng điểm thật lại giảm. Bạn nên nghi điều gì trước?
A) Đã có lập kế hoạch thì mô hình không thể là nguyên nhân
B) Chắc chắn do cách tách token
C) Điểm thật không liên quan tới model-based RL
*D) Planner đã tìm ra những chỗ mô hình đoán quá lạc quan
E: Phép max ưu tiên con số lớn, mà chỗ đoán lố lại có con số lớn. Tìm càng kỹ thì càng dễ gặp những chỗ ấy.

Q: Điều gì làm một phương pháp thuộc nhóm model-based RL?
A) Nó không dùng mạng policy hay value
B) Nó có một bộ mô phỏng hoàn toàn chính xác
*C) Nó dùng một mô hình về hậu quả của hành động để lập kế hoạch hoặc để học
D) Nó có bộ giải mã ảnh và luôn chọn hành động tham lam
E: Mô hình có thể học được hay cho sẵn, và không cần vẽ lại ảnh. MuZero là một ví dụ không có bộ giải mã.

Q: Cận $e_{t+1}\le L\,e_t+\varepsilon$ cho ta biết điều gì về sai số quan sát được?
A) Nó đúng dù mô hình chỉ tốt ở các trạng thái huấn luyện và rollout đi ra ngoài
*B) Nó chặn trường hợp xấu nhất, và sai số thật không nhất thiết tăng đều
C) Sai số của mọi rollout đều tăng theo cấp số nhân
D) Khi $L<1$, sai số bằng $0$ ngay lập tức
E: Tốc độ của cận phụ thuộc $L$, và cận chỉ đúng khi sai số mỗi bước không quá $\varepsilon$ ở mọi nơi rollout ghé qua. Với $L=0{,}9$, cận còn dừng lại ở $10\varepsilon$.

Q: Trong World Models (2018), phần nào dự đoán latent của bước kế tiếp?
*A) M, tức MDN-RNN
B) Bộ giải mã của VAE
C) Thuật toán CMA-ES
D) Controller tuyến tính
E: V nén ảnh, M nhớ và đoán tương lai, C chọn hành động từ latent và trạng thái ẩn của M. CMA-ES chỉ là cách huấn luyện C.

Q: Hai mô hình có trung bình $0$ và $2$, mỗi cái phương sai $1$, trọng số bằng nhau. Phương sai của hỗn hợp là bao nhiêu?
A) $1$, vì lấy trung bình hai phương sai
B) $4$, vì bình phương trung bình thứ hai
C) $0$, vì chỉ có hai mô hình
*D) $2$
E: Phần trong mỗi mô hình là $1$. Phần do hai trung bình lệch khỏi trung bình chung $1$ cũng là $1$. Cộng lại được $2$.

Q: Với $\gamma=0{,}9$, A cho reward $1$ rồi tới nơi có giá trị $10$; B cho reward $2$ rồi tới nơi có giá trị $0$. Tính cả giá trị cuối thì chọn gì?
A) Hai hành động đều được $2$ điểm
B) A được $11$ điểm vì bỏ qua $\gamma$
*C) Chọn A, $10$ điểm so với $2$
D) Chọn B, vì không bao giờ dùng giá trị cuối
E: A được $1+0{,}9\times10=10$, B được $2+0{,}9\times0=2$. Nếu chỉ nhìn reward trước mắt, ta lại chọn B.

Q: Lúc kiểm tra, mô hình được nhận trạng thái thật ở mỗi bước. Lúc tưởng tượng thì không. Bạn cần làm gì?
A) Có latent rồi thì không cần chia theo episode
*B) Đo riêng cả dự đoán từng bước lẫn dự đoán liền mạch
C) Không cần làm gì, cùng một mạng thì hai phép đo như nhau
D) Chỉ cần xem loss tái tạo
E: Khi được sửa sau mỗi bước, sai số không kịp cộng dồn. Khi tưởng tượng, mô hình ăn chính dự đoán của nó, nên phải đo đúng tình huống ấy.

Q: Mọi mô hình trong nhóm đều đồng ý về một hành động chưa có trong dữ liệu. Ta được kết luận gì?
*A) Chúng đồng ý, nhưng vẫn có thể cùng sai
B) Hành động ấy an toàn khi triển khai
C) Độ bất đồng chính là khoảng tin cậy đã hiệu chuẩn
D) Thêm mô hình sẽ xóa hết phần chưa biết
E: Các mô hình học cùng dữ liệu nên dễ ngoại suy giống nhau. Ở nơi không có dữ liệu, sự đồng thuận không được ai kiểm chứng.

[[/]]
