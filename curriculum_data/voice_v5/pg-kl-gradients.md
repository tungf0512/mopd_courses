@lesson pg-kl-gradients | PG4 | KL trong PPO/GRPO: k1/k2/k3, Sampling Distribution & Computational Graph
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.h3.p.formula.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.quiz
@title
KL trong PPO và GRPO: đo đúng giá trị mà gradient vẫn khác
@short
KL: giá trị khác gradient
@lede
Bạn ước lượng KL rất chuẩn, đưa nó vào loss rồi gọi backward. Gradient nhận được lại không phải gradient của KL. Không có lỗi mã nào cả. Vậy nó đến từ đâu?
@studio
- Một bạn hỏi: "Hai loss có cùng giá trị trung bình, sao backward lại ra khác nhau?" Hãy trả lời bằng ví dụ hai hành động trong bài.
- Tự suy ba gradient trên hai hành động: backward thẳng qua $k_3$, reverse KL chính xác, và $k_3$ có trọng số với cả hai đường đạo hàm.
- Chọn một khoản KL trong một trainer và lập bảng: tử số, mẫu số, mẫu lấy từ policy nào, phần nào bị chặn gradient, KL theo chiều nào, lấy trung bình ra sao.
@body

[[0 meaning]]
.why Trong một lần huấn luyện PPO hay GRPO, chữ KL có thể xuất hiện ba, bốn lần với ba, bốn nghĩa. Có chỗ chỉ để theo dõi, có chỗ là khoản phạt trong loss. Với khoản phạt, ước lượng đúng *giá trị* chưa đủ: thứ làm mô hình thay đổi là *gradient*, và gradient phụ thuộc vào việc bạn cho đạo hàm chạy qua đâu.
.learn
- Suy ba ước lượng $k_1$, $k_2$, $k_3$ và biết khi nào $k_3$ có kỳ vọng đúng bằng KL.
- So gradient chính xác của reverse KL với gradient khi backward thẳng qua $k_3$ trên các mẫu đã lấy.
- Khôi phục gradient đúng bằng trọng số importance sampling, và thấy vì sao phải giữ cả hai đường đạo hàm.
- Phân biệt KL để theo dõi độ trôi so với policy cũ và KL phạt so với mô hình tham chiếu.
.pre F2 về KL và các cách ước lượng nó; F3 về score; CA3 về hai con đường của đạo hàm khi tham số nằm cả trong phân phối; HF3 về mục tiêu có KL; HF4 về KL đặt trong reward.
.next PG5 về mẫu số khi gộp các số hạng; bài 2 đọc loss của GRPO, có khoản KL này; KD2 dùng lại gradient kiểu score cho distillation; U3 về sai khác giữa máy sinh và máy huấn luyện.
[[/]]

## PG4.1 | Cùng một con số, khác con đường

Log-xác suất có mặt khắp nơi trong PPO và GRPO: trong tỉ số với policy sinh dữ liệu, trong chỉ số đo độ trôi so với policy cũ, trong khoản phạt so với mô hình tham chiếu. Hai dòng mã cùng tên `approx_kl` có thể lấy mẫu từ hai policy, đo hai chiều KL và cho gradient khác nhau. [F2](lesson:g1-info) đã giới thiệu các cách ước lượng; [KD2](lesson:kd-estimators) sẽ tách loss lấy mẫu với gradient kiểu score.

Bài này đi vào đúng một câu hỏi: nếu $k_3$ ước lượng KL không lệch, gradient của $k_3$ có phải gradient của KL không?

Ta giữ một đoạn đầu $h$ cố định để mọi thứ gọn lại. $p=\operatorname{softmax}(z)$ là policy đang học, $q$ là mô hình tham chiếu đứng yên. Cả hai đều cho xác suất dương trên cùng một bộ từ vựng, nên mọi tỉ số đều có nghĩa. Đặt $\ell(a)=\log p(a)-\log q(a)$. KL ta quan tâm là $D(p\,\|\,q)=\mathbb E_{a\sim p}[\ell(a)]$. Hãy để ý $p$ xuất hiện ở hai chỗ: trong $\ell$, và trong phân phối lấy mẫu dưới dấu kỳ vọng. Cả bài xoay quanh chỗ thứ hai này. Đó là tình huống ở [CA3](lesson:ca-expectations): điểm trung bình của lớp đổi vì thầy đổi cách chấm, hoặc vì học sinh trong lớp đổi.

[[4 anim]]
% scene=trust id=anim-pg-kl-gradients-1
.lens Đổi điểm xuất phát từ 50% sang 95% rồi dịch logit cùng một lượng. KL lớn lên khác nhau, vì nó đo thay đổi của phân phối chứ không đo độ dịch của logit.
[[/]]

[[5 conceptlab]]
% model=kl_gradient id=pg-kl-gradients-lab-1
.lens Giữ xác suất của teacher, kéo xác suất của student rồi so gradient của hai chiều KL. Hãy tìm vùng mà hai gradient gần bằng nhau, và vùng chúng khác nhau rất xa.
[[/]]

## PG4.2 | Ba cách ước lượng một KL

Trước khi nói về gradient, ta cần các con số được đem đi backward. Cách đơn giản nhất là $k_1=\ell$: lấy một mẫu từ $p$ rồi đọc log-tỉ số. Trung bình của nó đúng bằng $D$, nhưng từng mẫu có thể âm, nhìn rất lạ với một thứ vốn không âm.

$k_2=\ell^2/2$ thì không bao giờ âm và gần đúng khi hai policy ở gần nhau, còn nói chung nó lệch.

$k_3=e^{-\ell}-1+\ell$ lấy được cả hai ưu điểm. Nó không âm vì $e^x\ge1+x$. Nó cũng không lệch, vì $e^{-\ell}=q/p$, nên phần thêm vào là $q/p-1$. Trung bình của $q/p$ khi lấy mẫu từ $p$ là $\sum_a p(a)\,\frac{q(a)}{p(a)}=\sum_a q(a)=1$, và phần thêm vào có trung bình bằng 0:

[[8 formula]]
% công thức (giữ nguyên): k_3(a)=\frac{q(a)}{p(a)}-1+\log\frac{p(a)}{q(a)},\qquad\mathbb E_{a\sim p}[k_3(a)]=D_{\mathrm{KL}}(p\Vert q)
.cap $k_3$ là $k_1$ cộng một phần có trung bình bằng 0. Phần cộng thêm làm mỗi mẫu không âm mà không đổi kỳ vọng.
[[/]]

Thay số: $p=[0{,}5;0{,}5]$, $q=[0{,}8;0{,}2]$. Hai log-tỉ số là $[-0{,}4700;\,0{,}9163]$, và $k_3$ tại hai hành động là $[0{,}1300;\,0{,}3163]$. Trung bình khoảng $0{,}2231$, đúng bằng reverse KL. Phần thêm vào này giữ vai của control variate ở MC1: một đại lượng đã biết chắc trung bình, cộng vào mà không làm lệch đáp số.

Bước "trung bình bằng 1" cần $q$ không đặt xác suất vào chỗ $p$ không bao giờ sinh; PG4.9 cho thấy bỏ qua điều này thì hỏng ra sao.

Về mặt số học, `expm1` giúp chính xác hơn khi $\ell$ gần 0, nhưng log-tỉ số quá lớn vẫn làm phép mũ tràn số. Lúc đó đừng nhân với mask bằng 0 để xóa, vì $0\times\infty$ là NaN; phải xử lý trước khi con số hỏng xuất hiện.

## PG4.3 | Đường đạo hàm bị bỏ quên

Giá trị đã ổn, giờ tới gradient. Tính gradient chính xác trước. $D$ đổi theo $z$ bằng hai đường: $\ell$ thay đổi, và xác suất gặp từng hành động thay đổi. Đường thứ nhất cho $\mathbb E_p[\nabla\log p]$, và nó bằng 0, vì các xác suất luôn cộng lại bằng 1; đây vẫn là đẳng thức làm baseline vô hại ở F3. Toàn bộ gradient nằm ở đường thứ hai: $\mathbb E_p[\ell\,\nabla\log p]$. Viết theo logit, thành phần thứ $j$ là $p_j(\ell_j-D)$: $\ell_j$ giữ vai reward, còn $D$ là trung bình của nó, tức baseline. Với ví dụ vừa rồi, thành phần đầu là $0{,}5\times(-0{,}4700-0{,}2231)\approx-0{,}3466$.

Muốn có gradient này trong mã, bạn có thể tính $D$ trên cả bộ từ vựng và để $p$ trong đồ thị, hoặc nhân $\nabla\log p$ với hệ số $\ell$ đã chặn gradient.

Giờ xem trainer hay làm gì: lấy mẫu token, coi token đã cố định, tính $k_3$ rồi backward. Đường thứ hai biến mất, vì token đã lấy không biết mình từng có thể khác đi. Với $k_1$, chỉ còn $\mathbb E_p[\nabla\log p]=0$: khoản phạt có giá trị đúng mà trung bình chẳng đẩy đi đâu.

Với $k_3$, đạo hàm theo $\ell$ là $1-q/p$, và kỳ vọng của gradient theo logit rút gọn thành $p-q$. Trong ví dụ đó là $[-0{,}3;\,0{,}3]$, trong khi gradient đúng là $[-0{,}3466;\,0{,}3466]$.

:::slow Vì sao $k_1$ đúng giá trị mà không đẩy đi đâu?
Lấy 100 mẫu từ $p=[0{,}5;0{,}5]$: 50 mẫu là hành động một, 50 là hành động hai. Khi backward qua $k_1$, mẫu nào cũng chỉ đòi một việc: hạ log-xác suất của chính nó. Hai nhóm kéo ngược nhau với lực bằng nhau nên hòa. Trong khi đó, cách làm KL nhỏ đi là gặp hành động hai ít hơn, vì $\ell$ của nó lớn. Muốn thấy điều ấy, batch phải đổi từ 50/50 thành chẳng hạn 60/40, mà batch đã lấy rồi thì không tự đổi.
:::

Điều này không mâu thuẫn với $\mathbb E_p[k_3]=D$. Đẳng thức ấy đúng với mọi $p$, miễn là mẫu cũng được lấy từ đúng $p$ đó; khi $p$ nhích đi, mẫu phải nhích theo. Batch đóng băng thì không nhích.

Khi $p$ gần $q$, hai gradient gần như trùng nhau, nên một bài kiểm tra chỉ dùng hai phân phối giống nhau sẽ không bắt được khác biệt.

Backward thẳng qua $k_3$ cũng không vô nghĩa: $p-q$ vẫn kéo $p$ về phía $q$. Nó chỉ là gradient của một mục tiêu khác, và bạn nên biết mình đang tối ưu mục tiêu nào.

## PG4.4 | Lấy lại đường đã mất

Muốn mẫu cố định mà vẫn có đường thứ hai, ta đưa phân phối vào thành trọng số, đúng mẹo importance sampling của F1 và của tỉ số PPO. Lấy hành động từ một policy cố định $\mu$ phủ đủ các hành động cần thiết, nhân mỗi mẫu với $w=p/\mu$. Giá trị kỳ vọng $\mathbb E_\mu[w\,k_3]$ vẫn là $D(p\,\|\,q)$, và giờ $p$ nằm ngay trong $w$, chỗ backward chạm tới được.

Đạo hàm qua $w$ góp hệ số $k_3$, đạo hàm qua $k_3$ góp hệ số $1-q/p$. Cộng lại, $k_3+1-q/p=(q/p-1+\ell)+1-q/p$, mọi thứ triệt tiêu và chỉ còn $\ell$:

[[16 formula]]
% công thức (giữ nguyên): \nabla_z\mathbb E_{a\sim\mu}[w_z(a)k_{3,z}(a)]=\mathbb E_{a\sim p_z}\left[\ell_z(a)\nabla_z\log p_z(a)\right]
.cap Mẫu lấy từ $\mu$ cố định, gradient chạy qua cả trọng số lẫn $k_3$: ta được đúng gradient của reverse KL.
[[/]]

Chặn gradient ở $w$ thì quay về kết quả của mục trước; chặn ở $k_3$ thì được một vector khác nữa. Đặt tên một tensor là `importance_weight` chưa nói được gì, phải xem gradient chạy qua đâu.

Phép suy này cũng chỉ sửa cho một đoạn đầu cố định; các đoạn đầu vẫn do policy cũ viết. Cắt trọng số, chỉ giữ top-$k$, chia theo độ dài hay chặn dưới cho khỏi chia cho 0 đều làm kết quả lệch thêm.

Vì vậy, nếu bạn thêm phép hiệu chỉnh này vào một công thức huấn luyện đã công bố, đừng gọi kết quả là bản tái lập. Hãy ghi nó như một thay đổi và so sánh riêng.

:::far Đổi mô hình tham chiếu thành teacher
Đảo dấu công thức trên để giảm KL, ta được policy gradient với "reward" $-\ell=\log q-\log p$ đã chặn gradient. Thay $q$ từ mô hình tham chiếu thành một teacher, bạn được đúng hệ số log-tỉ số tại từng token ở [bài 3](lesson:opd). Tại một đoạn đầu cố định, khoản phạt KL và chưng cất on-policy vì thế chung một phép tính, chỉ khác $q$ là ai và KL đứng cạnh reward hay đứng một mình. Phần còn thiếu cũng giống nhau: ảnh hưởng của token này lên những đoạn đầu về sau.
:::

## PG4.5 | Đo chiều ngược lại thì đổi cả công thức lẫn mẫu

Tới giờ KL luôn là khoản phạt so với $q$. Chỉ số độ trôi so với policy cũ dùng chiều kia: $D(\mu\,\|\,p)$, với mẫu lấy từ policy cũ $\mu$. Lần này đặt $d=\log p-\log\mu$. Khi đó $-d$ giữ vai $k_1$, và $e^d-1-d$ giữ vai $k_3$. So với PG4.2, dấu của số mũ đã đảo, vì tỉ số có trung bình bằng 1 bây giờ là $p/\mu$.

Rất nhiều lỗi sinh ra từ một biến tên `delta` hay `logratio` không ghi rõ cái nào trừ cái nào, và mẫu đến từ đâu. Chép nhầm công thức, bạn vẫn nhận được một số trông hợp lý, chỉ là nó đo thứ khác.

Đọc các con số này cũng cần chút cẩn thận. Trung bình $k_1$ trên một batch ra số âm không có nghĩa KL âm; đó là dao động mẫu. $k_3$ không bao giờ âm, nhưng "không âm" không bảo đảm mẫu đến từ đúng policy.

Hơn nữa, nếu bạn chỉnh $\theta$ dựa trên chính batch này rồi lại đo trên nó, kết quả dễ đẹp hơn thật. Cứ giữ một định nghĩa duy nhất qua các lần đo, và nhìn nó bên cạnh chất lượng câu trả lời và các kỹ năng cũ.

## PG4.6 | Đọc lại công thức của GRPO

Bài báo DeepSeekMath viết KL ở dạng $k_3$ trong công thức (4) và đặt nó vào loss ở công thức (3). Những gì ta vừa học là điều kiện để hiểu chúng; mã cụ thể mà bài báo không công bố thì ta không đoán thay.

RLHF kiểu PPO ở [HF4](lesson:hf-ppo) đi đường khác: trừ KL vào reward, đóng băng reward, rồi mới tính advantage. Khi đó gradient không chạy qua khoản KL. Hai cách đặt đều có trong tài liệu, nên có người ghép mã từ hai nguồn và phạt KL hai lần mà không hay.

Lab dưới đây tính chính xác mọi gradient ta vừa bàn, cho hai cặp policy và policy sinh dữ liệu. Trước khi xem, hãy tự làm với $p=[0{,}6;0{,}4]$, $q=[0{,}8;0{,}2]$: thành phần đầu của gradient $k_3$ khi mẫu lấy từ $p$ là bao nhiêu, của reverse KL là bao nhiêu?

Sau đó mở một trainer bạn hay dùng và điền bảng: mẫu lấy từ đâu, giá trị loss, chỗ chặn gradient, chiều KL, cách lấy trung bình. Điền xong, bạn sẽ giải thích được vì sao hai trainer in ra cùng một KL mà mô hình lại đi hai hướng.

[[24 code]]
.title PG4 · Một giá trị KL, nhiều gradient
.prompt Điền trước ba ô cho $p=[0{,}5;0{,}5]$, $q=[0{,}8;0{,}2]$: gradient reverse KL, gradient $k_3$ trên mẫu đã lấy, gradient $k_1$ trên mẫu đã lấy. Rồi đoán xem chặn gradient ở trọng số hay ở $k_3$ sẽ cho kết quả nào.
.explain Ở cặp đầu, reverse KL và $k_3$ có trọng số qua cả hai đường cùng cho $-0{,}3466$, $k_3$ trên mẫu đã lấy cho $-0{,}3$, còn $k_1$ cho 0. Ở cặp sau, mẫu lấy từ policy khác với $p$, nên $k_3$ không trọng số lệch cả về giá trị ($0{,}119$ thay vì $0{,}105$). Mọi số là tổng chính xác trên hai hành động, tính bằng công thức chứ không qua autograd.
[[/]]

[[25 summary]]
.items
- $k_3$ có kỳ vọng đúng bằng KL khi mẫu lấy từ đúng policy và hai phân phối phủ cùng các hành động. Điều đó nói về giá trị, chưa nói về gradient.
- Backward thẳng qua $k_3$ trên mẫu lấy từ $p$ cho gradient kỳ vọng $p-q$ theo logit, nói chung khác reverse KL.
- Trọng số $p/\mu$ với gradient chạy qua cả hai đường cho lại đúng gradient, tại một đoạn đầu cố định. Luôn ghi rõ chỗ chặn gradient.
[[/]]

[[26 reflist]]
[[/]]

## PG4.7 | Học cùng video của Nathan Lambert

Nếu các phép biến đổi ở trên còn làm bạn chùn tay, bài giảng nền tảng này ôn lại xác suất, entropy và KL từ đầu.

[[29 reflist]]
[[/]]

**Khi xem, hãy để ý** KL được định nghĩa với mẫu lấy từ phân phối nào. Rồi tự trả lời: một ước lượng không lệch của KL có bảo đảm rằng backward qua nó cho đúng gradient không?

**Một chỗ tác giả đã đính chính:** KL không đối xứng, nên nó chưa phải một khoảng cách theo nghĩa toán học. Khi nghe chữ "distance" trong video, hãy hiểu là divergence. Phần đính chính nằm trong [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

Nếu mô hình của bạn sinh token với top-$k$ hay top-$p$, hãy xem [SD3](lesson:sd-transforms) về thứ tự các phép cắt phân phối và [SD8](lesson:sd-protocol) về phần chuẩn hóa bị thiếu khi policy sinh dữ liệu không phủ hết.

Muốn củng cố phía lý thuyết thông tin, [IT4](lesson:it-relative-entropy) bàn điều kiện để KL có nghĩa, [IT8](lesson:it-sequences) mở rộng KL ra cả chuỗi với phân phối đoạn đầu, còn [IT9](lesson:it-measurement) chỉ cách đọc chiều KL, log-space và phép lấy trung bình trong các thư viện.

## PG4.8 | Cùng $0{,}307$ trên màn hình, ba gradient

Bảng ở PG4.6 có cột "chỗ chặn gradient". Đây là lý do cột ấy đáng một lần kiểm tay. Lấy một token đã sinh, $p(a)=0{,}25$ và $q(a)=0{,}50$. Đặt $\delta=\log q(a)-\log p(a)=\ln2$, ta có $k_3=e^\delta-1-\delta=1-\ln2\approx0{,}307$. Coi $q$ và token là cố định, đạo hàm theo $\log p(a)$ là $1-e^\delta=-1$. Tức là giảm loss bằng cách tăng $p(a)$, hợp lý vì tham chiếu thích token này hơn.

Giờ thêm một chữ `detach` vào $k_3$ rồi mới cộng vào loss: màn hình vẫn in $0{,}307$, gradient bằng 0. Hoặc trừ $k_3$ vào reward đã đóng băng: gradient đi qua $\log p$ của hành động như trong policy gradient, không đi qua $k_3$. Ba đoạn mã, một con số, ba cách học.

Muốn tự kiểm tra mã của mình, hãy dùng bộ từ vựng hai token, cộng đủ cả hai hành động rồi lấy đạo hàm trên đúng đồ thị bạn dùng khi huấn luyện. So ước lượng lấy mẫu với kỳ vọng tính tay trước, sau đó so với sai phân hữu hạn của tổng chính xác. Nếu đổi lúc lấy mẫu lại, đổi tỉ số hay đổi mask, phải làm lại từ đầu vì mục tiêu đã đổi. [IT4](lesson:it-relative-entropy) nhắc điều kiện phủ, [GR3](lesson:gr-update-audit) nhắc ghi phiên bản policy.

## PG4.9 | $k_3$ sai một nửa mà không báo lỗi

PG4.2 có dặn $q$ không được đặt xác suất vào chỗ $p$ không bao giờ sinh. Hãy phá lời dặn ấy: $p=(1;0)$, $q=(1/2;1/2)$. Mọi mẫu đều là hành động thứ nhất, với tỉ số $r=q/p=1/2$. $k_1=\ln2\approx0{,}693$, đúng bằng KL. Còn $k_3=r-1-\ln r=\ln2-1/2\approx0{,}193$. Lệch hẳn $1/2$, và lấy thêm một triệu mẫu cũng y nguyên, vì mẫu nào cũng như nhau.

Trung bình của $q/p$ ở đây là $1/2$ chứ không phải 1, bởi một nửa khối lượng của $q$ nằm ở nơi ta không bao giờ ghé.

Với softmax đầy đủ trên cùng bộ từ vựng thì không gặp chuyện này trên lý thuyết. Nó lọt vào qua mask cứng, qua việc cắt bớt phân phối như top-$k$, hoặc khi xác suất quá nhỏ bị làm tròn về 0. Kiểm tra xong giá trị rồi vẫn còn việc thứ hai: xem gradient của khoản phạt chạy trên mẫu cố định hay trên một bộ sinh phụ thuộc tham số. [KL3](lesson:kl-estimation-audit) chăm lo phần đo, bài này chăm lo phần gradient.

## PG4.10 | Bỏ bớt token cũng là đổi gradient

Một mẹo hay gặp là bỏ những token mà xác suất tính ở hai máy lệch nhau quá nhiều. Bỏ token nghe vô hại, ta thử tính. Policy cũ chọn $A$ với xác suất $0{,}8$. Theo logit của $A$, score là $0{,}2$ khi gặp $A$ và $-0{,}8$ khi gặp hành động kia, trung bình $0{,}8\times0{,}2-0{,}2\times0{,}8=0$ như phải thế.

Nếu mask chỉ giữ $A$, trung bình thành $0{,}8\times0{,}2=0{,}16$. Con số 0 ấy chính là lý do trừ baseline không làm hại gradient. Mất nó, một baseline hằng số cũng bắt đầu đẩy policy, như phép cắt đã làm ở PG2.4. Vì vậy hãy phân tích mục tiêu đã có mask, đừng mượn kết quả của mục tiêu chưa có.

Nếu khoản KL dùng một mask riêng, hãy log cả tập token được giữ lẫn mẫu số của nó. Token vượt qua phép kiểm tra độ lệch cũng chưa có nghĩa KL của cả phân phối tại đó nhỏ: [KL1](lesson:kl-partitions) tách KL thành phần của token và phần còn lại, [TM3](lesson:tm-system-audit) áp dụng cách tách ấy cho phép lọc bằng KL hai lớp.

Khi đọc một khoản KL trong mã, bạn cần trả lời ba câu riêng: giá trị đo cái gì, token nào được giữ, và gradient chạy qua đâu.

[[43 quiz]]
.qs
Q: Tại một đoạn đầu cố định, khi nào $k_3$ ước lượng $D(p\,\|\,q)$ không lệch?
A) Với mẫu từ bất kỳ policy nào
*B) Khi mẫu lấy từ $p$, và $q$ không đặt xác suất ngoài chỗ $p$ có thể sinh
C) Chỉ cần từng mẫu $k_3$ không âm
D) Chỉ cần mô hình tham chiếu đứng yên
E: Mấu chốt là trung bình của $q/p$ dưới $p$ phải bằng 1. Lấy mẫu từ nơi khác, hoặc $q$ có phần nằm ngoài tầm của $p$, thì đẳng thức ấy hỏng.

Q: $p=[0{,}5;0{,}5]$, $q=[0{,}8;0{,}2]$, mẫu lấy từ $p$. Thành phần đầu của gradient kỳ vọng khi backward thẳng qua $k_3$, và của reverse KL chính xác, lần lượt là bao nhiêu?
A) $0$ và $0$
B) $-0{,}3$ và $-0{,}3$
C) $-0{,}3466$ và $-0{,}3$
*D) $-0{,}3$ và $-0{,}3466$
E: Backward thẳng cho $p-q$. Reverse KL còn tính cả việc xác suất gặp mỗi hành động thay đổi, nên ra $p_1(\ell_1-D)$.

Q: Với $\mathbb E_\mu[(p_\theta/\mu)\,k_3]$ tại một đoạn đầu cố định, cách nào cho đúng gradient của reverse KL?
*A) Cho gradient chạy qua cả trọng số lẫn $k_3$, giữ $\mu$ và $q$ cố định
B) Chặn gradient ở trọng số, chỉ đạo hàm $k_3$
C) Chặn gradient ở $k_3$, chỉ đạo hàm trọng số
D) Cắt mọi trọng số về 1
E: Hai đường góp $k_3$ và $1-q/p$, cộng lại đúng bằng $\log(p/q)$. Bỏ một đường là mất một phần. Phép này vẫn chưa sửa phân phối của các đoạn đầu.

Q: Mẫu lấy từ $\mu$, đặt $d=\log p-\log\mu$. Muốn đo $D(\mu\,\|\,p)$ theo kiểu $k_3$, ta dùng gì?
A) $e^{-d}-1+d$
B) $d^2$
*C) $e^{d}-1-d$
D) $d$
E: Phần cộng thêm phải có trung bình bằng 0 dưới $\mu$. Tỉ số làm được điều đó là $p/\mu=e^d$. Lựa chọn ‹A› dùng tỉ số ngược, đúng cho chiều KL kia với mẫu lấy từ $p$.
[[/]]
