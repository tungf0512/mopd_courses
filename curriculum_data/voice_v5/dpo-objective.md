@lesson dpo-objective | DP1 | Dẫn xuất DPO từ đầu: KL Objective, Reward Equivalence, Reference & Bradley–Terry
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.formula.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.quiz
@title
DPO từ đâu mà ra: đi từ reward tới policy rồi đi ngược lại
@short
DPO: reward, policy, sở thích
@lede
RLHF cần hai chặng: học một mô hình chấm điểm, rồi dùng RL để đuổi theo điểm ấy. DPO bỏ hẳn chặng giữa. Nó lấy đâu ra quyền làm vậy?
@studio
- Kể lại cho bạn mình ba con số trong ví dụ của bài: xác suất mô hình sinh ra câu B, xác suất B thắng A, và điểm ngầm của B. Vì sao mô hình tham chiếu nghiêng về A lại khiến chúng khác nhau?
- Tự suy ra $J=\beta\log Z-\beta\,\mathrm{KL}(\pi\,\|\,\pi_r)$ và công thức đảo ngược cho reward. Rồi tính lại ví dụ $q=[0{,}8;\,0{,}2]$, $r=[0;\,\ln4]$ mà không nhìn bài.
- Chọn một lần huấn luyện DPO bạn từng đọc và lập bảng giả định: mô hình tham chiếu là gì, các câu trả lời do ai sinh, sở thích được mô hình hóa ra sao, và mạng nơ-ron có biểu diễn nổi policy tối ưu không?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Công thức DPO trông ngắn gọn, nhưng nếu không biết nó từ đâu ra, bạn sẽ dễ đọc nhầm các con số nó cho. Bài này dẫn bạn đi từ reward tới policy tối ưu, quay ngược lại, rồi ghép với dữ liệu so sánh, để thấy rõ chỗ nào là định lý và chỗ nào là hy vọng.
.learn
- Suy ra policy tối ưu khi biết reward, rồi suy ngược reward từ policy, trên một tập câu trả lời hữu hạn.
- Giải thích vì sao nhiều reward khác nhau cho cùng một policy, và vì sao điểm ngầm có $Z=1$.
- Suy ra loss DPO từ Bradley–Terry, và chỉ đúng chỗ $\log Z$ triệt tiêu.
- Tách điều đúng trong trường hợp lý tưởng khỏi điều xảy ra khi huấn luyện mạng nơ-ron trên dữ liệu có hạn.
.pre B6 và HF2 về Bradley–Terry; HF3 về mục tiêu reward trừ KL và nghiệm của nó; F2 về KL.
.next DP2 về gradient và $\beta$; DP3 về cách chấm điểm đúng đoạn văn; S6 nhìn lại toàn cảnh và chạy DPO trên GPU.
[[/]]

## DP1.1 | Ba mảnh ghép

Dữ liệu sở thích chỉ nói "người chấm chọn câu A thay vì câu B". Nó không cho biết A được mấy điểm. Vậy mà cuối cùng ta lại muốn có một policy, tức một phân phối trên các câu trả lời. Giữa hai đầu ấy có ba mảnh: dữ liệu so sánh, một mô hình xác suất cho việc so sánh, và một mục tiêu để chọn policy. Hai mảnh sau bạn đã gặp riêng. [HF2](lesson:hf-reward) dùng Bradley–Terry để đổi chênh lệch điểm thành xác suất thắng. [HF3](lesson:hf-objective) chọn policy bằng cách lấy reward trừ đi phí KL. Hôm nay ta ghép chúng lại thành công thức DPO, rồi tới [S6](lesson:sys-dpo) bạn sẽ chạy nó trọn vẹn.

Để tập trung vào ý chính, ta làm việc trong một thế giới thu nhỏ. Giữ một prompt $x$ cố định và một tập câu trả lời hữu hạn. Gọi $q(y\mid x)$ là mô hình tham chiếu, dương trên mọi câu trong tập. Gọi $\pi$ là policy cần tìm, được chọn tự do trong mọi phân phối. Gọi $r$ là reward, hữu hạn, và $\beta>0$ là một hệ số. Mạng nơ-ron thật thì bị ràng buộc hơn: các prompt dùng chung trọng số, dữ liệu có hạn, optimizer không hoàn hảo. Ta sẽ quay lại chuyện này ở cuối bài.

Cũng nên tách sẵn hai vai hay bị gọi chung là "mô hình gốc": mô hình *sinh ra* các câu để người ta chấm, và mô hình *tham chiếu* $q$ trong công thức. Chúng có thể là hai checkpoint khác nhau, nên hãy ghi riêng.

[[5 anim]]
% scene=prefloss id=anim-dpo-objective-1
.lens Trục ngang là câu được chọn hơn câu bị loại bao nhiêu điểm. DPO đẩy các cặp sang phải; đẩy mạnh hay nhẹ thì nhìn độ dốc.
[[/]]

[[6 conceptlab]]
% model=dpo id=dpo-objective-lab-1
.lens Giữ nguyên khoảng cách của policy rồi đổi khoảng cách của mô hình tham chiếu. Loss vẫn đổi. Vì sao DPO quan tâm tới "hơn so với tham chiếu" thay vì "hơn bao nhiêu"?
[[/]]

## DP1.2 | Nếu biết reward, policy tốt nhất trông thế nào?

Giả sử có người đưa sẵn cho ta reward $r$. Ta muốn policy kiếm được nhiều reward mà không đi quá xa $q$, nên đặt mục tiêu

$$J(\pi)=\mathbb{E}_{y\sim\pi}[r(y)]-\beta\,\mathrm{KL}(\pi\,\|\,q)$$

HF3 đã tìm ra nghiệm bằng đạo hàm. Ở đây ta đoán thẳng nghiệm rồi kiểm tra, vì chính bước kiểm tra sẽ được dùng lại ở mục sau. Lấy $q$, nhân thêm trọng số cho câu có reward cao, rồi chuẩn hóa: $\pi_r(y)=q(y)\,e^{r(y)/\beta}/Z$, với $Z=\sum_y q(y)\,e^{r(y)/\beta}$.

Lấy log hai vế và chuyển $r$ sang một bên, ta được

$$r(y)=\beta\log\frac{\pi_r(y)}{q(y)}+\beta\log Z$$

Thay biểu thức này vào $J$, và viết KL ra thành $\mathbb{E}_{y\sim\pi}[\log\pi(y)-\log q(y)]$. Hai số hạng $\log q$ triệt tiêu nhau. Dưới dấu kỳ vọng chỉ còn $\beta[\log\pi_r(y)-\log\pi(y)]$, tức $-\beta\,\mathrm{KL}(\pi\,\|\,\pi_r)$, cộng với $\beta\log Z$ đứng ngoài.

[[9 formula]]
% công thức (giữ nguyên): \pi_r(y\mid x)=\frac{q(y\mid x)e^{r(x,y)/\beta}}{Z(x)},\qquad J(\pi)=\beta\log Z(x)-\beta D_{\mathrm{KL}}(\pi\Vert\pi_r)
.cap Số hạng đầu không phụ thuộc $\pi$. Số hạng sau không bao giờ dương, và bằng 0 đúng khi $\pi=\pi_r$.
[[/]]

Vậy $\pi_r$ đúng là policy tốt nhất. Nếu tập câu trả lời vô hạn, ta còn phải kiểm tra $Z$ có hữu hạn không; viết ra $\exp$ chưa có nghĩa là chuẩn hóa được.

Hệ số $\beta$ là *giá* phải trả cho mỗi đơn vị KL. Giá càng cao, lời giải lý tưởng càng nằm gần $q$. Nó không phải một hàng rào kiểu "KL không được vượt quá mức này", và khi huấn luyện thật với số bước hữu hạn, tăng $\beta$ cũng chưa chắc làm KL đo được giảm đều. [DP2](lesson:dpo-gradients) sẽ cho thấy $\beta$ còn làm một việc khác hẳn trong gradient.

## DP1.3 | Đi ngược lại: policy này đang ngầm chấm điểm thế nào?

Đây là bước then chốt của DPO. Ta vừa đi từ reward sang policy. Công thức $r=\beta\log(\pi_r/q)+\beta\log Z$ cho phép đi chiều ngược lại: nhìn policy, đọc ra reward.

Có điều, đọc ra được không trọn vẹn. Cộng cùng một hằng số $c$ vào reward của mọi câu trả lời cho prompt $x$, thì mọi trọng số đều nhân thêm $e^{c/\beta}$. Khi chuẩn hóa, thừa số ấy biến mất và policy không đổi, y như khi ta cộng cùng một số vào mọi logit của softmax. Vậy một policy ứng với cả một họ reward, chỉ hơn kém nhau một hằng số theo từng prompt. Nhìn policy, bạn biết câu này hơn câu kia bao nhiêu điểm, nhưng không biết mức điểm tuyệt đối.

DPO chọn trong họ ấy một đại diện tiện nhất, gọi là reward ngầm:

$$\tilde r_\pi(y)=\beta\log\frac{\pi(y)}{q(y)}$$

Đại diện này có hằng số chuẩn hóa đúng bằng 1, vì $\sum_y q(y)\,e^{\tilde r_\pi(y)/\beta}=\sum_y\pi(y)=1$. Đó là do cách ta chọn; một reward thô bất kỳ thì $Z$ có thể khác 1. Cũng để ý rằng đổi $q$ mà giữ $\pi$ thì $\tilde r_\pi$ đổi theo. Nó chấm điểm *so với tham chiếu*, chưa phải thang đo chất lượng dùng chung cho mọi mô hình.

:::slow Đọc ngược một policy thì ra những số nào?
Mượn ví dụ ở HF3: $q=[1/2;\,1/2]$, $r=[0;\,\ln3]$, $\beta=1$, nghiệm là $[1/4;\,3/4]$. Bây giờ giấu $r$ đi, chỉ đưa bạn $q$ và nghiệm. Câu thứ nhất giảm còn một nửa, điểm ngầm là $\ln\frac12$. Câu thứ hai tăng gấp rưỡi, điểm ngầm là $\ln\frac32$. Hiệu của chúng là $\ln3$, đúng hiệu ban đầu. Còn từng số thì đều thấp hơn bản gốc $\ln2$. Đó là $\log Z$, phần mà policy không kể cho bạn.
:::

:::far Teacher trừ mô hình gốc cũng là một reward ngầm
Về cuối khóa, [MR6](lesson:mr6) lấy logit của teacher trừ logit của mô hình gốc trước khi teacher được RL, rồi cộng phần chênh ấy vào student. Sai khác một hằng số theo từng vị trí, phần chênh chính là $\log(\pi/q)$ của mục này: reward mà RL đã ngầm dạy cho teacher, đo trong đơn vị $\beta$. Còn "cộng vào logit của student rồi đưa qua softmax" chính là phép nhân $q\,e^{r/\beta}$, với student đóng vai $q$.
:::

## DP1.4 | Ghép với dữ liệu so sánh, và $\log Z$ biến mất

Hằng số không đọc được ấy có cản đường ta không? Mảnh cuối, Bradley–Terry, chỉ dùng hiệu điểm: $P(A\succ B\mid x)=\sigma(r(x,A)-r(x,B))$, với $\sigma$ là hàm sigmoid. Thay reward bằng biểu thức vừa đảo ngược. Cả hai câu cùng prompt nên cùng có $\beta\log Z(x)$, và khi lấy hiệu thì nó triệt tiêu. Đây là chỗ may mắn nhất của phép suy, vì $Z(x)$ là tổng trên mọi câu trả lời, thứ mà với LLM ta không thể tính nổi. Phần còn lại chỉ gồm các log-xác suất tính được:

[[16 formula]]
% công thức (giữ nguyên): P_\theta(A\succ B\mid x)=\sigma(m_\theta),\quad m_\theta=\beta\log\frac{\pi_\theta(A\mid x)q(B\mid x)}{\pi_\theta(B\mid x)q(A\mid x)},\quad\ell=\operatorname{softplus}(-m_\theta)
.cap $m_\theta$ là hiệu hai reward ngầm. Người chấm chọn A thì loss là $-\log\sigma(m_\theta)=\log(1+e^{-m_\theta})$, viết gọn là $\operatorname{softplus}(-m_\theta)$.
[[/]]

Vậy DPO là đi tìm $\theta$ sao cho dữ liệu so sánh có khả năng xảy ra cao nhất. Đây vẫn là loss của reward model ở HF2, tức cross-entropy hai lớp "A thắng" và "B thắng". Khác ở chỗ hiệu điểm bây giờ đọc ra từ chính policy, nên học chấm điểm và học trả lời là một việc. DPO không gán reward 1 cho câu thắng, 0 cho câu thua rồi chạy PPO.

Phép triệt tiêu cần hai câu trả lời cho *cùng một prompt*. Hai câu thuộc hai prompt khác nhau có hai hằng số khác nhau, và $\log Z$ sẽ ở lại. Phép suy cũng dùng log-xác suất của *cả câu*. Nếu bạn đổi sang trung bình mỗi token, đó đã là một điểm số khác và phép suy này không còn áp dụng. [DP3](lesson:dpo-contracts) xem kỹ cách tính đúng log-xác suất của đoạn trả lời trong mã.

[[18 anim]]
% scene=btpair id=anim-dpo-objective-2
[[/]]

## DP1.5 | Sinh ra B một nửa số lần, nhưng B thắng bốn phần năm

Có một điều dễ hiểu lầm: người chấm thích B hơn hẳn thì mô hình tối ưu cũng phải nói B hơn hẳn. Thay số vào sẽ thấy chưa chắc. Hai câu trả lời A và B, tham chiếu nghiêng hẳn về A: $q(A)=0{,}8$, $q(B)=0{,}2$. Reward thì thích B hơn: $r(A)=0$, $r(B)=\ln4$. Lấy $\beta=1$. Trọng số chưa chuẩn hóa của A là $0{,}8\times e^0=0{,}8$, của B là $0{,}2\times4=0{,}8$. Hai bên bằng nhau, $Z=1{,}6$, nên policy tối ưu sinh mỗi câu với xác suất $0{,}5$.

Nhìn hai số $0{,}5$ mà bảo hai câu hay ngang nhau thì sai. Theo Bradley–Terry, B thắng A với xác suất $\sigma(\ln4)=4/5$. Hai con số không mâu thuẫn. Reward kéo về B vừa đủ để bù cho việc tham chiếu nghiêng về A, nên xác suất *sinh ra* cân bằng, còn xác suất *được thích hơn* thì không.

Con số thứ ba là reward ngầm. Với A là $\ln(0{,}5/0{,}8)\approx-0{,}4700$, với B là $\ln(0{,}5/0{,}2)\approx0{,}9163$. Hiệu của chúng đúng bằng $\ln4$. Cộng $\ln1{,}6$ vào cả hai, ta lấy lại được 0 và $\ln4$ ban đầu. Điểm của A âm không có nghĩa A là câu trả lời sai: dời cả thang điểm lên xuống thì phép so sánh vẫn thế. Khi đọc log huấn luyện, bạn hãy tập hỏi mình đang nhìn con số nào trong ba con số này. Và không con số nào cho biết câu trả lời có đúng sự thật hay không.

## DP1.6 | "DPO tương đương RLHF", đúng tới đâu?

Câu này hay được trích dẫn, nên ta xem nó cần những gì. Trước hết, sở thích của người chấm phải thật sự theo Bradley–Terry với một reward nào đó, và dữ liệu phải phủ đủ những câu cần so. Về phía mô hình, policy phải biểu diễn được lời giải tối ưu, và bài toán tối ưu phải được giải tới nơi. Khi đủ cả bốn điều, khớp dữ liệu bằng DPO dẫn tới đúng policy tối ưu của mục tiêu có KL ở đầu bài. Cái lợi của DPO là khỏi phải huấn luyện một mô hình reward riêng rồi chạy RL. Còn việc thu thập, chấm dữ liệu và cái khó của chuyện suy ra điểm số từ các phép so sánh thì vẫn nguyên đó.

Ngoài đời, từng giả định đều có thể lung lay. Các câu trả lời có thể chia thành những nhóm chưa từng được so với nhau. Nhãn có thể một chiều tới mức điểm số cứ thế chạy ra vô cùng. Cũng có khi không thang điểm nào giải thích nổi các lựa chọn. Rồi mạng nơ-ron còn phải tối ưu được và áp dụng được cho prompt mới. Vì vậy, với một bộ dữ liệu hữu hạn, định lý ở trên chưa hứa rằng bạn sẽ thu được $\pi_r$ của "reward thật". [DP4](lesson:dpo-coverage) và [DP5](lesson:dpo-noise-evaluation) tính cụ thể những trường hợp này.

## DP1.7 | Chọn mô hình tham chiếu

Trong thực hành, người ta thường lấy mô hình sau SFT làm cả điểm xuất phát lẫn tham chiếu $q$, rồi giữ $q$ đứng yên suốt vòng huấn luyện. Đó là một lựa chọn hợp lý, nhưng nó không cho biết các câu trong dữ liệu có do chính checkpoint ấy sinh ra hay không. Nếu bạn thu thêm dữ liệu rồi đổi tham chiếu sang mô hình mới, bạn đã có một mục tiêu mới với một chiếc neo mới; hãy ghi lại điều đó. Một tham chiếu tồi thì có đóng băng vẫn là tồi.

Lab bên dưới làm lại ví dụ ở DP1.5 bằng Python và cho bạn đổi các con số. Có một bài đáng tự làm bằng tay: đổi $q$ thành đều cho hai câu, giữ nguyên reward. Tính $\pi_r$ mới, rồi giải thích vì sao hiệu reward và xác suất B thắng A không đổi, trong khi xác suất sinh ra từng câu lại đổi.

[[28 code]]
.title DP1 · Từ reward sang policy rồi quay về
.prompt Với $q=[0{,}8;\,0{,}2]$, $r=[0;\,\ln4]$, $\beta=1$, hãy tính tay policy tối ưu, reward ngầm và $J$. Rồi đoán: cộng 5 vào cả hai reward thì policy đổi thế nào? Đổi $q$ thành đều thì sao?
.explain Mọi thứ là tổng trên hai câu trả lời, nên bạn đối chiếu được từng dòng với giấy nháp. Hãy kiểm tra rằng `objective` bằng `beta_log_partition`: tại policy tối ưu, KL tới $\pi_r$ bằng 0 nên $J=\beta\log Z$. Không có mô hình nào được huấn luyện ở đây.
[[/]]

[[29 summary]]
.items
- DPO viết reward dưới dạng $\beta\log(\pi/q)$ rồi khớp dữ liệu so sánh theo Bradley–Terry. Hằng số chuẩn hóa $Z$ triệt tiêu vì hai câu có cùng prompt.
- Mỗi policy ứng với một họ reward, hơn kém nhau một hằng số theo prompt. Reward ngầm còn phụ thuộc vào tham chiếu và $\beta$.
- Xác suất được thích hơn khác xác suất được sinh ra, và cả hai đều không cho biết câu trả lời có đúng sự thật không.
[[/]]

[[30 reflist]]
[[/]]

## DP1.8 | Học cùng video của Nathan Lambert

Nếu bạn muốn nghe một người khác kể lại câu chuyện này, các video dưới đây rất hợp. Hãy thử trả lời câu hỏi phía dưới trước khi xem, rồi vừa xem vừa đối chiếu với các công thức trong bài.

[[33 reflist]]
[[/]]

**Xem để:** ôn lại cách suy ra DPO và vai trò của mô hình tham chiếu, trước khi tự giải ví dụ hai câu trả lời. **Tự kiểm tra:** vì sao $Z$ biến mất khi so một cặp câu, nhưng không được bỏ khi tính xác suất sinh ra từng câu?

Có những phương pháp rẽ khỏi con đường này ở các chỗ khác nhau: [IP1](lesson:ipo-objective) không cần giả định Bradley–Terry, [SP1](lesson:simpo-objective) dùng một điểm số khác và bỏ mô hình tham chiếu, còn [KT1](lesson:kto-objective) làm việc với nhãn cho từng câu riêng lẻ.

[[36 quiz]]
.qs
Q: Cho $q=[0{,}8;\,0{,}2]$, $r=[0;\,\ln4]$, $\beta=1$. Xác suất policy tối ưu sinh ra B, và xác suất B thắng A theo Bradley–Terry, lần lượt là bao nhiêu?
*A) $0{,}5$ và $0{,}8$
B) $0{,}5$ và $0{,}5$
C) $0{,}8$ và $0{,}5$
D) $0{,}8$ và $0{,}8$
>B) Xác suất sinh ra thì đúng. Nhưng việc thắng thua chỉ nhìn hiệu reward $\ln4$, và $\sigma(\ln4)=0{,}8$. Sinh ra ngang nhau chưa có nghĩa là hay ngang nhau.
>C) Bạn tính được cả hai số nhưng gán ngược. $0{,}8$ là xác suất B được người chấm thích hơn, $0{,}5$ là xác suất policy viết ra B.
>D) Bạn đã lấy xác suất thắng làm luôn xác suất sinh ra. Tham chiếu chỉ cho B $0{,}2$, nên reward phải bù phần thiệt ấy trước.
E: Hai trọng số chưa chuẩn hóa đều bằng $0{,}8$ nên mỗi câu được sinh một nửa số lần. Còn việc thắng thua chỉ nhìn hiệu reward: $\sigma(\ln4)=4/5$. Nếu bạn ra $0{,}8$ cho cả hai thì đã quên rằng tham chiếu nghiêng về A.
S: DP1.5

Q: Đặt $\tilde r=\beta\log(\pi/q)$ với $\pi$ và $q$ dương, đã chuẩn hóa, trên tập hữu hạn. Hằng số chuẩn hóa $Z$ của reward này bằng bao nhiêu?
A) Bằng 0, vì reward ngầm đã khử hết hằng số
B) Tùy $\beta$, vì $\beta$ nằm ở mẫu của số mũ
*C) Bằng 1, vì các trọng số cộng lại thành $\sum\pi$
D) Bằng $Z$ của mọi reward khác trong cùng họ
>A) Thứ bằng 0 là $\log Z$. Còn $Z$ là tổng của các số dương nên không thể bằng 0.
>B) $\beta$ có trong reward ngầm và cũng có trong số mũ, nên chúng khử nhau. Còn lại đúng $\pi/q$, với $\beta$ nào cũng vậy.
>D) Cộng $c$ vào mọi reward thì $Z$ nhân thêm $e^{c/\beta}$. Trong một họ, $Z$ thay đổi, thứ giữ nguyên là policy.
E: Nhân $q$ với $e^{\tilde r/\beta}=\pi/q$ thì được đúng $\pi$, cộng lại là 1. Thứ bằng 0 là $\log Z$, không phải $Z$. Các reward khác trong họ hơn kém một hằng số, nên $Z$ của chúng có thể khác 1.
S: DP1.3

Q: Bạn lỡ ghép câu A của prompt này với câu B của một prompt khác thành một cặp DPO. Vì sao công thức margin không còn đúng?
A) Hai câu khác độ dài nên phải chia cho số token
B) Mô hình tham chiếu chỉ chấm được một prompt
C) Hệ số $\beta$ của hai prompt không còn bằng nhau
*D) Hai câu mang hai số $\log Z$ khác nhau
>A) Hai câu cùng prompt cũng thường dài ngắn khác nhau mà DPO vẫn đúng, vì nó dùng log-xác suất của cả câu.
>B) Tham chiếu chấm được mọi prompt, và bạn vẫn tính ra đủ bốn con số. Vấn đề là hiệu của chúng không còn bằng hiệu reward.
>C) $\beta$ là một hệ số chung cho cả bộ dữ liệu. Thứ thay đổi theo prompt là hằng số chuẩn hóa $Z(x)$.
E: $\log Z(x)$ là hằng số theo từng prompt. Hai câu cùng prompt thì cùng được cộng $\beta\log Z(x)$, và phép trừ xóa nó đi. Khác prompt thì hai hằng số nói chung khác nhau nên còn sót lại. Độ dài không liên quan: hai câu cùng prompt vẫn được phép dài ngắn khác nhau.
S: DP1.4

Q: Một nhóm chạy DPO trên một bộ dữ liệu hữu hạn rồi viết: "công thức đã được chứng minh, vậy ta có đúng policy tối ưu của reward thật". Lỗ hổng nằm ở đâu?
A) Chứng minh ấy chỉ áp dụng khi $\beta=1$
*B) Các giả định của chứng minh có thể không đúng ở đây
C) DPO cần thêm một chặng PPO thì mới tới nghiệm
D) Chứng minh ấy đòi mô hình tham chiếu phải đều
>A) Phép suy dùng $\beta>0$ bất kỳ. Ví dụ trong bài lấy $\beta=1$ chỉ để tính tay cho gọn.
>C) DPO được dựng lên để khỏi phải chạy RL. Khi đủ các giả định, khớp dữ liệu so sánh đã dẫn tới nghiệm.
>D) Tham chiếu chỉ cần dương trên các câu đang xét. Ví dụ $[0{,}8;\,0{,}2]$ trong bài nghiêng hẳn một bên mà phép suy vẫn đúng.
E: Chứng minh cần sở thích theo Bradley–Terry, dữ liệu phủ đủ, policy biểu diễn được nghiệm và tối ưu tới nơi. Một bộ dữ liệu hữu hạn cùng một mạng nơ-ron có thể hụt ở bất kỳ điều nào. Còn $\beta$ và mô hình tham chiếu thì được tự do hơn: chỉ cần $\beta>0$ và $q$ dương.
S: DP1.6
[[/]]
