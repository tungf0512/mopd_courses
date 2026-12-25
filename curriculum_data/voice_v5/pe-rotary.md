@lesson pe-rotary | PE2 | RoPE từ Tọa Độ: Relative Identity, Pairing & Context Extension
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
RoPE: xoay vector để ghi lại khoảng cách
@short
RoPE từ phép quay
@lede
Xoay hai kim đồng hồ cùng một góc thì góc giữa chúng không đổi. RoPE xây cả một cách mã hóa vị trí trên nhận xét đó. Ta sẽ tính nó bằng tay, rồi xem những chi tiết nhỏ nào khiến checkpoint hay cache âm thầm sai.
@studio
- Giải thích vì sao điểm số RoPE chỉ phụ thuộc khoảng cách khi $q$ và $k$ được giữ cố định. Sau đó đưa một ví dụ cho thấy điểm số không giảm dần theo khoảng cách.
- Tự tính lại kết quả $-11$ theo hai cách, kiểm tra độ dài vector, rồi dời cả hai vị trí. Nếu lỡ xoay key trong cache thêm một lần nữa thì chuyện gì xảy ra?
- Chuyển một checkpoint sang thư viện khác: hãy liệt kê mọi thứ về RoPE phải khớp, gồm cách ghép cặp, số chiều được xoay, base, quy tắc co giãn, cách đánh số vị trí, dạng K lưu trong cache, và độ dài đã huấn luyện.
@body

[[0 meaning]]
.why RoPE có mặt trong rất nhiều LLM, và công thức của nó chỉ là một phép xoay hai chiều. Phần khó nằm ở quy ước: xoay cặp tọa độ nào, theo vị trí nào, xoay mấy lần. Sai một trong số đó thì chương trình vẫn chạy, chỉ có kết quả là sai.
.learn
- Tính phép xoay và điểm số sau khi xoay, với dấu của $n-m$ được nói rõ.
- Hiểu vì sao có mô hình chỉ xoay một phần số chiều, và vì sao cách ghép cặp gắn với checkpoint.
- Đánh đúng vị trí cho token mới khi dùng cache, và không xoay key hai lần.
- Phân biệt nén vị trí, đổi tần số, và việc mô hình có dùng được ngữ cảnh dài hay không.
.pre PE1 về ba cửa đưa vị trí vào và chiếc kim của sóng sin; LA1 về ma trận quay; AT2 về vị trí thật của token khi có cache.
.next PE3 chọn kim nào phải chậm lại khi văn bản dài ra; KV1 về việc nối token vào cache; KV3 về lúc nào cache phải bỏ.
[[/]]

## PE2.1 | Xoay cái gì, và vì sao vị trí tự triệt tiêu

[PE1](lesson:pe-families) để lại cánh cửa thứ ba: biến đổi query và key theo vị trí trước khi nhân chúng. RoPE chọn phép biến đổi là một phép xoay, đặt ngay sau phép chiếu và trước khi tính điểm số. F7 đã báo trước kết quả: vị trí tuyệt đối triệt tiêu, chỉ còn khoảng cách. Ở đây ta tự suy ra điều đó.

Lấy một cặp tọa độ cho dễ hình dung. Phép xoay một góc $\varphi$ là ma trận

$$R(\varphi)=\begin{bmatrix}\cos\varphi&-\sin\varphi\\\sin\varphi&\cos\varphi\end{bmatrix}$$

Query ở vị trí $m$ được xoay góc $m\theta$, key ở vị trí $n$ được xoay góc $n\theta$. Giờ lấy tích vô hướng của hai vector đã xoay. Khi chuyển vị một tích, thứ tự đảo lại, nên nó bằng $q^\top R(m\theta)^\top R(n\theta)k$. Mà chuyển vị của một phép xoay chính là phép xoay ngược. Xoay lùi $m\theta$ rồi xoay tới $n\theta$ thì còn lại đúng hiệu hai góc, tức $R(m\theta)^\top R(n\theta)=R((n-m)\theta)$. Vậy:

$$\big(R(m\theta)q\big)^\top\big(R(n\theta)k\big)=q^\top R\big((n-m)\theta\big)k$$

Vị trí tuyệt đối biến mất, chỉ còn khoảng cách $n-m$.

:::slow Thử bằng hai chiếc kim và số tròn
Mỗi token xoay $10$ độ. Lúc chưa xoay, kim query chỉ $20$ độ, kim key chỉ $50$ độ, lệch nhau $30$. Đặt query ở vị trí $2$: nó xoay thêm $20$, chỉ $40$. Đặt key ở vị trí $5$: nó xoay thêm $50$, chỉ $100$. Độ lệch giờ là $60$, gồm $30$ của nội dung và $3\times10$ của khoảng cách. Dời cả hai đi $7$ token nữa, mỗi kim cộng thêm $70$ độ, và độ lệch vẫn là $60$.
:::

Ở đây ta viết vector theo cột. Mã nguồn hay viết theo hàng nên bạn sẽ gặp phép chuyển vị; cách nào cũng đúng nếu dùng nhất quán, nhưng trộn hai cách sẽ làm sai dấu của $n-m$.

Đẳng thức này có một điều kiện: **$q$ và $k$ gốc phải đứng yên**. Trong mô hình thật, dời cả đoạn văn đi có thể làm hidden state thay đổi vì mask, vì ranh giới đoạn, vì những thành phần khác. Nên ta chỉ nói được về một điểm attention, chưa nói được về đầu ra của cả mô hình.

[[4 anim]]
% scene=rope id=anim-pe-rotary-1
.lens Để ý hai kim, một nhanh một chậm. Kim nhanh đổi rõ khi khoảng cách tăng thêm một token, kim chậm thì phải đi xa mới thấy.
[[/]]

[[5 conceptlab]]
% model=rope id=pe-rotary-lab-1
.lens Giữ khoảng cách giữa hai token, dời cả hai đi cùng một đoạn, rồi kiểm tra tích vô hướng trên một cặp tọa độ.
[[/]]

## PE2.2 | Tính một lần cho chắc tay

Chọn $q=(1,2)$, $k=(3,4)$, $\theta=\pi/2$, $m=1$, $n=3$. Góc $\pi/2$ rất tiện vì xoay một phần tư vòng chỉ là đổi chỗ hai tọa độ và đổi một dấu: $(a,b)$ thành $(-b,a)$.

*Cách một, xoay cả hai.* Query xoay một phần tư vòng thành $(-2,1)$. Key xoay ba phần tư vòng, tức làm phép ấy ba lần, thành $(4,-3)$. Tích vô hướng là $-8-3=-11$.

*Cách hai, chỉ dùng khoảng cách.* Hiệu vị trí là $2$, ứng với góc $\pi$, nên $R(\pi)k=(-3,-4)$. Tích với $q$ là $-3-8=-11$. Hai cách khớp nhau.

Độ dài thì không đổi: query vẫn dài $\sqrt5$, key vẫn dài $5$. Phép xoay chỉ đổi hướng, nên nó đổi được tích vô hướng mà không làm vector phình ra.

Cộng cùng một số vào $m$ và $n$, kết quả vẫn là $-11$. Nếu chỉ dời $n$, nhiều người đoán điểm số giảm dần khi hai token xa nhau, như ALiBi ở PE1. Thử với $q=k=(1,0)$: điểm số theo khoảng cách $\Delta$ là $\cos(\Delta\theta)$, lên rồi lại xuống. Khi cộng nhiều tần số lại, đường cong tổng có thể trông như đang tắt dần. Nhưng điều đó không áp dụng cho từng cặp token cụ thể.

## PE2.3 | Hai chiều thì dễ, còn một head 64 chiều?

Ta chia các chiều thành từng cặp và xoay mỗi cặp với một tốc độ riêng. Nếu $D_r$ là số chiều được xoay (phải chẵn), ta có $D_r/2$ cặp với tần số thường dùng là

$$\theta_j=\text{base}^{-2j/D_r}$$

Với $D_r=8$ và base $10\,000$, bốn cặp quay $1$, $0{,}1$, $0{,}01$ và $0{,}001$ radian mỗi token: kim sau chậm hơn kim trước mười lần. PE3 dùng lại đúng bốn con số này.

Có mô hình chỉ xoay một phần, $D_r<D_{\text{head}}$, và để các chiều còn lại nguyên vẹn. Khi ấy điểm số gồm phần được xoay cộng với phần không xoay. Vì vậy đừng thay $D_r$ bằng hidden size cho tiện. Q và K tất nhiên phải dùng cùng tần số và cùng cách ghép.

"Cách ghép" là chỗ hay gây tai nạn. Kiểu thứ nhất ghép hai chiều kề nhau: $(0,1)$, $(2,3)$. Kiểu thứ hai chia đôi vector rồi ghép nửa đầu với nửa sau: $(0,D_r/2)$, $(1,D_r/2+1)$. Về toán, hai kiểu chỉ khác nhau một phép đổi chỗ tọa độ, nên chuyển qua lại được *nếu* bạn đổi chỗ cả trọng số tương ứng. Còn chép thẳng checkpoint sang một thư viện ghép kiểu khác thì mô hình thường không còn như cũ, dù shape khớp hoàn toàn.

Một điểm nữa: trong RoPE thường gặp, chỉ Q và K được xoay. Value giữ nguyên.

## PE2.4 | Token này đứng ở vị trí số mấy?

Nghe như câu hỏi thừa, cho tới lúc bạn dùng cache. Giả sử prompt dài $P$ token đã xử lý xong, và bạn đưa vào một token mới. Tensor đầu vào chỉ có một phần tử, chỉ số của nó là 0. Nhưng trong văn bản, nó đứng ở vị trí $P$, và góc xoay phải tính theo $P$. Quên điều này, mọi token mới đều bị xoay như thể chúng đứng đầu câu. Đây vẫn là cái bẫy của mask chữ nhật ở AT2: lấy chỉ số trong tensor làm vị trí trong văn bản.

Padding bên trái cũng gây nhầm theo kiểu tương tự. Có mô hình tính vị trí từ attention mask, có mô hình dùng quy tắc khác; bạn cần theo đúng quy tắc lúc huấn luyện, đừng suy từ kích thước tensor.

Tiếp theo là K trong cache. Nếu cache lưu K *đã xoay*, mỗi token mới chỉ cần xoay K của chính nó, đúng một lần. Xoay lại K cũ sẽ làm sai góc.

Cuối cùng, vị trí trong văn bản khác với chỗ nằm trong bộ nhớ. Hệ thống có thể chuyển một trang cache sang ô nhớ khác để dọn chỗ, còn token vẫn ở nguyên vị trí của nó trong câu. [KV1](lesson:kv-lifecycle) theo dõi thời điểm ghi cache, [KV2](lesson:kv-layout) tách bảng ô nhớ khỏi vị trí.

[[15 anim]]
% scene=clocks id=anim-pe-rotary-2
[[/]]

## PE2.5 | Kéo dài ngữ cảnh nghĩa là đổi hình học

Mô hình học với chuỗi ngắn, giờ bạn muốn dùng chuỗi dài. Công thức góc vẫn tính được, song mô hình chưa từng gặp những độ lệch góc lớn như vậy.

Cách xử lý đơn giản nhất là nén: thay vị trí $t$ bằng $t/s$ với $s>1$. Chuỗi dài gập lại vừa trong thang góc quen thuộc. Bù lại, hai token kề nhau giờ lệch góc ít hơn trước, nên mô hình khó phân biệt các khoảng cách ngắn hơn. Bài báo Position Interpolation dùng cách này *kèm* fine-tuning. Đừng đọc nó thành "đổi một hệ số là xong".

Những cách khác chỉnh riêng từng dải tần số, hoặc đổi base khiến cả dãy tần số thay đổi; [PE3](lesson:pe-context-extension) đặt chúng cạnh nhau trên cùng một ví dụ. Chúng cho ra những mô hình khác nhau, nên khi lưu lại phải ghi đủ số chiều được xoay, base, cách ghép cặp, quy tắc co giãn và các ngưỡng độ dài đi kèm.

Còn một cái bẫy với cache. Giả sử tần số được tính lại theo độ dài hiện tại của chuỗi. K cũ được xoay theo tần số cũ, query mới xoay theo tần số mới, và hai bên không còn cùng thước đo. Xoay lại K cũ cho khớp có đủ không? Chưa chắc. Ở các tầng sâu, bản thân hidden state sinh ra K đã được tính bằng attention cũ, nên sửa góc xoay không sửa được phần gốc. Đây là kết luận rút ra từ quan hệ phụ thuộc giữa các phép tính; một thư viện cụ thể có mắc lỗi này không thì phải đọc mã của nó.

## PE2.6 | Chạy được, khớp cache, và trả lời đúng

Bạn cho mô hình chạy 100 nghìn token và nó không báo lỗi. Điều duy nhất bạn vừa biết thêm là lần chạy đó không tràn chỉ số. Nên tách việc kiểm tra thành từng nấc:

1. Cấp phát đủ bộ nhớ và các con số không bị tràn.
2. Chạy có cache cho kết quả khớp với chạy lại từ đầu, trong cùng mô hình, mask, vị trí, chế độ và sai số cho phép.
3. Mô hình tìm và suy luận đúng, xét theo độ dài, theo vị trí của thông tin, và theo từng loại bài.

Nấc hai đạt chỉ cho biết cache không làm hỏng gì. Hai lần chạy có thể khớp nhau tuyệt đối mà cùng trả lời sai.

Lab bên dưới xoay vector hai chiều, kiểm tra đẳng thức và cố tình xoay key hai lần để bạn thấy sai số. Khi trình bày lại bài, hãy nói rõ vector nào được giữ cố định, và khi đổi quy tắc RoPE thì phải bỏ những gì đang lưu. [KV3](lesson:kv-validity) biến các điều kiện này thành danh sách kiểm tra cho cache dùng chung giữa nhiều request.

[[22 code]]
.title PE2 · Xoay hai chiều và lỗi xoay hai lần
.prompt Viết hàm xoay rồi kiểm tra ví dụ trong bài: tích vô hướng phải bằng $-11$ theo cả hai cách. Dời cả hai vị trí thêm $7$ và đoán kết quả. Cuối cùng, xoay key thêm một lần nữa như thể bạn quên rằng cache đã lưu bản xoay rồi.
.explain Ba dòng đầu về tích vô hướng đều cho $-11$ (có thể lệch chút ít ở chữ số cuối do làm tròn). Dòng xoay hai lần cho số khác, và chương trình không hề báo lỗi. Đó là lý do lỗi này khó tìm trong hệ thống thật.
[[/]]

## PE2.7 | Một kim đồng hồ không đủ để biết khoảng cách

Ở PE2.3 ta chia vector thành nhiều cặp, mỗi cặp một tốc độ, mà chưa nói vì sao một tốc độ không đủ. Hãy lấy một kim quay $\omega=0{,}1$ radian mỗi token. Nó hết một vòng sau khoảng 62,8 token. Hai token cách nhau 63 vị trí lệch nhau 6,3 radian, tức một vòng cộng thêm vỏn vẹn 0,017 radian. Nếu chỉ nhìn kim này, bạn sẽ tưởng hai token gần như trùng chỗ.

Bây giờ thêm một kim chậm hơn, $\omega=0{,}01$. Ở khoảng cách 63, nó lệch 0,63 radian, thừa đủ để thấy hai token không trùng nhau. Đồng hồ treo tường cũng vậy: nhìn riêng kim giây, bạn không biết đã trôi qua bao nhiêu phút. Kim nhanh đọc rõ khoảng cách gần, kim chậm gỡ nhầm lẫn ở khoảng cách xa.

Trong RoPE, điểm số cộng các đóng góp dạng $\cos(\omega\Delta)$ từ nhiều cặp tọa độ, mỗi cặp có trọng số riêng. Mô hình học dùng cặp nào nhiều hơn qua ma trận tạo Q và K. Nhờ thế một head có thể gần như chỉ nhìn kim nhanh để tìm "token ngay trước", trong khi head khác dựa vào kim chậm.

:::far Viết bằng số phức thì chỉ còn một phép nhân
Coi cặp tọa độ $(a,b)$ là số phức $z=a+ib$. Xoay góc $\varphi$ là nhân $z$ với $e^{i\varphi}$, và tích vô hướng của hai cặp là phần thực của $\bar q\,k$, với $\bar q$ là liên hợp của $q$. Liên hợp đổi dấu góc, nên $\overline{q e^{im\theta}}\;k e^{in\theta}=\bar q\,k\,e^{i(n-m)\theta}$: phép trừ vị trí hiện ra ngay trong số mũ. Nhìn vậy thì mỗi head đang tự học một hàm của khoảng cách, ghép từ những sóng có tần số cho trước, như một chuỗi Fourier.
:::

Giờ thử nghĩ tới kim chậm nhất. Trong một chuỗi huấn luyện ngắn, có khi nó chưa đi hết nổi một vòng. [PE3](lesson:pe-context-extension) bắt đầu từ đúng chiếc kim đó.

[[27 summary]]
.items
- Với $q$ và $k$ cố định, RoPE đưa vị trí vào điểm số chỉ qua hiệu $n-m$. Nội dung vẫn quyết định phần còn lại, và điểm số có thể dao động theo khoảng cách.
- Cách ghép cặp, số chiều được xoay và tần số là một phần của checkpoint. Khớp shape chưa đủ.
- Token mới xoay theo vị trí thật trong văn bản, và K trong cache chỉ được xoay một lần.
- Đổi quy tắc vị trí có thể làm đổi cả hidden state ở tầng sâu, nên cache cũ thường không cứu được bằng cách xoay lại.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Cho $q=(1,2)$, $k=(3,4)$, $m=1$, $n=3$, $\theta=\pi/2$. Tích vô hướng sau khi xoay bằng bao nhiêu?
*A) $-11$
B) $11$
C) $-2$
D) $0$
E: Query thành $(-2,1)$, key thành $(4,-3)$, tích là $-8-3=-11$. Khi chưa xoay, tích là $11$; hiệu vị trí 2 ứng với nửa vòng nên dấu đảo lại.

Q: Đẳng thức "điểm số chỉ phụ thuộc $n-m$" cần giữ cố định điều gì?
A) Tổng độ dài của chuỗi
*B) Vector $q$, $k$ gốc cùng tần số và cách ghép cặp
C) Toàn bộ hidden state, kể cả khi văn bản bị sửa
D) Kích thước của KV cache
E: Phép xoay chỉ lo phần vị trí. Nếu văn bản đổi làm $q$ hoặc $k$ gốc đổi theo thì điểm số vẫn thay đổi.

Q: Cache đang giữ K đã xoay đúng vị trí. Thêm một token mới thì phải làm gì?
A) Xoay lại toàn bộ K theo độ dài mới
B) Đặt token mới ở vị trí 0 vì nó là phần tử đầu của tensor
*C) Xoay K mới theo vị trí thật của nó, để yên K cũ
D) Lấy số thứ tự ô nhớ làm vị trí
E: K cũ đã mang đúng góc của mình, xoay thêm lần nữa sẽ sai. Token mới đứng sau toàn bộ phần đã xử lý, dù tensor chỉ dài một.

Q: Đang chạy thì đổi quy tắc tần số vì chuỗi đã dài. Xoay lại K cũ theo tần số mới có luôn đủ không?
A) Đủ, vì phép xoay đảo ngược được
B) Đủ, nếu shape của K không đổi
C) Đủ, nếu giữ nguyên V
*D) Không, vì hidden state ở tầng sâu cũng đã được tính bằng attention cũ
E: K ở tầng sâu sinh ra từ hidden state, mà hidden state phụ thuộc attention của các tầng trước. Sửa góc xoay không sửa được phần đầu vào đó.

Q: Kim có $\omega=0{,}1$ dễ nhầm khoảng cách 63 với khoảng cách nào nhất?
A) 1
B) 31
C) 10
*D) 0
E: $63\times0{,}1=6{,}3$ radian, xấp xỉ trọn một vòng $2\pi$, nên kim gần như quay về chỗ cũ.
[[/]]
