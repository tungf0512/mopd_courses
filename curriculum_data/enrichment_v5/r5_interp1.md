# in-probes
## Câu trả lời sai, còn bên trong thì sao?
Bạn hỏi một mô hình thủ đô của Úc, nó đáp Sydney. Đầu ra chỉ có vậy. Nhưng trước khi viết chữ ấy, mô hình đã tính hàng nghìn con số ở mỗi lớp. Biết đâu trong đó có dấu hiệu cho thấy câu này sai, chỉ là nó không lọt ra ngoài. Muốn biết, ta phải đọc các con số ở giữa.

Chỗ tiện nhất để đọc thì [F7](lesson:g1-block) đã chỉ ra: cuốn sổ chuyền tay tên là **residual stream**. Mỗi token có một vector, lớp nào cũng đọc vector ấy rồi cộng thêm phần của mình. [TF3](lesson:tf-block-geometry) viết việc này là h' = h + F(N(h)). Cộng dồn từ đầu tới lớp thứ L, ta được

$$h_L=h_0+\sum_{\ell=1}^{L}\Delta_\ell$$

trong đó h₀ là embedding của token, còn Δ thứ ℓ là phần lớp ℓ ghi thêm. Vector h ở một lớp gọi là **activation** của lớp đó. Vì các lớp chỉ cộng vào cùng một chỗ, thứ được ghi sớm có thể còn nằm lại tới tận lớp cuối.

## Bốn câu, bốn điểm, một hướng
Ta thu nhỏ bài toán cho vừa tờ giấy. Giả sử activation chỉ có hai số. Bạn cho mô hình đọc hai câu đúng (A, B) và hai câu sai (C, D), rồi ghi lại activation ở token cuối. Đây là số tự đặt, không phải số đo:

- câu đúng: A = (3; 1), B = (1; 3);
- câu sai: C = (2; 0), D = (0; 2).

Thử đọc riêng số thứ nhất. Người ta hay gọi một tọa độ như vậy là một neuron. Hai câu đúng cho 3 và 1, hai câu sai cho 2 và 0. Chúng xen kẽ nhau, nên đặt ngưỡng ở đâu cũng chỉ đúng 3 trên 4. Neuron thứ hai cũng vậy.

Giờ đọc cả hai cùng lúc. Trung bình của nhóm đúng là (2; 2), của nhóm sai là (1; 1). Mũi tên nối từ nhóm sai sang nhóm đúng là w = (1; 1). Lấy tích vô hướng của w với từng điểm:

$$w\cdot A=3+1=4,\quad w\cdot B=1+3=4,\quad w\cdot C=2+0=2,\quad w\cdot D=0+2=2$$

Đặt ngưỡng ở giữa, bằng 3, là tách đúng cả bốn câu. Khái niệm "câu đúng" không nằm ở neuron nào, nó nằm dọc theo **một hướng**.

Bạn đã gặp cả hai mảnh ghép này. Tích vô hướng đo hai vector cùng chiều tới đâu ở [B1](lesson:b-linalg). Còn việc ép cả một điểm xuống một đường thẳng là phép chiếu ở [LA2](lesson:la-projection): chiếu xuống đường đi theo w, hai câu đúng rơi trùng vào một chỗ, hai câu sai rơi trùng vào chỗ khác.

## Probe là một bài hồi quy logistic
Với bốn điểm thì vẽ tay được. Với vài nghìn câu và vài nghìn chiều, ta để máy tìm hướng. **Probe** tuyến tính là một bộ phân loại nhỏ đặt lên activation của một mô hình đã đóng băng:

$$p(\text{đúng}\mid h)=\sigma(w\cdot h+b)$$

Đây là hồi quy logistic ở [N1](lesson:n-ml), giữ nguyên cả loss và gradient, chỉ thay đầu vào bằng h. Mô hình lớn không đổi một tham số nào. Alain và Bengio đề xuất cách làm này năm 2016 cho mạng xử lý ảnh, và gọi các bộ phân loại nhỏ ấy là linear classifier probes.

Quy trình có bốn bước: chọn khái niệm và gán nhãn cho các câu, chạy mô hình để lưu activation ở một lớp, huấn luyện probe trên một phần câu, rồi chấm trên phần còn lại. Bước cuối là bài thi thật của [B3](lesson:b-general). Cần nó vì một lý do sắp hiện ra ngay đây.

## Probe giỏi hay mô hình giỏi?
Giữ nguyên bốn điểm A, B, C, D, nhưng lần này tung đồng xu để gán nhãn. Có 2⁴ = 16 cách gán. Nhãn bây giờ không còn nghĩa gì, vậy mà một đường thẳng vẫn tách đúng trọn vẹn 14 cách. Hai cách không tách được là khi hai điểm chéo nhau cùng nhãn: A với D một bên, B với C một bên. Gọi hai số của activation là x và y, rồi cho probe thêm một tham số nhân với x² − y². Bây giờ nó khớp cả 16. Với cách gán khó nhất, công thức x² − y² − 3x + 3y cho A và D điểm 2, cho B và C điểm −2.

Vậy "đúng 4 trên 4" gần như chẳng nói gì về mô hình. Probe đủ sức tự học thuộc nhãn.

Nhiều người nghĩ chuyện này chỉ xảy ra với probe phức tạp, còn probe tuyến tính thì an toàn. Nghĩ vậy cũng dễ hiểu, vì trên giấy một đường thẳng trông rất cứng. Nhưng số chiều làm nó mềm đi. Lab lấy 48 điểm ngẫu nhiên trong 64 chiều, gán nhãn bằng đồng xu. Probe tuyến tính đúng 100% trên 48 điểm ấy, và 48% trên điểm mới. Activation của LLM có hàng nghìn chiều, nên vài trăm câu có nhãn là quá ít để tin vào điểm huấn luyện.

## Bài đối chứng và selectivity
Chấm trên điểm mới vẫn chưa đủ. Cùng một từ thường xuất hiện ở cả hai phần dữ liệu. Probe có thể nhớ "từ này nhãn 1, từ kia nhãn 0" và vẫn đạt điểm cao trên câu mới.

Hewitt và Liang (2019) đề nghị một phép thử gọn: **bài đối chứng** (control task). Với mỗi loại từ, bốc một nhãn ngẫu nhiên rồi giữ cố định. Nhãn này không có trong ngôn ngữ, nên mô hình không thể đã học nó. Probe nào làm tốt bài đối chứng thì làm được nhờ trí nhớ của chính nó. Hiệu của hai điểm gọi là **selectivity**:

$$\text{selectivity}=\text{acc}_{\text{nhãn thật}}-\text{acc}_{\text{nhãn đối chứng}}$$

Lab dựng một mô hình đồ chơi có 20 loại từ, activation 6 chiều, sáu lớp đánh số từ 0 tới 5, khái niệm được ghi đậm dần. Ở lớp 4, probe tuyến tính đạt 100% với nhãn thật và 68,5% với nhãn đối chứng, selectivity 31,5 điểm. Probe thứ hai trả lời bằng nhãn của điểm gần nhất nó từng thấy. Nó cũng đạt 100% với nhãn thật, nhưng đạt luôn 99,4% với nhãn đối chứng. Selectivity còn 0,6 điểm: điểm 100% của nó không cho bạn biết gì về mô hình.

## Đi qua từng lớp
Huấn luyện một probe riêng cho mỗi lớp, ta thấy được khái niệm hiện ra ở đâu. Trong mô hình đồ chơi, probe tuyến tính đi từ 70,6% ở lớp 0, qua 81,3%, 92,5%, 98,8%, rồi 100% ở hai lớp cuối. Bài đối chứng thì quanh 68% đến 72% ở mọi lớp.

Để ý lớp 0. Ta dựng nó hoàn toàn không có khái niệm, vậy mà probe vẫn đúng 70,6%. Nếu chỉ nhìn con số ấy, bạn dễ viết rằng khái niệm đã xuất hiện từ embedding. Đặt cạnh bài đối chứng 69,6% thì thấy nó chỉ hơn 1 điểm.

Có một chỗ đáng nghĩ lâu hơn. Theo [IT2](lesson:it-dependence), xử lý dữ liệu không tạo thêm thông tin, nên activation của cả câu ở lớp 5 không thể biết nhiều hơn chính câu ấy ở đầu vào. Trong lab, loại từ cho biết trọn 1 bit về nhãn thật, và cũng trọn 1 bit về nhãn đối chứng. Thông tin tương hỗ không phân biệt được hai bài. Thứ mà đường cong đi lên kia đo được là thông tin **dễ lấy ra** tới đâu với một bộ đọc đơn giản. Bộ đọc nên đơn giản tới mức nào thì vẫn còn tranh luận, và bài tổng quan của Belinkov bàn kỹ chuyện này.

## Logit lens: xem dự đoán thành hình
Có một bộ đọc không cần huấn luyện. Lớp cuối biến h thành logit bằng cách nhân với ma trận đầu ra: mỗi token có một vector riêng, tích vô hướng càng lớn thì logit càng cao. Vì mọi lớp ghi vào cùng một dòng, ta thử đem ma trận ấy áp sớm vào h ở giữa chừng. Đó là **logit lens**, do nostalgebraist giới thiệu năm 2020 trên GPT-2.

Lấy ví dụ đồ chơi với câu "Thủ đô của Việt Nam là" và ba token: Hà Nội có vector (2; 0), Huế (0; 2), "là" (−1; −1). Ba lớp lần lượt ghi (0,2; 0,4), (0,4; 0,6) và (1,2; 0).

- Sau lớp 1, h = (0,2; 0,4), logit là 0,4; 0,8; −0,6. Softmax cho Hà Nội 35%, Huế 52%.
- Sau lớp 2, h = (0,6; 1,0). Huế lên 68%, Hà Nội còn 30%.
- Sau lớp 3, h = (1,8; 1,0). Hà Nội vọt lên 83%, Huế còn 17%.

Nhìn đầu ra, bạn chỉ thấy câu trả lời đúng. Nhìn qua các lớp, bạn thấy mô hình nghiêng về Huế suốt hai lớp đầu.

Cách này giả định các lớp giữa đã nói cùng "thứ tiếng" với lớp cuối, và điều đó không phải lúc nào cũng đúng. Belrose và cộng sự nhận xét logit lens hay cho kết quả chập chờn. Họ học thêm cho mỗi lớp một phép biến đổi affine, tức một ma trận và một vector cộng, trước khi chiếu ra từ vựng, rồi gọi nó là tuned lens. Nhưng đã học thêm thì câu hỏi cũ quay lại: phần nào do mô hình, phần nào do bộ đọc?

## Có mặt chưa có nghĩa là được dùng
Quay về bốn điểm. Giả sử phần sau của mô hình chỉ đọc activation theo hướng (1; −1). Với A nó đọc được 3 − 1 = 2. Giờ ta dời A đi (−1; −1), thành (2; 0), trùng khít với C. Điểm của probe rơi từ 4 xuống 2, nó đổi ý từ "đúng" sang "sai". Còn mô hình vẫn đọc được 2 − 0 = 2, không khác gì trước.

Probe đạt 4 trên 4, và khái niệm thật sự nằm trong activation. Nhưng mô hình này không hề dùng nó. Một probe tốt cho phép bạn viết "thông tin này đọc ra được ở lớp 4", chưa cho phép viết "mô hình dựa vào thông tin này". Đây cũng là lời nhắc ở IT2 rằng phụ thuộc không vẽ ra mũi tên nhân quả.

Muốn có mũi tên, phải làm đúng việc vừa rồi trên mô hình thật: sửa activation dọc theo hướng tìm được, rồi xem câu trả lời có đổi không. [IN3](lesson:in-interventions) làm việc đó.

# in-sae
## Một neuron, ba nghĩa
Ở [IN1](lesson:in-probes), bạn phải biết trước mình tìm khái niệm nào rồi mới gán nhãn được. Lần này ta muốn ngược lại: đưa vào một activation và hỏi trong đó có những gì.

Cách tự nhiên nhất là đọc từng neuron. Nhưng mở ra xem thì một neuron thường sáng lên với nhiều thứ chẳng liên quan gì nhau. Người ta gọi đó là neuron **đa nghĩa** (polysemantic). Có một lời giải thích khá đơn giản. Thế giới có rất nhiều thứ đáng ghi nhớ: tên riêng, dấu ngoặc đang mở, giọng mỉa mai, mã Python. Mỗi thứ như vậy ta gọi là một **feature**. Số neuron thì có hạn. Nếu mô hình cần nhiều feature hơn số chiều nó có, nó phải cho các feature dùng chung chỗ.

Cách dùng chung ấy tên là **xếp chồng** (superposition), và Elhage cùng cộng sự nghiên cứu nó trên những mô hình đồ chơi nhỏ tới mức nhìn thấu được. Ta làm một bản còn nhỏ hơn: ba feature trong hai chiều.

## Nhét ba feature vào hai chiều
Hai chiều chỉ có chỗ cho hai hướng vuông góc. Có ba feature thì đành đặt chúng lệch nhau 120 độ:

$$d_1=(1;\,0),\quad d_2=(-0{,}5;\,0{,}866),\quad d_3=(-0{,}5;\,-0{,}866)$$

Đọc theo cột thì thấy ngay neuron đa nghĩa: neuron thứ nhất nhận 1 từ feature 1 và −0,5 từ hai feature kia. Tích vô hướng của hai hướng bất kỳ là −0,5. Con số khác 0 này gọi là **nhiễu chéo**: bật một feature thì máy đọc của feature khác cũng rung theo.

Để đọc feature i, ta lấy tích vô hướng của activation với hướng i, rồi cho qua ReLU để bỏ phần âm. Thử ba trường hợp:

- Chỉ bật feature 1. Activation là (1; 0), đọc thô ra 1; −0,5; −0,5. Qua ReLU còn 1; 0; 0. Đúng hoàn toàn.
- Bật feature 1 và 2. Activation là (0,5; 0,866), đọc ra 0,5; 0,5; 0. Biết đúng ai đang bật, nhưng độ lớn mất một nửa.
- Bật cả ba. Ba mũi tên triệt tiêu nhau, activation là (0; 0). Mất sạch.

## Thưa tới đâu thì xếp chồng có lời?
Càng ít feature bật cùng lúc thì càng ít va chạm. Giả sử mỗi feature bật độc lập với xác suất p, độ lớn 1. Ta so hai chiến lược: xếp chồng cả ba, hoặc dành hai chiều cho hai feature và bỏ hẳn feature thứ ba (luôn đọc nó là 0). Sai số là kỳ vọng của tổng bình phương chênh lệch.

- p = 0,05: xếp chồng sai 0,0039, bỏ bớt sai 0,05.
- p = 0,2: 0,072 so với 0,2.
- p = 0,5: 0,5625 so với 0,5. Xếp chồng thành ra thiệt.

Điểm hòa nằm ở p khoảng 0,457. Dưới mức đó, nhét thêm feature rồi chịu nhiễu là lựa chọn tốt hơn. Phần lớn khái niệm trong ngôn ngữ rất thưa: hầu hết các token chẳng dính gì tới mã Python. Đó là lý do người ta tin mô hình thật cũng xếp chồng.

## PCA không gỡ được
Gỡ một mớ hướng trộn lẫn thì nghĩ ngay tới PCA ở [LA3](lesson:la-spectrum). Ta thử với p = 0,15. Tính ma trận hiệp phương sai của dữ liệu đồ chơi, ra 0,191 trên đường chéo và 0 ở ngoài. Hướng nào cũng có phương sai bằng nhau, nên PCA không có cớ gì để chọn hướng nào.

Vướng ở hai ràng buộc. Các thành phần chính phải vuông góc với nhau, và số thành phần không vượt quá số chiều. Ba feature lệch 120 độ phạm cả hai. Ta cần một công cụ cho phép **nhiều hướng hơn số chiều** và không đòi vuông góc.

## Từ điển và bộ mã thưa
Bỏ hai ràng buộc ấy thì gặp ngay chuyện ở [LA2](lesson:la-projection): nhiều ẩn hơn phương trình, vô số lời giải. Với activation (1; 0) và ba hướng trên, pseudoinverse chọn bộ hệ số ngắn nhất là (0,667; −0,333; −0,333). Dựng lại đúng, nhưng nó bảo cả ba feature đều tham gia. Bộ (1; 0; 0) cũng dựng lại đúng và nói đúng sự thật. Thứ phân biệt hai bộ mã là độ **thưa**, tức có bao nhiêu hệ số bằng 0.

**Sparse autoencoder** (SAE) biến ý đó thành một mạng nhỏ. Encoder đoán bộ mã f, decoder nhân f với một từ điển các hướng để dựng lại activation x:

$$f=\operatorname{ReLU}(W_e x+b_e),\qquad \hat x=W_d f+b_d,\qquad \mathcal L=\|x-\hat x\|^2+\lambda\sum_i f_i$$

Mỗi cột của W_d là một hướng trong từ điển, được giữ độ dài cố định. Số cột lớn hơn số chiều của x. Trong nghiên cứu Towards Monosemanticity, một lớp MLP có 512 neuron được tách bằng các từ điển từ 512 tới 131.072 feature, và phần lớn bài phân tích bản 4.096.

Số hạng cuối là phạt L1, nó đẩy các hệ số nhỏ về 0. Cái giá là hệ số lớn cũng bị co lại. Với một hệ số, tối thiểu (a − f)² + λf cho f = a − λ/2, nên khi λ = 0,4 thì a = 1 bị ghi thành 0,8. **TopK** đi đường khác: giữ k hệ số lớn nhất, đưa phần còn lại về 0, không co gì. Gao và cộng sự dùng cách này vì đặt thẳng được độ thưa, và báo cáo đường đánh đổi giữa sai số và độ thưa tốt hơn.

Đẩy tới cùng, cho k = 1 và bắt hệ số luôn bằng 1, mỗi activation chỉ được chọn đúng một hướng. Đó chính là K-means ở [CL1](lesson:cl-kmeans), với các tâm là từ điển. SAE nằm giữa K-means và PCA: được dùng vài hướng cùng lúc, nhưng chỉ vài.

## Từ điển lớn dần thì thấy gì?
Lab học từ điển trên 400 activation đồ chơi, mỗi activation chỉ được dùng một hướng (k = 1). Dữ liệu có ba feature. Riêng feature đầu có hai sắc thái, ở 76 và 104 độ; hai feature kia ở 210 và 330 độ.

- **3 hướng**: 91, 211, 332 độ, sai số 9,5%. Ba feature hiện ra khá đúng, hai sắc thái bị gộp làm một.
- **4 hướng**: hướng mới nằm ở 29 độ, sai số 6,9%. Không feature nào ở đó cả. Nó là tổng của feature đầu và feature 330 độ. Thỉnh thoảng hai cái bật cùng lúc, mà mỗi activation chỉ được dùng một hướng, nên có sẵn một hướng ghép thì đỡ sai.
- **8 hướng**: feature đầu tách thành 76 và 105 độ, sai số 0,4%. Chuyện này gọi là **tách feature** (feature splitting). Cạnh đó là các hướng tổ hợp.
- **16 hướng**: sai số 0,1%, và 3 hướng không bao giờ được chọn.

Hướng không bao giờ được chọn gọi là **feature chết**. Bạn đã gặp nó dưới tên nhóm rỗng ở CL1. Trong bản 4.096 feature vừa nhắc, các tác giả đếm được 168 feature chết trên 100 triệu ví dụ, dù họ đã định kỳ đặt lại những neuron ngừng hoạt động.

## Chấm một SAE bằng ba câu hỏi
**Dựng lại có sát không?** Lấy sai số dựng lại chia cho độ lớn của activation, và luôn báo kèm số feature bật trung bình. Lab cho thấy vì sao phải kèm: đặt ba hướng sai hẳn ở 30, 150, 270 độ rồi cho dùng hai hướng mỗi lần, sai số vẫn bằng 0. Ba hướng ấy xòe đủ rộng, nên activation nào cũng nằm giữa hai hướng kề nhau và ghép được từ chúng.

**Mô hình có chạy tiếp được không?** Thay activation bằng bản dựng lại rồi đo loss của mô hình. Giả sử loss gốc là 3,2, xóa trắng lớp ấy thì lên 6,2, còn thay bằng bản dựng lại thì 3,5. Phần loss giữ được là

$$\frac{6{,}2-3{,}5}{6{,}2-3{,}2}=90\%$$

Cũng với phép đo này, Towards Monosemanticity báo cáo 79% cho bản 4.096 feature trên một mô hình một lớp. Câu hỏi này không thừa so với câu trên. Lab có một phản ví dụ: bỏ một hướng chỉ chiếm 1% phương sai của activation, vậy mà mất 99% phương sai ở đầu ra, vì mô hình nhân hướng ấy với trọng số rất lớn. LA3 từng nhắc đúng điều này: hướng yếu đôi khi là hướng quan trọng.

**Người đọc có hiểu không?** Mở các đoạn văn làm feature sáng nhất, đoán nghĩa của nó, rồi dùng nghĩa ấy dự đoán nó sẽ sáng ở đâu trên văn bản mới. Nhớ xem cả những lúc nó sáng yếu, vì chỉ nhìn vài ví dụ sáng nhất thì feature nào trông cũng gọn gàng.

## Đã tìm ra đơn vị thật chưa?
Nhìn một danh sách feature có tên rõ ràng, rất dễ tin rằng đây là các nguyên tử mô hình dùng để nghĩ. Bài đồ chơi cho hai lý do để giữ lại chút nghi ngờ.

Thứ nhất, bộ mã thưa nhất chưa chắc là bộ mã thật. Bật ba feature lệch 120 độ với độ lớn 0,5; 0,7; 0,2. Vì tổng ba hướng bằng 0, bớt 0,2 ở cả ba thì activation không đổi. Bộ mã thưa hơn là 0,3; 0,5; 0, và SAE được dạy để thích nó, dù như vậy là quên hẳn feature thứ ba. Ở [EM2](lesson:em-objectives) bạn đã thấy nhiều hệ tọa độ khác nhau cho cùng một dự đoán. Đòi hỏi về độ thưa giúp chọn ra một hệ, nhưng đó là lựa chọn của ta.

Thứ hai, danh sách đổi theo cỡ từ điển và theo dữ liệu. Có 3 hướng thì hai sắc thái là một feature, có 8 hướng thì chúng là hai. Ngay ở cỡ 4 cũng có hai câu trả lời: đặt tay các hướng ở 76, 104, 210, 330 độ thì sai số là 6,6%, gần bằng 6,9% của từ điển có hướng tổ hợp mà thuật toán dừng lại. Hai từ điển kể hai câu chuyện khác nhau với sai số gần như nhau. Leask và cộng sự thấy chuyện tương tự trên SAE của mô hình ngôn ngữ: từ điển lớn chứa thứ mà từ điển nhỏ bỏ sót, còn feature của từ điển lớn lại thường tách được thành tổ hợp các feature của từ điển nhỏ. Có tồn tại một danh sách chuẩn hay không vẫn là câu hỏi mở.

SAE vẫn dùng được, miễn là bạn coi mỗi feature như một giả thuyết. Muốn kiểm tra, hãy bật hoặc tắt nó rồi xem mô hình có đổi hành vi không, theo cách của [IN3](lesson:in-interventions). Còn khi muốn biết post-training đã thay đổi gì bên trong, [IN4](lesson:in-model-diffing) đặt mô hình trước và sau cạnh nhau để so.
