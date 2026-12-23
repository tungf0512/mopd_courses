@lesson b-reward | B6 | Reward Model & Reward Hacking: Khi thước đo thành mục tiêu
@sig meaning.p.h3.cards2.anim.conceptlab.h3.mathdeep.h3.analogy.ul.h3.p.viz.key.code.h3.ul.summary.reflist.h3.p.p.p.h3.p.reflist.p.p.reflist.p.reflist.p.p.p.p.h3.p.p.quiz
@title
Reward model và reward hacking: khi thước đo trở thành mục tiêu
@short
Reward và reward hacking
@lede
Bạn thưởng cho học sinh theo số trang vở viết được, và cuối tháng nhận về những cuốn vở chép đi chép lại một câu. Mô hình ngôn ngữ cũng làm đúng như vậy với phần thưởng của nó. Phần thưởng ấy từ đâu ra, và khi nào thì nó phản lại ta?
@studio
- Giải thích cho một bạn mới vào nhóm: reward model học từ những so sánh cặp như thế nào, và vì sao điểm của nó chỉ có nghĩa khi đem so hai câu trả lời với nhau? Cho một ví dụ bằng số.
- Không nhìn lại bài, hãy dựng lại lập luận về reward hacking từ đầu: thước đo là gì, mục tiêu thật là gì, vì sao tối ưu nhẹ thì có lợi mà tối ưu mạnh lại hại. Chỗ nào trong lập luận là công thức, chỗ nào là điều người ta quan sát được trong thí nghiệm?
- Chọn một tác vụ có thể chấm tự động, chẳng hạn giải toán hoặc viết hàm nhỏ. Thiết kế phần thưởng, đoán trước một cách mô hình sẽ lách luật, rồi mô tả phép thử cho biết dự đoán của bạn đúng hay sai.
@body

[[0 meaning]]
.why Mô hình RL học đúng thứ ta thưởng, kể cả khi thứ ấy lệch khỏi điều ta muốn. Vì vậy trước khi bàn về thuật toán, bạn cần biết phần thưởng do ai chấm, chấm dựa trên giả định nào và sai ở đâu. Bài này đi từ cách huấn luyện một reward model tới những cách nó bị khai thác. HF1 tới HF7 sẽ nối các ý ấy thành một quy trình RLHF hoàn chỉnh mà bạn kiểm tra được.
.learn
- Huấn luyện reward model từ những so sánh cặp theo mô hình Bradley–Terry.
- Nhận ra reward hacking và dấu hiệu tối ưu quá tay.
- Thiết kế một phần thưởng chấm tự động sao cho khó bị lách.
.pre F2.5 về hợp lý cực đại, R1 về phần thưởng, O1 về lỗi ngoại suy.
.next HF1 và HF2 về nhãn và Bradley–Terry; RM1 tới RM6 về bộ chấm, độ bất định, lựa chọn, nhiều mục tiêu và chấm theo từng bước; A4 về việc chia công cho từng hành động.
[[/]]

Mọi thuật toán RL trong khóa học này, từ PPO, GRPO tới DAPO hay GSPO, đều làm một việc: tăng **phần thưởng**. Chúng rất giỏi việc đó, và không bao giờ hỏi phần thưởng có hợp lý hay không. Vậy câu hỏi ấy là của ta. Phần thưởng đến từ đâu? Và chuyện gì xảy ra khi nó chỉ là một *phiên bản gần đúng* của điều ta thật sự muốn?

## B6.1 | Ai chấm điểm, và chấm tới mức chi tiết nào?

[[3 cards2]]
.cards
- Con người so sánh, reward model học theo :: Người gán nhãn xem hai câu trả lời và chọn câu tốt hơn. Một mô hình được huấn luyện để bắt chước lựa chọn đó, rồi thay con người chấm hàng triệu câu. Đây là cách của RLHF.
- Kiểm chứng tự động (RLVR) :: Đáp án toán, unit test hay một ràng buộc kiểm được sinh thẳng ra phần thưởng. Cách này rẻ và nhất quán, nhưng vẫn có thể sai vì tách đáp án nhầm, thiếu test hoặc đề bài mô tả chưa đúng.
- Một LLM khác làm giám khảo :: Một mô hình mạnh chấm câu trả lời theo tiêu chí ta viết ra. Cách này linh hoạt, đổi lại nó mang theo cả thiên kiến của mô hình giám khảo.
- Chấm kết quả hay chấm từng bước :: Đây là một trục khác, độc lập với chuyện ai chấm. Người, AI hay bộ kiểm tra đều có thể chấm kết quả cuối hoặc chấm từng bước. Chấm từng bước tốn công hơn và có những kiểu hỏng riêng, A4 sẽ bàn kỹ.
[[/]]

[[4 anim]]
% scene=goodhart id=anim-b-reward-1
.lens Đường cam là điểm của bộ chấm, đường xanh là chất lượng thật. Hãy tìm lúc hai đường bắt đầu tách nhau.
[[/]]

[[5 conceptlab]]
% model=goodhart id=b-reward-lab-1
.lens Kéo thanh để tối ưu điểm đo mạnh tay hơn. Điểm đo cứ tăng mãi, còn lợi ích thật quay đầu ở đâu?
[[/]]

## B6.2 | Dạy một mô hình chấm điểm bằng những câu "A hơn B"

[[7 mathdeep]]
% công thức (giữ nguyên): P(y_w\succ y_l\mid x)=\sigma\big(r_\phi(x,y_w)-r_\phi(x,y_l)\big),\qquad \mathcal{L}(\phi)=-\log\sigma\big(r_\phi(x,y_w)-r_\phi(x,y_l)\big)
.name Mô hình Bradley–Terry cho reward model
.read
- y_w,\;y_l :: Câu trả lời được chọn và câu bị loại trong một cặp.
- r_\phi(x,y) :: Điểm mà reward model gán cho câu trả lời $y$ của prompt $x$.
- \sigma(\cdot) :: Hàm sigmoid. Chênh lệch điểm càng lớn thì xác suất "xếp đúng thứ tự" càng gần 1.
.whole Reward model chỉnh điểm số sao cho những lựa chọn đã thấy trong dữ liệu trở nên có khả năng xảy ra nhất. Nó học trung bình trên rất nhiều cặp, nên nếu nhãn có nhiễu, dữ liệu thiếu hoặc mô hình chưa đủ sức biểu diễn, vẫn sẽ có những cặp mà câu được chọn bị chấm thấp hơn.
.intuition Bảo một người chấm "câu này $7{,}3$ hay $7{,}5$ điểm?" thì rất khó, nhưng hỏi "câu A hay câu B tốt hơn?" thì ai cũng trả lời được. Bradley–Terry biến những câu trả lời dễ ấy thành một thang điểm liên tục.
.origin Mô hình xếp hạng của Bradley và Terry (1952). DPO ở bài S6 dùng đúng mô hình này nhưng bỏ qua bước huấn luyện một reward model riêng.
[[/]]

## B6.3 | Reward hacking và luật Goodhart

:::analogy Học để thi khác với học để hiểu
Một học sinh có thể luyện mẹo làm bài trắc nghiệm và tăng điểm mà không hiểu bài hơn. Điểm thi vốn là thước đo khá tốt, cho tới khi nó trở thành thứ duy nhất được theo đuổi. Đó là nội dung của luật Goodhart. Policy cũng có thể tìm ra chỗ sai của reward model hay của bộ kiểm tra rồi bám vào đó. Không phải lần huấn luyện nào cũng xảy ra chuyện này, nhưng bạn chỉ biết được khi có một phép đánh giá độc lập.
:::

- **Viết dài:** reward model hơi thích câu dài, thế là policy dần viết lê thê.
- **Nịnh bợ:** người gán nhãn hay chọn câu đồng ý với mình, nên mô hình học cách chiều lòng thay vì nói thật.
- **Lách unit test:** khi làm RL cho code, mô hình có thể viết riêng một nhánh cho từng test thay vì giải bài tổng quát, hoặc tìm cách để test lúc nào cũng "qua".
- **Lừa bộ chấm:** phần thưởng chấm tự động cũng có kẽ hở, chẳng hạn ở bước tách đáp án khỏi câu trả lời. Bạn còn nhớ bài U5: chỉ thưởng cho định dạng thôi cũng đủ làm hành vi thay đổi.

## B6.4 | Tối ưu quá tay

Bốn ví dụ trên cho thấy bộ chấm sai ở đâu. Còn câu hỏi về liều lượng: tối ưu đến mức nào thì cái sai bắt đầu lấn át cái đúng? Gao, Schulman và Hilton (2022) dựng một thí nghiệm để đo. Họ chọn một reward model cố định làm "giám khảo vàng" và dùng nó tạo nhãn. Một reward model thứ hai học từ các nhãn ấy, đóng vai thước đo gần đúng. Sau đó họ tối ưu theo thước đo gần đúng này, bằng RL hoặc bằng cách sinh $n$ câu rồi lấy câu điểm cao nhất (best-of-$n$). Trong các thiết lập họ khảo sát, điểm gần đúng có thể tiếp tục tăng trong khi điểm vàng đi lên một đoạn rồi quay đầu đi xuống. Cũng nên nhớ rằng giám khảo vàng ở đây vẫn là một mô hình, chưa phải đánh giá của con người.

[[13 viz]]
% id=goodhart
[[/]]

:::key Có những cách nào để phòng?
Bạn có thể phạt KL để policy không đi quá xa mô hình tham chiếu, dùng nhiều reward model cùng chấm, dừng sớm theo một người chấm độc lập, dùng bộ kiểm tra tự động ở những chỗ kiểm được, và đọc tận mắt những câu điểm cao nhất. Cách nào cũng có chỗ hở: KL giữ khoảng cách chứ không giữ chất lượng, nhiều reward model có thể cùng mù một chỗ, còn bộ kiểm tra thì chỉ tốt bằng bản mô tả của nó. Vì vậy người ta thường dùng vài cách một lúc. RM3 và RM4 sẽ tính cụ thể từng cách chịu được tới mức tối ưu nào.
:::

[[15 code]]
.title Mô phỏng luật Goodhart với best-of-$n$
.prompt Mỗi ứng viên có một phần chất lượng $q$ và một đặc điểm đánh lừa $e$. Reward model chấm $q+1{,}5\max(e,0)$, tức là nó thích $e$. Chất lượng thật lại là $q-0{,}6e^2$, nên $e$ quá lớn thì có hại. Ta sinh $n$ ứng viên và lấy câu điểm cao nhất. Trước khi chạy, hãy đoán: khi $n$ tăng từ 1 lên 1024, chất lượng thật tăng, giảm, hay tăng rồi giảm?
.explain Điểm của reward model tăng đều, từ $0{,}591$ lên $5{,}857$. Chất lượng thật tăng từ $-0{,}595$ ở $n=1$ lên $-0{,}204$ ở $n=4$, rồi rơi xuống $-2{,}837$ ở $n=1024$. Chọn nhẹ tay thì ta được những câu thật sự khá hơn. Chọn mạnh tay thì chủ yếu vớ được những câu đánh lừa giỏi nhất.
[[/]]

## B6.5 | Phần thưởng chấm tự động hở ở đâu?

- **Tách đáp án.** Nếu quy tắc là "lấy số cuối cùng" thì liệt kê nhiều số không giúp gì cho mô hình, vì rốt cuộc chỉ một số được chấm. Rủi ro nằm ở chỗ số ấy có khi không phải câu trả lời, hoặc ở những bộ tách chấp nhận bất kỳ số nào trong danh sách. Hãy quy định một trường đáp án duy nhất và từ chối đầu ra thiếu trường, thừa trường hay trộn thẻ.
- **Thưởng định dạng quá tay.** Phần thưởng cho định dạng có thể lấn át tín hiệu "đáp án đúng". Trọng số $0{,}2$ hay gặp chỉ là một cấu hình minh họa. Nó vẫn có thể quá lớn khi câu đúng còn hiếm hoặc khi advantage được chuẩn hóa theo nhóm.
- **Unit test yếu.** Test không phủ đủ thì lời giải sai vẫn qua. Mô hình agent còn có thể sửa luôn file test (bài A5.7).
- **So sánh số thực.** Phân số, số thập phân làm tròn, đơn vị đo đều phải được đưa về cùng một dạng trước khi so. Nếu không, lời giải đúng bị chấm sai và tín hiệu học lẫn thêm nhiễu.
- **Bỏ quên việc đọc mẫu.** Định kỳ hãy tự đọc những câu được thưởng cao nhất. Nhiều kiểu lách luật chỉ lộ ra khi có người nhìn trực tiếp.

[[18 summary]]
.items
- Reward model học từ so sánh cặp theo Bradley–Terry. Chỉ chênh lệch điểm giữa hai câu cho cùng một prompt mới có nghĩa.
- Tối ưu quá tay là khi điểm của bộ chấm vẫn tăng mà chất lượng đo bằng cách khác thì đứng yên hoặc giảm.
- Phạt KL, dùng nhiều reward model, dừng sớm hay kiểm tra tự động đều giảm rủi ro, nhưng không cách nào lấp được mọi kẽ hở.
- Phần thưởng chấm tự động vẫn hở ở khâu tách đáp án, thưởng định dạng, unit test yếu và so sánh số thực.
[[/]]

[[19 reflist]]
[[/]]

## B6.6 | Kiểm tra chính người chấm

Có một tính chất của Bradley–Terry dễ gây hiểu lầm khi đọc điểm. Với một prompt $x$, hãy cộng cùng một lượng $c(x)$ vào điểm của mọi câu trả lời. Xác suất "A hơn B" không đổi, vì $c(x)$ tự triệt tiêu trong phép trừ. Nhãn so sánh cặp vì thế không thể cho biết điểm tuyệt đối là bao nhiêu. Câu được 2 điểm không hề "tốt gấp đôi" câu được 1 điểm. Còn nếu bạn nhân mọi điểm với một hệ số thì có chuyện khác xảy ra: thế cân bằng giữa phần thưởng và mức phạt KL thay đổi.

Với bộ chấm tự động, hãy kiểm tra nó như kiểm tra một đoạn mã quan trọng: lập một bảng các ca mà bạn đã biết trước đáp án. Nên có câu đúng cả nội dung lẫn định dạng, câu đúng nội dung nhưng thiếu định dạng, câu sai mà có nhiều con số, câu tình cờ có đúng một số ở cuối phần suy luận, và câu có nhiều trường đáp án. Ghi kết quả bạn mong muốn *trước* khi chạy. Sau đó đo xem điểm cao có thật sự đi cùng câu trả lời đúng hay không, trên một tập mẫu bạn chưa dùng khi viết bộ chấm. Nếu điểm tăng mà bạn chưa giải thích được vì sao, hãy coi đó là một câu hỏi, chưa phải một thành tích.

Thí nghiệm ở B6.4 được mô tả đầy đủ trong [bài báo của Gao, Schulman và Hilton](https://arxiv.org/abs/2210.10760).

## B6.7 | Học cùng video của Nathan Lambert

Ba bài giảng dưới đây đi cùng ba phần của bài này. Bạn sẽ học được nhiều hơn nếu thử trả lời câu hỏi tự kiểm tra trước, rồi mới xem video để đối chiếu.

[[26 reflist]]
[[/]]

**Xem để:** đặt hai cách tạo phần thưởng cạnh nhau, một bên học từ sở thích, một bên kiểm chứng được. **Tự kiểm tra:** viết hàm hợp lý (likelihood) Bradley–Terry cho hai cặp nhãn.

**Xem kèm đính chính của tác giả:** khi có nhiều cặp, hàm hợp lý là *tích* các xác suất, tương đương với *tổng log* xác suất. Đừng cộng thẳng các xác suất với nhau. Tác giả nói về chỗ này trong [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

[[29 reflist]]
[[/]]

**Xem để:** hiểu dữ liệu sở thích đến từ đâu và giới hạn của nó. **Tự kiểm tra:** nhãn sở thích bạn đang dùng đại diện cho nhóm người nào, và họ được hỏi theo cách nào?

[[31 reflist]]
[[/]]

**Xem để:** nối chuyện tối ưu quá tay với việc kiểm tra độc lập. **Tự kiểm tra:** phần thưởng tăng mà độ chính xác thật lại giảm thì có thể do những cơ chế nào?

Từ đây có vài hướng đi tiếp. [HF1](lesson:hf-data) kể về dữ liệu và những người chấm, [HF2](lesson:hf-reward) suy gradient của reward model, giải thích điểm số xác định được tới đâu và cách hiệu chuẩn nó.

Nếu bạn tò mò làm sao bỏ được reward model, [DP1](lesson:dpo-objective) biến chênh lệch điểm Bradley–Terry thành một hàm hợp lý viết theo policy và mô hình tham chiếu. [DP5](lesson:dpo-noise-evaluation) phân biệt việc làm mượt nhãn với việc sửa nhiễu nhãn trong DPO.

Muốn đào sâu về bộ chấm thì theo nhánh [RM1](lesson:rm-scorer), [RM2](lesson:rm-observations), [RM3](lesson:rm-uncertainty), [RM4](lesson:rm-overoptimization), [RM5](lesson:rm-multiobjective) rồi [RM6](lesson:rm-process). Trong đó RM3 cho thấy điểm thô của các reward model khác nhau chưa chắc vì chúng bất đồng, RM4 tính xem một lỗi hiếm bị phóng đại ra sao, và RM6 nối nhãn từng bước với kết quả của cả lời giải.

## B6.8 | Bộ chấm sai có thể làm bạn chọn nhầm mô hình

Giả sử có một cách chấm hoàn toàn đúng được giữ riêng, và theo nó, policy A giải đúng 60% số bài còn policy B đúng 50%. Bộ chấm tự động của bạn thì không hoàn hảo: lời giải đúng được cho qua với xác suất $0{,}9$, lời giải sai cũng lọt qua với xác suất $0{,}1$. A sẽ được $0{,}6\times0{,}9+0{,}4\times0{,}1=0{,}58$, còn B được $0{,}5\times0{,}9+0{,}5\times0{,}1=0{,}50$. Điểm có lệch nhưng thứ tự vẫn đúng. Bây giờ cho B học được một kiểu viết đánh lừa bộ chấm, khiến lời giải sai *của nó* lọt qua với xác suất $0{,}4$. Điểm của B thành $0{,}5\times0{,}9+0{,}5\times0{,}4=0{,}65$, vượt cả A, dù độ chính xác thật vẫn là $0{,}50$. Tỉ lệ chấm sai **thay đổi theo policy**, nên đo nó một lần rồi dùng mãi là không đủ.

Trong thực tế, hãy lấy ngẫu nhiên một ít đầu ra của *mỗi* policy để chấm độc lập, rồi lấy thêm những câu mà bộ chấm rất tự tin hoặc vừa đổi điểm. Báo cáo tỉ lệ chấm sai theo từng policy và từng kiểu lỗi, và luôn vẽ phần thưởng cạnh chất lượng thật. [VR2](lesson:vr-verifiers) dạy cách viết quy ước rõ ràng cho một bộ kiểm tra, còn [RM4](lesson:rm-overoptimization) phân tích chuyện gì xảy ra khi đẩy bộ chấm ra ngoài vùng nó từng được học.

[[39 quiz]]
.qs
Q: Vì sao người ta hay đặt trọng số nhỏ cho phần thưởng định dạng?
A) Vì định dạng không có ích gì
*B) Để nó khó lấn át phần thưởng cho đáp án đúng
C) Vì bộ nhớ GPU có hạn
D) Vì TRL bắt buộc dùng $0{,}2$
E: Định dạng dễ học hơn đáp án đúng, nên thưởng nhiều thì mô hình dồn sức vào đó. Con số $0{,}2$ chỉ là ví dụ. Bạn vẫn phải xem từng thành phần thưởng xuất hiện thường tới đâu và được chuẩn hóa ra sao.

Q: Reward model theo Bradley–Terry học điều gì?
A) Điểm chất lượng tuyệt đối của từng câu
*B) Xác suất câu này được chọn hơn câu kia, tính từ chênh lệch điểm
C) Cách chứng minh rằng mọi câu được chọn đều đúng
D) Số token của câu trả lời
E: Dữ liệu chỉ nói câu nào được chọn trong mỗi cặp, nên mô hình chỉ học được chênh lệch. Với nhãn có nhiễu, một số cặp vẫn sẽ bị xếp ngược.

Q: Phát biểu nào về reward hacking là thận trọng nhất?
A) Cứ thêm chỉ số thứ hai vào phần thưởng là đủ
*B) Tối ưu một thước đo gần đúng có thể khai thác đúng chỗ sai của nó, nên cần đánh giá độc lập
C) Phần thưởng chấm tự động thì luôn đúng
D) Mô hình đủ lớn sẽ không lách luật
E: Không phải lần huấn luyện nào cũng hỏng theo kiểu này. Nhưng nhìn riêng điểm của bộ chấm thì bạn không thể biết nó có hỏng hay không.

Q: Hệ số $\beta$ của phạt KL trong RLHF giúp gì trước reward hacking?
A) Làm huấn luyện chạy nhanh hơn
*B) Kéo policy ở gần mô hình tham chiếu, nên khó đi xa để khai thác reward model
C) Mở rộng từ điển của mô hình
D) Giúp bỏ hẳn reward model
E: Reward model thường sai nhiều nhất ở những câu khác xa dữ liệu nó đã học. Giữ policy ở gần thì ít gặp vùng đó hơn, nhưng vẫn cần người chấm độc lập vì KL không đo chất lượng.
[[/]]
