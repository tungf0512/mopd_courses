@lesson po-loss-map | PO1 | Chọn Preference Loss: DPO, IPO, SimPO, KTO & ORPO trên Cùng Một Trục
@sig meaning.h3.p.p.anim.h3.formula.p.p.h3.p.ul.p.h3.p.formula.p.h3.p.p.anim.h3.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Chọn loss nào: DPO, IPO, SimPO, KTO hay ORPO?
@short
Chọn loss: DPO, IPO, SimPO, KTO, ORPO
@lede
Năm cái tên, năm công thức, và ai cũng nói phương pháp của mình tốt hơn. Thay vì học thuộc, hãy hỏi mỗi loss hai câu: nó đẩy câu thắng xa câu thua mạnh tới đâu, và khi nào thì thôi?
@studio
- Kể lại khác biệt giữa DPO và IPO bằng câu chuyện hai huấn luyện viên. Câu chuyện ấy không diễn tả được điều gì?
- Tự suy ra điểm cân bằng của DPO và IPO khi $A$ được chọn với tỉ lệ $0{,}8$. Vì sao một điểm phụ thuộc $\beta$, điểm kia phụ thuộc $\tau$?
- Nhìn vào dữ liệu bạn đang có, chọn một loss và viết ra lý do. Quan sát nào trong lúc huấn luyện sẽ khiến bạn đổi ý?
@body

[[0 meaning]]
.why Bạn đã học riêng từng phương pháp. Bài này đặt chúng lên cùng một trục để so bằng những con số tính tay được, rồi biến phép so ấy thành một cách chọn dựa trên dữ liệu bạn có.
.learn
- So lực đẩy của DPO và IPO tại cùng một độ chênh.
- Tính điểm cân bằng khi $20\%$ nhãn trái ngược.
- Phát hiện trường hợp câu thắng lẫn câu thua đều khó sinh hơn trước mà loss vẫn đẹp.
- Chọn loss theo loại nhãn, bộ nhớ và độ dài câu, rồi so sánh cho công bằng.
.pre Các bài DP1–DP5, IP1–IP2, SP1–SP2 và KT1–KT2. Nếu cần ôn nhanh: DP2 về lực đẩy của DPO, IP2 về mức đích, SP1 về điểm trung bình, KT1 về điểm mốc.
.next PO2 để mô hình tự sinh cặp mới rồi học theo vòng lặp.
[[/]]

## PO1.1 | Một núm vặn chung

Bạn có trong tay các cặp câu trả lời, mỗi cặp có một câu được thích hơn. DPO, IPO và SimPO học thẳng từ dữ liệu ấy. KTO cũng dùng được nếu bạn chuyển cặp thành từng nhãn riêng. Vậy chọn cái nào?

Cách dễ nhất để so là tìm một thứ mà chúng cùng tác động vào. Ta chọn **độ chênh điểm $h$ giữa câu thắng và câu thua**. Hãy nghĩ $h$ như một núm vặn: mỗi loss quyết định vặn mạnh tới đâu và dừng ở chỗ nào. KTO là trường hợp hơi khác, vì nó đẩy từng câu lên hoặc xuống so với một điểm mốc, còn độ chênh chỉ thay đổi theo.

Trước khi so, cần nhớ "điểm" ở mỗi phương pháp không giống nhau. Với DPO, IPO và KTO, điểm của một câu là log-ratio, tức log-xác suất theo mô hình đang học trừ log-xác suất theo mô hình tham chiếu. Với SimPO, nó là log-xác suất trung bình mỗi token, không có mô hình tham chiếu. Khác biệt này quan trọng ngang với hình dạng của loss.

[[4 anim]]
% scene=prefloss id=anim-po-loss-map-1
.lens Chạy lần lượt DPO, IPO rồi SimPO. Quả bóng nào dừng hẳn, quả nào cứ lăn chậm dần?
[[/]]

## PO1.2 | Hai huấn luyện viên

Lực đẩy lên núm vặn chính là đạo hàm của loss theo $h$. Dấu âm nghĩa là bước giảm gradient sẽ làm $h$ tăng, dấu dương thì ngược lại.

[[6 formula]]
% công thức (giữ nguyên): \frac{dL_{\rm DPO}}{dh}=-\beta\,\sigma(-\beta h),\qquad \frac{dL_{\rm IPO}}{dh}=2\left(h-\frac1{2\tau}\right)
.cap Đạo hàm của DPO luôn âm. Đạo hàm của IPO đổi dấu khi $h$ đi qua $1/(2\tau)$.
[[/]]

Lấy $\beta=1$ và $\tau=1$ rồi thử hai điểm. Khi $h=0$, DPO đẩy với lực $0{,}5$, IPO đẩy với lực $1$. Cả hai cùng muốn tách hai câu ra. Khi $h=3$, DPO vẫn đẩy tiếp nhưng rất nhẹ, khoảng $0{,}047$. IPO thì **kéo ngược lại** với lực $5$, vì mức đích của nó chỉ là $h=0{,}5$.

Giống như có hai huấn luyện viên. Người thứ nhất lúc nào cũng nói "nữa đi", mỗi lần một nhỏ giọng hơn. Người thứ hai kẻ một vạch trên sân, bạn chạy quá thì gọi quay lại. SimPO thuộc về người thứ nhất: biên $\gamma$ ở SP1 chỉ khiến anh ta giữ giọng to lâu hơn, chứ không kẻ vạch nào. Nếu mọi cặp trong dữ liệu đều một chiều, người thứ nhất sẽ đưa bạn đi mãi. Mô hình trở nên quá tự tin vào những cặp nó đã thuộc, và đó là điều IPO được thiết kế để tránh.

## PO1.3 | Nếu $20\%$ nhãn nói ngược lại

Thế có phải DPO lúc nào cũng chạy ra vô hạn? Giả sử một cặp được nhiều người chấm và $80\%$ chọn $A$. Giờ huấn luyện viên thứ nhất nghe thêm một nhóm nhỏ hô "quay lại". Phiếu chọn $A$ đẩy $h$ lên với lực $0{,}8\,\beta\sigma(-\beta h)$, phiếu chọn $B$ kéo $h$ xuống với lực $0{,}2\,\beta\sigma(\beta h)$. Viết $\sigma(-\beta h)=1-\sigma(\beta h)$ rồi cho hai lực bằng nhau, ta được $\sigma(\beta h)=0{,}8$. Làm tương tự với IPO, ta có hai chỗ dừng:

- **DPO**: $h^*=\ln(0{,}8/0{,}2)/\beta\approx1{,}386$ với $\beta=1$. Tại đó $\sigma(\beta h^*)$ đúng bằng $0{,}8$.
- **IPO**: $h^*=(2\times0{,}8-1)/(2\tau)=0{,}3$ với $\tau=1$. Điểm dừng tỉ lệ với mức đồng thuận.

Vậy là DPO cũng dừng, miễn là có người phản đối. Nó chỉ chạy mãi khi mỗi cặp có đúng một nhãn, vì khi ấy lựa chọn nào trông cũng như chắc chắn $100\%$. Phần lớn bộ dữ liệu lại đúng như vậy. [DP4](lesson:dpo-coverage) phân tích kỹ tình huống này.

:::far Hai điểm dừng, hai loss quen thuộc
DPO là log-loss của bài toán "câu nào thắng", và [IT3](lesson:it-logloss) đã chỉ ra log-loss trung bình thấp nhất khi ta báo đúng xác suất. Vì vậy nó dừng ở chỗ $\sigma(\beta h)$ bằng tỉ lệ phiếu. IPO là loss bình phương, mà loss bình phương luôn đưa ta về trung bình: $80\%$ phiếu đòi $0{,}5$, $20\%$ đòi $-0{,}5$, trung bình là $0{,}3$. Chọn giữa hai loss cũng là chọn giữa khớp xác suất và khớp trung bình.
:::

## PO1.4 | SimPO và ORPO: bỏ mô hình tham chiếu

DPO và IPO đều phải chấm mỗi câu thêm một lần bằng mô hình tham chiếu. Bỏ nó đi thì tiết kiệm bộ nhớ và một lượt tính, đổi lại không còn gì trong loss nhắc policy ở gần điểm xuất phát. SimPO chấp nhận điều đó, dùng điểm trung bình mỗi token và đòi thắng một biên $\gamma$. ORPO chọn cách khác: giữ loss SFT trên câu thắng, rồi cộng thêm một phần so sánh dựa trên odds, tức tỉ số giữa xác suất xảy ra và không xảy ra. Gọi $P$ là trung bình nhân của xác suất các token trong câu, đúng bằng $\exp$ của điểm trung bình ở SP1:

[[15 formula]]
% công thức (giữ nguyên): L_{\rm ORPO}=L_{\rm SFT}(y_w)-\lambda\log\sigma\!\left(\log\frac{P_w}{1-P_w}-\log\frac{P_l}{1-P_l}\right)
.cap Phần đầu dạy mô hình viết được câu thắng. Phần sau đòi câu thắng có odds cao hơn câu thua.
[[/]]

Thử với $P_w=0{,}5$ và $P_l=0{,}2$. Odds của câu thắng là $0{,}5/0{,}5=1$, của câu thua là $0{,}2/0{,}8=0{,}25$. Hiệu log-odds bằng $\ln4$, và $\sigma(\ln4)=0{,}8$, nên phần so sánh là $-\ln0{,}8\approx0{,}223$ (nhân với $\lambda$).

Cái neo của ORPO chính là phần SFT: nó giữ cho câu thắng có xác suất đủ cao. SimPO bản gốc không có cái neo nào như vậy.

## PO1.5 | Thắng mà cả hai cùng thua

Cái neo giữ riêng câu thắng ấy không thừa. DPO, IPO và SimPO chỉ nhìn vào *hiệu* hai điểm, và điều đó mở ra một cái bẫy mà đường loss không bao giờ báo cho bạn.

Giả sử trong lúc huấn luyện, log-xác suất của câu thắng đi từ $-10$ xuống $-12$, còn câu thua từ $-11$ xuống $-18$. Để gọn, coi mô hình tham chiếu cho hai câu cùng xác suất. Độ chênh tăng từ $1$ lên $6$, loss giảm rất đẹp. Nhưng log-xác suất của câu thắng đã giảm 2, tức câu ấy khó sinh hơn trước $e^2\approx7{,}4$ lần.

Tổng xác suất luôn bằng 1, nên phần rời khỏi cả hai câu phải chảy sang những câu thứ ba không có trong dữ liệu. Chúng hay hay dở, ta không biết. DP4 đã dựng sẵn trường hợp cực đoan: hai policy có cùng loss trên cặp, mà một policy dồn $91\%$ vào câu thứ ba.

Razin và cộng sự gọi hiện tượng này là *likelihood displacement*. Cách phát hiện rất rẻ: vẽ log-xác suất của câu thắng và câu thua thành hai đường riêng, đừng chỉ vẽ độ chênh. Nếu câu thắng tụt mạnh, bạn có thể thêm một phần loss SFT, giảm learning rate, hoặc xem lại những cặp có hai câu quá giống nhau.

[[20 anim]]
% scene=kto id=anim-po-loss-map-2
.lens KTO không nhìn hiệu mà nhìn từng câu so với mốc. Đổi nhãn rồi xem lực ở gần mốc và ở xa mốc.
[[/]]

## PO1.6 | Chọn theo dữ liệu bạn đang có

Những khác biệt vừa tính quy về vài câu hỏi về chính bạn: nhãn là cặp hay lẻ, có phiếu trái chiều không, bộ nhớ còn chỗ cho mô hình tham chiếu không. Hãy tìm dòng giống tình huống của bạn nhất, rồi coi nó là chỗ bắt đầu:

- **Có cặp cùng prompt, nhãn khá sạch, đủ bộ nhớ cho mô hình tham chiếu**: bắt đầu với DPO. Đây là baseline có nhiều kết quả để đối chiếu nhất.
- **Mỗi cặp gần như chắc chắn một chiều, mô hình nhanh chóng quá tự tin**: thử IPO, hoặc DPO kèm label smoothing và dừng sớm.
- **Chỉ có những lượt thích và không thích rời rạc**: KTO. Đừng tự ghép cặp bằng cách lấy câu từ các prompt khác nhau.
- **Thiếu bộ nhớ cho mô hình tham chiếu, độ dài câu chênh nhau nhiều**: SimPO, và nhớ theo dõi mô hình trôi khỏi bản gốc bao xa.
- **Muốn gộp SFT và học sở thích vào một giai đoạn**: ORPO.

## PO1.7 | So sánh thế nào cho công bằng?

Bạn chạy thử cả năm loss với giá trị mặc định, xếp hạng, và chọn loss đứng đầu. Nghe hợp lý, nhưng bạn vừa so các *giá trị mặc định* với nhau. $\beta$ của DPO, $\tau$ của IPO và $\gamma$ của SimPO không cùng thang đo, nên một bộ mặc định may mắn là đủ để đổi thứ hạng.

Hãy cho mỗi phương pháp số lần thử bằng nhau, chọn cấu hình trên cùng một tập phát triển, rồi báo kết quả trên tập giữ riêng. Nên báo cả tỉ lệ thắng, độ dài câu, KL so với mô hình gốc và kết quả ở những việc nằm ngoài dữ liệu sở thích. Nếu một phương pháp thắng nhưng viết dài hơn $40\%$, phải tách phần do độ dài ra trước khi kết luận.

Một thói quen nhỏ đáng giữ: viết ra lý do chọn loss **trước khi** thấy kết quả. Lý do tốt là một đặc điểm của dữ liệu, chẳng hạn "$20\%$ cặp có nhãn trái ngược". Nó kiểm tra lại được, và nếu bạn chọn sai, bạn sẽ biết mình sai ở đâu.

[[26 code]]
.title PO1 · Lực đẩy và điểm cân bằng
.prompt Tính tay lực của DPO và IPO tại $h=0$ và $h=3$, điểm cân bằng khi $80\%$ đồng thuận, và phần so sánh của ORPO. Sau đó mở mã, đổi mức đồng thuận thành $0{,}6$ và đoán xem điểm nào dịch nhiều hơn.
.explain Các lệnh `assert` ở cuối đối chiếu đúng những con số trong bài. Dữ liệu là tự đặt và chạy trên CPU, nên chúng cho thấy cơ chế, chưa nói loss nào tốt hơn trên mô hình thật.
[[/]]

[[27 conceptlab]]
% model=ipo id=clab-po-loss-map
.lens Kéo độ chênh qua hai bên mức đích của IPO và xem gradient đổi dấu. Với DPO, bạn sẽ không tìm được điểm nào như vậy.
[[/]]

[[28 summary]]
.items
- DPO luôn đẩy tiếp với lực nhỏ dần. IPO kéo về một độ chênh hữu hạn.
- Nhãn trái ngược cho DPO một điểm dừng tự nhiên. Nếu mỗi cặp chỉ có một nhãn thì điểm dừng ấy không có.
- Hãy vẽ riêng xác suất câu thắng và câu thua. Độ chênh tăng vẫn có thể đi kèm một câu thắng ngày càng khó sinh.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Độ chênh đang là $h=3$ và $\tau=1$. IPO làm gì với cặp này?
A) Đẩy $h$ tăng thêm một chút
*B) Kéo $h$ giảm về phía $0{,}5$
C) Để yên vì cặp đã xếp đúng
D) Đẩy $h$ ra vô hạn
E: Đạo hàm $2(3-0{,}5)=5$ là số dương, nên bước giảm gradient làm $h$ giảm. Xếp đúng rồi mà vượt xa mức đích thì vẫn bị kéo lại.

Q: Một cặp có $80\%$ người chọn $A$, $\beta=1$. Điểm cân bằng của DPO ở đâu?
A) $0{,}3$
B) $0{,}8$
C) Vô hạn
*D) $\ln4\approx1{,}386$
E: Lực hai phía cân nhau khi $\sigma(h)=0{,}8$, tức $h=\ln(0{,}8/0{,}2)=\ln4$. Con số $0{,}3$ là của IPO với $\tau=1$.

Q: Log-xác suất câu thắng đi từ $-10$ xuống $-12$, câu thua từ $-11$ xuống $-18$. Điều nào đúng?
*A) Độ chênh tăng, nhưng câu thắng khó sinh hơn trước
B) Loss giảm và câu thắng dễ sinh hơn
C) Loss tăng vì cả hai câu đều giảm
D) Tổng xác suất của hai câu không đổi
E: Độ chênh đi từ 1 lên 6 nên loss giảm, trong khi câu thắng mất khoảng $7{,}4$ lần xác suất. Phần đó chảy sang những câu ngoài dữ liệu.

Q: Bạn chỉ có những lượt thích và không thích rời rạc, không thành cặp. Nên khởi đầu với gì?
A) Ghép ngẫu nhiên câu của các prompt khác nhau rồi dùng DPO
B) IPO với $\tau$ lớn
*C) KTO
D) ORPO
E: KTO nhận từng câu kèm một nhãn. Ba lựa chọn còn lại đều cần cặp cùng prompt, và ghép bừa thì phép so sánh mất ý nghĩa.

Q: ORPO không có mô hình tham chiếu. Thứ gì giữ cho câu thắng có xác suất cao?
A) Một bản sao đóng băng của mô hình
*B) Phần loss SFT trên câu thắng
C) Biên $\gamma$
D) Việc cắt gradient
E: Loss SFT tăng thẳng xác suất của câu thắng, nên nó làm chiếc neo. Biên $\gamma$ là của SimPO và chỉ tác động lên hiệu điểm.

Q: Bạn chạy bốn loss, mỗi loss với siêu tham số mặc định, rồi so kết quả. Phép so ấy cho biết điều gì?
A) Loss nào tốt nhất cho mọi dữ liệu
B) Rằng $\beta$ và $\tau$ tương đương nhau
C) Rằng không cần tập phát triển
*D) Chủ yếu là các giá trị mặc định hơn kém nhau ra sao
E: Các siêu tham số không cùng thang đo. Muốn so loss, mỗi phương pháp phải được chỉnh với cùng số lần thử.

[[/]]
