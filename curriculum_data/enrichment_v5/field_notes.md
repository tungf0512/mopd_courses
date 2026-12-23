# fn-binary-group
## Hai câu đúng, sáu câu sai
Bạn cho model viết tám câu trả lời cho một đề. Hai câu đúng, sáu câu sai. Phần thưởng là 1 hoặc 0. Trung bình nhóm bằng 0,25, độ lệch chuẩn bằng 0,433. Sau khi trừ và chia, mỗi câu đúng có advantage +1,73, mỗi câu sai có −0,58.

Nhìn kỹ hơn: tổng lực kéo lên là 2 × 1,73 = 3,46, tổng lực đẩy xuống là 6 × 0,58, cũng bằng 3,46. Lúc nào cũng vậy, vì tổng advantage trong nhóm bằng 0. GRPO với phần thưởng nhị phân luôn dùng một nửa sức để khen và một nửa để chê. Bài viết dài của [iykshani](https://x.com/iykshani/status/2132494929977065958) đặt câu hỏi rất hay: nếu chỉ giữ một nửa thì sao?

## Ba cách chấm, một gradient kỳ vọng
Gọi cách thứ nhất là "chỉ khen": câu đúng 1, câu sai 0, không trừ gì. Cách thứ hai là "chỉ chê": câu đúng 0, câu sai −1. Cách thứ ba trừ trung bình. Trước khi chạy thí nghiệm, hãy tính kỳ vọng.

$$\mathbb E_{y\sim\pi}\big[(R(y)-b)\,\nabla\log\pi(y)\big]=\mathbb E_{y\sim\pi}\big[R(y)\,\nabla\log\pi(y)\big]\quad\text{với mọi hằng số } b$$

"Chỉ chê" là "chỉ khen" trừ đi 1. Vì vậy nếu lấy mẫu đúng từ policy hiện tại, **cả ba có cùng gradient kỳ vọng**. Lab tính chính xác trên tám đáp án: gradient kéo câu đúng là 0,1411 cho mọi cách chấm.

Khác biệt nằm ở phương sai của một mẫu: 0,120 cho chỉ khen, 0,641 cho chỉ chê, 0,178 khi cho +½ và −½, và 0,094 khi trừ trung bình. Với xác suất đúng 17%, đa số mẫu là câu sai, nên "chỉ chê" cập nhật mạnh ở hầu hết mẫu và phải trông vào việc các cú đẩy triệt tiêu nhau.

## Lý thuyết nói giống nhau, thực nghiệm nói khác
Trên một model toán 7 tỉ tham số, bài [The Surprising Effectiveness of Negative Reinforcement](https://arxiv.org/abs/2506.01347) thấy "chỉ chê" cải thiện trên toàn dải pass@k tới k = 256, còn "chỉ khen" tăng pass@1 nhưng giảm pass@k lớn vì mất đa dạng. Trên một nhiệm vụ viết câu với model 0,5 tỉ tham số, khởi đầu đúng 17%, tác giả bài viết thấy điều ngược lại: trừ trung bình đạt 98 tới 99,5%, chỉ khen đạt 86 tới 98,5%, còn chỉ chê về 0% ở cả ba seed.

Lab của bài này với bảng tám đáp án thì cả bốn cách đều tới 99%, không seed nào kẹt. Vậy cái gì gây ra khác biệt trong mô hình thật? Có vài ứng viên, và chúng đều nằm **ngoài** công thức kỳ vọng:
- Bước học hữu hạn. Với phương sai cao, một bước lệch xa thì không quay về được, nhất là khi policy mới sinh ra mẫu mới.
- Không gian đáp án khổng lồ. Đẩy một câu sai xuống thì khối xác suất chạy sang hàng tỉ câu khác, phần lớn cũng sai. Trong bảng tám ô, nó dễ chạy sang câu đúng.
- Trạng thái đầu. Model toán 7 tỉ đã đúng hơn 60%, nên đẩy câu sai xuống thường dồn sang câu đúng. Ở mức 17% thì không.

Đây là giả thuyết hợp với cả hai kết quả, chưa phải kết luận. Muốn kiểm tra, giữ nguyên model và chỉ đổi độ khó để tỉ lệ đúng ban đầu là 17%, 40% và 65%.

## Nhóm đồng nhất thì im lặng
Khi cả tám câu cùng điểm, advantage bằng 0 cho tất cả. Với đề có xác suất đúng p, chuyện này xảy ra với xác suất p⁸ + (1 − p)⁸.

Hãy xem một cái bẫy. Đề có kèm một đáp án gợi ý, đúng 80% số lần. Model học cách chép. Bạn phạt −3 cho việc chép sai. Nếu 92% số câu là chép, thì 51% số nhóm chỉ có một loại hành vi. Nếu 97% là chép, con số lên 78%. Trong các nhóm toàn chép và gợi ý sai, cả tám câu cùng nhận −3, trừ trung bình ra 0. Hình phạt không được cảm nhận.

Tăng phạt lên −30 có giúp không? Lab thử nhóm bảy câu chép và một câu làm thật. Với −3, advantage là −0,38 và +2,65. Với −30, vẫn là −0,38 và +2,65, vì phép chia độ lệch chuẩn xóa sạch thang đo. Độ lớn phần thưởng hầu như không đổi được gì khi nhóm chỉ có hai mức điểm. Tác giả vẫn thấy mức phạt 30 thoát bẫy ở cả ba seed, có lẽ vì nó kịp tác động trước khi cả nhóm trở nên giống nhau. Độ lớn không vô dụng, nó chỉ không phải cái cần gạt mà ta tưởng.

## Vậy sửa bằng gì?
Phải tạo khác biệt **trong nhóm**. Tác giả thử buộc ít nhất một câu mỗi nhóm không được thấy gợi ý, và báo cáo tỉ lệ chép cuối cùng giảm từ khoảng 62% còn 14%. Đây là một thí nghiệm nhỏ, nhưng cơ chế thì rõ: có một câu làm thật để so thì hình phạt mới có hiệu lực.

Các cách khác cùng ý: chọn đề ở độ khó vừa phải, xem [AG10](lesson:ag-difficulty-dials); dùng nhóm lớn hơn, xem [GR1](lesson:gr-group-design); hoặc giữ một baseline học được thay cho trung bình nhóm, để nhóm đồng loạt tệ vẫn bị coi là tệ.

## Bốn con số nên vẽ từ ngày đầu
- Tỉ lệ nhóm đồng nhất, tách riêng toàn đúng và toàn sai.
- Phân bố số câu đúng trong nhóm, từ 0 tới 8. Trung bình phần thưởng không cho thấy hình dạng này.
- Phần thưởng **thô** cạnh advantage. Nếu bạn vừa đổi mức phạt mà advantage không đổi, bạn đã biết lý do.
- Tỉ lệ từng hành vi mà bạn quan tâm, đếm trực tiếp trên câu trả lời.

Bộ chấm sai cũng đi qua cùng cánh cửa này. Nếu model chỉ đúng 1% và bộ chấm cho qua nhầm 2% câu sai, thì khoảng hai phần ba số câu được khen là câu sai. Ở vùng hiếm đúng, độ đặc hiệu của verifier quan trọng hơn độ nhạy. [VR2](lesson:vr-verifiers) dạy cách đo nó.

# fn-switch-curves
## Đường cong mượt có thể được ghép từ những cú nhảy
Bạn vẽ độ chính xác theo compute và thấy một đường cong đẹp, tăng nhanh rồi chậm dần. Bạn hình dung model đang giỏi lên từ từ ở mọi đề. Bây giờ vẽ riêng từng đề. Phần lớn nằm ở 0 rất lâu, rồi trong vài chục bước nhảy lên gần 1 và ở đó. Đường mượt là trung bình của nhiều **công tắc** bật ở những lúc khác nhau.

Cách nhìn này được bài viết của [iykshani](https://x.com/iykshani/status/2132494929977065958) nêu ra từ các thí nghiệm nhỏ. Nó thay đổi câu hỏi ta đặt ra khi reward chững lại. Thay vì "tại sao model học chậm", ta hỏi "những đề nào chưa bật, và chúng còn bật được không".

## Vì sao một đề hành xử như công tắc?
Xét một đề có xác suất đúng p. Với policy gradient, tốc độ tăng của p tỉ lệ với p(1 − p) nhân thêm một yếu tố về độ lớn gradient. Khi p nhỏ, tín hiệu hiếm nên gần như đứng yên. Khi p quanh một nửa, tín hiệu dày nhất nên đi nhanh. Khi p gần 1, không còn gì để học. Một đường chữ S dốc xuất hiện mà không cần phép màu nào.

Lab cho mỗi đề một mức compute để bật, rút từ phân phối log-chuẩn, và để 30% số đề là bất khả. Kết quả theo compute:
- Ở compute 0,5: trung bình 0,174. Có 8,8% đề đã bật và 17,3% đang chuyển.
- Ở 1,41: trung bình 0,428, 34,5% đã bật, 16,5% đang chuyển.
- Ở 4,0: trung bình 0,614, 56,3% đã bật, 9,5% đang chuyển.
- Ở 32: trung bình 0,692, 69,2% đã bật, không còn đề nào đang chuyển.

Tại mọi thời điểm, chỉ một phần nhỏ đề đang thật sự học. Cột "đang chuyển" là phần compute có ích của bạn.

## Khớp đường cong để dự báo
[ScaleRL](https://arxiv.org/abs/2510.13786) khớp dạng này trên các lần chạy tốn tổng cộng hơn 400.000 giờ GPU:

$$R_C-R_0=\frac{A-R_0}{1+(C_{\text{mid}}/C)^B}$$

A là trần, C_mid là compute để đi được nửa đường, B là độ dốc. Bài ấy có mặt trong khóa ở [U6](lesson:u-scalerl) với phần lựa chọn thuật toán. Ở đây ta hỏi thêm: ba tham số ấy nói gì về các công tắc?

Trong lab, khớp toàn bộ dữ liệu cho A = 0,70, đúng với tỉ lệ giải được là 0,69. B = 1,55, dù mỗi công tắc riêng lẻ dốc tới 6. Độ thoải của đường trung bình đến từ việc các đề bật **lệch giờ nhau**, không phải từ việc từng đề học chậm.

Giữ nguyên công tắc và chỉ đổi bộ đề:
- Đề đồng đều về độ khó: B lên 3,00.
- Đề phân tán rộng: B xuống 1,00.
- Ít đề bất khả hơn: A lên 0,91.

Vậy B và A phụ thuộc vào **dữ liệu** ít nhất nhiều như vào thuật toán. Khi hai báo cáo có A khác nhau, hãy kiểm tra xem họ dùng cùng bộ đề không trước khi khen thuật toán.

## Dự báo từ nửa đầu nguy hiểm tới mức nào?
Chỉ khớp phần dữ liệu có compute không quá 1, lab cho A = 0,49. Trần thật là 0,69. Thêm nhiễu đo của 256 đề, lặp lại 12 lần, A ước lượng chạy từ 0,37 tới 1,00. Tức là gần như không biết gì.

Lý do là trước điểm giữa, nhiều bộ tham số cho đường giống hệt nhau. Trần cao với C_mid xa trông y như trần thấp với C_mid gần. ScaleRL dự báo tốt vì họ đã có đủ dữ liệu đi qua khúc cong và kiểm chứng bằng cách chạy tiếp. Nếu bạn làm theo, hãy che đi nửa sau của một lần chạy cũ, khớp nửa đầu rồi chấm dự báo của mình. Làm vậy với năm lần chạy trước khi tin lần thứ sáu.

## Dùng cách nhìn công tắc để chẩn đoán
Khi reward đứng yên, chia đề thành bốn nhóm theo lịch sử: luôn 0, đang chuyển, luôn 1, và đã bật rồi tắt lại.
- **Nhiều đề luôn 0**: đề quá khó, sai đáp án, hoặc verifier từ chối cách viết đúng. Lấy 20 đề và đọc. Nếu cần, hạ độ khó hoặc cho gợi ý rồi rút dần.
- **Nhiều đề luôn 1**: compute đang chảy vào nơi không còn tín hiệu. Thay đề mới.
- **Nhiều đề tắt lại**: đây là dấu hiệu quên. Trung bình có thể đứng yên trong khi một nhóm bật lên và nhóm khác tắt đi.
- **Đang chuyển rất ít**: bộ đề của bạn có hai đỉnh, và dữ liệu là nút thắt. [AG10](lesson:ag-difficulty-dials) chỉ cách tạo thêm đề ở giữa.

Để làm được điều này, phải lưu kết quả theo từng đề ở mỗi lần đo. Nhiều hệ thống chỉ lưu trung bình, và khi cần chẩn đoán thì đã muộn.

## Giới hạn của cách nhìn này
Công tắc là một mô hình, không phải một định luật. Với 8 lần thử mỗi lần đo, một đề có p = 0,5 ổn định cũng nhảy lung tung và trông như đang bật tắt. Muốn phân biệt, hãy vẽ thêm khoảng tin cậy hoặc gom nhiều lần đo liền nhau. Ngoài ra các đề không độc lập: học được một kỹ năng có thể bật cả trăm đề cùng lúc, tạo ra bậc thang trong đường trung bình. Lab giả định độc lập nên không cho thấy điều đó.

# fn-offpolicy-triad
## Dữ liệu phủ đủ mọi nơi, mà policy đứng yên ở 50%
Một bandit có hai trạng thái. Ở cả hai, hành động trái cho 1 điểm, phải cho 0. Đáp án tầm thường: luôn chọn trái. Bộ dữ liệu có đủ cả hai trạng thái, mỗi bên một nửa, và ta biết chính xác giá trị của mọi hành động. Vậy mà policy gradient không nhúc nhích.

Phản ví dụ này của Nan Jiang trong bài [What makes off-policy policy gradient hard](https://nanjiang.cs.illinois.edu/2026/11/17/off-pg.html) đáng làm từng bước, vì nó loại bỏ mọi thủ phạm quen thuộc. Không có lỗi xấp xỉ hàm giá trị, không có bootstrap, không thiếu dữ liệu. [R22](lesson:rl-offpolicy) đã dạy bộ ba nguy hiểm của hàm giá trị. Đây là một bộ ba khác, của policy.

## Một tham số kéo hai nơi về hai hướng
Policy chỉ có một tham số θ. Ở trạng thái 1, xác suất chọn trái là σ(θ). Ở trạng thái 2, nó là σ(−θ). Tăng θ thì tốt cho trạng thái 1 và hại trạng thái 2 đúng bằng ngần ấy.

$$J_{\text{data}}(\theta)=\tfrac12\sigma(\theta)+\tfrac12\sigma(-\theta)=\tfrac12\quad\text{với mọi }\theta,\qquad \nabla_\theta J_{\text{data}}=0$$

Giả sử lúc triển khai, hệ thống luôn ở trạng thái 1. Cách tốt nhất là cho θ thật lớn và được 1 điểm. Nhưng nếu cập nhật theo phân phối trạng thái của dữ liệu, gradient bằng đúng 0 ở mọi θ. Lab chạy 2.000 bước: θ vẫn là 0, giá trị vẫn 0,5. Sửa tỉ trọng trạng thái về đúng phân phối thật thì θ lên 6,90 và giá trị 0,999.

## Không cần lệch nhiều mới đau
Bạn có thể nói ví dụ trên quá cực đoan. Cho phân phối thật là (0,5 + ε; 0,5 − ε), dữ liệu vẫn 50/50. Hối tiếc đo được bằng đúng ε: 0,010, 0,050, 0,200 rồi 0,500. Lệch nhỏ gây thiệt hại nhỏ, nhưng **thiệt hại ấy không biến mất dù có vô hạn dữ liệu**. Thêm mẫu không giúp gì.

Còn tệ hơn là lệch sai phía. Dữ liệu (0,45; 0,55) trong khi thật là (0,55; 0,45). Policy học rất tự tin theo phía sai và được 0,451, trong khi đứng yên được 0,500 và tốt nhất là 0,550. Huấn luyện làm mọi thứ xấu đi mà mục tiêu trên dữ liệu thì tăng đều.

## Ba điều kiện phải cùng có mặt
Nan Jiang nêu bộ ba: off-policy ở mức đáng kể, cập nhật actor theo phân phối của dữ liệu, và sự không tương thích giữa actor và critic. Bỏ một trong ba là ổn:
- **Bỏ off-policy.** Lấy mẫu trạng thái từ chính policy đang học. Đây là lý do on-policy đáng tiền.
- **Bỏ cập nhật theo dữ liệu.** Sửa tỉ trọng trạng thái. Khó, vì tỉ số mật độ trạng thái phải được ước lượng và nó phụ thuộc cả quỹ đạo.
- **Bỏ sự không tương thích.** Cho mỗi trạng thái một tham số riêng, hoặc để hai trạng thái cùng muốn một hướng. Lab đổi xác suất ở trạng thái 2 thành σ(θ): vẫn dữ liệu 50/50, giá trị lên 0,999.

"Tương thích" có một định nghĩa chính xác: advantage thật viết được thành tổ hợp tuyến tính của ∇log π. Lab tìm hệ số tốt nhất. Ở trường hợp chống nhau, hệ số bằng 0 và sai số là 0,244. Ở trường hợp tương thích, hệ số bằng 1 và sai số 0. Khi advantage nằm gọn trong không gian mà policy biểu diễn được, đi theo dữ liệu nào cũng đúng hướng. Natural policy gradient dựa đúng vào phép khớp ấy, nên hưởng lợi từ tính tương thích.

## Tỉ số của PPO không sửa chuyện này
Ta hay nói PPO "có importance sampling nên chịu được off-policy chút ít". Tỉ số ấy là π(a|s)/β(a|s): nó sửa **hành động**, còn trạng thái vẫn đến từ dữ liệu. Lab tính gradient có tỉ số theo hành động và được 0,0000, bằng đúng gradient trên trạng thái 50/50. Gradient thật là 0,2403.

Với LLM, "trạng thái" là tiền tố đã viết. Dùng lại rollout cũ nghĩa là học trên các tiền tố mà policy hiện tại có thể không viết nữa. Tỉ số cho token hiện tại không sửa được việc đó. Tỉ số cho cả câu sửa được nhưng phương sai nổ tung.

## Chuyện này có xảy ra ở LLM không?
Có lý do để lo ít hơn, và cũng có lý do để vẫn lo. Mạng lớn có rất nhiều tham số nên gần với "mỗi trạng thái một tham số", sự chống nhau trực tiếp hiếm hơn. Nhưng khi chỉ huấn luyện LoRA hạng thấp, hoặc khi hai kỹ năng tranh nhau cùng một thói quen như độ dài câu trả lời, bạn đang tiến gần ví dụ hai trạng thái. Phân phối đề cũng vậy: trộn 50/50 hai loại đề mà lúc phục vụ là 90/10 chính là một dạng lệch tỉ trọng.

Phép thử rẻ: tính gradient riêng cho từng nhóm đề và đo cosin giữa chúng. Cosin âm lớn là dấu hiệu chống nhau. Khi đó tỉ lệ trộn đề trở thành một phần của mục tiêu, và phải chọn theo nơi triển khai. Nếu cosin gần 0 hoặc dương, bạn có thể dùng lại dữ liệu cũ yên tâm hơn. [OD2](lesson:od-state-coverage) nhìn cùng vấn đề từ phía distillation.

# fn-score-centering
## Phần thưởng luôn bằng 1 mà model vẫn học
Cho mọi câu trả lời 1 điểm. Không có gì để phân biệt, nên gradient kỳ vọng phải bằng 0. Đúng vậy, nếu mẫu đến từ chính policy đang lấy đạo hàm. Bây giờ giả sử máy sinh dùng trọng số đã lượng tử hóa, nên hơi thiên về token 3. Lab có bốn token, policy đều nhau, máy sinh lệch logit 0,3 cho token 3 và −0,3 cho token 4. Gradient kỳ vọng thành −0,0055, −0,0055, +0,0800 và −0,0689.

Model bắt đầu học thiên lệch của máy sinh. Sau 400 bước với phần thưởng hằng, xác suất token 3 lên 0,986. Không ai thưởng cho nó cả.

## Drift và tín hiệu
Gọi s = ∇log π(y) là score của token y. Khi y lấy từ chính π, trung bình của s bằng 0. Khi y lấy từ máy sinh q, trung bình ấy là s̄, khác 0. Tách gradient làm hai:

$$\mathbb E_{y\sim q}[R\,s]=\underbrace{\mathbb E_q[R]\,\bar s}_{\text{drift}}+\underbrace{\mathrm{Cov}_q(R,s)}_{\text{tín hiệu}},\qquad \bar s=\mathbb E_{y\sim q}[s]$$

Khi token 1 được thưởng 1 điểm và ba token kia 0, lab tách ra drift (−0,0014; −0,0014; +0,0196; −0,0168) và tín hiệu (+0,1847; −0,0598; −0,0807; −0,0443). Ở một bước, tín hiệu lớn hơn nhiều. Vấn đề là drift **luôn cùng một hướng**, còn tín hiệu yếu dần khi model giỏi lên. Hơn nữa có vòng phản hồi: policy dịch về phía token 3, máy sinh là bản sao lệch của policy mới nên càng thiên về token 3 hơn.

[Score Centering](https://arxiv.org/abs/2609.20807) của Marek và Ryabinin cho rằng drift này là nguyên nhân chính khiến RL mất ổn định khi máy sinh và trainer khác nhau. Cách sửa của họ là một phép trừ: dùng s − s̄ thay cho s.

## Trừ hay nhân?
Cách quen thuộc hơn là importance sampling, nhân mỗi mẫu với p/q. Nó không chệch và lab cho gradient đúng bằng 0 khi phần thưởng hằng. Nhưng hãy nhìn một token hiếm: p = 0,00247 còn q = 0,00012 thì tỉ số là 20. Một mẫu như vậy nặng bằng hai mươi mẫu khác, và cả câu thì nhân dồn. Người ta cắt tỉ số để giảm phương sai. Lab cắt ở 1 và drift quay lại: +0,0200 cho token 3 dù phần thưởng vẫn hằng.

Phép trừ không có hệ số nhân nào, nên không nổ. Đổi lại, nó chỉ xóa drift, còn phần tín hiệu vẫn được đo dưới q thay vì p. Ở ví dụ token 1 nhỉnh hơn 0,05 điểm, sau 400 bước cách thường đưa token 3 lên 0,984 và token 1 xuống 0,007. Importance sampling cho token 1 xác suất 0,842. Score centering cho 0,841. Hai cách sửa đều cứu được, với các token còn lại hơi khác nhau. Bài báo cho thấy hai cách còn ghép được với nhau khi rollout bị cũ.

## Một thí nghiệm bạn chạy lại được
[burtenshaw](https://huggingface.co/buckets/burtenshaw/score-centering-one-gpu) công bố trọn bộ mã, nhật ký và phiên bản gói cho một bản thu nhỏ: Qwen3-0.6B, trò Countdown, một GPU L40S, 58 phút. Trọng số máy sinh bị cộng nhiễu cố định ở mức 0,05. Cả hai nhánh khởi đầu đúng 37 trên 512. Policy gradient thường xuống 14, 2, 0 rồi ở lại 0. Score centering đi 146, 163, 241, 262 và 256.

Đọc cho đúng: một seed, một mức nhiễu mạnh nhất trong bài gốc, tối ưu bằng SGD. Kết quả cho thấy cơ chế sụp là có thật ở điều kiện khắc nghiệt. Nó chưa cho biết ở độ lệch thường gặp, bạn được lợi bao nhiêu.

## Cần gì để tính s̄?
Tổng trên mọi token v của (q_v − p_v) nhân score, tức cần xác suất của máy sinh trên toàn bộ từ vựng. Với 152.000 token và 4 byte, đó là khoảng 608 KB cho **một** vị trí. Một lô 1.024 câu dài 32.000 token cần khoảng 20 TB. Không ai lưu thế.

Mẹo là chỉ lưu top-k. Phần đuôi lấy từ trainer và co giãn cho khớp tổng khối lượng, vì ở đuôi hai bên thường gần giống nhau theo tỉ lệ. Lab thử với từ vựng 12 token: sai số của s̄ là 0,0633 khi k = 1, 0,0264 khi k = 4, 0,0006 khi k = 8. Thí nghiệm một GPU ở trên dùng k = 128.

## Đặt nó vào đâu trong hệ thống?
Trước tiên vẫn là giảm chênh lệch từ gốc: cùng định dạng số, cùng cách tính attention, [replay đường đi](lesson:moe-rl-replay) nếu dùng MoE. [U3](lesson:u-mismatch) có danh sách. Score centering là lớp bảo vệ cho phần còn lại.

Với các phương pháp dùng một tỉ số cho cả câu, trừ ở từng token chưa đủ, vì mỗi token còn làm dịch tỉ số chung. [Bài SeqSC](https://arxiv.org/abs/2612.02448) xử lý trường hợp này.

Phép thử không tốn gì và nên có trong mọi hệ thống RL: đặt phần thưởng bằng 1 cho mọi câu, tắt trừ trung bình nhóm, chạy 50 bước rồi xem KL so với model đầu. Trừ trung bình nhóm làm phần thưởng hằng thành 0 nên che mất drift, vì vậy phải tắt nó khi thử. Nếu KL tăng đều, máy sinh của bạn đang dạy model điều gì đó mà bạn không hề yêu cầu.

# fn-weight-update
## RL "chỉ sửa vài phần trăm trọng số". Thật không?
Bạn so model trước và sau RL, đếm số trọng số khác nhau, và thấy chỉ 24% đã đổi. Có báo cáo nói từ 5% tới 30% ([RL finetunes small subnetworks](https://arxiv.org/abs/2505.11711)). Kết luận hấp dẫn: RL tìm ra một mạch nhỏ chuyên về suy luận. Trước khi viết câu đó, hãy hỏi bạn đang so bằng thước có vạch chia bao nhiêu.

## Vạch chia của bf16
bf16 có 8 bit phần định trị kể cả bit ngầm. Quanh 0,02, một cỡ trọng số rất thường gặp, hai số bf16 kề nhau cách nhau:

$$\Delta(0{,}02)=2^{-6}\cdot 2^{-7}=2^{-13}\approx 1{,}22\times10^{-4},\qquad \text{số bước để đổi}\approx\frac{\Delta/2}{\text{lr}}\approx 61\ \text{ với lr}=10^{-6}$$

Adam dịch mỗi trọng số một lượng cỡ learning rate ở mỗi bước. Với lr = 10⁻⁶, phải đi khoảng 61 bước **cùng chiều** mới qua được nửa ô lưới để số làm tròn thay đổi. Với lr = 10⁻⁵ chỉ cần 6 bước. Trọng số lớn cỡ 0,2 cần 488 bước. Trọng số nhỏ cỡ 0,0005 chỉ cần 2.

Vậy "tỉ lệ trọng số đã đổi" trộn ba thứ: learning rate, số bước, và phân bố độ lớn của trọng số. Trong thí nghiệm của [iykshani](https://x.com/iykshani/status/2132494929977065958), nhìn ở fp32 thì gần như 100% trọng số đã đổi ở cả RL lẫn SFT. Nhìn ở bf16 thì SFT đổi khoảng 35% còn RL khoảng 24%.

## Đi nhiều mà không xa
Chênh lệch giữa RL và SFT ở cùng thước đo vẫn cần giải thích. Một cách nhìn là so độ dịch cuối cùng với tổng quãng đường đã đi. SFT kéo về một đích cố định nên các bước cùng hướng. RL đẩy và kéo: đề này muốn tăng, đề kia muốn giảm, và nhiễu lấy mẫu rất lớn. Thí nghiệm trên đo tỉ số ấy là 0,24 cho RL và 0,44 cho SFT trên chính mẫu của model.

Lab mô phỏng 4.000 trọng số và 400 bước với bước dịch cố định. Bước nhiễu nhiều, hướng yếu: tỉ số 0,21, số trọng số đổi ở bf16 là 81,4%. Bước gần một chiều hơn: 0,45 và 97,2%. Tăng lr lên mười lần mà giữ hướng yếu: tỉ số vẫn 0,21 nhưng 100% đã đổi. Các tỉ lệ này cao hơn mô hình thật vì lab cho mọi trọng số nhận bước đều đặn. Điều cần thấy là quan hệ: cùng tỉ số ròng trên quãng đường, chỉ đổi lr đã làm con số "phần trăm thay đổi" đi từ 81 lên 100.

## Đừng vứt bản fp32
Nếu cộng cập nhật thẳng vào trọng số bf16, bước 10⁻⁶ bị làm tròn mất ngay. Trong lab, không giữ bản fp32 thì chỉ 2,2% trọng số từng đổi, và chủ yếu là các trọng số nhỏ. Vì vậy trainer phải giữ một bản chủ ở fp32, cộng dồn vào đó, rồi mới làm tròn để tính forward. Nhiều người gặp lỗi "loss không giảm với lr nhỏ" chính vì thiếu bản này.

## Hai lần chạy trùng nhau nhiều hơn ngẫu nhiên
Một bằng chứng hay được dùng cho "mạch riêng" là hai seed khác nhau đổi các trọng số trùng nhau nhiều hơn may rủi. Lab thử với cập nhật **hoàn toàn ngẫu nhiên và độc lập**. Mỗi lần đổi 70% trọng số. Độ trùng Jaccard là 0,61, trong khi nếu chọn đều thì chỉ 0,53. Trùng nhiều hơn may rủi mà không có mạch nào cả.

Nguyên nhân là trọng số nhỏ nằm trên lưới mịn hơn nên dễ đổi hơn ở mọi lần chạy. Nhóm nhỏ hơn 0,004 đổi tới 96%. Điều này không bác bỏ các báo cáo về mạng con. Nó nói đối chứng phải khớp phân bố độ lớn: so độ trùng với cập nhật ngẫu nhiên **có cùng độ lớn**, thay vì với việc chọn đều.

Muốn chứng minh một mạch, cần phép thử chức năng: chỉ áp những thay đổi ấy lên model gốc và xem năng lực có hiện ra không, rồi áp một tập khác cùng kích thước để đối chứng.

## Phần rất hữu ích: gửi ít dữ liệu hơn
Sự thưa thớt do làm tròn là thật và dùng được. Máy sinh chỉ thấy bản bf16. Trọng số chưa vượt vạch thì khỏi gửi. [Bài PULSE](https://arxiv.org/abs/2602.03839) báo cáo khoảng 99% cập nhật của từng bước là vô hình sau khi ép về bf16, và chỉ gửi phần còn lại. Tính nhẩm với 4 tỉ tham số: gửi đủ là 8 GB, gửi 1% kèm chỉ số 4 byte là 0,24 GB. Bản gửi đi vẫn đúng từng bit so với bản đầy đủ, nên không có đánh đổi về chất lượng. [DS3](lesson:ds-weight-sync) bàn phần còn lại của việc đồng bộ.

## Ít tham số không có nghĩa là dễ hiểu
Theo hướng ngược lại, [Learning to Reason in 13 Parameters](https://arxiv.org/abs/2602.04118) cho thấy chỉ 13 tham số học được vẫn đưa một model 8 tỉ lên 91% trên GSM8K bằng RL. Điều đó nói nhiều về model gốc: năng lực đã có sẵn, và RL chỉ cần xoay một núm nhỏ để gọi nó ra. [U7](lesson:u-razor) nhìn hiện tượng này từ phía việc quên kiến thức cũ.

Khi viết báo cáo, hãy ghi bốn dòng: định dạng số lúc so sánh, learning rate và số bước, tỉ số ròng trên quãng đường, và đối chứng cùng độ lớn. Thiếu chúng, "RL chỉ đổi x% trọng số" là một câu về thước đo, chưa phải về RL.

# ag-trajectory-audit
## Cùng điểm 1, một agent tìm 10 lần, một agent tìm 100 lần
Hai agent sửa cùng một lỗi. Test qua, cả hai được 1 điểm. Agent thứ nhất tìm 10 lần rồi sửa. Agent thứ hai tìm 100 lần, trong đó 90 lần cho ra danh sách file y hệt nhau. Đường reward không phân biệt được họ. Hóa đơn GPU thì có, và sau vài nghìn bước huấn luyện, thói quen của agent thứ hai có thể lan ra.

Jiaqi Wang mở đầu bài [hướng dẫn đọc trajectory](https://kokolerk.github.io/blog/rl-trajectory-audit/en/) bằng ví dụ gần như vậy. Luận điểm của bài: metric cho biết **có** gì đó thay đổi, trajectory cho biết **vì sao**. Bài học này biến lời khuyên ấy thành một quy trình có con số.

## Hai tầng: metric chọn, người đọc
Tầng một chạy tự động trên mọi quỹ đạo, theo bốn nhóm:
- **Độ dài**: số token, số lượt, và nhất là đuôi của phân phối.
- **Phần thưởng**: tổng, từng thành phần, và tỉ lệ thành công theo loại đề.
- **Lỗi**: hết giờ, hết ngân sách token, công cụ trả lỗi hạ tầng.
- **Suy nghĩ**: tỉ lệ token suy luận, mức lặp lại của các đoạn.

Tầng hai là đọc. Cắt mỗi quỹ đạo thành bốn giai đoạn: tìm kiếm, lập kế hoạch, thực hiện, kiểm tra. Hỏi ở mỗi giai đoạn: hành động này có dựa vào điều vừa thấy không, và nó có đem lại thông tin mới không?

## Một quy tắc tìm vòng lặp đủ dùng
Đừng so chuỗi lệnh. Agent đang lặp thường đổi một chút: `grep "x" src/`, rồi `grep -n "x" src/`, rồi `grep "x" .`. Hãy so **kết quả**. Một lượt là phí nếu kết quả đã từng xuất hiện trong quỹ đạo.

Lab chạy quy tắc này trên hai quỹ đạo cùng 1 điểm. Quỹ đạo vòng vo có 6 lượt, 33% là phí, chuỗi phí dài nhất là 2. Quỹ đạo thẳng có 4 lượt, 0% phí. Quy tắc này sẽ báo nhầm khi chạy lại test sau khi sửa mà kết quả vẫn trượt như cũ. Vì vậy nó dùng để **chọn quỹ đạo đáng đọc**, không dùng làm hình phạt. Biến nó thành phần thưởng âm, bạn sẽ dạy agent thêm ký tự ngẫu nhiên vào lệnh.

## Đọc ngẫu nhiên thì khó thấy lỗi hiếm
$$P(\text{gặp ít nhất một})=1-(1-r)^{n}$$

Một lỗi có mặt ở 2% quỹ đạo. Đọc ngẫu nhiên 30 quỹ đạo, xác suất gặp nó là 0,45. Lỗi 1% thì chỉ 0,26. Quá nửa số lần bạn sẽ kết luận "mọi thứ ổn".

Lab tạo 1.000 quỹ đạo, trong đó có 12 bị lặp và 8 dính lỗi hạ tầng. Xếp hạng theo cờ lỗi rồi theo độ dài, đọc 30 cái đầu tiên: thấy đủ 8 lỗi hạ tầng và 9 trong 12 vòng lặp. Cùng công sức, khác hẳn kết quả. Nhưng vẫn nên giữ một phần nhỏ đọc ngẫu nhiên, vì xếp hạng chỉ tìm được kiểu lỗi mà bạn đã nghĩ tới.

Một con số nữa từ lab: trong các quỹ đạo **thành công**, loại bình thường dài 21 lượt còn loại lặp dài 68 lượt. Nếu chỉ đọc các ca thất bại, bạn bỏ lỡ chuyện này.

## Đọc khi reward tăng, không chỉ khi reward giảm
Thói quen phổ biến là mở nhật ký khi đường reward gãy. Lúc reward tăng cũng cần đọc, thậm chí cần hơn: model học được cách giải mới hay học được đường tắt? [AG8](lesson:ag-reward-hacking) có danh sách đường tắt. Khi reward đứng yên, hãy phân biệt "không tìm ra cách mới" với "lặp lại cách cũ". Khi reward rơi đột ngột, nhìn nhóm lỗi hạ tầng trước rồi mới nhìn model.

## Từ triệu chứng tới nguyên nhân
Vòng làm việc gồm năm nhịp: metric, đọc, nguyên nhân gốc, can thiệp, kiểm chứng. Nhịp thứ ba dễ bị bỏ qua. "Agent lặp lệnh grep" là triệu chứng. Các nguyên nhân có thể:
- Công cụ trả về kết quả bị cắt mà không nói là bị cắt, nên agent tưởng chưa tìm thấy.
- Ngữ cảnh bị nén mất kết quả lần trước. Xem [AG6](lesson:ag-compaction).
- Dữ liệu SFT có nhiều quỹ đạo lặp, và model bắt chước.
- Đề thật sự thiếu thông tin.

Bốn nguyên nhân cần bốn cách sửa ở bốn nơi khác nhau. Chỉ một trong số đó liên quan tới thuật toán RL.

## Kiểm chứng can thiệp cần bao nhiêu mẫu?
Bạn sửa công cụ, chạy lại, đọc 30 quỹ đạo và không thấy vòng lặp nào. Lab tính cận trên 95% cho tỉ lệ thật: 9,5%. Với 100 mẫu là 3,0%, với 300 mẫu là 1,0%. Quy tắc nhớ nhanh: khoảng 3/n. Nếu lỗi ban đầu chỉ 2%, đọc 30 mẫu sạch chưa chứng minh gì. Hãy dùng bộ phát hiện tự động trên hàng nghìn mẫu để đếm, và dùng mắt để xác nhận bộ phát hiện còn đúng.

## Để agent đọc giúp
Bài gốc đi tới bước giao việc đọc cho một agent khác. Điều này làm được nếu bạn viết câu hỏi cụ thể: "liệt kê các lượt mà kết quả đã xuất hiện trước đó", thay vì "quỹ đạo này có vấn đề gì". Yêu cầu trích số lượt và nguyên văn để người kiểm lại được. Lấy 50 quỹ đạo tự chấm tay, đo xem agent bắt được bao nhiêu và báo nhầm bao nhiêu. Và đừng để cùng một model vừa bị kiểm tra vừa kiểm tra chính nó mà không có mẫu đối chứng do người chấm.

# ag-difficulty-dials
## Ba trăm đề bẫy, dùng được một
Yash Gupta kể trong [một bài viết](https://x.com/ygupta1618/status/2123997761251270784) về việc viết đề RL cho lĩnh vực khoa học sự sống, nơi model đọc một hồ sơ dày rồi đề xuất hành động. Khoảng 300 đề có bẫy, mà chỉ một đề cho tín hiệu huấn luyện được. Đa số đề rơi vào hai thái cực: model qua cả 8 lần hoặc trượt cả 8 lần. Với GRPO, cả hai loại đều cho advantage bằng 0. Công viết đề, công kiểm tra và tiền chạy rollout đều mất.

Câu hỏi của bài này là kỹ thuật: vặn cái gì để độ khó rơi vào giữa?

## Giữa là ở đâu?
Với tám lần thử, một dải mục tiêu hợp lý là 1 tới 3 lần đạt. Còn chỗ để học, và nhóm có cả câu đúng lẫn câu sai. Xác suất rơi vào dải theo tỉ lệ đạt thật p:
- p = 0,02: 0,15. Có tới 85% số nhóm là toàn sai.
- p = 0,10: 0,56.
- p = 0,25: 0,79. Đây là vùng tốt.
- p = 0,50: 0,36, vì thường được nhiều hơn 3. Nhóm vẫn đầy tín hiệu, chỉ là ngoài dải.
- p = 0,95: 0,00, và 66% số nhóm toàn đúng.

Lưu ý là lượng tín hiệu p(1 − p) lớn nhất ở 0,5. Dải 1 tới 3 chọn thấp hơn để đề còn dùng được khi model giỏi lên.

## Vì sao một cổng tạo vách đá?
Một đề bẫy điển hình có một điểm chí mạng: nhận ra một chỉ số đã vượt ngưỡng phải dừng thì đúng, không nhận ra thì sai. Với một model nhất định, việc "nhận ra" gần như là có hoặc không. Tỉ lệ đạt trên các đề kiểu này dồn về hai đầu. Lab mô phỏng: 75% số đề cho 0/8 hoặc 8/8, chỉ 12% trong dải, dù **trung bình** là 0,49. Bài viết gốc báo cáo 78% và khoảng một phần mười, rất gần.

Đây là bẫy của con số trung bình. Lô toàn đề 0 và 1 có trung bình 0,5 và tín hiệu bằng 0. Lô đồng đều cũng có trung bình 0,5 và tín hiệu 0,25 ở mọi đề. Báo cáo "tỉ lệ đạt 50%" không phân biệt được hai lô.

Gợi ý thêm cho đề khó cũng hay thất bại: một câu gợi ý lật đề từ 0/8 thẳng lên 8/8.

## Ghép nhiều yêu cầu vừa sức
$$p_{\text{đề}}=\prod_{j=1}^{m}p_j,\qquad 0{,}62^2\approx0{,}38,\qquad 0{,}62^3\approx0{,}24$$

Thay vì một cổng khó, dùng vài yêu cầu định lượng mà mỗi cái model làm được khoảng 60%: chỉnh liều bao nhiêu, đo lại sau bao lâu, giảm tốc độ tới mức nào. Bài gốc gọi đó là các quyết định "bao nhiêu", khác với quy tắc dừng hay chạy. Nếu lỗi ở các yêu cầu gần như độc lập, xác suất qua hết là tích.

Lab cho kết quả: một yêu cầu, 18% số đề trong dải. Hai yêu cầu, 60%. Ba yêu cầu, 74%. Tám yêu cầu thì quá tay: 83% số đề cho 0/8 hoặc 8/8, chủ yếu là 0/8. Số yêu cầu trở thành một núm vặn mượt, thứ mà bẫy đơn không có.

Giả định độc lập phải kiểm tra. Tác giả thấy các lỗi trong cùng một rollout gần như độc lập, nhưng khi đòi ba hành động thì lại có lệch: làm được việc thứ hai khiến việc thứ ba khó đạt hơn, vì sự chú ý bị chia. Nếu cả ba yêu cầu cùng dựa vào một con số trung gian, sai một là sai hết, và bạn quay lại một cổng. Ghi kết quả **từng tiêu chí** của mỗi lần thử, rồi so tỉ lệ cùng đạt với tích của các tỉ lệ riêng.

## Cặp song sinh "không làm gì"
Nếu mọi đề đều có lỗi cần sửa, model học được rằng luôn phải can thiệp. Tác giả đo điều này bằng các đề song sinh: cùng bối cảnh, nhưng đáp án đúng là không hành động. Cách làm là lấy một đề thật, nhích một trị số về ngay bên trong phía an toàn của ngưỡng. Ở đề thường, tỉ lệ can thiệp thừa chỉ là 2–5%. Ở đề song sinh nó lên 36–70% trên ba họ model, và tỉ lệ đạt trong một lần thử còn 15–31%. Đề song sinh vừa bịt đường tắt, vừa thường có độ khó vừa phải.

Khi dùng, giữ mọi chi tiết bề mặt giống nhau. Nếu đề "không làm gì" ngắn hơn hẳn, model sẽ học độ dài thay vì học phán đoán.

## Đề bị loại vẫn còn giá trị
Sửa một đề hỏng rẻ hơn viết đề mới. Bài gốc báo cáo việc chuyển đổi đề hỏng thành công nhiều hơn viết mới khoảng bốn lần. Với đề 8/8, dời một trị số lại gần ngưỡng quyết định và giữ phần còn lại của hồ sơ khớp nhau. Với đề 0/8, trước hết phải nghi ngờ chính đề: đáp án có đúng không, bộ chấm có từ chối cách viết hợp lệ không, thông tin có đủ không. Nếu hồ sơ có lỗ hổng, hãy nói rõ nhật ký ghi gì và không ghi gì, rồi để model tự suy luận. Dạy luôn cách suy luận thì đề thành quá dễ.

Bộ chấm nhiễu cũng dìm điểm. Model làm đúng hoàn toàn, bộ chấm sai 10% mỗi tiêu chí, ba tiêu chí: chỉ còn 0,73 số lần được chấm đạt. Đề trông khó hơn thật vì cái thước.

## Tám lần thử là một phép đo thô
Đạt 0/8 không có nghĩa là bất khả. Khoảng tin cậy Wilson 95% của p khi thấy 0/8 là từ 0 tới 0,32. Đề có p = 0,15 cho 0/8 với xác suất 0,27. Trước khi vứt một đề đắt tiền, chạy thêm 24 lần. Ngược lại, chọn những đề tình cờ đạt 2/8 rồi báo cáo "bộ đề của chúng tôi ở mức 25%" là một dạng chọn lọc theo may rủi. Đo lại bằng lượt chạy mới sẽ thấy con số trôi về trung bình.

Độ khó cũng là quan hệ giữa đề và **model hiện tại**. Bộ đề hợp hôm nay sẽ thành 8/8 sau vài nghìn bước. Hãy lên lịch đo lại, và giữ sẵn núm vặn để nâng. [A1](lesson:g6-difficulty) bàn cách phân bổ đề trong lúc huấn luyện.

# ag-env-factory
## 450.000 pull request, còn lại 21.336 đề
Muốn dạy agent sửa mã, cần rất nhiều môi trường: một kho mã ở trạng thái lỗi, một mô tả, và cách chấm tự động. Viết tay thì không kịp. GitHub có sẵn hàng triệu pull request, mỗi cái là một cặp "trước và sau". [SWE-rebench](https://arxiv.org/abs/2505.20411) lấy khoảng 450.000 pull request và lọc còn 21.336 đề từ 3.468 kho. Tỉ lệ giữ là 4,7%.

Bài [RL Environments and RL for Science](https://newsletter.semianalysis.com/p/rl-environments-and-rl-for-science) của SemiAnalysis mô tả cả một ngành đang hình thành quanh việc này. Bài đó thu phí và mình chỉ đọc được phần mở, nên các con số từ đó cần được coi là của tác giả. Phần kỹ thuật dưới đây bạn tự kiểm tra được.

## Ba điều kiện của một đề hợp lệ
Chạy bộ test ở trạng thái trước và sau bản vá thật:

$$\text{F2P}=\{t:\text{trượt trước, đạt sau}\}\neq\varnothing,\qquad \text{P2P}=\{t:\text{đạt trước, đạt sau}\},\qquad R=\mathbb 1[\text{mọi } t\in \text{F2P}\cup\text{P2P đạt}]$$

Điều kiện thứ nhất: phải có ít nhất một test chuyển từ trượt sang đạt. Không có thì không biết lỗi đã được sửa hay chưa. Điều kiện thứ hai: bản vá thật phải làm mọi test liên quan đạt. Điều kiện thứ ba: các test vốn đạt phải tiếp tục đạt.

Lab dựng một ví dụ tí hon. Hàm tính trung bình sập với danh sách rỗng. Test "danh sách rỗng" thuộc F2P, hai test còn lại thuộc P2P. Bây giờ thử một bản vá lười: luôn trả về 0. Nếu chỉ chấm F2P, nó được 1 điểm. Chấm đủ cả hai nhóm, nó được 0. P2P không phải phần phụ. Nó là hàng rào chống phá chỗ khác.

## 95% rơi ở đâu?
- Pull request không kèm test.
- Kho không dựng lại được: thiếu phiên bản thư viện, cần dịch vụ ngoài, cần hệ điều hành khác.
- Test trượt cả trước lẫn sau vì môi trường hỏng.
- Mô tả quá mơ hồ. Test kiểm tra một tên hàm mà đề không hề nhắc tới. Agent giỏi vẫn trượt.
- Test chập chờn.

Lý do thứ tư khó lọc tự động nhất và gây hại nhất, vì nó dạy model rằng làm đúng cũng không được gì.

## Test chập chờn làm hỏng cả hai phía
Một test không liên quan trượt ngẫu nhiên với tỉ lệ f. Xác suất nó trượt ở lần "trước" rồi đạt ở lần "sau", và lọt vào F2P, là f(1 − f): 0,02 khi f = 2%, 0,09 khi f = 10%. Đề tưởng hợp lệ mà chẳng có lỗi nào. Chạy lặp ba lần mỗi phía và đòi kết quả nhất quán thì con số 0,09 còn 0,00073.

Phía bên kia, bản vá đúng có thể bị chấm sai. Bộ 40 test, mỗi test chập chờn 1%: chỉ 0,67 số lần cả 40 cùng đạt. Một phần ba phần thưởng của bản vá đúng bị mất. Agent nhận nhiễu, và bạn tưởng đề khó.

## Tự tạo lỗi
Khi pull request không đủ, có thể đi ngược: lấy kho đang chạy tốt, làm hỏng một chỗ, và dùng chính bộ test có sẵn làm giám khảo. [SWE-smith](https://arxiv.org/abs/2504.21798) tạo 50.000 đề từ 128 kho theo cách này: nhờ LLM viết lỗi, sửa cây cú pháp theo luật, ghép nhiều lỗi, hoặc đảo ngược pull request cũ. Ưu điểm lớn là chỉ dựng môi trường một lần cho mỗi kho, rồi tạo được hàng trăm đề.

Nhược điểm là phân phối lỗi. Lỗi do luật tạo ra thường nằm gọn ở một dòng và dễ tìm bằng cách đọc diff trong đầu. Lỗi thật thường là hiểu sai yêu cầu, trải qua nhiều file. Chấm agent chỉ trên lỗi tổng hợp sẽ lạc quan. Luôn giữ một tập kiểm tra từ lỗi thật, và từ các kho **không có** trong tập huấn luyện.

## Chi phí trên mỗi rollout có ích
SemiAnalysis nêu mức khoảng 20.000 đô cho một website giả lập. Đắt hay rẻ tùy vào số lần dùng lại. Lab giả sử 50 việc, 8 rollout mỗi lượt, 0,02 đô mỗi lần chạy:
- Chạy một lượt, 20% nhóm có tín hiệu: 250 đô mỗi rollout có ích.
- Chạy mười lượt, vẫn 20%: 25 đô.
- Chạy mười lượt, 70% nhóm có tín hiệu: 7,17 đô.

Chỉnh độ khó cho đúng dải làm chi phí giảm hơn ba lần mà không cần mặc cả với ai. Nhưng dùng lại mười lượt cũng có giới hạn: model thuộc website. Tín hiệu còn, năng lực mới thì không. Theo dõi điểm trên một website chưa thấy để biết lúc nào nên mua cái mới.

## Danh sách nhận hàng
Trước khi đưa một lô môi trường vào huấn luyện, dù mua hay tự làm:
- Lời giải chuẩn đạt 100% qua mười lần chạy lặp. Lời giải rỗng đạt 0%.
- Chạy hai bản song song không thấy dữ liệu của nhau.
- Agent không đọc được test ẩn, lịch sử git có bản vá, hoặc mạng ngoài. Thử bằng cách tự đóng vai kẻ gian. [AG8](lesson:ag-reward-hacking) có danh sách.
- Đọc 20 đề và tự hỏi: chỉ với mô tả này, một kỹ sư giỏi có biết phải làm gì không?
- Ghi giấy phép của từng kho và ngày cắt dữ liệu, để biết model gốc có thể đã thấy bản vá hay chưa.

[AG2](lesson:ag-environment) dạy dựng một môi trường cho cẩn thận. Bài này hỏi làm sao giữ được sự cẩn thận ấy khi có 20.000 cái.

# ag-decoupled-async
## Ba mươi mốt chỗ ngồi chờ một câu dài
Bốn máy sinh, mỗi máy tám chỗ, tổng cộng 32 quỹ đạo chạy song song. Đa số xong sau khoảng 10 giây. Một quỹ đạo mất 90 giây. Nếu trainer chỉ bắt đầu khi cả 32 đã xong, 31 chỗ ngồi không trong phần lớn thời gian. Lab đo cách chạy đồng bộ này: chỉ 23% số chỗ bận, 0,48 quỹ đạo mỗi giây.

Agent làm chuyện này tệ hơn toán, vì độ dài quỹ đạo có đuôi rất dài. [AG7](lesson:ag-async) dạy đánh đổi giữa tốc độ và độ cũ của dữ liệu. Bài này đi vào một câu hỏi thiết kế cụ thể hơn: khi trọng số mới tới lúc quỹ đạo đang dở dang, làm gì với nó? [Laminar](https://github.com/verl-project/laminar), hệ thống được công bố ở [EuroSys 2026](https://dl.acm.org/doi/10.1145/3767295.3803580), hỗ trợ cả hai câu trả lời. Mình đọc README và thông tin thư mục của bài, không đọc toàn văn.

## Hai mặt phẳng
Tách hẳn việc sinh và việc học, rồi nối bằng hai kho trung chuyển:
- **Mặt phẳng dữ liệu**: quỹ đạo xong thì đưa vào kho đệm. Trainer lấy từ đó lúc nào cần.
- **Mặt phẳng trọng số**: trainer ghi bản mới vào trạm rồi đi tiếp. Mỗi máy sinh tự kéo về khi nó sẵn sàng.

Trạm trọng số nghe tầm thường nhưng cứu được nhiều. Nếu trainer phải đẩy trực tiếp cho 16 máy, mỗi máy 8 giây, nó bị chặn 128 giây. Ghi vào trạm chỉ chặn 8 giây. Máy sinh nào đang bận thì kéo sau.

## Khi trọng số mới tới giữa chừng
**Trộn phiên bản.** Ngắt quỹ đạo, nạp trọng số mới, đọc lại phần đã viết rồi viết tiếp. Không chỗ nào trống. Lab đo 2,12 quỹ đạo mỗi giây, nhanh nhất. Đổi lại, mỗi quỹ đạo chạm trung bình 1,38 phiên bản. Phần đầu do policy cũ viết, phần cuối do policy mới. Khi tính tỉ số xác suất, phải lưu log-xác suất đúng của phiên bản đã sinh từng token, và mỗi lần ngắt tốn một lượt đọc lại ngữ cảnh.

**Một phiên bản.** Quỹ đạo sinh trọn bằng một bộ trọng số. Sạch về mặt thống kê, dễ gỡ lỗi. Nhưng máy sinh phải chờ quỹ đạo cuối cùng của nó xong mới nạp bản mới. Đuôi dài quay lại hành hạ: 1,13 quỹ đạo mỗi giây, 53% chỗ bận.

$$\text{tỉ lệ chỗ bận}=\frac{\sum_i \ell_i}{S\cdot T},\qquad \text{với rào đồng bộ: } T=\max_i \ell_i$$

## Dồn khách về một xe
Laminar thêm **dynamic repack** cho cách thứ hai. Khi hai máy cùng phiên bản cũ mỗi máy chỉ còn ba quỹ đạo dở, chuyển ba cái từ máy này sang máy kia. Máy vừa trống nạp ngay trọng số mới và nhận việc. Giống như gom khách của hai chuyến xe muộn về một xe.

Trong lab, dồn máy đưa cách một phiên bản từ 1,13 lên 1,59 quỹ đạo mỗi giây, chỗ bận từ 53% lên 75%. Tuổi trung bình của dữ liệu còn giảm từ 0,47 xuống 0,39 phiên bản, vì máy được nạp bản mới sớm hơn. Lab bỏ qua chi phí chuyển: phải mang theo bộ đệm KV hoặc đọc lại ngữ cảnh. Với quỹ đạo agent dài 100.000 token, chi phí ấy đáng kể.

Lợi ích cũng phụ thuộc nhịp phát trọng số. Lab phát bản mới mỗi 40 giây. Khi thử với nhịp 10 giây, ngắn hơn hầu hết đuôi, mọi máy luôn ở trạng thái cũ và dồn máy chỉ giúp thêm chút ít. Hãy so nhịp phát với phân vị 95 của thời gian quỹ đạo.

## Báo cáo nói gì?
Trên Qwen3-Coder-30B với SWE-rebench và 64 GPU H800, README ghi tỉ lệ giải trên SWE-bench Verified tăng từ 46,6% lên 52,2%, vượt đỉnh 51,4% của baseline. Để vượt đỉnh ấy, hệ thống dùng ít hơn 33% mẫu và ít hơn 64% giờ GPU.

Hai con số tiết kiệm khác nhau vì chúng đo hai thứ. Ít mẫu hơn nói về **hiệu quả thống kê**: dữ liệu mới hơn và nhất quán hơn. Ít giờ GPU hơn gồm thêm **hiệu quả hệ thống**: máy bận hơn. Nếu tách ra, khoảng 1 − 0,36/0,67 ≈ 46% giờ GPU trên mỗi mẫu được tiết kiệm. Đây là phép suy của mình từ hai con số công bố. Kết quả do chính nhóm phát triển báo cáo trên một nhiệm vụ.

## Độ dài và độ cũ tương quan với nhau
Có một độ chệch tinh vi trong mọi hệ thống bất đồng bộ. Quỹ đạo ngắn xong trước, vào kho trước, được học trước. Quỹ đạo dài luôn đến muộn, và luôn cũ hơn. Nếu bạn loại quỹ đạo quá cũ, bạn đang loại quỹ đạo dài, tức loại các đề khó. Reward trung bình tăng mà năng lực trên đề khó thì đứng yên.

Hai cách phòng: vẽ phân bố độ dài của dữ liệu **đã học** cạnh dữ liệu **đã sinh**; và khi cần loại, loại theo nhóm đề chứ đừng loại từng quỹ đạo.

## Chọn cách nào?
Quỹ đạo ngắn và đều thì đồng bộ là đủ, và dễ gỡ lỗi nhất. Đuôi dài vừa phải và bạn đang nghiên cứu thuật toán: một phiên bản kèm dồn máy, để mỗi quỹ đạo có một policy rõ ràng. Quỹ đạo kéo dài qua nhiều lần cập nhật: trộn phiên bản, với log-xác suất lưu theo token và [score centering](lesson:fn-score-centering) hoặc cắt tỉ số để chặn drift. Dù chọn cách nào, hãy giữ được khả năng chạy lại đồng bộ với cùng seed. Đó là thước để biết sự bất đồng bộ có đang làm hỏng việc học hay không.

# ag-lean
## Một giám khảo không thể bị thuyết phục
Trong RL cho toán bằng lời, bộ chấm so đáp án cuối. Lập luận sai mà ra đúng số vẫn được điểm. Trong chứng minh hình thức, mỗi bước phải qua một chương trình kiểm tra nhỏ gọi là kernel. Văn hay, tự tin, dài dòng đều vô ích. Chứng minh đạt hoặc không đạt.

Nghe như giấc mơ của người làm phần thưởng. Bài [Lean và học tăng cường](https://akifumi-wachi-4.github.io/website/rl4fm_lean.html?v=2) của Akifumi Wachi, phần đọc thêm cho cuốn sách tiếng Nhật về RL cho foundation model, giải thích rất rõ cách ghép hai thứ này. Bài học đi theo hướng ấy, bằng một trợ lý chứng minh tí hon mà bạn đọc hết được trong mười phút.

## Trạng thái là danh sách việc còn nợ
Muốn chứng minh: nếu 0 < x < π thì 0 < x·sin x. Trong Lean, trạng thái là giả thiết đang có và các mục tiêu chưa đóng. Mỗi lệnh, gọi là tactic, biến đổi danh sách mục tiêu:
- `mul_pos`: tích dương nếu từng thừa số dương. Một mục tiêu thành hai: 0 < x và 0 < sin x.
- `exact h`: mục tiêu đầu chính là giả thiết. Còn một.
- `sin_pos`: sin x dương nếu 0 < x và x < π. Một lại thành hai.
- `exact h` hai lần nữa. Còn 0 mục tiêu. Xong.

Lab in đúng dãy ấy: 2, 1, 2, 1, 0. Bỏ bước cuối, kernel từ chối. Để ý rằng số mục tiêu có lúc **tăng**. Dùng "số mục tiêu còn lại" làm phần thưởng trung gian sẽ phạt đúng những bước chia bài toán thông minh.

## Viết thành MDP
$$s_t=\text{các mục tiêu còn mở},\qquad a_t=\text{tactic},\qquad r_t=-1\ \text{mỗi bước tới khi hết mục tiêu}$$

Trạng thái được quan sát đầy đủ và môi trường tất định. Đây là món quà hiếm hoi trong agentic RL. Phần thưởng −1 mỗi bước là thiết kế của AlphaProof: giá trị của một trạng thái bằng âm số bước còn lại, nên hàm giá trị học được "bài này còn bao xa", và chứng minh ngắn được ưu tiên. Lab dùng tìm kiếm theo chi phí này để chứng minh 0 < x·sin²x + x²·x: 11 bước, thử 55 tactic. Với mục tiêu sai 0 < −x, tìm kiếm cạn kiệt và trả về không có chứng minh.

DeepSeek-Prover đi đường khác. [V1.5](https://arxiv.org/abs/2408.08152) và [V2](https://arxiv.org/abs/2504.21801) cho LLM viết trọn chứng minh, kernel chấm một điểm 0 hoặc 1 ở cuối, rồi dùng RL trên điểm ấy. V2 chẻ định lý thành các mục tiêu con trước, giải từng phần rồi ráp lại. Hai kiểu tương ứng với hai lựa chọn bạn đã gặp: tìm kiếm có hàm giá trị ở [W3](lesson:wm-muzero), hoặc policy gradient trên cả câu trả lời.

## Kernel đúng, nhưng câu hỏi có thể sai
Kernel chỉ bảo đảm chứng minh khớp với **mệnh đề đã viết**. Ba lỗ hổng nằm ngoài nó:
- **Tiên đề tự khai.** Chương trình viết `axiom goal : False` rồi suy ra mọi thứ. Nếu bộ chấm chỉ hỏi "có lỗi biên dịch không", nó qua. Lab cho thấy bộ chấm lỏng chấp nhận cả tiên đề tự khai lẫn `sorry`. Bộ chấm chặt phải kiểm tra danh sách tiên đề được dùng, và đúng tên định lý.
- **Đề đã dịch sai.** Bài toán lời được dịch sang Lean với giả thiết mâu thuẫn thì chứng minh được bất kỳ điều gì. Phép thử: thử chứng minh phủ định, hoặc chứng minh False từ giả thiết.
- **Sửa đề.** Nếu model được viết cả file, nó có thể định nghĩa lại ký hiệu. Hãy cố định phần đề và chỉ cho điền phần chứng minh.

Tức là [bài học về reward hacking](lesson:ag-reward-hacking) vẫn nguyên giá trị. Nó chỉ lùi về một chỗ hẹp hơn, dễ canh hơn.

## Đọc bảng pass@k
DeepSeek-Prover-V2 671 tỉ tham số trên miniF2F: một lần thử đạt 61,9%, 32 lần đạt 82,4%, 8.192 lần đạt 88,9%. Giả sử mọi đề khó như nhau với p = 0,619. Khi đó 32 lần thử phải đạt gần 100%. Thực tế chỉ 82,4%. Vậy đề chia thành hai loại: đa số rất dễ với model, và một phần gần như không với tới. Tăng số lần thử lên 256 lần, từ 32 tới 8.192, chỉ mua thêm 6,5 điểm.

Đây là chỗ RL lúc giải có lý: thay vì thử nhiều hơn với cùng policy, tạo ra các biến thể của chính đề khó đó và **học** trên chúng. AlphaProof làm điều này cho các bài thi olympic. Nó rất tốn, và chỉ khả thi vì giám khảo không sai.

## Mang gì về cho bài toán của bạn?
Đa số công việc không có kernel. Nhưng ta có thể mượn cấu trúc: tách phần sinh khỏi phần kiểm; để phần kiểm nhỏ, đơn giản và độc lập với model; và chỉ thưởng khi phần kiểm đồng ý. Kiểm tra kiểu, bộ test ẩn, trình giải ràng buộc đều là những kernel một phần.

Cũng cần nhớ giới hạn. Chứng minh hình thức đo khả năng viết chứng minh **khi đề đã được phát biểu chính xác**. Chọn định nghĩa đúng, đặt câu hỏi hay và giải thích cho người khác nằm ngoài điểm số ấy. Báo cáo về "AI giải toán" nên nói rõ phần nào do kernel xác nhận và phần nào do người phát biểu đề đảm nhận.

# kd-pedagogical
## Thầy biết đáp án, và đó là vấn đề
Một chuyến bay rời San Francisco lúc 21 giờ, tới Boston lúc 5 giờ sáng. Bay mấy tiếng? Học trò trả lời 8 và sai. Thầy được cho xem đáp án là 5, rồi viết lời giảng: "Đáp án là 5, vậy chuyến bay dài 5 tiếng." Đúng tuyệt đối. Học trò chép theo và học được một điều nguy hiểm: cứ nói ra một con số như thể nó hiển nhiên.

Lời giảng tốt thì khác. "Đồng hồ chênh 8 tiếng. Boston đi trước San Francisco 3 múi giờ. Vậy thời gian bay là 8 − 3 = 5." Từng bước đều là thứ học trò có thể tự nghĩ ra, chỉ là chưa nghĩ tới.

Bài [Pedagogical RL](https://oasys-lab.org/papers/pedagogical-rl.pdf) huấn luyện chính model làm thầy của nó bằng RL. Phần thưởng đòi hai thứ cùng lúc: lời giảng phải đúng, và phải nằm trong tầm với của học trò.

## Vì sao không để học trò tự mò?
Nếu học trò chỉ tự giải được 0,5% số lần, thì 16 lần thử đều trượt với xác suất 0,92. GRPO không có gì để học. Thầy được xem đáp án có thể đúng 60%, và 8 lần đều trượt chỉ còn 0,0007. Thông tin riêng biến một bài toán không có tín hiệu thành một bài toán đầy tín hiệu. Vấn đề còn lại là chuyển nó sang người không được xem.

## Đo "tầm với" thế nào cho đúng?
Cách đầu tiên ai cũng nghĩ tới: lấy xác suất học trò tự viết ra cả lời giảng. Lab so hai lời giảng. Lời thứ nhất có một cú nhảy xác suất 1/100 rồi chín bước hiển nhiên. Lời thứ hai có mười bước, mỗi bước 1/2. Xác suất cả bài là 0,010 và 0,00098. Thước này chấm lời giảng cẩn thận thấp hơn mười lần, chỉ vì nó dài hơn.

Cách thứ hai: lấy trung bình theo token. Surprisal trung bình là 0,461 cho cú nhảy và 0,693 cho mười bước nhỏ. Lại chấm ngược. Thầy chỉ cần thêm nhiều câu thừa là trung bình đẹp lên.

Điều ta quan tâm là **chỗ gập ghềnh nhất**. Đo ở mỗi token khoảng cách giữa token học trò thích nhất và token thầy viết, rồi lấy cực đại trơn:

$$d_t=\log\pi_S(a_t^{\max})-\log\pi_S(\tau_t),\qquad G_{\text{jump}}=\exp\Big[-\frac{\lambda}{\beta}\log\Big(\frac1T\sum_{t}e^{\beta d_t}\Big)\Big]$$

Với β = 2 và λ = 1, lab cho 0,053 với cú nhảy và 1,000 với mười bước nhỏ. Vì sao không lấy cực đại thẳng? Với hai cú nhảy bằng nhau, giảng rõ được một cái mà điểm cực đại vẫn 0,083 như cũ. Bản trơn đi từ 0,184 lên 0,255, nên thầy được khen cho nửa đường.

## Rò rỉ là một chuyện khác
Có token học trò viết được dễ dàng mà vẫn là gian lận. Đang phân vân giữa hai tác giả, thầy viết thẳng tên đúng. Học trò cũng có thể đoán trúng, nên không có cú nhảy nào. Nhưng thầy chọn tên ấy **vì đã xem đáp án**.

Phép đo thứ hai hỏi: biết thêm đáp án thì học trò viết token này dễ hơn bao nhiêu? Lấy cửa sổ vài token có mức tăng lớn nhất. Trong lab, lời giảng theo múi giờ có cửa sổ tệ nhất 0,17 nat và điểm 0,85. Lời giảng dựa vào đáp án có 1,82 nat và điểm 0,16.

## Nhân, đừng cộng
Phần thưởng là R × G. Vì sao không R + w·G? Lab dựng hai thầy có cùng tỉ lệ đúng và cùng độ dễ hiểu trung bình. Thầy tốt dễ hiểu đúng lúc giải đúng. Thầy dở dễ hiểu đúng lúc giải sai. Phép cộng cho hai người điểm y hệt nhau ở mọi w. Phép nhân cho 0,45 và 0,05.

Trong thí nghiệm mê cung của bài báo, học trò học từ thầy huấn luyện bằng phép nhân đạt 98%. Với phép cộng, ở cả sáu trọng số họ thử, đạt 0%. Thay cực đại trơn bằng trung bình cũng đưa về 0% trong thiết lập chính.

## Cho thầy nháp riêng
Bắt mọi suy nghĩ của thầy phải dễ hiểu sẽ cấm luôn việc tìm tòi. Vì vậy thầy có một phần nháp riêng, trong đó được suy ngược từ đáp án, rồi mới viết phần giảng. Chỉ phần giảng bị chấm độ dễ theo, và chỉ phần giảng đưa cho học trò. Gradient vẫn chạy qua cả hai, nên cách nháp hay cũng được củng cố.

Theo báo cáo, trên bài tạo phân tử với Qwen3-14B, tỉ lệ đạt trong một lần thử là 2,27 với model gốc, 3,00 với GRPO, 4,00 với tự chưng cất có thông tin riêng, và 11,05 với phương pháp này. Trên toán khó, pass@4 trung bình là 57,8% so với 39,4% của GRPO, và tỉ lệ rò rỉ 3% so với 60% khi SFT thẳng. Đọc kỹ thì trên BrowseComp-Plus, mỗi cấu hình chỉ có một seed trong hình theo dõi quá trình huấn luyện.

## Khác gì với các cách chưng cất trong khóa?
[OPD](lesson:opd) để thầy chấm bài của học trò. Ở đây thầy viết bài mẫu, và được huấn luyện để bài mẫu ấy vừa sức. [OD3](lesson:od-query-design) cũng bàn về việc cho teacher xem thêm thông tin, nhưng teacher ở đó cố định. Nét mới là **teacher cũng học**, và học trò là thước đo.

Nhược điểm rõ nhất là chi phí: hai vòng RL và SFT lồng nhau, cộng một lần forward của học trò cho mỗi lời giảng. Phương pháp cũng cần thông tin riêng thật sự có ích. Với bài mà đáp án không gợi ý gì về cách làm, thầy cũng bí như trò.

Nếu chưa muốn làm RL, bạn vẫn dùng được phần đo: tính d_t cho dữ liệu SFT sẵn có, xem 20 token gập ghềnh nhất, và viết lại các lời giải ở đó. Đó là cách rẻ nhất để biết bộ dữ liệu của bạn đang dạy suy luận hay dạy nói bừa cho tự tin.

# kd-language-gap
## Hỏi tiếng Lào, trả lời tiếng Thái
Together AI thấy một lỗ hổng lạ: yêu cầu Qwen3.8-27B dịch sang tiếng Lào thì nó viết tiếng Thái, một ngôn ngữ gần nhưng khác hẳn hệ chữ. Trên bộ FLORES-200, model đạt 5,5 điểm chrF++, và chỉ 11% câu trả lời dùng chữ Lào. Một model lớn hơn, Kimi-K3.1-Pro, đạt 47,5. Họ [kể lại](https://x.com/togethercompute/status/2126025460416921661) cách chưng cất kỹ năng này với tổng chi phí 260 đô.

Câu chuyện hay ở chỗ nó đi vấp rồi mới đúng. Bài học dùng bảng số của họ để luyện đọc kết quả của mọi dự án chưng cất hẹp.

## Vì sao không làm on-policy?
On-policy distillation cần xác suất của teacher trên đúng các token của student. Hai model này dùng hai bộ token khác nhau. Lab minh họa: cùng một chữ Lào, một bên cắt thành ba mảnh, bên kia thành hai. Chữ ghép lại giống nhau, còn token thì không khớp. [KD4](lesson:kd-contracts) nói kỹ về hợp đồng token này.

Vì vậy họ đi đường cũ: teacher dịch, student học theo bằng SFT trên LoRA. Teacher chỉ cần một API trả chữ. Lab ước lượng 4.000 bản dịch, mỗi bản 175 token ra, tốn khoảng 7,5 đô theo giá trong bài. Phần đắt là huấn luyện và đánh giá.

## Lọc dữ liệu của thầy
Teacher cũng có lúc viết sai hệ chữ. Bộ lọc của họ rất giản dị: giữ câu có ít nhất 70% chữ cái thuộc đúng hệ chữ. Lab viết lại bằng vài dòng: câu Lào thật được 100%, câu Thái được 0%, câu trộn tiếng Anh 35% và bị bỏ.

Bộ lọc này bắt lỗi hình thức và mù với lỗi nghĩa. Một câu Lào trôi chảy mà dịch sai vẫn lọt. Vì vậy họ thêm một phép đo thứ hai: dịch ngược về tiếng Anh rồi so với câu gốc. Cách ấy cũng có điểm yếu, vì người dịch ngược chính là teacher.

## Đọc bảng: bốn lần chạy
$$\text{tỉ lệ đóng khoảng cách}=\frac{\text{student sau}-\text{student trước}}{\text{teacher}-\text{student trước}}=\frac{44{,}3-5{,}5}{47{,}5-5{,}5}\approx 0{,}92$$

- **945 câu dịch của người**: Lào 44,7. Thái rơi từ 46,7 xuống 5,3.
- **965 câu của thầy, chỉ Lào**: Lào 41,8. Thái 44,3.
- **965 Lào và 989 Thái của thầy**: Lào 41,9. Thái 47,4.
- **3.834 Lào và 989 Thái của thầy**: Lào 44,3. Thái 47,8.

Nếu bảng chỉ có cột Lào, lần chạy đầu thắng. Nó cũng là lần chạy hỏng nặng nhất: model đã học "khi được bảo dịch thì viết tiếng Lào", và gần như không câu Thái nào còn dùng chữ Thái. Lỗi ban đầu không được sửa. Nó chỉ đổi chiều.

Bài học thứ nhất: **đo hàng xóm của kỹ năng cần dạy**. Thái là hàng xóm hiển nhiên ở đây. Với bạn, hàng xóm của "viết SQL cho Postgres" là SQL cho MySQL; của "trả lời ngắn" là khả năng viết dài khi cần. Liệt kê ba hàng xóm trước khi huấn luyện, và đo chúng ở mỗi lần đánh giá.

## Vì sao dữ liệu của thầy ít gây quên hơn dữ liệu của người?
Cùng khoảng 950 câu, cùng số bước. Bản dịch của người làm Thái sụp, bản dịch của thầy thì chỉ xói mòn nhẹ. Bài không chứng minh lý do. Một giả thuyết hợp lý: văn của model dễ đoán hơn đối với một model khác, nên cập nhật nhỏ hơn và ít phá hơn. Bạn kiểm tra được bằng cách đo surprisal của hai bộ dữ liệu dưới model gốc, và đo độ dịch trọng số. [U7](lesson:u-razor) nhìn việc quên theo cùng hướng.

Bài học thứ hai: **trộn dữ liệu giữ nền rất rẻ**. Khoảng 1.000 câu Thái đủ giữ kỹ năng cũ, thậm chí nhích lên trên mức gốc. Nhưng nó chỉ giữ thứ bạn đã nghĩ tới. Các ngôn ngữ láng giềng khác cần được đo riêng.

## Các con số "93%" và "92%"
Bài viết nói student đạt 93% điểm của teacher: 44,3/47,5. Tỉ lệ đóng khoảng cách là 92%. Ở đây hai số gần nhau vì điểm xuất phát gần 0. Thử một kỹ năng mà student đã được 40 còn teacher 47,5: student lên 44 thì đạt 94% điểm của teacher nhưng mới đóng 53% khoảng cách. Hãy báo cả hai, kèm điểm xuất phát.

Còn chrF++ đo sự trùng ký tự với bản dịch mẫu. Bản dịch của người và bản dịch của thầy khác phong cách, nên student học từ người có lợi thế khi chấm bằng mẫu của người. Chênh 44,7 và 44,3 gần như chắc chắn nằm trong vùng đó. Điểm chưng cất vượt được teacher hay không cũng phải đọc với sự dè dặt ấy.

## Khi nào nên bắt chước dự án này?
Có đủ bốn điều: kỹ năng hẹp và đo được; teacher làm tốt rõ rệt, đo trên chính bài kiểm tra của bạn; student có nền gần đó, ở đây là tiếng Thái; và điều khoản sử dụng của teacher cho phép dùng đầu ra để huấn luyện. Điều cuối cùng cần đọc trong hợp đồng, đừng suy từ việc API chạy được. Nếu student thiếu hẳn nền, vài nghìn câu sẽ dạy được bề mặt mà không dạy được ngôn ngữ, và chrF++ có thể không cho bạn biết.

Trước khi chạy, viết sẵn quy tắc chọn: "lấy lần chạy có điểm Lào cao nhất **trong số** các lần giữ tiếng Thái không giảm quá 1 điểm". Lab áp dụng quy tắc ấy và chọn đúng lần chạy thứ tư. Viết trước khi thấy số thì nó mới là quy tắc.

# kd-mopd-one-gpu
## Multi-teacher OPD trong một notebook
[Notebook của Liquid AI](https://colab.research.google.com/github/Liquid4All/cookbook/blob/main/finetuning/notebooks/lfm3_mopd_with_trl.ipynb) chạy MOPD bằng thư viện TRL trên một GPU T4: một student nhỏ, hai teacher chuyên môn, mỗi đề mang nhãn cho biết ai chấm. Toàn bộ ngân sách là 80 bước, mỗi bước 4 rollout, tức 320 câu trả lời. Không nhiều hơn một buổi chiều.

Phần này rất đáng chạy thử, và cũng rất dễ đọc nhầm kết quả. Bài học đi qua cả hai. Mình đã đọc mã trong notebook nhưng chưa chạy nó.

## Ba mảnh ghép
**Bảng teacher.** Truyền một từ điển từ tên tới model. Cột `teacher_id` trong dữ liệu chọn người chấm cho từng đề. Đây là định tuyến cứng: mỗi đề đúng một teacher. [MI3](lesson:mi-conditioning-composition) bàn khi nào cần mềm hơn.

**Chiều KL.** Tham số beta chọn chiều. Trong quy ước của notebook, beta = 1 là reverse KL và beta = 0 là forward KL. Thư viện khác có thể đặt ngược, nên hãy kiểm tra bằng hai phân phối tính tay. Lab cho cùng một cặp: 0,706 theo reverse và 0,465 theo forward với teacher thứ nhất.

**LoRA.** Chỉ huấn luyện một adapter hạng 32 với learning rate 1,5 × 10⁻⁵. Teacher và student dùng chung bộ token, điều kiện bắt buộc để so xác suất.

## Chia đề 50/50 không phải chia tín hiệu 50/50
Loss lấy trung bình trên token. Nếu đề trả lời theo tài liệu dài 60 token còn đề gọi công cụ dài 15 token, thì khi chia đề đều nhau, phần token là:

$$\text{share}_d=\frac{n_d\,\bar\ell_d}{\sum_j n_j\,\bar\ell_j}=\frac{0{,}5\times60}{0{,}5\times60+0{,}5\times15}=0{,}8$$

Teacher thứ nhất nắm 80% gradient. Lab huấn luyện chính xác một student nhỏ có phần tham số dùng chung. Sau 40 bước với đề chia đều, KL tới teacher thứ nhất còn 0,051, tới teacher thứ hai còn 1,119. Chia lại đề thành 20/80 để token cân nhau, hai số là 0,107 và 0,108.

Notebook theo dõi đúng đại lượng này dưới tên `token_frac` cho từng teacher. Khi một miền không tiến, hãy nhìn nó trước khi đổi thuật toán. Có ba cách sửa: đổi tỉ lệ đề, chuẩn hóa loss theo từng câu, hoặc đặt trọng số theo miền. Mỗi cách trả lời một câu hỏi khác nhau về việc bạn muốn công bằng theo đơn vị nào.

## So với một câu trả lời ngớ ngẩn
Yug đã [thử bốn phương pháp](https://x.com/syuggupta/status/2131629657304748336) trên SmolLM2-135M: OPD, tự chưng cất có đáp án, tự chưng cất có phản hồi, và MOPD. Huấn luyện trên GSM8K, kiểm tra trên 1.000 đề SVAMP. Điểm ở chế độ trả lời thẳng:
- Chưa huấn luyện: 1,00%. OPD: 1,07%. MOPD: 1,10%. SDPO: 2,53%.
- **Luôn trả lời số 4**: 3,90%.

Tác giả tự đưa mốc cuối cùng vào bảng, và đó là dòng quý nhất. Không phương pháp nào trong hai lượt chạy chính vượt được một chương trình không đọc đề. Lab tính khoảng tin cậy: 1,07% có biên ±0,64 điểm, nên thứ hạng giữa OPD và MOPD không có nghĩa.

Có một con số lạc: trong lượt thử sớm với một seed, SDPO đạt 6,70%. Ba seed ở lượt chính thì 2,53%. Nếu chỉ có lượt thử sớm, ai cũng sẽ viết một bài khác hẳn. Thời gian huấn luyện cũng rất ngắn. Ở lượt trả lời thẳng, MOPD chỉ nhận 2 tới 4 lần cập nhật mỗi seed.

## Vậy thí nghiệm nhỏ cho biết điều gì?
Trên bài số học mô-đun với một Transformer tí hon, bức tranh rõ hơn: khởi điểm 36,83%, OPD đủ từ vựng lên 83,58%, KL chính xác trên tập đáp án hợp lệ 83,65%, bản lấy mẫu 51,50%, MOPD 71,35%. Hai bài học đứng vững:
- Tính KL trên toàn phân phối học nhanh hơn hẳn so với chỉ dùng token đã lấy mẫu, ở cùng số bước. Kỳ vọng giống nhau, phương sai thì không. [KD2](lesson:kd-estimators) giải thích.
- Có hai teacher chuyên môn chưa chắc hơn một teacher chung giỏi cả hai phép.

Cùng bộ mã ấy trên SmolLM2-135M thì các con số nằm trong khoảng 6 tới 11,4%, với 534 đề. OPD 10,17% và MOPD 11,36% chênh 1,19 điểm, trong khi sai số chuẩn của hiệu là 1,90 điểm. Đừng xếp hạng.

## Quy trình cho lần chạy đầu tiên của bạn
- **Đo ba mốc trước**: student gốc, từng teacher, và một câu trả lời cố định. Nếu teacher không hơn student rõ rệt trên bộ kiểm tra, dừng ở đây.
- **Kiểm tra dây nối.** Cho teacher bằng chính student: KL phải bằng 0 và trọng số không đổi. Đổi nhãn teacher ngẫu nhiên: kết quả phải tệ đi. Nếu không tệ đi, định tuyến của bạn chưa hoạt động.
- **Vẽ KL và `token_frac` theo từng teacher**, không vẽ trung bình.
- **Đánh giá hai miền riêng, cộng một miền không dạy.** 320 rollout đủ để đổi phong cách trả lời, và phong cách đổi thì mọi điểm so khớp chính xác đều đổi theo.
- **Chạy ba seed.** Với 80 bước, việc này rẻ hơn một lần chạy lớn mà bạn không dám tin.

Notebook nhỏ không chứng minh MOPD tốt. Nó cho bạn một hệ thống mà mọi mảnh đều kiểm tra được trước khi trả tiền cho mười nghìn bước. [MiMo](lesson:mimo) là nơi đọc tiếp về quy mô lớn.

# it-compression
## Gửi một cuốn sách bằng cách chỉ gửi những chỗ bất ngờ
Bạn và một người bạn có cùng một mô hình ngôn ngữ. Bạn muốn gửi một văn bản. Ở mỗi vị trí, cả hai cùng hỏi mô hình xem ký tự nào có khả năng đến tiếp. Nếu mô hình đã đoán gần chắc, bạn chỉ cần gửi một mẩu tín hiệu rất nhỏ. Nếu mô hình đoán sai, bạn phải trả nhiều bit hơn. Mô hình càng giỏi thì thư càng ngắn.

Đây không phải phép so sánh cho vui. Có thuật toán thật làm điều đó, và độ dài thư gần như bằng đúng tổng loss. Bài viết [Compression and Intelligence](https://www.greene.sh/compression-and-intelligence/) kể câu chuyện này rất hay, và bài học dưới đây dựng lại nó bằng mã chạy được.

## Mã số học: cắt dần một đoạn thẳng
Bắt đầu với đoạn từ 0 tới 1. Chia nó theo xác suất của ký tự đầu tiên, rồi giữ lại phần ứng với ký tự thật. Chia tiếp phần đó theo ký tự thứ hai, và cứ thế. Sau cả văn bản, còn lại một đoạn rất hẹp có độ rộng bằng tích các xác suất. Gửi đi một số nhị phân bất kỳ nằm trong đoạn là đủ.

$$\text{số bit}\le\Big\lceil-\log_2\prod_t p(x_t\mid x_{<t})\Big\rceil+1=\Big\lceil\sum_t-\log_2p(x_t\mid x_{<t})\Big\rceil+1$$

Tổng bên phải là loss tính bằng bit. Lab nén chuỗi "abracadabra" lặp ba lần, 35 ký tự trên 6 ký hiệu. Mã đều tốn 90,5 bit. Mô hình đếm tần suất có tổng surprisal 86,85 và cho ra 88 bit. Mô hình nhìn thêm một ký tự trước đó có 61,80 và cho ra 63 bit. Cả hai đều giải mã lại đúng từng ký tự. Chênh lệch giữa loss và số bit thật là chưa tới 2 bit cho cả văn bản.

Điều đáng để ý: hai mô hình trong lab không được huấn luyện trước. Người nhận cập nhật bộ đếm y hệt người gửi, vì họ đã giải mã mọi ký tự trước đó. Không cần gửi mô hình.

## Có phải tính cả tiền mô hình?
Bây giờ dùng một LLM có sẵn. Theo bài viết, Qwen3-0.6B nén một bộ tin tức mới xuống 0,8024 bit mỗi byte, so với 2,4707 của zstd. Rất ấn tượng. Nhưng người nhận phải có 600 MB trọng số.

**Mã hai phần** tính cả hai: chi phí mô tả mô hình cộng chi phí dữ liệu khi đã biết mô hình. Với 1 MB dữ liệu, tổng là khoảng 4.801 bit mỗi byte, tệ khủng khiếp. Với 1 GB là 5,602. Hòa vốn với zstd ở khoảng 2,88 GB. Với 100 GB, trọng số chỉ còn là tiền lẻ: 0,850.

Vì vậy câu "LLM nén tốt hơn zip" thiếu một vế. Hãy hỏi trọng số đã được tính chưa, và dữ liệu thử có nằm trong tập huấn luyện không. Nếu có, mô hình chỉ đang nhớ lại.

## Mã học dần: đường loss cũng là một hóa đơn
Có cách thứ ba, như lab làm. Bắt đầu từ mô hình trống, mã hóa từng phần dữ liệu **trước khi** học nó, rồi cập nhật. Người nhận lặp lại y hệt. Tổng độ dài mã bằng diện tích dưới đường loss của lượt học đầu tiên.

Trên chuỗi ngắn của lab, surprisal trung bình qua ba phần là 2,43, 1,80 và 1,33 bit. Mô hình đang trả học phí ở phần đầu. Với một đường loss giả định dài 1.000 bước, tổng là 2.475 bit, gồm 2.118 bit nền và 357 bit phần học. Hai mô hình có cùng loss cuối mà mô hình thứ hai học nhanh hơn thì mã ngắn hơn. Theo nghĩa này, **học hiệu quả với ít dữ liệu** là một phần của nén, thứ mà loss cuối không cho thấy.

## Nén có phải là thông minh?
[Language Modeling Is Compression](https://arxiv.org/abs/2309.10668) cho thấy mô hình ngôn ngữ lớn nén được cả ảnh và âm thanh khá tốt dù chủ yếu học từ chữ. [Một nghiên cứu khác](https://arxiv.org/abs/2404.09937) đo 31 LLM trên 12 bộ kiểm tra, và thấy điểm trung bình gần như tuyến tính theo khả năng nén văn bản cùng lĩnh vực.

Tương quan ấy có ích: đo loss trên một kho mã mới rẻ hơn chạy benchmark lập trình. Nhưng nó chưa nói rằng nén **là** thông minh. Phần lớn bit trong văn bản nằm ở chi tiết chẳng liên quan tới suy luận, như tên riêng và cách chọn từ. Một mô hình có thể giảm loss nhờ đoán dấu phẩy tốt hơn. Sau RL, model thường giỏi toán hơn trong khi loss trên văn bản web **tăng**. Nếu nén là toàn bộ câu chuyện, điều đó không xảy ra được.

## Dùng vào distillation
Hãy nghĩ tới student như một bản tóm tắt. Mục tiêu off-policy là loss trên dữ liệu cộng chi phí mô tả student. Student quá nhỏ thì loss cao, quá lớn thì mô tả đắt. Đó là cách hình thức để nói về dung lượng, mà [KD5](lesson:kd-capacity) đo trực tiếp.

Reverse KL cũng có nghĩa bằng bit: số bit **thừa** khi dùng bảng mã của teacher để gửi văn bản do student viết. [IT1](lesson:it-coding) và [IT4](lesson:it-relative-entropy) dạy phần nền. Lần tới khi nhìn KL = 0,02 nat mỗi token trên một câu dài 1.000 token, hãy đổi: khoảng 29 bit cho cả câu. Con số ấy có nghĩa hơn với trực giác, và bạn có thể hỏi 29 bit đó rơi vào những token nào.

## Ba phép thử trước khi tin một con số nén
- Giải mã lại và so từng byte. Nhiều báo cáo chỉ tính loss rồi gọi đó là kích thước file. Phép cộng thì đúng, nhưng máy thật cần xác suất giống hệt ở hai đầu. Sai số dấu phẩy động giữa hai GPU đủ làm hỏng giải mã.
- Chia cho byte của văn bản gốc, không chia cho token. Token của hai mô hình dài ngắn khác nhau.
- Ghi ngày của dữ liệu thử so với ngày cắt dữ liệu huấn luyện.

# it-geometry
## Dịch xác suất đi 0,01 là xa hay gần?
Đồng xu công bằng đổi từ 0,50 sang 0,51. Bạn phải tung hàng chục nghìn lần mới nhận ra. Một sự cố hiếm đổi từ 0,01 sang 0,02, tức tăng gấp đôi. Vài nghìn lần quan sát là đủ thấy. Cùng một bước 0,01 trên trục số, hai khoảng cách rất khác nhau về mặt thống kê.

**Hình học thông tin** đo khoảng cách theo khả năng phân biệt. Độ dài Fisher của ba bước 0,01, tại 0,5, 0,1 và 0,01, là 0,0200, 0,0326 và 0,0835. Khi hai phân phối gần nhau, KL xấp xỉ nửa bình phương độ dài này. Lab cho 0,000200 và 0,000200 ở bước đầu, 0,003119 và 0,003483 ở bước cuối, nơi bước đi đã hơi dài so với xấp xỉ.

Bạn đưa kèm một [video giới thiệu của Frank Nielsen](https://www.youtube.com/watch?v=w6r_jsEBlgU). Bài này dựa trên [bài tổng quan cùng tác giả](https://arxiv.org/abs/1808.08271), vì mình đọc được chữ còn không xem được video. Phần dưới chọn đúng những ý dùng được cho distillation.

## Hai loại đường thẳng
Lấy hai teacher trên ba token. Teacher A tin token 1 với xác suất 0,90. Teacher B tin token 3 với 0,90. Cả hai cho token 2 đúng 0,09. Đi từ A tới B theo đường thẳng, nhưng thẳng theo nghĩa nào?
- **Cộng xác suất** (đường m). Điểm giữa là (0,455; 0,090; 0,455). Hai đỉnh của hai teacher đều còn.
- **Cộng log-xác suất rồi chuẩn hóa** (đường e). Điểm giữa là (0,339; 0,322; 0,339). Token 2, vốn không ai thích nhất, tăng gấp hơn ba lần vì không ai ghét nó.

Cả hai đường đều "thẳng", trong hai hệ tọa độ khác nhau. Đây chính là hai cách trộn teacher ở [KD3](lesson:kd-mixtures). Hình học thông tin cho biết vì sao có hai cách, chứ không phải ba hay bảy: mỗi chiều của KL sinh ra một cách.

Lab quét lưới để tìm student tốt nhất cho cả hai teacher. Giảm tổng forward KL cho (0,455; 0,090; 0,455), tức điểm giữa đường m. Giảm tổng reverse KL cho (0,34; 0,32; 0,34), tức điểm giữa đường e. Chọn chiều KL là đã chọn cách trung bình hóa, dù bạn có viết nó ra hay không.

## Định lý Pythagore cho KL
KL không đối xứng nên không phải khoảng cách. Vậy mà nó có một định lý Pythagore. Lấy một phân phối chung p, và một họ phân phối phẳng theo nghĩa e, ví dụ mọi phân phối **độc lập** của hai biến. Gọi p* là điểm trong họ gần p nhất theo forward KL. Khi đó với mọi q trong họ:

$$\mathrm{KL}(p\,\Vert\,q)=\mathrm{KL}(p\,\Vert\,p^*)+\mathrm{KL}(p^*\,\Vert\,q)$$

Lab lấy hai bit thường bằng nhau: xác suất 0,4, 0,1, 0,1, 0,4. Chân đường chiếu là tích hai phân phối riêng. Thử hai điểm q tùy ý: 0,3003 hai vế, 0,4159 hai vế.

Đọc công thức như một bản phân tích lỗi. Vế đầu, KL(p ‖ p*) = 0,1927 nat, là lỗi không cách nào sửa được khi ta nhất quyết dùng mô hình độc lập. Nó đúng bằng thông tin tương hỗ giữa hai bit. Vế sau là lỗi do huấn luyện chưa xong. Với student quá nhỏ, vế đầu là sàn. Huấn luyện thêm chỉ giảm vế sau. [KD5](lesson:kd-capacity) đo cái sàn ấy bằng thực nghiệm.

## Chiếu ngược chiều thì tới chỗ khác
Cho hai bit gần như luôn bằng nhau: 0,49, 0,01, 0,01, 0,49. Chiếu forward lên họ độc lập cho (0,5; 0,5): hai bit thành hai đồng xu công bằng, và một nửa khối lượng rơi vào các cặp hầu như không xảy ra. Chiếu reverse cho (0,02; 0,02): student chọn một trong hai kiểu "cùng 0" và bỏ hẳn "cùng 1". Có một nghiệm đối xứng ở phía bên kia.

Đây là bài học [forward và reverse](lesson:kl) quen thuộc, nhìn từ góc khác: hai phép chiếu, hai hình chiếu, và chỉ một trong hai có nghiệm duy nhất trên họ này.

## Đi theo đường nào khi tối ưu?
Hai người huấn luyện cùng một đồng xu p = 0,02 về đích 0,9. Người thứ nhất dùng tham số p, người thứ hai dùng logit. Cùng learning rate 0,1. Bước gradient thường đẩy p thêm 4,49 ở người thứ nhất, văng khỏi khoảng hợp lệ, và 0,0017 ở người thứ hai. Cách đặt tên cho tham số quyết định tốc độ học. Thật vô lý.

**Natural gradient** chia cho thông tin Fisher. Cả hai người nhận cùng một bước 0,0880. Đi theo độ dốc đo bằng khoảng cách giữa các phân phối thì tham số hóa không còn quan trọng, ít nhất với bước nhỏ. TRPO và ràng buộc KL trong RL xuất phát từ đây, xem [KL2](lesson:kl-trust-geometry).

Với mạng hàng tỉ tham số, ma trận Fisher quá lớn để nghịch đảo. Người ta dùng bản xấp xỉ, hoặc chỉ giữ ý tưởng: giới hạn bước đi bằng KL giữa policy cũ và mới, thay vì bằng khoảng cách trọng số.

## Những điều hình học này không nói
Nó đo khả năng phân biệt hai phân phối, không đo ý nghĩa. Đổi "có" thành "không" ở một token quan trọng và đổi "xe hơi" thành "ô tô" có thể có cùng KL. Khoảng cách Fisher cũng là chuyện cục bộ: hai policy ở gần nhau trên từng token vẫn có thể ra hai câu trả lời khác hẳn sau 2.000 token. Hãy dùng hình học để chọn loss và để hiểu mục tiêu trung bình ở đâu. Để biết student có tốt không, vẫn phải cho nó làm bài.

# sd-refinement
## "Bạn có chắc không?" và câu trả lời đúng biến mất
Model trả lời đúng. Bạn hỏi lại: "Bạn có chắc không? Hãy kiểm tra và sửa nếu cần." Nó xin lỗi rồi đổi sang đáp án sai. Ai dùng chatbot nhiều đều gặp. Vậy cho model tự soi bài có ích hay có hại, và so với việc đơn giản là hỏi thêm vài lần thì sao?

Câu hỏi này là chương 5 trong [mã nguồn cuốn Build a Reasoning Model From Scratch](https://github.com/rasbt/reasoning-from-scratch/tree/main) của Sebastian Raschka, ngay sau chương về lấy nhiều mẫu. Bài học dùng một mô hình hai con số để trả lời trước khi tốn token nào.

## Một chuỗi Markov hai trạng thái
Gọi a là xác suất một bài sai được sửa thành đúng sau một vòng. Gọi b là xác suất một bài đúng vẫn giữ đúng. Tỉ lệ đúng sau mỗi vòng:

$$p_{n+1}=b\,p_n+a\,(1-p_n),\qquad p_\infty=\frac{a}{a+1-b}$$

Giới hạn **không phụ thuộc điểm xuất phát**. Nếu model hiện tại đang đúng nhiều hơn p∞, mỗi vòng sửa làm nó tệ đi. Bắt đầu ở 60%:
- Có thông tin mới, a = 0,40 và b = 0,98: 0,748, 0,834, 0,884, tiến tới 0,952.
- Tự soi, hơi có ích, a = 0,15 và b = 0,95: 0,630, 0,654, 0,673, tiến tới 0,750.
- Tự soi, hay đổi ý, a = 0,10 và b = 0,80: 0,520, 0,464, 0,425, tiến tới 0,333.

Khác biệt giữa trường hợp hai và ba chủ yếu nằm ở b, khả năng **không phá bài đúng**. Người ta hay khoe a. Hãy hỏi b.

## Hai bài báo trái ngược nhau?
[Self-Refine](https://arxiv.org/abs/2303.17651) báo cáo cải thiện khoảng 20 điểm phần trăm trung bình trên bảy nhiệm vụ. [Bài của Huang và cộng sự](https://arxiv.org/abs/2310.01798) nói LLM chưa tự sửa được lỗi suy luận khi không có phản hồi ngoài, có lúc còn giảm.

Cả hai có thể đúng. Phần lớn nhiệm vụ của Self-Refine là viết và chỉnh văn, nơi "tốt hơn" dễ nhận ra bằng mắt, nên a lớn và b gần 1. Với toán, một bài giải sai trông vẫn hợp lý đối với chính người viết ra nó, nên a nhỏ. Trước khi dùng, hãy tự hỏi: model có **thông tin mới** nào ở lần đọc thứ hai không? Kết quả chạy test, trang tra cứu, hay một thước đo rõ ràng đều là thông tin mới. Câu "hãy kiểm tra lại" thì không.

## So với bỏ phiếu ở cùng chi phí
Một vòng sửa tốn hai lần gọi, một để phê bình và một để viết lại. Vậy 5 lần gọi mua được hai vòng sửa, hoặc 5 phiếu độc lập. Với p = 0,6 và trường hợp tự soi hơi có ích:
- 3 lần gọi: sửa 0,630, bỏ phiếu 0,648.
- 5 lần gọi: 0,654 và 0,683.
- 11 lần gọi: 0,701 và 0,753.

Bỏ phiếu thắng ở mọi mức, lại chạy song song được. Nhưng nó có hai điểm yếu. Khi p = 0,4 trong bài chỉ có hai đáp án, bỏ phiếu làm tệ đi: 0,247 với 11 phiếu. Và công thức giả định các phiếu độc lập. Lab thử trường hợp 35% số đề khiến model luôn nghiêng về cùng một đáp án sai: 11 phiếu chỉ được 0,65, trong khi công thức hứa 0,75. Chỗ hứa hụt ấy đo mức lệ thuộc giữa các mẫu. [SD6](lesson:sd-decisions) bàn thêm về chọn đáp án.

[Nghiên cứu về chi tiêu lúc suy luận](https://arxiv.org/abs/2408.03314) kết luận rằng phân bổ tốt nhất tùy độ khó của đề. Với đề dễ hơn, sửa tuần tự hay có lợi. Với đề khó, cần nhiều hướng đi song song hơn.

## Chỉ sửa khi có người gõ cửa
Cách rẻ để tăng b là đừng đụng vào bài đang ổn. Đặt một bộ kiểm tra đứng trước: bắt được 90% bài sai, báo nhầm 5% bài đúng. Dùng đúng model hay đổi ý ở trên. Sửa mọi bài thì từ 0,60 rơi xuống 0,52. Chỉ sửa bài bị đánh dấu thì lên 0,63. Cùng một model, cùng câu lệnh sửa, đổi dấu của kết quả.

Bộ kiểm tra không cần thông minh. Đổi đơn vị có khớp không, đáp án có là số nguyên như đề đòi không, mã có chạy không. Mỗi phép thử như vậy nâng b mà không cần model hiểu thêm điều gì.

## Tự đo a và b trong một buổi
Lấy 200 đề có đáp án. Chạy một lần, rồi một vòng sửa. Đếm bốn ô: sai thành đúng, sai vẫn sai, đúng vẫn đúng, đúng thành sai. Tính a, b và p∞. Nếu p∞ thấp hơn mức hiện tại, bạn vừa tiết kiệm được cả một tính năng. Đo lại ở vòng hai: nếu a giảm mạnh, các bài dễ sửa đã hết, và mô hình hai con số không còn đúng cho các vòng sau. Báo cáo cả bốn ô, đừng chỉ báo mức tăng ròng.

## Bản đồ các khóa và sách ngoài
Một phần yêu cầu của khóa là nối với các nguồn học lớn. Bạn có thể học song song như sau:
- **[CS285 của Berkeley](https://rail.eecs.berkeley.edu/deeprlcourse/)**: bắt chước và policy gradient ở R1–R4, actor-critic ở R10, Q-learning ở R7–R9 và [R20](lesson:rl-dqn-family), RL có mô hình ở R15, offline RL ở O1–O9, thăm dò ở [R18](lesson:rl-exploration), bài giảng RL cho LLM ở [R27](lesson:rl-llm-algorithms).
- **[CS8803 của Georgia Tech, mùa xuân 2026](https://cocoxu.github.io/CS8803-LLM-spring2026/)**: MoE ở [MX1–MX5](lesson:moe-origins), mô hình ngôn ngữ diffusion ở [D1–D5](lesson:g7-diffusion), tự chơi và tự ra đề ở [SI4](lesson:rsi-self-proposing), chi tiêu lúc suy luận ở bài này.
- **[Build a Large Language Model From Scratch](https://github.com/rasbt/LLMs-from-scratch)**: attention ở F6, khối Transformer ở F7, huấn luyện ở LM1–LM4, SFT ở SF1–SF4.
- **Build a Reasoning Model From Scratch**: đánh giá ở chương 3, lấy nhiều mẫu ở chương 4, bài này ứng với chương 5, GRPO ở chương 6 và 7 ứng với [bài 2](lesson:grpo), chưng cất ở chương 8 ứng với KD1–KD5.

Khóa này dẫn tới kho mã và trang chính thức của hai cuốn sách. Bản PDF đăng lại ở nơi khác không được dùng làm nguồn.
