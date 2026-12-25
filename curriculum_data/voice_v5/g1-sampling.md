@lesson g1-sampling | F8 | Huấn luyện LM & Sampling
@sig meaning.h3.p.mathdeep.anim.conceptlab.h3.p.mathdeep.viz.key.code.note.h3.p.key.h3.ol.h3.p.anim.h3.ul.h3.p.h3.p.code.warn.reflist.h3.p.p.p.p.p.h3.p.p.h3.p.p.h3.p.h3.p.h3.p.h3.p.summary.quiz
@title
Mô hình ngôn ngữ học thế nào và viết ra chữ thế nào
@short
Huấn luyện LM và sampling
@lede
Khi học, mô hình đọc văn bản của người khác và đoán chữ kế tiếp. Khi làm việc, nó phải viết tiếp từ chính những gì mình vừa viết. Hai hoàn cảnh ấy khác nhau hơn bạn tưởng, và phần lớn chuyện hậu huấn luyện bắt đầu từ khoảng cách đó.
@studio
- Hãy kể cho một người bạn nghe vì sao "API trả về chữ x vì hết hạn mức" và "mô hình tự viết x rồi dừng" là hai sự kiện khác nhau. Lấy một nhiệm vụ cụ thể làm ví dụ.
- Tự tính lại hai xác suất $0{,}5$ và $0{,}25$ khi thiếu và khi có token kết thúc. Phép tính của bạn đã dựa vào những điều kiện nào?
- Bạn được giao thiết kế log cho một hệ thống sinh văn bản. Cần ghi gì về token gốc, lý do dừng, phân phối lấy mẫu và số target để sau này tính lại được mọi thứ? Chỗ nào bạn chưa kiểm chứng được thì ghi rõ.
@body

[[0 meaning]]
.why Lúc huấn luyện, mô hình luôn được đọc phần đầu văn bản lấy từ dữ liệu. Lúc sinh, phần đầu ấy do chính nó viết ra. Hiểu xác suất, cách biến đổi xác suất và lúc nào thì dừng sẽ giúp bạn đọc đúng một rollout (một lượt mô hình tự sinh), không lẫn xác suất của mô hình gốc với xác suất của bộ lấy mẫu. Học on-policy có thể thu hẹp bớt khoảng cách giữa hai hoàn cảnh, còn kết quả trên từng nhiệm vụ thì vẫn phải đo.
.learn
- Giải thích teacher forcing và exposure bias, và vì sao chúng là động lực của on-policy distillation.
- Biết dữ liệu được đóng gói (packing) ra sao trước khi đưa vào mô hình.
- Đổi qua lại giữa cross-entropy, perplexity, bit/token, bit/byte, và nhận ra lúc nào so perplexity là vô nghĩa.
- Nắm các cách giải mã và hệ quả của chúng với RL: log-xác suất, temperature, tính tất định.
- Phân biệt đoạn văn bị cắt giữa chừng với chuỗi mô hình tự kết thúc, rồi kiểm lại bằng một ví dụ tính tay.
.pre F2 về cross-entropy và entropy, F6–F7 về cỗ máy tạo ra logit, B2 về cách chữ thành token.
.next SD1–SD8 mổ kỹ từng cách sinh chữ. Chương 3 (OPD) cho student học trên chữ nó tự viết. C1 dùng temperature trong pass@k, U3 lo chuyện máy sinh và máy học lệch nhau, N5 cho bạn tự dựng một GPT. MT1–MT6 vẫn đoán token kế tiếp như ở đây, chỉ đổi dữ liệu và cách đánh giá.
[[/]]

## F8.1 | Học bằng cách đoán token kế tiếp

Che phần cuối của câu "Hà Nội là thủ đô của ..." rồi hỏi mô hình chữ tiếp theo là gì. Đó là toàn bộ trò chơi. Mô hình đưa ra xác suất cho từng token trong từ vựng, ta nhìn token thật trong dữ liệu, và phạt nó theo $-\log$ của xác suất nó đã dành cho token ấy. Đây chính là cross-entropy ở [F2](lesson:g1-info), với đáp án là chữ kế tiếp.

Dù mô hình vừa đoán sai, ở bước sau nó vẫn được đọc phần đầu câu lấy từ dữ liệu chứ không phải chữ nó đoán. Cách làm này gọi là **teacher forcing**. Nhờ vậy ta chấm được rất nhiều vị trí cùng một lúc: attention nhân quả chặn việc nhìn về sau, còn dãy target (các token cần đoán) chỉ là dãy đầu vào dịch đi một vị trí.

Mô hình đọc một token chưa có nghĩa là nó bị chấm ở token đó. Một mặt nạ (mask) gồm các số $0$ và $1$ quyết định vị trí nào góp vào loss.

Loss trung bình khó hình dung, nên người ta lấy mũ của nó, gọi là perplexity. Nếu chữ đúng lần nào cũng được xác suất $0{,}25$, loss là $\ln4$ và perplexity là $4$: mức phạt ngang với việc đoán đều giữa bốn token.

[[3 mathdeep]]
% công thức (giữ nguyên): \text{PPL}=\exp\Big(-\tfrac{1}{N}\sum_{t=1}^{N}\log p_\theta(x_t\mid x_{\lt t})\Big)=\exp(\text{cross-entropy})
.name Perplexity
.read
- \log p_\theta(x_t\mid x_{\lt t}) :: Log-xác suất mô hình dành cho token thật ở vị trí $t$, sau khi đã đọc mọi token đứng trước.
- \exp(\text{cross-entropy}) :: Lấy mũ của cross-entropy trung bình là ra perplexity.
.whole Lấy trung bình mức phạt trên các token được chấm, rồi lấy mũ. Con số này gắn với đúng bộ dữ liệu, tokenizer, mặt nạ và cách lấy trung bình đã dùng. Nó không đếm số lựa chọn mà mô hình thật sự phân vân, cũng không đo chất lượng trên nhiệm vụ.
.intuition PPL bằng 1 nghĩa là mô hình gán xác suất 1 cho token thật ở mọi vị trí được chấm. Nếu nó chia đều xác suất cho $V$ token thì PPL bằng $V$. Chiều ngược lại không đúng: PPL bằng $V$ chưa chắc phân phối là đều, và một mô hình tự tin vào đáp án sai có thể có PPL lớn hơn cả $V$. Khi so sánh, hãy dùng cùng tokenizer và cùng văn bản.
.origin Khái niệm này đến từ lý thuyết thông tin: mũ của entropy chéo trên một chuỗi.
[[/]]

[[4 anim]]
% scene=cdfsample id=anim-g1-sampling-1
.lens Xem một dãy xác suất biến thành một token cụ thể ra sao, rồi chuyện gì xảy ra khi phần đuôi bị cắt.
[[/]]

[[5 conceptlab]]
% model=reduction id=g1-sampling-lab-1
.lens Giữ nguyên loss trung bình của từng chuỗi, chỉ đổi số token được chấm. Trung bình theo token và trung bình của các trung bình chuỗi tách nhau ra lúc nào?
[[/]]

## F8.2 | Từ xác suất tới chữ: ta chọn token thế nào?

Học xong, mô hình trả về một dãy logit, tức điểm số thô cho từng token. Nhưng người dùng cần chữ. Cách đơn giản nhất là **greedy**: luôn lấy token điểm cao nhất, kèm một quy tắc cho trường hợp hòa. Cách thứ hai là **sampling**: coi dãy xác suất như một con xúc xắc lệch rồi gieo.

Con xúc xắc ấy chỉnh được. Temperature chia mọi logit cho một số $t>0$ để phân phối nhọn hơn hoặc phẳng hơn (chữ $t$ ở mục này là nhiệt độ, không phải vị trí). Top-k và top-p thì cắt bỏ một phần token rồi chia lại xác suất cho phần còn lại.

Greedy hay bị hiểu lầm: nó chọn token tốt nhất ở *từng bước*, nên chưa chắc cho ra cả câu có xác suất cao nhất, và cũng không phải lúc nào nó cũng viết lặp. [SD4](lesson:sd-search) dựng một cây nhỏ cho bạn thấy greedy đi lạc.

[[8 mathdeep]]
% công thức (giữ nguyên): p_i=\dfrac{\exp(z_i/t)}{\sum_j \exp(z_j/t)}
.name Softmax có temperature
.read
- z_i :: Logit của token $i$.
- t\lt 1 :: Với cùng dãy logit và cùng tập token, $0<t<1$ dồn thêm xác suất cho các logit cao. Câu trả lời có tốt hơn hay không là chuyện khác.
- t\gt 1 :: Phân phối phẳng ra, entropy tăng hoặc giữ nguyên. Tác động lên cả chuỗi còn tùy phần đã viết ở từng bước.
.whole Chia logit cho $t$ là co hoặc giãn khoảng cách giữa chúng trước khi qua softmax. Temperature biến đổi một phân phối, nên đừng đọc nó như thước đo độ sáng tạo.
.intuition Cho $t$ giảm dần về 0, mọi xác suất dồn vào token đứng đầu, hoặc chia đều nếu có nhiều token cùng đứng đầu. Cho $t\to\infty$, các token còn được phép có xác suất bằng nhau. Riêng "temperature 0" là một quy tắc đặc biệt để gọi greedy, vì không ai chia được cho 0. Token đã bị chặn hẳn thì ở nhiệt độ nào cũng vẫn bị chặn.
.origin Mượn từ phân phối Boltzmann trong vật lý thống kê.
[[/]]

:::slow Chia cho số nhỏ hơn 1, sao phân phối lại nhọn hơn?
Softmax chỉ nhìn khoảng cách giữa các logit. Lấy hai logit $2$ và $1$: cách nhau $1$, nên token đầu có xác suất gấp $e^1\approx2{,}7$ lần token sau. Chia cả hai cho $0{,}5$ được $4$ và $2$. Khoảng cách thành $2$, token đầu giờ gấp $e^2\approx7{,}4$ lần. Chia cho $2$ thì ngược lại, chỉ còn gấp $e^{0{,}5}\approx1{,}6$ lần.
:::

[[9 viz]]
% id=sampling
[[/]]

:::key Top-k cắt theo số lượng, top-p cắt theo khối lượng
**Top-k** giữ một số lượng cố định. Nếu có quy tắc xếp thứ tự khi hòa thì giữ đúng $k$ token, còn nếu cài theo ngưỡng điểm thì có thể giữ thêm các token bằng điểm.

**Top-p** xếp token theo xác suất giảm dần, lấy từ trên xuống cho tới khi tổng đạt ít nhất $p$, tính cả token làm tổng vượt ngưỡng, rồi chuẩn hóa lại. Vì thế số token được giữ co giãn theo từng phân phối. Holtzman có so sánh chất lượng của các cách này, trong những nhiệm vụ và thiết lập cụ thể của bài báo đó.
:::

[[11 code]]
.title Từ logit tới xác suất: temperature và một cách cắt
.prompt Viết hàm nhận một dãy logit hữu hạn và một temperature dương, rồi trả về dãy xác suất đã chuẩn hóa. Cho phép cắt bằng top-k *hoặc* top-p, và nói rõ xử lý ra sao khi hai token bằng điểm. Trước khi chạy, hãy đoán: với năm logit trong ví dụ, top-p $0{,}8$ giữ lại mấy token?
.explain Hàm này mới dừng ở bước tạo xác suất, chưa gieo để chọn token nào. Khi hòa điểm, token có chỉ số nhỏ hơn đứng trước. Nếu bạn truyền cả $k$ lẫn $p$, hàm báo lỗi, vì kết quả khi đó phụ thuộc vào việc cắt cái nào trước. SD3 giải bài toán kết hợp với thứ tự rõ ràng, SD5 và SD8 bàn tiếp về những trường hợp tập token bị cắt hỏng.
[[/]]

:::note Nối sang pass@k và RLVR
Pass@k hỏi: trong $k$ lần thử có lần nào đúng không? Nhiều người suy ra ngay rằng cần temperature cao để các lần thử khác nhau, nhưng không có định lý nào bảo đảm điều đó. Mức tốt nhất tùy mô hình và nhiệm vụ, và phải chọn trên tập dev chứ không phải tập test. Có câu đúng trong các mẫu rồi, ta còn phải *chọn ra* được nó; SD6 bàn việc này.
:::

## F8.3 | Một lỗi nhỏ ở đầu câu, và gốc rễ của on-policy

Hãy hình dung bạn tập lái xe với một người ngồi cạnh, hễ xe lệch là họ chỉnh lại ngay. Bạn lái rất đẹp trên những đoạn đường chuẩn, nhưng hiếm khi phải tự xoay xở lúc xe đã lệch. Teacher forcing giống như vậy: phần đầu câu luôn đến từ dữ liệu, nên mô hình ít được luyện trên những phần đầu do chính nó viết hỏng.

Khi đem ra dùng, một token lỡ sai sẽ nằm luôn trong ngữ cảnh của mọi bước sau. Khoảng lệch giữa hai loại phần đầu ấy gọi là **exposure bias**. Cũng đừng hiểu quá đà thành "mô hình chưa từng thấy câu sai", vì dữ liệu thật có nhiều đoạn nhiễu.

Ngành robot gặp đúng chuyện này từ trước, khi dạy máy bằng cách bắt chước một chuyên gia. [O2](lesson:orl-bc) kể cách họ chữa: để máy tự lái, rồi hỏi chuyên gia ngay ở chỗ nó đang lệch.

Với LLM, on-policy đi theo hướng ấy: cho mô hình học trên những gì nó tự viết ra. Khoảng lệch nhỏ đi, còn mô hình có giỏi hơn hay có quên kỹ năng cũ không thì phải kiểm tra riêng.

:::key Vì sao cả khóa học xoay quanh chuyện này
SFT và distillation kiểu off-policy học trên phần đầu câu lấy từ dữ liệu có sẵn. OPD để student tự viết, rồi hỏi teacher nghĩ gì về từng chỗ student đã viết. RL on-policy cũng gom dữ liệu từ chính policy đang học.

SD8 nối phần này sang policy gradient và distillation.
:::

## F8.4 | Từ một đống tài liệu tới một batch

Ta vừa nói về dữ liệu như thể nó tự chảy vào mô hình. Thật ra trước đó có bốn bước, và mỗi bước đều có thể lặng lẽ đổi thứ mà mô hình được học:

1. Tách mọi tài liệu thành token ([B2](lesson:b-token)), rồi chèn token kết thúc EOS giữa các tài liệu.
2. **Packing:** ghép tài liệu thành các khối dài bằng nhau, hoặc xếp nhiều tài liệu độc lập vào một khối với ranh giới, attention và loss được quy định rõ. Ghép khối giúp dùng hết chiều dài ngữ cảnh, nhưng phần đuôi lẻ, EOS và mặt nạ vẫn quyết định token nào được chấm. Hai cách ghép có thể cho hai phân phối dữ liệu khác nhau.
3. Nếu cần, dùng **mặt nạ theo tài liệu** để token của tài liệu này không nhìn sang tài liệu khác trong cùng khối.
4. Đếm số target hợp lệ. Nếu bạn tự tách `inputs=ids[:-1]` và `targets=ids[1:]` trong một khối $T$ token thì chỉ có $T-1$ cặp. Nếu target cuối được lấy từ ngoài khối, hoặc mô hình tự dịch bên trong, con số sẽ khác. Khi báo kích thước batch, hãy nói rõ đang đếm prompt, token hay target hợp lệ.

## F8.5 | Vì sao tokenizer "tệ hơn" lại nén tốt hơn?

Cùng một cross-entropy có thể viết theo nhiều đơn vị. Với $2{,}0$ nat mỗi token, perplexity là $e^2\approx7{,}39$. Muốn đổi sang bit thì chia cho $\ln2$, được $2{,}0/\ln2\approx2{,}89$ bit/token. Tới đây chỉ là đổi đơn vị.

Rắc rối xuất hiện khi so hai mô hình dùng hai tokenizer khác nhau. Tokenizer nào cắt văn bản thành ít mảnh hơn thì mỗi mảnh dài hơn và khó đoán hơn, nên perplexity theo token cao hơn. Mô hình có thể chẳng kém chút nào, nó chỉ bị hỏi những câu to hơn.

Cách so công bằng là quay về thứ không phụ thuộc tokenizer: chính văn bản. Lấy tổng số bit cho cả văn bản rồi chia cho số byte (hoặc số ký tự) của nó, ta được **bit trên mỗi byte**. Trong bài tập bên dưới, một tokenizer có perplexity theo token tệ hơn gần 4 lần mà vẫn nén văn bản tốt hơn. Cũng nhờ đơn vị này mà [IT10](lesson:it-compression) so được một LLM với trình nén zstd.

[[20 anim]]
% scene=truncate id=anim-g1-sampling-2
[[/]]

## F8.6 | Vài cách giải mã khác bạn sẽ gặp

Greedy, top-k và top-p chưa phải là tất cả. Mở tài liệu của một thư viện sinh văn bản, bạn còn thấy những cái tên sau:

- **Beam search:** thay vì đi một đường, giữ lại vài chuỗi dở dang có điểm cao nhất rồi kéo dài tiếp. Nó tìm gần đúng chuỗi có điểm cao, nhưng vì phải tỉa bớt nên chưa chắc tìm được chuỗi tốt nhất, và chuỗi điểm cao nhất cũng chưa chắc là câu trả lời hữu ích nhất. Một câu dịch có thể có nhiều đáp án đúng. SD4 so greedy, beam và cách tính tới độ dài.
- **Chống lặp:** phạt token đã xuất hiện, phạt theo số lần xuất hiện, phạt có xét dấu của logit, hoặc cấm lặp cả cụm n-gram. Đây là những quy tắc khác nhau, và kết quả còn tùy cách tách token, phần lịch sử được xét và việc có tính prompt hay không. SD5 viết rõ từng công thức.
- **Min-p:** giữ các token có $p_i\ge a\,p_{\max}$ rồi chuẩn hóa lại. Ngưỡng này so với token mạnh nhất, khác với top-p là cộng dồn khối lượng.
- **Sinh nhiều mẫu khi đánh giá:** độ đa dạng, tỉ lệ đúng và chi phí là ba thứ phải đo riêng. Có nhiều ứng viên chưa giúp gì nếu ta không biết chọn ứng viên nào. SD6 và SD8 bàn kỹ hơn.

## F8.7 | Trong RL, log-xác suất phải là của đúng con xúc xắc đã gieo

Giờ ta mang các mẫu vừa sinh sang RL. Công cụ quen thuộc ở đây là importance sampling: mẫu sinh từ phân phối này, nhưng ta muốn tính kỳ vọng theo phân phối kia, nên nhân mỗi mẫu với một tỉ số. Tử số là xác suất theo phân phối mục tiêu, mẫu số là xác suất theo phân phối **thật sự đã sinh ra mẫu**.

Nếu lúc sinh bạn dùng temperature hoặc top-p, thứ đã sinh ra mẫu là phân phối sau biến đổi. Lấy log-xác suất của mô hình gốc bỏ vào mẫu số là tính sai tỉ số. Bạn cũng phải nói rõ policy nào mới là mục tiêu cần tối ưu.

Thử với ba token có xác suất gốc $(0{,}6;\ 0{,}3;\ 0{,}1)$. Cắt còn hai token đầu rồi chia lại, bộ lấy mẫu gieo theo $(2/3;\ 1/3)$. Muốn quay về phân phối gốc, trọng số của token đầu là $0{,}6/(2/3)=0{,}9$, của token thứ hai là $0{,}3/(1/3)=0{,}9$. Trọng số trung bình là $0{,}9$ trong khi lẽ ra phải bằng $1$. Phần hụt $0{,}1$ chính là xác suất của token đã bị cắt.

Khoản hụt này không sửa được bằng cách nhân lại. Token ở phần đuôi có xác suất $0$ nên không bao giờ xuất hiện trong mẫu, và mẫu không có thì chẳng có gì để nhân. Một số framework có phép hiệu chỉnh hoặc cố ý dùng mục tiêu thay thế, nên hãy đọc cấu hình của đúng phiên bản bạn đang chạy.

Bạn sẽ còn gặp lại tỉ số đích trên nguồn này nhiều lần. PPO ở [R4](lesson:rl-ppo) có đích là policy mới, nguồn là policy cũ. Ở [TM1](lesson:tm-policy-laws), nguồn là máy sinh chữ và đích là máy huấn luyện. Lần nào cũng nên hỏi: có token nào đích cần mà nguồn không bao giờ sinh ra không?

## F8.8 | Temperature 0 mà hai lần chạy vẫn khác nhau

Bạn đặt temperature 0, gửi cùng một prompt hai lần, và nhận hai câu khác nhau. Lỗi ở đâu? Về mặt toán học, greedy là tất định: cùng dãy logit, cùng quy tắc khi hòa thì ra cùng token. Vấn đề là dãy logit có thể không giống nhau. Phép tính trên GPU cho ra số hơi khác khi đổi kernel, kiểu số, cách ghép batch hay môi trường chạy, và chỉ cần hai token đứng đầu sát điểm nhau là thứ tự đảo. Cố định seed cũng chưa khóa được mọi nguồn khác biệt ấy.

Năm 2025, Thinking Machines phân tích chuyện kết quả phụ thuộc vào batch trong một bối cảnh suy luận và RL cụ thể. Đó là một nguyên nhân được chỉ ra rõ ràng, chưa phải lời giải thích cho mọi dịch vụ.

Với RL còn một tầng nữa. Dù máy sinh và máy học tính ra những logit trùng khít, hai bên vẫn phải dùng cùng phép biến đổi và cùng quy tắc sinh thì mới là cùng một policy. SD2 và SD8 tách ba câu hỏi: cùng phân phối, lặp lại được với cùng seed, và không phụ thuộc vào batch.

[[27 code]]
.title Đổi đơn vị và so hai tokenizer cho công bằng
.prompt (1) Đổi cross-entropy $2{,}0$ nat/token ra perplexity và bit/token.

(2) Hai tokenizer mã hóa cùng một văn bản 1.000 byte thành 400 và 250 token, với cross-entropy $2{,}6$ và $3{,}9$ nat/token. Mô hình nào thật sự tốt hơn?

(3) Đổi temperature rồi xem xác suất lớn nhất và entropy thay đổi ra sao.
.explain (1) Perplexity là $7{,}39$, tương đương $2{,}885$ bit/token.

(2) Theo token thì B tệ hơn hẳn: perplexity $\approx49$ so với $\approx13{,}5$ của A. Nhưng cả văn bản chỉ tốn $\approx1{,}41$ bit/byte với B, so với $\approx1{,}50$ với A, nên mô hình B nén tốt hơn. B trả giá cao hơn cho mỗi token, bù lại có ít token hơn nhiều.

(3) Temperature $0{,}5$ đẩy xác suất lớn nhất lên $0{,}83$ và kéo entropy xuống $0{,}61$ nat. Temperature $1{,}5$ làm phân phối phẳng hơn: $0{,}44$ và $1{,}41$ nat.
[[/]]

:::warn Bốn chỗ dễ hiểu lầm
**Perplexity** thấp hơn nghĩa là đoán token tốt hơn, nếu cùng dữ liệu, tokenizer, mặt nạ và cách lấy trung bình. Nó chưa cho biết mô hình có làm theo chỉ dẫn hay không.

**Temperature 0** không khóa được mọi máy và mọi cách ghép batch.

**Beam hay sampling** hợp hơn là tùy nhiệm vụ.

**Log-xác suất trong RL** phải đi kèm đúng phân phối đã lấy mẫu.
:::

[[29 reflist]]
[[/]]

## F8.9 | Dịch nhãn thì phải dịch cả mặt nạ

Đây là một lỗi rất dễ mắc khi tự viết vòng huấn luyện cho dữ liệu hội thoại. Bạn có một mặt nạ đánh dấu token nào thuộc câu trả lời, chẳng hạn $[0,0,0,1,1]$ cho năm token. Bạn dịch dữ liệu bằng `inputs=ids[:-1]` và `targets=ids[1:]`, còn lại bốn cặp. Mặt nạ thì cắt đầu nào?

Loss được tính trên *target*, nên mặt nạ phải đi cùng target: `raw_mask[1:]`, cho ra $[0,0,1,1]$. Nếu lỡ dùng `raw_mask[:-1]`, bạn được $[0,0,0,1]$ và bỏ mất token đầu tiên của câu trả lời. Kích thước tensor vẫn khớp, chương trình không báo lỗi gì, chỉ có mô hình học nhầm chỗ.

Lời người dùng và kết quả trả về từ công cụ thường cũng cần quy định riêng, nên hãy đọc đoạn mã dựng hội thoại, đừng coi mọi token đều là nhãn.

Sang RL có thêm một loại mặt nạ nữa. Ngoài mặt nạ attention và mặt nạ loss, bạn cần biết token nào do mô hình **thật sự sinh ra**. Dấu mở đầu vai trò được khuôn hội thoại chèn vào thì không phải là hành động của mô hình, nên không có log-xác suất hành động để ghép với reward. Lab tokenizer minh họa ý này bằng các mã số giả định và bộ mã hóa byte. Với tokenizer thật, bạn vẫn phải kiểm cách nó xử lý token đặc biệt và những đoạn chữ lạ trông giống dấu vai trò.

Muốn đi sâu hơn, bạn có vài lối rẽ. [SF1](lesson:sft-objective) suy ra gradient khi có mặt nạ. [SF2](lesson:sft-data) và [SF3](lesson:sft-packing) nói về đoạn được chấm, ai nhìn thấy ai, target ở ranh giới và mẫu số.

[TK3](lesson:tk-unigram) phân biệt loss của một cách tách token cụ thể với xác suất của đoạn chữ sau khi giải mã, và cách tính bit trên byte. Tách token một câu có sẵn cũng khác với việc gieo ra câu ấy.

Về phía sinh văn bản, [SD1](lesson:sd-sequences) và [SD2](lesson:sd-categorical) xây phân phối trên chuỗi và phép gieo từng token; [SD3](lesson:sd-transforms) bàn các phép biến đổi và thứ tự; [SD4](lesson:sd-search) và [SD5](lesson:sd-constraints) nói về tìm kiếm và ràng buộc. Sau đó [SD6](lesson:sd-decisions), [SD7](lesson:sd-speculation), [SD8](lesson:sd-protocol) lần lượt nối sang ra quyết định, tăng tốc, rồi chấm điểm và đánh giá.

## F8.10 | Một mô hình, ba câu hỏi về cùng một token

Quay lại phân phối $(0{,}6;\ 0{,}3;\ 0{,}1)$ ở F8.7, và cho token thật trong dữ liệu là token thứ ba. Ta hỏi ba câu:

- Mô hình đoán token thật tốt tới đâu? Loss là $-\ln(0{,}1)\approx2{,}303$.
- Nếu sinh với top-k, $k=2$, token ấy có xác suất bao nhiêu? Bằng $0$: nó bị loại, hai token còn lại chia lại thành $(2/3;\ 1/3;\ 0)$.
- Còn với greedy? Cũng bằng $0$, vì toàn bộ xác suất dồn vào token đầu.

Cùng một dãy logit mà token thật có xác suất $0{,}1$ hay $0$ là tùy bạn đang hỏi về mô hình hay về cách sinh.

Lẫn hai thứ với nhau thì hỏng theo hai kiểu. Rollout chỉ lưu log-xác suất gốc trong khi bên học cần log-xác suất của bộ lấy mẫu, thế là tỉ số sai ngay trên token đã sinh. Hoặc bạn chấm văn bản kiểm tra bằng phân phối đã cắt, token thật có xác suất 0, và perplexity thành vô hạn.

Vì vậy hãy lưu riêng log-xác suất gốc, log-xác suất lúc lấy mẫu, quy tắc, thứ tự biến đổi và tập token còn được phép. [LM1](lesson:lm-corpus) theo dữ liệu tới loss, [LM2](lesson:lm-likelihood-eval) theo target tới phép đo, còn [SD8](lesson:sd-protocol) giữ các quy ước này khi đưa rollout sang RL.

## F8.11 | Hai engine cho hai câu khác nhau: tìm lỗi ở đâu trước?

Phản xạ đầu tiên là đặt cùng seed rồi so hai đoạn chữ. Cách này dễ dẫn bạn đi lạc. Hai bộ sinh có thể tiêu thụ số ngẫu nhiên theo thứ tự khác nhau, hoặc áp phép biến đổi khác nhau, dù logit bên dưới giống hệt. Chiều ngược lại cũng vậy: hai đoạn greedy trùng nhau chưa cho biết xác suất có khớp không, vì greedy chỉ nhìn token đứng đầu.

Nên bắt đầu bằng việc cố định một dãy token, không cập nhật mô hình, và so log-xác suất hai bên chấm cho dãy ấy. Phép so này gạt hết phần ngẫu nhiên của việc sinh.

Khi đọc kết quả, đừng chờ log của tỉ số có trung bình bằng 0. Gọi $b$ là phân phối đã sinh ra mẫu, $o$ là phân phối ta đem so, cả hai đã chuẩn hóa. KL ở F2 là trung bình của $\log(b/o)$ trên mẫu từ $b$. Lật ngược tỉ số thì đổi dấu: $\mathbb{E}_b[\log(o/b)]=-\mathrm{KL}(b\,\|\,o)$. KL không bao giờ âm, nên trung bình này luôn nghiêng về phía âm khi hai phân phối khác nhau. [Chương 5](lesson:icepop) dùng ví dụ Bernoulli để cho thấy độ lệch này cộng dồn ra sao. [TM3](lesson:tm-system-audit) đặt riêng từng phép đo cho độ khớp số học, ảnh hưởng của batch và bộ nhớ cache.

## F8.12 | Chạy lại ra chữ khác, vậy có phải là hỏng?

Gieo xúc xắc hai lần được 3 rồi 5, bạn đâu kết luận con xúc xắc đã đổi. Tương tự, hệ thống khởi động lại từ đầu rồi viết ra câu khác thì phân phối vẫn có thể đúng như cũ. Thứ làm hỏng phân phối là việc **chọn lọc**: chỉ giữ những lượt chạy kịp hạn, chẳng hạn, sẽ nghiêng về các câu ngắn. Viết thành công thức, $P_{\text{accept}}\propto P\times\text{tỉ lệ được giữ}$. Nếu mọi câu có cùng tỉ lệ được giữ thì phân phối không đổi, và [DS2](lesson:ds-recovery) dùng đúng trường hợp này làm phản ví dụ. Vứt bớt token lúc huấn luyện cũng làm lệch theo cùng cơ chế; [TM2](lesson:tm-selection-bias) tính cho bạn xem lệch bao nhiêu.

Nếu bạn cần nhiều hơn, tức là lặp lại y hệt từng token, thì cùng seed vẫn chưa đủ: thứ tự dùng số ngẫu nhiên, kernel theo batch, khuôn prompt hay phiên bản mô hình đều có thể đã đổi. Có hệ thống ghi từng token vào nhật ký trước khi đi tiếp (WAL). Nhật ký giữ được phần đầu đã chốt, còn phần viết tiếp vẫn phải gieo đúng phân phối có điều kiện, hoặc khớp cả số ngẫu nhiên lẫn môi trường chạy nếu mục tiêu đòi hỏi.

Trước khi nói một cơ chế khôi phục đúng hay sai, hãy hỏi mình đang cần mức nào: đúng phân phối, đúng phần đầu, hay trùng từng bit.

## F8.13 | Cách dừng cũng thay đổi xác suất

Tới giờ ta vẫn coi câu trả lời là đã viết xong, mà trong API thì chưa chắc. Lấy một mô hình tí hon: từ prompt, nó kết thúc ngay (EOS) với xác suất $0{,}5$, hoặc viết $x$ với xác suất $0{,}5$. Đã viết $x$ rồi thì nó kết thúc với xác suất $0{,}5$. Bây giờ ta giới hạn chỉ sinh một token mới. API trả về chữ "x" bao nhiêu phần trăm số lần? Một nửa, vì vừa viết $x$ là chạm giới hạn.

Còn xác suất để mô hình *tự* viết $x$ rồi tự kết thúc là $0{,}5\times0{,}5=0{,}25$. Trên màn hình cả hai chỉ hiện "x", nhưng một bên là bị cắt ngang, một bên là nói xong. Nếu bạn gắn thêm EOS vào log của trường hợp bị cắt rồi coi như xác suất vẫn thế, bạn đã ghi sai gấp đôi.

Chuỗi dừng (stop string) cũng gây chuyện tương tự: sau khi xóa phần đuôi, nhiều dãy token khác nhau có thể hiện ra cùng một đoạn chữ. Vì vậy, trước khi so log-xác suất, pass@k hay hành vi khởi động lại, hãy ghi mã token gốc, lý do dừng, phần nào bị cắt bỏ hay còn hiển thị, và phân phối đang dùng. [SD5](lesson:sd-constraints) và [TK3](lesson:tk-unigram) nối chuyện này với tokenizer và trạng thái dừng.

## F8.14 | Nhìn thấy một token không có nghĩa là được chấm trên nó

Giờ trở lại phía huấn luyện với một câu hỏi đếm. Một khối dài $T$ token cho bao nhiêu lần "đoán token kế tiếp"? Câu trả lời tự nhiên là $T$, và nó hay sai.

Nếu bạn tự dịch nhãn trong khối thì token cuối không còn gì để đoán, vậy chỉ có $T-1$. Lấy thêm một token từ ngoài khối, thêm BOS (dấu mở đầu) hay EOS, hoặc đổi cách ghép, con số lại khác. Mặt nạ cho phép nhìn giữa các tài liệu cũng độc lập với mặt nạ loss.

Vì thế, khi so loss hay perplexity giữa hai công thức huấn luyện, hãy bắt đầu từ mẫu số: đã chia cho bao nhiêu target hợp lệ? Và nhớ rằng teacher forcing chỉ dùng phần đầu câu *có trong dữ liệu*. Phần đầu ấy có thể là một lời giải sai mà bộ chấm sẽ đánh trượt.

## F8.15 | Vẫn đoán token kế tiếp, chỉ đổi dữ liệu

Teacher forcing cho biết cách đặt điều kiện và cách tính target. Nó không nói gì về việc bạn dùng dữ liệu nào, chấm token nào và mỗi mẫu nặng bao nhiêu. Chính khoảng trống ấy là chỗ của giai đoạn mid-training: cho mô hình đọc thêm tài liệu chuyên ngành, đổi phân bố độ dài, hoặc học từ lời giải của một teacher.

Loss trên tập dữ liệu mới giảm là chuyện dễ thấy. Nó chưa cho biết mô hình làm nhiệm vụ cuối tốt hơn hay vẫn giữ được kỹ năng cũ. Trước khi so loss của hai giai đoạn, hãy kiểm tra tokenizer, tập target và mẫu số có giống nhau không.

[MT1–MT2](lesson:mt-stage-objectives) bắt đầu từ chính mục tiêu này rồi đổi tỉ lệ tài liệu ra tỉ lệ token. [MT4](lesson:mt-long-context) tách ba thứ: ghép tài liệu, vị trí và mặt nạ attention. [MT6](lesson:mt-evaluation) cho các phương án đi qua cùng một bước SFT rồi mới so. Suốt nhánh đó, bạn chỉ cần giữ hai câu hỏi: ta đã đổi gì trong phân phối huấn luyện, và phép đo nào cho thấy tác động của nó?

[[50 summary]]
.items
- Teacher forcing đọc phần đầu câu từ dữ liệu, còn khi dùng thật mô hình đọc phần đầu do chính nó viết. Học on-policy thu hẹp khoảng lệch ấy, nhưng không xóa hết exposure bias và cũng không ngăn được việc quên.
- Cách tách token, packing, mặt nạ tài liệu, EOS, phép dịch nhãn và mặt nạ target cùng quyết định số vị trí được chấm. Khối dài $T$ token chưa chắc có $T$ target.
- Perplexity là mũ của loss trung bình trên các token được chấm. Khi hai tokenizer khác nhau, hãy so bit trên byte với cùng một văn bản và cùng cách tiền xử lý.
- Greedy và beam đi tìm lựa chọn điểm cao, còn sampling định ra một phân phối trên các câu. SD1–SD8 đi tiếp từ đây.
- Log-xác suất dùng trong RL phải lấy từ đúng policy và đúng lịch sử đã sinh mẫu. Phần đuôi bị cắt mất thì nhân trọng số cũng không lấy lại được. Temperature 0 không bảo đảm chạy lại ra y hệt.
- Đoạn bị cắt vì hết hạn mức, chuỗi tự kết thúc và đoạn chữ hiện trên màn hình là ba sự kiện với ba xác suất khác nhau.
[[/]]

[[51 quiz]]
.qs
Q: Exposure bias là khoảng lệch giữa hai thứ nào?
A) Dữ liệu lúc huấn luyện và dữ liệu trong bài kiểm tra
*B) Phần đầu câu lấy từ dữ liệu và phần đầu mô hình tự viết
C) Xác suất mô hình đưa ra và tần suất thật của từng token
D) Phân phối gốc của mô hình và phân phối sau khi cắt top-p
>A) Lệch giữa hai bộ dữ liệu xảy ra cả khi mô hình không tự viết chữ nào. Exposure bias nói về việc ai viết phần đầu câu.
>C) Khoảng lệch ấy nói về độ hiệu chuẩn: mô hình bảo 70% thì có đúng 70% không. Ở đây ta so hai nguồn của phần đầu câu.
>D) Cắt top-p đổi cách gieo ở một bước. Exposure bias vẫn còn dù bạn gieo từ phân phối gốc, vì phần đầu câu lúc này do mô hình viết.
E: Khi học, phần đầu câu luôn đến từ dữ liệu. Khi dùng, một lỗi nhỏ sẽ nằm lại trong ngữ cảnh của mọi bước sau. Học on-policy làm khoảng lệch này nhỏ đi, dù không xóa hết lỗi hay chuyện quên. Dữ liệu kiểm tra khác dữ liệu huấn luyện cũng gây khó, nhưng đó là vấn đề khác.
S: F8.3

Q: Bạn sinh bằng greedy và muốn token ở một bước chắc chắn không đổi giữa hai lần chạy. Điều kiện nào là đủ?
A) Cùng prompt và cùng temperature 0 ở cả hai lần
*B) Cùng dãy logit và cùng quy tắc khi hòa điểm
C) Cùng checkpoint và cùng seed ngẫu nhiên
D) Cùng phần mềm chạy và cùng giới hạn số token
>A) Đây đúng là tình huống ở đầu mục F8.8, và hai câu vẫn khác nhau. Cùng prompt nhưng khác batch hay kiểu số là logit có thể lệch nhau.
>C) Greedy không gieo gì cả nên seed chẳng giúp được. Cùng checkpoint mà chạy trên kernel khác, logit vẫn có thể lệch chút ít.
>D) Giới hạn token chỉ quyết định lúc dừng. Cùng phần mềm vẫn có thể ghép batch khác đi, và logit lệch theo.
E: Greedy là một hàm của dãy logit và quy tắc khi hòa. Cùng prompt, cùng checkpoint chưa bảo đảm cùng logit: đổi cách ghép batch hay kiểu số có thể làm logit lệch chút ít, đủ để hai token sát điểm nhau đổi thứ tự. Seed cũng không khóa được nguồn khác biệt ấy.
S: F8.8

Q: Cross-entropy trung bình là $1{,}5$ nat mỗi token. Perplexity xấp xỉ bao nhiêu?
A) $0{,}41$
*B) $4{,}48$
C) $2{,}83$
D) $2{,}16$
>A) $0{,}41$ là $\ln 1{,}5$, tức là lấy log thêm lần nữa. Perplexity đi chiều ngược lại, và không bao giờ nhỏ hơn $1$.
>C) Bạn lấy $2^{1{,}5}$, cách này dành cho loss tính bằng bit. Đề cho nat nên cơ số là $e$.
>D) $1{,}5/\ln2$ đổi nat sang bit, ra bit mỗi token. Từ bit còn phải lấy $2$ mũ con số ấy mới tới perplexity.
E: Perplexity là $e^{1{,}5}\approx4{,}48$. Lấy $2^{1{,}5}\approx2{,}83$ là nhầm nat với bit, còn $1{,}5/\ln2\approx2{,}16$ mới chỉ đổi sang bit mỗi token. Lấy log thay vì lấy mũ thì ra $0{,}41$, một điều vô lý vì perplexity không thể nhỏ hơn $1$.
S: F8.1

Q: Dãy logit không bằng nhau hết. Giữ nguyên dãy ấy và tập token, đặt $0<t<1$. Phân phối thay đổi thế nào?
A) Phẳng hơn, vì mọi logit đều bị thu nhỏ lại
*B) Nhọn hơn, vì khoảng cách giữa các logit giãn ra
C) Không đổi, vì softmax tự chuẩn hóa lại
D) Nhọn hơn, vì các token yếu bị loại hẳn
>A) Chia cho số nhỏ hơn $1$ là phóng to. Thử $t=0{,}5$: hai logit $2$ và $1$ thành $4$ và $2$, khoảng cách gấp đôi.
>C) Softmax chuẩn hóa tổng về $1$ nhưng vẫn nhìn khoảng cách giữa các logit. Cộng cùng một số thì không đổi, nhân hay chia thì đổi.
>D) Token yếu chỉ bị thu nhỏ xác suất, vẫn dương nên vẫn có thể được chọn. Loại hẳn là việc của top-k và top-p.
E: Chia cho một số nhỏ hơn 1 làm khoảng cách giữa các logit lớn lên, nên xác suất dồn về token có logit cao. Không token nào bị loại hẳn: đó là việc của top-k và top-p. Câu trả lời có hay hơn không thì phải đánh giá riêng.
S: F8.2

Q: Bốn token có xác suất $0{,}5$; $0{,}3$; $0{,}15$; $0{,}05$. Top-p với $p=0{,}9$ giữ lại mấy token?
A) $1$ token
*B) $3$ token
C) $2$ token
D) $4$ token
>A) Giữ một token là kết quả của min-p với mức $0{,}9$, tức là so từng token với token mạnh nhất. Top-p cộng dồn, mà token đầu mới có $0{,}5$.
>C) Hai token đầu cộng lại mới được $0{,}8$, chưa tới $0{,}9$. Token làm tổng vượt ngưỡng cũng được giữ.
>D) Cộng tới token thứ ba đã được $0{,}95$, đủ ngưỡng thì dừng. Token cuối bị cắt.
E: Lấy từ trên xuống: $0{,}5$, rồi $0{,}8$, rồi $0{,}95$. Token thứ ba làm tổng vượt ngưỡng và vẫn được giữ; dừng ở hai token thì tổng mới đạt $0{,}8$. Min-p thì khác: nó so từng token với token mạnh nhất, và với mức $0{,}9$ sẽ chỉ giữ token đầu. Phân phối nhọn hơn thì top-p giữ ít hơn, còn top-k luôn giữ cùng một số lượng.
S: F8.2

Q: Xác suất viết $x$ là $0{,}5$, và sau $x$ xác suất kết thúc là $0{,}5$. Giới hạn một token thì API trả về "x" với xác suất $0{,}5$. Còn chuỗi trọn vẹn $[x,\text{EOS}]$ có xác suất bao nhiêu?
A) $0{,}5$
B) $1$
*C) $0{,}25$
D) $0{,}75$
>A) $0{,}5$ mới là xác suất viết $x$. Chuỗi trọn vẹn còn đòi mô hình tự kết thúc sau đó, thêm một lần gieo nữa.
>B) Bạn đã cộng $0{,}5$ với $0{,}5$. Hai việc phải cùng xảy ra nối tiếp nhau thì nhân.
>D) $0{,}75$ là $0{,}5+0{,}25$: xác suất kết thúc ngay, cộng xác suất viết $x$ rồi kết thúc. Đề chỉ hỏi chuỗi thứ hai.
E: Muốn có chuỗi trọn vẹn, mô hình phải viết $x$ rồi tự kết thúc: $0{,}5\times0{,}5=0{,}25$. Dừng ở $0{,}5$ là mới tính bước đầu, giống như khi bị giới hạn cắt ngang. Cộng hai xác suất thành $1$ là nhầm "và" với "hoặc".
S: F8.13

Q: Người ta hay nói teacher forcing cho mô hình đọc phần đầu câu "đúng". Chữ "đúng" ở đây nghĩa là gì?
A) Phần đầu đã được bộ chấm xác nhận
B) Phần đầu do một mô hình teacher viết ra
C) Phần đầu gồm các token xác suất cao nhất
*D) Phần đầu lấy nguyên từ dữ liệu có sẵn
>A) Không ai chấm phần đầu câu cả. Nếu dữ liệu có một lời giải sai, teacher forcing vẫn cho mô hình đọc nguyên lời giải ấy.
>B) Trùng chữ "teacher" dễ gây nhầm. Ở distillation thì đó là một mô hình, còn ở đây chỉ có văn bản sẵn có trong dữ liệu.
>C) Token xác suất cao nhất là thứ greedy sẽ chọn. Teacher forcing không hỏi mô hình thích gì, nó lấy chữ kế tiếp trong dữ liệu.
E: Teacher forcing chỉ quy định lấy phần đầu câu từ đâu. Dữ liệu có đoạn nhiễu hay lời giải sai thì mô hình vẫn đọc đúng đoạn ấy. Chữ "teacher" trong tên cũng không nói tới một mô hình teacher như trong distillation.
S: F8.14
[[/]]
