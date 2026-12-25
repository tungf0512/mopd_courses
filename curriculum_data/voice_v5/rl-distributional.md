@lesson rl-distributional | R21 | Distributional RL: Học Cả Hình Dạng Của Return
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.p.p.h3.p.formula.p.h3.p.p.h3.p.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
RL phân phối: học cả hình dạng của return
@short
RL phân phối, C51 và QR-DQN
@lede
Chắc chắn được 5 điểm, hoặc may rủi giữa 0 và 10. Trung bình bằng nhau, nhưng bạn có thấy chúng như nhau không? Q-learning thì có.
@studio
- Hai con đường tới trường đều mất trung bình như nhau. Giải thích cho em bạn vì sao chỉ biết trung bình thì chưa đủ để chọn đường vào ngày thi.
- Một khối xác suất rơi vào vị trí $1{,}3$ trên lưới 0, 1, 2, 3, 4. Chia tay khối ấy về hai mắt lưới kề bên, rồi kiểm tra trung bình có giữ nguyên không.
- Bạn đo một agent LLM trên 100 đề, mỗi đề chạy nhiều lần. Thay cho một con số trung bình, bạn sẽ trình bày phân phối nào để người đọc thấy được điểm mạnh, điểm yếu của nó?
@body

[[0 meaning]]
.why Hàm $Q$ nén mọi khả năng trong tương lai thành một con số trung bình. Bài này giữ lại cả bức tranh: return có thể rơi vào đâu, với xác suất bao nhiêu. Bức tranh ấy giúp ta chọn theo rủi ro, và thường còn giúp học tốt hơn.
.learn
- Viết phương trình Bellman cho cả phân phối của return.
- Tự tay chiếu một phân phối lên lưới như C51 làm.
- Hiểu vì sao hồi quy phân vị học được đúng vị trí của phân vị.
- Tính CVaR từ phân phối và biết nó không nói gì về mức hiểu biết của mô hình.
.pre R20 về họ DQN, nơi bài này là mảnh còn thiếu; R17 về CVaR, thước đo cho những kết cục tệ nhất.
.next R22 về cách sửa dữ liệu của policy cũ; U8 về critic cho LLM, cũng học bằng loss phân loại.
[[/]]

## R21.1 | Hai lựa chọn cùng trung bình 5 điểm

Phương án một luôn cho 5 điểm. Phương án hai cho 0 hoặc 10, mỗi bên một nửa số lần. Q-learning gán cho cả hai giá trị 5 và coi chúng như nhau. Nếu 0 điểm nghĩa là chiếc xe đâm vào tường, hẳn bạn không đồng ý.

RL phân phối (*distributional RL*) học cả **hình dạng** của return thay vì chỉ học trung bình. Trên Atari, học hình dạng giúp điểm cao hơn ngay cả khi cuối cùng ta vẫn chọn hành động theo trung bình, một điều khá bất ngờ mà R21.5 sẽ quay lại. Trước hết, hãy xem một phân phối lan qua các trạng thái như thế nào.

[[4 anim]]
% scene=distproj id=anim-rl-distributional-1
.lens Phân phối bị co lại, dời đi, rồi chia về lưới. Theo dõi vạch trung bình qua cả ba thao tác, và thử đổi phần thưởng $r$ để xem nó dời tới đâu.
[[/]]

## R21.2 | Bellman cho cả phân phối

Gọi $Z(s,a)$ là return ngẫu nhiên khi bắt đầu từ $s$ và chọn $a$. Mỗi lần chạy cho một giá trị khác nhau, và trung bình của chúng chính là $Q(s,a)$ quen thuộc. Phương trình Bellman viết lại cho chính biến ngẫu nhiên này:

[[7 formula]]
% công thức (giữ nguyên): Z(s,a)\overset{D}{=}R(s,a)+\gamma\,Z(S',A')
.cap Return từ đây có cùng phân phối với phần thưởng bước này cộng return đã chiết khấu của nơi sắp tới.
[[/]]

Chữ $D$ trên dấu bằng là viết tắt của *distribution*: hai vế có cùng phân phối, chứ không bằng nhau trong từng lần chạy. $S'$ và $A'$ viết hoa vì chúng cũng ngẫu nhiên: nơi sắp tới, và hành động sẽ chọn ở đó. Lấy trung bình hai vế, bạn được lại phương trình Bellman cho $Q$ ở R2. Về mặt hình ảnh, ta lấy phân phối ở trạng thái sau rồi *co* lại $\gamma$ lần, *dời* đi một khoảng $r$, và *trộn* các trạng thái sau theo xác suất xảy ra.

Lặp mãi ba việc ấy có hội tụ không? [Bellemare, Dabney và Munos](https://arxiv.org/abs/1707.06887) chứng minh rằng với một policy cố định thì có: mỗi lần lặp làm hai phân phối bất kỳ gần nhau thêm, đo bằng khoảng cách Wasserstein (công ít nhất để xúc đống cát này thành đống cát kia). Còn khi ở mỗi bước ta chọn hành động tốt nhất, phân phối có thể không ổn định, dù trung bình vẫn hội tụ. Lý do là hai hành động có cùng trung bình nhưng hình dạng khác hẳn nhau; đổi qua đổi lại giữa chúng thì trung bình không đổi mà phân phối thì đổi.

## R21.3 | C51: chia khối lượng lên một lưới cố định

Máy tính không lưu được một phân phối tùy ý, nên phải chọn cách biểu diễn hữu hạn. C51 đặt sẵn 51 vị trí và học xác suất ở mỗi vị trí. Rắc rối là sau khi co và dời, các khối rơi vào khoảng giữa hai mắt lưới, nên ta phải chia chúng trở lại.

Hãy làm tay với lưới nhỏ 0, 1, 2, 3, 4. Phân phối cũ có hai khối ở 0 và 4, mỗi khối $0{,}5$. Cho $r=0{,}5$ và $\gamma=0{,}5$. Khối ở 0 chuyển tới $0{,}5+0{,}5\times0=0{,}5$. Khối ở 4 chuyển tới $0{,}5+0{,}5\times4=2{,}5$. Mỗi vị trí mới nằm đúng giữa hai mắt lưới, nên khối $0{,}5$ chia đôi cho hai bên. Kết quả là $0{,}25$ ở mỗi điểm 0, 1, 2, 3.

Kiểm tra trung bình: cũ là 2, mới là $(0+1+2+3)/4=1{,}5$, đúng bằng $0{,}5+0{,}5\times2$. Cách chia theo khoảng cách này luôn giữ nguyên trung bình, miễn là không khối nào rơi ra ngoài lưới. Hình dạng thì có nhòe đi một chút.

:::slow Nếu khối không rơi đúng vào giữa thì chia sao?
Cho một khối $0{,}4$ rơi vào vị trí $2{,}25$. Nó nằm gần mắt 2 hơn mắt 3, nên mắt 2 được nhiều hơn. Khoảng cách tới mắt 3 là $0{,}75$, và đó là phần của mắt 2; phần của mắt 3 là $0{,}25$. Vậy mắt 2 nhận $0{,}4\times0{,}75=0{,}3$, mắt 3 nhận $0{,}1$.

Thử lại bằng trọng tâm: $(0{,}3\times2+0{,}1\times3)/0{,}4=2{,}25$, đúng chỗ khối đã rơi. Vì mỗi khối giữ trọng tâm, cả phân phối giữ trung bình.
:::

Phân phối đã chiếu trở thành đích, và mạng học bằng cross-entropy giữa đích ấy với dự đoán của nó. Bạn sẽ gặp lại đúng loss này ở [KD1](lesson:kd-distributions), nơi student học theo cả phân phối của teacher thay vì một đáp án. Ở đây "teacher" là chính target network, sau khi co và dời.

Bạn phải tự chọn lưới trải từ đâu tới đâu, và lựa chọn này quan trọng thật sự. Nếu return có thể lên tới 100 mà lưới dừng ở 10, mọi khối vượt ra ngoài sẽ dồn vào mép, và mạng không có cách nào biểu diễn đúng sự thật.

## R21.4 | Hồi quy phân vị: đảo ngược cách chia

Phiền nhất ở C51 là phải đoán trước khoảng của lưới. [QR-DQN](https://arxiv.org/abs/1710.10044) tránh việc đó bằng cách lật ngược vấn đề: cố định xác suất, học vị trí. Mạng đưa ra $N$ con số, mỗi con số là một phân vị. Chẳng hạn phân vị $0{,}9$ là mức mà 90% số lần return không vượt quá. Để học được vị trí ấy, người ta dùng một loss phạt lệch:

[[17 formula]]
% công thức (giữ nguyên): \rho_\tau(u)=u\,\big(\tau-\mathbf 1[u<0]\big),\qquad u=\text{đích}-\text{dự đoán}
.cap Đoán thấp hơn đích ($u>0$) bị phạt với hệ số $\tau$. Đoán cao hơn ($u<0$) bị phạt với hệ số $1-\tau$.
[[/]]

Lấy $\tau=0{,}9$. Đoán thấp bị phạt $0{,}9$ mỗi đơn vị, đoán cao chỉ bị $0{,}1$, tức nhẹ hơn chín lần. Dự đoán vì thế cứ bị đẩy lên, cho tới khi 90% số mẫu nằm dưới nó. Lúc ấy 10% mẫu ở trên kéo lên với lực $0{,}1\times0{,}9$, còn 90% ở dưới kéo xuống với lực $0{,}9\times0{,}1$, hai lực bằng nhau. Đó chính là phân vị $0{,}9$. Trong lab, phương án may rủi cho phân vị 10% bằng 0 và phân vị 90% bằng 10, còn phương án chắc chắn cho cả hai bằng 5.

:::far Chọn loss là chọn con số sẽ học ra
Cho mạng đoán một số từ những đích ngẫu nhiên. Phạt bằng bình phương sai số thì nó học trung bình. Đặt $\tau=0{,}5$ ở trên, hai phía bị phạt như nhau, thì nó học trung vị. Phạt lệch thì nó học phân vị. Chuyện này giải thích luôn chiếc xe ở [R15](lesson:rl-model-based) đâm thẳng vào cột điện: loss bình phương đã trả lại trung bình của "né trái" và "né phải".
:::

## R21.5 | Vì sao học hình dạng lại giúp cả trung bình?

Đây là câu hỏi còn bỏ ngỏ từ đầu bài, và thật ra chưa ai có câu trả lời duy nhất. Có ba cách giải thích được bàn nhiều.

Cách thứ nhất: dự đoán 51 con số là một nhiệm vụ phụ phong phú, buộc phần thân của mạng học những đặc trưng tốt hơn. Cách thứ hai: cross-entropy cho gradient có độ lớn bị chặn, nên học ổn định hơn sai số bình phương khi đích thay đổi mạnh. Cách thứ ba: khi hai kết cục rất khác nhau, trung bình của chúng là một giá trị không bao giờ xảy ra, và đuổi theo một đích như vậy thì khó.

Ý thứ hai đang quay lại trong LLM. Nhiều critic hiện nay chia khoảng giá trị thành các ô rồi dự đoán bằng phân loại, thay vì hồi quy một con số. [U8](lesson:u-value) dùng bản gọn nhất của ý này: phần thưởng chỉ là 0 hoặc 1, nên hai ô là đủ.

## R21.6 | Quyết định theo rủi ro

Có phân phối trong tay, ta không còn buộc phải chọn theo trung bình. CVaR 20% là trung bình của 20% kết cục tệ nhất, số đo bạn đã gặp ở [R17](lesson:rl-constraints-risk). Với hai phương án đầu bài, nó bằng 5 cho phương án chắc chắn và bằng 0 cho phương án may rủi. Người lái xe thận trọng giờ đã có lý do để chọn.

Có một chỗ rất dễ hiểu lầm. Phân phối này mô tả may rủi của **môi trường và policy**, không mô tả mức thiếu hiểu biết của mô hình. Đây lại là hai loại không chắc chắn đã tách ở R18, và ta mới học được loại thứ hai. Một trạng thái chưa từng gặp vẫn có thể nhận một dự đoán rất hẹp và rất sai. Và như R17 đã nhắc, chọn theo CVaR ở từng bước chưa chắc cho ra policy có CVaR tốt nhất trên cả ván.

Với agent LLM, nhìn phân phối điểm qua nhiều lần chạy thường đáng hơn nhìn trung bình. Một agent giải được mỗi đề với xác suất 60% khác hẳn một agent luôn giải được 60% số đề và luôn trượt phần còn lại. Agent đầu có thể chữa bằng cách thử lại, agent sau thì không. Nếu muốn đi xa hơn, cuốn [Distributional Reinforcement Learning](https://www.distributional-rl.org/) của Bellemare, Dabney và Rowland được phát hành miễn phí.

## R21.7 | Ba phép thử cho code của bạn

Phép chiếu ngắn nhưng rất dễ sai chỉ số. Ba phép thử sau bắt được gần hết các lỗi.

Đưa vào một trạng thái cuối với $r=1$: toàn bộ phân phối đích phải dồn vào điểm 1, bất kể $\gamma$ là bao nhiêu. Đưa vào một phân phối bất kỳ với $r=0$ và $\gamma=1$: phép chiếu phải trả lại đúng phân phối cũ. Cuối cùng, lấy một phân phối ngẫu nhiên mà sau khi co và dời vẫn nằm trọn trong lưới: trung bình sau khi chiếu phải bằng $r+\gamma$ nhân trung bình cũ, tới sai số làm tròn.

Hãy để ý riêng trường hợp một khối rơi đúng vào một mắt lưới. Ở đó, chỉ số bên trái và bên phải trùng nhau, và code viết vội có thể cộng khối ấy hai lần hoặc làm nó biến mất.

[[28 code]]
.title R21 · Chiếu phân phối và học phân vị
.prompt Chiếu tay phân phối có hai khối ở 0 và 4 với $r=0{,}5$, $\gamma=0{,}5$ trước khi chạy. Sau đó đổi $r$ thành 3 và đoán: khối nào rơi ra ngoài lưới, và trung bình còn đúng không?
.explain Phân phối mới có bốn khối $0{,}25$ và trung bình $1{,}5$, khớp với cách tính tay. Phần sau học phân vị bằng SGD: phương án chắc chắn cho 5 và 5, phương án may rủi cho 0 và 10, dù trung bình của cả hai đều là 5.
[[/]]

[[29 conceptlab]]
% model=risk id=clab-rl-distributional
.lens Nhìn lại bài toán của R17: thêm một chút mạo hiểm thì điểm trung bình tăng, chi phí trung bình cũng tăng. Tự hỏi con số trung bình ở đây đang giấu điều gì về từng ván.
[[/]]

[[30 summary]]
.items
- Backup phân phối gồm ba việc: co theo $\gamma$, dời theo $r$, trộn theo xác suất chuyển trạng thái.
- C51 cố định vị trí và học xác suất, nên phải chọn khoảng lưới. Hồi quy phân vị cố định xác suất và học vị trí.
- Phân phối học được mô tả may rủi của môi trường, không cho biết mô hình đang tự tin đúng hay sai.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Phân phối cũ có hai khối ở 0 và 4, mỗi khối $0{,}5$. Với $r=0{,}5$ và $\gamma=0{,}5$, hai khối chuyển tới đâu?
*A) $0{,}5$ và $2{,}5$
B) $1$ và $3$
C) $0$ và $4$
D) $0{,}5$ và $4{,}5$
E: Co trước rồi dời: $0{,}5+0{,}5\times0=0{,}5$ và $0{,}5+0{,}5\times4=2{,}5$. Đáp án cuối quên nhân $\gamma$.

Q: Khi mọi khối nằm trong lưới, phép chiếu của C51 giữ nguyên đại lượng nào?
A) Số điểm có xác suất khác 0
B) Phương sai
C) Giá trị lớn nhất
*D) Trung bình
E: Mỗi khối chia cho hai mắt lưới kề bên theo khoảng cách, nên trọng tâm của nó không đổi. Hình dạng thì có thể nhòe đi.

Q: QR-DQN học cái gì?
A) Xác suất tại các điểm cố định
*B) Vị trí của các phân vị
C) Độ lệch chuẩn của return
D) Chỉ riêng trung bình
E: Nó làm ngược với C51: xác suất chia sẵn, còn vị trí thì học. Nhờ vậy không cần đoán trước khoảng của lưới.

Q: Phương án may rủi cho 0 hoặc 10, mỗi bên một nửa. CVaR 20% của nó là bao nhiêu?
A) 10
B) 2
*C) 0
D) 5
E: 20% kết cục tệ nhất đều nằm trong nửa số lần được 0, nên trung bình của chúng là 0.

Q: Ở một trạng thái chưa từng gặp, mô hình dự đoán một phân phối rất hẹp. Điều đó cho ta biết gì?
A) Dự đoán chắc chắn đúng
B) Phần thưởng ở đó bằng 0
C) Môi trường ở đó tất định
*D) Không biết được dự đoán có đáng tin không
E: Phân phối hẹp chỉ nói mô hình *cho rằng* môi trường ít may rủi. Nó không đo việc mô hình có đủ dữ liệu hay chưa.

Q: Lưới của C51 dừng ở 10 trong khi return thật lên tới 100. Hậu quả là gì?
A) Trung bình vẫn đúng
*B) Các khối vượt quá 10 dồn hết vào mép lưới
C) Mạng tự mở rộng lưới
D) Loss bằng 0
E: Mạng không có vị trí nào để đặt giá trị lớn hơn 10, nên trung bình cũng bị kéo thấp. Khoảng lưới là một siêu tham số cần chọn cẩn thận.
[[/]]
