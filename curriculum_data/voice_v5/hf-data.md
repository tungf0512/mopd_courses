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
.pre B4 và SF2 về dữ liệu có giám sát; F1 và PB1 về xác suất có điều kiện; B6 về phần thưởng thay thế.
.next HF2, RM2 và RM3 về cách biến nhãn thành mô hình xác suất, về bất đồng và về chọn cặp; HF6 về nhãn do AI chấm; HF7 về cách đánh giá.
[[/]]

## HF1.1 | Bắt đầu từ câu hỏi: ta muốn mô hình tốt lên ở chỗ nào?

Nhiều người nghĩ RLHF bắt đầu khi có reward model. Thật ra nó bắt đầu sớm hơn, ở lúc ta quyết định muốn cải thiện hành vi nào, cho ai, với loại câu hỏi nào. Một công thức quen thuộc có ba bước: thu câu trả lời mẫu để huấn luyện SFT, thu các so sánh để học reward model, rồi tối ưu policy theo reward đó. Dữ liệu ở mỗi bước nói một điều khác: câu mẫu cho biết *nên viết thế này*, so sánh cho biết *câu này hơn câu kia*, còn điểm reward là con số do mô hình *đoán ra*. Gọi chung tất cả là "nhãn của con người" thì sẽ rối ngay.

Giả sử ta làm trợ lý giảng bài cho người mới. Câu trả lời đúng nhưng đầy ký hiệu chưa giải thích thì khó dùng. Câu rất dễ đọc nhưng tính sai thì còn tệ hơn. Người chấm cần được biết trước nên cân nhắc ra sao, và bản hướng dẫn đó gọi là **rubric**: đúng tới đâu, dễ hiểu tới đâu, có đúng trọng tâm không, thiếu thông tin thì làm gì. Rubric là lựa chọn của người thiết kế, không tự mọc ra từ ý kiến số đông. Bài báo InstructGPT mô tả khá kỹ cách tuyển người chấm, hướng dẫn và đánh giá; khi đọc, hãy nhớ đó là công thức cho nhóm người và loại câu hỏi của họ.

[[5 anim]]
% scene=btpair id=anim-hf-data-1
.lens Xem mỗi phán đoán của người chấm như một trận đấu giữa hai câu trả lời, và để ý điểm thay đổi sau từng trận.
[[/]]

[[6 conceptlab]]
% model=bradley id=hf-data-lab-1
.lens Cộng cùng một số vào điểm của cả hai câu: xác suất thắng không đổi. Vậy các so sánh chỉ cho biết khoảng cách, không cho biết điểm gốc. Ví dụ này chỉ có một cặp, chưa mô tả ý kiến của cả một nhóm người.
[[/]]

## HF1.2 | Một bản ghi cần chứa những gì?

Sáu tháng sau, có người hỏi vì sao một nhãn trông rất lạ. Bạn có trả lời được không? Điều đó tùy vào những gì bạn đã lưu. Tối thiểu cần prompt hoặc cả hội thoại, hai câu trả lời, câu nào hiện trước, lựa chọn, và phiên bản rubric. Nên lưu thêm mô hình và cách lấy mẫu đã sinh ra mỗi câu, nhóm đề, và nhãn chất lượng nếu có.

Với hội thoại nhiều lượt, người chấm phải thấy đủ phần trước để hiểu ý người dùng. Hai câu trả lời lấy từ hai hội thoại khác nhau không thể đem so như cùng một câu hỏi $x$. Thông tin nhạy cảm không cần cho việc chấm thì bỏ ra, và giới hạn người được xem.

Về các nút bấm, hãy cân nhắc bốn lựa chọn: A tốt hơn, B tốt hơn, ngang nhau, và không đánh giá được. Hai nút cuối rất khác nhau. "Ngang nhau" là một nhận định, còn "không đánh giá được" nghĩa là người chấm thiếu thông tin hoặc thiếu chuyên môn.

Còn khi cả hai câu đều sai, người chấm vẫn có thể chọn câu ít sai hơn. Vì thế "được chọn" chưa có nghĩa là đúng, và "bị loại" cũng chưa có nghĩa là sai hết. Nếu cần biết câu nào đạt chuẩn, hãy hỏi thêm một nhãn riêng, hoặc đặt trước quy tắc loại những cặp như vậy.

## HF1.3 | Bốn câu xếp hạng, sáu cặp, một ý kiến

Thay vì so từng cặp, ta có thể nhờ người chấm xếp hạng bốn câu một lượt. Từ thứ tự đó suy ra được $C(4,2)=6$ cặp. Nghe như được sáu nhãn với giá một, nhưng sáu cặp này không độc lập: cùng một prompt, cùng một người, cùng một lần suy nghĩ.

Chuyện này ảnh hưởng thẳng tới trọng số. Prompt thứ nhất có bảng xếp hạng bốn câu nên cho sáu cặp, prompt thứ hai chỉ có một cặp. Lấy trung bình loss trên cả bảy cặp, prompt thứ nhất chiếm $6/7$. Lấy trung bình trong từng prompt trước rồi mới trung bình tiếp, mỗi prompt chiếm $1/2$. Không cách nào tự nhiên đúng, bạn phải chọn theo điều mình muốn mô hình học.

Có một cái bẫy đi kèm. Nếu bạn chia ngẫu nhiên bảy cặp đó thành tập huấn luyện và tập kiểm tra, các câu trả lời của cùng một prompt rơi vào cả hai phía, và điểm kiểm tra sẽ đẹp hơn thực tế. Hãy chia theo prompt hoặc theo họ đề **trước**, rồi mới tạo cặp.

## HF1.4 | Hai người chấm khác nhau: ai sai?

Có thể không ai sai. Hai người có thể hiểu rubric theo hai cách, thiếu những kiến thức khác nhau, hoặc có những ưu tiên đều hợp lý: người thích ngắn gọn, người thích giải thích kỹ. Cho chấm lặp vài cặp, chuẩn bị vài ví dụ mẫu để thống nhất cách hiểu, và đọc lý do bất đồng sẽ giúp bạn phân biệt. Xóa ý kiến thiểu số để con số đồng thuận đẹp lên thì chỉ giấu vấn đề đi. Đồng thuận cao cũng chưa có nghĩa là đúng: một nhóm không chuyên có thể rất nhất trí về một lời giải sai.

Lạ hơn nữa, từng người nhất quán mà cả nhóm vẫn mâu thuẫn. Thử với ba người:

- Người 1: $A\succ B\succ C$
- Người 2: $B\succ C\succ A$
- Người 3: $C\succ A\succ B$

Đếm phiếu từng cặp: $A$ thắng $B$ (người 1 và 3), $B$ thắng $C$ (người 1 và 2), $C$ thắng $A$ (người 2 và 3). Cả ba kết quả đều là 2 phiếu trên 3, và chúng tạo thành một vòng tròn. Nếu mỗi câu chỉ có một điểm số, ta sẽ cần $r_A>r_B>r_C>r_A$, một điều không thể.

Vậy đây là giới hạn của mô hình một điểm số, không phải bằng chứng người chấm vô lý. Khi gặp vòng tròn, hãy xem riêng từng nhóm người hoặc từng tiêu chí, hoặc báo cáo sự không chắc chắn, thay vì ép ra một thứ tự duy nhất.

## HF1.5 | Khi giao diện lén trả lời thay người chấm

Giả sử câu của mô hình mới luôn hiện bên trái, và nhiều người có thói quen bấm bên trái khi phân vân. Dữ liệu sẽ nói mô hình mới tốt hơn, dù chưa chắc. Cách phòng là giấu tên mô hình khi có thể, xáo vị trí A và B, giữ cùng ngữ cảnh, và ghi lại phiên bản giao diện.

Độ dài là một lối tắt khác. Nếu một nguồn luôn viết dài hơn, reward model có thể học rằng "dài là tốt". Muốn tách ảnh hưởng ấy, hãy làm các cặp có nội dung tương đương nhưng dài ngắn khác nhau, hoặc xem kết quả theo từng mức độ dài và từng loại nhiệm vụ.

Lối tắt khó thấy nhất là sự dễ chịu. "Đúng", "thuyết phục" và "đồng ý với người hỏi" là ba chuyện khác nhau, mà một câu trả lời hùa theo hiểu lầm của người hỏi thường rất dễ được thích. Rubric nên tách ba điều này và có sẵn những ca đòi hỏi phải sửa hiểu nhầm, hỏi lại hoặc thừa nhận không chắc. Mỗi khi đổi rubric, ghi lại mốc đổi, và đừng gộp nhãn cũ với nhãn mới như thể chúng trả lời cùng một câu hỏi.

## HF1.6 | Tiền có hạn, nên chấm cặp nào?

Có hai cách chọn, phục vụ hai mục đích. Lấy ngẫu nhiên từ câu hỏi thật của người dùng giúp ta **ước lượng** chất lượng khi vận hành. Chọn những cặp mà các reward model đang cãi nhau giúp mô hình **học** nhanh hơn trên mỗi nhãn. Cách thứ hai dồn vào các ca khó và lạ, nên độ chính xác trên đó không đại diện cho lúc vận hành. Lời khuyên thực tế là luôn để riêng một tập kiểm tra lấy theo câu hỏi thật, và ghi lại quy tắc chọn cùng xác suất chọn nếu sau này bạn muốn cân lại trọng số.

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

Một nhãn phụ thuộc nhiều thứ hơn ta tưởng. Ta viết nó thành $P(z\mid x,y_A,y_B,u,c)$: nhãn $z$ phụ thuộc prompt $x$, hai câu trả lời $y_A,y_B$, người chấm $u$, và cách trình bày $c$. Trước đó còn có việc prompt được lấy từ đâu, $d(x)$, và câu trả lời do mô hình nào sinh ra, $g(y_A,y_B\mid x)$. Đổi policy thì câu trả lời đổi dù prompt vẫn vậy. Đổi nhóm người chấm thì nhãn có thể đổi mà không ai bấm nhầm.

Ta thử với số. Người dùng hỏi câu dễ và câu khó ngang nhau, nhưng tập đem chấm có 90% câu dễ và 10% câu khó. Độ chính xác trung bình trên tập này không phải độ chính xác khi vận hành. Nếu biết xác suất chọn, ta cân lại được: câu dễ nhân $0{,}5/0{,}9\approx0{,}56$, câu khó nhân $0{,}5/0{,}1=5$.

Cách chữa ấy có hai giới hạn. Thứ nhất, nó cần việc chọn chỉ dựa vào nội dung cặp câu. Nếu ta giữ hay bỏ một cặp tùy vào kết quả chấm, hoặc bỏ hết những lần người chấm chọn "không đánh giá được", thì chính các nhãn còn lại đã lệch, nhân trọng số cho câu dễ và câu khó không sửa được. Thứ hai, nhóm có xác suất chọn bằng 0 thì không có gì để nhân. Không trọng số hữu hạn nào tạo ra được dữ liệu chưa từng thu.

## HF1.11 | Tỉ lệ $0{,}5$ có thể kể hai câu chuyện

Câu $A$ được chọn đúng một nửa số lần. Có thể mỗi người đều phân vân và bấm gần như tung đồng xu. Cũng có thể một nửa số người luôn thích $A$, nửa kia luôn thích $B$. Con số giống hệt nhau, cách xử lý thì ngược nhau: trường hợp đầu cần làm rõ rubric hoặc cung cấp thêm thông tin, trường hợp sau cần giữ riêng từng nhóm. Muốn phân biệt, phải cho cùng một người chấm lặp lại và có mã ẩn danh để ghép các lần chấm của họ. Khi công bố dữ liệu, không cần giữ thông tin nhận dạng cá nhân.

Khi có hai nhóm, tỉ lệ trộn trở thành một phần của kết quả. Nhóm $U$ thích $A$ với xác suất $0{,}9$, nhóm $V$ với xác suất $0{,}2$:

- Trộn 50/50: $0{,}5\times0{,}9+0{,}5\times0{,}2=0{,}55$. Đa số thích $A$.
- Trộn 20/80: $0{,}2\times0{,}9+0{,}8\times0{,}2=0{,}34$. Đa số thích $B$.

Không ai đổi ý, chỉ có tỉ lệ người được mời đổi. Thu thêm một triệu nhãn cũng không cho ra "sở thích chung của loài người", vì câu hỏi "chung của ai" vẫn chưa được trả lời. Phân công ngẫu nhiên giúp loại bớt ảnh hưởng của cách trình bày, còn chọn phục vụ nhóm người nào là việc của người thiết kế.

## HF1.12 | Hơn câu kia chưa chắc đã đạt

Câu $A$ sai một phép tính. Câu $B$ sai cả hướng lập luận. Người chấm chọn $A$, và chọn thế là đúng. Nhưng nếu bạn lấy $A$ làm câu mẫu để dạy mô hình, bạn đang dạy một phép tính sai. Vì vậy, với những nhiệm vụ cần **mức sàn chất lượng**, hãy lưu hai loại nhãn: câu nào hơn, và từng câu có đạt không. Cũng đừng đổi "cả hai đều kém" thành hòa, vì người chấm vẫn có thể thấy câu này đỡ hơn câu kia.

Mức sàn càng cần thiết khi người chấm không kiểm được sự thật. Không có tài liệu gốc trong tay, họ dễ chọn bản tóm tắt trôi chảy mà bỏ sót chi tiết quan trọng. Hãy ghi người chấm được cung cấp tài liệu gì, và phải làm gì khi không xác minh được. Đáp án tham khảo cũng có thể sai, và thường không phải là cách trả lời duy nhất đúng. Khi dùng câu hỏi mẫu để kiểm tra người chấm, đừng loại những lập luận đúng chỉ vì viết theo phong cách khác.

## HF1.13 | Truy được nguồn gốc của từng câu

Bạn đã chia tập theo prompt, mỗi prompt chỉ nằm một bên. Vậy đã hết rò rỉ chưa? Chưa chắc. Hai prompt có thể là hai cách diễn đạt của cùng một bài toán, hoặc nhiều bản sửa của cùng một câu trả lời gốc rơi vào hai phía. Hãy lưu mã họ đề, mã câu gốc, phiên bản mô hình sinh, các bước biến đổi và đợt chấm, rồi chia theo đơn vị lớn nhất cần tách. Cũng nhớ rằng "A" trên màn hình chỉ là vị trí. Trước khi gộp phiếu, phải đổi nó về mã cố định của câu trả lời.

Trong báo cáo, hãy đếm ở ba tầng: bao nhiêu prompt và họ đề được hỏi, bao nhiêu nhóm câu trả lời được sinh, bao nhiêu lượt chấm thật sự nhận được. Kèm theo số lần hòa, bỏ qua, không hợp lệ, thiếu, và lý do. Chấm lặp giúp biết người chấm ổn định tới đâu, nhưng không làm tăng số prompt độc lập. Nếu bạn thu thêm nhãn ở những chỗ mô hình bất đồng, vẫn giữ một mẫu lấy từ câu hỏi thật để đánh giá.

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
A) 4 cặp độc lập
*B) 6 cặp, phụ thuộc lẫn nhau
C) 12 cặp độc lập
D) 1 cặp
E: $C(4,2)=6$. Cả sáu cặp đến từ cùng một prompt, một người và một lần xếp hạng, nên không thể tính như sáu ý kiến riêng.

Q: Một câu được chọn trong cặp so sánh. Điều đó cho biết gì?
A) Câu ấy đúng.
B) Câu ấy đủ tốt để đưa ra dùng.
*C) Câu ấy được thấy là hơn câu còn lại, và cả hai vẫn có thể sai.
D) Câu ấy được mọi người chọn với xác suất bằng 1.
E: Nhãn so sánh chỉ nói về vị trí tương đối. Muốn biết câu nào đạt chuẩn, phải hỏi thêm một nhãn riêng.

Q: Từng người chấm đều nhất quán. Biểu quyết theo đa số có thể ra vòng tròn $A$ thắng $B$, $B$ thắng $C$, $C$ thắng $A$ không?
*A) Có, ba thứ tự trong bài tạo ra đúng vòng tròn ấy.
B) Không bao giờ, vì ai cũng nhất quán.
C) Chỉ khi có người bấm nhầm.
D) Chỉ khi người chấm là AI.
E: Mỗi người có một thứ tự rõ ràng, nhưng đa số ở mỗi cặp là một nhóm người khác nhau. Khi đó không có một bộ điểm nào khớp với cả ba kết quả.

Q: Người chấm không đủ chuyên môn để đánh giá một cặp. Có nên tự động ghi là hòa không?
A) Có, thiếu thông tin thì coi như ngang nhau.
B) Có, vì làm vậy tăng mức đồng thuận.
C) Không, hãy bắt họ chọn ngẫu nhiên một câu.
*D) Không, hãy ghi riêng là không đánh giá được.
E: Hòa là một nhận định rằng hai câu ngang nhau. Không đánh giá được nghĩa là chưa có nhận định nào. Gộp hai thứ sẽ tạo ra thông tin không có thật.

Q: Nhóm $U$ thích $A$ với xác suất $0{,}9$, nhóm $V$ với xác suất $0{,}2$. Tỉ lệ trộn chuyển từ 50/50 sang 20/80 thì tỉ lệ thích $A$ thay đổi thế nào?
*A) Từ $0{,}55$ xuống $0{,}34$
B) Giữ nguyên $0{,}55$, vì không ai đổi ý
C) Từ $0{,}9$ xuống $0{,}2$
D) Cả hai đều bằng $0{,}5$
E: $0{,}5\times0{,}9+0{,}5\times0{,}2=0{,}55$ và $0{,}2\times0{,}9+0{,}8\times0{,}2=0{,}34$. Không ai đổi ý, nhưng nhóm nào được hỏi nhiều hơn thì tiếng nói nặng hơn.

Q: Ta chọn cặp để chấm chỉ dựa vào nội dung của cặp. Với một cặp cho trước, xác suất nhãn có bị đổi không?
A) Không, và độ chính xác khi vận hành cũng giữ nguyên.
B) Có, xác suất nhãn của mọi cặp chắc chắn đều đổi.
C) Có trọng số thì sửa được cả những vùng chưa từng chọn.
*D) Không nhất thiết, nhưng tỉ lệ các loại cặp trong tập thì đổi.
E: Khi việc chọn không nhìn vào kết quả chấm, nhãn của từng cặp vẫn như cũ. Trung bình trên cả tập thì lệch về phía loại cặp được chọn nhiều, và phải cân lại.

Q: Câu $A$ được chọn đúng $0{,}5$ số lần. Từ con số đó có biết ai đang bất đồng với ai không?
A) Có, mọi người đều bấm ngẫu nhiên.
B) Có, và nên xóa các ý kiến thiểu số.
*C) Không, vì ít nhất hai tình huống rất khác nhau cho cùng con số này.
D) Có, mọi người đều thấy hai câu ngang nhau.
E: Có thể từng người phân vân, cũng có thể hai nhóm ổn định thích ngược nhau. Phải cho cùng người chấm lặp lại, hoặc biết họ thuộc nhóm nào, mới phân biệt được.

Q: $A$ được chọn hơn $B$, nhưng cả hai đều sai. Có dùng $A$ làm câu mẫu để dạy mô hình được không?
A) Được, và không cần hỏi thêm về chất lượng.
*B) Không, vì hơn $B$ chưa có nghĩa là vượt mức sàn chất lượng.
C) Được, vì được chọn đồng nghĩa với đúng.
D) Được, nếu $A$ viết dài hơn $B$.
E: Cứ giữ nhãn so sánh để học thứ tự. Còn muốn dùng làm câu mẫu thì phải kiểm riêng xem câu đó có đúng không.

Q: Hai prompt là hai cách diễn đạt của cùng một bài, và có nhiều bản sửa của cùng một câu trả lời gốc. Ta chia tập theo mã prompt. Còn rủi ro gì?
*A) Cùng một bài hoặc cùng một câu gốc vẫn có thể nằm ở cả hai tập.
B) Không còn gì, vì các mã đều khác nhau.
C) Chỉ còn việc chọn tốc độ học.
D) Các bản sửa trở thành những bài kiểm tra độc lập.
E: Mã khác nhau không làm nội dung khác nhau. Phải lưu mã họ đề và mã câu gốc, rồi chia theo đơn vị đó.
[[/]]
