@lesson orl-iql | O4 | IQL: Implicit Q-Learning
@sig meaning.p.p.ul.mathdeep.p.key.viz.code.h3.ol.h3.p.code.h3.ul.h3.p.h3.p.p.p.anim.conceptlab.h3.p.p.h3.p.p.conceptlab.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
IQL: tìm hành động tốt nhất mà không hỏi điều chưa biết
@short
IQL: học giá trị trong dữ liệu
@lede
Mọi rắc rối của offline RL bắt đầu khi ta hỏi critic về một hành động chưa ai thử. IQL đặt ra một câu hỏi rất hay: liệu có thể tìm ra "hành động tốt nhất" mà không bao giờ phải hỏi câu ấy?
@studio
- Giải thích vì sao "học giá trị chỉ trong dữ liệu" không có nghĩa là policy chỉ làm những việc có trong dữ liệu, và cũng không có nghĩa là bỏ bootstrap.
- Tự tính ba kết quả: expectile $1{,}6$ của hai giá trị $0$ và $2$; expectile $0{,}5$ rồi $11/12$ của vé số; tỉ lệ trọng số $e^2$, $e^{1{,}6}$ và $1$ khi có và không chặn.
- Thiết kế một thí nghiệm tách ảnh hưởng của $\tau$ khỏi ảnh hưởng của nhiệt độ khi trích policy. Những gì phải giữ nguyên giữa các lần chạy?
@body

[[0 meaning]]
.why O2 trói policy, O3 sửa critic. Cả hai vẫn hỏi critic về hành động lạ, chỉ khác cách đối phó với câu trả lời. IQL bỏ hẳn câu hỏi. Bài này cho bạn thấy nó làm được bằng một hàm loss lệch, và chỉ ra những lỗi mà cách ấy không chữa.
.learn
- Đọc ba loss của IQL và biết trong mỗi loss, cái gì đang học, cái gì đứng yên.
- Tính expectile bằng tay và phân biệt nó với quantile.
- Hiểu vì sao lấy trung bình theo may rủi phải làm trước, lấy giá trị cao phải làm sau.
- Tách vai trò của $\tau$, của nhiệt độ khi trích policy, và của việc chặn trọng số.
.pre O1 về việc hỏi critic ở hành động lạ; O2 về trọng số mũ của AWR và ví dụ vé số; R7 về bootstrap; PB2 về kỳ vọng.
.next O5 lần theo vòng lặp làm $Q$ tự lớn; O6 đổi tần suất dữ liệu thay cho loss; O9 gặp lại tấm vé số khi bỏ hẳn hàm giá trị.
[[/]]

CQL vẫn phải chạm tới hành động lạ, để dìm chúng xuống. **IQL** (Kostrikov, Nair, Levine, 2021/2022) né hẳn. Khi học giá trị, nó chỉ hỏi $Q$ ở những hành động có trong dữ liệu. Khi rút ra policy, nó dùng hồi quy có trọng số trên chính những hành động ấy.

Nghe thì như không thể. Muốn cải thiện policy, ta cần biết hành động nào tốt nhất, tức là một phép $\max$ trên mọi hành động. IQL thay phép $\max$ ấy bằng một thủ thuật thống kê, chia việc cho ba vai:

- $V(s)$ trả lời "ở trạng thái này, một hành động *thuộc loại tốt trong dữ liệu* đáng giá bao nhiêu". Nó học bằng expectile, một kiểu trung bình nghiêng về phía các giá trị cao.
- $Q(s,a)$ học theo target $r+\gamma\,b\,V(s')$. Cờ $b$ bằng $0$ khi nhiệm vụ kết thúc thật. Target được giữ cố định và không chứa phép $\max$ nào.
- Policy $\pi(a\mid s)$ bắt chước các hành động trong dữ liệu, hành động nào có advantage cao thì học mạnh hơn.

Ba vai là ba hàm toán học. Bản cài thật có thể có nhiều mạng hơn, vì người ta hay dùng hai critic và thêm bản sao chậm để làm target.

[[4 mathdeep]]
.name Expectile loss: bình phương nhưng lệch một bên
.read
- u=Q(s,a)-V(s) :: Phần dư: $Q$ của một hành động có trong dữ liệu trừ đi $V(s)$ đang được khớp.
- \mathbf{1}(u\lt 0) :: Bằng $1$ khi $V$ đang **cao** hơn $Q$, bằng $0$ khi ngược lại.
- \tau :: Độ lệch, nằm trong khoảng $(0{,}5;\,1)$. Càng gần $1$ thì việc để $V$ thấp hơn $Q$ càng bị phạt nặng.
.whole Vẫn là sai số bình phương, nhưng lỗi đoán thấp bị nhân với $\tau$, còn lỗi đoán cao chỉ bị nhân với $1-\tau$. Khi $\tau>0{,}5$, cách rẻ nhất để giảm loss là nhích $V$ lên phía các $Q$ lớn.
.intuition Với $\tau=0{,}5$, hai bên bị phạt như nhau và $V$ là trung bình. Tăng dần $\tau$, $V$ trượt về phía giá trị lớn nhất **trong số các hành động có trong dữ liệu**. Một phép max mềm, mà không cần hỏi ai ngoài dữ liệu.
.origin Điều IQL cần là "giá trị của hành động tốt nhất mà dữ liệu có chống lưng". Khi phân phối đơn giản và $\tau\to1$, expectile đi đúng tới đó. Với dữ liệu hữu hạn và mạng nơ-ron, nó là một xấp xỉ.
[[/]]

:::slow Phạt lệch thì vì sao $V$ lại trôi lên?
Có hai giá trị $Q$ là $0$ và $10$, lấy $\tau=0{,}9$. Với loss bình phương, lực kéo tỉ lệ với khoảng cách.

Đặt $V=5$. Số $10$ kéo lên với lực $0{,}9\times5=4{,}5$, số $0$ kéo xuống với lực $0{,}1\times5=0{,}5$. Phía trên thắng, $V$ đi lên. Tới $V=9$, lực kéo lên là $0{,}9\times1=0{,}9$, kéo xuống là $0{,}1\times9=0{,}9$. Hai bên hòa và $V$ dừng, gần số lớn mà chưa chạm tới.
:::

Khi đã có $Q$ và $V$, IQL rút policy bằng advantage-weighted regression mà bạn đã gặp ở O2. Nó làm nhỏ

$$\mathbb{E}_{(s,a)\sim\mathcal{D}}\big[\exp\!\big(\beta\,(Q(s,a)-V(s))\big)\cdot(-\log\pi(a\mid s))\big]$$

Tức là vẫn bắt chước, nhưng hành động nào hơn mức $V(s)$ nhiều thì được nghe nhiều. Hiệu $Q-V$ là advantage ở R2, chỉ khác là mốc $V$ ở đây cao hơn mức trung bình. Và như O2 đã dặn, $\beta$ trong công thức này là nghịch đảo của nhiệt độ, đừng nhầm với behavior policy.

:::key Vì sao cách này có thể vượt BC
BC chỉ nhìn từng dòng. IQL cho giá trị chảy ngược qua các trạng thái, nên nếu một đoạn đường tốt bắt đầu từ B, thì những bước dẫn *tới* B cũng được tăng giá trị. Nhờ thế nó có thể ghép hai đoạn của hai người khác nhau thành một đường mới. Bài báo báo cáo kết quả tốt trên các tác vụ AntMaze, nơi việc ghép đoạn rất cần. Muốn ghép được, hai đoạn phải thật sự gặp nhau ở cùng một trạng thái và dữ liệu phải phủ chỗ nối.
:::

[[7 viz]]
% id=expectile
[[/]]

[[8 code]]
.title Expectile trượt từ trung bình tới max
.prompt Cho năm giá trị $1,2,2,3,9$. Trung bình là $3{,}4$, lớn nhất là $9$. Hãy viết vòng lặp tìm expectile: gán trọng số $\tau$ cho các giá trị nằm trên mức hiện tại, $1-\tau$ cho phần còn lại, tính trung bình có trọng số, rồi lặp. Đoán trước kết quả với $\tau=0{,}9$.
.explain $\tau=0{,}5$ cho đúng $3{,}4$. $\tau=0{,}9$ cho $6{,}846$ và $\tau=0{,}99$ cho $8{,}728$, tiến về $9$. IQL dùng chính đại lượng này làm $V(s)$, rồi đặt $r+\gamma V(s')$ làm target cho $Q$.
[[/]]

## O4.1 | Đi trọn một vòng, để ý xem ta hỏi $Q$ ở đâu

Bạn hãy đọc ba bước dưới đây với một câu hỏi duy nhất trong đầu: ở bước này, $Q$ bị hỏi về hành động nào?

1. **Học $V(s)$** bằng expectile của $Q(s,a)$ trên các cặp $(s,a)$ có trong dữ liệu. Chỉ hỏi về hành động có thật.
2. **Học $Q(s,a)$** với target $r+\gamma V(s')$. Vế phải chỉ cần $V$ của trạng thái kế tiếp, nên không phải hỏi về hành động nào ở $s'$ cả. So với target $r+\gamma\max_{a'}Q(s',a')$, chỗ nguy hiểm nhất đã biến mất.
3. **Rút policy** bằng cách bắt chước hành động trong dữ liệu với trọng số $\exp(\beta(Q-V))$. Lại chỉ là hành động có thật.

## O4.2 | Xem expectile làm việc trên 5.000 giá trị

Năm con số thì dễ, nhưng khi dữ liệu nhiều và có đuôi dài, expectile có còn ngoan như vậy? Với một tập hữu hạn cố định thì có: nó luôn nằm giữa giá trị nhỏ nhất và lớn nhất, bằng trung bình khi $\tau=0{,}5$, và tiến về giá trị lớn nhất khi $\tau\to1$.

Có một chữ dễ nhầm với expectile là *quantile* (phân vị). Trong lần chạy dưới đây, bạn sẽ thấy expectile ở $\tau=0{,}99$ và phân vị $99\%$ cách nhau khá xa. Mục O4.5 sẽ giải thích vì sao.

[[13 code]]
.title Expectile của 5.000 giá trị Q
.prompt Lấy 5.000 số ngẫu nhiên từ phân phối chuẩn, coi như $Q$ của các hành động ở một trạng thái. Tính expectile với $\tau=0{,}5$; $0{,}7$; $0{,}9$; $0{,}99$, rồi so với giá trị lớn nhất và phân vị $99\%$.
.explain Bốn expectile lần lượt là $-0{,}005$; $0{,}335$; $0{,}861$ và $1{,}698$. Phân vị $99\%$ là $2{,}286$, còn số lớn nhất là $3{,}257$. Vậy với nhiều dữ liệu, ngay cả $\tau=0{,}99$ vẫn còn xa giá trị lớn nhất. "Tiến về max" là chuyện của giới hạn.
[[/]]

## O4.3 | IQL chữa được gì, và để lại gì

Ba loss đơn giản, không cần huấn luyện policy đối đầu với critic. Đó là lý do nhiều người thích IQL. Để không kỳ vọng quá mức, bạn nên nhớ bốn điều:

- Lúc học giá trị, $Q$ không bị hỏi về hành động do policy tự lấy mẫu. Nhưng $V(s')$ vẫn là một dự đoán, và nếu trạng thái $s'$ hiếm gặp thì dự đoán ấy vẫn có thể sai.
- Mỗi loss giữ cố định một thứ khác nhau. Lẫn chỗ này là lỗi cài đặt hay gặp nhất, nên O4.6 sẽ đi qua từng cái.
- $\tau$ và nhiệt độ khi trích policy là hai núm vặn khác nhau. Đặt $\tau=0{,}5$ không biến IQL thành BC.
- Bài báo cho thấy IQL tinh chỉnh online tốt trong công thức huấn luyện và ngân sách của họ. Trên bài toán của bạn thì vẫn phải thử.

## O4.4 | Họ hàng trong thế giới LLM

Bước rút policy hẳn trông quen mắt nếu bạn đã làm SFT có trọng số: chấm điểm các câu trả lời có sẵn, rồi cho câu tốt nặng hơn khi huấn luyện. Cái IQL có thêm là phần quy hoạch động, truyền giá trị ngược qua nhiều bước, thứ mà SFT có trọng số trên một lượt hỏi đáp không cần tới.

Dữ liệu thiếu thì có những điều không học được, đúng cho cả hai bên. Nhưng đừng suy ra rằng năng lực của mô hình bị chặn cứng bởi dữ liệu. Nhờ ghép đoạn và tổng quát hóa, policy học được vẫn có thể làm những việc mà dữ liệu chưa từng chứa trọn vẹn.

## O4.5 | Expectile không phải quantile

Ở O4.2, expectile và phân vị cùng mức cách nhau khá xa. Ví dụ nhỏ nhất đủ cho thấy lý do. Có hai giá trị $Q$ là $0$ và $2$, xuất hiện bằng nhau. Lấy $\tau=0{,}8$ và gọi expectile là $m$, nằm đâu đó ở giữa. Tại điểm tối ưu, đạo hàm của loss bằng $0$, tức lực kéo lên bằng lực kéo xuống:

$$0{,}8\,(2-m)=0{,}2\,(m-0)$$

Giải ra $m=1{,}6$. Bây giờ thử đọc nó như phân vị: "80% dữ liệu nằm dưới $1{,}6$". Sai, vì chỉ có 50% nằm dưới. Quantile cân bằng *số lượng* điểm ở hai phía, còn expectile cân bằng *khoảng cách*. Loss của quantile, thứ QR-DQN dùng ở [R21](lesson:rl-distributional), lấy trị tuyệt đối; loss của expectile lấy bình phương. Với cùng ví dụ, $\tau=0{,}5$ cho $m=1$, và $\tau\to1$ cho $m\to2$.

Từ $V=1{,}6$ ta tính tiếp trọng số khi rút policy. Hai advantage là $-1{,}6$ và $0{,}4$. Với $\beta=1$, tỉ lệ trọng số giữa hành động tốt và hành động xấu là $e^{0{,}4}/e^{-1{,}6}=e^2\approx7{,}389$. Để ý rằng $V$ đã tự triệt tiêu trong tỉ lệ. Nhiều bản cài còn chặn trọng số ở một mức tối đa để vài mẫu không lấn át cả batch, và khi ấy $V$ không còn vô hại nữa. O4.9 sẽ cho thấy.

Trước khi sang mục sau, bạn nghĩ thử: nếu reward ngẫu nhiên, lấy expectile của $Q$ có giống lấy expectile của từng phần thưởng nhận được không? Hai cách nghe như nhau, nhưng một trong hai sẽ dạy mô hình mê cờ bạc.

[[22 anim]]
% scene=ood id=anim-orl-iql-1
.lens Các chấm dữ liệu là nơi duy nhất IQL hỏi giá trị. Vùng hồng vẫn ở đó, chỉ là không ai hỏi tới.
[[/]]

[[23 conceptlab]]
% model=expectile id=orl-iql-lab-1
.lens Đổi $\tau$ và kéo một giá trị hiếm lên thật cao. Trung bình, phân vị và expectile phản ứng khác nhau thế nào?
[[/]]

## O4.6 | Ba loss: cái gì học, cái gì đứng yên

Viết đủ ba loss ra giấy, bạn sẽ thấy mỗi loss chỉ có một nhân vật được phép thay đổi:

$$L_V=\mathbb{E}_{\mathcal D}\big[\rho_\tau\big(Q_{\text{target}}(s,a)-V(s)\big)\big]$$

$$L_Q=\mathbb{E}_{\mathcal D}\big[\big(Q(s,a)-\operatorname{stopgrad}(r+\gamma\,b\,V(s'))\big)^2\big]$$

$$L_\pi=\mathbb{E}_{\mathcal D}\big[w(s,a)\,\big(-\log\pi(a\mid s)\big)\big]$$

Trong đó $\rho_\tau$ là expectile loss. Ở dòng đầu, chỉ $V$ học, còn $Q$ đứng yên làm mốc. Ở dòng hai, chỉ $Q$ học, còn target bị khóa. Ở dòng ba, chỉ policy học, còn trọng số $w$ đã được tính xong và ngắt gradient. Bản sao nào làm target, hai critic được gộp ra sao, ba bước chạy theo thứ tự nào thì phải xem trong mã cụ thể.

Có hai câu hay bị nói quá về IQL. "IQL không bootstrap" là sai: $V(s')$ là một dự đoán đang được dùng để tạo target, nên vẫn cần trạng thái được phủ tốt và cờ $b$ đúng. "Policy của IQL không bao giờ làm việc lạ" cũng sai: nó được dạy bằng hành động trong dữ liệu, nhưng không có gì cấm nó sinh ra hành động khác khi chạy thật.

## O4.7 | Lấy trung bình trước, chọn cái tốt sau

Bây giờ ta trả lời câu hỏi về cờ bạc. Có hai nút như ở O2.12. Nút chắc chắn luôn cho $0{,}5$. Vé số cho $1$ với xác suất $0{,}1$, còn lại cho $0$. Giá trị thật của hai nút là $Q=(0{,}5;\,0{,}1)$. Nếu ta lấy trung bình theo may rủi trước để có $Q$, rồi mới lấy expectile cao trên hai hành động, kết quả nghiêng về nút chắc chắn. Đúng như ta muốn.

Đảo thứ tự thì sao? Lấy expectile thẳng trên các phần thưởng mà vé số trả về, với $\tau=0{,}9$. Điều kiện cân bằng là $0{,}9\cdot0{,}1\,(1-m)=0{,}1\cdot0{,}9\,m$, cho $m=0{,}5$. Tấm vé số bỗng ngang giá với nút chắc chắn. Đẩy $\tau$ lên $0{,}99$ thì

$$m=\frac{0{,}99\cdot0{,}1}{0{,}99\cdot0{,}1+0{,}01\cdot0{,}9}=\frac{11}{12}\approx0{,}9167$$

trong khi trung bình thật vẫn là $0{,}1$. Thuật toán vừa học rằng vé số tuyệt vời, chỉ vì nó nhìn vào những lần trúng.

Đây là lý do IQL cần cả $Q$ lẫn $V$. $Q$ học bằng sai số bình phương thường, nên nó lấy trung bình theo may rủi của môi trường. $V$ học bằng expectile trên các $Q$ ấy, nên nó chỉ chọn lọc giữa các *hành động*. Nếu bạn định gộp hai mạng làm một cho gọn, hãy nhớ tấm vé số. Trong thực tế $Q$ chỉ là xấp xỉ, nên may rủi vẫn có thể lọt qua một ít.

:::far Tấm vé số đi khắp khóa học
Cùng một lỗi, ba chỗ. Ở O2.12, lọc theo return giữ lại người trúng số. Ở đây, expectile đặt thẳng lên phần thưởng cũng vậy. Ở [O9](lesson:orl-sequence-modeling), mô hình được yêu cầu "cho tôi quỹ đạo đạt $1$ điểm" sẽ mua vé số. Cả ba đều nhìn kết quả trước rồi mới hỏi hành động, trong khi ta cần hỏi ngược lại: làm việc này thì *trung bình* được gì? Phép trung bình nằm trong $Q$ chính là để trả lời câu ấy.
:::

[[30 conceptlab]]
% model=return_conditioning id=orl-iql-lab-2
.lens Vẫn là tấm vé số: so return cao nhất từng thấy với return trung bình khi bấm lại. Lab này không tính loss của IQL, nó chỉ cho thấy vì sao không được lẫn hai con số.
[[/]]

## O4.8 | $\tau$ cao thì nhạy với giá trị sai

Vì expectile là max "mềm", nhiều người nghĩ nó cũng miễn nhiễm với ngoại lệ. Ta thử: hai giá trị $0$ và $M$ xuất hiện bằng nhau, $\tau=0{,}8$, expectile là $0{,}8M$. Khi $M=2$ được $1{,}6$. Khi một lỗi ghi dữ liệu biến $M$ thành $200$, ta được $160$. Expectile dùng bình phương khoảng cách, nên một điểm ở rất xa kéo rất mạnh, và nó không có cách nào biết điểm ấy là lỗi.

Lời hứa "nằm giữa nhỏ nhất và lớn nhất" cũng chỉ đúng cho một tập số cố định. $V(s)$ là một mạng nơ-ron, và ở trạng thái chưa thấy, nó có thể đưa ra bất kỳ số nào. Vì thế khi chọn $\tau$, đừng chỉ tìm mức làm $V$ cao nhất. Hãy cân nhắc critic đáng tin tới đâu, mỗi trạng thái có bao nhiêu hành động và reward nhiễu cỡ nào.

## O4.9 | Hai núm vặn, hai công việc

IQL có hai siêu tham số hay bị vặn cùng lúc. $\tau$ quyết định $V$ *lạc quan* tới đâu trong phạm vi dữ liệu. Hệ số kia, bài này gọi là $\kappa$ (chính là $\beta$ ở công thức rút policy phía trên), quyết định policy *kén chọn* tới đâu, qua trọng số $w=e^{\kappa(Q-V)}$.

Với $Q$ là $0$ và $2$, $\kappa=1$, tỉ lệ trọng số là $e^2$ bất kể $V$ bằng bao nhiêu. Nhưng giờ thêm một mức chặn bằng $1$, như nhiều bản cài vẫn làm. Nếu $V=1{,}6$, hai trọng số $(e^{-1{,}6};\,e^{0{,}4})$ thành $(e^{-1{,}6};\,1)$, tỉ lệ tụt từ $e^2$ xuống $e^{1{,}6}$. Nếu $V=0$, hai trọng số $(1;\,e^2)$ thành $(1;\,1)$, và policy không còn phân biệt được hành động tốt với hành động xấu. Mức chặn đã nối hai núm vặn lại với nhau theo cách không ghi trong công thức gốc. Ngay cả khi không chặn, $V$ vẫn ảnh hưởng tới việc trạng thái nào có tổng trọng số lớn hơn.

Vậy nếu muốn tắt IQL về BC thì vặn núm nào? Đặt $\tau=0{,}5$ chỉ khiến $V$ thành trung bình; policy vẫn ưu tiên hành động có advantage cao khi $\kappa>0$. Phải đặt $\kappa=0$ thì mọi trọng số mới bằng nhau. Khi làm thí nghiệm, hãy đổi từng núm một, nếu không bạn sẽ chẳng biết phần cải thiện đến từ đâu.

## O4.10 | Khi mỗi trạng thái chỉ có một hành động

Câu chuyện "chọn hành động tốt nhất trong dữ liệu" ngầm giả định mỗi trạng thái có vài hành động để so. Với quan sát là ảnh hay số thực, gần như không trạng thái nào lặp lại, nên mỗi trạng thái chỉ có đúng một hành động, và không còn gì để so.

IQL lúc đó sống nhờ sự tổng quát hóa của mạng. $V$ được khớp trơn qua các trạng thái gần nhau, nên nó thực ra đang so hành động ở những trạng thái *tương tự*. Cách này thường hoạt động, nhưng nó dựa vào việc mạng hiểu đúng thế nào là tương tự.

Policy cũng vậy. Một Gaussian có mật độ dương ở khắp nơi, và như cái cây ở O2.7, ngay cả hành động trung bình của nó cũng có thể rơi vào giữa hai lựa chọn tốt. Khi đánh giá, bạn nên nhìn cả ba: khoảng cách từ hành động của policy tới dữ liệu, sai số của $Q$ trên phần giữ riêng, và return thật.

## O4.11 | Ghép đoạn và bước sang online

Khả năng ghép đoạn ở đầu bài dựa vào việc hai quỹ đạo thật sự gặp nhau ở cùng một trạng thái. Nếu quan sát thiếu thông tin, hai trạng thái khác nhau sẽ trông giống nhau, và IQL sẽ vẽ ra một con đường không đi được. Kết quả tốt trên AntMaze cho thấy điều này làm được trong những tác vụ ấy; với dữ liệu của bạn, hãy kiểm tra riêng những tình huống cần ghép.

Khi chuyển sang học online, ghi lại những gì bạn mang theo: policy, $Q$ và $V$ ban đầu, tỉ lệ dữ liệu cũ trong replay, cách thu dữ liệu mới, cờ kết thúc, và số lần cập nhật cho mỗi bước mới. Một phương pháp chuyển tiếp êm ở bài báo vẫn có thể khựng lại nếu bạn đổi thang reward giữa chừng.

[[44 code]]
.title O4 · Vé số, expectile và mức chặn
.prompt Tính tay trước: expectile của $0$ và $2$ với $\tau=0{,}8$; expectile của vé số với $\tau=0{,}9$ và $0{,}99$; tỉ lệ trọng số của $Q=(0;\,2)$ khi chặn ở $1$, lần lượt với $V=1{,}6$ và $V=0$.
.explain Kết quả là $1{,}6$; rồi $0{,}5$ và $0{,}9167$; rồi $e^{1{,}6}\approx4{,}953$ và $1$, trong khi tỉ lệ khi không chặn luôn là $e^2\approx7{,}389$. Thử đổi mức chặn thành $10$ xem $V=0$ còn mất phân biệt không.
[[/]]

[[45 summary]]
.items
- IQL học $V$ bằng expectile của $Q$ trên hành động có trong dữ liệu, nên target của $Q$ không cần phép max. Nó vẫn bootstrap qua $V(s')$.
- Expectile cân bằng khoảng cách, quantile cân bằng số lượng. Expectile vẫn bị ngoại lệ kéo mạnh.
- Phải lấy trung bình theo may rủi trước rồi mới chọn giá trị cao; đảo thứ tự thì thuật toán học cách mua vé số.
- $\tau$ chỉnh độ lạc quan của $V$, $\kappa$ chỉnh độ kén chọn của policy. Mức chặn trọng số làm hai thứ này dính vào nhau.
- Khi chạy thật, policy vẫn có thể làm việc lạ, và việc ghép đoạn vẫn cần dữ liệu phủ chỗ nối.
[[/]]

[[46 reflist]]
[[/]]

[[47 quiz]]
.qs
Q: Khi học giá trị, IQL tránh được loại câu hỏi nào?
*A) Hỏi $Q$ ở hành động do policy tự lấy mẫu
B) Hỏi về mọi trạng thái lạ khi chạy thật
C) Mọi loại xấp xỉ hàm
D) Mọi loại hàm giá trị
E: Target của $Q$ chỉ cần $V(s')$, nên không phải chọn hành động ở $s'$. Bootstrap vẫn còn, và policy vẫn có thể gặp trạng thái lạ khi chạy.

Q: Expectile và quantile khác nhau ở loss nào?
A) Cả hai dùng trị tuyệt đối
*B) Expectile dùng bình phương lệch, quantile dùng trị tuyệt đối lệch
C) Cả hai dùng log
D) Không cái nào có loss
E: Vì dùng bình phương nên expectile cân bằng khoảng cách tới các điểm. Vì vậy $\tau=0{,}8$ không có nghĩa là 80% dữ liệu nằm dưới.

Q: Với một tập hữu hạn các giá trị, expectile tiến tới đâu khi $\tau\to1$?
A) Vô cùng
B) Trung bình
*C) Giá trị lớn nhất trong tập
D) Số 0
E: Khi lỗi đoán thấp bị phạt gần như toàn bộ, chỉ còn cách nâng lên sát giá trị lớn nhất. Điều này không áp cho $V(s)$ của mạng ở trạng thái chưa thấy.

Q: IQL rút policy bằng cách nào?
A) Tra bảng hành động trong dữ liệu
B) Lấy đạo hàm của $V$
C) Chọn hành động ngẫu nhiên đều
*D) Bắt chước hành động trong dữ liệu với trọng số theo advantage
E: Trọng số được tính xong rồi ngắt gradient. Policy là một mạng nên khi chạy vẫn có thể sinh hành động mới.

Q: Đặt $\tau=0{,}5$ có biến IQL thành BC không?
*A) Không, policy vẫn ưu tiên hành động có advantage cao
B) Có, luôn luôn
C) Có, nếu mạng phi tuyến
D) Có, nếu dùng hai critic
E: $\tau=0{,}5$ chỉ khiến $V$ thành trung bình. Muốn mọi hành động được bắt chước như nhau thì phải cho $\kappa=0$.

Q: Vé số trả $1$ với xác suất $0{,}1$, còn lại trả $0$. Expectile của phần thưởng với $\tau=0{,}99$ là bao nhiêu?
A) $0{,}1$
B) $0{,}5$
*C) $11/12\approx0{,}9167$
D) $1{,}6$
E: Gần bằng giải thưởng, dù trung bình chỉ $0{,}1$. Vì vậy IQL phải lấy trung bình vào $Q$ trước, rồi mới dùng expectile.

Q: $Q=(0;\,2)$, $V=0$, $\kappa=1$, trọng số bị chặn ở $1$. Tỉ lệ trọng số giữa hành động tốt và xấu là bao nhiêu?
A) $e^2$
B) $e$
C) $0$
*D) $1$
E: Hai trọng số gốc là $1$ và $e^2$. Chặn ở $1$ thì cả hai bằng $1$, và policy mất khả năng phân biệt.

Q: Hai giá trị $0$ và $M$ xuất hiện bằng nhau. Expectile với $\tau=0{,}8$ là bao nhiêu?
*A) $0{,}8M$
B) Trung vị
C) Luôn là $2$
D) Một số không phụ thuộc $M$
E: Từ $0{,}8(M-m)=0{,}2m$ suy ra $m=0{,}8M$. Giá trị $M$ sai lên 100 lần thì expectile cũng sai theo 100 lần.
[[/]]
