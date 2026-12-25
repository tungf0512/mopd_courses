@lesson hf-reward | HF2 | Huấn luyện Reward Model: Bradley–Terry, Loss, Identifiability & Calibration
@sig meaning.h3.p.formula.p.anim.conceptlab.h3.formula.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.reflist.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Huấn luyện reward model: từ những trận thắng thua ra một điểm số
@short
Reward model: học điểm từ so sánh
@lede
Người chấm chỉ nói "câu này hơn câu kia". Làm sao từ đó ra được một điểm số cho từng câu, và điểm ấy đáng tin tới đâu khi ta bắt mô hình chạy theo nó?
@studio
- Một bạn nói: "Reward model đoán $A$ hơn $B$ với xác suất $0{,}8$, tức là $A$ đúng 80%. Độ chính xác cao thế thì cứ lấy câu điểm cao nhất trong 100 câu là yên tâm." Bạn sẽ sửa hai ý này ra sao?
- Tự suy đạo hàm của loss theo từng điểm, tìm $p$ tốt nhất cho 8 thắng 2 thua, và tính tỉ lệ $0{,}74$ khi nhãn bị lật. Sau đó dựng một ví dụ hai nhóm câu không nối nhau.
- Viết phiếu kiểm tra cho một reward model sắp dùng để chọn câu tốt nhất: chia theo nguồn câu, nhóm người chấm, độ dài, và ai sẽ chấm lại những câu được chọn?
@body

[[0 meaning]]
.why Reward model là cầu nối giữa ý kiến con người và việc tối ưu policy. Nó học từ các cặp so sánh, nên có những điều nó biết rõ, có những điều nó chỉ đoán, và có những điều dữ liệu không hề nói tới. Bài này giúp bạn phân biệt ba loại đó trước khi giao cho nó quyền chấm điểm.
.learn
- Viết loss từ mô hình Bradley–Terry, suy gradient và tìm nghiệm khi tỉ lệ thắng nằm giữa 0 và 1.
- Chỉ ra phần nào của điểm số được dữ liệu xác định, phần nào thì không.
- Tính xem nhãn bị lật ngẫu nhiên làm tỉ lệ quan sát thay đổi thế nào, và khi nào mô hình nhiễu ấy không áp dụng được.
- Đánh giá độ tin cậy của xác suất, rồi kiểm tra lại khi điểm được dùng để chọn câu trả lời.
.pre HF1 về một nhãn so sánh thật sự nói gì; F2 về likelihood; B7 về quy tắc chuỗi khi lấy đạo hàm.
.next RM1 mở máy chấm ra xem điểm được đọc ở đâu, RM2 thêm hòa và bảng xếp hạng; HF3 và HF4 đưa reward vào mục tiêu và bước cập nhật; RM3 và RM4 đi sâu vào độ tin cậy và áp lực tối ưu; HF7 về đánh giá.
[[/]]

## HF2.1 | Từ "ai thắng" tới "mỗi người mấy điểm"

Cờ vua giải bài toán này từ lâu. Không ai đo được sức cờ trực tiếp, chỉ có kết quả các ván, vậy mà mỗi kỳ thủ vẫn có một hệ số. Chênh lệch hệ số càng lớn thì người mạnh thắng càng thường xuyên. Reward model làm y như thế với các câu trả lời.

Nó nhận prompt $x$ và câu trả lời $y$, trả về một số $r_\phi(x,y)$, trong đó $\phi$ là tham số của mạng. Mô hình **Bradley–Terry** nói rằng xác suất $A$ được thích hơn $B$ chỉ phụ thuộc vào chênh lệch điểm $d$, qua hàm sigmoid:

[[3 formula]]
% công thức (giữ nguyên): p_\phi(A\succ B\mid x)=\sigma(d),\qquad d=r_\phi(x,A)-r_\phi(x,B)
.cap Lấy điểm của $A$ trừ điểm của $B$ rồi đưa qua sigmoid. Hai câu ngang điểm thì xác suất là một nửa.
[[/]]

Xác suất này nói về **lựa chọn của người chấm** trong một cách hỏi cụ thể. Điểm $r$ không phải phần trăm đúng, và cũng không gói được mọi thứ người dùng coi trọng. [B6](lesson:b-reward) đã giới thiệu ý tưởng này; ở đây ta đi tiếp tới việc huấn luyện và kiểm tra.

Để huấn luyện, đặt nhãn $z=1$ khi $A$ thắng và $z=0$ khi $B$ thắng, rồi dùng cross-entropy nhị phân. Cách viết thứ hai cũng hay gặp là xếp câu thắng lên trước và tối thiểu $-\log\sigma(r_w-r_l)$. Hai cách cho cùng kết quả. Lỗi thường xảy ra khi trộn chúng: đã đảo câu thắng lên trước, lại đảo cả nhãn, thế là mô hình học ngược.

[[5 anim]]
% scene=btpair id=anim-hf-reward-1
.lens Điểm được chỉnh sau mỗi trận. Hãy để ý trận bất ngờ: khi câu điểm thấp thắng, điểm thay đổi nhiều hơn hẳn.
[[/]]

[[6 conceptlab]]
% model=bradley id=hf-reward-lab-1
.lens Thử hai việc. Cộng cùng một số vào hai điểm: xác suất đứng yên. Kéo giãn khoảng cách giữa hai điểm: thứ tự vẫn thế nhưng xác suất thay đổi.
[[/]]

## HF2.2 | Gradient đẩy hai điểm về hai phía

Muốn biết mỗi phiếu sửa điểm ra sao, ta viết loss theo $d$ rồi lấy đạo hàm. Khi $B$ thắng, loss là $-\log(1-\sigma(d))$, chính là $\operatorname{softplus}(d)=\log(1+e^d)$. Khi $A$ thắng, loss là $-\log\sigma(d)$, bằng $\operatorname{softplus}(d)-d$. Hai trường hợp chỉ khác nhau ở số hạng $d$, nên gộp lại được:

[[8 formula]]
% công thức (giữ nguyên): \ell(d,z)=-z\log\sigma(d)-(1-z)\log(1-\sigma(d))=\operatorname{softplus}(d)-zd
.cap Khi $A$ thắng ($z=1$), loss nhỏ dần nếu $d$ tăng. Khi $B$ thắng thì ngược lại.
[[/]]

Đạo hàm của softplus là sigmoid, nên đạo hàm theo $d$ là $\sigma(d)-z$: xác suất dự đoán trừ kết quả thật, đúng dạng "dự đoán trừ nhãn" ở IT3.3. Đặt $p=\sigma(d)$. Vì $d=r_A-r_B$, đạo hàm theo $r_A$ là $p-z$ và theo $r_B$ là $z-p$. Thử với hai câu đang ngang điểm, $d=0$, và $A$ thắng: $p=0{,}5$, $z=1$, nên hai đạo hàm là $-0{,}5$ và $+0{,}5$.

Gradient descent đi ngược dấu đạo hàm, vậy $r_A$ tăng và $r_B$ giảm. Hệ số Elo của cờ vua cũng cập nhật như thế: người thắng được cộng một lượng tỉ lệ với $z-p$, thắng bất ngờ thì cộng nhiều. Trong mạng thật, mọi câu dùng chung tham số nên sửa cặp này có thể làm xê dịch cặp khác.

Có hai chi tiết khi viết mã. Tính $\exp(d)$ trực tiếp sẽ tràn số khi $d$ lớn, nên hãy dùng $\max(d,0)+\log(1+e^{-|d|})$ hoặc hàm có sẵn của thư viện. Và nếu một batch chứa cả $K(K-1)/2$ cặp từ cùng một bảng xếp hạng, cách lấy trung bình sẽ quyết định prompt nào nặng hơn, như [HF1](lesson:hf-data) đã tính.

Khi gộp nhiều cặp, hãy cộng **log** xác suất, vì likelihood của cả bộ dữ liệu là tích các xác suất. Cộng thẳng các xác suất lại là một mục tiêu khác.

## HF2.3 | Tám thắng, hai thua: mô hình nên tự tin tới đâu?

Một phiếu cho $A$ đẩy $d$ lên, một phiếu cho $B$ kéo $d$ xuống. Khi có cả hai loại phiếu, $d$ dừng ở đâu? Cùng một cặp được chấm mười lần, $A$ thắng tám, thua hai. Nếu dùng một xác suất chung $p$, loss trung bình là

$$-0{,}8\log p-0{,}2\log(1-p)$$

Cho đạo hàm bằng 0: $\frac{0{,}8}{p}=\frac{0{,}2}{1-p}$, nên $p=0{,}8$, đúng bằng tỉ lệ quan sát như với đồng xu ở F2.5. Đi ngược sigmoid, $d=\log\frac{p}{1-p}$, chênh lệch điểm là $\log(0{,}8/0{,}2)=\log4\approx1{,}3863$. Con số này nói về nhãn: người chấm chọn $A$ tám trên mười lần. Nó không nói $A$ đúng 80%, và với mười lần chấm thì bản thân tỉ lệ ấy cũng còn dao động.

:::slow Sao không đẩy $d$ thật lớn cho chắc?
Coi mười phiếu như một trận kéo co. Theo HF2.2, phiếu cho $A$ kéo lên với lực $1-p$, phiếu cho $B$ kéo xuống với lực $p$.

Tại $p=0{,}5$: lên $8\times0{,}5=4$, xuống $2\times0{,}5=1$, nên $d$ tăng. Tại $p=0{,}99$: lên $0{,}08$, xuống $1{,}98$, nên $d$ giảm. Tại $p=0{,}8$: hai bên cùng $1{,}6$, dây đứng yên.
:::

Giờ so hai mô hình, một nói $p=0{,}8$, một nói $p=0{,}99$. Cả hai đều đoán $A$ thắng, nên độ chính xác cùng là 80%. Nhưng ở hai lần $B$ thắng, mô hình quá tự tin trả giá đắt. NLL của chúng là $0{,}5004$ và $0{,}9291$. Điểm Brier, tức trung bình của $(p-z)^2$, là $0{,}16$ và $0{,}1961$. Cả hai thước đo đều càng thấp càng tốt. Nếu chỉ báo cáo độ chính xác, bạn sẽ không thấy sự khác biệt này.

## HF2.4 | Dữ liệu biết khoảng cách, không biết điểm gốc

Mười phiếu vừa rồi cho ta $d$, tức khoảng cách. Chúng không cho $r_A$ hay $r_B$ riêng lẻ: như B6.6 đã thấy, cộng 10 điểm cho mọi câu trả lời của cùng một prompt thì $d$ vẫn y nguyên. Các cặp so sánh vì thế không xác định được điểm gốc của từng prompt. Hệ quả thực tế: điểm 2 ở prompt này không so được với điểm 1 ở prompt khác. Ngay trong một prompt, hai nhóm câu chưa từng được so với nhau cũng có thể lệch gốc tùy ý, và HF2.9 sẽ dựng ví dụ. Mạng dùng chung tham số vẫn điền một con số vào chỗ trống ấy, nhưng đó chỉ là phỏng đoán.

Nhân thì khác cộng. Nhân mọi điểm với $a>0$ giữ nguyên thứ tự, nhưng $d$ lớn lên nên xác suất đổi: chênh 1 điểm cho khoảng $0{,}73$, chênh 2 điểm cho khoảng $0{,}88$. Khi điểm đi vào mục tiêu có số hạng KL, đổi thang điểm còn đổi cả mức cân bằng với hệ số $\beta$. [HF3](lesson:hf-objective) cho thấy phải nhân cả hai cùng một số thì nghiệm mới giữ nguyên. Vậy khi bạn chuẩn hóa reward, hãy ghi lại, vì bạn vừa đổi thuật toán.

## HF2.5 | Nhãn không rõ thắng thua, và nhãn quá rõ

Tám thắng hai thua là trường hợp dễ chịu. Hai đầu còn lại khó hơn. Nhãn $z$ có thể là một số giữa 0 và 1, ví dụ tỉ lệ người chọn $A$. Tiện lợi, nhưng $z=0{,}5$ che mất câu hỏi ở HF1.11: mọi người đều thấy ngang nhau, hay hai nhóm thích ngược nhau chia đều? Nếu nhãn hòa có ý nghĩa riêng, có thể bạn cần mô hình có hẳn một trạng thái hòa. Còn khi người chấm bỏ qua vì thiếu thông tin thì đừng tự đổi thành hòa.

Ở đầu kia, nếu mọi nhãn của một cặp đều cùng một phía, loss còn giảm mãi khi khoảng cách tăng, và mô hình không được kìm lại sẽ ngày càng tự tin. Nó cũng có thể tự tin nhờ một lối tắt như độ dài. Dừng sớm, regularization, dữ liệu đa dạng và kiểm tra riêng đều giúp, không cách nào chữa hết. Người ta cũng hay chỉnh một **nhiệt độ** trên tập validation để xác suất bớt quá đà. Khi làm vậy, hãy giữ một tập khác cho báo cáo cuối.

## HF2.6 | Con số được đọc ra từ đâu, và chấm nó thế nào?

Một thiết kế hay dùng là lấy Transformer rồi gắn thêm một đầu ra một số, đọc tại một token quy định trước như EOS hoặc token hợp lệ cuối cùng. Chính chỗ này sinh ra nhiều lỗi âm thầm, và RM1 sẽ mở riêng nó ra. Vị trí đọc, cách xử lý EOS, bộ tách token, khuôn hội thoại, cách cắt ngắn và đệm phải giống nhau khi huấn luyện và khi chấm. Một phép thử nhanh: đệm thêm vài token vào cùng một câu. Nếu điểm thay đổi, hãy xem lại mặt nạ và chỉ số. Thân mạng có thể lấy từ mô hình ngôn ngữ, nhưng việc nó học bây giờ là một việc khác.

Để đánh giá, chia tập theo prompt hoặc họ đề. Nếu câu hỏi của bạn là "mô hình có đoán được ý người chấm mới không", hãy giữ riêng cả một số người chấm. Đo độ chính xác trên cặp, NLL, Brier hoặc độ hiệu chỉnh, và xem riêng theo nhiệm vụ, độ dài, nguồn câu trả lời. [RewardBench](https://arxiv.org/html/2403.13787v2) là một ví dụ về bộ đánh giá trên nhiều nhóm nhiệm vụ. Điểm benchmark cao chưa hứa hẹn policy sẽ tốt lên khi chạy theo reward model đó, nên phần đánh giá đầu cuối ở [HF7](lesson:hf-evaluation) vẫn cần.

[[23 code]]
.title HF2 · Loss, gradient và cái giá của sự tự tin
.prompt Tự tính trước ba việc: chênh lệch điểm ứng với $p=0{,}8$; NLL và Brier của hai mô hình $0{,}8$ và $0{,}99$ trên mười nhãn; xác suất thắng của các cặp điểm $(2,1)$, $(12,11)$, $(4,2)$. Cặp nào cho cùng kết quả, và vì sao?
.explain Hai cặp $(2,1)$ và $(12,11)$ cùng cho $0{,}731$ vì cùng chênh 1 điểm; cặp $(4,2)$ cho $0{,}881$. Tại $d=0$ và $A$ thắng, loss là $\ln2\approx0{,}693$, đạo hàm là $-0{,}5$. Mười nhãn này do bài đặt ra, không có reward model nào được huấn luyện ở đây.
[[/]]

## HF2.7 | Học cùng video của Nathan Lambert

Bài giảng dưới đây nối ba chủ đề: huấn luyện theo chỉ dẫn, reward model và chọn mẫu theo điểm. Trước khi xem, hãy thử trả lời: vì sao cộng log xác suất của các nhãn lại khác với cộng chính các xác suất ấy?

[[26 reflist]]
[[/]]

Khi xem phần likelihood của các cặp, hãy mở kèm lời đính chính của chính tác giả trong [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE). Với nhiều cặp, mục tiêu là **tích** các xác suất, tương đương với tổng log xác suất, chứ không phải tổng các xác suất.

Từ bài này có hai hướng đi tiếp. Hướng thứ nhất đưa cùng ý tưởng vào DPO: [DP1](lesson:dpo-objective) nối các reward tương đương với policy, [DP4](lesson:dpo-coverage) tính chuyện gì xảy ra với những nhóm câu không nối nhau, [DP5](lesson:dpo-noise-evaluation) xét nhãn mềm, nhiễu và vòng tròn sở thích.

Hướng thứ hai đi sâu vào chính reward model, theo thứ tự:

- [RM1](lesson:rm-scorer): đầu ra một số được đọc và huấn luyện thế nào.
- [RM2](lesson:rm-observations): mô hình xác suất cho bảng xếp hạng và nhãn hòa.
- [RM3](lesson:rm-uncertainty): độ hiệu chỉnh và sự không chắc chắn.
- [RM4](lesson:rm-overoptimization): điều gì xảy ra khi dùng điểm để ra quyết định.
- [RM5](lesson:rm-multiobjective): nhiều tiêu chí, nhiều đơn vị.
- [RM6](lesson:rm-process): chấm kết quả, chấm từng bước, và khác biệt với hàm giá trị.

## HF2.8 | Đoán đúng khi được hỏi, và đoán đúng khi bị săn lỗi

Reward model của bạn đúng 95% trên các cặp kiểm tra. Rồi bạn sinh hàng trăm câu, chọn câu điểm cao nhất, hoặc để policy tối ưu theo điểm. Con số 95% chưa chắc còn đúng, vì câu hỏi đã đổi. Trước đó mô hình chấm các cặp ngẫu nhiên. Bây giờ ta chủ động đi tìm câu có điểm cao bất thường, và câu bị chấm nhầm thành cao chính là loại dễ được tìm thấy nhất. Một lỗi hiếm trong tập kiểm tra có thể trở nên thường xuyên sau khi chọn. Con số 95% cũng không cho biết lỗi nằm ở đâu và lệch bao nhiêu điểm. [RM4](lesson:rm-overoptimization) phân tích kỹ hiện tượng này.

Khi thấy điểm bất thường, hãy tìm đúng bệnh. Mô hình được nhìn những gì: có cả prompt, phần mở đầu câu trả lời, EOS, kết quả công cụ không? Lúc tối ưu có dùng đúng bộ tách token và cách cắt ngắn như lúc huấn luyện không? Hai chuỗi trông giống nhau trên màn hình có thể thành hai dãy token khác nhau. Lối tắt theo độ dài, lỗi đệm và rubric viết sai là ba bệnh khác nhau, cần ba cách chữa.

## HF2.9 | Hai hòn đảo không có cầu nối

Có bốn câu cho cùng một prompt. Người chấm nói $A$ hơn $B$ và $C$ hơn $D$. Vậy $A$ hơn $C$ không? Dữ liệu im lặng. Cộng $c_1$ vào điểm của $A$ và $B$, cộng $c_2$ vào điểm của $C$ và $D$, hai khoảng cách đã thấy vẫn y nguyên. Vì $c_1$ và $c_2$ tùy ý, bạn có thể làm $C$ đứng trên hay dưới $A$ bao nhiêu cũng được mà loss không đổi. Hai nhóm này giống hai hòn đảo chưa có cầu. Mạng nơ-ron vẫn trả một con số cho cặp $A$ và $C$, nhưng nó đến từ cách mạng tổng quát hóa. [DP4](lesson:dpo-coverage) gặp đúng vấn đề này khi học thẳng ra policy.

Ngay trong một cặp cũng có chuyện chưa xác định. Nếu chỉ thấy $A$ thắng, không phiếu nào kéo ngược lại: loss $-\log\sigma(d)$ giảm mãi khi $d$ tăng và không có giá trị hữu hạn nào của $d$ là tốt nhất. Khi cả hai phía đều có phiếu, như 8 và 2 ở trên, nghiệm mới hữu hạn và phụ thuộc tỉ lệ phiếu. Regularization hoặc dừng sớm cũng cho ra một con số hữu hạn, nhưng nó đến từ cách bạn huấn luyện.

:::far Đếm đảo bằng đại số tuyến tính
Bốn điểm số là bốn ẩn. Dữ liệu chỉ cho hai hiệu $r_A-r_B$ và $r_C-r_D$, nên ma trận biến điểm thành hiệu có hạng 2. LA1 nói phần còn lại rơi vào hạt nhân: $4-2=2$ chiều, đúng bằng số đảo, mỗi đảo một hằng số tự do. Thêm một cặp $B$ với $C$ thì hạng lên 3 và chỉ còn một đảo. Với 100 câu cho một prompt, bạn cần ít nhất bao nhiêu cặp để nối hết?
:::

## HF2.10 | Nhãn bị lật và giới hạn của chữ "nhiễu"

Tới giờ ta vẫn tin mỗi nhãn được bấm đúng ý. Giả sử sở thích thật là $A$ thắng với xác suất $p$, nhưng mỗi nhãn bị bấm nhầm độc lập với xác suất $\varepsilon$, hai chiều như nhau. Ta thấy "$A$ thắng" trong hai trường hợp: $A$ thắng thật và không bị lật, hoặc $B$ thắng thật và bị lật. Cộng lại:

$$p_{\text{quan sát}}=(1-\varepsilon)p+\varepsilon(1-p)=\varepsilon+(1-2\varepsilon)p$$

Với $p=0{,}8$ và $\varepsilon=0{,}1$ ta được $0{,}1+0{,}8\times0{,}8=0{,}74$: nhiễu kéo tỉ lệ về gần một nửa. Nếu biết $\varepsilon$ và nó nhỏ hơn $0{,}5$, ta tính ngược ra $p$ được. Nếu $\varepsilon=0{,}5$, tỉ lệ quan sát luôn là một nửa và nhãn không còn thông tin gì. Còn nếu không biết $\varepsilon$, một tỉ lệ $0{,}74$ khớp với nhiều cặp $(p,\varepsilon)$ khác nhau, nên không tách ra được.

Công thức đẹp này chỉ đúng với kiểu nhiễu đã giả định. Hai nhóm người có ưu tiên khác nhau, người chấm thiếu tài liệu, thói quen bấm bên trái, hay câu khó dễ bị chấm nhầm hơn câu dễ, đều không gói được vào một con số $\varepsilon$ chung. Đổi rubric hay đổi người chấm thì chính điều ta đang đo đã đổi. Tỉ lệ từ các lần chấm lặp ước lượng câu trả lời của *cách hỏi ấy*, không phải của sự thật.

## HF2.11 | Xác suất $0{,}8$ là xác suất của chuyện gì?

Một reward model được gọi là hiệu chỉnh tốt (calibrated) khi trong những lần nó nói $0{,}8$, câu được dự đoán thắng khoảng 80% số lần. Định nghĩa này gắn với một sự kiện (người chấm chọn $A$) và một tập câu hỏi. Đổi một trong hai, ví dụ chuyển sang những câu đã qua best-of-N hoặc do policy đã tối ưu sinh ra, thì phải kiểm lại. Còn "mô hình an toàn 80%" hay "câu này đúng 80%" là những phát biểu nó chưa từng học.

Chỉnh nhiệt độ là chia mọi khoảng cách cho cùng một số dương. Dấu của khoảng cách không đổi nên cặp xếp sai vẫn sai, chỉ có độ tự tin thay đổi. Câu điểm cao nhất cũng vẫn là câu ấy. Vì thế thang điểm không ảnh hưởng gì tới best-of-N. Nhưng khi tối ưu policy với $\beta$ cố định, thang lớn hơn sẽ kéo policy mạnh hơn.

Khi so nhiều reward model với nhau, hãy đưa chúng về cùng một gốc và cùng một câu hỏi trước. Lấy trung bình các điểm thô từ những thang khác nhau không cho ra độ chắc chắn. Cũng cần tách hai điều: các mô hình bất đồng vì thiếu dữ liệu, hay vì con người thật sự bất đồng. [RM3](lesson:rm-uncertainty) sẽ đo từng thứ.

## HF2.12 | Kiểm tra từ nhãn tới câu trả lời cuối cùng

Giả sử ngày mai bạn phải ký duyệt một reward model. Việc đầu tiên là xem các con số theo từng lát: họ đề, mô hình đã sinh ra câu trả lời, độ dài, nhóm người chấm, phiên bản rubric. Một mức trung bình đẹp có thể giấu một lát rất tệ. Thêm vào đó những cặp chỉ khác nhau độ dài hoặc văn phong mà nội dung như nhau, và những cặp cần kiến thức chuyên môn. Nếu bạn lấy các ca khó từ tập kiểm tra để huấn luyện lại, tập ấy không còn là tập kiểm tra nữa.

Việc thứ hai là thử ở đúng mức áp lực sẽ dùng. Nếu định chọn 1 trong 100 câu, hãy thử với 100 câu, giữ nguyên reward model, rồi nhờ người chấm hoặc một phép kiểm độc lập đánh giá **câu được chọn**. Dùng lại chính điểm của reward model để xác nhận thì vòng tròn khép kín, chẳng phát hiện được gì. Nếu reward model được cập nhật theo policy, lưu phiên bản nhãn và phiên bản mô hình cùng với mỗi checkpoint.

[[46 code]]
.title HF2 · Tính tay: nhãn bị lật và hai hòn đảo
.prompt Hãy tính trước: tỉ lệ quan sát khi $p=0{,}8$ với $\varepsilon=0{,}1$ và $\varepsilon=0{,}5$. Rồi lấy điểm $A=1$, $B=0$, $C=1$, $D=0$, cộng 10 vào $C$ và $D$. Xác suất nào trong ba cặp $A$ với $B$, $C$ với $D$, $A$ với $C$ sẽ thay đổi?
.explain Hai tỉ lệ là $0{,}74$ và $0{,}5$. Khi cộng 10, hai cặp đã được chấm vẫn cho $0{,}731$, còn cặp chưa ai chấm rơi từ $0{,}5$ xuống khoảng $0{,}00005$. Dữ liệu không hề phản đối thay đổi ấy. Tỉ lệ lật ở đây do ta giả định, không suy ra từ một tỉ lệ thắng quan sát được.
[[/]]

[[47 summary]]
.items
- Reward model học đoán lựa chọn của người chấm qua chênh lệch điểm. Điểm ấy không phải xác suất đúng và không so được giữa các prompt.
- Điểm gốc của mỗi prompt, khoảng cách giữa hai nhóm câu chưa được so, và độ lớn của khoảng cách khi nhãn chỉ có một phía đều không do dữ liệu quyết định.
- Nhãn bị lật, hai nhóm người thích khác nhau và người chấm thiếu thông tin là ba chuyện khác nhau, không thể gộp thành một con số $\varepsilon$.
- Xác suất đúng trên các cặp ngẫu nhiên phải được kiểm lại trên những câu đã qua chọn lọc hoặc tối ưu.
[[/]]

[[48 reflist]]
[[/]]

[[49 quiz]]
.qs
Q: $A$ thắng 8 lần, $B$ thắng 2 lần. Dùng một xác suất chung thì $p$ và chênh lệch điểm tốt nhất là bao nhiêu?
A) $p=0{,}8$, chênh lệch $0{,}6$
B) $p=0{,}8$, chênh lệch $\ln0{,}8$
C) $p=0{,}2$, chênh lệch $-\ln4$
*D) $p=0{,}8$, chênh lệch $\ln4$
>A) $0{,}6=0{,}8-0{,}2$ là hiệu của hai xác suất. Thử lại: $\sigma(0{,}6)$ chỉ khoảng $0{,}65$, chưa tới $0{,}8$.
>B) $\ln0{,}8$ là số âm, tức $B$ đang hơn điểm $A$, trái với tám lần thắng. Bạn còn thiếu bước chia cho $0{,}2$.
>C) Đây là đáp án nhìn từ phía $B$. Đề hỏi xác suất $A$ thắng, và $A$ thắng 8 trên 10 lần.
E: Loss trung bình nhỏ nhất khi $p$ bằng tỉ lệ quan sát. Muốn đổi $p$ sang chênh lệch điểm thì đi ngược sigmoid: $\ln(0{,}8/0{,}2)=\ln4$. Ra $0{,}6$ là lấy hiệu hai xác suất, ra $\ln0{,}8$ là quên chia cho $0{,}2$. Vì $B$ cũng thắng vài lần nên nghiệm hữu hạn.
S: HF2.3

Q: Hai câu đang ngang điểm, $d=0$, và $A$ thắng. Đạo hàm của loss theo $r_A$ và $r_B$ là gì?
A) $[+0{,}5;\,-0{,}5]$
*B) $[-0{,}5;\,+0{,}5]$
C) $[-0{,}5;\,-0{,}5]$
D) $[-1;\,+1]$
>A) Bạn đã viết hướng mà điểm sẽ di chuyển. Đạo hàm thì ngược dấu, vì gradient descent trừ đi đạo hàm.
>C) $d=r_A-r_B$ nên tăng $r_B$ làm $d$ giảm. Hai đạo hàm vì thế phải trái dấu nhau.
>D) Bạn đã lấy $0-z$, như thể mô hình cho $A$ xác suất 0. Tại $d=0$ xác suất đã là $0{,}5$, nên chỉ còn lệch $0{,}5$.
E: Đạo hàm theo $d$ là $\sigma(0)-1=-0{,}5$, và $d=r_A-r_B$ nên $r_B$ nhận dấu ngược lại. Phương án ‹A› là hướng điểm sẽ di chuyển: gradient descent đi ngược dấu đạo hàm, nên $r_A$ tăng và $r_B$ giảm. Ra $-1$ và $+1$ là quên rằng mô hình đã cho $A$ xác suất $0{,}5$.
S: HF2.2

Q: Hai câu cho cùng một prompt đang lệch điểm nhau. Phép biến đổi nào giữ nguyên xác suất Bradley–Terry?
*A) Cộng cùng một số $c(x)$ vào điểm của hai câu
B) Nhân điểm của hai câu với cùng một số $a>1$
C) Chia điểm của hai câu cho cùng nhiệt độ $T>1$
D) Cộng một số $c(x)>0$ vào điểm của riêng câu thắng
>B) Thứ tự vẫn giữ, nhưng khoảng cách cũng bị nhân lên. Chênh 1 điểm cho $0{,}73$, chênh 2 điểm đã thành $0{,}88$.
>C) Chia cho nhiệt độ làm khoảng cách co lại, nên xác suất lùi về phía $0{,}5$. Thứ được giữ nguyên chỉ là thứ tự.
>D) Chỉ cộng cho một bên thì hiệu hai điểm thay đổi đúng bằng $c(x)$. Muốn triệt tiêu, cả hai câu phải được cộng như nhau.
E: Xác suất chỉ phụ thuộc vào hiệu hai điểm, và số cộng thêm triệt tiêu trong phép trừ. Nhân hay chia thì thứ tự vẫn như cũ, nhưng khoảng cách đổi nên xác suất cũng đổi: chênh 1 điểm cho khoảng $0{,}73$, chênh 2 điểm cho khoảng $0{,}88$.
S: HF2.4

Q: Trong mười nhãn, $A$ thắng 8 lần. Hai mô hình dự đoán $p=0{,}8$ và $p=0{,}99$, nên độ chính xác đều là 80%. Nhận xét nào đúng?
A) NLL của hai mô hình bằng nhau, vì độ chính xác bằng nhau
B) Mô hình $0{,}99$ có NLL thấp hơn, vì nó chắc chắn hơn
*C) Mô hình $0{,}99$ có NLL cao hơn, vì nó quá tự tin
D) Mô hình $0{,}99$ có NLL cao hơn, nhưng Brier thấp hơn
>A) Độ chính xác chỉ hỏi dự đoán nằm bên nào của $0{,}5$. NLL còn hỏi bạn tin chắc tới đâu, nên hai mô hình không bằng nhau.
>B) Chắc chắn hơn thì được lợi một chút ở tám lần đúng, nhưng trả giá rất đắt ở hai lần sai: mỗi lần mất $-\ln0{,}01\approx4{,}6$.
>D) NLL thì đúng. Brier cũng phạt việc quá tự tin: $0{,}1961$ so với $0{,}16$, và thước đo này càng thấp càng tốt.
E: Độ chính xác chỉ xem dự đoán nằm bên nào của $0{,}5$. NLL và Brier còn phạt việc quá tự tin ở hai lần $B$ thắng. Mô hình $0{,}99$ thua ở cả hai thước đo: NLL $0{,}9291$ so với $0{,}5004$, Brier $0{,}1961$ so với $0{,}16$.
S: HF2.3

Q: Sở thích thật là $A$ thắng với xác suất $0{,}8$, mỗi nhãn bị lật độc lập với xác suất $\varepsilon=0{,}1$. Tỉ lệ $A$ thắng quan sát được là bao nhiêu?
A) $0{,}8$
B) $0{,}72$
C) $0{,}7$
*D) $0{,}74$
>A) Lật hai chiều không bù trừ nhau, vì số lần $A$ thắng thật nhiều hơn. Số nhãn $A$ mất đi ($0{,}08$) lớn hơn số nhãn được thêm ($0{,}02$).
>B) Bạn mới đếm những lần $A$ thắng thật và không bị lật. Còn những lần $B$ thắng nhưng bị ghi thành $A$ nữa.
>C) $0{,}8-0{,}1$ trừ thẳng tỉ lệ lật. Chỉ những lần $A$ thắng mới mất nhãn $A$, còn lật ở lần $B$ thắng lại cộng thêm cho $A$.
E: $A$ thắng thật và không bị lật: $0{,}8\times0{,}9=0{,}72$. $B$ thắng thật nhưng bị lật thành $A$: $0{,}2\times0{,}1=0{,}02$. Tổng là $0{,}74$. Dừng ở $0{,}72$ là quên trường hợp thứ hai. Nhiễu hai chiều cũng không tự triệt tiêu về $0{,}8$, nó kéo tỉ lệ về phía một nửa.
S: HF2.10

Q: Chỉ có hai cặp được chấm: $A$ với $B$, và $C$ với $D$. Ta cộng 10 vào điểm của $C$ và $D$. Điều gì xảy ra?
A) Thứ hạng giữa $A$ và $C$ giữ nguyên, vì loss không đổi
B) Xác suất $C$ hơn $D$ tăng lên, vì điểm của $C$ cao hơn
*C) Hai cặp đã chấm như cũ, thứ hạng $A$ và $C$ có thể đổi
D) Loss tăng lên, vì điểm đã lệch khỏi nghiệm tốt nhất
>A) Loss không đổi chỉ nói về hai cặp nó đã thấy. Điểm của $C$ vừa tăng 10 còn $A$ đứng yên, nên thứ tự của chúng có thể đảo.
>B) Điểm của $D$ cũng tăng đúng 10. Xác suất chỉ nhìn hiệu $r_C-r_D$, và hiệu ấy không nhúc nhích.
>D) Loss chỉ dùng hai hiệu $r_A-r_B$ và $r_C-r_D$, cả hai đều như cũ. Có vô số bộ điểm cùng cho loss này.
E: $C$ và $D$ cùng được cộng 10 nên hiệu của chúng không đổi, và loss cũng không đổi. Nhưng loss đứng yên không có nghĩa là $A$ và $C$ đứng yên: chưa ai so hai câu này, nên dữ liệu không giữ chúng lại. Điều mạng đoán về cặp ấy đến từ cách nó tổng quát hóa.
S: HF2.9

Q: Một cặp chỉ có nhãn $A$ thắng, không regularization, $d$ tự do. Giá trị hữu hạn nào của $d$ cho loss nhỏ nhất?
A) $d=0$, vì ở đó đạo hàm của loss bằng 0
*B) Không có, vì $d$ càng lớn thì loss càng nhỏ
C) $d=1$, vì $A$ thắng mọi lần nên xác suất là 1
D) $d=\ln4$, như trường hợp tám thắng hai thua
>A) Tại $d=0$ đạo hàm là $\sigma(0)-1=-0{,}5$. Loss vẫn đang dốc xuống về phía $d$ lớn hơn.
>C) Bạn đang lẫn điểm với xác suất. $d=1$ chỉ cho xác suất khoảng $0{,}73$, còn muốn xác suất bằng 1 thì $d$ phải chạy ra vô hạn.
>D) $\ln4$ là nghiệm khi cả hai bên đều có phiếu, 8 và 2. Ở đây $B$ không có phiếu nào để giữ $d$ lại.
E: $-\log\sigma(d)$ giảm mãi và chỉ tiến tới 0 khi $d\to+\infty$. Tại $d=0$ đạo hàm là $-0{,}5$, chưa phải 0. Còn $d=1$ là lẫn điểm với xác suất, vì $\sigma(1)$ chỉ khoảng $0{,}73$. Nếu bạn nhận được một $d$ hữu hạn, nó đến từ regularization hoặc việc dừng huấn luyện.
S: HF2.9

Q: Chia mọi chênh lệch điểm cho một nhiệt độ dương có sửa được những cặp bị xếp ngược không?
*A) Không, vì dấu của chênh lệch vẫn như cũ
B) Có, vì xác suất sẽ khớp với tỉ lệ thắng thật
C) Có, nếu nhiệt độ được chỉnh trên tập validation
D) Không, vì cả thứ tự lẫn xác suất đều giữ nguyên
>B) Xác suất có thể khớp hơn khi tính trung bình, nhưng cặp nào xếp ngược thì vẫn ngược. Chia cho số dương không đổi được dấu.
>C) Validation giúp chọn nhiệt độ tốt, nhưng nhiệt độ nào cũng là một số dương chia chung cho mọi cặp. Không cặp nào đảo chiều.
>D) Thứ tự thì đúng là giữ nguyên, còn xác suất thì có đổi. Người ta dùng nhiệt độ chính vì muốn chỉnh xác suất.
E: Nhiệt độ làm mô hình tự tin hơn hoặc bớt tự tin, nên xác suất có đổi, nhưng câu nào hơn câu nào thì giữ nguyên. Chỉnh khéo trên validation giúp xác suất đáng tin hơn, không đảo lại cặp nào. Muốn sửa thứ tự phải học lại hoặc thêm dữ liệu.
S: HF2.11

Q: Reward model có độ chính xác cao trên các cặp ngẫu nhiên. Dùng nó để chọn 1 trong 100 câu có chắc tốt không?
A) Chắc, vì đó vẫn là mô hình đã qua kiểm tra
B) Chắc, vì có 100 câu thì các lỗi chấm sẽ bù trừ nhau
C) Chưa chắc, vì điểm của các câu cùng prompt không so được
*D) Chưa chắc, vì câu bị chấm nhầm thành cao dễ được chọn nhất
>A) Bài kiểm tra ấy dùng các cặp ngẫu nhiên. Bây giờ bạn đi tìm câu có điểm cao nhất, và lỗi chấm cao cũng nằm trong số đó.
>B) Bù trừ chỉ có khi bạn lấy trung bình. Phép chọn lớn nhất thì ngược lại, một câu bị chấm cao nhầm là đủ thắng cả 99 câu kia.
>C) Các câu này cùng một prompt nên điểm so được với nhau. Khác prompt mới có mốc riêng và không so được.
E: Lấy câu điểm cao nhất không phải lấy trung bình, nên lỗi không bù trừ: chỉ cần một câu dở được điểm rất cao là nó thắng. Điểm của các câu cùng prompt thì so được; điểm giữa hai prompt khác nhau mới không. Hãy thử ở đúng số lượng sẽ dùng, rồi nhờ người hoặc một phép kiểm độc lập chấm câu thắng cuộc.
S: HF2.8
[[/]]
