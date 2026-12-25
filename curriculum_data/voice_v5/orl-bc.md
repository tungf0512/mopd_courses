@lesson orl-bc | O2 | Behavior Cloning & TD3+BC
@sig meaning.h3.p.cards2.h3.p.mathdeep.p.viz.code.h3.p.code.h3.p.h3.p.h3.p.h3.p.p.p.h3.p.p.anim.conceptlab.h3.p.p.p.h3.p.p.h3.p.p.p.conceptlab.h3.p.p.conceptlab.h3.p.p.code.summary.reflist.quiz
@title
Behavior cloning và TD3+BC: bắt chước, rồi nhích lên một chút
@short
BC và TD3+BC
@lede
Cách đơn giản nhất để học từ dữ liệu cũ là làm y như người ta đã làm. Vậy nếu chỉ thêm đúng một số hạng để policy được phép nhích về phía tốt hơn thì sao? Đó là TD3+BC, và nó khó bị đánh bại hơn bạn tưởng.
@studio
- Dùng ví dụ "nút chắc chắn" và "vé số" trong bài, giải thích vì sao chỉ giữ những lần thành công lại có thể dạy mô hình chọn sai.
- Tự suy ra xác suất $\approx0{,}649$ của AWR từ $\beta=(0{,}8;\,0{,}2)$, rồi tính hai gradient $2{,}5$ và $0{,}25$ của TD3+BC.
- Lên kế hoạch so sánh BC, AWR, TD3+BC và DAgger cho một bài toán của bạn. Ghi rõ đơn vị của hành động, cách lấy trung bình trong loss, số lần được hỏi chuyên gia và ngân sách đánh giá.
@body

[[0 meaning]]
.why Bài trước cho thấy critic dễ bị lừa ở chỗ không có dữ liệu. Cách tránh triệt để nhất là đừng dùng critic, chỉ bắt chước. Bài này bắt đầu từ đó, xem bắt chước được gì và mất gì, rồi thêm lại critic từng chút một.
.learn
- Nói được BC thật sự học cái gì, và vì sao trung bình của hai hành động tốt có thể là một hành động tệ.
- Suy ra trọng số mũ của AWR từ một bài toán tối ưu nhỏ.
- Đọc đúng loss của TD3+BC: mẫu số lấy ở đâu, gradient đi đường nào.
- Biết khi nào việc chuẩn hóa $Q$ giữ nguyên cán cân, khi nào không.
- Thấy DAgger cần thêm thứ gì mà một bộ dữ liệu cố định không có.
.pre O1 về việc critic đoán quá cao ở chỗ lạ; F2 về likelihood và KL; R11 về TD3, thuật toán mà bài này sửa; SF1 về loss của SFT, vốn là BC trên token.
.next O3 dạy critic khiêm tốn; O4 dùng lại trọng số mũ của bài này; O6 cân lại dữ liệu; O7 bàn các kiểu ràng buộc policy.
[[/]]

## O2.1 | Bắt chước: ý tưởng đơn giản nhất

Behavior cloning, viết tắt là BC, biến RL thành học có giám sát. Dữ liệu cho bạn những cặp (trạng thái, hành động). Bạn coi trạng thái là đầu vào, hành động là nhãn, rồi huấn luyện như mọi bài toán dự đoán khác. Mục tiêu là làm nhỏ

$$\mathbb{E}_{(s,a)\sim\mathcal{D}}\big[-\log\pi(a\mid s)\big]$$

tức là policy bị phạt mỗi khi cho hành động trong dữ liệu một xác suất thấp. Thay trạng thái bằng đoạn văn đã có và hành động bằng token kế tiếp, bạn được đúng loss của SFT. Nếu hành động là số thực, người ta thường dùng sai số bình phương $(\pi(s)-a)^2$.

Trong công thức không có $Q$, không có Bellman, nên cũng không có chuyện một giá trị ảo lan khắp nơi như ở O1. Đó là cái được. Nhưng tránh được lỗi của critic chưa phải là an toàn. Khi đem dùng, policy sẽ gặp những trạng thái không có trong dữ liệu, và ở đó nó vẫn phải đoán.

[[3 cards2]]
.cards
- Được gì :: Không có bootstrap nên ít thứ để hỏng, dễ gỡ lỗi. Vì thế BC là mốc so sánh đầu tiên mà mọi phương pháp offline nên có.
- Thiếu gì :: BC không nhìn reward, nên không biết hành động nào trong dữ liệu đáng học. Dữ liệu nhiễu, có nhiều kiểu hành vi, hoặc trạng thái khi triển khai khác đi đều có thể làm nó kém.
[[/]]

## O2.2 | TD3+BC: thêm đúng một số hạng

Nếu BC không biết phân biệt hành động tốt xấu, còn critic thì biết nhưng hay ảo tưởng, sao không ghép hai bên lại? Fujimoto và Gu (2021) làm đúng như vậy với công sức tối thiểu. Họ lấy TD3 ở [R11](lesson:rl-continuous), một thuật toán actor-critic cho hành động liên tục, trong đó actor đi theo độ dốc của $Q$ theo hành động. Rồi họ thêm một số hạng BC vào loss của actor và chuẩn hóa trạng thái. Actor giờ nghe hai lời khuyên cùng lúc: "đi về phía $Q$ cao" và "đừng đi xa hành động trong dữ liệu".

[[6 mathdeep]]
.name Actor của TD3+BC tối đa điều gì
.read
- Q_1(s,\pi(s)) :: Điểm mà critic thứ nhất chấm cho hành động do **actor** chọn. Đây là phần kéo policy về phía tốt hơn.
- \operatorname{MSE}(\pi(s),a) :: Phạt khi hành động của actor xa hành động trong dữ liệu. Đây là sợi dây chun: đi xa thì bị kéo mạnh, nhưng không bị cấm hẳn. Khi hành động có nhiều chiều, cần nói rõ lấy trung bình hay lấy tổng.
- \operatorname{stopgrad}(\operatorname{mean}|Q_1(s,\pi(s))|) :: Độ lớn trung bình của $Q$ trong batch, được coi là một con số cố định. Chỉ con số này bị ngắt gradient; đường từ $Q$ về hành động rồi về actor vẫn phải mở.
.whole Actor tối đa điểm của critic, trừ đi khoảng cách tới dữ liệu. Hệ số $\lambda$ co $Q$ về một thang vừa phải để hai phần nói chuyện được với nhau.
.intuition Tăng $\alpha$ thì actor nghe critic nhiều hơn, giảm $\alpha$ thì nó bắt chước nhiều hơn. Bài báo dùng $\alpha=2{,}5$ cho các tác vụ của họ. Với bài toán khác, đó là điểm khởi đầu để thử.
.origin $Q$ của tác vụ này có thể cỡ hàng trăm, tác vụ khác chỉ cỡ vài đơn vị. Chia cho trung bình $|Q|$ giúp cùng một $\alpha$ dùng được ở nhiều nơi. Mục O2.11 sẽ cho thấy cách chia này bất lực trước điều gì.
[[/]]

Phần học critic thì giữ y như TD3: tính target bằng $\min$ của hai critic, gọi là clipped double-Q, để bớt thói quen đánh giá quá cao.

[[8 viz]]
% id=td3bc
[[/]]

[[9 code]]
.title Tính $\lambda$ và loss của actor trong TD3+BC
.prompt Bốn giá trị `Q` dưới đây là $Q_1(s,\pi(s))$, tức điểm của hành động do actor chọn. Hãy tính trung bình $|Q|$, rồi $\lambda$, rồi loss. Chú ý dấu trừ ở giá trị thứ hai.
.explain Kết quả là $\lambda\approx0{,}0222$ và loss $\approx-1{,}5736$. Nhờ $\lambda$, số hạng $Q$ từ cỡ hàng trăm co về khoảng $1{,}61$, còn số hạng BC là $0{,}0375$. Hằng số `1e-8` trong mã chỉ để tránh chia cho 0; nó không có trong công thức của bài báo.
[[/]]

## O2.3 | BC bắt chước cả phần dở

Quay lại BC và thử một tình huống rất hay gặp: dữ liệu trộn 30% của chuyên gia với 70% của người mới. BC chỉ hỏi "hành động nào hay xuất hiện", nên người mới có tiếng nói lớn hơn. Nó làm đúng việc được giao, là tối đa likelihood của dữ liệu; chỉ có điều việc được giao không nhắc gì tới return.

Mã bên dưới cho bạn thấy BC rơi vào đâu, rồi thử hai cách sửa: chỉ giữ những mẫu có return cao, hoặc giữ tất cả nhưng cho mẫu tốt nặng hơn.

[[12 code]]
.title BC, BC có lọc và AWR trên dữ liệu trộn
.prompt Chuyên gia hành động quanh $+1$, cũng là chỗ tốt nhất. Người mới hành động quanh $-1$. Hãy đoán BC thường sẽ học ra số nào, trước khi so với BC chỉ học trên 30% mẫu return cao nhất và hồi quy với trọng số $e^{\beta A}$.
.explain BC thường ra khoảng $-0{,}394$, lơ lửng giữa hai nhóm: chẳng phải thói quen của chuyên gia, cũng chẳng phải của người mới. BC có lọc ra $0{,}997$. AWR ra $0{,}839$ với $\beta=1$ và $0{,}989$ với $\beta=3$. Ở đây reward gần như không nhiễu nên lọc rất hiệu quả; mục O2.12 sẽ cho bạn một trường hợp ngược lại.
[[/]]

## O2.4 | Lọc cứng hay cân mềm?

Hai cách sửa vừa rồi đều có tên. **Filtered BC** chỉ bắt chước các mẫu có return cao. Bạn đã gặp nó trong thế giới LLM dưới tên rejection sampling hay RFT: sinh nhiều câu, giữ câu đúng, rồi SFT trên các câu ấy (Bài R3.6).

Cách thứ hai là **advantage-weighted regression**, viết tắt AWR (Peng và cộng sự, 2019). Không mẫu nào bị vứt đi, nhưng mỗi mẫu được nhân trọng số $w=\exp(A/\lambda)$, với $A$ là advantage, tức hành động ấy tốt hơn mức trung bình bao nhiêu. ($\lambda$ ở đây là một nhiệt độ, không liên quan tới $\lambda$ của TD3+BC.)

Chọn hàm mũ thay vì một hàm tăng nào khác là có lý do. Nó đến từ một bài toán rõ ràng: tối đa advantage, trừ đi KL tới behavior policy $\beta$, tức policy đã tạo ra dữ liệu. Nghiệm của bài toán ấy là $\pi^*\propto\beta\,e^{A/\lambda}$. Bạn sẽ còn gặp lại nghiệm này trong RLHF: ở [HF3](lesson:hf-objective), mô hình gốc đứng vào chỗ của $\beta$ và reward đứng vào chỗ của $A$. Ở mục 6.6 của bài MOPD, chỗ ấy là của teacher. Mục O2.9 sẽ tính nó ra số.

## O2.5 | Vì sao phải chia cho độ lớn của $Q$?

Hãy hình dung bạn cộng hai điểm số để ra quyết định, một môn chấm theo thang 10, một môn theo thang 1000. Môn thứ hai sẽ quyết định hết. TD3+BC gặp đúng chuyện này: $Q$ là tổng nhiều phần thưởng nên có thể rất lớn, còn sai số bình phương giữa hai hành động thì nhỏ.

Chia cho trung bình $|Q|$ là cách đưa hai bên về thang gần nhau. Đây là một lựa chọn thực dụng, và bài báo dùng cùng một $\alpha$ cho các tác vụ họ báo cáo. Nó không làm cho mọi cách biến đổi reward trở nên vô hại. Mỗi khi cộng hai loss, ở bất kỳ bài toán nào, hãy ghi ra đơn vị của từng cái, cách lấy trung bình, và hệ số trộn được chọn thế nào.

## O2.6 | Một sai lệch nhỏ kéo theo sai lệch lớn hơn

BC còn một điểm yếu mà nhìn loss sẽ không thấy. Hãy nghĩ tới việc học lái xe chỉ bằng cách xem băng ghi hình một tài xế giỏi. Tài xế giỏi luôn đi giữa làn, nên băng không có cảnh nào xe lệch ra mép đường. Bạn lái, lệch một chút, và giờ bạn đang ở một tình huống chưa từng xem. Bạn đoán, lệch thêm, và cứ thế. Đây chính là cảnh rẽ sai ở [R26](lesson:rl-optimism): mỗi bước chỉ sai một xác suất nhỏ, nhưng đã sai thì hỏng cả đoạn còn lại, nên thiệt hại xấu nhất tăng theo bình phương độ dài.

DAgger chữa bằng cách để bạn lái, rồi nhờ tài xế ngồi cạnh chỉ xem ở *đúng chỗ bạn đang đứng* thì phải làm gì. Phương pháp này có cận lỗi được chứng minh, với các giả định về độ dài, loss và cách lặp. Đổi lại, nó cần một chuyên gia sẵn sàng trả lời, thứ mà một bộ dữ liệu cố định không có.

OPD trong huấn luyện LLM có động lực rất gần: hỏi teacher ngay trên những đoạn mà student đã viết ra. Hai phương pháp dùng mục tiêu khác nhau, nên cận lỗi của DAgger không tự áp sang OPD.

## O2.7 | Trung bình của hai lựa chọn tốt

Con số $-0{,}394$ ở trên gợi ra một câu hỏi: vì sao BC lại dừng ở lưng chừng, thay vì theo hẳn một nhóm? Ta xét trường hợp sạch hơn. Ở cùng một trạng thái, một nửa dữ liệu chọn $-1$ (rẽ trái), một nửa chọn $+1$ (rẽ phải). Cả hai đều ổn, vì chính giữa là một cái cây.

Policy chỉ được đưa ra một số và chịu phạt sai số bình phương. Nếu nó chọn $+1$, nó đúng với nửa này và sai $2$ với nửa kia, loss trung bình là $(0+4)/2=2$. Nếu nó chọn $0$, nó sai $1$ với mọi mẫu, loss là $1$. Vậy $0$ thắng, và chiếc xe lao vào cái cây dù loss thấp hơn. Một policy có thể biểu diễn hai đỉnh, chẳng hạn một mixture, sẽ giữ được cả hai lựa chọn.

Số hạng BC trong TD3+BC cũng là một sai số bình phương, nên nó kéo actor về đúng kiểu trung bình ấy. Nó kéo mạnh tới đâu so với critic? Ta tính lại ví dụ ở O2.2. Trung bình $|Q|=(120+80+200+50)/4=112{,}5$, nên $\lambda=2{,}5/112{,}5\approx0{,}02222$. Trung bình $Q$ có tính dấu là $72{,}5$, nhân với $\lambda$ được khoảng $1{,}61111$. Phần BC là $(0{,}01+0{,}04+0{,}09+0{,}01)/4=0{,}0375$. Loss bằng $-(1{,}61111-0{,}0375)\approx-1{,}57361$. Để ý rằng sau khi chuẩn hóa, hai phần vẫn chênh nhau hơn 40 lần. Chuẩn hóa chỉ đưa $Q$ về một thang ổn định, còn cán cân cuối cùng do $\alpha$ quyết định.

Lấy trung bình cũng có lúc là chuyện tốt. Policy BC có thể làm tốt hơn chính người tạo ra dữ liệu, vì nó san phẳng những cú lỡ tay ngẫu nhiên và pha trộn nhiều nguồn. Không có gì bảo đảm nó sẽ vượt, cũng không có trần nào cấm nó vượt. Muốn biết thì đo return thật, vì likelihood không trả lời câu này.

## O2.8 | "BC học trung bình" đúng khi nào?

Câu nói cửa miệng này gắn với một loại loss. Nếu policy là một Gaussian có phương sai cố định, tối đa likelihood trùng với tối thiểu sai số bình phương, và nghiệm là trung bình có điều kiện. Nếu policy là phân phối rời rạc trên các token hay một mixture, nó học cả hình dạng của phân phối, và ví dụ cái cây không còn đúng nữa. Tuy vậy, biết hai lựa chọn cùng tồn tại vẫn chưa cho policy biết lựa chọn nào *tốt hơn*.

Vì thế khi BC cho kết quả kém, đừng vội đổi thuật toán. Hãy hỏi lần lượt: mạng có đủ sức biểu diễn không, nhãn có nhiễu không, dữ liệu có nhiều kiểu hành vi không, hay policy đang đi vào những trạng thái lạ? Bốn nguyên nhân ấy cần bốn cách sửa. Cách lấy trung bình cũng góp phần: chia theo từng mẫu hay theo từng token sẽ quyết định mẫu nào có tiếng nói lớn hơn, như lab dưới đây cho thấy.

:::far Cái cây ấy là forward KL
Tối đa likelihood của dữ liệu chính là làm nhỏ forward KL từ dữ liệu tới policy. [Bài 4](lesson:kl) sẽ tính đúng cảnh này: teacher có hai đỉnh, student chỉ là một Gaussian, và tâm tốt nhất theo forward KL nằm ngay giữa. Đổi sang reverse KL thì student có thể đứng gọn về một bên. Vậy câu hỏi "tránh cây bên nào" cũng là câu hỏi chọn chiều KL khi chưng cất. Khi student đủ sức vẽ cả hai đỉnh, cả hai chiều cùng đúng.
:::

[[26 anim]]
% scene=ood id=anim-orl-bc-1
.lens Bật chế độ bắt chước và nhìn policy bị giữ lại quanh vùng có chấm dữ liệu, dù critic vẫn chào mời ở nơi khác.
[[/]]

[[27 conceptlab]]
% model=reduction id=orl-bc-lab-2
.lens Giữ nguyên loss của từng chuỗi rồi đổi số token của chúng. Lấy trung bình trên mọi token và lấy trung bình theo chuỗi lệch nhau từ lúc nào?
[[/]]

## O2.9 | Suy ra AWR bằng một ví dụ hai hành động

Ta trở lại lời hứa ở O2.4. Đứng tại một trạng thái, cố định behavior policy $\beta$ và điểm $Q$ của mỗi hành động. Ta muốn điểm cao nhưng phải trả giá nếu rời xa $\beta$:

$$\max_\pi\;\sum_a\pi(a)Q(a)-T\cdot\mathrm{KL}(\pi\,\|\,\beta),\qquad T>0$$

Tại điểm tốt nhất, chuyển một chút xác suất từ hành động này sang hành động khác không còn lời gì. Nghĩa là $Q(a)-T\log\frac{\pi(a)}{\beta(a)}$ phải bằng nhau ở mọi hành động. Gọi mức chung ấy là $c$ rồi giải ra $\pi(a)$, ta được $\pi^*(a)=\beta(a)\exp(Q(a)/T)/Z$, với $Z=e^{c/T}$ là hằng số để tổng bằng 1. Trừ cùng một số $V(s)$ khỏi mọi $Q$ không làm nghiệm đổi, vì thừa số ấy bị $Z$ nuốt mất. Đó là lý do dùng advantage hay dùng $Q$ đều được.

Thay số: $\beta=(0{,}8;\,0{,}2)$, $Q=(0;\,2)$, $T=1$. Hành động thứ hai so với thứ nhất có tỉ lệ $0{,}2\,e^2/0{,}8\approx1{,}847$, nên xác suất của nó là $1{,}847/2{,}847\approx0{,}649$. Behavior policy chỉ chọn nó $0{,}2$, còn policy tham lam sẽ chọn nó với xác suất $1$. AWR đứng ở giữa, và $T$ quyết định nó đứng gần bên nào.

Khi chuyển công thức này thành mã, có ba điều cần giữ trong đầu. Trọng số tính từ critic phải được coi là hằng số, đừng để gradient chảy ngược qua nó. Nếu bạn chặn trọng số ở một mức tối đa cho đỡ nổ, bạn đang giải một bài toán hơi khác. Và hãy cẩn thận với ký hiệu: ở O4 bạn sẽ gặp $\exp(\beta A)$, nơi $\beta$ là *nghịch đảo* của nhiệt độ, không phải behavior policy $\beta(a\mid s)$. Tất cả vẫn chỉ là cải thiện tại từng trạng thái, chưa phải lời giải tối ưu cho cả MDP.

## O2.10 | Đọc mã chính chủ: hai chỗ hay chép sai

Công thức TD3+BC ngắn tới mức ai cũng tự cài được, và chính vì thế nhiều bản cài bị lệch. Trong mã TD3_BC của tác giả, actor lấy $Q_1(s,\pi(s))$, rồi tính `λ = α / mean(abs(Q1(s, π(s)))).detach()`. Loss của actor là $-\lambda\cdot\operatorname{mean}Q_1(s,\pi(s))+\operatorname{MSE}(\pi(s),a_{\text{data}})$.

Chỗ dễ sai thứ nhất là mẫu số. Nó dùng hành động của **actor**, không phải $Q(s,a_{\text{data}})$. Chỗ thứ hai là lệnh `detach`. Nó chỉ áp lên $\lambda$. Nếu bạn ngắt gradient của cả $Q$, actor sẽ không còn nghe thấy critic nữa và bạn quay về BC.

Còn nếu quên `detach` thì sao? Lấy một hành động $x>0$ với $Q(x)=x$. Khi $\lambda=\alpha/x$ cũng được đạo hàm, tích $\lambda Q=\alpha$ là hằng số, nên đạo hàm bằng $0$. Khi giữ $\lambda$ cố định tại $x_0$, đạo hàm là $\alpha/x_0$. Hai bản mã in ra cùng một giá trị loss, nhưng một bản học còn bản kia đứng yên.

:::slow Cùng một con số, sao một bản đứng yên?
Đứng tại $x=2$ với $\alpha=2{,}5$. Hai bản cùng tính $\lambda=1{,}25$ và $\lambda Q=2{,}5$. Gradient trả lời câu "nhích $x$ lên $2{,}1$ thì sao?".

Bản có `detach` giữ $\lambda=1{,}25$, nên thấy $1{,}25\times2{,}1=2{,}625$. Điểm tăng, actor biết phải nhích lên. Bản quên `detach` tính lại $\lambda=2{,}5/2{,}1$, nhân với $2{,}1$ vẫn ra $2{,}5$. Nhích đi đâu điểm cũng thế, nên nó không nhích.
:::

## O2.11 | Chuẩn hóa $Q$ chịu được gì, không chịu được gì

Chia cho trung bình $|Q|$ khiến người ta yên tâm rằng thang của reward không còn quan trọng. Điều đó đúng một nửa. Nếu bạn *nhân* mọi $Q$ với $c>0$, mẫu số cũng tăng $c$ lần, hai bên triệt tiêu và lực kéo của critic giữ nguyên. Nhưng nếu bạn *cộng* một hằng số $b$ vào mọi $Q$, mẫu số đổi mà độ dốc của $Q$ theo hành động thì không.

Thử với số. Cho $Q(x)=x$ tại $x=1$ và $\alpha=2{,}5$: $\lambda=2{,}5/1$, lực kéo là $2{,}5$. Giờ lấy $Q(x)=x+9$: mẫu số thành $10$, lực kéo còn $0{,}25$. Hai critic này xếp hạng mọi hành động y hệt nhau, có cùng độ dốc, vậy mà actor nghe theo critic thứ hai yếu đi mười lần. Trong thực tế, chỉ cần thêm một phần thưởng "còn sống" ở mỗi bước là bạn đã làm đúng phép cộng ấy.

Hai chi tiết nữa cũng âm thầm đổi cán cân. Khi hành động có $d$ chiều, lấy trung bình trên các chiều cho số nhỏ hơn lấy tổng $d$ lần, nên cùng một $\alpha$ mang ý nghĩa khác. Và nếu bạn chuẩn hóa trạng thái, hãy tính trung bình và độ lệch chuẩn trên tập huấn luyện, rồi dùng đúng hai số đó khi triển khai.

[[39 conceptlab]]
% model=normalization id=orl-bc-lab-3
.lens Đổi phương sai, epsilon và hệ số scale. Chuẩn hóa giữ được độ lớn của vector này, nhưng khi scale tăng thì đầu ra thế nào?
[[/]]

## O2.12 | Khi giữ người thắng lại là giữ người may mắn

Lọc theo return đã rất hiệu quả ở O2.3, nên ta cần biết lúc nào nó phản bội mình. Có hai nút. Nút chắc chắn luôn cho $0{,}5$. Nút vé số cho $1$ với xác suất $0{,}1$, còn lại cho $0$, nên trung bình chỉ được $0{,}1$. Dữ liệu chứa cả hai. Bạn quyết định chỉ giữ những lần đạt return bằng $1$ để học theo "người thành công".

Trong số được giữ lại không có lần nào bấm nút chắc chắn. Mô hình học rằng hãy mua vé số, dù đó là lựa chọn kém hơn năm lần. Bộ lọc đã chọn *kết quả may mắn*, không phải *quyết định tốt*. Chuyện này chỉ xảy ra khi kết quả có phần ngẫu nhiên. Khi reward gần như chắc chắn, như kiểm tra đáp án một bài toán, lọc vẫn là cách tốt.

Lọc còn có một cái giá khác: cả một quỹ đạo thất bại bị vứt đi, dù ở giữa có đoạn cứu nguy rất hay. Gắn cùng một return cuối cho mọi bước là một cách chia công rất thô. [O6](lesson:orl-data) sẽ quay lại chuyện này và cho thấy cân lại dữ liệu theo kết quả còn làm lệch cả điều mà critic học được.

[[43 conceptlab]]
% model=return_conditioning id=orl-bc-lab-1
.lens Chọn các mẫu có return cao nhất, rồi thực hiện lại đúng hành động đó khi kết quả được rút thăm lại. Return trung bình còn cao như lúc chọn không?
[[/]]

## O2.13 | DAgger: đổi luật chơi để lấy thêm thông tin

Giờ bạn có thể nhìn DAgger ở O2.6 bằng con mắt của bài O1. Nó thu những trạng thái mà *learner* ghé qua rồi xin nhãn của chuyên gia ở đó. Tức là nó không còn chơi theo luật dữ liệu cố định. So BC với DAgger mà không nói điều này thì cũng như so một học sinh tự học với một học sinh có gia sư.

Các cận lỗi của DAgger dựa trên giả định về loss mỗi bước, về chất lượng nhãn và cách chọn policy qua các vòng. Chạy một vòng rồi dừng thì chưa có được bảo đảm ấy. Với OPD cũng vậy: hãy dùng sự tương tự để hiểu *vì sao* nên hỏi teacher trên bài của student, còn bảo đảm thì phải xem ở chính phương pháp đó.

Nếu bạn định thí nghiệm, hãy tách thành hai bảng. Một bảng so các phương pháp chỉ dùng dữ liệu cố định. Bảng kia cho phép hỏi chuyên gia, và báo số lần hỏi cùng chất lượng nhãn ngay bên cạnh return.

[[47 code]]
.title O2 · Ba phép tính nhỏ của bài
.prompt Tự tính trước ba kết quả: xác suất AWR của hành động thứ hai với $\beta=(0{,}8;\,0{,}2)$ và $Q=(0;\,2)$; lực kéo của critic khi $Q=x$ và khi $Q=x+9$ tại $x=1$; phần thưởng trung bình của nút chắc chắn và vé số.
.explain Bạn sẽ thấy $0{,}649$; rồi $2{,}5$ và $0{,}25$; rồi $0{,}5$ và $0{,}1$. Hãy thử thay số $9$ bằng $99$ và đoán lực kéo trước khi chạy lại.
[[/]]

[[48 summary]]
.items
- BC học lại phân phối hành động trong dữ liệu. Với sai số bình phương, nó học trung bình, và trung bình của hai hành động tốt có thể là một hành động tệ.
- Trọng số $\exp(A/T)$ của AWR là nghiệm của bài toán "tối đa điểm, trừ KL tới behavior policy" tại từng trạng thái.
- TD3+BC chuẩn hóa bằng trung bình $|Q_1|$ ở hành động của actor và chỉ ngắt gradient ở hệ số $\lambda$.
- Phép chuẩn hóa ấy chịu được việc nhân $Q$ với một số, nhưng không chịu được việc cộng thêm một hằng số.
- Lọc theo kết quả có thể chọn trúng may mắn. DAgger tránh lỗi tích lũy nhờ được hỏi chuyên gia ở trạng thái của learner.
[[/]]

[[49 reflist]]
[[/]]

[[50 quiz]]
.qs
Q: Ở một trạng thái, nửa dữ liệu chọn $-1$, nửa chọn $+1$. BC tất định với sai số bình phương học ra gì?
A) Luôn là $-1$
B) Luôn là $+1$
*C) Số $0$, dù có thể chẳng ai trong dữ liệu làm vậy
D) Một hỗn hợp của hai hành động
E: Sai số bình phương nhỏ nhất ở trung bình. Muốn giữ cả hai lựa chọn, policy phải có khả năng biểu diễn hai đỉnh.

Q: Trong mã TD3_BC của tác giả, $\lambda$ chia cho đại lượng nào?
A) Trung bình reward
B) Trung bình $|Q|$ ở hành động trong dữ liệu
C) Độ lớn của trạng thái
*D) Trung bình $|Q_1(s,\pi(s))|$, đã ngắt gradient
E: Mẫu số lấy ở hành động của actor. Nó được coi là hằng số trong bước cập nhật actor, nên chỉ đổi độ lớn của lực kéo.

Q: Ta ngắt gradient ở $\lambda$. Vậy có ngắt luôn gradient của $Q(s,\pi(s))$ về actor không?
*A) Không, đường từ $Q$ qua hành động về actor phải giữ
B) Có
C) Có, nếu dùng hai critic
D) Không cần, vì actor không dùng gradient
E: Nếu ngắt cả $Q$, actor chỉ còn số hạng bắt chước và TD3+BC trở lại thành BC.

Q: DAgger dùng thêm thông tin nào so với BC?
A) Không gì cả, vẫn chỉ dữ liệu cố định
*B) Nhãn của chuyên gia ở những trạng thái mà learner ghé qua
C) Nhãn ngẫu nhiên
D) Likelihood của mô hình
E: Nhờ vậy learner được dạy cách sửa ở đúng nơi nó hay lạc tới. Đổi lại, phải có chuyên gia để hỏi.

Q: Return của BC có bị chặn trên bởi return trung bình của người tạo dữ liệu không?
A) Luôn bị chặn
B) Bị chặn nếu policy là Gaussian
*C) Không bị chặn, nhưng cũng không có gì bảo đảm sẽ vượt
D) Bị chặn nếu huấn luyện bằng likelihood
E: BC có thể khử những cú lỡ tay ngẫu nhiên hoặc tổng quát hóa tốt, nên đôi khi vượt. Muốn biết phải đo return thật.

Q: Cho $\alpha=2{,}5$ và hành động $a=1$. Khi critic đổi từ $Q=a$ thành $Q=a+9$, lực kéo của critic lên actor là bao nhiêu?
*A) $0{,}25$
B) $2{,}5$
C) $0$
D) $25$
E: Mẫu số tăng từ $1$ lên $10$, còn độ dốc của $Q$ vẫn là $1$. Lực kéo yếu đi mười lần dù thứ hạng các hành động không đổi.

Q: Với $Q(a)=a>0$, nếu quên `detach` và đạo hàm cả biểu thức $\alpha Q/Q$ theo $a$, ta được gì?
A) $\alpha/a$
*B) $0$
C) $\alpha$
D) $1$
E: Tử và mẫu triệt tiêu nên biểu thức là hằng số $\alpha$. Giá trị loss in ra vẫn như bản đúng, vì vậy lỗi này rất khó phát hiện.

Q: Nút chắc chắn cho $0{,}5$, vé số cho trung bình $0{,}1$. Chỉ giữ những lần đạt $1$ thì mô hình học chọn gì?
A) Luôn chọn nút chắc chắn
B) Chọn đều cả hai
*C) Vé số, dù trung bình thấp hơn
D) Không còn mẫu nào để học
E: Nút chắc chắn không bao giờ cho $1$ nên bị loại sạch. Bộ lọc giữ lại may mắn, không giữ lại quyết định tốt.
[[/]]
