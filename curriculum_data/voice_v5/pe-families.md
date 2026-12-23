@lesson pe-families | PE1 | Các Họ Positional Encoding: Absolute, Sinusoidal, Relative Bias & ALiBi
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Những cách báo cho attention biết vị trí
@short
Các cách mã hóa vị trí
@lede
Mô hình nhận một chồng vector. Token nào đứng trước, token nào đứng sau, và cách nhau bao xa? Có người cộng thêm một vector vị trí, có người trừ bớt điểm của token ở xa. Mỗi cách để lại một dấu vết khác nhau trong điểm attention.
@studio
- Có ba nơi để đưa vị trí vào attention. Giải thích mỗi nơi cho một người bạn bằng một công thức điểm số, và chỉ ra tensor nào mang thông tin vị trí.
- Khai triển điểm số $21$ thành bốn hạng, suy tích vô hướng của hai vector sinusoidal, rồi tính lại ba trọng số ALiBi $4/7$, $2/7$, $1/7$.
- Chọn một mô hình và ghi lại: dùng cách mã hóa nào, đưa vào ở đâu, phần nào được học, dấu của khoảng cách, cách chia bucket, độ dài lúc huấn luyện và lúc đánh giá. Có số liệu nào về chất lượng ở độ dài mới không?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Các cách mã hóa vị trí thường được liệt kê như một danh sách tên gọi. Bài này xếp chúng theo một câu hỏi duy nhất: vị trí đi vào chỗ nào trong phép tính? Trả lời được câu đó, bạn sẽ biết điểm số thay đổi ra sao, và vì sao "tính được ở vị trí xa" chưa có nghĩa là "dùng tốt ở vị trí xa".
.learn
- Khai triển điểm số khi cộng vector vị trí vào đầu vào, và thấy hai hạng chéo mà nhiều người quên.
- Suy ra vì sao tích của hai vector sinusoidal chỉ phụ thuộc khoảng cách.
- Phân biệt bias theo khoảng cách, bucket và mask.
- Tính trọng số ALiBi và giải thích vì sao một token ở xa vẫn có thể thắng.
.pre F6, F7 và AT1 về attention, LA1 về tích vô hướng và phép quay; TF1 về kiến trúc.
.next PE2 đi sâu vào RoPE; KV3 bàn khi nào cache còn dùng lại được.
[[/]]

## PE1.1 | Thứ tự chui vào attention qua cửa nào?

Ở [AT1](lesson:at-operator) ta đã thấy: nếu không có mask và không có thông tin vị trí, xáo trộn các token thì đầu ra chỉ xáo theo. Với attention như vậy, câu văn chỉ là một túi từ.

Mô hình ngôn ngữ thì có causal mask, và mask đã cho mỗi vị trí một tầm nhìn khác nhau. Vì thế câu "bỏ positional encoding thì mô hình mù hẳn thứ tự" là nói quá. Câu hỏi đáng hỏi hơn là: kiến trúc cung cấp loại tín hiệu vị trí nào, và mô hình đã học cách dùng nó ra sao?

Có ba cửa thường gặp:

1. **Cộng vào đầu vào.** Mỗi token nhận thêm một vector vị trí ngay từ đầu.
2. **Sửa điểm số.** Giữ nguyên query và key, chỉ cộng thêm một số tùy theo khoảng cách.
3. **Biến đổi query và key.** Xoay chúng theo vị trí trước khi nhân, như RoPE.

Ba cách này cho ra ba phép tính khác nhau thật sự. Khi gặp một mô hình mới, hãy hỏi: vị trí vào trước hay sau phép chiếu, có đi vào value không, được học hay cố định, và có khác nhau giữa các layer và head không. Câu trả lời quyết định hai checkpoint có thay thế được cho nhau không và cache cần nhớ những gì.

[[5 anim]]
% scene=rope id=anim-pe-families-1
.lens Dời cả hai token đi cùng một đoạn và xem RoPE giữ nguyên đại lượng nào. Đây là ví dụ cho cửa thứ ba.
[[/]]

[[6 conceptlab]]
% model=rope id=pe-families-lab-1
.lens Giữ khoảng cách giữa hai token rồi dời cả hai. Tích vô hướng có đổi không? Sau đó đổi riêng một vị trí để so sánh.
[[/]]

## PE1.2 | Cửa thứ nhất: cộng một vector vị trí

Cách này dễ nghĩ ra nhất. Ta lập một bảng, mỗi vị trí $t$ có một hàng $p_t$ được học, rồi cộng nó vào embedding của token: $x_t+p_t$. Sau đó query và key được chiếu từ tổng ấy như bình thường.

Điểm số giờ trông ra sao? Viết vector theo hàng và gộp hai phép chiếu thành $A=W_QW_K^\top$. Trước khi chia tỉ lệ, điểm giữa vị trí $i$ và $j$ là

$$(x_i+p_i)\,A\,(x_j+p_j)^\top$$

Nhân ra, ta có bốn hạng: nội dung gặp nội dung, nội dung gặp vị trí, vị trí gặp nội dung, và vị trí gặp vị trí. Hai hạng ở giữa hay bị bỏ quên. Lấy ví dụ một chiều với $W_Q=W_K=1$, $x_i=2$, $p_i=1$, $x_j=3$, $p_j=4$. Điểm số là $3\times7=21$, và bốn hạng lần lượt là $6$, $8$, $3$, $4$, cộng lại đúng $21$. Bỏ hai hạng chéo thì chỉ còn $10$, tức là một phép tính khác hẳn.

Vì có hai hạng chéo ấy, ảnh hưởng của vị trí không thể tóm gọn thành một con số chỉ phụ thuộc $i-j$. Bạn cũng không thể lấy $p_i\cdot p_j$ rồi bảo đó là phần vị trí của attention.

Bảng vị trí còn một giới hạn dễ thấy: có $N$ hàng thì chỉ tra được từ $0$ tới $N-1$. Muốn dài hơn, bạn có thể nới bảng, và chương trình sẽ hết báo lỗi. Nhưng các hàng mới chưa từng được học. Chạy không lỗi, đủ bộ nhớ, và dùng được thông tin ở xa là ba chuyện riêng. Con số `context_length` trong file cấu hình chỉ nói về chuyện đầu tiên.

## PE1.3 | Sóng sin: tính ra vị trí thay vì học

Nếu không muốn một cái bảng có giới hạn, ta có thể dùng công thức. Với mỗi tần số $\omega$, lấy một cặp

$$p(t)=(\sin t\omega,\ \cos t\omega)$$

Hãy nghĩ tới đầu kim đồng hồ, cứ thêm một token thì kim quay thêm góc $\omega$. Từ hình ảnh ấy suy ra hai điều. Đi thêm $\delta$ token tương đương với quay thêm góc $\delta\omega$, bất kể đang đứng ở đâu. Và tích vô hướng của hai kim là $\cos((t-s)\omega)$, chỉ phụ thuộc khoảng cách.

Đẹp như vậy, nhưng nhớ rằng vector này vẫn được *cộng vào embedding* rồi đi qua các phép chiếu, giống cửa thứ nhất. Hai hạng chéo vẫn còn đó. Vì vậy cả mô hình không tự động trở nên bất biến khi dời văn bản.

Một kim duy nhất thì quay hết vòng rồi lặp lại, nên người ta dùng nhiều tần số: kim nhanh phân biệt các token sát nhau, kim chậm phân biệt những khoảng xa. Cả nhóm kim mới cho biết vị trí, chứ từng chiều riêng lẻ thì không phải mã số của vị trí nào cả. Máy tính lại chỉ lưu số với độ chính xác hữu hạn.

Công thức tính được ở vị trí 1 triệu cũng dễ như vị trí 10. Mô hình có hiểu vector ấy không lại là câu hỏi khác, tùy nó đã gặp những khoảng cách nào khi huấn luyện.

## PE1.4 | Cửa thứ hai: cộng thẳng vào điểm số

Sao phải vòng qua embedding, khi thứ ta muốn sửa là điểm số? Một nhóm phương pháp cộng thẳng một độ lệch tùy theo khoảng cách:

$$\frac{q_i^\top k_j}{\sqrt{d_k}}+b_h\big(\text{bucket}(i-j)\big)$$

Độ lệch $b_h$ được học và có thể khác nhau ở mỗi head $h$. Học một số riêng cho từng khoảng cách thì tốn, nên người ta gom các khoảng cách vào từng nhóm, gọi là *bucket*. Đây là một nhóm tiêu biểu; có những cách mã hóa tương đối khác sửa cả vector hoặc thêm hạng nội dung gặp vị trí.

Hai khoảng cách chung bucket thì nhận cùng độ lệch. Điều đó chỉ làm *thước đo khoảng cách* thô đi. Token ở rất xa vẫn được nhìn nếu mask cho phép, và nội dung của nó vẫn góp vào điểm số như thường. Đừng nhầm "gom chung bucket" với "cắt bớt ngữ cảnh".

Khi đọc cấu hình, có ba chi tiết dễ sai: khoảng cách tính là $i-j$ hay $j-i$, token tương lai được xử lý ra sao nếu attention nhìn hai chiều, và các bucket được chia cho hai chiều như thế nào.

## PE1.5 | ALiBi: càng xa càng bị trừ điểm

ALiBi đẩy ý tưởng trên tới mức giản dị nhất: chẳng cần học gì, cứ trừ điểm đều theo khoảng cách. Với causal attention, khi $j\le i$, độ lệch là $-m_h(i-j)$, trong đó $m_h>0$ là độ dốc của head $h$. Head dốc nhiều thì thiên về gần, head dốc ít thì nhìn xa hơn.

Ta tính thử. Ba key cách query $0$, $1$, $2$ token, điểm nội dung đều bằng $0$, độ dốc $\ln2$. Mỗi bước lùi xa nhân trọng số thô với $1/2$, nên ba giá trị là $1$, $1/2$, $1/4$. Chia cho tổng $7/4$, ta được $4/7$, $2/7$, $1/7$.

Token xa nhất chỉ còn $1/7$, nhưng nó chưa bị loại. Nếu nội dung của nó khớp đủ mạnh, điểm nội dung sẽ bù lại phần bị trừ và nó thắng. ALiBi tạo ra một *thiên hướng* nghiêng về gần, còn mask mới là thứ cấm hẳn.

Bài báo ALiBi có những thí nghiệm cho mô hình chạy ở độ dài lớn hơn lúc huấn luyện. Kết quả đó gắn với kiến trúc, dữ liệu và bộ độ dốc trong bài. Dùng cho mô hình khác thì bạn cần thử lại.

## PE1.6 | Vậy cách nào tốt nhất?

Đây là câu ai cũng muốn hỏi, và chỉ nhìn tên phương pháp thì không trả lời được. Embedding học được, sóng sin, bias tương đối, ALiBi và RoPE đặt những ràng buộc khác nhau lên phép tính. Muốn so công bằng, bạn phải giữ cùng kiến trúc, cùng ngân sách tham số, cùng độ dài huấn luyện và độ dài đánh giá.

Cũng đừng nghĩ tới việc đổi cách mã hóa trên một mô hình đã huấn luyện như bật tắt công tắc. Trọng số đã quen với tín hiệu cũ, nên thường phải chuyển đổi hoặc huấn luyện thêm.

Lab dưới đây kiểm tra ba phép tính của bài bằng Python thuần. Làm xong, bạn thử trả lời: công thức sóng sin tính được ở mọi $t$, vậy còn thiếu bằng chứng gì để nói mô hình tìm được thông tin ở $t$ rất lớn? [PE2](lesson:pe-rotary) mở cánh cửa thứ ba, RoPE, và cho thấy tính chất khoảng cách đẹp đẽ của nó đòi hỏi những điều kiện nào.

[[23 code]]
.title PE1 · Ba cách đưa vị trí vào, tính bằng số nhỏ
.prompt Tính tay trước: bốn hạng của điểm số khi $x_i=2$, $p_i=1$, $x_j=3$, $p_j=4$; và ba trọng số ALiBi khi điểm nội dung bằng nhau. Sau đó đoán xem token xa nhất chiếm bao nhiêu trọng số nếu điểm nội dung của nó tăng thêm $4$.
.explain Bốn hạng cộng lại đúng bằng điểm tính trực tiếp. Hai dòng về sóng sin trùng nhau vì tích vô hướng chỉ phụ thuộc khoảng cách. Ở dòng áp chót, token xa nhất chiếm khoảng $0{,}9$ trọng số: nội dung đã thắng phần bị trừ vì khoảng cách.
[[/]]

[[24 summary]]
.items
- Cộng vector vị trí vào đầu vào sinh ra bốn hạng, trong đó có hai hạng chéo giữa nội dung và vị trí.
- Tích của hai vector sinusoidal cùng tần số chỉ phụ thuộc khoảng cách, nhưng tính chất ấy không tự truyền lên cả mô hình.
- Bias theo khoảng cách làm nghiêng điểm số, còn mask mới cấm nhìn. Gom bucket chỉ làm thước đo khoảng cách thô đi.
- Tính được vị trí hay đủ bộ nhớ chưa cho biết mô hình dùng tốt độ dài chưa từng huấn luyện.
[[/]]

[[25 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[26 quiz]]
.qs
Q: Trong một chiều, $x_i=2$, $p_i=1$, $x_j=3$, $p_j=4$ và $W_Q=W_K=1$. Điểm số chưa chia tỉ lệ bằng bao nhiêu?
A) $10$
B) $14$
C) $20$
*D) $21$
E: $(2+1)(3+4)=21$. Ai ra $10$ là chỉ cộng $6$ với $4$ và bỏ quên hai hạng chéo $8$ và $3$.

Q: ALiBi với ba key cách $0$, $1$, $2$ token, điểm nội dung bằng nhau, độ dốc $\ln2$. Ba trọng số là gì?
*A) $4/7$, $2/7$, $1/7$
B) $1/3$, $1/3$, $1/3$
C) $1$, $0$, $0$
D) $1/7$, $2/7$, $4/7$
E: Mỗi token xa thêm làm trọng số thô còn một nửa: $1$, $1/2$, $1/4$. Chia cho tổng $7/4$ ra kết quả trên. Token xa bị giảm điểm chứ không bị cấm.

Q: Hai khoảng cách rơi vào cùng một bucket. Attention có coi hai token đó như nhau không?
A) Có, vì chúng nhận cùng độ lệch
*B) Không, chỉ phần độ lệch giống nhau; nội dung và mask vẫn có thể khác
C) Có, trừ khi mô hình dùng thêm RoPE
D) Không, vì token xa hơn bị mask che
E: Bucket làm thước đo khoảng cách thô đi. Điểm nội dung $q^\top k$ vẫn được tính riêng cho từng token.

Q: Công thức sinusoidal tính được ở một vị trí rất xa. Từ đó ta biết chắc điều gì?
A) Mô hình tìm đúng thông tin ở vị trí đó
B) Mô hình không cần huấn luyện với chuỗi dài
*C) Vector vị trí tồn tại ở đó, còn chất lượng phải đánh giá riêng
D) Mọi cách mã hóa vị trí cho kết quả như nhau
E: Công thức có giá trị ở mọi $t$, nhưng mô hình chỉ quen với những khoảng cách nó đã gặp khi học.
[[/]]
