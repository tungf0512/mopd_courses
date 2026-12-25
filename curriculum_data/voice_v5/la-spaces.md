@lesson la-spaces | LA1 | Không gian Tuyến tính: Basis, Rank–Nullity, Ánh xạ & Nghiệm Hệ phương trình
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.formula.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Không gian tuyến tính: ma trận tạo ra gì, làm mất gì
@short
Không gian, hạng và hệ phương trình
@lede
Một hệ có hai phương trình, ba ẩn: có nghiệm không, và bao nhiêu nghiệm? Đếm số phương trình chưa đủ để trả lời. Ta cần biết ma trận tạo ra được những hướng nào và xóa mất những hướng nào.
@studio
- Một ma trận $2\times3$ nhận đầu vào 3 chiều và trả đầu ra 2 chiều. Kể lại bốn không gian gắn với nó bằng lời: hai cái nào nằm bên đầu vào, hai cái nào nằm bên đầu ra, và mỗi cái chứa gì?
- Tự giải hệ có $A=\begin{pmatrix}1&2&0\\0&0&1\end{pmatrix}$ và $b=(3,4)$ từ đầu. Tìm hướng mà $A$ xóa mất, rồi viết toàn bộ nghiệm. Tại sao hiệu của hai nghiệm bất kỳ luôn nằm trên hướng ấy?
- Bạn của bạn nói: "Số phương trình bằng số ẩn thì hệ có đúng một nghiệm." Hãy tìm một phản ví dụ, rồi viết ra những điều cần kiểm tra trước khi kết luận: kích thước, hạng, có nghiệm không, có duy nhất không.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Nhìn kích thước của ma trận, ta biết có bao nhiêu tọa độ đi vào và đi ra. Nhưng số tọa độ không cho biết có bao nhiêu hướng thật sự hoạt động. Bài này dạy bạn phân biệt hai con số ấy, và dùng nó để biết một hệ phương trình có nghiệm hay không, có mấy nghiệm.
.learn
- Giải thích được không gian con, span, độc lập tuyến tính, cơ sở và tọa độ.
- Đọc phép nhân ma trận theo cột, theo thứ tự ghép và theo chuyển vị mà không nhầm kích thước.
- Dùng bốn không gian và định lý hạng–số chiều hạt nhân để mô tả tập nghiệm.
- Phân biệt đơn ánh, toàn ánh, khả nghịch, và biết khi nào hệ vô nghiệm.
.pre B1 về vector, ma trận và hạng; thêm toán phổ thông và ký hiệu tổng $\sum$.
.next LA2 nói về hình chiếu và least squares khi hệ vô nghiệm, LA3 về phổ của ma trận, EM1 về cách token ID chọn hàng trong bảng embedding.
[[/]]

## LA1.1 | Từ danh sách số tới không gian

Ở [B1](lesson:b-linalg) bạn đã gặp vector, ma trận và hạng. Bài này đi tiếp bằng ba câu hỏi về cùng một ma trận $A$: nó tạo ra được những đầu ra nào, nó làm mất những hướng đầu vào nào, và hệ $Ax=b$ có bao nhiêu nghiệm?

Ta làm việc với số thực và viết vector thành cột. Nếu $A$ có $m$ hàng, $n$ cột thì phép $x\mapsto Ax$ đi từ $\mathbb{R}^n$ sang $\mathbb{R}^m$. Đầu vào và đầu ra không cần có cùng số chiều.

Khái niệm đầu tiên cần có là **không gian con**: một tập chứa vector 0, và nếu bạn cộng hai phần tử hay nhân một phần tử với một số thì vẫn ở trong tập. Đường thẳng đi qua gốc tọa độ là một ví dụ. Đường $x_1+x_2=1$ thì không, vì nó không đi qua gốc. Những tập "bị dời khỏi gốc" như vậy gọi là tập affine.

Chuyện này có ngay trong mạng nơ-ron. Lớp $y=Wx+b$ với $b$ khác 0 là affine, dù thư viện vẫn gọi nó là "linear layer". Khi dùng một kết quả chỉ đúng cho phép tuyến tính, bạn hãy nhớ tách $b$ ra.

[[5 anim]]
% scene=projection id=anim-la-spaces-1
.lens Đường xám là một không gian con. Phần dư màu hồng là phần của vector mà đường này không với tới được, dù bạn chọn điểm nào trên nó.
[[/]]

[[6 conceptlab]]
% model=projection id=la-spaces-lab-1
.lens Trục ngang là không gian con cố định. Quay vector và tìm góc mà nó nằm gọn trong không gian con, rồi góc mà nó hoàn toàn nằm ngoài.
[[/]]

## LA1.2 | Thêm một vector thì có thêm hướng mới không?

Cho hai vector $a=(1,2)$ và $b=(2,4)$. Trộn chúng theo mọi tỉ lệ, bạn vẫn chỉ đi được trên một đường thẳng, vì $b=2a$. Vector thứ hai không giúp gì. Bây giờ thêm $c=(0,1)$: cả mặt phẳng mở ra, vì điểm $(u,v)$ nào cũng viết được thành $u\,a+(v-2u)\,c$.

Tập mọi tổ hợp tuyến tính của một nhóm vector gọi là **span** của nhóm đó. Nhóm vector là *độc lập* nếu không vector nào viết được từ những vector còn lại. Cách kiểm tra này dùng được cả khi không gian có hàng nghìn chiều và ta chẳng vẽ nổi hình.

Một nhóm vừa độc lập, vừa có span phủ hết không gian đang xét thì gọi là **cơ sở** (basis). Có cơ sở rồi, mỗi vector có đúng một bộ tọa độ. Lấy hai cột của $B=\begin{pmatrix}1&0\\2&1\end{pmatrix}$ làm cơ sở. Vector $x=(3,7)$ khi đó có tọa độ $c=(3,1)$, vì $3\,(1,2)+1\,(0,1)=(3,7)$, tức $Bc=x$.

Vector vẫn là một, chỉ cách ghi là đổi. Nhầm bộ số $(3,1)$ với chính vector $(3,7)$ cũng giống nhầm token ID với ý nghĩa của token, chuyện ta sẽ gặp ở EM1.

## LA1.3 | Nhân ma trận là ghép hai phép biến đổi

Muốn biết $A$ tạo ra được những đầu ra nào, câu hỏi đầu tiên của bài, ta phải xem $Ax$ được ghép từ cái gì. Cột thứ $j$ của $A$ là nơi vector đơn vị $e_j$ được đưa tới. Mà $x$ là tổng của các $x_je_j$, nên

$$Ax=\sum_j x_j\,A_{:j}$$

Nghĩa là đầu ra luôn là một cách trộn các cột của $A$, không bao giờ ra khỏi span của chúng. Bạn đã làm phép này ở mục trước: $3\,(1,2)+1\,(0,1)=(3,7)$ chính là $Bc$, với $c=(3,1)$ là công thức trộn hai cột của $B$.

Khi ghép hai phép, tích $AB$ áp dụng $B$ trước rồi tới $A$. Thứ tự ấy quan trọng. Lấy $A=\begin{pmatrix}1&0\\0&2\end{pmatrix}$ kéo giãn trục thứ hai gấp đôi, và $R=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$ xoay 90 độ. Bắt đầu từ $x=(1,0)$:

- Xoay trước, kéo sau: $Rx=(0,1)$, rồi $ARx=(0,2)$.
- Kéo trước, xoay sau: $Ax=(1,0)$ vẫn y nguyên, rồi $RAx=(0,1)$.

Kết quả khác nhau vì lúc kéo trước, vector đang nằm trên trục không bị kéo. Có khi $BA$ còn không tính được vì kích thước không khớp. Cũng đừng lẫn phép này với nhân từng phần tử, vốn là một phép khác hẳn.

Khi chuyển vị, thứ tự lật lại: $(AB)^\top=B^\top A^\top$. Quy tắc này hay gây lỗi lúc viết mã, vì các thư viện thường xếp mỗi vector thành một *hàng* của $X$. Lúc ấy phép $x\mapsto Ax$ phải viết là $XA^\top$. Gặp lỗi kích thước, hãy xác định vector đang nằm theo hàng hay theo cột, đừng chuyển vị thử cho tới khi mã chạy.

## LA1.4 | Bốn không gian của một ma trận

Giờ ta trả lời được hai câu hỏi đầu bài. Những gì $A$ tạo ra được là không gian cột $\operatorname{Col}(A)$, nằm bên đầu ra $\mathbb{R}^m$. Những gì $A$ làm mất là không gian hạt nhân (null space) $\operatorname{Null}(A)=\{x:Ax=0\}$, nằm bên đầu vào $\mathbb{R}^n$.

Làm tương tự với $A^\top$, ta có thêm hai không gian nữa: không gian hàng $\operatorname{Col}(A^\top)$ ở bên đầu vào, và hạt nhân trái $\operatorname{Null}(A^\top)$ ở bên đầu ra. Khi $m$ khác $n$, đừng cộng hay đo góc giữa một vector đầu vào và một vector đầu ra: chúng sống ở hai nơi khác nhau.

**Hạng** $r$ là số chiều của không gian cột, và cũng bằng số chiều của không gian hàng. Phần đầu vào còn lại đi đâu? Bị xóa hết. Mỗi chiều đầu vào hoặc góp vào hạng, hoặc rơi vào hạt nhân, nên $\dim\operatorname{Null}(A)=n-r$.

[[16 formula]]
% công thức (giữ nguyên): \dim\operatorname{Null}(A)+\operatorname{rank}(A)=n,\qquad \operatorname{Null}(A)=\operatorname{Col}(A^\top)^\perp
.cap Vế trái: số chiều bị xóa cộng số chiều sống sót bằng đúng số chiều đầu vào. Vế phải: những hướng bị xóa vuông góc với mọi hàng của $A$.
[[/]]

Vế phải đọc ra từ chính phép nhân: $Ax=0$ nghĩa là $x$ nhân vô hướng với từng hàng của $A$ đều bằng 0, tức vuông góc với từng hàng. Tương tự, hạt nhân trái vuông góc với không gian cột.

:::slow Thứ bị xóa trông ra sao với một ma trận thật?
Lấy lại $\begin{pmatrix}1&2\\2&4\end{pmatrix}$ ở B1.7. Hai cột $(1,2)$ và $(2,4)$ cùng nằm trên một đường thẳng, nên không gian cột là đường ấy và hạng bằng 1. Hướng bị xóa là $(-2,1)$, vì $1\cdot(-2)+2\cdot1=0$, và hàng hai cũng cho 0. Một chiều sống, một chiều mất, cộng lại đúng 2 chiều đầu vào. Còn hai hàng $(1,2)$, $(2,4)$ đều vuông góc với $(-2,1)$, đúng như vế phải nói.
:::

Đi theo một hướng trong hạt nhân, đầu ra của $A$ không nhúc nhích. Nhưng kết luận này chỉ dành cho đúng ma trận $A$ đó. Một thay đổi tham số không ảnh hưởng gì trên batch này vẫn có thể ảnh hưởng trên dữ liệu khác.

:::far Điểm thưởng cũng có một hạt nhân
Reward model, mô hình chấm điểm ở phần RLHF, học từ các cặp "câu này hay hơn câu kia", nên nó chỉ thấy hiệu của hai điểm. Cộng cùng một số vào điểm của mọi câu trả lời cho cùng một prompt thì mọi hiệu giữ nguyên. Nói theo bài này: phép lấy hiệu là một ma trận, và vector $(1,1,\dots,1)$ nằm trong hạt nhân của nó. Vì vậy dữ liệu so sánh không cho biết điểm gốc nằm ở đâu, và [HF2](lesson:hf-reward) rút ra hệ quả của chuyện đó.
:::

## LA1.5 | Giải một hệ có vô số nghiệm

Còn câu hỏi thứ ba: hệ $Ax=b$ có bao nhiêu nghiệm? Hạt nhân cho ta câu trả lời. Cho $A=\begin{pmatrix}1&2&0\\0&0&1\end{pmatrix}$ và $b=(3,4)$. Viết ra là $x_1+2x_2=3$ và $x_3=4$. Ẩn $x_2$ không bị ai ràng buộc riêng, nên đặt $x_2=t$. Toàn bộ nghiệm là

$$x=(3-2t,\ t,\ 4)$$

Hạng bằng 2, đầu vào có 3 chiều, vậy hạt nhân có 1 chiều. Nó đi theo hướng $(-2,1,0)$, đúng phần nhân với $t$ ở trên. Hai nghiệm bất kỳ luôn chênh nhau một bội của vector này. Chọn $t=0$ cho gọn cũng được, nhưng chưa có lý do gì để gọi đó là nghiệm tốt nhất.

Với hệ lớn, ta dùng khử Gauss: đổi chỗ hai hàng, nhân một hàng với số khác 0, cộng bội của hàng này vào hàng kia. Các thao tác ấy đảo ngược được nên không làm đổi tập nghiệm. Số pivot, tức số phần tử trụ sau khi khử, chính là hạng.

Đôi khi khử xong ta gặp một hàng dạng $[0,\dots,0\mid c]$ với $c$ khác 0. Hàng đó nói rằng $0=c$, nên hệ vô nghiệm. Thử $A=\begin{pmatrix}1&2\\2&4\end{pmatrix}$, $b=(1,3)$: hàng hai trừ hai lần hàng một cho $0=1$. Lúc này không có nghịch đảo nào để cứu. Ta phải đổi câu hỏi, từ "nghiệm đúng" sang "xấp xỉ tốt nhất", và đó là việc của LA2.

## LA1.6 | Có nghiệm, duy nhất nghiệm và khả nghịch là ba chuyện khác nhau

Người ta hay gộp ba câu hỏi này làm một. Tách ra thì mỗi câu có một điều kiện rõ ràng:

- **Nghiệm (nếu có) có duy nhất không?** Có, khi hạt nhân chỉ gồm vector 0. Ta nói $A$ *đơn ánh*, tương đương với hạng bằng số cột, nên cần $m\ge n$.
- **Mọi $b$ có nghiệm không?** Có, khi hạng bằng số hàng. Ta nói $A$ *toàn ánh*, nên cần $n\ge m$.
- **Có nghịch đảo hai phía không?** Chỉ khi cả hai điều trên cùng đúng, tức $A$ vuông và đủ hạng.

Hệ rộng ở mục trước là ví dụ cho trường hợp giữa: $b$ nào cũng có nghiệm, nhưng mỗi $b$ có vô số nghiệm. Ma trận cao, đủ hạng cột thì ngược lại. Nếu $b$ nằm ngoài không gian cột, hệ không có nghiệm chính xác, dù nghiệm least squares vẫn duy nhất.

Ma trận cao có thể có nghịch đảo trái, ma trận rộng có thể có nghịch đảo phải. Cả hai đều chưa phải nghịch đảo thật sự. Pseudoinverse ở LA2 cũng vậy: nó chọn ra một nghiệm theo tiêu chuẩn định trước, chứ không làm ma trận trở nên khả nghịch.

## LA1.7 | Vài công cụ đo, rồi tới lab

Các bài sau sẽ dùng vài ký hiệu đo độ lớn. Độ dài Euclid của vector là căn của tổng bình phương các tọa độ. Làm y như vậy với mọi phần tử của ma trận, ta có norm Frobenius. Tích vô hướng của hai ma trận cùng kích thước là $\operatorname{tr}(A^\top B)$.

Ở đây $\operatorname{tr}$ là vết (trace), tổng các phần tử trên đường chéo của ma trận vuông. Ta được phép xoay vòng các thừa số trong vết, $\operatorname{tr}(ABC)=\operatorname{tr}(CAB)$, miễn kích thước khớp. Đổi chỗ tùy ý thì không được. B7 sẽ dùng quy tắc này để tính gradient theo ma trận.

Lab dưới đây tính lại các ví dụ trong bài với những ma trận nhỏ. Khi gặp một ma trận mới, bạn thử tập thói quen ghi ra: đầu vào và đầu ra mấy chiều, vector xếp theo hàng hay cột, hạng bao nhiêu, hạt nhân gồm hướng nào, hệ có nghiệm không và có duy nhất không.

[[26 code]]
.title LA1 · Hạt nhân, tọa độ và thứ tự ghép
.prompt Lấy giấy tính trước: $A(-2,1,0)^\top$ bằng gì, ba nghiệm ứng với $t=-1,0,1$ là gì, và $AR$ khác $RA$ ra sao khi tác động lên $(1,0)$? Mở lời giải để so. Sau đó đổi $b$ và đoán xem hướng hạt nhân có đổi theo không.
.explain Ba nghiệm $(5,-1,4)$, $(3,0,4)$ và $(1,1,4)$ đều cho đúng đầu ra $(3,4)$, vì chúng chỉ khác nhau một bội của $(-2,1,0)$. Dòng cuối in $0=1$, dấu hiệu của hệ vô nghiệm. Mã chỉ kiểm tra lại các ví dụ, chưa phải bộ giải hệ tổng quát.
[[/]]

[[27 summary]]
.items
- Tọa độ phụ thuộc vào cơ sở, còn vector thì không. Lớp có bias là phép affine, chưa phải phép tuyến tính.
- Hạng và hạt nhân cho biết nghiệm có duy nhất không. Chỉ đếm số phương trình hay số tham số thì không đủ.
- Nghịch đảo hai phía cần ma trận vuông và đủ hạng. Khi dữ liệu xếp theo hàng, phép $Ax$ viết thành $XA^\top$.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Ma trận $A$ có kích thước $2\times3$ và hạng 2. Hạt nhân có mấy chiều, và khi $Ax=b$ có nghiệm thì nghiệm có duy nhất không?
*A) 1 chiều, và có vô số nghiệm
B) 0 chiều, và có đúng một nghiệm
C) 2 chiều, và có vô số nghiệm
D) 1 chiều, và có đúng một nghiệm
>B) Bạn đã lấy số hàng trừ hạng, $2-2=0$. Hạt nhân nằm bên đầu vào, nên phải lấy số cột trừ hạng.
>C) Hạng là số chiều sống sót, không phải số chiều bị xóa. Số chiều bị xóa là $3-2=1$.
>D) Đủ hạng hàng chỉ cho biết mọi $b$ có nghiệm. Hạt nhân có một hướng thì cộng hướng ấy vào vẫn ra nghiệm khác.
E: Lấy số cột trừ hạng: $3-2=1$. Cộng một vector trong hạt nhân vào nghiệm thì đầu ra không đổi, nên có vô số nghiệm. Ai ra 0 chiều là đã trừ số hàng thay vì số cột.
S: LA1.4

Q: Lấy $(1,2)$ và $(0,1)$ làm cơ sở. Vector $(3,7)$ có tọa độ nào?
A) $(3,7)$
*B) $(3,1)$
C) $(1,3)$
D) $(3,13)$
>A) Đó là tọa độ theo cơ sở thông thường. Theo cơ sở mới, bạn cần $c$ sao cho $c_1(1,2)+c_2(0,1)=(3,7)$.
>C) Bạn tìm đúng hai hệ số nhưng đặt ngược thứ tự. Hệ số của $(1,2)$ là 3, của $(0,1)$ là 1.
>D) Bạn đã nhân $B$ với $(3,7)$. Tọa độ là nghiệm của $Bc=x$, tức phải giải hệ chứ không nhân.
E: $3\,(1,2)+1\,(0,1)=(3,7)$, nên tọa độ là $(3,1)$. Bộ số $(3,7)$ là tọa độ theo cơ sở thông thường, cùng một vector nhưng cách ghi khác.
S: LA1.2

Q: Tập các điểm thỏa $x_1+x_2=1$ trong mặt phẳng là gì?
A) Một không gian con một chiều của $\mathbb{R}^2$
B) Hạt nhân của ma trận hàng $(1\ \ 1)$
*C) Một tập affine không đi qua gốc
D) Span của hai điểm $(1,0)$ và $(0,1)$
>A) Không gian con phải chứa vector 0, mà $0+0\ne1$. Đường này là một đường thẳng, nhưng bị dời khỏi gốc.
>B) Hạt nhân của $(1\ \ 1)$ là $x_1+x_2=0$, đường song song đi qua gốc. Vế phải bằng 1 làm nó dời đi.
>D) Span của $(1,0)$ và $(0,1)$ là cả mặt phẳng. Đường nối hai điểm chỉ là các tổ hợp có hệ số cộng lại bằng 1.
E: Tập này không chứa vector 0, và nhân đôi một điểm trong tập thì ra ngoài tập. Hạt nhân của $(1\ \ 1)$ là đường $x_1+x_2=0$, song song với nó và đi qua gốc.
S: LA1.1

Q: $A$ là ma trận cao có hạng bằng số cột, còn $b$ nằm ngoài $\operatorname{Col}(A)$. Điều nào đúng?
A) $x=A^{-1}b$ dùng được vì $A$ đủ hạng cột
B) Hệ có đúng một nghiệm chính xác vì $A$ đơn ánh
C) Least squares có vô số nghiệm vì hệ vô nghiệm
*D) Không có nghiệm đúng, least squares duy nhất
>A) Ma trận cao không vuông nên không có nghịch đảo hai phía. Đủ hạng cột chỉ cho nghịch đảo trái.
>B) Đơn ánh nghĩa là nếu có nghiệm thì nghiệm duy nhất. Nhưng $b$ nằm ngoài không gian cột, nên không có nghiệm nào.
>C) Số nghiệm least squares tùy vào hạt nhân. Hạng bằng số cột thì hạt nhân chỉ có vector 0, nên nghiệm duy nhất.
E: Khớp chính xác được hay không tùy vào vị trí của $b$. Hệ số có duy nhất hay không tùy vào hạt nhân. Đó là hai câu hỏi tách biệt, và ở đây câu đầu trả lời không, câu sau trả lời có.
S: LA1.6
[[/]]
