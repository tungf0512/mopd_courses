@lesson mt-stage-objectives | MT1 | Mid-training từ đầu: CPT, DAPT, TAPT và Ranh giới với SFT/RL
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Mid-training là gì, và nó khác SFT hay RL ở đâu?
@short
Mid-training: giai đoạn và mục tiêu
@lede
Bạn có một mô hình đã học xong phần nền, nhưng nó còn yếu ở đúng lĩnh vực bạn cần. Dạy thêm thế nào đây? Trước khi trả lời, ta học cách nhìn xuyên qua cái tên của một giai đoạn huấn luyện để thấy nó thật sự làm gì.
@studio
- Lấy một kho tài liệu y khoa bất kỳ. Hãy giải thích CPT, DAPT, TAPT và SFT sẽ dùng nó khác nhau ra sao: chấm token nào, và đo thành công bằng gì?
- Tự tính lại hai con số $0{,}525$ và $1{,}9/3$ từ bốn loss token trong bài. Chỉ ra bước dịch nhãn, mẫu số và trọng số của từng vị trí.
- Mô hình của bạn yếu ở một việc cụ thể. Hãy viết một thẻ kế hoạch cho giai đoạn huấn luyện thêm: so với cái gì, và kết quả nào sẽ khiến bạn từ bỏ ý tưởng?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Hai nhóm cùng nói "chúng tôi có mid-training" có thể đang làm hai việc rất khác nhau. Bài này cho bạn sáu câu hỏi để đọc bất kỳ giai đoạn huấn luyện nào: xuất phát từ đâu, dữ liệu gì, loss gì, cập nhật ra sao, đánh giá thế nào và đem dùng qua giao diện nào.
.learn
- Phân biệt mid-training, huấn luyện tiếp tục, DAPT và TAPT, và biết mỗi nguồn đã kiểm chứng điều đó trên loại mô hình nào.
- Tính loss khi có mặt nạ, rồi giải thích vì sao đổi dữ liệu, mặt nạ hay mẫu số là đổi mục tiêu, dù vẫn dùng cross-entropy.
- Viết thẻ kế hoạch cho một giai đoạn: lỗ hổng cần lấp, phương án để so, và cách đánh giá sau khi hậu huấn luyện.
.pre F2 cho cross-entropy. F8 cho việc đoán token kế tiếp, kể cả chuyện dịch nhãn thì phải dịch cả mặt nạ. N5 vẽ vòng đời của một mô hình, và SF1 cho loss chỉ chấm phần trả lời.
.next MT2–MT6 lần lượt trả lời từng câu trong sáu câu hỏi. KD1–KD5 đổi nơi phát ra tín hiệu dạy sang một teacher, còn RLHF và RLVR đổi sang phần thưởng.
[[/]]

## MT1.1 | Khoảng giữa của vòng đời mô hình

Một học sinh học xong chương trình phổ thông có thể học thêm một năm chuyên toán trước khi đi làm. Với mô hình ngôn ngữ, quãng học thêm ấy thường được gọi là **mid-training**: một hoặc vài giai đoạn huấn luyện sau khi mô hình đã có nền rộng, nhằm bổ sung một lĩnh vực, một năng lực, dữ liệu sạch hơn hoặc khả năng đọc văn bản dài hơn.

Chỗ này rất dễ hiểu lầm: mid-training là tên người ta đặt cho một *quãng* trong công thức huấn luyện, không phải tên của một thuật toán với loss cố định. Hai nhóm có thể kẻ ranh giới trước, giữa và sau ở những chỗ khác nhau, dù cả hai đều đang đoán token kế tiếp trên một phần dữ liệu.

N5 đã vẽ vòng đời ấy thành bốn chặng: pretraining, mid-training nếu có, SFT, rồi học từ sở thích và RL. Nhánh MT1–MT6 phóng to chặng thứ hai, đúng chỗ có chữ "nếu có". Ta sẽ lần lượt hỏi: mô hình xuất phát từ đâu, ta muốn đổi năng lực nào, dữ liệu và loss nào tạo ra tín hiệu, cập nhật với lịch và trạng thái nào, kỹ năng cũ còn không, và giai đoạn sau có thật sự được lợi không.

Chữ "nếu có" ấy đáng để ý. Khi bạn chưa chỉ ra được một lỗ hổng đo được thì chưa cần thêm giai đoạn nào cả, dù sơ đồ có vẽ sẵn một ô cho nó.

[[5 anim]]
% scene=forget id=anim-mt-stage-objectives-1
.lens Mỗi giai đoạn nâng một kỹ năng lên. Hãy để ý xem kỹ năng nào đang mòn đi cùng lúc.
[[/]]

[[6 conceptlab]]
% model=retention id=mt-stage-objectives-lab-1
.lens Kéo trọng số của dữ liệu mới. Việc mới tốt lên bao nhiêu, và việc cũ phải trả giá bao nhiêu?
[[/]]

## MT1.2 | CPT, DAPT, TAPT: ba cái tên hay đi cùng nhau

Đọc bài báo về chủ đề này, bạn sẽ gặp ngay ba chữ viết tắt, xếp từ rộng tới hẹp.

- CPT (*continued pretraining*) là cái tên rộng nhất: lấy một mô hình đã huấn luyện rồi học tiếp bằng mục tiêu kiểu tiền huấn luyện, tức là đoán chữ trong văn bản.
- DAPT (*domain-adaptive pretraining*) là học tiếp trên văn bản của một lĩnh vực, chẳng hạn báo cáo y khoa.
- TAPT (*task-adaptive pretraining*) hẹp hơn nữa: học tiếp trên chính các đầu vào huấn luyện chưa gán nhãn của một nhiệm vụ. Nếu nhiệm vụ là phân loại báo cáo X-quang, mô hình được đọc các báo cáo ấy mà không được thấy nhãn phân loại.

Gururangan và cộng sự nghiên cứu các lựa chọn này trên RoBERTa, một mô hình học bằng cách điền vào chỗ trống. Đó là nền tảng tốt để hiểu ý tưởng, nhưng mô hình sinh văn bản ngày nay học theo kiểu khác, nên đừng bê nguyên mức cải thiện của họ sang.

"Chưa gán nhãn" nghe như không có gì để chấm. Thật ra đáp án nằm ngay trong văn bản. Với mô hình nhân quả, loại chỉ được nhìn các token đứng trước như GPT, đáp án là token kế tiếp. Với mô hình điền chỗ trống, đáp án là những chữ bị che.

Từ đây nảy ra một câu hỏi nhạy cảm: đầu vào của tập test cũng "chưa gán nhãn", vậy có được cho TAPT đọc không? Trong cách đánh giá thông thường thì không. Nếu bạn cố ý cho mô hình đọc trước đầu vào test (cách đánh giá gọi là transductive), hãy viết rõ ra. Người đọc cần biết cách chia dữ liệu và cách chấm, chứ không chỉ tên của kho văn bản.

## MT1.3 | Sáu câu hỏi để đọc một công thức huấn luyện

Ba cái tên vừa rồi chỉ nói về dữ liệu được đọc. Chúng bỏ ngỏ gần hết những thứ còn lại, nên khi đọc hoặc viết một công thức, hãy ghi đủ sáu mục:

1. Điểm xuất phát: huấn luyện tiếp từ checkpoint nào?
2. Phân phối dữ liệu: mô hình gặp những văn bản gì, nhiều ít ra sao?
3. Mục tiêu và mặt nạ: loss nào, và token nào được chấm?
4. Quy tắc cập nhật và ngân sách: optimizer nào, lịch learning rate nào, bao nhiêu token?
5. Cách đánh giá: đo gì, đo vào lúc nào?
6. Giao diện khi đem dùng: tokenizer, khuôn hội thoại và cách cắt ngữ cảnh.

Đổi bất kỳ mục nào cũng có thể đổi kết quả. Bắt đầu từ mô hình gốc hay từ mô hình đã biết trò chuyện là hai thí nghiệm khác nhau. Cùng một bộ hội thoại, bạn có thể chấm mọi token hoặc chỉ chấm phần trả lời. Thậm chí trọng số y hệt nhau mà đổi tokenizer, khuôn hội thoại hay cách cắt ngữ cảnh thì mô hình cũng cư xử khác.

Sáu câu hỏi ấy cũng gỡ được một nhầm lẫn hay gặp: nghĩ rằng mid-training đồng nghĩa với cập nhật toàn bộ tham số, hoặc với LoRA, distillation, RL. Mỗi thứ đó là một lựa chọn riêng về tham số nào được học, tín hiệu lấy từ đâu và tối ưu thế nào, và lựa chọn nào cũng có thể xuất hiện trong một giai đoạn giữa.

Còn nếu bạn chỉ đổi prompt hoặc thay kho tài liệu tra cứu lúc suy luận thì trọng số vẫn nguyên, chưa có huấn luyện nào ở đây.

## MT1.4 | Cùng là cross-entropy, sao lại học ra điều khác?

Trong sáu mục, mục thứ ba hay bị ghi vội nhất. Nhiều báo cáo viết gọn "chúng tôi vẫn dùng cross-entropy", như thể mục tiêu chưa hề đổi. Để xem câu ấy bỏ sót gì, ta viết ra loss của cả giai đoạn, khi dữ liệu đến từ nhiều lĩnh vực:

$$L(\theta)=\sum_d\lambda_d\,\mathbb{E}_{x\sim D_d}\Big[\sum_t\frac{m_t\,\ell_t(\theta;x)}{Z(x)}\Big]$$

Đọc từ trong ra ngoài. $\ell_t$ là loss của token thứ $t$ trong tài liệu $x$, và đây là chỗ duy nhất có cross-entropy. Nhân nó với $m_t$, bằng 1 nếu token được chấm và bằng 0 nếu bỏ qua. Cộng lại rồi chia cho mẫu số $Z(x)$, thường là số token được chấm. Ký hiệu $\mathbb{E}_{x\sim D_d}$ nghĩa là lấy trung bình trên các tài liệu bốc từ lĩnh vực $d$. Cuối cùng, mỗi lĩnh vực nặng nhẹ theo $\lambda_d$.

Vậy quanh cross-entropy có ba nút là $m_t$, $Z$ và $\lambda_d$. Vặn nút nào cũng đổi điều mô hình được dạy.

Lấy một mẫu có bốn target, tức bốn token cần đoán, với loss lần lượt là $(0{,}2;\ 0{,}6;\ 1{,}0;\ 0{,}3)$. Chấm cả bốn thì trung bình là $2{,}1/4=0{,}525$. Giờ giả sử target đầu tiên thuộc phần prompt nên không chấm, như SFT vẫn làm ở SF1. Bỏ $0{,}2$ khỏi tử số, và mẫu số còn 3: $1{,}9/3\approx0{,}6333$.

Loss vừa tăng, mà mô hình không hề đổi một tham số nào. Ta chỉ bỏ đi một câu hỏi dễ. Vì vậy hai loss tính với hai mặt nạ khác nhau thì không so được với nhau. Lab còn in ra trọng số của từng vị trí để bạn thấy lực học dồn về đâu.

:::slow Bốn target ấy từ đâu ra, khi chuỗi có năm token?
Đánh số năm token từ 0 tới 4. Hai token đầu là lời người dùng, ba token sau là lời trợ lý, nên mặt nạ gốc là $(0,0,1,1,1)$. Mô hình đọc token 0 để đoán token 1, đọc tới token 1 để đoán token 2, cứ thế. Không ai phải đoán token 0, vì trước nó chẳng có gì. Vậy target là token 1 tới 4, và mặt nạ của chúng là $(0,1,1,1)$: bỏ phần tử đầu, giống phép `raw_mask[1:]` ở SF1.5.
:::

## MT1.5 | Dữ liệu trông giống hội thoại, vậy có phải là SFT?

Mặt nạ $(0,1,1,1)$ vừa rồi trông y hệt mặt nạ của SFT. Thế thì giai đoạn ấy là SFT chăng? Phản xạ tự nhiên là nhìn định dạng: có vai người dùng và trợ lý thì gọi là SFT, văn bản trơn thì gọi là tiền huấn luyện. Phần lớn trường hợp cách đoán ấy đúng, vì SFT thường dạy trả lời theo chỉ dẫn, còn huấn luyện tiếp tục thường mở rộng vốn hiểu biết. Nhưng một giai đoạn giữa hoàn toàn có thể chứa lời giải viết dưới dạng hội thoại, và một bộ SFT cũng có thể rất rộng. Muốn chắc, hãy hỏi: token nào có loss, mô hình được đọc phần đầu nào, và ta đang tối ưu kỳ vọng của đại lượng gì?

Với RL cũng thế. RL cần reward, tức điểm chấm, trên các chuỗi do chính mô hình đang học sinh ra, nên đổi tên một file lời giải thành "dữ liệu RL" không biến nó thành RL. Khi mô hình học từng token trong lời giải của teacher, đó là học có giám sát hoặc distillation: mô hình không tự thử cách giải nào, cũng không ai hỏi bước nào có công. MT5 sẽ đi tiếp với lời giải tổng hợp, từ nguồn gốc, bộ kiểm tra tới mặt nạ.

:::far Cùng một tổng, thay hai chỗ
Trong $\sum_t m_t\ell_t$, mỗi $\ell_t$ là $-\log$ xác suất của token đích. Thay token đích ấy bằng cả một phân phối do teacher đưa ra, ta có loss distillation ở KD1. Để mô hình tự viết chuỗi, rồi đổi $m_t$ từ 0 hoặc 1 thành một con số đo câu ấy tốt tới đâu, ta tới gần policy gradient; R3.6 xếp SFT và GRPO vào chung một bảng theo cách này. Khi tới đó, thử hỏi: vì sao con số ấy được phép âm?
:::

## MT1.6 | Hai mô hình thật, hai nghĩa của cùng một từ

Chuyện một cái tên mang nhiều nghĩa không chỉ có trên giấy. Báo cáo OLMo 2 gọi giai đoạn thứ hai của họ là mid-training: dữ liệu chọn lọc hơn, learning rate hạ dần. SmolLM3 cũng dùng từ này, nhưng để chỉ việc thích nghi với ngữ cảnh dài và dữ liệu suy luận, sau đó mới tới SFT và học từ sở thích. Cả hai đều dùng từ hợp lý. Chúng cho thấy một họ các cách làm, chưa phải một tiêu chuẩn về số giai đoạn, tỉ lệ dữ liệu hay thứ tự.

Bởi vậy khi đọc báo cáo kỹ thuật, hãy ghi phiên bản và bảng các giai đoạn của *chính* mô hình đó. Ngay cả hai checkpoint cùng kiến trúc, một trước và một sau khi hạ learning rate, cũng đã có lịch sử optimizer khác nhau. Còn khi trang giới thiệu chỉ viết "đã mid-train" mà không nói mặt nạ hay lịch huấn luyện, câu trả lời trung thực là "chưa rõ", đừng lấy thông tin của mô hình cùng họ điền vào.

Riêng các con số tính tay trong nhánh này đều là số giả định, bạn đừng trích như kết quả của một mô hình nào.

## MT1.7 | Khi nào thì đáng huấn luyện thêm?

Giả sử trợ lý của bạn trả lời sai giá sản phẩm vì bảng giá đổi mỗi tuần. Huấn luyện thêm sẽ luôn chạy sau thực tế, còn tra cứu tài liệu thì lấy được bản mới nhất. Nếu nó biết nội dung mà trình bày sai mẫu, SFT gần mục tiêu hơn. Còn nếu nó lạ lẫm với cả một lĩnh vực, hoặc chưa quen đọc văn bản dài, thì huấn luyện tiếp tục là một giả thuyết đáng thử. Gọi là giả thuyết vì cả ba hướng đều là thí nghiệm để đem so, chưa phải đáp án sẵn cho mọi lĩnh vực.

Trước khi chạy, hãy viết một thẻ kế hoạch: kết quả khi không huấn luyện thêm, năng lực muốn nâng, mức suy giảm chấp nhận được ở kỹ năng cũ, dữ liệu, mục tiêu, checkpoint và giao diện, ngân sách, lúc nào thì dừng.

Quan trọng nhất là dòng cuối: **kết quả nào sẽ khiến bạn bỏ ý tưởng này?** Viết nó trước khi thấy số liệu. Sau đó đánh giá hai lần, một lần ngay sau giai đoạn, một lần sau khi cả hai phương án đi qua cùng bước hậu huấn luyện như ở MT6, vì loss trên kho văn bản giảm chưa chắc làm trợ lý cuối cùng tốt hơn.

Khi viết mục "mục tiêu", hãy mượn cách ghi nhãn và mặt nạ của [F8](lesson:g1-sampling) và [SF1](lesson:sft-objective). Khi viết mục "năng lực muốn nâng", [KD5](lesson:kd-capacity) nhắc một câu dễ quên: mô hình cỡ này có đủ sức chứa thêm năng lực ấy không.

## MT1.8 | Một kho tài liệu, hai câu hỏi

Ta thử viết tấm thẻ ấy cho một trường hợp hay gặp. Bạn có trong tay tài liệu chuyên ngành và một bộ câu hỏi thật của người dùng. Cho mô hình đoán token trên tài liệu là hỏi: đọc thêm có giúp nó nắm và dùng được nội dung ngành không? Dạy nó trả lời rồi kiểm tra trên bộ câu hỏi là hỏi thêm: nó có biết làm theo yêu cầu không? Hai việc bổ sung cho nhau, và cùng mang tên một ngành không làm chúng thành một. Trước khi đặt tên cho lần chạy, hãy ghi dữ liệu đến từ đâu và mỗi giai đoạn được đánh giá ra sao.

Điểm xuất phát cũng đổi cách đọc kết quả. Mô hình gốc chưa từng thấy khuôn hội thoại mà trả lời lộn xộn thì chưa có nghĩa là nó không học được kiến thức mới. Ngược lại, nếu bạn bắt đầu từ mô hình đã biết trò chuyện, hãy kiểm tra xem học tiếp có làm hỏng nếp trò chuyện ấy không. MT6 yêu cầu đo cả checkpoint giữa chừng lẫn sản phẩm cuối, chính là để hai chuyện này lộ ra.

[[28 code]]
.title MT1 · Cùng bốn loss, hai mặt nạ
.prompt Tính tay hai loss trung bình cho dãy $(0{,}2;\ 0{,}6;\ 1{,}0;\ 0{,}3)$: khi chấm cả bốn target, và khi chỉ chấm phần trợ lý. Chú ý mặt nạ gốc có năm vị trí mà chỉ có bốn target, nên nó phải dịch cùng nhãn. Sau đó bỏ thêm một vị trí khác và đoán loss sẽ tăng hay giảm.
.explain Kết quả là $0{,}525$ và $0{,}633333$. Các loss được cho sẵn, không có mô hình nào chạy ở đây. Điều cần thấy là con số thay đổi chỉ vì tập target và mẫu số thay đổi.
[[/]]

[[29 summary]]
.items
- Mid-training là tên của một quãng trong công thức huấn luyện. Không có loss hay thứ tự giai đoạn nào bắt buộc cho mọi mô hình.
- CPT, DAPT, TAPT khác nhau ở dữ liệu được đọc. Dữ liệu chưa gán nhãn vẫn tạo ra target, và việc có đọc đầu vào test hay không phải nói rõ.
- Muốn biết một giai đoạn thật sự làm gì, hãy xem sáu thứ: điểm xuất phát, dữ liệu, mục tiêu và mặt nạ, cách cập nhật, cách đánh giá và giao diện sử dụng.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Đọc thấy một mô hình "có mid-training", bạn biết chắc điều gì về loss của giai đoạn ấy?
A) Nó là cross-entropy trên mọi token
*B) Chưa biết gì chắc, phải xem dữ liệu, mặt nạ và cách cập nhật
C) Nó là PPO với một reward model
D) Nó chỉ cập nhật các tham số LoRA
E: Mid-training chỉ nói giai đoạn ấy nằm ở quãng nào. Thuật toán, tham số được học và token được chấm đều phải đọc trong công thức cụ thể.

Q: Trong nghiên cứu của Gururangan và cộng sự, TAPT học tiếp trên dữ liệu nào?
A) Toàn bộ tập test được giữ riêng
B) Các nhãn reward của nhiệm vụ
*C) Đầu vào huấn luyện của nhiệm vụ, không kèm nhãn
D) Các token ngẫu nhiên
E: Họ dùng đầu vào của tập huấn luyện. Nếu ai đó cho mô hình đọc cả đầu vào test thì đó là một cách đánh giá khác và phải nói rõ.

Q: Loss của bốn target là $(0{,}2;\ 0{,}6;\ 1;\ 0{,}3)$, mặt nạ là $(0,1,1,1)$. Loss trung bình là bao nhiêu?
A) $0{,}525$
B) $1{,}9$
C) $2{,}1/3$
*D) $1{,}9/3\approx0{,}6333$
E: Bỏ $0{,}2$ khỏi tử số thì cũng phải bỏ vị trí đó khỏi mẫu số. Còn lại ba target được chấm.

Q: Mặt nạ phần trợ lý trên năm vị trí gốc là $(0,0,1,1,1)$. Mặt nạ cho bốn target "đoán token kế tiếp" là gì?
*A) $(0,1,1,1)$
B) $(0,0,1,1)$
C) $(1,1,1,1)$
D) $(0,0,0,0)$
E: Target là các vị trí từ 1 tới 4, tức `labels[1:]`. Mặt nạ đi theo target nên cũng bỏ phần tử đầu.

Q: Mô hình học lời giải của teacher bằng cross-entropy trên từng token. Có phải RLVR không?
A) Phải, nếu lời giải đủ dài
*B) Không, vì thiếu rollout của policy và mục tiêu dựa trên reward
C) Phải, nếu dữ liệu ở dạng hội thoại
D) Phải, nếu teacher rất mạnh
E: Target đến từ đâu là một chuyện, tối ưu theo reward trên chuỗi tự sinh là chuyện khác. Ở đây ta chỉ có học có giám sát hoặc distillation.

Q: Hai lần chạy dùng hai mặt nạ khác nhau và báo hai loss khác nhau. Bạn kết luận được gì ngay?
A) Lần có loss thấp hơn cho mô hình tốt hơn
B) Hai lần chạy có cùng mục tiêu
*C) Chưa xếp hạng được, phải xem target, mẫu số và điểm nhiệm vụ
D) Kỹ năng cũ đã được giữ nguyên
E: Hai trung bình ấy đang trả lời hai bộ câu hỏi khác nhau. Ví dụ trong bài cho thấy loss có thể tăng từ $0{,}525$ lên $0{,}6333$ mà mô hình không đổi.
[[/]]
