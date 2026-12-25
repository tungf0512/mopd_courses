@lesson la-spectrum | LA3 | Spectrum và Hình học Số: PSD, SVD, PCA, Low Rank & Condition Number
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.p.formula.h3.p.p.p.h3.p.p.h3.p.p.p.code.summary.reflist.quiz
@title
Phổ của ma trận: hướng nào mạnh, hướng nào dễ gây sai số
@short
SVD, PCA và độ nhạy
@lede
Đổi dữ liệu đi một phần triệu mà đáp số nhảy hẳn sang chỗ khác. Lỗi ở máy tính, ở thuật toán, hay ở chính bài toán? Muốn trả lời, ta phải nhìn xem ma trận kéo giãn từng hướng mạnh yếu ra sao.
@studio
- Dùng ba ma trận $2\times2$ là $\operatorname{diag}(3,1)$, $\begin{pmatrix}1&2\\2&1\end{pmatrix}$ và $\operatorname{diag}(1,10^{-6})$ để kể cho một người bạn nghe: kéo giãn là gì, nửa xác định dương là gì, và thế nào là một bài toán nhạy?
- Tự tính PCA cho bốn điểm $(\pm2,0)$, $(0,\pm1)$ từ ma trận hiệp phương sai. Sau đó nhân tọa độ thứ hai với 3 và tính lại: thành phần chính đổi ra sao, vì sao?
- Bạn đọc một báo cáo ghi "PCA giữ 95% phương sai nên không mất gì quan trọng". Bạn sẽ hỏi lại những gì về trừ trung bình, đơn vị, số thành phần và cách đo chất lượng nhiệm vụ?
@body

[[0 meaning]]
.why Phổ của ma trận cho biết hướng nào được giữ, hướng nào gần như mất, và đáp số nhạy tới đâu khi dữ liệu lung lay. Bạn sẽ dùng nó để đọc PCA, nén hạng thấp và condition number, đồng thời biết khi nào các con số ấy chưa nói gì về chất lượng của nhiệm vụ.
.learn
- Phân biệt trị riêng của ma trận đối xứng với giá trị kỳ dị của ma trận bất kỳ.
- Kiểm tra một ma trận có nửa xác định dương hay không bằng cách thử các hướng.
- Tính sai số khi cắt hạng và làm PCA đúng cách, có trừ trung bình.
- Dựng một ví dụ cho thấy bài toán nhạy khác với thuật toán kém ổn định.
.pre B1 đã gọi tên trị riêng, giá trị kỳ dị và condition number; bài này dừng lại ở từng thứ. LA1 về hạng và hạt nhân, LA2 về hình chiếu và ví dụ hai cột gần song song. PB2 về hiệp phương sai có thể đọc song song.
.next CA2 gặp lại condition number khi gradient descent đi trên hàm bậc hai. CL1 đặt PCA cạnh K-means: một bên cho hướng, một bên cho nhóm. EM2 nói về hình học của embedding.
[[/]]

## LA3.1 | Trị riêng và giá trị kỳ dị trả lời hai câu hỏi khác nhau

Trị riêng hỏi: có hướng nào đi qua ma trận mà vẫn nằm trên đường thẳng cũ không? Viết ra là $Av=\lambda v$ với $v$ khác 0, và chỉ hỏi được với ma trận vuông.

Câu trả lời có khi là không. Phép xoay 90 độ đẩy mọi mũi tên sang hướng khác, nên nó không có vector riêng thực nào. Thế nhưng nó không kéo giãn gì cả: mũi tên nào đi ra cũng dài đúng như lúc vào. Trị riêng không ghi lại được điều ấy.

**SVD** thì ghi được, vì nó hỏi: từng hướng đầu vào bị kéo giãn bao nhiêu, và đi ra theo hướng nào? Với ma trận $m\times n$ bất kỳ, ta luôn tìm được các hướng vào $v_i$ vuông góc nhau và các hướng ra $u_i$ vuông góc nhau, sao cho

$$Av_i=\sigma_iu_i,\qquad \sigma_i\ge0$$

Số $\sigma_i$ là **giá trị kỳ dị** của hướng thứ $i$, và phép xoay 90 độ có cả hai giá trị kỳ dị bằng 1. Hướng vào và hướng ra có thể sống ở hai không gian khác số chiều. Vì $\sigma_i$ đo độ kéo giãn nên không bao giờ âm. Trị riêng thì có thể âm, khi vector bị lật ngược chiều.

Trường hợp dễ chịu nhất là ma trận thực đối xứng. Nó viết được thành $A=Q\Lambda Q^\top$, với các vector riêng vuông góc nhau trong $Q$ và mọi trị riêng đều là số thực. Ma trận không đối xứng thì không có bảo đảm ấy: trị riêng có thể là số phức, và số vector riêng độc lập có thể không đủ.

[[4 anim]]
% scene=svd id=anim-la-spectrum-1
.lens Cộng dần từng lớp và theo dõi phần năng lượng đã giữ được. Độ mạnh ba lớp là 6, 3 và 1; bạn thử tự tính vì sao lớp đầu đã giữ 78%.
[[/]]

[[5 conceptlab]]
% model=lowrank id=la-spectrum-lab-1
.lens Giữ một hướng rồi kéo giá trị kỳ dị thứ hai lên dần. Đoán bình phương sai số trước khi nhìn đáp án.
[[/]]

## LA3.2 | Nửa xác định dương: phải thử mọi hướng

Nhìn ma trận $\begin{pmatrix}1&2\\2&1\end{pmatrix}$, bốn số đều dương, ai cũng muốn gọi nó là "dương". Thử hướng $v=(1,-1)$ xem: $v^\top Av=1-2-2+1=-2$. Âm. Nhân ra thì $Av=(-1,1)=-v$, tức ma trận lật ngược hướng này và trị riêng ở đây bằng $-1$.

Định nghĩa đúng nhìn vào các hướng chứ không nhìn vào từng phần tử. Một ma trận đối xứng $A$ là **nửa xác định dương** (PSD) khi $v^\top Av\ge0$ với mọi $v$, tương đương với việc mọi trị riêng đều không âm. Nếu dấu là lớn hơn hẳn 0 với mọi $v$ khác 0 thì $A$ xác định dương (PD).

Tính chất này xuất hiện tự nhiên ở hai nơi. Nơi thứ nhất là ma trận hiệp phương sai, bảng ghi từng cặp tọa độ của dữ liệu có hay cùng tăng cùng giảm không. Ta có $v^\top\operatorname{Cov}(X)v=\operatorname{Var}(v^\top X)$, mà phương sai thì không âm. Các phần tử ngoài đường chéo của nó vẫn có thể âm. Nơi thứ hai là $A^\top A$, ma trận ở vế trái phương trình chuẩn của LA2: $v^\top A^\top Av=\|Av\|^2\ge0$. Nó xác định dương khi và chỉ khi các cột của $A$ độc lập.

Ở phần tối ưu, PSD gắn với Hessian, ma trận đạo hàm bậc hai cho biết mặt loss cong ra sao. Tại một cực tiểu nằm trong miền, Hessian phải PSD. Thấy PSD tại một điểm thì chưa đủ để nói điểm ấy là cực tiểu, càng chưa đủ để nói hàm lồi trên toàn miền. CA2 sẽ chỉ rõ chỗ này.

## LA3.3 | Bỏ bớt hướng thì sai bao nhiêu?

Biết độ mạnh của từng hướng rồi, ta thử bỏ bớt các hướng yếu cho ma trận gọn lại và hỏi cái giá phải trả. Xếp giá trị kỳ dị từ lớn tới nhỏ, giữ $k$ thành phần đầu:

$$A_k=\sum_{i\le k}\sigma_iu_iv_i^\top$$

Định lý Eckart–Young–Mirsky nói rằng trong mọi ma trận hạng không quá $k$, không ma trận nào gần $A$ hơn $A_k$. Điều đó đúng với cả hai cách đo: norm Frobenius, tức căn của tổng bình phương mọi phần tử, và norm phổ, tức độ kéo giãn lớn nhất $\sigma_{\max}$. Còn sai số thì đọc thẳng từ những giá trị bị bỏ.

[[13 formula]]
% công thức (giữ nguyên): \|A-A_k\|_F^2=\sum_{i>k}\sigma_i^2,\qquad \|A-A_k\|_2=\sigma_{k+1}
.cap Bình phương sai số Frobenius cộng mọi hướng bị bỏ. Sai số phổ chỉ nhìn hướng mạnh nhất trong số đó.
[[/]]

Thử với $A=\operatorname{diag}(3,1)$ và $k=1$. Ta giữ $\operatorname{diag}(3,0)$, sai số Frobenius là 1, và giữ được $9/10$ tổng bình phương các giá trị kỳ dị. Nếu $k$ đã bằng hạng của $A$ thì sai số bằng 0.

Lấy ma trận hạng 1 vừa rồi nhân với 100. Hạng vẫn là 1, nhưng norm tăng gấp 100. **Hạng thấp giới hạn số hướng, không giới hạn độ lớn.** Hãy nhớ điều này khi đọc về LoRA ở SF4: bản cập nhật hạng thấp vẫn có thể làm trọng số đổi rất mạnh.

Chiều ngược lại cũng đáng dè chừng: một hướng có giá trị kỳ dị nhỏ, gần như không góp gì vào việc dựng lại ma trận, đôi khi lại là hướng phân biệt được nhãn.

Cẩn thận khi so hai lần chạy. Lật dấu cả $u_i$ lẫn $v_i$ thì $A$ không đổi, nên hai phần mềm có thể trả về hai vector ngược dấu. Khi vài giá trị kỳ dị bằng nhau, ngay cả các hướng cũng có thể chọn theo nhiều cách. Đừng so từng vector riêng lẻ như thể chúng là duy nhất.

## LA3.4 | PCA: trừ trung bình trước, rồi mới tìm hướng

PCA trả lời câu hỏi: nếu chỉ được giữ $k$ hướng, giữ hướng nào để dữ liệu còn trải rộng nhất? Xếp $n$ mẫu thành hàng của $X$, trừ đi trung bình của tập huấn luyện, rồi lập $C=X^\top X/n$. Các vector riêng của $C$ là các hướng cần tìm. Trị riêng tương ứng là $\sigma_i^2/n$, với $\sigma_i$ là giá trị kỳ dị của $X$, và bằng phương sai dọc theo hướng đó. Dùng $n-1$ thay cho $n$ thì các trị riêng đổi tỉ lệ, còn hướng giữ nguyên.

Giữ phương sai nhiều nhất cũng chính là dựng lại dữ liệu với bình phương sai số ít nhất. Đây là định lý của mục trước áp vào bảng dữ liệu $X$: giữ $k$ thành phần chính là chiếu mỗi mẫu xuống $k$ hướng mạnh nhất, đúng phép chiếu ở LA2.

Bốn điểm $(2,0)$, $(-2,0)$, $(0,1)$, $(0,-1)$ đã có trung bình bằng 0. Tính ra $C=\operatorname{diag}(2,\tfrac12)$, nên thành phần chính thứ nhất là trục ngang. Nó giữ được

$$\frac{2}{2+\tfrac12}=\frac45$$

tổng phương sai. Hai điểm trên trục ngang được giữ nguyên, hai điểm kia bị kéo về gốc. Bình phương sai số trung bình là $\tfrac12$, đúng bằng trị riêng bị bỏ.

:::slow Hai số $2$ và $\tfrac12$ ở đâu ra?
Phần tử đầu của $C$ là trung bình của bình phương tọa độ ngang: $(4+4+0+0)/4=2$. Phần tử cuối làm y hệt với tọa độ dọc: $(0+0+1+1)/4=\tfrac12$. Ngoài đường chéo là trung bình của tích hai tọa độ, mà điểm nào cũng có một tọa độ bằng 0, nên nó bằng 0.
:::

Con số 80% ấy nói về phương sai của bộ dữ liệu này, theo đơn vị này. Nó không có nghĩa là 80% thông tin về nhãn được giữ lại.

Đơn vị quan trọng tới mức nào? Nhân tọa độ thứ hai với 3, chẳng hạn vì đổi đơn vị đo. Ma trận hiệp phương sai thành $\operatorname{diag}(2,\,4{,}5)$, và thành phần chính nhảy sang trục dọc. Dữ liệu vẫn vậy mà câu trả lời đổi, nên chuẩn hóa đặc trưng hay không là một quyết định phải ghi lại.

Quên trừ trung bình là bạn đã giải một bài toán khác. Tính trung bình và hướng trên cả tập kiểm tra thì bị rò rỉ dữ liệu. Còn whitening chia tọa độ theo mỗi hướng cho căn của trị riêng, nên phải quyết định trước sẽ làm gì với những hướng gần bằng 0.

## LA3.5 | Condition number: bài toán nhạy tới đâu?

Giờ ta trả lời câu hỏi mở bài. Cho $A=\operatorname{diag}(1,10^{-6})$ và $b=(1,0)$. Nghiệm của $Ax=b$ là $x=(1,0)$. Nhích $b$ thành $(1,10^{-6})$, một thay đổi cỡ một phần triệu, thì nghiệm thành $(1,1)$. Chẳng có lỗi lập trình nào ở đây: chính ma trận đã bóp hướng thứ hai lại một triệu lần, nên giải ngược thì phải phóng lên một triệu lần.

Với ma trận vuông khả nghịch, độ nhạy ấy đo bằng

$$\kappa_2(A)=\|A\|_2\,\|A^{-1}\|_2=\frac{\sigma_{\max}}{\sigma_{\min}}\ge1$$

Thừa số sau thuộc về phép giải ngược, vốn kéo mạnh nhất ở đúng hướng $A$ kéo yếu nhất. Trong ví dụ trên $\kappa_2=10^6$. Đây là mức khuếch đại của trường hợp xấu nhất. Nhích $b$ theo hướng thứ nhất thì nghiệm chỉ đổi đúng chừng ấy.

Ví dụ hai đặc trưng gần giống nhau ở LA2.8 là cùng một hiện tượng, có điều hướng yếu nằm chéo nên khó thấy hơn. Hai cột gần song song, nên ma trận gần như không kéo gì theo hướng "cột này trừ cột kia", và $\kappa_2$ của nó vào khoảng 400.

Công thức $\lambda_{\max}/\lambda_{\min}$ quen thuộc chỉ dùng được khi $A$ đối xứng và xác định dương. Nếu có trị riêng âm, tỉ số có dấu ấy không còn là condition number. Ma trận chữ nhật đủ hạng cột vẫn dùng được tỉ số giá trị kỳ dị. Còn khi thiếu hạng, giá trị kỳ dị nhỏ nhất bằng 0 và bài toán nghịch đảo không có condition number hữu hạn.

Nhiều người nhìn định thức nhỏ rồi kết luận ma trận xấu. Thử $cI$: định thức có thể nhỏ hay lớn tùy ý theo $c$, nhưng $\kappa_2$ luôn bằng 1 với mọi $c$ khác 0.

## LA3.6 | Bài toán nhạy, hay thuật toán kém?

Định thức còn đánh lừa ta theo chiều kia: hai ma trận cùng định thức có thể khác nhau một trời một vực. Chẳng hạn $\operatorname{diag}(100;\,0{,}01)$ và ma trận đơn vị đều có định thức 1, còn condition number là $10\,000$ và $1$. Định thức là tích các trị riêng, còn vết (tổng các phần tử trên đường chéo) là tổng của chúng. Gói cả phổ vào một con số thì phải mất thông tin, và cả hai đều không cho biết hướng nào nhạy hay PCA nên giữ mấy thành phần.

Khi đáp số sai, có hai thủ phạm cần tách ra. Một thuật toán *ổn định ngược* trả về nghiệm chính xác của một bài toán rất gần bài toán bạn đưa. Nó đã làm tốt phần việc của mình. Nhưng nếu bài toán vốn nhạy, nghiệm ấy vẫn có thể xa đáp số thật, dù phần dư nhìn rất nhỏ.

Có người xử lý bằng cách cắt các giá trị kỳ dị nhỏ hoặc thêm ridge như ở LA2. Kết quả đúng là đỡ rung lắc hơn, vì ta đã đổi sang một bài toán khác. Cái giá là độ lệch, và nó phải được đánh giá riêng.

:::far Cùng một tỉ số, hai hậu quả
Ở bài này $\kappa$ lớn nghĩa là sai số trong dữ liệu bị phóng to khi giải ngược. [CA2](lesson:ca-curvature) gặp lại đúng tỉ số ấy, lần này giữa trị riêng lớn nhất và nhỏ nhất của Hessian, và nó cho biết gradient descent chậm tới đâu: bước đi phải đủ ngắn cho hướng cong nhất, nên hướng thoải nhất gần như đứng yên.
:::

Trong lab bên dưới, hãy đoán hướng nào được giữ, hướng nào mất trước khi xem từng dòng kết quả. Với dữ liệu thật, nhớ ghi lại cách trừ trung bình, thang đo và ngưỡng cắt, rồi đo chất lượng nhiệm vụ riêng với sai số dựng lại.

[[25 code]]
.title LA3 · Cắt hạng, PCA và một hệ rất nhạy
.prompt Tính trước trên giấy: sai số khi cắt $\operatorname{diag}(3,1)$ xuống hạng 1, tỉ lệ phương sai của thành phần chính thứ nhất, và nghiệm của $\operatorname{diag}(1,10^{-6})\,x=b$ với hai vế phải $(1,0)$ và $(1,10^{-6})$. So xong, đổi $10^{-6}$ thành $10^{-2}$ rồi đoán lại.
.explain Mã in sai số 1, tỉ lệ $0{,}9$ cho phép cắt hạng và $0{,}8$ cho PCA. Sau khi nhân tọa độ thứ hai với 3, đường chéo thành 2 và $4{,}5$. Hai vế phải gần như giống hệt nhau cho hai nghiệm $(1,0)$ và $(1,1)$. Mọi ví dụ đều là ma trận chéo hoặc $2\times2$ nên tính được bằng tay; ma trận lớn thì hãy dùng hàm SVD của thư viện.
[[/]]

[[26 summary]]
.items
- Một ma trận nửa xác định dương phải cho $v^\top Av\ge0$ theo mọi hướng. Các phần tử đều dương không nói lên điều đó.
- SVD cắt cụt cho xấp xỉ hạng không quá $k$ tốt nhất theo norm Frobenius và norm phổ, nhưng không hứa gì về chất lượng nhiệm vụ.
- PCA phụ thuộc vào việc trừ trung bình và đơn vị đo. Condition number đo độ nhạy của chính bài toán, thuật toán tốt tới đâu cũng không xóa được nó.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Mọi phần tử của $A=\begin{pmatrix}1&2\\2&1\end{pmatrix}$ đều dương. Vậy $A$ có chắc là nửa xác định dương không?
A) Có, vì $A$ đối xứng
B) Có, vì đường chéo dương
*C) Không, hướng $v=(1,-1)$ cho $v^\top Av=-2$
D) Có, vì định thức khác 0
E: Chỉ cần một hướng cho giá trị âm là đủ bác bỏ. Theo hướng này $A$ có trị riêng $-1$, còn trị riêng kia bằng 3.

Q: Bốn điểm $(\pm2,0)$, $(0,\pm1)$ đã có trung bình 0, hiệp phương sai chia cho $n$. Thành phần chính thứ nhất giữ bao nhiêu phương sai?
A) $1/2$
B) $9/10$
C) $1$
*D) $4/5$
E: Hai phương sai là $2$ và $\tfrac12$, nên tỉ lệ là $2/2{,}5=0{,}8$.

Q: Cắt $A=\operatorname{diag}(3,1)$ xuống hạng 1 bằng SVD. Sai số Frobenius bằng bao nhiêu?
*A) $1$
B) $3$
C) $0$
D) $10$
E: Ta chỉ bỏ giá trị kỳ dị bằng 1, nên bình phương sai số là $1^2=1$.

Q: $A$ đối xứng nhưng có cả trị riêng dương lẫn âm. Có thể lấy $\lambda_{\max}/\lambda_{\min}$ làm $\kappa_2$ không?
A) Có, công thức đúng với mọi ma trận đối xứng
*B) Không, phải dùng tỉ số các giá trị kỳ dị
C) Có, miễn là đường chéo dương
D) Có, khi đó $\kappa_2$ mang dấu âm
E: Condition number đo độ kéo giãn nên không bao giờ âm. Tỉ số trị riêng chỉ trùng với nó khi $A$ đối xứng và xác định dương.
[[/]]
