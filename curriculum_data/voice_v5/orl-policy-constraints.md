@lesson orl-policy-constraints | O7 | Policy Constraints trong Offline RL: Support, Density, KL Direction, BCQ & BEAR
@sig meaning.h3.p.p.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.conceptlab.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Ràng buộc policy trong offline RL: BCQ, BEAR và chiều của KL
@short
Ràng buộc policy: BCQ và BEAR
@lede
Bạn chỉ có một cuốn nhật ký ghi lại những gì người khác đã làm, và phải học để làm tốt hơn họ. Bạn được phép đi xa khỏi cuốn nhật ký tới đâu? Câu trả lời phụ thuộc vào cách ta định nghĩa chữ "gần".
@studio
- Một bạn nói: "Muốn an toàn trong offline RL thì phải bắt chước dữ liệu càng giống càng tốt." Dùng ví dụ ba hành động trong bài, giải thích vì sao ta có thể thay đổi tần suất chọn mà vẫn ở trong vùng có dữ liệu, và khi nào việc đó giúp policy tốt hơn.
- Tự tính lại, không nhìn bài: hai giá trị backup $0{,}9$ và $90$, KL theo cả hai chiều, và $\mathrm{MMD}^2\approx0{,}0002$. Ở mỗi con số, nói nó cảnh báo điều gì.
- Chọn một phương pháp offline RL bạn đã đọc và viết một phiếu mô tả ràng buộc của nó: so với phân phối nào, đo bằng gì, ước lượng từ mẫu ra sao, ép cứng hay phạt mềm, và nó hỏng trong tình huống nào.
@body

[[0 meaning]]
.why "Giữ policy gần dữ liệu" là lời khuyên ai học offline RL cũng nghe. Nhưng gần theo nghĩa nào? Hai policy có thể cùng "gần" theo một thước đo, trong khi một cái chỉ làm những việc đã có người thử, cái kia thỉnh thoảng làm điều chưa ai biết hậu quả. Bài này giúp bạn đọc ra ràng buộc thật sự nằm sau tên của mỗi phương pháp.
.learn
- Tách hai việc hay bị gộp: chọn hành động tốt nhất trong vùng có dữ liệu, và bắt chước đúng tần suất của dữ liệu.
- Hiểu vì sao toán tử Bellman bị giới hạn vẫn hội tụ, và sự hội tụ ấy chưa nói gì về mạng nơ-ron học từ dữ liệu hữu hạn.
- Biết hai chiều của KL phạt hai kiểu lệch khác nhau, bằng một ví dụ hai hành động.
- Đọc BCQ và BEAR với đúng những phép xấp xỉ mà chúng dùng.
.pre O1 về lỗi ngoại suy; O2 về phạt mềm kiểu TD3+BC; O6 về support và mật độ; R6 về phương trình Bellman và tính co; IT5 về các độ đo khác biệt giữa hai phân phối.
.next O8 thay ràng buộc bằng một mô hình môi trường có phạt bất định; O9 bỏ hẳn Bellman và dùng mô hình chuỗi; bài 4 dùng hai chiều KL của O7.4 cho teacher và student; PG1.8 gặp lại cái bẫy trung bình của O7.8 trong PPO.
[[/]]

Ở [O1](lesson:orl-intro) bạn đã thấy nguyên nhân làm offline RL hỏng: critic chấm điểm cao cho những hành động không có trong dữ liệu, và không ai thử giúp để sửa lại. Cách chữa tự nhiên nhất là cấm policy bén mảng tới đó. Bài này xem lệnh cấm ấy có thể được viết ra bằng những cách nào.

## O7.1 | Ba phương pháp, ba kiểu "ở gần dữ liệu"

Lấy ba phương pháp cùng học từ một bộ dữ liệu. Behavior cloning (BC) cố chép lại phân phối hành động của người tạo dữ liệu. TD3+BC đi tìm hành động có $Q$ cao, nhưng trả một khoản phạt mềm khi hành động ấy cách xa hành động trong dữ liệu. Nhóm batch-constrained, mà BCQ là đại diện, thì giới hạn ngay từ đầu danh sách hành động được đem ra xét, cả lúc tính mục tiêu Bellman lẫn lúc cải thiện policy.

Nhìn lướt qua, cả ba đều "ở gần dữ liệu", nhưng chúng giải ba bài toán tối ưu khác nhau. Vì vậy trước khi nhớ tên phương pháp, bạn nên hỏi bốn câu về bất kỳ ràng buộc nào. Nó áp ở những trạng thái nào? Nó so với policy nào? Nó là lệnh cấm cứng hay chỉ là một khoản phạt? Và khi đem policy ra chạy thật, có gì bảo đảm nó còn được giữ không?

Câu cuối hay bị bỏ quên nhất. Một mạng học từ dữ liệu không phải bảng tra cứu, nó vẫn có thể trả về những hành động chưa từng xuất hiện.

## O7.2 | Ba hành động, và chỗ tách "có dữ liệu" khỏi "nhiều dữ liệu"

Ta làm một ví dụ nhỏ tới mức tính nhẩm được. Tại một trạng thái có ba hành động. Người tạo dữ liệu chọn chúng với xác suất $(0{,}9;\ 0{,}1;\ 0)$, còn critic đã học chấm $Q=(0,1,100)$.

Nếu lấy max trên cả ba, ta chọn hành động thứ ba. Nhưng con số 100 ấy ở đâu ra? Chưa ai thử hành động này lần nào, nên nó chỉ là lời đoán của mạng. Nếu chỉ cho phép hai hành động đã từng xuất hiện, lựa chọn tốt nhất là hành động thứ hai, với điểm $1$. Còn nếu bắt chước đúng tần suất của dữ liệu thì điểm kỳ vọng chỉ là $0{,}9\times0+0{,}1\times1=0{,}1$.

So hai con số cuối, bạn thấy điều quan trọng nhất của bài: **ở trong vùng có dữ liệu không có nghĩa là phải làm theo thói quen của dữ liệu**. Ta được quyền dồn hết xác suất vào hành động hiếm nhưng tốt, miễn là nó đã được thử. Đây là cặp chữ bạn vừa gặp ở O6: tập các hành động có xác suất dương là support, còn xác suất cụ thể của từng hành động là mật độ. BC giữ cả hai, còn ràng buộc theo support chỉ giữ cái đầu.

Lỗi ở hành động thứ ba còn lan ngược về trước qua mục tiêu Bellman $r+\gamma\max_{a'}Q(s',a')$. Cho $r=0$ và $\gamma=0{,}9$, mục tiêu của bước liền trước là $0{,}9\times1=0{,}9$ nếu lấy max trong vùng cho phép, và $0{,}9\times100=90$ nếu lấy max trên tất cả.

Ở trong vùng cho phép mới là điều kiện cần. Muốn nói policy thật sự tốt lên, bạn còn cần $Q$ ở các hành động được phép phải đủ đúng, và phải biết policy mới sẽ đi qua những trạng thái nào.

[[7 anim]]
% scene=trust id=anim-orl-policy-constraints-1
.lens Hoạt cảnh đo khoảng cách bằng KL giữa hai policy. Trong bài này, hãy coi policy xuất phát là người tạo dữ liệu, còn ngưỡng là giới hạn ta tự đặt ra.
[[/]]

[[8 conceptlab]]
% model=coverage id=orl-policy-constraints-lab-2
.lens Dữ liệu chỉ có một hành động. Kéo xác suất chọn hành động chưa ai thử và xem hai thế giới, cùng khớp với dữ liệu, cho hai kết quả cách xa nhau tới đâu.
[[/]]

## O7.3 | Lấy max trong vùng cho phép thì có còn hội tụ không?

Ta vừa sửa phép max, nên phải kiểm tra xem phương trình Bellman có còn hoạt động không. Gọi $A_D(s)$ là tập hành động được phép tại trạng thái $s$, và giả sử nó không rỗng ở mọi trạng thái cần xét. Toán tử Bellman bị giới hạn là

$$T_D Q(s,a)=r(s,a)+\gamma\,\mathbb{E}_{s'\sim P}\Big[\max_{a'\in A_D(s')}Q(s',a')\Big]$$

Đọc thành lời: lấy reward, cộng $\gamma$ lần giá trị của hành động tốt nhất *trong số được phép* ở trạng thái kế tiếp. Ở R6, cách lặp hội tụ được vì mỗi lần cập nhật làm hai lời đoán bất kỳ xích lại gần nhau. Tính chất ấy còn giữ được, vì phép max trên một tập nhỏ hơn vẫn là phép max: khi hai hàm $Q$ lệch nhau nhiều nhất là $\delta$, hai giá trị max cũng lệch nhau nhiều nhất là $\delta$. Nhân thêm $\gamma<1$ thì độ lệch co lại.

:::slow Vì sao lấy max không làm độ lệch lớn thêm?
Hai lời đoán chấm hai hành động là $(3;\ 5)$ và $(4;\ 4{,}5)$. Chúng lệch nhau $1$ ở hành động đầu và $0{,}5$ ở hành động sau, nên lệch nhiều nhất là $1$. Hai giá trị max là $5$ và $4{,}5$, chỉ lệch $0{,}5$. Tổng quát, nếu mọi điểm chỉ xê dịch tối đa $1$ thì điểm cao nhất cũng không thể nhảy quá $1$. Nhân với $\gamma=0{,}9$, độ lệch sau một lần cập nhật chỉ còn tối đa $0{,}9$, lần nữa còn $0{,}81$, và cứ thế nhỏ dần.
:::

Vậy với reward bị chặn, $T_D$ vẫn là phép co hệ số $\gamma$ theo chuẩn sup (tức độ lệch lớn nhất trên mọi cặp trạng thái và hành động), và lặp mãi sẽ tới một điểm bất động duy nhất. Điểm ấy là lời giải tối ưu của bài toán hẹp hơn, nơi bạn chỉ được chọn hành động trong $A_D$.

Rất dễ đọc quá tay kết quả này. Nó nói về toán tử chính xác, trong đó ta biết $P$. Khi học từ dữ liệu, có thể một hành động được phép nhưng dữ liệu lại chỉ ghi được vài kết quả của nó, và lớp hàm biểu diễn $Q$ cũng có sai số riêng. Chứng minh trên không tự chuyển thành lời bảo đảm cho BCQ hay BEAR dùng mạng nơ-ron.

Chọn $A_D$ rộng hay hẹp cũng là một đánh đổi. Nới rộng thì ít bỏ sót hành động tốt hơn, nhưng phải tin critic ở những chỗ ít dữ liệu. Siết quá chặt thì điểm số đáng tin, nhưng có thể đã gạch luôn hành động hay nhất ra khỏi danh sách.

## O7.4 | Đảo thứ tự hai phân phối trong KL thì chuyện gì xảy ra?

Nhiều phương pháp viết ràng buộc bằng KL, và ở đây có một chi tiết nhỏ mà hậu quả lớn: phân phối nào đứng trước. Lấy hai hành động. Người tạo dữ liệu luôn chọn hành động đầu, $\beta=(1,0)$. Policy ta đang xét chia đều, $\pi=(0{,}5;\ 0{,}5)$, tức dành nửa xác suất cho hành động chưa ai thử.

Tính chiều thứ nhất: $\mathrm{KL}(\beta\,\|\,\pi)=1\times\log\frac{1}{0{,}5}=\log2$. Một con số hữu hạn, trông khá hiền. Chiều thứ hai, $\mathrm{KL}(\pi\,\|\,\beta)$, có số hạng $0{,}5\log\frac{0{,}5}{0}$, nên bằng $\infty$. Cùng hai phân phối ấy, một chiều cho qua, một chiều cấm tuyệt đối.

Lý do là KL lấy trung bình theo phân phối đứng trước. $\mathrm{KL}(\beta\,\|\,\pi)$ chỉ xét những hành động mà *dữ liệu* hay làm, nên không để ý rằng $\pi$ còn định làm thêm việc khác. $\mathrm{KL}(\pi\,\|\,\beta)$ nhìn vào những gì *policy mới* định làm, nên nó phát hiện ngay việc bước ra ngoài. Các bài báo dùng chữ "forward" và "reverse" không thống nhất, nên cứ viết rõ thứ tự cho chắc.

Tuy vậy, $\mathrm{KL}(\pi\,\|\,\beta)$ cũng có chỗ hở. Với hành động liên tục, ta thường ước lượng $\beta$ bằng một phân phối Gauss, mà mật độ Gauss dương ở khắp nơi. Về hình thức, support của nó là toàn bộ không gian, nên KL luôn hữu hạn dù ở phần đuôi chẳng có điểm dữ liệu nào. "Gần $\beta$ theo KL" và "có dữ liệu làm chứng" vẫn là hai chuyện khác nhau.

:::far Người tạo dữ liệu là teacher, policy là student
Thay $\beta$ bằng teacher và $\pi$ bằng student, bạn có đúng cặp KL của chưng cất ở [bài 4](lesson:kl). Chiều có $\beta$ đứng trước chính là behavior cloning: nó bằng cross-entropy mà BC làm nhỏ, trừ đi entropy của $\beta$, vốn là hằng số. Vì thế BC sợ bỏ sót và chép cả phần dở. Chiều có $\pi$ đứng trước thì sợ đi lạc. Điểm khác là ở chưng cất ta hỏi được teacher về bất cứ câu nào, còn ở đây $\beta$ chỉ để lại một cuốn nhật ký.
:::

[[15 conceptlab]]
% model=information id=orl-policy-constraints-lab-1
.lens Đẩy $q(A)$ về sát $0$ trong khi giữ $p(A)$ lớn và xem $\mathrm{KL}(p\,\|\,q)$ phình lên. Thanh kéo dừng ở $0{,}01$, còn trường hợp $q=0$ bạn phải tự suy ra như trong bài: thay $0$ bằng một số rất nhỏ sẽ biến lệnh cấm thành một khoản phạt.
[[/]]

## O7.5 | BCQ: sinh vài ứng viên giống dữ liệu, rồi chọn cái tốt nhất

Trong ví dụ ba hành động, ta liệt kê được tập cho phép. Khi hành động là góc quay của các khớp robot thì không thể liệt kê. BCQ xử lý chuyện này rất tự nhiên: học một mô hình sinh để bắt chước hành động trong dữ liệu, lấy ra vài ứng viên, cho phép chỉnh mỗi ứng viên một chút trong giới hạn nhất định, rồi chọn ứng viên có $Q$ cao nhất. Bản đầy đủ trong bài báo còn dùng hai critic khi tính mục tiêu.

Nếu bạn đến từ phía LLM, hãy nghĩ tới best-of-$N$ (HF5.2): mô hình gốc sinh $N$ câu, bộ chấm giữ câu điểm cao nhất. Ở BCQ, mô hình sinh giữ vai mô hình gốc và $Q$ giữ vai bộ chấm.

Cách làm này *xấp xỉ* quy tắc "chỉ chọn trong vùng có dữ liệu". Nó không kiểm tra từng ứng viên xem có thật trong dữ liệu hay không. Mô hình sinh có thể bỏ sót một kiểu hành động hiếm, có thể trộn hai kiểu thành một thứ dở dang, và có thể sai hẳn ở trạng thái nó chưa gặp.

Thử một trường hợp cụ thể: trước một vật cản, dữ liệu gồm toàn hành động $-1$ (lách trái) và $+1$ (lách phải). Mô hình sinh, hoặc bước chỉnh thêm, có thể cho ra $0$ ở giữa, tức là đi thẳng. Về khoảng cách, $0$ chẳng xa điểm dữ liệu nào. Về ý nghĩa, nó đâm vào vật cản, giống chiếc xe lao vào cái cây ở O2.7. Giới hạn chỉnh sửa đo bằng tọa độ của hành động, nên nó không hứa hẹn gì về reward.

Số ứng viên cũng là một núm chỉnh. Lấy nhiều thì dễ gặp kiểu hành động hiếm, nhưng tốn tính toán hơn và dễ vớ phải ứng viên bị critic chấm cao nhầm. Best-of-$N$ với một bộ chấm sai cũng chịu đúng rủi ro này.

[[19 anim]]
% scene=ood id=anim-orl-policy-constraints-2
.lens So hai chế độ: tin critic hoàn toàn và phạt vùng lạ. Để ý khoảng cách giữa điểm critic chấm và giá trị thật khi policy rời vùng có dữ liệu.
[[/]]

## O7.6 | BEAR: đo khoảng cách bằng mẫu với MMD

Nếu BCQ kiểm soát danh sách ứng viên thì BEAR kiểm soát cả phân phối của policy. Bài báo phân tích sai số tích lũy khi bootstrap từ những hành động ngoài dữ liệu, rồi đề xuất giữ policy trong vùng dữ liệu bằng một độ đo tính được từ mẫu, tên là MMD (maximum mean discrepancy).

Ý tưởng của MMD: lấy một nhóm hành động từ policy, một nhóm từ dữ liệu, rồi dùng một hàm kernel $k$, tức một thước đo độ giống nhau giữa hai điểm, để xem hai nhóm có giống nhau không. Muốn tái lập, bạn phải biết kernel nào, độ rộng bao nhiêu, bao nhiêu mẫu, ngưỡng nào, và actor được cập nhật ra sao.

MMD nhỏ có bảo đảm policy vẫn ở trong vùng dữ liệu không? Ta thử dựng một phản ví dụ. Dữ liệu luôn chọn hành động $0$. Policy chọn $0$ gần như mọi lúc, nhưng với xác suất $\varepsilon$ nó nhảy tới một hành động $L$ rất xa. Như vậy hai phân phối chỉ khác nhau ở một phần xác suất $\varepsilon$ được dời từ $0$ sang $L$. MMD bình phương đo bình phương của độ dời ấy, nên $\varepsilon$ cũng bị bình phương. Với kernel RBF chuẩn hóa sao cho $k(x,x)=1$, kết quả là

$$\mathrm{MMD}^2=2\varepsilon^2\big(1-k(0,L)\big)$$

Khi $L$ rất xa, $k(0,L)\approx0$. Thay $\varepsilon=0{,}01$ ta được $2\times0{,}0001=0{,}0002$. Con số nhỏ xíu, trong khi cứ khoảng một trăm lần thì policy lại nhảy ra chỗ chưa ai biết một lần.

Cú nhảy ấy nguy hiểm tới đâu thì tùy bài toán. Trong một trò chơi điện tử có thể chẳng sao; với một chiếc xe chạy hàng nghìn bước thì gần như chắc chắn nó sẽ xảy ra. Bởi vậy MMD nhỏ là một chỉ số tốt để theo dõi, còn dùng nó làm giấy chứng nhận an toàn thì không được.

## O7.7 | Ta có thật sự biết policy tạo dữ liệu không?

Từ đầu bài ta viết $\beta$ như thể có sẵn trong tay. Trên thực tế, nhật ký thường chỉ ghi hành động đã chọn, không ghi xác suất. Ta phải ước lượng $\beta$, và ước lượng thì có sai số.

Với hành động rời rạc, một hành động có số lần đếm bằng $0$ chưa chắc có xác suất thật bằng $0$, có thể chỉ là chưa gặp. Với hành động liên tục, gần như không hành động nào lặp lại chính xác, nên câu hỏi "đã từng xuất hiện chưa" mất nghĩa, và bạn phải nói rõ thế nào là đủ gần. Nhãn "ngoài phân phối" vì thế là một phán đoán kèm độ bất định, không ai đưa sẵn cho ta.

Thêm dữ liệu cũng chưa chắc chữa được, nếu người tạo dữ liệu nhìn thấy thứ mà bạn không thấy. Tài xế nghe được tiếng còi, còn nhật ký chỉ có hình ảnh. Khi đó $\beta$ ước lượng theo hình ảnh sẽ trộn nhiều cách cư xử khác nhau vào một.

Mà ngay cả khi biết đúng $\beta$, ràng buộc thường chỉ được tính trung bình trên các trạng thái *có trong dữ liệu*. Policy mới có thể đi tới những trạng thái khác, nơi ràng buộc chưa từng được kiểm tra. Lệch một chút ở mỗi bước, trong một môi trường nhạy, vẫn có thể dẫn tới một nơi rất xa. Hãy xem lại O1 và [R12](lesson:rl-pomdp) để kiểm tra các giả định này trước khi tranh luận nên dùng độ đo nào. Mục sau cho thấy riêng phép lấy trung bình đã đủ gây chuyện.

## O7.8 | Trung bình rất đẹp, một trạng thái rất tệ

Có hai trạng thái, xuất hiện trong dữ liệu với tần suất $(0{,}99;\ 0{,}01)$. Độ lệch giữa policy mới và dữ liệu ở hai nơi ấy là $(0,10)$. Trung bình theo dữ liệu là $0{,}99\times0+0{,}01\times10=0{,}1$. Nhìn báo cáo, ai cũng yên tâm.

Bây giờ giả sử policy mới có xu hướng đi về phía trạng thái thứ hai, nên tần suất gặp đổi thành $(0{,}5;\ 0{,}5)$. Độ lệch tại từng trạng thái vẫn y nguyên, nhưng trung bình đã nhảy lên $5$. Con số này chỉ minh họa việc đổi trọng số, ta chưa dựng môi trường nào để policy đi như vậy. Nhưng nó cho thấy từ "trung bình trên dữ liệu thì nhỏ" tới "policy khi chạy thật vẫn ở gần" còn thiếu một giả định, về nơi policy sẽ tới. PPO cũng có cái bẫy y hệt: KL trung bình trong batch rất nhỏ mà một nhóm trạng thái hiếm đã đổi hẳn (PG1.8).

Các thuật toán chọn những cách khác nhau: đặt ngưỡng ở từng trạng thái, chặn trường hợp xấu nhất, hoặc chỉ phạt trung bình. Mỗi cách cho một tập policy khác. Vì vậy khi đọc một con số KL hay MMD, hãy tìm thêm số mẫu ở từng nhóm trạng thái và kết quả riêng cho các trạng thái hiếm.

## O7.9 | Phối hợp với các cách khác, và viết phiếu ràng buộc

Đến đây có thể bạn nghĩ: vậy cứ dùng thật nhiều ràng buộc cho chắc. Ràng buộc policy, critic bi quan như [CQL](lesson:orl-cql), phạt bất định của mô hình ở bài sau, cộng cả lại? Ghép được, nhưng mỗi thứ đổi mục tiêu, đổi tập policy và thêm chi phí. Siết quá thì policy chẳng khác gì người tạo dữ liệu, và bạn mất lý do để làm RL. Còn khoản phạt hữu hạn thì vẫn có thể bị vượt qua nếu critic chấm điểm đủ cao.

Muốn biết ràng buộc giúp được gì, hãy so ba thứ trên cùng dữ liệu và cùng ngân sách đánh giá: BC, phương pháp có ràng buộc, và bản không ràng buộc.

Đoạn mã dưới đây tính lại ba ví dụ của bài: chọn hành động trong và ngoài vùng dữ liệu, KL hai chiều, và MMD. Sau đó hãy tự viết một phiếu ràng buộc cho một phương pháp bạn quan tâm, gồm phân phối làm mốc, định nghĩa vùng cho phép, cách ước lượng, cách ép buộc, ngân sách và một tình huống hỏng. Đánh dấu chỗ nào là phép tính chính xác, chỗ nào là xấp xỉ cần thực nghiệm kiểm chứng.

[[32 code]]
.title O7 · Tính tay vùng cho phép, KL và MMD
.prompt Trước khi mở lời giải, hãy tính ba thứ: hành động được chọn và giá trị backup khi có và không có ràng buộc; KL theo hai chiều giữa $(1,0)$ và $(0{,}5;\ 0{,}5)$; và $\mathrm{MMD}^2$ khi policy nhảy ra xa với xác suất $0{,}01$.
.explain Chạy mã, bạn thấy hai giá trị backup $0{,}9$ và $90$, KL lần lượt $0{,}693$ và vô hạn, $\mathrm{MMD}^2=0{,}0002$. Dòng in cuối nhắc lại điểm đáng nhớ: con số cuối rất nhỏ dù policy vẫn dành $0{,}01$ xác suất cho một hành động rất xa. Mọi phân phối và điểm số ở đây do ta tự đặt để dễ tính.
[[/]]

[[33 summary]]
.items
- Ở trong vùng có dữ liệu và bắt chước đúng tần suất của dữ liệu là hai yêu cầu khác nhau. Yêu cầu thứ nhất vẫn cho phép dồn xác suất vào hành động hiếm mà tốt.
- Một ràng buộc thật sự cấm điều gì là do ba thứ quyết định: chiều của KL, cách ước lượng policy tạo dữ liệu, và trạng thái nào được tính vào trung bình.
- BCQ và BEAR là các phép xấp xỉ. Ứng viên sinh ra trông giống dữ liệu, hay MMD nhỏ, đều chưa bảo đảm policy nằm trọn trong vùng đã được thử.
[[/]]

[[34 reflist]]
[[/]]

[[35 quiz]]
.qs
Q: Người tạo dữ liệu chọn ba hành động với xác suất $\beta=(0{,}9;\ 0{,}1;\ 0)$, critic chấm $Q=(0,1,100)$. Nếu chỉ được chọn trong các hành động đã xuất hiện, ta chọn hành động có chỉ số nào (đếm từ 0)?
A) $0$, vì nó phổ biến nhất
*B) $1$
C) $2$, vì điểm cao nhất
D) Không chọn được hành động nào
E: Tập được phép là $\{0,1\}$, và $Q$ lớn nhất trong đó là $1$ ở chỉ số $1$. Điểm $100$ của hành động còn lại chưa có dữ liệu nào làm chứng.

Q: Với $\beta=(1,0)$ và $\pi=(0{,}5;\ 0{,}5)$, hai giá trị $\mathrm{KL}(\beta\,\|\,\pi)$ và $\mathrm{KL}(\pi\,\|\,\beta)$ lần lượt là gì?
A) $0$ và $0$
B) $\infty$ và $\log2$
*C) $\log2$ và $\infty$
D) $\infty$ và $\infty$
E: KL lấy trung bình theo phân phối đứng trước. Khi $\pi$ đứng trước, nửa xác suất của nó rơi vào chỗ $\beta$ bằng $0$, nên kết quả là vô hạn.

Q: BCQ lấy ứng viên từ một mô hình sinh đã học. Các ứng viên ấy có chắc nằm trong vùng hành động của dữ liệu không?
A) Có, vì mô hình chỉ học từ dữ liệu
B) Có, nếu mô hình sinh là VAE
C) Có, nếu lấy đủ nhiều ứng viên
*D) Không, vì cả mô hình sinh lẫn bước chỉnh thêm đều là xấp xỉ
E: Mô hình có thể trộn hai kiểu hành động thành một kiểu chưa ai làm, như $0$ nằm giữa $-1$ và $+1$. Ở trạng thái lạ nó còn dễ sai hơn.

Q: MMD giữa policy và dữ liệu rất nhỏ. Vậy policy có chắc nằm trọn trong vùng có dữ liệu không?
*A) Không, một phần xác suất nhỏ ở rất xa vẫn cho MMD nhỏ
B) Có, vì MMD bằng $0$ khi hai phân phối trùng nhau
C) Có, miễn là dùng kernel RBF
D) Có, miễn là dữ liệu đủ lớn
E: Với $\varepsilon=0{,}01$ xác suất nhảy ra xa, $\mathrm{MMD}^2\approx2\varepsilon^2=0{,}0002$. Xác suất nhỏ bị bình phương nên gần như biến mất khỏi thước đo.

Q: Toán tử Bellman bị giới hạn là một phép co. Điều đó có bảo đảm mạng $Q$ học từ dữ liệu sẽ chính xác không?
A) Có, vì điểm bất động là duy nhất
*B) Không, sai số do thiếu dữ liệu và do lớp hàm vẫn còn
C) Có, chỉ cần $\gamma<1$
D) Có, nếu actor tất định
E: Phép co nói về toán tử chính xác khi đã biết môi trường. Học từ dữ liệu hữu hạn bằng mạng nơ-ron là một bài toán khác, có thêm nguồn sai số riêng.

Q: Ta ước lượng policy tạo dữ liệu bằng phân phối Gauss, nên mật độ dương với mọi hành động. Vậy có dữ liệu ở mọi vùng chưa?
A) Rồi, vì mật độ dương
B) Rồi, nếu KL hữu hạn
*C) Chưa, support về hình thức khác với việc có mẫu thật ở đó
D) Rồi, nếu mật độ đã chuẩn hóa
E: Phần đuôi của phân phối Gauss dương là do công thức, không do có ai từng thử. Ở những vùng đó ta không có kết quả nào để học.

[[/]]
