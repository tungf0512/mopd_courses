@lesson at-heads | AT2 | Attention qua Tensor Axes: MHA, MQA, GQA & Rectangular Masks
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Nhiều head, dùng chung key/value, và mask chữ nhật
@short
Nhiều head: MHA, MQA, GQA
@lede
Tám người cùng đọc một cuốn sách, mỗi người tìm một chuyện khác nhau. Có cần in tám bản sách không? Câu hỏi ấy dẫn từ multi-head attention tới MQA và GQA, và tới những lỗi mask mà nhìn shape không thấy được.
@studio
- Bạn cho 4 head query dùng chung 1 head key/value. Giải thích cho một người bạn vì sao vẫn còn đủ bốn phép tra cứu, và vì sao số query với số key trong một lần gọi có thể khác nhau.
- Tự tính lại hai con số 256 và 160 trọng số. Sau đó viết mask $2\times5$ cho hai token mới khi cache đã có ba token, rồi đảo nó sang quy ước của `MultiheadAttention`.
- Lấy một mô hình có cache và ghi lại: thứ tự các trục, nguồn của Q/K/V, cách chia nhóm head, độ rộng phép chiếu, mask căn theo vị trí nào, dropout truyền bằng tham số nào, và bạn đang đọc tài liệu của phiên bản nào.
@body

[[0 meaning]]
.why Khi đọc mã attention, phần lớn lỗi khó tìm nằm ở trục tensor: đúng shape nhưng sai head, sai vị trí, sai chiều của mask. Bài này giúp bạn đếm đúng số head, số trọng số và ô nào được nhìn, trước khi chọn kernel (hàm tính attention đã tối ưu cho GPU) hay thiết kế cache.
.learn
- Theo dõi Q, K, V khi số query $T_q$ khác số key $T_k$ và khi $D_k$ khác $D_v$.
- Đếm trọng số của MHA, MQA, GQA và nói rõ công thức cần điều kiện gì.
- Viết đúng mask cho một khối token mới nối vào cache, dựa trên vị trí thật trong chuỗi.
- Đọc tài liệu của SDPA (hàm attention trong PyTorch, đã gặp ở P3) và `MultiheadAttention` để biết `True` nghĩa là cho nhìn hay là chặn.
.pre AT1 về phép tính của một hàng attention, F6 về mask khi đã có cache.
.next AT3 tính một hàng attention theo từng khối; KV1 theo vòng đời của cache; KV2 tính cache nặng bao nhiêu; TF1 và SF3 dùng lại các loại mask ở đây.
[[/]]

## AT2.1 | Một head trước, rồi mới ghép nhiều head

[AT1](lesson:at-operator) đã làm trọn một phép tra cứu: một query, nhiều key, một phân phối. Nhưng một từ trong câu thường cần nhiều thứ cùng lúc, chẳng hạn chủ ngữ ở đâu và từ ngay trước là gì. Multi-head attention giải quyết bằng cách chạy nhiều phép tra cứu song song, mỗi phép có bộ phép chiếu riêng được học.

Bạn sẽ hay gặp cách kể "head này lo cú pháp, head kia lo ngữ nghĩa". Không có gì trong công thức bắt các head chia việc gọn gàng như vậy, nên đó là một giả thuyết cần đo. Thứ ta có thể nắm chắc ngay là shape: query nào đang đọc key và value nào.

Ở AT1 chỉ có một query và vài key, nên chẳng cần đặt tên trục. Giờ có nhiều chuỗi, nhiều head, nhiều query cùng lúc, và mỗi thứ chiếm một trục của tensor. $B$ là số chuỗi trong batch, $H_q$ là số head query, $H_{kv}$ là số head key/value, $T_q$ là số query và $T_k$ là số key.

- Q có shape $[B,H_q,T_q,D_k]$.
- K có shape $[B,H_{kv},T_k,D_k]$.
- V có shape $[B,H_{kv},T_k,D_v]$.

Q và K phải cùng chiều $D_k$ vì ta lấy tích vô hướng của chúng. V thì có chiều riêng $D_v$, vì nó chỉ là nội dung được lấy ra. Nhiều mô hình chọn $D_k=D_v$ cho tiện, song đại số không đòi hỏi điều đó. Softmax chạy trên trục $T_k$, và đầu ra trước khi ghép head có shape $[B,H_q,T_q,D_v]$.

[[4 anim]]
% scene=heads id=anim-at-heads-1
.lens Đây là ví dụ $q$, $k$, $k'$ ở mục AT2.6: tổng điểm giống hệt nhau, nhưng cách chọn thì khác.
[[/]]

[[5 conceptlab]]
% model=kv id=at-heads-lab-1
.lens Đổi độ dài chuỗi, số head KV và số byte mỗi phần tử. Tự tính dung lượng K và V trước khi nhìn kết quả.
[[/]]

## AT2.2 | Q, K, V lấy từ đâu?

Danh sách trên có hai ký hiệu $T_q$ và $T_k$ cho độ dài, vì số query và số key thường khác nhau. Trong self-attention, Q, K, V đều tính từ cùng một chuỗi. Thế nhưng khi sinh văn bản có cache, ta chỉ đưa vào vài token mới, nên query thì ít mà key thì gồm cả quá khứ. Trong cross-attention của mô hình dịch, query đến từ decoder (nửa đang viết câu dịch) còn key và value đến từ encoder (nửa đã đọc câu nguồn), nên hai độ dài hoàn toàn độc lập.

Khi đọc mã, tên biến không nói được nhiều. Hãy lần ngược xem hidden state đầu vào tính từ token nào và đã được phép nhìn những gì.

Sau khi các head chạy xong, ta xếp $H_q$ đầu ra cạnh nhau theo chiều đặc trưng, được ma trận $T_q\times(H_qD_v)$. Rồi nhân với $W_O$ có shape $[H_qD_v,\,D_{\text{model}}]$ để trộn thông tin giữa các head và quay về độ rộng của mô hình.

Giờ đếm trọng số cho multi-head attention chuẩn, viết tắt là MHA. Ở đây $H_q=H_{kv}=H$ và $D_k=D_v=D_{\text{model}}/H$, nên cả bốn phép chiếu Q, K, V, O đều là ma trận vuông cạnh $D_{\text{model}}$. Bỏ qua bias, tổng là $4D_{\text{model}}^2$.

Trong công thức không có $H$. Tăng số head từ 8 lên 16 mà giữ $D_{\text{model}}$ thì mỗi head hẹp đi một nửa và số trọng số không đổi. Nếu bạn giữ nguyên độ rộng mỗi head rồi thêm head, phép đếm này hết đúng.

:::slow Thêm head mà sao không thêm trọng số?
Lấy $D_{\text{model}}=8$. Ma trận $W_Q$ cỡ $8\times8$, tức 64 trọng số, biến một token thành 8 con số. Tới đây chưa có head nào cả. Chia head là cầm con dao cắt 8 số ấy thành khúc: 4 khúc, mỗi khúc 2 số, thì được 4 head; 2 khúc, mỗi khúc 4 số, thì được 2 head. Dao cắt ở đâu cũng vậy, 64 trọng số vẫn là 64. Thứ thay đổi là mỗi khúc được đem đi so khớp riêng.
:::

## AT2.3 | Bốn head query, một cuốn sổ K/V chung

Trở lại câu hỏi ở đầu bài: tám người đọc thì có cần tám bản sách không. Khi sinh văn bản, K và V của mọi token cũ phải nằm trong bộ nhớ. Nếu mỗi head query có một head K/V riêng, đó là MHA và ta lưu nhiều nhất. **MQA** (multi-query attention) đi tới đầu kia: mọi head query đọc chung đúng một head K/V. **GQA** (grouped-query attention) đứng ở giữa: chia các head query thành nhóm đều nhau, mỗi nhóm dùng chung một head K/V, nên $H_q$ phải chia hết cho $H_{kv}$.

Lấy $H_q=4$ và $H_{kv}=1$. Bốn người cùng tra một cuốn sổ, nhưng mỗi người mang câu hỏi của mình, có điểm số riêng và ra về với câu trả lời riêng, nên vẫn đủ bốn phép tra cứu.

Tiết kiệm được bao nhiêu trọng số? Giả sử $H_qD_k=H_qD_v=D_{\text{model}}$ và $D_v=D_k$. Q và O vẫn là hai ma trận vuông, tổng $2D_{\text{model}}^2$. K và V thì mỗi bên chỉ phải tạo ra $H_{kv}$ head, mỗi head rộng $D_k$, nên mỗi ma trận có cỡ $D_{\text{model}}\times H_{kv}D_k$, hai ma trận là $2D_{\text{model}}H_{kv}D_k$. Cộng lại:

$$2D_{\text{model}}^2+2D_{\text{model}}H_{kv}D_k$$

Thay $D_{\text{model}}=8$, $D_k=2$, bốn head query. MHA có $H_{kv}=4$, được $128+128=256$ trọng số. MQA có $H_{kv}=1$, được $128+32=160$. Công thức chưa tính bias và phần còn lại của block.

Khoản tiết kiệm lớn hơn nằm ở cache. Trọng số còn vướng hai ma trận Q và O không bớt được, còn cache chỉ chứa K và V của $H_{kv}$ head. Trong ví dụ vừa rồi, cache nhỏ đi đúng bốn lần. Trong vài bản cài đặt bạn sẽ thấy lệnh lặp K và V lên cho đủ $H_q$ head để nhân ma trận cho dễ. Lặp lúc tính thì không sao. Nhưng nếu lưu cả bản đã lặp vào cache, bạn vừa đánh mất đúng thứ mình muốn tiết kiệm.

GQA không bớt việc tính điểm số, vì vẫn có $H_q$ head query. Chất lượng thì phải đo: bài báo GQA báo cáo kết quả trên những mô hình và ngân sách huấn luyện cụ thể. Bạn không thể đổi một con số trong file cấu hình của checkpoint MHA rồi mong nó chạy như cũ. Trọng số phải được chuyển đổi, cách chia nhóm phải khớp, và thường cần huấn luyện thêm.

## AT2.4 | Khi mask không còn là hình vuông

Dùng kiểu head nào thì cache cũng đẩy ta tới một mask lạ mắt. F6 đã nêu quy tắc: query đứng ở đâu trong văn bản thì chỉ được nhìn key từ chỗ đó trở về trước. Ta viết quy tắc ấy ra thành số, vì đây là chỗ nhiều người sai khi tự viết cache. Giả sử ta đã xử lý ba token ở vị trí $0,1,2$ và giờ đưa vào hai token mới ở vị trí $3,4$. Có hai query và năm key, nên mask có cỡ $2\times5$.

Token ở vị trí $3$ được nhìn các key từ $0$ tới $3$. Token ở vị trí $4$ được nhìn cả năm. Viết $1$ cho "được nhìn":

$$\begin{bmatrix}1&1&1&1&0\\1&1&1&1&1\end{bmatrix}$$

Hàng đầu của mask có chỉ số 0 trong khối mới, nhưng nó đại diện cho vị trí 3 trong văn bản. Nếu quên điều này và vẽ tam giác dưới từ góc trái trên như với ma trận vuông, hàng đầu chỉ nhìn được key $0$. Token mới bỗng quên gần hết quá khứ, mà chương trình vẫn chạy và shape vẫn đúng.

Theo tài liệu PyTorch 2.15, `is_causal=True` của SDPA căn tam giác theo góc trái trên khi mask không vuông, tức đúng kiểu sai cho tình huống này. Vì thế hãy tự tạo mask từ vị trí thật của từng token, hoặc dùng một hàm mà bạn đã xác nhận cách căn. Chữ "causal" trong tên hàm chưa nói cho bạn biết điều đó. Nếu có thêm padding, cửa sổ trượt hay nhiều tài liệu xếp chung, các điều kiện nhìn được phải kết hợp lại với nhau.

## AT2.5 | Cùng là `True`, hai hàm hiểu ngược nhau

Mask đúng rồi vẫn có thể bị đọc ngược. PyTorch có sẵn hai lối vào: SDPA chỉ làm phép attention, còn `MultiheadAttention` là một module trọn gói, gồm cả các phép chiếu. Theo tài liệu phiên bản 2.15:

- Trong SDPA, `True` ở `attn_mask` nghĩa là **được tham gia** attention. Nếu truyền số thực, nó được cộng thẳng vào điểm số.
- Trong `MultiheadAttention`, `True` ở `attn_mask` hoặc `key_padding_mask` nghĩa là **bị chặn**.

Chép một mask từ hàm này sang hàm kia mà không đảo thì mô hình sẽ nhìn đúng những ô bị cấm. Shape khớp hoàn toàn nên không có thông báo lỗi nào.

Dropout cũng có một chỗ tương tự. SDPA áp dụng dropout theo đúng giá trị `dropout_p` bạn truyền vào. Gọi `module.eval()` không tự sửa con số ấy về 0.

Các quy ước trên lấy từ tài liệu của phiên bản được dẫn, nên với bản khác bạn cần kiểm tra lại. Thói quen tốt là lập bảng các trục trước khi bàn chuyện tối ưu tốc độ. Lab bên dưới in shape, cách chia nhóm head, số trọng số và mask bằng Python thuần, không gọi Torch. Từ đây [KV1](lesson:kv-lifecycle) theo vòng đời của cache, [KV2](lesson:kv-layout) tính bộ nhớ theo số $H_{kv}$ thật sự được lưu, còn [TF2](lesson:tf-attention-backward) suy phần backward, kể cả lúc nhiều head query cùng gửi gradient về một head K/V.

[[19 code]]
.title AT2 · Chia nhóm head và mask cho cache
.prompt Trước khi viết mã, hãy làm ba việc trên giấy: đếm trọng số khi $D=8$, $D_h=2$, bốn head query với $H_{kv}=4$ rồi $H_{kv}=1$; ghi head query nào đọc head K/V nào; và viết mask khi cache có ba token, khối mới có hai token.
.explain So hai mask in ra ở cuối. Mask đúng cho hàng đầu nhìn bốn key, còn tam giác căn góc trái trên chỉ cho nhìn một. Lab chỉ tính trên chỉ số và shape, chưa gọi hàm attention nào của PyTorch.
[[/]]

## AT2.6 | Hai head nhìn được hai nơi, một head phải thỏa hiệp

Phép đếm ở AT2.2 để lại một câu hỏi: nếu tăng số head không thêm trọng số nào, thì chia head để được gì?

Lấy query $q=(1,0,0,2)$ và hai key $k=(2,1,3,1)$, $k'=(0,0,0,3)$. Để số cho gọn, ta bỏ qua phép chia $\sqrt{d_k}$. Với một head bốn chiều, tích vô hướng là $1\times2+2\times1=4$ cho $k$ và $2\times3=6$ cho $k'$. Qua softmax, trọng số là khoảng $0{,}12$ và $0{,}88$. Head này nghiêng về $k'$, và $k$ bị lép vế.

Bây giờ cắt đôi thành hai head, mỗi head hai chiều. Head một so $(1,0)$ với $(2,1)$ và $(0,0)$, được $2$ và $0$, nên dành cho $k$ tới $0{,}88$. Head hai so $(0,2)$ với $(3,1)$ và $(0,3)$, được $2$ và $6$, nên dành cho $k'$ tới $0{,}98$. Tổng số chiều vẫn là bốn, nhưng mô hình đọc được **cả hai vị trí** qua hai kênh riêng.

Cộng điểm của hai head lại, ta được đúng điểm của head lớn: $2+2=4$ và $0+6=6$. Không có thông tin nào mới. Khác biệt nằm ở chỗ softmax chạy riêng trong từng head, còn head lớn phải gộp hết bằng chứng rồi mới được chọn một lần.

Chia head cho mô hình *cơ hội* nhìn nhiều nơi, còn nó có tận dụng không thì tùy quá trình huấn luyện. Nhiều head có thể học trùng việc của nhau. Muốn biết một head có ích không, cách trực tiếp là tắt nó đi rồi đo lại.

:::far Cộng điểm rồi mới softmax là nhân các ý kiến
Vì $e^{a+b}=e^a e^b$, cộng điểm của hai head rồi mới lấy softmax cũng là nhân trọng số của chúng với nhau rồi chia lại cho tổng bằng 1. Khi nhân, một key bị một bên chê là khó thắng, dù bên kia rất thích. KD3 gặp lại chuyện này lúc trộn nhiều teacher: trung bình logit cho ra trung bình nhân, còn trộn xác suất mới giữ được token chỉ một teacher thích. Multi-head giữ hai softmax riêng rồi để $W_O$ học cách phối hợp.
:::

[[24 summary]]
.items
- GQA và MQA bớt head K/V, không bớt head query. Mỗi query vẫn có điểm số và đầu ra riêng.
- Con số $4D^2$ chỉ đúng cho MHA chuẩn với tổng độ rộng các head bằng độ rộng mô hình; GQA có $2D^2+2D\,H_{kv}D_k$.
- Với cache, mask phải dựng từ vị trí thật của token. Ý nghĩa của `True` thì phải đọc trong tài liệu từng hàm.
- Nhiều head hữu ích vì softmax chạy riêng trong từng head, cho phép nhìn nhiều nơi cùng lúc.
[[/]]

[[25 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[26 quiz]]
.qs
Q: Cho $D=8$, $H_q=4$, $H_{kv}=1$, mỗi head rộng $2$, bỏ bias. Bốn phép chiếu Q, K, V, O có tổng cộng bao nhiêu trọng số?
A) 256
*B) 160
C) 64
D) 128
E: Q và O góp $2D^2=128$. K và V góp $2\times8\times1\times2=32$. Tổng là $160$. Con số $256$ là của MHA với bốn head K/V.

Q: Cache đã có 3 token, khối mới có 2 token. Query đầu tiên của khối mới được nhìn những key nào?
A) Chỉ key $0$
B) Key $0$ tới $4$
*C) Key $0$ tới $3$
D) Chỉ key $3$
E: Query này đứng ở vị trí $3$ trong văn bản, dù nó nằm ở hàng 0 của tensor. Key $4$ vẫn là tương lai của nó.

Q: Theo tài liệu PyTorch 2.15, giá trị `True` trong `attn_mask` của SDPA nghĩa là gì?
A) Vị trí đó là padding và bị loại
B) Điểm số tại đó được cộng thêm 1
C) Mask được căn theo kiểu causal
*D) Cặp query–key đó được tham gia attention
E: `MultiheadAttention` hiểu ngược lại: `True` là bị chặn. Chép mask qua lại mà không đảo sẽ mở đúng những ô cần cấm.

Q: GQA với $H_q=4$ và $H_{kv}=1$ hoạt động thế nào?
*A) Bốn head query cùng đọc một head K/V
B) Bốn query được gộp thành một query
C) Phép chiếu đầu ra được bỏ đi
D) Chất lượng được giữ đúng như MHA
E: Chỉ K và V được dùng chung. Mỗi head query vẫn tính điểm và đầu ra riêng, còn chất lượng là chuyện phải đo.

Q: Một head lớn cho hai key điểm $4$ và $6$. Tách thành hai head, điểm là $(2,0)$ và $(2,6)$. Điều gì thật sự thay đổi?
A) Tổng điểm của mỗi key tăng lên
*B) Softmax chạy riêng, nên mỗi head có thể chọn một key khác
C) Số chiều dùng để so khớp tăng gấp đôi
D) Mỗi head nhỏ chấm điểm chính xác hơn head lớn
E: Cộng theo từng key vẫn ra $4$ và $6$. Phần mới là hai lần chuẩn hóa độc lập, nên head một nghiêng về key đầu, head hai nghiêng về key sau.
[[/]]
