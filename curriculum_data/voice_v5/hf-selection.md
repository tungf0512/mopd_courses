@lesson hf-selection | HF5 | Từ Reward tới Policy: Best-of-N, Rejection SFT, DPO & Vòng Feedback
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.h3.p.reflist.p.p.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Có reward model rồi thì dùng nó thế nào: chọn, lọc hay huấn luyện?
@short
Best-of-N, lọc dữ liệu và DPO
@lede
Bạn có một mô hình biết chấm điểm câu trả lời. Bạn có thể dùng nó để chọn câu hay nhất, để lọc dữ liệu, hoặc để dạy lại mô hình. Ba cách nghe na ná nhau, nhưng thay đổi ba thứ khác hẳn nhau.
@studio
- Một bạn nói "chúng tôi đã chạy rejection sampling rồi SFT". Bạn cần hỏi thêm những gì để biết chính xác dữ liệu huấn luyện đến từ phân phối nào?
- Tự tính lại bốn con số của bài: tỉ lệ prompt 90/10 sau khi lọc, số lần sinh kỳ vọng khi thử lại, xác suất $0{,}75$ của phép loại bỏ chính xác, và $1-0{,}99^{100}$.
- Thiết kế một phép so sánh cùng ngân sách giữa ba cách dùng reward model. Nhớ tính cả câu bị loại, prompt phải thử lại, số lần gọi bộ chấm, và một nguồn chấm độc lập cho đầu ra cuối cùng.
@body

[[0 meaning]]
.why Cùng một bộ chấm điểm có thể nằm ở ba chỗ: lúc trả lời, lúc chuẩn bị dữ liệu, hoặc trong loss. Nếu không tách ba chỗ đó ra, bạn sẽ không biết điểm số tăng là nhờ mô hình giỏi lên, nhờ dữ liệu được lọc, hay nhờ sinh thật nhiều câu rồi chọn. Bài này đi theo phân phối dữ liệu trước và sau từng bước để bạn phân biệt được.
.learn
- Tách ba việc: chọn đầu ra, thu dữ liệu và cập nhật trọng số, và biết mỗi việc dùng checkpoint nào.
- Phân biệt "có một câu đúng trong nhóm" với "bộ chọn lấy ra được câu đúng", rồi xem lỗi hiếm của bộ chấm lớn lên ra sao khi tăng $N$.
- Tính tỉ lệ prompt sau khi lọc, chi phí thử lại, và một ví dụ loại bỏ chính xác theo hàm mũ.
- Thiết kế phép so sánh cùng ngân sách, ghi rõ nguồn dữ liệu, nguồn nhãn, nguồn trọng số và hệ thống được đem ra dùng.
.pre HF1 đến HF3; SF1 và SF2 về mục tiêu của SFT. DP1 và DP4 sẽ nói kỹ về loss trên cặp và độ phủ dữ liệu.
.next RM4 xem chuyện gì xảy ra khi tối ưu mạnh tay; HF6 bàn cách dùng AI làm người chấm; HF7 đánh giá cả hệ thống đã chọn.
[[/]]

## HF5.1 | Ba việc hay bị gọi chung là alignment

Giả sử reward model đã học xong từ các bài trước. Giờ bạn muốn câu trả lời tốt hơn, và có ít nhất ba con đường. Con đường thứ nhất là *best-of-$N$*: lúc người dùng hỏi, sinh $N$ câu, chấm hết rồi đưa ra câu điểm cao nhất. Trọng số của mô hình không hề thay đổi. Con đường thứ hai là lọc dữ liệu: sinh thật nhiều câu, giữ những câu đạt tiêu chí, rồi có thể đem chúng đi làm SFT. Con đường thứ ba là dùng phản hồi để cập nhật trực tiếp policy. PPO làm việc này trên rollout, còn DPO chuẩn tối ưu một loss trên các cặp sở thích mà không cần huấn luyện riêng một mạng reward. Vậy khi đọc một kết quả, hãy hỏi ba câu: bước nào đổi dữ liệu, bước nào đổi trọng số, và bước nào làm mỗi lần trả lời tốn thêm tính toán.

[S6](lesson:sys-dpo) sẽ dẫn xuất DPO; ở đây ta đặt nó vào cả quy trình RLHF. Bạn sẽ gặp những cuộc tranh luận kiểu "DPO có phải là RL không". Nghĩa hẹp của RLHF đòi hỏi có một bước RL, còn nghĩa rộng gộp mọi cách huấn luyện từ sở thích. Cái nhãn ấy ít giúp ích. Bốn thông tin sau có ích hơn nhiều: dữ liệu sinh từ phân phối nào, loss là gì, phản hồi đến từ đâu, và tổng ngân sách là bao nhiêu.

[[4 anim]]
% scene=bestofn id=anim-hf-selection-1
.lens Khi $N$ tăng, hãy nhìn hai thứ cùng lúc: điểm cao nhất nhích lên bao nhiêu và số câu phải sinh tăng bao nhiêu.
[[/]]

[[5 conceptlab]]
% model=bestofn id=hf-selection-lab-1
.lens Ở đây chỉ một phần số prompt nằm trong tầm của mô hình. Kéo số lần thử để xem khả năng có ít nhất một câu đúng tăng tới đâu thì chững lại. Lab chưa mô phỏng bộ chấm, nên nó chưa cho biết câu đúng có được chọn ra hay không.
[[/]]

## HF5.2 | Trong nhóm có câu đúng, nhưng bộ chọn có thấy không?

Bắt đầu với một prompt cố định. Mỗi lần thử, mô hình trả lời đúng với xác suất $p=0{,}2$ và các lần thử độc lập với nhau. Cả bốn lần đều sai có xác suất $0{,}8^4$, nên khả năng có ít nhất một câu đúng là $1-0{,}8^4=0{,}5904$. Từ 20% lên 59% chỉ nhờ thử thêm ba lần, nghe rất hấp dẫn. Nhưng con số này mới trả lời câu hỏi "có câu đúng hay không", như thể ta có một người biết hết đáp án đứng chọn giúp. Nó cũng dựa vào $p$ chung và tính độc lập; khi các prompt khó dễ khác nhau, bạn phải tính cho từng loại rồi mới lấy trung bình.

Ngoài đời, người chọn là reward model, và nó có thể nhầm. Lấy bốn câu trả lời với nhãn đúng sai là $[0,1,0,0]$, còn điểm của bộ chấm là $[3,2,1,0]$. Câu thứ hai đúng, nhưng câu thứ nhất điểm cao hơn nên được chọn, và nó sai. Tăng $N$ cho bạn thêm cơ hội gặp câu hay, đồng thời cũng thêm cơ hội gặp một câu dở mà bộ chấm lại thích. Bên nào thắng thì phải đo trong từng tình huống. Gao và cộng sự đã nghiên cứu hiện tượng tối ưu quá đà này cho cả RL lẫn best-of-$N$, dùng một bộ chấm "gold" tổng hợp làm chuẩn so sánh. Chữ "gold" ở đó là dụng cụ thí nghiệm; đừng hiểu nó là đánh giá hoàn hảo của con người.

## HF5.3 | Lọc xong, dữ liệu đã thành dữ liệu khác

Khi lọc, ta thường nghĩ mình chỉ bỏ đi phần xấu. Về mặt xác suất, ta đang tạo ra một phân phối mới. Gọi $\pi_{\text{old}}$ là policy sinh dữ liệu và $F$ là sự kiện "câu trả lời đạt tiêu chí". Nếu mỗi câu được xét riêng, phân phối của những câu còn lại là $\pi_{\text{old}}(y\mid x,F)$, tỉ lệ với $\pi_{\text{old}}(y\mid x)\,P(F\mid x,y)$. Với một bộ kiểm tra cho kết quả dứt khoát, thừa số sau chỉ là 0 hoặc 1. Còn nếu bạn giữ câu đứng đầu trong nhóm $N$ câu thì số phận của một câu phụ thuộc vào các câu cùng nhóm, và công thức vừa rồi không dùng được nữa.

Đem những câu được giữ đi làm SFT thì loss chỉ có một việc: tăng likelihood của đúng tập câu đó. Bộ chấm đã giúp chọn dữ liệu, nhưng điều ấy không biến SFT thành gradient REINFORCE trên toàn bộ rollout. Mô hình cũng sẽ học luôn cả văn phong và những lỗi lọt qua lưới. Vì thế hãy ghi lại checkpoint sinh dữ liệu, tiêu chí chọn, số câu cho mỗi đề, cách xử lý khi hòa điểm, số câu bị loại và tổng chi phí sinh lẫn chấm. Câu bị loại vẫn đã tốn tiền, và đọc lại chúng thường cho bạn biết bộ lọc đang bỏ nhầm cái gì.

## HF5.4 | Offline hay online là chuyện của dữ liệu

DPO thường được gọi là phương pháp offline, vì ta tối ưu trên một tập cặp có sẵn. Nhưng thử đổi quy trình một chút: sinh cặp mới từ policy hiện tại, nhờ người hoặc AI chấm lại, rồi chạy DPO tiếp. Loss vẫn là DPO, còn việc thu dữ liệu đã thành lặp, tức là online. Chiều ngược lại cũng đáng nhớ: sinh vài rollout mới chỉ để đánh giá thì quá trình huấn luyện vẫn là offline. Loss và đường đi của dữ liệu là hai trục riêng. Nếu nhập làm một, bạn dễ khen một loss mới trong khi phần thắng đến từ việc được hỏi thêm người chấm.

Vì sao người ta muốn dữ liệu mới? Vì policy cũ có thể chưa bao giờ mắc những lỗi mà policy mới đang mắc, nên nhãn cũ không dạy được gì về các lỗi ấy. Thu nhãn từ policy hiện tại có thể bù khoảng trống này. Nó không chắc chắn tốt hơn, vì chất lượng nhãn, độ phủ đề bài, ngân sách và nguy cơ dùng lại cùng một bộ chấm đều thay đổi theo. Bạn nên giữ một tập đánh giá đứng ngoài vòng thu dữ liệu và báo số lần hỏi nhãn mới. Phương án dùng nhiều người chấm hơn thì phần đó phải được tính vào chi phí của nó.

## HF5.5 | Margin tăng mà câu được chọn lại khó sinh ra hơn

Nhìn log huấn luyện DPO, bạn thấy margin tăng đều và yên tâm. Hãy xem margin đo cái gì đã. Nó bằng $\beta$ nhân với hiệu của hai log-tỉ số giữa policy và mô hình tham chiếu: một của câu được chọn, một của câu bị loại. Hiệu ấy có thể tăng ngay cả khi hai câu cùng tụt xác suất, miễn là câu bị loại tụt mạnh hơn. Loss chỉ đòi hỏi câu này hơn câu kia; nó không đòi câu được chọn phải dễ sinh ra hơn trước.

Thử với số. Log-xác suất của hai câu $A$, $B$ đi từ $[-2,-4]$ xuống $[-3,-6]$, mô hình tham chiếu đứng yên. Hiệu tăng từ 2 lên 3, nên margin tăng thêm đúng $\beta$, trong khi $A$ khó sinh hơn trước. Phần xác suất vừa mất đi đâu? Nó chảy sang những câu khác, những câu mà cặp huấn luyện này không hề nhắc tới. Muốn biết mô hình có trả lời tốt hơn không, bạn phải cho nó sinh câu trả lời theo một quy trình cố định rồi chấm. Margin hay `rewards/chosen` trong trainer không thay được việc đó.

## HF5.6 | So sánh thế nào cho công bằng

Có một ngân sách nhỏ, nên chạy những gì? Ba mốc tối thiểu là mô hình SFT ban đầu, best-of-$N$ với đúng bộ chọn bạn sẽ dùng thật, và một phương án cập nhật trọng số có ghi đủ chi phí. Nếu thêm nhánh lọc rồi SFT, hãy báo cả tập dữ liệu sau lọc lẫn checkpoint khởi đầu, vì mô hình sinh dữ liệu và mô hình được huấn luyện có thể là hai mô hình khác nhau. Tập kiểm tra phải đứng ngoài cả bước lọc lẫn bước chọn siêu tham số. Với những đề chấm được chính xác bằng chương trình, bạn có thể thêm một đường "chọn bằng đáp án" để biết trần nằm ở đâu, nhưng nhớ ghi rõ đó là công cụ phân tích, lúc triển khai sẽ không có.

Rồi sẽ có người gợi ý IPO, SimPO hay KTO vì chúng mới hơn. Các phương pháp này thay giả định, thay loss hoặc thay loại nhãn, nên "mới hơn" chưa nói lên điều gì. Hãy hỏi: dữ liệu của mình là từng cặp hay từng câu gắn nhãn tốt/xấu? Có dùng mô hình tham chiếu không? Loss có hợp với kiểu bất đồng trong nhãn không? S6 giúp bạn tra các biến thể, HF1 và HF2 giúp kiểm tra dữ liệu, HF7 bàn cách đánh giá độc lập. Một phép so sánh tốt đổi một yếu tố có ý nghĩa, rồi nói rõ những gì buộc phải đổi theo.

## HF5.7 | Tự tay làm hỏng bộ chọn

Lab đầu tiên dùng lại đúng bốn câu trả lời ở HF5.2, thêm số token của mỗi câu để tính chi phí, và ví dụ margin ở HF5.5. Các câu trả lời và điểm số đều do ta đặt ra. Hãy sửa điểm của một câu sai cho nó thắng, rồi tìm xem chỉ số nào tố cáo được lỗi ấy. Sau đó lấy giấy vẽ hai vòng dữ liệu: một vòng DPO offline chuẩn, và một vòng DPO lặp có hỏi nhãn mới. Trên mỗi vòng, đánh dấu riêng chi phí sinh câu, chi phí chấm, chi phí huấn luyện và chi phí lúc trả lời người dùng. Hai hình vẽ có thể dùng chung một loss mà vẫn khác nhau rất nhiều.

[[23 code]]
.title HF5 · Bộ chọn, chi phí và margin DPO
.prompt Trước khi chạy, hãy đoán câu nào được chọn, câu ấy đúng hay sai, và tổng cộng tốn bao nhiêu token. Rồi tính margin của hai bộ log-xác suất với $\beta=0{,}1$.
.explain Bộ chọn lấy câu đầu tiên dù nó sai, trong khi nhóm vẫn có một câu đúng. Bạn trả tiền cho cả 39 token và 4 lần chấm để nhận một câu 10 token. Margin tăng từ $0{,}3$ lên $0{,}4$ dù cả hai câu đều giảm xác suất. Điểm số ở đây là số giả định, không có mô hình nào được chạy.
[[/]]

## HF5.8 | Học cùng video của Nathan Lambert

Bài giảng dưới đây đi qua SFT, reward model và rejection sampling trong cùng một mạch, rất hợp để nghe sau khi bạn đã tự phân biệt được ba con đường ở đầu bài.

[[26 reflist]]
[[/]]

**Khi xem, hãy để ý** rejection sampling được đặt cạnh SFT và reward model như thế nào. Rồi tự trả lời: bộ chấm đã tham gia lọc dữ liệu, vậy bước SFT sau đó có trở thành PPO không?

**Một chỗ tác giả đã đính chính:** khi có nhiều cặp sở thích, likelihood của cả tập là *tích* các xác suất, tương đương với tổng các log-likelihood. Đừng thay nó bằng tổng xác suất của từng cặp. Phần đính chính nằm trong [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

Nếu ví dụ margin ở HF5.5 làm bạn tò mò, [DP4](lesson:dpo-coverage) dựng hai policy có cùng DPO loss trên dữ liệu quan sát được mà chất lượng ở phần chưa thấy lại khác nhau. [DP5](lesson:dpo-noise-evaluation) thì nối việc khớp các cặp với quy trình sinh và đánh giá.

Muốn chọn loss theo loại nhãn đang có, bạn có ba nhánh: [IP1](lesson:ipo-objective) rồi [IP2](lesson:ipo-estimation); [SP1](lesson:simpo-objective) rồi [SP2](lesson:simpo-contracts); [KT1](lesson:kto-objective) rồi [KT2](lesson:kto-reference). Đừng chọn chỉ vì cái tên nghe tiện như "không cần mô hình tham chiếu" hay "không cần cặp". Cuối cùng vẫn phải so đầu ra với cùng một ngân sách.

[RM4](lesson:rm-overoptimization) tính phân phối của câu được chọn thay đổi theo $N$ và tách pass@$N$ khỏi độ đúng của câu được chọn. [RM3](lesson:rm-uncertainty) chỉ ra giới hạn khi dùng một nhóm reward model để đo độ tự tin.

Còn nếu bạn định huấn luyện trên dữ liệu đã lọc, [SF1](lesson:sft-objective) và [SF2](lesson:sft-data) định nghĩa loss có giám sát trên tập ấy. Lọc thế nào và cập nhật trọng số ra sao là hai quyết định riêng.

## HF5.9 | Bộ lọc âm thầm đổi cả tỉ lệ câu hỏi

Ở HF5.3 ta thấy lọc làm đổi phân phối câu trả lời. Còn các câu hỏi thì sao? Gọi $d(x)$ là phân phối prompt, $a(x,y)$ là xác suất một câu trả lời được giữ, và $Z_a(x)=\mathbb E_{\pi}[a(x,y)]$ là tỉ lệ được giữ trung bình của prompt $x$. Nếu mỗi prompt chỉ sinh một câu rồi giữ câu đạt, prompt còn lại trong dữ liệu có phân phối tỉ lệ với $d(x)\,Z_a(x)$. Lấy hai nhóm prompt chia đều 50/50, nhóm dễ được giữ $0{,}9$, nhóm khó được giữ $0{,}1$. Sau lọc, tỉ lệ thành 90/10. Bạn chưa hề chủ ý bỏ câu khó, vậy mà chúng gần như biến mất.

Cách chữa tự nhiên là thử lại cho tới khi mỗi prompt có một câu đạt. Tỉ lệ prompt được giữ nguyên, đổi lại bạn trả bằng chi phí: nếu các lần thử độc lập và $Z_a(x)>0$, số lần sinh kỳ vọng là $1/Z_a(x)$, tức khoảng $1{,}11$ lần cho nhóm dễ và 10 lần cho nhóm khó. Thực tế ai cũng đặt mức trần $K$ lần thử, và khi đó một prompt vẫn trắng tay với xác suất $(1-Z_a)^K$. Lặng lẽ bỏ những prompt hết lượt thì tỉ lệ câu hỏi lại lệch lần nữa. Vì vậy sổ chi phí phải có cả những prompt không giữ được câu nào, đừng chỉ đếm token của các câu thắng.

## HF5.10 | Ba kiểu "lọc" cho ba phân phối khác nhau

Tới đây bạn đã gặp hai kiểu lọc. Đặt ngưỡng rồi giữ mọi câu vượt ngưỡng cho một phân phối có điều kiện. Lấy câu cao nhất trong $N$ câu lại cho phân phối của giá trị lớn nhất trong mẫu. Bốc lại theo trọng số từ một tập hữu hạn là kiểu nữa, với cách chuẩn hóa phụ thuộc vào chính tập đó. Nhiều công thức huấn luyện đều gọi bước này là "rejection sampling", nhưng trong thống kê cái tên ấy chỉ một thủ tục rất cụ thể. Muốn mượn lý thuyết của nó, bạn phải viết ra được xác suất chấp nhận thật sự đang dùng.

Thủ tục chính xác trông như sau. Ta sinh câu từ $q$, reward $r$ bị chặn trên bởi $M\ge\max r$, và $\beta>0$. Mỗi câu được giữ với xác suất $a(y)=\exp\big((r(y)-M)/\beta\big)$. Khi đó các câu được giữ tuân theo $q(y)\exp(r(y)/\beta)/Z$, đúng nghiệm tối ưu bạn đã gặp ở HF3, và tỉ lệ giữ trung bình là $Z\exp(-M/\beta)$. Thử với hai câu trả lời: $q=[1/2,1/2]$, $r=[0,\ln3]$, $\beta=1$, $M=\ln3$. Xác suất giữ là $[1/3,1]$. Phần khối lượng được giữ là $1/2\times1/3=1/6$ và $1/2$, cộng lại bằng $2/3$. Vậy câu $B$ chiếm $(1/2)/(2/3)=3/4$. Một ngưỡng cứng hay phép lấy câu cao nhất sẽ không cho ra con số này, trừ khi trùng hợp.

## HF5.11 | Lỗi 1% lớn thành 63% như thế nào

Giờ ghép chuyện bộ chấm nhầm với chuyện $N$ lớn. Giả sử cứ mỗi câu sinh ra, có xác suất $\varepsilon$ gặp một câu lách luật: sai đề, nhưng bộ chấm luôn cho điểm cao hơn mọi câu hợp lệ. Vì ta luôn lấy câu cao nhất, chỉ cần một câu như vậy lọt vào nhóm là nó thắng. Xác suất đó là $1-(1-\varepsilon)^N$. Với $\varepsilon=0{,}01$ và $N=100$, ta được khoảng $0{,}634$. Bộ chấm chỉ hở 1% mà gần hai phần ba số câu đưa tới người dùng là câu lách luật. Con số này đến từ giả định ta tự đặt để thấy cơ chế, chưa phải tỉ lệ lỗi đo được của một reward model nào.

Mô hình thật còn phức tạp hơn: các câu trong nhóm có thể chung đoạn đầu, bị sinh trùng, hay các đề khó dễ khác nhau, nên công thức với một $p$ chung sẽ lệch. Cách chắc chắn nhất là đo thẳng trên câu được chọn, ở đúng giá trị $N$ bạn định dùng, kèm chi phí, độ trễ và một nguồn chấm độc lập. Độ chính xác trên từng cặp của bộ chấm không đủ để ngoại suy ra chất lượng khi $N$ lớn. [RM4](lesson:rm-overoptimization) đi sâu hơn vào phép phân tích này.

## HF5.12 | Ba checkpoint trong một quy trình

Hãy đọc kỹ câu này: "Chúng tôi sinh câu bằng checkpoint $A$, chấm bằng $B$, rồi fine-tune $C$." Đổi $A$ thì dữ liệu đổi, đổi $B$ thì nhãn đổi, đổi $C$ thì điểm xuất phát của trọng số đổi. Nếu vòng sau lại lấy câu trả lời của policy hiện tại đi chấm tiếp, quy trình có thêm nguồn phản hồi mới, nên dù loss vẫn là DPO, nó không còn so được với một lần chạy trên tập cố định. Và khi triển khai, người ta có thể đặt best-of-$N$ lên trên một policy đã qua RL. Đó là hai lớp cải thiện chồng lên nhau; đừng báo nó như mẫu sinh thẳng từ policy.

Muốn khẳng định loss này hơn loss kia, hãy giữ cùng nhóm prompt, cùng cách lấy mẫu, cùng dữ liệu huấn luyện. Nếu buộc phải đổi cách thu dữ liệu hoặc hỏi bộ chấm nhiều hơn, coi phần đó là một yếu tố riêng với ngân sách riêng. Phép phân tích "chọn bằng đáp án" vẫn hữu ích, miễn đừng gọi nó là bộ chọn của hệ thống. Cũng nên lưu cả nhóm câu và cách xử lý hòa điểm, vì thiếu chúng bạn không dựng lại được phân phối của câu được chọn.

## HF5.13 | Học từ câu hay có giống RL không?

SFT trên các câu đã lọc và RL đều khiến mô hình nói giống những câu điểm cao hơn, nên rất dễ coi chúng là một. Khác biệt nằm ở những câu bị loại. SFT chỉ tăng likelihood của câu được giữ; nó không nhận tín hiệu âm từ câu bị loại, không có baseline hay advantage, và kỳ vọng của nó không lấy theo policy hiện tại như gradient RL. Bộ lọc cứng còn vứt luôn các câu sai, dù cách chúng sai có khi rất đáng học. Khi phân tích, hãy tách ba thứ: câu đúng hay không, văn phong ra sao, và nó được giữ với xác suất nào.

Từ đó ta có một thiết kế so sánh gọn: SFT thô, SFT trên dữ liệu lọc, loss trên cặp sở thích, và tối ưu bằng rollout. Việc chọn đầu ra lúc trả lời là một trục riêng, bật tắt được cho cả bốn. Đừng đổi tất cả cùng lúc rồi gán phần thắng cho một cái tên. Sau mỗi lần lọc, xem lại nhóm prompt nào teo đi và những lỗi nào biến khỏi dữ liệu, bởi dữ liệu "sạch" theo bộ chấm có thể kém đại diện hơn cho việc bạn thật sự cần. Bảng tính cuối bài gom lại các con số của HF5.9 đến HF5.11 để bạn kiểm tra.

[[48 code]]
.title HF5 · Lọc, thử lại và loại bỏ chính xác
.prompt Tính tay trước ba kết quả: tỉ lệ prompt sau khi lọc một lượt, xác suất trắng tay của mỗi nhóm khi chỉ được thử tối đa 3 lần, và tỉ lệ câu $B$ trong phép loại bỏ chính xác. Sau đó đổi xác suất giữ của nhóm khó thành $0{,}3$ và đoán con số nào nhúc nhích nhiều nhất.
.explain Với mức trần 3 lần, nhóm dễ gần như luôn có câu ($0{,}001$ trắng tay), còn nhóm khó trắng tay tới $0{,}729$. Dòng cuối cho lại $0{,}634$ của HF5.11. Mọi xác suất đầu vào là số ta đặt ra, không đo từ mô hình nào.
[[/]]

[[49 summary]]
.items
- Best-of-$N$ đổi đầu ra, lọc đổi dữ liệu, còn SFT, DPO và RL mới đổi trọng số. Mỗi kết quả cần ghi rõ nó đến từ bước nào.
- Lọc một lượt làm tỉ lệ prompt lệch theo $d(x)Z_a(x)$. Thử lại giữ được tỉ lệ nhưng tốn trung bình $1/Z_a(x)$ lần sinh, và mức trần số lần thử lại tạo ra prompt trắng tay.
- Loại bỏ chính xác với xác suất $\exp((r-M)/\beta)$ khác với đặt ngưỡng và khác với lấy câu cao nhất trong $N$ câu.
- Margin cao, điểm proxy cao hay "có câu đúng trong nhóm" đều chưa cho biết câu tới tay người dùng tốt tới đâu. Hãy chấm độc lập chính câu đó.
[[/]]

[[50 reflist]]
[[/]]

[[51 quiz]]
.qs
Q: Bạn chỉ chạy best-of-$N$ lúc trả lời người dùng. Trọng số mô hình thay đổi thế nào?
*A) Không đổi gì
B) Đi một bước PPO sau mỗi câu hỏi
C) Chỉ đầu ra reward được fine-tune thêm
D) Đổi giống như SFT trên câu được chọn
E: Best-of-$N$ chỉ sinh nhiều câu rồi chọn một. Muốn trọng số đổi, bạn phải đem các câu ấy đi huấn luyện ở một bước khác.

Q: Trong nhóm có câu đúng, nhưng câu điểm cao nhất lại sai. Báo cáo vẫn ghi "đã chọn đúng". Người viết đã lẫn hai đại lượng nào?
A) Số token đã sinh và số lần chấm
B) Số đề bài và số nhóm câu
C) Số cặp sở thích và số prompt
*D) Pass@$N$ và độ đúng của câu được chọn
E: Pass@$N$ chỉ hỏi trong nhóm có câu đúng không. Bộ chọn thật không được nhìn đáp án, nên nó có thể bỏ qua câu đúng ấy.

Q: Mỗi vòng, bạn sinh cặp mới từ policy hiện tại, chấm lại rồi tối ưu bằng DPO. Nên gọi quy trình này là gì?
A) DPO offline, vì loss không đổi
*B) Thu dữ liệu lặp (online), mỗi vòng dùng loss DPO
C) PPO, vì có rollout mới
D) Best-of-$N$ với $N=2$
E: Cách thu dữ liệu và loss là hai trục riêng. Ở đây loss vẫn là DPO, còn dữ liệu và nhãn được làm mới sau mỗi vòng.

Q: Log-xác suất của câu được chọn và câu bị loại đi từ $[-2,-4]$ sang $[-3,-6]$, mô hình tham chiếu giữ nguyên. Margin DPO ra sao?
A) Giảm, vì câu được chọn khó sinh hơn
B) Không đổi, vì cả hai cùng giảm
*C) Tăng thêm $\beta$
D) Chưa tính được nếu thiếu điểm tham chiếu
E: Hiệu log-xác suất của policy tăng từ 2 lên 3. Phần tham chiếu không đổi nên bị triệt tiêu khi lấy chênh lệch, và margin tăng $\beta\times1$ dù câu được chọn giảm likelihood.

Q: Hai nhóm prompt chia 50/50, tỉ lệ được giữ là $0{,}9$ và $0{,}1$. Mỗi prompt sinh một câu rồi lọc. Trong dữ liệu còn lại, hai nhóm chiếm bao nhiêu?
*A) 90/10
B) 50/50, vì ta chỉ lọc câu trả lời
C) 10/90
D) 60/40
E: Tỉ lệ còn lại đi theo $d(x)Z_a(x)$, tức $0{,}45$ và $0{,}05$. Chuẩn hóa lại thành $0{,}9$ và $0{,}1$: lọc câu trả lời đã kéo theo lọc cả câu hỏi.

Q: Mỗi lần thử được giữ với xác suất $0{,}1$, các lần độc lập. Số lần sinh kỳ vọng để có một câu, và xác suất trắng tay nếu chỉ được thử 3 lần?
A) 1 lần và 0
B) 3 lần và $0{,}001$
C) 10 lần và 0
*D) 10 lần và $0{,}729$
E: Kỳ vọng của phân phối hình học là $1/0{,}1=10$. Trắng tay cả ba lần có xác suất $0{,}9^3=0{,}729$, nên mức trần 3 lần làm mất phần lớn prompt thuộc nhóm này.

Q: Loại bỏ chính xác với $q=[1/2,1/2]$, $r=[0,\ln3]$, $\beta=1$, $M=\ln3$. Tỉ lệ được giữ và phần của câu $B$ trong các câu được giữ là bao nhiêu?
A) $1$ và $1/2$
B) $2/3$ và $1$
*C) $2/3$ và $3/4$
D) $1/2$ và $1$
E: Xác suất giữ là $[1/3,1]$, nhân với $q$ được $[1/6,1/2]$, tổng $2/3$. Chia cho tổng được $[1/4,3/4]$. Câu $A$ vẫn còn mặt, khác hẳn với việc lấy câu cao nhất.

Q: Mỗi câu độc lập có xác suất $0{,}01$ là câu lách luật và luôn được chấm cao nhất. Best-of-100 đưa ra câu lách luật với xác suất nào?
A) $0{,}01$, vì cuối cùng chỉ lấy một câu
*B) $1-0{,}99^{100}\approx0{,}634$
C) $0{,}99^{100}\approx0{,}366$
D) Gần 0, vì càng nhiều câu càng dễ có câu tốt
E: Chỉ cần một câu lách luật lọt vào nhóm là nó được chọn. Xác suất cả 100 câu đều sạch là $0{,}99^{100}$, phần còn lại chính là đáp án.

Q: Bạn sinh câu bằng $A$, chấm bằng $B$, fine-tune $C$ rồi triển khai $C$ kèm best-of-$N$. Báo cáo cần ghi gì?
*A) Cả ba checkpoint, cách chọn lúc trả lời và chi phí từng bước
B) Chỉ checkpoint $C$, vì đó là mô hình được triển khai
C) Tên thuật toán và điểm cuối cùng
D) Số token của những câu được chọn
E: Bộ sinh, bộ chấm, điểm khởi đầu và bộ chọn đều góp phần vào kết quả. Thiếu một mắt xích là người đọc dễ gán hết công cho loss.
[[/]]
