@lesson hf-data | HF1 | Dữ liệu RLHF: Rubric, Ranking, Bất đồng & Preference Aggregation
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.h3.p.reflist.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Dữ liệu cho RLHF: hỏi người chấm thế nào, đọc nhãn ra sao
@short
Dữ liệu sở thích và người chấm
@lede
Trước khi mô hình học được điều con người thích, phải có ai đó ngồi so từng cặp câu trả lời. Người ấy là ai, được thấy gì, và một cú bấm "A hay hơn" thật ra cho ta biết điều gì?
@studio
- Một bạn nói: "Câu được chọn là câu đúng, và càng nhiều người đồng ý thì nhãn càng đáng tin." Hãy dùng một ví dụ cả hai câu đều sai để sửa giúp bạn ấy.
- Tự tính lại tỉ lệ thích $0{,}55$ và $0{,}34$ khi đổi tỉ lệ hai nhóm người chấm, rồi trọng số của mỗi prompt khi gộp cặp từ các bảng xếp hạng.
- Viết một mẫu bản ghi, một rubric ngắn và quy tắc chia tập theo họ đề. Kèm theo: cặp nào được chọn để chấm, và bao nhiêu nhãn hòa, bỏ qua hay thiếu?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Reward model và policy ở các bài sau đều học từ những cú bấm của người chấm. Nếu câu hỏi đặt sai, người chấm thiếu thông tin hoặc cặp câu được chọn lệch, thuật toán giỏi tới mấy cũng học theo cái sai ấy. Bài này giúp bạn đọc được một nhãn thật sự nói gì trước khi đem nó đi huấn luyện.
.learn
- Phân biệt các loại phản hồi, và phân biệt "hơn câu kia" với "đạt yêu cầu".
- Tính trọng số của từng prompt và tỉ lệ thích khi trộn nhiều nhóm người chấm.
- Nhận ra khi nào cách chọn cặp hoặc nhãn bị thiếu làm lệch dữ liệu.
- Thiết kế bản ghi, rubric và cách chia tập để lần ngược được về nguồn.
.pre B4 và SF2 về dữ liệu có giám sát; F1 và PB1 về xác suất có điều kiện và importance weight; B6 về reward model, nơi các nhãn này sẽ được dùng.
.next HF2, RM2 và RM3 về cách biến nhãn thành mô hình xác suất, về bất đồng và về chọn cặp; HF6 về nhãn do AI chấm; HF7 về cách đánh giá.
[[/]]

## HF1.1 | Bắt đầu từ câu hỏi: ta muốn mô hình tốt lên ở chỗ nào?

RLHF bắt đầu trước khi có reward model, ở lúc ta quyết định muốn cải thiện hành vi nào, cho ai, với loại câu hỏi nào. Một công thức quen thuộc có ba bước: thu câu trả lời mẫu để huấn luyện SFT, thu các so sánh để học reward model, rồi tối ưu policy theo reward đó. Dữ liệu ở mỗi bước nói một điều khác: câu mẫu cho biết *nên viết thế này*, so sánh cho biết *câu này hơn câu kia*, còn điểm reward là con số do mô hình *đoán ra*. Gọi chung tất cả là "nhãn của con người" thì sẽ rối ngay.

Giả sử ta làm trợ lý giảng bài cho người mới. Câu trả lời đúng nhưng đầy ký hiệu chưa giải thích thì khó dùng. Câu rất dễ đọc nhưng tính sai thì còn tệ hơn. Người chấm cần được biết trước nên cân nhắc ra sao, và bản hướng dẫn đó gọi là **rubric**: đúng tới đâu, dễ hiểu tới đâu, có đúng trọng tâm không, thiếu thông tin thì làm gì. Rubric là lựa chọn của người thiết kế, không tự mọc ra từ ý kiến số đông. Bài báo InstructGPT mô tả khá kỹ cách tuyển và hướng dẫn người chấm, cho nhóm người và loại câu hỏi của riêng họ.

[[5 anim]]
% scene=btpair id=anim-hf-data-1
.lens Xem mỗi phán đoán của người chấm như một trận đấu giữa hai câu trả lời, và để ý điểm thay đổi sau từng trận.
[[/]]

[[6 conceptlab]]
% model=bradley id=hf-data-lab-1
.lens Cộng cùng một số vào điểm của cả hai câu: xác suất thắng không đổi. Vậy các so sánh chỉ cho biết khoảng cách, không cho biết điểm gốc. Ví dụ này chỉ có một cặp, chưa mô tả ý kiến của cả một nhóm người.
[[/]]

## HF1.2 | Một bản ghi cần chứa những gì?

Sáu tháng sau, có người hỏi vì sao một nhãn trông rất lạ. Bạn chỉ trả lời được nếu hôm nay đã lưu đủ. Tối thiểu cần prompt hoặc cả hội thoại, hai câu trả lời, câu nào hiện trước, lựa chọn, và phiên bản rubric. Nên lưu thêm mô hình và cách lấy mẫu đã sinh ra mỗi câu, nhóm đề, và nhãn chất lượng nếu có.

Với hội thoại nhiều lượt, người chấm phải thấy đủ phần trước để hiểu ý người dùng. Hai câu trả lời lấy từ hai hội thoại khác nhau không thể đem so như cùng một câu hỏi $x$. Thông tin nhạy cảm không cần cho việc chấm thì bỏ ra, và giới hạn người được xem.

Về các nút bấm, hãy cân nhắc bốn lựa chọn: A tốt hơn, B tốt hơn, ngang nhau, và không đánh giá được. Hai nút cuối rất khác nhau. "Ngang nhau" là một nhận định, còn "không đánh giá được" nghĩa là người chấm thiếu thông tin hoặc thiếu chuyên môn.

Còn khi cả hai câu đều sai, người chấm vẫn có thể chọn câu ít sai hơn. Vì thế "được chọn" chưa có nghĩa là đúng, và "bị loại" cũng chưa có nghĩa là sai hết. Muốn biết câu nào đạt chuẩn thì phải hỏi thêm một nhãn riêng (HF1.12).

## HF1.3 | Bốn câu xếp hạng, sáu cặp, một ý kiến

Thay vì so từng cặp, ta có thể nhờ người chấm xếp hạng bốn câu một lượt. Từ thứ tự đó suy ra được $C(4,2)=6$ cặp: câu đầu bảng hơn ba câu kia, câu thứ hai hơn hai câu, câu thứ ba hơn một. Nghe như được sáu nhãn với giá một, nhưng sáu cặp này không độc lập: cùng một prompt, cùng một người, cùng một lần suy nghĩ.

Chuyện này ảnh hưởng thẳng tới trọng số, giống hệt chuyện một phiếu cho mỗi token hay mỗi câu ở SF3. Prompt thứ nhất có bảng xếp hạng bốn câu nên cho sáu cặp, prompt thứ hai chỉ có một cặp. Lấy trung bình loss trên cả bảy cặp, prompt thứ nhất chiếm $6/7$. Lấy trung bình trong từng prompt trước, mỗi prompt chiếm $1/2$. Bạn phải chọn theo điều mình muốn mô hình học.

Có một cái bẫy đi kèm. Nếu bạn chia ngẫu nhiên bảy cặp đó thành tập huấn luyện và tập kiểm tra, các câu trả lời của cùng một prompt rơi vào cả hai phía, và điểm kiểm tra sẽ đẹp hơn thực tế. Hãy chia theo prompt hoặc theo họ đề **trước**, rồi mới tạo cặp.

## HF1.4 | Hai người chấm khác nhau: ai sai?

Thêm người chấm thứ hai là có bất đồng, và có thể không ai sai. Hai người có thể hiểu rubric theo hai cách, thiếu những kiến thức khác nhau, hoặc có những ưu tiên đều hợp lý: người thích ngắn gọn, người thích giải thích kỹ. Cho chấm lặp vài cặp, chuẩn bị vài ví dụ mẫu để thống nhất cách hiểu, và đọc lý do bất đồng sẽ giúp bạn phân biệt. Xóa ý kiến thiểu số để con số đồng thuận đẹp lên thì chỉ giấu vấn đề đi. Đồng thuận cao cũng chưa có nghĩa là đúng: một nhóm không chuyên có thể rất nhất trí về một lời giải sai.

Lạ hơn nữa, từng người nhất quán mà cả nhóm vẫn mâu thuẫn. Thử với ba người:

- Người 1: $A\succ B\succ C$
- Người 2: $B\succ C\succ A$
- Người 3: $C\succ A\succ B$

Đếm phiếu từng cặp: $A$ thắng $B$ (người 1 và 3), $B$ thắng $C$ (người 1 và 2), $C$ thắng $A$ (người 2 và 3). Cả ba kết quả đều là 2 phiếu trên 3, và chúng tạo thành một vòng tròn. Nếu mỗi câu chỉ có một điểm số, ta sẽ cần $r_A>r_B>r_C>r_A$, một điều không thể.

Giới hạn nằm ở mô hình một điểm số, người chấm không hề vô lý. Khi gặp vòng tròn, hãy xem riêng từng nhóm người hoặc từng tiêu chí, hoặc báo cáo sự không chắc chắn, thay vì ép ra một thứ tự.

## HF1.5 | Khi giao diện lén trả lời thay người chấm

Giả sử câu của mô hình mới luôn hiện bên trái, và nhiều người có thói quen bấm bên trái khi phân vân. Dữ liệu sẽ nói mô hình mới tốt hơn, dù chưa chắc. Cách phòng là giấu tên mô hình khi có thể, xáo vị trí A và B, giữ cùng ngữ cảnh, và ghi lại phiên bản giao diện.

Độ dài là một lối tắt khác. Nếu một nguồn luôn viết dài hơn, reward model có thể học rằng "dài là tốt". Muốn tách ảnh hưởng ấy, hãy đổi đúng một thứ như ở W6.10: làm các cặp có nội dung tương đương nhưng dài ngắn khác nhau, hoặc xem kết quả theo từng mức độ dài.

Lối tắt khó thấy nhất là sự dễ chịu. "Đúng", "thuyết phục" và "đồng ý với người hỏi" là ba chuyện khác nhau, mà một câu trả lời hùa theo hiểu lầm của người hỏi thường rất dễ được thích. Rubric nên tách ba điều này và có sẵn những ca đòi hỏi phải sửa hiểu nhầm, hỏi lại hoặc thừa nhận không chắc. Mỗi khi đổi rubric, ghi lại mốc đổi và đừng gộp nhãn cũ với nhãn mới, vì câu hỏi đã khác.

## HF1.6 | Tiền có hạn, nên chấm cặp nào?

Mỗi nhãn tốn tiền và thời gian của một con người, nên chọn cặp nào đem chấm cũng là một quyết định. Có hai cách chọn, phục vụ hai mục đích. Lấy ngẫu nhiên từ câu hỏi thật của người dùng giúp ta **ước lượng** chất lượng khi vận hành. Chọn những cặp mà các reward model đang cãi nhau giúp mô hình **học** nhanh hơn trên mỗi nhãn. Cách thứ hai dồn vào các ca khó và lạ, nên độ chính xác trên đó không đại diện cho lúc vận hành. Lời khuyên thực tế là luôn để riêng một tập kiểm tra lấy theo câu hỏi thật, và ghi lại quy tắc chọn cùng xác suất chọn nếu sau này bạn muốn cân lại trọng số.

Trong RLHF nhiều vòng, policy mới viết khác policy cũ, nên các cặp cần chấm cũng thay đổi. Thu thêm so sánh từ policy hiện tại có thể lấp chỗ trống, nhưng tốn thêm chi phí, và mô hình ngày càng quen chiều theo đúng một rubric. Hãy so với phương án khác ở cùng ngân sách, giữ tập kiểm tra ngoài vòng chọn dữ liệu, và báo cáo riêng số người chấm, số prompt, số bảng xếp hạng và số cặp. Bốn con số ấy không thay nhau được.

## HF1.7 | Tự tay làm một bộ dữ liệu nhỏ

Đến đây bạn đã đủ để tự thiết kế. Hãy viết một rubric ngắn cho trợ lý học tập, một mẫu bản ghi có nút hòa và nút bỏ qua, cùng cách chia tập theo họ đề. Rồi thử phá nó bằng ba trường hợp: một cặp mà câu được chọn vẫn sai, một bất đồng hợp lý, và một bảng xếp hạng sinh ra nhiều cặp phụ thuộc nhau.

Đoạn mã dưới đây tính lại số cặp, trọng số prompt và vòng tròn ba người bằng dữ liệu tự đặt. Sang [HF2](lesson:hf-reward), ta sẽ biến những quan sát này thành một mô hình xác suất với giả định viết ra rõ ràng.

[[24 code]]
.title HF1 · Đếm cặp, cân trọng số, tìm vòng tròn
.prompt Trước khi mở mã, hãy tự liệt kê sáu cặp của bảng xếp hạng $A,B,C,D$, tính trọng số hai prompt theo hai cách, và đếm phiếu cho từng cặp trong ví dụ ba người. Sau đó đổi thứ tự của người 3 và xem vòng tròn còn không.
.explain Tính theo cặp, hai prompt có trọng số $6/7\approx0{,}857$ và $1/7\approx0{,}143$; tính theo prompt thì mỗi bên $0{,}5$. Ba lần đếm phiếu đều ra 2 thắng 1, đúng như vòng tròn trong bài. Các bảng xếp hạng này do bài đặt ra, không phải ý kiến của người chấm thật.
[[/]]

## HF1.8 | Học cùng video của Nathan Lambert

Nathan Lambert có một bài giảng riêng về dữ liệu sở thích. Trước khi xem, hãy thử trả lời: nếu những người chấm rất đồng thuận với nhau, ta đã chắc chắn đo đúng chất lượng mình cần chưa? Xem xong, quay lại sửa câu trả lời của bạn.

[[27 reflist]]
[[/]]

Khi xem, hãy để ý dữ liệu sở thích đến từ đâu, ai chấm, và rubric được viết ra sao. Từ đó bạn có thể đi tiếp theo điều mình đang thắc mắc:

- **Một cặp được đưa vào mô hình thế nào?** [DP3](lesson:dpo-contracts) theo một cặp qua tách token, mặt nạ và cắt ngắn. [DP5](lesson:dpo-noise-evaluation) bàn về cặp được chấm lặp và giả định khi nhãn có nhiễu.
- **Chỉ có nhãn "tốt" hoặc "không tốt" thì sao?** [KT1](lesson:kto-objective) giải thích vì sao thắng hay thua một cặp chưa tương đương đáng mong muốn hay không. [KT2](lesson:kto-reference) nói về thiên lệch khi chọn mẫu và trọng số từng lớp.
- **Có bảng xếp hạng, có hòa, có nhiều tiêu chí thì sao?** [RM2](lesson:rm-observations) viết mô hình xác suất cho cả bảng xếp hạng và cho nhãn hòa. [RM3](lesson:rm-uncertainty) tách việc chọn cặp để học khỏi việc kiểm tra. [RM5](lesson:rm-multiobjective) xử lý nhiều tiêu chí và nhiều nhóm sở thích.

## HF1.9 | Lỗi nằm ở khâu nào trong bốn khâu?

Policy sau RLHF trả lời tệ. Phản xạ đầu tiên thường là "PPO chưa hội tụ". Hãy đi ngược chuỗi trước đã. Sản phẩm có một **mục tiêu**. **Người chấm** chỉ thấy một phần tình huống và hiểu mục tiêu ấy qua rubric. Cú bấm của họ thành **nhãn**, reward model học đoán nhãn, và **policy** tối ưu theo điều reward model đoán.

Mỗi lần chuyển tay đều có thể đánh rơi điều gì đó. Rubric quên nhắc tính đúng đắn. Người chấm không có tài liệu để kiểm. Reward model học lối tắt. Optimizer tìm ra kiểu câu trả lời chưa ai từng chấm. Người chấm đồng thuận cao chỉ cho biết một khâu ổn định, chưa cho biết cả chuỗi đo đúng điều ta cần.

Phản hồi cũng có nhiều dạng: câu mẫu, so cặp, chấm điểm, nhận xét, bản sửa, nhãn cho từng bước. Mỗi dạng mang thông tin khác nhau. Lời nhận xét "sai ở phép chia" chưa phải là xác suất câu này hơn câu kia, và một lời giải ra đáp số đúng chưa cho biết từng bước đều đúng. [RM2](lesson:rm-observations) và [RM6](lesson:rm-process) sẽ mô hình hóa từng loại. Việc của ta ở đây là ghi rõ loại phản hồi từ bản ghi tới báo cáo, đừng ép mọi thứ thành cặp thắng thua rồi đánh mất ý nghĩa ban đầu.

## HF1.10 | Tập đã chấm không giống câu hỏi của người dùng

Mọi thứ ở các mục trên gói được vào một ký hiệu. Nhãn $z$ phụ thuộc prompt $x$, hai câu trả lời $y_A,y_B$, người chấm $u$, và cách trình bày $c$, viết là $P(z\mid x,y_A,y_B,u,c)$. Trước đó còn có việc prompt được lấy từ đâu, $d(x)$, và câu trả lời do mô hình nào sinh ra, $g(y_A,y_B\mid x)$. Đổi policy thì câu trả lời đổi dù prompt vẫn vậy. Đổi nhóm người chấm thì nhãn có thể đổi mà không ai bấm nhầm.

Ta thử với số. Người dùng hỏi câu dễ và câu khó ngang nhau, nhưng tập đem chấm có 90% câu dễ và 10% câu khó. Độ chính xác trung bình trên tập này không phải độ chính xác khi vận hành. Nếu biết xác suất chọn, ta cân lại bằng importance weight ở F1.6, tức tỉ lệ ta muốn chia cho tỉ lệ đã lấy: câu dễ nhân $0{,}5/0{,}9\approx0{,}56$, câu khó nhân $0{,}5/0{,}1=5$.

:::slow Nhân như thế rồi thì được gì?
Chấm 100 câu: 90 câu dễ, đúng 81; 10 câu khó, đúng 5. Điểm thô là $86/100=0{,}86$. Người dùng hỏi hai loại ngang nhau, nên điểm thật là trung bình của $0{,}9$ và $0{,}5$, tức $0{,}7$. Nhân trọng số: $81\times\frac{5}{9}=45$ và $5\times5=25$, cộng lại $70$, chia 100 được đúng $0{,}7$.
:::

Cách chữa ấy có hai giới hạn. Thứ nhất, nó cần việc chọn chỉ dựa vào nội dung cặp câu. Nếu ta giữ hay bỏ một cặp tùy vào kết quả chấm, hoặc bỏ hết những lần người chấm chọn "không đánh giá được", thì chính các nhãn còn lại đã lệch, trọng số không sửa được. Thứ hai, nhóm có xác suất chọn bằng 0 thì không có gì để nhân. Đây lại là chỗ dữ liệu im lặng ở O1.

## HF1.11 | Tỉ lệ $0{,}5$ có thể kể hai câu chuyện

Câu $A$ được chọn đúng một nửa số lần. Có thể mỗi người đều phân vân và bấm gần như tung đồng xu. Cũng có thể một nửa số người luôn thích $A$, nửa kia luôn thích $B$. Con số giống hệt nhau, cách xử lý thì ngược nhau: trường hợp đầu cần làm rõ rubric hoặc cung cấp thêm thông tin, trường hợp sau cần giữ riêng từng nhóm. Muốn phân biệt, phải cho cùng một người chấm lặp lại, và ghép các lần chấm của họ bằng mã ẩn danh, không cần danh tính.

Khi có hai nhóm, tỉ lệ trộn trở thành một phần của kết quả. Nhóm $U$ thích $A$ với xác suất $0{,}9$, nhóm $V$ với xác suất $0{,}2$:

- Trộn 50/50: $0{,}5\times0{,}9+0{,}5\times0{,}2=0{,}55$. Đa số thích $A$.
- Trộn 20/80: $0{,}2\times0{,}9+0{,}8\times0{,}2=0{,}34$. Đa số thích $B$.

Không ai đổi ý, chỉ có tỉ lệ người được mời đổi. Thu thêm một triệu nhãn cũng không cho ra "sở thích chung của loài người", vì câu hỏi "chung của ai" vẫn chưa được trả lời. Phân công ngẫu nhiên giúp loại bớt ảnh hưởng của cách trình bày, còn chọn phục vụ nhóm người nào là việc của người thiết kế.

:::far Hai câu chuyện, một phương sai
Ghi $1$ khi $A$ được chọn, $0$ khi không. Tỉ lệ $0{,}5$ luôn cho phương sai $0{,}25$. PB2.3 tách nó thành hai phần: dao động trong mỗi người, và chênh lệch giữa họ. Ai cũng tung xu thì là $0{,}25+0$. Hai phe cố định thì là $0+0{,}25$. Chấm lặp chính là cách đo riêng phần thứ nhất.
:::

## HF1.12 | Hơn câu kia chưa chắc đã đạt

Câu $A$ sai một phép tính. Câu $B$ sai cả hướng lập luận. Người chấm chọn $A$, và chọn thế là đúng. Nhưng nếu bạn lấy $A$ làm câu mẫu để dạy mô hình, bạn đang dạy một phép tính sai. Vì vậy, với những nhiệm vụ cần **mức sàn chất lượng**, hãy lưu hai loại nhãn: câu nào hơn, và từng câu có đạt không. Cũng đừng đổi "cả hai đều kém" thành hòa, vì người chấm vẫn có thể thấy câu này đỡ hơn câu kia.

Mức sàn càng cần thiết khi người chấm không kiểm được sự thật. Không có tài liệu gốc trong tay, họ dễ chọn bản tóm tắt trôi chảy mà bỏ sót chi tiết quan trọng. Hãy ghi người chấm được cung cấp tài liệu gì, và phải làm gì khi không xác minh được. Đáp án tham khảo cũng có thể sai, và thường không phải là cách trả lời duy nhất đúng. Khi dùng câu hỏi mẫu để kiểm tra người chấm, đừng loại những lập luận đúng chỉ vì viết theo phong cách khác.

## HF1.13 | Truy được nguồn gốc của từng câu

Chia tập theo prompt như HF1.3 dặn vẫn chưa chắc hết rò rỉ. Hai prompt có thể là hai cách diễn đạt của cùng một bài toán, hoặc nhiều bản sửa của cùng một câu trả lời gốc rơi vào hai phía. Hãy lưu mã họ đề, mã câu gốc, phiên bản mô hình sinh, các bước biến đổi và đợt chấm, rồi chia theo đơn vị lớn nhất cần tách. Cũng nhớ rằng "A" trên màn hình chỉ là vị trí. Trước khi gộp phiếu, phải đổi nó về mã cố định của câu trả lời.

Trong báo cáo, hãy đếm ở ba tầng: bao nhiêu prompt và họ đề được hỏi, bao nhiêu nhóm câu trả lời được sinh, bao nhiêu lượt chấm thật sự nhận được. Kèm theo số lần hòa, bỏ qua, không hợp lệ, thiếu, và lý do. Chấm lặp giúp biết người chấm ổn định tới đâu, nhưng không làm tăng số prompt độc lập.
[[47 code]]
.title HF1 · Tính tay: trộn nhóm và cân lại trọng số
.prompt Trước khi đọc mã, hãy tính tỉ lệ thích $A$ khi trộn hai nhóm theo 50/50 và 20/80, rồi hệ số cân lại cho câu dễ và câu khó ở HF1.10. Thử thêm: tỉ lệ trộn nào làm $A$ và $B$ hòa nhau?
.explain Kết quả là $0{,}55$ và $0{,}34$; hệ số khoảng $0{,}56$ và $5$. Hệ số 5 nghĩa là mỗi nhãn câu khó phải đại diện cho nhiều câu hỏi thật, nên ước lượng sẽ dao động mạnh. Các xác suất ở đây do bài đặt ra. Và cân lại trọng số chỉ sửa tỉ lệ câu hỏi, không sửa được nhãn sai.
[[/]]

[[48 summary]]
.items
- Nhãn sở thích cho biết một nhóm người, trong một cách hỏi cụ thể, thấy câu nào hơn. Nó không chứng nhận câu đó đúng.
- Prompt, câu trả lời và người chấm được chọn ra sao đều in dấu lên dữ liệu. Có thể cân lại trọng số, nhưng không thể cân ra thông tin ở nơi chưa thu nhãn nào.
- Cùng một tỉ lệ $0{,}5$ có thể là do từng người phân vân, hoặc do hai nhóm ổn định thích ngược nhau.
- Hãy chia tập theo họ đề và câu gốc, và báo cáo cả số nhãn hòa, bỏ qua, không hợp lệ và thiếu.
[[/]]

[[49 reflist]]
[[/]]

[[50 quiz]]
.qs
Q: Một người xếp hạng 4 câu trả lời, không có hòa. Ta có được gì?
A) 4 cặp, phụ thuộc lẫn nhau
*B) 6 cặp, phụ thuộc lẫn nhau
C) 6 cặp, coi như sáu ý kiến riêng
D) 12 cặp, phụ thuộc lẫn nhau
>A) 4 là số câu trả lời. Đếm cặp thì $A$ ghép với ba câu kia, $B$ ghép thêm hai câu, $C$ thêm một câu, cộng lại là 6.
>C) Số cặp đúng rồi. Nhưng cả sáu cặp sinh ra từ một lần xếp hạng của một người, nên đó chỉ là một ý kiến kể lại sáu lần.
>D) $4\times3=12$ đếm cả $A$ so với $B$ lẫn $B$ so với $A$. Đó là cùng một phép so, nên phải chia đôi.
E: $C(4,2)=6$. Cả sáu cặp đến từ cùng một prompt, một người và một lần suy nghĩ, nên không thể tính như sáu ý kiến riêng. Ra 12 là đếm mỗi cặp hai lần, theo hai chiều; ra 4 là đếm số câu chứ không đếm số cặp.
S: HF1.3

Q: Một người chấm chọn $A$ trong cặp $A$, $B$. Chỉ từ cú bấm ấy, ta biết được gì?
A) $A$ đúng, còn $B$ có ít nhất một lỗi
B) $A$ đạt chuẩn, còn $B$ thì chưa rõ
*C) $A$ được thấy là hơn $B$, có thể cả hai đều sai
D) $A$ được phần lớn người chấm thích hơn $B$
>A) Người chấm chỉ trả lời "câu nào hơn", không ai hỏi họ câu nào đúng. Hai câu cùng sai vẫn phải có một câu được bấm.
>B) "Đạt chuẩn" cần một mốc cố định, còn cú bấm này chỉ so $A$ với $B$. Gặp một câu $B$ tệ hơn nữa thì câu nào cũng thắng.
>D) Bạn mới có một cú bấm của một người. Muốn nói về số đông thì phải hỏi thêm nhiều người khác.
E: Nhãn so sánh chỉ nói về vị trí tương đối, trong mắt một người, ở một lần chấm. Khi cả hai câu đều sai, người ta vẫn chọn câu ít sai hơn. Muốn biết câu nào đạt chuẩn, phải hỏi thêm một nhãn riêng.
S: HF1.2

Q: Ba người chấm, ai cũng xếp hạng nhất quán. Biểu quyết đa số từng cặp có thể ra $A$ thắng $B$, $B$ thắng $C$, $C$ thắng $A$ không?
*A) Có, vì đa số ở mỗi cặp có thể là những người khác nhau
B) Không, vì ai cũng nhất quán thì đa số cũng phải nhất quán
C) Có, nhưng chỉ khi ít nhất một người đã bấm nhầm
D) Không, vì luôn có một bộ điểm khớp với cả ba kết quả
>B) Nghe rất hợp lý, nhưng đa số ở mỗi cặp là một nhóm khác nhau. Người 1 và 3 quyết định cặp này, người 1 và 2 quyết định cặp kia.
>C) Thử ba thứ hạng $ABC$, $BCA$, $CAB$: ai cũng nhất quán, không ai bấm nhầm, mà đếm phiếu vẫn ra vòng tròn.
>D) Khớp cả ba kết quả thì cần $r_A>r_B>r_C>r_A$, tức $r_A$ lớn hơn chính nó. Không bộ điểm nào làm được.
E: Trong ví dụ của bài, người 1 và 3 cho $A$ thắng $B$, người 1 và 2 cho $B$ thắng $C$, người 2 và 3 cho $C$ thắng $A$. Không ai bấm nhầm, và từng người đều nhất quán. Khi đó không có bộ điểm nào khớp cả ba kết quả, vì sẽ cần $r_A>r_B>r_C>r_A$.
S: HF1.4

Q: Người chấm không đủ chuyên môn để đánh giá một cặp. Nên ghi nhãn thế nào?
A) Ghi là hòa, vì họ không thấy câu nào hơn câu nào
B) Ghi một câu chọn ngẫu nhiên, để nhiễu tự bù trừ
C) Bỏ cặp ấy khỏi dữ liệu, không cần ghi lại gì
*D) Ghi riêng là không đánh giá được, tách khỏi hòa
>A) "Không thấy câu nào hơn" có thể vì hai câu ngang nhau, cũng có thể vì họ không đọc hiểu nổi. Bấm hòa là khẳng định điều thứ nhất.
>B) Nhãn bừa đẩy tỉ lệ thắng về một nửa, nó không tự bù trừ. Reward model sẽ học từ một ý kiến chưa ai từng có.
>C) Bỏ cặp ấy khỏi lúc huấn luyện thì được, còn không ghi lại thì mất dấu. Những cặp khó sẽ biến mất mà không ai biết.
E: Hòa là một nhận định rằng hai câu ngang nhau, còn ở đây chưa có nhận định nào. Gộp hai thứ, hay chọn bừa một câu, đều tạo ra thông tin không có thật. Lặng lẽ bỏ đi thì các nhãn còn lại có thể lệch mà không ai biết.
S: HF1.2

Q: Nhóm $U$ thích $A$ với xác suất $0{,}9$, nhóm $V$ với xác suất $0{,}2$. Tỉ lệ trộn $U$ và $V$ chuyển từ 50/50 sang 20/80. Tỉ lệ thích $A$ đang là $0{,}55$ sẽ thành bao nhiêu?
*A) $0{,}34$
B) $0{,}55$
C) $0{,}76$
D) $0{,}18$
>B) Từng người không đổi ý, nhưng số người được hỏi ở mỗi nhóm đã đổi. Nhóm $V$ ít thích $A$ giờ chiếm 80%, nên tỉ lệ phải giảm.
>C) $0{,}8\times0{,}9+0{,}2\times0{,}2=0{,}76$: bạn đã gán 80% cho nhóm $U$. Đề nói $U$ còn 20%.
>D) $0{,}2\times0{,}9=0{,}18$ mới là phần của nhóm $U$. Nhóm $V$ cũng có người thích $A$, góp thêm $0{,}8\times0{,}2=0{,}16$.
E: $0{,}2\times0{,}9+0{,}8\times0{,}2=0{,}34$. Không ai đổi ý, nhưng nhóm được hỏi nhiều hơn thì tiếng nói nặng hơn, nên con số không đứng yên ở $0{,}55$. Ra $0{,}76$ là gán nhầm 80% cho nhóm $U$, còn $0{,}18$ là quên mất phần của nhóm $V$.
S: HF1.11

Q: Ta cố ý chấm nhiều cặp khó hơn lúc vận hành, và khi chọn chỉ nhìn nội dung của cặp. Điều gì thay đổi?
A) Xác suất nhãn của từng cặp đổi, tỉ lệ các loại cặp thì không
B) Cả xác suất nhãn của từng cặp lẫn tỉ lệ các loại cặp đều đổi
C) Không gì đổi, nên độ chính xác đo được dùng luôn cho vận hành
*D) Tỉ lệ các loại cặp đổi, xác suất nhãn của từng cặp thì không
>A) Bạn đã đổi chỗ hai vế. Việc chọn cặp không nhìn vào kết quả, nên với một cặp cho trước, người chấm vẫn bấm như cũ.
>B) Vế sau đúng. Vế đầu chỉ xảy ra khi việc giữ hay bỏ một cặp tùy vào nhãn của nó, còn ở đây ta chỉ nhìn nội dung.
>C) Tập chấm có nhiều cặp khó hơn đời thật, nên trung bình trên đó nghiêng về phía khó. Phải cân lại trọng số rồi mới nói về vận hành.
E: Việc chọn không nhìn vào kết quả chấm, nên với một cặp cho trước, người chấm vẫn bấm như cũ. Nhưng trung bình trên cả tập nghiêng về phía cặp khó, nên phải cân lại mới nói được về lúc vận hành. Loại cặp chưa từng được chọn thì có cân cũng không cứu được.
S: HF1.10

Q: Câu $A$ được chọn đúng $0{,}5$ số lần. Bạn muốn biết từng người đang phân vân, hay có hai nhóm thích ngược nhau. Nên làm gì?
A) Mời thêm nhiều người mới, mỗi người chấm một lần
B) Không cần gì, vì $0{,}5$ nghĩa là ai cũng phân vân
*C) Cho cùng người chấm lặp lại, ghép theo mã ẩn danh
D) Chấm thêm nhiều cặp khác, rồi lấy tỉ lệ trung bình
>A) Mỗi người chỉ chấm một lần thì bạn không biết lần sau họ có đổi ý không. Bạn chỉ biết chắc hơn rằng tỉ lệ chung là $0{,}5$.
>B) Một nửa số người luôn chọn $A$, nửa kia luôn chọn $B$ cũng ra đúng $0{,}5$. Khi ấy chẳng ai phân vân cả.
>D) Trung bình trên nhiều cặp lại trộn mọi người vào một con số. Cái bạn cần xem là từng người có lặp lại lựa chọn của mình không.
E: Nếu từng người phân vân, các lần chấm lặp của họ sẽ lúc $A$ lúc $B$. Nếu có hai nhóm ổn định, mỗi người lặp lại đúng lựa chọn cũ. Thêm người mới chấm một lần chỉ làm con số $0{,}5$ chắc hơn, không tách được hai câu chuyện.
S: HF1.11

Q: $A$ sai một phép tính, $B$ sai cả hướng lập luận, và người chấm chọn $A$. Nên dùng kết quả này thế nào?
A) Lấy $A$ làm câu mẫu, vì người chấm đã chọn nó
*B) Giữ nhãn so sánh, nhưng đừng lấy $A$ làm câu mẫu
C) Đổi nhãn thành hòa, vì cả hai câu đều sai
D) Lấy $A$ làm câu mẫu, nếu nhiều người cùng chọn nó
>A) Được chọn nghĩa là hơn $B$, mà $B$ sai cả hướng lập luận. Lấy $A$ làm câu mẫu là dạy mô hình chép lại phép tính sai.
>C) Người chấm thấy $A$ đỡ hơn và họ có lý. Đổi thành hòa là xóa mất một thông tin đúng.
>D) Thêm người đồng ý chỉ làm chắc hơn điều "$A$ hơn $B$". Phép tính sai thì có bao nhiêu phiếu vẫn sai.
E: Nhãn "$A$ hơn $B$" vẫn đúng và giúp mô hình học thứ tự. Còn lấy $A$ làm câu mẫu là dạy một phép tính sai, dù bao nhiêu người chọn nó đi nữa. Đổi thành hòa cũng không ổn, vì người chấm thật sự thấy $A$ đỡ hơn. Hãy lưu thêm một nhãn riêng cho mức đạt.
S: HF1.12

Q: Hai prompt là hai cách diễn đạt của cùng một bài, và bạn chia tập theo mã prompt. Điểm trên tập kiểm tra khi đó thế nào?
*A) Dễ đẹp hơn thực tế, vì một bài có thể nằm ở cả hai tập
B) Dễ thấp hơn thực tế, vì tập kiểm tra có những bài bị lặp
C) Vẫn đáng tin, vì mỗi mã prompt chỉ nằm ở một tập
D) Vẫn đáng tin, miễn là hai cách diễn đạt khác nhau nhiều chữ
>B) Bài bị lặp thì mô hình đã gặp lúc huấn luyện, nên nó làm tốt hơn chứ không kém đi. Điểm bị đẩy lên, không phải kéo xuống.
>C) Mã prompt khác nhau nhưng bài toán bên trong là một. Rò rỉ đi theo nội dung, nó không nhìn mã.
>D) Đổi câu chữ mà giữ nguyên bài thì cách giải vẫn thế. Mô hình học được cách giải ở tập này là dùng được ở tập kia.
E: Mã khác nhau, hay chữ khác nhau, không làm bài toán khác nhau: mô hình đã gặp bài ấy lúc huấn luyện. Nhiều bản sửa của cùng một câu trả lời gốc cũng gây rò rỉ như vậy. Hãy lưu mã họ đề và mã câu gốc, rồi chia theo đơn vị lớn nhất cần tách.
S: HF1.13
[[/]]
