# mg-task-vectors
## Hai mô hình và một phép trừ
Trên đĩa của bạn có ba file trọng số. File thứ nhất là mô hình gốc. File thứ hai là bản gốc đem fine-tune cho giỏi toán, file thứ ba là bản gốc đem fine-tune cho giỏi code. Dữ liệu huấn luyện đã bị xóa, GPU đã trả lại. Sếp hỏi: có mô hình nào giỏi cả hai không?

Ở [bài 6](lesson:mopd), ta cho một student học từ cả hai bản kia. Cách ấy cần prompt, GPU và chạy teacher. Bài này thử một cách nghe hơi liều: cộng trừ ngay trên các file trọng số.

Gọi θ₀ là toàn bộ trọng số của mô hình gốc, xếp thành một vector rất dài, và θ_A là trọng số sau khi fine-tune cho việc A. **Task vector** của việc A là hiệu của hai bộ số ấy:

$$\tau_A=\theta_A-\theta_0$$

Nó ghi lại fine-tune đã dời từng trọng số đi bao nhiêu, về phía nào. Bài báo [Editing Models with Task Arithmetic](https://arxiv.org/abs/2212.04089) đặt câu hỏi: nếu coi τ như một món đồ lắp ghép, cộng vào thì sao, trừ đi thì sao? Ta thử trước trên một mô hình tính được bằng tay.

## Tính tay trên mô hình hai tham số
Mô hình của ta nhận hai số và trả về một số: ŷ = w₁x₁ + w₂x₂. Bản gốc có w = (1; 1).

Việc A chỉ có một mẫu: đầu vào a = (1; 0), đáp án 3. Bản gốc trả lời 1, còn thiếu 2. Khi fine-tune trên một mẫu, gradient lúc nào cũng cùng phương với đầu vào, nên trọng số chỉ trượt theo hướng a. Nó dừng ở điểm **gần gốc nhất** trong số các điểm làm đúng việc A. Đây chính là phép chiếu ở [LA2](lesson:la-projection). Kết quả là w = (3; 1), và τ_A = (2; 0).

Việc B có đầu vào b = (1; 7), đáp án 23. Bản gốc trả lời 8, thiếu 15. Chia 15 cho bình phương độ dài của b là 50, được 0,3, nên τ_B = 0,3 × (1; 7) = (0,3; 2,1).

Cộng cả hai vào gốc: (1; 1) + (2; 0) + (0,3; 2,1) = (3,3; 3,1). Đem mô hình chưa từng được huấn luyện này đi thi:
- Việc A: trả lời 3,3 trong khi đáp án là 3. Sai số từ 2 còn 0,3.
- Việc B: trả lời 3,3 + 7 × 3,1 = 25 trong khi đáp án là 23. Sai số từ 15 còn 2.

Cả hai việc đều khá lên nhiều. Phần sai còn lại đến từ chỗ này: khi cộng τ_B, đầu ra của việc A đổi thêm τ_B · a = 0,3. Nếu hai hướng vuông góc hẳn, tích ấy bằng 0 và phép cộng không gây hại gì. Ở đây cosine giữa hai task vector là 0,141, gần vuông góc, nên cái hại nhỏ.

## Hai việc gần giống nhau thì cộng lại bị thừa
Đổi việc thứ hai thành C: đầu vào c = (1; 1), đáp án 6. Bản gốc trả lời 2, và bạn tự kiểm được τ_C = (2; 2). Cosine giữa τ_A và τ_C là 0,707, tức lệch nhau 45 độ.

Cộng cả hai vào gốc ta được (5; 3). Việc A trả lời 5 thay vì 3, sai số 2, **đúng bằng lúc chưa học gì**. Việc C trả lời 8 thay vì 6, cũng sai 2. Cả hai vector đều kéo w₁ lên 2 đơn vị, và ta đã đếm phần chung ấy hai lần.

Ta dễ nghĩ hai việc càng giống nhau thì càng dễ ghép. Với phép cộng trọng số thì phần giống nhau lại là phần bị cộng thừa. Bài báo gốc đo trên các mô hình ảnh và thấy task vector của các việc khác nhau thường gần vuông góc, còn các việc gần nghĩa, như những bộ dữ liệu chữ số, thì nghiêng về cùng một phía hơn.

## Trừ để quên, và hệ số làm liều lượng
Nếu cộng τ_A làm mô hình biết việc A, thì trừ nó đi phải làm mô hình kém việc A. Thử: (1; 1) − (2; 0) = (−1; 1). Sai số việc A tăng từ 2 lên 4. Sai số việc B từ 15 lên 17, chỉ nhích 13%. Hai hướng gần vuông góc, nên gỡ kỹ năng này hầu như không đụng tới kỹ năng kia.

Trên mô hình ảnh ViT-L/14, bài báo báo cáo rằng trừ task vector kéo độ chính xác trung bình của các việc cần quên từ 64,8% xuống 19,0%, trong khi việc đối chứng chỉ từ 75,5% xuống 72,9%. [SA4](lesson:sa-unlearning) dùng lại phép trừ này cho bài toán xóa kiến thức, và hỏi một câu khó hơn: điểm tụt có nghĩa là đã quên thật chưa?

Ta cũng không buộc phải cộng trọn cả vector. Thêm một hệ số λ:

$$\theta=\theta_0+\lambda\sum_k\tau_k$$

Với việc A và B ở trên, λ = 1 là hơi quá liều: sai số 0,3 và 2. Hạ xuống λ = 0,88 thì hai sai số còn 0,02 và 0,04. Tăng lên 1,5 thì thành 1,45 và 10,5. Trong thực tế λ được chọn bằng một tập kiểm tra nhỏ, nên câu "không cần dữ liệu" phải hiểu là không cần dữ liệu **để huấn luyện**.

## Model soup: nhiều bản fine-tune của cùng một việc
Giờ giả sử bạn fine-tune cùng một việc ba lần với learning rate khác nhau. Thói quen là giữ bản tốt nhất, bỏ hai bản kia. [Model soups](https://arxiv.org/abs/2203.05482) đề nghị lấy trung bình trọng số của chúng.

Hình dung đáy của loss nằm ở (3; 2), và loss là bình phương khoảng cách tới đáy. Ba bản dừng ở (3,6; 2,4), (2,6; 1,4) và (3,4; 2,2), loss lần lượt 0,52, 0,52 và 0,20. Trung bình của chúng là (3,2; 2,0), loss chỉ 0,04. Ba bản lệch về ba phía quanh đáy, nên lấy trung bình thì phần lệch bù cho nhau.

Trung bình không nhất thiết phải chia đều: [Fisher merging](https://arxiv.org/abs/2111.09832) cho mỗi trọng số một phiếu nặng nhẹ khác nhau, tùy mô hình ấy nhạy với nó tới đâu.

Khác với ensemble, tức chạy cả ba mô hình rồi trung bình câu trả lời, soup chỉ là một mô hình, nên lúc dùng không tốn thêm gì. Nhưng nhớ [KD4.10](lesson:kd-contracts): trung bình trọng số không phải trung bình xác suất. Soup chạy được khi các bản cùng nằm trong một thung lũng của loss. Khi nào thì điều đó đúng?

## Vì sao phải cùng điểm xuất phát
Lấy một mạng một lớp ẩn có hai nơ-ron ReLU, với ReLU là hàm biến số âm thành 0:

$$f(x)=v_1\max(0,u_1x)+v_2\max(0,u_2x)$$

Mạng P có u = (1; −1), v = (1; 2). Vậy f(1) = 1 và f(−1) = 2. Mạng Q chỉ đổi chỗ hai nơ-ron của P: u = (−1; 1), v = (2; 1). Hai mạng cho cùng một câu trả lời với mọi x, vì cộng nơ-ron nào trước cũng thế.

Lấy trung bình hai mạng: u = (0; 0), v = (1,5; 1,5). Mạng này trả về 0 với mọi đầu vào.

Thấy hai file cùng kích thước, nhiều người yên tâm lấy trung bình. Dễ hiểu thôi, vì chương trình chạy trơn tru, không báo lỗi. Nhưng ô số 1 của P và ô số 1 của Q làm hai việc khác nhau. Hai lần huấn luyện từ hai khởi tạo ngẫu nhiên gần như chắc chắn xếp nơ-ron theo hai thứ tự khác nhau.

Fine-tune từ cùng một gốc thì mỗi nơ-ron vẫn giữ chỗ của nó. Trong lab, loss là trung bình bình phương độ lệch so với câu trả lời của P ở x = 1 và x = −1. Đi thẳng từ P tới một bản fine-tune của P, loss không bao giờ vượt quá 0,009. Đi thẳng từ P tới Q, loss gồ lên 2,5 ở giữa đường. Khi đoạn thẳng nối hai mô hình không có đồi như thế, người ta nói chúng **nối được tuyến tính** (linear mode connectivity). [Frankle và cộng sự](https://arxiv.org/abs/1912.05671) thấy hai lần huấn luyện tách ra từ một điểm chung sẽ nối được với nhau, miễn điểm chung ấy đã qua giai đoạn đầu của quá trình học. Mô hình pretrain xong là một điểm chung như vậy.

Riêng cặp P và Q thì sửa được: đổi chỗ hai nơ-ron của Q về đúng thứ tự, rồi mới trung bình. [Git Re-Basin](https://arxiv.org/abs/2209.04836) tìm cách xếp ấy cho mạng lớn hơn. Với hai LLM bất kỳ, việc ấy vẫn còn là hướng nghiên cứu.

## LoRA cũng là task vector
Ở [B4](lesson:b-sft), LoRA đóng băng W₀ và chỉ học phần chênh ΔW = BA (tạm bỏ hệ số cho gọn). Phần chênh ấy đúng là một task vector, chỉ thêm điều kiện hạng thấp. File adapter bạn tải về chính là τ, đã nén sẵn.

Vậy cộng hai adapter thì cộng cái gì? Lấy B₁ = (1; 0) dạng cột, A₁ = (2; 0) dạng hàng, B₂ = (0; 1), A₂ = (0; 3). Cộng hai **tích** cho ma trận chéo có 2 và 3, đúng ý ta. Nếu cộng riêng B với B, A với A rồi mới nhân, cả hai hàng đều thành (2; 3): hai số lạ chẳng thuộc việc nào. [SF4.3](lesson:sft-adapters) đã chỉ ra hai số hạng chéo này. Hạng thấp cũng không có nghĩa là dời ít, nên vẫn phải để ý cosine và λ.

## Điều đã đo được và điều còn mở
Với các cặp task vector trên CLIP, bài báo gốc báo cáo mô hình cộng đạt trung bình 98,9% so với việc dùng hai mô hình chuyên riêng. Cộng cả tám việc, con số tốt nhất là 91,2%. Đó là phân loại ảnh, đừng mang thẳng con số sang LLM.

Câu khó hơn: mô hình tuyến tính của ta cộng được vì đầu ra tuyến tính theo trọng số. Mạng nơ-ron thì không, và [MR6.6](lesson:mr6) sẽ quay lại điểm này khi so độ dịch của trọng số với độ dịch của logit. Vậy vì sao cộng trọng số vẫn chạy? [Một bài phân tích sau đó](https://arxiv.org/abs/2305.12827) cho rằng nhờ pretrain, các hướng khác nhau trong không gian trọng số chi phối những vùng đầu vào khác nhau. Bằng chứng của họ lấy từ các mô hình ảnh và chữ.

Task vector còn trả lời một câu hỏi khác: fine-tune đã đổi những gì bên trong mô hình? [IN4](lesson:in-model-diffing) đi theo hướng đó. Còn [bài kế](lesson:mg-interference) xử lý chỗ ta vừa vấp: hai vector chồng lên nhau, và tệ hơn là trái dấu nhau.

# mg-interference
## Ba vector, sáu ô
Bạn vừa cộng hai kỹ năng và thấy ổn. Hôm sau bạn cộng cái thứ ba, và điểm của cả ba cùng tụt. Chuyện gì xảy ra bên trong? Ta thu nhỏ mô hình còn sáu trọng số để nhìn từng ô. Đây là số tự đặt, chọn cho dễ thấy:
- Việc 1: τ₁ = (0,9; −0,6; 0,5; 0,1; 0,1; −0,2)
- Việc 2: τ₂ = (0,7; 0,8; −0,1; −0,6; 0,1; 0,1)
- Việc 3: τ₃ = (−0,1; 0,9; 0,1; 0,2; −0,7; 0,4)

Lấy trung bình thẳng, ta được (0,50; 0,37; 0,17; −0,10; −0,17; 0,10). Nhìn hai ô đầu là thấy hai kiểu hỏng khác nhau.

Ở ô 1, việc 1 và việc 2 muốn khoảng 0,8. Việc 3 chẳng quan tâm, chỉ để lại một chút −0,1. Vậy mà trung bình tụt còn 0,50, vì một phiếu gần như trống vẫn được chia đều. Đó là nhiễu từ các **phần tử nhỏ không cần thiết**.

Ở ô 2, việc 1 muốn −0,6, hai việc kia muốn 0,8 và 0,9. Cộng lại, chúng **triệt tiêu nhau**. Đó là nhiễu do trái dấu.

## TIES: cắt, bầu dấu, rồi mới lấy trung bình
[TIES-Merging](https://arxiv.org/abs/2306.01708) chữa từng kiểu hỏng bằng một bước riêng.

**Bước một, cắt.** Mỗi vector chỉ giữ những phần tử có độ lớn cao nhất, còn lại đặt về 0. Ta giữ một nửa, tức ba ô mỗi việc:
- Việc 1 còn (0,9; −0,6; 0,5; 0; 0; 0)
- Việc 2 còn (0,7; 0,8; 0; −0,6; 0; 0)
- Việc 3 còn (0; 0,9; 0; 0; −0,7; 0,4)

**Bước hai, bầu dấu.** Ở mỗi ô, cộng các số còn lại rồi lấy dấu của tổng. Ô 2 có −0,6 + 0,8 + 0,9 = 1,1, nên dấu dương thắng. Đây là cuộc bầu theo độ lớn: một số −2 sẽ thắng hai số 0,8 và 0,9.

**Bước ba, trung bình trong phe thắng.** Chỉ những số cùng dấu với phe thắng mới được tính, và mẫu số là số thành viên của phe ấy:

$$\tau_i=\frac{1}{|A_i|}\sum_{k\in A_i}\hat\tau_{k,i},\qquad A_i=\{k:\ \operatorname{sign}(\hat\tau_{k,i})=\operatorname{sign}\big(\textstyle\sum_j\hat\tau_{j,i}\big)\}$$

Trong đó τ̂ là vector sau khi cắt, i là số thứ tự của ô, A_i là phe thắng ở ô ấy. Ô 1 có hai phiếu 0,9 và 0,7, ra 0,8. Ô 2 có 0,8 và 0,9, ra 0,85. Bốn ô cuối mỗi ô một phiếu. Kết quả là (0,80; 0,85; 0,50; −0,60; −0,70; 0,40).

Bạn có thể ngại chuyện cắt: xóa một nửa trọng số thì mô hình còn gì? Nỗi lo ấy hợp lý, nhưng ta cắt trên **phần chênh**, không cắt trên trọng số. Ô nào về 0 thì ô ấy trở lại đúng giá trị của mô hình gốc. Trong thí nghiệm của bài báo, giữ 20% phần tử lớn nhất cho kết quả ngang với giữ tất cả.

## Trung bình đẹp hơn, một việc mất trắng
TIES có tốt hơn trung bình thẳng không? Ta đặt một thước đo đơn giản. Với mỗi việc, chỉ nhìn ba ô lớn của nó. Lấy tổng bình phương chênh lệch giữa bản gộp và điều nó muốn, chia cho tổng bình phương của điều nó muốn, rồi lấy 1 trừ đi. Được 100% là giữ trọn. Kết quả âm thì ghi 0%.

- Trung bình thẳng: việc 1 giữ 15%, việc 2 giữ 68%, việc 3 giữ 55%. Trung bình 46%.
- TIES: việc 1 giữ **0%**, việc 2 giữ 99%, việc 3 giữ 100%. Trung bình 66%.

Tính thử con số 0% ấy. Ô 1 lệch 0,1, ô 3 khớp, nhưng ô 2 là 0,85 trong khi việc 1 cần −0,6, lệch 1,45. Bình phương lên đã là 2,10, lớn hơn cả tổng bình phương 1,42 của việc 1.

Vậy bản gộp có điểm trung bình cao hơn và một khách hàng rất giận. Nếu để trống ô 2, ba việc giữ được 74%, 56% và 45%: trung bình 58%, thấp hơn TIES, nhưng không ai mất trắng. Bạn đang đứng trước đúng bảng điểm nhiều cột của [MI1](lesson:mi-objectives). Mỗi quy tắc bầu là một cách chọn ai được ưu tiên, chỉ là lần này không ai nói ra.

## DARE: bỏ ngẫu nhiên rồi nhân bù
[DARE](https://arxiv.org/abs/2311.03099) đi một đường khác hẳn: không nhìn độ lớn, cứ gieo xúc xắc. Mỗi phần tử của τ bị xóa với xác suất p. Phần tử nào sống sót thì được chia cho 1 − p.

Lấy một phần tử δ = 0,02 và p = 0,9. Chín trên mười lần nó về 0, một lần còn lại nó thành 0,02 / 0,1 = 0,2. Trung bình là 0,1 × 0,2 = 0,02, đúng giá trị cũ. Vì sao phải nhân bù? Nếu không, trung bình chỉ còn 0,002, và cả task vector bị giảm liều mười lần mà ta không hay. Dropout ở [B3](lesson:b-general) khi cài đặt cũng nhân bù như vậy. Điểm khác là dropout tắt nơ-ron tạm thời trong lúc học, còn DARE xóa phần chênh một lần rồi thôi.

Giữ được trung bình thì phải trả bằng độ rung:

$$\mathbb E[\tilde\delta]=\delta,\qquad \operatorname{Var}(\tilde\delta)=\delta^2\,\frac{p}{1-p}$$

Với p = 0,9, phương sai là 9δ², độ lệch chuẩn 0,06, gấp ba lần chính δ. Công thức này bạn đã gặp ở [OD3.3](lesson:od-query-design): hỏi teacher ở một phần các hàng rồi chia cho xác suất được hỏi. Chỉ cần thay xác suất được hỏi bằng 1 − p.

## Rung gấp ba lần mà sao vẫn sống?
Vì đầu ra không đọc từng trọng số riêng lẻ. Mỗi nơ-ron cộng hàng nghìn tích lại, và các độ rung độc lập bù nhau. Với 100 phần tử bằng nhau, nhiễu tương đối của tổng là 3 / √100 = 30%. Với 10.000 phần tử, còn 3%. Đây là quy tắc giảm theo căn bậc hai của [F1](lesson:g1-prob), mang từ số mẫu sang số trọng số.

Nó cũng cho biết DARE hỏng khi nào: khi δ lớn, hoặc khi việc học dồn vào vài trọng số. Nhóm tác giả báo cáo bỏ được 90%, có khi 99% phần chênh của những mô hình mà phần chênh thường dưới 0,002. Với một mô hình code có phần chênh hay vượt 0,01, mới bỏ 10% đã hỏng.

Còn chuyện giẫm chân nhau? Với p = 0,9, hai việc cùng còn sống ở một ô chỉ ở 1% số ô, thay vì 100%. Nghe rất hay. Nhưng hãy nghĩ thêm một bước: kỳ vọng của bản DARE bằng đúng bản cộng thường. Vậy tính trung bình, phần triệt tiêu ở ô 2 vẫn nguyên đó. Trong bảng của bài báo, DARE giúp TIES ở cặp mô hình ngôn ngữ và toán, nhưng lại làm giảm nhẹ vài tổ hợp khác. Khi nào thưa ngẫu nhiên thật sự giúp là câu hỏi còn mở.

## SLERP: đi theo cung tròn
Với đúng hai mô hình còn một cách nữa. Lấy hai vector dài 1 và vuông góc, (1; 0) và (0; 1). Trung bình thẳng là (0,5; 0,5), chỉ dài 0,707. Ta đã cắt ngang qua lòng đường tròn nên vector ngắn lại. **SLERP** đi dọc theo cung:

$$\operatorname{slerp}(u,v;t)=\frac{\sin((1-t)\Omega)}{\sin\Omega}\,u+\frac{\sin(t\Omega)}{\sin\Omega}\,v$$

với Ω là góc giữa hai vector, t là tỉ lệ đã đi. Ở t = 0,5 ta được (0,707; 0,707), dài đúng 1.

Lợi bao nhiêu còn tùy góc. Điểm giữa của dây cung dài cos(Ω/2): góc 60 độ còn 0,866, góc 120 độ còn 0,5, nhưng góc 10 độ là 0,996. Hai bản fine-tune cùng gốc thường gần như song song, vì phần gốc chung lớn hơn hẳn phần chênh. Vậy SLERP trên **cả bộ trọng số** gần như trùng với trung bình thẳng. Trên task vector thì khác hẳn.

Một nhận xét cho ai thích đào sâu: khi hai vector dài bằng nhau, điểm giữa của SLERP chính là trung bình thẳng nhân với 1 / cos(Ω/2). Nó cũng là núm λ của [MG1](lesson:mg-task-vectors), được góc giữa hai vector vặn giùm.

## Càng gộp nhiều, mỗi việc càng tụt
Trong lab, mỗi việc là một hướng ngẫu nhiên trong không gian 40 chiều, nên các vector gần vuông góc. Gộp 2 việc, sai số tương đối của mỗi việc khoảng 0,17. Gộp 4 việc là 0,28, 8 việc là 0,42, 16 việc là 0,62. Nhiễu tăng theo căn của số việc còn lại, dù chẳng cặp nào xung đột rõ rệt.

Bài TIES đo trên T5-Large với bảy việc: mỗi việc một mô hình riêng đạt trung bình 88,8, trung bình thẳng 59,6, cộng task vector 73,5, TIES 76,9 khi có tập kiểm tra để chọn hệ số, và 74,4 khi không có. TIES hơn hẳn trung bình thẳng, nhưng vẫn cách mô hình riêng một quãng dài.

Có vài núm phải chọn: tỉ lệ giữ lại, p, và λ. Cách làm gọn gàng là để riêng vài chục tới vài trăm câu cho **từng việc**, thử một lưới nhỏ, rồi nhìn cả cột điểm chứ đừng nhìn mỗi trung bình. Tập dùng để chọn thì không dùng để báo cáo, [SY2](lesson:sy-selection-validity) giải thích vì sao. Bộ công cụ [mergekit](https://arxiv.org/abs/2403.13257) có sẵn các phương pháp trong bài này.

## Cùng một chuyện, chỉ khác thời điểm
[MR5](lesson:mr5), ở phần nghiên cứu cuối khóa, kể về hai nhiệm vụ kéo cùng một tham số về hai phía trong lúc huấn luyện. Ở đó ta phát hiện được mâu thuẫn ngay trong từng bước, sửa bước đi, rồi đo lại. Ô 2 của bài này cũng là mâu thuẫn ấy, nhưng ta gặp nó khi hai lần huấn luyện đã xong. Mỗi bên đã đi hết đường của mình, và tất cả những gì còn lại là hai con số trái dấu.

Lúc huấn luyện chung, mô hình có thể tìm một ô khác để chứa kỹ năng thứ hai. Gộp sau thì không còn dịp tìm nữa, chỉ còn chọn bên nào thắng. Bài [MG3](lesson:mg-merge-or-distill) cho mô hình cơ hội tìm lại, và tính xem cơ hội ấy giá bao nhiêu.

# mg-merge-or-distill
## Hai đường tới cùng một chỗ
Nhóm bạn có năm bản chuyên môn, và tuần sau phải giao một mô hình duy nhất. Người thứ nhất nói: tải năm file về, chạy TIES trên CPU, chiều nay xong. Người thứ hai nói: chạy MOPD như [bài 6](lesson:mopd), cần cụm GPU và vài ngày. Ai đúng?

Cả hai đều muốn "một mô hình, nhiều kỹ năng". Khác nhau ở chỗ họ được nhìn thấy gì. Gộp trọng số chỉ nhìn các **con số trong file**. Chưng cất nhìn **câu trả lời** của các teacher trên đầu vào thật. Ta dựng một ví dụ nhỏ để thấy sự khác nhau ấy đáng giá bao nhiêu.

## Vẽ mỗi việc thành một đường thẳng
Vẫn là mô hình hai tham số của [MG1](lesson:mg-task-vectors), gốc ở (1; 1). Việc A có đầu vào (1; 0), đáp án 3. Mọi bộ trọng số có w₁ = 3 đều làm đúng việc A, nên trên giấy nó là một đường thẳng đứng. Việc B có đầu vào (1; 1), đáp án −1. Nó là đường w₁ + w₂ = −1.

Fine-tune từng việc là đi từ gốc tới điểm gần nhất trên từng đường. Teacher A dừng ở (3; 1), teacher B dừng ở (−0,5; −0,5). Hai task vector là τ_A = (2; 0) và τ_B = (−1,5; −1,5). Ở w₁, chúng trái dấu nhau.

Hai đường thẳng cắt nhau tại (3; −4). Ở đó cả hai việc đều đúng hoàn toàn. Câu hỏi là cách nào tìm ra nó.

## Ba cách, ba kết quả
Trước hết là mốc: mô hình gốc sai 2 ở việc A và sai 3 ở việc B. Đây là độ lớn của phần sai, không kể dấu.
- **Cộng hai task vector** ra (1,5; −0,5). Việc A sai 1,5, việc B sai 2. Khá hơn gốc một chút ở cả hai.
- **TIES** (ở đây không cắt gì). Ở w₁, 2 thắng −1,5 nên ô này nhận 2. Ở w₂ chỉ có một phiếu −1,5. Ra (3; −0,5). Việc A đúng tuyệt đối, việc B sai 3,5, **tệ hơn cả mô hình gốc**.
- **Chưng cất từ hai teacher.** Bắt đầu ở đâu đó, đưa cho student đầu vào của việc A và so với teacher A, đưa đầu vào của việc B và so với teacher B, rồi đi ngược gradient của tổng hai loss. Nó hội tụ về (3; −4), sai số 0 và 0.

Vì sao chưng cất tìm ra? Nó không cố giống trọng số của ai cả. Teacher A có w₂ = 1, còn student cuối cùng có w₂ = −4, xa mọi teacher. Nó chỉ cần **trả lời giống** từng teacher ở đúng loại câu hỏi của teacher ấy. Phần trọng số mà A không dùng tới được đem đi phục vụ B. Mỗi câu hỏi chỉ nghe một thầy, đúng kiểu phân công theo lĩnh vực ở [KD3.6](lesson:kd-mixtures), không phải trộn xác suất của hai thầy ở mọi câu.

Đây là loss cộng theo trọng số α mà [MI1](lesson:mi-objectives) đã viết, với hai teacher:

$$L(w)=\alpha\,(w\cdot a-w_A\cdot a)^2+(1-\alpha)\,(w\cdot b-w_B\cdot b)^2$$

Trong đó a và b là hai đầu vào, w_A và w_B là trọng số hai teacher. Mô hình đồ chơi này không có tiền tố, nên nó chưa cho thấy cái lợi của việc student tự viết rồi mới được chấm. Phần đó nằm ở [bài 3](lesson:opd) và [OD2](lesson:od-state-coverage): teacher chỉ chữa được lỗi mà student thật sự gặp.

## Gộp là chọn một điểm mà nhắm mắt
Có người sẽ cãi: vặn hệ số là được. Đúng, trong ví dụ này nếu lấy 3,5 lần τ_A cộng 3,33 lần τ_B thì ra đúng (3; −4). Nhưng làm sao biết phải là 3,5 và 3,33? Không có gì trong hai file trọng số nói cho bạn. Phải có vài câu hỏi thật để đo, và khi đã đo thì bạn không còn gộp mù nữa. [Một bài báo gần đây](https://arxiv.org/abs/2512.21288) nói thẳng ra điều này: họ viết lại bài toán gộp thành chưng cất nhiều thầy trên một ít dữ liệu không nhãn.

MI1 dạy ta coi gộp năng lực là bài toán nhiều mục tiêu, có một đường biên Pareto gồm những phương án không ai hơn hẳn. Ta hay hình dung mỗi công thức gộp là một điểm trên đường biên ấy. Thực ra còn lỏng hơn: công thức gộp chọn một điểm **mà không nhìn loss nào**, nên điểm ấy chưa chắc nằm trên đường biên. Bản cộng (1,5; −0,5) thua hẳn (3; −4) ở cả hai việc.

Cũng đừng vội kết luận chưng cất luôn thắng. Cho hai teacher trái ý nhau trên **cùng một đầu vào**: A muốn 3, B muốn −1. Với α = 0,5 student trả lời 1, sai 2 ở mỗi bên. Với α = 0,75 nó trả lời 2, sai 1 và 3. Đây là ví dụ θ = ±1 của MI1 mặc áo khác. Thêm GPU không gỡ được nó. Muốn gỡ, prompt phải cho student biết đang phục vụ ai, như [MI3](lesson:mi-conditioning-composition) đã bàn.

## Mỗi bên đòi gì, tốn gì
**Gộp trọng số** đòi các bản cùng kiến trúc và cùng gốc, vì lý do hoán vị nơ-ron ở MG1. Đổi lại, nó không cần dữ liệu huấn luyện và chạy được trên CPU. Khi kết quả tệ, bạn chỉ có vài hệ số để vặn.

**MOPD** không đòi teacher cùng kiến trúc. Teacher chỉ cần chấm được đúng token mà student đã viết, theo các quy ước ở [KD4](lesson:kd-contracts). [MiMo-V2-Flash](https://arxiv.org/html/2601.02780v2) dùng lẫn bản RL, bản SFT và cả chính student làm teacher. Khác tokenizer thì khó hơn, và [MR7](lesson:mr7) có vài cây cầu. Nó tốn rollout và lượt hỏi teacher. Tính nhẩm: 5 lĩnh vực, mỗi lĩnh vực 2.000 prompt, mỗi câu 800 token là 8.000.000 token student phải viết và teacher phải đọc, chỉ cho một lượt. Hỏi ít vị trí hơn cũng chưa chắc rẻ hơn, xem [OD3.5](lesson:od-query-design). Nó cũng không bảo đảm thành công, nhưng khi một lĩnh vực tụt, bạn thấy nó tụt và có dữ liệu để dạy thêm.

**Huấn luyện đa nhiệm** từ đầu là mốc thứ ba hay bị quên. Nếu còn dữ liệu của mọi việc, hãy trộn lại và huấn luyện một mô hình. Trong thí nghiệm bảy việc trên T5-Large của [bài TIES](https://arxiv.org/abs/2306.01708), cách này đạt 88,1, còn TIES đạt 76,9. Gộp trọng số ra đời cho lúc dữ liệu ấy không còn hoặc không được phép dùng chung.

## Gộp trước, chưng cất sau
Hai đường không loại trừ nhau. Gộp gần như miễn phí, vậy lấy bản gộp làm điểm xuất phát rồi chưng cất ngắn để chữa phần bị nhiễu. Trong lab, đưa cả hai sai số xuống dưới 0,1 cần 57 bước nếu đi từ mô hình gốc, 51 bước từ bản cộng, 47 bước từ TIES, và 22 bước từ bản cộng với hệ số 3.

Để ý cặp ở giữa. Bản cộng và bản TIES có cùng tổng sai số 3,5, vậy mà số bước khác nhau. Điểm lúc xuất phát không nói hết quãng đường còn lại. Một bài báo tháng 9 năm 2026, [No Pain, More Gain](https://arxiv.org/abs/2609.34745), gặp đúng chuyện này trên LLM thật. Họ khởi tạo student của MOPD bằng bản gộp các teacher cùng gốc, và thấy điểm ban đầu không dự đoán được đáng tin điểm sau khi chưng cất. Có hệ số tốt nằm ngoài khoảng trung bình thông thường, tức tổng các hệ số vượt 1.

Cách họ đề xuất là gộp đều để bắt đầu, rồi trong lúc chưng cất, việc nào phục hồi chậm thì cộng thêm một ít task vector của việc ấy. Với Qwen3-4B và năm lĩnh vực, mức phục hồi trung bình (0 là mô hình gốc, 100 là ngang teacher) được báo cáo là 42,8 khi chưng cất từ gốc, 53,8 từ bản gộp đều, 59,0 từ một chặng SFT, và 86,9 với cách của họ. Đó mới là một thiết lập, và bài còn rất mới. Trước đó, [Representation Surgery](https://arxiv.org/abs/2402.02705) cũng gộp xong rồi học thêm một phần nhỏ để kéo biểu diễn bên trong về gần từng mô hình riêng.

## Chọn đường theo điều bạn đang có
Hãy đi từ trên xuống và dừng ở dòng đầu tiên khớp với bạn:
- **Còn đủ dữ liệu mọi việc và còn ngân sách:** huấn luyện đa nhiệm, hoặc ít nhất dùng nó làm mốc so sánh.
- **Các teacher khác gốc hoặc khác kiến trúc:** bỏ qua gộp trọng số. Chưng cất.
- **Cùng gốc, không GPU, không prompt:** gộp trọng số. Xin cho được vài chục câu mỗi việc để chọn hệ số và để biết việc nào hỏng.
- **Cùng gốc, có prompt, GPU ít:** gộp trước, đo từng việc, rồi chỉ chưng cất thêm cho những việc tụt, kèm một ít prompt của các việc còn lại để chúng khỏi bị quên.
- **Cần cam kết "không việc nào tụt quá 2 điểm":** không cách nào hứa trước được. Chọn đường có vòng đo và sửa, tức có chưng cất, và viết ngưỡng ra trước như [MI1.6](lesson:mi-objectives) đã làm.

Trước cả danh sách ấy có một câu phải hỏi: các teacher có bù cho nhau không? Ở [MI2](lesson:mi-teacher-complementarity), hai teacher sai trùng y hệt nhau thì ghép kiểu nào cũng không thêm được bài nào.

Và trong mọi trường hợp, bản gộp là đối thủ rẻ nhất để đặt vào bảng so sánh. Một lần chạy MOPD tốn vài ngày mà không hơn bản gộp làm trong một buổi chiều thì phải biết điều đó.

## Câu hỏi để ngỏ
Chưng cất tìm ra (3; −4) vì hai đường thẳng có giao điểm. Với một mạng thật và năm teacher, có tồn tại bộ trọng số khớp cả năm không? [KD5](lesson:kd-capacity) nói về lúc student không đủ sức chứa, nhưng không ai cho sẵn bạn câu trả lời.

Và một câu nữa. Nếu bản gộp tốt nhất là bản dễ học tiếp nhất chứ không phải bản có điểm cao nhất, thì đo "dễ học tiếp" bằng gì mà không phải chưng cất thử? Hiện chưa có thước đo nào được mọi người thống nhất dùng.
