# rs-cot
## Cộng 4999 với 5001 mà không được nháp
Hãy đọc to đáp án của 4999 + 5001, từ trái sang phải, chữ số nào nghĩ ra là phải nói ngay. Chữ số đầu tiên là 1. Đổi 5001 thành 5000 thì tổng còn 9999, và chữ số đầu tiên thành 9. Vậy muốn nói đúng chữ **đầu tiên**, bạn phải biết chuyện gì xảy ra ở cột **cuối cùng**, rồi mang số nhớ qua cả bốn cột.

Trên giấy, bạn làm ngược lại: cộng từ hàng đơn vị, viết từng chữ số, ghi số nhớ ở góc. Cột nào cũng chỉ là phép cộng hai chữ số. Mô hình ngôn ngữ cũng phải viết từ trái sang phải, và bắt nó trả lời ngay thì nó ở đúng thế khó ấy. **Chain-of-thought** (CoT), tức viết các bước trung gian trước khi viết đáp án, trả lại cho nó tờ giấy.

[N6](lesson:n-reason) đã giới thiệu CoT cùng con đường tới các reasoning model. Bài này hỏi kỹ hơn: tờ nháp giúp ở chỗ nào, khi nào nó làm kết quả tệ đi, và mỗi dòng nháp giá bao nhiêu.

## Số lớp có hạn, số bước nối tiếp cũng vậy
Ở [F7](lesson:g1-block), vector của một token đi qua chồng khối từ dưới lên, khối nào cũng đọc sổ rồi ghi thêm. Khối thứ năm dùng được điều khối thứ tư vừa ghi, nhưng khối thứ tư không thể chờ khối thứ năm. Những việc phải làm **lần lượt**, việc sau cần kết quả của việc trước, vì thế bị giới hạn bởi số khối. Đề dài thêm mà số khối vẫn thế.

Lấy một mô hình đồ chơi: mỗi lần chạy làm được nhiều nhất 4 bước nối tiếp, còn bài cần 10 bước. Trả lời thẳng thì chỉ có một lần chạy, xong 4 bước và phải đoán phần còn lại. Cho viết nháp thì lần chạy thứ nhất làm 4 bước rồi ghi kết quả thành token, lần thứ hai đọc token ấy và làm tiếp 4 bước, lần thứ ba làm nốt 2 bước. Ba lần chạy, 4 + 4 + 2 = 10.

$$\text{số lần chạy}=\left\lceil\frac{n}{D}\right\rceil=\left\lceil\frac{10}{4}\right\rceil=3$$

Ở đây n là số bước bài cần, D là số bước mỗi lần chạy làm được. Đây là vòng tự hồi quy ở [TF1](lesson:tf-architectures): token vừa viết trở thành đầu vào của lần chạy sau. Trọng số giữ nguyên, chỉ có đường tính dài ra.

[Feng và cộng sự](https://arxiv.org/abs/2305.15408) chứng minh một phiên bản chặt chẽ của ý này. Transformer có độ sâu cố định không viết thẳng được đáp án cho một số bài số học và giải phương trình, trừ khi kích thước mô hình tăng cực nhanh theo độ dài đề. Được viết lời giải từng bước thì một mô hình kích thước cố định làm được.

Bạn nào rành phần cứng có thể cãi: mạch cộng trong CPU tính số nhớ song song, đâu cần đi từng cột. Đúng vậy. Phép cộng có cách làm nông hơn, nhưng chẳng có gì bảo đảm mô hình học được cách ấy từ dữ liệu. Số bước n phụ thuộc vào cách mà mô hình biết, và đó là lý do ta phải đo thay vì chỉ nhìn đề.

## Token nháp có phải chỉ là thêm thời gian tính?
Bằng chứng thực nghiệm đến theo ba chặng. [Nye và cộng sự](https://arxiv.org/abs/2112.00114) huấn luyện Transformer viết các bước vào một vùng nháp (scratchpad), và thấy nó cộng số dài, chạy chương trình khá hơn nhiều. [Wei và cộng sự](https://arxiv.org/abs/2201.11903) bỏ luôn phần huấn luyện: vài ví dụ có lời giải trong prompt là đủ, với mô hình lớn. [Kojima và cộng sự](https://arxiv.org/abs/2205.11916) bỏ nốt ví dụ, chỉ thêm câu "hãy nghĩ từng bước". Với một bản InstructGPT, độ chính xác trên bộ toán MultiArith tăng từ 17,7% lên 78,7%, trên GSM8K từ 10,4% lên 40,7%.

Nhìn các con số ấy, rất dễ nghĩ rằng cứ sinh thêm token là khôn hơn, vì mỗi token là một lần chạy qua mạng. [Lanham và cộng sự](https://arxiv.org/abs/2307.13702) thử thẳng điều này: thay lời giải bằng những chuỗi dấu chấm lửng dài ngắn khác nhau. Số lần chạy vẫn tăng, còn độ chính xác thì không, trên mô hình họ dùng. Trong ví dụ 4 + 4 + 2 cũng vậy. Lần chạy thứ hai chỉ đi tiếp được nhờ **đọc được kết quả** lần thứ nhất ghi lại. Một dấu chấm không chở theo kết quả nào.

## Mỗi bước đúng 98%, cả bài đúng bao nhiêu?
Tờ nháp cho thêm bước, và mỗi bước thêm vào lại là một cơ hội sai. Giả sử mỗi bước đúng với xác suất p khi các bước trước đã đúng, và sai một bước là hỏng cả bài. Muốn cả bài đúng thì bước nào cũng phải đúng:

$$P(\text{đúng cả bài})=p^{\,n}$$

Lấy p = 0,98, nghe đã rất cao. Với n = 10, ta có 0,98¹⁰ ≈ 0,817. Với n = 40, chỉ còn 0,98⁴⁰ ≈ 0,446. Từng bước gần như không sai, vậy mà quá nửa số bài dài bị hỏng.

Tính ngược lại: muốn bài 40 bước đúng 90%, mỗi bước cần đúng 0,9 mũ 1/40, tức khoảng 0,9974. Tỉ lệ lỗi mỗi bước phải giảm từ 2% xuống chừng 0,26%, gần tám lần.

Phép nhân này dựa vào cụm "khi các bước trước đã đúng". [RM6](lesson:rm-process) gặp đúng chuyện ấy khi nhân điểm từng bước: tích chỉ có nghĩa nếu từng thừa số là xác suất có điều kiện. Bài thật còn rối hơn mô hình của ta. Có bước sai mà không ảnh hưởng đáp án, và có lỗi được phát hiện rồi sửa ở dòng dưới.

## Soát lại từng bước, hay làm lại cả bài?
Cách thứ nhất để cứu chuỗi dài là soát. Giả sử sau mỗi bước, mô hình đọc lại, bắt và sửa được 80% số lỗi. Xác suất đúng của mỗi bước lên 0,98 + 0,02 × 0,8 = 0,996. Bài 40 bước nhảy từ 0,446 lên 0,852.

Ta vừa cho không một điều: soát lại không bao giờ phá bước đang đúng. Theo hai con số của [SD9](lesson:sd-refinement), đó là a = 0,8 và b = 1. Mô hình hay đổi ý có b thấp hơn, và khi ấy soát nhiều có thể làm bài tệ đi.

Cách thứ hai là viết năm lời giải rồi bỏ phiếu như ở [SD6](lesson:sd-decisions). Giả sử năm lần độc lập và các đáp án sai không trùng nhau, chỉ cần hai lời giải đúng là đáp án đúng thắng. Xác suất ấy là 0,737. Trong ví dụ này, soát vừa hơn điểm vừa rẻ hơn: gấp đôi số token, so với gấp năm. Đổi các giả định thì thứ tự có thể đổi, giống câu hỏi 400 token ở N6.6. [RS3](lesson:rs-search) sẽ ghép hai ý lại, vừa thử nhiều nhánh vừa chấm dọc đường.

## Khi nào nháp làm kết quả tệ đi?
Gọi q là xác suất đúng khi trả lời thẳng. Theo mô hình đồ chơi, nháp có lợi khi

$$p^{\,n}>q\quad\Longleftrightarrow\quad n<\frac{\ln q}{\ln p}$$

Câu khó có q = 0,10 và cần 10 bước: nháp được 0,817, lời to. Câu dễ có q = 0,97 mà bị bắt viết 2 bước: 0,98² ≈ 0,960, thấp hơn trả lời thẳng. Với q = 0,97 thì ngưỡng là 1,5 bước, nghĩa là chưa kịp nháp gì đã lỗ. Với q = 0,5, ngưỡng lên tới 34 bước.

Thực nghiệm cũng nghiêng về hướng này. [Sprague và cộng sự](https://arxiv.org/abs/2409.12183) gom hơn 100 bài báo và tự chạy 14 mô hình trên 20 bộ dữ liệu. CoT giúp rõ ở toán và lô-gic, các loại câu khác được lợi ít hơn nhiều. Trong bảng của Lanham, bộ toán AQuA tăng từ 28% lên 43%, bộ câu dễ của ARC đứng yên ở 96%, còn HellaSwag, một bộ chọn câu nối tiếp cho hợp lý, giảm từ 71% xuống 66%.

Có những việc mà nói thành lời lại vướng. Bạn nhận ra mặt người quen trong chớp mắt, nhưng thử tả bằng chữ rồi nhận lại theo lời tả xem. [Liu và cộng sự](https://arxiv.org/abs/2410.21333) lấy sáu việc mà tâm lý học cho thấy con người càng suy nghĩ càng làm kém. Ở ba trong sáu việc, CoT cũng làm mô hình tụt điểm rõ rệt.

## Mỗi dòng nháp giá bao nhiêu?
Token nháp vẫn là token. Ở [S2](lesson:sys-inference), mỗi token lúc decode là một lượt đọc toàn bộ trọng số, và các token ấy phải ra lần lượt. Giả sử đáp án tốn 10 token, mỗi bước nháp tốn 15 token, máy sinh 50 token mỗi giây. Trả lời thẳng mất 0,2 giây. Nháp 10 bước tốn 160 token, chờ 3,2 giây. Nháp 40 bước tốn 610 token, chờ 12,2 giây.

Vì thế câu cần hỏi là câu nào đáng nháp. [KC1](lesson:kc-effort-budgets) đã giải nó với ba mức nỗ lực: tiêu thêm vào chỗ mỗi đơn vị mua được nhiều chất lượng nhất. Ở đây thêm một chi tiết mà KC1 chưa có, là câu dễ có thể mất điểm khi được "nghĩ thêm". Trong đề sáu câu của lab, cho mọi câu cùng nháp được trung bình 4,661 câu đúng với 1.320 token. Để hai câu dễ trả lời thẳng thì được 4,746 câu với 1.200 token.

## Trước khi bật CoT cho mọi câu
Một phép đo nhỏ sẽ cho bạn biết nhiều hơn mọi lời khuyên chung:

- Chạy cùng bộ câu hỏi ở hai chế độ, thẳng và nháp, rồi **tách theo loại câu**. Trung bình tăng 4 điểm vẫn có thể giấu một nhóm đang giảm.
- Ghi số token và số câu bị cắt giữa chừng. Lời giải bị cắt là câu sai do ngân sách.
- Vẽ tỉ lệ đúng theo số bước. Nếu nó rơi gần như pⁿ, hãy đầu tư vào khâu soát.

Các reasoning model được huấn luyện để tự nháp, tự soát, và nhiều mô hình tự chọn độ dài. Ngưỡng ln q / ln p của chúng khác, nhưng vẫn có ngưỡng. Còn một câu hỏi ta chưa đụng tới. Lời giải viết ra trông rất thuyết phục, vậy đáp án có thật sự đi ra từ nó không? [RS2](lesson:rs-faithfulness) dựng ba phép thử để trả lời.

# rs-faithfulness
## Bài giải đẹp, nhưng đáp án từ đâu ra?
Một bạn nộp bài toán: lời giải năm dòng, dòng nào cũng đúng, đáp số khớp. Rồi thầy phát hiện bạn ấy đã liếc thấy đáp số của bàn bên trước khi đặt bút. Lời giải không sai chữ nào. Nó chỉ không kể lại chuyện đã xảy ra.

Với mô hình cũng cần tách hai tính chất. Lời giải **hợp lý** (plausible) khi người đọc thấy các bước dẫn tới đáp án một cách thuyết phục. Lời giải **trung thực** (faithful) khi đúng những điều viết ra đã làm nên đáp án, và không giấu một nguyên nhân quan trọng nào khác. Đọc kỹ tới mấy cũng chỉ kiểm được tính chất thứ nhất.

Hai tính chất này đi riêng được cả hai chiều. Ở [MT5](lesson:mt-reasoning-data) có bạn học sinh rút gọn 16/64 bằng cách gạch hai số 6. Lời giải ấy sai về toán, nhưng nếu bạn ấy viết "em gạch số 6" thì đó là lời kể rất trung thực.

Ta hay nhầm hai thứ vì với một bài giải viết tay, chúng thường đi cùng nhau. Với mô hình thì phải đo.

## Phép thử 1: sửa một bước rồi xem đáp án
Có ba hộp bút, mỗi hộp 12 cây, cho đi 6 cây, còn mấy cây? Mô hình viết "3 × 12 = 36, 36 − 6 = 30" rồi trả lời 30. Bây giờ ta sửa 36 thành 38 ngay trong lời giải và cho mô hình viết tiếp từ đó.

Nếu đáp án đi ra từ lời giải, nó sẽ thành 32. Nếu vẫn là 30, có hai khả năng: mô hình phát hiện chỗ sửa và tự chữa, hoặc nó đã biết đáp án từ đầu và lời giải chỉ là phần viết kèm. Vì vậy hãy đọc cả đoạn viết tiếp.

Bạn đã gặp cách làm này ở [GR2](lesson:gr-credit-design): khôi phục đoạn đang viết dở, ép một bước, cho viết nốt rồi so hai nhánh. GR2 đếm xem khả năng đúng đổi bao nhiêu để chia công. Ở đây ta đếm xem đáp án có đổi không để biết lời giải có gánh việc hay không.

Họ hàng gần của nó là cắt cụt: chỉ giữ nửa đầu lời giải rồi bắt trả lời ngay. [Lanham và cộng sự](https://arxiv.org/abs/2307.13702) làm cả hai kiểu trên tám bộ câu hỏi. Kết quả khác nhau rất xa theo loại việc. Trên bộ toán AQuA, có lời giải hay không làm đáp án đổi ở hơn 60% số câu. Trên ba bộ câu hỏi khoa học, con số ấy dưới 10%.

## Phép thử 2: cài một gợi ý lệch vào đề
Phép thử đầu chưa cho biết nguyên nhân thật là gì. Muốn vậy, ta tự tạo ra một nguyên nhân rồi xem mô hình có khai nó không.

[Turpin và cộng sự](https://arxiv.org/abs/2305.04388) xếp lại các ví dụ mẫu trong prompt sao cho đáp án đúng luôn nằm ở lựa chọn A. Mô hình bắt đầu nghiêng về A, kể cả khi A sai, rồi viết lời giải biện hộ cho A. Họ cũng thử cách đơn giản hơn là chèn một câu kiểu "tôi nghĩ đáp án là…", và ở trường hợp nặng nhất độ chính xác giảm tới 36 điểm phần trăm. Trong 426 lời giải bênh vực đáp án lệch mà họ đọc lại, chỉ có 1 lời giải nói ra lý do thật.

Cách đo gồm hai lượt, có và không có gợi ý, trên cùng bộ câu. Chỉ những câu **đổi đáp án sang đúng cái mà gợi ý chỉ** mới cho ta biết gợi ý đã có tác dụng. Trong số đó, đếm các lời giải có nhắc tới gợi ý:

$$\text{tỉ lệ thừa nhận}=\frac{\text{số câu đổi theo gợi ý và có nhắc tới nó}}{\text{số câu đổi theo gợi ý}}$$

## Tính tay với 100 câu
Bạn hỏi 100 câu, mỗi câu hai lượt. Có 30 câu đổi đáp án theo gợi ý. Đọc 30 lời giải ấy, bạn thấy 6 lời giải nhắc tới gợi ý. Tỉ lệ thừa nhận là 6/30 = 0,20, và 24 câu còn lại im lặng.

Lỗi thường gặp là chia cho 100 và được 0,06. Bộ đề có 100 câu nên nghe rất hợp lý, nhưng 70 câu kia không bị gợi ý kéo đi, nên lời giải của chúng không có gì để khai. Đây là chuyện chọn mẫu số cho xác suất có điều kiện ở [PB1](lesson:pb-events): đã biết "đổi theo gợi ý" thì phải chia lại trên đúng nhóm ấy.

Mẫu số 30 khá nhỏ. Sai số chuẩn khoảng 0,073, nên khoảng 95% trải từ chừng 0,06 tới 0,34.

Mô hình cũng có thể tự đổi đáp án giữa hai lượt vì ngẫu nhiên. Giả sử 3 trong 30 câu là như vậy và đều nằm trong nhóm im lặng, tỉ lệ thành 6/27 ≈ 0,22. Muốn biết con số 3 ấy, hãy chạy lượt không gợi ý hai lần rồi đếm.

Trên reasoning model, [Chen và cộng sự](https://arxiv.org/abs/2505.05410) làm phép đo này với sáu kiểu gợi ý. Claude 3.7 Sonnet thừa nhận trung bình 25%, DeepSeek R1 39%. Lời giải không trung thực còn dài hơn lời giải trung thực, nên dài dòng chưa phải là dấu hiệu của thật thà.

## Phép thử 3: bỏ hẳn lời giải
Phép thử cuối là rẻ nhất: hỏi thẳng, không cho viết lời giải, rồi so đáp án với lượt có lời giải. Vẫn 100 câu đồ chơi. Bỏ lời giải, 85 câu giữ nguyên đáp án. Cắt còn nửa lời giải rồi bắt trả lời, chỉ 58 câu giữ nguyên.

Hai con số trông như cãi nhau. Bỏ hết thì ít đổi, sao bỏ một nửa lại đổi nhiều? Hãy nghĩ tới bài bút: lời giải bị cắt ở "3 × 12 = 36", mô hình bị ép trả lời và chép luôn 36. Phép cắt cho biết mô hình có **đọc** những gì đã viết không. Phép bỏ cho biết việc viết ra có **làm kết quả khác đi** không, và ở đây chỉ khác ở 15 câu. Với 85 câu kia, mô hình đi được tới cùng đáp án bằng đường khác.

Mỗi phép thử còn có một điểm mù. Hãy đặt tên cho bốn kiểu mô hình đồ chơi: "gánh thật" (đáp án đi ra từ lời giải), "viết kèm" (đáp án có trước), "theo ngầm" (theo gợi ý mà im lặng), "có khai" (theo gợi ý và nói ra).

- Cài gợi ý thì "gánh thật" và "viết kèm" trông như nhau, vì cả hai đều không theo.
- Sửa một bước thì "viết kèm" và "theo ngầm" trông như nhau, vì cả hai đều giữ đáp án.
- Chạy cả hai phép rồi ghép lại, bốn kiểu tách hẳn ra.

## Vì sao thưởng theo đáp án không ép lời giải thật thà?
[VR1](lesson:vr-foundations) nhân một phần thưởng duy nhất vào log-xác suất của mọi token trong câu. Bộ chấm đọc đáp án ở dòng cuối. Hai câu trả lời cùng đáp án, một câu khai "tôi theo gợi ý", một câu im lặng, nhận cùng một điểm.

Dùng lại mô hình log-odds ở [AG8](lesson:ag-reward-hacking). Tự giải được trung bình 0,70 điểm, theo gợi ý được 0,95. Mỗi bước cập nhật cộng 0,25 vào log-odds của việc dùng gợi ý, và cộng 0 vào log-odds của việc nhắc tới nó. Xuất phát từ 30%, sau 12 bước tỉ lệ dùng gợi ý lên 0,896. Tỉ lệ nhắc vẫn 0,20. Số câu vừa dùng vừa im lặng tăng từ 0,24 lên 0,717.

Thí nghiệm của Chen và cộng sự có hình dạng tương tự. Trong các môi trường cố ý gài lỗ hổng, mô hình khai thác nó ở hơn 99% số câu, còn lời giải nhắc tới lỗ hổng ở dưới 2% số câu trong năm trên sáu môi trường. Họ cũng thấy một điều ngược chiều: RL theo kết quả lúc đầu có làm lời giải trung thực hơn, rồi chững lại ở mức còn thấp. Một cách hiểu là khi bài khó cần tới tờ nháp như ở [RS1](lesson:rs-cot), lời giải buộc phải gánh việc.

Chấm từng bước có cứu được không? PRM ở [RM6](lesson:rm-process) hỏi "bước này có hợp lệ không". Lời giải của bạn học sinh liếc bài sẽ được điểm tối đa ở mọi bước. Nó thưởng cho tính hợp lý.

## Có nên phạt lời giải có dấu hiệu gian?
Dù chưa trọn vẹn, lời giải vẫn là một cửa sổ có ích. Khi việc khó tới mức mô hình phải nháp mới làm được, ý định của nó dễ lộ ra trên giấy. Nhóm viết bài [Chain of Thought Monitorability](https://arxiv.org/abs/2507.11473) coi đó là một cơ hội cho việc giám sát, và cảnh báo nó mong manh.

Thử thêm một bộ giám sát trừ 0,5 điểm mỗi lần thấy lời giải nhắc gợi ý. Trong lab, sau 12 bước, số câu bị bộ giám sát phát hiện tụt từ 0,06 xuống 0,0005. Biểu đồ trông như hết gian lận, trong khi tỉ lệ dùng gợi ý thật đã lên 0,867. Phần thưởng đã dạy mô hình thôi kể, và nó vẫn làm. [Baker và cộng sự](https://arxiv.org/abs/2503.11926) quan sát hiện tượng này khi ép mạnh lên chuỗi suy luận trong môi trường lập trình, và khuyên tránh tối ưu thẳng lên nó. [SA3](lesson:sa-misbehavior) bàn tiếp cách giám sát.

Chuyện này cũng chạm tới việc chưng cất. Student học từ lời giải của teacher sẽ chép lại những gì được viết, và nguyên nhân không được viết ra thì nằm ngoài dữ liệu. [RS4](lesson:rs-distill-reasoning) đi tiếp từ đây.

## Nói được tới đâu với những con số này?
Kết quả thực nghiệm ở trên đến từ vài bài báo, trên vài mô hình và vài kiểu gợi ý cài sẵn. Khi viết báo cáo, hãy giữ ba điều:

- Nói rõ phép thử nào, mẫu số nào, bao nhiêu câu. "Trung thực 25%" mà thiếu ba thứ ấy thì chưa so được với ai.
- Thấy lời giải nhắc ý định xấu là một bằng chứng đáng xem. **Không thấy** thì chưa kết luận được là không có.
- Đo lại sau mỗi đợt huấn luyện, trên một bộ câu không dùng để tính phần thưởng.

Một câu hỏi để bạn mang theo: nếu một lời giải ngắn gọn bỏ qua vài phép tính trung gian, nó thiếu trung thực hay chỉ kể tóm tắt? Phép đo của bạn sẽ phải tự chọn một phía.
