@lesson pe-context-extension | PE3 | Mở Rộng Context cho RoPE: Position Interpolation, Đổi Base & YaRN
@sig meaning.h3.p.p.p.anim.h3.p.p.h3.p.formula.p.h3.p.formula.p.p.h3.p.p.h3.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Kéo dài ngữ cảnh cho RoPE: nên làm chậm kim nào?
@short
Kéo dài ngữ cảnh cho RoPE
@lede
Mô hình học với văn bản 1000 token, còn bạn cần đọc 4000. Coi mỗi cặp tọa độ của RoPE là một kim đồng hồ, bài toán trở thành: kim nào phải chạy chậm lại, và chậm bao nhiêu?
@studio
- Giải thích vì sao RoPE gặp khó với văn bản dài, chỉ dùng hình ảnh ba kim giờ, phút, giây. Kim nào gây rắc rối và vì sao?
- Với $D=8$, $L=1000$, $s=4$, tự tính bốn hệ số co của cách đổi base và bốn hệ số của YaRN. Kim nào nhận cách xử lý khác nhau nhất giữa hai phương pháp?
- Bạn định kéo dài ngữ cảnh một mô hình lên 4 lần. Viết kế hoạch đánh giá, trong đó có ít nhất một phép thử phân biệt được "tìm thấy thông tin ở xa" với "dùng được thông tin ở xa".
@body

[[0 meaning]]
.why Kéo dài ngữ cảnh hay được giới thiệu như một công thức bí hiểm thêm vào file cấu hình. Thật ra có ba cách chính, và cả ba đều trả lời cùng một câu hỏi: trong những kim đồng hồ của RoPE, kim nào phải chậm lại và chậm bao nhiêu. Nắm câu hỏi ấy, bạn sẽ biết mỗi cách đánh đổi điều gì.
.learn
- Tính bước sóng của từng kim và tìm ra những kim chưa quay hết vòng khi huấn luyện.
- So sánh hệ số co của ba phương pháp trên cùng một ví dụ $D=8$.
- Giải thích vì sao đổi tần số giữa chừng làm KV cache hỏng.
.pre PE2 về phép xoay và lý do RoPE cần cả kim nhanh lẫn kim chậm; AT1 về temperature của softmax.
.next KV3 về lúc nào cache còn dùng lại được; MT4 về dữ liệu và cách đánh giá ngữ cảnh dài.
[[/]]

## PE3.1 | Mô hình học ở 1000 token, bạn muốn dùng ở 4000

[PE2](lesson:pe-rotary) cho thấy RoPE xoay từng cặp tọa độ một góc tỉ lệ với vị trí. Công thức ấy tính được ở mọi vị trí, nên chạy 4000 token không gặp lỗi nào. Vậy mà chất lượng thường sụp.

Muốn biết vì sao, hãy nghĩ mỗi cặp tọa độ như một kim đồng hồ. Kim nhanh quay hết vòng sau vài token và cho biết khoảng cách gần. Kim chậm cần hàng nghìn token mới đi hết một vòng và cho biết khoảng cách xa. Trong 1000 token huấn luyện, kim chậm nhất mới đi được một đoạn cung ngắn. Tới token 4000, nó chỉ vào những góc mô hình **chưa từng thấy**.

Ta đặt số vào để thấy rõ. Với $D=8$ và base $10\,000$, bốn cặp có tần số $1$, $0{,}1$, $0{,}01$ và $0{,}001$ radian mỗi token. Lấy $2\pi$ chia cho từng tần số, ta được *bước sóng*, tức số token để quay hết một vòng: khoảng $6{,}3$, $63$, $628$ và $6283$.

So với độ dài huấn luyện 1000, ba kim đầu đều đã quay trọn ít nhất một vòng nên đã đi qua mọi góc. Kim thứ tư thì mới tới 1 radian. Ở 4000 token, nó tới 4 radian, xa hẳn vùng quen thuộc. Rắc rối nằm ở kim chậm, và ba phương pháp dưới đây khác nhau ở cách đối xử với nó.

:::far Hàm vẫn trả lời ở nơi chưa ai dạy nó
Một mạng nơ-ron không có nút "tôi chưa gặp trường hợp này". Đưa cho nó góc 4 radian, nó vẫn cho ra một điểm số trông bình thường. Offline RL ở O1 gặp đúng chuyện ấy: $Q$ vẫn chấm điểm một hành động mà dữ liệu không có, và gọi đó là lỗi ngoại suy. Cách chữa cũng cùng một ý: offline RL thường giữ policy ở gần dữ liệu, còn ba phương pháp dưới đây kéo góc về gần vùng đã học.
:::

[[5 anim]]
% scene=clocks id=anim-pe-context-extension-1
.lens So bốn lựa chọn và nhìn kim thứ tư: nó có vượt ra khỏi vùng xanh, tức vùng góc đã học, hay không?
[[/]]

## PE3.2 | Cách 1: Position Interpolation, nén cả thước đo

Cách thẳng thắn nhất là chia mọi vị trí cho $s=4$. Token 4000 giờ mang góc của token 1000 cũ, nên không kim nào ra khỏi vùng đã học. Đó là ý tưởng của Chen và cộng sự, viết tắt là PI, và cũng là phép nén $t/s$ bạn đã gặp ở PE2.

Nhưng ta vừa làm chậm *mọi* kim, kể cả những kim không gây rắc rối. Trước đây hai token cạnh nhau lệch 1 radian ở kim nhanh nhất, giờ chỉ còn 0,25 radian. Mô hình đã quen nhận ra "ngay trước" và "trước hai chữ" nhờ những góc lớn, nay phải đọc lại chúng từ những góc nhỏ xíu. Vì vậy phương pháp này thường đi kèm một đoạn fine-tuning ngắn.

## PE3.3 | Cách 2: đổi base, chỉ làm chậm kim chậm

Nếu chỉ kim chậm có vấn đề, sao không để yên kim nhanh? Ta muốn kim nhanh nhất giữ nguyên tốc độ, còn kim chậm nhất chậm đúng $s$ lần. Tần số của RoPE sinh ra từ một con số duy nhất là base $b$: kim $j$ có $\theta_j=b^{-2j/D}$. Kim đầu có $j=0$ nên tần số luôn bằng $1$, thay base nào cũng vậy. Thế là chỉ còn một điều kiện ở kim cuối, $j=D/2-1$. Thay $b$ bằng $b'$ thì tốc độ của nó nhân với $(b'/b)^{-(D-2)/D}$. Cho số này bằng $1/s$ rồi giải ra, ta được $b'$.

[[11 formula]]
% công thức (giữ nguyên): b'=b\cdot s^{D/(D-2)},\qquad \theta'_j=\theta_j\cdot s^{-2j/(D-2)},\quad j=0,\dots,\tfrac D2-1
.cap Kim $j$ chậm lại theo hệ số $s^{-2j/(D-2)}$: bằng 1 ở kim đầu, giảm dần, và đúng $1/s$ ở kim cuối.
[[/]]

Kiểm tra với $D=8$, $s=4$. Kim đầu $j=0$ có hệ số $4^0=1$. Kim cuối $j=3$ có hệ số $4^{-6/6}=1/4$. Hai kim ở giữa nhận $4^{-2/6}\approx0{,}630$ và $4^{-4/6}\approx0{,}397$.

Cách này thường được gọi là NTK-aware scaling. Kim nhanh giữ nguyên nên mô hình vẫn phân biệt tốt các token gần nhau. Đổi lại, những kim ở giữa bị nén chưa tới $s$ lần. Kim nào trong số đó chưa quay hết vòng lúc huấn luyện thì vẫn có thể vượt một chút ra ngoài vùng góc đã thấy.

## PE3.4 | Cách 3: YaRN, hỏi từng kim đã quay bao nhiêu vòng

Cách 2 nén theo thứ tự của kim. YaRN hỏi thẳng điều ta thật sự quan tâm: trong độ dài huấn luyện $L$, kim này đã quay được bao nhiêu vòng? Gọi số vòng đó là $r$, bằng $L$ chia cho bước sóng.

Kim có $r$ lớn đã gặp mọi góc nhiều lần, cứ để yên. Kim có $r$ dưới 1 chưa đi hết một vòng, nén đủ $s$ lần. Ở giữa thì pha trộn dần từ kiểu này sang kiểu kia, với hai ngưỡng $\alpha$ và $\beta$.

[[15 formula]]
% công thức (giữ nguyên): \gamma=\operatorname{clip}\!\left(\frac{r-\alpha}{\beta-\alpha},0,1\right),\qquad \frac{\theta'}{\theta}=\frac{1-\gamma}{s}+\gamma
.cap $\gamma$ là mức "để yên": bằng 1 thì kim giữ nguyên tốc độ, bằng 0 thì kim chậm lại đủ $s$ lần.
[[/]]

Phép $\operatorname{clip}$ giữ $\gamma$ trong đoạn từ 0 tới 1: quay quá $\beta$ vòng thì coi như 1, chưa tới $\alpha$ vòng thì coi như 0. Với bốn kim của ta, lấy $\alpha=1$, $\beta=32$, $L=1000$, $s=4$. Bốn kim có $r$ lần lượt khoảng $159$, $15{,}9$, $1{,}59$ và $0{,}159$. Kim đầu vượt xa ngưỡng 32 nên hệ số là $1$. Kim thứ hai có $\gamma=(15{,}9-1)/31\approx0{,}48$, cho hệ số khoảng $0{,}611$. Hai kim sau nhận $0{,}264$ và $0{,}25$.

Chỗ khác nhất so với cách 2 là kim thứ ba: $0{,}264$ thay vì $0{,}397$. Nó mới quay chưa tới hai vòng nên YaRN nén nó gần hết cỡ.

YaRN còn chỉnh thêm một thứ. Ngữ cảnh dài gấp bốn nghĩa là softmax phải chia trọng số cho nhiều token hơn, và attention dễ bị loãng. Bài báo đề xuất nhân cả cos và sin với $0{,}1\ln(s)+1$, tức khoảng $1{,}139$ khi $s=4$. Vì query và key cùng được nhân, tích vô hướng tăng theo bình phương của số này, và softmax nhọn trở lại. Theo cách nói ở AT1, đó là hạ temperature xuống một chút. Tác giả tìm ra công thức ấy bằng cách khớp với thực nghiệm, không suy từ lý thuyết.

## PE3.5 | Đổi tần số giữa chừng thì cache hỏng

Giả sử request đang chạy, chuỗi vượt quá 1000 token, và bạn quyết định bật hệ số mới. Key trong KV cache đã xoay theo tần số cũ. Query mới xoay theo tần số mới. Hai bên cầm hai cây thước khác nhau, nên mọi khoảng cách giữa chúng đều đọc sai.

Có hai cách an toàn: cố định hệ số ngay từ đầu request, hoặc tính lại K từ token gốc. Chỉ xoay lại K cũ thì chưa đủ, như PE2 đã nói: ở tầng sâu, hidden state sinh ra K cũng đã được tính bằng thước cũ. Những biến thể "dynamic", đổi $s$ theo độ dài hiện tại, phải nói rõ quy tắc ở đúng điểm này. [KV3](lesson:kv-validity) có danh sách điều kiện để cache còn dùng được.

Khi lưu checkpoint, hãy lưu đủ base, $D$, $s$, $\alpha$, $\beta$, độ dài huấn luyện gốc và hệ số attention. Thiếu một trường, chương trình có thể vẫn nạp bình thường. Chất lượng chỉ kém dần khi văn bản dài ra, và đó là kiểu lỗi rất khó lần ra gốc.

## PE3.6 | Chạy dài hơn có phải là hiểu dài hơn?

Mô hình đã chạy ở 4000 token mà không nói linh tinh. Chạy được mới là nấc thấp nhất trong ba nấc kiểm tra ở PE2. Để biết nó có dùng được phần văn bản xa không, hãy thử theo bốn hướng:

- **Tìm một câu được giấu** trong văn bản dài. Đây là bài dễ nhất. Điểm cao cho thấy mô hình với tới được vị trí xa.
- **Ghép nhiều chi tiết nằm cách xa nhau.** Khó hơn nhiều, và gần với nhu cầu thật hơn.
- **Làm lại bộ đánh giá ngắn.** Độ dài cũ không được kém đi, mà cách 1 thì làm mờ khoảng cách gần.
- **Xoay vòng chỗ đặt thông tin**, khi ở đầu, khi ở giữa, khi ở cuối. Điểm trung bình có thể che mất một vùng giữa rất yếu.

Cả ba phương pháp trong bài chỉ sửa *thước đo vị trí*. Chúng không dạy mô hình thói quen lật lại thông tin ở xa. Thói quen ấy phải học từ dữ liệu có những mối liên hệ xa thật sự, và đó là chủ đề của [MT4](lesson:mt-long-context).

Có một phép kiểm rất rẻ nên làm trước mọi benchmark. Lấy một văn bản ngắn, đo loss với cấu hình gốc rồi với cấu hình đã kéo dài. Nếu loss ở độ dài cũ đã tăng rõ, thước đo khoảng cách gần đang bị hỏng, và bạn chưa cần tốn công chạy tới 4000 token.

[[25 code]]
.title PE3 · Bốn chiếc kim, ba cách nén
.prompt Trước khi chạy, hãy lập bảng bốn kim trên giấy: tần số, bước sóng, số vòng quay được trong 1000 token, rồi hệ số co của từng phương pháp. Sau đó thử đổi $L$ thành $8000$ và đoán hệ số YaRN của kim nào sẽ thay đổi.
.explain Bảng in ra cho thấy PI nén mọi kim như nhau, NTK nén dần từ nhanh tới chậm, còn YaRN nén theo số vòng đã quay. Đây là ví dụ tám chiều tự đặt để kiểm tra phép tính, chưa nói gì về chất lượng của một mô hình thật.
[[/]]

[[26 conceptlab]]
% model=rope id=clab-pe-context-extension
.lens Mọi cách kéo dài trong bài đều là đổi tần số $\omega$. Hãy đổi $\omega$ rồi dời cả hai token: tích vô hướng vẫn đứng yên, vì nó chỉ phụ thuộc khoảng cách.
[[/]]

[[27 summary]]
.items
- Kim chậm chưa quay hết vòng khi huấn luyện sẽ gặp góc lạ khi văn bản dài ra. Đó là gốc của vấn đề.
- Position Interpolation nén mọi kim như nhau. Đổi base giữ nguyên kim nhanh. YaRN nén từng kim theo số vòng nó đã quay.
- Đổi tần số là đổi mô hình: K trong cache phải tính lại, và mọi tham số co giãn phải đi cùng checkpoint.
- Với tới thông tin ở xa và dùng được nó là hai khả năng khác nhau, cần hai loại phép thử.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Một kim có tần số $0{,}001$ radian mỗi token. Nó quay hết một vòng sau khoảng bao nhiêu token?
A) 1000
B) 628
*C) 6283
D) 159
E: Một vòng là $2\pi$ radian, và $2\pi/0{,}001\approx6283$. Sau 1000 token nó mới đi được 1 radian.

Q: Position Interpolation với $s=4$ làm gì với kim nhanh nhất?
*A) Góc lệch giữa hai token cạnh nhau chỉ còn 1/4
B) Giữ nguyên, vì kim này không gây rắc rối
C) Cho nó quay nhanh gấp 4
D) Bỏ hẳn kim đó
E: Mọi vị trí đều chia cho $s$, nên kim nào cũng chậm lại như nhau. Đó là lý do cách này làm mờ khoảng cách gần.

Q: Đổi base theo quy tắc NTK-aware giữ nguyên tốc độ của kim nào?
A) Kim chậm nhất
B) Tất cả các kim
C) Các kim ở giữa
*D) Kim nhanh nhất
E: Với $j=0$, hệ số $s^{-2j/(D-2)}$ bằng 1. Kim chậm nhất thì chậm lại đủ $s$ lần.

Q: YaRN dựa vào đâu để quyết định nén một kim nhiều hay ít?
A) Loss của từng head
*B) Số vòng kim ấy quay được trong độ dài huấn luyện
C) Tổng số tham số của mô hình
D) Kích thước từ vựng
E: Đại lượng đó là $r$, bằng $L$ chia cho bước sóng. Kim quay nhiều vòng đã gặp mọi góc nên được để yên.

Q: Bạn đổi hệ số tần số khi mô hình đang sinh dở. KV cache cũ thì sao?
A) Vẫn dùng được, vì nội dung token không đổi
B) Dùng được, nếu xoay thêm cả V
*C) Phải tính lại K theo tần số mới
D) Dùng được, nếu chỉnh lại độ nhọn của softmax
E: K cũ mang góc của tần số cũ. So nó với query xoay theo tần số mới thì mọi khoảng cách đều bị đọc sai.

Q: Mô hình tìm đúng một câu được giấu trong văn bản dài. Ta kết luận được gì?
*A) Trong phép thử đó, nó với tới được vị trí xa
B) Nó suy luận tốt trên mọi văn bản dài
C) Chất lượng ở độ dài cũ vẫn như trước
D) Không cần thêm dữ liệu dài khi huấn luyện
E: Tìm lại một câu là bài dễ. Ghép nhiều chi tiết xa nhau và giữ chất lượng ở độ dài cũ cần những phép thử riêng.
[[/]]
