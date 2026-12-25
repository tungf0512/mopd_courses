@lesson wm-dreamer | W2 | PlaNet & Dreamer: học hành vi bằng tưởng tượng
@sig meaning.p.mathdeep.h3.p.anim.conceptlab.h3.p.key.analogy.h3.ol.p.h3.p.h3.p.h3.p.h3.p.gpulab.h3.ul.h3.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
PlaNet và Dreamer: học hành vi trong tưởng tượng
@short
PlaNet và Dreamer
@lede
Một vận động viên nhắm mắt, chạy lại cú nhảy trong đầu hàng trăm lần trước khi nhảy thật. Dreamer học gần giống vậy: phần lớn các lần luyện diễn ra trong mô hình của chính nó. Ta sẽ xem giấc mơ ấy được dựng lên thế nào, và ba đời Dreamer khác nhau ở đâu.
@studio
- Kể lại bằng lời: khi ở ngoài đời và khi đang tưởng tượng, Dreamer cập nhật trạng thái khác nhau ra sao? Sau đó nói cách DreamerV1 cập nhật actor khác bản DreamerV3 trong bài ở điểm nào.
- Tự tính lại hai kiểu đặt sàn KL ($1{,}5$ và $1{,}1$) và hai $\lambda$-return ($2{,}53$ và $2{,}125$). Vẽ sơ đồ tính toán của actor, đánh dấu chỗ gradient được đi qua và chỗ phải cắt.
- Đọc mã lab như người phản biện: nó xử lý kết thúc ván, đoạn khởi động bộ nhớ, entropy và mục tiêu của critic thế nào? Bạn sẽ đo return thật ra sao trước khi nói nó học được?
@body

[[0 meaning]]
.why W1 nói về ý tưởng luyện tập trong mô hình. Dòng PlaNet và Dreamer là nơi ý tưởng ấy thành một hệ thống chạy được từ hình ảnh. Tên gọi "Dreamer" dùng chung cho ba đời khá khác nhau, nên bài tách riêng từng mảnh ghép để khi đọc mã bạn biết mình đang nhìn đời nào.
.learn
- Theo dõi khi nào mô hình được nhìn quan sát thật, khi nào nó phải tự đoán.
- Hiểu hai chiều kéo của KL và chỗ đặt sàn, nhìn qua đường đi của gradient.
- Tính $\lambda$-return có tín hiệu kết thúc và giá trị cuối đoạn; phân biệt hai cách tính gradient cho actor.
- Đọc symlog, two-hot, chuẩn hóa return, và biết bản lab trong bài đã lược bỏ những gì.
.pre W1 về latent, belief và MPC; F3 về hai cách lấy gradient qua một phép gieo ngẫu nhiên; BP3 về đóng băng và detach; R7, R10 về $\lambda$-return, bootstrap và critic; IT4 về KL.
.next W3 dùng mô hình để tìm kiếm ngay trước mỗi nước đi; PG4 cho thấy hai loss bằng nhau vẫn có thể khác gradient; U8 về critic trong RL cho LLM.
[[/]]

PlaNet và cả ba đời Dreamer dùng chung một bộ phận chính: một mô hình có bộ nhớ, dự đoán tương lai trong không gian latent. Ở Dreamer, quanh nó còn có actor (chọn hành động) và critic (đoán tổng reward tương lai). Mô hình học từ dữ liệu thật, actor và critic học từ tưởng tượng, mỗi phần có loss riêng và có những chỗ gradient bị chặn. Khi nghe chữ "end-to-end", đừng hình dung một loss duy nhất chảy qua tất cả.

Bộ phận chính ấy tên là RSSM. Nó phải trả lời hai câu: tới giờ đã xảy ra những gì, và những gì còn chưa biết.

[[2 mathdeep]]
.name RSSM: trạng thái gồm một phần chắc chắn và một phần ngẫu nhiên
.read
- h_t :: Bộ nhớ, tính bằng một mạng hồi quy. Nó tóm tắt những gì đã xảy ra trong khả năng của mình, và có thể bỏ sót.
- z_t\sim q(\cdot\mid h_t,x_t) :: Posterior: phỏng đoán về hiện tại *sau khi* đã nhìn quan sát $x_t$. Dùng khi học từ dữ liệu thật và khi tương tác ngoài đời.
- \hat z_t\sim p(\cdot\mid h_t) :: Prior: phỏng đoán về hiện tại *trước khi* nhìn. Dùng khi tưởng tượng, vì tương lai chưa có gì để nhìn.
.whole Trạng thái của mô hình là cặp $(h,z)$. Từ đó các đầu dự đoán cho ra quan sát, reward và khả năng ván còn tiếp tục, tùy phiên bản. Khi sang ván mới phải xóa bộ nhớ, và hành động phải khớp đúng với reward của nó.
.intuition $h$ nhớ chuyện đã qua, $z$ để ngỏ những khả năng chưa biết. Nếu chỉ có $h$, mô hình buộc phải chọn một tương lai duy nhất. Nếu chỉ có $z$, thông tin phải truyền qua nhiễu ở mỗi bước nên khó nhớ lâu.
.origin RSSM ra đời để học biểu diễn theo thời gian khi mỗi quan sát chỉ cho thấy một phần. Khi đánh giá, hãy thử riêng posterior và prior: một mô hình có thể tái tạo rất đẹp lúc được nhìn, rồi lạc lối khi phải tự đoán.
[[/]]

## W2.1 | PlaNet: có mô hình rồi thì tính ngay, chưa cần actor

Có RSSM trong tay, cách dùng đơn giản nhất là cách bạn đã học ở W1: MPC. **PlaNet** lấy mẫu nhiều chuỗi hành động, cho mô hình tưởng tượng kết quả của từng chuỗi ngay trong latent, rồi dùng CEM (lấy mẫu, giữ nhóm tốt, dời về phía nhóm ấy, lặp lại) để tìm chuỗi tốt nhất. Nó không học một mạng actor nào.

Bộ giải mã ảnh cũng chỉ có mặt lúc huấn luyện để ép latent giữ thông tin; khi chấm điểm các chuỗi, chẳng cần vẽ ra tấm ảnh nào. PlaNet còn huấn luyện mô hình đoán trước nhiều bước, gọi là latent overshooting, vì khi lập kế hoạch nó sẽ phải đi nhiều bước.

[[5 anim]]
% scene=rollouterr id=anim-wm-dreamer-1
.lens Đường cam là giấc mơ của mô hình. Hãy tưởng tượng actor đang học trên đường cam ấy: sau vài bước, nó đang luyện cho một thế giới khác thế giới thật bao nhiêu?
[[/]]

[[6 conceptlab]]
% model=td id=wm-dreamer-lab-1
.lens Đổi giữa "ván kết thúc thật" và "hết giờ" rồi xem mục tiêu thay đổi. Mục W2.14 sẽ lặp phép tính một bước này nhiều lần để ra $\lambda$-return.
[[/]]

## W2.2 | Dreamer: thôi tính lại từ đầu, hãy học thành phản xạ

PlaNet phải tìm kiếm lại ở từng bước, giống người chơi cờ tính từ đầu mỗi nước đi. **Dreamer** luyện sẵn một actor bằng rất nhiều ván tưởng tượng, để lúc cần thì phản xạ ngay. Ở DreamerV1 với hành động liên tục, cách luyện khá đẹp: vì mô hình là một hàm khả vi, ta lấy đạo hàm của return tưởng tượng xuyên qua mô hình và value, ngược về tới hành động. Trọng số của mô hình được giữ nguyên trong lúc ấy. Bạn đã gặp ý này ở DDPG (R11.1), nơi actor hỏi critic "nhích hành động về phía nào thì điểm tăng?"; ở đây câu hỏi đi qua cả một đoạn đường tưởng tượng. Hai đời sau không còn giữ nguyên cách này, ta sẽ gặp ở W2.13.

:::key DreamerV3 đã được thử trên những gì?
DreamerV3 xuất hiện trên arXiv năm 2023 và được đăng trên Nature năm 2025 với tên "Mastering diverse control tasks through world models". Bài báo báo cáo kết quả trên hơn 150 nhiệm vụ với cùng một cấu hình, và đào được kim cương trong Minecraft mà không cần dữ liệu người chơi hay lộ trình bài tập. Đó là những gì nhóm tác giả đã thử. Với bài toán của bạn, hãy coi cấu hình ấy là điểm khởi đầu tốt, rồi đo lại.
:::

:::analogy Tập trong đầu lợi ở đâu và tốn ở đâu?
Mỗi lần thử ngoài đời có thể làm mòn robot hoặc mất vài phút. Tập trong đầu thì có thể lặp lại rất nhiều lần từ một trải nghiệm thật. Nhưng mỗi lần tập vẫn tốn GPU, và nếu bạn hình dung sai về trọng lực thì càng tập càng quen với động tác sai. Độ dài giấc mơ vì vậy là một lựa chọn phải cân nhắc: ngắn thì ít sai do mô hình, nhưng phải tin critic nhiều hơn cho phần còn lại.
:::

## W2.3 | Ba thứ được huấn luyện, mỗi thứ một nguồn dữ liệu

Actor muốn luyện trong mơ thì phải có giấc mơ, và phải có người chấm giấc mơ. Vì vậy ba mạng cùng được huấn luyện, xen kẽ nhau:

1. **World model** học từ các đoạn dữ liệu thật trong bộ nhớ: nén quan sát, đoán bước kế tiếp, đoán reward.
2. **Actor** học chọn hành động từ những đoạn tưởng tượng, bắt đầu ở các trạng thái suy ra từ quan sát thật. Cách tính gradient tùy phiên bản.
3. **Critic** học đoán tổng reward tương lai. Mục tiêu của nó là $\lambda$-return, tính từ reward tưởng tượng, tín hiệu còn tiếp tục và chính dự đoán của critic ở cuối đoạn. Bạn đã gặp $\lambda$-return ở R7.2 và họ hàng của nó, GAE, ở R10.

Thứ dễ nhầm nhất là actor. Mô hình khả vi nên *có thể* truyền đạo hàm qua nó, như DreamerV1. Không phải đời nào cũng làm vậy: bản DreamerV3 trên arXiv (v2) dùng REINFORCE cho cả hành động rời rạc lẫn liên tục. Trước khi so hai bản cài đặt, hãy tìm xem hành động được lấy mẫu thế nào, chỗ nào cắt gradient, và có số hạng entropy không.

## W2.4 | DreamerV2: latent chuyển từ con số sang lựa chọn

Phần ngẫu nhiên $z$ trong RSSM có thể là một vector số thực theo phân phối Gauss, hoặc một dãy lựa chọn rời rạc kiểu "ô này thuộc loại 3". DreamerV2 đi theo hướng thứ hai.

Với Gauss, ta viết được mẫu thành "trung bình cộng độ lệch chuẩn nhân nhiễu" rồi lấy đạo hàm xuyên qua, tức là mẹo tái tham số hóa ở F3. Một lựa chọn rời rạc thì không nhích từng chút được, nên mẹo ấy không dùng trực tiếp được. DreamerV2 cho gradient qua $z$ đi bằng straight-through (F3.5): lúc tính xuôi thì lấy mẫu rời rạc, lúc tính ngược thì coi như xác suất. Bản này còn giới thiệu KL balancing, ta sẽ mổ xẻ ở W2.12. Kết quả nổi bật của nó là trên Atari, theo quy trình đánh giá của bài báo.

## W2.5 | DreamerV3: làm sao để một cấu hình chịu được nhiều thang điểm?

Có trò chơi thưởng từng điểm lẻ, có trò thưởng hàng nghìn. Một cấu hình học tốt trò này thường vỡ ở trò kia. Trong các cách DreamerV3 dùng để chống lại chuyện đó, nổi tiếng nhất là $\operatorname{symlog}(x)=\operatorname{sign}(x)\log(1+|x|)$. Nó gần như để yên các số quanh $0$ (độ dốc tại $0$ bằng $1$) và nén mạnh các số lớn, dương hay âm đều được.

Đi cùng nó là chuẩn hóa return, các đầu dự đoán cả phân phối, và vài điều chỉnh cho KL. Phải có cả nhóm phối hợp; một mình symlog không cứu được bài toán có reward quá thưa hay một optimizer chỉnh sai.

## W2.6 | Dreamer và RLHF giống nhau ở nỗi lo nào?

Cả hai đều để policy học từ một tín hiệu do mạng nơ-ron đoán ra, nên cả hai đều có thể bị policy lách qua chỗ đoán sai. Nhưng thứ được học thì khác. Reward model của RLHF chỉ chấm điểm một câu trả lời; nó không cho biết thế giới sẽ ra sao sau đó. World model của Dreamer dự đoán trạng thái kế tiếp, và được cập nhật liên tục bằng trải nghiệm thật mới. Việc cập nhật này sửa được một phần sai lệch, ở những nơi agent thật sự đi tới.

## W2.7 | Tự tay dựng một Dreamer nhỏ

Lab dưới đây là một bản rút gọn theo tinh thần DreamerV1, chạy trên bài Pendulum với quan sát là vector. Nó có RSSM với latent Gauss, loss MSE cho quan sát và reward, và actor học bằng đạo hàm xuyên qua mô hình. Nhiều thành phần của bản gốc đã được bỏ đi cho dễ đọc, nên đừng gọi nó là Dreamer đầy đủ hay bản tái lập V3. Mục W2.16 liệt kê những gì còn thiếu.

[[22 gpulab]]
.goal Theo dấu một batch dữ liệu đi qua RSSM, thành trạng thái xuất phát, thành giấc mơ $15$ bước, rồi thành gradient cho actor và critic. Sau đó tự kiểm bằng return thật trên Pendulum.
.expect Câu hỏi cần trả lời là return khi đánh giá có tăng so với policy ngẫu nhiên không. Bản rút gọn này chưa có kết quả đo trên nhiều seed, nên bài không đưa ra con số để bạn đối chiếu. Hãy ghi lại seed, phiên bản Gymnasium và PyTorch, thang reward, đường cong học, và return trên các seed riêng dành cho đánh giá. Nếu loss của world model giảm mà return đứng yên, mô hình đang giỏi lên ở phần actor không cần.
.map
- W2.3 · World model :: `RSSM` có hai hàm đáng đọc trước: `img_step` là prior, đi tiếp mà không nhìn; `obs_step` là posterior, có thêm quan sát thật. `WorldModel` gộp encoder, RSSM, bộ giải mã quan sát và đầu đoán reward.
- W2.3 · Loss world model :: `train_world_model` đoán quan sát và reward của bước vừa dẫn tới quan sát ấy. KL được đặt sàn ở từng mẫu rồi mới lấy trung bình, còn KL trung bình gốc được ghi log riêng. Lấy trung bình trước rồi mới đặt sàn là một loss khác, xem W2.12. Bản này chưa có đầu đoán kết thúc ván và chưa có đoạn khởi động bộ nhớ.
- W2.3 · Actor trong tưởng tượng :: Latent và hành động đều lấy mẫu kiểu tái tham số hóa, theo V1. Tham số của world model và critic bị đóng băng, nhưng đạo hàm theo đầu vào vẫn đi xuyên qua chúng để về tới actor. Khi huấn luyện critic thì `ret.detach()` làm nhãn. DreamerV3 dùng REINFORCE, nên phần này sẽ trông khác.
- R7/R10 · λ-return :: Vòng lặp đi ngược từ cuối: lấy reward của hành động, cộng phần bootstrap từ giá trị kế tiếp. Ở đây $\gamma$ cố định và không có tín hiệu kết thúc thật. Mang sang một bài toán có thể kết thúc giữa chừng thì phải thêm vào.
- W2.8 · Tỉ lệ huấn luyện :: Số lần cập nhật sau mỗi episode là một núm chỉnh. Vặn lên có thể học nhanh hơn từ cùng dữ liệu, cũng có thể làm mô hình học vẹt và actor lợi dụng chỗ sai. Chỉ return thật mới cho biết bên nào thắng.
- W2.5 · Thang đo :: Reward được nhân $0{,}1$ cho vừa tầm mạng. Đây là mẹo của riêng lab, thay cho cả bộ symlog, two-hot và chuẩn hóa của DreamerV3. Bỏ nó đi chưa chắc lần chạy nào cũng tệ hơn, bạn có thể thử.
[[/]]

## W2.8 | Khi Dreamer không chịu học, xem ở đâu trước?

Ba mạng cùng học nên khi return đứng yên, thủ phạm có thể ở nhiều chỗ. Đi theo đường của dữ liệu, từ quan sát tới lúc đánh giá:

- **Biểu diễn:** nhìn loss dự đoán và KL theo từng mẫu. KL thấp chưa chắc là hỏng; có thể bộ nhớ đã đủ để đoán trước.
- **Thang đo:** kiểm tra đơn vị của reward và value, và loss đang lấy tổng hay trung bình. Đổi thang đo không sửa được một reward viết sai.
- **Độ dài giấc mơ:** đổi số bước $H$ cùng với cách ước lượng giá trị cuối. Con số $15$ trong lab chỉ là một thiết lập.
- **Bộ nhớ dữ liệu:** xem ranh giới episode, đoạn khởi động bộ nhớ, và hành động có khớp đúng với reward không.
- **Khám phá và đánh giá:** return trong mơ và return ngoài đời phải là hai đường riêng, đường thứ hai đo trên seed chưa dùng.

## W2.9 | Từ lab tới DreamerV3 còn bao xa?

Nhiều người nghĩ chỉ cần thêm symlog vào vòng lặp trên là có V3. Khoảng cách thật lớn hơn: latent thành rời rạc, loss đổi, cách tính gradient cho actor đổi, rồi thêm các đầu dự đoán phân phối và chuẩn hóa return. Phần còn lại của bài đi qua từng cơ chế một, để bạn có thể thay từng mảnh và biết mình vừa thay đổi điều gì.

## W2.10 | Mở mắt và nhắm mắt

Ta quay lại hai phân phối trong RSSM, vì gần như mọi lỗi nghiêm trọng đều bắt đầu từ đây. Theo quy ước của bài, $h_t=f(h_{t-1},z_{t-1},a_{t-1})$. Posterior $q(z_t\mid h_t,o_t)$ là lúc mở mắt: có quan sát thật, ta chỉnh lại phỏng đoán. Prior $p(z_t\mid h_t)$ là lúc nhắm mắt: chỉ có trí nhớ. Đây là hai nửa của phép cập nhật niềm tin ở R12: dự đoán trước, rồi sửa theo điều vừa thấy.

Có người tưởng posterior chỉ dùng lúc huấn luyện. Thật ra robot ngoài đời cũng phải mở mắt sau mỗi bước, cập nhật trạng thái rồi mới chọn hành động. Chỉ khi tưởng tượng mới buộc phải nhắm mắt. Nếu trong mã bạn lỡ đưa bản mã hóa của $o_{t+1}$ vào bước tưởng tượng, giấc mơ sẽ đúng một cách kỳ lạ, vì nó đang đọc trộm tương lai.

Bộ nhớ $h$ cũng cần được dựng cho đúng. Khi lấy một đoạn từ giữa episode mà cho $h=0$, mô hình như người vừa tỉnh dậy giữa phim. Một cách chữa là burn-in: cho nó xem trước một đoạn để có trí nhớ, rồi mới tính loss từ sau đó. Nhớ ghi rõ cách xóa bộ nhớ, chỗ cắt gradient và mask. Nối đuôi ván A vào đầu ván B như một bước đi bình thường thì tệ hơn nữa: mô hình sẽ học một thứ vật lý không tồn tại.

## W2.11 | Hai lực kéo ngược nhau trong loss

World model phải làm hai việc hơi mâu thuẫn. Latent $z$ phải giữ đủ chi tiết để tái tạo quan sát và đoán reward. Nó cũng phải *đoán trước được*, vì lúc nhắm mắt ta chỉ có prior. Một dạng loss đơn giản viết ra hai lực ấy: phần trong ngoặc phạt khi tái tạo kém, phần KL phạt khi posterior đi quá xa điều prior đoán được.

$$\mathbb{E}_{q}\big[-\log p(o_t\mid h_t,z_t)-\log p(r_t\mid h_t,z_t)\big]+\beta\,\mathrm{KL}(q_t\,\|\,p_t)$$

Để lực đầu thắng tuyệt đối, encoder ghi nhớ từng hạt bụi trong ảnh và prior không tài nào đoán nổi. Để lực sau thắng tuyệt đối, posterior khớp prior bằng cách vứt bỏ mọi thông tin có ích, và giấc mơ rất trơn tru nhưng trống rỗng. Hệ số $\beta$ đặt điểm cân bằng. Nếu bạn đã học ELBO ở IT6.5, đây là ELBO đổi dấu và viết cho từng bước thời gian, thêm $\beta$ để chỉnh cán cân.

Với phân phối Gauss phương sai cố định, số hạng log-likelihood trở thành MSE có hệ số; với mục tiêu rời rạc nó là cross-entropy. Công thức trên chỉ để minh họa, loss đầy đủ của DreamerV3 còn nhiều phần khác. Nếu thêm đầu đoán "ván còn tiếp tục", hãy quyết định nhãn ấy chỉ đánh dấu kết thúc thật hay tính cả hết giờ.

## W2.12 | KL balancing: cùng một con số, hai người bị kéo

Khi posterior và prior lệch nhau, ai nên nhích lại gần ai? Ta muốn prior học đoán theo posterior là chính, vì posterior đã nhìn thấy sự thật. KL balancing làm điều đó bằng stop-gradient, viết là $\operatorname{sg}$, nghĩa là coi một phía như hằng số. Đặt $L_{\text{dyn}}=\mathrm{KL}(\operatorname{sg}(q)\,\|\,p)$, chỉ kéo prior; và $L_{\text{rep}}=\mathrm{KL}(q\,\|\,\operatorname{sg}(p))$, chỉ kéo posterior. Loss là $\alpha L_{\text{dyn}}+(1-\alpha)L_{\text{rep}}$. In ra màn hình thì hai số bằng nhau, và tổng cũng bằng $\mathrm{KL}(q\,\|\,p)$. Khác biệt nằm hoàn toàn ở gradient, nên nhìn log sẽ không thấy.

:::slow Hai số bằng nhau thì khác nhau ở đâu?
Thay KL bằng một thứ dễ hơn: $q=2$, $p=5$, loss là $(q-p)^2=9$. Bình thường, đạo hàm đẩy $p$ xuống với lực $6$ và đẩy $q$ lên với lực $6$, hai bên gặp nhau ở giữa. Giờ tách làm hai bản, bản đầu coi $q$ là hằng số, bản sau coi $p$ là hằng số, trộn với $\alpha=0{,}8$. Loss vẫn là $0{,}8\times9+0{,}2\times9=9$. Nhưng $p$ chịu lực $4{,}8$, còn $q$ chỉ chịu $1{,}2$, nên $p$ phải đi phần lớn quãng đường.
:::

Cẩn thận thêm một điều: cắt gradient ở phía $q$ không có nghĩa mọi mạng góp phần tạo ra $q$ đều đứng yên, vì $h$ còn được dùng chung ở phía $p$.

Kỹ thuật thứ hai là free nats, tức đặt một mức sàn: KL đã nhỏ hơn sàn thì thôi, không ép nữa. Chỗ đặt sàn rất đáng chú ý. Có hai mẫu với KL là $0{,}2$ và $2$, sàn bằng $1$. Đặt sàn từng mẫu rồi lấy trung bình: $(1+2)/2=1{,}5$, và mẫu đầu không nhận gradient. Lấy trung bình trước rồi mới đặt sàn: $\max(1;\ 1{,}1)=1{,}1$, và cả hai mẫu đều bị kéo.

Dưới sàn chưa có nghĩa là hai bên đã giống nhau. Hai phân phối Bernoulli $q=0{,}8$, $p=0{,}2$ có KL khoảng $0{,}8318$ nat, trông lệch khá xa mà vẫn dưới sàn $1$, nên phần KL không đẩy gì cả. Biểu diễn lúc đó chỉ còn học từ phần tái tạo và reward.

:::far Prior là student, posterior là teacher
$L_{\text{dyn}}$ là một bài toán chưng cất. Posterior giữ vai teacher: nó được xem đáp án, tức quan sát thật. Prior là student: nó phải đoán ra cùng một phân phối khi chưa được xem gì. Teacher đứng trước trong KL và bị cắt gradient, đúng hình dạng của forward KL ở [bài 4](lesson:kl). Chỗ lạ là $L_{\text{rep}}$: teacher cũng nhích một chút về phía student, để đừng dạy những chi tiết student không cách nào đoán được. Với mô hình ngôn ngữ, KD8 cũng dạy thầy giảng vừa sức trò.
:::

## W2.13 | Actor học bằng cách nào? Ba đời, ba câu trả lời

Có hai cách để actor biết mình nên đổi hướng nào. Cách một là hỏi mô hình: "nhích hành động sang phải một chút thì return tăng bao nhiêu?", rồi đi theo đạo hàm. DreamerV1 làm vậy với hành động liên tục. Cách hai là REINFORCE: thử, thấy tốt hơn mong đợi thì tăng xác suất của hành động vừa thử. Bản DreamerV3 arXiv v2 dùng cách này cho cả hành động rời rạc lẫn liên tục, với advantage và hệ số chuẩn hóa đều bị cắt gradient. DreamerV2 mô tả cả hai và chọn theo loại hành động. Đây đúng là hai cách ở F3: một cách cần biết hàm dốc về đâu, một cách chỉ cần điểm số.

Đừng nhầm latent rời rạc với hành động rời rạc: đó là hai chỗ lấy mẫu khác nhau trong cùng một hệ thống, và gradient đi qua mỗi chỗ là một quyết định riêng.

Với cách một, có một lỗi lập trình rất hay gặp. Lấy đồ thị nhỏ $z=wa$ và loss $L(z)$, trong đó $w$ là mô hình, $a$ là hành động. Đóng băng $w$ thì $w$ không đổi, nhưng $\partial L/\partial a=w\,L'(z)$ vẫn chảy về $a$, đúng như ta cần. Còn nếu detach $z$ hoặc bọc cả phần tưởng tượng trong `no_grad`, đường về $a$ đứt và actor không học được gì từ mô hình.

Với cách hai thì đồ thị khác hẳn: loss là $-\log\pi$ nhân với advantage đã detach. Khi thấy hai bản cài đặt cho loss giống nhau, hãy kiểm tra đường gradient trước đã. [F3](lesson:g1-grad), [BP3](lesson:bp-autograd) và [PG4](lesson:pg-kl-gradients) luyện đúng kỹ năng này.

## W2.14 | Giấc mơ hết ở bước 15, nhưng ván chơi thì chưa

Critic cần một mục tiêu để học, và ta dựng nó từ cuối giấc mơ ngược về đầu. Gọi $c_t$ là tín hiệu "ván còn tiếp tục", $d_t=\gamma c_t$ là hệ số chiết khấu thực tế, $r_t$ là reward sau hành động ở bước $t$. Khi đó

$$G_t^\lambda=r_t+d_t\big[(1-\lambda)V_{t+1}+\lambda G_{t+1}^\lambda\big],\qquad G_H^\lambda=V_H$$

Trong ngoặc là một phép pha: một phần tin critic ở bước kế tiếp, một phần tin chuỗi reward dài hơn. Đây là $\lambda$-return ở R7.2 viết ngược từ cuối lên, giống cách GAE đi ngược ở R10.

Hai kiểu "hết" phải được xử lý khác nhau, như R7.3 đã dặn. Ván kết thúc thật thì $c_t=0$ và tương lai bị cắt. Giấc mơ hết độ dài thì thế giới vẫn chạy tiếp, nên phải có $V_H$ thay cho phần chưa mơ tới.

Tính thử với reward $[1,2]$, giá trị kế tiếp $[0{,}5;\ 1]$, $\gamma=0{,}9$, $\lambda=0{,}5$, ván chưa kết thúc. Đi từ cuối: $G_1=2+0{,}9\times1=2{,}9$. Rồi $G_0=1+0{,}9\times(0{,}5\times0{,}5+0{,}5\times2{,}9)=1+0{,}9\times1{,}7=2{,}53$. Nếu bước cuối là kết thúc thật thì $G_1=2$, và $G_0=1+0{,}9\times(0{,}25+1)=2{,}125$.

Để ý rằng $V$ có mặt ngay cả trong một giấc mơ hai bước. Critic sai thì mục tiêu sai, nên kéo dài hay rút ngắn giấc mơ là đổi giữa sai số của mô hình và sai số của critic.

## W2.15 | Symlog, two-hot, chuẩn hóa return: ba việc khác nhau

Ba kỹ thuật này thường được kể chung một hơi, nên dễ tưởng chúng thay được cho nhau. Bắt đầu với symlog; hàm ngược của nó là $\operatorname{symexp}(y)=\operatorname{sign}(y)(e^{|y|}-1)$. Đổi xuôi rồi đổi ngược một con số thì về đúng chỗ cũ: $\operatorname{symlog}(3)=\ln4\approx1{,}386$ rồi quay lại $3$. Nhưng đổi xuôi, *lấy trung bình*, rồi đổi ngược thì không. Thử với hai reward $0$ và $8$: symlog cho $0$ và $\ln9$, trung bình là $\ln3$, đổi ngược được $2$, trong khi trung bình thật là $4$. Vì vậy khi đọc mã, hãy hỏi đầu dự đoán đang trả về thứ gì: một số đã biến đổi, các logit trên một dãy mốc, hay một phân phối trên đơn vị gốc?

Two-hot trả lời một câu hỏi khác: làm sao dùng cross-entropy để học một số thực? Đặt sẵn một dãy mốc, ví dụ $[0,1,2]$. Số $1{,}25$ nằm giữa mốc $1$ và mốc $2$, nên chia trọng số $0{,}75$ cho mốc $1$ và $0{,}25$ cho mốc $2$; kiểm tra lại, $0{,}75\times1+0{,}25\times2=1{,}25$. Đừng làm tròn về mốc $1$, vì như thế là mất phần lẻ. C51 ở R21.3 chia khối lượng lên lưới cũng theo đúng quy tắc này, và cũng vì muốn giữ nguyên trung bình.

Bản DreamerV3 arXiv v2 đặt các mốc thưa dần theo symexp ngay trên đơn vị gốc, rồi giải mã bằng trung bình có trọng số của các mốc. Cách này tránh được đúng cái bẫy lấy trung bình của symlog. Còn chuẩn hóa return lo việc thứ ba: giữ cho độ lớn của tín hiệu dạy actor ổn định khi thang điểm thay đổi.

## W2.16 | Đọc lại lab với con mắt tỉnh táo

Quay lại lab, giờ bạn có thể tự liệt kê những gì nó còn thiếu so với các bài báo: latent rời rạc, đầu đoán kết thúc ván, phần entropy đầy đủ, critic mục tiêu, và đoạn khởi động bộ nhớ. Reward nhân $0{,}1$ và $\gamma$ cố định là hai lựa chọn cho gọn. Pendulum chỉ dừng vì hết giờ nên thiếu đầu đoán kết thúc cũng chưa sao. Đem nguyên mã sang một trò chơi có thể thua giữa chừng thì critic sẽ cộng điểm cho cả phần sau khi đã thua.

Muốn kết luận được điều gì từ lab, bạn cần return thật trên các seed riêng, đặt cạnh policy ngẫu nhiên và một phương pháp không dùng mô hình có cùng số bước tương tác, kèm chi phí tính toán và thời gian chạy. Trong lúc huấn luyện, hãy vẽ cả khoảng cách giữa return trong mơ và return ngoài đời. Hai đường cùng lên là tin tốt. Return trong mơ lên một mình thường là dấu hiệu actor đã tìm ra chỗ mô hình sai.

[[48 code]]
.title W2 · Sàn KL, $\lambda$-return và two-hot bằng số học thường
.prompt Tính tay trước: KL giữa hai Bernoulli $0{,}8$ và $0{,}2$; hai cách đặt sàn $1$ cho $[0{,}2;\ 2]$; $\lambda$-return của ví dụ hai bước khi ván còn tiếp và khi kết thúc thật; trọng số two-hot của $1{,}25$.
.explain Mã in ra $0{,}8318$; $1{,}5$ và $1{,}1$; $(2{,}53;\ 2{,}9)$ rồi $(2{,}125;\ 2)$; $(0;\ 0{,}75;\ 0{,}25)$; và $\operatorname{symlog}(3)\approx1{,}386$ đổi ngược về $3$. Nếu $G_0$ của bạn lệch, hãy xem lại chỗ nhân $d_t$: nó nhân cả ngoặc.
[[/]]

[[49 summary]]
.items
- Posterior dùng quan sát thật, cả lúc huấn luyện lẫn lúc hoạt động ngoài đời. Khi tưởng tượng chỉ có prior, vì tương lai chưa có gì để nhìn.
- KL balancing và free nats phải đọc qua đường đi của gradient và vị trí đặt sàn. Chỉ nhìn giá trị loss thì không thấy khác biệt.
- DreamerV1 truyền đạo hàm qua mô hình cho hành động liên tục; bản DreamerV3 arXiv v2 dùng REINFORCE. Đừng lấy cách của đời này gán cho đời kia.
- $\lambda$-return cần tín hiệu kết thúc đúng và giá trị cuối đoạn. Symlog, two-hot và chuẩn hóa return giải ba vấn đề khác nhau.
- Lab trong bài là bản rút gọn để học cơ chế. Muốn biết nó có học được không, hãy đo return thật và ghi cả chi phí.
[[/]]

[[50 reflist]]
[[/]]

[[51 quiz]]
.qs
Q: Khi cập nhật actor kiểu DreamerV1, đóng băng trọng số world model khác với bọc cả phần tưởng tượng trong `no_grad` ở chỗ nào?
A) Không khác, actor nhận cùng một gradient
B) Đóng băng làm mô hình không nhận được hành động nữa
C) Chỉ critic mới cần đồ thị tính toán
*D) Đóng băng vẫn cho gradient đi xuyên qua mô hình về actor, còn `no_grad` cắt đứt đường đó
E: Với $z=wa$, giữ $w$ cố định thì đạo hàm theo $a$ vẫn là $w\,L'(z)$. Khi không ghi đồ thị, đạo hàm theo $a$ không còn để tính.

Q: Lúc agent đang tương tác với thế giới thật, RSSM có dùng posterior không?
A) Có, và khi tưởng tượng nó cũng được xem ảnh tương lai
B) Prior và posterior nhìn cùng thông tin nên dùng cái nào cũng vậy
*C) Có, để chỉnh trạng thái theo quan sát mới; chỉ lúc tưởng tượng mới dùng prior
D) Không, posterior chỉ dành cho huấn luyện
E: Ngoài đời có quan sát thật thì phải dùng. Trong tưởng tượng chưa có quan sát nào ở tương lai, nên chỉ còn prior.

Q: Câu nào đúng về symlog?
A) Chỉ cần nó là học được mọi bài toán
*B) Nó đổi ngược được và có độ dốc $1$ tại $0$, nhưng trung bình sau khi biến đổi thì không đổi ngược về trung bình gốc
C) Lấy trung bình trong không gian symlog rồi đổi ngược luôn ra trung bình gốc
D) Nó biến mọi reward thành cùng một hằng số
E: Với $0$ và $8$, lấy trung bình trong không gian symlog rồi đổi ngược cho $2$, còn trung bình gốc là $4$. Phép biến đổi phi tuyến không đổi chỗ được với phép lấy trung bình.

Q: Hai thành phần $h$ và $z$ của RSSM là gì?
*A) $h$ là bộ nhớ tất định, $z$ là phần ngẫu nhiên; chúng có đủ thông tin hay không thì phải kiểm tra
B) Hai vector luôn chứa trọn trạng thái thật của môi trường
C) $h$ chỉ có khi giải mã ảnh, $z$ chỉ có khi dùng MCTS
D) $z$ là trạng thái thật do môi trường cung cấp
E: $h$ tóm tắt quá khứ bằng mạng hồi quy, $z$ biểu diễn những khả năng khác nhau. Cả hai đều học được, nên đều có thể bỏ sót.

Q: PlaNet và Dreamer chọn hành động khác nhau thế nào?
A) PlaNet không dùng mô hình, Dreamer không dùng hành động
B) Cả hai chạy CEM trước mỗi hành động
C) Dreamer không dùng dữ liệu thật
*D) PlaNet tìm kiếm bằng MPC trong latent ở mỗi bước, Dreamer luyện sẵn một actor bằng tưởng tượng
E: Mô hình bên dưới giống nhau về ý tưởng. PlaNet trả chi phí tìm kiếm lúc hành động, Dreamer trả chi phí ấy từ trước, lúc huấn luyện.

Q: DreamerV3 dùng một cấu hình cho hơn 150 nhiệm vụ. Bạn nên hiểu kết quả này thế nào?
A) Có thể gọi lab Gauss trong bài là bản tái lập kết quả trên Nature
B) Symlog đã xóa hết sai số của mô hình
*C) Đó là độ bền đo được trên các nhiệm vụ của bài báo; miền mới thì vẫn phải thử
D) Đó là một định lý, môi trường nào cũng đạt tối ưu
E: Đây là kết quả thực nghiệm rất rộng, và vẫn là thực nghiệm. Nó cho một điểm khởi đầu tốt chứ không thay được phép đo trên bài toán của bạn.

Q: Hai mẫu có KL là $0{,}2$ và $2$, mức sàn là $1$. Đặt sàn từng mẫu rồi lấy trung bình, và lấy trung bình rồi mới đặt sàn, lần lượt cho gì?
A) Cả hai đều bằng $2$
*B) $1{,}5$ và $1{,}1$, gradient cũng khác nhau
C) $1{,}1$ và $1{,}5$, gradient giống nhau
D) Cả hai đều bằng $0$
E: Cách đầu là $(1+2)/2$, và mẫu $0{,}2$ không bị kéo. Cách sau là $\max(1;\ 1{,}1)$, nên cả hai mẫu cùng nhận gradient.

Q: Trong bản DreamerV3 arXiv v2, actor được cập nhật bằng cách nào?
*A) REINFORCE, cho cả hành động rời rạc và liên tục
B) Tái tham số hóa Gauss cho mọi loại hành động
C) Không có actor, chỉ dùng CEM
D) Một công thức cải thiện policy chính xác, không cần lấy mẫu
E: Truyền đạo hàm của return xuyên qua mô hình là nét riêng của DreamerV1 với hành động liên tục. Thấy mô hình khả vi chưa đủ để đoán actor học theo cách đó.

Q: Reward $[1,2]$, giá trị kế tiếp $[0{,}5;\ 1]$, chiết khấu $[0{,}9;\ 0{,}9]$, $\lambda=0{,}5$. $G_0$ bằng bao nhiêu?
A) $3{,}0$
B) $1{,}45$
C) $0$
*D) $2{,}53$
E: Đi từ cuối: $G_1=2+0{,}9\times1=2{,}9$. Rồi $G_0=1+0{,}9\times(0{,}25+1{,}45)=2{,}53$. Giá trị $1{,}45$ chỉ là một nửa của $G_1$.

Q: Với các mốc $[0,1,2]$, two-hot của số $1{,}25$ là gì?
A) $[0{,}5;\ 0;\ 0{,}5]$
B) $[1;\ 0;\ 0]$
*C) $[0;\ 0{,}75;\ 0{,}25]$
D) $[0;\ 1;\ 0]$
E: $1{,}25$ cách mốc $1$ một phần tư đoạn, nên mốc $1$ giữ ba phần tư trọng số. Làm tròn thành $[0;\ 1;\ 0]$ sẽ đọc lại được $1$, mất phần lẻ.

[[/]]
