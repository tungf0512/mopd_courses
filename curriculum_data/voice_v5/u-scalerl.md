@lesson u-scalerl | U6 | Scaling RL Compute: Đường cong chữ S của ScaleRL
@sig meaning.p.analogy.h3.mathdeep.viz.anim.conceptlab.h3.ol.h3.p.key.code.anim.h3.ol.summary.reflist.h3.p.h3.p.p.h3.p.quiz
@title
ScaleRL: thêm GPU thì RL giỏi lên tới đâu?
@short
ScaleRL và đường cong chữ S
@lede
Pretraining đã có scaling law từ lâu. Còn RL thì sao: đổ thêm GPU có giúp mãi không? Và làm sao biết công thức huấn luyện nào đáng đầu tư trước khi tiêu hết hàng trăm nghìn giờ GPU?
@studio
- Sếp bạn nhìn kết quả sau 2.000 giờ GPU và muốn chọn ngay công thức đang dẫn trước. Hãy dùng ví dụ X và Y trong bài để giải thích vì sao nên chờ, và chờ thêm dữ liệu gì.
- Viết lại hàm $r_C$ mà không nhìn bài. Thay $C=C_{\text{mid}}$ rồi cho $C$ rất lớn để tự thấy ý nghĩa của từng tham số. Tham số nào ước lượng kém tin cậy nhất khi đường cong chưa chững lại?
- Bạn có ngân sách cho bốn lần chạy ngắn và một lần chạy dài. Lên kế hoạch chọn giữa hai công thức: đo gì, theo trục chi phí nào, dự đoán con số nào cho lần chạy dài, và sai bao nhiêu thì bạn bỏ mô hình đường cong này?
@body

[[0 meaning]]
.why Khi ngân sách tính toán lớn, câu cần hỏi là "công thức nào có trần cao hơn", chứ không phải "công thức nào hơn ở bước 1.000". ScaleRL cho bạn một công cụ để trả lời trước khi đổ hết tiền vào: khớp đường cong chữ S trên các lần chạy nhỏ.
.learn
- Dùng đường cong sigmoid để tách trần $A$ khỏi độ dốc $B$.
- Biết công thức ScaleRL gồm những thành phần nào.
- Tự khớp đường cong trên các lần chạy của mình.
.pre S5 về scaling law của pretraining, NE1 về hai cách so chi phí, U2 về CISPO và GSPO, U3 về độ lệch số học.
.next A1 về cách lọc prompt theo độ khó, A2.3 về so sánh có kiểm soát, D5 về lập kế hoạch nghiên cứu.
[[/]]

Ở Bài S5, ta thấy pretraining có các scaling law để dự đoán loss trước khi huấn luyện một mô hình lớn. Sang RL, S5.4 mới chỉ báo trước rằng đường cong đổi hình. Với LLM, thứ còn thiếu là số đo ở quy mô lớn, dù ngân sách dành cho RL tăng rất nhanh. Bài **"The Art of Scaling Reinforcement Learning Compute for LLMs"** (Khatri và cộng sự, Meta, 2025) là nghiên cứu có hệ thống đầu tiên ở quy mô lớn, dùng hơn **400.000 giờ GPU**, để lấp khoảng trống này.

:::analogy Hai vận động viên chạy nước rút
X xuất phát rất nhanh nhưng tốc độ tối đa chỉ vừa phải. Y khởi động chậm hơn nhưng tốc độ tối đa cao hơn. Chỉ xem 20 mét đầu, bạn sẽ chọn X. Xem hết 100 mét, Y thắng. So các công thức RL cũng gặp đúng chuyện ấy: phải phân biệt đi nhanh với đi được xa.
:::

## U6.1 | Vì sao là chữ S?

Trong pretraining, loss giảm theo quy luật lũy thừa và cứ thế giảm chậm dần. Trong RL cho toán hay code, thứ ta đo lại là tỉ lệ giải đúng. Tỉ lệ thì không vượt quá 1, nên sớm muộn đường cong cũng phải chững lại. Đầu đường cong cũng thường phẳng, và [C2](lesson:rlvr-escape-dynamics) đã giải thích vì sao: khi mô hình hiếm khi làm đúng, tín hiệu quá thưa để học nhanh. Phẳng, dốc, rồi lại phẳng thì thành hình chữ S. ScaleRL viết nó bằng một công thức có bốn số cần khớp:

[[4 mathdeep]]
% công thức (giữ nguyên): r_C=r_0+\dfrac{A-r_0}{1+\left(C_{\text{mid}}/C\right)^{B}}
.name Hiệu năng của RL theo lượng tính toán
.read
- C :: Lượng tính toán đã dùng, tính bằng giờ GPU.
- A :: Hiệu năng TIỆM CẬN, tức cái "trần" mà đường cong tiến tới khi $C$ rất lớn.
- B :: Độ dốc. $B$ càng lớn, đoạn leo dốc càng gọn.
- C_{\text{mid}} :: Mức tính toán mà tại đó đã đạt một nửa tổng mức tăng.
- r_0 :: Hiệu năng lúc bắt đầu.
.whole Hiệu năng tăng chậm lúc đầu, tăng vọt ở giữa, rồi bão hòa gần trần $A$. Thay $C=C_{\text{mid}}$, mẫu số bằng 2, và ta đứng đúng giữa $r_0$ và $A$.
.intuition Hai câu hỏi "trần cao bao nhiêu" và "tới trần nhanh cỡ nào" được tách về hai nhóm tham số. $A$ lo câu thứ nhất; $B$ cùng với $C_{\text{mid}}$ lo câu thứ hai.
.origin Tác giả thấy dạng sigmoid khớp dữ liệu RL ổn định hơn quy luật lũy thừa. Họ bỏ qua giai đoạn đầu, khoảng 1.500 giờ GPU, để việc khớp bớt chao đảo.
[[/]]

:::slow Thay số cho quen tay
Lấy một lần chạy tự đặt: $r_0=0{,}2$, $A=0{,}6$, $B=1$, $C_{\text{mid}}=1000$ giờ GPU. Tổng mức có thể tăng là $0{,}4$. Tại $C=1000$, mẫu số bằng $1+1=2$, được nửa quãng: $0{,}2+0{,}2=0{,}4$. Tại $C=3000$, mẫu số bằng $1+\frac13$, được ba phần tư quãng: $0{,}5$. Tại $C=9000$, được chín phần mười: $0{,}56$. Tiền cứ gấp ba mà phần thêm được nhỏ dần, và $0{,}6$ thì không bao giờ chạm tới.
:::

[[5 viz]]
[[/]]

[[6 anim]]
% scene=scaling id=anim-u-scalerl-1
.lens Đây là đường cong của pretraining, thẳng trên thang log và không có trần. Đặt nó cạnh hình chữ S ở trên: hai đường khác nhau nhất ở đoạn nào?
[[/]]

[[7 conceptlab]]
% model=cost id=u-scalerl-lab-1
.lens Thêm máy thì thời gian chờ giảm, nhưng tổng số giờ máy có giảm không? Thử kéo chi phí phối hợp lên để thấy vì sao phải nói rõ mình đo theo trục nào.
[[/]]

:::far Vẫn là sigmoid, chỉ đổi trục
Viết $(C_{\text{mid}}/C)^B$ thành $e^{-B(\ln C-\ln C_{\text{mid}})}$, bạn thấy $1$ chia cho mẫu số chính là $\sigma\big(B(\ln C-\ln C_{\text{mid}})\big)$, hàm sigmoid của hồi quy logistic, với đầu vào là log của chi phí. $C_{\text{mid}}$ dời đường cong sang ngang, $B$ chỉnh độ gắt, còn $r_0$ và $A$ kéo nó vào giữa hai mức sàn và trần. Vì trục là log nên muốn thấy đoạn sau, bạn phải *nhân* ngân sách lên, cộng thêm một ít thì đường cong gần như đứng yên.
:::

## U6.2 | Ba phát hiện chính

Khớp đường cong ấy cho nhiều công thức huấn luyện, nhóm tác giả rút ra ba điều:

1. **Các công thức huấn luyện không có chung một trần.** Trong phạm vi họ thử, mỗi công thức tiến tới một mức tiệm cận khác nhau. Đổi dữ liệu, mô hình hay độ dài câu trả lời thì các mức ấy cũng có thể đổi.
2. **Nhiều chi tiết chủ yếu đổi tốc độ, ít đổi trần.** Cách gộp loss, cách chuẩn hóa, curriculum hay thuật toán off-policy làm thay đổi hiệu quả tính toán ($B$) nhiều hơn là $A$.
3. **Công thức ổn định thì đoán trước được.** Tác giả khớp đường cong ở quy mô nhỏ rồi ngoại suy, và đã dự đoán đúng kết quả của một lần chạy duy nhất kéo dài tới 100.000 giờ GPU.

## U6.3 | Trong công thức ScaleRL có gì?

Bạn sẽ không tìm thấy thuật toán nào mới ở đây. ScaleRL **ghép những thực hành tốt đã được kiểm chứng**, mỗi món giải quyết một chuyện, và phần lớn bạn đã gặp:

1. Huấn luyện bất đồng bộ kiểu PipelineRL, tức vừa sinh câu vừa học, để máy đỡ phải chờ nhau.
2. Hàm loss kiểu CISPO. Theo bài báo, CISPO và GSPO (U2) cho trần cao hơn DAPO.
3. Tính LM head, lớp cuối đổi vector thành logit, bằng FP32. Thay đổi nhỏ này nâng trần đáng kể, và liên quan tới độ lệch số học ở U3.
4. Bỏ các nhóm có phương sai bằng 0, tức toàn đúng hoặc toàn sai, vì chúng không cho tín hiệu. Đây cũng là tinh thần của dynamic sampling ở VR5.
5. Lọc thích ứng: ở các epoch sau, bỏ những prompt đã đạt tỉ lệ đúng từ $0{,}9$ trở lên để dành sức cho prompt còn khó.

:::key Câu hỏi nên mang theo
Khi so hai phương pháp RL, hãy hỏi: nó nâng trần ($A$), hay chỉ giúp tới trần nhanh hơn ($B$, $C_{\text{mid}}$)? Với ngân sách nhỏ, đi nhanh có khi là đủ. Với ngân sách lớn, trần mới đáng tiền. Hai câu hỏi ấy cũng là hai cách so ở [NE1](lesson:ne-efficiency): cố định mức chất lượng rồi so chi phí, hoặc cố định ngân sách rồi so chất lượng.
:::

[[13 code]]
.title Hai công thức cắt nhau: nhanh lúc đầu hay trần cao?
.prompt Cài hàm sigmoid của ScaleRL. Công thức X nhanh với trần $0{,}60$, công thức Y chậm hơn với trần $0{,}72$. Tính điểm của cả hai ở nhiều mức tính toán. Đoán trước: hai đường cắt nhau ở khoảng nào?
.explain Tại 8.000 giờ GPU, X vẫn dẫn trước, $0{,}520$ so với $0{,}463$. Tới 30.000 giờ, Y đã vượt lên, $0{,}642$ so với $0{,}581$, và từ đó khoảng cách còn rộng thêm. Hai đường cắt nhau ở quãng 14.000 giờ.

Nếu chỉ thử ở quy mô nhỏ, ta sẽ chọn nhầm X. Khớp đường cong để ước lượng $A$ là cách bớt rủi ro ấy, với điều kiện dữ liệu đã chạm tới đoạn bắt đầu chững lại.
[[/]]

[[14 anim]]
% scene=escape id=anim-u-scalerl-2
.lens Đoạn phẳng đầu tiên của chữ S trông như thế này. Đổi xác suất ban đầu rồi xem phải chờ bao lâu đường cong mới vọt lên.
[[/]]

## U6.4 | Tự khớp đường cong cho các lần chạy của bạn

Bạn không cần 400.000 giờ GPU để dùng ý này. Quy trình dưới đây chạy được ở quy mô nhỏ:

1. Chạy mỗi công thức ở một ngân sách vừa phải. Cứ vài chục bước, ghi lại tỉ lệ giải đúng trên một tập kiểm định cố định, kèm số giờ GPU hoặc số token đã sinh tới lúc đó.
2. Bỏ đoạn đầu rất nhiễu. ScaleRL bỏ khoảng 1.500 giờ GPU đầu ở quy mô của họ; ở quy mô nhỏ, bỏ vài phần trăm đầu.
3. Khớp $r_C=r_0+\frac{A-r_0}{1+(C_{\text{mid}}/C)^B}$ bằng bình phương tối thiểu phi tuyến, ví dụ với `scipy.optimize.curve_fit`, giống lab scaling law ở Bài S5.2.
4. So hai công thức theo cả bộ tham số thay vì theo một điểm. Để biết $A$ đáng tin tới đâu, bỏ bớt vài mốc rồi khớp lại xem nó nhảy bao nhiêu.
5. Đừng ngoại suy quá xa. Đường cong chỉ đáng tin quanh những điều kiện bạn đã đo.

[[17 summary]]
.items
- ScaleRL mô tả hiệu năng RL bằng đường cong chữ S: $A$ là trần, $B$ là độ dốc, $C_{\text{mid}}$ là mức tính toán đạt nửa đường.
- Công thức dẫn trước lúc đầu có thể có trần thấp hơn. Các tham số khớp được gắn với dữ liệu, mô hình và trục chi phí đã dùng để đo.
- Hãy so chất lượng ở cùng chi phí, và chi phí để đạt cùng một mức. Báo cả những lần chạy không tới đích, và đừng coi mỗi bước optimizer tốn như nhau ở mọi công thức.
[[/]]

[[18 reflist]]
[[/]]

## U6.5 | Đọc tham số khớp được cho khỏi nhầm

Người ta hay gọi $B$ là "hiệu quả tính toán", nhưng nếu chỉ nhìn $B$ bạn có thể chọn sai. Lấy hai công thức cùng $A$, cùng $B$, chỉ khác $C_{\text{mid}}$: đường thứ hai có hình dạng y hệt, chỉ bị dời sang phải trên trục log. Nó cần nhiều giờ GPU hơn hẳn để đạt cùng một điểm. Vậy muốn nói về tốc độ thì phải đọc $B$ cùng với $C_{\text{mid}}$.

Chữ "trần" cũng dễ gây hiểu lầm. $A$ là mức tiệm cận của đường cong khớp được, trong điều kiện đã đo. Thuật toán không bị khóa ở đó khi bạn đổi dữ liệu, mô hình hay độ dài câu trả lời.

Rắc rối nhất là khi đường cong chưa kịp chững lại. Lúc ấy một trần cao đi với $C_{\text{mid}}$ lớn và một trần thấp đi với $C_{\text{mid}}$ nhỏ có thể khớp dữ liệu gần như nhau, nên hãy báo cáo khoảng tin cậy cho $A$, đừng chỉ một con số. Có một phép thử đơn giản mà nghiêm khắc: chỉ khớp trên các mốc đầu, dự đoán đoạn sau mà bạn đã giấu đi, rồi mở ra so. Chấm điểm đường cong trên chính những điểm đã dùng để khớp thì đường nào cũng đẹp.

## U6.6 | Khi hai đường cong cùng khớp mà dự báo khác nhau

Rắc rối vừa nêu xảy ra thường hơn bạn nghĩ. Bạn khớp được hai đường, cả hai đi sát mọi điểm đã đo. Đường thứ nhất nói điểm sẽ bão hòa ở 70, đường thứ hai nói 85. Không có điểm nào gần đoạn chững lại thì dữ liệu không phân xử được. Việc nên làm là chạy thêm một mốc xa hơn một chút rồi xem đường nào đoán trúng, báo cáo khoảng dự đoán, và khớp lại từ nhiều giá trị khởi đầu để biết thuật toán khớp có bị kẹt không. Con số tiệm cận luôn là ước lượng dưới một dạng đường cong do ta chọn.

Trục hoành cũng đáng nghi như trục tung. Tính theo số token đã sinh, theo số bước cập nhật hay theo FLOPs, mỗi trục trả lời một câu hỏi. Một công thức sinh câu trả lời rất dài có thể ngốn nhiều token hơn hẳn dù số bước optimizer bằng nhau. Vì vậy hãy nhìn điểm và chi phí cùng lúc trước khi tuyên bố một ngưỡng cắt hay một kiểu số "nâng được trần". [GR3](lesson:gr-update-audit) ghép phần kế toán chi phí với bảng theo dõi.

## U6.7 | Một bước không phải lúc nào cũng tốn bằng một bước

Số bước cập nhật là trục dễ vẽ nhất, và cũng dễ đánh lừa nhất. Một bước OPD phải trả tiền cho teacher chấm điểm. Một bước GRPO phải sinh nhiều câu cho mỗi prompt rồi chạy verifier. Nhân số bước với một hằng số duy nhất để ra FLOPs chỉ đúng khi mỗi bước tốn như nhau, mà độ dài câu, cỡ nhóm và bộ lọc thường làm nó thay đổi ngay giữa lần chạy. Cách chắc hơn là cộng dồn chi phí đo được theo từng đoạn, chỗ nào phải ước lượng thì ghi độ bất định.

Còn những lần chạy hết tiền mà chưa tới đích, đừng bỏ chúng khỏi biểu đồ. Chúng cho biết "với chừng này chi phí thì chưa đủ", và nếu chỉ lấy trung bình các lần thành công, bức tranh sẽ lạc quan quá mức. [NE1](lesson:ne-efficiency) phân biệt hai cách báo cáo: thời gian để chạm đích, trong đó có những lần chưa chạm, và điểm cuối khi mọi lần chạy có cùng ngân sách. Đổi teacher hay dữ liệu thì cũng phải đo lại đường cong.

[[26 quiz]]
.qs
Q: Bạn khớp đường cong ScaleRL cho hai công thức RL. Nên so chúng theo gì?
A) Điểm ở bước cuối cùng của mỗi lần chạy
*B) Cặp tham số $(A,B)$, tức trần và độ dốc, thay vì chỉ một điểm
C) Số GPU mỗi công thức sử dụng
D) Learning rate tốt nhất của mỗi công thức
E: Hai đường cong chữ S có thể cắt nhau, nên một điểm không đủ để xếp hạng. Khi quan tâm tới tốc độ, nhớ xem thêm $C_{\text{mid}}$.

Q: Tham số $A$ trong đường cong ScaleRL biểu diễn điều gì?
A) Tốc độ học lúc đầu
*B) Hiệu năng tiệm cận, tức mức mà đường cong tiến tới khi tính toán rất lớn
C) Số GPU cần dùng
D) Batch size tối ưu
E: Khi $C$ rất lớn, $(C_{\text{mid}}/C)^B$ về 0 và $r_C$ tiến tới $A$. Còn $B$ cho biết đoạn leo dốc gọn tới đâu.

Q: Theo ScaleRL, các chi tiết như cách gộp loss, chuẩn hóa hay curriculum ảnh hưởng chủ yếu tới đâu?
*A) Tới hiệu quả tính toán, tức lên trần nhanh hay chậm; trần ít thay đổi
B) Chỉ làm thay đổi trần, còn tốc độ giữ nguyên
C) Không ảnh hưởng gì đo được
D) Chỉ ảnh hưởng tới tokenizer
E: Trong các thí nghiệm của họ, nhiều "mẹo" giúp đi nhanh hơn mà không giúp đi xa hơn. Biết điều này, bạn sẽ không trả giá cho một mẹo tốc độ khi thứ mình cần là trần.

Q: Vì sao so hai công thức RL ở quy mô nhỏ có thể gây hiểu lầm?
A) Vì mỗi lần chạy nằm trên một loại GPU khác
*B) Vì công thức dẫn trước lúc đầu có thể có trần thấp hơn và bị vượt khi tăng tính toán
C) Vì dữ liệu ở quy mô nhỏ luôn khác
D) Vì không thể đo điểm ở quy mô nhỏ
E: Trong bài lập trình, X dẫn ở 8.000 giờ GPU rồi thua ở 30.000 giờ. Muốn thấy trước điều đó, phải ước lượng cả trần lẫn tốc độ.
[[/]]
