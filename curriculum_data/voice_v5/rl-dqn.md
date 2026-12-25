@lesson rl-dqn | R9 | Deep Value Learning: Function Approximation, DQN & Double DQN
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.p.mathdeep.h3.p.p.code.reflist.h3.p.p.p.p.p.h3.p.p.h3.p.h3.p.code.summary.quiz
@title
Khi bảng Q không đủ chỗ: DQN và Double DQN
@short
DQN, replay và Double DQN
@lede
Một trò chơi điện tử có nhiều màn hình khác nhau hơn mọi bảng bạn có thể lưu. Thay bảng bằng một mạng nơ-ron thì đủ chỗ, nhưng sửa một ô giờ làm rung cả những ô bạn chưa hề đụng tới.
@studio
- Hãy giải thích cho một người đã hiểu bảng Q vì sao dùng chung tham số, cộng với bootstrap và dữ liệu off-policy, có thể làm Q lớn mãi. Lấy một bài toán hai trạng thái làm ví dụ.
- Tự suy hệ số $0{,}68$ trong ví dụ hai trạng thái, dù mọi giá trị thật đều bằng 0. Mỗi con số trong phép tính lấy từ đâu, và giả định nào bị đổi thì dấu của nó đổi theo?
- Bạn sắp chạy DQN trên một trò chơi nhỏ. Lập một danh sách kiểm tra: buffer lưu gì, mục tiêu tính bằng mạng nào, gradient đi qua đâu, đánh giá ra sao. Kết quả trên bài toán nhỏ cho phép bạn nói gì về Atari, và không cho phép nói gì?
@body

[[0 meaning]]
.why Bảng Q ở R8 có một điều dễ chịu: mỗi ô độc lập, sửa ô này không đụng ô kia. Thay bảng bằng một mạng nơ-ron thì mọi ô dùng chung tham số, và sự yên ổn ấy mất đi. Bài này xem điều gì có thể hỏng, DQN chống đỡ bằng những cách nào, và vì sao những cách đó vẫn chưa phải là một bảo đảm.
.learn
- Viết đúng mục tiêu của DQN và Double DQN, biết gradient được đi qua đâu và phải dừng ở đâu.
- Giải thích replay buffer và target network, mỗi thứ chữa một bệnh khác nhau.
- Hiểu vì sao phép $\max$ hay làm Q bị thổi phồng, và Double DQN giảm chuyện đó tới mức nào.
- Tính tay một ví dụ hai trạng thái trong đó Q cứ lớn mãi dù mọi giá trị thật bằng 0.
.pre R7 về bootstrap và semi-gradient; R8 về mục tiêu của Q-learning; backprop và huấn luyện bằng minibatch (N2).
.next O1 và O5 nói về Q đoán bừa ở nơi không có dữ liệu và chuyện phân kỳ; R11 có TD3 với hai critic.
[[/]]

## R9.1 | Sửa một chỗ, rung cả mạng

Với bảng Q, cập nhật $Q(s,a)$ chỉ đổi đúng một ô. Với mạng $Q_\theta$, bạn đổi $\theta$, mà $\theta$ thì dùng chung cho mọi trạng thái. Đó vừa là lợi thế vừa là rắc rối. Lợi thế: học ở màn hình này giúp đoán được màn hình tương tự. Rắc rối: mục tiêu $r+\gamma\max_{a'}Q_\theta(s',a')$ cũng tính từ chính mạng ấy. Bạn sửa dự đoán ở $s$, dự đoán ở $s'$ nhúc nhích theo, và mục tiêu vừa đuổi theo lại dời chỗ.

Ba thứ gặp nhau dễ làm vòng lặp này mất ổn định: hàm xấp xỉ (các trạng thái dùng chung tham số), bootstrap (mục tiêu lấy từ lời đoán của chính mình, như TD ở R7), và dữ liệu off-policy (do một cách chơi khác tạo ra, như ở R8). Người ta gọi bộ ba ấy là **deadly triad**. Cái tên nghe đáng sợ, nhưng nó chỉ nói rằng *có thể* hỏng. Nhiều lần chạy có đủ cả ba vẫn học tốt; R9.6 cho bạn xem một trường hợp hỏng thật.

DQN xử lý chuyện mục tiêu dời chỗ bằng cách tính mục tiêu từ một bản sao cũ của mạng.

[[4 mathdeep]]
% công thức (giữ nguyên): y=r+\gamma(1-d)\max_aQ_{\bar\theta}(s\prime,a),\qquad L(\theta)=\mathbb{E}_{D}\left[(Q_\theta(s,a)-\operatorname{sg}(y))^2\right]
.name DQN: giữ mục tiêu đứng yên khi bước
.whole $\bar\theta$ là tham số của target network, một bản sao được cập nhật chậm. $d$ bằng 1 khi ván kết thúc thật, lúc đó không cộng phần tương lai. Ký hiệu $\operatorname{sg}$ (stop-gradient) nghĩa là coi $y$ như một con số cho sẵn, không cho gradient đi ngược qua nó. $D$ là replay buffer. Nhiều bản cài đặt thay bình phương bằng Huber loss để vài TD error quá lớn không kéo cả mạng đi.
.intuition Tập bắn với một tấm bia lúc nào cũng nhúc nhích theo tay mình thì rất khó. Target network giữ bia đứng yên một lúc. Bia vẫn có thể đặt sai chỗ: nó đứng yên chứ không phải là đáp án.
.origin Mục tiêu Q-learning ở R8, viết thành một loss cho mạng. Việc chặn gradient vốn đã có trong TD: R7.6 gọi nó là semi-gradient. Cái mới là tính $\max$ bằng bản sao cũ. Lab trong bài kiểm tra phần tính mục tiêu bằng số.
[[/]]

[[5 anim]]
% scene=ood id=anim-rl-dqn-1
.lens Phép $\max$ thích chỗ nào được đoán cao, kể cả khi nó cao chỉ vì đoán sai. Để ý xem policy leo về phía nào.
[[/]]

[[6 conceptlab]]
% model=doubleq id=rl-dqn-lab-1
.lens Đặt cho hai mạng thích hai hành động khác nhau. Ai được quyền chọn, và ai được quyền chấm điểm?
[[/]]

## R9.2 | Hai mẹo, hai căn bệnh

Replay buffer và target network thường được nhắc cùng nhau nên dễ bị coi là một. Thật ra chúng chữa hai bệnh khác nhau.

**Replay buffer** lưu các bước đi cũ và lấy ngẫu nhiên một minibatch để học. Nhờ vậy mỗi lần tương tác được dùng nhiều lần, và các mẫu trong batch bớt dính nhau hơn so với những bước liền kề. Có cái giá đi kèm: buffer chứa dữ liệu của các policy *cũ*, nên phân phối của nó không giống policy hiện tại, và hành động nào chưa ai thử thì buffer cũng không có. Biến thể prioritized replay ưu tiên lấy những mẫu có lỗi lớn; làm vậy là đổi phân phối lấy mẫu, nên cần importance weight để bù, đúng ý của F1.6: mẫu nào bị lấy nhiều hơn phần của nó thì tính nhẹ đi.

**Target network** chữa chuyện mục tiêu chạy theo mạng. Bạn có thể chép nguyên $\theta$ sang $\bar\theta$ sau mỗi $K$ bước, hoặc trộn dần $\bar\theta\leftarrow(1-\tau)\bar\theta+\tau\theta$ với $\tau$ nhỏ. Để ý khi chép siêu tham số từ nơi khác: có tài liệu viết $\rho$ cho phần *giữ lại* của mạng cũ, tức là $\rho=1-\tau$. Nhầm hai cái thì "cập nhật chậm" thành "chép gần như nguyên".

Còn một bệnh thứ ba mà cả hai mẹo chưa chữa. Lấy $\max$ của nhiều con số có nhiễu thì hay trúng con số đang được nhiễu đẩy lên. Thử với hai hành động có giá trị thật đều bằng 0, mỗi ước lượng lệch $+1$ hoặc $-1$ với khả năng ngang nhau. Từng ước lượng đúng về trung bình, nhưng số lớn hơn trong hai số bằng $1$ ở ba phần tư trường hợp và chỉ bằng $-1$ khi cả hai cùng xui, nên trung bình của nó là $0{,}75-0{,}25=0{,}5$. Mục tiêu bị thổi phồng dù không ai cố ý. Double DQN chữa bằng cách giao hai việc, chọn và chấm, cho hai mạng.

[[10 mathdeep]]
% công thức (giữ nguyên): a^*=\arg\max_a Q_\theta(s\prime,a),\qquad y_{\rm DDQN}=r+\gamma(1-d)Q_{\bar\theta}(s\prime,a^*)
.name Double DQN: người chọn khác người chấm
.whole Mạng đang học (online network) chọn hành động nào trông tốt nhất ở $s'$. Target network chấm điểm hành động đó. DQN gốc thì để target network làm cả hai việc.
.intuition Nếu một người vừa chọn vừa chấm, họ sẽ chọn đúng thứ mình đang chấm nhầm lên cao. Có người thứ hai chấm thì lỗi ấy ít khi trùng nhau. Nhưng target network là bản sao cũ của mạng online, nên hai "người" này vẫn sai giống nhau phần nào. Q vẫn có thể quá cao, và cũng có thể thành quá thấp.
.origin Ý tưởng Double Q-learning áp vào DQN (van Hasselt và cộng sự, nguồn ở cuối bài). Lab kiểm tra lại các con số.
[[/]]

:::far Phép chọn nào cũng dính căn bệnh này
Đem nhiều mô hình ngang sức ra đo, công bố điểm của mô hình cao nhất, bạn sẽ công bố một con số quá đẹp. [SY2](lesson:sy-selection-validity) gọi đó là lời nguyền của người thắng, và cách chữa cũng là cách của Double DQN: chọn bằng lần đo thứ nhất, rồi báo cáo điểm ở một lần đo khác. Lần đo sau càng độc lập với lần trước thì càng sạch. Target network là bản sao cũ của chính mạng online, nên nó là một người chấm chỉ độc lập nửa vời.
:::

## R9.3 | Kiểm tra trên giấy trước khi chạy Atari

Chạy Atari tốn nhiều giờ, còn lỗi tính mục tiêu thì bắt được trong một phút. Lấy Q ở $s'$ của mạng online là $[5,4]$, của target network là $[1,3]$, với $r=0$ và $\gamma=0{,}9$. DQN lấy số lớn nhất của target network: $0{,}9\times3=2{,}7$. Double DQN để mạng online chọn hành động đầu, rồi hỏi target network điểm của nó: $0{,}9\times1=0{,}9$. Nếu ván kết thúc ở đây thì cả hai phải trả về đúng reward, không hơn không kém.

Bốn chỗ đáng viết unit test: batch có lẫn hàng kết thúc và hàng chưa kết thúc; `argmax` lấy theo hành động trong từng hàng chứ không theo cả batch; chỉ số lấy đúng Q của hành động đã chọn; và gradient qua mục tiêu bằng 0.

Khi đã chạy thật, đừng nhìn một seed có điểm cao, cũng đừng nhìn TD loss thấp rồi yên tâm. Hãy theo dõi điểm của những lần chơi đánh giá riêng, độ lớn của Q, TD error và độ lớn gradient, và giữ dữ liệu đánh giá tách khỏi buffer. Lab dưới đây chỉ kiểm tra phần tính mục tiêu.

[[14 code]]
.title Lab R9 · Mục tiêu của DQN và Double DQN
.prompt Batch có hai hàng, hàng thứ hai là bước cuối ván với reward 7. Tính tay cả bốn mục tiêu trước khi chạy. Sau đó đổi `online_next` sao cho mạng online thích hành động kia, giữ nguyên `target_next`: mục tiêu của thuật toán nào thay đổi?
.explain DQN cho $[2{,}7;\,7]$, Double DQN cho $[0{,}9;\,7]$. Hàng cuối ván bằng nhau vì không còn tương lai để chấm. Đoạn sau trộn target network với $\tau=0{,}1$, từ $2$ thành $2{,}2$. Mã không huấn luyện mạng nào, nên nó chỉ nói rằng công thức đã được viết đúng.
[[/]]

[[15 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R9.4 | Một bước gradient, tính bằng tay

Ta đi hết một bước học để thấy stop-gradient làm gì. Mạng online đang đoán $Q(s,a)=0{,}5$, và mục tiêu DQN ở trên là $2{,}7$. Với loss nửa bình phương:

$$\tfrac12(0{,}5-2{,}7)^2=2{,}42$$

Đạo hàm theo dự đoán là $0{,}5-2{,}7=-2{,}2$. Đi một bước với $\alpha=0{,}1$, dự đoán tăng từ $0{,}5$ lên $0{,}72$. Nếu mã của bạn dùng bình phương không chia hai, đạo hàm gấp đôi. Learning rate có thể bù lại, nhưng khi so phép tính tay với mã thì phải cùng một quy ước.

Cũng dự đoán $0{,}5$ ấy, mục tiêu Double DQN là $0{,}9$ nên đạo hàm chỉ còn $-0{,}4$. Lực kéo nhỏ hơn hẳn, nhưng đừng đọc thành "Double DQN gần sự thật hơn". Ở một bước đi riêng lẻ, không ai biết bên nào gần hơn. Nó chỉ làm yếu một nguyên nhân cụ thể gây thổi phồng.

Có hai lỗi mã hay gặp. Lỗi thứ nhất là tính mục tiêu bằng mạng online mà quên `detach`. Khi đó gradient sửa cả dự đoán lẫn nhãn, và mạng có thể giảm loss bằng cách kéo nhãn về phía mình. Đây là phép hạ gradient thật của Bellman error mà R7.6 đã tính, khi ấy bước đi chỉ còn bằng một phần mười. Lỗi thứ hai là lấy `argmax` sai trục, thành ra chọn hành động tốt nhất của cả batch. Ngoài ra, nếu buffer có ván bị cắt vì hết giờ, hãy lưu quan sát cuối trước reset, đúng như R7 đã dặn.

Có lúc bạn sẽ thấy Q tăng đều không dừng mà TD loss vẫn nhỏ. Đó là vì dự đoán và mục tiêu cùng trôi lên với nhau. TD loss đo xem mạng có *tự nhất quán* không, nó không đo xem mạng có đúng không. Cách phát hiện là so với một thước đo bên ngoài. Trên một MDP nhỏ, bạn có nghiệm chính xác. Trên môi trường lớn, hãy cố định policy, reset về đúng những trạng thái muốn kiểm tra, chơi tới hết ván rồi so return thật với Q, cùng $\gamma$ và cùng cách tính reward cuối ván. Nếu không reset về trạng thái ấy được thì con số bạn có chỉ là một chỉ báo gián tiếp, và nên ghi rõ như vậy.

Khi thử bỏ từng mẹo để xem nó giúp gì (ablation), nhớ giữ nguyên cách lấy mẫu và số bước cập nhật. Nếu không, bạn đang so hai thứ khác nhau.

## R9.5 | Sai vì bootstrap, hay sai vì lấy max?

Khi Q cao bất thường, phép $\max$ là nghi phạm đầu tiên. Ta tách riêng phần lỗi của nó bằng một ví dụ khác, lần này target network rất lạc quan ở một hành động. Mạng online cho $[3;\,2]$, target network cho $[1;\,4]$, reward $1$, $\gamma=0{,}9$. DQN lấy $4$ và được $1+0{,}9\times4=4{,}6$. Double DQN chọn hành động đầu theo mạng online, target network chấm nó $1$, nên mục tiêu là $1{,}9$. Khoảng cách $2{,}7$ hoàn toàn do ai được quyền chọn. Ván kết thúc thật thì cả hai cùng là $1$.

Trước khi đổ lỗi cho phép $\max$, hãy loại trừ một nguyên nhân tầm thường hơn. Nếu môi trường tự động reset và bạn lỡ lưu quan sát đầu của ván mới làm $s'$, mục tiêu cũng sai, mà Double DQN không giúp gì được, vì trạng thái đã sai từ đầu.

Sau cùng, nhớ rằng buffer là dữ liệu của nhiều policy cũ trộn lại. Hãy xem buffer có phủ những hành động policy hiện tại thích không, và target network được đồng bộ bao lâu một lần. TD error thấp trên chính buffer ấy chưa cho biết policy greedy chơi hay. [R14](lesson:rl-evaluation) tách riêng ba thứ: dữ liệu do ai tạo, đang chấm policy nào, và chấm bằng thước nào.

## R9.6 | Một ví dụ mà Q cứ lớn mãi

Hai mục vừa rồi nói về mục tiêu tính sai. Deadly triad đáng ngại hơn, vì nó có thể hỏng khi từng con số đều được tính đúng. Ta xem nó hỏng thật, chỉ với hai trạng thái và một tham số. Đặt $V_w(s_0)=w$ và $V_w(s_1)=2w$: hai trạng thái dùng chung $w$. Reward luôn bằng 0, nên giá trị thật của cả hai là 0, và đáp án đúng là $w=0$. Lấy $\gamma=0{,}9$.

Policy cần chấm luôn chọn "tiến", đưa về $s_1$. Policy thu dữ liệu chọn "tiến" với xác suất $0{,}1$ và "quay về $s_0$" với xác suất $0{,}9$, ở cả hai trạng thái. Vậy về lâu dài, dữ liệu có $0{,}9$ là $s_0$ và $0{,}1$ là $s_1$. Ta sửa lệch đàng hoàng bằng tỉ số hành động $\pi/\mu$ như PPO ở R8.4: "tiến" có trọng số $1/0{,}1=10$, "quay về" có trọng số $0$. Cú "tiến" xuất hiện một phần mười số lần mà được tính gấp mười, nên lấy trung bình xong, ở mỗi trạng thái chỉ còn cú "tiến" với trọng số đúng bằng 1.

Cộng cập nhật TD trung bình của hai trạng thái, mỗi phần gồm tần suất nhân đặc trưng nhân TD error:

$$\alpha\big[\,0{,}9\times1\times(0{,}9\times2-1)+0{,}1\times2\times(0{,}9\times2-2)\,\big]\,w=0{,}68\,\alpha\, w$$

Phần đầu là $0{,}72$, phần sau là $-0{,}04$. Trạng thái $s_0$ nhìn sang $s_1$ thấy giá trị gần gấp đôi mình nên kéo $w$ lên. Vì dùng chung $w$, $s_1$ cũng lên theo, và $s_0$ lại thấy mình thấp. Lẽ ra $s_1$ phải ghìm lại, nhưng dữ liệu hiếm khi ghé nó. Sau mỗi bước trung bình, $w$ nhân với $1+0{,}68\alpha>1$: xuất phát từ bất kỳ $w\neq0$ nào, nó cũng đi xa dần khỏi đáp án đúng.

:::slow Thử với $w=1$ và mười lần ghé
Lúc này $s_0$ đang đoán $1$, $s_1$ đang đoán $2$. Mục tiêu ở cả hai nơi đều là $0{,}9\times2=1{,}8$, vì cú "tiến" luôn đưa về $s_1$.

Tại $s_0$, sai số là $1{,}8-1=+0{,}8$, đòi tăng $w$. Tại $s_1$, sai số là $1{,}8-2=-0{,}2$, nhân đặc trưng $2$ thành $-0{,}4$, đòi giảm. Mười lần ghé có chín lần ở $s_0$, một lần ở $s_1$: chín lực $0{,}8$ kéo lên, một lực $0{,}4$ kéo xuống, còn lại $7{,}2-0{,}4=6{,}8$. Chia cho mười lần ghé, ta gặp lại $0{,}68$.
:::

Điểm đáng nhớ là tỉ số hành động đã hoàn toàn đúng. Thứ chưa được sửa là *tần suất ghé trạng thái*. Ví dụ này tính cho cập nhật trung bình của một mô hình tuyến tính tự dựng; nó không phải một lần chạy DQN, cũng không phải ví dụ bảy trạng thái của Baird.

## R9.7 | Target network giúp ổn định, nhưng không hứa hẹn

Nếu thủ phạm là tần suất ghé, sửa tần suất ấy thì ví dụ phải hết hỏng. Cho dữ liệu đến từ chính policy cần chấm. Policy ấy luôn chọn "tiến" nên về lâu dài luôn ở $s_1$, và hệ số thành $2\times(0{,}9\times2-2)=-0{,}4$. Dấu âm, và $w$ co về 0. Cùng đặc trưng, cùng $\gamma$, chỉ khác tần suất ghé trạng thái mà kết cục ngược hẳn.

Target network, replay và Huber loss đều làm thay đổi cách $w$ di chuyển, và thực tế thường giúp ổn định hơn. Nhưng không cái nào tự động xóa được deadly triad trong mọi bài toán; muốn biết chúng có tác dụng ở bài của bạn thì phải phân tích hoặc đo. Dấu hiệu nên theo dõi là độ lớn của Q và điểm chơi thật, vì như ta đã thấy, một mạng có thể rất nhất quán với chính nó mà vẫn sai.

[[29 code]]
.title Hai trạng thái, một tham số: Q cứ lớn mãi
.prompt Trước khi chạy, tự tính đóng góp của $s_0$ và của $s_1$ vào hệ số. Rồi thử tìm: nếu dữ liệu ghé $s_1$ thường xuyên hơn, tới tần suất nào thì hệ số đổi dấu?
.explain Mã in ra hệ số $0{,}68$; một bước với $\alpha=0{,}1$ đưa $w$ từ $1$ lên $1{,}068$; còn hệ số khi dữ liệu nằm trọn ở $s_1$ là $-0{,}4$. Đây là phép tính trên cập nhật trung bình. Từng quỹ đạo ngẫu nhiên, hay thuật toán có thêm target network, sẽ đi theo đường khác.
[[/]]

[[30 summary]]
.items
- Replay dùng lại dữ liệu cũ và làm mẫu bớt dính nhau; target network giữ mục tiêu đứng yên một lúc. Hai mẹo chữa hai bệnh.
- Double DQN để mạng online chọn hành động và target network chấm điểm, nhờ đó giảm bớt chuyện Q bị thổi phồng.
- TD loss thấp chỉ nói mạng tự nhất quán. Muốn biết nó đúng, hãy so với return của những lần chơi riêng.
- Sửa đúng tỉ số hành động vẫn chưa đủ: khi các trạng thái dùng chung tham số và tần suất ghé bị lệch, cập nhật TD có thể đi xa mãi.
[[/]]

[[31 quiz]]
.qs
Q: Trong Double DQN, mạng nào chọn hành động tốt nhất ở $s'$?
*A) Mạng online, tức mạng đang học
B) Target network
C) Reward model
D) Không mạng nào, vì thuật toán không dùng $\arg\max$
E: Mạng online chọn, target network chấm điểm hành động vừa được chọn. Tách hai việc ra thì một lỗi đoán cao ít khi được hưởng lợi hai lần.

Q: "Stop-gradient qua $y$" nghĩa là gì?
A) Không cập nhật mạng online
*B) Không cho gradient của loss đi ngược qua phần tính mục tiêu
C) Không dùng replay buffer
D) Đặt $\gamma=0$
E: Loss vẫn sửa $Q_\theta(s,a)$. Riêng $y$ được coi như một nhãn cho sẵn ở bước này, để mạng không giảm loss bằng cách kéo nhãn về phía mình.

Q: Deadly triad nói điều gì?
A) Thuật toán nào có replay cũng phân kỳ
B) Target network cho đáp án đúng
*C) Hàm xấp xỉ, bootstrap và dữ liệu off-policy đi cùng nhau thì có thể mất ổn định
D) Cần ba mạng mới học được
E: Đó là lời cảnh báo về khả năng, không phải số phận của mọi lần chạy. Bộ ba có gây hỏng hay không còn tùy đặc trưng và tần suất ghé trạng thái.

Q: Trong ví dụ hai trạng thái, cập nhật trung bình là $0{,}68\,\alpha\, w$ với $\alpha>0$, còn mọi giá trị thật bằng 0. Bắt đầu từ $w\ne0$ thì sao?
*A) $w$ lớn dần về độ lớn, vì mỗi bước nhân với $1+0{,}68\alpha>1$
B) $w$ về 0, vì đã nhân đúng tỉ số hành động
C) $w$ về 0, vì reward bằng 0
D) $w$ về 0, vì đặc trưng là tuyến tính
E: Tỉ số hành động sửa được xác suất chọn "tiến", nhưng dữ liệu vẫn ghé $s_1$ quá ít, nơi duy nhất ghìm $w$ lại.

Q: Kết quả của ví dụ hai trạng thái ấy cho phép ta nói gì?
A) DQN sẽ phân kỳ khi chạy Atari
*B) Có một trường hợp tính được tay mà cập nhật TD off-policy trung bình đi xa mãi
C) Ví dụ bảy trạng thái của Baird đã được tái lập
D) Cứ $\gamma=0{,}9$ là mất ổn định
E: Một ví dụ nhỏ đủ để bác bỏ câu "luôn ổn định". Nó không cho biết một mạng lớn trên một trò chơi cụ thể sẽ ra sao.
[[/]]
