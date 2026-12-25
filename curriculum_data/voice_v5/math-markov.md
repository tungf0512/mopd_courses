@lesson math-markov | M3 | Markov Chains: Stationary Distribution & Hitting Time
@sig meaning.p.h3.mathdeep.viz.anim.conceptlab.h3.p.analogy.key.code.h3.p.code.h3.ul.summary.reflist.h3.p.p.p.p.p.quiz
@title
Chuỗi Markov: phân phối dừng và thời gian chạm đích
@short
Chuỗi Markov
@lede
Hãy hình dung một người đi dạo hay quên: bước kế tiếp chỉ phụ thuộc vào chỗ đang đứng, không phụ thuộc đường đã đi. Về lâu dài người ấy hay ở đâu nhất? Trung bình bao lâu thì tới được một nơi cho trước? Hai câu hỏi này có lời giải gọn gàng, và bạn sẽ gặp lại chúng trong RL.
@studio
- Giải thích cho một bạn mới học vì sao một chuỗi có thể có phân phối dừng mà vẫn không bao giờ hội tụ về nó. Dùng chuỗi hai trạng thái luân phiên làm ví dụ.
- Tự lập và giải hệ phương trình thời gian chạm đích cho đường thẳng ba trạng thái. Sau đó cho biết số 1 trong mỗi phương trình từ đâu ra, và vì sao trị riêng lớn thứ hai lại chi phối tốc độ hội tụ.
- Chọn một MDP nhỏ và cố định một policy để nó thành chuỗi Markov. Dự đoán trạng thái nào được ghé nhiều nhất, rồi nghĩ ra một phép mô phỏng có thể chứng tỏ bạn đoán sai.
@body

[[0 meaning]]
.why Chuỗi Markov mô tả những hệ chỉ nhớ hiện tại. Nó là nền của MDP trong RL (bài R1.5), của PageRank và của MCMC. Ngay cả việc LLM sinh văn bản cũng là một chuỗi Markov, nếu coi trạng thái là toàn bộ phần chữ đã viết. Bài này cho bạn công cụ để trả lời hai câu: chuỗi đi về đâu, và mất bao lâu.
.learn
- Tính phân phối dừng bằng vector riêng rồi kiểm chứng bằng cách lặp.
- Hiểu vì sao trị riêng lớn thứ hai quyết định tốc độ hội tụ.
- Nhìn LLM, MDP và MCMC trong cùng một khung Markov.
- Nhận ra khi nào chuỗi có nhiều phân phối dừng hoặc không hội tụ.
.pre F1 (xác suất, kỳ vọng), B1 (trị riêng, vector riêng).
.next M4 (con bạc phá sản khi trò chơi không công bằng), R1.5 (thêm hành động vào chuỗi Markov thì được MDP), R2 (Bellman, cũng là nhìn một bước), R16 (reward trung bình theo phân phối dừng).
[[/]]

Ta viết ý "chỉ nhớ hiện tại" thành ký hiệu. Một **chuỗi Markov** $X_0,X_1,X_2,\ldots$ trên tập trạng thái $S$ thỏa $P(X_{t+1}=j\mid X_t=i, X_{t-1},\ldots)=P(X_{t+1}=j\mid X_t=i)$: biết thêm quá khứ cũng không đoán tương lai tốt hơn. Nếu số trạng thái hữu hạn và luật chuyển không đổi theo thời gian, mọi thứ cần biết nằm gọn trong **ma trận chuyển** $P$, với $P_{ij}=P(X_{t+1}=j\mid X_t=i)$. Hàng $i$ cho biết từ trạng thái $i$ sẽ đi đâu với xác suất bao nhiêu, nên mỗi hàng cộng lại bằng 1.

## M3.1 | Đi mãi thì hay ở đâu nhất?

Thả một nghìn người đi dạo vào cùng một chỗ rồi để họ đi theo ma trận $P$. Vài bước đầu, vị trí của họ còn phụ thuộc nơi xuất phát. Đi đủ lâu, tỉ lệ người ở mỗi trạng thái thường không đổi nữa, dù từng người vẫn di chuyển. Tỉ lệ ổn định đó gọi là phân phối dừng (stationary distribution), ký hiệu $\pi$.

[[3 mathdeep]]
% công thức (giữ nguyên): \pi = \pi P,\qquad \mathbb{E}[\text{thời gian quay lại trạng thái } i] = \dfrac{1}{\pi_i}
.name $\pi=\pi P$: điểm cân bằng của chuỗi
.read
- \pi=\pi P :: Nếu vị trí hiện tại phân bố theo $\pi$ thì sau một bước nó vẫn phân bố theo $\pi$. Từng người đi dạo vẫn di chuyển, nhưng tỉ lệ người ở mỗi nơi không đổi.
- 1/\pi_i :: Số bước trung bình để rời $i$ rồi quay lại $i$. Nơi nào hay được ghé thì ít phải chờ.
.whole Trên tập trạng thái hữu hạn, nếu từ trạng thái nào cũng đi tới được mọi trạng thái khác (irreducible) và chuỗi không bị nhịp tuần hoàn (aperiodic), thì $\pi$ tồn tại duy nhất và phân phối ở bước $t$ tiến về $\pi$, bất kể bạn xuất phát từ đâu.
.intuition Vì sao là $1/\pi_i$? Giả sử về lâu dài chuỗi ở trạng thái $i$ đúng một phần tư thời gian. Vậy trung bình cứ bốn bước nó ghé một lần, và khoảng cách giữa hai lần ghé là $1/\pi_i=4$.
.origin Mỗi điều kiện lo một việc. Chỉ cần $P$ là ma trận chuyển hữu hạn thì trị riêng 1 đã bảo đảm có ít nhất một phân phối dừng, nhưng có thể có nhiều. Thêm irreducible thì $\pi$ là duy nhất và mọi $\pi_i>0$. Thêm aperiodic thì $\pi_0P^t\to\pi$. Công thức $1/\pi_i$ dùng cho chuỗi irreducible và positive recurrent, tức chuỗi quay lại mỗi trạng thái sau thời gian trung bình hữu hạn; chuỗi hữu hạn irreducible luôn như vậy.
[[/]]

[[4 viz]]
% id=mcconverge
[[/]]

[[5 anim]]
% scene=mcmc id=anim-math-markov-1
.lens Cứ đi giữa ba trạng thái và đếm số lần ghé, kể cả những bước đứng yên. Tỉ lệ đếm được tiến dần về phân phối dừng.
[[/]]

[[6 conceptlab]]
% model=average_reward id=math-markov-lab-1
.lens Đổi xác suất chuyển của một chuỗi chạy mãi không dừng. Hãy tự tính tỉ lệ thời gian ở mỗi trạng thái trước, rồi mới tính reward trung bình mỗi bước.
[[/]]

## M3.2 | Chỉ nhìn một bước rồi để phương trình lo phần còn lại

Phân phối dừng nói về chuyện lâu dài. Câu hỏi thứ hai ở đầu bài thì khác: đi bao lâu mới tới một nơi cho trước? Có vô số đường đi, dài ngắn khác nhau, nên cộng từng đường là việc vô vọng. First-step analysis (phân tích bước đầu tiên) tránh chuyện đó: ta chỉ xét *một* bước. Sau bước ấy, người đi dạo đang ở một trạng thái mới, và vì chuỗi không nhớ quá khứ nên câu hỏi còn lại y hệt câu hỏi ban đầu, chỉ khác điểm xuất phát.

Gọi $h_i$ là thời gian trung bình để tới đích khi xuất phát từ $i$ (hitting time), hoặc $q_i$ là xác suất kết thúc ở một đích cho trước (absorption probability). Ta viết giá trị tại $i$ theo giá trị tại các trạng thái kế tiếp, thêm giá trị đã biết ở biên, rồi giải hệ phương trình. Trò chơi dưới đây tính $q_i$; mục M3.5 tính tay một ví dụ cho $h_i$.

:::analogy Con bạc phá sản (gambler's ruin)
Bạn có $a$ đồng, mỗi ván thắng hoặc thua 1 đồng với cơ hội ngang nhau, và dừng khi hết tiền ($0$) hoặc đủ $N$ đồng. Gọi $q_i$ là xác suất đủ $N$ đồng khi đang có $i$ đồng. Sau một ván, bạn có $i-1$ hoặc $i+1$ đồng, nên $q_i=\tfrac12 q_{i-1}+\tfrac12 q_{i+1}$, với $q_0=0$ và $q_N=1$.

Phương trình nói rằng mỗi giá trị là trung bình của hai giá trị bên cạnh, tức bước tăng từ $q_{i-1}$ lên $q_i$ bằng bước tăng từ $q_i$ lên $q_{i+1}$. Bước nào cũng bằng nhau thì các $q_i$ nằm trên một đường thẳng, đi từ 0 tới 1 trong $N$ bước: $q_i=i/N$. Nếu trò chơi không công bằng, đường thẳng ấy cong thành một hàm mũ theo tỉ số $(1-p)/p$. Bài M4 sẽ cho thấy độ cong đó khắc nghiệt thế nào.
:::

:::key Dùng đối xứng cho đúng
Với bước đi ngẫu nhiên trên đồ thị hữu hạn liên thông, mỗi lần chọn đều một cạnh kề, ta có $\pi_i=\deg(i)/(2|E|)$. Nếu mọi đỉnh trong $n$ đỉnh có cùng bậc thì $\pi_i=1/n$, và thời gian trung bình để quay lại $i$ là $n$.

Từ đó suy ra được thời gian đi từ hàng xóm tới $i$. Một vòng quay lại gồm một bước rời $i$ cộng với đoạn đường từ hàng xóm $j$ về $i$, nên $n=1+\sum_j P_{ij}H_{j\to i}$. *Nếu* mọi hàng xóm có cùng thời gian $h$ thì $n=1+h$, tức $h=n-1$. Không có hệ số nhân nào trước $h$, vì các xác suất chuyển cộng lại bằng 1. Chữ "nếu" ở đây phải được chứng minh, chẳng hạn cho chu trình hay đồ thị đầy đủ. Nhìn hình thấy cân đối thì chưa đủ.
:::

[[11 code]]
.title Tìm phân phối dừng và mô phỏng con bạc
.prompt Phần một: bắt đầu từ một phân phối bất kỳ trên 3 trạng thái, nhân với $P$ thật nhiều lần (power iteration) rồi kiểm tra $\pi P=\pi$. Phần hai: mô phỏng trò chơi công bằng với $N=10$ và so tỉ lệ thắng với $a/N$. Trước khi chạy, hãy viết ra ba tỉ lệ bạn chờ đợi cho $a=3$, $5$, $7$.
.explain Phép lặp dừng lại ở một $\pi$ thỏa $\pi P=\pi$. Tỉ lệ thắng mô phỏng bám sát $a/N$, đúng như đường thẳng mà first-step analysis cho ra mà không cần mô phỏng ván nào.
[[/]]

## M3.3 | Hội tụ nhanh hay chậm: hỏi trị riêng thứ hai

Biết chuỗi sẽ về $\pi$ vẫn chưa đủ, vì "về sau 20 bước" và "về sau một triệu bước" khác nhau rất xa. Để đo tốc độ, ta nhìn phương trình $\pi P=\pi$ bằng con mắt đại số. B1 gọi $v$ là vector riêng khi $Av=\lambda v$: đi qua ma trận mà vẫn nằm trên đường thẳng cũ. Ở đây vector đứng bên trái ma trận, nên ta nói $\pi$ là vector riêng *trái* của $P$, ứng với trị riêng 1.

Phân phối ban đầu có thể tách thành phần $\pi$ cộng với các thành phần khác. Mỗi lần nhân với $P$, phần $\pi$ đứng yên, còn mỗi thành phần khác bị nhân với trị riêng của nó. Thành phần co chậm nhất ứng với trị riêng có môđun lớn thứ hai, ký hiệu $\lambda_2$, và nó quyết định tốc độ về lâu dài. Khoảng cách $1-|\lambda_2|$ gọi là khoảng cách phổ: càng lớn thì chuỗi quên điểm xuất phát càng nhanh.

:::slow Xem một thành phần co lại bằng mắt
Hai trạng thái, mỗi bước ở lại với xác suất $0{,}9$ và sang bên kia với xác suất $0{,}1$. Phân phối dừng là $(0{,}5;\,0{,}5)$. Bắt đầu ở trạng thái đầu, tức $(1;\,0)$, lệch khỏi phân phối dừng một lượng $(0{,}5;\,-0{,}5)$. Sau một bước ta có $(0{,}9;\,0{,}1)$, lệch $0{,}4$. Sau hai bước là $(0{,}82;\,0{,}18)$, lệch $0{,}32$. Mỗi bước độ lệch nhân với $0{,}8$, và $0{,}8$ chính là trị riêng thứ hai của ma trận này.
:::

Bức tranh này đúng cho chuỗi hữu hạn, irreducible, aperiodic và chéo hóa được. Khi $P$ không chéo hóa được, sai số có thể mang thêm một thừa số đa thức theo $t$, nên đừng viết "sai số bằng hằng số nhân $|\lambda_2|^t$" cho mọi chuỗi. Với chuỗi thuận nghịch (reversible) thì có các cận rõ ràng theo khoảng cách phổ, với hằng số phụ thuộc $\pi$.

[[14 code]]
.title Đo khoảng cách tới phân phối dừng sau mỗi chặng
.prompt Với một chuỗi 3 trạng thái, tìm phân phối dừng bằng vector riêng. Sau đó xuất phát từ trạng thái 0 và đo khoảng cách total variation tới $\pi$ (một nửa tổng các chênh lệch tuyệt đối) sau 1, 5, 20, 50, 100 bước. Nếu biết $|\lambda_2|\approx0{,}83$, bạn đoán sau 20 bước còn lại bao nhiêu?
.explain Phân phối dừng là $(0{,}446;\,0{,}339;\,0{,}214)$. Khoảng cách giảm từ $0{,}45$ sau 1 bước xuống $0{,}21$ sau 5 bước, $0{,}013$ sau 20 bước, và gần 0 sau 50 bước. Mỗi bước sai số co lại khoảng $0{,}83$ lần. Chuỗi này trộn khá chậm vì các trạng thái đều "dính": xác suất ở lại chỗ cũ là $0{,}8$ tới $0{,}9$.
[[/]]

## M3.4 | Ba thứ quen thuộc, một khung chung

Khi đã quen với chuỗi Markov, bạn sẽ nhận ra nó ở nhiều nơi trong khóa học, dưới những cái tên khác nhau.

- **LLM sinh văn bản.** Token kế tiếp phụ thuộc cả đoạn chữ phía trước, nghe như trái với tính Markov. Nhưng nếu gọi trạng thái là *toàn bộ* đoạn chữ ấy thì mọi thứ cần nhớ đã nằm trong trạng thái, và ta có một chuỗi Markov trên một tập trạng thái khổng lồ. Bài R1.5 nhìn LLM như MDP theo đúng cách này.
- **MDP trong RL.** Cố định một policy chỉ phụ thuộc trạng thái và không đổi theo thời gian, MDP trở thành một chuỗi Markov. Cẩn thận với từ "phân phối trạng thái": phân phối ở bước $t$, tần suất ghé có chiết khấu, tần suất ghé theo episode và phân phối dừng là bốn thứ khác nhau, chỉ trùng nhau trong vài trường hợp đặc biệt. Nhiều bài toán RL chia theo episode không hề dùng tới phân phối dừng.
- **MCMC.** Muốn lấy mẫu từ một phân phối khó, người ta làm ngược lại: dựng một chuỗi có phân phối dừng đúng bằng phân phối đó, rồi cho chạy đủ lâu. "Đủ lâu" là bao nhiêu thì tốc độ hội tụ ở M3.3 trả lời.

Dùng khung này, đừng mặc định chuỗi nào cũng hội tụ. Nếu các trạng thái chia thành những nhóm khép kín tách rời, có thể có nhiều phân phối dừng. Nếu chuỗi luân phiên tuần hoàn giữa các nhóm, nó có thể không bao giờ ổn định về phân phối dừng.

[[17 summary]]
.items
- Phân phối dừng là vector riêng trái của $P$ ứng với trị riêng 1. Tốc độ hội tụ do $|\lambda_2|$ chi phối: khoảng cách phổ càng lớn thì càng nhanh.
- LLM sinh token, MDP với policy cố định và MCMC đều mô tả được bằng chuỗi Markov.
- Chuỗi có nhiều nhóm tách rời hoặc chạy tuần hoàn có thể không hội tụ về một phân phối dừng duy nhất.
[[/]]

[[18 reflist]]
[[/]]

## M3.5 | Tính thời gian chạm đích bằng tay

Trước khi tính, ta gỡ một chỗ hay nhầm. *Thời gian chạm* tập đích $A$ cho phép tính cả thời điểm 0, nên nếu đang đứng sẵn trong $A$ thì nó bằng 0. *Thời gian quay lại* $i$ thì đòi phải đi ít nhất một bước, và nếu trạng thái có vòng tự lặp thì ở lại sau một bước cũng được tính là quay lại. Cùng một trạng thái có thể có thời gian chạm bằng 0 mà thời gian quay lại trung bình vẫn dương. Công thức $1/\pi_i$ nói về thời gian quay lại, không nói về lần đầu tới $i$ từ nơi khác.

Giờ lấy ba trạng thái $0,1,2$ trên một đường thẳng, đích là 2. Từ 0 luôn sang 1. Từ 1 đi về 0 hoặc sang 2, mỗi bên một nửa. Ở đích thì $h_2=0$. Viết một bước cho mỗi trạng thái còn lại:

$$h_0=1+h_1,\qquad h_1=1+\tfrac12h_0+\tfrac12h_2$$

Thay phương trình đầu vào phương trình sau: $h_1=1+\tfrac12(1+h_1)=1{,}5+0{,}5\,h_1$, nên $h_1=3$ và $h_0=4$ bước. Số 1 trong mỗi phương trình là bước vừa đi. Quên nó thì hệ cho nghiệm toàn số 0, như thể tới đích mà chẳng cần bước nào.

:::far Thời gian chờ là một value function
Đặt phần thưởng 1 cho mỗi bước chưa tới đích, không chiết khấu, và cho đích giá trị 0. Tổng phần thưởng khi ấy đúng bằng số bước, nên $h_i$ là value của trạng thái $i$, và hệ phương trình vừa giải là phương trình Bellman mà [R2](lesson:rl-value) sẽ dựng. Trong bài điều khiển, người ta đổi phần thưởng thành $-1$ để policy muốn tới đích sớm. Bạn thử nghĩ: hệ số chiết khấu $\gamma<1$ cứu được gì khi chuỗi có thể không bao giờ tới đích?
:::

Không phải hệ nào cũng có nghiệm hữu hạn. Nếu từ một trạng thái có khả năng rơi vào một nhóm khép kín không chứa đích, thời gian trung bình là vô hạn. Vì vậy hãy kiểm tra xem có chắc tới được đích không trước khi gọi bộ giải tuyến tính. Chuyện hội tụ cũng cần kiểm tra tương tự: chuỗi hai trạng thái luân phiên $0\to1\to0$ có phân phối dừng duy nhất $(1/2,1/2)$, nhưng xuất phát từ 0 thì phân phối ở bước $t$ cứ nhảy qua nhảy lại mãi, và power iteration không bao giờ ổn định.

Bạn thử chữa chuỗi luân phiên đó bằng cách cho mỗi trạng thái xác suất $1/2$ ở lại chỗ cũ. Viết ma trận mới, nhân thử một bước từ một phân phối bất kỳ, rồi giải thích vì sao nhịp tuần hoàn biến mất. Khi áp sang LLM thì phải dè dặt hơn: đoạn chữ cứ dài thêm nên chuỗi không bao giờ quay lại trạng thái cũ, và định lý về phân phối dừng cho chuỗi hữu hạn không áp thẳng vào được. Ở đó khung Markov chỉ giúp ta viết bước tiếp theo cho gọn.

Nếu muốn học kỹ hơn, cuốn [Markov Chains and Mixing Times](https://pages.uoregon.edu/dlevin/MARKOV/) có trên trang của tác giả. Các phép tính trong mục này thì bạn tự kiểm được bằng giấy bút.

[[25 quiz]]
.qs
Q: Điều gì quyết định một chuỗi Markov về phân phối dừng nhanh hay chậm?
A) Số trạng thái của chuỗi
*B) Môđun của trị riêng lớn thứ hai, $|\lambda_2|$
C) Trị riêng bằng 1
D) Tổng các phần tử của $P$
E: Mỗi lần nhân với $P$, các thành phần ngoài $\pi$ co lại theo $|\lambda_i|$, và thành phần co chậm nhất ứng với $\lambda_2$. Khoảng cách phổ $1-|\lambda_2|$ càng lớn thì hội tụ càng nhanh. Trị riêng 1 thì chuỗi nào cũng có.

Q: Về mặt đại số tuyến tính, phân phối dừng $\pi$ của ma trận chuyển $P$ là gì?
A) Vector riêng phải ứng với trị riêng 0
*B) Vector riêng trái ứng với trị riêng 1
C) Hàng đầu tiên của $P$
D) Nghịch đảo của $P$
E: Phương trình $\pi P=\pi$ nói đúng điều đó: $\pi$ đứng bên trái và không đổi khi nhân. Sau khi tìm được vector riêng, ta chuẩn hóa để các phần tử cộng lại bằng 1.

Q: Nói bằng lời, $\pi=\pi P$ nghĩa là gì?
A) Chuỗi đứng yên tại một trạng thái
*B) Đi thêm một bước thì tỉ lệ ở mỗi trạng thái vẫn như cũ
C) Mọi trạng thái được ghé nhiều như nhau
D) Chuỗi chỉ có đúng hai trạng thái
E: Từng bước đi vẫn diễn ra, chỉ có phân phối là không đổi. $\pi$ cũng không nhất thiết đều: trong bài, ba trạng thái có tỉ lệ $0{,}446$; $0{,}339$; $0{,}214$.

Q: First-step analysis hoạt động theo nguyên tắc nào?
A) Bỏ qua bước đầu tiên vì nó không ảnh hưởng lâu dài
*B) Viết giá trị tại $i$ theo giá trị tại các trạng thái kế tiếp, rồi giải hệ phương trình
C) Mô phỏng thật nhiều đường đi rồi lấy trung bình
D) Chỉ xét những chuỗi không có trạng thái biên
E: Vì chuỗi không nhớ quá khứ, sau một bước ta lại gặp đúng câu hỏi cũ ở một điểm xuất phát mới. Các giá trị ở biên giúp hệ phương trình có lời giải.

Q: Trong trò chơi công bằng, bạn có $a$ đồng và muốn đạt $N$ đồng trước khi hết tiền. Xác suất thành công là bao nhiêu?
*A) $a/N$
B) Luôn là $1/2$
C) $(N-a)/N$
D) $a^2/N^2$
E: Mỗi $q_i$ là trung bình của hai giá trị kề nó, với $q_0=0$ và $q_N=1$, nên các giá trị nằm trên một đường thẳng. Còn $(N-a)/N$ là xác suất phá sản.
[[/]]
