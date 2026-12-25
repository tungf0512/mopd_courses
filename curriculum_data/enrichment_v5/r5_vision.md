# vl-vit-clip
## Một bức ảnh dài 50.176 chữ
Tokenizer biến câu "con mèo nằm trên ghế" thành vài token, và Transformer đọc vài token ấy. Giờ bạn đưa cho nó một tấm ảnh vuông, mỗi cạnh 224 pixel. Cách thẳng nhất là coi mỗi pixel là một token. Chuỗi khi ấy dài 224 × 224 = 50.176, và bảng điểm attention ở [F6](lesson:g1-attn) có khoảng 2,5 tỉ ô cho mỗi head ở mỗi tầng. Quá đắt cho một tấm ảnh nhỏ.

Vậy phải gom pixel lại trước khi đưa vào. Bài này làm hai việc: biến ảnh thành một dãy token đủ ngắn, rồi dạy cho dãy ấy mang nghĩa bằng chính những câu chữ người ta viết kèm ảnh.

## Cắt ô, duỗi ra, nhân một ma trận
Vision Transformer, gọi tắt là ViT, làm rất ít việc. Nó cắt ảnh thành các ô vuông 16 × 16 pixel. Mỗi cạnh được 224 / 16 = 14 ô, nên cả ảnh có 14 × 14 = 196 ô. Mỗi pixel có ba số đỏ, lục, lam, vì thế một ô duỗi thẳng ra là 16 × 16 × 3 = 768 số. Lấy dãy số ấy nhân với một ma trận E học được, ta có vector của ô, dài D số. Đó là token ảnh.

$$z_i=x_iE+p_i,\qquad i=1,\dots,196$$

Ở đây xᵢ là ô thứ i đã duỗi thẳng, còn pᵢ là vector vị trí, lát nữa ta bàn tới. Với D = 768 như bản ViT-Base, phép chiếu này có 590.592 tham số kể cả bias. Hai số 768 trùng nhau là tình cờ: một bên đếm số trong ô ảnh, bên kia là chiều ẩn của mô hình.

Bạn đã gặp phép nhân này rồi. Ở [EM1](lesson:em-lookup), tra bảng embedding chính là nhân một vector one-hot với bảng E. Token chữ chọn đúng một hàng, còn ô ảnh pha trộn mọi hàng theo độ sáng của từng pixel. Vì thế token ảnh **không có số thứ tự trong từ điển nào cả**. [VL2](lesson:vl-connector) sẽ cần tới điều này. Nó cũng là một phép tích chập ở [N2](lesson:n-dl), với bộ lọc 16, bước nhảy 16: công thức kích thước cho (224 − 16)/16 + 1 = 14.

## Ảnh to gấp đôi, bảng điểm to gấp mười sáu
Muốn nhìn rõ hơn, bạn đưa ảnh 448 × 448 và giữ ô 16. Mỗi cạnh giờ có 28 ô, cả ảnh có 784 token, gấp bốn. Bảng điểm attention đi từ 196² = 38.416 lên 784² = 614.656 ô, gấp mười sáu.

$$L=\left(\frac{R}{P}\right)^2,\qquad \text{số ô của bảng điểm}=L^2=\left(\frac{R}{P}\right)^4$$

R là cạnh ảnh, P là cạnh ô. Phần MLP trong khối Transformer xử lý từng token một nên chỉ tốn gấp bốn. Sau này [S1](lesson:sys-accounting) sẽ dạy bạn đếm chi phí của từng phần như thế.

Chiều ngược lại cũng có giá. Ô 32 chỉ cho 49 token, rất rẻ, nhưng mọi thứ nằm trong 32 × 32 pixel bị ép vào một vector ngay từ bước đầu. Một dòng chữ cao 8 pixel rất dễ mất ở đó.

## Chỗ đứng của ô, và cái giá của việc không biết gì về ảnh
Xáo trộn 196 ô rồi đưa vào, không kèm vị trí. Ở [PE1](lesson:pe-families) ta đã thấy attention không có mask chỉ xáo đầu ra theo, nên trung bình các vector không đổi. Lab thử phép cộng ấy trên bốn ô: hai kết quả giống hệt.

ViT chọn cửa thứ nhất của PE1: cộng một vector vị trí học được. Nó còn thêm một token trống ở đầu, gọi là [class], để gom ý cả ảnh, nên bảng vị trí của ViT-Base có 197 hàng. Trong một phép thử của [bài báo ViT](https://arxiv.org/abs/2010.11929) với năm ảnh mẫu mỗi lớp, bỏ vị trí thì đúng 61,4%, có vị trí thì 64,2%. Cho hẳn tọa độ hàng và cột cũng chỉ được 64,0%, một dấu hiệu cho thấy mô hình tự học được cấu trúc hai chiều từ số thứ tự.

Đó là khác biệt lớn với CNN. Bộ lọc của N2 chỉ nhìn vùng lân cận và dùng chung ở mọi chỗ, hai giả định đúng với ảnh được cài sẵn. ViT phải học chúng từ dữ liệu. Khi chỉ học trên ImageNet, bản lớn ViT-L/16 đạt 76,5%, kém cả bản nhỏ ViT-B/16 với 77,9%. Khi học trước trên 300 triệu ảnh, thứ tự đảo lại: 87,1% so với 84,2%. Ít ví dụ thì giả định sẵn có lợi, nhiều ví dụ thì sự tự do có chỗ dùng.

## Ba ảnh, ba câu, sáu lượt chọn
Token đã có, giờ cần dạy cho chúng nghĩa. Nhãn "mèo", "chó" do người gán thì đắt và ít thông tin. [CLIP](https://arxiv.org/abs/2103.00020) dùng 400 triệu cặp ảnh và câu chữ lấy từ Internet. Một bộ mã hóa đọc ảnh, một bộ đọc chữ, mỗi bên trả ra một vector dài 1 trong cùng một không gian. Cặp đúng phải nằm gần nhau hơn mọi cặp ghép chéo trong batch.

Loss chính là trò chọn câu ghép cặp ở [EM3](lesson:em-sentence), mục EM3.3, chơi hai chiều: ảnh chọn chữ, rồi chữ chọn ảnh.

$$\mathcal L=\frac1{2N}\sum_{i=1}^{N}\left[-\log\frac{e^{s_{ii}/\tau}}{\sum_j e^{s_{ij}/\tau}}-\log\frac{e^{s_{ii}/\tau}}{\sum_j e^{s_{ji}/\tau}}\right]$$

Thử với batch ba cặp tự đặt: chó, mèo trên ghế, ghế trống. Cosine của ba ảnh với ba câu theo đúng thứ tự ấy là:

- ảnh chó: 0,9 · 0,3 · 0,1
- ảnh mèo trên ghế: 0,2 · 0,8 · 0,6
- ảnh ghế trống: 0,1 · 0,5 · 0,7

Lấy nhiệt độ τ = 0,2, tức nhân mọi số với 5. Hàng thứ hai thành 1, 4, 3. Lũy thừa: 2,72, 54,60 và 20,09, tổng 77,40. Xác suất chọn đúng là 54,60 / 77,40 = 0,705, loss −ln 0,705 = 0,349. Làm cả ba hàng rồi lấy trung bình, chiều ảnh chọn chữ được 0,255.

Giờ đọc theo cột. Câu "ghế trống" thấy ảnh ghế trống 0,7 và ảnh mèo trên ghế 0,6, vì ảnh kia cũng có ghế. Nó chỉ chọn đúng với xác suất 0,604, loss 0,505. Chiều chữ chọn ảnh trung bình 0,273, và loss CLIP là (0,255 + 0,273) / 2 = 0,264.

Người mới hay nghĩ một chiều là đủ, vì cặp đúng thì từ phía nào cũng đúng. Lấy hai ảnh với cosine 1,0 · 0,8 và 0,1 · 0,7. Ảnh nào cũng chọn đúng chữ. Nhưng câu thứ hai thấy ảnh thứ nhất 0,8, cao hơn ảnh của nó 0,7, nên chọn nhầm. Chỉ softmax theo cột mới phạt lỗi này.

Vì sao phải có nhiệt độ? Cosine kẹt trong khoảng từ −1 tới 1. Với τ = 1, batch trên cho loss 0,805 dù ảnh nào cũng chọn đúng. CLIP để mô hình tự học τ, bắt đầu từ 0,07, và chặn không cho nhân quá 100 lần.

## Phân loại mà không cần ảnh mẫu
Hàng thứ hai vừa rồi đã là một bộ phân loại. Viết ba câu "một bức ảnh về con chó", "… về con mèo trên ghế", "… về chiếc ghế trống", mã hóa chúng, rồi xem ảnh gần câu nào nhất: 3,5%, 70,5%, 25,9%. Muốn thêm một lớp thì viết thêm một câu. Bài báo cho biết trên ImageNet, cách này ngang độ chính xác của ResNet-50 gốc, mạng đã học từ 1,28 triệu ảnh có nhãn của chính bộ ấy. Chỉ riêng việc viết "A photo of a …" thay cho một từ trơ trọi đã thêm 1,3 điểm, vì chữ trên mạng thường là cả câu.

Con số 70,5% dễ bị đọc thành "máy tin 70,5% là có mèo trên ghế". Thêm câu thứ tư "ghế sofa" có cosine 0,7, xác suất của câu đúng tụt xuống 49,4% trong khi bức ảnh vẫn thế. Mẫu số của softmax có thêm một số hạng, giống lúc thêm token vào từ điển ở EM1.6. Con số ấy chỉ so các câu bạn đưa ra với nhau.

## Hỏi từng cặp một: SigLIP
Softmax bắt mỗi ảnh phải thấy mọi câu trong batch thì mới tính được mẫu số. [SigLIP](https://arxiv.org/abs/2303.15343) đổi câu hỏi. Với từng cặp, nó chỉ hỏi: đây có phải một cặp không?

$$\ell_{ij}=-\log\sigma\big(y_{ij}(t\,s_{ij}+b)\big),\qquad y_{ij}=+1\text{ nếu }i=j,\ -1\text{ nếu không}$$

Ở [IT3](lesson:it-logloss) bạn đã thấy đổi softmax sang sigmoid là đổi luôn câu hỏi, và negative sampling ở [EM2](lesson:em-objectives) cũng hỏi "thật hay bịa" theo kiểu này. Lấy t = 5, b = −3. Cặp đúng của ảnh mèo có 5 × 0,8 − 3 = 1, xác suất 0,731, loss 0,313. Ghép ảnh mèo với "ghế trống" được đúng 0, xác suất 0,5, loss 0,693. Cộng cả chín cặp rồi chia cho 3 là 0,881.

Batch 32.768 thì mỗi cặp đúng đi kèm 32.767 cặp sai. Nếu lúc đầu cặp nào cũng được 50%, loss gần như chỉ do các cặp sai quyết định. Tác giả khởi tạo b = −10 với t = 10, để mô hình bắt đầu bằng niềm tin rằng hầu hết các cặp đều không khớp.

## Những câu hỏi CLIP trả lời kém
Chính bài báo CLIP kể ra: đếm vật trong ảnh thì yếu, đoán chiếc xe gần nhất cách bao xa thì có lúc gần như đoán bừa. Trên chữ số viết tay MNIST nó chỉ đúng 88%, thua cả hồi quy logistic chạy thẳng trên pixel.

Một phần lý do nằm ngay trong loss. Muốn thắng trò chọn câu, thường chỉ cần nhận ra "mèo" và "ghế". Batch hiếm khi có cả "mèo trên ghế" lẫn "ghế trên mèo", nên không có gì ép mô hình học ai ở trên ai. [Yuksekgonul và cộng sự](https://arxiv.org/abs/2210.01936) kiểm tra trên hơn 50.000 ca và thấy nhiều mô hình ảnh và chữ gần như không để ý trật tự từ, giống chiếc túi từ "chó cắn người" ở F6.6. Họ thêm vào batch những câu sai được viết khó có chủ đích, và kết quả khá lên.

Còn một giới hạn khác: cả bức ảnh bị nén thành một vector. Để hỏi "có mấy chiếc cốc", ta muốn giữ lại cả dãy token ảnh và đưa cho một mô hình biết trả lời bằng lời. VL2 làm việc đó. Trong lúc chờ, thử nghĩ xem: nếu bạn phải viết câu sai để dạy CLIP biết đếm, bạn sẽ viết những câu nào, và lấy đâu ra chúng cho 400 triệu ảnh?

# vl-connector
## Hai chiếc máy chưa nói chuyện được với nhau
Bạn có một bộ mã hóa ảnh đã học xong như ở [VL1](lesson:vl-vit-clip), và một LLM trò chuyện rất giỏi. Đưa vào ảnh cạnh 336 pixel, cắt ô 14, bộ mã hóa trả ra 24 × 24 = 576 vector, mỗi vector 1.024 số. LLM thì chờ một dãy vector dài 4.096 số.

Nhìn lại [EM1](lesson:em-lookup): việc đầu tiên LLM làm với chữ là tra bảng, đổi mỗi ID thành một hàng của bảng embedding. Từ đó về sau nó chỉ thấy vector. Đặt vào dãy một vector không lấy từ bảng, các tầng phía trên vẫn tính bình thường. Ta chỉ cần một **lớp nối** (projector hay connector) tạo ra những vector đủ số chiều và nằm ở vùng mà LLM đọc hiểu được.

Ta lấy cả dãy 576 vector, không lấy một vector chung cho cả ảnh như lúc so cosine trong CLIP. VL1 đã cho thấy ép ảnh thành một vector thì mất chỗ đứng và số lượng.

## Cách thứ nhất: đổi từng token một
Đơn giản nhất là nhân từng vector với một ma trận 1.024 × 4.096. Kể cả bias, nó có 4.198.400 tham số. [LLaVA](https://arxiv.org/abs/2304.08485) bản đầu dùng đúng cách này. Bản [1.5](https://arxiv.org/abs/2310.03744) thay bằng MLP hai lớp và thấy điểm nhích lên. MLP này có khoảng 21 triệu tham số, bằng 0,3% của một LLM 7 tỉ tham số.

Lớp này hay được gọi là "phép chiếu", nhưng nó không hạ vuông góc như hình chiếu ở [LA2](lesson:la-projection). Số token giữ nguyên: 576 vào, 576 ra.

## Cách thứ hai: 32 câu hỏi cho 576 ô
Cross-attention ở [TF1](lesson:tf-architectures) cho phép một dãy hỏi một dãy khác có độ dài khác. Vậy hãy tạo 32 vector học được, dùng làm query, và lấy 576 token ảnh làm key và value. Bảng điểm có 32 × 576 = 18.432 ô, và đầu ra luôn là 32 token, ít hơn 18 lần. Q-Former của [BLIP-2](https://arxiv.org/abs/2301.12597) dùng 32 query như thế. Perceiver Resampler của [Flamingo](https://arxiv.org/abs/2204.14198) trả về 64 token dù ảnh hay video dài bao nhiêu.

Nén thì có giá. Ở [AT1](lesson:at-operator) bạn đã thấy đầu ra của một head là trung bình có trọng số của các value. Trong thiết kế này, 32 query được học chung cho mọi ảnh, chưa biết người dùng sắp hỏi gì. Nếu câu hỏi rơi vào một dòng chữ mà không query nào để ý, LLM không có cách nào quay lại nhìn. Nhóm LLaVA-1.5 cũng nhận xét rằng với lượng dữ liệu tương đương, bộ rút gọn hội tụ chưa hiệu quả bằng cách đổi từng token.

BLIP-2 coi 32 vector ấy như những prompt mềm: lời dặn viết bằng vector thay cho chữ. Bạn sẽ gặp lại chúng ở [MR12](lesson:mr12).

## Lớp nối mới toanh có thể kéo hỏng LLM
Lớp nối được khởi tạo ngẫu nhiên. Cách khởi tạo tốt ở [F5](lesson:g1-backprop) giữ cho tín hiệu không nổ, chứ chưa cho nó nghĩa. Những token ảnh đầu tiên là rác, LLM trả lời sai bét, và gradient rất lớn.

Hãy thu cả hệ về một mô hình đồ chơi hai con số. LLM là φ = 2: chữ có giá trị 1 thì đầu ra đúng là 2. Lớp nối là p = −1. Ảnh là z = 1, và đáp án cho ảnh là 4.

$$L=\tfrac12 e^2,\quad e=\varphi pz-4,\qquad \frac{\partial L}{\partial p}=e\,\varphi z,\qquad \frac{\partial L}{\partial\varphi}=e\,pz$$

Đầu ra đang là −2, sai số e = −6. Gradient của lớp nối là −12, của LLM là +6. Với learning rate 0,1, p đi tới 0,2, còn φ rơi từ 2 xuống 1,4. Chỉ một ví dụ về ảnh đã làm hỏng câu chữ mà LLM vốn trả lời đúng.

Chạy tiếp thì loss của ảnh về 0, nhưng φ dừng ở 2,186, không trở lại 2. Nếu chỉ nhìn loss của ảnh, bạn không biết phần chữ đã lệch.

Bây giờ cho LLM đứng yên. Gradient vẫn đi *qua* φ để về lớp nối, đúng như F5.11 đã nói: đóng băng tham số không chặn gradient. Sau 10 bước p = 1,982, chữ vẫn đúng 2. Lúc này gradient tới φ chỉ còn −0,072, nhỏ hơn lúc đầu 83 lần. Bây giờ mới mở khóa LLM.

## Hai giai đoạn trong thực tế
LLaVA đi đúng thứ tự ấy:

- **Giai đoạn một.** Bộ mã hóa ảnh và LLM đứng yên, chỉ dạy lớp nối. Dữ liệu là khoảng 595 nghìn cặp ảnh và chú thích, một lượt, learning rate 0,002.
- **Giai đoạn hai.** Dạy lớp nối cùng LLM trên 158 nghìn mẫu hỏi đáp và chỉ dẫn về ảnh, learning rate 0,00002, nhỏ hơn một trăm lần. Bộ mã hóa ảnh vẫn đứng yên.

Trên bộ câu hỏi khoa học ScienceQA, bỏ giai đoạn một làm độ chính xác của họ giảm từ 90,92% xuống 85,81%. Flamingo còn thận trọng hơn: LLM đứng yên suốt, và các tầng cross-attention chen thêm được nhân với một cánh cửa khởi đầu bằng 0. Nhờ lối đi thẳng ở F5.6, nhánh mới bằng 0 thì tín hiệu cũ đi qua nguyên vẹn, nên lúc mới lắp mô hình trả lời y hệt LLM cũ.

Chuyện học cái mới mà hỏng cái cũ sẽ còn quay lại. [MT3](lesson:mt-continuation-retention) bàn kỹ về nó, và [bài 7](lesson:mimo) có một cách chống khác: giữ một bản chụp đóng băng của chính mô hình đang học làm cái neo.

## Token ảnh là tiền, tiêu vào đâu?
Bạn chụp một hóa đơn 1.344 × 1.344 pixel, chữ cao 12 pixel. Thu cả ảnh về 336, chữ còn 3 pixel, và mỗi ô 14 pixel phủ một vùng 56 pixel gốc, tức mấy dòng chữ chồng trong một token. Rất khó đọc.

Cách chữa là đưa ảnh về 672 × 672, cắt thành 2 × 2 mảnh 336, mã hóa riêng từng mảnh. Chữ giờ cao 6 pixel. Người ta kèm thêm một bản thu nhỏ của cả ảnh, vì một vật nằm vắt qua hai mảnh thì không mảnh nào thấy trọn. [LLaVA-NeXT](https://llava-vl.github.io/blog/2024-01-30-llava-next/) dùng lưới 2 × 2 như vậy, cùng các lưới dài cho ảnh dẹt.

Tính lại chi phí: 5 mảnh × 576 = 2.880 token. Bảng điểm attention lớn gấp 25 lần so với một ảnh 576 token. Khi sinh chữ, LLM phải nhớ key và value của từng token, như F6.5 đã kể. Với mô hình 8 tỉ tham số mà bạn sẽ gặp ở [S1](lesson:sys-accounting), mỗi token tốn 128 KiB, nên một ảnh chiếm 360 MiB. [KV2](lesson:kv-layout) sẽ tính kỹ khoản này. Với ngữ cảnh 8.192 token, hai ảnh như thế đã hết 5.760, còn 2.432 token cho toàn bộ cuộc trò chuyện.

Câu hỏi "đây là con gì" thường không cần tới năm mảnh, còn "tổng tiền là bao nhiêu" thì cần.

## Chấm chữ, đừng chấm ảnh
Chuỗi huấn luyện có 576 token ảnh, 12 token câu hỏi và 5 token trả lời, tất cả 593. Loss đoán token tiếp theo chỉ tính trên 5 token cuối, tức 0,8% chuỗi. Token ảnh không có ID trong từ điển, nên không có đáp án nào để so. Câu hỏi thì do người dùng viết, mô hình không cần học viết ra nó. [SF2](lesson:sft-data) sau này dùng cùng chiếc mặt nạ ấy cho hội thoại.

Không chấm token ảnh, nhưng lớp nối vẫn học. Năm token trả lời đã nhìn vào token ảnh qua attention, nên loss của chúng gửi gradient ngược về đó rồi về lớp nối.

## Chiếc nĩa không hề có trong ảnh
Bạn đưa ảnh bàn ăn có đĩa và hỏi có gì trên bàn. Mô hình kể cả một chiếc nĩa không hề có. Đây là **ảo giác vật thể**, và Bayes ở [PB1](lesson:pb-events) giải thích được một phần.

Giả sử trong 100 bàn ăn, 80 bàn có nĩa. Ảnh thì mờ: bàn có nĩa vẫn có 40% khả năng trông như không, bàn không có nĩa thì 80%. Ta nhìn và không thấy nĩa. Trường hợp ấy gồm 80 × 0,4 = 32 bàn có nĩa và 20 × 0,8 = 16 bàn không có. Không thấy, mà vẫn 67% là có. Với ảnh nét, bàn có nĩa chỉ 10% trông như không, ta được 8 so với 16, còn 33%. Các con số này là tự đặt, để thấy cơ chế: phần ngôn ngữ mang thói quen mạnh, và bằng chứng yếu từ ảnh không lật được nó.

[POPE](https://arxiv.org/abs/2305.10355) đo lỗi này bằng câu hỏi "có … trong ảnh không?" trên 500 ảnh. Vật vắng mặt được chọn theo ba kiểu: ngẫu nhiên, hay gặp, và hay đi kèm với thứ có trong ảnh. Mỗi kiểu là một đề 3.000 câu, một nửa đáp án là có. Kiểu cuối khó nhất. InstructBLIP đúng 88,73% ở kiểu ngẫu nhiên và chỉ 74,37% ở kiểu đi kèm.

Trước khi tin một con số F1, hãy thử một máy luôn nói "có". Precision 50%, recall 100%, và theo công thức ở [N1](lesson:n-ml), F1 bằng 66,7%. Trong bảng POPE, LLaVA bản đầu được F1 66,98% ở kiểu đi kèm. Dựng lại số đếm sẽ thấy nó nói "có" 2.973 lần trên 3.000, trong đó 1.475 lần là bịa. Điểm gần như trùng với chiếc máy gật đầu, nên hãy luôn đọc F1 cùng tỉ lệ nói có. Nếu ai đó dùng F1 ấy làm phần thưởng để huấn luyện, chỉ cần gật đầu là có sẵn hai phần ba số điểm. Sau này [B6](lesson:b-reward) sẽ kể chuyện gì xảy ra khi ấy.

## Cùng bộ khung, việc khác
Bộ khung bộ mã hóa, lớp nối, LLM còn dùng được ở chỗ khác. Sau này, trong [W5](lesson:wm-vla), OpenVLA ghép đặc trưng ảnh từ DINOv2 và SigLIP với Llama 2, rồi cho mô hình viết ra hành động của robot dưới dạng token. Loss khi ấy tính trên token hành động.

Khi mô hình nói sai về ảnh, lỗi có thể do bộ mã hóa không nhìn thấy, do lớp nối làm mất, hoặc do LLM nghiêng về thói quen. Hãy nghĩ ra một phép thử tách được ba khả năng ấy. Gợi ý: bạn có thể huấn luyện một bộ phân loại nhỏ ngay trên các vector trước và sau lớp nối.
