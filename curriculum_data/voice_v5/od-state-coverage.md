@lesson od-state-coverage | OD2 | OPD qua Nhiều Vòng: Learner States, Recovery, Dataset Aggregation & Replay
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.p.quiz
@title
Dạy ở những chỗ student thật sự đi tới
@short
Trạng thái student và dữ liệu cũ
@lede
Teacher làm mẫu lúc nào cũng đúng, nên bài mẫu chẳng bao giờ có cảnh "lỡ sai rồi, giờ làm gì?". Bài này theo student qua nhiều vòng học để xem nó đi tới đâu, ai dạy nó ở đó, và dữ liệu cũ nên giữ lại bao nhiêu.
@studio
- Kể lại ví dụ agent tìm hóa đơn cho một bạn khác: vì sao cho student xem thật nhiều bài mẫu của teacher vẫn thiếu đúng tình huống mà nó hay gặp?
- Tính tỉ lệ vùng lỗi khi chỉ dùng dữ liệu mới và khi trộn đều hai vòng. Sau đó, với teacher luôn viết 11 và student luôn viết 00, so việc chọn người viết cho cả câu với việc chọn người viết cho từng token.
- Thiết kế một bộ trạng thái hỏng cố định để kiểm tra khả năng phục hồi, và nói rõ bạn còn phải đo thêm gì trên các câu do checkpoint mới tự viết.
@body

[[0 meaning]]
.why Mỗi lần student được cập nhật, nó lại đi tới những chỗ khác. Vì vậy dữ liệu của vòng trước không còn mô tả đúng student của vòng này. Hiểu vòng lặp đó giúp bạn biết khi nào phải thu dữ liệu mới, khi nào dữ liệu cũ vẫn đáng giữ, và khi nào hỏi thêm teacher cũng vô ích.
.learn
- Tính một chặn trên đơn giản cho lỗi tích lũy, và nói rõ nó dựa vào những giả định nào.
- Đọc được một batch trộn dữ liệu mới và cũ, kèm phiên bản teacher đã chấm từng hàng.
- Phân biệt ba kiểu trộn: trộn cả câu, trộn từng token, trộn mục tiêu.
.pre Bài 3 về vòng học OPD, OD1 về việc student tự quyết định đường đi, KD4 về phiên bản teacher và student, PB1 về xác suất có điều kiện. MR1 nối tiếp ở phần nghiên cứu.
.next OD3 về ngân sách hỏi teacher, MR8 về giữ kỹ năng cũ, MR9 về bằng chứng rằng kỹ năng đã được truyền. OV2 thử dùng lại những câu student viết từ ngày đầu.
[[/]]

## OD2.1 | Bài mẫu thiếu mất cảnh gì?

Một agent được giao tìm một hóa đơn. Teacher làm mẫu: mở đúng thư mục, đọc tổng tiền, xong. Student học theo rất ngoan, nhưng khi tự làm, nó có 10% khả năng mở nhầm thư mục. Đứng trong thư mục sai, nó có thể đọc nhầm số, quay lại, hoặc gọi công cụ tìm kiếm. Nên làm gì? Bài mẫu không nói, vì teacher chưa từng mở nhầm.

Vì thế, hai student cùng sai rất ít khi chấm trên bài mẫu vẫn có thể khác nhau một trời một vực khi tự làm. Bạn đã gặp chuyện này hai lần: [F8](lesson:g1-sampling) gọi nó là exposure bias, và [O2](lesson:orl-bc) kể cách ngành robot chữa bằng DAgger, tức là để người học tự lái rồi hỏi chuyên gia ngay tại chỗ nó đang đứng. OPD làm y như vậy với token, và [MR1](lesson:mr1) sẽ xếp các phương pháp ấy lên cùng một dòng lịch sử. Ở đây ta nhìn nó như một vòng lặp:

1. Student tự làm bài. Việc này quyết định ta có những **trạng thái** nào.
2. Ta hỏi teacher tại các trạng thái ấy. Việc này quyết định student được **dạy điều gì**.
3. Student được cập nhật, thành một student khác, và vòng sau nó đi tới những chỗ khác.

Bước 2 có một lỗi rất khó phát hiện. Muốn teacher chỉ đúng, nó phải thấy đúng thứ student đang thấy: đang ở thư mục nào, công cụ vừa trả về gì. Nếu bạn chỉ gửi đề bài gốc mà quên kết quả công cụ, teacher vẫn trả lời rất tự tin, cho một tình huống không hề xảy ra.

[[4 anim]]
% scene=opdloop id=anim-od-state-coverage-1
.lens Chuyển sang câu mẫu của teacher rồi tìm những chỗ student sẽ đi lạc mà không ai chấm.
[[/]]

[[5 conceptlab]]
% model=coverage id=od-state-coverage-lab-1
.lens Dữ liệu chỉ có hành động A. Có hai thế giới cùng khớp dữ liệu ấy, một nơi B rất tốt, một nơi B rất tệ. Hãy tăng xác suất chọn B và xem hai thế giới cho kết quả xa nhau tới đâu.
[[/]]

## OD2.2 | Một lỗi nhỏ mỗi bước có thể lớn tới đâu?

Không dạy student ở những chỗ lạ thì thiệt hại tới đâu? Ta thử ước lượng trường hợp xấu nhất. Một nhiệm vụ có $T$ bước, teacher luôn làm một cách duy nhất. Tại các trạng thái của teacher, student làm khác teacher với xác suất không quá $\varepsilon$ ở mỗi bước.

Cho student đi cùng đường với teacher tới lần đầu làm khác. Xác suất nó đã lệch ở bước $t$ hoặc trước đó không quá $t\varepsilon$, vì ta cộng từng khả năng lệch ở từng bước. Đây là union bound ở [M2](lesson:math-ineq): thô hơn phép tính $1-0{,}99^{200}$ ở OD1, bù lại không cần mỗi bước lệch với cùng một xác suất.

Giờ giả sử điều tệ nhất: đã lệch là mất trắng, mỗi bước sau đó tốn thêm một khoản trong $[0,1]$. Vậy bước $t$ tốn trung bình không quá $t\varepsilon$. Cộng qua $T$ bước được $\varepsilon(1+2+\dots+T)=\varepsilon T(T+1)/2$, tức lớn cỡ $\varepsilon T^2$, và không bao giờ quá $T$. Bước nhiều gấp đôi thì thiệt hại có thể gấp gần bốn.

Thử với $T=10$ và $\varepsilon=0{,}01$. Cộng $t\varepsilon$ từ $t=1$ tới $10$ được $0{,}55$. Đây là chặn trên của chi phí trong một kịch bản rất bi quan, đừng đọc nó thành "agent hỏng 55% số lần". Nếu student lỡ sai mà sửa lại được ngay ở bước sau, thiệt hại thật nhỏ hơn nhiều.

Chính chỗ "sửa lại được" đó mới đáng quan tâm. Đo khả năng phục hồi ngay trên những trạng thái student gặp sẽ cho biết nhiều hơn là đo độ chính xác trên đường đi của teacher. DAgger đi theo hướng này: lấy trạng thái student đã ghé, hỏi chuyên gia, rồi gộp dần dữ liệu. Các bảo đảm lý thuyết của nó còn cần thêm điều kiện về cách học và cách chọn policy cuối cùng.

## OD2.3 | Giữ dữ liệu cũ hay chỉ dùng dữ liệu mới?

Sang vòng thứ hai, bạn đứng trước một lựa chọn. Vòng 1, student $S_1$ viết 100 tiền tố, teacher $T_1$ chấm hết. Vòng 2, $S_2$ viết thêm 100 tiền tố nữa. Huấn luyện trên cả 200, hay chỉ trên 100 cái mới?

Nhãn trong cả hai trường hợp đều do teacher chấm, nên thoạt nhìn thì khác nhau không nhiều. Điểm khác nằm ở tỉ lệ trạng thái. Gọi $E$ là vùng trạng thái lỗi. Vòng đầu student hay sai nên có 40 trên 100 hàng thuộc $E$. Vòng sau nó khá hơn, chỉ còn 10 trên 100.

- Chỉ dùng dữ liệu mới: $E$ chiếm 10%, đúng như student hiện tại gặp.
- Trộn đều cả hai: $E$ chiếm $50/200=25\%$.

Nên chọn bên nào? Dữ liệu mới bám sát hiện tại. Dữ liệu cũ thì có thể giúp student nhớ cách thoát khỏi những lỗi mà nó gần như không còn mắc. Cái giá là tốn thêm tính toán, và mục tiêu lệch khỏi những gì student đang gặp.

Muốn biết có đáng không thì đo ba bộ riêng: một bộ trong vùng $E$, một bộ lấy từ những câu student hiện tại viết, và một bộ nhiệm vụ để dành. Mỗi hàng dữ liệu nên ghi vòng thu, phiên bản student, prompt, toàn bộ tiền tố, phiên bản teacher và trọng số. Cũng nhớ có hai việc khác nhau: **gộp thêm dữ liệu** và **chấm lại nhãn cũ bằng teacher mới**. Mỗi việc chạy theo lịch riêng.

:::far Replay buffer, phiên bản có thầy
DQN ở [R9](lesson:rl-dqn) cũng giữ một kho bước đi cũ, và cũng trả giá y như thế: kho chứa dữ liệu của những policy cũ nên phân phối trạng thái lệch khỏi hiện tại. Khác ở phần nhãn. Đích của DQN tính từ bản sao chậm của chính mạng đang học, nên phải làm mới luôn. Đích ở đây do teacher cho, và theo KD4, điểm của teacher đóng băng tại một tiền tố không cũ đi khi student đổi.
:::

## OD2.4 | Trộn cả câu khác trộn từng token

Một cách khác để có trạng thái đa dạng là cho teacher tham gia viết. "Trộn teacher và student theo tỉ lệ một nửa" nghe rõ ràng, nhưng có hai cách làm và chúng cho hai loại dữ liệu khác nhau.

Lấy ví dụ cực đoan: student luôn viết 00, teacher luôn viết 11.

- **Tung đồng xu một lần cho cả câu**, rồi để người được chọn viết hết. Ta chỉ có 00 và 11, mỗi câu xác suất $1/2$.
- **Tung lại đồng xu ở mỗi token.** Mỗi token là 0 hoặc 1 với xác suất $1/2$, bất kể token trước là gì. Giờ cả bốn câu 00, 01, 10, 11 đều có xác suất $1/4$. Hai câu 01 và 10 không ai trong hai người từng viết.

[KD3](lesson:kd-mixtures) đã cho thấy đúng hiện tượng này khi trộn hai teacher. Trong dự án thật, cách thứ hai tạo ra những tiền tố nửa này nửa kia, có khi rất hữu ích, có khi không ai gặp bao giờ. Đừng lẫn hai cách trên với một kiểu trộn thứ ba, là cộng loss của nhiều teacher tại cùng một tiền tố: kiểu ấy đổi mục tiêu, còn người viết vẫn là student.

Vậy học từ dữ liệu trộn này thế nào? Có hai đường. Đường thứ nhất: vẫn muốn mục tiêu tính theo student $p$, thì phải hiệu chỉnh, vì dữ liệu sinh từ một phân phối khác, gọi là $\mu$. Đó là trọng số $p/\mu$ của [PB2](lesson:pb-moments), nhân dồn qua mọi token đã viết. Khi ấy phải kiểm tra trọng số có quá lớn không, và kiểm tra $\mu$ có chạm tới mọi chỗ student có thể tới không. Đường thứ hai: hỏi teacher trên các trạng thái đã trộn rồi học tại chỗ, coi trạng thái là cố định. Cách này đơn giản hơn, và mục tiêu của nó tính theo phân phối trộn mà bạn đã chọn.

GKD cho phép trộn nguồn dữ liệu và chọn divergence. MiniLLM cũng cho teacher tham gia lấy mẫu, nhưng có cách hiệu chỉnh và giảm nhiễu riêng. Cùng có teacher và student trong dữ liệu chưa đủ để coi hai phương pháp là một.

[[15 anim]]
% scene=rollouterr id=anim-od-state-coverage-2
.lens So việc đi một mạch dài với việc cứ hai bước lại quay về thực tế. Lỗi tích lại khác nhau ra sao?
[[/]]

## OD2.5 | Có những lúc hỏi teacher cũng không cứu được

Tới đây bạn có thể nghĩ: cứ đưa teacher tới mọi chỗ student gặp là xong. Có hai trường hợp cách này không giúp được.

**Lỗi không thể sửa.** Student lỡ xóa tập tin duy nhất chứa câu trả lời. Teacher giỏi tới đâu, đứng ở trạng thái sau đó cũng không trả lời được nữa. Nó vẫn có thể dạy student báo lỗi, dừng lại, hoặc khôi phục nếu môi trường cho phép. Nhưng khi chấm điểm nhiệm vụ, lỗi phải tính cho hành động xóa, không phải cho những bước sau. Trong suy luận bằng chữ cũng vậy: student đặt một tiền đề sai, teacher viết tiếp rất trôi chảy mà không nhận ra tiền đề có vấn đề. Đi tới nhiều trạng thái hơn không tự làm nhãn tốt hơn.

**Thông tin student không bao giờ có.** Đây là cái sàn bạn đã gặp ở [KD5](lesson:kd-capacity). Hai trường hợp có đầu vào $x$ giống hệt nhau, đáp án ẩn là A hoặc B, mỗi bên một nửa. Teacher biết đáp án nên luôn chỉ đúng, student thì không, và với forward KL, điều tốt nhất nó làm được là trả lời $(1/2,\,1/2)$. Bộ phân loại nào chỉ nhìn $x$ rồi chọn một đáp án cũng không vượt quá 50% trên dữ liệu này. Teacher biết nhiều hơn chỉ có ích khi phần nhìn thấy còn để lại manh mối gì đó cho student lần theo.

## OD2.6 | Đo xem mình đã dạy tới đâu

Làm sao biết student đã được dạy đủ nơi? Đếm số tiền tố đã chấm thì chưa đủ, vì một nghìn tiền tố có thể đều na ná nhau. Trước khi huấn luyện, hãy chọn sẵn vài lát cắt có nghĩa: nhánh gọi nhầm công cụ, độ dài tiền tố, loại hành động phục hồi, mảng kiến thức. Với mỗi lát cắt, đo ba thứ: teacher đã chấm bao nhiêu tiền tố thuộc bao nhiêu nhóm khác nhau, student đạt điểm bao nhiêu nếu bắt đầu từ đó, và tốn bao nhiêu công sinh câu để tới được đó.

Có người gom nhóm trạng thái theo độ gần của vector ẩn trong teacher. Cách này tiện để phân tích, nhưng hai trạng thái gần nhau về vector chưa chắc có cùng hành động đúng, cùng phần thưởng hay cùng gradient.

Để luyện tập, hãy viết nhật ký giả định cho ba vòng, mỗi vòng ghi ba phân phối: dữ liệu mới, dữ liệu trộn, và những gì student gặp khi chạy thật. Chọn một nhóm trạng thái đã học kỹ ở vòng 1 mà tới vòng 3 gần như không ghé nữa. So nhãn cũ còn giữ, khả năng phục hồi thật, và tổng số lần đã hỏi teacher.

Còn nếu bạn muốn biết cải thiện đến từ đâu, hãy đổi từng thứ một. Giữ loss, teacher và ngân sách, chỉ đổi nguồn trạng thái. Rồi giữ nguồn trạng thái, so nhãn cứng với phân phối mềm. Như vậy mới tách được công của việc thu dữ liệu và công của cách chấm. Lab dưới đây tính các tỉ lệ trộn và chặn trên trong bài bằng những phép cộng đơn giản.

[[22 code]]
.title OD2 · Đếm lại dữ liệu qua hai vòng
.prompt Tính tay trước ba thứ: tỉ lệ vùng lỗi khi chỉ dùng vòng mới và khi trộn đều, tổng $\sum t\varepsilon$ với $T=10$, $\varepsilon=0{,}01$, và bốn xác suất khi đổi người viết ở từng token. Rồi thử tăng $\varepsilon$ và đoán xem tổng thay đổi thế nào.
.explain Mỗi số hạng trong tổng bị chặn ở mức 1, vì xác suất không thể vượt quá 1. Với các con số trong bài thì chưa số hạng nào chạm mức đó. Mã dùng phân số để kết quả chính xác, không có mô hình hay teacher nào được gọi.
[[/]]

[[23 summary]]
.items
- Teacher phải chấm ngay tại trạng thái student đang gặp, với đầy đủ thông tin của trạng thái đó.
- Trộn dữ liệu cũ làm đổi tỉ lệ trạng thái. Hãy ghi trọng số, vòng thu và phiên bản teacher của từng hàng.
- Có lỗi không sửa được, có thông tin student không bao giờ thấy, và có chỗ chưa ai ghé. Mỗi loại cần một cách xử lý riêng.
[[/]]

[[24 reflist]]
[[/]]

## OD2.7 | Lạc giữa đường, và đề chưa gặp bao giờ

Cả bài này nói về những chỗ student lạc tới *sau khi* đã nhận đề. Còn một điểm mù nằm trước đó. Để student tự viết, ta có thêm nhiều tiền tố mới, nhất là các tiền tố cần phục hồi. Nhưng mọi tiền tố ấy đều bắt đầu từ những **đề bài** ta đã chọn. Nếu bộ đề chỉ có hai loại 00 và 11, student có tự viết bao nhiêu câu cũng không gặp đề 10 hay 01. Hai student có thể khớp teacher hoàn hảo trên 00 và 11 mà trả lời khác hẳn nhau trên 10 và 01.

[MI3](lesson:mi-conditioning-composition) dựng hẳn một ví dụ như thế, với KL huấn luyện đúng bằng 0. Vì vậy hãy giữ hai bộ kiểm tra riêng: một bộ cho khả năng phục hồi giữa chừng, một bộ cho những tổ hợp đề chưa từng thấy. Và nếu trong lúc thử nghiệm bạn đổi cả bộ đề, hãy ghi lại, kẻo công của bộ đề mới lại được tính cho việc để student tự viết.

[[28 quiz]]
.qs
Q: Batch cũ có 40/100 tiền tố thuộc vùng lỗi, batch mới có 10/100. Trộn đều hai batch thì vùng lỗi chiếm bao nhiêu?
A) 10%
B) 40%
*C) 25%
D) 50%
E: Có $40+10=50$ hàng lỗi trên tổng 200 hàng. Con số này cao hơn mức 10% mà student hiện tại thật sự gặp.

Q: Teacher luôn viết 11, student luôn viết 00. Mỗi câu, ta tung đồng xu một lần để chọn người viết cả câu. Dữ liệu gồm những gì?
A) 00, 01, 10, 11 với xác suất bằng nhau
*B) 00 và 11, mỗi câu xác suất $1/2$
C) Chỉ 00
D) Chỉ 11
E: Người được chọn viết trọn câu nên không có câu lai. Muốn có 01 và 10 phải tung lại đồng xu ở từng token.

Q: Với $T=10$ và $\varepsilon=0{,}01$, tổng của $t\varepsilon$ khi $t$ chạy từ 1 tới 10 bằng bao nhiêu?
A) $0{,}10$
B) $0{,}01$
C) $5{,}5$
*D) $0{,}55$
E: $1+2+\dots+10=55$, nhân $0{,}01$ được $0{,}55$. Đây là chặn trên của chi phí trong kịch bản xấu nhất, không phải tỉ lệ hỏng đo được.

Q: Teacher biết đáp án ẩn, còn hai mẫu có đầu vào giống hệt nhau. Tăng cỡ student có giúp nó phân biệt hai mẫu không?
*A) Không, vì đầu vào không có gì để phân biệt
B) Có, mạng đủ lớn thì làm được
C) Có, miễn là KL đủ nhỏ
D) Không, nhưng dùng lại nhiều dữ liệu cũ thì được
E: Student cho cùng đầu vào thì phải cho cùng phân phối đầu ra. Với hai đáp án cân bằng, phân phối tốt nhất theo forward KL là chia đôi.

Q: Vì sao mỗi hàng dữ liệu dùng lại nên ghi phiên bản teacher đã chấm?
A) Để biết kích thước từ điển
B) Để đổi độ dài ngữ cảnh
*C) Để nhận ra khi hai nhãn khác nhau chỉ vì teacher đã đổi
D) Để tính phần thưởng theo nhóm
E: Cùng một tiền tố có thể nhận hai mục tiêu khác nhau nếu teacher, phiên bản hoặc ngữ cảnh khác nhau. Không ghi lại thì student học cả hai mà bạn không hiểu vì sao.

Q: Trộn teacher ở từng token và chọn teacher cho cả câu, với cùng tỉ lệ. Hai cách có cho cùng phân phối câu không?
A) Có, vì tỉ lệ giống nhau
*B) Không nhất thiết
C) Có, nếu mỗi đề chỉ có một câu
D) Có, nếu hệ số trộn $\lambda$ giống nhau
E: Trộn từng token cho phép đổi người viết giữa câu, nên sinh ra những câu mà cả hai đều không tự viết, như 01 và 10 trong bài.
[[/]]
