@lesson ds-full-vocab | DS1 | Full-Vocabulary OPD trong Bộ nhớ Hữu hạn: Hidden Cache, Tiled KL, Recomputation & Teacher Locality
@sig frameworkmap.meaning.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.formula.p.h3.p.formula.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Tính KL trên toàn bộ từ vựng khi bộ nhớ có hạn
@short
Đủ từ vựng, ít bộ nhớ
@lede
Bảng logit của teacher nặng 2 GiB, trong khi thứ sinh ra nó chỉ nặng 64 MiB. Ta có thể giữ bản nhỏ, dựng lại bản lớn từng mảnh, và vẫn cộng đủ hơn một trăm nghìn token của từ vựng không?
@studio
- Một bạn nói: "Đã cộng hết từ vựng rồi thì loss đâu còn nhiễu nữa." Hãy chỉ cho bạn ấy nhiễu nào đã mất, nhiễu nào vẫn còn, và vì sao teacher sai thì phép cộng này không cứu được.
- Tự tính lại ba con số 2 GiB, 64 MiB, 1 GiB và tỉ lệ 32 lần. Sau đó lấy hai mảnh từ vựng có số trừ đi khác nhau và gộp chúng lại bằng tay.
- Bạn có nhiều teacher nhưng GPU chỉ giữ được một head mỗi lúc. Hãy vẽ xem mỗi tensor sống từ lúc nào tới lúc nào, và ghi những thứ phải giữ nguyên để việc gom theo teacher không đổi kết quả học.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Chương 9 nói DeepSeek tính KL trên toàn bộ từ vựng mà không lưu hết logit. Bài này mở nắp ra xem: công thức nào cho phép làm vậy, tiết kiệm được khoản nào, và khoản nào vẫn phải trả.
.learn
- Phân biệt phép cộng đủ từ vựng tại một vị trí với nhiễu do lấy mẫu prompt và tiền tố.
- Suy ra cách tính KL thẳng từ logit, theo từng mảnh, mà không bị tràn số.
- Tính dung lượng của hidden state, logit và head, rồi chỉ ra điều kiện để việc lưu tạm, dựng lại và gom theo teacher không làm sai loss.
.pre Chương 9 về ý lưu hidden state thay cho logit; KD2 về gradient của reverse KL, KD4 về cache của teacher; KL1 về phần đuôi bị cắt, KL3 về đo KL từ mẫu; S1 về đếm byte, S3 về tràn số; OP3 và PG5 về mẫu số và một lần cập nhật.
.next DS2 về phục hồi khi máy hỏng, DS3 về đưa trọng số sang máy sinh, MR13 về chuyện top-k bỏ sót token quyết định.
[[/]]

## DS1.1 | "Toàn bộ từ vựng" là cộng qua cái gì?

Student vừa viết tới một tiền tố $s$. Ở đó, nó gán cho mỗi token $v$ xác suất $p_v$, còn teacher gán $q_v$. Reverse KL là tổng $\sum_v p_v\log(p_v/q_v)$ qua cả $V$ token. Cách rẻ hơn là rút một token rồi lấy log-tỉ số của riêng nó làm ước lượng. Cách này đúng về trung bình nhưng mỗi lần rút cho một số khác. Cộng đủ thì chỗ nhiễu ấy biến mất.

Có hai điều phép cộng này chưa làm được. Tiền tố $s$ vẫn đến từ rollout của student, nên nhiễu do prompt và tiền tố còn nguyên. Và khi student đổi, nó sẽ ghé những tiền tố khác, chuyện mà đạo hàm tại một $s$ cố định không nhìn thấy. [KD2](lesson:kd-estimators) suy phần gradient, còn [KL3](lesson:kl-estimation-audit) tách riêng tổng bên trong với phần ngẫu nhiên bên ngoài.

Nếu tiết kiệm bằng cách chỉ giữ top-k token rồi chuẩn hóa lại thì sao? Khi đó ta đã đổi sang một mục tiêu khác, vì phần đuôi bị bỏ mang theo thông tin. [KL1](lesson:kl-partitions) xem xét phần đuôi này. Trong bài hôm nay ta giữ nguyên mục tiêu và chỉ đổi cách tính.

[[4 anim]]
% scene=memstack id=anim-ds-full-vocab-1
.lens Xem từng khối chồng lên nhau trong bộ nhớ, rồi tự hỏi: nếu còn phải để thêm một bảng logit của teacher thì đặt vào đâu?
[[/]]

[[5 conceptlab]]
% model=kv id=ds-full-vocab-lab-1
.lens Lab này đếm byte cho KV cache, cùng kiểu phép tính ta sắp làm với logit và hidden state: nhân các chiều lại rồi nhân số byte mỗi phần tử. Thử tăng gấp đôi từng thanh.
[[/]]

## DS1.2 | Ba khối dữ liệu, ba dung lượng

Ta đếm byte trước khi nghĩ cách tiết kiệm. Gọi $N$ là số vị trí cần chấm, $d$ là số chiều hidden, $V$ là cỡ từ vựng, $b$ là số byte mỗi phần tử. Bảng logit cần $NVb$ byte, hidden state cần $Ndb$ byte, ma trận head cần $dVb$ byte.

Thay số: $N=8\,192$, $d=4\,096$, $V=131\,072$, $b=2$.

- Logit: $NVb=2$ GiB.
- Hidden state: $Ndb=64$ MiB.
- Head: $dVb=1$ GiB.

Hidden state nhỏ hơn logit đúng $V/d=32$ lần. Vì logit được tính ra từ hidden state, ta có thể chỉ cất hidden state và nhân lại khi cần.

Nhưng hãy khoan kết luận "bộ nhớ giảm 32 lần". Head 1 GiB vẫn phải có mặt lúc nhân. Thân mô hình, gradient, optimizer, mặt nạ và các vùng đệm khác vẫn chiếm chỗ.

Ta cũng phải tính lại: phép nhân ma trận tốn khoảng $2NdV$ phép toán, nếu tính một phép nhân kèm cộng là hai. Với các số trên là chừng $8{,}8\times10^{12}$. Ta đã đổi chỗ chứa và thời gian đọc đĩa lấy thời gian tính, nên nhanh hơn hay chậm hơn thì phải đo. Activation checkpointing ở [BP1](lesson:bp-graph) cũng là kiểu đổi chác ấy: bỏ bớt kết quả trung gian, tới lúc cần thì tính lại.

## DS1.3 | Hidden state nào, head nào?

Dựng lại logit là phép nhân $z=hW+\text{bias}$, với $h$ là vector hàng và $W$ có kích thước $d\times V$. Phép nhân này rất dễ tính, và cũng rất dễ sai một cách im lặng. Lấy $h$ của checkpoint A nhân với head của checkpoint B, kích thước vẫn khớp, máy vẫn trả về một bảng logit trông bình thường, nhưng đó không phải logit của teacher nào cả.

Để tránh chuyện đó, $h$ phải đúng là thứ đi vào head. Nếu bạn lưu trạng thái *trước* lớp chuẩn hóa cuối thì khi dựng lại phải chạy lớp chuẩn hóa ấy trước. Embedding dùng chung với head, thứ tự từ vựng, adapter, bias, hệ số thang và định dạng lượng tử hóa cũng ảnh hưởng tới kết quả. Đóng băng thân teacher là chưa đủ nếu head hoặc adapter của nó còn thay đổi. Vì vậy khóa của cache nên gồm: checkpoint teacher, phiên bản head, tiền tố cùng mặt nạ và vị trí, template prompt, và độ chính xác khi tính.

Cũng đừng nhầm cache này với KV cache. Hidden state dùng để chấm những vị trí đã có, còn KV cache dùng để viết tiếp những vị trí chưa có. [KD4](lesson:kd-contracts) và [KV3](lesson:kv-validity) nói riêng về từng loại.

## DS1.4 | Tính KL thẳng từ logit

Có đúng logit rồi, ta cần một cách tính KL không phải cất thêm bảng nào. Cách nghĩ đầu tiên là đổi logit thành xác suất, cất hai bảng xác suất, rồi mới tính KL. Ta có thể bỏ qua hai bảng ấy. Gọi $z_v$ là logit của student, $u_v$ là logit của teacher, tất cả đều hữu hạn. Đặt $Z_p=\sum_v e^{z_v}$ và $Z_q=\sum_v e^{u_v}$. Vì $p_v=e^{z_v}/Z_p$ và $q_v=e^{u_v}/Z_q$, ta có

$$\log\frac{p_v}{q_v}=z_v-u_v-\log Z_p+\log Z_q$$

Nhân với $p_v$ rồi cộng lại. Hai số hạng cuối không phụ thuộc $v$, mà $\sum_v p_v=1$, nên chúng đi thẳng ra ngoài:

[[12 formula]]
% công thức (giữ nguyên): D_{\rm KL}(p\Vert q)={\sum_v e^{z_v}(z_v-u_v)\over\sum_v e^{z_v}}-\log Z_p+\log Z_q.
.cap Chỉ cần ba tổng chạy qua từ vựng: một tổng có trọng số và hai hằng số chuẩn hóa. Mọi token đều được tính tới.
[[/]]

Còn một việc phải lo là tràn số, vì $e^{z}$ với $z$ lớn vượt quá khả năng của máy. Cách chữa quen thuộc là trừ đi số lớn nhất. Đặt $m_p=\max_v z_v$, $s_p=\sum_v e^{z_v-m_p}$ và $e_p=\sum_v e^{z_v-m_p}(z_v-u_v)$. Vì $Z_p=e^{m_p}s_p$ nên $\log Z_p=m_p+\log s_p$. Còn trong phân số, thừa số $e^{m_p}$ có mặt ở cả tử lẫn mẫu nên triệt tiêu, để lại $e_p/s_p$. Phía teacher làm tương tự với $m_q$ và $s_q$.

Bạn có một phép kiểm tra miễn phí: cộng cùng một hằng số vào mọi logit của student, hoặc mọi logit của teacher, KL phải giữ nguyên. Chẳng hạn cộng $c$ vào logit của student thì phân số tăng $c$, $\log Z_p$ cũng tăng $c$, và hai phần ấy trừ hết cho nhau.

## DS1.5 | Gộp hai mảnh từ vựng

Giờ tới bước giúp tiết kiệm bộ nhớ. Ba tổng ở trên có thể tính dần: cắt từ vựng thành nhiều mảnh, xử lý xong mảnh nào bỏ mảnh ấy, chỉ giữ lại vài con số. Mảnh $j$ của student để lại bộ ba $(m_j,s_j,e_j)$.

Chỗ dễ sai là lúc gộp. Mỗi mảnh đã trừ đi số lớn nhất *của riêng nó*, nên $s_1$ và $s_2$ đang đo bằng hai thước khác nhau. Phải đổi về cùng thước $m=\max(m_1,m_2)$ rồi mới cộng:

[[16 formula]]
% công thức (giữ nguyên): s=e^{m_1-m}s_1+e^{m_2-m}s_2,\qquad e=e^{m_1-m}e_1+e^{m_2-m}e_2.
.cap Hệ số $e^{m_j-m}$ quy đổi mảnh $j$ về thước chung. Quy đổi xong mới được cộng.
[[/]]

:::slow Gộp thử hai mảnh bằng số tròn
Giả sử bốn giá trị $e^{z}$ là 8, 4, 2, 1, tổng thật là 15. Mảnh một giữ 8 và 4, chia cho số lớn nhất là 8, nên $s_1=1+0{,}5=1{,}5$. Mảnh hai giữ 2 và 1, chia cho 2, nên $s_2=1{,}5$. Hai con số trông bằng nhau, nhưng một bên đo bằng thước 8, một bên bằng thước 2. Đổi mảnh hai về thước 8: $1{,}5\times2/8=0{,}375$. Cộng lại được $1{,}875$, nhân với 8 ra đúng 15.
:::

Phía teacher chỉ cần gộp $m$ và $s$. Lab ở cuối bài chạy đúng cách này với các mảnh rộng 1, 2 và 4, và cả ba đều cho cùng kết quả.

:::far FlashAttention gộp khối bằng đúng bộ ba này
Ở [AT3](lesson:at-streaming), mỗi khối của một hàng attention cũng chỉ để lại ba thứ: điểm lớn nhất, mẫu số và tử số, rồi gộp sau khi quy về mốc chung. Đặt value bằng $z_v-u_v$ thì "đầu ra attention" chính là phân số trong công thức KL ở mục DS1.4. Hai bài toán khác nhau hẳn, nhưng cùng là trung bình có trọng số softmax, nên cùng cộng dần được. Bạn thử nghĩ xem đại lượng nào trong khóa học *không* gộp được theo kiểu này.
:::

Đem ý này vào huấn luyện thật, bạn sẽ gặp thêm vài chuyện. Trước hết là chiều ngược: nếu framework giữ lại đồ thị tính toán của mọi mảnh để lấy gradient, chiều xuôi tiết kiệm bao nhiêu cũng vô ích. Bạn phải thiết kế cả việc chiếu qua head, vùng đệm và phần tính lại.

Tiếp theo là xác suất bằng 0. Công thức giả định logit hữu hạn. Nếu có token với $q_v=0$ mà $p_v>0$ thì KL là vô hạn. Chèn thêm một số $\epsilon$ cho khỏi lỗi tức là đã đổi mục tiêu, nên phải ghi rõ. Token bị che cũng cần được chuẩn hóa cho đúng.

Cuối cùng là làm tròn. Thứ tự cộng khác nhau cho kết quả lệch vài bit, có khi KL gần 0 hiện ra thành một số âm rất nhỏ. Nếu muốn hiển thị cho đẹp, cứ chặn dưới ở 0, nhưng hãy giữ con số gốc và đừng đổi loss dùng để lấy gradient.

## DS1.6 | Nạp một head mất bao lâu?

Head nặng 1 GiB. Nếu đường truyền chạy đều 16 GiB mỗi giây, nạp nó mất ít nhất $1/16$ giây, tức $62{,}5$ ms, chưa kể thời gian khởi động. Tổng quát, chuyển $S$ byte qua đường truyền tốc độ $\beta$ cần ít nhất $S/\beta$ giây. Tốc độ 16 GiB mỗi giây ở đây là số ta tự đặt để tính tay, không phải thông số phần cứng trong báo cáo.

Ta giấu được $62{,}5$ ms ấy nếu trong lúc nạp, GPU có việc khác để làm mà không phải chờ cái head đó. Gọi hàm nạp bất đồng bộ chỉ tạo cơ hội. Nếu không có việc nào chạy được trước, GPU vẫn ngồi chờ. Hãy đo số byte đã chuyển và vẽ nó lên cùng trục thời gian với phần tính toán, bạn sẽ thấy ngay nút thắt nằm ở đâu.

## DS1.7 | Gom theo teacher để khỏi nạp đi nạp lại

Nếu nạp head tốn thời gian thì nên nạp ít lần thôi. Giả sử batch có sáu mẫu cần các teacher A, B, A, C, B, C, GPU giữ được một head, và ban đầu chưa có gì. Chạy theo thứ tự ấy phải nạp 6 lần. Xếp lại thành A, A, B, B, C, C chỉ còn 3 lần. Số lần nạp giảm một nửa, còn tổng thời gian giảm bao nhiêu thì tùy phần tính toán, cỡ head và mức gối đầu, nên đừng vội ghi "nhanh gấp 2 lần".

Xếp lại như vậy không đổi thứ mô hình học, miễn là tất cả nằm trong cùng một lần cập nhật: cùng trọng số, cùng đích, cùng mẫu số chung, cộng dồn hết rồi mới bước một lần. Khi ấy ta chỉ đổi thứ tự của một phép cộng, sai khác nếu có chỉ ở vài bit làm tròn.

Lỗi hay gặp là gọi `optimizer.step` sau mỗi nhóm teacher cho tiện. Lúc đó nhóm sau được tính trên trọng số đã bị nhóm trước thay đổi, momentum cũng khác, và bạn đang chạy một công thức huấn luyện khác. Nếu rollout tiếp theo lại sinh từ mô hình mới, ngay cả dữ liệu cũng đổi. [OP3](lesson:opt-training-step) và [PG5](lesson:pg-weighting) giúp bạn giữ đúng nhịp cập nhật và trọng số từng lĩnh vực.

## DS1.8 | Trước khi tin vào bản cài đặt của mình

[Chương 9](lesson:deepseek) cho biết báo cáo dùng hidden state tầng cuối, nạp teacher khi cần, xếp mẫu theo teacher và một kernel KL chuyên dụng. Phép cộng theo mảnh trong bài này do ta tự suy ra để hiểu nguyên lý, không phải mã của kernel ấy. FlashAttention trong phần nguồn cũng vậy: đó là chỗ đọc thêm về ý tưởng chia mảnh và để ý tới đường truyền khi tính chính xác, trên bài toán attention.

Nếu bạn định tự cài, hãy đi theo thứ tự này. Chốt xem những vị trí nào được chấm. Kẻ bảng cho biết hidden state, head và từng mảnh logit sống từ lúc nào tới lúc nào. Ghi khóa cache, và cả phép xếp lại lẫn phép đảo ngược nó. Rồi lấy vài tiền tố cố định, so loss và gradient với cách tính thẳng. Khớp rồi mới chạy huấn luyện thật.

Khi chạy thật, ghi chất lượng bên cạnh bộ nhớ đỉnh, số byte đã chuyển, tỉ lệ trúng cache, số lần nạp teacher, phần tính lại, và chi phí để đạt mức chất lượng mong muốn theo cách của [NE1](lesson:ne-efficiency). Tính đủ từ vựng có thể rất đáng tiền ở hệ thống này và không đáng ở hệ thống khác. Rút một token cũng không phải lúc nào cũng thua.

[[24 code]]
.title DS1 · Cộng KL theo từng mảnh
.prompt Cho $p=(0{,}5;\ 0{,}3;\ 0{,}15;\ 0{,}05)$ và $q=(0{,}4;\ 0{,}3;\ 0{,}2;\ 0{,}1)$. Hãy tính KL trực tiếp, rồi đoán xem khi cắt thành mảnh rộng 1, 2 hoặc 4 thì kết quả đổi ra sao. Sau đó thử bỏ phép quy đổi trong hàm `merge` để xem sai tới đâu.
.explain Cả bốn cách tính đều ra khoảng $0{,}0337621$ nat, chỉ lệch nhau ở những chữ số cuối do làm tròn. Phần sau in ra dung lượng của logit, hidden state và head. Để dễ đọc, chương trình vẫn giữ cả danh sách logit trong bộ nhớ, và không có chiều ngược, nên nó minh họa phép cộng chứ chưa phải một kernel tiết kiệm bộ nhớ.
[[/]]

[[25 summary]]
.items
- Cộng đủ từ vựng cần đi qua mọi token, nhưng không cần giữ cả bảng logit cùng một lúc.
- Logit dựng lại chỉ đúng khi hidden state, head, phiên bản và độ chính xác đều khớp. Kích thước khớp chưa nói lên điều gì.
- Chia mảnh, tính lại và gom theo teacher đổi bộ nhớ lấy thời gian tính hoặc bớt lần nạp. Mức tiết kiệm của một khối không phải mức tiết kiệm của cả hệ thống.
[[/]]

[[26 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[27 quiz]]
.qs
Q: Với $N=8\,192$, $d=4\,096$, $V=131\,072$ và 2 byte mỗi phần tử, dung lượng của logit, hidden state và head lần lượt là bao nhiêu?
A) 64 MiB, 2 GiB, 1 GiB
*B) 2 GiB, 64 MiB, 1 GiB
C) 2 GiB, 1 GiB, 64 MiB
D) Cả ba đều 64 MiB
E: $NVb=2$ GiB, $Ndb=64$ MiB, $dVb=1$ GiB. Đây mới là ba khối riêng lẻ, chưa phải bộ nhớ đỉnh của cả lần huấn luyện.

Q: Hai mảnh từ vựng đã trừ đi $m_1$ và $m_2$ khác nhau. Gộp hai tổng $s_1$, $s_2$ thế nào?
A) Cộng thẳng $s_1+s_2$
B) Lấy $\max(s_1,s_2)$
*C) Nhân mỗi tổng với $e^{m_j-\max(m_1,m_2)}$ rồi mới cộng
D) Bỏ mảnh có số lớn nhất nhỏ hơn
E: Mỗi tổng đang đo theo thước riêng của mảnh đó. Quy về thước chung rồi mới cộng được, và tử số $e_j$ cũng phải quy đổi y như vậy.

Q: Cộng đủ từ vựng tại mỗi vị trí có xóa được nhiễu do lấy mẫu tiền tố không?
A) Có, vì KL đã là con số chính xác
B) Có, nếu dùng cùng một teacher
C) Có, nếu $V$ đủ lớn
*D) Không, nó chỉ xóa nhiễu do rút token tại vị trí đó
E: Prompt và tiền tố vẫn là mẫu ngẫu nhiên. Muốn bớt nhiễu ở tầng này thì cần nhiều prompt và rollout hơn.

Q: Hidden state của teacher A nhân với head của teacher B, kích thước hoàn toàn khớp. Logit có đúng không?
*A) Chưa chắc, vì còn phải đúng phiên bản và đúng điểm cắt trong mạng
B) Đúng, vì phép nhân chạy được
C) Đúng, miễn là cùng $d$
D) Đúng, miễn là cùng kiểu số
E: Phép nhân chỉ kiểm tra kích thước. Lớp chuẩn hóa, adapter, thứ tự từ vựng hay hệ số thang khác nhau đều cho xác suất sai mà không báo lỗi.

Q: GPU giữ được một head, ban đầu trống. Đổi thứ tự A, B, A, C, B, C thành A, A, B, B, C, C thì số lần nạp thay đổi ra sao?
A) Từ 3 lên 6
*B) Từ 6 xuống 3
C) Từ 6 xuống 0
D) Không đổi, vì vẫn sáu mẫu
E: Mỗi lần đổi teacher là một lần nạp. Số lần nạp giảm một nửa, còn tổng thời gian giảm bao nhiêu thì tùy phần tính toán đi kèm.

Q: Khi nào đổi thứ tự mẫu trong batch không làm thay đổi mục tiêu về mặt toán học?
A) Luôn luôn
B) Khi các mẫu có cùng ID teacher
*C) Khi giữ nguyên trọng số, đích, mẫu số và chỉ cập nhật một lần sau khi cộng hết
D) Khi cập nhật ngay sau mỗi nhóm teacher
E: Lúc đó ta chỉ đổi thứ tự cộng. Cập nhật giữa chừng làm nhóm sau được tính trên trọng số khác, tức là một công thức huấn luyện khác.
[[/]]
