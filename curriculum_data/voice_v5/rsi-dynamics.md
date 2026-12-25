@lesson rsi-dynamics | SI6 | Động Lực Của Tự Cải Tiến: Lợi Suất, Nút Cổ Chai Và Mắt Xích Yếu
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.formula.p.h3.p.p.p.h3.p.ul.p.h3.p.p.h3.p.h3.ul.code.conceptlab.summary.reflist.quiz
@title
Tự cải tiến sẽ bùng nổ hay chậm lại? Hai phương trình để đọc các dự báo
@short
Bùng nổ hay chậm lại?
@lede
Hai kịch bản gần như trùng nhau trong nửa năm đầu. Rồi một bên vọt lên vô hạn, bên kia dừng ở khoảng 1,5 lần tốc độ hôm nay. Con số nào phân biệt được chúng?
@studio
- Hai người cùng nhìn một đường cong đang dốc lên mà đoán hai tương lai khác hẳn nhau. Giải thích chuyện này cho một người không học kinh tế.
- Với gia tốc $0{,}48$ và đầu vào tăng $1{,}4$ mỗi năm, tính số hạng phản hồi khi $\lambda=0{,}3$. Kịch bản này thuộc phía nào?
- Chọn một dự báo về tương lai AI mà bạn từng đọc. Nó giả định $\lambda$, $\beta$, $\sigma$ bằng bao nhiêu, và phần nào nó không nói ra?
@body

[[0 meaning]]
.why Từ SI1 bạn biết mọi chuyện nằm ở tỉ số giữa các vòng. Nhưng ngoài đời, tỉ số ấy do đâu mà có? Bài này dùng hai phương trình ngắn để tách phần do AI tự giúp mình khỏi phần do con người đổ thêm máy, thêm tiền.
.learn
- Đọc dấu của $\lambda s_K-\beta$ và nói được nó quyết định điều gì.
- Tính mức trần của nghiên cứu khi máy tính là nút cổ chai.
- Đặt bốn câu hỏi cho bất kỳ dự báo nào về tự cải tiến.
.pre SI1 về tỉ số giữa các vòng, U6 về đường cong chữ S và việc hai đường cùng khớp mà dự báo khác nhau.
.next SI7 về cách kiểm tra một hệ tự cải tiến bằng thí nghiệm.
[[/]]

## SI6.1 | Hai người, một đồ thị, hai tương lai

Tốc độ tiến bộ của AI đang tăng. Người thứ nhất nhìn đồ thị và nói: đó là phản hồi, AI đang giúp làm ra AI, sắp bùng nổ rồi. Người thứ hai nhìn đúng đồ thị ấy và nói: đó là vì ta đổ thêm máy và người, hết tiền thì chậm lại thôi. Cả hai giải thích quá khứ tốt ngang nhau. Vậy họ bất đồng ở đâu, và số liệu nào phân xử được?

Ta mượn mô hình từ bài nói [Recursive Self-Improvement and the Pace of AI Progress](https://web.stanford.edu/~chadj/slides-rsi.pdf) của Chad Jones và cộng sự (12/2026). Có hai điều nên biết trước khi dùng. Bài nói thuộc The Anthropic Institute, tức là từ một bên đang làm ra chính các mô hình được bàn tới, nên bạn hãy đọc cùng với nguồn độc lập. Và nhóm tác giả nhấn mạnh rằng các kết quả là kịch bản, không phải xác suất.

[[4 anim]]
% scene=takeoff id=anim-rsi-dynamics-1
.lens Dừng ở mốc nửa năm và thử đoán đường nào sẽ bùng nổ. Sau đó mới chạy tiếp.
[[/]]

## SI6.2 | Ý tưởng ngày càng khó tìm

Bắt đầu từ phía bi quan. Những ý tưởng dễ thường được tìm ra trước, càng về sau càng phải đào sâu. Gọi $Q$ là chất lượng của công thức làm ra AI, $R$ là lượng nghiên cứu bỏ vào, và $\dot Q/Q$ là tốc độ tiến bộ tính theo phần trăm:

[[7 formula]]
% công thức (giữ nguyên): \frac{\dot Q}{Q}=\bar q\,R^{\lambda}\,Q^{-\beta}
.cap Tốc độ tiến bộ tăng theo lượng nghiên cứu, và giảm dần khi công thức đã tốt sẵn. $\bar q$ chỉ là hằng số tỉ lệ.
[[/]]

Hai số mũ mang hết ý nghĩa. $\lambda$ cho biết nỗ lực thêm vào có đáng không. Nếu $\lambda=0{,}5$, gấp bốn lượng nghiên cứu chỉ làm tốc độ gấp $4^{0{,}5}=2$ lần, vì nhiều người làm trùng việc của nhau. Còn $\beta$ đo mức cạn dần: $Q$ càng cao thì cải thiện thêm 1% càng khó.

## SI6.3 | Nhưng AI giỏi hơn thì nghiên cứu cũng nhanh hơn

Giờ tới phía lạc quan. Nghiên cứu cần máy và người. Khi AI giỏi lên, mỗi giờ máy làm được nhiều việc nghiên cứu hơn, nên $R$ cũng tăng theo $Q$. Gọi $s_K$ là phần đóng góp của máy vào nghiên cứu, $g=\dot Q/Q$ là tốc độ tiến bộ, và $g_\kappa$ là tốc độ mà ta đổ thêm đầu vào.

Lấy log hai vế của phương trình trước, các số mũ rơi xuống thành hệ số:

$$\ln g=\ln\bar q+\lambda\ln R-\beta\ln Q$$

Giờ đạo hàm theo thời gian. $\ln\bar q$ là hằng số nên biến mất. Đạo hàm của $\ln Q$ là tốc độ tăng theo phần trăm của $Q$, tức chính $g$. Đạo hàm của $\ln R$ cũng vậy, mà $R$ tăng nhờ hai nguồn: ta đổ thêm đầu vào ($g_\kappa$), và AI giỏi lên làm cho phần máy năng suất hơn ($s_K\,g$). Thay vào rồi gom các số hạng có $g$ lại:

[[11 formula]]
% công thức (giữ nguyên): \frac{d\ln g}{dt}=\underbrace{\lambda\,g_\kappa}_{\text{thêm đầu vào}}+\underbrace{(\lambda s_K-\beta)}_{\text{phản hồi}}\,g
.cap Vế trái là gia tốc: tốc độ tiến bộ đang tăng nhanh cỡ nào. Nó gồm phần con người đẩy vào và phần AI tự đẩy mình.
[[/]]

Mọi chuyện nằm ở **dấu của** $\lambda s_K-\beta$. Nếu nó dương, tiến bộ làm cho tiến bộ nhanh hơn, và tốc độ vọt lên vô hạn trong một thời gian hữu hạn. Nếu nó âm, ý tưởng cạn nhanh hơn mức AI giúp được. Khi ấy tốc độ tiến tới một mức ổn định mới, cao hơn hôm nay nhưng không bùng nổ.

## SI6.4 | Cùng quá khứ, khác tương lai

Vậy chỉ cần đo xem phản hồi dương hay âm là xong? Rắc rối bắt đầu từ đây. Theo bài nói, gia tốc đo được khoảng 0,48 mỗi năm, còn đầu vào tăng khoảng 1,4 mỗi năm trên thang log. Lấy tốc độ hôm nay làm đơn vị ($g=1$), phương trình trở thành $0{,}48=1{,}4\lambda+\text{phản hồi}$. Một phương trình mà có tới hai ẩn.

Thử hai giá trị của $\lambda$. Nếu $\lambda=0{,}1$, đầu vào chỉ giải thích được 0,14, nên phản hồi phải là $+0{,}34$. Trong mô hình rút gọn này, tốc độ bùng nổ sau khoảng 2,5 năm. Nếu $\lambda=1$, đầu vào giải thích tới 1,4, nên phản hồi là $-0{,}92$. Tốc độ sẽ ngừng tăng khi hai phần cân nhau, $1{,}4=0{,}92\,g$, tức ở $g\approx1{,}52$ lần hôm nay.

Hai tương lai cách nhau một trời một vực, mà lúc đầu lại trông rất giống. Sau nửa năm, tốc độ là 1,30 và 1,21. Sau một năm là 1,81 và 1,35. Sai số khi đo bằng benchmark đủ lớn để che mất khoảng cách ấy trong thời gian đầu. Vì vậy, một đường cong đang dốc lên **chưa** đủ để kết luận là sắp bùng nổ. Ta phải biết $\lambda$, và cho tới nay $\lambda$ được ước lượng rất thiếu chắc chắn.

:::far Một phương trình, hai ẩn
[LA1](lesson:la-spaces) đã gặp cảnh này: ít phương trình hơn số ẩn thì có cả một đường nghiệm, và chép thêm một hàng tỉ lệ với hàng cũ không làm nghiệm hẹp lại. Đo kỹ hơn gia tốc hôm nay cũng chỉ là chép lại hàng cũ. Ta cần một hàng khác hướng, như một giai đoạn đầu vào ngừng tăng: khi ấy $g_\kappa=0$, và gia tốc còn lại chính là phản hồi. [U6](lesson:u-scalerl) khuyên cùng một điều khi hai đường cong cùng khớp dữ liệu: hãy đo ở chỗ chúng nói khác nhau.
:::

## SI6.5 | Một nghìn nhà nghiên cứu ảo, vẫn ngần ấy máy

Mô hình trên coi $s_K$, phần đóng góp của máy, là một con số cố định. Thật ra nó tùy vào việc máy và người có thay được cho nhau không. Giả sử AI thay được mọi nhà nghiên cứu. Số "người" tăng 1.000 lần, còn số máy để chạy thí nghiệm giữ nguyên. Lượng nghiên cứu tăng bao nhiêu? Kinh tế học đo mức thay thế ấy bằng độ co giãn thay thế $\sigma$, trong một công thức gọi là hàm sản xuất CES. Lab tính với hai bên đóng góp ngang nhau:

- $\sigma=2$, thay thế nhau tốt: người gấp 10 cho nghiên cứu gấp 4,33, người gấp 1.000 cho gấp 266.
- $\sigma=1$, trường hợp ở giữa: gấp 3,16 và gấp 31,6.
- $\sigma=0{,}5$, phải có cả hai mới làm được việc: người gấp 10 chỉ cho gấp 1,82, và dù thêm bao nhiêu người cũng không vượt quá gấp 2.

Dòng cuối là hình ảnh của một căn bếp có đúng một cái lò. Thuê thêm đầu bếp thì được, nhưng món vẫn phải xếp hàng chờ lò. Khi $\sigma<1$, thí nghiệm thành nút cổ chai, và chỉ riêng phần mềm thì không tạo ra bùng nổ.

:::slow Vì sao thêm người mãi mà không quá gấp hai?
Với $\sigma=0{,}5$, bạn có thể tính bằng thời gian. Mỗi thí nghiệm cần một giờ người làm rồi một giờ máy chạy, tổng cộng hai giờ.

Người nhanh gấp 10 thì phần của người còn $0{,}1$ giờ, phần của máy vẫn một giờ. Tổng là $1{,}1$ giờ, nhanh gấp $2/1{,}1\approx1{,}82$. Người nhanh vô hạn thì vẫn còn một giờ chờ máy, tức nhanh đúng gấp 2.
:::

Vậy $\sigma$ thật là bao nhiêu? [Whitfill và Wu](https://arxiv.org/abs/2507.23181) thử ước lượng từ dữ liệu bốn phòng thí nghiệm giai đoạn 2014–2024. Một cách đặt mô hình cho kết quả là máy và người thay thế nhau. Cách khác, có tính tới quy mô của các thí nghiệm ở mức tiên phong, lại cho kết quả là chúng bổ sung nhau. Dữ liệu hiện có chưa phân xử được.

## SI6.6 | Mắt xích yếu nhất giữ nhịp

Phép tính giờ người, giờ máy ấy lặp lại ngay bên trong phần việc của người. Nghiên cứu gồm nhiều việc: viết mã, đọc tài liệu, chọn câu hỏi, chờ thí nghiệm. AI tiến rất nhanh ở những việc chấm được đúng sai, và chậm hơn ở những việc cần óc phán đoán, cần gu. Khi việc nhanh trở nên gần như miễn phí, thời gian dồn hết vào việc chậm. Về lâu dài, việc chậm nhất quyết định tốc độ chung.

Bài nói minh họa bằng những kịch bản mà chỉ 2% công việc thuộc loại khó cải thiện: tiến bộ vọt lên một thời gian, rồi chậm lại. Vì vậy hãy cẩn thận khi nghe câu "AI đã tự động hóa 90% việc viết mã". Mười phần trăm còn lại có thể đang giữ nhịp cho cả hệ thống.

## SI6.7 | Nếu muốn làm chậm lại thì kéo cần nào?

Phương trình ở SI6.3 có hai số hạng, nên cũng có hai cái cần để kéo. **Đóng băng đầu vào** xóa số hạng thứ nhất. Khi phản hồi âm, cách này rất mạnh. Khi phản hồi dương, nó chỉ làm chậm chứ không ngăn được, vì số hạng thứ hai vẫn tự đẩy.

**Chờ một thời gian** trước khi dùng mô hình mới để làm nghiên cứu thì làm yếu số hạng thứ hai. Ta không biết chắc mình đang ở thế giới nào, nên nhóm tác giả gợi ý rằng hai cách này có thể cần dùng cùng nhau.

## SI6.8 | Bốn câu hỏi cho một dự báo

Lần tới gặp một bài viết quả quyết về tương lai của AI, bạn thử hỏi nó:

- Nó giả định $\lambda$, $\beta$, $\sigma$ bằng bao nhiêu, và lấy từ đâu?
- Nó đo tiến bộ bằng gì? Benchmark dễ chấm có thể tăng nhanh hơn năng lực dùng thật.
- Khi đổi giả định, khoảng kết quả rộng bao nhiêu? Một con số duy nhất gần như luôn che đi điều quan trọng.
- Nó có phân biệt "nhanh hơn" với "bùng nổ" không? Hai chuyện này bắt đầu trông giống hệt nhau.

[[28 code]]
.title SI6 · Cùng gia tốc hôm nay, bốn tương lai
.prompt Chọn $\lambda=0{,}25$, tính tay phần đầu vào và phần phản hồi, rồi đoán kịch bản này bùng nổ hay ổn định trước khi chạy. Sau đó tìm giá trị $\lambda$ nằm đúng ranh giới giữa hai số phận.
.explain Hai con số 0,48 và 1,4 lấy từ bài nói. Phần còn lại là mô hình rút gọn, giữ mọi hệ số cố định suốt thời gian. Các mốc năm vì thế chỉ cho thấy hình dạng của từng kịch bản, đừng đọc chúng như lời tiên đoán.
[[/]]

[[29 conceptlab]]
% model=stability id=clab-rsi-dynamics
.lens Cùng một phương trình có thể tắt dần hoặc vọt lên. Kéo hệ số phản hồi đi qua mốc 0 và nhìn chỗ nó đổi tính.
[[/]]

[[30 summary]]
.items
- Dấu của phản hồi $\lambda s_K-\beta$ quyết định tương lai xa: dương thì vọt lên, âm thì dừng ở một mức mới.
- Một đường cong đang dốc lên chưa cho biết đó là phản hồi hay chỉ là đổ thêm đầu vào.
- Khi máy và người khó thay thế nhau, thêm vô hạn nhà nghiên cứu ảo vẫn đụng trần.
[[/]]

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[32 quiz]]
.qs
Q: Khi $\lambda s_K-\beta$ âm, về lâu dài tốc độ tiến bộ thế nào?
*A) Tiến tới một mức ổn định
B) Về đúng 0 ngay lập tức
C) Dao động mãi
D) Bùng nổ trong thời gian hữu hạn
E: Tốc độ càng cao thì số hạng phản hồi âm càng kéo mạnh, cho tới khi cân bằng với phần đẩy từ đầu vào.

Q: Gia tốc là 0,48, đầu vào tăng 1,4 mỗi năm, và $\lambda=0{,}1$. Phản hồi phải bằng bao nhiêu?
A) $-0{,}92$
*B) $+0{,}34$
C) $+0{,}48$
D) 0
E: Đầu vào giải thích $1{,}4\times0{,}1=0{,}14$, phần còn lại là $0{,}48-0{,}14=0{,}34$. Con số $-0{,}92$ ứng với $\lambda=1$.

Q: Với $\sigma=0{,}5$, số máy cố định, số nhà nghiên cứu ảo tăng 1.000 lần. Lượng nghiên cứu tăng bao nhiêu?
A) Khoảng 266 lần
B) 1.000 lần
*C) Gần 2 lần
D) Khoảng 32 lần
E: Máy và người phải đi cùng nhau, nên thiếu máy thì thêm người cũng đụng trần. Mức 266 và 32 lần ứng với $\sigma=2$ và $\sigma=1$.

Q: Vì sao nhìn nửa năm đầu chưa phân biệt được hai kịch bản?
A) Vì benchmark không cho ra con số
*B) Vì tốc độ 1,30 và 1,21 cách nhau ít hơn sai số đo
C) Vì hai đường trùng nhau mãi mãi
D) Vì cả hai đều đang giảm
E: Khác biệt lớn chỉ lộ ra về sau, khi số hạng phản hồi đã tích đủ. Đó là lý do phải ước lượng $\lambda$ thay vì chỉ nhìn đường cong.

Q: Theo ý tưởng mắt xích yếu, tốc độ dài hạn do đâu quyết định?
*A) Phần việc cải thiện chậm nhất
B) Phần việc dễ chấm nhất
C) Số lượng benchmark
D) Trung bình cộng của mọi việc
E: Việc nhanh trở nên gần như miễn phí, nên thời gian dồn hết vào việc chậm.

Q: Đóng băng đầu vào có tác dụng mạnh nhất ở thế giới nào?
A) Không thế giới nào
B) Thế giới có phản hồi dương
C) Thế giới có phản hồi vô hạn
*D) Thế giới có phản hồi âm
E: Khi phản hồi âm, đầu vào là thứ duy nhất đang đẩy, bỏ nó đi thì tốc độ giảm dần. Khi phản hồi dương, tốc độ vẫn tự tăng.
[[/]]
