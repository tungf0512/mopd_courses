@lesson orl-intro | O1 | Offline RL & Extrapolation Error
@sig frameworkmap.meaning.p.key.h3.p.p.warn.viz.h3.cards2.p.h3.p.h3.p.code.h3.p.h3.cards2.p.h3.p.p.h3.p.p.p.anim.conceptlab.h3.p.p.h3.p.p.conceptlab.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Offline RL: học từ dữ liệu đã đóng băng
@short
Offline RL và lỗi ngoại suy
@lede
Một bệnh viện có mười năm hồ sơ điều trị và không ai cho phép bạn thử thuốc lên bệnh nhân. Liệu có học được một cách điều trị tốt hơn chỉ từ đống hồ sơ ấy? Đây là bài toán của offline RL, và cái bẫy lớn nhất của nó nằm ở những việc chưa ai từng làm.
@studio
- Giải thích cho một người bạn vì sao một thuật toán có thể off-policy mà vẫn không offline. Sau đó kể ví dụ hai thế giới cùng khớp một bộ dữ liệu.
- Tự tính hai target $1$ và $10$ khi episode dừng vì hai lý do khác nhau. Rồi phân biệt "hội tụ tới một số sai" với "phân kỳ".
- Lập một phiếu mô tả bộ dữ liệu cho bài toán của bạn: episode được tách ra sao, hành vi cũ có dùng thông tin nào không được lưu lại, và bạn đã dùng dữ liệu nào để chọn checkpoint.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Các bài RL trước đều cho phép agent thử, sai, rồi thử lại. Ở nhiều nơi điều đó quá đắt hoặc quá nguy hiểm, và bạn chỉ có một kho dữ liệu cũ. Bài này cho bạn thấy điều gì hỏng khi bỏ đi quyền "thử lại", và hỏng ở đúng bước nào của thuật toán.
.learn
- Nói rõ được thế nào là offline, và vì sao nó khác với off-policy.
- Chỉ ra một câu hỏi mà bộ dữ liệu không thể trả lời, bằng hai thế giới cùng khớp dữ liệu.
- Đọc ranh giới episode và biết khi nào được bootstrap, khi nào không.
- Phân biệt ba chuyện hay bị gộp làm một: ngoại suy sai, hội tụ tới số sai, và cập nhật phân kỳ.
.pre R2 về $Q$ và Bellman; R9 về $Q$ bằng mạng nơ-ron và phép $\max$ hay thổi phồng; R14 về cách chấm một policy từ dữ liệu cũ; R12 về trạng thái chỉ thấy một phần.
.next O2–O9 đi vào từng cách chữa; DP4 gặp lại lỗ hổng dữ liệu trong DPO.
[[/]]

Trong offline RL, dữ liệu đã được thu xong từ trước. Nó có thể đến từ một policy, hoặc từ nhiều policy khác nhau trộn lại, và ta gọi chung nguồn ấy là behavior policy. Nhiệm vụ của bạn là học ra một policy có return càng cao càng tốt mà không được tương tác thêm một lần nào để huấn luyện.

Thoạt nghe, điều tốt nhất có thể mong là bắt chước người đã tạo ra dữ liệu. Nhưng đôi khi ta làm được hơn thế, và đó là lý do lĩnh vực này đáng học.

:::key Lời hứa và cái bẫy
Giả sử trong dữ liệu có người đi từ A tới B rất khéo, và một người khác đi từ B tới C rất khéo, nhưng chưa ai đi trọn A tới C. Quy hoạch động, tức các phép cập nhật Bellman ở R6, có thể **ghép** (stitch) hai đoạn ấy lại qua trạng thái chung B, cho ra một đường đi tốt hơn mọi đường từng được ghi. Đó là lời hứa. Nó chỉ thành sự thật khi dữ liệu phủ đủ những chỗ cần ghép. Cái bẫy là ở những chỗ dữ liệu không phủ, thuật toán vẫn đưa ra một con số, và con số ấy trông tự tin y như những con số khác.
:::

## O1.1 | Chỗ dữ liệu im lặng, mạng Q vẫn trả lời

Hãy nhớ lại cách ta cập nhật $Q$ ở bài R2. Target là $r+\gamma\,Q(s',a')$, trong đó $a'=\pi(s')$ là hành động do policy **mới** chọn. Chính chữ "mới" gây chuyện: policy mới có thể chọn một hành động mà ở trạng thái $s'$ chưa ai từng thử. Cặp $(s',a')$ khi ấy nằm ngoài phân phối dữ liệu, gọi tắt là **OOD** (out-of-distribution). Mạng $Q$ không từ chối trả lời. Nó ngoại suy, tức là đoán dựa trên những điểm lân cận, và có thể đoán sai bao nhiêu cũng được.

Mạng đoán sai cả hai phía, chỗ cao chỗ thấp. Nhưng policy luôn tìm hành động có $Q$ cao nhất, nên nó nhặt đúng những chỗ bị đoán **quá cao**. Giá trị ảo đó đi vào target, rồi qua Bellman lan ngược về những cặp có thật trong dữ liệu. Người ta gọi đây là extrapolation error, lỗi ngoại suy.

:::slow Đoán sai đều hai phía, sao lại thành quá cao?
Ba hành động có giá trị thật đều bằng $0$. Mạng đoán lệch $+2$, $0$ và $-2$, trung bình các lỗi vừa đúng bằng $0$. Policy chọn hành động có điểm cao nhất, và con số nó mang vào target là $+2$. Phép chọn đã vứt hai lời đoán kia đi, nên lỗi không còn gì để bù trừ.
:::

Bạn đã gặp căn bệnh này của phép $\max$ ở [R9](lesson:rl-dqn), nơi Double DQN tách người chọn khỏi người chấm để giảm bớt. Khác biệt ở đây là đường thoát. Khi học online, agent sẽ thử hành động ấy, nhận điểm thấp và vỡ mộng. Khi học offline, chẳng có trải nghiệm mới nào để vỡ mộng cả.

:::warn Vậy cứ chạy DQN hay SAC trên dữ liệu cố định thì chắc chắn hỏng?
Không chắc. DQN, TD3 hay SAC có chạy tốt không còn tùy dữ liệu phủ rộng tới đâu, mạng tổng quát hóa thế nào và quy tắc cập nhật ra sao. Ngược lại, học online cũng không tự động sửa mọi lỗi, vì agent vẫn phải thật sự ghé qua chỗ sai. Điều chắc chắn chỉ là: khi học offline, bạn mất đi cơ chế chủ động đi lấy thêm bằng chứng.
:::

[[8 viz]]
% id=ood
[[/]]

## O1.2 | Ba cách không để bị lừa

Nếu tai họa bắt đầu từ việc hỏi $Q$ ở chỗ lạ rồi tin câu trả lời, ta có ba chỗ để can thiệp: giữ policy đừng đi tới chỗ lạ, dạy $Q$ khiêm tốn ở chỗ lạ, hoặc đừng hỏi nữa.

[[10 cards2]]
.cards
- Giữ policy ở gần dữ liệu :: BC, TD3+BC, BCQ và BEAR đi theo hướng này, mỗi phương pháp buộc theo một kiểu. O2 và O7 sẽ tách hai kiểu buộc hay bị lẫn: phạt mềm theo mật độ và giới hạn cứng theo support.
- Dạy critic thận trọng :: CQL sửa loss của critic để ép giá trị ở hành động lạ xuống. Nó có định lý về cận dưới của giá trị kỳ vọng, kèm những điều kiện mà O3 sẽ đọc kỹ.
- Chỉ hỏi trong dữ liệu :: IQL học giá trị mà không bao giờ hỏi critic về hành động do policy tự lấy mẫu. Tuy vậy khi đem dùng, policy vẫn có thể sinh ra hành động lạ. Xem O4.
[[/]]

Các bài sau đó mở rộng bức tranh: O5 nhìn vào lúc cập nhật mất ổn định, O6 cân lại dữ liệu, O8 học một mô hình của môi trường, O9 biến bài toán thành học có giám sát với điều kiện là kết quả mong muốn. Bạn cũng sẽ gặp D4RL nhiều lần, một bộ benchmark có vai trò lịch sử lớn trong lĩnh vực này. Khi đọc kết quả trên D4RL, hãy để ý phiên bản dữ liệu, phiên bản môi trường và cách đánh giá.

## O1.3 | Phát biểu bài toán cho chặt

Ta viết lại câu chuyện trên bằng ký hiệu. Cho bộ dữ liệu $\mathcal{D}=\{(s,a,r,s')\}$ do một hay nhiều **behavior policy** $\beta$ thu thập. $\beta$ có thể là con người, một hệ thống cũ, hay một policy còn yếu. Từ $\mathcal{D}$, hãy tìm policy $\pi$ có return cao nhất có thể mà **không** thu thêm dữ liệu.

Có một chỗ dễ hiểu lầm: điều bị cấm là lấy thêm dữ liệu để *huấn luyện*. Các benchmark như D4RL (Fu và cộng sự, 2020) vẫn dùng một simulator riêng để *chấm điểm* policy sau khi học xong. Ngoài đời, khi không có simulator, bạn phải ước lượng return ngay từ dữ liệu cũ, gọi là off-policy evaluation, và phải nói rõ mình giả định dữ liệu phủ tới đâu.

## O1.4 | Xem một con số sai lan ra cả bảng

Lời kể ở O1.1 sẽ thuyết phục hơn nếu ta nhìn nó xảy ra. Hãy lấy một MDP tí hon có hai trạng thái và bốn hành động, nhưng dữ liệu chỉ có hành động 0 và 1. Hai hành động còn lại chưa ai thử, và giả sử mạng $Q$ đoán cho chúng những giá trị rất lạc quan: $12$ ở trạng thái đầu, $15$ ở trạng thái sau.

Vì không dòng dữ liệu nào chạm tới, hai con số ấy sẽ đứng nguyên mãi mãi. Bạn có thể chạy thêm bao nhiêu bước tối ưu cũng vậy, vì bước nào cũng chỉ đọc lại đúng những dòng cũ. Câu hỏi là chúng làm gì với các ô còn lại.

[[16 code]]
.title Một giá trị đoán sai kéo lệch cả bảng Q
.prompt Chương trình học $Q$ theo hai cách, từ cùng một điểm khởi đầu. Cách một chỉ lấy max trên hai hành động có trong dữ liệu. Cách hai lấy max trên cả bốn hành động. Trước khi chạy, hãy tự tính $Q(s_0,a_0)$ mà cách hai sẽ hội tụ tới, biết phần thưởng là $1$, $\gamma=0{,}9$ và trạng thái kế tiếp có một ô bằng $15$.
.explain Cách một cho $Q(s_0,a_0)\approx9{,}0526$: hai trạng thái dẫn qua lại nhau, nên $V_0=1+0{,}9V_1$ và $V_1=0{,}8+0{,}9V_0$, giải ra $V_0=1{,}72/0{,}19$. Cách hai cho $1+0{,}9\times15=14{,}5$: một con số bịa đã đi thẳng vào giá trị của một cặp có thật. Để ý rằng cách hai vẫn hội tụ êm đẹp. Nó dừng ở một điểm cố định sai, chứ không nổ tung.
[[/]]

## O1.5 | Từ một con số sai tới một con số nổ tung

Ví dụ trên dừng lại ở một số sai. Có những trường hợp tệ hơn, giá trị $Q$ cứ lớn mãi. Sách RL gọi tổ hợp dễ sinh ra chuyện đó là **deadly triad**, bộ ba chết người: xấp xỉ hàm (dùng mạng thay cho bảng), bootstrapping (target dựa vào chính dự đoán của mình), và học từ dữ liệu off-policy.

Có đủ ba thứ thì *có thể* mất ổn định, chưa phải chắc chắn. [R9](lesson:rl-dqn) đã cho bạn một phản ví dụ tuyến tính nhỏ mà TD thật sự phân kỳ. O5 sẽ lần theo một cơ chế cụ thể trong mạng nơ-ron. Còn các phương pháp offline có thể bẻ gãy bộ ba bằng cách bỏ bớt một chân, chẳng hạn không bootstrap nữa.

## O1.6 | Huấn luyện LLM từ dữ liệu có sẵn thì liên quan gì?

Nếu bạn đến từ phía LLM, hẳn bạn thấy quen: SFT và DPO cũng học từ một tập dữ liệu cố định. Điểm giống là có thật, nhưng mỗi trường hợp giống ở một chỗ khác nhau.

[[20 cards2]]
.cards
- SFT và lọc dữ liệu :: Cũng học từ dữ liệu cố định, gần với bắt chước và chọn lọc. Nhưng ở đây không có phương trình Bellman, nên không có bootstrap để lan lỗi.
- DPO trên cặp cố định :: Mục tiêu là học sở thích từ các cặp câu trả lời, khác hẳn việc học $Q$. Chỉ có điều kiện về dữ liệu là giống.
- Khai thác reward model :: Policy tìm ra chỗ bộ chấm cho điểm quá cao, y như nó tìm ra chỗ $Q$ quá lạc quan. Cơ chế "tối ưu nhặt lỗi" giống nhau, còn reward model thì không bootstrap từ chính nó.
- KL tới mô hình gốc :: Giữ mô hình đừng đi xa, giống ý "ở gần dữ liệu". Nó không làm cho reward đúng hơn và cũng không lấp được chỗ dữ liệu thiếu.
[[/]]

RL on-policy và OPD thì đứng ở phía ngược lại. Chúng liên tục sinh câu trả lời mới từ chính policy hiện tại, nên luôn có cơ hội được chấm đúng ở nơi mình đang đứng. Cơ hội ấy chỉ có ích khi người chấm, teacher hoặc môi trường cho tín hiệu đúng, và nó không tự bảo đảm mô hình ổn định hay ít quên hơn (Bài U7).

## O1.7 | Offline và off-policy là hai câu hỏi khác nhau

Hai từ này nghe gần giống nhau nên rất dễ dùng lẫn. **Off-policy** trả lời câu hỏi: dữ liệu do policy *nào* sinh ra? Nếu khác với policy bạn đang học thì là off-policy. **Offline** trả lời câu hỏi: bạn có được *lấy thêm* dữ liệu không? Một agent DQN vừa chơi vừa học từ replay buffer là off-policy, nhưng vẫn online.

Xem offline như một luật chơi về thông tin sẽ giúp bạn nhận ra những lần vô tình phạm luật. Ví dụ bạn chạy simulator để báo cáo điểm cuối cùng: được phép. Nhưng nếu bạn nhìn điểm ấy để chọn learning rate, simulator đã tham gia vào việc học, và phần ngân sách đó phải được ghi ra.

Luật chơi cũng tách khỏi thuật toán. SFT và DPO trên cặp cố định theo luật offline, điều đó không biến chúng thành những thuật toán học $Q$ như CQL hay IQL. Giữ hai khái niệm riêng, bạn sẽ mượn được trực giác từ lĩnh vực này sang lĩnh vực kia mà không mượn nhầm định lý.

## O1.8 | Có những câu hỏi mà dữ liệu không thể trả lời

Ví dụ $14{,}5$ còn có thể đổ cho phép $\max$. Giờ ta xét một trường hợp đơn giản tới mức không còn thuật toán nào để đổ lỗi. Một bài toán bandit có hai nút A và B. Dữ liệu chỉ toàn lần bấm A, và lần nào phần thưởng cũng bằng 0. Nút B thì sao? Có thể có một thế giới mà B cho $+1$, và một thế giới khác mà B cho $-1$. Cả hai đều sinh ra **đúng** bộ dữ liệu bạn đang cầm.

Vậy không có phép tính nào trên bộ dữ liệu ấy phân biệt được hai thế giới. Bấm B là món hời ở thế giới thứ nhất và là tai họa ở thế giới thứ hai. Bấm A thì lỡ cơ hội trong thế giới đầu, tránh được rủi ro trong thế giới sau. Lỗi ở đây là *thiếu thông tin*; chỉnh learning rate hay chạy thêm epoch đều vô ích.

Muốn đi tiếp, bạn phải thêm giả định từ bên ngoài, như kiến thức chuyên môn hay tính trơn của phần thưởng, và nên gọi tên giả định đó ra. Đặt $Q(B)$ thật thấp cho an toàn cũng là một giả định. Nó có thể khôn ngoan, nhưng nó không cho bạn biết giá trị thật của B.

Với bài toán nhiều bước, ta cần một cách đo xem policy có đi vào vùng dữ liệu phủ hay không. Đại lượng thường dùng là tần suất ghé thăm có chiết khấu:

$$d^\pi(s,a)=(1-\gamma)\sum_t\gamma^t\,\Pr\nolimits_\pi(s_t=s,\,a_t=a)$$

Nó cho biết policy $\pi$ dành bao nhiêu phần thời gian ở cặp $(s,a)$, với các bước xa được tính nhẹ hơn; thừa số $1-\gamma$ chỉ để tổng bằng 1. Gọi $d^{\mathcal D}(s,a)$ là phần dữ liệu nằm ở cặp ấy. Tỉ số $d^\pi/d^{\mathcal D}$ chính là importance weight ở [F1](lesson:g1-prob), chỉ khác là đặt lên cặp trạng thái–hành động, và nó chỉ hữu hạn khi dữ liệu có mặt ở mọi nơi $\pi$ muốn tới. Một triệu dòng dữ liệu vẫn có thể thiếu đúng nhánh mà policy của bạn cần.

Khi hành động là số thực, gần như không hành động nào lặp lại y hệt, nên "chưa từng xuất hiện" không còn là định nghĩa dùng được cho OOD. Lúc đó bạn phải nói rõ mình đo độ lạ bằng gì: mật độ, khoảng cách tới điểm gần nhất, hay độ bất định của mô hình.

:::far DPO cũng có một nút B
Bộ dữ liệu sở thích chỉ gồm cặp "câu A hơn câu B". Câu C chưa ai đem ra so. Loss của DPO buộc A gấp mấy lần B, nhưng để ngỏ phần xác suất rơi vào C, nên hai mô hình có loss bằng nhau có thể đối xử với C khác hẳn nhau. [DP4](lesson:dpo-coverage) tính tay chuyện này. Không có Bellman, không có phép $\max$, mà lỗ hổng vẫn là một: dữ liệu im lặng, còn mô hình vẫn phải chọn.
:::

[[29 anim]]
% scene=ood id=anim-orl-intro-1
.lens Nhìn đường của critic vọt lên ở nơi không có chấm dữ liệu nào, và policy leo thẳng tới đó.
[[/]]

[[30 conceptlab]]
% model=coverage id=orl-intro-lab-1
.lens Để dữ liệu chỉ thấy một hành động, rồi đổi phần thưởng của hành động còn lại. Hai thế giới khác nhau mà bộ dữ liệu có thay đổi gì không?
[[/]]

## O1.9 | Trước khi huấn luyện, hãy đọc lý lịch bộ dữ liệu

Dữ liệu không tự kể nó đến từ đâu. Khi nhận một bộ dữ liệu offline, bạn nên tìm cho ra: mỗi trường của trạng thái nghĩa là gì, hành động dùng đơn vị nào và nằm trong khoảng nào, episode nào chứa dòng nào, episode kết thúc thật hay bị cắt ngang, policy nào đã thu, và dữ liệu đã bị xử lý ra sao.

Thông tin dễ bị bỏ sót nhất là điều mà người hành động *biết* nhưng dữ liệu *không ghi*. Quay lại bệnh viện: bác sĩ thấy sắc mặt bệnh nhân rất xấu nên dùng thuốc mạnh. Hồ sơ chỉ ghi thuốc và kết quả, không ghi sắc mặt. Nhìn hồ sơ, bạn sẽ thấy thuốc mạnh đi kèm kết quả tệ, và kết luận nhầm rằng thuốc mạnh có hại. Đó là nhiễu do biến ẩn, và gọi hồ sơ là "trạng thái Markov" hay nhân thêm trọng số importance sampling đều không tự chữa được.

Biến ẩn cũng làm hỏng phép ghép đường ở đầu bài. Hai quỹ đạo đi qua cùng một *quan sát* chưa chắc đang ở cùng một *trạng thái*, nên nối đuôi chúng lại có thể ra một con đường không tồn tại. [R12](lesson:rl-pomdp) nói kỹ hơn về việc này. Và nếu dữ liệu do nhiều policy trộn lại, đừng mặc định rằng có một policy cố định nào đó đã sinh ra tất cả.

## O1.10 | Episode dừng lại, nhưng dừng vì lý do gì?

Trong cột "done" của bộ dữ liệu có một lỗi nhỏ mà hậu quả rất lớn. Target một bước thường viết là $y=r+\gamma\,b\,V(s')$, với $b$ bằng $1$ nếu còn tính tiếp tương lai và bằng $0$ nếu không.

Khi nhiệm vụ thật sự kết thúc, chẳng hạn robot ngã, sau đó không còn gì nữa, nên $b=0$. Nhưng nhiều khi episode dừng chỉ vì người thu dữ liệu đặt giới hạn thời gian. Robot vẫn đang đi, tương lai vẫn còn, và nếu trạng thái kế tiếp được lưu đúng thì $b=1$. Trường hợp thứ ba là thời hạn thuộc về chính nhiệm vụ, như một ván cờ có đồng hồ. Khi đó thời gian còn lại phải nằm trong trạng thái.

Thử thay số xem lẫn lộn thì mất bao nhiêu. Cho $r=1$, $\gamma=0{,}9$, $V(s')=10$. Kết thúc thật cho target $1$. Bị cắt giờ cho target $1+0{,}9\times10=10$. Chỉ một cờ sai đã lệch $9$ đơn vị, trước khi ta kịp bàn tới thuật toán nào.

Một biến thể khó thấy hơn: nhiều môi trường tự khởi động lại, nên "trạng thái kế tiếp" được ghi là trạng thái đầu của episode *sau*, không phải trạng thái cuối của episode vừa xong. Ghép các episode thành một mảng dài mà quên ranh giới cũng tạo ra những bước nhảy chưa từng xảy ra.

[[37 conceptlab]]
% model=td id=orl-intro-lab-2
.lens Giữ nguyên giá trị của trạng thái kế tiếp, rồi chuyển qua lại giữa "kết thúc thật" và "hết giờ thu dữ liệu". Target nhảy bao nhiêu, và vì sao?
[[/]]

## O1.11 | Ba căn bệnh, ba cách chẩn đoán

Tới đây ta đã gặp ba chuyện khác nhau, và khi nhìn một biểu đồ xấu bạn nên hỏi mình đang gặp chuyện nào.

- **Thiếu phủ**: dữ liệu không chứa câu trả lời, như nút B. Cần thêm dữ liệu hoặc thêm giả định.
- **Điểm cố định sai**: một ô không ai sửa giữ giá trị ảo và kéo các ô khác về một mức sai, như ví dụ $14{,}5$. Đường học phẳng và đẹp.
- **Phân kỳ**: các giá trị lớn lên không giới hạn. Chuyện này có thể xảy ra ngay cả khi dữ liệu nhiều. O5 và [R9](lesson:rl-dqn) lần theo cơ chế.

Hai bệnh đầu nguy hiểm vì chúng im lặng. TD loss có thể rất thấp, đơn giản vì nó chỉ đo sai lệch trên dữ liệu huấn luyện, so với target do chính thuật toán tự đặt ra. Muốn biết policy tốt thật không, bạn cần một phép đánh giá riêng. [R14](lesson:rl-evaluation) đã giới thiệu ba cách: dùng mô hình trực tiếp, importance sampling và doubly robust. Cách nào cũng cần dữ liệu phủ đủ. Và nếu mười mô hình cùng học từ một bộ dữ liệu có lỗ hổng, việc chúng đồng ý với nhau không cho biết gì về cái lỗ ấy.

## O1.12 | So sánh thế nào để kết quả đáng tin?

Lỗi phổ biến nhất là xáo trộn mọi transition rồi chia ngẫu nhiên thành tập huấn luyện và tập kiểm tra. Hai bước liền nhau của cùng một episode gần như giống hệt, nên tập kiểm tra của bạn thực ra đã bị nhìn thấy. Hãy chia theo đơn vị độc lập: theo episode, theo người dùng, hoặc theo đợt thu thập. Trung bình và độ lệch chuẩn dùng để chuẩn hóa cũng chỉ tính trên phần huấn luyện.

Kế đến, hãy chốt trước những thứ có thể làm điểm thay đổi: cách biến đổi reward, phiên bản dữ liệu và môi trường, trạng thái ban đầu, độ dài episode, thước đo. Điểm chuẩn hóa của D4RL là một thang tương đối, nên $100$ không phải mức trần, và lấy trung bình điểm giữa các phiên bản khác nhau thì không có nghĩa gì rõ ràng. Checkpoint được chọn bằng cách nào (ước lượng từ dữ liệu cũ, tập giữ riêng, hay simulator) cũng cần nói trước.

Luôn để BC trong bảng so sánh, thêm return của behavior policy nếu biết. Một phương pháp cầu kỳ mà không hơn được việc chép lại dữ liệu thì phần cầu kỳ chưa làm được gì.

Nếu sau đó bạn cho policy tương tác thêm để tinh chỉnh, câu hỏi đã đổi sang offline-to-online. Khi ấy hãy báo đủ các khoản đã tiêu: bao nhiêu dữ liệu cũ, bao nhiêu bước tương tác mới, bao nhiêu rollout để đánh giá, mỗi bước mới được cập nhật mấy lần, optimizer và replay giữ lại hay làm mới. Đừng chỉ báo điểm cuối; cả đường cong mới cho thấy policy có bị tụt lúc chuyển tiếp hay không.

## O1.13 | Đi tiếp đường nào, và một bài tập nên làm

Ngoài O2–O6, có ba bài mở rộng. [O7](lesson:orl-policy-constraints) phân biệt "đừng ra ngoài vùng có dữ liệu" với "hãy giống mật độ dữ liệu". [O8](lesson:orl-model-based) hỏi khi nào được tin một mô hình môi trường tự học ở chỗ dữ liệu không có. [O9](lesson:orl-sequence-modeling) xem RL như học có giám sát với return cho trước. Không phương pháp nào thắng trên mọi bộ dữ liệu, nên hãy đọc chúng như một bộ dụng cụ.

Trước khi đi tiếp, bạn hãy viết một phiếu thí nghiệm cho bài toán hai nút A và B: dữ liệu ghi những gì, phủ tới đâu, bạn muốn ước lượng đại lượng nào, dựa trên giả định nào, so với cái gì, được phép đánh giá bằng cách nào. Gạch một đường ngăn giữa điều suy ra từ dữ liệu và điều chỉ đúng nhờ giả định. Phiếu của bạn có thể kết luận "chưa đủ thông tin". Đó vẫn là một kết luận có ích, vì nó chỉ ra đúng phép đo còn thiếu.

[[47 code]]
.title O1 · Hai thế giới và hai kiểu dừng
.prompt Tính tay hai target với $r=1$, $\gamma=0{,}9$, $V(s')=10$: một lần coi episode kết thúc thật, một lần coi là bị cắt giờ. Sau đó thử nghĩ một phép tính nào đó trên bốn dòng dữ liệu $(A,0)$ có thể cho biết phần thưởng của B.
.explain Hai target là $1$ và $10$. Còn với nút B, chương trình in ra hai thế giới có phần thưởng $+1$ và $-1$ cùng khớp bốn dòng dữ liệu, nên phép tính bạn tìm không tồn tại. Các hằng số ở đây do ta tự đặt để thấy cơ chế.
[[/]]

[[48 summary]]
.items
- Offline là luật chơi về dữ liệu: không được lấy thêm để huấn luyện. Off-policy nói về việc dữ liệu do policy khác sinh ra. Hai điều này độc lập.
- Policy đi tìm $Q$ cao nhất nên nhặt đúng những chỗ mạng đoán quá lạc quan, rồi Bellman lan lỗi đó về các cặp có thật.
- Khi dữ liệu không phủ, có những câu hỏi không thể trả lời. Thêm bước tối ưu không sinh ra quan sát còn thiếu.
- Ngoại suy sai, hội tụ tới số sai và phân kỳ là ba chuyện khác nhau, cần ba cách kiểm tra khác nhau.
- Kết quả offline phải đi kèm cách chia episode, cách xử lý giới hạn thời gian và phần dữ liệu đã dùng để chọn mô hình.
[[/]]

[[49 reflist]]
[[/]]

[[50 quiz]]
.qs
Q: Offline và off-policy khác nhau ở đâu?
A) Chúng là hai tên của cùng một thứ
*B) Offline nói về quyền lấy thêm dữ liệu; off-policy nói về việc dữ liệu do policy khác sinh ra
C) Off-policy thì không bao giờ dùng replay buffer
D) Offline là khi dữ liệu không có reward
E: DQN dùng replay buffer là ví dụ gọn nhất: nó học từ policy cũ (off-policy) nhưng vẫn chơi tiếp để lấy dữ liệu mới (online).

Q: Dữ liệu chỉ có hành động A. Hai thế giới cho B phần thưởng trái dấu nhau. Làm sao biết mình đang ở thế giới nào?
A) Huấn luyện thêm nhiều epoch
B) Giảm learning rate
*C) Không biết được, trừ khi thêm giả định hoặc dữ liệu mới
D) Tăng batch size
E: Hai thế giới sinh ra đúng cùng một bộ dữ liệu, nên mọi phép tính trên bộ dữ liệu ấy đều cho cùng kết quả ở cả hai nơi.

Q: Trong ví dụ bảng $Q$, giá trị hội tụ êm về $14{,}5$ vì một ô OOD bị kẹt ở $15$. Gọi hiện tượng này là gì cho đúng?
A) Phân kỳ
B) Policy đã tối ưu
C) Q đã được hiệu chỉnh tốt
*D) Hội tụ tới một điểm cố định sai
E: Các giá trị dừng lại chứ không lớn mãi, nên không phải phân kỳ. Chúng dừng ở chỗ sai vì target dựa trên một con số không ai sửa được.

Q: SFT và DPO cũng dùng dữ liệu cố định. Vậy chúng có phải thuật toán offline học $Q$ như CQL không?
*A) Không, chúng chỉ giống ở luật dữ liệu, còn mục tiêu tối ưu thì khác
B) Có, nếu dữ liệu đủ nhiều
C) Có, nếu mô hình đủ nhỏ
D) Có, nếu thêm số hạng KL
E: Hai phương pháp này không có phương trình Bellman, nên không có chuyện lỗi lan qua bootstrap. Mượn trực giác thì được, mượn định lý của $Q$-learning thì không.

Q: Được tương tác online thì mọi chỗ $Q$ quá lạc quan có tự được sửa không?
A) Luôn được sửa
*B) Không chắc: còn tùy agent có ghé qua đó và tín hiệu nhận về có đúng không
C) Có, nếu dùng SAC
D) Có, nếu môi trường tất định
E: Tương tác cho bạn cơ hội sửa. Muốn sửa thật, agent phải thử đúng hành động bị đoán sai và bước cập nhật phải dùng được bằng chứng ấy.

Q: Cho $r=1$, $\gamma=0{,}9$, $V(s')=10$. Target khi kết thúc thật và khi chỉ bị cắt giờ lần lượt là bao nhiêu?
A) $10$ và $10$
*B) $1$ và $10$
C) $1$ và $1$
D) $10$ và $1$
E: Kết thúc thật thì không còn tương lai, chỉ còn $r=1$. Bị cắt giờ thì tương lai vẫn còn, nên cộng thêm $0{,}9\times10=9$.

Q: Bạn xáo trộn các transition rồi chia ngẫu nhiên để có tập kiểm tra. Tập ấy có độc lập với tập huấn luyện không?
A) Có
B) Có, nếu có nhiều dòng
*C) Không, vì các bước cạnh nhau của một episode có thể rơi vào cả hai tập
D) Có, nếu xáo trộn đủ kỹ
E: Hai bước liền nhau gần như giống nhau, nên xáo càng kỹ thì rò rỉ càng đều. Hãy chia theo cả episode hoặc theo đợt thu thập.

Q: Bạn dùng rollout trong simulator để chọn $\alpha$. Số rollout đó nên được tính vào đâu?
A) Không cần báo cáo
B) Chỉ tính là chi phí máy
C) Không tính, vì chúng không chứa thông tin
*D) Vào ngân sách chọn mô hình của cả quy trình
E: Nhờ các rollout ấy mà bạn biết $\alpha$ nào tốt, nên chúng đã đóng góp thông tin. Người khác cần biết điều đó để so sánh công bằng.
[[/]]
