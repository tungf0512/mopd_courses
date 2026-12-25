@lesson nm-backward | NM2 | Backward của Normalization: LayerNorm, RMSNorm, BatchNorm & Affine Paths
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.formula.p.p.summary.reflist.quiz
@title
Gradient đi qua lớp chuẩn hóa như thế nào?
@short
Gradient qua lớp chuẩn hóa
@lede
Lớp chuẩn hóa chỉ trừ một số rồi chia cho một số. Nhưng hai số ấy lại được tính từ chính đầu vào, nên khi đi ngược, gradient có thêm hai lối đi mà ta rất dễ quên. Quên chúng, bạn sẽ có một gradient trông hợp lý và sai.
@studio
- Giải thích cho một người bạn: nếu coi trung bình và độ lệch chuẩn là hằng số thì lượt đi không đổi, vậy vì sao lượt về lại khác?
- Tự suy lượt về của LayerNorm và RMSNorm. Tính với $x=(1,3)$ khi $\varepsilon=0$ và $\varepsilon=3$, rồi tính gradient của $\gamma$ và $\beta$.
- Lấy một lớp chuẩn hóa tự viết và ghi rõ: trục và số phần tử được gộp, mẫu số của phương sai, $\varepsilon$, $\gamma,\beta$ dùng chung ở trục nào, thống kê được tính tại chỗ hay lấy từ buffer.
@body

[[0 meaning]]
.why Hiếm khi bạn phải tự viết backward cho LayerNorm. Nhưng suy ra nó một lần sẽ cho bạn thấy lớp này lọc gradient ra sao: nó xóa hẳn vài hướng. Biết hướng nào bị xóa, bạn hiểu vì sao có lúc gradient bằng $0$ dù mọi thứ vẫn ổn, và có ngay hai phép kiểm nhanh để bắt lỗi.
.learn
- Suy lượt về của LayerNorm và RMSNorm từ vi phân, từng bước một.
- Tính tay ví dụ hai đặc trưng với $\varepsilon=0$ và $\varepsilon=3$, thêm hai trường hợp đặc biệt: đầu vào hằng và nhóm chỉ có một phần tử.
- Tính gradient của $\gamma$ và $\beta$, và cộng chúng qua đúng trục.
- Phân biệt lượt về của BatchNorm khi train với khi eval.
.pre NM1 về trục và thống kê; BP1 và BP2 về VJP; B7 về Jacobian.
.next NM3 nối độ lớn của trọng số với bước học; TF3 về vị trí đặt lớp chuẩn hóa; OP2 về weight decay.
[[/]]

## NM2.1 | Hai con số không đứng yên

NM1 hỏi những con số nào được tính chung ở lượt đi. Câu hỏi ấy có bản sao ở lượt về: nhích một con số thì những đầu ra nào động đậy? Nếu chia mọi tọa độ cho một hằng số thì lượt về chỉ là chia gradient cho đúng số đó. Lớp chuẩn hóa trông y như vậy, và đây là chỗ dễ sai. Nhích một tọa độ của $x$ thì trung bình đổi, độ lệch chuẩn đổi, kéo theo *mọi* tọa độ đầu ra cùng đổi. Lượt về phải kể đủ các ảnh hưởng ấy. Trường hợp duy nhất được coi là hằng số là khi thống kê lấy từ buffer có sẵn, như BatchNorm lúc eval.

Ta xét một nhóm $D$ tọa độ, viết $x$ thành vector cột, $\varepsilon$ cố định. Gọi $\mu$ là trung bình của $x$, rồi đặt lần lượt $c=x-\mu$, $r=\sqrt{\operatorname{mean}(c^2)+\varepsilon}$, $z=c/r$ và $y=\gamma\odot z+\beta$. Gradient đi vào từ phía sau là $g=\partial L/\partial y$. Việc đầu tiên khi đi ngược là qua phép nhân với $\gamma$, cho $q=g\odot\gamma$. Từ đây ta chỉ cần lo phần lõi: có $q$ ở $z$, tìm gradient ở $x$.

[[4 anim]]
% scene=norm id=anim-nm-backward-1
.lens Hai phép xóa trong hình là lý do gradient có tổng bằng $0$ và vuông góc với $x$.
[[/]]

[[5 conceptlab]]
% model=normalization id=nm-backward-lab-1
.lens Kéo $\varepsilon$ từ rất nhỏ tới rất lớn trong khi giữ phương sai. Khi nào lớp này gần như không chuẩn hóa gì nữa?
[[/]]

## NM2.2 | Suy công thức: thêm hai số hạng sửa

Nhích $x$ một lượng $dx$. Trung bình đổi $\operatorname{mean}(dx)$, nên $dc=dx-\operatorname{mean}(dx)$. Mẫu số thì theo $r^2=\operatorname{mean}(c^2)+\varepsilon$: lấy vi phân hai vế được $2r\,dr=2\operatorname{mean}(c\odot dc)$, nên $dr=\operatorname{mean}(c\odot dx)/r$. Ta dùng được $dx$ thay cho $dc$ vì $c$ có trung bình $0$.

Quy tắc đạo hàm của thương cho $dz=dc/r-c\,dr/r^2$. Thay vào $dL=q^\top dz$, giống cách làm ở BP2.1, rồi gom những gì đứng cạnh $dx$. Phần thứ nhất, $q^\top dc/r$, cho $(q-\operatorname{mean}(q)\mathbf1)/r$. Phần thứ hai, $q^\top c\,dr/r^2$, nhờ $c=rz$ mà gọn lại thành $\operatorname{mean}(q\odot z)\,z^\top dx/r$. Lấy phần thứ nhất trừ phần thứ hai:

[[8 formula]]
% công thức (giữ nguyên): \overline x=\frac{q-\operatorname{mean}(q)\mathbf1-z\operatorname{mean}(q\odot z)}r,\qquad q=g\odot\gamma
.cap Lấy $q$, bớt trung bình của nó, bớt phần nằm dọc theo $z$, rồi chia cho $r$.
[[/]]

Mỗi số hạng có một câu chuyện. Phần $\operatorname{mean}(q)$ đến từ đường đi qua $\mu$: cộng cùng một số vào cả $x$ không đổi đầu ra, nên gradient không được đẩy theo hướng ấy. Phần có $z$ đến từ đường đi qua $r$: phóng to $x$ gần như không đổi đầu ra, nên hướng phóng to cũng bị bớt đi.

:::slow Đầu ra không đổi thì liên quan gì tới tổng gradient?
Cho $x$ có ba tọa độ và gradient về $x$ là $(\overline x_1,\overline x_2,\overline x_3)$. Cộng $0{,}01$ vào cả ba tọa độ thì loss đổi khoảng $0{,}01$ nhân với tổng $\overline x_1+\overline x_2+\overline x_3$. Nhưng lớp chuẩn hóa trừ trung bình đi nên đầu ra y nguyên, loss đổi đúng $0$. Vậy tổng ấy phải bằng $0$. Với hướng phóng to, thay cú nhích đều bằng $0{,}01x$; khi $\varepsilon=0$, bạn sẽ nhận được tích vô hướng của gradient với $x$ bằng $0$.
:::

Nếu bạn `detach` cả $\mu$ lẫn $r$, chỉ còn lại $q/r$. Lượt đi vẫn cho đúng những con số cũ, nhưng đây là gradient của một hàm khác, đúng kiểu lỗi mà BP1 và BP3 đã cảnh báo. Cũng để ý rằng công thức dùng phương sai chia cho $D$. Nếu code của bạn chia cho $D-1$ thì phải suy lại.

## NM2.3 | Hai tọa độ, và gradient biến mất

Lấy $x=(1,3)$, $\gamma=(1,1)$, $\varepsilon=0$. Ta có $\mu=2$, $r=1$, $z=(-1,1)$. Cho $g=(1,0)$ đi vào thì $\operatorname{mean}(q)=1/2$, $\operatorname{mean}(q\odot z)=-1/2$. Tọa độ đầu: $1-1/2-(-1)(-1/2)=0$. Tọa độ sau: $0-1/2-(1)(-1/2)=0$. Gradient bằng $0$ hoàn toàn! Nghĩ lại thì phải thế: với hai số khác nhau, sau khi trừ trung bình và chia độ lệch chuẩn, kết quả luôn là $(-1,1)$ chừng nào số thứ hai còn lớn hơn. Đầu ra không nhúc nhích thì gradient bằng $0$.

Bây giờ cho $\varepsilon=3$. Mẫu số thành $r=\sqrt{1+3}=2$, nên $z=(-1/2,\,1/2)$ và $\operatorname{mean}(q\odot z)=-1/4$. Tọa độ đầu là $(1-1/2-1/8)/2=3/16$, tọa độ sau là $-3/16$. Gradient đã khác $0$. Vậy $\varepsilon$ đổi chính hàm mà bạn đang lấy đạo hàm, ngoài việc giữ cho phép chia không gặp số $0$. Khi so gradient với sai phân hữu hạn hay với bản cài đặt khác, $\varepsilon$ phải giống hệt nhau.

Hai trường hợp đặc biệt cũng đáng thử. Nếu mọi tọa độ bằng nhau, thì $z=0$, $r=\sqrt\varepsilon$ và gradient là $(q-\operatorname{mean}(q))/\sqrt\varepsilon$. Với $\varepsilon$ nhỏ xíu, phép chia này phóng gradient lên rất lớn. Còn nếu nhóm chỉ có một phần tử và $\varepsilon>0$, trừ trung bình xong luôn ra $0$, đầu ra chỉ còn $\beta$ và gradient về $x$ cũng bằng $0$. Lớp ấy chạy rất ổn định mà chẳng mang thông tin gì.

Gradient về $x$ bằng $0$ cũng chưa có nghĩa là lớp ngừng học. Với $\varepsilon=3$ và $g=(1,0)$, gradient của $\gamma$ là $g\odot z=(-1/2,\,0)$, của $\beta$ là $(1,0)$. Hai tham số này có đường riêng, dù đường về $x$ có bị xóa hay không.

## NM2.4 | RMSNorm: bớt được một số hạng

Mỗi số hạng sửa ứng với một phép tính ở lượt đi, nên bỏ một phép thì bớt được một số hạng. RMSNorm không trừ trung bình, nên lượt về không có phần $\operatorname{mean}(q)$. Nó vẫn chia cho một số tính từ chính $x$, nên phần có $z$ vẫn còn. Đặt $\rho$ là mẫu số mới, giờ $z=x/\rho$:

[[17 formula]]
% công thức (giữ nguyên): \overline x_{\rm RMS}=\frac{q-z\operatorname{mean}(q\odot z)}\rho,\qquad \rho=\sqrt{\operatorname{mean}(x^2)+\varepsilon}
.cap Giống công thức trên, bỏ đi số hạng trung bình. Bạn chỉ cần vài phép tính trên vector, không phải dựng ma trận $D\times D$ như ở TF3.
[[/]]

Dùng lại $x=(1,3)$, $\varepsilon=0$, $\gamma=1$, $g=(1,0)$. Ta có $\rho=\sqrt5$, và gradient là $(0{,}9;\,-0{,}3)/\sqrt5$. Với LayerNorm nó đã bằng $0$, còn ở đây thì không: dịch cả hai tọa độ lên cùng một lượng *có* làm đổi đầu ra của RMSNorm. Kiểm tra hướng phóng to: $1\cdot0{,}9+3\cdot(-0{,}3)=0$, vuông góc với $x$ như mong đợi. Tổng hai số thì khác $0$. Hai lớp này được dùng cho cùng mục đích, nhưng đừng thay lớp này bằng lớp kia rồi chờ gradient y như cũ.

## NM2.5 | $\gamma$ và $\beta$ nhận gradient từ khắp nơi

Đường về $x$ đã xong, còn đường về hai tham số của chính lớp này. Trong mỗi nhóm, $\partial L/\partial\gamma=g\odot z$ và $\partial L/\partial\beta=g$. Nhưng cùng một $\gamma$ được dùng cho mọi token, nên theo đúng quy tắc broadcast ở BP2.3, phải cộng qua tất cả các nhóm dùng chung nó. Với `LayerNorm(D)` trên $[B,T,D]$, ta cộng theo $B$ và $T$. Với BatchNorm, mỗi kênh có một cặp số, ta cộng qua mọi giá trị trong kênh: $\sum_i g_iz_i$ và $\sum_i g_i$. Khai báo `normalized_shape` khác đi thì shape của $\gamma$ cũng khác, nên câu "mỗi đặc trưng có một $\gamma$" chỉ đúng với một cách xếp cụ thể.

Có $\gamma$ và $\beta$ rồi, đầu ra không còn trung bình $0$ hay phương sai $1$ nữa. Ngay phần lõi cũng có phương sai nhỏ hơn $1$ một chút khi $\varepsilon>0$. Lớp chuẩn hóa cũng không làm các đặc trưng hết tương quan, và không chặn gradient dưới một mức cố định nào. Khi ai đó nói "có chuẩn hóa nên ổn định", hãy hỏi về $\varepsilon$, $\gamma$, cỡ nhóm và những nhánh đi vòng qua lớp ấy.

## NM2.6 | BatchNorm lúc train và lúc eval có hai lượt về khác nhau

Khi train, BatchNorm lấy trung bình trên $m$ mẫu của mỗi kênh, nên công thức ở NM2.2 áp dụng nguyên xi, chỉ thay "các đặc trưng" bằng "các mẫu". Gradient của mẫu này vì thế phụ thuộc vào gradient của mẫu kia. Khi eval, trung bình và phương sai lấy từ buffer và là hằng số thật sự. Lượt về chỉ còn $\gamma g_i/\sqrt{v_{\text{running}}+\varepsilon}$, mỗi mẫu lo phần mình. Buffer không nhận gradient; nó được cập nhật theo cách riêng mà NM1 đã kể.

Lấy lại hai con số quen thuộc. Batch $(1,3)$, $\varepsilon=0$, $\gamma=1$, gradient đi vào $(1,0)$. Lúc train, gradient về đầu vào là $(0,0)$. Lúc eval với phương sai trong buffer bằng $1$, nó là $(1,0)$. Hai kết quả khác hẳn nhau mà cả hai đều đúng, vì chúng là đạo hàm của hai hàm khác nhau. Câu "eval thì không có gradient" cũng sai: vẫn có, và nó là gradient thứ hai này.

## NM2.7 | Lớp chuẩn hóa xóa chính xác những hướng nào?

Qua các ví dụ, có hai hướng cứ biến mất hoài. Ta gom lại cho gọn, với $J$ là Jacobian của phần lõi. LayerNorm luôn xóa hướng "cộng đều", tức $J\mathbf 1=0$, dù $\varepsilon$ bằng bao nhiêu. Còn hướng "phóng to" chỉ bị xóa trọn vẹn khi $\varepsilon=0$. Với RMSNorm, ta có $Jx=\varepsilon x/\rho^3$: bằng $0$ khi $\varepsilon=0$, và rất nhỏ khi $\varepsilon$ nhỏ so với bình phương của $x$. Những hướng bị xóa ở đây vẫn có thể sống sót nhờ đường residual đi vòng, TF3 sẽ phân tích kỹ.

:::far Đây là một phép chiếu
Khi $\varepsilon=0$, $\mathbf1$ và $z$ vuông góc với nhau, và công thức ở NM2.2 lấy $q$ trừ đi hình chiếu của nó lên hai hướng ấy, rồi chia cho $r$. Đó là phần dư của LA2: thứ còn lại sau khi hạ vuông góc xuống một không gian con. Giờ thì hiểu vì sao ví dụ $x=(1,3)$ cho gradient bằng $0$: trong mặt phẳng, hai hướng vuông góc đã lấp đầy mọi hướng, chẳng còn gì để dư. Từ ba tọa độ trở lên mới có chỗ cho gradient.
:::

Khi viết ra một lớp chuẩn hóa để người khác kiểm tra được, bạn cần nêu trục và số phần tử, có trừ trung bình hay không, mẫu số của phương sai, $\varepsilon$, cách $\gamma,\beta$ được dùng chung, và thống kê tính tại chỗ hay lấy từ buffer. Lab dưới đây cài thẳng hai công thức vừa suy. Hãy làm ví dụ hai tọa độ và ví dụ đầu vào hằng trên giấy trước đã.

[[28 code]]
.title NM2 · Gradient qua LayerNorm và RMSNorm, với hai mức epsilon
.prompt Với $x=(1,3)$ và gradient đi vào $(1,0)$, điền bốn ô: LayerNorm và RMSNorm, mỗi lớp với $\varepsilon=0$ và $\varepsilon=3$. Ô nào bằng $0$? Rồi đoán kết quả cho đầu vào hằng $(2,2)$ với $\varepsilon=1$.
.explain Lab tính trực tiếp theo công thức, không gọi autograd. Mỗi dòng in cả đầu ra, gradient về $x$ và gradient của $\gamma,\beta$. Hãy nhìn trường hợp gradient về $x$ bằng $0$ mà gradient của $\gamma,\beta$ vẫn khác $0$.
[[/]]

## NM2.8 | Tính tay với ba tọa độ, và hai phép kiểm nhanh

Hai tọa độ hơi đặc biệt, nên ta làm thêm một ví dụ giống thật hơn. Lấy $x=(1,2,6)$, $\varepsilon=0$. Trung bình là $3$, phương sai $(4+1+9)/3=14/3$, độ lệch chuẩn $\sigma\approx2{,}160$. Đầu ra khi chưa nhân $\gamma$ là $y\approx(-0{,}926;\,-0{,}463;\,1{,}389)$. Giả sử phía sau chỉ quan tâm tọa độ đầu, tức $g=(1,0,0)$.

[[31 formula]]
% công thức (giữ nguyên): \nabla_x=\frac1\sigma\Big(g-\operatorname{mean}(g)-y\cdot\operatorname{mean}(g\odot y)\Big)\approx(0{,}176;\ -0{,}220;\ 0{,}044)
.cap Vẫn là công thức ở NM2.2, với $\gamma=1$, và $y$, $\sigma$ thay cho $z$, $r$.
[[/]]

Chỉ tọa độ đầu được quan tâm, vậy mà cả ba đầu vào đều nhận gradient. Bây giờ kiểm tra. Tổng ba số là $0{,}176-0{,}220+0{,}044=0$. Tích vô hướng với $x$ là $0{,}176-0{,}440+0{,}264=0$. Cả hai phải bằng $0$, vì cộng cùng một số vào $x$ hay nhân $x$ với một số dương đều không đổi đầu ra.

Lần tới khi tự viết backward cho LayerNorm, hãy chạy hai phép kiểm ấy trước tiên. Tổng khác $0$ thì thường là bạn đã quên đường đi qua trung bình. Tích với $x$ khác $0$ đáng kể dù $\varepsilon$ rất nhỏ thì thường là bạn đã coi $\sigma$ như hằng số.

[[34 summary]]
.items
- Lượt về của LayerNorm bớt đi hai thứ: trung bình của gradient, và phần nằm dọc theo đầu ra. RMSNorm chỉ bớt thứ hai.
- $\varepsilon$ đổi cả hàm lẫn gradient. Hãy giữ nó giống nhau khi đối chiếu hai bản cài đặt.
- Gradient về đầu vào có thể bằng $0$ trong khi $\gamma$, $\beta$ và đường residual vẫn nhận gradient đều đặn.
[[/]]

[[35 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[36 quiz]]
.qs
Q: LayerNorm với $x=(1,3)$, $\varepsilon=0$, $\gamma=1$, gradient đi vào $(1,0)$. Gradient về $x$ bằng gì?
*A) $(0,0)$
B) $(1,0)$
C) $(-1,1)$
D) $(1/2,-1/2)$
E: Với hai tọa độ khác nhau, đầu ra luôn là $(-1,1)$ khi số thứ hai lớn hơn. Nhích $x$ một chút không đổi được gì nên gradient bằng $0$.

Q: Vẫn ví dụ ấy nhưng $\varepsilon=3$. Gradient về $x$ bây giờ là gì?
A) $(0,0)$
*B) $(3/16,-3/16)$
C) $(1/2,0)$
D) $(1,-1)$
E: $r=2$, $z=(-1/2,1/2)$ và $\operatorname{mean}(q\odot z)=-1/4$. Tọa độ đầu là $(1-1/2-1/8)/2=3/16$. Tổng vẫn bằng $0$, vì cộng đều vào $x$ vẫn không đổi đầu ra.

Q: Với $\varepsilon=0$, cộng cùng một số vào mọi tọa độ có để yên đầu ra của RMSNorm như với LayerNorm không?
A) Có, trong mọi trường hợp
B) Có, nếu gradient đi vào bằng $0$
*C) Nói chung là không, RMSNorm chỉ bất biến khi nhân với một số dương
D) Không, vì mẫu số của RMSNorm là hằng số
E: RMSNorm không trừ trung bình nên mức nền vẫn lộ ra ở đầu ra. Nhân cả vector với một số dương thì tử và mẫu cùng tăng, kết quả không đổi.

Q: BatchNorm ở chế độ eval, dùng buffer. Trong một kênh, gradient về đầu vào là gì?
A) Luôn bằng $0$
B) Cùng công thức như lúc train, có phần sửa giữa các mẫu
C) Không có, vì eval tắt gradient
*D) $\gamma g/\sqrt{v_{\text{running}}+\varepsilon}$
E: Trung bình và phương sai lúc này là hằng số, nên lớp chỉ còn là một phép nhân và một phép cộng cho từng mẫu.

Q: Bạn tự viết backward cho LayerNorm với $\varepsilon=0$, và gradient về $x$ có tổng khác $0$. Nên nghi chỗ nào trước?
*A) Quên đạo hàm đi qua trung bình
B) Batch quá nhỏ
C) Quên nhân learning rate
D) Chọn sai optimizer
E: Cộng đều vào mọi tọa độ không đổi đầu ra, nên gradient phải có tổng bằng $0$. Số hạng $\operatorname{mean}(q)$ chính là phần lo việc ấy.
[[/]]
