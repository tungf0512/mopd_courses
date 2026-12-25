@lesson mt-evaluation | MT6 | Đánh giá Mid-training: Stage Effects, Common SFT, Budgets, Retention & Selection
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Mid-training có thật sự giúp ích không? Cách đo cho công bằng
@short
Đánh giá mid-training
@lede
Mô hình được học thêm đạt 68 điểm, mô hình không học thêm đạt 60. Tám điểm ấy là công của giai đoạn học thêm chứ? Có thể. Nhưng nó đã tốn gấp sáu lần ngân sách, và điểm ở việc khác thì tụt. Bài này chỉ bạn cách đọc bảng điểm mà không tự lừa mình.
@studio
- Loss trên văn bản chuyên ngành giảm rõ rệt, sếp muốn công bố trợ lý mới tốt hơn. Bạn sẽ giải thích thế nào về khoảng cách giữa hai điều đó?
- Từ bốn điểm số $40$, $50$, $60$, $68$, tự tính mức tăng $10$ và $8$, rồi số hạng tương tác $-2$. So ngân sách $60$ với $10$ và nói điều gì chưa kết luận được.
- Viết sẵn kế hoạch đánh giá trước khi chạy: chỉ số chính, ngưỡng cho kỹ năng cũ, phương án để so, cách chọn checkpoint, và cách lần lại nguồn gốc của từng mô hình.
@body

[[0 meaning]]
.why Một giai đoạn huấn luyện có thể làm mô hình trung gian tốt lên mà sản phẩm cuối không khá hơn, hoặc khá hơn chỉ vì tốn nhiều tiền hơn. Bài này giúp bạn chọn đúng thứ để so, để biết mức tăng thuộc về giai đoạn ấy, về cả pipeline, hay về ngân sách.
.learn
- Tính các mức chênh từ bảng bốn ô, và đọc số hạng tương tác đúng phạm vi của nó.
- Phân biệt ba kiểu so sánh: cùng quy trình, cùng lượng tính toán, và mỗi bên tự tinh chỉnh tốt nhất.
- Viết quy tắc đánh giá và chọn mô hình, gồm đề giữ riêng theo họ, ngưỡng suy giảm và gốc gác checkpoint.
.pre MT2 cho cách đếm ngân sách theo token, MT3 cho chuyện kỹ năng cũ phai đi, MT4 và MT5 cho hai loại phép đo riêng. ST2 dạy hỏi xem một mức chênh có dễ xảy ra do may không.
.next R1 mở sang học từ điểm số. CS1 làm kỹ hơn bảng bốn ô, SY1 làm kỹ hơn chuyện giữ kỹ năng cũ, SY2 làm kỹ hơn chuyện chọn xong rồi mới đo.
[[/]]

## MT6.1 | Tốt hơn ở đâu, và đo vào lúc nào?

Sau một đợt học thêm, có ít nhất hai câu hỏi khác nhau. Mô hình nền vừa thay đổi năng lực ra sao? Và khi đi tiếp qua SFT hay RL, sản phẩm cuối có tốt hơn không? Loss trên văn bản chuyên ngành giảm trả lời một phần câu thứ nhất. Nó có thể chẳng nói gì về câu thứ hai.

Vì vậy, với mỗi khẳng định, hãy ghi: checkpoint nào, hỏi qua giao diện nào, trên nhóm câu hỏi nào, chỉ số gì, so với ai, tốn bao nhiêu. Điểm của mô hình gốc viết tiếp văn bản và điểm của mô hình trả lời hội thoại không nằm chung một cột.

Thời điểm đo cũng có vai riêng. Đo trước khi chạy để có mốc, và để phát hiện bài kiểm tra đã quá dễ. Đo giữa chừng trên tập dev, tập dành riêng cho việc thử, để chọn công thức và checkpoint. Đo lần cuối trên tập giữ riêng, sau khi mọi lựa chọn đã chốt.

Chỗ hay hỏng là bước cuối. Bạn xem điểm test, đổi tỉ lệ trộn một chút, xem lại, đổi tiếp. Mỗi lần như vậy, quy trình của bạn học thêm một chút từ tập test, dù không có gradient nào chạy qua nó. Khi đó phải có một lớp đánh giá mới, hoặc nói rõ trong báo cáo rằng tập test đã được dùng để chọn.

[[4 anim]]
% scene=factorial id=anim-mt-evaluation-1
.lens Hai ô có đủ để nói mid-training có tác dụng không? Xem bốn ô bổ sung cho nhau thế nào.
[[/]]

[[5 conceptlab]]
% model=evidence id=mt-evaluation-lab-1
.lens Đổi mức cải thiện, sai số chuẩn và ngưỡng. Tìm một tình huống mà "chưa thấy khác biệt" vẫn chưa cho phép nói "không kém hơn".
[[/]]

## MT6.2 | Bốn ô thay vì hai

Câu hỏi thứ hai, về sản phẩm cuối, cần một phép so có đối chứng. Muốn biết phân bón có tác dụng hay không, người ta cần cả ruộng bón lẫn ruộng không bón. Ở đây có hai thứ có thể "bón": mid-training và SFT, nên cần bốn mô hình. Điểm giả định của chúng như sau:

- Mô hình gốc: 40.
- Chỉ mid-training: 50.
- Chỉ SFT: 60.
- Mid-training rồi SFT: 68.

Khi chưa có SFT, mid-training giúp $50-40=10$ điểm. Khi cả hai bên cùng có SFT, nó giúp $68-60=8$. Nhìn theo chiều kia, SFT giúp 20 điểm từ mô hình gốc và 18 điểm từ mô hình đã mid-train. Mức giúp của mid-training tụt từ 10 xuống 8 khi có thêm SFT. Phần chênh $8-10=-2$ gọi là *tương tác*. Viết thẳng từ bốn ô thì nó là $68-50-60+40=-2$.

Có một cách nhìn khác cho cùng con số ấy. Nếu hai thứ chỉ đơn giản cộng dồn, ta sẽ chờ $40+10+20=70$ điểm, mà kết quả là 68. Hai can thiệp cùng có ích, nhưng đi chung thì hụt 2 điểm. Có thể chúng dạy trùng nhau một phần. Bảng điểm chỉ gợi ý như vậy, nó không cho thấy bên trong mô hình xảy ra chuyện gì, và đổi ngân sách SFT thì con số cũng có thể đổi. CS1.2 làm lại bảng này cho teacher và phần thưởng, ở đó tương tác lại dương.

Để so hai pipeline, ta vừa giữ nguyên một cấu hình SFT cho cả hai. Cách này trả lời "với cùng quy trình phía sau, mid-training có giúp không?". Nếu cho mỗi bên tự tìm cấu hình tốt nhất, câu hỏi trở thành "bên nào đạt tới mức cao hơn?". Câu này cũng đáng hỏi, miễn là hai bên được thử số lần như nhau. Nếu một bên được chỉnh kỹ hơn, mức chênh sẽ có cả công của việc chỉnh.

## MT6.3 | Tám điểm ấy giá bao nhiêu?

Dùng chung cấu hình SFT mới làm hai bên bằng nhau ở phần phía sau. Còn phần phía trước thì sao? Giả sử mid-training tốn 50 đơn vị token, SFT tốn 10. Pipeline đầy đủ dùng 60, còn phương án chỉ SFT dùng 10. So 68 với 60 là so hai bên có ngân sách chênh nhau sáu lần. Vậy phải hỏi thêm: nếu đưa cả 60 đơn vị cho một phương án khác, chẳng hạn SFT nhiều dữ liệu hơn, thì được mấy điểm? Bảng bốn ô không chứa con số đó, và ta không thể đoán nó từ những ô có sẵn. Phải chạy rồi mới biết.

Bản thân token cũng chưa phải thước đo tính toán, vì độ dài ngữ cảnh, số tham số hoạt động và kernel đều làm chi phí mỗi token khác đi.

Hãy báo ít nhất năm khoản: tính toán hoặc token huấn luyện, dữ liệu khác nhau và dữ liệu đã đọc, công thu thập và lọc, ngân sách cho giai đoạn sau, số lần thử để tìm cấu hình.

Có khi bạn cần hai phép so. Cố định nguồn lực để hỏi hiệu quả, và lấy đúng công thức sẽ đem dùng để hỏi chất lượng đạt được. Không đủ tiền chạy phương án đối chứng thì cứ ghi thẳng ra. Một giai đoạn có thể thật sự giúp ích mà vẫn không phải cách tiêu tiền tốt nhất.

## MT6.4 | Cái giá ở những việc khác

Token chưa phải cái giá duy nhất. MT3 đã cho thấy học việc mới có thể làm việc cũ kém đi, nên bên cạnh nhiệm vụ chính, ta đo thêm điểm kiến thức chung. Vẫn bốn mô hình ấy, theo cùng thứ tự: 70, 68, 69, 67. So hai pipeline cuối, nhiệm vụ chính tăng 8, kiến thức chung giảm từ 69 xuống 67, tức mất 2.

Mất 2 có chấp nhận được không? Hãy trả lời câu này **trước khi thấy số liệu**. Nếu bạn đã đặt ngưỡng 1 điểm thì mức $-2$ không đạt. Nếu ngưỡng là 3, con số trông như nằm trong vùng cho phép, nhưng nó mới là một ước lượng. Phải xem độ bất định mới biết mức giảm thật có thể vượt quá 3 hay không.

:::slow Cùng giảm 2, hai kết luận
Giả sử đo rất kỹ, khoảng tin cậy của mức giảm là từ $1{,}2$ tới $2{,}8$. Cả khoảng nằm dưới ngưỡng 3, nên ta nói được là không kém hơn quá mức cho phép. Giờ giả sử đo ít, khoảng ấy rộng từ $-0{,}5$ (tức là tăng nhẹ) tới $4{,}5$. Nó chứa số 0, nên kiểm định sẽ báo "không có ý nghĩa thống kê". Nhưng nó cũng chứa số 4, tức mô hình có thể đã mất nhiều hơn mức bạn chịu được. Chưa kết luận được gì.
:::

Trường hợp thứ hai sinh ra một lỗi suy luận rất phổ biến: kiểm định cho ra "khác biệt không có ý nghĩa thống kê" rồi viết thành "năng lực được giữ nguyên". Không thấy khác biệt có thể chỉ vì ta đo quá ít. [SY1](lesson:sy-retention-evidence) trình bày cách kiểm định "không kém hơn" và "tương đương", cả khi có nhiều khẳng định cùng lúc.

Khoảng tin cậy ấy lại tùy bạn đang lấy mẫu cái gì. Prompt, họ tài liệu, bộ dữ liệu và seed huấn luyện là những tầng ngẫu nhiên khác nhau. Hàng nghìn câu hỏi chấm trên *một* mô hình vẫn không cho biết lần huấn luyện sau có ra kết quả tương tự hay không. MT6.8 sẽ trở lại chỗ này, còn [MR9](lesson:mr9) đi sâu hơn.

## MT6.5 | Ba thước đo, ba loại câu trả lời

Loss giảm, điểm toán tăng, còn người dùng thì phàn nàn. Ba điều ấy có thể cùng đúng, vì chúng đến từ ba lớp đo.

- Loss trên văn bản phụ thuộc cách tách token, mặt nạ, mẫu số và phân phối của tập giữ riêng. MT1 đã có ví dụ loss đổi mà mô hình đứng yên.
- Điểm năng lực phụ thuộc cách trích đáp án, cách chấm, prompt, giải mã và việc đề có bị lộ không.
- Hành vi theo chỉ dẫn cần đúng tokenizer, đúng khuôn hội thoại, đúng định dạng công cụ và đúng loại việc người dùng hay nhờ.

Tách ba lớp ra, bạn biết nên sửa dữ liệu, công thức huấn luyện hay giao diện.

Mỗi loại mid-training lại cần thêm phép đo riêng. Với ngữ cảnh dài, chia nhóm theo độ dài và khoảng cách, đo cả ngữ cảnh ngắn như MT4. Với dữ liệu suy luận, tách đáp số, từng bước và độ mới của họ đề như MT5. Với một lĩnh vực mới, đo cả lĩnh vực chung và các lĩnh vực lân cận, để một điểm trung bình đẹp không che mất chỗ tụt. Những con số này giúp bạn ra quyết định, chúng không hứa rằng mô hình sẽ đúng ở mọi câu hỏi hay hết bịa.

## MT6.6 | Việc chọn cũng là một phần của thuật toán

Càng nhiều phép đo, càng nhiều cớ để chọn. Tung hai mươi đồng xu, mỗi đồng mười lần, rồi chỉ khoe đồng ra ngửa nhiều nhất. Đồng ấy trông rất đặc biệt, dù cả hai mươi đồng như nhau. Thử nhiều tỉ lệ trộn rồi chỉ báo điểm cao nhất cũng vậy: khoảng tin cậy tính cho một mô hình cố định không còn mô tả đúng "người thắng cuộc".

Cách chữa là viết sẵn luật chơi trước khi chạy: bao lâu đo một lần, khi nào dừng sớm, chỉ số chính là gì, ngưỡng cho kỹ năng cũ và ngân sách tối đa. Lưu lại mọi ứng viên đã thử, và đánh giá cuối trên đúng quy trình đã chốt. Tinh chỉnh nhiều không xấu, miễn là chi phí ấy được tính vào phép so sánh.

:::far Cùng một bệnh với phép max trong Q-learning
Lấy số lớn nhất trong nhiều con số có nhiễu thì hay trúng con số đang gặp may. SY2.2 tính tay chuyện này cho việc chọn mô hình. R9 gặp lại nó ở chỗ khác hẳn: agent lấy $\max$ của các ước lượng Q, và giá trị bị thổi phồng. Double DQN chữa bằng cách để một mạng chọn, một mạng khác chấm. Tập dev chọn, tập test chấm cũng là lời giải ấy. Vậy dùng tập test để chọn thêm một lần nữa thì trong Double DQN tương ứng với việc gì?
:::

Đề kiểm tra cũng có thể lọt vào bằng nhiều cửa hơn ta tưởng: qua prompt dùng để lọc dữ liệu, qua lời giải teacher sinh ra, qua luật khử trùng lặp, qua các quyết định chỉnh optimizer. Hãy chia tập theo họ tài liệu trước khi biến đổi và giữ đề kiểm tra ra khỏi vòng phản hồi.

Khi kiểm mà không thấy đoạn nào trùng y hệt, hãy viết đúng như vậy, kèm những gì bạn chưa kiểm được. Hai đề viết khác lời từ cùng một gốc ở MT5 cũng "không trùng y hệt".

## MT6.7 | Bài tổng hợp: một kế hoạch để người khác bắt bẻ

Giờ bạn đã có đủ mảnh ghép của cả nhánh MT. Hãy chọn một lỗ hổng năng lực giả định và viết sáu phần: checkpoint và giao diện làm mốc; dữ liệu cùng nguồn gốc; mục tiêu, mặt nạ và trọng số; trạng thái và lịch khi học tiếp; ngân sách tính toán và dữ liệu; cách đánh giá và chọn mô hình. Đoán xem nó sẽ hỏng ở đâu, và kết quả nào khiến bạn bỏ công thức này.

Lab giúp bạn tính các mức chênh và chi phí từ số cho sẵn. Nó không chạy mô hình, không tính khoảng tin cậy và không tái lập bài báo nào.

Sản phẩm cuối nên có danh sách dữ liệu, phiên bản các nguồn, cấu hình, gốc gác checkpoint, bản để học tiếp và bản để suy luận, cùng báo cáo trước, sau, và sau khi hậu huấn luyện chung. Phần nào chưa chạy thì ghi "dự kiến". Người đọc phải phân biệt được ba loại câu: câu suy ra từ phép tính ví dụ, câu do bài báo báo cáo, và câu còn chờ thí nghiệm của bạn.

## MT6.8 | Thanh sai số này nói về cái gì?

Kế hoạch ở trên sẽ có những con số kèm thanh sai số, và MT6.4 đã để lại một câu hỏi về chúng. Bạn chấm hai checkpoint trên cùng 500 prompt. Vì cùng prompt, ta có thể lấy hiệu điểm ở từng prompt rồi tính độ bất định của hiệu trung bình. Cách ghép cặp này hợp lý, và nó trả lời: nếu lấy nhóm prompt khác cùng loại thì mức chênh dao động ra sao?

Nó không trả lời: nếu huấn luyện lại với seed khác thì sao? Muốn nói quy trình ổn định qua nhiều lần chạy thì phải có nhiều lần chạy. Lấy thêm mẫu từ một mô hình không thay được, cũng như ở ST2.5, 800 lần sinh trên 100 câu không đáng giá bằng 800 câu.

Nếu bạn chỉ quan tâm đúng bộ đề này thì mức chênh đơn giản là một sự thật về bộ đề ấy. Độ bất định về prompt tương lai, hay về độ nhiễu khi chấm, là câu hỏi khác. Vì vậy hãy chọn tổng thể và nguồn ngẫu nhiên trước, rồi mới chọn bootstrap hay công thức khoảng tin cậy.

Bảng bốn ô trong lab chỉ có bốn con số đơn lẻ, nên nó cố ý không vẽ thanh sai số nào và cũng không phán kỹ năng cũ đã được giữ. Thiếu thông tin thì báo cáo của bạn cũng nên ghi rõ như thế.

[[27 code]]
.title MT6 · Đọc bảng bốn ô
.prompt Từ bốn cặp điểm (nhiệm vụ, kiến thức chung), tính tay: mid-training giúp bao nhiêu trước và sau SFT, SFT giúp bao nhiêu trước và sau mid-training, số hạng tương tác, và mức giảm kiến thức chung. Sau đó đổi điểm 68 thành 70. Tương tác thành bao nhiêu, và bạn đọc nó thế nào?
.explain Kết quả là $10$ và $8$, $20$ và $18$, tương tác $-2$, kiến thức chung $-2$, ngân sách $60$ so với $10$. Các điểm số là giả định. Không có khoảng tin cậy nào ở đây, vì bốn con số đơn lẻ không chứa thông tin để tính nó.
[[/]]

[[28 summary]]
.items
- Mô hình trung gian tốt lên và sản phẩm cuối tốt lên là hai câu hỏi, mỗi câu cần một phép đo.
- Dùng chung cấu hình SFT chưa làm hai bên bằng nhau về chi phí. Phương án được cấp cùng ngân sách phải được chạy và đo thật.
- Ngưỡng cho kỹ năng cũ, lịch sử lựa chọn, đơn vị bất định và cách phòng lộ đề quyết định bạn được phép kết luận tới đâu.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Điểm của mô hình gốc, chỉ mid, chỉ SFT và mid rồi SFT lần lượt là 40, 50, 60, 68. Khi cả hai bên cùng có SFT, mid-training giúp bao nhiêu điểm?
A) 10
B) 28
*C) 8
D) 18
E: So hai pipeline cùng có SFT: $68-60=8$. Con số 10 là mức tăng khi chưa có SFT.

Q: Số hạng tương tác của bảng ấy là bao nhiêu?
A) $8$
B) $2$
C) $0$
*D) $-2$
E: $68-50-60+40=-2$. Hai can thiệp cộng lại hụt 2 điểm so với tổng riêng lẻ, trong đúng quy trình đã đo.

Q: Mid-training tốn 50 đơn vị, SFT tốn 10. Điểm 68 so với 60 có cho thấy mid-training dùng tính toán hiệu quả hơn không?
*A) Chưa, vì đang so 60 đơn vị với 10 đơn vị
B) Có, vì hai bên dùng chung cấu hình SFT
C) Có, vì điểm tăng 8
D) Có, nếu mọi token đều là văn bản
E: Muốn nói về hiệu quả, phải đo một phương án khác cũng được cấp 60 đơn vị. Con số đó không có trong bảng.

Q: Kiến thức chung giảm 2 điểm, ngưỡng cho phép là 3. Đã đủ để nói "không kém hơn" chưa?
A) Đủ, vì 2 nhỏ hơn 3
*B) Chưa, còn phải xem độ bất định của con số 2
C) Đủ, vì khác biệt không có ý nghĩa thống kê
D) Đủ, và không cần mô hình để so
E: 2 chỉ là ước lượng. Nếu mức giảm thật vẫn có thể lớn hơn 3 thì chưa kết luận được. Ngưỡng cũng phải đặt trước khi xem kết quả.

Q: Bạn dùng điểm test để chọn tỉ lệ trộn và checkpoint, rồi báo điểm cao nhất. Chuyện gì xảy ra với kết luận?
A) Không ảnh hưởng gì, vì không huấn luyện trên test
B) Cỡ mẫu tự động tăng lên
*C) Tập test đã tham gia vào việc chọn, nên cần một lớp đánh giá khác
D) Tập test trở thành nhãn huấn luyện
E: Dù không có gradient nào chạy qua, lựa chọn của bạn đã học từ tập test. Điểm cao nhất vì vậy thường đẹp hơn thực lực.

Q: Báo cáo nào giúp người khác kiểm tra được khẳng định của bạn?
A) Báo cáo nêu điểm cao nhất
B) Báo cáo nêu tổng số token
C) Báo cáo nói rõ đã có mid-training
*D) Báo cáo có checkpoint, dữ liệu, chi phí, cách chọn và điểm từng giai đoạn
E: Người đọc cần biết bạn đã làm gì, tốn bao nhiêu, chọn thế nào và đo ở đâu. Thiếu một mục là có một cách giải thích khác chưa bị loại.
[[/]]
