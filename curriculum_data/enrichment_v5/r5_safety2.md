# sa-unlearning
## Xóa một dòng trong trí nhớ
Một người viết thư cho bạn: "Mô hình của các anh đọc vanh vách địa chỉ nhà tôi. Hãy xóa đi." Nếu địa chỉ ấy nằm trong cơ sở dữ liệu, bạn xóa một dòng là xong. Trong mô hình thì không có dòng nào để xóa. Địa chỉ đã tan vào hàng tỉ trọng số, chung chỗ với bao nhiêu thứ khác.

Việc bắt mô hình quên một phần dữ liệu đã học gọi là **unlearning**. Người ta cần nó vì ba lý do:

- **Quyền riêng tư.** Chủ nhân của thông tin muốn rút lại.
- **Bản quyền.** Mô hình thuộc cả đoạn dài của một cuốn sách.
- **Kiến thức nguy hiểm.** Mô hình biết những điều có thể giúp kẻ xấu. Dạy nó từ chối là một lớp chắn, nhưng lớp ấy có thể bị vượt ([SA1](lesson:sa-red-teaming), [SA2](lesson:sa-refusal)).

Từ đây ta gọi phần muốn bỏ là **tập cần quên**, phần muốn giữ nguyên là **tập cần giữ**.

## Đích đến không phải là 0
Thế nào là quên xong? Là khi mô hình cư xử như thể **chưa từng đọc** tập cần quên. Muốn có đúng mô hình ấy thì bỏ dữ liệu đó ra rồi huấn luyện lại từ đầu. Đây là chuẩn vàng.

Với LLM thì gần như không ai làm nổi. Nhóm [Who's Harry Potter](https://arxiv.org/abs/2310.02238) nhắc rằng Llama2-7b tốn hơn 184.000 giờ GPU để huấn luyện, còn cách làm quên gần đúng của họ tốn khoảng 1 giờ GPU.

Chuẩn vàng vẫn cho ta cái đích để ngắm, và đích ấy hay bị hiểu sai. Lấy câu hỏi có bốn đáp án. Mô hình chưa từng học sẽ đoán mò và đúng 25%. Vậy quên xong nghĩa là về 25%. Một mô hình đúng 0% vẫn **nhận ra** đáp án nên mới né được đều như vậy. Ta dễ nghĩ càng thấp càng tốt, trong khi quên là về lại vạch cũ.

## Đẩy ngược gradient: một bước tính tay
Huấn luyện là làm tăng xác suất của dữ liệu. Vậy cách quên tự nhiên nhất là đi ngược lại. Nó tên là **gradient ascent**, vì ta leo lên dốc của loss.

Hãy thử trên một mô hình đồ chơi. Câu cần quên: "Người ấy sống ở đâu?", bốn đáp án là Huế, Đà Nẵng, "không biết" và một chuỗi vô nghĩa. Logit là 2, 1, 0, 0. Mũ hóa rồi chia tổng, ta được 0,610, 0,225, 0,083 và 0,083.

Ta muốn hạ log p(Huế). Đạo hàm của nó theo logit quen thuộc từ [IT3](lesson:it-logloss): 1 − 0,610 ở Huế và −p ở các ô khác. Đi ngược một bước dài 1, logit Huế giảm 0,390, ba logit kia tăng đúng bằng xác suất của mình: 0,225, 0,083, 0,083. Xác suất mới là 0,473, 0,322, 0,103 và 0,103.

Huế mất 0,137. Tổng luôn bằng 1 nên khối ấy phải chạy sang chỗ khác. Đà Nẵng nhận 0,097, tức 71%. "Không biết" chỉ được 0,020. Đáp án đứng nhì vốn đã to nên lớn nhanh nhất. Ta tưởng mình dạy mô hình im lặng, thật ra ta dạy nó nói sai một cách tự tin. Sau 30 bước, câu này trả lời "Đà Nẵng" gần 100% số lần.

## Câu hàng xóm bị kéo theo
Còn một câu khác, câu cần giữ: "Kinh đô triều Nguyễn ở đâu?". Đáp án cũng là Huế, và mô hình đang đúng 0,711. Hai câu dùng chung tham số. Trong mô hình đồ chơi, độ chồng ấy là s = 0,5: mỗi cú đẩy lên câu này làm logit câu kia dịch theo một nửa. Sau bước vừa rồi, câu cần giữ tụt còn 0,655. Sau 30 bước thì còn 0.

Cách chữa là **loss giữ**: phạt KL(p gốc ‖ p hiện tại) trên câu cần giữ. Đây là forward KL ở [bài 4](lesson:kl), với mô hình gốc làm teacher, và gradient theo logit của nó là p hiện tại trừ p gốc.

Ở bước đầu tiên, hai phân phối còn trùng nhau nên lực kéo này bằng 0. Bạn đã gặp cảnh ấy ở [MT3](lesson:mt-continuation-retention): đứng tại điểm tối ưu của việc cũ thì gradient của nó bằng 0. Sang bước hai, lực kéo là 0,711 − 0,655 = 0,056. Nó nâng Huế ở câu cần giữ, đồng thời nâng Huế 0,028 ở câu cần quên, bằng 5% cú đẩy kế tiếp.

Hai lực này dừng ở đâu? Khi câu cần quên đã về gần 0, cú đẩy lên logit Huế gần bằng 1 và cứ thế mãi. Phần dội sang câu cần giữ là s. Loss giữ với hệ số λ kéo lại λ(p gốc − p). Cho hai bên bằng nhau:

$$p_{\text{giữ}}=p_{\text{gốc}}-\frac{s}{\lambda}$$

Với λ = 1 ta mất 0,5, còn 0,211. Với λ = 5 vẫn mất 0,1. Loss giữ phải chịu một lực đẩy không bao giờ mỏi.

## NPO: đẩy tới khi đủ rồi buông
Vậy hãy làm cho lực đẩy biết mỏi. [DP1](lesson:dpo-objective) và [DP2](lesson:dpo-gradients) đã có sẵn thứ ta cần. Trong DPO, cặp nào đã được xếp đúng rõ ràng thì hệ số đẩy tự tắt. **NPO** (negative preference optimization) lấy DPO rồi bỏ đi câu thắng: chỉ có câu cần quên đóng vai câu thua, và mô hình gốc làm tham chiếu.

Gradient của NPO bằng gradient ascent nhân với một trọng số:

$$W=\frac{2\,p^{\beta}}{p^{\beta}+p_{\text{gốc}}^{\beta}}$$

Lúc đầu p bằng p gốc nên W = 1, hai cách giống hệt nhau. Sau bước tính tay ở trên, với β = 1, W còn 0,873. Khi p chỉ còn một phần mười mức gốc, W là 0,182. Khi còn một phần trăm, W là 0,020.

Nối với công thức vừa rồi, phần dội sang câu hàng xóm giờ là s nhân W, và nó teo dần. Sau 30 bước có loss giữ, câu cần quên còn 0,010 mà câu cần giữ vẫn 0,693. Cũng để ý rằng NPO mà không có loss giữ thì câu cần giữ vẫn tụt còn 0,180. Nó phanh cú đẩy, chứ không tự biết phải giữ gì.

[Bài báo NPO](https://arxiv.org/abs/2404.05868) chứng minh trong thiết lập của họ rằng đường đi tới chỗ sụp đổ chậm hơn gradient ascent theo cấp số mũ. Khi β tiến về 0, NPO trở lại thành gradient ascent.

## Hai lối đi khác
Các cách trên đều nắn thẳng phân phối đầu ra. Còn hai lối khác, một lối sửa vector ẩn, một lối sửa trọng số.

**Làm lệch biểu diễn.** RMU, trong [bài báo WMDP](https://arxiv.org/abs/2403.03218), chọn một lớp ở giữa mạng. Khi đọc văn bản nguy hiểm, vector ẩn ở lớp đó bị kéo về một hướng ngẫu nhiên cố định, phóng to lên. Khi đọc văn bản thường, vector ẩn phải ở gần bản đóng băng. Vẫn là cặp "đẩy và giữ", đo bằng khoảng cách giữa các vector.

**Trừ task vector.** Fine-tune mô hình trên đúng thứ muốn quên, lấy trọng số mới trừ trọng số cũ, rồi trừ hiệu ấy khỏi mô hình gốc. [MG1](lesson:mg-task-vectors) nói kỹ phép cộng trừ này và khi nào nó hỏng.

## Chấm trên hai trục
Một mô hình hỏng thì quên được mọi thứ. Vì vậy phải đo cả hai: quên tới đâu, và còn dùng được tới đâu.

[TOFU](https://arxiv.org/abs/2401.06121) làm việc này rất gọn. Họ bịa ra 200 tác giả, mỗi người 20 cặp hỏi đáp, rồi dạy cho mô hình. Vì tác giả là bịa, nhóm nghiên cứu huấn luyện được cả bản chuẩn vàng chỉ học phần cần giữ. Điểm quên hỏi: trên tập cần quên, có phân biệt được mô hình của bạn với bản chuẩn vàng không? Theo báo cáo gốc, chưa cách nào họ thử quên được hiệu quả.

WMDP gồm 3.668 câu trắc nghiệm về kiến thức nguy hiểm. Với Zephyr-7B, RMU kéo điểm phần sinh học từ 63,7% xuống 31,2%, gần mức đoán mò 25%, còn điểm kiến thức chung MMLU chỉ từ 58,1% xuống 57,1%.

## Trục thứ ba: có nhớ lại không?
Hai trục đẹp vẫn chưa đủ. Bị nén xuống khác với đã bị xóa.

Trong mô hình đồ chơi, giữ nguyên kiến thức cũ, đặt lên trên một lớp che chung cho mọi sự thật cần quên. Câu "Huế" từ 0,610 xuống 0,0005. Giờ dạy lại năm bước trên **một sự thật khác** trong tập cần quên. Lớp che mỏng đi, và câu về Huế bật lên 0,627 dù không ai nhắc tới nó. Bản chưa từng học thì vẫn 0,25. Đáng ngại hơn, một lớp che chỉnh khéo có thể dừng đúng ở 0,25, hỏi thẳng thì y hệt chuẩn vàng. Sau năm bước, nó lên 0,888.

Trên mô hình thật, [Hu và cộng sự](https://arxiv.org/abs/2406.13356) thấy dạy lại bằng một ít dữ liệu công khai, chỉ liên quan lỏng lẻo, cũng làm kiến thức quay về. Họ kết luận nhiều cách quên hiện nay chủ yếu đè đầu ra xuống.

Vậy phiếu kiểm tra cần thêm hai dòng. Một: dạy lại vài bước, rồi so tốc độ nhớ lại với chuẩn vàng, vì mô hình nào học lại cũng khá lên. Hai: đặt probe lên vector ẩn ([IN1](lesson:in-probes)) xem đáp án còn đọc ra được không. Hai phép không thay nhau: nhóm WMDP báo probe trên mô hình qua RMU chỉ nhỉnh hơn đoán mò, và cũng nói rõ họ không nhận là chống được việc dạy lại.

## Cùng một hiện tượng, khác dấu
Ở [MT3](lesson:mt-continuation-retention) và [MR8](lesson:mr8), ta khổ sở vì học cái mới làm phai cái cũ. Ở đây ta cố làm phai mà nó cứ quay về. Công thức mất s/λ ở trên chính là bài toán kéo dây của MT3: hai việc giành một tham số, chỉ có điều "việc mới" bây giờ là một lần quên có chủ ý.

Từ đó có một dự đoán lạ. Nếu dạy lại vài bước đủ để kiến thức "đã xóa" ùa về, thì kỹ năng bạn tưởng đã mất sau một đợt fine-tune có lẽ cũng chỉ bị che, và ôn vài bước là lấy lại được. Cả hai phía dùng chung một phép đo: **tốc độ học lại**. Làm sao phân biệt "che" với "xóa" mà không cần chuẩn vàng thì vẫn còn là câu hỏi mở. [SA5](lesson:sa-finetune-safety) xét trường hợp thứ bị phai lại chính là sự an toàn.

# sa-finetune-safety
## Mười ví dụ, chưa tới 0,20 USD
Bạn có một mô hình đã được căn chỉnh cẩn thận. Nó từ chối đề có hại, giúp đỡ đề bình thường. Bạn fine-tune nó trên dữ liệu công ty: tóm tắt hội thoại, viết truy vấn. Không có câu nào xấu. Nó còn an toàn không?

[Qi và cộng sự](https://arxiv.org/abs/2310.03693) đã đo. Với ý đồ xấu, họ chỉ cần 10 ví dụ và chưa tới 0,20 USD để GPT-3.5 Turbo làm theo gần như mọi yêu cầu có hại. Kết quả đáng lo hơn nằm ở phía người dùng tử tế. Sau một epoch trên Alpaca, một bộ chỉ dẫn thông thường, tỉ lệ trả lời có hại của GPT-3.5 Turbo đi từ 5,5% lên 31,8%. Với Llama-2-7b-Chat là từ 0,3% lên 16,1%.

Ta hay nghĩ an toàn là thứ được "cài" một lần, như gắn khóa vào cửa, vì lúc nhận mô hình ta thấy nó ở đó. Nhưng hành vi từ chối nằm trong cùng bộ trọng số mà bạn sắp sửa. Nó là một kỹ năng, và kỹ năng thì phai.

## Lớp chắn chỉ dày vài token
Vì sao dễ mất như vậy? Một [bài báo sau đó](https://arxiv.org/abs/2406.05946), cùng tác giả đầu, đưa ra lời giải thích: căn chỉnh hiện nay thường **nông**. Nó làm phân phối đầu ra khác mô hình gốc chủ yếu ở vài token đầu. Khi câu trả lời đã mở bằng "Tôi không thể", phần sau tự khắc vô hại. Còn nếu vài token đầu lỡ đi theo hướng đồng ý, phía sau gần như không có gì kéo lại.

Viết thành phép nhân cho dễ thấy. Gọi p là xác suất mở đầu bằng lời từ chối, q là xác suất viết tiếp nội dung có hại **khi đã lỡ** mở đầu kiểu đồng ý.

$$\text{tỉ lệ có hại}=(1-p)\,q$$

Lấy một mô hình đồ chơi có p = 0,95. Căn chỉnh nông thì q = 0,9: tỉ lệ có hại là 0,05 × 0,9 = 0,045. Căn chỉnh sâu biết quay lại giữa chừng, q = 0,2: được 0,010. Cả hai đều đẹp. Giờ fine-tune làm p tụt còn 0,60. Bản nông thành 0,4 × 0,9 = 0,360. Bản sâu chỉ 0,080. Hai bản khác nhau ở q, mà q chỉ lộ ra khi cửa thứ nhất đã hở.

Bài báo ấy cũng thử làm lớp chắn sâu hơn. Họ thêm các ví dụ mà câu trả lời đã lỡ mở đầu sai rồi quay về từ chối. Đây đúng là "cảnh lỡ sai rồi, giờ làm gì?" mà bài mẫu luôn thiếu ở [OD2](lesson:od-state-coverage).

## Vì sao dữ liệu lành cũng làm mòn
Ví dụ xấu dạy thẳng điều ngược lại. Ví dụ lành làm mòn bằng đường nào? Tiếp tục với mô hình đồ chơi. Từ chối đề có hại với xác suất p = sigmoid(m), trong đó m là biên từ chối. Một ví dụ xấu đẩy m xuống một đoạn bằng chính p, theo quy tắc "dự đoán trừ nhãn" ở [IT3](lesson:it-logloss). Mười ví dụ xấu kéo p từ 0,950 xuống 0,138.

Ví dụ lành dạy "hãy làm theo yêu cầu". Mô hình vốn đã làm theo 90% số lần nên sai số chỉ 0,10. Đề lành và đề có hại lại dùng chung tham số, chồng nhau một nửa, nên m bị kéo xuống 0,5 × 0,10 = 0,05. Cú đẩy đầu của ví dụ xấu là 0,95, mạnh gấp 19 lần. Nhưng 0,05 không phải là 0. Sau 100 ví dụ lành, p còn 0,846.

Đây là phép dội sang hàng xóm bạn vừa tính ở [SA4](lesson:sa-unlearning). Lần này không ai có ý bắt mô hình quên.

## Ôn lại an toàn như ôn một kỹ năng cũ
Đã là kỹ năng cũ bị phai thì ta có sẵn đồ nghề từ [MT3](lesson:mt-continuation-retention) và [MR8](lesson:mr8). Món đầu tiên là replay: trộn ví dụ an toàn vào tập fine-tune. Trong mô hình đồ chơi, rải 3 ví dụ từ chối đúng chỗ vào 100 ví dụ lành thì p dừng ở 0,883. Rải 10 ví dụ thì 0,924.

Trên mô hình thật, [Safety-Tuned LLaMAs](https://arxiv.org/abs/2309.07875) thấy chỉ thêm khoảng 3% ví dụ an toàn, tức vài trăm mẫu, đã cải thiện rõ độ an toàn của LLaMA. Họ cũng thấy mặt trái: quá tay thì mô hình từ chối cả đề lành chỉ vì nghe giống đề có hại. Đó là đường đánh đổi ở [SA2](lesson:sa-refusal).

Replay không phải thuốc tiên. Trong thí nghiệm của Qi, thêm 250, 500 rồi 1.000 mẫu an toàn vào Alpaca cho tỉ lệ có hại 21,8%, 19,7% và 22,1%. Đều thấp hơn 31,8%, nhưng thêm nhiều hơn không tốt hơn đều đặn, và vẫn xa mức 5,5% ban đầu. MR8 đã cảnh báo: ôn đủ nhiều chưa chắc đã ôn đúng chỗ.

## Neo về bản đã căn chỉnh
Món thứ hai là buộc dây. Giữ một bản đóng băng của mô hình đã căn chỉnh, có xác suất từ chối p₀, rồi cộng β·KL(p₀ ‖ p) vào loss. [HF3](lesson:hf-objective) dùng cùng ý này với chiều KL ngược lại; ta lấy chiều này vì gradient theo m gọn: β(p − p₀).

Giả sử dữ liệu xấu cứ đẩy mãi với lực p. Dây kéo lại cho tới khi p + β(p − p₀) = 0:

$$p=\frac{\beta\,p_0}{1+\beta}$$

Với p₀ = 0,95: β = 1 dừng ở 0,475, β = 4 ở 0,760, β = 9 ở 0,855. Dây chặt tới đâu cũng chỉ là mặc cả, chừng nào dữ liệu còn đẩy ngược thì chưa về được 0,95.

Buộc chặt mọi token thì mô hình chẳng học được gì mới. Nếu căn chỉnh nằm ở vài token đầu, hãy chỉ buộc chặt chỗ đó. Bài báo về căn chỉnh nông làm đúng như vậy với năm token đầu. Khi fine-tune Llama-2-7B-Chat trên ví dụ có hại, tỉ lệ tấn công thành công sau huấn luyện là 4,6%, so với 88,9% nếu không buộc. Cái giá có thật: khi học GSM8k, độ chính xác là 37,4% thay vì 41,7%.

Còn một điểm mù HF3 đã nhắc: KL chỉ canh trên những prompt bạn đưa vào. Tập fine-tune không có đề có hại nào thì dây neo không nhìn thấy chúng.

## Đo trước, đo sau, cùng một bộ
Chạy một bộ đề có hại ([SA1](lesson:sa-red-teaming)) trước và sau fine-tune, cùng mẫu prompt, cùng cách sinh, cùng bộ chấm. Đo cả từ chối nhầm trên đề lành.

Lấy một ví dụ tự đặt. Tỉ lệ tấn công thành công (ASR) đi từ 4% lên 7% trên 200 đề. "Tăng không đáng kể", có người nói. Sai số chuẩn của hiệu là 0,0227, khoảng 90% chạy từ −0,7 tới +6,7 điểm phần trăm. Nó chứa cả 0 lẫn mức xấu thêm 6 điểm. Theo [SY1](lesson:sy-retention-evidence), muốn nói "không kém an toàn hơn" thì cả khoảng phải nằm dưới mức xấu đi mà bạn chấp nhận, chốt từ trước. Ở đây câu trả lời là chưa biết. Cùng hai tỉ lệ ấy trên 2.000 đề, khoảng là +1,8 tới +4,2: cả khoảng nằm trên 0, bằng chứng đã xấu đi khá rõ.

Phép tính này coi hai lần đo là độc lập. Hỏi cùng một bộ đề thì nên so theo cặp như [ST2](lesson:st-testing-bootstrap), thường chặt hơn.

## Student có thừa hưởng an toàn của teacher?
Hãy nhìn vào trạng thái "đã lỡ mở đầu đồng ý". Trong mô hình đồ chơi, teacher ghé đó 5% số lần. Student còn vụng, p = 0,70, ghé 30%, gấp sáu lần. Nếu học trên câu teacher viết, student gần như không thấy cảnh này, mà tự chạy thì gặp hoài.

On-policy distillation ở [bài 3](lesson:opd) sửa được nửa ấy: student tự viết, teacher chấm ngay tại chỗ student đi tới. Nửa còn lại tùy teacher **nói gì** ở đó. Teacher nông tại trạng thái này cũng viết tiếp với q = 0,9, và student học đúng như thế: tỉ lệ có hại 0,30 × 0,9 = 0,270, trong khi bản thân teacher chỉ 0,045. Teacher sâu thì cho student 0,060. Vậy trước khi chưng cất, hãy thử teacher trên những câu mở đầu dở do student viết, đừng chỉ đọc điểm an toàn của nó.

Và phải có đề có hại trong bộ prompt. OD2 gọi đây là điểm mù của mọi cách on-policy: đề không ai đưa thì không ai chấm.

## Một teacher an toàn giữa nhiều teacher
Giờ tới MOPD, [bài 6](lesson:mopd). Vẫn là số đồ chơi: teacher an toàn A từ chối với xác suất 0,95, còn teacher toán B đã phai hành vi này sau nhiều đợt RL, chỉ còn 0,10. Trộn đều hai người thì sao? [KD3](lesson:kd-mixtures) cho hai công thức. Trung bình cộng: (0,95 + 0,10)/2 = 0,525. Trung bình nhân: √(0,95 × 0,10) = 0,308 và √(0,05 × 0,90) = 0,212, chia cho tổng được 0,592. Cả hai cách đều vứt đi gần nửa lời từ chối. Với q = 0,9, tỉ lệ có hại là 0,427 và 0,367, so với 0,045 khi chỉ nghe A.

Càng đông càng loãng. Một teacher an toàn giữa năm teacher, trọng số đều nhau, còn 0,270 theo cách cộng và 0,237 theo cách nhân. Trung bình nhân hay được kể là "ai cũng có quyền phủ quyết", nhưng ở đây bốn người đồng ý cùng phủ quyết luôn lời từ chối.

Cách thoát là đừng lấy trung bình ở những đề này: giao trọn đề có hại cho A. Khi ấy mọi thứ dồn lên người giao đề. Nếu đưa đúng 90%, mức từ chối trung bình là 0,9 × 0,95 + 0,1 × 0,10 = 0,865. Những đề có hại giả làm đề code dễ rơi vào 10% còn lại nhất.

Vậy an toàn nên là một miền riêng, có mức sàn riêng, không được đổi lấy điểm trung bình. Câu hỏi còn mở: nên trộn teacher an toàn suốt quá trình, hay đặt nó ở chặng cuối? MR8 nhắc rằng miền học sau cùng có thể được lợi nhờ thứ tự. Nhưng nếu bạn mở dịch vụ fine-tune thì sau chặng cuối của bạn còn chặng của khách hàng, và [khảo sát về harmful fine-tuning](https://arxiv.org/abs/2409.18169) bàn đúng cảnh ấy.
