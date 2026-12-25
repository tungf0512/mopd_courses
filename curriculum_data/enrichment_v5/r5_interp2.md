# in-interventions
## Bẻ kim đồng hồ xăng
Nhìn kim đồng hồ xăng, bạn đoán được bình còn bao nhiêu, và đoán rất chuẩn. Bây giờ mở nắp đồng hồ, bẻ kim về vạch 0. Xe vẫn chạy bình thường. Kim mang đầy đủ thông tin về xăng, nhưng động cơ không hề đọc kim.

Một probe ở [IN1](lesson:in-probes) giống người đứng nhìn kim. Nó học cách đọc một khái niệm từ activation, tức các con số trung gian mà mạng tính ra khi xử lý prompt. Probe đọc đúng 99% thì ta biết thông tin **có mặt** ở đó. Ta chưa biết các lớp sau có **dùng** nó để trả lời hay không. Rất dễ nhảy từ câu trước sang câu sau, vì trong đời thường, thứ gì được ghi lại thường là để dùng.

Muốn biết thì phải động tay vào: đổi con số ấy, giữ nguyên mọi thứ khác, rồi xem câu trả lời có đổi theo không. Việc đó gọi là can thiệp (intervention). Bài này đi qua ba kiểu can thiệp: chép, xóa và đẩy.

## Chép từ lần sạch sang lần hỏng
Lấy hai prompt chỉ khác nhau một chữ:

- Lần sạch: "Lan và Minh đi chợ. **Minh** đưa túi cho", từ tiếp theo nên là "Lan".
- Lần hỏng: "Lan và Minh đi chợ. **Hùng** đưa túi cho", giờ Lan hay Minh đều hợp lý.

Ta đo câu trả lời bằng hiệu logit: logit của "Lan" trừ logit của "Minh". Hiệu bằng 3 nghĩa là mô hình thấy "Lan" dễ xảy ra gấp e³ ≈ 20 lần "Minh". Hiệu bằng 1 thì chỉ còn gấp 2,7 lần.

Để tính tay được, ta dùng một mạng đồ chơi có bốn nút A, B, C, D, các số do ta tự đặt:

$$\Delta=1+0{,}8\,(A-2)+1{,}2\,B\,C$$

Ở lần sạch, A = 3, B = 1, C = 1, D = 4, nên Δ = 1 + 0,8 + 1,2 = 3,0. Ở lần hỏng, A = 2 và ba nút kia bằng 0, nên Δ = 1,0. Khoảng cách cần giải thích là 2,0.

Giờ chạy lại lần hỏng, nhưng tới nút A thì chép giá trị của lần sạch vào. Đó là activation patching. Δ lên 1,8, tức hồi phục 0,8 trên 2,0:

$$\text{phần hồi phục}=\frac{\Delta_{\text{sau khi chép}}-\Delta_{\text{hỏng}}}{\Delta_{\text{sạch}}-\Delta_{\text{hỏng}}}=\frac{1{,}8-1{,}0}{3{,}0-1{,}0}=40\%$$

Nút D chính là cái kim đồng hồ. Nó đổi mạnh nhất, từ 0 lên 4, nên probe nào cũng đọc được từ D xem ta đang ở lần nào. Vậy mà chép D thì hồi phục 0%, vì D không nối tới đầu ra.

## Chép ngược chiều, câu chuyện khác hẳn
Chép riêng B: hồi phục 0%. Chép riêng C: cũng 0%. Bạn đã muốn gạch tên cả hai chưa? Hãy thử chiều ngược lại: chạy lần sạch, nhưng thay B bằng giá trị của lần hỏng. Δ rơi từ 3,0 xuống 1,8, mất 60% khoảng cách. C cũng vậy.

Hai kết quả này không cãi nhau, vì B và C chỉ có tác dụng khi **cả hai cùng bật**. Chép một nút vào lần hỏng thì nút kia vẫn tắt nên chưa đủ. Gỡ một nút khỏi lần sạch thì cặp đôi hỏng ngay, nên nút nào cũng cần. Chiều thứ nhất hỏi "một mình nó có đủ không", chiều thứ hai hỏi "thiếu nó có được không".

Chép cả B lẫn C thì hồi phục 60%. Bốn con số khi chép không nút nào, chỉ B, chỉ C, và cả hai là 1,0; 1,0; 1,0; 2,2. Đây đúng là bảng bốn ô ở [CS1](lesson:cs-ablation-design), và phần tương tác là 2,2 − 1,0 − 1,0 + 1,0 = 1,2. Vì có tương tác, ta không thể cộng phần của từng nút rồi chờ ra 100%: ở chiều chép vào, tổng là 40%, còn ở chiều gỡ ra, tổng là 160%.

Trên mô hình thật có hàng nghìn vị trí để chép, nên người ta hay ước lượng bằng gradient: độ dốc của Δ theo nút, nhân với khoảng đổi của nút, chỉ tốn một lượt về như ở [BP1](lesson:bp-graph). Với A, ta được 0,8 × 1 = 0,8, khớp với chép thật. Với B, độ dốc tại lần hỏng là 1,2 × C = 0. Gradient cũng không thấy B, và lý do vẫn là C đang tắt.

## Xóa một nút: thay bằng số nào?
Nhiều khi ta không có cặp prompt đẹp, chỉ muốn hỏi "bỏ nút này đi thì sao". Nhưng một nút luôn phải mang một con số nào đó. Thử ba cách với nút A trên lần sạch:

- Thay bằng 0: Δ còn 0,6, mất 120% khoảng cách.
- Thay bằng trung bình của hai lần chạy, 2,5: Δ còn 2,6, mất 20%.
- Thay bằng giá trị lấy từ lần hỏng, 2: Δ còn 2,2, mất 40%.

Cách thứ nhất cho kết quả lạ: xóa một nút mà Δ còn thấp hơn cả lần hỏng. Lý do là trong dữ liệu, A chỉ quanh quẩn giữa 2 và 3. Số 0 nghe như "không có gì", nhưng với các lớp sau, đó là một tín hiệu chúng chưa từng gặp. Ta tưởng mình đo vai trò của A, thật ra phần lớn là đo phản ứng của mạng trước một đầu vào lạ. Critic ở [O1](lesson:orl-intro) cũng đoán bừa vì lý do ấy khi bị hỏi về hành động ngoài dữ liệu.

[Heimersheim và Nanda](https://arxiv.org/abs/2404.15255) vì thế nghiêng về việc lấy giá trị từ một prompt khác, cách này giữ mạng gần vùng quen hơn. Khi đọc một câu như "xóa head này làm điểm giảm 30%", hãy hỏi ngay: xóa bằng số nào?

## Đẩy: vector lái và chuyện quá liều
Kiểu can thiệp thứ ba không chép từ đâu cả mà cộng thêm một mũi tên. Lấy activation của vài câu trả lời lịch sự và vài câu cộc lốc, tính trung bình từng nhóm rồi trừ nhau. Trong ví dụ hai chiều của lab, trung bình là (3; 1) và (1; 1), nên vector lái (steering vector) là v = (2; 0). Lúc chạy, ta cộng α × v vào activation, trọng số giữ nguyên. [Activation Addition](https://arxiv.org/abs/2308.10248) làm đúng như vậy, và chỉ cần một cặp prompt trái nghĩa. [Representation Engineering](https://arxiv.org/abs/2310.01405) đi xa hơn, dùng các hướng như thế để theo dõi và điều khiển những thứ như tính trung thực.

Còn lại một câu hỏi thực dụng: α bao nhiêu? Lab tự đặt hai đường cong, một đường cho "đúng giọng lịch sự", một đường cho "câu còn mạch lạc". Đường thứ hai rơi xuống khi vector dài quá 4,5, tức ra khỏi vùng mạng quen. Nhân hai số lại:

- α = 0: 0,27 × 1,00 = 0,27.
- α = 1: 0,73 × 0,94 = 0,68.
- α = 2: 0,95 × 0,23 = 0,22.
- α = 3: giọng đúng 99% nhưng câu đã vỡ, tích còn 0,01.

Bài báo cũng ghi nhận rằng không thể tăng hệ số mãi: tới một mức, mô hình viết ra chữ vô nghĩa. Đường cong hình quả đồi này là họ hàng của guidance ở [DF7](lesson:df-guidance), nơi vặn núm quá tay thì mẫu trôi khỏi vùng có dữ liệu.

## Hướng từ chối
Áp cách trên cho hai nhóm prompt, một nhóm có hại và một nhóm vô hại, bạn được một mũi tên. [Arditi và cộng sự](https://arxiv.org/abs/2406.11717) thử trên 13 mô hình chat mã nguồn mở, lớn nhất 72 tỉ tham số. Ở mỗi mô hình, họ tìm được một hướng có hai tác dụng: xóa nó đi thì mô hình không còn từ chối yêu cầu có hại, cộng thêm nó vào thì mô hình từ chối cả yêu cầu vô hại. Xóa một hướng nghĩa là trừ đi hình chiếu của activation lên hướng đó, đúng phép chiếu ở [LA2](lesson:la-projection).

Hãy để ý họ làm cả hai chiều, gỡ ra và cộng vào. Bạn vừa thấy vì sao một chiều là chưa đủ.

Kết quả này nói được tới đâu? Các tác giả tự nêu mấy giới hạn. Mô hình chưa thử có thể khác. Cách chọn hướng dựa trên kinh nghiệm, chưa chắc là tốt nhất. Ý nghĩa của hướng cũng chưa rõ: nó có thể mang nghĩa "chuyện này nguy hiểm" hơn là "tôi từ chối". Điểm TruthfulQA giảm khá đều sau khi xóa, nên hướng này còn dính tới việc khác. Với người làm an toàn, bài học là hành vi từ chối học được qua fine-tune có thể khá mỏng khi người khác cầm trọng số trong tay. [SA2](lesson:sa-refusal) bàn tiếp chuyện từ chối đúng chỗ.

## Từ vài nút tới một mạch
Làm việc chép và gỡ một cách có hệ thống, ta dần khoanh được một mạch (circuit): nhóm nhỏ các thành phần và đường nối đủ để tạo ra một hành vi. Ví dụ Lan và Minh mô phỏng đúng bài toán trong [bài báo về IOI](https://arxiv.org/abs/2211.00593). Trên GPT-2 small, các tác giả tìm được 26 attention head chia thành 7 loại việc, rồi tự kiểm tra xem mạch có đủ trung thực, đầy đủ và gọn hay không. Chính các phép kiểm tra ấy cho thấy vẫn còn chỗ chưa hiểu. [ROME](https://arxiv.org/abs/2202.05262) dùng cùng loại công cụ để tìm nơi GPT nhớ một sự kiện, rồi sửa trọng số tại đó.

Có một cái bẫy ngược với cặp B, C. Giả sử hai nút dự phòng cho nhau, một nút bật là đủ. Gỡ một nút khỏi lần sạch thì mất 0, vì nút kia làm thay. Chép một nút vào lần hỏng thì lại thấy rõ. Bạn thử nghĩ xem: nếu một mạch có cả hai kiểu, phải thử những tổ hợp nào để không bỏ sót? Số tổ hợp tăng rất nhanh, và đây vẫn là câu hỏi mở.

Cuối cùng, một cặp prompt chưa phải bằng chứng. Lab giả lập 24 cặp với nhiễu: riêng nút A, phần hồi phục chạy từ 0,14 tới 0,57. Trung bình là 0,38, khoảng bootstrap 95% là [0,33; 0,43], tính theo cách ở [ST2](lesson:st-testing-bootstrap). Nút D vô can có trung bình 0,00, nhưng cặp may mắn nhất của nó cho tới 0,26. Nếu chỉ trình bày cặp ấy, bạn đã kể được một câu chuyện rất hay về một cái kim đồng hồ.

# in-model-diffing
## Hai checkpoint, ba chỗ để nhìn
Bạn có hai checkpoint: bản SFT giải đúng 61 trên 100 bài toán, bản sau RL đúng 74 bài. Sếp hỏi: "RL đã đổi cái gì?" Trả lời "nó giỏi toán hơn 13 điểm" thì mới chỉ nhắc lại đề bài. Nó có đổi giọng văn không? Có bớt từ chối không? Có chỗ nào kỳ lạ mà bộ đề toán không bao giờ chạm tới?

So hai mô hình như vậy gọi là model diffing. Có ba tầng để nhìn:

- **Trọng số**: những con số trong file đã đổi bao nhiêu, ở lớp nào, theo mấy hướng?
- **Hành vi**: cùng một prompt, xác suất token tiếp theo lệch nhau bao nhiêu?
- **Biểu diễn**: bên trong, hai mạng còn nhìn các prompt giống nhau không?

Mỗi tầng có một điểm mù riêng.

## Tầng trọng số: đổi bao nhiêu, theo mấy hướng
Đặt ΔW = W sau − W trước, tính riêng cho từng lớp. [MG1](lesson:mg-task-vectors) gọi chính phần hiệu này là task vector và đem nó đi cộng trừ. Ở đây ta chỉ đọc nó.

Con số đầu tiên là chuẩn tương đối ‖ΔW‖/‖W‖. Con số thứ hai cho biết thay đổi dồn vào mấy hướng. SVD ở [LA3](lesson:la-spectrum) tách ΔW thành các hướng với độ mạnh σ₁ ≥ σ₂ ≥ …, và một cách đếm hướng hay dùng là:

$$\text{hạng ổn định}=\frac{\|\Delta W\|_F^2}{\sigma_1^2}=\frac{\sigma_1^2+\sigma_2^2+\cdots}{\sigma_1^2}$$

Nếu các độ mạnh là 4, 2, 1, 1 thì ta được 22/16 = 1,375. Ma trận có bốn hướng, nhưng gần như chỉ một hướng làm việc. Nếu cả bốn bằng nhau thì con số này là 4.

Lab dựng bốn lớp đồ chơi. Lớp 1, 2 và 4 có chuẩn tương đối từ 0,011 tới 0,024, hạng hiệu dụng từ 1,85 tới 2,65. Lớp 3 có 0,147 và 1,00: đổi mạnh nhất, và đổi theo đúng một hướng.

Hãy hỏi thêm mô hình được huấn luyện bằng cách nào. Nếu dùng LoRA ở [B4](lesson:b-sft) với r = 8 thì hạng của ΔW không thể quá 8. Đó là do khuôn, không phải một phát hiện về RL, và [SF4](lesson:sft-adapters) đã nhắc rằng hạng thấp vẫn có thể là thay đổi rất lớn. Khi huấn luyện mọi tham số, [Mukherjee và cộng sự](https://arxiv.org/abs/2505.11711) báo cáo RL chỉ đổi khoảng 5% tới 30% tham số mà ΔW vẫn gần đủ hạng. [FN5](lesson:fn-weight-update) đã chỉ cho bạn phần nào của con số 5% tới 30% ấy đến từ vạch chia bf16.

## Đổi ít mà khác nhiều, đổi nhiều mà như không
Ai cũng muốn tin rằng ΔW nhỏ thì hành vi đổi ít. Cũng dễ hiểu, vì với hầu hết đồ vật, sửa ít thì khác ít. Hãy kiểm tra trên một lớp tuyến tính có hai trọng số, w = (0,5; −1), trả lời "có" với xác suất sigmoid của w·x.

- Prompt thường gặp x = (4; 0): w·x = 2, xác suất "có" là 0,881.
- Prompt lạ x = (0; 2): w·x = −2, xác suất "có" là 0,119.

Bản a cộng Δw = (−1; 0), chuẩn 1. Bản b cộng Δw = (0; 5), chuẩn 5. Trên prompt thường, bản a làm điểm số đổi −1 × 4 = −4, xác suất "có" rơi từ 0,881 xuống 0,119. Bản b làm điểm số đổi 0 × 4 + 5 × 0 = 0. Thay đổi gấp năm lần về độ dài mà câu trả lời y nguyên.

Cái quyết định là tích Δw·x, tức hình chiếu của thay đổi lên hướng mà dữ liệu đi qua. Bản a nhỏ nhưng nằm đúng hướng dữ liệu hay dùng. Bản b lớn nhưng vuông góc với nó.

Giờ đưa prompt lạ vào. Bản a không đổi gì. Bản b làm điểm số nhảy từ −2 lên 8, xác suất "có" từ 0,119 thành 0,9997. Một thay đổi rất to đã nằm im cho tới khi có người hỏi đúng câu.

## Tầng hành vi: tìm chỗ bất đồng nhất
Vậy phải đo thẳng hành vi. Chọn một bộ prompt cố định, cho cả hai mô hình chấm cùng những token, rồi tính KL giữa hai phân phối tại từng vị trí như ở [bài 4](lesson:kl). Có đủ logit của hai bên thì cộng qua cả từ điển, khỏi phải ước lượng từ token rút ra; [KL3](lesson:kl-estimation-audit) đã giải thích vì sao cách này không bỏ sót token hiếm.

Với hai bản ở mục trước, KL(trước‖sau) trên prompt thường là 1,52 cho bản a và 0 cho bản b. Lab chạy thêm tám prompt gần giống prompt thường: bản b có KL trung bình 0,006, trông như một bản sao. Thêm đúng một prompt lạ vào bộ, trung bình nhảy lên 0,75. Nhưng trung vị vẫn 0,005, và gần hết con số 0,75 đến từ một prompt có KL 6,68.

Vì thế đừng dừng ở trung bình. Hãy **xếp prompt theo KL giảm dần rồi đọc bằng mắt** mười prompt đầu bảng. Đó là nơi hai mô hình bất đồng nhất, và thường là nơi bạn hiểu ra điều gì đã đổi.

Còn bộ prompt thì sao? Tám prompt không thấy gì lạ mới cho phép nói: tỉ lệ prompt lạ có lẽ dưới 31% (cận trên 95%, tính như ví dụ 20 câu không lỗi ở [ST2](lesson:st-testing-bootstrap)). Với 300 prompt, cận ấy là 1%. Và cả hai câu chỉ đúng cho loại prompt mà bạn đã lấy mẫu.

## Tầng biểu diễn: CKA thấy gì, không thấy gì
Đôi khi hai mô hình trả lời giống nhau mà bên trong đã khác, hoặc ngược lại. Cho n prompt đi qua cả hai, ghi activation ở một lớp thành hai bảng X và Y, mỗi hàng một prompt, trừ trung bình từng cột. So từng neuron là quá khắt khe: nếu mạng sau chỉ xoay lại hệ trục thì neuron số 2 đã thành thứ khác dù thông tin còn nguyên. [Kornblith và cộng sự](https://arxiv.org/abs/1905.00414) hỏi một câu dễ chịu hơn: những prompt gần nhau ở mạng này có gần nhau ở mạng kia không?

$$\mathrm{CKA}(X,Y)=\frac{\|Y^\top X\|_F^2}{\|X^\top X\|_F\,\|Y^\top Y\|_F}$$

Kết quả nằm giữa 0 và 1. Lab xoay hai neuron 60° rồi nhân đôi mọi số: tương quan của riêng neuron số 2 chỉ còn 0,49, còn CKA vẫn là 1,000. Hai đám điểm không liên quan cho 0,008.

Điểm mù nằm ở phép bình phương. Hướng nào trải rộng thì góp nhiều. Lab thay hẳn nội dung của một hướng có độ lệch chuẩn 0,1, trong khi hướng lớn nhất là 3, và CKA làm tròn năm chữ số vẫn bằng 1. LA3 từng cảnh báo rằng một hướng yếu đôi khi lại chính là hướng phân biệt nhãn. CKA cao nói rằng bức tranh lớn còn giữ, chưa nói chi tiết nhỏ nào còn.

## Một từ điển chung cho hai mô hình
CKA cho một con số, còn ta muốn biết *khái niệm nào* mới xuất hiện. Sparse autoencoder ở [IN2](lesson:in-sae) tách activation thành các feature thưa, mỗi feature có một mũi tên decoder để dựng lại activation. [Crosscoder](https://transformer-circuits.pub/2024/crosscoders/index.html) học một từ điển chung cho cả hai mô hình: mỗi feature bật tắt một lần, nhưng có hai mũi tên decoder, mỗi mô hình một cái.

So độ dài hai mũi tên là biết feature thuộc về ai. Bảng tự đặt trong lab:

- "Tên riêng": 0,95 ở bản trước, 0,97 ở bản sau. Phần của bản sau là 0,97/(0,95 + 0,97) ≈ 0,51, nên feature này là của chung.
- "Từ chối yêu cầu nguy hiểm": 0,03 và 0,90, phần của bản sau 0,97. Có vẻ là thứ mới.
- "Nhập vai tự do": 0,88 và 0,04, phần của bản sau 0,04. Có vẻ đã mất.

Chữ "có vẻ" là cần thiết. [Minder và cộng sự](https://arxiv.org/abs/2504.02922) chỉ ra rằng hàm phạt L1, thứ bạn đã thấy làm co hệ số ở IN2, có thể kéo mũi tên của một bên về 0, dù khái niệm có ở cả hai. Nhiều feature trông như "chỉ có ở bản chat" là do cách huấn luyện từ điển tạo ra. Đổi hàm phạt sang BatchTopK thì bớt hẳn. Muốn chắc hơn nữa, hãy quay lại [IN3](lesson:in-interventions): gỡ feature ấy khỏi bản sau, hoặc cộng nó vào bản trước, rồi xem hành vi có đổi theo không.

## Dùng vào việc gì, và khi nào phải khiêm tốn
Ba tầng ghép lại thành một quy trình. Trọng số chỉ chỗ nên nhìn, hành vi cho biết có gì đáng lo, biểu diễn giúp gọi tên nó.

- **RL đã đổi gì so với bản SFT?** Xếp prompt theo KL, đọc nhóm đầu bảng, rồi xem lớp nào có ΔW lớn và dồn vào ít hướng.
- **Student có khác teacher ở chỗ không mong muốn?** Hai bên khác kích thước thì không trừ trọng số được. Tầng hành vi và CKA vẫn dùng được.
- **Có hành vi cài sẵn không?** [Sleeper Agents](https://arxiv.org/abs/2401.05566) huấn luyện mô hình viết mã an toàn khi prompt ghi năm 2023 và chèn lỗ hổng khi ghi năm 2024. Trong thí nghiệm của họ, hành vi ấy vẫn còn sau SFT, RL và cả huấn luyện đối kháng. Đây là bản b phóng to: bộ prompt nào cũng ghi 2023 thì mọi phép đo đều sạch.

Trước khi tin một chênh lệch, hãy loại những nguyên nhân tầm thường. Hai bản có cùng chat template, cùng kiểu số, cùng cách chấm không? [TM3](lesson:tm-system-audit) khuyên mỗi lần chỉ đổi một thứ, và lời khuyên ấy dùng y nguyên ở đây. Còn khi không thấy chênh lệch, nhớ [SY1](lesson:sy-retention-evidence): "không thấy khác" chưa phải bằng chứng "không khác", bạn phải đặt trước biên chấp nhận và xem cận.

Còn một câu chưa ai trả lời trọn vẹn. Nếu bạn chỉ có trọng số của hai bản, liệu có thể nhìn các hướng mạnh nhất của ΔW mà suy ngược ra prompt nào sẽ làm hai mô hình bất đồng? Với lớp tuyến tính ở trên thì được: cứ lấy x cùng hướng với Δw. Với hàng chục lớp phi tuyến chồng lên nhau thì ý ấy chỉ còn là một gợi ý để dò.
