@lesson in-sae | IN2 | Sparse Autoencoder: Tách Một Activation Thành Các Feature
@sig meaning.h3.p.p.p.anim.h3.p.formula.p.p.ul.h3.p.ul.p.h3.p.p.h3.p.p.formula.p.p.p.anim.h3.p.ul.p.h3.p.p.formula.p.p.h3.p.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Sparse autoencoder: tách một activation thành các feature
@short
Sparse autoencoder
@lede
Hai chiều mà chứa được ba khái niệm, miễn là chúng hiếm khi xuất hiện cùng lúc. Mô hình ngôn ngữ có vẻ cũng làm mẹo này, và ta cần một công cụ để gỡ chúng ra.
@studio
- Giải thích cho người mới vì sao ba khái niệm nhét vừa hai con số, và vì sao mẹo này hỏng khi cả ba cùng xuất hiện.
- Đặt bốn feature ở 0, 90, 180, 270 độ. Tính nhiễu chéo giữa mọi cặp, rồi đọc lại bằng ReLU khi bật feature 1 và 2, và khi bật feature 1 và 3. Cặp nào mất thông tin?
- Bạn nhận một SAE có sai số dựng lại 5%, trung bình 200 feature bật mỗi token. Viết ba câu hỏi bạn sẽ hỏi người gửi trước khi tin một feature tên là "nói dối", và một phép thử có thể bác bỏ cái tên ấy.
@body

[[0 meaning]]
.why Mở một mô hình ra, bạn thấy hàng nghìn con số mà gần như không số nào có nghĩa riêng. Sparse autoencoder là công cụ hay dùng để tách chúng thành những mảnh đọc hiểu được. Hiểu nó làm gì thì bạn mới biết nên tin các mảnh ấy tới đâu.
.learn
- Tính nhiễu chéo khi ba feature dùng chung hai chiều, và biết khi nào xếp chồng có lời.
- Giải thích từng phần của SAE: từ điển, bộ mã thưa, phạt L1, TopK.
- Chấm một SAE bằng ba phép đo và nói được mỗi phép đo bỏ sót điều gì.
.pre IN1 về hướng trong activation, LA2 về pseudoinverse, LA3 về PCA, CL1 về K-means.
.next IN3 bật tắt từng thứ để xem mô hình có đổi hành vi; IN4 dùng một từ điển chung để so mô hình trước và sau post-training.
[[/]]

## IN2.1 | Một neuron, ba nghĩa

Ở [IN1](lesson:in-probes), bạn phải biết trước mình tìm khái niệm nào rồi mới gán nhãn được. Lần này ta muốn ngược lại: đưa vào một activation và hỏi trong đó có những gì.

Cách tự nhiên nhất là đọc từng neuron. Nhưng một neuron thường sáng lên với nhiều thứ chẳng liên quan gì nhau. Người ta gọi đó là neuron **đa nghĩa** (polysemantic). Có một lời giải thích khá đơn giản. Thế giới có rất nhiều thứ đáng ghi nhớ: tên riêng, dấu ngoặc đang mở, giọng mỉa mai, mã Python. Mỗi thứ như vậy ta gọi là một **feature**. Số neuron thì có hạn. Nếu mô hình cần nhiều feature hơn số chiều nó có, nó phải cho các feature dùng chung chỗ.

Cách dùng chung ấy tên là **xếp chồng** (superposition). Elhage và cộng sự nghiên cứu nó trên những mô hình đồ chơi nhỏ tới mức nhìn thấu được. Ta làm một bản còn nhỏ hơn: ba feature trong hai chiều.

[[5 anim]]
% scene=in2pack id=anim-in-sae-1
.lens Nhìn chấm tím trước, rồi so số đọc lại được với độ lớn thật của từng feature. Bật càng nhiều feature thì hai bên càng lệch nhau.
[[/]]

## IN2.2 | Nhét ba feature vào hai chiều

Hai chiều chỉ có chỗ cho hai hướng vuông góc. Có ba feature thì đành đặt chúng lệch nhau 120 độ:

[[8 formula]]
% công thức (giữ nguyên): d_1=(1;\,0),\quad d_2=(-0{,}5;\,0{,}866),\quad d_3=(-0{,}5;\,-0{,}866)
.cap Mỗi feature là một mũi tên dài 1. Ba mũi tên xòe đều quanh vòng tròn.
[[/]]

Đọc theo cột thì thấy ngay neuron đa nghĩa: neuron thứ nhất nhận $1$ từ feature 1 và $-0{,}5$ từ hai feature kia. Tích vô hướng của hai hướng bất kỳ là $-0{,}5$. Con số khác 0 này gọi là **nhiễu chéo**: bật một feature thì máy đọc của feature khác cũng rung theo.

Để đọc feature $i$, ta lấy tích vô hướng của activation với $d_i$, rồi cho qua ReLU để bỏ phần âm. Thử ba trường hợp:

- Chỉ bật feature 1. Activation là $(1;\,0)$, đọc thô ra $1$; $-0{,}5$; $-0{,}5$. Qua ReLU còn $1$; $0$; $0$. Đúng hoàn toàn.
- Bật feature 1 và 2. Activation là $(0{,}5;\,0{,}866)$, đọc ra $0{,}5$; $0{,}5$; $0$. Biết đúng ai đang bật, nhưng độ lớn mất một nửa.
- Bật cả ba. Ba mũi tên triệt tiêu nhau, activation là $(0;\,0)$. Mất sạch.

:::slow Số 0,5 ở trường hợp thứ hai từ đâu ra?
Cộng hai mũi tên: $d_1+d_2=(1-0{,}5;\,0+0{,}866)=(0{,}5;\,0{,}866)$. Đọc feature 1 là nhân với $(1;\,0)$, được $0{,}5$. Nghĩ cách khác cũng ra: feature 1 góp $1$ cho chính nó, feature 2 góp nhiễu $-0{,}5$, cộng lại còn $0{,}5$. Máy đọc của feature 3 nhận nhiễu từ cả hai, $-0{,}5-0{,}5=-1$, và ReLU đưa số âm ấy về $0$.
:::

## IN2.3 | Thưa tới đâu thì xếp chồng có lời?

Càng ít feature bật cùng lúc thì càng ít va chạm. Giả sử mỗi feature bật độc lập với xác suất $p$, độ lớn 1. Ta so hai chiến lược: xếp chồng cả ba, hoặc dành hai chiều cho hai feature và bỏ hẳn feature thứ ba (luôn đọc nó là 0). Sai số là kỳ vọng của tổng bình phương chênh lệch.

- $p=0{,}05$: xếp chồng sai $0{,}0039$, bỏ bớt sai $0{,}05$.
- $p=0{,}2$: $0{,}072$ so với $0{,}2$.
- $p=0{,}5$: $0{,}5625$ so với $0{,}5$. Xếp chồng thành ra thiệt.

Điểm hòa nằm ở $p$ khoảng $0{,}457$. Dưới mức đó, nhét thêm feature rồi chịu nhiễu là lựa chọn tốt hơn. Phần lớn khái niệm trong ngôn ngữ rất thưa: hầu hết các token chẳng dính gì tới mã Python. Đó là lý do người ta tin mô hình thật cũng xếp chồng.

:::far Chụp ít mà dựng lại đủ
Ngành xử lý tín hiệu gặp đúng bài toán này dưới tên compressed sensing. Đo ít con số hơn số ẩn thì bình thường không dựng lại được, trừ khi biết trước tín hiệu thưa. Khi ấy, trong vô số lời giải, ta chọn lời giải ít thành phần nhất, và phạt L1 là cách hay dùng để tìm nó. Chụp cộng hưởng từ nhanh đi theo ý đó. Khác biệt lớn: ở đó người ta biết sẵn các hướng. Với mô hình ngôn ngữ, ta phải học luôn cả các hướng.
:::

## IN2.4 | PCA không gỡ được

Gỡ một mớ hướng trộn lẫn thì nghĩ ngay tới PCA ở [LA3](lesson:la-spectrum). Ta thử với $p=0{,}15$. Tính ma trận hiệp phương sai của dữ liệu đồ chơi, ra $0{,}191$ trên đường chéo và 0 ở ngoài. Hướng nào cũng có phương sai bằng nhau, nên PCA không có cớ gì để chọn hướng nào.

Vướng ở hai ràng buộc. Các thành phần chính phải vuông góc với nhau, và số thành phần không vượt quá số chiều. Ba feature lệch 120 độ phạm cả hai. Ta cần một công cụ cho phép **nhiều hướng hơn số chiều** và không đòi vuông góc.

## IN2.5 | Từ điển và bộ mã thưa

Bỏ hai ràng buộc ấy thì gặp ngay chuyện ở [LA2](lesson:la-projection): nhiều ẩn hơn phương trình, vô số lời giải. Với activation $(1;\,0)$ và ba hướng trên, pseudoinverse chọn bộ hệ số ngắn nhất là $(0{,}667;\,-0{,}333;\,-0{,}333)$. Dựng lại đúng, nhưng nó bảo cả ba feature đều tham gia. Bộ $(1;\,0;\,0)$ cũng dựng lại đúng và nói đúng sự thật. Thứ phân biệt hai bộ mã là độ **thưa**, tức có bao nhiêu hệ số bằng 0.

**Sparse autoencoder** (SAE) biến ý đó thành một mạng nhỏ. Encoder đoán bộ mã $f$, decoder nhân $f$ với một từ điển các hướng để dựng lại activation $x$:

[[22 formula]]
% công thức (giữ nguyên): f=\operatorname{ReLU}(W_e x+b_e),\qquad \hat x=W_d f+b_d,\qquad \mathcal L=\|x-\hat x\|^2+\lambda\sum_i f_i
.cap Mã hóa, dựng lại, rồi phạt hai thứ: dựng lại lệch, và dùng quá nhiều feature.
[[/]]

Mỗi cột của $W_d$ là một hướng trong từ điển, được giữ độ dài cố định. Số cột lớn hơn số chiều của $x$. Trong nghiên cứu Towards Monosemanticity, một lớp MLP có 512 neuron được tách bằng các từ điển từ 512 tới 131.072 feature, và phần lớn bài phân tích bản 4.096.

Số hạng cuối là phạt **L1**, nó đẩy các hệ số nhỏ về 0. Cái giá là hệ số lớn cũng bị co lại. Với một hệ số, tối thiểu $(a-f)^2+\lambda f$ cho $f=a-\lambda/2$, nên khi $\lambda=0{,}4$ thì $a=1$ bị ghi thành $0{,}8$. **TopK** đi đường khác: giữ $k$ hệ số lớn nhất, đưa phần còn lại về 0, không co gì. Gao và cộng sự dùng cách này vì đặt thẳng được độ thưa, và báo cáo đường đánh đổi giữa sai số và độ thưa tốt hơn.

Đẩy tới cùng, cho $k=1$ và bắt hệ số luôn bằng 1, mỗi activation chỉ được chọn đúng một hướng. Đó chính là K-means ở [CL1](lesson:cl-kmeans), với các tâm là từ điển. SAE nằm giữa K-means và PCA: được dùng vài hướng cùng lúc, nhưng chỉ vài.

## IN2.6 | Từ điển lớn dần thì thấy gì?

Lab học từ điển trên 400 activation đồ chơi, mỗi activation chỉ được dùng một hướng ($k=1$). Dữ liệu có ba feature. Riêng feature đầu có hai sắc thái, ở 76 và 104 độ; hai feature kia ở 210 và 330 độ.

Lab có một chỗ khác SAE thật. Nó tìm bộ mã bằng cách thử hết mọi tổ hợp hướng rồi giữ tổ hợp dựng lại sát nhất. Với vài hướng thì làm vậy được, với hàng nghìn hướng thì không, nên SAE thật huấn luyện một encoder để đoán bộ mã trong một phép tính. Encoder ấy có thể đoán sai, thêm một nguồn sai số mà lab không có.

[[26 anim]]
% scene=in2dict id=anim-in-sae-2
.lens Chấm mờ là activation, dấu xanh lá là feature thật. Nhìn xem hướng thứ tư chạy về đâu, rồi thử 8 và 16 hướng.
[[/]]

- **3 hướng**: 91, 211, 332 độ, sai số 9,5%. Ba feature hiện ra khá đúng, hai sắc thái bị gộp làm một.
- **4 hướng**: hướng mới nằm ở 29 độ, sai số 6,9%. Không feature nào ở đó cả. Nó là tổng của feature đầu và feature 330 độ. Thỉnh thoảng hai cái bật cùng lúc, mà mỗi activation chỉ được dùng một hướng, nên có sẵn một hướng ghép thì đỡ sai.
- **8 hướng**: feature đầu tách thành 76 và 105 độ, sai số 0,4%. Chuyện này gọi là **tách feature** (feature splitting). Cạnh đó là các hướng tổ hợp.
- **16 hướng**: sai số 0,1%, và 3 hướng không bao giờ được chọn.

Hướng không bao giờ được chọn gọi là **feature chết**. Bạn đã gặp nó dưới tên nhóm rỗng ở CL1. Trong bản 4.096 feature vừa nhắc, các tác giả đếm được 168 feature chết trên 100 triệu ví dụ, dù họ đã định kỳ đặt lại những neuron ngừng hoạt động.

## IN2.7 | Chấm một SAE bằng ba câu hỏi

**Dựng lại có sát không?** Lấy sai số dựng lại chia cho độ lớn của activation, và luôn báo kèm số feature bật trung bình. Lab cho thấy vì sao phải kèm: đặt ba hướng sai hẳn ở 30, 150, 270 độ rồi cho dùng hai hướng mỗi lần, sai số vẫn bằng 0. Ba hướng ấy xòe đủ rộng, nên activation nào cũng nằm giữa hai hướng kề nhau và ghép được từ chúng.

**Mô hình có chạy tiếp được không?** Thay activation bằng bản dựng lại rồi đo loss của mô hình. Giả sử loss gốc là $3{,}2$, xóa trắng lớp ấy thì lên $6{,}2$, còn thay bằng bản dựng lại thì $3{,}5$. Phần loss giữ được là

[[34 formula]]
% công thức (giữ nguyên): \frac{6{,}2-3{,}5}{6{,}2-3{,}2}=90\%
.cap Tử số là phần cứu lại được so với xóa trắng, mẫu số là toàn bộ phần có thể mất.
[[/]]

Cũng với phép đo này, Towards Monosemanticity báo cáo 79% cho bản 4.096 feature trên một mô hình một lớp. Câu hỏi này không thừa so với câu trên. Lab có một phản ví dụ: bỏ một hướng chỉ chiếm 1% phương sai của activation, vậy mà mất 99% phương sai ở đầu ra, vì mô hình nhân hướng ấy với trọng số rất lớn. LA3 từng nhắc đúng điều này: hướng yếu đôi khi là hướng quan trọng.

**Người đọc có hiểu không?** Mở các đoạn văn làm feature sáng nhất, đoán nghĩa của nó, rồi dùng nghĩa ấy dự đoán nó sẽ sáng ở đâu trên văn bản mới. Nhớ xem cả những lúc nó sáng yếu, vì chỉ nhìn vài ví dụ sáng nhất thì feature nào trông cũng gọn gàng.

## IN2.8 | Đã tìm ra đơn vị thật chưa?

Nhìn một danh sách feature có tên rõ ràng, rất dễ tin rằng đây là các nguyên tử mô hình dùng để nghĩ. Bài đồ chơi cho hai lý do để giữ lại chút nghi ngờ.

Thứ nhất, bộ mã thưa nhất chưa chắc là bộ mã thật. Bật ba feature lệch 120 độ với độ lớn $0{,}5$; $0{,}7$; $0{,}2$. Vì tổng ba hướng bằng 0, bớt $0{,}2$ ở cả ba thì activation không đổi. Bộ mã thưa hơn là $0{,}3$; $0{,}5$; $0$, và SAE được dạy để thích nó, dù như vậy là quên hẳn feature thứ ba. Ở [EM2](lesson:em-objectives) bạn đã thấy nhiều hệ tọa độ khác nhau cho cùng một dự đoán. Đòi hỏi về độ thưa giúp chọn ra một hệ, nhưng đó là lựa chọn của ta.

Thứ hai, danh sách đổi theo cỡ từ điển và theo dữ liệu. Có 3 hướng thì hai sắc thái là một feature, có 8 hướng thì chúng là hai. Ngay ở cỡ 4 cũng có hai câu trả lời: đặt tay các hướng ở 76, 104, 210, 330 độ thì sai số là 6,6%, gần bằng 6,9% của từ điển có hướng tổ hợp mà thuật toán dừng lại. Hai từ điển kể hai câu chuyện khác nhau với sai số gần như nhau.

Leask và cộng sự thấy chuyện tương tự trên SAE của mô hình ngôn ngữ: từ điển lớn chứa thứ mà từ điển nhỏ bỏ sót, còn feature của từ điển lớn lại thường tách được thành tổ hợp các feature của từ điển nhỏ. Có tồn tại một danh sách chuẩn hay không vẫn là câu hỏi mở.

SAE vẫn dùng được, miễn là bạn coi mỗi feature như một giả thuyết. Muốn kiểm tra, hãy bật hoặc tắt nó rồi xem mô hình có đổi hành vi không, theo cách của [IN3](lesson:in-interventions). Còn khi muốn biết post-training đã thay đổi gì bên trong, [IN4](lesson:in-model-diffing) đặt mô hình trước và sau cạnh nhau để so.

[[42 code]]
.title IN2 · Xếp chồng, bộ mã thưa và từ điển lớn dần
.prompt Tính tay trước: bật feature 1 và 2 thì ba máy đọc cho bao nhiêu, và tổng bình phương sai số là mấy? Sau đó nhìn bảng ở phần 6, đoán xem từ điển 16 hướng có bao nhiêu hướng bị bỏ không.
.explain Phần 1 tới 3 là ba feature trong hai chiều. Phần 4 so bộ mã ngắn nhất với bộ mã thưa nhất. Phần 5 cho thấy L1 co hệ số còn TopK thì không. Phần 6 học từ điển, và bộ mã ở đó được tìm bằng cách thử hết tổ hợp chứ không qua encoder. Phần 7 là hai phép chấm: phần loss giữ được, và hướng yếu mà quan trọng.
[[/]]

[[43 conceptlab]]
% model=kmeans id=clab-in-sae
.lens K-means là từ điển thưa nhất có thể: mỗi điểm chỉ được dùng một tâm, hệ số luôn bằng 1. Dời hai tâm ban đầu rồi hỏi: nếu được phép ghép cả hai tâm với hệ số tùy ý, sai số sẽ ra sao?
[[/]]

[[44 summary]]
.items
- Khi feature thưa, mô hình có thể xếp nhiều feature hơn số chiều và chỉ chịu một ít nhiễu chéo.
- SAE học một từ điển nhiều hướng hơn số chiều, không bắt vuông góc, và chỉ cho vài hướng bật mỗi lần.
- L1 làm co cả những hệ số lớn; TopK đặt thẳng số feature được bật và không co.
- Sai số dựng lại phải đọc kèm độ thưa, phần loss giữ được và việc feature có đọc hiểu được không.
- Danh sách feature đổi theo cỡ từ điển và dữ liệu, nên mỗi feature là một giả thuyết cần thử.
[[/]]

[[45 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[46 quiz]]
.qs
Q: Ba feature lệch nhau 120 độ, tích vô hướng giữa hai hướng là $-0{,}5$. Chỉ bật feature 1 với độ lớn 2. Đọc thô (chưa qua ReLU) feature 2 ra bao nhiêu?
A) $0$
B) $-0{,}5$
*C) $-1$
D) $1$
>A) Đó là kết quả sau ReLU. Đề hỏi số đọc thô, lúc phần âm vẫn còn nguyên.
>B) Bạn đã dùng độ lớn 1 như ví dụ trong bài. Ở đây feature 1 mạnh gấp đôi, nên nhiễu cũng gấp đôi.
>D) Bạn đã làm rơi dấu trừ. Hai hướng lệch 120 độ quay lưng về nhau, nên tích vô hướng âm.
E: Độ lớn 2 nhân với $-0{,}5$ ra $-1$. ReLU sẽ đưa số này về 0, nên khi chỉ một feature bật thì nhiễu được dọn sạch.
S: IN2.2

Q: Hai feature trong cùng một lớp gần như lúc nào cũng bật cùng nhau. Đặt chúng ở hai hướng lệch 120 độ thì sao?
*A) Lần nào cũng nhiễu, nên xếp chồng mất lời
B) Vẫn ổn, vì ReLU luôn xóa được nhiễu âm giữa chúng
C) Vẫn ổn, vì mô hình chỉ cần thưa tính trung bình
D) Sẽ thành feature chết, vì hai hướng triệt tiêu nhau
>B) ReLU chỉ dọn được nhiễu ở máy đọc của feature đang tắt. Khi cả hai cùng bật, nhiễu ăn thẳng vào số đọc của chúng.
>C) Cái gây va chạm là bật cùng lúc. Hai feature hiếm mà luôn đi đôi thì lần nào xuất hiện cũng va nhau.
>D) Feature chết là hướng không bao giờ được chọn. Ở đây cả hai vẫn bật, và hai hướng lệch 120 độ không triệt tiêu hết nhau.
E: Xếp chồng dựa vào việc các feature hiếm khi gặp nhau. Bật cả hai thì mỗi cái đọc ra chỉ còn một nửa, đúng như ví dụ $0{,}5$; $0{,}5$ ở IN2.2.
S: IN2.3

Q: Với một hệ số, SAE phạt L1 tối thiểu $(a-f)^2+\lambda f$. Cho $a=0{,}9$ và $\lambda=0{,}6$. Hệ số $f$ ra bao nhiêu?
A) $0{,}3$
B) $0{,}9$
C) $0{,}54$
*D) $0{,}6$
>A) Bạn đã trừ cả $\lambda$. Đạo hàm của bình phương sinh ra hệ số 2, nên chỉ trừ một nửa $\lambda$.
>B) Đây là kết quả khi không phạt, hoặc khi dùng TopK. Phạt L1 kéo mọi hệ số xuống một đoạn.
>C) Bạn đã nhân $0{,}9$ với $0{,}6$. L1 trừ đi một lượng cố định, nó không co theo tỉ lệ.
E: Cho đạo hàm bằng 0: $-2(a-f)+\lambda=0$, nên $f=a-\lambda/2=0{,}9-0{,}3=0{,}6$. Lấy $0{,}9-0{,}6=0{,}3$ là quên hệ số 2 khi đạo hàm bình phương.
S: IN2.5

Q: SAE A có sai số dựng lại 2% với trung bình 300 feature bật. SAE B có sai số 6% với 20 feature bật. So sánh nào đúng?
A) A tốt hơn, vì sai số nhỏ hơn ba lần
*B) Chưa nói được, vì hai bên có độ thưa khác nhau
C) B tốt hơn, vì ít feature bật hơn thì luôn dễ đọc hơn
D) Hai bên ngang nhau, vì $2\times300$ lớn hơn $6\times20$
>A) A được dùng nhiều feature gấp 15 lần mỗi token. Cho dùng nhiều thì từ điển kém cũng dựng lại sát.
>C) Thưa hơn chưa chắc dễ đọc hơn. B có thể dùng 20 hướng tổ hợp khó hiểu, và nó cũng đang dựng lại kém hơn.
>D) Nhân hai con số ấy với nhau không ra đại lượng nào có nghĩa. Hãy cố định một số rồi so số còn lại.
E: Cho bật nhiều feature thì dựng lại dễ hơn. Phải so ở cùng độ thưa hoặc cùng sai số, rồi xem thêm phần loss giữ được.
S: IN2.7

Q: Loss gốc là $2{,}0$. Xóa trắng lớp ấy thì loss là $7{,}0$. Thay bằng bản dựng lại thì loss là $3{,}0$. Phần loss giữ được là bao nhiêu?
*A) 80%
B) 67%
C) 43%
D) 20%
>B) Bạn đã lấy $2{,}0/3{,}0$. Tỉ số ấy bỏ quên mức xóa trắng, tức lúc mất hết thông tin của lớp.
>C) Bạn đã lấy $3{,}0/7{,}0$. Phải tính phần giảm được so với $7{,}0$, rồi chia cho phần giảm tối đa.
>D) $1/5$ là phần bị mất do dựng lại chưa hoàn hảo. Đề hỏi phần giữ được, tức phần còn lại.
E: $(7-3)/(7-2)=4/5$. Loss từ 7 có thể xuống tối đa 5 đơn vị, và bản dựng lại đưa nó xuống được 4.
S: IN2.7

Q: Tăng từ điển từ 3 lên 4 hướng, bạn thấy một hướng mới nằm đúng giữa hai hướng cũ. Cách hiểu nào nên thử trước?
A) Mô hình vừa học được thêm một khái niệm
B) Hướng mới là feature chết nên bỏ đi được
*C) Nó có thể là tổ hợp của hai feature đôi khi cùng bật
D) Từ điển cũ sai hoàn toàn nên phải học lại từ đầu với dữ liệu mới
>A) Mô hình đang đóng băng, không ai dạy nó gì thêm. Chỉ có từ điển của bạn lớn lên.
>B) Feature chết là hướng không activation nào chọn. Hướng này được đặt vào giữa chính vì có activation cần nó.
>D) Từ điển 3 hướng đã tìm khá đúng ba feature. Thêm hướng thì câu chuyện chi tiết hơn, chưa có nghĩa câu cũ sai.
E: Mô hình không hề đổi, chỉ có từ điển đổi. Trong lab, hướng 29 độ là tổng của feature 90 và 330 độ, xuất hiện vì mỗi activation chỉ được dùng một hướng.
S: IN2.6
[[/]]
