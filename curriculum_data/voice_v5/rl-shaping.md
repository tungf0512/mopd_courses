@lesson rl-shaping | R13 | Reward Design & Potential-Based Shaping: khi thêm thưởng làm đổi bài toán
@sig meaning.h3.p.p.p.mathdeep.mathdeep.anim.conceptlab.h3.p.p.h3.p.p.code.reflist.h3.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Thưởng thêm dọc đường: khi nào giúp, khi nào làm lệch
@short
Thưởng thêm mà không lệch đích
@lede
Bạn hứa cho con một viên kẹo mỗi lần chịu ngồi vào bàn học. Tuần sau, con ngồi vào bàn hai mươi lần một ngày, lần nào cũng đứng dậy ngay. Có cách nào thưởng dọc đường mà không bị "lách" như vậy không?
@studio
- Một bạn nói: "Định lý bảo shaping không đổi policy tối ưu, nên chắc chắn học nhanh hơn." Hãy tách câu này thành phần đúng và phần chưa có căn cứ, rồi thêm một ví dụ về chi phí mà shaping không giải quyết được.
- Policy an toàn được $1$ điểm, không tốn chi phí; policy liều được $3$ điểm, tốn $0{,}5$. Ngân sách chi phí trung bình là $0{,}1$. Tự suy tỉ lệ trộn tốt nhất và điểm đạt được, rồi nói phép tính cần giả định gì.
- Bạn thêm điểm từng bước vào một hệ huấn luyện LLM. Hãy thiết kế phần ghi log để sau này trả lời được: điểm gốc bao nhiêu, phần thưởng thêm bao nhiêu, chi phí bao nhiêu, và potential lúc ấy là phiên bản nào.
@body

[[0 meaning]]
.why Reward chỉ đến ở cuối ván thì học rất chậm, nên ai cũng muốn thưởng thêm dọc đường. Nhưng thưởng sai cách là đổi luôn bài toán, và agent sẽ giỏi một thứ bạn không hề muốn. Bài này tìm ra một dạng thưởng thêm *chắc chắn* không đổi policy tối ưu, rồi xem điều kiện nào hỏng thì lời hứa ấy cũng hỏng.
.learn
- Tách ba con số hay bị lẫn: reward của bài toán, điểm dùng để huấn luyện, và điểm dùng để đánh giá.
- Tự chứng minh thưởng theo potential triệt tiêu dọc đường, và chỉ ra điều kiện ở cuối ván.
- Dựng một ví dụ trong đó thưởng đều mỗi bước làm đảo thứ hạng của hai đường đi.
- Phân biệt "không đổi policy tối ưu" với "học nhanh hơn" và với "thỏa một ràng buộc chi phí".
.pre R1 về return có chiết khấu và ví dụ đổi $\gamma$ là đổi lời giải; R6 về policy tối ưu và trạng thái kết thúc; R7 về TD error.
.next B6 kể những cách agent lách phần thưởng; A4 thưởng theo từng bước cho LLM; U18 thiết kế thưởng cho agent tìm tài liệu.
[[/]]

## R13.1 | Bạn đang thật sự muốn điều gì?

Trước khi thêm thưởng, hãy viết ra điều bạn muốn. Agent phải làm xong việc, ít tốn bước, trả lời nhanh, và đừng làm gì nguy hiểm. Bốn điều này không tự cộng lại thành một con số. Khi gom chúng thành một tổng có trọng số, bạn đã chọn một mức đánh đổi, và nếu "đừng làm gì nguy hiểm" là một giới hạn cứng thì tổng ấy không bảo đảm nó được tôn trọng.

Hệ số $\gamma$ cũng nằm trong phần "muốn". Người ta hay coi nó như một mẹo giảm nhiễu, nhưng nó quyết định điểm đến sớm đáng giá hơn điểm đến muộn bao nhiêu. Đổi $\gamma$ là đổi bài toán. Và với những việc chạy mãi không dừng, đừng cứ đặt $\gamma=1$ rồi cộng, vì tổng có thể vô hạn; người ta thường tối ưu reward trung bình mỗi bước, chuyện của R16.

Điều thứ ba là thước đo. Thêm thưởng rồi thấy đường cong huấn luyện đi lên thì chưa có gì đáng mừng: có thể bạn chỉ đang nhìn thấy chính phần thưởng vừa thêm. Luôn đánh giá bằng reward gốc.

Giờ quay lại chuyện viên kẹo. Đứa trẻ lách được vì ngồi xuống thì được thưởng mà đứng lên thì không mất gì. Vậy sửa thế này: gắn cho mỗi trạng thái một độ cao $\Phi(s)$, gọi là *potential* (thế năng), chẳng hạn càng gần đích càng cao. Đi lên thì được cộng, đi xuống thì bị trừ lại.

[[5 mathdeep]]
% công thức (giữ nguyên): r\prime(s,a,s\prime)=r(s,a,s\prime)+\gamma\Phi(s\prime)-\Phi(s)
.name Thưởng theo potential
.whole Mỗi bước, reward mới bằng reward cũ cộng độ cao của nơi vừa tới (nhân $\gamma$) trừ độ cao của nơi vừa rời. $\gamma$ phải đúng là hệ số chiết khấu của return. Nếu ván dừng sau hữu hạn bước, đặt $\Phi=0$ ở mọi trạng thái kết thúc là một cách đơn giản đủ để giữ thứ hạng các policy. Nếu ván kéo dài vô hạn với $\gamma<1$, chỉ cần $\Phi$ bị chặn, vì phần ở cuối tự tắt dần.
.intuition Leo dốc thì được cộng, tụt dốc thì phải trả lại. Với $\gamma=1$, đi một vòng rồi về chỗ cũ được đúng 0 điểm, nên không ai in tiền bằng cách chạy vòng quanh.
.origin Dạng này và điều kiện của nó do Ng, Harada và Russell nêu ra năm 1999 (nguồn ở cuối bài). Phần dưới tự chứng minh lại.
[[/]]

Cộng dọc cả ván, độ cao của mỗi trạng thái ở giữa xuất hiện đúng hai lần: một lần dương khi ta tới, một lần âm khi ta rời. Lấy $s_1$ chẳng hạn. Bước đầu cộng $\gamma\Phi(s_1)$. Bước sau trừ $\Phi(s_1)$, nhưng bước ấy tới muộn một nhịp nên trong return nó được nhân $\gamma$, thành $-\gamma\Phi(s_1)$. Hai số gạch nhau, và đó là lý do công thức có chữ $\gamma$ đứng trước $\Phi(s')$. Mọi trạng thái ở giữa đều như vậy, nên chỉ còn lại hai đầu.

[[6 mathdeep]]
% công thức (giữ nguyên): G\prime=G-\Phi(s_0)+\gamma^T\Phi(s_T)
.name Những gì còn lại sau khi cộng
.whole Return mới bằng return cũ, trừ độ cao lúc xuất phát, cộng độ cao lúc kết thúc đã chiết khấu. Nếu $\Phi(s_T)=0$ thì hai return chỉ lệch nhau một lượng do trạng thái đầu quyết định. Tương tự, $Q'^\pi(s,a)=Q^\pi(s,a)-\Phi(s)$: ở mỗi trạng thái, mọi hành động bị trừ cùng một số, nên hành động nào tốt nhất vẫn tốt nhất.
.intuition Giống như dời mốc 0 của thước đo cao. Mọi đỉnh núi đều đổi số, nhưng đỉnh cao nhất vẫn là đỉnh ấy. Còn nếu các điểm kết thúc có $\Phi$ khác nhau, bạn đã lén cộng điểm cho vài nơi đến.
.origin Viết tổng $\sum_t\gamma^t[\gamma\Phi(s_{t+1})-\Phi(s_t)]$ ra vài số hạng rồi gạch từng cặp. Lab kiểm tra trên hai đường đi dài ngắn khác nhau.
[[/]]

[[7 anim]]
% scene=credit id=anim-rl-shaping-1
.lens Chấm một lần ở cuối thì bước đúng cũng bị phạt lây. Chấm từng bước thì chỉ ra được chỗ sai, nhưng cách chấm ấy có giữ nguyên bài toán không?
[[/]]

[[8 conceptlab]]
% model=shaping id=rl-shaping-lab-1
.lens Kéo thế năng ở giữa đường và nhìn $G'$. Rồi kéo thế năng ở cuối đường. Vì sao một thanh không ảnh hưởng gì, còn thanh kia thì có?
[[/]]

## R13.2 | Thưởng $0{,}2$ mỗi bước làm đảo thứ hạng

Có cần cầu kỳ tới mức phải nghĩ ra cả một độ cao không? Thử kiểu thưởng đơn giản nhất, trông rất vô hại và *không* có dạng trên: cộng một số nhỏ cho mỗi bước.

Hai đường đi cùng xuất phát, $\gamma=1$. Đường A kết thúc sau 1 bước và được $1{,}0$. Đường B kết thúc sau 2 bước và được tổng cộng $0{,}9$. A tốt hơn. Cộng thêm $0{,}2$ mỗi bước: A thành $1{,}2$, B thành $1{,}3$. B vượt lên, chỉ vì nó dài hơn. Agent vừa học được rằng nấn ná thì có lợi.

Cộng hằng số không hẳn lúc nào cũng hại. Nếu ván không bao giờ dừng và có chiết khấu, mọi policy đều nhận thêm cùng một tổng, nên thứ hạng giữ nguyên. Rắc rối bắt đầu khi độ dài ván phụ thuộc vào cách chơi. Với LLM, "độ dài ván" là số token, nên thưởng theo token hay phạt độ dài đều thuộc loại cần soi. Cắt reward vào một khoảng (clipping) hay chuẩn hóa nó cũng vậy: hãy hỏi phép đó đổi mục tiêu, hay chỉ đổi cách ước lượng.

## R13.3 | Chấm từng bước cho LLM thuộc loại nào?

Một process reward model (PRM) chấm điểm từng bước suy luận. Điểm ấy có ích, nhưng nó không tự có dạng $\gamma\Phi(s')-\Phi(s)$, nên không được hưởng lời bảo đảm ở R13.1. Muốn biết nó giúp hay hại, bạn phải thử: có PRM và không có PRM, đo trên tỉ lệ giải đúng *thật*, và soi xem mô hình có đang viết những bước trông đẹp để lấy điểm không.

Bạn cũng có thể học $\Phi$ bằng một mạng rồi dùng nó làm potential, và khi ấy dạng công thức đã đúng. Nhưng nếu $\Phi$ thay đổi giữa lúc đang huấn luyện, độ cao cộng vào lúc tới và độ cao trừ đi lúc rời đến từ hai phiên bản khác nhau. Chúng không triệt tiêu nữa, và phép chứng minh ở trên không áp dụng nguyên văn.

:::far Chọn $\Phi=V$ thì được đúng TD error
Đặt $\Phi(s)=V(s)$, điểm của một bước thành $r+\gamma V(s')-V(s)$. Đó chính là $\delta$ ở [R7](lesson:rl-td): bất ngờ của một bước là reward đã cộng thưởng theo potential, với độ cao do critic đoán. Phép gạch từng cặp cũng là một: [R10](lesson:rl-actor-critic) dùng nó cho GAE với $\lambda=1$, còn [PG1](lesson:pg-surrogate) dùng nó để viết khoảng cách giữa hai policy thành tổng advantage. Gặp một tổng các hiệu "mới trừ cũ" dọc theo ván, hãy thử gạch trước khi tính.
:::

[[15 code]]
.title Lab R13 · Potential triệt tiêu dọc đường
.prompt Hai đường đi dài 1 bước và 2 bước, $\gamma=0{,}9$, độ cao ở đích bằng 0. Tính return gốc và return sau khi thêm thưởng của cả hai, đoán xem chúng lệch nhau bao nhiêu. Rồi đặt độ cao ở đích khác 0 và xem phần dư ở cuối làm gì.
.explain Return gốc là $1$ và $0{,}9$, sau khi thêm thưởng là $0{,}6$ và $0{,}5$. Cả hai bị trừ đúng $0{,}4$, độ cao của điểm xuất phát, nên thứ hạng không đổi. Hai `assert` tiếp theo là ví dụ thưởng $0{,}2$ mỗi bước, nơi thứ hạng bị đảo. Mã chỉ so thứ hạng; nó không cho biết cách nào học nhanh hơn.
[[/]]

[[16 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## R13.4 | Làm lại bằng tay, rồi cố tình làm hỏng

Ta so hai đường đi trong lab, vẫn với $\gamma=0{,}9$, $\Phi(\text{đầu})=0{,}4$, $\Phi(\text{giữa})=0{,}8$, $\Phi(\text{đích})=0$.

Đường A đi thẳng tới đích, reward $1$. Thưởng mới: $1+0-0{,}4=0{,}6$.

Đường B qua điểm giữa với reward $0$, rồi tới đích với reward $1$. Bước đầu: $0+0{,}9\times0{,}8-0{,}4=0{,}32$. Bước sau: $1+0-0{,}8=0{,}2$. Cộng có chiết khấu: $0{,}32+0{,}9\times0{,}2=0{,}5$.

Return gốc là $1$ và $0{,}9$, return mới là $0{,}6$ và $0{,}5$. Khoảng cách giữa hai đường y nguyên. Nhưng tín hiệu ở từng bước thì khác hẳn: đường B giờ được khen ngay ở bước đầu thay vì phải đợi tới đích.

Bây giờ phá thử. Đặt $\Phi(\text{đích})=1$ và dừng tính ngay khi tới nơi. Phần dư ở cuối là $0{,}9\times1=0{,}9$ cho A và $0{,}9^2\times1=0{,}81$ cho B. Hai đường không còn bị cộng cùng một số nữa. Ở đây A được lợi thêm; với các đích có độ cao khác nhau, thứ hạng hoàn toàn có thể đảo. Cách an toàn là đặt mọi độ cao ở cuối bằng 0. Bạn cũng có thể coi đích như một nơi cứ ở lại mãi và tính tiếp phần thưởng ở đó, nhưng đã chọn cách nào thì theo cách ấy từ đầu tới cuối.

Từ đây ta tách được hai kiểu thất bại. Kiểu thứ nhất là *đổi mục tiêu mà không biết*: thưởng theo token, cắt reward, cộng điểm PRM. Kiểu thứ hai là *mục tiêu vẫn đúng nhưng khó học hơn*: potential nhiễu hoặc học chưa tới có thể làm tín hiệu tệ đi. Định lý chỉ chặn kiểu thứ nhất.

Hai câu để tự thử. Nhân mọi reward với cùng một số dương thì policy tối ưu có đổi không? Không, nếu mục tiêu chỉ có reward. Nhưng nếu loss còn có số hạng entropy như SAC ở R11, hay số hạng KL, tỉ lệ giữa các phần đã khác. Vừa thêm shaping vừa đổi $\gamma$ thì so sánh trước sau còn nghĩa không? Không, vì bạn đã đổi cả ưu tiên thời gian, và phép triệt tiêu đòi cùng một $\gamma$.

## R13.5 | Một con số ở đích làm lệch cả bài

Vì điểm cuối là chỗ hay sai nhất, ta nhìn nó thêm lần nữa ở trường hợp gọn nhất. Cho $\gamma=1$, hai đường cùng xuất phát từ $s_0$, đích thứ nhất có độ cao $3$, đích thứ hai có độ cao $0$. Tổng phần thưởng thêm của hai đường lệch nhau đúng $3$. Nếu reward gốc ở hai đích chênh nhau ít hơn thế, agent sẽ chọn theo độ cao bạn đặt chứ không theo nhiệm vụ.

"Vậy tôi đặt mọi đích cùng bằng $3$ là xong?" Với $\gamma=1$ thì được. Với $\gamma<1$, độ cao ấy còn nhân $\gamma^T$, nên đường ngắn được cộng nhiều hơn đường dài. Số 0 là lựa chọn duy nhất không cần nghĩ thêm về độ dài.

Trong thực tế, hãy ghi log riêng hai cột: reward gốc và phần thưởng thêm, kèm một bộ kiểm tra độc lập với phần thưởng thêm. Khi cột sau tăng mà cột trước đứng yên, bạn biết agent đang tối ưu thứ dễ lấy điểm. [GR2](lesson:gr-credit-design) có một ví dụ như vậy: PRM thích bước B, nhưng đi tiếp từ bước A lại thường giải đúng hơn.

## R13.6 | Shaping không giải quyết được ràng buộc

Giữ nguyên thứ hạng nghe rất mạnh, nên dễ đòi nó làm quá việc. Nó nói rằng policy tốt nhất vẫn là policy tốt nhất, với cùng điểm xuất phát và cùng quy ước ở cuối ván. Nó không nói gì về độ nhiễu của gradient, đường đi của optimizer hay số ván cần để học xong. Nếu $\Phi$ là một mạng được cập nhật dần, hãy lưu phiên bản của nó cùng từng rollout, để biết các số hạng có thật sự triệt tiêu nhau hay không.

Một việc khác shaping không làm được là giữ chi phí dưới một mức. Lấy hai policy: an toàn được $1$ điểm, chi phí $0$; liều được $3$ điểm, chi phí $0{,}5$. Chi phí trung bình không được quá $0{,}1$. Cách tốt nhất là đầu mỗi ván bốc thăm: chơi liều với xác suất $x$. Chi phí trung bình là $0{,}5x\le0{,}1$ nên $x=0{,}2$, và điểm đạt $1+2\times0{,}2=1{,}4$.

Thử thay ràng buộc bằng một khoản phạt cố định $\lambda$ trên mỗi đơn vị chi phí. Policy liều còn $3-0{,}5\lambda$. Con số này lớn hơn $1$ thì agent luôn chơi liều, nhỏ hơn $1$ thì luôn chơi an toàn. Không có mức phạt nào tự nó chỉ ra tỉ lệ $0{,}2$. Vì thế câu "cứ phạt đủ nặng là được" chưa phải lời giải. [R17](lesson:rl-constraints-risk) làm đúng việc này với nhân tử Lagrange, cùng các loại ràng buộc và rủi ro khác.

## R13.7 | Tổng điểm hay điểm mỗi phút?

Còn một cách nữa để đổi bài toán mà không ai thấy: đổi mẫu số. Hai người bán hàng cùng làm một ngày. Một người chốt được các đơn lớn nhưng mỗi đơn mất nửa buổi, người kia chốt đơn nhỏ liên tục. Ai giỏi hơn còn tùy bạn tính tiền trên mỗi đơn hay trên mỗi giờ. Với một hệ thống chạy liên tục, reward trên một đơn vị thời gian thường là thứ ta cần, và nó xếp hạng khác với tổng có chiết khấu hay tổng mỗi ván.

Vì vậy tính chi phí theo token, đổi điều kiện dừng, hay kéo dài thời gian quan sát đều có thể đổi bài toán. Kể cả "chuẩn hóa theo độ dài" cũng thế: nó trông như một thao tác kỹ thuật, nhưng chia cho độ dài là đã chuyển từ tổng sang tốc độ. [R16](lesson:rl-average-reward) xây dựng đàng hoàng loại mục tiêu này. Còn trong báo cáo, hãy luôn tách ba cột: reward gốc, phần thưởng thêm, chi phí.

[[29 summary]]
.items
- Thưởng thêm có thể đổi luôn bài toán. Hãy đánh giá bằng reward gốc, không bằng tổng đã cộng thưởng.
- Thưởng dạng $\gamma\Phi(s')-\Phi(s)$ giữ nguyên thứ hạng policy khi dùng cùng $\gamma$ với return và xử lý đúng độ cao ở cuối ván (đơn giản nhất là bằng 0).
- Thưởng đều mỗi bước hay điểm PRM không có bảo đảm đó. Khi độ dài ván thay đổi, chúng có thể làm agent thích nấn ná.
- Không đổi policy tối ưu chưa có nghĩa là học nhanh hơn. Ràng buộc chi phí và điểm trên mỗi đơn vị thời gian cần mục tiêu riêng.
[[/]]

[[30 quiz]]
.qs
Q: Kiểu thưởng thêm nào có dạng potential?
*A) $\gamma\Phi(s')-\Phi(s)$
B) Thưởng 1 điểm cho mỗi token
C) Điểm của một PRM bất kỳ
D) Chỉ giữ lại dấu của reward
E: Dạng này làm các độ cao ở giữa triệt tiêu khi cộng dọc ván. Vẫn cần dùng đúng $\gamma$ của return và xử lý đúng điểm cuối.

Q: $\gamma=1$, ván hữu hạn. Cộng cùng một số dương vào mỗi bước thì agent có thể bắt đầu thích gì?
A) Vẫn đúng policy cũ, luôn luôn
*B) Những ván dài hơn
C) Những ván kết thúc sớm hơn
D) Không có gì thay đổi, vì hằng số không ảnh hưởng
E: Càng nhiều bước càng được cộng nhiều. Trong ví dụ của bài, đường dài từ $0{,}9$ vượt lên $1{,}3$, còn đường ngắn chỉ lên $1{,}2$.

Q: Vì sao ví dụ trong bài đặt độ cao ở đích bằng 0?
A) Để mọi reward đều bằng 0
B) Để bỏ qua trạng thái đầu
*C) Để phần dư ở cuối ván không ưu ái đích nào hay độ dài nào
D) Để không phải dùng chiết khấu
E: $G'=G-\Phi(s_0)+\gamma^T\Phi(s_T)$. Số hạng cuối phụ thuộc cả nơi kết thúc lẫn số bước, nên cho nó bằng 0 là gọn nhất.

Q: Thưởng theo potential giữ nguyên thứ hạng các policy. Nó có giữ nguyên cả độ nhiễu của gradient và đường đi khi huấn luyện không?
*A) Không, đó là những chuyện khác nhau
B) Có, vì policy tối ưu không đổi
C) Có, nếu $\Phi$ trơn
D) Có, nếu độ cao ở cuối bằng 0
E: Tín hiệu ở từng bước đã thay đổi, nên việc học có thể nhanh hơn hoặc chậm hơn. Định lý chỉ nói về đích đến.

Q: An toàn: $1$ điểm, chi phí $0$. Liều: $3$ điểm, chi phí $0{,}5$. Chi phí trung bình tối đa $0{,}1$. Nên chơi liều với xác suất bao nhiêu?
A) $1$
*B) $0{,}2$
C) $0$
D) $0{,}5$
E: Chi phí trung bình là $0{,}5x\le0{,}1$, nên $x\le0{,}2$. Điểm $1+2x$ tăng theo $x$, vậy lấy mức lớn nhất được phép và đạt $1{,}4$.
[[/]]
