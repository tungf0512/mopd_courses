@lesson fn-weight-update | FN5 | “RL Chỉ Đổi Vài Phần Trăm Trọng Số”: Đọc Con Số Qua Vạch Chia bf16
@sig meaning.h3.p.anim.h3.p.formula.p.p.h3.p.p.h3.p.h3.p.p.p.anim.h3.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
RL đổi bao nhiêu trọng số? Hãy hỏi cái thước
@short
Trọng số nào đã đổi?
@lede
So mô hình trước và sau RL ở fp32: gần như mọi trọng số đã đổi. So lại ở bf16: chỉ 24%. Cùng một mô hình, cùng một lần huấn luyện. Vậy con số nào nói về RL, con số nào nói về cái thước?
@studio
- Giải thích chuyện này bằng một cái cân nhà bếp chỉ hiện từng nấc 5 gam. Bạn rắc thêm từng nhúm muối nhỏ: khi nào con số trên cân mới nhảy, và trước đó muối có thật sự được thêm vào không?
- Một trọng số bằng $0{,}02$, learning rate là $5\times10^{-6}$. Cần khoảng bao nhiêu bước cùng chiều để giá trị bf16 của nó đổi? Nếu các bước đổi chiều liên tục thì sao?
- Có người nói: "Nhóm trọng số này là mạch suy luận do RL tạo ra." Hãy viết một phép thử chức năng cho câu ấy, kèm một đối chứng. Kết quả nào sẽ khiến bạn không tin?
@body

[[0 meaning]]
.why "RL chỉ sửa vài phần trăm trọng số" là một câu rất dễ lan truyền, và người ta hay suy từ đó ra những điều to tát về mạch suy luận. Bài này dạy bạn đọc con số ấy cho đúng: phần nào là do cách làm tròn, phần nào thật sự nói về RL, và phần nào dùng được ngay để tiết kiệm đường truyền.
.learn
- Tính số bước để một trọng số vượt qua một vạch bf16.
- Phân biệt đi nhiều với đi xa, bằng tỉ số giữa độ dịch cuối cùng và tổng quãng đường.
- Dựng một đối chứng công bằng khi đo độ trùng giữa hai lần chạy.
.pre S3 về định dạng số, OP3 về Adam.
.next DS3 về đồng bộ trọng số.
[[/]]

## FN5.1 | "Chỉ vài phần trăm trọng số". Thật không?

Bạn lưu mô hình trước và sau RL, đếm số trọng số khác nhau, và thấy chỉ 24% đã đổi. Có bài báo nói con số nằm từ 5% tới 30% ([RL finetunes small subnetworks](https://arxiv.org/abs/2505.11711)). Một kết luận hấp dẫn hiện ra ngay: RL đã tìm được một mạch nhỏ chuyên lo việc suy luận. Khoan viết câu đó đã. Khi bạn nói "khác nhau", bạn đang so bằng một cái thước có vạch chia rộng bao nhiêu?

[[3 anim]]
% scene=bf16grid id=anim-fn-weight-update-1
.lens Chấm xanh là giá trị fp32, nhích từng chút một. Chấm cam là giá trị bf16, chỉ nhảy khi chấm xanh đi qua nửa vạch.
[[/]]

## FN5.2 | Vạch chia của bf16

bf16 là định dạng số 16 bit mà mô hình thường dùng khi chạy. Nó dành 8 bit cho phần định trị, tính cả bit ngầm, nên các số nó biểu diễn được không dày đặc mà cách nhau từng nấc. Nấc rộng hay hẹp tùy vào độ lớn của số. Quanh $0{,}02$, một cỡ trọng số rất hay gặp, ta có:

[[6 formula]]
% công thức (giữ nguyên): \Delta(0{,}02)=2^{-6}\cdot 2^{-7}=2^{-13}\approx 1{,}22\times10^{-4},\qquad \text{số bước để đổi}\approx\frac{\Delta/2}{\text{lr}}\approx 61\ \text{ với lr}=10^{-6}
.cap Vế trái là khoảng cách giữa hai số bf16 kề nhau. Vế phải đếm xem đi nửa khoảng ấy mất mấy bước.
[[/]]

Vì sao chia cho learning rate? Vì Adam dịch mỗi trọng số một lượng cỡ learning rate ở mỗi bước, gần như bất kể gradient to hay nhỏ. Với learning rate $10^{-6}$, trọng số phải đi khoảng 61 bước **cùng chiều** mới qua được nửa nấc để giá trị làm tròn thay đổi. Với $10^{-5}$ thì chỉ cần 6 bước. Trọng số lớn cỡ $0{,}2$ nằm trên lưới thưa hơn, cần tới 488 bước ở learning rate $10^{-6}$. Trọng số nhỏ cỡ $0{,}0005$ thì chỉ cần 2.

Vậy câu "bao nhiêu phần trăm trọng số đã đổi" trộn ba thứ vào nhau: learning rate, số bước, và phân bố độ lớn của trọng số. Thí nghiệm của [iykshani](https://x.com/iykshani/status/2132494929977065958) cho thấy rõ điều này. Nhìn ở fp32, gần như 100% trọng số đã đổi, dù là RL hay SFT. Nhìn ở bf16, SFT đổi khoảng 35% còn RL khoảng 24%.

## FN5.3 | Đi nhiều mà không xa

Bạn có thể hỏi lại: cùng một cái thước, sao RL vẫn đổi ít hơn SFT? Câu hỏi đúng đấy, và câu trả lời không nằm ở thước nữa. Hãy so hai quãng: trọng số đã đi tổng cộng bao xa, và cuối cùng nó cách điểm xuất phát bao nhiêu. SFT kéo về một đích cố định nên các bước phần lớn cùng hướng. RL thì vừa đẩy vừa kéo: đề này muốn tăng, đề kia muốn giảm, lại thêm nhiễu lấy mẫu rất lớn. Giống một người đi tới đi lui cả ngày trong bếp, chân mỏi nhưng vẫn ở trong bếp. Thí nghiệm trên đo tỉ số giữa độ dịch cuối cùng và quãng đường là $0{,}24$ cho RL, và $0{,}44$ cho SFT trên các mẫu do chính mô hình sinh ra.

Lab mô phỏng 4.000 trọng số qua 400 bước, mỗi bước dịch đúng một lượng cố định. Khi hướng đi yếu và nhiễu nhiều, tỉ số là $0{,}21$ và 81,4% trọng số đổi ở bf16. Khi các bước gần một chiều hơn, hai con số là $0{,}45$ và 97,2%. Rồi ta quay lại hướng yếu, chỉ tăng learning rate lên mười lần: tỉ số vẫn $0{,}21$ nhưng 100% trọng số đã đổi. Cách đi không khác gì, mà "phần trăm thay đổi" nhảy từ 81 lên 100. (Các tỉ lệ này cao hơn ở mô hình thật vì lab cho mọi trọng số nhận bước đều đặn. Hãy nhìn quan hệ giữa chúng.)

## FN5.4 | Đừng vứt bản fp32

Cái lưới bf16 còn gây ra một lỗi rất thật khi huấn luyện. Giả sử bạn tiết kiệm bộ nhớ bằng cách chỉ giữ trọng số bf16 rồi cộng thẳng cập nhật vào đó. Một bước $10^{-6}$ nhỏ hơn nửa nấc nhiều lần, nên cộng xong là bị làm tròn về chỗ cũ, và bước sau lại bắt đầu từ đầu. Trong lab, không giữ bản fp32 thì chỉ 2,2% trọng số từng đổi, chủ yếu là các trọng số nhỏ. Vì vậy trainer phải giữ một bản chủ ở fp32, cộng dồn vào đó, rồi mới làm tròn để chạy forward. Nhiều người gặp cảnh "learning rate nhỏ thì loss không giảm" chính vì thiếu bản này.

## FN5.5 | Hai lần chạy trùng nhau nhiều hơn may rủi

Người bảo vệ ý tưởng "mạch riêng" còn một lập luận nữa, nghe rất thuyết phục: chạy RL với hai seed khác nhau, các trọng số bị đổi trùng nhau nhiều hơn mức may rủi. Ta kiểm tra bằng một phép thử hơi tinh nghịch. Lab tạo hai lần cập nhật **hoàn toàn ngẫu nhiên và độc lập**, không học gì cả. Mỗi lần đổi 70% trọng số. Độ trùng Jaccard, tức phần chung chia cho phần gộp, là $0{,}61$. Nếu các trọng số được chọn đều ngẫu nhiên thì chỉ là $0{,}53$. Vậy là trùng nhiều hơn may rủi, mà chẳng có mạch nào.

Thủ phạm lại là cái lưới. Trọng số nhỏ nằm trên lưới mịn hơn nên dễ đổi hơn ở mọi lần chạy: nhóm có độ lớn dưới $0{,}004$ đổi tới 96%. Điều này không bác bỏ các báo cáo về mạng con. Nó chỉ ra rằng đối chứng phải công bằng: hãy so độ trùng với một cập nhật ngẫu nhiên **có cùng độ lớn**, đừng so với việc chọn đều.

Còn muốn chứng minh một mạch thật sự tồn tại thì phải thử chức năng của nó. Chỉ áp những thay đổi ấy lên mô hình gốc và xem năng lực có hiện ra không. Rồi áp một tập khác cùng kích thước để đối chứng.

[[18 anim]]
% scene=numerics id=anim-fn-weight-update-2
.lens So các định dạng số với nhau: số bit của phần định trị quyết định lưới mịn hay thô.
[[/]]

## FN5.6 | Phần rất hữu ích: gửi ít dữ liệu hơn

Nãy giờ ta coi sự làm tròn như kẻ gây nhiễu. Nhưng với người xây hệ thống, nó là món quà. Máy sinh chỉ thấy bản bf16, nên trọng số nào chưa vượt vạch thì khỏi cần gửi. [Bài PULSE](https://arxiv.org/abs/2602.03839) báo cáo khoảng 99% cập nhật của từng bước là vô hình sau khi ép về bf16, và họ chỉ gửi phần còn lại. Tính nhẩm với 4 tỉ tham số: gửi đủ là 8 GB. Gửi 1% là 40 triệu số, mỗi số 2 byte kèm chỉ số 4 byte, tổng cộng $0{,}24$ GB. Bản dựng lại ở đầu kia khớp từng bit với bản gửi đủ, nên không mất gì về chất lượng. [DS3](lesson:ds-weight-sync) bàn phần còn lại của việc đồng bộ.

## FN5.7 | Ít tham số chưa chắc dễ hiểu

Hãy nhìn câu chuyện từ đầu kia. [Learning to Reason in 13 Parameters](https://arxiv.org/abs/2602.04118) cho thấy chỉ với 13 tham số học được, RL vẫn đưa một mô hình 8 tỉ tham số lên 91% trên GSM8K. Mười ba con số thì không thể chứa cách làm toán. Kết quả này nói nhiều về mô hình gốc hơn: năng lực đã có sẵn, và RL chỉ cần xoay một núm nhỏ để gọi nó ra. [U7](lesson:u-razor) nhìn hiện tượng này từ phía việc quên kiến thức cũ.

Lần tới khi viết báo cáo về trọng số thay đổi, hãy ghi đủ bốn dòng: so ở định dạng số nào, learning rate và số bước bao nhiêu, tỉ số giữa độ dịch và quãng đường, và đối chứng có cùng độ lớn. Thiếu chúng, câu "RL chỉ đổi vài phần trăm trọng số" mới kể về cái thước, chưa kể gì về RL.

[[24 code]]
.title FN5 · Đi trên lưới bf16
.prompt Tính tay số bước để trọng số $0{,}02$ đổi giá trị bf16 với learning rate $10^{-6}$. Rồi đoán: tăng learning rate lên mười lần mà giữ nguyên mức đẩy qua kéo lại, thì "phần trăm đã đổi" và "tỉ số ròng trên quãng đường" con số nào nhúc nhích?
.explain Mã tự làm tròn về bf16 bằng thao tác bit nên bạn không cần GPU. Mỗi trọng số bước đi đúng một learning rate, theo hướng có thiên lệch hoặc gần như tung đồng xu. Đó là một bản rút gọn của Adam trên trọng số tự tạo, đủ để thấy quan hệ giữa các con số, còn tỉ lệ cụ thể ở mô hình thật sẽ khác.
[[/]]

[[25 conceptlab]]
% model=adam id=clab-fn-weight-update
.lens Đổi độ lớn của gradient và xem bước đi của Adam gần như không đổi, luôn cỡ learning rate. Rồi so con số đó với vạch chia $1{,}2\times10^{-4}$.
[[/]]

[[26 summary]]
.items
- "Phần trăm trọng số đã đổi" trộn lẫn learning rate, số bước và độ lớn của trọng số. Hãy hỏi so ở định dạng nào trước.
- Hai lần chạy hoàn toàn ngẫu nhiên vẫn trùng nhau hơn may rủi, vì trọng số nhỏ dễ đổi hơn ở mọi lần chạy.
- Sự thưa thớt do làm tròn vẫn dùng được: máy sinh chỉ cần nhận phần đã vượt vạch.
[[/]]

[[27 reflist]]
[[/]]

[[28 quiz]]
.qs
Q: Nấc bf16 quanh $0{,}02$ rộng $1{,}22\times10^{-4}$. Với learning rate $10^{-6}$, cần khoảng mấy bước cùng chiều để giá trị làm tròn đổi?
*A) 61
B) 1
C) 6
D) 488
E: Chỉ cần đi nửa nấc, tức $0{,}61\times10^{-4}$, rồi chia cho learning rate. Số 6 ứng với $10^{-5}$, còn 488 ứng với trọng số cỡ $0{,}2$.

Q: Bạn tăng learning rate gấp mười, giữ nguyên hướng đi, và tỉ lệ trọng số đổi ở bf16 tăng lên. Mô hình có đang học theo một cách khác không?
*A) Chưa thể nói, vì phép đo này phụ thuộc learning rate
B) Có, vì tỉ số ròng trên quãng đường tăng gấp mười
C) Có, vì mạch suy luận đã lớn hơn
D) Không, vì mọi trọng số đứng yên
E: Trong lab, tỉ số ròng trên quãng đường vẫn là $0{,}21$ trong khi tỉ lệ đổi đi từ 81% lên 100%. Bước dài hơn thì dễ qua vạch hơn, thế thôi.

Q: Vì sao trainer cần giữ một bản trọng số chủ ở fp32?
A) Để giảm bộ nhớ
*B) Vì bước nhỏ cộng thẳng vào bf16 sẽ bị làm tròn mất
C) Để tránh dropout
D) Để forward chạy nhanh hơn
E: Bản fp32 cộng dồn được những bước nhỏ hơn nửa nấc. Trong lab, bỏ bản này thì chỉ 2,2% trọng số từng đổi.

Q: Hai seed đổi các trọng số trùng nhau nhiều hơn may rủi. Đối chứng nào công bằng?
A) Một mô hình có kiến trúc khác
B) Chạy lại với cùng seed
*C) Cập nhật ngẫu nhiên có cùng độ lớn
D) Chọn trọng số đều ngẫu nhiên
E: Ngẫu nhiên hoàn toàn vẫn cho độ trùng $0{,}61$, cao hơn mức $0{,}53$ của việc chọn đều. So với chọn đều thì lần chạy nào cũng trông như có mạch riêng.

Q: Tỉ số giữa độ dịch cuối cùng và quãng đường đã đi rất thấp. Điều đó cho biết gì?
A) Mô hình không nhận cập nhật nào
B) Mọi bước đều cùng hướng
C) Learning rate bằng 0
*D) Các bước đẩy qua kéo lại, bù trừ nhau nhiều
E: Quãng đường dài mà vẫn ở gần chỗ cũ. RL cho tỉ số khoảng $0{,}24$, SFT khoảng $0{,}44$ trong thí nghiệm được nhắc ở bài.

Q: Mỗi bước chỉ có 1% trọng số đổi giá trị ở bf16. Hệ thống được lợi gì trực tiếp?
A) Bỏ được optimizer
B) Giảm được số lớp
*C) Chỉ cần gửi phần đã đổi cho máy sinh
D) Không cần chạy backward
E: Máy sinh chỉ dùng bản bf16, nên gửi riêng phần đã đổi vẫn dựng lại được mô hình khớp từng bit.
[[/]]
