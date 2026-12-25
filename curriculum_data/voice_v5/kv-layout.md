@lesson kv-layout | KV2 | Bộ Nhớ KV Cache: GQA, Paging, Prefix Sharing & Beam Reorder
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.formula.p.summary.reflist.p.quiz
@title
Xếp KV cache vào bộ nhớ: đếm byte, chia trang, dùng chung
@short
Bộ nhớ KV cache và phân trang
@lede
Một câu 128.000 token có thể chiếm hơn 60 GiB chỉ để nhớ lại những gì đã đọc. Ta sẽ đếm từng byte, rồi xem người ta xếp chúng vào GPU thế nào để đỡ phí.
@studio
- Dùng trang 4 ô để giải thích cho bạn mình bốn thứ dễ lẫn: dữ liệu thật, chỗ đã cấp phát, ô vật lý, và vị trí trong câu.
- Tự tính lại ba con số trong bài: 64 byte, 12 ô và $62{,}5$ GiB. Sau đó theo một bước beam search có cha là $[2,0,2]$ và chỉ ra khi nào hai nhánh phải tách riêng.
- Bạn phải viết báo cáo bộ nhớ cho một hệ thống phục vụ thật. Hãy liệt kê những gì cần ghi để người khác tính lại được: kiến trúc, phân bố độ dài, kiểu số, cách cấp phát, phần hao phí, ai dùng chung khối nào, và đầu ra nào được giữ lại.
@body

[[0 meaning]]
.why Khi GPU báo hết bộ nhớ lúc sinh văn bản, KV cache là một trong những chỗ đầu tiên cần xem. Bài này giúp bạn tính được cache nặng bao nhiêu, hiểu vì sao bộ nhớ thật luôn nhiều hơn con số ấy, và biết khi nào nhiều request được dùng chung một phần cache.
.learn
- Tính dung lượng cache theo byte và GiB, phân biệt số head query với số head key/value.
- Tách ba thứ: dữ liệu thật, chỗ đã cấp phát, và phần hao phí.
- Theo một bảng trang và cơ chế chép riêng khi cần ghi (copy-on-write).
- Suy ra cách sắp lại cache ở mọi lớp khi beam search đổi nhánh cha.
.pre KV1 về cách đếm vị trí trong cache, AT2 về số head key/value, PE2 về vị trí trong câu, TK2 về ranh giới token.
.next KV3 hỏi khi nào cache đã cất không còn dùng được. SD4 dùng tới phần sắp lại nhánh của beam search.
[[/]]

## KV2.1 | Đếm dữ liệu trước, đếm chỗ chứa sau

Ở [KV1](lesson:kv-lifecycle) ta đếm cache theo token. Giờ hãy đổi token ra byte. Mỗi token, ở mỗi lớp và mỗi head key/value, để lại một vector key và một vector value. Nhân tất cả lên với $L$ lớp, $B$ chuỗi, $T$ token mỗi chuỗi, $H_{kv}$ head, mỗi head $D_{\text{head}}$ chiều và $b$ byte cho một số, ta được

$$2\,L\,B\,T\,H_{kv}\,D_{\text{head}}\,b\ \text{byte}$$

Số 2 đứng đầu là vì có hai tensor, key và value. Nó không phải số byte, cũng không phải số lượt forward.

Công thức gọn như vậy vì ta giả định các lớp giống nhau, cache không nén, key và value cùng kiểu số. Nếu các chuỗi dài ngắn khác nhau và được xếp sát nhau, thay $BT$ bằng tổng độ dài. Còn nếu mỗi lớp một kiểu, phải quay về cộng từng lớp $l$ và từng request $r$: $T_{l,r}H_{kv,l}(D_{k,l}b_{K,l}+D_{v,l}b_{V,l})$. Vẫn là phép nhân ấy, chỉ khác là mỗi lớp mang số token, số head và kiểu số riêng, còn key và value được tính tách nhau. Mô hình trộn nhiều loại lớp thường rơi vào trường hợp này.

Con số thu được mới là dữ liệu thật. Bảng quản lý khối, phần đệm cho thẳng hàng, bộ nhớ mà trình cấp phát giữ sẵn và vùng nháp lúc tính đều chưa được cộng vào.

[[4 anim]]
% scene=kvcache id=anim-kv-layout-1
.lens Các ô xanh là những gì phải giữ lại. Bài này hỏi tiếp: xếp chúng vào đâu trong bộ nhớ?
[[/]]

[[5 conceptlab]]
% model=kv id=kv-layout-lab-1
.lens Thử dựng lại ví dụ ở mục sau: giảm số head key/value từ 32 xuống 8 thì dung lượng còn mấy phần? Đoán trước rồi hãy kéo.
[[/]]

## KV2.2 | Từ 64 byte tới 62,5 GiB

Bắt đầu với một mô hình đồ chơi để tay quen với công thức: $L=2$, $B=1$, $H_{kv}=1$, $T=4$, $D_{\text{head}}=2$, $b=2$. Cache nặng $2\times2\times1\times4\times1\times2\times2=64$ byte. Đổi $H_{kv}$ thành 4, giữ nguyên mọi thứ khác, ta được 256 byte.

Trong cả hai trường hợp, số head query $H_q$ có thể vẫn là 4. GQA và MQA nhẹ hơn vì *lưu* ít head key/value hơn, nhiều query cùng đọc chung một bộ. Nếu một bản cài đặt nhân bản key và value ra cho đủ số query rồi mới cất, khoản tiết kiệm ấy mất sạch.

Bây giờ thử cỡ thật: $L=32$, $D_{\text{head}}=128$, $b=2$, $B=1$, $T=128\,000$. Với $H_{kv}=32$ ta có $67\,108\,864\,000$ byte. Chia cho $2^{30}$ được $62{,}5$ GiB, cho đúng một chuỗi. Với $H_{kv}=8$ còn $15{,}625$ GiB, và với $H_{kv}=1$ còn $1{,}953125$ GiB.

Để ý chữ "128k". Nếu ai đó hiểu nó là $128\times1024=131\,072$ token, ba kết quả sẽ thành 64, 16 và 2 GiB. Không ai tính sai cả, chỉ là hai người đếm hai số token khác nhau. Ghi rõ số token ra thì khỏi cãi.

## KV2.3 | Chia trang: tách vị trí trong câu khỏi chỗ trong bộ nhớ

62,5 GiB là khi mọi token đã có mặt. Lúc request mới tới, ta chưa biết câu sẽ dài tới đâu. Nếu bắt mỗi cache phải nằm liền một dải, ta gặp thế khó: dành sẵn chỗ cho độ dài tối đa thì phí, mà cấp vừa đủ thì khi câu dài ra lại phải chép cả dải sang chỗ khác. Chia trang giải thế khó ấy. Cắt chuỗi thành các khối nhỏ, khối nào đặt ở đâu cũng được, miễn có một bảng ghi lại.

Lấy khối 4 ô và hai chuỗi dài 5 và 3. Chuỗi thứ nhất cần $\lceil 5/4\rceil=2$ khối, chuỗi thứ hai cần $\lceil 3/4\rceil=1$ khối. Tổng cộng 3 khối, tức 12 ô, trong đó 8 ô có dữ liệu và 4 ô bỏ trống. Nếu dành sẵn cho mỗi chuỗi 8 ô thì phải cấp tới 16.

Bốn ô trống kia cho thấy chia trang vẫn có hao phí, nằm ở khối cuối của mỗi chuỗi. Cộng thêm bảng ánh xạ và việc phải chọn cỡ khối cho hợp, bạn thấy nó không tự động nhanh hơn trong mọi trường hợp.

Có một chỗ dễ nhầm: số thứ tự của khối vật lý không liên quan gì tới vị trí trong câu. Khối vật lý số 7 hoàn toàn có thể chứa token 0 tới 3. Khi tính RoPE hay mask, luôn dùng vị trí trong câu. Chia trang chỉ đổi nơi cất, còn token nào được nhìn token nào thì vẫn như cũ.

## KV2.4 | Hai request dùng chung phần đầu

Bảng trang còn cho thêm một món lợi: hai bảng có thể trỏ vào cùng một khối. Rất nhiều request mở đầu bằng cùng một đoạn hướng dẫn hệ thống, và khi huấn luyện GRPO thì cả nhóm câu trả lời đi ra từ đúng một prompt. Cất một đoạn giống hệt nhau nhiều lần thì thật phí, nên ta cho chúng trỏ chung vào một bộ khối.

Thế nào là "giống nhau"? Phải cùng dãy ID token, cùng mô hình và adapter, cùng cách mã hóa vị trí, cùng mask, và cùng mọi đầu vào khác từng ảnh hưởng tới trạng thái ẩn. Nhìn giống nhau trên màn hình là chưa đủ, vì tokenizer có thể cắt hai văn bản theo hai kiểu; [TK2](lesson:tk-bpe) có ví dụ. Hai request có đoạn *cuối* giống nhau mà đoạn đầu khác thì cũng không dùng chung được, vì trạng thái ở đoạn cuối đã mang dấu vết của những gì đứng trước.

Khi đã dùng chung, khối ấy phải được coi là chỉ đọc. Giả sử khối cuối còn trống một ô, nhánh A muốn viết tiếp "mèo", nhánh B muốn viết tiếp "chó". Cả hai cùng ghi vào ô đó thì lịch sử của hai nhánh lẫn vào nhau. Cách chữa là copy-on-write: ai muốn ghi thì chép khối ấy ra một bản riêng rồi mới ghi. Mỗi khối kèm một bộ đếm cho biết còn bao nhiêu nhánh đang dùng.

Lab minh họa đúng lỗi này bằng Python thường: hai biến cùng trỏ vào một list, bên này `append` thì bên kia cũng đổi. Dùng tuple cho phần chung và list riêng cho mỗi đuôi thì hết lỗi.

## KV2.5 | Beam search đổi nhánh: đổi điểm thì phải đổi cả ký ức

Dùng chung còn rắc rối hơn khi các nhánh liên tục sinh ra và mất đi. Beam search, cách giải mã đã gặp ở F8.6, giữ vài câu dở dang tốt nhất và mở rộng chúng. Sau mỗi bước, một câu cũ có thể sinh ra hai câu mới, còn câu khác bị loại. Ví dụ danh sách cha là $[2,0,2]$: nhánh mới 0 đi tiếp từ nhánh cũ 2, nhánh mới 1 từ nhánh cũ 0, nhánh mới 2 cũng từ nhánh cũ 2.

Lúc này cache phải được sắp lại theo đúng danh sách ấy, ở **mọi lớp**. Độ dài, vị trí, mask, tham chiếu khối và trạng thái riêng của bộ giải mã cũng phải đi theo. Nếu bạn chỉ đổi thứ tự logit mà quên cache, nhánh mới 0 sẽ viết tiếp câu của nhánh cũ 2 trong khi đọc ký ức của nhánh cũ 0. Chương trình không báo lỗi gì, câu văn chỉ hỏng dần.

Nhánh mới 0 và 2 cùng cha, nên có thể chép riêng cache hoặc dùng chung các khối chỉ đọc; cách nào cũng được, miễn khi viết tiếp thì tách ra. Còn khi một nhánh bị loại, nó chỉ trả lại phần tham chiếu của mình. Giải phóng khối mà nhánh khác vẫn đang đọc là một lỗi rất khó tìm. Quản lý cache vì thế có thêm câu hỏi "ai đang giữ khối này", ngoài chuyện nối tensor.

## KV2.6 | Đọc con số bộ nhớ và thời gian cho đúng

Giả sử có người báo mô hình tốn 40 GB, người khác báo 70 GB. Cả hai có thể đều đúng, vì họ đo những thứ khác nhau. Trọng số, dữ liệu cache, vùng nháp của attention và phần trình cấp phát giữ sẵn là bốn khoản riêng. Khi báo cáo, hãy ghi batch, độ dài đang giữ, kiến trúc, kiểu số, cách cấp phát, và phần hao phí nào đã được tính.

Thời gian cũng vậy: nó gồm prefill, xếp lịch, di chuyển cache và decode. Tìm được phần đầu dùng chung giúp bớt tính toán, nhưng vẫn mất công tra bảng, và vẫn cần có logit cho token kế tiếp hoặc một cách xử lý token ở biên, như [KV1](lesson:kv-lifecycle) đã nói.

Lab bên dưới chỉ đếm, ánh xạ trang, thử dùng chung và sắp lại nhánh bằng Python chuẩn, không đụng tới GPU. Các con số trong bài là kết quả nhân chia từ giả định, chưa phải số đo trên máy. Chuyện chia trang gắn với continuous batching ở [S2](lesson:sys-inference); còn nén, di chuyển và bỏ bớt cache khác nhau ra sao thì có ở [KV3](lesson:kv-validity).

[[21 code]]
.title KV2 · Đếm byte, tra bảng trang, sắp lại nhánh
.prompt Tính tay trước: cache của mô hình đồ chơi với 1 và 4 head key/value; số ô trống khi chia trang cho hai chuỗi dài 5 và 3; và token ở vị trí 4 nằm ở khối vật lý nào nếu bảng trang là $[7,2]$.

Sau đó đoán xem điều gì xảy ra với nhánh B khi nhánh A ghi thêm vào một list dùng chung.
.explain Mọi thứ ở đây là số nguyên, list và tuple, nên bạn kiểm tra được bằng giấy bút. Chương trình in lịch sử của các nhánh sau khi sắp lại; trong mô hình thật, bạn phải làm việc ấy cho key, value ở mọi lớp cùng các thông tin đi kèm.
[[/]]

## KV2.7 | Hết bộ nhớ: chép cache đi hay tính lại?

GPU đã đầy, và phải tạm dừng một request để nhường chỗ. Cache của nó thì tính sao? Bạn có hai cách: chép sang RAM rồi lát nữa chép về, hoặc vứt đi và lát nữa chạy lại prefill.

Lấy một mô hình cần 128 KiB cache cho mỗi token. Request dài 8.000 token đang giữ 1000 MiB. Chép đi rồi chép về là hai lượt. Với đường truyền 16 GB/s, mỗi lượt khoảng $0{,}066$ giây, cả hai khoảng $0{,}13$ giây. Nếu prefill đạt 10.000 token mỗi giây, tính lại mất $0{,}8$ giây, nên chép nhanh hơn hẳn. Nhưng nếu nhiều request cùng tranh đường truyền và bạn chỉ còn 2 GB/s, chép mất $1{,}05$ giây, và tính lại thắng.

Vậy ranh giới nằm ở đâu? Xét riêng một token: chép hai lượt là $2\times131\,072$ byte, còn tính lại mất $1/10\,000=0{,}0001$ giây. Cho hai bên bằng nhau:

[[25 formula]]
% công thức (giữ nguyên): B_{\text{hòa vốn}}=\frac{2\times 131\,072\ \text{byte}}{0{,}0001\ \text{giây}}\approx 2{,}6\ \text{GB/s}
.cap Đường truyền nhanh hơn mức này thì nên chép, chậm hơn thì nên tính lại.
[[/]]

Độ dài 8.000 biến mất khỏi phép so, vì cả hai cách đều tốn tỉ lệ với số token.

Ngoài đời còn hai điều đáng cân nhắc. Tính lại chiếm sức tính của GPU, tức là lấy phần của request khác, còn chép chủ yếu chiếm đường truyền. Và nếu phần đầu dùng chung vẫn còn trong cache nhờ một request khác, bạn chỉ phải tính lại phần đuôi.

:::far Giữ hay tính lại: câu hỏi cũ
Bạn đã gặp nó ở [BP1](lesson:bp-graph): thiếu chỗ cho activation thì bỏ bớt rồi chạy lại lượt đi khi cần, gọi là activation checkpointing. Ở S1.9, ta lưu hidden state của teacher rồi nhân lại ra logits. Lần nào cũng so hai thời gian: đọc lại thứ đã cất mất bao lâu, và tính lại mất bao lâu. Đổi phần cứng thì câu trả lời có thể đổi theo, nên hãy nhớ phép so hơn là nhớ kết luận.
:::

[[27 summary]]
.items
- $2LBTH_{kv}D_{\text{head}}b$ là dung lượng dữ liệu của một cache đầy đủ, đồng nhất, không nén. Bộ nhớ thật khi phục vụ còn nhiều khoản khác.
- Chia trang bớt được chỗ dành sẵn, nhưng khối cuối vẫn thường có ô trống và bảng ánh xạ vẫn tốn chỗ.
- Khối dùng chung phải chỉ đọc và có bộ đếm người dùng. Khi beam search đổi nhánh, mọi trạng thái của nhánh đều phải đổi theo.
[[/]]

[[28 reflist]]
[[/]]

Nếu bạn quan tâm tới beam search, [SD4](lesson:sd-search) theo các nhánh đang chạy, các nhánh đã xong và lúc nào thì dừng, còn [SD6](lesson:sd-decisions) giải thích vì sao các câu beam search đưa ra không thể coi là những mẫu độc lập.

[[30 quiz]]
.qs
Q: Cho $L=2$, $B=1$, $H_{kv}=1$, $T=4$, $D_{\text{head}}=2$, $b=2$. Dữ liệu cache nặng bao nhiêu byte?
A) 32
B) 128
*C) 64
D) 256
E: $2\times2\times1\times1\times4\times2\times2=64$. Số 2 đầu tiên là cho key và value; quên nó bạn sẽ được 32.

Q: Khối có 4 ô, hai chuỗi dài 5 và 3. Phải cấp bao nhiêu ô?
A) 8
B) 16
C) 10
*D) 12
E: Chuỗi dài 5 cần hai khối, chuỗi dài 3 cần một khối, tổng ba khối là 12 ô. Chỉ 8 ô có dữ liệu, còn 4 ô trống.

Q: Danh sách cha của beam search là $[2,0,2]$. Điều đó có nghĩa gì?
*A) Nhánh mới 0 và 2 cùng đi tiếp từ nhánh cũ 2, nhưng khi viết thêm thì phải tách riêng
B) Chỉ cần đổi thứ tự logit, cache để nguyên
C) Phải xóa cache và prefill lại từ đầu
D) Cache luôn giữ thứ tự của batch cũ
E: Key, value ở mọi lớp cùng độ dài, vị trí và mask đều phải sắp theo danh sách cha. Nếu không, nhánh mới sẽ đọc nhầm lịch sử.

Q: Với $T=128\,000$, $L=32$, $H_{kv}=32$, $D_{\text{head}}=128$, $b=2$, $B=1$, dữ liệu cache là bao nhiêu GiB?
A) 64
*B) $62{,}5$
C) 128
D) $15{,}625$
E: $67\,108\,864\,000$ byte chia $2^{30}$ được $62{,}5$. Con số 64 GiB ứng với $T=131\,072$, tức cách hiểu khác của "128k".

Q: Vì sao độ dài request không xuất hiện trong ngưỡng hòa vốn giữa chép và tính lại?
*A) Vì cả hai chi phí đều tỉ lệ với số token
B) Vì cache có kích thước cố định
C) Vì prefill gần như không tốn thời gian
D) Vì GPU xử lý mọi độ dài nhanh như nhau
E: Request dài gấp đôi thì chép lâu gấp đôi và tính lại cũng lâu gấp đôi, nên số token triệt tiêu khi so hai vế.
[[/]]
